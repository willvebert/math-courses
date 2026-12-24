/** Phase F gate: unscored items in the exam machine, mock scaling, readiness resolver, test-date plan and pace review for ACT. */
import { describe, expect, it } from "vitest";
import { defineCourse, emptySyncStateV2 } from "@vdm/contracts";
import { buildTestDatePlan, resolveReadiness } from "@vdm/math-kernel";
import { config } from "../../courses/act-math/config.ts";
import { engine, scorer } from "../../courses/act-math/engine.ts";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { actPlanInput } from "../../courses/act-math/plan.ts";
import { PACE_CHECKPOINTS, paceSummary, planAdherence, attemptPlan } from "../../courses/act-math/attempt-plan.ts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { initialState, scoreExam, setAnswer, start, submit } from "../../packages/core/exam/machine.ts";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const NOW = Date.UTC(2027, 0, 4);
const DAY = 86_400_000;
// The cartridge entry point imports lab chunks (TSX), so the tests assemble the same module from its parts.
const act = defineCourse({ config, engine, scorer, lessons: () => Promise.resolve({}) });

function mock(id: string) {
  const state = emptySyncStateV2();
  const boot = emptyBootstrapCache();
  const access = computeAccess(config, "student", boot, state);
  return buildExam({ module: act, assessment: config.assessments.find((a) => a.id === id)!, mode: "standard", form: "A", state, access, now: NOW });
}

describe("mock through the exam machine", () => {
  it("serves 45 items in one timed section and carries the unscored flag", () => {
    const spec = mock("MOCK1");
    expect(spec.items).toHaveLength(45);
    expect(spec.items.filter((i) => i.unscored)).toHaveLength(4);
    expect(spec.sections).toHaveLength(1);
    expect(spec.sections[0]!.timeLimitMs).toBe(50 * 60_000);
    expect(spec.sections[0]!.allowedTools).toEqual(["desmos"]);
  });
  it("scores 41 for a perfect run, counts only scored items, and still records all 45", () => {
    const spec = mock("MOCK2");
    let st = start(spec, initialState(spec), NOW);
    for (const it of spec.items) st = setAnswer(st, it.index, it.problem.answer.canonical as string);
    const r = scoreExam(spec, submit(st, NOW + 1000), act.scorer);
    expect(r.total).toBe(41);
    expect(r.score).toBe(41);
    expect(r.items).toHaveLength(45);
    expect(r.scaledScore).toBe(36);
  });
  it("ignores correct answers on unscored items and converts raw with the average table", () => {
    const spec = mock("MOCK3");
    let st = start(spec, initialState(spec), NOW);
    for (const it of spec.items) if (it.unscored) st = setAnswer(st, it.index, it.problem.answer.canonical as string);
    const r = scoreExam(spec, submit(st, NOW + 1000), act.scorer);
    expect(r.score).toBe(0);
    expect(r.total).toBe(41);
    expect(r.scaledScore).toBe(1);
    // 25 of the 41 scored items correct maps to 25 on the average table.
    let st2 = start(spec, initialState(spec), NOW);
    let n = 0;
    for (const it of spec.items) {
      if (it.unscored) st2 = setAnswer(st2, it.index, it.problem.answer.canonical as string);
      else if (n++ < 25) st2 = setAnswer(st2, it.index, it.problem.answer.canonical as string);
    }
    const r2 = scoreExam(spec, submit(st2, NOW + 1000), act.scorer);
    expect(r2.score).toBe(25);
    expect(r2.scaledScore).toBe(25);
  });
  it("does not change scoring for unit checks and returns no scaled score outside mocks", () => {
    const spec = mock("U1");
    expect(spec.items.some((i) => i.unscored)).toBe(false);
    let st = start(spec, initialState(spec), NOW);
    for (const it of spec.items) st = setAnswer(st, it.index, it.problem.answer.canonical as string);
    const r = scoreExam(spec, submit(st, NOW + 1000), act.scorer);
    expect(r.total).toBe(spec.items.length);
    expect(r.scaledScore).toBeNull();
  });
});

describe("readiness resolver on the ACT rubric (06 §8)", () => {
  const rubric = config.placementRubric!;
  const base = { rubric, targetScore: 27, now: NOW };
  it("prefers a fresh official practice score over a mock estimate", () => {
    const r = resolveReadiness({ ...base, official: { score: 28, at: NOW - 10 * DAY }, eapMock: { score: 20, at: NOW - DAY } });
    expect(r).toMatchObject({ status: "ready", sourceLabel: "Official", score: 28 });
  });
  it("falls back to the latest mock, labelled Estimate, when the official score is older than 60 days", () => {
    const r = resolveReadiness({ ...base, official: { score: 30, at: NOW - 61 * DAY }, eapMock: { score: 26, at: NOW - DAY } });
    expect(r.sourceLabel).toBe("Estimate");
    expect(r.status).toBe("conditional");
    expect(r.score).toBe(26);
  });
  it("says there is nothing to go on with no score", () => {
    const r = resolveReadiness(base);
    expect(r.status).toBe("unknown");
    expect(r.score).toBeNull();
  });
  it("flags weak core categories from per-category accuracy", () => {
    const r = resolveReadiness({ ...base, eapMock: { score: 29, at: NOW }, domains: config.readinessDomains, domainAccuracy: { N: 0.9, A: 0.5, F: 0.9, G: 0.9, S: 0.9, IES: 0.9 } });
    expect(r.weakCoreDomains).toEqual(["A"]);
  });
});

describe("test-date plan on the ACT config", () => {
  const plan = (weeks: number, target = 24, extra = {}) => buildTestDatePlan(actPlanInput({ now: NOW, testDate: NOW + weeks * 7 * DAY, targetScore: target, ...extra }));
  it("is deterministic and schedules or cuts every skill exactly once", () => {
    for (const w of [2, 4, 8, 16]) {
      const p = plan(w);
      expect(plan(w)).toEqual(p);
      const cut = new Set(p.cuts.map((c) => c.skillId));
      for (const s of ACT_SKILLS) expect(p.scheduledSkills.includes(s.id) !== cut.has(s.id), `${w}w ${s.id}`).toBe(true);
      expect(p.usedMinutes).toBeLessThanOrEqual(p.budgetMinutes);
    }
  });
  it("keeps Support and Watch skills for stretch targets and puts the strategy unit first", () => {
    const low = plan(6, 24);
    const stretch = ACT_SKILLS.filter((s) => s.tier === "Support" || s.tier === "Watch").map((s) => s.id);
    expect(low.cuts.filter((c) => c.reason === "stretch-below-target").map((c) => c.skillId).sort()).toEqual([...stretch].sort());
    const first = low.days.flatMap((d) => d.items).find((i) => i.kind === "skill")!;
    expect(first.id.startsWith("U0.") || first.id.startsWith("U1.")).toBe(true);
    const high = plan(26, 33);
    for (const id of stretch) expect(high.scheduledSkills).toContain(id);
  });
  it("studies weak skills before untested ones within a unit's runway", () => {
    const buckets = { "U2.S4": "weak" as const, "U2.S5": "mastered" as const };
    const p = plan(8, 24, { buckets });
    const order = p.days.flatMap((d) => d.items).filter((i) => i.kind === "skill").map((i) => i.id);
    expect(p.scheduledSkills).not.toContain("U2.S5");
    expect(order.indexOf("U2.S4")).toBeLessThan(order.indexOf("U2.S3") === -1 ? 999 : order.indexOf("U2.S3") + 1);
  });
});

describe("pace review and plan adherence", () => {
  it("compares median time with the position budget by band", () => {
    const rows = Array.from({ length: 45 }, (_, i) => ({ position: i + 1, ms: (i < 14 ? 50 : i < 28 ? 130 : 40) * 1000 }));
    const [early, middle, late] = paceSummary(rows);
    expect(early).toMatchObject({ band: "early", items: 14, medianSeconds: 50, budget: 50, ratio: 1 });
    expect(middle!.ratio).toBeCloseTo(2, 5);
    expect(late!.ratio).toBeCloseTo(0.5, 5);
    expect(paceSummary(rows, 2)[0]!.budget).toBe(100);
    expect(paceSummary([])[0]!.medianSeconds).toBeNull();
    expect(PACE_CHECKPOINTS[3]!.minutes).toBe(50);
  });
  it("treats within two questions of the plan as followed", () => {
    const plan = attemptPlan(25, 0.85);
    expect(planAdherence(plan, 25)).toEqual({ followed: true, over: 0 });
    expect(planAdherence(plan, 27).followed).toBe(true);
    expect(planAdherence(plan, 41)).toEqual({ followed: false, over: 16 });
  });
});

describe("ACT Final", () => {
  it("is built and scored like a mock, on its own questions", () => {
    const final = mock("FINAL");
    expect(final.items).toHaveLength(45);
    expect(final.items.filter((i) => i.unscored)).toHaveLength(4);
    expect(scorer.scaledScore!({ assessmentId: "FINAL", correct: 30, total: 41, outcomes: [] })).toBe(scorer.scaledScore!({ assessmentId: "MOCK1", correct: 30, total: 41, outcomes: [] }));
    const sig = (id: string) => mock(id).items.map((i) => i.problem.seed).join();
    expect(sig("FINAL")).not.toBe(sig("MOCK1"));
  });
});
