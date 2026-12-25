/**
 * Level 6 and 7 question types for the reserved places in the mocks and the final (`M1`, `M2H`) and the Gauntlet (`MOD2H`). Each has a builder and a second,
 * different way to get the answer. They appear only through a marked seed, so practice and other tests are unchanged.
 */
import { Rational, createRng, type Rng } from "@vdm/math-kernel";
import type { ProblemObject } from "@vdm/contracts";
import { R, choiceIntegrity, co, fits, isMainTag, metaOf, numeric, par, polyLatex, rs, sample, tex, visualTable, type Cand, type Draft, type SkillGen } from "./kit.ts";
import { chain, div, fracEq, plus, prod, sg, st, subAt, undo } from "./kit2.ts";

export type Wrong = Array<[Rational | number, string | null, string]>;
export interface HardType {
  id: string;
  skillId: string;
  level: 6 | 7;
  /** Written after every choice, such as `\pi`. */
  unit?: string;
  make(rng: Rng): Draft | null;
  /** The answer by another method, as a number (for `\sqrt{3}` and `\pi` choices, the number in front). */
  check(q: Record<string, any>): number;
}
const val = (v: Rational | number): Rational => (v instanceof Rational ? v : R(v));
export const distinct = (key: Rational, wrong: Wrong): Wrong | null => {
  const seen = new Set([rs(key)]);
  const out = wrong.filter(([v]) => { const k = rs(val(v)); if (seen.has(k)) return false; seen.add(k); return true; });
  const whole = out.filter(([v]) => val(v).d === 1n);
  const use = key.d === 1n && whole.length >= 3 ? whole : out;
  return use.length >= 3 ? use : null;
};
/** Three wrong answers chosen so the key is equally likely in any place it can take; always keeps a main-tagged trap. */
export const spread = (rng: Rng, key: Rational, wrong: Wrong): Wrong => {
  const byPlace = new Map<number, Wrong[]>();
  for (let i = 0; i < wrong.length; i++) for (let j = i + 1; j < wrong.length; j++) for (let k = j + 1; k < wrong.length; k++) {
    const set = [wrong[i]!, wrong[j]!, wrong[k]!];
    if (wrong.some(([, t]) => isMainTag(t)) && !set.some(([, t]) => isMainTag(t))) continue;
    const place = set.filter(([v]) => val(v).cmp(key) < 0).length;
    byPlace.set(place, [...(byPlace.get(place) ?? []), set]);
  }
  return rng.pick(byPlace.get(rng.pick([...byPlace.keys()].sort()))!);
};
/**
 * Three wrong answers that always include the first one, the main trap. That trap is above some keys and below others,
 * so the first and last places are drawn twice as often as the middle ones, which evens out all four.
 */
export const spreadWithTrap = (rng: Rng, key: Rational, all: Wrong): Wrong => {
  const [trap, ...rest] = distinct(key, all) ?? [];
  if (!trap || rest.length < 2) throw new Error("Need three different wrong answers");
  const byPlace = new Map<number, Wrong[]>();
  for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) {
    const set = [trap, rest[i]!, rest[j]!];
    const place = set.filter(([v]) => val(v).cmp(key) < 0).length;
    byPlace.set(place, [...(byPlace.get(place) ?? []), set]);
  }
  const places = [...byPlace.keys()].sort().flatMap((n) => (n === 0 || n === 3 ? [n, n] : [n]));
  return rng.pick(byPlace.get(rng.pick(places))!);
};
export const mcq = (rng: Rng, band: number, stem: string, key: Rational, wrong: Wrong, steps: Draft["steps"], hints: [] | [string, string], params: Record<string, unknown>, unit = "", visual: Draft["visual"] = null): Draft | null => {
  const w = distinct(key, wrong);
  if (!w) return null;
  const mk = (v: Rational, tag: string | null, fb: string): Cand => ({ latex: unit && v.eq(1) ? unit : `${tex(v)}${unit}`, value: v, tag, fb });
  const list = spread(rng, key, w);
  return { stem, visual, band, answer: rs(key), choices: unit ? { key: mk(key, null, ""), wrong: list.map(([v, t, f]) => mk(val(v), t, f)) } : numeric(key, list), steps, hints, params };
};
const spr = (band: number, stem: string, key: Rational, wrong: Wrong, steps: Draft["steps"], hints: [] | [string, string], params: Record<string, unknown>): Draft | null => {
  const a = rs(key);
  if (!fits(a)) return null;
  const traps = wrong.filter(([v, t]) => isMainTag(t) && fits(rs(val(v))) && !val(v).eq(key)).map(([v, tag, feedback]) => ({ tag: tag as string, match: rs(val(v)), feedback }));
  return { stem, band, spr: true, answer: a, traps, steps, hints, params };
};
const line = (m: Rational, b: number) => `y = ${m.eq(1) ? "" : m.eq(-1) ? "-" : tex(m)}x${b === 0 ? "" : ` ${sg(b)}`}`;
const lineR = (m: Rational, b: Rational) => `${line(m, 0)}${b.n === 0n ? "" : ` ${b.n < 0n ? "-" : "+"} ${tex(b.abs())}`}`;
/** `n / d` as a decimal without rounding noise. */
const dec = (n: number, d: number): number => Number((n / d).toFixed(6));
/** `(-2)`: a number that multiplies the letter before it. */
const wrap = (n: number) => `(${n})`;
const TRIPLES: ReadonlyArray<readonly [number, number, number]> = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

export const HARD: readonly HardType[] = [
  /* ---------- Algebra ---------- */
  {
    id: "two-candidates", skillId: "U2.S5", level: 7,
    // The coefficients allow two values of k. The student must test both against the constants and reject the one that gives infinitely many solutions.
    make(rng) {
      const [p, q] = rng.pick([[2, 8], [8, 2], [3, 12], [12, 3], [4, 9], [9, 4], [2, 18], [18, 2], [3, 27], [27, 3], [5, 20], [20, 5], [8, 18], [18, 8]]) as [number, number];
      const s = Math.sqrt(p * q), t = rng.int(1, 6), sign = rng.pick([1, -1]);
      const [c1, c2] = [sign * s * t, q * t];
      return mcq(rng, 7, `$$\\begin{aligned} kx + ${co(p, "y")} &= ${c1} \\\\ ${co(q, "x")} + ky &= ${c2} \\end{aligned}$$ In the given system of equations, $k$ is a constant. For which value of $k$ does the system have no solution?`, R(-sign * s),
        [[sign * s, "inf_vs_no_sol_confusion", "This value makes the two equations multiples of each other, so there are infinitely many solutions."], [p * q, "+wrong_target_quantity", "This is $k^2$; take the square root."], [-p * q, "+wrong_target_quantity", "This is the opposite of $k^2$; take the square root of $k^2$."], [0, "+inf_vs_no_sol_confusion", "With $k = 0$ the lines are not parallel, so there is one solution."]],
        [
          st("Parallel lines have matching ratios of coefficients.", `\\frac{k}{${q}} = \\frac{${p}}{k}`),
          st("Cross multiply, and then take square roots.", `k^2 = ${q}(${p}) = ${p * q} \\Rightarrow k = \\pm ${s}`),
          st("Find the ratio of the constants.", fracEq(c1, c2)),
          st(`Test $k = ${sign * s}$. The ratios all match, so there are infinitely many solutions.`, fracEq(sign * s, q)),
          st(`Test $k = ${-sign * s}$. The coefficients match each other but not the constants, so there is no solution.`, `${fracEq(-sign * s, q)} \\ne ${tex(R(c1, c2))}`)
        ],
        ["There are two values of $k$ that make the lines parallel or identical. How do the constants tell them apart?", `The coefficients match when $\\frac{k}{${q}} = \\frac{${p}}{k}$. Find both values of $k$, and then compare each ratio with $\\frac{${c1}}{${c2}}$.`], { p, q, c1, c2 });
    },
    check: (q) => { for (let k = -400; k <= 400; k++) if (k * k - q.p * q.q === 0 && k * q.c2 - q.q * q.c1 !== 0) return k; return NaN; }
  },
  {
    id: "price-change", skillId: "U2.S5", level: 6,
    // The second equation has to be built from two different percent changes before the system can be solved.
    make(rng) {
      const [m, n] = [rng.int(2, 6), rng.int(2, 6)];
      const [x, y] = [5 * rng.int(1, 8), 5 * rng.int(1, 8)];
      const [up, down] = [rng.pick([10, 20, 40]), rng.pick([10, 20, 40])];
      const old = m * x + n * y;
      const now = R(m * x * (100 + up) + n * y * (100 - down), 100);
      if (now.d !== 1n || m === n || x === y || now.eq(old)) return null;
      const [A, B] = rng.pick([["bag of soil", "bag of gravel"], ["roll of tape", "can of paint"], ["box of tile", "bag of grout"], ["desk lamp", "wall clock"]]) as [string, string];
      const pl = (s: string) => (s.includes(" of ") ? s.replace(/^(\w+)/, (w) => (w === "box" ? "boxes" : `${w}s`)) : `${s}s`);
      return mcq(rng, 6, `Last month, $${m}$ ${pl(A)} and $${n}$ ${pl(B)} cost a total of $\\$${old}$. This month, the price of each ${A} is $${up}\\%$ greater and the price of each ${B} is $${down}\\%$ less than last month, and the same order costs $\\$${rs(now)}$. What was the price, in dollars, of one ${A} last month?`, R(x),
        [[y, "wrong_target_quantity", `This is last month's price of one ${B}.`], [R(x * (100 + up), 100), "wrong_target_quantity", "This is this month's price; the question asks for last month's."], [m * x, "wrong_target_quantity", `This is the total for all ${m}, not the price of one.`], [now.sub(old).abs(), "wrong_target_quantity", "This is how much the total changed, not the price of one item."], [x + y, "+wrong_target_quantity", "This is the two prices added together."], [R(old, m + n), "+wrong_target_quantity", "This is the average price per item, not the price of one kind."]],
        [
          st("Let $x$ and $y$ be last month's prices.", `${m}x + ${n}y = ${old}`),
          st("Write this month's prices with the percent changes.", `${m}(${(100 + up) / 100}x) + ${n}(${(100 - down) / 100}y) = ${rs(now)}`),
          st("Multiply.", `${dec(m * (100 + up), 100)}x + ${dec(n * (100 - down), 100)}y = ${rs(now)}`),
          st(`Multiply last month's equation by ${(100 - down) / 100} so the $y$ terms match.`, `${dec(m * (100 - down), 100)}x + ${dec(n * (100 - down), 100)}y = ${dec(old * (100 - down), 100)}`),
          st("Subtract. The $y$ terms cancel.", `${co(dec(m * (up + down), 100))} = ${rs(now)} - ${dec(old * (100 - down), 100)} = ${dec(m * (up + down) * x, 100)}`),
          st("Divide to find $x$.", `x = ${dec(m * (up + down) * x, 100)} \\div ${dec(m * (up + down), 100)} = ${x}`),
          st("Find the other price from last month's equation, to check that both make sense.", `${m}(${x}) + ${n}y = ${old} \\Rightarrow y = ${y}`)
        ],
        ["Write this month's prices in terms of last month's prices.", `This month, one ${A} costs $${(100 + up) / 100}x$ and one ${B} costs $${(100 - down) / 100}y$. Write one equation for each month's total, and then cancel $y$.`], { m, n, up, down, old, now: Number(now.n) });
    },
    check: (q) => { const [a, b, c, d] = [q.m, q.n, q.m * (1 + q.up / 100), q.n * (1 - q.down / 100)]; return (q.old * d - b * q.now) / (a * d - b * c); }
  },
  {
    id: "greatest-number", skillId: "U2.S4", level: 6,
    // Two conditions pull in opposite directions, and the exact boundary is not a whole number, so the student must decide which way to round.
    make(rng) {
      const q = rng.int(4, 15), p = q + rng.int(3, 14), N = rng.int(12, 40);
      const B = 10 * rng.int(20, 90);
      const top = (B - q * N) / (p - q);
      if (top < 4 || top > N - 3 || Number.isInteger(top)) return null;
      const g = Math.floor(top);
      const [who, a, b] = rng.pick([["A club", "sweatshirts", "T-shirts"], ["A theater", "wooden chairs", "folding chairs"], ["A garden center", "rose bushes", "ferns"], ["A library", "hardcover books", "paperback books"]]) as [string, string, string];
      return mcq(rng, 6, `${who} will buy ${a} for $\\$${p}$ each and ${b} for $\\$${q}$ each. It needs at least $${N}$ items in all and can spend no more than $\\$${B}$. What is the greatest number of ${a} it can buy?`, R(g),
        [[g + 1, "word_at_least_vs_at_most", "Rounding up goes over the budget."], [Math.floor(B / p), "+one_condition_only", `This spends the whole budget on ${a} and ignores the number of items needed.`], [N - g, "wrong_target_quantity", `This is the number of ${b}, not ${a}.`], [Math.floor(B / (p + q)), "+one_condition_only", "This assumes equal numbers of each item."]],
        [
          st(`Let $x$ be the number of ${a} and $y$ the number of ${b}.`, `x + y \\ge ${N},\\quad ${p}x + ${q}y \\le ${B}`),
          st(`To leave the most money for ${a}, buy exactly ${N} items.`, `${p}x + ${q}(${N} - x) \\le ${B}`),
          st("Distribute and combine the $x$ terms.", `${p}x + ${q * N} - ${q}x \\le ${B} \\Rightarrow ${p - q}x + ${q * N} \\le ${B}`),
          st(`Subtract ${q * N} from both sides.`, `${p - q}x \\le ${B - q * N}`),
          st(`Divide both sides by ${p - q}.`, `x \\le \\frac{${B - q * N}}{${p - q}} \\approx ${top.toFixed(2)}`),
          st("Only whole items can be bought, so round down.", `x = ${g}`)
        ],
        ["To buy the most of the expensive item, how many items in all should be bought?", `With exactly ${N} items, $x$ ${a} leave $${N} - x$ ${b}. Write the total cost with $\\$${p}$ and $\\$${q}$, and keep it at or below $\\$${B}$.`], { p, q, N, B });
    },
    check: (q) => { let best = -1; for (let x = 0; x <= 200; x++) for (let y = 0; y <= 200; y++) if (x + y >= q.N && q.p * x + q.q * y <= q.B) best = Math.max(best, x); return best; }
  },
  {
    id: "line-triangle", skillId: "U2.S5", level: 6,
    // The student has to find three corners from two equations, then see which side and which distance make the area.
    make(rng) {
      const [x0, y0] = [rng.nonZeroInt(-8, 8), rng.int(-6, 9)];
      const [m1, m2] = [rng.nonZeroInt(-4, 4), rng.nonZeroInt(-4, 4)];
      const [b1, b2] = [y0 - m1 * x0, y0 - m2 * x0];
      if (m1 === m2 || Math.abs(x0) < 2 || b1 === 0 || b2 === 0) return null;
      const key = R(Math.abs(b1 - b2) * Math.abs(x0), 2);
      return mcq(rng, 6, `In the $xy$-plane, the lines $${line(R(m1), b1)}$ and $${line(R(m2), b2)}$ and the $y$-axis form a triangle. What is the area, in square units, of the triangle?`, key,
        [[key.mul(2), "+area_formula_slip", "The area of a triangle is half the base times the height."], [R(Math.abs(b1 - b2) * Math.abs(y0), 2), "wrong_coordinate_reported", "The height is the distance from the $y$-axis, which is the $x$-coordinate of the intersection."], [R((Math.abs(b1) + Math.abs(b2)) * Math.abs(x0), 2), "+graph_length_slip", "The base is the distance between the two $y$-intercepts."], [Math.abs(b1 - b2), "wrong_target_quantity", "This is the length of the base."], [Math.abs(x0), "+wrong_target_quantity", "This is the height of the triangle."]].filter(([v]) => !val(v as number).eq(0)) as Wrong,
        [
          st("Set the two expressions for $y$ equal to find where the lines meet.", `${polyLatex([m1, b1])} = ${polyLatex([m2, b2])}`),
          st("Collect the $x$ terms on one side.", chain(`${co(m1 - m2)}`, `${b2} ${sg(-b1)}`, b2 - b1)),
          ...div(m1 - m2, b2 - b1),
          st("Put that value into the first line.", `y = ${subAt([m1, b1], x0)} = ${y0} \\Rightarrow (${x0}, ${y0})`),
          st("The base lies on the $y$-axis between the two $y$-intercepts.", `|${b1} - ${par(b2)}| = ${Math.abs(b1 - b2)}`),
          st("The height is the distance from the $y$-axis to the point where the lines meet.", `|${x0}| = ${Math.abs(x0)}`),
          st("Find the area.", `\\frac{1}{2}(${Math.abs(b1 - b2)})(${Math.abs(x0)}) = ${tex(key)}`)
        ],
        ["Which side of the triangle lies on the $y$-axis?", `The lines cross the $y$-axis at $${b1}$ and $${b2}$. To find where they meet, solve $${polyLatex([m1, b1])} = ${polyLatex([m2, b2])}$.`], { m1, b1, m2, b2 });
    },
    check: (q) => { const x = (q.b2 - q.b1) / (q.m1 - q.m2), y = q.m1 * x + q.b1; return Math.abs(0 * (q.b2 - y) + 0 * (y - q.b1) + x * (q.b1 - q.b2)) / 2; }
  },
  {
    id: "perpendicular-meet", skillId: "U2.S5", level: 6,
    // The second equation is not given. It has to be written from a slope relationship and a point before the system exists.
    make(rng) {
      const [n, d] = rng.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [-1, 2], [-2, 1], [-1, 3], [-3, 1], [-2, 3], [-3, 2]]) as [number, number];
      const [x0, y0, t] = [d * rng.nonZeroInt(-4, 4), rng.nonZeroInt(-9, 9), rng.pick([1, -1, 2, -2])];
      const b = y0 - (n * x0) / d;
      const [px, py] = [x0 + n * t, y0 - d * t];
      if (b === 0 || px === 0) return null;
      const cut = R(py).add(R(d * px, n));
      return mcq(rng, 6, `In the $xy$-plane, line $p$ is defined by $${line(R(n, d), b)}$. Line $q$ is perpendicular to line $p$ and passes through the point $(${px}, ${py})$. Lines $p$ and $q$ intersect at the point $(a, b)$. What is the value of $a$?`, R(x0),
        [[y0, "wrong_coordinate_reported", "This is $b$, the $y$-coordinate."], [px, "+wrong_point_read", "This is the $x$-coordinate of the given point, not of the intersection."], [-x0, "+equation_sign_slip", "Check the signs when you collect the $x$ terms."], [R((py - b) * d, n), "perp_missing_neg_recip", "This is where line $p$ reaches the height of the given point; use the perpendicular slope."], [x0 + y0, "wrong_target_quantity", "This is $a + b$."]],
        [
          st(`Line $p$ has slope $${tex(R(n, d))}$. The slope of line $q$ is the negative reciprocal.`, `m = ${tex(R(-d, n))}`),
          st("Write line $q$ through the given point.", line(R(-d, n), 0).replace("y = ", `${polyLatex([1, -py], "y")} = `).replace(/x$/, `(x ${sg(-px)})`)),
          st("Solve for $y$.", lineR(R(-d, n), cut)),
          st("At the intersection, the two expressions for $y$ are equal.", `${line(R(n, d), b).slice(4)} = ${lineR(R(-d, n), cut).slice(4)}`),
          st("Collect the $x$ terms on one side and the constants on the other.", `${tex(R(n, d).sub(R(-d, n)))}x = ${tex(cut.sub(b))}`),
          st(`Divide both sides by $${tex(R(n, d).sub(R(-d, n)))}$. The question asks for the $x$-coordinate.`, `a = ${x0}`)
        ],
        ["What is the slope of line $q$?", `Line $p$ has slope $${tex(R(n, d))}$. Use the negative reciprocal and the point $(${px}, ${py})$ to write an equation for line $q$.`], { n, d, b, px, py });
    },
    check: (q) => { const m = q.n / q.d; return (q.px + m * (q.py - q.b)) / (1 + m * m); }
  },
  {
    id: "abs-one-solution", skillId: "U1.S6", level: 6,
    // Both cases give a number, but one fails in the original equation, so solving is not enough.
    make(rng) {
      const a = rng.int(2, 7), c = a + rng.int(1, 5), b = rng.int(1, 30), d = rng.int(1, 30);
      const roots = [R(b - d, a - c), R(b + d, a + c)];
      const ok = (x: Rational) => x.mul(c).sub(d).cmp(R(0)) >= 0;
      const [good, bad] = ok(roots[0]!) ? roots as [Rational, Rational] : [roots[1]!, roots[0]!];
      if (roots.some((x) => x.d !== 1n) || !ok(good) || ok(bad)) return null;
      return spr(6, `What is the solution to the equation $|${a}x - ${b}| = ${co(c, "x")} - ${d}$?`, good,
        [[bad, "extraneous_root_unchecked", "This value makes the right side negative, and an absolute value cannot equal a negative number."]],
        [
          st("Write both cases.", `${a}x - ${b} = ${co(c, "x")} - ${d}\\quad\\text{or}\\quad ${a}x - ${b} = -(${co(c, "x")} - ${d})`),
          st("Solve the first case.", `${d} - ${b} = ${c}x - ${a}x \\Rightarrow ${d - b} = ${co(c - a)} \\Rightarrow x = ${rs(roots[0]!)}`),
          st("Solve the second case.", `${a}x - ${b} = -${c}x + ${d} \\Rightarrow ${a + c}x = ${b + d} \\Rightarrow x = ${rs(roots[1]!)}`),
          st(`Check $x = ${rs(bad)}$ in the right side. The result is negative, and an absolute value cannot be negative, so reject it.`, `${c}(${rs(bad)}) - ${d} = ${rs(bad.mul(c).sub(d))}`),
          st(`Check $x = ${rs(good)}$ in both sides.`, `|${a}(${rs(good)}) - ${b}| = |${rs(good.mul(a).sub(b))}| = ${rs(good.mul(c).sub(d))},\\quad ${c}(${rs(good)}) - ${d} = ${rs(good.mul(c).sub(d))}`),
          st("Only one value works.", `x = ${rs(good)}`)
        ],
        ["Check both answers in the original equation.", `The two cases are $${a}x - ${b} = ${co(c, "x")} - ${d}$ and $${a}x - ${b} = -(${co(c, "x")} - ${d})$. After you solve each one, check that $${co(c, "x")} - ${d}$ is not negative.`], { a, b, c, d });
    },
    check: (q) => { const hits: number[] = []; for (let x = -200; x <= 200; x++) if (Math.abs(q.a * x - q.b) === q.c * x - q.d) hits.push(x); return hits.length === 1 ? hits[0]! : NaN; }
  },
  /* ---------- Advanced Math ---------- */
  {
    id: "split-fraction", skillId: "U3.S2", level: 7,
    // An identity must be turned into a system by matching coefficients, or solved by choosing x-values that the original expression does not allow.
    make(rng) {
      const [p, q, A, B] = [rng.nonZeroInt(-7, 7), rng.nonZeroInt(-7, 7), rng.nonZeroInt(-6, 8), rng.nonZeroInt(-6, 8)];
      const m = A + B, n = -(A * q + B * p);
      if (p >= q || p === -q || m === 0 || n === 0 || A === B || Math.abs(m) === 1) return null;
      const key = R(A * B);
      return mcq(rng, 7, `$$\\frac{${m}x ${sg(n)}}{(x ${sg(-p)})(x ${sg(-q)})} = \\frac{A}{x ${sg(-p)}} + \\frac{B}{x ${sg(-q)}}$$ The given equation is true for all $x > ${Math.max(Math.abs(p), Math.abs(q))}$, where $A$ and $B$ are constants. What is the value of $AB$?`, key,
        [[m, "wrong_target_quantity", "This is $A + B$; the question asks for $AB$."], [A, "wrong_target_quantity", "This is $A$ alone."], [B, "wrong_target_quantity", "This is $B$ alone."], [-A * B, "neg_distrib_drop", "A sign was lost when the numerators were expanded."], [n, "+wrong_target_quantity", "This is the constant term of the numerator."]],
        [
          st("Multiply both sides by the common denominator.", `${m}x ${sg(n)} = A(x ${sg(-q)}) + B(x ${sg(-p)})`),
          st("Match the $x$ terms and the constants.", `A + B = ${m},\\quad ${co(-q, "A")} ${plus(-p, "B")} = ${n}`),
          st(`Put $${m} - A$ in place of $B$ in the second equation.`, `${co(-q, "A")} ${-p < 0 ? "-" : "+"} ${co(Math.abs(p), `(${m} - A)`)} = ${n}`),
          st("Distribute and combine the $A$ terms.", `${co(p - q, "A")} ${sg(-p * m)} = ${n}`),
          st(`${undo(-p * m)}.`, `${co(p - q, "A")} = ${(p - q) * A}`),
          ...div(p - q, (p - q) * A, "A"),
          st("Find $B$.", `B = ${m} - ${par(A)} = ${B}`),
          st("Multiply.", chain("AB", prod(A, B), A * B))
        ],
        ["Clear the fractions, then compare the two sides term by term.", `Without the fractions, the equation is $${m}x ${sg(n)} = A(x ${sg(-q)}) + B(x ${sg(-p)})$. The numbers in front of $x$ give $A + B = ${m}$. What do the constants give?`], { p, q, m, n });
    },
    check: (q) => ((q.m * q.p + q.n) / (q.p - q.q)) * ((q.m * q.q + q.n) / (q.q - q.p))
  },
  {
    id: "yearly-rate", skillId: "U5.S4", level: 6,
    // The rate must be compounded into a new period. Multiplying the percent, the natural shortcut, gives a wrong choice.
    make(rng) {
      const [pct, per, long, times] = rng.pick([[10, "6 months", "year", 2], [20, "6 months", "year", 2], [30, "6 months", "year", 2], [40, "6 months", "year", 2], [50, "6 months", "year", 2], [10, "4 months", "year", 3], [20, "4 months", "year", 3], [50, "4 months", "year", 3], [10, "12 hours", "day", 2], [20, "12 hours", "day", 2], [30, "12 hours", "day", 2], [10, "8 hours", "day", 3], [20, "8 hours", "day", 3], [10, "20 minutes", "hour", 3], [20, "20 minutes", "hour", 3], [40, "30 minutes", "hour", 2], [60, "30 minutes", "hour", 2]]) as [number, string, string, number];
      const grow = rng.next() < 0.5;
      const f = R(100 + (grow ? pct : -pct), 100);
      let g = R(1); for (let i = 0; i < times; i++) g = g.mul(f);
      const key = grow ? g.sub(1).mul(100) : R(1).sub(g).mul(100);
      const start = 50 * rng.int(3, 18);
      const [thing, unit] = rng.pick([["The number of cells in a sample", "cells"], ["The mass of a substance", "grams"], ["The number of users of a service", "users"]]) as [string, string];
      if (key.d !== 1n) return null;
      return mcq(rng, 6, `${thing} is modeled by a function that ${grow ? "increases" : "decreases"} by $${pct}\\%$ every ${per}. The initial value is $${start}$ ${unit}. By what percent does the value ${grow ? "increase" : "decrease"} each ${long}?`, key,
        [[pct * times, "successive_percent_add_trap", "Percent changes multiply; they do not add."], [pct, "exp_period_mult_vs_div", `This is the percent for each ${per}, not each ${long}.`], [g.mul(100), "growth_factor_vs_rate", "This is the percent of the starting value that results, not the percent change."], [f.mul(100), "+growth_factor_vs_rate", `This compares the value after one period of ${per} with the starting value. It is not a percent change.`]].filter(([v]) => val(v as number).cmp(R(0)) > 0) as Wrong,
        [
          st(`Write the factor for one period of ${per}.`, `1 ${grow ? "+" : "-"} ${pct / 100} = ${dec(Number(f.n), Number(f.d))}`),
          st(`There are ${times} periods in one ${long}, so raise the factor to that power.`, `(${dec(Number(f.n), Number(f.d))})^${times} = ${dec(Number(g.n), Number(g.d))}`),
          st("Compare with 1 to get the percent change.", `${grow ? `${dec(Number(g.n), Number(g.d))} - 1` : `1 - ${dec(Number(g.n), Number(g.d))}`} = ${dec(Number(key.n), 100)} = ${rs(key)}\\%`)
        ],
        [`How many times does the change happen in one ${long}?`, `After one period of ${per}, $${start}$ becomes $${start}(${dec(Number(f.n), Number(f.d))}) = ${dec(start * Number(f.n), Number(f.d))}$. Each new period multiplies by $${dec(Number(f.n), Number(f.d))}$ again.`], { pct, times, grow, start });
    },
    check: (q) => { let v = q.start; for (let i = 0; i < q.times; i++) v += (q.grow ? 1 : -1) * v * (q.pct / 100); return (Math.abs(v - q.start) / q.start) * 100; }
  },
  {
    id: "two-remainders", skillId: "U3.S6", level: 6,
    // Each fact about division becomes an equation, and the two equations form a system the question never mentions.
    make(rng) {
      const [a, b] = [rng.nonZeroInt(-6, 6), rng.nonZeroInt(-9, 9)];
      const [r, s] = [rng.nonZeroInt(-3, 3), rng.nonZeroInt(-3, 3)];
      const c = -(r ** 3 + a * r * r + b * r);
      const f = (x: number) => x ** 3 + a * x * x + b * x + c;
      if (c === 0 || Math.abs(c) > 30 || r === s || f(s) === 0 || r === -s) return null;
      const key = R(a + b);
      return spr(6, `The polynomial $x^3 + ax^2 + bx ${sg(c)}$, where $a$ and $b$ are constants, has $${r === 0 ? "x" : `x ${sg(-r)}`}$ as a factor. When the polynomial is divided by $x ${sg(-s)}$, the remainder is $${f(s)}$. What is the value of $a + b$?`, key,
        [[a, "wrong_target_quantity", "This is $a$ alone; the question asks for $a + b$."], [b, "wrong_target_quantity", "This is $b$ alone; the question asks for $a + b$."]],
        [
          st(`A factor of $x ${sg(-r)}$ means the value at $x = ${r}$ is 0.`, `${par(r)}^3 + a${wrap(r)}^2 + b${wrap(r)} ${sg(c)} = 0`),
          st("Simplify.", `${polyLatex([r * r, 0], "a")} ${plus(r, "b")} = ${-c - r ** 3}`),
          st(`The remainder is the value at $x = ${s}$.`, `${par(s)}^3 + a${wrap(s)}^2 + b${wrap(s)} ${sg(c)} = ${f(s)}`),
          st("Simplify.", `${polyLatex([s * s, 0], "a")} ${plus(s, "b")} = ${f(s) - c - s ** 3}`),
          st(r === 1 ? `Divide the second equation by $${s}$, so both have $b$ alone.` : s === 1 ? `Divide the first equation by $${r}$, so both have $b$ alone.` : `Divide the first equation by $${r}$ and the second by $${s}$, so both have $b$ alone.`, `${co(r, "a")} + b = ${r * a + b},\\quad ${co(s, "a")} + b = ${s * a + b}`),
          st("Subtract the second equation from the first. The $b$ terms cancel.", `${co(r - s, "a")} = ${r * a + b} - ${par(s * a + b)} = ${(r - s) * a}`),
          ...div(r - s, (r - s) * a, "a"),
          st("Find $b$.", `b = ${r * a + b} ${r < 0 ? "+" : "-"} ${Math.abs(r) === 1 ? par(a) : `${Math.abs(r)}(${a})`} = ${b}`),
          st("Add.", `a + b = ${a} + ${par(b)} = ${a + b}`)
        ],
        ["What is the value of the polynomial when a factor equals 0?", `Put $${r}$ in for $x$ and set the result equal to $0$. Then put $${s}$ in for $x$ and set the result equal to $${f(s)}$. That gives two equations in $a$ and $b$.`], { r, s, c, rem: f(s) });
    },
    check: (q) => { for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if (q.r ** 3 + a * q.r ** 2 + b * q.r + q.c === 0 && q.s ** 3 + a * q.s ** 2 + b * q.s + q.c === q.rem) return a + b; return NaN; }
  },
  {
    id: "related-solutions", skillId: "U4.S3", level: 6,
    // Neither solution is given. The student combines the relationship with the sum of the solutions, then uses the product.
    make(rng) {
      const [a, n, r] = [rng.int(2, 6), rng.int(2, 5), rng.nonZeroInt(-6, 6)];
      const key = R(a * n * r * r);
      const B = -a * (n + 1) * r;
      return spr(6, `In the equation $${polyLatex([a, B, 0])} + c = 0$, $c$ is a constant. One solution to the equation is $${n}$ times the other solution. What is the value of $c$?`, key,
        [[n * r * r, "vieta_forgot_divide_a", "This is the product of the solutions; multiply by the leading coefficient to get $c$."], [r, "wrong_target_quantity", "This is one of the solutions, not $c$."], [n * r, "wrong_target_quantity", "This is one of the solutions, not $c$."]],
        [
          st(`Call the solutions $r$ and $${n}r$. Their sum is $-\\frac{b}{a}$.`, `r + ${n}r = -\\frac{${B}}{${a}} \\Rightarrow ${n + 1}r = ${(n + 1) * r}`),
          ...div(n + 1, (n + 1) * r, "r"),
          st("Find the other solution.", `${n}(${r}) = ${n * r}`),
          st("The product of the solutions is $\\frac{c}{a}$.", chain(`\\frac{c}{${a}}`, prod(r, n * r), n * r * r)),
          st(`Multiply both sides by ${a}.`, `c = ${a}(${n * r * r}) = ${rs(key)}`)
        ],
        ["Write both solutions with one variable, then use their sum.", `If one solution is $r$, the other is $${n}r$. Their sum is $${n + 1}r$, and the equation gives the sum as $-\\frac{${B}}{${a}}$.`], { a, B, n });
    },
    check: (q) => { const x = -q.B / (q.a * (q.n + 1)); return -(q.a * x * x + q.B * x); }
  },
  {
    id: "midpoint-chord", skillId: "U4.S7", level: 7,
    // The intersection points are messy. The question can be answered without finding them, by using the sum of the solutions.
    make(rng) {
      const [a, b, c, m, n] = [rng.pick([1, 1, 2, 3]), rng.nonZeroInt(-9, 9), rng.nonZeroInt(-9, 9), rng.nonZeroInt(-5, 5), rng.nonZeroInt(-9, 12)];
      const [B, C] = [b - m, c - n];
      const D = B * B - 4 * a * C;
      const mx = R(-B, 2 * a), key = mx.mul(m).add(n);
      if (D <= 0 || Number.isInteger(Math.sqrt(D)) || B === 0 || key.d !== 1n) return null;
      return mcq(rng, 7, `$$\\begin{aligned} y &= ${polyLatex([a, b, c])} \\\\ y &= ${polyLatex([m, n])} \\end{aligned}$$ In the $xy$-plane, the graphs of the given equations intersect at points $P$ and $Q$. What is the $y$-coordinate of the midpoint of segment $PQ$?`, key,
        [[mx, "wrong_coordinate_reported", "This is the $x$-coordinate of the midpoint."], [mx.mul(2 * m).add(n), "+midpoint_not_halved", "This uses the sum of the $x$-coordinates; the midpoint uses half of it."], [mx.neg().mul(m).add(n), "vieta_missing_negative", "The sum of the solutions is $-\\frac{b}{a}$; the negative sign was dropped."], [mx.mul(mx).mul(a).add(mx.mul(b)).add(c), "+wrong_point_read", "The midpoint of $PQ$ is on the line, not on the parabola."], [n, "+wrong_point_read", "This is the $y$-intercept of the line."]],
        [
          st("Set the expressions equal.", `${polyLatex([a, b, c])} = ${polyLatex([m, n])}`),
          st("Collect terms on one side.", `${polyLatex([a, B, C])} = 0`),
          st("Find the sum of the solutions, $-\\frac{b}{a}$.", chain(`-\\frac{${B}}{${a}}`, tex(R(-B, a)))),
          st("The $x$-coordinate of the midpoint is half the sum.", `x = \\frac{1}{2}\\left(${tex(R(-B, a))}\\right) = ${tex(mx)}`),
          st("The midpoint lies on the line, so use the line's equation.", `y = ${chain(`${m === 1 ? tex(mx) : co(m, `\\left(${tex(mx)}\\right)`)} ${sg(n)}`, `${tex(mx.mul(m))} ${sg(n)}`, rs(key))}`)
        ],
        ["You need only the average of the two $x$-coordinates. How can you find it without solving?", `Set the two expressions for $y$ equal and collect terms: $${polyLatex([a, B, C])} = 0$. The sum of its solutions is $-\\frac{b}{a}$, and the average is half of that.`], { a, b, c, m, n });
    },
    check: (q) => { const B = q.b - q.m, D = Math.sqrt(B * B - 4 * q.a * (q.c - q.n)); const xs = [(-B + D) / (2 * q.a), (-B - D) / (2 * q.a)]; return (xs.map((x) => q.a * x * x + q.b * x + q.c).reduce((s, y) => s + y, 0)) / 2; }
  },
  /* ---------- Problem-Solving and Data Analysis ---------- */
  {
    id: "greatest-mean", skillId: "U7.S2", level: 6,
    // The exact values are hidden. The student must place every value at the top of its interval and notice that the endpoint itself is not included.
    make(rng) {
      const w = rng.pick([4, 10, 20]), lo = w * rng.int(0, 6);
      const f = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const n = f.reduce((s, x) => s + x, 0);
      const S = f.reduce((s, x, i) => s + x * (lo + i * w), 0);
      if (S % n !== 0 || n < 10) return null;
      const low = S / n, key = R(low + w - 1);
      const what = rng.pick(["number of pages in each of the chapters of a book", "number of visitors to a museum on each of several days", "number of points a team scored in each of its games", "number of orders a bakery filled on each of several days"]);
      return mcq(rng, 6, `The table summarizes a data set that gives the ${what}. All values in the data set are integers. What is the greatest possible mean of the data set?`, key,
        [[low + w, "+grouped_data_bounds", "The upper end of each interval is not included."], [low, "wrong_target_quantity", "This is the least possible mean."], [R(2 * low + w, 2), "+grouped_data_bounds", "This uses the middle of each interval, which estimates the mean."], [lo + 4 * w - 1, "+grouped_data_bounds", "This is the greatest possible single value, not the greatest possible mean."]],
        [
          st("Every value should be as large as its interval allows.", [0, 1, 2, 3].map((i) => lo + (i + 1) * w - 1).join(",\\ ")),
          st("Multiply each value by its frequency and add.", `${f.map((x, i) => `${x} \\cdot ${lo + (i + 1) * w - 1}`).join(" + ")} = ${f.map((x, i) => x * (lo + (i + 1) * w - 1)).join(" + ")} = ${(low + w - 1) * n}`),
          st("Add the frequencies to get the number of values.", `${f.join(" + ")} = ${n}`),
          st("Divide to get the mean.", `\\frac{${(low + w - 1) * n}}{${n}} = ${rs(key)}`)
        ],
        ["What is the largest integer in each interval?", `Every value in the first interval can be as large as $${lo + w - 1}$, and the frequency there is ${f[0]}. Use the top integer of each interval in the same way.`], { lo, w, f }, "", visualTable(["Interval", "Frequency"], f.map((x, i) => [`At least ${lo + i * w} but less than ${lo + (i + 1) * w}`, String(x)])));
    },
    check: (q) => { const all: number[] = []; q.f.forEach((k: number, i: number) => { for (let j = 0; j < k; j++) all.push(q.lo + (i + 1) * q.w - 1); }); return all.reduce((s, x) => s + x, 0) / all.length; }
  },
  {
    id: "largest-value", skillId: "U7.S2", level: 7,
    // To make one value as large as possible, every other value must be as small as the median and the word "different" allow.
    make(rng) {
      const n = rng.pick([5, 7]), med = rng.int(6, 20), mean = med + rng.int(1, 12), min = rng.int(1, 3);
      const half = (n - 1) / 2;
      let used = med; for (let i = 0; i < half; i++) used += min + i; for (let i = 1; i < half; i++) used += med + i;
      const key = n * mean - used;
      if (min + half - 1 >= med || key <= med + half) return null;
      const same = n * mean - (med * half + min * half);
      const thing = rng.pick(["employees completed", "students read", "volunteers packed", "runners finished"]);
      const noun: Record<string, string> = { "employees completed": "projects", "students read": "books", "volunteers packed": "boxes", "runners finished": "races" };
      const word = n === 5 ? "Five" : "Seven";
      return mcq(rng, 7, `${word} ${thing} different numbers of ${noun[thing]} last year. The least number was $${min}$, the median was $${med}$, and the mean was $${mean}$. What is the greatest possible number of ${noun[thing]} for one of them?`, R(key),
        [[same, "+one_condition_only", "The numbers are all different, so the smaller values cannot repeat."], [n * mean - med * half - (half * (2 * min + half - 1)) / 2, "+one_condition_only", `The values above the median must be greater than $${med}$ and different from each other.`], [used, "wrong_target_quantity", "This is the total of all the other values."], [key - (half - 1), "+extreme_value_not_pushed", "The values above the median do not need to be that large."], [mean * 2 - min, "+mean_total_missed", "The mean is not halfway between the least and greatest values."]],
        [
          st("Find the total.", `${n}(${mean}) = ${n * mean}`),
          st("Make the values below the median as small as possible.", Array.from({ length: half }, (_, i) => min + i).join(",\\ ")),
          st("Use the median, then the smallest different values above it.", Array.from({ length: half }, (_, i) => med + i).join(",\\ ")),
          st("Add those values.", `${[...Array.from({ length: half }, (_, i) => min + i), ...Array.from({ length: half }, (_, i) => med + i)].join(" + ")} = ${used}`),
          st("The rest of the total is the greatest value.", `${n * mean} - ${used} = ${key}`)
        ],
        ["To make one value as large as possible, what should the others be?", `All ${n} numbers add to $${n}(${mean})$. The least is ${min} and the median is ${med}. Choose the smallest different numbers you can for the others.`], { n, med, mean, min });
    },
    check: (q) => {
      // Search every allowed set for the largest value.
      let best = NaN; const total = q.n * q.mean, half = (q.n - 1) / 2;
      const go = (k: number, last: number, sum: number): void => {
        if (k === q.n - 1) { const x = total - sum; if (x > last && !(best >= x)) best = x; return; }
        if (k === half) return go(k + 1, q.med, sum + q.med);
        const top = k < half ? q.med - half + k : q.med + (k - half) + 3;
        for (let v = last + 1; v <= top; v++) go(k + 1, v, sum + v);
      };
      go(1, q.min, q.min); return best;
    }
  },
  {
    id: "group-size", skillId: "U7.S1", level: 6,
    // The unknown is a number of people, not a value, and it appears on both sides of the equation.
    make(rng) {
      // The two groups balance around the combined mean: n(m1 - T) = x(T - m2).
      const [u, v, k, j] = [rng.int(1, 8), rng.int(1, 8), rng.int(2, 8), rng.pick([1, 1, 2, -1, -1, -2])];
      const [n, x, T] = [u * k, v * k, rng.int(58, 88)];
      const [m1, m2] = [T + v * j, T - u * j];
      const tot = R(T);
      if (u === v || n < 6 || n > 40 || x < 4 || x > 40 || Math.abs(m1 - m2) < 5 || Math.max(m1, m2) > 98 || Math.min(m1, m2) < 45) return null;
      const [ctx, group] = rng.pick([["test score", "students"], ["heart rate, in beats per minute,", "patients"], ["typing speed, in words per minute,", "employees"]]) as [string, string];
      return spr(6, `The mean ${ctx} of $${n}$ ${group} in group A is $${m1}$. The mean ${ctx} of the ${group} in group B is $${m2}$. The mean ${ctx} of all the ${group} in the two groups is $${rs(tot)}$. How many ${group} are in group B?`, R(x),
        [[n + x, "wrong_target_quantity", "This is the number in both groups together."], [n, "combined_dataset_median_bound", "The groups would be the same size only if the combined mean were halfway between the two means."]],
        [
          st(`Let $x$ be the number of ${group} in group B. Write each total as mean times number.`, `${n}(${m1}) + ${m2}x = ${rs(tot)}(${n} + x)`),
          st("Expand.", `${n * m1} + ${m2}x = ${T * n} + ${rs(tot)}x`),
          st("Collect the $x$ terms on one side and the numbers on the other.", m2 < T ? `${n * m1} - ${T * n} = ${T}x - ${m2}x \\Rightarrow ${n * (m1 - T)} = ${co(T - m2)}` : `${m2}x - ${T}x = ${T * n} - ${n * m1} \\Rightarrow ${co(m2 - T)} = ${n * (T - m1)}`),
          ...div(Math.abs(T - m2), Math.abs(n * (m1 - T)))
        ],
        ["A total is the mean times the number of values.", `The total for group A is $${n}(${m1}) = ${n * m1}$, and the total for group B is $${m2}x$. Both groups together have $${n} + x$ ${group} with a mean of ${T}.`], { n, m1, m2, T: Number(tot.n) });
    },
    check: (q) => { for (let x = 1; x < 500; x++) if (q.n * q.m1 + x * q.m2 === q.T * (q.n + x)) return x; return NaN; }
  },
  {
    id: "missing-percent", skillId: "U6.S4", level: 6,
    // The second percent applies to a changed amount, so adding or subtracting the percents gives a wrong answer.
    make(rng) {
      const up = rng.pick([20, 25, 40, 50, 60, 75, 100, 150]), down = rng.int(4, 70);
      const net = R((100 + up) * (100 - down), 100).sub(100);
      if (net.d !== 1n || net.eq(0)) return null;
      const n = Number(net.n);
      const [who, q] = rng.pick([["A store", "price of a jacket"], ["A farm", "price of a crate of apples"], ["A company", "price of a printer"], ["A museum", "price of a yearly pass"]]) as [string, string];
      return spr(6, `${who} increased the ${q} by $${up}\\%$ and later decreased the new price by $p\\%$. The final price was $${Math.abs(n)}\\%$ ${n > 0 ? "greater" : "less"} than the original price. What is the value of $p$?`, R(down),
        [[up - n, "successive_percent_add_trap", "The second percent is taken from the increased price, so the percents cannot be subtracted."], [100 - down, "percent_of_vs_greater_than", "This is the percent of the price that remains, not the percent taken off."]],
        [
          st("Use 100 for the original price, and find the increased price.", `100 + ${up} = ${100 + up}`),
          st("Find the final price.", `100 ${sg(n)} = ${100 + n}`),
          st("Find what part of the increased price is left.", `\\frac{${100 + n}}{${100 + up}} = ${(100 - down) / 100}`),
          st("Subtract from 1 to find the part taken off.", `1 - ${(100 - down) / 100} = ${down / 100} = ${down}\\%`),
          st("The question asks for the number in front of the percent sign.", `p = ${down}`)
        ],
        ["Choose 100 for the original price.", `If the original price is $\\$100$, it rises to $\\$${100 + up}$ and ends at $\\$${100 + n}$. What fraction of $\\$${100 + up}$ is left?`], { up, n });
    },
    check: (q) => { for (let p = 1; p < 100; p++) if ((100 + q.up) * (100 - p) === 100 * (100 + q.n)) return p; return NaN; }
  },
  {
    id: "reverse-condition", skillId: "U7.S4", level: 6,
    // The percents are given by group, but the question starts from the outcome, so the student must rebuild the counts.
    make(rng) {
      const [A, B] = [20 * rng.int(2, 15), 20 * rng.int(2, 15)];
      const [p, q] = [5 * rng.int(2, 18), 5 * rng.int(2, 18)];
      const [a, b] = [(A * p) / 100, (B * q) / 100];
      if (A === B || p === q) return null;
      const key = R(a, a + b);
      if (key.d > 60n) return null;
      const [place, g1, g2, did] = rng.pick([["A gym", "morning members", "evening members", "take a yoga class"], ["A company", "remote employees", "office employees", "speak a second language"], ["A school", "juniors", "seniors", "play a sport"]]) as [string, string, string, string];
      return spr(6, `${place} has $${A}$ ${g1} and $${B}$ ${g2}. Of the ${g1}, $${p}\\%$ ${did}. Of the ${g2}, $${q}\\%$ ${did}. If one of the people who ${did} is selected at random, what is the probability that this person is one of the ${g1}? (Express your answer as a decimal or fraction, not as a percent.)`, key,
        [[R(p, 100), "cond_prob_wrong_denom", `This is the probability that one of the ${g1} was chosen for the activity, not the reverse.`], [R(a, A + B), "cond_prob_wrong_denom", "Divide by the number of people in the activity, not by everyone."], [R(A, A + B), "cond_prob_wrong_denom", "This ignores who takes part in the activity."]],
        [
          st(`Find the number of ${g1} who ${did}.`, `${p / 100}(${A}) = ${a}`),
          st(`Find the number of ${g2} who ${did}.`, `${q / 100}(${B}) = ${b}`),
          st(`Add to find how many people ${did}.`, `${a} + ${b} = ${a + b}`),
          st(`Divide the number of ${g1} by that total.`, fracEq(a, a + b))
        ],
        ["Who are the possible people being selected?", `Find $${p}\\%$ of ${A} and $${q}\\%$ of ${B}. Only those people can be selected, so their total goes in the denominator.`], { A, B, p, q });
    },
    check: (q) => { const x = (q.A * q.p) / 100, y = (q.B * q.q) / 100; return 1 / (1 + y / x); }
  },
  /* ---------- Geometry and Trigonometry ---------- */
  {
    id: "inscribed-equilateral", skillId: "U8.S3", level: 6, unit: "\\sqrt{3}",
    // No side is given. The student must draw a radius, find a 30-60-90 triangle, and build the side from it.
    make(rng) {
      const r = 2 * rng.int(1, 15), ask = rng.pick(["area", "perimeter"] as const), given = rng.pick(["radius", "circumference", "area"] as const);
      const info = given === "radius" ? `a radius of $${r}$ units` : given === "circumference" ? `a circumference of $${2 * r}\\pi$ units` : `an area of $${r * r}\\pi$ square units`;
      const key = ask === "area" ? R(3 * r * r, 4) : R(3 * r);
      const wrong: Wrong = ask === "area"
        ? [[R(r * r, 4), "+special_triangle_ratio_swap", "This uses the radius as the side of the triangle."], [R(3 * r * r, 2), "+area_formula_slip", "The area of a triangle is half the base times the height."], [3 * r, "wrong_target_quantity", "This is the perimeter of the triangle."], [r * r, "+special_triangle_ratio_swap", "The height of the triangle is not the diameter; it is one and a half times the radius."]]
        : [[r, "wrong_target_quantity", "This is the length of one side."], [R(3 * r, 2), "+special_triangle_ratio_swap", "This uses half of each side."], [R(3 * r * r, 4), "wrong_target_quantity", "This is the area of the triangle."], [6 * r, "diameter_used_as_radius", "This uses the diameter in place of the radius."], [2 * r, "+figure_pieces_miscounted", "A triangle has three sides, and this counts only two."]];
      return mcq(rng, 6, `An equilateral triangle is inscribed in a circle with ${info}. What is the ${ask}, in ${ask === "area" ? "square units" : "units"}, of the triangle?`, key, wrong,
        [
          ...(given === "radius" ? [] : [st("Find the radius.", given === "circumference" ? `2\\pi r = ${2 * r}\\pi \\Rightarrow r = \\frac{${2 * r}}{2} = ${r}` : `\\pi r^2 = ${r * r}\\pi \\Rightarrow r = \\sqrt{${r * r}} = ${r}`)]),
          st("Draw a radius to one corner and a perpendicular from the center to a side. This makes a 30-60-90 triangle with hypotenuse equal to the radius. The longer leg is half of a side.", `\\frac{\\sqrt{3}}{2}(${r}) = ${co(r / 2, "\\sqrt{3}")}`),
          st("Double it for the side.", `s = 2(${co(r / 2, "\\sqrt{3}")}) = ${r}\\sqrt{3}`),
          ...(ask === "area" ? [st("Use the area of an equilateral triangle. Square the side first.", `(${r}\\sqrt{3})^2 = ${r * r}(3) = ${3 * r * r}`), st("Multiply.", `\\frac{\\sqrt{3}}{4}(${3 * r * r}) = ${tex(key)}\\sqrt{3}`)] : [st("Multiply by 3.", `3(${r}\\sqrt{3}) = ${3 * r}\\sqrt{3}`)])
        ],
        ["Draw a radius to a corner of the triangle. What special right triangle appears?", given === "radius" ? `The special right triangle has a hypotenuse of ${r}, the radius. Its longer leg is half of one side of the equilateral triangle.` : `First find the radius from $${given === "circumference" ? `2\\pi r = ${2 * r}\\pi` : `\\pi r^2 = ${r * r}\\pi`}$. The radius is the hypotenuse of the special right triangle, and the longer leg is half of one side.`], { r, ask, given }, "\\sqrt{3}");
    },
    check: (q) => { const p = [0, 1, 2].map((i) => [q.r * Math.cos((2 * Math.PI * i) / 3), q.r * Math.sin((2 * Math.PI * i) / 3)] as const); const s = Math.hypot(p[0]![0] - p[1]![0], p[0]![1] - p[1]![1]); const area = Math.abs(p[0]![0] * (p[1]![1] - p[2]![1]) + p[1]![0] * (p[2]![1] - p[0]![1]) + p[2]![0] * (p[0]![1] - p[1]![1])) / 2; return (q.ask === "area" ? area : 3 * s) / Math.sqrt(3); }
  },
  {
    id: "trapezoid-area", skillId: "U8.S3", level: 7,
    // The height and the slanted sides are both missing. The student must split the figure, use the perimeter, then use the Pythagorean theorem.
    make(rng) {
      const [x, y, z] = rng.pick(TRIPLES), k = rng.int(1, 4), swap = rng.next() < 0.5;
      const [leg, h, side] = swap ? [y * k, x * k, z * k] : [x * k, y * k, z * k];
      const b = rng.int(3, 24), B = b + 2 * leg;
      if (B > 90) return null;
      const key = R(((b + B) * h) / 2);
      return mcq(rng, 7, `In trapezoid $ABCD$, sides $AD$ and $BC$ are parallel and sides $AB$ and $CD$ have equal length. The length of $BC$ is $${b}$ units, the length of $AD$ is $${B}$ units, and the perimeter of the trapezoid is $${b + B + 2 * side}$ units. What is the area, in square units, of trapezoid $ABCD$?`, key,
        [[((b + B) * side) / 2, "pyramid_height_vs_slant", "This uses the slanted side as the height."], [(b + B) * h, "+area_formula_slip", "The area is half the sum of the parallel sides times the height."], [b * h, "wrong_target_quantity", "This is only the rectangle in the middle."], [leg * h, "wrong_target_quantity", "This is only the two triangles at the ends."], [B * h, "+figure_pieces_miscounted", "This is a rectangle as wide as the longer side."], [b * h + (leg * h) / 2, "+figure_pieces_miscounted", "There are two triangles, one at each end."]].filter(([v]) => Number.isInteger(v as number)) as Wrong,
        [
          st("Use the perimeter to find each slanted side.", `\\frac{${b + B + 2 * side} - ${b} - ${B}}{2} = \\frac{${2 * side}}{2} = ${side}`),
          st("Drop heights from $B$ and $C$. Each triangle at the end has this base.", `\\frac{${B} - ${b}}{2} = \\frac{${2 * leg}}{2} = ${leg}`),
          st("Use the Pythagorean theorem to find the height.", `h = \\sqrt{${side}^2 - ${leg}^2} = \\sqrt{${h * h}} = ${h}`),
          st("Find the area.", `\\frac{1}{2}(${b} + ${B})(${h}) = \\frac{1}{2}(${b + B})(${h}) = ${rs(key)}`)
        ],
        ["Drop two heights to split the figure into a rectangle and two right triangles.", `The two slanted sides are equal and add to $${b + B + 2 * side} - ${b} - ${B}$. The bases of the two triangles are equal and add to $${B} - ${b}$.`], { b, B, P: b + B + 2 * side });
    },
    check: (q) => { const s = (q.P - q.b - q.B) / 2; const t = (q.B - q.b) / 2; const ang = Math.acos(t / s); const pts = [[0, 0], [q.B, 0], [q.B - t, s * Math.sin(ang)], [t, s * Math.sin(ang)]]; let a = 0; pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % 4] as number[]; a += x1! * y2! - x2! * y1!; }); return Math.abs(a) / 2; }
  },
  {
    id: "two-tangents", skillId: "U9.S2", level: 6, unit: "\\pi",
    // The central angle is not given. It has to come from the four-sided figure made by two radii and two tangent lines.
    make(rng) {
      const ang = rng.pick([20, 30, 36, 40, 45, 50, 60, 70, 72, 80, 100, 108, 120, 135, 140, 150]), r = rng.int(3, 24);
      const key = R((180 - ang) * r, 180);
      if (key.d > 6n || key.eq(1)) return null;
      return mcq(rng, 6, `Lines $PA$ and $PB$ are tangent to a circle at points $A$ and $B$. The radius of the circle is $${r}$ units, and the measure of angle $APB$ is $${ang}^\\circ$. What is the length, in units, of minor arc $AB$?`, key,
        [[R(ang * r, 180), "inscribed_vs_central_half", "This uses angle $APB$ as the central angle."], [R((180 - ang) * r * r, 360), "wrong_target_quantity", "This is the area of the sector, not the length of the arc."], [R((180 + ang) * r, 180), "+minor_major_arc_mixup", "This is the longer arc from $A$ to $B$."], [R((180 - ang) * r, 360), "+circle_formula_mixup", "Arc length uses the full circumference, $2\\pi r$."]],
        [
          st("A tangent line is perpendicular to the radius at the point where it touches.", "\\angle OAP = \\angle OBP = 90^\\circ"),
          st("The angles of quadrilateral $OAPB$ add to $360^\\circ$.", `\\angle AOB = 360^\\circ - 90^\\circ - 90^\\circ - ${ang}^\\circ = ${180 - ang}^\\circ`),
          st("Find the circumference.", `2\\pi(${r}) = ${2 * r}\\pi`),
          st("The arc is that fraction of the circumference.", `\\frac{${180 - ang}}{360}\\cdot ${2 * r}\\pi = ${tex(R(180 - ang, 360))}\\cdot ${2 * r}\\pi = ${tex(key)}\\pi`)
        ],
        ["Draw the radii to $A$ and $B$. What are the angles of the four-sided figure?", `The angles at $A$ and $B$ are $90^\\circ$, and the angle at $P$ is $${ang}^\\circ$. All four angles add to $360^\\circ$, which gives the central angle of the arc.`], { ang, r }, "\\pi");
    },
    check: (q) => { const d = q.r / Math.sin((q.ang * Math.PI) / 360); return (2 * Math.acos(q.r / d) * q.r) / Math.PI; }
  },
  {
    id: "pyramid-surface", skillId: "U9.S3", level: 6,
    // The volume gives the height, but surface area needs the slant height, so there is a hidden right triangle in between.
    make(rng) {
      const [x, y, z] = rng.pick(TRIPLES), k = rng.int(1, 4), swap = rng.next() < 0.5;
      const [hs, h, sl] = swap ? [y * k, x * k, z * k] : [x * k, y * k, z * k];
      const s = 2 * hs, V = (s * s * h) / 3, SA = s * s + 2 * s * sl;
      if (!Number.isInteger(V) || SA > 99999 || V > 60000) return null;
      const u = rng.pick(["inches", "centimeters", "feet"]);
      return spr(6, `A right square pyramid has a volume of $${V}$ cubic ${u}. Each side of its base is $${s}$ ${u} long. What is the total surface area, in square ${u}, of the pyramid?`, R(SA),
        [[s * s + 2 * s * h, "pyramid_height_vs_slant", "The triangular faces use the slant height, not the height of the pyramid."], [2 * s * sl, "wrong_target_quantity", "This leaves out the base."]],
        [
          st("Use the volume to find the height.", `\\frac{1}{3}(${s})^2 h = ${V}`),
          st(`Multiply both sides by 3, and then divide by $${s}^2 = ${s * s}$.`, `h = \\frac{3(${V})}{${s * s}} = ${h}`),
          st("The slant height is the hypotenuse of a right triangle with legs the height and half the base side.", `\\sqrt{${h}^2 + ${hs}^2} = \\sqrt{${sl * sl}} = ${sl}`),
          st("Find the four triangular faces.", `4\\cdot\\frac{1}{2}(${s})(${sl}) = ${2 * s * sl}`),
          st("Find the base.", `${s}^2 = ${s * s}`),
          st("Add.", `${2 * s * sl} + ${s * s} = ${SA}`)
        ],
        ["What length do you need for the triangular faces?", `Find the height from $\\frac{1}{3}(${s})^2 h = ${V}$. The slant height is the hypotenuse of a right triangle with legs $h$ and $${hs}$, half of a base side.`], { s, V });
    },
    check: (q) => { const h = (3 * q.V) / (q.s * q.s); const c = Math.sqrt(q.s * q.s / 2 + h * h); const p = (3 * 0 + 2 * c + q.s) / 2; return q.s * q.s + 4 * Math.sqrt(p * (p - c) * (p - c) * (p - q.s)); }
  },
  {
    id: "altitude-trig", skillId: "U8.S4", level: 7,
    // Three similar triangles share the same angle. The student must use one ratio in the large triangle and again in a smaller one.
    make(rng) {
      const [x, y, z] = rng.pick(TRIPLES), swap = rng.next() < 0.5, k = rng.int(1, 6);
      const [o, a] = swap ? [y, x] : [x, y];
      const ask = rng.pick(["AD", "BD", "CD"] as const);
      const mult = rng.pick([z, 1]) * k;
      const BC = o * mult, AC = a * mult, AB = z * mult;
      const key = ask === "AD" ? R(AC * a, z) : ask === "BD" ? R(BC * o, z) : R(AC * o, z);
      if (key.eq(AC) || !fits(rs(key))) return null;
      return spr(7, `In triangle $ABC$, angle $C$ is a right angle and $\\sin A = \\frac{${o}}{${z}}$. The length of side $BC$ is $${BC}$ units. Point $D$ lies on side $AB$, and segment $CD$ is perpendicular to side $AB$. What is the length, in units, of segment $${ask}$?`, key,
        [[AB, "wrong_target_quantity", "This is the length of the whole hypotenuse $AB$."], [AC, "wrong_target_quantity", "This is the length of side $AC$."], [ask === "CD" ? R(AC * a, z) : R(AC * o, z), "trig_opp_adj_swap", ask === "CD" ? "This is $AD$; check which side is opposite angle $A$." : "This is $CD$, the height to the hypotenuse."]],
        [
          st("Find the hypotenuse of the large triangle.", `\\frac{${o}}{${z}} = \\frac{${BC}}{AB} \\Rightarrow AB = ${BC}\\cdot\\frac{${z}}{${o}} = ${AB}`),
          st("Use the Pythagorean theorem to find the other leg.", `AC = \\sqrt{${AB}^2 - ${BC}^2} = \\sqrt{${AC * AC}} = ${AC}`),
          ask === "BD" ? st("Angle $BCD$ equals angle $A$, so use the sine again in triangle $BCD$.", `BD = ${BC}\\cdot\\frac{${o}}{${z}} = ${tex(key)}`) : ask === "AD" ? st(`In right triangle $ACD$, segment $AD$ is next to angle $A$, so use the cosine. From the large triangle, $\\cos A = \\frac{AC}{AB} = \\frac{${a}}{${z}}$.`, `AD = ${AC}\\cdot\\frac{${a}}{${z}} = ${tex(key)}`) : st("In right triangle $ACD$, segment $CD$ is opposite angle $A$, so use the sine again.", `CD = ${AC}\\cdot\\frac{${o}}{${z}} = ${tex(key)}`)
        ],
        ["Triangle $ACD$ also has angle $A$ and a right angle.", `Start with the large triangle: $\\sin A = \\frac{BC}{AB}$, so $\\frac{${o}}{${z}} = \\frac{${BC}}{AB}$. Find $AB$, and then use the smaller triangle.`], { o, z, BC, ask });
    },
    check: (q) => { const A = Math.asin(q.o / q.z); const AB = q.BC / Math.sin(A), AC = Math.sqrt(AB * AB - q.BC * q.BC); const C = [AC * Math.cos(A), AC * Math.sin(A)]; return q.ask === "AD" ? C[0]! : q.ask === "BD" ? AB - C[0]! : C[1]!; }
  }
];

/** Prefix of `variant` on every question from this file. */
export const HARD_PREFIX = "hard-";
export const HARD_SKILLS: ReadonlySet<string> = new Set(HARD.map((h) => h.skillId));

/** One generator per skill, drawing among that skill's types. */
export const hardGen = (skillId: string): SkillGen => {
  const types = HARD.filter((h) => h.skillId === skillId);
  return {
    make(rng) {
      const type = rng.pick(types);
      const draft = sample<Draft>(() => type.make(rng), () => {
        // Fixed streams, so the fallback is the same question every time.
        let k = 0;
        return sample<Draft>(() => type.make(createRng(++k)), () => { throw new Error(`${type.id}: no draw in 200 tries`); });
      });
      return { ...draft, variant: `${HARD_PREFIX}${type.id}` };
    },
    verify: verifyHard
  };
};

const shown = (v: Rational, unit = ""): string => (unit && v.eq(1) ? unit : `${tex(v)}${unit}`);

function verifyHard(p: ProblemObject): boolean {
  const type = HARD.find((h) => `${HARD_PREFIX}${h.id}` === p.variant && h.skillId === p.skillId);
  if (!type) return false;
  const near = (v: Rational): boolean => {
    const got = type.check(metaOf(p).params), want = Number(v.n) / Number(v.d);
    return Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want));
  };
  if (p.itemType === "sat_spr") return near(Rational.parse(p.answer.canonical));
  const key = Rational.parse((p.answer.meta as { value: string }).value);
  return choiceIntegrity(p) && near(key) && p.choices?.find((c) => c.isCorrect)?.latex === shown(key, type.unit);
}
