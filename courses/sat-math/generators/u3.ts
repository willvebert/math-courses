/** Unit 3 generators: equivalent expressions, exponents, radical equations, literal equations, zeros, rationals. */
import { Rational } from "@vdm/math-kernel";
import { co, par, factorOf, R, agreeAt, choiceIntegrity, faded, fits, gcd, lin, metaOf, numeric, pickDistinct, polyLatex, rs, sample, valueAt, type Draft, type SkillGen } from "./kit.ts";

const PROBES = [-3, -2, -1, 1, 2, 3, 4, 5, 7];

/** Exactly one choice equals the stem expression at every probe point; the rest differ somewhere. */
function onlyKeyEquivalent(p: import("@vdm/contracts").ProblemObject, stem: string, name = "x", exclude: number | null = null): boolean {
  let same = 0;
  const probes = PROBES.filter((v) => v !== exclude);
  for (const c of p.choices ?? []) {
    const eq = agreeAt(stem, c.latex ?? "", name, probes);
    if (eq) same++;
    if (eq !== c.isCorrect) return false;
  }
  return same === 1 && choiceIntegrity(p);
}

/* ---------- U3.S1 · polynomial operations & factoring ---------- */

export const u3s1: SkillGen = {
  make(rng) {
    const variant = rng.pick(["square", "diff", "neg"] as const);
    if (variant === "square") {
      const a = rng.int(1, 4);
      const b = rng.nonZeroInt(-7, 7);
      const stem = `(${lin(a, b)})^2`;
      return {
        stem: `Which expression is equivalent to $${stem}$?`,
        variant,
        band: 2,
        answer: polyLatex([a * a, 2 * a * b, b * b]),
        choices: {
          key: { latex: polyLatex([a * a, 2 * a * b, b * b]) },
          wrong: [
            { latex: polyLatex([a * a, 0, b * b]), tag: "freshman_dream_square", fb: "Squaring a binomial leaves a middle term: $(p+q)^2 = p^2 + 2pq + q^2$." },
            { latex: polyLatex([a, 2 * a * b, b * b]), tag: "freshman_dream_square", fb: "Square the coefficient of $x$ too." },
            { latex: polyLatex([a * a, -2 * a * b, b * b]), tag: "neg_distrib_drop", fb: "Check the sign of the middle term." },
            { latex: polyLatex([a * a, a * b, b * b]), tag: "freshman_dream_square", fb: "The middle term is twice the product." }
          ]
        },
        steps: [{ latex: `(${lin(a, b)})^2 = ${polyLatex([a * a, 2 * a * b, b * b])}`, annotation: "Expand with the square of a binomial." }],
        hints: ["Do not distribute the exponent across addition."],
        params: { variant, stem }
      };
    }
    if (variant === "diff") {
      const a = rng.int(1, 6);
      const b = rng.int(2, 9);
      const stem = polyLatex([a * a, 0, -(b * b)]);
      return {
        stem: `Which expression is equivalent to $${stem}$?`,
        variant,
        band: 2,
        answer: `(${lin(a, -b)})(${lin(a, b)})`,
        choices: {
          key: { latex: `(${lin(a, -b)})(${lin(a, b)})` },
          wrong: [
            { latex: `(${lin(a, -b)})^2`, tag: "freshman_dream_square", fb: "That expands with a middle term; a difference of squares has none." },
            { latex: `(${lin(a, b)})^2`, tag: "freshman_dream_square", fb: "That expands with a middle term." },
            { latex: `(${lin(a * a, -b)})(x + ${b})`, tag: null, fb: "Expand to check." },
            { latex: `(${lin(a, -b * b)})(${lin(a, 1)})`, tag: null, fb: "Expand to check." }
          ]
        },
        steps: [{ latex: `${stem} = (${lin(a, -b)})(${lin(a, b)})`, annotation: "A difference of squares factors as a sum times a difference." }],
        hints: ["Is each term a perfect square?"],
        params: { variant, stem }
      };
    }
    const [p1, q1, r1] = [rng.int(1, 6), rng.nonZeroInt(-8, 8), rng.nonZeroInt(-9, 9)];
    const [p2, q2, r2] = [rng.int(1, 5), rng.nonZeroInt(-8, 8), rng.nonZeroInt(-9, 9)];
    const stem = `(${polyLatex([p1, q1, r1])}) - (${polyLatex([p2, q2, r2])})`;
    return {
      stem: `Which expression is equivalent to $${stem}$?`,
      variant,
      band: 1,
      answer: polyLatex([p1 - p2, q1 - q2, r1 - r2]),
      choices: {
        key: { latex: polyLatex([p1 - p2, q1 - q2, r1 - r2]) },
        wrong: [
          { latex: polyLatex([p1 - p2, q1 + q2, r1 + r2]), tag: "neg_distrib_drop", fb: "Distribute the minus sign to every term of the second polynomial." },
          { latex: polyLatex([p1 - p2, q1 - q2, r1 + r2]), tag: "neg_distrib_drop", fb: "The minus sign also applies to the constant." },
          { latex: polyLatex([p1 + p2, q1 + q2, r1 + r2]), tag: "neg_distrib_drop", fb: "That adds the polynomials." },
          { latex: polyLatex([p1 - p2, q1 + q2, r1 - r2]), tag: "neg_distrib_drop", fb: "The minus sign also applies to the $x$ term." }
        ]
      },
      steps: [{ annotation: "Distribute the minus sign, then combine like terms." }],
      hints: ["Change every sign inside the second parentheses."],
      params: { variant, stem }
    };
  },
  verify(p) {
    return onlyKeyEquivalent(p, metaOf(p).params.stem as string);
  }
};

/* ---------- U3.S2 · equivalent expressions: identities & overlap ---------- */

export const u3s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["identity", "hole"] as const);
    if (variant === "identity") {
      return sample<Draft>(
        () => {
          const [a, c] = [rng.int(1, 4), rng.int(1, 4)];
          const [b, d] = [rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6)];
          const k = a * d + b * c;
          if (k === 0) return null;
          return {
            stem: `The equation $(${lin(a, b)})(${lin(c, d)}) = ${co(a * c, "x^2")} + kx ${b * d < 0 ? "-" : "+"} ${Math.abs(b * d)}$ is true for all values of $x$, where $k$ is a constant. What is the value of $k$?`,
            variant,
            band: 4,
            answer: String(k),
            choices: numeric(R(k), [
              [a * c + b * d, "desmos_regression_nonzero_residual", "Check with a list identity: the residual must be zero for every $x$."],
              [a * d - b * c, null, "Both cross terms add."],
              [k + 2, null, "Expand and collect the $x$ terms."],
              [-k, null, "Check the sign."],
              [b * d, null, "That is the constant term."],
              [k - 2, null, "Expand and collect the $x$ terms."],
              [2 * k, null, "Expand and collect the $x$ terms."]
            ]),
            steps: [{ latex: `(${lin(a, b)})(${lin(c, d)})`, annotation: `Expand: the $x$-coefficient is $${a}\\cdot ${par(d)} + ${par(b)}\\cdot ${c} = ${k}$.` }],
            hints: ["Multiply out and match the coefficient of $x$."],
            params: { variant, a, b, c, d, k }
          };
        },
        () => ({
          stem: "The equation $(x + 2)(x + 3) = x^2 + kx + 6$ is true for all values of $x$, where $k$ is a constant. What is the value of $k$?",
          variant: "identity",
          band: 4,
          answer: "5",
          choices: numeric(R(5), [[6, "desmos_regression_nonzero_residual", "Check with a list identity."], [-1, null, "Both cross terms add."], [7, null, "Expand and collect."], [1, null, "Expand and collect."]]),
          steps: [{ annotation: "2 + 3 = 5." }],
          hints: ["Multiply out and match the coefficient of $x$."],
          params: { variant: "identity", a: 1, b: 2, c: 1, d: 3, k: 5 }
        })
      );
    }
    const a = rng.int(1, 9);
    const b = rng.nonZeroInt(-8, 8);
    const num = polyLatex([1, a + b, a * b]);
    return {
      stem: `For $x \\ne -${a}$, which expression is equivalent to $\\frac{${num}}{x + ${a}}$?`,
      variant,
      band: 4,
      answer: lin(1, b),
      choices: {
        key: { latex: lin(1, b) },
        wrong: [
          { latex: lin(1, a), tag: null, fb: "Factor the numerator and cancel." },
          { latex: lin(1, a * b), tag: null, fb: "Factor the numerator and cancel." },
          { latex: lin(1, a + b), tag: "desmos_regression_nonzero_residual", fb: "Overlay the graphs and test a list of $x$ values to confirm." },
          { latex: lin(1, -b), tag: null, fb: "Check the sign of the second factor." },
          { latex: lin(1, b + 2), tag: null, fb: "Factor the numerator and cancel." },
          { latex: lin(1, b - 2), tag: null, fb: "Factor the numerator and cancel." },
          { latex: lin(1, 2 * b), tag: null, fb: "Factor the numerator and cancel." }
        ]
      },
      steps: [{ latex: `\\frac{(x + ${a})(${lin(1, b)})}{x + ${a}} = ${lin(1, b)}`, annotation: "Factor the numerator and cancel the common factor." }],
      hints: ["Factor the numerator."],
      params: { variant, stem: `(${num})/(x + ${a})`, a, b },
      refresherId: "REF.DESMOS_HACKS"
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "identity") {
      // List identity: x = 1..10 must give zero residual only for the keyed k.
      const resid = (k: number) => {
        for (let x = 1; x <= 10; x++) if ((q.a * x + q.b) * (q.c * x + q.d) !== q.a * q.c * x * x + k * x + q.b * q.d) return false;
        return true;
      };
      const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
      if (!resid(key)) return false;
      return (p.choices ?? []).filter((c) => !c.isCorrect).every((c) => !resid(Number(c.latex))) && choiceIntegrity(p);
    }
    return onlyKeyEquivalent(p, q.stem as string, "x", -q.a);
  }
};

/* ---------- U3.S3 · exponents ---------- */

const BASE_PAIRS: Array<[number, number, number, number]> = [
  [4, 8, 2, 3],
  [9, 27, 3, 3],
  [4, 16, 2, 2],
  [8, 32, 2, 2],
  [25, 125, 5, 5],
  [9, 81, 3, 3],
  [2, 16, 2, 2]
];
/** Smallest e with root^e === n (independent exponent finder). */
function expOf(n: number, root: number): number | null {
  let v = 1;
  for (let e = 0; e < 12; e++) {
    if (v === n) return e;
    v *= root;
  }
  return null;
}

export const u3s3: SkillGen = {
  make(rng) {
    const variant = rng.pick(["samebase", "samebase", "rational", "negbase"] as const);
    if (variant === "samebase") {
      return sample<Draft>(
        () => {
          const [b1, b2, r1, r2] = rng.pick(BASE_PAIRS);
          const root = b1 % 2 === 0 && b2 % 2 === 0 && r1 === 2 ? 2 : r1;
          const a1 = expOf(b1, root);
          const a2 = expOf(b2, root);
          if (!a1 || !a2 || r2 < 0) return null;
          const x0 = rng.int(-5, 9);
          const [p, q, r] = [rng.int(1, 4), rng.int(-4, 6), rng.int(0, 3)];
          const sNum = a1 * (p * x0 + q) - a2 * r * x0;
          if (sNum % a2 !== 0) return null;
          const s = sNum / a2;
          if (Math.abs(s) > 12 || a1 * p === a2 * r) return null;
          return {
            stem: `If $${b1}^{${lin(p, q)}} = ${b2}^{${lin(r, s)}}$, what is the value of $x$?`,
            variant,
            band: 4,
            spr: true,
            answer: String(x0),
            steps: [
              { latex: `${root}^{${a1}(${lin(p, q)})} = ${root}^{${a2}(${lin(r, s)})}`, annotation: `Write both sides with base ${root}.` },
              { latex: `${a1}(${lin(p, q)}) = ${a2}(${lin(r, s)})`, annotation: "Set the exponents equal and solve." }
            ],
            hints: ["Rewrite both bases as powers of the same number."],
            traps: [{ tag: "exponent_add_vs_mult", match: String(q - s), feedback: "Multiply the exponent by the base's exponent; do not add." }].filter((t) => fits(t.match) && Number(t.match) !== x0),
            params: { variant, b1, b2, root, p, q, r, s, x0 }
          };
        },
        () => ({ stem: "If $9^{2x} = 27^{x + 4}$, what is the value of $x$?", variant, band: 4, spr: true, answer: "12", steps: [{ annotation: "3^(4x) = 3^(3x+12)." }], hints: [], params: { variant, b1: 9, b2: 27, root: 3, p: 2, q: 0, r: 1, s: 4, x0: 12 } })
      );
    }
    if (variant === "rational") {
      const k = rng.int(2, 5);
      const n = rng.pick([2, 3]);
      const m = rng.int(1, 3);
      const base = k ** n;
      const ans = k ** m;
      return {
        stem: `What is the value of $${base}^{\\frac{${m}}{${n}}}$?`,
        variant,
        band: 3,
        spr: true,
        answer: String(ans),
        steps: [{ latex: `${base}^{\\frac{${m}}{${n}}} = (\\sqrt[${n}]{${base}})^{${m}} = ${k}^{${m}} = ${ans}`, annotation: "Take the root first, then the power." }],
        hints: ["The denominator of the exponent is the root."],
        traps: [{ tag: "exponent_add_vs_mult", match: String(base * m), feedback: "A fractional exponent is a root and a power, not a product." }].filter((t) => fits(t.match) && Number(t.match) !== ans),
        params: { variant, k, n, m, base }
      };
    }
    const a = rng.int(2, 6);
    const b = rng.int(2, 4);
    const ans = -(a * a) + (-b) ** 3;
    return {
      stem: `What is the value of $-${a}^2 + (-${b})^3$?`,
      variant,
      band: 3,
      spr: true,
      answer: String(ans),
      steps: [{ latex: `-${a}^2 = -${a * a}, \\quad (-${b})^3 = -${b ** 3}`, annotation: "The exponent applies only to what is inside the parentheses." }],
      hints: ["Is the negative sign inside or outside the parentheses?"],
      traps: [{ tag: "neg_base_no_parens", match: String(a * a - b ** 3), feedback: "$-a^2$ is the negative of $a^2$, not $(-a)^2$." }],
      params: { variant, a, b }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Number(p.answer.canonical);
    if (m.variant === "samebase") {
      const a1 = expOf(q.b1, q.root);
      const a2 = expOf(q.b2, q.root);
      if (!a1 || !a2) return false;
      const sols: number[] = [];
      for (let x = -60; x <= 60; x++) if (a1 * (q.p * x + q.q) === a2 * (q.r * x + q.s)) sols.push(x);
      return sols.length === 1 && sols[0] === ans;
    }
    if (m.variant === "rational") {
      let root: number | null = null;
      for (let t = 1; t <= 30; t++) if (t ** q.n === q.base) root = t;
      return root !== null && root ** q.m === ans;
    }
    return Rational.of(-(q.a ** 2)).add((-q.b) ** 3).eq(ans);
  }
};

/* ---------- U3.S4 · radical equations & extraneous roots ---------- */

export const u3s4: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const c = rng.int(-4, 4);
        const [r1, r2] = pickDistinct(rng, -9, 9, 2) as [number, number];
        if (r1 + c < 0 || r2 + c >= 0) return null;
        const a = r1 + r2 + 2 * c;
        const b = c * c - r1 * r2;
        if (a < 1 || a > 12) return null;
        const radicand = lin(a, b);
        const steps = [
          { latex: `${radicand} = (${lin(1, c)})^2`, annotation: "Square both sides." },
          { latex: `${polyLatex([1, 2 * c - a, c * c - b])} = 0`, annotation: "Move everything to one side and factor." },
          { latex: `x = ${r1}\\ \\text{or}\\ x = ${r2}`, annotation: "Two candidates." },
          { latex: `${lin(1, c).replace("x", String(r2))} < 0`, annotation: `Check: $x = ${r2}$ makes the right side negative, so it is extraneous.` }
        ];
        return {
          stem: `What is the solution to the equation $\\sqrt{${radicand}} = ${lin(1, c)}$?`,
          variant: "extraneous",
          band: 5,
          spr: true,
          answer: String(r1),
          steps,
          fadedSteps: faded(steps),
          hints: ["Check each candidate in the original equation."],
          traps: [{ tag: "extraneous_root_unchecked", match: String(r2), feedback: "A square root cannot equal a negative number: check both candidates." }],
          params: { a, b, c, r1, r2 }
        };
      },
      () => ({ stem: "What is the solution to the equation $\\sqrt{x + 6} = x$?", variant: "extraneous", band: 5, spr: true, answer: "3", steps: [{ annotation: "x^2 - x - 6 = 0 gives 3 or -2; -2 is extraneous." }, { annotation: "Check." }], hints: [], params: { a: 1, b: 6, c: 0, r1: 3, r2: -2 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const ans = Number(p.answer.canonical);
    const sols: number[] = [];
    for (let x = -80; x <= 80; x++) {
      const rad = q.a * x + q.b;
      const rhs = x + q.c;
      if (rad < 0 || rhs < 0) continue;
      if (rad === rhs * rhs) sols.push(x);
    }
    // Exactly one valid root; the other candidate must satisfy the squared equation but fail the check.
    const sq = (x: number) => q.a * x + q.b === (x + q.c) ** 2;
    return sols.length === 1 && sols[0] === ans && sq(q.r2) && q.r2 + q.c < 0;
  }
};

/* ---------- U3.S5 · literal equations ---------- */

interface Literal {
  eq: string;
  key: string;
  wrong: string[];
  given: string;
  resid: (v: Record<string, number>, k: number) => number;
}
/** `k` is a per-item integer coefficient so each prompt is distinct. */
const LITERALS: Record<string, (k: number) => Literal> = {
  fac: (k) => ({
    eq: `b = ${k}(a + m)`,
    key: `\\frac{b}{${k}} - m`,
    wrong: [`\\frac{b - m}{${k}}`, `${k}b - m`, `\\frac{b}{${k}} + m`, `\\frac{${k}}{b} - m`, `${k}(b - m)`],
    given: "$b$ and $m$",
    resid: (v, kk) => v.b! - kk * (v.a! + v.m!)
  }),
  twice: (k) => ({
    eq: `${k}ab + c = ${k}ad`,
    key: `\\frac{c}{${k}(d - b)}`,
    wrong: [`\\frac{c}{${k}(d + b)}`, `\\frac{c}{${k}(b - d)}`, `${k}c(d - b)`, `\\frac{c - b}{${k}d}`, `\\frac{c}{d - b}`],
    given: "$b$, $c$, and $d$",
    resid: (v, kk) => kk * v.a! * v.b! + v.c! - kk * v.a! * v.d!
  }),
  frac: (k) => ({
    eq: `\\frac{a}{${k}b} + m = c`,
    key: `${k}b(c - m)`,
    wrong: [`${k}bc - m`, `\\frac{c - m}{${k}b}`, `${k}b(c + m)`, `\\frac{${k}b}{c - m}`, `b(c - m)`],
    given: "$b$, $c$, and $m$",
    resid: (v, kk) => v.a! / (kk * v.b!) + v.m! - v.c!
  })
};
const SAMPLES: Array<Record<string, number>> = [
  { b: 2, c: 3, m: 1, d: 9 },
  { b: 5, c: 4, m: 2, d: 11 },
  { b: 3, c: 7, m: 4, d: 13 },
  { b: 7, c: 2, m: 3, d: 17 }
];

export const u3s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(Object.keys(LITERALS));
    const k = rng.int(2, 9);
    const L = (LITERALS[variant] as (k: number) => Literal)(k);
    return {
      stem: `The equation $${L.eq}$ relates the positive numbers $a$, ${L.given}. Which equation correctly expresses $a$ in terms of ${L.given}?`,
      variant,
      band: 3,
      answer: `a = ${L.key}`,
      choices: {
        key: { latex: `a = ${L.key}` },
        wrong: L.wrong.map((w) => ({ latex: `a = ${w}`, tag: null, fb: "Substitute sample numbers to check the rearrangement." }))
      },
      steps: [{ latex: `a = ${L.key}`, annotation: "Isolate $a$: gather every $a$-term on one side, factor, then divide." }],
      hints: ["Plug in easy numbers for the other letters to test each choice."],
      params: { variant, k }
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    const make = LITERALS[q.variant as string];
    if (!make) return false;
    const L = make(q.k as number);
    let good = 0;
    for (const c of p.choices ?? []) {
      const rhs = (c.latex ?? "").replace(/^a = /, "");
      let holds = true;
      for (const s of SAMPLES) {
        const v = valueAt(rhs, s);
        if (v === null) {
          holds = false;
          break;
        }
        if (Math.abs(L.resid({ ...s, a: v }, q.k as number)) > 1e-8) holds = false;
      }
      if (holds) good++;
      if (holds !== c.isCorrect) return false;
    }
    return good === 1 && choiceIntegrity(p);
  }
};

/* ---------- U3.S6 · factors, zeros & the remainder theorem ---------- */

export const u3s6: SkillGen = {
  make(rng) {
    const variant = rng.pick(["remainder", "factor", "zero"] as const);
    if (variant === "remainder") {
      return sample<Draft>(
        () => {
          const [a, b, c, d] = [rng.int(1, 3), rng.int(-5, 5), rng.int(-6, 6), rng.int(-9, 9)];
          const r = rng.int(-3, 4);
          if (r === 0) return null;
          const val = a * r ** 3 + b * r ** 2 + c * r + d;
          if (!fits(String(val))) return null;
          return {
            stem: `When $p(x) = ${polyLatex([a, b, c, d])}$ is divided by $x ${r < 0 ? "+" : "-"} ${Math.abs(r)}$, what is the remainder?`,
            variant,
            band: 5,
            spr: true,
            answer: String(val),
            steps: [{ latex: `p(${r}) = ${val}`, annotation: "The remainder theorem: the remainder is $p(r)$, the value at the root of the divisor." }],
            hints: ["Evaluate $p$ at the number that makes the divisor zero."],
            traps: [{ tag: "factor_root_sign_flip", match: String(a * (-r) ** 3 + b * r ** 2 - c * r + d), feedback: "The divisor $x - r$ means evaluate at $+r$." }].filter((t) => fits(t.match) && Number(t.match) !== val),
            params: { variant, a, b, c, d, r }
          };
        },
        () => ({ stem: "When $p(x) = x^3 - 2x + 3$ is divided by $x - 2$, what is the remainder?", variant, band: 5, spr: true, answer: "7", steps: [{ annotation: "p(2) = 8 - 4 + 3 = 7." }], hints: [], params: { variant, a: 1, b: 0, c: -2, d: 3, r: 2 } })
      );
    }
    if (variant === "factor") {
      const r = rng.nonZeroInt(-6, 6);
      const b = rng.nonZeroInt(-6, 6);
      const k = -(r * r) - b * r;
      return {
        stem: `The polynomial $p(x) = x^2 ${b < 0 ? "-" : "+"} ${co(Math.abs(b))} + k$, where $k$ is a constant, has $(x ${r < 0 ? "+" : "-"} ${Math.abs(r)})$ as a factor. What is the value of $k$?`,
        variant,
        band: 5,
        spr: true,
        answer: String(k),
        steps: [{ latex: `p(${r}) = ${r * r} + ${par(b)}\\cdot ${par(r)} + k = 0`, annotation: "A factor $(x - r)$ means $p(r) = 0$." }],
        hints: ["If $(x - r)$ is a factor, what is $p(r)$?"],
        traps: [{ tag: "factor_root_sign_flip", match: String(-(r * r) + b * r), feedback: "Evaluate at $+r$ for the factor $(x - r)$." }].filter((t) => Number(t.match) !== k),
        params: { variant, r, b, k }
      };
    }
    return sample<Draft>(
      () => {
        const a = rng.int(2, 7);
        const bb = rng.int(1, 12);
        if (gcd(a, bb) !== 1) return null;
        return {
          stem: `For the polynomial function $p$, $(${a}x - ${bb})$ is a factor of $p(x)$. For what value of $x$ does $p(x) = 0$?`,
          variant,
          band: 5,
          spr: true,
          answer: `${bb}/${a}`,
          steps: [{ latex: `${a}x - ${bb} = 0 \\Rightarrow x = \\frac{${bb}}{${a}}`, annotation: "A zero comes from setting the factor equal to zero." }],
          hints: ["Set the factor equal to zero and solve."],
          traps: [{ tag: "factor_root_sign_flip", match: `-${bb}/${a}`, feedback: "$(ax - b)$ has a zero at $+b/a$." }],
          params: { variant, a, bb }
        };
      },
      () => ({ stem: "For the polynomial function $p$, $(2x - 3)$ is a factor of $p(x)$. For what value of $x$ does $p(x) = 0$?", variant: "zero", band: 5, spr: true, answer: "3/2", steps: [{ annotation: "2x - 3 = 0." }], hints: [], params: { variant: "zero", a: 2, bb: 3 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "remainder") {
      // Synthetic division (Horner) gives the remainder independently of direct evaluation.
      let acc = q.a;
      for (const cf of [q.b, q.c, q.d]) acc = acc * q.r + cf;
      return acc === Number(p.answer.canonical);
    }
    if (m.variant === "factor") return q.r * q.r + q.b * q.r + Number(p.answer.canonical) === 0;
    const x = Rational.parse(p.answer.canonical);
    return x.mul(q.a).eq(q.bb);
  }
};

/* ---------- U3.S7 · rational simplification, division, holes & lost roots (stretch) ---------- */

export const u3s7: SkillGen = {
  make(rng) {
    const variant = rng.pick(["hole", "division", "lost"] as const);
    if (variant === "hole") {
      const a = rng.int(1, 8);
      const b = rng.nonZeroInt(-8, 8);
      const num = polyLatex([1, b - a, -a * b]);
      const steps = [
        { latex: `${num} = (x - ${a})(${lin(1, b)})`, annotation: "Factor the numerator." },
        { latex: `${lin(1, b)},\\ x \\ne ${a}`, annotation: "Cancel the common factor and remember the excluded value." }
      ];
      return {
        stem: `For $x \\ne ${a}$, which expression is equivalent to $\\frac{${num}}{x - ${a}}$?`,
        variant,
        band: 5,
        answer: lin(1, b),
        choices: {
          key: { latex: lin(1, b) },
          wrong: [
            { latex: lin(1, -b), tag: null, fb: "Check the sign of the second factor." },
            { latex: lin(1, a), tag: "rational_hole_hidden_desmos", fb: "Factor first; do not read the answer off a graph." },
            { latex: lin(1, b - a), tag: null, fb: "Factor the numerator and cancel." },
            { latex: lin(1, -a * b), tag: null, fb: "Factor the numerator and cancel." },
            { latex: lin(1, b + a), tag: null, fb: "Factor the numerator and cancel." },
            { latex: lin(1, a - b), tag: null, fb: "Check the sign of the second factor." },
            { latex: lin(1, 2 * b), tag: null, fb: "Factor the numerator and cancel." }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Factor the numerator and cancel."],
        params: { variant, stem: `(${num})/(x - ${a})`, a }
      };
    }
    if (variant === "division") {
      const m = rng.int(1, 6);
      const pp = rng.int(-6, 9);
      const qq = rng.int(-9, 12);
      const lead = pp - m;
      const rem = qq - m * lead;
      if (rem === 0) {
        // keep a nonzero remainder so the fraction part is present
        return u3s7.make(rng, "study");
      }
      const num = polyLatex([1, pp, qq]);
      const key = `${lin(1, lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x + ${m}}`;
      const steps = [
        { latex: `${num} = (x + ${m})(${lin(1, lead)}) ${rem < 0 ? "-" : "+"} ${Math.abs(rem)}`, annotation: "Divide: find the quotient and the remainder." },
        { latex: key, annotation: "Write the quotient plus the remainder over the divisor." }
      ];
      return {
        stem: `Which expression is equivalent to $\\frac{${num}}{x + ${m}}$ for $x \\ne -${m}$?`,
        variant,
        band: 6,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            ...(qq === 0 ? [] : [{ latex: `${lin(1, pp)} ${qq < 0 ? "-" : "+"} \\frac{${Math.abs(qq)}}{x + ${m}}`, tag: null, fb: "Divide the whole numerator, not term by term." }]),
            { latex: `${lin(1, lead)} ${rem < 0 ? "+" : "-"} \\frac{${Math.abs(rem)}}{x + ${m}}`, tag: null, fb: "Check the sign of the remainder." },
            { latex: `${lin(1, lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x - ${m}}`, tag: null, fb: "The divisor stays $x + m$." },
            { latex: `${lin(1, -lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x + ${m}}`, tag: null, fb: "Check the quotient." },
            { latex: `${lin(1, lead + 1)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x + ${m}}`, tag: null, fb: "Check the quotient." },
            { latex: `${lin(1, lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem) + 1}}{x + ${m}}`, tag: null, fb: "Check the remainder." }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Use polynomial division or test a value of $x$ in each choice."],
        params: { variant, stem: `(${num})/(x + ${m})`, m }
      };
    }
    const a = rng.int(1, 7);
    const b = sample(() => {
      const v = rng.nonZeroInt(-7, 7);
      return v === a || v === -a ? null : v;
    }, () => a + 1);
    const two = (u: number, v: number) => `$x = ${Math.min(u, v)}$ or $x = ${Math.max(u, v)}$`;
    const both = two(a, b);
    /** `5(x - a)`, `(x - a)` or `-(x - a)`. */
    const times = `${co(Math.abs(b), `(x - ${a})`)}`;
    const steps = [
      { latex: `x(x - ${a}) ${b < 0 ? "+" : "-"} ${times} = 0`, annotation: "Move everything to one side; do not divide by $(x - a)$." },
      { latex: `(x - ${a})${factorOf(b)} = 0`, annotation: "Factor out the common factor." }
    ];
    return {
      stem: `What are all the solutions of $x(x - ${a}) = ${b < 0 ? "-" : ""}${Math.abs(b) === 1 && b > 0 ? `x - ${a}` : times}$?`,
      variant,
      band: 6,
      answer: both,
      choices: {
        key: { label: both },
        wrong: [
          { label: `$x = ${b}$ only`, tag: "divided_by_variable_lost_root", fb: "Dividing both sides by $(x - a)$ loses the root $x = a$." },
          { label: `$x = ${a}$ only`, tag: null, fb: "Both factors give a solution." },
          { label: two(-a, b), tag: null, fb: "Check the sign of the root." },
          { label: two(a, -b), tag: null, fb: "Check the sign of the root." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Never divide by an expression that can be zero."],
      params: { variant, a, b }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "lost") {
      const sols: number[] = [];
      for (let x = -40; x <= 40; x++) if (x * (x - q.a) === q.b * (x - q.a)) sols.push(x);
      const expected = sols.length === 2 ? `$x = ${sols[0]}$ or $x = ${sols[1]}$` : "";
      return p.choices?.find((c) => c.isCorrect)?.label === expected && (p.choices ?? []).filter((c) => c.label === expected).length === 1 && choiceIntegrity(p);
    }
    const pts = [-6, -4, -3, -2, 1, 2, 3, 5, 7].filter((v) => v !== (m.variant === "hole" ? q.a : -q.m));
    let same = 0;
    for (const c of p.choices ?? []) {
      const eq = agreeAt(q.stem as string, c.latex ?? "", "x", pts);
      if (eq) same++;
      if (eq !== c.isCorrect) return false;
    }
    return same === 1 && choiceIntegrity(p);
  }
};
