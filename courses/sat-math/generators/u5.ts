/** Unit 5 generators: functions, transformations, exponentials, periods, shifted exponentials, nonlinear word problems. */
import { Rational } from "@vdm/math-kernel";
import { R, agreeAt, choiceIntegrity, co, faded, fits, lin, metaOf, numeric, par, polyLatex, rs, sample, valueAt, visualTable, type Draft, type SkillGen } from "./kit.ts";
import { chain, factored, negate, plus, polyAt, sg, st, subAt, termsAt, ws } from "./kit2.ts";

/* ---------- U5.S1 · function notation, composition & tables ---------- */

export const u5s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["eval", "comp", "table"] as const);
        if (variant === "eval") {
          const f = [rng.int(1, 4), rng.int(-6, 6), rng.int(-9, 9)];
          const t = rng.nonZeroInt(-5, 5);
          const v = polyAt(f, t);
          if (!fits(String(v))) return null;
          return { stem: `The function $f$ is defined by $f(x) = ${polyLatex(f)}$. What is the value of $f(${t})$?`, variant, band: 1, spr: true, answer: String(v), steps: [
            st(`Substitute $x = ${t}$.`, `f(${t}) = ${subAt(f, t)}`),
            st("Work out each term, and combine.", `f(${t}) = ${chain(termsAt(f, t), v)}`)
          ], hints: ["Replace every $x$ with the input, using parentheses for negatives.", `Write $f(${t}) = ${subAt(f, t)}$. Then work out each term.`], traps: [], params: { variant, f, t } };
        }
        if (variant === "comp") {
          const [fa, fb] = [rng.int(1, 5), rng.int(-6, 6)];
          const [ga, gb, gc] = [rng.int(1, 3), rng.int(-4, 4), rng.int(-5, 5)];
          const t = rng.int(-3, 3);
          const gv = polyAt([ga, gb, gc], t);
          const v = fa * gv + fb;
          if (!fits(String(v)) || !fits(String(gv))) return null;
          return {
            stem: `The functions $f$ and $g$ are defined by $f(x) = ${lin(fa, fb)}$ and $g(x) = ${polyLatex([ga, gb, gc])}$. What is the value of $f(g(${t}))$?`,
            variant,
            band: 3,
            spr: true,
            answer: String(v),
            steps: [
              st("Work inside out, so find the inner value first.", `g(${t}) = ${chain(subAt([ga, gb, gc], t), termsAt([ga, gb, gc], t), gv)}`),
              st(`Use that result, ${gv}, as the input for $f$.`, `f(${gv}) = ${chain(subAt([fa, fb], gv), termsAt([fa, fb], gv), v)}`)
            ],
            hints: ["Evaluate the inner function first.", `Start inside: $g(${t}) = ${subAt([ga, gb, gc], t)}$. Then put that result into $f$.`],
            traps: [{ tag: "wrong_coordinate_reported", match: String(polyAt([ga, gb, gc], fa * t + fb)), feedback: "That is $g(f(x))$: the inner function is evaluated first." }].filter((x) => fits(x.match) && Number(x.match) !== v),
            params: { variant, fa, fb, g: [ga, gb, gc], t }
          };
        }
        const xs = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 4).sort((a, b) => a - b);
        const fvals = xs.map(() => rng.int(-9, 15));
        const gmap = xs.map(() => rng.pick(xs));
        const k = rng.int(0, 3);
        const target = (xs[k] as number);
        const gx = gmap[k] as number;
        const answer = fvals[xs.indexOf(gx)] as number;
        return {
          stem: `The table shows values of $f(x)$ and $g(x)$. What is the value of $f(g(${target}))$?`,
          visual: visualTable(["x", "f(x)", "g(x)"], xs.map((x, i) => [String(x), String(fvals[i]), String(gmap[i])])),
          variant,
          band: 2,
          spr: true,
          answer: String(answer),
          steps: [
            st(`Find the row where $x = ${target}$, and read the $g(x)$ column.`, `g(${target}) = ${gx}`),
            st(`Now find the row where $x = ${gx}$, and read the $f(x)$ column.`, `f(g(${target})) = f(${gx}) = ${answer}`)
          ],
          hints: ["Look up $g$ first, then use that output as the input for $f$.", `Find the row where $x = ${target}$, and read across to the $g(x)$ column. That number is your next $x$.`],
          traps: [{ tag: "wrong_coordinate_reported", match: String(fvals[k]), feedback: "That is $f(" + target + ")$; apply $g$ first." }].filter((x) => fits(x.match) && Number(x.match) !== answer),
          params: { variant, xs, f: fvals, g: gmap, target }
        };
      },
      () => ({ stem: "The function $f$ is defined by $f(x) = x^2 + 3x - 1$. What is the value of $f(2)$?", variant: "eval", band: 1, spr: true, answer: "9", steps: [st("Substitute 2 for $x$.", "f(2) = 2^2 + 3(2) - 1"), st("Work out each term, and combine.", "4 + 6 - 1 = 9")], hints: ["Put the input in place of every $x$.", "Write $f(2) = 2^2 + 3(2) - 1$. Then work out each term."], params: { variant: "eval", f: [1, 3, -1], t: 2 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Number(p.answer.canonical);
    if (m.variant === "eval") return polyAt(q.f, q.t) === a;
    if (m.variant === "comp") return q.fa * polyAt(q.g, q.t) + q.fb === a;
    const g = q.g[q.xs.indexOf(q.target)];
    return q.f[q.xs.indexOf(g)] === a;
  }
};

/* ---------- U5.S2 · translations & reflections ---------- */

export const u5s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["expr", "point", "reflect"] as const);
    const h = rng.nonZeroInt(-5, 5);
    const k = rng.nonZeroInt(-6, 6);
    if (variant === "expr") {
      const f = [rng.int(1, 3), rng.int(-4, 4), rng.int(-5, 5)];
      const [fa, fb, fc] = f as [number, number, number];
      const g = (hh: number, kk: number) => {
        // f(x - hh) + kk expanded
        const [a, b, c] = f as [number, number, number];
        return polyLatex([a, b - 2 * a * hh, a * hh * hh - b * hh + c + kk]);
      };
      return {
        stem: `The function $f$ is defined by $f(x) = ${polyLatex(f)}$. The graph of $g$ is the graph of $f$ shifted ${Math.abs(h)} unit${Math.abs(h) === 1 ? "" : "s"} ${h > 0 ? "right" : "left"} and ${Math.abs(k)} unit${Math.abs(k) === 1 ? "" : "s"} ${k > 0 ? "up" : "down"}. Which expression defines $g(x)$?`,
        variant,
        band: 4,
        answer: g(h, k),
        choices: {
          key: { latex: g(h, k) },
          wrong: [
            { latex: g(-h, k), tag: "horiz_shift_direction_flip", fb: "Replacing $x$ with $x - h$ moves the graph right by $h$, not left." },
            { latex: g(h, -k), tag: "+shift_inside_vs_outside", fb: `Moving ${k > 0 ? "up" : "down"} ${Math.abs(k)} ${k > 0 ? "adds" : "subtracts"} ${Math.abs(k)} outside $f$. This goes the other way.` },
            { latex: g(-h, -k), tag: "+horiz_shift_direction_flip", fb: "Both shifts go the wrong way." },
            { latex: g(k, h), tag: "+shift_inside_vs_outside", fb: `This trades the two shifts. The ${h > 0 ? "right" : "left"} shift, ${Math.abs(h)}, belongs inside $f$.` },
            { latex: g(0, h + k), tag: "+shift_inside_vs_outside", fb: `This puts both shifts outside $f$. The ${h > 0 ? "right" : "left"} shift changes the input.` }
          ]
        },
        steps: [
          st(`Moving ${h > 0 ? "right" : "left"} ${Math.abs(h)} replaces $x$ with $x ${sg(-h)}$. Moving ${k > 0 ? "up" : "down"} ${Math.abs(k)} ${k > 0 ? "adds" : "subtracts"} ${Math.abs(k)} at the end.`, `g(x) = f(x ${sg(-h)}) ${sg(k)}`),
          st(`Put $x ${sg(-h)}$ in place of $x$ in $f$.`, `g(x) = ${co(fa, `(x ${sg(-h)})^2`)}${fb === 0 ? "" : ` ${plus(fb, `(x ${sg(-h)})`)}`}${fc === 0 ? "" : ` ${sg(fc)}`} ${sg(k)}`),
          st("Expand the square.", `(x ${sg(-h)})^2 = ${polyLatex([1, -2 * h, h * h])}`),
          st("Multiply out.", `g(x) = ${polyLatex([fa, -2 * fa * h, fa * h * h])}${fb === 0 ? "" : ` ${plus(fb, "x")} ${sg(-fb * h)}`}${fc === 0 ? "" : ` ${sg(fc)}`} ${sg(k)}`),
          st("Combine like terms.", `g(x) = ${g(h, k)}`)
        ],
        hints: ["Test a value: $g$ at the shifted input should equal $f$ at the original plus $k$.", `The shifts give $g(x) = f(x ${sg(-h)}) ${sg(k)}$. Try $x = ${h}$: $g(${h}) = f(0) ${sg(k)}$.`],
        params: { variant, f, h, k }
      };
    }
    const px = rng.nonZeroInt(-6, 6);
    const py = rng.nonZeroInt(-6, 6);
    if (variant === "point") {
      const key = `$(${px + h}, ${py + k})$`;
      return {
        stem: `The point $(${px}, ${py})$ lies on the graph of $y = f(x)$. Which point must lie on the graph of $y = f(x ${sg(-h)}) ${sg(k)}$?`,
        variant,
        band: 3,
        answer: key,
        choices: {
          key: { label: key },
          wrong: [
            { label: `$(${px - h}, ${py + k})$`, tag: "horiz_shift_direction_flip", fb: "$f(x - h)$ shifts right by $h$; the $x$-coordinate increases by $h$." },
            { label: `$(${px + h}, ${py - k})$`, tag: "+shift_inside_vs_outside", fb: "The constant outside $f$ shifts vertically by that amount." },
            { label: `$(${px - h}, ${py - k})$`, tag: "+horiz_shift_direction_flip", fb: "Apply each shift in its stated direction." },
            { label: `$(${px}, ${py + k + h})$`, tag: "+shift_inside_vs_outside", fb: "The horizontal shift changes $x$ only." },
            { label: `$(${px + h + k}, ${py})$`, tag: "+shift_inside_vs_outside", fb: "The vertical shift changes $y$ only." }
          ]
        },
        steps: [
          st(`You know $f(${px}) = ${py}$, so make the input equal to ${px}.`, `x ${sg(-h)} = ${px} \\Rightarrow x = ${px + h}`),
          st("Substitute that $x$ to find $y$.", `y = f(${px}) ${sg(k)} = ${py} ${sg(k)} = ${py + k}`),
          st(`The graph moved ${h > 0 ? "right" : "left"} ${Math.abs(h)} and ${k > 0 ? "up" : "down"} ${Math.abs(k)}.`, `(${px}, ${py}) \\to (${px + h}, ${py + k})`)
        ],
        hints: ["Which coordinate does each part of the transformation change?", `You only know $f(${px}) = ${py}$, so the input of $f$ must be ${px}. What $x$ makes $x ${sg(-h)} = ${px}$?`],
        params: { variant, px, py, h, k }
      };
    }
    const kind = rng.pick(["x-axis", "y-axis"] as const);
    const key = kind === "x-axis" ? `$(${px}, ${-py})$` : `$(${-px}, ${py})$`;
    const form = kind === "x-axis" ? "-f(x)" : "f(-x)";
    return {
      stem: `The point $(${px}, ${py})$ lies on the graph of $y = f(x)$. Which point must lie on the graph of $y = ${form}$?`,
      variant,
      band: 3,
      answer: key,
      choices: {
        key: { label: key },
        wrong: [
          { label: kind === "x-axis" ? `$(${-px}, ${py})$` : `$(${px}, ${-py})$`, tag: "+reflection_axis_swap", fb: "Negating the output reflects over the $x$-axis; negating the input reflects over the $y$-axis." },
          { label: `$(${-px}, ${-py})$`, tag: "+reflection_axis_swap", fb: "Only one coordinate changes sign." },
          { label: `$(${py}, ${px})$`, tag: "+reflection_axis_swap", fb: "Swapping coordinates is a different transformation." },
          { label: `$(${px}, ${py})$`, tag: "+reflection_axis_swap", fb: `This is the original point. The minus sign changes the sign of ${kind === "x-axis" ? "$y$" : "$x$"}.` }
        ]
      },
      steps: [
        ...(kind === "x-axis"
        ? [st("The minus sign is outside $f$, so the input stays the same and the output changes sign.", `y = ${chain(`-f(${px})`, negate(py), -py)}`), st("Every output changes sign, so the graph reflects over the $x$-axis.", `(${px}, ${py}) \\to (${px}, ${-py})`)]
        : [st(`The minus sign is inside $f$. You know $f(${px}) = ${py}$, so make the input equal to ${px}.`, `-x = ${px} \\Rightarrow x = ${-px}`), st(`The output is still ${py}. Every input changes sign, so the graph reflects over the $y$-axis.`, `(${px}, ${py}) \\to (${-px}, ${py})`)])
      ],
      hints: ["Is the minus sign applied to the input or the output?", kind === "x-axis" ? `The point tells you $f(${px}) = ${py}$. What is $-f(${px})$?` : `The point tells you $f(${px}) = ${py}$. What $x$ makes $-x = ${px}$?`],
      params: { variant, px, py, kind }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "expr") {
      // g(x) = f(x - h) + k, evaluated directly from f's coefficients.
      let good = 0;
      for (const c of p.choices ?? []) {
        let eq = true;
        for (const x of [-3, -1, 0, 2, 4, 6]) {
          const v = valueAt(c.latex ?? "", { x });
          if (v === null || v !== polyAt(q.f, x - q.h) + q.k) eq = false;
        }
        if (eq) good++;
        if (eq !== c.isCorrect) return false;
      }
      return good === 1 && choiceIntegrity(p);
    }
    const expect = m.variant === "point" ? `$(${q.px + q.h}, ${q.py + q.k})$` : q.kind === "x-axis" ? `$(${q.px}, ${-q.py})$` : `$(${-q.px}, ${q.py})$`;
    return p.choices?.find((c) => c.isCorrect)?.label === expect && choiceIntegrity(p);
  }
};

/* ---------- U5.S3 · exponential growth/decay vs. linear (word, faded) ---------- */

const CONTEXTS = [
  { who: "A town's population", thing: "residents", unit: "year", units: "years" },
  { who: "The number of followers of an account", thing: "followers", unit: "month", units: "months" },
  { who: "The value of a collectible", thing: "dollars", unit: "year", units: "years" },
  { who: "A bacteria culture", thing: "bacteria", unit: "hour", units: "hours" }
];
const expLatex = (a: number, b: string) => `${a}(${b})^t`;

export const u5s3: SkillGen = {
  make(rng) {
    const variant = rng.pick(["growth", "decay", "table", "linear"] as const);
    const cx = rng.pick(CONTEXTS);
    const a = rng.pick([100, 200, 250, 400, 500, 800, 1000, 1200]);
    if (variant === "growth" || variant === "decay") {
      const r = rng.pick([5, 8, 10, 12, 15, 20, 25]);
      const up = variant === "growth";
      const fac = (up ? 100 + r : 100 - r) / 100;
      const key = expLatex(a, String(fac));
      const steps = [
        st(`Write the percent as a decimal. Each ${cx.unit} the amount is multiplied by the same factor.`, `1 ${up ? "+" : "-"} ${r / 100} = ${fac}`),
        st("Write the starting value times that factor to the power $t$.", `f(t) = ${key}`),
        st(`Check one ${cx.unit}: ${r}% of ${a} is ${(a * r) / 100}.`, `${a}(${fac}) = ${Math.round(a * fac * 1e6) / 1e6} = ${a} ${up ? "+" : "-"} ${(a * r) / 100}`)
      ];
      return {
        stem: `${cx.who} is ${a} ${cx.thing} at the start and ${up ? "increases" : "decreases"} by ${r}% each ${cx.unit}. Which function models the amount $f(t)$ after $t$ ${cx.units}?`,
        variant,
        band: 2,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            { latex: expLatex(a, String(r / 100)), tag: "growth_factor_vs_rate", fb: "The base is the factor $1 \\pm r$, not the rate $r$ alone." },
            { latex: expLatex(a, String(up ? (100 - r) / 100 : (100 + r) / 100)), tag: "+increase_decrease_flip", fb: "Check whether the quantity grows or shrinks." },
            { latex: `${a} ${up ? "+" : "-"} ${(a * r) / 100}t`, tag: "+model_type_mixup", fb: "A constant percent change is multiplicative, not a constant amount." },
            { latex: `${a}(${r})^t`, tag: "growth_factor_vs_rate", fb: "Convert the percent to a decimal factor." },
            { latex: `${(a * fac).toFixed(0)}^t`, tag: "+exponent_on_coefficient", fb: "The initial value multiplies; it is not the base." }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Is the change a fixed amount or a fixed percent each period?", `Each ${cx.unit} the amount is multiplied by $1 ${up ? "+" : "-"} ${r / 100}$. The amount starts at ${a}.`],
        wordScaffold: ws({
          target: `a function for the amount after $t$ ${cx.units}`,
          units: cx.thing,
          clues: [[`${a} at the start`, "initial value", String(a)], [`${up ? "increases" : "decreases"} by ${r}% each ${cx.unit}`, "factor per period", `1 ${up ? "+" : "-"} ${r / 100}`]],
          good: `$t$ = number of ${cx.units}, $f(t)$ = amount`,
          bad: `$t$ = the amount after one ${cx.unit}`,
          anchorQ: `What is the amount after 1 ${cx.unit}?`,
          anchorA: String(Math.round(a * fac * 1e6) / 1e6),
          trans: [["starting amount", String(a)], [`multiply by the factor each ${cx.unit}`, "(\\text{factor})^t"]],
          canon: "f(t)=start*factor^t",
          latex: "f(t) = (\\text{start})(\\text{factor})^t"
        }),
        params: { variant, a, fac }
      };
    }
    if (variant === "linear") {
      const d = rng.pick([20, 25, 30, 40, 50]);
      const key = `${a} + ${d}t`;
      const steps = [
        st(`The same amount, ${d}, is added every ${cx.unit}, so the function is linear. After $t$ ${cx.units}, this much has been added.`, `${d}t`),
        st("Add it to the starting amount.", `f(t) = ${key}`),
        st(`Check 2 ${cx.units}.`, `${a} + ${d}(2) = ${a + 2 * d} = ${a} + ${d} + ${d}`)
      ];
      return {
        stem: `${cx.who} is ${a} ${cx.thing} at the start and increases by ${d} ${cx.thing} each ${cx.unit}. Which function models the amount $f(t)$ after $t$ ${cx.units}?`,
        variant,
        band: 1,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            { latex: expLatex(a, String(d)), tag: "model_type_mixup", fb: "A fixed amount added each period is linear, not exponential." },
            { latex: `${d} + ${a}t`, tag: "+slope_vs_intercept_swap", fb: "The starting amount is the constant term." },
            { latex: expLatex(a, String(1 + d / 100)), tag: "+model_type_mixup", fb: "The change is a fixed amount, not a percent." },
            { latex: `${a + d}t`, tag: "+slope_vs_intercept_swap", fb: `The starting ${a} is counted once. Only the ${d} is multiplied by $t$.` }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Fixed amount per period: linear. Fixed percent: exponential.", `The amount goes up by ${d} every ${cx.unit}. How much has been added after $t$ ${cx.units}?`],
        wordScaffold: ws({
          target: `a function for the amount after $t$ ${cx.units}`,
          units: cx.thing,
          clues: [[`${a} at the start`, "initial value", String(a)], [`increases by ${d} each ${cx.unit}`, "constant change", String(d)]],
          good: `$t$ = number of ${cx.units}, $f(t)$ = amount`,
          bad: `$t$ = the amount added`,
          anchorQ: `What is the amount after 2 ${cx.units}?`,
          anchorA: String(a + 2 * d),
          trans: [["starting amount", String(a)], [`plus ${d} each ${cx.unit}`, "+ (\\text{change})t"]],
          canon: "f(t)=start+change*t",
          latex: "f(t) = \\text{start} + (\\text{change})t"
        }),
        params: { variant, a, d }
      };
    }
    const b = rng.pick([2, 3]);
    const stepSize = rng.pick([2, 3]);
    const ts = [0, stepSize, 2 * stepSize];
    const vals = ts.map((t) => a * b ** t);
    const key = expLatex(a, String(b));
    const steps = [
      st("Divide the second value by the first.", `${vals[1]} \\div ${vals[0]} = ${b ** stepSize}`),
      st(`The rows are ${stepSize} ${cx.units} apart, so the factor $b$ for one ${cx.unit} is used ${stepSize} times.`, `b^${stepSize} = ${b ** stepSize} \\Rightarrow b = ${b}`),
      st(`At $t = 0$ the amount is ${a}, so that is the starting value.`, `f(t) = ${key}`),
      st("Check the last row.", `f(${ts[2]}) = ${a}(${b})^{${ts[2]}} = ${vals[2]}`)
    ];
    return {
      stem: `The table shows the amount $f(t)$ of ${cx.thing} after $t$ ${cx.units}. Which function models the data?`,
      visual: visualTable(["t", "f(t)"], ts.map((t, i) => [String(t), String(vals[i])])),
      variant,
      band: 4,
      answer: key,
      choices: {
        key: { latex: key },
        wrong: [
          { latex: expLatex(a, String(b ** stepSize)), tag: "non_consecutive_table_step", fb: "The rows are not one period apart; the factor $" + b ** stepSize + "$ spans " + stepSize + " periods." },
          { latex: `${a} + ${(vals[1] as number) - a}t`, tag: "+model_type_mixup", fb: "The values multiply; they do not rise by a constant amount." },
          { latex: expLatex(a, String(b ** stepSize - 1)), tag: "+growth_factor_vs_rate", fb: `That base is the change from the first row to the second, divided by ${a}. The base must be a factor, not a rate of change.` },
          { latex: expLatex(vals[1] as number, String(b)), tag: "+table_row_unchecked", fb: `At $t = 0$ this gives ${vals[1]}, the second row. The first row says ${a}.` },
          { latex: `${a * b}^t`, tag: "+exponent_on_coefficient", fb: `The starting value, ${a}, stays in front. Only the ${b} is raised to the power $t$.` }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Test each function at the table's rows.", `Divide the first two values: $${vals[1]} \\div ${vals[0]}$. How many ${cx.units} apart are those rows?`],
      wordScaffold: ws({
        target: `a function matching the table`,
        units: cx.thing,
        clues: [["$t = 0$ row", "initial value", String(a)], [`rows ${stepSize} ${cx.units} apart`, `factor per ${stepSize} periods`, String(b ** stepSize)]],
        good: `$t$ = number of ${cx.units}`,
        bad: `$t$ = the row number`,
        anchorQ: `What is $f(0)$?`,
        anchorA: String(a),
        trans: [["initial value", String(a)], [`factor $b$ per ${cx.unit}`, `b^${stepSize} = ${b ** stepSize}`]],
        canon: "f(t)=start*b^t",
        latex: "f(t) = (\\text{start})\\,b^t"
      }),
      params: { variant, a, b, ts, vals }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const probe = (latex: string, f: (t: number) => number): boolean => [0, 1, 2, 3, 4].every((t) => {
      const v = valueAt(latex, { t });
      return v !== null && Math.abs(v - f(t)) < 1e-6 * Math.max(1, Math.abs(f(t)));
    });
    let truth: (t: number) => number;
    if (m.variant === "growth" || m.variant === "decay") truth = (t) => q.a * q.fac ** t;
    else if (m.variant === "linear") truth = (t) => q.a + q.d * t;
    else {
      const [t0, t1] = q.ts as [number, number, number];
      if (q.vals[0] !== q.a * q.b ** t0 || q.vals[1] !== q.a * q.b ** t1) return false;
      truth = (t) => q.a * q.b ** t;
    }
    let good = 0;
    for (const c of p.choices ?? []) {
      const eq = probe(c.latex ?? "", truth);
      if (eq) good++;
      if (eq !== c.isCorrect) return false;
    }
    return good === 1 && choiceIntegrity(p);
  }
};

/* ---------- U5.S4 · rewriting exponents of time ---------- */

export const u5s4: SkillGen = {
  make(rng) {
    const variant = rng.pick(["factor", "rewrite"] as const);
    if (variant === "factor") {
      const a = rng.pick([50, 100, 200, 500]);
      const b = rng.pick([2, 3]);
      const n = rng.pick([2, 3, 4, 5]);
      const mult = rng.pick([2, 3]);
      const span = n * mult;
      const key = b ** mult;
      const steps = [
        st(`The exponent $t/${n}$ grows by 1 every ${n} days, so the amount multiplies by ${b} every ${n} days.`, `${span} \\div ${n} = ${mult}\\text{ times in ${span} days}`),
        st(`Multiply by ${b} that many times.`, `${b}^{${mult}} = ${Array(mult).fill(b).join("\\cdot ")} = ${key}`)
      ];
      return {
        stem: `The function $f(t) = ${a}\\cdot ${b}^{t/${n}}$ models an amount after $t$ days. By what factor does the amount multiply every ${span} days?`,
        variant,
        band: 5,
        answer: String(key),
        choices: numeric(R(key), [
          [b * mult, "exp_period_mult_vs_div", "Repeated multiplication is a power, not a product."],
          [b ** span, "exp_period_mult_vs_div", `The exponent is $t/${n}$, so ${span} days is ${mult} periods, not ${span}.`],
          [b, "+exp_period_mult_vs_div", `That is the factor for ${n} days, not ${span} days.`],
          [b ** n, "+exp_period_mult_vs_div", `The exponent is $t/${n}$. Divide ${span} by ${n} to count the periods.`],
          [mult, "+wrong_target_quantity", `That is how many times the amount multiplies by ${b}. It is not the factor.`],
          [a * key, "+wrong_target_quantity", `That is the amount after ${span} days, not the factor.`]
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["How many periods of the exponent's denominator fit in the span?", `The exponent is $t/${n}$, so the amount multiplies by ${b} every ${n} days. How many times does that happen in ${span} days?`],
        params: { variant, a, b, n, span }
      };
    }
    const a = rng.pick([3, 5, 10, 20]);
    const b = rng.pick([2, 3, 4]);
    const k = rng.pick([2, 3]);
    const key = `${a}(${b ** k})^t`;
    const stem = `${a}\\cdot ${b}^{${k}t}`;
    const steps = [
      st("Use $b^{kt} = (b^k)^t$.", `${stem} = ${a}(${b}^{${k}})^t`),
      st("Work out the power.", `${b}^{${k}} = ${Array(k).fill(b).join("\\cdot ")} = ${b ** k}`),
      st("Write the result.", key)
    ];
    return {
      stem: `Which expression is equivalent to $${stem}$ for all $t$?`,
      variant,
      band: 5,
      answer: key,
      choices: {
        key: { latex: key },
        wrong: [
          { latex: `${a}(${k * b})^t`, tag: "exp_period_mult_vs_div", fb: "An exponent $kt$ means the base is raised to $k$, not multiplied by $k$." },
          { latex: `${a}(${b + k})^t`, tag: "+exp_period_mult_vs_div", fb: `The exponent $${k}t$ means the base is raised to the power ${k}. Do not add ${k} to the base.` },
          { latex: `${a * b}^{${k}t}`, tag: "+exponent_on_coefficient", fb: "The coefficient does not become part of the base." },
          { latex: `${a * b ** k}^t`, tag: "+exponent_on_coefficient", fb: `The ${a} stays in front. It is not raised to the power $t$.` },
          { latex: `${a}(${b})^{t + ${k}}`, tag: "+exponent_add_vs_mult", fb: "A multiplied exponent is not an added one." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Test a value of $t$ in each choice.", `Try $t = 1$. The given expression becomes $${a}\\cdot ${b}^{${k}(1)} = ${a}\\cdot ${b}^{${k}}$.`],
      params: { variant, a, b, k, stem: `${a}*${b}^(${k}*t)` }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "factor") return p.choices?.find((c) => c.isCorrect)?.latex === String(q.b ** (q.span / q.n)) && Number.isInteger(q.span / q.n) && choiceIntegrity(p);
    let good = 0;
    for (const c of p.choices ?? []) {
      const eq = [0, 1, 2, 3].every((t) => {
        const v = valueAt(c.latex ?? "", { t });
        return v !== null && Math.abs(v - q.a * q.b ** (q.k * t)) < 1e-6 * Math.max(1, q.a * q.b ** (q.k * t));
      });
      if (eq) good++;
      if (eq !== c.isCorrect) return false;
    }
    return good === 1 && choiceIntegrity(p);
  }
};

/* ---------- U5.S5 · shifted exponentials ---------- */

export const u5s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(["yint", "asym", "table"] as const);
    const a = rng.pick([2, 3, 4, 5, 6]);
    const b = rng.pick([2, 3]);
    const c = rng.nonZeroInt(-9, 9);
    const f = `${a}\\cdot ${b}^x ${sg(c)}`;
    if (variant === "yint") {
      const key = a + c;
      return {
        stem: `The function $f(x) = ${f}$ is graphed in the $xy$-plane. What is the $y$-coordinate of the $y$-intercept?`,
        variant,
        band: 4,
        answer: String(key),
        choices: numeric(R(key), [
          [a, "exp_shifted_yintercept_trap", "At $x = 0$ the term is $a$, but the shift $c$ is also added."],
          [c, "exp_shifted_yintercept_trap", "That is the asymptote, not the intercept."],
          [a * c, "+substitution_slip", `This multiplies the two numbers. At $x = 0$ the first term is ${a}, and then you ${c < 0 ? "subtract" : "add"} ${Math.abs(c)}.`],
          [a * b + c, "+wrong_point_read", "This is $f(1)$. The $y$-intercept is at $x = 0$."],
          [a - c, "+equation_sign_slip", `Combine ${a} and ${Math.abs(c)} with the sign shown. This uses the opposite sign.`]
        ]),
        steps: [
          st("The $y$-intercept is where $x = 0$.", `f(0) = ${a}\\cdot ${b}^0 ${sg(c)}`),
          st(`Any nonzero number to the power 0 is 1, so $${b}^0 = 1$.`, `f(0) = ${a}\\cdot 1 ${sg(c)} = ${a} ${sg(c)} = ${key}`)
        ],
        hints: ["What is $b^0$?", `Substitute $x = 0$: $f(0) = ${a}\\cdot ${b}^0 ${sg(c)}$.`],
        params: { variant, a, b, c }
      };
    }
    if (variant === "asym") {
      return {
        stem: `The graph of $f(x) = ${f}$ approaches a horizontal line as $x$ decreases without bound. What is the $y$-value of that line?`,
        variant,
        band: 5,
        answer: String(c),
        choices: numeric(R(c), [
          [a + c, "exp_shifted_yintercept_trap", "That is the $y$-intercept."],
          [-c, "+asymptote_is_shift", "The asymptote has the same sign as the added constant."],
          [a, "+asymptote_is_shift", "The exponential term shrinks toward zero."],
          [0, "+asymptote_is_shift", "The shift moves the asymptote off zero."],
          [c - a, "+asymptote_is_shift", `The exponential term shrinks toward 0, so do not subtract ${a} from the constant.`],
          [b, "+asymptote_is_shift", "That is the base. As the exponential term shrinks toward zero, only the added constant is left."]
        ]),
        steps: [
          st("Try a very negative input. The first term is a tiny number.", `${a}\\cdot ${b}^{-10} = \\frac{${a}}{${b}^{10}} = \\frac{${a}}{${b ** 10}}`),
          st("As $x$ decreases without bound, that term gets closer and closer to 0.", `${a}\\cdot ${b}^x \\to 0`),
          st("Only the added constant is left.", `f(x) \\to 0 ${sg(c)} = ${c}`)
        ],
        hints: ["What happens to $b^x$ as $x$ becomes very negative?", `Try $x = -5$: $${a}\\cdot ${b}^{-5} = \\frac{${a}}{${b ** 5}}$. What happens to that number at $x = -10$?`],
        params: { variant, a, b, c }
      };
    }
    const f0 = a + c;
    const f1 = a * b + c;
    const f2 = a * b * b + c;
    return {
      stem: "The table shows values of $f(x) = a\\cdot b^x + c$ for constants $a$, $b$ and $c$. What is the value of $c$?",
      visual: visualTable(["x", "f(x)"], [["0", String(f0)], ["1", String(f1)], ["2", String(f2)]]),
      variant,
      band: 6,
      answer: String(c),
      choices: numeric(R(c), [
        [f0, "exp_shifted_yintercept_trap", "$f(0)$ equals $a + c$, not $c$."],
        [f1 - f0, "+wrong_target_quantity", "That is $a(b - 1)$."],
        [-c, "+equation_sign_slip", "Check the sign. Since $f(0) = a + c$, subtract $a$ from $f(0)$, not the other way round."],
        [a, "+wrong_target_quantity", "That is $a$. The question asks for $c$."],
        [b, "+wrong_target_quantity", "That is $b$. The question asks for $c$."],
        [f1, "+wrong_target_quantity", "That is $f(1)$, a value from the table. The question asks for $c$."],
        [f2 - f1, "+wrong_target_quantity", "That is the difference between the last two rows, not $c$."]
      ]),
      steps: [
        st("Subtract neighboring rows. The constant $c$ cancels.", `${f1} - ${par(f0)} = ${f1 - f0},\\quad ${f2} - ${par(f1)} = ${f2 - f1}`),
        st("Those differences are $a(b - 1)$ and $ab(b - 1)$, so their ratio is $b$.", `b = \\frac{${f2 - f1}}{${f1 - f0}} = ${b}`),
        st("Use the first difference to find $a$.", `a(${b} - 1) = ${f1 - f0} \\Rightarrow a = ${a}`),
        st("Use $f(0) = a + c$ to find $c$.", `${a} + c = ${f0} \\Rightarrow c = ${f0} - ${a} = ${c}`)
      ],
      hints: ["The shift $c$ cancels in differences of table values.", `Subtract the rows: $${f1} - ${par(f0)}$ and $${f2} - ${par(f1)}$. How many times the first difference is the second?`],
      params: { variant, f0, f1, f2 }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const key = p.choices?.find((c) => c.isCorrect)?.latex;
    if (m.variant === "yint") return key === String(q.a * q.b ** 0 + q.c) && choiceIntegrity(p);
    if (m.variant === "asym") {
      // Far to the left the function value is within 1e-6 of c.
      return Math.abs(q.a * q.b ** -30 + q.c - q.c) < 1e-6 && key === String(q.c) && choiceIntegrity(p);
    }
    const d1 = q.f1 - q.f0;
    const d2 = q.f2 - q.f1;
    const aa = Rational.of(d1 * d1, d2 - d1);
    return key === rs(Rational.of(q.f0).sub(aa)) && choiceIntegrity(p);
  }
};

/* ---------- U5.S6 · nonlinear word problems ---------- */

export const u5s6: SkillGen = {
  make(rng) {
    const variant = rng.pick(["maxprofit", "ground"] as const);
    if (variant === "maxprofit") {
      const n0 = rng.int(3, 14);
      const peak = rng.int(10, 60);
      const price = rng.pick(["a food truck", "a small bakery", "a print shop"]);
      // P(n) = -(n - n0)^2 + peak = -n^2 + 2 n0 n + (peak - n0^2)
      const poly = [-1, 2 * n0, peak - n0 * n0];
      /** The whole number nearest the smaller of the two places where the profit is 0. */
      const zero = Math.round(n0 - Math.sqrt(peak));
      const steps = [
        st("The parabola opens down, so the greatest profit is at its vertex, $n = -\\frac{b}{2a}$.", `n = \\frac{-${2 * n0}}{2(-1)} = ${n0}`),
        st("Check the profit there.", `P(${n0}) = ${chain(subAt(poly, n0), termsAt(poly, n0), peak)}`),
        st(`The question asks for the number of items, ${n0}. The profit, $\\$${peak}$, is a different quantity.`)
      ];
      return {
        stem: `The weekly profit, in dollars, of ${price} that makes $n$ items is modeled by $P(n) = ${polyLatex(poly, "n")}$. For which number of items $n$ is the profit greatest?`,
        variant,
        band: 4,
        answer: String(n0),
        choices: numeric(R(n0), [
          [peak, "wrong_target_quantity", "That is the maximum profit, not the number of items."],
          [2 * n0, "+vieta_forgot_divide_a", "This is $-\\frac{b}{a}$. The vertex is at $n = -\\frac{b}{2a}$, so divide by 2 as well."],
          [4 * n0, "+vieta_forgot_divide_a", `This multiplies ${2 * n0} by 2. The vertex is at $n = -\\frac{b}{2a}$, so divide.`],
          ...(n0 % 2 === 0 ? [[n0 / 2, "+vieta_forgot_divide_a", `This divides by 2 one time too many. $-\\frac{b}{2a}$ already has the 2 in it.`] as [number, string, string]] : []),
          ...(zero >= 1 ? [[zero, "+wrong_point_read", `The profit is close to 0 near $n = ${zero}$. The question asks where it is greatest.`] as [number, string, string]] : []),
          [n0 * n0, "+wrong_target_quantity", "That is the number that completes the square, not the number of items."],
          ...(peak > n0 * n0 ? [[peak - n0 * n0, "+wrong_point_read", "That is the profit when no items are made."] as [number, string, string]] : [])
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["Which quantity does the question ask for?", `The question asks for $n$, not the profit. The graph opens down, so it is highest at $n = -\\frac{b}{2a}$, with $a = -1$ and $b = ${2 * n0}$.`],
        wordScaffold: ws({
          target: "the number of items that gives the greatest profit",
          units: "items",
          clues: [[`$P(n) = ${polyLatex(poly, "n")}$`, "model", "P(n)"], ["greatest profit", "maximum", "\\text{vertex}"]],
          good: "$n$ = number of items made",
          bad: "$n$ = the profit in dollars",
          anchorQ: "Is the parabola opening up or down?",
          anchorA: "down",
          trans: [["maximum of a downward parabola", "\\text{vertex}"], ["number of items", "n = -\\frac{b}{2a}"]],
          canon: `n=-${2 * n0}/(2*(-1))`,
          latex: `n = -\\frac{${2 * n0}}{2(-1)}`
        }),
        params: { variant, poly, n0, peak }
      };
    }
    const r = rng.int(2, 7);
    const s = rng.int(1, 5);
    const a = rng.pick([1, 2, 5]);
    // h(t) = -a (t - r)(t + s) = -a t^2 + a(r - s) t + a r s
    const poly = [-a, a * (r - s), a * r * s];
    const steps = [
      st("The ball is on the ground when the height is 0.", `${polyLatex(poly, "t")} = 0`),
      st(`Divide every term by $-${a}$.`, `${polyLatex([1, s - r, -r * s], "t")} = 0`),
      st("Factor.", `${factored(r, -s, "t")} = 0 \\Rightarrow t = ${r}\\ \\text{or}\\ t = -${s}`),
      st("Time after the throw can't be negative, so keep the positive time.", `t = ${r}`)
    ];
    return {
      stem: `A ball's height, in feet, $t$ seconds after it is thrown is modeled by $h(t) = ${polyLatex(poly, "t")}$. After how many seconds does the ball hit the ground?`,
      variant,
      band: 4,
      answer: String(r),
      choices: numeric(R(r), [
        [-s, "extraneous_root_unchecked", "A negative time is not possible in the story."],
        [a * r * s, "wrong_target_quantity", "That is the starting height."],
        [r + s, "+wrong_target_quantity", "That is the distance between the two solutions. Keep the positive solution."],
        [s, "+factor_root_sign_flip", `The factor $t + ${s}$ is zero at $t = -${s}$, not at $t = ${s}$.`],
        ...(r >= s ? [[r - s, "+wrong_target_quantity", "That adds the two solutions. Keep the positive solution."] as [number, string, string]] : []),
        ...(r > s && (r - s) % 2 === 0 ? [[(r - s) / 2, "+wrong_point_read", "That is when the ball is highest. On the ground, the height is 0."] as [number, string, string]] : [])
      ]),
      steps,
      fadedSteps: faded(steps),
      hints: ["What is the height when the ball is on the ground?", `Set the height equal to 0: $${polyLatex(poly, "t")} = 0$. Then divide every term by $-${a}$.`],
      wordScaffold: ws({
        target: "the time when the ball hits the ground",
        units: "seconds",
        clues: [[`$h(t) = ${polyLatex(poly, "t")}$`, "model", "h(t)"], ["hits the ground", "height is zero", "h(t) = 0"]],
        good: "$t$ = seconds after the throw",
        bad: "$t$ = height in feet",
        anchorQ: "What is the height at $t = 0$?",
        anchorA: String(a * r * s),
        trans: [["on the ground", "h(t) = 0"], ["time after the throw", "t > 0"]],
        canon: `${polyLatex(poly, "t")}=0`,
        latex: `${polyLatex(poly, "t")} = 0`
      }),
      params: { variant, poly, r }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const key = p.choices?.find((c) => c.isCorrect)?.latex;
    if (m.variant === "maxprofit") {
      let bestN = 0;
      let best = -Infinity;
      for (let n = 0; n <= 60; n++) {
        const v = polyAt(q.poly, n);
        if (v > best) {
          best = v;
          bestN = n;
        }
      }
      return key === String(bestN) && best === q.peak && choiceIntegrity(p);
    }
    let root = -1;
    for (let t = 1; t <= 60; t++) if (polyAt(q.poly, t) === 0) root = t;
    return key === String(root) && choiceIntegrity(p);
  }
};
