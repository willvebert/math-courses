/** Test-taking questions teach (lessons, practice, own unit check) and never count on any other test. */
import { describe, expect, it, vi } from "vitest";
import type { ProblemObject, Surface } from "@vdm/contracts";
import { buildUnitSpiralTail, retakeForm } from "@vdm/math-kernel";
import { config } from "../../courses/sat-math/config.ts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { engine, generateSkill, verifyItem } from "../../courses/sat-math/engine.ts";

// These build hundreds of full tests, which is slow on a busy machine.
vi.setConfig({ testTimeout: 30_000 });
const FORMS = ["A", "B", "C"];
const SEEDS = [3, 42, 101, 999];
const TRIAGE = ["U2.S5", "U4.S7", "U9.S4"];
const LEVEL: Record<string, number> = { "U2.S5": 5, "U4.S7": 5, "U9.S4": 6 };
const isStrategy = (p: ProblemObject): boolean =>
  p.skillId === "U0.S1" || (TRIAGE.includes(p.skillId) && !/^(math|hard)-/.test(p.variant ?? "")) || (p.skillId === "U8.S5" && p.variant === "mode");
const build = (id: string, form: string, seed: number, surface: Surface = "exam") =>
  engine.generateAssessment(config.assessments.find((a) => a.id === id)!, form, seed, surface).items;
const NOT_UNIT = config.assessments.filter((a) => a.type !== "unit").map((a) => a.id);

describe("strategy questions stay off tests", () => {
  for (const id of NOT_UNIT) {
    it(`${id}: only math questions, on the exam and print surfaces`, () => {
      for (const form of FORMS)
        for (const seed of SEEDS)
          for (const surface of ["exam", "print"] as const)
            for (const it of build(id, form, seed, surface)) expect(isStrategy(it.problem), `${id} ${form} ${seed} ${it.problem.promptText}`).toBe(false);
    });
  }

  it("review questions added to unit checks are math", () => {
    for (const a of config.assessments.filter((x) => x.type === "unit" && x.spiralTailCount > 0)) {
      const no = config.units.find((u) => u.id === a.unitId)!.number;
      const prior = config.units.filter((u) => u.number < no).flatMap((u) => u.skills.map((s) => ({ skillId: s.id, unitId: u.id })));
      for (let k = 1; k <= 20; k++)
        for (const t of buildUnitSpiralTail({ courseId: config.id, assessmentId: a.id, form: retakeForm(k), priorCandidates: prior, skills: {}, count: 3, now: 0 }))
          expect(isStrategy(engine.generate(t.skillId, t.seed, { surface: "exam" })), `${a.id} ${t.skillId}`).toBe(false);
    }
  });
});

describe("strategy questions stay for teaching", () => {
  it("practice, drill, sprint and print keep them", () => {
    for (const id of ["U0.S1", ...TRIAGE])
      for (const surface of ["study", "drill", "sprint", "print"] as const)
        // The 9.4 capstone also practices full problems, except on phone drills (see `sat-capstone.test.ts`).
        if (id !== "U9.S4" || surface === "drill") for (let s = 0; s < 40; s++) expect(isStrategy(generateSkill(id, s * 7919, { surface })), `${id} ${surface}`).toBe(true);
    expect(Array.from({ length: 60 }, (_, s) => generateSkill("U8.S5", s * 7919, { surface: "study" })).some(isStrategy)).toBe(true);
  });

  it("each skill's own unit check keeps them", () => {
    for (const [unit, id] of [["U0", "U0.S1"], ["U2", "U2.S5"], ["U4", "U4.S7"]] as const)
      for (const form of FORMS)
        for (const seed of SEEDS) {
          const mine = build(unit, form, seed).filter((i) => i.problem.skillId === id);
          expect(mine.length).toBeGreaterThan(0);
          for (const i of mine) expect(isStrategy(i.problem), `${unit} ${form} ${seed}`).toBe(true);
        }
    expect(SEEDS.flatMap((seed) => FORMS.flatMap((f) => build("U8", f, seed))).some((i) => isStrategy(i.problem))).toBe(true);
  });
});

describe("the math questions", () => {
  it("verify, keep their level, vary, and explain every wrong choice", () => {
    for (const id of TRIAGE) {
      const kinds = new Map<string, Set<string>>();
      const letters: Record<string, number> = {};
      for (let s = 0; s < 800; s++) {
        const p = generateSkill(id, s * 1024 + 12, { surface: "exam" });
        expect(p.variant, id).toMatch(/^math-/);
        expect(verifyItem(p), `${id} ${p.promptText}`).toBe(true);
        expect(p.band).toBe(LEVEL[id]);
        expect(p.promptText).not.toMatch(/approach|Desmos|\+ -|- -|NaN|undefined/);
        for (const c of p.choices ?? []) if (!c.isCorrect) expect(c.feedback.length).toBeGreaterThan(10);
        kinds.set(p.variant!, (kinds.get(p.variant!) ?? new Set()).add(p.promptText));
        letters[p.answer.canonical] = (letters[p.answer.canonical] ?? 0) + 1;
      }
      expect(kinds.size, id).toBeGreaterThanOrEqual(5);
      for (const [k, prompts] of kinds) expect(prompts.size, k).toBeGreaterThanOrEqual(40);
      expect(Math.max(...Object.values(letters)) / 800, id).toBeLessThanOrEqual(0.6);
    }
  });

  it("rejects a wrong key", () => {
    for (const id of TRIAGE)
      for (let s = 0; s < 60; s++) {
        const p = structuredClone(generateSkill(id, s * 1024 + 12, { surface: "exam" }));
        const wrong = p.choices!.findIndex((c) => !c.isCorrect);
        const meta = p.answer.meta as { value: string };
        meta.value = `${Number(meta.value.split("/")[0]) + 1}`;
        expect(verifyItem(p), `${id} value`).toBe(false);
        p.choices!.forEach((c, i) => (c.isCorrect = i === wrong));
        expect(verifyItem(p), `${id} key`).toBe(false);
      }
  });
});

describe("rebuilding a question", () => {
  it("post-test review rebuilds every test question from its skill and seed", () => {
    for (const a of config.assessments)
      for (const form of FORMS)
        for (const { problem } of build(a.id, form, 42)) expect(engine.generate(problem.skillId, problem.seed, { surface: "exam" })).toEqual(problem);
  });

  it("a retry keeps its kind", () => {
    for (const id of TRIAGE) {
      expect(isStrategy(engine.generateTwin(generateSkill(id, 5, { surface: "exam" })))).toBe(false);
      expect(isStrategy(engine.generateTwin(generateSkill(id, 1024 + 7, { surface: "exam" })))).toBe(true);
    }
  });
});

describe("a test does not lean on one kind of math question", () => {
  it("no kind of math question repeats inside a module", () => {
    for (const id of ["MOCK1", "MOCK2", "FINAL", "MOD2H", "CI2"])
      for (const form of FORMS)
        for (const seed of SEEDS) {
          const bySkill = new Map<string, string[]>();
          for (const i of build(id, form, seed)) {
            if (!i.problem.variant?.startsWith("math-")) continue;
            const key = `${i.sectionId}|${i.problem.skillId}`;
            bySkill.set(key, [...(bySkill.get(key) ?? []), i.problem.variant]);
          }
          for (const [key, list] of bySkill) expect(new Set(list).size, `${id} ${form} ${seed} ${key}`).toBe(list.length);
        }
  });

  it("Cumulative Sprint 1 asks each of its 22 skills once", () => {
    const ids = build("CI1", "A", 3).map((i) => i.problem.skillId);
    expect(new Set(ids).size).toBe(22);
    expect(SAT_SKILLS.filter((s) => /^U[0-3]\./.test(s.id) && s.id !== "U0.S1").every((s) => ids.includes(s.id))).toBe(true);
  });
});
