/** Phase E gate: cumulative tests, the 45-item mock builder, diagnostic form and mock scoring (spec 06 §6, §9). */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../../courses/act-math/config.ts";
import { ACT_SKILLS, ACT_UNITS } from "../../courses/act-math/curriculum.ts";
import { engine, verifyItem } from "../../courses/act-math/engine.ts";
import { describeMock, estimateRange, rawToScale, scoreMock } from "../../courses/act-math/mocks.ts";
import { metaOf } from "../../courses/act-math/generators/kit.ts";

const byId = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
const SEEDS = Array.from({ length: 25 }, (_, i) => 31 + i * 7919);

describe("mock builder", () => {
  const bp = config.mockBlueprint!;
  it("builds 41 scored + 4 unscored items with category counts equal to the blueprint, on 25 seeds x 6 mocks", () => {
    const log: string[] = [];
    for (let m = 1; m <= 6; m++) {
      for (const seed of SEEDS) {
        const g = engine.generateAssessment(byId[`MOCK${m}`]!, "A", seed, "exam");
        expect(g.items).toHaveLength(45);
        const d = describeMock(g.items);
        expect(d.scored).toBe(41);
        expect(d.unscored).toBe(4);
        expect(d.byCategory, `MOCK${m} seed ${seed}`).toEqual(bp.byCategory);
        expect(d.modeling, `modeling MOCK${m} seed ${seed}`).toBeGreaterThanOrEqual(bp.minModeling);
        expect(d.modeling).toBeLessThanOrEqual(bp.targetModeling[1]);
        for (const [skill, n] of Object.entries(d.perSkill)) expect(n, skill).toBeLessThanOrEqual(4);
        log.push(`${m}:${seed}:${d.modeling}`);
      }
    }
    writeFileSync(process.env.MOCK_OUT ?? "/dev/null", log.join("\n"));
  });
  it("numbers items 1-45, puts unscored items among them, and never uses a META skill", () => {
    const g = engine.generateAssessment(byId.MOCK1!, "A", 5, "exam");
    expect(g.items.map((i) => i.index)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
    expect(g.items.filter((i) => i.unscored)).toHaveLength(4);
    for (const it of g.items) expect(ACT_SKILLS.find((s) => s.id === it.problem.skillId)!.cat).not.toBe("META");
  });
  it("is deterministic, and differs by form, seed and mock number", () => {
    const a = engine.generateAssessment(byId.MOCK1!, "A", 11, "exam");
    expect(engine.generateAssessment(byId.MOCK1!, "A", 11, "exam")).toEqual(a);
    expect(engine.generateAssessment(byId.MOCK1!, "B", 11, "exam")).not.toEqual(a);
    expect(engine.generateAssessment(byId.MOCK1!, "A", 12, "exam")).not.toEqual(a);
    expect(engine.generateAssessment(byId.MOCK2!, "A", 11, "exam")).not.toEqual(a);
  });
  it("verifies every item, uses letters A-D with one key, and never repeats a prompt back to back", () => {
    for (const seed of SEEDS.slice(0, 8)) {
      const g = engine.generateAssessment(byId.MOCK3!, "A", seed, "exam");
      g.items.forEach((it, i) => {
        expect(verifyItem(it.problem)).toBe(true);
        expect(it.problem.choices!.map((c) => c.id)).toEqual(["A", "B", "C", "D"]);
        expect(it.problem.choices!.filter((c) => c.isCorrect)).toHaveLength(1);
        expect(it.problem.allowedTools).toEqual(["desmos"]);
        if (i > 0) expect(it.problem.promptText).not.toBe(g.items[i - 1]!.problem.promptText);
      });
    }
  });
  it("orders difficulty easy to hard by third without being strictly sorted", () => {
    const early: number[] = [], middle: number[] = [], late: number[] = [];
    let inversions = 0, total = 0;
    for (const seed of SEEDS) {
      const items = engine.generateAssessment(byId.MOCK4!, "A", seed, "exam").items.filter((i) => !i.unscored);
      items.forEach((it, i) => {
        const b = it.problem.band as number;
        (i < 14 ? early : i < 28 ? middle : late).push(b);
        if (i > 0 && b < (items[i - 1]!.problem.band as number)) inversions++;
        total++;
      });
    }
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(mean(early)).toBeLessThan(mean(middle));
    expect(mean(middle)).toBeLessThan(mean(late));
    expect(inversions / total).toBeGreaterThan(0.05);
  });
  it("spreads unscored items over the form and keeps the key letter even", () => {
    const where = new Set<number>();
    const key: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    let n = 0;
    for (const seed of SEEDS) {
      for (const it of engine.generateAssessment(byId.MOCK5!, "A", seed, "exam").items) {
        if (it.unscored) where.add(it.index);
        key[it.problem.answer.canonical as string]!++;
        n++;
      }
    }
    expect(where.size).toBeGreaterThan(25);
    for (const l of Object.keys(key)) expect(key[l]! / n, l).toBeGreaterThanOrEqual(0.2);
    for (const l of Object.keys(key)) expect(key[l]! / n, l).toBeLessThanOrEqual(0.32);
  });
});

describe("mock scoring", () => {
  it("never counts unscored items", () => {
    const g = engine.generateAssessment(byId.MOCK1!, "A", 3, "exam");
    const allRight = Object.fromEntries(g.items.map((i) => [i.index, i.problem.answer.canonical as string]));
    expect(scoreMock(g.items, allRight)).toBe(41);
    const onlyUnscored = Object.fromEntries(g.items.filter((i) => i.unscored).map((i) => [i.index, i.problem.answer.canonical as string]));
    expect(scoreMock(g.items, onlyUnscored)).toBe(0);
    const blank: Record<number, string | null> = Object.fromEntries(g.items.map((i) => [i.index, null]));
    expect(scoreMock(g.items, blank)).toBe(0);
  });
  it("converts raw to scale with the average table or a form's own table, and ranges are +/-2 within 1-36", () => {
    expect(rawToScale(25)).toBe(25);
    expect(rawToScale(41)).toBe(36);
    expect(rawToScale(21)).toBe(21);
    expect(rawToScale(21, "R4A")).toBe(21);
    expect(rawToScale(22, "J08")).toBe(23);
    expect(rawToScale(22, "A1D")).toBe(22);
    expect(rawToScale(22, "UNKNOWN")).toBe(22);
    expect(estimateRange(25)).toEqual([23, 27]);
    expect(estimateRange(0)).toEqual([1, 3]);
    expect(estimateRange(41)).toEqual([34, 36]);
  });
});

describe("cumulative tests", () => {
  for (const [id, units] of [["CUM1", 4], ["CUM2", 7], ["CUM3", 9]] as const) {
    it(`${id}: 5 items per unit over ${units} units, fully mixed, deterministic, all verify`, () => {
      const a = byId[id]!;
      const g = engine.generateAssessment(a, "A", 42, "exam");
      expect(g.items).toHaveLength(units * 5);
      expect(a.itemCount).toBe(units * 5);
      const perUnit: Record<string, number> = {};
      for (const it of g.items) perUnit[it.problem.unit] = (perUnit[it.problem.unit] ?? 0) + 1;
      expect(Object.keys(perUnit)).toEqual(expect.arrayContaining(ACT_UNITS.slice(0, units).map((u) => u.id)));
      for (const n of Object.values(perUnit)) expect(n).toBe(5);
      for (let i = 1; i < g.items.length; i++) {
        expect(g.items[i]!.problem.promptText).not.toBe(g.items[i - 1]!.problem.promptText);
        expect(g.items[i]!.problem.skillId).not.toBe(g.items[i - 1]!.problem.skillId);
      }
      expect(engine.generateAssessment(a, "A", 42, "exam")).toEqual(g);
      expect(engine.generateAssessment(a, "B", 42, "exam")).not.toEqual(g);
      for (const it of g.items) expect(verifyItem(it.problem)).toBe(true);
      // Fully mixed: not grouped by unit.
      const units3 = g.items.map((i) => i.problem.unit);
      let runs = 1;
      for (let i = 1; i < units3.length; i++) if (units3[i] !== units3[i - 1]) runs++;
      expect(runs).toBeGreaterThan(units * 2);
    });
  }
});

describe("diagnostic form", () => {
  it("is 30 items from the anchors outward, deterministic, and every item verifies", () => {
    const g = engine.generateAssessment(byId.DIAG!, "A", 9, "exam");
    expect(g.items).toHaveLength(30);
    expect(g.items.slice(0, 8).map((i) => i.problem.skillId)).toEqual(["U1.S1", "U1.S1", "U2.S1", "U2.S1", "U5.S1", "U5.S1", "U7.S1", "U7.S1"]);
    expect(engine.generateAssessment(byId.DIAG!, "A", 9, "exam")).toEqual(g);
    for (let i = 1; i < g.items.length; i++) expect(g.items[i]!.problem.promptText).not.toBe(g.items[i - 1]!.problem.promptText);
    for (const it of g.items) expect(verifyItem(it.problem)).toBe(true);
    expect(metaOf(g.items[0]!.problem).level).toBeGreaterThanOrEqual(1);
  });
});
