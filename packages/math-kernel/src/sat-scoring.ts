/**
 * Digital SAT Math adaptive scoring (7-band 3PL / EAP), ported from the Practice Site's v29.9 estimator
 * (`SAT_SCORE_MODEL`, `satEstimateAbility`, `estimateSatSection`) so Learning and Practice report the same numbers.
 *
 * This is a transparent *simulation*, not College Board scoring: real item parameters and equating are
 * unpublished. Every displayed item counts (nothing is silently dropped as "experimental").
 */

/** Provisional difficulty for each of the 7 College Board difficulty bands (standard-normal ability axis). */
export const SAT_BAND_DIFFICULTIES = [-1.85, -1.24, -0.63, -0.02, 0.59, 1.2, 1.81] as const;

export interface SatEapParams {
  bandDifficulties: readonly number[];
  discrimination: number;
  mcqGuessing: number;
  sprGuessing: number;
  priorSd: number;
  /** Module 1 routing cut on the scaled score (compared unrounded, like the Practice Site). */
  routingCutScaled: number;
  scaleMean: number;
  scaleSd: number;
  minScore: number;
  maxScore: number;
}

export const SAT_MATH_EAP: SatEapParams = {
  bandDifficulties: SAT_BAND_DIFFICULTIES,
  discrimination: 1.15,
  mcqGuessing: 0.25,
  sprGuessing: 0.005,
  priorSd: 1.65,
  routingCutScaled: 510,
  scaleMean: 505,
  scaleSd: 115,
  minScore: 200,
  maxScore: 800
};

export interface SatScoredItem {
  /** Difficulty band 1–7 (out-of-range values are clamped; fractions round, like the Practice Site). */
  band: number;
  /** Four-choice multiple choice (true) or student-produced response (false). */
  mcq: boolean;
  correct: boolean;
}

export type SatRoute = "M2H" | "M2E";

function itemParams(item: SatScoredItem, p: SatEapParams) {
  const idx = Math.max(0, Math.min(p.bandDifficulties.length - 1, Math.round(Number(item.band) || 4) - 1));
  return { difficulty: p.bandDifficulties[idx] as number, guess: item.mcq ? p.mcqGuessing : p.sprGuessing, correct: item.correct };
}

/** Expected-a-posteriori ability on the grid θ = -4.00 … 4.00 (step .05), centered normal prior. `null` for no items. */
export function estimateAbilityEap(items: readonly SatScoredItem[], p: SatEapParams = SAT_MATH_EAP): number | null {
  if (items.length === 0) return null;
  const scored = items.map((i) => itemParams(i, p));
  let weighted = 0;
  let weights = 0;
  for (let i = -80; i <= 80; i++) {
    const theta = i * 0.05;
    let ll = -(theta * theta) / (2 * p.priorSd * p.priorSd);
    for (const it of scored) {
      const logistic = 1 / (1 + Math.exp(-p.discrimination * (theta - it.difficulty)));
      const prob = it.guess + (1 - it.guess) * logistic;
      ll += it.correct ? Math.log(prob) : Math.log1p(-prob);
    }
    const w = Math.exp(ll + scored.length * 0.35);
    weighted += theta * w;
    weights += w;
  }
  return weights ? weighted / weights : 0;
}

/** Unrounded scaled score for an ability estimate. */
export function scaledFromTheta(theta: number, p: SatEapParams = SAT_MATH_EAP): number {
  return p.scaleMean + p.scaleSd * theta;
}

/** Module 1 → Module 2 routing: harder when the unrounded scaled estimate reaches the cut (510). */
export function routeModule1(module1: readonly SatScoredItem[], p: SatEapParams = SAT_MATH_EAP): { theta: number | null; scaled: number | null; route: SatRoute } {
  const theta = estimateAbilityEap(module1, p);
  if (theta === null) return { theta: null, scaled: null, route: "M2E" };
  const scaled = scaledFromTheta(theta, p);
  return { theta, scaled, route: scaled >= p.routingCutScaled ? "M2H" : "M2E" };
}

/**
 * Final 200–800 score across both modules (all displayed items), rounded to the nearest 10.
 * All wrong → 200; all correct on the harder route → 800; no artificial ceiling.
 */
export function scoreAdaptiveSatEap(input: { module1: readonly SatScoredItem[]; module2: readonly SatScoredItem[]; route: SatRoute }, p: SatEapParams = SAT_MATH_EAP): number | null {
  const items = [...input.module1, ...input.module2];
  if (items.length === 0) return null;
  if (items.every((i) => !i.correct)) return p.minScore;
  if (items.every((i) => i.correct) && input.route === "M2H") return p.maxScore;
  const theta = estimateAbilityEap(items, p) as number;
  return Math.max(p.minScore, Math.min(p.maxScore, Math.round(scaledFromTheta(theta, p) / 10) * 10));
}
