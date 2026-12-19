/**
 * Mandatory Targeted Recovery (§4C): a failed unit gate (< 80%) produces a checklist of unassisted reps on each
 * missed skill; finishing it unlocks the next retake on a fresh parallel form (A-2, A-3, …) with its own seed.
 */
import type { AttemptItem, RecoveryChecklist } from "@vdm/contracts";
import { hashSeed } from "../prng.ts";

/**
 * Master seed for an assessment form. Form "A" reproduces v1 exactly
 * (`hashSeed(courseId + ":" + assessmentId + ":FORM-" + form)` in core/platform-sync.js).
 */
export function formSeed(courseId: string, assessmentId: string, form: string): number {
  return hashSeed(`${courseId}:${assessmentId}:FORM-${form}`);
}

/** Retake N of form A: 1 → "A", 2 → "A-2", 3 → "A-3". */
export function retakeForm(attemptNumber: number): string {
  return attemptNumber <= 1 ? "A" : `A-${attemptNumber}`;
}

export interface BuildRecoveryInput {
  courseId: string;
  unitId: string;
  assessmentId: string;
  attemptId: string;
  items: readonly Pick<AttemptItem, "s" | "ok">[];
  /** Standard attempts already recorded on this gate, including the failed one just submitted. */
  attemptsSoFar: number;
  repsPerMissedSkill: number;
  now: number;
}

export function buildRecoveryChecklist(input: BuildRecoveryInput): RecoveryChecklist {
  const missed: string[] = [];
  for (const item of input.items) if (!item.ok && !missed.includes(item.s)) missed.push(item.s);
  const nextForm = retakeForm(input.attemptsSoFar + 1);
  return {
    courseId: input.courseId,
    unitId: input.unitId,
    assessmentId: input.assessmentId,
    sourceAttemptId: input.attemptId,
    nextForm,
    nextSeed: formSeed(input.courseId, input.assessmentId, nextForm),
    items: missed.map((skillId) => ({ skillId, requiredReps: Math.max(1, input.repsPerMissedSkill), completedReps: 0 })),
    createdAt: input.now
  };
}

/** Counts only unassisted correct reps; a miss resets that skill's progress (reps must be clean). */
export function recordRecoveryRep(checklist: RecoveryChecklist, skillId: string, unassistedCorrect: boolean): RecoveryChecklist {
  return {
    ...checklist,
    items: checklist.items.map((it) => {
      if (it.skillId !== skillId) return it;
      if (!unassistedCorrect) return { ...it, completedReps: 0 };
      return { ...it, completedReps: Math.min(it.requiredReps, it.completedReps + 1) };
    })
  };
}

export function isRecoveryComplete(checklist: RecoveryChecklist | null | undefined): boolean {
  if (!checklist) return true;
  return checklist.items.every((it) => it.completedReps >= it.requiredReps);
}
