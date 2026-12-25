import { z } from "zod";
import { SeedSchema, SkillIdSchema, ToolSchema, UnitIdSchema } from "./common.ts";
import { VisualSpecSchema } from "./visual.ts";

export const AssessmentTypeSchema = z.enum(["diagnostic", "unit", "checkin", "mock-exam", "final"]);
export type AssessmentType = z.infer<typeof AssessmentTypeSchema>;

/** `itemStart`/`itemEnd` are 1-based inclusive and must tile `1..itemCount` contiguously. */
export const AssessmentSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  itemStart: z.number().int().min(1),
  itemEnd: z.number().int().min(1),
  allowedTools: z.array(ToolSchema).default([]),
  timeLimitMinutes: z.number().positive().nullable().default(null),
  lockOnAdvance: z.boolean().default(false),
  instructions: z.string().default("")
});
export type AssessmentSection = z.infer<typeof AssessmentSectionSchema>;

export const ScoreScaleSchema = z
  .object({
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    bandHalfWidth: z.number().nonnegative(),
    scoredCount: z.number().int().positive(),
    label: z.string().min(1),
    anchors: z.array(z.tuple([z.number().min(0).max(1), z.number()])).min(2)
  })
  .superRefine((s, ctx) => {
    const last = s.anchors[s.anchors.length - 1];
    if (!last || last[1] !== s.max) ctx.addIssue({ code: "custom", path: ["anchors"], message: "Last anchor must equal max" });
  });

export const AssessmentConfigSchema = z
  .object({
    id: z.string().regex(/^[A-Z][A-Z0-9_-]{0,15}$/),
    type: AssessmentTypeSchema,
    title: z.string().min(1),
    unitId: UnitIdSchema.optional(),
    skillIds: z.array(SkillIdSchema).min(1),
    itemCount: z.number().int().min(1).max(120),
    timeLimitMinutes: z.number().positive().nullable().default(null),
    sections: z.array(AssessmentSectionSchema).default([]),
    spiralTailCount: z.number().int().min(0).max(10).default(0),
    scoreScale: ScoreScaleSchema.optional(),
    staffGated: z.boolean().default(false),
    /** A cumulative check opens only after the student finishes these units (gate or Test-Out passed). Omit for none. */
    afterUnits: z.array(UnitIdSchema).min(1).optional()
  })
  .superRefine((a, ctx) => {
    if (a.sections.length === 0) return;
    let expected = 1;
    for (const [i, s] of a.sections.entries()) {
      if (s.itemStart !== expected || s.itemEnd < s.itemStart) {
        ctx.addIssue({ code: "custom", path: ["sections", i], message: "Sections must tile items contiguously from 1" });
      }
      expected = s.itemEnd + 1;
    }
    if (expected - 1 !== a.itemCount) ctx.addIssue({ code: "custom", path: ["sections"], message: "Sections must cover every item" });
  });
export type AssessmentConfig = z.infer<typeof AssessmentConfigSchema>;

/** 1-tap post-test error audit: c=concept, a=arithmetic/sign slip, r=misread, t=time. */
export const ErrorAuditTagSchema = z.enum(["c", "a", "r", "t"]);
export type ErrorAuditTag = z.infer<typeof ErrorAuditTagSchema>;

export const AttemptModeSchema = z.enum(["standard", "challenge", "diagnostic"]);
export type AttemptMode = z.infer<typeof AttemptModeSchema>;

/**
 * Compact per-item record stored in `learning_assessment_attempts.items_json` (no prompt HTML):
 * s=skillId, sd=seed, a=student answer, ok=correct, tag=misconception tag, ms=elapsed ms, fl=flagged, err=audit tag.
 */
export const AttemptItemSchema = z.object({
  s: SkillIdSchema,
  sd: SeedSchema,
  a: z.string().max(200),
  ok: z.boolean(),
  tag: z.string().max(64).default(""),
  ms: z.number().int().min(0).max(24 * 60 * 60 * 1000),
  fl: z.boolean().default(false),
  err: z.union([ErrorAuditTagSchema, z.literal("")]).default(""),
  /** v2.0.4: spiral-tail item (never counts toward a unit gate). */
  sp: z.boolean().optional(),
  /** v2.0.4: skill tier at the time of the attempt (`c` core, `s` stretch; stretch never counts toward a gate). */
  tr: z.enum(["c", "s"]).optional(),
  /** v2.0.4: adaptive diagnostic stage. */
  st: z.union([z.literal(1), z.literal(2)]).optional(),
  /** Partial credit (between 0 and 1) on a proof that was not completely right. `ok` stays false, so the skill is still reviewed. */
  cr: z.number().gt(0).lt(1).optional(),
  /** v2.0.4: marked for review in the exam shell. */
  mr: z.boolean().optional()
});
export type AttemptItem = z.infer<typeof AttemptItemSchema>;

export const FRQRubricRowSchema = z.object({
  part: z.string().min(1),
  maxPoints: z.number().int().min(0),
  criteria: z.string().min(1),
  epiScoring: z.string().default(""),
  exemplarLatex: z.string().default("")
});

export const FRQPacketSchema = z.object({
  id: z.string().min(1),
  assessmentId: z.string().min(1),
  form: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().default(""),
  totalPoints: z.number().int().min(0),
  timeLimitMinutes: z.number().positive(),
  typedNotationGuide: z.string().default(""),
  sections: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      allowedTools: z.array(ToolSchema).default([]),
      timeLimitMinutes: z.number().positive(),
      questions: z.array(
        z.object({
          number: z.number().int().min(1),
          title: z.string().min(1),
          role: z.string().default(""),
          points: z.number().int().min(0),
          promptText: z.string(),
          promptLatex: z.string().nullable().default(null),
          visual: VisualSpecSchema.nullable().default(null),
          parts: z.array(
            z.object({
              label: z.string().min(1),
              promptText: z.string(),
              promptLatex: z.string().nullable().default(null),
              workspaceHeightIn: z.number().positive().default(2)
            })
          ).min(1),
          rubric: z.array(FRQRubricRowSchema).min(1)
        })
      ).min(1)
    })
  ).min(1),
  referencePages: z.array(z.string()).default([])
});
export type FRQPacket = z.infer<typeof FRQPacketSchema>;
