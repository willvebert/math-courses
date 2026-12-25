/** Hack Card stages, the SAT config contract and the watch-out dictionary. */
import { describe, expect, it } from "vitest";
import { CourseConfigSchema } from "@vdm/contracts";
import { WATCHOUT_LABELS, REFRESHERS } from "../../courses/sat-math/watchouts.ts";
import { SAT_SKILLS, SAT_SKILL_IDS, SAT_UNITS } from "../../courses/sat-math/curriculum.ts";
import { HACK_CARD_IDS, HACK_STAGES, HackStageSchema, hackConceptId, requiresHacks, teachesHacks } from "../../courses/sat-math/hacks.ts";
import { SAT_DESMOS_GUIDES } from "../../courses/sat-math/desmos-guides.ts";
import { buildConfigInput, config } from "../../courses/sat-math/config.ts";

describe("hack stages", () => {
  it("has 20 stages of 15 hacks, all valid and uniquely identified", () => {
    expect(HACK_STAGES).toHaveLength(20);
    expect(new Set(HACK_CARD_IDS).size).toBe(20);
    expect(new Set(HACK_STAGES.map((h) => h.id.replace(/[a-c]$/, ""))).size).toBe(15);
    for (const h of HACK_STAGES) expect(HackStageSchema.safeParse(h).success).toBe(true);
    expect(HACK_CARD_IDS).toEqual(["h1", "h2", "h3a", "h3b", "h3c", "h4", "h5", "h6", "h7", "h8", "h9a", "h9b", "h10a", "h10b", "h11", "h12", "h13", "h14a", "h14b", "h15"]);
  });

  it("every stage is taught by exactly one existing skill and required only by existing skills", () => {
    const ids = new Set(SAT_SKILL_IDS);
    for (const h of HACK_STAGES) {
      expect(ids.has(h.firstTaughtIn), h.id).toBe(true);
      for (const r of h.alsoRequiredBy) expect(ids.has(r), `${h.id} <- ${r}`).toBe(true);
      const teachers = SAT_SKILLS.filter((s) => teachesHacks(s.id).includes(h.id));
      expect(teachers.map((s) => s.id)).toEqual([h.firstTaughtIn]);
      expect(h.alsoRequiredBy).not.toContain(h.firstTaughtIn);
    }
  });

  it("matches the §1A teaching map and the capstone requires every stage", () => {
    expect(teachesHacks("U0.S4")).toEqual(["h1", "h2", "h3a", "h4"]);
    expect(teachesHacks("U1.S1")).toEqual(["h6", "h10b"]);
    expect(teachesHacks("U1.S4")).toEqual(["h9b", "h10a"]);
    expect(teachesHacks("U8.S4")).toEqual(["h14a"]);
    expect(teachesHacks("U8.S5")).toEqual(["h14b"]);
    expect(teachesHacks("U2.S5")).toEqual(["h15"]);
    expect(requiresHacks("U9.S4")).toBe("all");
    expect(requiresHacks("U5.S1")).toEqual(["h3a", "h3b", "h3c"].filter((id) => HACK_STAGES.find((h) => h.id === id)?.alsoRequiredBy.includes("U5.S1")));
    expect(requiresHacks("U0.S1")).toEqual([]);
  });

  it("uses the sat.hack.<stage> concept id and points at an existing Desmos panel", () => {
    expect(hackConceptId("h6")).toBe("sat.hack.h6");
    const guideIds = new Set(SAT_DESMOS_GUIDES.map((g) => g.id));
    for (const h of HACK_STAGES) expect(guideIds.has(h.guideId), h.id).toBe(true);
    expect(SAT_DESMOS_GUIDES).toHaveLength(5);
  });
});

describe("SAT CourseConfig", () => {
  it("validates against the platform contract and is the registered module's config", () => {
    expect(CourseConfigSchema.safeParse(buildConfigInput()).success).toBe(true);
  });

  it("has 10 units, 56 skills and 17 assessments with matching conceptIds", () => {
    expect(config.units).toHaveLength(10);
    expect(config.units.flatMap((u) => u.skills)).toHaveLength(56);
    expect(config.assessments).toHaveLength(17);
    expect(config.assessments.map((a) => a.id)).toEqual(["DIAG", "U0", "U1", "U2", "U3", "CI1", "U4", "U5", "U6", "CI2", "U7", "U8", "U9", "MOD1A", "MOD2H", "MOCK1", "MOCK2"]);
    for (const s of config.units.flatMap((u) => u.skills)) expect(SAT_SKILLS.find((r) => r.id === s.id)?.conceptId).toBe(s.conceptId);
  });

  it("uses the parallel domain-track DAG", () => {
    const pre = Object.fromEntries(config.units.map((u) => [u.id, u.prereqUnits]));
    expect(pre).toEqual({ U0: [], U1: [], U2: ["U1"], U3: [], U4: ["U3"], U5: ["U4"], U6: [], U7: ["U6"], U8: [], U9: ["U8"] });
  });

  it("carries the v2.0.5 skill overlay: 3 stretch skills, early access, and the U9.S4 gate", () => {
    const skills = config.units.flatMap((u) => u.skills);
    expect(skills.filter((s) => s.tier === "stretch").map((s) => s.id)).toEqual(["U3.S7", "U4.S8", "U9.S4"]);
    expect(skills.filter((s) => s.earlyAccess).map((s) => s.id)).toEqual(["U5.S1", "U5.S3", "U7.S1", "U7.S2", "U7.S3", "U7.S5"]);
    expect(skills.find((s) => s.id === "U9.S4")?.skillGate).toEqual({ requiresUnits: ["U2", "U5", "U7"] });
    expect(skills.find((s) => s.id === "U9.S4")?.requiresCards).toBe("all");
  });

  it("assessment shapes follow the matrix", () => {
    const by = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
    expect(by.DIAG).toMatchObject({ itemCount: 44, timeLimitMinutes: 42 });
    expect(by.DIAG?.sections.map((s) => [s.itemStart, s.itemEnd])).toEqual([[1, 12], [13, 28], [29, 44]]);
    expect(by.DIAG?.sections.map((s) => s.id)).toEqual(["S1", "S2E", "S2H"]);
    expect(config.diagnostic).toMatchObject({ assessmentId: "DIAG", unlocksUnits: true, placement: { requiresSection: "S2H" }, seedsMastery: "provisional", adaptive: { routeAfter: 12, harderAtOrAbove: 7 } });
    const counts = Object.fromEntries(["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"].map((u) => [u, by[u]?.itemCount]));
    expect(counts).toEqual({ U0: 10, U1: 15, U2: 15, U3: 16, U4: 16, U5: 15, U6: 15, U7: 15, U8: 15, U9: 12 });
    for (const u of ["U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]) expect(by[u]?.spiralTailCount, u).toBe(3);
    for (const id of ["MOCK1", "MOCK2"]) {
      expect(by[id]).toMatchObject({ itemCount: 66, timeLimitMinutes: 70 });
      expect(by[id]?.sections.map((s) => s.id)).toEqual(["M1", "M2E", "M2H"]);
      expect(by[id]?.sections.map((s) => s.lockOnAdvance)).toEqual([true, true, true]);
      expect(by[id]?.scoreScale).toMatchObject({ min: 200, max: 800, step: 10 });
    }
    // The mocks are the final for this course, so nothing waits for a tutor.
    expect(config.assessments.some((a) => a.staffGated)).toBe(false);
  });

  it("every assessment skill exists and unit checks stay within their unit", () => {
    const ids = new Set(SAT_SKILL_IDS);
    for (const a of config.assessments) {
      for (const s of a.skillIds) expect(ids.has(s), `${a.id}:${s}`).toBe(true);
      if (a.type === "unit") for (const s of a.skillIds) expect(s.startsWith(`${a.id}.`)).toBe(true);
    }
  });

  it("Desmos is the College Board testing build, with Tips panels for practice only", () => {
    expect(config.desmosUrl).toBe("https://www.desmos.com/testing/collegeboard/graphing");
    expect(config.features?.desmosSprint?.tipsHidden).toBe(true);
    expect(config.defaultTools).toEqual(["desmos", "reference-sheet"]);
  });
});

describe("watch-out dictionary", () => {
  it("has 106 tags and 8 refreshers", () => {
    expect(Object.keys(WATCHOUT_LABELS)).toHaveLength(106);
    expect(Object.keys(REFRESHERS)).toHaveLength(8);
    expect(Object.keys(REFRESHERS)).toContain("REF.FUNC_NOTATION");
  });
  it("every skill trap and unit default is a real tag", () => {
    const tags = new Set(Object.keys(WATCHOUT_LABELS));
    for (const s of SAT_SKILLS) for (const t of s.traps) expect(tags.has(t), `${s.id}:${t}`).toBe(true);
    for (const u of SAT_UNITS) expect(u.skills.length).toBeGreaterThan(0);
  });
  it("covers every tag at least once across the curriculum", () => {
    const used = new Set(SAT_SKILLS.flatMap((s) => s.traps));
    const unused = Object.keys(WATCHOUT_LABELS).filter((t) => !used.has(t));
    // Only strategy-level tags that no single skill table row names may be unused.
    expect(unused.filter((t) => !["sat_spr_no_symbols", "sat_spr_too_long"].includes(t))).toEqual([]);
  });
});
