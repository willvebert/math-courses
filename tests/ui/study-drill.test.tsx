/**
 * Checkpoint 2C: Study Desk (Today's Session, unit map, Practice, Lesson, Recovery) and Mobile Drill, mounted
 * against the dev-only Mock Algebra cartridge, a real CourseSync and the FakeServer.
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type SyncStateV2 } from "@vdm/contracts";
import { buildRecoveryChecklist, newSkillProgress } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import { App } from "../../packages/core/app/App.tsx";
import { DrillApp } from "../../packages/core/app/drill/DrillApp.tsx";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { StudyDesk, type StudyTab } from "../../packages/core/app/study/StudyDesk.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const noMathLive = () => Promise.resolve(false);
const DAY = 86_400_000;
let clock = Date.UTC(2026, 11, 1, 15);
const now = () => clock;

let server: FakeServer;
let sync: CourseSync;

async function setup(opts: { state?: SyncStateV2; attempts?: AttemptSummary[]; mentorNote?: Record<string, unknown> } = {}) {
  server = new FakeServer();
  if (opts.state) server.state = opts.state as unknown as Record<string, unknown>;
  if (opts.state) server.revision = 1;
  server.extraBootstrap = {
    ...(opts.attempts ? { recentAttempts: opts.attempts } : {}),
    ...(opts.mentorNote ? { mentorNote: opts.mentorNote } : {})
  };
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  sync = new CourseSync({
    courseId: mock.config.id,
    api,
    store,
    session,
    validSkillIds: new Set(mock.config.units.flatMap((u) => u.skills.map((s) => s.id))),
    firstUnitId: "U1",
    now,
    schedule: () => () => undefined
  });
  await sync.bootstrap();
  const wrap = (child: preact.ComponentChildren) => (
    <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
      <ToolsProvider desmosUrl={mock.config.desmosUrl} guides={mock.config.desmosGuides} referenceSheet={mock.tools?.referenceSheet} defaultAngle="deg">
        {child}
      </ToolsProvider>
    </ServicesProvider>
  );
  return {
    study: (initialTab?: StudyTab) =>
      render(wrap(<StudyDesk module={mock} sync={sync} mathLoader={noMathLive} now={now} origin="https://learning.test" {...(initialTab ? { initialTab } : {})} />)),
    // As in CourseShell: the drill route has no ToolsProvider.
    drill: () =>
      render(
        <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
          <DrillApp module={mock} sync={sync} mathLoader={noMathLive} now={now} />
        </ServicesProvider>
      )
  };
}

/** Re-generates the item on screen from its data-skill / data-seed to read its answer key. */
function answerOf(root: HTMLElement, surface: "study" | "drill"): string {
  const el = root.querySelector<HTMLElement>(".item[data-skill][data-seed]")!;
  const p = mock.engine.generate(el.dataset.skill!, Number(el.dataset.seed), { surface });
  return p.answer.canonical;
}

function type(root: HTMLElement, text: string) {
  const input = within(root).getByTestId("answer-input");
  fireEvent.input(input, { target: { value: text } });
  fireEvent.keyDown(input, { key: "Enter" });
}

const practiced = (t: number) => {
  const p = newSkillProgress();
  return { ...p, stage: 1 as const, reps: 3, correct: 2, lastSeen: t - 5 * DAY, fsrs: { ...p.fsrs, reps: 3, stability: 2, lastReviewAt: t - 5 * DAY, dueAt: t - DAY } };
};
const passedU1: AttemptSummary = { id: "att_U1", assessmentId: "U1", form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: clock - DAY };

beforeEach(() => {
  clock = Date.UTC(2026, 11, 1, 15);
  history.replaceState(null, "", "/c/fixture-algebra/study");
});
afterEach(() => cleanup());

describe("Study Desk", () => {
  it("locks later units, disables an empty warm-up, and shows the phone QR", async () => {
    const { study } = await setup();
    study();
    const map = await screen.findByTestId("unit-map");
    const units = [...map.querySelectorAll<HTMLElement>("details[data-unit]")];
    expect(units.map((u) => u.dataset.locked)).toEqual(["false", "true", "true"]);
    expect((map.querySelector('button[data-skill="M2.S1"]') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("test-out-U2").getAttribute("href")).toBe("/c/fixture-algebra/exam/U2?mode=challenge");
    expect(screen.getByTestId("gate-U1").getAttribute("href")).toContain("/c/fixture-algebra/exam/U1?form=");
    expect((screen.getByRole("button", { name: "Start Warm-Up" }) as HTMLButtonElement).disabled).toBe(true);
    const qr = screen.getByTestId("phone-qr");
    expect(qr.querySelector("path")?.getAttribute("fill")).toBe("var(--qr-fg)");
    expect(qr.innerHTML).not.toMatch(/#[0-9a-f]{3,6}/i);
  });

  it("renders the tutor note as text and dismisses it through the outbox", async () => {
    const { study } = await setup({ mentorNote: { id: "n1", course_id: "fixture-algebra", note_text: "<b>Keep going</b>", created_at: 1 } });
    study();
    const note = await screen.findByTestId("mentor-note");
    expect(note.textContent).toContain("<b>Keep going</b>");
    expect(note.querySelector("b")).toBeNull();
    fireEvent.click(within(note).getByRole("button", { name: "Got it" }));
    await waitFor(() => expect(screen.queryByTestId("mentor-note")).toBeNull());
    expect(sync.outbox().some((e) => e.kind === "dismiss")).toBe(true);
    await sync.syncNow();
    expect(server.calls.some((c) => c.method === "POST" && c.path === "/api/learning/notes/n1/dismiss")).toBe(true);
    expect(sync.outbox()).toHaveLength(0);
  });

  it("counts only the first graded answer; format nudges never count", async () => {
    const { study } = await setup();
    study("practice");
    const runner = await screen.findByTestId("practice-runner");
    expect(runner.dataset.mode).toBe("skill");
    const ans = Number(answerOf(runner, "study"));
    type(runner, `${ans * 2}/2`);
    expect(runner.querySelector(".item-live > [data-status]")?.getAttribute("data-status")).toBe("needs_format");
    expect(sync.state().skills["M1.S1"]?.reps ?? 0).toBe(0);
    type(runner, String(ans + 1));
    expect(runner.querySelector(".item-live > [data-status]")?.getAttribute("data-status")).toBe("incorrect");
    expect(sync.state().skills["M1.S1"]).toMatchObject({ reps: 1, correct: 0 });
    type(runner, String(ans));
    expect(runner.querySelector(".item-live > [data-status]")?.getAttribute("data-status")).toBe("correct");
    expect(sync.state().skills["M1.S1"]).toMatchObject({ reps: 1, correct: 0 });
    expect(sync.state().dailyLog[Object.keys(sync.state().dailyLog)[0]!]).toMatchObject({ reps: 1, correct: 0 });
  });

  it("counts steps 2 and 4 of the word-problem breakdown like Hint 2, only when opened before the first answer", async () => {
    const open = (step: number) => {
      const d = document.querySelectorAll<HTMLDetailsElement>(".word-breakdown .ws-step")[step - 1]!;
      d.open = true;
      fireEvent(d, new Event("toggle"));
    };
    const streak = () => sync.state().skills["M3.S2"]?.recent?.length ?? 0;
    const next = async () => {
      fireEvent.click(screen.getByRole("button", { name: "Next Problem →" }));
      await waitFor(() => expect(screen.queryByRole("button", { name: "Next Problem →" })).toBeNull());
    };
    for (const [step, counts] of [[1, true], [3, true], [5, true], [2, false], [4, false]] as const) {
      history.replaceState(null, "", "/c/fixture-algebra/study?tab=practice&skill=M3.S2");
      const { study } = await setup({ attempts: [passedU1, { ...passedU1, id: "att_U2", assessmentId: "U2" }] });
      study();
      const runner = await screen.findByTestId("practice-runner");
      expect(document.querySelectorAll(".ws-step-note")).toHaveLength(2);
      open(step);
      expect(document.querySelector(".ws-clue-list")!.textContent).not.toMatch(/[\\]\$/);
      type(runner, answerOf(runner, "study"));
      expect(sync.state().skills["M3.S2"]!.reps, `step ${step}`).toBe(1);
      expect(streak(), `step ${step}`).toBe(counts ? 1 : 0);
      // The first answer is in, so the warning goes away and opening a step costs nothing.
      expect(document.querySelectorAll(".ws-step-note")).toHaveLength(0);
      open(4);
      await next();
      type(runner, answerOf(runner, "study"));
      expect(streak(), `after step ${step}`).toBe(counts ? 2 : 1);
      cleanup();
    }
  });

  it("runs a blind warm-up that reveals the source skill after answering, then completes", async () => {
    const t = clock;
    const state = { ...emptySyncStateV2(), skills: { "M1.S1": practiced(t), "M1.S2": practiced(t) } };
    const { study } = await setup({ state });
    study();
    const start = await screen.findByRole("button", { name: "Start Warm-Up" });
    await waitFor(() => expect((start as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(start);
    let answered = 0;
    while (!screen.queryByTestId("practice-done")) {
      const runner = await screen.findByTestId("practice-runner");
      expect(runner.dataset.mode).toBe("warmup");
      expect(within(runner).getByTestId("blind-badge").textContent).toBe("Mixed Review");
      type(runner, answerOf(runner, "study"));
      expect(within(runner).getByTestId("spiral-source").textContent).toMatch(/Source skill: M1\.S[12]/);
      expect(within(runner).queryByTestId("blind-badge")).toBeNull();
      fireEvent.click(within(runner).getByRole("button", { name: "Next Problem →" }));
      answered += 1;
      await waitFor(() => expect(screen.queryByTestId("spiral-source")).toBeNull());
      expect(answered).toBeLessThanOrEqual(mock.config.spiral.warmUpCount);
    }
    expect(answered).toBeGreaterThanOrEqual(2);
    const done = await screen.findByTestId("practice-done");
    expect(done.textContent).toContain("Daily Warm-Up Complete!");
    expect(sync.pendingEvents().some((e) => e.eventType === "Practice" && e.subSkill === "WARMUP")).toBe(true);
  });

  it("marks a lesson done once and queues a Lesson event", async () => {
    const { study } = await setup();
    study();
    await screen.findByTestId("unit-map");
    fireEvent.click(screen.getByRole("button", { name: /M1\.S2 Two-Step Equations/ }));
    const complete = await screen.findByRole("button", { name: /Mark Lesson Complete|Complete Lesson|Finish Lesson/ });
    fireEvent.click(complete);
    await waitFor(() => expect(sync.state().skills["M1.S2"]?.lessonDone).toBe(true));
    expect(sync.state().dailyLog[Object.keys(sync.state().dailyLog)[0]!]?.lessons).toBe(1);
    expect(sync.pendingEvents().filter((e) => e.eventType === "Lesson")).toHaveLength(1);
  });

  it("runs Recovery reps from Today's Session until the retake opens", async () => {
    const failed: AttemptSummary = { id: "att_U1_0", assessmentId: "U1", form: "A", mode: "standard", pct: 0.5, passedGate: false, createdAt: clock - DAY };
    const cl = buildRecoveryChecklist({ courseId: mock.config.id, unitId: "U1", assessmentId: "U1", attemptId: failed.id, items: [{ s: "M1.S1", ok: false }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: clock });
    const { study } = await setup({ state: { ...emptySyncStateV2(), recovery: { U1: cl } }, attempts: [failed] });
    study();
    const card = await screen.findByTestId("recovery-card-U1");
    expect(screen.queryByTestId("gate-U1")).toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: "Start Recovery Reps" }));
    const required = cl.items.reduce((s, it) => s + it.requiredReps, 0);
    for (let i = 0; i < required; i++) {
      const runner = await screen.findByTestId("practice-runner");
      expect(runner.dataset.mode).toBe("recovery");
      type(runner, answerOf(runner, "study"));
      fireEvent.click(within(runner).getByRole("button", { name: "Next Problem →" }));
    }
    expect((await screen.findByTestId("practice-done")).textContent).toContain("Recovery Checklist Complete!");
    expect(sync.state().recovery.U1!.items[0]).toMatchObject({ completedReps: 2, requiredReps: 2 });
    fireEvent.click(screen.getByRole("button", { name: "Back to Today's Session" }));
    expect((await screen.findByTestId("gate-U1")).textContent).toBe("Retake Unit Check (fresh form)");
  });
});

describe("Back button", () => {
  const activeTab = () => screen.getByRole("tab", { selected: true }).textContent;
  const back = async (tab: string) => {
    history.back();
    await waitFor(() => expect(activeTab()).toBe(tab));
  };

  it("steps back through the screens and skills inside the course", async () => {
    const { study } = await setup();
    study();
    fireEvent.click(await screen.findByRole("button", { name: "Open Lesson" }));
    expect(location.search).toBe("?tab=lesson&skill=M1.S1");
    fireEvent.click(screen.getByRole("tab", { name: "Practice" }));
    fireEvent.click(screen.getByRole("button", { name: /M1\.S2 Two-Step Equations/ }));
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S2"));
    await back("Practice");
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S1"));
    expect(sync.meta().activeSkill).toBe("M1.S1");
    await back("Lesson");
    await back("Today's Session");
    expect(location.pathname + location.search).toBe("/c/fixture-algebra/study");
    history.forward();
    await waitFor(() => expect(activeTab()).toBe("Lesson"));
  });

  it("does not stack a screen that is already showing", async () => {
    const { study } = await setup();
    study();
    fireEvent.click(await screen.findByRole("tab", { name: "Lesson" }));
    const n = history.length;
    fireEvent.click(screen.getByRole("tab", { name: "Lesson" }));
    expect(history.length).toBe(n);
  });

  it("reopens the same tab and skill after a refresh", async () => {
    history.replaceState(null, "", "/c/fixture-algebra/study?tab=practice&skill=M1.S2");
    const { study } = await setup();
    study();
    expect((await screen.findByTestId("skill-badge")).textContent).toContain("M1.S2");
  });

  it("never replays a warm-up whose answers already counted", async () => {
    const { study } = await setup({ state: { ...emptySyncStateV2(), skills: { "M1.S1": practiced(clock), "M1.S2": practiced(clock) } } });
    study();
    const start = await screen.findByRole("button", { name: "Start Warm-Up" });
    await waitFor(() => expect((start as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(start);
    expect((await screen.findByTestId("practice-runner")).dataset.mode).toBe("warmup");
    await back("Today's Session");
    history.forward();
    await new Promise((r) => setTimeout(r, 100));
    expect(location.search).toBe("");
    expect(screen.queryByTestId("practice-runner")).toBeNull();
    expect(activeTab()).toBe("Today's Session");
  });
});

describe("Skill progress", () => {
  it("counts up to Proficient Today, says the skill is done and leads to the next one", async () => {
    const { study } = await setup();
    study("practice");
    for (let i = 0; i < 5; i++) {
      const runner = await screen.findByTestId("practice-runner");
      expect(screen.getByTestId("skill-progress").textContent).toContain(i === 0 ? "Get 5 correct in a row" : `${i} correct in a row. ${5 - i} more`);
      type(runner, answerOf(runner, "study"));
      if (i < 4) fireEvent.click(within(runner).getByRole("button", { name: "Next Problem →" }));
    }
    const card = await screen.findByTestId("skill-done");
    expect(card.textContent).toContain("M1.S1 is done for today!");
    expect(card.textContent).toContain("Verified Mastered");
    fireEvent.click(within(card).getByRole("button", { name: "Keep Practicing" }));
    await waitFor(() => expect(screen.queryByTestId("skill-done")).toBeNull());
    expect(screen.getByTestId("skill-progress").dataset.stage).toBe("2");
    const next = screen.getByTestId("next-step");
    expect(next.textContent).toContain("M1.S2");
    fireEvent.click(next);
    expect(location.search).toBe("?tab=lesson&skill=M1.S2");
    expect(sync.meta().activeSkill).toBe("M1.S2");
  });

  it("shows the same line on Today's Session", async () => {
    const { study } = await setup();
    study();
    expect((await screen.findByTestId("skill-progress")).textContent).toContain("Get 5 correct in a row");
  });
});

describe("Mobile Drill", () => {
  it("the real drill route mounts no calculator or reference drawer; the study route does", async () => {
    server = new FakeServer();
    const store = createMemoryStorage();
    const api = createApi(server.fetch);
    const courses = [{ id: "fixture-algebra", title: "Mock Algebra", category: "Dev", subtitle: "", status: "live" as const, load: async () => mock }];
    const mountAt = (path: string) => {
      history.replaceState(null, "", path);
      return render(
        <ServicesProvider value={{ api, store, session: new Session(api, store), courses, site: DEFAULT_SITE, dev: false }}>
          <App />
        </ServicesProvider>
      );
    };
    const drillView = mountAt("/c/fixture-algebra/drill");
    await screen.findByTestId("drill-item");
    expect(drillView.container.querySelector("#calc, #desmos-frame, [data-testid=tool-bar]")).toBeNull();
    cleanup();
    const studyView = mountAt("/c/fixture-algebra/study");
    await screen.findByTestId("study-desk");
    expect(studyView.container.querySelector("#calc")).not.toBeNull();
  });

  it("mounts no calculator, auto-advances on a correct answer and keeps a miss on screen", async () => {
    history.replaceState(null, "", "/c/fixture-algebra/drill");
    const { drill } = await setup();
    const { container } = drill();
    const app = await screen.findByTestId("drill-app");
    expect(container.querySelector("[data-testid=tool-bar]")).toBeNull();
    expect(container.querySelector("#calc, #desmos-frame")).toBeNull();
    let item = await screen.findByTestId("drill-item");
    expect(item.dataset.skill).toMatch(/^M1\./);
    const first = item.querySelector<HTMLElement>(".item")!.dataset.seed;
    type(item, answerOf(item, "drill"));
    await waitFor(() => expect(screen.getByTestId("drill-item").querySelector<HTMLElement>(".item")!.dataset.seed).not.toBe(first), { timeout: 2000 });
    item = screen.getByTestId("drill-item");
    type(item, String(Number(answerOf(item, "drill")) + 1));
    expect(within(item).getByRole("button", { name: "Next Problem →" })).toBeTruthy();
    expect(within(item).queryByTestId("full-solution")).toBeNull();
    const before = JSON.stringify(sync.state().skills);
    fireEvent.click(within(item).getByRole("button", { name: "Show Worked Steps" }));
    expect(within(item).getByTestId("full-solution")).toBeTruthy();
    expect(JSON.stringify(sync.state().skills)).toBe(before);
    expect(sync.state().skills).toSatisfy((s: SyncStateV2["skills"]) => Object.values(s).reduce((n, p) => n + p.reps, 0) === 2);
    expect(app.dataset.mode).toBe("practice");
  });

  it("runs a 60s sprint to a summary, logs the sprint and queues a Drill event", async () => {
    history.replaceState(null, "", "/c/fixture-algebra/drill");
    const { drill } = await setup({ attempts: [passedU1] });
    drill();
    fireEvent.click(await screen.findByRole("button", { name: "60s Sprint" }));
    expect((await screen.findByTestId("sprint-timer")).textContent).toBe("60s");
    fireEvent.click(screen.getByRole("button", { name: "Cumulative Spiral" }));
    const item = await screen.findByTestId("drill-item");
    type(item, answerOf(item, "drill"));
    const first = item.querySelector<HTMLElement>(".item")!.dataset.seed;
    await waitFor(() => expect(screen.getByTestId("drill-item").querySelector<HTMLElement>(".item")!.dataset.seed).not.toBe(first));
    const miss = screen.getByTestId("drill-item");
    type(miss, String(Number(answerOf(miss, "drill")) + 1));
    expect(within(miss).queryByRole("button", { name: "Show Worked Steps" })).toBeNull();
    clock += 61_000;
    const summary = await screen.findByTestId("sprint-summary", {}, { timeout: 2000 });
    expect(summary.textContent).toContain("60s Sprint Complete!");
    expect(summary.textContent).toContain("Score: 1 / 2 correct");
    expect(within(summary).getAllByTestId("sprint-miss")).toHaveLength(1);
    expect(within(summary).getByTestId("full-solution")).toBeTruthy();
    expect(Object.values(sync.state().dailyLog)[0]?.sprints).toBe(1);
    const ev = sync.pendingEvents().find((e) => e.eventType === "Drill");
    expect(ev).toMatchObject({ device: "Phone", subSkill: "CUMULATIVE-SPIRAL", reps: 2 });
  });
});
