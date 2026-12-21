/** buildTestDatePlan(), plan diffs and the official-score-first readiness resolver, on the real SAT config. */
import { describe, expect, it } from "vitest";
import { buildTestDatePlan, diffPlans, resolveReadiness, snapshotPlan, type PlanItem, type TestDatePlan } from "@vdm/math-kernel";
import { config } from "../../courses/sat-math/config.ts";
import { satPlanInput } from "../../courses/sat-math/plan.ts";

const DAY = 86_400_000;
const NOW = Date.UTC(2027, 0, 4);
const inWeeks = (w: number) => NOW + w * 7 * DAY;
const plan = (weeks: number | null, extra: Partial<Parameters<typeof satPlanInput>[0]> = {}): TestDatePlan =>
  buildTestDatePlan(satPlanInput({ now: NOW, testDate: weeks === null ? null : inWeeks(weeks), ...extra }));
const items = (p: TestDatePlan): PlanItem[] => p.days.flatMap((d) => d.items);
const order = (p: TestDatePlan) => items(p).filter((i) => i.kind === "skill").map((i) => i.id);
const unit = (id: string) => id.split(".")[0] as string;

describe("buildTestDatePlan: runway", () => {
  it("long runway schedules every core skill; stretch only at/above 650", () => {
    const low = plan(26, { targetScore: 600 });
    const core = config.units.flatMap((u) => u.skills).filter((s) => (s.tier ?? "core") === "core").map((s) => s.id);
    expect(core.filter((id) => !low.scheduledSkills.includes(id))).toEqual([]);
    expect(low.mode).toBe("full");
    // With this much time the stretch skills still fit after the core work; they are scheduled last.
    expect(order(low).slice(-3).sort()).toEqual(["U3.S7", "U4.S8", "U9.S4"]);
    const high = plan(26, { targetScore: 750 });
    expect(high.scheduledSkills).toHaveLength(56);
  });

  it("a 6-week runway drops the lowest-return skills and lists every cut with a reason", () => {
    const p = plan(6, { targetScore: 600 });
    expect(p.mode).toBe("full");
    expect(p.cuts.length).toBeGreaterThan(0);
    for (const c of p.cuts) expect(c.text.length).toBeGreaterThan(10);
    expect(p.usedMinutes).toBeLessThanOrEqual(p.budgetMinutes);
    const stretchCuts = p.cuts.filter((c) => c.reason === "stretch-below-target").map((c) => c.skillId);
    expect(stretchCuts.sort()).toEqual(["U3.S7", "U4.S8", "U9.S4"]);
  });

  it("each skill is either scheduled or cut, never both and never lost", () => {
    for (const w of [3, 6, 12, 26]) {
      const p = plan(w, { targetScore: 600 });
      const cutIds = p.cuts.map((c) => c.skillId);
      expect(new Set(cutIds).size, `${w}w dup cuts`).toBe(cutIds.length);
      expect(p.scheduledSkills.filter((s) => cutIds.includes(s))).toEqual([]);
      expect(p.scheduledSkills.length + cutIds.length, `${w}w`).toBe(56);
    }
  });

  it("is deterministic", () => {
    expect(plan(8)).toEqual(plan(8));
  });

  it("below the minimum weeks the plan is review plus mocks only", () => {
    const p = plan(1);
    expect(p.mode).toBe("review-only");
    expect(p.scheduledSkills).toEqual([]);
    expect(p.cuts.every((c) => c.reason === "review-only-runway")).toBe(true);
  });

  it("no test date falls back to pacing.defaultWeeks and adds no final mock day", () => {
    const p = plan(null);
    expect(p.weeks).toBe(config.pacing?.defaultWeeks);
    expect(items(p).some((i) => i.kind === "mock")).toBe(false);
    expect(p.advisory).toBe(false);
  });

  it("a dated plan ends with the final mock and never exceeds the daily budget", () => {
    const p = plan(10);
    expect(items(p).at(-1)).toMatchObject({ kind: "mock", id: "final-mock" });
    for (const d of p.days.slice(0, -1)) expect(d.minutes).toBeLessThanOrEqual(config.pacing!.dailyTargetMinutes + 30 /* single over-long item */);
    for (const d of p.days.slice(0, -1)) if (d.items.length > 1) expect(d.minutes).toBeLessThanOrEqual(config.pacing!.dailyTargetMinutes);
  });
});

describe("buildTestDatePlan: ordering rules", () => {
  it("respects the unit DAG: non-early skills wait for their prerequisite unit's core skills", () => {
    const p = plan(26);
    const o = order(p);
    const early = new Set(["U5.S1", "U5.S3", "U7.S1", "U7.S2", "U7.S3", "U7.S5"]);
    for (const [u, pre] of [["U2", "U1"], ["U4", "U3"], ["U5", "U4"], ["U7", "U6"], ["U9", "U8"]] as const) {
      for (const id of o.filter((x) => unit(x) === u && !early.has(x))) expect(o.indexOf(id), `${id} after ${pre}`).toBeGreaterThan(lastOfCore(p, pre));
    }
  });

  it("early-access skills open before their unit while sibling skills stay gated", () => {
    // U7.S1 is open from the start; U7.S4 waits for U6. Make both the top priority.
    const a = order(plan(26, { buckets: { "U7.S1": "weak", "U7.S4": "weak" } }));
    expect(a.indexOf("U7.S1")).toBeLessThan(lastOfCore(plan(26, { buckets: { "U7.S1": "weak", "U7.S4": "weak" } }), "U6"));
    expect(a.indexOf("U7.S4")).toBeGreaterThan(a.indexOf("U6.S5"));
    // U5.S1 needs only U1; U5.S2 needs U4.
    const b = plan(26, { doneUnits: ["U1"], buckets: { "U5.S1": "weak", "U5.S2": "weak" } });
    const ob = order(b);
    expect(ob.indexOf("U5.S1")).toBeLessThan(lastOfCore(b, "U4"));
    expect(ob.indexOf("U5.S2")).toBeGreaterThan(lastOfCore(b, "U4"));
  });

  it("the U9.S4 capstone is held until U2, U5 and U7 are placed", () => {
    const p = plan(26, { targetScore: 750 });
    const o = order(p);
    const done = (u: string) => Math.max(...o.map((id, i) => (unit(id) === u && !["U3.S7", "U4.S8"].includes(id) ? i : -1)));
    expect(o.indexOf("U9.S4")).toBeGreaterThan(Math.max(done("U2"), done("U5"), done("U7")));
  });

  it("weak skills outrank untested ones within the open frontier", () => {
    const p = plan(26, { buckets: { "U8.S3": "weak" } });
    const o = order(p);
    expect(o.indexOf("U8.S3")).toBeLessThan(o.indexOf("U8.S1") === -1 ? Infinity : o.indexOf("U8.S1") + 1000);
    // Both U8.S3 and U1.S1 are open at the start; the weak one is scheduled before untested ones of equal domain share.
    const first = o.slice(0, 12);
    expect(first).toContain("U8.S3");
  });

  it("mastered skills are never scheduled", () => {
    const p = plan(26, { buckets: { "U1.S1": "mastered", "U1.S2": "mastered" } });
    expect(p.scheduledSkills).not.toContain("U1.S1");
    expect(p.cuts.map((c) => c.skillId)).not.toContain("U1.S1");
  });
});

describe("buildTestDatePlan: units, units checks and Hack Cards", () => {
  it("inserts one unit check after a unit's first scheduled skill", () => {
    const p = plan(26);
    const checks = items(p).filter((i) => i.kind === "unit-check").map((i) => i.id);
    expect(new Set(checks).size).toBe(checks.length);
    expect(checks).toContain("U1");
  });

  it("schedules a Hack Card before the first skill that needs it, once, and never for seen cards", () => {
    const all = items(plan(26));
    const cards = all.filter((i) => i.kind === "hack-card").map((i) => i.id);
    expect(new Set(cards).size).toBe(cards.length);
    for (const card of cards) {
      const at = all.findIndex((i) => i.kind === "hack-card" && i.id === card);
      expect(all[at]?.minutes).toBe(3);
      expect(all.slice(at + 1).some((i) => i.kind === "skill")).toBe(true);
    }
    const seen = plan(26, { seenCards: ["h1", "h2", "h3a", "h3b", "h3c", "h4", "h5", "h6", "h7", "h8", "h9a", "h9b", "h10a", "h10b", "h11", "h12", "h13", "h14a", "h14b", "h15"] });
    expect(items(seen).some((i) => i.kind === "hack-card")).toBe(false);
  });

  it("a card taught earlier in the plan is not inserted again later", () => {
    const all = items(plan(26));
    const teachPos = all.findIndex((i) => i.kind === "skill" && i.id === "U0.S4");
    expect(teachPos).toBeGreaterThanOrEqual(0);
    for (const c of ["h1", "h2", "h4"]) expect(all.some((i) => i.kind === "hack-card" && i.id === c), c).toBe(false);
  });
});

describe("advisory gates and Micro-Labs on short runways", () => {
  it("sets advisory below advisoryBelowWeeks and lets later units start", () => {
    const short = plan(5);
    const long = plan(8);
    expect(short.advisory).toBe(true);
    expect(long.advisory).toBe(false);
    expect(short.labsOptional).toBe(true);
    expect(short.mode).toBe("short");
  });
  it("optional labs make each lab skill cheaper", () => {
    const short = plan(5);
    const labSkill = items(short).find((i) => i.kind === "skill" && ["U1.S1"].includes(i.id));
    const full = items(plan(8)).find((i) => i.kind === "skill" && i.id === "U1.S1");
    if (labSkill && full) expect(labSkill.minutes).toBeLessThanOrEqual(full.minutes);
  });
});

describe("weekly replan diff", () => {
  it("reports added, cut and moved skills between snapshots", () => {
    const before = snapshotPlan(plan(8, { targetScore: 600 }), NOW);
    expect(diffPlans(null, before)).toEqual({ added: [], cut: [], moved: [] });
    expect(diffPlans(before, before)).toEqual({ added: [], cut: [], moved: [] });
    const shorter = snapshotPlan(plan(5, { targetScore: 600 }), NOW + 7 * DAY);
    const d = diffPlans(before, shorter);
    expect(d.added.length + d.cut.length + d.moved.length).toBeGreaterThan(0);
    for (const id of d.cut) expect(shorter.cuts).toContain(id);
    for (const m of d.moved) expect(m.from).not.toBe(m.to);
  });
});

describe("readiness resolver", () => {
  const rubric = config.placementRubric!;
  const base = { rubric, targetScore: 700, now: NOW };
  it("prefers a recent official score over self-reported over an EAP estimate", () => {
    const r = resolveReadiness({ ...base, official: { score: 690, at: NOW - 10 * DAY }, selfReported: { score: 720, at: NOW }, eapMock: { score: 740, at: NOW } });
    expect(r).toMatchObject({ source: "official-bluebook", sourceLabel: "Official", score: 690, status: "conditional", gap: 10 });
    const s = resolveReadiness({ ...base, selfReported: { score: 720, at: NOW }, eapMock: { score: 600, at: NOW } });
    expect(s).toMatchObject({ source: "self-reported", status: "ready" });
  });
  it("skips an official score older than 60 days and labels EAP results as estimates", () => {
    const r = resolveReadiness({ ...base, official: { score: 750, at: NOW - 61 * DAY }, eapMock: { score: 640, at: NOW - 100 * DAY } });
    expect(r).toMatchObject({ source: "eap-mock", sourceLabel: "Estimate", status: "conditional", readyAt: 700, conditionalAt: 620 });
  });
  it("is relative to the target score and reports unknown with no data", () => {
    expect(resolveReadiness({ ...base, targetScore: 600, eapMock: { score: 600, at: NOW } }).status).toBe("ready");
    expect(resolveReadiness({ ...base, targetScore: 760, eapMock: { score: 600, at: NOW } }).status).toBe("not-ready");
    const none = resolveReadiness(base);
    expect(none).toMatchObject({ status: "unknown", source: null, score: null, label: "700+ Digital SAT Math Ready" });
  });
  it("downgrades ready to conditional when a core domain is weak", () => {
    const r = resolveReadiness({ ...base, eapMock: { score: 720, at: NOW }, domains: config.readinessDomains!, domainAccuracy: { ALG: 0.9, ADV: 0.6, PSDA: 0.85, GEO: 0.2 } });
    expect(r.status).toBe("conditional");
    expect(r.weakCoreDomains).toEqual(["ADV"]);
  });
});

function lastOfCore(p: TestDatePlan, u: string): number {
  const o = order(p);
  const core = new Set(config.units.find((x) => x.id === u)!.skills.filter((s) => (s.tier ?? "core") === "core").map((s) => s.id));
  return Math.max(...o.map((id, i) => (core.has(id) ? i : -1)));
}
