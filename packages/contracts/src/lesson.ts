import { z } from "zod";
import { SkillIdSchema, UnitIdSchema } from "./common.ts";
import { VisualSpecSchema } from "./visual.ts";

/** Canonical lesson schema only. v1's legacy aliases (`text`, `label`, `note`, `diagnoses`, …) are not accepted. */

export const KeyRuleSchema = z.object({ label: z.string().optional(), latex: z.string().optional(), summary: z.string().min(1) }).strict();
export const LessonStepSchema = z.object({ title: z.string().min(1), body: z.string().min(1), latex: z.string().optional() }).strict();
export const TrapSchema = z.object({ title: z.string().min(1), text: z.string().min(1), wrongLatex: z.string().optional(), rightLatex: z.string().optional() }).strict();

export const WorkedExampleWidgetSchema = z.object({
  type: z.literal("worked-example"),
  title: z.string().min(1),
  prompt: z.string().min(1),
  promptLatex: z.string().optional(),
  /** A figure the example is about, shown under its prompt. */
  visual: VisualSpecSchema.optional(),
  steps: z.array(z.object({ latex: z.string().optional(), annotation: z.string().min(1) }).strict()).min(1)
}).strict();

export const ErrorDebuggerWidgetSchema = z.object({
  type: z.literal("error-debugger"),
  title: z.string().optional(),
  prompt: z.string().min(1),
  promptLatex: z.string().optional(),
  lines: z.array(z.object({ text: z.string().optional(), latex: z.string().optional() }).strict()).min(2),
  errorLineIndex: z.number().int().min(0),
  reasons: z.array(z.object({ label: z.string().min(1), correct: z.boolean() }).strict()).min(2),
  counterexample: z.string().min(1),
  fixedLatex: z.string().optional()
}).strict().superRefine((w, ctx) => {
  if (w.errorLineIndex >= w.lines.length) ctx.addIssue({ code: "custom", path: ["errorLineIndex"], message: "errorLineIndex out of range" });
  if (w.reasons.filter((r) => r.correct).length !== 1) ctx.addIssue({ code: "custom", path: ["reasons"], message: "Exactly one correct reason" });
});

const ContrastSideSchema = z.object({ title: z.string().min(1), latex: z.string().optional(), summary: z.string().min(1) }).strict();
export const ContrastCardWidgetSchema = z.object({
  type: z.literal("contrast-card"),
  title: z.string().optional(),
  left: ContrastSideSchema,
  right: ContrastSideSchema,
  steps: z.array(z.object({ leftLatex: z.string().optional(), rightLatex: z.string().optional(), note: z.string().optional() }).strict()).optional()
}).strict();

export const InlineCheckWidgetSchema = z.object({
  type: z.literal("inline-check"),
  skillId: SkillIdSchema,
  reps: z.number().int().min(1).max(5).default(2)
}).strict();

export const WordScaffoldWidgetSchema = z.object({ type: z.literal("word-scaffold"), skillId: SkillIdSchema }).strict();

export const LessonWidgetSchema = z.discriminatedUnion("type", [
  WorkedExampleWidgetSchema,
  ErrorDebuggerWidgetSchema,
  ContrastCardWidgetSchema,
  InlineCheckWidgetSchema,
  WordScaffoldWidgetSchema
]);
export type LessonWidget = z.infer<typeof LessonWidgetSchema>;
export type WorkedExampleWidget = z.infer<typeof WorkedExampleWidgetSchema>;
export type ErrorDebuggerWidget = z.infer<typeof ErrorDebuggerWidgetSchema>;
export type ContrastCardWidget = z.infer<typeof ContrastCardWidgetSchema>;
export type InlineCheckWidget = z.infer<typeof InlineCheckWidgetSchema>;

export const LessonSchema = z.object({
  id: SkillIdSchema,
  unit: UnitIdSchema,
  title: z.string().min(1),
  estimatedMinutes: z.number().int().min(1).max(120),
  prereqs: z.array(SkillIdSchema).default([]),
  whyItMatters: z.string().min(1),
  intuition: z.string().min(1),
  keyRule: KeyRuleSchema,
  steps: z.array(LessonStepSchema).min(3).max(5),
  microLabId: z.string().nullable().default(null),
  contrastCard: ContrastCardWidgetSchema.nullable().default(null),
  examples: z.array(WorkedExampleWidgetSchema).min(2),
  traps: z.array(TrapSchema).min(1),
  errorDebugger: ErrorDebuggerWidgetSchema,
  widgets: z.array(LessonWidgetSchema).default([]),
  visual: VisualSpecSchema.nullable().default(null),
  hasWordScaffold: z.boolean().default(false),
  refresherId: z.string().nullable().default(null)
}).strict().superRefine((l, ctx) => {
  const words = (s: string) => (s.match(/[A-Za-z]+/g) ?? []).length;
  if (words(l.whyItMatters) < 35) ctx.addIssue({ code: "custom", path: ["whyItMatters"], message: "whyItMatters needs >= 35 words" });
  if (words(l.intuition) < 55) ctx.addIssue({ code: "custom", path: ["intuition"], message: "intuition needs >= 55 words" });
});
export type Lesson = z.infer<typeof LessonSchema>;
