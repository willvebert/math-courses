import { describe, expect, it } from "vitest";
import { ALG1_SKILLS } from "../../courses/algebra1/curriculum.ts";
import { engine } from "../../courses/algebra1/engine.ts";
import { checkWorkedSteps } from "./check.ts";
import { unfinishedMath } from "./display.ts";

const SEEDS = Array.from({ length: 150 }, (_, i) => i + 1);
/** Skills whose steps are explanations with no calculation in them. */
const WORDS_ONLY = ["U6.S4", "U9.S2"];

describe("Algebra 1 worked steps", () => {
  it.each(ALG1_SKILLS.map((s) => s.id))("%s: every hint and step is true and readable", (id) => {
    let checked = 0;
    for (const seed of SEEDS) {
      const report = checkWorkedSteps(engine.generate(id, seed, { surface: "study" }), "algebra1");
      expect(report.wrong).toEqual([]);
      expect(report.unread, "the checker must be able to read every calculation").toEqual([]);
      checked += report.checked;
    }
    if (!WORDS_ONLY.includes(id)) expect(checked).toBeGreaterThanOrEqual(SEEDS.length / 3);
  });

  it.each(ALG1_SKILLS.map((s) => s.id))("%s: no unfinished math on screen", (id) => {
    for (const surface of ["study", "drill"] as const) for (const seed of SEEDS) expect(unfinishedMath(engine.generate(id, seed, { surface }))).toEqual([]);
  });

  it("catches a planted sign error like the one fixed in 1.2", () => {
    const seed = SEEDS.find((s) => /\$y = \\frac/.test(engine.generate("U1.S2", s, { surface: "study" }).promptText))!;
    const p = structuredClone(engine.generate("U1.S2", seed, { surface: "study" }));
    const step = p.steps[0]!;
    step.latex = step.latex!.replace("y = ", "y = -");
    expect(checkWorkedSteps(p, "algebra1").wrong).toHaveLength(1);
  });
});

describe("Algebra 1 U7.S6 graphs", () => {
  it.each([10971, 3151762])("seed %i loads", (seed) => {
    expect(engine.generate("U7.S6", seed, { surface: "study" }).answer.canonical).toBe("(4, 15)");
  });

  it("always draws the point where the line touches the parabola", () => {
    for (let seed = 1; seed <= 4000; seed++) {
      const p = engine.generate("U7.S6", seed, { surface: "study" });
      if (!p.visual || !("yRange" in p.visual)) continue;
      const [x, y] = p.answer.canonical.match(/-?\d+/g)!.map(Number) as [number, number];
      expect(y).toBeGreaterThan(p.visual.yRange[0]);
      expect(y).toBeLessThan(p.visual.yRange[1]);
      for (const curve of p.visual.curves) expect(curve.points.some((q) => q.x === x && q.y === y)).toBe(true);
    }
  });
});
