/** The study plan by test date: its rules on many made-up SAT and ACT students, and the card students and tutors see. */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, migrateSyncState, type AttemptSummary, type CourseModule, type Goals, type SyncStateV2, type UnitAccess } from "@vdm/contracts";
import { createRng, planWeekLengths, type TestDatePlan } from "@vdm/math-kernel";
import { listCourses } from "../../courses/registry.ts";
import { StudentPlan } from "../../packages/core/app/mentor/MentorApp.tsx";
import { createStaffApi, type StudentSnapshot } from "../../packages/core/app/mentor/staff-api.ts";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { daysUntil, planBuckets, studyPlan } from "../../packages/core/learn/study-plan.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync, emptyBootstrapCache, type BootstrapCache } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const live = listCourses({ dev: false });
const load = (id: string) => live.find((c) => c.id === id)!.load();
const [sat, act, algebra1] = await Promise.all([load("sat-math"), load("act-math"), load("algebra1")]);
const DAY = 86_400_000;
const NOW = new Date(2027, 0, 4, 15).getTime();
const dateIn = (days: number) => {
  const d = new Date(2027, 0, 4 + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const goals = (days: number, targetScore: number | null): Goals => ({ targetScore, testDate: dateIn(days), selfScore: null, selfScoreAt: null, selfDomainBars: {} });
const placement: AttemptSummary = { id: "p", assessmentId: "DIAG", form: "A", mode: "diagnostic", pct: 0.5, passedGate: false, createdAt: NOW - DAY };
const skillsOf = (m: CourseModule) => m.config.units.flatMap((u) => u.skills.map((s) => ({ ...s, unitId: u.id })));

/** Skill progress as the app saves it. */
function progress(marks: Record<string, "mastered" | "weak" | "started">): SyncStateV2 {
  const skills = Object.fromEntries(
    Object.entries(marks).map(([id, m]) => [id, { stage: m === "mastered" ? 3 : 1, fsrs: { stability: 1, difficulty: 5, reps: 5, lapses: 0, lastReviewAt: NOW, dueAt: NOW }, reps: 5, needsReview: m === "weak" }])
  );
  return migrateSyncState({ schemaVersion: 2, skills });
}
function student(m: CourseModule, days: number, target: number | null, o: { state?: SyncStateV2; boot?: Partial<BootstrapCache> } = {}) {
  const state = o.state ?? emptySyncStateV2();
  const boot: BootstrapCache = { ...emptyBootstrapCache(), recentAttempts: [placement], goals: goals(days, target), ...o.boot };
  return { state, boot, access: computeAccess(m.config, "student", boot, state) };
}
const planFor = (m: CourseModule, days: number, target: number | null, o: Parameters<typeof student>[3] = {}) => studyPlan(m, student(m, days, target, o), NOW)!;
const order = (p: TestDatePlan) => p.weeks.flatMap((w) => w.items);
const testWeeks = (p: TestDatePlan) => p.weeks.filter((w) => w.practiceTest).map((w) => w.week);

/** Everything a plan must never do, checked against the course's own locks. Returns what is wrong (plain checks: `expect` is slow here). */
function problems(m: CourseModule, plan: TestDatePlan, data: { state: SyncStateV2; access: readonly UnitAccess[] }, days: number, target: number): string[] {
  const bad: string[] = [];
  const must = (ok: boolean, text: string) => void (ok || bad.push(text));
  const buckets = planBuckets(m.config, data.state);
  const skills = skillsOf(m);
  must(plan.weeks.reduce((n, w) => n + w.days, 0) === days, "days");
  for (const w of plan.weeks) must(w.minutes <= w.budget, `week ${w.week} has ${w.minutes} of ${w.budget} minutes`);
  const end = plan.weeks.at(-1);
  if (plan.mode === "full") must(!!end?.last && end.days === 7 && end.items.length === 0 && !end.practiceTest, "last week");

  const finished = new Set(data.access.filter((a) => a.finished).map((a) => a.unitId));
  const opened = new Set(data.access.filter((a) => a.unlocked).map((a) => a.unitId));
  const isOpen = (u: string) => opened.has(u) || finished.has(u) || m.config.units.find((x) => x.id === u)!.prereqUnits!.every((p) => finished.has(p));
  const tier = (id: string) => m.studyPlan!.skills[id]!.tier;
  const done = new Set<string>();
  const all = new Set(plan.scheduledSkills);
  for (const it of order(plan)) {
    if (it.kind === "unit-check") {
      must(isOpen(it.id), `${it.id} check while closed`);
      for (const s of skills) if (s.unitId === it.id && !s.skillGate && buckets[s.id] !== "mastered" && tier(s.id) === "core") must(done.has(s.id), `${it.id} check before ${s.id}`);
      finished.add(it.id);
      continue;
    }
    const s = skills.find((x) => x.id === it.id)!;
    must(isOpen(s.unitId), `${s.id} while its unit is closed`);
    for (const u of s.skillGate?.requiresUnits ?? []) must(finished.has(u), `${s.id} before ${u}`);
    must(!done.has(s.id), `${s.id} twice`);
    done.add(s.id);
  }
  // Every skill is mastered, planned or listed as not fitting: exactly one of the three.
  const cut = new Set(plan.cuts.map((c) => c.skillId));
  for (const s of skills) must([buckets[s.id] === "mastered", all.has(s.id), cut.has(s.id)].filter(Boolean).length === 1, `${s.id} lost or repeated`);
  // Stretch skills wait for the target, or for every core skill.
  const min = m.config.testDatePlan?.stretchTargetThreshold ?? m.config.targetScore!.stretchThreshold;
  if (target < min && [...all].some((id) => tier(id) === "stretch")) must([...cut].every((id) => tier(id) === "stretch"), "stretch before core");
  if (plan.mode === "review") for (const id of all) must(buckets[id] === "weak", `${id} is not a weak spot`);
  return bad;
}

describe("study plan rules", () => {
  for (const [m, targets] of [[sat, [500, 640, 700, 800]], [act, [18, 24, 30]]] as const) {
    it(`holds for every length from 1 day to 30 weeks (${m.studyPlan!.testName})`, () => {
      const rng = createRng(m === sat ? 11 : 12);
      const ids = skillsOf(m).map((s) => s.id);
      const units = m.config.units.map((u) => u.id);
      const bad: string[] = [];
      for (let days = 0; days <= 210; days++) {
        for (const target of targets) {
          for (let kind = 0; kind < 3; kind++) {
            const marks: Parameters<typeof progress>[0] = {};
            if (kind > 0) for (const id of ids) if (rng.int(0, 3) === 0) marks[id] = (["weak", "started", "mastered"] as const)[rng.int(0, 2)]!;
            const boot: Partial<BootstrapCache> = {};
            if (kind === 2) {
              const [a, b] = [units[rng.int(0, units.length - 1)]!, units[rng.int(0, units.length - 1)]!];
              boot.recentAttempts = [placement, { id: "g", assessmentId: a, form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: NOW - DAY }];
              boot.unitOverrides = [{ unitId: b, state: rng.int(0, 1) ? "locked" : "unlocked", reason: "", updatedBy: null, updatedAt: 1 } as BootstrapCache["unitOverrides"][number]];
              boot.accommodations = { timeMultiplier: ([1, 1.5, 2] as const)[rng.int(0, 2)]! };
            }
            const data = student(m, days, target, { state: progress(marks), boot });
            const plan = studyPlan(m, data, NOW)!;
            for (const b of problems(m, plan, data, days, target)) bad.push(`${days} days, ${target}, student ${kind}: ${b}`);
          }
        }
      }
      expect(bad).toEqual([]);
    });
  }

  it("counts weeks back from the test, so only the first week changes length", () => {
    expect(planWeekLengths(56)).toEqual(Array(8).fill(7));
    expect(planWeekLengths(59)).toEqual([3, ...Array(8).fill(7)]);
    expect(planWeekLengths(57)).toEqual([8, ...Array(7).fill(7)]);
    expect(planWeekLengths(15)).toEqual([8, 7]);
    expect([planWeekLengths(13), planWeekLengths(0)]).toEqual([[13], []]);
  });

  it("puts weak skills first, then the skills that count most", () => {
    const weak = ["U1.S2", "U1.S3", "U3.S1", "U8.S2"];
    const o = order(planFor(sat, 56, 700, { state: progress(Object.fromEntries(weak.map((id) => [id, "weak"]))) }));
    expect(o.slice(0, 4).map((i) => i.id).sort()).toEqual(weak);
    expect(o.slice(0, 5).map((i) => i.weak)).toEqual([true, true, true, true, false]);
  });

  it("plans a practice test about every 3 weeks and one the week before the last, and drops one just taken", () => {
    expect(testWeeks(planFor(sat, 56, 700))).toEqual([3, 6, 7]);
    // Six weeks out, the test planned for this week goes away once it is taken.
    const old = { ...placement, createdAt: NOW - 30 * DAY };
    const mock = (daysAgo: number): AttemptSummary => ({ ...placement, id: "m", assessmentId: "MOCK1", mode: "standard", createdAt: NOW - daysAgo * DAY });
    expect(testWeeks(planFor(sat, 42, 700, { boot: { recentAttempts: [old] } }))).toEqual([1, 4, 5]);
    expect(testWeeks(planFor(sat, 41, 700, { boot: { recentAttempts: [mock(1), old] } }))).toEqual([4, 5]);
    // The last one is still asked for after a test in an earlier week, and not after one taken in its own week.
    expect(testWeeks(planFor(sat, 14, 700, { boot: { recentAttempts: [mock(1), old] } }))).toEqual([1]);
    expect(testWeeks(planFor(sat, 12, 700, { boot: { recentAttempts: [mock(1), old] } }))).toEqual([]);
    expect(testWeeks(planFor(sat, 3, 700))).toEqual([]);
  });

  it("shows only weak spots and one practice test in the last two weeks", () => {
    const p = planFor(act, 10, 24, { state: progress({ "U1.S1": "weak", "U1.S2": "started" }) });
    expect(p.mode).toBe("review");
    expect(p.scheduledSkills).toEqual(["U1.S1"]);
    expect(testWeeks(p)).toEqual([1]);
  });

  it("holds skills in a unit the tutor closed", () => {
    const boot = { unitOverrides: [{ unitId: "U1", state: "locked", reason: "", updatedBy: null, updatedAt: 1 } as BootstrapCache["unitOverrides"][number]] };
    const p = planFor(sat, 180, 700, { boot });
    expect(p.cuts.filter((c) => c.reason === "held").map((c) => c.skillId).every((id) => id.startsWith("U1."))).toBe(true);
    expect(p.scheduledSkills.some((id) => id.startsWith("U2."))).toBe(false);
  });

  it("frees time when skills are mastered", () => {
    const before = planFor(sat, 56, 700).scheduledSkills;
    const after = planFor(sat, 56, 700, { state: progress(Object.fromEntries(before.slice(0, 8).map((id) => [id, "mastered"]))) });
    expect(after.scheduledSkills.length + 8).toBeGreaterThan(before.length);
  });

  it("counts calendar days, not hours", () => {
    expect(daysUntil(dateIn(1), new Date(2027, 0, 4, 23, 59).getTime())).toBe(1);
    expect(daysUntil(dateIn(0), new Date(2027, 0, 4, 0, 1).getTime())).toBe(0);
    // Across the March clock change.
    expect(daysUntil("2027-03-15", new Date(2027, 2, 13, 23, 30).getTime())).toBe(2);
  });
});

// ------------------------------------------------------------------ the cards

let sync: CourseSync;
let server: FakeServer;
async function open(m: CourseModule, bootstrap: Record<string, unknown> = {}, state?: SyncStateV2) {
  history.replaceState(null, "", `/c/${m.config.id}/study`);
  server = new FakeServer();
  server.extraBootstrap = bootstrap;
  server.custom = (method, url) => (method === "PUT" && url.pathname === "/api/learning/goals" ? new Response('{"ok":true}', { status: 200 }) : null);
  if (state) {
    server.state = state as unknown as Record<string, unknown>;
    server.revision = 1;
  }
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  sync = new CourseSync({ courseId: m.config.id, api, store, session, firstUnitId: m.config.units[0]!.id, now: () => NOW, schedule: () => () => undefined });
  await sync.bootstrap();
  render(
    <ServicesProvider value={{ api, store, session, courses: live, site: DEFAULT_SITE, dev: false }}>
      <ToolsProvider desmosUrl={m.config.desmosUrl} guides={[]} referenceSheet={m.tools?.referenceSheet} defaultAngle="deg">
        <StudyDesk module={m} sync={sync} mathLoader={() => Promise.resolve(false)} now={() => NOW} origin="https://learning.test" />
      </ToolsProvider>
    </ServicesProvider>
  );
}
const saves = () => server.calls.filter((c) => c.path === "/api/learning/goals");
const type = (box: HTMLElement, label: string, value: string) => fireEvent.input(within(box).getByLabelText(label), { target: { value } });
const press = (box: HTMLElement, name: string) => fireEvent.click(within(box).getByRole("button", { name }));
afterEach(() => cleanup());

describe("Study Plan card", () => {
  it("asks for a date, then for the placement test, and saves once", async () => {
    await open(sat);
    const card = screen.getByTestId("study-plan");
    expect(card.textContent).toContain("Enter your SAT date");
    type(card, "Test date", dateIn(-1));
    press(card, "Save");
    expect(within(card).getByRole("alert").textContent).toContain("has not passed");
    type(card, "Test date", dateIn(56));
    type(card, "Target score", "705");
    press(card, "Save");
    expect(within(card).getByRole("alert").textContent).toContain("from 400 to 800, in steps of 10");
    type(card, "Target score", "720");
    press(card, "Save");
    await waitFor(() => expect(saves()).toHaveLength(1));
    expect(saves()[0]!.body).toEqual({ ...goals(56, 720), courseId: "sat-math" });
    expect(card.textContent).toContain("Your SAT is in 56 days. Target: 720.");
    expect(card.textContent).toContain("Take the Placement Diagnostic first.");
    expect(within(card).queryByTestId("study-plan-body")).toBeNull();
    await sync.syncNow();
    expect(saves()).toHaveLength(1);
  });

  it("shows the plan by week, opens a skill's lesson, and lists what won't fit", async () => {
    await open(sat, { goals: goals(56, 700), recentAttempts: [placement] }, progress({ "U1.S2": "weak" }));
    const card = screen.getByTestId("study-plan");
    const week = within(card).getByTestId("plan-this-week");
    expect(week.textContent).toContain("This week (through Jan 10, about 40 minutes a day, 5 days)");
    expect(week.querySelector("li")!.textContent).toMatch(/^1\.2 .*weak spot/);
    expect(within(card).getByTestId("plan-tests").textContent).toBe("Practice tests: weeks 3, 6 and 7. Last week: no new skills. Warm-Ups and one short set a day.");
    const p = planFor(sat, 56, 700, { state: progress({ "U1.S2": "weak" }) });
    const cuts = within(card).getByTestId("plan-cuts");
    expect(cuts.textContent).toContain(`Won't fit before your test: ${p.cuts.length} skills`);
    expect(cuts.querySelectorAll("li")).toHaveLength(p.cuts.length);
    press(card, "Open 1.2");
    await waitFor(() => expect(screen.getByRole("tab", { name: "Lesson" }).getAttribute("aria-selected")).toBe("true"));
    expect(location.search).toContain("U1.S2");
  });

  it("ACT keeps one target: Study Setup sets it and the plan follows", async () => {
    await open(act, { goals: goals(56, null), recentAttempts: [placement] });
    const card = () => screen.getByTestId("study-plan");
    expect(card().textContent).toContain("Your ACT is in 56 days. Target: 24.");
    press(card(), "Change");
    expect(within(card()).queryByLabelText("Target score")).toBeNull();
    const setup = screen.getByTestId("attempt-plan-widget");
    type(setup, "Target score", "30");
    press(setup, "Save Attempt Plan");
    await waitFor(() => expect(card().textContent).toContain("Target: 30."));
    expect(sync.state().attemptPlan!.targetScale).toBe(30);
    await waitFor(() => expect(saves().map((c) => c.body!.targetScore)).toEqual([30]));
    expect((within(screen.getByTestId("attempt-plan-widget")).getByLabelText("Target score") as HTMLInputElement).value).toBe("30");
  });

  it("handles test day, a past date, and courses without a test", async () => {
    await open(sat, { goals: goals(0, 700), recentAttempts: [placement] });
    expect(screen.getByTestId("study-plan").textContent).toContain("Your SAT is today.");
    cleanup();
    await open(sat, { goals: goals(-3, 700), recentAttempts: [placement] });
    expect(screen.getByTestId("study-plan").textContent).toContain("Your SAT date has passed. Enter your next date for a new plan.");
    expect(within(screen.getByTestId("study-plan")).getByLabelText("Test date")).toBeTruthy();
    cleanup();
    await open(algebra1);
    expect(screen.queryByTestId("study-plan")).toBeNull();
  });

  it("keeps an unsent date over the server's copy, and sends only the newest", async () => {
    await open(sat, { goals: goals(90, 650) });
    server.offline = true;
    sync.setGoals({ testDate: dateIn(40) });
    sync.setGoals({ testDate: dateIn(41) });
    await sync.syncNow();
    server.offline = false;
    await sync.bootstrap();
    expect(sync.boot().goals!.testDate).toBe(dateIn(41));
    await sync.syncNow();
    expect(saves().filter((c) => c.body!.testDate === dateIn(41))).toHaveLength(1);
    expect(sync.outbox()).toEqual([]);
    expect(saves().some((c) => c.body!.testDate === dateIn(40))).toBe(false);
  });
});

describe("the tutor's page", () => {
  it("sets a student's date and target, keeps the other saved fields, and shows the same plan", async () => {
    const fake = new FakeServer();
    fake.custom = (method, url) => (method === "PUT" && url.pathname === "/api/staff/learning/goals" ? new Response('{"ok":true}', { status: 200 }) : null);
    const api = createStaffApi(createApi(fake.fetch));
    const base = { courseId: "act-math", student: { userId: "s1" }, notes: [], unitOverrides: [], updatedAt: NOW, attempts: [{ ...placement, items: [] }] } as unknown as StudentSnapshot;
    const state = progress({ "U1.S2": "weak" });
    const view = (snap: StudentSnapshot) => <StudentPlan api={api} snap={snap} module={act} summary={{ state }} now={NOW} onSaved={() => Promise.resolve()} />;
    const r = render(view({ ...base, goals: { ...goals(56, 24), testDate: null, selfScore: 22, selfScoreAt: 5 } }));
    const box = screen.getByTestId("student-plan");
    expect(box.textContent).toContain("No test date set");
    type(box, "Test date", dateIn(56));
    type(box, "Target score", "28");
    press(box, "Save");
    await within(box).findByText(/^Saved\./);
    expect(fake.calls.map((c) => c.body)).toEqual([{ ...goals(56, 28), selfScore: 22, selfScoreAt: 5, studentId: "s1", courseId: "act-math" }]);
    r.rerender(view({ ...base, goals: goals(56, 28) }));
    expect(box.textContent).toContain("Their ACT is in 56 days. Target: 28.");
    const planned = [...box.querySelectorAll<HTMLElement>("[data-plan-item]")].map((x) => x.dataset.planItem);
    expect(planned).toEqual(planFor(act, 56, 28, { state }).weeks[0]!.items.map((i) => i.id));
    expect(within(box).queryByRole("button", { name: /^Open/ })).toBeNull();
  });
});
