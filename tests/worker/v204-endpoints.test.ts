/** v2.0.4: goals, accommodations, bootstrap additions and attempt time_mult. v2 worker only. */
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import v2Worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers } from "./helpers.ts";

beforeAll(seedStandardUsers);
beforeEach(() => resetCaches());

const goals = { courseId: "sat-math", targetScore: 700, testDate: "2027-03-13", selfScore: 640, selfScoreAt: 1_700_000_000_000, selfDomainBars: { ALG: 5, GEO: 3 } };

describe("goals", () => {
  it("students write and read their own goals; bootstrap carries them", async () => {
    const cookie = await login(v2Worker, "ava.student");
    expect(await json(await call(v2Worker, "/api/learning/goals?course=sat-math", { cookie }))).toEqual({ goals: null });
    expect((await call(v2Worker, "/api/learning/goals", { method: "PUT", cookie, body: goals })).status).toBe(200);
    const got = await json<{ goals: Record<string, unknown> }>(await call(v2Worker, "/api/learning/goals?course=sat-math", { cookie }));
    expect(got.goals).toMatchObject({ targetScore: 700, testDate: "2027-03-13", selfScore: 640, selfDomainBars: { ALG: 5, GEO: 3 } });
    const boot = await json<{ goals: Record<string, unknown>; accommodations: { timeMultiplier: number } }>(await call(v2Worker, "/api/learning/bootstrap?course=sat-math", { cookie }));
    expect(boot.goals).toMatchObject({ targetScore: 700 });
    expect(boot.accommodations).toEqual({ timeMultiplier: 1 });
    // a second PUT replaces, and clearing the score nulls its timestamp
    await call(v2Worker, "/api/learning/goals", { method: "PUT", cookie, body: { courseId: "sat-math", targetScore: 650, testDate: null, selfScore: null, selfDomainBars: {} } });
    const again = await json<{ goals: Record<string, unknown> }>(await call(v2Worker, "/api/learning/goals?course=sat-math", { cookie }));
    expect(again.goals).toMatchObject({ targetScore: 650, testDate: null, selfScore: null, selfScoreAt: null, selfDomainBars: {} });
  });

  it("validates input and requires auth and origin", async () => {
    const cookie = await login(v2Worker, "ava.student");
    expect((await call(v2Worker, "/api/learning/goals", { method: "PUT", cookie, body: { ...goals, testDate: "soon" } })).status).toBe(400);
    expect((await call(v2Worker, "/api/learning/goals", { method: "PUT", cookie, body: goals, origin: "https://evil.test" })).status).toBe(403);
    expect((await call(v2Worker, "/api/learning/goals?course=sat-math")).status).toBe(401);
    expect((await call(v2Worker, "/api/learning/goals?course=Bad Course", { cookie })).status).toBe(400);
  });

  it("goals are per student and per course", async () => {
    const ava = await login(v2Worker, "ava.student");
    const ben = await login(v2Worker, "ben@example.test");
    await call(v2Worker, "/api/learning/goals", { method: "PUT", cookie: ava, body: goals });
    expect(await json(await call(v2Worker, "/api/learning/goals?course=sat-math", { cookie: ben }))).toEqual({ goals: null });
    expect(await json(await call(v2Worker, "/api/learning/goals?course=act-math", { cookie: ava }))).toEqual({ goals: null });
  });

  it("staff can set a student's goals; students get 403 on the staff route", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const body = { ...goals, studentId: IDS.student2, targetScore: 720 };
    expect((await call(v2Worker, "/api/staff/learning/goals", { method: "PUT", cookie: tutor, body })).status).toBe(200);
    const ben = await login(v2Worker, "ben@example.test");
    expect((await json<{ goals: { targetScore: number } }>(await call(v2Worker, "/api/learning/goals?course=sat-math", { cookie: ben }))).goals.targetScore).toBe(720);
    const snap = (id: string) => call(v2Worker, `/api/staff/learning/student/${id}?course=sat-math`, { cookie: tutor });
    expect((await json<{ goals: Record<string, unknown> }>(await snap(IDS.student2))).goals).toMatchObject({ targetScore: 720, testDate: "2027-03-13" });
    const ava = await login(v2Worker, "ava.student");
    expect((await call(v2Worker, "/api/staff/learning/goals", { method: "PUT", cookie: ava, body })).status).toBe(403);
    expect((await call(v2Worker, "/api/staff/learning/goals", { method: "PUT", cookie: tutor, body: { ...body, studentId: IDS.admin } })).status).toBe(403);
  });
});

describe("accommodations", () => {
  it("staff set a multiplier; it reaches bootstrap and is stored on attempts", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const set = await call(v2Worker, "/api/staff/learning/accommodations", { method: "PUT", cookie: tutor, body: { studentId: IDS.student, timeMultiplier: 1.5 } });
    expect(set.status).toBe(200);
    const cookie = await login(v2Worker, "ava.student");
    const boot = await json<{ accommodations: { timeMultiplier: number } }>(await call(v2Worker, "/api/learning/bootstrap?course=sat-math", { cookie }));
    expect(boot.accommodations.timeMultiplier).toBe(1.5);
    const attempt = { id: "attempt-accom-01", courseId: "sat-math", assessmentId: "U1", form: "A", mode: "standard", score: 9, total: 10, timeMult: 1.5, items: [{ s: "U1.S1", sd: 1, a: "4", ok: true, ms: 1000, sp: true, tr: "s", st: 2, mr: true }] };
    expect((await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie, body: attempt })).status).toBe(200);
  });

  it("the tutor page reads it back, for that student only, with the time each test was taken under", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const set = (studentId: string, timeMultiplier: number) => call(v2Worker, "/api/staff/learning/accommodations", { method: "PUT", cookie: tutor, body: { studentId, timeMultiplier } });
    expect((await set(IDS.student, 2)).status).toBe(200);
    type R = { students: Array<{ userId: string; timeMultiplier: number }> };
    for (const course of ["all", "sat-math"]) {
      const { students } = await json<R>(await call(v2Worker, `/api/staff/learning/roster?course=${course}`, { cookie: tutor }));
      expect(students.find((s) => s.userId === IDS.student)!.timeMultiplier).toBe(2);
      expect(students.find((s) => s.userId === IDS.student2)!.timeMultiplier).toBe(1);
    }
    const ava = await login(v2Worker, "ava.student");
    await call(v2Worker, "/api/learning/attempts", { method: "POST", cookie: ava, body: { id: "attempt-accom-02", courseId: "sat-math", assessmentId: "MOCK1", form: "A", mode: "standard", score: 9, total: 10, timeMult: 2, items: [] } });
    const snap = await json<{ timeMultiplier: number; attempts: Array<{ id: string; timeMult: number }> }>(await call(v2Worker, `/api/staff/learning/student/${IDS.student}?course=sat-math`, { cookie: tutor }));
    expect(snap.timeMultiplier).toBe(2);
    expect(snap.attempts.find((a) => a.id === "attempt-accom-02")!.timeMult).toBe(2);
    expect((await set(IDS.admin, 2)).status).toBe(403);
    expect((await set("nobody", 2)).status).toBe(404);
  });

  it("rejects bad multipliers and non-staff callers", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const ava = await login(v2Worker, "ava.student");
    expect((await call(v2Worker, "/api/staff/learning/accommodations", { method: "PUT", cookie: tutor, body: { studentId: IDS.student, timeMultiplier: 1.25 } })).status).toBe(400);
    expect((await call(v2Worker, "/api/staff/learning/accommodations", { method: "PUT", cookie: ava, body: { studentId: IDS.student, timeMultiplier: 2 } })).status).toBe(403);
  });
});
