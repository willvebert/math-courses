/**
 * FSRS-6 spaced-repetition scheduler (replaces v1's 4-box Leitner spiral).
 * Mirrors the reference implementation in `ts-fsrs` v6 (same formulas, default weights, bounds and 8-place
 * rounding); `tests/kernel/fsrs.test.ts` cross-checks every step against it. Zero runtime dependencies.
 */
import { leitnerToFsrsState, type FSRSState } from "@vdm/contracts";

/** 1=Again (miss), 2=Hard (assisted correct), 3=Good (unassisted correct), 4=Easy. */
export type FsrsRating = 1 | 2 | 3 | 4;

export const FSRS6_DEFAULT_WEIGHTS: readonly number[] = Object.freeze([
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629,
  1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542
]);

const S_MIN = 0.001;
const S_MAX = 36500;
const MS_PER_DAY = 86_400_000;

function roundTo(x: number, places: number): number {
  const f = 10 ** places;
  return Math.round(x * f) / f;
}
function clamp(x: number, lo: number, hi: number): number {
  return Math.min(Math.max(x, lo), hi);
}

export interface FsrsParams {
  weights?: readonly number[];
  desiredRetention?: number;
  maximumIntervalDays?: number;
  enableShortTerm?: boolean;
}

export interface MemoryState {
  stability: number;
  difficulty: number;
}

export class Fsrs {
  readonly w: readonly number[];
  readonly desiredRetention: number;
  readonly maximumIntervalDays: number;
  readonly enableShortTerm: boolean;
  private readonly decay: number;
  private readonly factor: number;

  constructor(params: FsrsParams = {}) {
    this.w = params.weights ?? FSRS6_DEFAULT_WEIGHTS;
    if (this.w.length !== 21) throw new RangeError("FSRS-6 needs exactly 21 weights");
    this.desiredRetention = params.desiredRetention ?? 0.9;
    this.maximumIntervalDays = params.maximumIntervalDays ?? 36500;
    this.enableShortTerm = params.enableShortTerm ?? true;
    this.decay = -this.wi(20);
    this.factor = roundTo(Math.exp(Math.pow(this.decay, -1) * Math.log(0.9)) - 1, 8);
  }

  private wi(i: number): number {
    return this.w[i] as number;
  }

  retrievability(elapsedDays: number, stability: number): number {
    if (stability <= 0) return 0;
    return roundTo(Math.pow(1 + (this.factor * elapsedDays) / stability, this.decay), 8);
  }

  initStability(g: FsrsRating): number {
    return clamp(this.wi(g - 1), S_MIN, S_MAX);
  }

  initDifficulty(g: number): number {
    return roundTo(this.wi(4) - Math.exp((g - 1) * this.wi(5)) + 1, 8);
  }

  nextInterval(stability: number): number {
    const raw = Math.round((stability / this.factor) * (Math.pow(this.desiredRetention, 1 / this.decay) - 1));
    return clamp(Math.max(raw, 1), 1, this.maximumIntervalDays);
  }

  private nextDifficulty(d: number, g: FsrsRating): number {
    const delta = -this.wi(6) * (g - 3);
    const damped = d + roundTo((delta * (10 - d)) / 9, 8);
    const reverted = roundTo(this.wi(7) * this.initDifficulty(4) + (1 - this.wi(7)) * damped, 8);
    return clamp(reverted, 1, 10);
  }

  private nextRecallStability(d: number, s: number, r: number, g: FsrsRating): number {
    const hard = g === 2 ? this.wi(15) : 1;
    const easy = g === 4 ? this.wi(16) : 1;
    const v = s * (1 + Math.exp(this.wi(8)) * (11 - d) * Math.pow(s, -this.wi(9)) * (Math.exp((1 - r) * this.wi(10)) - 1) * hard * easy);
    return roundTo(clamp(v, S_MIN, S_MAX), 8);
  }

  private nextForgetStability(d: number, s: number, r: number): number {
    const v = this.wi(11) * Math.pow(d, -this.wi(12)) * (Math.pow(s + 1, this.wi(13)) - 1) * Math.exp((1 - r) * this.wi(14));
    return roundTo(clamp(v, S_MIN, S_MAX), 8);
  }

  private nextShortTermStability(s: number, g: FsrsRating): number {
    const sinc = Math.pow(s, -this.wi(19)) * Math.exp(this.wi(17) * (g - 3 + this.wi(18)));
    const masked = g >= 2 ? Math.max(sinc, 1) : sinc;
    return roundTo(clamp(s * masked, S_MIN, S_MAX), 8);
  }

  /** One memory-state transition. `state` null (or 0/0) means a brand-new card. */
  step(state: MemoryState | null, elapsedDays: number, g: FsrsRating): MemoryState {
    const d = state?.difficulty ?? 0;
    const s = state?.stability ?? 0;
    if (d === 0 && s === 0) return { difficulty: clamp(this.initDifficulty(g), 1, 10), stability: this.initStability(g) };
    const r = this.retrievability(elapsedDays, s);
    let next: number;
    if (elapsedDays === 0 && this.enableShortTerm) next = this.nextShortTermStability(s, g);
    else if (g === 1) {
      const afterFail = this.nextForgetStability(d, s, r);
      const w17 = this.enableShortTerm ? this.wi(17) : 0;
      const w18 = this.enableShortTerm ? this.wi(18) : 0;
      next = clamp(roundTo(s / Math.exp(w17 * w18), 8), S_MIN, afterFail);
    } else next = this.nextRecallStability(d, s, r, g);
    return { difficulty: this.nextDifficulty(d, g), stability: next };
  }
}

const DEFAULT = new Fsrs();

/** Whole days between two timestamps (same calendar-length day → 0, which triggers FSRS short-term review). */
export function elapsedWholeDays(from: number | null, to: number): number {
  if (from === null) return 0;
  return Math.max(0, Math.floor((to - from) / MS_PER_DAY));
}

export function newFsrsState(): FSRSState {
  return { stability: 0, difficulty: 5, reps: 0, lapses: 0, lastReviewAt: null, dueAt: null };
}

/** Applies one review to an FSRS state and schedules the next due time. */
export function scheduleFsrs(state: FSRSState, rating: FsrsRating, now: number, params: FsrsParams | Fsrs = DEFAULT): FSRSState {
  const f = params instanceof Fsrs ? params : new Fsrs(params);
  const isNew = state.reps === 0 || state.stability <= 0;
  const memory = isNew ? null : { stability: state.stability, difficulty: state.difficulty };
  const next = f.step(memory, elapsedWholeDays(state.lastReviewAt, now), rating);
  const interval = f.nextInterval(next.stability);
  return {
    stability: next.stability,
    difficulty: next.difficulty,
    reps: state.reps + 1,
    lapses: state.lapses + (rating === 1 && !isNew ? 1 : 0),
    lastReviewAt: now,
    dueAt: now + (rating === 1 ? MS_PER_DAY : interval * MS_PER_DAY)
  };
}

/** Probability of recall right now (0 for never-reviewed). */
export function currentRetrievability(state: FSRSState, now: number, params: Fsrs = DEFAULT): number {
  if (state.reps === 0 || state.stability <= 0 || state.lastReviewAt === null) return 0;
  return params.retrievability(Math.max(0, (now - state.lastReviewAt) / MS_PER_DAY), state.stability);
}

/** Seeds FSRS from a v1 Leitner box (see `leitnerToFsrsState` in `@vdm/contracts`). */
export function migrateLeitnerToFsrs(leitnerBox: number, lastSeen: number | null, intervalsDays?: readonly number[]): FSRSState {
  return leitnerToFsrsState(leitnerBox, lastSeen, intervalsDays);
}
