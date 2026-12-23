import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine } from "../../courses/prealgebra/engine.ts";
import { checkWorkedSteps } from "./check.ts";
import { unfinishedMath } from "./display.ts";

const SEEDS = Array.from({ length: 150 }, (_, i) => i + 1);

describe("Prealgebra worked steps", () => {
  it.each(PREALG_SKILLS.map((s) => s.id))("%s: every hint and step is true and readable", (id) => {
    let checked = 0;
    for (const seed of SEEDS) {
      const report = checkWorkedSteps(engine.generate(id, seed, { surface: "study" }), "prealgebra");
      expect(report.wrong).toEqual([]);
      expect(report.unread, "the checker must be able to read every calculation").toEqual([]);
      checked += report.checked;
    }
    expect(checked).toBeGreaterThanOrEqual(SEEDS.length / 3);
  });

  it.each(PREALG_SKILLS.map((s) => s.id))("%s: no unfinished math on screen", (id) => {
    for (const surface of ["study", "drill"] as const) for (const seed of SEEDS) expect(unfinishedMath(engine.generate(id, seed, { surface }))).toEqual([]);
  });

  it("gives each side of a comparison card its own note", () => {
    const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../courses/prealgebra/lessons");
    let cards = 0;
    for (const file of fs.readdirSync(dir)) {
      const text = fs.readFileSync(path.join(dir, file), "utf8");
      for (const card of text.split('"contrast-card"').slice(1)) {
        const [left, right] = [...card.matchAll(/"summary": "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
        expect(left, file).toBeTruthy();
        expect(left, file).not.toBe(right);
        cards++;
      }
    }
    expect(cards).toBeGreaterThanOrEqual(20);
  });
});
