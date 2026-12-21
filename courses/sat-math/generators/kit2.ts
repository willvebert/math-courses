/** Small shared helpers for Units 4–9. */
import { Rational } from "@vdm/math-kernel";
import { scaffold, type Step, type ScaffoldInput } from "./kit.ts";
import type { WordScaffold } from "@vdm/contracts";

/** `+ 3` / `- 3` joiner for building expressions. */
export const sg = (n: number): string => `${n < 0 ? "-" : "+"} ${Math.abs(n)}`;

export interface WS {
  target: string;
  units?: string;
  noise?: string[];
  clues: Array<[text: string, role: string, math?: string]>;
  good: string;
  bad: string;
  anchorQ: string;
  anchorA: string;
  trans: Array<[english: string, math: string]>;
  canon: string;
  latex: string;
  sanityQ?: string;
  sanityA?: string;
  unitTrap?: string;
}
/** Compact 5-step word scaffold builder. */
export function ws(w: WS): WordScaffold {
  const input: ScaffoldInput = {
    target: w.target,
    ...(w.units !== undefined ? { units: w.units } : {}),
    ...(w.noise ? { noise: w.noise } : {}),
    clues: w.clues.map(([text, role, math]) => ({ text, role, ...(math !== undefined ? { math } : {}) })),
    variable: { good: w.good, bad: w.bad },
    anchor: { prompt: w.anchorQ, answer: w.anchorA },
    translation: w.trans.map(([english, math]) => ({ english, math })),
    model: { canonical: w.canon, latex: w.latex },
    sanity: { q: w.sanityQ ?? "Does the answer make sense in the story?", a: w.sanityA ?? "yes" },
    ...(w.unitTrap ? { unitTrap: w.unitTrap } : {})
  };
  return scaffold(input);
}

export const st = (annotation: string, latex?: string): Step => (latex ? { latex, annotation } : { annotation });

/** Evaluate a polynomial (coefficients high→low) at an integer, exactly. */
export function polyAt(c: readonly number[], x: number): number {
  return c.reduce((acc, k) => acc * x + k, 0);
}
export const rat = (n: number, d = 1): Rational => Rational.of(n, d);
