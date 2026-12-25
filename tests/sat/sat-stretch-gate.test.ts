/** SAT unit checks pass on core questions only, and Unit 9 swaps its capstone questions until Units 2, 5 and 7 are done. */
import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type CourseModule } from "@vdm/contracts";
import { gateScore } from "@vdm/math-kernel";
import * as actConfig from "../../courses/act-math/config.ts";
import * as actEngine from "../../courses/act-math/engine.ts";
import * as satConfig from "../../courses/sat-math/config.ts";
import * as satEngine from "../../courses/sat-math/engine.ts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { advanceSection, initialState, scoreExam, setAnswer, start, type ExamItem, type ExamSpec } from "../../packages/core/exam/machine.ts";
import { reviewScore, stretchScore } from "../../packages/core/exam/records.ts";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const NOW = Date.UTC(2026, 11, 24, 15);
const pick = (m: object, key: string) => Object.values(m).find((v) => !!v && typeof v === "object" && key in v);
const course = (c: object, e: object) => ({ config: pick(c, "assessments"), engine: pick(e, "generateAssessment") }) as CourseModule;
const sat = course(satConfig, satEngine);
const act = course(actConfig, actEngine);
const passed = (id: string): AttemptSummary => ({ id: `a_${id}`, assessmentId: id, form: "A", mode: "standard", pct: 0.95, passedGate: true, createdAt: NOW - 1000 });

function build(mod: CourseModule, id: string, done: string[], o: { mode?: "standard" | "challenge"; role?: "student" | "tutor"; form?: string } = {}): ExamSpec {
  const state = emptySyncStateV2();
  const boot = { ...emptyBootstrapCache(), recentAttempts: done.map(passed) };
  const assessment = mod.config.assessments.find((x) => x.id === id)!;
  return buildExam({ module: mod, assessment, mode: o.mode ?? "standard", form: o.form ?? "A", state, access: computeAccess(mod.config, o.role ?? "student", boot, state), now: NOW });
}
function sit(spec: ExamSpec, right: (i: ExamItem) => boolean) {
  let st = start(spec, initialState(spec), NOW);
  for (const it of spec.items) st = setAnswer(st, it.index, right(it) ? it.problem.answer.canonical : it.problem.choices ? it.problem.choices.find((c) => c.id !== it.problem.answer.canonical)!.id : "987654");
  st = advanceSection(spec, st, NOW + 1000);
  return scoreExam(spec, st);
}
const ALL = ["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8"];

describe("SAT stretch questions", () => {
  it.each([["U3", "U3.S7", 14], ["U4", "U4.S8", 14], ["U9", "U9.S4", 10]] as const)("%s: %s is asked twice and scored apart from the %i core questions", (unit, skill, core) => {
    const spec = build(sat, unit, ALL);
    expect(spec.items.filter((i) => i.stretch).map((i) => i.problem.skillId)).toEqual([skill, skill]);
    const missed = sit(spec, (i) => !i.stretch);
    expect(missed).toMatchObject({ score: core, total: core, passed: true });
    expect(stretchScore(missed)).toEqual({ score: 0, total: 2 });
    expect(reviewScore(missed)).toEqual({ score: 3, total: 3 });

    // Right stretch and review answers cannot rescue a student who misses three core questions.
    const weak = new Set(spec.items.filter((i) => !i.stretch && !i.spiral).slice(0, 3).map((i) => i.index));
    const failed = sit(spec, (i) => !weak.has(i.index));
    expect(failed).toMatchObject({ score: core - 3, total: core, passed: false });
    expect(gateScore(failed.items)).toMatchObject({ score: failed.score, total: failed.total });
  });

  it("the Test-Out follows the same rule, and practice tests still count these skills", () => {
    const to = build(sat, "U4", ["U1"], { mode: "challenge", form: "T" });
    expect(sit(to, (i) => !i.stretch)).toMatchObject({ score: 14, total: 14, passed: true });
    for (const id of ["MOD2H", "MOCK1"]) expect(build(sat, id, ALL).items.some((i) => i.stretch)).toBe(false);
  });

  it("no other course changes: every ACT unit question still counts", () => {
    for (const u of act.config.units) expect(build(act, u.gateAssessmentId ?? u.id, []).items.some((i) => i.stretch)).toBe(false);
  });
});

describe("Unit 9 swap", () => {
  const capstone = (s: ExamSpec) => s.items.filter((i) => i.problem.skillId === "U9.S4").length;

  it("replaces both capstone questions with review questions until Units 2, 5 and 7 are done", () => {
    for (const done of [["U0", "U1", "U8"], ALL.filter((u) => u !== "U2"), ALL.filter((u) => u !== "U5"), ALL.filter((u) => u !== "U7")]) for (const form of ["A", "A-2", "A-3"]) {
      const spec = build(sat, "U9", done, { form });
      expect(capstone(spec)).toBe(0);
      expect(spec.items).toHaveLength(15);
      expect(spec.items.map((i) => i.index)).toEqual(spec.items.map((_, k) => k));
      expect(spec.sections.flatMap((s) => s.items)).toHaveLength(15);
      expect(spec.items.filter((i) => i.spiral)).toHaveLength(5);
      expect(spec.items.filter((i) => i.spiral).every((i) => !i.problem.skillId.startsWith("U9."))).toBe(true);
      expect(sit(spec, (i) => !i.spiral)).toMatchObject({ score: 10, total: 10, passed: true });
    }
  });

  it("keeps them once those units are done, and always for a tutor", () => {
    expect(capstone(build(sat, "U9", ["U2", "U5", "U7", "U8"]))).toBe(2);
    expect(capstone(build(sat, "U9", [], { role: "tutor" }))).toBe(2);
  });
});
