/** Mentor View and the admin usage page, driven through the real App against a fake staff API. */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import mockAlgebra from "../fixtures/fixture-algebra/index.ts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import { App } from "../../packages/core/app/App.tsx";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { activeDaysSince, goalAge, summarize } from "../../packages/core/app/mentor/summary.ts";
import type { StudentSnapshot } from "../../packages/core/app/mentor/staff-api.ts";
import { usageAlerts } from "../../packages/core/app/admin/AdminApp.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { FakeServer, json } from "../sync/fake-server.ts";

const DAY = 86_400_000;
const NOW = Date.now();
const entry: CourseEntry = { id: "fixture-algebra", title: "Mock Algebra", category: "Dev", subtitle: "", status: "beta", load: async () => mockAlgebra };

const fsrs = (dueAt: number | null) => ({ stability: 5, difficulty: 5, reps: 4, lapses: 0, lastReviewAt: NOW - 6 * DAY, dueAt });
const skill = (stage: 0 | 1 | 2 | 3, dueAt: number | null, extra: Record<string, unknown> = {}) => ({
  stage,
  fsrs: fsrs(dueAt),
  streak: 0,
  bestStreak: 4,
  recent: [true, true, false, true],
  reps: 10,
  correct: 8,
  proficientAt: NOW - 5 * DAY,
  verifiedAt: stage === 3 ? NOW - 3 * DAY : null,
  lastSeen: NOW - DAY,
  lessonDone: true,
  misconceptions: { slope_sign_flip: 2 },
  pendingColdChecks: 0,
  needsReview: false,
  ...extra
});

function snapshot(): StudentSnapshot {
  return {
    courseId: "fixture-algebra",
    syncedCourses: [{ courseId: "fixture-algebra", revision: 4, updatedAt: NOW - DAY }],
    student: { userId: "s1", username: "ava", displayName: "Ava <b>Bold</b>", loginEmail: "", disabled: false, pendingActivation: false, expired: false, lastLoginAt: NOW - DAY },
    state: {
      schemaVersion: 2,
      skills: { "M1.S1": skill(3, NOW - DAY), "M1.S2": skill(2, NOW + 3 * DAY), "M2.S1": skill(1, null) },
      dailyLog: { [new Date(NOW).toISOString().slice(0, 10)]: { reps: 12, correct: 10, minutes: 9, lessons: 0, sprints: 0 } },
      pins: [{ id: "pin1", skillId: "M2.S1", seed: 77, note: "Why is the slope negative?", reason: "", resolved: false, resolvedAt: null, createdAt: NOW - 2 * DAY }]
    },
    meta: { weeklyGoal: "Finish Unit 2", weeklyGoalUpdatedAt: NOW - 3 * DAY },
    revision: 4,
    updatedAt: NOW - DAY,
    events: [
      {
        id: "gate_stuck:s1:fixture-algebra:U2:2",
        device: "Desktop",
        event_type: "Pin",
        sub_skill: "U2",
        reps: 0,
        accuracy: null,
        top_misconception: "",
        review_link: "",
        elapsed_ms: 0,
        meta: { reason: "gate_stuck", unitId: "U2", assessmentId: "U2", missedSkills: ["M2.S1", "M2.S2"] },
        created_at: NOW - 3600_000
      }
    ],
    notes: [{ id: "n1", course_id: "fixture-algebra", note_text: "Great week!", active: 1, dismissed_at: null, created_at: NOW - DAY }],
    unitOverrides: [],
    attempts: [
      {
        id: "att-u2-ch",
        assessmentId: "U2",
        form: "T",
        mode: "challenge",
        score: 3,
        total: 6,
        pct: 0.5,
        passedGate: false,
        elapsedMs: 300_000,
        items: [
          { s: "M2.S1", sd: 11, a: "-3", ok: false, ms: 5_000 },
          { s: "M2.S2", sd: 12, a: "3, 5", ok: true, ms: 90_000 },
          { s: "M2.S1", sd: 13, a: "2", ok: true, ms: 10_000 },
          { s: "M2.S2", sd: 14, a: "", ok: false, ms: 2_000, err: "t" }
        ],
        createdAt: NOW - 2 * DAY,
        updatedAt: NOW - 2 * DAY
      },
      { id: "att-u1", assessmentId: "U1", form: "A", mode: "standard", score: 6, total: 6, pct: 1, passedGate: true, elapsedMs: 200_000, items: [], createdAt: NOW - 4 * DAY, updatedAt: NOW - 4 * DAY },
      {
        id: "att-u2-st",
        assessmentId: "U2",
        form: "C",
        mode: "standard",
        score: 4,
        total: 6,
        pct: 0.7955,
        passedGate: false,
        elapsedMs: 200_000,
        items: [
          { s: "M2.S1", sd: 21, a: "1", ok: false, ms: 5_000 },
          { s: "M2.S2", sd: 22, a: "2", ok: false, ms: 5_000 }
        ],
        createdAt: NOW - 5 * DAY,
        updatedAt: NOW - 5 * DAY
      }
    ],
    unitChecks: [
      { courseId: "fixture-algebra", assessmentId: "U2", failedTries: 3, passed: false, bestPct: 0.7955, lastFailedAt: NOW - 5 * DAY, stuck: true },
      { courseId: "fixture-algebra", assessmentId: "U1", failedTries: 1, passed: true, bestPct: 1, lastFailedAt: NOW - 6 * DAY, stuck: false }
    ]
  };
}

let server: FakeServer;
let reports: Array<Record<string, unknown>>;
let usage: Record<string, unknown>;
let extraTime = 1.5;

function mount(path: string) {
  history.replaceState(null, "", path);
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  return render(
    <ServicesProvider value={{ api, store, session: new Session(api, store), courses: [entry], site: DEFAULT_SITE, dev: false }}>
      <App />
    </ServicesProvider>
  );
}

beforeEach(() => {
  extraTime = 1.5;
  server = new FakeServer();
  server.user = { id: "t1", username: "tess", displayName: "Tess Tutor", role: "tutor", mustChangePassword: false };
  reports = [
    { id: "r1", userId: "s1", studentName: "Ava", courseId: "fixture-algebra", skillId: "M2.S1", seed: 99, surface: "study", studentInput: "-2", expectedAnswer: "2", note: "Key wrong?", appVersion: "", status: "open", createdAt: NOW, updatedAt: NOW }
  ];
  usage = { totalStudents: 12, activeStudents: 9, syncedSnapshots: 20, syncedLearners: 8, configured: false, available: false, limits: { workerRequests: 100000, d1RowsRead: 5000000, d1RowsWritten: 100000 } };
  server.custom = (method, url, body) => {
    const p = url.pathname;
    if (p === "/api/staff/learning/roster")
      return json(200, {
        students: [
          { userId: "s1", username: "ava", displayName: "Ava <b>Bold</b>", loginEmail: "", disabled: false, pendingActivation: false, expired: false, lastLoginAt: NOW, lastSyncAt: NOW, lastActivityAt: NOW, activeCourseId: "fixture-algebra", currentUnit: "U2", weeklyGoal: "Finish <i>Unit 2</i>", weeklyGoalUpdatedAt: NOW - 12 * DAY,
            timeMultiplier: 1.5,
            failedChecks: [
              { courseId: "fixture-algebra", assessmentId: "U1", failedTries: 1, passed: false, bestPct: 0.65, lastFailedAt: NOW, stuck: false },
              { courseId: "other-course", assessmentId: "U3", failedTries: 3, passed: false, bestPct: 0.7, lastFailedAt: NOW, stuck: true },
              { courseId: "fixture-algebra", assessmentId: "U4", failedTries: 1, passed: false, bestPct: 0.5, lastFailedAt: NOW, stuck: false }
            ],
            currentSkill: "M2.S1", activeDays7: 3, unresolvedPins: 1, masteredCount: 1, tuneUpCount: 0 },
          { userId: "s2", username: "ben", displayName: "Ben", loginEmail: "", disabled: true, pendingActivation: false, expired: false, lastLoginAt: null, lastSyncAt: null, lastActivityAt: null, activeCourseId: "", currentUnit: "", weeklyGoal: "", currentSkill: "", activeDays7: 0, unresolvedPins: 0, masteredCount: 0, tuneUpCount: 0 }
        ]
      });
    if (p === "/api/staff/learning/student/s1") return json(200, { ...snapshot(), timeMultiplier: extraTime });
    if (p === "/api/staff/learning/overrides") return json(200, { ok: true, removed: 1 });
    if (p === "/api/staff/learning/accommodations") {
      extraTime = Number(body?.timeMultiplier);
      return json(200, { ok: true, timeMultiplier: extraTime });
    }
    if (p === "/api/staff/learning/stuck-alert") return json(200, { ok: true, clearedAt: NOW });
    if (p === "/api/staff/learning/challenge") return json(200, { ok: true, removed: 1 });
    if (p === "/api/staff/learning/student/s1/goal") return json(200, { ok: true, revision: 5, updatedAt: NOW, meta: {} });
    if (p === "/api/staff/learning/reports") return json(200, { reports: reports.filter((r) => r.status === (url.searchParams.get("status") ?? "open")) });
    if (p.startsWith("/api/staff/learning/reports/") && method === "PATCH") {
      const r = reports.find((x) => p.endsWith(`/${String(x.id)}`));
      if (r) r.status = body?.status;
      return json(200, { ok: true });
    }
    if (p === "/api/admin/usage") return json(200, usage);
    return null;
  };
});
afterEach(() => cleanup());

async function openAva() {
  mount("/mentor");
  const roster = await screen.findByTestId("roster");
  await within(roster).findByText("Ava <b>Bold</b>");
  fireEvent.click(roster.querySelector("[data-student=s1]")!);
  return screen.findByTestId("student-detail");
}

describe("Mentor View", () => {
  it("loads the roster once, renders names as text and opens a student's overview", async () => {
    const detail = await openAva();
    expect(document.querySelector("b")).toBeNull();
    expect(server.calls.filter((c) => c.path === "/api/staff/learning/roster").length).toBe(1);
    const kpis = await within(detail).findByTestId("kpis");
    expect(within(kpis).getByText("Verified Mastered").parentElement!.textContent).toContain("1");
    expect(within(kpis).getByText("Proficient").parentElement!.textContent).toContain("1");
    expect(within(kpis).getByText("Due for tune-up").parentElement!.textContent).toContain("1");
    expect(within(detail).getByText("Great week!")).toBeTruthy();
    expect(within(detail).getByTestId("weekly-goal").textContent).toContain("Finish Unit 2");
  });

  it("the student list shows the weekly goal with its age, and stuck or failed checks", async () => {
    await openAva();
    const ava = document.querySelector("[data-student=s1]")!;
    expect(ava.querySelector("[data-goal=stale]")!.textContent).toBe("Goal: Finish <i>Unit 2</i>Set 12 days ago, may be old");
    expect(document.querySelector("i")).toBeNull();
    const badges = [...ava.querySelectorAll("[data-check]")].map((b) => b.textContent);
    expect(badges).toEqual(["Stuck: Unit 3 · other-course", "Failed: Unit 1 · 65%"]);
    expect(ava.textContent).toContain("+1 more");
    // No course yet: nothing to set a goal for.
    expect(document.querySelector("[data-student=s2] [data-goal]")).toBeNull();
  });

  it("the overview lists failed checks, opens the test and clears a stuck alert", async () => {
    const detail = await openAva();
    const box = await within(detail).findByTestId("needs-attention");
    expect([...box.querySelectorAll("[data-check]")].map((r) => (r as HTMLElement).dataset.check)).toEqual(["U2"]);
    // 79.55% is under the 80% pass mark and must not read as 80%.
    expect(box.textContent).toContain("Failed 3 times · best 79%, needs 80%");
    expect(box.textContent).toContain("Missed: M2.S1, M2.S2");
    fireEvent.click(within(box).getByText("Clear alert"));
    await within(box).findByText(/Alert cleared/);
    const cleared = server.calls.find((c) => c.path === "/api/staff/learning/stuck-alert")!;
    expect(cleared.method).toBe("DELETE");
    expect(cleared.body).toEqual({ studentId: "s1", courseId: "fixture-algebra", assessmentId: "U2" });
    fireEvent.click(within(box).getByText("See the test"));
    const attempts = await within(detail).findByTestId("attempts");
    expect(attempts.querySelector("[data-attempt=att-u2-st] [data-testid=attempt-detail]")).toBeTruthy();
    expect(attempts.querySelector("[data-attempt=att-u2-st]")!.textContent).toContain("Not passed");
    expect(attempts.querySelector("[data-attempt=att-u1]")!.textContent).not.toContain("Not passed");
  });

  it("shows and changes a student's extra time", async () => {
    const detail = await openAva();
    expect(document.querySelector("[data-student=s1]")!.textContent).toContain("1.5× time");
    expect(document.querySelector("[data-student=s2]")!.textContent).not.toContain("× time");
    const box = await within(detail).findByTestId("extra-time");
    const pressed = () => [...box.querySelectorAll("button")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent);
    expect(pressed()).toEqual(["1.5×"]);
    fireEvent.click(within(box).getByText("1.5×"));
    fireEvent.click(within(box).getByText("2×"));
    await within(box).findByText("Set to 2× time.");
    expect(pressed()).toEqual(["2×"]);
    const sent = server.calls.filter((c) => c.path === "/api/staff/learning/accommodations");
    expect(sent.map((c) => [c.method, c.body])).toEqual([["PUT", { studentId: "s1", timeMultiplier: 2 }]]);
  });

  it("changes the weekly goal", async () => {
    const detail = await openAva();
    const goal = await within(detail).findByTestId("weekly-goal");
    expect(goal.textContent).toContain("active 1 day since then");
    fireEvent.click(within(goal).getByText("Change goal"));
    const input = within(goal).getByLabelText("Weekly goal") as HTMLInputElement;
    expect(input.value).toBe("Finish Unit 2");
    fireEvent.input(input, { target: { value: "Start Unit 3" } });
    fireEvent.click(within(goal).getByText("Save Goal"));
    await within(goal).findByText("Weekly goal saved.");
    expect(server.calls.find((c) => c.path === "/api/staff/learning/student/s1/goal")!.body).toEqual({ courseId: "fixture-algebra", weeklyGoal: "Start Unit 3", baseRevision: 4 });
  });

  it("shows the student's exact unit locks and sends Unlock / Reset Test-Out", async () => {
    const detail = await openAva();
    fireEvent.click(await within(detail).findByRole("tab", { name: "Units & Skills" }));
    const units = await within(detail).findByTestId("unit-access");
    const row = (u: string) => units.querySelector(`[data-unit=${u}]`) as HTMLElement;
    expect(row("U1").dataset.unlocked).toBe("true");
    expect(row("U2").dataset.unlocked).toBe("true");
    expect(row("U3").dataset.unlocked).toBe("false");

    fireEvent.click(within(row("U3")).getByText("Unlock"));
    await waitFor(() => expect(server.calls.some((c) => c.path === "/api/staff/learning/overrides" && c.method === "PUT")).toBe(true));
    expect(server.calls.find((c) => c.method === "PUT" && c.path === "/api/staff/learning/overrides")!.body).toMatchObject({ studentId: "s1", courseId: "fixture-algebra", unitId: "U3", state: "unlocked" });

    fireEvent.click(within(row("U2")).getByText("Reset Test-Out"));
    await waitFor(() => expect(server.calls.some((c) => c.path === "/api/staff/learning/challenge")).toBe(true));
    expect(server.calls.find((c) => c.path === "/api/staff/learning/challenge")!.body).toEqual({ studentId: "s1", courseId: "fixture-algebra", assessmentId: "U2" });

    const table = within(detail).getByTestId("skill-table");
    expect(table.querySelector("[data-skill='M1.S1']")!.textContent).toContain("Verified");
    expect(table.querySelector("[data-skill='M1.S2']")!.textContent).toContain("Proficient");
    expect(table.querySelector("[data-skill='M2.S1']")!.textContent).toContain("Subtract coordinates in the same order");
  });

  it("queues student pins and gate_stuck alerts with Call Pen links; resolving a pin goes through the goal endpoint", async () => {
    const detail = await openAva();
    fireEvent.click(await within(detail).findByRole("tab", { name: /Pins & Check-In/ }));
    const queue = await within(detail).findByTestId("pin-queue");
    expect(queue.querySelector("[data-pin=gate_stuck]")!.textContent).toContain("Missed: M2.S1, M2.S2");
    expect(within(queue).getByText("Clear alert")).toBeTruthy();
    const link = within(queue).getByText("Open Call Pen ↗") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/c/fixture-algebra/study?review=M2.S1:77");
    fireEvent.click(within(queue).getByText("Resolve"));
    await waitFor(() => expect(server.calls.some((c) => c.path === "/api/staff/learning/student/s1/goal")).toBe(true));
    expect(server.calls.find((c) => c.path === "/api/staff/learning/student/s1/goal")!.body).toMatchObject({ resolvePinId: "pin1", baseRevision: 4 });
  });

  it("shows each check's pacing radar with per-item Call Pen links", async () => {
    const detail = await openAva();
    fireEvent.click(await within(detail).findByRole("tab", { name: "Checks" }));
    const attempt = await within(detail).findByTestId("attempt-detail");
    expect(within(attempt).getByTestId("slow-correct").textContent).toContain("Q2 (M2.S2)");
    expect(attempt.querySelectorAll(".pacing-bar").length).toBe(4);
    const items = attempt.querySelectorAll("a.attempt-item");
    expect(items[0]!.getAttribute("href")).toBe("/c/fixture-algebra/study?review=M2.S1:11");
    expect(items[3]!.textContent).toContain("time");
  });

  it("opens the exact question from the student's saved record", async () => {
    const inner = server.custom!;
    server.custom = (method, url, body) => {
      if (url.pathname !== "/api/staff/learning/student/s1") return inner(method, url, body);
      const snap = snapshot();
      const attempt = snap.attempts[0]!;
      const questions = attempt.items.map((it, k) => ({ ...mockAlgebra.engine.generate(it.s, it.sd, { surface: "exam" }), promptText: `Saved question ${k + 1}` }));
      const state = snap.state as Record<string, unknown>;
      const record = { v: 2, id: attempt.id, assessmentId: "U2", seed: 1, createdAt: NOW, items: attempt.items, indices: [0, 1, 2, 3], questions };
      return json(200, { ...snap, state: { ...state, tests: { ...((state.tests as object) ?? {}), [attempt.id]: record } } });
    };
    const detail = await openAva();
    fireEvent.click(await within(detail).findByRole("tab", { name: "Checks" }));
    const attempt = await within(detail).findByTestId("attempt-detail");
    expect(attempt.querySelectorAll("a.attempt-item").length).toBe(0);
    fireEvent.click(attempt.querySelectorAll("button.attempt-item")[0]!);
    expect(within(attempt).getByTestId("attempt-question").textContent).toContain("Saved question 1");
  });

  it("prints a Call Sheet from the overview", async () => {
    const detail = await openAva();
    fireEvent.click(await within(detail).findByText("Print Call Sheet"));
    const preview = await screen.findByTestId("print-preview");
    expect(preview.textContent).toContain("Learner: Ava <b>Bold</b>");
    expect(preview.textContent).toContain("Stuck on U2");
  });

  it("works the problem-report queue", async () => {
    mount("/mentor");
    fireEvent.click(await screen.findByRole("tab", { name: "Problem Reports" }));
    const list = await screen.findByTestId("reports");
    const row = await within(list).findByText(/seed 99/);
    expect(row).toBeTruthy();
    expect((within(list).getByText("Open in Call Pen") as HTMLAnchorElement).getAttribute("href")).toBe("/c/fixture-algebra/study?review=M2.S1:99");
    fireEvent.click(within(list).getByText("Resolve"));
    await waitFor(() => expect(list.querySelector("[data-report=r1]")).toBeNull());
    expect(server.calls.find((c) => c.method === "PATCH")).toMatchObject({ path: "/api/staff/learning/reports/r1", body: { status: "resolved" } });
  });

  it("summarize keeps Proficient and Verified apart and lists due tune-ups", () => {
    const s = summarize(mockAlgebra.config, snapshot(), NOW);
    expect([s.verified, s.proficient, s.learning]).toEqual([1, 1, 1]);
    expect(s.tuneUps.map((t) => t.skillId)).toEqual(["M1.S1"]);
    expect(s.pins.map((p) => p.source)).toEqual(["gate_stuck", "student"]);
    expect(s.activeDays7).toBe(1);
  });

  it("an old stuck event raises no alert once the check is passed or cleared", () => {
    const snap = snapshot();
    expect(snap.events.some((e) => e.meta.reason === "gate_stuck")).toBe(true);
    const u2 = snap.unitChecks![0]!;
    const passed = summarize(mockAlgebra.config, { ...snap, unitChecks: [{ ...u2, passed: true, stuck: false }] }, NOW);
    expect(passed.failedChecks).toEqual([]);
    expect(passed.pins.map((p) => p.source)).toEqual(["student"]);
    const cleared = summarize(mockAlgebra.config, { ...snap, unitChecks: [{ ...u2, stuck: false }] }, NOW);
    expect(cleared.failedChecks.map((c) => c.assessmentId)).toEqual(["U2"]);
    expect(cleared.pins.map((p) => p.source)).toEqual(["student"]);
  });

  it("dates a weekly goal and counts active days since it was set", () => {
    expect(goalAge(null, NOW)).toBeNull();
    expect(goalAge(NOW - 6.9 * DAY, NOW)).toEqual({ days: 6, stale: false });
    expect(goalAge(NOW - 7 * DAY, NOW)).toEqual({ days: 7, stale: true });
    const day = (reps: number) => ({ reps, correct: 0, minutes: 0, lessons: 0, sprints: 0 });
    const dailyLog = { "2026-12-01": day(5), "2026-12-02": day(5), "2026-12-03": day(0), "2026-12-04": day(1) };
    expect(activeDaysSince({ dailyLog }, Date.parse("2026-12-02T20:00:00Z"))).toBe(2);
  });
});

describe("Admin usage page", () => {
  it("shows platform counts and the not-connected notice", async () => {
    server.user = { id: "a1", username: "admin", displayName: "Admin", role: "admin", mustChangePassword: false };
    mount("/admin");
    await waitFor(() => expect(screen.getByTestId("metric-active").textContent).toBe("9"));
    expect(screen.getByTestId("usage-status").textContent).toContain("not connected yet");
  });

  it("shows live metrics and warns at 75%+", async () => {
    server.user = { id: "a1", username: "admin", displayName: "Admin", role: "admin", mustChangePassword: false };
    usage = { ...usage, configured: true, available: true, siteRequests: 1234, siteErrors: 2, accountRequests: 20000, d1RowsRead: 4_000_000, d1RowsWritten: 10, d1Queries: 50, todayUtc: "2026-12-19", fetchedAt: new Date().toISOString(), history: [{ date: "2026-12-19", requests: 1234 }] };
    mount("/admin");
    await waitFor(() => expect(screen.getByTestId("metric-site").textContent).toBe("1,234"));
    expect(screen.getByText(/D1 rows read: 80.0% of the free allowance used \(high warning\)/)).toBeTruthy();
    expect(usageAlerts({ accountRequests: 10, limits: { workerRequests: 100, d1RowsRead: 1, d1RowsWritten: 1 } })).toEqual([]);
  });
});

describe("Mentor View by keyboard and screen reader", () => {
  it("names which student, unit and check each button is for, says right or wrong in words, and labels its tables", async () => {
    mount("/mentor");
    const row = (await within(await screen.findByTestId("roster")).findByText("Ben")).closest(".student-progress-list")!.querySelector<HTMLElement>('[data-student="s1"]')!;
    expect(row.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(row);
    const detail = await screen.findByTestId("student-detail");
    expect(row.getAttribute("aria-pressed")).toBe("true");
    await within(detail).findByRole("tab", { name: "Overview" });
    const tabs = within(detail).getAllByRole("tab");
    tabs[0]!.focus();
    fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabs[1]);
    fireEvent.click(tabs[1]!);
    for (const b of within(await screen.findByTestId("unit-access")).getAllByRole("button", { name: /^(Unlock|Lock)/ })) expect(b.textContent).toMatch(/ock ?\S+/);
    expect(screen.getByTestId("skill-table").closest('[tabindex="0"]')).not.toBeNull();
    fireEvent.click(within(detail).getByRole("tab", { name: "Checks" }));
    const items = [...document.querySelectorAll(".attempt-item")];
    expect(items.map((i) => (i.classList.contains("is-ok") ? "Correct: " : "Missed: "))).toEqual(items.map((i) => i.querySelector(".sr-only")!.textContent));
    expect(items.length).toBeGreaterThan(0);
  });
});
