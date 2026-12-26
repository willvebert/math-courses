/** Written explanations on the server (`0021_written_explanations.sql`): who may do what, and what stays saved. */
import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers, seedUser } from "./helpers.ts";

type Rec = Record<string, unknown>;
const MINE = "/api/learning/explanations";
const STAFF = "/api/staff/learning/explanations";
let ava = "";
let ben = "";
let tutor = "";
let n = 0;

beforeAll(async () => {
  await seedStandardUsers();
  ava = await login(worker, "ava.student");
  ben = await login(worker, "ben@example.test");
  tutor = await login(worker, "tess.tutor");
});
beforeEach(async () => {
  resetCaches();
  await env.DB.prepare("DELETE FROM learning_written_explanations").run();
});

const answer = (extra: Rec = {}) => ({
  id: `exp_test_${++n}`, courseId: "algebra2", unitId: "U5", explanationId: "U5.EX1", versionId: "A", tryNo: 1, mode: "typed", responseText: "No, x = 3 is a hole.", maxPoints: 2, ...extra
});
const put = (cookie: string, body: Rec) => call(worker, MINE, { method: "PUT", cookie, body });
const self = (cookie: string, id: string, points: Rec) => call(worker, `${MINE}/${id}/self-score`, { method: "PATCH", cookie, body: { points } });
const score = (cookie: string, id: string, body: Rec = {}) =>
  call(worker, `${STAFF}/${id}`, { method: "PATCH", cookie, body: { points: { claim: 1, reason: 0 }, maxPoints: 2, comment: "Which x?", ...body } });
const mine = async (cookie: string) => (await json<{ explanations: Rec[] }>(await call(worker, `${MINE}?course=algebra2`, { cookie }))).explanations;
const list = async (query = "") => (await json<{ explanations: Array<Rec & { first: Rec | null }> }>(await call(worker, `${STAFF}${query}`, { cookie: tutor }))).explanations;

describe("students", () => {
  it("cannot set a tutor score, with an answer or by calling the tutor's address", async () => {
    const a = answer({ tutorScore: 2, tutorComment: "forged", tutorStatus: "scored", seenOnPaper: true });
    expect((await put(ava, a)).status).toBe(200);
    expect((await score(ava, a.id)).status).toBe(403);
    expect((await call(worker, STAFF, { cookie: ava })).status).toBe(403);
    expect((await call(worker, `${STAFF}?student=${IDS.student2}&course=algebra2`, { cookie: ava })).status).toBe(403);
    expect(await mine(ava)).toMatchObject([{ tutorScore: null, tutorComment: "", seenOnPaper: false, tutorScoredAt: null }]);
  });

  it("see their own tutor score and comment, and nobody else's answers", async () => {
    const a = answer();
    await put(ava, a);
    await score(tutor, a.id);
    const [row] = await mine(ava);
    expect(row).toMatchObject({ id: a.id, tutorScore: 1, tutorComment: "Which x?" });
    expect(JSON.stringify(row)).not.toContain(IDS.tutor);
    expect(await mine(ben)).toEqual([]);
    expect((await self(ben, a.id, { claim: 1 })).status).toBe(404);
  });

  it("must write something unless the answer is on paper", async () => {
    expect((await put(ava, answer({ responseText: "   " }))).status).toBe(400);
    expect((await put(ava, answer({ mode: "paper", responseText: "" }))).status).toBe(200);
  });

  it("cannot change a submitted answer, and a resend saves it once", async () => {
    const a = answer();
    await put(ava, a);
    expect(await json(await put(ava, { ...a, responseText: "changed" }))).toMatchObject({ ok: true, duplicate: true });
    expect((await put(ava, answer({ responseText: "another" }))).status).toBe(409);
    expect(await mine(ava)).toMatchObject([{ responseText: "No, x = 3 is a hole." }]);
  });

  it("cannot use an id that belongs to someone else", async () => {
    const a = answer();
    await put(ava, a);
    expect((await put(ben, { ...answer(), id: a.id })).status).toBe(409);
    expect(await mine(ben)).toEqual([]);
  });

  it("score themselves only up to the maximum, and only until a tutor has scored it", async () => {
    const a = answer();
    await put(ava, a);
    expect((await self(ava, a.id, { claim: 2, reason: 1 })).status).toBe(400);
    expect((await self(ava, a.id, { claim: 0, reason: 0 })).status).toBe(200);
    await score(tutor, a.id);
    expect((await self(ava, a.id, { claim: 1, reason: 1 })).status).toBe(409);
    expect(await mine(ava)).toMatchObject([{ studentScore: 0, tutorScore: 1 }]);
  });
});

describe("the one revision", () => {
  it("opens after the tutor's score, keeps both scores, and is allowed once", async () => {
    const a = answer();
    await put(ava, a);
    await self(ava, a.id, { claim: 1, reason: 1 });
    const r = answer({ tryNo: 2, versionId: "B", maxPoints: 9, responseText: "f(3) is undefined, g(3) = 6." });
    expect((await put(ava, r)).status).toBe(409);
    await score(tutor, a.id);
    expect((await put(ava, r)).status).toBe(200);
    expect((await put(ava, answer({ tryNo: 2 }))).status).toBe(409);

    const waiting = await list();
    expect(waiting).toHaveLength(1);
    // The revision answers the same question, whatever the request says.
    expect(waiting[0]).toMatchObject({ id: r.id, tryNo: 2, versionId: "A", maxPoints: 2, first: { responseText: "No, x = 3 is a hole.", tutorScore: 1, tutorComment: "Which x?" } });
    expect(waiting[0]!.first!.tutorName).not.toBe("");

    await self(ava, r.id, { claim: 1, reason: 1 });
    await score(tutor, r.id, { points: { claim: 1, reason: 1 }, comment: "" });
    const rows = await mine(ava);
    expect(rows).toMatchObject([
      { tryNo: 1, studentScore: 2, tutorScore: 1, tutorComment: "Which x?" },
      { tryNo: 2, studentScore: 2, tutorScore: 2 }
    ]);
    for (const row of rows) expect(row).toMatchObject({ studentScoredAt: expect.any(Number), tutorScoredAt: expect.any(Number) });
  });

  it("does not open after full marks", async () => {
    const a = answer();
    await put(ava, a);
    await score(tutor, a.id, { points: { claim: 1, reason: 1 } });
    expect((await put(ava, answer({ tryNo: 2 }))).status).toBe(409);
  });
});

describe("tutors", () => {
  it("must mark paper as seen before scoring it", async () => {
    const a = answer({ mode: "paper", responseText: "" });
    await put(ben, a);
    expect((await score(tutor, a.id)).status).toBe(400);
    expect((await score(tutor, a.id, { seenOnPaper: true })).status).toBe(200);
    expect(await mine(ben)).toMatchObject([{ seenOnPaper: true, tutorScore: 1 }]);
  });

  it("get waiting answers oldest first, by course, without staff or closed accounts", async () => {
    await seedUser({ id: "u_closed", username: "cleo.closed" });
    const closed = await login(worker, "cleo.closed");
    const rows = [answer(), answer({ courseId: "geometry" }), answer(), answer()];
    for (const [i, cookie] of [ava, ben, tutor, closed].entries()) expect((await put(cookie, rows[i]!)).status).toBe(200);
    await env.DB.prepare("UPDATE learning_written_explanations SET submitted_at = CASE id WHEN ? THEN 2 ELSE 1 END").bind(rows[0]!.id).run();
    await env.DB.prepare("UPDATE users SET disabled = 1 WHERE id = 'u_closed'").run();
    expect((await list()).map((x) => x.id)).toEqual([rows[1]!.id, rows[0]!.id]);
    expect((await list("?course=algebra2")).map((x) => x.id)).toEqual([rows[0]!.id]);
    expect((await list(`?student=${IDS.student}&course=algebra2`)).map((x) => x.id)).toEqual([rows[0]!.id]);
  });

  it("can correct a score, and cannot go over the maximum", async () => {
    const a = answer();
    await put(ava, a);
    expect((await score(tutor, a.id, { points: { claim: 2, reason: 1 } })).status).toBe(400);
    await score(tutor, a.id);
    await score(tutor, a.id, { points: { claim: 1, reason: 1 } });
    expect(await list("?status=scored")).toMatchObject([{ id: a.id, tutorScore: 2 }]);
  });

  it.each([
    [4, { givens: 1, order: 1, reasons: 0, conclusion: 1 }, 3],
    [6, { part_a: 2, part_b: 1, part_c: 0 }, 3]
  ])("score a %i-point answer", async (maxPoints, points, total) => {
    const a = answer({ maxPoints });
    await put(ava, a);
    expect(await json(await score(tutor, a.id, { points, maxPoints }))).toMatchObject({ tutorScore: total });
  });
});

it("a score of 0 leaves test results, mastery and unit locks exactly as they were", async () => {
  const tables = ["learning_assessment_attempts", "learning_concept_mastery", "learning_unit_overrides", "learning_course_state"];
  await call(worker, "/api/learning/attempts", { method: "POST", cookie: ava, body: { courseId: "algebra2", assessmentId: "U5", form: "A", mode: "standard", score: 13, total: 15, passedGate: true, elapsedMs: 1, items: [] } });
  const all = async () => JSON.stringify(await Promise.all(tables.map(async (t) => (await env.DB.prepare(`SELECT * FROM ${t}`).all()).results)));
  const before = await all();
  expect(before).toContain("U5");
  const a = answer();
  await put(ava, a);
  await self(ava, a.id, { claim: 0, reason: 0 });
  await score(tutor, a.id, { points: { claim: 0, reason: 0 } });
  expect(await all()).toBe(before);
});

it("without the new table, everything else still loads and only this feature waits", async () => {
  const schema = (await env.DB.prepare("SELECT sql FROM sqlite_master WHERE tbl_name = 'learning_written_explanations' AND sql IS NOT NULL ORDER BY type DESC").all<{ sql: string }>()).results;
  await env.DB.prepare("DROP TABLE learning_written_explanations").run();
  try {
    expect((await call(worker, "/api/learning/bootstrap?course=algebra1", { cookie: ava })).status).toBe(200);
    expect((await call(worker, `/api/staff/learning/student/${IDS.student}?course=algebra1`, { cookie: tutor })).status).toBe(200);
    expect((await call(worker, "/api/staff/learning/roster", { cookie: tutor })).status).toBe(200);
    for (const res of [await call(worker, `${MINE}?course=algebra2`, { cookie: ava }), await put(ava, answer()), await call(worker, STAFF, { cookie: tutor })]) {
      expect(res.status).toBe(503);
      expect((await json<{ error: string }>(res)).error).toContain("not set up yet");
    }
  } finally {
    for (const { sql } of schema) await env.DB.prepare(sql).run();
  }
});
