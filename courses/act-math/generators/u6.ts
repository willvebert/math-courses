/** Unit 6 generators: solids, general trigonometry, trigonometric graphs, vectors and matrices. */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, textDraft } from "./build.ts";
import { TRIPLES, exact, nonzero, par, piText, sgn } from "./util.ts";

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
          { why: "diamAsR", tag: "diameter_used_as_radius", trace: `This uses ${2 * q.r} as the radius. That is the diameter.` },
          { why: "noThird", tag: "cone_forgot_one_third", trace: "This uses $4\\pi r^3$. The formula is $\\frac{4}{3}\\pi r^3$.", recipe: "missing-term" },
          { why: "area", tag: "wrong_target_quantity", trace: "This is the surface area of the sphere. The question asks for its volume.", recipe: "wrong-operation" },
          { why: "cube", tag: "wrong_target_quantity", trace: "This is the volume of the cube. The sphere does not fill the corners.", recipe: "read-input" }
        ],
        stem: `A sphere is inscribed in a cube with edge length ${2 * q.r}. What is the volume of the sphere?`,
        solution: [
              { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "The edge of the cube equals the diameter of the sphere. Divide by 2 to get the radius." },
              { latex: `\\frac{4}{3}\\pi r^3 = \\frac{4}{3}\\pi(${q.r})^3`, annotation: "Put the radius into the volume formula." },
              { latex: `\\frac{4}{3}\\pi(${q.r ** 3}) = ${piText((4 * q.r ** 3) / 3)}`, annotation: "Work out the power, and then multiply." }
            ],
        hints: ["The edge of the cube equals the diameter of the sphere.", `The sphere touches opposite faces of the cube, so it is ${2 * q.r} across. What is its radius?`]
      }), { r: 6 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(2, 9), h: rng.int(2, 12) }), (q) => {
        if ((q.r * q.r * q.h) % 3 !== 0) return null;
        return textDraft({
          variant: "cone", level: 3, steps: 2, closer: "what", kind: "latex", keyText: piText((q.r * q.r * q.h) / 3), params: q, errs: s1Cone,
          specs: [
            { why: "noThird", tag: "cone_forgot_one_third", trace: "This is the volume of a cylinder. A cone holds $\\frac{1}{3}$ as much." },
            { why: "diamAsR", tag: "diameter_used_as_radius", trace: `This uses ${2 * q.r} as the radius. That is the diameter.`, recipe: "radius-diameter" },
            { why: "twoThirds", tag: "cone_forgot_one_third", trace: "This uses $\\frac{2}{3}$. The formula has $\\frac{1}{3}$.", recipe: "rule-almost-right" },
            { why: "half", tag: "cone_forgot_one_third", trace: "This uses $\\frac{1}{2}$. The formula has $\\frac{1}{3}$.", recipe: "wrong-base" }
          ],
          stem: `A pile of gravel is in the shape of a cone with a base diameter of ${2 * q.r} feet and a height of ${q.h} feet. What is the volume, in cubic feet, of the pile?`,
          solution: [
              { latex: `r = ${2 * q.r} \\div 2 = ${q.r}`, annotation: "Divide the diameter by 2 to get the radius." },
              { latex: `\\frac{1}{3}\\pi r^2 h = \\frac{1}{3}\\pi(${q.r})^2(${q.h})`, annotation: "Put the radius and the height into the volume formula." },
              { latex: `\\frac{1}{3}\\pi(${q.r * q.r})(${q.h}) = ${piText((q.r * q.r * q.h) / 3)}`, annotation: "Work out the power, and then multiply." }
            ],
          hints: ["Use the radius, not the diameter, and remember the one third.", `The base is ${2 * q.r} feet across, so what is the radius? Then use $\\frac{1}{3}\\pi r^2 h$ with $h = ${q.h}$.`]
        });
      }, { r: 3, h: 4 });
    }
    if (which === 2) {
      return attempt(() => ({ m: rng.int(2, 40) }), (q) => numDraft({
        variant: "ratio", level: 2, steps: 1, closer: "value", key: q.m, params: q, errs: s1Rat,
        specs: [
          { why: "triple", tag: "cone_forgot_one_third", trace: "This multiplies by 3. The cone is smaller than the cylinder, so divide.", recipe: "inverted" },
          { why: "same", tag: "cone_forgot_one_third", trace: "This is the volume of the cylinder. The cone holds less.", recipe: "missing-term" },
          { why: "half", tag: "cone_forgot_one_third", trace: "This divides by 2. A cone holds $\\frac{1}{3}$ as much as the cylinder.", recipe: "wrong-base" },
          { why: "twoThirds", tag: "cone_forgot_one_third", trace: "This is the space in the cylinder that is left outside the cone.", recipe: "rule-almost-right" },
          { why: "halfM", tag: "cone_forgot_one_third", trace: "This divides by 6. A cone holds $\\frac{1}{3}$ as much as the cylinder.", recipe: "scale-unit" },
          { why: "thirdM", tag: "cone_forgot_one_third", trace: "This divides by 3 twice. A cone holds $\\frac{1}{3}$ as much as the cylinder.", recipe: "not-powered" }
        ],
        stem: `A right circular cylinder has a volume of ${3 * q.m} cubic inches. A right circular cone has the same base radius and the same height as the cylinder. What is the value of the cone's volume, in cubic inches?`.replace("What is the value of the cone's volume, in cubic inches?", "What is the value of the cone's volume, in cubic inches?"),
        solution: [
              { annotation: "The cone's formula, $\\frac{1}{3}\\pi r^2 h$, is $\\frac{1}{3}$ of the cylinder's formula, $\\pi r^2 h$." },
              { latex: `${3 * q.m} \\div 3 = ${q.m}`, annotation: "Take $\\frac{1}{3}$ of the cylinder's volume." }
            ],
        hints: ["Compare the cone and cylinder formulas.", `The formulas are $\\pi r^2 h$ for the cylinder and $\\frac{1}{3}\\pi r^2 h$ for the cone. So what do you do to ${3 * q.m}?`]
      }), { m: 12 });
    }
    return attempt(() => ({ l: rng.int(2, 9), w: rng.int(2, 9), h: rng.int(2, 9) }), (q) => {
      if (new Set([q.l, q.w, q.h]).size < 3) return null;
      const key = 2 * (q.l * q.w + q.l * q.h + q.w * q.h);
      return numDraft({
        variant: "surface", level: 2, steps: 2, closer: "what", noteGiven: true, key, params: q, errs: s1Box,
        specs: [
          { why: "vol", tag: "wrong_target_quantity", trace: `This is $${q.l} \\times ${q.w} \\times ${q.h}$, the volume. The question asks for the surface area.` },
          { why: "noTwo", tag: "composite_area_double_count", trace: "This counts only one face of each pair. Every face has a matching face across from it.", recipe: "missing-term" },
          { why: "edges", tag: "wrong_target_quantity", trace: "This is the total length of the 12 edges. The question asks for the area of the faces.", recipe: "wrong-operation" },
          { why: "sum", tag: "composite_area_double_count", trace: `This doubles $${q.l} + ${q.w} + ${q.h}$. The area of a face comes from multiplying two of the lengths.`, recipe: "wrong-base" },
          { why: "oneFace", tag: "answered_intermediate_value", trace: "This is only the top and the bottom. Add the other four faces.", recipe: "stop-early" },
          { why: "dupFace", tag: "composite_area_double_count", trace: "This counts the top and the bottom twice.", recipe: "scale-unit" },
          { why: "faces3", tag: "composite_area_double_count", trace: "This counts three faces of each size. A box has two of each.", recipe: "rule-almost-right" }
        ],
        stem: `A rectangular box has a length of ${q.l} inches, a width of ${q.w} inches and a height of ${q.h} inches. What is the surface area, in square inches, of the box? ${noteBox}`,
        solution: [
              { latex: `2(${q.l})(${q.w}) + 2(${q.l})(${q.h}) + 2(${q.w})(${q.h})`, annotation: "Put the three measurements into the formula in the note." },
              { latex: `${2 * q.l * q.w} + ${2 * q.l * q.h} + ${2 * q.w * q.h} = ${key}`, annotation: "Multiply. Each part is a pair of matching faces." }
            ],
        hints: ["The formula is in the note: substitute carefully.", `Use $l = ${q.l}$, $w = ${q.w}$ and $h = ${q.h}$ in the note. The first part is $2(${q.l})(${q.w})$. What are the other two?`]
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
            { why: "inv", tag: "law_choice_wrong", trace: `This switches the two sines. Side $b$ goes with $\\sin ${q.B}^\\circ$, so that sine belongs on top.`, recipe: "inverted" },
            { why: "prod", tag: "law_choice_wrong", trace: `This multiplies by $\\sin ${q.A}^\\circ$. To get $b$ alone, divide by it.`, recipe: "wrong-operation" },
            { why: "cos", tag: "law_choice_wrong", trace: "This uses cosines. The law of sines in the note uses sines.", recipe: "rule-almost-right" },
            { why: "third", tag: "law_choice_wrong", trace: `This uses the third angle, ${180 - q.A - q.B}°. Side $a$ is across from the ${q.A}° angle.`, recipe: "wrong-side" }
          ],
          stem: `In triangle $ABC$, angle $A$ measures $${q.A}^\\circ$, angle $B$ measures $${q.B}^\\circ$, and side $a$, opposite angle $A$, has length ${q.a}. Which of the following expressions gives the length of side $b$? ${lawNote}`,
          solution: [
              { latex: `\\frac{\\sin ${q.A}^\\circ}{${q.a}} = \\frac{\\sin ${q.B}^\\circ}{b}`, annotation: "Each side goes with the angle across from it." },
              { latex: `b \\sin ${q.A}^\\circ = ${q.a}\\sin ${q.B}^\\circ`, annotation: "Cross-multiply." },
              { latex: `b = ${sinKey(q)}`, annotation: `Divide both sides by $\\sin ${q.A}^\\circ$.` }
            ],
          hints: ["Pair side $a$ with angle $A$ and side $b$ with angle $B$.", `Side $a = ${q.a}$ is across from $${q.A}^\\circ$, and side $b$ is across from $${q.B}^\\circ$. Put those four into $\\frac{\\sin A}{a} = \\frac{\\sin B}{b}$.`]
        });
      }, { A: 40, B: 65, a: 12 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(4, 20), b: rng.int(4, 20), C: rng.int(25, 125) }), (q) => {
        if (q.a === q.b) return null;
        return textDraft({
          variant: "cosines", level: 3, steps: 2, closer: "which", noteGiven: true, kind: "latex", keyText: cosKey(q), params: q, errs: s2Cos,
          specs: [
            { why: "plus", tag: "law_choice_wrong", trace: "This adds the last term. The law of cosines subtracts it.", recipe: "sign-slip" },
            { why: "noRoot", tag: "law_choice_wrong", trace: "This is $c^2$. Take the square root to get $c$.", recipe: "stop-early" },
            { why: "noCos", tag: "law_choice_wrong", trace: `This leaves out $\\cos ${q.C}^\\circ$ from the last term.`, recipe: "missing-term" },
            { why: "pyth", tag: "law_choice_wrong", trace: `This uses the Pythagorean theorem, which works only when the angle is 90°. Angle $C$ is ${q.C}°.`, recipe: "overgeneralize" }
          ],
          stem: `In triangle $ABC$, sides $a$ and $b$ have lengths ${q.a} and ${q.b}, and the angle between them, angle $C$, measures $${q.C}^\\circ$. Which of the following expressions gives the length of side $c$? ${lawNote}`,
          solution: [
              { latex: `c^2 = ${q.a}^2 + ${q.b}^2 - 2(${q.a})(${q.b})\\cos ${q.C}^\\circ`, annotation: "Two sides and the angle between them are known, so use the law of cosines from the note." },
              { latex: `c^2 = ${q.a * q.a} + ${q.b * q.b} - 2(${q.a})(${q.b})\\cos ${q.C}^\\circ`, annotation: "Square the two sides." },
              { latex: `c = ${cosKey(q)}`, annotation: "Take the square root." }
            ],
          hints: ["Two sides and the included angle call for the law of cosines.", `In $c^2 = a^2 + b^2 - 2ab\\cos C$, use $a = ${q.a}$, $b = ${q.b}$ and $C = ${q.C}^\\circ$. What is the last step to get $c$?`]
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
            { why: "flip", tag: "law_choice_wrong", trace: `This has the wrong sign. Check whether sine is positive or negative in Quadrant ${q.quad}.`, recipe: "sign-slip" },
            { why: "given", tag: "wrong_target_quantity", trace: "This is $\\cos\\theta$, which the question gives.", recipe: "read-input" },
            { why: "tan", tag: "wrong_target_quantity", trace: "This is $\\tan\\theta$. The question asks for $\\sin\\theta$.", recipe: "wrong-operation" },
            { why: "recip", tag: "law_choice_wrong", trace: "This fraction is upside down. The value of sine is always from $-1$ to 1.", recipe: "inverted" },
            { why: "adj", tag: "law_choice_wrong", trace: `This uses ${q.cn}, the side that goes with cosine. Sine uses the other side.`, recipe: "wrong-side" }
          ],
          stem: `Angle $\\theta$ is in Quadrant ${q.quad}, and $\\cos\\theta = ${tex(Rational.of(q.cosSign * q.cn, q.c))}$. What is the value of $\\sin\\theta$?`,
          solution: [
              { latex: `\\sin^2\\theta = 1 - \\left(${tex(Rational.of(q.cosSign * q.cn, q.c))}\\right)^2`, annotation: "Use $\\sin^2\\theta + \\cos^2\\theta = 1$." },
              { latex: `\\sin^2\\theta = 1 - ${tex(Rational.of(q.cn * q.cn, q.c * q.c))} = ${tex(Rational.of(q.sn * q.sn, q.c * q.c))}`, annotation: "Square, and then subtract." },
              { latex: `\\sin\\theta = ${tex(key)}`, annotation: `Take the square root. Sine is ${q.sinSign > 0 ? 'positive' : 'negative'} in Quadrant ${q.quad}.` }
            ],
          hints: ["Find the size of the sine, then choose the sign from the quadrant.", `Draw a right triangle with a side of ${q.cn} and a hypotenuse of ${q.c}. How long is the other side? Is sine positive or negative in Quadrant ${q.quad}?`]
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
            { why: "notSq", tag: "answered_intermediate_value", trace: "This is $\\cos\\theta$. The question asks for $\\cos^2\\theta$.", recipe: "stop-early" },
            { why: "oneMinus", tag: "law_choice_wrong", trace: "This subtracts $\\sin\\theta$ from 1. Square the sine first.", recipe: "not-powered" },
            { why: "sinSq", tag: "wrong_target_quantity", trace: "This is $\\sin^2\\theta$. Subtract it from 1.", recipe: "read-input" },
            { why: "plus", tag: "law_choice_wrong", trace: "This adds $\\sin^2\\theta$ to 1. The two squares add to 1, so subtract.", recipe: "sign-slip" }
          ],
          stem: `For an acute angle $\\theta$, $\\sin\\theta = ${tex(Rational.of(q.sn, q.c))}$. What is the value of $\\cos^2\\theta$?`,
          solution: [
              { latex: `\\sin^2\\theta = \\left(${tex(Rational.of(q.sn, q.c))}\\right)^2 = ${tex(Rational.of(q.sn * q.sn, q.c * q.c))}`, annotation: "Square the sine." },
              { latex: `\\cos^2\\theta = 1 - ${tex(Rational.of(q.sn * q.sn, q.c * q.c))} = ${tex(key)}`, annotation: "Use $\\sin^2\\theta + \\cos^2\\theta = 1$. Subtract $\\sin^2\\theta$ from 1." }
            ],
          hints: ["Square the sine before subtracting from 1.", `Square the sine first: what is $\\left(${tex(Rational.of(q.sn, q.c))}\\right)^2$? Then use $\\sin^2\\theta + \\cos^2\\theta = 1$.`]
        });
      }, { t: 0 });
    }
    return attempt(() => ({ th: rng.int(8, 82) }), (q) => numDraft({
      variant: "cofunction", level: 2, steps: 1, closer: "value", key: 90 - q.th, params: q, errs: s2Co,
      specs: [
        { why: "same", tag: "law_choice_wrong", trace: `This uses the same angle, ${q.th}°. Sine and cosine match for two angles that add to 90°.`, recipe: "read-input" },
        { why: "supp", tag: "law_choice_wrong", trace: "This subtracts from 180°. The two angles add to 90°.", recipe: "wrong-base" },
        { why: "plus", tag: "law_choice_wrong", trace: `This adds 90° and ${q.th}°. The two angles add to 90°, so subtract.`, recipe: "sign-slip" },
        { why: "comp2", tag: "law_choice_wrong", trace: `This subtracts ${q.th} twice. Subtract it from 90 once.`, recipe: "wrong-operation" }
      ],
      stem: `If $\\sin ${q.th}^\\circ = \\cos x^\\circ$, where $0 < x < 90$, what is the value of $x$?`,
      solution: [
              { latex: `${q.th} + x = 90`, annotation: "The sine of an acute angle equals the cosine of the other acute angle in the same right triangle. Those two angles add to 90°." },
              { latex: `x = 90 - ${q.th} = ${90 - q.th}`, annotation: `Subtract ${q.th} from both sides.` }
            ],
      hints: ["Sine and cosine of complementary angles are equal.", `The two acute angles of a right triangle add to 90°. If one is ${q.th}°, what is the other?`]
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
            { why: "mult", tag: "amplitude_period_swap", trace: `This multiplies $2\\pi$ by ${q.B}. The ${q.B} makes the graph repeat sooner, so divide.`, recipe: "inverted" },
            { why: "flip", tag: "amplitude_period_swap", trace: `This fraction is upside down. Divide $2\\pi$ by ${q.B}.`, recipe: "wrong-side" },
            { why: "noTwo", tag: "amplitude_period_swap", trace: `This divides $\\pi$ by ${q.B}. The sine repeats every $2\\pi$.`, recipe: "missing-term" },
            { why: "b", tag: "amplitude_period_swap", trace: `This multiplies $\\pi$ by ${q.B}. Divide $2\\pi$ by ${q.B} instead.`, recipe: "wrong-operation" }
          ],
          stem: `What is the period, in radians, of the function $y = ${q.A === 1 ? "" : q.A === -1 ? "-" : q.A}\\sin(${q.B}x)${q.D === 0 ? "" : ` ${q.D < 0 ? "-" : "+"} ${Math.abs(q.D)}`}$?`,
          solution: [
              { latex: `${q.B}x = 2\\pi`, annotation: `The graph of $\\sin x$ repeats every $2\\pi$. So this graph repeats when $${q.B}x$ grows by $2\\pi$.` },
              { latex: `x = ${key}`, annotation: `Divide both sides by ${q.B}.` }
            ],
          hints: ["$A$ stretches the graph up and down; $B$ squeezes it left and right.", `The sine repeats each time the part in parentheses, $${q.B}x$, grows by $2\\pi$. How much does $x$ have to grow?`]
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
            { why: "range", tag: "amplitude_period_swap", trace: "This is the whole distance from the minimum to the maximum. The amplitude is half of it.", recipe: "stop-early" },
            { why: "max", tag: "amplitude_period_swap", trace: "This is the maximum value. The amplitude is measured from the middle of the graph, not from 0.", recipe: "read-input" },
            { why: "mid", tag: "amplitude_period_swap", trace: "This is the height of the midline. The amplitude is a distance from it.", recipe: "wrong-side" },
            { why: "sum", tag: "amplitude_period_swap", trace: "This adds the maximum and the minimum. Subtract to find the distance between them.", recipe: "wrong-operation" },
            { why: "min", tag: "amplitude_period_swap", trace: "This is the minimum value, not a distance.", recipe: "wrong-base" }
          ],
          stem: `The function $f(x) = a\\sin(bx) + d$, where $a$ is positive, has a maximum value of ${q.M} and a minimum value of ${q.m}. What is the amplitude of the function?`,
          solution: [
              { latex: `${q.M} - ${par(q.m)} = ${q.M - q.m}`, annotation: "Find the distance from the minimum to the maximum." },
              { latex: `${q.M - q.m} \\div 2 = ${key}`, annotation: "The amplitude is half of that distance." }
            ],
          hints: ["The amplitude is measured from the midline to the peak.", `How far is it from ${q.m} up to ${q.M}? The amplitude is half of that distance.`]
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
            { why: "amp", tag: "amplitude_period_swap", trace: "This is the amplitude, the distance from the midline to the maximum.", recipe: "wrong-side" },
            { why: "range", tag: "amplitude_period_swap", trace: "This is the whole distance from the minimum to the maximum.", recipe: "stop-early" },
            { why: "max", tag: "amplitude_period_swap", trace: "This is the maximum value, the top of the graph.", recipe: "read-input" },
            { why: "sum", tag: "amplitude_period_swap", trace: "This adds the maximum and the minimum. Divide by 2 to get the height halfway between them.", recipe: "wrong-operation" },
            { why: "min", tag: "amplitude_period_swap", trace: "This is the minimum value, the bottom of the graph.", recipe: "wrong-base" },
            { why: "halfMid", tag: "amplitude_period_swap", trace: `This divides $${q.M} + ${par(q.m)}$ by 4. Divide by 2.`, recipe: "scale-unit" }
          ],
          stem: `The graph of $y = \\cos x$ is transformed to a new graph whose maximum value is ${q.M} and whose minimum value is ${q.m}. What is the equation of the midline of the new graph, written as $y = k$? What is the value of $k$?`.replace("What is the equation of the midline of the new graph, written as $y = k$? What is the value of $k$?", "The midline of the new graph is the line $y = k$. What is the value of $k$?"),
          solution: [
              { latex: `${q.M} + ${par(q.m)} = ${q.M + q.m}`, annotation: "The midline is halfway between the maximum and the minimum. Add them." },
              { latex: `k = ${q.M + q.m} \\div 2 = ${key}`, annotation: "Divide by 2." }
            ],
          hints: ["The midline is the average of the maximum and minimum.", `The midline is halfway between ${q.m} and ${q.M}. What is their average?`]
        });
      }, { M: 6, m: 2 });
    }
    return attempt(() => ({ A: nonzero(-6, 6, rng), B: rng.int(2, 5), D: nonzero(-5, 6, rng) }), (q) => {
      const key = Math.abs(q.A) + q.D;
      return numDraft({
        variant: "max", level: 3, steps: 2, closer: "what", key, params: q, errs: s3Max,
        specs: [
          { why: "amp", tag: "amplitude_period_swap", trace: `This is the amplitude. The $${q.D < 0 ? '-' : '+'} ${Math.abs(q.D)}$ moves the graph ${q.D < 0 ? 'down' : 'up'}, so use it too.`, recipe: "stop-early" },
          { why: "d", tag: "amplitude_period_swap", trace: "This is the height of the midline. The graph goes above it.", recipe: "read-input" },
          { why: "ad", tag: "amplitude_period_swap", trace: `This multiplies ${q.A} by ${q.D}. The ${Math.abs(q.D)} is ${q.D < 0 ? 'subtracted' : 'added'}, not multiplied.`, recipe: "wrong-operation" },
          { why: "minus", tag: "amplitude_period_swap", trace: `This moves the graph ${q.D < 0 ? 'up' : 'down'}. The $${q.D < 0 ? '-' : '+'} ${Math.abs(q.D)}$ moves it ${q.D < 0 ? 'down' : 'up'}.`, recipe: "sign-slip" },
          { why: "ab", tag: "amplitude_period_swap", trace: `This adds ${q.B}, which changes how often the graph repeats, not how high it goes.`, recipe: "wrong-base" }
        ],
        stem: `What is the maximum value of the function $f(x) = ${q.A}\\cos(${q.B}x) ${q.D < 0 ? "-" : "+"} ${Math.abs(q.D)}$?`,
        solution: [
              { latex: `|${q.A}| = ${Math.abs(q.A)}`, annotation: `The cosine goes from $-1$ to 1, so the greatest value of the first part is $|${q.A}|$.` },
              { latex: `${Math.abs(q.A)} ${sgn(q.D)} ${Math.abs(q.D)} = ${key}`, annotation: `The $${q.D < 0 ? '-' : '+'} ${Math.abs(q.D)}$ moves the whole graph ${q.D < 0 ? 'down' : 'up'}.` }
            ],
        hints: ["The maximum is the midline plus the amplitude.", `The cosine goes from $-1$ to 1. What is the greatest value of $${q.A === 1 ? '' : q.A === -1 ? '-' : q.A}\\cos(${q.B}x)$ by itself?`]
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
            { why: "sum", tag: "vector_component_slip", trace: `This is $${Math.abs(dx)} + ${Math.abs(dy)}$. The straight length is the hypotenuse, which is shorter.`, recipe: "wrong-operation" },
            { why: "sq", tag: "answered_intermediate_value", trace: "This is the square of the length. Take the square root.", recipe: "stop-early" },
            { why: "longer", tag: "vector_component_slip", trace: `This is only the longer component, ${Math.max(Math.abs(dx), Math.abs(dy))}. The vector is the hypotenuse.`, recipe: "wrong-side" },
            { why: "shorter", tag: "vector_component_slip", trace: `This is only the shorter component, ${Math.min(Math.abs(dx), Math.abs(dy))}. The vector is the hypotenuse.`, recipe: "read-input" },
            { why: "legGap", tag: "vector_component_slip", trace: "This subtracts one component from the other. Square them, add, and then take the square root.", recipe: "sign-slip" },
            { why: "dbl", tag: "vector_component_slip", trace: `This is twice the sum $${Math.abs(dx)} + ${Math.abs(dy)}$. Square them, add, and then take the square root.`, recipe: "wrong-base" }
          ],
          stem: `What is the magnitude of the vector from point $P${pr(q.x1, q.y1)}$ to point $Q${pr(q.x2, q.y2)}$?`.replace("What is", "What is"),
          solution: [
              { latex: `${q.x2} - ${par(q.x1)} = ${dx}, \\quad ${q.y2} - ${par(q.y1)} = ${dy}`, annotation: "Find the components, the change in $x$ and the change in $y$." },
              { latex: `${par(dx)}^2 + ${par(dy)}^2 = ${dx * dx} + ${dy * dy} = ${dx * dx + dy * dy}`, annotation: "Square each one, and then add." },
              { latex: `\\sqrt{${dx * dx + dy * dy}} = ${key}`, annotation: "The magnitude is the length of the vector. Take the square root." }
            ],
          hints: ["Subtract the coordinates to get the components first.", `From $P$ to $Q$, $x$ changes by ${dx} and $y$ changes by ${dy}. Those are the legs of a right triangle. What is its hypotenuse?`]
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
            { why: "pos", tag: "vector_component_slip", trace: "This is the total of the two known forces. The third force has to cancel it, so the sign is opposite.", recipe: "sign-slip" },
            { why: "xOnly", tag: "vector_component_slip", trace: "This is only $x$. Add $y$.", recipe: "stop-early" },
            { why: "yOnly", tag: "vector_component_slip", trace: "This is only $y$. Add $x$.", recipe: "read-input" },
            { why: "diff", tag: "vector_component_slip", trace: "This is $x - y$. The question asks for $x + y$.", recipe: "wrong-operation" }
          ],
          stem: `Three forces act on an object, and the object is in equilibrium. The first two forces are $\\langle ${q.a}, ${q.b} \\rangle$ and $\\langle ${q.c}, ${q.d} \\rangle$, and the third force is $\\langle x, y \\rangle$. What is the value of $x + y$?`,
          solution: [
              { latex: `${q.a} + ${par(q.c)} + x = 0 \\Rightarrow x = ${-(q.a + q.c)}`, annotation: "In equilibrium, the first components add to 0. Solve for $x$." },
              { latex: `${q.b} + ${par(q.d)} + y = 0 \\Rightarrow y = ${-(q.b + q.d)}`, annotation: "The second components add to 0 too. Solve for $y$." },
              { latex: `x + y = ${-(q.a + q.c)} + ${par(-(q.b + q.d))} = ${key}`, annotation: "Add." }
            ],
          hints: ["Equilibrium means the sum of the forces is $\\langle 0, 0 \\rangle$.", `The three forces add to 0. For the first components, $${q.a} + ${par(q.c)} + x = 0$. Write the same kind of equation for $y$.`]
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
            { why: "plus", tag: "vector_component_slip", trace: "This adds the two products. The determinant subtracts them.", recipe: "sign-slip" },
            { why: "rev", tag: "vector_component_slip", trace: "This subtracts in the wrong order. The formula is $ad - bc$.", recipe: "wrong-side" },
            { why: "cols", tag: "vector_component_slip", trace: `This multiplies down the columns, $(${q.a})(${q.c})$ and $(${q.b})(${q.d})$. Use the diagonals.`, recipe: "wrong-operation" },
            { why: "rows", tag: "vector_component_slip", trace: `This multiplies across the rows, $(${q.a})(${q.b})$ and $(${q.c})(${q.d})$. Use the diagonals.`, recipe: "wrong-base" },
            { why: "diag", tag: "answered_intermediate_value", trace: `This is only $(${q.a})(${q.d})$. Subtract the other diagonal's product.`, recipe: "stop-early" }
          ],
          stem: `What is the value of the determinant of the matrix $\\begin{bmatrix} ${q.a} & ${q.b} \\\\ ${q.c} & ${q.d} \\end{bmatrix}$?`,
          solution: [
              { latex: `(${q.a})(${q.d}) = ${q.a * q.d}`, annotation: "Multiply from the top left to the bottom right." },
              { latex: `(${q.b})(${q.c}) = ${q.b * q.c}`, annotation: "Multiply from the top right to the bottom left." },
              { latex: `${q.a * q.d} - ${par(q.b * q.c)} = ${key}`, annotation: "The determinant is $ad - bc$. Subtract the second product from the first." }
            ],
          hints: ["Multiply the main diagonal and subtract the other diagonal's product.", `Multiply along the diagonals: $(${q.a})(${q.d})$ and $(${q.b})(${q.c})$. Which product do you subtract?`]
        });
      }, { a: 3, b: 2, c: 1, d: 4 });
    }
    return attempt(() => ({ m: rng.int(2, 5), n: rng.int(2, 5), p: rng.int(2, 5) }), (q) => {
      if (new Set([q.m, q.n, q.p]).size < 3) return null;
      return textDraft({
        variant: "dimension", level: 2, steps: 1, closer: "which", kind: "latex", keyText: dimKey(q), params: q, errs: s4Dim,
        specs: [
          { why: "outer", tag: "vector_component_slip", trace: "This is the size of $A$. The number of columns comes from $B$.", recipe: "stop-early" },
          { why: "inner", tag: "vector_component_slip", trace: `This uses the inside number, ${q.n}, twice. The outside numbers give the size.`, recipe: "wrong-base" },
          { why: "second", tag: "vector_component_slip", trace: "This is the size of $B$. The number of rows comes from $A$.", recipe: "read-input" },
          { why: "flip", tag: "vector_component_slip", trace: "This switches the rows and the columns. The rows come from $A$, and the columns come from $B$.", recipe: "wrong-side" }
        ],
        stem: `Matrix $A$ has ${q.m} rows and ${q.n} columns, and matrix $B$ has ${q.n} rows and ${q.p} columns. Which of the following is the dimension, in rows $\\times$ columns, of the product $AB$?`,
        solution: [
              { latex: `(${q.m} \\times ${q.n})(${q.n} \\times ${q.p})`, annotation: "Write the sizes side by side." },
              { latex: `${dimKey(q)}`, annotation: `The two inside numbers, ${q.n} and ${q.n}, match, so the product exists. The outside numbers give its size.` }
            ],
        hints: ["The product has the number of rows of $A$ and the number of columns of $B$.", `Write the sizes side by side: $(${q.m} \\times ${q.n})(${q.n} \\times ${q.p})$. Which numbers match and drop out?`]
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
