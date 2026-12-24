/** Phase A gate: the ACT v2 config, curriculum and watch-outs agree with each other and with the platform contract (spec 06 §10–11). */
import { describe, expect, it } from "vitest";
import { CourseConfigSchema } from "@vdm/contracts";
import { resolveReadiness } from "@vdm/math-kernel";
import { ACT_SKILLS, ACT_SKILL_IDS, ACT_UNITS, unitOfSkill } from "../../courses/act-math/curriculum.ts";
import { WATCHOUT_LABELS, WATCHOUT_TAGS } from "../../courses/act-math/watchouts.ts";
import { buildConfigInput, config } from "../../courses/act-math/config.ts";

const count = <T,>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length;

describe("ACT v2 curriculum counts (spec 03)", () => {
  it("has 9 units, 46 skills and unique ids in order", () => {
    expect(ACT_UNITS).toHaveLength(9);
    expect(ACT_SKILLS).toHaveLength(46);
    expect(new Set(ACT_SKILL_IDS).size).toBe(46);
    expect(config.units.flatMap((u) => u.skills.map((s) => s.id))).toEqual(ACT_SKILL_IDS);
    expect(ACT_UNITS.map((u) => u.skills.length)).toEqual([4, 7, 5, 7, 6, 6, 4, 5, 2]);
  });
  it("has the stated tier, lesson, lab and foundation counts", () => {
    expect(["Core", "Support", "Watch", "Meta"].map((t) => count(ACT_SKILLS, (s) => s.tier === t))).toEqual([34, 4, 2, 6]);
    expect(count(ACT_SKILLS, (s) => s.foundation)).toBe(10);
    expect(count(ACT_SKILLS, (s) => s.lesson === "Full")).toBe(24);
    expect(count(ACT_SKILLS, (s) => s.lesson === "Lean")).toBe(22);
    const labs = ACT_SKILLS.flatMap((s) => (s.lab ? [s.lab] : []));
    expect(labs).toHaveLength(21);
    expect(new Set(labs).size).toBe(21);
  });
  it("matches the study-day budget", () => {
    expect(ACT_UNITS.reduce((n, u) => n + u.estDays, 0)).toBe(39.5);
    for (const u of ACT_UNITS) expect(u.skills.reduce((n, s) => n + s.estDays, 0)).toBeCloseTo(u.estDays, 5);
  });
  it("uses unique concept ids", () => {
    expect(new Set(ACT_SKILLS.map((s) => s.conceptId)).size).toBe(46);
  });
});

describe("skill prerequisite graph (spec 03 §3)", () => {
  it("has at most 3 prerequisites, all earlier in order (so acyclic)", () => {
    const pos = new Map(ACT_SKILL_IDS.map((id, i) => [id, i] as const));
    for (const s of ACT_SKILLS) {
      expect(s.prereq.length, s.id).toBeLessThanOrEqual(3);
      for (const p of s.prereq) expect(pos.get(p) as number, `${s.id} <- ${p}`).toBeLessThan(pos.get(s.id) as number);
    }
  });
  it("is carried into the config", () => {
    const byId = new Map(config.units.flatMap((u) => u.skills).map((s) => [s.id, s] as const));
    for (const s of ACT_SKILLS) expect(byId.get(s.id)?.prereqSkills ?? [], s.id).toEqual([...s.prereq]);
  });
  it("rejects a forward or unknown prerequisite", () => {
    const input = buildConfigInput() as { units: Array<{ skills: Array<{ id: string; prereqSkills?: string[] }> }> };
    const u1 = input.units[1]!.skills[0]!;
    u1.prereqSkills = ["U1.S2"];
    expect(CourseConfigSchema.safeParse(input).success).toBe(false);
    u1.prereqSkills = ["U9.S9"];
    expect(CourseConfigSchema.safeParse(input).success).toBe(false);
  });
});

describe("watch-outs (spec 03 §5)", () => {
  it("has 74 labels, all non-empty", () => {
    expect(WATCHOUT_TAGS).toHaveLength(74);
    for (const t of WATCHOUT_TAGS) expect(WATCHOUT_LABELS[t].length, t).toBeGreaterThan(20);
  });
  it("covers every trap and unit default, and every label is used", () => {
    const used = new Set<string>();
    for (const s of ACT_SKILLS) for (const t of s.traps) { expect(t in WATCHOUT_LABELS, `${s.id} ${t}`).toBe(true); used.add(t); }
    for (const u of ACT_UNITS) { expect(u.defaultWatchOuts).toHaveLength(3); for (const t of u.defaultWatchOuts) { expect(t in WATCHOUT_LABELS, `${u.id} ${t}`).toBe(true); used.add(t); } }
    expect([...WATCHOUT_TAGS].filter((t) => !used.has(t))).toEqual([]);
  });
});

describe("assessments (spec 03 §6)", () => {
  const byType = (t: string) => config.assessments.filter((a) => a.type === t);
  it("configures 9 gates, 1 diagnostic, 3 cumulative tests, 6 mocks and a tutor-opened Final (37 with Forms A/B and 8 Test-Outs)", () => {
    expect(byType("unit")).toHaveLength(9);
    expect(byType("diagnostic")).toHaveLength(1);
    expect(byType("checkin")).toHaveLength(3);
    expect(byType("mock-exam")).toHaveLength(6);
    expect(byType("unit").length * 2 + 8 + 1 + 3 + 6 + byType("final").length).toBe(37);
    expect(byType("final").map((a) => [a.id, a.staffGated])).toEqual([["FINAL", true]]);
    expect(byType("mock-exam").every((a) => !a.staffGated)).toBe(true);
  });
  it("makes each mock and the Final 45 items with one 50-minute section and a 1–36 scale", () => {
    for (const m of [...byType("mock-exam"), ...byType("final")]) {
      expect(m.itemCount).toBe(45);
      expect(m.sections).toHaveLength(1);
      expect(m.timeLimitMinutes).toBe(50);
      expect(m.scoreScale).toMatchObject({ min: 1, max: 36, scoredCount: 41 });
    }
  });
  it("gates are 10 items with a 2-item spiral tail from U2 on", () => {
    for (const a of byType("unit")) {
      expect(a.itemCount).toBe(10);
      expect(a.spiralTailCount).toBe(a.unitId === "U0" || a.unitId === "U1" ? 0 : 2);
    }
  });
});

describe("scoring and mocks (spec 04 §1, 06 §1)", () => {
  const sc = config.scoring!;
  it("has 42-entry non-decreasing tables, the default within 1 of the per-form range", () => {
    expect(Object.keys(sc.rawToScaleDefault)).toHaveLength(42);
    expect(Object.keys(sc.rawToScaleByForm).sort()).toEqual(["A1D", "J08", "R4A"]);
    for (let r = 0; r <= 41; r++) {
      const vals = Object.values(sc.rawToScaleByForm).map((t) => t[String(r)] as number);
      const d = sc.rawToScaleDefault[String(r)] as number;
      expect(d, `raw ${r}`).toBeGreaterThanOrEqual(Math.min(...vals) - 1);
      expect(d, `raw ${r}`).toBeLessThanOrEqual(Math.max(...vals) + 1);
    }
  });
  it("mock blueprint sums to 41 and models at least 9", () => {
    expect(Object.values(config.mockBlueprint!.byCategory).reduce((a, b) => a + b, 0)).toBe(41);
    expect(config.mockBlueprint!.minModeling).toBe(9);
  });
  it("rejects a decreasing scale and a blueprint that does not sum", () => {
    const input = buildConfigInput() as { scoring: { rawToScaleDefault: Record<string, number> }; mockBlueprint: { byCategory: Record<string, number> } };
    input.scoring.rawToScaleDefault = { ...input.scoring.rawToScaleDefault, "20": 40 };
    expect(CourseConfigSchema.safeParse(input).success).toBe(false);
    const input2 = buildConfigInput() as { mockBlueprint: { byCategory: Record<string, number> } };
    input2.mockBlueprint.byCategory = { ...input2.mockBlueprint.byCategory, N: 6 };
    expect(CourseConfigSchema.safeParse(input2).success).toBe(false);
  });
});

describe("platform contract fit", () => {
  it("folds tiers: Core and Meta core, Support and Watch stretch", () => {
    const byId = new Map(config.units.flatMap((u) => u.skills).map((s) => [s.id, s] as const));
    for (const s of ACT_SKILLS) expect(byId.get(s.id)?.tier, s.id).toBe(s.tier === "Support" || s.tier === "Watch" ? "stretch" : "core");
    for (const s of ACT_SKILLS) expect(byId.get(s.id)?.sourceTier, s.id).toBe(s.tier.toLowerCase());
  });
  it("never lets the diagnostic unlock units, and uses ACT letters A–D", () => {
    expect(config.diagnostic).toMatchObject({ unlocksUnits: false, seedsMastery: "provisional" });
    expect(config.scoring?.letterStyle).toBe("AD");
  });
  it("reaches the readiness resolver with an official ACT practice score first", () => {
    const now = Date.now();
    const r = resolveReadiness({ rubric: config.placementRubric!, targetScore: 28, now, official: { score: 27, at: now }, eapMock: { score: 20, at: now } });
    expect(r).toMatchObject({ source: "official-act-practice", sourceLabel: "Official", status: "conditional", gap: 1 });
  });
});

/**
 * The spec's unit-level `prereqUnits` are placeholders. These skill prerequisites cross into a unit the placeholder
 * does not require. Replace this list (it should become empty) when the owner's unit map lands.
 */
export const UNIT_MAP_GAPS = [
  "U4.S5<-U3.S5(U3)",
  "U5.S2<-U1.S4(U1)",
  "U5.S3<-U1.S3(U1)",
  "U5.S6<-U2.S2(U2)",
  "U6.S3<-U4.S3(U4)",
  "U7.S2<-U2.S2(U2)",
  "U8.S2<-U0.S1(U0)"
];
describe("placeholder unit map", () => {
  it("lists exactly the known gaps against the skill graph", () => {
    const reach = (from: string, seen = new Set<string>()): Set<string> => {
      for (const p of ACT_UNITS.find((u) => u.id === from)!.prereqUnits) if (!seen.has(p)) { seen.add(p); reach(p, seen); }
      return seen;
    };
    const gaps: string[] = [];
    for (const s of ACT_SKILLS) {
      const u = unitOfSkill(s.id);
      const ok = reach(u);
      for (const p of s.prereq) { const pu = unitOfSkill(p); if (pu !== u && !ok.has(pu)) gaps.push(`${s.id}<-${p}(${pu})`); }
    }
    expect(gaps.sort()).toEqual([...UNIT_MAP_GAPS].sort());
  });
});
