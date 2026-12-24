/** Unit 6 generators: solids, general trigonometry, trigonometric graphs, vectors and matrices. */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, textDraft } from "./build.ts";
import { TRIPLES, exact, nonzero, par, piText } from "./util.ts";

const ne = (v: number | null, key: number): number | null => (v === null || v === key ? null : v);
const noteBox = "(Note: The surface area of a rectangular box with length $l$, width $w$ and height $h$ is $2lw + 2lh + 2wh$.)";

/* ---------- U6.S1 · solids: volume, surface area, inscribed shapes, scaling ---------- */

const s1Sph = {
  diamAsR: (q: any) => piText((4 * (2 * q.r) ** 3) / 3),
  noThird: (q: any) => piText(4 * q.r ** 3),
  area: (q: any) => piText(4 * q.r * q.r),
  cube: (q: any) => `${(2 * q.r) ** 3}`
};
const s1Cone = {
  noThird: (q: any) => piText(q.r * q.r * q.h),
  diamAsR: (q: any) => piText((4 * q.r * q.r * q.h) / 3),
  twoThirds: (q: any) => piText((2 * q.r * q.r * q.h) / 3),
  half: (q: any) => { const v = exact(q.r * q.r * q.h, 2); return v === null ? null : piText(v); }
};
const s1Rat = { halfM: (q: any) => exact(q.m, 2), thirdM: (q: any) => exact(q.m, 3), triple: (q: any) => 9 * q.m, same: (q: any) => 3 * q.m, half: (q: any) => exact(3 * q.m, 2), twoThirds: (q: any) => 2 * q.m };
const s1Box = {
  dupFace: (q: any) => 2 * (q.l * q.w + q.l * q.h + q.w * q.h) + 2 * q.l * q.w,
  faces3: (q: any) => 3 * (q.l * q.w + q.l * q.h + q.w * q.h),
  vol: (q: any) => q.l * q.w * q.h,
  noTwo: (q: any) => q.l * q.w + q.l * q.h + q.w * q.h,
  edges: (q: any) => 4 * (q.l + q.w + q.h),
  sum: (q: any) => 2 * (q.l + q.w + q.h),
  oneFace: (q: any) => 2 * q.l * q.w
};

export const u6s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ r: rng.pick([6, 9, 12]) }), (q) => textDraft({
        variant: "sphere", level: 4, steps: 2, closer: "what", kind: "latex", keyText: piText((4 * q.r ** 3) / 3), params: q, errs: s1Sph,
        specs: [
          { why: "diamAsR", tag: "diameter_used_as_radius", trace: "Used the edge of the cube as the radius of the sphere." },
          { why: "noThird", tag: "cone_forgot_one_third", trace: "Used $4\\pi r^3$, leaving out the factor of $\\frac{1}{3}$.", recipe: "missing-term" },
          { why: "area", tag: "wrong_target_quantity", trace: "Found the surface area instead of the volume.", recipe: "wrong-operation" },
          { why: "cube", tag: "wrong_target_quantity", trace: "Reported the volume of the cube.", recipe: "read-input" }
        ],
        stem: `A sphere is inscribed in a cube with edge length ${2 * q.r}. What is the volume of the sphere?`,
        solution: [
          { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "The sphere touches opposite faces, so the cube's edge is the sphere's diameter." },
          { latex: `\\frac{4}{3}\\pi (${q.r})^3 = ${piText((4 * q.r ** 3) / 3)}`, annotation: "Use the volume formula for a sphere." }
        ],
        hints: ["The edge of the cube equals the diameter of the sphere."]
      }), { r: 6 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(2, 9), h: rng.int(2, 12) }), (q) => {
        if ((q.r * q.r * q.h) % 3 !== 0) return null;
        return textDraft({
          variant: "cone", level: 3, steps: 2, closer: "what", kind: "latex", keyText: piText((q.r * q.r * q.h) / 3), params: q, errs: s1Cone,
          specs: [
            { why: "noThird", tag: "cone_forgot_one_third", trace: "Used the volume of a cylinder." },
            { why: "diamAsR", tag: "diameter_used_as_radius", trace: "Used the diameter as the radius.", recipe: "radius-diameter" },
            { why: "twoThirds", tag: "cone_forgot_one_third", trace: "Used two thirds instead of one third.", recipe: "rule-almost-right" },
            { why: "half", tag: "cone_forgot_one_third", trace: "Used one half instead of one third.", recipe: "wrong-base" }
          ],
          stem: `A pile of gravel is in the shape of a cone with a base diameter of ${2 * q.r} feet and a height of ${q.h} feet. What is the volume, in cubic feet, of the pile?`,
          solution: [
            { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "Halve the diameter to get the radius." },
            { latex: `\\frac{1}{3}\\pi (${q.r})^2 (${q.h}) = ${piText((q.r * q.r * q.h) / 3)}`, annotation: "A cone holds one third of the cylinder with the same base and height." }
          ],
          hints: ["Use the radius, not the diameter, and remember the one third."]
        });
      }, { r: 3, h: 4 });
    }
    if (which === 2) {
      return attempt(() => ({ m: rng.int(2, 40) }), (q) => numDraft({
        variant: "ratio", level: 2, steps: 1, closer: "value", key: q.m, params: q, errs: s1Rat,
        specs: [
          { why: "triple", tag: "cone_forgot_one_third", trace: "Multiplied by 3 instead of dividing by 3.", recipe: "inverted" },
          { why: "same", tag: "cone_forgot_one_third", trace: "Used the cylinder's volume as the cone's.", recipe: "missing-term" },
          { why: "half", tag: "cone_forgot_one_third", trace: "Divided by 2 instead of 3.", recipe: "wrong-base" },
          { why: "twoThirds", tag: "cone_forgot_one_third", trace: "Took two thirds of the cylinder's volume.", recipe: "rule-almost-right" },
          { why: "halfM", tag: "cone_forgot_one_third", trace: "Divided by 3 and then by 2.", recipe: "scale-unit" },
          { why: "thirdM", tag: "cone_forgot_one_third", trace: "Divided by 3 twice.", recipe: "not-powered" }
        ],
        stem: `A right circular cylinder has a volume of ${3 * q.m} cubic inches. A right circular cone has the same base radius and the same height as the cylinder. What is the value of the cone's volume, in cubic inches?`.replace("What is the value of the cone's volume, in cubic inches?", "What is the value of the cone's volume, in cubic inches?"),
        solution: [{ latex: `\\frac{1}{3}(${3 * q.m}) = ${q.m}`, annotation: "The cone's volume is one third of the cylinder's." }],
        hints: ["Compare the cone and cylinder formulas."]
      }), { m: 12 });
    }
    return attempt(() => ({ l: rng.int(2, 9), w: rng.int(2, 9), h: rng.int(2, 9) }), (q) => {
      if (new Set([q.l, q.w, q.h]).size < 3) return null;
      const key = 2 * (q.l * q.w + q.l * q.h + q.w * q.h);
      return numDraft({
        variant: "surface", level: 2, steps: 2, closer: "what", noteGiven: true, key, params: q, errs: s1Box,
        specs: [
          { why: "vol", tag: "wrong_target_quantity", trace: "Found the volume instead of the surface area." },
          { why: "noTwo", tag: "composite_area_double_count", trace: "Left out the factor of 2 in the formula.", recipe: "missing-term" },
          { why: "edges", tag: "wrong_target_quantity", trace: "Added up the lengths of all the edges.", recipe: "wrong-operation" },
          { why: "sum", tag: "composite_area_double_count", trace: "Doubled the sum of the dimensions.", recipe: "wrong-base" },
          { why: "oneFace", tag: "answered_intermediate_value", trace: "Found the area of the top and bottom only.", recipe: "stop-early" },
          { why: "dupFace", tag: "composite_area_double_count", trace: "Counted the top and bottom faces twice.", recipe: "scale-unit" },
          { why: "faces3", tag: "composite_area_double_count", trace: "Multiplied the face areas by 3 instead of 2.", recipe: "rule-almost-right" }
        ],
        stem: `A rectangular box has a length of ${q.l} inches, a width of ${q.w} inches and a height of ${q.h} inches. What is the surface area, in square inches, of the box? ${noteBox}`,
        solution: [{ latex: `2(${q.l}\\cdot${q.w} + ${q.l}\\cdot${q.h} + ${q.w}\\cdot${q.h}) = ${key}`, annotation: "Substitute the dimensions into the formula in the note." }],
        hints: ["The formula is in the note: substitute carefully."]
      });
    }, { l: 3, w: 4, h: 5 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "sphere") return keyText === piText((4 * q.r ** 3) / 3) && tracesMatch(p, s1Sph);
    if (variant === "cone") return keyText === piText((q.r * q.r * q.h) / 3) && tracesMatch(p, s1Cone);
    if (variant === "ratio") return key * 3 === 3 * q.m && tracesMatch(p, s1Rat);
    return key === 2 * (q.l * q.w + q.l * q.h + q.w * q.h) && tracesMatch(p, s1Box);
  }
};

/* ---------- U6.S2 · trig beyond right triangles: laws, unit circle, identities ---------- */

const sinLaw = (q: any): Record<string, string> => ({
  inv: `\\frac{${q.a}\\sin ${q.A}^\\circ}{\\sin ${q.B}^\\circ}`,
  prod: `${q.a}\\sin ${q.B}^\\circ \\sin ${q.A}^\\circ`,
  cos: `\\frac{${q.a}\\cos ${q.B}^\\circ}{\\cos ${q.A}^\\circ}`,
  third: `\\frac{${q.a}\\sin ${q.B}^\\circ}{\\sin ${180 - q.A - q.B}^\\circ}`
});
const sinKey = (q: any): string => `\\frac{${q.a}\\sin ${q.B}^\\circ}{\\sin ${q.A}^\\circ}`;
const s2Sin = {
  inv: (q: any) => sinLaw(q).inv!,
  prod: (q: any) => sinLaw(q).prod!,
  cos: (q: any) => sinLaw(q).cos!,
  third: (q: any) => sinLaw(q).third!
};
const cosKey = (q: any): string => `\\sqrt{${q.a * q.a} + ${q.b * q.b} - 2(${q.a})(${q.b})\\cos ${q.C}^\\circ}`;
const s2Cos = {
  plus: (q: any) => `\\sqrt{${q.a * q.a} + ${q.b * q.b} + 2(${q.a})(${q.b})\\cos ${q.C}^\\circ}`,
  noRoot: (q: any) => `${q.a * q.a} + ${q.b * q.b} - 2(${q.a})(${q.b})\\cos ${q.C}^\\circ`,
  noCos: (q: any) => `\\sqrt{${q.a * q.a} + ${q.b * q.b} - 2(${q.a})(${q.b})}`,
  pyth: (q: any) => `\\sqrt{${q.a * q.a} + ${q.b * q.b}}`
};
const lawNote = "(Note: Law of sines: $\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}$. Law of cosines: $c^2 = a^2 + b^2 - 2ab\\cos C$.)";
const SC = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const;
const ucKey = (q: any): Rational => Rational.of(q.sinSign * q.sn, q.c);
const s2Uc = {
  flip: (q: any) => Rational.of(-q.sinSign * q.sn, q.c),
  given: (q: any) => Rational.of(q.cosSign * q.cn, q.c),
  tan: (q: any) => Rational.of(q.sinSign * q.sn, q.cosSign * q.cn),
  recip: (q: any) => Rational.of(q.c, q.sinSign * q.sn),
  adj: (q: any) => Rational.of(q.sinSign * q.cn, q.c)
};
const s2Id = {
  notSq: (q: any) => Rational.of(q.cn, q.c),
  oneMinus: (q: any) => Rational.of(q.c - q.sn, q.c),
  sinSq: (q: any) => Rational.of(q.sn * q.sn, q.c * q.c),
  plus: (q: any) => Rational.of(q.c * q.c + q.sn * q.sn, q.c * q.c)
};
const s2Co = { same: (q: any) => q.th, supp: (q: any) => 180 - q.th, plus: (q: any) => 90 + q.th, comp2: (q: any) => ne(90 - 2 * q.th > 0 ? 90 - 2 * q.th : null, 90 - q.th) };
const QUAD: Record<string, { cs: number; ss: number; name: string }> = { II: { cs: -1, ss: 1, name: "II" }, III: { cs: -1, ss: -1, name: "III" }, IV: { cs: 1, ss: -1, name: "IV" } };

export const u6s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ A: rng.int(20, 60), B: rng.int(40, 85), a: rng.int(5, 30) }), (q) => {
        if (q.A + q.B >= 170 || q.A === q.B || 180 - q.A - q.B === q.B || 180 - q.A - q.B === q.A) return null;
        return textDraft({
          variant: "sines", level: 3, steps: 2, closer: "which", noteGiven: true, kind: "latex", keyText: sinKey(q), params: q, errs: s2Sin,
          specs: [
            { why: "inv", tag: "law_choice_wrong", trace: "Put the sines in the wrong places in the proportion.", recipe: "inverted" },
            { why: "prod", tag: "law_choice_wrong", trace: "Multiplied the sines instead of forming a ratio.", recipe: "wrong-operation" },
            { why: "cos", tag: "law_choice_wrong", trace: "Used cosines in the law of sines.", recipe: "rule-almost-right" },
            { why: "third", tag: "law_choice_wrong", trace: "Used the third angle instead of angle $A$.", recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, angle $A$ measures $${q.A}^\\circ$, angle $B$ measures $${q.B}^\\circ$, and side $a$, opposite angle $A$, has length ${q.a}. Which of the following expressions gives the length of side $b$? ${lawNote}`,
          solution: [
            { latex: `\\frac{\\sin ${q.A}^\\circ}{${q.a}} = \\frac{\\sin ${q.B}^\\circ}{b}`, annotation: "Each side pairs with the sine of its opposite angle." },
            { latex: `b = ${sinKey(q)}`, annotation: "Solve for $b$." }
          ],
          hints: ["Pair side $a$ with angle $A$ and side $b$ with angle $B$."]
        });
      }, { A: 40, B: 65, a: 12 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(4, 20), b: rng.int(4, 20), C: rng.int(25, 125) }), (q) => {
        if (q.a === q.b) return null;
        return textDraft({
          variant: "cosines", level: 3, steps: 2, closer: "which", noteGiven: true, kind: "latex", keyText: cosKey(q), params: q, errs: s2Cos,
          specs: [
            { why: "plus", tag: "law_choice_wrong", trace: "Used a plus sign in front of the cosine term.", recipe: "sign-slip" },
            { why: "noRoot", tag: "law_choice_wrong", trace: "Found $c^2$ and left out the square root.", recipe: "stop-early" },
            { why: "noCos", tag: "law_choice_wrong", trace: "Dropped the cosine from the last term.", recipe: "missing-term" },
            { why: "pyth", tag: "law_choice_wrong", trace: "Used the Pythagorean theorem for a triangle that is not a right triangle.", recipe: "overgeneralize" }
          ],
          stem: `In triangle $ABC$, sides $a$ and $b$ have lengths ${q.a} and ${q.b}, and the angle between them, angle $C$, measures $${q.C}^\\circ$. Which of the following expressions gives the length of side $c$? ${lawNote}`,
          solution: [
            { latex: `c^2 = ${q.a}^2 + ${q.b}^2 - 2(${q.a})(${q.b})\\cos ${q.C}^\\circ`, annotation: "The law of cosines applies because two sides and the angle between them are known." },
            { latex: `c = ${cosKey(q)}`, annotation: "Take the square root." }
          ],
          hints: ["Two sides and the included angle call for the law of cosines."]
        });
      }, { a: 7, b: 9, C: 50 });
    }
    if (which === 2) {
      return attempt(() => ({ t: rng.int(0, 3), qd: rng.pick(["II", "III", "IV"]) }), (z) => {
        const T = SC[z.t]!;
        const Q = QUAD[z.qd]!;
        const swap = rng.int(0, 1) === 1;
        const q = { sn: swap ? T[0] : T[1], cn: swap ? T[1] : T[0], c: T[2], cosSign: Q.cs, sinSign: Q.ss, quad: Q.name };
        const key = ucKey(q);
        return numDraft({
          variant: "unitCircle", level: 4, steps: 2, closer: "value", key, params: q, errs: s2Uc,
          specs: [
            { why: "flip", tag: "law_choice_wrong", trace: "Used the wrong sign for the quadrant.", recipe: "sign-slip" },
            { why: "given", tag: "wrong_target_quantity", trace: "Reported the cosine that was given.", recipe: "read-input" },
            { why: "tan", tag: "wrong_target_quantity", trace: "Found the tangent instead of the sine.", recipe: "wrong-operation" },
            { why: "recip", tag: "law_choice_wrong", trace: "Reported the reciprocal of the sine.", recipe: "inverted" },
            { why: "adj", tag: "law_choice_wrong", trace: "Used the cosine's size with the sine's sign.", recipe: "wrong-side" }
          ],
          stem: `Angle $\\theta$ is in Quadrant ${q.quad}, and $\\cos\\theta = ${tex(Rational.of(q.cosSign * q.cn, q.c))}$. What is the value of $\\sin\\theta$?`,
          solution: [
            { latex: `\\sin^2\\theta = 1 - \\left(${tex(Rational.of(q.cn, q.c))}\\right)^2 = ${tex(Rational.of(q.sn * q.sn, q.c * q.c))}`, annotation: "Use $\\sin^2\\theta + \\cos^2\\theta = 1$." },
            { latex: `\\sin\\theta = ${tex(key)}`, annotation: `Sine is ${q.sinSign > 0 ? "positive" : "negative"} in Quadrant ${q.quad}.` }
          ],
          hints: ["Find the size of the sine, then choose the sign from the quadrant."]
        });
      }, { t: 0, qd: "II" });
    }
    if (which === 3) {
      return attempt(() => ({ t: rng.int(0, 3) }), (z) => {
        const T = SC[z.t]!;
        const swap = rng.int(0, 1) === 1;
        const q = { sn: swap ? T[0] : T[1], cn: swap ? T[1] : T[0], c: T[2] };
        const key = Rational.of(q.cn * q.cn, q.c * q.c);
        return numDraft({
          variant: "identity", level: 3, steps: 2, closer: "value", key, params: q, errs: s2Id,
          specs: [
            { why: "notSq", tag: "answered_intermediate_value", trace: "Found $\\cos\\theta$ and did not square it.", recipe: "stop-early" },
            { why: "oneMinus", tag: "law_choice_wrong", trace: "Subtracted $\\sin\\theta$ from 1 instead of $\\sin^2\\theta$.", recipe: "not-powered" },
            { why: "sinSq", tag: "wrong_target_quantity", trace: "Reported $\\sin^2\\theta$.", recipe: "read-input" },
            { why: "plus", tag: "law_choice_wrong", trace: "Added $\\sin^2\\theta$ to 1.", recipe: "sign-slip" }
          ],
          stem: `For an acute angle $\\theta$, $\\sin\\theta = ${tex(Rational.of(q.sn, q.c))}$. What is the value of $\\cos^2\\theta$?`,
          solution: [{ latex: `\\cos^2\\theta = 1 - \\sin^2\\theta = 1 - ${tex(Rational.of(q.sn * q.sn, q.c * q.c))} = ${tex(key)}`, annotation: "Use $\\sin^2\\theta + \\cos^2\\theta = 1$." }],
          hints: ["Square the sine before subtracting from 1."]
        });
      }, { t: 0 });
    }
    return attempt(() => ({ th: rng.int(8, 82) }), (q) => numDraft({
      variant: "cofunction", level: 2, steps: 1, closer: "value", key: 90 - q.th, params: q, errs: s2Co,
      specs: [
        { why: "same", tag: "law_choice_wrong", trace: "Matched sine and cosine of the same angle.", recipe: "read-input" },
        { why: "supp", tag: "law_choice_wrong", trace: "Used 180° instead of 90°.", recipe: "wrong-base" },
        { why: "plus", tag: "law_choice_wrong", trace: "Added 90° instead of subtracting.", recipe: "sign-slip" },
        { why: "comp2", tag: "law_choice_wrong", trace: "Subtracted twice the angle from 90°.", recipe: "wrong-operation" }
      ],
      stem: `If $\\sin ${q.th}^\\circ = \\cos x^\\circ$, where $0 < x < 90$, what is the value of $x$?`,
      solution: [{ latex: `x = 90 - ${q.th} = ${90 - q.th}`, annotation: "The sine of an angle equals the cosine of its complement." }],
      hints: ["Sine and cosine of complementary angles are equal."]
    }), { th: 25 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "sines") return keyText === sinKey(q) && tracesMatch(p, s2Sin);
    if (variant === "cosines") return keyText === cosKey(q) && tracesMatch(p, s2Cos);
    if (variant === "unitCircle") return q.sn * q.sn + q.cn * q.cn === q.c * q.c && keyText === tex(ucKey(q)) && tracesMatch(p, s2Uc);
    if (variant === "identity") return q.sn * q.sn + q.cn * q.cn === q.c * q.c && keyText === tex(Rational.of(q.cn * q.cn, q.c * q.c)) && tracesMatch(p, s2Id);
    return key === 90 - q.th && tracesMatch(p, s2Co);
  }
};

/* ---------- U6.S3 · trig graphs: amplitude, period, midline ---------- */

const periodKey = (B: number): string => {
  const g = B % 2 === 0 ? 2 : 1;
  const n = 2 / g, d = B / g;
  const top = n === 1 ? "\\pi" : `${n}\\pi`;
  return d === 1 ? top : `\\frac{${top}}{${d}}`;
};
const s3Per = {
  mult: (q: any) => `${2 * q.B}\\pi`,
  flip: (q: any) => `\\frac{${q.B}}{2\\pi}`,
  noTwo: (q: any) => (q.B === 2 ? `\\frac{\\pi}{2}` : `\\frac{\\pi}{${q.B}}`),
  b: (q: any) => `${q.B}\\pi`
};
const s3Amp = { range: (q: any) => q.M - q.m, max: (q: any) => q.M, mid: (q: any) => (q.M + q.m) / 2, sum: (q: any) => q.M + q.m, min: (q: any) => q.m };
const s3Mid = { halfMid: (q: any) => exact(q.M + q.m, 4), amp: (q: any) => (q.M - q.m) / 2, range: (q: any) => q.M - q.m, max: (q: any) => q.M, sum: (q: any) => q.M + q.m, min: (q: any) => q.m };
const s3Max = { amp: (q: any) => Math.abs(q.A), d: (q: any) => q.D, ad: (q: any) => q.A * q.D, minus: (q: any) => Math.abs(q.A) - q.D, ab: (q: any) => Math.abs(q.A) + q.B };

export const u6s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ A: nonzero(-5, 5, rng), B: rng.int(2, 6), D: rng.int(-3, 4) }), (q) => {
        const key = periodKey(q.B);
        return textDraft({
          variant: "period", level: 2, steps: 1, closer: "what", kind: "latex", keyText: key, params: q, errs: s3Per,
          specs: [
            { why: "mult", tag: "amplitude_period_swap", trace: "Multiplied $2\\pi$ by $B$ instead of dividing.", recipe: "inverted" },
            { why: "flip", tag: "amplitude_period_swap", trace: "Divided $B$ by $2\\pi$.", recipe: "wrong-side" },
            { why: "noTwo", tag: "amplitude_period_swap", trace: "Used $\\pi$ instead of $2\\pi$ in the numerator.", recipe: "missing-term" },
            { why: "b", tag: "amplitude_period_swap", trace: "Multiplied $B$ by $\\pi$.", recipe: "wrong-operation" }
          ],
          stem: `What is the period, in radians, of the function $y = ${q.A === 1 ? "" : q.A === -1 ? "-" : q.A}\\sin(${q.B}x)${q.D === 0 ? "" : ` ${q.D < 0 ? "-" : "+"} ${Math.abs(q.D)}`}$?`,
          solution: [{ latex: `\\frac{2\\pi}{${q.B}} = ${key}`, annotation: "The period of $\\sin(Bx)$ is $2\\pi$ divided by $|B|$." }],
          hints: ["$A$ stretches the graph up and down; $B$ squeezes it left and right."]
        });
      }, { A: 3, B: 2, D: 1 });
    }
    if (which === 1) {
      return attempt(() => ({ M: rng.int(2, 12), m: rng.int(-8, 1) }), (q) => {
        if ((q.M - q.m) % 2 !== 0 || q.M - q.m < 4) return null;
        const key = (q.M - q.m) / 2;
        return numDraft({
          variant: "amplitude", level: 2, steps: 1, closer: "what", key, params: q, errs: s3Amp,
          specs: [
            { why: "range", tag: "amplitude_period_swap", trace: "Reported the full distance from minimum to maximum.", recipe: "stop-early" },
            { why: "max", tag: "amplitude_period_swap", trace: "Reported the maximum value.", recipe: "read-input" },
            { why: "mid", tag: "amplitude_period_swap", trace: "Reported the midline instead of the amplitude.", recipe: "wrong-side" },
            { why: "sum", tag: "amplitude_period_swap", trace: "Added the maximum and minimum.", recipe: "wrong-operation" },
            { why: "min", tag: "amplitude_period_swap", trace: "Reported the minimum value.", recipe: "wrong-base" }
          ],
          stem: `The function $f(x) = a\\sin(bx) + d$, where $a$ is positive, has a maximum value of ${q.M} and a minimum value of ${q.m}. What is the amplitude of the function?`,
          solution: [{ latex: `\\frac{${q.M} - (${q.m})}{2} = ${key}`, annotation: "The amplitude is half the distance from the minimum to the maximum." }],
          hints: ["The amplitude is measured from the midline to the peak."]
        });
      }, { M: 7, m: -1 });
    }
    if (which === 2) {
      return attempt(() => ({ M: rng.int(2, 12), m: rng.int(-8, 1) }), (q) => {
        if ((q.M + q.m) % 2 !== 0 || q.M - q.m < 4) return null;
        const key = (q.M + q.m) / 2;
        return numDraft({
          variant: "midline", level: 2, steps: 1, closer: "what", key, params: q, errs: s3Mid,
          specs: [
            { why: "amp", tag: "amplitude_period_swap", trace: "Reported the amplitude instead of the midline.", recipe: "wrong-side" },
            { why: "range", tag: "amplitude_period_swap", trace: "Reported the full distance from minimum to maximum.", recipe: "stop-early" },
            { why: "max", tag: "amplitude_period_swap", trace: "Reported the maximum value.", recipe: "read-input" },
            { why: "sum", tag: "amplitude_period_swap", trace: "Added the maximum and minimum and did not halve.", recipe: "wrong-operation" },
            { why: "min", tag: "amplitude_period_swap", trace: "Reported the minimum value.", recipe: "wrong-base" },
            { why: "halfMid", tag: "amplitude_period_swap", trace: "Halved the midline.", recipe: "scale-unit" }
          ],
          stem: `The graph of $y = \\cos x$ is transformed to a new graph whose maximum value is ${q.M} and whose minimum value is ${q.m}. What is the equation of the midline of the new graph, written as $y = k$? What is the value of $k$?`.replace("What is the equation of the midline of the new graph, written as $y = k$? What is the value of $k$?", "The midline of the new graph is the line $y = k$. What is the value of $k$?"),
          solution: [{ latex: `\\frac{${q.M} + (${q.m})}{2} = ${key}`, annotation: "The midline is halfway between the maximum and the minimum." }],
          hints: ["The midline is the average of the maximum and minimum."]
        });
      }, { M: 6, m: 2 });
    }
    return attempt(() => ({ A: nonzero(-6, 6, rng), B: rng.int(2, 5), D: nonzero(-5, 6, rng) }), (q) => {
      const key = Math.abs(q.A) + q.D;
      return numDraft({
        variant: "max", level: 3, steps: 2, closer: "what", key, params: q, errs: s3Max,
        specs: [
          { why: "amp", tag: "amplitude_period_swap", trace: "Reported the amplitude and ignored the vertical shift.", recipe: "stop-early" },
          { why: "d", tag: "amplitude_period_swap", trace: "Reported the vertical shift.", recipe: "read-input" },
          { why: "ad", tag: "amplitude_period_swap", trace: "Multiplied the amplitude by the vertical shift.", recipe: "wrong-operation" },
          { why: "minus", tag: "amplitude_period_swap", trace: "Subtracted the vertical shift from the amplitude.", recipe: "sign-slip" },
          { why: "ab", tag: "amplitude_period_swap", trace: "Added the amplitude and the frequency.", recipe: "wrong-base" }
        ],
        stem: `What is the maximum value of the function $f(x) = ${q.A}\\cos(${q.B}x) ${q.D < 0 ? "-" : "+"} ${Math.abs(q.D)}$?`,
        solution: [
          { latex: `|${q.A}| = ${Math.abs(q.A)}`, annotation: "The cosine part ranges from $-|A|$ to $|A|$." },
          { latex: `${Math.abs(q.A)} + (${q.D}) = ${key}`, annotation: "The vertical shift moves the whole range." }
        ],
        hints: ["The maximum is the midline plus the amplitude."]
      });
    }, { A: -3, B: 2, D: 4 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "period") return keyText === periodKey(q.B) && tracesMatch(p, s3Per);
    if (variant === "amplitude") return key === (q.M - q.m) / 2 && tracesMatch(p, s3Amp);
    if (variant === "midline") return key === (q.M + q.m) / 2 && tracesMatch(p, s3Mid);
    return key === Math.abs(q.A) + q.D && tracesMatch(p, s3Max);
  }
};

/* ---------- U6.S4 · vectors and matrices ---------- */

const s4Mag = { legGap: (q: any) => Math.abs(Math.abs(q.dx) - Math.abs(q.dy)) || null, dbl: (q: any) => 2 * (Math.abs(q.dx) + Math.abs(q.dy)), sum: (q: any) => Math.abs(q.dx) + Math.abs(q.dy), sq: (q: any) => q.dx * q.dx + q.dy * q.dy, longer: (q: any) => Math.max(Math.abs(q.dx), Math.abs(q.dy)), shorter: (q: any) => Math.min(Math.abs(q.dx), Math.abs(q.dy)) };
const s4Eq = { pos: (q: any) => q.a + q.b + q.c + q.d, xOnly: (q: any) => -(q.a + q.c), yOnly: (q: any) => -(q.b + q.d), diff: (q: any) => -(q.a + q.c) + (q.b + q.d) };
const s4Det = { plus: (q: any) => q.a * q.d + q.b * q.c, rev: (q: any) => q.b * q.c - q.a * q.d, cols: (q: any) => q.a * q.c - q.b * q.d, rows: (q: any) => q.a * q.b - q.c * q.d, diag: (q: any) => q.a * q.d };
const dimKey = (q: any): string => `${q.m} \\times ${q.p}`;
const s4Dim = {
  outer: (q: any) => `${q.m} \\times ${q.n}`,
  inner: (q: any) => `${q.n} \\times ${q.n}`,
  second: (q: any) => `${q.n} \\times ${q.p}`,
  flip: (q: any) => `${q.p} \\times ${q.m}`
};
const pr = (x: number, y: number): string => `(${x}, ${y})`;

export const u6s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ t: rng.int(0, TRIPLES.length - 1), m: rng.int(1, 2), x1: rng.int(-6, 4), y1: rng.int(-6, 4), sx: rng.pick([-1, 1]), sy: rng.pick([-1, 1]), swap: rng.int(0, 1) === 1 }), (z) => {
        const T = TRIPLES[z.t]!;
        const dx = (z.swap ? T[1] : T[0]) * z.m * z.sx, dy = (z.swap ? T[0] : T[1]) * z.m * z.sy;
        const key = T[2] * z.m;
        if (key > 60) return null;
        const q = { x1: z.x1, y1: z.y1, x2: z.x1 + dx, y2: z.y1 + dy, dx, dy };
        return numDraft({
          variant: "magnitude", level: 3, steps: 2, closer: "what", key, params: q, errs: s4Mag,
          specs: [
            { why: "sum", tag: "vector_component_slip", trace: "Added the absolute values of the components.", recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "Found the sum of the squares of the components and did not take the square root.", recipe: "stop-early" },
            { why: "longer", tag: "vector_component_slip", trace: "Reported the larger component.", recipe: "wrong-side" },
            { why: "shorter", tag: "vector_component_slip", trace: "Reported the smaller component.", recipe: "read-input" },
            { why: "legGap", tag: "vector_component_slip", trace: "Subtracted the two components.", recipe: "sign-slip" },
            { why: "dbl", tag: "vector_component_slip", trace: "Doubled the sum of the components.", recipe: "wrong-base" }
          ],
          stem: `What is the magnitude of the vector from point $P${pr(q.x1, q.y1)}$ to point $Q${pr(q.x2, q.y2)}$?`.replace("What is", "What is"),
          solution: [
            { latex: `\\langle ${dx}, ${dy} \\rangle`, annotation: "The components are the changes in $x$ and $y$." },
            { latex: `\\sqrt{${dx * dx} + ${dy * dy}} = ${key}`, annotation: "The magnitude is the length of the vector." }
          ],
          hints: ["Subtract the coordinates to get the components first."]
        });
      }, { t: 0, m: 1, x1: 1, y1: 2, sx: 1, sy: 1, swap: false });
    }
    if (which === 1) {
      return attempt(() => ({ a: nonzero(-9, 9, rng), b: nonzero(-9, 9, rng), c: nonzero(-9, 9, rng), d: nonzero(-9, 9, rng) }), (q) => {
        const key = -(q.a + q.b + q.c + q.d);
        if (key === 0) return null;
        return numDraft({
          variant: "equilibrium", level: 4, steps: 2, closer: "value", key, params: q, errs: s4Eq,
          specs: [
            { why: "pos", tag: "vector_component_slip", trace: "Added the components of the two known forces and did not reverse the sign.", recipe: "sign-slip" },
            { why: "xOnly", tag: "vector_component_slip", trace: "Found only the missing horizontal component.", recipe: "stop-early" },
            { why: "yOnly", tag: "vector_component_slip", trace: "Found only the missing vertical component.", recipe: "read-input" },
            { why: "diff", tag: "vector_component_slip", trace: "Subtracted the vertical components when combining.", recipe: "wrong-operation" }
          ],
          stem: `Three forces act on an object, and the object is in equilibrium. The first two forces are $\\langle ${q.a}, ${q.b} \\rangle$ and $\\langle ${q.c}, ${q.d} \\rangle$, and the third force is $\\langle x, y \\rangle$. What is the value of $x + y$?`,
          solution: [
            { latex: `${q.a} + ${par(q.c)} + x = 0, \\quad ${q.b} + ${par(q.d)} + y = 0`, annotation: "In equilibrium the forces add to the zero vector, component by component." },
            { latex: `x + y = ${-(q.a + q.c)} + ${par(-(q.b + q.d))} = ${key}`, annotation: "Solve each equation and add." }
          ],
          hints: ["Equilibrium means the sum of the forces is $\\langle 0, 0 \\rangle$."]
        });
      }, { a: 3, b: -2, c: 4, d: 5 });
    }
    if (which === 2) {
      return attempt(() => ({ a: nonzero(-7, 7, rng), b: nonzero(-7, 7, rng), c: nonzero(-7, 7, rng), d: nonzero(-7, 7, rng) }), (q) => {
        const key = q.a * q.d - q.b * q.c;
        if (key === 0) return null;
        return numDraft({
          variant: "determinant", level: 2, steps: 2, closer: "value", key, params: q, errs: s4Det,
          specs: [
            { why: "plus", tag: "vector_component_slip", trace: "Added the two products instead of subtracting.", recipe: "sign-slip" },
            { why: "rev", tag: "vector_component_slip", trace: "Subtracted the products in the wrong order.", recipe: "wrong-side" },
            { why: "cols", tag: "vector_component_slip", trace: "Multiplied down the columns instead of along the diagonals.", recipe: "wrong-operation" },
            { why: "rows", tag: "vector_component_slip", trace: "Multiplied along the rows instead of the diagonals.", recipe: "wrong-base" },
            { why: "diag", tag: "answered_intermediate_value", trace: "Found only the main diagonal's product.", recipe: "stop-early" }
          ],
          stem: `What is the value of the determinant of the matrix $\\begin{bmatrix} ${q.a} & ${q.b} \\\\ ${q.c} & ${q.d} \\end{bmatrix}$?`,
          solution: [{ latex: `(${q.a})(${q.d}) - (${q.b})(${q.c}) = ${key}`, annotation: "For a 2 × 2 matrix, the determinant is $ad - bc$." }],
          hints: ["Multiply the main diagonal and subtract the other diagonal's product."]
        });
      }, { a: 3, b: 2, c: 1, d: 4 });
    }
    return attempt(() => ({ m: rng.int(2, 5), n: rng.int(2, 5), p: rng.int(2, 5) }), (q) => {
      if (new Set([q.m, q.n, q.p]).size < 3) return null;
      return textDraft({
        variant: "dimension", level: 2, steps: 1, closer: "which", kind: "latex", keyText: dimKey(q), params: q, errs: s4Dim,
        specs: [
          { why: "outer", tag: "vector_component_slip", trace: "Kept the dimensions of the first matrix.", recipe: "stop-early" },
          { why: "inner", tag: "vector_component_slip", trace: "Used the matching inner dimension twice.", recipe: "wrong-base" },
          { why: "second", tag: "vector_component_slip", trace: "Kept the dimensions of the second matrix.", recipe: "read-input" },
          { why: "flip", tag: "vector_component_slip", trace: "Reversed the rows and columns.", recipe: "wrong-side" }
        ],
        stem: `Matrix $A$ has ${q.m} rows and ${q.n} columns, and matrix $B$ has ${q.n} rows and ${q.p} columns. Which of the following is the dimension, in rows $\\times$ columns, of the product $AB$?`,
        solution: [{ latex: dimKey(q), annotation: `The inner dimensions (${q.n} and ${q.n}) match and drop out; the product keeps the rows of $A$ and the columns of $B$.` }],
        hints: ["The product has the number of rows of $A$ and the number of columns of $B$."]
      });
    }, { m: 2, n: 3, p: 4 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "magnitude") return key * key === (q.x2 - q.x1) ** 2 + (q.y2 - q.y1) ** 2 && tracesMatch(p, s4Mag);
    if (variant === "equilibrium") return key === -(q.a + q.c) + -(q.b + q.d) && tracesMatch(p, s4Eq);
    if (variant === "determinant") return key === q.a * q.d - q.b * q.c && tracesMatch(p, s4Det);
    return keyText === dimKey(q) && tracesMatch(p, s4Dim);
  }
};
