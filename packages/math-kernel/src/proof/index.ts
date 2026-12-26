/**
 * Checks a proof built line by line. Pure and deterministic.
 *
 * A line is supported when it is a given with the reason Given, or when a rule shows it from statements on supported
 * lines above it. A proof is right when every line is supported and one of them is the statement to prove, so any
 * valid order passes. An answer is stored as short ids, `s1:r1;s4:-`, where `-` is a slot not filled in yet.
 */
import type { GradeResult, Proof } from "@vdm/contracts";

/** More than any proof in a course needs, and few enough to fit a saved test answer (200 characters). */
export const MAX_PROOF_LINES = 15;

export interface ProofLine {
  statement: string | null;
  reason: string | null;
}
export type LineStatus = "blank" | "unfinished" | "supported" | "unsupported";

export interface ProofCheck {
  /** One status for each line, in order. */
  lines: LineStatus[];
  /** Index of the first line without support, or -1. */
  firstUnsupported: number;
  /** The statement to prove is on a supported line. */
  reached: boolean;
  /** Every line is supported and the proof reaches its goal. */
  complete: boolean;
  /** 1 for a complete proof, else the share of its reasoning steps that are done (always below 1). */
  credit: number;
}

export function parseProof(value: string): ProofLine[] {
  if (!value.trim()) return [];
  return value.split(";").slice(0, MAX_PROOF_LINES).map((part) => {
    const [s = "", r = ""] = part.trim().split(":");
    return { statement: /^s\d{1,2}$/.test(s) ? s : null, reason: /^r\d{1,2}$/.test(r) ? r : null };
  });
}

/** Blank lines at the end are dropped, so an untouched proof is the empty string and counts as unanswered. */
export function formatProof(lines: readonly ProofLine[]): string {
  let end = lines.length;
  while (end > 0 && !lines[end - 1]!.statement && !lines[end - 1]!.reason) end--;
  return lines.slice(0, end).map((l) => `${l.statement ?? "-"}:${l.reason ?? "-"}`).join(";");
}

/** Fewest statements that must still be shown by a rule before the goal is reached, or Infinity. */
export function stepsLeft(proof: Proof, known: ReadonlySet<string>): number {
  if (known.has(proof.prove)) return 0;
  const bit = new Map(proof.statements.map((s, i) => [s.id, 1 << i]));
  const mask = (ids: Iterable<string>): number => [...ids].reduce((m, id) => m | (bit.get(id) ?? 0), 0);
  const rules = proof.rules.map((r) => [mask(r.needs), mask([r.shows])] as const);
  const goal = mask([proof.prove]);
  let frontier = [mask(known)];
  const seen = new Set(frontier);
  for (let steps = 1; frontier.length > 0; steps++) {
    const next: number[] = [];
    for (const have of frontier) {
      for (const [needs, shows] of rules) {
        if ((have & needs) !== needs || have & shows) continue;
        if (shows === goal) return steps;
        const now = have | shows;
        if (!seen.has(now)) {
          seen.add(now);
          next.push(now);
        }
      }
    }
    frontier = next;
  }
  return Infinity;
}

export function checkProof(proof: Proof, value: string): ProofCheck {
  const shown = new Set<string>();
  const lines = parseProof(value).map((l): LineStatus => {
    if (!l.statement && !l.reason) return "blank";
    if (!l.statement || !l.reason) return "unfinished";
    const ok = l.reason === proof.givenReason ? proof.givens.includes(l.statement) : proof.rules.some((r) => r.reason === l.reason && r.shows === l.statement && r.needs.every((n) => shown.has(n)));
    if (ok) shown.add(l.statement);
    return ok ? "supported" : "unsupported";
  });
  const reached = shown.has(proof.prove);
  const complete = reached && !lines.includes("unsupported") && !lines.includes("unfinished");
  // Copying a given is not a reasoning step, so both counts start with every given known.
  const total = stepsLeft(proof, new Set(proof.givens));
  const done = total - stepsLeft(proof, new Set([...proof.givens, ...shown]));
  const credit = complete ? 1 : Math.min(done, total - 1) / total;
  return { lines, firstUnsupported: lines.indexOf("unsupported"), reached, complete, credit: Number.isFinite(credit) ? Math.max(0, credit) : 0 };
}

const textOf = (proof: Proof, id: string): string => proof.statements.find((s) => s.id === id)?.text ?? "";

/** Every statement that follows from `start` without using a statement in `avoid`. */
function reachable(proof: Proof, start: Iterable<string>, avoid: readonly string[]): Set<string> {
  const known = new Set(start);
  for (let size = -1; size !== known.size; ) {
    size = known.size;
    for (const r of proof.rules) if (!avoid.includes(r.shows) && r.needs.every((n) => known.has(n))) known.add(r.shows);
  }
  return known;
}

/** Why a line has no support, in words for the student, with the mistake it shows. */
function explain(proof: Proof, lines: readonly ProofLine[], at: number, status: readonly LineStatus[]): { tag: string; why: string } {
  const { statement, reason } = lines[at]! as { statement: string; reason: string };
  if (reason === proof.givenReason) return { tag: "reason_mismatch", why: `${textOf(proof, statement)} is not one of the given facts. It has to be shown.` };
  const above = new Set(lines.slice(0, at).flatMap((l, i) => (status[i] === "supported" ? [l.statement!] : [])));
  const below = new Set(lines.slice(at + 1).flatMap((l) => (l.statement ? [l.statement] : [])));
  const near = proof.rules.filter((r) => r.reason === reason && r.shows === statement);
  const exact = proof.mistakes.find((m) => m.reason === reason && m.statement === statement);
  const own = exact ?? proof.mistakes.find((m) => m.reason === reason && m.statement === undefined);
  if (near.length === 0) return own ? { tag: own.tag, why: own.feedback } : { tag: "reason_mismatch", why: "That reason does not lead to this statement." };
  // A rule can be true in the figure and still be no use here, because its facts can only be shown after this line or
  // from the goal itself. Then no line is missing or out of order, so a note written for that mistake says more.
  const start = [...proof.givens, ...above];
  const usableWithout = (avoid: readonly string[]) => {
    const known = reachable(proof, start, avoid);
    return near.filter((r) => r.needs.every((n) => known.has(n)));
  };
  const usable = usableWithout([statement, proof.prove]);
  if (usable.length === 0) {
    if (exact) return { tag: exact.tag, why: exact.feedback };
    if (near.every((r) => r.needs.includes(proof.prove)) || usableWithout([statement]).length > 0) return { tag: "circular_reasoning", why: `That reason depends on ${textOf(proof, proof.prove)}, and that is what you are proving. Find a reason that uses only the lines above it.` };
    return own ? { tag: own.tag, why: own.feedback } : { tag: "reason_mismatch", why: "That reason needs a fact that cannot be shown before this line. Find a reason that fits the facts you can show first." };
  }
  const later = usable.map((r) => r.needs.filter((n) => !above.has(n))).find((missing) => missing.every((n) => below.has(n)));
  if (later) return { tag: "line_order", why: "That reason fits, but it uses a line that comes later. Every line can use only the lines above it." };
  return { tag: "missing_line", why: "That reason can work, but something it needs is not on a line above it yet." };
}

export function gradeProof(proof: Proof, value: string): GradeResult {
  const result = (status: GradeResult["status"], feedback: string, misconceptionTag: string | null = null): GradeResult => ({ status, feedback, misconceptionTag, nudgeCode: null, normalizedInput: value, counterexample: null });
  const lines = parseProof(value);
  const check = checkProof(proof, value);
  if (check.lines.every((s) => s === "blank")) return result("invalid", "Choose a statement and a reason for each line first.");
  const open = check.lines.indexOf("unfinished");
  if (open >= 0) return result("invalid", `Line ${open + 1} still needs a ${lines[open]!.statement ? "reason" : "statement"}. This does not count as a miss.`);
  // Says nothing about the lines so far, so checking early never gives an answer away.
  if (!lines.some((l) => l.statement === proof.prove)) return result("invalid", `Your proof has not reached ${textOf(proof, proof.prove)} yet. Keep going. This does not count as a miss.`);
  if (check.complete) return result("correct", "Correct! Every line is supported, and the proof reaches what you set out to prove.");
  const { tag, why } = explain(proof, lines, check.firstUnsupported, check.lines);
  return result("incorrect", `**Look at line ${check.firstUnsupported + 1}.** ${why}`, tag);
}

/** The proof in words, for reports: `1. m ∥ n (Given) 2. …`. */
export function proofInWords(proof: Proof, value: string): string {
  return parseProof(value).map((l, i) => `${i + 1}. ${l.statement ? textOf(proof, l.statement) : "—"} (${proof.reasons.find((r) => r.id === l.reason)?.text ?? "—"})`).join(" ");
}
