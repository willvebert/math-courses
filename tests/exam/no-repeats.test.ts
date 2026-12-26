/** No test asks the same question twice. Builds 40 versions of every test in every course. */
import type { CourseConfig, CourseEngine, ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { config as act } from "../../courses/act-math/config.ts";
import { engine as actEngine } from "../../courses/act-math/engine.ts";
import { config as algebra1 } from "../../courses/algebra1/config.ts";
import { engine as algebra1Engine } from "../../courses/algebra1/engine.ts";
import { config as geometry } from "../../courses/geometry/config.ts";
import { engine as geometryEngine } from "../../courses/geometry/engine.ts";
import { config as algebra2 } from "../../courses/algebra2/config.ts";
import { engine as algebra2Engine } from "../../courses/algebra2/engine.ts";
import { config as prealgebra } from "../../courses/prealgebra/config.ts";
import { engine as prealgebraEngine } from "../../courses/prealgebra/engine.ts";
import { config as sat } from "../../courses/sat-math/config.ts";
import { engine as satEngine } from "../../courses/sat-math/engine.ts";

const COURSES: Array<[CourseConfig, CourseEngine]> = [[prealgebra, prealgebraEngine], [algebra1, algebra1Engine], [geometry, geometryEngine], [algebra2, algebra2Engine], [sat, satEngine], [act, actEngine]];
const VERSIONS = 40;
const signature = (p: ProblemObject) => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`;

describe.each(COURSES.map(([c, e]) => [c.id, c, e] as const))("%s", (_, config, engine) => {
  it.each(config.assessments.map((a) => [a.id, a] as const))("%s never repeats a question", (_id, assessment) => {
    const repeats: string[] = [];
    for (let v = 0; v < VERSIONS; v++) {
      const seen = new Set<string>();
      const { items } = engine.generateAssessment(assessment, v % 2 ? "B" : "A", 1000 + v * 7919, "exam");
      expect(items.length).toBeGreaterThan(0);
      for (const { problem } of items) {
        const s = signature(problem);
        if (seen.has(s)) repeats.push(`version ${v}: ${problem.skillId} ${problem.promptText}`);
        seen.add(s);
      }
    }
    expect(repeats).toEqual([]);
  }, 60_000);
});
