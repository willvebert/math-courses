/**
 * Every kind of level 6–7 question the SAT course can ask, in one list, so a test can plan exact types: the reserved
 * hard types plus the types that ordinary skills reach at the top of their range.
 */
import { SAT_SKILLS } from "./curriculum.ts";
import { HARD, HARD_PREFIX } from "./generators/hard.ts";

export interface TopType {
  skillId: string;
  /** The question's `variant`; reserved hard types carry `HARD_PREFIX`. */
  variant: string;
  level: 6 | 7;
  domain: string;
  spr: boolean;
  /** From a skill the spec names as hard to shortcut with a calculator. */
  resistant: boolean;
}

/** `01` §5A: the calculator-resistant skills of the hard module. */
export const RESISTANT_SKILLS: ReadonlySet<string> = new Set(["U3.S7", "U4.S3", "U4.S8", "U7.S2", "U9.S3"]);
/** Its math questions are all geometry; only the Gauntlet uses them. */
const TRIAGE_SKILL = "U9.S4";

/** Skill, variant, level. A test checks this list against the generators. */
export const OWN_TOP: ReadonlyArray<readonly [string, string, 6 | 7]> = [
  ["U2.S3", "nosol", 6],
  ["U3.S7", "lost", 6],
  ["U3.S7", "division", 6],
  ["U4.S4", "none", 6],
  ["U4.S4", "onea", 6],
  ["U4.S5", "tangent", 6],
  ["U4.S8", "structure", 6],
  ["U4.S8", "intcount", 7],
  ["U4.S8", "factorpairs", 7],
  ["U5.S5", "table", 6],
  ["U6.S4", "revenue", 6],
  ["U6.S4", "greater", 6],
  ["U8.S2", "altitude", 6],
  ["U9.S1", "general", 6],
  [TRIAGE_SKILL, "math-similar", 6],
  [TRIAGE_SKILL, "math-solid", 6],
  [TRIAGE_SKILL, "math-triangle", 6],
  [TRIAGE_SKILL, "math-circle", 6],
  [TRIAGE_SKILL, "math-tangent", 6]
];

const ROW = new Map(SAT_SKILLS.map((s) => [s.id, s] as const));
export const TOP_TYPES: readonly TopType[] = [...HARD.map((h) => [h.skillId, `${HARD_PREFIX}${h.id}`, h.level] as const), ...OWN_TOP].map(([skillId, variant, level]) => {
  const row = ROW.get(skillId)!;
  return { skillId, variant, level, domain: skillId === TRIAGE_SKILL ? "GEO" : row.domain, spr: row.drill === "sat_spr", resistant: RESISTANT_SKILLS.has(skillId) };
});
/** The mocks and the final leave the triage skill out. */
export const MOCK_TOP_TYPES: readonly TopType[] = TOP_TYPES.filter((t) => t.skillId !== TRIAGE_SKILL);
export const typeKey = (t: Pick<TopType, "skillId" | "variant">): string => `${t.skillId} ${t.variant}`;
