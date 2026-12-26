/** Adapter from a `ProblemObject` to the kernel grader. */
import type { GradeResult, ProblemObject } from "@vdm/contracts";
import { checkProof, cleanNotation, gradeProof, gradeResponse, type AngleMode, type FinishTask } from "@vdm/math-kernel";

const ASKS_REDUCED = /lowest terms|reduced?\b|simplif|unit rate/i;
const ASKS_FRACTION = /fraction|lowest terms|reduced?\b/i;

/**
 * What a finished answer looks like, read from the question's own instructions. SAT grid-ins are left alone:
 * the real test accepts any equal value that fits the box.
 */
export function finishTask(p: ProblemObject): FinishTask | undefined {
  if (p.itemType !== "free_response" || p.answer.type === "sat_spr") return undefined;
  const ask = p.promptText;
  const power = /exact value or (\d+)\^k/i.exec(ask);
  const form = p.answer.meta?.requiredForm;
  return {
    expanded: /combine like|simplif|expand|multiply/i.test(ask),
    reduced: ASKS_REDUCED.test(ask) || form === "simplified_fraction",
    positiveExponents: /positive exponent/i.test(ask),
    ...(power ? { powerBase: Number(power[1]) } : {}),
    variableOnLeft: /on the left/i.test(ask),
    slopeIntercept: /slope-intercept|y = mx \+ b/i.test(ask) || form === "slope_intercept",
    integerStandardForm: form === "standard_form" && /integer coefficients/i.test(ask),
    negativeGcf: /negative greatest common factor/i.test(ask)
  };
}

/** The answer key with the form the question's wording asks for, where the course recorded none or one it never asked for. */
function answerSpec(p: ProblemObject): ProblemObject["answer"] {
  const a = p.answer;
  if (p.itemType !== "free_response" || a.type === "sat_spr") return a;
  const form = a.meta?.requiredForm;
  const withForm = (requiredForm: string) => ({ ...a, meta: { ...a.meta, requiredForm } });
  if (!form && a.type === "expression" && /factor out/i.test(p.promptText)) return withForm("factored_gcf");
  if (!form && a.type === "decimal" && /exact decimal/i.test(p.promptText)) return withForm("decimal");
  // "Convert 450 centimeters to meters": 4.5 and 9/2 are both finished.
  if (form === "simplified_fraction" && !ASKS_FRACTION.test(p.promptText)) return withForm("any");
  return a;
}

/**
 * Tests give no retry, so a right value counts only when the work asked for is done. An unreduced fraction still
 * counts when the question never asked for lowest terms.
 */
export function countsOnTest(problem: ProblemObject, r: GradeResult): boolean {
  return r.status === "correct" || (r.status === "needs_format" && r.nudgeCode === "reduce_fraction" && !ASKS_REDUCED.test(problem.promptText));
}

/** Credit on a test, from 0 to 1. Only a proof can earn part of a question; everything else is right or wrong. */
export function testCredit(problem: ProblemObject, input: string): number {
  if (problem.proof) return checkProof(problem.proof, input).credit;
  return countsOnTest(problem, gradeItem(problem, input)) ? 1 : 0;
}

/**
 * A problem with how a test answer is written, or null. It looks only at what was typed and what the question asks
 * for, never at whether the answer is right, and it never says that a step is unfinished.
 */
export function answerFormatIssue(problem: ProblemObject, input: string): string | null {
  const typed = input.trim();
  if (!typed || problem.itemType !== "free_response") return null;
  const graded = gradeItem(problem, typed);
  if (graded.status === "invalid") return graded.feedback;
  const plain = cleanNotation(typed).replace(/^[a-zA-Z]\s*=\s*/, "");
  const ask = problem.promptText;
  const form = answerSpec(problem).meta?.requiredForm;
  if (/fraction|lowest terms/i.test(ask) && (form === "simplified_fraction" || form === "fraction") && /^-?\d*\.\d+$/.test(plain)) return "This question asks for a fraction, not a decimal.";
  if (/improper/i.test(ask) && /^-?\d+\s*(\s\d+\/\d+|\\frac\{\d+\}\{\d+\})$/.test(plain)) return "This question asks for an improper fraction, not a mixed number.";
  if (form === "decimal" && /^-?(\d+\/\d+|\\frac\{-?\d+\}\{\d+\})$/.test(plain)) return "This question asks for a decimal, not a fraction.";
  if (form === "scientific_notation" && !/10\s*\^/.test(plain)) return "This question asks for scientific notation, like 3.2 × 10^5.";
  return null;
}

export function gradeItem(problem: ProblemObject, input: string): GradeResult {
  if (problem.proof) return gradeProof(problem.proof, input);
  const angle = problem.answer.meta?.angleMode;
  const finish = finishTask(problem);
  const ask = `${problem.promptText} ${problem.promptLatex ?? ""}`;
  return gradeResponse(input, answerSpec(problem), {
    ...(finish ? { finish } : {}),
    read: {
      dollars: /\$\d|\\\$|dollar|price|cost/i.test(ask),
      percent: /percent|%/i.test(ask),
      degrees: /degree|\\circ|°/i.test(ask),
      bareValue: !/\bwrite\b|equation of/i.test(problem.promptText),
      excluded: /\bexcluded\b|cannot equal|not in the domain/i.test(ask)
    },
    improper: /improper/i.test(problem.promptText),
    misconceptions: problem.misconceptions,
    tolerance: problem.tolerance,
    seed: problem.seed,
    ...(angle === "deg" || angle === "rad" ? { angleMode: angle as AngleMode } : {}),
    ...(problem.choices ? { choices: problem.choices } : {})
  });
}

export function choiceLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export interface MultiOption {
  value: string;
  label: string;
  latex: string | null;
}

export function normalizeMultiOptions(opts: ProblemObject["multiSelectOptions"]): MultiOption[] {
  return (opts ?? []).map((o) => (typeof o === "string" ? { value: o, label: o, latex: null } : { value: o.value, label: o.label, latex: o.latex ?? null }));
}

/** v1 multi-select rules: toggling "none" clears the rest; any other choice clears "none". Output keeps option order. */
export function toggleMulti(options: readonly MultiOption[], current: string, value: string): string {
  const selected = new Set(current.split(",").map((s) => s.trim()).filter(Boolean));
  const isNone = value.toLowerCase() === "none";
  if (selected.has(value)) selected.delete(value);
  else {
    if (isNone) selected.clear();
    else for (const v of [...selected]) if (v.toLowerCase() === "none") selected.delete(v);
    selected.add(value);
  }
  return options.filter((o) => selected.has(o.value)).map((o) => o.value).join(", ");
}

/**
 * Digital SAT student-produced response entry: digits, one `.`, one `/`, a leading `-`; at most 5 characters
 * (6 with the minus sign). No mixed numbers, commas, `%` or `$`.
 */
export function filterSprInput(raw: string): string {
  let out = "";
  for (const ch of raw) {
    if (/[0-9]/.test(ch)) out += ch;
    else if (ch === "-" && out === "") out += ch;
    else if (ch === "." && !out.includes(".") && !out.includes("/")) out += ch;
    else if (ch === "/" && !out.includes("/") && /[0-9.]$/.test(out)) out += ch;
  }
  const max = out.startsWith("-") ? 6 : 5;
  return out.slice(0, max);
}

/** LaTeX preview of an SPR entry (`7/2` → `\frac{7}{2}`), or null when empty/incomplete. */
export function sprPreviewLatex(value: string): string | null {
  if (!value || value === "-") return null;
  const m = /^(-?)([0-9.]+)\/([0-9.]+)$/.exec(value);
  if (m) return `${m[1]}\\frac{${m[2]}}{${m[3]}}`;
  if (/\/$/.test(value)) return null;
  return value;
}
