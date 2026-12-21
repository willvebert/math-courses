/** v2.0.4 kernel: core-only gate math, advisory gates, early access, skill gates, diagnostic suggestions, cards. */
import { describe, expect, it } from "vitest";
import type { AttemptSummary } from "@vdm/contracts";
import {
  cardSeenDelta,
  gateScore,
  missingCards,
  resolveSkillAccess,
  resolveUnitAccess,
  seenCardIds,
  suggestTestOuts,
  type AccessSkill,
  type AccessUnit
} from "@vdm/math-kernel";

const prereqs: Record<string, string[]> = { U1: [], U2: ["U1"], U3: [], U4: ["U3"], U5: ["U4"], U6: [], U7: ["U6"], U8: [], U9: ["U8"] };
const units: AccessUnit[] = Object.entries(prereqs).map(([id, p], n) => ({ id, number: n + 1, prereqUnits: p }));
const open = (r: ReturnType<typeof resolveUnitAccess>) => r.filter((u) => u.unlocked).map((u) => u.unitId);
const att = (assessmentId: string, pct: number, mode: AttemptSummary["mode"] = "standard"): AttemptSummary => ({
  id: `${assessmentId}-${mode}-${pct}`,
  assessmentId,
  form: "A",
  mode,
  pct,
  passedGate: false,
  createdAt: 1
});

describe("gateScore (core base items only)", () => {
  it("excludes spiral-tail and stretch items but reports them", () => {
    const items = [
      { ok: true },
      { ok: true },
      { ok: false },
      { ok: true },
      { ok: false, sp: true },
      { ok: false, tr: "s" as const },
      { ok: true, tr: "s" as const }
    ];
    const g = gateScore(items);
    expect(g).toMatchObject({ score: 3, total: 4, pct: 0.75, excluded: { score: 1, total: 3 } });
  });
  it("a perfect core with failed spiral/stretch still passes; no core items gives 0", () => {
    expect(gateScore([{ ok: true }, { ok: true }, { ok: false, sp: true }, { ok: false, tr: "s" }]).pct).toBe(1);
    expect(gateScore([{ ok: true, sp: true }]).pct).toBe(0);
  });
});

describe("advisory gates", () => {
  const base = { subject: "test-prep" as const, units, role: "student" as const };
  it("locked normally; open with advisory warning when the runway is short", () => {
    const gating = { advisoryBelowWeeks: 6 };
    expect(open(resolveUnitAccess({ ...base, unitGating: gating }))).not.toContain("U2");
    expect(open(resolveUnitAccess({ ...base, unitGating: gating, weeksToTest: 8 }))).not.toContain("U2");
    const short = resolveUnitAccess({ ...base, unitGating: gating, weeksToTest: 4 });
    const u2 = short.find((u) => u.unitId === "U2");
    expect(u2).toMatchObject({ unlocked: true, reason: "advisory", advisory: true, blockedBy: ["U1"] });
  });
  it("a failed gate is also advisory; a staff 'locked' override still hard-locks", () => {
    const gating = { advisoryBelowWeeks: 6 };
    const failed = resolveUnitAccess({ ...base, unitGating: gating, weeksToTest: 3, attempts: [att("U1", 0.5)] });
    expect(failed.find((u) => u.unitId === "U2")?.reason).toBe("advisory");
    const locked = resolveUnitAccess({ ...base, unitGating: gating, weeksToTest: 3, overrides: [{ unitId: "U2", state: "locked", reason: "", updatedBy: null, updatedAt: 1 }] });
    expect(locked.find((u) => u.unitId === "U2")).toMatchObject({ unlocked: false, reason: "override-locked" });
  });
  it("never applies to standard courses or when advisoryBelowWeeks is unset", () => {
    expect(open(resolveUnitAccess({ ...base, weeksToTest: 1 }))).not.toContain("U2");
    const linear: AccessUnit[] = [1, 2, 3].map((n) => ({ id: `U${n}`, number: n }));
    const r = resolveUnitAccess({ subject: "math", units: linear, role: "student", unitGating: { advisoryBelowWeeks: 6 }, weeksToTest: 1 });
    expect(r.find((u) => u.unitId === "U3")?.unlocked).toBe(false);
  });
});

describe("diagnostic never unlocks when unlocksUnits is false", () => {
  it("diagnosticUnitPct is ignored; suggestions replace it", () => {
    const stats = { U1: { correct: 3, total: 3 }, U3: { correct: 2, total: 2 }, U6: { correct: 2, total: 4 } };
    expect(open(resolveUnitAccess({ subject: "test-prep", units, role: "student", diagnosticUnitPct: { U1: 1 }, diagnosticUnlocksUnits: false }))).not.toContain("U2");
    expect(open(resolveUnitAccess({ subject: "test-prep", units, role: "student", diagnosticUnitPct: { U1: 1 } }))).toContain("U2");
    expect(suggestTestOuts(stats, { diagnosticMinClusterItems: 3, diagnosticTestOutSuggestPct: 0.8 })).toEqual(["U1"]);
  });
});

describe("resolveSkillAccess", () => {
  const skills: AccessSkill[] = [
    { id: "U5.S1", unitId: "U5", earlyAccess: { prereqUnits: ["U1"] } },
    { id: "U5.S2", unitId: "U5" },
    { id: "U7.S1", unitId: "U7", earlyAccess: { prereqUnits: [] } },
    { id: "U9.S4", unitId: "U9", skillGate: { requiresUnits: ["U2", "U5", "U7"] } }
  ];
  const run = (attempts: AttemptSummary[] = [], role: "student" | "tutor" = "student", overrides: Parameters<typeof resolveUnitAccess>[0]["overrides"] = []) => {
    const input = { subject: "test-prep" as const, units, role, attempts, overrides };
    return Object.fromEntries(resolveSkillAccess({ ...input, skills, unitAccess: resolveUnitAccess(input) }).map((a) => [a.skillId, a])) as Record<string, ReturnType<typeof resolveSkillAccess>[number]>;
  };

  it("early-access skills open before their unit; others stay locked", () => {
    const r = run();
    expect(r["U5.S1"]).toMatchObject({ open: false, reason: "unit-locked" });
    expect(r["U7.S1"]).toMatchObject({ open: true, reason: "early-access" });
    const afterU1 = run([att("U1", 0.9)]);
    expect(afterU1["U5.S1"]).toMatchObject({ open: true, reason: "early-access" });
    expect(afterU1["U5.S2"]!.open).toBe(false);
  });

  it("the capstone needs U2, U5 and U7 even though its own unit is open", () => {
    const r = run([att("U8", 0.9)]);
    expect(r["U9.S4"]).toMatchObject({ open: false, reason: "skill-gate-pending", blockedBy: ["U2", "U5", "U7"] });
    const all = run([att("U8", 0.9), att("U1", 0.9), att("U2", 0.9), att("U3", 0.9), att("U4", 0.9), att("U5", 0.9), att("U6", 0.9), att("U7", 0.9)]);
    expect(all["U9.S4"]).toMatchObject({ open: true, reason: "unit-open" });
  });

  it("staff see everything; a locked override closes early access", () => {
    expect(run([], "tutor")["U9.S4"]!).toMatchObject({ open: true, reason: "staff" });
    const locked = run([att("U1", 0.9)], "student", [{ unitId: "U5", state: "locked", reason: "", updatedBy: null, updatedAt: 1 }]);
    expect(locked["U5.S1"]).toMatchObject({ open: false, reason: "override-locked" });
  });
});

describe("prerequisite cards", () => {
  const ids = ["h1", "h6", "h10b"];
  it("seen-state comes from concept rows at Stage >= 1 and Test-Out never sets it", () => {
    const mastery = [
      { conceptId: "sat.hack.h1", masteryStage: 1 as const },
      { conceptId: "sat.hack.h6", masteryStage: 0 as const },
      { conceptId: "alg.linear.solve_one_var", masteryStage: 3 as const }
    ];
    const seen = seenCardIds("sat.hack.", ids, mastery);
    expect([...seen]).toEqual(["h1"]);
    expect(missingCards(["h1", "h10b", "h6"], ids, seen)).toEqual(["h6", "h10b"]);
    expect(missingCards("all", ids, seen)).toEqual(["h6", "h10b"]);
    expect(missingCards(undefined, ids, seen)).toEqual([]);
  });
  it("cardSeenDelta yields a valid Stage 1 delta", () => {
    expect(cardSeenDelta("sat.hack.", "h6", 5, "U1.S1")).toMatchObject({ conceptId: "sat.hack.h6", masteryStage: 1, dueAt: null, lastSkillId: "U1.S1" });
  });
});
