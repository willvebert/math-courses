/** Unit 5 generators: angles and polygons, similarity, right triangles, circles, area, coordinate geometry. */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, money, numDraft, readItem, textDraft } from "./build.ts";
import { TRIPLES, exact, frac, lin, nonzero, piText, sgn } from "./util.ts";

const pt = (x: number, y: number): string => `(${x}, ${y})`;
const ne = (v: number | null, key: number): number | null => (v === null || v === key ? null : v);

/* ---------- U5.S1 · angles, parallel lines, triangles, polygons ---------- */

const trans = (q: any) => ({
  A: q.a * q.x + q.b,
  other: q.c * q.x + q.d
});
const s1T = {
  xVal: (q: any) => q.x,
  wrongRel: (q: any) => {
    const x2 = q.equal ? exact(180 - q.b - q.d, q.a + q.c) : exact(q.d - q.b, q.a - q.c);
    return x2 === null || x2 === q.x ? null : ne(q.a * x2 + q.b, q.a * q.x + q.b);
  },
  supp: (q: any) => ne(180 - (q.a * q.x + q.b), q.a * q.x + q.b),
  comp: (q: any) => { const v = 90 - (q.a * q.x + q.b); return v > 0 ? v : null; }
};
const s1Iso = { total: (q: any) => 180 - q.t, halfApex: (q: any) => q.t / 2, comp: (q: any) => 90 - q.t, given: (q: any) => q.t, asBase: (q: any) => 180 - 2 * q.t };
const s1Ext = { interior: (q: any) => 180 - q.p - q.q, full: (q: any) => 360 - q.p - q.q, suppP: (q: any) => 180 - q.p, suppQ: (q: any) => 180 - q.q };
const s1Reg = { total: (q: any) => (q.n - 2) * 180, ext: (q: any) => 360 / q.n, offA: (q: any) => exact((q.n - 1) * 180, q.n), tri: () => 180, ninety: () => 90, offB: (q: any) => exact((q.n - 3) * 180, q.n) };
const s1Sides = { ext: (q: any) => 180 - q.th, nm1: (q: any) => q.n - 1, nm2: (q: any) => q.n - 2, np2: (q: any) => q.n + 2, big: (q: any) => (q.n - 2) * 2 };
const REG = [5, 6, 8, 9, 10, 12, 15, 18, 20];

export const u5s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ equal: rng.int(0, 1) === 1, x: rng.int(8, 30), a: rng.int(2, 5), c: rng.int(2, 5), b: nonzero(-20, 30, rng), d: 0 }), (q0) => {
        const A = q0.a * q0.x + q0.b;
        if (A < 40 || A > 140) return null;
        const q = { ...q0, d: (q0.equal ? A : 180 - A) - q0.c * q0.x };
        if (q.equal && q.a === q.c) return null;
        if (!q.equal && q.a + q.c === 0) return null;
        const key = A;
        return numDraft({
          variant: "transversal", level: 5, steps: 3, closer: "what", key, params: q, errs: s1T,
          specs: [
            { why: "xVal", tag: "answered_intermediate_value", trace: "Found $x$ and stopped before finding the angle.", recipe: "stop-early" },
            { why: "wrongRel", tag: "figure_assumed_to_scale", trace: `Treated the angles as ${q.equal ? "supplementary" : "equal"} instead.`, recipe: "rule-almost-right" },
            { why: "supp", tag: "wrong_target_quantity", trace: "Reported the supplement of the angle.", recipe: "wrong-side" },
            { why: "comp", tag: "wrong_target_quantity", trace: "Reported the complement of the angle.", recipe: "wrong-operation" }
          ],
          stem: `Lines $\\ell$ and $m$ are parallel and are cut by a transversal. Two of the angles formed are ${q.equal ? "alternate interior angles" : "same-side interior angles"} and measure $(${lin(q.a, q.b)})^\\circ$ and $(${lin(q.c, q.d)})^\\circ$. What is the measure, in degrees, of the angle measuring $(${lin(q.a, q.b)})^\\circ$?`,
          solution: [
            { latex: q.equal ? `${lin(q.a, q.b)} = ${lin(q.c, q.d)}` : `(${lin(q.a, q.b)}) + (${lin(q.c, q.d)}) = 180`, annotation: q.equal ? "Alternate interior angles are equal." : "Same-side interior angles add to 180°." },
            { latex: `x = ${q.x}`, annotation: "Solve for $x$." },
            { latex: `${lin(q.a, q.b)} = ${A}`, annotation: "Substitute to find the angle asked for." }
          ],
          hints: ["Decide first whether the two angles are equal or add to 180°."]
        });
      }, { equal: true, x: 12, a: 3, c: 2, b: 10, d: 0 });
    }
    if (which === 1) {
      return attempt(() => ({ t: rng.int(10, 50) * 2 }), (q) => {
        const key = (180 - q.t) / 2;
        return numDraft({
          variant: "isosceles", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Iso,
          specs: [
            { why: "total", tag: "polygon_angle_formula_slip", trace: "Subtracted the apex angle from 180° and did not split it between two equal angles.", recipe: "stop-early" },
            { why: "halfApex", tag: "polygon_angle_formula_slip", trace: "Halved the apex angle.", recipe: "wrong-operation" },
            { why: "comp", tag: "polygon_angle_formula_slip", trace: "Subtracted the apex angle from 90°.", recipe: "wrong-base" },
            { why: "given", tag: "wrong_target_quantity", trace: "Reported the given angle.", recipe: "read-input" },
            { why: "asBase", tag: "polygon_angle_formula_slip", trace: "Treated the given angle as one of the two equal base angles.", recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, side $AB$ has the same length as side $AC$, and the measure of angle $A$ is $${q.t}^\\circ$. What is the measure, in degrees, of angle $B$?`,
          solution: [
            { latex: `180 - ${q.t} = ${180 - q.t}`, annotation: "The three angles add to 180°." },
            { latex: `${180 - q.t} \\div 2 = ${key}`, annotation: "Angles $B$ and $C$ are equal, so split what is left in two." }
          ],
          hints: ["Equal sides are opposite equal angles."]
        });
      }, { t: 40 });
    }
    if (which === 2) {
      return attempt(() => ({ p: rng.int(25, 80), q: rng.int(25, 80) }), (q) => {
        if (q.p + q.q >= 160 || q.p === q.q) return null;
        const key = q.p + q.q;
        return numDraft({
          variant: "exterior", level: 2, steps: 2, closer: "what", key, params: q, errs: s1Ext,
          specs: [
            { why: "interior", tag: "polygon_angle_formula_slip", trace: "Found the third interior angle instead of the exterior angle.", recipe: "stop-early" },
            { why: "full", tag: "polygon_angle_formula_slip", trace: "Subtracted the two angles from 360° instead of using the exterior-angle rule.", recipe: "wrong-base" },
            { why: "suppP", tag: "polygon_angle_formula_slip", trace: "Subtracted only one angle from 180°.", recipe: "missing-term" },
            { why: "suppQ", tag: "polygon_angle_formula_slip", trace: "Subtracted only the other angle from 180°.", recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, angle $A$ measures $${q.p}^\\circ$ and angle $B$ measures $${q.q}^\\circ$. Side $BC$ is extended past $C$ to a point $D$. What is the measure, in degrees, of angle $ACD$?`,
          solution: [{ latex: `${q.p} + ${q.q} = ${key}`, annotation: "An exterior angle equals the sum of the two remote interior angles." }],
          hints: ["Angle $ACD$ is outside the triangle, next to angle $C$."]
        });
      }, { p: 50, q: 60 });
    }
    if (which === 3) {
      return attempt(() => ({ n: rng.pick(REG) }), (q) => {
        const key = ((q.n - 2) * 180) / q.n;
        return numDraft({
          variant: "regular", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Reg,
          specs: [
            { why: "total", tag: "polygon_angle_formula_slip", trace: "Reported the sum of all the interior angles.", recipe: "stop-early" },
            { why: "ext", tag: "polygon_angle_formula_slip", trace: "Found the exterior angle instead of the interior angle.", recipe: "wrong-side" },
            { why: "offA", tag: "polygon_angle_formula_slip", trace: "Used $n - 1$ in place of $n - 2$ in the angle-sum formula.", recipe: "off-by-one" },
            { why: "tri", tag: "polygon_angle_formula_slip", trace: "Used the triangle's angle sum.", recipe: "overgeneralize" },
            { why: "ninety", tag: "figure_assumed_to_scale", trace: "Assumed every interior angle is a right angle.", recipe: "read-input" },
            { why: "offB", tag: "polygon_angle_formula_slip", trace: "Used $n - 3$ in place of $n - 2$ in the angle-sum formula.", recipe: "sign-slip" }
          ],
          stem: `What is the measure, in degrees, of each interior angle of a regular polygon with ${q.n} sides?`,
          solution: [
            { latex: `(${q.n} - 2)(180) = ${(q.n - 2) * 180}`, annotation: "The interior angles of an $n$-gon add to $(n - 2)(180)$ degrees." },
            { latex: `${(q.n - 2) * 180} \\div ${q.n} = ${key}`, annotation: "A regular polygon's angles are all equal." }
          ],
          hints: ["Split the polygon into triangles from one vertex."]
        });
      }, { n: 8 });
    }
    return attempt(() => ({ n: rng.pick(REG), th: 0 }), (q0) => {
      const th = ((q0.n - 2) * 180) / q0.n;
      const q = { n: q0.n, th };
      return numDraft({
        variant: "sides", level: 4, steps: 3, closer: "howmany", key: q.n, params: q, errs: s1Sides,
        specs: [
          { why: "ext", tag: "polygon_angle_formula_slip", trace: "Reported the exterior angle.", recipe: "stop-early" },
          { why: "nm2", tag: "polygon_angle_formula_slip", trace: "Reported the number of triangles, $n - 2$.", recipe: "off-by-one" },
          { why: "nm1", tag: "polygon_angle_formula_slip", trace: "Reported one fewer than the number of vertices.", recipe: "scale-unit" },
          { why: "np2", tag: "polygon_angle_formula_slip", trace: "Added 2 to the number of triangles in the wrong direction.", recipe: "sign-slip" },
          { why: "big", tag: "polygon_angle_formula_slip", trace: "Doubled the number of triangles.", recipe: "wrong-operation" }
        ],
        stem: `Each interior angle of a regular polygon measures $${th}^\\circ$. How many sides does the polygon have?`,
        solution: [
          { latex: `180 - ${th} = ${180 - th}`, annotation: "Find the exterior angle." },
          { latex: `360 \\div ${180 - th} = ${q.n}`, annotation: "The exterior angles of any polygon add to 360°." }
        ],
        hints: ["Each exterior angle is 180° minus the interior angle."]
      });
    }, { n: 10, th: 144 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "transversal") {
      const A = q.a * q.x + q.b, B = q.c * q.x + q.d;
      return key === A && (q.equal ? A === B : A + B === 180) && tracesMatch(p, s1T);
    }
    if (variant === "isosceles") return key * 2 + q.t === 180 && tracesMatch(p, s1Iso);
    if (variant === "exterior") return key === q.p + q.q && 180 - (180 - q.p - q.q) === key && tracesMatch(p, s1Ext);
    if (variant === "regular") return key * q.n === (q.n - 2) * 180 && tracesMatch(p, s1Reg);
    return 180 - q.th !== 0 && 360 / (180 - q.th) === key && key === q.n && tracesMatch(p, s1Sides);
  }
};

/* ---------- U5.S2 · similarity, congruence, scale factors ---------- */

const RATIOS: ReadonlyArray<readonly [number, number]> = [[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [1, 2], [1, 3], [2, 1], [3, 1]];
const s2Prop = {
  add: (q: any) => q.bc + (q.de - q.ab),
  inv: (q: any) => exact(q.bc * q.ab, q.de),
  sum: (q: any) => q.bc + q.de,
  de: (q: any) => q.de,
  prod: (q: any) => q.bc * q.de
};
const s2Ind = {
  add: (q: any) => q.h + (q.S - q.s),
  inv: (q: any) => exact(q.s * q.S, q.h),
  diff: (q: any) => q.S - q.s,
  prod: (q: any) => q.h * q.S,
  shadow: (q: any) => q.S
};
const s2Area = {
  bothAreas: (q: any) => q.m * q.p ** 2 + q.m * q.q ** 2,
  linear: (q: any) => q.m * q.p * q.q,
  cubed: (q: any) => exact(q.m * q.q ** 3, q.p),
  unscaled: (q: any) => q.m * q.p ** 2 * q.q ** 2,
  smaller: (q: any) => q.m * q.p ** 2 + (q.q - q.p) ** 2
};
const s2Vol = {
  bothVols: (q: any) => q.m * q.p ** 3 + q.m * q.q ** 3,
  linear: (q: any) => q.m * q.p ** 2 * q.q,
  squared: (q: any) => q.m * q.p * q.q ** 2,
  unscaled: (q: any) => q.m * q.p ** 3 * q.q ** 3,
  area: (q: any) => q.m * q.q ** 2
};
const s2Mid = {
  x: (q: any) => q.x,
  third: (q: any) => q.a * q.x + q.b,
  half: (q: any) => exact(q.a * q.x + q.b, 4),
  both: (q: any) => q.c * q.x + q.d + q.a * q.x + q.b,
  eq: (q: any) => exact(q.a * q.x + q.b - q.d, q.c - 0 || 1)
};

const s2MidErrs = { x: s2Mid.x, third: s2Mid.third, half: s2Mid.half, flip: (w: any) => exact(w.a * w.x + w.b, 3), both: s2Mid.both };

export const u5s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ r: rng.pick(RATIOS), m: rng.int(2, 5), n: rng.int(2, 7) }), (z) => {
        const [p, qq] = z.r;
        if (p === qq) return null;
        const q = { ab: qq * z.m, bc: qq * z.n, de: p * z.m, ef: p * z.n };
        if (q.ab === q.bc || q.de === q.ab) return null;
        return numDraft({
          variant: "proportion", level: 3, steps: 2, closer: "what", key: q.ef, params: q, errs: s2Prop,
          specs: [
            { why: "add", tag: "scale_factor_not_powered", trace: "Added the difference of the known sides instead of using a ratio.", recipe: "wrong-operation" },
            { why: "inv", tag: "scale_factor_not_powered", trace: "Set up the proportion upside down.", recipe: "inverted" },
            { why: "sum", tag: "scale_factor_not_powered", trace: "Added the two sides from different triangles.", recipe: "wrong-base" },
            { why: "de", tag: "wrong_target_quantity", trace: "Reported the corresponding side given in the question.", recipe: "read-input" },
            { why: "prod", tag: "scale_factor_not_powered", trace: "Multiplied two sides and stopped.", recipe: "stop-early" }
          ],
          stem: `Triangle $ABC$ is similar to triangle $DEF$, with $AB$ corresponding to $DE$ and $BC$ corresponding to $EF$. The length of $AB$ is ${q.ab}, the length of $BC$ is ${q.bc}, and the length of $DE$ is ${q.de}. What is the length of $EF$?`,
          solution: [
            { latex: `\\frac{EF}{BC} = \\frac{DE}{AB} = \\frac{${q.de}}{${q.ab}}`, annotation: "Corresponding sides of similar triangles are in the same ratio." },
            { latex: `EF = ${q.bc} \\cdot \\frac{${q.de}}{${q.ab}} = ${q.ef}`, annotation: "Solve for $EF$." }
          ],
          hints: ["Match corresponding sides, then set the ratios equal."]
        });
      }, { r: [3, 2], m: 2, n: 3 });
    }
    if (which === 1) {
      return attempt(() => ({ h: rng.int(4, 6), s: rng.int(2, 5), k: rng.int(3, 12) }), (z) => {
        if (z.h === z.s) return null;
        const q = { h: z.h * z.s, s: z.s, S: z.s * z.k, k: z.k };
        const key = q.h * q.k / 1;
        const hh = q.h;
        void hh;
        const qq = { h: z.h, s: z.s, S: z.s * z.k };
        const answer = z.h * z.k;
        return numDraft({
          variant: "indirect", level: 3, steps: 2, closer: "howmany", modeling: true, key: answer, params: qq, errs: s2Ind,
          specs: [
            { why: "add", tag: "scale_factor_not_powered", trace: "Added the difference in shadow lengths to the person's height.", recipe: "wrong-operation" },
            { why: "inv", tag: "scale_factor_not_powered", trace: "Set up the proportion upside down.", recipe: "inverted" },
            { why: "diff", tag: "answered_intermediate_value", trace: "Subtracted the shadow lengths and stopped.", recipe: "stop-early" },
            { why: "prod", tag: "scale_factor_not_powered", trace: "Multiplied the height by the tree's shadow length.", recipe: "wrong-base" },
            { why: "shadow", tag: "wrong_target_quantity", trace: "Reported the tree's shadow length.", recipe: "read-input" }
          ],
          stem: `At the same time of day, a ${qq.h}-foot-tall person casts a shadow ${qq.s} feet long, and a tree casts a shadow ${qq.S} feet long. How many feet tall is the tree?`,
          solution: [
            { latex: `\\frac{h}{${qq.S}} = \\frac{${qq.h}}{${qq.s}}`, annotation: "The sun makes similar right triangles, so heights and shadows are proportional." },
            { latex: `h = ${qq.S} \\cdot \\frac{${qq.h}}{${qq.s}} = ${answer}`, annotation: "Solve for $h$." }
          ],
          hints: ["Height to shadow is the same ratio for both objects."]
        });
        void key;
      }, { h: 5, s: 3, k: 4 });
    }
    if (which === 2) {
      return attempt(() => ({ r: rng.pick(RATIOS.filter(([a, b]) => a < b)), m: rng.int(1, 4) }), (z) => {
        const [p, qq] = z.r;
        const q = { p, q: qq, m: z.m };
        const key = q.m * q.q ** 2;
        return numDraft({
          variant: "area", level: 4, steps: 2, closer: "what", key, params: q, errs: s2Area,
          specs: [
            { why: "linear", tag: "scale_factor_not_powered", trace: "Multiplied the area by the ratio of the sides without squaring it." },
            { why: "cubed", tag: "scale_factor_not_powered", trace: "Cubed the ratio of the sides.", recipe: "wrong-base" },
            { why: "unscaled", tag: "scale_factor_not_powered", trace: "Multiplied the area by the square of the larger side only.", recipe: "wrong-operation" },
            { why: "smaller", tag: "answered_intermediate_value", trace: "Added the square of the difference in sides to the area.", recipe: "stop-early" },
            { why: "bothAreas", tag: "wrong_target_quantity", trace: "Added the areas of the two triangles.", recipe: "read-input" }
          ],
          stem: `Two similar triangles have corresponding sides in the ratio $${q.p} : ${q.q}$. The area of the smaller triangle is ${q.m * q.p ** 2} square inches. What is the area, in square inches, of the larger triangle?`,
          solution: [
            { latex: `\\text{area ratio} = \\left(\\frac{${q.q}}{${q.p}}\\right)^2 = \\frac{${q.q ** 2}}{${q.p ** 2}}`, annotation: "Areas scale with the square of the side ratio." },
            { latex: `${q.m * q.p ** 2} \\cdot \\frac{${q.q ** 2}}{${q.p ** 2}} = ${key}`, annotation: "Multiply the smaller area by the area ratio." }
          ],
          hints: ["Lengths scale by $k$, areas by $k^2$."]
        });
      }, { r: [2, 3], m: 2 });
    }
    if (which === 3) {
      return attempt(() => ({ r: rng.pick(RATIOS.filter(([a, b]) => a < b)), m: rng.int(1, 4) }), (z) => {
        const [p, qq] = z.r;
        const q = { p, q: qq, m: z.m };
        const key = q.m * q.q ** 3;
        return numDraft({
          variant: "volume", level: 4, steps: 2, closer: "what", key, params: q, errs: s2Vol,
          specs: [
            { why: "linear", tag: "scale_factor_not_powered", trace: "Multiplied the volume by the ratio of the edges without cubing it." },
            { why: "squared", tag: "scale_factor_not_powered", trace: "Squared the ratio of the edges, the rule for area.", recipe: "rule-almost-right" },
            { why: "unscaled", tag: "scale_factor_not_powered", trace: "Multiplied the volume by the cube of the larger edge only.", recipe: "wrong-operation" },
            { why: "area", tag: "scale_factor_not_powered", trace: "Reported the area ratio times the multiplier.", recipe: "stop-early" },
          { why: "bothVols", tag: "wrong_target_quantity", trace: "Added the volumes of the two solids.", recipe: "read-input" }
          ],
          stem: `Two similar solids have corresponding edges in the ratio $${q.p} : ${q.q}$. The volume of the smaller solid is ${q.m * q.p ** 3} cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?`,
          solution: [
            { latex: `\\left(\\frac{${q.q}}{${q.p}}\\right)^3 = \\frac{${q.q ** 3}}{${q.p ** 3}}`, annotation: "Volumes scale with the cube of the edge ratio." },
            { latex: `${q.m * q.p ** 3} \\cdot \\frac{${q.q ** 3}}{${q.p ** 3}} = ${key}`, annotation: "Multiply the smaller volume by the volume ratio." }
          ],
          hints: ["Lengths scale by $k$, areas by $k^2$, volumes by $k^3$."]
        });
      }, { r: [2, 3], m: 1 });
    }
    return attempt(() => ({ a: rng.int(3, 8), c: rng.int(1, 4), x: rng.int(2, 9), d: nonzero(-6, 8, rng) }), (z) => {
      const mid = z.c * z.x + z.d;
      const q = { ...z, b: 2 * mid - z.a * z.x };
      if (mid <= 0 || q.a * q.x + q.b <= 0 || q.a === 2 * q.c) return null;
      const key = mid;
      return numDraft({
        variant: "midsegment", level: 5, steps: 3, closer: "what", key, params: q, errs: s2MidErrs,
        specs: [
          { why: "x", tag: "answered_intermediate_value", trace: "Found $x$ and stopped.", recipe: "stop-early" },
          { why: "third", tag: "wrong_target_quantity", trace: "Reported the length of the third side.", recipe: "read-input" },
          { why: "half", tag: "scale_factor_not_powered", trace: "Divided the third side by 4 instead of 2.", recipe: "scale-unit" },
          { why: "flip", tag: "scale_factor_not_powered", trace: "Divided the third side by 3 instead of 2.", recipe: "wrong-operation" },
          { why: "both", tag: "wrong_target_quantity", trace: "Added the lengths of $DE$ and $BC$.", recipe: "wrong-base" }
        ],
        stem: `In triangle $ABC$, points $D$ and $E$ are the midpoints of sides $AB$ and $AC$. The length of $DE$ is $${lin(q.c, q.d)}$ and the length of $BC$ is $${lin(q.a, q.b)}$. What is the length of $DE$?`,
        solution: [
          { latex: `BC = 2(DE)`, annotation: "A midsegment is half as long as the side it is parallel to." },
          { latex: `${lin(q.a, q.b)} = 2(${lin(q.c, q.d)})`, annotation: `Solve to get $x = ${q.x}$.` },
          { latex: `DE = ${lin(q.c, q.d).replace("x", `(${q.x})`)} = ${key}`, annotation: "Substitute to find the length of $DE$." }
        ],
        hints: ["Write an equation with $BC = 2 \\cdot DE$."]
      });
    }, { a: 6, c: 2, x: 7, d: 9 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "proportion") return key * q.ab === q.bc * q.de && tracesMatch(p, s2Prop);
    if (variant === "indirect") return key * q.s === q.h * q.S && tracesMatch(p, s2Ind);
    if (variant === "area") return key * q.p ** 2 === q.m * q.p ** 2 * q.q ** 2 && tracesMatch(p, s2Area);
    if (variant === "volume") return key * q.p ** 3 === q.m * q.p ** 3 * q.q ** 3 && tracesMatch(p, s2Vol);
    return q.a * q.x + q.b === 2 * key && key === q.c * q.x + q.d && tracesMatch(p, s2MidErrs);
  }
};

/* ---------- U5.S3 · right triangles: Pythagorean, special triangles, SOHCAHTOA ---------- */

const s3Hyp = { shortLeg: (q: any) => q.a, legGap: (q: any) => q.b - q.a, sumLegs: (q: any) => q.a + q.b, sq: (q: any) => q.a * q.a + q.b * q.b, longLeg: (q: any) => q.b, area: (q: any) => (q.a * q.b) / 2 };
const s3Leg = { hyp: (q: any) => q.c, diff: (q: any) => q.c - q.a, sqDiff: (q: any) => q.c * q.c - q.a * q.a, sum: (q: any) => q.c + q.a, given: (q: any) => q.a };
const s3Ratio: Record<string, (q: any) => Rational | null> = {
  cosA: (q) => Rational.of(q.b, q.c),
  tanA: (q) => Rational.of(q.a, q.b),
  recip: (q) => (q.fn === "sin" ? Rational.of(q.c, q.a) : q.fn === "cos" ? Rational.of(q.c, q.b) : Rational.of(q.b, q.a)),
  otherAngle: (q) => (q.fn === "sin" ? Rational.of(q.b, q.c) : q.fn === "cos" ? Rational.of(q.a, q.c) : Rational.of(q.b, q.a)),
  sinA: (q) => Rational.of(q.a, q.c),
  tanB: (q) => Rational.of(q.b, q.a)
};
const rKey = (q: any): Rational => (q.fn === "sin" ? Rational.of(q.a, q.c) : q.fn === "cos" ? Rational.of(q.b, q.c) : Rational.of(q.a, q.b));
const s3Ratio2 = (q: any): Record<string, (q: any) => Rational | null> => ({
  sameFnOtherSide: q.fn === "sin" ? s3Ratio.cosA! : q.fn === "cos" ? s3Ratio.sinA! : s3Ratio.cosA!,
  tanFn: q.fn === "tan" ? (z: any) => Rational.of(z.a, z.c) : s3Ratio.tanA!,
  recip: s3Ratio.recip!,
  otherAngle: s3Ratio.otherAngle!
});
const sp: Record<string, (q: any) => string> = {
  two: (q) => `${2 * q.s}`,
  r2: (q) => `${q.s}\\sqrt{2}`,
  half: (q) => `\\frac{${q.s}\\sqrt{3}}{2}`,
  three: (q) => `${3 * q.s}`,
  r3: (q) => `${q.s}\\sqrt{3}`,
  halfR2: (q) => `\\frac{${q.s}\\sqrt{2}}{2}`,
  sq: (q) => `${q.s * q.s}`,
  same: (q) => `${q.s}`
};
const trigExpr = (kind: string, n: number, ang: number): string => (kind === "tan" ? `${n}\\tan ${ang}^\\circ` : kind === "sin" ? `${n}\\sin ${ang}^\\circ` : `${n}\\cos ${ang}^\\circ`);
const s3Set = {
  sinOf: (q: any) => trigExpr("sin", q.n, q.ang),
  cosOf: (q: any) => trigExpr("cos", q.n, q.ang),
  tanOf: (q: any) => trigExpr("tan", q.n, q.ang),
  divTan: (q: any) => `\\frac{${q.n}}{\\tan ${q.ang}^\\circ}`,
  divSin: (q: any) => `\\frac{${q.n}}{\\sin ${q.ang}^\\circ}`,
  divCos: (q: any) => `\\frac{${q.n}}{\\cos ${q.ang}^\\circ}`
};
const SET_KEY: Record<string, string> = { tan: "tanOf", sin: "sinOf", cos: "cosOf" };

export const u5s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ t: rng.int(0, TRIPLES.length - 1), m: rng.int(1, 3) }), (z) => {
        const T = TRIPLES[z.t]!;
        const q = { a: T[0] * z.m, b: T[1] * z.m, c: T[2] * z.m };
        if (q.c > 100) return null;
        return numDraft({
          variant: "hyp", level: 2, steps: 2, fade: true, closer: "what", key: q.c, params: q, errs: s3Hyp,
          specs: [
            { why: "sumLegs", tag: "sohcahtoa_wrong_side", trace: "Added the two legs.", recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "Found $a^2 + b^2$ and did not take the square root.", recipe: "stop-early" },
            { why: "longLeg", tag: "sohcahtoa_wrong_side", trace: "Reported the longer leg.", recipe: "wrong-side" },
            { why: "shortLeg", tag: "wrong_target_quantity", trace: "Reported the shorter leg.", recipe: "read-input" },
            { why: "legGap", tag: "sohcahtoa_wrong_side", trace: "Subtracted the two legs.", recipe: "sign-slip" },
            { why: "area", tag: "wrong_target_quantity", trace: "Found the area of the triangle.", recipe: "read-input" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AC = ${q.a}$ and $BC = ${q.b}$. What is the length of $AB$?`,
          solution: [
            { latex: `AB^2 = ${q.a}^2 + ${q.b}^2 = ${q.a * q.a + q.b * q.b}`, annotation: "Use the Pythagorean theorem." },
            { latex: `AB = ${q.c}`, annotation: "Take the square root." }
          ],
          hints: ["The hypotenuse is opposite the right angle."]
        });
      }, { t: 0, m: 2 });
    }
    if (which === 1) {
      return attempt(() => ({ t: rng.int(0, TRIPLES.length - 1), m: rng.int(1, 3), swap: rng.int(0, 1) === 1 }), (z) => {
        const T = TRIPLES[z.t]!;
        const a = (z.swap ? T[1] : T[0]) * z.m, b = (z.swap ? T[0] : T[1]) * z.m, c = T[2] * z.m;
        if (c > 100) return null;
        const q = { a, b, c };
        return numDraft({
          variant: "leg", level: 3, steps: 2, fade: true, closer: "what", key: b, params: q, errs: s3Leg,
          specs: [
            { why: "diff", tag: "sohcahtoa_wrong_side", trace: "Subtracted the known leg from the hypotenuse.", recipe: "wrong-operation" },
            { why: "sqDiff", tag: "answered_intermediate_value", trace: "Found $c^2 - a^2$ and did not take the square root.", recipe: "stop-early" },
            { why: "sum", tag: "sohcahtoa_wrong_side", trace: "Added the hypotenuse and the leg.", recipe: "sign-slip" },
            { why: "given", tag: "wrong_target_quantity", trace: "Reported the leg given in the question.", recipe: "read-input" },
            { why: "hyp", tag: "sohcahtoa_wrong_side", trace: "Reported the hypotenuse.", recipe: "wrong-side" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AB = ${c}$ and $AC = ${a}$. What is the length of $BC$?`,
          solution: [
            { latex: `BC^2 = ${c}^2 - ${a}^2 = ${c * c - a * a}`, annotation: "The hypotenuse is $AB$, so subtract the square of the known leg." },
            { latex: `BC = ${b}`, annotation: "Take the square root." }
          ],
          hints: ["Decide which side is the hypotenuse first."]
        });
      }, { t: 1, m: 1, swap: false });
    }
    if (which === 2) {
      return attempt(() => ({ s: rng.int(2, 11), kind: rng.int(0, 1) }), (q) => {
        const key = q.kind === 0 ? sp.r3!(q) : sp.r2!(q);
        const errs: Record<string, (z: any) => string> = q.kind === 0 ? { two: sp.two!, r2: sp.r2!, half: sp.half!, three: sp.three! } : { two: sp.two!, r3: sp.r3!, halfR2: sp.halfR2!, sq: sp.sq! };
        return textDraft({
          variant: "special", level: 2, steps: 1, fade: true, closer: "which", kind: "latex", keyText: key, params: q, errs,
          specs: q.kind === 0 ? [
            { why: "two", tag: "special_triangle_ratio_swap", trace: "Gave the hypotenuse instead of the longer leg.", recipe: "wrong-side" },
            { why: "r2", tag: "special_triangle_ratio_swap", trace: "Used the 45°-45°-90° ratio.", recipe: "rule-almost-right" },
            { why: "half", tag: "special_triangle_ratio_swap", trace: "Halved the longer leg.", recipe: "wrong-operation" },
            { why: "three", tag: "special_triangle_ratio_swap", trace: "Tripled the shorter leg.", recipe: "overgeneralize" }
          ] : [
            { why: "two", tag: "special_triangle_ratio_swap", trace: "Doubled the leg.", recipe: "wrong-operation" },
            { why: "r3", tag: "special_triangle_ratio_swap", trace: "Used the 30°-60°-90° ratio.", recipe: "rule-almost-right" },
            { why: "halfR2", tag: "special_triangle_ratio_swap", trace: "Divided the hypotenuse formula by 2.", recipe: "wrong-side" },
            { why: "sq", tag: "special_triangle_ratio_swap", trace: "Squared the leg.", recipe: "not-powered" }
          ],
          stem: q.kind === 0 ? `In a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle, the shorter leg has length ${q.s}. Which of the following is the length of the longer leg?` : `In a $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle, each leg has length ${q.s}. Which of the following is the length of the hypotenuse?`,
          solution: [{ latex: q.kind === 0 ? `\\text{shorter leg} : \\text{longer leg} : \\text{hypotenuse} = 1 : \\sqrt{3} : 2` : `\\text{leg} : \\text{leg} : \\text{hypotenuse} = 1 : 1 : \\sqrt{2}`, annotation: "Use the side ratios of the special triangle." }, { latex: key, annotation: "Multiply the matching ratio by the given length." }],
          hints: ["Write the side ratio first, then scale it."]
        });
      }, { s: 5, kind: 0 });
    }
    if (which === 3) {
      return attempt(() => ({ t: rng.int(0, 5), m: rng.int(1, 2), fn: rng.pick(["sin", "cos", "tan"]) }), (z) => {
        const T = TRIPLES[z.t]!;
        const q = { a: T[0] * z.m, b: T[1] * z.m, c: T[2] * z.m, fn: z.fn };
        const key = rKey(q);
        const errs = s3Ratio2(q);
        return numDraft({
          variant: "ratio", level: 3, steps: 2, fade: true, closer: "value", key, params: q, errs,
          specs: [
            { why: "sameFnOtherSide", tag: "sohcahtoa_wrong_side", trace: "Mixed up which leg is opposite and which is adjacent.", recipe: "wrong-side" },
            { why: "tanFn", tag: "sohcahtoa_wrong_side", trace: "Used the wrong trigonometric ratio for the sides.", recipe: "rule-almost-right" },
            { why: "recip", tag: "sohcahtoa_wrong_side", trace: "Inverted the ratio.", recipe: "inverted" },
            { why: "otherAngle", tag: "sohcahtoa_wrong_side", trace: "Found the ratio for the other acute angle.", recipe: "wrong-base" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AB = ${q.c}$, $BC = ${q.a}$ and $AC = ${q.b}$. What is the value of $\\${q.fn} A$?`,
          solution: [
            { annotation: `For angle $A$, the opposite side is $BC = ${q.a}$, the adjacent side is $AC = ${q.b}$, and the hypotenuse is $AB = ${q.c}$.` },
            { latex: `\\${q.fn} A = ${q.fn === "sin" ? `\\frac{\\text{opposite}}{\\text{hypotenuse}} = \\frac{${q.a}}{${q.c}}` : q.fn === "cos" ? `\\frac{\\text{adjacent}}{\\text{hypotenuse}} = \\frac{${q.b}}{${q.c}}` : `\\frac{\\text{opposite}}{\\text{adjacent}} = \\frac{${q.a}}{${q.b}}`} = ${tex(key)}`, annotation: "Use SOH-CAH-TOA, then simplify." }
          ],
          hints: ["Label opposite, adjacent and hypotenuse from angle $A$."]
        });
      }, { t: 0, m: 1, fn: "sin" });
    }
    return attempt(() => ({ kind: rng.pick(["tan", "sin", "cos"]), n: rng.int(5, 40), ang: rng.pick([20, 25, 30, 35, 40, 50, 55, 65]) }), (q) => {
      const keyName = SET_KEY[q.kind]!;
      const key = (s3Set as any)[keyName](q) as string;
      const names = Object.keys(s3Set).filter((k) => k !== keyName);
      const errs = Object.fromEntries(names.map((k) => [k, (s3Set as any)[k]]));
      const specs = names.map((k) => ({
        why: k, tag: "sohcahtoa_wrong_side",
        trace: k.startsWith("div") ? `Divided by the ${k.slice(3).toLowerCase()} instead of multiplying by the right ratio.` : `Used ${k.slice(0, 3)} where the sides call for ${q.kind}.`,
        recipe: (k.startsWith("div") ? "inverted" : k === "sinOf" ? "wrong-side" : k === "cosOf" ? "wrong-base" : "rule-almost-right") as any
      }));
      const given = q.kind === "tan" ? "the horizontal distance from the base" : "the length of the ladder (the hypotenuse)";
      const ask = q.kind === "cos" ? "the horizontal distance from the base of the wall" : "the height of the top of the ladder above the ground";
      return textDraft({
        variant: "setup", level: 3, steps: 1, fade: true, closer: "which", kind: "latex", keyText: key, params: q, errs, specs,
        stem: q.kind === "tan"
          ? `From a point on level ground ${q.n} feet from the base of a building, the angle of elevation to the top of the building is $${q.ang}^\\circ$. Which of the following expressions gives the height, in feet, of the building?`
          : q.kind === "sin"
            ? `A ladder ${q.n} feet long leans against a wall and makes an angle of $${q.ang}^\\circ$ with the ground. Which of the following expressions gives the height, in feet, of the top of the ladder above the ground?`
            : `A ladder ${q.n} feet long leans against a wall and makes an angle of $${q.ang}^\\circ$ with the ground. Which of the following expressions gives the distance, in feet, from the base of the ladder to the wall?`,
        solution: [
          { annotation: `Label the sides from the $${q.ang}^\\circ$ angle: you know ${q.kind === "tan" ? "the adjacent side" : "the hypotenuse"} and want the ${q.kind === "cos" ? "adjacent" : "opposite"} side.` },
          { latex: key, annotation: `That pair of sides uses ${q.kind === "tan" ? "tangent" : q.kind === "sin" ? "sine" : "cosine"}.` }
        ],
        hints: ["Name the known side and the wanted side, then choose the ratio that connects them."]
      });
      void given; void ask;
    }, { kind: "tan", n: 20, ang: 35 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "hyp") return key * key === q.a * q.a + q.b * q.b && tracesMatch(p, s3Hyp);
    if (variant === "leg") return key * key === q.c * q.c - q.a * q.a && tracesMatch(p, s3Leg);
    if (variant === "special") return keyText === (q.kind === 0 ? sp.r3!(q) : sp.r2!(q)) && tracesMatch(p, q.kind === 0 ? { two: sp.two!, r2: sp.r2!, half: sp.half!, three: sp.three! } : { two: sp.two!, r3: sp.r3!, halfR2: sp.halfR2!, sq: sp.sq! });
    if (variant === "ratio") return q.a * q.a + q.b * q.b === q.c * q.c && keyText === tex(rKey(q)) && tracesMatch(p, s3Ratio2(q));
    const kn = SET_KEY[q.kind]!;
    return keyText === (s3Set as any)[kn](q) && tracesMatch(p, Object.fromEntries(Object.keys(s3Set).filter((k) => k !== kn).map((k) => [k, (s3Set as any)[k]])));
  }
};

/* ---------- U5.S4 · circles: inscribed shapes, arcs, sectors, inscribed angles, tangents ---------- */

const s4Insc = {
  diamAsR: (q: any) => piText(4 * q.r * q.r),
  circ: (q: any) => piText(2 * q.r),
  square: (q: any) => `${4 * q.r * q.r}`,
  shaded: (q: any) => `${4 * q.r * q.r} - ${piText(q.r * q.r)}`
};
const s4Arc = {
  area: (q: any) => { const v = exact(q.th * q.r * q.r, 360); return v === null ? null : piText(v); },
  noTwo: (q: any) => { const v = exact(q.th * q.r, 360); return v === null ? null : piText(v); },
  diam: (q: any) => piText((q.th * q.r) / 90),
  full: (q: any) => piText(2 * q.r)
};
const s4Sec = {
  arc: (q: any) => { const v = exact(q.th * q.r, 180); return v === null ? null : piText(v); },
  full: (q: any) => piText(q.r * q.r),
  diam: (q: any) => piText((q.th * q.r * q.r) / 90),
  half: (q: any) => { const v = exact(q.th * q.r * q.r, 720); return v === null ? null : piText(v); }
};
const inscKey = (q: any): number => (q.kind === 0 ? q.g / 2 : q.kind === 1 ? q.g * 2 : 90 - q.g);
const s4Ang = {
  same: (q: any) => ne(q.g, inscKey(q)),
  opposite: (q: any) => ne(q.kind === 0 ? 2 * q.g : q.kind === 1 ? q.g / 2 : 90 + q.g, inscKey(q)),
  supp: (q: any) => ne(180 - inscKey(q), inscKey(q)),
  comp: (q: any) => { const v = 90 - q.g; return v > 0 ? ne(v, inscKey(q)) : null; }
};
const s4Tan = {
  sum: (q: any) => (q.find === "hyp" ? q.r + q.a : null),
  sq: (q: any) => (q.find === "hyp" ? q.r * q.r + q.a * q.a : q.c * q.c - q.r * q.r),
  given: (q: any) => q.a,
  diff: (q: any) => (q.find === "leg" ? q.c - q.r : null),
  radius: (q: any) => q.r
};

export const u5s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ r: rng.int(2, 9) }), (q) => textDraft({
        variant: "inscribed", level: 3, steps: 2, closer: "what", kind: "latex", keyText: piText(q.r * q.r), params: q, errs: s4Insc,
        specs: [
          { why: "diamAsR", tag: "diameter_used_as_radius", trace: "Used the side of the square as the radius." },
          { why: "circ", tag: "diameter_used_as_radius", trace: "Found the circumference instead of the area.", recipe: "wrong-operation" },
          { why: "square", tag: "wrong_target_quantity", trace: "Reported the area of the square.", recipe: "read-input" },
          { why: "shaded", tag: "wrong_target_quantity", trace: "Reported the area between the square and the circle.", recipe: "stop-early" }
        ],
        stem: `A circle is inscribed in a square with side length ${2 * q.r}. What is the area of the circle?`,
        solution: [
          { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "The side of the square is the diameter of the circle." },
          { latex: `\\pi r^2 = ${piText(q.r * q.r)}`, annotation: "Use the radius in the area formula." }
        ],
        hints: ["The circle touches all four sides, so the side equals the diameter."]
      }), { r: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(3, 12), th: rng.pick([40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270]) }), (q) => {
        const k = exact(q.th * q.r, 180);
        if (k === null) return null;
        return textDraft({
          variant: "arc", level: 4, steps: 2, closer: "what", kind: "latex", keyText: piText(k), params: q, errs: s4Arc,
          specs: [
            { why: "area", tag: "diameter_used_as_radius", trace: "Found the area of the sector instead of the arc length.", recipe: "wrong-operation" },
            { why: "noTwo", tag: "inscribed_vs_central_angle", trace: "Used $\\pi r$ instead of $2\\pi r$ for the circumference.", recipe: "missing-term" },
            { why: "diam", tag: "diameter_used_as_radius", trace: "Used the diameter as the radius." },
            { why: "full", tag: "wrong_target_quantity", trace: "Reported the whole circle's circumference.", recipe: "stop-early" }
          ],
          stem: `In a circle with radius ${q.r}, a central angle of $${q.th}^\\circ$ intercepts an arc. What is the length of the arc?`,
          solution: [
            { latex: `C = 2\\pi(${q.r}) = ${piText(2 * q.r)}`, annotation: "Find the whole circumference." },
            { latex: `\\frac{${q.th}}{360} \\cdot ${piText(2 * q.r)} = ${piText(k)}`, annotation: "The arc is the same fraction of the circle as the angle is of 360°." }
          ],
          hints: ["Arc length is a fraction of the circumference."]
        });
      }, { r: 6, th: 60 });
    }
    if (which === 2) {
      return attempt(() => ({ r: rng.int(3, 12), th: rng.pick([40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270]) }), (q) => {
        const k = exact(q.th * q.r * q.r, 360);
        if (k === null) return null;
        return textDraft({
          variant: "sector", level: 4, steps: 2, closer: "what", kind: "latex", keyText: piText(k), params: q, errs: s4Sec,
          specs: [
            { why: "arc", tag: "diameter_used_as_radius", trace: "Found the arc length instead of the sector's area.", recipe: "wrong-operation" },
            { why: "full", tag: "wrong_target_quantity", trace: "Reported the area of the whole circle.", recipe: "stop-early" },
            { why: "diam", tag: "diameter_used_as_radius", trace: "Used the diameter as the radius." },
            { why: "half", tag: "inscribed_vs_central_angle", trace: "Used half of the central angle.", recipe: "rule-almost-right" }
          ],
          stem: `In a circle with radius ${q.r}, a sector is formed by a central angle of $${q.th}^\\circ$. What is the area of the sector?`,
          solution: [
            { latex: `\\pi r^2 = ${piText(q.r * q.r)}`, annotation: "Find the area of the whole circle." },
            { latex: `\\frac{${q.th}}{360} \\cdot ${piText(q.r * q.r)} = ${piText(k)}`, annotation: "The sector is the same fraction of the circle as the angle is of 360°." }
          ],
          hints: ["Sector area is a fraction of the circle's area."]
        });
      }, { r: 6, th: 60 });
    }
    if (which === 3) {
      return attempt(() => ({ kind: rng.int(0, 2), g: 0 }), (z) => {
        const g = z.kind === 0 ? rng.int(8, 17) * 10 : z.kind === 1 ? rng.int(2, 8) * 10 : rng.int(2, 8) * 10 + rng.pick([0, 5]);
        const q = { kind: z.kind, g };
        const key = inscKey(q);
        return numDraft({
          variant: "angle", level: 2, steps: 2, closer: "what", key, params: q, errs: s4Ang,
          specs: [
            { why: "same", tag: "inscribed_vs_central_angle", trace: "Treated the inscribed angle and its arc as having the same measure.", recipe: "rule-almost-right" },
            { why: "opposite", tag: "inscribed_vs_central_angle", trace: "Doubled when the angle should be halved, or halved when it should be doubled.", recipe: "inverted" },
            { why: "supp", tag: "inscribed_vs_central_angle", trace: "Reported the supplement of the answer.", recipe: "sign-slip" },
            { why: "comp", tag: "wrong_target_quantity", trace: "Subtracted the given angle from 90°.", recipe: "wrong-operation" }
          ],
          stem: q.kind === 0
            ? `In a circle, an inscribed angle intercepts an arc that measures $${g}^\\circ$. What is the measure, in degrees, of the inscribed angle?`
            : q.kind === 1
              ? `In a circle, an inscribed angle measures $${g}^\\circ$. What is the measure, in degrees, of the arc it intercepts?`
              : `In a circle, $AB$ is a diameter and $C$ is another point on the circle. Angle $CAB$ measures $${g}^\\circ$. What is the measure, in degrees, of angle $CBA$?`,
          solution: [{ annotation: q.kind === 0 ? "An inscribed angle is half of its intercepted arc." : q.kind === 1 ? "The intercepted arc is twice the inscribed angle." : "An angle that sits on a diameter is a right angle, so the other two angles add to 90°." }, { latex: `${key}`, annotation: "Apply the rule." }],
          hints: ["Compare an inscribed angle with the central angle on the same arc."]
        });
      }, { kind: 0, g: 100 });
    }
    return attempt(() => ({ t: rng.int(0, 5), m: rng.int(1, 3), find: rng.pick(["hyp", "leg"]) }), (z) => {
      const T = TRIPLES[z.t]!;
      const sw = rng.int(0, 1) === 1;
      const r = (sw ? T[1] : T[0]) * z.m, a = (sw ? T[0] : T[1]) * z.m, c = T[2] * z.m;
      if (c > 100) return null;
      const q = { r, a, c, find: z.find };
      const key = q.find === "hyp" ? c : a;
      return numDraft({
        variant: "tangent", level: 4, steps: 2, closer: "what", key, params: q, errs: s4Tan,
        specs: [
          { why: "sum", tag: "diameter_used_as_radius", trace: "Added the radius and the tangent segment.", recipe: "wrong-operation" },
          { why: "sq", tag: "answered_intermediate_value", trace: "Found the sum or difference of squares and did not take the square root.", recipe: "stop-early" },
          { why: "given", tag: "wrong_target_quantity", trace: "Reported the segment given in the question.", recipe: "read-input" },
          { why: "diff", tag: "diameter_used_as_radius", trace: "Subtracted the radius from the hypotenuse.", recipe: "sign-slip" },
          { why: "radius", tag: "wrong_target_quantity", trace: "Reported the radius.", recipe: "wrong-side" }
        ],
        stem: q.find === "hyp"
          ? `Line $\\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\\ell$. The radius $OP$ is ${r} and $PQ = ${a}$. What is the length of $OQ$?`
          : `Line $\\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\\ell$. The radius $OP$ is ${r} and $OQ = ${c}$. What is the length of $PQ$?`,
        solution: [
          { annotation: "A tangent line is perpendicular to the radius at the point of tangency, so $OPQ$ is a right triangle with the right angle at $P$." },
          { latex: q.find === "hyp" ? `OQ^2 = ${r}^2 + ${a}^2 = ${r * r + a * a}, \\quad OQ = ${c}` : `PQ^2 = ${c}^2 - ${r}^2 = ${c * c - r * r}, \\quad PQ = ${a}`, annotation: "Use the Pythagorean theorem." }
        ],
        hints: ["The radius to the point of tangency is perpendicular to the tangent line."]
      });
    }, { t: 0, m: 1, find: "hyp" });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "inscribed") return keyText === piText(q.r * q.r) && tracesMatch(p, s4Insc);
    if (variant === "arc") return keyText === piText((q.th * q.r) / 180) && tracesMatch(p, s4Arc);
    if (variant === "sector") return keyText === piText((q.th * q.r * q.r) / 360) && tracesMatch(p, s4Sec);
    if (variant === "angle") return key === inscKey(q) && tracesMatch(p, s4Ang);
    return q.r * q.r + q.a * q.a === q.c * q.c && key === (q.find === "hyp" ? q.c : q.a) && tracesMatch(p, s4Tan);
  }
};

/* ---------- U5.S5 · area, perimeter, composite shapes, practical measurement (word scaffold + faded steps) ---------- */

const s5Shade = { twice: (q: any) => q.L * q.W - 2 * q.s * q.s, add: (q: any) => q.L * q.W + q.s * q.s, whole: (q: any) => q.L * q.W, hole: (q: any) => q.s * q.s, linear: (q: any) => q.L * q.W - q.s, perim: (q: any) => 2 * (q.L + q.W) - 4 * q.s };
const s5Path = {
  noCorners: (q: any) => 2 * q.w * (q.a + q.b),
  oneSide: (q: any) => (q.a + q.w) * (q.b + q.w) - q.a * q.b,
  whole: (q: any) => (q.a + 2 * q.w) * (q.b + 2 * q.w),
  perim: (q: any) => 2 * q.w * (q.a + q.b) + 4 * q.w * q.w + 2 * q.w,
  double: (q: any) => 2 * ((q.a + 2 * q.w) * (q.b + 2 * q.w) - q.a * q.b)
};
const s5Cost = {
  noConv: (q: any) => q.L * q.W * q.c,
  linConv: (q: any) => exact(q.L * q.W * q.c, 3),
  perim: (q: any) => exact(2 * (q.L + q.W) * q.c, 3),
  area: (q: any) => (q.L * q.W) / 9,
  wrongPrice: (q: any) => (q.L * q.W) / 9 + q.c
};
const s5House = { shared: (q: any) => q.w * q.h + (q.w * q.t) / 2 + q.w, noHalf: (q: any) => q.w * q.h + q.w * q.t, rectOnly: (q: any) => q.w * q.h, triOnly: (q: any) => (q.w * q.t) / 2, doubleTri: (q: any) => q.w * q.h + q.w * q.t / 2 + (q.w * q.t) / 2, sum: (q: any) => q.w + q.h + q.t };

export const u5s5: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ L: rng.int(8, 20), W: rng.int(5, 14), s: rng.int(2, 5) }), (q) => {
        if (q.L <= q.W + 1) return null;
        const key = q.L * q.W - q.s * q.s;
        return numDraft({
          variant: "shaded", level: 3, steps: 2, closer: "what", key, params: q, errs: s5Shade,
          specs: [
            { why: "add", tag: "composite_area_double_count", trace: "Added the area of the cutout to the rectangle's area." },
            { why: "whole", tag: "answered_intermediate_value", trace: "Reported the area of the whole rectangle.", recipe: "stop-early" },
            { why: "hole", tag: "wrong_target_quantity", trace: "Reported the area of the cutout.", recipe: "read-input" },
            { why: "linear", tag: "composite_area_double_count", trace: "Subtracted the side of the square instead of its area.", recipe: "not-powered" },
            { why: "twice", tag: "composite_area_double_count", trace: "Subtracted the cutout twice.", recipe: "off-by-one" },
            { why: "perim", tag: "wrong_target_quantity", trace: "Found the perimeter of the shaded region.", recipe: "wrong-operation" }
          ],
          stem: `A rectangular sheet of metal is ${q.L} inches long and ${q.W} inches wide. A square with side length ${q.s} inches is cut out of the sheet. What is the area, in square inches, of the remaining metal?`,
          solution: [
            { latex: `${q.L} \\cdot ${q.W} = ${q.L * q.W}`, annotation: "Find the area of the whole sheet." },
            { latex: `${q.L * q.W} - ${q.s}^2 = ${key}`, annotation: "Subtract the area of the square cutout." }
          ],
          hints: ["Shaded region = whole shape minus the cutout."]
        });
      }, { L: 12, W: 8, s: 3 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(6, 16), b: rng.int(4, 12), w: rng.int(1, 4) }), (q) => {
        const key = (q.a + 2 * q.w) * (q.b + 2 * q.w) - q.a * q.b;
        return numDraft({
          variant: "path", level: 5, steps: 3, closer: "what", modeling: true, key, params: q, errs: s5Path, fade: true,
          specs: [
            { why: "noCorners", tag: "composite_area_double_count", trace: "Added four strips and left out the four corner squares.", recipe: "missing-term" },
            { why: "oneSide", tag: "composite_area_double_count", trace: "Added the width of the path to only one side of each dimension.", recipe: "wrong-side" },
            { why: "whole", tag: "answered_intermediate_value", trace: "Reported the area of the garden and path together.", recipe: "stop-early" },
            { why: "perim", tag: "wrong_target_quantity", trace: "Counted a boundary length instead of an area.", recipe: "wrong-operation" },
            { why: "double", tag: "composite_area_double_count", trace: "Counted the path twice.", recipe: "scale-unit" }
          ],
          stem: `A rectangular garden is ${q.a} feet long and ${q.b} feet wide. A walking path ${q.w} ${q.w === 1 ? "foot" : "feet"} wide surrounds the garden on all sides. What is the area, in square feet, of the path?`,
          solution: [
            { latex: `(${q.a} + ${2 * q.w})(${q.b} + ${2 * q.w}) = ${(q.a + 2 * q.w) * (q.b + 2 * q.w)}`, annotation: "The garden and path together add the width on both ends of each side." },
            { latex: `${(q.a + 2 * q.w) * (q.b + 2 * q.w)} - ${q.a * q.b} = ${key}`, annotation: "Subtract the garden's area." }
          ],
          hints: ["Find the area of the outer rectangle, then subtract the inner one."],
          scaffold: {
            target: "the area of the path", units: "square feet",
            clues: [{ text: `${q.a} feet long and ${q.b} feet wide`, role: "garden size", math: `${q.a} \\times ${q.b}` }, { text: `${q.w} feet wide path on all sides`, role: "path width", math: String(q.w) }],
            variable: { good: "$A$ = area of the path only", bad: "$A$ = area of the garden and path" },
            anchor: { prompt: "How long is the outer rectangle, including the path?", answer: String(q.a + 2 * q.w) },
            translation: [{ english: "outer length", math: `${q.a} + 2(${q.w})` }, { english: "outer width", math: `${q.b} + 2(${q.w})` }, { english: "path only", math: "outer - garden" }],
            model: { canonical: `(${q.a}+2*${q.w})*(${q.b}+2*${q.w})-${q.a}*${q.b}`, latex: `(${q.a + 2 * q.w})(${q.b + 2 * q.w}) - ${q.a * q.b}` }, sanity: { q: "Should the path be smaller than the garden?", a: "usually, for a narrow path" }
          }
        });
      }, { a: 10, b: 6, w: 2 });
    }
    if (which === 2) {
      return attempt(() => ({ L: rng.int(2, 8) * 3, W: rng.int(2, 6) * 3, c: rng.int(3, 18) }), (q) => {
        const key = (q.L * q.W * q.c) / 9;
        if (key > 2000 || q.L === q.W) return null;
        return numDraft({
          variant: "cost", level: 5, steps: 3, closer: "howmany", modeling: true, key, params: q, errs: s5Cost, fade: true,
          specs: [
            { why: "noConv", tag: "unit_mismatch_in_setup", trace: "Priced the area in square feet as though it were square yards.", recipe: "scale-unit" },
            { why: "linConv", tag: "unit_mismatch_in_setup", trace: "Divided by 3 instead of 9 when converting square feet to square yards.", recipe: "not-powered" },
            { why: "perim", tag: "wrong_target_quantity", trace: "Used the perimeter instead of the area.", recipe: "wrong-operation" },
            { why: "area", tag: "answered_intermediate_value", trace: "Found the area in square yards and forgot the price.", recipe: "stop-early" },
            { why: "wrongPrice", tag: "unit_mismatch_in_setup", trace: "Added the price per square yard to the area.", recipe: "sign-slip" }
          ],
          stem: `A rectangular room is ${q.L} feet long and ${q.W} feet wide. Carpet for the room costs ${money(q.c)} per square yard. How many dollars will it cost to carpet the entire floor of the room?`,
          solution: [
            { latex: `${q.L} \\cdot ${q.W} = ${q.L * q.W} \\text{ square feet}`, annotation: "Find the floor area." },
            { latex: `${q.L * q.W} \\div 9 = ${(q.L * q.W) / 9} \\text{ square yards}`, annotation: "One square yard is 3 feet by 3 feet, which is 9 square feet." },
            { latex: `${(q.L * q.W) / 9} \\cdot ${q.c} = ${key}`, annotation: "Multiply by the price per square yard." }
          ],
          hints: ["Match the units of the area to the units of the price."],
          scaffold: {
            target: "the cost of the carpet", units: "dollars",
            clues: [{ text: `${q.L} feet by ${q.W} feet`, role: "floor size", math: `${q.L} \\times ${q.W}` }, { text: `${money(q.c)} per square yard`, role: "price", math: String(q.c) }],
            variable: { good: "$C$ = total cost in dollars", bad: "$C$ = area in square feet" },
            anchor: { prompt: "How many square feet are in one square yard?", answer: "9" },
            translation: [{ english: "area in square feet", math: `${q.L}\\cdot${q.W}` }, { english: "convert to square yards", math: "\\div 9" }, { english: "times the price", math: `\\cdot ${q.c}` }],
            model: { canonical: `${q.L}*${q.W}/9*${q.c}`, latex: `\\frac{${q.L}\\cdot${q.W}}{9}\\cdot ${q.c}` }, unitTrap: "Feet and yards do not match: convert square feet to square yards first.",
            sanity: { q: "Is the cost less than the area in square feet times the price?", a: "yes, since a square yard is 9 square feet" }
          }
        });
      }, { L: 12, W: 9, c: 8 });
    }
    return attempt(() => ({ w: rng.int(3, 8) * 2, h: rng.int(3, 9), t: rng.int(2, 7) }), (q) => {
      const key = q.w * q.h + (q.w * q.t) / 2;
      return numDraft({
        variant: "house", level: 4, steps: 3, closer: "what", key, params: q, errs: s5House,
        specs: [
          { why: "noHalf", tag: "composite_area_double_count", trace: "Left out the one-half in the triangle's area." },
          { why: "rectOnly", tag: "composite_area_double_count", trace: "Found only the rectangle's area.", recipe: "stop-early" },
          { why: "triOnly", tag: "wrong_target_quantity", trace: "Found only the triangle's area.", recipe: "read-input" },
          { why: "doubleTri", tag: "composite_area_double_count", trace: "Counted the triangle twice.", recipe: "wrong-operation" },
          { why: "sum", tag: "wrong_target_quantity", trace: "Added the three lengths.", recipe: "wrong-base" },
          { why: "shared", tag: "composite_area_double_count", trace: "Added the shared side as an extra amount.", recipe: "scale-unit" }
        ],
        stem: `A figure is made of a rectangle that is ${q.w} units wide and ${q.h} units tall, with a triangle on top. The base of the triangle is the top side of the rectangle, and the triangle's height is ${q.t} units. What is the area, in square units, of the figure?`,
        solution: [
          { latex: `${q.w} \\cdot ${q.h} = ${q.w * q.h}`, annotation: "Rectangle." },
          { latex: `\\frac{1}{2}(${q.w})(${q.t}) = ${(q.w * q.t) / 2}`, annotation: "Triangle." },
          { latex: `${q.w * q.h} + ${(q.w * q.t) / 2} = ${key}`, annotation: "Add the two areas." }
        ],
        hints: ["Split the figure into shapes whose areas you know."]
      });
    }, { w: 8, h: 5, t: 3 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "shaded") return key === q.L * q.W - q.s * q.s && tracesMatch(p, s5Shade);
    if (variant === "path") return key === 2 * q.w * (q.a + q.b) + 4 * q.w * q.w && tracesMatch(p, s5Path);
    if (variant === "cost") return key * 9 === q.L * q.W * q.c && tracesMatch(p, s5Cost);
    return key === q.w * q.h + (q.w * q.t) / 2 && tracesMatch(p, s5House);
  }
};

/* ---------- U5.S6 · coordinate geometry: midpoint, sections, distance, grid area, circles, dilation ---------- */

const s6Mid = { sum: (q: any) => q.mx + q.x1, diff: (q: any) => q.mx - q.x1, half: (q: any) => exact(q.mx + q.x1, 2), rev: (q: any) => 2 * q.x1 - q.mx };
const secOff = (q: any): number => (q.p * (q.x2 - q.x1)) / q.q;
const s6Sec = {
  fromEnd: (q: any) => q.x2 - secOff(q),
  mid: (q: any) => exact(q.x1 + q.x2, 2),
  unscaled: (q: any) => (q.p === 1 ? null : q.x1 + (q.x2 - q.x1) / q.q),
  fracCoord: (q: any) => exact(q.p * q.x2, q.q),
  diffOnly: (q: any) => secOff(q)
};
const s6Dist = {
  shorter: (q: any) => Math.min(Math.abs(q.dx), Math.abs(q.dy)),
  legGap: (q: any) => Math.abs(Math.abs(q.dx) - Math.abs(q.dy)) || null,
  sum: (q: any) => Math.abs(q.dx) + Math.abs(q.dy),
  sq: (q: any) => q.dx * q.dx + q.dy * q.dy,
  signSum: (q: any) => { const v = (q.x1 + q.x2) ** 2 + (q.y1 + q.y2) ** 2; const r = Math.round(Math.sqrt(v)); return r * r === v && v > 0 ? r : null; },
  longer: (q: any) => Math.max(Math.abs(q.dx), Math.abs(q.dy))
};
const s6Grid = { noHalf: (q: any) => q.b * q.h, sum: (q: any) => q.b + q.h, sumHalf: (q: any) => exact(q.b + q.h, 2), coord: (q: any) => exact(q.b * Math.abs(q.y0 + q.h), 2) };
const s6Cen = { bothFlip: (q: any) => -(q.h + q.k), signH: (q: any) => -q.h + q.k, signK: (q: any) => q.h - q.k, rSq: (q: any) => q.r * q.r, radius: (q: any) => q.r };
const s6Rad = { fourR: (q: any) => 4 * q.r, radius: (q: any) => q.r, rSq: (q: any) => q.r * q.r, twoR2: (q: any) => 2 * q.r * q.r, half: (q: any) => exact(q.r * q.r, 2) };
const s6Dil = { origin: (q: any) => q.k * q.a, scaleThenCenter: (q: any) => q.c + q.k * q.a, noAdd: (q: any) => q.k * (q.a - q.c), addK: (q: any) => q.a + q.k };
const signed = (v: number): string => (v < 0 ? `-${Math.abs(v)}` : String(v));
const sq2 = (h: number, v: string): string => `(${v} ${h < 0 ? "+" : "-"} ${Math.abs(h)})^2`;

export const u5s6: SkillGen = {
  make(rng) {
    const which = rng.int(0, 6);
    if (which === 0) {
      return attempt(() => ({ x1: nonzero(-9, 9, rng), y1: nonzero(-9, 9, rng), mx: nonzero(-8, 8, rng), my: nonzero(-8, 8, rng) }), (q) => {
        const key = 2 * q.mx - q.x1;
        return numDraft({
          variant: "midpoint", level: 3, steps: 2, fade: true, closer: "what", key, params: q, errs: s6Mid,
          specs: [
            { why: "sum", tag: "distance_formula_sign", trace: "Added the endpoint and the midpoint." },
            { why: "diff", tag: "answered_intermediate_value", trace: "Found the distance from the endpoint to the midpoint and stopped.", recipe: "stop-early" },
            { why: "half", tag: "distance_formula_sign", trace: "Averaged the endpoint and the midpoint.", recipe: "wrong-operation" },
            { why: "rev", tag: "section_fraction_wrong_end", trace: "Reflected the midpoint over the wrong point.", recipe: "wrong-side" }
          ],
          stem: `In the $xy$-plane, point $M(${q.mx}, ${q.my})$ is the midpoint of $\\overline{AB}$, and $A$ has coordinates $${pt(q.x1, q.y1)}$. What is the $x$-coordinate of $B$?`,
          solution: [
            { latex: `\\frac{${q.x1} + x_B}{2} = ${q.mx}`, annotation: "The midpoint's $x$-coordinate is the average of the endpoints'." },
            { latex: `x_B = 2(${q.mx}) - (${q.x1}) = ${key}`, annotation: "Solve for $x_B$." }
          ],
          hints: ["The midpoint is the average of the endpoints."]
        });
      }, { x1: 2, y1: 3, mx: 5, my: 1 });
    }
    if (which === 1) {
      return attempt(() => ({ pq: rng.pick([[1, 4], [3, 4], [1, 3], [2, 3], [1, 5], [2, 5], [3, 5]]), x1: nonzero(-8, 8, rng), k: nonzero(-4, 4, rng) }), (z) => {
        const [p, qq] = z.pq as [number, number];
        const q = { p, q: qq, x1: z.x1, x2: z.x1 + qq * z.k, y1: 0, y2: 0 };
        const key = q.x1 + (p * (q.x2 - q.x1)) / qq;
        return numDraft({
          variant: "section", level: 4, steps: 3, fade: true, closer: "what", key, params: q, errs: s6Sec,
          specs: [
            { why: "fromEnd", tag: "section_fraction_wrong_end", trace: "Measured the fraction from point $B$ instead of from point $A$." },
            { why: "mid", tag: "section_fraction_wrong_end", trace: "Used the midpoint.", recipe: "overgeneralize" },
            { why: "unscaled", tag: "section_fraction_wrong_end", trace: "Moved one part of the denominator's equal pieces instead of the fraction given.", recipe: "scale-unit" },
            { why: "fracCoord", tag: "answered_intermediate_value", trace: "Took the fraction of the endpoint's coordinate instead of the distance between the endpoints.", recipe: "wrong-base" },
            { why: "diffOnly", tag: "answered_intermediate_value", trace: "Found the distance moved and forgot to add it to the starting coordinate.", recipe: "stop-early" }
          ],
          stem: `Points $A$ and $B$ have $x$-coordinates ${q.x1} and ${q.x2}, respectively, and lie on the same horizontal line. Point $P$ is on $\\overline{AB}$, $\\frac{${p}}{${qq}}$ of the way from $A$ to $B$. What is the $x$-coordinate of $P$?`,
          solution: [
            { latex: `${q.x2} - (${q.x1}) = ${q.x2 - q.x1}`, annotation: "Find the horizontal distance from $A$ to $B$." },
            { latex: `\\frac{${p}}{${qq}}(${q.x2 - q.x1}) = ${(p * (q.x2 - q.x1)) / qq}`, annotation: "Take the fraction of that distance." },
            { latex: `${q.x1} + ${(p * (q.x2 - q.x1)) / qq} = ${key}`, annotation: "Add it to $A$'s coordinate." }
          ],
          hints: ["Start at $A$ and move the given fraction of the way to $B$."]
        });
      }, { pq: [1, 4], x1: 2, k: 3 });
    }
    if (which === 2) {
      return attempt(() => ({ t: rng.int(0, 3), m: rng.int(1, 3), x1: rng.int(-6, 4), y1: rng.int(-6, 4), sx: rng.pick([-1, 1]), sy: rng.pick([-1, 1]), swap: rng.int(0, 1) === 1 }), (z) => {
        const T = TRIPLES[z.t]!;
        const dx = (z.swap ? T[1] : T[0]) * z.m * z.sx, dy = (z.swap ? T[0] : T[1]) * z.m * z.sy;
        const q = { x1: z.x1, y1: z.y1, x2: z.x1 + dx, y2: z.y1 + dy, dx, dy };
        const key = T[2] * z.m;
        if (key > 60) return null;
        return numDraft({
          variant: "distance", level: 3, steps: 2, fade: true, closer: "what", key, params: q, errs: s6Dist,
          specs: [
            { why: "sum", tag: "distance_formula_sign", trace: "Added the horizontal and vertical distances.", recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "Found the sum of the squares and did not take the square root.", recipe: "stop-early" },
            { why: "signSum", tag: "distance_formula_sign", trace: "Added the coordinates instead of subtracting them.", recipe: "sign-slip" },
            { why: "longer", tag: "wrong_target_quantity", trace: "Reported the longer of the two legs.", recipe: "wrong-side" },
            { why: "shorter", tag: "wrong_target_quantity", trace: "Reported the shorter of the two legs.", recipe: "read-input" },
            { why: "legGap", tag: "distance_formula_sign", trace: "Subtracted the two legs.", recipe: "sign-slip" }
          ],
          stem: `Point $A$ is at $${pt(q.x1, q.y1)}$ and point $B$ is at $${pt(q.x2, q.y2)}$ in the $xy$-plane. What is the distance between $A$ and $B$?`,
          solution: [
            { latex: `\\sqrt{(${q.x2} - (${q.x1}))^2 + (${q.y2} - (${q.y1}))^2} = \\sqrt{${dx * dx} + ${dy * dy}}`, annotation: "Use the distance formula." },
            { latex: `\\sqrt{${dx * dx + dy * dy}} = ${key}`, annotation: "Simplify." }
          ],
          hints: ["Subtract the coordinates, square the differences, add, then take the root."]
        });
      }, { t: 0, m: 1, x1: 1, y1: 2, sx: 1, sy: 1, swap: false });
    }
    if (which === 3) {
      return attempt(() => ({ b: rng.int(3, 10), h: rng.int(3, 9), y0: nonzero(-4, 4, rng), x0: rng.int(-5, 0), xc: rng.int(-4, 6) }), (q) => {
        if ((q.b * q.h) % 2 !== 0) return null;
        const key = (q.b * q.h) / 2;
        if (q.y0 + q.h === 0) return null;
        return numDraft({
          variant: "grid", level: 4, steps: 2, fade: true, closer: "what", key, params: q, errs: s6Grid,
          specs: [
            { why: "noHalf", tag: "distance_formula_sign", trace: "Left out the one-half in the triangle's area formula." },
            { why: "sum", tag: "wrong_target_quantity", trace: "Added the base and the height.", recipe: "wrong-operation" },
            { why: "sumHalf", tag: "wrong_target_quantity", trace: "Averaged the base and the height.", recipe: "wrong-base" },
            { why: "coord", tag: "distance_formula_sign", trace: "Used the $y$-coordinate of the top vertex as the height instead of its distance from the base.", recipe: "read-input" }
          ],
          stem: `In the $xy$-plane, a triangle has vertices at $${pt(q.x0, q.y0)}$, $${pt(q.x0 + q.b, q.y0)}$ and $${pt(q.xc, q.y0 + q.h)}$. What is the area, in square units, of the triangle?`,
          solution: [
            { latex: `\\text{base} = ${q.b}, \\quad \\text{height} = ${Math.abs(q.y0 + q.h)} - (${q.y0}) = ${q.h}`, annotation: "Two vertices share the same $y$-coordinate, so that side is horizontal and gives the base. The height is the vertical distance to the third vertex." },
            { latex: `\\frac{1}{2}(${q.b})(${q.h}) = ${key}`, annotation: "Use the triangle area formula." }
          ],
          hints: ["Find a horizontal or vertical side to use as the base."]
        });
      }, { b: 6, h: 4, y0: 1, x0: -2, xc: 2 });
    }
    if (which === 4) {
      return attempt(() => ({ h: nonzero(-8, 8, rng), k: nonzero(-8, 8, rng), r: rng.int(2, 9) }), (q) => {
        const key = q.h + q.k;
        return numDraft({
          variant: "center", level: 3, steps: 1, fade: true, closer: "what", key, params: q, errs: s6Cen,
          specs: [
            { why: "bothFlip", tag: "distance_formula_sign", trace: "Used the opposite of each number inside the parentheses for the wrong sign overall." },
            { why: "signH", tag: "distance_formula_sign", trace: "Took the $x$-coordinate as the number in the parentheses.", recipe: "wrong-side" },
            { why: "signK", tag: "distance_formula_sign", trace: "Took the $y$-coordinate as the number in the parentheses.", recipe: "rule-almost-right" },
            { why: "rSq", tag: "wrong_target_quantity", trace: "Reported the right side of the equation.", recipe: "read-input" },
            { why: "radius", tag: "wrong_target_quantity", trace: "Reported the radius.", recipe: "stop-early" }
          ],
          stem: `In the $xy$-plane, a circle has the equation $${sq2(q.h, "x")} + ${sq2(q.k, "y")} = ${q.r * q.r}$. What is the sum of the coordinates of the center of the circle?`,
          solution: [
            { latex: `(x - h)^2 + (y - k)^2 = r^2`, annotation: "Compare with the standard form; the center is $(h, k)$." },
            { latex: `h = ${q.h}, \\ k = ${q.k}, \\quad h + k = ${key}`, annotation: "The signs inside the parentheses are the opposite of the center's coordinates." }
          ],
          hints: ["$(x + 3)$ means $h = -3$."]
        });
      }, { h: -3, k: 5, r: 4 });
    }
    if (which === 5) {
      return attempt(() => ({ h: nonzero(-8, 8, rng), k: nonzero(-8, 8, rng), r: rng.int(2, 9) }), (q) => {
        const key = 2 * q.r;
        return numDraft({
          variant: "diameter", level: 3, steps: 2, fade: true, closer: "what", key, params: q, errs: s6Rad,
          specs: [
            { why: "radius", tag: "diameter_used_as_radius", trace: "Reported the radius instead of the diameter." },
            { why: "rSq", tag: "answered_intermediate_value", trace: "Reported the right side of the equation.", recipe: "stop-early" },
            { why: "twoR2", tag: "diameter_used_as_radius", trace: "Doubled the right side of the equation.", recipe: "wrong-operation" },
            { why: "half", tag: "diameter_used_as_radius", trace: "Halved the right side of the equation.", recipe: "wrong-base" },
            { why: "fourR", tag: "diameter_used_as_radius", trace: "Doubled the diameter.", recipe: "scale-unit" }
          ],
          stem: `In the $xy$-plane, a circle has the equation $${sq2(q.h, "x")} + ${sq2(q.k, "y")} = ${q.r * q.r}$. What is the diameter of the circle?`,
          solution: [
            { latex: `r^2 = ${q.r * q.r}, \\quad r = ${q.r}`, annotation: "The right side is the square of the radius." },
            { latex: `d = 2r = ${key}`, annotation: "The diameter is twice the radius." }
          ],
          hints: ["The right side of the equation is $r^2$, not $r$."]
        });
      }, { h: 1, k: 2, r: 4 });
    }
    return attempt(() => ({ c: nonzero(-6, 6, rng), d: nonzero(-6, 6, rng), a: nonzero(-8, 8, rng), b: nonzero(-8, 8, rng), k: rng.int(2, 4) }), (q) => {
      const key = q.c + q.k * (q.a - q.c);
      if (q.a === q.c) return null;
      return numDraft({
        variant: "dilation", level: 5, steps: 3, fade: true, closer: "what", key, params: q, errs: s6Dil,
        specs: [
          { why: "origin", tag: "section_fraction_wrong_end", trace: "Dilated from the origin instead of the given center.", recipe: "wrong-base" },
          { why: "scaleThenCenter", tag: "section_fraction_wrong_end", trace: "Scaled the point and then added the center.", recipe: "wrong-operation" },
          { why: "noAdd", tag: "answered_intermediate_value", trace: "Scaled the distance from the center and did not add the center back.", recipe: "stop-early" },
          { why: "addK", tag: "section_fraction_wrong_end", trace: "Added the scale factor instead of multiplying.", recipe: "sign-slip" }
        ],
        stem: `In the $xy$-plane, point $P$ has coordinates $${pt(q.a, q.b)}$. Point $P'$ is the image of $P$ after a dilation with center $${pt(q.c, q.d)}$ and scale factor ${q.k}. What is the $x$-coordinate of $P'$?`,
        solution: [
          { latex: `${q.a} - (${q.c}) = ${q.a - q.c}`, annotation: "Find the horizontal distance from the center to $P$." },
          { latex: `${q.k}(${q.a - q.c}) = ${q.k * (q.a - q.c)}`, annotation: "A dilation multiplies that distance by the scale factor." },
          { latex: `${q.c} + ${q.k * (q.a - q.c)} = ${key}`, annotation: "Measure from the center again." }
        ],
        hints: ["Distances from the center are multiplied by the scale factor."]
      });
    }, { c: 1, d: 2, a: 4, b: 5, k: 3 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "midpoint") return (q.x1 + key) / 2 === q.mx && tracesMatch(p, s6Mid);
    if (variant === "section") return key === q.x1 + (q.p * (q.x2 - q.x1)) / q.q && (q.x2 - q.x1) % q.q === 0 && tracesMatch(p, s6Sec);
    if (variant === "distance") return key * key === (q.x2 - q.x1) ** 2 + (q.y2 - q.y1) ** 2 && tracesMatch(p, s6Dist);
    if (variant === "grid") return key * 2 === q.b * q.h && tracesMatch(p, s6Grid);
    if (variant === "center") return key === q.h + q.k && tracesMatch(p, s6Cen);
    if (variant === "diameter") return key === 2 * q.r && tracesMatch(p, s6Rad);
    return key === q.c + q.k * (q.a - q.c) && tracesMatch(p, s6Dil);
  }
};
void lin; void frac; void sgn; void signed;
