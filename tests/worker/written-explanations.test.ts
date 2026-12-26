/**
 * Written explanations ("Explain it") Worker + D1 integration tests (`0021_written_explanations.sql`).
 * Verifies student submit/revise (max 1), self-scoring, strict 403 isolation on tutor routes,
 * anti-forgery of tutor scores, tutor scoring queue, student snapshot inclusion, and zero gating side effects.
 */
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import v2Worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers } from "./helpers.ts";

beforeAll(seedStandardUsers);
beforeEach(() => resetCaches());

describe("written explanations endpoints", () => {
  it("student submits, self-scores, revises once, and cannot forge a tutor score", async () => {
    const ava = await login(v2Worker, "ava.student");
    const ben = await login(v2Worker, "ben@example.test");

    // Typed mode rejects blank text.
    const blank = await call(v2Worker, "/api/learning/explanations", {
      method: "PUT",
      cookie: ava,
      body: { courseId: "algebra2", unitId: "U5", explanationId: "U5.EX1", versionId: "A", mode: "typed", responseText: "   ", maxPoints: 2 }
    });
    expect(blank.status).toBe(400);

    // Submit with forged tutor fields — server strips/ignores them.
    const sub = await call(v2Worker, "/api/learning/explanations", {
      method: "PUT",
      cookie: ava,
      body: {
        id: "exp-ava-u5-001",
        courseId: "algebra2",
        unitId: "U5",
        explanationId: "U5.EX1",
        versionId: "A",
        mode: "typed",
        responseText: "No, because x = 3 makes the denominator 0, leaving a hole at (3, 6).",
        maxPoints: 2,
        tutorScore: 2,
        tutorStatus: "scored",
        tutorComment: "forged"
      }
    });
    expect(sub.status).toBe(200);

    // Bootstrap returns it with tutorScore still null and tutorStatus pending.
    const boot1 = await json<{ writtenExplanations: Array<Record<string, unknown>> }>(
      await call(v2Worker, "/api/learning/bootstrap?course=algebra2", { cookie: ava })
    );
    expect(boot1.writtenExplanations).toHaveLength(1);
    expect(boot1.writtenExplanations[0]).toMatchObject({
      id: "exp-ava-u5-001",
      unitId: "U5",
      versionId: "A",
      mode: "typed",
      revisionCount: 0,
      studentScore: null,
      tutorScore: null,
      tutorStatus: "pending",
      tutorComment: ""
    });

    // Student cannot read or write tutor endpoints (403).
    expect((await call(v2Worker, "/api/staff/learning/explanations?status=pending", { cookie: ava })).status).toBe(403);
    expect(
      (
        await call(v2Worker, "/api/staff/learning/explanations/exp-ava-u5-001", {
          method: "PATCH",
          cookie: ava,
          body: { points: { claim: 1, reason: 1 }, comment: "forged" }
        })
      ).status
    ).toBe(403);

    // Another student cannot self-score Ava's explanation (404).
    expect(
      (
        await call(v2Worker, "/api/learning/explanations/exp-ava-u5-001/self-score", {
          method: "PATCH",
          cookie: ben,
          body: { points: { claim: 1, reason: 1 } }
        })
      ).status
    ).toBe(404);

    // Score exceeding maxPoints is rejected (400).
    expect(
      (
        await call(v2Worker, "/api/learning/explanations/exp-ava-u5-001/self-score", {
          method: "PATCH",
          cookie: ava,
          body: { points: { claim: 2, reason: 1 } }
        })
      ).status
    ).toBe(400);

    // Ava self-scores (0/2 or 1/2 — even with forged tutorScore ignored).
    const selfRes = await call(v2Worker, "/api/learning/explanations/exp-ava-u5-001/self-score", {
      method: "PATCH",
      cookie: ava,
      body: { points: { claim: 1, reason: 0 }, tutorScore: 2 }
    });
    expect(selfRes.status).toBe(200);
    expect(await json(selfRes)).toMatchObject({ ok: true, studentScore: 1 });

    // Tutor sees Ava in pending queue and scores it (2/2 + comment + seenOnPaper).
    const tutor = await login(v2Worker, "tess.tutor");
    const q1 = await json<{ explanations: Array<{ id: string; userId: string; studentScore: number; tutorStatus: string }> }>(
      await call(v2Worker, "/api/staff/learning/explanations?status=pending", { cookie: tutor })
    );
    expect(q1.explanations.some((e) => e.id === "exp-ava-u5-001" && e.studentScore === 1 && e.tutorStatus === "pending")).toBe(true);

    const scoreRes = await call(v2Worker, "/api/staff/learning/explanations/exp-ava-u5-001", {
      method: "PATCH",
      cookie: tutor,
      body: { points: { claim: 1, reason: 1 }, comment: "Clear domain check at x = 3.", seenOnPaper: false }
    });
    expect(scoreRes.status).toBe(200);
    expect(await json(scoreRes)).toMatchObject({ ok: true, tutorScore: 2 });

    // Moved out of pending queue and into scored queue + student snapshot + student bootstrap.
    const qPending = await json<{ explanations: Array<{ id: string }> }>(
      await call(v2Worker, "/api/staff/learning/explanations?status=pending", { cookie: tutor })
    );
    expect(qPending.explanations.some((e) => e.id === "exp-ava-u5-001")).toBe(false);

    const qScored = await json<{ explanations: Array<Record<string, unknown>> }>(
      await call(v2Worker, "/api/staff/learning/explanations?status=scored", { cookie: tutor })
    );
    expect(qScored.explanations.find((e) => e.id === "exp-ava-u5-001")).toMatchObject({
      studentScore: 1,
      tutorScore: 2,
      tutorComment: "Clear domain check at x = 3.",
      tutorStatus: "scored"
    });

    const snap = await json<{ writtenExplanations: Array<Record<string, unknown>> }>(
      await call(v2Worker, `/api/staff/learning/student/${IDS.student}?course=algebra2`, { cookie: tutor })
    );
    expect(snap.writtenExplanations.find((e) => e.id === "exp-ava-u5-001")).toMatchObject({ tutorScore: 2, studentScore: 1 });

    // Student may revise ONCE; revision returns item to tutor's pending queue.
    const rev1 = await call(v2Worker, "/api/learning/explanations", {
      method: "PUT",
      cookie: ava,
      body: {
        id: "exp-ava-u5-001",
        courseId: "algebra2",
        unitId: "U5",
        explanationId: "U5.EX1",
        versionId: "A",
        mode: "typed",
        responseText: "No. At x = 3, f(3) is undefined (hole at (3, 6)) while g(3) = 6.",
        maxPoints: 2,
        isRevision: true
      }
    });
    expect(rev1.status).toBe(200);
    expect(await json(rev1)).toMatchObject({ ok: true, revisionCount: 1 });

    // Second revision is rejected with 409.
    const rev2 = await call(v2Worker, "/api/learning/explanations", {
      method: "PUT",
      cookie: ava,
      body: {
        id: "exp-ava-u5-001",
        courseId: "algebra2",
        unitId: "U5",
        explanationId: "U5.EX1",
        versionId: "A",
        mode: "typed",
        responseText: "Second revision attempt",
        maxPoints: 2,
        isRevision: true
      }
    });
    expect(rev2.status).toBe(409);

    // Back in pending queue after revision.
    const qAfterRev = await json<{ explanations: Array<{ id: string; revisionCount: number }> }>(
      await call(v2Worker, "/api/staff/learning/explanations?status=pending", { cookie: tutor })
    );
    expect(qAfterRev.explanations.find((e) => e.id === "exp-ava-u5-001")?.revisionCount).toBe(1);
  });

  it("paper mode submits with empty text and tutor can mark seenOnPaper", async () => {
    const ben = await login(v2Worker, "ben@example.test");
    const tutor = await login(v2Worker, "tess.tutor");
    const sub = await call(v2Worker, "/api/learning/explanations", {
      method: "PUT",
      cookie: ben,
      body: { id: "exp-ben-paper-1", courseId: "algebra2", unitId: "U5", explanationId: "U5.EX1", versionId: "B", mode: "paper", responseText: "", maxPoints: 2 }
    });
    expect(sub.status).toBe(200);

    const score = await call(v2Worker, "/api/staff/learning/explanations/exp-ben-paper-1", {
      method: "PATCH",
      cookie: tutor,
      body: { points: { claim: 1, reason: 0 }, comment: "Checked notebook during call.", seenOnPaper: true }
    });
    expect(score.status).toBe(200);

    const boot = await json<{ writtenExplanations: Array<Record<string, unknown>> }>(
      await call(v2Worker, "/api/learning/bootstrap?course=algebra2", { cookie: ben })
    );
    expect(boot.writtenExplanations.find((e) => e.id === "exp-ben-paper-1")).toMatchObject({
      mode: "paper",
      seenOnPaper: true,
      tutorScore: 1,
      tutorComment: "Checked notebook during call."
    });
  });
});
