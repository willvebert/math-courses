/**
 * Item selection for Practice (interleaved blind spiral checks) and Drill (70/30 FSRS-due vs current unit), plus
 * consecutive-prompt deduplication. Deterministic for a given session nonce (no Math.random).
 */
import type { CourseEngine, GenerateOptions, ProblemObject, SpiralConfig, SyncStateV2 } from "@vdm/contracts";
import { hashSeed, selectDueSkills, type SkillCandidate } from "@vdm/math-kernel";

export const DEDUP_WINDOW = 8;
export const DEDUP_TRIES = 10;

export const promptSig = (p: Pick<ProblemObject, "promptText" | "promptLatex">) => `${p.promptText}||${p.promptLatex ?? ""}`;

/**
 * Generates a problem whose prompt was not among the last `DEDUP_WINDOW` prompts (bounded retries with derived
 * seeds; falls back to the least recently seen candidate). Returns the problem and the updated recent list.
 */
export function generateDistinct(
  engine: CourseEngine,
  skillId: string,
  baseSeed: string,
  options: GenerateOptions,
  recent: readonly string[]
): { problem: ProblemObject; recent: string[] } {
  let chosen: ProblemObject | null = null;
  let fallback: { problem: ProblemObject; age: number } | null = null;
  for (let attempt = 0; attempt < DEDUP_TRIES; attempt++) {
    const seed = hashSeed(attempt === 0 ? baseSeed : `${baseSeed}:dedup:${attempt}`);
    const candidate = engine.generate(skillId, seed, options);
    const at = recent.lastIndexOf(promptSig(candidate));
    if (at < 0) {
      chosen = candidate;
      break;
    }
    // Small pools: remember the least recently seen candidate so the fallback never repeats the last prompt
    // when any alternative was generated.
    if (!fallback || at < fallback.age) fallback = { problem: candidate, age: at };
  }
  const problem = (chosen ?? fallback?.problem) as ProblemObject;
  return { problem, recent: [...recent, promptSig(problem)].slice(-DEDUP_WINDOW) };
}

export interface QueuePick {
  skillId: string;
  /** A blind spiral check from another unit (badge stays "Mixed Review" until answered). */
  isSpiral: boolean;
}

/**
 * Practice: every `practiceInterleaveEvery`-th rep becomes a blind spiral check on a due prior skill, when at least
 * two such skills exist (v1 rule). Picks rotate through the due list so one skill does not repeat.
 */
export function practicePick(input: {
  skillId: string;
  unitId: string;
  repsDone: number;
  state: SyncStateV2;
  candidates: readonly SkillCandidate[];
  spiral: SpiralConfig;
  now: number;
}): QueuePick {
  const every = input.spiral.practiceInterleaveEvery;
  if (input.spiral.enabled && every > 0 && input.repsDone > 0 && input.repsDone % every === 0) {
    const due = selectDueSkills(input.state.skills, input.candidates, {
      now: input.now,
      limit: 3,
      excludeSkillIds: [input.skillId],
      excludeUnit: input.unitId
    });
    if (due.length >= 2) return { skillId: due[(input.repsDone / every - 1) % due.length]!.skillId, isSpiral: true };
  }
  return { skillId: input.skillId, isSpiral: false };
}

export type DrillScope = "unit" | "spiral";

/**
 * Drill: in each block of 10 reps, `round(drillSpiralRatio * 10)` slots go to FSRS-due skills from other unlocked
 * units and the rest to the current unit (falling back to all unlocked skills). Sprints use one scope only.
 */
export function drillPick(input: {
  n: number;
  scope: DrillScope;
  sprint: boolean;
  currentUnit: string;
  state: SyncStateV2;
  candidates: readonly SkillCandidate[];
  spiral: SpiralConfig;
  now: number;
}): QueuePick | null {
  const due = selectDueSkills(input.state.skills, input.candidates, { now: input.now, limit: 12, excludeUnit: input.currentUnit });
  const useSpiral = input.sprint ? input.scope === "spiral" && due.length > 0 : input.spiral.enabled && due.length > 0;
  if (useSpiral) {
    const slot = input.n % 10;
    const takeSpiral = input.sprint || slot < Math.round(input.spiral.drillSpiralRatio * 10);
    if (takeSpiral) return { skillId: due[input.n % due.length]!.skillId, isSpiral: true };
  }
  const unit = input.candidates.filter((c) => c.unitId === input.currentUnit);
  const pool = unit.length > 0 ? unit : input.candidates;
  if (pool.length === 0) return null;
  return { skillId: pool[input.n % pool.length]!.skillId, isSpiral: false };
}
