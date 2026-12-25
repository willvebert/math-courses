/** Builds the student's study plan by test date from their latest results (the rules are in `@vdm/math-kernel`). */
import type { CourseConfig, CourseModule, Role, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { buildTestDatePlan, type PlanBucket, type TestDatePlan } from "@vdm/math-kernel";
import { testRecords } from "../exam/records.ts";
import type { BootstrapCache } from "../sync/client.ts";
import { localDayKey } from "./progress.ts";

const DAY = 86_400_000;
/** Time to look over a practice test afterwards. */
const MOCK_REVIEW_MIN = 5;
const UNIT_CHECK_MIN = 24;

const dayNumber = (key: string): number => {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
};

/** Whole calendar days from today to a `YYYY-MM-DD` date (negative once it has passed). */
export function daysUntil(testDate: string, now: number): number {
  return dayNumber(testDate) - dayNumber(localDayKey(now));
}

/** The one target score: the saved goal, else the target from Study Setup, else the course's default. */
export function planTarget(config: CourseConfig, data: { boot: Pick<BootstrapCache, "goals">; state: Pick<SyncStateV2, "attemptPlan"> }): number | null {
  const t = config.targetScore;
  if (!t) return null;
  const saved = data.boot.goals?.targetScore ?? data.state.attemptPlan?.targetScale ?? t.default;
  return Math.max(t.min, Math.min(t.max, saved));
}

/** Where each skill stands: proficient ones are done; ones missed on their latest test, or often missed in practice, are weak. */
export function planBuckets(config: CourseConfig, state: SyncStateV2): Record<string, PlanBucket> {
  const missed = new Map<string, boolean>();
  for (const r of testRecords(state)) {
    const seen = new Map<string, { ok: number; n: number }>();
    for (const it of r.items) {
      const t = seen.get(it.s) ?? { ok: 0, n: 0 };
      seen.set(it.s, { ok: t.ok + (it.ok ? 1 : 0), n: t.n + 1 });
    }
    // Newest first, so the first record that has a skill is its latest.
    for (const [id, t] of seen) if (!missed.has(id)) missed.set(id, t.ok / t.n <= 0.5);
  }
  const out: Record<string, PlanBucket> = {};
  for (const s of config.units.flatMap((u) => u.skills)) {
    const p = state.skills[s.id];
    const recent = p?.recent ?? [];
    const shaky = recent.length >= 4 && recent.filter(Boolean).length / recent.length < 0.6;
    if (p && p.stage >= 2 && !p.needsReview) out[s.id] = "mastered";
    else if (p?.needsReview || shaky || missed.get(s.id)) out[s.id] = "weak";
    else out[s.id] = p && (p.reps > 0 || p.lessonDone) ? "started" : "untested";
  }
  return out;
}

export interface StudyPlanData {
  state: SyncStateV2;
  boot: BootstrapCache;
  access: readonly UnitAccess[];
}

/** The plan, or null when there is no test date ahead. */
export function studyPlan(module: CourseModule, data: StudyPlanData, now: number, role: Role = "student"): TestDatePlan | null {
  const { config, studyPlan: info } = module;
  const date = data.boot.goals?.testDate;
  const target = planTarget(config, data);
  const pacing = config.pacing;
  if (!info || !date || target === null || !pacing?.timeBudgetMin) return null;
  const daysLeft = daysUntil(date, now);
  if (daysLeft < 0) return null;

  const mocks = config.assessments.filter((a) => a.type === "mock-exam");
  const mockIds = new Set(mocks.map((a) => a.id));
  const since = (hit: (a: BootstrapCache["recentAttempts"][number]) => boolean): number | null => {
    const at = Math.max(...data.boot.recentAttempts.filter(hit).map((a) => a.createdAt), 0);
    return at > 0 ? Math.max(0, dayNumber(localDayKey(now)) - dayNumber(localDayKey(at))) : null;
  };
  const buckets = planBuckets(config, data.state);
  const access = new Map(data.access.map((a) => [a.unitId, a]));
  const time = data.boot.accommodations.timeMultiplier;
  const labsBelow = config.testDatePlan?.labsOptionalBelowWeeks;

  return buildTestDatePlan({
    daysLeft,
    targetScore: target,
    units: config.units.map((u) => {
      const a = access.get(u.id);
      return { id: u.id, prereqUnits: u.prereqUnits ?? [], finished: role !== "student" || !!a?.finished, open: !!a?.unlocked, held: a?.reason === "override-locked" };
    }),
    skills: config.units.flatMap((u) =>
      u.skills.flatMap((s) => {
        const k = info.skills[s.id];
        if (!k) return [];
        return [{ id: s.id, unitId: u.id, ...k, lessonDone: !!data.state.skills[s.id]?.lessonDone, bucket: buckets[s.id] ?? "untested", ...(s.skillGate ? { skillGate: s.skillGate } : {}) }];
      })
    ),
    daysSinceMock: since((a) => mockIds.has(a.assessmentId)),
    daysSincePlacement: since((a) => a.mode === "diagnostic"),
    config: {
      daysPerWeek: pacing.daysPerWeek,
      dailyTargetMinutes: pacing.dailyTargetMinutes,
      stretchThreshold: config.testDatePlan?.stretchTargetThreshold ?? config.targetScore!.stretchThreshold,
      ...(labsBelow !== undefined ? { labsOptionalBelowWeeks: labsBelow } : {}),
      timeBudgetMin: pacing.timeBudgetMin,
      unitCheckMinutes: Math.round(UNIT_CHECK_MIN * time),
      mockMinutes: Math.round((mocks[0]?.timeLimitMinutes ?? 0) * time) + MOCK_REVIEW_MIN
    }
  });
}
