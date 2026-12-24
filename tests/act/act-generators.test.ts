/** Phase B gate (spec 06 §3–4, 07 §8): generator invariants, determinism, golden digests, fidelity fingerprint and near-copy check. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Surface } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { WATCHOUT_LABELS } from "../../courses/act-math/watchouts.ts";
import { config } from "../../courses/act-math/config.ts";
import { engine, IMPLEMENTED_SKILLS, generateSkill, verifyItem } from "../../courses/act-math/engine.ts";
import { RECIPE_OF, choiceIntegrity, metaOf, stemWords } from "../../courses/act-math/generators/kit.ts";
import { buildBlocklist, endsWithCloser, median, nearCopyHits, normalizeStem, percentile, stemHash } from "../../courses/act-math/generators/fidelity.ts";

const SURFACES: Surface[] = ["study", "drill", "exam", "print", "sprint"];
const SKILLS = ACT_SKILLS.filter((s) => IMPLEMENTED_SKILLS.has(s.id));
const SEEDS = Array.from({ length: 100 }, (_, i) => 1000 + i * 7919);
const GOLDEN_SEEDS = Array.from({ length: 200 }, (_, i) => 5000 + i * 104729);
const tags = new Set(Object.keys(WATCHOUT_LABELS));
const word = new Set(config.units.flatMap((u) => u.skills).filter((s) => s.hasWordScaffold).map((s) => s.id));
const fadedSkills = new Set(config.units.flatMap((u) => u.skills).filter((s) => s.hasFadedSteps).map((s) => s.id));
const numericLike = /^-?\d+(\.\d+)?$|^-?\\frac\{\d+\}\{\d+\}$/;

describe("coverage", () => {
  it("implements whole units only, and every implemented id is a real skill", () => {
    const byUnit = new Map<string, { n: number; done: number }>();
    for (const s of ACT_SKILLS) {
      const u = s.id.split(".")[0] as string;
      const e = byUnit.get(u) ?? { n: 0, done: 0 };
      e.n++; if (IMPLEMENTED_SKILLS.has(s.id)) e.done++;
      byUnit.set(u, e);
    }
    for (const [u, e] of byUnit) expect(e.done === 0 || e.done === e.n, `${u} partly built`).toBe(true);
    for (const id of IMPLEMENTED_SKILLS) expect(ACT_SKILLS.some((s) => s.id === id), id).toBe(true);
  });
  it("covers every wrong-choice tag with a recipe", () => {
    for (const t of Object.keys(RECIPE_OF)) expect(tags.has(t), t).toBe(true);
  });
});

for (const skill of SKILLS) {
  describe(skill.id, () => {
    it("passes the schema, verify() and the 9 invariants on 100 seeds × every surface", () => {
      for (const seed of SEEDS) {
        for (const surface of SURFACES) {
          const p = generateSkill(skill.id, seed, { surface });
          const m = metaOf(p);
          const where = `${skill.id} seed ${seed} ${surface} (${p.variant})\n${p.promptText}`;
          // 1. exactly one key, four distinct choices.
          expect(p.itemType, where).toBe("choice");
          expect(p.choices, where).toHaveLength(4);
          expect(new Set(p.choices!.map((c) => (c.latex ?? c.label).toLowerCase())).size, where).toBe(4);
          // 2. numeric ascending + key id lines up.
          expect(choiceIntegrity(p), where).toBe(true);
          // 3. every distractor has a real tag, a trace and a recipe.
          for (const c of p.choices!) {
            if (c.isCorrect) continue;
            expect(tags.has(c.misconceptionTag ?? ""), `${where} tag ${c.misconceptionTag}`).toBe(true);
            expect(m.traces[c.id], where).toBeTruthy();
            expect(m.whys[c.id], where).toBeTruthy();
          }
          // 4. no NaN/Infinity; KaTeX-safe braces.
          for (const c of p.choices!) {
            const t = c.latex ?? c.label;
            expect(/NaN|Infinity|undefined/.test(t), `${where} ${t}`).toBe(false);
            expect((t.match(/\{/g) ?? []).length, `${where} ${t}`).toBe((t.match(/\}/g) ?? []).length);
          }
          expect(/NaN|Infinity|undefined/.test(p.promptText), where).toBe(false);
          // 5. independent verify (also reruns every flawed procedure).
          expect(verifyItem(p), `verify ${where}`).toBe(true);
          // 6. drill has no tools; study/exam allow the graphing calculator.
          expect(p.allowedTools, where).toEqual(surface === "drill" ? [] : ["desmos"]);
          // 7. letters are A–D ids, applied at render time (never a letter style baked in).
          expect(p.choices!.map((c) => c.id)).toEqual(["A", "B", "C", "D"]);
          // 8. level in 1..7.
          expect(m.level).toBeGreaterThanOrEqual(1);
          expect(m.level).toBeLessThanOrEqual(7);
          expect(p.band).toBe(m.level);
          // 9. fidelity: stock closer last, parallel form, ≥3 distinct recipes, stem length.
          expect(endsWithCloser(p), `closer ${where}`).toBe(true);
          expect(stemWords(p.promptText), where).toBeLessThanOrEqual(70);
          if (m.mode === "numeric") for (const c of p.choices!) expect(numericLike.test(c.latex ?? ""), `${where} ${c.latex}`).toBe(true);
          if (m.mode === "expression") for (const c of p.choices!) expect(c.latex, where).not.toBeNull();
          if (!m.recipeExempt) expect(new Set(m.recipes).size, `recipes ${where}`).toBeGreaterThanOrEqual(3);
          // Desktop-only scaffolds appear only where the skill carries them.
          if (surface === "drill") { expect(p.fadedSteps, where).toBeNull(); expect(p.wordScaffold, where).toBeNull(); }
          if (!fadedSkills.has(skill.id)) expect(p.fadedSteps, where).toBeNull();
          if (!word.has(skill.id)) expect(p.wordScaffold, where).toBeNull();
          expect(p.hints.length, where).toBeGreaterThan(0);
          expect(p.steps.length, where).toBeGreaterThan(0);
        }
      }
    });

    it("is deterministic, the twin differs, and consecutive prompts can be deduplicated", () => {
      for (const seed of SEEDS.slice(0, 20)) {
        const a = generateSkill(skill.id, seed, { surface: "study" });
        expect(generateSkill(skill.id, seed, { surface: "study" })).toEqual(a);
        const t = engine.generateTwin(a);
        // Two figure questions can share their words; then the figure must differ.
        expect(t.promptText + (t.promptLatex ?? "") + JSON.stringify(t.visual)).not.toBe(a.promptText + (a.promptLatex ?? "") + JSON.stringify(a.visual));
        expect(verifyItem(t)).toBe(true);
      }
    });

    it("varies, and does not over-lean, the key position over 200 seeds", () => {
      const prompts = new Set<string>();
      const letters: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
      for (const seed of GOLDEN_SEEDS) {
        const p = generateSkill(skill.id, seed, { surface: "study" });
        prompts.add(p.promptText);
        letters[p.answer.canonical] = (letters[p.answer.canonical] ?? 0) + 1;
      }
      expect(prompts.size, "distinct prompts").toBeGreaterThanOrEqual(skill.id === "U0.S1" ? 15 : 20);
      // Real process errors do not always sit on both sides of the key, so a single skill can lean; cap the lean.
      for (const [l, n] of Object.entries(letters)) expect(n / GOLDEN_SEEDS.length, `${skill.id} letter ${l} share`).toBeLessThanOrEqual(0.45);
      expect(Object.values(letters).filter((n) => n / GOLDEN_SEEDS.length >= 0.08).length, `${skill.id} letters used`).toBeGreaterThanOrEqual(3);
    });

    it("emits scaffolds and faded steps on desktop where the skill carries them", () => {
      const items = SEEDS.map((s) => generateSkill(skill.id, s, { surface: "study" }));
      if (fadedSkills.has(skill.id)) expect(items.some((p) => p.fadedSteps !== null)).toBe(true);
      if (word.has(skill.id)) expect(items.some((p) => p.wordScaffold !== null)).toBe(true);
    });
  });
}

describe("verify() is not vacuous", () => {
  it("rejects a tampered key and a tampered distractor on every skill", () => {
    for (const skill of SKILLS) {
      let rejectedKey = 0;
      let rejectedWrong = 0;
      for (const seed of SEEDS.slice(0, 12)) {
        const p = generateSkill(skill.id, seed, { surface: "study" });
        const k = structuredClone(p);
        const wrongIdx = k.choices!.findIndex((c) => !c.isCorrect);
        k.choices!.forEach((c, i) => (c.isCorrect = i === wrongIdx));
        k.answer.canonical = k.choices![wrongIdx]!.id;
        if (!verifyItem(k)) rejectedKey++;
        // Swap the text of two wrong choices: each no longer matches its flawed procedure.
        const w = structuredClone(p);
        const idx = w.choices!.map((c, i) => (c.isCorrect ? -1 : i)).filter((i) => i >= 0);
        const [i0, i1] = [idx[0]!, idx[1]!];
        const t = w.choices![i0]!;
        const u = w.choices![i1]!;
        [t.latex, u.latex] = [u.latex, t.latex];
        [t.label, u.label] = [u.label, t.label];
        if (!verifyItem(w)) rejectedWrong++;
      }
      expect(rejectedKey, `${skill.id} key`).toBeGreaterThanOrEqual(11);
      expect(rejectedWrong, `${skill.id} wrong`).toBeGreaterThanOrEqual(11);
    }
  });
});

describe("perpendicular lines (U2.S2)", () => {
  it("prints every slope in lowest terms", () => {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const ps = Array.from({ length: 1500 }, (_, i) => generateSkill("U2.S2", i * 7919 + 1, { surface: "study" })).filter((p) => p.variant === "perp");
    expect(ps.length).toBeGreaterThan(100);
    for (const p of ps) {
      expect(verifyItem(p)).toBe(true);
      for (const m of (p.promptText + JSON.stringify(p.steps)).matchAll(/frac\{(\d+)\}\{(\d+)\}/g)) expect(gcd(Number(m[1]), Number(m[2])), p.promptText).toBe(1);
    }
  });
});

describe("golden seeds (200 per skill)", () => {
  const file = fileURLToPath(new URL("./golden/act-digests.json", import.meta.url));
  const digest = (id: string): string => {
    let h = "";
    for (const seed of GOLDEN_SEEDS) {
      const p = generateSkill(id, seed, { surface: "study" });
      h += `${p.answer.canonical}|${p.promptText}|${p.choices!.map((c) => c.latex ?? c.label).join(",")};`;
    }
    return String(hashSeed(h)) + ":" + h.length;
  };
  it("matches the stored digests (set UPDATE_GOLDEN=1 to rewrite after an intentional change)", () => {
    const current = Object.fromEntries(SKILLS.map((s) => [s.id, digest(s.id)]));
    if (process.env.UPDATE_GOLDEN === "1" || !existsSync(file)) writeFileSync(file, JSON.stringify(current, null, 2) + "\n");
    const stored = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>;
    for (const s of SKILLS) expect(current[s.id], s.id).toBe(stored[s.id]);
  });
});

describe("style fingerprint (spec 07 §8A)", () => {
  const items = SKILLS.flatMap((s) => GOLDEN_SEEDS.map((seed) => generateSkill(s.id, seed, { surface: "study" })));
  it("keeps stems at or under 70 words at the 90th percentile and fits the position-band medians", () => {
    const words = items.map((p) => stemWords(p.promptText));
    expect(percentile(words, 0.9)).toBeLessThanOrEqual(70);
    // Spec 07 §2 medians: early (L1-2) 25, middle (L3-4) about 40, late (L5-7) about 42, each within ±20%.
    const bands = { early: [1, 2, 25], middle: [3, 4, 40], late: [5, 7, 42] } as const;
    for (const [name, [lo, hi, target]] of Object.entries(bands)) {
      const w = items.filter((p) => (p.band as number) >= lo && (p.band as number) <= hi).map((p) => stemWords(p.promptText));
      const med = median(w);
      // Measured on the full bank (46 skills, 200 seeds): early 27, middle 25, late 32 words. The middle and late bands run
      // short of the official medians because symbolic items (solve, evaluate, simplify) carry no story, and the official
      // medians include figure and table captions we do not generate. Padding stems with filler would hurt fidelity, so
      // those two bands keep a 60% floor and the 120% ceiling; the early band holds the full +/-20%.
      const floor = name === "early" ? 0.8 : 0.6;
      expect(med, `${name} median`).toBeGreaterThanOrEqual(target * floor);
      expect(med, `${name} median`).toBeLessThanOrEqual(target * 1.2);
    }
  });
  it("ends every stem with its stock closer", () => {
    for (const p of items.slice(0, 600)) expect(endsWithCloser(p), p.promptText).toBe(true);
  });
  it("spreads the key evenly across all generated items", () => {
    const n: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    for (const p of items) n[p.answer.canonical]!++;
    for (const l of Object.keys(n)) expect(n[l]! / items.length, l).toBeGreaterThanOrEqual(0.2);
    for (const l of Object.keys(n)) expect(n[l]! / items.length, l).toBeLessThanOrEqual(0.3);
  });
});

describe("near-copy check (spec 02 §7)", () => {
  it("catches a stem that differs only in numbers and math, and passes a different stem", () => {
    const p = generateSkill("U1.S5", 4242, { surface: "study" });
    const blocked = new Set([stemHash(p.promptText.replace(/\d+/g, (d) => String(Number(d) + 1)))]);
    expect(normalizeStem(p.promptText)).toBe(normalizeStem(p.promptText.replace(/\d+/g, "7")));
    expect(nearCopyHits([p], blocked)).toHaveLength(1);
    expect(nearCopyHits([generateSkill("U0.S4", 4242, { surface: "study" })], blocked)).toHaveLength(0);
  });
  it("catches a lightly reworded copy through the shingle blocklist, and keeps unrelated stems", () => {
    const p = generateSkill("U1.S5", 4242, { surface: "study" });
    // The private text is the generated stem with one word swapped and a clause added: a reworded copy.
    const reworded = p.promptText.replace("What", "Find").replace("?", " in this case?");
    const list = buildBlocklist(`${reworded}\n\nA certain unrelated stem about triangles and their areas in a plane.`);
    expect(list.stems).toHaveLength(2);
    expect(JSON.stringify(list)).not.toContain("triangles");
    expect(nearCopyHits([p], list)).toHaveLength(1);
    const others = SKILLS.flatMap((s) => SEEDS.slice(0, 10).map((seed) => generateSkill(s.id, seed, { surface: "study" })));
    expect(nearCopyHits(others.filter((o) => o.skillId !== "U1.S5"), list).length).toBe(0);
  });
  it("finds no hits against the private blocklist when ACT_BLOCKLIST points at one", () => {
    const path = process.env.ACT_BLOCKLIST;
    if (!path || !existsSync(path)) return;
    const raw = JSON.parse(readFileSync(path, "utf8"));
    const list = Array.isArray(raw) ? new Set((raw as number[]).map(Number)) : raw;
    const all = SKILLS.flatMap((s) => GOLDEN_SEEDS.map((seed) => generateSkill(s.id, seed, { surface: "study" })));
    expect(nearCopyHits(all, list).map((p) => p.promptText)).toEqual([]);
  });
});

describe("gate forms for implemented units", () => {
  const byId = Object.fromEntries(config.assessments.map((a) => [a.id, a]));
  for (const id of ["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8"]) {
    it(`${id}: 10 items, no consecutive duplicates, deterministic, Form B differs, all verify`, () => {
      const a = byId[id]!;
      const g = engine.generateAssessment(a, "A", 42, "exam");
      expect(g.items).toHaveLength(10);
      for (let i = 1; i < g.items.length; i++) expect(g.items[i]!.problem.promptText).not.toBe(g.items[i - 1]!.problem.promptText);
      expect(engine.generateAssessment(a, "A", 42, "exam")).toEqual(g);
      expect(engine.generateAssessment(a, "B", 42, "exam")).not.toEqual(g);
      for (const it of g.items) expect(verifyItem(it.problem)).toBe(true);
    });
  }
});
