import { z } from "zod";
import { EpochMsSchema, SkillIdSchema, UnitIdSchema } from "./common.ts";
import { FSRSStateSchema, RecoveryChecklistSchema, SkillProgressSchema, type FSRSState, type MasteryStage, type SkillProgress } from "./learning.ts";

const MS_PER_DAY = 86_400_000;
/** v1 Leitner intervals (core/platform-sync.js DEFAULT_SPIRAL.intervalsDays). SAT/ACT used [1, 2, 5, 7]. */
export const V1_DEFAULT_INTERVALS_DAYS = [1, 3, 7, 14] as const;

export const DailyLogEntrySchema = z.object({
  reps: z.number().int().min(0).default(0),
  correct: z.number().int().min(0).default(0),
  minutes: z.number().min(0).default(0),
  lessons: z.number().int().min(0).default(0),
  sprints: z.number().int().min(0).default(0)
});

export const PinSchema = z
  .object({
    id: z.string().min(1),
    skillId: z.string().default(""),
    seed: z.number().int().min(0).nullable().default(null),
    note: z.string().max(600).default(""),
    reason: z.string().default(""),
    resolved: z.boolean().default(false),
    resolvedAt: EpochMsSchema.nullable().default(null),
    createdAt: EpochMsSchema
  })
  .loose();
export type Pin = z.infer<typeof PinSchema>;

export const CoursePreferencesSchema = z.object({
  calcPreference: z.enum(["desmos", "handheld"]).optional(),
  testMode: z.enum(["digital", "paper"]).optional(),
  timerOff: z.boolean().default(false),
  ladderHold: z.boolean().default(false)
});
export type CoursePreferences = z.infer<typeof CoursePreferencesSchema>;

export const AttemptPlanRecordSchema = z.object({
  targetScale: z.number().int().min(1).max(36),
  targetRaw: z.number().int().min(0),
  accuracy: z.number().min(0).max(1),
  attempt: z.number().int().min(0),
  guess: z.number().int().min(0),
  updatedAt: EpochMsSchema.default(0)
});
export type AttemptPlanRecord = z.infer<typeof AttemptPlanRecordSchema>;

export const TimingLadderEntrySchema = z.object({
  stage: z.number().int().min(0).max(3).default(0),
  recentSeconds: z.array(z.number().min(0)).max(20).default([]),
  updatedAt: EpochMsSchema.default(0)
});
export type TimingLadderEntry = z.infer<typeof TimingLadderEntrySchema>;

export const SyncStateV2Schema = z.object({
  schemaVersion: z.literal(2),
  skills: z.record(SkillIdSchema, SkillProgressSchema).default({}),
  dailyLog: z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), DailyLogEntrySchema).default({}),
  pins: z.array(PinSchema).default([]),
  tests: z.record(z.string(), z.unknown()).default({}),
  inProgress: z.record(z.string(), z.unknown()).default({}),
  seenBankIds: z.array(z.string()).default([]),
  /** Active Recovery Checklists keyed by unit id. */
  recovery: z.record(UnitIdSchema, RecoveryChecklistSchema).default({}),
  /** Permanent FSRS formula flashcard memory states keyed by `${formulaId}:recall` or `${formulaId}:apply`. */
  formulaDeck: z.record(z.string(), FSRSStateSchema).default({}),
  /** Student study preferences (calculator choice, test mode, timer-off & ladder-hold anxiety toggles). */
  preferences: CoursePreferencesSchema.default({ timerOff: false, ladderHold: false }),
  /** Score-target attempt plan snapshot (for test-prep courses with `features.attemptPlan`). */
  attemptPlan: AttemptPlanRecordSchema.nullable().default(null),
  /** Per-skill timing ladder stage and recent item durations (for courses with `features.timingLadder`). */
  timingLadder: z.record(SkillIdSchema, TimingLadderEntrySchema).default({}),
  _sync: z
    .object({
      revision: z.number().int().min(0).default(0),
      updatedAt: EpochMsSchema.default(0),
      dirty: z.boolean().default(false)
    })
    .default({ revision: 0, updatedAt: 0, dirty: false })
});
export type SyncStateV2 = z.infer<typeof SyncStateV2Schema>;

export function emptySyncStateV2(): SyncStateV2 {
  return SyncStateV2Schema.parse({ schemaVersion: 2 });
}

/**
 * Seeds FSRS memory state from a v1 Leitner box: stability = that box's interval in days, neutral difficulty,
 * due one interval after the last review. Re-exported by `@vdm/math-kernel` as `migrateLeitnerToFsrs()`.
 */
export function leitnerToFsrsState(
  leitnerBox: number,
  lastSeen: number | null,
  intervalsDays: readonly number[] = V1_DEFAULT_INTERVALS_DAYS
): FSRSState {
  const box = Math.max(0, Math.min(intervalsDays.length - 1, Math.trunc(Number(leitnerBox) || 0)));
  const interval = intervalsDays[box] ?? intervalsDays[intervalsDays.length - 1] ?? 1;
  const seen = lastSeen && lastSeen > 0 ? lastSeen : null;
  return {
    stability: seen ? interval : 0,
    difficulty: 5,
    reps: seen ? box + 1 : 0,
    lapses: 0,
    lastReviewAt: seen,
    dueAt: seen ? seen + interval * MS_PER_DAY : null
  };
}

/** v1 `status` (0 new, 1 started, 2 practicing, 3 "mastered" by a 4-streak) → v2 stage. */
function stageFromV1(status: number): MasteryStage {
  // v1 "mastered" had no cold-retrieval check, so it becomes Stage 2 (Proficient), never Stage 3.
  if (status >= 3) return 2;
  if (status >= 1) return 1;
  return 0;
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export interface MigrateOptions {
  /** v1 course Leitner intervals (SAT/ACT used [1, 2, 5, 7]). */
  intervalsDays?: readonly number[];
  /**
   * When given, skills whose ids are not in this set are dropped (e.g. the SAT U0 renumbering).
   * There are no active students, so renumbered skill progress is intentionally not remapped.
   */
  validSkillIds?: ReadonlySet<string>;
}

/** Upgrades any stored state blob (v1, v2, or garbage) to a valid `SyncStateV2`. Idempotent on v2 input. */
export function migrateSyncState(raw: unknown, options: MigrateOptions = {}): SyncStateV2 {
  if (!raw || typeof raw !== "object") return emptySyncStateV2();
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion === 2) {
    const parsed = SyncStateV2Schema.safeParse(obj);
    if (parsed.success) return filterSkills(parsed.data, options.validSkillIds);
  }

  const out = emptySyncStateV2();
  const intervals = options.intervalsDays ?? V1_DEFAULT_INTERVALS_DAYS;
  const v1Skills = obj.skills && typeof obj.skills === "object" ? (obj.skills as Record<string, unknown>) : {};
  for (const [skillId, rawSkill] of Object.entries(v1Skills)) {
    if (!SkillIdSchema.safeParse(skillId).success) continue;
    if (options.validSkillIds && !options.validSkillIds.has(skillId)) continue;
    if (!rawSkill || typeof rawSkill !== "object") continue;
    const s = rawSkill as Record<string, unknown>;
    const lastSeen = num(s.lastSeen) > 0 ? Math.trunc(num(s.lastSeen)) : null;
    const stage = stageFromV1(num(s.status));
    const misconceptions: Record<string, number> = {};
    if (s.misconceptions && typeof s.misconceptions === "object") {
      for (const [tag, count] of Object.entries(s.misconceptions as Record<string, unknown>)) {
        const n = Math.max(0, Math.trunc(num(count)));
        if (tag && n > 0) misconceptions[tag] = n;
      }
    }
    const progress: SkillProgress = SkillProgressSchema.parse({
      stage,
      fsrs: leitnerToFsrsState(num(s.leitnerBox), lastSeen, intervals),
      streak: 0,
      bestStreak: Math.max(0, Math.trunc(num(s.bestStreak))),
      recent: [],
      reps: Math.max(0, Math.trunc(num(s.reps))),
      correct: Math.max(0, Math.trunc(num(s.correct))),
      proficientAt: stage === 2 ? lastSeen : null,
      verifiedAt: null,
      lastSeen,
      lessonDone: Boolean(s.lessonDone),
      misconceptions
    });
    out.skills[skillId] = progress;
  }

  if (obj.dailyLog && typeof obj.dailyLog === "object") {
    for (const [day, entry] of Object.entries(obj.dailyLog as Record<string, unknown>)) {
      const parsedDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(day);
      const parsedEntry = DailyLogEntrySchema.safeParse(entry ?? {});
      if (parsedDay.success && parsedEntry.success) out.dailyLog[day] = parsedEntry.data;
    }
  }
  if (Array.isArray(obj.pins)) {
    for (const pin of obj.pins) {
      const parsed = PinSchema.safeParse(pin);
      if (parsed.success) out.pins.push(parsed.data);
    }
  }
  if (obj.tests && typeof obj.tests === "object") out.tests = { ...(obj.tests as Record<string, unknown>) };
  if (obj.inProgress && typeof obj.inProgress === "object") out.inProgress = { ...(obj.inProgress as Record<string, unknown>) };
  if (Array.isArray(obj.seenBankIds)) out.seenBankIds = obj.seenBankIds.filter((x): x is string => typeof x === "string");
  const sync = obj._sync && typeof obj._sync === "object" ? (obj._sync as Record<string, unknown>) : {};
  out._sync = {
    revision: Math.max(0, Math.trunc(num(sync.revision))),
    updatedAt: Math.max(0, Math.trunc(num(sync.updatedAt))),
    dirty: Boolean(sync.dirty)
  };
  return out;
}

function filterSkills(state: SyncStateV2, valid: ReadonlySet<string> | undefined): SyncStateV2 {
  if (!valid) return state;
  const skills: SyncStateV2["skills"] = {};
  for (const [id, s] of Object.entries(state.skills)) if (valid.has(id)) skills[id] = s;
  return { ...state, skills };
}
