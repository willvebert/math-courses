/** Registry of implemented SAT skill generators (Units 0–3 in S1b; Units 4–9 follow in S2). */
import type { GenerateOptions, ProblemObject, Surface } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { finish, type Draft, type SkillGen } from "./kit.ts";
import { u0s1, u0s2, u0s3, u0s4, u0s5 } from "./u0.ts";
import { u1s1, u1s2, u1s3, u1s4, u1s5, u1s6 } from "./u1.ts";
import { u2s1, u2s2, u2s3, u2s4, u2s5 } from "./u2.ts";
import { u4s1, u4s2, u4s3, u4s4, u4s5, u4s6, u4s7, u4s8 } from "./u4.ts";
import { u5s1, u5s2, u5s3, u5s4, u5s5, u5s6 } from "./u5.ts";
import { u6s1, u6s2, u6s3, u6s4, u6s5 } from "./u6.ts";
import { u7s1, u7s2, u7s3, u7s4, u7s5 } from "./u7.ts";
import { u8s1, u8s2, u8s3, u8s4, u8s5 } from "./u8.ts";
import { u9s1, u9s2, u9s3, u9s4, u9s4Strategy } from "./u9.ts";
import { u9s4Full } from "./capstone.ts";
import { FIGURES, FIGURE_SHARE } from "./figures.ts";
import { GRAPH_GENERATORS, GRAPH_PREFIX, GRAPH_SHARE } from "./graphs.ts";
import { HARD_PREFIX, HARD_SKILLS, hardGen } from "./hard.ts";
import { u2s5Math, u4s7Math, u9s4Math } from "./test-math.ts";
import { u3s1, u3s2, u3s3, u3s4, u3s5, u3s6, u3s7 } from "./u3.ts";

export const GENERATORS: Readonly<Record<string, SkillGen>> = {
  "U0.S1": u0s1,
  "U0.S2": u0s2,
  "U0.S3": u0s3,
  "U0.S4": u0s4,
  "U0.S5": u0s5,
  "U1.S1": u1s1,
  "U1.S2": u1s2,
  "U1.S3": u1s3,
  "U1.S4": u1s4,
  "U1.S5": u1s5,
  "U1.S6": u1s6,
  "U2.S1": u2s1,
  "U2.S2": u2s2,
  "U2.S3": u2s3,
  "U2.S4": u2s4,
  "U2.S5": u2s5,
  "U3.S1": u3s1,
  "U3.S2": u3s2,
  "U3.S3": u3s3,
  "U3.S4": u3s4,
  "U3.S5": u3s5,
  "U3.S6": u3s6,
  "U3.S7": u3s7,
  "U4.S1": u4s1,
  "U4.S2": u4s2,
  "U4.S3": u4s3,
  "U4.S4": u4s4,
  "U4.S5": u4s5,
  "U4.S6": u4s6,
  "U4.S7": u4s7,
  "U4.S8": u4s8,
  "U5.S1": u5s1,
  "U5.S2": u5s2,
  "U5.S3": u5s3,
  "U5.S4": u5s4,
  "U5.S5": u5s5,
  "U5.S6": u5s6,
  "U6.S1": u6s1,
  "U6.S2": u6s2,
  "U6.S3": u6s3,
  "U6.S4": u6s4,
  "U6.S5": u6s5,
  "U7.S1": u7s1,
  "U7.S2": u7s2,
  "U7.S3": u7s3,
  "U7.S4": u7s4,
  "U7.S5": u7s5,
  "U8.S1": u8s1,
  "U8.S2": u8s2,
  "U8.S3": u8s3,
  "U8.S4": u8s4,
  "U8.S5": u8s5,
  "U9.S1": u9s1,
  "U9.S2": u9s2,
  "U9.S3": u9s3,
  "U9.S4": u9s4
};

export const IMPLEMENTED_SKILLS: ReadonlySet<string> = new Set(Object.keys(GENERATORS));

/**
 * Test-taking questions ("Which approach is fastest?", pacing, calculator mode) teach; they never count on a test
 * outside the skill's own unit check. On the exam surface these skills therefore ask for math, unless the seed carries
 * the own-unit mark. The mark lives in the seed because post-test review rebuilds a question from skill + seed alone.
 */
const MATH_ON_TESTS: Readonly<Record<string, SkillGen>> = { "U2.S5": u2s5Math, "U4.S7": u4s7Math, "U9.S4": u9s4Math };
/** Pacing has no math answer; carry-over slots that draw it get a target-quantity question instead. */
const PACING_SKILL = "U0.S1";
const PACING_STAND_IN = "U0.S3";
const MODE_SKILL = "U8.S5";
export const isStrategySkill = (skillId: string): boolean => skillId in MATH_ON_TESTS || skillId === PACING_SKILL || skillId === MODE_SKILL;

const MARK_MOD = 1024;
const MARK = 7;
const isOwnUnitSeed = (seed: number): boolean => seed % MARK_MOD === MARK;
/** Seed for a strategy skill on its own unit check (keeps the strategy question). */
export const ownUnitSeed = (seed: number): number => seed - (seed % MARK_MOD) + MARK;
/** Seed for any other test (never the strategy question, never a reserved hard question). */
export const testSeed = (seed: number): number => (isOwnUnitSeed(seed) || isFullSeed(seed) ? seed + 1 : plainSeed(seed));

/** The Unit 9 check asks one full capstone problem. Its mark is as rare as the hard mark, for the same reason. */
export const CAPSTONE_SKILL = "U9.S4";
const FULL_MARK = 13;
export const isFullSeed = (seed: number): boolean => seed % 65536 === FULL_MARK;
export const fullSeed = (seed: number): number => seed - (seed % 65536) + FULL_MARK;
/** `GenerateOptions.variant` values that ask for one kind of capstone question on a surface other than `exam`. */
export const FULL_VARIANT = "full";
export const STRATEGY_VARIANT = "strategy";
/** The capstone generator for an own-unit question, or `undefined` for practice and every other test. */
function capstoneGen(seed: number, options: GenerateOptions): SkillGen | undefined {
  const exam = options.surface === "exam";
  if (options.variant === FULL_VARIANT || (exam && isFullSeed(seed))) return u9s4Full;
  return options.variant === STRATEGY_VARIANT || (exam && isOwnUnitSeed(seed)) ? u9s4Strategy : undefined;
}

/** Reserved level 6–7 places in the hard module carry their own, much rarer seed mark, for the same reason. */
const HARD_MOD = 65536;
const HARD_MARK = 11;
export const isHardSeed = (seed: number): boolean => seed % HARD_MOD === HARD_MARK;
export const hardSeed = (seed: number): number => seed - (seed % HARD_MOD) + HARD_MARK;
/** Any seed that must not turn into a reserved hard question. */
export const plainSeed = (seed: number): number => (isHardSeed(seed) ? seed + 1 : seed);
/** `GenerateOptions.variant` that asks for the hard question on a surface other than `exam`. */
export const HARD_VARIANT = "hard";
const HARD_GENERATORS: Readonly<Record<string, SkillGen>> = Object.fromEntries([...HARD_SKILLS].map((id) => [id, hardGen(id)]));
/** `GenerateOptions.variant` that asks for the test version on a surface other than `exam`. */
export const TEST_VARIANT = "test";

/** Calculator-mode questions are redrawn on tests (bounded; the fallback is a plain conversion). */
const withoutMode = (gen: SkillGen): SkillGen => ({
  make(rng, surface) {
    for (let i = 0; i < 100; i++) {
      const d = gen.make(rng, surface);
      if (d.variant !== "mode") return d;
    }
    throw new Error("No math draw in 100 tries");
  },
  verify: gen.verify
});

/** A yes or no that depends only on the skill and seed and leaves the question's own random numbers alone. */
const chance = (label: string, skillId: string, seed: number, share: number): boolean => createRng(deriveSeed(label, skillId, seed)).next() < share;
/** Adds the figure for the question's type on a share of seeds. A question that already has a figure keeps it. */
function withFigure(d: Draft, skillId: string, seed: number): Draft {
  const draw = FIGURES[`${skillId} ${d.variant}`];
  return draw && !d.visual && chance("sat-figure", skillId, seed, FIGURE_SHARE) ? { ...d, visual: draw(d.params) } : d;
}

/** Deterministic item for `(skill, seed, surface)`. `sprint` and `print` share the study/exam item shape. */
export function generateSkill(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  const surface: Surface = options.surface;
  const hard = isHardSeed(seed) && (surface === "exam" || options.variant === HARD_VARIANT) ? HARD_GENERATORS[skillId] : undefined;
  const onTest = isStrategySkill(skillId) && (options.variant === TEST_VARIANT || (surface === "exam" && !isOwnUnitSeed(seed)));
  if (onTest && skillId === PACING_SKILL) return generateSkill(PACING_STAND_IN, seed, options);
  const base = GENERATORS[skillId];
  if (!base) throw new Error(`SAT generator for ${skillId} is not implemented yet.`);
  const capstone = skillId === CAPSTONE_SKILL ? capstoneGen(seed, options) : undefined;
  // The phone drill stays short: no graph types and no figures.
  const drill = surface === "drill";
  const graph = !hard && !drill && chance("sat-graph", skillId, seed, GRAPH_SHARE) ? GRAPH_GENERATORS[skillId] : undefined;
  const gen = capstone ?? graph ?? (hard ? hard : !onTest ? base : (MATH_ON_TESTS[skillId] ?? withoutMode(base)));
  const rng = createRng(deriveSeed("sat", skillId, seed));
  try {
    const d = gen.make(rng, surface);
    return finish(skillId, seed, surface, rng, drill ? d : withFigure(d, skillId, seed));
  } catch (e) {
    throw new Error(`${skillId} seed ${seed}: ${(e as Error).message}`);
  }
}

/** Independent answer check for a generated item. */
export function verifyItem(p: ProblemObject): boolean {
  const gen = p.variant?.startsWith(GRAPH_PREFIX) ? GRAPH_GENERATORS[p.skillId] : p.variant?.startsWith(HARD_PREFIX) ? HARD_GENERATORS[p.skillId] : p.variant?.startsWith("math-") && p.skillId !== CAPSTONE_SKILL ? MATH_ON_TESTS[p.skillId] : GENERATORS[p.skillId];
  return gen ? gen.verify(p) : false;
}
