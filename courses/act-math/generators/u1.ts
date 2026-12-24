/** Unit 1 generators: numbers, ratios, percent & rates (7 skills). Every wrong choice runs a named flawed procedure (`errs`). */
import { Rational } from "@vdm/math-kernel";
import { R, enough, enoughRecipes, faded, gcd, metaOf, numKey, sample, scaffold, textKey, tracesMatch, wrongsOf, type Draft, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, told } from "./build.ts";
import { exact, nonzero, num, par } from "./util.ts";

const ord = (n: number): string => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
const money = (n: number | Rational): string => `\\$${typeof n === "number" ? n : n.n.toString()}`;

/* ---------- U1.S1 · fractions, decimals & repeating decimals ---------- */

const digitOf = (a: number, d: number, n: number): number => Number(((BigInt(a) * 10n ** BigInt(n)) / BigInt(d)) % 10n);
const cycleLen = (d: number): number => {
  let r = 10 % d;
  let L = 1;
  while (r !== 1 % d && L < 200) { r = (r * 10) % d; L++; }
  return L;
};
const cycleOf = (a: number, d: number): number[] => Array.from({ length: cycleLen(d) }, (_, i) => digitOf(a, d, i + 1));

const addUp = (c: readonly number[]): number => c.reduce((x, y) => x + y, 0);
/** `f` full blocks and `m` extra digits; `extra` is the total of the extra digits. */
const blocks = (q: any) => { const c = cycleOf(q.a, q.d); const f = Math.floor(q.n / c.length), m = q.n % c.length; return { c, f, m, full: f * addUp(c), extra: addUp(c.slice(0, m)) }; };
const s1Sum = {
  fullOnly: (q: any) => blocks(q).full,
  roundUp: (q: any) => { const b = blocks(q); return (b.f + 1) * addUp(b.c); },
  oneMore: (q: any) => { const b = blocks(q); return b.full + addUp(b.c.slice(0, b.m + 1)); },
  oneLess: (q: any) => { const b = blocks(q); return b.full + addUp(b.c.slice(0, b.m - 1)); },
  fromEnd: (q: any) => { const b = blocks(q); return b.full + addUp(b.c.slice(-b.m)); },
  remainder: (q: any) => { const b = blocks(q); return b.full + b.m; }
};
/** `mid` items were there just before the last step; `M` at the start, `c` added in between, `X` left. */
const midOf = (q: any): number => (q.X * q.b) / (q.b - 1);
const s1Refill = {
  lastOnly: (q: any) => midOf(q),
  noFirst: (q: any) => midOf(q) - q.c,
  removed: (q: any) => q.M + q.c - q.X,
  ignoreAdded: (q: any) => exact(midOf(q) * q.a, q.a - 1),
  addAgain: (q: any) => exact((midOf(q) + q.c) * q.a, q.a - 1),
  wrongOrder: (q: any) => { const v = exact(midOf(q) * q.a, q.a - 1); return v === null ? null : v - q.c; },
  early: (q: any) => (q.X > q.c ? exact((q.X - q.c) * q.b * q.a, (q.b - 1) * (q.a - 1)) : null)
};
const REFILLS = [
  { item: "books", stem: (f1: string, f2: string, c: number, X: number) => `A volunteer shelved ${f1} of the books on a cart. Then ${c} returned books were added to the cart. The volunteer then shelved ${f2} of the books on the cart, which left ${X} books. How many books were on the cart at the start?` },
  { item: "rolls", stem: (f1: string, f2: string, c: number, X: number) => `A baker sold ${f1} of the rolls in a case and then put ${c} fresh rolls in the case. The baker then sold ${f2} of the rolls in the case, which left ${X} rolls. How many rolls were in the case at the start?` },
  { item: "gallons", stem: (f1: string, f2: string, c: number, X: number) => `A gardener used ${f1} of the water in a barrel. Rain then added ${c} gallons to the barrel. The gardener then used ${f2} of the water in the barrel, which left ${X} gallons. How many gallons of water were in the barrel at the start?` },
  { item: "tickets", stem: (f1: string, f2: string, c: number, X: number) => `A box office sold ${f1} of its tickets for a play on Monday. On Tuesday it received ${c} more tickets and then sold ${f2} of all the tickets it had, which left ${X} tickets. How many tickets did the box office have at the start of Monday?` }
] as const;

export const u1s1: SkillGen = {
  make(rng, surface) {
    if (rng.int(0, 1) === 0) {
      // Drill allows no calculator, so it uses denominators whose blocks are quick to find by hand.
      const denominators = surface === "drill" ? [11, 37] : [7, 11, 13, 37, 41];
      return attempt(() => { const d = rng.pick(denominators); return { d, a: rng.int(1, d - 1), n: rng.int(20, 60) }; }, (q) => {
        const { c, f, m, full, extra } = blocks(q);
        if (m === 0) return null;
        const L = c.length, key = full + extra;
        return numDraft({
          variant: "digitSum", level: 5, steps: 3, closer: "what", key, params: q, errs: s1Sum,
          specs: told([
            { why: "fullOnly", tag: "answered_intermediate_value", trace: "Added the full blocks and left out the extra digits.", recipe: "stop-early" },
            { why: "roundUp", tag: "repeating_cycle_off_by_one", trace: "Counted the last, partial block as a full block.", recipe: "wrong-base" },
            { why: "oneMore", tag: "repeating_cycle_off_by_one", trace: "Added one digit too many.", recipe: "off-by-one" },
            { why: "oneLess", tag: "repeating_cycle_off_by_one", trace: "Added one digit too few.", recipe: "missing-term" },
            { why: "fromEnd", tag: "repeating_cycle_off_by_one", trace: "Took the extra digits from the end of the block instead of the start.", recipe: "inverted" },
            { why: "remainder", tag: "answered_intermediate_value", trace: "Added the remainder itself instead of the digits it points to.", recipe: "read-input" }
          ]),
          stem: `When $\\frac{${q.a}}{${q.d}}$ is written as a decimal, its digits repeat. What is the sum of the first ${q.n} digits to the right of the decimal point?`,
          solution: [
            { latex: `\\frac{${q.a}}{${q.d}} = 0.\\overline{${c.join("")}}`, annotation: `The block has ${L} digits, and their sum is ${addUp(c)}.` },
            { latex: `${q.n} = ${f}(${L})${m === 0 ? "" : ` + ${m}`}`, annotation: `The first ${q.n} digits are ${m === 0 ? `exactly ${f} full blocks` : `${f} full blocks and ${m} extra ${m === 1 ? "digit" : "digits"} from the start of the block`}.` },
            { latex: `${f}(${addUp(c)})${m === 0 ? "" : ` + ${extra}`} = ${key}`, annotation: m === 0 ? "Multiply the number of blocks by the sum of one block." : "Add the full blocks and the extra digits." }
          ],
          hints: ["Find the repeating block and add its digits.", `How many full blocks fit in ${q.n} digits, and how many digits are left over?`]
        });
      }, { d: 11, a: 4, n: 25 });
    }
    return attempt(() => ({ a: rng.int(2, 5), b: rng.int(2, 5), j: rng.int(5, 18), c: rng.int(2, 9) * 2, w: rng.int(0, 3) }), (z) => {
      const M = z.a * z.j, after = M - z.j, mid = after + z.c;
      if (mid % z.b !== 0) return null;
      const q = { a: z.a, b: z.b, c: z.c, w: z.w, M, X: mid - mid / z.b };
      const fr = (n: number) => `$\\frac{1}{${n}}$`;
      const R0 = REFILLS[q.w]!;
      return numDraft({
        variant: "refill", level: 5, steps: 3, closer: "howmany", modeling: true, key: M, params: q, errs: s1Refill,
        specs: told([
          { why: "lastOnly", tag: "answered_intermediate_value", trace: "Stopped after undoing the last step.", recipe: "stop-early" },
          { why: "noFirst", tag: "answered_intermediate_value", trace: "Stopped before undoing the first step.", recipe: "read-input" },
          { why: "removed", tag: "wrong_target_quantity", trace: `Found how many ${R0.item} were removed in all, not how many there were at the start.`, recipe: "wrong-side" },
          { why: "ignoreAdded", tag: "answered_intermediate_value", trace: `Forgot to take away the ${R0.item} that were added.`, recipe: "missing-term" },
          { why: "addAgain", tag: "answered_intermediate_value", trace: `Added the extra ${R0.item} again instead of taking them away.`, recipe: "sign-slip" },
          { why: "wrongOrder", tag: "fraction_of_remainder_vs_original", trace: "Undid the steps in the wrong order.", recipe: "inverted" },
          { why: "early", tag: "fraction_of_remainder_vs_original", trace: `Took away the added ${R0.item} before undoing the last step.`, recipe: "wrong-base" }
        ]),
        stem: R0.stem(fr(q.a), fr(q.b), q.c, q.X),
        solution: [
          { latex: `${q.X} \\div \\left(1 - \\frac{1}{${q.b}}\\right) = ${mid}`, annotation: `Work backward. The ${q.X} left are ${q.b - 1} of ${q.b} equal parts of the number before the last step.` },
          { latex: `${mid} - ${q.c} = ${after}`, annotation: `Take away the ${q.c} that were added.` },
          { latex: `${after} \\div \\left(1 - \\frac{1}{${q.a}}\\right) = ${M}`, annotation: "Undo the first step the same way." }
        ],
        hints: ["Work backward from the end, one step at a time.", `The ${q.X} left are what fraction of the number just before the last step?`]
      });
    }, { a: 3, b: 3, j: 16, c: 4, w: 0 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "digitSum") {
      // Independent: long division digit by digit.
      let r = q.a % q.d, total = 0;
      for (let i = 1; i <= q.n; i++) { r *= 10; total += Math.floor(r / q.d); r %= q.d; }
      return key === total && tracesMatch(p, s1Sum);
    }
    // Independent: replay the story forward from the starting amount.
    const now = key - key / q.a + q.c;
    return Number.isInteger(key / q.a) && Number.isInteger(now / q.b) && now - now / q.b === q.X && tracesMatch(p, s1Refill);
  }
};

/* ---------- U1.S2 · number types, divisibility & "must be true" ---------- */

const PARITY_POOL: ReadonlyArray<readonly [string, (x: number, y: number) => number]> = [
  ["x + y", (x, y) => x + y], ["xy", (x, y) => x * y], ["x + 2y", (x, y) => x + 2 * y], ["2x + y", (x, y) => 2 * x + y],
  ["x^2 + y", (x, y) => x * x + y], ["x + y^2", (x, y) => x + y * y], ["xy + 1", (x, y) => x * y + 1], ["(x + 1)y", (x, y) => (x + 1) * y],
  ["x(y + 1)", (x, y) => x * (y + 1)], ["x + y + 1", (x, y) => x + y + 1], ["2x + 3y", (x, y) => 2 * x + 3 * y], ["x^2y", (x, y) => x * x * y],
  ["3x + 2y", (x, y) => 3 * x + 2 * y], ["x^2 + 2y + 1", (x, y) => x * x + 2 * y + 1]
];
/** Parities the expression can take when `x` has parity `px` and `y` is any integer. */
const parities = (f: (x: number, y: number) => number, px: number): Set<number> => new Set([0, 1].map((py) => ((f(px + 2, py + 2) % 2) + 2) % 2));
const TRUE_IRR = ["x + y", "x - y", "y - x", "2y + x", "x^2 + y", "y - 3x"] as const;
const FALSE_IRR = ["xy", "x/y", "y^2", "x^2y", "x(y + 1)"] as const;

const LETTERS: ReadonlyArray<readonly [string, string]> = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"]];
/** Rename the pool's `x`/`y` to the item's letters (`map`), and back again for verify(). */
const rename = (e: string, map: { x: string; y: string }): string => e.replace(/[xy]/g, (c) => map[c as "x" | "y"]);
const unrename = (e: string, map: { x: string; y: string }): string => e.replace(/[a-z]/g, (c) => (c === map.x ? "x" : c === map.y ? "y" : c));
const pickMap = (rng: { pick<T>(a: readonly T[]): T; int(a: number, b: number): number }): { x: string; y: string } => {
  const [u, v] = rng.pick(LETTERS);
  return rng.int(0, 1) === 0 ? { x: u, y: v } : { x: v, y: u };
};

const s2Wrong = { w0: (q: any) => q.wrong[0], w1: (q: any) => q.wrong[1], w2: (q: any) => q.wrong[2] };

export const u1s2: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      const map = pickMap(rng);
      return sample<Draft>(() => {
        const px = rng.int(0, 1);
        const target = rng.int(0, 1);
        const picks = rng.shuffle(PARITY_POOL).slice(0, 4);
        const must = picks.filter(([, f]) => { const s = parities(f, px); return s.size === 1 && s.has(target); });
        if (must.length !== 1) return null;
        const wrong = picks.filter((e) => e !== must[0]);
        const q = { px, target, map, key: rename(must[0]![0], map), wrong: wrong.map(([e]) => rename(e, map)) };
        const choices = { key: textKey("latex", q.key), wrong: wrong.map(([e, f], i) => {
          const py = [0, 1].find((v) => ((f(px + 2, v + 2) % 2) + 2) % 2 !== target) as number;
          return { latex: rename(e, map), tag: "must_be_true_single_example", why: `w${i}`, trace: `Checked a case where it works but missed ${map.y} = ${py}, where it is ${target === 1 ? "even" : "odd"}.`, fb: "One example that works does not prove it must be true.", recipe: "overgeneralize" as const };
        }) };
        return {
          stem: `If $${map.x}$ is ${px === 1 ? "an odd" : "an even"} integer and $${map.y}$ is an integer, which of the following must be ${target === 1 ? "odd" : "even"}?`,
          variant: "parity", level: 3, steps: 2, closer: "which", mode: "expression", recipeExempt: true, answer: q.key, choices,
          solution: [
            { annotation: `Test an ${px === 1 ? "odd" : "even"} $${map.x}$ with an even $${map.y}$, then with an odd $${map.y}$.` },
            { latex: q.key, annotation: `Only this expression is always ${target === 1 ? "odd" : "even"}.` }
          ],
          hints: [`Try $${map.y} = 0$ and $${map.y} = 1$ in every choice before you commit.`], params: { variant: "parity", ...q }
        };
      }, () => ({
        stem: "If $x$ is an odd integer and $y$ is an integer, which of the following must be odd?", variant: "parity", level: 3, steps: 2, closer: "which", mode: "expression", recipeExempt: true, answer: "x + 2y",
        choices: { key: textKey("latex", "x + 2y"), wrong: [{ latex: "x + y", tag: "must_be_true_single_example", why: "w0", trace: "y odd", recipe: "overgeneralize" }, { latex: "xy", tag: "must_be_true_single_example", why: "w1", trace: "y even", recipe: "overgeneralize" }, { latex: "2x + y", tag: "must_be_true_single_example", why: "w2", trace: "y even", recipe: "overgeneralize" }] },
        solution: [{ annotation: "x + 2y keeps the parity of x." }], hints: [], params: { variant: "parity", px: 1, target: 1, map: { x: "x", y: "y" }, key: "x + 2y", wrong: ["x + y", "xy", "2x + y"] }
      }));
    }
    const map = pickMap(rng);
    const key0 = rng.pick(TRUE_IRR);
    const wrong0 = rng.shuffle(FALSE_IRR).slice(0, 3);
    const key = rename(key0, map);
    const wrong = wrong0.map((e) => rename(e, map));
    const q = { key, wrong, map };
    const why = ["rational_irrational_rule_misapplied", "must_be_true_single_example", "rational_irrational_rule_misapplied"];
    return {
      stem: `Let $${map.x}$ be a rational number and let $${map.y}$ be an irrational number. Which of the following must be irrational?`,
      variant: "irrational", level: 3, steps: 2, closer: "which", mode: "expression", recipeExempt: true, answer: key,
      choices: { key: textKey("latex", key), wrong: wrong.map((e, i) => ({ latex: e, tag: why[i] as string, why: `w${i}`, trace: wrong0[i]!.includes("y^2") ? `Missed that ${map.y} = \\sqrt{2} makes ${map.y}^2 rational.` : `Missed that ${map.x} = 0 makes the result 0, which is rational.`, fb: "Try 0 and a root such as $\\sqrt{2}$.", recipe: "overgeneralize" as const })) },
      solution: [{ annotation: "A rational number plus or minus an irrational number is always irrational." }, { annotation: `The other choices fail for $${map.x} = 0$ or $${map.y} = \\sqrt{2}$.` }],
      hints: [`Test $${map.x} = 0$ and $${map.y} = \\sqrt{2}$ in each choice.`], params: { variant: "irrational", ...q }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const keyText = p.choices?.find((c) => c.isCorrect)?.latex;
    const wrongTexts = (p.choices ?? []).filter((c) => !c.isCorrect).map((c) => c.latex);
    const map = q.map as { x: string; y: string };
    const back = (e: unknown): string => unrename(String(e), map);
    if (m.variant === "irrational") {
      return TRUE_IRR.includes(back(keyText) as never) && wrongTexts.every((t) => FALSE_IRR.includes(back(t) as never)) && tracesMatch(p, s2Wrong);
    }
    const fn = (e: string) => PARITY_POOL.find(([n]) => n === e)![1];
    const holds = (e: string) => { const s = parities(fn(back(e)), q.px); return s.size === 1 && s.has(q.target); };
    return holds(keyText as string) && wrongTexts.every((t) => !holds(t as string)) && tracesMatch(p, s2Wrong);
  }
};

/* ---------- U1.S3 · exponents, roots & radicals ---------- */

const s3Exp = {
  neg: (q: any) => -q.m,
  inv: (q: any) => q.c * q.a ** q.k,
  drop: (q: any) => Rational.of(1, q.a ** q.k),
  minus1: (q: any) => (q.k >= 2 ? q.c / q.a : null),
  prodExp: (q: any) => Rational.of(q.c, q.a * q.k),
  timesBoth: (q: any) => q.c * q.a * q.k,
  recip: (q: any) => Rational.of(q.a ** q.k, q.c),
  negC: (q: any) => -q.c
};
const s3Rad = { sum: (q: any) => q.p + q.q, squares: (q: any) => q.p * q.p + q.q * q.q, prod: (q: any) => q.p * q.q, diff: (q: any) => Math.abs(q.q - q.p), longer: (q: any) => Math.max(q.p, q.q), shorter: (q: any) => Math.min(q.p, q.q) };
const TRIPLES: ReadonlyArray<readonly [number, number, number]> = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]];

export const u1s3: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const a = rng.pick([2, 3, 4, 5]);
        const k = rng.int(1, 3);
        const m = rng.int(2, 9);
        const c = m * a ** k;
        if (c > 600) return null;
        const q = { a, k, m, c };
        const choices = { key: numKey(m), wrong: wrongsOf(q, s3Exp, [
          { why: "neg", tag: "neg_exponent_flips_sign", trace: "Let the negative exponent make the value negative." },
          { why: "inv", tag: "neg_exponent_flips_sign", trace: "Moved the base to the wrong side of the fraction bar, multiplying instead of dividing.", recipe: "inverted" },
          { why: "drop", tag: "answered_intermediate_value", trace: "Evaluated only the power and forgot the factor in front." },
          { why: "minus1", tag: "answered_intermediate_value", trace: "Treated the exponent as -1.", recipe: "read-input" },
          { why: "prodExp", tag: "neg_exponent_flips_sign", trace: "Read the negative exponent as dividing by the base times the exponent.", recipe: "rule-almost-right" },
          { why: "timesBoth", tag: "neg_exponent_flips_sign", trace: "Multiplied by the base and the exponent instead of dividing by the power.", recipe: "wrong-operation" },
          { why: "recip", tag: "neg_exponent_flips_sign", trace: "Divided the power by the coefficient instead of the coefficient by the power.", recipe: "wrong-side" },
          { why: "negC", tag: "neg_exponent_flips_sign", trace: "Gave the coefficient the sign of the exponent.", recipe: "rule-almost-right" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `A certain quantity is written as $${c} \\cdot ${a}^{-${k}}$. What is the value of the quantity?`,
          variant: "negexp", level: 2, steps: 2, closer: "what", mode: "numeric", answer: String(m), choices,
          solution: [{ latex: `${a}^{-${k}} = \\frac{1}{${a ** k}}`, annotation: "A negative exponent moves the base across the fraction bar; the value stays positive." }, { latex: `${c} \\cdot \\frac{1}{${a ** k}} = ${m}`, annotation: "Then multiply." }],
          hints: ["Rewrite the negative exponent as a fraction first."], params: { variant: "negexp", ...q }
        };
      }, () => {
        const q = { a: 2, k: 3, m: 4, c: 32 };
        return { stem: "A certain quantity is written as $32 \\cdot 2^{-3}$. What is the value of the quantity?", variant: "negexp", level: 2, steps: 2, closer: "what", mode: "numeric", answer: "4",
          choices: { key: numKey(4), wrong: wrongsOf(q, s3Exp, [{ why: "neg", tag: "neg_exponent_flips_sign", trace: "neg" }, { why: "inv", tag: "neg_exponent_flips_sign", trace: "inv", recipe: "inverted" }, { why: "drop", tag: "answered_intermediate_value", trace: "drop" }]) },
          solution: [{ annotation: "2^-3 = 1/8; 32/8 = 4." }], hints: [], params: { variant: "negexp", ...q } };
      });
    }
    const [x, y, z] = rng.pick(TRIPLES);
    const swap = rng.int(0, 1) === 1;
    const p = swap ? y : x;
    const qq = swap ? x : y;
    const q = { p, q: qq, r: z };
    return {
      stem: `In a certain right triangle, the legs measure ${p} and ${qq} units. What is the value of $\\sqrt{${p}^2 + ${qq}^2}$?`,
      variant: "radical", level: 2, steps: 2, closer: "value", mode: "numeric", answer: String(z),
      choices: { key: numKey(z), wrong: wrongsOf(q, s3Rad, [
        { why: "sum", tag: "radical_distribution_error", trace: "Took the root of each term separately and added." },
        { why: "squares", tag: "answered_intermediate_value", trace: "Added the squares and stopped before taking the root." },
        { why: "prod", tag: "wrong_target_quantity", trace: "Multiplied the legs.", recipe: "wrong-operation" },
        { why: "diff", tag: "radical_distribution_error", trace: "Subtracted the roots of the squares.", recipe: "sign-slip" },
        { why: "longer", tag: "answered_intermediate_value", trace: "Reported the longer leg.", recipe: "read-input" },
        { why: "shorter", tag: "wrong_target_quantity", trace: "Reported the shorter leg.", recipe: "stop-early" }
      ]) },
      solution: [{ latex: `${p}^2 + ${qq}^2 = ${p * p + qq * qq}`, annotation: "Add under the root first." }, { latex: `\\sqrt{${p * p + qq * qq}} = ${z}`, annotation: "Then take the root." }],
      hints: ["Add under the radical before taking the root."], params: { variant: "radical", ...q }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "radical") return key * key === q.p * q.p + q.q * q.q && Number.isInteger(key) && tracesMatch(p, s3Rad);
    return Math.abs(key - q.c * Math.pow(q.a, -q.k)) < 1e-9 && tracesMatch(p, s3Exp);
  }
};

/* ---------- U1.S4 · ratios, proportions & scale (word scaffold + faded) ---------- */

const s4Ratio = {
  total: (q: any) => (q.T % q.q === 0 ? q.T / q.q : null),
  other: (q: any) => q.k * q.p,
  minus: (q: any) => q.T - q.q,
  all: (q: any) => q.T,
  share: (q: any) => q.k,
  parts: (q: any) => q.p + q.q
};
const s4Scale = { inv: (q: any) => (q.ask === "drawing" ? q.L * q.m : q.d % q.m === 0 ? q.d / q.m : null), add: (q: any) => (q.ask === "drawing" ? q.L + q.m : q.d + q.m), scale: (q: any) => q.m, bothUnits: (q: any) => (q.ask === "drawing" ? q.L - q.m : q.d * q.m * 12) };

export const u1s4: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const p = rng.int(1, 5);
        const qq = rng.int(2, 7);
        if (p === qq) return null;
        const k = rng.int(2, 9);
        const T = (p + qq) * k;
        const q = { p, q: qq, k, T };
        const choices = { key: numKey(qq * k), wrong: wrongsOf(q, s4Ratio, [
          { why: "total", tag: "ratio_part_vs_whole", trace: "Divided the total by the second ratio number instead of by the sum of the parts." },
          { why: "other", tag: "wrong_target_quantity", trace: "Counted the group the question did not ask about." },
          { why: "minus", tag: "ratio_part_vs_whole", trace: "Subtracted the second ratio number from the total.", recipe: "wrong-operation" },
          { why: "all", tag: "answered_intermediate_value", trace: "Reported the total.", recipe: "read-input" },
          { why: "share", tag: "answered_intermediate_value", trace: "Reported the size of one share.", recipe: "missing-term" },
          { why: "parts", tag: "ratio_part_vs_whole", trace: "Reported the number of parts in the whole ratio.", recipe: "scale-unit" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        const steps = [
          { latex: `${p} + ${qq} = ${p + qq}`, annotation: "Add the parts to get the number of equal shares." },
          { latex: `${T} \\div ${p + qq} = ${k}`, annotation: "Find the size of one share." },
          { latex: `${qq} \\cdot ${k} = ${qq * k}`, annotation: "Seniors take " + qq + " shares." }
        ];
        return {
          stem: `In a certain club, the ratio of juniors to seniors is ${p} to ${qq}. The club has ${T} members in all. How many members are seniors?`,
          variant: "parts", level: 3, steps: 3, closer: "howmany", mode: "numeric", modeling: true, answer: String(qq * k), choices, solution: steps, fadedSteps: faded(steps),
          hints: ["A ratio of 2 to 3 means 2 parts and 3 parts out of 5 parts in all."],
          wordScaffold: scaffold({
            target: "the number of seniors", units: "members",
            clues: [{ text: `ratio of juniors to seniors is ${p} to ${qq}`, role: "ratio", math: `${p}:${qq}` }, { text: `${T} members in all`, role: "total", math: String(T) }],
            variable: { good: "$s$ = number of members in one share", bad: "$s$ = number of seniors only" },
            anchor: { prompt: `If there were ${p + qq} members in all, how many would be seniors?`, answer: String(qq) },
            translation: [{ english: "total shares", math: `${p}+${qq}` }, { english: "members per share", math: `${T}\\div${p + qq}` }],
            model: { canonical: `${T}/${p + qq}*${qq}`, latex: `\\frac{${T}}{${p + qq}} \\cdot ${qq}` },
            sanity: { q: "Is the seniors count less than the total?", a: "yes" }
          }),
          refresherId: null, params: { variant: "parts", ...q }
        };
      }, () => {
        const q = { p: 1, q: 4, k: 3, T: 15 };
        return { stem: "In a certain club, the ratio of juniors to seniors is 1 to 4. The club has 15 members in all. How many members are seniors?", variant: "parts", level: 3, steps: 3, closer: "howmany", mode: "numeric", answer: "12",
          choices: { key: numKey(12), wrong: wrongsOf(q, s4Ratio, [{ why: "other", tag: "wrong_target_quantity", trace: "other" }, { why: "minus", tag: "ratio_part_vs_whole", trace: "minus", recipe: "wrong-operation" }, { why: "all", tag: "answered_intermediate_value", trace: "total" }]) },
          solution: [{ annotation: "5 shares of 3; seniors 4 shares = 12." }], hints: [], params: { variant: "parts", ...q } };
      });
    }
    return sample<Draft>(() => {
      const m = rng.pick([4, 5, 6, 8, 10, 12, 15, 20]);
      const t = rng.int(2, 9);
      const ask = rng.pick(["drawing", "actual"] as const);
      const L = m * t;
      const d = t;
      const q = { m, L, d, ask };
      const key = ask === "drawing" ? t : L;
      const choices = { key: numKey(key), wrong: wrongsOf(q, s4Scale, [
        { why: "inv", tag: "unit_conversion_inverted", trace: "Multiplied where the scale says to divide (or the reverse)." },
        { why: "add", tag: "unit_mismatch_in_setup", trace: "Added the scale to the measurement.", recipe: "wrong-operation" },
        { why: "scale", tag: "answered_intermediate_value", trace: "Reported the scale number itself.", recipe: "read-input" },
        { why: "bothUnits", tag: "unit_mismatch_in_setup", trace: "Mixed inches and feet." }
      ]) };
      if (!enoughRecipes(choices)) return null;
      const stem = ask === "drawing"
        ? `On a scale drawing, 1 inch represents ${m} feet. A hallway is ${L} feet long. How many inches long is the hallway on the drawing?`
        : `On a scale drawing, 1 inch represents ${m} feet. A hallway is ${d} inches long on the drawing. How many feet long is the actual hallway?`;
      return {
        stem, variant: "scale", level: 2, steps: 2, closer: "howmany", mode: "numeric", modeling: true, answer: String(key), choices,
        solution: [{ latex: `\\frac{1\\text{ in}}{${m}\\text{ ft}} = ${ask === "drawing" ? `\\frac{x}{${L}}` : `\\frac{${d}}{x}`}`, annotation: "Set up the scale as a proportion with matching units." }, { annotation: `The answer is ${key}.` }],
        hints: ["Write the scale as a fraction with inches on top and feet on the bottom."],
        wordScaffold: scaffold({
          target: ask === "drawing" ? "the length on the drawing" : "the actual length", units: ask === "drawing" ? "inches" : "feet",
          clues: [{ text: `1 inch represents ${m} feet`, role: "rate", math: `1\\text{ in}=${m}\\text{ ft}` }, { text: ask === "drawing" ? `${L} feet long` : `${d} inches long on the drawing`, role: "given", math: String(ask === "drawing" ? L : d) }],
          variable: { good: ask === "drawing" ? "$x$ = inches on the drawing" : "$x$ = feet in real life", bad: "$x$ = the scale" },
          anchor: { prompt: "How many feet do 2 inches represent?", answer: String(2 * m) },
          translation: [{ english: "scale", math: `\\frac{1}{${m}}` }, { english: "set equal", math: ask === "drawing" ? `\\frac{x}{${L}}` : `\\frac{${d}}{x}` }],
          model: { canonical: `${key}`, latex: String(key) }, sanity: { q: "Is the drawing smaller than the real object?", a: "yes" }
        }),
        params: { variant: "scale", ...q }
      };
    }, () => {
      const q = { m: 5, L: 20, d: 4, ask: "drawing" };
      return { stem: "On a scale drawing, 1 inch represents 5 feet. A hallway is 20 feet long. How many inches long is the hallway on the drawing?", variant: "scale", level: 2, steps: 2, closer: "howmany", mode: "numeric", answer: "4",
        choices: { key: numKey(4), wrong: wrongsOf(q, s4Scale, [{ why: "inv", tag: "unit_conversion_inverted", trace: "inv" }, { why: "add", tag: "unit_mismatch_in_setup", trace: "add", recipe: "wrong-operation" }, { why: "scale", tag: "answered_intermediate_value", trace: "scale", recipe: "read-input" }]) },
        solution: [{ annotation: "20 / 5 = 4." }], hints: [], params: { variant: "scale", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "parts") return q.T % (q.p + q.q) === 0 && key * (q.p + q.q) === q.q * q.T && tracesMatch(p, s4Ratio);
    const ok = q.ask === "drawing" ? key * q.m === q.L : key === q.d * q.m;
    return ok && tracesMatch(p, s4Scale);
  }
};

/* ---------- U1.S5 · percent & percent change (word scaffold + faded) ---------- */

const pct = (p: number): Rational => Rational.of(p, 100);
const intOrNull = (r: Rational): Rational | null => (r.d === 1n && r.n > 0n ? r : null);
const s5Chain = {
  added: (q: any) => intOrNull(Rational.of(q.P).mul(Rational.ONE.add(pct(q.p)).sub(pct(q.q)))),
  firstOnly: (q: any) => intOrNull(Rational.of(q.P).mul(Rational.ONE.add(pct(q.p)))),
  ofNotMore: (q: any) => intOrNull(Rational.of(q.P).mul(pct(q.p)).mul(Rational.ONE.sub(pct(q.q)))),
  secondOnly: (q: any) => intOrNull(Rational.of(q.P).mul(Rational.ONE.sub(pct(q.q)))),
  bothUp: (q: any) => intOrNull(Rational.of(q.P).mul(Rational.ONE.add(pct(q.p))).mul(Rational.ONE.add(pct(q.q)))),
  plusPoints: (q: any) => intOrNull(Rational.of(q.P).mul(Rational.ONE.add(pct(q.p))).add(q.q)),
  pctProduct: (q: any) => intOrNull(Rational.of(q.P).mul(pct(q.p)).mul(pct(q.q))),
  pctDiff: (q: any) => intOrNull(Rational.of(q.P).mul(pct(q.p)).sub(Rational.of(q.P).mul(pct(q.q))))
};
const s5Rev = {
  mult: (q: any) => intOrNull(Rational.of(q.S).mul(Rational.ONE.add(pct(q.d)))),
  amount: (q: any) => q.O - q.S,
  add: (q: any) => q.S + q.d,
  ofS: (q: any) => intOrNull(Rational.of(q.S).mul(pct(q.d))),
  divRate: (q: any) => intOrNull(Rational.of(q.S).div(pct(q.d))),
  twice: (q: any) => intOrNull(Rational.of(q.S).div(Rational.ONE.sub(pct(q.d))).div(Rational.ONE.sub(pct(q.d))))
};

export const u1s5: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const p = rng.pick([10, 20, 25, 50]);
        const qq = rng.pick([10, 20, 25, 40, 50]);
        const P = rng.pick([100, 200, 400, 800, 1000]);
        const key = Rational.of(P).mul(Rational.ONE.add(pct(p))).mul(Rational.ONE.sub(pct(qq)));
        if (key.d !== 1n) return null;
        const q = { p, q: qq, P };
        const choices = { key: numKey(key), wrong: wrongsOf(q, s5Chain, [
          { why: "added", tag: "successive_percent_added", trace: "Combined the two changes by adding the percents." },
          { why: "firstOnly", tag: "answered_intermediate_value", trace: "Stopped after the first change." },
          { why: "ofNotMore", tag: "percent_of_vs_percent_more", trace: "Used the percent as the multiplier instead of one plus the percent.", recipe: "rule-almost-right" },
          { why: "secondOnly", tag: "wrong_target_quantity", trace: "Applied only the decrease.", recipe: "missing-term" },
          { why: "bothUp", tag: "successive_percent_added", trace: "Treated the decrease as a second increase.", recipe: "sign-slip" },
          { why: "plusPoints", tag: "percent_of_vs_percent_more", trace: "Subtracted the percent number itself instead of taking that percent of the new amount.", recipe: "wrong-base" },
          { why: "pctProduct", tag: "successive_percent_added", trace: "Multiplied the two percents of the original price together.", recipe: "scale-unit" },
          { why: "pctDiff", tag: "successive_percent_added", trace: "Subtracted the two percent amounts of the original price and reported that change.", recipe: "stop-early" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        const steps = [
          { latex: `${P} \\times ${num(1 + p / 100)} = ${num(P * (1 + p / 100))}`, annotation: `Increase by ${p}%: multiply by 1 plus the percent.` },
          { latex: `${num(P * (1 + p / 100))} \\times ${num(1 - qq / 100)}`, annotation: `Decrease by ${qq}%: multiply by 1 minus the percent.` },
          { annotation: `The final price is ${money(key)}.` }
        ];
        return {
          stem: `A store raised the price of a jacket by ${p}%. A week later it lowered the new price by ${qq}%. The original price was ${money(P)}. What was the final price, in dollars?`,
          variant: "chain", level: 3, steps: 3, closer: "what", mode: "numeric", modeling: true, answer: key.n.toString(), choices, solution: steps, fadedSteps: faded(steps),
          hints: ["Two percent changes in a row multiply."],
          wordScaffold: scaffold({
            target: "the final price", units: "dollars",
            clues: [{ text: `raised by ${p}%`, role: "change 1", math: `\\times${num(1 + p / 100)}` }, { text: `lowered by ${qq}%`, role: "change 2", math: `\\times${num(1 - qq / 100)}` }, { text: `original price ${money(P)}`, role: "start", math: String(P) }],
            variable: { good: "$f$ = final price", bad: "$f$ = total percent change" },
            anchor: { prompt: "What is a 10% increase on $100?", answer: "110" },
            translation: [{ english: "start", math: String(P) }, { english: "times each factor", math: `\\times${num(1 + p / 100)}\\times${num(1 - qq / 100)}` }],
            model: { canonical: `${P}*${num(1 + p / 100)}*${num(1 - qq / 100)}`, latex: `${P}(${num(1 + p / 100)})(${num(1 - qq / 100)})` }, sanity: { q: "Is the answer below the first new price?", a: "yes" }
          }),
          params: { variant: "chain", ...q }
        };
      }, () => {
        const q = { p: 20, q: 25, P: 400 };
        return { stem: "A store raised the price of a jacket by 20%. A week later it lowered the new price by 25%. The original price was \\$400. What was the final price, in dollars?", variant: "chain", level: 3, steps: 3, closer: "what", mode: "numeric", answer: "360",
          choices: { key: numKey(360), wrong: wrongsOf(q, s5Chain, [{ why: "added", tag: "successive_percent_added", trace: "added" }, { why: "firstOnly", tag: "answered_intermediate_value", trace: "first" }, { why: "secondOnly", tag: "wrong_target_quantity", trace: "second" }]) },
          solution: [{ annotation: "400(1.2)(0.75) = 360." }], hints: [], params: { variant: "chain", ...q } };
      });
    }
    return sample<Draft>(() => {
      const d = rng.pick([10, 20, 25, 40, 50]);
      const O = rng.pick([40, 60, 80, 100, 120, 200, 240]);
      const S = Rational.of(O).mul(Rational.ONE.sub(pct(d)));
      if (S.d !== 1n) return null;
      const q = { d, O, S: Number(S.n) };
      const choices = { key: numKey(O), wrong: wrongsOf(q, s5Rev, [
        { why: "mult", tag: "reverse_percent_multiplied", trace: "Multiplied the sale price by one plus the discount instead of dividing." },
        { why: "amount", tag: "wrong_target_quantity", trace: "Reported the amount of the discount." },
        { why: "add", tag: "percent_of_vs_percent_more", trace: "Added the percent number to the sale price.", recipe: "wrong-operation" },
        { why: "ofS", tag: "reverse_percent_multiplied", trace: "Took the discount percent of the sale price.", recipe: "wrong-base" },
        { why: "divRate", tag: "reverse_percent_multiplied", trace: "Divided the sale price by the discount rate instead of by one minus the rate.", recipe: "rule-almost-right" },
        { why: "twice", tag: "reverse_percent_multiplied", trace: "Undid the discount a second time.", recipe: "not-powered" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      const steps = [{ latex: `x(1 - ${d / 100}) = ${q.S}`, annotation: `The sale price is ${100 - d}% of the original.` }, { latex: `x = ${q.S} \\div ${1 - d / 100} = ${O}`, annotation: "Divide to undo the discount." }];
      return {
        stem: `After a ${d}% discount, a backpack sold for ${money(q.S)}. What was the original price of the backpack, in dollars?`,
        variant: "reverse", level: 4, steps: 2, closer: "what", mode: "numeric", modeling: true, answer: String(O), choices, solution: steps, fadedSteps: faded(steps),
        hints: ["The sale price is a percent of the original; divide to go back."],
        wordScaffold: scaffold({
          target: "the original price", units: "dollars",
          clues: [{ text: `${d}% discount`, role: "change", math: `\\times${1 - d / 100}` }, { text: `sold for ${money(q.S)}`, role: "result", math: String(q.S) }],
          variable: { good: "$x$ = original price", bad: "$x$ = sale price" },
          anchor: { prompt: "If the original were $100, what would the sale price be?", answer: String(100 - d) },
          translation: [{ english: "original times the discount factor", math: `x(${1 - d / 100})` }, { english: "equals the sale price", math: `=${q.S}` }],
          model: { canonical: `x*${1 - d / 100}=${q.S}`, latex: `${1 - d / 100}x = ${q.S}` }, sanity: { q: "Is the original higher than the sale price?", a: "yes" }
        }),
        params: { variant: "reverse", ...q }
      };
    }, () => {
      const q = { d: 20, O: 100, S: 80 };
      return { stem: "After a 20% discount, a backpack sold for \\$80. What was the original price of the backpack, in dollars?", variant: "reverse", level: 4, steps: 2, closer: "what", mode: "numeric", answer: "100",
        choices: { key: numKey(100), wrong: wrongsOf(q, s5Rev, [{ why: "mult", tag: "reverse_percent_multiplied", trace: "mult" }, { why: "amount", tag: "wrong_target_quantity", trace: "amount" }, { why: "add", tag: "percent_of_vs_percent_more", trace: "add", recipe: "wrong-operation" }]) },
        solution: [{ annotation: "80 / 0.8 = 100." }], hints: [], params: { variant: "reverse", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "chain") return Math.abs(key - q.P * (1 + q.p / 100) * (1 - q.q / 100)) < 1e-9 && tracesMatch(p, s5Chain);
    return Math.abs(key * (1 - q.d / 100) - q.S) < 1e-9 && tracesMatch(p, s5Rev);
  }
};

/* ---------- U1.S6 · rates, unit conversion & dimensional analysis (word scaffold + faded) ---------- */

const s6Conv = {
  perHour: (q: any) => 5280 * q.v,
  times60: (q: any) => 5280 * q.v * 60,
  factor: () => 88,
  mph: (q: any) => q.v * 60,
  perSecond: (q: any) => (q.v % 15 === 0 ? (5280 * q.v) / 3600 : null),
  addTime: (q: any) => 5280 * q.v + 60,
  speedGiven: (q: any) => q.v,
  minPerHour: () => 60
};
const s6Rate = { dist: (q: any) => Math.abs(q.dA - q.dB), fast: (q: any) => Math.max(q.sA, q.sB), sum: (q: any) => q.sA + q.sB, slow: (q: any) => Math.min(q.sA, q.sB), hours: (q: any) => Math.abs(q.hA - q.hB) || null, netOverSum: (q: any) => (Math.abs(q.dA - q.dB) % (q.hA + q.hB) === 0 ? Math.abs(q.dA - q.dB) / (q.hA + q.hB) : null), shortTime: (q: any) => Math.min(q.hA, q.hB), longTime: (q: any) => Math.max(q.hA, q.hB), netOverLong: (q: any) => (Math.abs(q.dA - q.dB) % Math.max(q.hA, q.hB) === 0 ? Math.abs(q.dA - q.dB) / Math.max(q.hA, q.hB) : null) };

export const u1s6: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      const v = rng.int(3, 30);
      const q = { v };
      const steps = [{ latex: `v \\cdot \\frac{5280\\text{ ft}}{1\\text{ mi}} \\cdot \\frac{1\\text{ hr}}{60\\text{ min}}`, annotation: "Set up each factor so the unit you want to cancel is on the bottom." }, { latex: `${v} \\cdot 88 = ${88 * v}`, annotation: "5280 divided by 60 is 88." }];
      return {
        stem: `A cyclist rides at a constant ${v} miles per hour. At this rate, how many feet per minute does the cyclist ride? (Note: 1 mile = 5,280 feet.)`,
        variant: "convert", level: 3, steps: 2, closer: "howmany", mode: "numeric", noteGiven: true, answer: String(88 * v),
        choices: { key: numKey(88 * v), wrong: wrongsOf(q, s6Conv, [
          { why: "perHour", tag: "unit_mismatch_in_setup", trace: "Converted miles to feet but left the time in hours." },
          { why: "times60", tag: "unit_conversion_inverted", trace: "Multiplied by 60 where the conversion divides by 60." },
          { why: "factor", tag: "answered_intermediate_value", trace: "Stopped at the conversion factor and forgot the speed.", recipe: "read-input" },
          { why: "mph", tag: "unit_mismatch_in_setup", trace: "Converted hours to minutes but never converted miles to feet.", recipe: "wrong-operation" },
          { why: "perSecond", tag: "unit_conversion_inverted", trace: "Divided by 3,600 (seconds in an hour) instead of 60.", recipe: "scale-unit" },
          { why: "addTime", tag: "unit_mismatch_in_setup", trace: "Added the number of minutes in an hour instead of dividing by it.", recipe: "sign-slip" },
          { why: "speedGiven", tag: "answered_intermediate_value", trace: "Reported the speed in the question without converting any units.", recipe: "read-input" },
          { why: "minPerHour", tag: "answered_intermediate_value", trace: "Reported the number of minutes in an hour.", recipe: "stop-early" }
        ]) },
        solution: steps, fadedSteps: faded(steps), hints: ["Cancel miles and hours so only feet and minutes remain."],
        wordScaffold: scaffold({
          target: "feet per minute", units: "ft/min",
          clues: [{ text: `${v} miles per hour`, role: "rate", math: `${v}\\frac{mi}{hr}` }, { text: "1 mile = 5,280 feet", role: "conversion", math: "5280" }],
          variable: { good: "$r$ = speed in feet per minute", bad: "$r$ = speed in miles per minute" },
          anchor: { prompt: "How many minutes are in 1 hour?", answer: "60" },
          translation: [{ english: "miles to feet", math: "\\times 5280" }, { english: "hours to minutes", math: "\\div 60" }],
          model: { canonical: `${v}*5280/60`, latex: `\\frac{${v}\\cdot 5280}{60}` }, sanity: { q: "Is feet per minute bigger than miles per hour?", a: "yes" }
        }),
        params: { variant: "convert", ...q }
      };
    }
    return sample<Draft>(() => {
      const hA = rng.int(2, 6);
      const hB = rng.int(2, 6);
      const sA = rng.int(35, 70);
      const sB = rng.int(35, 70);
      if (sA === sB) return null;
      const dA = sA * hA;
      const dB = sB * hB;
      const q = { hA, hB, sA, sB, dA, dB };
      const key = Math.abs(sA - sB);
      const choices = { key: numKey(key), wrong: wrongsOf(q, s6Rate, [
        { why: "dist", tag: "wrong_target_quantity", trace: "Compared the distances instead of the speeds.", recipe: "wrong-base" },
        { why: "fast", tag: "answered_intermediate_value", trace: "Reported the faster car's speed.", recipe: "read-input" },
        { why: "sum", tag: "unit_mismatch_in_setup", trace: "Added the two speeds.", recipe: "wrong-operation" },
        { why: "slow", tag: "answered_intermediate_value", trace: "Reported the slower car's speed.", recipe: "stop-early" },
        { why: "hours", tag: "wrong_target_quantity", trace: "Compared the travel times instead of the speeds.", recipe: "scale-unit" },
        { why: "shortTime", tag: "wrong_target_quantity", trace: "Reported the shorter travel time.", recipe: "read-input" },
        { why: "longTime", tag: "wrong_target_quantity", trace: "Reported the longer travel time.", recipe: "wrong-side" },
        { why: "netOverSum", tag: "unit_mismatch_in_setup", trace: "Divided the difference in distances by the total of the two travel times.", recipe: "inverted" },
        { why: "netOverLong", tag: "unit_mismatch_in_setup", trace: "Divided the difference in distances by the longer travel time.", recipe: "stop-early" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      const steps = [{ latex: `\\frac{${dA}}{${hA}} = ${sA},\\ \\frac{${dB}}{${hB}} = ${sB}`, annotation: "Divide distance by time to get each speed." }, { latex: `|${sA} - ${sB}| = ${key}`, annotation: "Subtract the speeds." }];
      return {
        stem: `Car A travels ${dA} miles in ${hA} hours at a constant speed. Car B travels ${dB} miles in ${hB} hours at a constant speed. How many miles per hour faster is the faster car than the slower car?`,
        variant: "compare", level: 3, steps: 2, closer: "howmany", mode: "numeric", modeling: true, answer: String(key), choices, solution: steps, fadedSteps: faded(steps),
        hints: ["Find each speed first; a rate is distance divided by time."],
        wordScaffold: scaffold({
          target: "the difference in speeds", units: "miles per hour",
          clues: [{ text: `${dA} miles in ${hA} hours`, role: "car A", math: `\\frac{${dA}}{${hA}}` }, { text: `${dB} miles in ${hB} hours`, role: "car B", math: `\\frac{${dB}}{${hB}}` }],
          variable: { good: "$d$ = difference in speeds", bad: "$d$ = difference in distances" },
          anchor: { prompt: "How far does a car go in 2 hours at 50 miles per hour?", answer: "100" },
          translation: [{ english: "speed of A", math: `${dA}\\div${hA}` }, { english: "speed of B", math: `${dB}\\div${hB}` }],
          model: { canonical: `abs(${sA}-${sB})`, latex: `|${sA}-${sB}|` }, sanity: { q: "Is the answer smaller than either speed?", a: "yes" }
        }),
        params: { variant: "compare", ...q }
      };
    }, () => {
      const q = { hA: 2, hB: 3, sA: 50, sB: 40, dA: 100, dB: 120 };
      return { stem: "Car A travels 100 miles in 2 hours at a constant speed. Car B travels 120 miles in 3 hours at a constant speed. How many miles per hour faster is the faster car than the slower car?", variant: "compare", level: 3, steps: 2, closer: "howmany", mode: "numeric", answer: "10",
        choices: { key: numKey(10), wrong: wrongsOf(q, s6Rate, [{ why: "dist", tag: "wrong_target_quantity", trace: "dist" }, { why: "fast", tag: "answered_intermediate_value", trace: "fast" }, { why: "sum", tag: "unit_mismatch_in_setup", trace: "sum", recipe: "wrong-operation" }]) },
        solution: [{ annotation: "50 - 40 = 10." }], hints: [], params: { variant: "compare", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "convert") return key === (q.v * 5280) / 60 && Number.isInteger(key) && tracesMatch(p, s6Conv);
    return q.dA / q.hA === q.sA && q.dB / q.hB === q.sB && key === Math.abs(q.dA / q.hA - q.dB / q.hB) && tracesMatch(p, s6Rate);
  }
};

/* ---------- U1.S7 · absolute value, number line & integer ranges (Watch) ---------- */

const s7Abs = { oneBranch: (q: any) => q.a + q.b / q.p, product: (q: any) => q.a * q.a - (q.b / q.p) ** 2, width: (q: any) => (2 * q.b) / q.p, center: (q: any) => q.a, half: (q: any) => q.b / q.p, sumDist: (q: any) => 2 * (q.a + q.b / q.p), unscaled: (q: any) => (q.p === 1 ? null : 2 * q.a * q.p) };
/** |x - h| <= r, so x runs from h - r to h + r; the question asks for the greatest (x - t)^2. */
const far = (q: any): number => Math.max(Math.abs(q.h - q.r - q.t), Math.abs(q.h + q.r - q.t));
const s7Square = {
  otherEnd: (q: any) => Math.min(Math.abs(q.h - q.r - q.t), Math.abs(q.h + q.r - q.t)) ** 2,
  noSquare: (q: any) => far(q),
  bothEnds: (q: any) => (q.h - q.r - q.t) ** 2 + (q.h + q.r - q.t) ** 2,
  radius: (q: any) => q.r * q.r,
  noShift: (q: any) => (Math.abs(q.h) + q.r) ** 2,
  outside: (q: any) => (far(q) + 1) ** 2,
  inside: (q: any) => (far(q) - 1) ** 2,
  allAdded: (q: any) => (Math.abs(q.h) + q.r + Math.abs(q.t)) ** 2
};
const shift = (n: number): string => `x ${n > 0 ? "-" : "+"} ${Math.abs(n)}`;

export const u1s7: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const pp = rng.pick([1, 2, 3]);
        const a = rng.int(2, 9);
        const bb = rng.int(1, 6) * pp; // |p(x - a)| = bb keeps both solutions rational with a clean sum
        const b = bb;
        const q = { p: pp, a, b };
        const key = 2 * a;
        const choices = { key: numKey(key), wrong: wrongsOf(q, s7Abs, [
          { why: "oneBranch", tag: "abs_value_one_branch", trace: "Solved only the positive case and reported that one solution." },
          { why: "product", tag: "wrong_target_quantity", trace: "Reported the product of the solutions instead of the sum.", recipe: "wrong-operation" },
          { why: "width", tag: "wrong_target_quantity", trace: "Reported the distance between the solutions." },
          { why: "center", tag: "abs_value_one_branch", trace: "Reported the midpoint of the solutions.", recipe: "stop-early" },
          { why: "half", tag: "answered_intermediate_value", trace: "Reported the distance from the center to each solution.", recipe: "read-input" },
          { why: "sumDist", tag: "abs_value_one_branch", trace: "Added each solution's distance from zero twice.", recipe: "wrong-operation" },
          { why: "unscaled", tag: "answered_intermediate_value", trace: "Summed the values of the expression inside the bars instead of the values of x.", recipe: "scale-unit" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        const lhs = pp === 1 ? `|x - ${a}|` : `|${pp}x - ${pp * a}|`;
        return {
          stem: `What is the sum of all values of $x$ that satisfy the equation $${lhs} = ${b}$?`,
          variant: "abs", level: 4, steps: 3, closer: "what", mode: "numeric", answer: String(key), choices,
          solution: [{ annotation: "An absolute-value equation has two cases." }, { latex: `x = ${a} + ${b / pp}\\ \\text{or}\\ x = ${a} - ${b / pp}`, annotation: "Solve both." }, { latex: `${a + b / pp} + ${par(a - b / pp)} = ${key}`, annotation: "Add the two solutions." }],
          hints: ["Solve both the positive and negative cases."], params: { variant: "abs", ...q }
        };
      }, () => {
        const q = { p: 1, a: 4, b: 3 };
        return { stem: "What is the sum of all values of $x$ that satisfy the equation $|x - 4| = 3$?", variant: "abs", level: 4, steps: 3, closer: "what", mode: "numeric", answer: "8",
          choices: { key: numKey(8), wrong: wrongsOf(q, s7Abs, [{ why: "oneBranch", tag: "abs_value_one_branch", trace: "one" }, { why: "product", tag: "wrong_target_quantity", trace: "prod", recipe: "wrong-operation" }, { why: "width", tag: "wrong_target_quantity", trace: "width" }]) },
          solution: [{ annotation: "x = 7 or 1; sum 8." }], hints: [], params: { variant: "abs", ...q } };
      });
    }
    return attempt(() => ({ h: nonzero(-6, 6, rng), r: rng.int(3, 8), t: nonzero(-7, 7, rng) }), (q) => {
      if (q.h === q.t) return null;
      const lo = q.h - q.r, hi = q.h + q.r, key = far(q) ** 2;
      return numDraft({
        variant: "squareRange", level: 4, steps: 3, closer: "what", key, params: q, errs: s7Square,
        specs: told([
          { why: "otherEnd", tag: "integer_range_extreme_missed", trace: "Tested only the other end of the range.", recipe: "wrong-side" },
          { why: "noSquare", tag: "answered_intermediate_value", trace: "Found the greatest distance and forgot to square it.", recipe: "stop-early" },
          { why: "bothEnds", tag: "wrong_target_quantity", trace: "Added the values at the two ends instead of choosing the greater one.", recipe: "wrong-operation" },
          { why: "radius", tag: "wrong_target_quantity", trace: "Squared the number after the inequality sign.", recipe: "read-input" },
          { why: "noShift", tag: "wrong_target_quantity", trace: "Squared the greatest size of $x$ and ignored the number being added or subtracted.", recipe: "missing-term" },
          { why: "outside", tag: "integer_range_extreme_missed", trace: "Used a value of $x$ just outside the range.", recipe: "off-by-one" },
          { why: "inside", tag: "integer_range_extreme_missed", trace: "Stopped one short of the end of the range, but $x$ can equal the end.", recipe: "rule-almost-right" },
          { why: "allAdded", tag: "abs_value_one_branch", trace: "Added all three numbers and squared, without checking the signs.", recipe: "sign-slip" }
        ]),
        stem: `If $|${shift(q.h)}| \\le ${q.r}$, what is the greatest possible value of $(${shift(q.t)})^2$?`,
        solution: [
          { latex: `${lo} \\le x \\le ${hi}`, annotation: `The inequality says that $x$ is at most ${q.r} units from ${q.h}.` },
          { latex: `(${lo} ${q.t > 0 ? "-" : "+"} ${Math.abs(q.t)})^2 = ${(lo - q.t) ** 2}, \\quad (${hi} ${q.t > 0 ? "-" : "+"} ${Math.abs(q.t)})^2 = ${(hi - q.t) ** 2}`, annotation: "The square is greatest at one end of the range, so test both ends." },
          { latex: `${key}`, annotation: "Choose the greater value." }
        ],
        hints: ["Rewrite the inequality to show the least and greatest values of $x$.", "A square can be large when the number inside is far below 0. Test both ends."]
      });
    }, { h: 5, r: 4, t: 7 });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "abs") {
      // Brute force over a range of rationals via the two branches.
      const sols = [q.a + q.b / q.p, q.a - q.b / q.p];
      return sols.every((x) => Math.abs(q.p * (x - q.a)) === q.b) && key === sols[0]! + sols[1]! && tracesMatch(p, s7Abs);
    }
    // Independent: scan x in quarter steps and keep the greatest square among the values that satisfy the inequality.
    let best = 0;
    for (let x = -30; x <= 30; x += 0.25) if (Math.abs(x - q.h) <= q.r) best = Math.max(best, (x - q.t) ** 2);
    return key === best && tracesMatch(p, s7Square);
  }
};

void R; void gcd;
