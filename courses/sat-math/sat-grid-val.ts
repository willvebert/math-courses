/**
 * `SATGridVal`: exact Bluebook student-produced-response (SPR) grading, ported from the Practice Site's
 * v32.4.27 grid scorer so both products accept and reject the same entries.
 *
 * Rules: digits, one `.` or one `/`, optional leading `-`; at most 5 characters (6 with a leading minus);
 * no mixed numbers, `$ % , +` or spaces. An entry is correct when it is exactly equal to an accepted answer
 * (so `2/4` = `1/2`) or is the truncation/rounding of a non-terminating value that fills the whole box
 * (`.6666` and `.6667` for 2/3, never `.67`). Never trims: stray spaces are rejected, not forgiven.
 */

export interface GridRational {
  n: bigint;
  d: bigint;
}

export type GridStatus = "correct" | "incorrect" | "needs_format" | "invalid";

export interface GridResult {
  status: GridStatus;
  /** Watch-out tag for `needs_format` results. */
  misconceptionTag?: "sat_spr_no_mixed_number" | "sat_spr_no_symbols" | "sat_spr_too_long" | "sat_spr_fill_box";
  message: string;
}

/** Expected answer: one string, several equivalent strings, or an interval. */
export type GridExpected =
  | string
  | readonly string[]
  | { canonical?: string; acceptedValues?: readonly string[]; interval?: { min?: number; max?: number; minInclusive?: boolean; maxInclusive?: boolean } };

const MINUS = /\u2212/g;
const norm = (v: unknown): string => String(v ?? "").replace(MINUS, "-");

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) [x, y] = [y, x % y];
  return x;
}

export function gridLimit(value: unknown): number {
  return /^[-−]/.test(String(value ?? "")) ? 6 : 5;
}

export function parseGrid(value: unknown): GridRational | null {
  const raw = norm(value);
  if (!/^-?(?:\d+\/\d+|(?:\d+(?:\.\d+)?|\.\d+))$/.test(raw)) return null;
  const negative = raw.startsWith("-");
  const s = negative ? raw.slice(1) : raw;
  let n: bigint;
  let d: bigint;
  if (s.includes("/")) {
    const [a, b] = s.split("/") as [string, string];
    n = BigInt(a);
    d = BigInt(b);
  } else if (s.includes(".")) {
    const [whole, dec] = s.split(".") as [string, string];
    d = 10n ** BigInt(dec.length);
    n = BigInt((whole || "0") + dec);
  } else {
    n = BigInt(s);
    d = 1n;
  }
  if (d === 0n) return null;
  return { n: negative ? -n : n, d };
}

/** True when the entry has a legal shape and fits the box. */
export function isGridResponseValid(value: unknown): boolean {
  const raw = norm(value);
  if (!raw || raw.length > gridLimit(raw)) return false;
  return parseGrid(raw) !== null;
}

const equal = (a: GridRational, b: GridRational): boolean => a.n * b.d === b.n * a.d;
const toFloat = (r: GridRational): number => Number(r.n) / Number(r.d);

/** Whether the exact decimal expansion of `source` fits the box. */
function exactDecimalFits(source: GridRational): boolean {
  const abs = source.n < 0n ? -source.n : source.n;
  const g = gcd(abs, source.d) || 1n;
  let b = source.d / g;
  let twos = 0;
  let fives = 0;
  while (b % 2n === 0n) {
    twos++;
    b /= 2n;
  }
  while (b % 5n === 0n) {
    fives++;
    b /= 5n;
  }
  if (b !== 1n) return false;
  const decimals = Math.max(twos, fives);
  const wholeDigits = abs < source.d ? 0 : (abs / source.d).toString().length;
  const chars = (source.n < 0n ? 1 : 0) + wholeDigits + (decimals ? 1 + decimals : 0);
  return chars <= gridLimit(source.n < 0n ? "-" : "0");
}

/** A full-box decimal that is the truncation or rounding of a value with no exact short decimal. */
function isFullBoxApproximation(source: GridRational, value: string, parsed: GridRational): boolean {
  if (exactDecimalFits(source)) return false;
  const dot = value.indexOf(".");
  if (dot < 0) return false;
  const sign = value.startsWith("-") ? 1 : 0;
  const whole = value.slice(sign, dot);
  const fracDigits = value.length - dot - 1;
  if (fracDigits < 1 || fracDigits !== gridLimit(value) - dot - 1) return false;
  if (whole.length > 1 && whole.startsWith("0")) return false;
  const magnitude = source.n < 0n ? -source.n : source.n;
  if (source.n < 0n !== parsed.n < 0n && parsed.n !== 0n) return false;
  const factor = 10n ** BigInt(fracDigits);
  const scaled = magnitude * factor;
  const lower = scaled / source.d;
  const remainder = scaled % source.d;
  if (remainder === 0n) return false;
  const upper = lower + (2n * remainder >= source.d ? 1n : 0n);
  const submitted = parsed.n < 0n ? -parsed.n : parsed.n;
  return parsed.d === factor && (submitted === lower || submitted === upper);
}

function acceptedOf(expected: GridExpected): string[] {
  if (typeof expected === "string") return [expected];
  if (Array.isArray(expected)) return [...(expected as readonly string[])];
  const spec = expected as Exclude<GridExpected, string | readonly string[]>;
  if (spec.acceptedValues && spec.acceptedValues.length) return [...spec.acceptedValues];
  return spec.canonical !== undefined ? [spec.canonical] : [];
}

export function gradeGrid(rawInput: unknown, expected: GridExpected): GridResult {
  const raw = norm(rawInput);
  if (!raw) return { status: "invalid", message: "Enter a number, fraction (a/b), or decimal." };
  if (/^-?\d+\s+\d+\/\d+$/.test(raw)) {
    return {
      status: "needs_format",
      misconceptionTag: "sat_spr_no_mixed_number",
      message: "Bluebook SPR boxes do not accept mixed numbers (3 1/2 reads as 31/2). Convert to an improper fraction (a/b) or decimal."
    };
  }
  if (/[$%,+\s]/.test(raw)) {
    return {
      status: "needs_format",
      misconceptionTag: "sat_spr_no_symbols",
      message: "Do not include $, %, commas, +, or spaces in a Bluebook SPR box. Enter only digits, a fraction bar (/), a decimal point (.), and an optional leading minus (-)."
    };
  }
  const limit = gridLimit(raw);
  if (raw.length > limit) {
    return {
      status: "needs_format",
      misconceptionTag: "sat_spr_too_long",
      message: `Bluebook SPR boxes allow at most ${limit} characters (${raw.startsWith("-") ? "6 including -" : "5 for positive values"}). Enter an equivalent fraction or truncate/round to fit.`
    };
  }
  const parsed = parseGrid(raw);
  if (!parsed) return { status: "invalid", message: "Enter a valid number, fraction (a/b), or decimal." };

  if (typeof expected === "object" && !Array.isArray(expected) && (expected as { interval?: unknown }).interval) {
    const iv = (expected as { interval: { min?: number; max?: number; minInclusive?: boolean; maxInclusive?: boolean } }).interval;
    const v = toFloat(parsed);
    const lo = iv.min === undefined ? true : iv.minInclusive ? v >= iv.min - 1e-9 : v > iv.min + 1e-9;
    const hi = iv.max === undefined ? true : iv.maxInclusive ? v <= iv.max + 1e-9 : v < iv.max - 1e-9;
    return lo && hi ? { status: "correct", message: "Correct!" } : { status: "incorrect", message: "That value is outside the required range." };
  }

  let underRounded = false;
  for (const ans of acceptedOf(expected)) {
    const source = parseGrid(ans);
    if (!source) continue;
    if (equal(parsed, source) || isFullBoxApproximation(source, raw, parsed)) return { status: "correct", message: "Correct!" };
    if (!exactDecimalFits(source) && raw.includes(".") && raw.length < limit) {
      if (Math.abs(toFloat(parsed) - toFloat(source)) <= 0.025) underRounded = true;
    }
  }
  if (underRounded) {
    return {
      status: "needs_format",
      misconceptionTag: "sat_spr_fill_box",
      message: "Fill the entire Bluebook SPR box for a non-terminating decimal (e.g., .6666 or 0.667, never .67), or enter the exact fraction."
    };
  }
  return { status: "incorrect", message: "Not quite. Check your algebra or verify with Desmos." };
}

/** Practice-Site-compatible boolean: true only for a `correct` result. */
export function isGridCorrect(rawInput: unknown, expected: GridExpected): boolean {
  return gradeGrid(rawInput, expected).status === "correct";
}

export const SATGridVal = {
  name: "SATGridVal",
  limit: gridLimit,
  parse: parseGrid,
  isValid: isGridResponseValid,
  grade: gradeGrid,
  isCorrect: isGridCorrect
} as const;
