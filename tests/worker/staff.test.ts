/** Role gating, assertTargetStudent and the v2 staff endpoints. */
import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import v2Worker from "../../server/worker.ts";
import { call, IDS, json, login, resetCaches, seedStandardUsers, WORKERS } from "./helpers.ts";

beforeAll(seedStandardUsers);
beforeEach(() => resetCaches());

describe.each(WORKERS)("%s — v1 staff gating", (_name, worker) => {
  it("students get 403 on every staff and admin route", async () => {
    const cookie = await login(worker, "ava.student");
    const routes: Array<[string, string]> = [
      ["GET", "/api/staff/learning/roster"],
      ["GET", `/api/staff/learning/student/${IDS.student2}`],
      ["PUT", `/api/staff/learning/student/${IDS.student2}/goal`],
      ["POST", "/api/staff/learning/notes"],
      ["POST", "/api/staff/learning/portfolio"],
      ["GET", "/api/admin/usage"]
    ];
    for (const [method, path] of routes) {
      const res = await call(worker, path, { method, cookie, body: method === "GET" ? undefined : {} });
      expect(res.status, `${method} ${path}`).toBe(403);
    }
  });

  it("tutors can read the roster but get 403 on admin usage", async () => {
    const cookie = await login(worker, "tess.tutor");
    const roster = await call(worker, "/api/staff/learning/roster?course=sat-math", { cookie });
    expect(roster.status).toBe(200);
    const body = await json<{ students: Array<{ userId: string }> }>(roster);
    expect(body.students.map((s) => s.userId)).toEqual(expect.arrayContaining([IDS.student, IDS.student2]));
    expect(body.students.map((s) => s.userId)).not.toContain(IDS.tutor);
    const admin = await call(worker, "/api/admin/usage", { cookie });
    expect(admin.status).toBe(403);
    expect(await json(admin)).toEqual({ error: "Administrator access required." });
  });

  it("tutors cannot target staff accounts (assertTargetStudent)", async () => {
    const cookie = await login(worker, "tess.tutor");
    const res = await call(worker, "/api/staff/learning/notes", { method: "POST", cookie, body: { userId: IDS.admin, courseId: "ALL", noteText: "hi" } });
    expect(res.status).toBe(403);
    expect(await json(res)).toEqual({ error: "Cannot access or modify non-student accounts." });
  });

  it("admins see platform usage (analytics unconfigured locally)", async () => {
    const cookie = await login(worker, "adam.admin");
    const res = await json(await call(worker, "/api/admin/usage", { cookie }));
    expect(res).toMatchObject({ configured: false, available: false });
    expect(Number(res.totalStudents)).toBeGreaterThanOrEqual(2);
  });
});

describe("v2 worker.ts — overrides and Test-Out reset", () => {
  it("students get 403 on the new staff routes", async () => {
    const cookie = await login(v2Worker, "ava.student");
    for (const [method, path] of [
      ["PUT", "/api/staff/learning/overrides"],
      ["DELETE", "/api/staff/learning/overrides"],
      ["DELETE", "/api/staff/learning/challenge"]
    ] as const) {
      const res = await call(v2Worker, path, { method, cookie, body: { studentId: IDS.student, courseId: "sat-math", unitId: "U2", state: "unlocked", assessmentId: "U2" } });
      expect(res.status, `${method} ${path}`).toBe(403);
      expect(await json(res)).toEqual({ error: "Tutor or admin privileges required." });
    }
  });

  it("a tutor sets, reads back (bootstrap + snapshot) and clears an override", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const set = await call(v2Worker, "/api/staff/learning/overrides", {
      method: "PUT",
      cookie: tutor,
      body: { studentId: IDS.student, courseId: "sat-math", unitId: "U4", state: "locked", reason: "Finish U3 recovery first" }
    });
    expect(await json(set)).toMatchObject({ ok: true, unitId: "U4", state: "locked" });

    const student = await login(v2Worker, "ava.student");
    const boot = await json<{ unitOverrides: Array<Record<string, unknown>> }>(await call(v2Worker, "/api/learning/bootstrap?course=sat-math", { cookie: student }));
    expect(boot.unitOverrides).toEqual([{ unitId: "U4", state: "locked", reason: "Finish U3 recovery first", updatedBy: IDS.tutor, updatedAt: expect.any(Number) }]);

    const snap = await json<{ unitOverrides: unknown[] }>(await call(v2Worker, `/api/staff/learning/student/${IDS.student}?course=sat-math`, { cookie: tutor }));
    expect(snap.unitOverrides).toHaveLength(1);

    const cleared = await call(v2Worker, "/api/staff/learning/overrides", { method: "DELETE", cookie: tutor, body: { studentId: IDS.student, courseId: "sat-math", unitId: "U4" } });
    expect(await json(cleared)).toEqual({ ok: true, removed: 1 });
  });

  it("a tutor opens a final for one student: that student sees it, others do not, and no student can open one", async () => {
    const body = { studentId: IDS.student, courseId: "algebra1", unitId: "FINAL", state: "unlocked", reason: "Opened from Mentor View" };
    const ava = await login(v2Worker, "ava.student");
    for (const method of ["PUT", "DELETE"]) expect((await call(v2Worker, "/api/staff/learning/overrides", { method, cookie: ava, body })).status).toBe(403);
    const opened = async (cookie: string) =>
      (await json<{ unitOverrides: Array<{ unitId: string }> }>(await call(v2Worker, "/api/learning/bootstrap?course=algebra1", { cookie }))).unitOverrides.map((o) => o.unitId);
    expect(await opened(ava)).toEqual([]);

    const tutor = await login(v2Worker, "tess.tutor");
    expect((await call(v2Worker, "/api/staff/learning/overrides", { method: "PUT", cookie: tutor, body })).status).toBe(200);
    expect(await opened(ava)).toEqual(["FINAL"]);
    expect(await opened(await login(v2Worker, "ben@example.test"))).toEqual([]);

    expect((await call(v2Worker, "/api/staff/learning/overrides", { method: "DELETE", cookie: tutor, body })).status).toBe(200);
    expect(await opened(ava)).toEqual([]);
  });

  it("tutors cannot override staff accounts; invalid bodies are 400", async () => {
    const tutor = await login(v2Worker, "tess.tutor");
    const staff = await call(v2Worker, "/api/staff/learning/overrides", { method: "PUT", cookie: tutor, body: { studentId: IDS.admin, courseId: "sat-math", unitId: "U1", state: "unlocked" } });
    expect(staff.status).toBe(403);
    const missing = await call(v2Worker, "/api/staff/learning/overrides", { method: "PUT", cookie: tutor, body: { studentId: "nobody", courseId: "sat-math", unitId: "U1", state: "unlocked" } });
    expect(missing.status).toBe(404);
    const bad = await call(v2Worker, "/api/staff/learning/overrides", { method: "PUT", cookie: tutor, body: { studentId: IDS.student, courseId: "sat-math", unitId: "U1", state: "open" } });
    expect(bad.status).toBe(400);
  });

  it("resetting a Test-Out deletes only that assessment's challenge attempts", async () => {
    const now = Date.now();
    for (const [id, mode, assessment] of [
      ["att-ch-u3a", "challenge", "U3"],
      ["att-st-u3a", "standard", "U3"],
      ["att-ch-u4a", "challenge", "U4"]
    ] as const) {
      await env.DB.prepare(
        "INSERT OR REPLACE INTO learning_assessment_attempts (id, user_id, course_id, assessment_id, form, mode, score, total, pct, created_at, updated_at) VALUES (?, ?, 'sat-math', ?, 'A', ?, 5, 10, 0.5, ?, ?)"
      )
        .bind(id, IDS.student2, assessment, mode, now, now)
        .run();
    }
    const tutor = await login(v2Worker, "tess.tutor");
    const res = await call(v2Worker, "/api/staff/learning/challenge", { method: "DELETE", cookie: tutor, body: { studentId: IDS.student2, courseId: "sat-math", assessmentId: "U3" } });
    expect(await json(res)).toEqual({ ok: true, removed: 1 });
    const left = await env.DB.prepare("SELECT id FROM learning_assessment_attempts WHERE user_id = ? ORDER BY id").bind(IDS.student2).all<{ id: string }>();
    expect(left.results.map((r) => r.id)).toEqual(["att-ch-u4a", "att-st-u3a"]);
  });
});

describe("v2 worker.ts — problem-report queue", () => {
  it("reports saved at the same moment are still listed newest first", async () => {
    const student = await login(v2Worker, "ava.student");
    const seeds = [31, 32, 33, 34, 35, 36];
    for (const seed of seeds) {
      const body = { courseId: "sat-math", skillId: "U1.S2", seed, surface: "study", studentInput: "1", expectedAnswer: "2", note: "" };
      expect((await call(v2Worker, "/api/learning/reports", { method: "POST", cookie: student, body })).status).toBe(200);
    }
    await env.DB.prepare("UPDATE learning_problem_reports SET created_at = 1000 WHERE skill_id = 'U1.S2'").run();
    const tutor = await login(v2Worker, "tess.tutor");
    const list = await json<{ reports: Array<{ seed: number; skillId: string }> }>(await call(v2Worker, "/api/staff/learning/reports", { cookie: tutor }));
    expect(list.reports.filter((r) => r.skillId === "U1.S2").map((r) => r.seed)).toEqual([...seeds].reverse());
  });

  it("students get 403; tutors list open reports newest first and move them through review", async () => {
    const student = await login(v2Worker, "ava.student");
    for (const seed of [11, 22]) {
      const res = await call(v2Worker, "/api/learning/reports", {
        method: "POST",
        cookie: student,
        body: { courseId: "sat-math", skillId: "U1.S1", seed, surface: "study", studentInput: "x=2", expectedAnswer: "x=3", note: "Key looks wrong" }
      });
      expect(res.status).toBe(200);
    }
    expect((await call(v2Worker, "/api/staff/learning/reports", { cookie: student })).status).toBe(403);
    expect((await call(v2Worker, "/api/staff/learning/reports/x", { method: "PATCH", cookie: student, body: { status: "resolved" } })).status).toBe(403);

    const tutor = await login(v2Worker, "tess.tutor");
    const list = await json<{ reports: Array<{ id: string; seed: number; studentName: string; skillId: string; status: string }> }>(
      await call(v2Worker, "/api/staff/learning/reports", { cookie: tutor })
    );
    const mine = list.reports.filter((r) => r.skillId === "U1.S1");
    expect(mine.map((r) => r.seed).slice(0, 2)).toEqual([22, 11]);
    expect(mine[0]!.studentName).not.toBe("");

    const target = mine[0]!.id;
    const patched = await call(v2Worker, `/api/staff/learning/reports/${target}`, { method: "PATCH", cookie: tutor, body: { status: "resolved" } });
    expect(await json(patched)).toMatchObject({ ok: true, status: "resolved" });
    const open = await json<{ reports: Array<{ id: string }> }>(await call(v2Worker, "/api/staff/learning/reports?status=open", { cookie: tutor }));
    expect(open.reports.map((r) => r.id)).not.toContain(target);
    const resolved = await json<{ reports: Array<{ id: string }> }>(await call(v2Worker, "/api/staff/learning/reports?status=resolved", { cookie: tutor }));
    expect(resolved.reports.map((r) => r.id)).toContain(target);

    expect((await call(v2Worker, "/api/staff/learning/reports?status=bogus", { cookie: tutor })).status).toBe(400);
    expect((await call(v2Worker, `/api/staff/learning/reports/${target}`, { method: "PATCH", cookie: tutor, body: { status: "gone" } })).status).toBe(400);
    expect((await call(v2Worker, "/api/staff/learning/reports/missing-id", { method: "PATCH", cookie: tutor, body: { status: "open" } })).status).toBe(404);
  });
});
