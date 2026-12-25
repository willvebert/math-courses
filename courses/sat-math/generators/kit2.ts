/** Small shared helpers for Units 4–9. */
import { Rational } from "@vdm/math-kernel";
import { co, faded, factorOf, par, scaffold, tex, type Step, type ScaffoldInput } from "./kit.ts";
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

/** The same steps for the full solution and the partly worked one. */
export const worked = (steps: Step[]) => ({ steps, fadedSteps: faded(steps) });

/** Evaluate a polynomial (coefficients high→low) at an integer, exactly. */
export function polyAt(c: readonly number[], x: number): number {
  return c.reduce((acc, k) => acc * x + k, 0);
}
export const rat = (n: number, d = 1): Rational => Rational.of(n, d);

/* ---------- Pieces of worked solutions ---------- */

/** `+ 3x` / `- x`: a signed term that follows another term. */
export const plus = (n: number, v: string): string => `${n < 0 ? "-" : "+"} ${co(Math.abs(n), v)}`;
/** The move that removes a constant from one side. */
export const undo = (n: number): string => (n > 0 ? `Subtract ${n} from both sides` : `Add ${-n} to both sides`);
/** `\frac{6}{4} = \frac{3}{2}`: the fraction as it first appears, then reduced when that changes it. */
export function fracEq(n: number, d: number): string {
  const raw = `\\frac{${n}}{${d}}`;
  const low = tex(Rational.of(n, d));
  return low === raw ? raw : `${raw} = ${low}`;
}
/** Last step of a linear equation `c v = rhs`; empty when the variable already stands alone. */
export const div = (c: number, rhs: number, v = "x"): Step[] => (c === 1 ? [] : [st(`Divide both sides by $${c}$.`, `${v} = ${fracEq(rhs, c)}`)]);
/** A polynomial (coefficients high→low) with a number in place of the variable: `2(-3)^2 + 5(-3) - 7`. */
export function subAt(c: readonly number[], x: number): string {
  let out = "";
  c.forEach((k, i) => {
    if (k === 0) return;
    const deg = c.length - 1 - i;
    const m = Math.abs(k);
    const bare = out || k < 0 || deg > 1 ? par(x) : String(x);
    const body = deg === 0 ? String(m) : `${m === 1 ? bare : `${m}(${x})`}${deg === 1 ? "" : `^${deg}`}`;
    out += out ? ` ${k < 0 ? "-" : "+"} ${body}` : `${k < 0 && body !== "0" && body !== "(0)" ? "-" : ""}${body}`;
  });
  return out || "0";
}
/** The same terms multiplied out, without any that are 0: `18 - 15 - 7`. */
export function termsAt(c: readonly number[], x: number): string {
  const t = c.map((k, i) => ({ k, v: k * x ** (c.length - 1 - i) })).filter((e) => e.v !== 0).map((e) => e.v);
  return t.map((v, i) => (i ? sg(v) : String(v))).join(" ") || "0";
}
/** `(x - 3)(x + 2)`, with a lone `x` written first. */
export const factored = (r1: number, r2: number, v = "x"): string => (r2 === 0 ? `${v}${factorOf(r1, v)}` : `${factorOf(r1, v)}${factorOf(r2, v)}`);
/** `ax + by` with numbers in place of the letters: `2(-1) + 3(2)`. */
export function pairAt(a: number, x: number | string, b: number, y: number | string): string {
  const times = (m: number, v: number | string) => (typeof v === "string" ? co(m, v) : m === 1 ? par(v) : `${m}(${v})`);
  const first = a === 1 ? String(x) : a === -1 ? `-${typeof x === "number" ? par(x) : x}` : times(a, x);
  return y === 0 && Math.abs(b) === 1 ? first : `${first} ${b < 0 ? "-" : "+"} ${times(Math.abs(b), y)}`;
}
/** The opposite of a number, written as a substitution: `-(-6)` or `-6`. */
export const negate = (n: number): string => (n === 0 ? "0" : `-${par(n)}`);
/** `3(-2)`, `-(-2)` or `-2`: a product of two numbers without a 1 in front. */
export const prod = (a: number, b: number): string => (a === 1 ? String(b) : a === -1 ? `-${par(b)}` : `${a}(${b})`);
/** Joins equal expressions with `=`, leaving out any that would repeat. */
export const chain = (...parts: Array<string | number>): string => parts.map(String).filter((p, i, all) => p !== all[i - 1]).join(" = ");
