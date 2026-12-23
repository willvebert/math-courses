/** Unit 4 generators: quadratics (solve, forms, Vieta, discriminant, nonlinear systems, regression, triage, structure). */
import { Rational } from "@vdm/math-kernel";
import { R, agreeAt, choiceIntegrity, faded, fits, lin, metaOf, numeric, pickDistinct, polyLatex, rs, sample, valueAt, visualTable, type Draft, type SkillGen } from "./kit.ts";
import { polyAt, sg, st } from "./kit2.ts";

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
          steps: [{ latex: `${a === 1 ? "" : `${a}`}(x ${sg(-r1)})(x ${sg(-r2)}) = 0`.replace("(x - 0)", "x").replace("(x + 0)", "x"), annotation: "Move everything to one side and factor (or use Desmos zeros)." }, { annotation: `Solutions: $x = ${lo}$ or $x = ${hi}$.` }],
          hints: ["Set the equation equal to zero, then factor."],
          traps: [{ tag: "factor_root_sign_flip", match: String(-ans), feedback: "A factor $(x - r)$ gives the solution $x = +r$." }].filter((t) => Number(t.match) !== ans),
          params: { variant, lhs, rhs, wantMax }
        };
      },
      () => ({ stem: "What is the greater solution to the equation $x^2 - 5x + 6 = 0$?", variant: "zero", band: 2, spr: true, answer: "3", steps: [{ annotation: "(x - 2)(x - 3) = 0." }], hints: [], params: { variant: "zero", lhs: [1, -5, 6], rhs: [0], wantMax: true } })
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
            { latex: fx(h, -k), tag: null, fb: "Check the constant by expanding." },
            { latex: fx(h, poly[2] as number), tag: null, fb: "The constant $k$ is not the original constant term; it changes when you complete the square." },
            { latex: fx(h + 1, k), tag: null, fb: "Expand to check." },
            { latex: fx(h, k + 1), tag: null, fb: "Expand to check." }
          ]
        },
        steps: [st("Complete the square: factor out $a$, add and subtract the square of half the $x$-coefficient.", `${stem} = ${fx(h, k)}`)],
        hints: ["Expand each choice or test a value of $x$."],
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
        [-key, "vertex_h_sign_flip", "Check the sign."],
        [poly[2] as number, null, "The constant term is the $y$-intercept, not the vertex."],
        [key + 2, null, "Complete the square to check."],
        [key - 2, null, "Complete the square to check."]
      ]),
      steps: [st(`Rewrite as $${fx(h, k)}$: vertex $(${h}, ${k})$.`)],
      hints: ["Complete the square or use $-b/2a$."],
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
            steps: [st("The vertex lies halfway between the zeros, at $x = -b/2a$.", `x = \\frac{-(${b})}{2(${a})}`)],
            hints: ["The parabola is symmetric about its vertex."],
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
          steps: [st(`For $ax^2 + bx + c = 0$, the ${variant === "sum" ? "sum is $-b/a$" : "product is $c/a$"}.`, variant === "sum" ? `\\frac{-(${b})}{${a}}` : `\\frac{${c}}{${a}}`)],
          hints: ["You do not need to find the solutions."],
          traps,
          params: { variant, a, b, c }
        };
      },
      () => ({ stem: "What is the sum of the solutions to $x^2 - 7x + 10 = 0$?", variant: "sum", band: 4, spr: true, answer: "7", steps: [{ annotation: "-b/a = 7." }], hints: [], params: { variant: "sum", a: 1, b: -7, c: 10 } })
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
      const steps = [st("One real solution means the discriminant is zero.", `b^2 - 4ac = 0`), st("Substitute and solve for $k$.", `${b * b} - 4k = 0`), st("Result.", `k = ${m * m}`)];
      return {
        stem: `In the equation $x^2 ${sg(sign * b)}x + k = 0$, $k$ is a constant. The equation has exactly one real solution. What is the value of $k$?`,
        variant,
        band: 5,
        spr: true,
        answer: String(m * m),
        steps,
        fadedSteps: faded(steps),
        hints: ["Exactly one real solution: set $b^2 - 4ac$ equal to zero."],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(b * b), feedback: "The discriminant is $b^2 - 4ac$; do not drop the $4a$." }],
        params: { variant, b: sign * b }
      };
    }
    if (variant === "onea") {
      const m = rng.int(1, 6);
      const c = rng.pick([1, 2, 3, 4, 6, 9, 12]);
      const ans = Rational.of(m * m, c);
      const b = 2 * m;
      const steps = [st("Zero discriminant for one real solution.", `b^2 - 4kc = 0`), st("Substitute.", `${b * b} - ${4 * c}k = 0`), st("Solve.", `k = ${rs(ans)}`)];
      return {
        stem: `In the equation $kx^2 + ${b}x + ${c} = 0$, $k$ is a nonzero constant. The equation has exactly one real solution. What is the value of $k$?`,
        variant,
        band: 6,
        spr: true,
        answer: rs(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Set the discriminant to zero; $k$ is the leading coefficient."],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: rs(Rational.of(b * b, c)), feedback: "Include the factor $4$ in $4ac$." }].filter((t) => fits(t.match) && t.match !== rs(ans)),
        params: { variant, b, c }
      };
    }
    const b = rng.int(3, 11) * rng.pick([1, -1]);
    const ans = Math.floor((b * b) / 4) + 1;
    const steps = [st("No real solutions means a negative discriminant.", `b^2 - 4k < 0`), st("Solve the inequality.", `k > ${rs(Rational.of(b * b, 4))}`), st("Take the least integer greater than that.", `k = ${ans}`)];
    return {
      stem: `The equation $x^2 ${sg(b)}x + k = 0$ has no real solutions, where $k$ is an integer. What is the least possible value of $k$?`,
      variant,
      band: 6,
      spr: true,
      answer: String(ans),
      steps,
      fadedSteps: faded(steps),
      hints: ["No real solutions: the discriminant is negative. $k$ must be strictly greater than the boundary."],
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
            steps: [st("Set the expressions equal and move everything to one side.", `${polyLatex([1, b - mm, c])} - n = 0`), st("One intersection means the discriminant is zero; solve for $n$.", `n = ${n}`)],
            hints: ["Equate the two $y$-expressions. One solution means the discriminant is zero."],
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
          steps: [st("Set the two expressions for $y$ equal.", `${polyLatex([1, b2, c2])} = ${lin(m, n)}`), st("Collect on one side and factor.", `${polyLatex([1, b2 - m, c2 - n])} = 0`)],
          hints: ["Equate the right sides, then solve the quadratic."],
          traps: [{ tag: "wrong_coordinate_reported", match: String(m * hi + n), feedback: "That is the $y$-coordinate; the question asks for $x$." }].filter((t) => Number(t.match) !== hi && fits(t.match)),
          params: { variant, b2, c2, m, n }
        };
      },
      () => ({ stem: "$$\\begin{aligned} y &= x^2 - 3x \\\\ y &= x + 5 \\end{aligned}$$ The system above has two solutions $(x, y)$. What is the greater $x$-coordinate?", variant: "intersect", band: 5, spr: true, answer: "5", steps: [{ annotation: "x^2 - 4x - 5 = 0." }], hints: [], params: { variant: "intersect", b2: -3, c2: 0, m: 1, n: 5 } })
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

export const u4s6: SkillGen = {
  make(rng) {
    const variant = rng.pick(["equation", "predict"] as const);
    const a = rng.pick([1, 2, 3, -1, -2]);
    const b = rng.int(-6, 6);
    const c = rng.int(-8, 8);
    const xs = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort((u, v) => u - v);
    const ys = xs.map((x) => polyAt([a, b, c], x));
    const visual = visualTable(["x", "f(x)"], xs.map((x, i) => [String(x), String(ys[i])]));
    if (variant === "equation") {
      const eq = (aa: number, bb: number, cc: number) => polyLatex([aa, bb, cc]);
      return {
        stem: "The table shows values of the quadratic function $f$. Which equation defines $f(x)$?",
        visual,
        variant,
        band: 4,
        answer: eq(a, b, c),
        choices: {
          key: { latex: eq(a, b, c) },
          wrong: [
            { latex: eq(a, -b, c), tag: null, fb: "Test your equation against a table row." },
            { latex: eq(a, b, c + 1), tag: "desmos_regression_nonzero_residual", fb: "Check every row; a residual of zero is needed." },
            { latex: eq(-a, b, c), tag: null, fb: "Test your equation against a table row." },
            { latex: eq(a + (a > 0 ? 1 : -1), b, c), tag: null, fb: "Test your equation against a table row." },
            { latex: eq(a, b + 1, c), tag: null, fb: "Test your equation against a table row." }
          ]
        },
        steps: [st("Enter the table in Desmos, type $y_1 \\sim ax_1^2 + bx_1 + c$, and read the fitted values.")],
        hints: ["Test each equation at two table rows."],
        params: { variant, pts: xs.map((x, i) => [x, ys[i]]) }
      };
    }
    const t = rng.pick([8, 9, 10, 11, 12].filter((v) => !xs.includes(v)));
    const key = polyAt([a, b, c], t);
    return {
      stem: `The table shows values of the quadratic function $f$. What is the value of $f(${t})$?`,
      visual,
      variant,
      band: 5,
      answer: String(key),
      choices: numeric(R(key), [
        [key + (ys[3] as number) - (ys[2] as number), null, "A quadratic does not grow at a constant rate."],
        [2 * (ys[3] as number) - (ys[2] as number), null, "The differences are not constant."],
        [key + 2 * a, null, "Fit all four rows to find the equation first."],
        [key - 2 * a, null, "Fit all four rows to find the equation first."],
        [key + 7, null, "Fit all four rows to find the equation first."]
      ]),
      steps: [st("Run a quadratic regression in Desmos, then evaluate at the requested input.")],
      hints: ["The rows give the equation; do not extrapolate with a constant difference."],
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
    switch (kind) {
      case "sum":
        stem = `What is the sum of the solutions to $${polyLatex([1, -(r1 + r2), r1 * r2])} = 0$? Which approach is fastest?`;
        break;
      case "count":
        stem = `For which value of $k$ does $x^2 ${sg(2 * r1)}x + k = 0$ have exactly one real solution? Which approach is fastest?`;
        break;
      case "ugly":
        stem = `What is the positive solution to $0.37x^2 - 1.82x - 4.15 = 0$, to the nearest hundredth? Which approach is fastest?`;
        break;
      case "vertex":
        stem = `What is the minimum value of $${polyLatex([1, -2 * r1, r1 * r1 + r2])}$? Which approach is fastest?`;
        break;
      default:
        stem = `What is the positive solution to $${polyLatex([1, -(r1 + r2), r1 * r2])} = 0$ ? Which approach is fastest?`;
    }
    const f = { asksSumOrProduct: kind === "sum", asksCountOrK: kind === "count", ugly: kind === "ugly", vertex: kind === "vertex" };
    const key = bestQuad(f);
    const pool = [FACTOR, VIETA, DISC, ZEROS, SQRT].filter((s) => s !== key);
    return {
      stem,
      variant: kind,
      band: 5,
      answer: key,
      choices: { key: { label: key }, wrong: pool.map((label) => ({ label, tag: label === ZEROS && kind === "sum" ? "desmos_time_sink_m1" : null, fb: "A faster, guaranteed path exists for this question." })) },
      steps: [st(`Triage: ${key}`)],
      hints: ["What is asked, and how ugly are the numbers?"],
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
      const steps = [st("Notice $x^2 + bx$ is part of $(x + b/2)^2$.", `(x + ${m})^2 = x^2 + ${b}x + ${m * m}`), st("Substitute the given value.", `(x + ${m})^2 = ${c} + ${m * m} = ${ans}`)];
      return {
        stem: `If $x^2 + ${b}x = ${c}$, what is the value of $(x + ${m})^2$?`,
        variant,
        band: 6,
        spr: true,
        answer: String(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Do not solve for $x$: compare the expression with an expanded square."],
        traps: [{ tag: "structure_sub_expanded_slow", match: String(c), feedback: "The square also contributes $(b/2)^2$." }],
        params: { variant, b, c, m }
      };
    }
    if (variant === "intcount") {
      const b = rng.int(5, 14);
      const ans = Math.ceil((b * b) / 4) - 1;
      const steps = [st("Two distinct real solutions need a positive discriminant.", `${b}^2 - 4k > 0`), st("Count the positive integers $k$ below the bound.", `k < ${rs(Rational.of(b * b, 4))}`)];
      return {
        stem: `For how many positive integer values of $k$ does $x^2 + ${b}x + k = 0$ have two distinct real solutions?`,
        variant,
        band: 7,
        spr: true,
        answer: String(ans),
        steps,
        fadedSteps: faded(steps),
        hints: ["Two distinct real solutions: discriminant $> 0$. Is the boundary value included?"],
        traps: [{ tag: "discriminant_sign_or_4a_drop", match: String(ans + 1), feedback: "At the boundary the discriminant is zero (one solution), so it does not count." }],
        params: { variant, b }
      };
    }
    const P = rng.pick([12, 18, 20, 24, 30, 36, 40, 48, 60, 72]);
    let n = 0;
    for (let d = 1; d * d <= P; d++) if (P % d === 0) n++;
    const steps = [st("Factorable with integer coefficients means $k = p + q$ for integers with $pq$ equal to the constant.", `pq = ${P}`), st("Count the positive factor pairs.")];
    return {
      stem: `For how many positive integer values of $k$ can $x^2 + kx + ${P}$ be factored into two linear factors with integer coefficients?`,
      variant,
      band: 7,
      spr: true,
      answer: String(n),
      steps,
      fadedSteps: faded(steps),
      hints: ["List the factor pairs of the constant; each gives one $k$."],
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
