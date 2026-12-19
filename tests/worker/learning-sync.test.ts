/** Learner state / sync / events behavior. Shared v1 behavior runs against both workers; v2 changes are v2-only. */
import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import v2Worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers, WORKERS } from "./helpers.ts";

beforeAll(seedStandardUsers);
beforeEach(() => resetCaches());

describe.each(WORKERS)("%s — shared v1 sync behavior", (name, worker) => {
  const course = name.startsWith("v1") ? "parity-v1" : "parity-v2";

  it("PUT state creates revision 1, then 409s on a stale baseRevision with the server copy", async () => {
    const cookie = await login(worker, "ava.student");
    const first = await call(worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: course, baseRevision: 0, state: { a: 1 }, meta: {} } });
    expect(await json(first)).toMatchObject({ ok: true, revision: 1 });
    const second = await call(worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: course, baseRevision: 1, state: { a: 2 }, meta: {} } });
    expect(await json(second)).toMatchObject({ ok: true, revision: 2 });
    const stale = await call(worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: course, baseRevision: 1, state: { a: 3 }, meta: {} } });
    expect(stale.status).toBe(409);
    expect(await json(stale)).toMatchObject({ conflict: true, revision: 2, state: { a: 2 } });
    const backup = await env.DB.prepare("SELECT revision, state_json FROM learning_course_state_backup WHERE user_id = ? AND course_id = ?").bind(IDS.student, course).first<{ revision: number; state_json: string }>();
    expect(backup).toMatchObject({ revision: 1, state_json: '{"a":1}' });
  });

  it("no-op PUTs are skipped (unchanged: true, same revision)", async () => {
    const cookie = await login(worker, "ava.student");
    const same = await call(worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: course, baseRevision: 2, state: { a: 2 }, meta: {} } });
    expect(await json(same)).toMatchObject({ ok: true, unchanged: true, revision: 2 });
  });

  it("GET state returns the snapshot and active mentor note", async () => {
    const cookie = await login(worker, "ava.student");
    const res = await json<{ revision: number; state: unknown; mentorNote: unknown }>(await call(worker, `/api/learning/state?course=${course}`, { cookie }));
    expect(res.revision).toBe(2);
    expect(res.state).toEqual({ a: 2 });
    expect(res.mentorNote).toBeNull();
  });

  it("sync pulls newer state when clean, pushes when dirty, and 409s on a stale dirty push", async () => {
    const cookie = await login(worker, "ava.student");
    const pull = await json(await call(worker, "/api/learning/sync", { method: "POST", cookie, body: { courseId: course, baseRevision: 0, dirty: false } }));
    expect(pull).toMatchObject({ ok: true, unchanged: false, revision: 2, state: { a: 2 } });
    const push = await json(await call(worker, "/api/learning/sync", { method: "POST", cookie, body: { courseId: course, baseRevision: 2, dirty: true, state: { a: 9 }, meta: {} } }));
    expect(push).toMatchObject({ ok: true, pushed: true, revision: 3 });
    const stale = await call(worker, "/api/learning/sync", { method: "POST", cookie, body: { courseId: course, baseRevision: 2, dirty: true, state: { a: 10 } } });
    expect(stale.status).toBe(409);
    expect(await json(stale)).toMatchObject({ conflict: true, revision: 3, state: { a: 9 } });
  });

  it("events are inserted once (INSERT OR IGNORE on eventId) and invalid ones skipped", async () => {
    const cookie = await login(worker, "ava.student");
    const events = [
      { eventId: `${course}-e1`, courseId: course, eventType: "Practice", subSkill: "S1", reps: 3, accuracy: 0.5 },
      { eventId: `${course}-e1`, courseId: course, eventType: "Practice" },
      { courseId: course, eventType: "Bogus" },
      { courseId: "BAD COURSE", eventType: "Lesson" }
    ];
    const res = await json<{ accepted: number }>(await call(worker, "/api/learning/events", { method: "POST", cookie, body: { events } }));
    expect(res.accepted).toBe(2);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM learning_events WHERE id = ?").bind(`${course}-e1`).first<{ n: number }>();
    expect(Number(n?.n)).toBe(1);
  });

  it("students may dismiss only their own mentor notes", async () => {
    await env.DB.prepare("INSERT OR REPLACE INTO learning_mentor_notes (id, user_id, course_id, author_id, note_text, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)")
      .bind(`${course}-note`, IDS.student2, course, IDS.tutor, "Keep going", Date.now())
      .run();
    const cookie = await login(worker, "ava.student");
    await call(worker, `/api/learning/notes/${course}-note/dismiss`, { method: "POST", cookie });
    const row = await env.DB.prepare("SELECT active FROM learning_mentor_notes WHERE id = ?").bind(`${course}-note`).first<{ active: number }>();
    expect(Number(row?.active)).toBe(1);
  });
});

describe("v2 worker.ts — batch cap and concept deltas", () => {
  const ev = (i: number) => ({ eventId: `cap-${i}`, courseId: "sat-math", eventType: "Practice" });

  it("caps event batches at 25 on /events and /sync (D1 50-query free-tier limit)", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const ok = await call(v2Worker, "/api/learning/events", { method: "POST", cookie, body: { events: Array.from({ length: 25 }, (_, i) => ev(i)) } });
    expect(await json(ok)).toMatchObject({ ok: true, accepted: 25 });
    const over = await call(v2Worker, "/api/learning/events", { method: "POST", cookie, body: { events: Array.from({ length: 26 }, (_, i) => ev(100 + i)) } });
    expect(over.status).toBe(400);
    expect(await json(over)).toEqual({ error: "Batch exceeds limit of 25 events." });
    const sync = await call(v2Worker, "/api/learning/sync", { method: "POST", cookie, body: { courseId: "sat-math", baseRevision: 0, events: Array.from({ length: 26 }, (_, i) => ev(200 + i)) } });
    expect(sync.status).toBe(400);
  });

  const delta = (conceptId: string, lastReviewAt: number, stage: number) => ({
    conceptId,
    stability: 3.2,
    difficulty: 5,
    reps: 4,
    lapses: 0,
    masteryStage: stage,
    proficientAt: lastReviewAt,
    verifiedAt: stage === 3 ? lastReviewAt : null,
    lastReviewAt,
    dueAt: lastReviewAt + 86_400_000,
    lastSkillId: "LIN-SLOPE"
  });

  it("PUT state upserts conceptDeltas in the same batch, newest review wins", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const t = Date.now();
    const put1 = await call(v2Worker, "/api/learning/state", {
      method: "PUT",
      cookie,
      body: { courseId: "sat-math", baseRevision: 0, state: { s: 1 }, conceptDeltas: [delta("linear.slope", t, 2)] }
    });
    expect(await json(put1)).toMatchObject({ ok: true, revision: 1, conceptsAccepted: 1 });
    // An older delta from another device must not overwrite the newer one (but the state write still succeeds).
    const put2 = await call(v2Worker, "/api/learning/state", {
      method: "PUT",
      cookie,
      body: { courseId: "act-math", baseRevision: 0, state: { s: 1 }, conceptDeltas: [delta("linear.slope", t - 10_000, 1)] }
    });
    expect(put2.status).toBe(200);
    const row = await env.DB.prepare("SELECT mastery_stage, last_course_id FROM learning_concept_mastery WHERE user_id = ? AND concept_id = ?").bind(IDS.student, "linear.slope").first<{ mastery_stage: number; last_course_id: string }>();
    expect(row).toMatchObject({ mastery_stage: 2, last_course_id: "sat-math" });
    // Unchanged state still records a newer delta.
    const put3 = await call(v2Worker, "/api/learning/state", {
      method: "PUT",
      cookie,
      body: { courseId: "sat-math", baseRevision: 1, state: { s: 1 }, conceptDeltas: [delta("linear.slope", t + 25 * 3_600_000, 3)] }
    });
    expect(await json(put3)).toMatchObject({ unchanged: true, conceptsAccepted: 1 });
    const row3 = await env.DB.prepare("SELECT mastery_stage FROM learning_concept_mastery WHERE user_id = ? AND concept_id = ?").bind(IDS.student, "linear.slope").first<{ mastery_stage: number }>();
    expect(Number(row3?.mastery_stage)).toBe(3);
  });

  it("rejects malformed or oversized conceptDeltas", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const bad = await call(v2Worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: "sat-math", baseRevision: 1, conceptDeltas: [{ conceptId: "x" }] } });
    expect(bad.status).toBe(400);
    const many = Array.from({ length: 41 }, (_, i) => delta(`c.${i}`, Date.now(), 1));
    const over = await call(v2Worker, "/api/learning/state", { method: "PUT", cookie, body: { courseId: "sat-math", baseRevision: 1, conceptDeltas: many } });
    expect(over.status).toBe(400);
  });
});
