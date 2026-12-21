import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine } from "../../courses/prealgebra/engine.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const digest = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 10);

/** Digests frozen from the v1 engines at git tag `v1.3.2-pre-v2` (v1 is no longer in the tree). */
describe("Prealgebra v2 golden-seed parity against frozen v1 digests", () => {
  const frozen = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/golden/prealgebra-v1-digests.json"), "utf8")) as { seeds: number; skills: Record<string, Record<string, string>> };
  const GOLDEN_SEEDS = frozen.seeds;

  it("covers the exact same 51 skills as the golden snapshot", () => {
    expect(PREALG_SKILLS.map((s) => s.id).sort()).toEqual(Object.keys(frozen.skills).sort());
  });

  it(`matches v1 promptText, promptLatex, canonical answer, and choice IDs across all 51 skills × ${GOLDEN_SEEDS} seeds × 2 surfaces`, () => {
    const mismatches: string[] = [];
    for (const skill of PREALG_SKILLS) {
      for (const [v1Surf, v2Surf] of [
        ["desktop", "study"],
        ["mobile", "drill"]
      ] as const) {
        const expected = frozen.skills[skill.id]![v1Surf]!.split(",");
        expect(expected).toHaveLength(GOLDEN_SEEDS);
        for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) {
          const p = engine.generate(skill.id, seed, { surface: v2Surf });
          const choices = p.choices ? p.choices.map((c) => `${c.id}:${c.label}:${c.isCorrect}`) : null;
          if (digest([p.promptText, p.promptLatex ?? null, String(p.answer.meta?.rawCanonical ?? ""), choices]) !== expected[seed - 1]) mismatches.push(`${skill.id}|${v1Surf}|${seed}`);
        }
      }
    }
    expect(mismatches.slice(0, 20), `${mismatches.length} mismatches`).toEqual([]);
  });
});
