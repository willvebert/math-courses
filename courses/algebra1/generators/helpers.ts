/**
 * Deterministic generator utilities for Algebra 1 (`courses/algebra1/generators/`).
 * Zero `Math.random()`: every choice, coefficient, and shuffle is seeded via `@vdm/math-kernel`.
 */
import {
  ProblemObjectSchema,
  type AnswerType,
  type Choice,
  type FadedSteps,
  type ItemType,
  type ProblemObject,
  type Surface,
  type Tool,
  type VisualSpec,
  type WordScaffold
} from "@vdm/contracts";
import { createRng, deriveSeed, hideAnswerInFaded, type Rng } from "@vdm/math-kernel";
import { ALG1_SKILL_BY_ID } from "../curriculum.ts";

export interface StepSpec {
  latex?: string;
  annotation: string;
}

export interface MisconceptionSpec {
  tag: string;
  match: string;
  feedback: string;
}

export interface RawDraft {
  itemType?: ItemType;
  answerType: AnswerType;
  canonical: string;
  answerLatex?: string;
  variables?: string[];
  answerMeta?: Record<string, unknown>;
  tolerance?: number | null;
  studyTools?: Tool[];
  variant?: string | null;
  promptText: string;
  promptLatex?: string | null;
  visual?: VisualSpec | null;
  hints: string[];
  steps: StepSpec[];
  misconceptions?: MisconceptionSpec[];
  choices?: Choice[] | null;
  wordScaffold?: WordScaffold | null;
}

export type SkillGenerator = (rng: Rng, surface: Surface, variant: string | undefined, seed: number) => RawDraft;

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.trunc(a));
  b = Math.abs(Math.trunc(b));
  while (b !== 0) [a, b] = [b, a % b];
  return a || 1;
}

export function reduceFrac(n: number, d: number): [number, number] {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return [n / g, d / g];
}

export function fracLatex(n: number, d: number): string {
  const [rn, rd] = reduceFrac(n, d);
  if (rd === 1) return String(rn);
  return rn < 0 ? `-\\frac{${-rn}}{${rd}}` : `\\frac{${rn}}{${rd}}`;
}

export function fracCanon(n: number, d: number): string {
  const [rn, rd] = reduceFrac(n, d);
  return rd === 1 ? String(rn) : `${rn}/${rd}`;
}

export function fmtSigned(n: number, first = false): string {
  if (first) return String(n);
  return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
}

/** Signed constant with a leading space, or nothing when it is zero: ` + 3`, ` - 3`, ``. */
export function fmtTail(n: number): string {
  return n === 0 ? "" : ` ${fmtSigned(n)}`;
}

/** `x + 3`, `x - 3`, or just `x` when the shift is zero. */
export function fmtShift(v: string, n: number): string {
  return `${v}${fmtTail(n)}`;
}

/** Wraps only negative numbers, for use after a minus or plus sign: `7 - 9`, `7 - (-9)`. */
export function paren(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

/** Leading coefficient in front of a group, with 1 and -1 left unwritten. */
export function fmtLead(c: number): string {
  return c === 1 ? "" : c === -1 ? "-" : String(c);
}

/** Coefficient times a substituted value: `3(-2)`, `-(5)`, and just `5` when the coefficient is 1. */
export function fmtSubstituted(c: number, value: number): string {
  return c === 1 ? String(value) : `${fmtLead(c)}(${value})`;
}

/** `Add 3` or `Subtract 3`, so students never see "Add -3". */
export function addPhrase(n: number): string {
  return n < 0 ? `Subtract ${-n}` : `Add ${n}`;
}

export function fmtCoeffVar(c: number, v: string, first = false): string {
  if (c === 0) return "";
  const abs = Math.abs(c);
  const mag = abs === 1 ? v : `${abs}${v}`;
  if (first) return c < 0 ? `-${mag}` : mag;
  return c < 0 ? `- ${mag}` : `+ ${mag}`;
}

export function fmtFracCoeffVar(n: number, d: number, v: string, first = false): string {
  const [rn, rd] = reduceFrac(n, d);
  if (rn === 0) return "";
  if (rd === 1) return fmtCoeffVar(rn, v, first);
  const abs = `\\frac{${Math.abs(rn)}}{${rd}}${v}`;
  if (first) return rn < 0 ? `-${abs}` : abs;
  return rn < 0 ? `- ${abs}` : `+ ${abs}`;
}

export function fmtFracCoeffVarCanon(n: number, d: number, v: string, first = false): string {
  const [rn, rd] = reduceFrac(n, d);
  if (rn === 0) return "";
  if (rd === 1) return fmtCoeffVar(rn, v, first);
  const abs = `(${Math.abs(rn)}/${rd})${v}`;
  if (first) return rn < 0 ? `-${abs}` : abs;
  return rn < 0 ? `- ${abs}` : `+ ${abs}`;
}

export function fmtLinearLatex(mNum: number, mDen: number, b: number, variable = "x"): string {
  const mx = fmtFracCoeffVar(mNum, mDen, variable, true);
  if (!mx) return String(b);
  if (b === 0) return mx;
  return `${mx} ${fmtSigned(b)}`;
}

export function fmtLinearCanon(mNum: number, mDen: number, b: number, variable = "x"): string {
  const mx = fmtFracCoeffVarCanon(mNum, mDen, variable, true);
  if (!mx) return String(b);
  if (b === 0) return mx;
  return `${mx} ${fmtSigned(b)}`;
}

export function fmtQuadLatex(a: number, b: number, c: number, v = "x"): string {
  const parts: string[] = [];
  if (a !== 0) parts.push(a === 1 ? `${v}^2` : a === -1 ? `-${v}^2` : `${a}${v}^2`);
  if (b !== 0) parts.push(fmtCoeffVar(b, v, parts.length === 0));
  if (c !== 0 || parts.length === 0) parts.push(fmtSigned(c, parts.length === 0));
  return parts.join(" ");
}

export function fmtQuadCanon(a: number, b: number, c: number, v = "x"): string {
  return fmtQuadLatex(a, b, c, v);
}

export function fmtFactorLatex(m: number, p: number, v = "x"): string {
  const lead = m === 1 ? v : m === -1 ? `-${v}` : `${m}${v}`;
  if (p === 0) return lead;
  return `(${lead} ${p > 0 ? "+" : "-"} ${Math.abs(p)})`;
}

export function simplifySqrtParts(n: number): { out: number; inside: number } {
  let out = 1;
  let inside = Math.abs(Math.trunc(n));
  for (let d = 2; d * d <= inside; d++) {
    while (inside % (d * d) === 0) {
      out *= d;
      inside /= d * d;
    }
  }
  return { out, inside };
}

export function fmtRadicalLatex(out: number, inside: number): string {
  if (inside === 0 || out === 0) return "0";
  if (inside === 1) return String(out);
  if (out === 1) return `\\sqrt{${inside}}`;
  if (out === -1) return `-\\sqrt{${inside}}`;
  return `${out}\\sqrt{${inside}}`;
}

export function fmtRadicalCanon(out: number, inside: number): string {
  if (inside === 0 || out === 0) return "0";
  if (inside === 1) return String(out);
  if (out === 1) return `sqrt(${inside})`;
  if (out === -1) return `-sqrt(${inside})`;
  return `${out}*sqrt(${inside})`;
}

// ---------- Worked-solution helpers: each one shows the arithmetic with the question's own numbers. ----------

/** Undoes a constant that is added to one side: `+ 3` needs "Subtract 3 from both sides." */
export function undoPhrase(n: number): string {
  return n > 0 ? `Subtract ${n} from both sides.` : `Add ${-n} to both sides.`;
}

/** Wraps a printed number in parentheses when it starts with a minus sign: `\left(-\frac{1}{2}\right)`. */
export function wrapNeg(latex: string): string {
  return latex.startsWith("-") ? `\\left(${latex}\\right)` : latex;
}

/** A division and its simplest form: `\frac{6}{4} = \frac{3}{2}`, with nothing repeated. */
export function fracWork(n: number, d: number): string {
  const raw = `\\frac{${n}}{${d}}`;
  const reduced = fracLatex(n, d);
  return d === 1 || raw === reduced ? reduced : `${raw} = ${reduced}`;
}

/** Solves `k·v + b = rhs` one move at a time. */
export function solveLinear(v: string, k: number, b: number, rhs: number): StepSpec[] {
  const steps: StepSpec[] = [];
  if (b !== 0) steps.push({ latex: `${fmtCoeffVar(k, v, true)} = ${rhs} ${fmtSigned(-b)} = ${rhs - b}`, annotation: undoPhrase(b) });
  if (k !== 1) steps.push({ latex: `${v} = ${fracWork(rhs - b, k)}`, annotation: `Divide both sides by ${k}.` });
  return steps;
}

export interface ChoiceCandidate {
  label: string;
  latex: string | null;
  isCorrect: boolean;
  misconceptionTag?: string | null;
  feedback?: string;
  sortValue?: number;
}

/**
 * Deduplicates choices, enforces ascending numeric order when all carry `sortValue`
 * (otherwise deterministic shuffle), and assigns IDs `A`–`D`.
 */
export function buildChoices(rng: Rng, raw: readonly ChoiceCandidate[]): Choice[] {
  const seen = new Set<string>();
  const unique: ChoiceCandidate[] = [];
  for (const c of raw) {
    const key = (c.latex ?? c.label).replace(/\s+/g, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(c);
  }
  const allNumeric = unique.every((c) => typeof c.sortValue === "number" && Number.isFinite(c.sortValue));
  const ordered = allNumeric ? [...unique].sort((a, b) => a.sortValue! - b.sortValue!) : rng.shuffle(unique);
  const letters = ["A", "B", "C", "D", "E"];
  return ordered.slice(0, 4).map((c, idx) => ({
    id: letters[idx]!,
    label: c.label,
    latex: c.latex,
    isCorrect: c.isCorrect,
    misconceptionTag: c.isCorrect ? null : (c.misconceptionTag ?? "concept_error"),
    feedback: c.feedback ?? (c.isCorrect ? "Correct!" : "Review the key rule and check your signs.")
  }));
}

export function sampleCurve(fn: (x: number) => number, x0: number, x1: number, count = 41, yClip?: [number, number]): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * i) / (count - 1);
    const y = fn(x);
    if (!Number.isFinite(y)) continue;
    if (yClip && (y < yClip[0] - 0.5 || y > yClip[1] + 0.5)) continue;
    pts.push({ x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 });
  }
  return pts;
}

export function buildFaded(steps: readonly StepSpec[]): FadedSteps | null {
  if (steps.length < 2) return null;
  const shownStepCounts = steps.length >= 3 ? [2, 1, 0] : [1, 0];
  return {
    steps: steps.map((s) => ({ ...(s.latex ? { latex: s.latex } : {}), annotation: s.annotation })),
    shownStepCounts
  };
}

/**
 * Enforces the Algebra 1 Desmos & Drill tool policy:
 * - Drill (`surface === "drill"`): ALWAYS `[]`.
 * - Assessments (`surface === "exam" | "print"`): Desmos is NEVER allowed; `scientific` / `reference-sheet` allowed where item uses them.
 * - Study (`surface === "study"`): Desmos ONLY allowed on `U6.S5`, `U9.S4`, `U9.S5`.
 */
export function resolveAllowedTools(skillId: string, surface: Surface, studyTools: readonly Tool[] | undefined): Tool[] {
  if (surface === "drill") return [];
  const requested = studyTools ?? [];
  const desmosSkills = new Set(["U6.S5", "U9.S4", "U9.S5"]);
  const out: Tool[] = [];
  for (const t of requested) {
    if (t === "desmos") {
      if (surface === "study" && desmosSkills.has(skillId)) out.push("desmos");
    } else {
      out.push(t);
    }
  }
  return out;
}

export function finalizeProblem(skillId: string, seed: number, surface: Surface, draft: RawDraft): ProblemObject {
  const skill = ALG1_SKILL_BY_ID[skillId];
  if (!skill) throw new Error(`Unknown Algebra 1 skillId: ${skillId}`);

  const choices = draft.choices && draft.choices.length >= 2 ? draft.choices : null;
  const itemType: ItemType = draft.itemType ?? (choices ? "choice" : "free_response");
  const answerType: AnswerType = choices ? "choice" : draft.answerType;
  const correctChoice = choices ? choices.find((c) => c.isCorrect) : null;
  const canonical = choices ? (correctChoice?.id ?? "A") : draft.canonical;
  const latex = choices ? (correctChoice?.latex ?? draft.answerLatex) : draft.answerLatex;

  const allowedTools = resolveAllowedTools(skillId, surface, draft.studyTools);
  const fadedSteps = !choices && skill.hasFadedSteps && surface === "study" ? hideAnswerInFaded(buildFaded(draft.steps), [draft.answerLatex ?? "", draft.canonical]) : null;

  return ProblemObjectSchema.parse({
    id: `${skillId}:${seed}`,
    skillId,
    conceptId: skill.conceptId,
    unit: skill.unit,
    seed,
    surface,
    itemType,
    answerType,
    variant: draft.variant ?? null,
    allowedTools,
    stimulus: null,
    promptText: draft.promptText,
    promptLatex: draft.promptLatex ?? null,
    visual: draft.visual ?? null,
    answer: {
      type: answerType,
      canonical,
      ...(latex !== undefined ? { latex } : {}),
      ...(draft.variables ? { variables: draft.variables } : {}),
      ...(draft.answerMeta ? { meta: draft.answerMeta } : {})
    },
    tolerance: draft.tolerance ?? null,
    hints: draft.hints,
    steps: draft.steps,
    fadedSteps,
    misconceptions: draft.misconceptions ?? [],
    choices,
    multiSelectOptions: null,
    wordScaffold: surface === "study" ? (draft.wordScaffold ?? null) : null,
    refresherId: skill.refresherId
  });
}

export function rngFor(skillId: string, seed: number, salt = ""): Rng {
  return createRng(deriveSeed(seed, `alg1:${skillId}:${salt}`));
}

/** Picks a non-zero integer in `[lo, hi]` excluding `forbid`. */
export function pickInt(rng: Rng, lo: number, hi: number, forbid: readonly number[] = []): number {
  const pool: number[] = [];
  for (let v = lo; v <= hi; v++) {
    if (!forbid.includes(v)) pool.push(v);
  }
  return rng.pick(pool);
}
