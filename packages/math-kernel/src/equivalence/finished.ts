/**
 * "Is the work done?" checks for answers already known to be mathematically equivalent to the key.
 *
 * Equivalence alone accepts the question typed back (`108 / 9`, `3x + 5x`, `2x + 1 = 25`). Each check returns the
 * step that is still missing, or null when the answer is finished. The caller also runs the check on the answer
 * key: a key that does not satisfy a check switches that check off, so a key is never rejected.
 */
import { Polynomial } from "../exact/polynomial.ts";
import { Rational } from "../exact/rational.ts";
import { evaluate, freeVariables, type Node, type Statement } from "./parser.ts";

export type FinishNudge =
  | "finish_arithmetic"
  | "reduce_fraction"
  | "reduce_rational"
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

/** True when `node` contains a division operator anywhere. */
export function hasDivision(node: Node): boolean {
  if (node.k === "bin") return node.op === "/" || hasDivision(node.a) || hasDivision(node.b);
  if (node.k === "neg" || node.k === "deg") return hasDivision(node.a);
  if (node.k === "fn") return hasDivision(node.a) || (node.base ? hasDivision(node.base) : false);
  return false;
}

/** True when `node` contains a denominator with at least one variable (e.g. `(x + 3)/(x - 2)` or `y^5/x^5`). */
export function hasDenominatorVariable(node: Node): boolean {
  if (node.k === "bin") {
    if (node.op === "/" && freeVariables(node.b).length > 0) return true;
    return hasDenominatorVariable(node.a) || hasDenominatorVariable(node.b);
  }
  if (node.k === "neg" || node.k === "deg") return hasDenominatorVariable(node.a);
  if (node.k === "fn") return hasDenominatorVariable(node.a) || (node.base ? hasDenominatorVariable(node.base) : false);
  return false;
}

function hasNegativeExponent(node: Node): boolean {
  if (node.k === "bin") {
    if (node.op === "^") {
      const exp = evaluate(node.b, {});
      if (Number.isFinite(exp) && exp < 0) return true;
    }
    return hasNegativeExponent(node.a) || hasNegativeExponent(node.b);
  }
  if (node.k === "neg" || node.k === "deg") return hasNegativeExponent(node.a);
  if (node.k === "fn") return hasNegativeExponent(node.a) || (node.base ? hasNegativeExponent(node.base) : false);
  return false;
}

interface RatTerm {
  coeff: Rational;
  exps: Record<string, number>;
}

function ratKey(exps: Record<string, number>): string {
  return Object.entries(exps)
    .filter(([, e]) => e > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([v, e]) => `${v}^${e}`)
    .join("*");
}

function addRat(a: Map<string, RatTerm>, b: Map<string, RatTerm>, sign: 1 | -1): Map<string, RatTerm> {
  const out = new Map<string, RatTerm>();
  for (const [k, t] of a) out.set(k, { coeff: t.coeff, exps: { ...t.exps } });
  for (const [k, t] of b) {
    const prev = out.get(k);
    const delta = sign === 1 ? t.coeff : t.coeff.neg();
    const next = prev ? prev.coeff.add(delta) : delta;
    if (next.isZero()) out.delete(k);
    else out.set(k, { coeff: next, exps: { ...t.exps } });
  }
  return out;
}

function mulRat(a: Map<string, RatTerm>, b: Map<string, RatTerm>): Map<string, RatTerm> {
  const out = new Map<string, RatTerm>();
  for (const ta of a.values()) {
    for (const tb of b.values()) {
      const exps: Record<string, number> = { ...ta.exps };
      for (const [v, e] of Object.entries(tb.exps)) exps[v] = (exps[v] ?? 0) + e;
      const k = ratKey(exps);
      const prod = ta.coeff.mul(tb.coeff);
      const prev = out.get(k);
      const next = prev ? prev.coeff.add(prod) : prod;
      if (next.isZero()) out.delete(k);
      else out.set(k, { coeff: next, exps });
    }
  }
  return out;
}

/** Converts a division-free polynomial AST into exact rational terms, or null if non-polynomial. */
function polyTerms(node: Node): Map<string, RatTerm> | null {
  switch (node.k) {
    case "num": {
      if (!Number.isFinite(node.v)) return null;
      const r = Rational.tryParse(String(node.v));
      if (!r) return null;
      const m = new Map<string, RatTerm>();
      if (!r.isZero()) m.set("", { coeff: r, exps: {} });
      return m;
    }
    case "var": {
      const exps = { [node.name]: 1 };
      return new Map([[ratKey(exps), { coeff: Rational.ONE, exps }]]);
    }
    case "neg": {
      const inner = polyTerms(node.a);
      if (!inner) return null;
      const out = new Map<string, RatTerm>();
      for (const [k, t] of inner) out.set(k, { coeff: t.coeff.neg(), exps: t.exps });
      return out;
    }
    case "bin": {
      if (node.op === "+" || node.op === "-") {
        const a = polyTerms(node.a);
        const b = polyTerms(node.b);
        return a && b ? addRat(a, b, node.op === "+" ? 1 : -1) : null;
      }
      if (node.op === "*") {
        const a = polyTerms(node.a);
        const b = polyTerms(node.b);
        return a && b ? mulRat(a, b) : null;
      }
      if (node.op === "^") {
        const exp = evaluate(node.b, {});
        if (!Number.isInteger(exp) || exp < 0 || exp > 12) return null;
        const base = polyTerms(node.a);
        if (!base) return null;
        let acc = new Map<string, RatTerm>([["", { coeff: Rational.ONE, exps: {} }]]);
        for (let i = 0; i < exp; i++) acc = mulRat(acc, base);
        return acc;
      }
      return null;
    }
    default:
      return null;
  }
}

function gcdBig(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function polyContent(terms: Map<string, RatTerm>): bigint | null {
  let g = 0n;
  for (const t of terms.values()) {
    if (!t.coeff.isInteger()) return null;
    g = gcdBig(g, t.coeff.n);
  }
  return g;
}

function toUnivariate(terms: Map<string, RatTerm>, variable: string): Polynomial {
  let maxDeg = 0;
  for (const t of terms.values()) {
    const d = t.exps[variable] ?? 0;
    if (d > maxDeg) maxDeg = d;
  }
  const coeffs: Rational[] = Array.from({ length: maxDeg + 1 }, () => Rational.ZERO);
  for (const t of terms.values()) {
    const d = t.exps[variable] ?? 0;
    coeffs[d] = (coeffs[d] ?? Rational.ZERO).add(t.coeff);
  }
  return Polynomial.fromCoeffs(coeffs, variable);
}

function evalOtherVars(terms: Map<string, RatTerm>, keep: string, values: Record<string, bigint>): Polynomial {
  let maxDeg = 0;
  for (const t of terms.values()) {
    const d = t.exps[keep] ?? 0;
    if (d > maxDeg) maxDeg = d;
  }
  const coeffs: Rational[] = Array.from({ length: maxDeg + 1 }, () => Rational.ZERO);
  for (const t of terms.values()) {
    let scale = t.coeff;
    for (const [v, e] of Object.entries(t.exps)) {
      if (v === keep || e === 0) continue;
      const val = values[v] ?? 1n;
      let p = 1n;
      for (let i = 0; i < e; i++) p *= val;
      scale = scale.mul(Rational.of(p, 1n));
    }
    const d = t.exps[keep] ?? 0;
    coeffs[d] = (coeffs[d] ?? Rational.ZERO).add(scale);
  }
  return Polynomial.fromCoeffs(coeffs, keep);
}

/**
 * Checks that one side (numerator or denominator) of a rational expression is either a clean expanded polynomial
 * or a clean product of polynomial factors (e.g. `(x + 1)(x - 1)` or `2(x - 3)`), with no nested division,
 * uncombined like terms, unmultiplied numbers (`2 * 3`), or repeated bare variables (`x * x`).
 */
function isCleanRationalSide(side: Node, task: FinishTask): boolean {
  if (hasDivision(side)) return false;
  // Unwrap at most one unary minus; a double minus `--x` is unfinished.
  const body = side.k === "neg" ? side.a : side;
  if (body.k === "neg") return false;
  // Single polynomial (not a product): must be clean expanded.
  if (!(body.k === "bin" && body.op === "*")) {
    if (body.k === "bin" && body.op === "^") {
      const exp = evaluate(body.b, {});
      if (!Number.isInteger(exp) || exp < 2) return false;
      return freeVariables(body.a).length > 0 && expandedNudge(body.a, task) === null;
    }
    return expandedNudge(body, task) === null;
  }
  // Product of factors: flatten `*` and validate each factor.
  const factors: Node[] = [];
  const collect = (n: Node): void => {
    if (n.k === "bin" && n.op === "*") {
      collect(n.a);
      collect(n.b);
    } else factors.push(n);
  };
  collect(body);
  let numCount = 0;
  const monoVars = new Set<string>();
  for (const raw of factors) {
    if (raw.k === "neg") return false;
    let f: Node = raw;
    if (f.k === "bin" && f.op === "^") {
      const exp = evaluate(f.b, {});
      if (!Number.isInteger(exp) || exp < 2) return false;
      if (freeVariables(f.a).length === 0) return false;
      f = f.a;
    }
    if (f.k === "num") {
      numCount++;
      if (numCount > 1 || f.v === 0 || f.v === 1) return false;
      continue;
    }
    if (f.k === "var") {
      if (monoVars.has(f.name)) return false;
      monoVars.add(f.name);
      continue;
    }
    if (expandedNudge(f, task) !== null) return false;
  }
  return true;
}

/**
 * Lowest-terms check for rational expressions: must be a single fraction `N / D` (optionally negated),
 * with clean numerator and denominator, no nested fractions, no common numeric factor > 1,
 * and no common polynomial or variable factor.
 */
export function rationalNudge(node: Node, task: FinishTask): FinishNudge | null {
  if (task.positiveExponents && hasNegativeExponent(node)) return "use_positive_exponents";
  const outerNeg = node.k === "neg";
  const core = outerNeg ? node.a : node;
  if (core.k === "neg") return "reduce_rational";
  if (!(core.k === "bin" && core.op === "/")) return "reduce_rational";

  const numNode = core.a;
  const denNode = core.b;
  if (outerNeg && (numNode.k === "neg" || denNode.k === "neg")) return "reduce_rational";
  if (numNode.k === "neg" && denNode.k === "neg") return "reduce_rational";
  if (!isCleanRationalSide(numNode, task) || !isCleanRationalSide(denNode, task)) return "reduce_rational";

  const numTerms = polyTerms(numNode);
  const denTerms = polyTerms(denNode);
  if (!numTerms || !denTerms) return null;
  if (numTerms.size === 0 || denTerms.size === 0) return "reduce_rational";

  // Trivial denominator ±1 (e.g. `(x + 3)/1`) is unfinished.
  const denList = [...denTerms.values()];
  if (denList.length === 1 && Object.keys(denList[0]!.exps).length === 0 && denList[0]!.coeff.abs().eq(Rational.ONE)) {
    return "reduce_rational";
  }

  // Common integer factor > 1 across all terms of numerator and denominator (e.g. `(2x + 6)/(2x - 4)`).
  const nContent = polyContent(numTerms);
  const dContent = polyContent(denTerms);
  if (nContent !== null && dContent !== null && gcdBig(nContent, dContent) > 1n) return "reduce_rational";

  // Common variable factor across all terms of both numerator and denominator (e.g. `(x^2 + 3x)/(x^2 - x)`).
  const vars = new Set<string>();
  for (const t of [...numTerms.values(), ...denTerms.values()]) {
    for (const [v, e] of Object.entries(t.exps)) if (e > 0) vars.add(v);
  }
  for (const v of vars) {
    const nMin = Math.min(...[...numTerms.values()].map((t) => t.exps[v] ?? 0));
    const dMin = Math.min(...[...denTerms.values()].map((t) => t.exps[v] ?? 0));
    if (nMin >= 1 && dMin >= 1) return "reduce_rational";
  }

  // Exact polynomial GCD for single-variable rational expressions (catches common factors and opposite factors).
  if (vars.size === 1) {
    const v = [...vars][0]!;
    const g = Polynomial.gcd(toUnivariate(numTerms, v), toUnivariate(denTerms, v));
    if (g.degree() >= 1) return "reduce_rational";
  } else if (vars.size > 1) {
    // Multivariate common factor check via three prime-like evaluations of the remaining variables.
    const list = [...vars].sort();
    const keep = list[0]!;
    const others = list.slice(1);
    const probes = [3n, 7n, 13n];
    let commonAll = true;
    for (const base of probes) {
      const vals: Record<string, bigint> = {};
      others.forEach((v, idx) => (vals[v] = base + BigInt(idx * 4)));
      const pN = evalOtherVars(numTerms, keep, vals);
      const pD = evalOtherVars(denTerms, keep, vals);
      if (pN.isZero() || pD.isZero() || Polynomial.gcd(pN, pD).degree() < 1) {
        commonAll = false;
        break;
      }
    }
    if (commonAll) return "reduce_rational";
  }

  return null;
}
