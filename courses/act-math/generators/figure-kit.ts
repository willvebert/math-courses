/**
 * Shared builder for ACT questions that cannot be answered without their figure. `read` works the answer out again from
 * what is drawn (points, labels, table cells), never from the numbers used to build the question.
 */
import type { ProblemObject, VisualSpec } from "@vdm/contracts";
import { Rational, type Rng } from "@vdm/math-kernel";
import { tex, tracesMatch, type Cand, type Closer, type Draft, type Recipe, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, textDraft, told, type Errs } from "./build.ts";

export type Q = Record<string, any>;
export type Pt = readonly [number, number];
/** One wrong choice: key in `errs`, watch-out tag, recipe, and the mistake in plain words. */
export type Wrong = readonly [why: string, tag: string, recipe: Recipe, trace: string];

export interface Item {
  key: number | Rational | string;
  stem: string;
  visual: VisualSpec;
  /** [what to do, the math]. */
  sol: ReadonlyArray<readonly [string, string?]>;
  hints: string[];
  wrong: readonly Wrong[];
}
export interface FigureSpec {
  skill: string;
  variant: string;
  level: number;
  steps: number;
  closer: Closer;
  modeling?: boolean;
  /** Wrong numbers more than this many times the answer are left out (default 4). */
  most?: number;
  draw: (rng: Rng) => Q;
  /** Parameters that always build. */
  fixed: Q;
  item: (q: any) => Item | null;
  errs: Errs;
  read: (d: any, q: any) => number | Rational | string | null;
}
export interface FigureType { skill: string; variant: string; level: number; steps: number; modeling: boolean; gen: SkillGen }

/** Skills whose questions carry faded worked steps (`hasFadedSteps` in the config). */
const FADED: ReadonlySet<string> = new Set(["U1.S6", "U2.S3", "U2.S4", "U3.S4", "U4.S4", "U5.S3", "U5.S5", "U5.S6", "U7.S4"]);

export function figure(t: FigureSpec): FigureType {
  const build = (q: Q) => {
    const it = t.item(q);
    if (!it) return null;
    const size = typeof it.key === "string" ? 0 : Math.abs(it.key instanceof Rational ? it.key.toNumber() : it.key);
    // A wrong number far larger than the answer would give itself away.
    const fair = (why: string): boolean => {
      const v = t.errs[why]!(q);
      return typeof v !== "number" || Math.abs(v) <= (t.most ?? 4) * Math.max(size, 5);
    };
    const common = {
      variant: t.variant, level: t.level, steps: t.steps, closer: t.closer, stem: it.stem, hints: it.hints, params: q, errs: t.errs,
      ...(t.modeling ? { modeling: true } : {}), ...(FADED.has(t.skill) ? { fade: true } : {}),
      solution: it.sol.map(([annotation, latex]) => ({ annotation, ...(latex ? { latex } : {}) })),
      specs: told(it.wrong.filter(([why]) => fair(why)).map(([why, tag, recipe, trace]) => ({ why, tag, recipe, trace })))
    };
    const d = typeof it.key === "string" ? textDraft({ ...common, kind: "latex", keyText: it.key }) : numDraft({ ...common, key: it.key });
    return d && { ...d, visual: it.visual };
  };
  const verify = (p: ProblemObject): boolean => {
    if (!p.visual) return false;
    const { q, keyText } = readItem(p);
    const v = p.visual as unknown as { data?: Q };
    let got: ReturnType<FigureSpec["read"]>;
    // A value that falls between grid lines cannot be read, so it is not the answer.
    try { got = t.read(v.data ?? v, q); } catch (e) { if (e instanceof RangeError) return false; throw e; }
    if (got === null || (typeof got === "number" && !Number.isInteger(got))) return false;
    return (typeof got === "string" ? got : tex(got instanceof Rational ? got : Rational.of(got))) === keyText && tracesMatch(p, t.errs);
  };
  return { skill: t.skill, variant: t.variant, level: t.level, steps: t.steps, modeling: t.modeling ?? false, gen: { make: (rng) => spread(rng, () => build(t.draw(rng))) ?? attempt(() => t.draw(rng), build, t.fixed), verify } };
}

/** Three wrong numbers, all different mistakes, with exactly `below` of them smaller than the key; null when there are none. */
function around(rng: Rng, d: Draft, below: number): Draft | null {
  const key = d.choices.key.value!;
  const wrong = rng.shuffle(d.choices.wrong).filter((c, i, all) => !c.value!.eq(key) && all.findIndex((o) => o.value!.eq(c.value!)) === i);
  const pick: Cand[] = [];
  for (const [side, need] of [[-1, below], [1, 3 - below]] as const) {
    const fits = wrong.filter((c) => c.value!.cmp(key) * side > 0 && !pick.some((o) => o.recipe === c.recipe)).filter((c, i, all) => all.findIndex((o) => o.recipe === c.recipe) === i);
    if (fits.length < need) return null;
    pick.push(...fits.slice(0, need));
  }
  return { ...d, choices: { ...d.choices, wrong: pick } };
}
/** Draws until the wrong choices suit a letter picked at random, so that the answer is not usually the same letter. */
function spread(rng: Rng, draw: () => Draft | null): Draft | null {
  const below = rng.int(0, 3);
  let first: Draft | null = null;
  for (let i = 0, built = 0; i < 100 && built < 16; i++) {
    const d = draw();
    if (!d) continue;
    if (!d.choices.key.value || d.choices.wrong.some((c) => !c.value)) return d;
    const fit = around(rng, d, below);
    if (fit) return fit;
    built++;
    first ??= d;
  }
  if (first) for (const n of rng.shuffle([0, 1, 2, 3])) { const fit = around(rng, first, n); if (fit) return fit; }
  return first;
}

/** A number as it is printed in a figure or its description, with a real minus sign. */
export const shown = (n: number | string): string => String(n).replace(/-/g, "−");
export const say = ([x, y]: Pt): string => `(${shown(x)}, ${shown(y)})`;
const custom = (type: string) => (data: Q): VisualSpec => ({ type, data }) as unknown as VisualSpec;
export const graph = custom("act-graph");
export const shape = custom("act-shape");
export const circle = custom("act-circle");
export const solid = custom("act-solid");
export const dots = custom("act-dots");
export const table = (headers: string[], rows: Array<Array<string | number>>): VisualSpec => ({ type: "table", headers, rows: rows.map((r) => r.map(String)) });

export const whole = (v: number): number | null => (Number.isInteger(v) ? v : null);
export const above0 = (v: number | null): number | null => (v !== null && Number.isInteger(v) && v > 0 ? v : null);
/** Height at `x` of the line through two points. */
export const lineAt = ([x1, y1]: Pt, [x2, y2]: Pt, x: number): number => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
/** Height at `x` on a graph made of joined segments, or null outside it. */
export function pathAt(pts: readonly Pt[], x: number): number | null {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1]!, pts[i]!];
    if (x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0])) return Math.round(lineAt(a, b, x) * 1e9) / 1e9;
  }
  return null;
}
/** The square coordinate window used for plain graphs: units are the same length both ways. */
export const PLANE = { window: [-8, 8, -6.5, 6.5], grid: [1, 1], numbers: [2, 2] } as const;
