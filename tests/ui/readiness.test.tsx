/** The Algebra 1 readiness check: its skills, its rule, and what a student sees in every special case. */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type SyncStateV2 } from "@vdm/contracts";
import { listCourses, type CourseEntry } from "../../courses/registry.ts";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { ReadinessResult } from "../../packages/core/app/mentor/MentorApp.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { testRecords } from "../../packages/core/exam/records.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { promptSig } from "../../packages/core/learn/queue.ts";
import {
  answerReadiness,
  readinessPlan,
  readinessProblem,
  readinessQuestion,
  readinessRecord,
  readinessReview,
  startReadiness
} from "../../packages/core/learn/readiness.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { mergeStates } from "../../packages/core/sync/merge.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const live = listCourses({ dev: false });
const load = (id: string) => live.find((c) => c.id === id)!.load();
const [algebra1, prealgebra] = await Promise.all([load("algebra1"), load("prealgebra")]);
await prealgebra.lessons("U1");
const plan = readinessPlan("algebra1", live)!;
let clock = Date.UTC(2026, 11, 1, 15);
const now = () => (clock += 1000);
const noMathLive = () => Promise.resolve(false);

/** Answers a whole check: `misses` gives how many of the two tries each skill gets wrong. */
function finish(state: SyncStateV2, misses: Record<string, number>): { state: SyncStateV2; asked: number } {
  let s = startReadiness(state, now());
  let asked = 0;
  for (let q = readinessQuestion(plan, readinessRecord(s)); q; q = readinessQuestion(plan, readinessRecord(s))) {
    s = answerReadiness(plan, s, q, q.attempt >= (misses[q.skillId] ?? 0), now());
    if (++asked > 50) throw new Error("the check never ends");
  }
  return { state: s, asked };
}
const all = (n: number) => Object.fromEntries(plan.skills.map((s) => [s.id, n]));

describe("Readiness plan", () => {
  it("only Algebra 1 has one, and only while Prealgebra is offered", () => {
    expect(live.filter((c) => readinessPlan(c.id, live)).map((c) => c.id)).toEqual(["algebra1"]);
    expect(readinessPlan("algebra1", [{ id: "algebra1" }])).toBeNull();
  });

  it("has 10 real Prealgebra skills with their own titles and lessons, soonest needed first", async () => {
    expect(plan.skills).toHaveLength(10);
    const skills = prealgebra.config.units.flatMap((u) => u.skills.map((s) => ({ ...s, unitId: u.id })));
    for (const s of plan.skills) {
      const real = skills.find((x) => x.id === s.id)!;
      expect(real.title, s.id).toBe(s.title);
      expect((await prealgebra.lessons(real.unitId))[s.id], `${s.id} lesson`).toBeTruthy();
    }
    const before = plan.skills.map((s) => s.before);
    expect(before).toEqual([...before].sort((a, b) => a - b));
  });

  it("says a skill is needed no later than the first Algebra 1 lesson that links back to it", () => {
    for (const s of plan.skills) {
      const units = Object.entries(algebra1.earlierSkills ?? {}).filter(([, list]) => list.some((e) => e.course === "prealgebra" && e.skill === s.id));
      for (const [id] of units) expect(s.before, `${s.id} is linked from ${id}`).toBeLessThanOrEqual(Number(/^U(\d+)/.exec(id)![1]));
    }
  });

  it("asks typed questions without a calculator, repeats them exactly, and changes the numbers on the second try", () => {
    for (const s of plan.skills) {
      for (let run = 1; run <= 40; run++) {
        const [a, b] = [0, 1].map((attempt) => readinessProblem(prealgebra.engine, run, { skillId: s.id, attempt }));
        expect(a!.itemType).toBe("free_response");
        expect(a!.allowedTools).toEqual([]);
        expect(gradeItem(a!, a!.answer.canonical).status, `${s.id} run ${run}`).toBe("correct");
        expect(readinessProblem(prealgebra.engine, run, { skillId: s.id, attempt: 0 })).toEqual(a);
        expect(promptSig(b!)).not.toBe(promptSig(a!));
      }
    }
  });
});

describe("Readiness rule", () => {
  it("takes 10 questions with no misses and 20 at most", () => {
    const strong = finish(emptySyncStateV2(), {});
    expect(strong.asked).toBe(10);
    expect(readinessRecord(strong.state)!.result!.review).toEqual([]);
    const weak = finish(emptySyncStateV2(), all(2));
    expect(weak.asked).toBe(20);
    expect(readinessReview(plan, readinessRecord(weak.state))).toHaveLength(10);
  });

  it("lists a skill only after two misses", () => {
    const r = finish(emptySyncStateV2(), { "U1.S2": 1, "U7.S1": 2, "U4.S2": 2 });
    expect(r.asked).toBe(13);
    expect(readinessReview(plan, readinessRecord(r.state)).map((s) => s.id)).toEqual(["U4.S2", "U7.S1"]);
  });

  it("shows the tutor the result and the skills to review", () => {
    const store = createMemoryStorage();
    const api = createApi(new FakeServer().fetch);
    const show = (state: SyncStateV2, module = algebra1) => {
      cleanup();
      render(
        <ServicesProvider value={{ api, store, session: new Session(api, store), courses: live, site: DEFAULT_SITE, dev: false }}>
          <ReadinessResult module={module} summary={{ state }} />
        </ServicesProvider>
      );
      return screen.queryByTestId("readiness-summary")?.textContent ?? null;
    };
    expect(show(emptySyncStateV2())).toContain("Not taken yet.");
    expect(show(startReadiness(emptySyncStateV2(), now()))).toContain("Started, not finished yet.");
    const text = show(finish(emptySyncStateV2(), { "U7.S1": 2, "U4.S2": 2 }).state)!;
    expect(text).toContain("Showed 8 of 10 Prealgebra skills");
    expect(text.indexOf("Multi-step linear equations")).toBeLessThan(text.indexOf("Product, quotient"));
    expect(show(finish(emptySyncStateV2(), {}).state)).toContain("Showed 10 of 10 Prealgebra skills");
    expect(show(emptySyncStateV2(), prealgebra)).toBeNull();
  });

  it("changes nothing but its own record, and is not listed as a test", () => {
    const before = emptySyncStateV2();
    const { state } = finish(before, all(2));
    expect({ ...state, tests: {} }).toEqual({ ...before, tests: {} });
    expect(Object.keys(state.tests)).toEqual(["READINESS"]);
    expect(testRecords(state)).toEqual([]);
  });

  it("ignores a repeated click, and keeps the last result until a retake is finished", () => {
    let s = finish(emptySyncStateV2(), { "U1.S2": 2 }).state;
    s = startReadiness(s, now());
    const q = readinessQuestion(plan, readinessRecord(s))!;
    const once = answerReadiness(plan, s, q, true, now());
    expect(answerReadiness(plan, once, q, true, now())).toBe(once);
    expect(readinessRecord(once)!.result!.review).toEqual(["U1.S2"]);
  });

  it("keeps the newer record when two devices sync", () => {
    const phone = startReadiness(emptySyncStateV2(), now());
    const laptop = finish(phone, { "U1.S2": 2 }).state;
    for (const merged of [mergeStates(phone, laptop), mergeStates(laptop, phone)]) expect(readinessRecord(merged)!.result!.review).toEqual(["U1.S2"]);
  });

  it("survives a damaged record", () => {
    for (const bad of [null, 5, {}, { kind: "readiness", v: 1, answers: 3, result: {} }]) {
      expect(readinessQuestion(plan, readinessRecord({ tests: { READINESS: bad } }))).toBeNull();
    }
  });
});

// ------------------------------------------------------------------ what the student sees

let sync: CourseSync;
let prealgebraLoads = 0;
let offline = false;

async function open(opts: { state?: SyncStateV2; attempts?: AttemptSummary[]; url?: string } = {}) {
  history.replaceState(null, "", `/c/algebra1/study${opts.url ?? ""}`);
  const server = new FakeServer();
  if (opts.state) {
    server.state = opts.state as unknown as Record<string, unknown>;
    server.revision = 1;
  }
  server.extraBootstrap = { ...(opts.attempts ? { recentAttempts: opts.attempts } : {}) };
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  const validSkillIds = new Set(algebra1.config.units.flatMap((u) => u.skills.map((s) => s.id)));
  sync = new CourseSync({ courseId: "algebra1", api, store, session, validSkillIds, firstUnitId: "U1", now, schedule: () => () => undefined });
  await sync.bootstrap();
  const courses: CourseEntry[] = live.map((c) =>
    c.id === "prealgebra"
      ? {
          ...c,
          load: () => {
            prealgebraLoads += 1;
            return offline ? Promise.reject(new Error("offline")) : c.load();
          }
        }
      : c
  );
  render(
    <ServicesProvider value={{ api, store, session, courses, site: DEFAULT_SITE, dev: false }}>
      <ToolsProvider desmosUrl={algebra1.config.desmosUrl} guides={algebra1.config.desmosGuides} referenceSheet={algebra1.tools?.referenceSheet} defaultAngle="deg">
        <StudyDesk module={algebra1} sync={sync} mathLoader={noMathLive} now={now} origin="https://learning.test" />
      </ToolsProvider>
    </ServicesProvider>
  );
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const question = () => screen.findByTestId("readiness-question");
async function type(text: string) {
  const input = within(await question()).getByTestId("answer-input");
  fireEvent.input(input, { target: { value: text } });
  fireEvent.click(button("Submit Answer"));
}
const current = () => {
  const r = readinessRecord(sync.state())!;
  return readinessProblem(prealgebra.engine, r.run!, readinessQuestion(plan, r)!);
};
const locks = () => [...screen.getByTestId("unit-map").querySelectorAll<HTMLElement>("details[data-unit]")].map((d) => d.dataset.locked);

beforeEach(() => {
  prealgebraLoads = 0;
  offline = false;
});
afterEach(() => cleanup());

describe("Readiness check on screen", () => {
  it("offers a new student a card, and loads Prealgebra only after Start", async () => {
    await open();
    expect(screen.getByTestId("readiness-card").textContent).toContain("10 to 20 questions and no timer");
    expect(prealgebraLoads).toBe(0);
    fireEvent.click(button("Start"));
    expect((await question()).textContent).toContain("Skill 1 of 10");
    expect(prealgebraLoads).toBe(1);
    expect(location.search).toContain("tab=readiness");
    expect(within(await question()).queryByRole("button", { name: /hint|solution/i })).toBeNull();
  });

  it("runs from the first question to a strong result, then opens lesson 1.1", async () => {
    await open();
    const before = locks();
    fireEvent.click(button("Start"));
    for (const s of plan.skills) {
      await waitFor(async () => expect((await question()).dataset.skill).toBe(s.id));
      await type(current().answer.canonical);
    }
    const done = await screen.findByTestId("readiness-result");
    expect(done.textContent).toContain("You're ready for Algebra 1");
    expect(sync.state().skills).toEqual({});
    expect(sync.pendingEvents()).toEqual([]);
    expect(locks()).toEqual(before);
    fireEvent.click(button("Start Algebra 1 →"));
    await waitFor(() => expect(location.search).toBe("?tab=lesson&skill=U1.S1"));
  });

  it("gives a second question after a miss, and lets a student fix the format without a miss", async () => {
    await open();
    fireEvent.click(button("Start"));
    await type("999");
    await waitFor(async () => expect((await question()).dataset.attempt).toBe("1"));
    await type(current().answer.canonical);
    await waitFor(async () => expect((await question()).dataset.skill).toBe("U2.S2"));
    await type("1/");
    expect((await question()).dataset).toMatchObject({ skill: "U2.S2", attempt: "0" });
    expect(readinessRecord(sync.state())!.answers["U2.S2"]).toBeUndefined();
  });

  it("'I Don't Know This Yet' counts as a miss, and a weak result suggests Prealgebra without locking anything", async () => {
    await open();
    const before = locks();
    fireEvent.click(button("Start"));
    for (let i = 0; i < 20; i++) {
      await question();
      fireEvent.click(button("I Don't Know This Yet"));
    }
    const done = await screen.findByTestId("readiness-result");
    expect(done.textContent).toContain("You showed 0 of 10 skills");
    expect(within(done).getAllByRole("listitem")).toHaveLength(10);
    expect(screen.getByTestId("readiness-suggest").textContent).toContain("Prealgebra may be a better place to start");
    expect(button("Start Algebra 1 Now →")).toBeTruthy();
    expect(locks()).toEqual(before);
  });

  it("suggests Prealgebra at 6 skills, not at 5", async () => {
    for (const n of [5, 6]) {
      const misses = Object.fromEntries(plan.skills.slice(0, n).map((s) => [s.id, 2]));
      await open({ state: finish(emptySyncStateV2(), misses).state, url: "?tab=readiness" });
      expect(!!screen.queryByTestId("readiness-suggest"), `${n} skills`).toBe(n === 6);
      cleanup();
    }
  });

  it("opens a Prealgebra lesson from the results, saves nothing there, and comes back", async () => {
    await open({ state: finish(emptySyncStateV2(), { "U1.S2": 2, "U7.S1": 2 }).state });
    expect(screen.getByTestId("readiness-link").textContent).toContain("2 skills to review");
    fireEvent.click(button("See Lessons"));
    const rows = within(await screen.findByTestId("readiness-result")).getAllByRole("listitem");
    expect(rows.map((r) => /Before Unit \d/.exec(r.textContent!)![0])).toEqual(["Before Unit 1", "Before Unit 4"]);
    fireEvent.click(button(/Prealgebra U1\.S2/));
    const look = await screen.findByTestId("look-back");
    expect(look.dataset.saves).toBe("false");
    await waitFor(() => expect(look.querySelector('[data-lesson="U1.S2"]')).toBeTruthy());
    fireEvent.click(screen.getAllByRole("button", { name: "← Back to your results" })[0]!);
    await screen.findByTestId("readiness-result");
    expect(sync.state().skills).toEqual({});
  });

  it("skipping leaves a small link and nothing else changes", async () => {
    await open();
    fireEvent.click(button("Skip"));
    expect(screen.queryByTestId("readiness-card")).toBeNull();
    fireEvent.click(within(screen.getByTestId("readiness-link")).getByRole("button"));
    expect(screen.getByTestId("readiness-intro")).toBeTruthy();
    fireEvent.click(button("Start the Check"));
    await question();
  });

  it("a student partway through sees only the link, keeps their progress, and returns to Today", async () => {
    const passed: AttemptSummary = { id: "att_U1", assessmentId: "U1", form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: now() - 86_400_000 };
    await open({ attempts: [passed], state: finish(emptySyncStateV2(), { "U1.S2": 2 }).state });
    expect(screen.queryByTestId("readiness-card")).toBeNull();
    const before = locks();
    expect(before.slice(0, 3)).toEqual(["false", "false", "true"]);
    fireEvent.click(button("See Lessons"));
    fireEvent.click(button("Back to Today's Session"));
    expect(screen.getByTestId("readiness-link")).toBeTruthy();
    expect(locks()).toEqual(before);
    cleanup();
    await open({ attempts: [passed] });
    expect(screen.queryByTestId("readiness-card")).toBeNull();
    expect(screen.getByTestId("readiness-link").textContent).toContain("Check the Prealgebra skills");
  });

  it("offline without Prealgebra: explains it, keeps Algebra 1 usable, and Try Again works once online", async () => {
    offline = true;
    await open();
    fireEvent.click(button("Start"));
    expect((await screen.findByRole("alert")).textContent).toContain("Connect to the internet once to load this check");
    offline = false;
    fireEvent.click(button("Try Again"));
    await question();
    cleanup();
    offline = true;
    await open({ state: finish(emptySyncStateV2(), { "U1.S2": 2 }).state, url: "?tab=readiness" });
    expect(screen.getByTestId("readiness-result")).toBeTruthy();
    fireEvent.click(button(/Prealgebra U1\.S2/));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("could not load");
    expect(within(alert).queryByRole("button")).toBeNull();
  });

  it("leaving halfway and coming back shows the same question", async () => {
    await open();
    fireEvent.click(button("Start"));
    await type("999");
    await waitFor(async () => expect((await question()).dataset.attempt).toBe("1"));
    const text = (await question()).textContent;
    const saved = sync.state();
    cleanup();
    await open({ state: saved });
    expect(screen.getByTestId("readiness-link").textContent).toContain("in progress");
    fireEvent.click(button("Continue"));
    expect((await question()).textContent).toBe(text);
  });
});
