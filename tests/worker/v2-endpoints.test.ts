/** v2 learner endpoints: bootstrap, attempts (3 modes), error audit, problem reports. */
import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import v2Worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers } from "./helpers.ts";

beforeAll(seedStandardUsers);
beforeEach(() => resetCaches());

const item = (s: string, ok: boolean, sd = 1) => ({ s, sd, a: ok ? "4" : "5", ok, tag: ok ? "" : "sign_error", ms: 30_000, fl: false, err: "" });

describe("v2 learner endpoints", () => {
  it("bootstrap returns empty defaults for a new course in one call", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const res = await call(v2Worker, "/api/learning/bootstrap?course=prealgebra", { cookie });
    expect(res.status).toBe(200);
    expect(await json(res)).toMatchObject({
      user: { id: IDS.student, role: "student" },
      courseId: "prealgebra",
      state: {},
      revision: 0,
      unitOverrides: [],
      usedChallenges: [],
      recentAttempts: [],
      mentorNote: null
    });
    const bad = await call(v2Worker, "/api/learning/bootstrap?course=Bad Course", { cookie });
    expect(bad.status).toBe(400);
  });

  it("bootstrap requires auth", async () => {
    const res = await call(v2Worker, "/api/learning/bootstrap?course=sat-math");
    expect(res.status).toBe(401);
  });

  it("records standard, diagnostic and challenge attempts; bootstrap reflects them", async () => {
    const cookie = await login(v2Worker, "ben@example.test");
    const modes = [
      { id: "attempt-std-0001", assessmentId: "U1", form: "A", mode: "standard", score: 7, total: 10, passedGate: false },
      { id: "attempt-diag-001", assessmentId: "DIAG", form: "A", mode: "diagnostic", score: 30, total: 40, passedGate: false },
      { id: "attempt-chal-001", assessmentId: "U2", form: "A", mode: "challenge", score: 9, total: 10, passedGate: true }
    ];
    for (const m of modes) {
      const items = Array.from({ length: m.total }, (_, i) => item(`S${i}`, i < m.score, i + 1));
      const res = await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie, body: { courseId: "sat-math", elapsedMs: 600_000, items, ...m } });
      expect(res.status, m.mode).toBe(200);
      expect(await json(res)).toMatchObject({ ok: true, id: m.id, pct: m.score / m.total });
    }
    const boot = await json<{ usedChallenges: string[]; recentAttempts: Array<{ id: string; mode: string; passedGate: boolean }> }>(
      await call(v2Worker, "/api/learning/bootstrap?course=sat-math", { cookie })
    );
    expect(boot.usedChallenges).toEqual(["U2"]);
    expect(boot.recentAttempts.map((a) => a.mode).sort()).toEqual(["challenge", "diagnostic", "standard"]);
    expect(boot.recentAttempts.find((a) => a.id === "attempt-chal-001")?.passedGate).toBe(true);
  });

  it("saves a fractional score when a proof earned part credit, and refuses one otherwise", async () => {
    const cookie = await login(v2Worker, "ben@example.test");
    const items = Array.from({ length: 15 }, (_, i) => item(`S${i}`, i < 13, i + 1));
    const send = (id: string, list: unknown[]) => call(v2Worker, "/api/learning/attempts", { method: "POST", cookie, body: { id, courseId: "algebra1", assessmentId: "U1", form: "A", mode: "standard", score: 13.333, total: 15, passedGate: true, elapsedMs: 600_000, items: list } });
    expect((await send("attempt-frac-001", items)).status).toBe(400);
    const res = await send("attempt-frac-002", [...items.slice(0, 14), { ...items[14]!, cr: 0.3333 }]);
    expect(res.status).toBe(200);
    expect(await json(res)).toMatchObject({ ok: true, pct: 0.8889 });
    const row = await env.DB.prepare("SELECT score, items_json FROM learning_assessment_attempts WHERE id = 'attempt-frac-002'").first<{ score: number; items_json: string }>();
    expect(row!.score).toBe(13.333);
    expect(JSON.parse(row!.items_json)[14]).toMatchObject({ ok: false, cr: 0.3333 });
  });

  it("a resent attempt id is idempotent for its owner and a conflict for anyone else", async () => {
    const body = { id: "attempt-retry-01", courseId: "sat-math", assessmentId: "U1", form: "A-2", mode: "standard", score: 8, total: 10, items: [] };
    const ben = await login(v2Worker, "ben@example.test");
    expect((await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie: ben, body })).status).toBe(200);
    const again = await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie: ben, body });
    expect(await json(again)).toMatchObject({ ok: true, duplicate: true });
    const ava = await login(v2Worker, "ava.student");
    const other = await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie: ava, body });
    expect(other.status).toBe(409);
  });

  it("validates attempt payloads (score <= total, mode enum, item cap)", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const base = { courseId: "sat-math", assessmentId: "U1", form: "A", mode: "standard", score: 5, total: 10 };
    for (const bad of [{ ...base, score: 11 }, { ...base, mode: "practice" }, { ...base, total: 121 }, { ...base, assessmentId: "u1" }]) {
      const res = await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie, body: bad });
      expect(res.status, JSON.stringify(bad)).toBe(400);
    }
  });

  it("audit PATCH tags missed items only and only on the owner's attempt", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const items = [item("S1", true), item("S2", false), item("S3", false)];
    await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie, body: { id: "attempt-audit-01", courseId: "sat-math", assessmentId: "U1", form: "A", mode: "standard", score: 1, total: 3, items } });

    const ok = await call(v2Worker, "/api/learning/attempts/attempt-audit-01/audit", { method: "PATCH", cookie, body: { audits: [{ index: 1, err: "c" }, { index: 2, err: "t" }] } });
    expect(ok.status).toBe(200);
    const row = await env.DB.prepare("SELECT items_json FROM learning_assessment_attempts WHERE id = 'attempt-audit-01'").first<{ items_json: string }>();
    expect((JSON.parse(String(row?.items_json)) as Array<{ err: string }>).map((i) => i.err)).toEqual(["", "c", "t"]);

    const correctItem = await call(v2Worker, "/api/learning/attempts/attempt-audit-01/audit", { method: "PATCH", cookie, body: { audits: [{ index: 0, err: "a" }] } });
    expect(correctItem.status).toBe(400);
    const badTag = await call(v2Worker, "/api/learning/attempts/attempt-audit-01/audit", { method: "PATCH", cookie, body: { audits: [{ index: 1, err: "x" }] } });
    expect(badTag.status).toBe(400);

    const ben = await login(v2Worker, "ben@example.test");
    const notMine = await call(v2Worker, "/api/learning/attempts/attempt-audit-01/audit", { method: "PATCH", cookie: ben, body: { audits: [{ index: 1, err: "r" }] } });
    expect(notMine.status).toBe(404);
  });

  it("problem reports store skillId + seed and return a ?review= link", async () => {
    const cookie = await login(v2Worker, "ava.student");
    const res = await call(v2Worker, "/api/learning/reports", {
      method: "POST",
      cookie,
      body: { courseId: "sat-math", skillId: "LIN-SLOPE", seed: 123456, surface: "study", studentInput: "3/4", expectedAnswer: "0.75", note: "I think this is right" }
    });
    expect(await json(res)).toMatchObject({ ok: true, reviewLink: "?review=LIN-SLOPE:123456" });
    const row = await env.DB.prepare("SELECT status, seed FROM learning_problem_reports WHERE user_id = ?").bind(IDS.student).first<{ status: string; seed: number }>();
    expect(row).toEqual({ status: "open", seed: 123456 });
  });

  it("writes require a same-origin Origin header", async () => {
    const cookie = await login(v2Worker, "ava.student");
    for (const [method, path] of [
      ["POST", "/api/learning/attempts"],
      ["POST", "/api/learning/reports"],
      ["PATCH", "/api/learning/attempts/attempt-audit-01/audit"]
    ] as const) {
      const res = await call(v2Worker, path, { method, cookie, origin: "https://evil.test", body: {} });
      expect(res.status, path).toBe(403);
    }
  });
});
