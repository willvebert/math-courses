/**
 * Every ACT question is recalculated from its printed text: each numeric equation in the worked steps, faded steps and
 * word-problem help must be true, and no visible math may be unfinished ("1x", "+ -4", "x + 0", 880.0000000000001).
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { generateSkill } from "../../courses/act-math/generators/index.ts";
import { FIGURE_TYPES } from "../../courses/act-math/generators/figures.ts";
import { LONG } from "../../courses/act-math/generators/long.ts";
import { finish } from "../../courses/act-math/generators/kit.ts";
import { HARD } from "../../courses/act-math/generators/hard.ts";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";

/** Value of a LaTeX expression (`vars` gives the value of each letter), or `null` when it holds another letter or a form this reader does not know. */
export function valueOf(tex: string, vars: Readonly<Record<string, number>> = {}): number | null {
  const src = tex
    .replace(/\\left|\\right|\\,|\\!|\\ |\$|~/g, "")
    .replace(/\\(?:dfrac|tfrac)/g, "\\frac")
    .replace(/\\(?:cdot|times)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\text\{ of \}/g, "*")
    .replace(/\\%/g, "%")
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/\s+/g, "");
  let i = 0;
  const fail = Symbol("unreadable");
  const eat = (t: string): boolean => (src.startsWith(t, i) ? ((i += t.length), true) : false);
  const need = (t: string): void => { if (!eat(t)) throw fail; };
  const group = (): number => {
    if (eat("{")) { const v = sum(); need("}"); return v; }
    const d = /^\d/.exec(src.slice(i));
    if (!d) throw fail;
    i++;
    return Number(d[0]);
  };
  const atom = (): number => {
    let v: number;
    const n = /^\d+(\.\d+)?|^\.\d+/.exec(src.slice(i));
    if (n) { i += n[0].length; v = Number(n[0]); }
    else if (eat("(")) { v = sum(); need(")"); }
    else if (eat("[")) { v = sum(); need("]"); }
    else if (eat("|")) { v = Math.abs(sum()); need("|"); }
    else if (eat("\\frac")) { const a = group(); v = a / group(); }
    else if (eat("\\sqrt")) { let k = 2; if (eat("[")) { k = sum(); need("]"); } const a = group(); v = k % 2 === 1 && a < 0 ? -((-a) ** (1 / k)) : a ** (1 / k); }
    else if (eat("\\pi")) v = Math.PI;
    else if (/^[a-z](?![a-z_])/.test(src.slice(i)) && src[i]! in vars) v = vars[src[i++]!]!;
    else throw fail;
    if (eat("^")) { const neg = eat("-"); const e = neg ? -group() : group(); v = v ** e; }
    if (eat("%")) v /= 100;
    return v;
  };
  const product = (): number => {
    let v = eat("-") ? -product1() : product1();
    return v;
  };
  const product1 = (): number => {
    let v = atom();
    for (;;) {
      if (eat("*")) v *= eat("-") ? -atom() : atom();
      else if (eat("/")) v /= eat("-") ? -atom() : atom();
      else if (/^(\(|\[|\\frac|\\sqrt|\\pi|[a-z])/.test(src.slice(i))) v *= atom();
      else return v;
    }
  };
  const sum = (): number => {
    let v = product();
    for (;;) {
      if (eat("+")) v += product();
      else if (eat("-")) v -= product1();
      else return v;
    }
  };
  try {
    const v = sum();
    return i === src.length && Number.isFinite(v) ? v : null;
  } catch (e) {
    if (e !== fail) throw e;
    return null;
  }
}

/** False numeric equations and comparisons in a piece of LaTeX, plus how many could be checked. */
export function checkTex(tex: string, vars: Readonly<Record<string, number>> = {}): { checked: number; wrong: string[] } {
  const wrong: string[] = [];
  let checked = 0;
  for (const line of tex.split(/\\quad|\\qquad|\\Rightarrow|\\implies|\\text\{ ?(?:or|and) ?\}|;|,(?!\d{3})/)) {
    const parts = line.split(/(\\approx|\\neq?(?![a-z])|\\leq?(?![a-z])|\\geq?(?![a-z])|=|<|>)/);
    for (let k = 1; k < parts.length; k += 2) {
      const a = valueOf(parts[k - 1]!, vars);
      const b = valueOf(parts[k + 1]!, vars);
      if (a === null || b === null) continue;
      checked++;
      const op = parts[k]!;
      const size = Math.max(1, Math.abs(a), Math.abs(b));
      const same = Math.abs(a - b) <= 1e-9 * size;
      const ok = op === "=" ? same : op === "\\approx" ? Math.abs(a - b) <= 0.03 * size : op.startsWith("\\ne") ? !same : op.startsWith("\\le") ? a <= b || same : op.startsWith("\\ge") ? a >= b || same : op === "<" ? a < b && !same : a > b && !same;
      if (!ok) wrong.push(line.trim());
    }
  }
  return { checked, wrong };
}

/** Letters the worked steps settle on one value for (`x = 7`), so the steps before it can be checked by substitution. */
export function solvedFor(steps: readonly string[]): Record<string, number> {
  const found = new Map<string, Set<number>>();
  // A line that lists two cases ("x = 8 or x = -1") settles nothing by itself.
  for (const t of steps) if (!/\bor\b|\\pm/.test(t)) for (const m of t.matchAll(/(?<![a-z\\)}\d+*/^-]\s*)([a-z])\s*=\s*(-?\d+(?:\.\d+)?)(?=\s*(?:$|,|\\(?:quad|Rightarrow|text)))/g)) (found.get(m[1]!) ?? found.set(m[1]!, new Set()).get(m[1]!)!).add(Number(m[2]));
  return Object.fromEntries([...found].filter(([, v]) => v.size === 1).map(([k, v]) => [k, [...v][0]!]));
}

const UNFINISHED: ReadonlyArray<readonly [string, RegExp]> = [
  ["a coefficient of 1", /(?<![\d.,^_{])1[a-z](?![a-z])/],
  ["two signs in a row", /[+-]\s*[+-]\s*[\d\\a-z(]/],
  ["a variable plus 0", /[a-z]\s*[+-]\s*0(?![.\d])/],
  ["a coefficient of 0", /(?<![\d.,])0[a-z](?![a-z])/],
  ["a denominator of 1", /\\frac\{[^{}]+\}\{1\}/],
  ["a long decimal", /\d\.\d{9,}/],
  ["x over x", /\\frac\{([a-z])\}\{\1\}/],
  ["a missing value", /NaN|undefined(?! when)|Infinity|\[object/]
];
/** English slips that number and noun swaps cause. */
const SLIPS: ReadonlyArray<readonly [string, RegExp]> = [
  ["a before a vowel", /\ba (arrow|apple|orange|egg|event|animal|even|odd|hour|integer|answer|item|account|office)\b/i],
  ["one with a plural", /(?<![\d.,/-])\b1 (feet|inches|hours|miles|meters|days|years|students|minutes|marbles|digits|visits|sessions)\b/],
  ["a plural in the wrong place", /\b(hour|day|foot|mile) of [a-z]+s\b(?= (a|an|the) )/]
];

/** All the math and all the prose a student can see on an item. */
function visible(p: ProblemObject): { math: string[]; prose: string[]; steps: string[] } {
  const math: string[] = [], prose: string[] = [], steps: string[] = [];
  const text = (t: string): void => { prose.push(t); for (const m of t.matchAll(/(?<!\\)\$((?:\\\$|[^$])+?)(?<!\\)\$/g)) math.push(m[1]!); };
  text(p.promptText);
  if (p.promptLatex) math.push(p.promptLatex);
  for (const c of p.choices ?? []) { if (c.latex) math.push(c.latex); else if (c.label) text(c.label); }
  const walk = (v: unknown, key: string): void => {
    if (typeof v === "string") { if (key === "latex" || key === "mathPiece" || key === "math") { math.push(v); steps.push(v); } else text(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(p.steps, "steps"); walk(p.hints, "hints"); walk(p.fadedSteps?.steps, "faded"); walk(p.wordScaffold, "scaffold");
  return { math, prose, steps };
}

const SEEDS = Array.from({ length: 250 }, (_, i) => 1 + i * 37);

describe("the step reader", () => {
  it("reads numeric LaTeX and catches planted mistakes", () => {
    expect(valueOf("\\frac{3}{4} \\cdot (-8)")).toBe(-6);
    expect(valueOf("-2^3")).toBe(-8);
    expect(valueOf("(-2)^2 + 5(3)")).toBe(19);
    expect(valueOf("1{,}200")).toBeNull();
    expect(valueOf("2x + 1")).toBeNull();
    expect(solvedFor(["4k = 4", "k = 1"])).toEqual({ k: 1 });
    expect(checkTex("4k - 3 = 1", { k: 1 }).wrong).toEqual([]);
    expect(checkTex("4k - 3 = 5", { k: 1 }).wrong).toHaveLength(1);
    expect(checkTex("7 + (-3) = 4").wrong).toEqual([]);
    expect(checkTex("7 + (-3) = 10").wrong).toHaveLength(1);
    expect(checkTex("76\\% \\approx \\frac{1}{1}").wrong).toHaveLength(1);
    expect(checkTex("76\\% \\approx \\frac{3}{4}").wrong).toEqual([]);
  });
});

describe("ACT questions, recalculated from their printed text", () => {
  const unsound = (items: Iterable<ProblemObject>): string[] => {
      const problems = new Set<string>();
      const add = (what: string, t: string, p: ProblemObject): void => { if (problems.size < 6) problems.add(`${what}: ${t} [seed ${p.seed}, ${p.surface}]`); };
      for (const p of items) {
        const v = visible(p);
        const work = (p.steps ?? []).flatMap((st) => (st.latex ? [st.latex] : []));
        const vars = solvedFor(work);
        for (const t of work) for (const w of checkTex(t, vars).wrong) add("false step", w, p);
        for (const t of v.steps) for (const w of checkTex(t).wrong) add("false step", w, p);
        for (const t of v.math) for (const [what, re] of UNFINISHED) if (re.test(t)) add(what, t, p);
        for (const t of v.prose) for (const [what, re] of [...SLIPS, UNFINISHED[5]!, UNFINISHED[7]!]) if (re.test(t)) add(what, t, p);
      }
      return [...problems];
  };
  for (const s of ACT_SKILLS) {
    it(`${s.id}: every numeric step is true and no math is unfinished`, () => {
      expect(unsound((["study", "drill"] as const).flatMap((surface) => SEEDS.map((seed) => generateSkill(s.id, seed, { surface }))))).toEqual([]);
    });
  }
  for (const l of [...LONG, ...FIGURE_TYPES]) {
    it(`${l.skill} ${l.variant} (own type): every numeric step is true and no math is unfinished`, () => {
      expect(unsound(SEEDS.map((seed) => { const rng = createRng(deriveSeed("long-steps", l.variant, seed)); return finish(l.skill, seed, "study", rng, l.gen.make(rng, "study")); }))).toEqual([]);
    });
  }
  it("covers the level 6 and 7 templates too", () => {
    for (const [id, h] of Object.entries(HARD)) {
      const found = SEEDS.some((seed) => (generateSkill(id, seed, { surface: "study" }).answer.meta as { variant?: string }).variant === h.variant);
      expect(found, id).toBe(true);
    }
  });
});
