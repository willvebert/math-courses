/** Unit 1 generators: linear equations, slope, models, constant solutions, inequalities, absolute value. */
import { Rational } from "@vdm/math-kernel";
import { R, choiceIntegrity, co, faded, finish, fits, gcd, lin, metaOf, numeric, par, pickDistinct, rs, sample, scaffold, tex, visualTable, type Draft, type SkillGen } from "./kit.ts";
import { div, fracEq, sg, st, subAt, undo } from "./kit2.ts";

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
        { latex: `${rate}n = ${total} - ${fee} = ${total - fee}`, annotation: "Subtract the fixed fee." },
        { latex: `n = \\frac{${total - fee}}{${rate}} = ${n}`, annotation: `Divide by ${rate}.` }
      ];
      return {
        stem: `A tutor charges a one-time registration fee of $\\$${fee}$ plus $\\$${rate}$ per session. A family paid $\\$${total}$ in all. How many sessions did they book?`,
        variant,
        band: 2,
        spr: true,
        answer: String(n),
        steps,
        fadedSteps: faded(steps),
        hints: ["Take out the one-time fee before dividing by the rate.", `Subtract the $\\$${fee}$ fee from $\\$${total}$. The rest was charged at $\\$${rate}$ per session.`],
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
    const inner = `${co(b, "p")} - ${c}`;
    const start = d === 0 ? `Divide both sides by ${a} first.` : `${undo(d)}: $${a}(${inner}) = ${e} ${sg(-d)}$. Then divide by ${a}.`;
    const steps = [
      ...(d === 0 ? [] : [st(`${undo(d)}.`, `${a}(${inner}) = ${e} ${sg(-d)} = ${e - d}`)]),
      st(`Divide both sides by ${a}.`, `${inner} = ${fracEq(e - d, a)}`),
      ...(askTarget
        ? [st("This is the expression the question asks for, so you don't need to find $p$.", `${inner} = ${k}`)]
        : [st(`Add ${c} to both sides.`, `${co(b, "p")} = ${k} + ${c} = ${k + c}`), ...div(b, k + c, "p")])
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
      hints: askTarget ? ["Divide first; you may not need $p$ at all.", start] : ["Undo the constant, divide, then solve for $p$.", start],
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
              { latex: `\\frac{${y1 + dy} - ${par(y1)}}{${x1 + dx} - ${par(x1)}}`, annotation: `Write ${variant === "perp" ? "the slope of line $k$" : "the slope"} as rise over run.` },
              { latex: `m = ${fracEq(dy, dx)}`, annotation: "Subtract, and reduce if you can." },
              ...(variant === "perp" ? [{ latex: `-1 \\div ${m.d === 1n && m.n > 0n ? tex(m) : `\\left(${tex(m)}\\right)`} = ${tex(ans)}`, annotation: "Perpendicular slopes are negative reciprocals: flip the slope and change its sign." }] : [])
            ],
            hints: ["Subtract $y$ over subtract $x$ in the same order.", `Put the two points in the slope formula: $\\frac{${y1 + dy} - ${par(y1)}}{${x1 + dx} - ${par(x1)}}$.${variant === "perp" ? " Then use that slope to find the perpendicular one." : ""}`],
            traps: fits(wrong) && wrong !== s ? [{ tag: variant === "perp" ? "perp_missing_neg_recip" : "slope_vs_intercept_swap", match: wrong, feedback: variant === "perp" ? "Flip the fraction AND change the sign." : "Rise goes on top." }] : [],
            params: { variant, x1, y1, dx, dy },
            refresherId: "REF.FRAC_PCT"
          };
        },
        () => ({ stem: "In the $xy$-plane, line $k$ passes through $(0, 0)$ and $(2, 4)$. What is the slope of line $k$?", variant: "points", band: 1, spr: true, answer: "2", steps: [st("Write the slope as rise over run.", "\\frac{4 - 0}{2 - 0}"), st("Subtract, and reduce.", "m = \\frac{4}{2} = 2")], hints: ["Subtract $y$ over subtract $x$ in the same order.", "Put the two points in the slope formula: $\\frac{4 - 0}{2 - 0}$."], params: { variant: "points", x1: 0, y1: 0, dx: 2, dy: 4 } })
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
            steps: [
              st("Move the $x$ term to the other side.", `${co(B, "y")} = ${lin(-A, C)}`),
              ...(B === 1 ? [] : [st(`Divide every term by ${B}.`, `y = ${m.eq(1) ? "" : m.eq(-1) ? "-" : tex(m)}x${C === 0 ? "" : ` ${C < 0 ? "-" : "+"} ${tex(Rational.of(Math.abs(C), B))}`}`)]),
              st("The slope is the number in front of $x$.", `m = ${tex(m)}`)
            ],
            hints: ["Solve for $y$ and read the coefficient of $x$.", `${A > 0 ? "Subtract" : "Add"} $${co(Math.abs(A))}$ ${A > 0 ? "from" : "to"} both sides so that $${co(B, "y")}$ is alone.${B === 1 ? "" : ` Then divide every term by ${B}.`}`],
            traps: fits(rs(Rational.of(A, B))) && !m.eq(Rational.of(A, B)) ? [{ tag: "slope_vs_intercept_swap", match: rs(Rational.of(A, B)), feedback: "Moving $Ax$ across flips its sign." }] : [],
            params: { variant, A, B, C }
          };
        },
        () => ({ stem: "In the $xy$-plane, a line has the equation $2x + y = 5$. What is the slope of the line?", variant: "standard", band: 2, spr: true, answer: "-2", steps: [st("Subtract $2x$ from both sides.", "y = -2x + 5"), st("The slope is the number in front of $x$.", "m = -2")], hints: ["Solve for $y$ and read the coefficient of $x$.", "Subtract $2x$ from both sides so that $y$ is alone."], params: { variant: "standard", A: 2, B: 1, C: 5 } })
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
      steps: [
        st("Find the change in $y$ between the first two rows.", `${ys2[1]} - ${par(ys2[0] as number)} = ${(ys2[1] as number) - (ys2[0] as number)}`),
        st("Find the change in $x$ between the same rows.", `${xs[1]} - ${xs[0]} = ${step}`),
        st("Divide the change in $y$ by the change in $x$.", `m = ${fracEq((ys2[1] as number) - (ys2[0] as number), step)}`)
      ],
      hints: ["How far apart are the $x$-values?", `Use the first two rows, $(${xs[0]}, ${ys2[0]})$ and $(${xs[1]}, ${ys2[1]})$. Divide the change in $y$ by the change in $x$.`],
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
      ...(askSlope
      ? [st("Find $y$ when $x = 0$ and when $x = 1$.", `${m}(0) + ${b} = ${b},\\quad ${m}(1) + ${b} = ${m + b}`), st(`Subtract to see what one more ${ctx.xu} does.`, `${m + b} - ${b} = ${m}`)]
      : [st("Find $y$ when $x = 0$.", `y = ${m}(0) + ${b} = ${b}`)]),
      st(`Say it with the units in the question. ${key}`)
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
          { label: askSlope ? `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is always ${m} ${ctx.yu}.` : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is always ${b} ${ctx.yu}.`, tag: "+slope_vs_intercept_swap", fb: "The model changes with $x$." },
          { label: askSlope ? `Each additional ${ctx.xu} takes about ${m} ${ctx.yu} away from ${ctx.y}.` : `${ctx.y.charAt(0).toUpperCase()}${ctx.y.slice(1)} is about ${m + b} ${ctx.yu} when the number of ${ctx.x} is 0.`, tag: askSlope ? "+increase_decrease_flip" : "+slope_vs_intercept_swap", fb: askSlope ? "The coefficient is positive, so the quantity grows." : "At $x = 0$ only the constant remains." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Which number multiplies $x$, and which stands alone?", askSlope ? `Substitute $x = 0$ and then $x = 1$ into $y = ${m}x + ${b}$. How much does $y$ change?` : `Substitute $x = 0$ into $y = ${m}x + ${b}$. What does $x = 0$ mean in this story?`],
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
            steps: [
              st("Distribute on the right side.", `${lin(c, B)} = ${c}x + ${c}k`),
              st("The $x$ terms already match. For infinitely many solutions, the constants must match too.", `${c}k = ${B}`),
              ...div(c, B, "k")
            ],
            hints: ["Infinitely many solutions means both sides are identical.", `Distribute on the right side: $${c}(x + k) = ${c}x + ${c}k$. Compare it with $${lin(c, B)}$.`],
            traps: [{ tag: "inf_vs_no_sol_confusion", match: String(B), feedback: "Divide the constant by the coefficient $" + c + "$." }].filter((t) => fits(t.match) && t.match !== rs(k)),
            params: { variant, c, B }
          };
        },
        () => ({ stem: "In the equation $2x + 6 = 2(x + k)$, $k$ is a constant. The equation has infinitely many solutions. What is the value of $k$?", variant, band: 5, spr: true, answer: "3", steps: [st("Distribute on the right side.", "2x + 6 = 2x + 2k"), st("Infinitely many solutions means the constants match too.", "6 = 2k"), st("Divide both sides by 2.", "k = \\frac{6}{2} = 3")], hints: ["What must be true of both sides if every $x$ is a solution?", "Distribute: $2x + 6 = 2x + 2k$. The two sides must be the same for every $x$."], params: { variant, c: 2, B: 6 } })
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
      steps: [
        st(`Subtract $${c}x$ from both sides to put the $x$ terms together.`, `(a - ${c})x + ${b} = ${d}`),
        st(`If $a - ${c}$ is not 0, you can divide by it and get one solution. No solution means it is 0.`, `a - ${c} = 0 \\Rightarrow a = ${c}`),
        st("Check: with that value the $x$ terms cancel and leave a false statement.", `${b} = ${d}\\quad\\text{(false)}`)
      ],
      hints: ["Same slope, different constants.", `Compare $ax + ${b}$ with $${lin(c, d)}$. The constants, ${b} and ${d}, are already different. What must be true of the numbers in front of $x$?`],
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
            ...(r === 0 ? [] : [
              { latex: `x ${sense} ${-r}`, tag: "+equation_sign_slip", fb: `Dividing by $-${a}$ changes the sign of the number too.` },
              { latex: `x ${wrongSense} ${-r}`, tag: "+equation_sign_slip", fb: `Dividing by $-${a}$ changes the sign of the number, and it flips the inequality sign.` }
            ]),
            { latex: `x ${sense} ${tex(R(-(c + b), a))}`, tag: "+inverse_operation_mixup", fb: `${undo(b)} first. This does the opposite.` },
            { latex: `x ${wrongSense} ${tex(R(-(c + b), a))}`, tag: "+inverse_operation_mixup", fb: `${undo(b)} first. This does the opposite, and it does not flip the inequality sign.` }
          ]
        },
        steps: [
          st(`${undo(b)}.`, `-${a}x ${op} ${c - b}`),
          st(`Divide by $-${a}$ and flip the sign.`, `x ${sense} \\frac{${c - b}}{-${a}} \\Rightarrow x ${sense} ${r}`),
          st(`Check a number that should work, such as $x = ${r + 1}$.`, `${subAt([-a, b], r + 1)} = ${-a * (r + 1) + b} ${op} ${c}`)
        ],
        hints: ["What happens to the inequality when you divide by a negative?", `${undo(b)}: $-${a}x ${op} ${c} ${sg(-b)}$. Your next step divides by a negative number.`],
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
            { latex: pt(out1), tag: "+shaded_side_flip", fb: "That point lies below the line." },
            { latex: pt(out2), tag: "+shaded_side_flip", fb: "That point lies below the line." },
            { latex: pt({ x: inside.x, y: m * inside.x + b - 1 }), tag: "+shaded_side_flip", fb: "That point lies below the line." }
          ]
        },
        steps: [
          st(`Test $${pt(on)}$. The two sides are equal, so the point is on the dashed line and is not a solution.`, `${subAt([m, b], on.x)} = ${on.y}`),
          st(`Test $${pt(inside)}$. Its $y$-value is greater than the line's, so it is a solution.`, `${subAt([m, b], inside.x)} = ${m * inside.x + b},\\quad ${inside.y} > ${m * inside.x + b}`),
          st("At each of the other points, $y$ is less than the line's value, so those points are below the line.")
        ],
        hints: ["Substitute each point, and remember a dashed line is not included.", `Try $${pt(on)}$ first. Is ${on.y} greater than $${subAt([m, b], on.x)}$?`],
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
      st("\"At least\" means $\\ge$.", `${q}n + ${bonus} \\ge ${need}`),
      st("Subtract the bonus points.", `${q}n \\ge ${need} - ${bonus} = ${need - bonus}`),
      st(`Divide by ${q}.`, `n \\ge ${fracEq(need - bonus, q)}`),
      st("The number of quizzes must be whole, so take the first whole number that is large enough, and check it.", `n = ${minN}:\\ ${q}(${minN}) + ${bonus} = ${q * minN + bonus} \\ge ${need}`)
    ];
    return {
      stem: `A student starts with $${bonus}$ bonus points and earns $${q}$ points on each quiz. The student needs at least $${need}$ points to qualify. What is the least number of quizzes the student must take?`,
      variant,
      band: 3,
      answer: String(minN),
      choices: numeric(R(minN), [
        [minN - 1, "word_at_least_vs_at_most", "That total is still below the requirement."],
        [Math.floor(need / q), "word_rate_vs_fixed_swap", "Subtract the bonus points before dividing."],
        [need - bonus, "+wrong_target_quantity", `That is the number of points still needed. Divide by the ${q} points for each quiz.`],
        [Math.ceil((need + bonus) / q), "+word_rate_vs_fixed_swap", "The student already has the bonus points, so subtract them. This adds them."],
        [Math.ceil(need / (q + bonus)), "+word_rate_vs_fixed_swap", "The bonus points come only once, so do not add them to the points for each quiz."]
      ]),
      steps,
      hints: ["Does \"at least\" set a floor or a ceiling?", `Write $${q}n + ${bonus} \\ge ${need}$. Then take the bonus points out of the ${need} points needed.`],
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
      const mt = /^x (\\ge|\\le|<|>) (-?)(?:(\d+)|\\frac\{(\d+)\}\{(\d+)\})$/.exec(s);
      if (!mt) return null;
      const sense = mt[1]!.replace("\\", "");
      const v = (mt[2] ? -1 : 1) * (mt[3] ? Number(mt[3]) : Number(mt[4]) / Number(mt[5]));
      return (x: number) => (sense === "ge" ? x >= v : sense === "le" ? x <= v : sense === ">" ? x > v : x < v);
    };
    let agreeing = 0;
    for (const c of p.choices ?? []) {
      const f = parse(c.latex ?? "");
      if (!f) return false;
      let same = true;
      // Steps of 1/8: a wrong boundary can be a fraction with a denominator up to 7.
      for (let x = -40; x <= 40; x += 1 / 8) if (f(x) !== holds(x)) same = false;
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
        const abs = `\\left|${lin(b, c)}\\right|`;
        const hi = Math.max(s1, s2);
        const ans = none ? 0 : variant === "sum" ? s1 + s2 : hi;
        if (!none && k === 0) return null;
        return {
          stem: none ? `How many solutions does the equation $${eq}$ have? Enter the number.` : variant === "sum" ? `What is the sum of the solutions of the equation $${eq}$?` : `What is the greater solution of the equation $${eq}$?`,
          variant,
          band: none ? 3 : 4,
          spr: true,
          answer: String(ans),
          steps: [
            st(`${undo(d)}.`, `${a}${abs} = ${e} ${sg(-d)} = ${e - d}`),
            st(`Divide both sides by ${a}.`, `${abs} = ${fracEq(e - d, a)}`),
            ...(none
              ? [st("An absolute value is never negative, so no value of $x$ works. The number of solutions is 0.", `${abs} \\ge 0`)]
              : [
                  st("Split into two branches.", `${lin(b, c)} = ${k}\\quad\\text{or}\\quad ${lin(b, c)} = -${k}`),
                  ...(b === 1 && c === 0 ? [] : [st("Solve each branch.", `x = ${hi}\\quad\\text{or}\\quad x = ${Math.min(s1, s2)}`)]),
                  variant === "sum" ? st("Add the two solutions.", `${hi} + ${par(Math.min(s1, s2))} = ${ans}`) : st("Choose the greater solution.", `${hi} > ${Math.min(s1, s2)}`)
                ])
          ],
          hints: ["Isolate the absolute value first; it splits into two branches.", `${undo(d)}: $${a}${abs} = ${e} ${sg(-d)}$. Then divide by ${a}, and look at the sign of the result.`],
          traps: none ? [{ tag: "abs_single_branch_only", match: "1", feedback: "Check whether the isolated absolute value is negative before solving." }] : [{ tag: "abs_single_branch_only", match: String(variant === "sum" ? hi : Math.min(s1, s2)), feedback: "Solve both branches, $+$ and $-$." }].filter((t) => t.match !== String(ans)),
          params: { variant, a, b, c, d, e, none }
        };
      },
      () => ({ stem: "What is the sum of the solutions of the equation $2\\left|x - 3\\right| + 1 = 9$?", variant: "sum", band: 4, spr: true, answer: "6", steps: [st("Subtract 1 from both sides, and then divide by 2.", "2\\left|x - 3\\right| = 8 \\Rightarrow \\left|x - 3\\right| = 4"), st("Write and solve both cases.", "x - 3 = 4 \\Rightarrow x = 7,\\quad x - 3 = -4 \\Rightarrow x = -1"), st("Add the solutions.", "7 + (-1) = 6")], hints: ["Get the absolute value alone first.", "Subtract 1 and divide by 2 to get $|x - 3|$ alone. Then write two equations."], params: { variant: "sum", a: 2, b: 1, c: -3, d: 1, e: 9, none: false } })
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
