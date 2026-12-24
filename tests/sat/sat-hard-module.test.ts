/** The level, area and format mix of every fixed-blueprint test (`01` §5A, `03` §4), and no test asks the same question twice. */
import { describe, expect, it, vi } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { config } from "../../courses/sat-math/config.ts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { engine, generateSkill, verifyItem } from "../../courses/sat-math/engine.ts";
import { HARD, HARD_PREFIX, HARD_SKILLS } from "../../courses/sat-math/generators/hard.ts";
import { TEST_VARIANT, hardSeed, isHardSeed, testSeed } from "../../courses/sat-math/generators/index.ts";
import { OWN_TOP, RESISTANT_SKILLS, TOP_TYPES, typeKey } from "../../courses/sat-math/top-types.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";

const FULL = ["MOCK1", "MOCK2"];
/** Tests that may use the reserved hard types. */
const WITH_HARD = [...FULL, "MOD2H"];
// These build hundreds of full tests, which is slow on a busy machine.
vi.setConfig({ testTimeout: 30_000 });
const FORMS = ["A", "B", "C"];
const SEEDS = [1, 7, 42, 101, 555, 999, 2024, 31337];
const ROW = new Map(SAT_SKILLS.map((s) => [s.id, s] as const));
const sig = (p: ProblemObject): string => p.promptText + JSON.stringify(p.visual);
const isHard = (p: ProblemObject): boolean => p.variant?.startsWith(HARD_PREFIX) ?? false;
const items = (id: string, form: string, seed: number, surface: "exam" | "print" = "exam") =>
  engine.generateAssessment(config.assessments.find((a) => a.id === id)!, form, seed, surface).items;
const hardItem = (id: string, k: number): ProblemObject => generateSkill(id, hardSeed(((k * 7919) % 65536) * 65536), { surface: "exam" });
const count = <T>(xs: T[], key: (x: T) => string): Record<string, number> => xs.reduce<Record<string, number>>((o, x) => ({ ...o, [key(x)]: (o[key(x)] ?? 0) + 1 }), {});

describe("hard module", () => {
  for (const id of FULL)
    it(`${id}: 12 places at levels 6–7, 10 at level 5, at least 4 calculator-resistant, 5 typed`, () => {
      for (const form of FORMS)
        for (const seed of SEEDS)
          for (const surface of ["exam", "print"] as const) {
            const all = items(id, form, seed, surface);
            const h = all.filter((i) => i.sectionId === "M2H").map((i) => i.problem);
            const where = `${id} ${form} ${seed} ${surface}`;
            const top = h.filter((p) => p.band! >= 6);
            expect(top.length, where).toBe(12);
            expect(h.filter((p) => p.band === 5).length, where).toBe(10);
            expect(h.filter((p) => p.band === 7).length, where).toBeGreaterThanOrEqual(3);
            expect(count(top, (p) => ROW.get(p.skillId)!.domain)).toEqual({ ALG: 4, ADV: 4, PSDA: 2, GEO: 2 });
            expect(count(h, (p) => ROW.get(p.skillId)!.domain)).toEqual({ ALG: 7, ADV: 8, PSDA: 3, GEO: 4 });
            expect(h.filter((p) => p.itemType === "sat_spr").length, where).toBe(5);
            expect(top.filter((p) => RESISTANT_SKILLS.has(p.skillId)).length, where).toBeGreaterThanOrEqual(4);
            // No two level 6–7 places use the same type of question.
            expect(new Set(top.map((p) => `${p.skillId} ${p.variant}`)).size, where).toBe(12);
            for (const i of all) if (i.sectionId === "M2E") expect(isHard(i.problem) || i.problem.band! > 5, where).toBe(false);
          }
    });

  it("every type gets used", () => {
    const used = new Set<string>();
    for (const id of FULL) for (const form of FORMS) for (let s = 1; s <= 12; s++) for (const i of items(id, form, s * 13)) if (isHard(i.problem)) used.add(i.problem.variant!);
    expect(used.size).toBe(HARD.length);
  });
});

const domains = (ps: ProblemObject[]) => count(ps, (p) => (p.skillId === "U9.S4" ? "GEO" : ROW.get(p.skillId)!.domain));
const typed = (ps: ProblemObject[]): number => ps.filter((p) => p.itemType === "sat_spr").length;
const rising = (ps: ProblemObject[]): boolean => ps.every((p, i) => i === 0 || p.band! >= ps[i - 1]!.band!);

describe("Module 1", () => {
  for (const id of FULL)
    it(`${id}: 10 at levels 1–3, 8 at levels 4–5, one level 6 per area, 6 typed`, () => {
      for (const form of FORMS)
        for (const seed of SEEDS)
          for (const surface of ["exam", "print"] as const) {
            const all = items(id, form, seed, surface);
            const m1 = all.filter((i) => i.sectionId === "M1").map((i) => i.problem);
            const where = `${id} ${form} ${seed} ${surface}`;
            const top = m1.filter((p) => p.band! >= 6);
            expect([m1.filter((p) => p.band! <= 3).length, m1.filter((p) => p.band === 4 || p.band === 5).length, top.length], where).toEqual([10, 8, 4]);
            expect(top.every((p) => p.band === 6 && !RESISTANT_SKILLS.has(p.skillId)), where).toBe(true);
            expect(domains(top), where).toEqual({ ALG: 1, ADV: 1, PSDA: 1, GEO: 1 });
            expect(domains(m1), where).toEqual({ ALG: 8, ADV: 7, PSDA: 4, GEO: 3 });
            expect(typed(m1), where).toBe(6);
            // The hard module does not ask a level 6 type again right after Module 1.
            const later = new Set(all.filter((i) => i.sectionId === "M2H" && i.problem.band! >= 6).map((i) => typeKey(i.problem as { skillId: string; variant: string })));
            for (const p of top) expect(later.has(typeKey(p as { skillId: string; variant: string })), where).toBe(false);
          }
    });
});

describe("placement test", () => {
  it("has 12 then 16 questions: 4 / 4 / 2 / 2 by area with 3 typed, then 4 / 4 / 4 / 4 with 4 typed, or 8 on the harder half", () => {
    for (const form of FORMS)
      for (const seed of SEEDS)
        for (const stage of ["S1", "S2E", "S2H"]) {
          const ps = items("DIAG", form, seed).filter((i) => i.sectionId === stage).map((i) => i.problem);
          expect(domains(ps), `${form} ${seed} ${stage}`).toEqual(stage === "S1" ? { ALG: 4, ADV: 4, PSDA: 2, GEO: 2 } : { ALG: 4, ADV: 4, PSDA: 4, GEO: 4 });
          expect(typed(ps), `${form} ${seed} ${stage}`).toBe({ S1: 3, S2E: 4, S2H: 8 }[stage]);
          if (stage !== "S2H") continue;
          expect(ps.every((p) => p.band! >= 5), `${form} ${seed}`).toBe(true);
          const area = (d: string) => ps.filter((p) => ROW.get(p.skillId)!.domain === d);
          expect(new Set(area("GEO").map((p) => p.skillId)).size, `${form} ${seed}`).toBe(4);
          expect(new Set(area("PSDA").map((p) => `${p.skillId} ${p.variant}`)).size, `${form} ${seed}`).toBe(4);
        }
  });
});

describe("Hard Module 2 Gauntlet", () => {
  it("is all level 6–7, 7 / 8 / 3 / 4 by area, 6 typed, 22 different types in rising order", () => {
    for (const form of FORMS)
      for (const seed of SEEDS)
        for (const surface of ["exam", "print"] as const) {
          const ps = items("MOD2H", form, seed, surface).map((i) => i.problem);
          const where = `${form} ${seed} ${surface}`;
          expect(ps.every((p) => p.band! >= 6), where).toBe(true);
          expect(ps.filter((p) => p.band === 7).length, where).toBeGreaterThanOrEqual(4);
          expect(domains(ps), where).toEqual({ ALG: 7, ADV: 8, PSDA: 3, GEO: 4 });
          expect(typed(ps), where).toBe(6);
          expect(new Set(ps.map((p) => `${p.skillId} ${p.variant}`)).size, where).toBe(22);
          for (const id of ["U3.S7", "U4.S8"]) expect(ps.some((p) => p.skillId === id), `${where} ${id}`).toBe(true);
          expect(rising(ps), where).toBe(true);
        }
  });
});

describe("the list of level 6–7 types", () => {
  it("matches what the skills really produce", () => {
    const found = new Set<string>();
    for (const s of SAT_SKILLS.filter((x) => x.band[1] >= 6))
      for (let k = 1; k <= 300; k++) {
        const p = generateSkill(s.id, testSeed(k * 7919), { surface: "exam", variant: TEST_VARIANT });
        if (p.band! >= 6) found.add(`${p.skillId} ${p.variant} ${p.band}`);
      }
    expect([...found].sort()).toEqual(OWN_TOP.map((t) => t.join(" ")).sort());
    expect(new Set(TOP_TYPES.map(typeKey)).size).toBe(HARD.length + OWN_TOP.length);
  });
});

describe("no repeats", () => {
  for (const a of config.assessments)
    it(`${a.id}: every question in the test is different`, () => {
      for (const form of FORMS)
        for (const seed of SEEDS) {
          const all = items(a.id, form, seed).map((i) => sig(i.problem));
          expect(new Set(all).size, `${form} ${seed}`).toBe(all.length);
        }
    });
});

describe("the 21 hard question types", () => {
  it("covers 15 level 6 and 6 level 7 types inside each skill's level range and format", () => {
    expect(count([...HARD], (h) => String(h.level))).toEqual({ 6: 15, 7: 6 });
    for (const h of HARD) expect(h.level, h.id).toBeLessThanOrEqual(ROW.get(h.skillId)!.band[1]);
  });

  it("verify by a second method, vary, and explain every wrong choice", () => {
    const seen = new Map<string, Set<string>>();
    const letters: Record<string, Record<string, number>> = {};
    for (const id of HARD_SKILLS)
      for (let k = 1; k <= 800; k++) {
        const p = hardItem(id, k);
        const text = p.promptText + JSON.stringify(p.steps) + JSON.stringify(p.choices);
        expect(verifyItem(p), `${p.variant} ${p.promptText}`).toBe(true);
        expect(p.band).toBe(HARD.find((h) => HARD_PREFIX + h.id === p.variant)!.level);
        expect(p.itemType).toBe(ROW.get(id)!.drill === "sat_spr" ? "sat_spr" : "choice");
        expect(text, p.variant!).not.toMatch(/approach|Desmos|\+ -|- -|NaN|undefined/);
        for (const c of p.choices ?? []) if (!c.isCorrect) expect(c.feedback.length).toBeGreaterThan(10);
        for (const t of [...(p.choices ?? []).map((c) => c.misconceptionTag), ...p.misconceptions.map((m) => m.tag)]) if (t) expect(t in WATCHOUT_LABELS, t).toBe(true);
        seen.set(p.variant!, (seen.get(p.variant!) ?? new Set()).add(sig(p)));
        if (p.choices) (letters[p.variant!] ??= {})[p.answer.canonical] = (letters[p.variant!]![p.answer.canonical] ?? 0) + 1;
      }
    expect(seen.size).toBe(HARD.length);
    for (const [k, s] of seen) expect(s.size, k).toBeGreaterThanOrEqual(60);
    for (const [k, l] of Object.entries(letters)) {
      const n = Object.values(l);
      expect(Math.max(...n) / n.reduce((a, b) => a + b, 0), k).toBeLessThanOrEqual(0.62);
    }
  });

  it("rejects a wrong key", () => {
    for (const id of HARD_SKILLS)
      for (let k = 1; k <= 60; k++) {
        const p = structuredClone(hardItem(id, k));
        if (p.choices) {
          const wrong = p.choices.findIndex((c) => !c.isCorrect);
          p.choices.forEach((c, i) => (c.isCorrect = i === wrong));
          p.answer.canonical = p.choices[wrong]!.id;
        } else p.answer.canonical = p.answer.canonical.includes("/") ? "1/997" : String(Number(p.answer.canonical) + 1);
        expect(verifyItem(p), p.variant!).toBe(false);
      }
  });

  it("post-test review rebuilds them, and a retry keeps the type with new numbers", () => {
    for (const id of WITH_HARD)
      for (const { problem } of items(id, "B", 42).filter((i) => isHard(i.problem))) {
        expect(engine.generate(problem.skillId, problem.seed, { surface: "exam" })).toEqual(problem);
        const again = engine.generateTwin(problem);
        expect(again.variant).toBe(problem.variant);
        expect(sig(again)).not.toBe(sig(problem));
      }
  });

  it("stay out of practice, drills and every test but the mocks, the final and the Gauntlet", () => {
    for (const id of HARD_SKILLS) for (const surface of ["study", "drill", "sprint", "print"] as const) for (let k = 1; k <= 20; k++) expect(isHard(generateSkill(id, hardSeed(k * 65536), { surface })), `${id} ${surface}`).toBe(false);
    for (const a of config.assessments.filter((x) => !WITH_HARD.includes(x.id))) for (const seed of SEEDS) for (const i of items(a.id, "A", seed)) expect(isHardSeed(i.problem.seed)).toBe(false);
  });
});
