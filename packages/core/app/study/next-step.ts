/**
 * What a skill still needs and where to go after it. Read-only: the mastery rules live in the kernel (`mastery.ts`);
 * this only puts them into words.
 */
import type { CourseConfig, SkillProgress, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { isRecoveryComplete, PROFICIENT_STREAK, PROFICIENT_WINDOW, PROFICIENT_WINDOW_PCT, retakeForm, VERIFY_DELAY_MS } from "@vdm/math-kernel";
import { routePath } from "../router.ts";
import { lockedSkills } from "../../learn/skill-lock.ts";

export function examHref(courseId: string, assessmentId: string, query: Record<string, string> = {}): string {
  const q = new URLSearchParams(query).toString();
  return routePath({ name: "exam", courseId, assessmentId }) + (q ? `?${q}` : "");
}

/** The unit's check, on the form the student is due next. */
export function gateHref(courseId: string, gateId: string, access: UnitAccess | undefined, state: SyncStateV2, unitId: string): string {
  return examHref(courseId, gateId, { form: state.recovery[unitId]?.nextForm ?? retakeForm((access?.gate.attempts ?? 0) + 1) });
}

/** Correct answers in a row, on the student's own, that would reach "Proficient Today" from here (streak or 85% of the last 10). */
export function correctToProficient(p: Pick<SkillProgress, "streak" | "recent"> | undefined): number {
  const recent = [...(p?.recent ?? [])];
  for (let n = 1; n < PROFICIENT_STREAK; n++) {
    recent.push(true);
    const last = recent.slice(-PROFICIENT_WINDOW);
    if ((p?.streak ?? 0) + n >= PROFICIENT_STREAK) return n;
    if (last.length >= PROFICIENT_WINDOW && last.filter(Boolean).length / last.length >= PROFICIENT_WINDOW_PCT) return n;
  }
  return PROFICIENT_STREAK;
}

const LATER = "in a Warm-Up, a Mixed Review question, Drills or a Unit Check";

export function progressText(p: SkillProgress | undefined, now: number): string {
  if (p?.stage === 3) return "Verified Mastered. This skill is finished. It will still come up in review.";
  if (p?.stage === 2) {
    return p.proficientAt !== null && now - p.proficientAt >= VERIFY_DELAY_MS
      ? `Proficient. Ready to verify: one correct answer without help ${LATER} makes it Verified Mastered.`
      : `Proficient Today. One correct answer without help ${LATER}, at least 24 hours from now, makes it Verified Mastered.`;
  }
  const left = correctToProficient(p);
  const streak = p?.streak ?? 0;
  const review = p?.needsReview ? "Back for review. " : "";
  return streak > 0
    ? `${review}${streak} correct in a row. ${left} more to be Proficient Today.`
    : `${review}Get ${left} correct in a row to be Proficient Today.`;
}

export type NextStep =
  | { kind: "recovery"; unitId: string }
  | { kind: "skill"; skillId: string; unitId: string; title: string; lessonDone: boolean }
  | { kind: "check"; unitId: string; href: string; retake: boolean };

/**
 * Recovery owed, then the next unfinished skill in this unit, then its Unit Check, then the same for the other open
 * units (later ones first). Null when everything open is done.
 */
export function nextStep(config: CourseConfig, access: readonly UnitAccess[], state: SyncStateV2, skillId: string): NextStep | null {
  const byUnit = new Map(access.map((a) => [a.unitId, a]));
  const at = Math.max(0, config.units.findIndex((u) => u.skills.some((s) => s.id === skillId)));
  const units = [...config.units.slice(at), ...config.units.slice(0, at)].filter((u) => byUnit.get(u.id)?.unlocked);
  const owed = units.find((u) => byUnit.get(u.id)!.gate.recoveryRequired && !isRecoveryComplete(state.recovery[u.id]));
  if (owed) return { kind: "recovery", unitId: owed.id };
  const held = lockedSkills(config, access);
  const assessments = new Set(config.assessments.map((a) => a.id));
  for (const u of units) {
    const i = u.skills.findIndex((s) => s.id === skillId);
    const s = [...u.skills.slice(i + 1), ...u.skills.slice(0, i + 1)].find((x) => !held.has(x.id) && (state.skills[x.id]?.stage ?? 0) < 2);
    if (s) return { kind: "skill", skillId: s.id, unitId: u.id, title: s.title, lessonDone: !!state.skills[s.id]?.lessonDone };
    const a = byUnit.get(u.id)!;
    const gateId = u.gateAssessmentId ?? u.id;
    if (assessments.has(gateId) && a.gate.retakeAvailable && !a.testOut.passed) {
      return { kind: "check", unitId: u.id, href: gateHref(config.id, gateId, a, state, u.id), retake: a.gate.attempts > 0 };
    }
  }
  return null;
}
