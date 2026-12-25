/**
 * Study plan by test date: whole weeks counted back from the test, filled by minutes. Weak skills come first, then
 * skills by their share of the test. It follows the locks (a unit opens when the units before it have passed their
 * checks), so it never lists a skill the student could not reach. Pure and deterministic.
 */
export type PlanBucket = "weak" | "started" | "untested" | "mastered";
export type PlanTier = "core" | "stretch";

export interface PlanSkill {
  id: string;
  unitId: string;
  tier: PlanTier;
  lesson: "full" | "lean";
  /** The lesson is already finished, so only practice is left. */
  lessonDone?: boolean;
  microLab: boolean;
  /** This one skill's share of the test. */
  share: number;
  bucket: PlanBucket;
  skillGate?: { requiresUnits: readonly string[] };
}

export interface PlanUnit {
  id: string;
  prereqUnits: readonly string[];
  /** Its check is passed (or it was tested out of), so the units after it are open. */
  finished?: boolean;
  /** Open now, whatever the units before it say (placement or the tutor). */
  open?: boolean;
  /** Closed by the tutor. */
  held?: boolean;
}

export interface PlanConfig {
  daysPerWeek: number;
  dailyTargetMinutes: number;
  stretchThreshold: number;
  /** Labs are left out of the time a skill needs when fewer weeks than this remain. */
  labsOptionalBelowWeeks?: number;
  timeBudgetMin: { warmUp: number; lessonFull: number; lessonLean: number; microLab: number; practiceReps: number };
  unitCheckMinutes: number;
  mockMinutes: number;
}

export interface PlanInput {
  /** Whole days until the test (0 is test day). */
  daysLeft: number;
  targetScore: number;
  units: readonly PlanUnit[];
  /** In course order. */
  skills: readonly PlanSkill[];
  /** Days since the last practice test and since the placement test (null when there is none). */
  daysSinceMock?: number | null;
  daysSincePlacement?: number | null;
  config: PlanConfig;
}

export interface PlanItem {
  kind: "skill" | "unit-check";
  /** Skill id, or unit id for a check. */
  id: string;
  minutes: number;
  weak: boolean;
}
export interface PlanWeek {
  /** 1 is the week that starts today. */
  week: number;
  /** Days in this week: 7, except the first, which takes up the odd days (3 to 9). */
  days: number;
  /** Study minutes available after warm-ups, and how many are planned. */
  budget: number;
  minutes: number;
  practiceTest: boolean;
  items: PlanItem[];
  /** The final 7 days: no new skills. */
  last: boolean;
}
export type CutReason = "no-time" | "stretch" | "held";
export interface TestDatePlan {
  /** `review` is under two weeks: weak spots, review and one practice test. */
  mode: "full" | "review";
  weeks: PlanWeek[];
  scheduledSkills: string[];
  cuts: Array<{ skillId: string; reason: CutReason }>;
}

const REVIEW_BELOW_DAYS = 14;
const MOCK_EVERY_WEEKS = 3;
/** A practice test isn't asked for this soon after another one or after placement. */
const TEST_GAP_DAYS = 14;

/** Days in each week, first to last. The odd days join the first week, so the rest always count back from the test. */
export function planWeekLengths(daysLeft: number): number[] {
  if (daysLeft < REVIEW_BELOW_DAYS) return daysLeft > 0 ? [daysLeft] : [];
  const odd = daysLeft % 7;
  const full = Math.floor(daysLeft / 7);
  if (odd === 0) return Array<number>(full).fill(7);
  // One or two days can't hold a skill, so they lengthen the first week instead (never the final one).
  if (odd < 3) return [7 + odd, ...Array<number>(full - 1).fill(7)];
  return [odd, ...Array<number>(full).fill(7)];
}

export function buildTestDatePlan(input: PlanInput): TestDatePlan {
  const { config: cfg, daysLeft } = input;
  const review = daysLeft < REVIEW_BELOW_DAYS;
  const lengths = planWeekLengths(daysLeft);
  const perWeek = cfg.daysPerWeek * (cfg.dailyTargetMinutes - cfg.timeBudgetMin.warmUp);
  const sinceMock = input.daysSinceMock ?? Infinity;
  const sinceTest = Math.min(sinceMock, input.daysSincePlacement ?? Infinity);

  const weeks: PlanWeek[] = lengths.map((days, i) => {
    const left = lengths.length - i;
    const last = !review && left === 1;
    // Counted back from the test, so a practice test stays in its own week as the weeks go by.
    const budget = last ? 0 : Math.floor((perWeek * days) / 7);
    const due = review ? daysLeft >= 4 : left === 2 || (left > 2 && left % MOCK_EVERY_WEEKS === 0);
    // Not asked for again once it is taken: the last one in the week it belongs to, the earlier ones after any recent test.
    const lastOne = review || left === 2;
    const taken = i === 0 && (lastOne ? daysLeft + sinceMock <= (review ? REVIEW_BELOW_DAYS : 7 + days) : sinceTest < TEST_GAP_DAYS);
    const practiceTest = due && !taken && cfg.mockMinutes <= budget;
    return { week: i + 1, days, budget, minutes: 0, practiceTest, items: [], last };
  });
  for (const w of weeks) if (w.practiceTest) w.minutes = cfg.mockMinutes;

  const labs = cfg.labsOptionalBelowWeeks === undefined || daysLeft >= cfg.labsOptionalBelowWeeks * 7;
  const t = cfg.timeBudgetMin;
  const costOf = (s: PlanSkill) => t.practiceReps + (s.lessonDone ? 0 : (s.lesson === "full" ? t.lessonFull : t.lessonLean) + (s.microLab && labs ? t.microLab : 0));

  const order = new Map(input.skills.map((s, i) => [s.id, i]));
  const value = (s: PlanSkill) => s.share * (s.bucket === "started" ? 2 : 1);
  const first = (a: PlanSkill, b: PlanSkill) =>
    Number(b.bucket === "weak") - Number(a.bucket === "weak") || value(b) - value(a) || order.get(a.id)! - order.get(b.id)!;

  const unit = new Map(input.units.map((u) => [u.id, u]));
  const finished = new Set(input.units.filter((u) => u.finished).map((u) => u.id));
  const isOpen = (id: string): boolean => {
    const u = unit.get(id);
    return !!u && !u.held && (!!u.open || !!u.finished || u.prereqUnits.every((p) => finished.has(p)));
  };

  const live = input.skills.filter((s) => s.bucket !== "mastered");
  const stretchOk = input.targetScore >= cfg.stretchThreshold;
  let pending = live.filter((s) => (review ? s.bucket === "weak" : true) && (stretchOk || s.tier === "core"));
  let extra = review || stretchOk ? [] : live.filter((s) => s.tier === "stretch");
  const placed = new Set<string>();

  const reachable = (s: PlanSkill) => isOpen(s.unitId) && (s.skillGate?.requiresUnits ?? []).every((u) => finished.has(u));
  /** Open units with every planned skill done: their check comes next. A skill held for other units doesn't hold it up. */
  const checksDue = () => input.units.filter((u) => !finished.has(u.id) && isOpen(u.id) && !pending.some((s) => s.unitId === u.id && !s.skillGate));

  for (const w of weeks) {
    if (w.last) break;
    const add = (item: PlanItem): boolean => {
      if (w.minutes + item.minutes > w.budget) return false;
      w.items.push(item);
      w.minutes += item.minutes;
      return true;
    };
    for (let moved = true; moved; ) {
      moved = false;
      if (!review) {
        for (const u of checksDue()) {
          if (!add({ kind: "unit-check", id: u.id, minutes: cfg.unitCheckMinutes, weak: false })) continue;
          finished.add(u.id);
          moved = true;
        }
      }
      if (pending.length === 0 && extra.length > 0) {
        pending = extra;
        extra = [];
      }
      const next = pending.filter(reachable).sort(first).find((s) => add({ kind: "skill", id: s.id, minutes: costOf(s), weak: s.bucket === "weak" }));
      if (next) {
        placed.add(next.id);
        pending = pending.filter((s) => s !== next);
        moved = true;
      }
    }
  }

  const cuts = live
    .filter((s) => !placed.has(s.id))
    .map((s): TestDatePlan["cuts"][number] => ({ skillId: s.id, reason: unit.get(s.unitId)?.held ? "held" : s.tier === "stretch" && !stretchOk ? "stretch" : "no-time" }));
  return { mode: review ? "review" : "full", weeks, scheduledSkills: [...placed], cuts };
}
