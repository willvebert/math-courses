/**
 * Enhanced ACT Math engine. Phase B wires generators skill by skill (see `generators/index.ts`); any assessment that
 * needs a skill that is not built yet fails loudly instead of returning a placeholder item. Unit gate forms, cumulative
 * tests, the 45-item mock builder and the static diagnostic form are all dispatched from `generateAssessment`.
 */
import type { AssessmentConfig, CourseEngine, CourseScorer, GeneratedAssessmentItem, ProblemObject, Surface } from "@vdm/contracts";
import { deriveSeed } from "@vdm/math-kernel";
import { ACT_SKILLS, ACT_UNITS } from "./curriculum.ts";
import { IMPLEMENTED_SKILLS, generateSkill } from "./generators/index.ts";
import { STRATEGY_SKILLS, buildCumulative, buildMock, distinctItem, rawToScale } from "./mocks.ts";
import { staticProbeOrder } from "./diagnostic.ts";
import { HARD } from "./generators/hard.ts";
import { isFigure } from "./generators/figures.ts";
import { isLong } from "./generators/long.ts";
import { metaOf } from "./generators/kit.ts";

export { IMPLEMENTED_SKILLS, generateSkill, verifyItem } from "./generators/index.ts";

/** Prompt signature used to avoid showing the same question twice in a row. */
const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`;

/** Same skill, fresh numbers: bounded search for a twin whose prompt differs from the original. */
function twin(p: ProblemObject): ProblemObject {
  const sig = signature(p);
  for (let i = 0; i < 100; i++) {
    const t = generateSkill(p.skillId, deriveSeed(p.skillId, p.seed, "twin", i), { surface: p.surface });
    if (signature(t) !== sig) return t;
  }
  return generateSkill(p.skillId, deriveSeed(p.skillId, p.seed, "twin", 100), { surface: p.surface });
}

const distinctFrom = distinctItem;

/** Placement asks whether a skill is known, so it never uses the level 6 and 7 templates, the long types or the types that need a figure. */
function probeItem(skill: string, base: number, surface: Surface, prev: string | null): ProblemObject {
  let p = distinctItem(skill, base, surface, prev);
  for (let i = 1; i <= 100 && (HARD[skill]?.variant === metaOf(p).variant || isLong(p.variant) || isFigure(p.variant)); i++) p = distinctItem(skill, deriveSeed(base, "probe", i), surface, prev);
  return p;
}

const UNIT_ORDER = ACT_UNITS.map((u) => u.id);

/** Prior-unit math skills used for the spiral tail on Unit 2+ gate forms. Strategy skills appear only on their own unit check. */
function spiralPool(unitId: string): string[] {
  const idx = UNIT_ORDER.indexOf(unitId);
  return ACT_SKILLS.filter((s) => UNIT_ORDER.indexOf(s.id.split(".")[0] as string) < idx && IMPLEMENTED_SKILLS.has(s.id) && !STRATEGY_SKILLS.has(s.id)).map((s) => s.id);
}

/** Gate-form plan: spread the base items over the unit's skills, core skills first, so a skill repeats only after all appear. */
function gatePlan(unitId: string, baseCount: number): string[] {
  const unit = ACT_UNITS.find((u) => u.id === unitId);
  if (!unit) throw new Error(`Unknown unit ${unitId}`);
  const order = [...unit.skills].sort((a, b) => Number(a.tier === "Watch" || a.tier === "Support") - Number(b.tier === "Watch" || b.tier === "Support"));
  return Array.from({ length: baseCount }, (_, i) => (order[i % order.length] as { id: string }).id);
}

export const engine: CourseEngine = {
  generate: (skillId, seed, options) => generateSkill(skillId, seed, options),
  generateTwin: twin,
  generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface) {
    const missing = assessment.skillIds.filter((id) => !IMPLEMENTED_SKILLS.has(id));
    if (missing.length > 0) throw new Error(`ACT assessment ${assessment.id} needs generators that are not implemented yet (${missing.length} skills).`);
    if (assessment.type === "mock-exam") return { assessmentId: assessment.id, form, seed, items: buildMock(assessment.id, form, seed, surface) };
    if (assessment.type === "checkin") return { assessmentId: assessment.id, form, seed, items: buildCumulative(assessment.id, form, seed, surface) };
    if (assessment.type === "diagnostic") {
      const order = staticProbeOrder();
      const items: GeneratedAssessmentItem[] = [];
      let prev: string | null = null;
      order.forEach((skill, i) => {
        const problem = probeItem(skill, deriveSeed(seed, form, assessment.id, i), surface, prev);
        prev = signature(problem);
        items.push({ index: i + 1, problem });
      });
      return { assessmentId: assessment.id, form, seed, items };
    }
    if (assessment.type !== "unit" || !assessment.unitId) throw new Error(`ACT assessment ${assessment.id} (${assessment.type}) is not supported.`);
    const base = assessment.itemCount - assessment.spiralTailCount;
    const plan = gatePlan(assessment.unitId, base);
    const items: GeneratedAssessmentItem[] = [];
    let prev: string | null = null;
    plan.forEach((skill, i) => {
      const problem = distinctFrom(skill, deriveSeed(seed, form, assessment.id, i), surface, prev);
      prev = signature(problem);
      items.push({ index: i + 1, problem });
    });
    const pool = spiralPool(assessment.unitId);
    for (let i = 0; i < assessment.spiralTailCount && pool.length > 0; i++) {
      const skill = pool[deriveSeed(seed, form, assessment.id, "spiral", i) % pool.length] as string;
      const problem = distinctFrom(skill, deriveSeed(seed, form, assessment.id, "spiral-item", i), surface, prev);
      prev = signature(problem);
      items.push({ index: items.length + 1, problem, spiral: true });
    }
    return { assessmentId: assessment.id, form, seed, items };
  }
};

const MOCKS: readonly string[] = ["MOCK1", "MOCK2", "MOCK3", "MOCK4", "MOCK5", "MOCK6"];

/** Linear mocks convert the raw score (scored items only; the exam machine already drops unscored items) with the average table. */
export const scorer: CourseScorer = {
  scaledScore(input) {
    return MOCKS.includes(input.assessmentId) ? rawToScale(input.correct) : null;
  }
};
