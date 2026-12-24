/**
 * Level 6 and 7 templates (spec 07 §4), one per skill. `generateSkill()` draws them from their own seeded stream, so
 * adding one leaves every other seed of the skill unchanged. They are multi-step, so Drill (phone) never uses them.
 */
import { Rational } from "@vdm/math-kernel";
import { gcd, tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, polyTex, readItem, textDraft } from "./build.ts";
import { TRIPLES, exact, lin, nonzero, piText } from "./util.ts";

const R = (n: number, d = 1): Rational => Rational.of(n, d);
const pos = (v: number | null): number | null => (v !== null && v > 0 ? v : null);
const par = (n: number): string => (n < 0 ? `(${n})` : `${n}`);
const plus = (n: number): string => `${n < 0 ? "-" : "+"} ${Math.abs(n)}`;

/* ---------- U1.S2 · multiples of one number or the other, but not both (level 7) ---------- */

const below = (n: number, d: number): number => Math.floor((n - 1) / d);
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);
const eitherErr = {
  once: (q: any) => below(q.N, q.a) + below(q.N, q.b) - below(q.N, lcm(q.a, q.b)),
  none: (q: any) => below(q.N, q.a) + below(q.N, q.b),
  both: (q: any) => below(q.N, lcm(q.a, q.b)),
  product: (q: any) => below(q.N, q.a) + below(q.N, q.b) - 2 * below(q.N, q.a * q.b),
  oneSide: (q: any) => below(q.N, q.a) - below(q.N, lcm(q.a, q.b)),
  allA: (q: any) => below(q.N, q.a)
};
const either: SkillGen = {
  make: (rng) => attempt(() => { const [a, b] = rng.pick([[4, 6], [6, 9], [6, 8], [4, 10], [6, 10], [8, 12], [10, 15], [9, 12]] as const); return { a, b, N: rng.int(6, 20) * 10 }; }, (q) => {
    const l = lcm(q.a, q.b), A = below(q.N, q.a), B = below(q.N, q.b), L = below(q.N, l);
    if (L < 2) return null;
    const key = A + B - 2 * L;
    return numDraft({
      variant: "eitherNotBoth", level: 7, steps: 4, closer: "howmany", key, params: q, errs: eitherErr,
      specs: [
        { why: "once", tag: "answered_intermediate_value", trace: "Subtracted the numbers that are multiples of both only once. They were counted twice, and neither count belongs.", recipe: "missing-term" },
        { why: "none", tag: "answered_intermediate_value", trace: "Added the two counts and never removed the multiples of both.", recipe: "stop-early" },
        { why: "both", tag: "wrong_target_quantity", trace: "Counted the numbers that are multiples of both.", recipe: "wrong-side" },
        { why: "product", tag: "must_be_true_single_example", trace: `Used ${q.a * q.b} for the multiples of both, but the least common multiple is ${l}.`, recipe: "rule-almost-right" },
        { why: "oneSide", tag: "answered_intermediate_value", trace: `Counted only the multiples of ${q.a} that are not multiples of ${q.b}.`, recipe: "wrong-base" },
        { why: "allA", tag: "answered_intermediate_value", trace: `Counted all the multiples of ${q.a} and stopped.`, recipe: "read-input" }
      ],
      stem: `How many positive integers less than ${q.N} are multiples of ${q.a} or multiples of ${q.b}, but not multiples of both ${q.a} and ${q.b}?`,
      solution: [
        { latex: `${A} \\text{ multiples of } ${q.a}, \\quad ${B} \\text{ multiples of } ${q.b}`, annotation: `Count each kind of multiple below ${q.N}.` },
        { latex: `\\text{lcm}(${q.a}, ${q.b}) = ${l}`, annotation: `A number is a multiple of both exactly when it is a multiple of ${l}. There are ${L} of these below ${q.N}.` },
        { latex: `${A} + ${B} - 2(${L}) = ${key}`, annotation: "Each of those was counted twice, and it should not be counted at all, so subtract the group twice." }
      ],
      hints: ["Count the multiples of each number first. Which numbers did you count twice?", `The multiples of both are the multiples of ${l}, and none of them belongs in the final count.`]
    });
  }, { a: 6, b: 9, N: 120 }),
  verify(p) {
    const { q, key } = readItem(p);
    let c = 0;
    for (let n = 1; n < q.N; n++) if ((n % q.a === 0) !== (n % q.b === 0)) c++;
    return key === c && tracesMatch(p, eitherErr);
  }
};

/* ---------- U1.S5 · change one dimension, keep the area (level 6) ---------- */

const SHAPES = [["rectangle", "length", "width"], ["rectangle", "width", "length"], ["triangle", "base", "height"], ["triangle", "height", "base"], ["parallelogram", "base", "height"], ["parallelogram", "height", "base"], ["rectangular garden", "length", "width"], ["rectangular garden", "width", "length"], ["rectangular poster", "width", "height"], ["rectangular poster", "height", "width"]] as const;
/** A percent decrease must stay below 100; an increase may be larger. */
const sane = (q: any, v: number | null): number | null => (v === null || v <= 0 || (q.up && v >= 100) ? null : v);
const areaKey = (q: any): number => (q.up ? (100 * q.p) / (100 + q.p) : (100 * q.p) / (100 - q.p));
const areaErr = {
  same: (q: any) => sane(q, q.p),
  half: (q: any) => sane(q, exact(q.p, 2)),
  factor: (q: any) => sane(q, q.up ? 100 - areaKey(q) : 100 + areaKey(q)),
  overP: (q: any) => sane(q, exact(10000, q.p)),
  restP: (q: any) => sane(q, 100 - q.p),
  split: (q: any) => sane(q, exact(areaKey(q), 2)),
  twice: (q: any) => sane(q, 2 * q.p),
  tenth: (q: any) => sane(q, exact(q.p, 10)),
  plusP: (q: any) => sane(q, areaKey(q) + q.p)
};
const keepArea: SkillGen = {
  make: (rng) => attempt(() => { const [up, p] = rng.pick([[true, 25], [true, 25], [true, 150], [false, 20], [false, 20], [false, 50], [false, 60], [false, 75]] as const); return { up, p, s: rng.int(0, SHAPES.length - 1) }; }, (q) => {
    const [shape, first, second] = SHAPES[q.s]!;
    const key = areaKey(q), f = q.up ? 100 + q.p : 100 - q.p, g = q.up ? 100 - key : 100 + key;
    const [ch, back] = q.up ? ["increased", "decrease"] : ["decreased", "increase"];
    return numDraft({
      variant: "keepArea", level: 6, steps: 3, closer: "what", key, params: q, errs: areaErr, fade: true,
      specs: [
        { why: "same", tag: "successive_percent_added", trace: "Assumed that equal percent changes in opposite directions cancel.", recipe: "overgeneralize" },
        { why: "half", tag: "successive_percent_added", trace: "Took half of the given percent.", recipe: "wrong-operation" },
        { why: "factor", tag: "answered_intermediate_value", trace: `Reported the new ${second} as a percent of the old ${second}, not the change.`, recipe: "stop-early" },
        { why: "overP", tag: "percent_of_vs_percent_more", trace: "Divided by the percent change instead of by the new size.", recipe: "wrong-base" },
        { why: "restP", tag: "percent_of_vs_percent_more", trace: "Subtracted the given percent from 100.", recipe: "inverted" },
        { why: "split", tag: "successive_percent_added", trace: "Found the right change and then split it in half.", recipe: "rule-almost-right" },
        { why: "twice", tag: "successive_percent_added", trace: "Doubled the given percent.", recipe: "wrong-side" },
        { why: "tenth", tag: "percent_of_vs_percent_more", trace: "Misplaced the decimal point when writing the percent as a decimal.", recipe: "scale-unit" },
        { why: "plusP", tag: "successive_percent_added", trace: "Added the two percent changes together.", recipe: "sign-slip" }
      ],
      stem: `The ${first} of a ${shape} is ${ch} by ${q.p}%. The ${second} is then changed so that the area of the ${shape} is the same as it was originally. What is the percent ${back} in the ${second}?`,
      solution: [
        { latex: `\\text{new ${first}} = \\frac{${f}}{100} \\cdot \\text{old ${first}}`, annotation: `Write the change in the ${first} as a multiplier.` },
        { latex: `\\frac{100}{${f}} = \\frac{${g}}{100}`, annotation: `To keep the area the same, multiply the ${second} by the reciprocal.` },
        { latex: q.up ? `100\\% - ${g}\\% = ${key}\\%` : `${g}\\% - 100\\% = ${key}\\%`, annotation: `The new ${second} is ${g}% of the old ${second}, so this is the percent ${back}.` }
      ],
      hints: [`Choose easy numbers, such as a ${first} of 100, and find the new ${first}.`, `If the ${first} was 100, it is now ${f}. If the ${second} was 100 too, the area was 10,000. What must the new ${second} be to keep that area?`],
      scaffold: {
        target: `the percent ${back} in the ${second}`, units: "percent",
        clues: [{ text: `${first} ${ch} by ${q.p}%`, role: "multiplier", math: `\\frac{${f}}{100}` }, { text: "area is the same", role: "constraint", math: "\\text{old area} = \\text{new area}" }],
        variable: { good: `$k$ = the multiplier for the ${second}`, bad: `$k$ = the original ${second}` },
        anchor: { prompt: `If the original ${first} is 100, what is the new ${first}?`, answer: String(f) },
        translation: [{ english: `new ${first}`, math: `\\frac{${f}}{100}` }, { english: "the two multipliers undo each other", math: `\\frac{${f}}{100} \\cdot k = 1` }],
        model: { canonical: `${f}/100*k=1`, latex: `\\frac{${f}}{100}k = 1` }, sanity: { q: `Should the ${second} get ${q.up ? "smaller" : "larger"}?`, a: "yes" }
      }
    });
  }, { up: true, p: 25, s: 0 }),
  verify(p) {
    const { q, key } = readItem(p);
    const one = R(q.up ? 100 + q.p : 100 - q.p, 100).mul(R(q.up ? 100 - key : 100 + key, 100));
    return one.eq(R(1)) && tracesMatch(p, areaErr);
  }
};

/* ---------- U2.S2 · triangle made by a line and the axes (level 6) ---------- */

/** Slope is -n/d; the line meets the axes at (X, 0) and (0, Y). */
const triErr = {
  noHalf: (q: any) => q.X * q.Y,
  point: (q: any) => exact(q.x0 * q.y0, 2),
  sum: (q: any) => q.X + q.Y,
  yTwice: (q: any) => exact(q.Y * q.Y, 2),
  xTwice: (q: any) => exact(q.X * q.X, 2),
  flipped: (q: any) => exact(q.Y * q.Y * q.n, 2 * q.d),
  flippedY: (q: any) => exact(q.X * q.X * q.d, 2 * q.n)
};
const axesTriangle: SkillGen = {
  make: (rng) => attempt(() => { const [n, d] = rng.pick([[3, 4], [1, 2], [2, 3], [3, 2], [4, 3], [1, 3], [2, 1], [3, 1]] as const); return { n, d, x0: rng.int(1, 9), y0: rng.int(1, 9) }; }, (z) => {
    const Y = exact(z.y0 * z.d + z.n * z.x0, z.d), X = exact(z.y0 * z.d + z.n * z.x0, z.n);
    if (X === null || Y === null || (X * Y) % 2 !== 0 || X * Y > 300 || X === Y) return null;
    const q = { ...z, X, Y }, key = (X * Y) / 2;
    const m = q.d === 1 ? `${q.n}` : `\\frac{${q.n}}{${q.d}}`;
    return numDraft({
      variant: "axesTriangle", level: 6, steps: 3, closer: "what", key, params: q, errs: triErr,
      specs: [
        { why: "noHalf", tag: "answered_intermediate_value", trace: "Multiplied the two legs and forgot the one half in the triangle area.", recipe: "missing-term" },
        { why: "point", tag: "wrong_target_quantity", trace: "Used the coordinates of the given point as the legs of the triangle.", recipe: "read-input" },
        { why: "sum", tag: "answered_intermediate_value", trace: "Added the two intercepts instead of finding the area.", recipe: "wrong-operation" },
        { why: "yTwice", tag: "wrong_target_quantity", trace: "Used the $y$-intercept for both legs.", recipe: "wrong-side" },
        { why: "xTwice", tag: "wrong_target_quantity", trace: "Used the $x$-intercept for both legs.", recipe: "wrong-base" },
        { why: "flipped", tag: "slope_perpendicular_sign", trace: "Multiplied by the slope instead of dividing when finding the $x$-intercept.", recipe: "inverted" },
        { why: "flippedY", tag: "slope_perpendicular_sign", trace: "Divided by the slope instead of multiplying when finding the $y$-intercept.", recipe: "inverted" }
      ],
      stem: `In the standard $(x, y)$ coordinate plane, a line with slope $-${m}$ passes through the point $(${q.x0}, ${q.y0})$. What is the area, in square coordinate units, of the triangle enclosed by the line, the $x$-axis and the $y$-axis?`,
      solution: [
        { latex: `b = ${q.y0} + ${m}(${q.x0}) = ${Y}`, annotation: "Substitute the point into $y = mx + b$ to find the $y$-intercept." },
        { latex: `0 = -${m}x + ${Y} \\quad\\Rightarrow\\quad x = ${X}`, annotation: "Set $y = 0$ to find the $x$-intercept." },
        { latex: `\\frac{1}{2}(${X})(${Y}) = ${key}`, annotation: "The axes meet at a right angle, so the intercepts are the legs of a right triangle." }
      ],
      hints: ["Sketch the line. Where are the three corners of the triangle?", `Put $(${q.x0}, ${q.y0})$ and the slope $-${m}$ into $y = mx + b$ to find $b$. That is one leg. Where does the line meet the $x$-axis?`]
    });
  }, { n: 2, d: 3, x0: 6, y0: 2 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: both intercept points and the given point lie on a line of slope -n/d; shoelace area of the corners.
    const on = (x: number, y: number): boolean => q.d * (y - q.y0) === -q.n * (x - q.x0);
    return on(q.X, 0) && on(0, q.Y) && 2 * key === Math.abs(q.X * q.Y - 0) && tracesMatch(p, triErr);
  }
};

/* ---------- U2.S5 · first term from two sums (level 7) ---------- */

const sumsErr = {
  diff: (q: any) => q.d,
  middle: (q: any) => exact(q.P, q.n),
  second: (q: any) => q.a + q.d,
  nextMid: (q: any) => exact(q.Q - q.P, q.n),
  zeroth: (q: any) => q.a - q.d,
  overall: (q: any) => exact(q.Q, 2 * q.n),
  backAll: (q: any) => q.a - ((q.n - 1) / 2) * q.d,
  backN: (q: any) => q.a - ((q.n + 1) / 2) * q.d
};
const twoSums: SkillGen = {
  make: (rng) => attempt(() => ({ a: rng.int(-6, 15), d: rng.int(2, 7), n: rng.pick([3, 5, 7, 9]) }), (z) => {
    const s = (k: number): number => k * z.a + (z.d * k * (k - 1)) / 2;
    const q = { ...z, P: s(z.n), Q: s(2 * z.n) };
    if (q.P <= 0 || q.a === 0) return null;
    const mid = q.P / q.n, mid2 = (q.Q - q.P) / q.n, back = (q.n - 1) / 2;
    return numDraft({
      variant: "twoSums", level: 7, steps: 4, closer: "what", key: q.a, params: q, errs: sumsErr,
      specs: [
        { why: "diff", tag: "wrong_target_quantity", trace: "Found the common difference, not the first term.", recipe: "read-input" },
        { why: "middle", tag: "answered_intermediate_value", trace: `Found the average of the first ${q.n} terms, which is their middle term, not the first.`, recipe: "stop-early" },
        { why: "second", tag: "sequence_term_slip", trace: "Went back one term too few and reported the second term.", recipe: "off-by-one" },
        { why: "nextMid", tag: "answered_intermediate_value", trace: `Found the middle term of the next ${q.n} terms.`, recipe: "wrong-side" },
        { why: "zeroth", tag: "sequence_term_slip", trace: "Went back one term too many.", recipe: "sign-slip" },
        { why: "overall", tag: "wrong_target_quantity", trace: `Found the average of all ${2 * q.n} terms.`, recipe: "wrong-base" },
        { why: "backAll", tag: "sequence_term_slip", trace: `Went back ${q.n - 1} places from the middle term instead of ${back}.`, recipe: "rule-almost-right" },
        { why: "backN", tag: "sequence_term_slip", trace: `Went back ${q.n} places from the middle term instead of ${back}.`, recipe: "missing-term" }
      ],
      stem: `The sum of the first ${q.n} terms of an arithmetic sequence is ${q.P}, and the sum of the first ${2 * q.n} terms is ${q.Q}. What is the first term of the sequence?`,
      solution: [
        { latex: `${q.P} \\div ${q.n} = ${mid}`, annotation: `The average of the first ${q.n} terms is their middle term.` },
        { latex: `(${q.Q} - ${q.P}) \\div ${q.n} = ${mid2}`, annotation: `Subtract to get the sum of the next ${q.n} terms, then find their middle term the same way.` },
        { latex: `d = (${mid2} - ${mid}) \\div ${q.n} = ${q.d}`, annotation: `Those two middle terms are ${q.n} places apart.` },
        { latex: `a_1 = ${mid} - ${back} \\cdot ${q.d} = ${q.a}`, annotation: `The first term is ${back} ${back === 1 ? "place" : "places"} before the first middle term.` }
      ],
      hints: [`In an arithmetic sequence, the average of an odd number of terms in a row is the middle one.`, `The first ${q.n} terms add to ${q.P}, so divide by ${q.n} to find the middle one. The next ${q.n} terms add to $${q.Q} - ${q.P}$. What is their middle term?`]
    });
  }, { a: 6, d: 4, n: 7 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: solve 2 linear equations in (a, d), then add the terms one at a time.
    const d = exact(q.Q - 2 * q.P, q.n * q.n);
    if (d === null) return false;
    let t = key, sum = 0, first = 0;
    for (let i = 1; i <= 2 * q.n; i++) { sum += t; if (i === q.n) first = sum; t += d; }
    return first === q.P && sum === q.Q && tracesMatch(p, sumsErr);
  }
};

/* ---------- U3.S3 · vertex on a line (level 6) ---------- */

const vertErr = {
  yOnly: (q: any) => q.m * q.h + q.b,
  square: (q: any) => q.h * q.h,
  minus: (q: any) => q.m * q.h + q.b - q.h * q.h,
  noHalf: (q: any) => 2 * q.m * q.h + q.b + 4 * q.h * q.h,
  noSquare: (q: any) => q.m * q.h + q.b + 2 * q.h * q.h,
  plusX: (q: any) => q.m * q.h + q.b + q.h * q.h + Math.abs(q.h)
};
const vertexLine: SkillGen = {
  make: (rng) => attempt(() => ({ h: nonzero(-6, 8, rng), m: rng.pick([-2, -1, 1, 2, 3]), b: nonzero(-9, 9, rng) }), (q) => {
    if (Math.abs(q.h) < 2) return null;
    const y = q.m * q.h + q.b, key = y + q.h * q.h;
    if (y === 0) return null;
    return numDraft({
      variant: "vertexOnLine", level: 6, steps: 3, closer: "value", key, params: q, errs: vertErr,
      specs: [
        { why: "yOnly", tag: "answered_intermediate_value", trace: "Stopped at the $y$-coordinate of the vertex.", recipe: "stop-early" },
        { why: "square", tag: "wrong_target_quantity", trace: "Completed the square but ignored the line.", recipe: "read-input" },
        { why: "minus", tag: "vertex_form_sign_flip", trace: "Subtracted the square of the $x$-coordinate instead of adding it.", recipe: "sign-slip" },
        { why: "noHalf", tag: "axis_of_symmetry_not_midpoint", trace: "Did not halve the middle coefficient when finding the $x$-coordinate of the vertex.", recipe: "rule-almost-right" },
        { why: "noSquare", tag: "answered_intermediate_value", trace: "Left out the $x^2$ term when substituting into the parabola.", recipe: "missing-term" },
        { why: "plusX", tag: "answered_intermediate_value", trace: "Added the $x$-coordinate of the vertex as well.", recipe: "wrong-operation" }
      ],
      stem: `In the standard $(x, y)$ coordinate plane, the vertex of the parabola $y = x^2 ${q.h > 0 ? "-" : "+"} ${2 * Math.abs(q.h)}x + k$ lies on the line $y = ${lin(q.m, q.b)}$. What is the value of $k$?`,
      solution: [
        { latex: `x = -\\frac{${-2 * q.h}}{2} = ${q.h}`, annotation: "Find the $x$-coordinate of the vertex." },
        { latex: `y = ${lin(q.m, q.b, `(${q.h})`)} = ${y}`, annotation: "The vertex is on the line, so the line gives its $y$-coordinate." },
        { latex: `${y} = (${q.h})^2 ${q.h > 0 ? "-" : "+"} ${2 * Math.abs(q.h)}(${q.h}) + k \\quad\\Rightarrow\\quad k = ${key}`, annotation: "Substitute the vertex into the parabola and solve for $k$." }
      ],
      hints: ["The $x$-coordinate of the vertex does not depend on $k$.", `Use $-\\frac{b}{2a}$ with $a = 1$ and $b = ${-2 * q.h}$ to find $x$ at the vertex. Then put that into $y = ${lin(q.m, q.b)}$.`]
    });
  }, { h: 3, m: 3, b: -1 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: scan for the lowest point of the parabola with this k and check it is on the line.
    let bx = -40;
    const f = (x: number): number => x * x - 2 * q.h * x + key;
    for (let x = -40; x <= 40; x++) if (f(x) < f(bx)) bx = x;
    return f(bx) === q.m * bx + q.b && tracesMatch(p, vertErr);
  }
};

/* ---------- U3.S4 · cubic with two known factors (level 6) ---------- */

const cubic = (r: number, s: number, t: number): [number, number, number] => [-(r + s + t), r * s + r * t + s * t, -r * s * t];
const cubicErr = {
  aOnly: (q: any) => cubic(q.r, q.s, q.t)[0],
  bOnly: (q: any) => cubic(q.r, q.s, q.t)[1],
  minus: (q: any) => cubic(q.r, q.s, q.t)[0] - cubic(q.r, q.s, q.t)[1],
  flipA: (q: any) => cubic(q.r, q.s, q.t)[1] - cubic(q.r, q.s, q.t)[0],
  flipT: (q: any) => { const [a, b] = cubic(q.r, q.s, -q.t); return a + b; },
  withC: (q: any) => { const [a, b, c] = cubic(q.r, q.s, q.t); return a + b + c; },
  twoOnly: (q: any) => q.r * q.s - (q.r + q.s)
};
const twoFactors: SkillGen = {
  make: (rng) => attempt(() => ({ r: nonzero(-5, 5, rng), s: nonzero(-5, 5, rng), t: nonzero(-5, 5, rng) }), (q) => {
    const [a, b, c] = cubic(q.r, q.s, q.t);
    if (new Set([q.r, q.s, q.t]).size < 3 || a === 0 || b === 0) return null;
    const fac = (z: number): string => lin(1, -z);
    return numDraft({
      variant: "twoFactors", level: 6, steps: 4, closer: "value", key: a + b, params: q, errs: cubicErr, fade: true,
      specs: [
        { why: "aOnly", tag: "answered_intermediate_value", trace: "Stopped after finding $a$.", recipe: "stop-early" },
        { why: "bOnly", tag: "answered_intermediate_value", trace: "Reported $b$ and left out $a$.", recipe: "read-input" },
        { why: "minus", tag: "wrong_target_quantity", trace: "Subtracted $b$ from $a$ instead of adding.", recipe: "wrong-operation" },
        { why: "flipA", tag: "factor_theorem_sign", trace: "Used the sum of the zeros for $a$ without changing its sign.", recipe: "sign-slip" },
        { why: "flipT", tag: "factor_theorem_sign", trace: "Used the wrong sign for the third zero.", recipe: "rule-almost-right" },
        { why: "withC", tag: "wrong_target_quantity", trace: "Added the constant term as well.", recipe: "wrong-base" },
        { why: "twoOnly", tag: "answered_intermediate_value", trace: "Multiplied only the two given factors and never found the third.", recipe: "missing-term" }
      ],
      stem: `The polynomial $x^3 + ax^2 + bx ${plus(c)}$, where $a$ and $b$ are constants, has $${fac(q.r)}$ and $${fac(q.s)}$ as factors. What is the value of $a + b$?`,
      solution: [
        { latex: `${par(q.r)} \\cdot ${par(q.s)} \\cdot t = ${-c} \\quad\\Rightarrow\\quad t = ${q.t}`, annotation: `The three zeros multiply to the opposite of the constant term. This gives the third zero, $t$.` },
        { latex: `(${fac(q.r)})(${fac(q.s)})(${fac(q.t)}) = ${polyTex([1, a, b, c])}`, annotation: "Write all three factors and expand." },
        { latex: `a = ${a}, \\quad b = ${b}`, annotation: "Match the coefficients." },
        { latex: `a + b = ${a} ${plus(b)} = ${a + b}`, annotation: "Add." }
      ],
      hints: ["A cubic that starts with $x^3$ has three factors of the form $x - r$. What does the constant term tell you about the missing one?", `The zeros you know are ${q.r} and ${q.s}. All three zeros multiply to ${-c}. What is the third one?`]
    });
  }, { r: 5, s: 2, t: -4 }),
  verify(p) {
    const { q, key } = readItem(p);
    const [a, b, c] = cubic(q.r, q.s, q.t);
    const f = (x: number): number => x ** 3 + a * x * x + b * x + c;
    return f(q.r) === 0 && f(q.s) === 0 && key === f(1) - 1 - c && tracesMatch(p, cubicErr);
  }
};

/* ---------- U4.S1 · opposite inputs (level 7) ---------- */

const oddErr = {
  same: (q: any) => q.v,
  negate: (q: any) => -q.v,
  noConst: (q: any) => q.c - q.v,
  plusV: (q: any) => 2 * q.c + q.v,
  reversed: (q: any) => q.v - 2 * q.c,
  oneConst: (q: any) => 3 * q.c - q.v
};
const oppositeInputs: SkillGen = {
  make: (rng) => attempt(() => ({ c: nonzero(-9, 12, rng), k: rng.int(2, 6), v: nonzero(-12, 20, rng), e: rng.pick([3, 5]) }), (q) => {
    const key = 2 * q.c - q.v;
    if (q.v === q.c || key === 0) return null;
    return numDraft({
      variant: "oppositeInputs", level: 7, steps: 3, closer: "value", key, params: q, errs: oddErr,
      specs: [
        { why: "same", tag: "must_be_true_single_example", trace: "Assumed that opposite inputs give the same output.", recipe: "overgeneralize" },
        { why: "negate", tag: "must_be_true_single_example", trace: "Changed the sign of the whole output, including the constant.", recipe: "rule-almost-right" },
        { why: "noConst", tag: "answered_intermediate_value", trace: "Found the variable part and did not add the constant back.", recipe: "stop-early" },
        { why: "plusV", tag: "answered_intermediate_value", trace: "Added the given output instead of subtracting it.", recipe: "sign-slip" },
        { why: "reversed", tag: "answered_intermediate_value", trace: "Subtracted in the wrong order.", recipe: "inverted" },
        { why: "oneConst", tag: "answered_intermediate_value", trace: "Added the constant one time too many.", recipe: "off-by-one" }
      ],
      stem: `The function $f$ is defined by $f(x) = ax^${q.e} + bx ${plus(q.c)}$, where $a$ and $b$ are constants. If $f(${q.k}) = ${q.v}$, what is the value of $f(-${q.k})$?`,
      solution: [
        { latex: `a(${q.k})^${q.e} + b(${q.k}) = ${q.v} ${plus(-q.c)} = ${q.v - q.c}`, annotation: "Move the constant to find the value of the two variable terms together." },
        { latex: `a(-${q.k})^${q.e} + b(-${q.k}) = ${q.c - q.v}`, annotation: "Both exponents are odd, so each of these terms changes sign when the input does." },
        { latex: `f(-${q.k}) = ${q.c - q.v} ${plus(q.c)} = ${key}`, annotation: "The constant does not change sign. Add it back." }
      ],
      hints: ["You cannot find $a$ or $b$ from one fact, so look for a value you can find without them.", `Compare $a(${q.k})^${q.e} + b(${q.k})$ with $a(-${q.k})^${q.e} + b(-${q.k})$.`]
    });
  }, { c: 5, k: 2, v: -9, e: 3 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: for several values of a, solve for b from f(k) = v and evaluate f(-k) exactly.
    return [1, -2, 7].every((a) => {
      const b = R(q.v - q.c - a * q.k ** q.e, q.k);
      return R(a * (-q.k) ** q.e).add(b.mul(R(-q.k))).add(R(q.c)).eq(R(key));
    }) && tracesMatch(p, oddErr);
  }
};

/* ---------- U5.S4 · rectangle inscribed in a circle (level 6) ---------- */

const RECTS = [...TRIPLES, [12, 35, 37], [9, 40, 41]] as const;

const less = (pi: number, k: number): string => `${piText(pi)} - ${k}`;
const rectErr = {
  diamR: (q: any) => less(q.c * q.c, q.a * q.b),
  circ: (q: any) => less(q.c, q.a * q.b),
  sideDiam: (q: any) => { const v = exact(q.b * q.b, 4); return v === null ? null : less(v, q.a * q.b); },
  perim: (q: any) => less((q.c * q.c) / 4, 2 * (q.a + q.b)),
  halfRect: (q: any) => less((q.c * q.c) / 4, (q.a * q.b) / 2),
  circle: (q: any) => piText((q.c * q.c) / 4)
};
const rectInCircle: SkillGen = {
  make: (rng) => attempt(() => ({ t: rng.int(0, RECTS.length - 1), m: rng.int(1, 8) * 2, u: rng.pick(["inches", "feet", "centimeters", "meters"]) }), (z) => {
    const T = RECTS[z.t]!;
    const q = { a: T[0] * z.m, b: T[1] * z.m, c: T[2] * z.m, u: z.u };
    if (q.c % 2 !== 0 || q.c > 82) return null;
    const r = q.c / 2, A = q.a * q.b, keyText = less(r * r, A);
    return textDraft({
      variant: "rectInCircle", level: 6, steps: 4, closer: "what", kind: "latex", keyText, params: q, errs: rectErr,
      specs: [
        { why: "diamR", tag: "diameter_used_as_radius", trace: "Used the diameter as the radius.", recipe: "radius-diameter" },
        { why: "circ", tag: "wrong_target_quantity", trace: "Used the circumference of the circle instead of its area.", recipe: "wrong-operation" },
        { why: "sideDiam", tag: "wrong_target_quantity", trace: "Used the length of the rectangle as the diameter. The diameter is the diagonal.", recipe: "wrong-side" },
        { why: "perim", tag: "composite_area_double_count", trace: "Subtracted the perimeter of the rectangle instead of its area.", recipe: "wrong-base" },
        { why: "halfRect", tag: "composite_area_double_count", trace: "Subtracted only half of the rectangle.", recipe: "missing-term" },
        { why: "circle", tag: "answered_intermediate_value", trace: "Found the area of the circle and did not subtract the rectangle.", recipe: "stop-early" }
      ],
      stem: `A rectangle with a length of ${q.b} ${q.u} and a width of ${q.a} ${q.u} is inscribed in a circle. What is the area, in square ${q.u}, of the region that is inside the circle but outside the rectangle?`,
      solution: [
        { latex: `\\sqrt{${q.a}^2 + ${q.b}^2} = ${q.c}`, annotation: "Each corner of the rectangle is a right angle on the circle, so the diagonal is a diameter." },
        { latex: `r = ${q.c} \\div 2 = ${r}, \\quad \\pi r^2 = ${piText(r * r)}`, annotation: "Halve the diameter and find the area of the circle." },
        { latex: `${q.a} \\cdot ${q.b} = ${A}`, annotation: "Find the area of the rectangle." },
        { latex: keyText, annotation: `Subtract the area of the rectangle, ${A}, from the area of the circle.` }
      ],
      hints: ["Sketch the figure and draw a diagonal of the rectangle. What is it in the circle?", `The diagonal is a diameter of the circle. It is also the hypotenuse of a right triangle with legs ${q.a} and ${q.b}. How long is it?`]
    });
  }, { t: 0, m: 2, u: "inches" }),
  verify(p) {
    const { q, keyText } = readItem(p);
    // Independent: the squared radius is the squared distance from the rectangle's center to a corner.
    const r2 = R(q.a * q.a, 4).add(R(q.b * q.b, 4));
    return keyText === `${tex(r2)}\\pi - ${q.a * q.b}` && tracesMatch(p, rectErr);
  }
};

/* ---------- U6.S1 · partly filled cone (level 6) ---------- */

const CONES = [["water tank", "Water", "water", "feet"], ["paper cup", "Juice", "juice", "centimeters"], ["glass container", "Oil", "oil", "inches"]] as const;
/** The full cone holds k·b³; at depth a/b of the height it holds k·a³. */
const fillErr = {
  linear: (q: any) => q.k * q.a * q.b * q.b,
  squared: (q: any) => q.k * q.a * q.a * q.b,
  empty: (q: any) => q.k * (q.b ** 3 - q.a ** 3),
  topOnly: (q: any) => (q.a === 1 ? null : q.k * q.a),
  unfilled: (q: any) => q.k * (q.b - q.a) ** 3,
  third: (q: any) => exact(q.k * q.a ** 3, 3),
  quarter: (q: any) => exact(q.k * q.a ** 3, 4)
};
const partFilled: SkillGen = {
  make: (rng) => attempt(() => { const [a, b] = rng.pick([[1, 2], [2, 3], [3, 4], [3, 5], [4, 5]] as const); return { a, b, k: rng.int(1, Math.floor(1000 / b ** 3)), w: rng.int(0, 2) }; }, (q) => {
    const V = q.k * q.b ** 3, key = q.k * q.a ** 3;
    if (V < 48 || V > 1000) return null;
    if (key % 3 !== 0 && key % 4 !== 0) return null;
    const [thing, Fluid, fluid, unit] = CONES[q.w]!;
    return numDraft({
      variant: "partFilled", level: 6, steps: 3, closer: "howmany", key, params: q, errs: fillErr,
      specs: [
        { why: "linear", tag: "scale_factor_not_powered", trace: "Multiplied the volume by the ratio of the depths without cubing it.", recipe: "not-powered" },
        { why: "squared", tag: "scale_factor_not_powered", trace: "Squared the ratio of the depths, which is the rule for area, not volume.", recipe: "rule-almost-right" },
        { why: "empty", tag: "wrong_target_quantity", trace: "Found the volume of the empty part.", recipe: "wrong-side" },
        { why: "topOnly", tag: "scale_factor_not_powered", trace: "Cubed the denominator of the ratio but not the numerator.", recipe: "missing-term" },
        { why: "unfilled", tag: "wrong_target_quantity", trace: "Used the empty part of the height instead of the depth.", recipe: "read-input" },
        { why: "third", tag: "cone_forgot_one_third", trace: "Took one third at the end, but the given volume is already the volume of a cone.", recipe: "wrong-operation" },
        { why: "quarter", tag: "diameter_used_as_radius", trace: "Halved the radius of the smaller cone a second time.", recipe: "radius-diameter" }
      ],
      stem: `A ${thing} has the shape of a right circular cone with its point at the bottom. When full, it holds ${V} cubic ${unit}. ${Fluid} is poured in until the depth of the ${fluid} is $\\frac{${q.a}}{${q.b}}$ of the height of the cone. How many cubic ${unit} of ${fluid} are in the ${thing}?`,
      solution: [
        { latex: `\\frac{\\text{depth}}{\\text{height}} = \\frac{${q.a}}{${q.b}}`, annotation: `The ${fluid} forms a smaller cone that is similar to the whole cone.` },
        { latex: `\\left(\\frac{${q.a}}{${q.b}}\\right)^3 = \\frac{${q.a ** 3}}{${q.b ** 3}}`, annotation: "The radius shrinks along with the depth, so volumes scale by the cube of the ratio." },
        { latex: `${V} \\cdot \\frac{${q.a ** 3}}{${q.b ** 3}} = ${key}`, annotation: "Multiply the full volume by that fraction." }
      ],
      hints: [`What shape does the ${fluid} make, and how does it compare with the whole cone?`, `The depth is $\\frac{${q.a}}{${q.b}}$ of the height, and the radius shrinks by the same ratio. Volume uses three lengths, so what do you multiply ${V} by?`]
    });
  }, { a: 2, b: 3, k: 10, w: 0 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: a cone with radius b and height b against one with radius a and height a, using V = r²h/3 (π cancels).
    const cone = (x: number): Rational => R(x * x * x, 3);
    return R(q.k * q.b ** 3).mul(cone(q.a)).div(cone(q.b)).eq(R(key)) && tracesMatch(p, fillErr);
  }
};

/* ---------- U7.S4 · reverse a condition (level 6) ---------- */

const GROUPS = [
  { place: "gym", who: "members", one: "member", has: "take classes", hasNot: "do not take classes", does: "use the pool", ones: "takes classes", doesOne: "uses the pool" },
  { place: "library", who: "patrons", one: "patron", has: "are students", hasNot: "are not students", does: "borrow e-books", ones: "is a student", doesOne: "borrows e-books" },
  { place: "company", who: "employees", one: "employee", has: "work evenings", hasNot: "do not work evenings", does: "ride the bus to work", ones: "works evenings", doesOne: "rides the bus to work" },
  { place: "museum", who: "visitors", one: "visitor", has: "are museum members", hasNot: "are not museum members", does: "take the audio tour", ones: "is a museum member", doesOne: "takes the audio tour" }
] as const;
const inBoth = (q: any): number => q.d * q.a;
const inOther = (q: any): number => (100 - q.d) * q.b;
const revErr = {
  joint: (q: any) => R(inBoth(q), 10000),
  given: (q: any) => R(q.a, 100),
  group: (q: any) => R(q.d, 100),
  noSizes: (q: any) => R(q.a, q.a + q.b),
  other: (q: any) => R(inOther(q), inBoth(q) + inOther(q)),
  total: (q: any) => R(inBoth(q) + inOther(q), 10000)
};
const reverseCondition: SkillGen = {
  make: (rng) => attempt(() => ({ d: rng.pick([20, 25, 30, 40, 60, 70, 75, 80]), a: rng.int(1, 9) * 10, b: rng.int(1, 9) * 10, g: rng.int(0, 3) }), (q) => {
    const x = inBoth(q) / 100, y = inOther(q) / 100, key = R(inBoth(q), inBoth(q) + inOther(q));
    if (q.a === q.b || key.d > 20n || !Number.isInteger(x) || !Number.isInteger(y)) return null;
    const G = GROUPS[q.g]!;
    return numDraft({
      variant: "reverseCondition", level: 6, steps: 4, closer: "what", modeling: true, key, params: q, errs: revErr, fade: true,
      specs: [
        { why: "joint", tag: "conditional_wrong_denominator", trace: `Divided by all of the ${G.who} instead of only those who ${G.does}.`, recipe: "wrong-base" },
        { why: "given", tag: "conditional_wrong_denominator", trace: "Reversed the condition and used the percent given in the question.", recipe: "inverted" },
        { why: "group", tag: "wrong_target_quantity", trace: `Ignored the fact that the ${G.one} ${G.doesOne}.`, recipe: "read-input" },
        { why: "noSizes", tag: "conditional_wrong_denominator", trace: "Compared the two percents without using the sizes of the two groups.", recipe: "missing-term" },
        { why: "other", tag: "wrong_target_quantity", trace: "Found the probability for the other group.", recipe: "wrong-side" },
        { why: "total", tag: "answered_intermediate_value", trace: `Found the probability that a ${G.one} ${G.doesOne}.`, recipe: "stop-early" }
      ],
      stem: `At a certain ${G.place}, ${q.d}% of the ${G.who} ${G.has}. Of the ${G.who} who ${G.has}, ${q.a}% ${G.does}. Of the ${G.who} who ${G.hasNot}, ${q.b}% ${G.does}. One ${G.one} who ${G.doesOne} will be selected at random. What is the probability that the selected ${G.one} ${G.ones}?`,
      solution: [
        { latex: `${q.d} \\cdot \\frac{${q.a}}{100} = ${x}`, annotation: `Suppose there are 100 ${G.who}. Count those who ${G.has} and ${G.does}.` },
        { latex: `${100 - q.d} \\cdot \\frac{${q.b}}{100} = ${y}`, annotation: `Count those who ${G.hasNot} but ${G.does}.` },
        { latex: `${x} + ${y} = ${x + y}`, annotation: `The selected ${G.one} comes from everyone who ${G.doesOne}, so this is the total.` },
        { latex: `\\frac{${x}}{${x + y}} = ${tex(key)}`, annotation: `Divide the number who ${G.has} by that total.` }
      ],
      hints: [`Imagine exactly 100 ${G.who} and count how many are in each group.`, `Out of 100 ${G.who}, ${q.d} ${G.has}. How many of those ${q.d} ${G.does}? How many of the other ${100 - q.d} do?`]
    });
  }, { d: 40, a: 30, b: 10, g: 0 }),
  verify(p) {
    const { q, keyText } = readItem(p);
    // Independent: build a population of 10,000 and count.
    let want = 0, all = 0;
    for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) { const g = i < q.d; if (j < (g ? q.a : q.b)) { all++; if (g) want++; } }
    return keyText === tex(R(want, all)) && tracesMatch(p, revErr);
  }
};

/* ---------- U8.S1 · positive whole-number pairs (level 7) ---------- */

const countPairs = (q: any, lo: number): number => { let c = 0; for (let m = lo; q.a * m <= q.N; m++) if ((q.N - q.a * m) % q.b === 0 && (q.N - q.a * m) / q.b >= lo) c++; return c; };
const pairErr = {
  zeros: (q: any) => countPairs(q, 0),
  extra: (q: any) => countPairs(q, 1) + 1,
  short: (q: any) => countPairs(q, 1) - 1,
  equal: (q: any) => pos(Math.floor(q.N / (q.a + q.b))),
  everyN: (q: any) => Math.floor(q.N / q.b),
  two: (q: any) => pos(countPairs(q, 1) - 2),
  smaller: (q: any) => { let c = 0; for (let m = 1; q.a * m < q.N; m++) if ((q.N - q.a * m) % q.b === 0 && (q.N - q.a * m) / q.b > m) c++; return pos(c); }
};
const wholePairs: SkillGen = {
  make: (rng) => attempt(() => { const [a, b] = rng.pick([[3, 5], [2, 7], [3, 4], [4, 5], [3, 7], [5, 6], [2, 5], [4, 7]] as const); return { a, b, N: rng.int(30, 110) }; }, (q) => {
    const key = countPairs(q, 1);
    if (key < 3 || key > 9) return null;
    const ms: number[] = [];
    for (let m = 1; q.a * m < q.N; m++) if ((q.N - q.a * m) % q.b === 0) ms.push(m);
    const n0 = (q.N - q.a * ms[0]!) / q.b;
    return numDraft({
      variant: "wholePairs", level: 7, steps: 4, closer: "howmany", key, params: q, errs: pairErr, fade: true,
      specs: [
        { why: "zeros", tag: "integer_range_extreme_missed", trace: "Counted a pair that uses 0, which is not positive.", recipe: "overgeneralize" },
        { why: "extra", tag: "integer_range_extreme_missed", trace: "Counted one pair past the point where $n$ is still positive.", recipe: "off-by-one" },
        { why: "short", tag: "integer_range_extreme_missed", trace: "Counted the steps between pairs instead of the pairs.", recipe: "stop-early" },
        { why: "equal", tag: "wrong_target_quantity", trace: "Assumed that $m$ and $n$ are equal and divided by the sum of the coefficients.", recipe: "wrong-base" },
        { why: "everyN", tag: "wrong_target_quantity", trace: "Counted every possible value of $n$ without checking that $m$ is an integer.", recipe: "missing-term" },
        { why: "two", tag: "integer_range_extreme_missed", trace: "Left out the pairs at both ends of the list.", recipe: "wrong-side" },
        { why: "smaller", tag: "integer_range_extreme_missed", trace: "Stopped once $m$ was no longer less than $n$.", recipe: "sign-slip" }
      ],
      stem: `How many ordered pairs $(m, n)$ of positive integers satisfy the equation $${q.a}m + ${q.b}n = ${q.N}$?`,
      solution: [
        { latex: `${q.a}(${ms[0]}) + ${q.b}(${n0}) = ${q.N}`, annotation: `Test small values of $m$ until $n$ is an integer. The first pair is $(${ms[0]}, ${n0})$.` },
        { latex: `m \\to m + ${q.b}, \\quad n \\to n - ${q.a}`, annotation: `Raising $m$ by ${q.b} adds ${q.a * q.b}, and lowering $n$ by ${q.a} removes ${q.a * q.b}, so the total stays the same.` },
        { latex: `m = ${ms.join(", ")}`, annotation: "Keep going while $n$ is still positive." },
        { latex: `${key}`, annotation: "Count the pairs." }
      ],
      hints: ["Find one pair that works by testing small values of $m$.", `If $m$ goes up by ${q.b}, the left side goes up by ${q.a * q.b}. How must $n$ change to bring it back to ${q.N}?`],
      scaffold: {
        target: "the number of pairs of positive integers", units: "pairs",
        clues: [{ text: "positive integers", role: "constraint", math: "m \\ge 1,\\ n \\ge 1" }, { text: "satisfy the equation", role: "equation", math: `${q.a}m + ${q.b}n = ${q.N}` }],
        variable: { good: "$m$ and $n$ = positive integers that make the equation true", bad: "$m$ and $n$ = any numbers" },
        anchor: { prompt: `If $m = ${ms[0]}$, what is $n$?`, answer: String(n0) },
        translation: [{ english: "the total stays the same", math: `${q.a}(m + ${q.b}) + ${q.b}(n - ${q.a}) = ${q.N}` }, { english: "n must stay positive", math: "n \\ge 1" }],
        model: { canonical: `${q.a}*m+${q.b}*n=${q.N}`, latex: `${q.a}m + ${q.b}n = ${q.N}` }, sanity: { q: "Can either number be 0?", a: "no" }
      }
    });
  }, { a: 3, b: 4, N: 54 }),
  verify(p) {
    const { q, key } = readItem(p);
    let c = 0;
    for (let m = 1; m <= q.N; m++) for (let n = 1; n <= q.N; n++) if (q.a * m + q.b * n === q.N) c++;
    return key === c && tracesMatch(p, pairErr);
  }
};

/** Skill id → its hard template and the variant name it emits. */
export const HARD: Readonly<Record<string, { variant: string; gen: SkillGen }>> = {
  "U1.S2": { variant: "eitherNotBoth", gen: either },
  "U1.S5": { variant: "keepArea", gen: keepArea },
  "U2.S2": { variant: "axesTriangle", gen: axesTriangle },
  "U2.S5": { variant: "twoSums", gen: twoSums },
  "U3.S3": { variant: "vertexOnLine", gen: vertexLine },
  "U3.S4": { variant: "twoFactors", gen: twoFactors },
  "U4.S1": { variant: "oppositeInputs", gen: oppositeInputs },
  "U5.S4": { variant: "rectInCircle", gen: rectInCircle },
  "U6.S1": { variant: "partFilled", gen: partFilled },
  "U7.S4": { variant: "reverseCondition", gen: reverseCondition },
  "U8.S1": { variant: "wholePairs", gen: wholePairs }
};
/** One study, exam or print item in this many comes from the hard template. */
export const HARD_ONE_IN = 6;
