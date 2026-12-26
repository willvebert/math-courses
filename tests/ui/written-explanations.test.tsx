/** "Explain it" on screen: the student card, offline saving, the tutor's page and printing. All questions are made up. */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { AttemptSummary, CourseModule, StaffWrittenExplanation, WrittenExplanation, WrittenExplanationRecord } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { MULTI_PART, PROOF, TWO_POINT, explainCourse } from "../fixtures/explanations.ts";
import { ExplanationsQueue } from "../../packages/core/app/mentor/ExplanationsQueue.tsx";
import { createStaffApi } from "../../packages/core/app/mentor/staff-api.ts";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { ExamApp } from "../../packages/core/app/exam/ExamApp.tsx";
import { ExplainItCard } from "../../packages/core/app/study/ExplainItCard.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { pickSampleVersion, pickStudentVersion } from "../../packages/core/learn/explanations.ts";
import { WrittenExplanationPrintView } from "../../packages/core/print/PrintSheets.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer, json } from "../sync/fake-server.ts";

const NOW = Date.UTC(2026, 11, 1, 15);
const URL_MINE = "/api/learning/explanations";
let server: FakeServer;
let sync: CourseSync;
let saved: WrittenExplanationRecord[];
let ready: boolean;
let clock = NOW;

/** Saves answers like the real server, and answers 503 while the table is missing. */
function explanationRoutes(method: string, url: URL, body: Record<string, unknown> | null): Response | null {
  if (!url.pathname.startsWith(URL_MINE)) return null;
  if (!ready) return json(503, { error: "Written explanations are not set up yet." });
  if (method === "GET") return json(200, { explanations: saved });
  if (method === "PUT") {
    if (!saved.some((r) => r.id === body!.id)) saved.push({ ...blank, ...(body as object) } as WrittenExplanationRecord);
    return json(200, { ok: true });
  }
  const row = saved.find((r) => url.pathname.includes(r.id));
  if (!row) return json(404, { error: "not found" });
  const points = body!.points as Record<string, number>;
  Object.assign(row, { studentPoints: points, studentScore: Object.values(points).reduce((a, b) => a + b, 0), studentScoredAt: NOW });
  return json(200, { ok: true });
}
const blank = { studentPoints: null, studentScore: null, studentScoredAt: null, tutorPoints: null, tutorScore: null, tutorComment: "", seenOnPaper: false, tutorScoredAt: null, submittedAt: NOW };

async function setup(attempts: AttemptSummary[] = []) {
  server = new FakeServer();
  server.custom = explanationRoutes;
  server.extraBootstrap = { recentAttempts: attempts };
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  sync = new CourseSync({ courseId: mock.config.id, api, store, session, firstUnitId: "U1", now: () => clock, schedule: () => () => undefined });
  await sync.bootstrap();
  return (child: preact.ComponentChildren) =>
    render(
      <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
        <ToolsProvider desmosUrl={mock.config.desmosUrl} guides={mock.config.desmosGuides} referenceSheet={mock.tools?.referenceSheet} defaultAngle="deg">
          {child}
        </ToolsProvider>
      </ServicesProvider>
    );
}
const card = (unitId = "U1") => <ExplainItCard module={explainCourse} sync={sync} unitId={unitId} userId="u1" skippable />;
const write = (text: string) => fireEvent.input(screen.getByTestId("explain-textarea"), { target: { value: text } });
const submit = () => fireEvent.click(screen.getByTestId("explain-submit"));
const choose = (root: HTMLElement, id: string, value: number) => fireEvent.click(root.querySelector(`[data-point="${id}"] [data-value="${value}"]`)!);
const passedU1: AttemptSummary = { id: "att_U1", assessmentId: "U1", form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: NOW - 1000 };
const failedU1: AttemptSummary = { ...passedU1, pct: 0.4, passedGate: false };

beforeEach(() => {
  saved = [];
  ready = true;
  clock = NOW;
  history.replaceState(null, "", "/c/fixture-algebra/study");
});
afterEach(cleanup);

describe("the student card", () => {
  it("keeps the scoring guide and sample off the page until an answer is submitted", async () => {
    const show = await setup();
    const { container } = show(card());
    await screen.findByTestId("explain-form");
    const hidden = () => {
      expect(container.textContent).not.toContain("GUIDE-");
      expect(screen.queryByTestId("explain-sample")).toBeNull();
    };
    hidden();
    submit();
    expect(screen.getByRole("alert").textContent).toContain("Write your answer first");
    hidden();
    write("No, 5 is not 0.");
    submit();
    await screen.findByTestId("explain-guide");
    expect(container.textContent).toContain("GUIDE-Reason");
    expect(screen.getByTestId("explain-sample").dataset.version).not.toBe(screen.getByTestId("explain-prompt").dataset.version);
  });

  it("counts paper as submitted only after the student says it is finished", async () => {
    const show = await setup();
    show(card());
    fireEvent.click(await screen.findByTestId("explain-mode-paper"));
    submit();
    expect(sync.explanations()).toEqual([]);
    expect(screen.getByRole("alert").textContent).toContain("Finish your answer on paper");
    fireEvent.click(screen.getByTestId("explain-paper-done"));
    submit();
    await screen.findByTestId("explain-guide");
    expect(sync.explanations()).toMatchObject([{ mode: "paper", responseText: "" }]);
  });

  it("never requires a self-score: the answer is sent and waits for a tutor without one", async () => {
    const show = await setup([passedU1]);
    show(<StudyDesk module={explainCourse} sync={sync} />);
    fireEvent.click(await screen.findByTestId("explain-open-U1"));
    await screen.findByTestId("explain-form");
    write("No.");
    submit();
    const guide = await screen.findByTestId("explain-guide");
    expect(guide.textContent).toContain("(Optional)");
    expect(guide.textContent).toContain("A tutor will score this answer either way.");
    await waitFor(() => expect(saved).toMatchObject([{ responseText: "No.", studentScore: null }]));
    expect(screen.getByTestId("explain-list").textContent).toContain("Submitted · waiting for a tutor");
  });

  it("starts with no points chosen, and a self-score of 0 changes no progress or locks", async () => {
    const show = await setup([passedU1]);
    const before = JSON.stringify([sync.state(), sync.boot(), computeAccess(mock.config, "student", sync.boot(), sync.state())]);
    const { container } = show(card());
    await screen.findByTestId("explain-form");
    write("No.");
    submit();
    const save = (await screen.findByTestId("explain-save-self")) as HTMLButtonElement;
    expect(container.querySelectorAll('.point-row [aria-pressed="true"]')).toHaveLength(0);
    expect(save.disabled).toBe(true);
    choose(container as HTMLElement, "claim", 0);
    choose(container as HTMLElement, "reason", 0);
    fireEvent.click(save);
    await waitFor(() => expect(saved).toMatchObject([{ studentScore: 0 }]));
    expect(JSON.stringify([sync.state(), sync.boot(), computeAccess(mock.config, "student", sync.boot(), sync.state())])).toBe(before);
  });

  it("shows the tutor's score and comment as plain text, then takes one revision", async () => {
    const show = await setup();
    const first = { ...blank, id: "exp_first_1", courseId: "fixture-algebra", unitId: "U1", explanationId: TWO_POINT.id, versionId: "B", tryNo: 1 as const, mode: "typed" as const, responseText: "<img src=x> No.", maxPoints: 2, studentScore: 2 };
    saved = [first];
    const { container } = show(card());
    await screen.findByTestId("explain-answer-1");
    expect(screen.queryByTestId("explain-revision")).toBeNull();

    saved = [{ ...first, tutorScore: 1, tutorPoints: { claim: 1, reason: 0 }, tutorComment: "<script>x</script> What is left?", tutorScoredAt: NOW }];
    await sync.refreshExplanations(true);
    const tutor = await screen.findByTestId("explain-tutor-1");
    expect(tutor.textContent).toContain("Tutor score: 1 of 2");
    expect(tutor.textContent).toContain("<script>x</script> What is left?");
    expect(tutor.textContent).toContain("You scored yourself 2 of 2");
    expect(container.querySelector("script, img")).toBeNull();
    expect(screen.getByTestId("explain-sample").dataset.version).toBe("A");

    submit();
    expect(screen.getByRole("alert").textContent).toContain("Change your answer first");
    write("No. Subtract x and 8 = 0 is false.");
    submit();
    await screen.findByTestId("explain-answer-2");
    expect(screen.getByTestId("explain-tutor-1")).toBeTruthy();
    expect(screen.queryByTestId("explain-form")).toBeNull();
    // Nothing is left to copy into, so the sample now matches this question.
    expect(screen.getByTestId("explain-sample").dataset.version).toBe("B");
  });

  it("offers no revision after full marks", async () => {
    const show = await setup();
    saved = [{ ...blank, id: "exp_full_1", courseId: "fixture-algebra", unitId: "U1", explanationId: TWO_POINT.id, versionId: "A", tryNo: 1, mode: "typed", responseText: "No.", maxPoints: 2, tutorScore: 2, tutorScoredAt: NOW }];
    show(card());
    await screen.findByTestId("explain-tutor-1");
    expect(screen.queryByTestId("explain-form")).toBeNull();
  });

  it.each([
    ["U2", PROOF, { givens: 1, order: 1, reasons: 0, conclusion: 1 }, 3],
    ["U3", MULTI_PART, { part_a: 2, part_b: 1, part_c: 1 }, 4]
  ] as Array<[string, WrittenExplanation, Record<string, number>, number]>)("scores the larger question in %s", async (unitId, family, points, total) => {
    const show = await setup();
    const { container } = show(card(unitId));
    await screen.findByTestId("explain-form");
    write("Because.");
    submit();
    const save = await screen.findByTestId("explain-save-self");
    for (const [id, v] of Object.entries(points)) choose(container as HTMLElement, id, v);
    expect(save.textContent).toBe(`Save My Score: ${total} of ${family.maxPoints}`);
  });

  it("keeps both points when they are tapped quickly, one right after the other", async () => {
    const show = await setup();
    const { container } = show(card());
    await screen.findByTestId("explain-form");
    write("No.");
    submit();
    const save = await screen.findByTestId("explain-save-self");
    act(() => {
      for (const sel of ['[data-point="claim"] [data-value="1"]', '[data-point="reason"] [data-value="0"]']) container.querySelector<HTMLElement>(sel)!.click();
    });
    expect(save.textContent).toBe("Save My Score: 1 of 2");
  });

  it("shows a new tutor score after the page is opened again, or after Sync, without waiting", async () => {
    const show = await setup();
    const row: WrittenExplanationRecord = { ...blank, id: "exp_new_1", courseId: "fixture-algebra", unitId: "U1", explanationId: TWO_POINT.id, versionId: "A", tryNo: 1, mode: "typed", responseText: "No.", maxPoints: 2 };
    saved = [row];
    const page = show(card());
    await screen.findByTestId("explain-answer-1");
    saved = [{ ...row, tutorScore: 0, tutorScoredAt: NOW }];
    page.unmount();
    sync = new CourseSync({ ...(sync as unknown as { o: ConstructorParameters<typeof CourseSync>[0] }).o });
    show(card());
    expect((await screen.findByTestId("explain-tutor-1")).textContent).toContain("0 of 2");
    saved = [{ ...row, tutorScore: 1, tutorScoredAt: NOW }];
    sync.update((s) => void s.seenBankIds.push("y"));
    clock += 5000;
    await sync.syncNow();
    await waitFor(() => expect(screen.getByTestId("explain-tutor-1").textContent).toContain("1 of 2"));
  });

  it("keeps an unfinished draft when the page is closed", async () => {
    const show = await setup();
    const page = show(card());
    await screen.findByTestId("explain-form");
    write("Half an ans");
    page.unmount();
    show(card());
    expect(((await screen.findByTestId("explain-textarea")) as HTMLTextAreaElement).value).toBe("Half an ans");
  });
});

describe("where the card appears", () => {
  const desk = (module: CourseModule) => <StudyDesk module={module} sync={sync} now={() => NOW} origin="https://learning.test" mathLoader={() => Promise.resolve(false)} />;

  it.each([["passed", passedU1], ["failed", failedU1]])("the Study Desk lists it after a %s check, and skipping it blocks nothing", async (_n, attempt) => {
    const show = await setup([attempt]);
    const access = computeAccess(mock.config, "student", sync.boot(), sync.state());
    expect(access.find((a) => a.unitId === "U2")!.unlocked).toBe(attempt.passedGate);
    show(desk(explainCourse));
    const box = await screen.findByTestId("explain-list");
    await within(box).findByTestId("explain-open-U1");
    expect(within(box).queryByTestId("explain-open-U2")).toBeNull();
  });

  it("never appears, or asks the server, in a course without written questions", async () => {
    const show = await setup([passedU1]);
    show(desk(mock));
    await screen.findByTestId("print-menu");
    expect(screen.queryByTestId("explain-list")).toBeNull();
    expect(server.calls.some((c) => c.path.includes("explanations"))).toBe(false);
  });

  it("comes after the unit check's results and can be skipped", async () => {
    const show = await setup();
    show(<ExamApp module={explainCourse} sync={sync} assessmentId="U1" requestedMode="standard" now={() => NOW} mathLoader={() => Promise.resolve(false)} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.queryByTestId("explain-it-card")).toBeNull();
    const runner = screen.getByTestId("exam-runner");
    for (let i = 0; i < 5; i++) fireEvent.click(within(runner).getByRole("button", { name: "Next →" }));
    fireEvent.click(within(runner).getByRole("button", { name: /Review & Submit/ }));
    fireEvent.click(screen.getByTestId("exam-advance"));
    expect((await screen.findByTestId("exam-results")).dataset.passed).toBe("false");
    fireEvent.click(await screen.findByTestId("explain-skip"));
    expect(screen.getByTestId("explain-skipped").textContent).toContain("Today's Session");
  });
});

describe("saving", () => {
  const first = { unitId: "U1", explanationId: TWO_POINT.id, versionId: "A", tryNo: 1 as const, mode: "typed" as const, responseText: "No.", maxPoints: 2 };

  it("sends an offline answer and its self-score once, in order", async () => {
    await setup();
    server.offline = true;
    const row = sync.submitExplanation(first);
    sync.selfScoreExplanation(row.id, { claim: 1, reason: 0 });
    sync.submitExplanation({ ...first, responseText: "A second first answer" });
    await sync.syncNow();
    expect(sync.explanationPending(row.id)).toBe(true);
    server.offline = false;
    await sync.syncNow();
    await sync.syncNow();
    expect(server.calls.filter((c) => c.path.startsWith(URL_MINE) && c.method !== "GET").map((c) => c.method)).toEqual(["PUT", "PATCH"]);
    expect(saved).toMatchObject([{ responseText: "No.", studentScore: 1 }]);
    expect(sync.explanationPending(row.id)).toBe(false);
  });

  it("never holds back test results or progress while the new table is missing", async () => {
    await setup();
    ready = false;
    const row = sync.submitExplanation(first);
    sync.selfScoreExplanation(row.id, { claim: 1, reason: 1 });
    sync.submitAttempt({ assessmentId: "U1", form: "A", mode: "standard", score: 5, total: 6, passedGate: true, elapsedMs: 1, items: [] });
    sync.update((s) => void s.seenBankIds.push("x"));
    expect((await sync.syncNow()).ok).toBe(true);
    expect(server.attempts.size).toBe(1);
    expect(server.state.seenBankIds).toEqual(["x"]);
    await sync.refreshExplanations(true);
    expect(sync.explanations()).toMatchObject([{ id: row.id, studentScore: 2 }]);
    ready = true;
    await sync.syncNow();
    expect(saved).toMatchObject([{ id: row.id, studentScore: 2 }]);
  });
});

describe("the tutor's page", () => {
  const courses: CourseEntry[] = [{ id: "fixture-algebra", title: "Mock Algebra", category: "Dev", subtitle: "", status: "beta", load: async () => explainCourse }];
  const row = (extra: Partial<StaffWrittenExplanation>): StaffWrittenExplanation => ({
    ...blank, id: "exp_row_1", courseId: "fixture-algebra", unitId: "U1", explanationId: TWO_POINT.id, versionId: "A", tryNo: 1, mode: "typed", responseText: "No.", maxPoints: 2,
    studentPoints: { claim: 1, reason: 1 }, studentScore: 2, studentScoredAt: NOW, userId: "s1", studentName: "Ava", tutorName: "", first: null, ...extra
  });
  let sent: Array<Record<string, unknown>>;
  const page = (rows: StaffWrittenExplanation[]) => {
    sent = [];
    const api = createApi(async (_url, init) => {
      if (init?.method !== "PATCH") return json(200, { explanations: rows });
      sent.push(JSON.parse(String(init.body)));
      return json(200, { ok: true, tutorScore: 1, tutorScoredAt: NOW });
    });
    return render(<ExplanationsQueue api={createStaffApi(api)} courses={courses} />);
  };
  const saveButton = (root: HTMLElement) => within(root).getByRole("button", { name: /Save Score|Choose for Each/ }) as HTMLButtonElement;
  const theCard = async (c: Element) => {
    await waitFor(() => expect(c.querySelector(".point-row")).toBeTruthy());
    return c.querySelector<HTMLElement>("[data-explanation]")!;
  };

  it("starts blank, hides the student's own score until saving, then removes the answer", async () => {
    const { container } = page([row({})]);
    const c = await theCard(container);
    expect(c.querySelectorAll('.point-row [aria-pressed="true"]')).toHaveLength(0);
    expect(container.textContent).not.toContain("2 of 2");
    expect(saveButton(c).disabled).toBe(true);
    choose(c, "claim", 1);
    choose(c, "reason", 0);
    fireEvent.input(within(c).getByLabelText(/Comment/), { target: { value: "What is left?" } });
    fireEvent.click(saveButton(c));
    await waitFor(() => expect(container.querySelector("[data-explanation]")).toBeNull());
    expect(sent).toEqual([{ points: { claim: 1, reason: 0 }, maxPoints: 2, comment: "What is left?", seenOnPaper: false }]);
    expect(screen.getByRole("status").textContent).toContain("The student scored it 2 of 2");
  });

  it("says so when the student has not scored the answer", async () => {
    const { container } = page([row({ studentPoints: null, studentScore: null, studentScoredAt: null })]);
    const c = await theCard(container);
    choose(c, "claim", 1);
    choose(c, "reason", 0);
    fireEvent.click(saveButton(c));
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Saved Ava: 1 of 2. The student has not scored it."));
  });

  it("cannot save a paper answer until it is marked as seen", async () => {
    const { container } = page([row({ mode: "paper", responseText: "" })]);
    const c = await theCard(container);
    choose(c, "claim", 1);
    choose(c, "reason", 1);
    const seen = within(c).getByRole("checkbox") as HTMLInputElement;
    expect(seen.checked).toBe(false);
    expect(saveButton(c).disabled).toBe(true);
    fireEvent.click(seen);
    expect(saveButton(c).disabled).toBe(false);
  });

  it("shows the first answer and score beside a revision", async () => {
    const { container } = page([row({ tryNo: 2, responseText: "Better.", first: { mode: "typed", responseText: "Worse.", tutorScore: 1, maxPoints: 2, tutorComment: "Why?", tutorScoredAt: NOW, tutorName: "Tess" } })]);
    const c = await theCard(container);
    expect(c.textContent).toContain("Revision");
    expect(c.textContent).toContain("First answer: 1 of 2 from Tess");
    expect(c.textContent).toContain("Worse.");
  });
});

describe("printing", () => {
  const sheet = (staff: boolean) => render(<WrittenExplanationPrintView courseTitle="Mock" unitTitle="One" family={TWO_POINT} version={TWO_POINT.versions[0]!} staff={staff} showRubric />);

  it("puts the scoring guide on its own page for staff, and never prints it for students", () => {
    const student = sheet(false);
    expect(student.container.textContent).toContain("ever true?");
    expect(student.container.textContent).not.toMatch(/GUIDE-|Scoring Guide|Full-credit/);
    student.unmount();
    const guide = sheet(true).getByTestId("explanation-print-rubric");
    expect(guide.className).toContain("print-page-break-before");
    expect(guide.textContent).toContain("GUIDE-Reason");
  });
});

it("never gives a student the tutor's version", () => {
  for (let i = 0; i < 50; i++) {
    const v = pickStudentVersion(TWO_POINT, `student-${i}`);
    expect(v.audience).toBe("student");
    const s = pickSampleVersion(TWO_POINT, v, true);
    expect(s.audience).toBe("student");
    expect(s.id).not.toBe(v.id);
  }
});
