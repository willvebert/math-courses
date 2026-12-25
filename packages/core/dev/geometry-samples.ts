/**
 * The approved Geometry samples (`docs/v2/vdm-geometry-v2-specs/04-proof-and-figure-samples.html`), built with the real
 * tools: one proof and four figures. Used by tests and the dev-only workbench, never by a course.
 */
import { ProblemObjectSchema, type ProblemObject, type Proof, type VisualSpec } from "@vdm/contracts";
import { formatProof } from "@vdm/math-kernel";
import { geoSpec, movePoint, triangleASA, type GeoFigureData, type Pt } from "../visuals/geo-figure.ts";

/** Lines m and n cut by p and q, which rise at `slant` degrees. Angles 1, 2 and 3 as in the approved sample. */
export function twoTransversals(slant: number): GeoFigureData {
  const lean = 3 / Math.tan((slant * Math.PI) / 180);
  const on = (x: number, level: number): Pt => [x + lean * level, 3 * level];
  return {
    points: { pn: on(0, 0), pm: on(0, 1), pu: on(0, 1.5), qn: on(4.2, 0), qm: on(4.2, 1), qd: on(4.2, -0.5) },
    parts: [
      { k: "line", through: ["pm", "qm"], past: 2.2, name: "m", arrows: 1 },
      { k: "line", through: ["pn", "qn"], past: 2.2, name: "n", arrows: 1 },
      { k: "line", through: ["pn", "pm"], past: 1.8, name: "p", tone: "secondary" },
      { k: "line", through: ["qn", "qm"], past: 1.8, name: "q", tone: "secondary" },
      { k: "angle", at: ["qm", "pm", "pu"], name: "1", arcs: 1 },
      { k: "angle", at: ["qn", "pn", "pm"], name: "2" },
      { k: "angle", at: ["pn", "qn", "qd"], name: "3", arcs: 1 }
    ],
    alt: "Lines m and n are horizontal and marked parallel. Lines p and q each cross both of them. Angle 1 is above m and to the right of p. Angle 2 is above n and to the right of p. Angle 3 is below n and to the left of q. Angles 1 and 3 have one arc each."
  };
}

export const SAMPLE_PROOF_DATA: Proof = {
  statements: [
    { id: "s1", text: "$\\angle 1 \\cong \\angle 2$" },
    { id: "s2", text: "$m \\parallel n$" },
    { id: "s3", text: "$\\angle 2$ and $\\angle 3$ are supplementary" },
    { id: "s4", text: "$\\angle 2 \\cong \\angle 3$" },
    { id: "s5", text: "$p \\parallel q$" },
    { id: "s6", text: "$\\angle 1$ and $\\angle 2$ are supplementary" },
    { id: "s7", text: "$\\angle 1 \\cong \\angle 3$" }
  ],
  reasons: [
    { id: "r1", text: "Given" },
    { id: "r2", text: "Corresponding Angles Theorem" },
    { id: "r3", text: "Converse of the Corresponding Angles Theorem" },
    { id: "r4", text: "Alternate Interior Angles Theorem" },
    { id: "r5", text: "Converse of the Alternate Interior Angles Theorem" },
    { id: "r6", text: "Transitive Property of Congruence" },
    { id: "r7", text: "Vertical Angles Theorem" }
  ],
  givens: ["s2", "s7"],
  givenReason: "r1",
  prove: "s5",
  rules: [
    { reason: "r2", needs: ["s2"], shows: "s1" },
    { reason: "r3", needs: ["s1"], shows: "s2" },
    { reason: "r4", needs: ["s5"], shows: "s4" },
    { reason: "r5", needs: ["s4"], shows: "s5" },
    { reason: "r6", needs: ["s1", "s7"], shows: "s4" },
    { reason: "r6", needs: ["s4", "s7"], shows: "s1" },
    { reason: "r6", needs: ["s1", "s4"], shows: "s7" }
  ],
  mistakes: [
    { statement: "s5", reason: "r3", tag: "reason_mismatch", feedback: "That converse needs a pair of corresponding angles made by lines $p$ and $q$. Check where $\\angle 2$ and $\\angle 3$ sit." },
    { statement: "s5", reason: "r4", tag: "converse_swap", feedback: "That theorem starts from parallel lines. To show that lines are parallel, you need its converse." },
    { statement: "s1", reason: "r3", tag: "converse_swap", feedback: "The converse is for showing that lines are parallel. Here the lines are already parallel, and you are showing that angles are congruent." },
    { reason: "r7", tag: "reason_mismatch", feedback: "Vertical angles share one vertex and are formed by the same two lines. No pair in this statement does." }
  ],
  answer: [
    { statement: "s2", reason: "r1" },
    { statement: "s1", reason: "r2" },
    { statement: "s7", reason: "r1" },
    { statement: "s4", reason: "r6" },
    { statement: "s5", reason: "r5" }
  ]
};

export const SAMPLE_PROOF: ProblemObject = ProblemObjectSchema.parse({
  id: "F-PROOF:65",
  skillId: "F-PROOF",
  conceptId: "geo.proof.lines_angles",
  unit: "U3",
  seed: 65,
  surface: "study",
  itemType: "proof_builder",
  answerType: "proof",
  allowedTools: [],
  promptText: "Build the proof. Choose each statement and its reason.",
  visual: geoSpec(twoTransversals(65)),
  proof: SAMPLE_PROOF_DATA,
  answer: { type: "proof", canonical: formatProof(SAMPLE_PROOF_DATA.answer) },
  hints: [
    "Look for a pair of angles that lines $p$ and $q$ make with line $n$. If that pair is congruent, a converse shows that $p \\parallel q$.",
    "Line $p$ crosses the parallel lines $m$ and $n$, so $\\angle 1 \\cong \\angle 2$."
  ],
  steps: [
    { annotation: "$m \\parallel n$ is given, and line $p$ crosses both. $\\angle 1$ and $\\angle 2$ are corresponding angles, so $\\angle 1 \\cong \\angle 2$." },
    { annotation: "$\\angle 1 \\cong \\angle 3$ is given. Both $\\angle 2$ and $\\angle 3$ are congruent to $\\angle 1$, so $\\angle 2 \\cong \\angle 3$ by the Transitive Property of Congruence." },
    { annotation: "$\\angle 2$ and $\\angle 3$ are alternate interior angles for lines $p$ and $q$ cut by line $n$. They are congruent, so $p \\parallel q$ by the converse." }
  ]
});

const rad = Math.PI / 180;
function zigzag(a: number, b: number): GeoFigureData {
  const [up, down] = [2.8, 3];
  return {
    points: { P: [0, 0], A: [-up / Math.tan(a * rad), up], B: [-down / Math.tan(b * rad), -down], m1: [1.6, up], n1: [1.6, -down], k1: [-4, 0], k2: [1.6, 0] },
    parts: [
      { k: "line", through: ["A", "m1"], past: 1.4, name: "m", arrows: 1 },
      { k: "line", through: ["B", "n1"], past: 1.4, name: "n", arrows: 1 },
      { k: "line", through: ["k1", "k2"], past: 0.2, dash: true },
      { k: "segment", ends: ["A", "P"] },
      { k: "segment", ends: ["P", "B"] },
      { k: "angle", at: ["m1", "A", "P"], label: `${a}°` },
      { k: "angle", at: ["n1", "B", "P"], label: `${b}°` }
    ],
    dots: ["A", "B", "P"],
    alt: `Lines m and n are marked parallel. A is on m, B is on n, and P is between the lines. The angle at A between line m and segment AP is ${a} degrees. The angle at B between line n and segment BP is ${b} degrees. A dashed line passes through P.`
  };
}

function trianglePair(turn: number): GeoFigureData {
  const [A, B, C]: [Pt, Pt, Pt] = [[0, 0], [5, 0], [1.6, 3.9]];
  const [D, E, F] = [A, B, C].map((p) => movePoint(p, { flip: true, turn, by: [9.4, 3.6] })) as [Pt, Pt, Pt];
  return {
    points: { A, B, C, D, E, F },
    parts: [
      { k: "polygon", at: ["A", "B", "C"] }, { k: "polygon", at: ["D", "E", "F"] },
      { k: "side", ends: ["A", "B"], ticks: 1 }, { k: "side", ends: ["D", "E"], ticks: 1 },
      { k: "side", ends: ["B", "C"], ticks: 2 }, { k: "side", ends: ["E", "F"], ticks: 2 },
      { k: "angle", at: ["A", "B", "C"] }, { k: "angle", at: ["D", "E", "F"] }
    ]
  };
}

function isosceles(turn: number): GeoFigureData {
  const [A, B, C] = triangleASA(52, 5, 52);
  return {
    points: { A, B, C },
    parts: [
      { k: "polygon", at: ["A", "B", "C"] }, { k: "side", ends: ["A", "C"], ticks: 1 }, { k: "side", ends: ["B", "C"], ticks: 1 },
      { k: "angle", at: ["C", "A", "B"], label: "64°" }, { k: "angle", at: ["A", "B", "C"], label: "(3x + 1)°" }
    ],
    turn,
    notToScale: true
  };
}

export const SAMPLE_FIGURES: ReadonlyArray<{ title: string; spec: VisualSpec }> = [
  { title: "Parallel lines with an added line", spec: geoSpec(zigzag(38, 47)) },
  { title: "Matching triangles, one turned over", spec: geoSpec(trianglePair(128)) },
  { title: "Tilted triangle, not to scale", spec: geoSpec(isosceles(24)) },
  { title: "A cone from the SAT course", spec: { type: "sat-solid-3d", data: { solid: "cone", labels: { h: "12", r: "5", l: "ℓ" }, notToScale: true } } }
];
