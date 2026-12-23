/** Shared builders for the Unit 2+ generators: one call turns a parameter record into a finished `Draft`. */
import type { ProblemObject } from "@vdm/contracts";
import { Rational } from "@vdm/math-kernel";
import { enoughRecipes, faded, metaOf, numKey, tex, scaffold, textKey, wrongsOf, type Closer, type Draft, type ScaffoldInput, type Step, type WrongSpec } from "./kit.ts";

export type Errs = Readonly<Record<string, (q: any) => string | number | Rational | null>>;

/** Integer or null: keeps every numeric choice in an item the same kind of number (no fraction tell). */
export const whole = (v: number | Rational | null): number | null => {
  if (v === null) return null;
  if (typeof v === "number") return Number.isInteger(v) ? v : null;
  return v.d === 1n ? Number(v.n) : null;
};
export const ratio = (n: number, d: number): number | null => (d !== 0 && n % d === 0 ? n / d : null);
export const money = (n: number): string => `\\$${n}`;

interface Common {
  variant: string;
  level: number;
  steps: number;
  closer: Closer;
  stem: string;
  solution: Step[];
  hints: string[];
  modeling?: boolean;
  noteGiven?: boolean;
  scaffold?: ScaffoldInput;
  fade?: boolean;
  params: Record<string, unknown>;
}

export interface NumItem extends Common {
  key: number | Rational;
  errs: Errs;
  specs: WrongSpec[];
}

/** Integer-key numeric item. Returns null when the errors cannot give three distinct choices over three recipes. */
export function numDraft(s: NumItem): Draft | null {
  const choices = { key: numKey(s.key), wrong: wrongsOf(s.params, s.errs, s.specs) };
  if (!enoughRecipes(choices)) return null;
  return {
    stem: s.stem, variant: s.variant, level: s.level, steps: s.steps, closer: s.closer, mode: "numeric",
    ...(s.modeling ? { modeling: true } : {}), ...(s.noteGiven ? { noteGiven: true } : {}),
    answer: typeof s.key === "number" ? String(s.key) : tex(s.key), choices, solution: s.solution, hints: s.hints,
    fadedSteps: s.fade ? faded(s.solution) : null, wordScaffold: s.scaffold ? scaffold(s.scaffold) : null,
    params: { variant: s.variant, ...s.params }
  };
}

export interface TextItem extends Common {
  /** `latex` for expressions and equations, `label` for sentences. */
  kind: "latex" | "label";
  keyText: string;
  errs: Errs;
  specs: WrongSpec[];
  exempt?: boolean;
}

export function textDraft(s: TextItem): Draft | null {
  const choices = { key: textKey(s.kind, s.keyText), wrong: wrongsOf(s.params, s.errs, s.specs, s.kind) };
  if (s.exempt ? new Set([s.keyText, ...choices.wrong.map((c) => c.latex ?? c.label)]).size < 4 : !enoughRecipes(choices)) return null;
  return {
    stem: s.stem, variant: s.variant, level: s.level, steps: s.steps, closer: s.closer, mode: s.kind === "latex" ? "expression" : "verbal",
    ...(s.exempt ? { recipeExempt: true } : {}), ...(s.modeling ? { modeling: true } : {}), ...(s.noteGiven ? { noteGiven: true } : {}),
    answer: s.keyText, choices, solution: s.solution, hints: s.hints,
    fadedSteps: s.fade ? faded(s.solution) : null, wordScaffold: s.scaffold ? scaffold(s.scaffold) : null,
    params: { variant: s.variant, ...s.params }
  };
}

/** The item's parameters plus the displayed key, for `verify()`. */
export function readItem(p: ProblemObject): { q: any; variant: string; keyText: string; key: number } {
  const m = metaOf(p);
  const keyText = p.choices?.find((c) => c.isCorrect)?.latex ?? p.choices?.find((c) => c.isCorrect)?.label ?? "";
  return { q: m.params, variant: m.variant ?? "", keyText, key: Number(keyText) };
}

/** Pick from a list without repeats of the previous pick; used by variant builders that fall back to fixed params. */
export const attempt = <Q>(draw: () => Q, build: (q: Q) => Draft | null, fixed: Q): Draft => {
  for (let i = 0; i < 100; i++) {
    const d = build(draw());
    if (d) return d;
  }
  const d = build(fixed);
  if (!d) throw new Error("Fallback parameters must build");
  return d;
};

/** Polynomial text from descending coefficients (`[2, -3, 0]` becomes `2x^2 - 3x`); `0` when empty. */
export const polyTex = (c: readonly number[]): string => {
  const n = c.length - 1;
  const parts: string[] = [];
  c.forEach((k, i) => {
    const e = n - i;
    if (k === 0) return;
    const mag = Math.abs(k);
    const v = e === 0 ? String(mag) : `${mag === 1 ? "" : mag}${e === 1 ? "x" : `x^${e}`}`;
    parts.push((parts.length ? (k < 0 ? " - " : " + ") : k < 0 ? "-" : "") + v);
  });
  return parts.length ? parts.join("") : "0";
};
export const evalPoly = (c: readonly number[], x: number): number => c.reduce((a, k) => a * x + k, 0);
const TEST_X = [-3, -2, -1, 0, 1, 2, 3, 5];
/**
 * Polynomial-identity check: the key's coefficients reproduce `target` at every test point, each wrong choice's
 * coefficients differ somewhere, and every displayed text equals `fmt` of its coefficients.
 */
export function polyVerify(p: ProblemObject, arr: Readonly<Record<string, (q: any) => number[]>>, target: (q: any, x: number) => number, fmt: (c: number[]) => string = polyTex): boolean {
  const m = metaOf(p);
  const q = m.params as any;
  const keyC = arr.key?.(q);
  const key = p.choices?.find((c) => c.isCorrect);
  if (!keyC || !key || key.latex !== fmt(keyC) || !TEST_X.every((x) => evalPoly(keyC, x) === target(q, x))) return false;
  return (p.choices ?? []).filter((c) => !c.isCorrect).every((c) => {
    const why = m.whys[c.id];
    const f = why ? arr[why] : undefined;
    return f !== undefined && why !== "key" && c.latex === fmt(f(q)) && TEST_X.some((x) => evalPoly(f(q), x) !== target(q, x));
  });
}

/** Complex number text `a + bi`. */
export const cx = (a: number, b: number): string => {
  if (b === 0) return String(a);
  const im = `${Math.abs(b) === 1 ? "" : Math.abs(b)}i`;
  if (a === 0) return b < 0 ? `-${im}` : im;
  return `${a} ${b < 0 ? "-" : "+"} ${im}`;
};

/** Show each wrong choice's mistake to the student as its feedback. */
export const told = (specs: WrongSpec[]): WrongSpec[] => specs.map((x) => ({ ...x, fb: x.trace }));
