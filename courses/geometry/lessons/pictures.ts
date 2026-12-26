/** Lesson pictures for Geometry, by skill. Each one uses its lesson's own numbers (checked by `tests/lessons/lesson-pictures.test.ts`). */
import type { VisualSpec } from "@vdm/contracts";
import { figure, line, rect, text } from "../../../packages/core/visuals/figure-kit.ts";
import { geoSpec } from "../../../packages/core/visuals/geo-figure.ts";
import type { Part } from "../../../packages/core/visuals/shape.ts";
import { linesFigure, spot, type Quad } from "../generators/lines.ts";

const QUADS: readonly Quad[] = ["UL", "UR", "LL", "LR"];
const eight = [0, 1].flatMap((h) => QUADS.map((q) => ({ ...spot(h, 0, q), label: q === "UR" || q === "LL" ? "65°" : "115°" })));
const math = (x: number, y: number, s: string, anchor: "start" | "middle" = "middle"): Part => ({ k: "text", at: [x, y], s, anchor, math: true });
const box = (x: number, y: number, w: number, s: string): Part[] => [rect(x, y, w, 34, { shade: 0.06 }), math(x + w / 2, y + 23, s)];
const row = (y: number, s: string, reason: string): Part[] => [math(16, y, s, "start"), text(150, y, reason, "start", true)];
const rad = Math.PI / 180;

export const PICTURES: Readonly<Record<string, VisualSpec>> = {
  "U3.S1": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 65, marked: [0, 1], angles: eight }),

  "U3.S2": linesFigure({ hs: ["a", "b", "c"], ts: ["t"], slant: 70, tilts: [0, 0, -5], angles: [{ ...spot(0, 0, "UR"), label: "70°" }, { ...spot(1, 0, "UR"), label: "70°" }, { ...spot(2, 0, "UR"), label: "75°" }] }),

  "U3.S3": figure(486, "One proof shown two ways, under its figure. In the figure, line t crosses lines m and n, which are marked parallel. Angle 1 is above m, to the left of t. Angle 2 is above n, to the left of t. Angle 3 is below n, to the right of t. In the flow chart, an arrow goes from m is parallel to n to angle 1 is congruent to angle 2. Arrows go from that box and from angle 2 is congruent to angle 3 to angle 1 is congruent to angle 3. Below, the same four statements are in one column, with a reason beside each one.",
    line([70, 40], [330, 40], { w: 2.5 }), line([70, 105], [330, 105], { w: 2.5 }), line([270, 40], [300, 40], { w: 2.5, arrow: "end" }), line([270, 105], [300, 105], { w: 2.5, arrow: "end" }), line([162, 146], [238, 4], { w: 2.5, tone: "secondary" }), text(350, 46, "m"), text(350, 111, "n"), text(252, 20, "t"), text(188, 30, "1"), text(153, 95, "2"), text(212, 129, "3"),
    box(14, 176, 92, "m ∥ n"), line([106, 193], [146, 193], { arrow: "end" }), box(148, 176, 104, "∠1 ≅ ∠2"), box(148, 238, 104, "∠2 ≅ ∠3"),
    line([252, 193], [286, 214], { arrow: "end" }), line([252, 255], [286, 234], { arrow: "end" }), box(288, 207, 104, "∠1 ≅ ∠3"),
    text(16, 312, "Statement", "start"), text(150, 312, "Reason", "start"), line([14, 322], [390, 322], { tone: "axis" }), line([138, 296], [138, 464], { tone: "axis" }),
    row(350, "m ∥ n", "Given"), row(385, "∠1 ≅ ∠2", "Corresponding Angles"), row(420, "∠2 ≅ ∠3", "Vertical Angles"), row(455, "∠1 ≅ ∠3", "Transitive Property")),

  "U3.S4": geoSpec({
    points: { A: [-5, 0], B: [5, 0], M: [0, 0], P: [0, 12] },
    parts: [
      { k: "segment", ends: ["A", "M"], tone: "primary" }, { k: "segment", ends: ["M", "B"], tone: "primary" }, { k: "line", through: ["M", "P"], past: 2, dash: true }, { k: "segment", ends: ["P", "A"] }, { k: "segment", ends: ["P", "B"] },
      { k: "side", ends: ["A", "M"], ticks: 1, label: "5" }, { k: "side", ends: ["M", "B"], ticks: 1, label: "5" }, { k: "side", ends: ["P", "A"], label: "13" }, { k: "side", ends: ["P", "B"], label: "13" }, { k: "side", ends: ["P", "M"], label: "12" }, { k: "angle", at: ["P", "M", "B"], right: true }
    ],
    dots: ["A", "B", "M", "P"],
    alt: "Segment AB with midpoint M. AM and MB each have one tick mark and are labeled 5. Dashed line PM meets AB at M with a right-angle mark, and PM is labeled 12. Segments join P to A and to B, and each is labeled 13."
  }),

  "U3.S5": geoSpec({
    points: { P: [0, 0], A: [-2.8 / Math.tan(38 * rad), 2.8], B: [-3 / Math.tan(47 * rad), -3], C: [1.2, 2.8], D: [1.2, -3], k1: [-4, 0], k2: [1.6, 0] },
    parts: [
      { k: "line", through: ["A", "C"], past: 1.2, name: "m", arrows: 1 }, { k: "line", through: ["B", "D"], past: 1.2, name: "n", arrows: 1 }, { k: "line", through: ["k1", "k2"], past: 0.2, dash: true },
      { k: "segment", ends: ["A", "P"] }, { k: "segment", ends: ["P", "B"] },
      { k: "angle", at: ["C", "A", "P"], label: "38°" }, { k: "angle", at: ["D", "B", "P"], label: "47°" }, { k: "angle", at: ["A", "P", "k1"], label: "38°" }, { k: "angle", at: ["k1", "P", "B"], label: "47°" }
    ],
    dots: ["A", "B", "C", "D", "P"],
    alt: "Lines m and n are marked parallel. A and C are on m, B and D are on n, and P is between the lines. Segments join P to A and to B. Angle CAP is 38 degrees and angle DBP is 47 degrees. A dashed line through P, parallel to m and n, splits angle APB into a 38 degree part and a 47 degree part."
  })
};

const numbered = [0, 1].flatMap((h) => QUADS.map((q, i) => ({ ...spot(h, 0, q), name: String(h * 4 + i + 1) })));
const sin = (d: number): number => Math.sin(d * rad);
const cos = (d: number): number => Math.cos(d * rad);
/** Triangle ABC with side AC extended to D: 50° at A and 65° at B, so the exterior angle at C is 115°. */
const EXT_B: readonly [number, number] = [(4 * sin(65) * cos(50)) / sin(65), (4 * sin(65) * sin(50)) / sin(65)];
/** Triangle ABC with 50° at A and 60° at B. */
const SUM_C: readonly [number, number] = [(5 * sin(60) * cos(50)) / sin(70), (5 * sin(60) * sin(50)) / sin(70)];

/** Figures for worked examples, by skill and example. */
export const EXAMPLE_PICTURES = {
  "U3.S1 name": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 65, tilts: [0, -7], angles: numbered }),
  "U3.S1 equal": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 55, marked: [0, 1], angles: [{ ...spot(0, 0, "LL"), label: "(3x + 10)°" }, { ...spot(1, 0, "UR"), label: "(5x − 20)°" }] }),
  "U3.S1 sum": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 55, marked: [0, 1], angles: [{ ...spot(0, 0, "LR"), label: "(4x + 45)°" }, { ...spot(1, 0, "UR"), label: "(2x + 15)°" }] }),
  "U3.S1 two": linesFigure({ hs: ["m", "n"], ts: ["p", "q"], slant: 70, marked: [0, 1], markedTs: true, angles: [{ ...spot(1, 1, "LR"), name: "1" }, { ...spot(0, 0, "LL"), name: "2" }, { ...spot(1, 0, "UR"), name: "3" }] }),
  "U3.S2 facts": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 68, angles: numbered }),
  "U3.S2 three": linesFigure({ hs: ["j", "k", "n"], ts: ["t"], slant: 62, tilts: [0, 0, -8], angles: [{ ...spot(0, 0, "LR"), name: "1" }, { ...spot(1, 0, "UR"), name: "2" }, { ...spot(2, 0, "LL"), name: "3" }] }),
  "U3.S3 vertical": linesFigure({ hs: ["m"], ts: ["t"], slant: 50, angles: [{ ...spot(0, 0, "UL"), name: "1" }, { ...spot(0, 0, "UR"), name: "2" }, { ...spot(0, 0, "LR"), name: "3" }] }),
  "U3.S3 backward": linesFigure({ hs: ["m", "n"], ts: ["t"], slant: 65, angles: [{ ...spot(0, 0, "UL"), name: "1" }, { ...spot(1, 0, "UL"), name: "2" }, { ...spot(1, 0, "LR"), name: "3" }] }),
  "U3.S3 two": linesFigure({ hs: ["m", "n"], ts: ["p", "q"], slant: 70, marked: [0, 1], markedTs: true, angles: [{ ...spot(0, 0, "UR"), name: "1" }, { ...spot(1, 0, "UR"), name: "2" }, { ...spot(1, 1, "UR"), name: "3" }] }),
  "U3.S4 distance": geoSpec({
    points: { Q: [0, 12], W: [-5, 0], X: [0, 0], Y: [9, 0] },
    parts: [{ k: "line", through: ["W", "Y"], past: 2.5, name: "n" }, { k: "segment", ends: ["Q", "W"] }, { k: "segment", ends: ["Q", "X"] }, { k: "segment", ends: ["Q", "Y"] }, { k: "side", ends: ["Q", "W"], label: "13" }, { k: "side", ends: ["Q", "X"], label: "12" }, { k: "side", ends: ["Q", "Y"], label: "15" }, { k: "angle", at: ["Q", "X", "Y"], right: true }],
    dots: ["Q", "W", "X", "Y"], turn: 25,
    alt: "Points W, X and Y are on slanted line n, in that order. Point Q is not on the line. Segments join Q to W, X and Y. QW is labeled 13, QX is labeled 12 and QY is labeled 15. There is a right-angle mark at X, between QX and line n."
  }),
  "U3.S4 added": geoSpec({
    points: { A: [-1.4, 0], B: [1.4, 0], M: [0, 0], P: [0.5, 1.8] },
    parts: [{ k: "segment", ends: ["A", "M"], tone: "primary" }, { k: "segment", ends: ["M", "B"], tone: "primary" }, { k: "segment", ends: ["P", "A"] }, { k: "segment", ends: ["P", "B"] }, { k: "segment", ends: ["P", "M"] }, { k: "side", ends: ["A", "M"], ticks: 1 }, { k: "side", ends: ["M", "B"], ticks: 1 }, { k: "angle", at: ["P", "M", "A"], label: "(3x + 30)°" }],
    dots: ["A", "B", "M", "P"], notToScale: true,
    alt: "Point M is on segment AB. AM and MB each have one tick mark. Segments join P to A, M and B. Angle PMA is labeled 3x plus 30 degrees."
  }),
  "U3.S5 sum": geoSpec({
    points: { A: [0, 0], B: [5, 0], C: SUM_C, k1: [SUM_C[0] - 2.4, SUM_C[1]], k2: [SUM_C[0] + 2.4, SUM_C[1]] },
    parts: [{ k: "polygon", at: ["A", "B", "C"] }, { k: "line", through: ["k1", "k2"], past: 0.4, name: "k", dash: true }, { k: "angle", at: ["k1", "C", "A"], name: "4", arcs: 1 }, { k: "angle", at: ["k2", "C", "B"], name: "5", arcs: 2 }, { k: "angle", at: ["C", "A", "B"], arcs: 1 }, { k: "angle", at: ["A", "B", "C"], arcs: 2 }],
    alt: "Triangle ABC has side AB at the bottom. Dashed line k passes through C, parallel to side AB. Angle 4 is between line k and side AC, and it has one arc, like angle A. Angle 5 is between line k and side BC, and it has two arcs, like angle B."
  }),
  "U3.S5 exterior": geoSpec({
    points: { A: [0, 0], B: EXT_B, C: [4, 0], D: [6.4, 0] },
    parts: [{ k: "polygon", at: ["A", "B", "C"] }, { k: "segment", ends: ["C", "D"], tone: "primary" }, { k: "angle", at: ["B", "A", "C"], label: "(2x + 10)°" }, { k: "angle", at: ["A", "B", "C"], label: "(3x + 5)°" }, { k: "angle", at: ["B", "C", "D"], label: "(7x − 25)°" }],
    dots: ["D"],
    alt: "Triangle ABC with side AC extended past C to D. Angle A is labeled 2x plus 10 degrees, angle B is labeled 3x plus 5 degrees and exterior angle BCD is labeled 7x minus 25 degrees."
  }),
  "U3.S5 bend": geoSpec({
    points: { P: [0, 0], A: [-2.8 / Math.tan(40 * rad), 2.8], B: [-3 / Math.tan(55 * rad), -3], E: [-6.2, 2.8], G: [1, 2.8], D: [1, -3], k1: [-4, 0], k2: [1.4, 0] },
    parts: [
      { k: "line", through: ["E", "G"], past: 0.5, name: "m", arrows: 1 }, { k: "line", through: ["B", "D"], past: 1.2, name: "n", arrows: 1 }, { k: "line", through: ["k1", "k2"], past: 0.2, dash: true },
      { k: "segment", ends: ["A", "P"] }, { k: "segment", ends: ["P", "B"] }, { k: "angle", at: ["E", "A", "P"], label: "140°" }, { k: "angle", at: ["D", "B", "P"], label: "55°" }
    ],
    dots: ["A", "B", "D", "E", "P"], unnamed: ["G"],
    alt: "Lines m and n are marked parallel. E and A are on m, with E to the left of A. B and D are on n, and P is between the lines, to the right of A and B. Segments join P to A and to B. Angle EAP is 140 degrees and angle DBP is 55 degrees. A dashed line through P is parallel to m and n."
  }),
  "U3.S5 find": geoSpec({
    points: { R: [0, 0], S: [5, 0], T: [(5 * sin(59) * cos(64)) / sin(57), (5 * sin(59) * sin(64)) / sin(57)] },
    parts: [{ k: "polygon", at: ["R", "S", "T"] }, { k: "angle", at: ["S", "R", "T"], label: "64°" }, { k: "angle", at: ["R", "S", "T"], label: "59°" }, { k: "angle", at: ["R", "T", "S"], label: "3x°" }],
    turn: 20
  }),
  "U3.S5 expressions": geoSpec({
    points: { P: [0, 0], A: [-2.8 / Math.tan(50 * rad), 2.8], B: [-3 / Math.tan(60 * rad), -3], C: [1.8, 2.8], D: [1.8, -3] },
    parts: [
      { k: "line", through: ["A", "C"], past: 1.2, name: "m", arrows: 1 }, { k: "line", through: ["B", "D"], past: 1.2, name: "n", arrows: 1 },
      { k: "segment", ends: ["A", "P"] }, { k: "segment", ends: ["P", "B"] },
      { k: "angle", at: ["C", "A", "P"], label: "(3x + 5)°" }, { k: "angle", at: ["D", "B", "P"], label: "(3x + 15)°" }, { k: "angle", at: ["A", "P", "B"], label: "(7x + 5)°" }
    ],
    dots: ["A", "B", "C", "D", "P"],
    alt: "Lines m and n are marked parallel. A and C are on m, B and D are on n, and P is between the lines. Segments join P to A and to B. Angle CAP is labeled 3x plus 5 degrees, angle DBP is labeled 3x plus 15 degrees and angle APB is labeled 7x plus 5 degrees."
  })
} satisfies Record<string, VisualSpec>;
