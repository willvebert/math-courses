/**
 * Question types that cannot be answered without their figure: a graph, a dot plot, box plots or a scatterplot.
 * They join a skill's other types on a share of its seeds (`GRAPH_SHARE`) and never appear on the phone drill.
 * `verify` reads the answer back from the figure's own data, not from the numbers used to build the question.
 */
import { Rational } from "@vdm/math-kernel";
import type { ProblemObject, VisualSpec } from "@vdm/contracts";
import { R, choiceIntegrity, co, faded, fits, numeric, par, rs, sample, tex, valueAt, type Cand, type Draft, type SkillGen } from "./kit.ts";
import { chain, div, fracEq, sg, st, subAt, undo, ws } from "./kit2.ts";
import { mcq, spreadWithTrap, type Wrong } from "./hard.ts";

/** Prefix of `variant` on every question from this file. */
export const GRAPH_PREFIX = "graph-";
/** Share of a skill's questions that use its graph type. */
export const GRAPH_SHARE = 0.3;

type Pt = readonly [number, number];
const custom = (type: string, data: Record<string, unknown>): VisualSpec => ({ type, data }) as VisualSpec;
const dataOf = (p: ProblemObject): Record<string, any> => (p.visual as unknown as { data: Record<string, any> }).data;
/** A number as it is printed in a figure, with a real minus sign. */
export const shown = (n: number | string): string => String(n).replace(/-/g, "−");
const pt = (p: Pt): string => `(${p[0]}, ${p[1]})`;
const say = (p: Pt): string => `(${shown(p[0])}, ${shown(p[1])})`;
const must = <T>(make: () => T | null): T => sample<T>(make, () => { throw new Error("No graph question in 100 tries"); });
const keyLatex = (p: ProblemObject): string => p.choices?.find((c) => c.isCorrect)?.latex ?? "";

/* ---------- U1.S2 · slope from a graph with two different scales ---------- */
const slopeGraph: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const box = rng.pick([2, 5, 10]);
      const up = rng.pick([-3, -2, -1, 1, 2, 3]);
      const run = rng.int(2, 3);
      const b = box * rng.int(-2, 3);
      const rise = up * box;
      if (Math.abs(b + rise) > 5 * box || (rise % run === 0 && rng.next() < 0.6)) return null;
      const m = R(rise, run);
      const boxes = R(up, run);
      const name = rng.pick(["k", "\\ell", "m", "n", "p", "q", "r", "t"]);
      const spoken = name === "\\ell" ? "ℓ" : name;
      const pts: Pt[] = [[0, b], [run, b + rise]];
      const stem = rng.pick([`The graph of line $${name}$ is shown in the $xy$-plane. What is the slope of line $${name}$?`, `Line $${name}$ is graphed in the $xy$-plane shown. What is the slope of line $${name}$?`]);
      return {
        stem,
        visual: custom("sat-graph", { window: [-6, 6, -6 * box, 6 * box], grid: [1, box], numbers: [2, 2 * box], curves: [{ kind: "line", m: rise / run, b }], points: pts, alt: `Line ${spoken} in the xy-plane. It passes through the marked points ${pts.map(say).join(" and ")}. Each box is 1 unit wide and ${box} units tall.` }),
        variant: "graph-slope",
        band: 3,
        spr: true,
        answer: rs(m),
        steps: [
          st("Read each point from the numbers on the axes, not by counting boxes.", `${pt(pts[0]!)},\\ ${pt(pts[1]!)}`),
          st("Divide the change in $y$ by the change in $x$.", `m = \\frac{${b + rise} - ${par(b)}}{${run} - 0} = ${fracEq(rise, run)}`)
        ],
        hints: ["Look at the numbers on both axes. Is one box worth the same amount on each?", `One marked point is $${pt(pts[0]!)}$. Read the other one from the numbers on the axes, and then divide the change in $y$ by the change in $x$.`],
        traps: [
          { tag: "axis_scale_counting_trap", match: rs(boxes), feedback: `This counts boxes. Each box is 1 unit wide but ${box} units tall.` },
          ...(b !== 0 ? [{ tag: "slope_vs_intercept_swap", match: String(b), feedback: "That is the $y$-intercept, not the slope." }] : [])
        ].filter((t) => fits(t.match) && t.match !== rs(m)),
        params: { variant: "graph-slope" }
      };
    }),
  verify(p) {
    const [[x1, y1], [x2, y2]] = dataOf(p).points;
    const line = dataOf(p).curves[0];
    const onLine = Math.abs(line.m * x1 + line.b - y1) < 1e-9 && Math.abs(line.m * x2 + line.b - y2) < 1e-9;
    return onLine && Rational.parse(p.answer.canonical).eq(R(y2 - y1, x2 - x1));
  }
};

/* ---------- U2.S4 · solution of a system from its shaded region ---------- */
interface Half { m: number; b: number; side: "above" | "below"; dashed: boolean }
const holds = (h: Half, [x, y]: Pt): boolean => {
  const d = y - (h.m * x + h.b);
  return h.side === "above" ? (h.dashed ? d > 0 : d >= 0) : h.dashed ? d < 0 : d <= 0;
};
const regionGraph: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const [m1, b1] = [rng.pick([1, 2]), rng.int(-5, -1)];
      const [m2, b2] = [rng.pick([-1, -2]), rng.int(1, 6)];
      const corner = (b2 - b1) / (m1 - m2);
      if (!Number.isInteger(corner)) return null;
      const solidLow = rng.next() < 0.5;
      // The lines cross at one point; the region is the wedge to the left of it or to the right.
      const left = rng.next() < 0.5;
      const low: Half = { m: m1, b: b1, side: left ? "above" : "below", dashed: !solidLow };
      const high: Half = { m: m2, b: b2, side: left ? "below" : "above", dashed: solidLow };
      const gap = (h: Half, q: Pt): number => (q[1] - (h.m * q[0] + h.b)) * (h.side === "above" ? 1 : -1);
      const near: Pt[] = [];
      for (let x = Math.max(-6, corner - 4); x <= Math.min(6, corner + 4); x++) for (let y = -5; y <= 5; y++) near.push([x, y]);
      const from = (ok: (q: Pt) => boolean): Pt | null => { const c = near.filter(ok); return c.length ? rng.pick(c) : null; };
      const [solid, dash] = solidLow ? [low, high] : [high, low];
      const key = rng.next() < 0.6 ? from((q) => gap(solid, q) === 0 && gap(dash, q) > 0) : from((q) => gap(solid, q) > 0 && gap(dash, q) > 0 && Math.min(gap(solid, q), gap(dash, q)) <= 2);
      const edge = from((q) => gap(dash, q) === 0 && gap(solid, q) > 0);
      const past = from((q) => gap(solid, q) < 0 && gap(solid, q) >= -2 && gap(dash, q) > 0);
      const under = from((q) => gap(dash, q) < 0 && gap(dash, q) >= -2 && gap(solid, q) > 0);
      if (!key || !edge || !past || !under) return null;
      const says = (h: Half): string => `a ${h.dashed ? "dashed" : "solid"} line through ${say([0, h.b])} and ${say([1, h.m + h.b])}, with shading ${h.side} it`;
      const sign = (h: Half): string => (h.side === "above" ? (h.dashed ? ">" : "\\ge") : h.dashed ? "<" : "\\le");
      const why = (h: Half): string => `y ${sign(h)} ${co(h.m)} ${sg(h.b)}`;
      const steps = [
          st("Write the inequality for each edge. A solid edge is included, and a dashed edge is not.", `${why(low)},\\quad ${why(high)}`),
          st(`Check $${pt(key)}$ in the first inequality. It is true.`, `${key[1]} ${sign(low)} ${chain(subAt([low.m, low.b], key[0]), low.m * key[0] + low.b)}`),
          st("Check the same point in the second inequality. It is also true, so the point is a solution.", `${key[1]} ${sign(high)} ${chain(subAt([high.m, high.b], key[0]), high.m * key[0] + high.b)}`)
        ];
      const cand = (q: Pt, tag: string | null, fb: string): Cand => ({ latex: pt(q), tag, fb });
      return {
        stem: rng.pick(["The shaded region shown represents the solutions to a system of two linear inequalities. Which ordered pair $(x, y)$ is a solution to the system?", "A system of two linear inequalities is graphed in the $xy$-plane shown, where the shaded region represents all of its solutions. Which ordered pair $(x, y)$ is a solution to the system?", "In the $xy$-plane shown, the shaded region is the set of all solutions to a system of two linear inequalities. Which point $(x, y)$ is a solution to the system?"]),
        visual: custom("sat-graph", { window: [-7, 7, -7, 7], grid: [1, 1], numbers: [2, 2], region: [low, high], curves: [low, high].map((h) => ({ kind: "line", m: h.m, b: h.b, dashed: h.dashed })), alt: `A shaded region in the xy-plane with two edges: ${says(low)}, and ${says(high)}.` }),
        variant: "graph-region",
        band: 5,
        answer: pt(key),
        choices: { key: cand(key, null, ""), wrong: [cand(edge, "dashed_boundary_included", "This point is on the dashed line, and points on a dashed line are not solutions."), cand(past, "+one_condition_only", "This point is past the solid line, outside the shaded region."), cand(under, "+one_condition_only", "This point is past the dashed line, outside the shaded region.")] },
        steps,
        fadedSteps: faded(steps),
        wordScaffold: ws({ target: "a point that makes both inequalities true", clues: [["shaded region", "all solutions"], ["solid line", "included"], ["dashed line", "not included"]], good: "$(x, y)$ = a point in the shaded region or on its solid edge", bad: "$(x, y)$ = any point on either line", anchorQ: "Is a point on a dashed line a solution?", anchorA: "No", trans: [["first edge", why(low)], ["second edge", why(high)]], canon: `y=${low.m}x${low.b}`, latex: `${why(low)},\\ ${why(high)}`, sanityQ: "Does the point make both inequalities true?" }),
        hints: ["Plot each choice. Is it in the shaded region?", `The dashed line passes through $${pt([0, dash.b])}$ and $${pt([1, dash.m + dash.b])}$. What does a dashed line tell you about the points on it?`],
        params: { variant: "graph-region" }
      };
    }),
  verify(p) {
    const region = dataOf(p).region as Half[];
    return choiceIntegrity(p) && p.choices!.every((c) => { const [x, y] = (c.latex ?? "").replace(/[()\s]/g, "").split(",").map(Number); return region.every((h) => holds(h, [x!, y!])) === c.isCorrect; });
  }
};

/* ---------- U3.S6 · zeros from the graph of a polynomial ---------- */
const zerosGraph: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const z = [rng.int(-5, -2), rng.nonZeroInt(-3, 3), rng.int(2, 5)] as [number, number, number];
      if (z[0] >= z[1] || z[1] >= z[2]) return null;
      const f = (x: number): number => (x - z[0]) * (x - z[1]) * (x - z[2]);
      let peak = 0;
      for (let x = z[0]; x <= z[2]; x += 0.05) peak = Math.max(peak, Math.abs(f(x)));
      const box = peak > 36 ? 20 : peak > 18 ? 10 : 5;
      const ans = f(0);
      // The intercept must not sit on a grid line, or the answer could be read without using the zeros.
      if (peak > 4 * box || ans % box === 0) return null;
      const name = rng.pick(["p", "f", "g", "h"]);
      const minus = (r: number): string => (r < 0 ? `(0 + ${-r})` : `(0 - ${r})`);
      const factor = (r: number): string => `(x ${sg(-r)})`;
      return {
        stem: rng.pick([`The graph of $y = ${name}(x)$ is shown, where $${name}(x) = (x - a)(x - b)(x - c)$ and $a$, $b$ and $c$ are integer constants. What is the value of $${name}(0)$?`, `The polynomial function $${name}$ is defined by $${name}(x) = (x - a)(x - b)(x - c)$, where $a$, $b$ and $c$ are integer constants. The graph of $y = ${name}(x)$ is shown. What is the value of $${name}(0)$?`]),
        visual: custom("sat-graph", { window: [-6, 6, -4 * box, 4 * box], grid: [1, box], numbers: [2, 2 * box], curves: [{ kind: "cubic", zeros: z }], points: z.map((x) => [x, 0]), alt: `Graph of a polynomial function. It crosses the x-axis at the marked points ${z.map((x) => say([x, 0])).join(", ")}, and it rises to the right.` }),
        variant: "graph-zeros",
        band: 4,
        spr: true,
        answer: String(ans),
        steps: [
          st("Read the zeros from the $x$-intercepts.", z.map((r) => `x = ${r}`).join(",\\ ")),
          st("Each zero gives a factor.", `${name}(x) = ${z.map(factor).join("")}`),
          st("Substitute $0$ for $x$.", `${name}(0) = ${z.map(minus).join("")}`),
          st("Multiply.", `${name}(0) = ${z.map((r) => `(${-r})`).join("")} = ${ans}`)
        ],
        hints: ["Where does the graph cross the $x$-axis?", `The graph crosses at $x = ${z[0]}$, so one factor is $${factor(z[0])}$. Find the other two factors, and then put in $0$ for $x$.`],
        traps: [{ tag: "factor_root_sign_flip", match: String(-ans), feedback: "A zero at $x = r$ gives the factor $(x - r)$, so check each sign." }],
        params: { variant: "graph-zeros" }
      };
    }),
  verify(p) {
    // Expand the cubic from the marked points; its constant term is the value at 0.
    const z = (dataOf(p).points as Pt[]).map(([x]) => x);
    const c = z.reduce<number[]>((q, r) => [...q, 0].map((v, i) => v - r * (q[i - 1] ?? 0)), [1]);
    return z.length === 3 && String(z) === String(dataOf(p).curves[0].zeros) && p.answer.canonical === String(c[3]);
  }
};

/* ---------- U4.S2 · equation of a graphed parabola ---------- */
const parabolaGraph: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const a = rng.pick([R(2), R(-2), R(3), R(-3), R(1, 2), R(-1, 2)]);
      const [h, k] = [rng.nonZeroInt(-3, 3), rng.nonZeroInt(-5, 5)];
      const n = Number(a.n) / Number(a.d);
      const step = a.d === 1n ? 1 : 2;
      const second: Pt = [h + step, k + n * step * step];
      if (Math.abs(second[1]) > 7 || Math.abs(k) < 2 || (n * k > 0 && Math.abs(k) > 4)) return null;
      const name = rng.pick(["f", "g", "h", "p"]);
      const asY = rng.next() < 0.4;
      const eq = (c: Rational, u: number, v: number): string => `${asY ? "y" : `${name}(x)`} = ${tex(c)}(x ${sg(-u)})^2 ${sg(v)}`;
      return {
        stem: asY ? rng.pick(["Which equation defines the graph shown in the $xy$-plane?", "A parabola is graphed in the $xy$-plane shown. Which equation represents the parabola?"]) : `The graph of the quadratic function $${name}$ is shown in the $xy$-plane. Which equation defines $${name}$?`,
        visual: custom("sat-graph", { window: [-7, 7, -8, 8], grid: [1, 1], numbers: [2, 2], curves: [{ kind: "parabola", a: n, h, k }], points: [[h, k], second], alt: `A parabola that opens ${n > 0 ? "upward" : "downward"}. Its vertex is the marked point ${say([h, k])}, and it passes through the marked point ${say(second)}.` }),
        variant: "graph-parabola",
        band: 4,
        answer: eq(a, h, k),
        choices: {
          key: { latex: eq(a, h, k) },
          wrong: [
            { latex: eq(a, -h, k), tag: "vertex_h_sign_flip", fb: "In $a(x - h)^2 + k$, the number inside has the opposite sign of the vertex's $x$-coordinate." },
            { latex: eq(a.inv(), h, k), tag: "+leading_coefficient_missed", fb: "The vertex is right, but this does not pass through the second marked point." },
            { latex: eq(a.neg(), h, k), tag: "+leading_coefficient_missed", fb: "This parabola opens the other way." },
            { latex: eq(a, h, -k), tag: "+vertex_h_sign_flip", fb: "The number outside the square is the $y$-coordinate of the vertex. Its sign does not flip." }
          ]
        },
        steps: [
          st(`Read the vertex, $${pt([h, k])}$, and use vertex form.`, `y = a(x ${sg(-h)})^2 ${sg(k)}`),
          st(`Substitute the second marked point, $${pt(second)}$.`, `${second[1]} = a(${second[0]} ${sg(-h)})^2 ${sg(k)} \\Rightarrow ${second[1]} = ${co(step * step, "a")} ${sg(k)}`),
          st(`${undo(k)}.`, `${second[1] - k} = ${co(step * step, "a")}`),
          ...div(step * step, second[1] - k, "a"),
          st("Put $a$ into the equation.", eq(a, h, k))
        ],
        hints: ["Which marked point is the vertex?", `The marked point that is not the vertex is $${pt(second)}$. Put it into $y = a(x - h)^2 + k$, with the vertex as $(h, k)$, to find $a$.`],
        params: { variant: "graph-parabola" }
      };
    }),
  verify(p) {
    // The right equation passes through the vertex, the second point and that point's mirror image.
    const [[h, k], [x, y]] = dataOf(p).points as [Pt, Pt];
    const want: Pt[] = [[h, k], [x, y], [2 * h - x, y]];
    return choiceIntegrity(p) && p.choices!.every((c) => want.every(([u, v]) => { const got = valueAt((c.latex ?? "").split(" = ")[1] ?? "", { x: u }); return got !== null && Math.abs(got - v) < 1e-9; }) === c.isCorrect);
  }
};

/* ---------- U5.S2 · value of a shifted function from a graph ---------- */
const lerp = (pts: readonly Pt[], x: number): number => {
  const i = pts.findIndex((p, j) => j > 0 && x >= pts[j - 1]![0] && x <= p[0]);
  if (i < 0) return NaN;
  const [[x0, y0], [x1, y1]] = [pts[i - 1]!, pts[i]!];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
const shiftGraph: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const pts: Pt[] = [-6, -3, 0, 3, 6].map((x) => [x, rng.int(-5, 6)]);
      const f = (x: number): number => Math.round(lerp(pts, x) * 1e6) / 1e6;
      const [h, k] = [rng.nonZeroInt(-3, 3), rng.nonZeroInt(-4, 4)];
      const x = rng.int(-3, 3);
      const [v, flip, same] = [f(x - h), f(x + h), f(x)];
      if (![v, flip, same].every(Number.isInteger) || new Set([v, flip, same]).size < 3 || new Set(pts.map((q) => q[1])).size < 4) return null;
      const [F, G] = rng.pick([["f", "g"], ["g", "h"], ["p", "q"]]) as [string, string];
      const d = mcq(rng, 4, `The graph of $y = ${F}(x)$ is shown. The function $${G}$ is defined by $${G}(x) = ${F}(x ${sg(-h)}) ${sg(k)}$. What is the value of $${G}(${x})$?`, R(v + k),
        [[flip + k, "horiz_shift_direction_flip", `This uses $${F}(${x + h})$. The input is $${x} ${sg(-h)} = ${x - h}$.`], [same + k, "+shift_inside_vs_outside", `This leaves out the change inside the parentheses.`], [v, "+shift_inside_vs_outside", `This is $${F}(${x - h})$; the ${k > 0 ? "addition" : "subtraction"} of ${Math.abs(k)} is missing.`], [v - k, "+shift_inside_vs_outside", "Check the sign of the number outside the parentheses."], [flip - k, "+horiz_shift_direction_flip", "Check both signs."]],
        [
          st(`Substitute $${x}$ into $${G}$.`, `${G}(${x}) = ${F}(${x} ${sg(-h)}) ${sg(k)} = ${F}(${x - h}) ${sg(k)}`),
          st(`Find $x = ${x - h}$ on the graph, and read the height there.`, `${F}(${x - h}) = ${v}`),
          st("Finish the calculation.", `${v} ${sg(k)} = ${v + k}`)
        ], [], { variant: "graph-shift", h, k, x });
      if (!d) return null;
      return {
        ...d,
        variant: "graph-shift",
        hints: [`What input does $${F}$ get when $x = ${x}$?`, `Work out $${x} ${sg(-h)}$, and read $${F}$ at that $x$-value on the graph. Then ${k > 0 ? "add" : "subtract"} ${Math.abs(k)}.`],
        visual: custom("sat-graph", { window: [-7, 7, -7, 7], grid: [1, 1], numbers: [2, 2], curves: [{ kind: "poly", pts }], points: pts, alt: `Graph of y = ${F}(x), made of line segments that join the marked points ${pts.map(say).join(", ")}.` })
      };
    }),
  verify(p) {
    const m = /\(x ([+-]) (\d+)\) ([+-]) (\d+)\$\. What is the value of \$\w\((-?\d+)\)/.exec(p.promptText);
    if (!m) return false;
    const input = Number(m[5]) + Number(m[1] + m[2]!);
    const want = lerp(dataOf(p).curves[0].pts, input) + Number(m[3] + m[4]!);
    return choiceIntegrity(p) && Math.abs(Number(keyLatex(p)) - want) < 1e-6;
  }
};

/* ---------- U7.S1 · mean and median from a dot plot ---------- */
const COUNTS: ReadonlyArray<readonly [title: string, shows: string, noun: string]> = [
  ["Books read", "the number of books read last summer by each of $N students", "books"],
  ["Goals scored", "the number of goals scored this season by each of $N players", "goals"],
  ["Shifts worked", "the number of shifts worked last week by each of $N employees", "shifts"],
  ["Trails hiked", "the number of trails hiked last year by each of $N club members", "trails"],
  ["Songs learned", "the number of songs learned last month by each of $N musicians", "songs"]
];
const meanOf = (v: readonly number[]): Rational => R(v.reduce((a, b) => a + b, 0), v.length);
const middle = (v: readonly number[]): Rational => (v.length % 2 ? R(v[(v.length - 1) / 2]!) : R(v[v.length / 2 - 1]! + v[v.length / 2]!, 2));
const dotPlot: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const n = rng.pick([8, 11, 12, 13, 15]);
      const lo = rng.int(0, 3);
      const v = Array.from({ length: n }, () => lo + Math.min(rng.int(0, 8), rng.int(0, 8))).sort((a, b) => a - b);
      const values = [...new Set(v)];
      const times = values.map((x) => v.filter((y) => y === x).length);
      const [mean, med] = [meanOf(v), middle(v)];
      const diff = mean.sub(med);
      if (diff.n === 0n || diff.d > 4n || diff.d === 3n || Math.max(...times) > 7 || values.length < 4) return null;
      const more = diff.n > 0n;
      const ans = rs(diff.abs());
      const [title, shows, noun] = rng.pick(COUNTS);
      const sum = v.reduce((a, b) => a + b, 0);
      const first = values.findIndex((x) => x > 0);
      const steps = [
          st("Multiply each value by its number of dots.", values.map((x, i) => `${x} \\cdot ${times[i]}`).join(" + ")),
          st("Add the products.", `${values.map((x, i) => x * times[i]!).join(" + ")} = ${sum}`),
          st("Divide by the number of dots to get the mean.", fracEq(sum, n)),
          n % 2 ? st(`There are ${n} dots, so the median is the value of dot number ${(n + 1) / 2}, counting from the left.`, `${tex(med)}`) : st(`There are ${n} dots, so the median is halfway between dots number ${n / 2} and ${n / 2 + 1}, counting from the left.`, `\\frac{${v[n / 2 - 1]} + ${v[n / 2]}}{2} = ${tex(med)}`),
          st("Subtract.", more ? `${tex(mean)} - ${tex(med)} = ${tex(diff.abs())}` : `${tex(med)} - ${tex(mean)} = ${tex(diff.abs())}`)
        ];
      const flat = meanOf(values).sub(middle(values)).abs();
      return {
        stem: `The dot plot shows ${shows.replace("$N", String(n))}. How much ${more ? "greater" : "less"} is the mean number of ${noun} than the median number of ${noun}?`,
        visual: custom("sat-stats-plot", { kind: "dot", values: v, min: lo, max: lo + 8, title, alt: `Dot plot. ${title}: ${values.map((x, i) => `${x} has ${times[i]} ${times[i] === 1 ? "dot" : "dots"}`).join(", ")}.` }),
        variant: "graph-dots",
        band: 4,
        spr: true,
        answer: ans,
        steps,
        fadedSteps: faded(steps),
        wordScaffold: ws({ target: `the difference between the mean and the median number of ${noun}`, units: noun, clues: [[`${n} dots`, "number of values", String(n)], [`${more ? "greater" : "less"} than`, "subtract", "-"]], good: "each dot = one value in the data set", bad: "each number on the line = one value in the data set", anchorQ: "How many dots are there?", anchorA: String(n), trans: [["mean", `\\frac{${sum}}{${n}}`], ["median", tex(med)]], canon: more ? `${sum}/${n}-${rs(med)}` : `${rs(med)}-${sum}/${n}`, latex: more ? `\\frac{${sum}}{${n}} - ${tex(med)}` : `${tex(med)} - \\frac{${sum}}{${n}}` }),
        hints: ["Each dot is one value, so a column of three dots counts three times.", `For the mean, the dots above ${values[first]} add $${values[first]} \\cdot ${times[first]}$ to the total. Do the same for each column, and divide by ${n}. For the median, count dots from the left to the middle.`],
        traps: [{ tag: "median_unsorted_or_freq_ignored", match: rs(flat), feedback: "Count every dot, not just each number on the line once." }, { tag: "wrong_target_quantity", match: rs(mean), feedback: "That is the mean. The question asks how far it is from the median." }].filter((t) => fits(t.match) && t.match !== ans && t.match !== "0"),
        params: { variant: "graph-dots" }
      };
    }),
  verify(p) {
    const v = [...(dataOf(p).values as number[])];
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    // Take one value from each end until one or two are left.
    let left = [...v].sort((a, b) => a - b);
    while (left.length > 2) left = left.slice(1, -1);
    const diff = mean - left.reduce((a, b) => a + b, 0) / left.length;
    const a = Rational.parse(p.answer.canonical);
    return Math.abs(Math.abs(diff) - Number(a.n) / Number(a.d)) < 1e-9 && p.promptText.includes(diff > 0 ? "greater" : "less") && p.promptText.includes(` ${v.length} `);
  }
};

/* ---------- U7.S2 · comparing two box plots ---------- */
const SPREADS: ReadonlyArray<readonly [title: string, stem: string]> = [
  ["Minutes", "The box plots summarize the lengths, in minutes, of the phone calls in data sets A and B."],
  ["Points", "The box plots summarize the scores, in points, in data sets A and B."],
  ["Grams", "The box plots summarize the masses, in grams, of the stones in data sets A and B."],
  ["Miles", "The box plots summarize the distances, in miles, of the trips in data sets A and B."],
  ["Dollars", "The box plots summarize the prices, in dollars, of the items in data sets A and B."]
];
const compare = (m: number, r: number): string => `The median of A is ${m > 0 ? "greater" : "less"} than the median of B, and the range of A is ${r > 0 ? "greater" : "less"} than the range of B.`;
const boxPlots: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const five = (): number[] => { const o = [2 * rng.int(5, 14)]; for (let i = 0; i < 4; i++) o.push(o[i]! + 2 * rng.int(2, 6)); return o; };
      const [A, B] = [five(), five()] as [number[], number[]];
      const min = 10 * Math.floor(Math.min(A[0]!, B[0]!) / 10);
      const max = 10 * Math.ceil(Math.max(A[4]!, B[4]!) / 10);
      const dm = A[2]! - B[2]!;
      const dr = A[4]! - A[0]! - (B[4]! - B[0]!);
      if (Math.abs(dm) < 4 || Math.abs(dr) < 4 || max - min > 60) return null;
      const [title, stem] = rng.pick(SPREADS);
      const wrong = (m: number, r: number, fb: string): Cand => ({ label: compare(m, r), tag: "+box_plot_misread", fb });
      const reads = (n: string, q: number[]): string => `Data set ${n}: minimum ${q[0]}, first quartile ${q[1]}, median ${q[2]}, third quartile ${q[3]}, maximum ${q[4]}.`;
      return {
        stem: `${stem} Which statement about the data sets is true?`,
        visual: custom("sat-stats-plot", { kind: "boxes", sets: [{ name: "A", five: A }, { name: "B", five: B }], min, max, step: 10, title, alt: `Two box plots. ${reads("A", A)} ${reads("B", B)}` }),
        variant: "graph-boxes",
        band: 4,
        answer: compare(dm, dr),
        choices: { key: { label: compare(dm, dr) }, wrong: [wrong(-dm, dr, "The median is the line inside the box. Compare those two lines again."), wrong(dm, -dr, "The range is the whole width, from the end of one whisker to the end of the other."), wrong(-dm, -dr, "Compare the lines inside the boxes, and then compare the whole widths.")] },
        steps: [
          st(`The median is the line inside each box: ${A[2]} for A and ${B[2]} for B. The median of A is ${dm > 0 ? "greater" : "less"}.`, `${A[2]} ${dm > 0 ? ">" : "<"} ${B[2]}`),
          st("The range is the maximum minus the minimum.", `${A[4]} - ${A[0]} = ${A[4]! - A[0]!},\\quad ${B[4]} - ${B[0]} = ${B[4]! - B[0]!}`),
          st(`Compare the ranges. The range of A is ${dr > 0 ? "greater" : "less"}.`, `${A[4]! - A[0]!} ${dr > 0 ? ">" : "<"} ${B[4]! - B[0]!}`)
        ],
        hints: ["Which line in a box plot marks the median?", `For data set A, the line inside the box is at ${A[2]}, and the whiskers end at ${A[0]} and ${A[4]}. Read the same three numbers for data set B.`],
        params: { variant: "graph-boxes" }
      };
    }),
  verify(p) {
    const [A, B] = (dataOf(p).sets as Array<{ five: number[] }>).map((s) => s.five) as [number[], number[]];
    const words = (x: number, y: number): string => (x > y ? "greater" : "less");
    const want = [words(A[2]!, B[2]!), words(A[4]! - A[0]!, B[4]! - B[0]!)].join();
    return choiceIntegrity(p) && p.choices!.every((c) => ((c.label.match(/greater|less/g) ?? []).join() === want) === c.isCorrect);
  }
};

/* ---------- U7.S3 · residual from a scatterplot ---------- */
const PAIRS: ReadonlyArray<readonly [xTitle: string, yTitle: string, stem: string, at: string]> = [
  ["Weeks", "Units sold", "the number of weeks since a product was released and the number of units sold that week", "weeks"],
  ["Hours", "Visitors", "the number of hours since a museum opened and the number of visitors inside", "hours"],
  ["Years", "Trees", "the number of years since a survey began and the number of trees counted in a park", "years"],
  ["Miles", "Riders", "the distance, in miles, of a bus stop from the center of a city and the number of riders at the stop", "miles"],
  ["Days", "Orders", "the number of days since a sale began and the number of orders received that day", "days"]
];
const scatterPlot: SkillGen = {
  make: (rng) =>
    must<Draft>(() => {
      const m = rng.pick([5, -5, 10, -10]);
      const b = m > 0 ? rng.pick([10, 20, 30]) : rng.pick([90, 100, 110]);
      const x0 = rng.int(2, 8);
      const off = rng.pick([-20, -15, 15, 20]);
      const pts: Pt[] = [];
      for (let x = 1; x <= 9; x++) {
        const noise = rng.int(-9, 9);
        if (x === x0) pts.push([x, b + m * x + off]);
        else if (rng.next() < 0.8) pts.push([x, b + m * x + noise]);
      }
      if (pts.length < 6 || pts.some(([, y]) => y < 4 || y > 136)) return null;
      const pred = b + m * x0;
      const act = pred + off;
      const [xTitle, yTitle, about, at] = rng.pick(PAIRS);
      const steps = [
          st(`Read the height of the point at ${x0} ${at}. This is the actual value.`, String(act)),
          st("Read the height of the line at the same place. This is the predicted value.", String(pred)),
          st(`Residual is actual minus predicted. The point is ${off > 0 ? "above" : "below"} the line, so the residual is ${off > 0 ? "positive" : "negative"}.`, `${act} - ${pred} = ${off}`)
        ];
      const wrong: Wrong = [[-off, "residual_order_reversed", "Subtract the predicted value from the actual value, not the other way round."], [act, "wrong_target_quantity", "This is the actual value."], [pred, "wrong_target_quantity", "This is the value the line predicts."], [act + pred, "+residual_order_reversed", "A residual is a difference, not a sum."], [off - m, "+wrong_point_read", `This compares the point with the line at ${x0 + 1} ${at}, not at ${x0}.`], [off + m, "+wrong_point_read", `This compares the point with the line at ${x0 - 1} ${at}, not at ${x0}.`], [act - b, "+wrong_point_read", `This compares the point with the line at 0 ${at}, not at ${x0}.`], [m - off, "+wrong_point_read", `This reads the line at ${x0 + 1} ${at}, not at ${x0}, and subtracts in the wrong order.`], [-m - off, "+wrong_point_read", `This reads the line at ${x0 - 1} ${at}, not at ${x0}, and subtracts in the wrong order.`]];
      const d = mcq(rng, 3, `The scatterplot shows the relationship between ${about}. A line of best fit is also shown. For the data point at ${x0} ${at}, what is the residual?`, R(off),
        wrong, steps, [], { variant: "graph-residual", x0 });
      if (!d) return null;
      const line: Pt[] = [[0, b], [10, b + 10 * m]];
      return {
        ...d,
        variant: "graph-residual",
        choices: numeric(R(off), spreadWithTrap(rng, R(off), wrong)),
        fadedSteps: faded(steps),
        wordScaffold: ws({ target: "the residual", units: yTitle.toLowerCase(), clues: [[`data point at ${x0} ${at}`, "actual value", String(act)], ["line of best fit", "predicted value", String(pred)]], good: "$r$ = actual minus predicted", bad: "$r$ = predicted minus actual", anchorQ: `What does the line predict at ${x0} ${at}?`, anchorA: String(pred), trans: [["actual value", String(act)], ["predicted value", String(pred)]], canon: `${act}-${pred}`, latex: `${act} - ${pred}`, sanityQ: "Is the point above the line?", sanityA: off > 0 ? "Yes, so the residual is positive." : "No, so the residual is negative." }),
        hints: ["A residual compares a data point with the line of best fit.", `At ${x0} on the horizontal axis, the line of best fit is at a height of ${pred}. Read the height of the data point there, and then subtract the line's height.`],
        visual: custom("sat-graph", { window: [0, 10, 0, 140], grid: [1, 10], numbers: [2, 20], xTitle, yTitle, curves: [{ kind: "line", m, b, tone: "secondary" }], points: pts, alt: `Scatterplot of ${yTitle.toLowerCase()} by ${xTitle.toLowerCase()}. Data points: ${pts.map(say).join(", ")}. The line of best fit passes through ${line.map(say).join(" and ")}.` })
      };
    }),
  verify(p) {
    const d = dataOf(p);
    const x = Number(/data point at (\d+)/.exec(p.promptText)?.[1]);
    const hit = (d.points as Pt[]).filter((q) => q[0] === x);
    return choiceIntegrity(p) && hit.length === 1 && keyLatex(p) === String(hit[0]![1] - (d.curves[0].m * x + d.curves[0].b));
  }
};

export const GRAPH_GENERATORS: Readonly<Record<string, SkillGen>> = {
  "U1.S2": slopeGraph,
  "U2.S4": regionGraph,
  "U3.S6": zerosGraph,
  "U4.S2": parabolaGraph,
  "U5.S2": shiftGraph,
  "U7.S1": dotPlot,
  "U7.S2": boxPlots,
  "U7.S3": scatterPlot
};
