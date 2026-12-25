/**
 * Saved assessment records (`state.tests[attemptId]`), the source of Post-Test Review, diagnostic unit scores,
 * the stuck-student Pin's missed skills, the 1-tap error audit and pacing data.
 */
import type { AttemptItem, AttemptMode, CourseConfig, CourseScorer, ErrorAuditTag, ProblemObject, SyncStateV2 } from "@vdm/contracts";
import { fitQuestions } from "./questions.ts";

export const MAX_TEST_RECORDS = 40;

export interface TestRecord {
  v: 2;
  id: string;
  assessmentId: string;
  title: string;
  mode: AttemptMode;
  form: string;
  seed: number;
  unitId: string | null;
  score: number;
  total: number;
  pct: number;
  passed: boolean | null;
  scaledScore: number | null;
  /** Scoring method behind `scaledScore`; missing on records from before methods were numbered. */
  scorerVersion?: number;
  elapsedMs: number;
  createdAt: number;
  /** Extra time the test was taken under (1.5 or 2). Missing for standard time. */
  timeMult?: number;
  /** Section ids served, in order (adaptive forms skip some). */
  served: string[];
  items: AttemptItem[];
  /** The questions as the student saw them (parallel to `items`). Missing on older records; see `questions.ts`. */
  questions?: Array<ProblemObject | Record<string, unknown>>;
  /** Form index of each item (parallel to `items`). */
  indices: number[];
  /**
   * Placement only: the units this result opened, fixed when it was submitted so a later rule change never closes one.
   * Missing on placements taken before courses had a placement rule; those keep the per-unit rule they were taken under.
   */
  placementOpens?: string[];
  frq: Record<string, string>;
}

/** Right answers plus partial credit on proofs. */
const earned = (items: readonly AttemptItem[]): number => Math.round(items.reduce((n, i) => n + (i.ok ? 1 : (i.cr ?? 0)), 0) * 1000) / 1000;

/** Review questions from earlier units on a unit check: reported beside the score, never part of it. Null when there are none. */
export function reviewScore(record: Pick<TestRecord, "items">): { score: number; total: number } | null {
  const items = record.items.filter((i) => i.sp);
  return items.length > 0 ? { score: earned(items), total: items.length } : null;
}

/** Stretch questions on a unit check that scores core skills only, reported the same way. */
export function stretchScore(record: Pick<TestRecord, "items">): { score: number; total: number } | null {
  const items = record.items.filter((i) => i.tr === "s" && !i.sp);
  return items.length > 0 ? { score: earned(items), total: items.length } : null;
}

function isRecord(v: unknown): v is TestRecord {
  if (!v || typeof v !== "object") return false;
  const r = v as Partial<TestRecord>;
  return r.v === 2 && typeof r.id === "string" && typeof r.assessmentId === "string" && Array.isArray(r.items) && Array.isArray(r.indices) && typeof r.seed === "number";
}

/** v2 records only (v1 `"<ID>-A"` summaries carry no items and cannot be replayed), newest first. */
export function testRecords(state: SyncStateV2): TestRecord[] {
  return Object.values(state.tests)
    .filter(isRecord)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function testRecord(state: SyncStateV2, id: string): TestRecord | null {
  const r = state.tests[id];
  return isRecord(r) ? r : null;
}

export function keepNewest(tests: SyncStateV2["tests"]): SyncStateV2["tests"] {
  const v2 = Object.entries(tests).filter(([, r]) => isRecord(r)) as Array<[string, TestRecord]>;
  if (v2.length <= MAX_TEST_RECORDS) return fitQuestions(tests);
  // A placement result keeps units open, so it is never dropped.
  const drop = new Set(v2.filter(([, r]) => r.mode !== "diagnostic").sort((a, b) => b[1].createdAt - a[1].createdAt).slice(MAX_TEST_RECORDS).map(([k]) => k));
  return fitQuestions(Object.fromEntries(Object.entries(tests).filter(([k]) => !drop.has(k))));
}

/** The course's note for a saved scaled score that used an earlier scoring method, else null. The score itself never changes. */
export function earlierScoringNote(record: Pick<TestRecord, "scaledScore" | "scorerVersion">, scorer?: CourseScorer): string | null {
  if (record.scaledScore === null || scorer?.version === undefined) return null;
  return (record.scorerVersion ?? 1) < scorer.version ? (scorer.earlierVersionNote ?? null) : null;
}

/** Units opened by every saved placement that followed a placement rule. */
export function placementOpened(state: SyncStateV2): string[] {
  return [...new Set(testRecords(state).flatMap((r) => (r.mode === "diagnostic" ? (r.placementOpens ?? []) : [])))];
}

/** Per-unit share correct on the latest diagnostic taken without a placement rule (feeds `resolveUnitAccess`). */
export function diagnosticUnitPct(config: CourseConfig, state: SyncStateV2): Record<string, number> {
  const diag = testRecords(state).find((r) => r.mode === "diagnostic" && !r.placementOpens);
  if (!diag) return {};
  const unitOf = new Map(config.units.flatMap((u) => u.skills.map((sk) => [sk.id, u.id] as const)));
  const tally: Record<string, { ok: number; n: number }> = {};
  for (const it of diag.items) {
    const unit = unitOf.get(it.s);
    if (!unit) continue;
    const t = (tally[unit] ??= { ok: 0, n: 0 });
    t.n += 1;
    if (it.ok) t.ok += 1;
  }
  return Object.fromEntries(Object.entries(tally).map(([u, t]) => [u, t.ok / t.n]));
}

/** Missed skills on the newest failed standard attempt of a gate (for the `gate_stuck` Pin). */
export function latestMissedSkills(state: SyncStateV2, assessmentId: string): string[] {
  const r = testRecords(state).find((x) => x.assessmentId === assessmentId && x.mode === "standard" && x.passed === false);
  return r ? [...new Set(r.items.filter((i) => !i.ok).map((i) => i.s))] : [];
}

/** Sets one item's 1-tap error-audit code on the saved record (empty string clears it). */
export function setAudit(state: SyncStateV2, attemptId: string, itemPos: number, err: ErrorAuditTag | ""): SyncStateV2 {
  const r = testRecord(state, attemptId);
  if (!r || !r.items[itemPos]) return state;
  const items = r.items.map((it, k) => (k === itemPos ? { ...it, err } : it));
  return { ...state, tests: { ...state.tests, [attemptId]: { ...r, items } } };
}

export interface PacingRow {
  pos: number;
  skillId: string;
  ms: number;
  ok: boolean;
}

export interface PacingSummary {
  avgCorrectMs: number | null;
  avgMissedMs: number | null;
  /** Correct but slower than 1.5× the median: accurate yet costly (the radar's "bottleneck" quadrant). */
  slowCorrect: PacingRow[];
  slowest: PacingRow[];
  medianMs: number;
}

export function pacingSummary(items: readonly AttemptItem[]): PacingSummary {
  const rows = items.map((it, pos) => ({ pos, skillId: it.s, ms: it.ms, ok: it.ok }));
  const avg = (xs: PacingRow[]) => (xs.length ? Math.round(xs.reduce((s, r) => s + r.ms, 0) / xs.length) : null);
  const sorted = [...rows].map((r) => r.ms).sort((a, b) => a - b);
  const medianMs = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)]! : 0;
  return {
    avgCorrectMs: avg(rows.filter((r) => r.ok)),
    avgMissedMs: avg(rows.filter((r) => !r.ok)),
    slowCorrect: rows.filter((r) => r.ok && medianMs > 0 && r.ms > medianMs * 1.5).sort((a, b) => b.ms - a.ms),
    slowest: [...rows].sort((a, b) => b.ms - a.ms).slice(0, 3),
    medianMs
  };
}
