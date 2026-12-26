import type { GradeResult } from "@vdm/contracts";
import { IntervalSet } from "../exact/interval.ts";
import { Rational } from "../exact/rational.ts";
import { FORMAT_NUDGE_MESSAGES, expressionFormatNudge, numericFormatNudge, relationFormatNudge, type FormatNudge, type RequiredForm } from "./format.ts";
import {
  expandedNudge,
  hasDenominatorVariable,
  hasDivision,
  negativeGcfNudge,
  numberNudge,
  rationalNudge,
  slopeInterceptNudge,
  solvedNudge,
  solvedVariable,
  standardFormNudge,
  type FinishNudge,
  type FinishTask
} from "./finished.ts";
import { cleanNotation, readInput, type ReadHints } from "./input.ts";
import { evaluate, parseExpression, parseStatement, type AngleMode, type Statement } from "./parser.ts";
import { describeCounterexample, probeExpressions, probeRelations } from "./prober.ts";
import { detectTrigModeTrap } from "./trig-traps.ts";

export interface GradeAnswer {
  type: string;
  canonical: string;
  variables?: readonly string[];
  meta?: Record<string, unknown>;
}

export interface GradeMisconception {
  tag: string;
  match: string;
  feedback: string;
}

export interface GradeOptions {
  misconceptions?: readonly GradeMisconception[];
  /** Absolute tolerance for numeric answers (e.g. rounding to the nearest tenth → 0.05). */
  tolerance?: number | null;
  seed?: number;
  /** Angle mode the item intends; enables degree/radian trap detection on numeric trig answers. */
  angleMode?: AngleMode;
  /** What a finished answer looks like for this question. Omit to grade on equivalence alone. */
  finish?: FinishTask;
  /** What the question's wording lets the reader accept (a dollar sign, a value without `x =`). */
  read?: ReadHints;
  /** The question asks for an improper fraction, so a mixed number needs rewriting. */
  improper?: boolean;
  choices?: ReadonlyArray<{ id: string; isCorrect: boolean; misconceptionTag?: string | null; feedback?: string }>;
}

function result(partial: Partial<GradeResult> & { status: GradeResult["status"] }): GradeResult {
  return {
    status: partial.status,
    nudgeCode: partial.nudgeCode ?? null,
    feedback: partial.feedback ?? "",
    misconceptionTag: partial.misconceptionTag ?? null,
    normalizedInput: partial.normalizedInput ?? "",
    counterexample: partial.counterexample ?? null
  };
}

const INVALID_EMPTY = "Enter an answer first.";
const INVALID_UNITS = "Enter only the number, without units or symbols.";
const INVALID_PARSE = "We couldn't read that answer. Check the symbols and try again.";

function requiredForm(answer: GradeAnswer): RequiredForm {
  const f = answer.meta && typeof answer.meta.requiredForm === "string" ? answer.meta.requiredForm : "any";
  return f as RequiredForm;
}

function exactValue(src: string): Rational | null {
  const direct = Rational.tryParse(src);
  if (direct) return direct;
  const m = /^\s*(-?)\\[dt]?frac\{(-?\d+)\}\{(-?\d+)\}\s*$/.exec(src);
  if (m && m[3] !== "0") {
    const r = Rational.of(BigInt(m[2] as string), BigInt(m[3] as string));
    return m[1] === "-" ? r.neg() : r;
  }
  return null;
}

function numericValue(src: string): number | null {
  try {
    const v = evaluate(parseExpression(src), {});
    return Number.isNaN(v) ? null : v;
  } catch {
    return null;
  }
}

function matchMisconception(
  misconceptions: readonly GradeMisconception[] | undefined,
  predicate: (m: GradeMisconception) => boolean
): GradeMisconception | null {
  for (const m of misconceptions ?? []) {
    try {
      if (predicate(m)) return m;
    } catch {
      // A malformed authored trap never breaks grading.
    }
  }
  return null;
}

function gradeNumeric(raw: string, answer: GradeAnswer, opts: GradeOptions): GradeResult {
  const expectedExact = exactValue(answer.canonical);
  const studentExact = exactValue(raw);
  const studentNum = studentExact ? studentExact.toNumber() : numericValue(raw);
  if (studentNum === null) {
    const hasUnits = /^[-+]?\s*\$?\s*[\d.,/ ]*\d\s*(?:[%°$]|\\text\{[^{}]*\}|\^\{?\\circ\}?|[a-zA-Z][a-zA-Z/ ^()\d]*)?$/.test(raw);
    return result({ status: "invalid", feedback: hasUnits ? INVALID_UNITS : INVALID_PARSE, normalizedInput: raw });
  }
  const expectedNum = expectedExact ? expectedExact.toNumber() : numericValue(answer.canonical);
  if (expectedNum === null) return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });

  const tol = opts.tolerance ?? 0;
  const correct =
    expectedExact && studentExact && tol === 0 ? expectedExact.eq(studentExact) : Math.abs(studentNum - expectedNum) <= Math.max(tol, 1e-9 * Math.max(1, Math.abs(expectedNum)));
  const normalizedInput = studentExact ? studentExact.toString() : String(studentNum);
  if (correct) {
    const nudge = numericFormatNudge(raw, requiredForm(answer));
    if (nudge) return result({ status: "needs_format", nudgeCode: nudge, feedback: FORMAT_NUDGE_MESSAGES[nudge], normalizedInput });
    return result({ status: "correct", feedback: "Correct!", normalizedInput });
  }

  const trap = matchMisconception(opts.misconceptions, (m) => {
    const mv = exactValue(m.match) ?? (numericValue(m.match) !== null ? Rational.from(Number(numericValue(m.match)).toString()) : null);
    return mv !== null && Math.abs(mv.toNumber() - studentNum) <= Math.max(tol, 1e-9);
  });
  if (trap) return result({ status: "incorrect", misconceptionTag: trap.tag, feedback: trap.feedback, normalizedInput });

  if (opts.angleMode) {
    try {
      const tag = detectTrigModeTrap(parseExpression(answer.canonical), studentNum, opts.angleMode);
      if (tag) {
        const feedback =
          tag === "trig_radian_mode_trap"
            ? "That's the radian-mode value. This problem is in degrees — switch your calculator to DEG."
            : "That's the degree-mode value. This problem is in radians — switch your calculator to RAD.";
        return result({ status: "incorrect", misconceptionTag: tag, feedback, normalizedInput });
      }
    } catch {
      // Non-expression canonical answers skip trap detection.
    }
  }
  return result({ status: "incorrect", feedback: "Not quite. Check each step and try again.", normalizedInput });
}

function gradeExpression(raw: string, answer: GradeAnswer, opts: GradeOptions): GradeResult {
  let student;
  let expected;
  try {
    student = parseExpression(raw);
  } catch {
    return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
  }
  try {
    expected = parseExpression(answer.canonical);
  } catch {
    return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });
  }
  const probeOpts = { seed: opts.seed ?? 0x5eed, ...(answer.variables ? { variables: answer.variables } : {}), ...(opts.angleMode ? { angleMode: opts.angleMode } : {}) };
  const verdict = probeExpressions(expected, student, probeOpts);
  if (verdict.equivalent) {
    const nudge = expressionFormatNudge(raw, requiredForm(answer), expected);
    if (nudge) return result({ status: "needs_format", nudgeCode: nudge, feedback: FORMAT_NUDGE_MESSAGES[nudge], normalizedInput: raw });
    return result({ status: "correct", feedback: "Correct!", normalizedInput: raw });
  }
  // An unreduced rational expression like `(6 - x - x^2)/(x^2 - 4)` has a removable hole at x = 2 (one of the
  // prober's fixed points). If it agrees everywhere else and fails the finished-form check, hold it back as unfinished.
  if (verdict.reason === "domain_mismatch" && opts.finish && hasDivision(student)) {
    const awayFromHoles = probeExpressions(expected, student, { ...probeOpts, allowIsolatedHoles: 3, minValid: 15 });
    if (awayFromHoles.equivalent) {
      const nudge = unfinished(raw, answer, opts.finish);
      if (nudge && !unfinished(answer.canonical, answer, opts.finish)) {
        return result({ status: "needs_format", nudgeCode: nudge, feedback: FORMAT_NUDGE_MESSAGES[nudge], normalizedInput: raw });
      }
    }
  }
  const trap = matchMisconception(opts.misconceptions, (m) => probeExpressions(parseExpression(m.match), student, probeOpts).equivalent);
  if (trap) return result({ status: "incorrect", misconceptionTag: trap.tag, feedback: trap.feedback, normalizedInput: raw });
  const counterexample = "counterexample" in verdict && verdict.counterexample ? describeCounterexample(verdict.counterexample) : null;
  return result({ status: "incorrect", feedback: "Not equivalent yet.", normalizedInput: raw, counterexample });
}

type Sentinel = "UNDEFINED" | "NO_SOLUTION" | "INFINITE" | "PRIME";

function classifySentinel(raw: string): Sentinel | null {
  const s = cleanNotation(raw)
    .replace(/^\\(?:text|mathrm)\{([^}]*)\}$/i, "$1")
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, " ");
  const glued = s.replace(/ /g, "");
  if (/^no(real)?(solutions?|roots?)$/.test(glued)) return "NO_SOLUTION";
  if (/^(allreal(number)?s?|infinite(lymany)?(solutions?)?)$/.test(glued)) return "INFINITE";
  if (s === "undefined" || s === "undef" || s === "dne" || s === "does not exist" || s === "no slope") return "UNDEFINED";
  if (s === "no solution" || s === "nosolution" || s === "none" || s === "empty" || s === "∅" || s === "\\emptyset" || s === "\\varnothing") return "NO_SOLUTION";
  if (s === "infinite" || s === "infinitely many" || s === "infinitely many solutions" || s === "all real numbers" || s === "all reals" || s === "all real" || s === "identity" || s === "ims") return "INFINITE";
  if (s === "prime" || s === "irreducible" || s === "cannot be factored" || s === "not factorable") return "PRIME";
  return null;
}

const OR_SPLIT = /\s+(?:\\text\{\s*)?or(?:\s*\})?\s+/i;
const AND_SPLIT = /\s+(?:\\text\{\s*)?and(?:\s*\})?\s+/i;

function splitConjunction(src: string): Statement[] | null {
  const parts = src.split(AND_SPLIT).map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) {
    const parsed = parts.map((p) => parseStatement(p));
    return parsed.every((st) => st.kind === "relation") ? parsed : null;
  }
  const single = parseStatement(src);
  if (single.kind === "relation" && single.ops.length === 2 && single.terms.length === 3) {
    return [
      { kind: "relation", terms: [single.terms[0]!, single.terms[1]!], ops: [single.ops[0]!] },
      { kind: "relation", terms: [single.terms[1]!, single.terms[2]!], ops: [single.ops[1]!] }
    ];
  }
  return null;
}

function matchUnorderedRelations(expected: Statement[], actual: Statement[], probeOpts: { seed: number; variables?: readonly string[] }): boolean {
  if (expected.length !== actual.length) return false;
  const remaining = [...expected];
  for (const a of actual) {
    const idx = remaining.findIndex((e) => probeRelations(e, a, probeOpts).equivalent);
    if (idx < 0) return false;
    remaining.splice(idx, 1);
  }
  return true;
}

function gradeCompoundInequality(raw: string, answer: GradeAnswer, opts: GradeOptions): GradeResult | null {
  const expHasOr = OR_SPLIT.test(answer.canonical);
  const stuHasOr = OR_SPLIT.test(raw);
  const expHasAnd = AND_SPLIT.test(answer.canonical);
  const stuHasAnd = AND_SPLIT.test(raw);
  if (!expHasOr && !stuHasOr && !expHasAnd && !stuHasAnd) return null;

  const probeOpts = { seed: opts.seed ?? 0x5eed, ...(answer.variables ? { variables: answer.variables } : {}) };
  if (expHasOr || stuHasOr) {
    if (!expHasOr || !stuHasOr) {
      return result({ status: "incorrect", feedback: "Check whether the compound inequality uses AND (between) or OR (outside).", normalizedInput: raw });
    }
    let expParts: Statement[];
    let stuParts: Statement[];
    try {
      stuParts = raw.split(OR_SPLIT).map((p) => parseStatement(p.trim()));
    } catch {
      return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
    }
    if (stuParts.some((s) => s.kind !== "relation")) {
      return result({ status: "invalid", feedback: "Enter two inequalities joined by 'or' (e.g. x < -2 or x > 3).", normalizedInput: raw });
    }
    try {
      expParts = answer.canonical.split(OR_SPLIT).map((p) => parseStatement(p.trim()));
    } catch {
      return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });
    }
    const ok = matchUnorderedRelations(expParts, stuParts, probeOpts);
    return result({ status: ok ? "correct" : "incorrect", feedback: ok ? "Correct!" : "Check both branches and inequality signs.", normalizedInput: raw });
  }

  let expConj: Statement[] | null;
  let stuConj: Statement[] | null;
  try {
    stuConj = splitConjunction(raw);
  } catch {
    return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
  }
  if (!stuConj) {
    return result({ status: "incorrect", feedback: "Enter a compound AND inequality (e.g. -2 <= x < 5).", normalizedInput: raw });
  }
  try {
    expConj = splitConjunction(answer.canonical);
  } catch {
    return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });
  }
  if (!expConj) return null;
  const ok = matchUnorderedRelations(expConj, stuConj, probeOpts);
  return result({ status: ok ? "correct" : "incorrect", feedback: ok ? "Correct!" : "Check both endpoints and inequality signs.", normalizedInput: raw });
}

function gradeRelation(raw: string, answer: GradeAnswer, opts: GradeOptions): GradeResult {
  if (answer.type === "inequality") {
    const compound = gradeCompoundInequality(raw, answer, opts);
    if (compound) return compound;
  }
  let student: Statement;
  let expected: Statement;
  try {
    student = parseStatement(raw);
  } catch {
    return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
  }
  if (student.kind !== "relation") {
    const isIneq = answer.type === "inequality";
    return result({ status: "invalid", feedback: isIneq ? "Enter an inequality (use <, >, <=, or >=)." : "Enter a full equation with an equals sign.", normalizedInput: raw });
  }
  try {
    expected = parseStatement(answer.canonical);
  } catch {
    return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });
  }
  const probeOpts = { seed: opts.seed ?? 0x5eed, ...(answer.variables ? { variables: answer.variables } : {}) };
  const verdict = probeRelations(expected, student, probeOpts);
  if (verdict.equivalent) {
    const targetMeta = typeof answer.meta?.targetVar === "string" ? answer.meta.targetVar : null;
    const dependent = targetMeta ?? (answer.variables && answer.variables.includes("y") ? "y" : (answer.variables?.[answer.variables.length - 1] ?? "y"));
    const nudge = relationFormatNudge(raw, requiredForm(answer), dependent);
    if (nudge) return result({ status: "needs_format", nudgeCode: nudge, feedback: FORMAT_NUDGE_MESSAGES[nudge], normalizedInput: raw });
    return result({ status: "correct", feedback: "Correct!", normalizedInput: raw });
  }
  const trap = matchMisconception(opts.misconceptions, (m) => probeRelations(parseStatement(m.match), student, probeOpts).equivalent);
  if (trap) return result({ status: "incorrect", misconceptionTag: trap.tag, feedback: trap.feedback, normalizedInput: raw });
  if (verdict.reason === "shape_mismatch" && answer.type === "inequality") {
    return result({ status: "incorrect", misconceptionTag: "inequality_direction", feedback: "Check the direction of the inequality sign.", normalizedInput: raw });
  }
  return result({ status: "incorrect", feedback: "Not quite. Check each step and try again.", normalizedInput: raw });
}

function splitTopLevel(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function listParts(s: string, ordered: boolean): string[] {
  const strip = (x: string) => x.trim().replace(/^\(|\)$/g, "").replace(/^\\left\(|\\right\)$/g, "");
  return ordered ? splitTopLevel(strip(s)) : splitTopLevel(s.replace(/\s+(?:\\text\{\s*)?and(?:\s*\})?\s+/gi, ", "));
}

function gradeList(raw: string, answer: GradeAnswer, ordered: boolean): GradeResult {
  const studentParts = listParts(raw, ordered).map(numericValue);
  const expectedParts = listParts(answer.canonical, ordered).map(numericValue);
  if (studentParts.some((v) => v === null)) return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
  if (studentParts.length !== expectedParts.length) {
    return result({ status: "incorrect", feedback: ordered ? "An ordered pair needs exactly two coordinates." : `Expected ${expectedParts.length} value(s).`, normalizedInput: raw });
  }
  const eq = (a: number | null, b: number | null) => a !== null && b !== null && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  let ok: boolean;
  if (ordered) ok = studentParts.every((v, i) => eq(v, expectedParts[i] ?? null));
  else {
    const remaining = [...expectedParts];
    ok = studentParts.every((v) => {
      const idx = remaining.findIndex((r) => eq(v, r));
      if (idx < 0) return false;
      remaining.splice(idx, 1);
      return true;
    });
  }
  return ok ? result({ status: "correct", feedback: "Correct!", normalizedInput: raw }) : result({ status: "incorrect", feedback: "Not quite. Check each value.", normalizedInput: raw });
}

const MIXED_NUMBER = /^[+-]?\d+\s+\d+\/\d+$/;

/** The step still missing from `src`, or null when it is finished (or the answer type has no finished form). */
function unfinished(src: string, answer: GradeAnswer, task: FinishTask): FinishNudge | null {
  const form = requiredForm(answer);
  switch (answer.type) {
    case "integer":
    case "decimal":
    case "fraction":
      return MIXED_NUMBER.test(src.trim()) ? null : numberNudge(parseExpression(src), task);
    case "radical":
      return expandedNudge(parseExpression(src), task, true);
    case "expression": {
      const node = parseExpression(src);
      if (task.negativeGcf) return negativeGcfNudge(node);
      if (task.reduced || form === "simplified_rational") {
        const keyNode = parseExpression(answer.canonical);
        if (hasDenominatorVariable(keyNode)) return rationalNudge(node, task);
        if (hasDivision(node)) return expandedNudge(node, task) ?? "reduce_rational";
      }
      return task.expanded || form === "exact_pi" ? expandedNudge(node, task) : null;
    }
    case "list":
    case "ordered_pair": {
      for (const part of listParts(src, answer.type === "ordered_pair")) {
        const node = parseExpression(part);
        const n = numberNudge(node, task);
        if (n && expandedNudge(node, task, true)) return n;
      }
      return null;
    }
    case "equation":
    case "linear_eq_2var":
    case "inequality": {
      const parts = src.split(OR_SPLIT).flatMap((p) => p.split(AND_SPLIT)).map((p) => parseStatement(p.trim()));
      const keys = answer.canonical.split(OR_SPLIT).flatMap((p) => p.split(AND_SPLIT)).map((p) => parseStatement(p.trim()));
      const key = keys[0];
      if (!key || key.kind !== "relation") return null;
      const name = solvedVariable(key);
      for (const st of parts) {
        if (st.kind !== "relation") continue;
        const n = name
          ? solvedNudge(st, name, task)
          : task.integerStandardForm
            ? standardFormNudge(st, task)
            : task.slopeIntercept
              ? slopeInterceptNudge(st, task)
              : null;
        if (n) return n;
      }
      return null;
    }
    default:
      return null;
  }
}

/** Reads the input, grades for equivalence and form, then (when `finish` is given) holds a right value back until the work is done. */
export function gradeResponse(rawInput: unknown, answer: GradeAnswer, opts: GradeOptions = {}): GradeResult {
  const typed = String(rawInput ?? "").trim();
  const sentinel = classifySentinel(answer.canonical);
  const read = typed && !classifySentinel(typed) ? readInput(typed, answer, opts.read) : { text: typed, mixed: false };
  const graded = gradeEquivalence(read.text, answer, opts);
  if (graded.status !== "correct" || sentinel) return graded;
  const hold = (nudge: FormatNudge): GradeResult => ({ ...graded, status: "needs_format", nudgeCode: nudge, feedback: FORMAT_NUDGE_MESSAGES[nudge] });
  if (read.mixed && opts.improper) return hold("improper_fraction");
  if (!opts.finish) return graded;
  try {
    const nudge = unfinished(read.text, answer, opts.finish);
    return nudge && !unfinished(answer.canonical, answer, opts.finish) ? hold(nudge) : graded;
  } catch {
    return graded;
  }
}

/**
 * Grades a raw student response against an answer key. Never throws: unreadable input is `invalid`,
 * right-value-wrong-form is `needs_format`, and both are non-penalizing.
 */
function gradeEquivalence(rawInput: unknown, answer: GradeAnswer, opts: GradeOptions = {}): GradeResult {
  const raw = String(rawInput ?? "").trim();
  if (!raw) return result({ status: "invalid", feedback: INVALID_EMPTY });
  try {
    if (answer.type !== "choice" && answer.type !== "multi_select") {
      const expSent = classifySentinel(answer.canonical);
      const stuSent = classifySentinel(raw);
      if (expSent || stuSent) {
        if (expSent && stuSent === expSent) {
          return result({ status: "correct", feedback: "Correct!", normalizedInput: expSent });
        }
        const trap = matchMisconception(opts.misconceptions, (m) => {
          const ms = classifySentinel(m.match);
          if (ms && stuSent) return ms === stuSent;
          const mv = numericValue(m.match);
          const sv = numericValue(raw);
          return mv !== null && sv !== null && Math.abs(mv - sv) <= 1e-9;
        });
        if (trap) return result({ status: "incorrect", misconceptionTag: trap.tag, feedback: trap.feedback, normalizedInput: stuSent ?? raw });
        return result({ status: "incorrect", feedback: "Not quite. Check each step and try again.", normalizedInput: stuSent ?? raw });
      }
    }
    switch (answer.type) {
      case "choice": {
        const id = raw.toUpperCase();
        const chosen = (opts.choices ?? []).find((c) => c.id.toUpperCase() === id);
        if (!chosen) return result({ status: "invalid", feedback: "Select one of the choices.", normalizedInput: id });
        if (chosen.isCorrect) return result({ status: "correct", feedback: "Correct!", normalizedInput: id });
        return result({ status: "incorrect", misconceptionTag: chosen.misconceptionTag ?? null, feedback: chosen.feedback || "Not quite.", normalizedInput: id });
      }
      case "multi_select": {
        const norm = (s: string) => [...new Set(s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean))].sort().join(",");
        const ok = norm(raw) === norm(answer.canonical);
        return result({ status: ok ? "correct" : "incorrect", feedback: ok ? "Correct!" : "Not quite — check every option.", normalizedInput: norm(raw) });
      }
      case "integer":
      case "decimal":
      case "fraction":
      case "sat_spr":
        return gradeNumeric(raw, answer, opts);
      case "expression":
      case "radical":
        return gradeExpression(raw, answer, opts);
      case "equation":
      case "linear_eq_2var":
      case "inequality":
        return gradeRelation(raw, answer, opts);
      case "interval": {
        const s = IntervalSet.parse(raw);
        if (!s) return result({ status: "invalid", feedback: "Use interval notation like (-2, 5] or [3, ∞).", normalizedInput: raw });
        const e = IntervalSet.parse(answer.canonical);
        if (!e) return result({ status: "invalid", feedback: "This item's answer key could not be read.", normalizedInput: raw });
        const ok = s.equals(e);
        return result({ status: ok ? "correct" : "incorrect", feedback: ok ? "Correct!" : "Check the endpoints and whether each is included.", normalizedInput: s.toLatex() });
      }
      case "ordered_pair":
        return gradeList(raw, answer, true);
      case "list":
        return gradeList(raw, answer, false);
      default: {
        const ok = raw.toLowerCase().replace(/\s+/g, " ") === answer.canonical.trim().toLowerCase().replace(/\s+/g, " ");
        return result({ status: ok ? "correct" : "incorrect", feedback: ok ? "Correct!" : "Not quite.", normalizedInput: raw });
      }
    }
  } catch {
    return result({ status: "invalid", feedback: INVALID_PARSE, normalizedInput: raw });
  }
}
