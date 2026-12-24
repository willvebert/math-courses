/** Phase E gate: cumulative tests, the 45-item mock builder, diagnostic form and mock scoring (spec 06 §6, §9). */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../../courses/act-math/config.ts";
import { ACT_SKILLS, ACT_UNITS } from "../../courses/act-math/curriculum.ts";
import { isLate } from "../../courses/act-math/generators/late.ts";
import { engine, verifyItem } from "../../courses/act-math/engine.ts";
import { HARD_LATE_MIN, LATE_PLACES, STRATEGY_SKILLS, describeMock, estimateRange, rawToScale, scoreMock } from "../../courses/act-math/mocks.ts";
import { metaOf } from "../../courses/act-math/generators/kit.ts";

const byId = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
const SEEDS = Array.from({ length: 25 }, (_, i) => 31 + i * 7919);

const sig = (p: { promptText: string; promptLatex?: string | null; visual?: unknown }) => `${p.promptText}|${p.promptLatex ?? ""}|${JSON.stringify(p.visual)}`;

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
  it("puts at least four level 6 or 7 questions in the last seven scored places, and never repeats a question on a test", () => {
    for (let m = 1; m <= 6; m++) for (const form of ["A", "B", "C"]) for (const seed of SEEDS.slice(0, 10)) {
      const items = engine.generateAssessment(byId[`MOCK${m}`]!, form, seed, "exam").items;
      const scored = items.filter((i) => !i.unscored);
      expect(scored.slice(-LATE_PLACES).filter((i) => (i.problem.band as number) >= 6).length, `MOCK${m} ${form} ${seed}`).toBeGreaterThanOrEqual(HARD_LATE_MIN);
      expect(new Set(items.map((i) => sig(i.problem))).size, `MOCK${m} ${form} ${seed}`).toBe(45);
    }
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
  for (const [id, units, count, quota] of [
    ["CUM1", 4, 20, { U1: 7, U2: 6, U3: 7 }],
    ["CUM2", 7, 35, { U1: 6, U2: 6, U3: 6, U4: 6, U5: 6, U6: 5 }],
    ["CUM3", 9, 45, { U1: 6, U2: 6, U3: 6, U4: 6, U5: 6, U6: 6, U7: 6, U8: 3 }]
  ] as const) {
    it(`${id}: ${count} math questions shared across its units, fully mixed, deterministic, all verify`, () => {
      const a = byId[id]!;
      const g = engine.generateAssessment(a, "A", 42, "exam");
      expect(g.items).toHaveLength(count);
      expect(a.itemCount).toBe(count);
      const perUnit: Record<string, number> = {};
      for (const it of g.items) perUnit[it.problem.unit] = (perUnit[it.problem.unit] ?? 0) + 1;
      expect(perUnit).toEqual(quota);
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

describe("strategy questions", () => {
  it("stay off cumulative tests, mocks, placement and other units' checks", () => {
    expect([...STRATEGY_SKILLS]).toEqual(["U0.S1", "U0.S2", "U0.S3", "U0.S4", "U8.S2"]);
    for (const a of config.assessments) {
      for (const form of ["A", "B"]) for (const seed of SEEDS.slice(0, 4)) {
        for (const it of engine.generateAssessment(a, form, seed, "exam").items) {
          if (STRATEGY_SKILLS.has(it.problem.skillId)) expect(`${a.type} ${it.problem.unit}`, a.id).toBe(`unit ${a.unitId}`);
        }
      }
    }
  });
  it("never repeat a question anywhere on a cumulative test", () => {
    for (const id of ["CUM1", "CUM2", "CUM3"]) for (const seed of SEEDS) {
      const seen = engine.generateAssessment(byId[id]!, "A", seed, "exam").items.map((i) => sig(i.problem));
      expect(new Set(seen).size, `${id} ${seed}`).toBe(seen.length);
    }
  });
});

describe("8.2 full problems", () => {
  const seeds = Array.from({ length: 1000 }, (_, i) => 300 + i * 7919);
  it("make up about half of practice, at levels 5 to 7, with every type and at least 40 questions each", () => {
    const seen: Record<string, Set<string>> = {};
    let full = 0;
    for (const seed of seeds) {
      const p = engine.generate("U8.S2", seed, { surface: "study" });
      if (!isLate(p.variant)) continue;
      full++;
      expect(p.band).toBeGreaterThanOrEqual(5);
      (seen[p.variant as string] ??= new Set()).add(p.promptText);
    }
    expect(full / seeds.length).toBeGreaterThan(0.45);
    expect(full / seeds.length).toBeLessThan(0.55);
    expect(Object.keys(seen).sort()).toEqual(["limit", "limitMedian", "reciprocal", "rectangle", "sharedWork", "sumProduct"]);
    const count = (...ids: string[]): number => ids.reduce((n, id) => n + seen[id]!.size, 0);
    for (const type of [["rectangle"], ["limit", "limitMedian"], ["sharedWork"], ["reciprocal", "sumProduct"]]) expect(count(...type), type.join()).toBeGreaterThanOrEqual(40);
  });
  it("never appear on Drill, and share the Unit 8 check with strategy questions", () => {
    for (const seed of seeds) expect(isLate(engine.generate("U8.S2", seed, { surface: "drill" }).variant)).toBe(false);
    const unit8 = config.assessments.find((a) => a.type === "unit" && a.unitId === "U8")!;
    const items = seeds.slice(0, 60).flatMap((seed) => engine.generateAssessment(unit8, "A", seed, "exam").items).filter((i) => i.problem.skillId === "U8.S2");
    const full = items.filter((i) => isLate(i.problem.variant)).length / items.length;
    expect(full).toBeGreaterThan(0.35);
    expect(full).toBeLessThan(0.65);
  });
});

describe("diagnostic form", () => {
  it("is 32 items from the anchors outward, 6 of them geometry, deterministic, and every item verifies", () => {
    const g = engine.generateAssessment(byId.DIAG!, "A", 9, "exam");
    expect(g.items).toHaveLength(32);
    expect(g.items.filter((i) => i.problem.skillId.startsWith("U5.")).length).toBe(6);
    expect(g.items.slice(0, 8).map((i) => i.problem.skillId)).toEqual(["U1.S1", "U1.S1", "U2.S1", "U2.S1", "U5.S1", "U5.S1", "U7.S1", "U7.S1"]);
    expect(engine.generateAssessment(byId.DIAG!, "A", 9, "exam")).toEqual(g);
    for (let i = 1; i < g.items.length; i++) expect(g.items[i]!.problem.promptText).not.toBe(g.items[i - 1]!.problem.promptText);
    for (const it of g.items) expect(verifyItem(it.problem)).toBe(true);
    expect(metaOf(g.items[0]!.problem).level).toBeGreaterThanOrEqual(1);
  });
});
