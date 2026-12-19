/** Equivalence grading, degree/radian traps, format nudges and statistics. */
import { describe, expect, it } from "vitest";
import {
  binomCdf,
  binomPmf,
  chiSqUpperCdf,
  detectTrigModeTrap,
  equivalent,
  evalDist,
  gradeResponse,
  invNormal,
  invT,
  normalCdf,
  parseExpression,
  tCdf
} from "@vdm/math-kernel";

const g = (input: string, type: string, canonical: string, opts = {}) => gradeResponse(input, { type, canonical }, opts);

describe("gradeResponse", () => {
  it("accepts equivalent expressions and rejects non-equivalent ones", () => {
    expect(g("2(x+3)", "expression", "2x+6").status).toBe("correct");
    expect(g("(x+1)^2", "expression", "x^2+2x+1").status).toBe("correct");
    expect(g("x^2+1", "expression", "x^2+2x+1").status).toBe("incorrect");
    expect(g("\\frac{x^2-1}{x-1}", "expression", "x+1").status).not.toBe("invalid");
  });

  it("accepts equivalent equations/inequalities (including flipped direction)", () => {
    expect(g("y = 2x + 1", "linear_eq_2var", "2x - y = -1").status).toBe("correct");
    expect(g("x > 3", "inequality", "3 < x").status).toBe("correct");
    expect(g("-2x < -6", "inequality", "x > 3").status).toBe("correct");
    expect(g("x < 3", "inequality", "x > 3").status).toBe("incorrect");
  });

  it("grades numeric answers exactly, with tolerance when asked", () => {
    expect(g("0.75", "decimal", "3/4").status).toBe("correct");
    expect(g("3.14", "decimal", "3.14159", { tolerance: 0.005 }).status).toBe("correct");
    expect(g("3.2", "decimal", "3.14159", { tolerance: 0.005 }).status).toBe("incorrect");
  });

  it("gives a non-penalizing format nudge for an unreduced fraction", () => {
    const r = gradeResponse("6/8", { type: "fraction", canonical: "3/4", meta: { requiredForm: "simplified_fraction" } });
    expect(r.status).toBe("needs_format");
    expect(r.nudgeCode).toBe("reduce_fraction");
    // Without a required form, any equal value is simply correct.
    expect(g("6/8", "fraction", "3/4").status).toBe("correct");
  });

  it("grades intervals, ordered pairs, choices and multi-select", () => {
    expect(g("(-2, 5]", "interval", "(-2,5]").status).toBe("correct");
    expect(g("[-2, 5]", "interval", "(-2,5]").status).toBe("incorrect");
    expect(g("(3, -1)", "ordered_pair", "(3,-1)").status).toBe("correct");
    expect(g("(-1, 3)", "ordered_pair", "(3,-1)").status).toBe("incorrect");
    const choices = [
      { id: "A", isCorrect: false, misconceptionTag: "sign_error" },
      { id: "B", isCorrect: true }
    ];
    expect(g("b", "choice", "", { choices }).status).toBe("correct");
    expect(g("A", "choice", "", { choices }).misconceptionTag).toBe("sign_error");
    expect(g("c, a", "multi_select", "a,c").status).toBe("correct");
  });

  it("never throws: garbage input is invalid", () => {
    for (const bad of ["", "((", "\\frac{", "x +* 2", "]]"]) {
      expect(() => g(bad, "expression", "x+1")).not.toThrow();
      expect(g(bad, "expression", "x+1").status).toBe("invalid");
    }
  });

  it("reports a counterexample when expressions differ", () => {
    const v = equivalent("x^2", "2x");
    expect(v.equivalent).toBe(false);
    if (!v.equivalent) {
      expect(v.reason).toBe("value_mismatch");
      expect(v.counterexample).toBeDefined();
    }
    expect(equivalent("2(x+3)", "2x+6").equivalent).toBe(true);
  });
});

describe("trig angle-mode traps", () => {
  it("flags the radian-mode trap on a degree item", () => {
    const sinRad30 = Math.sin(30);
    expect(detectTrigModeTrap(parseExpression("\\sin(30)"), sinRad30, "deg")).toBe("trig_radian_mode_trap");
    expect(detectTrigModeTrap(parseExpression("\\sin(30)"), 0.5, "deg")).toBeNull();
  });

  it("flags the degree-mode trap on a radian item", () => {
    const sinDegPiOver6 = Math.sin((Math.PI / 6) * (Math.PI / 180));
    expect(detectTrigModeTrap(parseExpression("\\sin(\\pi/6)"), sinDegPiOver6, "rad")).toBe("trig_degree_mode_trap");
  });

  it("surfaces the trap through gradeResponse", () => {
    const r = g(String(Math.sin(30)), "decimal", "1/2", { angleMode: "deg", tolerance: 0.001 });
    expect(r.status).toBe("incorrect");
  });
});

describe("statistics (TI-84 / Desmos reference values)", () => {
  it("normal", () => {
    expect(normalCdf(-1.96, 1.96)).toBeCloseTo(0.95, 3);
    expect(normalCdf(-Infinity, 0)).toBeCloseTo(0.5, 10);
    expect(normalCdf(60, 80, 70, 10)).toBeCloseTo(0.682689, 5);
    expect(invNormal(0.975)).toBeCloseTo(1.959964, 5);
    expect(invNormal(0.1, 100, 15)).toBeCloseTo(80.7767, 3);
  });
  it("binomial", () => {
    expect(binomPmf(10, 0.5, 5)).toBeCloseTo(0.246094, 6);
    expect(binomCdf(10, 0.5, 5)).toBeCloseTo(0.623047, 6);
  });
  it("t and chi-square", () => {
    expect(tCdf(-2.228, 2.228, 10)).toBeCloseTo(0.95, 3);
    expect(invT(0.975, 10)).toBeCloseTo(2.228139, 4);
    expect(chiSqUpperCdf(3.841, 1)).toBeCloseTo(0.05, 3);
  });
  it("evalDist validates params", () => {
    const ok = evalDist("normalCdf", { lower: -1, upper: 1, mean: 0, sd: 1 });
    expect(ok.ok).toBe(true);
    expect(evalDist("normalCdf", { lower: 0, upper: 1, mean: 0, sd: -1 }).ok).toBe(false);
    expect(evalDist("nope", {}).ok).toBe(false);
  });
});
