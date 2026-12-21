import { describe, expect, it } from "vitest";
import { emptySyncStateV2, SkillProgressSchema, type SkillProgress } from "@vdm/contracts";
import { mergeMeta, mergeSkill, mergeStates } from "../../packages/core/sync/merge.ts";

const fsrs = (lastReviewAt: number) => ({ stability: 3, difficulty: 5, reps: 2, lapses: 0, lastReviewAt, dueAt: lastReviewAt + 86_400_000 });
const skill = (over: Partial<SkillProgress>): SkillProgress => SkillProgressSchema.parse({ fsrs: fsrs(over.lastSeen ?? 0), ...over });

describe("mergeSkill", () => {
  it("takes stage/FSRS/streak from the newer record so a lapse is never undone", () => {
    const older = skill({ stage: 2, lastSeen: 100, reps: 30, correct: 28, streak: 9, bestStreak: 9 });
    const newer = skill({ stage: 1, lastSeen: 200, reps: 25, correct: 20, streak: 0, needsReview: true });
    for (const m of [mergeSkill(older, newer), mergeSkill(newer, older)]) {
      expect(m.stage).toBe(1);
      expect(m.needsReview).toBe(true);
      expect(m.streak).toBe(0);
      expect(m.reps).toBe(30);
      expect(m.correct).toBe(28);
      expect(m.bestStreak).toBe(9);
      expect(m.lastSeen).toBe(200);
    }
  });
  it("max-merges misconception tallies and ORs lessonDone", () => {
    const a = skill({ lastSeen: 1, misconceptions: { sign: 2, order: 1 }, lessonDone: true });
    const b = skill({ lastSeen: 2, misconceptions: { sign: 1, units: 4 } });
    const m = mergeSkill(a, b);
    expect(m.misconceptions).toEqual({ sign: 2, order: 1, units: 4 });
    expect(m.lessonDone).toBe(true);
  });
});

describe("mergeStates", () => {
  it("unions skills, daily log (max), pins (resolved wins) and seen ids", () => {
    const a = emptySyncStateV2();
    const b = emptySyncStateV2();
    a.skills["S-1"] = skill({ lastSeen: 5, reps: 3 });
    b.skills["S-2"] = skill({ lastSeen: 6, reps: 1 });
    a.dailyLog["2026-12-01"] = { reps: 4, correct: 3, minutes: 10, lessons: 1, sprints: 0 };
    b.dailyLog["2026-12-01"] = { reps: 6, correct: 2, minutes: 5, lessons: 0, sprints: 2 };
    a.pins = [{ id: "p1", skillId: "S-1", seed: 1, note: "old", reason: "", resolved: false, resolvedAt: null, createdAt: 10 }];
    b.pins = [{ id: "p1", skillId: "S-1", seed: 1, note: "", reason: "", resolved: true, resolvedAt: 50, createdAt: 10 }];
    a.seenBankIds = ["x"];
    b.seenBankIds = ["x", "y"];
    a._sync = { revision: 3, updatedAt: 9, dirty: true };
    b._sync = { revision: 7, updatedAt: 4, dirty: false };
    const m = mergeStates(a, b);
    expect(Object.keys(m.skills).sort()).toEqual(["S-1", "S-2"]);
    expect(m.dailyLog["2026-12-01"]).toEqual({ reps: 6, correct: 3, minutes: 10, lessons: 1, sprints: 2 });
    expect(m.pins).toHaveLength(1);
    expect(m.pins[0]).toMatchObject({ resolved: true, resolvedAt: 50, note: "old" });
    expect(m.seenBankIds.sort()).toEqual(["x", "y"]);
    expect(m._sync).toEqual({ revision: 7, updatedAt: 9, dirty: true });
  });
  it("keeps the furthest Recovery progress for the same failed attempt and the newest checklist otherwise", () => {
    const base = { courseId: "c", unitId: "U2", assessmentId: "U2T", nextForm: "A-2", nextSeed: 1, createdAt: 100 };
    const a = emptySyncStateV2();
    const b = emptySyncStateV2();
    a.recovery.U2 = { ...base, sourceAttemptId: "att1", items: [{ skillId: "S-1", requiredReps: 3, completedReps: 2 }, { skillId: "S-2", requiredReps: 3, completedReps: 0 }] };
    b.recovery.U2 = { ...base, sourceAttemptId: "att1", items: [{ skillId: "S-1", requiredReps: 3, completedReps: 1 }, { skillId: "S-2", requiredReps: 3, completedReps: 3 }] };
    expect(mergeStates(a, b).recovery.U2?.items.map((i) => i.completedReps)).toEqual([2, 3]);
    b.recovery.U2 = { ...base, nextForm: "A-3", sourceAttemptId: "att2", createdAt: 200, items: [] };
    expect(mergeStates(a, b).recovery.U2?.sourceAttemptId).toBe("att2");
  });
  it("prefers the newer in-progress snapshot and newer/higher test record", () => {
    const a = emptySyncStateV2();
    const b = emptySyncStateV2();
    a.inProgress.k = { updatedAt: 5, v: "local" };
    b.inProgress.k = { updatedAt: 9, v: "remote" };
    a.tests.T = { recordedAt: 10, score: 3 };
    b.tests.T = { recordedAt: 10, score: 5 };
    const m = mergeStates(a, b);
    expect(m.inProgress.k).toEqual({ updatedAt: 9, v: "remote" });
    expect(m.tests.T).toEqual({ recordedAt: 10, score: 5 });
  });
  it("merges formulaDeck cards, attemptPlan, timingLadder and preferences cleanly", () => {
    const a = emptySyncStateV2();
    const b = emptySyncStateV2();
    a.formulaDeck["slope:recall"] = fsrs(100);
    b.formulaDeck["slope:recall"] = { ...fsrs(200), reps: 4 };
    a.formulaDeck["distance:apply"] = fsrs(50);
    a.attemptPlan = { targetScale: 24, targetRaw: 25, accuracy: 0.85, attempt: 25, guess: 16, updatedAt: 100 };
    b.attemptPlan = { targetScale: 28, targetRaw: 30, accuracy: 0.8, attempt: 36, guess: 5, updatedAt: 200 };
    a.timingLadder["U1.S1"] = { stage: 2, recentSeconds: [42, 48], updatedAt: 300 };
    b.timingLadder["U1.S1"] = { stage: 1, recentSeconds: [60], updatedAt: 100 };
    a.preferences = { calcPreference: "handheld", timerOff: true, ladderHold: false };
    b.preferences = { calcPreference: "desmos", testMode: "paper", timerOff: false, ladderHold: true };
    const m = mergeStates(a, b);
    expect(m.formulaDeck["slope:recall"]?.lastReviewAt).toBe(200);
    expect(m.formulaDeck["slope:recall"]?.reps).toBe(4);
    expect(m.formulaDeck["distance:apply"]?.lastReviewAt).toBe(50);
    expect(m.attemptPlan?.targetScale).toBe(28);
    expect(m.timingLadder["U1.S1"]?.stage).toBe(2);
    expect(m.preferences).toMatchObject({ calcPreference: "handheld", testMode: "paper", timerOff: true, ladderHold: false });
  });
});

describe("mergeMeta", () => {
  it("newest weekly goal wins, local preferences win, unknown keys survive", () => {
    const m = mergeMeta(
      { weeklyGoal: "mine", weeklyGoalUpdatedAt: 1, testFormat: "paper", custom: 1 },
      { weeklyGoal: "tutor", weeklyGoalUpdatedAt: 9, testFormat: "digital", onboardingDone: true, currentUnit: "U3" },
      "U0"
    );
    expect(m).toMatchObject({ weeklyGoal: "tutor", weeklyGoalUpdatedAt: 9, testFormat: "paper", onboardingDone: true, currentUnit: "U3", custom: 1 });
  });
});
