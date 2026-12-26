/** Fix plan item 9: a right value counts only when the work the question asks for is done. */
import { describe, expect, it } from "vitest";
import type { CourseConfig, CourseEngine, ProblemObject } from "@vdm/contracts";
import { countsOnTest, gradeItem } from "../../packages/core/items/grade.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { config as prealgebraConfig } from "../../courses/prealgebra/config.ts";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { config as algebra1Config } from "../../courses/algebra1/config.ts";
import { engine as geometry } from "../../courses/geometry/engine.ts";
import { config as geometryConfig } from "../../courses/geometry/config.ts";
import { engine as algebra2 } from "../../courses/algebra2/engine.ts";
import { config as algebra2Config } from "../../courses/algebra2/config.ts";
import { formSeed } from "@vdm/math-kernel";

const COURSES: Array<[string, CourseEngine, CourseConfig]> = [
  ["prealgebra", prealgebra, prealgebraConfig],
  ["algebra1", algebra1, algebra1Config],
  ["geometry", geometry, geometryConfig],
  ["algebra2", algebra2, algebra2Config]
];

/** Everything a student could copy out of the prompt. */
function copies(p: ProblemObject): string[] {
  const parts = [...(p.promptLatex ? [p.promptLatex] : []), ...[...p.promptText.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]!)];
  return [...new Set(parts.flatMap((x) => [x, x.replace(/\\text\{[^}]*\}/g, "").replace(/=\s*\??\s*$/, "").trim()]))].filter(Boolean);
}

/** The graph-reading prompt prints its own answer (a course repair, fix plan item 12). */
const SHOWS_ITS_ANSWER = (p: ProblemObject) => /matching this number-line graph/.test(p.promptText);

function make(promptText: string, type: ProblemObject["answer"]["type"], canonical: string, extra: { variables?: string[]; meta?: Record<string, unknown> } = {}): ProblemObject {
  const base = prealgebra.generate("U3.S2", 1, { surface: "exam" });
  return { ...base, promptText, promptLatex: null, answerType: type, answer: { type, canonical, ...extra }, misconceptions: [] };
}

describe("finished answers", () => {
  it("rejects every copied question and accepts every key across Prealgebra, Algebra 1 and Geometry", () => {
    const copied: string[] = [];
    const rejectedKeys: string[] = [];
    for (const [name, engine, config] of COURSES) {
      for (const sk of config.units.flatMap((u) => u.skills)) {
        for (let i = 1; i <= 12; i++) {
          const p = engine.generate(sk.id, i * 7919, { surface: i % 2 ? "exam" : "study" });
          if (p.itemType !== "free_response") continue;
          if (gradeItem(p, p.answer.canonical).status !== "correct") rejectedKeys.push(`${name} ${sk.id} ${p.answer.canonical}`);
          if (SHOWS_ITS_ANSWER(p)) continue;
          for (const c of copies(p)) if (countsOnTest(p, gradeItem(p, c))) copied.push(`${name} ${sk.id} ${c}`);
        }
      }
    }
    expect(rejectedKeys).toEqual([]);
    expect(copied).toEqual([]);
  });

  it("copying alone earns almost nothing on any unit test", () => {
    for (const [name, engine, config] of COURSES) {
      for (const a of config.assessments) {
        const items = engine.generateAssessment(a, "A", formSeed(config.id, a.id, "A"), "exam").items.map((x) => x.problem);
        const hits = items.filter((p) => p.itemType === "free_response" && !SHOWS_ITS_ANSWER(p) && copies(p).some((c) => countsOnTest(p, gradeItem(p, c))));
        expect(hits.length, `${name} ${a.id}`).toBe(0);
      }
    }
  });

  it.each([
    ["Compute the exact quotient:", "integer", "12", ["108 / 9", "24/2", "11 + 1"], ["12", "+12"]],
    ["Evaluate the expression:", "integer", "22", ["-(-22)"], ["22"]],
    ["Combine like terms:", "expression", "8x", ["3x + 5x", "2*4x", "x*8 + 0"], ["8x", "8 \\cdot x"]],
    ["Simplify the expression completely:", "expression", "-3x + 9", ["-3(x - 3)", "9 - 2x - x"], ["-3x + 9", "9 - 3x"]],
    ["Simplify using positive exponents only:", "expression", "y^5/x^5", ["y^5 x^-5", "(y/x)^5"], ["y^5/x^5", "\\frac{y^5}{x^5}"]],
    ["Factor out the greatest common factor (GCF):", "expression", "7(3x + 5)", ["21x + 35"], ["7(3x + 5)", "(3x+5)*7"]],
    ["Factor out the negative greatest common factor (GCF):", "expression", "-2(3x - 5)", ["2(-3x + 5)", "-6x + 10"], ["-2(3x - 5)"]],
    ["Solve for x:", "equation", "x = 12", ["2x + 1 = 25", "2x = 24", "x = 24/2", "x - 12 = 0"], ["x = 12", "12 = x"]],
    ["Solve the inequality for x:", "inequality", "x < -5", ["6x - 2 < -32", "6x < -30", "x < -30/6"], ["x < -5", "-5 > x"]],
    ["Rewrite the inequality with x on the left:", "inequality", "x > 4", ["4 < x"], ["x > 4"]],
    ["Solve the compound OR inequality for x:", "inequality", "x < -5 or x >= 5", ["2x < -10 or x >= 5"], ["x < -5 or x >= 5", "x >= 5 or x < -5"]],
    ["Rewrite in slope-intercept form (y = mx + b):", "equation", "y = (3/2)x + 4", ["3x - 2y = -8", "y = (3x + 8)/2"], ["y = (3/2)x + 4", "y = 3x/2 + 4"]],
    ["Solve. Enter both solutions separated by a comma:", "list", "-3, 7", ["2 - 5, 2 + 5"], ["-3, 7", "7, -3"]]
  ] as const)("%s", (prompt, type, key, unfinished, finished) => {
    const p = make(prompt, type, key, type === "expression" || type === "integer" || type === "list" ? {} : { variables: key.includes("y") ? ["x", "y"] : ["x"] });
    for (const a of unfinished) {
      const r = gradeItem(p, a);
      expect(r.status, a).toBe("needs_format");
      expect(r.feedback, a).not.toBe("");
      expect(countsOnTest(p, r), a).toBe(false);
    }
    for (const a of finished) expect(gradeItem(p, a).status, a).toBe("correct");
  });

  it("never holds back a perfect square written as a power", () => {
    const p = make("Factor the quadratic completely:", "expression", "(x + 6)(x + 6)", { variables: ["x"], meta: { requiredForm: "factored_complete" } });
    expect(gradeItem(p, "(x + 6)^2").status).toBe("correct");
    expect(gradeItem(p, "x^2 + 12x + 36").status).toBe("needs_format");
  });

  it("requires lowest terms on a test only when the question asks for them", () => {
    const asked = make("Reduce to lowest terms:", "fraction", "3/4", { meta: { requiredForm: "simplified_fraction" } });
    const notAsked = make("Evaluate when x = 2:", "fraction", "3/4", { meta: { requiredForm: "simplified_fraction" } });
    expect(countsOnTest(asked, gradeItem(asked, "6/8"))).toBe(false);
    expect(gradeItem(notAsked, "6/8").status).toBe("needs_format");
    expect(countsOnTest(notAsked, gradeItem(notAsked, "6/8"))).toBe(true);
    expect(gradeItem(notAsked, "0.75").status).toBe("correct");
  });

  it("accepts any correct translation of a phrase, simplified or not", () => {
    const p = make("Translate into an algebraic expression:", "expression", "(1/2)n + 9/2", { variables: ["n"] });
    expect(gradeItem(p, "(1/2)(n + 9)").status).toBe("correct");
    expect(gradeItem(p, "(n + 9)/2").status).toBe("correct");
  });
});
