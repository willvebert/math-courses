/** Two-Stage Mastery, Recovery, unit gating (linear + SAT DAG), Test-Out, spiral re-checks and tutor alerts. */
import { describe, expect, it } from "vitest";
import type { AttemptSummary, SkillProgress } from "@vdm/contracts";
import {
  applyPlacementCredit,
  buildGateStuckPin,
  buildRecoveryChecklist,
  buildUnitSpiralTail,
  buildWarmUpQueue,
  formSeed,
  hashSeed,
  isRecoveryComplete,
  newSkillProgress,
  recordRecoveryRep,
  recordRep,
  recordSpiralRecheck,
  resolveUnitAccess,
  retakeForm,
  scheduleTestOutColdChecks,
  selectDueSkills,
  shouldAlertTutor,
  type AccessUnit,
  type RepContext
} from "@vdm/math-kernel";

const H = 3_600_000;
const T0 = Date.UTC(2026, 8, 1, 15);

function reps(p: SkillProgress, outcomes: Array<boolean | "assisted" | "assisted-miss">, context: RepContext = "practice", start = T0): SkillProgress {
  let cur = p;
  outcomes.forEach((o, i) => {
    const miss = o === false || o === "assisted-miss";
    const assisted = o === "assisted" || o === "assisted-miss";
    cur = recordRep(cur, { status: miss ? "incorrect" : "correct", assisted, context, now: start + i * 60_000 }).progress;
  });
  return cur;
}

describe("Two-Stage Mastery", () => {
  it("reaches Stage 2 after 5 consecutive unassisted correct reps", () => {
    const p = reps(newSkillProgress(), [true, true, true, true]);
    expect(p.stage).toBe(1);
    const p5 = reps(p, [true]);
    expect(p5.stage).toBe(2);
    expect(p5.proficientAt).not.toBeNull();
  });

  it("assisted reps never extend the streak", () => {
    const p = reps(newSkillProgress(), [true, true, "assisted", true, true, "assisted"]);
    expect(p.streak).toBe(4);
    expect(p.stage).toBe(1);
  });

  it("reaches Stage 2 at >= 85% over the last 10 unassisted reps", () => {
    // Assisted misses reset the streak but stay out of the unassisted window, so the streak never reaches 5.
    const p = reps(newSkillProgress(), [true, true, true, true, "assisted-miss", true, true, true, true, "assisted-miss", false]);
    expect(p.recent).toHaveLength(9);
    expect(p.stage).toBe(1);
    const p2 = reps(p, [true]);
    // window: 9 of 10 unassisted correct = 90%, streak only 1
    expect(p2.streak).toBe(1);
    expect(p2.stage).toBe(2);
  });

  it("verifies (Stage 3) only on a cold unassisted retrieval >= 24h later", () => {
    const p = reps(newSkillProgress(), [true, true, true, true, true]);
    const sameDayCold = recordRep(p, { status: "correct", assisted: false, context: "warmup", now: T0 + 2 * H }).progress;
    expect(sameDayCold.stage).toBe(2);
    const practiceNextDay = recordRep(p, { status: "correct", assisted: false, context: "practice", now: T0 + 25 * H }).progress;
    expect(practiceNextDay.stage).toBe(2);
    const assistedCold = recordRep(p, { status: "correct", assisted: true, context: "warmup", now: T0 + 25 * H }).progress;
    expect(assistedCold.stage).toBe(2);
    const out = recordRep(p, { status: "correct", assisted: false, context: "warmup", now: T0 + 25 * H });
    expect(out.becameVerified).toBe(true);
    expect(out.progress.stage).toBe(3);
  });

  it("needs_format and invalid change nothing", () => {
    const p = reps(newSkillProgress(), [true, true]);
    for (const status of ["needs_format", "invalid"] as const) {
      const out = recordRep(p, { status, assisted: false, context: "practice", now: T0 });
      expect(out.changed).toBe(false);
      expect(out.progress).toBe(p);
    }
  });
});

describe("Spiral re-checks and Test-Out cold checks", () => {
  const verified = (() => {
    const p = reps(newSkillProgress(), [true, true, true, true, true]);
    return recordRep(p, { status: "correct", assisted: false, context: "warmup", now: T0 + 25 * H }).progress;
  })();

  it("a missed re-check of a Verified skill lapses it to Stage 1 + review, never relocking", () => {
    const out = recordSpiralRecheck(verified, { correct: false, assisted: false, now: T0 + 72 * H });
    expect(out.lapsed).toBe(true);
    expect(out.relock).toBe(false);
    expect(out.progress.stage).toBe(1);
    expect(out.progress.needsReview).toBe(true);
  });

  it("Test-Out passes set Stage 2 with pending cold checks; verified skills keep Stage 3", () => {
    const skills = { A: newSkillProgress(), V: verified };
    const out = scheduleTestOutColdChecks(skills, ["A", "V", "NEW"], T0, 3);
    expect(out.A?.stage).toBe(2);
    expect(out.A?.pendingColdChecks).toBe(3);
    expect(out.NEW?.stage).toBe(2);
    expect(out.V?.stage).toBe(3);
  });

  it("Test-Out skills queue first in the Warm-Up, and a cold-check miss drops to Stage 1", () => {
    const base = reps(newSkillProgress(), [true]);
    const skills = scheduleTestOutColdChecks({ A: base, B: base, C: base }, ["B"], T0);
    const queue = buildWarmUpQueue({
      courseId: "sat-math",
      dayKey: "2026-09-02",
      skills,
      candidates: [
        { skillId: "A", unitId: "U1" },
        { skillId: "B", unitId: "U2" },
        { skillId: "C", unitId: "U3" }
      ],
      now: T0 + 24 * H
    });
    expect(queue[0]).toMatchObject({ skillId: "B", reason: "cold_check" });
    expect(queue[0]?.seed).toBe(hashSeed(`sat-math:warmup:2026-09-02:0:B`));
    const miss = recordRep(skills.B as SkillProgress, { status: "incorrect", assisted: false, context: "warmup", now: T0 + 24 * H });
    expect(miss.lapsed).toBe(true);
    expect(miss.progress.stage).toBe(1);
  });

  it("a Test-Out skill never practiced here comes back after 24 hours, and one right answer verifies it", () => {
    const skills = scheduleTestOutColdChecks({}, ["B"], T0);
    const queue = (now: number) => buildWarmUpQueue({ courseId: "c", dayKey: "2026-09-02", skills, candidates: [{ skillId: "B", unitId: "U2" }], now });
    expect(queue(T0 + 1 * H)).toEqual([]);
    expect(queue(T0 + 24 * H)).toMatchObject([{ skillId: "B", reason: "cold_check" }]);
    const hit = recordRep(skills.B as SkillProgress, { status: "correct", assisted: false, context: "warmup", now: T0 + 24 * H });
    expect(hit.progress).toMatchObject({ stage: 3, pendingColdChecks: 0 });
  });

  it("placement credit is a head start: one correct in a row per right answer, none after a miss, never Proficient", () => {
    const almost = reps(newSkillProgress(), [true, true, true, true]);
    const stage2 = reps(newSkillProgress(), [true, true, true, true, true]);
    const ans = (skillId: string, ...oks: boolean[]) => oks.map((ok) => ({ skillId, ok }));
    const before = { ALMOST: almost, PROF: stage2, V: verified };
    const out = applyPlacementCredit(before, [...ans("ONE", true), ...ans("TWO", true, true), ...ans("MIXED", true, false), ...ans("MISS", false), ...ans("ALMOST", true), ...ans("PROF", true), ...ans("V", true)], T0);
    expect(out.ONE).toMatchObject({ stage: 1, streak: 1, reps: 1, correct: 1, proficientAt: null, pendingColdChecks: 0 });
    expect(out.TWO).toMatchObject({ stage: 1, streak: 2, reps: 2 });
    expect(out.MIXED).toBeUndefined();
    expect(out.MISS).toBeUndefined();
    expect(out.ALMOST).toMatchObject({ stage: 1, streak: 5, proficientAt: null });
    expect(out.PROF).toBe(stage2);
    expect(out.V).toBe(verified);
    expect(out.ONE!.fsrs.stability).toBeLessThan(reps(newSkillProgress(), [true]).fsrs.stability);
    // Due the next day, and four more right answers make it Proficient.
    const next = selectDueSkills(out, [{ skillId: "ONE", unitId: "U1" }], { now: T0 + 24 * H });
    expect(next).toMatchObject([{ skillId: "ONE", reason: "due" }]);
    expect(reps(out.ONE!, [true, true, true]).stage).toBe(1);
    expect(reps(out.ONE!, [true, true, true, true]).stage).toBe(2);
  });

  it("selectDueSkills spreads picks across units", () => {
    const due = reps(newSkillProgress(), [false]);
    const skills = { A1: due, A2: due, B1: due };
    const picked = selectDueSkills(
      skills,
      [
        { skillId: "A1", unitId: "U1" },
        { skillId: "A2", unitId: "U1" },
        { skillId: "B1", unitId: "U2" }
      ],
      { now: T0 + 48 * H, limit: 2 }
    );
    expect(new Set(picked.map((p) => p.unitId)).size).toBe(2);
  });

  it("Unit 2+ spiral tails use v1's `masterSeed:spiral:j` seeds", () => {
    const tail = buildUnitSpiralTail({
      courseId: "sat-math",
      assessmentId: "U3",
      form: "A",
      priorCandidates: [
        { skillId: "X", unitId: "U1" },
        { skillId: "Y", unitId: "U2" },
        { skillId: "Z", unitId: "U2" }
      ],
      count: 3,
      now: T0
    });
    const master = formSeed("sat-math", "U3", "A");
    expect(tail.map((t) => t.seed)).toEqual([0, 1, 2].map((j) => hashSeed(`${master}:spiral:${j}`)));
    expect(new Set(tail.slice(0, 2).map((t) => t.unitId)).size).toBe(2);
  });
});

describe("Recovery Checklist", () => {
  it("lists each missed skill once, targets form A-2 with a fresh seed, and needs clean reps", () => {
    const c = buildRecoveryChecklist({
      courseId: "sat-math",
      unitId: "U1",
      assessmentId: "U1",
      attemptId: "att1",
      items: [
        { s: "S1", ok: false },
        { s: "S2", ok: true },
        { s: "S1", ok: false },
        { s: "S3", ok: false }
      ],
      attemptsSoFar: 1,
      repsPerMissedSkill: 2,
      now: T0
    });
    expect(c.items.map((i) => i.skillId)).toEqual(["S1", "S3"]);
    expect(c.nextForm).toBe("A-2");
    expect(c.nextSeed).toBe(formSeed("sat-math", "U1", "A-2"));
    expect(formSeed("sat-math", "U1", "A")).toBe(hashSeed("sat-math:U1:FORM-A"));
    let cur = recordRecoveryRep(c, "S1", true);
    cur = recordRecoveryRep(cur, "S1", false);
    expect(cur.items[0]?.completedReps).toBe(0);
    for (const s of ["S1", "S1", "S3", "S3"]) cur = recordRecoveryRep(cur, s, true);
    expect(isRecoveryComplete(cur)).toBe(true);
    expect(retakeForm(3)).toBe("A-3");
  });
});

const attempt = (assessmentId: string, mode: AttemptSummary["mode"], pct: number, at = T0, passedGate = false): AttemptSummary => ({
  id: `${assessmentId}-${mode}-${at}-${pct}`,
  assessmentId,
  form: "A",
  mode,
  pct,
  passedGate,
  createdAt: at
});

describe("resolveUnitAccess — standard (linear) course", () => {
  const units: AccessUnit[] = [0, 1, 2, 3].map((n) => ({ id: `U${n}`, number: n }));
  const byId = (r: ReturnType<typeof resolveUnitAccess>) => Object.fromEntries(r.map((u) => [u.unitId, u]));

  it("opens U0 and U1; U2 needs an 80% U1 gate", () => {
    const r = byId(resolveUnitAccess({ subject: "math", units, role: "student" }));
    expect([r.U0?.unlocked, r.U1?.unlocked, r.U2?.unlocked]).toEqual([true, true, false]);
    expect(r.U2?.blockedBy).toEqual(["U1"]);
    const passed = byId(resolveUnitAccess({ subject: "math", units, role: "student", attempts: [attempt("U1", "standard", 0.8)] }));
    expect(passed.U2).toMatchObject({ unlocked: true, reason: "prereqs-passed" });
    expect(passed.U3?.unlocked).toBe(false);
  });

  it("ignores prereqUnits on non-test-prep courses", () => {
    const r = byId(resolveUnitAccess({ subject: "math", units: [...units.slice(0, 3), { id: "U3", number: 3, prereqUnits: [] }], role: "student" }));
    expect(r.U3?.unlocked).toBe(false);
  });

  it("staff see everything; overrides win (locked disables Test-Out)", () => {
    expect(resolveUnitAccess({ subject: "math", units, role: "tutor" }).every((u) => u.unlocked && u.reason === "staff")).toBe(true);
    const r = byId(
      resolveUnitAccess({
        subject: "math",
        units,
        role: "student",
        overrides: [
          { unitId: "U3", state: "unlocked", reason: "", updatedBy: null, updatedAt: T0 },
          { unitId: "U1", state: "locked", reason: "", updatedBy: null, updatedAt: T0 }
        ]
      })
    );
    expect(r.U3).toMatchObject({ unlocked: true, reason: "override-unlocked" });
    expect(r.U1).toMatchObject({ unlocked: false, reason: "override-locked" });
    expect(r.U1?.testOut).toMatchObject({ available: false, disabledByOverride: true });
  });

  it("a 90% Test-Out unlocks immediately; one attempt only", () => {
    const pending = byId(resolveUnitAccess({ subject: "math", units, role: "student" }));
    expect(pending.U2?.testOut.available).toBe(true);
    const failed = byId(resolveUnitAccess({ subject: "math", units, role: "student", attempts: [attempt("U2", "challenge", 0.85)] }));
    expect(failed.U2).toMatchObject({ unlocked: false });
    expect(failed.U2?.testOut).toMatchObject({ available: false, used: true, passed: false });
    const passed = byId(resolveUnitAccess({ subject: "math", units, role: "student", attempts: [attempt("U2", "challenge", 0.9)] }));
    expect(passed.U2).toMatchObject({ unlocked: true, reason: "test-out-passed" });
    // A passed Test-Out also satisfies the next unit's prerequisite.
    expect(passed.U3?.unlocked).toBe(true);
  });

  it("a failed gate requires Recovery before the retake", () => {
    const failed = [attempt("U1", "standard", 0.6)];
    const r = byId(resolveUnitAccess({ subject: "math", units, role: "student", attempts: failed }));
    expect(r.U1?.gate).toMatchObject({ passed: false, attempts: 1, recoveryRequired: false, retakeAvailable: true });
    const recovery = buildRecoveryChecklist({ courseId: "c", unitId: "U1", assessmentId: "U1", attemptId: "a", items: [{ s: "S1", ok: false }], attemptsSoFar: 1, repsPerMissedSkill: 2, now: T0 });
    const withChecklist = byId(resolveUnitAccess({ subject: "math", units, role: "student", attempts: failed, recovery: { U1: recovery } }));
    expect(withChecklist.U1?.gate).toMatchObject({ recoveryRequired: true, retakeAvailable: false });
  });
});

describe("resolveUnitAccess — SAT test-prep DAG fixture", () => {
  // Entry: U0, U1, U3, U6, U8. Chains: U1→U2, U3→U4→U5, U6→U7, U8→U9.
  const prereqs: Record<string, string[]> = { U0: [], U1: [], U2: ["U1"], U3: [], U4: ["U3"], U5: ["U4"], U6: [], U7: ["U6"], U8: [], U9: ["U8"] };
  const units: AccessUnit[] = Object.entries(prereqs).map(([id, p], n) => ({ id, number: n, prereqUnits: p, conceptIds: [`c.${id}.a`, `c.${id}.b`] }));
  const gating = { diagnosticUnlockPct: 0.8, conceptGraphUnlockPct: 0.8 };
  const open = (r: ReturnType<typeof resolveUnitAccess>) => r.filter((u) => u.unlocked).map((u) => u.unitId);

  it("opens exactly the entry units for a new student", () => {
    expect(open(resolveUnitAccess({ subject: "test-prep", units, unitGating: gating, role: "student" }))).toEqual(["U0", "U1", "U3", "U6", "U8"]);
  });

  it("passing U3 opens U4 only (not U5)", () => {
    const r = open(resolveUnitAccess({ subject: "test-prep", units, unitGating: gating, role: "student", attempts: [attempt("U3", "standard", 0.85)] }));
    expect(r).toContain("U4");
    expect(r).not.toContain("U5");
  });

  it("an 80% diagnostic cluster or Stage 3 on 80% of a unit's concepts satisfies it", () => {
    const diag = open(resolveUnitAccess({ subject: "test-prep", units, unitGating: gating, role: "student", diagnosticUnitPct: { U6: 0.8, U8: 0.7 } }));
    expect(diag).toContain("U7");
    expect(diag).not.toContain("U9");
    const concepts = open(
      resolveUnitAccess({
        subject: "test-prep",
        units,
        unitGating: gating,
        role: "student",
        conceptMastery: [
          { conceptId: "c.U8.a", masteryStage: 3 },
          { conceptId: "c.U8.b", masteryStage: 3 }
        ]
      })
    );
    expect(concepts).toContain("U9");
  });
});

describe("tutor alert", () => {
  const std = (pct: number, i: number) => ({ mode: "standard" as const, pct, passedGate: false, createdAt: T0 + i });
  it("fires once, on the 2nd failed retake (3rd failed attempt)", () => {
    expect(shouldAlertTutor({ attempts: [std(0.5, 0)] })).toBe(false);
    expect(shouldAlertTutor({ attempts: [std(0.5, 0), std(0.6, 1)] })).toBe(false);
    expect(shouldAlertTutor({ attempts: [std(0.5, 0), std(0.6, 1), std(0.7, 2)] })).toBe(true);
    expect(shouldAlertTutor({ attempts: [std(0.5, 0), std(0.6, 1), std(0.7, 2), std(0.7, 3)] })).toBe(false);
    expect(shouldAlertTutor({ attempts: [std(0.5, 0), std(0.9, 1), std(0.7, 2)] })).toBe(false);
  });

  it("builds a deterministic gate_stuck Pin event", () => {
    const pin = buildGateStuckPin({ userId: "u1", courseId: "sat-math", unitId: "U4", assessmentId: "U4", missedSkills: ["S1"], failedRetakes: 2, now: T0 });
    expect(pin).toMatchObject({ eventType: "Pin", eventId: "gate_stuck:u1:sat-math:U4:2", meta: { reason: "gate_stuck", unitId: "U4" } });
  });
});
