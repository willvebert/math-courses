/**
 * Shared generator utilities for Algebra 2: clean polynomial/rational formatting (zero doubled signs,
 * zero `1x` or `+ 0`), deterministic PRNG + bounded retries, choice builder, and schema-checked `finish()`.
 */
import {
  ProblemObjectSchema,
  type AnswerType,
  type Choice,
  type ProblemObject,
  type Stimulus,
  type Surface,
  type VisualSpec,
  type WordScaffold
} from "@vdm/contracts";
import { createRng, deriveSeed, hideAnswerInFaded, type Rng } from "@vdm/math-kernel";
import { A2_SKILL_BY_ID } from "../curriculum.ts";

export interface Step {
  latex?: string;
  annotation: string;
}

export interface Cand {
  /** Plain or `$...$` text (used when `latex` is omitted/null). */
  label: string;
  /** Pure LaTeX when the choice is purely math; omit/null for prose or mixed text. */
  latex?: string | null;
  right?: boolean;
  tag?: string;
  why?: string;
}

export interface Slip {
  match: string;
  tag: string;
  why: string;
}

export interface Draft {
  prompt: string;
  promptLatex?: string | null;
  visual?: VisualSpec | null;
  stimulus?: Omit<Stimulus, "lineNumbers"> | null;
  answerType: AnswerType;
  canonical: string;
  answerLatex?: string;
  variables?: string[];
  requiredForm?: string;
  tolerance?: number | null;
  choices?: Cand[];
  orderedChoices?: boolean;
  slips?: Slip[];
  hints: [string, string];
  steps: Step[];
  wordScaffold?: WordScaffold | null;
}

export interface QuestionType {
  name: string;
  level: 1 | 2 | 3;
  weight: number;
  drill: boolean;
  make(rng: Rng): Draft;
}

export const rngFor = (skillId: string, seed: number, salt: string): Rng =>
  createRng(deriveSeed(seed, `a2:${skillId}:${salt}`));

/** Bounded rejection sampler (max 100 attempts) with a verified deterministic fallback. */
export function tries<T>(make: () => T | null, backup: T): T {
  for (let i = 0; i < 100; i++) {
    const t = make();
    if (t !== null) return t;
  }
  return backup;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) [a, b] = [b, a % b];
  return a || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/** Formats reduced rational `n/d` as canonical string and LaTeX. */
export function fmtFrac(n: number, d: number): { canonical: string; latex: string; value: number } {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return { canonical: String(n), latex: String(n), value: n };
  const sign = n < 0 ? "-" : "";
  const absN = Math.abs(n);
  return { canonical: `${sign}${absN}/${d}`, latex: `${sign}\\frac{${absN}}{${d}}`, value: n / d };
}

/** Formats a linear factor `x - r` cleanly (e.g. `r = 0 -> x`, `r = 3 -> x - 3`, `r = -2 -> x + 2`). */
export function linFactor(r: number, v = "x"): string {
  if (r === 0) return v;
  return r > 0 ? `${v} - ${r}` : `${v} + ${-r}`;
}

/** Formats a reversed linear factor `r - x` cleanly (for `r > 0`, e.g. `2 - x`). */
export function revFactor(r: number, v = "x"): string {
  if (r === 0) return `-${v}`;
  return `${r} - ${v}`;
}

/** Wraps a factor in parentheses only when it has more than one term. */
export function paren(expr: string): string {
  return /[+\-]/.test(expr.slice(1)) || expr.startsWith("-") ? `(${expr})` : expr;
}

/** Formats a polynomial `ax^2 + bx + c` cleanly with zero `1x`, `0x`, or `+ -`. */
export function fmtQuad(a: number, b: number, c: number, v = "x"): string {
  const parts: string[] = [];
  const push = (coef: number, sym: string) => {
    if (coef === 0) return;
    const neg = coef < 0;
    const mag = Math.abs(coef);
    const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : String(mag);
    if (parts.length === 0) parts.push(neg ? `-${body}` : body);
    else parts.push(neg ? `- ${body}` : `+ ${body}`);
  };
  push(a, `${v}^2`);
  push(b, v);
  push(c, "");
  return parts.length ? parts.join(" ") : "0";
}

/** Formats a linear expression `ax + b` cleanly. */
export function fmtLin(a: number, b: number, v = "x"): string {
  return fmtQuad(0, a, b, v);
}

/** Formats a polynomial from descending coefficients `[a_n, ..., a_0]` cleanly. */
export function fmtPolyDesc(coeffs: readonly number[], v = "x"): string {
  const deg = coeffs.length - 1;
  const parts: string[] = [];
  coeffs.forEach((coef, i) => {
    if (coef === 0) return;
    const p = deg - i;
    const neg = coef < 0;
    const mag = Math.abs(coef);
    const sym = p === 0 ? "" : p === 1 ? v : `${v}^${p}`;
    const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : String(mag);
    if (parts.length === 0) parts.push(neg ? `-${body}` : body);
    else parts.push(neg ? `- ${body}` : `+ ${body}`);
  });
  return parts.length ? parts.join(" ") : "0";
}

/** Formats a polynomial with constant term first: `c + bx + ax^2` (useful for `6 - x - x^2`). */
export function fmtQuadAsc(c: number, b: number, a: number, v = "x"): string {
  const parts: string[] = [];
  const push = (coef: number, sym: string) => {
    if (coef === 0) return;
    const neg = coef < 0;
    const mag = Math.abs(coef);
    const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : String(mag);
    if (parts.length === 0) parts.push(neg ? `-${body}` : body);
    else parts.push(neg ? `- ${body}` : `+ ${body}`);
  };
  push(c, "");
  push(b, v);
  push(a, `${v}^2`);
  return parts.length ? parts.join(" ") : "0";
}

/** Formats a canonical fraction string `(N)/(D)` cleanly (omitting outer parens on single-term parts). */
export function canonRat(num: string, den: string, neg = false): string {
  const n = /[+\-\s]/.test(num.replace(/^-/, "")) ? `(${num})` : num;
  const d = /[+\-\s]/.test(den.replace(/^-/, "")) || /\)\(/.test(den) ? `(${den})` : den;
  return `${neg ? "-" : ""}${n}/${d}`;
}

/** Formats a LaTeX fraction `\frac{N}{D}` cleanly. */
export function latexRat(num: string, den: string, neg = false): string {
  return `${neg ? "-" : ""}\\frac{${num}}{${den}}`;
}

/** Formats a decimal cleanly without floating-point noise (e.g. `2.4`, `1.25`). */
export function fmtDec(x: number): string {
  return String(Math.round(x * 1e6) / 1e6);
}

/** Formats a signed number with a proper minus sign for prose (`-3` → `-3`, wrapped in `$...$` for math). */
export function sortedNumList(vals: readonly number[]): string {
  return [...new Set(vals)].sort((a, b) => a - b).map((v) => String(v)).join(", ");
}

const cleanKey = (s: string): string => s.replace(/\s+/g, "").toLowerCase();
const LETTERS = ["A", "B", "C", "D"];

export function finish(
  skillId: string,
  type: Pick<QuestionType, "name" | "level">,
  seed: number,
  surface: Surface,
  rng: Rng,
  d: Draft
): ProblemObject {
  const skill = A2_SKILL_BY_ID[skillId];
  if (!skill) throw new Error(`Unknown Algebra 2 skill: ${skillId}`);

  let choices: Choice[] | null = null;
  let canonical = d.canonical;
  let answerLatex = d.answerLatex;

  if (d.answerType === "choice") {
    if (!d.choices || d.choices.length !== 4) {
      throw new Error(`${skillId} ${type.name}: choice items need exactly 4 choices`);
    }
    const list = d.orderedChoices ? d.choices : rng.shuffle(d.choices);
    const sigs = list.map((c) => cleanKey(c.latex ?? c.label));
    if (new Set(sigs).size !== 4) {
      throw new Error(`${skillId} ${type.name}: duplicate choices (${sigs.join(" | ")})`);
    }
    if (list.filter((c) => c.right).length !== 1) {
      throw new Error(`${skillId} ${type.name}: must have exactly one correct choice`);
    }
    if (list.some((c) => !c.right && !(c.tag && c.why && c.why.trim()))) {
      throw new Error(`${skillId} ${type.name}: every wrong choice needs tag and feedback`);
    }
    choices = list.map((c, i) => ({
      id: LETTERS[i]!,
      label: c.label,
      latex: c.latex ?? null,
      isCorrect: !!c.right,
      misconceptionTag: c.right ? null : c.tag!,
      feedback: c.right ? "Correct!" : c.why!
    }));
    const correctChoice = choices.find((c) => c.isCorrect)!;
    canonical = correctChoice.id;
    answerLatex = correctChoice.latex ?? undefined;
  }

  // Deduplicate misconceptions and never let a misconception match the canonical answer.
  const seenSlip = new Set<string>();
  const misconceptions = (d.slips ?? [])
    .filter((s) => s.match !== canonical && !seenSlip.has(s.match) && !!seenSlip.add(s.match))
    .map((s) => ({ tag: s.tag, match: s.match, feedback: s.why }));

  const keyTexts: string[] = choices
    ? [choices.find((c) => c.isCorrect)!.label, ...(choices.find((c) => c.isCorrect)!.latex ? [choices.find((c) => c.isCorrect)!.latex!] : [])]
    : [canonical, ...(answerLatex ? [answerLatex] : [])];

  const fadedSteps =
    skill.hasFadedSteps && surface !== "drill"
      ? hideAnswerInFaded(
          { steps: d.steps, shownStepCounts: d.steps.length > 2 ? [2, 1, 0] : [1, 0] },
          keyTexts
        )
      : null;

  return ProblemObjectSchema.parse({
    id: `${skillId}:${seed}`,
    skillId,
    conceptId: skill.conceptId,
    unit: skill.unit,
    seed,
    surface,
    itemType: d.stimulus ? "shared_stimulus" : d.answerType === "choice" ? "choice" : "free_response",
    answerType: d.answerType,
    variant: type.name,
    allowedTools: [],
    stimulus: d.stimulus ?? null,
    promptText: d.prompt,
    promptLatex: d.promptLatex ?? null,
    visual: d.visual ?? null,
    answer: {
      type: d.answerType,
      canonical,
      ...(answerLatex ? { latex: answerLatex } : {}),
      ...(d.variables ? { variables: d.variables } : {}),
      meta: {
        level: type.level,
        ...(d.requiredForm ? { requiredForm: d.requiredForm } : {})
      }
    },
    tolerance: d.tolerance ?? null,
    hints: d.hints,
    steps: d.steps,
    fadedSteps,
    wordScaffold: d.wordScaffold ?? null,
    misconceptions,
    choices
  });
}
