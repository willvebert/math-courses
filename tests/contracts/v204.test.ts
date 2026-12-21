/** v2.0.4 §4.J–P contract guards: test-prep-only fields, cards, skill gates, goals, items_json extras. */
import { describe, expect, it } from "vitest";
import { AttemptItemSchema, CourseConfigSchema, GoalsSchema, StaffSetAccommodationRequestSchema, SurfaceSchema } from "@vdm/contracts";

const skill = (id: string, extra: Record<string, unknown> = {}) => ({ id, title: id, conceptId: "sat.test.concept", ...extra });
const unit = (id: string, number: number, skills: unknown[], prereqUnits?: string[]) => ({
  id,
  number,
  title: id,
  skills,
  ...(prereqUnits ? { prereqUnits } : {})
});
const cfg = (over: Record<string, unknown> = {}) => ({
  id: "tp-demo",
  title: "TP",
  subject: "test-prep",
  syncPrefix: "TPD",
  version: "1",
  units: [unit("U1", 1, [skill("U1.S1"), skill("U1.S2")], []), unit("U2", 2, [skill("U2.S1")], ["U1"])],
  ...over
});
const issues = (c: unknown) => {
  const r = CourseConfigSchema.safeParse(c);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe("v2.0.4 CourseConfig guards", () => {
  it("accepts a plain test-prep config and a fully extended one", () => {
    expect(issues(cfg())).toEqual([]);
    expect(
      issues(
        cfg({
          unitGating: { advisoryBelowWeeks: 6 },
          targetScore: { default: 700, min: 400, max: 800, step: 10, stretchThreshold: 650 },
          diagnostic: { enabled: true, assessmentId: "DIAG", seedsMastery: "provisional", unlocksUnits: false, adaptive: { stages: 2, routeAfter: 12, harderAtOrAbove: 7 } },
          features: { prereqCards: { seenConceptPrefix: "sat.hack.", cardIds: ["h1"] } },
          units: [
            unit("U1", 1, [skill("U1.S1", { teachesCards: ["h1"], tier: "core" }), skill("U1.S2", { requiresCards: ["h1"] })], []),
            unit("U2", 2, [skill("U2.S1", { earlyAccess: { prereqUnits: ["U1"] }, skillGate: { requiresUnits: ["U1"] }, tier: "stretch" })], ["U1"])
          ]
        })
      )
    ).toEqual([]);
  });

  it("rejects test-prep-only fields on other subjects", () => {
    const math = (over: Record<string, unknown>) => ({
      id: "alg1",
      title: "Algebra 1",
      subject: "math",
      syncPrefix: "ALG1",
      version: "1",
      units: [unit("U1", 1, [skill("U1.S1", over.skill as Record<string, unknown>)])],
      ...(over.top as Record<string, unknown>)
    });
    expect(issues(math({ skill: { tier: "stretch" } })).join()).toMatch(/tier is only allowed/);
    expect(issues(math({ skill: { earlyAccess: { prereqUnits: [] } } })).join()).toMatch(/earlyAccess is only allowed/);
    expect(issues(math({ top: { targetScore: { default: 5, min: 1, max: 9, step: 1, stretchThreshold: 3 } } })).join()).toMatch(/targetScore is only allowed/);
    expect(issues(math({ top: { unitGating: { advisoryBelowWeeks: 4 } } })).join()).toMatch(/advisoryBelowWeeks is only allowed/);
  });

  it("cards work for any subject but must resolve and have exactly one teaching skill", () => {
    const base = { id: "alg1", title: "A", subject: "math", syncPrefix: "ALG1", version: "1" };
    const ok = { ...base, features: { prereqCards: { seenConceptPrefix: "alg.card.", cardIds: ["c1"] } }, units: [unit("U1", 1, [skill("U1.S1", { teachesCards: ["c1"] })])] };
    expect(issues(ok)).toEqual([]);
    expect(issues({ ...ok, units: [unit("U1", 1, [skill("U1.S1", { requiresCards: ["zz"] })])] }).join()).toMatch(/Unknown card zz/);
    expect(issues({ ...ok, units: [unit("U1", 1, [skill("U1.S1", { teachesCards: ["c1"] }), skill("U1.S2", { teachesCards: ["c1"] })])] }).join()).toMatch(/already taught/);
    expect(issues({ ...ok, units: [unit("U1", 1, [skill("U1.S1")])] }).join()).toMatch(/no teaching skill/);
  });

  it("rejects unknown units, skill-gate deadlocks and adaptive diagnostics that unlock", () => {
    expect(issues(cfg({ units: [unit("U1", 1, [skill("U1.S1", { skillGate: { requiresUnits: ["U9"] } })], [])] })).join()).toMatch(/Unknown unit U9/);
    // U1.S1 requires U2 but U2 depends on U1 -> unreachable
    const dead = cfg({ units: [unit("U1", 1, [skill("U1.S1", { skillGate: { requiresUnits: ["U2"] } })], []), unit("U2", 2, [skill("U2.S1")], ["U1"])] });
    expect(issues(dead).join()).toMatch(/deadlock/);
    expect(issues(cfg({ diagnostic: { enabled: true, assessmentId: "DIAG", adaptive: { stages: 2, routeAfter: 12, harderAtOrAbove: 7 } } })).join()).toMatch(/unlocksUnits: false/);
  });
});

describe("v2.0.4 payloads", () => {
  it("sprint is a surface; items_json extras are optional", () => {
    expect(SurfaceSchema.safeParse("sprint").success).toBe(true);
    const base = { s: "U1.S1", sd: 1, a: "4", ok: true, ms: 1000 };
    expect(AttemptItemSchema.parse(base)).toMatchObject({ fl: false, err: "" });
    expect(AttemptItemSchema.parse({ ...base, sp: true, tr: "s", st: 2, mr: true })).toMatchObject({ sp: true, tr: "s", st: 2, mr: true });
    expect(AttemptItemSchema.safeParse({ ...base, tr: "x" }).success).toBe(false);
  });

  it("goals and accommodations validate", () => {
    expect(GoalsSchema.safeParse({ targetScore: 700, testDate: "2027-03-13", selfScore: 640, selfScoreAt: 1, selfDomainBars: { ALG: 5 } }).success).toBe(true);
    expect(GoalsSchema.safeParse({ targetScore: null, testDate: "13/03/2027", selfScore: null, selfScoreAt: null }).success).toBe(false);
    expect(GoalsSchema.safeParse({ targetScore: null, testDate: null, selfScore: null, selfScoreAt: null, selfDomainBars: { ALG: 9 } }).success).toBe(false);
    expect(StaffSetAccommodationRequestSchema.safeParse({ studentId: "s", timeMultiplier: 1.5 }).success).toBe(true);
    expect(StaffSetAccommodationRequestSchema.safeParse({ studentId: "s", timeMultiplier: 1.25 }).success).toBe(false);
  });
});
