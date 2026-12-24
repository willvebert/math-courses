/** Unit 5 generators: functions, transformations, exponentials, periods, shifted exponentials, nonlinear word problems. */
import { Rational } from "@vdm/math-kernel";
import { R, agreeAt, choiceIntegrity, faded, fits, lin, metaOf, numeric, polyLatex, rs, sample, valueAt, visualTable, type Draft, type SkillGen } from "./kit.ts";
import { polyAt, sg, st, ws } from "./kit2.ts";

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
          return { stem: `The function $f$ is defined by $f(x) = ${polyLatex(f)}$. What is the value of $f(${t})$?`, variant, band: 1, spr: true, answer: String(v), steps: [st(`Substitute $x = ${t}$.`, `f(${t}) = ${v}`)], hints: ["Replace every $x$ with the input, using parentheses for negatives."], traps: [], params: { variant, f, t } };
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
            steps: [st(`Work inside out: $g(${t}) = ${gv}$.`), st(`Then $f(${gv}) = ${v}$.`)],
            hints: ["Evaluate the inner function first."],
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
          steps: [st(`$g(${target}) = ${gx}$.`), st(`$f(${gx}) = ${answer}$.`)],
          hints: ["Look up $g$ first, then use that output as the input for $f$."],
          traps: [{ tag: "wrong_coordinate_reported", match: String(fvals[k]), feedback: "That is $f(" + target + ")$; apply $g$ first." }].filter((x) => fits(x.match) && Number(x.match) !== answer),
          params: { variant, xs, f: fvals, g: gmap, target }
        };
      },
      () => ({ stem: "The function $f$ is defined by $f(x) = x^2 + 3x - 1$. What is the value of $f(2)$?", variant: "eval", band: 1, spr: true, answer: "9", steps: [{ annotation: "4 + 6 - 1." }], hints: [], params: { variant: "eval", f: [1, 3, -1], t: 2 } })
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
            { latex: g(h, -k), tag: null, fb: "Check the vertical direction." },
            { latex: g(-h, -k), tag: null, fb: "Check both directions." },
            { latex: g(h, k + 1), tag: null, fb: "Evaluate $f(x - h) + k$ carefully." },
            { latex: g(h + 1, k), tag: null, fb: "Evaluate $f(x - h) + k$ carefully." }
          ]
        },
        steps: [st("A shift right by $h$ and up by $k$ gives $g(x) = f(x - h) + k$; expand.", `g(x) = ${g(h, k)}`)],
        hints: ["Test a value: $g$ at the shifted input should equal $f$ at the original plus $k$."],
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
            { label: `$(${px + h}, ${py - k})$`, tag: null, fb: "The constant outside $f$ shifts vertically by that amount." },
            { label: `$(${px - h}, ${py - k})$`, tag: null, fb: "Apply each shift in its stated direction." },
            { label: `$(${px}, ${py + k + h})$`, tag: null, fb: "The horizontal shift changes $x$ only." },
            { label: `$(${px + h + k}, ${py})$`, tag: null, fb: "The vertical shift changes $y$ only." }
          ]
        },
        steps: [st(`Horizontal: $x$ moves from $${px}$ to $${px + h}$; vertical: $y$ moves to $${py + k}$.`)],
        hints: ["Which coordinate does each part of the transformation change?"],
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
          { label: kind === "x-axis" ? `$(${-px}, ${py})$` : `$(${px}, ${-py})$`, tag: null, fb: "Negating the output reflects over the $x$-axis; negating the input reflects over the $y$-axis." },
          { label: `$(${-px}, ${-py})$`, tag: null, fb: "Only one coordinate changes sign." },
          { label: `$(${py}, ${px})$`, tag: null, fb: "Swapping coordinates is a different transformation." },
          { label: `$(${px}, ${py})$`, tag: null, fb: "The graph changes." }
        ]
      },
      steps: [st(kind === "x-axis" ? "$-f(x)$ negates every output: reflect over the $x$-axis." : "$f(-x)$ negates every input: reflect over the $y$-axis.")],
      hints: ["Is the minus sign applied to the input or the output?"],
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
      const steps = [st(`Each ${cx.unit} multiplies by $${up ? "1 +" : "1 -"} ${r / 100} = ${fac}$.`), st("Write initial value times growth factor to the power $t$.", key)];
      return {
        stem: `${cx.who} is ${a} ${cx.thing} at the start and ${up ? "increases" : "decreases"} by ${r}% each ${cx.unit}. Which function models the amount $f(t)$ after $t$ ${cx.units}?`,
        variant,
        band: 2,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            { latex: expLatex(a, String(r / 100)), tag: "growth_factor_vs_rate", fb: "The base is the factor $1 \\pm r$, not the rate $r$ alone." },
            { latex: expLatex(a, String(up ? (100 - r) / 100 : (100 + r) / 100)), tag: null, fb: "Check whether the quantity grows or shrinks." },
            { latex: `${a} ${up ? "+" : "-"} ${(a * r) / 100}t`, tag: null, fb: "A constant percent change is multiplicative, not a constant amount." },
            { latex: `${a}(${r})^t`, tag: "growth_factor_vs_rate", fb: "Convert the percent to a decimal factor." },
            { latex: `${(a * fac).toFixed(0)}^t`, tag: null, fb: "The initial value multiplies; it is not the base." }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Is the change a fixed amount or a fixed percent each period?"],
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
      const steps = [st("A fixed amount added each period is linear."), st("Initial value plus change times time.", key)];
      return {
        stem: `${cx.who} is ${a} ${cx.thing} at the start and increases by ${d} ${cx.thing} each ${cx.unit}. Which function models the amount $f(t)$ after $t$ ${cx.units}?`,
        variant,
        band: 1,
        answer: key,
        choices: {
          key: { latex: key },
          wrong: [
            { latex: expLatex(a, String(d)), tag: "growth_factor_vs_rate", fb: "A fixed amount added each period is linear, not exponential." },
            { latex: `${d} + ${a}t`, tag: null, fb: "The starting amount is the constant term." },
            { latex: expLatex(a, String(1 + d / 100)), tag: null, fb: "The change is a fixed amount, not a percent." },
            { latex: `${a}t + ${a * d}`, tag: null, fb: "Check the starting value." }
          ]
        },
        steps,
        fadedSteps: faded(steps),
        hints: ["Fixed amount per period: linear. Fixed percent: exponential."],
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
    const steps = [st(`Between rows the amount multiplies by $${b ** stepSize}$ over ${stepSize} ${cx.units}.`), st(`Per ${cx.unit} that is the ${stepSize === 2 ? "square" : "cube"} root: $${b}$.`, key)];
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
          { latex: `${a} + ${(vals[1] as number) - a}t`, tag: null, fb: "The values multiply; they do not rise by a constant amount." },
          { latex: expLatex(a, String(b + 1)), tag: null, fb: "Test your function at a table row." },
          { latex: expLatex(a * b, String(b)), tag: null, fb: "At $t = 0$ the function equals the first value." },
          { latex: expLatex(a, String(stepSize * b)), tag: null, fb: "Test your function at a table row." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Test each function at the table's rows."],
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
      const steps = [st(`In $${a}\\cdot ${b}^{t/${n}}$ the amount multiplies by $${b}$ every ${n} units of $t$.`), st(`${span} units is ${mult} such periods: $${b}^{${mult}} = ${key}$.`)];
      return {
        stem: `The function $f(t) = ${a}\\cdot ${b}^{t/${n}}$ models an amount after $t$ days. By what factor does the amount multiply every ${span} days?`,
        variant,
        band: 5,
        answer: String(key),
        choices: numeric(R(key), [
          [b * mult, "exp_period_mult_vs_div", "Repeated multiplication is a power, not a product."],
          [b ** span, "exp_period_mult_vs_div", `The exponent is $t/${n}$, so ${span} days is ${mult} periods, not ${span}.`],
          [b + mult, null, "Raise the base to the number of periods."],
          [mult ** b, null, "The base is raised to the number of periods."],
          [b ** (mult + 1), null, "Count the periods in the span."],
          [key + 1, null, "Raise the base to the number of periods."],
          [key * 2, null, "Raise the base to the number of periods."],
          [key + 3, null, "Raise the base to the number of periods."]
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["How many periods of the exponent's denominator fit in the span?"],
        params: { variant, a, b, n, span }
      };
    }
    const a = rng.pick([3, 5, 10, 20]);
    const b = rng.pick([2, 3, 4]);
    const k = rng.pick([2, 3]);
    const key = `${a}(${b ** k})^t`;
    const stem = `${a}\\cdot ${b}^{${k}t}`;
    const steps = [st(`Use $b^{kt} = (b^k)^t$.`), st("Evaluate the power.", key)];
    return {
      stem: `Which expression is equivalent to $${stem}$ for all $t$?`,
      variant,
      band: 5,
      answer: key,
      choices: {
        key: { latex: key },
        wrong: [
          { latex: `${a}(${k * b})^t`, tag: "exp_period_mult_vs_div", fb: "An exponent $kt$ means the base is raised to $k$, not multiplied by $k$." },
          { latex: `${a}(${b + k})^t`, tag: null, fb: "Exponent rules combine by powers." },
          { latex: `${a * b}^{${k}t}`, tag: null, fb: "The coefficient does not become part of the base." },
          { latex: `${a}(${b ** (k + 1)})^t`, tag: null, fb: "Count the power of the base." },
          { latex: `${a}(${b})^{t + ${k}}`, tag: null, fb: "A multiplied exponent is not an added one." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Test a value of $t$ in each choice."],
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
          [a * c, null, "Substitute $x = 0$: $b^0 = 1$."],
          [key + 1, null, "Substitute $x = 0$."],
          [key - 1, null, "Substitute $x = 0$."]
        ]),
        steps: [st(`At $x = 0$: $${a}\\cdot 1 ${sg(c)} = ${key}$.`)],
        hints: ["What is $b^0$?"],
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
          [-c, null, "The asymptote has the same sign as the added constant."],
          [a, null, "The exponential term shrinks toward zero."],
          [0, null, "The shift moves the asymptote off zero."],
          [c + 1, null, "As the exponential term approaches 0, $f$ approaches $c$."]
        ]),
        steps: [st(`As $x \\to -\\infty$, $${a}\\cdot ${b}^x \\to 0$, so $f(x) \\to ${c}$.`)],
        hints: ["What happens to $b^x$ as $x$ becomes very negative?"],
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
        [f1 - f0, null, "That is $a(b - 1)$."],
        [-c, null, "Check the sign."],
        [c + a, null, "That is the $y$-intercept."],
        [c - 1, null, "Use the three rows to solve for $a$ and $c$."]
      ]),
      steps: [st("Differences: $f(1) - f(0) = a(b - 1)$ and $f(2) - f(1) = ab(b - 1)$. Their ratio is $b$.", `b = ${b}`), st("Then solve for $a$ and subtract from $f(0)$.", `c = ${f0} - ${a} = ${c}`)],
      hints: ["The shift $c$ cancels in differences of table values."],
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
      const steps = [st("A downward-opening parabola peaks at its vertex, $n = -b/2a$.", `n = \\frac{-${2 * n0}}{2(-1)} = ${n0}`), st("The question asks for the number of items, not the profit.")];
      return {
        stem: `The weekly profit, in dollars, of ${price} that makes $n$ items is modeled by $P(n) = ${polyLatex(poly, "n")}$. For which number of items $n$ is the profit greatest?`,
        variant,
        band: 4,
        answer: String(n0),
        choices: numeric(R(n0), [
          [peak, "wrong_target_quantity", "That is the maximum profit, not the number of items."],
          [2 * n0, null, "The vertex is at $-b/2a$."],
          [n0 + 2, null, "Check the vertex."],
          [Math.max(1, n0 - 2), null, "Check the vertex."],
          [peak - n0 * n0, null, "That is the profit when no items are made."]
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["Which quantity does the question ask for?"],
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
    const steps = [st("The object lands when the height is zero.", `${polyLatex(poly, "t")} = 0`), st("Factor and keep the positive time only.", `t = ${r}`)];
    return {
      stem: `A ball's height, in feet, $t$ seconds after it is thrown is modeled by $h(t) = ${polyLatex(poly, "t")}$. After how many seconds does the ball hit the ground?`,
      variant,
      band: 4,
      answer: String(r),
      choices: numeric(R(r), [
        [-s, "extraneous_root_unchecked", "A negative time is not possible in the story."],
        [a * r * s, "wrong_target_quantity", "That is the starting height."],
        [r + s, null, "Solve $h(t) = 0$ and keep the positive solution."],
        [r + 1, null, "Substitute to check $h = 0$."],
        [Math.max(1, r - 1), null, "Substitute to check $h = 0$."]
      ]),
      steps,
      fadedSteps: faded(steps),
      hints: ["What is the height when the ball is on the ground?"],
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
