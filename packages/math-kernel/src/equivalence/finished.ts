/**
 * "Is the work done?" checks for answers already known to be mathematically equivalent to the key.
 *
 * Equivalence alone accepts the question typed back (`108 / 9`, `3x + 5x`, `2x + 1 = 25`). Each check returns the
 * step that is still missing, or null when the answer is finished. The caller also runs the check on the answer
 * key: a key that does not satisfy a check switches that check off, so a key is never rejected.
 */
import { evaluate, freeVariables, type Node, type Statement } from "./parser.ts";

export type FinishNudge =
  | "finish_arithmetic"
  | "reduce_fraction"
  | "combine_like_terms"
  | "simplify_expression"
  | "simplify_radical"
  | "rationalize_denominator"
  | "use_positive_exponents"
  | "finish_solving"
  | "variable_on_left"
  | "use_slope_intercept"
  | "use_standard_form"
  | "factor_out_negative";

/** What the question asks for, beyond the right value. */
export interface FinishTask {
  /** Expression answers: like terms combined and parentheses cleared. */
  expanded?: boolean;
  /** Fractions must be in lowest terms (the question says so). */
  reduced?: boolean;
  positiveExponents?: boolean;
  /** The question allows a power of this base as the number (`10^8`). */
  powerBase?: number;
  /** Inequality must read `x > 4`, not `4 < x`. */
  variableOnLeft?: boolean;
  slopeIntercept?: boolean;
  /** `Ax + By = C` with whole-number coefficients and A > 0. */
  integerStandardForm?: boolean;
  /** "Factor out the negative GCF". */
  negativeGcf?: boolean;
}

const isInt = (v: number) => Number.isInteger(v);

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Drops one minus sign; `-(-22)` still has work left. */
function stripSign(n: Node): Node {
  return n.k === "neg" ? n.a : n;
}

/** A finished number: one whole number, decimal or fraction, with nothing left to calculate. */
export function numberNudge(node: Node, task: FinishTask): FinishNudge | null {
  const n = stripSign(node);
  if (n.k === "num") return null;
  if (n.k === "bin" && n.op === "/") {
    const a = stripSign(n.a);
    const b = stripSign(n.b);
    if (a.k !== "num" || b.k !== "num" || !isInt(a.v) || !isInt(b.v) || b.v === 0) return "finish_arithmetic";
    if (a.v % b.v === 0) return "finish_arithmetic";
    return task.reduced && gcd(a.v, b.v) > 1 ? "reduce_fraction" : null;
  }
  if (task.powerBase !== undefined && n.k === "bin" && n.op === "^" && n.a.k === "num" && n.a.v === task.powerBase && stripSign(n.b).k === "num") return null;
  return "finish_arithmetic";
}

interface Term {
  nums: number[];
  dens: number[];
  numVars: Array<{ name: string; exp: number }>;
  denVars: Array<{ name: string; exp: number }>;
  numRoots: Node[];
  denRoots: Node[];
  /** Holds something a finished term never holds (a sum in parentheses, a power of a number or product). */
  open: "sum" | "arithmetic" | null;
  sign: 1 | -1;
}

function sumTerms(n: Node): Node[] {
  if (n.k === "bin" && n.op === "+") return [...sumTerms(n.a), ...sumTerms(n.b)];
  if (n.k === "bin" && n.op === "-") return [...sumTerms(n.a), ...sumTerms(n.b).map((x): Node => ({ k: "neg", a: x }))];
  if (n.k === "neg" && sumTerms(n.a).length === 1) return [n];
  return [n];
}

function readTerm(node: Node): Term {
  const t: Term = { nums: [], dens: [], numVars: [], denVars: [], numRoots: [], denRoots: [], open: null, sign: 1 };
  const walk = (n: Node, top: boolean): void => {
    if (n.k === "neg") {
      t.sign = t.sign === 1 ? -1 : 1;
      walk(n.a, top);
    } else if (n.k === "num") (top ? t.nums : t.dens).push(n.v);
    else if (n.k === "var") (top ? t.numVars : t.denVars).push({ name: n.name, exp: 1 });
    else if (n.k === "bin" && n.op === "*") {
      walk(n.a, top);
      walk(n.b, top);
    } else if (n.k === "bin" && n.op === "/") {
      walk(n.a, top);
      walk(n.b, !top);
    } else if (n.k === "bin" && n.op === "^") {
      const exp = evaluate(n.b, {});
      if (n.a.k === "var" && Number.isFinite(exp)) (top ? t.numVars : t.denVars).push({ name: n.a.name, exp });
      else t.open ??= freeVariables(n.a).length === 0 ? "arithmetic" : "sum";
    } else if (n.k === "fn" && (n.name === "sqrt" || n.name === "root")) (top ? t.numRoots : t.denRoots).push(n);
    else t.open ??= freeVariables(n).length === 0 ? "arithmetic" : "sum";
  };
  walk(node, true);
  return t;
}

/** A sum of finished terms: no parentheses, no unlike factors left to multiply, no like terms left to combine. */
export function expandedNudge(node: Node, task: FinishTask, radical = false): FinishNudge | null {
  const seen = new Set<string>();
  const terms = sumTerms(node);
  for (const raw of terms) {
    const t = readTerm(raw);
    if (t.open) return t.open === "sum" ? "simplify_expression" : radical ? "simplify_radical" : "finish_arithmetic";
    if (t.denRoots.length > 0) return "rationalize_denominator";
    if (t.numRoots.length > 1) return "simplify_radical";
    const num = t.nums.filter((v) => v !== 1);
    const den = t.dens.filter((v) => v !== 1);
    if (num.length > 1 || den.length > 1) return "finish_arithmetic";
    const n = num[0] ?? 1;
    const d = den[0] ?? 1;
    if (n === 0 && terms.length > 1) return "combine_like_terms";
    if (d !== 1 && isInt(n) && isInt(d) && gcd(n, d) > 1) return "finish_arithmetic";
    if (d !== 1 && (!isInt(n) || !isInt(d))) return "finish_arithmetic";
    const names = [...t.numVars, ...t.denVars].map((v) => v.name);
    if (new Set(names).size !== names.length) return "simplify_expression";
    if ([...t.numVars, ...t.denVars].some((v) => v.exp === 0)) return "simplify_expression";
    if (task.positiveExponents && [...t.numVars, ...t.denVars].some((v) => v.exp < 0)) return "use_positive_exponents";
    const powers = [...t.numVars, ...t.denVars.map((v) => ({ name: v.name, exp: -v.exp }))].sort((a, b) => a.name.localeCompare(b.name));
    const root = t.numRoots[0];
    const key = JSON.stringify([powers, root ? rootKey(root) : ""]);
    if (seen.has(key)) return radical ? "simplify_radical" : "combine_like_terms";
    seen.add(key);
  }
  return null;
}

function rootKey(n: Node): string {
  if (n.k !== "fn") return "";
  const inside = freeVariables(n.a).length === 0 ? String(evaluate(n.a, {})) : JSON.stringify(n.a);
  return `${n.name}:${n.base ? evaluate(n.base, {}) : 2}:${inside}`;
}

const bare = (n: Node, name: string) => n.k === "var" && n.name === name;

type Relation = Extract<Statement, { kind: "relation" }>;

/** The variable an answer key solves for: `x = 12`, `x > 4`, `-2 < x <= 5`; null when the key is not in solved form. */
export function solvedVariable(key: Relation): string | null {
  const names = [...new Set(key.terms.flatMap((t) => freeVariables(t)))];
  return names.length === 1 && key.terms.filter((t) => bare(t, names[0]!)).length === 1 && key.terms.every((t) => bare(t, names[0]!) || freeVariables(t).length === 0) ? names[0]! : null;
}

/** `x = 12`, `12 = x`, `x > 4`, `-2 < x <= 5`: the variable alone and finished numbers everywhere else. */
export function solvedNudge(st: Relation, name: string, task: FinishTask): FinishNudge | null {
  if (st.terms.filter((t) => bare(t, name)).length !== 1) return "finish_solving";
  for (const t of st.terms) {
    if (bare(t, name)) continue;
    if (freeVariables(t).length > 0) return "finish_solving";
    const n = numberNudge(t, task);
    if (n) return n;
  }
  return task.variableOnLeft && st.terms.length === 2 && !bare(st.terms[0]!, name) ? "variable_on_left" : null;
}

/** `y = mx + b` with the right side simplified. */
export function slopeInterceptNudge(st: Relation, task: FinishTask): FinishNudge | null {
  if (st.terms.length !== 2) return "use_slope_intercept";
  const [l, r] = st.terms as [Node, Node];
  const rhs = bare(l, "y") ? r : bare(r, "y") ? l : null;
  if (!rhs || freeVariables(rhs).includes("y")) return "use_slope_intercept";
  return expandedNudge(rhs, task);
}

export function standardFormNudge(st: Relation, task: FinishTask): FinishNudge | null {
  if (st.terms.length !== 2) return "use_standard_form";
  const [l, r] = st.terms as [Node, Node];
  const left = expandedNudge(l, task) ?? numberNudge(r, task);
  if (left) return left;
  const terms = sumTerms(l).map(readTerm);
  const whole = (t: Term) => t.dens.every((d) => d === 1) && t.nums.every(isInt);
  if (terms.some((t) => t.numVars.length !== 1 || !whole(t)) || !isInt(evaluate(r, {}))) return "use_standard_form";
  const lead = terms.find((t) => t.numVars[0]!.name === "x") ?? terms[0]!;
  return lead.sign * (lead.nums[0] ?? 1) > 0 ? null : "use_standard_form";
}

/** "Factor out the negative GCF" leaves a positive first term inside the parentheses. */
export function negativeGcfNudge(node: Node): FinishNudge | null {
  let found: FinishNudge | null = null;
  const walk = (n: Node): void => {
    if (n.k === "neg") walk(n.a);
    else if (n.k === "bin" && n.op === "*") {
      walk(n.a);
      walk(n.b);
    } else {
      const terms = sumTerms(n).map(readTerm);
      if (terms.length < 2) return;
      const lead = terms.reduce((a, b) => (degree(b) > degree(a) ? b : a));
      if (lead.sign * (lead.nums[0] ?? 1) < 0) found = "factor_out_negative";
    }
  };
  walk(node);
  return found;
}

function degree(t: Term): number {
  return t.numVars.reduce((s, v) => s + v.exp, 0);
}
