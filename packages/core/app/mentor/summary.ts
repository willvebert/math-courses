/**
 * Pure Mentor View summaries over a staff snapshot: KPIs, the 7-day strip, skill rows that keep Proficient
 * (Stage 2) apart from Verified Mastered (Stage 3), the student's exact unit access, and the pin queue
 * (student pins plus "stuck" alerts worked out from the unit checks, so an alert ends when the check is passed).
 */
import { migrateSyncState, type AttemptSummary, type CourseConfig, type SyncStateV2 } from "@vdm/contracts";
import { emptyBootstrapCache, type BootstrapCache } from "../../sync/client.ts";
import { computeAccess, topMisconception } from "../../learn/progress.ts";
import type { StudentSnapshot, UnitCheckStatus } from "./staff-api.ts";

const DAY = 86_400_000;

export const STAGE_LABEL = ["Not started", "Learning", "Proficient", "Verified"] as const;
export const STAGE_PILL = ["pill-slate", "pill-slate", "pill-amber", "pill-teal"] as const;

export interface SkillRow {
  skillId: string;
  title: string;
  unitId: string;
  stage: 0 | 1 | 2 | 3;
  reps: number;
  accuracy: number | null;
  topMisconception: string;
  lastSeen: number | null;
  dueAt: number | null;
  pendingColdChecks: number;
  needsReview: boolean;
}

export interface DayCell {
  date: string;
  label: string;
  reps: number;
  lessons: number;
  active: boolean;
}

export interface QueuePin {
  id: string;
  source: "student" | "gate_stuck";
  skillId: string;
  seed: number | null;
  note: string;
  createdAt: number;
  /** Student pins can be resolved; stuck alerts end when the check is passed or a tutor clears them. */
  resolvable: boolean;
  missedSkills: string[];
  unitId: string;
  /** Set on stuck alerts: the check to clear. */
  assessmentId?: string;
}

export interface BandPaceRow {
  band: "early" | "middle" | "late";
  label: string;
  items: number;
  medianSeconds: number | null;
  budgetSeconds: number;
}

export interface FrontierSkillRow {
  skillId: string;
  title: string;
  stage: 0 | 1 | 2 | 3;
}

export interface TestPrepSummary {
  attemptPlan: SyncStateV2["attemptPlan"];
  latestMock: {
    assessmentId: string;
    score: number;
    total: number;
    answered: number;
    quickOrBlankGuesses: number;
    timeLeftSeconds: number | null;
    followedPlan: boolean | null;
  } | null;
  bandPace: BandPaceRow[];
  frontier: FrontierSkillRow[];
  ladderCounts: [number, number, number, number];
  ladderTracked: Array<{ skillId: string; stage: number; medianSeconds: number | null }>;
  preferences: SyncStateV2["preferences"];
}

export interface MentorSummary {
  state: SyncStateV2;
  activeDays7: number;
  days: DayCell[];
  skills: SkillRow[];
  proficient: number;
  verified: number;
  learning: number;
  /** Verified skills whose FSRS review is due: worth a quick tune-up on the next call. */
  tuneUps: SkillRow[];
  failedChecks: FailedCheck[];
  pins: QueuePin[];
  resolvedPins: SyncStateV2["pins"];
  testPrep: TestPrepSummary | null;
}

function utcDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function snapshotState(config: CourseConfig, snap: Pick<StudentSnapshot, "state">): SyncStateV2 {
  const valid = new Set(config.units.flatMap((u) => u.skills.map((s) => s.id)));
  return migrateSyncState(snap.state, { validSkillIds: valid });
}

export interface FailedCheck extends UnitCheckStatus {
  title: string;
  missedSkills: string[];
  /** The newest failed try, when the snapshot still carries it. */
  attemptId: string | null;
}

/** Unit checks tried and not yet passed, stuck ones first, then newest failure first. */
export function failedChecks(config: CourseConfig, snap: Pick<StudentSnapshot, "attempts" | "unitChecks">): FailedCheck[] {
  return (snap.unitChecks ?? [])
    .filter((c) => !c.passed && c.failedTries > 0)
    .map((c) => {
      const last = snap.attempts.find((a) => a.assessmentId === c.assessmentId && a.mode === "standard" && !a.passedGate);
      return {
        ...c,
        title: config.assessments.find((a) => a.id === c.assessmentId)?.title ?? c.assessmentId,
        missedSkills: last ? [...new Set(last.items.filter((i) => !i.ok).map((i) => i.s))].sort() : [],
        attemptId: last?.id ?? null
      };
    })
    .sort((a, b) => Number(b.stuck) - Number(a.stuck) || (b.lastFailedAt ?? 0) - (a.lastFailedAt ?? 0));
}

function stuckPins(config: CourseConfig, checks: readonly FailedCheck[]): QueuePin[] {
  return checks
    .filter((c) => c.stuck)
    .map((c) => ({
      id: `stuck:${c.assessmentId}`,
      source: "gate_stuck" as const,
      skillId: c.missedSkills[0] ?? "",
      seed: null,
      note: `Failed ${c.failedTries} times.${c.missedSkills.length ? ` Missed: ${c.missedSkills.join(", ")}.` : ""}`,
      createdAt: c.lastFailedAt ?? 0,
      resolvable: false,
      missedSkills: c.missedSkills,
      unitId: config.units.find((u) => (u.gateAssessmentId ?? u.id) === c.assessmentId)?.id ?? c.assessmentId,
      assessmentId: c.assessmentId
    }));
}

const STALE_GOAL_DAYS = 7;

/** Whole days since the goal was set, and whether it is old enough to need another look. */
export function goalAge(updatedAt: number | null | undefined, now: number): { days: number; stale: boolean } | null {
  if (!updatedAt) return null;
  const days = Math.max(0, Math.floor((now - updatedAt) / DAY));
  return { days, stale: days >= STALE_GOAL_DAYS };
}

/** Days with practice or lessons from the (UTC) day the goal was set through today. */
export function activeDaysSince(state: Pick<SyncStateV2, "dailyLog">, since: number): number {
  const from = utcDay(since);
  return Object.entries(state.dailyLog).filter(([day, e]) => day >= from && (e.reps > 0 || e.minutes > 0 || e.lessons > 0)).length;
}

export function summarize(config: CourseConfig, snap: StudentSnapshot, now: number): MentorSummary {
  const state = snapshotState(config, snap);
  const days: DayCell[] = [];
  let activeDays7 = 0;
  for (let d = 6; d >= 0; d--) {
    const t = now - d * DAY;
    const key = utcDay(t);
    const e = state.dailyLog[key];
    const active = !!e && (e.reps > 0 || e.minutes > 0 || e.lessons > 0);
    if (active) activeDays7++;
    days.push({
      date: key,
      label: new Date(t).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      reps: e?.reps ?? 0,
      lessons: e?.lessons ?? 0,
      active
    });
  }

  const skills: SkillRow[] = [];
  for (const u of config.units) {
    for (const s of u.skills) {
      const p = state.skills[s.id];
      if (!p) continue;
      skills.push({
        skillId: s.id,
        title: s.title,
        unitId: u.id,
        stage: p.stage,
        reps: p.reps,
        accuracy: p.reps > 0 ? p.correct / p.reps : null,
        topMisconception: topMisconception(p),
        lastSeen: p.lastSeen,
        dueAt: p.fsrs.dueAt,
        pendingColdChecks: p.pendingColdChecks,
        needsReview: p.needsReview
      });
    }
  }

  const student: QueuePin[] = state.pins
    .filter((p) => !p.resolved)
    .map((p) => ({
      id: p.id,
      source: p.reason === "gate_stuck" ? ("gate_stuck" as const) : ("student" as const),
      skillId: p.skillId,
      seed: p.seed,
      note: p.note,
      createdAt: p.createdAt,
      resolvable: true,
      missedSkills: [],
      unitId: ""
    }));
  const failed = failedChecks(config, snap);
  // Stuck alerts first: their date is the last failed try, which can be older than a student's pins.
  const pins = [...stuckPins(config, failed), ...student.sort((a, b) => b.createdAt - a.createdAt)];

function medianVal(xs: readonly number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function summarizeTestPrep(config: CourseConfig, snap: StudentSnapshot, state: SyncStateV2): TestPrepSummary | null {
  const f = config.features;
  const hasSkillGraph = config.units.some((u) => u.skills.some((s) => (s.prereqSkills?.length ?? 0) > 0));
  if (!f?.attemptPlan && !f?.timingLadder && !hasSkillGraph) return null;

  const mockIds = new Set(config.assessments.filter((a) => a.type === "mock-exam").map((a) => a.id));
  const latestMockAttempt = snap.attempts.find((a) => mockIds.has(a.assessmentId)) ?? null;
  const mockAssessment = latestMockAttempt ? config.assessments.find((a) => a.id === latestMockAttempt.assessmentId) : null;

  /** The student's own limits and pace targets, with the extra time that test was taken under. */
  const timeMult = latestMockAttempt?.timeMult ?? 1;

  let latestMock: TestPrepSummary["latestMock"] = null;
  const bands = [
    { band: "early" as const, label: "Early (Q1–14)", lo: 1, hi: 14, budgetSeconds: 50 },
    { band: "middle" as const, label: "Middle (Q15–28)", lo: 15, hi: 28, budgetSeconds: 65 },
    { band: "late" as const, label: "Late (Q29+)", lo: 29, hi: 99, budgetSeconds: 80 }
  ];
  const bandPace: BandPaceRow[] = bands.map((b) => {
    const secs = latestMockAttempt
      ? latestMockAttempt.items
          .map((it, idx) => ({ pos: idx + 1, ms: it.ms }))
          .filter((r) => r.pos >= b.lo && r.pos <= b.hi && r.ms > 0)
          .map((r) => r.ms / 1000)
      : [];
    return { band: b.band, label: b.label, items: secs.length, medianSeconds: medianVal(secs), budgetSeconds: Math.round(b.budgetSeconds * timeMult) };
  });

  if (latestMockAttempt) {
    const quickOrBlankGuesses = latestMockAttempt.items.filter((it) => !it.a.trim() || it.ms < 10_000).length;
    const answered = latestMockAttempt.items.length - quickOrBlankGuesses;
    const limitSec = mockAssessment?.timeLimitMinutes ? mockAssessment.timeLimitMinutes * 60 * timeMult : null;
    const timeLeftSeconds = limitSec !== null ? Math.max(0, limitSec - Math.round(latestMockAttempt.elapsedMs / 1000)) : null;
    const followedPlan = state.attemptPlan ? Math.abs(answered - state.attemptPlan.attempt) <= 2 : null;
    latestMock = {
      assessmentId: latestMockAttempt.assessmentId,
      score: latestMockAttempt.score,
      total: latestMockAttempt.total,
      answered,
      quickOrBlankGuesses,
      timeLeftSeconds,
      followedPlan
    };
  }

  // Ready-to-learn frontier: every skill whose prereqSkills are Stage 2+ and not yet Verified (Stage 3).
  const frontier: FrontierSkillRow[] = [];
  for (const u of config.units) {
    for (const sk of u.skills) {
      const stage = state.skills[sk.id]?.stage ?? 0;
      if (stage >= 3) continue;
      const prereqs = sk.prereqSkills ?? [];
      if (prereqs.every((p) => (state.skills[p]?.stage ?? 0) >= 2)) {
        frontier.push({ skillId: sk.id, title: sk.title, stage });
      }
    }
  }

  const ladderCounts: [number, number, number, number] = [0, 0, 0, 0];
  const ladderTracked: Array<{ skillId: string; stage: number; medianSeconds: number | null }> = [];
  for (const [skillId, entry] of Object.entries(state.timingLadder)) {
    const st = Math.max(0, Math.min(3, Math.trunc(entry.stage))) as 0 | 1 | 2 | 3;
    ladderCounts[st] += 1;
    ladderTracked.push({ skillId, stage: st, medianSeconds: medianVal(entry.recentSeconds) });
  }
  ladderTracked.sort((a, b) => a.skillId.localeCompare(b.skillId));

  return {
    attemptPlan: state.attemptPlan,
    latestMock,
    bandPace,
    frontier,
    ladderCounts,
    ladderTracked,
    preferences: state.preferences
  };
}

  return {
    state,
    activeDays7,
    days,
    skills,
    proficient: skills.filter((s) => s.stage === 2).length,
    verified: skills.filter((s) => s.stage === 3).length,
    learning: skills.filter((s) => s.stage === 1).length,
    tuneUps: skills.filter((s) => s.stage === 3 && s.dueAt !== null && s.dueAt <= now).sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0)),
    failedChecks: failed,
    pins,
    resolvedPins: state.pins.filter((p) => p.resolved).sort((a, b) => (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0)),
    testPrep: summarizeTestPrep(config, snap, state)
  };
}

/** The bootstrap cache the student's own client would build, from what the snapshot carries. */
export function snapshotBoot(snap: StudentSnapshot): BootstrapCache {
  const attempts: AttemptSummary[] = snap.attempts.map((a) => ({
    id: a.id,
    assessmentId: a.assessmentId,
    form: a.form,
    mode: a.mode,
    pct: a.pct,
    passedGate: a.passedGate,
    createdAt: a.createdAt
  }));
  return {
    ...emptyBootstrapCache(),
    unitOverrides: snap.unitOverrides.map((o) => ({ ...o })),
    usedChallenges: [...new Set(snap.attempts.filter((a) => a.mode === "challenge").map((a) => a.assessmentId))],
    recentAttempts: attempts,
    fetchedAt: snap.updatedAt
  };
}

/**
 * The student's exact lock state (role "student", so staff bypass does not apply). The snapshot has no
 * cross-course concept rows, so a unit opened only by mastery in another course shows as locked here.
 */
export function studentAccess(config: CourseConfig, snap: StudentSnapshot, state: SyncStateV2) {
  return computeAccess(config, "student", snapshotBoot(snap), state);
}
