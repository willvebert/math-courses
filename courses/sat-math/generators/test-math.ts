/**
 * Math-answer versions of the three strategy skills, used on tests (mocks, final, placement, cumulative and module
 * tests). Lessons, practice and the strategy skill's own unit check keep the "which approach" questions.
 */
import { Rational, type Rng } from "@vdm/math-kernel";
import { R, choiceIntegrity, co, gcd, metaOf, numeric, par, polyLatex, rs, sample, tex, type Cand, type Draft, type SkillGen } from "./kit.ts";
import { chain, div, fracEq, pairAt, plus, sg, st, undo } from "./kit2.ts";
import { spread } from "./hard.ts";
import { eliminate } from "./u2.ts";

type Wrong = Array<[Rational | number, string | null, string]>;
const term = (c: number, v: string) => `${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}`;
const two = (a: number, b: number, x = "x", y = "y") => `${a < 0 ? "-" : ""}${term(a, x)} ${b < 0 ? "-" : "+"} ${term(b, y)}`;
const sys = (l1: string, r1: string | number, l2: string, r2: string | number) => `$$\\begin{aligned} ${l1} &= ${r1} \\\\ ${l2} &= ${r2} \\end{aligned}$$`;
/** Wrong answers in random order (so the key moves around), whole numbers only beside a whole-number key when enough exist. */
const mix = (rng: Rng, key: Rational, wrong: Wrong): Wrong => {
  const whole = wrong.filter(([v]) => !(v instanceof Rational) || v.d === 1n);
  return rng.shuffle(key.d === 1n && distinct(key, whole) ? whole : wrong);
};
/** The wrong answers that differ from the key and from each other. */
const apart = (key: Rational, wrong: Wrong): Wrong => {
  const seen = new Set([rs(key)]);
  return wrong.filter(([v]) => { const t = rs(v instanceof Rational ? v : R(v)); return !seen.has(t) && seen.add(t); });
};
const times = (n: number, inner: string) => (n === 1 ? inner : `${n}(${inner})`);
/** Numeric choices written with a trailing factor such as `c` or `\pi`, still sorted by value. */
const withUnit = (key: Rational, wrong: Wrong, unit: string): { key: Cand; wrong: Cand[] } => {
  const mk = (v: Rational, tag: string | null, fb: string): Cand => ({ latex: v.eq(1) ? unit : v.eq(-1) ? `-${unit}` : `${tex(v)}${unit}`, value: v, tag, fb });
  return { key: mk(key, null, ""), wrong: wrong.map(([v, t, fb]) => mk(v instanceof Rational ? v : R(v), t, fb)) };
};
/** The key as an exact value, read back from the marked choice. */
const keyValue = (p: import("@vdm/contracts").ProblemObject): Rational => Rational.parse((p.answer.meta as { value: string }).value);
const once = (make: () => Draft | null): Draft => sample<Draft>(make, () => { throw new Error("no draw in 100 tries"); });
const distinct = (key: Rational, wrong: Wrong): boolean => new Set([rs(key), ...wrong.map(([v]) => rs(v instanceof Rational ? v : R(v)))]).size >= 4;

/* ---------- U2.S5 · systems ---------- */

export const u2s5Math: SkillGen = {
  make(rng) {
    const kind = rng.pick(["combine", "infinite", "coefficients", "parameter", "mixture", "concurrent"] as const);
    return once(() => {
      if (kind === "combine") {
        const [a1, b1, a2, b2] = [rng.int(2, 9), rng.nonZeroInt(-7, 7), rng.int(2, 9), rng.nonZeroInt(-7, 7)];
        const [m, n] = rng.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]) as [number, number];
        const [c1, c2] = [rng.int(5, 40), rng.int(5, 40)];
        const det = a1 * b2 - a2 * b1;
        const [P, Q] = [m * a1 + n * a2, m * b1 + n * b2];
        // The solution itself is not an integer, so combining the equations is the efficient route.
        if (det === 0 || Q === 0 || Math.abs(b1) === 1 || Math.abs(b2) === 1 || (c1 * b2 - c2 * b1) % det === 0 || c1 === c2 || gcd(P, Q) !== 1 || gcd(a1, b1) !== 1 || gcd(a2, b2) !== 1) return null;
        const key = R(m * c1 + n * c2);
        const wrong: Wrong = [[c1 + c2, "wrong_target_quantity", "This adds the two equations as they are, which does not produce the expression asked for."], [n * c1 + m * c2, "+elimination_scaling_slip", "The two multipliers are on the wrong equations."], [Math.abs(m * c1 - n * c2), "+elimination_scaling_slip", "The multiples of the equations must be added, not subtracted."], [(m + n) * (c1 + c2), "+elimination_scaling_slip", "Each equation has its own multiplier; do not scale both by the total."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `${sys(two(a1, b1), c1, two(a2, b2), c2)} The solution to the given system of equations is $(x, y)$. What is the value of $${two(P, Q)}$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st(`Find multiples of the two left sides that add to the expression: the first equation times ${m} and the second times ${n}.`, `${times(m, two(a1, b1))} + ${times(n, two(a2, b2))}`),
          st("Combine the $x$ terms and the $y$ terms. This is the expression the question asks for.", `${two(m * a1, m * b1)} ${plus(n * a2, "x")} ${plus(n * b2, "y")} = ${two(P, Q)}`),
          st("Do the same to the right sides.", `${m === 1 ? c1 : `${m}(${c1})`} + ${n === 1 ? c2 : `${n}(${c2})`} = ${m * c1} + ${n * c2} = ${rs(key)}`)
        ], hints: ["Can you add multiples of the two equations to build the expression?", `The $x$ terms must add to $${term(P, "x")}$. Which multiples of $${term(a1, "x")}$ and $${term(a2, "x")}$ do that? Check that the same multiples also give the $y$ term.`], params: { kind, a1, b1, c1, a2, b2, c2, P, Q } };
      }
      if (kind === "infinite") {
        const [ln, ld] = rng.pick([[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [4, 3], [5, 3]]) as [number, number];
        const [r, s, b] = [ld * rng.int(1, 5), ld * rng.int(1, 5), ld * rng.int(2, 9)];
        const [a, p, q] = [(ln * r) / ld, (ln * s) / ld, (ln * b) / ld];
        const key = R(a + b);
        const wrong: Wrong = [[R(r * ld, ln).add(b), "system_ratio_order_flip", "The ratio for $a$ is upside down."], [a, "wrong_target_quantity", "This is $a$ alone; the question asks for $a + b$."], [b, "wrong_target_quantity", "This is $b$ alone; the question asks for $a + b$."], [a + q, "+elimination_scaling_slip", "This uses the constant from the first equation in place of $b$."], [R(a).add(R(q * ln, ld)), "system_ratio_order_flip", "The ratio for $b$ is upside down."]];
        if (!distinct(key, wrong) || r === s || a === r) return null;
        return { stem: `${sys(`ax + ${term(p, "y")}`, q, term(s, "y"), `b - ${term(r, "x")}`)} In the given system of equations, $a$ and $b$ are constants. The system has infinitely many solutions. What is the value of $a + b$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Write the second equation in the same order as the first.", `${term(r, "x")} + ${term(s, "y")} = b`),
          st("Infinitely many solutions means the first equation is a multiple of the second. Compare the $y$-coefficients to get the multiplier.", fracEq(p, s)),
          st("Multiply the other $x$-coefficient by that number.", `a = ${tex(R(ln, ld))}(${r}) = ${a}`),
          st("The constants have the same multiplier, so divide to undo it.", `${tex(R(ln, ld))}b = ${q} \\Rightarrow b = ${q} \\div ${tex(R(ln, ld))} = ${b}`),
          st("Add.", `${a} + ${b} = ${a + b}`)
        ], hints: ["Put both equations in the form $Ax + By = C$ before you compare them.", `The second equation becomes $${term(r, "x")} + ${term(s, "y")} = b$. Compare $${term(p, "y")}$ with $${term(s, "y")}$ to see what each part was multiplied by.`], params: { kind, p, q, r, s } };
      }
      if (kind === "coefficients") {
        const [h, k, a, b] = [rng.int(1, 6), rng.nonZeroInt(-5, 5), rng.nonZeroInt(-7, 7), rng.nonZeroInt(-7, 7)];
        const [c1, c2] = [a * h + b * k, b * h - a * k];
        const key = R(a + b);
        const wrong: Wrong = [[a, "wrong_target_quantity", "This is $a$ alone; the question asks for $a + b$."], [b, "wrong_target_quantity", "This is $b$ alone; the question asks for $a + b$."], [a - b, "wrong_target_quantity", "This is $a - b$; the question asks for $a + b$."], [h + k, "wrong_target_quantity", "This adds the coordinates of the solution, not the constants."]];
        if (!distinct(key, wrong) || h === Math.abs(k) || c1 === 0 || c2 === 0) return null;
        const D = h * h + k * k;
        return { stem: `${sys("ax + by", c1, "bx - ay", c2)} In the given system of equations, $a$ and $b$ are constants. The solution to the system is $(${h}, ${k})$. What is the value of $a + b$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Substitute the solution into both equations.", `${co(h, "a")} ${plus(k, "b")} = ${c1},\\quad ${co(h, "b")} ${plus(-k, "a")} = ${c2}`),
          st(`To match the $b$ terms, ${[...(h === 1 ? [] : [`multiply the first equation by ${h}`]), ...(k === 1 ? [] : [`multiply the second by $${k}$`])].join(" and ")}.`, `${co(h * h, "a")} ${plus(h * k, "b")} = ${c1 * h},\\quad ${co(h * k, "b")} - ${co(k * k, "a")} = ${c2 * k}`),
          st("Subtract the second equation from the first. The $b$ terms cancel.", `${co(h * h, "a")} + ${co(k * k, "a")} = ${c1 * h} - ${par(c2 * k)} \\Rightarrow ${D}a = ${D * a}`),
          ...div(D, D * a, "a"),
          st("Substitute back into the first equation to find $b$.", `${h === 1 ? a : `${h}(${a})`} ${plus(k, "b")} = ${c1} \\Rightarrow b = ${b}`),
          st("Add.", `a + b = ${a} + ${par(b)} = ${a + b}`)
        ], hints: ["The known solution turns this into a system in $a$ and $b$.", `Put $${h}$ in for $x$ and $${k}$ in for $y$. The first equation becomes $${co(h, "a")} ${plus(k, "b")} = ${c1}$, and the second becomes $${co(h, "b")} ${plus(-k, "a")} = ${c2}$.`], params: { kind, h, k, c1, c2 } };
      }
      if (kind === "parameter") {
        const [p, q, r, s] = [rng.int(2, 7), rng.int(2, 7), rng.int(2, 7), -rng.int(2, 7)];
        const [x0, y0] = [rng.nonZeroInt(-4, 6), rng.nonZeroInt(-4, 6)];
        const [T, U] = [p * x0 + q * y0, r * x0 + s * y0];
        const key = R(y0);
        const wrong: Wrong = [[x0, "wrong_coordinate_reported", "This is $x$; the question asks for $y$."], [-y0, "+equation_sign_slip", "A sign was lost when the equations were subtracted."], [x0 + y0, "wrong_coordinate_reported", "This is $x + y$; the question asks for $y$."], [T - U, "+elimination_scaling_slip", "Subtracting the right sides gives a multiple of the variables, not $y$ itself."]];
        if (!distinct(key, wrong) || T <= 1 || U === 0 || Math.abs(U) === 1 || x0 === y0 || x0 + y0 === 0 || p === r || gcd(p, q) !== 1 || gcd(r, s) !== 1) return null;
        const det = r * q - p * s;
        return { stem: `${sys(two(p, q), `${T}c`, two(r, s), `${U}c`)} In the given system of equations, $c$ is a positive constant. The solution to the system is $(x, y)$. What is the value of $y$ in terms of $c$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: withUnit(key, mix(rng, key, wrong), "c"), steps: [
          st(`Multiply the first equation by ${r} and the second by ${p} so the $x$ terms match.`, `${two(p * r, q * r)} = ${T * r}c,\\quad ${two(p * r, s * p)} = ${U * p}c`),
          st("Subtract the second equation from the first. The $x$ terms cancel.", `${q * r}y - (${s * p}y) = ${T * r}c - ${U * p < 0 ? `(${U * p}c)` : `${U * p}c`}`),
          st("Combine like terms.", `${det}y = ${T * r - U * p}c`),
          st(`Divide both sides by ${det}.`, `y = ${co(y0, "c")}`)
        ], hints: ["Treat $c$ like a number and eliminate $x$.", `To match the $x$ terms, multiply the first equation by ${r} and the second by ${p}. Both $x$ terms become $${p * r}x$. Then subtract.`], params: { kind, p, q, r, s, T, U } };
      }
      if (kind === "mixture") {
        const lo = rng.pick([10, 15, 20, 25, 30]);
        const hi = lo + rng.pick([20, 25, 30, 40, 50]);
        const [u, v] = [rng.int(1, 5), rng.int(1, 5)];
        const total = (u + v) * rng.pick([4, 5, 6, 8, 10]);
        const pct = (lo * u + hi * v) / (u + v);
        if (u <= v || !Number.isInteger(pct)) return null;
        const x = (total * u) / (u + v);
        const y = total - x;
        const key = R(x - y);
        const [who, what] = rng.pick([["A chemist", "saline"], ["A technician", "acid"], ["A lab assistant", "alcohol"], ["A gardener", "fertilizer"]]) as [string, string];
        const wrong: Wrong = [[x, "wrong_target_quantity", `This is the amount of the ${lo}% solution, not the difference.`], [y, "wrong_target_quantity", `This is the amount of the ${hi}% solution, not the difference.`], [hi - lo, "+wrong_target_quantity", "This subtracts the two percents, not the two amounts."], [R(total, 2), "+one_condition_only", "The amounts would be equal only if the mixture were halfway between the two percents."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `${who} mixes a solution that is $${lo}\\%$ ${what} by volume with a solution that is $${hi}\\%$ ${what} by volume. The result is $${total}$ liters of a solution that is $${pct}\\%$ ${what} by volume. How many more liters of the $${lo}\\%$ solution than of the $${hi}\\%$ solution were used?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st(`Let $x$ be the liters of the ${lo}% solution and $y$ the liters of the ${hi}% solution.`, `x + y = ${total},\\quad ${lo}x + ${hi}y = ${pct}(${total}) = ${pct * total}`),
          st(`Multiply the first equation by ${lo} so the $x$ terms match.`, `${lo}x + ${lo}y = ${lo * total}`),
          st("Subtract it from the second equation.", `${hi - lo}y = ${pct * total} - ${lo * total} = ${(pct - lo) * total}`),
          ...div(hi - lo, (pct - lo) * total, "y"),
          st("Find the other amount.", `x = ${total} - ${y} = ${x}`),
          st("Subtract the amounts.", `${x} - ${y} = ${x - y}`)
        ], hints: ["Write one equation for the total volume and one for the amount dissolved.", `Let $x$ and $y$ be the liters of each solution. The volumes give $x + y = ${total}$. The ${what} gives $${lo}x + ${hi}y = ${pct}(${total})$.`], params: { kind, lo, hi, total, mix: pct } };
      }
      const [h, k] = [rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6)];
      const [a1, b1, a2, b2, s, c] = [rng.int(1, 4), rng.nonZeroInt(-4, 4), rng.int(1, 4), rng.nonZeroInt(-4, 4), rng.nonZeroInt(-5, 5), rng.nonZeroInt(-7, 7)];
      const t = c * h + s * k;
      const key = R(c);
      const wrong: Wrong = [[R(t + s * k, h), "equation_sign_slip", "A sign was lost when the $y$ term moved to the other side."], [h, "wrong_target_quantity", "This is the $x$-coordinate where the lines meet, not $c$."], [k, "wrong_target_quantity", "This is the $y$-coordinate where the lines meet, not $c$."], [-c, "+equation_sign_slip", "Check the sign after you divide by the $x$-coordinate."], [R(t - s * h, k), "wrong_coordinate_reported", "The coordinates were substituted in the wrong order."]];
      if (a1 * b2 - a2 * b1 === 0 || Math.abs(h) === 1 || t === 0 || h === k || !distinct(key, wrong) || (a1 === 1 && a2 === 1) || gcd(a1, b1) !== 1 || gcd(a2, b2) !== 1) return null;
      const [d1, d2] = [a1 * h + b1 * k, a2 * h + b2 * k];
      const E = eliminate(a1, b1, d1, a2, b2, d2, "y");
      return { stem: `$$\\begin{aligned} ${two(a1, b1)} &= ${d1} \\\\ ${two(a2, b2)} &= ${d2} \\\\ cx ${s < 0 ? "-" : "+"} ${term(s, "y")} &= ${t} \\end{aligned}$$ In the $xy$-plane, the graphs of the three given equations, where $c$ is a constant, intersect at exactly one point. What is the value of $c$?`, variant: "math-concurrent", band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          ...E.steps,
          st("Use the first equation to find $x$.", `${pairAt(a1, "x", b1, k)} = ${d1} \\Rightarrow x = ${h}`),
          st(`All three lines meet at $(${h}, ${k})$. Substitute that point into the third equation.`, `c(${h}) ${s < 0 ? "-" : "+"} ${Math.abs(s) === 1 ? par(k) : `${Math.abs(s)}(${k})`} = ${t} \\Rightarrow ${h}c ${sg(s * k)} = ${t}`),
          st(`${undo(s * k)}.`, `${h}c = ${t - s * k}`),
          ...div(h, t - s * k, "c")
        ], hints: ["The first two equations are enough to find the common point.", `Cancel $x$ in the first two equations: ${E.hint} Then put the point into $cx ${s < 0 ? "-" : "+"} ${term(s, "y")} = ${t}$.`], params: { kind: "concurrent", a1, b1, d1, a2, b2, d2, s, t } };
    });
  },
  verify(p) {
    const q = metaOf(p).params;
    if (!choiceIntegrity(p)) return false;
    const v = keyValue(p);
    const cramer = (a: number, b: number, c: number, d: number, e: number, f: number) => [R(c * e - b * f, a * e - b * d), R(a * f - c * d, a * e - b * d)] as const;
    switch (q.kind) {
      case "combine": { const [x, y] = cramer(q.a1, q.b1, q.c1, q.a2, q.b2, q.c2); return x.mul(q.P).add(y.mul(q.Q)).eq(v); }
      case "infinite": return R(q.p * q.r, q.s).add(R(q.q * q.s, q.p)).eq(v);
      case "coefficients": { const [a, b] = cramer(q.h, q.k, q.c1, -q.k, q.h, q.c2); return a.add(b).eq(v); }
      case "parameter": return cramer(q.p, q.q, q.T, q.r, q.s, q.U)[1].eq(v);
      case "mixture": { const [x, y] = cramer(1, 1, q.total, q.lo, q.hi, q.mix * q.total); return x.sub(y).eq(v); }
      default: { const [x, y] = cramer(q.a1, q.b1, q.d1, q.a2, q.b2, q.d2); return v.mul(x).add(y.mul(q.s)).eq(q.t); }
    }
  }
};

/* ---------- U4.S7 · quadratics ---------- */

const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));

export const u4s7Math: SkillGen = {
  make(rng) {
    const kind = rng.pick(["sum", "onesolution", "exactform", "throughpoint", "minimum"] as const);
    return once(() => {
      if (kind === "sum") {
        const [p, q, r, m, n] = [rng.int(2, 5), rng.int(1, 9), rng.nonZeroInt(-8, 8), rng.nonZeroInt(-9, 9), rng.int(1, 12)];
        const B = p * r - q - m;
        const C = -(q * r) - n;
        if (B === 0 || B * B - 4 * p * C <= 0 || gcd(p, q) !== 1) return null;
        const key = R(-B, p);
        const wrong: Wrong = [[R(B, p), "vieta_missing_negative", "The sum of the solutions is $-\\frac{b}{a}$; the negative sign was dropped."], [R(q - p * r, p), "+not_set_to_zero_first", "The $x$ term on the right side was not moved to the left before reading the coefficients."], [-B, "vieta_forgot_divide_a", "Divide by the leading coefficient."], [R(C, p), "wrong_target_quantity", "This is the product of the solutions, not the sum."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `$$(${term(p, "x")} - ${q})(x ${sg(r)}) = ${m < 0 ? "-" : ""}${term(m, "x")} + ${n}$$ What is the sum of the solutions to the given equation?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Expand the left side.", `${polyLatex([p, p * r - q, -q * r])} = ${co(m)} + ${n}`),
          st("Move every term to one side.", `${polyLatex([p, B, C])} = 0`),
          st(`The sum of the solutions is $-\\frac{b}{a}$. Here $a = ${p}$ and $b = ${B}$.`, chain(`-\\frac{${B}}{${p}}`, tex(key)))
        ], hints: ["Write the equation in the form $ax^2 + bx + c = 0$ first.", `The left side expands to $${polyLatex([p, p * r - q, -q * r])}$. Move $${co(m)}$ and ${n} to that side, and then use $-\\frac{b}{a}$.`], params: { kind, p, q, r, m, n } };
      }
      if (kind === "onesolution") {
        const [a, m] = [rng.int(2, 9), rng.nonZeroInt(-12, 12)];
        if ((a * m * m) % 4 !== 0 || Math.abs(m) < 3) return null;
        const key = R(-(a * m * m) / 4);
        const wrong: Wrong = [[key.neg(), "discriminant_sign_or_4a_drop", "The sign of $k$ was lost when it moved to the left side."], [R(-m * m, 4), "discriminant_sign_or_4a_drop", "The leading coefficient was left out of the discriminant."], [-a * m * m, "discriminant_sign_or_4a_drop", "The 4 in $b^2 - 4ac$ was left out."], [R(-a * m * m, 2), "+discriminant_sign_or_4a_drop", "This uses $2ac$ in place of $4ac$. The discriminant is $b^2 - 4ac$."]];
        if (!distinct(key, wrong)) return null;
        const b = -a * m;
        return { stem: `$$${a}x(x ${sg(-m)}) = k$$ In the given equation, $k$ is a constant. The equation has exactly one real solution. What is the value of $k$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Expand and move $k$ to the left side.", `${polyLatex([a, b, 0])} - k = 0`),
          st("Exactly one real solution means the discriminant is 0. Here $c = -k$.", `${par(b)}^2 - 4(${a})(-k) = 0`),
          st("Multiply.", `${b * b} + ${4 * a}k = 0`),
          st(`${undo(b * b)}.`, `${4 * a}k = ${-b * b}`),
          ...div(4 * a, -b * b, "k")
        ], hints: ["Set the equation equal to 0 before you use the discriminant.", `The equation becomes $${polyLatex([a, b, 0])} - k = 0$, so $a = ${a}$, $b = ${b}$ and $c = -k$. Exactly one real solution means $b^2 - 4ac = 0$.`], params: { kind, a, m } };
      }
      if (kind === "exactform") {
        const [h, c] = [rng.int(2, 9), rng.nonZeroInt(-20, 30)];
        const k = h * h - c;
        if (k < 2 || isSquare(k)) return null;
        const key = R(h + k);
        const wrong: Wrong = [[h + 4 * k, "discriminant_sign_or_4a_drop", "This uses the whole discriminant as $k$; the 4 must be divided out with the 2 in the denominator."], [k, "wrong_target_quantity", "This is $k$ alone; the question asks for $h + k$."], [h + h * h + c, "+complete_square_unbalanced", "The constant was added instead of subtracted when completing the square."], [2 * h + k, "+complete_square_unbalanced", "$h$ is half the $x$-coefficient, not the whole coefficient."], [k - h, "vertex_h_sign_flip", "The sign of $h$ is reversed."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `$$x^2 ${sg(c)} = ${2 * h}x$$ The solutions to the given equation can be written in the form $h \\pm \\sqrt{k}$, where $h$ and $k$ are integers. What is the value of $h + k$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Collect the $x$ terms on one side.", `x^2 - ${2 * h}x = ${-c}`),
          st(`Half of ${2 * h} is ${h}. Add $${h}^2 = ${h * h}$ to both sides.`, `x^2 - ${2 * h}x + ${h * h} = ${-c} + ${h * h}`),
          st("Write the left side as a square.", `(x - ${h})^2 = ${k}`),
          st("Take square roots.", `x - ${h} = \\pm \\sqrt{${k}} \\Rightarrow x = ${h} \\pm \\sqrt{${k}}`),
          st("Add $h$ and $k$.", `${h} + ${k} = ${h + k}`)
        ], hints: ["Complete the square, or use the quadratic formula and simplify.", `To complete the square, start with $x^2 - ${2 * h}x = ${-c}$. Half of ${2 * h}, squared, goes on both sides.`], params: { kind, h2: 2 * h, c } };
      }
      if (kind === "throughpoint") {
        const [r1, r2, pt, t] = [rng.int(-8, 2), rng.int(1, 9), rng.int(-6, 8), rng.int(-6, 9)];
        const a = rng.pick([-3, -2, 2, 3, 4]);
        const f = (x: number) => a * (x - r1) * (x - r2);
        if (r1 >= r2 || r1 === 0 || r1 === -r2 || f(pt) === 0 || f(t) === 0 || pt === t || f(pt) === f(t) || Math.abs(f(t)) > 200) return null;
        const key = R(f(t));
        const wrong: Wrong = [[f(t) / a, "+leading_coefficient_missed", "This leaves out the leading coefficient; use the given point to find it."], [-f(t), "leading_coefficient_missed", "The sign of the leading coefficient is reversed."], [a * (t + r1) * (t + r2), "factor_root_sign_flip", "An $x$-intercept at $r$ gives the factor $(x - r)$, not $(x + r)$."], [f(pt) + (t - pt), "+model_type_mixup", "A quadratic function does not change by a constant amount."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `The function $f$ is a quadratic function. In the $xy$-plane, the graph of $y = f(x)$ has $x$-intercepts at $(${r1}, 0)$ and $(${r2}, 0)$ and passes through the point $(${pt}, ${f(pt)})$. What is the value of $f(${t})$?`, variant: `math-${kind}`, band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Use the $x$-intercepts to write the factored form.", `f(x) = a(x ${sg(-r1)})(x ${sg(-r2)})`),
          st("Substitute the given point.", `${f(pt)} = a(${pt} ${sg(-r1)})(${pt} ${sg(-r2)}) = a(${pt - r1})(${pt - r2})`),
          st("Multiply the numbers on the right side.", `${f(pt)} = ${co((pt - r1) * (pt - r2), "a")}`),
          ...div((pt - r1) * (pt - r2), f(pt), "a"),
          st(`Evaluate at $x = ${t}$.`, `f(${t}) = ${a}(${t} ${sg(-r1)})(${t} ${sg(-r2)}) = ${a}(${t - r1})(${t - r2}) = ${f(t)}`)
        ], hints: ["The $x$-intercepts give two factors. What is still unknown?", `Write $f(x) = a(x ${sg(-r1)})(x ${sg(-r2)})$. Put in $x = ${pt}$ and $f(x) = ${f(pt)}$ to find $a$.`], params: { kind, r1, r2, pt, y: f(pt), t } };
      }
      const [a, h, m] = [rng.int(2, 6), rng.nonZeroInt(-6, 6), rng.nonZeroInt(-15, 20)];
      const key = R(m + a * h * h);
      const wrong: Wrong = [[m + h * h, "vieta_forgot_divide_a", "The leading coefficient was left out when completing the square."], [m - a * h * h, "+complete_square_unbalanced", "The squared part must be added back to the minimum, not subtracted from it."], [m, "wrong_target_quantity", "This is the minimum value, not the constant $c$."], [m + 2 * a * h * h, "+substitution_slip", "Substitute the $x$-value into every term, including the squared term."], [m + 4 * a * h * h, "vieta_forgot_divide_a", "The minimum is at $x = -\\frac{b}{2a}$, not $x = -\\frac{b}{a}$."]];
      if (Math.abs(h) === 1 || !distinct(key, wrong)) return null;
      return { stem: `$$f(x) = ${a}x^2 ${sg(-2 * a * h)}x + c$$ In the given function, $c$ is a constant. The minimum value of $f$ is $${m}$. What is the value of $c$?`, variant: "math-minimum", band: 5, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("The minimum is at $x = -\\frac{b}{2a}$.", `x = -\\frac{${-2 * a * h}}{2(${a})} = ${h}`),
          st("Set the value of the function there equal to the minimum.", `${a}(${h})^2 ${sg(-2 * a * h)}(${h}) + c = ${m}`),
          st("Multiply and combine.", `${a * h * h} - ${2 * a * h * h} + c = ${m} \\Rightarrow ${-a * h * h} + c = ${m}`),
          st(`${undo(-a * h * h)}.`, `c = ${m} + ${a * h * h} = ${rs(key)}`)
        ], hints: ["At which $x$-value does the minimum happen?", `The minimum is at $x = -\\frac{b}{2a} = -\\frac{${-2 * a * h}}{2(${a})}$. The value of $f$ there is $${m}$.`], params: { kind: "minimum", a, b: -2 * a * h, m } };
    });
  },
  verify(p) {
    const q = metaOf(p).params;
    if (!choiceIntegrity(p)) return false;
    const v = keyValue(p);
    const n = Number(v.n) / Number(v.d);
    switch (q.kind) {
      case "sum": {
        // Find both solutions numerically and test them in the original equation.
        const g = (x: number) => (q.p * x - q.q) * (x + q.r) - (q.m * x + q.n);
        const [A, C] = [q.p, g(0)];
        const B = g(1) - A - C;
        const d = Math.sqrt(B * B - 4 * A * C);
        const [x1, x2] = [(-B + d) / (2 * A), (-B - d) / (2 * A)];
        return Math.abs(g(x1)) < 1e-6 && Math.abs(g(x2)) < 1e-6 && Math.abs(x1 + x2 - n) < 1e-9;
      }
      case "onesolution": return Math.abs(q.a * (q.m / 2) * (q.m / 2 - q.m) - n) < 1e-9; // k is the vertex value
      case "exactform": { const d = q.h2 * q.h2 - 4 * q.c; return R(q.h2, 2).add(R(d, 4)).eq(v) && !isSquare(d / 4); }
      case "throughpoint": return R(q.y * (q.t - q.r1) * (q.t - q.r2), (q.pt - q.r1) * (q.pt - q.r2)).eq(v);
      default: return v.sub(R(q.b * q.b, 4 * q.a)).eq(q.m);
    }
  }
};

/* ---------- U9.S4 · multi-step geometry ---------- */

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const;

export const u9s4Math: SkillGen = {
  make(rng) {
    const kind = rng.pick(["circle", "solid", "triangle", "similar", "tangent"] as const);
    return once(() => {
      if (kind === "circle") {
        const [a, h, k, r] = [rng.int(2, 5), rng.nonZeroInt(-7, 7), rng.nonZeroInt(-7, 7), rng.int(3, 11)];
        const F = a * (r * r - h * h - k * k);
        if (F === 0) return null;
        const [D, E] = [-2 * a * h, -2 * a * k];
        const key = R(r * r);
        const wrong: Wrong = [[2 * r, "wrong_target_quantity", "This is the circumference, not the area."], [a * r * r, "+partial_term_operation", "Divide every term by the leading coefficient before completing the squares."], [4 * r * r, "diameter_used_as_radius", "This uses the diameter in place of the radius."], [2 * r * r, "+circle_formula_mixup", "This mixes the circumference and area formulas; the area is $\\pi r^2$."]];
        if (F > 0) wrong.push([F / a, "+complete_square_unbalanced", "The numbers added to complete the squares must be added to the right side too."]);
        if (!distinct(key, wrong)) return null;
        return { stem: `$$${a}x^2 + ${a}y^2 ${sg(D)}x ${sg(E)}y = ${F}$$ In the $xy$-plane, the graph of the given equation is a circle. What is the area of the circle?`, variant: `math-${kind}`, band: 6, answer: rs(key), choices: withUnit(key, mix(rng, key, wrong), "\\pi"), steps: [
          st(`Divide every term by ${a}.`, `x^2 + y^2 ${sg(D / a)}x ${sg(E / a)}y = ${F / a}`),
          st("Halve each coefficient and square it. These numbers complete the squares.", `(${-h})^2 = ${h * h},\\quad (${-k})^2 = ${k * k}`),
          st("Add both numbers to each side.", `(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${F / a} + ${h * h} + ${k * k} = ${r * r}`),
          st("The right side is $r^2$, and the area is $\\pi r^2$.", `A = ${r * r}\\pi`)
        ], hints: ["Complete the square in $x$ and in $y$ to find the radius.", `Divide every term by ${a} first: $x^2 + y^2 ${sg(D / a)}x ${sg(E / a)}y = ${F / a}$. Then take half of $${D / a}$ and half of $${E / a}$.`], params: { kind, a, D, E, F } };
      }
      if (kind === "solid") {
        const r = rng.pick([3, 6, 9, 12]);
        const H = r + rng.int(3, 24);
        const V = r * r * (H - r) + (2 * r * r * r) / 3;
        const thing = rng.pick(["A storage tank", "A grain silo"]);
        const wrong: Wrong = [[r * r * H + (2 * r ** 3) / 3, "+figure_pieces_miscounted", "The total height includes the hemisphere, so the cylinder is shorter than the whole solid."], [r * r * (H - r) + (4 * r ** 3) / 3, "+figure_pieces_miscounted", "Only half of a sphere sits on top."], [r * r * (H - r), "wrong_target_quantity", "This is the cylinder alone; add the hemisphere."], [(2 * r ** 3) / 3, "wrong_target_quantity", "This is the hemisphere alone; add the cylinder."], [4 * r * r * (H - r) + (16 * r ** 3) / 3, "diameter_used_as_radius", "Use half the diameter as the radius."]];
        if (!distinct(R(V), wrong)) return null;
        return { stem: `${thing} is made of a right circular cylinder with a hemisphere on top. The cylinder and the hemisphere have the same diameter, $${2 * r}$ feet, and the total height is $${H}$ feet. What is the volume, in cubic feet, of the ${thing.replace(/^A (.*)$/, "$1")}?`, variant: `math-${kind}`, band: 6, answer: rs(R(V)), choices: withUnit(R(V), mix(rng, R(V), wrong), "\\pi"), steps: [
          st("The hemisphere's height is its radius.", `r = \\frac{${2 * r}}{2} = ${r}`),
          st("Subtract it from the total height to get the cylinder's height.", `${H} - ${r} = ${H - r}`),
          st("Find the cylinder's volume.", `\\pi(${r})^2(${H - r}) = ${r * r}(${H - r})\\pi = ${r * r * (H - r)}\\pi`),
          st("The hemisphere's volume is half of a sphere's.", `\\frac{1}{2}\\cdot\\frac{4}{3}\\pi(${r})^3 = \\frac{2}{3}(${r ** 3})\\pi = ${(2 * r ** 3) / 3}\\pi`),
          st("Add.", `${r * r * (H - r)}\\pi + ${(2 * r ** 3) / 3}\\pi = ${V}\\pi`)
        ], hints: ["Split the solid into a cylinder and half of a sphere, then add the volumes.", `The diameter is ${2 * r} feet, so the radius and the hemisphere's height are both half of ${2 * r}. Subtract that from ${H} to get the cylinder's height.`], params: { kind, d: 2 * r, H } };
      }
      if (kind === "triangle") {
        const [a, b, c] = rng.pick(TRIPLES);
        const flip = rng.next() < 0.5;
        const [o, d] = flip ? [b, a] : [a, b];
        const s = rng.int(2, 12);
        const key = R((s * s * a * b) / 2);
        const wrong: Wrong = [[R(s * a * b, 2), "scale_area_forgot_square", "Lengths scale by the factor, but area scales by its square."], [R(a * b, 2), "scale_area_forgot_square", "This is the area of the smallest triangle with this tangent, not of the triangle with the given perimeter."], [s * s * a * b, "+area_formula_slip", "The area of a triangle is half the product of the legs."], [R(s * s * a * c, 2), "area_formula_slip", "The hypotenuse is not a height here; use the two legs."], [R(s * s * b * c, 2), "area_formula_slip", "The hypotenuse is not a height here; use the two legs."]];
        if (!distinct(key, wrong)) return null;
        return { stem: `In triangle $ABC$, angle $C$ is a right angle and $\\tan A = \\frac{${o}}{${d}}$. The perimeter of triangle $ABC$ is $${s * (a + b + c)}$ units. What is the area, in square units, of triangle $ABC$?`, variant: `math-${kind}`, band: 6, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("The tangent gives the ratio of the legs.", `${o}s,\\ ${d}s`),
          st("Use the Pythagorean theorem for the hypotenuse.", `\\sqrt{${o}^2 + ${d}^2}\\,s = \\sqrt{${c * c}}\\,s = ${c}s`),
          st("Use the perimeter to find $s$.", `${o}s + ${d}s + ${c}s = ${s * (a + b + c)} \\Rightarrow ${a + b + c}s = ${s * (a + b + c)} \\Rightarrow s = ${s}`),
          st("Find the two legs.", `${o}(${s}) = ${o * s},\\quad ${d}(${s}) = ${d * s}`),
          st("Use the legs to find the area.", `\\frac{1}{2}(${o * s})(${d * s}) = ${rs(key)}`)
        ], hints: ["Use the tangent for the ratio of the legs and the perimeter for the actual lengths.", `Call the legs $${o}s$ and $${d}s$. Find the hypotenuse in terms of $s$, and set the sum of the three sides equal to ${s * (a + b + c)}.`], params: { kind, o, d, P: s * (a + b + c) } };
      }
      if (kind === "similar") {
        const [m, n] = rng.pick([[2, 3], [2, 5], [3, 4], [3, 5], [1, 2], [1, 3], [4, 5]]) as [number, number];
        const [t, u] = [rng.int(2, 9), m * rng.int(1, 5)];
        const V = m ** 3 * u;
        const key = R(n ** 3 * u);
        const solid = rng.pick(["cylinders", "cones", "square pyramids"]);
        const wrong: Wrong = [[R(V * n * n, m * m), "scale_vol_forgot_cube", "This scales the volume by the ratio of the surface areas; volume scales by the cube of the length ratio."], [R(V * n, m), "scale_vol_forgot_cube", "This scales the volume by the ratio of the lengths; cube that ratio."], [R(V * n ** 4, m ** 4), "scale_area_forgot_square", "This squares the area ratio; take its square root first, then cube."], [V + t * (n * n - m * m), "+scale_vol_forgot_cube", "Similar solids are related by multiplying, not by adding the same amount."],
          [key.add(R(V)), "wrong_target_quantity", "This is the two volumes added together. The question asks for the larger solid only."],
          m === 1 ? [R(V * n ** 5), "scale_vol_forgot_cube", "This multiplies by the area ratio and by the volume ratio. Use only the volume ratio."] : [R(V * n * n), "scale_vol_forgot_cube", `This multiplies by ${n}² and never divides. Volume scales by the cube of the length ratio.`]];
        if (!distinct(key, wrong) || V < 8 || n ** 3 * u > 3000) return null;
        return { stem: `Two right ${solid} are similar. The surface area of the smaller solid is $${t * m * m}$ square centimeters, and the surface area of the larger solid is $${t * n * n}$ square centimeters. The volume of the smaller solid is $${V}$ cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?`, variant: `math-${kind}`, band: 6, answer: rs(key), choices: numeric(key, spread(rng, key, apart(key, wrong))), steps: [
          st("Find the ratio of the surface areas.", fracEq(t * n * n, t * m * m)),
          st("Areas scale by the square of the length ratio, so take the square root.", `\\sqrt{${tex(R(n * n, m * m))}} = ${tex(R(n, m))}`),
          st("Volumes scale by the cube of the length ratio.", m === 1 ? `${n}^3 = ${n ** 3}` : `\\left(${tex(R(n, m))}\\right)^3 = ${tex(R(n ** 3, m ** 3))}`),
          st("Multiply the smaller volume by that number.", `${V}\\left(${tex(R(n ** 3, m ** 3))}\\right) = ${rs(key)}`)
        ], hints: ["Go from areas to lengths, and then from lengths to volumes.", `The surface areas are in the ratio $\\frac{${t * n * n}}{${t * m * m}}$. Simplify it, and take its square root to get the ratio of matching lengths.`], params: { kind, S1: t * m * m, S2: t * n * n, V } };
      }
      const [h, k, u, v] = [rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6), rng.nonZeroInt(-6, 6)];
      const [x0, y0] = [h + u, k + v];
      if (Math.abs(u) === Math.abs(v) || x0 === 0 || y0 === 0 || (x0 * u) % v !== 0) return null;
      const key = R(y0 + (x0 * u) / v);
      const wrong: Wrong = [[R(y0 * v - x0 * u, v), "perp_missing_neg_recip", "The slope of the tangent line is the negative reciprocal; the negative sign was dropped."], [R(y0 * u - x0 * v, u), "perp_missing_neg_recip", "This uses the slope of the radius; the tangent line is perpendicular to it."], [R(y0 * u + x0 * v, u), "perp_missing_neg_recip", "Flip the fraction as well as changing the sign."], [y0, "wrong_target_quantity", "This is the $y$-coordinate of the point of tangency."]];
      if (!distinct(key, wrong)) return null;
      return { stem: `In the $xy$-plane, the equation $(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${u * u + v * v}$ represents a circle. Line $\\ell$ is tangent to the circle at the point $(${x0}, ${y0})$. What is the $y$-coordinate of the $y$-intercept of line $\\ell$?`, variant: "math-tangent", band: 6, answer: rs(key), choices: numeric(key, mix(rng, key, wrong)), steps: [
          st("Find the slope of the radius from the center to the point of tangency.", `\\frac{${y0} ${sg(-k)}}{${x0} ${sg(-h)}} = ${fracEq(v, u)}`),
          st("A tangent line is perpendicular to that radius, so use the negative reciprocal.", `m = ${tex(R(-u, v))}`),
          st("Write the line through the point of tangency.", `y ${sg(-y0)} = ${tex(R(-u, v))}(x ${sg(-x0)})`),
          st("At the $y$-intercept, $x = 0$.", `y ${sg(-y0)} = ${tex(R(-u, v))}(${-x0}) = ${rs(R(x0 * u, v))}`),
          st(`${undo(-y0)}.`, `y = ${rs(R(x0 * u, v))} ${sg(y0)} = ${rs(key)}`)
        ], hints: ["Find the slope of the tangent line, then follow the line to $x = 0$.", `The center is $(${h}, ${k})$. Find the slope from there to $(${x0}, ${y0})$. The tangent line is perpendicular to that radius.`], params: { kind: "tangent", h, k, r2: u * u + v * v, x0, y0 } };
    });
  },
  verify(p) {
    const q = metaOf(p).params;
    if (!choiceIntegrity(p)) return false;
    const v = keyValue(p);
    const n = Number(v.n) / Number(v.d);
    const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
    switch (q.kind) {
      // Half the distance between the highest and lowest points of the circle is the radius.
      case "circle": { const [D, E, F] = [q.D / q.a, q.E / q.a, q.F / q.a]; const c = -F + D * (-D / 2) + (D / 2) ** 2; const gap = Math.sqrt(E * E - 4 * c); return near((gap / 2) ** 2, n); }
      case "solid": { let vol = 0; const r = q.d / 2; const N = 20000; const dz = r / N; for (let i = 0; i < N; i++) vol += (r * r - ((i + 0.5) * dz) ** 2) * dz; return near(vol + r * r * (q.H - r), n); }
      case "triangle": { const A = Math.atan2(q.o, q.d); const hyp = q.P / (1 + Math.sin(A) + Math.cos(A)); return near((hyp * hyp * Math.sin(2 * A)) / 4, n); }
      case "similar": return near(q.V * (q.S2 / q.S1) ** 1.5, n);
      // The line through (0, key) and the point must be exactly one radius away from the center.
      default: { const m = (q.y0 - n) / q.x0; return near((m * q.h - q.k + n) ** 2 / (m * m + 1), q.r2) && near((q.x0 - q.h) ** 2 + (q.y0 - q.k) ** 2, q.r2); }
    }
  }
};
