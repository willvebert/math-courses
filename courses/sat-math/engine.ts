/**
 * SAT Math engine: 56 skill generators (`generators/`), deterministic assessment assembly (`assemble.ts`) and the
 * adaptive routing/scoring hooks. The mocks and `DIAG` ship their routed pools as extra sections (`M2E`/`M2H`,
 * `S2E`/`S2H`); the exam machine serves exactly one of each pair.
 */
import type { AssessmentConfig, CourseEngine, CourseScorer, ModuleRouteInput, ProblemObject, Surface } from "@vdm/contracts";
import { deriveSeed, routeModule1, scoreAdaptiveSatEap, type SatScoredItem } from "@vdm/math-kernel";
import { assemble, signature } from "./assemble.ts";
import { SAT_SKILLS } from "./curriculum.ts";
import { HARD_PREFIX } from "./generators/hard.ts";
import { HARD_VARIANT, generateSkill, hardSeed, isStrategySkill, ownUnitSeed, plainSeed, testSeed } from "./generators/index.ts";

export { SATGridVal, gradeGrid, isGridCorrect } from "./sat-grid-val.ts";
export { IMPLEMENTED_SKILLS, generateSkill, verifyItem } from "./generators/index.ts";

/** Same skill, fresh numbers: bounded search for a twin whose prompt differs from the original. */
function twin(p: ProblemObject): ProblemObject {
  const sig = signature(p);
  if (p.variant?.startsWith(HARD_PREFIX)) {
    // A reserved hard question is retried with the same type and new numbers.
    for (let i = 0; i < 100; i++) {
      const t = generateSkill(p.skillId, hardSeed(deriveSeed(p.skillId, p.seed, "twin", i)), { surface: p.surface, variant: HARD_VARIANT });
      if (t.variant === p.variant && signature(t) !== sig) return t;
    }
  }
  // On the exam surface a retry keeps its kind: strategy stays strategy, math stays math.
  const keep = (s: number): number => (p.surface !== "exam" || !isStrategySkill(p.skillId) ? plainSeed(s) : p.seed === ownUnitSeed(p.seed) ? ownUnitSeed(s) : testSeed(s));
  for (let i = 0; i < 100; i++) {
    const t = generateSkill(p.skillId, keep(deriveSeed(p.skillId, p.seed, "twin", i)), { surface: p.surface });
    if (signature(t) !== sig) return t;
  }
  return generateSkill(p.skillId, keep(deriveSeed(p.skillId, p.seed, "twin", 100)), { surface: p.surface });
}

export const engine: CourseEngine = {
  generate: (skillId, seed, options) => generateSkill(skillId, seed, options),
  generateTwin: twin,
  generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface) {
    return { assessmentId: assessment.id, form, seed, items: assemble(assessment, form, seed, surface) };
  }
};

/** Fallback only: the mid-point of the skill's band range, for an outcome that does not carry its question's own level. */
const BAND_OF = new Map(SAT_SKILLS.map((s) => [s.id, Math.round((s.band[0] + s.band[1]) / 2)] as const));
const MCQ_OF = new Map(SAT_SKILLS.map((s) => [s.id, s.drill !== "sat_spr"] as const));

function scored(outcomes: ModuleRouteInput["outcomes"]): SatScoredItem[] {
  return outcomes.map((o) => ({ band: o.band ?? BAND_OF.get(o.skillId) ?? 4, mcq: o.mcq ?? MCQ_OF.get(o.skillId) ?? true, correct: o.ok }));
}

const MOCKS = ["MOCK1", "MOCK2", "FINAL"];

/** Module 1 routes to `M2E` / `M2H` at the EAP 510 cut; the diagnostic routes `S1` to `S2E` / `S2H` at 7 of 12. */
export const scorer: CourseScorer = {
  /** 2: each question counts at its own level. 1 (unmarked records): at its skill's middle level. */
  version: 2,
  earlierVersionNote: "Scored with an earlier method that usually read higher.",
  routeNextSection(input) {
    if (input.assessmentId === "DIAG" && input.completedSectionId === "S1") return input.correct >= 7 ? "S2H" : "S2E";
    if (!MOCKS.includes(input.assessmentId) || input.completedSectionId !== "M1") return null;
    return routeModule1(scored(input.outcomes)).route === "M2H" ? "M2H" : "M2E";
  },
  scaledScore(input) {
    if (!MOCKS.includes(input.assessmentId)) return null;
    const items = scored(input.outcomes);
    const half = Math.floor(items.length / 2);
    const m1 = items.slice(0, half);
    return scoreAdaptiveSatEap({ module1: m1, module2: items.slice(half), route: routeModule1(m1).route });
  }
};
