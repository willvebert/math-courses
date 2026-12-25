/**
 * Figures drawn beside geometry questions whose words already say everything. About half of the questions get one, so
 * students also practice drawing their own. A figure shows only what the question states: never the answer, and never a
 * step the student has to think of (a rectangle's diagonal, a pyramid's slant triangle, the radii of two tangents).
 */
import type { VisualSpec } from "@vdm/contracts";
import { co } from "./kit.ts";
import { sg } from "./kit2.ts";
import { shown } from "./graphs.ts";

/** Chance of a figure for a question type that has one. */
export const FIGURE_SHARE = 0.6;

type Q = Record<string, any>;
const angle = (a: number, k: number): string => shown(`(${co(a)} ${sg(k)})°`);
const tri = (data: Q): VisualSpec => ({ type: "sat-angle-tri", data: { notToScale: true, ...data } }) as VisualSpec;
const circ = (data: Q): VisualSpec => ({ type: "sat-circle-geo", data }) as VisualSpec;
const solid = (data: Q): VisualSpec => ({ type: "sat-solid-3d", data: { notToScale: true, ...data } }) as VisualSpec;
/** The right-triangle drawing has its right angle at the lower left. Here that corner is C, with A at the lower right. */
const RIGHT_AT_C = { A: "C", B: "A", C: "B" };

/** `skill variant` → the figure for one question of that type. */
export const FIGURES: Readonly<Record<string, (q: Q) => VisualSpec>> = {
  "U8.S1 triangle": (q) => tri({ kind: "triangle", angles: { A: `${q.a}°`, B: `${q.b}°` }, alt: `Triangle ABC. Angle A is ${q.a} degrees and angle B is ${q.b} degrees.` }),
  "U8.S1 alt": (q) => tri({ kind: "parallel", lines: ["ℓ", "m"], labels: { c: angle(q.ca, q.k1), d: angle(q.cc, q.k2) }, alt: `Parallel lines ℓ and m cut by a transversal. Two alternate interior angles are labeled ${angle(q.ca, q.k1)} and ${angle(q.cc, q.k2)}.` }),
  "U8.S1 supp": (q) => {
    const first = q.ca * ((180 - q.k1 - q.k2) / (q.ca + q.cc)) + q.k1;
    const labels = [angle(q.ca, q.k1), angle(q.cc, q.k2)];
    const [wide, narrow] = first >= 90 ? labels : [...labels].reverse();
    return tri({ kind: "linear", labels: { wide, narrow }, alt: `Two angles that form a linear pair, labeled ${labels.join(" and ")}.` });
  },
  "U8.S2 side": (q) => tri({ kind: "pair", bigger: q.p > q.q ? 1 : 2, labels: { AB: String(q.p), AC: String(q.known), DE: String(q.q) }, alt: `Similar triangles ABC and DEF. AB is ${q.p}, AC is ${q.known} and DE is ${q.q}.` }),
  "U8.S2 altitude": (q) => tri({ kind: "altitude", vertices: { A: "C", B: "B", C: "A" }, foot: "D", labels: { p: String(q.s), q: String(q.t) }, alt: `Right triangle ABC with the right angle at C. The altitude from C meets AB at D. AD is ${q.s} and DB is ${q.t}.` }),
  "U8.S3 triple": (q) => tri({ rightAt: "A", hideNames: true, sides: { AB: String(Math.max(q.a, q.b)), CA: String(Math.min(q.a, q.b)) }, alt: `Right triangle with legs ${q.a} and ${q.b}.` }),
  "U8.S3 special45": (q) => tri({ rightAt: "A", equalLegs: true, hideNames: true, angles: { B: "45°", C: "45°" }, sides: { AB: String(q.s), CA: String(q.s) }, alt: `Right triangle with two 45-degree angles and legs of ${q.s}.` }),
  "U8.S3 special30": (q) => tri({ rightAt: "A", hideNames: true, angles: { B: "30°", C: "60°" }, sides: { CA: String(q.s) }, alt: `Right triangle with a 30-degree angle and a 60-degree angle. The side opposite the 30-degree angle is ${q.s}.` }),
  "U8.S3 hard-inscribed-equilateral": () => circ({ kind: "inscribed-triangle", alt: "An equilateral triangle inscribed in a circle." }),
  "U8.S3 hard-trapezoid-area": (q) => tri({ kind: "trapezoid", labels: { top: String(q.b), bottom: String(q.B) }, alt: `Trapezoid ABCD with parallel sides BC and AD. BC is ${q.b} and AD is ${q.B}. Sides AB and CD are marked as equal.` }),
  "U8.S4 ratio": (q) => tri({ rightAt: "A", vertices: RIGHT_AT_C, sides: { AB: String(q.b), BC: String(q.c), CA: String(q.a) }, alt: `Right triangle ABC with the right angle at C. AC is ${q.b}, BC is ${q.a} and AB is ${q.c}.` }),
  "U8.S4 side": (q) => tri({ rightAt: "A", vertices: RIGHT_AT_C, sides: { BC: String(q.hyp) }, alt: `Right triangle ABC with the right angle at C. AB is ${q.hyp}.` }),
  "U8.S4 hard-altitude-trig": (q) => tri({ kind: "altitude", vertices: RIGHT_AT_C, foot: "D", sides: { CA: String(q.BC) }, alt: `Triangle ABC with a right angle at C. D is on side AB, and CD is perpendicular to AB. BC is ${q.BC}.` }),
  "U9.S2 arc": (q) => circ({ kind: "sector", arc: true, angle: q.th, labels: { radius: String(q.r) }, alt: `Circle with radius ${q.r}. A central angle of ${q.th} degrees intercepts a marked arc.` }),
  "U9.S2 sector": (q) => circ({ kind: "sector", angle: q.th, labels: { radius: String(q.r) }, alt: `Circle with radius ${q.r} and a shaded sector with a central angle of ${q.th} degrees.` }),
  "U9.S2 inscribed": (q) => circ({ kind: "angles", central: 2 * q.x, names: true, alt: "Circle with center O. Points A, B and C lie on the circle. Segments join O to A and B, and join C to A and B." }),
  "U9.S2 hard-two-tangents": (q) => circ({ kind: "two-tangents", labels: { angle: `${q.ang}°` }, notToScale: true, alt: `Lines PA and PB touch a circle at points A and B. Angle APB is ${q.ang} degrees.` }),
  "U9.S3 cone": (q) => solid({ solid: "cone", labels: { r: String(q.r) }, alt: `Right cone with radius ${q.r}.` }),
  "U9.S3 cyl": (q) => solid({ solid: "cylinder", labels: { d: String(q.d), h: String(q.h) }, alt: `Cylinder with diameter ${q.d} and height ${q.h}.` })
};
