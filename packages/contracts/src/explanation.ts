import { z } from "zod";
import { CourseIdSchema, EpochMsSchema, UnitIdSchema } from "./common.ts";

/** One scoring criterion on a written explanation (e.g. Claim 1 pt, Reason 1 pt; or 4 proof criteria in Geometry). */
export const ExplanationCriterionSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9_]{0,31}$/),
  label: z.string().min(1).max(80),
  maxPoints: z.number().int().min(1).max(10),
  /** Plain-language evidence required to earn this point. */
  evidence: z.string().min(1).max(400)
});
export type ExplanationCriterion = z.infer<typeof ExplanationCriterionSchema>;

/** One numbered/contextual version of a unit's written explanation (at least 2 student versions + 1 tutor live version). */
export const ExplanationVersionSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,16}$/),
  audience: z.enum(["student", "tutor"]),
  /** Question prompt shown to the student (rich text with KaTeX `$...$`). */
  prompt: z.string().min(1).max(1200),
  /** One full-credit sample answer for this version. */
  fullCreditSample: z.string().min(1).max(1200),
  /** One near-miss sample answer (looks close, misses at least one point). */
  nearMissSample: z.string().min(1).max(1200),
  /** Short note explaining which point(s) the near miss earns and which it misses. */
  nearMissNote: z.string().min(1).max(600)
});
export type ExplanationVersion = z.infer<typeof ExplanationVersionSchema>;

/** One unit's written-explanation family ("Explain it" card after a unit check, never counts toward passing). */
export const WrittenExplanationSchema = z
  .object({
    id: z.string().regex(/^[A-Za-z0-9._-]{2,48}$/),
    unitId: UnitIdSchema,
    title: z.string().min(1).max(120),
    kind: z.enum(["explanation", "written_proof"]).default("explanation"),
    maxPoints: z.number().int().min(1).max(20),
    criteria: z.array(ExplanationCriterionSchema).min(1).max(10),
    versions: z.array(ExplanationVersionSchema).min(3).max(12)
  })
  .refine((w) => w.criteria.reduce((s, c) => s + c.maxPoints, 0) === w.maxPoints, {
    message: "criteria maxPoints must sum to maxPoints",
    path: ["criteria"]
  })
  .refine((w) => w.versions.filter((v) => v.audience === "student").length >= 2, {
    message: "written explanation must include at least 2 student versions",
    path: ["versions"]
  })
  .refine((w) => w.versions.filter((v) => v.audience === "tutor").length >= 1, {
    message: "written explanation must include at least 1 tutor live version",
    path: ["versions"]
  });
export type WrittenExplanation = z.infer<typeof WrittenExplanationSchema>;

export const ExplanationModeSchema = z.enum(["typed", "paper"]);
export type ExplanationMode = z.infer<typeof ExplanationModeSchema>;

export const ExplanationTutorStatusSchema = z.enum(["pending", "scored"]);
export type ExplanationTutorStatus = z.infer<typeof ExplanationTutorStatusSchema>;

export const CriterionPointsSchema = z.record(z.string().regex(/^[a-z][a-z0-9_]{0,31}$/), z.number().int().min(0).max(10));
export type CriterionPoints = z.infer<typeof CriterionPointsSchema>;

/** Persisted student submission + student self-score + tutor score (for one course + unit). */
export const WrittenExplanationRecordSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{8,128}$/),
  courseId: CourseIdSchema,
  unitId: UnitIdSchema,
  explanationId: z.string().min(1).max(48),
  versionId: z.string().min(1).max(16),
  mode: ExplanationModeSchema,
  responseText: z.string().max(4000).default(""),
  revisionText: z.string().max(4000).nullable().default(null),
  revisionCount: z.number().int().min(0).max(1).default(0),
  maxPoints: z.number().int().min(1).max(20).default(2),
  studentPoints: CriterionPointsSchema.nullable().default(null),
  studentScore: z.number().int().min(0).max(20).nullable().default(null),
  studentScoredAt: EpochMsSchema.nullable().default(null),
  tutorPoints: CriterionPointsSchema.nullable().default(null),
  tutorScore: z.number().int().min(0).max(20).nullable().default(null),
  tutorComment: z.string().max(1500).default(""),
  seenOnPaper: z.boolean().default(false),
  tutorScoredBy: z.string().nullable().default(null),
  tutorScoredAt: EpochMsSchema.nullable().default(null),
  tutorStatus: ExplanationTutorStatusSchema.default("pending"),
  submittedAt: EpochMsSchema,
  updatedAt: EpochMsSchema
});
export type WrittenExplanationRecord = z.infer<typeof WrittenExplanationRecordSchema>;

/** Staff queue row (includes student identity). */
export const StaffWrittenExplanationSchema = WrittenExplanationRecordSchema.extend({
  userId: z.string().min(1),
  studentName: z.string()
});
export type StaffWrittenExplanation = z.infer<typeof StaffWrittenExplanationSchema>;

/** `PUT /api/learning/explanations` (student submission or 1 allowed revision). Never accepts tutor score fields. */
export const SubmitExplanationRequestSchema = z
  .object({
    id: z.string().regex(/^[A-Za-z0-9_-]{8,128}$/).optional(),
    courseId: CourseIdSchema,
    unitId: UnitIdSchema,
    explanationId: z.string().regex(/^[A-Za-z0-9._-]{2,48}$/),
    versionId: z.string().regex(/^[A-Za-z0-9_-]{1,16}$/),
    mode: ExplanationModeSchema,
    responseText: z.string().max(4000).default(""),
    maxPoints: z.number().int().min(1).max(20).default(2),
    isRevision: z.boolean().default(false)
  })
  .refine((r) => r.mode === "paper" || r.responseText.trim().length > 0, {
    message: "Enter your explanation or choose paper before submitting.",
    path: ["responseText"]
  });
export type SubmitExplanationRequest = z.input<typeof SubmitExplanationRequestSchema>;

/** `PATCH /api/learning/explanations/:id/self-score` (student self-scoring after submission). */
export const SelfScoreExplanationRequestSchema = z.object({
  points: CriterionPointsSchema
});
export type SelfScoreExplanationRequest = z.input<typeof SelfScoreExplanationRequestSchema>;

/** `PATCH /api/staff/learning/explanations/:id` (tutor/admin scoring only; students receive 403). */
export const TutorScoreExplanationRequestSchema = z.object({
  points: CriterionPointsSchema,
  comment: z.string().max(1500).default(""),
  seenOnPaper: z.boolean().default(false)
});
export type TutorScoreExplanationRequest = z.input<typeof TutorScoreExplanationRequestSchema>;
