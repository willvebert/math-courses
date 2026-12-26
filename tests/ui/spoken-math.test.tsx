/** Math and graphs for students who cannot see them: MathML in text, words in buttons, and graph descriptions. */
import { cleanup, render } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import type { CourseModule, ProblemObject } from "@vdm/contracts";
import act from "../../courses/act-math/index.ts";
import algebra1 from "../../courses/algebra1/index.ts";
import algebra2 from "../../courses/algebra2/index.ts";
import geometry from "../../courses/geometry/index.ts";
import prealgebra from "../../courses/prealgebra/index.ts";
import sat from "../../courses/sat-math/index.ts";
import { renderLatex } from "../../packages/core/render/katex.ts";
import { RichText, TeX } from "../../packages/core/render/RichMath.tsx";
import { speakMath } from "../../packages/core/render/speak.ts";
import { describePlane } from "../../packages/core/visuals/describe.ts";

afterEach(cleanup);
const say = (latex: string) => speakMath(renderLatex(latex));

describe("math in words", () => {
  it.each([
    ["x^2+5x+6=0", "x squared plus 5 x plus 6 equals 0"],
    ["\\frac{x+1}{2}", "start fraction, x plus 1, over, 2, end fraction"],
    ["x+\\frac{1}{2}", "x plus 1 over 2"],
    ["3\\frac{7}{8}", "3 and 7 over 8"],
    ["-3 \\le x < 5", "negative 3 is less than or equal to x is less than 5"],
    ["8 - (-2)", "8 minus open parenthesis negative 2 close parenthesis"],
    ["2|x-4|=7", "2 absolute value of x minus 4 end absolute value equals 7"],
    ["x^{-2}", "x to the power negative 2"],
    ["10(4)^{t+2}-1", "10 open parenthesis 4 close parenthesis to the power t plus 2, end power, minus 1"],
    ["\\sqrt{x+4}-1", "square root of x plus 4, end root, minus 1"],
    ["\\sqrt[3]{27}", "cube root of 27"],
    ["f^{-1}(x)", "f inverse open parenthesis x close parenthesis"],
    ["\\begin{cases} x+y=5 \\\\ y=2 \\end{cases}", "line 1: x plus y equals 5; line 2: y equals 2"],
    ["\\angle ABC = 40^\\circ", "angle A B C equals 40 degrees"],
    ["x_1", "x sub 1"],
    ["0.\\overline{3}", "0. 3 repeating"]
  ])("%s", (latex, words) => expect(say(latex)).toBe(words));

  it("keeps different answers different: x² is not x2, and a fraction keeps its bar", () => {
    const pairs = [["x^2", "x2"], ["\\frac{x+1}{2}", "x+\\frac{1}{2}"], ["\\sqrt{x+4}", "\\sqrt{x}+4"], ["2^{x+1}", "2^x+1"], ["-3^2", "(-3)^2"]];
    for (const [a, b] of pairs) expect(say(a!)).not.toBe(say(b!));
  });
});

describe("formulas on the page", () => {
  it("carry MathML for screen readers, look the same, and leave out the LaTeX source", () => {
    const { container } = render(<RichText text="Solve $x^2 = 9$." />);
    expect(container.querySelector(".katex-mathml math msup")).not.toBeNull();
    expect(container.querySelector(".katex-html")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.innerHTML).not.toContain("annotation");
  });

  it("are read as words inside a button, where MathML would be flattened", () => {
    const { container } = render(<button type="button"><TeX latex={"\\frac{x+1}{2} < y"} /></button>);
    expect(container.querySelector("math")).toBeNull();
    expect(container.querySelector(".sr-only")!.textContent!.trim()).toBe("start fraction, x plus 1, over, 2, end fraction is less than y");
  });
});

const courses: [string, CourseModule][] = [["prealgebra", prealgebra], ["algebra1", algebra1], ["geometry", geometry], ["algebra2", algebra2], ["sat", sat], ["act", act]];
const problems = (m: CourseModule, seeds: number): ProblemObject[] =>
  m.config.units.flatMap((u) => u.skills.flatMap((s) => Array.from({ length: seeds }, (_, i) => m.engine.generate(s.id, 4000 + i * 61, { surface: "study" }))));

describe("every course", () => {
  it.each(courses)("%s: every math answer choice has words, and no two choices sound the same", (_, m) => {
    const bad: string[] = [];
    for (const p of problems(m, 15)) {
      const words = (p.choices ?? []).filter((c) => c.latex && !c.label.includes("$")).map((c) => say(c.latex!));
      if (words.some((w) => !w) || new Set(words).size !== words.length) bad.push(`${p.id}: ${words.join(" / ")}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("graph descriptions", () => {
  const planes = (skill: string) =>
    Array.from({ length: 80 }, (_, i) => algebra1.engine.generate(skill, 1000 + i * 77, { surface: "study" })).flatMap((p) => (p.visual?.type === "coord-plane" ? [{ p, words: describePlane(p.visual as Parameters<typeof describePlane>[0]) }] : []));

  it("describes both lines of a system and never says where they cross", () => {
    const all = [...planes("U2.S1"), ...planes("U7.S6")];
    expect(all.length).toBeGreaterThan(60);
    for (const { p, words } of all) {
      if (p.answer.type === "ordered_pair" && p.answer.canonical !== "NO_SOLUTION") expect(words, p.id).not.toContain(p.answer.canonical.replaceAll("-", "−"));
      expect(words, p.id).toMatch(/(Line|Curve) 1: .* through .*; Line 2: .* through /);
    }
    expect(all[0]!.words).toBe("Coordinate plane, x from −7 to 7, y from −7 to 7; Line 1: a solid line that rises from left to right, through (−2, 0) and (−1, 1); Line 2: a solid line that falls from left to right, through (−5, 0) and (−3, −4)");
  });

  it("says which side is shaded, whether ends are open, and where a parabola turns", () => {
    for (const { p, words } of planes("U2.S5")) {
      const right = p.choices!.find((c) => c.isCorrect)!;
      expect(words, p.id).toMatch(/a (solid|dashed) line that (rises|falls).*; shaded (above|below) the line$/);
      expect(right).toBeTruthy();
    }
    for (const { words } of planes("U3.S2")) expect(words).toMatch(/(open point.*closed point|closed point.*open point).*a solid segment from/);
    for (const { words } of planes("U3.S3")) expect(words).toMatch(/opens (up|down), with its (lowest|highest) point at/);
  });

  it("gives the values in Algebra 1 dot plots and scatter plots, and describes Algebra 2 rational graphs without revealing the formula", () => {
    const label = (type: string, data: Record<string, unknown>) => algebra1.visuals![type]!(data).ariaLabel;
    expect(label("algebra-dot-plot", { seriesA: [2, 2, 5], seriesB: [3], labelA: "Set A", labelB: "Set B" })).toBe("Two dot plots. Set A: 2 has 2 dots, 5 has 1 dot. Set B: 3 has 1 dot.");
    expect(label("algebra-scatter-residual", { mode: "residual", points: [{ x: 1, y: -2 }], caption: "Residual Plot" })).toBe("Residual Plot. Points: (1, −2). A dashed line marks zero.");
    const ratLabel = algebra2.visuals!["fn-graph"]!({
      window: [-7, 7, -7, 7],
      grid: [1, 1],
      numbers: [2, 2],
      curves: [
        { kind: "vline", x: -1, dashed: true, tone: "secondary" },
        { kind: "hline", y: 2, dashed: true, tone: "secondary" },
        { kind: "rational", num: [2, 5], den: [1, 1], breaks: [-1], tone: "primary" }
      ],
      points: [[-2, -1]],
      open: [[2, 3]]
    }).ariaLabel;
    expect(ratLabel).toContain("dashed vertical asymptote at x = −1");
    expect(ratLabel).toContain("dashed horizontal asymptote at y = 2");
    expect(ratLabel).toContain("open circle (hole) at (2, 3)");
    expect(ratLabel).not.toMatch(/f\(x\)|2x/);
  });
});
