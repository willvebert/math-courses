import { Rational } from "../exact/rational.ts";
import { freeVariables, tryParseStatement, type Node } from "./parser.ts";

/**
 * Non-penalizing format nudges: the value is right but the form is not what the item asked for.
 * A `needs_format` result never breaks a streak, lowers accuracy, or touches FSRS.
 */
export type FormatNudge =
  | "reduce_fraction"
  | "use_fraction"
  | "use_decimal"
  | "use_integer"
  | "improper_fraction"
  | "use_slope_intercept"
  | "use_standard_form"
  | "isolate_variable"
  | "rationalize_denominator"
  | "simplify_radical";

export const FORMAT_NUDGE_MESSAGES: Record<FormatNudge, string> = {
  reduce_fraction: "Right value — now reduce the fraction to lowest terms.",
  use_fraction: "Right value — enter it as a fraction instead of a decimal.",
  use_decimal: "Right value — enter it as a decimal.",
  use_integer: "Right value — simplify it to a whole number.",
  improper_fraction: "Right value — write it as an improper fraction (like 7/4), not a mixed number.",
  use_slope_intercept: "Right line — now write it as y = mx + b.",
  use_standard_form: "Right line — now write it in standard form Ax + By = C.",
  isolate_variable: "Right relationship — now isolate the variable on one side.",
  rationalize_denominator: "Right value — rationalize the denominator.",
  simplify_radical: "Right value — simplify the radical (pull out perfect squares)."
};

export type RequiredForm =
  | "any"
  | "simplified_fraction"
  | "fraction"
  | "decimal"
  | "integer"
  | "slope_intercept"
  | "standard_form"
  | "isolated";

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
