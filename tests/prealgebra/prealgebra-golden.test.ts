import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine } from "../../courses/prealgebra/engine.ts";
import { GOLDEN_SEEDS, loadV1Engine, type GoldenSnapshot } from "../../scripts/golden/v1-engines.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("Prealgebra v2 golden-seed parity against v1", () => {
  const stored = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/golden/prealgebra.json"), "utf8")) as GoldenSnapshot;
  const v1 = loadV1Engine(ROOT, "prealgebra") as {
    generate(skillId: string, seed: number, opts: { surface: string }): {
      promptText?: string;
      promptLatex?: string | null;
      answer?: { canonical?: string };
      choices?: Array<{ id: string; label: string; isCorrect: boolean }>;
    };
  };

  it("covers the exact same 51 skills as the golden snapshot", () => {
    expect(PREALG_SKILLS.map((s) => s.id).sort()).toEqual(Object.keys(stored.skills).sort());
  });

  it(`matches v1 promptText, promptLatex, canonical answer, and choice IDs across all 51 skills × ${GOLDEN_SEEDS} seeds × 2 surfaces`, () => {
    const mismatches: string[] = [];
    for (const skill of PREALG_SKILLS) {
      for (const [v1Surf, v2Surf] of [
        ["desktop", "study"],
        ["mobile", "drill"]
      ] as const) {
        for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) {
          const oldP = v1.generate(skill.id, seed, { surface: v1Surf });
          const newP = engine.generate(skill.id, seed, { surface: v2Surf });
          if (newP.promptText !== (oldP.promptText ?? "")) {
            mismatches.push(`promptText ${skill.id}|${v1Surf}|${seed}`);
            continue;
          }
          if ((newP.promptLatex ?? null) !== (oldP.promptLatex ?? null)) {
            mismatches.push(`promptLatex ${skill.id}|${v1Surf}|${seed}`);
            continue;
          }
          if (String(newP.answer.meta?.rawCanonical ?? "") !== String(oldP.answer?.canonical ?? "")) {
            mismatches.push(`canonical ${skill.id}|${v1Surf}|${seed}`);
            continue;
          }
          const oldChoices = Array.isArray(oldP.choices) ? oldP.choices.map((c: { id: string; label: string; isCorrect: boolean }) => `${c.id}:${c.label}:${c.isCorrect}`) : null;
          const newChoices = newP.choices ? newP.choices.map((c) => `${c.id}:${c.label}:${c.isCorrect}`) : null;
          if (JSON.stringify(newChoices) !== JSON.stringify(oldChoices)) {
            mismatches.push(`choices ${skill.id}|${v1Surf}|${seed}`);
          }
        }
      }
    }
    expect(mismatches.slice(0, 20), `${mismatches.length} mismatches`).toEqual([]);
  });
});
