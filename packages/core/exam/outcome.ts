/**
 * What a submitted exam changes, and the saved record that powers Post-Test Review.
 *
 * - The attempt goes to `POST /api/learning/attempts` (via the sync outbox) as one compact row.
 * - A full local record (`state.tests[attemptId]`, synced inside the state blob) keeps the form seed, the
 *   served item indices, the exact questions and typed-FRQ text, so review shows what the student saw on any device.
 * - Standard attempts record cold reps ("quiz"; spiral-tail items as "spiral", which can lapse a Verified skill but
 *   never relocks a unit). A failed unit gate creates the Recovery Checklist; a pass clears it.
 * - A passed Test-Out marks the unit's skills Stage 2 Proficient with follow-up cold checks (never Stage 3).
 * - The Placement Diagnostic saves which units it opened (the course's placement rule; without one, a unit's own
 *   share correct at `diagnosticUnlockPct` opens what follows it) and, when
 *   `seedsMastery`, credits skills: "provisional" gives a head start toward Proficient on skills with no miss; `true`
 *   marks skills answered correctly as Proficient with cold checks.
 */
import type { ConceptDelta, CourseModule, LearningEventInput, SyncStateV2 } from "@vdm/contracts";
import { applyPlacementCredit, buildRecoveryChecklist, placementOpens, scheduleTestOutColdChecks } from "@vdm/math-kernel";
import { applyRep, fsrsFor } from "../learn/progress.ts";
import type { ExamResult, ExamSpec } from "./machine.ts";
import { keepNewest, type TestRecord } from "./records.ts";

export interface AppliedExam {
  state: SyncStateV2;
  record: TestRecord;
  conceptDeltas: ConceptDelta[];
  event: Omit<LearningEventInput, "courseId">;
  /** Unit whose Recovery Checklist was created (failed gate), if any. */
  recoveryUnit: string | null;
}

export function applyExamResult(input: {
  module: CourseModule;
  spec: ExamSpec;
  result: ExamResult;
  served: readonly string[];
  attemptId: string;
  /** Standard attempts on this assessment before this one. */
  priorStandardAttempts: number;
  /** The student's extra time on this test. */
  timeMult?: number | undefined;
  now: number;
}): (state: SyncStateV2) => AppliedExam {
  return (state0) => {
    const { module, spec, result, now } = input;
    const config = module.config;
    let state = state0;
    const conceptDeltas: ConceptDelta[] = [];
    let recoveryUnit: string | null = null;

    if (spec.mode === "standard") {
      result.items.forEach((it, k) => {
        const exam = spec.items[result.indices[k]!]!;
        if (exam.problem.itemType === "typed_frq" || it.a.trim() === "") {
          if (it.a.trim() === "" && exam.problem.itemType !== "typed_frq") {
            // A blank answer is a miss for the skill too (not a format issue).
            const r = applyRep(state, config, { skillId: it.s, status: "incorrect", assisted: false, context: exam.spiral ? "spiral" : "quiz", now });
            state = r.state;
            if (r.conceptDelta) conceptDeltas.push(r.conceptDelta);
          }
          return;
        }
        const r = applyRep(state, config, {
          skillId: it.s,
          status: it.ok ? "correct" : "incorrect",
          assisted: false,
          context: exam.spiral ? "spiral" : "quiz",
          now,
          misconceptionTag: it.tag && it.tag !== "needs_format" ? it.tag : null,
          proof: !!exam.problem.proof
        });
        state = r.state;
        if (r.conceptDelta) conceptDeltas.push(r.conceptDelta);
      });
      if (spec.passPct !== null && spec.unitId) {
        if (result.passed) {
          const { [spec.unitId]: _done, ...rest } = state.recovery;
          state = { ...state, recovery: rest };
        } else {
          state = {
            ...state,
            recovery: {
              ...state.recovery,
              [spec.unitId]: buildRecoveryChecklist({
                courseId: config.id,
                unitId: spec.unitId,
                assessmentId: spec.assessmentId,
                attemptId: input.attemptId,
                items: result.items,
                attemptsSoFar: input.priorStandardAttempts + 1,
                repsPerMissedSkill: config.unitGating.recoveryRepsPerMissedSkill,
                now
              })
            }
          };
          recoveryUnit = spec.unitId;
        }
      }
    } else if (spec.mode === "challenge" && result.passed && spec.unitId) {
      const unit = config.units.find((u) => u.id === spec.unitId);
      state = { ...state, skills: scheduleTestOutColdChecks(state.skills, unit?.skills.map((s) => s.id) ?? [], now, config.unitGating.testOutColdCheckSessions) };
    } else if (spec.mode === "diagnostic" && config.diagnostic?.seedsMastery === "provisional") {
      const answers = result.items.map((i) => ({ skillId: i.s, ok: i.ok }));
      state = { ...state, skills: applyPlacementCredit(state.skills, answers, now, { fsrs: fsrsFor(config), reviewRepsToClear: config.unitGating.recoveryRepsPerMissedSkill }) };
    } else if (spec.mode === "diagnostic" && config.diagnostic?.seedsMastery !== false) {
      const correct = [...new Set(result.items.filter((i) => i.ok).map((i) => i.s))];
      state = { ...state, skills: scheduleTestOutColdChecks(state.skills, correct, now, config.unitGating.testOutColdCheckSessions) };
    }

    const rule = spec.mode === "diagnostic" && config.diagnostic?.unlocksUnits ? config.diagnostic.placement : undefined;
    const unitOf = new Map(config.units.flatMap((u) => u.skills.map((s) => [s.id, u.id] as const)));

    const record: TestRecord = {
      v: 2,
      id: input.attemptId,
      assessmentId: spec.assessmentId,
      title: spec.title,
      mode: spec.mode,
      form: spec.form,
      seed: spec.seed,
      unitId: spec.unitId,
      score: result.score,
      total: result.total,
      pct: result.pct,
      passed: result.passed,
      scaledScore: result.scaledScore,
      ...(result.scorerVersion !== undefined ? { scorerVersion: result.scorerVersion } : {}),
      elapsedMs: result.elapsedMs,
      createdAt: now,
      ...(input.timeMult && input.timeMult !== 1 ? { timeMult: input.timeMult } : {}),
      served: [...input.served],
      items: result.items,
      indices: result.indices,
      questions: result.indices.map((i) => spec.items[i]!.problem),
      ...(rule
        ? {
            placementOpens: placementOpens({
              rule,
              unlockPct: config.unitGating.diagnosticUnlockPct,
              served: input.served,
              items: result.items.map((i) => ({ unitId: unitOf.get(i.s) ?? "", ok: i.ok }))
            })
          }
        : {}),
      frq: result.frq
    };
    const inProgress = { ...state.inProgress };
    for (const k of Object.keys(inProgress)) if (k.startsWith(`${spec.assessmentId}:${spec.mode}:`)) delete inProgress[k];
    state = { ...state, tests: keepNewest({ ...state.tests, [record.id]: record }), inProgress };

    const event: Omit<LearningEventInput, "courseId"> = {
      eventType: "Test",
      device: "Desktop",
      subSkill: spec.assessmentId,
      reps: result.total,
      accuracy: result.total > 0 ? result.pct : null,
      elapsedMs: result.elapsedMs,
      meta: { attemptId: input.attemptId, form: spec.form, mode: spec.mode, score: result.score, total: result.total, passed: result.passed, scaledScore: result.scaledScore }
    };
    return { state, record, conceptDeltas, event, recoveryUnit };
  };
}
