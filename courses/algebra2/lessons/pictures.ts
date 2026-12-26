/**
 * Lesson pictures for Algebra 2 Unit 5, by skill.
 * Each picture uses its own lesson's numbers and stays legible with zero overlapping labels at 390 px.
 */
import type { VisualSpec } from "@vdm/contracts";
import { figure, graph, line, rect, text } from "../../../packages/core/visuals/figure-kit.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";

const math = (x: number, y: number, s: string, anchor: "start" | "middle" = "middle"): Part => ({
  k: "text",
  at: [x, y],
  s,
  anchor,
  math: true
});

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  // 5.1: A numeric fraction and a rational expression reduced side by side.
  "U5.S1": figure(
    252,
    "A numeric fraction and a rational expression reduced side by side. On the left, 12 over 18 is factored as 6 times 2 over 6 times 3, the common factor 6 cancels, leaving 2 over 3. On the right, x squared plus 5x plus 6 over x squared minus 4 is factored as (x plus 2)(x plus 3) over (x plus 2)(x minus 2), the common factor (x plus 2) cancels, leaving (x plus 3) over (x minus 2) for x not equal to negative 2 and 2.",
    text(94, 24, "Numbers"),
    text(286, 24, "Rational expression"),
    line([184, 14], [184, 240], { tone: "axis", dash: true, w: 1.5 }),
    // Left: 12/18 -> (6·2)/(6·3) -> 2/3
    math(94, 62, "12"),
    line([66, 72], [122, 72], { tone: "axis", w: 2 }),
    math(94, 96, "18"),
    math(94, 134, "6 · 2"),
    line([58, 144], [130, 144], { tone: "axis", w: 2 }),
    math(94, 168, "6 · 3"),
    math(94, 206, "2"),
    line([74, 214], [114, 214], { tone: "primary", w: 2.5 }),
    math(94, 236, "3"),
    // Right: (x^2+5x+6)/(x^2-4) -> ((x+2)(x+3))/((x+2)(x-2)) -> (x+3)/(x-2)
    math(286, 62, "x² + 5x + 6"),
    line([212, 72], [360, 72], { tone: "axis", w: 2 }),
    math(286, 96, "x² − 4"),
    math(286, 134, "(x + 2)(x + 3)"),
    line([204, 144], [368, 144], { tone: "axis", w: 2 }),
    math(286, 168, "(x + 2)(x − 2)"),
    math(286, 206, "x + 3"),
    line([242, 214], [330, 214], { tone: "primary", w: 2.5 }),
    math(286, 236, "x − 2")
  ),

  // 5.2: Two factored fractions with matching factors crossed out in pairs.
  "U5.S2": figure(
    228,
    "Two factored rational fractions multiplied together with matching factors paired and canceled. The first fraction is (x plus 3)(x minus 4) over (x minus 2) and the second fraction is 2(x minus 2) over (x minus 4)(x plus 5). Matching factors (x minus 4) and (x minus 2) cancel across the product, leaving 2(x plus 3) over (x plus 5).",
    text(200, 24, "Factor first, then cancel matching pairs"),
    math(108, 66, "(x + 3)(x − 4)"),
    line([32, 78], [184, 78], { tone: "axis", w: 2 }),
    math(108, 104, "x − 2"),
    math(200, 84, "·"),
    math(296, 66, "2(x − 2)"),
    line([218, 78], [374, 78], { tone: "axis", w: 2 }),
    math(296, 104, "(x − 4)(x + 5)"),
    text(200, 142, "Cancel (x − 4) and (x − 2)", "middle", true),
    math(200, 178, "2(x + 3)"),
    line([144, 190], [256, 190], { tone: "primary", w: 2.5 }),
    math(200, 216, "x + 5")
  ),

  // 5.3: Fraction bars showing why a common denominator is needed, then the same idea with x.
  "U5.S3": figure(
    256,
    "Fraction bars comparing 1 half plus 1 third rewritten as 3 sixths plus 2 sixths equals 5 sixths, placed above the rational sum 2 over (x plus 1) plus 3 over (x minus 1) rewritten over the common denominator (x plus 1)(x minus 1) to give (5x plus 1) over (x plus 1)(x minus 1).",
    text(200, 22, "1/2 + 1/3 = 3/6 + 2/6 = 5/6"),
    // Top bar: 3 sixths shaded primary, 2 sixths shaded secondary, 1 sixth empty
    rect(40, 38, 160, 28, { tone: "primary", shade: 0.2 }),
    rect(200, 38, 106, 28, { tone: "secondary", shade: 0.2 }),
    rect(306, 38, 54, 28, { tone: "axis", shade: 0.04 }),
    line([93, 38], [93, 66], { tone: "axis", w: 1 }),
    line([146, 38], [146, 66], { tone: "axis", w: 1 }),
    line([253, 38], [253, 66], { tone: "axis", w: 1 }),
    text(120, 88, "3/6", "middle", true),
    text(253, 88, "2/6", "middle", true),
    line([24, 110], [376, 110], { tone: "axis", dash: true, w: 1.5 }),
    text(200, 136, "Same idea with x: use LCD (x + 1)(x − 1)"),
    math(108, 172, "2(x − 1) + 3(x + 1)"),
    line([26, 184], [190, 184], { tone: "axis", w: 2 }),
    math(108, 210, "(x + 1)(x − 1)"),
    math(216, 190, "="),
    math(312, 172, "5x + 1"),
    line([244, 184], [380, 184], { tone: "primary", w: 2.5 }),
    math(312, 210, "(x + 1)(x − 1)")
  ),

  // 5.4: One graph with a hole, a vertical asymptote and a horizontal asymptote.
  // f(x) = (3(x - 2)(x + 4))/((x - 2)(x + 1)) -> reduced (3x + 12)/(x + 1), VA x = -1, HA y = 3, hole (2, 6), point (-4, 0)
  "U5.S4": graph(
    "Graph of a rational function on x from negative 8 to 8 and y from negative 4 to 10. A dashed vertical asymptote sits at x equals negative 1, and a dashed horizontal asymptote sits at y equals 3. An open circle marks the hole at (2, 6), and a solid point marks the x-intercept at (negative 4, 0).",
    {
      window: [-8, 8, -4, 10],
      grid: [2, 2],
      numbers: [2, 2],
      curves: [
        { kind: "vline", x: -1, dashed: true, tone: "secondary" },
        { kind: "hline", y: 3, dashed: true, tone: "secondary" },
        { kind: "rational", num: [3, 12], den: [1, 1], breaks: [-1], tone: "primary" }
      ],
      points: [[-4, 0]],
      open: [[2, 6]],
      labels: [
        [2, 6, "hole (2, 6)", 10, -14, "start"],
        [-4, 0, "(−4, 0)", -24, 48, "middle"]
      ]
    }
  ),

  // 5.5: An equation with each denominator cleared, and the excluded values listed first.
  "U5.S5": figure(
    244,
    "Three steps for solving x over (x minus 2) plus 2 over (x plus 3) equals 10 over (x squared plus x minus 6). First list the excluded values x not equal to 2 and x not equal to negative 3. Next multiply every term by the least common denominator (x minus 2)(x plus 3) to get x squared plus 5x minus 14 equals 0. Finally test candidates x equals 2 and x equals negative 7, rejecting 2 and keeping only negative 7.",
    text(200, 24, "1. Excluded first: x ≠ 2, x ≠ −3"),
    line([24, 38], [376, 38], { tone: "axis", dash: true, w: 1.5 }),
    text(200, 66, "2. Multiply every term by (x − 2)(x + 3)"),
    math(200, 102, "x(x + 3) + 2(x − 2) = 10"),
    math(200, 134, "x² + 5x − 14 = 0"),
    line([24, 154], [376, 154], { tone: "axis", dash: true, w: 1.5 }),
    text(200, 182, "3. Check every candidate against step 1"),
    math(106, 218, "x = 2 (excluded)"),
    math(294, 218, "x = −7 (valid)")
  ),

  // 5.6: Average cost falling toward the cost of one shirt: C(x) = (500 + 8x)/x.
  "U5.S6": graph(
    "Graph of average cost per shirt C(x) equals (500 plus 8x) over x for x from 0 to 300 shirts and y from 0 to 24 dollars. A dashed horizontal asymptote sits at y equals 8 dollars. Solid points mark (50, 18), (100, 13), and (200, 10.5) as the curve falls toward 8.",
    {
      window: [0, 300, 0, 24],
      grid: [50, 4],
      numbers: [100, 8],
      xTitle: "Shirts (x)",
      yTitle: "Average cost ($)",
      curves: [
        { kind: "hline", y: 8, dashed: true, tone: "secondary" },
        { kind: "rational", num: [8, 500], den: [1, 0], breaks: [0], tone: "primary" }
      ],
      points: [[50, 18], [100, 13], [200, 10.5]],
      labels: [
        [50, 18, "(50, 18)", 12, -10, "start"],
        [200, 10.5, "(200, 10.5)", 0, -18, "middle"]
      ]
    }
  )
};
