/**
 * The 15 Desmos Hacks as 20 stages (SAT v2.0.5 `03` §1A). A stage is the unit of "seen" state: it becomes a
 * prerequisite micro-card (`teachesCards` / `requiresCards` on the skills) tracked as the concept
 * `sat.hack.<stage>`. The card bodies are skeletons here; their lesson content ships with the lessons phase.
 */
import { z } from "zod";

export const HACK_CONCEPT_PREFIX = "sat.hack.";

const SkillRef = z.string().regex(/^U\d\.S\d$/);

export const HackStageSchema = z.object({
  /** `h1`, `h3a` … lowercase; also the card id. */
  id: z.string().regex(/^h\d{1,2}[a-c]?$/),
  title: z.string().min(1),
  /** Skill whose lesson first teaches the stage. */
  firstTaughtIn: SkillRef,
  /** Skills that require the stage (the card is inserted before them when unseen). */
  alsoRequiredBy: z.array(SkillRef),
  /** Which `desmosGuides[]` panel documents the stage. */
  guideId: z.string().min(1),
  /** Hack Card length cap and cold check items (platform `features.prereqCards`). */
  maxMinutes: z.number().int().min(1).max(3).default(3),
  checkItems: z.number().int().min(1).max(4).default(2),
  /** `skeleton` until the card's lesson content is authored. */
  status: z.enum(["skeleton", "authored"]).default("skeleton")
});
export type HackStage = z.infer<typeof HackStageSchema>;

const ROWS = [
  { id: "h1", firstTaughtIn: "U0.S4", alsoRequiredBy: ["U1.S1", "U1.S6", "U3.S4", "U4.S1"] },
  { id: "h2", firstTaughtIn: "U0.S4", alsoRequiredBy: ["U2.S1", "U2.S2", "U4.S5"] },
  { id: "h3a", firstTaughtIn: "U0.S4", alsoRequiredBy: ["U5.S1"] },
  { id: "h3b", firstTaughtIn: "U3.S6", alsoRequiredBy: ["U5.S1", "U5.S2"] },
  { id: "h3c", firstTaughtIn: "U5.S1", alsoRequiredBy: ["U5.S2", "U5.S4"] },
  { id: "h4", firstTaughtIn: "U0.S4", alsoRequiredBy: ["U1.S5", "U2.S4", "U3.S1", "U3.S2", "U5.S2", "U5.S4"] },
  { id: "h5", firstTaughtIn: "U1.S2", alsoRequiredBy: ["U4.S6", "U5.S5", "U7.S3"] },
  { id: "h6", firstTaughtIn: "U1.S1", alsoRequiredBy: ["U3.S3", "U4.S1", "U6.S1", "U6.S3", "U7.S1"] },
  { id: "h7", firstTaughtIn: "U3.S2", alsoRequiredBy: ["U3.S3"] },
  { id: "h8", firstTaughtIn: "U2.S1", alsoRequiredBy: ["U2.S2", "U2.S5", "U4.S5", "U4.S6", "U5.S5"] },
  { id: "h9a", firstTaughtIn: "U0.S3", alsoRequiredBy: ["U3.S2"] },
  { id: "h9b", firstTaughtIn: "U1.S4", alsoRequiredBy: [] },
  { id: "h10a", firstTaughtIn: "U1.S4", alsoRequiredBy: ["U2.S3", "U4.S4", "U4.S5"] },
  { id: "h10b", firstTaughtIn: "U1.S1", alsoRequiredBy: ["U4.S1", "U5.S6"] },
  { id: "h11", firstTaughtIn: "U9.S1", alsoRequiredBy: [] },
  { id: "h12", firstTaughtIn: "U7.S1", alsoRequiredBy: ["U7.S2"] },
  { id: "h13", firstTaughtIn: "U6.S3", alsoRequiredBy: ["U6.S4"] },
  { id: "h14a", firstTaughtIn: "U8.S4", alsoRequiredBy: [] },
  { id: "h14b", firstTaughtIn: "U8.S5", alsoRequiredBy: [] },
  { id: "h15", firstTaughtIn: "U2.S5", alsoRequiredBy: ["U3.S5", "U3.S7", "U4.S3", "U4.S7", "U4.S8", "U7.S5"] },
] as const;

const TITLES: Record<string, string> = {
  h1: "Variable swap & one-variable intersection",
  h2: "Implicit systems & gray-dot reads",
  h3a: "Gear to Table",
  h3b: "Define a function & evaluate p(c)",
  h3c: "f(x1) table & composition",
  h4: "Curve overlap & hole guard",
  h5: "Auto-regression",
  h6: "Tilde solve & residual check",
  h7: "List identity",
  h8: "Bracket regression",
  h9a: "List testing of choices",
  h9b: "Slider point-lock",
  h10a: "Slider sweeps",
  h10b: "Domain braces",
  h11: "Implicit circle",
  h12: "List stats & repeat()",
  h13: "Percent sentences",
  h14a: "Cofunction probe",
  h14b: "DEG/RAD wrench check",
  h15: "Triage gate"
};
const GUIDE: Record<string, string> = {
  h1: "sat-desmos-core-solve", h2: "sat-desmos-core-solve", h3a: "sat-desmos-core-solve", h3b: "sat-desmos-core-solve",
  h3c: "sat-desmos-core-solve", h4: "sat-desmos-core-solve", h5: "sat-desmos-regressions", h6: "sat-desmos-regressions",
  h7: "sat-desmos-regressions", h8: "sat-desmos-regressions", h9a: "sat-desmos-regressions", h9b: "sat-desmos-sliders-constants",
  h10a: "sat-desmos-sliders-constants", h10b: "sat-desmos-shortcuts", h11: "sat-desmos-utilities-selector",
  h12: "sat-desmos-utilities-selector", h13: "sat-desmos-utilities-selector", h14a: "sat-desmos-utilities-selector",
  h14b: "sat-desmos-shortcuts", h15: "sat-desmos-utilities-selector"
};

export const HACK_STAGES: readonly HackStage[] = ROWS.map((r) =>
  HackStageSchema.parse({ id: r.id, title: TITLES[r.id], firstTaughtIn: r.firstTaughtIn, alsoRequiredBy: [...r.alsoRequiredBy], guideId: GUIDE[r.id] })
);

export const HACK_CARD_IDS: readonly string[] = HACK_STAGES.map((h) => h.id);
/** The capstone requires every stage. */
export const ALL_CARDS_SKILL = "U9.S4";

export function hackConceptId(stage: string): string {
  return HACK_CONCEPT_PREFIX + stage;
}

/** Stages a skill's lesson teaches (embeds as a Hack Card). */
export function teachesHacks(skillId: string): string[] {
  return HACK_STAGES.filter((h) => h.firstTaughtIn === skillId).map((h) => h.id);
}

/** Stages a skill needs seen first (`"all"` for the capstone). */
export function requiresHacks(skillId: string): string[] | "all" {
  if (skillId === ALL_CARDS_SKILL) return "all";
  return HACK_STAGES.filter((h) => h.alsoRequiredBy.includes(skillId)).map((h) => h.id);
}
