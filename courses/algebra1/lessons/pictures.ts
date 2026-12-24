/** Lesson pictures for Algebra 1, by skill. Each one uses its lesson's own numbers (checked by `tests/lessons/lesson-pictures.test.ts`). */
import type { VisualSpec } from "@vdm/contracts";
import { axis, crossTouchMiss, dot, figure, graph, line, place, range, rect, sample, scale, span, text } from "../../../packages/core/visuals/figure-kit.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";

const near = scale(-3, 9, 30, 370);
const two = scale(-2, 6, 30, 370);
const books = (v: number): number => 22 + v * 16.4;
const sets = scale(3, 17, 30, 370);
/** One row of dots; equal values are stacked. */
const dots = (values: readonly number[], X: (v: number) => number, y: number): Part[] => values.map((v, i) => dot([X(v), y - 14 * values.slice(0, i).filter((u) => u === v).length]));
/** A small residual plot: points above and below a dashed zero line. */
const residuals = (x: number, ys: readonly number[], a: string, b: string): Part[] => [
  line([x, 20], [x, 140], { tone: "axis" }), line([x, 80], [x + 160, 80], { tone: "axis", dash: true }), text(x - 6, 86, "0", "end", true),
  ...ys.map((y, i) => dot([x + 18 + i * 25, 80 - y * 10])), text(x + 80, 168, a), text(x + 80, 191, b)
];

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  "U1.S1": graph("The line through (−3, 5) with slope 2/3. From (−3, 5), go right 3 and up 2 to reach (0, 7), the y-intercept.", {
    window: [-7, 5, -1, 11], grid: [1, 1], numbers: [2, 2], points: [[-3, 5], [0, 7]],
    curves: [{ kind: "line", m: 2 / 3, b: 7 }, { kind: "poly", pts: [[-3, 5], [0, 5], [0, 7]], dashed: true, tone: "secondary" }],
    labels: [[-3, 5, "(−3, 5)", -8, -8, "end"], [0, 7, "(0, 7)", 10, 20, "start"], [-1, 5, "right 3", 0, 20, "end"], [0, 6, "up 2", 8, 20, "start"]] }),

  "U1.S2": graph("The line 3x + 4y = 12. It crosses the x-axis at (4, 0), where y = 0, and the y-axis at (0, 3), where x = 0.", {
    window: [-2, 8, -2, 5], grid: [1, 1], numbers: [2, 2], points: [[4, 0], [0, 3]], curves: [{ kind: "line", m: -0.75, b: 3 }],
    labels: [[4, 0, "(4, 0): y = 0", 4, -12, "start"], [0, 3, "(0, 3): x = 0", 12, -10, "start"]] }),

  "U1.S3": figure(196, "Two sketches. On the left, two parallel lines both have slope 2/3 and never meet. On the right, a line with slope 2/3 and a line with slope −3/2 meet at a right angle.",
    line([20, 100], [140, 20], { w: 2.5 }), line([60, 128], [180, 48], { w: 2.5 }), text(100, 164, "parallel:"), text(100, 187, "both 2/3"),
    line([225, 124], [375, 24], { w: 2.5 }), line([264.3, 20], [335.7, 127.1], { w: 2.5, tone: "secondary" }), { k: "square", at: [300, 74], u: [0.832, -0.555], v: [0.555, 0.832] }, text(300, 164, "perpendicular:"), text(300, 187, "2/3 and −3/2")),

  "U1.S4": graph("A graph of cost in dollars against hours. The line starts at 30 dollars, the setup fee, and goes up 18 dollars for each hour. At 1 hour it is 48 dollars.", {
    window: [0, 5, 0, 130], grid: [1, 10], numbers: [1, 30], xTitle: "hours", yTitle: "cost (dollars)", points: [[0, 30], [1, 48]],
    curves: [{ kind: "line", m: 18, b: 30 }, { kind: "poly", pts: [[0, 30], [1, 30], [1, 48]], dashed: true, tone: "secondary" }],
    labels: [[0, 30, "$30 setup fee: b = 30", 14, 26, "start"], [1, 38, "+ $18 per hour: m = 18", 10, 4, "start"]] }),

  "U1.S6": figure(120, "A number line from −3 to 9. The solutions of |x − 3| = 5 are the two points 5 units from 3: −2 on the left and 8 on the right.",
    text(near(0.5), 24, "5 units"), text(near(5.5), 24, "5 units"), span([near(-2), 38], [near(3) - 3, 38]), span([near(3) + 3, 38], [near(8), 38]),
    axis(62, near, range(-3, 9), [-2, 0, 3, 8]), dot([near(-2), 62]), dot([near(8), 62]), line([near(3), 50], [near(3), 70], { w: 3 }), text(200, 114, "|x − 3| = 5")),

  "U1.S7": figure(204, "Two number lines. |x − 2| ≤ 3 is the segment from −1 to 5 with closed dots, everything within 3 of 2. |x − 2| > 3 is the two rays outside, x < −1 and x > 5, with open dots.",
    text(16, 22, "|x − 2| ≤ 3: between", "start"), axis(48, two, range(-2, 6)), line([two(-1), 48], [two(5), 48], { w: 6 }), dot([two(-1), 48]), dot([two(5), 48]),
    text(16, 128, "|x − 2| > 3: outside", "start"), axis(154, two, range(-2, 6)), line([two(-1), 154], [16, 154], { w: 6, arrow: "end" }), line([two(5), 154], [384, 154], { w: 6, arrow: "end" }), dot([two(-1), 154], true), dot([two(5), 154], true)),

  "U2.S1": graph("The lines y = 2x − 1 and x + y = 5 cross at (2, 3). That point is on both lines, so it is the solution of the system.", {
    window: [-2, 7, -3, 7], grid: [1, 1], numbers: [2, 2], points: [[2, 3]], curves: [{ kind: "line", m: 2, b: -1 }, { kind: "line", m: -1, b: 5, tone: "secondary", dashed: true }],
    labels: [[2, 3, "(2, 3): on both", 14, 5, "start"], [3.9, 6.1, "y = 2x − 1", 0, 0, "start"], [4.2, 1.4, "x + y = 5", 0, 0, "start"]] }),

  "U2.S5": graph("The boundary line y = 2x − 4 is dashed, because points on it are not solutions of 2x − y > 4. The side below the line is shaded. The test point (0, 0) is on the side that is not shaded.", {
    window: [-3, 6, -6, 4], grid: [1, 1], numbers: [2, 2], points: [[0, 0]], region: [{ m: 2, b: -4, side: "below" }], curves: [{ kind: "line", m: 2, b: -4, dashed: true }],
    labels: [[0, 0, "(0, 0): false", -8, -10, "end"], [3.9, -2.6, "2x − y > 4"], [3.9, -3.6, "is true here"]] }),

  "U2.S6": graph("Two cost lines. Plan 1 is y = 12x + 40 and plan 2 is y = 20x. Plan 2 starts lower but rises faster. The lines meet at the break-even point, (5, 100), where both cost the same.", {
    window: [0, 8, 0, 160], grid: [1, 20], numbers: [2, 40], points: [[5, 100]], curves: [{ kind: "line", m: 12, b: 40 }, { kind: "line", m: 20, b: 0, tone: "secondary", dashed: true }],
    labels: [[5, 100, "break-even", -10, -28, "end"], [5, 100, "(5, 100)", -10, -6, "end"], [0.3, 82, "y = 12x + 40", 0, 0, "start"], [2, 18, "y = 20x", 0, 0, "start"]] }),

  "U3.S1": figure(214, "Two sketches with a vertical line. On the left, the vertical line meets a U-shaped graph once, so the graph is a function. On the right, it meets a sideways curve twice, so the graph is not a function.",
    line([20, 130], [180, 130], { tone: "axis" }), { k: "curve", pts: place(sample((x) => x * x, -1, 1), [100, 120], 66, 90) }, line([130, 14], [130, 146], { tone: "secondary", dash: true }), dot([130, 120 - 90 * (30 / 66) ** 2], false, "secondary"),
    text(100, 172, "meets once:"), text(100, 195, "a function"),
    line([220, 130], [380, 130], { tone: "axis" }), { k: "curve", pts: place(sample((y) => y * y, -1, 1).map(([y, x]) => [x, y] as const), [240, 72], 120, 50) }, line([300, 14], [300, 146], { tone: "secondary", dash: true }), dot([300, 72 - 50 * Math.SQRT1_2], false, "secondary"), dot([300, 72 + 50 * Math.SQRT1_2], false, "secondary"),
    text(300, 172, "meets twice:"), text(300, 195, "not a function")),

  "U3.S2": graph("A segment from an open circle at (−3, 1) to a solid dot at (4, 6). Its shadow on the x-axis is the domain, from −3 to 4. Its shadow on the y-axis is the range, from 1 to 6. The value at the open circle is not included in either one.", {
    window: [-5, 6, -2, 8], grid: [1, 1], numbers: [20, 20], points: [[4, 6]], open: [[-3, 1]],
    curves: [{ kind: "poly", pts: [[-3, 1], [4, 6]] }, ...[[[-3, 1], [-3, 0]], [[4, 6], [4, 0]], [[-3, 1], [0, 1]], [[4, 6], [0, 6]]].map((pts) => ({ kind: "poly", pts, dashed: true, tone: "axis" })), ...[[-3, 0, 4, 0], [0, 1, 0, 6]].flatMap(([a, b, c, d]) => [-0.05, 0, 0.05].map((o) => ({ kind: "poly", pts: b === d ? [[a, b! + o], [c, d! + o]] : [[a! + o, b], [c! + o, d]], tone: "secondary" })))],
    labels: [[-3, 1, "(−3, 1)", -8, -10, "end"], [4, 6, "(4, 6)", 2, -12], [0.2, 0, "domain (−3, 4]", 0, 22, "start"], [0, 4.6, "range (1, 6]", -10, 0, "end"]] }),

  "U3.S3": graph("A parabola that opens downward with vertex (3, 8). To the left of x = 3 it is increasing. To the right of x = 3 it is decreasing. A dashed line marks x = 3.", {
    window: [-1, 7, -1, 10], grid: [1, 1], numbers: [2, 2], points: [[3, 8]], curves: [{ kind: "parabola", a: -0.6, h: 3, k: 8 }, { kind: "poly", pts: [[3, 8], [3, 0]], dashed: true, tone: "secondary" }],
    labels: [[3, 8, "vertex (3, 8)", 0, -14], [1.5, 2, "increasing"], [1.5, 1, "x < 3"], [4.55, 2, "decreasing"], [4.55, 1, "x > 3"]] }),

  "U3.S4": graph("The curve f(x) = x² + 2 with the points (1, 3) and (4, 18) joined by a straight line. From one point to the other the run is 3 and the rise is 15, so the average rate of change is 15 over 3, or 5.", {
    window: [-1, 6, 0, 22], grid: [1, 2], numbers: [1, 4], points: [[1, 3], [4, 18]],
    curves: [{ kind: "parabola", a: 1, h: 0, k: 2 }, { kind: "poly", pts: [[1, 3], [4, 18]], tone: "secondary" }, { kind: "poly", pts: [[1, 3], [4, 3], [4, 18]], dashed: true, tone: "secondary" }],
    labels: [[1, 3, "(1, 3)", 8, 20, "start"], [4, 18, "(4, 18)", -10, -4, "end"], [2.9, 3, "run 3", 0, 20], [4, 10, "rise 15", 8, 0, "start"], [2.1, 13.2, "15/3 = 5", 0, 0]] }),

  "U3.S5": graph("The graph of f(x) = −2|x + 4| + 3 is an upside-down V. Its vertex is (−4, 3).", {
    window: [-9, 2, -7, 6], grid: [1, 1], numbers: [2, 2], points: [[-4, 3]], curves: [{ kind: "abs", a: -2, h: -4, k: 3 }],
    labels: [[-4, 3, "vertex (−4, 3)", 0, -14], [-4, -4, "a = −2:"], [-4, -5.1, "opens down"]] }),

  "U3.S6": graph("The terms of the sequence 5, 9, 13, 17 as points above n = 1, 2, 3 and 4. Each step to the next term goes up 4. The points lie on a straight line.", {
    window: [0, 5, 0, 20], grid: [1, 2], numbers: [1, 4], xTitle: "term number n", yTitle: "value", points: [[1, 5], [2, 9], [3, 13], [4, 17]],
    curves: [[1, 5], [2, 9], [3, 13]].map(([n, v]) => ({ kind: "poly", pts: [[n, v], [n! + 1, v], [n! + 1, v! + 4]], dashed: true, tone: "secondary" })),
    labels: [[1, 5, "5", -10, -4, "end"], [2, 9, "9", -10, -4, "end"], [3, 13, "13", -10, -4, "end"], [4, 17, "17", -10, -4, "end"], [2, 7, "+4", 8, 5, "start"], [3, 11, "+4", 8, 5, "start"], [4, 15, "+4", 8, 5, "start"]] }),

  "U4.S2": graph("Two curves. The growth curve, 5 times 2 to the x, starts at (0, 5) and gets steeper as it rises. The decay curve, 80 times one half to the x, starts at (0, 80) and gets closer and closer to y = 0 without touching it.", {
    window: [0, 5, 0, 90], grid: [1, 10], numbers: [1, 20], points: [[0, 5], [1, 10], [2, 20], [3, 40], [4, 80], [0, 80], [1, 40], [3, 10]],
    curves: [{ kind: "exp", a: 5, b: 2 }, { kind: "exp", a: 80, b: 0.5, tone: "secondary", dashed: true }],
    labels: [[0.6, 72, "decay: 80, 40, 20, 10", 0, 0, "start"], [3.05, 32, "growth:", 0, 0, "start"], [3.05, 24, "5, 10, 20, 40", 0, 0, "start"]] }),

  "U4.S5": figure(236, "A sketch of two graphs. The linear graph is straight and starts higher. The exponential graph curves upward. It starts lower, then crosses the line and stays above it.",
    line([40, 190], [380, 190], { tone: "axis", arrow: "end" }), line([40, 190], [40, 10], { tone: "axis", arrow: "end" }),
    line([40, 150], [370, 84], { w: 2.5, tone: "secondary", dash: true }), { k: "curve", pts: sample((x) => 190 - 10 * Math.exp((x - 40) / 105), 40, 336) },
    text(56, 88, "linear:", "start"), text(56, 110, "adds the same", "start"), text(286, 32, "exponential:", "end"), text(286, 54, "multiplies", "end"), text(210, 220, "time")),

  "U5.S2": figure(212, "A rectangle a + b wide and c + d tall, cut into four rooms. Their areas are ac, bc, ad and bd. The whole area is the sum of the four.",
    rect(70, 34, 180, 80), rect(250, 34, 100, 80, { shade: 0.2 }), rect(70, 114, 180, 56, { shade: 0.2 }), rect(250, 114, 100, 56, { shade: 0.3 }),
    text(160, 24, "a"), text(300, 24, "b"), text(54, 80, "c"), text(54, 148, "d"), text(160, 80, "ac"), text(300, 80, "bc"), text(160, 148, "ad"), text(300, 148, "bd"), text(200, 200, "(a + b)(c + d) = ac + ad + bc + bd")),

  "U6.S1": graph("The parabola f(x) = x² − 4x + 1 opens upward. Its axis of symmetry is the dashed line x = 2. The vertex, (2, −3), is the lowest point. The y-intercept is (0, 1).", {
    window: [-2, 6, -5, 6], grid: [1, 1], numbers: [10, 2], points: [[2, -3], [0, 1]], curves: [{ kind: "parabola", a: 1, h: 2, k: -3 }, { kind: "poly", pts: [[2, -5], [2, 6]], dashed: true, tone: "secondary" }],
    labels: [[2, -3, "vertex (2, −3)", 8, 24, "start"], [0, 1, "(0, 1)", 12, -4, "start"], [2, 4.6, "x = 2", 8, 0, "start"]] }),

  "U6.S2": graph("Two parabolas. The parent, y = x², opens upward from (0, 0). The graph of y = −2(x + 3)² + 5 has vertex (−3, 5). It is shifted left 3 and up 5, opens downward and is narrower.", {
    window: [-7, 8, -5, 8], grid: [1, 1], numbers: [2, 2], points: [[0, 0], [-3, 5]], curves: [{ kind: "parabola", a: 1, h: 0, k: 0, dashed: true, tone: "secondary" }, { kind: "parabola", a: -2, h: -3, k: 5 }],
    labels: [[-3, 5, "(−3, 5)", -8, -8, "end"], [1.6, 1, "y = x²", 0, 0, "start"], [0.4, -3.2, "y = −2(x + 3)² + 5", 0, 0, "start"]] }),

  "U6.S3": graph("The parabola f(x) = (x − 1)(x − 7). It crosses the x-axis at the zeros, 1 and 7. The axis of symmetry is halfway between them at x = 4, and the vertex is (4, −9).", {
    window: [-1, 9, -11, 8], grid: [1, 1], numbers: [20, 4], points: [[1, 0], [7, 0], [4, -9]], curves: [{ kind: "parabola", a: 1, h: 4, k: -9 }, { kind: "poly", pts: [[4, 0], [4, -9]], dashed: true, tone: "secondary" }],
    labels: [[1, 0, "zero 1", 12, -10, "start"], [7, 0, "zero 7", -12, -10, "end"], [4, 2.6, "halfway: x = 4"], [4, -9, "(4, −9)", 0, 24], [2.9, -3, "3", 0, 0], [5.1, -3, "3", 0, 0]] }),

  "U6.S4": graph("One parabola that opens upward. Standard form shows the y-intercept (0, 10). Factored form shows the zeros (1, 0) and (5, 0). Vertex form shows the lowest point, (3, −8).", {
    window: [-1, 7, -11, 11], grid: [1, 2], numbers: [2, 4], points: [[0, 10], [1, 0], [5, 0], [3, -8]], curves: [{ kind: "parabola", a: 2, h: 3, k: -8 }],
    labels: [[0, 10, "Standard form: (0, 10)", 14, 5, "start"], [3, 3.2, "Factored form:", 0, 0], [1, 0, "(1, 0)", 9, -9, "start"], [5, 0, "(5, 0)", -9, -9, "end"], [3, -8, "Vertex form: (3, −8)", 0, 24]] }),

  "U6.S5": graph("A graph of height in feet against time in seconds for h(t) = −16t² + 64t + 8. It starts at 8 feet, rises to its peak at (2, 72), then falls to the ground. The peak time is 2 seconds and the maximum height is 72 feet.", {
    window: [0, 5, 0, 90], grid: [1, 10], numbers: [1, 20], xTitle: "time (seconds)", yTitle: "height (feet)", points: [[0, 8], [2, 72]], curves: [{ kind: "parabola", a: -16, h: 2, k: 72 }, { kind: "poly", pts: [[2, 72], [2, 0]], dashed: true, tone: "secondary" }],
    labels: [[2, 72, "maximum height 72", 0, -14], [2, 24, "peak time", 8, 0, "start"], [2, 16, "t = 2", 8, 0, "start"]] }),

  "U7.S2": figure(262, "A square x by x with a 3 by x strip on its right side and another below it. Together they nearly make a larger square, x + 3 on each side. The missing corner is 3 by 3, or 9.",
    rect(110, 34, 130, 130), rect(240, 34, 56, 130, { shade: 0.25 }), rect(110, 164, 130, 56, { shade: 0.25 }), rect(240, 164, 56, 56, { tone: "secondary", shade: 0, dash: true }),
    text(175, 24, "x"), text(268, 24, "3"), text(94, 104, "x"), text(94, 198, "3"), text(175, 104, "x²"), text(268, 104, "3x"), text(175, 198, "3x"), text(268, 198, "9"), text(308, 198, "missing", "start"), text(200, 250, "x² + 6x + 9 = (x + 3)²")),

  "U7.S4": figure(228, "Three sketches of a parabola and the x-axis. When the discriminant is greater than 0, the parabola crosses the axis at 2 points. When it is 0, the parabola touches the axis at 1 point. When it is less than 0, the parabola does not reach the axis, so there are 0 real solutions.",
    crossTouchMiss([["Δ > 0", "2 real"], ["Δ = 0", "1 real"], ["Δ < 0", "0 real"]])),

  "U7.S6": figure(228, "Three sketches of a line and a parabola. The line crosses the parabola at 2 points, touches it at 1 point, or misses it, with 0 points in common.",
    crossTouchMiss([["crosses", "2 points"], ["tangent", "1 point"], ["misses", "0 points"]], "line")),

  "U8.S5": graph("The points (−1, 2) and (3, 8) joined by a segment. A dashed path goes right 4 and then up 6, making a right triangle. The distance d is its hypotenuse: d² = 4² + 6².", {
    window: [-4, 7, 0, 10], grid: [1, 1], numbers: [2, 2], points: [[-1, 2], [3, 8]], curves: [{ kind: "poly", pts: [[-1, 2], [3, 8]] }, { kind: "poly", pts: [[-1, 2], [3, 2], [3, 8]], dashed: true, tone: "secondary" }],
    labels: [[-1, 2, "(−1, 2)", -8, 18, "end"], [3, 8, "(3, 8)", 0, -12], [1.4, 2, "Δx = 4", 0, 20], [3, 4.8, "Δy = 6", 8, 0, "start"], [1.2, 5.8, "d", -12, 0, "end"]] }),

  "U9.S1": figure(258, "A dot plot above a box plot on a number line from 0 to 20. The dots are at 2, 4, 5, 7, 8, 10 and 20. The box runs from the first quartile, 4, to the third quartile, 10, with a line at the median, 7. The whiskers reach 2 and 20. The interquartile range is 6. A dashed line marks the upper fence at 19, and 20 is beyond it, so it is an outlier.",
    text(8, 18, "Each dot is one student", "start"), dots([2, 4, 5, 7, 8, 10, 20], books, 44), text(392, 18, "outlier", "end"),
    line([books(19), 32], [books(19), 196], { dash: true, tone: "error" }), text(books(19) - 8, 118, "fence 19", "end"),
    text(books(4) - 5, 118, "Q₁"), text(books(7), 118, "median"), text(books(10) + 9, 118, "Q₃"),
    rect(books(4), 128, books(10) - books(4), 44, { shade: 0.15 }), line([books(7), 128], [books(7), 172], { w: 4 }), line([books(2), 150], [books(4), 150]), line([books(10), 150], [books(20), 150]), line([books(2), 138], [books(2), 162]), line([books(20), 138], [books(20), 162]),
    axis(196, books, range(0, 20, 2), range(0, 20, 2), false), span([books(4), 240], [books(10), 240]), text(books(10) + 10, 246, "IQR = 10 − 4 = 6", "start")),

  "U9.S2": figure(214, "Two dot plots on the same scale. Set A is 9, 10, 10, 10, 11 and its dots are close together. Set B is 4, 6, 10, 14, 16 and its dots are spread out. Both have mean 10, marked with a dashed line. Set B has the larger standard deviation.",
    line([sets(10), 28], [sets(10), 176], { dash: true, tone: "axis", w: 1.5 }), text(sets(10), 20, "mean 10"),
    text(16, 62, "Set A: small SD", "start"), dots([9, 10, 10, 10, 11], sets, 80), line([16, 92], [384, 92], { tone: "axis" }),
    text(16, 132, "Set B: large SD", "start"), dots([4, 6, 10, 14, 16], sets, 160), axis(176, sets, range(3, 17), range(4, 16, 2), false)),

  "U9.S3": { type: "table", caption: "“Given bus” means: use only the **Bus** row. $P(\\text{On time} \\mid \\text{Bus}) = 32/40$", headers: ["", "On time", "Late", "Total"], rows: [["**Bus** (given)", "**32**", "**8**", "**40**"], ["Not bus", "48", "12", "60"], ["Total", "80", "20", "100"]] },

  "U9.S4": graph("The trend line ŷ = 3x + 12 with the actual point (4, 21) below it. The line predicts 24 at x = 4. The dashed vertical distance from the line to the point is the residual, 21 − 24 = −3.", {
    window: [0, 8, 0, 40], grid: [1, 5], numbers: [2, 10], points: [[4, 21]], open: [[4, 24]], curves: [{ kind: "line", m: 3, b: 12 }, { kind: "poly", pts: [[4, 24], [4, 21]], tone: "error", dashed: true }],
    labels: [[4, 24, "predicted 24", -8, -14, "end"], [4, 21, "actual 21", 10, 14, "start"], [5.4, 9, "residual"], [5.4, 5.5, "21 − 24 = −3"], [1.2, 32, "ŷ = 3x + 12", 0, 0, "start"]] }),

  "U9.S5": figure(206, "Two residual plots. On the left, the points are scattered above and below 0 with no pattern, so a line fits. On the right, the residuals 4, 2, −3, −4, 2 and 5 make a U shape, so a line is the wrong model.",
    residuals(30, [2, -3, 1, 3, -2, -1], "no pattern:", "a line fits"), residuals(226, [4, 2, -3, -4, 2, 5], "U shape:", "a line does not"))
};
