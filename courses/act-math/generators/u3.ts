/** Unit 3 generators: expressions, quadratics, parabolas, polynomials, radical and rational equations, binomials, complex numbers. */
import { tracesMatch, metaOf, type SkillGen } from "./kit.ts";
import { attempt, cx, evalPoly, numDraft, polyTex, polyVerify, ratio, readItem, textDraft } from "./build.ts";
import { par, sumTex } from "./util.ts";

const lin = (a: number, b: number, v = "x"): string => {
  const head = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  return b === 0 ? head : `${head} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
};
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const nonzero = (lo: number, hi: number, rng: { int(a: number, b: number): number }): number => {
  let v = 0;
  while (v === 0) v = rng.int(lo, hi);
  return v;
};
/** Wrong-choice text functions from coefficient arrays. */
type Arr = Record<string, (q: any) => number[]>;
const textsOf = (arr: Arr): Record<string, (q: any) => string> =>
  Object.fromEntries(Object.entries(arr).filter(([k]) => k !== "key").map(([k, f]) => [k, (q: any) => polyTex(f(q))]));

/* ---------- U3.S1 · equivalent expressions: expand, factor, special products ---------- */

const sqArr: Arr = {
  key: (q) => [q.a * q.a, 2 * q.a * q.b, q.b * q.b],
  noCross: (q) => [q.a * q.a, 0, q.b * q.b],
  noSqA: (q) => [q.a, 2 * q.a * q.b, q.b * q.b],
  halfCross: (q) => [q.a * q.a, q.a * q.b, q.b * q.b],
  signConst: (q) => [q.a * q.a, 2 * q.a * q.b, -q.b * q.b],
  noSqB: (q) => [q.a * q.a, 2 * q.a * q.b, q.b]
};
const dsArr: Arr = {
  key: (q) => [q.a * q.a, 0, -q.b * q.b],
  sumSq: (q) => [q.a * q.a, 0, q.b * q.b],
  squareOf: (q) => [q.a * q.a, -2 * q.a * q.b, q.b * q.b],
  noSqA: (q) => [q.a, 0, -q.b * q.b],
  noSqB: (q) => [q.a * q.a, 0, -q.b],
  crossKept: (q) => [q.a * q.a, 2 * q.a * q.b, -q.b * q.b]
};
const opsArr: Arr = {
  key: (q) => [0, 2 * (q.a + q.b), 0],
  dropNeg: (q) => [0, 0, 2 * q.a * q.b],
  added: (q) => [2, 0, 2 * q.a * q.b],
  constSign: (q) => [0, 2 * (q.a + q.b), 2 * q.a * q.b],
  half: (q) => [0, q.a + q.b, 0],
  noMiddle: (q) => [0, 0, 0]
};

interface Fact { g: number; hasX: boolean; inner: number[] }
const factText = (f: Fact): string => `${f.g === 1 ? "" : f.g}${f.hasX ? "x" : ""}(${polyTex(f.inner)})`;
const factVal = (f: Fact, x: number): number => f.g * (f.hasX ? x : 1) * evalPoly(f.inner, x);
const factChoices: Record<string, (q: any) => Fact> = {
  key: (q) => ({ g: q.g, hasX: true, inner: [q.a, q.b] }),
  sign: (q) => ({ g: q.g, hasX: true, inner: [q.a, -q.b] }),
  noX: (q) => ({ g: q.g, hasX: false, inner: [q.a, q.b, 0] }),
  noG: (q) => ({ g: 1, hasX: true, inner: [q.g * q.a, q.g * q.b] }),
  halfG: (q) => ({ g: q.g, hasX: true, inner: [q.a, q.g * q.b] })
};
const factErrs = Object.fromEntries(Object.entries(factChoices).filter(([k]) => k !== "key").map(([k, f]) => [k, (q: any) => factText(f(q))]));

export const u3s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ a: rng.int(1, 4), b: nonzero(-6, 6, rng) }), (q) => textDraft({
        variant: "square", level: 2, steps: 2, closer: "which", kind: "latex", keyText: polyTex(sqArr.key!(q)), params: q, errs: textsOf(sqArr),
        specs: [
          { why: "noCross", tag: "freshman_square", trace: "Squared each term and left out the middle term." },
          { why: "noSqA", tag: "freshman_square", trace: "Did not square the coefficient of $x$.", recipe: "not-powered" },
          { why: "halfCross", tag: "freshman_square", trace: "Used one product of the terms instead of two.", recipe: "stop-early" },
          { why: "signConst", tag: "distribute_negative_dropped", trace: "Gave the constant term the wrong sign.", recipe: "sign-slip" },
          { why: "noSqB", tag: "freshman_square", trace: "Did not square the constant.", recipe: "wrong-base" }
        ],
        stem: `Which of the following is equivalent to $(${lin(q.a, q.b)})^2$?`,
        solution: [{ latex: `(${lin(q.a, q.b)})(${lin(q.a, q.b)})`, annotation: "Write the square as a product of two identical binomials." }, { latex: polyTex(sqArr.key!(q)), annotation: "Multiply every term by every term, then combine the two middle terms." }],
        hints: ["A square of a binomial has three terms."]
      }), { a: 2, b: 3 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(1, 5), b: rng.int(1, 8) }), (q) => textDraft({
        variant: "diffsq", level: 2, steps: 2, closer: "which", kind: "latex", keyText: polyTex(dsArr.key!(q)), params: q, errs: textsOf(dsArr),
        specs: [
          { why: "sumSq", tag: "freshman_square", trace: "Added the squares instead of subtracting." },
          { why: "squareOf", tag: "freshman_square", trace: "Treated the product as the square of a difference.", recipe: "rule-almost-right" },
          { why: "noSqA", tag: "freshman_square", trace: "Did not square the coefficient of $x$.", recipe: "not-powered" },
          { why: "noSqB", tag: "freshman_square", trace: "Did not square the constant.", recipe: "wrong-base" },
          { why: "crossKept", tag: "distribute_negative_dropped", trace: "Kept a middle term that cancels.", recipe: "missing-term" }
        ],
        stem: `Which of the following is equivalent to $(${lin(q.a, q.b)})(${lin(q.a, -q.b)})$?`,
        solution: [{ latex: polyTex(dsArr.key!(q)), annotation: "The two middle terms cancel, leaving a difference of squares." }],
        hints: ["Look at the middle terms after multiplying."]
      }), { a: 3, b: 5 });
    }
    if (which === 2) {
      return attempt(() => ({ g: rng.int(2, 6), a: nonzero(1, 4, rng), b: nonzero(-6, 6, rng) }), (q) => {
        if (gcd(q.a, q.b) !== 1) return null;
        const keyT = factText(factChoices.key!(q));
        return textDraft({
          variant: "factor", level: 2, steps: 2, closer: "which", kind: "latex", keyText: keyT, params: q, errs: factErrs,
          specs: [
            { why: "sign", tag: "distribute_negative_dropped", trace: "Gave the second term the wrong sign inside the parentheses." },
            { why: "noX", tag: "factor_missed_gcf", trace: "Factored out the number but not the variable.", recipe: "missing-term" },
            { why: "noG", tag: "factor_missed_gcf", trace: "Factored out the variable but not the common number.", recipe: "rule-almost-right" },
            { why: "halfG", tag: "factor_missed_gcf", trace: "Divided the first term by the common number but not the second.", recipe: "wrong-base" }
          ],
          stem: `Which of the following is the completely factored form of $${polyTex([q.g * q.a, q.g * q.b, 0])}$?`,
          solution: [{ latex: `${polyTex([q.g * q.a, q.g * q.b, 0])} = ${keyT}`, annotation: `Both terms share a factor of ${q.g}x, so factor out ${q.g}x and leave nothing common inside.` }],
          hints: ["Find the greatest common factor of the coefficients and of the variable parts."]
        });
      }, { g: 3, a: 2, b: -3 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), b: nonzero(-6, 6, rng) }), (q) => {
      if (q.a === q.b || q.a + q.b === 0) return null;
      return textDraft({
        variant: "ops", level: 4, steps: 3, closer: "which", kind: "latex", keyText: polyTex(opsArr.key!(q)), params: q, errs: textsOf(opsArr),
        specs: [
          { why: "dropNeg", tag: "distribute_negative_dropped", trace: "Subtracted only the first term of the second product." },
          { why: "added", tag: "distribute_negative_dropped", trace: "Added the two products instead of subtracting.", recipe: "wrong-operation" },
          { why: "constSign", tag: "distribute_negative_dropped", trace: "Left the constant term of the second product unchanged.", recipe: "missing-term" },
          { why: "half", tag: "answered_intermediate_value", trace: "Combined the middle terms without doubling.", recipe: "stop-early" },
          { why: "noMiddle", tag: "freshman_square", trace: "Multiplied the first and last terms only and then subtracted.", recipe: "rule-almost-right" }
        ],
        stem: `Which of the following is equivalent to $(${lin(1, q.a)})(${lin(1, q.b)}) - (${lin(1, -q.a)})(${lin(1, -q.b)})$?`,
        solution: [
          { latex: `(${polyTex([1, q.a + q.b, q.a * q.b])}) - (${polyTex([1, -(q.a + q.b), q.a * q.b])})`, annotation: "Expand each product." },
          { latex: polyTex(opsArr.key!(q)), annotation: "Subtract every term of the second product, then combine." }
        ],
        hints: ["Put the second product in parentheses and distribute the minus sign to every term."]
      });
    }, { a: 3, b: 5 });
  },
  verify(p) {
    const { q, variant } = readItem(p);
    if (variant === "square") return polyVerify(p, sqArr, (qq, x) => (qq.a * x + qq.b) ** 2) && tracesMatch(p, textsOf(sqArr));
    if (variant === "diffsq") return polyVerify(p, dsArr, (qq, x) => (qq.a * x + qq.b) * (qq.a * x - qq.b)) && tracesMatch(p, textsOf(dsArr));
    if (variant === "ops") return polyVerify(p, opsArr, (qq, x) => (x + qq.a) * (x + qq.b) - (x - qq.a) * (x - qq.b)) && tracesMatch(p, textsOf(opsArr));
    // factor: the key is equivalent and complete; each wrong choice is non-equivalent or not fully factored.
    const m = metaOf(p);
    const orig = (x: number): number => q.g * q.a * x * x + q.g * q.b * x;
    const xs = [-3, -2, -1, 0, 1, 2, 3, 5];
    const equiv = (f: Fact): boolean => xs.every((x) => factVal(f, x) === orig(x));
    const complete = (f: Fact): boolean => f.hasX && f.g === q.g && f.inner.length === 2 && gcd(f.inner[0] as number, f.inner[1] as number) === 1;
    const key = p.choices?.find((c) => c.isCorrect);
    if (!key || key.latex !== factText(factChoices.key!(q)) || !(equiv(factChoices.key!(q)) && complete(factChoices.key!(q)))) return false;
    return (p.choices ?? []).filter((c) => !c.isCorrect).every((c) => {
      const why = m.whys[c.id] as string;
      const f = factChoices[why]?.(q);
      return f !== undefined && why !== "key" && c.latex === factText(f) && !(equiv(f) && complete(f));
    }) && tracesMatch(p, factErrs);
  }
};

/* ---------- U3.S2 · quadratic equations: roots, discriminant (faded) ---------- */

const s2Sum = {
  sign: (q: any) => -(q.r + q.s),
  prod: (q: any) => q.r * q.s,
  negB: (q: any) => q.a * (q.r + q.s),
  bRaw: (q: any) => -q.a * (q.r + q.s),
  cRaw: (q: any) => q.a * q.r * q.s
};
const s2Build: Arr = {
  key: (q) => [1, -(q.r + q.s), q.r * q.s],
  signB: (q) => [1, q.r + q.s, q.r * q.s],
  signC: (q) => [1, -(q.r + q.s), -q.r * q.s],
  both: (q) => [1, q.r + q.s, -q.r * q.s],
  diffB: (q) => [1, -(q.r - q.s), q.r * q.s]
};
const buildTexts = (arr: Arr): Record<string, (q: any) => string> => Object.fromEntries(Object.entries(arr).filter(([k]) => k !== "key").map(([k, f]) => [k, (q: any) => `${polyTex(f(q))} = 0`]));
const s2Disc = {
  drop4: (q: any) => 4 * q.a * q.m * q.m,
  half: (q: any) => 2 * q.a * q.m * q.m,
  neg: (q: any) => -q.a * q.m * q.m,
  root: (q: any) => q.m,
  b: (q: any) => 2 * q.a * q.m
};
const s2Solve = {
  other: (q: any) => Math.min(q.r, q.s),
  negMax: (q: any) => -Math.max(q.r, q.s),
  negMin: (q: any) => -Math.min(q.r, q.s),
  sum: (q: any) => q.r + q.s,
  prod: (q: any) => q.r * q.s
};

export const u3s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ a: rng.int(1, 3), r: nonzero(-7, 7, rng), s: nonzero(-7, 7, rng) }), (q) => {
        if (q.r === q.s || q.r + q.s === 0) return null;
        return numDraft({
          variant: "sum", level: 3, steps: 2, closer: "what", fade: true, key: q.r + q.s, params: q, errs: s2Sum,
          specs: [
            { why: "sign", tag: "vieta_sign_error", trace: "Used the opposite sign for the sum of the solutions." },
            { why: "prod", tag: "vieta_sign_error", trace: "Reported the product of the solutions.", recipe: "wrong-side" },
            { why: "negB", tag: "answered_intermediate_value", trace: "Reported the negative of the middle coefficient and never divided by the leading coefficient.", recipe: "stop-early" },
            { why: "bRaw", tag: "answered_intermediate_value", trace: "Reported the middle coefficient itself.", recipe: "read-input" },
            { why: "cRaw", tag: "vieta_sign_error", trace: "Reported the constant term.", recipe: "missing-term" }
          ],
          stem: `What is the sum of the solutions of the equation $${polyTex([q.a, -q.a * (q.r + q.s), q.a * q.r * q.s])} = 0$?`,
          solution: [{ latex: `-\\frac{b}{a} = -\\frac{${-q.a * (q.r + q.s)}}{${q.a}} = ${q.r + q.s}`, annotation: "The sum of the solutions is the opposite of the middle coefficient divided by the leading coefficient; no need to solve." }],
          hints: ["Compare the equation with $a(x - r)(x - s) = 0$."]
        });
      }, { a: 1, r: 3, s: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ r: nonzero(-8, 8, rng), s: nonzero(-8, 8, rng) }), (q) => {
        if (q.r === q.s || q.r + q.s === 0 || Math.abs(q.r) === Math.abs(q.s)) return null;
        return textDraft({
          variant: "build", level: 3, steps: 2, closer: "which", fade: true, kind: "latex", keyText: `${polyTex(s2Build.key!(q))} = 0`, params: q, errs: buildTexts(s2Build),
          specs: [
            { why: "signB", tag: "vieta_sign_error", trace: "Used the sum of the solutions as the middle coefficient without changing its sign." },
            { why: "signC", tag: "vieta_sign_error", trace: "Gave the constant term the sign of the wrong product.", recipe: "wrong-operation" },
            { why: "both", tag: "vieta_sign_error", trace: "Flipped the signs of both the middle and constant terms.", recipe: "rule-almost-right" },
            { why: "diffB", tag: "vieta_sign_error", trace: "Used the difference of the solutions for the middle coefficient.", recipe: "wrong-base" }
          ],
          stem: `Which of the following quadratic equations has the solutions $x = ${q.r}$ and $x = ${q.s}$?`,
          solution: [{ latex: `(x - ${q.r < 0 ? `(${q.r})` : q.r})(x - ${q.s < 0 ? `(${q.s})` : q.s}) = 0`, annotation: "Each solution gives a factor $x - r$." }, { latex: `${polyTex(s2Build.key!(q))} = 0`, annotation: "Multiply the factors out." }],
          hints: ["A solution $r$ comes from the factor $x - r$."]
        });
      }, { r: 2, s: -5 });
    }
    if (which === 2) {
      return attempt(() => ({ a: rng.int(1, 6), m: nonzero(-6, 6, rng) }), (q) => {
        const b = 2 * q.a * q.m;
        if (q.a * q.m * q.m > 300) return null;
        const k = q.a * q.m * q.m;
        return numDraft({
          variant: "disc", level: 4, steps: 3, closer: "value", fade: true, key: k, params: q, errs: s2Disc,
          specs: [
            { why: "drop4", tag: "discriminant_sign_or_4a_drop", trace: "Set the discriminant equal to zero but left the 4 out." },
            { why: "half", tag: "discriminant_sign_or_4a_drop", trace: "Used $2a$ where the discriminant has $4a$.", recipe: "rule-almost-right" },
            { why: "neg", tag: "discriminant_sign_or_4a_drop", trace: "Gave the constant the opposite sign.", recipe: "sign-slip" },
            { why: "root", tag: "wrong_target_quantity", trace: "Reported the repeated solution instead of the constant.", recipe: "read-input" },
            { why: "b", tag: "answered_intermediate_value", trace: "Reported the middle coefficient.", recipe: "stop-early" }
          ],
          stem: `In the equation $${q.a === 1 ? "" : q.a}x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x + k = 0$, $k$ is a constant. What is the value of $k$ for which the equation has exactly one real solution?`,
          solution: [
            { latex: `b^2 - 4ac = ${par(b)}^2 - 4(${q.a})k = 0`, annotation: "Exactly one real solution means the discriminant is zero." },
            { latex: `k = ${k}`, annotation: `Solve for $k$: ${b * b} = ${4 * q.a}k.` }
          ],
          hints: ["The discriminant is $b^2 - 4ac$."]
        });
      }, { a: 1, m: 3 });
    }
    return attempt(() => ({ r: nonzero(-8, 8, rng), s: nonzero(-8, 8, rng) }), (q) => {
      if (q.r === q.s || q.r + q.s === 0 || Math.abs(q.r) === Math.abs(q.s) || q.r * q.s === q.r + q.s) return null;
      const key = Math.max(q.r, q.s);
      return numDraft({
        variant: "solve", level: 3, steps: 3, closer: "what", fade: true, key, params: q, errs: s2Solve,
        specs: [
          { why: "other", tag: "wrong_target_quantity", trace: "Reported the smaller solution." },
          { why: "negMax", tag: "vieta_sign_error", trace: "Took the opposite of each solution from the factored form.", recipe: "sign-slip" },
          { why: "negMin", tag: "vieta_sign_error", trace: "Took the opposite of the smaller solution.", recipe: "rule-almost-right" },
          { why: "sum", tag: "answered_intermediate_value", trace: "Reported the sum of the solutions.", recipe: "wrong-operation" },
          { why: "prod", tag: "answered_intermediate_value", trace: "Reported the product of the solutions.", recipe: "wrong-base" }
        ],
        stem: `What is the greatest solution of the equation $${polyTex([1, -(q.r + q.s), q.r * q.s])} = 0$?`,
        solution: [
          { latex: `(x - ${q.r < 0 ? `(${q.r})` : q.r})(x - ${q.s < 0 ? `(${q.s})` : q.s}) = 0`, annotation: "Find two numbers that multiply to the constant and add to the middle coefficient." },
          { latex: `x = ${q.r}, \\; x = ${q.s}`, annotation: `The greater of the two is ${key}.` }
        ],
        hints: ["Factor, then set each factor to zero."]
      });
    }, { r: 3, s: -2 });
  },
  verify(p) {
    const { q, variant, key, keyText } = readItem(p);
    if (variant === "sum") {
      const c = [q.a, -q.a * (q.r + q.s), q.a * q.r * q.s];
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (evalPoly(c, x) === 0) roots.push(x);
      return roots.length === 2 && roots[0]! + roots[1]! === key && tracesMatch(p, s2Sum);
    }
    if (variant === "build") {
      const ok = (c: number[]): boolean => evalPoly(c, q.r) === 0 && evalPoly(c, q.s) === 0;
      const m = metaOf(p);
      const keyOk = keyText === `${polyTex(s2Build.key!(q))} = 0` && ok(s2Build.key!(q));
      const wrongOk = (p.choices ?? []).filter((c) => !c.isCorrect).every((c) => { const f = s2Build[m.whys[c.id] as string]; return f !== undefined && c.latex === `${polyTex(f(q))} = 0` && !ok(f(q)); });
      return keyOk && wrongOk && tracesMatch(p, buildTexts(s2Build));
    }
    if (variant === "disc") {
      const b = 2 * q.a * q.m;
      // Independent: exactly one real solution means b^2 = 4ak; check it and that it is the only such k.
      return b * b === 4 * q.a * key && key * 4 * q.a === b * b && tracesMatch(p, s2Disc);
    }
    const c = [1, -(q.r + q.s), q.r * q.s];
    const roots: number[] = [];
    for (let x = -60; x <= 60; x++) if (evalPoly(c, x) === 0) roots.push(x);
    return roots.length === 2 && Math.max(...roots) === key && tracesMatch(p, s2Solve);
  }
};

/* ---------- U3.S3 · parabolas: vertex, axis, intercepts, quadratic models ---------- */

const s3Axis = {
  sum: (q: any) => q.p + q.q,
  halfWidth: (q: any) => (q.q - q.p) / 2,
  width: (q: any) => q.q - q.p,
  neg: (q: any) => -(q.p + q.q) / 2,
  prod: (q: any) => q.p * q.q
};
const s3VertX = { neg: (q: any) => -q.h, k: (q: any) => q.k, a: (q: any) => q.a, hk: (q: any) => q.h + q.k, ah: (q: any) => q.a * q.h };
const s3VertY = { h: (q: any) => q.h, negH: (q: any) => -q.h, ak: (q: any) => q.a * q.k, hk: (q: any) => q.h + q.k, negK: (q: any) => -q.k };
const s3Model = { T: (q: any) => q.T, b: (q: any) => 2 * q.a * q.T, half: (q: any) => 2 * q.a * q.T * q.T, aT: (q: any) => q.a * q.T, atOne: (q: any) => 2 * q.a * q.T - q.a };

export const u3s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ p: rng.int(-9, 4), q: rng.int(1, 12) }), (q) => {
        if (q.q <= q.p || (q.p + q.q) % 2 !== 0 || (q.p + q.q) / 2 === 0 || q.q - q.p < 4) return null;
        const key = (q.p + q.q) / 2;
        return numDraft({
          variant: "axis", level: 3, steps: 2, closer: "what", key, params: q, errs: s3Axis,
          specs: [
            { why: "sum", tag: "axis_of_symmetry_not_midpoint", trace: "Added the intercepts and never halved." },
            { why: "halfWidth", tag: "axis_of_symmetry_not_midpoint", trace: "Halved the distance between the intercepts instead of finding the midpoint.", recipe: "wrong-base" },
            { why: "width", tag: "axis_of_symmetry_not_midpoint", trace: "Reported the distance between the intercepts.", recipe: "stop-early" },
            { why: "neg", tag: "vertex_form_sign_flip", trace: "Took the opposite of the midpoint.", recipe: "sign-slip" },
            { why: "prod", tag: "axis_of_symmetry_not_midpoint", trace: "Multiplied the intercepts.", recipe: "wrong-operation" }
          ],
          stem: `A parabola in the standard $(x, y)$ coordinate plane has $x$-intercepts at $(${q.p}, 0)$ and $(${q.q}, 0)$. What is the $x$-coordinate of the vertex of the parabola?`,
          solution: [{ latex: `\\frac{${q.p} + ${q.q < 0 ? `(${q.q})` : q.q}}{2} = ${key}`, annotation: "The vertex lies on the axis of symmetry, which is halfway between the intercepts." }],
          hints: ["The axis of symmetry is the midpoint of the $x$-intercepts."]
        });
      }, { p: -2, q: 8 });
    }
    if (which === 1) {
      const askX = rng.int(0, 1) === 0;
      return attempt(() => ({ a: rng.pick([-3, -2, -1, 1, 2, 3]), h: nonzero(-7, 7, rng), k: nonzero(-9, 9, rng) }), (q0) => {
        const q = { ...q0, askX };
        const kText = q.k < 0 ? `- ${-q.k}` : `+ ${q.k}`;
        const form = `y = ${q.a === 1 ? "" : q.a === -1 ? "-" : q.a}(${lin(1, -q.h)})^2 ${kText}`;
        const specsX = [
          { why: "neg", tag: "vertex_form_sign_flip", trace: "Read the number inside the parentheses as the coordinate without changing its sign." },
          { why: "k", tag: "wrong_target_quantity", trace: "Reported the constant outside the parentheses, which is the $y$-coordinate.", recipe: "wrong-side" as const },
          { why: "a", tag: "answered_intermediate_value", trace: "Reported the leading coefficient.", recipe: "read-input" as const },
          { why: "hk", tag: "answered_intermediate_value", trace: "Added the two numbers in the equation.", recipe: "wrong-operation" as const },
          { why: "ah", tag: "answered_intermediate_value", trace: "Multiplied the coefficient by the horizontal shift.", recipe: "wrong-base" as const }
        ];
        const specsY = [
          { why: "h", tag: "wrong_target_quantity", trace: "Reported the $x$-coordinate of the vertex.", recipe: "wrong-side" as const },
          { why: "negH", tag: "vertex_form_sign_flip", trace: "Reported the opposite of the $x$-coordinate.", recipe: "sign-slip" as const },
          { why: "ak", tag: "answered_intermediate_value", trace: "Multiplied the coefficient by the constant.", recipe: "wrong-base" as const },
          { why: "hk", tag: "answered_intermediate_value", trace: "Added the two coordinates.", recipe: "wrong-operation" as const },
          { why: "negK", tag: "vertex_form_sign_flip", trace: "Took the opposite of the constant.", recipe: "rule-almost-right" as const }
        ];
        return numDraft({
          variant: askX ? "vertexX" : "vertexY", level: 2, steps: 2, closer: "what", key: askX ? q.h : q.k, params: q, errs: askX ? s3VertX : s3VertY,
          specs: askX ? specsX : specsY,
          stem: `In the standard $(x, y)$ coordinate plane, the graph of $${form}$ is a parabola. What is the ${askX ? "$x$" : "$y$"}-coordinate of the vertex of the parabola?`,
          solution: [{ annotation: `In vertex form $y = a(x - h)^2 + k$ the vertex is $(h, k)$. Here $h = ${q.h}$ and $k = ${q.k}$.` }, { annotation: `The ${askX ? "$x$" : "$y$"}-coordinate is ${askX ? q.h : q.k}.` }],
          hints: ["Compare the equation with $y = a(x - h)^2 + k$."]
        });
      }, { a: 2, h: -3, k: 5 });
    }
    return attempt(() => ({ a: rng.pick([2, 3, 4, 5, 6, 8, 10, 16]), T: rng.int(1, 8), obj: rng.pick(["ball", "rocket", "stone", "arrow"]), verb: rng.pick(["thrown", "launched", "fired"]) }), (q) => q.a * q.T * q.T > 700 ? null : numDraft({
      variant: "model", level: 4, steps: 3, closer: "what", modeling: true, key: q.a * q.T * q.T, params: q, errs: s3Model,
      specs: [
        { why: "T", tag: "wrong_target_quantity", trace: "Reported the time of the maximum instead of the height." },
        { why: "b", tag: "answered_intermediate_value", trace: "Reported the coefficient of $t$.", recipe: "read-input" },
        { why: "half", tag: "discriminant_sign_or_4a_drop", trace: "Used $2a$ where the vertex formula has $4a$.", recipe: "rule-almost-right" },
        { why: "aT", tag: "answered_intermediate_value", trace: "Multiplied the leading coefficient by the time, not by its square.", recipe: "not-powered" },
        { why: "atOne", tag: "wrong_target_quantity", trace: "Evaluated the height at 1 second.", recipe: "wrong-side" }
      ],
      stem: `The height, in feet, of ${q.obj === "arrow" ? "an" : "a"} ${q.obj} $t$ seconds after it is ${q.verb} is given by $h(t) = -${q.a}t^2 + ${2 * q.a * q.T}t$. What is the maximum height, in feet, that the ${q.obj} reaches?`,
      solution: [
        { latex: `t = -\\frac{b}{2a} = \\frac{${2 * q.a * q.T}}{${2 * q.a}} = ${q.T}`, annotation: "The maximum occurs at the vertex." },
        { latex: `h(${q.T}) = ${q.a * q.T * q.T}`, annotation: "Substitute that time to get the height." }
      ],
      hints: ["The maximum of a downward-opening parabola is at its vertex."]
    }), { a: 16, T: 2, obj: "ball", verb: "thrown" });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "axis") return key * 2 === q.p + q.q && Math.abs(q.p - key) === Math.abs(q.q - key) && tracesMatch(p, s3Axis);
    if (variant === "vertexX" || variant === "vertexY") {
      // Independent: scan x for the extreme y of y = a(x - h)^2 + k.
      const f = (x: number): number => q.a * (x - q.h) ** 2 + q.k;
      let bx = -20;
      for (let x = -20; x <= 20; x++) if (q.a > 0 ? f(x) < f(bx) : f(x) > f(bx)) bx = x;
      return (variant === "vertexX" ? bx === key : f(bx) === key) && tracesMatch(p, variant === "vertexX" ? s3VertX : s3VertY);
    }
    const f = (t: number): number => -q.a * t * t + 2 * q.a * q.T * t;
    let best = 0;
    for (let t = 0; t <= 4 * q.T + 2; t++) best = Math.max(best, f(t));
    return best === key && tracesMatch(p, s3Model);
  }
};

/* ---------- U3.S4 · polynomials: factor theorem, zeros, remainders (faded) ---------- */

const pv = (c: readonly number[], x: number): number => evalPoly(c, x);
const s4Missing = {
  sign: (q: any) => ratio(q.r ** 3 + q.a * q.r ** 2 + q.c, q.r),
  noDiv: (q: any) => -(q.r ** 3 + q.a * q.r ** 2 + q.c),
  wrongRoot: (q: any) => ratio(-(q.r ** 3) + q.a * q.r ** 2 + q.c, q.r),
  value: (q: any) => q.r ** 3 + q.a * q.r ** 2 + q.c
};
const s4Rem = {
  negR: (q: any) => pv([1, q.a, q.k, q.c], -q.r),
  constant: (q: any) => q.c,
  atOne: (q: any) => pv([1, q.a, q.k, q.c], 1),
  divR: (q: any) => ratio(pv([1, q.a, q.k, q.c], q.r), q.r),
  dropTop: (q: any) => pv([1, q.a, q.k, q.c], q.r) - q.r ** 3
};
const factorsText = (r: number[], signs: number[]): string => r.map((v, i) => { const z = signs[i] === 1 ? v : -v; return `(${lin(1, -z)})`; }).join("");
const zerosErr = {
  flipAll: (q: any) => factorsText(q.z, q.z.map(() => -1)),
  flipOne: (q: any) => factorsText(q.z, q.z.map((_: number, i: number) => (i === 0 ? -1 : 1))),
  flipTwo: (q: any) => factorsText(q.z, q.z.map((_: number, i: number) => (i === 2 ? 1 : -1))),
  dropOne: (q: any) => factorsText(q.z.slice(0, 2), [1, 1]),
  repeat: (q: any) => factorsText([q.z[0], q.z[0], q.z[1]], [1, 1, 1])
};

export const u3s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ r: nonzero(-5, 5, rng), a: nonzero(-6, 6, rng), k: nonzero(-8, 8, rng) }), (q0) => {
        const c = -(q0.r ** 3 + q0.a * q0.r ** 2 + q0.k * q0.r);
        const q = { r: q0.r, a: q0.a, k: q0.k, c };
        if (c === 0) return null;
        return numDraft({
          variant: "missing", level: 5, steps: 3, closer: "value", fade: true, key: q.k, params: q, errs: s4Missing,
          specs: [
            { why: "sign", tag: "factor_theorem_sign", trace: "Moved the terms across the equals sign without changing signs." },
            { why: "noDiv", tag: "answered_intermediate_value", trace: "Solved for the $k$ term and never divided by the number multiplying $k$.", recipe: "stop-early" },
            { why: "wrongRoot", tag: "factor_theorem_sign", trace: `Substituted ${-q.r} for $x$ instead of ${q.r}.`, recipe: "wrong-side" },
            { why: "value", tag: "answered_intermediate_value", trace: "Reported the sum of the known terms.", recipe: "read-input" }
          ],
          stem: `In the polynomial $x^3 ${q.a < 0 ? "-" : "+"} ${Math.abs(q.a) === 1 ? "" : Math.abs(q.a)}x^2 + kx ${c < 0 ? "-" : "+"} ${Math.abs(c)}$, $k$ is a constant. If $${lin(1, -q.r)}$ is a factor of the polynomial, what is the value of $k$?`,
          solution: [
            { latex: `p(${q.r}) = ${par(q.r)}^3 ${q.a < 0 ? "-" : "+"} ${Math.abs(q.a) === 1 ? "" : Math.abs(q.a)}(${q.r})^2 + k(${q.r}) ${c < 0 ? "-" : "+"} ${Math.abs(c)} = 0`, annotation: "If $x - r$ is a factor, then $p(r) = 0$." },
            { latex: `k = ${q.k}`, annotation: "Solve for $k$." }
          ],
          hints: ["A factor $x - r$ means $r$ is a zero of the polynomial."]
        });
      }, { r: 2, a: 3, k: -4 });
    }
    if (which === 1) {
      return attempt(() => ({ r: nonzero(-4, 4, rng), a: nonzero(-5, 5, rng), k: nonzero(-6, 6, rng), c: nonzero(-9, 9, rng) }), (q) => {
        const key = pv([1, q.a, q.k, q.c], q.r);
        return numDraft({
          variant: "remainder", level: 4, steps: 2, closer: "what", fade: true, key, params: q, errs: s4Rem,
          specs: [
            { why: "negR", tag: "factor_theorem_sign", trace: `Substituted ${-q.r} for $x$ instead of ${q.r}.` },
            { why: "constant", tag: "wrong_target_quantity", trace: "Reported the constant term.", recipe: "read-input" },
            { why: "atOne", tag: "answered_intermediate_value", trace: "Added the coefficients, which is the value at $x = 1$.", recipe: "wrong-base" },
            { why: "divR", tag: "answered_intermediate_value", trace: "Divided the value at $r$ by $r$.", recipe: "inverted" },
            { why: "dropTop", tag: "answered_intermediate_value", trace: "Left out the cubic term when evaluating.", recipe: "missing-term" }
          ],
          stem: `What is the remainder when $${polyTex([1, q.a, q.k, q.c])}$ is divided by $${lin(1, -q.r)}$?`,
          solution: [{ latex: `p(${q.r}) = ${key}`, annotation: "By the remainder theorem, the remainder on division by $x - r$ is $p(r)$." }],
          hints: ["Substitute the zero of the divisor."]
        });
      }, { r: 2, a: 1, k: -3, c: 5 });
    }
    return attempt(() => ({ z: [nonzero(-6, 6, rng), nonzero(-6, 6, rng), nonzero(-6, 6, rng)] }), (q) => {
      if (new Set(q.z.map(Math.abs)).size < 3) return null;
      const keyText = factorsText(q.z, [1, 1, 1]);
      return textDraft({
        variant: "zeros", level: 3, steps: 2, closer: "which", fade: true, kind: "latex", keyText, params: q, errs: zerosErr,
        specs: [
          { why: "flipAll", tag: "factor_theorem_sign", trace: "Used each zero as the constant in its factor, with the same sign." },
          { why: "flipOne", tag: "factor_theorem_sign", trace: "Got the sign of one factor backward.", recipe: "rule-almost-right" },
          { why: "flipTwo", tag: "factor_theorem_sign", trace: "Got the signs of two factors backward.", recipe: "inverted" },
          { why: "dropOne", tag: "answered_intermediate_value", trace: "Left out one of the three zeros.", recipe: "missing-term" },
          { why: "repeat", tag: "wrong_target_quantity", trace: "Used one zero twice and left out another.", recipe: "wrong-base" }
        ],
        stem: `A cubic polynomial $p(x)$ has zeros at $x = ${q.z[0]}$, $x = ${q.z[1]}$ and $x = ${q.z[2]}$. Which of the following could be $p(x)$?`,
        solution: [{ latex: keyText, annotation: "A zero at $x = r$ gives the factor $(x - r)$; multiply one factor for each zero." }],
        hints: ["A zero at $r$ comes from the factor $x - r$."]
      });
    }, { z: [1, -2, 4] });
  },
  verify(p) {
    const { q, variant, key, keyText } = readItem(p);
    if (variant === "missing") {
      const poly = (k: number): number[] => [1, q.a, k, q.c];
      let hits = 0; let found = 0;
      for (let k = -60; k <= 60; k++) if (pv(poly(k), q.r) === 0) { hits++; found = k; }
      return hits === 1 && found === key && tracesMatch(p, s4Missing);
    }
    if (variant === "remainder") {
      // Independent: synthetic division.
      let rem = 1;
      for (const co of [q.a, q.k, q.c]) rem = rem * q.r + co;
      return rem === key && tracesMatch(p, s4Rem);
    }
    const zeroSet = (text: string): number[] | null => {
      const m = [...text.matchAll(/\(x ([+-]) (\d+)\)/g)].map((g) => (g[1] === "-" ? Number(g[2]) : -Number(g[2])));
      return m.length ? m : null;
    };
    const same = (a: number[] | null, b: number[]): boolean => a !== null && a.length === b.length && [...a].sort((x, y) => x - y).join() === [...b].sort((x, y) => x - y).join();
    const wrongs = (p.choices ?? []).filter((c) => !c.isCorrect).map((c) => c.latex ?? "");
    return same(zeroSet(keyText), q.z) && wrongs.every((w) => !same(zeroSet(w), q.z)) && tracesMatch(p, zerosErr);
  }
};

/* ---------- U3.S5 · radical and rational equations; extraneous solutions ---------- */

const s5Rad = { extra: (q: any) => q.s, sum: (q: any) => q.r + q.s, prod: (q: any) => q.r * q.s, given: (q: any) => q.b, sqVal: (q: any) => (q.r - q.b) ** 2, noCross: (q: any) => { const D = 1 - 4 * (q.b * q.b - q.a); if (D < 0) return null; const sq = Math.round(Math.sqrt(D)); return sq * sq === D && (1 + sq) % 2 === 0 ? (1 + sq) / 2 : null; } };
const s5Rat = { excluded: (q: any) => q.a, plusB: (q: any) => q.a + q.b, neg: (q: any) => -q.a, sq: (q: any) => q.a * q.a + q.a * q.b };

export const u3s5: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return attempt(() => ({ b: rng.int(1, 5), s: rng.int(-4, 3) }), (q0) => {
        const r = 2 * q0.b + 1 - q0.s;
        if (q0.s >= q0.b || r <= q0.b || r > 14) return null;
        const q = { b: q0.b, s: q0.s, r, a: q0.b * q0.b - r * q0.s };
        const radicand = lin(1, q.a);
        return numDraft({
          variant: "radical", level: 5, steps: 3, closer: "value", key: r, params: q, errs: s5Rad,
          specs: [
            { why: "extra", tag: "extraneous_root_unchecked", trace: "Kept the solution that fails when substituted back into the original equation." },
            { why: "sum", tag: "answered_intermediate_value", trace: "Reported the sum of the two solutions of the squared equation.", recipe: "wrong-operation" },
            { why: "prod", tag: "answered_intermediate_value", trace: "Reported the product of the two solutions.", recipe: "wrong-base" },
            { why: "given", tag: "wrong_target_quantity", trace: "Reported the number being subtracted on the right side.", recipe: "read-input" },
            { why: "sqVal", tag: "answered_intermediate_value", trace: "Reported the value of the squared side instead of $x$.", recipe: "stop-early" },
          { why: "noCross", tag: "radical_distribution_error", trace: "Squared the right side as $x^2 + b^2$, leaving out the middle term.", recipe: "missing-term" }
          ],
          stem: `What is the value of $x$ that satisfies the equation $\\sqrt{${radicand}} = ${lin(1, -q.b)}$?`,
          solution: [
            { latex: `${radicand} = (${lin(1, -q.b)})^2`, annotation: "Square both sides." },
            { latex: `x = ${r} \\text{ or } x = ${q.s}`, annotation: "Solve the quadratic." },
            { latex: `\\sqrt{${radicand.replace("x", `(${q.s})`)}} \\ne ${q.s - q.b}`, annotation: `A square root cannot equal a negative number, so only ${r} works in the original equation.` }
          ],
          hints: ["Check each solution in the original equation."]
        });
      }, { b: 3, s: 0 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), b: nonzero(-6, 6, rng) }), (q) => {
      if (q.a + q.b === 0 || 2 * q.a + q.b === 0) return null;
      const key = -(q.a + q.b);
      return numDraft({
        variant: "rational", level: 5, steps: 3, closer: "value", key, params: q, errs: s5Rat,
        specs: [
          { why: "excluded", tag: "extraneous_root_unchecked", trace: `Kept ${q.a}, which makes the denominator zero.` },
          { why: "plusB", tag: "answered_intermediate_value", trace: "Reported the opposite of the correct solution.", recipe: "sign-slip" },
          { why: "neg", tag: "domain_exclusion_forgotten", trace: "Used the opposite of the excluded value.", recipe: "wrong-side" },
          { why: "sq", tag: "answered_intermediate_value", trace: "Reported the common numerator instead of solving.", recipe: "stop-early" }
        ],
        stem: `What is the value of $x$ that satisfies the equation $\\frac{${polyTex([1, q.b, 0])}}{${lin(1, -q.a)}} = \\frac{${q.a * q.a + q.a * q.b}}{${lin(1, -q.a)}}$?`,
        solution: [
          { latex: `${polyTex([1, q.b, -(q.a * q.a + q.a * q.b)])} = 0`, annotation: `The denominators match, so set the numerators equal. Note $x \\ne ${q.a}$.` },
          { latex: `(x - ${q.a < 0 ? `(${q.a})` : q.a})(x ${q.a + q.b < 0 ? "-" : "+"} ${Math.abs(q.a + q.b)}) = 0`, annotation: `The solutions are $x = ${q.a}$ and $x = ${key}$.` },
          { annotation: `$x = ${q.a}$ makes the denominator zero, so the solution is ${key}.` }
        ],
        hints: ["A value that makes a denominator zero cannot be a solution."]
      });
    }, { a: 3, b: 2 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "radical") {
      const sols: number[] = [];
      for (let x = -40; x <= 60; x++) { const rad = x + q.a; if (rad >= 0 && Math.abs(Math.sqrt(rad) - (x - q.b)) < 1e-9) sols.push(x); }
      return sols.length === 1 && sols[0] === key && (q.r - q.b) ** 2 === q.r + q.a && (q.s - q.b) ** 2 === q.s + q.a && tracesMatch(p, s5Rad);
    }
    const sols: number[] = [];
    for (let x = -60; x <= 60; x++) if (x !== q.a && Math.abs((x * x + q.b * x) / (x - q.a) - (q.a * q.a + q.a * q.b) / (x - q.a)) < 1e-9) sols.push(x);
    return sols.length === 1 && sols[0] === key && tracesMatch(p, s5Rat);
  }
};

/* ---------- U3.S6 · binomial expansion & coefficient matching ---------- */

const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
const s6Term = {
  noCoef: (q: any) => q.b ** (q.n - q.j),
  powerBug: (q: any) => choose(q.n, q.j) * q.b ** q.j,
  nextTerm: (q: any) => choose(q.n, q.j - 1) * q.b ** (q.n - q.j + 1),
  prevTerm: (q: any) => choose(q.n, q.j + 1) * q.b ** (q.n - q.j - 1),
  coefOnly: (q: any) => choose(q.n, q.j)
};
const s6Match = { sumGiven: (q: any) => q.a * q.a + q.b * q.b, a: (q: any) => q.a, abs: (q: any) => Math.abs(q.a) + Math.abs(q.b), prod: (q: any) => q.a * q.b, twoAB: (q: any) => 2 * q.a * q.b };
const s6Const = { sum: (q: any) => q.a + q.k, other: (q: any) => q.k, b: (q: any) => q.a + q.k + q.a, sq: (q: any) => q.k * q.k, diff: (q: any) => q.k - q.a };

export const u3s6: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ n: rng.int(4, 7), j: rng.int(2, 3), b: nonzero(-4, 4, rng) }), (q) => {
        const key = choose(q.n, q.j) * q.b ** (q.n - q.j);
        if (Math.abs(key) > 700 || q.n - q.j < 2) return null;
        return numDraft({
          variant: "term", level: 5, steps: 2, closer: "what", key, params: q, errs: s6Term,
          specs: [
            { why: "noCoef", tag: "binomial_coefficient_slip", trace: "Left out the binomial coefficient." },
            { why: "powerBug", tag: "binomial_coefficient_slip", trace: "Put the power on the wrong part of the term.", recipe: "wrong-base" },
            { why: "nextTerm", tag: "binomial_coefficient_slip", trace: "Used the term for $x$ to the first power.", recipe: "off-by-one" },
            { why: "prevTerm", tag: "binomial_coefficient_slip", trace: "Used the term for $x$ to the third power.", recipe: "wrong-side" },
            { why: "coefOnly", tag: "binomial_coefficient_slip", trace: "Reported only the binomial coefficient.", recipe: "stop-early" }
          ],
          stem: `What is the coefficient of $x^${q.j}$ in the expansion of $(x ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)})^${q.n}$?`,
          solution: [{ latex: `\\binom{${q.n}}{${q.j}}(${q.b})^{${q.n - q.j}} = ${choose(q.n, q.j)}(${q.b ** (q.n - q.j)}) = ${key}`, annotation: `The $x^${q.j}$ term pairs the ${q.j}th power of $x$ with the ${q.n - q.j}th power of the constant.` }],
          hints: ["Use the binomial theorem: the $x^k$ term is $\\binom{n}{k}x^k b^{n-k}$."]
        });
      }, { n: 5, j: 2, b: 2 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(1, 5), b: nonzero(-5, 5, rng) }), (q) => {
        const key = q.a + q.b;
        return numDraft({
          variant: "match", level: 5, steps: 3, closer: "value", key, params: q, errs: s6Match,
          specs: [
            { why: "sumGiven", tag: "binomial_coefficient_slip", trace: "Added the first and last coefficients of the expanded form." },
            { why: "a", tag: "answered_intermediate_value", trace: "Found $a$ and stopped.", recipe: "stop-early" },
            { why: "abs", tag: "binomial_coefficient_slip", trace: "Ignored the sign of the middle term and used the positive value of $b$.", recipe: "sign-slip" },
            { why: "prod", tag: "wrong_target_quantity", trace: "Multiplied $a$ and $b$ instead of adding.", recipe: "wrong-operation" },
            { why: "twoAB", tag: "answered_intermediate_value", trace: "Reported the coefficient of the middle term.", recipe: "read-input" }
          ],
          stem: `If $(ax + b)^2 = ${polyTex([q.a * q.a, 2 * q.a * q.b, q.b * q.b])}$ for all values of $x$, where $a$ and $b$ are constants and $a > 0$, what is the value of $a + b$?`,
          solution: [
            { latex: `a^2 = ${q.a * q.a}, \\quad b^2 = ${q.b * q.b}`, annotation: "Match the $x^2$ and constant terms." },
            { latex: `2ab = ${2 * q.a * q.b}`, annotation: `Since $a > 0$, the middle term sets the sign of $b$: $a = ${q.a}$, $b = ${q.b}$.` },
            { latex: `a + b = ${key}`, annotation: "Add the two constants." }
          ],
          hints: ["Expand $(ax + b)^2$ and match coefficients."]
        });
      }, { a: 3, b: -2 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), k: nonzero(-8, 8, rng) }), (q) => {
      if (q.a === q.k || q.a + q.k === 0) return null;
      const key = q.a * q.k;
      return numDraft({
        variant: "const", level: 3, steps: 2, closer: "value", key, params: q, errs: s6Const,
        specs: [
          { why: "sum", tag: "binomial_coefficient_slip", trace: "Reported the middle coefficient, which is the sum of the two constants." },
          { why: "other", tag: "wrong_target_quantity", trace: "Reported the missing constant instead of the product.", recipe: "stop-early" },
          { why: "b", tag: "answered_intermediate_value", trace: "Added the given constant to the middle coefficient.", recipe: "wrong-operation" },
          { why: "sq", tag: "binomial_coefficient_slip", trace: "Squared the missing constant.", recipe: "not-powered" },
          { why: "diff", tag: "wrong_target_quantity", trace: "Subtracted the constants.", recipe: "sign-slip" }
        ],
        stem: `For all values of $x$, $(${lin(1, q.a)})(x + k) = x^2 ${q.a + q.k < 0 ? "-" : "+"} ${Math.abs(q.a + q.k) === 1 ? "" : Math.abs(q.a + q.k)}x + c$, where $k$ and $c$ are constants. What is the value of $c$?`,
        solution: [
          { latex: `${q.a} + k = ${q.a + q.k}`, annotation: "The middle coefficient is the sum of the constants." },
          { latex: `c = ${q.a}(${q.k}) = ${key}`, annotation: "The last term is their product." }
        ],
        hints: ["Expand the product and compare the coefficients."]
      });
    }, { a: 3, k: 8 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "term") {
      // Independent: expand (x + b)^n by repeated multiplication and read the coefficient.
      let c = [1];
      for (let i = 0; i < q.n; i++) { const nx = new Array(c.length + 1).fill(0) as number[]; c.forEach((v, d) => { nx[d + 1] = (nx[d + 1] as number) + v; nx[d] = (nx[d] as number) + v * q.b; }); c = nx; }
      return c[q.j] === key && tracesMatch(p, s6Term);
    }
    if (variant === "match") return (q.a * q.a) > 0 && q.a > 0 && key === q.a + q.b && [-3, 0, 2, 5].every((x) => (q.a * x + q.b) ** 2 === q.a * q.a * x * x + 2 * q.a * q.b * x + q.b * q.b) && tracesMatch(p, s6Match);
    return key === q.a * q.k && [-2, 1, 4].every((x) => (x + q.a) * (x + q.k) === x * x + (q.a + q.k) * x + key) && tracesMatch(p, s6Const);
  }
};

/* ---------- U3.S7 · complex numbers ---------- */

const s7Prod = {
  iSqPlus: (q: any) => cx(q.a * q.c + q.b * q.d, q.a * q.d + q.b * q.c),
  noCross: (q: any) => cx(q.a * q.c, q.b * q.d),
  crossSign: (q: any) => cx(q.a * q.c - q.b * q.d, q.a * q.d - q.b * q.c),
  dropI: (q: any) => String(q.a * q.c - q.b * q.d + q.a * q.d + q.b * q.c),
  added: (q: any) => cx(q.a + q.c, q.b + q.d)
};
const CYCLES = {
  true: [[1, 0], [0, 1], [-1, 0], [0, -1]],
  iSqPlus: [[1, 0], [0, 1], [1, 0], [0, 1]],
  shifted: [[0, 1], [-1, 0], [0, -1], [1, 0]],
  mod3: [[1, 0], [0, 1], [-1, 0]],
  dropNeg: [[1, 0], [0, 1], [-1, 0], [0, 1]]
} as const;
const sumPowers = (exps: number[], tbl: ReadonlyArray<readonly [number, number]>, len: number): [number, number] =>
  exps.reduce<[number, number]>((acc, e) => { const v = tbl[e % len] as readonly [number, number]; return [acc[0] + v[0], acc[1] + v[1]]; }, [0, 0]);
const powTxt = (tbl: ReadonlyArray<readonly [number, number]>, len: number) => (q: any): string | null => { const [a, b] = sumPowers(q.e, tbl, len); return cx(a, b); };
const s7Pow = {
  iSqPlus: powTxt(CYCLES.iSqPlus, 4),
  shifted: powTxt(CYCLES.shifted, 4),
  mod3: powTxt(CYCLES.mod3, 3),
  dropNeg: powTxt(CYCLES.dropNeg, 4)
};
const s7Roots = {
  real: (q: any) => `\\pm ${q.m}`,
  single: (q: any) => `${q.m}i`,
  noRoot: (q: any) => `\\pm ${q.m * q.m}i`,
  negOnly: (q: any) => `-${q.m}i`
};

export const u3s7: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ a: nonzero(-5, 5, rng), b: nonzero(-5, 5, rng), c: nonzero(-5, 5, rng), d: nonzero(-5, 5, rng) }), (q) => {
        const key = cx(q.a * q.c - q.b * q.d, q.a * q.d + q.b * q.c);
        return textDraft({
          variant: "product", level: 3, steps: 2, closer: "what", kind: "latex", keyText: key, params: q, errs: s7Prod,
          specs: [
            { why: "iSqPlus", tag: "complex_i_slip", trace: "Used $i^2 = 1$ instead of $-1$.", recipe: "sign-slip" },
            { why: "noCross", tag: "complex_i_slip", trace: "Multiplied the real parts and the imaginary parts and skipped the cross terms.", recipe: "missing-term" },
            { why: "crossSign", tag: "complex_i_slip", trace: "Subtracted the cross terms.", recipe: "wrong-operation" },
            { why: "dropI", tag: "complex_i_slip", trace: "Combined the real and imaginary parts into one real number.", recipe: "stop-early" },
            { why: "added", tag: "answered_intermediate_value", trace: "Added the two numbers instead of multiplying.", recipe: "wrong-base" }
          ],
          stem: `What is the product $(${cx(q.a, q.b)})(${cx(q.c, q.d)})$, where $i = \\sqrt{-1}$?`,
          solution: [
            { latex: sumTex([[q.a * q.c, ""], [q.a * q.d, "i"], [q.b * q.c, "i"], [q.b * q.d, "i^2"]]), annotation: "Multiply every term by every term." },
            { latex: key, annotation: "Replace $i^2$ with $-1$ and combine the real parts and the imaginary parts." }
          ],
          hints: ["Remember that $i^2 = -1$."]
        });
      }, { a: 2, b: 3, c: 1, d: -4 });
    }
    if (which === 1) {
      return attempt(() => ({ e: [rng.int(5, 60), rng.int(5, 60), rng.int(5, 60)] }), (q) => {
        const [ra, rb] = sumPowers(q.e, CYCLES.true, 4);
        const key = cx(ra, rb);
        return textDraft({
          variant: "powers", level: 4, steps: 3, closer: "value", kind: "latex", keyText: key, params: q, errs: s7Pow,
          specs: [
            { why: "iSqPlus", tag: "complex_i_slip", trace: "Used $i^2 = 1$.", recipe: "sign-slip" },
            { why: "shifted", tag: "complex_i_slip", trace: "Matched the remainder to the cycle starting at $i^1$ instead of $i^0$.", recipe: "off-by-one" },
            { why: "mod3", tag: "complex_i_slip", trace: "Used a cycle of length 3.", recipe: "wrong-base" },
            { why: "dropNeg", tag: "complex_i_slip", trace: "Used $i^3 = i$.", recipe: "rule-almost-right" }
          ],
          stem: `What is the value of $i^{${q.e[0]}} + i^{${q.e[1]}} + i^{${q.e[2]}}$, where $i = \\sqrt{-1}$?`,
          solution: [{ annotation: "Powers of $i$ repeat every four: $1, i, -1, -i$. Reduce each exponent mod 4." }, { latex: key, annotation: "Add the three values." }],
          hints: ["Divide each exponent by 4 and use the remainder."]
        });
      }, { e: [17, 22, 31] });
    }
    return attempt(() => ({ m: rng.int(2, 12), form: rng.int(0, 2), c: rng.int(2, 4) }), (q) => textDraft({
      variant: "roots", level: 3, steps: 2, closer: "what", kind: "latex", keyText: `\\pm ${q.m}i`, params: q, errs: s7Roots,
      specs: [
        { why: "real", tag: "complex_i_slip", trace: "Ignored that the right side is negative and gave real solutions.", recipe: "sign-slip" },
        { why: "single", tag: "complex_i_slip", trace: "Gave only the positive imaginary solution.", recipe: "missing-term" },
        { why: "noRoot", tag: "complex_i_slip", trace: "Did not take the square root of the number.", recipe: "stop-early" },
        { why: "negOnly", tag: "complex_i_slip", trace: "Gave only the negative imaginary solution.", recipe: "rule-almost-right" }
      ],
      stem: `What are the solutions of the equation ${q.form === 0 ? `$z^2 = -${q.m * q.m}$` : q.form === 1 ? `$z^2 + ${q.m * q.m} = 0$` : `$${q.c}z^2 + ${q.c * q.m * q.m} = 0$`}, where $z$ is a complex number?`,
      solution: [{ latex: `z^2 = -${q.m * q.m}`, annotation: "Isolate $z^2$." }, { latex: `z = \\pm \\sqrt{-${q.m * q.m}} = \\pm ${q.m}i`, annotation: "Take both square roots; $\\sqrt{-1} = i$." }],
      hints: ["There are two square roots, and $\\sqrt{-1} = i$."]
    }), { m: 7, form: 0, c: 2 });
  },
  verify(p) {
    const { q, variant, keyText } = readItem(p);
    if (variant === "product") {
      const re = q.a * q.c - q.b * q.d;
      const im = q.a * q.d + q.b * q.c;
      return keyText === cx(re, im) && tracesMatch(p, s7Prod);
    }
    if (variant === "powers") {
      // Independent: multiply i repeatedly.
      let re = 0; let im = 0;
      for (const e of q.e as number[]) { let r = 1; let i = 0; for (let k = 0; k < e; k++) { const nr = -i; const ni = r; r = nr; i = ni; } re += r; im += i; }
      return keyText === cx(re, im) && tracesMatch(p, s7Pow);
    }
    // roots: (m i)^2 = -m^2 and (-m i)^2 = -m^2.
    return keyText === `\\pm ${q.m}i` && -(q.m * q.m) === -q.m * q.m && tracesMatch(p, s7Roots);
  }
};
