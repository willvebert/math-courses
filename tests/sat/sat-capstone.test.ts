/** Lesson 9.4 practices full multi-step problems beside its strategy questions; no other test changes. */
import { describe, expect, it, vi } from "vitest";
import katex from "katex";
import type { ProblemObject } from "@vdm/contracts";
import { config } from "../../courses/sat-math/config.ts";
import { engine, generateSkill, verifyItem } from "../../courses/sat-math/engine.ts";
import { FULL_TYPES } from "../../courses/sat-math/generators/capstone.ts";
import { FULL_VARIANT, fullSeed, isFullSeed, testSeed } from "../../courses/sat-math/generators/index.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";

vi.setConfig({ testTimeout: 30_000 });
const ID = "U9.S4";
const GEOMETRY = ["circle", "solid", "triangle", "similar", "tangent"].map((k) => `math-${k}`);
const NEW = FULL_TYPES.map((t) => `math-${t.id}`);
const isFull = (p: ProblemObject): boolean => p.variant?.startsWith("math-") ?? false;
const full = (k: number, surface: "study" | "exam" = "exam"): ProblemObject => generateSkill(ID, fullSeed(k * 65536), { surface, variant: FULL_VARIANT });
const items = (id: string, form: string, seed: number, surface: "exam" | "print") => engine.generateAssessment(config.assessments.find((a) => a.id === id)!, form, seed, surface).items.map((i) => i.problem);

describe("lesson 9.4 practice", () => {
  it("gives about two full problems for every strategy question, and uses all ten types and all five strategy questions", () => {
    const ps = Array.from({ length: 3000 }, (_, k) => generateSkill(ID, k * 7919 + 1, { surface: "study" }));
    const share = ps.filter(isFull).length / ps.length;
    expect(share).toBeGreaterThan(0.63);
    expect(share).toBeLessThan(0.7);
    expect(new Set(ps.filter(isFull).map((p) => p.variant))).toEqual(new Set([...GEOMETRY, ...NEW]));
    expect(new Set(ps.filter((p) => !isFull(p)).map((p) => p.variant)).size).toBe(5);
    for (const p of ps) expect(p.promptText).not.toMatch(/70 minutes/);
  });

  it("keeps phone drills on the short strategy questions", () => {
    for (let k = 0; k < 300; k++) expect(isFull(generateSkill(ID, k * 7919, { surface: "drill" }))).toBe(false);
  });

  it("a retry keeps the type with new numbers", () => {
    for (let k = 0; k < 150; k++) {
      const p = generateSkill(ID, k * 7919 + 3, { surface: "study" });
      const again = engine.generateTwin(p);
      expect(again.promptText).not.toBe(p.promptText);
      expect(isFull(p) ? again.variant === p.variant : !isFull(again), `${p.variant} ${again.variant}`).toBe(true);
    }
  });
});

describe("the full problems", () => {
  const ps = Array.from({ length: 6000 }, (_, k) => full(k + 1));

  it("pass a second calculation, vary, stay at levels 6–7, and explain every wrong choice", () => {
    const seen = new Map<string, Set<string>>();
    for (const p of ps) {
      const where = `${p.variant} ${p.promptText}`;
      expect(verifyItem(p), where).toBe(true);
      expect(p.band, where).toBe(["math-line-circle", "math-parabola-triangle", "math-greatest-revenue"].includes(p.variant!) ? 7 : 6);
      expect(p.hints, where).toHaveLength(2);
      expect(p.steps.length, where).toBeGreaterThanOrEqual(3);
      expect(p.promptText + JSON.stringify(p.steps) + JSON.stringify(p.choices), where).not.toMatch(/approach|\+ -|- -|NaN|undefined/);
      for (const c of p.choices!) if (!c.isCorrect) {
        expect(c.feedback.length, where).toBeGreaterThan(10);
        if (c.misconceptionTag) expect(c.misconceptionTag in WATCHOUT_LABELS, c.misconceptionTag).toBe(true);
      }
      seen.set(p.variant!, (seen.get(p.variant!) ?? new Set()).add(p.promptText));
    }
    expect(seen.size).toBe(10);
    for (const [k, s] of seen) expect(s.size, k).toBeGreaterThanOrEqual(80);
  });

  it("the new types spread the right answer over at least three letters", () => {
    for (const v of NEW) {
      const mine = ps.filter((p) => p.variant === v);
      const n = ["A", "B", "C", "D"].map((l) => mine.filter((p) => p.answer.canonical === l).length / mine.length);
      expect(Math.max(...n), v).toBeLessThanOrEqual(0.6);
      expect(n.filter((x) => x >= 0.07).length, v).toBeGreaterThanOrEqual(3);
    }
  });

  it("reject a wrong key", () => {
    for (const p of ps.slice(0, 300)) {
      const bad = structuredClone(p);
      const wrong = bad.choices!.findIndex((c) => !c.isCorrect);
      bad.choices!.forEach((c, i) => (c.isCorrect = i === wrong));
      bad.answer.canonical = bad.choices![wrong]!.id;
      expect(verifyItem(bad), p.variant!).toBe(false);
    }
  });

  it("display every formula", () => {
    for (const p of ps.slice(0, 500)) {
      const math = [...p.steps.map((s) => s.latex ?? ""), ...p.choices!.map((c) => c.latex ?? ""), ...[p.promptText, ...p.hints, ...p.steps.map((s) => s.annotation), ...p.choices!.map((c) => c.feedback)].flatMap((t) => t.split(/(?<!\\)\$\$?/).filter((_, i) => i % 2 === 1))];
      for (const t of math) expect(() => katex.renderToString(t, { throwOnError: true, strict: "ignore" }), `${p.variant}: ${t}`).not.toThrow();
    }
  });
});

describe("tests", () => {
  it("the Unit 9 check asks one strategy question and one full problem", () => {
    const used = new Set<string>();
    for (const form of ["A", "B", "C"])
      for (let seed = 1; seed <= 60; seed++)
        for (const surface of ["exam", "print"] as const) {
          const mine = items("U9", form, seed * 31, surface).filter((p) => p.skillId === ID);
          expect(mine.map(isFull).sort(), `${form} ${seed} ${surface}`).toEqual([false, true]);
          for (const p of mine) if (isFull(p)) used.add(p.variant!);
          if (surface === "exam")
            for (const p of mine) {
              expect(engine.generate(p.skillId, p.seed, { surface })).toEqual(p);
              const again = engine.generateTwin(p);
              expect(isFull(p) ? again.variant === p.variant : !isFull(again)).toBe(true);
            }
        }
    expect(used.size).toBe(10);
  });

  it("no other test uses the new types", () => {
    for (const a of config.assessments.filter((x) => x.id !== "U9"))
      for (const seed of [3, 42, 999])
        for (const surface of ["exam", "print"] as const) for (const p of items(a.id, "A", seed, surface)) expect(p.skillId === ID && NEW.includes(p.variant!), a.id).toBe(false);
    for (let k = 0; k < 70_000; k += 1) expect(isFullSeed(testSeed(k))).toBe(false);
  });
});
