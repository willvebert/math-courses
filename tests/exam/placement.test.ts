/** Placement opens units by area: every row of the approved table, one question short of each cutoff, and earlier placements. */
import { describe, expect, it } from "vitest";
import { CourseConfigSchema, emptySyncStateV2, type CourseConfig, type SyncStateV2 } from "@vdm/contracts";
import { placementOpens } from "@vdm/math-kernel";
import { actCourse, satCourse } from "../fixtures/placement-courses.ts";
import { initialState, restoreState } from "../../packages/core/exam/machine.ts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { applyExamResult } from "../../packages/core/exam/outcome.ts";
import { MAX_TEST_RECORDS, keepNewest, type TestRecord } from "../../packages/core/exam/records.ts";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

type Course = typeof satCourse;
const NOW = Date.UTC(2026, 11, 24);
const SAT_START = ["U0", "U1", "U3", "U6", "U8"];
const ACT_START = ["U0", "U1", "U5"];
const boot = emptyBootstrapCache();
const open = (config: CourseConfig, state: SyncStateV2, b = boot) => computeAccess(config, "student", b, state).filter((a) => a.unlocked).map((a) => a.unitId);

/** Takes the real placement form with `right` correct answers per group of units and applies the result. */
function take(course: Course, served: string[], right: Record<string, number>, state = emptySyncStateV2()): SyncStateV2 {
  const { config } = course;
  const assessment = config.assessments.find((a) => a.id === "DIAG")!;
  const spec = buildExam({ module: course, assessment, mode: "diagnostic", form: "A", state, access: [], now: NOW });
  const left = { ...right };
  const asked = spec.items.filter((i) => served.length === 0 || served.includes(i.sectionId));
  const items = asked.map(({ problem: p }) => {
    const key = Object.keys(left).find((k) => k.split(" ").includes(p.skillId.split(".")[0]!)) ?? "";
    const ok = (left[key] ?? 0) > 0;
    if (ok) left[key]! -= 1;
    return { s: p.skillId, sd: p.seed, a: "x", ok, ms: 1000 };
  });
  expect(Object.values(left).every((n) => n === 0), "the form has enough questions in each area").toBe(true);
  const score = items.filter((i) => i.ok).length;
  const result = { items, indices: asked.map((i) => i.index), score, total: items.length, pct: score / items.length, passed: null, scaledScore: null, elapsedMs: 1, frq: {} };
  return applyExamResult({ module: course, spec, result: result as never, served, attemptId: "att_d", priorStandardAttempts: 0, now: NOW })(state).state;
}
const ALG = "U1 U2";
const ADV = "U3 U4 U5";
const DATA = "U6 U7";
const GEO = "U8 U9";
const HARD = ["S1", "S2H"];
const sat = (right: Record<string, number>, served = HARD) => open(satCourse.config, take(satCourse, served, right)).filter((u) => !SAT_START.includes(u));
const act = (right: Record<string, number>) => open(actCourse.config, take(actCourse, [], right)).filter((u) => !ACT_START.includes(u));

describe("SAT placement", () => {
  it.each([
    ["Algebra", ALG, 7, ["U2"]],
    ["Advanced Math", ADV, 7, ["U4", "U5"]],
    ["Data", DATA, 5, ["U7"]],
    ["Geometry", GEO, 5, ["U9"]]
  ])("%s opens its own units at the cutoff and nothing one question below it", (_name, area, cutoff, opens) => {
    expect(sat({ [area]: cutoff })).toEqual(opens);
    expect(sat({ [area]: cutoff - 1 })).toEqual([]);
  });

  it("opens nothing on the easier half, even with every answer right", () => {
    expect(sat({ [ALG]: 8, [ADV]: 8, [DATA]: 6, [GEO]: 6 }, ["S1", "S2E"])).toEqual([]);
  });

  it("a perfect harder path opens every unit; Maya's scores open Units 2 and 7 only", () => {
    expect(sat({ [ALG]: 8, [ADV]: 8, [DATA]: 6, [GEO]: 6 })).toEqual(["U2", "U4", "U5", "U7", "U9"]);
    expect(sat({ [ALG]: 7, [ADV]: 6, [DATA]: 5, [GEO]: 3 })).toEqual(["U2", "U7"]);
  });
});

describe("placement credit", () => {
  it.each([["SAT", satCourse, HARD, { [ALG]: 8, [ADV]: 8, [DATA]: 6, [GEO]: 6 }], ["ACT", actCourse, [], { U1: 8 }]] as const)("%s gives a head start, never Proficient, and nothing on a skill with a miss", (_n, course, served, right) => {
    const state = take(course as Course, [...served], right as Record<string, number>);
    const items = (Object.values(state.tests)[0] as unknown as TestRecord).items as Array<{ s: string; ok: boolean }>;
    for (const id of new Set(items.map((i) => i.s))) {
      const mine = items.filter((i) => i.s === id);
      if (mine.every((i) => i.ok)) expect(state.skills[id], id).toMatchObject({ stage: 1, streak: mine.length });
      else expect(state.skills[id], id).toBeUndefined();
    }
    expect(Object.keys(state.skills).length).toBeGreaterThan(0);
  });
});

describe("ACT placement", () => {
  it("Unit 1 opens Units 2 and 7 at 8 of 10", () => {
    expect(act({ U1: 8 })).toEqual(["U2", "U7"]);
    expect(act({ U1: 7 })).toEqual([]);
  });
  it("the unit list says placement opened the unit, and never that the check before it was passed", () => {
    const reasons = Object.fromEntries(computeAccess(actCourse.config, "student", boot, take(actCourse, [], { U1: 8 })).map((a) => [a.unitId, a.reason]));
    expect(reasons).toMatchObject({ U1: "entry-unit", U2: "placement-opened", U7: "placement-opened", U3: "prereqs-pending" });
  });
  it("Unit 2 opens Units 3 and 4 at 5 of 6, only with a strong Unit 1", () => {
    expect(act({ U1: 8, U2: 5 })).toEqual(["U2", "U3", "U4", "U7"]);
    expect(act({ U1: 8, U2: 4 })).toEqual(["U2", "U7"]);
    expect(act({ U1: 7, U2: 6 })).toEqual([]);
  });
  it("Unit 5 opens Unit 6 at 5 of 6", () => {
    expect(act({ U5: 5 })).toEqual(["U6"]);
    expect(act({ U5: 4 })).toEqual([]);
  });
  it("a perfect placement leaves Unit 8 closed until Units 3, 4, 5 and 7 are passed", () => {
    const state = take(actCourse, [], { U1: 10, U2: 6, U3: 6, U4: 2, U5: 6, U7: 2 });
    expect(open(actCourse.config, state)).toEqual(["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7"]);
    const pass = (id: string) => ({ id: `p_${id}`, assessmentId: id, form: "A", mode: "standard" as const, pct: 0.9, passedGate: true, createdAt: NOW });
    const passed = (ids: string[]) => open(actCourse.config, state, { ...boot, recentAttempts: ids.map(pass) });
    expect(passed(["U3", "U4", "U7"])).not.toContain("U8");
    expect(passed(["U3", "U4", "U5", "U7"])).toContain("U8");
  });
});

describe("units stay open", () => {
  const legacy = (config: CourseConfig, unit: string): SyncStateV2 => {
    const items = config.units.flatMap((u) => u.skills.map((s) => ({ s: s.id, sd: 1, a: "", ok: unit === "all" || u.id === unit, ms: 0 })));
    const record = { v: 2, id: "old", assessmentId: "DIAG", mode: "diagnostic", items, indices: [], seed: 1, served: ["S1", "S2E"], createdAt: 1 };
    return { ...emptySyncStateV2(), tests: { old: record as unknown as TestRecord } } as unknown as SyncStateV2;
  };
  it("a placement taken under the earlier rule keeps what it opened", () => {
    expect(open(satCourse.config, legacy(satCourse.config, "U1"))).toEqual(["U0", "U1", "U2", "U3", "U6", "U8"]);
    expect(open(actCourse.config, legacy(actCourse.config, "all"))).toContain("U8");
  });
  it("a later, weaker placement closes nothing", () => {
    const strong = take(satCourse, HARD, { [ALG]: 8 });
    const old = strong.tests.att_d as unknown as TestRecord;
    const again = { ...old, id: "later", createdAt: NOW + 1, placementOpens: [] };
    expect(open(satCourse.config, { ...strong, tests: { ...strong.tests, later: again } } as unknown as SyncStateV2)).toContain("U2");
  });
  it("saving many later tests never drops the placement", () => {
    let { tests } = take(satCourse, HARD, { [ALG]: 8 });
    const base = tests.att_d as unknown as TestRecord;
    for (let i = 1; i <= MAX_TEST_RECORDS + 5; i++) tests = keepNewest({ ...tests, [`u${i}`]: { ...base, id: `u${i}`, mode: "standard", placementOpens: undefined, createdAt: NOW + i } as never });
    expect(open(satCourse.config, { ...emptySyncStateV2(), tests })).toContain("U2");
    expect(Object.keys(tests)).toHaveLength(MAX_TEST_RECORDS + 1);
  });
});

describe("the rule itself", () => {
  const rule = { minItems: 5, areas: [{ id: "A", label: "A", units: ["U1"], opens: ["U2"] }] };
  const items = (right: number, n: number) => Array.from({ length: n }, (_, i) => ({ unitId: "U1", ok: i < right }));
  it("needs at least five questions", () => {
    expect(placementOpens({ rule, unlockPct: 0.8, served: [], items: items(4, 4) })).toEqual([]);
    expect(placementOpens({ rule, unlockPct: 0.8, served: [], items: items(4, 5) })).toEqual(["U2"]);
  });
  it("a tutor's lock still wins", () => {
    const state = take(satCourse, HARD, { [ALG]: 8 });
    expect(open(satCourse.config, state, { ...boot, unitOverrides: [{ unitId: "U2", state: "locked" }] as never })).not.toContain("U2");
  });
  it("the course check rejects an adaptive placement with no harder section, unknown units and sections", () => {
    const bad = (change: (p: NonNullable<NonNullable<CourseConfig["diagnostic"]>["placement"]>) => void) => {
      const c = structuredClone(satCourse.config);
      change(c.diagnostic!.placement!);
      const r = CourseConfigSchema.safeParse(c);
      return r.success ? "" : r.error.issues.map((i) => i.message).join();
    };
    expect(bad(() => undefined)).toBe("");
    expect(bad((p) => delete p.requiresSection)).toMatch(/requiresSection/);
    expect(bad((p) => (p.requiresSection = "S9"))).toMatch(/Unknown section S9/);
    expect(bad((p) => (p.areas[0]!.opens = ["U99"]))).toMatch(/Unknown unit U99/);
    expect(bad((p) => (p.areas[0]!.requiresArea = "GEO"))).toMatch(/must be listed before/);
  });
});

describe("a half-finished placement", () => {
  it("resumes on the same form, and starts over when the form has grown", () => {
    const assessment = satCourse.config.assessments.find((a) => a.id === "DIAG")!;
    const spec = buildExam({ module: satCourse, assessment, mode: "diagnostic", form: "A", state: emptySyncStateV2(), access: [], now: NOW });
    const saved = { ...initialState(spec), phase: "active", served: ["S1"], answers: { 0: "4" } };
    expect(restoreState(spec, saved)?.answers).toEqual({ 0: "4" });
    const { formSize: _size, ...before } = saved;
    expect(restoreState(spec, before)).toBeNull();
  });
});
