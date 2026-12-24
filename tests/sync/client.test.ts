import { beforeEach, describe, expect, it } from "vitest";
import { MAX_EVENTS_BATCH, SkillProgressSchema } from "@vdm/contracts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage, scopedKey, type KeyValueStorage } from "../../packages/core/sync/storage.ts";
import { FakeServer } from "./fake-server.ts";

let server: FakeServer;
let store: KeyValueStorage;
let session: Session;
let scheduled: Array<{ fn: () => void; ms: number }>;
let clock: number;

function makeSync(courseId = "mock-a"): CourseSync {
  return new CourseSync({
    courseId,
    api: createApi(server.fetch),
    store,
    session,
    validSkillIds: new Set(["S-1", "S-2"]),
    firstUnitId: "U0",
    now: () => clock,
    schedule: (fn, ms) => {
      const entry = { fn, ms };
      scheduled.push(entry);
      return () => scheduled.splice(scheduled.indexOf(entry), 1);
    }
  });
}

const practiced = (lastSeen: number) => SkillProgressSchema.parse({ stage: 1, reps: 4, correct: 3, lastSeen, fsrs: { stability: 2, difficulty: 5, reps: 4, lapses: 0, lastReviewAt: lastSeen, dueAt: lastSeen + 1 } });

beforeEach(async () => {
  server = new FakeServer();
  store = createMemoryStorage();
  session = new Session(createApi(server.fetch), store, () => clock);
  scheduled = [];
  clock = 1_000_000;
  await session.init();
  server.calls = [];
});

describe("CourseSync local state", () => {
  it("migrates a v1 snapshot once, marks it dirty and keeps it account-scoped", () => {
    store.setItem("vdm_state_mock-a_acct_u1_v1", JSON.stringify({ skills: { "S-1": { status: 3, reps: 9, correct: 8, leitnerBox: 2, lastSeen: 500 }, "GONE": { status: 1 } } }));
    const sync = makeSync();
    const s = sync.state();
    expect(s.schemaVersion).toBe(2);
    expect(s.skills["S-1"]?.stage).toBe(2);
    expect(s.skills.GONE).toBeUndefined();
    expect(s._sync.dirty).toBe(true);
    expect(store.getItem(scopedKey("state", "mock-a", "u1"))).toContain('"schemaVersion":2');
    expect(store.getItem("vdm_state_mock-a_acct_u1_v1")).not.toBeNull();
  });
  it("update() marks dirty and notifies listeners; guests never queue network writes", async () => {
    const sync = makeSync();
    let changes = 0;
    sync.onChange(() => changes++);
    sync.update((d) => void (d.skills["S-1"] = practiced(clock)));
    expect(sync.state()._sync.dirty).toBe(true);
    expect(changes).toBe(1);

    await session.logout();
    const guest = makeSync();
    guest.enqueueEvent({ eventType: "Practice", subSkill: "S-1" });
    guest.submitAttempt({ assessmentId: "U1T", form: "A", mode: "standard", score: 3, total: 4 });
    expect(guest.pendingEvents()).toHaveLength(0);
    expect(guest.outbox()).toHaveLength(0);
    expect(await guest.syncNow()).toMatchObject({ ok: false, unauthenticated: true });
  });
});

describe("CourseSync network", () => {
  it("flushes the outbox, then events in batches of 25, then dirty state with concept deltas", async () => {
    const sync = makeSync();
    sync.submitAttempt({ id: "att_00000001", assessmentId: "U1T", form: "A", mode: "standard", score: 7, total: 10, passedGate: false });
    for (let i = 0; i < 60; i++) sync.enqueueEvent({ eventType: "Practice", subSkill: "S-1", reps: 1 });
    sync.recordConceptDelta({ conceptId: "c.one", stability: 2, difficulty: 5, reps: 1, lapses: 0, masteryStage: 1, proficientAt: null, verifiedAt: null, lastReviewAt: clock, dueAt: clock + 1, lastSkillId: "S-1" });
    sync.update((d) => void (d.skills["S-1"] = practiced(clock)));

    const res = await sync.syncNow();
    expect(res.ok).toBe(true);
    const order = server.calls.map((c) => `${c.method} ${c.path}`);
    expect(order).toEqual([
      "POST /api/learning/attempts",
      "POST /api/learning/events",
      "POST /api/learning/events",
      "POST /api/learning/events",
      "PUT /api/learning/state"
    ]);
    const batches = server.calls.filter((c) => c.path === "/api/learning/events").map((c) => (c.body?.events as unknown[]).length);
    expect(batches).toEqual([MAX_EVENTS_BATCH, MAX_EVENTS_BATCH, 10]);
    const put = server.calls.at(-1)?.body;
    expect(put?.baseRevision).toBe(0);
    expect(put?.conceptDeltas).toHaveLength(1);
    expect(put?.state).not.toHaveProperty("_sync");
    expect(sync.pendingEvents()).toHaveLength(0);
    expect(sync.outbox()).toHaveLength(0);
    expect(sync.pendingConcepts()).toHaveLength(0);
    expect(sync.state()._sync).toMatchObject({ revision: 1, dirty: false });
    expect(sync.status).toBe("synced");
  });

  it("resolves a 409 with one monotonic merge and a retry at the server revision", async () => {
    server.revision = 4;
    server.state = { schemaVersion: 2, skills: { "S-2": practiced(10) } };
    const sync = makeSync();
    sync.update((d) => void (d.skills["S-1"] = practiced(clock)));
    const res = await sync.syncNow();
    expect(res.ok).toBe(true);
    const puts = server.calls.filter((c) => c.path === "/api/learning/state");
    expect(puts.map((p) => p.body?.baseRevision)).toEqual([0, 4]);
    expect(Object.keys(server.state.skills as object).sort()).toEqual(["S-1", "S-2"]);
    expect(sync.state()._sync).toMatchObject({ revision: 5, dirty: false });
  });

  it("goes offline without losing queued work and schedules a backoff retry", async () => {
    const sync = makeSync();
    sync.enqueueEvent({ eventType: "Drill", subSkill: "S-1" });
    server.offline = true;
    const res = await sync.syncNow();
    expect(res).toMatchObject({ ok: false, offline: true });
    expect(sync.status).toBe("offline");
    expect(sync.pendingEvents()).toHaveLength(1);
    expect(scheduled.map((s) => s.ms)).toEqual([2000]);
    server.offline = false;
    scheduled[0]?.fn();
    await new Promise((r) => setTimeout(r, 0));
    await sync.syncNow();
    expect(sync.pendingEvents()).toHaveLength(0);
  });

  it("keeps a failed write queued on 5xx but drops a permanently rejected one", async () => {
    const sync = makeSync();
    sync.reportProblem({ skillId: "S-1", seed: 1, surface: "study", note: "Answer key looks wrong" });
    server.failNext = 503;
    expect((await sync.syncNow()).ok).toBe(false);
    expect(sync.outbox()).toHaveLength(1);
    server.failNext = 400;
    await sync.syncNow();
    expect(sync.outbox()).toHaveLength(0);
  });

  it("reflects attempts in the gating cache at once and survives a bootstrap before they upload", async () => {
    const sync = makeSync();
    server.offline = true;
    const a = sync.submitAttempt({ assessmentId: "U2T", form: "A", mode: "challenge", score: 9, total: 10, passedGate: true });
    expect(a.id).toMatch(/^att_[A-Za-z0-9_-]{12}$/);
    expect(sync.boot().usedChallenges).toEqual(["U2T"]);
    server.offline = false;
    server.extraBootstrap = { usedChallenges: [], recentAttempts: [] };
    server.failNext = 503; // outbox flush fails, bootstrap still runs afterwards
    await sync.syncNow();
    await sync.bootstrap();
    expect(sync.boot().usedChallenges).toEqual(["U2T"]);
    expect(sync.boot().recentAttempts.map((x) => x.id)).toEqual([a.id]);
    await sync.syncNow();
    expect(server.attempts.has(a.id)).toBe(true);
  });

  it("keeps the student's extra time for offline tests, and ignores a value it does not know", async () => {
    const sync = makeSync();
    expect(sync.boot().accommodations.timeMultiplier).toBe(1);
    for (const [sent, kept] of [[1.5, 1.5], [7, 1.5], [1, 1]] as const) {
      server.extraBootstrap = { accommodations: { timeMultiplier: sent } };
      await sync.bootstrap();
      expect(sync.boot().accommodations.timeMultiplier).toBe(kept);
    }
  });

  it("bootstrap adopts newer server state when local is clean and merges when local is dirty", async () => {
    server.revision = 3;
    server.state = { schemaVersion: 2, skills: { "S-2": practiced(10) } };
    server.meta = { weeklyGoal: "Finish Unit 2", weeklyGoalUpdatedAt: 50 };
    const sync = makeSync();
    expect((await sync.bootstrap()).ok).toBe(true);
    expect(Object.keys(sync.state().skills)).toEqual(["S-2"]);
    expect(sync.state()._sync.revision).toBe(3);
    expect(sync.meta().weeklyGoal).toBe("Finish Unit 2");

    sync.update((d) => void (d.skills["S-1"] = practiced(clock)));
    server.revision = 4;
    await sync.bootstrap();
    await new Promise((r) => setTimeout(r, 0));
    expect(Object.keys(sync.state().skills).sort()).toEqual(["S-1", "S-2"]);
  });

  it("drops to signed-out handling on 401 without scheduling retries", async () => {
    const sync = makeSync();
    sync.update(() => undefined);
    server.failNext = 401;
    expect(await sync.syncNow()).toMatchObject({ ok: false, status: 401 });
    expect(scheduled).toHaveLength(0);
  });
});

describe("JSON backup", () => {
  it("round-trips through export/import and rejects other courses", () => {
    const a = makeSync();
    a.update((d) => void (d.skills["S-1"] = practiced(clock)));
    const file = a.exportBackup();
    expect(JSON.parse(file).format).toBe("vdm-learning-backup-v2");
    const b = makeSync("mock-a");
    store.removeItem(scopedKey("state", "mock-a", "u1"));
    b.importBackup(file);
    expect(b.state().skills["S-1"]?.reps).toBe(4);
    expect(() => makeSync("mock-b").importBackup(file)).toThrow(/mock-a/);
    expect(() => b.importBackup("not json")).toThrow(/valid backup/);
  });
  it("accepts v1 backups", () => {
    const sync = makeSync();
    sync.importBackup(JSON.stringify({ format: "vdm-learning-backup-v1", courseId: "mock-a", state: { skills: { "S-2": { status: 2, reps: 5, correct: 4, lastSeen: 9 } } } }));
    expect(sync.state().skills["S-2"]?.stage).toBe(1);
  });
});

describe("Session", () => {
  it("signs in, caches a non-sensitive identity for offline boot, and clears only that account on sign-out", async () => {
    server.user = null;
    await session.init();
    expect(session.user).toBeNull();
    server.user = { id: "u1", username: "stu", displayName: "Stu", role: "student", mustChangePassword: false };
    expect((await session.login({ identifier: "stu", password: "nope" })).error).toMatch(/Incorrect/);
    expect((await session.login({ identifier: "stu", password: "pw" })).ok).toBe(true);
    expect(store.getItem("vdm_last_session_v2")).not.toContain("pw");

    const fresh = new Session(createApi(server.fetch), store, () => clock);
    server.offline = true;
    expect(await fresh.init()).toMatchObject({ authenticated: true, offline: true });
    server.offline = false;

    store.setItem("vdm_state_mock-a_acct_u1_v2", "{}");
    store.setItem("vdm_queue_mock-a_acct_u1_v1", "[]");
    store.setItem("vdm_state_mock-a_acct_u2_v2", "{}");
    await session.logout();
    expect(store.getItem("vdm_state_mock-a_acct_u1_v2")).toBeNull();
    expect(store.getItem("vdm_queue_mock-a_acct_u1_v1")).toBeNull();
    expect(store.getItem("vdm_state_mock-a_acct_u2_v2")).toBe("{}");
    expect(store.getItem("vdm_last_session_v2")).toBeNull();
  });
  it("ignores an expired offline identity", async () => {
    store.setItem("vdm_last_session_v2", JSON.stringify({ id: "u1", username: "s", displayName: "s", role: "student", mustChangePassword: false, _cachedAt: 1 }));
    clock = 8 * 86_400_000;
    server.offline = true;
    const s = new Session(createApi(server.fetch), store, () => clock);
    expect((await s.init()).authenticated).toBe(false);
  });
});

describe("CourseSync status honesty", () => {
  it("does not report synced when offline and nothing was sent, and recovers once a request succeeds", async () => {
    const sync = makeSync();
    server.offline = true;
    await sync.bootstrap();
    await sync.syncNow();
    expect(sync.status).toBe("offline");
    // Nothing queued: no request goes out, so the client cannot know it is back online yet.
    expect(sync.hasPendingWork()).toBe(false);
    await sync.syncNow();
    expect(sync.status).toBe("offline");
    server.offline = false;
    sync.update(() => undefined);
    await sync.syncNow();
    expect(sync.status).toBe("synced");
  });
});
