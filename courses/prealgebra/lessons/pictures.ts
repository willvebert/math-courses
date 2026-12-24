/** Lesson pictures for Prealgebra, by skill. Each one uses its lesson's own numbers (checked by `tests/lessons/lesson-pictures.test.ts`). */
import type { VisualSpec } from "@vdm/contracts";
import { axis, dot, figure, graph, line, range, rect, scale, span, text } from "../../../packages/core/visuals/figure-kit.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";

/** Two shaded tracks above a number line, with what they make together marked on it. */
function tracks(top: number, title: string, rows: ReadonlyArray<{ s: string; at: number; open: boolean; right: boolean }>, joint: "both" | "either", answer: string): Part[] {
  const X = scale(-4, 6, 105, 380);
  const [L, R] = [91, 394];
  const base = top + 128;
  const ray = (r: (typeof rows)[number], y: number, w: number, tone: "primary" | "secondary"): Part => line([X(r.at), y], [r.right ? R : L, y], { w, tone, arrow: "end" });
  const [a, b] = [rows[0]!, rows[1]!];
  return [
    text(8, top + 20, title, "start"),
    ...rows.map((r, i): Part => line([X(r.at), top + 50 + 38 * i], [X(r.at), base], { tone: "axis", w: 1.2, dash: true })),
    ...rows.flatMap((r, i): Part[] => [text(8, top + 56 + 38 * i, r.s, "start"), ray(r, top + 50 + 38 * i, 5, "primary"), dot([X(r.at), top + 50 + 38 * i], r.open)]),
    ...axis(base, X, range(-4, 6)),
    text(8, base + 6, joint, "start"),
    ...(joint === "both" ? [line([X(a.at), base], [X(b.at), base], { w: 7, tone: "secondary" })] : [ray(a, base, 7, "secondary"), ray(b, base, 7, "secondary")]),
    dot([X(a.at), base], a.open, "secondary"),
    dot([X(b.at), base], b.open, "secondary"),
    text(X(1.5), base + 58, answer)
  ];
}
/** One inequality on a number line from −4 to 6. */
function oneRay(y: number, title: string, at: number, open: boolean, right: boolean): Part[] {
  const X = scale(-4, 6, 30, 370);
  return [text(16, y - 26, title, "start"), ...axis(y, X, range(-4, 6)), line([X(at), y], [right ? 384 : 16, y], { w: 6, arrow: "end" }), dot([X(at), y], open)];
}

const signed = scale(-8, 8, 26, 374);
const hops = scale(-12, 2, 24, 376);
const parts01 = scale(0, 1, 24, 376);
const mirror = scale(-6, 6, 28, 372);
const roots = scale(7, 8, 34, 366);
const ages = scale(4, 24, 24, 376);

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  "U1.S1": figure(124, "A number line from −8 to 8. The points −7 and 7 are each 7 units from 0, so the absolute value of −7 is 7 and the absolute value of 7 is 7.",
    text(signed(-3.5), 24, "7 units"), text(signed(3.5), 24, "7 units"),
    span([signed(-7), 38], [signed(0) - 3, 38]), span([signed(0) + 3, 38], [signed(7), 38]),
    axis(62, signed, range(-8, 8), [-7, 0, 7]), dot([signed(-7), 62]), dot([signed(7), 62]),
    text(signed(-5), 116, "|−7| = 7"), text(signed(5), 116, "|7| = 7")),

  "U1.S2": figure(134, "A number line from −12 to 2. Start at 0. An arrow goes left 6 to −6. A second arrow goes left 4 more to −10. So −6 − 4 = −10.",
    line([hops(0), 40], [hops(-6) + 2, 40], { w: 4, arrow: "end" }), line([hops(-6) - 2, 40], [hops(-10), 40], { w: 4, tone: "secondary", arrow: "end" }),
    text(hops(-3), 26, "left 6"), text(hops(-8), 26, "left 4"),
    axis(68, hops, range(-12, 2), range(-12, 2, 2)), dot([hops(-10), 68]),
    text(200, 124, "−6 − 4 = −10")),

  "U2.S5": figure(122, "A number line from 0 to 1 cut into eighths. One eighth is 0.125, one fourth is 0.25, three eighths is 0.375, one half is 0.5, five eighths is 0.625, three fourths is 0.75 and seven eighths is 0.875.",
    axis(46, parts01, range(0, 1, 0.125), [], false),
    ["0", "1/8", "1/4", "3/8", "1/2", "5/8", "3/4", "7/8", "1"].map((s, i) => text(parts01(i / 8), 30, s)),
    ["0.25", "0.5", "0.75"].map((s, i) => text(parts01((i + 1) / 4), 71, s, "middle", true)),
    [1, 3, 5, 7].flatMap((n): Part[] => [line([parts01(n / 8), 46], [parts01(n / 8), 84], { tone: "axis", w: 1, dash: true }), text(parts01(n / 8), 104, String(n / 8), "middle", true)])),

  "U3.S3": figure(166, "A rectangle 3 tall and 10 + 2 wide, cut into two parts. The parts have areas 3 times 10, or 30, and 3 times 2, or 6. Together they make 3(10 + 2) = 30 + 6 = 36.",
    rect(52, 34, 260, 78), rect(312, 34, 52, 78, { tone: "secondary", shade: 0.25 }),
    text(182, 24, "10"), text(338, 24, "2"), text(38, 78, "3"), text(182, 78, "3 · 10 = 30"), text(338, 78, "6"), text(200, 148, "3(10 + 2) = 30 + 6 = 36")),

  "U5.S1": figure(194, "Two number lines. For x > −2 there is an open dot at −2, because −2 is not included, and the shading goes right. For 5 ≥ x, which is the same as x ≤ 5, there is a closed dot at 5, because 5 is included, and the shading goes left.",
    oneRay(50, "x > −2: open dot at −2", -2, true, true), oneRay(152, "5 ≥ x, or x ≤ 5: closed dot at 5", 5, false, false)),

  "U5.S2": figure(236, "A number line from −6 to 6 with a mirror at 0. The point 2 is reflected to −2, and the point 5 is reflected to −5. On the right, 2 is less than 5. On the left, −2 is greater than −5, so the order is reversed.",
    line([mirror(0), 10], [mirror(0), 170], { tone: "axis", dash: true, w: 1.5 }),
    [2, 5].map((r): Part => ({ k: "arc", at: [mirror(0), 170], r: mirror(r) - mirror(0), from: 0, to: 180 })),
    axis(170, mirror, range(-6, 6)), [-5, -2, 2, 5].map((v) => dot([mirror(v), 170])),
    text(mirror(-3.5), 226, "−2 > −5"), text(mirror(3.5), 226, "2 < 5"), text(mirror(0) + 8, 92, "mirror", "start")),

  "U5.S4": figure(408, "Two pictures on number lines from −4 to 6. AND: one track is shaded right from an open dot at −2, the other is shaded left from a closed dot at 5. They overlap between −2 and 5, so −2 < x ≤ 5. OR: one track is shaded left from an open dot at −3, the other is shaded right from a closed dot at 2. Everything on either track counts, so x < −3 or x ≥ 2.",
    tracks(0, "AND: on both tracks (the overlap)", [{ s: "x > −2", at: -2, open: true, right: true }, { s: "x ≤ 5", at: 5, open: false, right: false }], "both", "−2 < x ≤ 5"),
    tracks(212, "OR: on either track", [{ s: "x < −3", at: -3, open: true, right: false }, { s: "x ≥ 2", at: 2, open: false, right: true }], "either", "x < −3 or x ≥ 2")),

  "U5.S5": figure(216, "Two number lines. At most 1,200 pounds: a closed dot at 1,200 with shading to the left, so w ≤ 1200. The dot is a ceiling. At least 80: a closed dot at 80 with shading to the right, so s ≥ 80. The dot is a floor.",
    text(16, 22, "At most 1,200: a ceiling", "start"), line([16, 48], [384, 48], { tone: "axis", arrow: "both" }), line([290, 48], [16, 48], { w: 6, arrow: "end" }), dot([290, 48]), text(290, 74, "1,200", "middle", true), text(130, 78, "w ≤ 1200"),
    text(16, 132, "At least 80: a floor", "start"), line([16, 158], [384, 158], { tone: "axis", arrow: "both" }), line([110, 158], [384, 158], { w: 6, arrow: "end" }), dot([110, 158]), text(110, 184, "80", "middle", true), text(270, 188, "s ≥ 80")),

  "U6.S1": graph("Two lines on a graph of cost in dollars against number of tickets. Without a fee, y = 15x goes through (0, 0), (2, 30), (4, 60) and (6, 90), so it is proportional. With the 10-dollar fee, y = 15x + 10 goes through (0, 10), (2, 40) and (4, 70). It misses (0, 0), so it is not proportional.", {
    window: [0, 7, 0, 110], grid: [1, 10], numbers: [2, 30], xTitle: "tickets", yTitle: "cost (dollars)",
    curves: [{ kind: "line", m: 15, b: 0 }, { kind: "line", m: 15, b: 10, tone: "secondary", dashed: true }],
    points: [[0, 0], [2, 30], [4, 60], [6, 90], [0, 10], [2, 40], [4, 70]],
    labels: [[2.05, 102, "with fee:"], [2.05, 91, "y = 15x + 10"], [2.05, 80, "misses (0, 0)"], [5.2, 34, "no fee: y = 15x"], [5.2, 22, "through (0, 0)"]] }),

  "U6.S4": figure(172, "A bar for the whole, 80, cut into ten equal parts of 8. One part is 10 percent, or 8. Half a part is 5 percent, or 4. Together they are 15 percent, or 12.",
    span([24, 22], [376, 22]), rect(24, 50, 352, 44, { shade: 0 }), rect(24, 50, 35.2, 44, { shade: 0.35 }), rect(59.2, 50, 17.6, 44, { tone: "secondary", shade: 0.35 }),
    range(2, 9).map((i) => line([24 + 35.2 * i, 50], [24 + 35.2 * i, 94], { tone: "axis", w: 1 })),
    text(200, 42, "100% = 80"), text(41.6, 78, "8"), text(68, 78, "4"),
    text(24, 118, "10% of 80 = 8", "start"), text(24, 141, "5% of 80 = 4, half as much", "start"), text(24, 164, "15% of 80 = 8 + 4 = 12", "start")),

  "U6.S5": figure(150, "A bar for the original price, cut into four equal parts of 20 dollars, each 25 percent. Three parts, 75 percent, make the sale price of 60 dollars. The fourth part is the 25 percent taken off. All four parts, 100 percent, make 80 dollars.",
    text(154, 20, "sale price: 75% = $60"), span([24, 32], [288, 32]),
    range(0, 2).map((i) => rect(24 + 88 * i, 44, 88, 44, { shade: 0.25 })), rect(288, 44, 88, 44, { shade: 0, dash: true }),
    range(0, 3).map((i) => text(68 + 88 * i, 72, "$20")), text(332, 34, "25% off"),
    span([24, 104], [376, 104]), text(200, 132, "original price: 100% = $80")),

  "U7.S3": figure(124, "A number line from 7 to 8. The square root of 49 is 7 and the square root of 64 is 8. The square root of 54 is between them, at about 7.3, closer to 7.",
    axis(60, roots, range(7, 8, 0.1), [7, 8], false), text(roots(7), 40, "√49"), text(roots(8), 40, "√64"), text(roots(Math.sqrt(54)), 40, "√54"),
    dot([roots(7), 60]), dot([roots(8), 60]), dot([roots(Math.sqrt(54)), 60], false, "secondary"), text(roots(Math.sqrt(54)), 86, "about 7.3"), text(200, 116, "49 < 54 < 64")),

  "U8.S1": graph("A coordinate plane with its four quadrants named. From the origin, a dashed path goes 3 left and then 4 up to the point (−3, 4) in Quadrant II.", {
    window: [-6, 6, -6, 6], grid: [1, 1], numbers: [2, 2], points: [[-3, 4]],
    curves: [{ kind: "poly", pts: [[0, 0], [-3, 0], [-3, 4]], dashed: true, tone: "secondary" }],
    labels: [[3.4, 5, "Quadrant I", 0, 0], [-3.2, 5, "Quadrant II", 0, 0], [-3.4, -4.6, "Quadrant III", 0, 0], [3.4, -4.6, "Quadrant IV", 0, 0], [-3, 4, "(−3, 4)", -10, 6, "end"], [-1.6, 0, "3 left", 0, -8], [-3, 2, "4 up", -8, 5, "end"]] }),

  "U8.S2": graph("The line through (−2, −1) and (2, 5). A dashed path goes right 4, the run, and then up 6, the rise. The slope is 6 over 4, or 3 over 2.", {
    window: [-4, 5, -3, 7], grid: [1, 1], numbers: [10, 2], points: [[-2, -1], [2, 5]],
    curves: [{ kind: "line", m: 1.5, b: 2 }, { kind: "poly", pts: [[-2, -1], [2, -1], [2, 5]], dashed: true, tone: "secondary" }],
    labels: [[-2, -1, "(−2, −1)", -8, -8, "end"], [2, 5, "(2, 5)", -10, -6, "end"], [0.2, -1, "run = 4", 0, 20, "start"], [2, 2, "rise = 6", 8, 5, "start"]] }),

  "U8.S3": graph("The line 3x − 4y = 12. It crosses the x-axis at (4, 0), where y = 0, and the y-axis at (0, −3), where x = 0.", {
    window: [-2, 7, -5, 3], grid: [1, 1], numbers: [2, 2], points: [[4, 0], [0, -3]], curves: [{ kind: "line", m: 0.75, b: -3 }],
    labels: [[4, 0, "(4, 0): y = 0", 4, -12, "end"], [0, -3, "(0, −3): x = 0", 12, 16, "start"]] }),

  "U8.S4": graph("The line y = −2/3 x + 4. Start at (0, 4). Go down 2 and right 3 to (3, 2). Go down 2 and right 3 again to (6, 0).", {
    window: [-1, 8, -1, 6], grid: [1, 1], numbers: [2, 2], points: [[0, 4], [3, 2], [6, 0]],
    curves: [{ kind: "line", m: -2 / 3, b: 4 }, { kind: "poly", pts: [[0, 4], [0, 2], [3, 2], [3, 0], [6, 0]], dashed: true, tone: "secondary" }],
    labels: [[0, 4, "start (0, 4)", 14, -8, "start"], [3, 2, "(3, 2)", 10, -8, "start"], [6, 0, "(6, 0)", 6, -14, "start"], [1.4, 2, "right 3", 0, 20], [3, 1, "down 2", -6, 12, "end"]] }),

  "U8.S5": graph("The line through the table's points (0, 3), (2, 9) and (4, 15). From (0, 3) to (2, 9) the run is 2 and the rise is 6, so the slope is 6 over 2, or 3.", {
    window: [0, 6, 0, 18], grid: [1, 3], numbers: [1, 3], points: [[0, 3], [2, 9], [4, 15]],
    curves: [{ kind: "line", m: 3, b: 3 }, { kind: "poly", pts: [[0, 3], [2, 3], [2, 9]], dashed: true, tone: "secondary" }],
    labels: [[0, 3, "(0, 3)", 8, 20, "start"], [2, 9, "(2, 9)", -10, -6, "end"], [4, 15, "(4, 15)", -10, -6, "end"], [2, 3, "run 2", 0, 20], [2, 6, "rise 6", 8, 5, "start"], [4.4, 4, "slope = 6/2 = 3"]] }),

  "U8.S6": graph("A graph of gallons of water against minutes. The line starts at 500 gallons at time 0 and falls 15 gallons every minute until the tank is empty.", {
    window: [0, 40, 0, 600], grid: [5, 100], numbers: [10, 100], xTitle: "minutes", yTitle: "gallons", points: [[0, 500]],
    curves: [{ kind: "poly", pts: [[0, 500], [100 / 3, 0]] }],
    labels: [[0, 500, "b = 500: the start", 14, -10, "start"], [26, 330, "m = −15:"], [28, 265, "down 15 gallons"], [30, 200, "each minute"]] }),

  "U9.S1": figure(344, "Four sketches. Complementary angles 1 and 2 share a square corner and add to 90 degrees. A linear pair, angles 1 and 2 on a straight line, adds to 180 degrees. The three angles of a triangle add to 180 degrees. Vertical angles, across from each other where two lines cross, are equal.",
    line([50, 20], [50, 110]), line([50, 110], [150, 110]), line([50, 110], [112, 34], { tone: "secondary" }), { k: "square", at: [50, 110], u: [1, 0], v: [0, -1] }, text(70, 52, "1"), text(108, 92, "2"), text(100, 138, "complementary:"), text(100, 160, "add to 90°"),
    line([212, 110], [388, 110]), line([300, 110], [340, 30], { tone: "secondary" }), dot([300, 110]), text(268, 92, "1"), text(344, 92, "2"), text(300, 138, "linear pair:"), text(300, 160, "adds to 180°"),
    { k: "poly", pts: [[30, 284], [170, 284], [80, 194]] }, text(56, 276, "1"), text(82, 226, "2"), text(134, 276, "3"), text(100, 312, "triangle angles:"), text(100, 334, "add to 180°"),
    line([222, 204], [378, 280]), line([222, 280], [378, 204], { tone: "secondary" }), text(252, 248, "1"), text(348, 248, "1"), text(300, 312, "vertical angles:"), text(300, 334, "equal")),

  "U9.S2": figure(236, "A circle. The diameter goes all the way across through the center and is 10 centimeters. The radius goes from the center to the edge and is half of that, 5 centimeters.",
    { k: "circle", at: [200, 118], r: 105 }, line([95, 118], [305, 118], { tone: "secondary" }), line([200, 118], [200 + 105 * Math.cos(Math.PI / 3), 118 - 105 * Math.sin(Math.PI / 3)], { w: 4 }), dot([200, 118]),
    text(200, 148, "diameter = 10 cm"), text(262, 26, "radius = 5 cm", "start")),

  "U9.S3": { type: "prealg-cylinder", data: { r: 3, h: 5, showDiameter: true } },

  "U9.S4": figure(236, "A right triangle with legs 3 and 4. The side across from the square corner is the hypotenuse, c, the longest side. It is 5.",
    { k: "poly", pts: [[70, 190], [310, 190], [70, 10]] }, { k: "square", at: [70, 190], u: [1, 0], v: [0, -1] }, text(56, 106, "3", "end"), text(190, 218, "leg 4"), text(56, 84, "leg", "end"), text(206, 88, "hypotenuse c = 5", "start")),

  "U9.S5": figure(174, "A number line from 4 to 24 with dots at 5, 8, 11, 14 and 22. The median, 11, is the middle dot. The mean is 12. The range, from 5 to 22, is 17.",
    text(ages(11) - 6, 22, "median 11", "end"), text(ages(12) + 6, 22, "mean 12", "start"), line([ages(11), 28], [ages(11), 54], { arrow: "end", tone: "secondary" }), line([ages(12), 28], [ages(12), 74], { arrow: "end", tone: "secondary", dash: true }),
    axis(76, ages, range(4, 24), range(4, 24, 4), false), [5, 8, 11, 14, 22].map((v) => dot([ages(v), 64])),
    span([ages(5), 122], [ages(22), 122]), text(ages(13.5), 150, "range = 22 − 5 = 17"))
};
