/** Fix plan item 10: the same math in another format counts, or the student is told what to change. */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { cleanNotation } from "@vdm/math-kernel";
import { answerFormatIssue, countsOnTest, gradeItem } from "../../packages/core/items/grade.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { config as prealgebraConfig } from "../../courses/prealgebra/config.ts";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { config as algebra1Config } from "../../courses/algebra1/config.ts";

type Answer = ProblemObject["answer"];
const base = prealgebra.generate("U3.S2", 1, { surface: "exam" });
function make(promptText: string, type: Answer["type"], canonical: string, form?: string): ProblemObject {
  return { ...base, promptText, promptLatex: null, answerType: type, misconceptions: [], answer: { type, canonical, ...(form ? { meta: { requiredForm: form } } : {}) } };
}
const status = (p: ProblemObject, s: string) => gradeItem(p, s).status;

const SOLVE = make("Solve for x:", "equation", "x = 12");
const HALF = make("Solve for x:", "equation", "x = 5/2");
const LINE = make("Write the linear equation y = mx + b represented by this table:", "equation", "y = 3x + 7");
const LIST = make("Enter both solutions separated by a comma:", "list", "1, 4");
const PAIR = make("Solve the system:", "ordered_pair", "(3, 4)");
const SCI = make("Write in normalized scientific notation:", "expression", "3.2 * 10^3", "scientific_notation");
const OR = make("Solve the compound inequality for x:", "inequality", "x < 5 or x >= 7");
const FRACTION = make("Compute and write as a fraction in lowest terms:", "fraction", "3/4", "simplified_fraction");

describe("the same math in another format", () => {
  it.each<[string, ProblemObject, string[]]>([
    ["solved equation", SOLVE, ["12", "x = 12", "X = 12", "12 = x", "x=12."]],
    ["equation with a fraction", HALF, ["5/2", "\\frac52", "x=\\frac52", "2.5", "2 1/2", "x=2\\:\\frac12"]],
    ["line", LINE, ["y = 3x + 7", "Y = 3X + 7", "y=3x\\:+\\:7"]],
    ["two solutions", LIST, ["1, 4", "4, 1", "x = 1, x = 4", "x=1,x=4", "x = 1 or x = 4", "1 or 4", "1\\lor4", "1\\:\\lor\\:4", "1\\land4", "1and4", "{1, 4}", "\\lbrace1,4\\rbrace", "\\left\\lbrace1,4\\right\\rbrace"]],
    ["two solutions with a fraction", make("Enter both solutions:", "list", "4, -1/2"), ["4,-\\frac12", "x=4,x=-\\frac12", "4,\\ -\\frac{1}{2}"]],
    ["plus or minus", make("Enter both solutions:", "list", "-3, 3"), ["±3", "\\pm3", "x=\\pm3"]],
    ["ordered pair", PAIR, ["(3, 4)", "3, 4", "x = 3, y = 4", "y = 4, x = 3", "\\left(3,4\\right)"]],
    ["scientific notation", SCI, ["3.2 * 10^3", "3.2x10^3", "3.2 X 10^3", "3.2 × 10³", "3.2x10^{3}"]],
    ["compound inequality", OR, ["x<5\\lor x\\ge7", "x<5\\:\\lor\\:x\\ge7", "x<5orx>=7", "X < 5 or X => 7", "x<5\\text{ or }x\\ge7"]],
    ["interval", make("Write in interval notation:", "interval", "(-2, 5]"), ["\\left(-2,5\\right\\rbrack", "(-2,5]"]],
    ["fraction", FRACTION, ["3/4", "\\frac34", "\\frac{3}{4}", "x = 3/4"]],
    ["money", make("Find the unit rate (dollars per pound):", "integer", "4"), ["4", "$4", "\\$4"]],
    ["percent", make("60 is what percent of 80?", "integer", "75"), ["75", "75%", "75\\%"]],
    ["degrees", make("Find the measure of each angle (in degrees):", "integer", "83"), ["83", "83°", "83^\\circ"]],
    ["large number", make("Find the exact value:", "integer", "100000000"), ["100,000,000"]],
    ["exponents", make("Simplify completely:", "expression", "9x^8*y^2"), ["9x⁸y²", "9X^8Y^2"]],
    ["undefined", make("Find the slope:", "fraction", "UNDEFINED"), ["undefined", "undef\\in ed", "Undefined"]],
    ["no solution", make("Solve for x:", "equation", "NO_SOLUTION"), ["no solution", "nosolution", "no\\:solution", "No real solutions", "NO_SOLUTION"]],
    ["all real numbers", make("Solve for x:", "equation", "INFINITE"), ["all real numbers", "allrealnumbers", "\\in f\\in ite", "infinitely many solutions"]]
  ])("%s", (_name, p, answers) => {
    for (const a of answers) expect(status(p, a), a).toBe("correct");
  });

  it("still rejects wrong answers typed in those formats", () => {
    expect(status(SOLVE, "13")).toBe("incorrect");
    expect(status(LIST, "x = 1, x = 5")).toBe("incorrect");
    expect(status(LIST, "±4")).toBe("incorrect");
    expect(status(PAIR, "x = 4, y = 3")).toBe("incorrect");
    expect(status(SCI, "3.2x10^4")).toBe("incorrect");
    expect(status(OR, "x<5\\lor x>7")).toBe("incorrect");
    expect(status(OR, "x<5\\land x\\ge7")).toBe("incorrect");
    expect(status(FRACTION, "\\frac43")).toBe("incorrect");
  });

  it("keeps capital and small letters apart when a formula uses both", () => {
    const p = make("Solve for A:", "equation", "A = a + b");
    expect(status(p, "A = a + b")).toBe("correct");
    expect(status(p, "a = A + b")).not.toBe("correct");
    expect(status(make("Solve for h:", "equation", "h = V/(3r)"), "h = v/(3r)")).toBe("correct");
  });

  it("does not let a new format skip unfinished work", () => {
    for (const [p, a] of [[SOLVE, "24/2"], [SOLVE, "X = 24/2"], [LIST, "x = 2 - 1, x = 4"], [SCI, "32x10^2"], [SCI, "3200"], [FRACTION, "\\frac68"], [LIST, "5/2 \\pm 3/2"]] as const) {
      const r = gradeItem(p, a);
      expect(r.status, a).toBe("needs_format");
      expect(countsOnTest(p, r), a).toBe(false);
    }
  });

  it("asks for the full equation when the question says to write one", () => {
    expect(gradeItem(LINE, "3x + 7")).toMatchObject({ status: "invalid", feedback: expect.stringMatching(/full equation/) });
    expect(status(make("Write the equation of the vertical line passing through (6, 0):", "equation", "x = 6"), "6")).toBe("invalid");
  });

  it("asks for an improper fraction only when the question does", () => {
    expect(gradeItem(make("Solve for x (leave non-integers as reduced improper fractions):", "equation", "x = 3/2"), "x = 1 1/2")).toMatchObject({ status: "needs_format", nudgeCode: "improper_fraction" });
  });

  it("explains units instead of saying the answer cannot be read", () => {
    expect(gradeItem(make("Find the area:", "integer", "49"), "49 cm")).toMatchObject({ status: "invalid", feedback: expect.stringMatching(/without units/) });
  });

  it("reads every Prealgebra and Algebra 1 key the way the math box writes it", () => {
    const missed: string[] = [];
    for (const [engine, config] of [[prealgebra, prealgebraConfig], [algebra1, algebra1Config]] as const) {
      for (const sk of config.units.flatMap((u) => u.skills)) {
        for (let i = 1; i <= 8; i++) {
          const p = engine.generate(sk.id, i * 7919, { surface: "exam" });
          if (p.itemType !== "free_response") continue;
          const boxed = p.answer.canonical
            .replace(/(?<![\d)])(\d+)\/(\d+)(?!\d)/g, (_, a: string, b: string) => (a.length + b.length === 2 ? `\\frac${a}${b}` : `\\frac{${a}}{${b}}`))
            .replace(/ or /g, "\\lor ")
            .replace(/ and /g, "\\land ")
            .replace(/<=/g, "\\le")
            .replace(/>=/g, "\\ge");
          if (gradeItem(p, boxed).status !== "correct") missed.push(`${sk.id} ${boxed} (${p.answer.canonical})`);
        }
      }
    }
    expect(missed).toEqual([]);
  });

  it("leaves clean input alone", () => {
    for (const s of ["x = 12", "(1/2)x - 1", "\\frac{1}{2}x", "\\sqrt{72x^{3}}", "[0, 4)"]) expect(cleanNotation(s)).toBe(s);
  });
});

describe("the check before a test is submitted", () => {
  it("lists answers that cannot be read or are the wrong kind, right or wrong", () => {
    for (const a of ["0.75", "0.8"]) expect(answerFormatIssue(FRACTION, a)).toMatch(/asks for a fraction/);
    for (const a of ["3200", "99"]) expect(answerFormatIssue(SCI, a)).toMatch(/scientific notation/);
    for (const a of ["3x + 7", "5x"]) expect(answerFormatIssue(LINE, a)).toMatch(/full equation/);
    expect(answerFormatIssue(SOLVE, "x = = 3")).toMatch(/couldn't read/);
  });

  it("never warns that an answer is unfinished or wrong, and ignores blanks", () => {
    for (const [p, a] of [[FRACTION, "6/8"], [FRACTION, "5/9"], [SOLVE, "2x = 24"], [SOLVE, "13"], [SCI, "32 * 10^2"], [SOLVE, ""], [SOLVE, "  "]] as const) expect(answerFormatIssue(p, a), a).toBeNull();
  });
});
