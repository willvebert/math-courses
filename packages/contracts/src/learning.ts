import { z } from "zod";
import { ConceptIdSchema, EpochMsSchema, SkillIdSchema, UnitIdSchema } from "./common.ts";

/** 0=Unstarted, 1=Learning, 2=Proficient Today, 3=Verified Mastered (cold retrieval >= 24h after proficient). */
export const MasteryStageSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
export type MasteryStage = z.infer<typeof MasteryStageSchema>;

export const FSRSStateSchema = z.object({
  stability: z.number().nonnegative(),
  difficulty: z.number().min(1).max(10),
  reps: z.number().int().min(0),
  lapses: z.number().int().min(0),
  lastReviewAt: EpochMsSchema.nullable(),
  dueAt: EpochMsSchema.nullable()
});
export type FSRSState = z.infer<typeof FSRSStateSchema>;

/** Per-skill progress inside a course (localStorage + `learning_course_state.state_json`). */
export const SkillProgressSchema = z.object({
  stage: MasteryStageSchema.default(0),
  fsrs: FSRSStateSchema,
  /** Consecutive unassisted correct reps in the current sitting. */
  streak: z.number().int().min(0).default(0),
  bestStreak: z.number().int().min(0).default(0),
  /** Rolling window of the last 10 unassisted outcomes (true=correct), newest last. */
  recent: z.array(z.boolean()).max(10).default([]),
  reps: z.number().int().min(0).default(0),
  correct: z.number().int().min(0).default(0),
  proficientAt: EpochMsSchema.nullable().default(null),
  verifiedAt: EpochMsSchema.nullable().default(null),
  lastSeen: EpochMsSchema.nullable().default(null),
  lessonDone: z.boolean().default(false),
  misconceptions: z.record(z.string(), z.number().int().min(0)).default({}),
  /** Remaining Test-Out cold checks (Daily Warm-Up sessions) before the skill must be verified. */
  pendingColdChecks: z.number().int().min(0).default(0),
  /** True while a Test-Out/spiral miss requires Recovery-style review reps. */
  needsReview: z.boolean().default(false),
  /** Set once the student has built a whole proof in this skill; practice then stops showing the line count. */
  proofBuilt: z.literal(true).optional()
});
export type SkillProgress = z.infer<typeof SkillProgressSchema>;

export const ConceptMasterySchema = z.object({
  conceptId: ConceptIdSchema,
  stability: z.number().nonnegative(),
  difficulty: z.number().min(1).max(10),
  reps: z.number().int().min(0),
  lapses: z.number().int().min(0),
  masteryStage: MasteryStageSchema,
  proficientAt: EpochMsSchema.nullable(),
  verifiedAt: EpochMsSchema.nullable(),
  lastReviewAt: EpochMsSchema.nullable(),
  dueAt: EpochMsSchema.nullable(),
  lastCourseId: z.string().default(""),
  lastSkillId: z.string().default(""),
  updatedAt: EpochMsSchema
});
export type ConceptMastery = z.infer<typeof ConceptMasterySchema>;

export const RecoveryChecklistSchema = z.object({
  courseId: z.string().min(1),
  unitId: UnitIdSchema,
  assessmentId: z.string().min(1),
  sourceAttemptId: z.string().min(1),
  /** Form of the next retake, e.g. `A-2`, `A-3`. */
  nextForm: z.string().regex(/^A-\d+$/),
  nextSeed: z.number().int().min(0),
  items: z.array(
    z.object({
      skillId: SkillIdSchema,
      requiredReps: z.number().int().min(1),
      completedReps: z.number().int().min(0)
    })
  ),
  createdAt: EpochMsSchema
});
export type RecoveryChecklist = z.infer<typeof RecoveryChecklistSchema>;

export const UnitOverrideStateSchema = z.enum(["unlocked", "locked"]);
export type UnitOverrideState = z.infer<typeof UnitOverrideStateSchema>;

export const UnitOverrideSchema = z.object({
  unitId: UnitIdSchema,
  state: UnitOverrideStateSchema,
  reason: z.string().default(""),
  updatedBy: z.string().nullable().default(null),
  updatedAt: EpochMsSchema
});
export type UnitOverride = z.infer<typeof UnitOverrideSchema>;

export const UnitAccessReasonSchema = z.enum([
  "staff",
  "override-unlocked",
  "override-locked",
  "entry-unit",
  "prereqs-passed",
  "test-out-passed",
  /** Opened by a course's placement rule: open, but its prerequisites are not passed. */
  "placement-opened",
  "prereqs-pending",
  /** v2.0.4 §4.J: unmet prerequisite gate, but the runway is short so the unit stays open with a warning. */
  "advisory"
]);
export type UnitAccessReason = z.infer<typeof UnitAccessReasonSchema>;

export const UnitAccessSchema = z.object({
  unitId: UnitIdSchema,
  unlocked: z.boolean(),
  reason: UnitAccessReasonSchema,
  /** Prereq units that are still unsatisfied (empty when unlocked, except in `advisory`). */
  blockedBy: z.array(UnitIdSchema),
  /** True when the unit is open only because gates are advisory on a short runway. */
  advisory: z.boolean().optional(),
  /** The unit itself is done (gate, Test-Out or mastery), the same test that opens the units after it. */
  finished: z.boolean().optional(),
  testOut: z.object({
    available: z.boolean(),
    used: z.boolean(),
    passed: z.boolean(),
    disabledByOverride: z.boolean()
  }),
  /** Gate status of this unit's own Form A check (drives Recovery + the next unit). */
  gate: z.object({
    passed: z.boolean(),
    attempts: z.number().int().min(0),
    failedRetakes: z.number().int().min(0),
    bestPct: z.number().min(0).max(1).nullable(),
    /** A failed gate needs its Recovery Checklist finished before the next retake (fresh form A-2, A-3, …). */
    recoveryRequired: z.boolean(),
    retakeAvailable: z.boolean()
  })
});
export type UnitAccess = z.infer<typeof UnitAccessSchema>;

/** Gate/Test-Out attempt summary as returned by bootstrap (no `items_json`). */
export const AttemptSummarySchema = z.object({
  id: z.string().min(1),
  assessmentId: z.string().min(1),
  form: z.string().min(1),
  mode: z.enum(["standard", "challenge", "diagnostic"]),
  pct: z.number().min(0).max(1),
  passedGate: z.boolean(),
  createdAt: EpochMsSchema
});
export type AttemptSummary = z.infer<typeof AttemptSummarySchema>;
