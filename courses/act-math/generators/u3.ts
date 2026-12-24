/** Unit 3 generators: expressions, quadratics, parabolas, polynomials, radical and rational equations, binomials, complex numbers. */
import { tracesMatch, metaOf, type SkillGen } from "./kit.ts";
import { attempt, cx, evalPoly, numDraft, polyTex, polyVerify, ratio, readItem, textDraft } from "./build.ts";
import { at, par, sumTex, undo, xm } from "./util.ts";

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
          { why: "noCross", tag: "freshman_square", trace: `This leaves out the middle terms. The product $${sumTex([[q.a * q.b, 'x']])}$ appears twice.` },
          { why: "noSqA", tag: "freshman_square", trace: `The ${q.a} has to be squared too: $(${q.a}x)^2 = ${q.a * q.a}x^2$.`, recipe: "not-powered" },
          { why: "halfCross", tag: "freshman_square", trace: `This counts $${sumTex([[q.a * q.b, 'x']])}$ once. It appears twice when you multiply.`, recipe: "stop-early" },
          { why: "signConst", tag: "distribute_negative_dropped", trace: `The last term is $${par(q.b)}^2$, and a square is never negative.`, recipe: "sign-slip" },
          { why: "noSqB", tag: "freshman_square", trace: `The last term has to be squared too: $${par(q.b)}^2 = ${q.b * q.b}$.`, recipe: "wrong-base" }
        ],
        stem: `Which of the following is equivalent to $(${lin(q.a, q.b)})^2$?`,
        solution: [
              { latex: `(${lin(q.a, q.b)})(${lin(q.a, q.b)})`, annotation: "Write the square as a product of two identical binomials." },
              { latex: `${sumTex([[q.a * q.a, 'x^2'], [q.a * q.b, 'x'], [q.a * q.b, 'x'], [q.b * q.b, '']])}`, annotation: "Multiply every term by every term." },
              { latex: `${polyTex(sqArr.key!(q))}`, annotation: "Combine the two middle terms." }
            ],
        hints: ["A square of a binomial has three terms.", `Write $(${lin(q.a, q.b)})(${lin(q.a, q.b)})$. The two middle products are both $${sumTex([[q.a * q.b, 'x']])}$. What do they add to?`]
      }), { a: 2, b: 3 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(1, 5), b: rng.int(1, 8) }), (q) => textDraft({
        variant: "diffsq", level: 2, steps: 2, closer: "which", kind: "latex", keyText: polyTex(dsArr.key!(q)), params: q, errs: textsOf(dsArr),
        specs: [
          { why: "sumSq", tag: "freshman_square", trace: `The last term is ${q.b} times $-${q.b}$, which is negative.` },
          { why: "squareOf", tag: "freshman_square", trace: `This is $(${lin(q.a, -q.b)})^2$. The two factors here have different signs.`, recipe: "rule-almost-right" },
          { why: "noSqA", tag: "freshman_square", trace: `The ${q.a} has to be squared too: $(${q.a}x)^2 = ${q.a * q.a}x^2$.`, recipe: "not-powered" },
          { why: "noSqB", tag: "freshman_square", trace: `The last term has to be squared too: $${q.b} \\cdot ${q.b} = ${q.b * q.b}$.`, recipe: "wrong-base" },
          { why: "crossKept", tag: "distribute_negative_dropped", trace: `This keeps a middle term. The middle products, $${sumTex([[-q.a * q.b, 'x']])}$ and $${sumTex([[q.a * q.b, 'x']])}$, cancel.`, recipe: "missing-term" }
        ],
        stem: `Which of the following is equivalent to $(${lin(q.a, q.b)})(${lin(q.a, -q.b)})$?`,
        solution: [
              { latex: `${sumTex([[q.a * q.a, 'x^2'], [-q.a * q.b, 'x'], [q.a * q.b, 'x'], [-q.b * q.b, '']])}`, annotation: "Multiply every term by every term." },
              { latex: `${sumTex([[-q.a * q.b, 'x'], [q.a * q.b, 'x']])} = 0`, annotation: "The two middle terms are opposites, so they cancel." },
              { latex: `${polyTex(dsArr.key!(q))}`, annotation: "What is left is a difference of squares." }
            ],
        hints: ["Look at the middle terms after multiplying.", `Find the two middle products: $${lin(q.a, 0)}$ times $-${q.b}$, and ${q.b} times $${lin(q.a, 0)}$. What do they add to?`]
      }), { a: 3, b: 5 });
    }
    if (which === 2) {
      return attempt(() => ({ g: rng.int(2, 6), a: nonzero(1, 4, rng), b: nonzero(-6, 6, rng) }), (q) => {
        if (gcd(q.a, q.b) !== 1) return null;
        const keyT = factText(factChoices.key!(q));
        return textDraft({
          variant: "factor", level: 2, steps: 2, closer: "which", kind: "latex", keyText: keyT, params: q, errs: factErrs,
          specs: [
            { why: "sign", tag: "distribute_negative_dropped", trace: `This has the wrong sign inside the parentheses. $${sumTex([[q.g * q.b, 'x']])}$ divided by $${q.g}x$ is $${q.b}$.` },
            { why: "noX", tag: "factor_missed_gcf", trace: "This is not finished. The terms inside the parentheses still share a factor of $x$.", recipe: "missing-term" },
            { why: "noG", tag: "factor_missed_gcf", trace: `This is not finished. The terms inside the parentheses still share a factor of ${q.g}.`, recipe: "rule-almost-right" },
            { why: "halfG", tag: "factor_missed_gcf", trace: `This divides $${sumTex([[q.g * q.b, 'x']])}$ by $x$ only. Divide it by ${q.g} as well.`, recipe: "wrong-base" }
          ],
          stem: `Which of the following is the completely factored form of $${polyTex([q.g * q.a, q.g * q.b, 0])}$?`,
          solution: [
              { latex: `${q.g * q.a} = ${q.g} \\cdot ${q.a}, \\quad ${q.g * q.b} = ${q.g} \\cdot ${par(q.b)}`, annotation: `The greatest number that divides both coefficients is ${q.g}, and both terms contain $x$. The greatest common factor is $${q.g}x$.` },
              { latex: `\\frac{${polyTex([q.g * q.a, 0, 0])}}{${q.g}x} = ${polyTex([q.a, 0])}, \\quad \\frac{${sumTex([[q.g * q.b, 'x']])}}{${q.g}x} = ${q.b}`, annotation: `Divide each term by $${q.g}x$.` },
              { latex: `${polyTex([q.g * q.a, q.g * q.b, 0])} = ${keyT}`, annotation: "Write the common factor outside and the results inside." }
            ],
          hints: ["Find the greatest common factor of the coefficients and of the variable parts.", `Both terms, $${polyTex([q.g * q.a, 0, 0])}$ and $${sumTex([[q.g * q.b, 'x']])}$, contain $x$. What is the greatest number that divides both ${q.g * q.a} and ${Math.abs(q.g * q.b)}?`]
        });
      }, { g: 3, a: 2, b: -3 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), b: nonzero(-6, 6, rng) }), (q) => {
      if (q.a === q.b || q.a + q.b === 0) return null;
      return textDraft({
        variant: "ops", level: 4, steps: 3, closer: "which", kind: "latex", keyText: polyTex(opsArr.key!(q)), params: q, errs: textsOf(opsArr),
        specs: [
          { why: "dropNeg", tag: "distribute_negative_dropped", trace: "This subtracts only the first term of the second product. The minus sign applies to all three terms." },
          { why: "added", tag: "distribute_negative_dropped", trace: "This adds the two products. The expression subtracts the second one.", recipe: "wrong-operation" },
          { why: "constSign", tag: "distribute_negative_dropped", trace: `This adds the constants. Subtracting gives $${q.a * q.b} - ${par(q.a * q.b)} = 0$.`, recipe: "missing-term" },
          { why: "half", tag: "answered_intermediate_value", trace: "This counts only one of the two middle terms. Subtracting the second product adds its middle term to the first.", recipe: "stop-early" },
          { why: "noMiddle", tag: "freshman_square", trace: "This leaves out the middle terms. The $x^2$ terms and constants cancel, but the $x$ terms do not.", recipe: "rule-almost-right" }
        ],
        stem: `Which of the following is equivalent to $(${lin(1, q.a)})(${lin(1, q.b)}) - (${lin(1, -q.a)})(${lin(1, -q.b)})$?`,
        solution: [
              { latex: `(${lin(1, q.a)})(${lin(1, q.b)}) = ${polyTex([1, q.a + q.b, q.a * q.b])}`, annotation: "Expand the first product." },
              { latex: `(${lin(1, -q.a)})(${lin(1, -q.b)}) = ${polyTex([1, -(q.a + q.b), q.a * q.b])}`, annotation: "Expand the second product." },
              { latex: `${polyTex([1, q.a + q.b, q.a * q.b])} ${sumTex([[-1, 'x^2'], [q.a + q.b, 'x'], [-q.a * q.b, '']]).replace('-', '- ')}`, annotation: "Subtract. The minus sign changes every sign in the second product." },
              { latex: `${polyTex(opsArr.key!(q))}`, annotation: "Combine. The $x^2$ terms and the constants cancel." }
            ],
        hints: ["Put the second product in parentheses and distribute the minus sign to every term.", `The first product is $${polyTex([1, q.a + q.b, q.a * q.b])}$. Expand the second one, put it in parentheses, and then subtract every term.`]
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
            { why: "sign", tag: "vieta_sign_error", trace: "This has the wrong sign. The sum is $-\\frac{b}{a}$, not $\\frac{b}{a}$." },
            { why: "prod", tag: "vieta_sign_error", trace: "This is the product of the solutions. The question asks for their sum.", recipe: "wrong-side" },
            { why: "negB", tag: "answered_intermediate_value", trace: `This is $-b$. It still has to be divided by $a$, which is ${q.a}.`, recipe: "stop-early" },
            { why: "bRaw", tag: "answered_intermediate_value", trace: "This is $b$, the number multiplied by $x$. The sum is $-\\frac{b}{a}$.", recipe: "read-input" },
            { why: "cRaw", tag: "vieta_sign_error", trace: "This is the constant term, which does not give the sum of the solutions.", recipe: "missing-term" }
          ],
          stem: `What is the sum of the solutions of the equation $${polyTex([q.a, -q.a * (q.r + q.s), q.a * q.r * q.s])} = 0$?`,
          solution: [
              { latex: `a = ${q.a}, \\quad b = ${-q.a * (q.r + q.s)}`, annotation: "In $ax^2 + bx + c = 0$, the solutions add to $-\\frac{b}{a}$. Read $a$ and $b$ from the equation." },
              { latex: `-\\frac{b}{a} = ${q.a === 1 ? `-(${-(q.r + q.s)})` : `-\\frac{${-q.a * (q.r + q.s)}}{${q.a}}`} = ${q.r + q.s}`, annotation: "Put them in. You don't need to solve the equation." }
            ],
          hints: ["Compare the equation with $a(x - r)(x - s) = 0$.", `Here $a = ${q.a}$ and $b = ${-q.a * (q.r + q.s)}$. The sum of the solutions is $-\\frac{b}{a}$. Watch the sign of $b$.`]
        });
      }, { a: 1, r: 3, s: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ r: nonzero(-8, 8, rng), s: nonzero(-8, 8, rng) }), (q) => {
        if (q.r === q.s || q.r + q.s === 0 || Math.abs(q.r) === Math.abs(q.s)) return null;
        return textDraft({
          variant: "build", level: 3, steps: 2, closer: "which", fade: true, kind: "latex", keyText: `${polyTex(s2Build.key!(q))} = 0`, params: q, errs: buildTexts(s2Build),
          specs: [
            { why: "signB", tag: "vieta_sign_error", trace: `The $x$ term has the wrong sign. The $x$ terms are $${sumTex([[-q.r, 'x']])}$ and $${sumTex([[-q.s, 'x']])}$.` },
            { why: "signC", tag: "vieta_sign_error", trace: `The constant has the wrong sign. It is the product of the solutions, $(${q.r})(${q.s})$.`, recipe: "wrong-operation" },
            { why: "both", tag: "vieta_sign_error", trace: `Both signs are wrong. The $x$ terms are $${sumTex([[-q.r, 'x']])}$ and $${sumTex([[-q.s, 'x']])}$, and the constant is $(${q.r})(${q.s})$.`, recipe: "rule-almost-right" },
            { why: "diffB", tag: "vieta_sign_error", trace: `This subtracts the solutions to get the $x$ term. The $x$ terms $${sumTex([[-q.r, 'x']])}$ and $${sumTex([[-q.s, 'x']])}$ are added.`, recipe: "wrong-base" }
          ],
          stem: `Which of the following quadratic equations has the solutions $x = ${q.r}$ and $x = ${q.s}$?`,
          solution: [
              { latex: `(${xm(q.r)})(${xm(q.s)}) = 0`, annotation: "Each solution $r$ gives a factor $x - r$." },
              { latex: `${sumTex([[1, 'x^2'], [-q.s, 'x'], [-q.r, 'x'], [q.r * q.s, '']])} = 0`, annotation: "Multiply every term by every term." },
              { latex: `${polyTex(s2Build.key!(q))} = 0`, annotation: "Combine the $x$ terms." }
            ],
          hints: ["A solution $r$ comes from the factor $x - r$.", `The factors are $(${xm(q.r)})$ and $(${xm(q.s)})$. Multiply them. What are the two $x$ terms?`]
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
            { why: "drop4", tag: "discriminant_sign_or_4a_drop", trace: `This solves $${b * b} - ${sumTex([[q.a, 'k']])} = 0$, which leaves the 4 out of $4ac$.` },
            { why: "half", tag: "discriminant_sign_or_4a_drop", trace: `This uses $2ac$. The discriminant has $4ac$, which is $${4 * q.a}k$ here.`, recipe: "rule-almost-right" },
            { why: "neg", tag: "discriminant_sign_or_4a_drop", trace: `This has the wrong sign. $${par(b)}^2$ is positive, so $${4 * q.a}k$ must be positive too.`, recipe: "sign-slip" },
            { why: "root", tag: "wrong_target_quantity", trace: `The equation's one solution is $x = ${-q.m}$. This has its opposite, and the question asks for $k$, not $x$.`, recipe: "read-input" },
            { why: "b", tag: "answered_intermediate_value", trace: "This is the number multiplied by $x$ in the equation. The question asks for $k$.", recipe: "stop-early" }
          ],
          stem: `In the equation $${q.a === 1 ? "" : q.a}x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x + k = 0$, $k$ is a constant. What is the value of $k$ for which the equation has exactly one real solution?`,
          solution: [
              { latex: `${par(b)}^2 - 4(${q.a})(k) = 0`, annotation: "Exactly one real solution means the discriminant, $b^2 - 4ac$, is 0." },
              { latex: `${b * b} - ${4 * q.a}k = 0`, annotation: "Simplify." },
              { latex: `k = ${b * b} \\div ${4 * q.a} = ${k}`, annotation: `Add $${4 * q.a}k$ to both sides, and then divide by ${4 * q.a}.` }
            ],
          hints: ["The discriminant is $b^2 - 4ac$.", `In $b^2 - 4ac$, use ${q.a} for $a$, ${b} for $b$ and $k$ for $c$. Then set it equal to 0.`]
        });
      }, { a: 1, m: 3 });
    }
    return attempt(() => ({ r: nonzero(-8, 8, rng), s: nonzero(-8, 8, rng) }), (q) => {
      if (q.r === q.s || q.r + q.s === 0 || Math.abs(q.r) === Math.abs(q.s) || q.r * q.s === q.r + q.s) return null;
      const key = Math.max(q.r, q.s);
      return numDraft({
        variant: "solve", level: 3, steps: 3, closer: "what", fade: true, key, params: q, errs: s2Solve,
        specs: [
          { why: "other", tag: "wrong_target_quantity", trace: "This is the other solution. The question asks for the greatest one." },
          { why: "negMax", tag: "vieta_sign_error", trace: "This is a number from inside a factor. The solution is its opposite.", recipe: "sign-slip" },
          { why: "negMin", tag: "vieta_sign_error", trace: "This is the opposite of the smaller solution. Set each factor equal to 0 and solve.", recipe: "rule-almost-right" },
          { why: "sum", tag: "answered_intermediate_value", trace: "This is the sum of the two solutions.", recipe: "wrong-operation" },
          { why: "prod", tag: "answered_intermediate_value", trace: "This is the product of the two solutions.", recipe: "wrong-base" }
        ],
        stem: `What is the greatest solution of the equation $${polyTex([1, -(q.r + q.s), q.r * q.s])} = 0$?`,
        solution: [
              { latex: `(${-q.r})(${-q.s}) = ${q.r * q.s}, \\quad ${-q.r} + ${par(-q.s)} = ${-(q.r + q.s)}`, annotation: `Find two numbers that multiply to ${q.r * q.s} and add to ${-(q.r + q.s)}.` },
              { latex: `(${xm(q.r)})(${xm(q.s)}) = 0`, annotation: "Use those numbers to factor." },
              { latex: `x = ${q.r} \\text{ or } x = ${q.s}`, annotation: "Set each factor equal to 0 and solve." },
              { latex: `${key} > ${Math.min(q.r, q.s)}`, annotation: "The question asks for the greater one." }
            ],
        hints: ["Factor, then set each factor to zero.", `Which two numbers multiply to ${q.r * q.s} and add to ${-(q.r + q.s)}? Use them to write two factors.`]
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
            { why: "sum", tag: "axis_of_symmetry_not_midpoint", trace: "This is the sum of the intercepts. Divide by 2 to find the midpoint." },
            { why: "halfWidth", tag: "axis_of_symmetry_not_midpoint", trace: `This is half the distance between the intercepts. Start at ${q.p} and move right that far.`, recipe: "wrong-base" },
            { why: "width", tag: "axis_of_symmetry_not_midpoint", trace: "This is the distance between the intercepts, not the point halfway between them.", recipe: "stop-early" },
            { why: "neg", tag: "vertex_form_sign_flip", trace: "This has the wrong sign. The vertex is halfway between the two intercepts.", recipe: "sign-slip" },
            { why: "prod", tag: "axis_of_symmetry_not_midpoint", trace: "This multiplies the intercepts. The midpoint is their average.", recipe: "wrong-operation" }
          ],
          stem: `A parabola in the standard $(x, y)$ coordinate plane has $x$-intercepts at $(${q.p}, 0)$ and $(${q.q}, 0)$. What is the $x$-coordinate of the vertex of the parabola?`,
          solution: [
              { latex: `${q.p} + ${par(q.q)} = ${q.p + q.q}`, annotation: "Add the two $x$-intercepts." },
              { latex: `${q.p + q.q} \\div 2 = ${key}`, annotation: "Divide by 2 to find the number halfway between them." }
            ],
          hints: ["The axis of symmetry is the midpoint of the $x$-intercepts.", `The vertex is halfway between ${q.p} and ${q.q} on the $x$-axis. Add the two numbers. What comes next?`]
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
          { why: "neg", tag: "vertex_form_sign_flip", trace: `This has the wrong sign. Find the value of $x$ that makes $(${lin(1, -q.h)})$ equal to 0.` },
          { why: "k", tag: "wrong_target_quantity", trace: "This is the $y$-coordinate of the vertex. The question asks for the $x$-coordinate.", recipe: "wrong-side" as const },
          { why: "a", tag: "answered_intermediate_value", trace: "This is the number in front of the square. It sets how narrow the parabola is, not where the vertex is.", recipe: "read-input" as const },
          { why: "hk", tag: "answered_intermediate_value", trace: "This adds the two coordinates of the vertex. The question asks for only the $x$-coordinate.", recipe: "wrong-operation" as const },
          { why: "ah", tag: "answered_intermediate_value", trace: `This multiplies the $x$-coordinate by ${q.a}. The number in front does not move the vertex.`, recipe: "wrong-base" as const }
        ];
        const specsY = [
          { why: "h", tag: "wrong_target_quantity", trace: "This is the $x$-coordinate of the vertex. The question asks for the $y$-coordinate.", recipe: "wrong-side" as const },
          { why: "negH", tag: "vertex_form_sign_flip", trace: "This is the number inside the parentheses, which gives the $x$-coordinate.", recipe: "sign-slip" as const },
          { why: "ak", tag: "answered_intermediate_value", trace: `This multiplies the constant by ${q.a}. At the vertex, the ${q.a} is multiplied by 0.`, recipe: "wrong-base" as const },
          { why: "hk", tag: "answered_intermediate_value", trace: "This adds the two coordinates of the vertex. The question asks for only the $y$-coordinate.", recipe: "wrong-operation" as const },
          { why: "negK", tag: "vertex_form_sign_flip", trace: "This has the wrong sign. The constant outside the parentheses keeps its sign.", recipe: "rule-almost-right" as const }
        ];
        return numDraft({
          variant: askX ? "vertexX" : "vertexY", level: 2, steps: 2, closer: "what", key: askX ? q.h : q.k, params: q, errs: askX ? s3VertX : s3VertY,
          specs: askX ? specsX : specsY,
          stem: `In the standard $(x, y)$ coordinate plane, the graph of $${form}$ is a parabola. What is the ${askX ? "$x$" : "$y$"}-coordinate of the vertex of the parabola?`,
          solution: [
              ...(askX ? [
                { latex: `${lin(1, -q.h)} = 0`, annotation: "The graph turns where the squared part is as small as it can be, which is 0." },
                { latex: `x = ${q.h}`, annotation: undo(-q.h) }
              ] : [
                { latex: `x = ${q.h}`, annotation: `At the vertex, the squared part is 0, so $${lin(1, -q.h)} = 0$.` },
                { latex: `y = ${q.a === 1 ? "" : q.a === -1 ? "-" : q.a}(0)^2 ${kText} = ${q.k}`, annotation: "Put 0 in for the squared part." }
              ])
            ],
          hints: ["Compare the equation with $y = a(x - h)^2 + k$.", `${askX ? `The graph turns where the square is 0. What value of $x$ makes $(${lin(1, -q.h)})$ equal to 0?` : `At the vertex, $(${lin(1, -q.h)})^2$ equals 0. What is left on the right side of the equation?`}`]
        });
      }, { a: 2, h: -3, k: 5 });
    }
    return attempt(() => ({ a: rng.pick([2, 3, 4, 5, 6, 8, 10, 16]), T: rng.int(1, 8), obj: rng.pick(["ball", "rocket", "stone", "arrow"]), verb: rng.pick(["thrown", "launched", "fired"]) }), (q) => q.a * q.T * q.T > 700 ? null : numDraft({
      variant: "model", level: 4, steps: 3, closer: "what", modeling: true, key: q.a * q.T * q.T, params: q, errs: s3Model,
      specs: [
        { why: "T", tag: "wrong_target_quantity", trace: "This is the time, in seconds, when the height is greatest. The question asks for the height." },
        { why: "b", tag: "answered_intermediate_value", trace: "This is the number multiplied by $t$ in the formula, not a height.", recipe: "read-input" },
        { why: "half", tag: "discriminant_sign_or_4a_drop", trace: `This is only $${2 * q.a * q.T}(${q.T})$. The height also includes $-${q.a}(${q.T})^2$.`, recipe: "rule-almost-right" },
        { why: "aT", tag: "answered_intermediate_value", trace: `This is $${q.a} \\times ${q.T}$. The time has to be squared.`, recipe: "not-powered" },
        { why: "atOne", tag: "wrong_target_quantity", trace: "This is the height after 1 second. The greatest height comes at another time.", recipe: "wrong-side" }
      ],
      stem: `The height, in feet, of ${q.obj === "arrow" ? "an" : "a"} ${q.obj} $t$ seconds after it is ${q.verb} is given by $h(t) = -${q.a}t^2 + ${2 * q.a * q.T}t$. What is the maximum height, in feet, that the ${q.obj} reaches?`,
      solution: [
              { latex: `t = -\\frac{b}{2a} = -\\frac{${2 * q.a * q.T}}{2(-${q.a})} = ${q.T}`, annotation: "The graph opens downward, so the maximum is at the vertex. Find its time." },
              { latex: `h(${q.T}) = -${q.a}(${q.T})^2 + ${2 * q.a * q.T}(${q.T})`, annotation: "Put that time into the height formula." },
              { latex: `-${q.a * q.T * q.T} + ${2 * q.a * q.T * q.T} = ${q.a * q.T * q.T}`, annotation: "Simplify." }
            ],
      hints: ["The maximum of a downward-opening parabola is at its vertex.", `Here $a = -${q.a}$ and $b = ${2 * q.a * q.T}$. The greatest height is at $t = -\\frac{b}{2a}$. Find that time, and then put it into $h(t)$.`]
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
            { why: "sign", tag: "factor_theorem_sign", trace: "This has the wrong sign. The number changes sign when it moves to the other side of the equation." },
            { why: "noDiv", tag: "answered_intermediate_value", trace: `This is the value of $${sumTex([[q.r, 'k']])}$. Divide by ${q.r} to get $k$.`, recipe: "stop-early" },
            { why: "wrongRoot", tag: "factor_theorem_sign", trace: `This puts ${-q.r} in for $x$. The factor $${lin(1, -q.r)}$ is 0 when $x = ${q.r}$.`, recipe: "wrong-side" },
            { why: "value", tag: "answered_intermediate_value", trace: `This is the sum of the terms without $k$. It still has to be set against $${sumTex([[q.r, 'k']])}$.`, recipe: "read-input" }
          ],
          stem: `In the polynomial $x^3 ${q.a < 0 ? "-" : "+"} ${Math.abs(q.a) === 1 ? "" : Math.abs(q.a)}x^2 + kx ${c < 0 ? "-" : "+"} ${Math.abs(c)}$, $k$ is a constant. If $${lin(1, -q.r)}$ is a factor of the polynomial, what is the value of $k$?`,
          solution: [
              { latex: `${par(q.r)}^3 ${q.a < 0 ? '-' : '+'} ${Math.abs(q.a) === 1 ? '' : Math.abs(q.a)}(${q.r})^2 + k(${q.r}) ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0`, annotation: `$${lin(1, -q.r)}$ is a factor, so the polynomial equals 0 when $x = ${q.r}$.` },
              { latex: `${sumTex([[q.r ** 3, ''], [q.a * q.r ** 2, ''], [q.r, 'k'], [c, '']])} = 0`, annotation: "Work out the powers and products." },
              { latex: `${sumTex([[q.r, 'k'], [(q.r ** 3 + q.a * q.r ** 2 + c), '']])} = 0`, annotation: "Combine the numbers." },
              { latex: `k = ${-(q.r ** 3 + q.a * q.r ** 2 + c)} \\div ${par(q.r)} = ${q.k}`, annotation: "Solve for $k$." }
            ],
          hints: ["A factor $x - r$ means $r$ is a zero of the polynomial.", `The factor $${lin(1, -q.r)}$ is 0 when $x = ${q.r}$, so the polynomial is 0 there too. Put ${q.r} in for $x$.`]
        });
      }, { r: 2, a: 3, k: -4 });
    }
    if (which === 1) {
      return attempt(() => ({ r: nonzero(-4, 4, rng), a: nonzero(-5, 5, rng), k: nonzero(-6, 6, rng), c: nonzero(-9, 9, rng) }), (q) => {
        const key = pv([1, q.a, q.k, q.c], q.r);
        return numDraft({
          variant: "remainder", level: 4, steps: 2, closer: "what", fade: true, key, params: q, errs: s4Rem,
          specs: [
            { why: "negR", tag: "factor_theorem_sign", trace: `This is the value at $x = ${-q.r}$. The divisor $${lin(1, -q.r)}$ is 0 when $x = ${q.r}$.` },
            { why: "constant", tag: "wrong_target_quantity", trace: "This is the constant term, which is the value at $x = 0$.", recipe: "read-input" },
            { why: "atOne", tag: "answered_intermediate_value", trace: `This is the value at $x = 1$. The divisor is 0 at $x = ${q.r}$.`, recipe: "wrong-base" },
            { why: "divR", tag: "answered_intermediate_value", trace: `This divides the remainder by ${q.r}. The value of the polynomial is already the remainder.`, recipe: "inverted" },
            { why: "dropTop", tag: "answered_intermediate_value", trace: "This leaves out the $x^3$ term.", recipe: "missing-term" }
          ],
          stem: `What is the remainder when $${polyTex([1, q.a, q.k, q.c])}$ is divided by $${lin(1, -q.r)}$?`,
          solution: [
              { latex: `x = ${q.r}`, annotation: `The remainder theorem says that the remainder is the value of the polynomial where $${lin(1, -q.r)} = 0$.` },
              { latex: `p(${q.r}) = ${at([1, q.a, q.k, q.c], q.r)}`, annotation: `Put ${q.r} in for $x$.` },
              { latex: `${sumTex([[q.r ** 3, ''], [q.a * q.r ** 2, ''], [q.k * q.r, ''], [q.c, '']])} = ${key}`, annotation: "Work out each term, and then add." }
            ],
          hints: ["Substitute the zero of the divisor.", `The divisor $${lin(1, -q.r)}$ is 0 when $x = ${q.r}$. Put ${q.r} in for $x$ in the polynomial.`]
        });
      }, { r: 2, a: 1, k: -3, c: 5 });
    }
    return attempt(() => ({ z: [nonzero(-6, 6, rng), nonzero(-6, 6, rng), nonzero(-6, 6, rng)] }), (q) => {
      if (new Set(q.z.map(Math.abs)).size < 3) return null;
      const keyText = factorsText(q.z, [1, 1, 1]);
      return textDraft({
        variant: "zeros", level: 3, steps: 2, closer: "which", fade: true, kind: "latex", keyText, params: q, errs: zerosErr,
        specs: [
          { why: "flipAll", tag: "factor_theorem_sign", trace: `Every sign is backward. For example, $(${xm(-q.z[0]!)})$ is 0 at $x = ${-q.z[0]!}$.` },
          { why: "flipOne", tag: "factor_theorem_sign", trace: `One sign is backward. The factor $(${xm(-q.z[0]!)})$ is 0 at $x = ${-q.z[0]!}$, not at $x = ${q.z[0]}$.`, recipe: "rule-almost-right" },
          { why: "flipTwo", tag: "factor_theorem_sign", trace: `Two signs are backward. Check the factors for the zeros ${q.z[0]} and ${q.z[1]}.`, recipe: "inverted" },
          { why: "dropOne", tag: "answered_intermediate_value", trace: `This has only two factors. The zero $x = ${q.z[2]}$ is missing.`, recipe: "missing-term" },
          { why: "repeat", tag: "wrong_target_quantity", trace: `This uses the zero ${q.z[0]} twice and leaves out ${q.z[2]}.`, recipe: "wrong-base" }
        ],
        stem: `A cubic polynomial $p(x)$ has zeros at $x = ${q.z[0]}$, $x = ${q.z[1]}$ and $x = ${q.z[2]}$. Which of the following could be $p(x)$?`,
        solution: [
              { latex: `${q.z.map((z) => `${z} \\to (${xm(z)})`).join(', \\quad ')}`, annotation: "A zero at $x = r$ comes from the factor $x - r$. Write one factor for each zero." },
              { latex: `${keyText}`, annotation: "Multiply the three factors." }
            ],
        hints: ["A zero at $r$ comes from the factor $x - r$.", `The zero $x = ${q.z[0]}$ comes from the factor $(${xm(q.z[0]!)})$. Write the factors for ${q.z[1]} and ${q.z[2]} the same way.`]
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
            { why: "extra", tag: "extraneous_root_unchecked", trace: "This solves the squared equation but not the original. It makes the right side negative, and a square root is never negative." },
            { why: "sum", tag: "answered_intermediate_value", trace: "This is the sum of the two solutions of the squared equation. Check each one in the original equation.", recipe: "wrong-operation" },
            { why: "prod", tag: "answered_intermediate_value", trace: "This is the product of the two solutions of the squared equation. Check each one in the original equation.", recipe: "wrong-base" },
            { why: "given", tag: "wrong_target_quantity", trace: `This makes the right side, $${lin(1, -q.b)}$, equal to 0. The left side is not 0 there.`, recipe: "read-input" },
            { why: "sqVal", tag: "answered_intermediate_value", trace: `This is the value of $(${lin(1, -q.b)})^2$ at the solution, not the value of $x$.`, recipe: "stop-early" },
          { why: "noCross", tag: "radical_distribution_error", trace: `This squares $${lin(1, -q.b)}$ as $x^2 + ${q.b * q.b}$, which leaves out the middle term, $-${2 * q.b}x$.`, recipe: "missing-term" }
          ],
          stem: `What is the value of $x$ that satisfies the equation $\\sqrt{${radicand}} = ${lin(1, -q.b)}$?`,
          solution: [
              { latex: `${radicand} = (${lin(1, -q.b)})^2 = ${polyTex([1, -2 * q.b, q.b * q.b])}`, annotation: "Square both sides." },
              { latex: `${polyTex([1, -2 * q.b - 1, q.b * q.b - q.a])} = 0`, annotation: "Move everything to one side." },
              { latex: `${q.s === 0 ? `x(${xm(r)})` : `(${xm(r)})(${xm(q.s)})`} = 0 \\Rightarrow x = ${r} \\text{ or } x = ${q.s}`, annotation: "Factor and solve." },
              { latex: `\\sqrt{${q.s + q.a}} = ${q.b - q.s} \\ne ${q.s - q.b}`, annotation: `Check $x = ${q.s}$. The left side is ${q.b - q.s}, but the right side is ${q.s - q.b}, so it fails.` },
              { latex: `\\sqrt{${r + q.a}} = ${r - q.b}, \\quad ${r} - ${q.b} = ${r - q.b}`, annotation: `Check $x = ${r}$. Both sides match, so this is the answer.` }
            ],
          hints: ["Check each solution in the original equation.", `Square both sides: $${radicand} = (${lin(1, -q.b)})^2$. Expand the right side, and then move everything to one side.`]
        });
      }, { b: 3, s: 0 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), b: nonzero(-6, 6, rng) }), (q) => {
      if (q.a + q.b === 0 || 2 * q.a + q.b === 0) return null;
      const key = -(q.a + q.b);
      return numDraft({
        variant: "rational", level: 5, steps: 3, closer: "value", key, params: q, errs: s5Rat,
        specs: [
          { why: "excluded", tag: "extraneous_root_unchecked", trace: `This makes the denominator $${lin(1, -q.a)}$ equal to 0, so it cannot be a solution.` },
          { why: "plusB", tag: "answered_intermediate_value", trace: `This has the wrong sign. Set the factor $(${xm(key)})$ equal to 0.`, recipe: "sign-slip" },
          { why: "neg", tag: "domain_exclusion_forgotten", trace: `This is the opposite of ${q.a}. It does not make the numerators equal.`, recipe: "wrong-side" },
          { why: "sq", tag: "answered_intermediate_value", trace: "This is the numerator on the right side, not a value of $x$.", recipe: "stop-early" }
        ],
        stem: `What is the value of $x$ that satisfies the equation $\\frac{${polyTex([1, q.b, 0])}}{${lin(1, -q.a)}} = \\frac{${q.a * q.a + q.a * q.b}}{${lin(1, -q.a)}}$?`,
        solution: [
              { latex: `${polyTex([1, q.b, 0])} = ${q.a * q.a + q.a * q.b}`, annotation: "The denominators match, so the numerators must be equal." },
              { latex: `${polyTex([1, q.b, -(q.a * q.a + q.a * q.b)])} = (${xm(q.a)})(${xm(key)}) = 0`, annotation: "Move everything to one side and factor." },
              { annotation: `Set each factor equal to 0. This gives $x = ${q.a}$ or $x = ${key}$.` },
              { latex: `x = ${key}`, annotation: `$x = ${q.a}$ makes the denominator $${lin(1, -q.a)}$ equal to 0, so it is not a solution. Only the other value is left.` }
            ],
        hints: ["A value that makes a denominator zero cannot be a solution.", `The denominators match, so the numerators are equal: $${polyTex([1, q.b, 0])} = ${q.a * q.a + q.a * q.b}$. Which value of $x$ would make $${lin(1, -q.a)}$ equal to 0?`]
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
            { why: "noCoef", tag: "binomial_coefficient_slip", trace: `This is only $(${q.b})^${q.n - q.j}$. Multiply it by $\\binom{${q.n}}{${q.j}}$, the number of such terms.` },
            { why: "powerBug", tag: "binomial_coefficient_slip", trace: `This uses $(${q.b})^${q.j}$. The exponents add to ${q.n}, so ${q.b} needs the exponent ${q.n - q.j}.`, recipe: "wrong-base" },
            { why: "nextTerm", tag: "binomial_coefficient_slip", trace: `This is the coefficient of $${q.j - 1 === 1 ? 'x' : `x^${q.j - 1}`}$.`, recipe: "off-by-one" },
            { why: "prevTerm", tag: "binomial_coefficient_slip", trace: `This is the coefficient of $x^${q.j + 1}$.`, recipe: "wrong-side" },
            { why: "coefOnly", tag: "binomial_coefficient_slip", trace: `This is only $\\binom{${q.n}}{${q.j}}$. Multiply it by $(${q.b})^${q.n - q.j}$.`, recipe: "stop-early" }
          ],
          stem: `What is the coefficient of $x^${q.j}$ in the expansion of $(x ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)})^${q.n}$?`,
          solution: [
              { latex: `${q.n} - ${q.j} = ${q.n - q.j}`, annotation: `The exponents add to ${q.n}, so $x^${q.j}$ is paired with $(${q.b})^${q.n - q.j}$.` },
              { latex: `\\binom{${q.n}}{${q.j}} = ${choose(q.n, q.j)}`, annotation: `Count the ways to choose $x$ from ${q.j} of the ${q.n} factors.` },
              { latex: `(${q.b})^${q.n - q.j} = ${q.b ** (q.n - q.j)}`, annotation: "Work out the power of the constant." },
              { latex: `${choose(q.n, q.j)} \\cdot ${par(q.b ** (q.n - q.j))} = ${key}`, annotation: "Multiply." }
            ],
          hints: ["Use the binomial theorem: the $x^k$ term is $\\binom{n}{k}x^k b^{n-k}$.", `The exponents in each term add to ${q.n}, so $x^${q.j}$ goes with $(${q.b})^${q.n - q.j}$. How many terms like that are there?`]
        });
      }, { n: 5, j: 2, b: 2 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(1, 5), b: nonzero(-5, 5, rng) }), (q) => {
        const key = q.a + q.b;
        return numDraft({
          variant: "match", level: 5, steps: 3, closer: "value", key, params: q, errs: s6Match,
          specs: [
            { why: "sumGiven", tag: "binomial_coefficient_slip", trace: "This is $a^2 + b^2$. The question asks for $a + b$." },
            { why: "a", tag: "answered_intermediate_value", trace: "This is the value of $a$. Find $b$ and add it.", recipe: "stop-early" },
            { why: "abs", tag: "binomial_coefficient_slip", trace: `This uses ${Math.abs(q.b)} for $b$. The middle term is negative, so $b$ is negative.`, recipe: "sign-slip" },
            { why: "prod", tag: "wrong_target_quantity", trace: "This is $ab$. The question asks for $a + b$.", recipe: "wrong-operation" },
            { why: "twoAB", tag: "answered_intermediate_value", trace: "This is $2ab$, the number multiplied by $x$.", recipe: "read-input" }
          ],
          stem: `If $(ax + b)^2 = ${polyTex([q.a * q.a, 2 * q.a * q.b, q.b * q.b])}$ for all values of $x$, where $a$ and $b$ are constants and $a > 0$, what is the value of $a + b$?`,
          solution: [
              { latex: "(ax + b)^2 = a^2x^2 + 2abx + b^2", annotation: "Expand the left side." },
              { latex: `a^2 = ${q.a * q.a} \\Rightarrow a = ${q.a}`, annotation: "Match the $x^2$ terms. Because $a > 0$, use the positive root." },
              { latex: `2(${q.a})b = ${2 * q.a * q.b} \\Rightarrow b = ${q.b}`, annotation: "Match the $x$ terms." },
              { latex: `a + b = ${q.a} + ${par(q.b)} = ${key}`, annotation: "Add." }
            ],
          hints: ["Expand $(ax + b)^2$ and match coefficients.", `Expanding gives $a^2x^2 + 2abx + b^2$. So $a^2 = ${q.a * q.a}$ and $2ab = ${2 * q.a * q.b}$. What is $a$, and then what is $b$?`]
        });
      }, { a: 3, b: -2 });
    }
    return attempt(() => ({ a: nonzero(-6, 6, rng), k: nonzero(-8, 8, rng) }), (q) => {
      if (q.a === q.k || q.a + q.k === 0) return null;
      const key = q.a * q.k;
      return numDraft({
        variant: "const", level: 3, steps: 2, closer: "value", key, params: q, errs: s6Const,
        specs: [
          { why: "sum", tag: "binomial_coefficient_slip", trace: `This is the number multiplied by $x$, which is $${q.a} + k$. The constant $c$ is a product.` },
          { why: "other", tag: "wrong_target_quantity", trace: `This is $k$. Multiply it by ${q.a} to get $c$.`, recipe: "stop-early" },
          { why: "b", tag: "answered_intermediate_value", trace: `This adds ${q.a} to the number multiplied by $x$. First find $k$, and then multiply.`, recipe: "wrong-operation" },
          { why: "sq", tag: "binomial_coefficient_slip", trace: `This is $k^2$. The constant $c$ is ${q.a} times $k$.`, recipe: "not-powered" },
          { why: "diff", tag: "wrong_target_quantity", trace: `This subtracts ${q.a} from $k$. The constant $c$ is their product.`, recipe: "sign-slip" }
        ],
        stem: `For all values of $x$, $(${lin(1, q.a)})(x + k) = x^2 ${q.a + q.k < 0 ? "-" : "+"} ${Math.abs(q.a + q.k) === 1 ? "" : Math.abs(q.a + q.k)}x + c$, where $k$ and $c$ are constants. What is the value of $c$?`,
        solution: [
              { latex: `(${lin(1, q.a)})(x + k) = x^2 + (${q.a} + k)x + ${q.a === 1 ? 'k' : q.a === -1 ? '(-k)' : `${par(q.a)}k`}`, annotation: "Expand the left side." },
              { latex: `${q.a} + k = ${q.a + q.k} \\Rightarrow k = ${q.k}`, annotation: "Match the $x$ terms to find $k$." },
              { latex: `c = ${q.a} \\cdot ${par(q.k)} = ${key}`, annotation: `Match the constants: $c$ is ${q.a} times $k$.` }
            ],
        hints: ["Expand the product and compare the coefficients.", `The $x$ terms give $${q.a} + k = ${q.a + q.k}$. Find $k$. How does $c$ come from ${q.a} and $k$?`]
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
            { why: "iSqPlus", tag: "complex_i_slip", trace: "This uses 1 for $i^2$. The value of $i^2$ is $-1$.", recipe: "sign-slip" },
            { why: "noCross", tag: "complex_i_slip", trace: `This leaves out two of the products, $${cx(0, q.a * q.d)}$ and $${cx(0, q.b * q.c)}$, and does not replace $i^2$.`, recipe: "missing-term" },
            { why: "crossSign", tag: "complex_i_slip", trace: `This subtracts the two $i$ terms. The products $${cx(0, q.a * q.d)}$ and $${cx(0, q.b * q.c)}$ are added.`, recipe: "wrong-operation" },
            { why: "dropI", tag: "complex_i_slip", trace: "This adds the number part and the $i$ part. They are not like terms.", recipe: "stop-early" },
            { why: "added", tag: "answered_intermediate_value", trace: "This adds the two complex numbers. The question asks for their product.", recipe: "wrong-base" }
          ],
          stem: `What is the product $(${cx(q.a, q.b)})(${cx(q.c, q.d)})$, where $i = \\sqrt{-1}$?`,
          solution: [
              { latex: `${sumTex([[q.a * q.c, ''], [q.a * q.d, 'i'], [q.b * q.c, 'i'], [q.b * q.d, 'i^2']])}`, annotation: "Multiply every term by every term." },
              { latex: `${sumTex([[q.a * q.c, ''], [q.a * q.d, 'i'], [q.b * q.c, 'i'], [-q.b * q.d, '']])}`, annotation: "Replace $i^2$ with $-1$." },
              { latex: `${key}`, annotation: "Combine the numbers, and then combine the $i$ terms." }
            ],
          hints: ["Remember that $i^2 = -1$.", `The four products are $${q.a * q.c}$, $${cx(0, q.a * q.d)}$, $${cx(0, q.b * q.c)}$ and $${cx(0, q.b * q.d)}^2$. What number does $i^2$ equal?`]
        });
      }, { a: 2, b: 3, c: 1, d: -4 });
    }
    if (which === 1) {
      return attempt(() => ({ e: [rng.int(5, 60), rng.int(5, 60), rng.int(5, 60)] }), (q) => {
        const [ra, rb] = sumPowers(q.e, CYCLES.true, 4);
        const key = cx(ra, rb);
        const values = q.e.map((e) => { const [re, im] = CYCLES.true[(e % 4) as 0 | 1 | 2 | 3]; return cx(re, im); });
        return textDraft({
          variant: "powers", level: 4, steps: 3, closer: "value", kind: "latex", keyText: key, params: q, errs: s7Pow,
          specs: [
            { why: "iSqPlus", tag: "complex_i_slip", trace: "This uses 1 for $i^2$. The value of $i^2$ is $-1$, and $i^3$ is $-i$.", recipe: "sign-slip" },
            { why: "shifted", tag: "complex_i_slip", trace: "This starts the pattern one place too late. A remainder of 0 gives $i^0$, which is 1, not $i$.", recipe: "off-by-one" },
            { why: "mod3", tag: "complex_i_slip", trace: "This divides the exponents by 3. The powers of $i$ repeat every 4.", recipe: "wrong-base" },
            { why: "dropNeg", tag: "complex_i_slip", trace: "This uses $i$ for $i^3$. The value is $i^2 \\cdot i = -i$.", recipe: "rule-almost-right" }
          ],
          stem: `What is the value of $i^{${q.e[0]}} + i^{${q.e[1]}} + i^{${q.e[2]}}$, where $i = \\sqrt{-1}$?`,
          solution: [
              { latex: `${q.e[0]} = 4(${Math.floor(q.e[0]! / 4)})${q.e[0]! % 4 === 0 ? '' : ` + ${q.e[0]! % 4}`} \\Rightarrow i^{${q.e[0]}} = ${values[0]}`, annotation: "The powers of $i$ repeat every 4: remainder 0 gives 1, 1 gives $i$, 2 gives $-1$ and 3 gives $-i$. Divide the first exponent by 4." },
              { latex: `${q.e[1]} = 4(${Math.floor(q.e[1]! / 4)})${q.e[1]! % 4 === 0 ? '' : ` + ${q.e[1]! % 4}`} \\Rightarrow i^{${q.e[1]}} = ${values[1]}`, annotation: "Do the same for the second exponent." },
              { latex: `${q.e[2]} = 4(${Math.floor(q.e[2]! / 4)})${q.e[2]! % 4 === 0 ? '' : ` + ${q.e[2]! % 4}`} \\Rightarrow i^{${q.e[2]}} = ${values[2]}`, annotation: "Do the same for the third exponent." },
              { latex: `${values.map((v, i) => (i > 0 && v.startsWith('-') ? `(${v})` : v)).join(' + ')} = ${key}`, annotation: "Add the three values." }
            ],
          hints: ["Divide each exponent by 4 and use the remainder.", `Divide ${q.e[0]} by 4. The remainder is ${q.e[0]! % 4}. The powers of $i$ go 1, $i$, $-1$, $-i$ for the remainders 0, 1, 2, 3. Do the same for ${q.e[1]} and ${q.e[2]}.`]
        });
      }, { e: [17, 22, 31] });
    }
    return attempt(() => ({ m: rng.int(2, 12), form: rng.int(0, 2), c: rng.int(2, 4) }), (q) => textDraft({
      variant: "roots", level: 3, steps: 2, closer: "what", kind: "latex", keyText: `\\pm ${q.m}i`, params: q, errs: s7Roots,
      specs: [
        { why: "real", tag: "complex_i_slip", trace: `Squaring ${q.m} or $-${q.m}$ gives ${q.m * q.m}, not $-${q.m * q.m}$. The solutions need $i$.`, recipe: "sign-slip" },
        { why: "single", tag: "complex_i_slip", trace: `This is only one solution. The square of $-${q.m}i$ is also $-${q.m * q.m}$.`, recipe: "missing-term" },
        { why: "noRoot", tag: "complex_i_slip", trace: `This keeps ${q.m * q.m}. Take its square root.`, recipe: "stop-early" },
        { why: "negOnly", tag: "complex_i_slip", trace: `This is only one solution. The square of $${q.m}i$ is also $-${q.m * q.m}$.`, recipe: "rule-almost-right" }
      ],
      stem: `What are the solutions of the equation ${q.form === 0 ? `$z^2 = -${q.m * q.m}$` : q.form === 1 ? `$z^2 + ${q.m * q.m} = 0$` : `$${q.c}z^2 + ${q.c * q.m * q.m} = 0$`}, where $z$ is a complex number?`,
      solution: [
              ...(q.form === 0 ? [] : q.form === 1 ? [{ latex: `z^2 = -${q.m * q.m}`, annotation: `Subtract ${q.m * q.m} from both sides.` }] : [{ latex: `${q.c}z^2 = -${q.c * q.m * q.m}`, annotation: `Subtract ${q.c * q.m * q.m} from both sides.` }, { latex: `z^2 = -${q.m * q.m}`, annotation: `Divide both sides by ${q.c}.` }]),
              { latex: `z = \\pm \\sqrt{-${q.m * q.m}}`, annotation: "Take the square root of both sides. There are two solutions." },
              { latex: `z = \\pm \\sqrt{${q.m * q.m}} \\cdot \\sqrt{-1} = \\pm ${q.m}i`, annotation: "Because $\\sqrt{-1} = i$, the negative sign becomes a factor of $i$." }
            ],
      hints: ["There are two square roots, and $\\sqrt{-1} = i$.", `Get $z^2$ alone: $z^2 = -${q.m * q.m}$. What is the square root of ${q.m * q.m}, and what does the negative sign add?`]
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
