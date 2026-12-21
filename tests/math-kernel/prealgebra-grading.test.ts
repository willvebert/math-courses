import { describe, expect, it } from "vitest";
import { gradeResponse } from "@vdm/math-kernel";

describe("math-kernel Prealgebra grading extensions", () => {
  it("grades UNDEFINED, NO_SOLUTION, and INFINITE sentinels with aliases and traps", () => {
    expect(gradeResponse("undefined", { type: "decimal", canonical: "UNDEFINED" }).status).toBe("correct");
    expect(gradeResponse("DNE", { type: "fraction", canonical: "UNDEFINED" }).status).toBe("correct");
    const zeroTrap = gradeResponse("0", { type: "fraction", canonical: "UNDEFINED" }, {
      misconceptions: [{ tag: "zero_div_swap", match: "0", feedback: "Zero on the bottom is undefined." }]
    });
    expect(zeroTrap.status).toBe("incorrect");
    expect(zeroTrap.misconceptionTag).toBe("zero_div_swap");

    expect(gradeResponse("no solution", { type: "equation", canonical: "NO_SOLUTION" }).status).toBe("correct");
    expect(gradeResponse("All Real Numbers", { type: "equation", canonical: "INFINITE" }).status).toBe("correct");
    const zeroSolTrap = gradeResponse("no solution", { type: "equation", canonical: "x = 0", variables: ["x"] }, {
      misconceptions: [{ tag: "zero_solution_as_none", match: "NO_SOLUTION", feedback: "x = 0 is a valid solution." }]
    });
    expect(zeroSolTrap.status).toBe("incorrect");
    expect(zeroSolTrap.misconceptionTag).toBe("zero_solution_as_none");
  });

  it("grades compound AND and OR inequalities flexibly", () => {
    const orAns = { type: "inequality", canonical: "x <= -4 or x > 2", variables: ["x"] };
    expect(gradeResponse("x <= -4 or x > 2", orAns).status).toBe("correct");
    expect(gradeResponse("2 < x or -4 >= x", orAns).status).toBe("correct");
    expect(gradeResponse("x < -4 or x > 2", orAns).status).toBe("incorrect");
    expect(gradeResponse("-4 <= x < 2", orAns).status).toBe("incorrect");

    const andAns = { type: "inequality", canonical: "-5 <= x < 2", variables: ["x"] };
    expect(gradeResponse("-5 <= x < 2", andAns).status).toBe("correct");
    expect(gradeResponse("x >= -5 and x < 2", andAns).status).toBe("correct");
    expect(gradeResponse("x < 2 and -5 <= x", andAns).status).toBe("correct");
    expect(gradeResponse("x <= -5 or x > 2", andAns).status).toBe("incorrect");
  });

  it("applies non-penalizing format nudges for prime factorization, sci notation, radicals, and exact pi", () => {
    const pf = { type: "expression", canonical: "2^4 * 5", meta: { requiredForm: "prime_factorization" } };
    expect(gradeResponse("2^4 * 5", pf).status).toBe("correct");
    expect(gradeResponse("2*2*2*2*5", pf).status).toBe("correct");
    expect(gradeResponse("80", pf)).toMatchObject({ status: "needs_format", nudgeCode: "use_prime_factorization" });
    expect(gradeResponse("4 * 20", pf)).toMatchObject({ status: "needs_format", nudgeCode: "use_prime_factorization" });

    const sci = { type: "expression", canonical: "2.5 * 10^-2", meta: { requiredForm: "scientific_notation" } };
    expect(gradeResponse("2.5 * 10^-2", sci).status).toBe("correct");
    expect(gradeResponse("2.5 \\times 10^{-2}", sci).status).toBe("correct");
    expect(gradeResponse("0.025", sci)).toMatchObject({ status: "needs_format", nudgeCode: "use_scientific_notation" });
    expect(gradeResponse("25 * 10^-3", sci)).toMatchObject({ status: "needs_format", nudgeCode: "use_scientific_notation" });

    const rad = { type: "radical", canonical: "6sqrt(2)", meta: { requiredForm: "simplified_radical" } };
    expect(gradeResponse("6\\sqrt{2}", rad).status).toBe("correct");
    expect(gradeResponse("sqrt(72)", rad)).toMatchObject({ status: "needs_format", nudgeCode: "simplify_radical" });
    expect(gradeResponse("3sqrt(8)", rad)).toMatchObject({ status: "needs_format", nudgeCode: "simplify_radical" });

    const pi = { type: "expression", canonical: "64pi", meta: { requiredForm: "exact_pi" } };
    expect(gradeResponse("64\\pi", pi).status).toBe("correct");
    expect(gradeResponse("64pi", pi).status).toBe("correct");
  });

  it("accepts '2 and 3' or '2, 3' for unordered integer-bound lists", () => {
    const ans = { type: "list", canonical: "2, 3" };
    expect(gradeResponse("2 and 3", ans).status).toBe("correct");
    expect(gradeResponse("3 and 2", ans).status).toBe("correct");
    expect(gradeResponse("2, 3", ans).status).toBe("correct");
    expect(gradeResponse("2 and 4", ans).status).toBe("incorrect");
  });
});
