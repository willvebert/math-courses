/** Unit 4 generators: quadratics (solve, forms, Vieta, discriminant, nonlinear systems, regression, triage, structure). */
import { Rational } from "@vdm/math-kernel";
import { R, agreeAt, choiceIntegrity, co, faded, fits, lin, metaOf, numeric, par, pickDistinct, polyLatex, rs, sample, tex, valueAt, visualTable, type Draft, type Step, type SkillGen } from "./kit.ts";
import { chain, factored, fracEq, negate, plus, polyAt, sg, st, subAt, termsAt } from "./kit2.ts";

const PROBES = [-4, -3, -2, -1, 1, 2, 3, 4, 6];
const sameOnlyKey = (p: import("@vdm/contracts").ProblemObject, stem: string): boolean => {
  let same = 0;
  for (const c of p.choices ?? []) {
    const eq = agreeAt(stem, c.latex ?? "", "x", PROBES);
    if (eq) same++;
    if (eq !== c.isCorrect) return false;
  }
  return same === 1 && choiceIntegrity(p);
};

/* ---------- U4.S1 · solving quadratics ---------- */

export const u4s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["zero", "rearranged", "named"] as const);
        const [r1, r2] = pickDistinct(rng, -9, 9, 2) as [number, number];
        const a = rng.pick([1, 1, 2, 3]);
        const wantMax = rng.next() < 0.5;
        const hi = Math.max(r1, r2);
        const lo = Math.min(r1, r2);
        const b = -a * (r1 + r2);
        const c = a * r1 * r2;
        const ans = wantMax ? hi : lo;
        const ask = wantMax ? "greater" : "lesser";
        let lhs: number[] = [a, b, c];
        let rhs: number[] = [0];
        let stem = `What is the ${ask} solution to the equation $${polyLatex(lhs)} = 0$?`;
        if (variant === "rearranged") {
          // a x^2 = -b x - c
          lhs = [a, 0, 0];
          rhs = [-b, -c];
          stem = `What is the ${ask} solution to the equation $${polyLatex(lhs)} = ${polyLatex(rhs)}$?`;
        }
        if (variant === "named") {
          lhs = [a, b, 0];
          rhs = [-c];
          stem = `What is the ${ask} solution to $${polyLatex(lhs)} = ${-c}$?`;
        }
        return {
          stem,
          variant,
          band: 2,
          spr: true,
          answer: String(ans),
          steps: [
            ...(variant === "zero" ? [] : [st("Move everything to one side.", `${polyLatex([a, b, c])} = 0`)]),
            ...(a === 1 ? [] : [st(`Divide every term by ${a}.`, `${polyLatex([1, b / a, c / a])} = 0`)]),
            st(c === 0 ? "Factor out $x$." : `Find two numbers that multiply to ${c / a} and add to ${b / a}. They are ${-r1} and ${-r2}, so factor.`, `${r1 === 0 ? factored(r2, r1) : factored(r1, r2)} = 0`),
            st("Set each factor equal to 0.", `x = ${r1}\\ \\text{or}\\ x = ${r2}`),
            st(`Choose the ${ask} solution.`, `${ans} ${wantMax ? ">" : "<"} ${wantMax ? lo : hi}`)
          ],
          hints: ["Set the equation equal to zero, then factor.", c === 0 ? `Write it as $${polyLatex([a, b, c])} = 0$. Both terms share an $x$, so factor it out.` : `Write it as $${polyLatex([1, b / a, c / a])} = 0$${a === 1 ? "" : ` (after you divide by ${a})`}. Find two numbers that multiply to ${c / a} and add to ${b / a}.`],
          traps: [{ tag: "factor_root_sign_flip", match: String(-ans), feedback: "A factor $(x - r)$ gives the solution $x = +r$." }].filter((t) => Number(t.match) !== ans),
          params: { variant, lhs, rhs, wantMax }
        };
      },
      () => ({ stem: "What is the greater solution to the equation $x^2 - 5x + 6 = 0$?", variant: "zero", band: 2, spr: true, answer: "3", steps: [st("Factor.", "(x - 2)(x - 3) = 0"), st("Set each factor equal to 0.", "x = 2\\quad\\text{or}\\quad x = 3"), st("Choose the greater solution.", "x = 3")], hints: ["Can the left side be factored?", "Find two numbers that multiply to 6 and add to $-5$."], params: { variant: "zero", lhs: [1, -5, 6], rhs: [0], wantMax: true } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const sols: number[] = [];
    const pad = (c: number[]): number[] => [...Array(3 - c.length).fill(0), ...c];
    const L = pad(q.lhs);
    const Rr = pad(q.rhs);
    for (let x = -80; x <= 80; x++) if (polyAt(L, x) === polyAt(Rr, x)) sols.push(x);
    if (sols.length !== 2) return false;
    return (q.wantMax ? Math.max(...sols) : Math.min(...sols)) === Number(p.answer.canonical);
  }
};

/* ---------- U4.S2 · quadratic forms ---------- */

export const u4s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["vertex", "vertex", "minimum", "coordinate"] as const);
    const a = variant === "vertex" ? rng.pick([1, 2, 3]) : 1;
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.nonZeroInt(-9, 9);
    const poly = [a, -2 * a * h, a * h * h + k];
    const stem = polyLatex(poly);
    const fx = (hh: number, kk: number, aa = a) => `${aa === 1 ? "" : aa}${hh === 0 ? "x" : `(x ${sg(-hh)})`}^2${kk === 0 ? "" : ` ${sg(kk)}`}`;
    if (variant === "vertex") {
      return {
        stem: `Which of the following is equivalent to $${stem}$ and shows the vertex of its graph as a constant or squared term?`,
        variant,
        band: 4,
        answer: fx(h, k),
        choices: {
          key: { latex: fx(h, k) },
          wrong: [
            { latex: fx(-h, k), tag: "vertex_h_sign_flip", fb: "The vertex form is $(x - h)^2$, so $h$ takes the opposite sign of the number inside." },
            { latex: fx(h, -k), tag: "+complete_square_unbalanced", fb: `The constant has the wrong sign. It is ${poly[2]} minus ${a * h * h}, not the other way round.` },
            { latex: fx(h, poly[2] as number), tag: "+complete_square_unbalanced", fb: "The constant $k$ is not the original constant term; it changes when you complete the square." },
            { latex: fx(h, (poly[2] as number) + a * h * h), tag: "+complete_square_unbalanced", fb: `Completing the square adds ${a * h * h}, so subtract ${a * h * h} from the constant. This adds it again.` },
            { latex: fx(2 * h, k), tag: "+complete_square_unbalanced", fb: `Take half of the $x$-coefficient${a === 1 ? "" : ` after you factor out ${a}`}. This uses all of it.` }
          ]
        },
        steps: [
          ...(a === 1 ? [] : [st(`Factor ${a} out of the $x$ terms.`, `${stem} = ${a}(x^2 ${plus(-2 * h, "x")}) ${sg(poly[2] as number)}`.replace(" + 0", ""))]),
          st(`Half of ${-2 * h} is ${-h}, and its square is ${h * h}. Add and subtract it inside.`, `${a === 1 ? "" : a}(x^2 ${plus(-2 * h, "x")} + ${h * h} - ${h * h})${poly[2] === 0 ? "" : ` ${sg(poly[2] as number)}`}`),
          st("Write the first three terms as a square, and combine the numbers.", `${fx(h, k)}`),
          st(`The vertex is $(${h}, ${k})$, and both numbers show in this form. Check at $x = ${h}$.`, `${chain(subAt(poly, h), termsAt(poly, h), k)}`)
        ],
        hints: ["Expand each choice or test a value of $x$.", `To build the form yourself, start with $x^2 ${plus(-2 * h, "x")}$. Take half of ${-2 * h} and square it: $${par(-h)}^2 = ${h * h}$.`],
        params: { variant, stem }
      };
    }
    const key = variant === "minimum" ? k : h;
    const label = variant === "minimum" ? "minimum value" : "$x$-coordinate of the vertex";
    return {
      stem: variant === "minimum" ? `The function $f(x) = ${stem}$ has a minimum value. What is the minimum value of $f$?` : `The graph of $f(x) = ${stem}$ is a parabola. What is the $x$-coordinate of its vertex?`,
      variant,
      band: 3,
      answer: String(key),
      choices: numeric(R(key), [
        [variant === "minimum" ? h : k, "wrong_coordinate_reported", `That is the other coordinate of the vertex; the question asks for the ${label}.`],
        [-key, variant === "minimum" ? "complete_square_unbalanced" : "vertex_h_sign_flip", variant === "minimum" ? `The sign is reversed. Substitute $x = ${h}$ into $f$ to check.` : `The vertex is at $x = -\\frac{b}{2a}$. The minus sign was dropped.`],
        [poly[2] as number, "+wrong_point_read", "The constant term is the $y$-intercept, not the vertex."],
        ...((variant === "minimum"
          ? [
              [k + 2 * h * h, "+complete_square_unbalanced", `Completing the square adds ${h * h}, so subtract ${h * h} from the constant. This adds it again.`],
              [k + 4 * h * h, "+vertex_h_sign_flip", `This is $f(${-h})$. The vertex is at $x = ${h}$.`]
            ]
          : [
              [2 * h, "+vieta_forgot_divide_a", "This is $-\\frac{b}{a}$. The vertex is at $x = -\\frac{b}{2a}$, so divide by 2 as well."],
              [-2 * h, "+wrong_target_quantity", "This is $b$, the number in front of $x$."]
            ]) as Array<[number, string, string]>)
      ]),
      steps: [
        st(`Use $x = -\\frac{b}{2a}$ with $a = 1$ and $b = ${-2 * h}$.`, `x = \\frac{${negate(-2 * h)}}{2(1)} = ${h}`),
        st(variant === "minimum" ? "The graph opens up, so the minimum is the value of $f$ at that $x$." : "Check by completing the square. The same number shows in the vertex form.", variant === "minimum" ? `f(${h}) = ${chain(subAt(poly, h), termsAt(poly, h), k)}` : `${stem} = ${fx(h, k)}`),
        st(`The vertex is $(${h}, ${k})$. The question asks for the ${label}.`, String(key))
      ],
      hints: ["Complete the square or use $-b/2a$.", `Here $a = 1$ and $b = ${-2 * h}$, so the vertex is at $x = -\\frac{b}{2a} = ${negate(-2 * h)} \\div 2$.${variant === "minimum" ? " The minimum is the value of $f$ there." : ""}`],
      params: { variant, poly, h, k }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "vertex") return sameOnlyKey(p, q.stem as string);
    let best = 0;
    let bestX = -999;
    for (let x = -40; x <= 40; x++) {
      const v = polyAt(q.poly, x);
      if (bestX === -999 || v < best) {
        best = v;
        bestX = x;
      }
    }
    const key = p.choices?.find((c) => c.isCorrect)?.latex;
    return key === String(m.variant === "minimum" ? best : bestX) && choiceIntegrity(p);
  }
};

/* ---------- U4.S3 · Vieta & symmetry ---------- */

export const u4s3: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["sum", "product", "axis"] as const);
        const [r1, r2] = pickDistinct(rng, -9, 9, 2) as [number, number];
        const a = rng.pick([1, 2, 3, 4]);
        const b = -a * (r1 + r2);
        const c = a * r1 * r2;
        const poly = polyLatex([a, b, c]);
        if (variant === "axis") {
          const ans = Rational.of(r1 + r2, 2);
          return {
            stem: `The graph of $y = ${poly}$ crosses the $x$-axis at two points. What is the $x$-coordinate of the vertex?`,
            variant,
            band: 5,
            spr: true,
            answer: rs(ans),
            steps: [
              st("The vertex is halfway between the zeros, at $x = -\\frac{b}{2a}$.", `a = ${a},\\quad b = ${b}`),
              st("Substitute the numbers.", `x = ${chain(`\\frac{${negate(b)}}{2(${a})}`, tex(ans))}`),
              st(`Check with the zeros, $x = ${r1}$ and $x = ${r2}$. Their midpoint is the same.`, `${chain(`\\frac{${r1} ${sg(r2)}}{2}`.replace(" + 0", ""), tex(ans))}`)
            ],
            hints: ["The parabola is symmetric about its vertex.", `Here $a = ${a}$ and $b = ${b}$. The vertex is halfway between the zeros, at $x = -\\frac{b}{2a}$.`],
            traps: [{ tag: "vieta_missing_negative", match: rs(Rational.of(b, 2 * a)), feedback: "Axis $x = -b/(2a)$: keep the negative sign." }].filter((t) => t.match !== rs(ans) && fits(t.match)),
            params: { variant, a, b, c }
          };
        }
        const ans = variant === "sum" ? Rational.of(-b, a) : Rational.of(c, a);
        const wrong1 = variant === "sum" ? Rational.of(b, a) : Rational.of(c, 1);
        const wrong2 = Rational.of(-b, 1);
        const traps = [
          { tag: variant === "sum" ? "vieta_missing_negative" : "vieta_forgot_divide_a", match: rs(wrong1), feedback: variant === "sum" ? "The sum of the solutions is $-b/a$, with the negative sign." : "The product is $c/a$; divide by $a$." },
          ...(variant === "sum" ? [{ tag: "vieta_forgot_divide_a", match: rs(wrong2), feedback: "Divide $-b$ by $a$." }] : [])
        ].filter((t) => t.match !== rs(ans) && fits(t.match));
        return {
          stem: `What is the ${variant === "sum" ? "sum" : "product"} of the solutions to $${poly} = 0$?`,
          variant,
          band: 4,
          spr: true,
          answer: rs(ans),
          steps: [
            st(`For $ax^2 + bx + c = 0$, the ${variant} of the solutions is $${variant === "sum" ? "-\\frac{b}{a}" : "\\frac{c}{a}"}$.`, `a = ${a},\\quad ${variant === "sum" ? `b = ${b}` : `c = ${c}`}`),
            st("Substitute the numbers.", `${chain(`\\frac{${variant === "sum" ? negate(b) : c}}{${a}}`, tex(ans))}`),
            st(`Check: the solutions are ${r1} and ${r2}.`, variant === "sum" ? `${r1} + ${par(r2)} = ${r1 + r2}` : `${par(r1)}\\cdot ${par(r2)} = ${r1 * r2}`)
          ],
          hints: ["You do not need to find the solutions.", variant === "sum" ? `Here $a = ${a}$ and $b = ${b}$. The sum of the solutions is $-\\frac{b}{a}$.` : `Compare $${poly}$ with $ax^2 + bx + c$ to find $a$ and $c$. The product of the solutions is $\\frac{c}{a}$.`],
          traps,
          params: { variant, a, b, c }
        };
      },
      () => ({ stem: "What is the sum of the solutions to $x^2 - 7x + 10 = 0$?", variant: "sum", band: 4, spr: true, answer: "7", steps: [st("The sum of the solutions is $-\\frac{b}{a}$. Here $a = 1$ and $b = -7$.", "-\\frac{-7}{1} = 7"), st("Check by factoring.", "(x - 2)(x - 5) = 0 \\Rightarrow 2 + 5 = 7")], hints: ["You can find the sum without solving.", "Here $a = 1$ and $b = -7$. Use $-\\frac{b}{a}$."], params: { variant: "sum", a: 1, b: -7, c: 10 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const roots: number[] = [];
    for (let x = -60; x <= 60; x++) if (q.a * x * x + q.b * x + q.c === 0) roots.push(x);
    if (roots.length !== 2) return false;
    const [x1, x2] = roots as [number, number];
    const exp = m.variant === "sum" ? Rational.of(x1 + x2) : m.variant === "product" ? Rational.of(x1 * x2) : Rational.of(x1 + x2, 2);
    return Rational.parse(p.answer.canonical).eq(exp);
  }
};

/* ---------- U4.S4 · discriminant & constant k ---------- */

export const u4s4: SkillGen = {
  make(rng) {
    const variant = rng.pick(["one", "onea", "none"] as const);
    if (variant === "one") {
      const m = rng.int(1, 9);
      const b = 2 * m;
      const sign = rng.next() < 0.5 ? 1 : -1;
      const steps = [
        st("One real solution means the discriminant is zero.", `b^2 - 4ac = 0`),
        st("Substitute.", `${par(sign * b)}^2 - 4(1)(k) = 0 \\Rightarrow ${b * b} - 4k = 0`),
        st("Add $4k$ to both sides.", `4k = ${b * b}`),
        st("Divide by 4.", `k = \\frac{${b * b}}{4} = ${m * m}`)
      ];
      return {
        stem: `In the equation $x^2 ${sg(sign * b)}x + k = 0$, $k$ is a constant. The equation has exactly one real solution. What is the value of $k$?`,
        variant,
        band: 5,
        spr: true,
        answer: String(m * m),
        steps,
        fadedSteps: faded(steps),
        hints: ["Exactly one real solution: set $b^2 - 4ac$ equal to zero.", `Here $a = 1$, $b = ${sign * b}$ and $c = k$. Substitute: $${par(sign * b)}^2 - 4(1)(k) = 0$.`],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(b * b), feedback: "The discriminant is $b^2 - 4ac$; do not drop the $4a$." }],
        params: { variant, b: sign * b }
      };
    }
    if (variant === "onea") {
      const m = rng.int(1, 6);
      const c = rng.pick([1, 2, 3, 4, 6, 9, 12]);
      const ans = Rational.of(m * m, c);
      const b = 2 * m;
      const steps = [
        st("One real solution means the discriminant is zero.", `b^2 - 4ac = 0`),
        st("Substitute.", `${b}^2 - 4(k)(${c}) = 0 \\Rightarrow ${b * b} - ${4 * c}k = 0`),
        st(`Add $${4 * c}k$ to both sides.`, `${4 * c}k = ${b * b}`),
        st(`Divide by ${4 * c}.`, `k = ${fracEq(b * b, 4 * c)}`)
      ];
      return {
        stem: `In the equation $kx^2 + ${b}x + ${c} = 0$, $k$ is a nonzero constant. The equation has exactly one real solution. What is the value of $k$?`,
        variant,
        band: 6,
        spr: true,
        answer: rs(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Set the discriminant to zero; $k$ is the leading coefficient.", `Here $a = k$, $b = ${b}$ and $c = ${c}$. Substitute: $${b}^2 - 4(k)(${c}) = 0$.`],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: rs(Rational.of(b * b, c)), feedback: "Include the factor $4$ in $4ac$." }].filter((t) => fits(t.match) && t.match !== rs(ans)),
        params: { variant, b, c }
      };
    }
    const b = rng.int(3, 11) * rng.pick([1, -1]);
    const ans = Math.floor((b * b) / 4) + 1;
    const steps = [
      st("No real solutions means a negative discriminant.", `b^2 - 4ac < 0`),
      st("Substitute.", `${par(b)}^2 - 4(1)(k) < 0 \\Rightarrow ${b * b} - 4k < 0`),
      st("Solve for $k$.", `4k > ${b * b} \\Rightarrow k > ${fracEq(b * b, 4)}`),
      st("Take the least integer greater than that.", `k = ${ans}`)
    ];
    return {
      stem: `The equation $x^2 ${sg(b)}x + k = 0$ has no real solutions, where $k$ is an integer. What is the least possible value of $k$?`,
      variant,
      band: 6,
      spr: true,
      answer: String(ans),
      steps,
      fadedSteps: faded(steps),
      hints: ["No real solutions: the discriminant is negative. $k$ must be strictly greater than the boundary.", `Here $a = 1$, $b = ${b}$ and $c = k$. Substitute: $${par(b)}^2 - 4(1)(k) < 0$.`],
      traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(Math.floor((b * b) / 4)), feedback: "At the boundary the discriminant is zero (one solution), so $k$ must be larger." }].filter((t) => Number(t.match) !== ans),
      params: { variant, b }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "one") return q.b * q.b - 4 * Number(p.answer.canonical) === 0;
    if (m.variant === "onea") return Rational.of(q.b * q.b).sub(Rational.parse(p.answer.canonical).mul(4 * q.c)).isZero();
    for (let k = -100; k <= 100; k++) if (q.b * q.b - 4 * k < 0) return k === Number(p.answer.canonical);
    return false;
  }
};

/* ---------- U4.S5 · line–parabola systems ---------- */

export const u4s5: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["intersect", "tangent"] as const);
        const b = rng.int(-4, 4);
        const c = rng.int(-6, 6);
        if (variant === "tangent") {
          const mm = b + 2 * rng.nonZeroInt(-4, 4);
          const n = c - ((b - mm) * (b - mm)) / 4;
          if (!Number.isInteger(n) || Math.abs(n) > 99) return null;
          return {
            stem: `$$\\begin{aligned} y &= ${polyLatex([1, b, c])} \\\\ y &= ${mm === 0 ? "n" : `${lin(mm, 0)} + n`} \\end{aligned}$$ In the system above, $n$ is a constant and the graphs intersect at exactly one point. What is the value of $n$?`,
            variant,
            band: 6,
            spr: true,
            answer: String(n),
            steps: [
              st("Set the expressions equal and move everything to one side.", `${polyLatex([1, b - mm, c])} - n = 0`),
              st(`One intersection means the discriminant is zero. Here $a = 1$, $b = ${b - mm}$ and $c = ${c === 0 ? "-n" : `${c} - n`}$.`, `${par(b - mm)}^2 - 4(1)(${c === 0 ? "-n" : `${c} - n`}) = 0`),
              st("Multiply out.", `${(b - mm) ** 2}${c === 0 ? "" : ` ${sg(-4 * c)}`} + 4n = 0`),
              st("Move the numbers to the other side, and divide by 4.", `4n = ${4 * n} \\Rightarrow n = ${n}`)
            ],
            hints: ["Equate the two $y$-expressions. One solution means the discriminant is zero.", `Set them equal, and move everything to one side: $${polyLatex([1, b - mm, c])} - n = 0$. Then use $b^2 - 4ac = 0$.`],
            traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(c - (b - mm) * (b - mm)), feedback: "The discriminant subtracts $4ac$, not $ac$." }].filter((t) => Number(t.match) !== n && fits(t.match)),
            params: { variant, b, c, m: mm }
          };
        }
        const [r1, r2] = pickDistinct(rng, -8, 8, 2) as [number, number];
        const m = rng.int(-3, 3);
        const n = rng.int(-6, 6);
        // x^2 + b x + c = m x + n  ->  x^2 + (b-m)x + (c-n) = 0 with roots r1,r2: b' = -(r1+r2), c' = r1 r2
        const b2 = m - (r1 + r2);
        const c2 = n + r1 * r2;
        const hi = Math.max(r1, r2);
        return {
          stem: `$$\\begin{aligned} y &= ${polyLatex([1, b2, c2])} \\\\ y &= ${lin(m, n)} \\end{aligned}$$ The system above has two solutions $(x, y)$. What is the greater $x$-coordinate?`,
          variant,
          band: 5,
          spr: true,
          answer: String(hi),
          steps: [
            st("Set the two expressions for $y$ equal.", `${polyLatex([1, b2, c2])} = ${lin(m, n)}`),
            st("Move everything to one side.", `${polyLatex([1, b2 - m, c2 - n])} = 0`),
            st("Factor.", `${r1 === 0 ? factored(r2, r1) : factored(r1, r2)} = 0`),
            st("Set each factor equal to 0.", `x = ${r1}\\ \\text{or}\\ x = ${r2}`),
            st("The question asks for the greater $x$-coordinate.", `${hi} > ${Math.min(r1, r2)}`)
          ],
          hints: ["Equate the right sides, then solve the quadratic.", `Set them equal: $${polyLatex([1, b2, c2])} = ${lin(m, n)}$. Then move everything to the left side.`],
          traps: [{ tag: "wrong_coordinate_reported", match: String(m * hi + n), feedback: "That is the $y$-coordinate; the question asks for $x$." }].filter((t) => Number(t.match) !== hi && fits(t.match)),
          params: { variant, b2, c2, m, n }
        };
      },
      () => ({ stem: "$$\\begin{aligned} y &= x^2 - 3x \\\\ y &= x + 5 \\end{aligned}$$ The system above has two solutions $(x, y)$. What is the greater $x$-coordinate?", variant: "intersect", band: 5, spr: true, answer: "5", steps: [st("Set the two expressions for $y$ equal.", "x^2 - 3x = x + 5"), st("Move every term to one side and factor.", "x^2 - 4x - 5 = 0 \\Rightarrow (x - 5)(x + 1) = 0"), st("The solutions are $5$ and $-1$. Choose the greater one.", "x = 5")], hints: ["Both equations give the same $y$ where the graphs meet.", "Set the two expressions for $y$ equal: $x^2 - 3x = x + 5$."], params: { variant: "intersect", b2: -3, c2: 0, m: 1, n: 5 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const hits: number[] = [];
    if (m.variant === "tangent") {
      // n is the answer: the line meets the parabola in exactly one integer-or-half point at that n.
      const n = Number(p.answer.canonical);
      for (let x2 = -400; x2 <= 400; x2++) {
        const x = x2 / 2;
        if (Math.abs(x * x + q.b * x + q.c - (q.m * x + n)) < 1e-9) hits.push(x);
      }
      // The graphs touch at one x (discriminant zero) and nowhere else; a nearby n gives none or two.
      let other = 0;
      for (const dn of [-1, 1]) {
        let cnt = 0;
        for (let x2 = -400; x2 <= 400; x2++) {
          const x = x2 / 2;
          if (Math.abs(x * x + q.b * x + q.c - (q.m * x + n + dn)) < 1e-9) cnt++;
        }
        other += cnt === 1 ? 1 : 0;
      }
      return hits.length === 1 && other === 0;
    }
    for (let x = -80; x <= 80; x++) if (x * x + q.b2 * x + q.c2 === q.m * x + q.n) hits.push(x);
    return hits.length === 2 && Math.max(...hits) === Number(p.answer.canonical);
  }
};

/* ---------- U4.S6 · quadratic regression from tables ---------- */

/** Finds `a`, `b` and `c` of `ax^2 + bx + c` from the first three rows of a table. */
function fromRows(xs: number[], ys: number[], [a, b, c]: [number, number, number]): { hint: string; steps: Step[] } {
  const [x1, x2, x3] = xs as [number, number, number];
  const [y1, y2, y3] = ys as [number, number, number];
  const row = (x: number, y: number) => (x === 0 ? `c = ${y}` : `${co(x * x, "a")} + ${co(x, "b")} + c = ${y}`);
  const [s1, s2] = [(y2 - y1) / (x2 - x1), (y3 - y2) / (x3 - x2)];
  const each = (p: number, q: number, s: number) => `${co(p + q, "a")} + b = ${s}`;
  const over = (p: number, q: number) => (q - p === 1 ? "" : ` and divide by ${q - p}`);
  return {
    hint: `The first two rows give $${row(x1, y1)}$ and $${row(x2, y2)}$. Subtract them to remove $c$.`,
    steps: [
      st("Write $f(x) = ax^2 + bx + c$, and substitute the first three rows.", `${row(x1, y1)},\\quad ${row(x2, y2)},\\quad ${row(x3, y3)}`),
      st(`Subtract the first equation from the second${over(x1, x2)}.`, each(x1, x2, s1)),
      st(`Subtract the second equation from the third${over(x2, x3)}.`, each(x2, x3, s2)),
      st("Subtract those two results to find $a$.", `${co(x3 - x1, "a")} = ${s2} - ${par(s1)} = ${s2 - s1}${x3 - x1 === 1 ? "" : ` \\Rightarrow a = ${a}`}`),
      st("Substitute $a$ to find $b$.", `${x1 + x2 === 1 ? a : `${x1 + x2}(${a})`} + b = ${s1} \\Rightarrow b = ${b}`),
      st("Substitute into the first row to find $c$.", x1 === 0 ? `c = ${c}` : `${subAt([a, b, 0], x1)} + c = ${y1} \\Rightarrow c = ${c}`)
    ]
  };
}

export const u4s6: SkillGen = {
  make(rng) {
    const variant = rng.pick(["equation", "predict"] as const);
    const a = rng.pick([1, 2, 3, -1, -2]);
    const b = rng.int(-6, 6);
    const c = rng.int(-8, 8);
    const xs = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort((u, v) => u - v);
    const ys = xs.map((x) => polyAt([a, b, c], x));
    const visual = visualTable(["x", "f(x)"], xs.map((x, i) => [String(x), String(ys[i])]));
    const fit = fromRows(xs, ys, [a, b, c]);
    if (variant === "equation") {
      const eq = (aa: number, bb: number, cc: number) => polyLatex([aa, bb, cc]);
      const [grow, x1] = [a > 0 ? 1 : -1, xs[0] as number];
      return {
        stem: "The table shows values of the quadratic function $f$. Which equation defines $f(x)$?",
        visual,
        variant,
        band: 4,
        answer: eq(a, b, c),
        choices: {
          key: { latex: eq(a, b, c) },
          wrong: [
            { latex: eq(a, -b, c), tag: "+equation_sign_slip", fb: `The $x$ term has the wrong sign. Test the row $x = ${xs[3]}$.` },
            { latex: eq(a, b, c + 1), tag: "desmos_regression_nonzero_residual", fb: "Check every row; a residual of zero is needed." },
            { latex: eq(-a, b, c), tag: "+equation_sign_slip", fb: `The $x^2$ term has the wrong sign. Test the row $x = ${xs[3]}$.` },
            { latex: eq(a + grow, b, c - grow * x1 * x1), tag: "+table_row_unchecked", fb: `This matches the row $x = ${x1}$, but not the other rows.` },
            { latex: eq(a, b + 1, c - x1), tag: "+table_row_unchecked", fb: `This matches the row $x = ${x1}$, but not the other rows.` }
          ]
        },
        steps: [
          ...fit.steps,
          st("Write the equation, and check it with the last row.", `f(${xs[3]}) = ${chain(subAt([a, b, c], xs[3] as number), ys[3] as number)}`),
          st("In Desmos, you can also enter the table and type $y_1 \\sim ax_1^2 + bx_1 + c$. It gives the same values.", `f(x) = ${eq(a, b, c)}`)
        ],
        hints: ["Test each equation at two table rows.", `Use the row $x = ${xs[1]}$. Substitute ${xs[1]} for $x$ in each choice. Which choices give ${ys[1]}?`],
        params: { variant, pts: xs.map((x, i) => [x, ys[i]]) }
      };
    }
    const t = rng.pick([8, 9, 10, 11, 12].filter((v) => !xs.includes(v)));
    const key = polyAt([a, b, c], t);
    /** Where the line through row `i` and the last row reaches `t`. */
    const straight = (i: number) => {
      const [xi, yi, xn, yn] = [xs[i], ys[i], xs[3], ys[3]] as [number, number, number, number];
      return yn + ((yn - yi) / (xn - xi)) * (t - xn);
    };
    return {
      stem: `The table shows values of the quadratic function $f$. What is the value of $f(${t})$?`,
      visual,
      variant,
      band: 5,
      answer: String(key),
      choices: numeric(R(key), [
        [straight(2), "+model_type_mixup", "This continues the last two rows in a straight line. A quadratic does not grow at a constant rate."],
        [straight(0), "+model_type_mixup", "This continues the first and last rows in a straight line. A quadratic does not grow at a constant rate."],
        [a * t + b * t + c, "+substitution_slip", `This leaves out the exponent. Square ${t} before you multiply by $a$.`],
        ...(b === 0 ? [] : [[key - 2 * b * t, "+equation_sign_slip", "This uses the wrong sign for $b$. Test your equation in two rows of the table."] as [number, string, string]]),
        ...(c === 0 ? [] : [[key - c, "+substitution_slip", "This leaves out the constant, $c$."] as [number, string, string]])
      ]),
      steps: [
        ...fit.steps,
        st(`Substitute $x = ${t}$ into $f(x) = ${polyLatex([a, b, c])}$.`, `f(${t}) = ${chain(subAt([a, b, c], t), termsAt([a, b, c], t), key)}`),
        st("In Desmos, you can also enter the table, type $y_1 \\sim ax_1^2 + bx_1 + c$, and evaluate the result.")
      ],
      hints: ["The rows give the equation; do not extrapolate with a constant difference.", `Write $f(x) = ax^2 + bx + c$. ${fit.hint}`],
      params: { variant, pts: xs.map((x, i) => [x, ys[i]]), t }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const pts = m.params.pts as Array<[number, number]>;
    if (m.variant === "equation") {
      let good = 0;
      for (const c of p.choices ?? []) {
        const fits4 = pts.every(([x, y]) => valueAt(c.latex ?? "", { x }) === y);
        if (fits4) good++;
        if (fits4 !== c.isCorrect) return false;
      }
      return good === 1 && choiceIntegrity(p);
    }
    // Exact Lagrange interpolation through the first three points, then confirm the 4th lies on it.
    const L = (x: number): Rational => {
      let sum = Rational.of(0);
      for (let i = 0; i < 3; i++) {
        let term = Rational.of((pts[i] as [number, number])[1]);
        for (let j = 0; j < 3; j++) if (i !== j) term = term.mul(Rational.of(x - (pts[j] as [number, number])[0], (pts[i] as [number, number])[0] - (pts[j] as [number, number])[0]));
        sum = sum.add(term);
      }
      return sum;
    };
    if (!L((pts[3] as [number, number])[0]).eq((pts[3] as [number, number])[1])) return false;
    return p.choices?.find((c) => c.isCorrect)?.latex === rs(L(m.params.t)) && choiceIntegrity(p);
  }
};

/* ---------- U4.S7 · strategy triage ---------- */

const FACTOR = "Factor it: small integer roots";
const VIETA = "Vieta: sum or product of the roots";
const DISC = "Discriminant: count solutions or find $k$";
const ZEROS = "Desmos: graph and read the zeros";
const SQRT = "Complete the square or use structure";
const bestQuad = (f: { asksSumOrProduct: boolean; asksCountOrK: boolean; ugly: boolean; vertex: boolean }): string =>
  f.asksSumOrProduct ? VIETA : f.asksCountOrK ? DISC : f.ugly ? ZEROS : f.vertex ? SQRT : FACTOR;

export const u4s7: SkillGen = {
  make(rng) {
    const kind = rng.pick(["sum", "count", "ugly", "small", "vertex"] as const);
    const [r1, r2] = pickDistinct(rng, 1, 9, 2) as [number, number];
    let stem: string;
    let look: string;
    let why: Step[];
    switch (kind) {
      case "sum":
        stem = `What is the sum of the solutions to $${polyLatex([1, -(r1 + r2), r1 * r2])} = 0$? Which approach is fastest?`;
        look = `The question asks for the sum of the solutions, not for each one. Which method uses only the ${-(r1 + r2)} in front of $x$?`;
        why = [st("The sum of the solutions is $-\\frac{b}{a}$. Here $a = 1$ and $b = " + -(r1 + r2) + "$, so one step gives the answer without solving.", `\\frac{-(${-(r1 + r2)})}{1} = ${r1 + r2}`)];
        break;
      case "count":
        stem = `For which value of $k$ does $x^2 ${sg(2 * r1)}x + k = 0$ have exactly one real solution? Which approach is fastest?`;
        look = `Here $a = 1$, $b = ${2 * r1}$ and $c = k$. Which expression built from $a$, $b$ and $c$ tells you how many real solutions there are?`;
        why = [st("\"Exactly one real solution\" means $b^2 - 4ac = 0$, and that leaves one short equation for $k$.", `${2 * r1}^2 - 4k = 0 \\Rightarrow k = ${r1 * r1}`)];
        break;
      case "ugly":
        stem = `What is the positive solution to $0.37x^2 - 1.82x - 4.15 = 0$, to the nearest hundredth? Which approach is fastest?`;
        look = "The numbers are 0.37, 1.82 and 4.15, and the answer is rounded. Would you expect small whole-number factors?";
        why = [
          st("Decimal numbers and a rounded answer mean that factoring won't work. By hand, the quadratic formula takes a lot of arithmetic.", "x = \\frac{1.82 + \\sqrt{1.82^2 + 4(0.37)(4.15)}}{2(0.37)} \\approx 6.61"),
          st("In Desmos, you type the equation once and read the same positive zero from the graph.")
        ];
        break;
      case "vertex":
        stem = `What is the minimum value of $${polyLatex([1, -2 * r1, r1 * r1 + r2])}$? Which approach is fastest?`;
        look = `The question asks for a minimum value, not for solutions. Compare $x^2 - ${2 * r1}x$ with the expanded form of $(x - ${r1})^2$.`;
        why = [
          st(`Half of ${2 * r1} is ${r1}, so the first two terms fit a square.`, `${polyLatex([1, -2 * r1, r1 * r1 + r2])} = (x - ${r1})^2 + ${r2}`),
          st("A square is never less than 0, so the number that is added is the minimum. You can read it from this form.", `(x - ${r1})^2 \\ge 0`)
        ];
        break;
      default:
        stem = `What are the solutions to $${polyLatex([1, -(r1 + r2), r1 * r2])} = 0$? Which approach is fastest?`;
        look = `The numbers are small. Can you find two whole numbers that multiply to ${r1 * r2} and add to ${r1 + r2}?`;
        why = [st(`Two whole numbers multiply to ${r1 * r2} and add to ${r1 + r2}, so the factors take a few seconds to find.`, `(x - ${r1})(x - ${r2}) = 0 \\Rightarrow x = ${r1}\\ \\text{or}\\ x = ${r2}`)];
    }
    const f = { asksSumOrProduct: kind === "sum", asksCountOrK: kind === "count", ugly: kind === "ugly", vertex: kind === "vertex" };
    const key = bestQuad(f);
    const pool = [FACTOR, VIETA, DISC, ZEROS, SQRT].filter((s) => s !== key);
    return {
      stem,
      variant: kind,
      band: 5,
      answer: key,
      choices: { key: { label: key }, wrong: pool.map((label) => ({ label, tag: label === ZEROS && kind === "sum" ? "desmos_time_sink_m1" : "+strategy_method_mismatch", fb: "A faster, guaranteed path exists for this question." })) },
      steps: [
        ...why,
        st(`Fastest approach: ${key}.`)
      ],
      hints: ["What is asked, and how ugly are the numbers?", look],
      params: { kind, ...f },
      refresherId: "REF.DESMOS_HACKS"
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    return p.choices?.find((c) => c.isCorrect)?.label === bestQuad(q as { asksSumOrProduct: boolean; asksCountOrK: boolean; ugly: boolean; vertex: boolean }) && choiceIntegrity(p);
  }
};

/* ---------- U4.S8 · integer constraints, factor counting & structure substitution ---------- */

export const u4s8: SkillGen = {
  make(rng) {
    const variant = rng.pick(["structure", "intcount", "factorpairs"] as const);
    if (variant === "structure") {
      const m = rng.int(1, 6);
      const b = 2 * m;
      const c = rng.int(1, 20);
      const ans = c + m * m;
      const steps = [
        st(`Expand the square. Half of ${b} is ${m}, so the $x$ terms match.`, `(x + ${m})^2 = x^2 + ${b}x + ${m * m}`),
        st(`Replace $x^2 + ${b}x$ with ${c}.`, `(x + ${m})^2 = ${c} + ${m * m} = ${ans}`)
      ];
      return {
        stem: `If $x^2 + ${b}x = ${c}$, what is the value of $(x + ${m})^2$?`,
        variant,
        band: 6,
        spr: true,
        answer: String(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Do not solve for $x$: compare the expression with an expanded square.", `Expand the square: $(x + ${m})^2 = x^2 + ${b}x + ${m * m}$. Which part of that do you already know?`],
        traps: [{ tag: "structure_sub_expanded_slow", match: String(c), feedback: "The square also contributes $(b/2)^2$." }],
        params: { variant, b, c, m }
      };
    }
    if (variant === "intcount") {
      const b = rng.int(5, 14);
      const ans = Math.ceil((b * b) / 4) - 1;
      const steps = [
        st("Two distinct real solutions need a positive discriminant.", `${b}^2 - 4(1)(k) > 0`),
        st("Solve for $k$.", `4k < ${b * b} \\Rightarrow k < ${fracEq(b * b, 4)}`),
        st(`The boundary does not count. The greatest integer that works is ${ans}, so $k$ can be any integer from 1 to ${ans}.`, `k = 1,\\ 2,\\ 3,\\ \\ldots,\\ ${ans}`)
      ];
      return {
        stem: `For how many positive integer values of $k$ does $x^2 + ${b}x + k = 0$ have two distinct real solutions?`,
        variant,
        band: 7,
        spr: true,
        answer: String(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Two distinct real solutions: discriminant $> 0$. Is the boundary value included?", `Here $a = 1$, $b = ${b}$ and $c = k$. Substitute: $${b}^2 - 4(1)(k) > 0$.`],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(ans + 1), feedback: "At the boundary the discriminant is zero (one solution), so it does not count." }],
        params: { variant, b }
      };
    }
    const P = rng.pick([12, 18, 20, 24, 30, 36, 40, 48, 60, 72]);
    const pairs: Array<[number, number]> = [];
    for (let d = 1; d * d <= P; d++) if (P % d === 0) pairs.push([d, P / d]);
    const n = pairs.length;
    const steps = [
      st("The factors are $(x + p)(x + q)$, so $pq$ is the constant and $k = p + q$.", `pq = ${P},\\quad k = p + q`),
      st("List the positive factor pairs.", pairs.map(([u, v]) => `${u}\\cdot ${v}`).join(",\\ ")),
      st("Add each pair to get its value of $k$.", pairs.map(([u, v]) => `${u} + ${v} = ${u + v}`).join(",\\ ")),
      st(`Every pair gives a different $k$, so count the pairs. There are ${n}.`)
    ];
    return {
      stem: `For how many positive integer values of $k$ can $x^2 + kx + ${P}$ be factored into two linear factors with integer coefficients?`,
      variant,
      band: 7,
      spr: true,
      answer: String(n),
      steps,
      fadedSteps: faded(steps),
      hints: ["List the factor pairs of the constant; each gives one $k$.", `Start with $1\\cdot ${P} = ${P}$, which gives $k = 1 + ${P} = ${1 + P}$. Then try the next factor.`],
      traps: [{ tag: "structure_sub_expanded_slow", match: String(2 * n), feedback: "Pairs like $(3, 4)$ and $(4, 3)$ give the same $k$." }],
      params: { variant, P }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Number(p.answer.canonical);
    if (m.variant === "structure") {
      // Choose any x satisfying the relation in the reals and compute (x+m)^2 independently.
      const x = (-q.b + Math.sqrt(q.b * q.b + 4 * q.c)) / 2;
      return Math.abs((x + q.m) ** 2 - ans) < 1e-7;
    }
    if (m.variant === "intcount") {
      let n = 0;
      for (let k = 1; k <= 200; k++) if (q.b * q.b - 4 * k > 0) n++;
      return n === ans;
    }
    const ks = new Set<number>();
    for (let a = -q.P; a <= q.P; a++) if (a !== 0 && q.P % a === 0) if (a + q.P / a > 0) ks.add(a + q.P / a);
    return ks.size === ans;
  }
};
