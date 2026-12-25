/**
 * Phase D: skill-frontier diagnostic (`06` §5). Finds, for each skill, `known`, `ready` or `unknown` in about 30 items.
 * Evidence is two items per probed skill; prerequisites and dependents are inferred over the skill graph.
 * The diagnostic is not a mock and produces no scale score.
 */
import { ACT_SKILLS } from "./curriculum.ts";

export const DIAG_MAX_ITEMS = 30;
export const ITEMS_PER_SKILL = 2;
/** Asked at the end of the static form so geometry has 6 questions: enough to open Unit 6 on. */
export const EXTRA_GEOMETRY = ["U5.S2", "U5.S5"] as const;
export const ANCHORS = ["U1.S1", "U2.S1", "U5.S1", "U7.S1"] as const;

export type Verdict = "known" | "ready" | "unknown";
type Mark = "known" | "unknown" | undefined;

const ORDER = ACT_SKILLS.map((s) => s.id);
const ROW = new Map(ACT_SKILLS.map((s) => [s.id, s]));
const PARENTS = new Map(ACT_SKILLS.map((s) => [s.id, [...s.prereq]]));
const CHILDREN = new Map<string, string[]>(ACT_SKILLS.map((s) => [s.id, []]));
for (const s of ACT_SKILLS) for (const p of s.prereq) (CHILDREN.get(p) as string[]).push(s.id);

function closure(start: string, edges: Map<string, string[]>): string[] {
  const seen = new Set<string>();
  const stack = [...(edges.get(start) ?? [])];
  while (stack.length) {
    const id = stack.pop() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(edges.get(id) ?? []));
  }
  return [...seen];
}
const ANCESTORS = new Map(ORDER.map((id) => [id, closure(id, PARENTS)]));
const DESCENDANTS = new Map(ORDER.map((id) => [id, closure(id, CHILDREN)]));

export interface DiagState {
  /** Direct evidence per skill: correct answers out of items asked. */
  asked: Record<string, number>;
  correct: Record<string, number>;
  /** Final mark per skill (direct or inferred). */
  mark: Record<string, Mark>;
  /** Skills decided directly (not inferred). */
  direct: Record<string, true>;
  items: number;
  seconds: number[];
}

export function startDiagnostic(): DiagState {
  return { asked: {}, correct: {}, mark: {}, direct: {}, items: 0, seconds: [] };
}

const isCore = (id: string): boolean => ROW.get(id)?.tier === "Core";

/**
 * How much a probe on this skill would settle: undecided prerequisites (settled if it is known) plus undecided dependents
 * (settled if it is missed), each weighted by how likely that outcome is given the answers so far. A student who has been
 * getting things right is probed deeper in the graph; one who has been missing is probed nearer the roots.
 */
function uncertainty(id: string, st: DiagState): number {
  let anc = 0;
  let desc = 0;
  for (const a of ANCESTORS.get(id) as string[]) if (!st.mark[a]) anc++;
  for (const d of DESCENDANTS.get(id) as string[]) if (!st.mark[d]) desc++;
  const decided = Object.keys(st.direct).length;
  const right = Object.keys(st.direct).filter((k) => st.mark[k] === "known").length;
  const strength = (right + 1) / (decided + 2);
  return strength * anc + (1 - strength) * desc + 0.001 * (anc + desc);
}

/** Next skill to probe, or null when the diagnostic is finished. */
export function nextProbe(st: DiagState): { skillId: string } | null {
  if (st.items >= DIAG_MAX_ITEMS) return null;
  // Finish the skill in progress.
  for (const id of ORDER) if ((st.asked[id] ?? 0) > 0 && (st.asked[id] as number) < ITEMS_PER_SKILL && !st.mark[id]) return { skillId: id };
  // Not enough budget left for a full skill: stop rather than leave a half-measured skill.
  if (DIAG_MAX_ITEMS - st.items < ITEMS_PER_SKILL) return null;
  for (const a of ANCHORS) if (!st.mark[a] && !(st.asked[a] ?? 0)) return { skillId: a };
  const undecided = ORDER.filter((id) => isCore(id) && !st.mark[id]);
  if (undecided.length === 0) return null;
  let best = undecided[0] as string;
  let bestScore = -1;
  for (const id of undecided) {
    const u = uncertainty(id, st);
    if (u > bestScore) { best = id; bestScore = u; }
  }
  return { skillId: best };
}

/** Record one item result. Mutates and returns `st`. Two correct answers mark a skill known; anything less marks it unknown. */
export function recordResult(st: DiagState, skillId: string, correct: boolean, seconds?: number): DiagState {
  st.items++;
  st.asked[skillId] = (st.asked[skillId] ?? 0) + 1;
  if (correct) st.correct[skillId] = (st.correct[skillId] ?? 0) + 1;
  if (seconds !== undefined) st.seconds.push(seconds);
  const askedN = st.asked[skillId] as number;
  const rightN = st.correct[skillId] ?? 0;
  // A miss settles the skill at once ("missed: unknown"); a skill is known only after both items are right.
  if (askedN - rightN > 0 || askedN >= ITEMS_PER_SKILL) {
    const known = rightN >= ITEMS_PER_SKILL;
    st.mark[skillId] = known ? "known" : "unknown";
    st.direct[skillId] = true;
    if (known) for (const a of ANCESTORS.get(skillId) as string[]) { if (!st.direct[a]) st.mark[a] = "known"; }
    else for (const d of DESCENDANTS.get(skillId) as string[]) { if (!st.direct[d]) st.mark[d] = "unknown"; }
  }
  return st;
}

export interface DiagResult {
  verdicts: Record<string, Verdict>;
  known: string[];
  /** Ready to learn: not known, every prerequisite known. */
  frontier: string[];
  path: "Rescue" | "Build" | "Sharpen";
  startRaw: [number, number];
  /** Median seconds per item (pace baseline), null with no timing data. */
  medianSeconds: number | null;
  items: number;
}

/** Final classification. A skill that was never decided counts as known only through inference, otherwise unknown or ready. */
export function summarize(st: DiagState, targetScale = 0): DiagResult {
  const verdicts: Record<string, Verdict> = {};
  for (const id of ORDER) {
    const m = st.mark[id];
    if (m === "known") { verdicts[id] = "known"; continue; }
    const ready = (PARENTS.get(id) as string[]).every((p) => st.mark[p] === "known");
    verdicts[id] = ready ? "ready" : "unknown";
  }
  const known = ORDER.filter((id) => verdicts[id] === "known");
  const frontier = ORDER.filter((id) => verdicts[id] === "ready");
  const knownPerForm = known.reduce((n, id) => n + (ROW.get(id)?.perForm ?? 0), 0);
  const raw = 0.85 * knownPerForm + 0.25 * Math.max(0, 41 - knownPerForm);
  const startRaw: [number, number] = [Math.max(0, Math.round(raw - 3)), Math.min(41, Math.round(raw + 3))];
  const foundationUnknown = ACT_SKILLS.filter((s) => s.foundation && verdicts[s.id] !== "known").length;
  const path = raw < 15 || foundationUnknown >= 6 ? "Rescue" : raw >= 29 && targetScale >= 33 ? "Sharpen" : "Build";
  const s = [...st.seconds].sort((a, b) => a - b);
  const medianSeconds = s.length ? (s.length % 2 ? (s[s.length >> 1] as number) : ((s[(s.length >> 1) - 1] as number) + (s[s.length >> 1] as number)) / 2) : null;
  return { verdicts, known, frontier, path, startRaw, medianSeconds, items: st.items };
}

/** Drive the diagnostic with an answer oracle (used by tests and by the static fallback form). */
export function runDiagnostic(answer: (skillId: string, n: number) => boolean, targetScale = 0): DiagResult & { asked: string[] } {
  const st = startDiagnostic();
  const asked: string[] = [];
  for (let guard = 0; guard < 100; guard++) {
    const probe = nextProbe(st);
    if (!probe) break;
    const n = st.asked[probe.skillId] ?? 0;
    asked.push(probe.skillId);
    recordResult(st, probe.skillId, answer(probe.skillId, n));
  }
  return { ...summarize(st, targetScale), asked };
}

/**
 * Static order for surfaces that cannot branch (the `generateAssessment` form): the four anchors twice,
 * then the skills a student who gets every anchor wrong would see next, by uncertainty, then `EXTRA_GEOMETRY`: 32 in all.
 */
export function staticProbeOrder(): string[] {
  const st = startDiagnostic();
  const out: string[] = [];
  while (out.length < DIAG_MAX_ITEMS) {
    const probe = nextProbe(st);
    if (!probe) break;
    for (let i = 0; i < ITEMS_PER_SKILL && out.length < DIAG_MAX_ITEMS; i++) out.push(probe.skillId);
    // Assume a skill is settled once shown, so the next probe moves on to a new skill.
    st.items += ITEMS_PER_SKILL;
    st.asked[probe.skillId] = ITEMS_PER_SKILL;
    st.mark[probe.skillId] = "unknown";
    st.direct[probe.skillId] = true;
  }
  return [...out, ...EXTRA_GEOMETRY];
}
