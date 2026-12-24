import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine } from "../../courses/prealgebra/engine.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const digest = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 10);

/**
 * Approved differences from the frozen v1 record (owner, 2026-12-23): these questions gave away their answers. The
 * record itself is unchanged. `answers` is a digest of the right answers from before the change, so only the
 * wording and the wrong choices may differ.
 */
const CHANGED: Record<string, { reason: string; answers: { study?: string; drill?: string } }> = {
  "U4.S4": { reason: "The question now asks for lowest terms.", answers: { study: "b8004431a8", drill: "b8004431a8" } },
  "U4.S6": { reason: "The finished equation is no longer printed under the story, and wrong phone choices use the same letter.", answers: { study: "fa276e86f7", drill: "fa276e86f7" } },
  "U5.S1": { reason: "The answer is no longer printed above the graph, and wrong phone choices use the same number.", answers: { study: "1d39446ccf", drill: "1d39446ccf" } },
  "U5.S5": { reason: "Wrong phone choices now use the same letter and number.", answers: { drill: "478c880fe2" } },
  "U6.S2": { reason: "The question now asks for lowest terms.", answers: { study: "9cd147281a", drill: "9cd147281a" } },
  "U7.S3": { reason: "The example is no longer the answer, and the question says to enter two numbers.", answers: { study: "e517ef5c11", drill: "e517ef5c11" } },
  "U8.S1": { reason: "Wrong phone choices are now ordered pairs from the same line, not stray letters.", answers: { drill: "6abde5a66e" } }
};

/**
 * Approved (owner, 2026-12-23): 4.5 had 6 questions and now has at least 40, so its seeds give different questions.
 * The six originals must all still appear, with the same right answers.
 */
const EXPANDED: Record<string, { reason: string; originals: Record<string, string> }> = {
  "U4.S5": {
    reason: "More formulas, so five right in a row cannot be memory.",
    originals: {
      "Solve the literal equation for y: Ax + By = C": "y = (C - Ax)/B",
      "Solve the formula for t: d = rt": "t = d/r",
      "Solve the triangle area formula for h: A = \\frac{1}{2}bh": "h = (2A)/b",
      "Solve the perimeter formula for w: P = 2l + 2w": "w = (P - 2l)/2",
      "Solve the simple interest formula for r: I = Prt": "r = I/(Pt)",
      "Solve the temperature formula for F: C = \\frac{5}{9}(F - 32)": "F = (9/5)C + 32"
    }
  }
};

/** Digests frozen from the v1 engines at git tag `v1.3.2-pre-v2` (v1 is no longer in the tree). */
describe("Prealgebra v2 golden-seed parity against frozen v1 digests", () => {
  const frozen = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/golden/prealgebra-v1-digests.json"), "utf8")) as { seeds: number; skills: Record<string, Record<string, string>> };
  const GOLDEN_SEEDS = frozen.seeds;

  it("covers the exact same 51 skills as the golden snapshot", () => {
    expect(PREALG_SKILLS.map((s) => s.id).sort()).toEqual(Object.keys(frozen.skills).sort());
  });

  it(`matches v1 promptText, promptLatex, canonical answer, and choice IDs across every skill outside the approved list × ${GOLDEN_SEEDS} seeds × 2 surfaces`, () => {
    const mismatches: string[] = [];
    for (const skill of PREALG_SKILLS) {
      for (const [v1Surf, v2Surf] of [
        ["desktop", "study"],
        ["mobile", "drill"]
      ] as const) {
        const expected = frozen.skills[skill.id]![v1Surf]!.split(",");
        expect(expected).toHaveLength(GOLDEN_SEEDS);
        if (CHANGED[skill.id]?.answers[v2Surf] || EXPANDED[skill.id]) continue;
        for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) {
          const p = engine.generate(skill.id, seed, { surface: v2Surf });
          const choices = p.choices ? p.choices.map((c) => `${c.id}:${c.label}:${c.isCorrect}`) : null;
          if (digest([p.promptText, p.promptLatex ?? null, String(p.answer.meta?.rawCanonical ?? ""), choices]) !== expected[seed - 1]) mismatches.push(`${skill.id}|${v1Surf}|${seed}`);
        }
      }
    }
    expect(mismatches.slice(0, 20), `${mismatches.length} mismatches`).toEqual([]);
  });

  it.each(Object.entries(CHANGED))("%s keeps every right answer in its approved rewording", (id, change) => {
    for (const surface of ["study", "drill"] as const) {
      if (!change.answers[surface]) continue;
      const answers = Array.from({ length: GOLDEN_SEEDS }, (_, i) => String(engine.generate(id, i + 1, { surface }).answer.meta?.rawCanonical ?? ""));
      expect(digest(answers), `${id} ${surface}`).toBe(change.answers[surface]);
    }
  });

  it.each(Object.entries(EXPANDED))("%s still asks every original question, with the same answer", (id, { originals }) => {
    const found: Record<string, string> = {};
    for (let seed = 1; seed <= 1000; seed++) {
      const p = engine.generate(id, seed, { surface: "study" });
      const key = `${p.promptText} ${p.promptLatex}`;
      if (key in originals) found[key] = String(p.answer.meta?.rawCanonical);
    }
    expect(found).toEqual(originals);
  });
});
