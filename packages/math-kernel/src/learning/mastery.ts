/**
 * Two-Stage Mastery (§4D) with Productive-Struggle hint rules (§4F).
 *
 * - Stage 2 "Proficient Today": 5 consecutive unassisted correct reps, or >= 85% over the last 10 unassisted reps.
 * - Stage 3 "Verified Mastered": one unassisted correct cold retrieval >= 24h after `proficientAt`
 *   (Daily Warm-Up, Blind Mixed Review, spiral re-check, Drill, or Unit Quiz — never same-sitting practice).
 * - Assisted reps (Hint 2 or Full Solution viewed) never extend a streak and never verify.
 * - `invalid` / `needs_format` results change nothing.
 */
import { SkillProgressSchema, type GradeStatus, type MasteryStage, type SkillProgress } from "@vdm/contracts";
import { Fsrs, newFsrsState, scheduleFsrs, type FsrsRating } from "./fsrs.ts";

export const PROFICIENT_STREAK = 5;
export const PROFICIENT_WINDOW = 10;
export const PROFICIENT_WINDOW_PCT = 0.85;
export const VERIFY_DELAY_MS = 24 * 60 * 60 * 1000;

/** Where a rep happened. Only cold contexts can verify (Stage 3) or record a spiral lapse. */
export type RepContext = "practice" | "lesson_check" | "warmup" | "mixed_review" | "spiral" | "drill" | "quiz" | "cold_check" | "recovery";
const COLD_CONTEXTS: ReadonlySet<RepContext> = new Set(["warmup", "mixed_review", "spiral", "drill", "quiz", "cold_check"]);

export function isColdContext(ctx: RepContext): boolean {
  return COLD_CONTEXTS.has(ctx);
}

export interface RepInput {
  status: GradeStatus;
  /** Hint 2 or Full Solution was viewed before answering. */
  assisted: boolean;
  context: RepContext;
  now: number;
  misconceptionTag?: string | null;
}

export interface RepOutcome {
  progress: SkillProgress;
  changed: boolean;
  becameProficient: boolean;
  becameVerified: boolean;
  /** A verified (or Test-Out proficient) skill missed a cold re-check: dropped to Stage 1 and queued for review. */
  lapsed: boolean;
  rating: FsrsRating | null;
}

export interface MasteryOptions {
  fsrs?: Fsrs;
  /** Unassisted correct reps needed to clear `needsReview` (unitGating.recoveryRepsPerMissedSkill). */
  reviewRepsToClear?: number;
}

export function newSkillProgress(): SkillProgress {
  return SkillProgressSchema.parse({ fsrs: newFsrsState() });
}

function windowPct(recent: readonly boolean[]): number {
  if (recent.length < PROFICIENT_WINDOW) return 0;
  return recent.filter(Boolean).length / recent.length;
}

export function recordRep(prev: SkillProgress, rep: RepInput, options: MasteryOptions = {}): RepOutcome {
  const noChange: RepOutcome = { progress: prev, changed: false, becameProficient: false, becameVerified: false, lapsed: false, rating: null };
  if (rep.status === "invalid" || rep.status === "needs_format") return noChange;

  const correct = rep.status === "correct";
  const unassisted = !rep.assisted;
  const cold = isColdContext(rep.context);
  const p: SkillProgress = {
    ...prev,
    fsrs: { ...prev.fsrs },
    recent: [...prev.recent],
    misconceptions: { ...prev.misconceptions }
  };

  p.reps += 1;
  if (correct) p.correct += 1;
  p.lastSeen = rep.now;
  if (!correct && rep.misconceptionTag) p.misconceptions[rep.misconceptionTag] = (p.misconceptions[rep.misconceptionTag] ?? 0) + 1;

  if (unassisted) {
    p.streak = correct ? p.streak + 1 : 0;
    p.bestStreak = Math.max(p.bestStreak, p.streak);
    p.recent.push(correct);
    if (p.recent.length > PROFICIENT_WINDOW) p.recent.splice(0, p.recent.length - PROFICIENT_WINDOW);
  } else if (!correct) {
    p.streak = 0;
  }

  const rating: FsrsRating = !correct ? 1 : unassisted ? 3 : 2;
  p.fsrs = scheduleFsrs(prev.fsrs, rating, rep.now, options.fsrs);

  let becameProficient = false;
  let becameVerified = false;
  let lapsed = false;
  if (p.stage === 0) p.stage = 1;

  if (unassisted && !correct && cold && (prev.stage === 3 || prev.pendingColdChecks > 0)) {
    // Post-unlock spiral re-check / Test-Out cold check miss: lapse to Stage 1 and review. Never relocks a unit.
    p.stage = 1;
    p.proficientAt = null;
    p.verifiedAt = null;
    p.pendingColdChecks = 0;
    p.needsReview = true;
    p.streak = 0;
    lapsed = true;
  } else if (unassisted && correct) {
    if (p.stage === 2 && cold && p.proficientAt !== null && rep.now - p.proficientAt >= VERIFY_DELAY_MS) {
      p.stage = 3;
      p.verifiedAt = rep.now;
      p.pendingColdChecks = 0;
      becameVerified = true;
    } else if (p.stage < 2 && (p.streak >= PROFICIENT_STREAK || windowPct(p.recent) >= PROFICIENT_WINDOW_PCT)) {
      p.stage = 2;
      p.proficientAt = rep.now;
      becameProficient = true;
    }
    if (p.needsReview && p.streak >= (options.reviewRepsToClear ?? 2)) p.needsReview = false;
  }

  return { progress: p, changed: true, becameProficient, becameVerified, lapsed, rating };
}

export function stageLabel(stage: MasteryStage): string {
  return ["Unstarted", "Learning", "Proficient Today", "Verified Mastered"][stage] as string;
}
