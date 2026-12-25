/**
 * Checkpoint 2D: exam route (Part A/B gating, Mark & Skip, Check Your Work, autosave/resume, Test-Out, blocks),
 * Post-Test Review (Blind-Reveal, error audit, Drill My Missed Skills) and the `?review=SKILL:SEED` Call Pen.
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type SyncStateV2 } from "@vdm/contracts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { ExamApp } from "../../packages/core/app/exam/ExamApp.tsx";
import { ReviewApp } from "../../packages/core/app/review/ReviewApp.tsx";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { buildExam } from "../../packages/core/exam/build.ts";
import { initialState, setAnswer, start } from "../../packages/core/exam/machine.ts";
import { testRecords } from "../../packages/core/exam/records.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage, type KeyValueStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const noMathLive = () => Promise.resolve(false);
const DAY = 86_400_000;
let clock = Date.UTC(2026, 11, 1, 15);
const now = () => clock;

let server: FakeServer;
let sync: CourseSync;
let store: KeyValueStorage;

const passedU1: AttemptSummary = { id: "att_U1", assessmentId: "U1", form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: clock - DAY };

async function setup(opts: { state?: SyncStateV2; attempts?: AttemptSummary[]; keepStore?: boolean } = {}) {
  server ??= new FakeServer();
  if (!opts.keepStore) {
    server = new FakeServer();
    store = createMemoryStorage();
  }
  if (opts.state) {
    server.state = opts.state as unknown as Record<string, unknown>;
    server.revision = 1;
  }
  server.extraBootstrap = opts.attempts ? { recentAttempts: opts.attempts } : {};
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
  const wrap = (child: preact.ComponentChildren) =>
    render(
      <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
        <ToolsProvider desmosUrl={mock.config.desmosUrl} guides={mock.config.desmosGuides} referenceSheet={mock.tools?.referenceSheet} defaultAngle="deg">
          {child}
        </ToolsProvider>
      </ServicesProvider>
    );
  return {
    exam: (assessmentId: string, requestedMode: "standard" | "challenge" | "diagnostic" = "standard") =>
      wrap(<ExamApp module={mock} sync={sync} assessmentId={assessmentId} requestedMode={requestedMode} mathLoader={noMathLive} now={now} />),
    review: (attemptId: string) => wrap(<ReviewApp module={mock} sync={sync} attemptId={attemptId} mathLoader={noMathLive} />),
    study: () => wrap(<StudyDesk module={mock} sync={sync} mathLoader={noMathLive} now={now} origin="https://learning.test" />)
  };
}

function itemOnScreen(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>(".item[data-skill][data-seed]")!;
  return mock.engine.generate(el.dataset.skill!, Number(el.dataset.seed), { surface: "exam" });
}

/** Answers the item on screen: the key when `correct`, else a wrong value. */
function answer(root: HTMLElement, correct: boolean) {
  const p = itemOnScreen(root);
  if (p.itemType === "choice") {
    const choices = p.choices ?? [];
    const id = correct ? p.answer.canonical : choices.find((c) => c.id !== p.answer.canonical)!.id;
    const idx = choices.findIndex((c) => c.id === id);
    fireEvent.click(within(root).getAllByRole("radio")[idx]!);
    return;
  }
  if (p.itemType === "multi_select") {
    const values = correct ? p.answer.canonical.split(",").map((v) => v.trim()).filter(Boolean) : ["1"];
    for (const v of values) fireEvent.click(within(root).getByRole("button", { name: v }));
    return;
  }
  fireEvent.input(within(root).getByTestId("answer-input"), { target: { value: correct ? p.answer.canonical : "999999" } });
}

const runner = () => screen.getByTestId("exam-runner");
const next = () => fireEvent.click(within(runner()).getByRole("button", { name: "Next →" }));
function finishSection() {
  fireEvent.click(within(runner()).getByRole("button", { name: /Review & (Submit|Continue)/ }));
  fireEvent.click(screen.getByTestId("exam-advance"));
}

beforeEach(() => {
  clock = Date.UTC(2026, 11, 1, 15);
  history.replaceState(null, "", "/c/fixture-algebra/exam/U2");
});
afterEach(() => cleanup());

describe("Exam", () => {
  it("runs Part A without a calculator, locks it on advance, opens the calculator in Part B, and submits", async () => {
    const { exam } = await setup({ attempts: [passedU1] });
    exam("U2");
    expect(await screen.findByTestId("exam-intro")).toBeTruthy();
    expect(screen.getByText(/Part A · No Calculator: 3 questions, no calculator \(locks when you continue\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(runner().dataset.section).toBe("PA");
    expect(within(runner()).queryByRole("button", { name: /Desmos/ })).toBeNull();
    expect(within(runner()).getByText(/Question 1 of 3 · No calculator/)).toBeTruthy();
    const pills = within(screen.getByTestId("exam-nav")).getAllByRole("button");
    expect(pills).toHaveLength(3);

    answer(runner(), true);
    next();
    fireEvent.click(within(runner()).getByRole("button", { name: "☆ Mark for Review" }));
    expect(within(screen.getByTestId("exam-nav")).getByRole("button", { name: /Question 2, marked for review/ })).toBeTruthy();
    fireEvent.click(within(runner()).getByRole("button", { name: "Review & Continue" }));
    const confirm = screen.getByTestId("exam-confirm");
    expect(confirm.textContent).toContain("Answered 1 of 3");
    expect(confirm.textContent).toContain("Marked for review 1");
    expect(within(confirm).getByRole("alert").textContent).toContain("cannot return to Part A");
    fireEvent.click(within(confirm).getByRole("button", { name: "Go to 3" }));
    answer(runner(), true);
    finishSection();

    expect(runner().dataset.section).toBe("PB");
    expect(within(runner()).getByRole("button", { name: /Desmos/ })).toBeTruthy();
    const navNow = within(screen.getByTestId("exam-nav")).getAllByRole("button") as HTMLButtonElement[];
    expect(navNow).toHaveLength(8);
    expect(navNow.slice(0, 3).every((b) => b.disabled)).toBe(true);
    for (let i = 0; i < 5; i++) {
      answer(runner(), true);
      if (i < 4) next();
    }
    expect(within(runner()).getByText("Spiral Review (Prior Units)")).toBeTruthy();
    finishSection();

    const results = await screen.findByTestId("exam-results");
    expect(screen.getByTestId("exam-score").textContent).toBe("Score: 5 / 6 (83%)");
    expect(screen.getByTestId("review-questions-score").textContent).toContain("2 / 2. These are not part of your score.");
    expect(results.dataset.passed).toBe("true");
    const rec = testRecords(sync.state())[0]!;
    expect(rec).toMatchObject({ assessmentId: "U2", form: "A", score: 5, total: 6, served: ["PA", "PB"] });
    expect(rec.items[1]).toMatchObject({ fl: true, a: "", ok: false });
    expect(sync.state().inProgress).toEqual({});
    await waitFor(() => expect(server.attempts.size).toBe(1));
    const posted = [...server.attempts.values()][0] as Record<string, unknown>;
    expect(posted).toMatchObject({ assessmentId: "U2", form: "A", mode: "standard", score: 5, total: 6, passedGate: true });
    expect((posted.items as unknown[]).length).toBe(8);
    expect(server.events.some((e) => (e as { eventType: string }).eventType === "Test")).toBe(true);
    expect(screen.getByTestId("exam-review-link").getAttribute("href")).toBe(`/c/fixture-algebra/review/${rec.id}`);
  });

  it("lists answers it cannot read before the test is submitted, without saying whether they are right", async () => {
    const { exam } = await setup();
    exam("U1");
    fireEvent.click(await screen.findByRole("button", { name: "Start" }));
    fireEvent.input(within(runner()).getByTestId("answer-input"), { target: { value: "12 = = 3" } });
    fireEvent.click(within(runner()).getByRole("button", { name: /Review & (Submit|Continue)/ }));
    const issues = screen.getByTestId("format-issues");
    expect(issues.textContent).toContain("Go to 1");
    expect(issues.textContent).toMatch(/couldn't read/);
    fireEvent.click(within(issues).getByRole("button", { name: "Go to 1" }));
    answer(runner(), true);
    if (!screen.queryByTestId("exam-confirm")) fireEvent.click(within(runner()).getByRole("button", { name: /Review & (Submit|Continue)/ }));
    expect(screen.queryByTestId("format-issues")).toBeNull();
  });

  it("autosaves and resumes the same form after a reload", async () => {
    const { exam } = await setup();
    exam("U1");
    fireEvent.click(await screen.findByRole("button", { name: "Start" }));
    answer(runner(), true);
    const typed = (within(runner()).getByTestId("answer-input") as HTMLInputElement).value;
    await waitFor(() => expect(Object.keys(sync.state().inProgress)).toEqual(["U1:standard:A"]), { timeout: 2000 });
    cleanup();
    const again = await setup({ keepStore: true });
    again.exam("U1");
    const r = await screen.findByTestId("exam-runner");
    expect((within(r).getByTestId("answer-input") as HTMLInputElement).value).toBe(typed);
    expect(within(r).getByRole("status").textContent).toContain("Welcome back");
  });

  it("a passed Test-Out opens the unit with skills at Proficient; blocked exams explain why", async () => {
    const { exam } = await setup();
    exam("U2");
    expect((await screen.findByTestId("exam-blocked")).dataset.reason).toBe("unit_locked");
    cleanup();
    exam("U2", "challenge");
    expect((await screen.findByTestId("exam-intro")).textContent).toContain("One attempt");
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    for (let i = 0; i < 6; i++) {
      // Test-Outs keep the unit's own sections (Part A then Part B).
      answer(runner(), true);
      const sec = runner().dataset.section;
      const nextBtn = within(runner()).getByRole("button", { name: "Next →" }) as HTMLButtonElement;
      if (!nextBtn.disabled) next();
      else if (i < 5) {
        finishSection();
        expect(runner().dataset.section).not.toBe(sec);
      }
    }
    finishSection();
    const results = await screen.findByTestId("exam-results");
    expect(results.textContent).toContain("Test-Out passed");
    expect(sync.state().skills["M2.S1"]).toMatchObject({ stage: 2, pendingColdChecks: 3 });
    expect(sync.boot().usedChallenges).toContain("U2");
  });
});

describe("Post-Test Review", () => {
  async function takeU1(correctFirst: number) {
    const ctx = await setup();
    ctx.exam("U1");
    fireEvent.click(await screen.findByRole("button", { name: "Start" }));
    for (let i = 0; i < 6; i++) {
      clock += 5_000 * (i + 1);
      answer(runner(), i < correctFirst);
      if (i < 5) next();
    }
    finishSection();
    await screen.findByTestId("exam-results");
    const rec = testRecords(sync.state())[0]!;
    cleanup();
    return { ...ctx, rec };
  }

  it("replays missed items with Blind-Reveal, records the error audit, and re-hides on navigation", async () => {
    const { rec, review } = await takeU1(4);
    review(rec.id);
    expect((await screen.findByTestId("review-score")).textContent).toContain("4 / 6");
    expect(screen.getByRole("tab", { name: "Missed" }).getAttribute("aria-selected")).toBe("true");
    let item = screen.getByTestId("review-item");
    expect(item.dataset.revealed).toBe("false");
    expect(screen.queryByTestId("review-answer")).toBeNull();
    expect(screen.queryByTestId("audit-chips")).toBeNull();
    fireEvent.click(screen.getByTestId("reveal-toggle"));
    expect(screen.getByTestId("review-answer").textContent).toBe("999999");
    fireEvent.click(within(screen.getByTestId("audit-chips")).getByRole("button", { name: "Sign / arithmetic slip" }));
    await waitFor(() => expect(testRecords(sync.state())[0]!.items[4]!.err).toBe("a"));
    const aud = sync.outbox().find((e) => e.kind === "audit");
    expect(aud).toMatchObject({ method: "PATCH", path: `/api/learning/attempts/${rec.id}/audit`, body: { audits: [{ index: 4, err: "a" }] } });
    fireEvent.click(screen.getByRole("button", { name: "Next →" }));
    item = screen.getByTestId("review-item");
    expect(item.dataset.revealed).toBe("false");
    expect(screen.getByTestId("pacing").textContent).toContain("Median");
  });

  it("shows the saved question even when the course now builds a different one, and flags older records", async () => {
    const { rec, review } = await takeU1(0);
    const shown = rec.questions![0] as { promptText: string };
    const real = mock.engine.generate;
    mock.engine.generate = (skill, seed, opts) => ({ ...real(skill, seed, opts), promptText: "A different question" });
    try {
      review(rec.id);
      expect((await screen.findByTestId("review-item")).textContent).not.toContain("A different question");
      expect(shown.promptText).not.toBe("");
      expect(screen.queryByTestId("review-inexact")).toBeNull();
      cleanup();
      sync.update((s) => {
        const { questions: _q, ...old } = s.tests[rec.id] as Record<string, unknown>;
        s.tests = { ...s.tests, [rec.id]: old };
      });
      review(rec.id);
      expect((await screen.findByTestId("review-item")).textContent).toContain("A different question");
      expect(screen.getByTestId("review-inexact")).toBeTruthy();
    } finally {
      mock.engine.generate = real;
    }
  });

  it("Drill My Missed Skills opens a review run on the missed skills", async () => {
    const { rec, review, study } = await takeU1(4);
    review(rec.id);
    fireEvent.click(await screen.findByTestId("drill-missed"));
    expect(location.pathname + location.search).toBe(`/c/fixture-algebra/study?missed=${rec.id}`);
    cleanup();
    study();
    const r = await screen.findByTestId("practice-runner");
    expect(r.dataset.mode).toBe("review");
    const missed = new Set(rec.items.filter((i) => !i.ok).map((i) => i.s));
    expect(missed.has(r.querySelector<HTMLElement>(".item")!.dataset.skill!)).toBe(true);
    await waitFor(() => expect(location.search).not.toContain("missed"));
    expect(screen.getByTestId("practice-runner").dataset.mode).toBe("review");
    // Today's Session lists the attempt with a Review link.
    fireEvent.click(screen.getByRole("tab", { name: "Today's Session" }));
    expect(within(screen.getByTestId("recent-checks")).getByRole("link", { name: "Review" }).getAttribute("href")).toBe(`/c/fixture-algebra/review/${rec.id}`);
  });

  it("explains when a review is not on this device", async () => {
    const { review } = await setup({ state: emptySyncStateV2() });
    review("att_missing123");
    expect(await screen.findByTestId("review-missing")).toBeTruthy();
  });
});

describe("Call Pen", () => {
  it("opens ?review=SKILL:SEED with the answer hidden until revealed, and ignores bad links", async () => {
    history.replaceState(null, "", "/c/fixture-algebra/study?review=M1.S1:4242");
    const { study } = await setup();
    study();
    const pen = await screen.findByTestId("call-pen");
    const p = mock.engine.generate("M1.S1", 4242, { surface: "study" });
    expect(pen.querySelector<HTMLElement>(".item")!.dataset.seed).toBe("4242");
    expect(within(pen).getByTestId("review-item").dataset.revealed).toBe("false");
    fireEvent.click(within(pen).getByTestId("reveal-toggle"));
    expect(within(pen).getByTestId("review-reveal").textContent).toContain(p.answer.canonical);
    fireEvent.click(within(pen).getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("call-pen")).toBeNull();
    cleanup();
    history.replaceState(null, "", "/c/fixture-algebra/study?review=NOPE:1");
    study();
    await screen.findByTestId("study-desk");
    expect(screen.queryByTestId("call-pen")).toBeNull();
  });
});

describe("placement result message", () => {
  /** Resumes a placement with only the given unit's answers right, then submits it on screen. */
  async function submitPlacement(rightUnit: string) {
    const assessment = mock.config.assessments.find((a) => a.id === "DIAG")!;
    const spec = buildExam({ module: mock, assessment, mode: "diagnostic", form: "A", state: emptySyncStateV2(), access: [], now: clock });
    let st = start(spec, initialState(spec), clock);
    for (const it of spec.items) {
      const p = it.problem;
      const right = p.skillId.startsWith(rightUnit);
      st = setAnswer(st, it.index, p.itemType === "choice" ? p.choices!.find((c) => c.isCorrect === right)!.id : right ? p.answer.canonical : "98765");
    }
    const view = (await setup({ state: { ...emptySyncStateV2(), inProgress: { [st.key]: st } } as SyncStateV2 })).exam("DIAG", "diagnostic");
    fireEvent.click(await view.findByRole("button", { name: "Review & Submit" }));
    fireEvent.click(await view.findByRole("button", { name: "Submit" }));
    return view.findByTestId("placement-result");
  }

  it("names the units that opened", async () => {
    const box = await submitPlacement("M1");
    expect(box.textContent).toContain("Your placement opened a new unit");
    expect(box.textContent).toContain("Unit 2:");
    expect(box.textContent).not.toContain("Unit 3:");
  });

  it("says so when nothing opened", async () => {
    const box = await submitPlacement("none");
    expect(box.textContent).toContain("It did not open any new units.");
    expect(box.textContent).not.toContain("Unit 2:");
  });
});
