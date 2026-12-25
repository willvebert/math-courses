/** Unit 3 generators: equivalent expressions, exponents, radical equations, literal equations, zeros, rationals. */
import { Rational } from "@vdm/math-kernel";
import { co, par, factorOf, R, agreeAt, choiceIntegrity, faded, fits, gcd, lin, metaOf, numeric, pickDistinct, polyLatex, rs, sample, valueAt, type Draft, type Step, type SkillGen } from "./kit.ts";
import { div, factored, plus, sg, st, subAt, termsAt } from "./kit2.ts";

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
            { latex: polyLatex([a * a, -2 * a * b, b * b]), tag: "freshman_dream_square", fb: "Check the sign of the middle term." },
            { latex: polyLatex([a * a, a * b, b * b]), tag: "freshman_dream_square", fb: "The middle term is twice the product." }
          ]
        },
        steps: [
          st("Write the square as a product.", `(${lin(a, b)})(${lin(a, b)})`),
          st("Multiply each term by each term.", `${co(a * a, "x^2")} ${plus(a * b, "x")} ${plus(a * b, "x")} + ${b * b}`),
          st("Combine the two middle terms.", polyLatex([a * a, 2 * a * b, b * b]))
        ],
        hints: ["Do not distribute the exponent across addition.", `Write it as $(${lin(a, b)})(${lin(a, b)})$. Then multiply each term in the first by each term in the second.`],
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
            { latex: `(${lin(a * a, -b)})(x + ${b})`, tag: "+factoring_slip", fb: `Each factor needs the square root of $${co(a * a, "x^2")}$. Multiply this out to check.` },
            { latex: `(${lin(a, -b * b)})(${lin(a, 1)})`, tag: "+factoring_slip", fb: "Multiply this out. The two middle terms do not cancel." }
          ]
        },
        steps: [
          st("Write each term as a square.", `${stem} = ${a === 1 ? "x^2" : `(${a}x)^2`} - ${b}^2`),
          st("Use the pattern $p^2 - q^2 = (p - q)(p + q)$.", `(${lin(a, -b)})(${lin(a, b)})`),
          st("Check by multiplying. The middle terms cancel.", `${co(a * a, "x^2")} ${plus(a * b, "x")} ${plus(-a * b, "x")} - ${b * b} = ${stem}`)
        ],
        hints: ["Is each term a perfect square?", `Write each term as a square: $${a === 1 ? "x^2" : `(${a}x)^2`} - ${b}^2$.`],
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
      steps: [
        st("Distribute the minus sign to every term in the second parentheses.", `${polyLatex([p1, q1, r1])} ${polyLatex([-p2, -q2, -r2]).replace(/^-/, "- ")}`),
        st("Group like terms.", `(${p1} - ${p2})x^2 + (${q1} ${sg(-q2)})x + (${r1} ${sg(-r2)})`),
        st("Combine them.", polyLatex([p1 - p2, q1 - q2, r1 - r2]))
      ],
      hints: ["Change every sign inside the second parentheses.", `Drop the second pair of parentheses and flip each sign: $${polyLatex([-p2, -q2, -r2])}$.`],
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
              [a * d - b * c, "+binomial_cross_terms", "Add the two products that give an $x$ term. This subtracts them."],
              [a * d, "+binomial_cross_terms", `This leaves out $${par(b)}\\cdot ${co(c)}$, the other product that gives an $x$ term.`],
              [b * c, "+binomial_cross_terms", `This leaves out $${co(a)}\\cdot ${par(d)}$, the other product that gives an $x$ term.`],
              [b * d, "+wrong_target_quantity", "That is the constant term."],
              [b * c + d, "+binomial_cross_terms", `$${co(a)}\\cdot ${par(d)}$ is $${co(a * d)}$, not $${co(d)}$.`],
              [b + d, "+binomial_cross_terms", "This adds the two constants. Multiply each one by the number in front of the other $x$ first."],
              [(a + b) * (c + d), "+wrong_target_quantity", "That is the value of the whole product at $x = 1$, not the coefficient of $x$."]
            ]),
            steps: [
              st("Find the two products that give an $x$ term.", `${co(a)}\\cdot ${par(d)} = ${co(a * d)},\\quad ${par(b)}\\cdot ${co(c)} = ${co(b * c)}`),
              st("Add them.", `${co(a * d)} ${plus(b * c, "x")} = ${co(k)}`),
              st("Match this with $kx$.", `k = ${k}`)
            ],
            hints: ["Multiply out and match the coefficient of $x$.", `Two products give an $x$ term: $${co(a)}\\cdot ${par(d)}$ and $${par(b)}\\cdot ${co(c)}$.`],
            params: { variant, a, b, c, d, k }
          };
        },
        () => ({
          stem: "The equation $(x + 2)(x + 3) = x^2 + kx + 6$ is true for all values of $x$, where $k$ is a constant. What is the value of $k$?",
          variant: "identity",
          band: 4,
          answer: "5",
          choices: numeric(R(5), [[7, "desmos_regression_nonzero_residual", "Check with a list identity: the residual must be zero for every $x$."], [1, "+binomial_cross_terms", "Add the two products that give an $x$ term. This subtracts them."], [3, "+binomial_cross_terms", "This leaves out $2\\cdot x$, the other product that gives an $x$ term."], [6, "+wrong_target_quantity", "That is the constant term."]]),
          steps: [st("Multiply out the left side.", "x^2 + 3x + 2x + 6 = x^2 + 5x + 6"), st("Match the numbers in front of $x$.", "k = 3 + 2 = 5")],
          hints: ["Multiply out and match the coefficient of $x$.", "The $x$ terms on the left are $3 \\cdot x$ and $2 \\cdot x$. Add them."],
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
          { latex: lin(1, a), tag: "+factoring_slip", fb: `$x + ${a}$ is the factor that cancels. Keep the other one.` },
          { latex: lin(1, a * b), tag: "+factoring_slip", fb: `This keeps the constant, ${a * b}. Factor the numerator to find the other factor.` },
          { latex: lin(1, a + b), tag: "desmos_regression_nonzero_residual", fb: "Overlay the graphs and test a list of $x$ values to confirm." },
          { latex: lin(1, -b), tag: "+factoring_slip", fb: `Check the sign of the second factor. The two constants must multiply to ${a * b}.` },
          { latex: lin(1, -a), tag: "+factoring_slip", fb: `The factor that cancels is $x + ${a}$, and the other factor stays. Neither one is $x - ${a}$.` },
          // For (x + 1)(x - 1) most of the choices above repeat each other.
          ...(a === b ? [{ latex: `(x + ${a})^2`, tag: "+factoring_slip", fb: `This is the numerator in factored form. Cancel one factor of $x + ${a}$.` }] : []),
          ...(a === 1 && b === -1 ? [{ latex: `(x + ${a})(${lin(1, b)})`, tag: "+factoring_slip", fb: `This is the numerator in factored form. Cancel $x + ${a}$.` }] : [])
        ]
      },
      steps: [
        st(`Find two numbers that multiply to ${a * b} and add to ${a + b}.`, `${a}\\cdot ${par(b)} = ${a * b},\\quad ${a} ${sg(b)} = ${a + b}`),
        st("Use them to factor the numerator.", `\\frac{(x + ${a})(${lin(1, b)})}{x + ${a}}`),
        st(`Cancel the common factor $x + ${a}$.`, lin(1, b))
      ],
      hints: ["Factor the numerator.", `Find two numbers that multiply to ${a * b} and add to ${a + b}. One of them is ${a}, because $x + ${a}$ must cancel.`],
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
              st(`Write both bases as powers of ${root}.`, `${b1} = ${root}^{${a1}},\\quad ${b2} = ${root}^{${a2}}`),
              st("Multiply the exponents.", `${root}^{${a1}(${lin(p, q)})} = ${root}^{${a2}(${lin(r, s)})}`),
              st("The bases match, so the exponents are equal.", `${lin(a1 * p, a1 * q)} = ${lin(a2 * r, a2 * s)}`),
              st("Collect the $x$ terms on one side.", `${co(a1 * p - a2 * r)} = ${a2 * s - a1 * q}`),
              ...div(a1 * p - a2 * r, a2 * s - a1 * q)
            ],
            hints: ["Rewrite both bases as powers of the same number.", `Both bases are powers of ${root}: $${b1} = ${root}^{${a1}}$ and $${b2} = ${root}^{${a2}}$.`],
            traps: [{ tag: "exponent_add_vs_mult", match: String(q - s), feedback: "Multiply the exponent by the base's exponent; do not add." }].filter((t) => fits(t.match) && Number(t.match) !== x0),
            params: { variant, b1, b2, root, p, q, r, s, x0 }
          };
        },
        () => ({ stem: "If $9^{2x} = 27^{x + 4}$, what is the value of $x$?", variant, band: 4, spr: true, answer: "12", steps: [st("Write both sides with base 3.", "3^{2(2x)} = 3^{3(x + 4)}"), st("The bases match, so the exponents are equal.", "4x = 3x + 12"), st("Subtract $3x$ from both sides.", "x = 12")], hints: ["Can both bases be written as powers of the same number?", "Write both bases as powers of 3: $9 = 3^2$ and $27 = 3^3$."], params: { variant, b1: 9, b2: 27, root: 3, p: 2, q: 0, r: 1, s: 4, x0: 12 } })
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
        steps: [
          st("The denominator is the root, and the numerator is the power.", `${base}^{\\frac{${m}}{${n}}} = \\left(${n === 2 ? `\\sqrt{${base}}` : `\\sqrt[${n}]{${base}}`}\\right)^{${m}}`),
          st("Find the root.", `${k}^{${n}} = ${base} \\Rightarrow ${n === 2 ? `\\sqrt{${base}}` : `\\sqrt[${n}]{${base}}`} = ${k}`),
          st("Raise it to the power.", `${k}^{${m}} = ${ans}`)
        ],
        hints: ["The denominator of the exponent is the root.", `The denominator is ${n}, so first find the number that gives ${base} when raised to the power ${n}.`],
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
      steps: [
        st("There are no parentheses around the first negative sign, so square first.", `-${a}^2 = -(${a}\\cdot ${a}) = -${a * a}`),
        st("The second negative sign is inside the parentheses, so it is cubed too.", `(-${b})^3 = (-${b})(-${b})(-${b}) = -${b ** 3}`),
        st("Add.", `-${a * a} + (-${b ** 3}) = ${ans}`)
      ],
      hints: ["Is the negative sign inside or outside the parentheses?", `Work out each part on its own: $-(${a}\\cdot ${a})$ and $(-${b})(-${b})(-${b})$.`],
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
          st("Square both sides.", `${radicand} = ${c === 0 ? "x" : `(${lin(1, c)})`}^2`),
          ...(c === 0 ? [] : [st("Expand the right side.", `${radicand} = ${polyLatex([1, 2 * c, c * c])}`)]),
          st("Move everything to one side.", `${polyLatex([1, 2 * c - a, c * c - b])} = 0`),
          st("Factor. Each factor gives a candidate.", `${factored(r1, r2)} = 0 \\Rightarrow x = ${r1}\\ \\text{or}\\ x = ${r2}`),
          st(`Check $x = ${r2}$. The right side is negative, and a square root can't be, so reject it.`, `${c === 0 ? r2 : `${r2} ${sg(c)} = ${r2 + c}`} < 0`),
          st(`Check $x = ${r1}$. Both sides match.`, `\\sqrt{${subAt([a, b], r1)}} = \\sqrt{${a * r1 + b}} = ${r1 + c}${c === 0 ? "" : `,\\quad ${r1} ${sg(c)} = ${r1 + c}`}`)
        ];
        return {
          stem: `What is the solution to the equation $\\sqrt{${radicand}} = ${lin(1, c)}$?`,
          variant: "extraneous",
          band: 5,
          spr: true,
          answer: String(r1),
          steps,
          fadedSteps: faded(steps),
          hints: ["Check each candidate in the original equation.", `Start by squaring both sides: $${radicand} = ${c === 0 ? "x" : `(${lin(1, c)})`}^2$.`],
          traps: [{ tag: "extraneous_root_unchecked", match: String(r2), feedback: "A square root cannot equal a negative number: check both candidates." }],
          params: { a, b, c, r1, r2 }
        };
      },
      () => ({ stem: "What is the solution to the equation $\\sqrt{x + 6} = x$?", variant: "extraneous", band: 5, spr: true, answer: "3", steps: [st("Square both sides.", "x + 6 = x^2"), st("Move every term to one side and factor.", "x^2 - x - 6 = 0 \\Rightarrow (x - 3)(x + 2) = 0"), st("Check both numbers in the original equation. A square root is not negative, so $-2$ fails.", "\\sqrt{3 + 6} = 3,\\quad \\sqrt{-2 + 6} = 2 \\ne -2"), st("Only one number works.", "x = 3")], hints: ["Squaring can add a solution that does not work, so check at the end.", "Start by squaring both sides: $x + 6 = x^2$."], params: { a: 1, b: 6, c: 0, r1: 3, r2: -2 } })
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
  /** Wrong choices, each with the mistake that leads to it. The tag is `inverse_operation_mixup` unless one is given. */
  wrong: Array<[latex: string, why: string, tag?: string]>;
  given: string;
  /** The first move, written for this equation. */
  start: string;
  work: Step[];
  resid: (v: Record<string, number>, k: number) => number;
}
/** `k` is a per-item integer coefficient so each prompt is distinct. */
const LITERALS: Record<string, (k: number) => Literal> = {
  fac: (k) => ({
    eq: `b = ${k}(a + m)`,
    key: `\\frac{b}{${k}} - m`,
    wrong: [
      [`\\frac{b - m}{${k}}`, `The ${k} multiplies all of $a + m$, so divide by ${k} before you subtract $m$.`],
      [`${k}b - m`, `The ${k} multiplies the parentheses. Undo it by dividing $b$ by ${k}, not multiplying.`],
      [`\\frac{b}{${k}} + m`, "To undo adding $m$, subtract it from both sides."],
      [`\\frac{${k}}{b} - m`, `The fraction is upside down. Divide $b$ by ${k}.`],
      [`${k}(b - m)`, `This multiplies by ${k} after subtracting $m$. Divide by ${k} first, then subtract $m$.`]
    ],
    given: "$b$ and $m$",
    start: `Divide both sides by ${k} first: $\\frac{b}{${k}} = a + m$.`,
    work: [
      st(`Divide both sides by ${k}.`, `\\frac{b}{${k}} = a + m`),
      st("Subtract $m$ from both sides.", `\\frac{b}{${k}} - m = a`),
      st(`Check with easy numbers. If $a = 2$ and $m = 1$, then $b = ${k}(2 + 1) = ${3 * k}$.`, `\\frac{${3 * k}}{${k}} - 1 = 2`)
    ],
    resid: (v, kk) => v.b! - kk * (v.a! + v.m!)
  }),
  twice: (k) => ({
    eq: `${k}ab + c = ${k}ad`,
    key: `\\frac{c}{${k}(d - b)}`,
    wrong: [
      [`\\frac{c}{${k}(d + b)}`, `Moving $${k}ab$ to the other side makes it negative, so the parentheses need $d - b$.`, "equation_sign_slip"],
      [`\\frac{c}{${k}(b - d)}`, `The subtraction is in the wrong order. $c = ${k}ad - ${k}ab$, so $d$ comes first.`, "equation_sign_slip"],
      [`${k}c(d - b)`, `$a$ is multiplied by $${k}(d - b)$. Undo that by dividing, not multiplying.`],
      [`\\frac{c - b}{${k}d}`, `$b$ is multiplied by $${k}a$, so it cannot be subtracted by itself.`],
      [`\\frac{c}{d - b}`, `This leaves out the ${k}. Divide by all of $${k}(d - b)$.`, "partial_term_operation"]
    ],
    given: "$b$, $c$, and $d$",
    start: `Subtract $${k}ab$ from both sides: $c = ${k}ad - ${k}ab$. What do the two terms on the right share?`,
    work: [
      st(`Subtract $${k}ab$ from both sides, so every $a$ is on one side.`, `c = ${k}ad - ${k}ab`),
      st(`Factor out $${k}a$.`, `c = ${k}a(d - b)`),
      st(`Divide both sides by $${k}(d - b)$.`, `a = \\frac{c}{${k}(d - b)}`)
    ],
    resid: (v, kk) => kk * v.a! * v.b! + v.c! - kk * v.a! * v.d!
  }),
  frac: (k) => ({
    eq: `\\frac{a}{${k}b} + m = c`,
    key: `${k}b(c - m)`,
    wrong: [
      [`${k}bc - m`, `Multiply all of $c - m$ by $${k}b$, not only $c$.`, "partial_term_operation"],
      [`\\frac{c - m}{${k}b}`, `$a$ is divided by $${k}b$. Undo that by multiplying, not dividing.`],
      [`${k}b(c + m)`, "To undo adding $m$, subtract it from both sides."],
      [`\\frac{${k}b}{c - m}`, `Multiply $${k}b$ by $c - m$. This divides instead.`],
      [`b(c - m)`, `This leaves out the ${k}. Multiply by all of $${k}b$.`, "partial_term_operation"]
    ],
    given: "$b$, $c$, and $m$",
    start: `Subtract $m$ from both sides: $\\frac{a}{${k}b} = c - m$.`,
    work: [
      st("Subtract $m$ from both sides.", `\\frac{a}{${k}b} = c - m`),
      st(`Multiply both sides by $${k}b$.`, `a = ${k}b(c - m)`),
      st(`Check with easy numbers. If $b = 1$, $c = 3$ and $m = 1$, then $a = ${k}(1)(3 - 1) = ${2 * k}$.`, `\\frac{${2 * k}}{${k}(1)} + 1 = 3`)
    ],
    resid: (v, kk) => v.a! / (kk * v.b!) + v.m! - v.c!
  }),
  gather: (k) => ({
    eq: `ab + ad = ${k}c`,
    key: `\\frac{${k}c}{b + d}`,
    wrong: [
      [`\\frac{${k}c}{bd}`, "Factoring out $a$ leaves $b + d$, not $bd$.", "factoring_slip"],
      [`${k}c - b - d`, "$b$ and $d$ are multiplied by $a$. Undo that by dividing, not subtracting."],
      [`\\frac{b + d}{${k}c}`, `The fraction is upside down. Divide $${k}c$ by $b + d$.`],
      [`${k}c(b + d)`, "$a$ is multiplied by $b + d$. Undo that by dividing, not multiplying."],
      [`\\frac{${k}c}{b} + d`, "Divide by the whole sum $b + d$, not only by $b$.", "partial_term_operation"]
    ],
    given: "$b$, $c$, and $d$",
    start: `Both terms on the left have $a$. Factor it out: $a(b + d) = ${k}c$.`,
    work: [
      st("Factor out $a$.", `a(b + d) = ${k}c`),
      st("Divide both sides by $b + d$.", `a = \\frac{${k}c}{b + d}`),
      st(`Check with easy numbers. If $b = 1$, $d = 2$ and $c = 3$, then $a = \\frac{${3 * k}}{3} = ${k}$.`, `${k}(1) + ${k}(2) = ${3 * k}`)
    ],
    resid: (v, kk) => v.a! * v.b! + v.a! * v.d! - kk * v.c!
  }),
  below: (k) => ({
    eq: `\\frac{c}{${k}a} = b`,
    key: `\\frac{c}{${k}b}`,
    wrong: [
      [`${k}bc`, `After you multiply by $${k}a$, $a$ is multiplied by $${k}b$. Divide $c$ by $${k}b$.`],
      [`\\frac{${k}b}{c}`, `The fraction is upside down. Divide $c$ by $${k}b$.`],
      [`\\frac{bc}{${k}}`, "$b$ is multiplied by $a$, so divide by $b$ too.", "partial_term_operation"],
      [`\\frac{${k}c}{b}`, `The ${k} is multiplied by $a$, so divide by ${k}, not multiply.`],
      [`c - ${k}b`, `$a$ is multiplied by $${k}b$. Undo that by dividing, not subtracting.`]
    ],
    given: "$b$ and $c$",
    start: `Get $a$ out of the denominator. Multiply both sides by $${k}a$: $c = ${k}ab$.`,
    work: [
      st(`Multiply both sides by $${k}a$.`, `c = ${k}ab`),
      st(`Divide both sides by $${k}b$.`, `\\frac{c}{${k}b} = a`),
      st(`Check with easy numbers. If $a = 2$ and $b = 3$, then $c = ${k}(2)(3) = ${6 * k}$.`, `\\frac{${6 * k}}{${k}(3)} = 2`)
    ],
    resid: (v, kk) => v.c! / (kk * v.a!) - v.b!
  }),
  over: (k) => ({
    eq: `\\frac{a - b}{${k}} = c`,
    key: `${k}c + b`,
    wrong: [
      [`${k}c - b`, "To undo subtracting $b$, add it to both sides."],
      [`\\frac{c}{${k}} + b`, `To undo dividing by ${k}, multiply $c$ by ${k}.`],
      [`${k}(c + b)`, `Multiply by ${k} first, then add $b$. The $b$ is not multiplied by ${k}.`],
      [`c + ${k}b`, `The ${k} multiplies $c$, not $b$.`],
      [`\\frac{c + b}{${k}}`, `To undo dividing by ${k}, multiply by ${k}. Then add $b$.`]
    ],
    given: "$b$ and $c$",
    start: `Multiply both sides by ${k} first: $a - b = ${k}c$.`,
    work: [
      st(`Multiply both sides by ${k}.`, `a - b = ${k}c`),
      st("Add $b$ to both sides.", `a = ${k}c + b`),
      st(`Check with easy numbers. If $b = 1$ and $c = 2$, then $a = ${k}(2) + 1 = ${2 * k + 1}$.`, `\\frac{${2 * k + 1} - 1}{${k}} = 2`)
    ],
    resid: (v, kk) => (v.a! - v.b!) / kk - v.c!
  }),
  product: (k) => ({
    eq: `${k}(a + b) = cd`,
    key: `\\frac{cd}{${k}} - b`,
    wrong: [
      [`\\frac{cd - b}{${k}}`, `The ${k} multiplies all of $a + b$, so divide by ${k} before you subtract $b$.`],
      [`cd - ${k}b`, `This leaves $${k}a$, not $a$. Divide $cd$ by ${k} too.`, "partial_term_operation"],
      [`\\frac{cd}{${k}} + b`, "To undo adding $b$, subtract it from both sides."],
      [`${k}cd - b`, `The ${k} multiplies the parentheses. Undo it by dividing $cd$ by ${k}, not multiplying.`],
      [`\\frac{${k}}{cd} - b`, `The fraction is upside down. Divide $cd$ by ${k}.`]
    ],
    given: "$b$, $c$, and $d$",
    start: `Divide both sides by ${k} first: $a + b = \\frac{cd}{${k}}$.`,
    work: [
      st(`Divide both sides by ${k}.`, `a + b = \\frac{cd}{${k}}`),
      st("Subtract $b$ from both sides.", `a = \\frac{cd}{${k}} - b`),
      st(`Check with easy numbers. If $a = 1$, $b = 2$ and $d = 3$, then $${k}(1 + 2) = 3c$, so $c = ${k}$.`, `\\frac{${k}(3)}{${k}} - 2 = 1`)
    ],
    resid: (v, kk) => kk * (v.a! + v.b!) - v.c! * v.d!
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
        wrong: L.wrong.map(([w, fb, tag = "inverse_operation_mixup"]) => ({ latex: `a = ${w}`, tag: `+${tag}`, fb }))
      },
      steps: [
        ...L.work
      ],
      hints: ["Plug in easy numbers for the other letters to test each choice.", L.start],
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
            steps: [
              st("Find the number that makes the divisor 0.", `x ${r < 0 ? "+" : "-"} ${Math.abs(r)} = 0 \\Rightarrow x = ${r}`),
              st("By the remainder theorem, the remainder is the value of $p$ there.", `p(${r}) = ${subAt([a, b, c, d], r)}`),
              st("Simplify.", `p(${r}) = ${termsAt([a, b, c, d], r)} = ${val}`)
            ],
            hints: ["Evaluate $p$ at the number that makes the divisor zero.", `The divisor is 0 when $x = ${r}$. Substitute that number: $${subAt([a, b, c, d], r)}$.`],
            traps: [{ tag: "factor_root_sign_flip", match: String(a * (-r) ** 3 + b * r ** 2 - c * r + d), feedback: "The divisor $x - r$ means evaluate at $+r$." }].filter((t) => fits(t.match) && Number(t.match) !== val),
            params: { variant, a, b, c, d, r }
          };
        },
        () => ({ stem: "When $p(x) = x^3 - 2x + 3$ is divided by $x - 2$, what is the remainder?", variant, band: 5, spr: true, answer: "7", steps: [st("The remainder is the value of $p$ where the divisor is 0.", "x - 2 = 0 \\Rightarrow x = 2"), st("Substitute.", "p(2) = 2^3 - 2(2) + 3 = 8 - 4 + 3 = 7")], hints: ["You don't need long division. Use the remainder theorem.", "The divisor is 0 when $x = 2$. Substitute that number: $2^3 - 2(2) + 3$."], params: { variant, a: 1, b: 0, c: -2, d: 3, r: 2 } })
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
        steps: [
          st("Find the number that makes the factor 0. At that number, $p(x) = 0$ too.", `x ${r < 0 ? "+" : "-"} ${Math.abs(r)} = 0 \\Rightarrow x = ${r}`),
          st("Substitute it into $p$.", `p(${r}) = ${subAt([1, b, 0], r)} + k = 0`),
          st("Simplify, and solve for $k$.", `${termsAt([1, b, 0], r)} + k = 0 \\Rightarrow k = ${k}`)
        ],
        hints: ["If $(x - r)$ is a factor, what is $p(r)$?", `Substitute $x = ${r}$ and set the result equal to 0: $${subAt([1, b, 0], r)} + k = 0$.`],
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
          steps: [
            st("When a factor is 0, the whole product $p(x)$ is 0.", `${a}x - ${bb} = 0`),
            st(`Add ${bb} to both sides.`, `${a}x = ${bb}`),
            st(`Divide both sides by ${a}.`, `x = \\frac{${bb}}{${a}}`)
          ],
          hints: ["Set the factor equal to zero and solve.", `Write $${a}x - ${bb} = 0$. Then get $x$ alone.`],
          traps: [{ tag: "factor_root_sign_flip", match: `-${bb}/${a}`, feedback: "$(ax - b)$ has a zero at $+b/a$." }],
          params: { variant, a, bb }
        };
      },
      () => ({ stem: "For the polynomial function $p$, $(2x - 3)$ is a factor of $p(x)$. For what value of $x$ does $p(x) = 0$?", variant: "zero", band: 5, spr: true, answer: "3/2", steps: [st("A product is 0 when one of its factors is 0.", "2x - 3 = 0"), st("Add 3 to both sides, and then divide by 2.", "2x = 3 \\Rightarrow x = \\frac{3}{2}")], hints: ["What value of $x$ makes the factor 0?", "Set the factor equal to 0: $2x - 3 = 0$."], params: { variant: "zero", a: 2, bb: 3 } })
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
        st(`Find two numbers that multiply to ${-a * b} and add to ${b - a}.`, `-${a}\\cdot ${par(b)} = ${-a * b},\\quad -${a} ${sg(b)} = ${b - a}`),
        st("Use them to factor the numerator.", `\\frac{(x - ${a})(${lin(1, b)})}{x - ${a}}`),
        st("Cancel the common factor, and remember the excluded value.", `${lin(1, b)},\\ x \\ne ${a}`)
      ];
      return {
        stem: `For $x \\ne ${a}$, which expression is equivalent to $\\frac{${num}}{x - ${a}}$?`,
        variant,
        band: 5,
        answer: lin(1, b),
        choices: {
          key: { latex: lin(1, b) },
          wrong: [
            { latex: lin(1, -b), tag: "+factoring_slip", fb: `Check the sign of the second factor. The two constants must multiply to ${-a * b}.` },
            { latex: lin(1, a), tag: "rational_hole_hidden_desmos", fb: "Factor first; do not read the answer off a graph." },
            { latex: lin(1, b - a), tag: "+factoring_slip", fb: "This keeps the number in front of $x$. Factor the numerator to find the other factor." },
            { latex: lin(1, -a * b), tag: "+factoring_slip", fb: `This keeps the constant, ${-a * b}. Factor the numerator to find the other factor.` },
            { latex: lin(1, -a), tag: "+factoring_slip", fb: `$x - ${a}$ is the factor that cancels. Keep the other one.` },
            { latex: lin(1, b + a), tag: "+factoring_slip", fb: `The two constants must add to ${b - a}. One of them is $-${a}$, not ${a}.` }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Factor the numerator and cancel.", `One factor must be $x - ${a}$. What number times $-${a}$ gives ${-a * b}?`],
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
      /** A quotient `x + q` and what is left over the divisor. */
      const over = (q: number, left: number) => `${lin(1, q)}${left === 0 ? "" : ` ${left < 0 ? "-" : "+"} \\frac{${Math.abs(left)}}{x + ${m}}`}`;
      const key = `${lin(1, lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x + ${m}}`;
      const steps = [
        st(`Take out $x(x + ${m})$ first.`, `(${num}) - x(x + ${m}) = ${lin(lead, qq)}`),
        ...(lead === 0 ? [] : [st(`Then take out $${co(lead, `(x + ${m})`)}$. What is left is the remainder.`, `(${lin(lead, qq)}) - ${lead < 0 ? `(${co(lead, `(x + ${m})`)})` : co(lead, `(x + ${m})`)} = ${rem}`)]),
        st(`The quotient is $${lin(1, lead)}$, and the remainder is ${rem}.`, `${num} = (x + ${m})(${lin(1, lead)}) ${rem < 0 ? "-" : "+"} ${Math.abs(rem)}`),
        st("Write the quotient plus the remainder over the divisor.", key)
      ];
      return {
        stem: `Which expression is equivalent to $\\frac{${num}}{x + ${m}}$ for $x \\ne -${m}$?`,
        variant,
        band: 6,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            ...(qq === 0 ? [] : [{ latex: `${lin(1, pp)} ${qq < 0 ? "-" : "+"} \\frac{${Math.abs(qq)}}{x + ${m}}`, tag: "+polynomial_division_slip", fb: "Divide the whole numerator, not term by term." }]),
            { latex: `${lin(1, lead)} ${rem < 0 ? "+" : "-"} \\frac{${Math.abs(rem)}}{x + ${m}}`, tag: "+polynomial_division_slip", fb: "Check the sign of the remainder." },
            { latex: `${lin(1, lead)} ${rem < 0 ? "-" : "+"} \\frac{${Math.abs(rem)}}{x - ${m}}`, tag: "+polynomial_division_slip", fb: `The remainder goes over the divisor, $x + ${m}$.` },
            { latex: over(pp + m, qq - m * (pp + m)), tag: "+polynomial_division_slip", fb: `Subtract $x(x + ${m})$ from the numerator. This adds the $${co(m)}$ instead.` },
            ...(lead === 0 ? [] : [{ latex: over(lead, qq + m * lead), tag: "+polynomial_division_slip", fb: `Subtract the last product, $${m}(${lead})$, from the constant. This adds it.` }])
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Use polynomial division or test a value of $x$ in each choice.", `Divide the first terms: $x^2 \\div x = x$. Then subtract $x(x + ${m})$ from the numerator.`],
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
      st(`Move everything to one side; do not divide by $x - ${a}$.`, `x(x - ${a}) ${b < 0 ? "+" : "-"} ${times} = 0`),
      st("Factor out the common factor.", `(x - ${a})${factorOf(b)} = 0`),
      st("Set each factor equal to 0.", `x - ${a} = 0 \\Rightarrow x = ${a},\\quad ${lin(1, -b)} = 0 \\Rightarrow x = ${b}`)
    ];
    return {
      stem: `What are all the solutions of $x(x - ${a}) = ${b < 0 ? "-" : ""}${Math.abs(b) === 1 && b > 0 ? `x - ${a}` : times}$?`,
      variant,
      band: 6,
      answer: both,
      choices: {
        key: { label: both },
        wrong: [
          { label: `$x = ${b}$ only`, tag: "divided_by_variable_lost_root", fb: `Dividing both sides by $x - ${a}$ loses the root $x = ${a}$.` },
          { label: `$x = ${a}$ only`, tag: "+divided_by_variable_lost_root", fb: `Both factors give a solution. This leaves out $x = ${b}$.` },
          { label: two(-a, b), tag: "+factor_root_sign_flip", fb: `The factor $x - ${a}$ is zero at $x = ${a}$, not at $x = -${a}$.` },
          { label: two(a, -b), tag: "+factor_root_sign_flip", fb: `The factor $${lin(1, -b)}$ is zero at $x = ${b}$, not at $x = ${-b}$.` }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Never divide by an expression that can be zero.", `Subtract the right side so that one side is 0. Both terms then share the factor $x - ${a}$.`],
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
