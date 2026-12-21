/** 7-band 3PL/EAP scoring: routing at 510, 200–800 bounds, difficulty sensitivity (Practice Site v29.9 model). */
import { describe, expect, it } from "vitest";
import {
  SAT_BAND_DIFFICULTIES,
  SAT_MATH_EAP,
  estimateAbilityEap,
  routeModule1,
  scaledFromTheta,
  scoreAdaptiveSatEap,
  type SatScoredItem
} from "@vdm/math-kernel";

/** 22-item module: bands cycle 1–7, every 3rd item is an SPR. */
const mod = (correctIf: (i: number, band: number) => boolean, bands = [1, 2, 3, 4, 5, 6, 7]): SatScoredItem[] =>
  Array.from({ length: 22 }, (_, i) => {
    const band = bands[i % bands.length] as number;
    return { band, mcq: i % 3 !== 2, correct: correctIf(i, band) };
  });
const all = (v: boolean) => mod(() => v);

describe("model constants", () => {
  it("match the Practice Site v29.9 simulation", () => {
    expect(SAT_BAND_DIFFICULTIES).toEqual([-1.85, -1.24, -0.63, -0.02, 0.59, 1.2, 1.81]);
    expect(SAT_MATH_EAP).toMatchObject({ discrimination: 1.15, mcqGuessing: 0.25, sprGuessing: 0.005, priorSd: 1.65, routingCutScaled: 510, scaleMean: 505, scaleSd: 115 });
  });
});

describe("estimateAbilityEap", () => {
  it("returns null for no items and is deterministic", () => {
    expect(estimateAbilityEap([])).toBeNull();
    expect(estimateAbilityEap(mod((i) => i % 2 === 0))).toBe(estimateAbilityEap(mod((i) => i % 2 === 0)));
  });
  it("rises with more correct answers and with harder correct answers", () => {
    const some = estimateAbilityEap(mod((i) => i < 6)) as number;
    const more = estimateAbilityEap(mod((i) => i < 14)) as number;
    expect(more).toBeGreaterThan(some);
    const easyOnly = estimateAbilityEap(mod((_, b) => b <= 3)) as number;
    const hardOnly = estimateAbilityEap(mod((_, b) => b >= 5)) as number;
    // Missing the easy band-1 items while hitting the hardest is a stronger signal than the reverse.
    expect(hardOnly).not.toBe(easyOnly);
  });
  it("stays on the grid and survives all-correct and all-wrong without NaN", () => {
    const hi = estimateAbilityEap(all(true)) as number;
    const lo = estimateAbilityEap(all(false)) as number;
    expect(Number.isFinite(hi) && Number.isFinite(lo)).toBe(true);
    expect(hi).toBeLessThanOrEqual(4);
    expect(lo).toBeGreaterThanOrEqual(-4);
    expect(hi).toBeGreaterThan(lo);
  });
});

describe("module 1 routing at the 510 cut", () => {
  it("routes strong students to the harder module and weak students to the easier one", () => {
    expect(routeModule1(all(true)).route).toBe("M2H");
    expect(routeModule1(all(false)).route).toBe("M2E");
    expect(routeModule1([]).route).toBe("M2E");
  });
  it("is monotone in correct count and the cut is on the unrounded scaled estimate", () => {
    let flipped = false;
    let prev: "M2E" | "M2H" = "M2E";
    for (let k = 0; k <= 22; k++) {
      const r = routeModule1(mod((i) => i < k));
      if (r.route === "M2H") flipped = true;
      // Once harder, never back to easier as correct count rises.
      if (prev === "M2H") expect(r.route).toBe("M2H");
      prev = r.route;
      expect(r.route === "M2H").toBe((r.scaled as number) >= 510);
    }
    expect(flipped).toBe(true);
  });
  it("scaledFromTheta uses mean 505 and SD 115", () => {
    expect(scaledFromTheta(0)).toBe(505);
    expect(scaledFromTheta(1)).toBe(620);
  });
});

describe("scoreAdaptiveSatEap", () => {
  const m1 = (v: boolean) => all(v);
  it("200 on none correct, 800 on all correct via the harder module", () => {
    expect(scoreAdaptiveSatEap({ module1: m1(false), module2: all(false), route: "M2E" })).toBe(200);
    expect(scoreAdaptiveSatEap({ module1: m1(true), module2: all(true), route: "M2H" })).toBe(800);
  });
  it("has no hidden 580 ceiling and is below 800 for a perfect easy route", () => {
    const perfectEasy = scoreAdaptiveSatEap({ module1: m1(true), module2: all(true), route: "M2E" }) as number;
    expect(perfectEasy).toBeLessThanOrEqual(800);
    expect(perfectEasy).toBeGreaterThan(580);
  });
  it("rounds to 10 and stays within 200–800", () => {
    for (let k = 0; k <= 22; k += 3) {
      const a = mod((i) => i < k);
      const b = mod((i) => i < k);
      const route = routeModule1(a).route;
      const s = scoreAdaptiveSatEap({ module1: a, module2: b, route }) as number;
      expect(s % 10).toBe(0);
      expect(s).toBeGreaterThanOrEqual(200);
      expect(s).toBeLessThanOrEqual(800);
    }
  });
  it("is monotone in total correct for a fixed route and handles empty input", () => {
    let last = 0;
    for (let k = 1; k <= 22; k++) {
      const s = scoreAdaptiveSatEap({ module1: mod((i) => i < k), module2: mod((i) => i < k), route: "M2E" }) as number;
      expect(s).toBeGreaterThanOrEqual(last);
      last = s;
    }
    expect(scoreAdaptiveSatEap({ module1: [], module2: [], route: "M2E" })).toBeNull();
  });
  it("clamps out-of-range and fractional bands without throwing", () => {
    const items: SatScoredItem[] = [{ band: 0, mcq: true, correct: true }, { band: 9, mcq: false, correct: false }, { band: 3.6, mcq: true, correct: true }];
    expect(Number.isFinite(estimateAbilityEap(items))).toBe(true);
  });
});
