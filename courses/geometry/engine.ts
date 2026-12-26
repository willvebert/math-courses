/** Geometry `CourseEngine`: seeded questions, a fresh twin of any question, and the unit checks. */
import type { AssessmentConfig, CourseEngine, GeneratedAssessment, GeneratedAssessmentItem, GenerateOptions, ProblemObject, Surface } from "@vdm/contracts";
import { deriveSeed } from "@vdm/math-kernel";
import { finish, rngFor, type QuestionType } from "./generators/kit.ts";
import { S31, S32 } from "./generators/u3-angles.ts";
import { S33 } from "./generators/u3-proofs.ts";
import { S34, S35 } from "./generators/u3-points.ts";
import { SPOT_U3 } from "./generators/u3-mistake.ts";

/** Every question type, by skill. Tests read this to check each type on its own. */
export const TYPES: Readonly<Record<string, readonly QuestionType[]>> = { "U3.S1": S31, "U3.S2": S32, "U3.S3": S33, "U3.S4": S34, "U3.S5": S35 };
/** Spot-the-mistake questions, used by the unit checks. */
const SPECIAL: Readonly<Record<string, readonly QuestionType[]>> = { "U3.S1": [SPOT_U3] };

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  const all = TYPES[skillId];
  if (!all) throw new Error(`Unknown Geometry skillId: ${skillId}`);
  const rng = rngFor(skillId, seed, options.variant ?? "");
  const asked = options.variant ? [...all, ...(SPECIAL[skillId] ?? [])].find((t) => t.name === options.variant) : undefined;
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

interface Slot { skill: string; variant: string }
const slots = (skill: string, ...variants: string[]): Slot[] => variants.map((variant) => ({ skill, variant }));

/** Each slot names its question type, so every form has the same balance of levels. Unit 3: five Level 3 questions and one proof to build. */
export const ASSESSMENT_BLUEPRINTS: Readonly<Record<string, readonly Slot[]>> = {
  U3: [
    ...slots("U3.S1", "solve_x", "find_angle", "two_pairs"),
    ...slots("U3.S2", "which_reason", "x_parallel", "which_lines"),
    ...slots("U3.S3", "missing_reason", "error_line", "build_proof"),
    ...slots("U3.S4", "bisector_x", "which_given"),
    ...slots("U3.S5", "triangle_x", "exterior_angle", "zigzag"),
    ...slots("U3.S1", "spot_mistake")
  ]
};

function generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
  const normForm = String(form || "A").toUpperCase();
  const plan = ASSESSMENT_BLUEPRINTS[assessment.id];
  if (!plan) throw new Error(`Unknown Geometry assessment: ${assessment.id}`);
  const seen = new Set<string>();
  const items = plan.map((slot, i): GeneratedAssessmentItem => {
    let problem: ProblemObject | null = null;
    for (let retry = 0; retry < 100; retry++) {
      problem = generate(slot.skill, deriveSeed(seed, `GEO-${assessment.id}-${normForm}:item:${i}:${retry}`), { surface, variant: slot.variant });
      if (!seen.has(signature(problem))) break;
    }
    seen.add(signature(problem!));
    return { index: i + 1, problem: problem! };
  });
  return { assessmentId: assessment.id, form: normForm, seed, items };
}

export const engine: CourseEngine = { generate, generateTwin, generateAssessment };
