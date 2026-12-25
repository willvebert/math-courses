/**
 * Readiness check: a short, optional check of skills from an earlier course that this course builds on. It only gives
 * advice: it records no reps or attempts, opens or locks no unit and never counts toward mastery.
 *
 * One question per skill; a miss brings a second question, and only two misses put the skill on the review list.
 * The record sits in `state.tests` under its own key, where the merge keeps the newest `recordedAt`, so a check
 * started on one device can finish on another. `testRecords()` ignores it because it is not a test.
 */
import type { CourseEngine, CourseModule, ProblemObject, SyncStateV2 } from "@vdm/contracts";
import type { EarlierLink } from "./earlier.ts";
import { generateDistinct } from "./queue.ts";

export interface ReadinessSkill {
  /** Skill id in the earlier course, and its title there (kept here so results show without loading that course). */
  id: string;
  title: string;
  /** First unit of this course that needs it. */
  before: number;
}

export interface ReadinessPlan {
  sourceId: string;
  sourceTitle: string;
  /** Asked, and listed for review, in this order: needed soonest first. */
  skills: readonly ReadinessSkill[];
  /** This many skills to review also suggests starting with the earlier course. */
  suggestSourceAt: number;
}

const PLANS: Readonly<Record<string, ReadinessPlan>> = {
  algebra1: {
    sourceId: "prealgebra",
    sourceTitle: "Prealgebra",
    suggestSourceAt: 6,
    skills: [
      { id: "U1.S2", title: "Adding & subtracting integers", before: 1 },
      { id: "U2.S2", title: "Adding & subtracting signed fractions", before: 1 },
      { id: "U3.S3", title: "Distributive property & negative distribution traps", before: 1 },
      { id: "U4.S2", title: "Multi-step linear equations", before: 1 },
      { id: "U5.S2", title: "1- & 2-step inequalities with sign-flip", before: 1 },
      { id: "U8.S2", title: "Slope from two points & graphs", before: 1 },
      { id: "U8.S5", title: "Writing y = mx + b from graph, table, or m & b", before: 1 },
      { id: "U3.S1", title: "Evaluating expressions with negative/fractional inputs", before: 3 },
      { id: "U7.S1", title: "Product, quotient & power-of-power rules", before: 4 },
      { id: "U7.S3", title: "Perfect squares, cubes & bounding roots", before: 5 }
    ]
  }
};

/** The course's readiness check, or null when it has none or the earlier course is not offered. */
export function readinessPlan(courseId: string, courses: ReadonlyArray<{ id: string }>): ReadinessPlan | null {
  const plan = Object.hasOwn(PLANS, courseId) ? PLANS[courseId]! : null;
  return plan && courses.some((c) => c.id === plan.sourceId) ? plan : null;
}

// ------------------------------------------------------------------ saved record

export const READINESS_KEY = "READINESS";
const TRIES = 2;

export interface ReadinessRecord {
  kind: "readiness";
  v: 1;
  recordedAt: number;
  skipped: boolean;
  /** Start time of the check in progress (it also seeds its questions), or null when none is. */
  run: number | null;
  /** Right / wrong for each question answered in this run, by skill. */
  answers: Record<string, boolean[]>;
  /** The latest finished check: the skills missed twice. */
  result: { at: number; review: string[] } | null;
}

export function readinessRecord(state: Pick<SyncStateV2, "tests">): ReadinessRecord | null {
  const r = state.tests[READINESS_KEY] as Partial<ReadinessRecord> | null | undefined;
  if (!r || typeof r !== "object" || r.kind !== "readiness" || r.v !== 1) return null;
  const answers = r.answers && typeof r.answers === "object" ? r.answers : {};
  return {
    kind: "readiness",
    v: 1,
    recordedAt: Number(r.recordedAt) || 0,
    skipped: r.skipped === true,
    run: typeof r.run === "number" ? r.run : null,
    answers: Object.fromEntries(Object.entries(answers).filter(([, xs]) => Array.isArray(xs)).map(([k, xs]) => [k, xs.map((x) => x === true)])),
    result: r.result && Array.isArray(r.result.review) ? { at: Number(r.result.at) || 0, review: r.result.review.filter((x) => typeof x === "string") } : null
  };
}

function save(state: SyncStateV2, now: number, patch: Partial<ReadinessRecord>): SyncStateV2 {
  const prev = readinessRecord(state) ?? { kind: "readiness", v: 1, recordedAt: 0, skipped: false, run: null, answers: {}, result: null };
  return { ...state, tests: { ...state.tests, [READINESS_KEY]: { ...prev, ...patch, recordedAt: Math.max(now, prev.recordedAt + 1) } } };
}

export const skipReadiness = (state: SyncStateV2, now: number): SyncStateV2 => save(state, now, { skipped: true });

/** A new check with new questions. The last finished result stays until this one is finished. */
export const startReadiness = (state: SyncStateV2, now: number): SyncStateV2 => save(state, now, { run: now, answers: {} });

export interface ReadinessQuestion {
  skillId: string;
  /** 0, or 1 for the second question after a miss. */
  attempt: number;
  /** Skills already settled, for the progress line. */
  settled: number;
}

/** The question the check in progress is on, or null when none is. */
export function readinessQuestion(plan: ReadinessPlan, record: ReadinessRecord | null): ReadinessQuestion | null {
  if (!record || record.run === null) return null;
  for (const [settled, s] of plan.skills.entries()) {
    const tried = record.answers[s.id] ?? [];
    if (!tried.includes(true) && tried.length < TRIES) return { skillId: s.id, attempt: tried.length, settled };
  }
  return null;
}

/** Records one answer; the last one finishes the check. */
export function answerReadiness(plan: ReadinessPlan, state: SyncStateV2, at: ReadinessQuestion, ok: boolean, now: number): SyncStateV2 {
  const record = readinessRecord(state);
  const current = readinessQuestion(plan, record);
  // A repeated click, or an answer another device already recorded.
  if (!record || !current || current.skillId !== at.skillId || current.attempt !== at.attempt) return state;
  const answers = { ...record.answers, [at.skillId]: [...(record.answers[at.skillId] ?? []), ok] };
  if (readinessQuestion(plan, { ...record, answers })) return save(state, now, { answers });
  const review = plan.skills.filter((s) => !answers[s.id]?.includes(true)).map((s) => s.id);
  return save(state, now, { run: null, answers: {}, result: { at: now, review } });
}

/** The same question every time for a run, skill and attempt, so leaving and coming back changes nothing. */
export function readinessProblem(engine: CourseEngine, run: number, at: Pick<ReadinessQuestion, "skillId" | "attempt">): ProblemObject {
  let recent: string[] = [];
  let problem: ProblemObject | null = null;
  for (let k = 0; k <= at.attempt; k++) {
    const g = generateDistinct(engine, at.skillId, `readiness:${run}:${at.skillId}:${k}`, { surface: "study" }, recent);
    problem = g.problem;
    recent = g.recent;
  }
  return problem!;
}

/** Skills to review from the latest result, in plan order. A skill no longer in the plan is dropped. */
export function readinessReview(plan: ReadinessPlan, record: ReadinessRecord | null): ReadinessSkill[] {
  const missed = new Set(record?.result?.review ?? []);
  return plan.skills.filter((s) => missed.has(s.id));
}

/** True once the student has worked in the course, so the check is offered as a small link only. */
export function hasStarted(state: SyncStateV2, attempts: number): boolean {
  return attempts > 0 || Object.values(state.skills).some((s) => s.reps > 0 || s.lessonDone);
}

// ------------------------------------------------------------------ lesson links

/** Stands in for "the skill the student is stuck on" when a lesson is opened from the results. */
export const FROM_READINESS = "readiness";

export function readinessLinks(module: CourseModule, courses: ReadonlyArray<{ id: string; title: string }>): EarlierLink[] {
  const plan = readinessPlan(module.config.id, courses);
  return plan ? plan.skills.map((s) => ({ courseId: plan.sourceId, courseTitle: plan.sourceTitle, skillId: s.id, title: s.title })) : [];
}
