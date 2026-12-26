/**
 * After three misses in a row, Practice offers the earlier skills the current one builds on: the links in all four
 * courses, and the look back itself (open, locked, another course, missing, offline, the way back).
 */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type CourseModule, type EarlierSkill, type SyncStateV2 } from "@vdm/contracts";
import { buildRecoveryChecklist } from "@vdm/math-kernel";
import { listCourses, type CourseEntry } from "../../courses/registry.ts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { earlierLinks } from "../../packages/core/learn/earlier.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const now = () => Date.UTC(2026, 11, 1, 15);
const noMathLive = () => Promise.resolve(false);
const live = listCourses({ dev: false });
/** The live courses, plus Geometry and Algebra 2 while in development. */
const checked = [...live, ...listCourses({ dev: true }).filter((c) => c.devOnly)];
/** Every course and its lessons, loaded once before the tests start. */
const loaded = new Map(
  await Promise.all(
    checked.map(async (c) => {
      const mod = await c.load();
      const lessons = await Promise.all(mod.config.units.map((u) => mod.lessons(u.id)));
      return [c.id, { mod, lessons: new Set(lessons.flatMap((m) => Object.keys(m))) }] as const;
    })
  )
);

describe("Links in the live courses", () => {
  const NONE: Record<string, string[]> = {
    prealgebra: ["U0.S1", "U1.S1"],
    algebra1: [],
    geometry: [],
    algebra2: [],
    "sat-math": ["U0.S1", "U7.S5"],
    "act-math": ["U0.S1", "U0.S4"]
  };

  it.each(checked)("$id: every skill has a working link to an earlier skill, except the listed ones", (entry) => {
    const { mod } = loaded.get(entry.id)!;
    const order = mod.config.units.flatMap((u) => u.skills.map((s) => s.id));
    const links = mod.earlierSkills ?? {};
    expect(Object.keys(links).filter((id) => !order.includes(id))).toEqual([]);
    expect(order.filter((id) => !links[id]?.length)).toEqual(NONE[entry.id]);
    for (const [id, list] of Object.entries(links)) {
      expect(list.length, id).toBeLessThanOrEqual(2);
      expect(earlierLinks(mod, live, id), `${id} has a dead link`).toHaveLength(list.length);
      for (const e of list) {
        const home = loaded.get(e.course ?? entry.id)!;
        const skill = home.mod.config.units.flatMap((u) => u.skills).find((s) => s.id === e.skill);
        expect(skill, `${id} -> ${e.skill}`).toBeDefined();
        if (e.course) {
          // Only ever back to a course that comes before this one.
          const allowedBack =
            e.course === "prealgebra"
              ? entry.id !== "prealgebra"
              : e.course === "algebra1" && (mod.config.subject === "test-prep" || entry.id === "algebra2" || entry.id === "geometry");
          expect(allowedBack, `${id} -> ${e.course}`).toBe(true);
          expect(e.title).toBe(skill!.title);
        } else expect(order.indexOf(e.skill), `${id} -> ${e.skill} is not earlier`).toBeLessThan(order.indexOf(id));
        expect(home.lessons.has(e.skill), `${e.skill} has no lesson`).toBe(true);
      }
    }
  });
});

// ------------------------------------------------------------------ the look back in Practice

let sync: CourseSync;
const passedU1: AttemptSummary = { id: "att_U1", assessmentId: "U1", form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: now() - 86_400_000 };
/** The fixture has one written lesson (M1.S2); it stands in for the other course and for the locked skill. */
const lessonFor = async (id: string) => {
  const lesson = (await mock.lessons("U1"))["M1.S2"]!;
  return { [id]: { ...lesson, id } };
};
const otherCourse = (load: () => Promise<CourseModule> = async () => mock): CourseEntry => ({ id: "other", title: "Other Course", category: "", subtitle: "", status: "live", load });

async function open(
  links: readonly EarlierSkill[] | null,
  opts: { url?: string; courses?: CourseEntry[]; attempts?: AttemptSummary[]; state?: SyncStateV2; skill?: string; lessons?: CourseModule["lessons"] } = {}
) {
  const skill = opts.skill ?? "M1.S2";
  const module: CourseModule = { ...mock, ...(opts.lessons ? { lessons: opts.lessons } : {}), ...(links ? { earlierSkills: { [skill]: links } } : {}) };
  history.replaceState(null, "", `/c/fixture-algebra/study${opts.url ?? `?tab=practice&skill=${skill}`}`);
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
  const validSkillIds = new Set(mock.config.units.flatMap((u) => u.skills.map((s) => s.id)));
  sync = new CourseSync({ courseId: mock.config.id, api, store, session, validSkillIds, firstUnitId: "U1", now, schedule: () => () => undefined });
  await sync.bootstrap();
  render(
    <ServicesProvider value={{ api, store, session, courses: opts.courses ?? [], site: DEFAULT_SITE, dev: false }}>
      <ToolsProvider desmosUrl={mock.config.desmosUrl} guides={mock.config.desmosGuides} referenceSheet={mock.tools?.referenceSheet} defaultAngle="deg">
        <StudyDesk module={module} sync={sync} mathLoader={noMathLive} now={now} origin="https://learning.test" />
      </ToolsProvider>
    </ServicesProvider>
  );
}

async function miss(times: number) {
  for (let i = 0; i < times; i++) {
    const runner = await screen.findByTestId("practice-runner");
    const el = runner.querySelector<HTMLElement>(".item[data-skill][data-seed]")!;
    const answer = Number(mock.engine.generate(el.dataset.skill!, Number(el.dataset.seed), { surface: "study" }).answer.canonical);
    const input = within(runner).getByTestId("answer-input");
    fireEvent.input(input, { target: { value: String(answer + 1) } });
    fireEvent.keyDown(input, { key: "Enter" });
    if (i < times - 1) fireEvent.click(within(runner).getByRole("button", { name: "Skip →" }));
  }
}
const offer = () => screen.getByTestId("look-back-offer");
const back = () => fireEvent.click(screen.getAllByRole("button", { name: /^← Back to/ })[0]!);

beforeEach(() => history.replaceState(null, "", "/c/fixture-algebra/study"));
afterEach(() => cleanup());

describe("Look back after three misses", () => {
  it("offers the earlier skill on the third miss, and Back returns to the same skill with its progress unchanged", async () => {
    await open([{ skill: "M1.S1" }], { lessons: () => lessonFor("M1.S1") });
    await miss(2);
    expect(screen.queryByTestId("look-back-offer")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Skip →" }));
    await miss(1);
    expect(within(offer()).getByRole("button", { name: "Review the M1.S2 lesson" })).toBeTruthy();
    const before = structuredClone(sync.state().skills["M1.S2"]);
    expect(before).toMatchObject({ reps: 3, correct: 0 });
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at M1\.S1: One-Step Equations/ }));
    const look = await screen.findByTestId("look-back");
    expect(look.dataset.saves).toBe("true");
    expect(location.search).toContain("look=M1.S1");
    await waitFor(() => expect(look.querySelector('[data-lesson="M1.S1"]')).toBeTruthy());
    back();
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S2"));
    expect(location.search).toBe("?tab=practice&skill=M1.S2");
    expect(sync.state().skills["M1.S2"]).toEqual(before);
    expect(sync.state().skills["M1.S2"]!.stage).toBeLessThan(2);
  });

  it("the second link still looks like a button inside the note", async () => {
    await open([{ skill: "M1.S1" }, { skill: "M2.S1" }]);
    await miss(3);
    const [first, second] = within(offer()).getAllByRole("button", { name: /M[12]\.S1/ });
    expect(first!.classList.contains("btn-primary")).toBe(true);
    expect(second!.matches(".alert-info .btn-secondary")).toBe(true);
    // The note and the plain secondary button share one tint, so the button needs its own background and outline there.
    const css = readFileSync("packages/core/app/styles/components.css", "utf8");
    const rule = /\.alert-info \.btn-secondary\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(rule).toContain("background: var(--bg-card)");
    expect(rule).toContain("border-color: var(--accent-indigo)");
  });

  it("finishing an open earlier lesson saves it and returns to the original skill", async () => {
    await open([{ skill: "M1.S1" }], { lessons: () => lessonFor("M1.S1") });
    await miss(3);
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Mark Lesson Complete & Return to M1.S2 practice" }));
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S2"));
    expect(sync.state().skills["M1.S1"]?.lessonDone).toBe(true);
    expect(sync.state().skills["M1.S2"]?.lessonDone ?? false).toBe(false);
  });

  it("a locked earlier skill can be read, saves nothing and stays locked", async () => {
    // U2 stays locked: no check has been passed.
    await open([{ skill: "M2.S1" }], { lessons: () => lessonFor("M2.S1") });
    await miss(3);
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at M2\.S1/ }));
    const look = await screen.findByTestId("look-back");
    expect(look.dataset.saves).toBe("false");
    expect(look.textContent).toContain("not saved");
    const finish = await screen.findByRole("button", { name: "Return to M1.S2 practice" });
    expect(screen.queryByRole("button", { name: /Mark Lesson Complete/ })).toBeNull();
    fireEvent.click(finish);
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S2"));
    expect(sync.state().skills["M2.S1"]).toBeUndefined();
    expect(sync.pendingEvents().some((e) => e.eventType === "Lesson")).toBe(false);
    expect(screen.getByTestId("unit-map").querySelector<HTMLElement>('details[data-unit="U2"]')!.dataset.locked).toBe("true");
  });

  it("shows a lesson from another course by name, saves nothing, and Back returns to practice", async () => {
    await open([{ course: "other", skill: "M1.S2", title: "Two-Step Equations" }], { courses: [otherCourse()] });
    await miss(3);
    const before = structuredClone(sync.state().skills);
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at Other Course M1\.S2: Two-Step Equations/ }));
    await waitFor(() => expect(screen.getByTestId("look-back").querySelector('[data-lesson="M1.S2"]')).toBeTruthy());
    expect(screen.getByTestId("look-back").dataset.saves).toBe("false");
    history.back();
    await waitFor(() => expect(screen.getByTestId("skill-badge").textContent).toContain("M1.S2"));
    expect(sync.state().skills).toEqual(before);
  });

  it("explains a lesson that will not load and offers this skill's own lesson", async () => {
    await open([{ course: "other", skill: "M1.S1", title: "One-Step Equations" }], { courses: [otherCourse(() => Promise.reject(new Error("offline")))] });
    await miss(3);
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at/ }));
    expect((await screen.findByRole("alert")).textContent).toContain("could not load");
    expect(screen.getByRole("button", { name: "← Back to M1.S2 practice" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Review the M1.S2 lesson" }));
    await waitFor(() => expect(location.search).toBe("?tab=lesson&skill=M1.S2"));
  });

  it("keeps the link to the skill's own lesson when it has no link, or only dead ones", async () => {
    for (const links of [null, [{ skill: "M9.S9" }, { skill: "M1.S2" }, { course: "gone", skill: "U1.S1", title: "Gone" }]]) {
      await open(links);
      await miss(3);
      expect(within(offer()).getAllByRole("button").map((b) => b.textContent!.trim())).toEqual(["Review the M1.S2 lesson"]);
      expect(offer().textContent).toContain("look back at the lesson");
      cleanup();
    }
  });

  it("reopens after a refresh, and ignores an address that is not one of the skill's links", async () => {
    const lessons = () => lessonFor("M1.S1");
    await open([{ skill: "M1.S1" }], { lessons, url: "?tab=practice&skill=M1.S2&from=M1.S2&look=M1.S1" });
    await screen.findByTestId("look-back");
    back();
    await waitFor(() => expect(location.search).toBe("?tab=practice&skill=M1.S2"));
    expect(screen.getByTestId("practice-runner")).toBeTruthy();
    cleanup();
    await open([{ skill: "M1.S1" }], { lessons, url: "?tab=practice&skill=M1.S2&from=M1.S2&look=M3.S1" });
    expect(await screen.findByTestId("practice-runner")).toBeTruthy();
    expect(screen.queryByTestId("look-back")).toBeNull();
  });

  it("returns to Recovery Reps when it was opened from them", async () => {
    const failed: AttemptSummary = { ...passedU1, id: "att_U1_0", pct: 0.5, passedGate: false };
    const cl = buildRecoveryChecklist({ courseId: mock.config.id, unitId: "U1", assessmentId: "U1", attemptId: failed.id, items: [{ s: "M1.S2", ok: false }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: now() });
    await open([{ skill: "M1.S1" }], { lessons: () => lessonFor("M1.S1"), state: { ...emptySyncStateV2(), recovery: { U1: cl } }, attempts: [failed], url: "?run=recovery&unit=U1" });
    await miss(3);
    fireEvent.click(within(offer()).getByRole("button", { name: /Look back at/ }));
    fireEvent.click((await screen.findAllByRole("button", { name: "← Back to Recovery Reps" }))[0]!);
    await waitFor(() => expect(screen.getByTestId("practice-runner").dataset.mode).toBe("recovery"));
    expect(sync.state().recovery["U1"]!.items[0]!.completedReps).toBe(0);
  });
});
