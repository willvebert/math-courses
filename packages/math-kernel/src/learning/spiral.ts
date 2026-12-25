/**
 * FSRS-driven spiral selection: Daily Warm-Up, Blind Mixed Review, Unit 2+ Spiral Tails, Test-Out cold checks and
 * post-unlock spiral re-checks. Pure and deterministic (seeds follow the v1 formats).
 */
import type { SkillProgress } from "@vdm/contracts";
import { hashSeed } from "../prng.ts";
import { currentRetrievability, scheduleFsrs } from "./fsrs.ts";
import { VERIFY_DELAY_MS, newSkillProgress, recordRep, type MasteryOptions, type RepOutcome } from "./mastery.ts";
import { formSeed } from "./recovery.ts";

export interface SkillCandidate {
  skillId: string;
  unitId: string;
}

export type QueueReason = "cold_check" | "review" | "due" | "spiral";

export interface DueSkill extends SkillCandidate {
  reason: QueueReason;
  priority: number;
}

export interface SelectOptions {
  now: number;
  limit?: number;
  excludeSkillIds?: readonly string[];
  excludeUnit?: string | null;
  /** Include skills that are not due yet (lowest priority) to fill the set. */
  fillWithNotDue?: boolean;
}

function misconceptionWeight(p: SkillProgress): number {
  const total = Object.values(p.misconceptions).reduce((s, n) => s + n, 0);
  return 1 + Math.min(total, 6) * 0.25;
}

function classify(p: SkillProgress, now: number): { reason: QueueReason; priority: number } | null {
  // Before the "never practiced" rule: a Test-Out can credit a skill the student never practiced here. It waits until a
  // right answer can verify the skill.
  if (p.pendingColdChecks > 0 && (p.proficientAt === null || now - p.proficientAt >= VERIFY_DELAY_MS)) return { reason: "cold_check", priority: 300 };
  if (p.reps === 0) return null;
  if (p.needsReview) return { reason: "review", priority: 200 + misconceptionWeight(p) };
  const r = currentRetrievability(p.fsrs, now);
  const due = p.fsrs.dueAt !== null && now >= p.fsrs.dueAt;
  if (due) return { reason: "due", priority: 100 + (1 - r) * 10 * misconceptionWeight(p) };
  return { reason: "spiral", priority: (1 - r) * misconceptionWeight(p) };
}

/**
 * Ranks practiced skills from unlocked units (caller filters candidates): cold checks, then review, then due by
 * FSRS retrievability, spreading picks across units (round-robin) and breaking ties by skill id.
 */
export function selectDueSkills(
  skills: Readonly<Record<string, SkillProgress>>,
  candidates: readonly SkillCandidate[],
  options: SelectOptions
): DueSkill[] {
  const limit = Math.max(1, options.limit ?? 5);
  const exclude = new Set(options.excludeSkillIds ?? []);
  const ranked: DueSkill[] = [];
  for (const c of candidates) {
    if (exclude.has(c.skillId) || (options.excludeUnit && c.unitId === options.excludeUnit)) continue;
    const p = skills[c.skillId];
    if (!p) continue;
    const cls = classify(p, options.now);
    if (!cls) continue;
    if (cls.reason === "spiral" && !options.fillWithNotDue) continue;
    ranked.push({ ...c, ...cls });
  }
  ranked.sort((a, b) => b.priority - a.priority || (a.skillId < b.skillId ? -1 : a.skillId > b.skillId ? 1 : 0));

  // Unit diversity: take the best remaining skill from each unit in turn, preserving priority order within tiers.
  const picked: DueSkill[] = [];
  const usedUnits = new Set<string>();
  for (const pass of [0, 1]) {
    for (const s of ranked) {
      if (picked.length >= limit) break;
      if (picked.some((p) => p.skillId === s.skillId)) continue;
      if (pass === 0 && usedUnits.has(s.unitId)) continue;
      picked.push(s);
      usedUnits.add(s.unitId);
    }
  }
  return picked.sort((a, b) => b.priority - a.priority || (a.skillId < b.skillId ? -1 : 1));
}

export interface QueueItem {
  skillId: string;
  unitId: string;
  seed: number;
  reason: QueueReason;
}

export interface WarmUpInput {
  courseId: string;
  /** `YYYY-MM-DD` in the student's local day. */
  dayKey: string;
  skills: Readonly<Record<string, SkillProgress>>;
  candidates: readonly SkillCandidate[];
  count?: number;
  now: number;
}

/** Daily Warm-Up (blind, interleaved): Test-Out cold checks first, then review, then due, then spiral fill. */
export function buildWarmUpQueue(input: WarmUpInput): QueueItem[] {
  const picks = selectDueSkills(input.skills, input.candidates, { now: input.now, limit: input.count ?? 5, fillWithNotDue: true });
  return picks.map((p, i) => ({
    skillId: p.skillId,
    unitId: p.unitId,
    reason: p.reason,
    seed: hashSeed(`${input.courseId}:warmup:${input.dayKey}:${i}:${p.skillId}`)
  }));
}

export interface SpiralTailInput {
  courseId: string;
  assessmentId: string;
  form: string;
  /** Skills from units before this one that the student can access. */
  priorCandidates: readonly SkillCandidate[];
  skills?: Readonly<Record<string, SkillProgress>>;
  count?: number;
  now: number;
}

/** Unit 2+ assessment Spiral Tail: `count` prior-unit items seeded `hashSeed(masterSeed + ":spiral:" + j)`. */
export function buildUnitSpiralTail(input: SpiralTailInput): QueueItem[] {
  const count = input.count ?? 3;
  if (count <= 0 || input.priorCandidates.length === 0) return [];
  const master = formSeed(input.courseId, input.assessmentId, input.form);
  const skills = input.skills ?? {};
  const ranked = [...input.priorCandidates]
    .map((c) => {
      const p = skills[c.skillId];
      const cls = p ? classify(p, input.now) : null;
      return { ...c, priority: cls?.priority ?? 0, rank: hashSeed(`${master}:pool:${c.skillId}`) };
    })
    .sort((a, b) => b.priority - a.priority || a.rank - b.rank);
  const picked: typeof ranked = [];
  const usedUnits = new Set<string>();
  for (const pass of [0, 1]) {
    for (const c of ranked) {
      if (picked.length >= count) break;
      if (picked.includes(c)) continue;
      if (pass === 0 && usedUnits.has(c.unitId)) continue;
      picked.push(c);
      usedUnits.add(c.unitId);
    }
  }
  return picked.map((c, j) => ({ skillId: c.skillId, unitId: c.unitId, reason: "spiral" as const, seed: hashSeed(`${master}:spiral:${j}`) }));
}

/**
 * Passed Test-Out (§4B): skills become Stage 2 Proficient (never Stage 3) with `sessions` pending cold checks.
 * Verified skills stay verified.
 */
export function scheduleTestOutColdChecks(
  skills: Readonly<Record<string, SkillProgress>>,
  skillIds: readonly string[],
  now: number,
  sessions = 3
): Record<string, SkillProgress> {
  const out: Record<string, SkillProgress> = { ...skills };
  for (const id of skillIds) {
    const prev = out[id] ?? newSkillProgress();
    if (prev.stage === 3) continue;
    out[id] = {
      ...prev,
      stage: 2,
      proficientAt: now,
      pendingColdChecks: Math.max(1, sessions),
      needsReview: false,
      lastSeen: prev.lastSeen ?? now,
      fsrs: { ...prev.fsrs, dueAt: now + 86_400_000 }
    };
  }
  return out;
}

/**
 * Provisional placement credit (`seedsMastery: "provisional"`): each right answer is one correct in a row, and the skill
 * is Learning (never Stage 2 or 3) with low stability, due for review the next day. A skill with any miss gets nothing,
 * and Proficient or Verified skills are left alone.
 */
export function applyPlacementCredit(
  skills: Readonly<Record<string, SkillProgress>>,
  answers: ReadonlyArray<{ skillId: string; ok: boolean }>,
  now: number,
  options: MasteryOptions = {}
): Record<string, SkillProgress> {
  const out: Record<string, SkillProgress> = { ...skills };
  const missed = new Set(answers.filter((a) => !a.ok).map((a) => a.skillId));
  const right = new Map<string, number>();
  for (const a of answers) if (!missed.has(a.skillId)) right.set(a.skillId, (right.get(a.skillId) ?? 0) + 1);
  for (const [id, n] of right) {
    const prev = out[id] ?? newSkillProgress();
    if (prev.stage >= 2) continue;
    let p = prev;
    for (let i = 0; i < n; i++) p = recordRep(p, { status: "correct", assisted: false, context: "practice", now }, options).progress;
    // One "Hard" review, however many questions the test asked: a test answer is weaker evidence than practice.
    const fsrs = scheduleFsrs(prev.fsrs, 2, now, options.fsrs);
    out[id] = { ...p, stage: 1, proficientAt: null, fsrs: { ...fsrs, dueAt: now + 86_400_000 } };
  }
  return out;
}

export interface SpiralRecheckOutcome extends RepOutcome {
  /** Always false: spiral re-checks never relock a unit. */
  relock: false;
}

/** A post-unlock spiral re-check. A missed unassisted re-check of a Verified skill lapses it to Stage 1 + review. */
export function recordSpiralRecheck(
  progress: SkillProgress,
  input: { correct: boolean; assisted: boolean; now: number; misconceptionTag?: string | null },
  options?: MasteryOptions
): SpiralRecheckOutcome {
  const out = recordRep(
    progress,
    { status: input.correct ? "correct" : "incorrect", assisted: input.assisted, context: "spiral", now: input.now, misconceptionTag: input.misconceptionTag ?? null },
    options
  );
  return { ...out, relock: false };
}
