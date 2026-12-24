/** Midterms and finals: the tutor opens one for one student, for one attempt; paper versions are separate and staff only. */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { renderToString } from "preact-render-to-string";
import { afterEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type CourseModule } from "@vdm/contracts";
import { formSeed } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import act from "../../courses/act-math/index.ts";
import algebra1 from "../../courses/algebra1/index.ts";
import prealgebra from "../../courses/prealgebra/index.ts";
import sat from "../../courses/sat-math/index.ts";
import { App } from "../../packages/core/app/App.tsx";
import { ExamApp } from "../../packages/core/app/exam/ExamApp.tsx";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { PrintMenu } from "../../packages/core/app/study/PrintMenu.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { buildExam, examAccess } from "../../packages/core/exam/build.ts";
import { initialState, start } from "../../packages/core/exam/machine.ts";
import { tutorTests, tutorTestStatus } from "../../packages/core/exam/openings.ts";
import { computeAccess, skillIndex } from "../../packages/core/learn/progress.ts";
import { buildFormPacket } from "../../packages/core/print/packets.ts";
import { FormPacketView } from "../../packages/core/print/PrintSheets.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync, emptyBootstrapCache, type BootstrapCache } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer, json } from "../sync/fake-server.ts";

const NOW = Date.UTC(2026, 11, 1, 15);
const HOUR = 3_600_000;
afterEach(() => cleanup());

const opening = (id: string, updatedAt: number) => ({ unitId: id, state: "unlocked" as const, reason: "", updatedBy: "t1", updatedAt });
const attempt = (id: string, createdAt: number): AttemptSummary => ({ id: `att_${createdAt}`, assessmentId: id, form: "A", mode: "standard", pct: 0.5, passedGate: false, createdAt });
const boot = (over: Partial<BootstrapCache>): BootstrapCache => ({ ...emptyBootstrapCache(), ...over });
/** The fixture course with its adaptive mock turned into a tutor-opened test. */
const gated: CourseModule = { ...mock, config: { ...mock.config, assessments: mock.config.assessments.map((a) => (a.id === "MOCK1" ? { ...a, staffGated: true } : a)) } };

describe("opening rule", () => {
  const access = (b: BootstrapCache, role: "student" | "tutor" = "student", id = "MOCK1") => examAccess({ module: gated, assessmentId: id, requested: "standard", role, access: computeAccess(gated.config, role, b, emptySyncStateV2()), boot: b });

  it("is closed until opened, good for one attempt, and gives a new version when opened again", () => {
    expect(access(boot({}))).toEqual({ ok: false, reason: "staff_only" });
    expect(access(boot({ unitOverrides: [opening("MOCK1", NOW)] }))).toMatchObject({ ok: true, form: "A" });
    const taken = [attempt("MOCK1", NOW + HOUR)];
    expect(access(boot({ unitOverrides: [opening("MOCK1", NOW)], recentAttempts: taken }))).toEqual({ ok: false, reason: "staff_taken" });
    expect(access(boot({ unitOverrides: [opening("MOCK1", NOW + 2 * HOUR)], recentAttempts: taken }))).toMatchObject({ ok: true, form: "A-2" });
  });

  it("only an unlock of that same test opens it", () => {
    expect(access(boot({ unitOverrides: [opening("U3", NOW)] }))).toMatchObject({ ok: false });
    expect(access(boot({ unitOverrides: [{ ...opening("MOCK1", NOW), state: "locked" }] }))).toMatchObject({ ok: false });
    expect(tutorTestStatus("MOCK1", boot({ recentAttempts: [attempt("MOCK1", NOW)] })).state).toBe("taken");
  });

  it("covers the Prealgebra and Algebra 1 tests; SAT and ACT use their practice tests instead", () => {
    const ids = (m: CourseModule) => tutorTests(m.config).map((a) => a.id);
    expect([ids(prealgebra), ids(algebra1), ids(sat), ids(act)]).toEqual([["FINAL"], ["MIDTERM", "FINAL"], [], []]);
  });
});

async function student(server: FakeServer) {
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  let clock = NOW + HOUR;
  const sync = new CourseSync({ courseId: gated.config.id, api, store, session, firstUnitId: "U1", now: () => clock, schedule: () => () => undefined });
  await sync.bootstrap();
  const wrap = (child: preact.ComponentChildren) =>
    render(
      <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
        <ToolsProvider desmosUrl={gated.config.desmosUrl} guides={[]} referenceSheet={undefined} defaultAngle="deg">
          {child}
        </ToolsProvider>
      </ServicesProvider>
    );
  const noMath = () => Promise.resolve(false);
  return {
    sync,
    setClock: (t: number) => (clock = t),
    exam: () => wrap(<ExamApp module={gated} sync={sync} assessmentId="MOCK1" requestedMode="standard" mathLoader={noMath} now={() => clock} />),
    study: (module = gated) => wrap(<StudyDesk module={module} sync={sync} mathLoader={noMath} now={() => clock} origin="https://learning.test" />)
  };
}

describe("student", () => {
  it("Check again opens the page once the tutor has opened the test", async () => {
    const server = new FakeServer();
    const s = await student(server);
    s.exam();
    expect(screen.getByTestId("exam-blocked").dataset.reason).toBe("staff_only");
    fireEvent.click(screen.getByText("Check again"));
    expect(await screen.findByText(/it is not open yet/)).toBeTruthy();
    server.extraBootstrap = { unitOverrides: [opening("MOCK1", NOW)] };
    fireEvent.click(screen.getByText("Check again"));
    await waitFor(() => expect(screen.queryByTestId("exam-blocked")).toBeNull());
  });

  it("the Study Desk lists an opened test, and drops it after one attempt even if the device clock is behind", async () => {
    const server = new FakeServer();
    const s = await student(server);
    s.study();
    expect(document.body.textContent).not.toContain("Opened by your tutor");
    server.extraBootstrap = { unitOverrides: [opening("MOCK1", NOW)] };
    await s.sync.bootstrap();
    expect(await screen.findByText(/Opened by your tutor, one attempt/)).toBeTruthy();
    expect(screen.getByTestId("practice-tests").querySelector(".row-between")!.textContent).toContain("Opened by your tutor");
    s.setClock(NOW - 5 * HOUR);
    s.sync.submitAttempt({ assessmentId: "MOCK1", form: "A", mode: "standard", score: 4, total: 8, passedGate: false, elapsedMs: 1000, items: [] });
    await waitFor(() => expect(document.body.textContent).not.toContain("Opened by your tutor"));
  });

  it("a reload resumes the test, but a later opening starts over with a full timer", async () => {
    const server = new FakeServer();
    server.extraBootstrap = { unitOverrides: [opening("MOCK1", NOW)] };
    const s = await student(server);
    const state = s.sync.state();
    const a = gated.config.assessments.find((x) => x.id === "MOCK1")!;
    const spec = buildExam({ module: gated, assessment: a, mode: "standard", form: "A", state, access: computeAccess(gated.config, "student", s.sync.boot(), state), now: NOW + HOUR });
    const begun = start(spec, initialState(spec), NOW + HOUR);
    s.sync.update((d) => void (d.inProgress = { [begun.key]: begun }));
    s.exam();
    expect(screen.getByTestId("exam-runner")).toBeTruthy();
    cleanup();
    server.extraBootstrap = { unitOverrides: [opening("MOCK1", NOW + 2 * HOUR)] };
    await s.sync.bootstrap();
    s.exam();
    expect(screen.queryByTestId("exam-runner")).toBeNull();
    expect(screen.queryByTestId("exam-blocked")).toBeNull();
  });
});

describe("extra time", () => {
  const opened = { unitOverrides: [opening("MOCK1", NOW)] };
  const timer = () => screen.getByTestId("exam-timer").textContent;

  it("the start page and the timer use it, and it is saved with the attempt", async () => {
    const server = new FakeServer();
    server.extraBootstrap = opened;
    const s = await student(server);
    s.exam();
    expect(screen.queryByTestId("exam-extra-time")).toBeNull();
    expect(screen.getByTestId("exam-intro").textContent).toContain("8 minutes");
    // The tutor's change arrives while the student is still on the start page.
    server.extraBootstrap = { ...opened, accommodations: { timeMultiplier: 1.5 } };
    await s.sync.bootstrap();
    expect((await screen.findByTestId("exam-extra-time")).textContent).toContain("Your 1.5× extra time is included.");
    expect(screen.getByTestId("exam-intro").textContent).toContain("12 minutes");
    fireEvent.click(screen.getByText("Start"));
    expect(timer()).toBe("12:00");
    const submitted: Array<{ timeMult?: number }> = [];
    s.sync.submitAttempt = ((orig) => (req: Parameters<typeof orig>[0]) => (submitted.push(req), orig(req)))(s.sync.submitAttempt.bind(s.sync));
    s.setClock(NOW + 3 * HOUR);
    await waitFor(() => expect(submitted).toHaveLength(1), { timeout: 3000 });
    expect(submitted[0]!.timeMult).toBe(1.5);
  });

  it("the Study Desk lists the student's own time", async () => {
    const server = new FakeServer();
    server.extraBootstrap = opened;
    const s = await student(server);
    // The mock's limits are per section; this check needs one for the whole test.
    s.study({ ...gated, config: { ...gated.config, assessments: gated.config.assessments.map((a) => (a.id === "MOCK1" ? { ...a, timeLimitMinutes: 8 } : a)) } });
    const row = () => screen.getByTestId("practice-tests").querySelector(".row-between")!.textContent;
    expect(row()).toMatch(/ · 8 min(?! with)/);
    server.extraBootstrap = { ...opened, accommodations: { timeMultiplier: 1.5 } };
    await s.sync.bootstrap();
    await waitFor(() => expect(row()).toContain("12 min with your 1.5× time"));
  });

  it("a test in progress keeps the time it started with", async () => {
    const server = new FakeServer();
    server.extraBootstrap = opened;
    const s = await student(server);
    s.exam();
    fireEvent.click(screen.getByText("Start"));
    expect(timer()).toBe("8:00");
    await waitFor(() => expect(Object.keys(s.sync.state().inProgress)).toHaveLength(1));
    server.extraBootstrap = { ...opened, accommodations: { timeMultiplier: 2 } };
    await s.sync.bootstrap();
    expect(s.sync.boot().accommodations.timeMultiplier).toBe(2);
    expect(timer()).toBe("8:00");
    cleanup();
    s.exam();
    expect(timer()).toBe("8:00");
    expect(Object.values(s.sync.state().inProgress)[0]).toMatchObject({ timeMult: 1 });
  });
});

describe("tutor", () => {
  it("opens and closes a test, and sees the score once it is taken", async () => {
    let overrides: unknown[] = [];
    let attempts: unknown[] = [];
    const server = new FakeServer();
    server.user = { id: "t1", username: "tess", displayName: "Tess Tutor", role: "tutor", mustChangePassword: false };
    server.custom = (method, url, body) => {
      if (url.pathname === "/api/staff/learning/roster")
        return json(200, { students: [{ userId: "s1", username: "sam", displayName: "Sam Sample", loginEmail: "", disabled: false, pendingActivation: false, expired: false, lastLoginAt: NOW, lastSyncAt: NOW, lastActivityAt: NOW, activeCourseId: gated.config.id, currentUnit: "U1", weeklyGoal: "", currentSkill: "", activeDays7: 0, unresolvedPins: 0, masteredCount: 0, tuneUpCount: 0 }] });
      if (url.pathname === "/api/staff/learning/student/s1")
        return json(200, { courseId: gated.config.id, syncedCourses: [], student: { userId: "s1", username: "sam", displayName: "Sam Sample", loginEmail: "", disabled: false, pendingActivation: false, expired: false, lastLoginAt: NOW }, state: {}, meta: {}, revision: 1, updatedAt: NOW, events: [], notes: [], unitOverrides: overrides, attempts });
      if (url.pathname === "/api/staff/learning/overrides") {
        overrides = method === "PUT" ? [opening(String(body?.unitId), NOW)] : [];
        return json(200, { ok: true, removed: 1 });
      }
      return null;
    };
    history.replaceState(null, "", "/mentor");
    const store = createMemoryStorage();
    const api = createApi(server.fetch);
    const entry = { id: gated.config.id, title: gated.config.title, category: "Test", subtitle: "", status: "live" as const, load: () => Promise.resolve(gated) };
    render(
      <ServicesProvider value={{ api, store, session: new Session(api, store), courses: [entry], site: DEFAULT_SITE, dev: false }}>
        <App />
      </ServicesProvider>
    );
    await within(await screen.findByTestId("roster")).findByText("Sam Sample");
    fireEvent.click(document.querySelector("[data-student=s1]")!);
    fireEvent.click(await screen.findByRole("tab", { name: "Units & Skills" }));
    const row = () => screen.getByTestId("tutor-tests").querySelector("[data-test=MOCK1]") as HTMLElement;
    await waitFor(() => expect(row().dataset.state).toBe("closed"));
    fireEvent.click(within(row()).getByText("Open for this student"));
    await waitFor(() => expect(row().dataset.state).toBe("open"));
    expect(server.calls.find((c) => c.method === "PUT")!.body).toMatchObject({ studentId: "s1", courseId: gated.config.id, unitId: "MOCK1", state: "unlocked" });
    await waitFor(() => expect((within(row()).getByText("Close") as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(within(row()).getByText("Close"));
    await waitFor(() => expect(row().dataset.state).toBe("closed"));
    attempts = [{ id: "a1", assessmentId: "MOCK1", form: "A", mode: "standard", score: 6, total: 8, pct: 0.75, passedGate: false, elapsedMs: 1, items: [], createdAt: NOW + HOUR, updatedAt: NOW + HOUR }];
    await waitFor(() => expect((within(row()).getByText("Open for this student") as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(within(row()).getByText("Open for this student"));
    await waitFor(() => expect(row().dataset.state).toBe("taken"));
    expect(row().textContent).toContain("6/8 (75%)");
  });
});

describe("paper versions", () => {
  const data = (m: CourseModule, role: "student" | "tutor") => {
    const state = emptySyncStateV2();
    const b = emptyBootstrapCache();
    return { state, boot: b, meta: {} as never, access: computeAccess(m.config, role, b, state), skills: skillIndex(m.config) };
  };
  const packet = (m: CourseModule, id: string, form: string) => {
    const d = data(m, "tutor");
    return buildFormPacket({ module: m, assessment: m.config.assessments.find((a) => a.id === id)!, form, state: d.state, access: d.access, now: NOW });
  };

  it("only staff can print them", async () => {
    render(<PrintMenu module={gated} data={data(gated, "student")} unitId="U1" staff={false} now={() => NOW} />);
    expect(document.querySelector("[data-paper-test]")).toBeNull();
    cleanup();
    render(<PrintMenu module={gated} data={data(gated, "tutor")} unitId="U1" staff now={() => NOW} />);
    fireEvent.change(screen.getByLabelText("Paper version"), { target: { value: "Paper B" } });
    fireEvent.click(document.querySelector("[data-paper-test=MOCK1]")!);
    const preview = await screen.findByTestId("print-preview");
    expect(preview.textContent).toContain("(Paper B)");
    expect(preview.textContent).not.toContain("Form Paper");
    expect(preview.textContent).not.toContain("Answer Key");
  });

  it.each([["Prealgebra Final", prealgebra, "FINAL"], ["Algebra 1 Midterm", algebra1, "MIDTERM"], ["Algebra 1 Final", algebra1, "FINAL"]] as const)(
    "%s: Papers A, B and C differ from each other and from the online versions",
    (_name, m, id) => {
      const sig = (f: string) => packet(m, id, f).items.map((i) => `${i.problem.skillId}:${i.problem.seed}`).join("|");
      const forms = ["Paper A", "Paper B", "Paper C", "A", "A-2"];
      expect(new Set(forms.map(sig)).size).toBe(forms.length);
      expect(new Set(forms.map((f) => formSeed(m.config.id, id, f))).size).toBe(forms.length);
    }
  );

  it("a printed SAT mock has Module 1 and both versions of Module 2, numbered 23 to 44; only the key says which is harder", () => {
    const p = packet(sat, "MOCK1", "Paper A");
    expect(p.sections.map((s) => [s.title, s.items[0]!.number, s.items.at(-1)!.number])).toEqual([
      ["Module 1", 1, 22],
      ["Module 2 · Version 1", 23, 44],
      ["Module 2 · Version 2", 23, 44]
    ]);
    const out = renderToString(<FormPacketView packet={p} staff showKey />);
    expect(out).toContain("Paper A · 44 items");
    expect(out).toContain("<h3>Module 2 · Version 2 (harder)</h3>");
    expect(renderToString(<FormPacketView packet={p} staff />)).not.toMatch(/\((easier|harder)\)/);
  });

  it("a printed ACT mock marks on its key the four unscored questions; the paper itself does not", () => {
    const p = packet(act, "MOCK1", "Paper A");
    expect(p.items).toHaveLength(45);
    expect(renderToString(<FormPacketView packet={p} staff />)).not.toMatch(/not scored/);
    const key = renderToString(<FormPacketView packet={p} staff showKey />);
    expect(key).toContain("Score this test out of 41");
    expect(key.match(/\(not scored\)/g)).toHaveLength(4);
  });
});
