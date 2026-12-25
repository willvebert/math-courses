/** Longer level 5 to 7 types (fix plan item 7): each type on its own, then where they may and may not appear. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { config } from "../../courses/act-math/config.ts";
import { engine, generateSkill, verifyItem } from "../../courses/act-math/engine.ts";
import { choiceIntegrity, finish, metaOf, stemWords } from "../../courses/act-math/generators/kit.ts";
import { endsWithCloser, median } from "../../courses/act-math/generators/fidelity.ts";
import { LONG, isLong, longTypesFor } from "../../courses/act-math/generators/long.ts";
import { LONG_AFTER } from "../../courses/act-math/mocks.ts";
import { WATCHOUT_LABELS } from "../../courses/act-math/watchouts.ts";

const byId = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
const SEEDS = Array.from({ length: 10 }, (_, i) => 100 + i * 7919);

describe("each long type", () => {
  for (const t of LONG) {
    it(`${t.skill} ${t.variant}: right level and length, at least 40 questions, sound choices, and verify() catches a wrong key`, () => {
      const stems = new Set<string>(), words: number[] = [], letters: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
      for (let s = 0; s < 400; s++) {
        const rng = createRng(deriveSeed("long-test", t.variant, s));
        const p = finish(t.skill, s, "exam", rng, t.gen.make(rng, "exam")), m = metaOf(p), n = stemWords(p.promptText);
        const where = `${t.variant} ${s}: ${p.promptText}`;
        expect([p.variant, p.band], where).toEqual([t.variant, t.level]);
        expect(t.gen.verify(p), where).toBe(true);
        expect(choiceIntegrity(p) && endsWithCloser(p), where).toBe(true);
        expect(new Set(m.recipes).size, where).toBeGreaterThanOrEqual(3);
        expect(n, where).toBeLessThanOrEqual(70);
        for (const c of p.choices!) {
          expect(c.latex, where).toMatch(/^-?\d+$/);
          if (!c.isCorrect) { expect(c.misconceptionTag! in WATCHOUT_LABELS, where).toBe(true); expect(c.feedback, where).toBeTruthy(); }
        }
        const bad = structuredClone(p), other = bad.choices!.find((c) => !c.isCorrect)!;
        for (const c of bad.choices!) c.isCorrect = c === other;
        expect(t.gen.verify(bad), `wrong key accepted: ${where}`).toBe(false);
        stems.add(p.promptText); words.push(n); letters[p.answer.canonical as string]!++;
      }
      expect(stems.size).toBeGreaterThanOrEqual(40);
      expect(median(words)).toBeGreaterThanOrEqual(40);
      for (const [l, n] of Object.entries(letters)) { expect(n / 400, l).toBeGreaterThanOrEqual(0.05); expect(n / 400, l).toBeLessThanOrEqual(0.52); }
    });
  }
});

describe("where long types appear", () => {
  const seeds = Array.from({ length: 600 }, (_, i) => 7 + i * 7919);
  it("are drawn in study, exam and print, and never on Drill", () => {
    for (const t of LONG) {
      expect(seeds.some((s) => generateSkill(t.skill, s, { surface: "study" }).variant === t.variant), t.variant).toBe(true);
      for (const s of seeds.slice(0, 150)) expect(isLong(generateSkill(t.skill, s, { surface: "drill" }).variant)).toBe(false);
    }
  });
  it("never appear on placement", () => {
    for (const form of ["A", "B"]) for (let s = 0; s < 40; s++) for (const it of engine.generateAssessment(byId.DIAG!, form, 9 + s * 31, "exam").items) {
      expect(isLong(it.problem.variant), it.problem.promptText).toBe(false);
    }
  });

  const late: ProblemObject[] = [];
  it("appear on mocks only after question 28, each at most once, and leave short questions there too", () => {
    let swapped = 0, room = 0;
    for (let m = 1; m <= 6; m++) for (const seed of SEEDS) {
      const items = engine.generateAssessment(byId[`MOCK${m}`]!, "A", seed, "exam").items, seen = new Set<string>();
      for (const it of items) {
        const v = it.problem.variant as string;
        if (it.index > LONG_AFTER) { late.push(it.problem); if (longTypesFor(it.problem.skillId).some((t) => t.level === it.problem.band)) room++; }
        if (!isLong(v)) continue;
        swapped++;
        expect(it.index).toBeGreaterThan(LONG_AFTER);
        expect(seen.has(v), `${v} twice on MOCK${m} ${seed}`).toBe(false);
        seen.add(v);
        expect(verifyItem(it.problem)).toBe(true);
      }
    }
    expect(swapped).toBeGreaterThan(60 * 2);
    expect(swapped).toBeLessThan(room);
  });
  it("keep the late questions near the length of the real test without dropping the short ones", () => {
    const w = late.map((p) => stemWords(p.promptText));
    expect(w).toHaveLength(60 * 17);
    expect(median(w)).toBeGreaterThanOrEqual(35);
    expect(median(w)).toBeLessThanOrEqual(46);
    expect(w.filter((n) => n < 25).length / w.length).toBeGreaterThan(0.08);
  });
});

const ASSETS = path.resolve(import.meta.dirname, "../../dist/assets");
describe.skipIf(!fs.existsSync(ASSETS))("built question files", () => {
  it("load on their own: the late and figure files never import the main question file back", () => {
    const files = fs.readdirSync(ASSETS), late = files.find((f) => /^act-math-questions-late-.*\.js$/.test(f))!, main = files.find((f) => /^act-math-questions-(?!late-).*\.js$/.test(f))!;
    expect(fs.readFileSync(path.join(ASSETS, main), "utf8")).toContain(late);
    expect(fs.readFileSync(path.join(ASSETS, late), "utf8")).not.toContain(main);
    const figures = files.find((f) => /^act-math-figures-.*\.js$/.test(f))!;
    expect(fs.readFileSync(path.join(ASSETS, main), "utf8")).toContain(figures);
    expect(fs.readFileSync(path.join(ASSETS, figures), "utf8")).not.toContain(main);
    expect(fs.readFileSync(path.join(ASSETS, late), "utf8")).not.toContain(figures);
  });
});
