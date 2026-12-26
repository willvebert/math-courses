/** Algebra 2 `CourseEngine`: seeded questions, fresh twins, and unit checks. */
import type {
  AssessmentConfig,
  CourseEngine,
  GeneratedAssessment,
  GeneratedAssessmentItem,
  GenerateOptions,
  ProblemObject,
  Surface
} from "@vdm/contracts";
import { deriveSeed } from "@vdm/math-kernel";
import { finish, rngFor, type QuestionType } from "./generators/kit.ts";
import { S51 } from "./generators/u5-s1.ts";
import { S52 } from "./generators/u5-s2.ts";
import { S53 } from "./generators/u5-s3.ts";
import { S54 } from "./generators/u5-s4.ts";
import { S55, SPOT_U5 } from "./generators/u5-s5.ts";
import { S56 } from "./generators/u5-s6.ts";

/** Every regular question type, by skill. Tests inspect each type directly. */
export const TYPES: Readonly<Record<string, readonly QuestionType[]>> = {
  "U5.S1": S51,
  "U5.S2": S52,
  "U5.S3": S53,
  "U5.S4": S54,
  "U5.S5": S55,
  "U5.S6": S56
};

/** Special unit-check-only question types (spot the mistake). */
export const SPECIAL: Readonly<Record<string, readonly QuestionType[]>> = {
  "U5.S5": [SPOT_U5]
};

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  const all = TYPES[skillId];
  if (!all) throw new Error(`Unknown Algebra 2 skillId: ${skillId}`);
  const rng = rngFor(skillId, seed, options.variant ?? "");
  const asked = options.variant
    ? [...all, ...(SPECIAL[skillId] ?? [])].find((t) => t.name === options.variant)
    : undefined;
  const list = options.surface === "drill" ? all.filter((t) => t.drill) : all;
  const type = asked ?? rng.pick(list.flatMap((t) => Array.from({ length: t.weight }, () => t)));
  return finish(skillId, type, seed, options.surface, rng, type.make(rng));
}

const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}`;

function generateTwin(problem: ProblemObject): ProblemObject {
  const opts = { surface: problem.surface, ...(problem.variant ? { variant: problem.variant } : {}) };
  for (let attempt = 1; attempt <= 50; attempt++) {
    const twin = generate(problem.skillId, deriveSeed(problem.seed, `twin:${attempt}`), opts);
    if (signature(twin) !== signature(problem)) return twin;
  }
  return generate(problem.skillId, deriveSeed(problem.seed, "twin:fallback"), opts);
}

interface Slot {
  skill: string;
  variant: string;
}
const slots = (skill: string, ...variants: string[]): Slot[] => variants.map((variant) => ({ skill, variant }));

/**
 * Unit Check U5 blueprint (`02` §5): 15 questions total —
 * 5.1 (2), 5.2 (2), 5.3 (3), 5.4 (2), 5.5 (3), 5.6 (2), plus 1 "spot the mistake" from 5.5.
 * Includes 5 Level 3 questions (exceeding the minimum of 3) and zero strategy items.
 */
export const ASSESSMENT_BLUEPRINTS: Readonly<Record<string, readonly Slot[]>> = {
  U5: [
    ...slots("U5.S1", "excluded_values", "simplify_opposite"),
    ...slots("U5.S2", "divide_rational", "rectangle_length"),
    ...slots("U5.S3", "unlike_denom_add", "subtract_factored_lcd", "complex_fraction"),
    ...slots("U5.S4", "hole_coordinates", "match_graph_choice"),
    ...slots("U5.S5", "proportion_eq", "lcd_quadratic_eq", "rational_inequality"),
    ...slots("U5.S6", "work_rate", "average_cost"),
    ...slots("U5.S5", "spot_mistake")
  ]
};

function generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
  const normForm = String(form || "A").toUpperCase();
  const plan = ASSESSMENT_BLUEPRINTS[assessment.id];
  if (!plan) throw new Error(`Unknown Algebra 2 assessment: ${assessment.id}`);
  const seen = new Set<string>();
  const items = plan.map((slot, i): GeneratedAssessmentItem => {
    let problem: ProblemObject | null = null;
    for (let retry = 0; retry < 100; retry++) {
      problem = generate(slot.skill, deriveSeed(seed, `A2-${assessment.id}-${normForm}:item:${i}:${retry}`), {
        surface,
        variant: slot.variant
      });
      if (!seen.has(signature(problem))) break;
    }
    seen.add(signature(problem!));
    return { index: i + 1, problem: problem! };
  });
  return { assessmentId: assessment.id, form: normForm, seed, items };
}

export const engine: CourseEngine = { generate, generateTwin, generateAssessment };
