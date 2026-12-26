import { z } from "zod";
import { ConceptIdSchema, CourseIdSchema, EpochMsSchema, RoleSchema, SeedSchema, SkillIdSchema, UnitIdSchema } from "./common.ts";
import { AttemptItemSchema, AttemptModeSchema, ErrorAuditTagSchema } from "./assessment.ts";
import { WrittenExplanationRecordSchema } from "./explanation.ts";
import { AttemptSummarySchema, MasteryStageSchema, UnitOverrideSchema, UnitOverrideStateSchema } from "./learning.ts";

/** D1 free tier allows 50 queries per invocation; v2 caps event batches at 25. */
export const MAX_EVENTS_BATCH = 25;
/** `PUT /api/learning/state` normally sends 1–3 deltas; hard cap keeps the batch under the 50-query limit. */
export const MAX_CONCEPT_DELTAS = 40;
export const MAX_ATTEMPT_ITEMS = 120;
export const MAX_STATE_BYTES = 1_500_000;

export const SessionUserSchema = z.object({
  id: z.string().min(1),
  username: z.string(),
  displayName: z.string(),
  role: RoleSchema,
  mustChangePassword: z.boolean()
});
export type SessionUser = z.infer<typeof SessionUserSchema>;

export const MentorNoteSchema = z.object({
  id: z.string().min(1),
  course_id: z.string(),
  note_text: z.string(),
  created_at: EpochMsSchema
});
export type MentorNote = z.infer<typeof MentorNoteSchema>;

export const ConceptDeltaSchema = z.object({
  conceptId: ConceptIdSchema,
  stability: z.number().nonnegative().max(36500),
  difficulty: z.number().min(1).max(10),
  reps: z.number().int().min(0),
  lapses: z.number().int().min(0),
  masteryStage: MasteryStageSchema,
  proficientAt: EpochMsSchema.nullable(),
  verifiedAt: EpochMsSchema.nullable(),
  lastReviewAt: EpochMsSchema.nullable(),
  dueAt: EpochMsSchema.nullable(),
  lastSkillId: z.string().max(64).default("")
});
export type ConceptDelta = z.infer<typeof ConceptDeltaSchema>;

export const ConceptMasteryRowSchema = ConceptDeltaSchema.extend({
  lastCourseId: z.string(),
  updatedAt: EpochMsSchema
});
export type ConceptMasteryRow = z.infer<typeof ConceptMasteryRowSchema>;

/** Per-student time-multiplier accommodation (staff-set, platform-wide; v2.0.4 §4.L). */
export const TIME_MULTIPLIERS = [1, 1.5, 2] as const;
export const TimeMultiplierSchema = z.union([z.literal(1), z.literal(1.5), z.literal(2)]);
export type TimeMultiplier = z.infer<typeof TimeMultiplierSchema>;
export const AccommodationsSchema = z.object({ timeMultiplier: TimeMultiplierSchema });
export type Accommodations = z.infer<typeof AccommodationsSchema>;

/** Per-course goals for test-prep courses (v2.0.4 §4.J). Score ranges are validated per course on the client. */
export const GoalsSchema = z.object({
  targetScore: z.number().int().min(0).max(2400).nullable(),
  /** ISO date `YYYY-MM-DD`. */
  testDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  selfScore: z.number().int().min(0).max(2400).nullable(),
  selfScoreAt: EpochMsSchema.nullable(),
  /** Optional 1–7 domain bars from an official score report, e.g. `{ ALG: 5, ADV: 4 }`. */
  selfDomainBars: z.record(z.string().min(1).max(16), z.number().int().min(1).max(7)).default({})
});
export type Goals = z.infer<typeof GoalsSchema>;

export const PutGoalsRequestSchema = GoalsSchema.extend({ courseId: CourseIdSchema, selfScoreAt: EpochMsSchema.nullable().default(null) });
export type PutGoalsRequest = z.input<typeof PutGoalsRequestSchema>;
export const StaffPutGoalsRequestSchema = PutGoalsRequestSchema.extend({ studentId: z.string().min(1).max(128) });
export type StaffPutGoalsRequest = z.input<typeof StaffPutGoalsRequestSchema>;
export const StaffSetAccommodationRequestSchema = z.object({ studentId: z.string().min(1).max(128), timeMultiplier: TimeMultiplierSchema });
export type StaffSetAccommodationRequest = z.input<typeof StaffSetAccommodationRequestSchema>;

export const BootstrapResponseSchema = z.object({
  user: SessionUserSchema,
  courseId: CourseIdSchema,
  state: z.record(z.string(), z.unknown()),
  meta: z.record(z.string(), z.unknown()),
  revision: z.number().int().min(0),
  updatedAt: EpochMsSchema,
  unitOverrides: z.array(UnitOverrideSchema),
  conceptMastery: z.array(ConceptMasteryRowSchema),
  /** Assessment ids with a recorded Test-Out (`mode: 'challenge'`) attempt. */
  usedChallenges: z.array(z.string()),
  recentAttempts: z.array(AttemptSummarySchema),
  mentorNote: MentorNoteSchema.nullable(),
  /** v2.0.4: the student's goals row for this course (null until set). */
  goals: GoalsSchema.nullable().default(null),
  /** v2.0.4: staff-set accommodations (defaults to 1×). */
  accommodations: AccommodationsSchema.default({ timeMultiplier: 1 }),
  /** Written explanations ("Explain it") submitted for this course. */
  writtenExplanations: z.array(WrittenExplanationRecordSchema).default([])
});
export type BootstrapResponse = z.infer<typeof BootstrapResponseSchema>;

export const PutStateRequestSchema = z.object({
  courseId: CourseIdSchema,
  baseRevision: z.number().int().min(0),
  state: z.record(z.string(), z.unknown()).default({}),
  meta: z.record(z.string(), z.unknown()).default({}),
  conceptDeltas: z.array(ConceptDeltaSchema).max(MAX_CONCEPT_DELTAS).optional()
});
export type PutStateRequest = z.infer<typeof PutStateRequestSchema>;

export const EventTypeSchema = z.enum(["Lesson", "Practice", "Drill", "Pin", "Test"]);
export const LearningEventSchema = z.object({
  eventId: z.string().max(128).optional(),
  courseId: CourseIdSchema,
  eventType: EventTypeSchema,
  device: z.enum(["Desktop", "Phone"]).default("Desktop"),
  subSkill: z.string().max(128).default(""),
  reps: z.number().int().min(0).default(0),
  accuracy: z.number().min(0).max(1).nullable().default(null),
  topMisconception: z.string().max(128).default(""),
  reviewLink: z.string().max(512).regex(/^(\?review=[^\s<>"]+)?$/).default(""),
  elapsedMs: z.number().int().min(0).default(0),
  meta: z.record(z.string(), z.unknown()).default({}),
  createdAt: EpochMsSchema.optional()
});
export type LearningEvent = z.infer<typeof LearningEventSchema>;
export type LearningEventInput = z.input<typeof LearningEventSchema>;

export const PostEventsRequestSchema = z.object({ events: z.array(z.unknown()).min(1).max(MAX_EVENTS_BATCH) });

export const CreateAttemptRequestSchema = z
  .object({
    id: z.string().regex(/^[A-Za-z0-9_-]{8,128}$/).optional(),
    courseId: CourseIdSchema,
    assessmentId: z.string().regex(/^[A-Z][A-Z0-9_-]{0,15}$/),
    form: z.string().regex(/^[A-Z0-9][A-Z0-9-]{0,15}$/),
    mode: AttemptModeSchema,
    /** A whole number, except when a proof in `items` earned partial credit. */
    score: z.number().min(0),
    total: z.number().int().min(1).max(MAX_ATTEMPT_ITEMS),
    passedGate: z.boolean().default(false),
    elapsedMs: z.number().int().min(0).max(24 * 60 * 60 * 1000).default(0),
    /** v2.0.4: accommodation multiplier in effect when the attempt was taken. */
    timeMult: TimeMultiplierSchema.default(1),
    items: z.array(AttemptItemSchema).max(MAX_ATTEMPT_ITEMS).default([])
  })
  .refine((a) => a.score <= a.total, { message: "score cannot exceed total", path: ["score"] })
  .refine((a) => Number.isInteger(a.score) || a.items.some((i) => i.cr !== undefined), { message: "score must be a whole number unless a question earned partial credit", path: ["score"] });
export type CreateAttemptRequest = z.input<typeof CreateAttemptRequestSchema>;

export const CreateAttemptResponseSchema = z.object({ ok: z.literal(true), id: z.string(), pct: z.number(), createdAt: EpochMsSchema });

export const AuditPatchRequestSchema = z.object({
  audits: z.array(z.object({ index: z.number().int().min(0).max(MAX_ATTEMPT_ITEMS - 1), err: z.union([ErrorAuditTagSchema, z.literal("")]) })).min(1).max(MAX_ATTEMPT_ITEMS)
});
export type AuditPatchRequest = z.infer<typeof AuditPatchRequestSchema>;

export const CreateReportRequestSchema = z.object({
  courseId: CourseIdSchema,
  skillId: SkillIdSchema,
  seed: SeedSchema,
  surface: z.enum(["study", "drill", "exam", "print", "review", "sprint"]),
  studentInput: z.string().max(500).default(""),
  expectedAnswer: z.string().max(500).default(""),
  note: z.string().max(1000).default(""),
  appVersion: z.string().max(40).default("")
});
export type CreateReportRequest = z.input<typeof CreateReportRequestSchema>;

export const ReportStatusSchema = z.enum(["open", "reviewed", "resolved"]);
export type ReportStatus = z.infer<typeof ReportStatusSchema>;

/** `PATCH /api/staff/learning/reports/:id` (tutor/admin). */
export const UpdateReportRequestSchema = z.object({ status: ReportStatusSchema });

/** One row of `GET /api/staff/learning/reports?status=`. */
export interface StaffReport {
  id: string;
  userId: string;
  studentName: string;
  courseId: string;
  skillId: string;
  seed: number;
  surface: string;
  studentInput: string;
  expectedAnswer: string;
  note: string;
  appVersion: string;
  status: ReportStatus;
  createdAt: number;
  updatedAt: number;
}

export const SetOverrideRequestSchema = z.object({
  studentId: z.string().min(1).max(128),
  courseId: CourseIdSchema,
  unitId: UnitIdSchema,
  state: UnitOverrideStateSchema,
  reason: z.string().max(240).default("")
});
export type SetOverrideRequest = z.input<typeof SetOverrideRequestSchema>;

export const ClearOverrideRequestSchema = z.object({
  studentId: z.string().min(1).max(128),
  courseId: CourseIdSchema,
  unitId: UnitIdSchema
});

export const ResetChallengeRequestSchema = z.object({
  studentId: z.string().min(1).max(128),
  courseId: CourseIdSchema,
  assessmentId: z.string().regex(/^[A-Z][A-Z0-9_-]{0,15}$/)
});
export type ResetChallengeRequest = z.input<typeof ResetChallengeRequestSchema>;

export const ApiErrorSchema = z.object({ error: z.string() }).loose();
