import { describe, expect, it } from "vitest";
import { gradeResponse } from "@vdm/math-kernel";

describe("math-kernel Algebra 1 grading extensions", () => {
  it("grades the PRIME sentinel and its aliases for irreducible polynomials", () => {
    const ans = { type: "expression", canonical: "PRIME", variables: ["x"], meta: { requiredForm: "factored_complete" } };
    expect(gradeResponse("PRIME", ans)).toMatchObject({ status: "correct", normalizedInput: "PRIME" });
    expect(gradeResponse("prime", ans).status).toBe("correct");
    expect(gradeResponse("irreducible", ans).status).toBe("correct");
    expect(gradeResponse("cannot be factored", ans).status).toBe("correct");
    expect(gradeResponse("not factorable", ans).status).toBe("correct");
    expect(gradeResponse("\\text{prime}", ans).status).toBe("correct");

    const trap = gradeResponse("(x+3)(x+3)", ans, {
      misconceptions: [{ tag: "freshman_dream", match: "(x+3)(x+3)", feedback: "Sum of squares is prime over the reals." }]
    });
    expect(trap.status).toBe("incorrect");
  });

  it("nudges unfactored GCFs with factor_out_gcf when requiredForm is factored_gcf", () => {
    const gcf = { type: "expression", canonical: "3x(2x + 5)", variables: ["x"], meta: { requiredForm: "factored_gcf" } };
    expect(gradeResponse("3x(2x + 5)", gcf).status).toBe("correct");
    expect(gradeResponse("(2x + 5)(3x)", gcf).status).toBe("correct");
    expect(gradeResponse("6x^2 + 15x", gcf)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
    expect(gradeResponse("3(2x^2 + 5x)", gcf)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
    expect(gradeResponse("x(6x + 15)", gcf)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
    expect(gradeResponse("3x(2x - 5)", gcf).status).toBe("incorrect");

    // 4-term grouping
    const grp = { type: "expression", canonical: "(x + 3)(y + 2)", variables: ["x", "y"], meta: { requiredForm: "factored_gcf" } };
    expect(gradeResponse("(x + 3)(y + 2)", grp).status).toBe("correct");
    expect(gradeResponse("xy + 2x + 3y + 6", grp)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
  });

  it("nudges partial factorizations with factor_out_gcf or factor_completely when requiredForm is factored_complete", () => {
    const monic = { type: "expression", canonical: "(x - 2)(x - 3)", variables: ["x"], meta: { requiredForm: "factored_complete" } };
    expect(gradeResponse("(x - 2)(x - 3)", monic).status).toBe("correct");
    expect(gradeResponse("(x - 3)(x - 2)", monic).status).toBe("correct");
    expect(gradeResponse("x^2 - 5x + 6", monic)).toMatchObject({ status: "needs_format", nudgeCode: "factor_completely" });

    const twoStep = { type: "expression", canonical: "2(x - 3)(x + 3)", variables: ["x"], meta: { requiredForm: "factored_complete" } };
    expect(gradeResponse("2(x - 3)(x + 3)", twoStep).status).toBe("correct");
    expect(gradeResponse("2(x + 3)(x - 3)", twoStep).status).toBe("correct");
    expect(gradeResponse("2x^2 - 18", twoStep)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
    expect(gradeResponse("(2x - 6)(x + 3)", twoStep)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
    expect(gradeResponse("2(x^2 - 9)", twoStep)).toMatchObject({ status: "needs_format", nudgeCode: "factor_completely" });

    const perfectSq = { type: "expression", canonical: "(2x - 5)^2", variables: ["x"], meta: { requiredForm: "factored_complete" } };
    expect(gradeResponse("(2x - 5)^2", perfectSq).status).toBe("correct");
    expect(gradeResponse("(2x - 5)(2x - 5)", perfectSq).status).toBe("correct");
    expect(gradeResponse("4x^2 - 20x + 25", perfectSq)).toMatchObject({ status: "needs_format", nudgeCode: "factor_completely" });

    const irredQuad = { type: "expression", canonical: "2(x^2 + 4)", variables: ["x"], meta: { requiredForm: "factored_complete" } };
    expect(gradeResponse("2(x^2 + 4)", irredQuad).status).toBe("correct");
    expect(gradeResponse("2x^2 + 8", irredQuad)).toMatchObject({ status: "needs_format", nudgeCode: "factor_out_gcf" });
  });

  it("nudges unsimplified variable radicals when requiredForm is simplified_radical", () => {
    const rad = { type: "radical", canonical: "4x^2 * sqrt(3x)", variables: ["x"], meta: { requiredForm: "simplified_radical" } };
    expect(gradeResponse("4x^2\\sqrt{3x}", rad).status).toBe("correct");
    expect(gradeResponse("\\sqrt{48x^5}", rad)).toMatchObject({ status: "needs_format", nudgeCode: "simplify_radical" });
    expect(gradeResponse("4\\sqrt{3x^5}", rad)).toMatchObject({ status: "needs_format", nudgeCode: "simplify_radical" });
    expect(gradeResponse("2x^2\\sqrt{12x}", rad)).toMatchObject({ status: "needs_format", nudgeCode: "simplify_radical" });
  });

  it("keeps factored_complete and factored_gcf opt-in when requiredForm is omitted", () => {
    expect(gradeResponse("x^2 - 5x + 6", { type: "expression", canonical: "(x - 2)(x - 3)", variables: ["x"] }).status).toBe("correct");
    expect(gradeResponse("6x^2 + 15x", { type: "expression", canonical: "3x(2x + 5)", variables: ["x"] }).status).toBe("correct");
  });
});
