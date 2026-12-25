/**
 * Longer level 5 to 7 templates (fix plan item 7). Every added sentence carries a number or condition the student needs.
 * `generateSkill()` draws them from their own seeded stream, and mocks place them after question 28. Never used on Drill or placement.
 */
import { Rational } from "@vdm/math-kernel";
import { gcd, tracesMatch, type SkillGen, type WrongSpec } from "./kit.ts";
import { attempt, money, numDraft, readItem } from "./build.ts";
import { exact } from "./util.ts";

const R = (n: number, d = 1): Rational => Rational.of(n, d);
const pos = (v: number | null): number | null => (v !== null && v > 0 ? v : null);
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);
/** Drops wrong values so large that a late question would give them away. */
const near = (key: number, errs: Readonly<Record<string, (q: any) => any>>, q: any, specs: WrongSpec[], most = 4): WrongSpec[] =>
  specs.filter((s) => { const v = errs[s.why]!(q); return v !== null && Math.abs(Number(v)) <= most * Math.max(Math.abs(key), 5); });
const times = (n: number): string => (n === 2 ? "twice" : n === 3 ? "three times" : `${["", "", "", "", "four", "five"][n]} times`);

/* ---------- U3.S5 · change the input of a square-root model (level 5) ---------- */

/** y = sqrt(x * k) when `mul`, else y = sqrt(x / k). */
const xOf = (q: any, y: number): number | null => (q.mul ? exact(y * y, q.k) : y * y * q.k);
const rootErr = {
  total: (q: any) => xOf(q, q.y + q.m),
  onlyM: (q: any) => xOf(q, q.m),
  linear: (q: any) => exact(q.x * q.m, q.y),
  noK: (q: any) => (q.y + q.m) ** 2 - q.y ** 2,
  newY: (q: any) => q.y + q.m,
  sum: (q: any) => { const t = xOf(q, q.y + q.m); return t === null ? null : t + q.x; }
};
const ROOTS = [
  { mul: true, k: 32, ys: [8, 16, 24, 32], ms: [8, 16, 24], v: "h", out: "speed", more: "feet per second",
    stem: (q: any) => `The speed $s$, in feet per second, of a wave in shallow water $h$ feet deep is modeled by $s = \\sqrt{32h}$. A certain wave is moving through water that is ${q.x} feet deep. How many feet deeper must the water be for a wave to move exactly ${q.m} feet per second faster?` },
  { mul: true, k: 64, ys: [8, 16, 24, 32, 40], ms: [8, 16, 24], v: "h", out: "speed", more: "feet per second",
    stem: (q: any) => `Water leaves a small hole in the side of a tank at a speed of $s$ feet per second, where $s = \\sqrt{64h}$ and $h$ is the height, in feet, of the top of the water above the hole. The top of the water is now ${q.x} ${q.x === 1 ? "foot" : "feet"} above the hole. How many feet must the water rise for the speed to be exactly ${q.m} feet per second greater?` },
  { mul: false, k: 16, ys: [1, 2, 3, 4], ms: [1, 2, 3], v: "d", out: "time", more: "seconds",
    stem: (q: any) => `The time $t$, in seconds, that a dropped stone takes to fall $d$ feet is modeled by $t = \\sqrt{\\frac{d}{16}}$. A stone is dropped from a height of ${q.x} feet. How many feet higher must the stone be dropped for its fall to take exactly ${q.m} ${q.m === 1 ? "second" : "seconds"} longer?` },
  { mul: false, k: 0, ys: [2, 3, 4, 5, 6], ms: [1, 2, 3, 4], v: "d", out: "time", more: "seconds",
    stem: (q: any) => `The time $t$, in seconds, that a cart takes to roll $d$ feet down a certain ramp from rest is modeled by $t = \\sqrt{\\frac{d}{${q.k}}}$. The cart now rolls ${q.x} feet to the bottom of the ramp. How many feet farther must the cart roll for the trip to take exactly ${q.m} ${q.m === 1 ? "second" : "seconds"} longer?` }
] as const;
export const rootChange: SkillGen = {
  make: (rng) => attempt(() => { const c = rng.int(0, ROOTS.length - 1), r = ROOTS[c]!; return { c, mul: r.mul, k: r.k || rng.pick([2, 3, 5, 6]), y: rng.pick(r.ys), m: rng.pick(r.ms) }; }, (z) => {
    const r = ROOTS[z.c]!, x = xOf(z, z.y), x1 = xOf(z, z.y + z.m);
    if (x === null || x1 === null) return null;
    const q = { ...z, x }, key = x1 - x, y1 = z.y + z.m;
    const root = (n: number | string): string => (z.mul ? `\\sqrt{${z.k}${typeof n === "number" ? `(${n})` : n}}` : `\\sqrt{\\frac{${n}}{${z.k}}}`);
    return numDraft({
      variant: "rootChange", level: 5, steps: 3, closer: "howmany", modeling: true, key, params: q, errs: rootErr,
      specs: near(key, rootErr, q, [
        { why: "total", tag: "wrong_target_quantity", trace: `Found the new value of ${r.v}, not how much it goes up.`, recipe: "stop-early" },
        { why: "onlyM", tag: "freshman_square", trace: `Squared only the change in the ${r.out}, not the whole new ${r.out}.`, recipe: "missing-term" },
        { why: "linear", tag: "radical_distribution_error", trace: `Assumed that ${r.v} and the ${r.out} grow at the same rate, as if there were no square root.`, recipe: "overgeneralize" },
        { why: "noK", tag: "answered_intermediate_value", trace: `Subtracted the squares and forgot the ${z.k} under the root.`, recipe: "wrong-operation" },
        { why: "newY", tag: "answered_intermediate_value", trace: `Stopped at the new ${r.out}.`, recipe: "read-input" },
        { why: "sum", tag: "wrong_target_quantity", trace: `Added the old and new values of ${r.v} instead of subtracting.`, recipe: "sign-slip" }
      ]),
      stem: r.stem(q),
      solution: [
        { latex: `${root(x)} = ${z.y}`, annotation: `Find the ${r.out} now.` },
        { latex: `${z.y} + ${z.m} = ${y1}`, annotation: `Find the ${r.out} that is needed.` },
        { latex: `${root(r.v)} = ${y1} \\quad\\Rightarrow\\quad ${r.v} = ${z.mul ? `\\frac{${y1}^2}{${z.k}}` : `${z.k}(${y1}^2)`} = ${x1}`, annotation: "Square both sides, then solve." },
        { latex: `${x1} - ${x} = ${key}`, annotation: "The question asks for the increase, so subtract the starting value." }
      ],
      hints: [`What is the ${r.out} now, before anything changes?`, `The ${r.out} is now $${root(x)}$. Work that out and add ${z.m}. What value of $${r.v}$ gives the new ${r.out}?`]
    });
  }, { c: 2, mul: false, k: 16, y: 2, m: 1 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: put both inputs back into the model.
    const y = (x: number): number => Math.sqrt(q.mul ? x * q.k : x / q.k);
    return Math.abs(y(q.x + key) - y(q.x) - q.m) < 1e-9 && tracesMatch(p, rootErr);
  }
};

/* ---------- U3.S5 · a faster rate saves time (level 5) ---------- */

const RATES = [
  { unit: "posters per minute", t: "minute", rs: [20, 25, 30, 40, 50, 60, 75], as: [5, 10, 15, 20], who: "the press",
    stem: (q: any) => `At its usual rate, a printing press takes a certain number of minutes to print ${q.N} posters. If the press printed ${q.a} more posters per minute, it would finish the job ${q.t} ${q.t === 1 ? "minute" : "minutes"} sooner. What is the usual rate of the press, in posters per minute?` },
  { unit: "bottles per minute", t: "minute", rs: [20, 24, 30, 36, 40, 45, 50, 60], as: [4, 5, 6, 10, 12, 15], who: "the machine",
    stem: (q: any) => `A machine fills an order of ${q.N} bottles, working at a constant rate. If the machine filled ${q.a} more bottles each minute, the order would take ${q.t} fewer ${q.t === 1 ? "minute" : "minutes"} to fill. What is the rate at which the machine fills the bottles, in bottles per minute?` },
  { unit: "miles per hour", t: "hour", rs: [8, 9, 10, 12, 15], as: [2, 3, 4, 5, 6], who: "Ana",
    stem: (q: any) => `Ana rides her bicycle ${q.N} miles to a lake at a constant speed. If she rode ${q.a} miles per hour faster, the trip would take ${q.t} ${q.t === 1 ? "hour" : "hours"} less than it does at her usual speed. What is Ana's usual speed, in miles per hour?` },
  { unit: "gallons per minute", t: "minute", rs: [10, 12, 15, 20, 24, 30, 40], as: [2, 3, 4, 5, 6, 8, 10], who: "the pump",
    stem: (q: any) => `A pump moves water at a constant rate to fill an empty ${q.N}-gallon tank. A newer pump moves ${q.a} more gallons per minute and fills the same tank in ${q.t} ${q.t === 1 ? "minute" : "minutes"} less. What is the rate of the older pump, in gallons per minute?` },
  { unit: "pages per hour", t: "hour", rs: [12, 15, 20, 24, 30, 40], as: [3, 4, 5, 6, 8, 10], who: "Marcus",
    stem: (q: any) => `Marcus reads a ${q.N}-page book at a constant rate. If he read ${q.a} more pages per hour, he would finish the book in ${q.t} ${q.t === 1 ? "hour" : "hours"} less than it takes him now. What is the rate at which Marcus reads now, in pages per hour?` }
] as const;
const rateErr = {
  faster: (q: any) => q.r + q.a,
  time: (q: any) => q.N / q.r,
  newTime: (q: any) => q.N / (q.r + q.a),
  perT: (q: any) => exact(q.N, q.t),
  slower: (q: any) => pos(q.r - q.a),
  middle: (q: any) => exact(2 * q.r + q.a, 2)
};
export const rateSaves: SkillGen = {
  make: (rng) => attempt(() => { const c = rng.int(0, RATES.length - 1), k = RATES[c]!; return { c, r: rng.pick(k.rs), a: rng.pick(k.as), t: rng.int(1, 5) }; }, (z) => {
    const k = RATES[z.c]!, N = exact(z.r * (z.r + z.a) * z.t, z.a), r2 = z.r + z.a;
    if (N === null || N % z.r !== 0 || N % r2 !== 0 || N > (z.c === 2 ? 90 : z.c === 4 ? 600 : 1800) || N / z.r > (z.c === 2 ? 9 : 60)) return null;
    const q = { ...z, N }, P = z.r * r2;
    return numDraft({
      variant: "rateSaves", level: 5, steps: 4, closer: "what", modeling: true, key: z.r, params: q, errs: rateErr,
      specs: near(z.r, rateErr, q, [
        { why: "faster", tag: "extraneous_root_unchecked", trace: `Dropped the sign of the negative solution, $-${r2}$. That number is the faster rate, not the one asked for.`, recipe: "extraneous" },
        { why: "time", tag: "wrong_target_quantity", trace: `Found the number of ${k.t}s it takes now, not the rate.`, recipe: "stop-early" },
        { why: "newTime", tag: "wrong_target_quantity", trace: `Found the number of ${k.t}s it takes at the faster rate.`, recipe: "wrong-side" },
        { why: "perT", tag: "fixed_vs_rate_swapped", trace: `Divided by the ${z.t} ${z.t === 1 ? k.t : `${k.t}s`} saved, as if that were the whole time.`, recipe: "read-input" },
        { why: "slower", tag: "answered_intermediate_value", trace: `Subtracted ${z.a} from the rate one extra time.`, recipe: "sign-slip" },
        { why: "middle", tag: "answered_intermediate_value", trace: "Gave the rate halfway between the two rates.", recipe: "rule-almost-right" }
      ]),
      stem: k.stem(q),
      solution: [
        { latex: `\\frac{${N}}{r} - \\frac{${N}}{r + ${z.a}} = ${z.t}`, annotation: `Let $r$ be the rate asked for. Time is amount divided by rate, and the two times differ by ${z.t}.` },
        { latex: `${N}(r + ${z.a}) - ${N}r = ${z.t === 1 ? "" : z.t}r(r + ${z.a})`, annotation: "Multiply every term by both denominators." },
        { latex: `r^2 + ${z.a}r - ${P} = 0`, annotation: "Simplify and move everything to one side." },
        { latex: `(r - ${z.r})(r + ${r2}) = 0`, annotation: `Factor. A rate cannot be negative, so the solution $-${r2}$ is rejected and $r = ${z.r}$.` }
      ],
      hints: [`Write the time at each rate as a fraction with ${N} on top.`, `Call the rate $r$. The two times are $\\frac{${N}}{r}$ and $\\frac{${N}}{r + ${z.a}}$, and they differ by ${z.t}. Write that as an equation.`]
    });
  }, { c: 1, r: 30, a: 10, t: 5 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: compare the two times exactly at the chosen rate.
    return R(q.N, key).sub(R(q.N, key + q.a)).eq(R(q.t)) && tracesMatch(p, rateErr);
  }
};

/* ---------- U5.S5 · whole units and a fee (level 5) ---------- */

const up = (n: number, d: number): number => Math.ceil(n / d);
const costErr = {
  down: (q: any) => (q.kind === "carpet" ? Math.floor((q.L * q.W) / 9) * q.c + q.f : pos(Math.floor((q.L * q.W - q.l * q.w) / q.cov)) && Math.floor((q.L * q.W - q.l * q.w) / q.cov) * q.c),
  downNoFee: (q: any) => (q.kind === "carpet" ? Math.floor((q.L * q.W) / 9) * q.c : null),
  three: (q: any) => (q.kind === "carpet" ? up(q.L * q.W, 3) * q.c + q.f : null),
  noFee: (q: any) => (q.kind === "carpet" ? up(q.L * q.W, 9) * q.c : null),
  noConvert: (q: any) => (q.kind === "carpet" ? q.L * q.W * q.c + q.f : null),
  sides: (q: any) => (q.kind === "carpet" ? up(q.L, 3) * up(q.W, 3) * q.c + q.f : null),
  part: (q: any) => (q.kind === "carpet" ? ((v) => (v === null ? null : v + q.f))(exact(q.L * q.W * q.c, 9)) : exact((q.L * q.W - q.l * q.w) * q.c, q.cov)),
  whole: (q: any) => (q.kind === "carpet" ? null : up(q.L * q.W, q.cov) * q.c),
  plus: (q: any) => (q.kind === "carpet" ? null : up(q.L * q.W + q.l * q.w, q.cov) * q.c),
  cutOnly: (q: any) => (q.kind === "carpet" ? null : up(q.l * q.w, q.cov) * q.c),
  extra: (q: any) => (q.kind === "carpet" ? null : (up(q.L * q.W - q.l * q.w, q.cov) + 1) * q.c)
};
const CUTS = [
  { kind: "seed", Ls: [40, 50, 60, 70, 80, 90], Ws: [30, 40, 50, 60], ls: [30, 35, 40, 45], ws: [20, 24, 25, 30], cov: [400, 500, 600], cs: [12, 15, 18, 20, 25], pack: "bag", cut: "building", all: "lawn",
    stem: (q: any) => `A rectangular lot is ${q.L} feet long and ${q.W} feet wide. A rectangular building that is ${q.l} feet long and ${q.w} feet wide stands on the lot, and the rest of the lot will be planted with grass. Each bag of seed costs ${money(q.c)} and covers ${q.cov} square feet. What is the least possible cost, in dollars, of the seed?` },
  { kind: "paint", Ls: [20, 24, 30, 36, 40], Ws: [8, 9, 10, 12], ls: [10, 12, 14, 15, 16], ws: [4, 5, 6], cov: [50, 60, 80], cs: [9, 12, 14, 15, 16], pack: "can", cut: "window", all: "wall",
    stem: (q: any) => `A rectangular wall is ${q.L} feet long and ${q.W} feet high. The wall has one rectangular window that is ${q.l} feet long and ${q.w} feet high, and the rest of the wall will be painted. Each can of paint costs ${money(q.c)} and covers ${q.cov} square feet. What is the least possible cost, in dollars, of the paint?` }
] as const;
export const wholeUnits: SkillGen = {
  make: (rng) => { const c = rng.int(0, 3); return attempt(() => {
    if (c < 2) return { kind: "carpet", L: rng.int(10, 26), W: rng.int(8, 18), c: rng.int(6, 15), f: rng.pick([20, 25, 30, 40, 50, 60, 75]) } as any;
    const k = CUTS[c - 2]!;
    return { kind: k.kind, L: rng.pick(k.Ls), W: rng.pick(k.Ws), l: rng.pick(k.ls), w: rng.pick(k.ws), cov: rng.pick(k.cov), c: rng.pick(k.cs) };
  }, (q) => {
    if (q.W >= q.L) return null;
    if (q.kind === "carpet") {
      const A = q.L * q.W, n = up(A, 9), key = n * q.c + q.f;
      if (A % 9 === 0) return null;
      return numDraft({
        variant: "wholeUnits", level: 5, steps: 4, closer: "what", modeling: true, key, params: q, errs: costErr,
        specs: near(key, costErr, q, [
          { why: "down", tag: "integer_range_extreme_missed", trace: `Rounded down to ${n - 1} square yards, which does not cover the floor.`, recipe: "off-by-one" },
          { why: "three", tag: "unit_mismatch_in_setup", trace: "Divided the square feet by 3. A square yard is 3 feet by 3 feet, so it holds 9 square feet.", recipe: "not-powered" },
          { why: "noFee", tag: "answered_intermediate_value", trace: "Found the cost of the carpet and left out the installation.", recipe: "stop-early" },
          { why: "part", tag: "integer_range_extreme_missed", trace: "Paid for part of a square yard. Carpet is sold only in whole square yards.", recipe: "overgeneralize" },
          { why: "downNoFee", tag: "answered_intermediate_value", trace: "Rounded the square yards down and left out the installation.", recipe: "missing-term" },
          { why: "noConvert", tag: "unit_mismatch_in_setup", trace: "Charged the price per square yard for every square foot.", recipe: "scale-unit" },
          { why: "sides", tag: "unit_mismatch_in_setup", trace: "Rounded each side up to whole yards before multiplying, which buys more carpet than needed.", recipe: "rule-almost-right" }
        ]),
        stem: `A rectangular room is ${q.L} feet long and ${q.W} feet wide. Carpet is sold only in whole square yards, at ${money(q.c)} per square yard, and installation costs ${money(q.f)}. What is the least possible total cost, in dollars, to carpet the entire floor?`,
        solution: [
          { latex: `${q.L} \\cdot ${q.W} = ${A}`, annotation: "Find the area of the floor in square feet." },
          { latex: `${A} \\div 9 > ${n - 1}`, annotation: `One square yard is 9 square feet. The floor needs more than ${n - 1} square yards, so ${n} must be bought.` },
          { latex: `${n} \\cdot ${q.c} = ${n * q.c}`, annotation: "Find the cost of the carpet." },
          { latex: `${n * q.c} + ${q.f} = ${key}`, annotation: "Add the installation cost." }
        ],
        hints: ["How many square feet are in one square yard? Draw a square that is 3 feet on each side.", `The floor is $${q.L} \\times ${q.W}$ square feet. Divide that by 9. You cannot buy part of a square yard, so which way must you round?`],
        scaffold: {
          target: "the least possible total cost", units: "dollars",
          clues: [{ text: `${q.L} feet long and ${q.W} feet wide`, role: "floor size", math: `${q.L} \\cdot ${q.W}` }, { text: "only in whole square yards", role: "what you can buy", math: "\\text{round up}" }, { text: `${money(q.c)} per square yard`, role: "price", math: `\\cdot ${q.c}` }, { text: `installation costs ${money(q.f)}`, role: "paid once", math: `+ ${q.f}` }],
          variable: { good: "$n$ = number of square yards to buy", bad: "$n$ = number of square feet in the floor" },
          anchor: { prompt: "If a floor needed 3.2 square yards, how many would you buy?", answer: "4. Three would not cover the floor." },
          translation: [{ english: "square yards needed", math: `\\frac{${q.L} \\cdot ${q.W}}{9}` }, { english: "round up to a whole number", math: "n" }, { english: "carpet plus installation", math: `${q.c}n + ${q.f}` }],
          model: { canonical: `${q.c}*n+${q.f}`, latex: `C = ${q.c}n + ${q.f}` },
          unitTrap: "The sides are in feet, but the price is for one square yard. One square yard is 9 square feet.",
          sanity: { q: "Would one square yard less still cover the floor?", a: "It should not. If it would, you bought too much." }
        }
      });
    }
    const k = CUTS.find((x) => x.kind === q.kind)!, all = q.L * q.W, cut = q.l * q.w, A = all - cut, n = up(A, q.cov), key = n * q.c, side = q.kind === "paint" ? "high" : "wide";
    if (A % q.cov === 0 || n < 3 || q.w > q.l || q.w >= q.W - 2 || up(all, q.cov) < n + 2) return null;
    return numDraft({
      variant: "wholeUnits", level: 5, steps: 4, closer: "what", modeling: true, key, params: q, errs: costErr,
      specs: near(key, costErr, q, [
        { why: "down", tag: "integer_range_extreme_missed", trace: `Rounded down to ${n - 1} ${k.pack}s, which is not enough.`, recipe: "off-by-one" },
        { why: "part", tag: "integer_range_extreme_missed", trace: `Paid for part of a ${k.pack}. Only whole ${k.pack}s can be bought.`, recipe: "overgeneralize" },
        { why: "whole", tag: "composite_area_double_count", trace: `Forgot to subtract the ${k.cut}.`, recipe: "missing-term" },
        { why: "plus", tag: "composite_area_double_count", trace: `Added the area of the ${k.cut} instead of subtracting it.`, recipe: "wrong-operation" },
        { why: "extra", tag: "integer_range_extreme_missed", trace: `Bought one more ${k.pack} than needed after already rounding up.`, recipe: "rule-almost-right" }
      ]),
      stem: k.stem(q),
      solution: [
        { latex: `${q.L} \\cdot ${q.W} - ${q.l} \\cdot ${q.w} = ${A}`, annotation: `Subtract the area of the ${k.cut} from the whole area.` },
        { latex: `${A} \\div ${q.cov} > ${n - 1}`, annotation: `More than ${n - 1} ${k.pack}s are needed, so ${n} must be bought.` },
        { latex: `${n} \\cdot ${q.c} = ${key}`, annotation: `Multiply by the price of one ${k.pack}.` }
      ],
      hints: [`What area does the ${k.pack === "bag" ? "seed" : "paint"} have to cover? It is not the whole rectangle.`, `Subtract $${q.l} \\times ${q.w}$ from $${q.L} \\times ${q.W}$, and then divide by ${q.cov}. You cannot buy part of a ${k.pack}, so which way must you round?`],
      scaffold: {
        target: `the least possible cost of the ${k.kind}`, units: "dollars",
        clues: [{ text: `${q.L} feet long and ${q.W} feet ${side}`, role: "whole area", math: `${q.L} \\cdot ${q.W}` }, { text: `${q.l} feet long and ${q.w} feet ${side}`, role: `the ${k.cut}, which is not covered`, math: `- ${q.l} \\cdot ${q.w}` }, { text: `covers ${q.cov} square feet`, role: `one ${k.pack}`, math: `\\div ${q.cov}` }, { text: `costs ${money(q.c)}`, role: `price of one ${k.pack}`, math: `\\cdot ${q.c}` }],
        variable: { good: `$n$ = number of ${k.pack}s to buy`, bad: "$n$ = number of square feet to cover" },
        anchor: { prompt: `If you needed 1.5 ${k.pack}s, how many would you buy?`, answer: "2. You can't buy part of one." },
        translation: [{ english: "area to cover", math: `${q.L} \\cdot ${q.W} - ${q.l} \\cdot ${q.w}` }, { english: `${k.pack}s needed, rounded up`, math: `n \\ge \\frac{\\text{area}}{${q.cov}}` }, { english: "times the price", math: `${q.c}n` }],
        model: { canonical: `${q.c}*n`, latex: `C = ${q.c}n` },
        sanity: { q: `Would one ${k.pack} less still be enough?`, a: "It should not. If it would, you bought too much." }
      }
    });
  }, { kind: "carpet", L: 20, W: 12, c: 9, f: 50 }); },
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: buy one unit at a time until everything is covered.
    let need = q.L * q.W - (q.kind === "carpet" ? 0 : q.l * q.w), cost = q.kind === "carpet" ? q.f : 0;
    for (let i = 0; i < 1000 && need > 0; i++) { need -= q.kind === "carpet" ? 9 : q.cov; cost += q.c; }
    return key === cost && tracesMatch(p, costErr);
  }
};

/* ---------- U5.S5 · fence with dividers, from the area (level 5) ---------- */

const PENS = [
  ["field", "feet", "fence", "fencing", "pens for animals"], ["garden", "feet", "fence", "fencing", "plots"], ["parking lot", "yards", "wall", "wall", "sections"], ["yard", "feet", "fence", "fencing", "dog runs"]
] as const;
const pensErr = {
  noDiv: (q: any) => 2 * (q.k + 1) * q.w,
  parallel: (q: any) => (2 * (q.k + 1) + q.p * q.k) * q.w,
  half: (q: any) => (q.k + 1 + q.p) * q.w,
  extra: (q: any) => (2 * (q.k + 1) + q.p + 1) * q.w,
  shared: (q: any) => (2 * (q.k + 1) + 2 * q.p) * q.w,
  onlyDiv: (q: any) => (2 * q.k + q.p) * q.w
};
const COUNT = ["", "One", "Two", "Three"], EQUAL = ["", "", "two", "three", "four"];
export const pens: SkillGen = {
  make: (rng) => attempt(() => ({ c: rng.int(0, PENS.length - 1), k: rng.int(2, 4), w: rng.pick([12, 15, 20, 25, 30, 40, 50, 60]), p: rng.int(1, 3) }), (q) => {
    const [thing, unit, fence, stuff, parts] = PENS[q.c]!, A = q.k * q.w * q.w, len = q.k * q.w;
    if (q.w < 12 || len > 240 || A > 12000) return null;
    const key = 2 * len + (2 + q.p) * q.w, one = q.p === 1;
    return numDraft({
      variant: "pens", level: 5, steps: 4, closer: "howmany", modeling: true, key, params: q, errs: pensErr,
      specs: near(key, pensErr, q, [
        { why: "noDiv", tag: "answered_intermediate_value", trace: `Found the ${fence} around the outside and left out the inside ${one ? fence : `${fence}s`}.`, recipe: "stop-early" },
        { why: "parallel", tag: "answered_intermediate_value", trace: `Made the inside ${one ? fence : `${fence}s`} as long as the length, not the width.`, recipe: "wrong-side" },
        { why: "half", tag: "answered_intermediate_value", trace: `Counted each outside side once. A rectangle has two lengths and two widths.`, recipe: "missing-term" },
        { why: "extra", tag: "sequence_term_slip", trace: `Counted ${q.p + 1} inside ${fence}s, one for each part. It takes only ${q.p} to make ${q.p + 1} parts.`, recipe: "off-by-one" },
        { why: "shared", tag: "composite_area_double_count", trace: `Counted each inside ${fence} twice, once for the part on each side of it.`, recipe: "wrong-operation" },
        { why: "onlyDiv", tag: "composite_area_double_count", trace: `Left out the two outside ${fence}s along the width.`, recipe: "read-input" }
      ]),
      stem: `The length of a rectangular ${thing} is ${times(q.k)} its width, and the area of the ${thing} is ${A} square ${unit}. A ${fence} will be built around the ${thing}. ${COUNT[q.p]} more ${one ? fence : `${fence}s`} parallel to the width will divide the ${thing} into ${EQUAL[q.p + 1]} equal ${parts}. How many ${unit} of ${stuff} are needed in all?`,
      solution: [
        { latex: `${q.k}w \\cdot w = ${A} \\quad\\Rightarrow\\quad w^2 = ${q.w * q.w}`, annotation: `Let $w$ be the width. The length is $${q.k}w$.` },
        { latex: `w = ${q.w}, \\quad ${q.k}(${q.w}) = ${len}`, annotation: `The width is ${q.w} and the length is ${len}.` },
        { latex: `2(${len}) + 2(${q.w}) = ${2 * len + 2 * q.w}`, annotation: `Find the ${fence} around the outside.` },
        { latex: `${2 * len + 2 * q.w} + ${one ? "" : `${q.p}(`}${q.w}${one ? "" : ")"} = ${key}`, annotation: `Add ${one ? `the inside ${fence}, which is` : `the ${q.p} inside ${fence}s, each`} as long as the width.` }
      ],
      hints: ["Draw the rectangle. Call the width $w$ and write the length and the area with $w$.", `The width times the length is $w \\cdot ${q.k}w = ${A}$. Find $w$. Then mark every ${fence} on your drawing. How many are as long as the width?`],
      scaffold: {
        target: `the total length of ${stuff}, outside and inside`, units: unit,
        clues: [{ text: `${times(q.k)} its width`, role: "length", math: `${q.k}w` }, { text: `area of the ${thing} is ${A} square ${unit}`, role: "area", math: `${q.k}w \\cdot w = ${A}` }, { text: `${COUNT[q.p]} more ${one ? fence : `${fence}s`} parallel to the width`, role: `inside ${fence}s`, math: one ? "+ w" : `+ ${q.p}w` }],
        variable: { good: `$w$ = width of the ${thing} in ${unit}`, bad: `$w$ = area of the ${thing}` },
        anchor: { prompt: `If the width were 10 ${unit}, how long would the length be?`, answer: `${q.k * 10} ${unit}` },
        translation: [{ english: "length times width is the area", math: `${q.k}w \\cdot w = ${A}` }, { english: "around the outside", math: `2(${q.k}w) + 2w` }, { english: "plus the inside", math: one ? "+ w" : `+ ${q.p}w` }],
        model: { canonical: `2*${q.k}*w+2*w+${q.p}*w`, latex: `2(${q.k}w) + 2w + ${one ? "" : q.p}w` },
        sanity: { q: `Multiply your length by your width. Do you get ${A} square ${unit}?`, a: "You should. If not, check your width first." }
      }
    });
  }, { c: 0, k: 3, w: 20, p: 1 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: find the width by search from the printed area, then add the pieces one at a time.
    const A = Number(/is (\d+) square/.exec(p.promptText)?.[1]);
    let w = 0;
    for (let i = 1; i <= 200; i++) if (i * i * q.k === A) w = i;
    let total = 0;
    for (let i = 0; i < 2; i++) total += q.k * w;
    for (let i = 0; i <= q.p + 1; i++) total += w;
    return w > 0 && key === total && tracesMatch(p, pensErr);
  }
};

/* ---------- U4.S4 · two amounts growing at different paces (level 5) ---------- */

const PACE = [
  { unit: "hour", noun: "bacteria", stem: (q: any, a: number, b: number, v: string) => `Culture A starts with ${a} bacteria, and its number of bacteria ${v} every ${q.p1} hours. Culture B starts with ${b} bacteria, and its number of bacteria ${v} every ${q.p2} hours. After how many hours will the two cultures have the same number of bacteria?` },
  { unit: "day", noun: "views", stem: (q: any, a: number, b: number, v: string) => `One video has ${a} views today, and its number of views ${v} every ${q.p1} days. A second video has ${b} views today, and its number of views ${v} every ${q.p2} days. In how many days will the two videos have the same number of views?` },
  { unit: "year", noun: "fish", stem: (q: any, a: number, b: number, v: string) => `There are ${a} fish in North Lake, and the number of fish ${v} every ${q.p1} years. There are ${b} fish in South Lake, and the number of fish ${v} every ${q.p2} years. In how many years will the two lakes have the same number of fish?` }
] as const;
const paceErr = {
  reach: (q: any) => q.j * q.p1,
  slow: (q: any) => q.j * q.p2,
  both: (q: any) => q.j * (q.p1 + q.p2),
  countA: (q: any) => (q.j * q.p2) / (q.p2 - q.p1),
  ratio: (q: any) => exact(q.b ** q.j * q.p1 * q.p2, q.p2 - q.p1),
  over: (q: any) => (q.j * q.p1 * q.p2) / (q.p2 - q.p1) + q.p2,
  product: (q: any) => q.p1 * q.p2
};
export const twoPaces: SkillGen = {
  make: (rng) => attempt(() => { const [p1, p2] = rng.pick([[2, 3], [2, 4], [3, 4], [3, 6], [4, 6], [2, 6], [4, 8], [5, 10], [3, 9]] as const); return { c: rng.int(0, 2), p1, p2, b: rng.int(2, 3), j: rng.int(1, 3), P: rng.pick([20, 30, 40, 50, 60, 100, 150, 200]) }; }, (q) => {
    const t = exact(q.j * q.p1 * q.p2, q.p2 - q.p1), B = q.P * q.b ** q.j;
    if (t === null || t % q.p1 !== 0 || t % q.p2 !== 0 || t / q.p1 > 8 || t > 40 || q.P * q.b ** (t / q.p1) > 20000) return null;
    const c = PACE[q.c]!, v = q.b === 2 ? "doubles" : "triples", nA = t / q.p1, nB = t / q.p2;
    return numDraft({
      variant: "twoPaces", level: 5, steps: 4, closer: "howmany", modeling: true, key: t, params: q, errs: paceErr,
      specs: near(t, paceErr, q, ([
        { why: "reach", tag: "answered_intermediate_value", trace: `Found when the first amount reaches ${B}, but the second amount has grown by then.`, recipe: "stop-early" },
        { why: "slow", tag: "exponent_period_mult_vs_div", trace: `Used only the slower pace of ${q.p2} ${c.unit}s.`, recipe: "wrong-side" },
        { why: "both", tag: "exponent_period_mult_vs_div", trace: `Added the two paces of ${q.p1} and ${q.p2} ${c.unit}s.`, recipe: "wrong-operation" },
        { why: "countA", tag: "wrong_target_quantity", trace: `Found how many times the first amount ${v}, not the number of ${c.unit}s.`, recipe: "read-input" },
        { why: "ratio", tag: "exponent_period_mult_vs_div", trace: `Used ${q.b ** q.j}, how many times as large the second amount starts, in place of the exponent ${q.j}.`, recipe: "wrong-base" },
        { why: "over", tag: "sequence_term_slip", trace: `Went one step of ${q.p2} ${c.unit}s too far.`, recipe: "off-by-one" },
        { why: "product", tag: "exponent_period_mult_vs_div", trace: `Multiplied ${q.p1} and ${q.p2} and ignored the starting amounts.`, recipe: "overgeneralize" }
      ] as WrongSpec[]).filter((s) => (s.why !== "ratio" || q.b ** q.j <= 9) && (s.why !== "slow" || paceErr.slow(q) !== t))),
      stem: c.stem(q, q.P, B, v),
      solution: [
        { latex: `${q.P} \\cdot ${q.b}^{t/${q.p1}} = ${B} \\cdot ${q.b}^{t/${q.p2}}`, annotation: `Write both amounts after $t$ ${c.unit}s. The exponent counts how many times each one ${v}.` },
        { latex: `${B} = ${q.P} \\cdot ${q.b}^${q.j}`, annotation: `Write the larger start with the smaller one, so everything has base ${q.b}.` },
        { latex: `\\frac{t}{${q.p1}} = ${q.j} + \\frac{t}{${q.p2}}`, annotation: "The bases match, so the exponents must be equal." },
        { latex: `\\frac{t}{${q.p1}} - \\frac{t}{${q.p2}} = ${q.j} \\quad\\Rightarrow\\quad t = ${t}`, annotation: `Solve for $t$. Check: the first amount ${v} ${nA} times and the second ${nB === 1 ? "once" : `${nB} times`}, and both reach ${q.P * q.b ** nA}.` }
      ],
      hints: [`How many times would ${q.P} have to ${q.b === 2 ? "double" : "triple"} to reach ${B}?`, `After $t$ ${c.unit}s, the first amount is $${q.P} \\cdot ${q.b}^{t/${q.p1}}$. Write the second amount the same way, starting from ${B}, and set them equal.`],
      scaffold: {
        target: `the number of ${c.unit}s until the two amounts match, not the amount`, units: `${c.unit}s`,
        clues: [{ text: `${q.P} ${c.noun}`, role: "first start", math: String(q.P) }, { text: `${v} every ${q.p1} ${c.unit}s`, role: "first pace", math: `\\cdot ${q.b}^{t/${q.p1}}` }, { text: `${B} ${c.noun}`, role: "second start", math: String(B) }, { text: `${v} every ${q.p2} ${c.unit}s`, role: "second pace", math: `\\cdot ${q.b}^{t/${q.p2}}` }],
        variable: { good: `$t$ = number of ${c.unit}s`, bad: `$t$ = number of ${c.noun}` },
        anchor: { prompt: `Try $t = ${q.p1}$. Do the two amounts match?`, answer: `No. The first is ${q.P * q.b}, and the second is more than ${B}.` },
        translation: [{ english: `first amount after $t$ ${c.unit}s`, math: `${q.P} \\cdot ${q.b}^{t/${q.p1}}` }, { english: `second amount after $t$ ${c.unit}s`, math: `${B} \\cdot ${q.b}^{t/${q.p2}}` }],
        model: { canonical: `${q.P}*${q.b}^(t/${q.p1})=${B}*${q.b}^(t/${q.p2})`, latex: `${q.P} \\cdot ${q.b}^{t/${q.p1}} = ${B} \\cdot ${q.b}^{t/${q.p2}}` },
        sanity: { q: "Put your time into both amounts. Do you get the same number?", a: "You should. If not, check your steps." }
      }
    });
  }, { c: 0, p1: 3, p2: 6, b: 3, j: 1, P: 50 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: grow each amount one step at a time and find the first shared time and amount.
    const a = new Map<number, number>();
    for (let n = 0, v = q.P; n <= 60; n++, v *= q.b) a.set(n * q.p1, v);
    for (let n = 0, v = q.P * q.b ** q.j; n <= 40; n++, v *= q.b) if (a.get(n * q.p2) === v) return key === n * q.p2 && tracesMatch(p, paceErr);
    return false;
  }
};

/* ---------- U1.S2 · leftovers with a hidden pattern (level 7) ---------- */

const LEFT = [
  { box: (lo: number, hi: number) => `A band room has more than ${lo} but fewer than ${hi} chairs.`, one: (m: number, r: number, first: boolean) => `${first ? "When the chairs are put " : ""}in rows of ${m}, ${r} are left over`, ask: (m: number) => `How many chairs are left over when they are put in rows of ${m}?`, noun: "chairs" },
  { box: (lo: number, hi: number) => `A jar holds more than ${lo} but fewer than ${hi} beads.`, one: (m: number, r: number, first: boolean) => `${first ? "When the beads are put " : ""}in groups of ${m}, ${r} are left over`, ask: (m: number) => `How many beads are left over when they are put in groups of ${m}?`, noun: "beads" },
  { box: (lo: number, hi: number) => `A bakery has more than ${lo} but fewer than ${hi} rolls.`, one: (m: number, r: number, first: boolean) => `${first ? "When the rolls are packed " : ""}in bags of ${m}, ${r} are left over`, ask: (m: number) => `How many rolls are left over when they are packed in bags of ${m}?`, noun: "rolls" },
  { box: (lo: number, hi: number) => `A collector owns more than ${lo} but fewer than ${hi} stamps.`, one: (m: number, r: number, first: boolean) => `${first ? "When the stamps are placed " : ""}on pages of ${m}, ${r} are left over`, ask: (m: number) => `How many stamps are left over when they are placed on pages of ${m}?`, noun: "stamps" }
] as const;
const leftErr = {
  full: (q: any) => (q.k * q.M) % q.m,
  plus: (q: any) => (q.k * q.M + q.s) % q.m,
  pattern: (q: any) => q.m - q.s,
  missing: (q: any) => q.m - ((q.k * q.M - q.s) % q.m),
  other: (q: any) => (q.k > 1 ? ((q.k - 1) * q.M - q.s) % q.m : ((q.k + 1) * q.M - q.s) % q.m),
  short: (q: any) => q.s
};
export const leftovers: SkillGen = {
  make: (rng) => attempt(() => ({ c: rng.int(0, LEFT.length - 1), g: rng.pick([[4, 5, 6], [6, 8, 9], [4, 6, 9], [5, 6, 8], [8, 9, 12], [5, 8, 10], [6, 10, 15], [4, 6, 10], [6, 9, 12], [5, 6, 9]] as const), s: rng.int(1, 3), k: rng.int(1, 5), m: rng.pick([7, 11, 13]) }), (z) => {
    const M = z.g.reduce((a: number, b: number) => lcm(a, b), 1), n = z.k * M - z.s, lo = Math.floor(n / 50) * 50, hi = lo + 50;
    if (z.s >= z.g[0] - 1 || n < 100 || n > 400 || n === lo || n - M > lo || n + M < hi) return null;
    const c = LEFT[z.c]!, q = { ...z, M }, key = n % z.m, r = (d: number): number => d - z.s;
    if (key < 2) return null;
    return numDraft({
      variant: "leftovers", level: 7, steps: 4, closer: "howmany", key, params: q, errs: leftErr,
      specs: near(key, leftErr, q, ([
        { why: "full", tag: "answered_intermediate_value", trace: `Used ${z.k * M}, a multiple of all three group sizes, and forgot to take away the ${z.s} that ${z.s === 1 ? "is" : "are"} missing.`, recipe: "stop-early" },
        { why: "plus", tag: "less_than_order_reversed", trace: `Added ${z.s} to the common multiple instead of subtracting.`, recipe: "sign-slip" },
        { why: "pattern", tag: "must_be_true_single_example", trace: `Assumed that a group of ${z.m} would also come up ${z.s} short.`, recipe: "overgeneralize" },
        { why: "missing", tag: "wrong_target_quantity", trace: `Found how many more ${c.noun} would complete the last group.`, recipe: "inverted" },
        { why: "other", tag: "integer_range_extreme_missed", trace: `Used ${z.k > 1 ? n - M : n + M}, which fits the leftovers but is outside the range given.`, recipe: "rule-almost-right" }
      ] as WrongSpec[]).filter((s) => (leftErr as any)[s.why](q) > 0)),
      stem: `${c.box(lo, hi)} ${c.one(z.g[0], r(z.g[0]), true)}; ${c.one(z.g[1], r(z.g[1]), false)}; and ${c.one(z.g[2], r(z.g[2]), false)}. ${c.ask(z.m)}`,
      solution: [
        { latex: `${z.g.map((d: number) => `${d} - ${r(d)} = ${z.s}`).join(", \\quad ")}`, annotation: `Each time, the last group is ${z.s} short. So ${z.s} more would make a multiple of all three sizes.` },
        { latex: `\\text{lcm}(${z.g.join(", ")}) = ${M}`, annotation: "Find the least common multiple of the three sizes." },
        { latex: `${z.k === 1 ? M : `${z.k}(${M})`} - ${z.s} = ${n}`, annotation: `This is the only number of this kind between ${lo} and ${hi}.` },
        { latex: `${n} = ${z.m}(${Math.floor(n / z.m)}) + ${key}`, annotation: `Divide by ${z.m}. The remainder is the number left over.` }
      ],
      hints: ["Compare each leftover with the size of its group. How many more would fill the last group each time?", `With groups of ${z.g[0]}, ${r(z.g[0])} are left over. How many more would fill the last group? Add that to the total, and you have a multiple of ${z.g[0]}, ${z.g[1]} and ${z.g[2]}.`]
    });
  }, { c: 1, g: [6, 8, 9], s: 2, k: 2, m: 11 } as any),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: read the range and the leftovers from the printed question and try every number.
    const t = p.promptText, [, lo, hi] = /more than (\d+) but fewer than (\d+)/.exec(t)!.map(Number);
    const hits: number[] = [];
    const rem = [...t.matchAll(/of (\d+), (\d+) are left/g)].map((m) => [Number(m[1]), Number(m[2])]);
    for (let n = lo! + 1; n < hi!; n++) if (rem.every(([d, r]) => n % d! === r)) hits.push(n);
    return rem.length === 3 && hits.length === 1 && hits[0]! % q.m === key && tracesMatch(p, leftErr);
  }
};

/* ---------- U2.S5 · two totals meet, one rising and one falling (level 7) ---------- */

const MEET = [
  { p: "week", what: "amount saved", stem: (q: any) => `Ana saves ${money(q.a)} the first week and ${money(q.d)} more each week than the week before. Ben saves ${money(q.b)} the first week and ${money(q.e)} less each week than the week before. After how many weeks will Ana and Ben have saved the same total amount?` },
  { p: "day", what: "number of pages read", stem: (q: any) => `Two friends start the same long book. Carla reads ${q.a} pages the first day and ${q.d} more pages each day than the day before. Omar reads ${q.b} pages the first day and ${q.e} fewer pages each day than the day before. After how many days will they have read the same total number of pages?` },
  { p: "day", what: "number of bricks laid", stem: (q: any) => `Two crews are laying bricks. The first crew lays ${q.a} bricks on day 1 and ${q.d} more bricks each day than the day before. The second crew lays ${q.b} bricks on day 1 and ${q.e} fewer bricks each day than the day before. After how many days will the crews have laid the same total number of bricks?` }
] as const;
const meetErr = {
  same: (q: any) => { const v = exact(q.b - q.a, q.d + q.e); return v === null ? null : v + 1; },
  gaps: (q: any) => (2 * (q.b - q.a)) / (q.d + q.e),
  half: (q: any) => exact(q.b - q.a, q.d + q.e),
  over: (q: any) => (2 * (q.b - q.a)) / (q.d + q.e) + 2,
  ignore: (q: any) => { const v = exact(2 * (q.b - q.a), q.d); return v === null ? null : v + 1; },
  ignoreUp: (q: any) => { const v = exact(2 * (q.b - q.a), q.e); return v === null ? null : v + 1; },
  minus: (q: any) => { const v = q.d === q.e ? null : exact(2 * (q.b - q.a), Math.abs(q.d - q.e)); return v === null ? null : v + 1; }
};
export const totalsMeet: SkillGen = {
  make: (rng) => attempt(() => { const c = rng.int(0, 2), u = c === 2 ? 10 : 1; return { c, a: rng.int(c === 2 ? 10 : 5, 30) * u, d: rng.int(2, 6) * u, e: rng.int(2, 6) * u, n: rng.int(5, 15) }; }, (z) => {
    const D = exact((z.n - 1) * (z.d + z.e), 2);
    if (D === null) return null;
    const q = { ...z, b: z.a + D } as any;
    delete q.n;
    const last = q.b - (z.n - 1) * z.e, lastA = z.a + (z.n - 1) * z.d;
    if (last <= 0 || q.b > (z.c === 2 ? 900 : 90)) return null;
    const c = MEET[z.c]!, S = (z.n * (z.a + lastA)) / 2;
    return numDraft({
      variant: "totalsMeet", level: 7, steps: 4, closer: "howmany", modeling: true, key: z.n, params: q, errs: meetErr,
      specs: near(z.n, meetErr, q, [
        { why: "same", tag: "wrong_target_quantity", trace: `Found the ${c.p} when the two ${c.p}ly amounts match, not when the totals match.`.replace("dayly", "daily"), recipe: "stop-early" },
        { why: "gaps", tag: "sequence_term_slip", trace: `Counted the changes between the first ${c.p} and the last, which is one fewer than the number of ${c.p}s.`, recipe: "off-by-one" },
        { why: "half", tag: "answered_intermediate_value", trace: `Divided the gap on the first ${c.p} by how fast it closes and stopped.`, recipe: "read-input" },
        { why: "over", tag: "sequence_term_slip", trace: `Counted one ${c.p} too many.`, recipe: "wrong-side" },
        { why: "ignore", tag: "answered_intermediate_value", trace: "Used the increase and ignored the decrease.", recipe: "missing-term" },
        { why: "ignoreUp", tag: "answered_intermediate_value", trace: "Used the decrease and ignored the increase.", recipe: "wrong-base" },
        { why: "minus", tag: "distribute_negative_dropped", trace: "Subtracted the two changes. One amount rises and the other falls, so the gap closes by their sum.", recipe: "sign-slip" }
      ]),
      stem: c.stem(q),
      solution: [
        { latex: `\\text{total} = n \\cdot \\frac{\\text{first} + \\text{last}}{2}`, annotation: `Both totals cover the same number of ${c.p}s, $n$. So they are equal when first plus last is the same for both.` },
        { latex: `${z.a} + [${z.a} + ${z.d === 1 ? "" : z.d}(n - 1)] = ${q.b} + [${q.b} - ${z.e === 1 ? "" : z.e}(n - 1)]`, annotation: `Write first plus last for each. There are $n - 1$ changes in $n$ ${c.p}s.` },
        { latex: `${z.d + z.e}(n - 1) = ${2 * D}`, annotation: "Collect the terms with $n - 1$ on one side." },
        { latex: `n - 1 = ${2 * D} \\div ${z.d + z.e} = ${z.n - 1} \\quad\\Rightarrow\\quad n = ${z.n}`, annotation: `Divide, then add 1. Check: both totals are ${S}.` }
      ],
      hints: [`When the totals match, one person has done more at the end and the other did more at the start. Will the amounts for that last ${c.p} be equal?`.replace("one person has done more at the end and the other did more at the start", "one side is ahead at the end and the other was ahead at the start"), `One side starts at ${z.a} and goes up by ${z.d}. The other starts at ${q.b} and goes down by ${z.e}. The totals match when first plus last is the same for both.`]
    });
  }, { c: 0, a: 10, d: 4, e: 2, n: 11 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: add the amounts one period at a time until the totals first match.
    let A = 0, B = 0, x = q.a, y = q.b;
    for (let i = 1; i <= 60; i++) { A += x; B += y; x += q.d; y -= q.e; if (A === B) return key === i && tracesMatch(p, meetErr); }
    return false;
  }
};

/* ---------- U3.S6 · match a volume or an area to a polynomial (level 5) ---------- */

const boxErr = {
  once: (q: any) => (q.kind === "box" ? (q.L - 1) * (q.W - 1) : 1 + q.L + q.W),
  noLead: (q: any) => (q.kind === "box" ? q.L * q.W - 2 * (q.L + q.W) : 2 * (q.L + q.W)),
  noMiddle: (q: any) => (q.kind === "box" ? q.L * q.W + 4 : null),
  plus: (q: any) => (q.kind === "box" ? (q.L + 2) * (q.W + 2) : null),
  oneSide: (q: any) => (q.kind === "box" ? (q.L - 2) * (q.W - 1) : 2 + 2 * q.L + q.W),
  whole: (q: any) => (q.kind === "box" ? null : (q.L + 2) * (q.W + 2)),
  middleOnly: (q: any) => (q.kind === "box" ? null : 4 + q.L + q.W)
};
export const cutBox: SkillGen = {
  make: (rng) => attempt(() => ({ kind: rng.int(0, 2) ? "box" : "frame", c: rng.int(0, 1), L: rng.int(8, 24), W: rng.int(6, 18) }), (q) => {
    if (q.W >= q.L) return null;
    const { L, W } = q;
    if (q.kind === "box") {
      const key = (L - 2) * (W - 2), sheet = ["cardboard", "metal"][q.c]!, made = ["box with no top", "tray"][q.c]!;
      return numDraft({
        variant: "cutBox", level: 5, steps: 4, closer: "value", modeling: true, key, params: q, errs: boxErr,
        specs: near(key, boxErr, q, [
          { why: "once", tag: "binomial_coefficient_slip", trace: "Took $x$ off each side once. A square is cut from both ends, so each side loses $2x$.", recipe: "rule-almost-right" },
          { why: "noLead", tag: "binomial_coefficient_slip", trace: "Left out $a$, the coefficient of $x^3$.", recipe: "stop-early" },
          { why: "noMiddle", tag: "freshman_square", trace: "Multiplied only the first terms and the last terms, so the $x^2$ term is missing.", recipe: "missing-term" },
          { why: "plus", tag: "distribute_negative_dropped", trace: "Lost the negative sign on the $x^2$ term.", recipe: "sign-slip" },
          { why: "oneSide", tag: "binomial_coefficient_slip", trace: "Took $2x$ off the length but only $x$ off the width.", recipe: "wrong-side" }
        ]),
        stem: `A rectangular sheet of ${sheet} is ${L} inches long and ${W} inches wide. A square with sides $x$ inches long is cut from each corner, and the sides are folded up to make a ${made}. The volume of the ${made.replace(" with no top", "")}, in cubic inches, is $ax^3 + bx^2 + cx$, where $a$, $b$ and $c$ are constants. What is the value of $a + b + c$?`,
        solution: [
          { latex: `V = x(${L} - 2x)(${W} - 2x)`, annotation: "The height is $x$. The length and the width each lose $x$ at both ends." },
          { latex: `V = 4x^3 - ${2 * (L + W)}x^2 + ${L * W}x`, annotation: "Expand and match the coefficients." },
          { latex: `4 + (-${2 * (L + W)}) + ${L * W} = ${key}`, annotation: `Add the coefficients. Shortcut: put $x = 1$ into the first line to get $(${L - 2})(${W - 2})$.` }
        ],
        hints: ["Sketch the sheet with a square missing from each corner. How long is the bottom of the box after the cuts?", `The height is $x$, the length is $${L} - 2x$ and the width is $${W} - 2x$. Multiply and expand. Or ask what value of $x$ turns $ax^3 + bx^2 + cx$ into $a + b + c$.`]
      });
    }
    const key = 4 + 2 * (L + W), [thing, edge] = ([["photograph", "frame"], ["poster", "border"]] as const)[q.c]!;
    return numDraft({
      variant: "cutBox", level: 5, steps: 4, closer: "value", modeling: true, key, params: q, errs: boxErr,
      specs: near(key, boxErr, q, [
        { why: "once", tag: "binomial_coefficient_slip", trace: `Added $x$ to each side once. The ${edge} is on both sides, so each length grows by $2x$.`, recipe: "rule-almost-right" },
        { why: "noLead", tag: "binomial_coefficient_slip", trace: "Left out $a$, which comes from the four corners.", recipe: "stop-early" },
        { why: "oneSide", tag: "binomial_coefficient_slip", trace: "Added $2x$ to the length but only $x$ to the width.", recipe: "wrong-side" },
        { why: "whole", tag: "wrong_target_quantity", trace: `Used the area of the ${thing} and the ${edge} together.`, recipe: "wrong-base" },
        { why: "middleOnly", tag: "binomial_coefficient_slip", trace: `Counted the ${edge} along only one length and one width.`, recipe: "missing-term" }
      ]),
      stem: `A rectangular ${thing} is ${L} inches long and ${W} inches wide. ${edge === "frame" ? "A frame" : "A border"} that is $x$ inches wide surrounds the ${thing} on all four sides. For all positive values of $x$, the area of the ${edge} alone, in square inches, is $ax^2 + bx$, where $a$ and $b$ are constants. What is the value of $a + b$?`,
      solution: [
        { latex: `(${L} + 2x)(${W} + 2x) - ${L} \\cdot ${W}`, annotation: `Take the ${thing} away from the whole rectangle. The ${edge} adds $x$ at both ends of each side.` },
        { latex: `4x^2 + ${2 * (L + W)}x`, annotation: "Expand and simplify, then match the coefficients." },
        { latex: `4 + ${2 * (L + W)} = ${key}`, annotation: `Add $a$ and $b$.` }
      ],
      hints: [`How long and how wide is the whole rectangle, with the ${edge} included?`, `The whole rectangle is $${L} + 2x$ by $${W} + 2x$. Subtract the area of the ${thing}, $${L} \\times ${W}$, and expand.`]
    });
  }, { kind: "box", c: 0, L: 14, W: 10 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: the polynomial at x = 1 is the sum of its coefficients; build the solid or border from unit strips.
    if (q.kind === "box") { let v = 0; for (let i = 1; i < q.L - 1; i++) for (let j = 1; j < q.W - 1; j++) v++; return v === key && tracesMatch(p, boxErr); }
    let n = 0;
    for (let i = 0; i < q.L + 2; i++) for (let j = 0; j < q.W + 2; j++) if (i === 0 || j === 0 || i === q.L + 1 || j === q.W + 1) n++;
    return n === key && tracesMatch(p, boxErr);
  }
};

/* ---------- U3.S3 · a parabola from two equal heights and its highest or lowest point (level 6) ---------- */

/** Vertex (v, H); height h1 at v - g and at v + g; the question asks for the height at 0. `up` is a hanging curve. */
const bowErr = {
  drop: (q: any) => pos(exact((q.H - q.h1) * q.v * q.v * (q.up ? -1 : 1), q.g * q.g)),
  straight: (q: any) => pos(exact(q.H * q.g - (q.H - q.h1) * q.v, q.g)),
  aOne: (q: any) => pos(q.H + (q.up ? 1 : -1) * q.v * q.v),
  noSquareV: (q: any) => pos(exact(q.H * q.g * q.g - (q.H - q.h1) * q.v, q.g * q.g)),
  noSquareG: (q: any) => pos(exact(q.H * q.g - (q.H - q.h1) * q.v * q.v, q.g)),
  same: (q: any) => q.h1,
  mirror: (q: any) => pos(2 * q.h1 - q.H),
  addH1: (q: any) => pos(exact(q.h1 * q.g * q.g - (q.H - q.h1) * q.v * q.v, q.g * q.g)),
  far: (q: any) => pos(exact(q.H * q.g * q.g - (q.H - q.h1) * (q.v + q.g) ** 2, q.g * q.g)),
  fromPoint: (q: any) => pos(exact(q.h1 * q.g * q.g - (q.H - q.h1) * (q.v - q.g) ** 2, q.g * q.g))
};
const BOWS = [
  { up: false, top: "greatest", stem: (q: any) => `The path of the water from a fountain is a parabola. The water is ${q.h1} feet above the ground when it is ${q.v - q.g} feet and again when it is ${q.v + q.g} feet, measured horizontally, from the nozzle. The greatest height of the water is ${q.H} feet. What is the height, in feet, of the nozzle?` },
  { up: false, top: "greatest", stem: (q: any) => `A ball is thrown, and its path is a parabola. The ball is ${q.h1} feet above the ground when it is ${q.v - q.g} feet and again when it is ${q.v + q.g} feet, measured horizontally, from the thrower. The greatest height of the ball is ${q.H} feet. What is the height, in feet, from which the ball is thrown?` },
  { up: true, top: "least", stem: (q: any) => `A cable between two towers hangs in the shape of a parabola. The cable is ${q.h1} feet above the road at the points that are ${q.v - q.g} feet and ${q.v + q.g} feet, measured horizontally, from the left tower. The least height of the cable is ${q.H} feet. What is the height, in feet, of the cable at the left tower?` }
] as const;
export const twoHeights: SkillGen = {
  make: (rng) => attempt(() => {
    const c = rng.int(0, 2), up = BOWS[c]!.up, s = up ? 5 : 1;
    return { c, up, v: rng.int(3, 12) * s, g: rng.int(1, 10) * s, an: 1, ad: up ? rng.pick([25, 50, 5]) : rng.pick([1, 2, 4, 8]), H: up ? rng.int(4, 20) : rng.int(12, 50) };
  }, (z) => {
    const sg = z.up ? 1 : -1, d1 = exact(z.g * z.g, z.ad), d0 = exact(z.v * z.v, z.ad);
    if (z.g >= z.v || d1 === null || d0 === null) return null;
    const h1 = z.H + sg * d1, key = z.H + sg * d0;
    if (d0 > (z.up ? 2 : 3) * z.v || key < 2 || h1 <= 0 || key > 120 || (!z.up && key > 12) || z.v - z.g < 2) return null;
    const q = { c: z.c, up: z.up, v: z.v, g: z.g, H: z.H, h1 }, x1 = z.v - z.g, x2 = z.v + z.g, k = BOWS[z.c]!;
    const a = z.ad === 1 ? `${z.up ? "" : "-"}1` : `${z.up ? "" : "-"}\\frac{1}{${z.ad}}`, op = z.up ? "+" : "-";
    return numDraft({
      variant: "twoHeights", level: 6, steps: 4, closer: "what", modeling: true, key, params: q, errs: bowErr,
      specs: near(Math.max(key, z.up ? 0 : z.H / 4), bowErr, q, [
        { why: "drop", tag: "answered_intermediate_value", trace: `Found how far the height is from the ${k.top} height and stopped.`, recipe: "stop-early" },
        { why: "straight", tag: "rate_of_change_vs_value", trace: "Used a straight line from the vertex. A parabola does not change at a constant rate.", recipe: "overgeneralize" },
        { why: "aOne", tag: "axis_of_symmetry_not_midpoint", trace: "Found the vertex but took $a$ to be 1 or $-1$ without using the given height.", recipe: "missing-term" },
        { why: "noSquareV", tag: "answered_intermediate_value", trace: `Forgot to square ${z.v}, the distance from the start to the vertex.`, recipe: "not-powered" },
        { why: "noSquareG", tag: "answered_intermediate_value", trace: `Forgot to square ${z.g} when finding $a$.`, recipe: "rule-almost-right" },
        { why: "same", tag: "rate_of_change_vs_value", trace: "Gave the height at the two matching points, not the height at the start.", recipe: "read-input" },
        { why: "mirror", tag: "rate_of_change_vs_value", trace: "Took the same change in height a second time, as if the curve were a line.", recipe: "wrong-operation" },
        { why: "fromPoint", tag: "axis_of_symmetry_not_midpoint", trace: `Measured from the point ${x1} feet out instead of from the vertex.`, recipe: "wrong-base" },
        { why: "addH1", tag: "answered_intermediate_value", trace: `${z.up ? "Added to" : "Subtracted from"} ${h1}, the height at the given points, instead of the height at the vertex.`, recipe: "wrong-side" },
        { why: "far", tag: "axis_of_symmetry_not_midpoint", trace: `Used ${x2} feet, the farther point, as the distance to the vertex.`, recipe: "inverted" }
      ]),
      stem: k.stem(q),
      solution: [
        { latex: `\\frac{${x1} + ${x2}}{2} = ${z.v}`, annotation: `The heights match, so the vertex is halfway between, ${z.v} feet from the start. Its height is ${z.H}.` },
        { latex: `${h1} = a(${x1} - ${z.v})^2 + ${z.H}`, annotation: "Use vertex form with one of the given points." },
        { latex: `a = ${z.g === 1 ? `${h1} - ${z.H}` : `\\frac{${h1} - ${z.H}}{${z.g * z.g}}`} = ${a}`, annotation: "Solve for $a$." },
        { latex: `${z.ad === 1 ? "" : a.replace("-", "")}(0 - ${z.v})^2 = ${d0}`, annotation: `At the start, the height is ${d0} feet ${z.up ? "above" : "below"} the vertex.` },
        { latex: `${z.H} ${op} ${d0} = ${key}`, annotation: `${z.up ? "Add this to" : "Subtract this from"} the height of the vertex.` }
      ],
      hints: ["The two given points are at the same height. Where must the vertex be?", `Write $y = a(x - ${z.v})^2 + ${z.H}$ and use one given point to find $a$. What is $x$ at the start?`]
    });
  }, { c: 0, up: false, v: 6, g: 4, an: 1, ad: 2, H: 22 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: the parabola through (0, key) and the two matching points must have its vertex height at the midpoint.
    const x1 = q.v - q.g, x2 = q.v + q.g, x = R(x1 + x2, 2), at = (X: any, r: number): any => X.sub(R(r));
    const y = R(key).mul(at(x, x1)).mul(at(x, x2)).div(R(x1 * x2)).add(R(q.h1).mul(x).mul(at(x, x2)).div(R(x1 * (x1 - x2)))).add(R(q.h1).mul(x).mul(at(x, x1)).div(R(x2 * (x2 - x1))));
    return y.eq(R(q.H)) && tracesMatch(p, bowErr);
  }
};

/* ---------- U3.S4 · a graph that touches the axis once and crosses it once (level 6) ---------- */

const cubic = (r: number, s: number, x: number): number => (x - r) ** 2 * (x - s);
const touchErr = {
  lead: (q: any) => cubic(q.r, q.s, q.t),
  single: (q: any) => exact(q.c * (q.t - q.r) * (q.t - q.s), q.r * q.s),
  swapped: (q: any) => exact(q.c * cubic(q.s, q.r, q.t), cubic(q.s, q.r, 0)),
  signs: (q: any) => exact(q.c * cubic(-q.r, -q.s, q.t), cubic(-q.r, -q.s, 0)),
  negate: (q: any) => -q.a * cubic(q.r, q.s, q.t),
  useC: (q: any) => q.c * cubic(q.r, q.s, q.t)
};
export const touchCross: SkillGen = {
  make: (rng) => attempt(() => ({ r: rng.int(-4, 5), s: rng.int(-5, 5), a: rng.pick([-3, -2, 2, 3]), t: rng.int(-4, 6) }), (z) => {
    if (z.r === 0 || z.s === 0 || z.r === z.s || z.r === -z.s || z.t === 0 || z.t === z.r || z.t === z.s) return null;
    const c = z.a * cubic(z.r, z.s, 0), key = z.a * cubic(z.r, z.s, z.t), q = { ...z, c };
    if (Math.abs(c) > 100 || Math.abs(key) > 150 || key === c) return null;
    const f = (h: number): string => `x ${h < 0 ? "+" : "-"} ${Math.abs(h)}`, wrap = (n: number): string => (n < 0 ? `(${n})` : `${n}`);
    const at0 = cubic(z.r, z.s, 0);
    return numDraft({
      variant: "touchCross", level: 6, steps: 4, closer: "value", key, params: q, errs: touchErr,
      specs: near(key, touchErr, q, [
        { why: "lead", tag: "answered_intermediate_value", trace: "Left out the constant in front and never used the $y$-intercept.", recipe: "missing-term" },
        { why: "single", tag: "answered_intermediate_value", trace: `Used the factor $${f(z.r)}$ only once. A graph that touches the axis without crossing it needs a squared factor.`, recipe: "rule-almost-right" },
        { why: "swapped", tag: "answered_intermediate_value", trace: `Squared $${f(z.s)}$, the factor where the graph crosses, instead of $${f(z.r)}$.`, recipe: "wrong-side" },
        { why: "signs", tag: "factor_theorem_sign", trace: "Used the wrong sign in both factors.", recipe: "sign-slip" },
        { why: "negate", tag: "distribute_negative_dropped", trace: "Lost a negative sign when solving for the constant in front.", recipe: "inverted" }
      ], 5),
      stem: `The function $f$ is a polynomial function of degree 3. In the standard $(x, y)$ coordinate plane, the graph of $y = f(x)$ touches the $x$-axis at $(${z.r}, 0)$ without crossing it, crosses the $x$-axis at $(${z.s}, 0)$, and crosses the $y$-axis at $(0, ${c})$. What is the value of $f(${z.t})$?`,
      solution: [
        { latex: `f(x) = a(${f(z.r)})^2(${f(z.s)})`, annotation: "The graph touches without crossing where a factor is squared. The degree is 3, so there is one more factor." },
        { latex: `${c} = a(${-z.r})^2(${-z.s}) = ${at0}a`, annotation: `Use the $y$-intercept: put in $x = 0$.` },
        { latex: `a = ${z.a}`, annotation: `Divide by ${at0}.` },
        { latex: `${z.a}(${z.t - z.r})^2(${z.t - z.s}) = ${key}`, annotation: `Put $x = ${z.t}$ into $f(x) = ${z.a}(${f(z.r)})^2(${f(z.s)})$. The factors are ${z.t - z.r} and ${z.t - z.s}.` }
      ],
      hints: ["What does a factor look like when the graph touches the $x$-axis but does not cross it?", `Write $f(x) = a(${f(z.r)})^2(${f(z.s)})$. Then put in $x = 0$ and $f(0) = ${c}$ to find $a$.`]
    });
  }, { r: 2, s: -1, a: 2, t: 4 }),
  verify(p) {
    const { q, key } = readItem(p);
    // Independent: divided differences of the four known values (the double zero gives f and f' both 0 at r).
    const c = Number(/crosses the \$y\$-axis at \$\(0, (-?\d+)\)/.exec(p.promptText)?.[1]);
    return R(key).mul(R(q.r * q.r * -q.s)).eq(R(c).mul(R(q.t - q.r)).mul(R(q.t - q.r)).mul(R(q.t - q.s))) && tracesMatch(p, touchErr);
  }
};

export interface LongType { skill: string; level: number; variant: string; gen: SkillGen }
/** Types the course draws. */
export const LONG: readonly LongType[] = [
  { skill: "U1.S2", level: 7, variant: "leftovers", gen: leftovers },
  { skill: "U2.S5", level: 7, variant: "totalsMeet", gen: totalsMeet },
  { skill: "U3.S3", level: 6, variant: "twoHeights", gen: twoHeights },
  { skill: "U3.S4", level: 6, variant: "touchCross", gen: touchCross },
  { skill: "U3.S6", level: 5, variant: "cutBox", gen: cutBox },
  { skill: "U3.S5", level: 5, variant: "rootChange", gen: rootChange },
  { skill: "U3.S5", level: 5, variant: "rateSaves", gen: rateSaves },
  { skill: "U4.S4", level: 5, variant: "twoPaces", gen: twoPaces },
  { skill: "U5.S5", level: 5, variant: "wholeUnits", gen: wholeUnits },
  { skill: "U5.S5", level: 5, variant: "pens", gen: pens }
];
export const longTypesFor = (skillId: string): readonly LongType[] => LONG.filter((t) => t.skill === skillId);
export const isLong = (variant: string | null): boolean => LONG.some((t) => t.variant === variant);
/** One study, exam or print item in this many comes from a skill's long types. */
export const LONG_ONE_IN = 6;
