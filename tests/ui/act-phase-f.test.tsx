/** Phase F tests: Formula Deck FSRS UI, Study Desk preferences/Attempt Plan/Test-Day Playbook, calcPreference ordering, Timer-Off, Hide-Timer, and Mentor View ACT panels. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { emptySyncStateV2 } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import actCourse from "../../courses/act-math/index.ts";
import { FormulaDeckView } from "../../packages/core/app/study/FormulaDeck.tsx";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { DrillApp } from "../../packages/core/app/drill/DrillApp.tsx";
import { ExamApp } from "../../packages/core/app/exam/ExamApp.tsx";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { MentorApp } from "../../packages/core/app/mentor/MentorApp.tsx";
import { summarize } from "../../packages/core/app/mentor/summary.ts";
import type { StudentSnapshot } from "../../packages/core/app/mentor/staff-api.ts";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ReviewApp } from "../../packages/core/app/review/ReviewApp.tsx";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { stubEngine } from "../../packages/core/dev/fixtures.ts";
import { FakeServer, json } from "../sync/fake-server.ts";

afterEach(() => cleanup());

const NOW = Date.UTC(2026, 11, 20, 15);
const now = () => NOW;
const noMathLive = () => Promise.resolve(false);

async function makeHarness() {
  const server = new FakeServer();
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  const sync = new CourseSync({
    courseId: actCourse.config.id,
    api,
    store,
    session,
    validSkillIds: new Set(actCourse.config.units.flatMap((u) => u.skills.map((s) => s.id))),
    firstUnitId: "U0",
    now,
    schedule: () => () => undefined
  });
  await sync.bootstrap();
  const wrap = (child: preact.ComponentChildren) => (
    <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
      <ToolsProvider desmosUrl={actCourse.config.desmosUrl} guides={actCourse.config.desmosGuides} referenceSheet={actCourse.tools?.referenceSheet} defaultAngle="deg">
        {child}
      </ToolsProvider>
    </ServicesProvider>
  );
  return { server, store, api, session, sync, wrap };
}

describe("ACT Phase F: Formula Deck, Preferences, Test-Day Playbook & LessonView", () => {
  it("loads the 47-formula deck, reveals Recall/Apply cards and persists FSRS reviews", async () => {
    const entries = await actCourse.formulaDeck!();
    expect(entries).toHaveLength(47);
    const { sync } = await makeHarness();
    const access = computeAccess(actCourse.config, "student", sync.boot(), sync.state());

    render(<FormulaDeckView entries={entries} config={actCourse.config} state={sync.state()} access={access} sync={sync} now={now} />);
    const cardEl = screen.getByTestId("formula-card");
    const firstKey = cardEl.getAttribute("data-card-key")!;
    expect(firstKey).toBeTruthy();

    fireEvent.click(screen.getByText("Reveal Answer"));
    expect(screen.getByTestId("formula-answer")).toBeTruthy();
    fireEvent.click(screen.getByText("Good"));

    const saved = sync.state().formulaDeck[firstKey];
    expect(saved).toBeDefined();
    expect(saved!.reps).toBe(1);
    expect(saved!.dueAt).toBeGreaterThan(NOW);
  });

  it("reorders Handheld steps before Desmos steps in calculator cards when calcPreference is handheld", async () => {
    const u0 = await actCourse.lessons("U0");
    const lesson = u0["U0.S4"]!;
    const { container: desmosDom, unmount: unmount1 } = render(
      <LessonView lesson={lesson} courseId="act-math" engine={stubEngine} calcPreference="desmos" mathLoader={noMathLive} />
    );
    const desmosText = desmosDom.textContent ?? "";
    expect(desmosText.indexOf("Desmos 1.")).toBeLessThan(desmosText.indexOf("Handheld 1."));
    unmount1();

    const { container: handDom } = render(
      <LessonView lesson={lesson} courseId="act-math" engine={stubEngine} calcPreference="handheld" mathLoader={noMathLive} />
    );
    const handText = handDom.textContent ?? "";
    expect(handText.indexOf("Handheld 1.")).toBeLessThan(handText.indexOf("Desmos 1."));
  });

  it("StudyDesk surfaces Formula Deck tab, Attempt Plan save, Calculator/Test Mode toggles and Test-Day Playbook", async () => {
    const { sync, wrap } = await makeHarness();
    render(wrap(<StudyDesk module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));

    await waitFor(() => {
      expect(screen.getByTestId("today-formula-card")).toBeTruthy();
      expect(screen.getByTestId("test-day-playbook")).toBeTruthy();
    });
    expect(screen.getByRole("tab", { name: "Formulas" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Handheld" }));
    fireEvent.click(screen.getByRole("button", { name: "Paper" }));
    expect(sync.state().preferences.calcPreference).toBe("handheld");
    expect(sync.state().preferences.testMode).toBe("paper");
    const firstCard = screen.getByTestId("test-day-playbook").querySelector("[data-testday-card]");
    expect(firstCard?.getAttribute("data-testday-card")).toBe("paper-format");

    fireEvent.input(screen.getByLabelText("Target score"), { target: { value: "25" } });
    fireEvent.input(screen.getByLabelText("Attempted accuracy (%)"), { target: { value: "85" } });
    fireEvent.click(screen.getByText("Save Attempt Plan"));
    expect(sync.state().attemptPlan).toMatchObject({ targetScale: 25, targetRaw: 25, attempt: 28, guess: 13 });
  });
});

describe("ACT Phase F: Timer-Off & Hide-Timer enforcement", () => {
  it("omits the Hide timer button in ExamApp when features.exam.hideTimerToggle is false", async () => {
    const { sync, wrap } = await makeHarness();
    render(wrap(<ExamApp module={actCourse} sync={sync} assessmentId="U0" mathLoader={noMathLive} now={now} />));
    fireEvent.click(screen.getByText(/Start/));
    expect(screen.getByTestId("exam-timer")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Hide" })).toBeNull();
  });

  it("supports Timer Off on DrillApp (switches sprint to Untimed Set and persists preference)", async () => {
    const { sync, wrap } = await makeHarness();
    render(wrap(<DrillApp module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));
    fireEvent.click(screen.getByTestId("drill-timer-off"));
    expect(sync.state().preferences.timerOff).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Untimed Set" }));
    expect(screen.getByTestId("sprint-timer").textContent).toBe("Untimed Set");
    // The timer cannot be switched partway through a set.
    expect(screen.queryByTestId("drill-timer-off")).toBeNull();
  });

  it("the drill menu names the unit its questions come from (ACT drills leave Unit 0 out)", async () => {
    const { sync, wrap } = await makeHarness();
    sync.updateMeta({ currentUnit: "U0" });
    render(wrap(<DrillApp module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));
    const item = await screen.findByTestId("drill-item");
    const menu = screen.getByLabelText("Select active unit") as HTMLSelectElement;
    expect(menu.value).toBe("U1");
    expect([...menu.options].map((o) => o.value)).not.toContain("U0");
    expect(item.dataset.skill).toMatch(/^U1\./);
  });

  it("an Untimed Set waits after every answer, offers the worked steps on a miss and ends under its own name", async () => {
    const { sync, wrap } = await makeHarness();
    sync.update((s) => {
      s.preferences = { ...s.preferences, timerOff: true };
    });
    render(wrap(<DrillApp module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));
    fireEvent.click(await screen.findByRole("button", { name: "Untimed Set" }));
    const answer = (right: boolean) => {
      const item = screen.getByTestId("drill-item");
      const el = item.querySelector<HTMLElement>(".item")!;
      const p = actCourse.engine.generate(el.dataset.skill!, Number(el.dataset.seed), { surface: "drill" });
      const i = p.choices!.findIndex((c) => (gradeItem(p, c.id).status === "correct") === right);
      const letter = p.choices![i]!.id;
      fireEvent.click([...item.querySelectorAll("button, label")].find((b) => b.textContent!.trim().startsWith(letter))!);
      fireEvent.click(screen.getByRole("button", { name: "Check" }));
      return el.dataset.seed;
    };
    const seed = () => screen.getByTestId("drill-item").querySelector<HTMLElement>(".item")!.dataset.seed;
    const first = answer(true);
    await new Promise((r) => setTimeout(r, 900));
    expect(seed()).toBe(first);
    expect(screen.queryByRole("button", { name: "Show Worked Steps" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next Problem →" }));
    const second = answer(false);
    await new Promise((r) => setTimeout(r, 900));
    expect(seed()).toBe(second);
    fireEvent.click(screen.getByRole("button", { name: "Show Worked Steps" }));
    expect(screen.getByTestId("full-solution")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "End" }));
    const summary = screen.getByTestId("sprint-summary").textContent;
    expect(summary).toContain("Untimed Set Complete!");
    expect(summary).toContain("1 / 2 correct");
    expect(summary).not.toContain("60s");
  });
});

describe("Pace Radar after an ACT mock", () => {
  const saveTest = (sync: CourseSync, assessmentId: string, timeMult?: number) =>
    sync.update((s) => ({
      ...s,
      tests: {
        ...s.tests,
        t1: {
          v: 2, id: "t1", assessmentId, title: "ACT Math Mock", mode: "standard", form: "A", seed: 5, unitId: null, score: 45, total: 45, pct: 1, passed: null, scaledScore: 36,
          elapsedMs: 3_000_000, createdAt: NOW, served: ["main"], indices: Array.from({ length: 45 }, (_, i) => i), frq: {}, ...(timeMult ? { timeMult } : {}),
          items: Array.from({ length: 45 }, (_, i) => ({ s: "U1.S1", sd: i + 1, a: "A", ok: true, ms: i < 14 ? 48_000 : i < 28 ? 71_000 : 96_000 }))
        }
      }
    }));
  const rows = () => [...screen.getByTestId("pace-radar").querySelectorAll("tbody tr")].map((r) => [...r.children].map((c) => c.textContent));

  it("shows each part's typical time beside its goal", async () => {
    const { sync, wrap } = await makeHarness();
    saveTest(sync, "MOCK1");
    render(wrap(<ReviewApp module={actCourse} sync={sync} attemptId="t1" mathLoader={noMathLive} />));
    expect(rows()).toEqual([
      ["Questions 1–14", "48 seconds", "50 seconds"],
      ["Questions 15–28", "71 secondsover the goal", "65 seconds"],
      ["Questions 29–45", "96 secondsover the goal", "80 seconds"]
    ]);
  });

  it("gives longer goals for a mock taken with extra time, and stays off unit checks", async () => {
    const { sync, wrap } = await makeHarness();
    saveTest(sync, "MOCK1", 1.5);
    render(wrap(<ReviewApp module={actCourse} sync={sync} attemptId="t1" mathLoader={noMathLive} />));
    expect(rows().map((r) => r[2])).toEqual(["75 seconds", "98 seconds", "120 seconds"]);
    cleanup();
    saveTest(sync, "U1");
    render(wrap(<ReviewApp module={actCourse} sync={sync} attemptId="t1" mathLoader={noMathLive} />));
    expect(screen.getByTestId("pacing")).toBeTruthy();
    expect(screen.queryByTestId("pace-radar")).toBeNull();
  });
});

describe("Weekly goal", () => {
  it("shows at the top of Today's Session as plain text, and only when one is set", async () => {
    const { sync, wrap } = await makeHarness();
    render(wrap(<StudyDesk module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));
    expect(screen.queryByTestId("weekly-goal")).toBeNull();
    cleanup();
    sync.updateMeta({ weeklyGoal: "Finish <b>Unit 2</b>" });
    render(wrap(<StudyDesk module={actCourse} sync={sync} mathLoader={noMathLive} now={now} />));
    expect(screen.getByTestId("weekly-goal").textContent).toBe("Weekly goal: Finish <b>Unit 2</b>");
  });
});

describe("ACT Phase F: Mentor View ACT panels", () => {
  it("computes and renders Attempt Plan vs Actual, Band Pace, Skill Frontier and Timing Ladder panels", async () => {
    const state = emptySyncStateV2();
    state.attemptPlan = { targetScale: 24, targetRaw: 25, accuracy: 0.85, attempt: 25, guess: 16, updatedAt: 1000 };
    state.preferences = { calcPreference: "handheld", testMode: "paper", timerOff: true, ladderHold: false };
    state.timingLadder["U1.S1"] = { stage: 1, recentSeconds: [45, 52], updatedAt: 2000 };

    const snap: StudentSnapshot = {
      courseId: "act-math",
      syncedCourses: [{ courseId: "act-math", revision: 2, updatedAt: 2000 }],
      student: { userId: "s7", username: "maya", displayName: "Maya", loginEmail: "m@example.com", disabled: false, pendingActivation: false, expired: false, lastLoginAt: 2000 },
      state,
      meta: { currentUnit: "U1", weeklyGoal: "Finish U1" },
      revision: 2,
      updatedAt: 2000,
      attempts: [
        {
          id: "m1",
          assessmentId: "MOCK1",
          form: "A",
          mode: "standard",
          score: 26,
          total: 41,
          pct: 26 / 41,
          passedGate: false,
          elapsedMs: 47 * 60_000,
          items: Array.from({ length: 45 }, (_, i) => ({
            s: "U1.S1",
            sd: i + 1,
            a: i < 25 ? "A" : "B",
            ok: i < 26,
            ms: i < 14 ? 48_000 : i < 28 ? 70_000 : i < 35 ? 95_000 : 4_000
          })),
          createdAt: 2000,
          updatedAt: 2000
        }
      ],
      unitOverrides: [],
      notes: [],
      events: []
    };

    const summary = summarize(actCourse.config, snap, NOW);
    expect(summary.testPrep).not.toBeNull();
    expect(summary.testPrep!.attemptPlan?.targetScale).toBe(24);
    expect(summary.testPrep!.bandPace[0]!.medianSeconds).toBe(48);
    expect(summary.testPrep!.frontier.some((f) => f.skillId === "U1.S1")).toBe(true);
    expect(summary.testPrep!.ladderCounts[1]).toBe(1);

    const server = new FakeServer();
    server.user = { id: "t1", username: "tutor", displayName: "Tutor", role: "tutor" };
    const staffFetch = async (input: string, init?: RequestInit) => {
      const url = new URL(input, "http://localhost");
      if (url.pathname === "/api/staff/learning/roster") {
        return json(200, {
          students: [
            {
              userId: "s7",
              username: "maya",
              displayName: "Maya",
              loginEmail: "m@example.com",
              disabled: false,
              pendingActivation: false,
              expired: false,
              lastLoginAt: 2000,
              lastSyncAt: 2000,
              lastActivityAt: 2000,
              activeCourseId: "act-math",
              currentUnit: "U1",
              weeklyGoal: "Finish U1",
              currentSkill: "U1.S1",
              activeDays7: 3,
              unresolvedPins: 0,
              masteredCount: 0,
              tuneUpCount: 0
            }
          ]
        });
      }
      if (url.pathname === "/api/staff/learning/student/s7") return json(200, snap);
      if (url.pathname === "/api/staff/learning/reports") return json(200, { reports: [] });
      return server.fetch(input, init);
    };
    const store = createMemoryStorage();
    const api = createApi(staffFetch);
    const session = new Session(api, store);
    await session.init();
    const actEntry: CourseEntry = { id: "act-math", title: "Enhanced ACT Math", category: "Test Prep", subtitle: "ACT", status: "beta", load: async () => actCourse };

    render(
      <ServicesProvider value={{ api, store, session, courses: [actEntry], site: DEFAULT_SITE, dev: true }}>
        <MentorApp now={now} />
      </ServicesProvider>
    );

    await waitFor(() => expect(screen.getByText("Maya")).toBeTruthy());
    fireEvent.click(screen.getByText("Maya"));
    await waitFor(() => expect(screen.getByTestId("mentor-testprep-panels")).toBeTruthy());
    expect(screen.getByTestId("mentor-attempt-plan").textContent).toContain("target 24");
    expect(screen.getByTestId("mentor-attempt-plan").textContent).toContain("MOCK1");
    expect(screen.getByTestId("mentor-band-pace").textContent).toContain("Early (Q1–14): 48s / 50s");
    // Pace targets follow the extra time that mock was taken under.
    const longer = summarize(actCourse.config, { ...snap, attempts: snap.attempts.map((a) => ({ ...a, timeMult: 1.5 })) }, now()).testPrep!;
    expect(longer.bandPace.map((b) => b.budgetSeconds)).toEqual([75, 98, 120]);
    expect(screen.getByTestId("mentor-frontier").textContent).toContain("U1.S1");
    expect(screen.getByTestId("mentor-timing-ladder").textContent).toContain("Calc: handheld");
    expect(screen.getByTestId("mentor-timing-ladder").textContent).toContain("Timer Off");
  });
});
