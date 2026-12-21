/**
 * Backward test-date study plan (SAT PRD §8–9): minute-based, target-score aware, DAG/early-access/skill-gate
 * aware, with Hack Card insertion, advisory gates on short runways, a student-visible cut list and a replan diff.
 * Pure and deterministic: the same inputs always yield the same plan.
 */
export type PlanBucket = "weak" | "retention" | "untested" | "mastered";
export type PlanTier = "core" | "stretch";

export const BUCKET_WEIGHT: Record<Exclude<PlanBucket, "mastered">, number> = { weak: 130, retention: 65, untested: 30 };

export interface PlanSkill {
  id: string;
  unitId: string;
  tier: PlanTier;
  lesson: "full" | "lean";
  microLab: boolean;
  /** Official exam share of the skill's domain (0–1); weights priority. */
  domainShare: number;
  bucket: PlanBucket;
  earlyAccess?: { prereqUnits: string[] };
  skillGate?: { requiresUnits: string[] };
  teachesCards?: string[];
  requiresCards?: string[] | "all";
  /** Post-Test Error Audit tallies; concept gaps (`c`) raise priority. */
  errors?: { c?: number; a?: number; r?: number; t?: number };
}

export interface PlanUnit {
  id: string;
  /** In curriculum order. */
  prereqUnits: string[];
}

export interface PlanConfig {
  daysPerWeek: number;
  dailyTargetMinutes: number;
  defaultWeeks: number;
  minWeeks: number;
  bufferDaysBeforeTest: number;
  advisoryBelowWeeks?: number;
  labsOptionalBelowWeeks?: number;
  checkpointEveryWeeks?: number;
  stretchThreshold: number;
  timeBudgetMin: { warmUp: number; lessonFull: number; lessonLean: number; hackCard: number; microLab: number; practiceReps: number };
  /** Minutes for a unit check day (default warm-up + 24). */
  unitCheckMinutes?: number;
}

export interface PlanInput {
  now: number;
  /** Epoch ms of the test; omit/null for the default-weeks fallback. */
  testDate?: number | null;
  targetScore: number;
  units: readonly PlanUnit[];
  skills: readonly PlanSkill[];
  /** Units already open/passed/tested-out at plan time. */
  doneUnits?: readonly string[];
  /** Cards already seen (see `seenCardIds`). */
  seenCards?: readonly string[];
  cardIds?: readonly string[];
  config: PlanConfig;
}

export type PlanItemKind = "skill" | "hack-card" | "unit-check" | "checkpoint" | "mock" | "review";
export interface PlanItem {
  kind: PlanItemKind;
  /** Skill id, card id, unit id, or checkpoint/mock label. */
  id: string;
  minutes: number;
  /** Why this is here (Home "Why this?"). */
  why: string;
}
export interface PlanDay {
  /** 1-based study-day index. */
  day: number;
  week: number;
  minutes: number;
  items: PlanItem[];
}
export type CutReason = "no-time" | "prereq-cut" | "stretch-below-target" | "review-only-runway";
export interface PlanCut {
  skillId: string;
  reason: CutReason;
  text: string;
}
export interface TestDatePlan {
  mode: "full" | "short" | "review-only";
  weeks: number;
  studyDays: number;
  budgetMinutes: number;
  usedMinutes: number;
  /** Gates are advisory (short runway). */
  advisory: boolean;
  labsOptional: boolean;
  days: PlanDay[];
  scheduledSkills: string[];
  cuts: PlanCut[];
}

const DAY = 86_400_000;

export function planWeeks(now: number, testDate: number | null | undefined, defaultWeeks: number): number {
  if (testDate == null) return defaultWeeks;
  return Math.max(0, Math.floor((testDate - now) / (7 * DAY)));
}

export function buildTestDatePlan(input: PlanInput): TestDatePlan {
  const { config: cfg } = input;
  const weeks = planWeeks(input.now, input.testDate, cfg.defaultWeeks);
  const hasDate = input.testDate != null;
  const advisory = hasDate && cfg.advisoryBelowWeeks !== undefined && weeks < cfg.advisoryBelowWeeks;
  const labsOptional = hasDate && cfg.labsOptionalBelowWeeks !== undefined && weeks < cfg.labsOptionalBelowWeeks;
  const reviewOnly = hasDate && weeks < cfg.minWeeks;

  const totalDays = hasDate ? Math.max(0, Math.ceil(((input.testDate as number) - input.now) / DAY)) : weeks * 7;
  const buffer = hasDate ? cfg.bufferDaysBeforeTest : 0;
  const checkpoints = cfg.checkpointEveryWeeks ? Math.floor((weeks - 1) / cfg.checkpointEveryWeeks) : 0;
  const rawDays = Math.floor((totalDays / 7) * cfg.daysPerWeek);
  const studyDays = Math.max(0, rawDays - buffer - Math.max(0, checkpoints));
  const budget = studyDays * cfg.dailyTargetMinutes;

  const t = cfg.timeBudgetMin;
  const unitCheck = cfg.unitCheckMinutes ?? t.warmUp + 24;
  const done = new Set(input.doneUnits ?? []);
  const cardIds = input.cardIds ?? [];
  const seen = new Set(input.seenCards ?? []);
  const unitById = new Map(input.units.map((u) => [u.id, u]));
  const orderOf = new Map(input.skills.map((s, i) => [s.id, i]));

  const cuts: PlanCut[] = [];
  const placed = new Set<string>();
  const cut = (skillId: string, reason: CutReason, text: string) => cuts.push({ skillId, reason, text });

  const live = input.skills.filter((s) => s.bucket !== "mastered");
  if (reviewOnly) {
    for (const s of live) cut(s.id, "review-only-runway", "Runway is under the minimum, so the plan is high-return review plus mocks only.");
    return finish("review-only", [], 0);
  }

  const stretchOk = input.targetScore >= cfg.stretchThreshold;
  const core = live.filter((s) => s.tier === "core");
  const stretch = live.filter((s) => s.tier === "stretch");
  const candidates = stretchOk ? [...core, ...stretch] : core;
  if (!stretchOk) for (const s of stretch) cut(s.id, "stretch-below-target", `Stretch skill, planned only for a target of ${cfg.stretchThreshold}+ (or after every core skill).`);

  const score = (s: PlanSkill): number => {
    const base = BUCKET_WEIGHT[s.bucket as Exclude<PlanBucket, "mastered">] * s.domainShare * 100;
    const gap = s.errors?.c ? 1 + Math.min(0.5, 0.1 * s.errors.c) : 1;
    return base * gap;
  };

  const scheduled: PlanItem[] = [];
  const skillsOfUnit = (u: string) => input.skills.filter((s) => s.unitId === u && s.bucket !== "mastered" && s.tier === "core");
  const unitDone = (u: string) => done.has(u) || skillsOfUnit(u).every((s) => placed.has(s.id));
  const prereqsMet = (units: readonly string[]) => units.every(unitDone);
  const checked = new Set<string>();
  let used = 0;

  const ready = (s: PlanSkill): boolean => {
    if (advisory) return true;
    const own = unitById.get(s.unitId)?.prereqUnits ?? [];
    const open = done.has(s.unitId) || prereqsMet(own) || (s.earlyAccess !== undefined && prereqsMet(s.earlyAccess.prereqUnits));
    return open && (s.skillGate ? prereqsMet(s.skillGate.requiresUnits) : true);
  };

  const missingFor = (s: PlanSkill): string[] => {
    const need = s.requiresCards === "all" ? cardIds : (s.requiresCards ?? []);
    return need.filter((c) => !seen.has(c));
  };
  const costOf = (s: PlanSkill) => {
    let m = (s.lesson === "full" ? t.lessonFull : t.lessonLean) + t.practiceReps;
    if (s.microLab && !labsOptional) m += t.microLab;
    return m;
  };

  let pending = [...candidates];
  for (;;) {
    const open = pending.filter(ready).sort((a, b) => score(b) - score(a) || (orderOf.get(a.id) as number) - (orderOf.get(b.id) as number));
    let progressed = false;
    for (const s of open) {
      const missing = missingFor(s);
      const first = !checked.has(s.unitId) && !done.has(s.unitId) && s.tier === "core";
      const cost = costOf(s) + missing.length * t.hackCard + (first ? unitCheck : 0);
      if (used + cost > budget) continue;
      for (const c of missing) {
        scheduled.push({ kind: "hack-card", id: c, minutes: t.hackCard, why: `Needed before ${s.id}.` });
        seen.add(c);
      }
      for (const c of s.teachesCards ?? []) seen.add(c);
      scheduled.push({ kind: "skill", id: s.id, minutes: costOf(s), why: reasonFor(s) });
      if (first) {
        checked.add(s.unitId);
        scheduled.push({ kind: "unit-check", id: s.unitId, minutes: unitCheck, why: `Check ${s.unitId} before moving on.` });
      }
      used += cost;
      placed.add(s.id);
      pending = pending.filter((p) => p.id !== s.id);
      progressed = true;
      break;
    }
    if (!progressed) break;
  }

  // Stretch skills run after all core work when the target alone didn't include them.
  if (!stretchOk) {
    const coreAllPlaced = core.every((s) => placed.has(s.id));
    if (coreAllPlaced) {
      for (const s of stretch.sort((a, b) => score(b) - score(a))) {
        const cost = costOf(s);
        if (used + cost > budget || !ready(s)) continue;
        scheduled.push({ kind: "skill", id: s.id, minutes: cost, why: "Core work is done, so a stretch skill fits." });
        placed.add(s.id);
        used += cost;
        const i = cuts.findIndex((c) => c.skillId === s.id);
        if (i >= 0) cuts.splice(i, 1);
      }
    }
  }

  for (const s of pending) {
    const blocked = !ready(s);
    cut(s.id, blocked ? "prereq-cut" : "no-time", blocked ? "A prerequisite unit did not fit in the runway." : "Lowest return that fits no more time before the test.");
  }
  return finish(advisory ? "short" : "full", scheduled, used);

  function reasonFor(s: PlanSkill): string {
    if (s.bucket === "weak") return "Highest return: this is a weak spot.";
    if (s.bucket === "retention") return "Due for a refresh.";
    return "New material in an exam-weighted domain.";
  }

  function finish(mode: TestDatePlan["mode"], items: PlanItem[], usedMinutes: number): TestDatePlan {
    const days: PlanDay[] = [];
    let cur: PlanDay | null = null;
    const open = (): PlanDay => {
      const n = days.length + 1;
      cur = { day: n, week: Math.floor((n - 1) / cfg.daysPerWeek) + 1, minutes: 0, items: [] };
      days.push(cur);
      return cur;
    };
    for (const it of items) {
      let d: PlanDay = cur ?? open();
      if (d.minutes > 0 && d.minutes + it.minutes > cfg.dailyTargetMinutes) d = open();
      d.items.push(it);
      d.minutes += it.minutes;
    }
    if (hasDate) {
      const last = open();
      last.items.push({ kind: "mock", id: "final-mock", minutes: cfg.dailyTargetMinutes, why: "Final full mock under test conditions." });
      last.minutes = cfg.dailyTargetMinutes;
    }
    return { mode, weeks, studyDays, budgetMinutes: budget, usedMinutes, advisory, labsOptional, days, scheduledSkills: [...placed], cuts };
  }
}

export interface PlanSnapshot {
  builtAt: number;
  /** skill id -> week it was planned in. */
  weeks: Record<string, number>;
  cuts: string[];
}

export function snapshotPlan(plan: TestDatePlan, builtAt: number): PlanSnapshot {
  const weeks: Record<string, number> = {};
  for (const d of plan.days) for (const it of d.items) if (it.kind === "skill") weeks[it.id] = d.week;
  return { builtAt, weeks, cuts: plan.cuts.map((c) => c.skillId).sort() };
}

export interface PlanDiff {
  added: string[];
  cut: string[];
  moved: Array<{ skillId: string; from: number; to: number }>;
}

/** "What changed and why": skills newly planned, newly cut, or moved to a different week. */
export function diffPlans(prev: PlanSnapshot | null | undefined, next: PlanSnapshot): PlanDiff {
  if (!prev) return { added: [], cut: [], moved: [] };
  const added = Object.keys(next.weeks).filter((id) => !(id in prev.weeks)).sort();
  const cut = Object.keys(prev.weeks).filter((id) => !(id in next.weeks) && next.cuts.includes(id)).sort();
  const moved = Object.keys(next.weeks)
    .filter((id) => id in prev.weeks && prev.weeks[id] !== next.weeks[id])
    .sort()
    .map((id) => ({ skillId: id, from: prev.weeks[id] as number, to: next.weeks[id] as number }));
  return { added, cut, moved };
}
