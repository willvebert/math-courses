/**
 * Phase D: attempt plan (`04` §2), pace plan (`04` §3) and timing ladder (`04` §4). Pure functions, no randomness.
 */

export const SCORED_QUESTIONS = 41;
export const TOTAL_QUESTIONS = 45;
export const GUESS_RATE = 0.25;
/** The formula reaches the target only on average, so students work on this many more questions than it gives. */
export const CUSHION = 3;
const TEST_SECONDS = 50 * 60;

export interface AttemptPlan {
  /** "all": attempt every scored question. "plan": attempt `attempt`, guess the rest. "build-first": accuracy is at or below a blind guess. */
  kind: "all" | "plan" | "build-first";
  attempt: number;
  guess: number;
  /** Seconds of real effort per attempted question (including the share of unscored ones), 0 when nothing is attempted. */
  secondsEach: number;
  message: string;
}

/** `k = ceil((r - g*n) / (a - g))`, guess the other `n - k`. */
export function attemptPlan(targetRaw: number, accuracy: number): AttemptPlan {
  const n = SCORED_QUESTIONS;
  const r = Math.max(0, Math.min(n, Math.round(targetRaw)));
  if (!(accuracy > GUESS_RATE)) {
    const easy = 10;
    return {
      kind: "build-first",
      attempt: easy,
      guess: n - easy,
      secondsEach: effortSeconds(easy),
      message: "Your accuracy on attempted questions is at or below a blind guess. Build skills first, and until then answer only the easy questions and guess the rest."
    };
  }
  // Small epsilon keeps floating-point noise from pushing an exact integer up a step.
  const k = Math.min(n, Math.max(0, Math.ceil((r - GUESS_RATE * n) / (accuracy - GUESS_RATE) - 1e-9)));
  if (k >= n) return { kind: "all", attempt: n, guess: 0, secondsEach: effortSeconds(n), message: "Attempt every question." };
  return { kind: "plan", attempt: k, guess: n - k, secondsEach: effortSeconds(k), message: `Attempt ${k} questions with care and guess the other ${n - k} on purpose.` };
}

/** About `k * 45 / 41` of the 45 questions get real effort (the unscored ones look the same), spread over 50 minutes. */
function effortSeconds(k: number): number {
  if (k <= 0) return 0;
  return Math.floor(TEST_SECONDS / ((k * TOTAL_QUESTIONS) / SCORED_QUESTIONS));
}

export interface GuessCandidate {
  index: number;
  category: string;
}

/**
 * Which questions to guess: the late-ramp questions in the student's weakest categories first.
 * `accuracyByCategory` defaults to 0.4 for a category with no data.
 */
export function chooseGuesses(items: readonly GuessCandidate[], accuracyByCategory: Readonly<Record<string, number>>, guess: number): number[] {
  const ranked = [...items].sort((a, b) => {
    const da = accuracyByCategory[a.category] ?? 0.4;
    const db = accuracyByCategory[b.category] ?? 0.4;
    return da - db || b.index - a.index;
  });
  return ranked.slice(0, Math.max(0, guess)).map((c) => c.index).sort((x, y) => x - y);
}

/* ---------- pace plan ---------- */

export const PACE_CHECKPOINTS = [
  { question: 15, minutes: 12 },
  { question: 30, minutes: 30 },
  { question: 40, minutes: 43 },
  { question: 45, minutes: 50 }
] as const;

/** Position budget in seconds (Q1-14 about 50, Q15-28 about 65, Q29-45 about 80), scaled by the student's time multiplier. */
export function budgetSeconds(position: number, timeMultiplier = 1): number {
  const base = position <= 14 ? 50 : position <= 28 ? 65 : 80;
  return Math.round(base * timeMultiplier);
}

/* ---------- timing ladder ---------- */

export type LadderStage = 0 | 1 | 2 | 3;
export const LADDER_NAMES: Readonly<Record<LadderStage, string>> = { 0: "Untimed", 1: "Soft timer", 2: "Hard sprint", 3: "Mock" };

export interface LadderStats {
  /** Results of the most recent items of this skill, oldest first. */
  recentCorrect: readonly boolean[];
  /** Seconds taken on the recent items. */
  recentSeconds: readonly number[];
  /** Position budget for the skill in seconds. */
  budget: number;
}

const median = (xs: readonly number[]): number => {
  if (xs.length === 0) return Infinity;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
};
const accuracy = (xs: readonly boolean[]): number => (xs.length === 0 ? 0 : xs.filter(Boolean).length / xs.length);

/**
 * One step of the ladder. Never skips a stage. `hold` keeps a student on their stage (anxiety option, no penalty).
 * Stage 0 needs 80% over the last 10 items; stages 1 and 2 need accuracy of at least 75% and a median time within 1.3x or 1x budget.
 */
export function nextLadderStage(stage: LadderStage, s: LadderStats, hold = false): { stage: LadderStage; moved: boolean } {
  if (hold || stage === 3) return { stage, moved: false };
  const last10 = s.recentCorrect.slice(-10);
  const secs = s.recentSeconds.slice(-10);
  if (stage === 0) {
    const ok = last10.length >= 10 && accuracy(last10) >= 0.8;
    return ok ? { stage: 1, moved: true } : { stage, moved: false };
  }
  const limit = stage === 1 ? 1.3 : 1.0;
  const ok = last10.length >= 5 && accuracy(last10) >= 0.75 && median(secs) <= limit * s.budget;
  return ok ? { stage: (stage + 1) as LadderStage, moved: true } : { stage, moved: false };
}

/* ---------- pace review (Mentor View and mock review) ---------- */

export interface PaceRow {
  /** 1-based position on the form. */
  position: number;
  ms: number;
}

export interface PaceSummary {
  band: "early" | "middle" | "late";
  items: number;
  /** Median seconds per item and the position budget, so a mentor sees where time was lost. */
  medianSeconds: number | null;
  budget: number;
  ratio: number | null;
}

/** Median time versus position budget for each band of a mock (early Q1-14, middle Q15-28, late Q29+). */
export function paceSummary(rows: readonly PaceRow[], timeMultiplier = 1): PaceSummary[] {
  const bands = [
    { band: "early" as const, lo: 1, hi: 14, budget: budgetSeconds(1, timeMultiplier) },
    { band: "middle" as const, lo: 15, hi: 28, budget: budgetSeconds(15, timeMultiplier) },
    { band: "late" as const, lo: 29, hi: 99, budget: budgetSeconds(29, timeMultiplier) }
  ];
  return bands.map((b) => {
    const secs = rows.filter((r) => r.position >= b.lo && r.position <= b.hi && r.ms > 0).map((r) => r.ms / 1000);
    const m = secs.length ? median(secs) : null;
    return { band: b.band, items: secs.length, medianSeconds: m, budget: b.budget, ratio: m === null ? null : m / b.budget };
  });
}

/**
 * Did the student follow the plan? Compares the number they answered with `plan.attempt`.
 * Blank answers on the late-ramp questions are the intended guesses: they are bubbled at the end instead.
 */
export function planAdherence(plan: AttemptPlan, answeredBeforeGuessing: number): { followed: boolean; over: number } {
  const over = answeredBeforeGuessing - plan.attempt;
  return { followed: Math.abs(over) <= 2, over };
}
