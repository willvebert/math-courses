/**
 * Stuck-student tutor alert (§4C): after the Nth failed retake of the same gate (default 2), the client posts one
 * automatic Pin (`learning_events.event_type = 'Pin'`, `meta.reason = 'gate_stuck'`). No new table or endpoint.
 */
import type { AttemptSummary, LearningEvent } from "@vdm/contracts";

export interface TutorAlertInput {
  /** Standard attempts on this gate, any order. */
  attempts: readonly Pick<AttemptSummary, "mode" | "pct" | "passedGate" | "createdAt">[];
  passPct?: number;
  alertAfterFailedRetakes?: number;
}

function failedRetakes(attempts: TutorAlertInput["attempts"], passPct: number): { failedRetakes: number; latestFailed: boolean; passed: boolean } {
  const std = attempts.filter((a) => a.mode === "standard").sort((a, b) => a.createdAt - b.createdAt);
  const ok = (a: (typeof std)[number]) => a.passedGate || a.pct >= passPct;
  const failed = std.filter((a) => !ok(a)).length;
  const latest = std[std.length - 1];
  return { failedRetakes: Math.max(0, failed - 1), latestFailed: !!latest && !ok(latest), passed: std.some(ok) };
}

/** True exactly once: on the attempt that makes the failed-retake count reach the threshold. */
export function shouldAlertTutor(input: TutorAlertInput): boolean {
  const passPct = input.passPct ?? 0.8;
  const threshold = input.alertAfterFailedRetakes ?? 2;
  const s = failedRetakes(input.attempts, passPct);
  return !s.passed && s.latestFailed && s.failedRetakes === threshold;
}

export interface GateStuckPinInput {
  userId: string;
  courseId: string;
  unitId: string;
  assessmentId: string;
  missedSkills: readonly string[];
  failedRetakes: number;
  now: number;
  device?: "Desktop" | "Phone";
}

/** Deterministic event id so a resent alert is ignored by `INSERT OR IGNORE`. */
export function buildGateStuckPin(input: GateStuckPinInput): LearningEvent {
  return {
    eventId: `gate_stuck:${input.userId}:${input.courseId}:${input.assessmentId}:${input.failedRetakes}`.slice(0, 128),
    courseId: input.courseId,
    eventType: "Pin",
    device: input.device ?? "Desktop",
    subSkill: input.unitId,
    reps: 0,
    accuracy: null,
    topMisconception: "",
    reviewLink: "",
    elapsedMs: 0,
    meta: {
      reason: "gate_stuck",
      unitId: input.unitId,
      assessmentId: input.assessmentId,
      failedRetakes: input.failedRetakes,
      missedSkills: [...input.missedSkills].slice(0, 30)
    },
    createdAt: input.now
  };
}
