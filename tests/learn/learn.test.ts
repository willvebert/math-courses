import { describe, expect, it } from "vitest";
import { ProblemObjectSchema, emptySyncStateV2, type AttemptSummary, type SkillProgress, type SyncStateV2 } from "@vdm/contracts";
import { buildRecoveryChecklist, newSkillProgress } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";
import {
  applyRep,
  computeAccess,
  localDayKey,
  markLessonDone,
  pendingTutorAlerts,
  reviewLink,
  topWatchouts,
  unlockedCandidates
} from "../../packages/core/learn/progress.ts";
import { drillPick, generateDistinct, practicePick, promptSig } from "../../packages/core/learn/queue.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const config = mock.config;
const NOW = Date.UTC(2026, 11, 1, 15);
const DAY = 86_400_000;
const SKILLS = config.units.flatMap((u) => u.skills.map((s) => s.id));

function practiced(overrides: Partial<SkillProgress> = {}): SkillProgress {
  const p = newSkillProgress();
  return { ...p, stage: 1, reps: 3, correct: 2, lastSeen: NOW - 5 * DAY, fsrs: { ...p.fsrs, reps: 3, stability: 2, lastReviewAt: NOW - 5 * DAY, dueAt: NOW - DAY }, ...overrides };
}

function stateWith(skills: Record<string, SkillProgress>): SyncStateV2 {
  return { ...emptySyncStateV2(), skills };
}

const passed = (assessmentId: string): AttemptSummary => ({ id: `att_${assessmentId}`, assessmentId, form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: NOW - DAY });
const failed = (assessmentId: string, i: number): AttemptSummary => ({ id: `att_${assessmentId}_${i}`, assessmentId, form: i === 0 ? "A" : `A-${i + 1}`, mode: "standard", pct: 0.5, passedGate: false, createdAt: NOW - (10 - i) * DAY });

describe("mock cartridge", () => {
  it("generates valid, self-grading items for every skill on study and drill (drill never allows tools)", () => {
    for (const skillId of SKILLS) {
      for (let seed = 1; seed <= 120; seed++) {
        for (const surface of ["study", "drill"] as const) {
          const p = mock.engine.generate(skillId, seed, { surface });
          expect(ProblemObjectSchema.safeParse(p).success, `${skillId}:${seed}`).toBe(true);
          if (surface === "drill") expect(p.allowedTools).toEqual([]);
          expect(gradeItem(p, p.answer.canonical).status, `${skillId}:${seed} ${p.answer.canonical}`).toBe("correct");
        }
      }
    }
  });

  it("is deterministic per seed and the twin uses fresh numbers", () => {
    const a = mock.engine.generate("M1.S2", 42, { surface: "study" });
    expect(mock.engine.generate("M1.S2", 42, { surface: "study" })).toEqual(a);
    expect(promptSig(mock.engine.generateTwin(a))).not.toBe(promptSig(a));
  });
});

describe("applyRep", () => {
  it("counts graded reps, logs the local day and emits a concept delta", () => {
    const r = applyRep(emptySyncStateV2(), config, { skillId: "M1.S1", status: "correct", assisted: false, context: "practice", now: NOW });
    expect(r.state.skills["M1.S1"]).toMatchObject({ reps: 1, correct: 1, streak: 1, stage: 1 });
    expect(r.state.dailyLog[localDayKey(NOW)]).toMatchObject({ reps: 1, correct: 1 });
    expect(r.conceptDelta).toMatchObject({ conceptId: "alg.linear.one_step", masteryStage: 1, lastSkillId: "M1.S1", lastReviewAt: NOW });
  });

  it("never counts invalid or needs_format answers", () => {
    const s = emptySyncStateV2();
    for (const status of ["invalid", "needs_format"] as const) {
      const r = applyRep(s, config, { skillId: "M1.S1", status, assisted: false, context: "practice", now: NOW });
      expect(r.state).toBe(s);
      expect(r.conceptDelta).toBeNull();
    }
  });

  it("reaches Proficient after 5 clean reps, verifies only on a cold rep 24h later, and assisted reps never extend a streak", () => {
    let s = emptySyncStateV2();
    for (let i = 0; i < 4; i++) s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "practice", now: NOW + i }).state;
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: true, context: "practice", now: NOW + 5 }).state;
    expect(s.skills["M1.S1"]!.streak).toBe(4);
    const prof = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "practice", now: NOW + 6 });
    expect(prof.outcome.becameProficient).toBe(true);
    const sameDay = applyRep(prof.state, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "drill", now: NOW + 60_000 });
    expect(sameDay.state.skills["M1.S1"]!.stage).toBe(2);
    const practiceLater = applyRep(prof.state, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "practice", now: NOW + 2 * DAY });
    expect(practiceLater.state.skills["M1.S1"]!.stage).toBe(2);
    const cold = applyRep(prof.state, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "warmup", now: NOW + 2 * DAY });
    expect(cold.outcome.becameVerified).toBe(true);
    expect(cold.conceptDelta?.masteryStage).toBe(3);
  });

  it("advances the unit's Recovery Checklist only on recovery reps, and a miss resets that skill", () => {
    const cl = buildRecoveryChecklist({ courseId: config.id, unitId: "U1", assessmentId: "U1", attemptId: "att_1", items: [{ s: "M1.S1", ok: false }, { s: "M1.S2", ok: true }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: NOW });
    let s: SyncStateV2 = { ...emptySyncStateV2(), recovery: { U1: cl } };
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "practice", now: NOW }).state;
    expect(s.recovery.U1!.items[0]!.completedReps).toBe(0);
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "recovery", now: NOW }).state;
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: true, context: "recovery", now: NOW }).state;
    expect(s.recovery.U1!.items[0]!.completedReps).toBe(0);
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "recovery", now: NOW }).state;
    s = applyRep(s, config, { skillId: "M1.S1", status: "correct", assisted: false, context: "recovery", now: NOW }).state;
    expect(s.recovery.U1!.items[0]).toMatchObject({ completedReps: 2, requiredReps: 2 });
    expect(cl.nextForm).toBe("A-2");
  });

  it("marks a lesson done once and builds review links and watch-outs", () => {
    const s1 = markLessonDone(emptySyncStateV2(), "M1.S2", NOW);
    expect(markLessonDone(s1, "M1.S2", NOW)).toBe(s1);
    expect(s1.dailyLog[localDayKey(NOW)]!.lessons).toBe(1);
    expect(reviewLink("M2.S1", 77)).toBe("?review=M2.S1:77");
    const s = stateWith({ "M2.S1": practiced({ misconceptions: { slope_sign_flip: 3, run_over_rise: 1 } }), "M1.S1": practiced({ misconceptions: { run_over_rise: 1 } }) });
    expect(topWatchouts(s)).toEqual([
      { tag: "slope_sign_flip", count: 3 },
      { tag: "run_over_rise", count: 2 }
    ]);
  });
});

describe("unit access and tutor alerts", () => {
  it("opens U1 for a new student, opens U2 after the U1 gate, and opens everything for staff", () => {
    const s = emptySyncStateV2();
    const boot = emptyBootstrapCache();
    expect(computeAccess(config, "student", boot, s).map((a) => a.unlocked)).toEqual([true, false, false]);
    expect(computeAccess(config, "student", { ...boot, recentAttempts: [passed("U1")] }, s).map((a) => a.unlocked)).toEqual([true, true, false]);
    expect(computeAccess(config, "tutor", boot, s).every((a) => a.unlocked)).toBe(true);
    const access = computeAccess(config, "student", { ...boot, recentAttempts: [passed("U1")] }, s);
    expect(unlockedCandidates(config, access).map((c) => c.skillId)).toEqual(["M1.S1", "M1.S2", "M2.S1", "M2.S2"]);
  });

  it("requires Recovery after a failed gate before the retake", () => {
    const boot = { ...emptyBootstrapCache(), recentAttempts: [failed("U1", 0)] };
    const cl = buildRecoveryChecklist({ courseId: config.id, unitId: "U1", assessmentId: "U1", attemptId: "att_U1_0", items: [{ s: "M1.S1", ok: false }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: NOW });
    const withCl = { ...emptySyncStateV2(), recovery: { U1: cl } };
    expect(computeAccess(config, "student", boot, withCl)[0]!.gate).toMatchObject({ recoveryRequired: true, retakeAvailable: false });
    const done = { ...withCl, recovery: { U1: { ...cl, items: cl.items.map((it) => ({ ...it, completedReps: 2 })) } } };
    expect(computeAccess(config, "student", boot, done)[0]!.gate).toMatchObject({ recoveryRequired: false, retakeAvailable: true });
  });

  it("queues one gate_stuck Pin when the second retake fails, and never twice", () => {
    const attempts = [failed("U1", 0), failed("U1", 1)];
    expect(pendingTutorAlerts({ config, attempts, userId: "u1", now: NOW, alreadySent: [] })).toHaveLength(0);
    const three = [...attempts, failed("U1", 2)];
    const alerts = pendingTutorAlerts({ config, attempts: three, userId: "u1", now: NOW, alreadySent: [] });
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ eventType: "Pin", subSkill: "U1", meta: { reason: "gate_stuck", failedRetakes: 2 } });
    expect(pendingTutorAlerts({ config, attempts: three, userId: "u1", now: NOW, alreadySent: [alerts[0]!.eventId!] })).toHaveLength(0);
  });
});

describe("queues", () => {
  const unlockedAll = computeAccess(config, "tutor", emptyBootstrapCache(), emptySyncStateV2());
  const candidates = unlockedCandidates(config, unlockedAll);

  it("interleaves a blind spiral check every 4th practice rep once two prior skills are due", () => {
    const none = stateWith({});
    const due = stateWith({ "M1.S1": practiced(), "M1.S2": practiced(), "M2.S2": practiced() });
    const at = (state: SyncStateV2, repsDone: number) => practicePick({ skillId: "M3.S1", unitId: "U3", repsDone, state, candidates, spiral: config.spiral, now: NOW });
    expect(at(none, 4)).toEqual({ skillId: "M3.S1", isSpiral: false });
    expect([0, 1, 2, 3, 5].map((r) => at(due, r).isSpiral)).toEqual([false, false, false, false, false]);
    const spiral = [4, 8, 12].map((r) => at(due, r));
    expect(spiral.every((p) => p.isSpiral && p.skillId !== "M3.S1" && !p.skillId.startsWith("M3"))).toBe(true);
    expect(new Set(spiral.map((p) => p.skillId)).size).toBe(3);
  });

  it("drill mixes 70% due prior-unit skills with the current unit, and sprints keep one scope", () => {
    const state = stateWith({ "M1.S1": practiced(), "M2.S1": practiced() });
    const picks = Array.from({ length: 10 }, (_, n) => drillPick({ n, scope: "unit", sprint: false, currentUnit: "U3", state, candidates, spiral: config.spiral, now: NOW })!);
    expect(picks.filter((p) => p.isSpiral)).toHaveLength(7);
    expect(picks.filter((p) => !p.isSpiral).every((p) => p.skillId.startsWith("M3"))).toBe(true);
    const unitSprint = Array.from({ length: 10 }, (_, n) => drillPick({ n, scope: "unit", sprint: true, currentUnit: "U3", state, candidates, spiral: config.spiral, now: NOW })!);
    expect(unitSprint.every((p) => !p.isSpiral)).toBe(true);
    const spiralSprint = Array.from({ length: 10 }, (_, n) => drillPick({ n, scope: "spiral", sprint: true, currentUnit: "U3", state, candidates, spiral: config.spiral, now: NOW })!);
    expect(spiralSprint.every((p) => p.isSpiral)).toBe(true);
    expect(drillPick({ n: 0, scope: "unit", sprint: false, currentUnit: "U3", state: stateWith({}), candidates: [], spiral: config.spiral, now: NOW })).toBeNull();
  });

  it("deduplicates consecutive prompts with bounded retries", () => {
    let recent: string[] = [];
    const seen: string[] = [];
    // Same base seed every call: without dedup all six would be identical.
    for (let i = 0; i < 6; i++) {
      const g = generateDistinct(mock.engine, "M1.S2", "dup:0", { surface: "study" }, recent);
      recent = g.recent;
      seen.push(promptSig(g.problem));
    }
    expect(new Set(seen).size).toBe(6);
    // A tiny pool (M2.S2 has 6 prompts) never repeats back-to-back and the window stays bounded.
    recent = [];
    let prev = "";
    for (let i = 0; i < 20; i++) {
      const g = generateDistinct(mock.engine, "M2.S2", `small:${i % 2}`, { surface: "study" }, recent);
      recent = g.recent;
      const sig = promptSig(g.problem);
      expect(sig).not.toBe(prev);
      prev = sig;
    }
    expect(recent.length).toBeLessThanOrEqual(8);
  });
});
