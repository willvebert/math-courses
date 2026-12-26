/**
 * Tests for Algebra 2 Part A shared upgrades (`docs/v2/vdm-algebra2-v2-specs/02`, Section 3):
 * - Item 1: rational expressions must be in lowest terms (no copying the question, no common factors, single fraction).
 * - Item 8: excluded values typed with `≠` / `!=` / `\neq` / `\ne` are accepted on excluded-value questions only.
 * - Item 10 (Unit 5 slice): shared rational-curve graph tool with breaks, holes, dashed asymptotes, and giveaway-free descriptions.
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { Polynomial, Rational } from "@vdm/math-kernel";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { countsOnTest, gradeItem } from "../../packages/core/items/grade.ts";
import { describeFnGraph, evalRational, fnGraph } from "../../packages/core/visuals/fn-graph.ts";
import { CustomVisualSchemaGuard } from "../sat/visual-guard.ts";

const base = prealgebra.generate("U3.S2", 1, { surface: "exam" });
function make(promptText: string, type: ProblemObject["answer"]["type"], canonical: string, extra: Partial<ProblemObject["answer"]> = {}): ProblemObject {
  return { ...base, promptText, promptLatex: null, answerType: type, misconceptions: [], answer: { type, canonical, ...extra } };
}

describe("Item 1: rational expressions in lowest terms", () => {
  it("Polynomial.gcd computes exact monic GCDs over Q[x]", () => {
    const p = Polynomial.fromDescending([1, 5, 6]); // (x+2)(x+3)
    const q = Polynomial.fromDescending([1, 0, -4]); // (x+2)(x-2)
    expect(Polynomial.gcd(p, q).toString()).toBe("x + 2");
    const r = Polynomial.fromDescending([-1, -1, 6]); // -(x-2)(x+3)
    expect(Polynomial.gcd(r, q).toString()).toBe("x - 2");
    const coprime = Polynomial.fromDescending([1, 3]);
    expect(Polynomial.gcd(coprime, Polynomial.fromDescending([1, -2])).equals(Polynomial.fromCoeffs([Rational.ONE]))).toBe(true);
  });

  it("holds back copied questions, common factors, multiple fractions, complex fractions, and unsimplified products", () => {
    const simplify = make("Simplify (x^2 + 5x + 6)/(x^2 - 4). Write the answer in lowest terms.", "expression", "(x + 3)/(x - 2)", { variables: ["x"] });
    for (const bad of [
      "(x^2 + 5x + 6)/(x^2 - 4)",
      "((x + 2)(x + 3))/((x + 2)(x - 2))",
      "(2x + 6)/(2x - 4)",
      "(x^2 + 3x)/(x^2 - 2x)",
      "(x + 3)/(x - 2) * (x + 1)/(x + 1)",
      "1 + 5/(x - 2)",
      "(x + 2 + 1)/(x - 2)",
      "((x + 3)/(x - 2))/1",
      "-(-(x + 3)/(x - 2))"
    ]) {
      const r = gradeItem(simplify, bad);
      expect(r.status, bad).toBe("needs_format");
      expect(r.nudgeCode, bad).toBe("reduce_rational");
      expect(countsOnTest(simplify, r), bad).toBe(false);
    }
    for (const good of ["(x + 3)/(x - 2)", "\\frac{x + 3}{x - 2}", "(3 + x)/(x - 2)"]) {
      expect(gradeItem(simplify, good).status, good).toBe("correct");
    }
  });

  it("accepts equivalent sign placements on opposite-factor simplifications while holding back unreduced forms", () => {
    const opp = make("Simplify (6 - x - x^2)/(x^2 - 4). Write the answer in lowest terms.", "expression", "-(x + 3)/(x + 2)", { variables: ["x"] });
    for (const bad of ["(6 - x - x^2)/(x^2 - 4)", "((2 - x)(x + 3))/((x - 2)(x + 2))", "(-2x - 6)/(2x + 4)"]) {
      expect(gradeItem(opp, bad).status, bad).toBe("needs_format");
      expect(countsOnTest(opp, gradeItem(opp, bad)), bad).toBe(false);
    }
    for (const good of ["-(x + 3)/(x + 2)", "(-x - 3)/(x + 2)", "(x + 3)/(-x - 2)", "-\\frac{x+3}{x+2}"]) {
      expect(gradeItem(opp, good).status, good).toBe("correct");
    }
  });

  it("holds back uncombined sums/differences and complex fractions, while accepting factored or expanded denominators", () => {
    const add = make("Add 2/(x + 1) + 3/(x - 1). Write the answer as one fraction in lowest terms.", "expression", "(5x + 1)/((x + 1)(x - 1))", { variables: ["x"] });
    for (const bad of [
      "2/(x + 1) + 3/(x - 1)",
      "(2(x - 1) + 3(x + 1))/((x + 1)(x - 1))",
      "(2x - 2 + 3x + 3)/((x + 1)(x - 1))"
    ]) {
      expect(gradeItem(add, bad).status, bad).toBe("needs_format");
      expect(countsOnTest(add, gradeItem(add, bad)), bad).toBe(false);
    }
    for (const good of ["(5x + 1)/((x + 1)(x - 1))", "(5x + 1)/(x^2 - 1)", "\\frac{5x+1}{(x+1)(x-1)}"]) {
      expect(gradeItem(add, good).status, good).toBe("correct");
    }

    const complex = make("Simplify (1 - 4/x^2)/(1 + 2/x). Write the answer as one fraction in lowest terms.", "expression", "(x - 2)/x", { variables: ["x"] });
    for (const bad of ["(1 - 4/x^2)/(1 + 2/x)", "(x^2 - 4)/(x^2 + 2x)", "1 - 2/x"]) {
      expect(gradeItem(complex, bad).status, bad).toBe("needs_format");
      expect(countsOnTest(complex, gradeItem(complex, bad)), bad).toBe(false);
    }
    expect(gradeItem(complex, "(x - 2)/x").status).toBe("correct");
  });

  it("holds back unsimplified division/multiplication that reduces to a polynomial", () => {
    const div = make("Divide. Write the answer in lowest terms.", "expression", "x + 3", { variables: ["x"] });
    expect(gradeItem(div, "((x^2 - 9)/(x + 1)) / ((x - 3)/(x + 1))").status).toBe("needs_format");
    expect(countsOnTest(div, gradeItem(div, "(x^2 - 9)/(x - 3)"))).toBe(false);
    expect(gradeItem(div, "x + 3").status).toBe("correct");
  });

  it("rejects wrong rational expressions as incorrect", () => {
    const simplify = make("Simplify (x^2 + 5x + 6)/(x^2 - 4). Write the answer in lowest terms.", "expression", "(x + 3)/(x - 2)", { variables: ["x"] });
    expect(gradeItem(simplify, "(x + 3)/(x + 2)").status).toBe("incorrect");
    expect(gradeItem(simplify, "(5x + 6)/(-4)").status).toBe("incorrect");
  });
});

describe("Item 8: excluded values typed as x ≠ 3", () => {
  const oneExcl = make("List every value of x that is excluded from 5/(x - 3).", "list", "3");
  const twoExcl = make("List every value of x that is excluded from (x + 5)/(x^2 - x - 6).", "list", "-2, 3");
  const symExcl = make("List every value of x that is excluded from 4/(x^2 - 9).", "list", "-3, 3");

  it("accepts x ≠ 3 and list variants when the question asks for excluded values", () => {
    for (const ans of ["3", "x ≠ 3", "x != 3", "x \\neq 3", "x \\ne 3", "X ≠ 3"]) {
      expect(gradeItem(oneExcl, ans).status, ans).toBe("correct");
    }
    for (const ans of ["-2, 3", "3, -2", "x ≠ -2, 3", "x ≠ -2, x ≠ 3", "x != -2 and x != 3", "x \\neq -2, x \\neq 3", "x \\ne -2; x \\ne 3"]) {
      expect(gradeItem(twoExcl, ans).status, ans).toBe("correct");
    }
    for (const ans of ["x ≠ ±3", "x \\neq \\pm 3", "±3"]) {
      expect(gradeItem(symExcl, ans).status, ans).toBe("correct");
    }
  });

  it("rejects wrong excluded values and never accepts x ≠ 3 on regular solve questions", () => {
    expect(gradeItem(oneExcl, "x ≠ -3").status).toBe("incorrect");
    expect(gradeItem(twoExcl, "x ≠ -2, x ≠ -3").status).toBe("incorrect");

    const solve = make("Solve 2x = 6. List every solution.", "list", "3");
    expect(gradeItem(solve, "x ≠ 3").status).not.toBe("correct");
    const solveEq = make("Solve for x:", "equation", "x = 3");
    expect(gradeItem(solveEq, "x ≠ 3").status).not.toBe("correct");
  });
});

describe("Item 10 (Unit 5 slice): shared rational-curve graph tool", () => {
  const sampleData = {
    window: [-8, 8, -8, 8],
    grid: [1, 1],
    numbers: [2, 2],
    curves: [
      { kind: "vline", x: -1, dashed: true, tone: "secondary" },
      { kind: "hline", y: 3, dashed: true, tone: "secondary" },
      // f(x) = (3(x - 2)(x + 4))/((x - 2)(x + 1)) reduces to (3x + 12)/(x + 1), hole at (2, 6), VA x = -1, HA y = 3
      { kind: "rational", num: [3, 12], den: [1, 1], breaks: [-1], tone: "primary" }
    ],
    points: [[0, 12], [-4, 0], [2, 6]].filter(([, y]) => y! >= -8 && y! <= 8),
    open: [[2, 6]],
    labels: [[-1, 7, "x = −1", 28, 0, "start"], [6, 3, "y = 3", 0, -10, "middle"]]
  };

  it("renders separate branches without crossing the vertical asymptote, with dashed asymptotes, open hole, and zero hex colors", () => {
    const v = fnGraph(sampleData);
    expect(CustomVisualSchemaGuard(v.nodes)).toEqual([]);
    expect(JSON.stringify(v)).not.toMatch(/#[0-9a-f]{3}/i);
    expect(JSON.stringify(v)).not.toMatch(/NaN|Infinity|undefined|null/);

    // At least two separate solid polylines (left and right of x = -1)
    const solidBranches = v.nodes.filter((n) => n.tag === "polyline" && !n.attrs?.["stroke-dasharray"]);
    expect(solidBranches.length).toBeGreaterThanOrEqual(2);
    // Dashed asymptotes present (vertical and horizontal)
    const dashedLines = v.nodes.filter((n) => n.tag === "polyline" && n.attrs?.["stroke-dasharray"]);
    expect(dashedLines.length).toBe(2);
    // Open circle (hole) filled with card background
    const holes = v.nodes.filter((n) => n.tag === "circle" && n.attrs?.fill === "var(--bg-card)");
    expect(holes.length).toBe(1);
    // No solid polyline segment jumps across the vertical asymptote x = -1 (SVG x = 44 + (7/16)*336 = 191)
    const vaSvgX = 44 + ((-1 - -8) / 16) * 336;
    for (const br of solidBranches) {
      const xs = String(br.attrs!.points).split(" ").map((pt) => Number(pt.split(",")[0]));
      const crosses = xs.some((x) => x < vaSvgX) && xs.some((x) => x > vaSvgX);
      expect(crosses, "curve branch must never bridge a vertical asymptote").toBe(false);
    }
  });

  it("evaluates rational functions accurately and returns NaN at poles", () => {
    expect(evalRational([3, 12], [1, 1], 2)).toBeCloseTo(6, 9);
    expect(evalRational([3, 12], [1, 1], -4)).toBeCloseTo(0, 9);
    expect(Number.isNaN(evalRational([3, 12], [1, 1], -1))).toBe(true);
  });

  it("describes asymptotes, holes, and points in words without revealing any formula", () => {
    const desc = describeFnGraph(sampleData);
    expect(desc).toContain("dashed vertical asymptote at x = −1");
    expect(desc).toContain("dashed horizontal asymptote at y = 3");
    expect(desc).toContain("open circle (hole) at (2, 6)");
    expect(desc).not.toMatch(/f\(x\)|3x|x \+ 1/);
  });
});
