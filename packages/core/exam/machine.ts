/**
 * Exam state machine (pure, JSON-serializable, no DOM, no clocks of its own).
 *
 * - Sections serve in array order unless the course's `scorer.routeNextSection` routes (adaptive M1 → M2).
 *   Once a scorer has routed, a later `null` ends the exam, so an adaptive form never serves both M2 variants.
 * - A section locks when the student leaves it if it is `lockOnAdvance` or has its own time limit.
 * - Timers are wall-clock deadlines (a throttled or closed tab cannot stretch them); `tick()` finishes a section
 *   whose deadline has passed, and finishes the exam when the whole-exam limit runs out.
 * - Per-item time accumulates while an item is on screen (`ms`), for the Pacing Radar.
 * - Problems are never stored in the state: they regenerate from the form seed, so `inProgress` stays small.
 */
import type { AssessmentType, AttemptItem, AttemptMode, CourseScorer, ProblemObject, TimeMultiplier, Tool } from "@vdm/contracts";
import { countsOnTest, gradeItem, testCredit } from "../items/grade.ts";

export interface ExamItem {
  /** 0-based position across the whole generated form. */
  index: number;
  problem: ProblemObject;
  sectionId: string;
  /** Unit 2+ spiral-tail item (prior-unit skill). */
  spiral: boolean;
  /** Stretch-skill item on a unit check that scores core skills only: reported, never counted in `score` or `total`. */
  stretch?: boolean;
  /** Field-test item on a linear mock: served and recorded like the rest, never counted in `score` or `total`. */
  unscored?: boolean;
  /** Tools for this one question, on top of its section's (Desmos scientific on a rounded-decimal question). */
  tools?: Tool[];
}

export interface ExamSection {
  id: string;
  title: string;
  allowedTools: Tool[];
  timeLimitMs: number | null;
  lockOnAdvance: boolean;
  instructions: string;
  /** Item indices in this section, in order. */
  items: number[];
}

export interface ExamSpec {
  courseId: string;
  assessmentId: string;
  title: string;
  /** Assessment type (unit, checkin, mock-exam, …), for labels. */
  kind: AssessmentType;
  mode: AttemptMode;
  form: string;
  seed: number;
  unitId: string | null;
  items: ExamItem[];
  sections: ExamSection[];
  /** Whole-exam limit, used only when no section has its own limit. */
  totalTimeMs: number | null;
  /** Set only on the copy made by `withExtraTime()`, whose limits are already longer. */
  extraTime?: number;
  /** 0.8 for a unit gate, 0.9 for a Test-Out, null when nothing is gated. */
  passPct: number | null;
}

export type ExamPhase = "intro" | "active" | "submitted";

export interface ExamState {
  v: 1;
  /** `${assessmentId}:${mode}:${form}`: the `inProgress` key, so a reload resumes the same form. */
  key: string;
  phase: ExamPhase;
  /** Section ids in the order served so far; the last one is current. */
  served: string[];
  /** Sections the student can no longer return to. */
  locked: string[];
  cursor: number;
  answers: Record<string, string>;
  marked: number[];
  ms: Record<string, number>;
  /** When the current item came on screen (null while not active). */
  focusAt: number | null;
  startedAt: number | null;
  /** Extra time, fixed when the test starts: a later change, reload or sync never alters a test in progress. */
  timeMult?: TimeMultiplier;
  sectionDeadline: number | null;
  examDeadline: number | null;
  submittedAt: number | null;
  /** Questions in the form this snapshot belongs to. Missing on snapshots from before it was saved. */
  formSize?: number;
  /** True once the scorer has routed at least once. */
  routed: boolean;
}

export const examKey = (assessmentId: string, mode: AttemptMode, form: string) => `${assessmentId}:${mode}:${form}`;

export function initialState(spec: ExamSpec): ExamState {
  return {
    v: 1,
    key: examKey(spec.assessmentId, spec.mode, spec.form),
    phase: "intro",
    served: [],
    locked: [],
    cursor: spec.sections[0]?.items[0] ?? 0,
    answers: {},
    marked: [],
    ms: {},
    focusAt: null,
    startedAt: null,
    sectionDeadline: null,
    examDeadline: null,
    submittedAt: null,
    formSize: spec.items.length,
    routed: false
  };
}

/**
 * Accepts a stored snapshot only if it matches this spec; otherwise null. A half-finished placement from before the test
 * grew starts over, because its answers belong to other questions.
 */
export function restoreState(spec: ExamSpec, raw: unknown): ExamState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<ExamState>;
  if (s.v !== 1 || s.key !== examKey(spec.assessmentId, spec.mode, spec.form) || s.phase !== "active") return null;
  if (!Array.isArray(s.served) || s.served.some((id) => !spec.sections.some((sec) => sec.id === id))) return null;
  if (typeof s.cursor !== "number" || !spec.items[s.cursor]) return null;
  if (spec.mode === "diagnostic" && s.formSize !== spec.items.length) return null;
  return {
    ...initialState(spec),
    ...s,
    answers: { ...(s.answers ?? {}) },
    ms: { ...(s.ms ?? {}) },
    marked: [...(s.marked ?? [])],
    locked: [...(s.locked ?? [])],
    served: [...s.served]
  } as ExamState;
}

export function sectionOf(spec: ExamSpec, id: string | undefined): ExamSection | undefined {
  return spec.sections.find((s) => s.id === id);
}

export function currentSection(spec: ExamSpec, st: ExamState): ExamSection | undefined {
  return sectionOf(spec, st.served[st.served.length - 1]);
}

function locksOnLeave(sec: ExamSection): boolean {
  return sec.lockOnAdvance || sec.timeLimitMs !== null;
}

/** Closes the time slice of the item on screen. */
function closeFocus(st: ExamState, now: number): ExamState {
  if (st.focusAt === null) return st;
  const k = String(st.cursor);
  return { ...st, ms: { ...st.ms, [k]: (st.ms[k] ?? 0) + Math.max(0, now - st.focusAt) }, focusAt: now };
}

function enterSection(spec: ExamSpec, st: ExamState, sec: ExamSection, now: number): ExamState {
  return {
    ...st,
    served: [...st.served, sec.id],
    cursor: sec.items[0] ?? st.cursor,
    focusAt: now,
    sectionDeadline: sec.timeLimitMs !== null ? now + sec.timeLimitMs * (st.timeMult ?? 1) : null
  };
}

/** The same exam with every time limit lengthened, for showing the student their own times. Never pass it to `start()`. */
export function withExtraTime(spec: ExamSpec, timeMult: TimeMultiplier): ExamSpec {
  if (timeMult === 1) return spec;
  const longer = (ms: number | null) => (ms === null ? null : ms * timeMult);
  return { ...spec, extraTime: timeMult, totalTimeMs: longer(spec.totalTimeMs), sections: spec.sections.map((s) => ({ ...s, timeLimitMs: longer(s.timeLimitMs) })) };
}

/** `spec` carries the standard limits; `timeMult` is the student's approved extra time and applies to all of them. */
export function start(spec: ExamSpec, st: ExamState, now: number, timeMult: TimeMultiplier = 1): ExamState {
  if (st.phase !== "intro") return st;
  const first = spec.sections[0];
  if (!first) return st;
  const timedSections = spec.sections.some((s) => s.timeLimitMs !== null);
  const base: ExamState = { ...st, phase: "active", startedAt: now, timeMult, examDeadline: !timedSections && spec.totalTimeMs ? now + spec.totalTimeMs * timeMult : null };
  return enterSection(spec, base, first, now);
}

/** Item indices the student may open right now (current section + earlier sections that did not lock). */
export function reachableItems(spec: ExamSpec, st: ExamState): number[] {
  const out: number[] = [];
  for (const id of st.served) {
    if (st.locked.includes(id)) continue;
    out.push(...(sectionOf(spec, id)?.items ?? []));
  }
  return out;
}

export function goTo(spec: ExamSpec, st: ExamState, index: number, now: number): ExamState {
  if (st.phase !== "active" || index === st.cursor || !reachableItems(spec, st).includes(index)) return st;
  return { ...closeFocus(st, now), cursor: index, focusAt: now };
}

/** Next / previous within the current section only (crossing a section is `advanceSection`). */
export function step(spec: ExamSpec, st: ExamState, delta: 1 | -1, now: number): ExamState {
  const sec = currentSection(spec, st);
  if (!sec) return st;
  const at = sec.items.indexOf(st.cursor);
  const target = sec.items[at + delta];
  return target === undefined ? st : goTo(spec, st, target, now);
}

export function setAnswer(st: ExamState, index: number, value: string): ExamState {
  if (st.phase !== "active") return st;
  return { ...st, answers: { ...st.answers, [String(index)]: value } };
}

export function toggleMark(st: ExamState, index: number): ExamState {
  if (st.phase !== "active") return st;
  return { ...st, marked: st.marked.includes(index) ? st.marked.filter((i) => i !== index) : [...st.marked, index].sort((a, b) => a - b) };
}

export function isAutoGraded(p: ProblemObject): boolean {
  return p.itemType !== "typed_frq";
}

/** What a scorer sees for one question. */
function outcome(p: ProblemObject, ok: boolean) {
  return { skillId: p.skillId, ok, mcq: p.itemType === "choice", ...(p.band !== undefined && p.band !== null ? { band: p.band } : {}) };
}

function outcomesFor(spec: ExamSpec, st: ExamState, itemIdx: readonly number[]) {
  return itemIdx
    .map((i) => spec.items[i]!)
    .filter((it) => isAutoGraded(it.problem))
    .map((it) => outcome(it.problem, countsOnTest(it.problem, gradeItem(it.problem, st.answers[String(it.index)] ?? ""))));
}

/** The section that follows `fromId`, or null when the exam should end. */
export function nextSectionId(spec: ExamSpec, st: ExamState, fromId: string, scorer?: CourseScorer): { id: string | null; routed: boolean } {
  const from = sectionOf(spec, fromId);
  if (scorer?.routeNextSection && from) {
    const outcomes = outcomesFor(spec, st, from.items);
    const routed = scorer.routeNextSection({
      assessmentId: spec.assessmentId,
      completedSectionId: fromId,
      correct: outcomes.filter((o) => o.ok).length,
      total: outcomes.length,
      outcomes
    });
    if (routed && sectionOf(spec, routed) && !st.served.includes(routed)) return { id: routed, routed: true };
    if (st.routed) return { id: null, routed: false };
  }
  const at = spec.sections.findIndex((s) => s.id === fromId);
  const next = spec.sections.slice(at + 1).find((s) => !st.served.includes(s.id));
  return { id: next?.id ?? null, routed: false };
}

/** True when leaving the current section ends the exam (the UI labels the button "Submit"). */
export function isLastSection(spec: ExamSpec, st: ExamState, scorer?: CourseScorer): boolean {
  const cur = currentSection(spec, st);
  return !cur || nextSectionId(spec, st, cur.id, scorer).id === null;
}

/** Finishes the current section: serves the next one, or submits when none is left. */
export function advanceSection(spec: ExamSpec, st: ExamState, now: number, scorer?: CourseScorer): ExamState {
  if (st.phase !== "active") return st;
  const cur = currentSection(spec, st);
  if (!cur) return submit(st, now);
  const closed = closeFocus(st, now);
  const next = nextSectionId(spec, closed, cur.id, scorer);
  const locked = locksOnLeave(cur) || next.routed ? [...closed.locked, cur.id] : closed.locked;
  // Routing also locks earlier sections: their answers decided the route.
  const lockAll = next.routed ? closed.served.filter((id) => !locked.includes(id)) : [];
  const afterLock: ExamState = { ...closed, locked: [...locked, ...lockAll], routed: closed.routed || next.routed };
  const target = sectionOf(spec, next.id ?? undefined);
  return target ? enterSection(spec, afterLock, target, now) : submit(afterLock, now);
}

export function submit(st: ExamState, now: number): ExamState {
  if (st.phase !== "active") return st;
  const closed = closeFocus(st, now);
  return { ...closed, phase: "submitted", focusAt: null, sectionDeadline: null, examDeadline: null, submittedAt: now };
}

/** Applies deadlines. Returns the same object when nothing changed. */
export function tick(spec: ExamSpec, st: ExamState, now: number, scorer?: CourseScorer): ExamState {
  if (st.phase !== "active") return st;
  if (st.examDeadline !== null && now >= st.examDeadline) return submit(st, st.examDeadline);
  if (st.sectionDeadline !== null && now >= st.sectionDeadline) return advanceSection(spec, st, st.sectionDeadline, scorer);
  return st;
}

/** Milliseconds left on the binding clock (section first), or null when untimed. */
export function timeLeftMs(st: ExamState, now: number): number | null {
  const d = st.sectionDeadline ?? st.examDeadline;
  return d === null ? null : Math.max(0, d - now);
}

export interface SectionProgress {
  answered: number;
  unanswered: number;
  marked: number;
  total: number;
}

export function sectionProgress(spec: ExamSpec, st: ExamState, sectionId: string): SectionProgress {
  const items = sectionOf(spec, sectionId)?.items ?? [];
  const answered = items.filter((i) => (st.answers[String(i)] ?? "").trim() !== "").length;
  return { answered, unanswered: items.length - answered, marked: items.filter((i) => st.marked.includes(i)).length, total: items.length };
}

export interface ExamResult {
  /** Served items only, in form order (what `items_json` stores). */
  items: AttemptItem[];
  /** Form index of each stored item (parallel to `items`). */
  indices: number[];
  /** Auto-graded items correct / served, plus partial credit on proofs. Typed FRQs (scored later by rubric) review questions (`sp`) and stretch questions (`tr: "s"`) are excluded. */
  score: number;
  total: number;
  pct: number;
  passed: boolean | null;
  scaledScore: number | null;
  /** The course's scoring method that produced `scaledScore`, when the course numbers its methods. */
  scorerVersion?: number;
  elapsedMs: number;
  /** Full typed-FRQ text by form index (items_json caps `a` at 200 chars). */
  frq: Record<string, string>;
}

export function scoreExam(spec: ExamSpec, st: ExamState, scorer?: CourseScorer): ExamResult {
  const servedIdx = new Set(st.served.flatMap((id) => sectionOf(spec, id)?.items ?? []));
  const items: AttemptItem[] = [];
  const indices: number[] = [];
  const frq: Record<string, string> = {};
  let score = 0;
  let total = 0;
  // Review and stretch questions are saved and reported, but never decide a unit's score.
  const counts = (it: ExamItem): boolean => isAutoGraded(it.problem) && !it.unscored && !it.spiral && !it.stretch;
  for (const it of spec.items) {
    if (!servedIdx.has(it.index)) continue;
    const a = st.answers[String(it.index)] ?? "";
    const auto = isAutoGraded(it.problem);
    const g = auto && a.trim() !== "" ? gradeItem(it.problem, a) : null;
    const ok = !!g && countsOnTest(it.problem, g);
    // A proof that is partly right earns part of its question. It is still a miss for the skill.
    const partial = it.problem.proof && !ok && a.trim() !== "" ? Math.round(testCredit(it.problem, a) * 10_000) / 10_000 : 0;
    if (counts(it)) {
      total += 1;
      if (ok) score += 1;
      else score += partial;
    }
    if (!auto && a) frq[String(it.index)] = a;
    items.push({
      s: it.problem.skillId,
      sd: it.problem.seed,
      a: a.slice(0, 200),
      ok,
      tag: (g?.status === "needs_format" ? "needs_format" : (g?.misconceptionTag ?? "")).slice(0, 64),
      ms: Math.min(24 * 3_600_000, Math.round(st.ms[String(it.index)] ?? 0)),
      fl: st.marked.includes(it.index),
      err: "",
      ...(it.spiral ? { sp: true } : {}),
      ...(it.stretch ? { tr: "s" as const } : {}),
      ...(partial > 0 ? { cr: partial } : {})
    });
    indices.push(it.index);
  }
  // Three places, so that parts that make a whole (three thirds) add up to a whole.
  score = Number.isInteger(score) ? score : Math.round(score * 1000) / 1000;
  const pct = total > 0 ? score / total : 0;
  const outcomes = items.flatMap((i, k) => {
    const it = spec.items[indices[k]!]!;
    return counts(it) ? [outcome(it.problem, i.ok)] : [];
  });
  const scaled = scorer?.scaledScore?.({ assessmentId: spec.assessmentId, correct: score, total, outcomes }) ?? null;
  return {
    items,
    indices,
    score,
    total,
    pct,
    passed: spec.passPct === null ? null : total > 0 && pct >= spec.passPct,
    scaledScore: scaled,
    ...(scaled !== null && scorer?.version !== undefined ? { scorerVersion: scorer.version } : {}),
    elapsedMs: st.startedAt !== null && st.submittedAt !== null ? Math.max(0, st.submittedAt - st.startedAt) : 0,
    frq
  };
}
