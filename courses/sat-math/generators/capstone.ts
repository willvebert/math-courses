/**
 * Full problems for the 9.4 capstone: five level 6–7 types that mix topics, beside the five geometry types in
 * `test-math.ts`. They appear in practice and as one question on the Unit 9 check, never on any other test.
 */
import type { ProblemObject } from "@vdm/contracts";
import { createRng, type Rational, type Rng } from "@vdm/math-kernel";
import { mcq } from "./hard.ts";
import { R, choiceIntegrity, co, gcd, metaOf, par, polyLatex, sample, type Draft, type SkillGen } from "./kit.ts";
import { chain, sg, st } from "./kit2.ts";
import { u9s4Math } from "./test-math.ts";

interface FullType {
  id: string;
  make(rng: Rng): Draft | null;
  /** The answer by another method. */
  check(q: Record<string, any>): number;
}
type Wrong = Array<[Rational | number, string | null, string]>;
/** `c / a` with the sign in front, for a fraction in lowest terms. */
const fracOf = (c: number, a: number): string => `${c < 0 ? "-" : ""}\\frac{${Math.abs(c)}}{${a}}`;
const money = (n: number): string => `\\$${n}`;

const PLACES = [
  { who: "A campground", does: "rents", unit: "site", when: "per night", past: "rented", what: "from site rentals for one night" },
  { who: "A museum", does: "sells", unit: "ticket", when: "per day", past: "sold", what: "from ticket sales for one day" },
  { who: "A marina", does: "rents", unit: "kayak", when: "per day", past: "rented", what: "from kayak rentals for one day" }
] as const;

export const FULL_TYPES: readonly FullType[] = [
  {
    // Circle + system + discriminant. Both tangent lines exist; the condition on c picks one.
    id: "line-circle",
    make(rng) {
      const [m, t, h, k] = [rng.pick([2, 3, -2, -3]), rng.int(1, 3), rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6)];
      const r2 = t * t * (m * m + 1), mid = k - m * h, d = t * (m * m + 1);
      const [hi, lo] = [mid + d, mid - d];
      if (hi <= 0 || lo >= 0 || hi === -lo) return null;
      const wrong: Wrong = [
        [-lo, "circle_center_sign_flip", "This comes from the wrong signs for the center. Flip the signs inside the parentheses."],
        [mid + r2, "circle_radius_not_squared", "The right side of the circle's equation is $r^2$, not a distance to add."],
        [d, "+wrong_target_quantity", "This is the change in $c$ from the line through the center, not $c$ itself."],
        [hi - lo, "wrong_target_quantity", "This is the difference between the two possible values of $c$."]
      ];
      if (mid > 0) wrong.push([mid, "+tangent_condition_missed", "This line passes through the center of the circle, so it crosses the circle twice."]);
      const [a, b1, b0] = [m * m + 1, 2 * m, -2 * h - 2 * m * k];
      const q0 = h * h + k * k - r2;
      const mid1 = polyLatex([b1, b0], "c");
      return mcq(rng, 7, `In the $xy$-plane, the graph of $y = ${co(m)} + c$, where $c$ is a positive constant, is tangent to the circle with equation $(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${r2}$. What is the value of $c$?`, R(hi), wrong.filter(([v]) => Number(v) > 0),
        [
          st("Put the line's expression in place of $y$.", `(x ${sg(-h)})^2 + (${co(m)} + c ${sg(-k)})^2 = ${r2}`),
          st("Expand each square, keeping $c$ and the number beside it together.", `${polyLatex([1, -2 * h, h * h])} + ${m * m}x^2 ${sg(2 * m)}(c ${sg(-k)})x + (c ${sg(-k)})^2 = ${r2}`),
          st("Collect terms in $x$.", `${a}x^2 + (${mid1})x + (${polyLatex([1, -2 * k, q0], "c")}) = 0`),
          st("A tangent line meets the circle once, so the discriminant is 0.", `(${mid1})^2 - 4(${a})(${polyLatex([1, -2 * k, q0], "c")}) = 0`),
          st("Expand both products.", `(${polyLatex([b1 * b1, 2 * b1 * b0, b0 * b0], "c")}) - (${polyLatex([4 * a, -8 * a * k, 4 * a * q0], "c")}) = 0`),
          st("Combine like terms.", `${polyLatex([-4, 8 * mid, -4 * hi * lo], "c")} = 0`),
          st("Divide both sides by $-4$ and factor.", `${polyLatex([1, -2 * mid, hi * lo], "c")} = 0 \\Rightarrow (c ${sg(-hi)})(c ${sg(-lo)}) = 0`),
          st(`The solutions are ${hi} and $${lo}$. The question says $c$ is positive.`, `c = ${hi}`)
        ],
        ["Use substitution: put the line into the circle's equation to get a quadratic in $x$.", `Replacing $y$ gives $(x ${sg(-h)})^2 + (${co(m)} + c ${sg(-k)})^2 = ${r2}$. A tangent line gives exactly one solution. What must the discriminant equal?`], { m, h, k, r2 });
    },
    // The distance from the center to the line must equal the radius.
    check: (q) => q.k - q.m * q.h + Math.sqrt(q.r2 * (q.m * q.m + 1))
  },
  {
    // Vertex + x-intercepts + area.
    id: "parabola-triangle",
    make(rng) {
      const w = rng.int(2, 6), h = rng.int(w + 1, 15) * rng.pick([1, -1]);
      const key = h * h - w * w, area = w ** 3;
      const wrong: Wrong = [
        [h * h, "wrong_target_quantity", "With this value the vertex is on the $x$-axis, so there is no triangle."],
        [h * h + w * w, "equation_sign_slip", "A sign was lost when solving for $k$. With this value the vertex is above the $x$-axis, so the graph has no $x$-intercepts."],
        [h * h - w, "+graph_length_slip", "The height of the triangle is the square of half the base, not half the base."],
        [w * w, "wrong_target_quantity", "This is the height of the triangle, not $k$."],
        [h * h - area, "+graph_length_slip", "This uses the area as the height of the triangle."],
        [h * h - 4 * w * w, "+graph_length_slip", "The distance from the axis of symmetry to an $x$-intercept is half the base, not the whole base."]
      ];
      return mcq(rng, 7, `The graph of $y = ${polyLatex([1, -2 * h, 0])} + k$, where $k$ is a constant, intersects the $x$-axis at points $A$ and $B$ and has its vertex at point $V$. The area of triangle $ABV$ is $${area}$ square units. What is the value of $k$?`, R(key), wrong.filter(([v]) => Number(v) > 0),
        [
          st("Complete the square to find the vertex.", `y = (x ${sg(-h)})^2 + k - ${h * h} \\Rightarrow V(${h}, k - ${h * h})`),
          st("Let $w$ be the distance from the axis of symmetry to each $x$-intercept. At an intercept, $y = 0$.", `(x ${sg(-h)})^2 = ${h * h} - k \\Rightarrow w^2 = ${h * h} - k`),
          st("The base is $2w$. The height is the distance from $V$ to the $x$-axis, which is also $w^2$.", `\\frac{1}{2}(2w)(w^2) = w^3 = ${area}`),
          st("Take the cube root.", `w = \\sqrt[3]{${area}} = ${w}`),
          st("Put that value into the equation for $w^2$.", `${h * h} - k = ${w}^2 = ${w * w}`),
          st("Solve for $k$.", `k = ${h * h} - ${w * w} = ${key}`)
        ],
        ["Complete the square to find the vertex, then write the triangle's base and height in terms of $k$.", `The vertex is at $x = ${h}$. Call half the base $w$, so $\\frac{1}{2}(2w)(\\text{height}) = ${area}$. How is the height related to $w$?`], { h, area });
    },
    // Search every whole-number k for a triangle with the given area.
    check: (q) => { for (let k = -400; k < q.h * q.h; k++) { const root = Math.sqrt(q.h * q.h - k); if (Math.abs((2 * root * Math.abs(q.h * q.h - 2 * q.h * q.h + k)) / 2 - q.area) < 1e-9) return k; } return NaN; }
  },
  {
    // Word problem + quadratic + maximum value.
    id: "greatest-revenue",
    make(rng) {
      const [d, u, n] = [rng.int(2, 6), rng.pick([1, 2, 3, 5]), rng.int(2, 8)];
      const start = u * rng.int(6, 25), P = start, N = d * (P / u + 2 * n);
      const key = (N - d * n) * (P + u * n);
      if (P < 10 || P > 80 || N > 400 || u * n > 0.8 * P) return null;
      const p = rng.pick(PLACES);
      const wrong: Wrong = [
        [N * P, "wrong_target_quantity", "This is the revenue at the starting price."],
        [(N - d) * (P + u), "+wrong_target_quantity", "This is the revenue after only one price increase."],
        [(N - d * n) * P, "+one_condition_only", `This lowers the number of ${p.unit}s but does not raise the price.`],
        [N * (P + u * n), "+one_condition_only", `This raises the price but does not lower the number of ${p.unit}s.`],
        [(N + d * n) * (P + u * n), "+increase_decrease_flip", `The number of ${p.unit}s goes down when the price goes up, so subtract.`],
        [(N - n) * (P + u * n), "+word_rate_vs_fixed_swap", `Each increase lowers the number of ${p.unit}s by $${d}$, not by 1.`]
      ];
      return mcq(rng, 7, `${p.who} ${p.does} $${N}$ ${p.unit}s ${p.when} when the price is $${money(P)}$ per ${p.unit}. For each $${money(u)}$ increase in the price, $${d}$ fewer ${p.unit}s are ${p.past}. What is the greatest possible revenue, in dollars, ${p.what}?`, R(key), wrong,
        [
          st(`Let $n$ be the number of $${money(u)}$ increases. Revenue is the number of ${p.unit}s times the price.`, `R = (${N} - ${d}n)(${P} + ${co(u, "n")})`),
          st("Find where the first factor is 0.", `${N} - ${d}n = 0 \\Rightarrow n = \\frac{${N}}{${d}} = ${N / d}`),
          st("Find where the second factor is 0.", `${P} + ${co(u, "n")} = 0 \\Rightarrow n = ${chain(...(u === 1 ? [] : [`\\frac{${-P}}{${u}}`]), -P / u)}`),
          st("The graph opens down, so the greatest value is halfway between the zeros.", `n = \\frac{${N / d} + (${-P / u})}{2} = \\frac{${2 * n}}{2} = ${n}`),
          st(`Find the number of ${p.unit}s and the price after ${n} increases.`, `${N} - ${d}(${n}) = ${N - d * n},\\quad ${P} + ${u === 1 ? n : `${u}(${n})`} = ${P + u * n}`),
          st("Multiply to find the revenue.", `(${N - d * n})(${P + u * n}) = ${key}`)
        ],
        [`Write the revenue as a quadratic: (number of ${p.unit}s)(price), both in terms of the number of increases.`, `After $n$ increases, the price is $${P} + ${co(u, "n")}$ and the number of ${p.unit}s is $${N} - ${d}n$. Find the two values of $n$ that make the revenue 0. The greatest revenue is halfway between them.`], { N, P, d, u });
    },
    check: (q) => { let best = 0; for (let n = 0; n * q.d <= q.N; n++) best = Math.max(best, (q.N - q.d * n) * (q.P + q.u * n)); return best; }
  },
  {
    // Expanding + matching coefficients + a second unknown.
    id: "match-coefficients",
    make(rng) {
      const [a, p, q, e] = [rng.int(2, 5), rng.nonZeroInt(-7, 7), rng.nonZeroInt(-6, 7), rng.int(2, 7)];
      const s = a * q + p, key = a * e + p * q;
      if (Math.abs(p) === 1 || gcd(a, Math.abs(p)) > 1 || s === 0 || key === 0) return null;
      const wrong: Wrong = [
        [p * q, "binomial_cross_terms", `This leaves out $${co(a)} \\cdot ${e}$, the other product that gives an $x$ term.`],
        [a * e, "binomial_cross_terms", `This leaves out $${par(p)} \\cdot qx$, the other product that gives an $x$ term.`],
        [a * e - p * q, "+binomial_cross_terms", "The two products are added. Check the sign of the second one."],
        [q, "wrong_target_quantity", "This is the value of $q$, not $r$."],
        [p * q + e, "+binomial_cross_terms", `The first product is $${co(a)} \\cdot ${e}$, so multiply $${e}$ by $${a}$.`],
        [a * (e + p * q), "+binomial_cross_terms", `Only the first product includes $${a}$. The second is $${par(p)} \\cdot qx$.`],
        [a * e + p * s, "wrong_target_quantity", `Use the value of $q$, not $${s}$, the number in front of $x^2$.`]
      ];
      return mcq(rng, 6, `The equation $$(${co(a)} ${sg(p)})(x^2 + qx + ${e}) = ${polyLatex([a, s, 0, 0])} + rx ${sg(p * e)}$$ is true for all values of $x$, where $q$ and $r$ are constants. What is the value of $r$?`, R(key), wrong,
        [
          st("Match the $x^2$ terms.", `${co(a, "q")} ${sg(p)} = ${s}`),
          st("Solve for $q$.", `${co(a, "q")} = ${s} ${sg(-p)} = ${a * q} \\Rightarrow q = ${q}`),
          st(`Match the $x$ terms. They come from $${co(a)} \\cdot ${e}$ and $${par(p)} \\cdot qx$.`, `r = ${a} \\cdot ${e} + ${par(p)}q`),
          st("Use the value of $q$.", `r = ${a * e} + ${par(p)}(${q}) = ${a * e} ${sg(p * q)} = ${key}`)
        ],
        ["Expand the left side and match coefficients: the two sides must have the same number in front of each power of $x$.", `On the left side, $${co(a)} \\cdot qx$ and $${par(p)} \\cdot x^2$ are the products that give $x^2$ terms. Set $${co(a, "q")} ${sg(p)}$ equal to $${s}$ to find $q$ first.`], { a, p, e, s });
    },
    // Two values of x are enough to solve for q and r.
    check: (q) => { const at = (x: number) => ({ l: (q.a * x + q.p) * (x * x + q.e), m: (q.a * x + q.p) * x, r: q.a * x ** 3 + q.s * x * x + q.p * q.e }); const [A, B] = [at(1), at(2)]; const Q = (2 * (A.r - A.l) - (B.r - B.l)) / (2 * A.m - B.m); return A.l + Q * A.m - A.r; }
  },
  {
    // Sum and product of solutions + an identity.
    id: "sum-of-squares",
    make(rng) {
      const [a, S, c] = [rng.int(2, 5), rng.nonZeroInt(-9, 9), rng.nonZeroInt(-30, 30)];
      const D = a * a * S * S - 4 * a * c;
      if (D <= 0 || Number.isInteger(Math.sqrt(D)) || gcd(a, c) > 1 || (2 * c) % a !== 0 || Math.abs(S) < 2) return null;
      const key = S * S - (2 * c) / a;
      const wrong: Wrong = [
        [S * S, "freshman_dream_square", "$(p + q)^2$ is not $p^2 + q^2$. Subtract $2pq$."],
        [S * S + (2 * c) / a, "+freshman_dream_square", "Subtract $2pq$ from $(p + q)^2$ instead of adding it."],
        [S * S - 2 * c, "vieta_forgot_divide_a", "The product of the solutions is $\\frac{c}{a}$, so divide by the leading coefficient."],
        [a * a * S * S - 2 * c, "vieta_forgot_divide_a", "The sum of the solutions is $-\\frac{b}{a}$, so divide by the leading coefficient."],
        [S * S + 2 * c, "vieta_forgot_divide_a", "Divide $c$ by the leading coefficient to get the product, and then subtract $2pq$."],
        [S * S - (4 * c) / a, "wrong_target_quantity", "This is $(p - q)^2$, not $p^2 + q^2$."]
      ];
      return mcq(rng, 6, `The solutions to $${polyLatex([a, -a * S, c])} = 0$ are $p$ and $q$. What is the value of $p^2 + q^2$?`, R(key), wrong.filter(([v]) => Number(v) > 0),
        [
          st("The sum of the solutions is $-\\frac{b}{a}$, and the product is $\\frac{c}{a}$.", `p + q = -\\frac{${-a * S}}{${a}} = ${S},\\quad pq = ${fracOf(c, a)}`),
          st("Expand the square of the sum.", `(p + q)^2 = p^2 + 2pq + q^2`),
          st("Subtract $2pq$ from both sides.", `p^2 + q^2 = (p + q)^2 - 2pq`),
          st("Find $2pq$.", `2pq = 2\\left(${fracOf(c, a)}\\right) = ${(2 * c) / a}`),
          st("Put in the numbers.", `p^2 + q^2 = ${par(S)}^2 - ${par((2 * c) / a)} = ${S * S} ${sg((-2 * c) / a)} = ${key}`)
        ],
        ["Use the sum and product of the solutions. You don't need to find $p$ and $q$.", `Here $p + q = -\\frac{${-a * S}}{${a}}$ and $pq = ${fracOf(c, a)}$. Expand $(p + q)^2$. What must you subtract to leave $p^2 + q^2$?`], { a, S, c });
    },
    check: (q) => { const r = Math.sqrt(q.a * q.a * q.S * q.S - 4 * q.a * q.c); return ((q.a * q.S + r) / (2 * q.a)) ** 2 + ((q.a * q.S - r) / (2 * q.a)) ** 2; }
  }
];

const PREFIX = "math-";
const typeOf = (variant: string | null | undefined): FullType | undefined => FULL_TYPES.find((t) => `${PREFIX}${t.id}` === variant);

/** Full problems: the five types above and the five geometry types, each equally likely. */
export const u9s4Full: SkillGen = {
  make(rng, surface) {
    const i = rng.int(0, FULL_TYPES.length * 2 - 1);
    const type = FULL_TYPES[i];
    if (!type) return u9s4Math.make(rng, surface);
    const draft = sample<Draft>(() => type.make(rng), () => {
      // Fixed streams, so the fallback is the same question every time.
      let k = 0;
      return sample<Draft>(() => type.make(createRng(++k)), () => { throw new Error(`${type.id}: no draw in 200 tries`); });
    });
    return { ...draft, variant: `${PREFIX}${type.id}` };
  },
  verify(p: ProblemObject) {
    const marked = p.choices?.find((c) => c.isCorrect)?.latex?.replace(/\s+/g, "").toLowerCase();
    if (marked === undefined || marked !== (p.answer.meta as { keyText: string }).keyText) return false;
    const type = typeOf(p.variant);
    if (!type) return u9s4Math.verify(p);
    const got = type.check(metaOf(p).params);
    return choiceIntegrity(p) && Math.abs(got - Number((p.answer.meta as { value: string }).value)) < 1e-6 * Math.max(1, Math.abs(got));
  }
};
