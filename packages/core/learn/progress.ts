/**
 * Pure learning-state transitions shared by Study, Drill and (2D) Exam: rep recording through the kernel's
 * Two-Stage Mastery + FSRS, daily log, Recovery Checklist reps, concept-graph deltas, pins, and unit access.
 * No DOM, no storage: callers apply the returned state through `CourseSync.update()`.
 */
import type {
  AttemptSummary,
  ConceptDelta,
  CourseConfig,
  GradeStatus,
  LearningEvent,
  Pin,
  Role,
  SkillProgress,
  SyncStateV2,
  UnitAccess
} from "@vdm/contracts";
import {
  Fsrs,
  buildGateStuckPin,
  newSkillProgress,
  recordRecoveryRep,
  recordRep,
  resolveUnitAccess,
  shouldAlertTutor,
  type AccessUnit,
  type RepContext,
  type RepOutcome as MasteryOutcome,
  type SkillCandidate
} from "@vdm/math-kernel";
import type { BootstrapCache } from "../sync/client.ts";
import { diagnosticUnitPct, latestMissedSkills, placementOpened } from "../exam/records.ts";
import { lockedSkills } from "./skill-lock.ts";

/** `YYYY-MM-DD` in the student's local time zone. */
export function localDayKey(now: number): string {
  const d = new Date(now);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const fsrsCache = new WeakMap<CourseConfig, Fsrs>();
export function fsrsFor(config: CourseConfig): Fsrs {
  let f = fsrsCache.get(config);
  if (!f) {
    f = new Fsrs({ desiredRetention: config.spiral.desiredRetention, maximumIntervalDays: config.spiral.maximumIntervalDays });
    fsrsCache.set(config, f);
  }
  return f;
}

export interface SkillInfo {
  skillId: string;
  unitId: string;
  title: string;
  conceptId: string;
}

export function skillIndex(config: CourseConfig): Map<string, SkillInfo> {
  const out = new Map<string, SkillInfo>();
  for (const u of config.units) for (const s of u.skills) out.set(s.id, { skillId: s.id, unitId: u.id, title: s.title, conceptId: s.conceptId });
  return out;
}

export interface RepInput {
  skillId: string;
  status: GradeStatus;
  assisted: boolean;
  context: RepContext;
  now: number;
  misconceptionTag?: string | null;
  /** The question was a proof to build. */
  proof?: boolean;
}

export interface AppliedRep {
  state: SyncStateV2;
  outcome: MasteryOutcome;
  /** Newest concept memory for the cross-course concept graph, when the rep counted. */
  conceptDelta: ConceptDelta | null;
}

export function conceptDeltaFor(p: SkillProgress, conceptId: string, skillId: string): ConceptDelta {
  return {
    conceptId,
    stability: Math.min(36500, Math.max(0, p.fsrs.stability)),
    difficulty: Math.min(10, Math.max(1, p.fsrs.difficulty)),
    reps: p.fsrs.reps,
    lapses: p.fsrs.lapses,
    masteryStage: p.stage,
    proficientAt: p.proficientAt,
    verifiedAt: p.verifiedAt,
    lastReviewAt: p.fsrs.lastReviewAt,
    dueAt: p.fsrs.dueAt,
    lastSkillId: skillId.slice(0, 64)
  };
}

/**
 * Records one graded rep. `invalid` / `needs_format` change nothing (non-penalizing format nudges).
 * Recovery reps (context "recovery") also advance the active Recovery Checklist for that skill's unit.
 */
export function applyRep(state: SyncStateV2, config: CourseConfig, input: RepInput): AppliedRep {
  const info = skillIndex(config).get(input.skillId);
  const prev = state.skills[input.skillId] ?? newSkillProgress();
  const outcome = recordRep(
    prev,
    { status: input.status, assisted: input.assisted, context: input.context, now: input.now, misconceptionTag: input.misconceptionTag ?? null },
    { fsrs: fsrsFor(config), reviewRepsToClear: config.unitGating.recoveryRepsPerMissedSkill }
  );
  if (!outcome.changed) return { state, outcome, conceptDelta: null };
  const progress: SkillProgress = input.proof && input.status === "correct" ? { ...outcome.progress, proofBuilt: true } : outcome.progress;

  const day = localDayKey(input.now);
  const log = state.dailyLog[day] ?? { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
  let recovery = state.recovery;
  if (input.context === "recovery" && info) {
    const cl = recovery[info.unitId];
    if (cl && cl.items.some((it) => it.skillId === input.skillId)) {
      recovery = { ...recovery, [info.unitId]: recordRecoveryRep(cl, input.skillId, input.status === "correct" && !input.assisted) };
    }
  }
  const next: SyncStateV2 = {
    ...state,
    skills: { ...state.skills, [input.skillId]: progress },
    dailyLog: { ...state.dailyLog, [day]: { ...log, reps: log.reps + 1, correct: log.correct + (input.status === "correct" ? 1 : 0) } },
    recovery
  };
  return { state: next, outcome, conceptDelta: info ? conceptDeltaFor(outcome.progress, info.conceptId, input.skillId) : null };
}

export function markLessonDone(state: SyncStateV2, skillId: string, now: number): SyncStateV2 {
  const prev = state.skills[skillId] ?? newSkillProgress();
  if (prev.lessonDone) return state;
  const day = localDayKey(now);
  const log = state.dailyLog[day] ?? { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
  return {
    ...state,
    skills: { ...state.skills, [skillId]: { ...prev, lessonDone: true, stage: prev.stage === 0 ? 1 : prev.stage } },
    dailyLog: { ...state.dailyLog, [day]: { ...log, lessons: log.lessons + 1 } }
  };
}

export function addSprint(state: SyncStateV2, now: number): SyncStateV2 {
  const day = localDayKey(now);
  const log = state.dailyLog[day] ?? { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
  return { ...state, dailyLog: { ...state.dailyLog, [day]: { ...log, sprints: log.sprints + 1 } } };
}

export function addPin(state: SyncStateV2, pin: Pin): SyncStateV2 {
  return { ...state, pins: [pin, ...state.pins.filter((p) => p.id !== pin.id)].slice(0, 100) };
}

/** `?review=SKILL:SEED` deep link (the only form the event schema accepts). */
export function reviewLink(skillId: string, seed: number): string {
  return `?review=${encodeURIComponent(skillId)}:${seed}`;
}

export function topMisconception(p: SkillProgress | undefined): string {
  if (!p) return "";
  return Object.entries(p.misconceptions).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? "";
}

export function topWatchouts(state: SyncStateV2, limit = 4): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const sk of Object.values(state.skills)) for (const [tag, n] of Object.entries(sk.misconceptions)) counts.set(tag, (counts.get(tag) ?? 0) + n);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || (a.tag < b.tag ? -1 : 1))
    .slice(0, limit);
}

/** `common_sign_error` → "Common sign error" when a course has no label for the tag. */
export function humanizeTag(tag: string): string {
  const s = tag.replace(/[_-]+/g, " ").trim();
  return s ? s[0]!.toUpperCase() + s.slice(1) : tag;
}

// ------------------------------------------------------------------ unit access

export function accessUnits(config: CourseConfig): AccessUnit[] {
  return config.units.map((u) => ({
    id: u.id,
    number: u.number,
    prereqUnits: u.prereqUnits,
    conceptIds: [...new Set(u.skills.map((s) => s.conceptId))],
    gateAssessmentId: u.gateAssessmentId
  }));
}

export function computeAccess(config: CourseConfig, role: Role, boot: BootstrapCache, state: SyncStateV2): UnitAccess[] {
  return resolveUnitAccess({
    subject: config.subject,
    units: accessUnits(config),
    unitGating: config.unitGating,
    role,
    overrides: boot.unitOverrides,
    attempts: boot.recentAttempts,
    usedChallenges: boot.usedChallenges,
    conceptMastery: boot.conceptMastery,
    diagnosticUnitPct: diagnosticUnitPct(config, state),
    placementOpened: placementOpened(state),
    ...(config.diagnostic ? { diagnosticUnlocksUnits: config.diagnostic.unlocksUnits } : {}),
    recovery: state.recovery
  });
}

/** Open skills from unlocked units, the pool for warm-ups, interleaving and drill spirals. */
export function unlockedCandidates(config: CourseConfig, access: readonly UnitAccess[]): SkillCandidate[] {
  const open = new Set(access.filter((a) => a.unlocked).map((a) => a.unitId));
  const held = lockedSkills(config, access);
  const out: SkillCandidate[] = [];
  for (const u of config.units) {
    if (!open.has(u.id)) continue;
    if (u.number === 0 && !config.spiral.includeUnit0InSpiral) continue;
    for (const s of u.skills) if (!held.has(s.id)) out.push({ skillId: s.id, unitId: u.id });
  }
  return out;
}

/**
 * Stuck-student alerts (§4C): one `gate_stuck` Pin per gate when the failed-retake count reaches the threshold.
 * Event ids are deterministic, so a re-sent alert is ignored server-side; `alreadySent` avoids re-queueing locally.
 */
export function pendingTutorAlerts(input: {
  config: CourseConfig;
  attempts: readonly AttemptSummary[];
  userId: string;
  now: number;
  alreadySent: readonly string[];
  device?: "Desktop" | "Phone";
  /** Local state, for the missed skills on the newest failed attempt (saved test records). */
  state?: SyncStateV2;
}): LearningEvent[] {
  const g = input.config.unitGating;
  const out: LearningEvent[] = [];
  for (const u of input.config.units) {
    const assessmentId = u.gateAssessmentId ?? u.id;
    const attempts = input.attempts.filter((a) => a.assessmentId === assessmentId);
    if (!shouldAlertTutor({ attempts, passPct: g.defaultPassPct, alertAfterFailedRetakes: g.tutorAlertAfterFailedRetakes })) continue;
    const ev = buildGateStuckPin({
      userId: input.userId,
      courseId: input.config.id,
      unitId: u.id,
      assessmentId,
      missedSkills: input.state ? latestMissedSkills(input.state, assessmentId) : [],
      failedRetakes: g.tutorAlertAfterFailedRetakes,
      now: input.now,
      ...(input.device ? { device: input.device } : {})
    });
    if (ev.eventId && !input.alreadySent.includes(ev.eventId)) out.push(ev);
  }
  return out;
}
