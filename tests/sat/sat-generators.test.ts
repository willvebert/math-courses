/** S1b: the 23 Unit 0–3 generators: schema, determinism, independent verify(), drill rules and choice quality. */
import { describe, expect, it } from "vitest";
import type { ProblemObject, Surface } from "@vdm/contracts";
import { SATGridVal } from "../../courses/sat-math/sat-grid-val.ts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { FULL_VARIANT, HARD_VARIANT, STRATEGY_VARIANT, TEST_VARIANT, fullSeed, hardSeed, ownUnitSeed } from "../../courses/sat-math/generators/index.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";
import { config, UNIT_CHECK_DIST } from "../../courses/sat-math/config.ts";
import { engine, scorer, IMPLEMENTED_SKILLS, generateSkill, verifyItem } from "../../courses/sat-math/engine.ts";

const SURFACES: Surface[] = ["study", "drill", "exam", "print", "sprint"];
const SKILLS = SAT_SKILLS.filter((s) => IMPLEMENTED_SKILLS.has(s.id));
const SEEDS = Array.from({ length: 100 }, (_, i) => 1000 + i * 7919);
const tags = new Set(Object.keys(WATCHOUT_LABELS));
/** Wrong choices with no known mistake tag, or with no feedback sentence. */
const untagged = (p: ProblemObject): string[] =>
  (p.choices ?? []).filter((c) => !c.isCorrect && (!tags.has(c.misconceptionTag ?? "") || !c.feedback?.trim())).map((c) => `${c.label} [${c.misconceptionTag}] ${c.feedback}`);

describe("coverage", () => {
  it("implements all 56 skills", () => {
    expect(SAT_SKILLS).toHaveLength(56);
    for (const s of SAT_SKILLS) expect(IMPLEMENTED_SKILLS.has(s.id), s.id).toBe(true);
    expect(IMPLEMENTED_SKILLS.size).toBe(56);
  });
});

for (const skill of SKILLS) {
  describe(skill.id, () => {
    it("names the mistake behind every wrong choice on test-only questions too", () => {
      for (let i = 1; i <= 100; i++) {
        const seed = i * 65536;
        for (const [variant, s] of [[HARD_VARIANT, hardSeed(seed)], [TEST_VARIANT, seed], [FULL_VARIANT, fullSeed(seed)], [STRATEGY_VARIANT, ownUnitSeed(seed)]] as const) {
          const p = generateSkill(skill.id, s, { surface: "study", variant });
          expect(untagged(p), `${skill.id} ${variant} seed ${s} (${p.variant})`).toEqual([]);
        }
      }
    });

    it("passes the schema, verify() and quality rules on 100 seeds × every surface", () => {
      for (const seed of SEEDS) {
        for (const surface of SURFACES) {
          // Pacing questions appear on the exam surface only in their own unit check; elsewhere U0.S3 stands in.
          const p = generateSkill(skill.id, skill.id === "U0.S1" && surface === "exam" ? ownUnitSeed(seed) : seed, { surface });
          const where = `${skill.id} seed ${seed} ${surface} (${p.variant})`;
          expect(verifyItem(p), `verify ${where}\n${p.promptText}`).toBe(true);
          expect(p.skillId).toBe(skill.id);
          expect(p.conceptId).toBe(skill.conceptId);
          expect(p.band, where).toBeGreaterThanOrEqual(1);
          // Mode-driven no-calculator rule.
          if (surface === "drill") expect(p.allowedTools, where).toEqual([]);
          else expect(p.allowedTools, where).toEqual(["desmos", "reference-sheet"]);
          // Format follows the skill's drill mode.
          if (skill.drill === "sat_spr") expect(p.itemType, where).toBe("sat_spr");
          else expect(p.itemType, where).toBe("choice");
          expect(p.hints.length, where).toBeGreaterThan(0);
          expect(p.steps.length, where).toBeGreaterThan(0);
          for (const m of p.misconceptions) expect(tags.has(m.tag), `${where} tag ${m.tag}`).toBe(true);
          expect(untagged(p), where).toEqual([]);
          if (p.itemType === "sat_spr") {
            // The key fits the Bluebook box, scores itself, and no listed trap entry is accidentally right.
            expect(SATGridVal.isValid(p.answer.canonical), `${where} box ${p.answer.canonical}`).toBe(true);
            expect(SATGridVal.isCorrect(p.answer.canonical, [p.answer.canonical]), where).toBe(true);
            for (const m of p.misconceptions) expect(SATGridVal.isCorrect(m.match, [p.answer.canonical]), `${where} trap ${m.match}`).toBe(false);
          }
          // Faded steps and word scaffolds are desktop-only and appear only where the skill carries them.
          if (surface === "drill") {
            expect(p.fadedSteps, where).toBeNull();
            expect(p.wordScaffold, where).toBeNull();
          }
          if (!skill.faded) expect(p.fadedSteps, where).toBeNull();
          if (!skill.word) expect(p.wordScaffold, where).toBeNull();
        }
      }
    });

    it("is deterministic and the twin differs", () => {
      for (const seed of SEEDS.slice(0, 20)) {
        const a = generateSkill(skill.id, seed, { surface: "study" });
        expect(generateSkill(skill.id, seed, { surface: "study" })).toEqual(a);
        const t = engine.generateTwin(a);
        expect(t.promptText + JSON.stringify(t.visual) + (t.promptLatex ?? "")).not.toBe(a.promptText + JSON.stringify(a.visual) + (a.promptLatex ?? ""));
        expect(verifyItem(t)).toBe(true);
      }
    });

    it("varies: many distinct prompts and no single letter above 60% on choice items", () => {
      const prompts = new Set<string>();
      const letters: Record<string, number> = {};
      for (const seed of SEEDS) {
        const p = generateSkill(skill.id, seed, { surface: "study" });
        prompts.add(p.promptText + JSON.stringify(p.visual));
        if (p.itemType === "choice") letters[p.answer.canonical] = (letters[p.answer.canonical] ?? 0) + 1;
      }
      expect(prompts.size, "distinct prompts").toBeGreaterThanOrEqual(skill.id === "U0.S1" ? 3 : 20);
      const total = Object.values(letters).reduce((a, b) => a + b, 0);
      if (total >= 30) expect(Math.max(...Object.values(letters)) / total).toBeLessThanOrEqual(0.6);
    });

    it("emits scaffolds and faded steps on desktop where the skill carries them", () => {
      const items = SEEDS.map((s) => generateSkill(skill.id, s, { surface: "study" }));
      if (skill.faded) expect(items.some((p) => p.fadedSteps !== null)).toBe(true);
      if (skill.word) expect(items.some((p) => p.wordScaffold !== null)).toBe(true);
    });
  });
}

describe("verify() is not vacuous", () => {
  it("rejects a tampered key on every skill", () => {
    for (const skill of SKILLS) {
      let rejected = 0;
      for (const seed of SEEDS.slice(0, 10)) {
        const p = generateSkill(skill.id, seed, { surface: "study" });
        const bad = structuredClone(p);
        if (bad.choices) {
          // Move the key to a different choice.
          const wrongIdx = bad.choices.findIndex((c) => !c.isCorrect);
          bad.choices.forEach((c, i) => (c.isCorrect = i === wrongIdx));
          bad.answer.canonical = bad.choices[wrongIdx]!.id;
        } else {
          const n = Number(bad.answer.canonical);
          bad.answer.canonical = Number.isFinite(n) && /^-?\d+$/.test(bad.answer.canonical) ? String(n + 1) : "1/7";
        }
        if (!verifyItem(bad)) rejected++;
      }
      // The independent check must catch (nearly) every tampered item; U0.S1 scenarios are rule-keyed by label.
      expect(rejected, skill.id).toBeGreaterThanOrEqual(9);
    }
  });
});

describe("all 18 assessments", () => {
  const byId = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
  const FORMS = ["A", "B"] as const;
  const domainOf = (id: string) => SAT_SKILLS.find((s) => s.id === id)!.domain;

  it("the config declares 17 assessments", () => expect(config.assessments).toHaveLength(17));

  for (const a of config.assessments) {
    it(`${a.id}: deterministic, forms differ, every item verifies, no neighbouring duplicates`, () => {
      for (const form of FORMS) {
        const g = engine.generateAssessment(a, form, 42, "exam");
        expect(engine.generateAssessment(a, form, 42, "exam")).toEqual(g);
        expect(g.items.map((i) => i.index)).toEqual(g.items.map((_, i) => i + 1));
        for (const it of g.items) {
          expect(verifyItem(it.problem), `${a.id} ${form} #${it.index} ${it.problem.skillId}`).toBe(true);
          expect(it.problem.allowedTools).toEqual(["desmos", "reference-sheet"]);
        }
        const bySection = new Map<string, string[]>();
        for (const it of g.items) {
          const k = it.sectionId ?? "";
          bySection.set(k, [...(bySection.get(k) ?? []), it.problem.promptText + JSON.stringify(it.problem.visual)]);
        }
        for (const prompts of bySection.values()) for (let i = 1; i < prompts.length; i++) expect(prompts[i]).not.toBe(prompts[i - 1]);
      }
      expect(engine.generateAssessment(a, "A", 42, "exam")).not.toEqual(engine.generateAssessment(a, "B", 42, "exam"));
    });
  }

  it("unit checks follow the matrix distribution exactly and stay inside their unit", () => {
    for (const u of ["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]) {
      const a = byId[u]!;
      const g = engine.generateAssessment(a, "A", 7, "exam");
      expect(g.items.length, u).toBe(a.itemCount);
      const dist = UNIT_CHECK_DIST[u]!;
      for (const [skill, n] of dist) expect(g.items.filter((i) => i.problem.skillId === skill).length, `${u} ${skill}`).toBe(n);
    }
  });

  it("cumulative sprints cover many skills", () => {
    for (const id of ["CI1", "CI2"]) {
      const g = engine.generateAssessment(byId[id]!, "A", 3, "exam");
      expect(g.items).toHaveLength(22);
      expect(new Set(g.items.map((i) => i.problem.skillId)).size).toBeGreaterThanOrEqual(18);
    }
  });

  it("MOD1A stays at Level 1–3 and MOD2H at Band 6–7 (≥ 85% of items)", () => {
    for (const form of FORMS) {
      const easy = engine.generateAssessment(byId.MOD1A!, form, 11, "exam").items;
      expect(easy.filter((i) => (i.problem.band ?? 4) <= 3).length / easy.length).toBeGreaterThanOrEqual(0.85);
      const hard = engine.generateAssessment(byId.MOD2H!, form, 11, "exam").items;
      expect(hard.filter((i) => (i.problem.band ?? 4) >= 6).length / hard.length).toBeGreaterThanOrEqual(0.85);
    }
  });

  it("MOD1A has a real module's mix: 16 multiple choice and 6 typed", () => {
    for (const form of FORMS) for (const seed of [3, 11, 29, 57]) {
      const items = engine.generateAssessment(byId.MOD1A!, form, seed, "exam").items;
      expect(items.filter((i) => i.problem.itemType === "sat_spr")).toHaveLength(6);
      expect(items.filter((i) => i.problem.itemType === "choice")).toHaveLength(16);
    }
  });

  it("puts the similar-solids answer in every place about equally often", () => {
    const places = [0, 0, 0, 0];
    for (let seed = 1; seed <= 6000; seed++) {
      const p = generateSkill("U9.S4", seed, { surface: "study" });
      if (p.variant === "math-similar") places[p.choices!.findIndex((c) => c.isCorrect)]!++;
    }
    const total = places.reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(100);
    for (const n of places) expect(n / total).toBeGreaterThan(0.15);
  });

  for (const id of ["MOCK1", "MOCK2"]) {
    it(`${id}: 3 pools of 22 (M1, M2E, M2H) with the 15/15/7/7 domain mix and 33 MCQ / 11 SPR on every route`, () => {
      const g = engine.generateAssessment(byId[id]!, "A", 5, "exam");
      expect(g.items).toHaveLength(66);
      const sec = (s: string) => g.items.filter((i) => i.sectionId === s);
      expect([sec("M1").length, sec("M2E").length, sec("M2H").length]).toEqual([22, 22, 22]);
      for (const m2 of ["M2E", "M2H"]) {
        const route = [...sec("M1"), ...sec(m2)];
        const dom: Record<string, number> = {};
        for (const i of route) dom[domainOf(i.problem.skillId)] = (dom[domainOf(i.problem.skillId)] ?? 0) + 1;
        expect(dom).toEqual({ ALG: 15, ADV: 15, PSDA: 7, GEO: 7 });
        expect(route.filter((i) => i.problem.itemType === "sat_spr")).toHaveLength(11);
        expect(route.filter((i) => i.problem.itemType === "choice")).toHaveLength(33);
      }
      const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
      const band = (s: string) => mean(sec(s).map((i) => i.problem.band ?? 4));
      expect(band("M2H")).toBeGreaterThan(band("M2E") + 0.8);
      // Easy → hard inside each module.
      for (const s of ["M1", "M2E", "M2H"]) {
        const b = sec(s).map((i) => i.problem.band ?? 4);
        expect(b).toEqual([...b].sort((x, y) => x - y));
      }
    });
  }

  it("DIAG: 12 then 16 on either route, never META, routes at 7 of 12", () => {
    const g = engine.generateAssessment(byId.DIAG!, "A", 9, "exam");
    expect([g.items.filter((i) => i.sectionId === "S1").length, g.items.filter((i) => i.sectionId === "S2E").length, g.items.filter((i) => i.sectionId === "S2H").length]).toEqual([12, 16, 16]);
    for (const i of g.items) expect(domainOf(i.problem.skillId)).not.toBe("META");
    const out = (ok: boolean) => ({ assessmentId: "DIAG", completedSectionId: "S1", correct: ok ? 7 : 6, total: 12, outcomes: [] });
    expect(scorer.routeNextSection!(out(true))).toBe("S2H");
    expect(scorer.routeNextSection!(out(false))).toBe("S2E");
  });

  it("mock routing and scoring hooks", () => {
    const outcomes = (n: number, ok: boolean) => Array.from({ length: n }, () => ({ skillId: "U1.S1", ok }));
    expect(scorer.routeNextSection!({ assessmentId: "MOCK1", completedSectionId: "M1", correct: 22, total: 22, outcomes: outcomes(22, true) })).toBe("M2H");
    expect(scorer.routeNextSection!({ assessmentId: "MOCK1", completedSectionId: "M1", correct: 0, total: 22, outcomes: outcomes(22, false) })).toBe("M2E");
    const hi = scorer.scaledScore!({ assessmentId: "MOCK1", correct: 44, total: 44, outcomes: outcomes(44, true) })!;
    const lo = scorer.scaledScore!({ assessmentId: "MOCK1", correct: 0, total: 44, outcomes: outcomes(44, false) })!;
    expect(hi).toBeGreaterThan(lo);
    expect(hi).toBeLessThanOrEqual(800);
    expect(lo).toBeGreaterThanOrEqual(200);
  });
});

describe("source hygiene", () => {
  it("generators use no Math.random, eval or Function", async () => {
    const { readFileSync, readdirSync } = await import("node:fs");
    const dir = new URL("../../courses/sat-math/generators/", import.meta.url);
    for (const f of [...readdirSync(dir), "../assemble.ts", "../engine.ts"]) {
      const src = readFileSync(new URL(f, dir), "utf8");
      expect(src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""), f).not.toMatch(/Math\.random|\beval\(|new Function|\bFunction\(/);
    }
  });
});
