/** Unit 1 generators: linear equations, slope, models, constant solutions, inequalities, absolute value. */
import { Rational } from "@vdm/math-kernel";
import { R, choiceIntegrity, co, faded, finish, fits, gcd, lin, metaOf, numeric, par, pickDistinct, rs, sample, scaffold, tex, visualTable, type Draft, type SkillGen } from "./kit.ts";

const evalLin = (a: number, b: number, x: Rational): Rational => x.mul(a).add(b);

/* ---------- U1.S1 · linear equations, clearing, target expressions ---------- */

export const u1s1: SkillGen = {
  make(rng) {
    const variant = rng.pick(["target", "target", "solve", "solve", "word"] as const);
    if (variant === "word") {
      const fee = rng.pick([15, 20, 25, 30, 40]);
      const rate = rng.pick([5, 6, 8, 10, 12]);
      const n = rng.int(3, 12);
      const total = fee + rate * n;
      const steps = [
        { latex: `${fee} + ${rate}n = ${total}`, annotation: "Fixed fee plus the repeating rate equals the total." },
        { latex: `${rate}n = ${total - fee}`, annotation: "Subtract the fixed fee." },
        { latex: `n = ${n}`, annotation: `Divide by ${rate}.` }
      ];
      return {
        stem: `A tutor charges a one-time registration fee of $\\$${fee}$ plus $\\$${rate}$ per session. A family paid $\\$${total}$ in all. How many sessions did they book?`,
        variant,
        band: 2,
        spr: true,
        answer: String(n),
        steps,
        fadedSteps: faded(steps),
        hints: ["Take out the one-time fee before dividing by the rate."],
        traps: [{ tag: "wrong_target_quantity", match: String(total), feedback: "That is the total cost; the question asks for sessions." }],
        wordScaffold: scaffold({
          target: "the number of sessions",
          units: "sessions",
          clues: [
            { text: `$\\$${fee}$ one-time fee`, role: "start (once)", math: String(fee) },
            { text: `$\\$${rate}$ per session`, role: "rate (repeats)", math: `${rate}n` },
            { text: `paid $\\$${total}$ in all`, role: "constraint", math: `= ${total}` }
          ],
          variable: { good: "$n$ = number of sessions", bad: "$n$ = total paid" },
          anchor: { prompt: "What would 2 sessions cost?", answer: String(fee + 2 * rate) },
          translation: [
            { english: "one-time fee", math: String(fee) },
            { english: "plus rate per session", math: `+ ${rate}n` },
            { english: "equals the total paid", math: `= ${total}` }
          ],
          model: { canonical: `${fee}+${rate}n=${total}`, latex: `${fee} + ${rate}n = ${total}` },
          sanity: { q: "Is the answer a whole number of sessions?", a: "yes" }
        }),
        params: { variant, fee, rate, total, n },
        refresherId: "REF.WORD_TRANSLATOR"
      };
    }
    const a = rng.int(2, 6);
    const b = rng.pick([1, 2, 3, 4]);
    const c = rng.int(1, 9);
    const d = rng.int(-8, 10);
    const askTarget = variant === "target";
    const p0 = rng.int(1, 9);
    const k = askTarget ? sample(() => { const v = rng.int(-6, 9); return v === 0 ? null : v; }, () => 3) : b * p0 - c;
    const e = a * k + d;
    const eq = `${a}(${b === 1 ? "" : b}p ${c < 0 ? "+" : "-"} ${Math.abs(c)}) ${d < 0 ? "-" : "+"} ${Math.abs(d)} = ${e}`.replace("+ 0 ", "");
    const answer = askTarget ? k : p0;
    const pVal = Rational.of(k + c, b);
    const steps = [
      { latex: `${a}(${b === 1 ? "" : b}p - ${c}) = ${e - d}`, annotation: `Move the constant: subtract ${d}.` },
      { latex: `${b === 1 ? "" : b}p - ${c} = ${k}`, annotation: `Divide by ${a}. This is the expression the question may ask for.` },
      ...(askTarget ? [] : [{ latex: `p = ${rs(pVal)}`, annotation: "Solve the remaining one-step equation for $p$." }])
    ];
    const bad = askTarget ? rs(pVal) : String(k);
    return {
      stem: askTarget
        ? `If $${eq.replace(/- -/g, "+ ")}$, what is the value of $${b === 1 ? "" : b}p ${c < 0 ? "+" : "-"} ${Math.abs(c)}$?`
        : `If $${eq.replace(/- -/g, "+ ")}$, what is the value of $p$?`,
      variant,
      band: askTarget ? 2 : 3,
      spr: true,
      answer: String(answer),
      steps,
      fadedSteps: faded(steps.length >= 2 ? steps : [...steps, { annotation: "Check by substituting." }]),
      hints: askTarget ? ["Divide first; you may not need $p$ at all."] : ["Undo the constant, divide, then solve for $p$."],
      traps: fits(bad) && bad !== String(answer) ? [{ tag: "wrong_target_quantity", match: bad, feedback: askTarget ? "That is $p$; the question asks for the expression." : "That is the value of the parentheses, not $p$." }] : [],
      params: { variant, a, b, c, d, e, k, p0 },
      refresherId: "REF.FRAC_PCT"
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "word") return q.fee + q.rate * Number(p.answer.canonical) === q.total && Number.isInteger(Number(p.answer.canonical));
    // Substitute the exact p into the original equation, then read the asked quantity.
    const pv = Rational.of(q.k + q.c, q.b);
    const lhs = pv.mul(q.b).sub(q.c).mul(q.a).add(q.d);
    if (!lhs.eq(q.e)) return false;
    const asked = m.variant === "target" ? pv.mul(q.b).sub(q.c) : pv;
    return Rational.parse(p.answer.canonical).eq(asked);
  }
};

/* ---------- U1.S2 · slope, intercepts, parallel/perpendicular, axis-scale traps ---------- */

export const u1s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["points", "perp", "standard", "table"] as const);
    if (variant === "points" || variant === "perp") {
      return sample<Draft>(
        () => {
          const x1 = rng.int(-6, 5);
          const y1 = rng.int(-8, 8);
          const dx = rng.int(1, 6);
          const dy = rng.int(-9, 9);
          if (dy === 0) return null;
          const m = Rational.of(dy, dx);
          const ans = variant === "points" ? m : m.inv().neg();
          const s = rs(ans);
          if (!fits(s)) return null;
          const wrong = variant === "points" ? rs(Rational.of(dx, dy)) : rs(m.inv());
          return {
            stem:
              variant === "points"
                ? `In the $xy$-plane, line $k$ passes through $(${x1}, ${y1})$ and $(${x1 + dx}, ${y1 + dy})$. What is the slope of line $k$?`
                : `In the $xy$-plane, line $k$ passes through $(${x1}, ${y1})$ and $(${x1 + dx}, ${y1 + dy})$. Line $j$ is perpendicular to line $k$. What is the slope of line $j$?`,
            variant,
            band: variant === "points" ? 1 : 3,
            spr: true,
            answer: s,
            steps: [
              { latex: `m = \\frac{${y1 + dy} - ${par(y1)}}{${x1 + dx} - ${par(x1)}} = ${rs(m)}`, annotation: "Rise over run." },
              ...(variant === "perp" ? [{ latex: `-\\frac{1}{m} = ${s}`, annotation: "Perpendicular slopes are negative reciprocals." }] : [])
            ],
            hints: ["Subtract $y$ over subtract $x$ in the same order."],
            traps: fits(wrong) && wrong !== s ? [{ tag: variant === "perp" ? "perp_missing_neg_recip" : "slope_vs_intercept_swap", match: wrong, feedback: variant === "perp" ? "Flip the fraction AND change the sign." : "Rise goes on top." }] : [],
            params: { variant, x1, y1, dx, dy },
            refresherId: "REF.FRAC_PCT"
          };
        },
        () => ({ stem: "In the $xy$-plane, line $k$ passes through $(0, 0)$ and $(2, 4)$. What is the slope of line $k$?", variant: "points", band: 1, spr: true, answer: "2", steps: [{ annotation: "4/2 = 2." }], hints: [], params: { variant: "points", x1: 0, y1: 0, dx: 2, dy: 4 } })
      );
    }
    if (variant === "standard") {
      return sample<Draft>(
        () => {
          const A = rng.int(1, 9) * (rng.next() < 0.5 ? -1 : 1);
          const B = rng.int(1, 9);
          const C = rng.int(-20, 20);
          const m = Rational.of(-A, B);
          if (!fits(rs(m))) return null;
          return {
            stem: `In the $xy$-plane, a line has the equation $${co(A)} + ${co(B, "y")} = ${C}$. What is the slope of the line?`,
            variant,
            band: 2,
            spr: true,
            answer: rs(m),
            steps: [{ latex: `y = ${m.eq(1) ? "" : m.eq(-1) ? "-" : tex(m)}x${C === 0 ? "" : ` ${C < 0 ? "-" : "+"} ${tex(Rational.of(Math.abs(C), B))}`}`, annotation: "Solve for $y$; the slope is $-A/B$." }],
            hints: ["Solve for $y$ and read the coefficient of $x$."],
            traps: fits(rs(Rational.of(A, B))) && !m.eq(Rational.of(A, B)) ? [{ tag: "slope_vs_intercept_swap", match: rs(Rational.of(A, B)), feedback: "Moving $Ax$ across flips its sign." }] : [],
            params: { variant, A, B, C }
          };
        },
        () => ({ stem: "In the $xy$-plane, a line has the equation $2x + y = 5$. What is the slope of the line?", variant: "standard", band: 2, spr: true, answer: "-2", steps: [{ annotation: "y = -2x + 5." }], hints: [], params: { variant: "standard", A: 2, B: 1, C: 5 } })
      );
    }
    const step = rng.pick([2, 3, 4, 5]);
    const m = rng.int(-4, 6);
    const b = rng.int(-5, 8);
    const x0 = rng.int(0, 3);
    const xs = [x0, x0 + step, x0 + 2 * step];
    const ys = xs.map((x) => m * x + b);
    const mm = m === 0 ? 1 : m;
    const ys2 = m === 0 ? xs.map((x) => x + b) : ys;
    return {
      stem: "The table shows a linear relationship between $x$ and $y$. What is the slope of the line?",
      latex: null,
      visual: visualTable(["x", "y"], xs.map((x, i) => [String(x), String(ys2[i])])),
      variant,
      band: 3,
      spr: true,
      answer: String(mm),
      steps: [{ latex: `\\frac{${ys2[1]} - ${par(ys2[0] as number)}}{${xs[1]} - ${xs[0]}} = ${mm}`, annotation: `The rows are ${step} apart in $x$, so divide the change in $y$ by ${step}.` }],
      hints: ["How far apart are the $x$-values?"],
      traps: [{ tag: "non_consecutive_table_step", match: String((ys2[1] as number) - (ys2[0] as number)), feedback: "Divide by the change in $x$ (it is not $1$)." }].filter((t) => Number(t.match) !== mm),
      params: { variant, xs, ys: ys2, slope: mm }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Rational.parse(p.answer.canonical);
    if (m.variant === "points") return ans.eq(Rational.of(q.dy, q.dx));
    if (m.variant === "perp") return ans.mul(Rational.of(q.dy, q.dx)).eq(-1);
    if (m.variant === "standard") return ans.mul(q.B).add(q.A).isZero();
    const [x0, x1, x2] = q.xs as number[];
    const [y0, y1, y2] = q.ys as number[];
    // All three consecutive pairs must give the stored slope.
    return Rational.of((y1 as number) - (y0 as number), (x1 as number) - (x0 as number)).eq(ans) && Rational.of((y2 as number) - (y1 as number), (x2 as number) - (x1 as number)).eq(ans);
  }
};

/* ---------- U1.S3 · writing & interpreting linear models ---------- */

const CONTEXTS = [
  { y: "the height of a plant", yu: "centimeters", x: "weeks after planting", xu: "week", yscale: false },
  { y: "the number of subscribers to a channel", yu: "thousand subscribers", x: "years after 2018", xu: "year", yscale: true },
  { y: "the balance of a savings account", yu: "dollars", x: "months after the account was opened", xu: "month", yscale: false },
  { y: "the population of a town", yu: "thousand people", x: "years after 2010", xu: "year", yscale: true }
];

export const u1s3: SkillGen = {
  make(rng) {
    const ctx = rng.pick(CONTEXTS);
    const m = rng.int(2, 9);
    const b = rng.int(5, 60);
    const askSlope = rng.next() < 0.6;
    const key = askSlope
      ? `Each additional ${ctx.xu} adds about ${m} ${ctx.yu} to ${ctx.y}.`
      : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${b} ${ctx.yu} when the number of ${ctx.x} is 0.`;
    const wrongRate = `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${m} ${ctx.yu} when the number of ${ctx.x} is 0.`;
    const wrongStart = `Each additional ${ctx.xu} adds about ${b} ${ctx.yu} to ${ctx.y}.`;
    const steps = [
      { latex: `y = ${m}x + ${b}`, annotation: "The coefficient of $x$ is the rate per unit; the constant is the starting amount." },
      { annotation: askSlope ? `So ${m} is the change in $y$ for each ${ctx.xu}.` : `So ${b} is the value of $y$ when $x = 0$.` }
    ];
    return {
      stem: `The equation $y = ${m}x + ${b}$ models ${ctx.y}, in ${ctx.yu}, where $x$ is the number of ${ctx.x}. Which statement best interprets the number $${askSlope ? m : b}$ in this context?`,
      variant: askSlope ? "slope" : "intercept",
      band: 3,
      answer: key,
      choices: {
        key: { label: key },
        wrong: [
          { label: askSlope ? wrongStart : wrongRate, tag: "slope_vs_intercept_swap", fb: "The rate per unit and the starting amount are different numbers." },
          { label: askSlope ? `Each additional ${ctx.xu} adds about ${m} ${ctx.yu.replace(/^thousand /, "")} to ${ctx.y}.` : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${b} ${ctx.yu.replace(/^thousand /, "")} when the number of ${ctx.x} is 0.`, tag: ctx.yscale ? "word_unit_scale_missed" : "slope_vs_intercept_swap", fb: ctx.yscale ? "Check the unit scale: the model is in thousands." : "Re-read what $x = 0$ and the rate mean." },
          { label: askSlope ? `After ${m} ${ctx.xu}s, ${ctx.y} is ${b} ${ctx.yu}.` : `After ${b} ${ctx.xu}s, ${ctx.y} is ${m} ${ctx.yu}.`, tag: "slope_vs_intercept_swap", fb: "That reads the numbers as a point instead of a rate and a start." },
          { label: askSlope ? `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is always ${m} ${ctx.yu}.` : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is always ${b} ${ctx.yu}.`, tag: null, fb: "The model changes with $x$." },
          { label: askSlope ? `Each additional ${ctx.xu} takes about ${m} ${ctx.yu} away from ${ctx.y}.` : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${m + b} ${ctx.yu} when the number of ${ctx.x} is 0.`, tag: null, fb: askSlope ? "The coefficient is positive, so the quantity grows." : "At $x = 0$ only the constant remains." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Which number multiplies $x$, and which stands alone?"],
      wordScaffold: scaffold({
        target: askSlope ? "the meaning of the rate" : "the meaning of the starting amount",
        units: ctx.yu,
        clues: [
          { text: `$x$ is the number of ${ctx.x}`, role: "input", math: "x" },
          { text: `$y$ is ${ctx.y} in ${ctx.yu}`, role: "output (units!)", math: "y" }
        ],
        variable: { good: `$y$ = ${ctx.y}`, bad: `$y$ = the number of ${ctx.x}` },
        anchor: { prompt: "What is $y$ when $x = 0$?", answer: String(b) },
        translation: [
          { english: "rate per unit of $x$", math: `${m}` },
          { english: "value when $x = 0$", math: `${b}` }
        ],
        model: { canonical: `y=${m}x+${b}`, latex: `y = ${m}x + ${b}` },
        sanity: { q: "Does your statement use the same units as $y$?", a: "yes" },
        unitTrap: ctx.yscale ? "The model is in thousands; keep that unit in your statement." : ""
      }),
      params: { askSlope, ctx: ctx.y, m, b },
      refresherId: "REF.FUNC_NOTATION"
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    const ctx = CONTEXTS.find((c) => c.y === q.ctx);
    if (!ctx) return false;
    const key = p.choices?.find((c) => c.isCorrect)?.label ?? "";
    const expected = q.askSlope
      ? `Each additional ${ctx.xu} adds about ${q.m} ${ctx.yu} to ${ctx.y}.`
      : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${q.b} ${ctx.yu} when the number of ${ctx.x} is 0.`;
    // Evaluate the model: the intercept is f(0); the slope is f(1) - f(0).
    const f = (x: number) => q.m * x + q.b;
    const fact = q.askSlope ? f(1) - f(0) : f(0);
    return key === expected && fact === (q.askSlope ? q.m : q.b) && choiceIntegrity(p);
  }
};

/* ---------- U1.S4 · constants: no solution vs infinitely many ---------- */

export const u1s4: SkillGen = {
  make(rng) {
    const variant = rng.pick(["inf", "nosol"] as const);
    if (variant === "inf") {
      return sample<Draft>(
        () => {
          const c = rng.int(2, 6);
          const B = rng.int(-18, 20);
          if (B === 0) return null;
          const k = Rational.of(B, c);
          if (!fits(rs(k))) return null;
          return {
            stem: `In the equation $${c}x ${B < 0 ? "-" : "+"} ${Math.abs(B)} = ${c}(x + k)$, $k$ is a constant. The equation has infinitely many solutions. What is the value of $k$?`,
            variant,
            band: 5,
            spr: true,
            answer: rs(k),
            steps: [{ latex: `${c}(x + k) = ${c}x + ${c}k`, annotation: `Distribute, then match constants: ${c}k = ${B}.` }],
            hints: ["Infinitely many solutions means both sides are identical."],
            traps: [{ tag: "inf_vs_no_sol_confusion", match: String(B), feedback: "Divide the constant by the coefficient $" + c + "$." }].filter((t) => fits(t.match) && t.match !== rs(k)),
            params: { variant, c, B }
          };
        },
        () => ({ stem: "In the equation $2x + 6 = 2(x + k)$, $k$ is a constant. The equation has infinitely many solutions. What is the value of $k$?", variant, band: 5, spr: true, answer: "3", steps: [{ annotation: "2k = 6." }], hints: [], params: { variant, c: 2, B: 6 } })
      );
    }
    const c = rng.int(2, 9);
    const b = rng.int(1, 9);
    const d = sample(() => { const v = rng.int(-9, 12); return v === b || v === 0 ? null : v; }, () => b + 1);
    return {
      stem: `In the equation $a x + ${b} = ${c}x ${d < 0 ? "-" : "+"} ${Math.abs(d)}$, $a$ is a constant. The equation has no solution. What is the value of $a$?`,
      variant,
      band: 4,
      spr: true,
      answer: String(c),
      steps: [{ annotation: `No solution needs the same $x$-coefficient but different constants: $a = ${c}$ (constants ${b} and ${d} differ).` }],
      hints: ["Same slope, different constants."],
      traps: [{ tag: "inf_vs_no_sol_confusion", match: String(b), feedback: "Match the coefficients of $x$, not the constants." }].filter((t) => t.match !== String(c)),
      params: { variant, c, b, d }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Rational.parse(p.answer.canonical);
    if (m.variant === "inf") {
      // Identity: coefficient of x and constant must both match for the stored k.
      return ans.mul(q.c).eq(q.B);
    }
    // No solution: equal x-coefficients, unequal constants.
    return ans.eq(q.c) && q.b !== q.d;
  }
};

/* ---------- U1.S5 · inequalities & shaded regions ---------- */

export const u1s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(["flip", "point", "word"] as const);
    if (variant === "flip") {
      const a = rng.int(2, 7);
      const r = rng.int(-9, 9);
      const b = rng.nonZeroInt(-10, 10);
      // -a x + b <= c has solution x >= (b - c)/a = r  =>  c = b - a r
      const c = b - a * r;
      const op = rng.pick(["\\le", "<"] as const);
      const sense = op === "\\le" ? "\\ge" : ">";
      const wrongSense = op === "\\le" ? "\\le" : "<";
      const lhs = `-${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      return {
        stem: `Which inequality is equivalent to $${lhs} ${op} ${c}$?`,
        variant,
        band: 2,
        answer: `x ${sense} ${r}`,
        choices: {
          key: { latex: `x ${sense} ${r}` },
          wrong: [
            { latex: `x ${wrongSense} ${r}`, tag: "neg_divide_no_flip", fb: "Dividing by a negative number flips the inequality sign." },
            { latex: `x ${sense} ${-r || 1}`, tag: null, fb: "Check the sign of the boundary." },
            { latex: `x ${wrongSense} ${-r || 1}`, tag: null, fb: "Check the sign and the direction." },
            { latex: `x ${sense} ${r + 1}`, tag: null, fb: "Check the arithmetic." }
          ]
        },
        steps: [{ latex: `-${a}x ${op} ${c - b}`, annotation: b < 0 ? `Add ${-b}.` : `Subtract ${b}.` }, { latex: `x ${sense} ${r}`, annotation: `Divide by $-${a}$ and flip the sign.` }],
        hints: ["What happens to the inequality when you divide by a negative?"],
        params: { variant, a, b, c, r, op: op === "\\le" ? "le" : "lt" }
      };
    }
    if (variant === "point") {
      const m = rng.pick([-3, -2, -1, 1, 2, 3]);
      const b = rng.int(-5, 5);
      const [xa, xb, xc, xd] = pickDistinct(rng, -5, 6, 4) as [number, number, number, number];
      const on = { x: xa, y: m * xa + b };
      const inside = { x: xb, y: m * xb + b + rng.int(1, 4) };
      const out1 = { x: xc, y: m * xc + b - rng.int(1, 4) };
      const out2 = { x: xd, y: m * xd + b - rng.int(2, 6) };
      const pt = (q: { x: number; y: number }) => `(${q.x}, ${q.y})`;
      return {
        stem: `The graph of $y > ${lin(m, b)}$ is drawn with a dashed boundary line. Which point is a solution to the inequality?`,
        variant,
        band: 3,
        answer: pt(inside),
        choices: {
          key: { latex: pt(inside) },
          wrong: [
            { latex: pt(on), tag: "dashed_boundary_included", fb: "A dashed boundary line excludes points on the line." },
            { latex: pt(out1), tag: null, fb: "That point lies below the line." },
            { latex: pt(out2), tag: null, fb: "That point lies below the line." },
            { latex: pt({ x: inside.x, y: m * inside.x + b - 1 }), tag: null, fb: "That point lies below the line." }
          ]
        },
        steps: [{ annotation: `A solution has $y$ strictly greater than ${lin(m, b, "x")} at its $x$. Only ${pt(inside)} qualifies.` }],
        hints: ["Substitute each point, and remember a dashed line is not included."],
        params: { variant, m, b, pts: [on, inside, out1, out2], key: inside }
      };
    }
    const q = rng.pick([4, 5, 6, 8]);
    const bonus = rng.int(5, 20);
    const need = q * rng.int(6, 12) + rng.int(1, q - 1);
    const minN = Math.ceil((need - bonus) / q);
    // A test number that is never the answer (the answer can be as small as 2).
    const probe = minN === 2 ? 1 : 2;
    const steps = [
      { latex: `${q}n + ${bonus} \\ge ${need}`, annotation: "\"At least\" means $\\ge$." },
      { latex: `n \\ge ${rs(Rational.of(need - bonus, q))}`, annotation: "Subtract the bonus, then divide." },
      { latex: `n = ${minN}`, annotation: "Round up: you need a whole number of quizzes." }
    ];
    return {
      stem: `A student starts with $${bonus}$ bonus points and earns $${q}$ points on each quiz. The student needs at least $${need}$ points to qualify. What is the least number of quizzes the student must take?`,
      variant,
      band: 3,
      answer: String(minN),
      choices: numeric(R(minN), [
        [minN - 1, "word_at_least_vs_at_most", "That total is still below the requirement."],
        [Math.floor(need / q), "word_rate_vs_fixed_swap", "Subtract the bonus points before dividing."],
        [minN + 1, null, "That works, but it is not the least number."],
        [minN + 2, null, "That works, but it is not the least number."],
        [minN - 2, null, "That total is below the requirement."]
      ]),
      steps,
      hints: ["Does \"at least\" set a floor or a ceiling?"],
      wordScaffold: scaffold({
        target: "the least whole number of quizzes",
        units: "quizzes",
        clues: [
          { text: `$${bonus}$ bonus points`, role: "start (once)", math: String(bonus) },
          { text: `$${q}$ points per quiz`, role: "rate (repeats)", math: `${q}n` },
          { text: `at least $${need}$`, role: "floor", math: `\\ge ${need}` }
        ],
        variable: { good: "$n$ = number of quizzes", bad: "$n$ = points needed" },
        anchor: { prompt: `What is the score after ${probe} ${probe === 1 ? "quiz" : "quizzes"}?`, answer: String(bonus + q * probe) },
        translation: [
          { english: "bonus points", math: String(bonus) },
          { english: "plus points per quiz", math: `+ ${q}n` },
          { english: "at least the requirement", math: `\\ge ${need}` }
        ],
        model: { canonical: `${bonus}+${q}n>=${need}`, latex: `${bonus} + ${q}n \\ge ${need}` },
        sanity: { q: "Does your answer reach the requirement?", a: "yes" },
        unitTrap: "Round up: part of a quiz does not count."
      }),
      params: { variant, q, bonus, need, minN },
      refresherId: "REF.WORD_TRANSLATOR"
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (!choiceIntegrity(p) && m.variant === "word") return false;
    if (m.variant === "word") {
      let least = -1;
      for (let n = 0; n <= 300; n++) if (q.q * n + q.bonus >= q.need) { least = n; break; }
      return p.choices?.find((c) => c.isCorrect)?.latex === String(least);
    }
    if (m.variant === "point") {
      const inside = (pt: { x: number; y: number }) => pt.y > q.m * pt.x + q.b;
      const keyText = p.choices?.find((c) => c.isCorrect)?.latex ?? "";
      const matches = (p.choices ?? []).filter((c) => {
        const mt = /^\((-?\d+), (-?\d+)\)$/.exec(c.latex ?? "");
        return mt ? inside({ x: Number(mt[1]), y: Number(mt[2]) }) : false;
      });
      return matches.length === 1 && matches[0]?.latex === keyText && (p.choices ?? []).length === 4;
    }
    // flip: sample the solution set of -a x + b (<= or <) c and compare with each choice's set.
    const holds = (x: number) => (q.op === "le" ? -q.a * x + q.b <= q.c : -q.a * x + q.b < q.c);
    const parse = (s: string) => {
      const mt = /^x \\(ge|le) (-?\d+)$|^x ([<>]) (-?\d+)$/.exec(s);
      if (!mt) return null;
      const sense = mt[1] ?? mt[3];
      const v = Number(mt[2] ?? mt[4]);
      return (x: number) => (sense === "ge" ? x >= v : sense === "le" ? x <= v : sense === ">" ? x > v : x < v);
    };
    let agreeing = 0;
    for (const c of p.choices ?? []) {
      const f = parse(c.latex ?? "");
      if (!f) return false;
      let same = true;
      for (let x = -40; x <= 40; x++) if (f(x) !== holds(x)) same = false;
      if (same) {
        agreeing++;
        if (!c.isCorrect) return false;
      } else if (c.isCorrect) return false;
    }
    return agreeing === 1;
  }
};

/* ---------- U1.S6 · absolute value equations ---------- */

export const u1s6: SkillGen = {
  make(rng) {
    const variant = rng.pick(["sum", "larger", "none"] as const);
    return sample<Draft>(
      () => {
        const [s1, s2] = pickDistinct(rng, -9, 9, 2) as [number, number];
        const b = rng.int(1, 4);
        if ((b * (s1 - s2)) % 2 !== 0 || (b * (s1 + s2)) % 2 !== 0) return null;
        const k = Math.abs((b * (s1 - s2)) / 2);
        const c = -(b * (s1 + s2)) / 2;
        const a = rng.int(2, 5);
        const d = rng.nonZeroInt(-6, 8);
        const none = variant === "none";
        const e = none ? d - a * rng.int(1, 6) : a * k + d;
        const eq = `${a}\\left|${lin(b, c)}\\right| ${d < 0 ? "-" : "+"} ${Math.abs(d)} = ${e}`;
        const hi = Math.max(s1, s2);
        const ans = none ? 0 : variant === "sum" ? s1 + s2 : hi;
        if (!none && k === 0) return null;
        return {
          stem: none ? `How many solutions does the equation $${eq}$ have? Enter the number.` : variant === "sum" ? `What is the sum of the solutions of the equation $${eq}$?` : `What is the greater solution of the equation $${eq}$?`,
          variant,
          band: none ? 3 : 4,
          spr: true,
          answer: String(ans),
          steps: none
            ? [{ annotation: "Isolate the absolute value: it equals a negative number, which is impossible." }]
            : [{ latex: `\\left|${lin(b, c)}\\right| = ${k}`, annotation: "Isolate the absolute value." }, { latex: `${lin(b, c)} = \\pm ${k}`, annotation: "Split into two branches and solve both." }],
          hints: ["Isolate the absolute value first; it splits into two branches."],
          traps: none ? [{ tag: "abs_single_branch_only", match: "1", feedback: "Check whether the isolated absolute value is negative before solving." }] : [{ tag: "abs_single_branch_only", match: String(variant === "sum" ? hi : Math.min(s1, s2)), feedback: "Solve both branches, $+$ and $-$." }].filter((t) => t.match !== String(ans)),
          params: { variant, a, b, c, d, e, none }
        };
      },
      () => ({ stem: "What is the sum of the solutions of the equation $2\\left|x - 3\\right| + 1 = 9$?", variant: "sum", band: 4, spr: true, answer: "6", steps: [{ annotation: "|x-3|=4 gives 7 and -1; sum 6." }], hints: [], params: { variant: "sum", a: 2, b: 1, c: -3, d: 1, e: 9, none: false } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const ans = Number(p.answer.canonical);
    const lhs = (x: number) => q.a * Math.abs(q.b * x + q.c) + q.d;
    // Search a wide integer range for every solution of the original equation.
    const sols: number[] = [];
    for (let x = -60; x <= 60; x++) if (lhs(x) === q.e) sols.push(x);
    const variant = metaOf(p).variant;
    if (variant === "none") return sols.length === 0 && ans === 0;
    if (sols.length !== 2) return false;
    return variant === "sum" ? sols[0]! + sols[1]! === ans : Math.max(...sols) === ans;
  }
};
