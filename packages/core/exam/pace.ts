/** Pace by part of the test, for the ACT mocks: the student's typical time beside the goal for each third of the form. */

export interface BandPaceRow {
  band: "early" | "middle" | "late";
  label: string;
  /** Question numbers, first to last. */
  from: number;
  to: number;
  items: number;
  medianSeconds: number | null;
  budgetSeconds: number;
}

const BANDS = [
  { band: "early", label: "Early (Q1–14)", from: 1, to: 14, budget: 50 },
  { band: "middle", label: "Middle (Q15–28)", from: 15, to: 28, budget: 65 },
  { band: "late", label: "Late (Q29+)", from: 29, to: 45, budget: 80 }
] as const;

export function median(xs: readonly number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** `items` in form order, with the milliseconds spent on each. The goals grow with the student's extra time. */
export function bandPace(items: ReadonlyArray<{ ms: number }>, timeMult = 1): BandPaceRow[] {
  return BANDS.map(({ budget, ...b }) => {
    const secs = items.slice(b.from - 1, b.to).filter((it) => it.ms > 0).map((it) => it.ms / 1000);
    return { ...b, items: secs.length, medianSeconds: median(secs), budgetSeconds: Math.round(budget * timeMult) };
  });
}
