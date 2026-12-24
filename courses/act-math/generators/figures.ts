/**
 * Figures for ACT questions. `FIGURE_TYPES` cannot be answered without their figure. `BESIDE` draws figures next to
 * questions whose words already say everything: a figure shows only what the question states, never the answer and never
 * a step the student has to think of (which is why paths, shadows and circles with a hidden radius have none).
 */
import type { Surface, VisualSpec } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import type { Draft, SkillGen } from "./kit.ts";
import { lin } from "./util.ts";
import { circle, shape, shown, table, type FigureType, type Pt, type Q } from "./figure-kit.ts";
import { GRAPH_TYPES } from "./figures-graphs.ts";
import { SHAPE_TYPES } from "./figures-shapes.ts";

export const FIGURE_TYPES: readonly FigureType[] = [...GRAPH_TYPES, ...SHAPE_TYPES];
const BY_SKILL = new Map<string, FigureType[]>();
for (const t of FIGURE_TYPES) BY_SKILL.set(t.skill, [...(BY_SKILL.get(t.skill) ?? []), t]);
const VARIANTS: ReadonlySet<string> = new Set(FIGURE_TYPES.map((t) => t.variant));
export const figureTypesFor = (skillId: string): readonly FigureType[] => BY_SKILL.get(skillId) ?? [];
export const isFigure = (variant: string | null | undefined): boolean => VARIANTS.has(variant ?? "");

/** One study, exam or print item in this many comes from a skill's figure types. */
export const FIGURE_ONE_IN = 3;
/** The figure type this seed draws, or null. Its own stream, so a skill's other seeds keep the questions they had. */
export function figureGen(skillId: string, seed: number, surface: Surface): SkillGen | null {
  const types = figureTypesFor(skillId);
  if (surface === "drill" || types.length === 0) return null;
  const pick = createRng(deriveSeed("act-figure", skillId, seed));
  return pick.int(1, FIGURE_ONE_IN) === 1 ? pick.pick(types).gen : null;
}

/* ---------- figures beside a question ---------- */

type Part = Q;
const text = (x: number, y: number, s: string | number, anchor?: string): Part => ({ k: "text", at: [x, y], s: String(s), ...(anchor ? { anchor } : {}) });
const seg = (a: Pt, b: Pt, more: Q = {}): Part => ({ k: "line", a, b, ...more });
const draw = (w: number, h: number, alt: string, parts: Part[]): VisualSpec => shape({ w, h, alt, parts });
const rad = (deg: number): number => (deg * Math.PI) / 180;
const angle = (a: number, b: number): string => shown(`(${lin(a, b)})°`);

/** Corners named and pushed outward from the middle of the triangle. */
function names(pts: readonly Pt[], labels: string): Part[] {
  const [mx, my] = [0, 1].map((i) => pts.reduce((s, p) => s + p[i]!, 0) / pts.length) as [number, number];
  return pts.map(([x, y], i) => { const d = Math.hypot(x - mx, y - my); return text(x + ((x - mx) / d) * 16, y + ((y - my) / d) * 16 + 6, labels[i]!); });
}
/** A side label placed `gap` outside the middle of side `a`–`b`, away from the point `from`. */
function side(a: Pt, b: Pt, from: Pt, s: string | number, gap = 14): Part {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let [nx, ny] = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
  if (nx * (from[0] - mx) + ny * (from[1] - my) > 0) [nx, ny] = [-nx, -ny];
  const out = gap + 9 * (1 - Math.abs(nx));
  return text(mx + nx * out, my + ny * out + 6, s, Math.abs(nx) < 0.35 ? "middle" : nx > 0 ? "start" : "end");
}
/** An angle label inside a corner, far enough in to clear both sides. */
function corner(v: Pt, p: Pt, q: Pt, s: string): Part {
  const u = (to: Pt): Pt => { const d = Math.hypot(to[0] - v[0], to[1] - v[1]); return [(to[0] - v[0]) / d, (to[1] - v[1]) / d]; };
  const [a, b] = [u(p), u(q)], open = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))), [mx, my] = [a[0] + b[0], a[1] + b[1]], d = Math.hypot(mx, my) || 1;
  const far = Math.max(26, (6 * s.length + 6) / Math.sin(open / 2) + 5);
  return text(v[0] + (mx / d) * far, v[1] + (my / d) * far + 5, s);
}
/** Triangle with base angles `A` and `B` in degrees, fitted into the drawing: [A, B, C]. */
function byAngles(A: number, B: number, w = 280, h = 190): [Pt, Pt, Pt] {
  const [ta, tb] = [Math.tan(rad(A)), Math.tan(rad(B))], x = tb / (ta + tb), y = x * ta;
  const [lo, hi] = [Math.min(0, x), Math.max(1, x)], s = Math.min(w / (hi - lo), h / y), at = (px: number): number => 200 + (px - (lo + hi) / 2) * s;
  return [[at(0), 236], [at(1), 236], [at(x), 236 - y * s]];
}
/** Right triangle with its right angle at C (lower left), A at the lower right and B on top, near the true shape. */
function right(ac: number, bc: number): { A: Pt; B: Pt; C: Pt; parts: Part[] } {
  const s = Math.min(270 / ac, 180 / bc), w = Math.max(ac * s, 95), h = Math.max(bc * s, 85), C: Pt = [200 - w / 2, 236], A: Pt = [200 + w / 2, 236], B: Pt = [200 - w / 2, 236 - h];
  return { A, B, C, parts: [{ k: "poly", pts: [A, B, C] }, { k: "square", at: C, u: [1, 0], v: [0, -1] }] };
}
const rightAlt = (sides: string): string => `Right triangle ABC with the right angle at C. ${sides}`;

export interface Beside { visual: VisualSpec; stem?: string }
/** Chance of a figure for a question type that has one. Students also need practice drawing their own. */
export const BESIDE_SHARE = 0.65;
const fig = (f: (q: Q) => VisualSpec | null) => (q: Q): Beside | null => { const visual = f(q); return visual && { visual }; };

/** `skill variant` → the figure for one question of that type. */
export const BESIDE: Readonly<Record<string, (q: any) => Beside | null>> = {
  "U5.S1 exterior": fig((q) => {
    // Side BC lies along the bottom, with room for its extension on the right.
    const [b, c, a] = byAngles(q.q, 180 - q.p - q.q, 230, 180).map(([x, y]): Pt => [x - 35, y]) as [Pt, Pt, Pt], end: Pt = [c[0] + 80, c[1]];
    return draw(400, 280, `Triangle ABC with side BC extended past C to a point D. Angle A is ${q.p} degrees and angle B is ${q.q} degrees.`, [{ k: "poly", pts: [a, b, c] }, seg(c, end), { k: "dot", at: end }, text(a[0], a[1] - 10, "A"), text(b[0] - 12, b[1] + 22, "B"), text(c[0], c[1] + 26, "C"), text(end[0], end[1] + 26, "D"), corner(a, b, c, `${q.p}°`), corner(b, a, c, `${q.q}°`)]);
  }),
  "U5.S1 isosceles": fig((q) => {
    const [B, C, A] = byAngles((180 - q.t) / 2, (180 - q.t) / 2);
    const tick = (p: Pt, r: Pt): Part => { const [x, y] = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], d = Math.hypot(r[0] - p[0], r[1] - p[1]), [u, v] = [(-(r[1] - p[1]) / d) * 7, ((r[0] - p[0]) / d) * 7]; return seg([x - u, y - v], [x + u, y + v], { tone: "axis" }); };
    return draw(400, 280, `Triangle ABC. Sides AB and AC are marked as equal in length. Angle A is ${q.t} degrees.`, [{ k: "poly", pts: [A, B, C] }, tick(A, B), tick(A, C), ...names([A, B, C], "ABC"), corner(A, B, C, `${q.t}°`)]);
  }),
  "U5.S1 transversal": fig((q) => {
    // `one` is the labeled angle below the upper line on the right of the transversal; the other sits above the lower line.
    const one = q.a * q.x + q.b, mid = q.equal ? 195 : 165, run = 120 / Math.tan(rad(one)), top: Pt = [mid - run / 2, 80], low: Pt = [mid + run / 2, 200], k = 0.42;
    const [first, second] = [angle(q.a, q.b), angle(q.c, q.d)], beyond = (p: Pt, d: number): Pt => [p[0] + d * k * run, p[1] + d * k * 120];
    const put = (p: Pt, deg: number, dx: number, dy: number, s: string): Part => { const reach = Math.max(12, 30 / Math.tan(rad(deg)) + 14); return text(p[0] + dx * reach, p[1] + dy * 26 + (dy > 0 ? 6 : 0), s, dx > 0 ? "start" : "end"); };
    return draw(400, 280, `Parallel lines ℓ and m cut by a transversal. Two ${q.equal ? "alternate interior" : "same-side interior"} angles are labeled ${first} and ${second}.`, [seg([20, 80], [368, 80]), seg([20, 200], [368, 200]), seg(beyond(top, -1), beyond(low, 1), { tone: "secondary" }), { ...text(384, 85, "ℓ"), italic: true }, { ...text(384, 205, "m"), italic: true }, put(top, one, 1, 1, first), q.equal ? put(low, one, -1, -1, second) : put(low, 180 - one, 1, -1, second)]);
  }),
  "U5.S2 proportion": fig((q) => {
    const big = Math.max(q.ab, q.de), tri = (left: number, ab: number, s: string, l1: number, l2: number | null): Part[] => { const u = 0.55 + 0.45 * (ab / big), A: Pt = [left, 226], B: Pt = [left + 48 * u, 226 - 140 * u], C: Pt = [left + 130 * u, 226]; return [{ k: "poly", pts: [A, B, C] }, text(A[0] - 4, 250, s[0]!), text(B[0], B[1] - 9, s[1]!), text(C[0] + 4, 250, s[2]!), side(A, B, C, l1, 9), ...(l2 === null ? [] : [side(B, C, A, l2, 9)])]; };
    return draw(400, 266, `Similar triangles ABC and DEF. AB is ${q.ab}, BC is ${q.bc} and DE is ${q.de}.`, [...tri(46, q.ab, "ABC", q.ab, q.bc), ...tri(242, q.de, "DEF", q.de, null)]);
  }),
  "U5.S2 midsegment": fig((q) => {
    const [B, C, A]: [Pt, Pt, Pt] = [[50, 240], [350, 240], [165, 40]], [D, E]: [Pt, Pt] = [[107.5, 140], [257.5, 140]], [de, bc] = [shown(lin(q.c, q.d)), shown(lin(q.a, q.b))];
    return draw(400, 280, `Triangle ABC with D on side AB and E on side AC. DE is labeled ${de} and BC is labeled ${bc}.`, [{ k: "poly", pts: [A, B, C] }, seg(D, E, { tone: "secondary" }), text(165, 30, "A"), text(38, 258, "B"), text(362, 258, "C"), text(93, 144, "D"), text(272, 144, "E"), text(182.5, 164, de), text(200, 266, bc)]);
  }),
  "U5.S3 hyp": fig((q) => { const t = right(q.a, q.b); return draw(400, 280, rightAlt(`AC is ${q.a} and BC is ${q.b}.`), [...t.parts, ...names([t.A, t.B, t.C], "ABC"), side(t.A, t.C, t.B, q.a, 9), side(t.B, t.C, t.A, q.b, 9)]); }),
  "U5.S3 leg": fig((q) => { const t = right(q.a, q.b); return draw(400, 280, rightAlt(`AB is ${q.c} and AC is ${q.a}.`), [...t.parts, ...names([t.A, t.B, t.C], "ABC"), side(t.A, t.C, t.B, q.a, 9), side(t.A, t.B, t.C, q.c, 9)]); }),
  "U5.S3 ratio": fig((q) => { const t = right(q.b, q.a); return draw(400, 280, rightAlt(`AB is ${q.c}, BC is ${q.a} and AC is ${q.b}.`), [...t.parts, ...names([t.A, t.B, t.C], "ABC"), side(t.A, t.C, t.B, q.b, 9), side(t.B, t.C, t.A, q.a, 9), side(t.A, t.B, t.C, q.c, 9)]); }),
  "U5.S3 special": fig((q) => {
    const t = q.kind === 0 ? right(Math.sqrt(3), 1) : right(1, 1), near = q.kind === 0 ? "30°" : "45°", up = q.kind === 0 ? "60°" : "45°";
    return draw(400, 280, q.kind === 0 ? `Right triangle with a 30-degree angle and a 60-degree angle. The shorter leg is ${q.s}.` : `Right triangle with two 45-degree angles. Each leg is ${q.s}.`, [...t.parts, corner(t.A, t.B, t.C, near), corner(t.B, t.A, t.C, up), side(t.B, t.C, t.A, q.s, 9), ...(q.kind === 0 ? [] : [side(t.A, t.C, t.B, q.s, 9)])]);
  }),
  "U5.S4 arc": fig((q) => circle({ kind: "sector", arc: true, angle: q.th, labels: { radius: String(q.r) }, alt: `Circle with radius ${q.r}. A central angle of ${q.th} degrees intercepts a marked arc.` })),
  "U5.S4 sector": fig((q) => circle({ kind: "sector", angle: q.th, labels: { radius: String(q.r) }, alt: `Circle with radius ${q.r} and a shaded sector with a central angle of ${q.th} degrees.` })),
  "U5.S4 angle": fig((q) => {
    const on = (deg: number, r = 100): Pt => [200 + r * Math.cos(rad(deg)), 140 - r * Math.sin(rad(deg))], ring = { k: "circle", at: [200, 140], r: 100 };
    if (q.kind === 2) {
      const [A, B, C] = [on(180), on(0), on(2 * q.g)];
      return draw(400, 280, `Circle with diameter AB and a point C on the circle. Segments join C to A and to B. Angle CAB is ${q.g} degrees.`, [ring, { k: "poly", pts: [A, B, C] }, text(86, 145, "A"), text(314, 145, "B"), text(on(2 * q.g, 114)[0], on(2 * q.g, 114)[1] + 5, "C"), corner(A, B, C, `${q.g}°`)]);
    }
    const arc = q.kind === 0 ? q.g : 2 * q.g, V = on(195), [P, S] = [on(arc / 2), on(-arc / 2)];
    return draw(400, 280, q.kind === 0 ? `Circle with an inscribed angle. The arc it intercepts is labeled ${q.g} degrees.` : `Circle with an inscribed angle labeled ${q.g} degrees.`, [ring, seg(V, P), seg(V, S), { k: "dot", at: V }, { k: "dot", at: P }, { k: "dot", at: S }, q.kind === 0 ? text(308, 146, `${q.g}°`, "start") : corner(V, P, S, `${q.g}°`)]);
  }),
  "U5.S5 house": fig((q) => {
    const s = Math.min(230 / q.w, 190 / (q.h + q.t)), w = Math.max(q.w * s, 90), [x0, x1] = [200 - w / 2, 200 + w / 2], [y0, y1] = [244, 244 - q.h * s], peak: Pt = [200, y1 - q.t * s];
    if (q.t * s < 45) return null; // no room for the height label
    return draw(400, 276, `A rectangle ${q.w} units wide and ${q.h} units tall with a triangle on top. The triangle's height is ${q.t} units.`, [{ k: "poly", pts: [[x0, y0], [x1, y0], [x1, y1], peak, [x0, y1]] }, seg([x0, y1], [x1, y1], { dash: true }), seg(peak, [200, y1], { dash: true, tone: "secondary" }), text(200, 268, q.w), text(x0 - 10, (y0 + y1) / 2 + 5, q.h, "end"), text(209, y1 - Math.min(q.t * s * 0.36, 40) + 4, q.t, "start")]);
  }),
  "U5.S5 shaded": fig((q) => {
    const s = Math.min(290 / q.L, 190 / q.W), [w, h] = [q.L * s, q.W * s], c = Math.max(q.s * s, 26), [x0, y0] = [200 - w / 2, 30], [cx, cy] = [x0 + w * 0.55, y0 + (h - c) / 2];
    return draw(400, 270, `A rectangle ${q.L} inches long and ${q.W} inches wide with a square hole. Each side of the square is ${q.s} inches.`, [{ k: "poly", pts: [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]] }, { k: "poly", hole: true, pts: [[cx, cy], [cx + c, cy], [cx + c, cy + c], [cx, cy + c]] }, text(200, y0 + h + 24, q.L), text(x0 - 10, y0 + h / 2 + 5, q.W, "end"), text(cx - 8, cy + c / 2 + 5, q.s, "end")]);
  }),
  "U6.S1 surface": fig((q) => {
    const s = Math.min(230 / (q.l + 0.45 * q.w), 170 / (q.h + 0.3 * q.w)), [w, h] = [Math.max(q.l * s, 60), Math.max(q.h * s, 44)], [ox, oy] = [Math.max(0.45 * q.w * s, 40), Math.max(0.3 * q.w * s, 27)];
    const [x0, y0] = [200 - (w + ox) / 2, 236 - h], f = (x: number, y: number): Pt => [x0 + x, y0 + y];
    return draw(400, 276, `Rectangular box with length ${q.l}, width ${q.w} and height ${q.h}.`, [{ k: "poly", pts: [f(0, 0), f(w, 0), f(w, h), f(0, h)] }, { k: "poly", pts: [f(0, 0), f(ox, -oy), f(w + ox, -oy), f(w, 0)] }, { k: "poly", pts: [f(w, 0), f(w + ox, -oy), f(w + ox, h - oy), f(w, h)] }, seg(f(0, h), f(ox, h - oy), { dash: true, tone: "axis" }), seg(f(ox, h - oy), f(ox, -oy), { dash: true, tone: "axis" }), seg(f(ox, h - oy), f(w + ox, h - oy), { dash: true, tone: "axis" }), text(x0 + w / 2, 260, q.l), text(x0 - 10, y0 + h / 2 + 5, q.h, "end"), text(x0 + w + ox / 2 + 10, y0 + h - oy / 2 + 14, q.w, "start")]);
  }),
  "U6.S2 cosines": fig((q) => {
    // C at the lower left, side a from C to B along the bottom, side b from C to A.
    const B0: Pt = [q.a, 0], A0: Pt = [q.b * Math.cos(rad(q.C)), q.b * Math.sin(rad(q.C))], lo = Math.min(0, A0[0]), hi = Math.max(B0[0], A0[0]), s = Math.min(280 / (hi - lo), 180 / A0[1]), at = ([x, y]: Pt): Pt => [200 + (x - (lo + hi) / 2) * s, 230 - y * s];
    const [A, B, C] = [at(A0), at(B0), at([0, 0])];
    if (Math.min(q.a, q.b) * s < 75) return null; // too thin for its labels
    return draw(400, 276, `Triangle ABC. The side from C to B is ${q.a}, the side from C to A is ${q.b}, and angle C is ${q.C} degrees.`, [{ k: "poly", pts: [A, B, C] }, ...names([A, B, C], "ABC"), side(C, B, A, q.a, 9), side(C, A, B, q.b, 9), corner(C, A, B, `${q.C}°`)]);
  }),
  "U6.S2 sines": fig((q) => {
    const [A, B, C] = byAngles(q.A, q.B);
    return draw(400, 280, `Triangle ABC. Angle A is ${q.A} degrees, angle B is ${q.B} degrees, and side BC, opposite angle A, is ${q.a}.`, [{ k: "poly", pts: [A, B, C] }, ...names([A, B, C], "ABC"), corner(A, B, C, `${q.A}°`), corner(B, A, C, `${q.B}°`), side(B, C, A, q.a, 9)]);
  }),
  "U4.S1 table": (q) => ({ stem: `The table shows some values of the functions $f$ and $g$. What is the value of $g(f(${q.k}))$?`, visual: table(["$x$", "$f(x)$", "$g(x)$"], q.f.map((v: number, i: number) => [i + 1, v, q.g[i]])) }),
  "U4.S2 table": (q) => ({ stem: `The function $f$ has an inverse. The table shows all of the values of $f$. What is the value of $f^{-1}(${q.f[q.x0 - 1]})$?`, visual: table(["$x$", "$f(x)$"], q.f.map((v: number, i: number) => [i + 1, v])) })
};

/** Adds the figure for this seed. A list of function values always becomes a table; a drawing appears on `BESIDE_SHARE` of its type. */
export function withFigure(skillId: string, seed: number, surface: Surface, d: Draft): Draft {
  const make = BESIDE[`${skillId} ${d.variant}`];
  if (surface === "drill" || !make || d.visual) return d;
  if (skillId !== "U4.S1" && skillId !== "U4.S2" && createRng(deriveSeed("act-beside", skillId, seed)).next() >= BESIDE_SHARE) return d;
  const made = make(d.params);
  if (!made) return d;
  const { visual, stem } = made;
  return { ...d, visual, ...(stem ? { stem } : {}) };
}
