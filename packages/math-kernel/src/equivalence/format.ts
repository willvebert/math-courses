import { FactoredPoly } from "../exact/factored-poly.ts";
import { Polynomial } from "../exact/polynomial.ts";
import { Rational } from "../exact/rational.ts";
import { evaluate, freeVariables, parseExpression, tryParseStatement, type Node } from "./parser.ts";

/**
 * Non-penalizing format nudges: the value is right but the form is not what the item asked for.
 * A `needs_format` result never breaks a streak, lowers accuracy, or touches FSRS.
 */
export type FormatNudge =
  | "reduce_fraction"
  | "reduce_rational"
  | "use_fraction"
  | "use_decimal"
  | "use_integer"
  | "improper_fraction"
  | "use_slope_intercept"
  | "use_standard_form"
  | "isolate_variable"
  | "rationalize_denominator"
  | "simplify_radical"
  | "use_prime_factorization"
  | "use_scientific_notation"
  | "use_exact_pi"
  | "factor_completely"
  | "factor_out_gcf"
  | "finish_arithmetic"
  | "combine_like_terms"
  | "simplify_expression"
  | "use_positive_exponents"
  | "finish_solving"
  | "variable_on_left"
  | "factor_out_negative";

export const FORMAT_NUDGE_MESSAGES: Record<FormatNudge, string> = {
  reduce_fraction: "Right value — now reduce the fraction to lowest terms.",
  reduce_rational: "Right so far, but not finished. Write it as a single fraction in lowest terms with no common factors left.",
  use_fraction: "Right value — enter it as a fraction instead of a decimal.",
  use_decimal: "Right value — enter it as a decimal.",
  use_integer: "Right value — simplify it to a whole number.",
  improper_fraction: "Right value — write it as an improper fraction (like 7/4), not a mixed number.",
  use_slope_intercept: "Right line — now write it as y = mx + b.",
  use_standard_form: "Right line — now write it in standard form Ax + By = C.",
  isolate_variable: "Right relationship — now isolate the variable on one side.",
  rationalize_denominator: "Right value — rationalize the denominator.",
  simplify_radical: "Right value — simplify the radical (pull out perfect squares).",
  use_prime_factorization: "Right value — write it as a product of prime factors (like 2^3 * 3).",
  use_scientific_notation: "Right value — write it in scientific notation a × 10^n with 1 ≤ |a| < 10.",
  use_exact_pi: "Right value — leave your answer exact in terms of π.",
  factor_completely: "Equivalent expression — keep factoring until every factor is completely factored.",
  factor_out_gcf: "Equivalent expression — factor out the greatest common factor (GCF) completely.",
  finish_arithmetic: "Right so far, but not finished. Work it out to a single number, with no operations or unreduced fractions left.",
  combine_like_terms: "Right so far, but not finished. Combine the like terms.",
  simplify_expression: "Right so far, but not finished. Clear the parentheses and simplify every term.",
  use_positive_exponents: "Right so far, but not finished. Rewrite it with positive exponents only.",
  finish_solving: "Right so far, but not finished. Keep going until the variable is alone on one side and a number is on the other.",
  variable_on_left: "Right relationship. Now write it with the variable on the left.",
  factor_out_negative: "Equivalent expression. The question asks for the negative GCF, so factor out the negative sign too."
};

export type RequiredForm =
  | "any"
  | "simplified_fraction"
  | "simplified_rational"
  | "fraction"
  | "decimal"
  | "integer"
  | "slope_intercept"
  | "standard_form"
  | "isolated"
  | "prime_factorization"
  | "scientific_notation"
  | "simplified_radical"
  | "exact_pi"
  | "factored_complete"
  | "factored_gcf";

function isPlainFraction(s: string): { n: bigint; d: bigint } | null {
  const m = /^\s*([+-]?\d+)\s*\/\s*([+-]?\d+)\s*$/.exec(s.replace(/\u2212/g, "-"));
  if (m) return { n: BigInt(m[1] as string), d: BigInt(m[2] as string) };
  const f = /^\s*(-?)\\[dt]?frac\{(\d+)\}\{(\d+)\}\s*$/.exec(s);
  if (f) return { n: BigInt(`${f[1]}${f[2]}`), d: BigInt(f[3] as string) };
  return null;
}

/** Numeric answers: only called once the value is already known to be correct. */
export function numericFormatNudge(input: string, required: RequiredForm): FormatNudge | null {
  const s = input.trim();
  if (/^[+-]?\d+\s+\d+\/\d+$/.test(s) && required !== "any") return "improper_fraction";
  const frac = isPlainFraction(s);
  const isDecimal = /^[+-]?(\d+\.\d*|\.\d+)$/.test(s.replace(/\u2212/g, "-"));
  switch (required) {
    case "simplified_fraction":
    case "fraction": {
      if (isDecimal) return "use_fraction";
      if (frac && frac.d !== 0n) {
        const r = Rational.of(frac.n, frac.d);
        if (r.isInteger() && frac.d !== 1n) return "use_integer";
        if (required === "simplified_fraction" && (r.n !== (frac.d < 0n ? -frac.n : frac.n) || r.d !== (frac.d < 0n ? -frac.d : frac.d))) {
          return "reduce_fraction";
        }
      }
      return null;
    }
    case "decimal":
      return frac ? "use_decimal" : null;
    case "integer":
      return /^[+-]?\d+$/.test(s) ? null : "use_integer";
    default:
      return null;
  }
}

function isBareVariable(n: Node | undefined, name?: string): boolean {
  return !!n && n.k === "var" && (name === undefined || n.name === name);
}

/** Equation answers (already known to be equivalent). */
export function relationFormatNudge(input: string, required: RequiredForm, dependent = "y"): FormatNudge | null {
  if (required === "any") return null;
  const st = tryParseStatement(input);
  if (!st || st.kind !== "relation" || st.terms.length !== 2) return null;
  const [lhs, rhs] = st.terms as [Node, Node];
  if (required === "slope_intercept" || required === "isolated") {
    const ok = isBareVariable(lhs, dependent) && !freeVariables(rhs).includes(dependent);
    if (ok) return null;
    return required === "slope_intercept" ? "use_slope_intercept" : "isolate_variable";
  }
  if (required === "standard_form") {
    const rhsVars = freeVariables(rhs);
    return rhsVars.length === 0 ? null : "use_standard_form";
  }
  return null;
}

function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

function isPrimeFactorTree(n: Node): boolean {
  if (n.k === "num") return isPrime(n.v);
  if (n.k === "bin" && n.op === "*") return isPrimeFactorTree(n.a) && isPrimeFactorTree(n.b);
  if (n.k === "bin" && n.op === "^") {
    return n.a.k === "num" && isPrime(n.a.v) && n.b.k === "num" && Number.isInteger(n.b.v) && n.b.v >= 1;
  }
  return false;
}

interface MonomialTerm {
  coeff: Rational;
  exps: Record<string, number>;
}

function monomialKey(exps: Record<string, number>): string {
  return Object.entries(exps)
    .filter(([, e]) => e > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([v, e]) => `${v}^${e}`)
    .join("*");
}

function addTerms(a: Map<string, MonomialTerm>, b: Map<string, MonomialTerm>, sign: 1 | -1): Map<string, MonomialTerm> {
  const out = new Map<string, MonomialTerm>();
  for (const [k, t] of a) out.set(k, { coeff: t.coeff, exps: { ...t.exps } });
  for (const [k, t] of b) {
    const prev = out.get(k);
    const next = prev ? prev.coeff.add(sign === 1 ? t.coeff : t.coeff.neg()) : sign === 1 ? t.coeff : t.coeff.neg();
    if (next.isZero()) out.delete(k);
    else out.set(k, { coeff: next, exps: { ...t.exps } });
  }
  return out;
}

function mulTerms(a: Map<string, MonomialTerm>, b: Map<string, MonomialTerm>): Map<string, MonomialTerm> {
  const out = new Map<string, MonomialTerm>();
  for (const ta of a.values()) {
    for (const tb of b.values()) {
      const exps: Record<string, number> = { ...ta.exps };
      for (const [v, e] of Object.entries(tb.exps)) exps[v] = (exps[v] ?? 0) + e;
      const k = monomialKey(exps);
      const prod = ta.coeff.mul(tb.coeff);
      const prev = out.get(k);
      const next = prev ? prev.coeff.add(prod) : prod;
      if (next.isZero()) out.delete(k);
      else out.set(k, { coeff: next, exps });
    }
  }
  return out;
}

function nodeToTerms(n: Node): Map<string, MonomialTerm> | null {
  switch (n.k) {
    case "num": {
      if (!Number.isFinite(n.v)) return null;
      const r = Rational.tryParse(String(n.v));
      if (!r) return null;
      const m = new Map<string, MonomialTerm>();
      if (!r.isZero()) m.set("", { coeff: r, exps: {} });
      return m;
    }
    case "var": {
      const exps = { [n.name]: 1 };
      return new Map([[monomialKey(exps), { coeff: Rational.ONE, exps }]]);
    }
    case "neg": {
      const inner = nodeToTerms(n.a);
      if (!inner) return null;
      const out = new Map<string, MonomialTerm>();
      for (const [k, t] of inner) out.set(k, { coeff: t.coeff.neg(), exps: t.exps });
      return out;
    }
    case "bin": {
      if (n.op === "+" || n.op === "-") {
        const a = nodeToTerms(n.a);
        const b = nodeToTerms(n.b);
        return a && b ? addTerms(a, b, n.op === "+" ? 1 : -1) : null;
      }
      if (n.op === "*") {
        const a = nodeToTerms(n.a);
        const b = nodeToTerms(n.b);
        return a && b ? mulTerms(a, b) : null;
      }
      if (n.op === "/") {
        const a = nodeToTerms(n.a);
        const denom = evaluate(n.b, {});
        if (!a || !Number.isFinite(denom) || denom === 0) return null;
        const r = Rational.tryParse(String(denom));
        if (!r || r.isZero()) return null;
        const inv = r.inv();
        const out = new Map<string, MonomialTerm>();
        for (const [k, t] of a) out.set(k, { coeff: t.coeff.mul(inv), exps: t.exps });
        return out;
      }
      if (n.op === "^") {
        const expVal = evaluate(n.b, {});
        if (!Number.isInteger(expVal) || expVal < 0 || expVal > 12) return null;
        const base = nodeToTerms(n.a);
        if (!base) return null;
        let acc = new Map<string, MonomialTerm>([["", { coeff: Rational.ONE, exps: {} }]]);
        for (let i = 0; i < expVal; i++) acc = mulTerms(acc, base);
        return acc;
      }
      return null;
    }
    default:
      return null;
  }
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function termsToUnivariatePoly(terms: Map<string, MonomialTerm>, variable: string): Polynomial | null {
  let maxDeg = 0;
  for (const t of terms.values()) {
    for (const [v, e] of Object.entries(t.exps)) {
      if (e > 0 && v !== variable) return null;
      if (v === variable && e > maxDeg) maxDeg = e;
    }
  }
  const coeffs: Rational[] = Array.from({ length: maxDeg + 1 }, () => Rational.ZERO);
  for (const t of terms.values()) {
    const d = t.exps[variable] ?? 0;
    coeffs[d] = (coeffs[d] ?? Rational.ZERO).add(t.coeff);
  }
  return Polynomial.fromCoeffs(coeffs, variable);
}

function flattenFactors(n: Node): Node[] {
  if (n.k === "neg") return flattenFactors(n.a);
  if (n.k === "bin" && n.op === "*") return [...flattenFactors(n.a), ...flattenFactors(n.b)];
  if (n.k === "bin" && n.op === "^") {
    const exp = evaluate(n.b, {});
    if (Number.isInteger(exp) && exp >= 1 && exp <= 12) {
      return flattenFactors(n.a);
    }
  }
  return [n];
}

function factorHasUnfactoredGcf(terms: Map<string, MonomialTerm>): boolean {
  const list = [...terms.values()];
  if (list.length < 2) return false;
  // Common variable factor across all terms.
  const firstVars = Object.entries(list[0]!.exps).filter(([, e]) => e > 0).map(([v]) => v);
  for (const v of firstVars) {
    if (list.every((t) => (t.exps[v] ?? 0) >= 1)) return true;
  }
  // Common integer numeric factor > 1 across all terms.
  if (list.every((t) => t.coeff.isInteger())) {
    let g = 0n;
    for (const t of list) g = gcdBigInt(g, t.coeff.n);
    if (g > 1n) return true;
  }
  return false;
}

function isPerfectSquareInt(n: bigint): boolean {
  if (n < 1n) return false;
  let lo = 1n;
  let hi = n;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1n;
    const sq = mid * mid;
    if (sq === n) return true;
    if (sq < n) lo = mid + 1n;
    else hi = mid - 1n;
  }
  return false;
}

function univariateFactorIsReducible(poly: Polynomial): boolean {
  if (poly.degree() < 2) return false;
  if (FactoredPoly.fromPolynomial(poly) !== null) return true;
  if (poly.rationalRoots().length > 0) return true;
  // Catch even-power differences of squares like x^4 - 9 = (x^2 - 3)(x^2 + 3) or 4x^4 - 25.
  if (poly.degree() === 4 && poly.coeff(3).isZero() && poly.coeff(2).isZero() && poly.coeff(1).isZero()) {
    const a = poly.coeff(4);
    const c = poly.coeff(0);
    if (a.isInteger() && c.isInteger() && a.sign() * c.sign() < 0) {
      const absA = a.n < 0n ? -a.n : a.n;
      const absC = c.n < 0n ? -c.n : c.n;
      if (isPerfectSquareInt(absA) && isPerfectSquareInt(absC)) return true;
    }
  }
  return false;
}

function factorIsReducible(terms: Map<string, MonomialTerm>): boolean {
  if (terms.size < 2) return false;
  const vars = new Set<string>();
  for (const t of terms.values()) {
    for (const [v, e] of Object.entries(t.exps)) if (e > 0) vars.add(v);
  }
  if (vars.size === 1) {
    const v = [...vars][0]!;
    const poly = termsToUnivariatePoly(terms, v);
    return poly ? univariateFactorIsReducible(poly) : false;
  }
  if (vars.size === 2) {
    // Check homogeneous degree-2 binary forms like a^2 x^2 - b^2 y^2 or x^2 + 2xy + y^2.
    const [u, v] = [...vars].sort() as [string, string];
    const degs = [...terms.values()].map((t) => (t.exps[u] ?? 0) + (t.exps[v] ?? 0));
    if (degs.every((d) => d === 2)) {
      const coeffs: Rational[] = [Rational.ZERO, Rational.ZERO, Rational.ZERO];
      for (const t of terms.values()) {
        const du = t.exps[u] ?? 0;
        coeffs[du] = (coeffs[du] ?? Rational.ZERO).add(t.coeff);
      }
      const poly = Polynomial.fromCoeffs(coeffs, u);
      return univariateFactorIsReducible(poly);
    }
  }
  return false;
}

function factoredFormNudge(student: Node, required: "factored_complete" | "factored_gcf", expected?: Node): FormatNudge | null {
  const factors = flattenFactors(student);
  let hasGcfIssue = false;
  let hasReducibleFactor = false;
  let multiTermFactors = 0;

  for (const f of factors) {
    const terms = nodeToTerms(f);
    if (!terms || terms.size < 2) continue;
    multiTermFactors++;
    if (factorHasUnfactoredGcf(terms)) hasGcfIssue = true;
    if (required === "factored_complete" && factorIsReducible(terms)) hasReducibleFactor = true;
  }

  if (hasGcfIssue) return "factor_out_gcf";
  if (hasReducibleFactor) return "factor_completely";

  // Catch unfactored multi-variable grouping polynomials (e.g. xy + 2x + 3y + 6 vs (x+3)(y+2))
  // when the canonical form clearly has more non-constant factors than the student's expression.
  // A repeated factor written as a power, `(x + 6)^2`, is already complete.
  const isPower = student.k === "bin" && student.op === "^";
  if (expected && !isPower && factors.length === 1 && multiTermFactors === 1) {
    const expNonConst = flattenFactors(expected).filter((f) => freeVariables(f).length > 0).length;
    if (expNonConst >= 2) {
      return required === "factored_gcf" ? "factor_out_gcf" : "factor_completely";
    }
  }
  return null;
}

function hasUnsimplifiedSqrt(n: Node): boolean {
  if (n.k === "fn" && n.name === "sqrt") {
    const v = evaluate(n.a, {});
    if (Number.isInteger(v) && v >= 1) {
      if (v === 1) return true;
      for (let d = 2; d * d <= v; d++) if (v % (d * d) === 0) return true;
    } else {
      // Check monomial radicands with variables, e.g. sqrt(48x^5) or sqrt(3x^2).
      const terms = nodeToTerms(n.a);
      if (terms && terms.size === 1) {
        const only = [...terms.values()][0]!;
        if (only.coeff.isInteger()) {
          const mag = Number(only.coeff.n < 0n ? -only.coeff.n : only.coeff.n);
          if (Number.isSafeInteger(mag) && mag >= 4) {
            for (let d = 2; d * d <= mag; d++) if (mag % (d * d) === 0) return true;
          }
        }
        for (const e of Object.values(only.exps)) {
          if (e >= 2) return true;
        }
      }
    }
    return hasUnsimplifiedSqrt(n.a);
  }
  if (n.k === "bin") return hasUnsimplifiedSqrt(n.a) || hasUnsimplifiedSqrt(n.b);
  if (n.k === "neg" || n.k === "deg") return hasUnsimplifiedSqrt(n.a);
  if (n.k === "fn") return hasUnsimplifiedSqrt(n.a) || (n.base ? hasUnsimplifiedSqrt(n.base) : false);
  return false;
}

function containsPi(n: Node): boolean {
  if (n.k === "var") return n.name === "pi";
  if (n.k === "bin") return containsPi(n.a) || containsPi(n.b);
  if (n.k === "neg" || n.k === "deg") return containsPi(n.a);
  if (n.k === "fn") return containsPi(n.a) || (n.base ? containsPi(n.base) : false);
  return false;
}

function isNormalizedSciNotation(input: string): boolean {
  const s = input
    .trim()
    .replace(/\u2212|\u2013/g, "-")
    .replace(/\\(?:times|cdot|ast)/g, "*")
    .replace(/[\u00d7\u22c5\u00b7]/g, "*")
    .replace(/[{}]/g, "");
  const m = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*\*\s*10\^\(?([+-]?\d+)\)?$/.exec(s);
  if (!m) return false;
  const mantissa = Math.abs(Number(m[1]));
  return Number.isFinite(mantissa) && mantissa >= 1 && mantissa < 10;
}

/** Expression answers (already known to be mathematically equivalent). */
export function expressionFormatNudge(input: string, required: RequiredForm, expected?: Node): FormatNudge | null {
  if (required === "any") return null;
  if (required === "scientific_notation") return isNormalizedSciNotation(input) ? null : "use_scientific_notation";
  let node: Node;
  try {
    node = parseExpression(input);
  } catch {
    return null;
  }
  if (required === "prime_factorization") return isPrimeFactorTree(node) ? null : "use_prime_factorization";
  if (required === "simplified_radical") return hasUnsimplifiedSqrt(node) ? "simplify_radical" : null;
  if (required === "exact_pi") return containsPi(node) ? null : "use_exact_pi";
  if (required === "factored_complete" || required === "factored_gcf") {
    return factoredFormNudge(node, required, expected);
  }
  return null;
}
