/**
 * U8.S2 full problems (levels 5 to 7), to go with its strategy questions. They are kept out of `HARD`, because mocks
 * draw from that list and a strategy skill never appears on a mock. Drill (phone) never uses them.
 */
import { Rational } from "@vdm/math-kernel";
import { tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, polyTex, readItem } from "./build.ts";
import { exact, over } from "./util.ts";

const pos = (v: number | null): number | null => (v !== null && v > 0 && Number.isInteger(v) ? v : null);

/* ---------- set up, solve, then answer what was asked (level 5) ---------- */

const RECTS = [["poster", "inches"], ["garden", "feet"], ["window", "inches"], ["field", "yards"], ["parking lot", "meters"], ["banner", "feet"]] as const;
const COUNT_WORD = { 2: "twice", 3: "3 times" } as const;
const longSide = (q: any): number => q.m * q.w + q.a;
const rectErr = {
  width: (q: any) => q.w,
  length: (q: any) => longSide(q),
  half: (q: any) => q.w + longSide(q),
  flip: (q: any) => pos(2 * (q.w + q.m * q.w - q.a)),
  noExtra: (q: any) => 2 * (q.w + q.m * q.w),
  oneEach: (q: any) => 2 * longSide(q) + q.w,
  spread: (q: any) => pos(2 * (q.w + q.m * (q.w + q.a))),
  fourLong: (q: any) => 4 * longSide(q),
  area: (q: any) => q.w * longSide(q)
};
const rectangle: SkillGen = {
  make: (rng) => attempt(() => ({ m: rng.pick([2, 3]), a: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), w: rng.int(5, 15), s: rng.int(0, RECTS.length - 1) }), (q) => {
    const [thing, unit] = RECTS[q.s]!;
    const L = longSide(q), A = q.w * L, key = 2 * (q.w + L);
    return numDraft({
      variant: "rectangle", level: 5, steps: 4, closer: "what", key, params: q, errs: rectErr,
      specs: [
        { why: "width", tag: "answered_intermediate_value", trace: "Solved for the width and stopped.", recipe: "stop-early" },
        { why: "length", tag: "wrong_target_quantity", trace: "Reported the length instead of the perimeter.", recipe: "wrong-side" },
        { why: "half", tag: "answered_intermediate_value", trace: "Added one length and one width. A rectangle has two of each.", recipe: "missing-term" },
        { why: "flip", tag: "less_than_order_reversed", trace: `Used the ${Math.abs(q.a)} with the wrong sign when finding the length.`, recipe: "sign-slip" },
        { why: "noExtra", tag: "answered_intermediate_value", trace: `Left out the ${Math.abs(q.a)} when finding the length.`, recipe: "read-input" },
        { why: "oneEach", tag: "answered_intermediate_value", trace: "Added two lengths but only one width.", recipe: "wrong-operation" },
        { why: "spread", tag: "less_than_order_reversed", trace: `Changed the width by ${Math.abs(q.a)} before multiplying by ${q.m}, instead of after.`, recipe: "rule-almost-right" },
        { why: "fourLong", tag: "answered_intermediate_value", trace: "Used the length for all four sides.", recipe: "wrong-base" },
        { why: "area", tag: "wrong_target_quantity", trace: "Reported the area instead of the perimeter.", recipe: "read-input" }
      ],
      stem: `The length of a rectangular ${thing} is ${Math.abs(q.a)} ${Math.abs(q.a) === 1 ? unit.replace("feet", "foot").replace(/(inche|yard|meter)s$/, (_, x) => (x === "inche" ? "inch" : x)) : unit} ${q.a > 0 ? "more" : "less"} than ${COUNT_WORD[q.m as 2 | 3]} its width. The area of the ${thing} is ${A} square ${unit}. What is the perimeter, in ${unit}, of the ${thing}?`,
      solution: [
        { latex: `w(${polyTex([q.m, q.a]).replace("x", "w")}) = ${A}`, annotation: "Let $w$ be the width. Write the length in terms of $w$, then use the area." },
        { latex: `${polyTex([q.m, q.a, -A]).replace(/x/g, "w")} = (w - ${q.w})(${q.m}w + ${L}) = 0`, annotation: `A width must be positive, so $w = ${q.w}$.` },
        { latex: `${q.m}(${q.w}) ${q.a < 0 ? "-" : "+"} ${Math.abs(q.a)} = ${L}`, annotation: "Find the length." },
        { latex: `2(${L}) + 2(${q.w}) = ${key}`, annotation: "The question asks for the perimeter, so add both lengths and both widths." }
      ],
      hints: ["Write the length in terms of the width, then use the area.", `If the width is $w$, the length is $${q.m}w ${q.a < 0 ? '-' : '+'} ${Math.abs(q.a)}$. Multiply them and set the product equal to ${A}.`]
    });
  }, { m: 2, a: 3, w: 15, s: 0 }),
  verify(p) {
    const { q, key } = readItem(p);
    const A = q.w * longSide(q);
    // Independent: try every whole width for the stated area.
    const fits = Array.from({ length: A }, (_, i) => i + 1).filter((w) => w * (q.m * w + q.a) === A);
    return fits.length === 1 && key === 2 * (fits[0]! + A / fits[0]!) && tracesMatch(p, rectErr);
  }
};

/* ---------- push to the limit (level 6; level 7 with a median) ---------- */

const NAMES: Readonly<Record<number, string>> = { 4: "4", 5: "5", 6: "6", 7: "7" };
/** Smallest values the other integers can take. */
const smallest = (q: any): number[] => (q.med ? [1, 2, q.med, q.med + 1] : Array.from({ length: q.n - 1 }, (_, i) => i + 1));
const addAll = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const limitKey = (q: any): number => q.n * q.M - addAll(smallest(q));
const limitErr = {
  total: (q: any) => q.n * q.M,
  others: (q: any) => addAll(smallest(q)),
  same: (q: any) => (q.med ? q.n * q.M - (1 + 1 + q.med + q.med) : q.n * q.M - (q.n - 1)),
  zero: (q: any) => q.n * q.M - (q.med ? 0 + 1 + q.med + q.med + 1 : addAll(Array.from({ length: q.n - 1 }, (_, i) => i))),
  row: (q: any) => (q.n % 2 === 1 ? q.M + (q.n - 1) / 2 : null),
  noMedian: (q: any) => (q.med ? q.n * q.M - 10 : null),
  start2: (q: any) => pos(limitKey(q) - (q.med ? 2 : q.n - 1)),
  repeatMedian: (q: any) => (q.med ? limitKey(q) + 1 : null)
};
const limit: SkillGen = {
  make: (rng) => attempt(() => { const hard = rng.int(0, 1) === 1; const n = hard ? 5 : rng.int(4, 7); const M = rng.int(9, 24); return { n, M, med: hard ? rng.int(5, M) : 0 }; }, (q) => {
    const low = smallest(q), key = limitKey(q), S = q.n * q.M;
    if (q.med ? key <= q.med + 1 : key <= q.M) return null;
    return numDraft({
      variant: q.med ? "limitMedian" : "limit", level: q.med ? 7 : 6, steps: q.med ? 4 : 3, closer: "what", key, params: q, errs: limitErr,
      specs: [
        { why: "same", tag: "answered_intermediate_value", trace: "Repeated an integer, but the integers must all be different.", recipe: "overgeneralize" },
        { why: "zero", tag: "answered_intermediate_value", trace: "Used 0, which is not a positive integer.", recipe: "off-by-one" },
        { why: "row", tag: "answered_intermediate_value", trace: "Assumed the integers are consecutive.", recipe: "rule-almost-right" },
        { why: "start2", tag: "answered_intermediate_value", trace: "Started the list of small integers at 2 instead of 1.", recipe: "wrong-base" },
        { why: "total", tag: "answered_intermediate_value", trace: "Found the sum of all the integers and stopped.", recipe: "stop-early" },
        { why: "others", tag: "wrong_target_quantity", trace: "Reported the sum of the other integers.", recipe: "wrong-side" },
        { why: "noMedian", tag: "answered_intermediate_value", trace: "Ignored the median and made the other integers 1, 2, 3 and 4.", recipe: "read-input" },
        { why: "repeatMedian", tag: "answered_intermediate_value", trace: "Used the median twice, but the integers must all be different.", recipe: "missing-term" }
      ],
      stem: `The mean of ${NAMES[q.n]} different positive integers is ${q.M}${q.med ? `, and the median is ${q.med}` : ""}. What is the greatest possible value of the largest of the ${NAMES[q.n]} integers?`,
      solution: [
        { latex: `${q.n}(${q.M}) = ${S}`, annotation: "The sum is the number of integers times the mean." },
        ...(q.med ? [{ annotation: `The median, ${q.med}, is the third integer. Two different integers are below it, and two are above it.` }] : []),
        { latex: `${low.join(" + ")} = ${addAll(low)}`, annotation: "To make the largest integer as great as possible, make each of the others as small as possible." },
        { latex: `${S} - ${addAll(low)} = ${key}`, annotation: "The largest integer is what remains." }
      ],
      hints: ["The sum of the integers is fixed. What must happen to the others for the largest one to grow?", q.med ? `The integers add to $${q.n} \\times ${q.M}$, and the third one in order is ${q.med}. What are the smallest values for the other places?` : `The integers add to $${q.n} \\times ${q.M}$. What are the ${q.n - 1} smallest different positive integers you can use for the others?`]
    });
  }, { n: 5, M: 12, med: 0 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: search for a full list, starting from the greatest possible largest integer.
    const S = q.n * q.M;
    const fill = (need: number, left: number, from: number, top: number, at: number): boolean => {
      if (need === 0) return left === 0;
      for (let v = from; v < top && v * need <= left; v++) {
        if (q.med && at === 2 && v !== q.med) continue;
        if (fill(need - 1, left - v, v + 1, top, at + 1)) return true;
      }
      return false;
    };
    for (let L = S; L > 0; L--) if (fill(q.n - 1, S - L, 1, L, 0)) return key === L && tracesMatch(p, limitErr);
    return false;
  }
};

/* ---------- combined work with a change (level 6) ---------- */

const WORK = [
  { a: "Printer A", b: "Printer B", can: (t: string) => `can finish a print job in ${t}`, start: "Both printers start the job together", stop: "Printer B stops", ask: "Printer A need to finish the job", whole: "job" },
  { a: "Pump A", b: "Pump B", can: (t: string) => `can empty a full tank in ${t}`, start: "Both pumps start emptying the full tank together", stop: "Pump B is turned off", ask: "Pump A need to finish emptying the tank", whole: "tank" },
  { a: "Hose A", b: "Hose B", can: (t: string) => `can fill an empty pool in ${t}`, start: "Both hoses start filling the empty pool together", stop: "Hose B is turned off", ask: "Hose A need to finish filling the pool", whole: "pool" },
  { a: "Ana", b: "Ben", can: (t: string) => `can paint a fence in ${t}`, start: "They start painting the fence together", stop: "Ben leaves", ask: "Ana need to finish the fence", whole: "fence" }
] as const;
const hours = (n: number): string => `${n} ${n === 1 ? "hour" : "hours"}`;
/** After "first": "hour" or "4 hours". */
const first = (n: number): string => (n === 1 ? "hour" : hours(n));
const rest = (x: number, y: number, t: number): number | null => pos(exact(x * y - t * (x + y), y));
const workErr = {
  noHelp: (q: any) => pos(q.a - q.t),
  noSelf: (q: any) => { const v = exact(q.a * q.t, q.b); return v === null ? null : pos(q.a - v); },
  whole: (q: any) => { const r = rest(q.a, q.b, q.t); return r === null ? null : r + q.t; },
  other: (q: any) => rest(q.b, q.a, q.t),
  both: (q: any) => { const v = exact(q.a * q.b, q.a + q.b); return v === null ? null : pos(v - q.t); },
  mean: (q: any) => { const v = exact(q.a + q.b, 2); return v === null ? null : pos(v - q.t); },
  sum: (q: any) => q.a + q.b - q.t,
  gap: (q: any) => pos(Math.abs(q.a - q.b)),
  again: (q: any) => { const r = rest(q.a, q.b, q.t); return r === null ? null : pos(r - q.t); },
  credit: (q: any) => pos(exact(q.a * q.t, q.b)),
  onlyB: (q: any) => pos(q.b - q.t)
};
const sharedWork: SkillGen = {
  make: (rng) => attempt(() => ({ a: rng.int(3, 24), b: rng.int(2, 24), t: rng.int(1, 6), c: rng.int(0, WORK.length - 1) }), (q) => {
    const key = rest(q.a, q.b, q.t);
    if (key === null || q.a === q.b) return null;
    // Keep at least two different wrong choices below the answer, so the answer is not usually the smallest choice.
    const below = new Set(Object.values(workErr).map((f) => f(q)).filter((v) => v !== null && v < key));
    if (below.size < 2) return null;
    const W = WORK[q.c]!;
    const done = Rational.of(q.t, q.a).add(Rational.of(q.t, q.b)), left = Rational.ONE.sub(done);
    const fr = (r: Rational): string => over(Number(r.n), Number(r.d));
    if (Number(left.d) > 12) return null;
    return numDraft({
      variant: "sharedWork", level: 6, steps: 4, closer: "howmany", key, params: q, errs: workErr,
      specs: [
        { why: "noHelp", tag: "answered_intermediate_value", trace: `Subtracted the ${first(q.t)} but left out the work that ${W.b} did.`, recipe: "missing-term" },
        { why: "noSelf", tag: "answered_intermediate_value", trace: `Left out the work that ${W.a} did in the first ${first(q.t)}.`, recipe: "wrong-base" },
        { why: "whole", tag: "wrong_target_quantity", trace: `Included the first ${first(q.t)}, but the question asks how many more.`, recipe: "read-input" },
        { why: "other", tag: "wrong_target_quantity", trace: `Found how long ${W.b} would need to finish instead of ${W.a}.`, recipe: "wrong-side" },
        { why: "both", tag: "answered_intermediate_value", trace: `Found the time left if ${W.b} had kept working.`, recipe: "stop-early" },
        { why: "mean", tag: "answered_intermediate_value", trace: "Averaged the two times instead of adding the two rates.", recipe: "rule-almost-right" },
        { why: "sum", tag: "answered_intermediate_value", trace: "Added the two times instead of the two rates.", recipe: "wrong-operation" },
        { why: "gap", tag: "wrong_target_quantity", trace: "Subtracted the two times.", recipe: "inverted" },
        { why: "again", tag: "answered_intermediate_value", trace: `Subtracted the first ${first(q.t)} a second time.`, recipe: "off-by-one" },
        { why: "credit", tag: "answered_intermediate_value", trace: `Found how long ${W.a} would take to do the part that ${W.b} did.`, recipe: "stop-early" },
        { why: "onlyB", tag: "wrong_target_quantity", trace: `Subtracted the ${first(q.t)} from the time for ${W.b}.`, recipe: "scale-unit" }
      ],
      stem: `Working alone, ${W.a} ${W.can(hours(q.a))}, and ${W.b} ${W.can(hours(q.b)).replace(/a (print job|full tank|fence)|an empty pool/, (m) => (m === "a print job" ? "the same job" : m === "a full tank" ? "the same tank" : m === "a fence" ? "the same fence" : "the same pool"))}. ${W.start}, but after ${hours(q.t)}, ${W.stop}. How many more hours does ${W.ask}?`,
      solution: [
        { latex: `${over(1, q.a)} + ${over(1, q.b)} = ${fr(Rational.of(1, q.a).add(Rational.of(1, q.b)))}`, annotation: `Add the rates to find the part of the ${W.whole} done each hour while both work.` },
        { latex: `1 - ${q.t === 1 ? "" : `${q.t} \\cdot `}${fr(Rational.of(1, q.a).add(Rational.of(1, q.b)))} = ${fr(left)}`, annotation: `Subtract the part done in the first ${first(q.t)} to find the part that is left.` },
        { latex: `${fr(left)} \\div ${over(1, q.a)} = ${key}`, annotation: `Only ${W.a} is working now, so divide what is left by that one rate.` }
      ],
      hints: [`What part of the ${W.whole} does each one do in 1 hour?`, `In 1 hour, ${W.a} does $${over(1, q.a)}$ of the ${W.whole} and ${W.b} does $${over(1, q.b)}$. How much is done after ${hours(q.t)}, and how much is left?`]
    });
  }, { a: 6, b: 3, t: 1, c: 0 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: the parts done must add to exactly one whole.
    const total = Rational.of(q.t, q.b).add(Rational.of(q.t + key, q.a));
    return total.n === total.d && tracesMatch(p, workErr);
  }
};

/* ---------- hidden structure (level 6) ---------- */

const square = (n: number): boolean => Number.isInteger(Math.sqrt(n));
/** `sgn` is 1 when a sum is given and -1 when a difference is given; `p` is the product (1 for x and 1/x). */
const structKey = (q: any): number => q.s * q.s - 2 * q.sgn * q.p;
const structErr = {
  noMiddle: (q: any) => q.s * q.s,
  sign: (q: any) => pos(q.s * q.s + 2 * q.sgn * q.p),
  once: (q: any) => pos(q.s * q.s - q.sgn * q.p),
  double: (q: any) => pos(2 * q.s - 2 * q.sgn * q.p),
  linear: (q: any) => 2 * q.s,
  four: (q: any) => pos(q.s * q.s - 4 * q.sgn * q.p),
  addFirst: (q: any) => (q.recip ? null : (q.s + q.p) ** 2),
  addSquare: (q: any) => (q.recip ? null : q.s * q.s + q.p * q.p)
};
const structure: SkillGen = {
  make: (rng) => attempt(() => { const recip = rng.int(0, 2) === 0; return { recip, sgn: rng.pick([1, -1]), s: rng.int(3, 12), p: recip ? 1 : rng.int(2, 20) }; }, (q) => {
    // The two numbers are real but not whole, so guessing them is slower than using the square.
    const disc = q.s * q.s - 4 * q.sgn * q.p;
    if (disc <= 0 || square(disc)) return null;
    const key = structKey(q);
    const [u, v] = q.recip ? ["x", "\\frac{1}{x}"] : ["x", "y"];
    const [u2, v2] = q.recip ? ["x^2", "\\frac{1}{x^2}"] : ["x^2", "y^2"];
    const op = q.sgn === 1 ? "+" : "-";
    return numDraft({
      variant: q.recip ? "reciprocal" : "sumProduct", level: 6, steps: 3, closer: "value", key, params: q, errs: structErr,
      specs: [
        { why: "noMiddle", tag: "freshman_square", trace: `Squared the ${q.sgn === 1 ? "sum" : "difference"} and left out the middle term.`, recipe: "missing-term" },
        { why: "sign", tag: "freshman_square", trace: "Moved the middle term across the equals sign and kept its sign.", recipe: "sign-slip" },
        { why: "once", tag: "freshman_square", trace: "Used the product once in the middle term instead of twice.", recipe: "rule-almost-right" },
        { why: "double", tag: "freshman_square", trace: `Doubled ${q.s} instead of squaring it.`, recipe: "wrong-operation" },
        { why: "linear", tag: "freshman_square", trace: `Multiplied ${q.s} by 2 and stopped.`, recipe: "stop-early" },
        { why: "four", tag: "wrong_target_quantity", trace: `Found the square of the ${q.sgn === 1 ? "difference" : "sum"} instead of the sum of the squares.`, recipe: "wrong-side" },
        { why: "addFirst", tag: "freshman_square", trace: `Added ${q.s} and ${q.p} and squared the result.`, recipe: "overgeneralize" },
        { why: "addSquare", tag: "freshman_square", trace: `Squared both given numbers and added them.`, recipe: "read-input" }
      ],
      stem: q.recip ? `If $x ${op} \\frac{1}{x} = ${q.s}$, what is the value of $x^2 + \\frac{1}{x^2}$?` : `If $x ${op} y = ${q.s}$ and $xy = ${q.p}$, what is the value of $x^2 + y^2$?`,
      solution: [
        { latex: `\\left(${u} ${op} ${v}\\right)^2 = ${q.s}^2 = ${q.s * q.s}`, annotation: "Square both sides. There is no need to solve for $x$." },
        { latex: `${u2} ${op} ${2 * q.p} + ${v2} = ${q.s * q.s}`, annotation: q.recip ? "The middle term is $2 \\cdot x \\cdot \\frac{1}{x} = 2$." : `The middle term is $2xy = 2(${q.p}) = ${2 * q.p}$.` },
        { latex: `${u2} + ${v2} = ${key}`, annotation: `${q.sgn === 1 ? "Subtract" : "Add"} ${2 * q.p} ${q.sgn === 1 ? "from" : "to"} both sides.` }
      ],
      hints: [`What do you get when you square $${u} ${op} ${v}$?`, `Square both sides: $\\left(${u} ${op} ${v}\\right)^2 = ${q.s}^2$. Write out all three terms on the left. Which one do you already know?`]
    });
  }, { recip: true, sgn: 1, s: 5, p: 1 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: solve for the numbers themselves, then square them.
    const x = (q.s + Math.sqrt(q.s * q.s - 4 * q.sgn * q.p)) / 2;
    const y = q.p / x;
    return Math.abs(x + q.sgn * y - q.s) < 1e-9 && Math.abs(x * x + y * y - key) < 1e-6 && tracesMatch(p, structErr);
  }
};

const TYPES: readonly SkillGen[] = [rectangle, limit, sharedWork, structure];
const BY_VARIANT: Readonly<Record<string, SkillGen>> = { rectangle, limit, limitMedian: limit, sharedWork, reciprocal: structure, sumProduct: structure };

export const isLate = (variant: string | null): boolean => variant !== null && variant in BY_VARIANT;
export const late: SkillGen = {
  make: (rng, surface) => rng.pick(TYPES).make(rng, surface),
  verify: (p) => BY_VARIANT[p.variant ?? ""]?.verify(p) ?? false
};
/** One U8.S2 study, exam or print item in this many is a full problem. */
export const LATE_ONE_IN = 2;
