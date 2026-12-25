/** Lesson pictures for ACT Math, by skill. Each one uses its lesson's own numbers (checked by `tests/lessons/lesson-pictures.test.ts`). */
import type { VisualSpec } from "@vdm/contracts";
import { axis, dot, figure, graph, line, lineCases, place, range, rect, sample, scale, span, text, transversal } from "../../../packages/core/visuals/figure-kit.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";

const rods = scale(42, 54, 30, 370);
const sigma = (z: number): number => 200 + 62 * z;

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  "U1.S4": figure(152, "A bar for 64 tiles cut into 8 equal parts of 8 tiles. Three parts are red, 24 tiles. Five parts are blue, 40 tiles.",
    text(200, 20, "64 tiles = 8 equal parts"), span([24, 32], [376, 32]), range(0, 7).map((i) => rect(24 + 44 * i, 44, 44, 44, i < 3 ? { shade: 0.35 } : { tone: "secondary", shade: 0.1 })), range(0, 7).map((i) => text(46 + 44 * i, 72, "8")),
    span([24, 104], [154, 104]), span([158, 104], [376, 104]), text(90, 130, "red: 3 parts"), text(267, 130, "blue: 5 parts")),

  "U1.S7": figure(214, "Two number lines on the same scale. Machine A's lengths are centered at 50 and go 3 each way, with closed ends because exactly 3 away is allowed. Machine B's lengths are centered at 46 and go less than 3 each way, with open ends because exactly 3 away is not allowed.",
    text(16, 22, "Machine A: at most 3 from 50", "start"), axis(48, rods, range(42, 54), [50]), line([rods(47), 48], [rods(53), 48], { w: 6 }), dot([rods(47), 48]), dot([rods(53), 48]), line([rods(50), 36], [rods(50), 56], { w: 3 }),
    text(16, 132, "Machine B: less than 3 from 46", "start"), axis(158, rods, range(42, 54), [46]), line([rods(43), 158], [rods(49), 158], { w: 6 }), dot([rods(43), 158], true), dot([rods(49), 158], true), line([rods(46), 146], [rods(46), 166], { w: 3 })),

  "U2.S2": graph("The line y = 2/3 x + 1. A parallel line also has slope 2/3 and never meets it. A perpendicular line has slope −3/2 and crosses it at a right angle.", {
    window: [-6, 6.26, -5, 5], grid: [1, 1], numbers: [20, 20], curves: [{ kind: "line", m: 2 / 3, b: 1 }, { kind: "line", m: 2 / 3, b: -4, dashed: true }, { kind: "line", m: -1.5, b: 1, tone: "secondary" }],
    labels: [[1.2, 1.1, "y = (2/3)x + 1", 0, 0, "start"], [-0.4, -2.8, "parallel: 2/3", 0, 0, "end"], [-5.8, 1.6, "perpendicular:", 0, 0, "start"], [-5.8, 0.6, "−3/2", 0, 0, "start"]] }),

  "U2.S3": graph("A graph of weekly pay in dollars against hours. It rises 16 dollars per hour up to 40 hours. After 40 hours it rises more steeply, 24 dollars per hour.", {
    window: [0, 55, 0, 1000], grid: [5, 100], numbers: [10, 300], xTitle: "hours", yTitle: "pay (dollars)", points: [[40, 640]], curves: [{ kind: "poly", pts: [[0, 0], [40, 640], [55, 1000]] }, { kind: "poly", pts: [[40, 0], [40, 640]], dashed: true, tone: "secondary" }],
    labels: [[13.5, 460, "$16 per hour", 0, 0, "middle"], [40, 800, "then $24 per hour", -4, 0, "end"], [39, 100, "first 40 hours", 0, 0, "end"]] }),

  "U2.S4": figure(222, "Three sketches of two lines. Lines with different slopes cross once: 1 solution. Parallel lines never cross: 0 solutions. Two equations for the same line: infinitely many solutions.", lineCases()),

  "U3.S3": graph("A parabola that crosses the x-axis at −2 and 6. The dashed axis of symmetry, x = 2, is halfway between them, 4 from each, and goes through the vertex.", {
    window: [-4, 8, -10, 6], grid: [1, 2], numbers: [20, 50], points: [[-2, 0], [6, 0], [2, -8]], curves: [{ kind: "parabola", a: 0.5, h: 2, k: -8 }, { kind: "poly", pts: [[2, -10], [2, 3.6]], dashed: true, tone: "secondary" }],
    labels: [[-2, 0, "−2", -14, 22], [6, 0, "6", 14, 22], [1, 0, "4", 14, -10], [4, 0, "4", 0, -10], [2, 4.4, "axis x = 2"], [2, -8, "vertex", 12, 26, "start"]] }),

  "U3.S4": figure(214, "A sketch of a polynomial graph. At one zero the factor has an odd power and the graph crosses the x-axis. At another zero the factor has an even power, and the graph touches the axis and turns back.",
    line([20, 130], [380, 130], { tone: "axis" }), { k: "curve", pts: place(sample((x) => (x + 1.5) * (x - 1) ** 2, -1.85, 1.95), [200, 130], 76, 30) }, dot([200 - 114, 130]), dot([276, 130]),
    text(100, 160, "crosses:", "start"), text(100, 183, "odd power", "start"), text(276, 160, "touches:"), text(276, 183, "even power")),

  "U3.S7": figure(236, "A cycle of four steps. Multiplying by i goes from i to −1, then to −i, then to 1, and then back to i.",
    text(200, 34, "i¹ = i"), text(84, 122, "i² = −1"), text(200, 212, "i³ = −i"), text(316, 122, "i⁴ = 1"),
    line([166, 40], [100, 98], { arrow: "end" }), line([100, 134], [164, 192], { arrow: "end" }), line([236, 192], [300, 134], { arrow: "end" }), line([300, 98], [234, 40], { arrow: "end" }),
    text(200, 122, "each arrow: × i", "middle", true)),

  "U4.S2": graph("The line f(x) = 3x − 5 and its inverse. The point (4, 7) on f and the point (7, 4) on the inverse are mirror images across the dashed line y = x.", {
    window: [-4, 9, -4, 9], grid: [1, 1], numbers: [2, 2], points: [[4, 7], [7, 4]], curves: [{ kind: "line", m: 3, b: -5 }, { kind: "line", m: 1 / 3, b: 5 / 3 }, { kind: "line", m: 1, b: 0, dashed: true, tone: "secondary" }, { kind: "poly", pts: [[4, 7], [7, 4]], dashed: true, tone: "axis" }],
    labels: [[4, 7, "f: (4, 7)", -12, 0, "end"], [7, 4, "(7, 4)", 0, 26], [8.9, 6.2, "y = x", 0, 0, "end"], [3.2, 1.1, "inverse f⁻¹", 0, 0, "start"]] }),

  "U4.S3": graph("The curve f(x) = x² with a straight secant line through (1, 1) and (3, 9). From one point to the other the run is 2 and the rise is 8, so the average rate of change is 8 over 2, or 4.", {
    window: [-3, 5, -1, 11], grid: [1, 1], numbers: [2, 2], points: [[1, 1], [3, 9]], curves: [{ kind: "parabola", a: 1, h: 0, k: 0 }, { kind: "line", m: 4, b: -3, tone: "secondary" }, { kind: "poly", pts: [[1, 1], [3, 1], [3, 9]], dashed: true, tone: "secondary" }],
    labels: [[1, 1, "(1, 1)", 8, 19, "start"], [3, 9, "(3, 9)", 10, 12, "start"], [3, 5.6, "rise 8", 8, 0, "start"], [2.7, 1, "run 2", 0, 19, "start"], [0.25, 6.6, "8/2 = 4", 0, 0, "start"]] }),

  "U4.S4": graph("A curve of the number of cells against years. It starts at 500, reaches 1500 after 4 years and 4500 after 8 years. Each 4-year step multiplies the number by 3.", {
    window: [0, 10, 0, 5400], grid: [1, 500], numbers: [4, 100000], xTitle: "years", yTitle: "cells", points: [[0, 500], [4, 1500], [8, 4500]],
    curves: [{ kind: "exp", a: 500, b: 3 ** 0.25 }, { kind: "poly", pts: [[0, 500], [4, 500], [4, 1500], [8, 1500], [8, 4500]], dashed: true, tone: "secondary" }],
    labels: [[0, 500, "500", 8, -14, "start"], [4, 1500, "1500", -8, -10, "end"], [8, 4500, "4500", -10, -4, "end"], [4, 850, "× 3", 8, 0, "start"], [8, 2700, "× 3", 8, 0, "start"]] }),

  "U4.S5": graph("The graph of (x − 1)(x + 4) over (x − 1)(x − 2). There is an open circle, a hole, at (1, −5). The graph shoots up or down beside the dashed vertical line x = 2, a vertical asymptote.", {
    window: [-6, 9, -11, 12], grid: [1, 1], numbers: [4, 10], open: [[1, -5]], curves: [{ kind: "poly", pts: sample((x) => (x + 4) / (x - 2), -6, 1.6, 120) }, { kind: "poly", pts: sample((x) => (x + 4) / (x - 2), 2.4, 9, 120) }, { kind: "poly", pts: [[2, -11], [2, 12]], dashed: true, tone: "secondary" }],
    labels: [[1, -5, "hole (1, −5)", -24, 5, "end"], [2, -5.4, "vertical", 10, 0, "start"], [2, -7.4, "asymptote", 10, 0, "start"], [2, -9.4, "x = 2", 10, 0, "start"]] }),

  "U5.S1": figure(290, "Two parallel lines cut by a transversal. Of the eight angles, four are 81 degrees and four are 99 degrees. An acute angle and an obtuse angle add to 180 degrees.", transversal(81)),

  "U5.S2": figure(256, "Two similar triangles. The small one has a side of 6 centimeters and area 20 square centimeters. The large one has a matching side of 15 centimeters and area 125 square centimeters. Lengths are multiplied by 2.5 and areas by 6.25.",
    { k: "poly", pts: [[50, 190], [110, 190], [68, 123.3]] }, { k: "poly", pts: [[220, 190], [370, 190], [265, 23.3]] }, text(80, 214, "6 cm"), text(80, 238, "20 cm²"), text(295, 214, "15 cm"), text(295, 238, "125 cm²"),
    text(16, 30, "lengths × 2.5", "start"), text(16, 54, "areas × 2.5²", "start"), line([130, 160], [212, 160], { tone: "secondary", arrow: "end" })),

  "U5.S3": figure(216, "A right triangle seen from the angle θ. The side across from θ is opposite. The side next to θ is adjacent. The side across from the right angle is the hypotenuse.",
    { k: "poly", pts: [[50, 176], [286, 176], [286, 39.7]] }, { k: "square", at: [286, 176], u: [-1, 0], v: [0, -1] }, { k: "arc", at: [50, 176], r: 48, from: 0, to: 30 }, text(116, 168, "θ"), text(162, 98, "hypotenuse", "end"), text(168, 204, "adjacent"), text(298, 114, "opposite", "start")),

  "U5.S4": figure(240, "A circle with radius 6. A central angle of 60 degrees at the center and an inscribed angle of 30 degrees on the circle cut off the same arc. The sector between the two radii is shaded.",
    { k: "circle", at: [180, 120], r: 105, shade: 0.04 }, { k: "arc", at: [180, 120], r: 105, from: -30, to: 30, slice: true }, { k: "arc", at: [180, 120], r: 105, from: -30, to: 30, w: 6 },
    line([75, 120], [270.9, 67.5]), line([75, 120], [270.9, 172.5]), line([180, 120], [180, 225], { tone: "secondary" }), dot([180, 120]), dot([75, 120]), text(136, 126, "30°"), text(232, 126, "60°"), text(190, 196, "r = 6", "start"), text(296, 114, "same", "start"), text(296, 137, "arc", "start")),

  "U5.S5": figure(288, "A garden 12 feet by 8 feet with a walkway 2 feet wide on all four sides. The walkway adds 2 feet at each end, so the outer rectangle is 16 feet by 12 feet.",
    rect(98, 34, 288, 216, { tone: "secondary", shade: 0.22 }), rect(134, 70, 216, 144, { hole: true }),
    ([[[98, 142], [134, 142], 116, 132, "middle"], [[350, 142], [386, 142], 368, 132, "middle"], [[242, 34], [242, 70], 254, 58, "start"], [[242, 214], [242, 250], 254, 238, "start"]] as const).flatMap(([a, b, x, y, anchor]): Part[] => [line(a, b, { tone: "axis", arrow: "both", w: 1.5 }), text(x, y, "2", anchor)]),
    text(242, 134, "garden"), text(242, 160, "12 ft by 8 ft"), text(242, 22, "12 + 2 + 2 = 16 ft"), text(88, 124, "8", "end"), text(88, 147, "+ 2 + 2", "end"), text(88, 170, "= 12 ft", "end"), text(242, 276, "walkway: 2 ft wide all around")),

  "U5.S6": graph("The points (−2, 1) and (4, 9) joined by a segment. A dashed path goes right 6 and then up 8, so the distance is 10. The midpoint, (1, 5), is halfway along the segment.", {
    window: [-4.2, 5.2, -1, 11], grid: [1, 1], numbers: [2, 2], points: [[-2, 1], [4, 9], [1, 5]], curves: [{ kind: "poly", pts: [[-2, 1], [4, 9]] }, { kind: "poly", pts: [[-2, 1], [4, 1], [4, 9]], dashed: true, tone: "secondary" }],
    labels: [[-2, 1, "(−2, 1)", -8, -8, "end"], [4, 9, "(4, 9)", 0, -12], [1, 5, "midpoint", 7, 9, "start"], [1, 5, "(1, 5)", 7, 30, "start"], [1.4, 1, "6", 16, -8], [4, 5, "8", 10, 5, "start"]] }),

  "U6.S1": figure(256, "A cylinder and a cone with the same base radius, 3, and the same height, 8. The cylinder's volume is 72π. The cone's volume is 24π, one third of it.",
    [100, 300].flatMap((x): Part[] => [{ k: "oval", at: [x, 172], rx: 51, ry: 13, half: "front" }, { k: "oval", at: [x, 172], rx: 51, ry: 13, half: "back" }, line([x, 172], [x + 51, 172], { tone: "secondary", dash: true }), text(x + 24, 154, "3")]),
    { k: "oval", at: [100, 36], rx: 51, ry: 13 }, line([49, 36], [49, 172]), line([151, 36], [151, 172]), line([249, 172], [300, 36]), line([351, 172], [300, 36]), line([300, 36], [300, 172], { tone: "secondary", dash: true }), span([200, 36], [200, 172]), text(210, 110, "8", "start"),
    text(100, 216, "cylinder: 72π"), text(300, 216, "cone: 24π"), text(300, 240, "(one third)")),

  "U6.S2": figure(226, "A triangle with sides 5 and 8 and a 60-degree angle between them. The side across from that angle is 7.",
    { k: "poly", pts: [[60, 186], [316, 186], [140, 47.4]] }, { k: "arc", at: [60, 186], r: 34, from: 0, to: 60 }, text(100, 168, "60°", "start"), text(90, 112, "5", "end"), text(188, 214, "8"), text(240, 108, "7", "start")),

  "U6.S3": graph("One and a half waves of y = 4 sin(3x) − 2. The dashed midline is y = −2. The amplitude, from the midline up to a peak, is 4. One full wave, the period, is 120 degrees wide. The lowest value is −6 and the highest is 2.", {
    window: [-10, 210, -9, 5], grid: [30, 1], numbers: [1000, 2], xTitle: "x (degrees)", curves: [{ kind: "poly", pts: sample((x) => 4 * Math.sin((3 * x * Math.PI) / 180) - 2, 0, 210, 160) }, { kind: "hline", y: -2, dashed: true, tone: "secondary" }, { kind: "poly", pts: [[30, -2], [30, 2]], tone: "error" }, { kind: "poly", pts: [[0, -7], [120, -7]], tone: "secondary" }, ...[0, 120].map((x) => ({ kind: "poly", pts: [[x, -7.4], [x, -6.6]], tone: "secondary" }))],
    labels: [[30, 2, "amplitude 4", -40, -12, "start"], [60, -7, "period 120°", 0, 24], [90, -1.4, "midline", 6, 0, "middle"]] }),

  "U6.S4": graph("The vector from P (1, −2) to Q (7, 6). A dashed path goes right 6 and then up 8. These are the components, and the magnitude is 10.", {
    window: [-2, 11, -4, 8], grid: [1, 1], numbers: [2, 2], points: [[1, -2]], curves: [{ kind: "poly", pts: [[1, -2], [7, 6]] }, { kind: "poly", pts: [[6.18, 5.49], [7, 6], [6.74, 5.07]] }, { kind: "poly", pts: [[1, -2], [7, -2], [7, 6]], dashed: true, tone: "secondary" }],
    labels: [[1, -2, "P (1, −2)", 4, 22, "start"], [7, 6, "Q (7, 6)", 0, -12], [4.6, -2, "6", 0, -8], [7, 2.4, "8", 10, 0, "start"], [0.3, 3.6, "length 10", 0, 0, "start"]] }),

  "U7.S1": figure(262, "A bell curve centered at the mean, μ. About 68 percent of the data is within 1 standard deviation of the mean, and about 95 percent is within 2.",
    { k: "curve", pts: sample((x) => 134 - 116 * Math.exp(-(((x - 200) / 62) ** 2) / 2), 14, 386) }, ...[-2, -1, 1, 2].map((z) => line([sigma(z), 134], [sigma(z), 134 - 116 * Math.exp(-z * z / 2)], { tone: "secondary", dash: true })), line([200, 134], [200, 18], { tone: "secondary" }), line([14, 134], [386, 134], { tone: "axis" }),
    ["−2σ", "−1σ", "μ", "+1σ", "+2σ"].map((s, i) => text(sigma(i - 2), 159, s, "middle", true)), span([sigma(-1), 176], [sigma(1), 176]), text(200, 200, "about 68%"), span([sigma(-2), 220], [sigma(2), 220]), text(200, 246, "about 95%")),

  "U7.S2": graph("The line of best fit ŷ = 2.5x + 10 with the actual point (6, 28) above it. The line predicts 25 at x = 6. The dashed vertical distance from the line up to the point is the residual, 28 − 25 = 3.", {
    window: [0, 10, 0, 40], grid: [1, 5], numbers: [2, 10], points: [[6, 28]], open: [[6, 25]], curves: [{ kind: "line", m: 2.5, b: 10 }, { kind: "poly", pts: [[6, 25], [6, 28]], tone: "error", dashed: true }],
    labels: [[6, 28, "actual 28", -10, -6, "end"], [6, 25, "predicted 25", 6, 24, "start"], [3, 36, "residual 28 − 25 = 3"], [4, 8, "ŷ = 2.5x + 10", 0, 0, "start"]] }),

  "U7.S4": { type: "table", caption: "“Given tea” means: use only the **Tea** row. $P(\\text{morning} \\mid \\text{tea}) = 24/40$", headers: ["", "Morning", "Afternoon", "Total"], rows: [["**Tea** (given)", "**24**", "**16**", "**40**"], ["Coffee", "36", "24", "60"], ["Total", "60", "40", "100"]] }
};
