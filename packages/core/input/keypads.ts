/**
 * Item-driven virtual keypads: each `answerType` gets a small set of extra keys above a shared digit pad.
 * `latex` is inserted into MathLive (`#0` = placeholder); `text` is the plain-input equivalent.
 */
import type { AnswerType } from "@vdm/contracts";

export type KeyCmd = "backspace" | "left" | "right" | "clear" | "submit";
export interface Key {
  label: string;
  aria?: string;
  latex?: string;
  text?: string;
  cmd?: KeyCmd;
}

const k = (label: string, latex: string, text = latex, aria?: string): Key => ({ label, latex, text, ...(aria ? { aria } : {}) });

const DIGITS: Key[] = [
  k("7", "7"), k("8", "8"), k("9", "9"), { label: "⌫", aria: "Backspace", cmd: "backspace" },
  k("4", "4"), k("5", "5"), k("6", "6"), k("−", "-", "-", "Minus"),
  k("1", "1"), k("2", "2"), k("3", "3"), k(".", ".", ".", "Decimal point"),
  { label: "◀", aria: "Move left", cmd: "left" }, k("0", "0"), { label: "▶", aria: "Move right", cmd: "right" }, { label: "Check", cmd: "submit" }
];

const FRAC = k("a/b", "\\frac{#@}{#0}", "/", "Fraction");
const POW = k("xⁿ", "^{#0}", "^", "Exponent");
const SQRT = k("√", "\\sqrt{#0}", "sqrt(", "Square root");
const X = k("x", "x");
const Y = k("y", "y");
const LP = k("(", "(");
const RP = k(")", ")");
const PLUS = k("+", "+");
const TIMES = k("×", "\\cdot ", "*", "Times");
const EQ = k("=", "=");
const COMMA = k(",", ",", ",", "Comma");

const EXTRAS: Record<AnswerType, Key[]> = {
  integer: [],
  decimal: [],
  fraction: [FRAC],
  sat_spr: [k("/", "/", "/", "Fraction bar")],
  expression: [X, POW, FRAC, SQRT, LP, RP, PLUS, TIMES],
  radical: [SQRT, k("ⁿ√", "\\sqrt[#0]{#@}", "root(", "Nth root"), POW, FRAC, X, PLUS, LP, RP],
  equation: [X, Y, EQ, PLUS, POW, FRAC, LP, RP],
  linear_eq_2var: [X, Y, EQ, PLUS, FRAC, LP, RP, TIMES],
  inequality: [X, k("<", "<"), k(">", ">"), k("≤", "\\le ", "<=", "Less than or equal"), k("≥", "\\ge ", ">=", "Greater than or equal"), PLUS, FRAC, EQ],
  interval: [LP, RP, k("[", "["), k("]", "]"), k("∞", "\\infty", "∞", "Infinity"), COMMA, k("∪", "\\cup ", "U", "Union"), FRAC],
  ordered_pair: [LP, RP, COMMA, FRAC],
  list: [COMMA, FRAC, SQRT, X],
  choice: [],
  multi_select: [],
  text: [],
  proof: []
};

/** MathLive renders these answer types; the rest use a plain text field (faster to type, Bluebook-like SPR). */
const STRUCTURED = new Set<AnswerType>(["expression", "radical", "equation", "linear_eq_2var", "inequality", "interval", "ordered_pair", "list", "fraction"]);

export function usesMathField(t: AnswerType): boolean {
  return STRUCTURED.has(t);
}

export function keypadFor(t: AnswerType): { extra: Key[]; main: Key[] } {
  return { extra: EXTRAS[t] ?? [], main: DIGITS };
}

/** Mobile/text keyboard hint for the plain field. */
export function inputModeFor(t: AnswerType): "numeric" | "decimal" | "text" {
  if (t === "integer") return "numeric";
  if (t === "decimal" || t === "sat_spr") return "decimal";
  return "text";
}
