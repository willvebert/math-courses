/** Adapter from a `ProblemObject` to the kernel grader. */
import type { GradeResult, ProblemObject } from "@vdm/contracts";
import { gradeResponse, type AngleMode } from "@vdm/math-kernel";

export function gradeItem(problem: ProblemObject, input: string): GradeResult {
  const angle = problem.answer.meta?.angleMode;
  return gradeResponse(input, problem.answer, {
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
