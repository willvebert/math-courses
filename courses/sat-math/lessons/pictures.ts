/** Lesson pictures for SAT Math, by skill. Each one uses its lesson's own numbers (checked by `tests/lessons/lesson-pictures.test.ts`). */
import type { VisualSpec } from "@vdm/contracts";
import { axis, crossTouchMiss, dot, figure, graph, line, lineCases, place, range, sample, scale, span, text, transversal } from "../../../packages/core/visuals/figure-kit.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";

const freq = scale(0, 4, 40, 360);
const spread = scale(4, 16, 30, 370);
const poll = scale(47, 57, 30, 370);
const stack = (values: readonly number[], X: (v: number) => number, y: number): Part[] => values.map((v, i) => dot([X(v), y - 15 * values.slice(0, i).filter((u) => u === v).length]));
/** A ray at `deg` from a center, with its label past the end. */
const ray = (deg: number, s: string, dx: number, dy: number, anchor: "start" | "middle" | "end"): Part[] => {
  const [x, y] = [190 + 112 * Math.cos((deg * Math.PI) / 180), 176 - 112 * Math.sin((deg * Math.PI) / 180)];
  return [line([190, 176], [x, y], { tone: "secondary", w: 1.5 }), dot([x, y]), text(x + dx, y + dy, s, anchor)];
};

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  "U1.S2": graph("Three lines. The line y = 2x + 1 has slope 2. A line parallel to it also has slope 2 and never meets it. A line perpendicular to it has slope −1/2 and crosses it at a right angle.", {
    window: [-6, 6.26, -5, 5], grid: [1, 1], numbers: [20, 20], curves: [{ kind: "line", m: 2, b: 1 }, { kind: "line", m: 2, b: -6, dashed: true }, { kind: "line", m: -0.5, b: 1, tone: "secondary" }],
    labels: [[-0.3, 4.2, "y = 2x + 1", 0, 0, "end"], [2.2, -2.6, "parallel:", 0, 0, "start"], [1.7, -3.8, "slope 2", 0, 0, "start"], [-5.8, 0.75, "perpendicular:", 0, 0, "start"], [-5.8, -0.7, "slope −1/2", 0, 0, "start"]] }),

  "U1.S3": graph("A graph of savings in dollars against weeks for f(t) = 40 + 12t. The line starts at 40 dollars and goes up 12 dollars each week.", {
    window: [0, 5, 0, 110], grid: [1, 10], numbers: [1, 20], xTitle: "weeks", yTitle: "savings (dollars)", points: [[0, 40], [1, 52]],
    curves: [{ kind: "line", m: 12, b: 40 }, { kind: "poly", pts: [[0, 40], [1, 40], [1, 52]], dashed: true, tone: "secondary" }],
    labels: [[0, 40, "start: $40", 14, 26, "start"], [1, 45, "+ $12 each week", 10, 6, "start"]] }),

  "U1.S5": graph("A graph of pens against notebooks. A solid line joins (0, 30) and (15, 0). Points on the line, such as (10, 10), cost exactly 60 dollars. The shaded side costs less than 60 dollars and is allowed. The other side costs more than 60 dollars.", {
    window: [0, 20, 0, 36], grid: [5, 5], numbers: [5, 10], xTitle: "notebooks ($4 each)", yTitle: "pens ($2 each)", points: [[10, 10]], region: [{ m: -2, b: 30, side: "below" }], curves: [{ kind: "line", m: -2, b: 30 }],
    labels: [[4.6, 11, "under $60"], [4.6, 8, "allowed"], [13, 26, "over $60"], [11.4, 14.5, "(10, 10):", 0, 0, "start"], [11.4, 11.2, "exactly $60", 0, 0, "start"]] }),

  "U1.S6": graph("The V-shaped graph of y = |2x − 3| and the horizontal line y = 7. They meet at two points, where x = −2 and x = 5.", {
    window: [-5, 8, -1, 10], grid: [1, 1], numbers: [20, 2], points: [[-2, 7], [5, 7]], curves: [{ kind: "abs", a: 2, h: 1.5, k: 0 }, { kind: "hline", y: 7, tone: "secondary", dashed: true }],
    labels: [[-2, 7, "x = −2", -6, 22, "end"], [5, 7, "x = 5", 6, 22, "start"], [1.5, 5.6, "y = 7"], [0.4, 8.4, "y = |2x − 3|", 0, 0, "start"]] }),

  "U2.S1": graph("The lines x + y = 7 and 3x − y = 5 cross at (3, 4). That one point makes both equations true.", {
    window: [-1, 8, -2, 8], grid: [1, 1], numbers: [2, 2], points: [[3, 4]], curves: [{ kind: "line", m: -1, b: 7, tone: "secondary", dashed: true }, { kind: "line", m: 3, b: -5 }],
    labels: [[3, 4, "(3, 4)", 16, 5, "start"], [4.3, 6.6, "3x − y = 5", 0, 0, "start"], [5.1, 2.5, "x + y = 7", 0, 0, "start"]] }),

  "U2.S3": figure(222, "Three sketches of two lines. Lines with different slopes cross once: 1 solution. Parallel lines have the same slope and different intercepts: 0 solutions. Two equations for the same line: infinitely many solutions.", lineCases()),

  "U2.S4": graph("The region above the dashed line y = 2x − 1 and on or below the solid line y = −x + 5 is shaded. Point C, (1, 3), is inside the shaded region. Points A (0, 6), B (3, 1) and D (2, 4) are outside it.", {
    window: [-4, 6, -3, 8], grid: [1, 1], numbers: [2, 2], points: [[0, 6], [3, 1], [1, 3], [2, 4]], region: [{ m: 2, b: -1, side: "above" }, { m: -1, b: 5, side: "below" }],
    curves: [{ kind: "line", m: 2, b: -1, dashed: true }, { kind: "line", m: -1, b: 5, tone: "secondary" }],
    labels: [[0, 6, "A", 14, -2], [3, 1, "B", 14, 6], [1, 3, "C", -14, 6], [2, 4, "D", 0, -12], [-2.6, 1.2, "both true"]] }),

  "U4.S2": graph("The parabola f(x) = x² − 6x + 5. Standard form shows the y-intercept, 5. Factored form shows the zeros, 1 and 5. Vertex form shows the vertex, (3, −4).", {
    window: [-1, 7, -6, 7], grid: [1, 1], numbers: [20, 2], points: [[0, 5], [1, 0], [5, 0], [3, -4]], curves: [{ kind: "parabola", a: 1, h: 3, k: -4 }],
    labels: [[0, 5, "standard: 5", 14, 5, "start"], [3, 1.7, "factored:"], [1, 0, "1", 14, -10], [5, 0, "5", -14, -10], [3, -4, "vertex: (3, −4)", 0, 24]] }),

  "U4.S3": figure(236, "A sketch of a parabola that crosses the x-axis at r and s. The dashed axis of symmetry goes through the vertex, exactly halfway between r and s, at (r + s)/2.",
    line([30, 90], [370, 90], { tone: "axis" }), { k: "curve", pts: place(sample((x) => x * x - 1, -1.32, 1.32), [200, 90], 90, 95) }, line([200, 40], [200, 200], { tone: "secondary", dash: true }), dot([110, 90]), dot([290, 90]), dot([200, 185]),
    text(96, 116, "r"), text(304, 116, "s"), text(200, 28, "halfway: x = (r + s)/2"), text(200, 224, "vertex")),

  "U4.S4": figure(228, "Three sketches of a parabola and the x-axis. When D is greater than 0, the parabola crosses the axis twice: two solutions. When D = 0, it touches the axis once: one solution. When D is less than 0, it misses the axis: no real solutions.",
    crossTouchMiss([["D > 0", "two"], ["D = 0", "one"], ["D < 0", "none"]])),

  "U4.S5": graph("The parabola y = x² and the line y = x + 6 meet at two points, (−2, 4) and (3, 9).", {
    window: [-5, 8.5, -1, 12], grid: [1, 1], numbers: [2, 2], points: [[3, 9], [-2, 4]], curves: [{ kind: "parabola", a: 1, h: 0, k: 0 }, { kind: "line", m: 1, b: 6, tone: "secondary", dashed: true }],
    labels: [[3, 9, "(3, 9)", -12, -6, "end"], [-2, 4, "(−2, 4)", -12, -4, "end"], [2.6, 4, "y = x²", 0, 0, "start"], [4.1, 8.6, "y = x + 6", 0, 0, "start"]] }),

  "U5.S2": graph("The parabola y = x² with vertex (0, 0), and the same parabola moved right 3 and down 2. The new vertex is (3, −2) and the new equation is y = (x − 3)² − 2.", {
    window: [-4, 8, -4, 7], grid: [1, 1], numbers: [2, 2], points: [[0, 0], [3, -2]],
    curves: [{ kind: "parabola", a: 1, h: 0, k: 0, tone: "secondary", dashed: true }, { kind: "parabola", a: 1, h: 3, k: -2 }, { kind: "poly", pts: [[0, 0], [3, 0], [3, -2]], dashed: true, tone: "error" }],
    labels: [[-2.7, 6, "y = x²", -6, 10, "end"], [3, -2, "(3, −2)", 0, 26], [-3.8, -1.7, "right 3,", 0, 0, "start"], [-3.8, -2.6, "down 2", 0, 0, "start"]] }),

  "U5.S3": graph("Two models of a town that starts with 4 thousand people. The straight line adds 200 people each year. The curve grows 5 percent each year. They start together, then the curve pulls ahead.", {
    window: [0, 30, 0, 18], grid: [5, 2], numbers: [10, 4], xTitle: "years", yTitle: "people (thousands)", points: [[0, 4]], curves: [{ kind: "exp", a: 4, b: 1.05 }, { kind: "line", m: 0.2, b: 4, tone: "secondary", dashed: true }],
    labels: [[17.5, 14, "grows 5% a year", 0, 0, "end"], [16, 4.4, "adds 200 a year", 0, 0, "start"], [0, 4, "start: 4", 14, 28, "start"]] }),

  "U5.S5": graph("The curve f(x) = 3(2)ˣ − 5 crosses the y-axis at −2. To the left it gets closer and closer to the dashed line y = −5, its asymptote.", {
    window: [-6, 4, -8, 8], grid: [1, 1], numbers: [2, 2], points: [[0, -2]], curves: [{ kind: "exp", a: 3, b: 2, c: -5 }, { kind: "hline", y: -5, tone: "secondary", dashed: true }],
    labels: [[0, -2, "(0, −2)", 14, 12, "start"], [-3.4, -5, "asymptote", 0, 20], [-3.4, -5, "y = −5", 0, 42]] }),

  "U5.S6": graph("A graph of the ball's height in meters against time in seconds. It starts at 25 meters and reaches the ground at t = 5. The dashed part before t = 0 leads to t = −1, which the story does not allow.", {
    window: [-3, 6.5, -16, 55], grid: [1, 5], numbers: [20, 25], xTitle: "time (seconds)", yTitle: "height (meters)", points: [[0, 25], [5, 0]], open: [[-1, 0]],
    curves: [{ kind: "poly", pts: sample((t) => -5 * t * t + 20 * t + 25, 0, 5) }, { kind: "poly", pts: sample((t) => -5 * t * t + 20 * t + 25, -1, 0, 12), dashed: true, tone: "secondary" }],
    labels: [[0, 25, "launch: 25 m", 14, 10, "start"], [5, 0, "ground: t = 5", -16, -10, "end"], [-1.6, 0, "t = −1:", 0, 24], [-1.6, 0, "not allowed", 0, 46]] }),

  "U7.S1": figure(158, "The frequency table as a dot plot. There are 3 dots above 1, 5 dots above 2 and 2 dots above 3.",
    axis(108, freq, range(0, 4), [1, 2, 3], false), stack([1, 1, 1, 2, 2, 2, 2, 2, 3, 3], freq, 94), text(freq(1), 48, "3 times"), text(freq(2), 18, "5 times"), text(freq(3), 62, "2 times"), text(200, 152, "each dot is one value")),

  "U7.S2": figure(190, "Two dot plots on the same scale. Set A is 10, 10, 10, with every dot at the mean. Set B is 5, 10, 15, with dots 5 away from the mean. Both have mean 10, and Set B has the larger standard deviation.",
    line([spread(10), 28], [spread(10), 152], { dash: true, tone: "axis", w: 1.5 }), text(spread(10), 20, "mean 10"),
    text(16, 62, "Set A", "start"), stack([10, 10, 10], spread, 78), line([16, 90], [384, 90], { tone: "axis" }), text(16, 122, "Set B", "start"), dot([spread(5), 138]), dot([spread(10), 138]), dot([spread(15), 138]), axis(152, spread, range(4, 16), [5, 10, 15], false)),

  "U7.S3": graph("The line of best fit ŷ = 2.5x + 10 with the actual point (8, 34) above it. The line predicts 30 at x = 8. The dashed vertical distance from the line up to the point is the residual, 34 − 30 = 4.", {
    window: [0, 12, 0, 45], grid: [1, 5], numbers: [2, 10], xTitle: "hours of study", yTitle: "score", points: [[8, 34]], open: [[8, 30]], curves: [{ kind: "line", m: 2.5, b: 10 }, { kind: "poly", pts: [[8, 30], [8, 34]], tone: "error", dashed: true }],
    labels: [[8, 34, "actual 34", -10, -4, "end"], [8, 30, "predicted 30", 6, 24, "start"], [4, 41, "residual 34 − 30 = 4"], [5.4, 9, "ŷ = 2.5x + 10", 0, 0, "start"]] }),

  "U7.S4": { type: "table", caption: "“Given a girl” means: use only the **Girls** row. $P(\\text{bus} \\mid \\text{girl}) = 25/40$", headers: ["", "Walk", "Bus", "Total"], rows: [["Boys", "20", "10", "30"], ["**Girls** (given)", "**15**", "**25**", "**40**"]] },

  "U7.S5": figure(138, "A number line of percents. The estimate is 52. The margin of error is 3 points each way, so the range goes from 49 to 55.",
    text(poll(50.5), 24, "3 points"), text(poll(53.5), 24, "3 points"), span([poll(49), 38], [poll(52) - 3, 38]), span([poll(52) + 3, 38], [poll(55), 38]),
    axis(64, poll, range(47, 57), [49, 52, 55]), line([poll(49), 64], [poll(55), 64], { w: 6 }), dot([poll(52), 64]), text(poll(52), 114, "estimate"), text(poll(49), 114, "49%"), text(poll(55), 114, "55%")),

  "U8.S1": figure(290, "Two parallel lines cut by a transversal. At each crossing, two angles are 65 degrees and two are 115 degrees. Matching angles are equal, and 65 + 115 = 180.", transversal(65)),

  "U8.S2": figure(236, "A right triangle with its hypotenuse at the bottom. The altitude from the right angle meets the hypotenuse at a right angle and cuts it into pieces of 4 and 9. The altitude's length, h, is not given.",
    { k: "poly", pts: [[24, 186], [375, 186], [132, 24]] }, line([132, 24], [132, 186], { tone: "secondary", dash: true }), { k: "square", at: [132, 186], u: [1, 0], v: [0, -1] }, { k: "square", at: [132, 24], u: [-0.5547, 0.83205], v: [0.83205, 0.5547] },
    text(78, 212, "4"), text(253, 212, "9"), text(142, 126, "h = ?", "start")),

  "U8.S3": figure(206, "Two right triangles. The 45-45-90 triangle has legs 1 and 1 and hypotenuse √2. The 30-60-90 triangle has short leg 1 across from 30 degrees, long leg √3 across from 60 degrees, and hypotenuse 2.",
    { k: "poly", pts: [[34, 160], [144, 160], [34, 50]] }, { k: "square", at: [34, 160], u: [1, 0], v: [0, -1] }, text(22, 112, "1", "end"), text(89, 186, "1"), text(98, 96, "√2", "start"), text(103, 153, "45°"), text(40, 106, "45°", "start"),
    { k: "poly", pts: [[214, 160], [387.2, 160], [214, 60]] }, { k: "square", at: [214, 160], u: [1, 0], v: [0, -1] }, text(202, 116, "1", "end"), text(300, 186, "√3"), text(306, 98, "2", "start"), text(330, 153, "30°"), text(220, 98, "60°", "start")),

  "U8.S4": figure(216, "A right triangle seen from angle A. The side across from A is the opposite side, 3. The side next to A is the adjacent side, 4. The side across from the right angle is the hypotenuse, 5.",
    { k: "poly", pts: [[70, 176], [286, 176], [286, 14]] }, { k: "square", at: [286, 176], u: [-1, 0], v: [0, -1] }, { k: "arc", at: [70, 176], r: 40, from: 0, to: 36.87 }, text(56, 192, "A"),
    text(166, 84, "hypotenuse 5", "end"), text(178, 204, "adjacent 4"), text(298, 92, "opposite", "start"), text(298, 115, "3", "start")),

  "U8.S5": figure(214, "A half circle with angles marked in degrees and in radians: 30 degrees is π/6, 45 degrees is π/4, 60 degrees is π/3, 90 degrees is π/2, 120 degrees is 2π/3 and 180 degrees is π.",
    { k: "arc", at: [190, 176], r: 112, from: 0, to: 180, tone: "primary" }, line([60, 176], [330, 176], { tone: "axis" }),
    ray(30, "30° = π/6", 10, 6, "start"), ray(45, "45° = π/4", 10, 2, "start"), ray(60, "60° = π/3", 10, -4, "start"), ray(90, "90° = π/2", -6, -14, "middle"), ray(120, "120° = 2π/3", -10, 2, "end"), text(78, 202, "180° = π"), text(302, 202, "0°")),

  "U9.S1": graph("The circle (x − 3)² + (y + 4)² = 16 on a grid. Its center is (3, −4) and its radius is 4.", {
    window: [-3.26, 9, -9, 1], grid: [1, 1], numbers: [2, 2], points: [[3, -4], [7, -4]], curves: [{ kind: "circle", h: 3, k: -4, r: 4 }, { kind: "poly", pts: [[3, -4], [7, -4]], tone: "secondary" }],
    labels: [[3, -4, "center (3, −4)", 0, 26], [5, -4, "r = 4", 0, -8]] }),

  "U9.S2": figure(250, "A circle with center O and radius 5. A line from point P touches the circle at one point, T. The radius OT meets the line at a right angle, so O, T and P make a right triangle. OT is 5, the hypotenuse OP is 13, and PT is the length to find.",
    { k: "circle", at: [112, 140], r: 90 }, { k: "poly", pts: [[112, 140], [146.6, 56.9], [346, 140]], tone: "secondary", shade: 0.14 }, line([91.2, 33.8], [346, 140], { tone: "secondary" }), { k: "square", at: [146.6, 56.9], u: [-0.3846, 0.9231], v: [0.9231, 0.3846] },
    dot([112, 140]), dot([146.6, 56.9]), dot([346, 140]), text(98, 158, "O"), text(155, 43, "T"), text(352, 164, "P"), text(117, 100, "5", "end"), text(259, 164, "13"), text(258, 88, "?")),

  "U9.S3": figure(262, "A cone on top of a cylinder. Both have radius 3. The cone is 2 tall and has volume 6π. The cylinder is 4 tall and has volume 36π. The total is 42π.",
    line([90, 90], [180, 30]), line([270, 90], [180, 30]), { k: "oval", at: [180, 90], rx: 90, ry: 20, half: "front" }, { k: "oval", at: [180, 90], rx: 90, ry: 20, half: "back" }, line([90, 90], [90, 210]), line([270, 90], [270, 210]), { k: "oval", at: [180, 210], rx: 90, ry: 20, half: "front" }, { k: "oval", at: [180, 210], rx: 90, ry: 20, half: "back" },
    line([180, 210], [270, 210], { tone: "secondary", dash: true }), text(180, 184, "r = 3"), text(180, 146, "36π"), text(108, 48, "6π", "end"), span([296, 30], [296, 89]), span([296, 91], [296, 210]), text(308, 65, "2", "start"), text(308, 156, "4", "start"), text(180, 256, "6π + 36π = 42π"))
};
