import { z } from "zod";
import { ConceptIdSchema, SeedSchema, SkillIdSchema, SurfaceSchema, ToolSchema, UnitIdSchema } from "./common.ts";
import { ProofSchema } from "./proof.ts";
import { VisualSpecSchema } from "./visual.ts";

export const AnswerTypeSchema = z.enum([
  "integer",
  "decimal",
  "fraction",
  "expression",
  "equation",
  "linear_eq_2var",
  "inequality",
  "interval",
  "ordered_pair",
  "list",
  "radical",
  "choice",
  "multi_select",
  "sat_spr",
  "text",
  "proof"
]);
export type AnswerType = z.infer<typeof AnswerTypeSchema>;

export const ItemTypeSchema = z.enum(["free_response", "choice", "multi_select", "shared_stimulus", "typed_frq", "step_check", "sat_spr", "proof_builder"]);
export type ItemType = z.infer<typeof ItemTypeSchema>;

export const ChoiceSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  /** Pure math only. Prose or mixed choices set `latex: null` and put inline `$...$` in `label`. */
  latex: z.string().nullable(),
  isCorrect: z.boolean(),
  misconceptionTag: z.string().nullable().default(null),
  feedback: z.string().default("")
});
export type Choice = z.infer<typeof ChoiceSchema>;

export const MultiSelectOptionSchema = z.union([
  z.string().min(1),
  z.object({ value: z.string().min(1), label: z.string().min(1), latex: z.string().optional() })
]);

export const MisconceptionSchema = z.object({
  tag: z.string().min(1),
  match: z.string(),
  feedback: z.string().min(1)
});

export const SolutionStepSchema = z.object({
  latex: z.string().optional(),
  annotation: z.string().min(1)
});

/**
 * Faded worked examples (§4E): rep 1 shows steps 1–2 and asks for the last step, rep 2 shows step 1,
 * rep 3 is a full blank solve. `shownStepCounts[i]` is how many leading `steps` are revealed on rep i+1.
 */
export const FadedStepsSchema = z.object({
  steps: z.array(SolutionStepSchema).min(2),
  shownStepCounts: z.array(z.number().int().min(0)).min(1).max(3)
}).superRefine((f, ctx) => {
  for (const [i, n] of f.shownStepCounts.entries()) {
    if (n >= f.steps.length) ctx.addIssue({ code: "custom", path: ["shownStepCounts", i], message: "Must leave at least one step blank" });
    if (i > 0 && n > (f.shownStepCounts[i - 1] ?? 0)) {
      ctx.addIssue({ code: "custom", path: ["shownStepCounts", i], message: "Faded steps must never reveal more on a later rep" });
    }
  }
});
export type FadedSteps = z.infer<typeof FadedStepsSchema>;

/** 5-step word-problem deconstruction: Strip & Target → Tag Roles → Variable + Anchor → Translate → Solve + Sanity. */
export const WordScaffoldSchema = z.object({
  targetPrompt: z.string().min(1),
  targetQuantity: z.string().min(1),
  targetUnits: z.string().default(""),
  noisePhrases: z.array(z.string()).default([]),
  cluePhrases: z.array(z.object({ text: z.string().min(1), role: z.string().min(1), mathPiece: z.string().default("") })).min(1),
  varPrompt: z.string().min(1),
  varOptions: z.array(z.object({ label: z.string().min(1), correct: z.boolean() })).min(2),
  concreteCheck: z.object({ prompt: z.string().min(1), answer: z.string().min(1) }),
  translationSteps: z.array(z.object({ english: z.string().min(1), mathLatex: z.string().min(1) })).min(1),
  modelCanonical: z.string().min(1),
  modelLatex: z.string().min(1),
  unitLabel: z.string().default(""),
  sanityQuestion: z.string().min(1),
  sanityAnswer: z.string().min(1),
  unitTrapCheck: z.string().default("")
});
export type WordScaffold = z.infer<typeof WordScaffoldSchema>;

export const StimulusSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["passage", "data", "figure"]),
  title: z.string().default(""),
  /** Rich text (KaTeX `$...$`, `*italic*`) rendered via `parseRichText`; never raw HTML. */
  body: z.string(),
  visual: VisualSpecSchema.nullable().default(null),
  lineNumbers: z.boolean().default(false)
});
export type Stimulus = z.infer<typeof StimulusSchema>;

export const AnswerSchema = z.object({
  type: AnswerTypeSchema,
  canonical: z.string(),
  latex: z.string().optional(),
  variables: z.array(z.string()).optional(),
  meta: z.record(z.string(), z.unknown()).optional()
});

export const ProblemObjectSchema = z
  .object({
    id: z.string().min(1),
    skillId: SkillIdSchema,
    conceptId: ConceptIdSchema,
    unit: UnitIdSchema,
    seed: SeedSchema,
    surface: SurfaceSchema,
    itemType: ItemTypeSchema,
    answerType: AnswerTypeSchema,
    variant: z.string().nullable().default(null),
    band: z.number().int().min(1).max(7).optional(),
    allowedTools: z.array(ToolSchema),
    stimulus: StimulusSchema.nullable().default(null),
    promptText: z.string(),
    promptLatex: z.string().nullable().default(null),
    visual: VisualSpecSchema.nullable().default(null),
    answer: AnswerSchema,
    tolerance: z.number().nonnegative().nullable().default(null),
    hints: z.array(z.string()).default([]),
    steps: z.array(SolutionStepSchema).default([]),
    fadedSteps: FadedStepsSchema.nullable().default(null),
    misconceptions: z.array(MisconceptionSchema).default([]),
    choices: z.array(ChoiceSchema).nullable().default(null),
    multiSelectOptions: z.array(MultiSelectOptionSchema).nullable().default(null),
    wordScaffold: WordScaffoldSchema.nullable().default(null),
    /** Only on `proof_builder` items. Optional, so every other question is stored exactly as before. */
    proof: ProofSchema.optional(),
    refresherId: z.string().nullable().default(null)
  })
  .superRefine((p, ctx) => {
    // Mode-driven no-calculator rule: Drill never allows tools on any device.
    if (p.surface === "drill" && p.allowedTools.length > 0) {
      ctx.addIssue({ code: "custom", path: ["allowedTools"], message: "Drill surface must have allowedTools: []" });
    }
    if (p.choices) {
      if (p.choices.length < 2) ctx.addIssue({ code: "custom", path: ["choices"], message: "Need at least 2 choices" });
      const correct = p.choices.filter((c) => c.isCorrect).length;
      if (correct !== 1) ctx.addIssue({ code: "custom", path: ["choices"], message: `Exactly one correct choice required (got ${correct})` });
      const labels = new Set<string>();
      for (const [i, c] of p.choices.entries()) {
        const key = (c.latex ?? c.label).replace(/\s+/g, "").toLowerCase();
        if (labels.has(key)) ctx.addIssue({ code: "custom", path: ["choices", i], message: "Duplicate choice" });
        labels.add(key);
      }
    }
    if (p.itemType === "choice" && !p.choices) {
      ctx.addIssue({ code: "custom", path: ["choices"], message: "Choice items need choices" });
    }
    if (p.itemType === "multi_select" && !(p.multiSelectOptions && p.multiSelectOptions.length >= 2)) {
      ctx.addIssue({ code: "custom", path: ["multiSelectOptions"], message: "multi_select items need >= 2 options" });
    }
    if ((p.itemType === "proof_builder") !== !!p.proof || (p.itemType === "proof_builder") !== (p.answerType === "proof")) {
      ctx.addIssue({ code: "custom", path: ["proof"], message: "proof_builder items, and only those, need `proof` and the answer type \"proof\"" });
    }
    if (p.proof && p.surface === "drill") ctx.addIssue({ code: "custom", path: ["surface"], message: "Proofs are never built on Drill; use a choice question" });
  });
export type ProblemObject = z.infer<typeof ProblemObjectSchema>;

export const GradeStatusSchema = z.enum(["correct", "needs_format", "incorrect", "invalid"]);
export type GradeStatus = z.infer<typeof GradeStatusSchema>;

/** `invalid` and `needs_format` never penalize streaks, accuracy or FSRS state. */
export const GradeResultSchema = z.object({
  status: GradeStatusSchema,
  nudgeCode: z.string().nullable().default(null),
  feedback: z.string().default(""),
  misconceptionTag: z.string().nullable().default(null),
  normalizedInput: z.string().default(""),
  counterexample: z.string().nullable().default(null)
});
export type GradeResult = z.infer<typeof GradeResultSchema>;
