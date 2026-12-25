/** Unit 5 generators: angles and polygons, similarity, right triangles, circles, area, coordinate geometry. */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, money, numDraft, readItem, textDraft } from "./build.ts";
import { TRIPLES, at, exact, frac, lin, nonzero, over, par, piText, powRatio, sgn, undo } from "./util.ts";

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
            { why: "xVal", tag: "answered_intermediate_value", trace: "This is the value of $x$. Put it into the expression for the angle.", recipe: "stop-early" },
            { why: "wrongRel", tag: "figure_assumed_to_scale", trace: `This treats the two angles as ${q.equal ? 'adding to 180°. Alternate interior angles are equal' : 'equal. Same-side interior angles add to 180°'}.`, recipe: "rule-almost-right" },
            { why: "supp", tag: "wrong_target_quantity", trace: "This is 180° minus the angle the question asks for.", recipe: "wrong-side" },
            { why: "comp", tag: "wrong_target_quantity", trace: "This is 90° minus the angle the question asks for. Nothing here adds to 90°.", recipe: "wrong-operation" }
          ],
          stem: `Lines $\\ell$ and $m$ are parallel and are cut by a transversal. Two of the angles formed are ${q.equal ? "alternate interior angles" : "same-side interior angles"} and measure $(${lin(q.a, q.b)})^\\circ$ and $(${lin(q.c, q.d)})^\\circ$. What is the measure, in degrees, of the angle measuring $(${lin(q.a, q.b)})^\\circ$?`,
          solution: [
              { latex: `${q.equal ? `${lin(q.a, q.b)} = ${lin(q.c, q.d)}` : `(${lin(q.a, q.b)}) + (${lin(q.c, q.d)}) = 180`}`, annotation: `${q.equal ? 'Alternate interior angles are equal.' : 'Same-side interior angles add to 180°.'}` },
              { latex: `${q.equal ? `${lin(q.a - q.c, 0)} = ${q.d - q.b}` : `${lin(q.a + q.c, 0)} = ${180 - q.b - q.d}`}`, annotation: `${q.equal ? 'Get the $x$ terms on one side and the numbers on the other.' : 'Combine like terms, and then get the $x$ term alone.'}` },
              { latex: `x = ${q.x}`, annotation: "Solve for $x$." },
              { latex: `${at([q.a, q.b], q.x)} = ${A}`, annotation: "Put that value into the expression for the angle." }
            ],
          hints: ["Decide first whether the two angles are equal or add to 180°.", `These angles are ${q.equal ? 'alternate interior angles' : 'same-side interior angles'}. Are $(${lin(q.a, q.b)})^\\circ$ and $(${lin(q.c, q.d)})^\\circ$ equal, or do they add to 180°?`]
        });
      }, { equal: true, x: 12, a: 3, c: 2, b: 10, d: 0 });
    }
    if (which === 1) {
      return attempt(() => ({ t: rng.int(10, 50) * 2 }), (q) => {
        const key = (180 - q.t) / 2;
        return numDraft({
          variant: "isosceles", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Iso,
          specs: [
            { why: "total", tag: "polygon_angle_formula_slip", trace: "This is the sum of angles $B$ and $C$. Divide by 2 to get one of them.", recipe: "stop-early" },
            { why: "halfApex", tag: "polygon_angle_formula_slip", trace: "This is half of angle $A$. The angles that are equal are $B$ and $C$.", recipe: "wrong-operation" },
            { why: "comp", tag: "polygon_angle_formula_slip", trace: `This subtracts ${q.t}° from 90°. The angles of a triangle add to 180°.`, recipe: "wrong-base" },
            { why: "given", tag: "wrong_target_quantity", trace: "This is angle $A$. The equal angles are $B$ and $C$.", recipe: "read-input" },
            { why: "asBase", tag: "polygon_angle_formula_slip", trace: `This makes ${q.t}° one of the two equal angles. Angle $A$ is the one between the equal sides.`, recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, side $AB$ has the same length as side $AC$, and the measure of angle $A$ is $${q.t}^\\circ$. What is the measure, in degrees, of angle $B$?`,
          solution: [
              { latex: `180 - ${q.t} = ${180 - q.t}`, annotation: "The three angles add to 180°. Subtract angle $A$." },
              { latex: `${180 - q.t} \\div 2 = ${key}`, annotation: "Angles $B$ and $C$ are opposite the equal sides, so they are equal. Split what is left in two." }
            ],
          hints: ["Equal sides are opposite equal angles.", `Angles $B$ and $C$ are equal. After you take away the ${q.t}°, how many degrees do they share?`]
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
            { why: "interior", tag: "polygon_angle_formula_slip", trace: "This is angle $C$ inside the triangle. Angle $ACD$ is outside, next to it.", recipe: "stop-early" },
            { why: "full", tag: "polygon_angle_formula_slip", trace: "This subtracts from 360°. A straight line and the angles of a triangle each make 180°.", recipe: "wrong-base" },
            { why: "suppP", tag: "polygon_angle_formula_slip", trace: `This is $180 - ${q.p}$, the angle next to angle $A$. Angle $ACD$ is next to angle $C$.`, recipe: "missing-term" },
            { why: "suppQ", tag: "polygon_angle_formula_slip", trace: `This is $180 - ${q.q}$, the angle next to angle $B$. Angle $ACD$ is next to angle $C$.`, recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, angle $A$ measures $${q.p}^\\circ$ and angle $B$ measures $${q.q}^\\circ$. Side $BC$ is extended past $C$ to a point $D$. What is the measure, in degrees, of angle $ACD$?`,
          solution: [
              { latex: `180 - ${q.p} - ${q.q} = ${180 - q.p - q.q}`, annotation: "Find angle $C$ inside the triangle." },
              { latex: `180 - ${180 - q.p - q.q} = ${key}`, annotation: "Angles $C$ and $ACD$ form a straight line, so they add to 180°." },
              { latex: `${q.p} + ${q.q} = ${key}`, annotation: "This matches the shortcut: the outside angle equals the sum of the two angles that are not next to it." }
            ],
          hints: ["Angle $ACD$ is outside the triangle, next to angle $C$.", `Angle $C$ inside the triangle is $180 - ${q.p} - ${q.q}$ degrees. How does it fit with angle $ACD$ on the straight line?`]
        });
      }, { p: 50, q: 60 });
    }
    if (which === 3) {
      return attempt(() => ({ n: rng.pick(REG) }), (q) => {
        const key = ((q.n - 2) * 180) / q.n;
        return numDraft({
          variant: "regular", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Reg,
          specs: [
            { why: "total", tag: "polygon_angle_formula_slip", trace: `This is the sum of all ${q.n} angles. Divide by ${q.n} to get one of them.`, recipe: "stop-early" },
            { why: "ext", tag: "polygon_angle_formula_slip", trace: `This is $360 \\div ${q.n}$, the angle outside the polygon. The question asks for the angle inside.`, recipe: "wrong-side" },
            { why: "offA", tag: "polygon_angle_formula_slip", trace: `This splits the polygon into ${q.n - 1} triangles. There are ${q.n - 2}.`, recipe: "off-by-one" },
            { why: "tri", tag: "polygon_angle_formula_slip", trace: "This is the sum of the angles of one triangle.", recipe: "overgeneralize" },
            { why: "ninety", tag: "figure_assumed_to_scale", trace: "This is the angle of a square. A regular polygon with more sides has larger angles.", recipe: "read-input" },
            { why: "offB", tag: "polygon_angle_formula_slip", trace: `This splits the polygon into ${q.n - 3} triangles. There are ${q.n - 2}.`, recipe: "sign-slip" }
          ],
          stem: `What is the measure, in degrees, of each interior angle of a regular polygon with ${q.n} sides?`,
          solution: [
              { latex: `(${q.n} - 2)(180) = ${(q.n - 2) * 180}`, annotation: "A polygon with $n$ sides splits into $n - 2$ triangles, each with 180°. Find the sum of the angles." },
              { latex: `${(q.n - 2) * 180} \\div ${q.n} = ${key}`, annotation: `All ${q.n} angles are equal, so divide.` }
            ],
          hints: ["Split the polygon into triangles from one vertex.", `From one corner, a polygon with ${q.n} sides splits into ${q.n - 2} triangles. What do all of its angles add to?`]
        });
      }, { n: 8 });
    }
    return attempt(() => ({ n: rng.pick(REG), th: 0 }), (q0) => {
      const th = ((q0.n - 2) * 180) / q0.n;
      const q = { n: q0.n, th };
      return numDraft({
        variant: "sides", level: 4, steps: 3, closer: "howmany", key: q.n, params: q, errs: s1Sides,
        specs: [
          { why: "ext", tag: "polygon_angle_formula_slip", trace: "This is the outside angle at each corner. Divide 360 by it to count the sides.", recipe: "stop-early" },
          { why: "nm2", tag: "polygon_angle_formula_slip", trace: `With this many sides, each outside angle would be $360 \\div ${q.n - 2}$ degrees, not $180 - ${th}$.`, recipe: "off-by-one" },
          { why: "nm1", tag: "polygon_angle_formula_slip", trace: `With this many sides, each outside angle would be $360 \\div ${q.n - 1}$ degrees, not $180 - ${th}$.`, recipe: "scale-unit" },
          { why: "np2", tag: "polygon_angle_formula_slip", trace: `With this many sides, each outside angle would be $360 \\div ${q.n + 2}$ degrees, not $180 - ${th}$.`, recipe: "sign-slip" },
          { why: "big", tag: "polygon_angle_formula_slip", trace: `With this many sides, each outside angle would be $360 \\div ${(q.n - 2) * 2}$ degrees, not $180 - ${th}$.`, recipe: "wrong-operation" }
        ],
        stem: `Each interior angle of a regular polygon measures $${th}^\\circ$. How many sides does the polygon have?`,
        solution: [
              { latex: `180 - ${th} = ${180 - th}`, annotation: "Find the outside angle at each corner." },
              { latex: `360 \\div ${180 - th} = ${q.n}`, annotation: "The outside angles of any polygon add to 360°. Divide to count them." }
            ],
        hints: ["Each exterior angle is 180° minus the interior angle.", `The inside angle is ${th}°, so the outside angle next to it is $180 - ${th}$ degrees. How many of those make 360°?`]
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
            { why: "add", tag: "scale_factor_not_powered", trace: `This adds $${q.de} - ${par(q.ab)}$ to $BC$. Similar triangles are scaled by multiplying, not adding.`, recipe: "wrong-operation" },
            { why: "inv", tag: "scale_factor_not_powered", trace: "This turns the ratio upside down. $EF$ goes with $DE$, and $BC$ goes with $AB$.", recipe: "inverted" },
            { why: "sum", tag: "scale_factor_not_powered", trace: "This adds $BC$ and $DE$. Set up a ratio instead.", recipe: "wrong-base" },
            { why: "de", tag: "wrong_target_quantity", trace: "This is the length of $DE$. The question asks for $EF$.", recipe: "read-input" },
            { why: "prod", tag: "scale_factor_not_powered", trace: `This is $${q.bc} \\times ${q.de}$. It still has to be divided by ${q.ab}.`, recipe: "stop-early" }
          ],
          stem: `Triangle $ABC$ is similar to triangle $DEF$, with $AB$ corresponding to $DE$ and $BC$ corresponding to $EF$. The length of $AB$ is ${q.ab}, the length of $BC$ is ${q.bc}, and the length of $DE$ is ${q.de}. What is the length of $EF$?`,
          solution: [
              { latex: "\\frac{EF}{BC} = \\frac{DE}{AB}", annotation: "Matching sides of similar triangles have the same ratio." },
              { latex: `\\frac{EF}{${q.bc}} = \\frac{${q.de}}{${q.ab}}`, annotation: "Put in the lengths you know." },
              { latex: `EF = \\frac{${q.bc} \\cdot ${q.de}}{${q.ab}} = \\frac{${q.bc * q.de}}{${q.ab}} = ${q.ef}`, annotation: `Multiply both sides by ${q.bc}.` }
            ],
          hints: ["Match corresponding sides, then set the ratios equal.", `$AB = ${q.ab}$ matches $DE = ${q.de}$. What do you multiply ${q.ab} by to get ${q.de}?`]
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
            { why: "add", tag: "scale_factor_not_powered", trace: "This adds the difference between the shadows to the person's height. The lengths are scaled by multiplying, not adding.", recipe: "wrong-operation" },
            { why: "inv", tag: "scale_factor_not_powered", trace: "This turns one ratio upside down. Keep height over shadow for both the tree and the person.", recipe: "inverted" },
            { why: "diff", tag: "answered_intermediate_value", trace: "This is how much longer the tree's shadow is than the person's.", recipe: "stop-early" },
            { why: "prod", tag: "scale_factor_not_powered", trace: `This is $${qq.h} \\times ${qq.S}$. It still has to be divided by the person's shadow, ${qq.s}.`, recipe: "wrong-base" },
            { why: "shadow", tag: "wrong_target_quantity", trace: "This is the length of the tree's shadow. The question asks for the tree's height.", recipe: "read-input" }
          ],
          stem: `At the same time of day, a ${qq.h}-foot-tall person casts a shadow ${qq.s} feet long, and a tree casts a shadow ${qq.S} feet long. How many feet tall is the tree?`,
          solution: [
              { latex: `\\frac{h}{${qq.S}} = \\frac{${qq.h}}{${qq.s}}`, annotation: "The height and the shadow have the same ratio for the tree and the person." },
              { latex: `h = \\frac{${qq.S} \\cdot ${qq.h}}{${qq.s}} = \\frac{${qq.S * qq.h}}{${qq.s}}`, annotation: `Multiply both sides by ${qq.S}.` },
              { latex: `${qq.S * qq.h} \\div ${qq.s} = ${answer}`, annotation: "Divide." }
            ],
          hints: ["Height to shadow is the same ratio for both objects.", `How many times as long as the person's ${qq.s}-foot shadow is the tree's ${qq.S}-foot shadow? The heights compare the same way.`]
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
            { why: "linear", tag: "scale_factor_not_powered", trace: "This multiplies the area by the side ratio once. Square the ratio for areas." },
            { why: "cubed", tag: "scale_factor_not_powered", trace: "This cubes the side ratio. That works for volumes. Square the ratio for areas.", recipe: "wrong-base" },
            { why: "unscaled", tag: "scale_factor_not_powered", trace: `This multiplies by $${q.q}^2$ only. Divide by $${q.p}^2$ as well.`, recipe: "wrong-operation" },
            { why: "smaller", tag: "answered_intermediate_value", trace: `This adds the square of the difference, $(${q.q} - ${q.p})^2$, to the area. Similar shapes are scaled by multiplying.`, recipe: "stop-early" },
            { why: "bothAreas", tag: "wrong_target_quantity", trace: "This is the area of both triangles together. The question asks for the larger one.", recipe: "read-input" }
          ],
          stem: `Two similar triangles have corresponding sides in the ratio $${q.p} : ${q.q}$. The area of the smaller triangle is ${q.m * q.p ** 2} square inches. What is the area, in square inches, of the larger triangle?`,
          solution: [
              { latex: `${powRatio(q.q, q.p, 2)}`, annotation: "Areas compare by the square of the side ratio." },
              { latex: `${q.m * q.p ** 2} \\cdot ${over(q.q ** 2, q.p ** 2)} = ${key}`, annotation: "Multiply the smaller area by that ratio." }
            ],
          hints: ["Lengths scale by $k$, areas by $k^2$.", `The sides are in the ratio $${q.p} : ${q.q}$. An area has two dimensions. What is the ratio of the areas?`]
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
            { why: "linear", tag: "scale_factor_not_powered", trace: "This multiplies the volume by the edge ratio once. Cube the ratio for volumes." },
            { why: "squared", tag: "scale_factor_not_powered", trace: "This squares the edge ratio. That works for areas. Cube the ratio for volumes.", recipe: "rule-almost-right" },
            { why: "unscaled", tag: "scale_factor_not_powered", trace: `This multiplies by $${q.q}^3$ only. Divide by $${q.p}^3$ as well.`, recipe: "wrong-operation" },
            { why: "area", tag: "scale_factor_not_powered", trace: `This multiplies by $${q.q}^2$ and divides by $${q.p}^3$. Use the cube of both numbers.`, recipe: "stop-early" },
          { why: "bothVols", tag: "wrong_target_quantity", trace: "This is the volume of both solids together. The question asks for the larger one.", recipe: "read-input" }
          ],
          stem: `Two similar solids have corresponding edges in the ratio $${q.p} : ${q.q}$. The volume of the smaller solid is ${q.m * q.p ** 3} cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?`,
          solution: [
              { latex: `${powRatio(q.q, q.p, 3)}`, annotation: "Volumes compare by the cube of the edge ratio." },
              { latex: `${q.m * q.p ** 3} \\cdot ${over(q.q ** 3, q.p ** 3)} = ${key}`, annotation: "Multiply the smaller volume by that ratio." }
            ],
          hints: ["Lengths scale by $k$, areas by $k^2$, volumes by $k^3$.", `The edges are in the ratio $${q.p} : ${q.q}$. A volume has three dimensions. What is the ratio of the volumes?`]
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
          { why: "x", tag: "answered_intermediate_value", trace: "This is the value of $x$. Put it into the expression for $DE$.", recipe: "stop-early" },
          { why: "third", tag: "wrong_target_quantity", trace: "This is the length of $BC$. The question asks for $DE$.", recipe: "read-input" },
          { why: "half", tag: "scale_factor_not_powered", trace: "This is one fourth of $BC$. $DE$ is one half of $BC$.", recipe: "scale-unit" },
          { why: "flip", tag: "scale_factor_not_powered", trace: "This is one third of $BC$. $DE$ is one half of $BC$.", recipe: "wrong-operation" },
          { why: "both", tag: "wrong_target_quantity", trace: "This is $DE + BC$. The question asks for $DE$.", recipe: "wrong-base" }
        ],
        stem: `In triangle $ABC$, points $D$ and $E$ are the midpoints of sides $AB$ and $AC$. The length of $DE$ is $${lin(q.c, q.d)}$ and the length of $BC$ is $${lin(q.a, q.b)}$. What is the length of $DE$?`,
        solution: [
              { latex: `${lin(q.a, q.b)} = 2(${lin(q.c, q.d)})`, annotation: "The segment that joins the midpoints of two sides is half as long as the third side." },
              { latex: `${lin(q.a, q.b)} = ${lin(2 * q.c, 2 * q.d)}`, annotation: "Multiply out the right side." },
              { latex: `${lin(q.a - 2 * q.c, 0)} = ${2 * q.d - q.b} \\Rightarrow x = ${q.x}`, annotation: "Get the $x$ terms on one side and the numbers on the other." },
              { latex: `DE = ${at([q.c, q.d], q.x)} = ${key}`, annotation: "Put that value into the expression for $DE$." }
            ],
        hints: ["Write an equation with $BC = 2 \\cdot DE$.", `$DE$ joins two midpoints, so $BC$ is twice as long. Write $${lin(q.a, q.b)}$ as 2 times $${lin(q.c, q.d)}$.`]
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
/** The mistake behind each wrong expression, by the ratio that is right. `n` is the length in the question. */
const LADDER = (n: number): string => `The ladder, ${n} feet, is the hypotenuse.`;
const SETUP_NOTE: Record<string, Record<string, (n: number) => string>> = {
  tan: {
    sinOf: () => "Sine uses the hypotenuse. The question gives the distance along the ground, which is a leg.",
    cosOf: () => "Cosine uses the hypotenuse, and it does not use the height at all.",
    divTan: (n) => `This divides by the tangent. The height divided by ${n} equals the tangent, so multiply.`,
    divSin: (n) => `This treats ${n} as the side across from the angle. It is the side next to the angle.`,
    divCos: () => "This gives the slanted distance to the top of the building, not the height."
  },
  sin: {
    cosOf: () => "Cosine gives the distance along the ground. The question asks for the height.",
    tanOf: (n) => `Tangent uses the two legs. ${LADDER(n)}`,
    divTan: (n) => `This uses the tangent, which connects the two legs. ${LADDER(n)}`,
    divSin: (n) => `This divides by the sine. The height divided by ${n} equals the sine, so multiply.`,
    divCos: (n) => `This treats the ladder as the side next to the angle. ${LADDER(n)}`
  },
  cos: {
    sinOf: () => "Sine gives the height. The question asks for the distance along the ground.",
    tanOf: (n) => `Tangent uses the two legs. ${LADDER(n)}`,
    divTan: (n) => `This uses the tangent, which connects the two legs. ${LADDER(n)}`,
    divSin: (n) => `This treats the ladder as the side across from the angle. ${LADDER(n)}`,
    divCos: (n) => `This divides by the cosine. The distance divided by ${n} equals the cosine, so multiply.`
  }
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
            { why: "sumLegs", tag: "sohcahtoa_wrong_side", trace: `This adds the legs, $${q.a} + ${q.b}$. Square them first, add, and then take the square root.`, recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "This is $AB^2$. Take the square root to get $AB$.", recipe: "stop-early" },
            { why: "longLeg", tag: "sohcahtoa_wrong_side", trace: "This is the length of $BC$, a leg. The hypotenuse is longer than both legs.", recipe: "wrong-side" },
            { why: "shortLeg", tag: "wrong_target_quantity", trace: "This is the length of $AC$, a leg. The hypotenuse is longer than both legs.", recipe: "read-input" },
            { why: "legGap", tag: "sohcahtoa_wrong_side", trace: `This subtracts the legs, $${q.b} - ${q.a}$. Square them first, add, and then take the square root.`, recipe: "sign-slip" },
            { why: "area", tag: "wrong_target_quantity", trace: "This is the area of the triangle, not the length of a side.", recipe: "read-input" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AC = ${q.a}$ and $BC = ${q.b}$. What is the length of $AB$?`,
          solution: [
              { latex: `AB^2 = ${q.a}^2 + ${q.b}^2`, annotation: "$AB$ is across from the right angle, so it is the hypotenuse. Use the Pythagorean theorem." },
              { latex: `AB^2 = ${q.a * q.a} + ${q.b * q.b} = ${q.a * q.a + q.b * q.b}`, annotation: "Square each leg, and then add." },
              { latex: `AB = \\sqrt{${q.a * q.a + q.b * q.b}} = ${q.c}`, annotation: "Take the square root." }
            ],
          hints: ["The hypotenuse is opposite the right angle.", `$AB$ is across from the right angle, so $AB^2 = ${q.a}^2 + ${q.b}^2$. What is that sum?`]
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
            { why: "diff", tag: "sohcahtoa_wrong_side", trace: `This subtracts the sides, $${c} - ${a}$. Square them first, subtract, and then take the square root.`, recipe: "wrong-operation" },
            { why: "sqDiff", tag: "answered_intermediate_value", trace: "This is $BC^2$. Take the square root to get $BC$.", recipe: "stop-early" },
            { why: "sum", tag: "sohcahtoa_wrong_side", trace: `This adds the sides, $${c} + ${a}$. A leg cannot be longer than the hypotenuse.`, recipe: "sign-slip" },
            { why: "given", tag: "wrong_target_quantity", trace: "This is the length of $AC$. The question asks for $BC$.", recipe: "read-input" },
            { why: "hyp", tag: "sohcahtoa_wrong_side", trace: "This is the length of $AB$, the hypotenuse. A leg is shorter.", recipe: "wrong-side" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AB = ${c}$ and $AC = ${a}$. What is the length of $BC$?`,
          solution: [
              { latex: `${a}^2 + BC^2 = ${c}^2`, annotation: "$AB$ is across from the right angle, so it is the hypotenuse. Use the Pythagorean theorem." },
              { latex: `BC^2 = ${c * c} - ${a * a} = ${c * c - a * a}`, annotation: "Subtract the square of the leg you know." },
              { latex: `BC = \\sqrt{${c * c - a * a}} = ${b}`, annotation: "Take the square root." }
            ],
          hints: ["Decide which side is the hypotenuse first.", `$AB = ${c}$ is the hypotenuse, so $BC^2 = ${c}^2 - ${a}^2$. What is that difference?`]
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
            { why: "two", tag: "special_triangle_ratio_swap", trace: "This is the hypotenuse, 2 times the shorter leg. The question asks for the longer leg.", recipe: "wrong-side" },
            { why: "r2", tag: "special_triangle_ratio_swap", trace: "This uses $\\sqrt{2}$, which belongs to a 45°-45°-90° triangle.", recipe: "rule-almost-right" },
            { why: "half", tag: "special_triangle_ratio_swap", trace: "This is half of the longer leg. Multiply the shorter leg by $\\sqrt{3}$, with no division by 2.", recipe: "wrong-operation" },
            { why: "three", tag: "special_triangle_ratio_swap", trace: "This multiplies by 3. The longer leg is $\\sqrt{3}$ times the shorter leg.", recipe: "overgeneralize" }
          ] : [
            { why: "two", tag: "special_triangle_ratio_swap", trace: `This is ${q.s} doubled, the sum of the two legs. The hypotenuse is $\\sqrt{2}$ times a leg.`, recipe: "wrong-operation" },
            { why: "r3", tag: "special_triangle_ratio_swap", trace: "This uses $\\sqrt{3}$, which belongs to a 30°-60°-90° triangle.", recipe: "rule-almost-right" },
            { why: "halfR2", tag: "special_triangle_ratio_swap", trace: "This is shorter than the leg. The hypotenuse is the longest side.", recipe: "wrong-side" },
            { why: "sq", tag: "special_triangle_ratio_swap", trace: `This is $${q.s}^2$. The hypotenuse is $\\sqrt{2}$ times the leg.`, recipe: "not-powered" }
          ],
          stem: q.kind === 0 ? `In a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle, the shorter leg has length ${q.s}. Which of the following is the length of the longer leg?` : `In a $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle, each leg has length ${q.s}. Which of the following is the length of the hypotenuse?`,
          solution: [
              { latex: `${q.kind === 0 ? '1 : \\sqrt{3} : 2' : '1 : 1 : \\sqrt{2}'}`, annotation: `${q.kind === 0 ? 'Write the ratio of the shorter leg, the longer leg and the hypotenuse.' : 'Write the ratio of the leg, the other leg and the hypotenuse.'}` },
              { latex: `${q.s} \\cdot ${q.kind === 0 ? '\\sqrt{3}' : '\\sqrt{2}'} = ${key}`, annotation: `The leg you know matches the 1, and its length is ${q.s}. Multiply the number for the ${q.kind === 0 ? 'longer leg' : 'hypotenuse'} by ${q.s}.` }
            ],
          hints: ["Write the side ratio first, then scale it.", `${q.kind === 0 ? `The sides are in the ratio $1 : \\sqrt{3} : 2$. Here the 1 stands for ${q.s}. Which number goes with the longer leg?` : `The sides are in the ratio $1 : 1 : \\sqrt{2}$. Here the 1 stands for ${q.s}. Which number goes with the hypotenuse?`}`]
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
            { why: "sameFnOtherSide", tag: "sohcahtoa_wrong_side", trace: `This is $\\${q.fn === 'cos' ? 'sin' : 'cos'} A$. The question asks for $\\${q.fn} A$.`, recipe: "wrong-side" },
            { why: "tanFn", tag: "sohcahtoa_wrong_side", trace: `This is $\\${q.fn === 'tan' ? 'sin' : 'tan'} A$. The question asks for $\\${q.fn} A$.`, recipe: "rule-almost-right" },
            { why: "recip", tag: "sohcahtoa_wrong_side", trace: `This fraction is upside down. The side ${q.fn === 'cos' ? 'next to' : 'across from'} angle $A$ goes on top.`, recipe: "inverted" },
            { why: "otherAngle", tag: "sohcahtoa_wrong_side", trace: `This is $\\${q.fn} B$. The question asks about angle $A$.`, recipe: "wrong-base" }
          ],
          stem: `In right triangle $ABC$, the right angle is at $C$, $AB = ${q.c}$, $BC = ${q.a}$ and $AC = ${q.b}$. What is the value of $\\${q.fn} A$?`,
          solution: [
              { annotation: `Name the sides from angle $A$: opposite $BC = ${q.a}$, adjacent $AC = ${q.b}$, hypotenuse $AB = ${q.c}$.` },
              { latex: `\\${q.fn} A = ${q.fn === 'sin' ? '\\frac{BC}{AB}' : q.fn === 'cos' ? '\\frac{AC}{AB}' : '\\frac{BC}{AC}'}`, annotation: `${q.fn === 'sin' ? 'Sine is opposite over hypotenuse.' : q.fn === 'cos' ? 'Cosine is adjacent over hypotenuse.' : 'Tangent is opposite over adjacent.'}` },
              { latex: `\\${q.fn} A = ${tex(key)}`, annotation: `Put in the lengths${q.a % 2 === 0 && q.b % 2 === 0 && q.c % 2 === 0 || q.a % 3 === 0 && q.b % 3 === 0 ? ', and then simplify' : ''}.` }
            ],
          hints: ["Label opposite, adjacent and hypotenuse from angle $A$.", `From angle $A$, $BC = ${q.a}$ is across, $AC = ${q.b}$ is next to it, and $AB = ${q.c}$ is the hypotenuse. Which two sides does ${q.fn === 'sin' ? 'sine' : q.fn === 'cos' ? 'cosine' : 'tangent'} use?`]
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
        trace: SETUP_NOTE[q.kind]![k]!(q.n),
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
              { annotation: `From the $${q.ang}^\\circ$ angle, you know the ${q.kind === 'tan' ? 'adjacent side' : 'hypotenuse'}, ${q.n} feet. You want the ${q.kind === 'cos' ? 'adjacent' : 'opposite'} side. Call it $s$.` },
              { latex: `\\${q.kind} ${q.ang}^\\circ = \\frac{s}{${q.n}}`, annotation: `${q.kind === 'tan' ? 'Tangent' : q.kind === 'sin' ? 'Sine' : 'Cosine'} connects those two sides.` },
              { latex: `s = ${key}`, annotation: `Multiply both sides by ${q.n}.` }
            ],
        hints: ["Name the known side and the wanted side, then choose the ratio that connects them.", `From the $${q.ang}^\\circ$ angle, ${q.n} feet is the ${q.kind === 'tan' ? 'side next to the angle' : 'hypotenuse'}. Is the length you want across from the angle or next to it?`]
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
          { why: "diamAsR", tag: "diameter_used_as_radius", trace: `This uses ${2 * q.r} as the radius. That is the diameter.` },
          { why: "circ", tag: "diameter_used_as_radius", trace: "This is the distance around the circle. The question asks for its area.", recipe: "wrong-operation" },
          { why: "square", tag: "wrong_target_quantity", trace: "This is the area of the square. The circle does not reach the corners.", recipe: "read-input" },
          { why: "shaded", tag: "wrong_target_quantity", trace: "This is the area of the corners outside the circle.", recipe: "stop-early" }
        ],
        stem: `A circle is inscribed in a square with side length ${2 * q.r}. What is the area of the circle?`,
        solution: [
              { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "The side of the square equals the diameter. Divide by 2 to get the radius." },
              { latex: `\\pi r^2 = \\pi(${q.r})^2 = ${piText(q.r * q.r)}`, annotation: "Put the radius into the area formula." }
            ],
        hints: ["The circle touches all four sides, so the side equals the diameter.", `The circle touches all four sides, so it is ${2 * q.r} across. What is its radius?`]
      }), { r: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(3, 12), th: rng.pick([40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270]) }), (q) => {
        const k = exact(q.th * q.r, 180);
        if (k === null) return null;
        return textDraft({
          variant: "arc", level: 4, steps: 2, closer: "what", kind: "latex", keyText: piText(k), params: q, errs: s4Arc,
          specs: [
            { why: "area", tag: "diameter_used_as_radius", trace: "This is the area of the slice. The question asks for the length of its curved edge.", recipe: "wrong-operation" },
            { why: "noTwo", tag: "inscribed_vs_central_angle", trace: "This uses $\\pi r$ for the distance around. The circumference is $2\\pi r$.", recipe: "missing-term" },
            { why: "diam", tag: "diameter_used_as_radius", trace: `This uses the diameter, ${2 * q.r}, as the radius.` },
            { why: "full", tag: "wrong_target_quantity", trace: `This is the distance around the whole circle. The arc is only ${q.th}° of it.`, recipe: "stop-early" }
          ],
          stem: `In a circle with radius ${q.r}, a central angle of $${q.th}^\\circ$ intercepts an arc. What is the length of the arc?`,
          solution: [
              { latex: `C = 2\\pi(${q.r}) = ${piText(2 * q.r)}`, annotation: "Find the distance around the whole circle." },
              { latex: `\\frac{${q.th}}{360} \\cdot ${piText(2 * q.r)} = ${piText(k)}`, annotation: `The arc is the same fraction of the circle as ${q.th}° is of 360°.` }
            ],
          hints: ["Arc length is a fraction of the circumference.", `What fraction of 360° is ${q.th}°? The arc is that fraction of the distance around, $2\\pi(${q.r})$.`]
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
            { why: "arc", tag: "diameter_used_as_radius", trace: "This is the length of the curved edge. The question asks for the area.", recipe: "wrong-operation" },
            { why: "full", tag: "wrong_target_quantity", trace: `This is the area of the whole circle. The sector is only ${q.th}° of it.`, recipe: "stop-early" },
            { why: "diam", tag: "diameter_used_as_radius", trace: `This uses the diameter, ${2 * q.r}, as the radius.` },
            { why: "half", tag: "inscribed_vs_central_angle", trace: `This uses half of the central angle. A central angle equals its arc, so use all ${q.th}°.`, recipe: "rule-almost-right" }
          ],
          stem: `In a circle with radius ${q.r}, a sector is formed by a central angle of $${q.th}^\\circ$. What is the area of the sector?`,
          solution: [
              { latex: `\\pi r^2 = \\pi(${q.r})^2 = ${piText(q.r * q.r)}`, annotation: "Find the area of the whole circle." },
              { latex: `\\frac{${q.th}}{360} \\cdot ${piText(q.r * q.r)} = ${piText(k)}`, annotation: `The sector is the same fraction of the circle as ${q.th}° is of 360°.` }
            ],
          hints: ["Sector area is a fraction of the circle's area.", `What fraction of 360° is ${q.th}°? The sector is that fraction of the whole area, $\\pi(${q.r})^2$.`]
        });
      }, { r: 6, th: 60 });
    }
    if (which === 3) {
      return attempt(() => ({ kind: rng.int(0, 2), g: 0 }), (z) => {
        const g = z.g || (z.kind === 0 ? rng.int(8, 17) * 10 : z.kind === 1 ? rng.int(2, 8) * 10 : rng.int(2, 8) * 10 + rng.pick([0, 5]));
        const q = { kind: z.kind, g };
        const key = inscKey(q);
        return numDraft({
          variant: "angle", level: 2, steps: 2, closer: "what", key, params: q, errs: s4Ang,
          specs: [
            { why: "same", tag: "inscribed_vs_central_angle", trace: `${q.kind === 0 ? 'This is the measure of the arc. The angle is not equal to it.' : q.kind === 1 ? 'This is the measure of the angle. The arc is not equal to it.' : 'This is angle $CAB$, which the question gives.'}`, recipe: "rule-almost-right" },
            { why: "opposite", tag: "inscribed_vs_central_angle", trace: `${q.kind === 0 ? 'This doubles the arc. The angle is smaller than its arc, not larger.' : q.kind === 1 ? 'This halves the angle. The arc is larger than the angle, not smaller.' : 'This adds 90° and the given angle. Subtract instead.'}`, recipe: "inverted" },
            { why: "supp", tag: "inscribed_vs_central_angle", trace: `This is 180° minus the ${q.kind === 1 ? 'arc' : 'angle'} that the question asks for.`, recipe: "sign-slip" },
            { why: "comp", tag: "wrong_target_quantity", trace: `This subtracts ${g}° from 90°. Compare the angle with its arc instead.`, recipe: "wrong-operation" }
          ],
          stem: q.kind === 0
            ? `In a circle, an inscribed angle intercepts an arc that measures $${g}^\\circ$. What is the measure, in degrees, of the inscribed angle?`
            : q.kind === 1
              ? `In a circle, an inscribed angle measures $${g}^\\circ$. What is the measure, in degrees, of the arc it intercepts?`
              : `In a circle, $AB$ is a diameter and $C$ is another point on the circle. Angle $CAB$ measures $${g}^\\circ$. What is the measure, in degrees, of angle $CBA$?`,
          solution: [
              ...(q.kind === 2 ? [
              { latex: "\\angle C = 180 \\div 2 = 90", annotation: "Angle $C$ is inscribed in half of the circle, 180°, so it is a right angle." },
              { latex: `180 - 90 - ${g} = ${key}`, annotation: "The three angles of the triangle add to 180°. Subtract the two you know." }
            ] : [
              { annotation: "An inscribed angle is half of the arc it intercepts." },
              q.kind === 0 ? { latex: `${g} \\div 2 = ${key}`, annotation: "Divide the arc by 2." } : { latex: `2(${g}) = ${key}`, annotation: "So the arc is twice the angle." }
            ])
            ],
          hints: ["Compare an inscribed angle with the central angle on the same arc.", `${q.kind === 0 ? `The arc is ${g}°. An inscribed angle on that arc is half as large. What do you do to ${g}?` : q.kind === 1 ? `The angle is ${g}°. Its arc is twice as large. What do you do to ${g}?` : `Angle $C$ sits on a diameter, so it is a right angle. What is left for angles $CAB$ and $CBA$ to share?`}`]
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
          { why: "sum", tag: "diameter_used_as_radius", trace: `This adds the legs, $${r} + ${a}$. Square them first, add, and then take the square root.`, recipe: "wrong-operation" },
          { why: "sq", tag: "answered_intermediate_value", trace: `This is $${q.find === 'hyp' ? 'OQ' : 'PQ'}^2$. Take the square root.`, recipe: "stop-early" },
          { why: "given", tag: "wrong_target_quantity", trace: "This is $PQ$, a leg. The question asks for $OQ$, the hypotenuse.", recipe: "read-input" },
          { why: "diff", tag: "diameter_used_as_radius", trace: `This subtracts the sides, $${c} - ${r}$. Square them first, subtract, and then take the square root.`, recipe: "sign-slip" },
          { why: "radius", tag: "wrong_target_quantity", trace: `This is the radius, $OP$. The question asks for $${q.find === 'hyp' ? 'OQ' : 'PQ'}$.`, recipe: "wrong-side" }
        ],
        stem: q.find === "hyp"
          ? `Line $\\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\\ell$. The radius $OP$ is ${r} and $PQ = ${a}$. What is the length of $OQ$?`
          : `Line $\\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\\ell$. The radius $OP$ is ${r} and $OQ = ${c}$. What is the length of $PQ$?`,
        solution: [
              { annotation: "A tangent line is perpendicular to the radius that it meets, so triangle $OPQ$ has a right angle at $P$. Its hypotenuse is $OQ$." },
              { latex: `${q.find === 'hyp' ? `OQ^2 = ${r}^2 + ${a}^2 = ${r * r + a * a}` : `PQ^2 = ${c}^2 - ${r}^2 = ${c * c - r * r}`}`, annotation: "Use the Pythagorean theorem." },
              { latex: `${q.find === 'hyp' ? `OQ = \\sqrt{${r * r + a * a}} = ${c}` : `PQ = \\sqrt{${c * c - r * r}} = ${a}`}`, annotation: "Take the square root." }
            ],
        hints: ["The radius to the point of tangency is perpendicular to the tangent line.", `The radius meets the tangent line at a right angle at $P$. So ${q.find === 'hyp' ? `$OQ$ is the hypotenuse, and the legs are ${r} and ${a}` : `$OQ = ${c}$ is the hypotenuse, and $OP = ${r}$ is a leg`}. What does the Pythagorean theorem say?`]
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
            { why: "add", tag: "composite_area_double_count", trace: "This adds the area of the square. It was cut out, so subtract it." },
            { why: "whole", tag: "answered_intermediate_value", trace: "This is the area of the whole sheet. Subtract the square that was cut out.", recipe: "stop-early" },
            { why: "hole", tag: "wrong_target_quantity", trace: "This is the area of the square that was cut out.", recipe: "read-input" },
            { why: "linear", tag: "composite_area_double_count", trace: `This subtracts ${q.s}, the side of the square. Subtract its area, $${q.s}^2$.`, recipe: "not-powered" },
            { why: "twice", tag: "composite_area_double_count", trace: "This subtracts the area of the square twice.", recipe: "off-by-one" },
            { why: "perim", tag: "wrong_target_quantity", trace: "This uses lengths around the edges. The question asks for an area.", recipe: "wrong-operation" }
          ],
          stem: `A rectangular sheet of metal is ${q.L} inches long and ${q.W} inches wide. A square with side length ${q.s} inches is cut out of the sheet. What is the area, in square inches, of the remaining metal?`,
          solution: [
              { latex: `${q.L} \\cdot ${q.W} = ${q.L * q.W}`, annotation: "Find the area of the whole sheet." },
              { latex: `${q.s}^2 = ${q.s * q.s}`, annotation: "Find the area of the square." },
              { latex: `${q.L * q.W} - ${q.s * q.s} = ${key}`, annotation: "Subtract." }
            ],
          hints: ["Shaded region = whole shape minus the cutout.", `The whole sheet is $${q.L} \\times ${q.W}$ square inches. What is the area of the ${q.s}-inch square that is cut out?`],
          scaffold: {
            target: "the area that is left", units: "square inches",
            clues: [{ text: `${q.L} inches long and ${q.W} inches wide`, role: "whole sheet", math: `${q.L} \\cdot ${q.W}` }, { text: `square with side length ${q.s} inches is cut out`, role: "part removed", math: `- ${q.s}^2` }],
            variable: { good: "$A$ = area of the metal that is left", bad: "$A$ = area of the square that is cut out" },
            anchor: { prompt: `If a square with side length ${q.s === 2 ? 3 : 2} inches were cut out instead, what would be left?`, answer: `$${q.L * q.W} - ${q.s === 2 ? 9 : 4} = ${q.L * q.W - (q.s === 2 ? 9 : 4)}$ square inches` },
            translation: [{ english: "whole sheet", math: `${q.L} \\cdot ${q.W}` }, { english: "minus the square", math: `- ${q.s}^2` }],
            model: { canonical: `${q.L}*${q.W}-${q.s}^2`, latex: `A = ${q.L} \\cdot ${q.W} - ${q.s}^2` }, sanity: { q: "Is your area less than the area of the whole sheet?", a: "It should be, because a piece was cut out." }
          }
        });
      }, { L: 12, W: 8, s: 3 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(6, 16), b: rng.int(4, 12), w: rng.int(1, 4) }), (q) => {
        const key = (q.a + 2 * q.w) * (q.b + 2 * q.w) - q.a * q.b;
        return numDraft({
          variant: "path", level: 5, steps: 3, closer: "what", modeling: true, key, params: q, errs: s5Path, fade: true,
          specs: [
            { why: "noCorners", tag: "composite_area_double_count", trace: `This leaves out the four corners of the path. Each corner is a square with an area of $${q.w} \\times ${q.w}$.`, recipe: "missing-term" },
            { why: "oneSide", tag: "composite_area_double_count", trace: "This adds the path at only one end of the length and the width. The path goes along both ends.", recipe: "wrong-side" },
            { why: "whole", tag: "answered_intermediate_value", trace: "This is the area of the garden and path together. Subtract the garden.", recipe: "stop-early" },
            { why: "perim", tag: "wrong_target_quantity", trace: `This adds a length, $2 \\times ${q.w}$ feet, to the area of the path.`, recipe: "wrong-operation" },
            { why: "double", tag: "composite_area_double_count", trace: "This is twice the area of the path.", recipe: "scale-unit" }
          ],
          stem: `A rectangular garden is ${q.a} feet long and ${q.b} feet wide. A walking path ${q.w} ${q.w === 1 ? "foot" : "feet"} wide surrounds the garden on all sides. What is the area, in square feet, of the path?`,
          solution: [
              { latex: `${q.a} + 2(${q.w}) = ${q.a + 2 * q.w}, \\quad ${q.b} + 2(${q.w}) = ${q.b + 2 * q.w}`, annotation: "Find the length and width of the garden and path together. The path adds to both ends." },
              { latex: `${q.a + 2 * q.w} \\cdot ${q.b + 2 * q.w} = ${(q.a + 2 * q.w) * (q.b + 2 * q.w)}`, annotation: "Find the area of the garden and path together." },
              { latex: `${q.a} \\cdot ${q.b} = ${q.a * q.b}`, annotation: "Find the area of the garden." },
              { latex: `${(q.a + 2 * q.w) * (q.b + 2 * q.w)} - ${q.a * q.b} = ${key}`, annotation: "Subtract to leave only the path." }
            ],
          hints: ["Find the area of the outer rectangle, then subtract the inner one.", `The path adds ${q.w} ${q.w === 1 ? 'foot' : 'feet'} at both ends. So the outer rectangle is $${q.a} + ${2 * q.w}$ feet long. How wide is it?`],
          scaffold: {
            target: "the area of the path", units: "square feet",
            clues: [{ text: `${q.a} feet long and ${q.b} feet wide`, role: "garden size", math: `${q.a} \\times ${q.b}` }, { text: `path ${q.w} ${q.w === 1 ? "foot" : "feet"} wide on all sides`, role: "path width", math: String(q.w) }],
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
            { why: "noConv", tag: "unit_mismatch_in_setup", trace: "This uses the area in square feet. The price is for one square yard.", recipe: "scale-unit" },
            { why: "linConv", tag: "unit_mismatch_in_setup", trace: "This divides the area by 3. One square yard is 9 square feet, so divide by 9.", recipe: "not-powered" },
            { why: "perim", tag: "wrong_target_quantity", trace: "This uses the distance around the room. Carpet covers the area.", recipe: "wrong-operation" },
            { why: "area", tag: "answered_intermediate_value", trace: `This is the number of square yards. Multiply by the price, ${money(q.c)}.`, recipe: "stop-early" },
            { why: "wrongPrice", tag: "unit_mismatch_in_setup", trace: `This adds the price to the number of square yards. Multiply, because each square yard costs ${money(q.c)}.`, recipe: "sign-slip" }
          ],
          stem: `A rectangular room is ${q.L} feet long and ${q.W} feet wide. Carpet for the room costs ${money(q.c)} per square yard. How many dollars will it cost to carpet the entire floor of the room?`,
          solution: [
              { latex: `${q.L} \\cdot ${q.W} = ${q.L * q.W}`, annotation: "Find the area of the floor in square feet." },
              { latex: `${q.L * q.W} \\div 9 = ${(q.L * q.W) / 9}`, annotation: "One square yard is $3 \\cdot 3 = 9$ square feet. Divide by 9 to get square yards." },
              { latex: `${(q.L * q.W) / 9} \\cdot ${q.c} = ${key}`, annotation: "Multiply by the price of one square yard." }
            ],
          hints: ["Match the units of the area to the units of the price.", `One square yard is 3 feet by 3 feet. How many square feet is that? How many square yards are in $${q.L} \\times ${q.W}$ square feet?`],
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
          { why: "noHalf", tag: "composite_area_double_count", trace: `This uses $${q.w} \\times ${q.t}$ for the triangle. A triangle is half of that.` },
          { why: "rectOnly", tag: "composite_area_double_count", trace: "This is only the area of the rectangle. Add the triangle.", recipe: "stop-early" },
          { why: "triOnly", tag: "wrong_target_quantity", trace: "This is only the area of the triangle. Add the rectangle.", recipe: "read-input" },
          { why: "doubleTri", tag: "composite_area_double_count", trace: "This counts the triangle twice.", recipe: "wrong-operation" },
          { why: "sum", tag: "wrong_target_quantity", trace: "This adds the three lengths. An area comes from multiplying lengths.", recipe: "wrong-base" },
          { why: "shared", tag: "composite_area_double_count", trace: `This adds the shared side, ${q.w}, to the area. A length is not part of an area.`, recipe: "scale-unit" }
        ],
        stem: `A figure is made of a rectangle that is ${q.w} units wide and ${q.h} units tall, with a triangle on top. The base of the triangle is the top side of the rectangle, and the triangle's height is ${q.t} units. What is the area, in square units, of the figure?`,
        solution: [
              { latex: `${q.w} \\cdot ${q.h} = ${q.w * q.h}`, annotation: "Find the area of the rectangle." },
              { latex: `\\frac{1}{2}(${q.w})(${q.t}) = ${(q.w * q.t) / 2}`, annotation: "Find the area of the triangle." },
              { latex: `${q.w * q.h} + ${(q.w * q.t) / 2} = ${key}`, annotation: "Add the two areas." }
            ],
        hints: ["Split the figure into shapes whose areas you know.", `Find the two parts. The rectangle is $${q.w} \\times ${q.h}$. The triangle has base ${q.w} and height ${q.t}. What is the area of the triangle?`]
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
            { why: "sum", tag: "distance_formula_sign", trace: "This adds the $x$-coordinates of $A$ and $M$. Double the $x$-coordinate of $M$ first, and then subtract that of $A$." },
            { why: "diff", tag: "answered_intermediate_value", trace: "This is how far $x$ changes from $A$ to $M$. $B$ is that same distance past $M$.", recipe: "stop-early" },
            { why: "half", tag: "distance_formula_sign", trace: "This is halfway between $A$ and $M$. $M$ is halfway between $A$ and $B$.", recipe: "wrong-operation" },
            { why: "rev", tag: "section_fraction_wrong_end", trace: "This goes from $M$ past $A$. Go from $A$ past $M$ instead.", recipe: "wrong-side" }
          ],
          stem: `In the $xy$-plane, point $M(${q.mx}, ${q.my})$ is the midpoint of $\\overline{AB}$, and $A$ has coordinates $${pt(q.x1, q.y1)}$. What is the $x$-coordinate of $B$?`,
          solution: [
              { latex: `\\frac{${q.x1} + x}{2} = ${q.mx}`, annotation: "The $x$-coordinate of the midpoint is the average of the two $x$-coordinates." },
              { latex: `${q.x1} + x = ${2 * q.mx}`, annotation: "Multiply both sides by 2." },
              { latex: `x = ${2 * q.mx} - ${par(q.x1)} = ${key}`, annotation: `${undo(q.x1)}` }
            ],
          hints: ["The midpoint is the average of the endpoints.", `The average of ${q.x1} and the $x$-coordinate of $B$ is ${q.mx}. So what do the two $x$-coordinates add to?`]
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
            { why: "fromEnd", tag: "section_fraction_wrong_end", trace: "This starts at $B$ and goes toward $A$. The question starts at $A$." },
            { why: "mid", tag: "section_fraction_wrong_end", trace: `This is the midpoint, $\\frac{1}{2}$ of the way. The question asks for $\\frac{${p}}{${qq}}$ of the way.`, recipe: "overgeneralize" },
            { why: "unscaled", tag: "section_fraction_wrong_end", trace: `This goes $\\frac{1}{${qq}}$ of the way. The question asks for $\\frac{${p}}{${qq}}$ of the way.`, recipe: "scale-unit" },
            { why: "fracCoord", tag: "answered_intermediate_value", trace: `This is $\\frac{${p}}{${qq}}$ of ${q.x2}. Take the fraction of the change from $A$ to $B$.`, recipe: "wrong-base" },
            { why: "diffOnly", tag: "answered_intermediate_value", trace: `This is only the change in $x$ from $A$ to $P$. Add it to ${q.x1}.`, recipe: "stop-early" }
          ],
          stem: `Points $A$ and $B$ have $x$-coordinates ${q.x1} and ${q.x2}, respectively, and lie on the same horizontal line. Point $P$ is on $\\overline{AB}$, $\\frac{${p}}{${qq}}$ of the way from $A$ to $B$. What is the $x$-coordinate of $P$?`,
          solution: [
              { latex: `${q.x2} - ${par(q.x1)} = ${q.x2 - q.x1}`, annotation: "Find the change in $x$ from $A$ to $B$." },
              { latex: `\\frac{${p}}{${qq}}(${q.x2 - q.x1}) = ${(p * (q.x2 - q.x1)) / qq}`, annotation: `Find $\\frac{${p}}{${qq}}$ of that change.` },
              { latex: `${q.x1} + ${par((p * (q.x2 - q.x1)) / qq)} = ${key}`, annotation: "Start at $A$ and add it." }
            ],
          hints: ["Start at $A$ and move the given fraction of the way to $B$.", `From ${q.x1} to ${q.x2}, how far does $x$ change? What is $\\frac{${p}}{${qq}}$ of that change?`]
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
            { why: "sum", tag: "distance_formula_sign", trace: `This is $${Math.abs(dx)} + ${Math.abs(dy)}$, the distance along the grid. The straight line is shorter.`, recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "This is the square of the distance. Take the square root.", recipe: "stop-early" },
            { why: "signSum", tag: "distance_formula_sign", trace: "This adds the coordinates. Subtract them to find each change.", recipe: "sign-slip" },
            { why: "longer", tag: "wrong_target_quantity", trace: `This is only the longer change, ${Math.max(Math.abs(dx), Math.abs(dy))}. The straight line is the hypotenuse.`, recipe: "wrong-side" },
            { why: "shorter", tag: "wrong_target_quantity", trace: `This is only the shorter change, ${Math.min(Math.abs(dx), Math.abs(dy))}. The straight line is the hypotenuse.`, recipe: "read-input" },
            { why: "legGap", tag: "distance_formula_sign", trace: "This subtracts one change from the other. Square them, add, and then take the square root.", recipe: "sign-slip" }
          ],
          stem: `Point $A$ is at $${pt(q.x1, q.y1)}$ and point $B$ is at $${pt(q.x2, q.y2)}$ in the $xy$-plane. What is the distance between $A$ and $B$?`,
          solution: [
              { latex: `${q.x2} - ${par(q.x1)} = ${dx}, \\quad ${q.y2} - ${par(q.y1)} = ${dy}`, annotation: "Find the change in $x$ and the change in $y$." },
              { latex: `${par(dx)}^2 + ${par(dy)}^2 = ${dx * dx} + ${dy * dy} = ${dx * dx + dy * dy}`, annotation: "Square each change, and then add." },
              { latex: `\\sqrt{${dx * dx + dy * dy}} = ${key}`, annotation: "Take the square root." }
            ],
          hints: ["Subtract the coordinates, square the differences, add, then take the root.", `From $A$ to $B$, $x$ changes by ${Math.abs(dx)} and $y$ changes by ${Math.abs(dy)}. Those are the legs of a right triangle. What is its hypotenuse?`]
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
            { why: "noHalf", tag: "distance_formula_sign", trace: `This is $${q.b} \\times ${q.h}$, the area of a rectangle. A triangle is half of that.` },
            { why: "sum", tag: "wrong_target_quantity", trace: "This adds the base and the height. Multiply them, and then divide by 2.", recipe: "wrong-operation" },
            { why: "sumHalf", tag: "wrong_target_quantity", trace: "This is half of the base plus the height. Multiply them instead of adding.", recipe: "wrong-base" },
            { why: "coord", tag: "distance_formula_sign", trace: `This uses the $y$-coordinate of the top corner as the height. The base is at $y = ${q.y0}$, not $y = 0$.`, recipe: "read-input" }
          ],
          stem: `In the $xy$-plane, a triangle has vertices at $${pt(q.x0, q.y0)}$, $${pt(q.x0 + q.b, q.y0)}$ and $${pt(q.xc, q.y0 + q.h)}$. What is the area, in square units, of the triangle?`,
          solution: [
              { latex: `${q.x0 + q.b} - ${par(q.x0)} = ${q.b}`, annotation: "Two corners have the same $y$-coordinate, so that side is horizontal. Use it as the base." },
              { latex: `${q.y0 + q.h} - ${par(q.y0)} = ${q.h}`, annotation: "The height is the vertical distance from the base to the third corner." },
              { latex: `\\frac{1}{2}(${q.b})(${q.h}) = ${key}`, annotation: "Use the area formula for a triangle." }
            ],
          hints: ["Find a horizontal or vertical side to use as the base.", `Two corners have the $y$-coordinate ${q.y0}, so that side is flat. How long is it? How far is it from the corner $${pt(q.xc, q.y0 + q.h)}$?`]
        });
      }, { b: 6, h: 4, y0: 1, x0: -2, xc: 2 });
    }
    if (which === 4) {
      return attempt(() => ({ h: nonzero(-8, 8, rng), k: nonzero(-8, 8, rng), r: rng.int(2, 9) }), (q) => {
        const key = q.h + q.k;
        return numDraft({
          variant: "center", level: 3, steps: 1, fade: true, closer: "what", key, params: q, errs: s6Cen,
          specs: [
            { why: "bothFlip", tag: "distance_formula_sign", trace: "Both signs are wrong. This uses the signs inside the parentheses for both coordinates." },
            { why: "signH", tag: "distance_formula_sign", trace: "The $x$-coordinate has the wrong sign. It must make the first square equal to 0.", recipe: "wrong-side" },
            { why: "signK", tag: "distance_formula_sign", trace: "The $y$-coordinate has the wrong sign. It must make the second square equal to 0.", recipe: "rule-almost-right" },
            { why: "rSq", tag: "wrong_target_quantity", trace: "This is the right side of the equation, which is the square of the radius.", recipe: "read-input" },
            { why: "radius", tag: "wrong_target_quantity", trace: "This is the radius. The question asks about the center.", recipe: "stop-early" }
          ],
          stem: `In the $xy$-plane, a circle has the equation $${sq2(q.h, "x")} + ${sq2(q.k, "y")} = ${q.r * q.r}$. What is the sum of the coordinates of the center of the circle?`,
          solution: [
              { latex: `${lin(1, -q.h)} = 0 \\Rightarrow x = ${q.h}`, annotation: "In $(x - h)^2 + (y - k)^2 = r^2$, the center is $(h, k)$. Find the $x$-coordinate." },
              { latex: `${lin(1, -q.k, 'y')} = 0 \\Rightarrow y = ${q.k}`, annotation: "Find the $y$-coordinate." },
              { latex: `${q.h} + ${par(q.k)} = ${key}`, annotation: "Add the coordinates." }
            ],
          hints: ["$(x + 3)$ means $h = -3$.", `The center makes both squares 0. Which $x$ makes $${sq2(q.h, 'x')}$ equal to 0? Which $y$ makes $${sq2(q.k, 'y')}$ equal to 0?`]
        });
      }, { h: -3, k: 5, r: 4 });
    }
    if (which === 5) {
      return attempt(() => ({ h: nonzero(-8, 8, rng), k: nonzero(-8, 8, rng), r: rng.int(2, 9) }), (q) => {
        const key = 2 * q.r;
        return numDraft({
          variant: "diameter", level: 3, steps: 2, fade: true, closer: "what", key, params: q, errs: s6Rad,
          specs: [
            { why: "radius", tag: "diameter_used_as_radius", trace: "This is the radius. The diameter is twice as long." },
            { why: "rSq", tag: "answered_intermediate_value", trace: "This is $r^2$. Take the square root, and then double it.", recipe: "stop-early" },
            { why: "twoR2", tag: "diameter_used_as_radius", trace: "This is $2r^2$. Take the square root before you double.", recipe: "wrong-operation" },
            { why: "half", tag: "diameter_used_as_radius", trace: "This is half of $r^2$. Take the square root instead of dividing by 2.", recipe: "wrong-base" },
            { why: "fourR", tag: "diameter_used_as_radius", trace: "This doubles the diameter. Double the radius only once.", recipe: "scale-unit" }
          ],
          stem: `In the $xy$-plane, a circle has the equation $${sq2(q.h, "x")} + ${sq2(q.k, "y")} = ${q.r * q.r}$. What is the diameter of the circle?`,
          solution: [
              { latex: `r^2 = ${q.r * q.r} \\Rightarrow r = ${q.r}`, annotation: "The right side of the equation is the square of the radius." },
              { latex: `d = 2(${q.r}) = ${key}`, annotation: "The diameter is twice the radius." }
            ],
          hints: ["The right side of the equation is $r^2$, not $r$.", `The right side is $r^2 = ${q.r * q.r}$. What is $r$? How does the diameter compare with it?`]
        });
      }, { h: 1, k: 2, r: 4 });
    }
    return attempt(() => ({ c: nonzero(-6, 6, rng), d: nonzero(-6, 6, rng), a: nonzero(-8, 8, rng), b: nonzero(-8, 8, rng), k: rng.int(2, 4) }), (q) => {
      const key = q.c + q.k * (q.a - q.c);
      if (q.a === q.c) return null;
      return numDraft({
        variant: "dilation", level: 5, steps: 3, fade: true, closer: "what", key, params: q, errs: s6Dil,
        specs: [
          { why: "origin", tag: "section_fraction_wrong_end", trace: `This is $${q.k} \\times ${par(q.a)}$, which works only if the center is the origin. The center here is $${pt(q.c, q.d)}$.`, recipe: "wrong-base" },
          { why: "scaleThenCenter", tag: "section_fraction_wrong_end", trace: `This multiplies all of ${q.a} by ${q.k} and then adds ${q.c}. Multiply only the change from the center to $P$.`, recipe: "wrong-operation" },
          { why: "noAdd", tag: "answered_intermediate_value", trace: `This is only the change in $x$ from the center to $P'$. Add it to ${q.c}.`, recipe: "stop-early" },
          { why: "addK", tag: "section_fraction_wrong_end", trace: `This adds the scale factor. A dilation multiplies distances by ${q.k}.`, recipe: "sign-slip" }
        ],
        stem: `In the $xy$-plane, point $P$ has coordinates $${pt(q.a, q.b)}$. Point $P'$ is the image of $P$ after a dilation with center $${pt(q.c, q.d)}$ and scale factor ${q.k}. What is the $x$-coordinate of $P'$?`,
        solution: [
              { latex: `${q.a} - ${par(q.c)} = ${q.a - q.c}`, annotation: "Find the change in $x$ from the center to $P$." },
              { latex: `${q.k} \\cdot ${par(q.a - q.c)} = ${q.k * (q.a - q.c)}`, annotation: "Multiply that change by the scale factor." },
              { latex: `${q.c} + ${par(q.k * (q.a - q.c))} = ${key}`, annotation: "Start at the center and add it." }
            ],
        hints: ["Distances from the center are multiplied by the scale factor.", `From the center to $P$, $x$ goes from ${q.c} to ${q.a}. How much is that change? The scale factor makes it ${q.k} times as large.`]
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
