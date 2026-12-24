import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type SkillProgress, type SyncStateV2, type UnitAccess } from "@vdm/contracts";
import { buildRecoveryChecklist, newSkillProgress, recordRep } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import { correctToProficient, nextStep, progressText } from "../../packages/core/app/study/next-step.ts";
import { parseScreen, screenSearch, type Screen } from "../../packages/core/app/study/screen.ts";

const NOW = Date.UTC(2026, 11, 1, 15);
const DAY = 86_400_000;
const config = mock.config;
const stage = (s: 0 | 1 | 2 | 3, extra: Partial<SkillProgress> = {}): SkillProgress => ({ ...newSkillProgress(), stage: s, ...extra });
const unit = (unitId: string, unlocked: boolean, gate: Partial<UnitAccess["gate"]> = {}): UnitAccess => ({
  unitId,
  unlocked,
  reason: unlocked ? "entry-unit" : "prereqs-pending",
  blockedBy: [],
  testOut: { available: false, used: false, passed: false, disabledByOverride: false },
  gate: { passed: false, attempts: 0, failedRetakes: 0, bestPct: null, recoveryRequired: false, retakeAvailable: true, ...gate }
});
const withSkills = (skills: SyncStateV2["skills"]): SyncStateV2 => ({ ...emptySyncStateV2(), skills });
const done = { "M1.S1": stage(2), "M1.S2": stage(2) };

describe("progress toward a skill", () => {
  it("always agrees with the kernel's mastery rule, whatever the history", () => {
    for (let bits = 0; bits < 2 ** 10; bits++) {
      let p = newSkillProgress();
      for (let i = 0; i < 10; i++) p = recordRep(p, { status: (bits >> i) & 1 ? "correct" : "incorrect", assisted: false, context: "practice", now: NOW }).progress;
      if (p.stage >= 2) continue;
      const need = correctToProficient(p);
      for (let i = 1; i <= need; i++) {
        p = recordRep(p, { status: "correct", assisted: false, context: "practice", now: NOW }).progress;
        expect(p.stage, `history ${bits}, answer ${i} of ${need}`).toBe(i === need ? 2 : 1);
      }
    }
  });

  it("says what is left at every stage", () => {
    expect(progressText(undefined, NOW)).toBe("Get 5 correct in a row to be Proficient Today.");
    expect(progressText(stage(1, { streak: 3, recent: [true, true, true] }), NOW)).toBe("3 correct in a row. 2 more to be Proficient Today.");
    expect(progressText(stage(1, { needsReview: true }), NOW)).toContain("Back for review.");
    expect(progressText(stage(2, { proficientAt: NOW }), NOW)).toContain("at least 24 hours from now");
    expect(progressText(stage(2, { proficientAt: NOW - DAY }), NOW)).toContain("Ready to verify");
    expect(progressText(stage(3), NOW)).toContain("Verified Mastered");
  });
});

describe("what's next", () => {
  const open = [unit("U1", true), unit("U2", false), unit("U3", false)];
  it("goes to the next unfinished skill, then the Unit Check", () => {
    expect(nextStep(config, open, withSkills({ "M1.S1": stage(2) }), "M1.S1")).toMatchObject({ kind: "skill", skillId: "M1.S2", lessonDone: false });
    expect(nextStep(config, open, withSkills({ "M1.S2": stage(2) }), "M1.S2")).toMatchObject({ kind: "skill", skillId: "M1.S1" });
    expect(nextStep(config, open, withSkills(done), "M1.S2")).toEqual({ kind: "check", unitId: "U1", href: "/c/fixture-algebra/exam/U1?form=A", retake: false });
  });
  it("moves to the next open unit once the check is passed, never to a locked one", () => {
    const passed = { passed: true, attempts: 1, retakeAvailable: false };
    expect(nextStep(config, [unit("U1", true, passed), unit("U2", true), unit("U3", false)], withSkills(done), "M1.S2")).toMatchObject({ kind: "skill", skillId: "M2.S1" });
    expect(nextStep(config, [unit("U1", true, passed), unit("U2", false), unit("U3", false)], withSkills(done), "M1.S2")).toBeNull();
  });
  it("puts Recovery first, then the retake on the fresh form", () => {
    const cl = buildRecoveryChecklist({ courseId: config.id, unitId: "U1", assessmentId: "U1", attemptId: "att_1", items: [{ s: "M1.S1", ok: false }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: NOW });
    const owed = [unit("U1", true, { attempts: 1, recoveryRequired: true, retakeAvailable: false }), unit("U2", false), unit("U3", false)];
    expect(nextStep(config, owed, { ...withSkills({ "M1.S1": stage(2) }), recovery: { U1: cl } }, "M1.S1")).toEqual({ kind: "recovery", unitId: "U1" });
    const clear = { ...cl, items: cl.items.map((i) => ({ ...i, completedReps: i.requiredReps })) };
    const ready = [unit("U1", true, { attempts: 1 }), unit("U2", false), unit("U3", false)];
    expect(nextStep(config, ready, { ...withSkills(done), recovery: { U1: clear } }, "M1.S1")).toMatchObject({ kind: "check", retake: true, href: "/c/fixture-algebra/exam/U1?form=A-2" });
  });
});

describe("Study Desk addresses", () => {
  it("round-trips every screen; Today's Session is the bare path", () => {
    const screens: Screen[] = [
      { tab: "lesson", skill: "U1.S2", run: null },
      { tab: "practice", skill: "U1.S2", run: null },
      { tab: "formulas", skill: "U1.S2", run: null },
      { tab: "practice", skill: "U1.S2", run: { kind: "recovery", unitId: "U1" } },
      { tab: "practice", skill: "U1.S2", run: { kind: "warmup", unitId: null } }
    ];
    for (const s of screens) expect(parseScreen(screenSearch(s))).toEqual(s);
    expect(screenSearch({ tab: "today", skill: "U1.S2", run: null })).toBe("");
    expect(parseScreen("?tab=nope")).toBeNull();
  });
});
