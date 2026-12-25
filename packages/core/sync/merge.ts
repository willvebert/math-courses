/**
 * Monotonic conflict merge for `SyncStateV2` (409 resolution, multi-device, backup import).
 *
 * Ported from v1 `mergeStates()` with one deliberate change: v2 mastery can go DOWN (a missed spiral re-check
 * lapses a skill to Stage 1), so stage / FSRS / streak come from the record with the newer activity instead of
 * taking a max. Counters (reps, correct, best streak, misconception tallies) stay max-merged.
 */
import {
  SkillProgressSchema,
  SyncStateV2Schema,
  type FSRSState,
  type Pin,
  type RecoveryChecklist,
  type SkillProgress,
  type SyncStateV2,
  type TimingLadderEntry
} from "@vdm/contracts";

export type CourseMeta = Record<string, unknown> & {
  currentUnit: string;
  weeklyGoal: string;
  weeklyGoalUpdatedAt: number;
  onboardingDone: boolean;
  testFormat: "digital" | "paper";
};

export function defaultMeta(firstUnitId = ""): CourseMeta {
  return { currentUnit: firstUnitId, weeklyGoal: "", weeklyGoalUpdatedAt: 0, onboardingDone: false, testFormat: "digital" };
}

const n = (v: unknown): number => (Number.isFinite(Number(v)) ? Number(v) : 0);

function activityAt(s: SkillProgress): number {
  return Math.max(n(s.lastSeen), n(s.fsrs.lastReviewAt));
}

export function mergeSkill(a: SkillProgress | undefined, b: SkillProgress | undefined): SkillProgress {
  if (!a) return b as SkillProgress;
  if (!b) return a;
  const ta = activityAt(a);
  const tb = activityAt(b);
  const newer = ta > tb || (ta === tb && a.reps >= b.reps) ? a : b;
  const misconceptions: Record<string, number> = {};
  for (const k of new Set([...Object.keys(a.misconceptions), ...Object.keys(b.misconceptions)])) {
    misconceptions[k] = Math.max(a.misconceptions[k] ?? 0, b.misconceptions[k] ?? 0);
  }
  return SkillProgressSchema.parse({
    ...newer,
    reps: Math.max(a.reps, b.reps),
    correct: Math.max(a.correct, b.correct),
    bestStreak: Math.max(a.bestStreak, b.bestStreak, a.streak, b.streak),
    lastSeen: Math.max(n(a.lastSeen), n(b.lastSeen)) || null,
    lessonDone: a.lessonDone || b.lessonDone,
    ...(a.proofBuilt || b.proofBuilt ? { proofBuilt: true } : {}),
    misconceptions
  });
}

function mergePins(local: Pin[], remote: Pin[]): Pin[] {
  const map = new Map<string, Pin>();
  for (const p of [...remote, ...local]) {
    const key = p.id || `${p.skillId}:${p.seed ?? ""}`;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, { ...p });
      continue;
    }
    map.set(key, {
      ...prev,
      ...p,
      resolved: prev.resolved || p.resolved,
      resolvedAt: Math.max(n(prev.resolvedAt), n(p.resolvedAt)) || null,
      note: p.createdAt >= prev.createdAt ? p.note || prev.note : prev.note || p.note
    });
  }
  return Array.from(map.values()).sort((x, y) => y.createdAt - x.createdAt);
}

function mergeRecovery(a: RecoveryChecklist | undefined, b: RecoveryChecklist | undefined): RecoveryChecklist {
  if (!a) return b as RecoveryChecklist;
  if (!b) return a;
  if (a.sourceAttemptId !== b.sourceAttemptId) return a.createdAt >= b.createdAt ? a : b;
  const done = new Map(b.items.map((i) => [i.skillId, i.completedReps]));
  return { ...a, items: a.items.map((i) => ({ ...i, completedReps: Math.max(i.completedReps, done.get(i.skillId) ?? 0) })) };
}

function newerByField(local: Record<string, unknown>, remote: Record<string, unknown>, field: string): Record<string, unknown> {
  const out: Record<string, unknown> = { ...remote };
  for (const [k, lv] of Object.entries(local)) {
    const rv = out[k] as Record<string, unknown> | undefined;
    const lt = n((lv as Record<string, unknown> | null)?.[field]);
    if (!rv || lt >= n(rv[field])) out[k] = lv;
  }
  return out;
}

export function mergeStates(localRaw: SyncStateV2, remoteRaw: SyncStateV2): SyncStateV2 {
  const local = SyncStateV2Schema.parse(localRaw);
  const remote = SyncStateV2Schema.parse(remoteRaw);

  const skills: Record<string, SkillProgress> = {};
  for (const id of new Set([...Object.keys(local.skills), ...Object.keys(remote.skills)])) skills[id] = mergeSkill(local.skills[id], remote.skills[id]);

  const dailyLog: SyncStateV2["dailyLog"] = {};
  for (const d of new Set([...Object.keys(local.dailyLog), ...Object.keys(remote.dailyLog)])) {
    const l = local.dailyLog[d];
    const r = remote.dailyLog[d];
    dailyLog[d] = {
      reps: Math.max(l?.reps ?? 0, r?.reps ?? 0),
      correct: Math.max(l?.correct ?? 0, r?.correct ?? 0),
      minutes: Math.max(l?.minutes ?? 0, r?.minutes ?? 0),
      lessons: Math.max(l?.lessons ?? 0, r?.lessons ?? 0),
      sprints: Math.max(l?.sprints ?? 0, r?.sprints ?? 0)
    };
  }

  const tests: Record<string, unknown> = { ...remote.tests };
  for (const [k, lt] of Object.entries(local.tests)) {
    const rt = tests[k] as Record<string, unknown> | undefined;
    const l = lt as Record<string, unknown>;
    if (!rt) tests[k] = lt;
    else {
      const lTime = n(l.recordedAt);
      const rTime = n(rt.recordedAt);
      if (lTime > rTime || (lTime === rTime && n(l.score) >= n(rt.score))) tests[k] = lt;
    }
  }

function mergeFormulaCard(a: FSRSState | undefined, b: FSRSState | undefined): FSRSState {
  if (!a) return b as FSRSState;
  if (!b) return a;
  const ta = n(a.lastReviewAt);
  const tb = n(b.lastReviewAt);
  const newer = ta > tb || (ta === tb && a.reps >= b.reps) ? a : b;
  return { ...newer, reps: Math.max(a.reps, b.reps), lapses: Math.max(a.lapses, b.lapses) };
}

function mergeLadderEntry(a: TimingLadderEntry | undefined, b: TimingLadderEntry | undefined): TimingLadderEntry {
  if (!a) return b as TimingLadderEntry;
  if (!b) return a;
  return a.updatedAt >= b.updatedAt ? a : b;
}

  const recovery: SyncStateV2["recovery"] = {};
  for (const u of new Set([...Object.keys(local.recovery), ...Object.keys(remote.recovery)])) recovery[u] = mergeRecovery(local.recovery[u], remote.recovery[u]);

  const formulaDeck: SyncStateV2["formulaDeck"] = {};
  for (const k of new Set([...Object.keys(local.formulaDeck), ...Object.keys(remote.formulaDeck)])) {
    formulaDeck[k] = mergeFormulaCard(local.formulaDeck[k], remote.formulaDeck[k]);
  }

  const timingLadder: SyncStateV2["timingLadder"] = {};
  for (const k of new Set([...Object.keys(local.timingLadder), ...Object.keys(remote.timingLadder)])) {
    timingLadder[k] = mergeLadderEntry(local.timingLadder[k], remote.timingLadder[k]);
  }

  const attemptPlan =
    local.attemptPlan && remote.attemptPlan
      ? local.attemptPlan.updatedAt >= remote.attemptPlan.updatedAt
        ? local.attemptPlan
        : remote.attemptPlan
      : (local.attemptPlan ?? remote.attemptPlan);

  const preferences: SyncStateV2["preferences"] = {
    ...remote.preferences,
    ...local.preferences,
    ...(local.preferences.calcPreference ?? remote.preferences.calcPreference
      ? { calcPreference: local.preferences.calcPreference ?? remote.preferences.calcPreference }
      : {}),
    ...(local.preferences.testMode ?? remote.preferences.testMode
      ? { testMode: local.preferences.testMode ?? remote.preferences.testMode }
      : {})
  };

  return {
    schemaVersion: 2,
    skills,
    dailyLog,
    pins: mergePins(local.pins, remote.pins),
    tests,
    inProgress: newerByField(local.inProgress, remote.inProgress, "updatedAt"),
    seenBankIds: Array.from(new Set([...remote.seenBankIds, ...local.seenBankIds])),
    recovery,
    formulaDeck,
    preferences,
    attemptPlan,
    timingLadder,
    _sync: {
      revision: Math.max(local._sync.revision, remote._sync.revision),
      updatedAt: Math.max(local._sync.updatedAt, remote._sync.updatedAt),
      dirty: local._sync.dirty
    }
  };
}

/** Meta merge (v1 rules): newest weekly goal wins; local wins for preferences; unknown keys are kept. */
export function mergeMeta(localRaw: Record<string, unknown> | null | undefined, remoteRaw: Record<string, unknown> | null | undefined, firstUnitId = ""): CourseMeta {
  const def = defaultMeta(firstUnitId);
  const l = localRaw ?? {};
  const r = remoteRaw ?? {};
  const lTs = n(l.weeklyGoalUpdatedAt);
  const rTs = n(r.weeklyGoalUpdatedAt);
  let weeklyGoal: string;
  if (rTs > lTs) weeklyGoal = String(r.weeklyGoal ?? "");
  else if (lTs > rTs) weeklyGoal = String(l.weeklyGoal ?? "");
  else weeklyGoal = r.weeklyGoal !== undefined && r.weeklyGoal !== "" ? String(r.weeklyGoal) : String(l.weeklyGoal ?? "");
  const fmt = (v: unknown) => (v === "paper" || v === "digital" ? v : null);
  return {
    ...r,
    ...l,
    currentUnit: String(l.currentUnit || r.currentUnit || def.currentUnit),
    weeklyGoal,
    weeklyGoalUpdatedAt: Math.max(lTs, rTs),
    onboardingDone: Boolean(l.onboardingDone || r.onboardingDone),
    testFormat: fmt(l.testFormat) ?? fmt(r.testFormat) ?? def.testFormat
  };
}

/** Server copy without `_sync` (what `PUT /state` stores). */
export function stripSyncMeta(state: SyncStateV2): Omit<SyncStateV2, "_sync"> {
  const { _sync: _ignored, ...rest } = SyncStateV2Schema.parse(state);
  return rest;
}
