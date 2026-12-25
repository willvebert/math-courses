/** ACT questions read from a graph, a number line, a scatterplot or a dot plot. */
import { Rational } from "@vdm/math-kernel";
import { R, gcd } from "./kit.ts";
import { exact, frac, lin, over, par, piText, sgn, undo, xm } from "./util.ts";
import { money } from "./build.ts";
import { PLANE, above0, dots, figure, graph, lineAt, pathAt, say, shown, whole, type FigureType, type Pt, type Q } from "./figure-kit.ts";
import type { VisualSpec } from "@vdm/contracts";

const inPlane = "in the standard $(x, y)$ coordinate plane";
const p2 = ([x, y]: Pt): string => `(${x}, ${y})`;
/** `a - b` with a negative `b` in parentheses. */
const minus = (a: number, b: number): string => `${a} - ${par(b)}`;
const plus = (a: number, b: number): string => `${a} ${sgn(b)} ${Math.abs(b)}`;
/** A number times a group: `3(5)`, `-(5)`, `(5)`. */
const by = (a: number, group: string): string => `${a === 1 ? "" : a === -1 ? "-" : a}${group}`;
/** True when a label drawn above (`up`) or below a point would sit on the numbers along an axis. */
const onNumbers = ([x, y]: Pt, up: boolean): boolean => { const at = y + (up ? 1 : -1); return (at > -2.2 && at < 0.9) || (x > -2.2 && x < 0.9) || (at > 5.4 && Math.abs(x) < 3); };
const ident = (r: Rational): string => (r.d === 1n ? String(r.n) : `${r.n < 0n ? "-" : ""}\\frac{${r.n < 0n ? -r.n : r.n}}{${r.d}}`);

/* ---------- U1.S6 · two speeds from one graph ---------- */
const TRIPS = [["Car", "car"], ["Train", "train"], ["Bus", "bus"], ["Truck", "truck"]] as const;
const travelE = {
  gap: (q: Q) => q.sA - q.sB, marks: (q: Q) => above0(q.sA * q.tA - q.sB * q.tB), only: (q: Q) => q.sA * q.T, only2: (q: Q) => q.sB * q.T,
  sum: (q: Q) => (q.sA + q.sB) * q.T, end: (q: Q) => (q.sA - q.sB) * 6
};
const figTravel = figure({
  skill: "U1.S6", variant: "figTravel", level: 3, steps: 3, closer: "howmany", modeling: true, errs: travelE,
  draw: (r) => ({ c: r.int(0, 3), sA: r.int(3, 6) * 10, sB: r.int(2, 5) * 10, tA: r.int(2, 5), tB: r.int(2, 6), T: r.int(7, 12) }),
  fixed: { c: 0, sA: 50, sB: 30, tA: 2, tB: 4, T: 10 },
  item: (q) => {
    const [yA, yB] = [q.sA * q.tA, q.sB * q.tB];
    if (q.sA <= q.sB || yA % 20 || yB % 20 || yA > 220 || yB > 220 || yA < 60 || yB < 60 || Math.abs(yA - yB) + 30 * Math.abs(q.tA - q.tB) < 40) return null;
    const [Name, noun] = TRIPS[q.c]!;
    return {
      key: (q.sA - q.sB) * q.T,
      stem: `${Name} A and ${Name} B each travel at a constant speed. The graph shows the distance each ${noun} has traveled after different numbers of hours. At these speeds, how many more miles will ${Name} A have traveled than ${Name} B after ${q.T} hours?`,
      visual: graph({ window: [0, 6, 0, 240], grid: [1, 20], numbers: [1, 40], xTitle: "Time (hours)", yTitle: "Distance (miles)", curves: [{ kind: "line", m: q.sA, b: 0 }, { kind: "line", m: q.sB, b: 0, tone: "secondary" }], points: [[q.tA, yA], [q.tB, yB]], labels: [[q.tA, yA, "A", -14, -8], [q.tB, yB, "B", 14, 20]], alt: `Two lines through (0, 0). Line A passes through (${q.tA}, ${yA}) and line B passes through (${q.tB}, ${yB}).` }),
      sol: [["Read the marked point on each line and divide miles by hours.", `${yA} \\div ${q.tA} = ${q.sA}, \\quad ${yB} \\div ${q.tB} = ${q.sB}`], ["Subtract the speeds to find how much the gap grows each hour.", `${q.sA} - ${q.sB} = ${q.sA - q.sB}`], [`Multiply by ${q.T} hours.`, `${q.sA - q.sB} \\cdot ${q.T} = ${(q.sA - q.sB) * q.T}`]],
      hints: ["Use the marked point on each line to find that speed.", `${Name} A travels ${yA} miles in ${q.tA} ${q.tA === 1 ? 'hour' : 'hours'}. How far is that in one hour? Do the same for ${Name} B.`],
      wrong: [["gap", "answered_intermediate_value", "stop-early", "Found the difference for one hour only."], ["marks", "rate_of_change_vs_value", "read-input", "Subtracted the heights of the two marked points, which are not at the same time."], ["only", "wrong_target_quantity", "missing-term", `Found the distance for ${Name} A and never subtracted.`], ["only2", "wrong_target_quantity", "wrong-side", `Found the distance for ${Name} B.`], ["sum", "wrong_target_quantity", "wrong-operation", "Added the two speeds instead of subtracting."], ["end", "answered_intermediate_value", "scale-unit", "Used 6 hours, where the graph ends."]],
      scaffold: {
        target: `how many more miles ${Name} A has traveled than ${Name} B after ${q.T} hours`, units: "miles",
        clues: [{ text: "constant speed", role: "read each line at its marked point", math: `\\frac{${yA}}{${q.tA}}, \\quad \\frac{${yB}}{${q.tB}}` }, { text: `after ${q.T} hours`, role: "time", math: String(q.T) }],
        variable: { good: "$d$ = the difference in miles", bad: "$d$ = the difference in speeds" },
        anchor: { prompt: `If ${noun} A went 60 miles per hour and ${noun} B went 55, how far apart would they be after 2 hours?`, answer: "10 miles. The gap grows by 5 miles each hour." },
        translation: [{ english: `speed of ${noun} A`, math: `\\frac{${yA}}{${q.tA}}` }, { english: `speed of ${noun} B`, math: `\\frac{${yB}}{${q.tB}}` }, { english: "difference in speeds, times the hours", math: `(\\text{A} - \\text{B}) \\cdot ${q.T}` }],
        model: { canonical: `(${yA}/${q.tA}-${yB}/${q.tB})*${q.T}`, latex: `\\left(\\frac{${yA}}{${q.tA}} - \\frac{${yB}}{${q.tB}}\\right) \\cdot ${q.T}` },
        sanity: { q: "The graph ends at 6 hours. Is your gap bigger than the gap there?", a: "It should be, because the gap keeps growing." }
      }
    };
  },
  read: (d, q) => { const [[a, b], [c, e]] = d.points; return (b / a - e / c) * q.T; }
});

/* ---------- U1.S7 · an absolute-value inequality from its number line ---------- */
const absText = (c: number, op: string, r: number): string => `|${xm(c)}| ${op} ${r}`;
const OPP: Record<string, string> = { "<": ">", "\\le": "\\ge", ">": "<", "\\ge": "\\le" };
const absE = { sign: (q: Q) => absText(-q.c, q.op, q.r), swap: (q: Q) => (q.c > 0 ? absText(q.r, q.op, q.c) : null), flip: (q: Q) => absText(q.c, OPP[q.op]!, q.r), width: (q: Q) => absText(q.c, q.op, 2 * q.r), both: (q: Q) => absText(-q.c, OPP[q.op]!, q.r) };
const figAbs = figure({
  skill: "U1.S7", variant: "figAbs", level: 4, steps: 3, closer: "which", errs: absE,
  draw: (r) => ({ c: r.int(-6, 6), r: r.int(2, 7), op: r.pick(["<", "\\le", ">", "\\ge"]) }),
  fixed: { c: 2, r: 5, op: "\\le" },
  item: (q) => {
    const [lo, hi] = [q.c - q.r, q.c + q.r];
    if (q.c === 0 || Math.abs(q.c) === q.r || lo < -10 || hi > 10) return null;
    const open = q.op === "<" || q.op === ">", inside = q.op === "<" || q.op === "\\le";
    const intervals = inside ? [{ from: lo, to: hi, fromOpen: open, toOpen: open }] : [{ from: null, to: lo, fromOpen: false, toOpen: open }, { from: hi, to: null, fromOpen: open, toOpen: false }];
    return {
      key: absText(q.c, q.op, q.r),
      stem: "The solution set of a certain inequality is shown on the number line. Which of the following is the inequality?",
      visual: { type: "number-line", min: -12, max: 12, step: 1, labelEvery: 2, points: [], intervals } as VisualSpec,
      sol: [["Find the middle of the two endpoints.", `\\frac{${plus(lo, hi)}}{2} = ${q.c}`], ["Find the distance from the middle to an endpoint.", `${minus(hi, q.c)} = ${q.r}`], [inside ? "The graph shows numbers at most that far from the middle, so the absolute value is on the small side." : "The graph shows numbers at least that far from the middle, so the absolute value is on the large side.", absText(q.c, q.op, q.r)]],
      hints: ["What number is halfway between the two endpoints?", `The endpoints are ${lo} and ${hi}. How far is each one from the number in the middle?`],
      wrong: [["sign", "abs_value_one_branch", "sign-slip", "Used the wrong sign for the middle. $|x - c|$ is the distance from $c$."], ["swap", "abs_value_one_branch", "wrong-side", "Swapped the middle and the distance."], ["flip", "inequality_flip_missed", "rule-almost-right", "Reversed the inequality, which describes the part that is not shaded."], ["width", "integer_range_extreme_missed", "wrong-base", "Used the distance between the endpoints instead of the distance from the middle."], ["both", "abs_value_one_branch", "wrong-operation", "Used the wrong sign for the middle and reversed the inequality."]]
    };
  },
  read: (d) => {
    const [a, b] = d.intervals, inside = !b;
    const [lo, hi, open] = inside ? [a.from, a.to, a.fromOpen] : [a.to, b.from, a.toOpen];
    return absText((lo + hi) / 2, inside ? (open ? "<" : "\\le") : open ? ">" : "\\ge", (hi - lo) / 2);
  }
});

/* ---------- U2.S1 · which inequality has this graph ---------- */
const STRICT: Record<string, string> = { "<": "\\le", ">": "\\ge", "\\le": "<", "\\ge": ">" };
const ineqText = (a: number, b: number, op: string, c: number): string => `${lin(-a, b)} ${op} ${c}`;
const ineqE = {
  flip: (q: Q) => ineqText(q.a, q.b, OPP[q.op]!, q.b - q.a * q.s), edge: (q: Q) => ineqText(q.a, q.b, STRICT[q.op]!, q.b - q.a * q.s),
  sign: (q: Q) => ineqText(q.a, q.b, q.op, q.b + q.a * q.s), two: (q: Q) => ineqText(q.a, q.b, OPP[STRICT[q.op]!]!, q.b - q.a * q.s)
};
const figIneq = figure({
  skill: "U2.S1", variant: "figIneq", level: 2, steps: 2, closer: "which", errs: ineqE,
  draw: (r) => ({ a: r.int(2, 6), b: r.int(-9, 9), s: r.int(-6, 6), op: r.pick(["<", "\\le", ">", "\\ge"]) }),
  fixed: { a: 3, b: 4, s: 2, op: "\\le" },
  item: (q) => {
    if (q.b === 0 || q.s === 0) return null;
    const c = q.b - q.a * q.s, right = q.op === "<" || q.op === "\\le", open = q.op === "<" || q.op === ">";
    return {
      key: ineqText(q.a, q.b, q.op, c),
      stem: "The number line shows the solution set of one of the following inequalities. Which of the following inequalities is it?",
      visual: { type: "number-line", min: -8, max: 8, step: 1, labelEvery: 2, points: [], intervals: [right ? { from: q.s, to: null, fromOpen: open, toOpen: false } : { from: null, to: q.s, fromOpen: false, toOpen: open }] } as VisualSpec,
      sol: [["Solve the choices one at a time. This is the one that works.", ineqText(q.a, q.b, q.op, c)], [undo(q.b), `-${q.a}x ${q.op} ${c - q.b}`], [`Divide by $-${q.a}$ and reverse the symbol. This matches the graph.`, `x ${OPP[q.op]} ${q.s}`]],
      hints: ["Write the graph as an inequality for $x$. Is the endpoint included?", `Every choice has $-${q.a}x$ in it. What happens to the symbol when you divide both sides by $-${q.a}$?`],
      wrong: [["flip", "inequality_flip_missed", "sign-slip", "Forgot to reverse the symbol when dividing by a negative number."], ["edge", "integer_range_extreme_missed", "rule-almost-right", "Matched the direction but not the endpoint. An open dot is not included, and a filled dot is."], ["sign", "distribute_negative_dropped", "wrong-operation", "Lost a negative sign, so the endpoint is on the wrong side of 0."], ["two", "inequality_flip_missed", "missing-term", "Missed the reversed symbol and the kind of endpoint."]]
    };
  },
  read: (d, q) => { const [i] = d.intervals, right = i.from !== null, s = right ? i.from : i.to, open = right ? i.fromOpen : i.toOpen; return ineqText(q.a, q.b, right ? (open ? "<" : "\\le") : open ? ">" : "\\ge", q.b - q.a * s); }
});

/* ---------- U2.S2 · slopes read from a graph ---------- */
const spE = { same: (q: Q) => R(q.up * q.box, q.run), neg: (q: Q) => R(-q.up * q.box, q.run), recip: (q: Q) => R(q.run, q.up * q.box), boxes: (q: Q) => R(-q.run, q.up), boxSame: (q: Q) => R(q.up, q.run), boxNeg: (q: Q) => R(-q.up, q.run) };
const figPerpSlope = figure({
  skill: "U2.S2", variant: "figPerpSlope", level: 3, steps: 2, closer: "what", errs: spE,
  draw: (r) => ({ box: r.pick([2, 3, 5]), up: r.pick([-4, -3, -2, 2, 3, 4]), run: r.int(1, 5), x: r.int(-4, 0), y: r.int(-4, 4), n: r.int(0, 2) }),
  fixed: { box: 2, up: 3, run: 4, x: -2, y: -1, n: 0 },
  item: (q) => {
    const a: Pt = [q.x, q.y * q.box], b: Pt = [q.x + q.run, (q.y + q.up) * q.box], rise = q.up * q.box;
    if (Math.abs(q.y + q.up) > 5 || Math.abs(rise) === q.run || gcd(q.up, q.run) > 1) return null;
    const [l, m] = [["\\ell", "m"], ["p", "q"], ["j", "k"]][q.n]!;
    const key = R(-q.run, rise);
    return {
      key,
      stem: `Line $${l}$ is shown ${inPlane}. Line $${m}$, which is not shown, is perpendicular to line $${l}$. What is the slope of line $${m}$?`,
      visual: graph({ window: [-6, 6, -6 * q.box, 6 * q.box], grid: [1, q.box], numbers: [2, 2 * q.box], curves: [{ kind: "line", m: rise / q.run, b: lineAt(a, b, 0) }], points: [a, b], alt: `A line through the marked points ${say(a)} and ${say(b)}. Each box is 1 unit wide and ${q.box} ${q.box === 1 ? "unit" : "units"} tall.` }),
      sol: [[`Use the two marked points to find the slope of line $${l}$.`, `\\frac{${minus(b[1], a[1])}}{${minus(b[0], a[0])}} = ${q.run === 1 ? rise : `\\frac{${rise}}{${q.run}}`}`], ["Flip the slope and change its sign.", `${ident(key)}`]],
      hints: ["Read both marked points from the numbers on the axes.", `From $${p2(a)}$ to $${p2(b)}$, how much does $y$ change, and how much does $x$ change? Then flip that slope and change its sign.`],
      wrong: [["same", "slope_perpendicular_sign", "stop-early", `Found the slope of line $${l}$ and stopped. That is also the slope of a parallel line.`], ["neg", "slope_perpendicular_sign", "sign-slip", "Changed the sign but did not flip the fraction."], ["recip", "slope_perpendicular_sign", "inverted", "Flipped the fraction but did not change the sign."], ["boxes", "figure_assumed_to_scale", "scale-unit", "Counted boxes. The boxes are not 1 unit tall."], ["boxSame", "figure_assumed_to_scale", "read-input", `Counted boxes to find the slope of line $${l}$, and stopped there.`], ["boxNeg", "figure_assumed_to_scale", "missing-term", "Counted boxes and changed the sign, but did not flip the fraction."]]
    };
  },
  read: (d) => { const [[a, b], [c, e]] = d.points; return R(-(c - a), e - b); }
});

const pyE = { par: (q: Q) => whole(q.Y - (q.X * q.u) / q.v), pos: (q: Q) => whole(q.Y - (q.X * q.v) / q.u), neg: (q: Q) => whole(q.Y + (q.X * q.u) / q.v), move: (q: Q) => whole((q.X * q.v) / q.u), given: (q: Q) => q.Y };
const figPerpY = figure({
  skill: "U2.S2", variant: "figPerpY", level: 5, steps: 3, closer: "what", errs: pyE,
  draw: (r) => ({ u: r.pick([-4, -3, -2, 2, 3, 4]), v: r.int(1, 4), x: r.int(-5, 1), y: r.int(-5, 4), X: r.pick([-12, -8, -6, -4, 4, 6, 8, 12]), Y: r.int(-7, 7) }),
  fixed: { u: 3, v: 2, x: -2, y: -4, X: 6, Y: 3 },
  item: (q) => {
    const a: Pt = [q.x, q.y], b: Pt = [q.x + q.v, q.y + q.u];
    if (gcd(q.u, q.v) > 1 || Math.abs(q.u) === q.v || q.X % q.u || b[0] > 6 || Math.abs(b[1]) > 5 || q.Y === 0) return null;
    const move = (q.X * q.v) / q.u, key = q.Y + move, m = R(-q.v, q.u);
    return {
      key,
      stem: `Line $\\ell$ is shown ${inPlane}. A second line is perpendicular to line $\\ell$ and passes through the point $(${q.X}, ${q.Y})$. What is the $y$-coordinate of the point where the second line crosses the $y$-axis?`,
      visual: graph({ ...PLANE, curves: [{ kind: "line", m: q.u / q.v, b: lineAt(a, b, 0) }], points: [a, b], alt: `A line through the marked points ${say(a)} and ${say(b)}.` }),
      sol: [["Use the two marked points to find the slope of the line shown.", `\\frac{${minus(b[1], a[1])}}{${minus(b[0], a[0])}} = ${q.v === 1 ? q.u : `\\frac{${q.u}}{${q.v}}`}`], ["Flip the slope and change its sign to get the perpendicular slope.", ident(m)], [`Put the point into $y = mx + b$ and solve for $b$.`, `${q.Y} - \\left(${ident(m)}\\right)(${q.X}) = ${key}`]],
      hints: ["Find the slope of the line shown from its two marked points.", `From $${p2(a)}$ to $${p2(b)}$, $y$ changes by ${q.u} and $x$ changes by ${q.v}. What is the slope of a line perpendicular to that?`],
      wrong: [["par", "slope_perpendicular_sign", "rule-almost-right", "Used the slope of the line shown, which gives a parallel line."], ["pos", "slope_perpendicular_sign", "sign-slip", "Flipped the slope but did not change its sign."], ["neg", "slope_perpendicular_sign", "inverted", "Changed the sign of the slope but did not flip it."], ["move", "answered_intermediate_value", "stop-early", "Found only the change in $y$ from the point to the axis."], ["given", "answered_intermediate_value", "read-input", "Gave the $y$-coordinate of the point in the question."]]
    };
  },
  read: (d, q) => { const [[a, b], [c, e]] = d.points; return R(q.Y).add(R(c - a, e - b).mul(R(q.X))); }
});

/* ---------- U2.S3 · fee and rate from a cost graph ---------- */
const RENT = [["a kayak", "the kayak", "hour"], ["a bicycle", "the bicycle", "hour"], ["a carpet cleaner", "the carpet cleaner", "day"], ["a tent", "the tent", "day"], ["a power saw", "the saw", "day"], ["a meeting room", "the room", "hour"]] as const;
const feeE = { prop: (q: Q) => exact((q.F + q.r * q.h2) * q.T, q.h2), noFee: (q: Q) => q.r * q.T, swap: (q: Q) => q.F * q.T + q.r, last: (q: Q) => q.F + 6 * q.r, twice: (q: Q) => 2 * q.F + q.r * q.T };
const figFee = figure({
  skill: "U2.S3", variant: "figFee", level: 3, steps: 3, closer: "what", modeling: true, errs: feeE,
  draw: (r) => ({ c: r.int(0, 5), box: r.pick([2, 5]), f: r.int(1, 6), k: r.int(1, 3), h1: r.int(1, 3), h2: r.int(4, 6), T: r.int(8, 15) }),
  fixed: { c: 0, box: 5, f: 4, k: 2, h1: 1, h2: 4, T: 10 },
  item: (z) => {
    const F = z.f * z.box, r = z.k * z.box;
    Object.assign(z, { F, r });
    if (F === r) return null;
    const [thing, it, unit] = RENT[z.c]!, y = (h: number): number => F + r * h, top = 2 * Math.ceil((y(6) / z.box + 1) / 2) * z.box;
    return {
      key: y(z.T),
      stem: `The total cost to rent ${thing} is a flat fee plus a constant charge for each ${unit}. The graph shows the total cost, in dollars, for different numbers of ${unit}s. What is the total cost, in dollars, to rent ${it} for ${z.T} ${unit}s?`,
      visual: graph({ window: [0, 6, 0, top], grid: [1, z.box], numbers: [1, 2 * z.box * Math.ceil(top / z.box / 20)], xTitle: `Time (${unit}s)`, yTitle: "Total cost (dollars)", curves: [{ kind: "line", m: r, b: F }], points: [[z.h1, y(z.h1)], [z.h2, y(z.h2)]], alt: `A rising line. It passes through the marked points (${z.h1}, ${y(z.h1)}) and (${z.h2}, ${y(z.h2)}).` }),
      sol: [[`Use the two marked points to find the charge for each ${unit}.`, `\\frac{${y(z.h2)} - ${y(z.h1)}}{${z.h2} - ${z.h1}} = ${r}`], ["Find the flat fee, where the line meets the vertical axis.", `${y(z.h1)} - ${r}(${z.h1}) = ${F}`], [`Find the cost for ${z.T} ${unit}s.`, `${F} + ${r}(${z.T}) = ${y(z.T)}`]],
      hints: [`Find the charge for one ${unit} from the two marked points.`, `The cost goes from ${money(y(z.h1))} at ${z.h1} ${unit}${z.h1 === 1 ? '' : 's'} to ${money(y(z.h2))} at ${z.h2} ${unit}s. How much is that for each ${unit}?`],
      wrong: [["prop", "fixed_vs_rate_swapped", "overgeneralize", `Scaled up the cost of ${z.h2} ${unit}s, which counts the flat fee more than once.`], ["noFee", "fixed_vs_rate_swapped", "missing-term", "Left out the flat fee."], ["swap", "fixed_vs_rate_swapped", "wrong-side", `Used the flat fee as the charge for each ${unit}.`], ["last", "answered_intermediate_value", "read-input", "Gave the last cost shown on the graph."], ["twice", "fixed_vs_rate_swapped", "wrong-operation", "Added the flat fee twice."]],
      scaffold: {
        target: `the total cost for ${z.T} ${unit}s, which is past the end of the graph`, units: "dollars",
        clues: [{ text: `constant charge for each ${unit}`, role: "rate", math: `m = \\frac{${y(z.h2)} - ${y(z.h1)}}{${z.h2} - ${z.h1}}` }, { text: "flat fee", role: "starting cost", math: "b = \\text{the cost at } x = 0" }],
        variable: { good: `$x$ = number of ${unit}s, $y$ = total cost in dollars`, bad: `$x$ = total cost in dollars, $y$ = number of ${unit}s` },
        anchor: { prompt: `If the fee were ${money(y(z.T) === 130 ? 20 : 30)} and each ${unit} cost ${money(10)}, what would 10 ${unit}s cost?`, answer: money(y(z.T) === 130 ? 120 : 130) },
        translation: [{ english: `charge for each ${unit}`, math: `m = \\frac{${y(z.h2)} - ${y(z.h1)}}{${z.h2} - ${z.h1}}` }, { english: `flat fee plus the charge for ${z.T} ${unit}s`, math: `y = b + m(${z.T})` }],
        model: { canonical: `b+m*${z.T}`, latex: "y = b + mx" },
        sanity: { q: `Is your cost more than ${money(y(z.h2))}, the cost for ${z.h2} ${unit}s?`, a: `It should be, because each ${unit} adds to the cost.` }
      }
    };
  },
  read: (d, q) => lineAt(d.points[0], d.points[1], q.T)
});

const PLANS = [["Two companies rent the same kind of boat", "Company"], ["Two shops rent the same kind of scooter", "Shop"], ["Two gyms charge for the use of a court", "Gym"], ["Two music studios charge for the use of a room", "Studio"]] as const;
const plansE = { fees: (q: Q) => q.F1 - q.F2, sum: (q: Q) => exact(q.F1 - q.F2, q.r1 + q.r2), cost: (q: Q) => q.F1 + (q.r1 * (q.F1 - q.F2)) / (q.r2 - q.r1), one: (q: Q) => exact(q.F1 - q.F2, q.r1), only: (q: Q) => exact(q.F1 - q.F2, q.r2), end: () => 6, first: (q: Q) => exact(q.F1, q.r2 - q.r1), added: (q: Q) => exact(q.F1 + q.F2, q.r2 - q.r1), early: (q: Q) => (q.F1 - q.F2) / (q.r2 - q.r1) - q.a };
const figPlans = figure({
  skill: "U2.S3", variant: "figPlans", level: 4, steps: 4, closer: "howmany", modeling: true, errs: plansE,
  draw: (r) => ({ c: r.int(0, 3), F2: r.int(1, 5) * 5, r1: r.int(1, 2) * 5, r2: r.int(2, 4) * 5, F1: r.int(6, 16) * 5, a: r.int(1, 2), b: r.int(4, 5) }),
  fixed: { c: 0, F2: 10, r1: 5, r2: 10, F1: 50, a: 1, b: 5 },
  item: (q) => {
    const T = exact(q.F1 - q.F2, q.r2 - q.r1), y1 = (h: number): number => q.F1 + q.r1 * h, y2 = (h: number): number => q.F2 + q.r2 * h;
    if (T === null || T < 8 || T > 14 || Math.max(y1(6), y2(6)) > 120) return null;
    const [who, Name] = PLANS[q.c]!;
    const pts: Pt[] = [[q.a, y1(q.a)], [q.b, y1(q.b)], [q.a, y2(q.a)], [q.b, y2(q.b)]];
    return {
      key: T,
      stem: `${who}. Each one charges a flat fee plus a constant amount per hour. The graph shows the total cost at each one for up to 6 hours. For how many hours of use will the total costs be the same?`,
      visual: graph({ window: [0, 6, 0, 120], grid: [1, 10], numbers: [1, 20], xTitle: "Time (hours)", yTitle: "Total cost (dollars)", curves: [{ kind: "line", m: q.r1, b: q.F1 }, { kind: "line", m: q.r2, b: q.F2, tone: "secondary" }], points: pts, labels: [[2.9, y1(2.9), `${Name} A`, 0, -14], [2.9, y2(2.9), `${Name} B`, 14, 30, "start"]], alt: `Two rising lines that do not meet on the graph. The line for ${Name} A passes through (${q.a}, ${y1(q.a)}) and (${q.b}, ${y1(q.b)}). The line for ${Name} B passes through (${q.a}, ${y2(q.a)}) and (${q.b}, ${y2(q.b)}).` }),
      sol: [["Find each hourly charge from the marked points.", `\\frac{${y1(q.b)} - ${y1(q.a)}}{${q.b} - ${q.a}} = ${q.r1}, \\quad \\frac{${y2(q.b)} - ${y2(q.a)}}{${q.b} - ${q.a}} = ${q.r2}`], ["Find each flat fee.", `${y1(q.a)} - ${q.r1}(${q.a}) = ${q.F1}, \\quad ${y2(q.a)} - ${q.r2}(${q.a}) = ${q.F2}`], [`Let $h$ be the number of hours. Set the two costs equal.`, `${q.F1} + ${q.r1}h = ${q.F2 ? `${q.F2} + ` : ""}${q.r2}h`], ["Solve for $h$.", `h = \\frac{${q.F1} - ${q.F2}}{${q.r2} - ${q.r1}} = ${T}`]],
      hints: ["Find the flat fee and the hourly charge for each line.", `${Name} A goes from ${money(y1(q.a))} to ${money(y1(q.b))} in ${q.b - q.a} hours. What does it charge per hour? Do the same for ${Name} B.`],
      wrong: [["fees", "answered_intermediate_value", "stop-early", "Found the difference of the flat fees, in dollars, and stopped."], ["sum", "fixed_vs_rate_swapped", "wrong-operation", "Added the hourly charges instead of subtracting them."], ["cost", "wrong_target_quantity", "wrong-side", "Found the shared cost instead of the number of hours."], ["one", "fixed_vs_rate_swapped", "missing-term", `Divided by the hourly charge at ${Name} A only.`], ["only", "fixed_vs_rate_swapped", "missing-term", `Divided by the hourly charge at ${Name} B only.`], ["end", "answered_intermediate_value", "read-input", "Gave the last hour on the graph, where the costs are still different."], ["first", "fixed_vs_rate_swapped", "wrong-base", `Left out the flat fee at ${Name} B.`], ["added", "fixed_vs_rate_swapped", "sign-slip", "Added the flat fees instead of subtracting them."], ["early", "fixed_vs_rate_swapped", "rule-almost-right", "Used the first marked costs as if they were the flat fees."]],
      scaffold: {
        target: "the number of hours when the two total costs are the same", units: "hours",
        clues: [{ text: "constant amount per hour", role: "rate for each line", math: `\\frac{${y1(q.b)} - ${y1(q.a)}}{${q.b} - ${q.a}}, \\quad \\frac{${y2(q.b)} - ${y2(q.a)}}{${q.b} - ${q.a}}` }, { text: "flat fee", role: "starting cost for each line", math: "\\text{the cost at } h = 0" }, { text: "total costs be the same", role: "compare", math: "\\text{A} = \\text{B}" }],
        variable: { good: "$h$ = number of hours", bad: "$h$ = the shared cost in dollars" },
        anchor: { prompt: `Look at the marked points at ${q.a} ${q.a === 1 ? "hour" : "hours"}. Are the two costs the same?`, answer: `No. ${Name} A costs ${money(y1(q.a))} and ${Name} B costs ${money(y2(q.a))}.` },
        translation: [{ english: `${Name} A: flat fee plus hourly charge`, math: `b_A + \\frac{${y1(q.b)} - ${y1(q.a)}}{${q.b} - ${q.a}} h` }, { english: `${Name} B: flat fee plus hourly charge`, math: `b_B + \\frac{${y2(q.b)} - ${y2(q.a)}}{${q.b} - ${q.a}} h` }, { english: "the costs are the same", math: "\\text{A} = \\text{B}" }],
        model: { canonical: "bA+mA*h=bB+mB*h", latex: "b_A + m_A h = b_B + m_B h" },
        sanity: { q: "Put your number of hours into both costs. Do they match?", a: "They should. The time is also past 6 hours, because the lines don't meet on the graph." }
      }
    };
  },
  read: (d) => { const [a, b, c, e] = d.points as Pt[]; for (let h = 0; h <= 40; h++) if (Math.abs(lineAt(a!, b!, h) - lineAt(c!, e!, h)) < 1e-9) return h; return null; }
});

/* ---------- U2.S4 · two lines that meet outside the graph ---------- */
const sysE = { other: (q: Q) => q.X, neg: (q: Q) => -q.Y, sum: (q: Q) => q.X + q.Y, b1: (q: Q) => q.b1, b2: (q: Q) => q.b2, diff: (q: Q) => q.X - q.Y };
const slopeOf = ([n, d]: Pt): string => over(n, d);
const eq = ([n, d]: Pt, b: number): string => `y = ${d === 1 ? lin(n, b) : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}x${b === 0 ? "" : ` ${sgn(b)} ${Math.abs(b)}`}`}`;
const figSystem = figure({
  skill: "U2.S4", variant: "figSystem", level: 4, steps: 3, closer: "value", errs: sysE,
  draw: (r) => { const M: Pt[] = [[-1, 1], [1, 1], [1, 2], [-1, 2], [2, 1], [-2, 1], [3, 2], [-3, 2]]; return { m1: r.pick(M), m2: r.pick(M), X: r.pick([-14, -12, -10, -8, 8, 10, 12, 14]), b1: r.int(-5, 5), n: r.int(0, 1) }; },
  fixed: { m1: [1, 2], m2: [1, 1], X: 10, b1: 3, n: 0 },
  item: (q) => {
    const [a, b] = [q.m1[0] / q.m1[1], q.m2[0] / q.m2[1]], Y = a * q.X + q.b1, b2 = Y - b * q.X;
    if (a === b || !Number.isInteger(Y) || Math.abs(b2) > 5 || q.b1 === 0 || b2 === 0 || Math.abs(Y) > 16 || Y === 0) return null;
    Object.assign(q, { Y, b2 });
    const on = (m: number, k: number): Pt[] => [-6, -4, -2, 0, 2, 4, 6].map((x): Pt => [x, m * x + k]).filter(([, y]) => Math.abs(y) <= 5);
    const [P, S] = [on(a, q.b1), on(b, b2)];
    if (P.length < 2 || S.length < 2) return null;
    const pts = [P[0]!, P[P.length - 1]!, S[0]!, S[S.length - 1]!];
    // Room for the line names: marked points stay clear of each other.
    if (pts.some((u, i) => pts.some((v, j) => j > i && Math.hypot(u[0] - v[0], u[1] - v[1]) < 2.2))) return null;
    const far = (u: Pt, v: Pt): Pt => (Math.abs(u[1]) + Math.abs(u[0]) > Math.abs(v[1]) + Math.abs(v[0]) ? u : v);
    const [A, B] = [far(pts[0]!, pts[1]!), far(pts[2]!, pts[3]!)];
    if (Math.abs(A[1]) < 2 || Math.abs(B[1]) < 2 || Math.abs(A[0]) < 2 || Math.abs(B[0]) < 2) return null;
    if (onNumbers([A[0] + 0.6 * Math.sign(a), A[1]], false) || onNumbers([B[0] + 0.6 * Math.sign(b), B[1]], false)) return null;
    const [l, m] = q.n ? ["j", "k"] : ["p", "q"];
    return {
      key: Y,
      stem: `Lines $${l}$ and $${m}$ are shown ${inPlane}. The lines meet at the point $(a, b)$, which is outside the part of the plane that is shown. What is the value of $b$?`,
      visual: graph({ ...PLANE, curves: [{ kind: "line", m: a, b: q.b1 }, { kind: "line", m: b, b: b2, tone: "secondary" }], points: pts, labels: [[A[0], A[1], l, 13 * (a > 0 ? 1 : -1), 16], [B[0], B[1], m, 13 * (b > 0 ? 1 : -1), 16]], alt: `Line ${l} passes through ${say(pts[0]!)} and ${say(pts[1]!)}. Line ${m} passes through ${say(pts[2]!)} and ${say(pts[3]!)}.` }),
      sol: [["Write the equation of each line from its slope and $y$-intercept.", `${eq(q.m1, q.b1)}, \\quad ${eq(q.m2, b2)}`], ["Set the two expressions equal and solve for $x$.", `${eq(q.m1, q.b1).slice(4)} = ${eq(q.m2, b2).slice(4)} \\quad\\Rightarrow\\quad x = ${q.X}`], ["Put that value into either equation to find $y$, which is $b$.", `${q.m1[1] === 1 ? by(q.m1[0], `(${q.X})`) : `${slopeOf(q.m1)}(${q.X})`} ${sgn(q.b1)} ${Math.abs(q.b1)} = ${Y}`]],
      hints: ["Read each $y$-intercept, and use the marked points to find each slope.", `Line $${l}$ crosses the $y$-axis at ${q.b1}, and line $${m}$ crosses it at ${b2}. Write both equations. Which value of $x$ makes them equal?`],
      wrong: [["other", "system_target_combination_missed", "stop-early", "Found $a$, the first coordinate, and stopped."], ["neg", "slope_perpendicular_sign", "sign-slip", "Lost a negative sign."], ["sum", "system_target_combination_missed", "wrong-operation", "Added the two coordinates."], ["b1", "answered_intermediate_value", "read-input", `Gave the $y$-intercept of line $${l}$.`], ["b2", "answered_intermediate_value", "read-input", `Gave the $y$-intercept of line $${m}$.`], ["diff", "system_target_combination_missed", "wrong-base", "Subtracted the coordinates."]]
    };
  },
  read: (d) => { const [a, b, c, e] = d.points as Pt[]; for (let x = -30; x <= 30; x++) if (Math.abs(lineAt(a!, b!, x) - lineAt(c!, e!, x)) < 1e-9) return lineAt(a!, b!, x); return null; }
});

/* ---------- U3.S3 · a parabola from its vertex and one more point ---------- */
const parE = { noA: (q: Q) => (q.x - q.h) ** 2 + q.k, sign: (q: Q) => q.a * (q.x + q.h) ** 2 + q.k, noK: (q: Q) => q.a * (q.x - q.h) ** 2, line: (q: Q) => q.a * (q.x - q.h) + q.k, neg: (q: Q) => -q.a * (q.x - q.h) ** 2 + q.k };
const figParabola = figure({
  skill: "U3.S3", variant: "figParabola", level: 4, steps: 3, closer: "value", errs: parE,
  draw: (r) => ({ a: r.pick([-3, -2, -1, 1, 2, 3]), h: r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), k: r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), e: r.pick([-2, -1, 1, 2]), x: r.int(-7, 7) }),
  fixed: { a: 2, h: 1, k: -4, e: 1, x: 5 },
  item: (q) => {
    const y1 = q.a * q.e ** 2 + q.k, d = q.x - q.h, key = q.a * d * d + q.k;
    if (Math.abs(y1) > 6 || y1 === 0 || Math.abs(d) < 3 || Math.abs(d) > 6 || q.x === 0 || Math.abs(key) < 7) return null;
    return {
      key,
      stem: `The graph of the quadratic function $f$ is shown ${inPlane}. The vertex and one other point of the graph are marked, and their coordinates are integers. What is the value of $f(${q.x})$?`,
      visual: graph({ ...PLANE, curves: [{ kind: "parabola", a: q.a, h: q.h, k: q.k }], points: [[q.h, q.k], [q.h + q.e, y1]], alt: `A parabola that opens ${q.a > 0 ? "up" : "down"} with its vertex at ${say([q.h, q.k])}. It also passes through ${say([q.h + q.e, y1])}.` }),
      sol: [["Write the function in vertex form from the marked vertex.", `f(x) = a(${xm(q.h)})^2 ${sgn(q.k)} ${Math.abs(q.k)}`], ["Use the other marked point to find $a$.", `a = \\frac{${minus(y1, q.k)}}{(${minus(q.h + q.e, q.h)})^2} = ${q.a}`], [`Put in $x = ${q.x}$.`, `${by(q.a, `(${minus(q.x, q.h)})^2`)} ${sgn(q.k)} ${Math.abs(q.k)} = ${key}`]],
      hints: ["Start with vertex form, $f(x) = a(x - h)^2 + k$.", `The vertex is $${p2([q.h, q.k])}$, and the other point is $${p2([q.h + q.e, y1])}$. Put both into the form to find $a$.`],
      wrong: [["noA", "vertex_form_sign_flip", "overgeneralize", "Assumed $a = 1$ and did not use the second point."], ["sign", "vertex_form_sign_flip", "sign-slip", "Used $x + h$ instead of $x - h$."], ["noK", "answered_intermediate_value", "missing-term", "Left out the $y$-coordinate of the vertex."], ["line", "vertex_form_sign_flip", "not-powered", "Multiplied by the distance from the vertex without squaring it."], ["neg", "vertex_form_sign_flip", "wrong-operation", "Opened the parabola the wrong way."]]
    };
  },
  read: (d, q) => { const [[h, k], [x, y]] = d.points; return ((y - k) / (x - h) ** 2) * (q.x - h) ** 2 + k; }
});

/* ---------- U3.S4 · cubic graphs ---------- */
const TOPS = [5, 10, 20, 25, 40, 50, 60, 80, 100];
/** A window where the turn between the zeros of a(x - r)^2(x - s) is easy to see. With `yInt` it also holds the y-intercept. */
const cubicWindow = (a: number, r: number, s: number, yInt: boolean): Q | null => {
  const f = (x: number): number => a * (x - r) ** 2 * (x - s), turn = Math.abs(f((r + 2 * s) / 3)), most = Math.max(turn, yInt ? Math.abs(f(0)) : 0);
  const top = TOPS.find((t) => t >= most * 1.25);
  return top === undefined || turn < top * (yInt ? 0.3 : 0.4) ? null : { window: [-6, 6, -top, top], grid: [1, top / 5], numbers: [2, (top / 5) * 2] };
};
const cube = (neg: boolean, r: number, s: number, e = "^2", f = ""): string => `${neg ? "-" : ""}(${xm(r)})${e}(${xm(s)})${f}`;
const facE = { signs: (q: Q) => cube(q.neg, -q.r, -q.s), swap: (q: Q) => cube(q.neg, q.r, q.s, "", "^2"), lead: (q: Q) => cube(!q.neg, q.r, q.s), once: (q: Q) => cube(q.neg, q.r, q.s, ""), both: (q: Q) => cube(q.neg, -q.r, -q.s, "", "^2") };
const nz = [-4, -3, -2, -1, 1, 2, 3, 4];
const figFactors = figure({
  skill: "U3.S4", variant: "figFactors", level: 4, steps: 2, closer: "could", errs: facE,
  draw: (r) => ({ r: r.pick(nz), s: r.pick(nz), neg: r.int(0, 1) === 1 }),
  fixed: { r: -2, s: 3, neg: false },
  item: (q) => {
    const w = Math.abs(q.r - q.s) < 2 || q.r === -q.s ? null : cubicWindow(q.neg ? -1 : 1, q.r, q.s, false);
    return w && {
      key: cube(q.neg, q.r, q.s),
      stem: `The graph of the polynomial function $y = p(x)$ is shown ${inPlane}. Which of the following could be $p(x)$?`,
      visual: graph({ ...w, curves: [{ kind: "touch", a: q.neg ? -1 : 1, r: q.r, s: q.s }], points: [[q.r, 0], [q.s, 0]], alt: `A curve that touches the x-axis at ${shown(q.r)} without crossing it, and crosses the x-axis at ${shown(q.s)}. It ${q.neg ? "falls" : "rises"} at the far right.` }),
      sol: [[`The graph touches the $x$-axis at $${q.r}$, so that factor is squared. It crosses at $${q.s}$, so that factor is not.`, `(${xm(q.r)})^2(${xm(q.s)})`], [`The graph ${q.neg ? "falls" : "rises"} at the far right, so the leading coefficient is ${q.neg ? "negative" : "positive"}.`, cube(q.neg, q.r, q.s)]],
      hints: ["Which numbers on the $x$-axis are zeros of the polynomial?", `The graph meets the $x$-axis at ${Math.min(q.r, q.s)} and ${Math.max(q.r, q.s)}. At which one does it touch and turn back? That factor is squared.`],
      wrong: [["signs", "factor_theorem_sign", "sign-slip", "Used the wrong signs. A zero at $c$ gives the factor $x - c$."], ["swap", "factor_theorem_sign", "wrong-side", "Squared the factor where the graph crosses, not where it touches."], ["lead", "factor_theorem_sign", "inverted", "Used the wrong sign in front. Check the far right side of the graph."], ["once", "factor_theorem_sign", "missing-term", "Left out the square where the graph touches the axis."], ["both", "factor_theorem_sign", "wrong-operation", "Used the wrong signs and squared the wrong factor."]]
    };
  },
  // The curve is drawn from these zeros, so reading them back reads the picture.
  read: (d) => { const [c] = d.curves; return cube(c.a < 0, c.r, c.s); }
});

const leadE = { neg: (q: Q) => -q.a, one: () => 1, noSq: (q: Q) => whole(q.a * Math.abs(q.r)), yint: (q: Q) => -q.a * q.r * q.r * q.s, swap: (q: Q) => whole((q.a * q.r) / q.s), noS: (q: Q) => -q.a * q.s };
const figLead = figure({
  skill: "U3.S4", variant: "figLead", level: 5, steps: 3, closer: "value", errs: leadE,
  draw: (r) => ({ a: r.pick([-4, -3, -2, 2, 3, 4]), r: r.pick(nz), s: r.pick(nz) }),
  fixed: { a: 2, r: -2, s: 3 },
  item: (q) => {
    const Y = -q.a * q.r * q.r * q.s, w = Math.abs(q.r - q.s) < 2 ? null : cubicWindow(q.a, q.r, q.s, true);
    if (!w || Math.abs(Y) < w.window[3] * 0.2 || Math.abs(Y) > w.window[3] * 0.8) return null;
    // The label goes above or below the point, on the side where the curve leaves room.
    const px = 137 / w.window[3], gap = Array.from({ length: 25 }, (_, i) => i / 10 + 0.3).map((x) => (q.a * (x - q.r) ** 2 * (x - q.s) - Y) * px);
    const dy = gap.every((g) => g < 2 || g > 26) ? -6 : gap.every((g) => g > -2 || g < -26) ? 20 : null;
    if (dy === null || (Y < 0 ? -Y * px < (dy < 0 ? 48 : 20) : dy > 0 && Y * px < 24)) return null;
    const f0 = `(${minus(0, q.r)})^2(${minus(0, q.s)})`;
    return {
      key: q.a,
      stem: `The graph of $p(x) = a(x - r)^2(x - s)$ is shown ${inPlane}, where $a$, $r$ and $s$ are constants. The graph crosses the $y$-axis at the labeled point. What is the value of $a$?`,
      visual: graph({ ...w, curves: [{ kind: "touch", a: q.a, r: q.r, s: q.s }], points: [[0, Y], [q.r, 0], [q.s, 0]], labels: [[0, Y, say([0, Y]), 9, dy, "start"]], alt: `A curve that touches the x-axis at ${shown(q.r)}, crosses it at ${shown(q.s)}, and crosses the y-axis at ${say([0, Y])}.` }),
      sol: [["The factor that is squared goes with the zero where the graph touches the axis.", `r = ${q.r}, \\quad s = ${q.s}`], ["Put in the labeled point.", `${Y} = a${f0}`], ["Simplify and solve for $a$.", `a = \\frac{${Y}}{${-q.r * q.r * q.s}} = ${q.a}`]],
      hints: ["Find $r$ where the graph touches the $x$-axis and $s$ where it crosses.", `The graph touches the axis at ${q.r} and crosses at ${q.s}. Put those in for $r$ and $s$, and use the point $(0, ${Y})$.`],
      wrong: [["neg", "factor_theorem_sign", "sign-slip", "Lost the negative sign when putting in $x = 0$."], ["one", "factor_theorem_sign", "overgeneralize", "Assumed the leading coefficient is 1 and did not use the labeled point."], ["noSq", "factor_theorem_sign", "not-powered", "Forgot to square the first factor."], ["yint", "answered_intermediate_value", "read-input", "Gave the $y$-intercept."], ["swap", "factor_theorem_sign", "wrong-side", "Squared the factor for the zero where the graph crosses."], ["noS", "answered_intermediate_value", "missing-term", "Left out one of the factors."]]
    };
  },
  read: (d) => { const [c] = d.curves, [[, y]] = d.points; return exact(y, -c.r * c.r * c.s); }
});

/* ---------- U4.S2, U4.S3 · values, inverses, shifts and rates from a graph ---------- */
const path = (pts: readonly Pt[]): string => `The graph joins the marked points ${pts.map(say).join(", ")} in order.`;
const drawn = (pts: readonly Pt[], alt: string, window: Q = PLANE): VisualSpec => graph({ ...window, curves: [{ kind: "poly", pts }], points: pts, alt });
/** Sorted distinct whole numbers. */
const climb = (r: { int(a: number, b: number): number }, n: number, lo: number, hi: number): number[] => { const s = new Set<number>(); for (let i = 0; i < 100 && s.size < n; i++) s.add(r.int(lo, hi)); return [...s].sort((a, b) => a - b); };
const at = (q: Q, x: number): number | null => { const y = pathAt(q.pts, x); return y === null ? null : whole(y); };
const back = (q: Q, y: number): number => q.pts.find((p: Pt) => p[1] === y)?.[0] ?? NaN;
const comb = (a: number | null, b: number | null, f: (a: number, b: number) => number): number | null => (a === null || b === null ? null : f(a, b));

const invE = { fwd: (q: Q) => comb(at(q, q.u), at(q, q.v), (a, b) => a + b), one: (q: Q) => back(q, q.u), two: (q: Q) => back(q, q.v), diff: (q: Q) => back(q, q.u) - back(q, q.v), given: (q: Q) => q.u + q.v, neg: (q: Q) => -(back(q, q.u) + back(q, q.v)) };
const figInverse = figure({
  skill: "U4.S2", variant: "figInverse", level: 3, steps: 2, closer: "value", errs: invE,
  draw: (r) => { const xs = climb(r, 5, -7, 7), ys = climb(r, 5, -6, 6); if (r.int(0, 1)) ys.reverse(); const pts = xs.map((x, i) => [x, ys[i] ?? 0]); const i = r.int(0, 4), j = r.int(0, 4); return { pts, u: pts[i]?.[1] ?? 0, v: pts[j]?.[1] ?? 0 }; },
  fixed: { pts: [[-6, -4], [-3, -1], [1, 2], [2, 4], [6, 5]], u: -1, v: 4 },
  item: (q) => {
    if (q.pts.length < 5 || q.u === q.v || q.pts.some((p: Pt) => p[0] === p[1])) return null;
    const [a, b] = [back(q, q.u), back(q, q.v)];
    if (a === 0 || b === 0) return null;
    return {
      key: a + b,
      stem: `The function $f$ has an inverse. The graph of $y = f(x)$ is shown ${inPlane}, and the marked points have integer coordinates. What is the value of $f^{-1}(${q.u}) + f^{-1}(${q.v})$?`,
      visual: drawn(q.pts, path(q.pts)),
      sol: [["The inverse undoes $f$, so find the marked point with each $y$-coordinate and read its $x$-coordinate.", `f^{-1}(${q.u}) = ${a}, \\quad f^{-1}(${q.v}) = ${b}`], ["Add the two values.", `${plus(a, b)} = ${a + b}`]],
      hints: [`$f^{-1}(${q.u})$ is the input that makes $f$ equal ${q.u}.`, `Find the marked point with a $y$-coordinate of ${q.u}. What is its $x$-coordinate? Then do the same for ${q.v}.`],
      wrong: [["fwd", "inverse_swap_missed", "inverted", "Read $f$ at each number instead of its inverse."], ["one", "answered_intermediate_value", "stop-early", "Found only the first value."], ["two", "answered_intermediate_value", "missing-term", "Found only the second value."], ["diff", "wrong_target_quantity", "wrong-operation", "Subtracted the two values."], ["given", "wrong_target_quantity", "read-input", "Added the numbers in the question."], ["neg", "inverse_swap_missed", "sign-slip", "Lost a negative sign when reading the graph."]]
    };
  },
  read: (d, q) => { const x = (y: number): number => d.points.find((p: Pt) => p[1] === y)?.[0]; return x(q.u) + x(q.v); }
});

const bends = (r: { int(a: number, b: number): number }): Pt[] => climb(r, 5, -7, 7).map((x): Pt => [x, r.int(-5, 6)]);
/** A graph worth reading: it goes up and down, and no two neighbors are level. */
const lively = (pts: Pt[]): boolean => pts.length === 5 && pts.every((p, i) => i === 0 || p[1] !== pts[i - 1]![1]) && pts.some((p, i) => i > 1 && (p[1] - pts[i - 1]![1]) * (pts[i - 1]![1] - pts[i - 2]![1]) < 0);
const avgE = { rise: (q: Q) => q.y2 - q.y1, flip: (q: Q) => R(q.x2 - q.x1, q.y2 - q.y1), neg: (q: Q) => R(q.y1 - q.y2, q.x2 - q.x1), mean: (q: Q) => R(q.y1 + q.y2, 2), last: (q: Q) => q.y2, noNeg: (q: Q) => (q.x1 < 0 && q.x2 + q.x1 !== 0 ? R(q.y2 - q.y1, Math.abs(q.x2 + q.x1)) : null) };
const figRate = figure({
  skill: "U4.S3", variant: "figRate", level: 4, steps: 3, closer: "what", errs: avgE,
  draw: (r) => { const pts = bends(r), i = r.int(0, 2), j = r.int(i + 2, 4); return { pts, x1: pts[i]?.[0] ?? 0, y1: pts[i]?.[1] ?? 0, x2: pts[j]?.[0] ?? 0, y2: pts[j]?.[1] ?? 0 }; },
  fixed: { pts: [[-6, -2], [-3, 4], [0, 1], [3, 5], [6, 2]], x1: -3, y1: 4, x2: 6, y2: 2 },
  item: (q) => {
    const [dy, dx] = [q.y2 - q.y1, q.x2 - q.x1];
    if (!lively(q.pts) || dy === 0 || dx < 3 || Math.abs(dy) === dx) return null;
    const key = R(dy, dx);
    return {
      key,
      stem: `The graph of $y = f(x)$ is shown ${inPlane}, and the marked points have integer coordinates. What is the average rate of change of $f$ over the interval from $x = ${q.x1}$ to $x = ${q.x2}$?`,
      visual: drawn(q.pts, path(q.pts)),
      sol: [["Read the graph at both ends of the interval.", `f(${q.x1}) = ${q.y1}, \\quad f(${q.x2}) = ${q.y2}`], ["Find the change in $y$ and the change in $x$.", `${minus(q.y2, q.y1)} = ${dy}, \\quad ${minus(q.x2, q.x1)} = ${dx}`], ["Divide.", `\\frac{${dy}}{${dx}}${gcd(dy, dx) > 1 || dy < 0 ? ` = ${ident(key)}` : ""}`]],
      hints: ["Only the two ends of the interval matter. Read the graph at each one.", `The heights at the two ends are ${q.y1} and ${q.y2}. How much does $y$ change while $x$ goes from ${q.x1} to ${q.x2}?`],
      wrong: [["rise", "rate_of_change_vs_value", "stop-early", "Found the change in $y$ and did not divide."], ["flip", "rate_of_change_vs_value", "inverted", "Divided the change in $x$ by the change in $y$."], ["neg", "rate_of_change_vs_value", "sign-slip", "Subtracted in a different order on the top and the bottom."], ["mean", "rate_of_change_vs_value", "wrong-operation", "Found the average of the two $y$-values."], ["last", "rate_of_change_vs_value", "read-input", `Gave the height of the graph at $x = ${q.x2}$.`], ["noNeg", "distribute_negative_dropped", "missing-term", "Lost the negative sign in the change in $x$."]]
    };
  },
  read: (d, q) => R(pathAt(d.points, q.x2)! - pathAt(d.points, q.x1)!, q.x2 - q.x1)
});

const shiftE = { wrongWay: (q: Q) => comb(at(q, q.x + q.h), q.k, (a, b) => a + b), none: (q: Q) => comb(at(q, q.x), q.k, (a, b) => a + b), stop: (q: Q) => at(q, q.x - q.h), down: (q: Q) => comb(at(q, q.x - q.h), q.k, (a, b) => a - b), input: (q: Q) => q.x - q.h + q.k };
const figShift = figure({
  skill: "U4.S3", variant: "figShift", level: 4, steps: 3, closer: "value", errs: shiftE,
  draw: (r) => ({ pts: bends(r), h: r.pick([-4, -3, -2, 2, 3, 4]), k: r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), x: r.int(-5, 5) }),
  fixed: { pts: [[-6, -2], [-2, 4], [1, 1], [3, 2], [5, 3]], h: 2, k: 3, x: 3 },
  item: (q) => {
    const x0 = q.x - q.h, y = at(q, x0);
    if (!lively(q.pts) || y === null || q.x === 0 || shiftE.wrongWay(q) === null) return null;
    const inner = plus(q.x, -q.h);
    return {
      key: y + q.k,
      stem: `The graph of $y = f(x)$ is shown ${inPlane}, and the marked points have integer coordinates. The function $g$ is defined by $g(x) = f(${xm(q.h)}) ${sgn(q.k)} ${Math.abs(q.k)}$. What is the value of $g(${q.x})$?`,
      visual: drawn(q.pts, path(q.pts)),
      sol: [["Find the input for $f$.", `${inner} = ${x0}`], ["Read the graph at that input.", `f(${x0}) = ${y}`], [`${q.k > 0 ? "Add" : "Subtract"} ${Math.abs(q.k)}.`, `${plus(y, q.k)} = ${y + q.k}`]],
      hints: [`Replace $x$ with ${q.x} in the rule for $g$. What input does $f$ get?`, `Work out $${inner}$ first. Read the height of the graph there, and then ${q.k > 0 ? 'add' : 'subtract'} ${Math.abs(q.k)}.`],
      wrong: [["wrongWay", "transformation_direction_flip", "sign-slip", `Read the graph at $x = ${q.x + q.h}$, which moves the wrong way.`], ["none", "transformation_direction_flip", "missing-term", `Read the graph at $x = ${q.x}$ and ignored the change inside the parentheses.`], ["stop", "answered_intermediate_value", "stop-early", "Read the graph and left out the last step."], ["down", "transformation_direction_flip", "wrong-operation", `${q.k > 0 ? "Subtracted" : "Added"} ${Math.abs(q.k)} instead of ${q.k > 0 ? "adding" : "subtracting"} it.`], ["input", "rate_of_change_vs_value", "read-input", "Used the input in place of the height of the graph."]]
    };
  },
  read: (d, q) => { const y = pathAt(d.points, q.x - q.h); return y === null ? null : y + q.k; }
});

const symE = { same: (q: Q) => (q.odd ? 1 : -1) * at(q, q.x)!, input: (q: Q) => -q.x, pos: (q: Q) => q.x, zero: () => 0, twice: (q: Q) => (q.odd ? -2 : 2) * at(q, q.x)! };
const figSymmetry = figure({
  skill: "U4.S3", variant: "figSymmetry", level: 2, steps: 2, closer: "value", errs: symE,
  draw: (r) => ({ pts: [[0, 0], ...climb(r, 3, 1, 7).map((x) => [x, r.int(-6, 6)])], x: r.int(1, 7), odd: r.int(0, 2) > 0 }),
  fixed: { pts: [[0, 0], [2, 4], [4, 5], [7, -2]], x: 4, odd: true },
  item: (q) => {
    const y = at(q, q.x);
    if (q.pts.length < 4 || !y || Math.abs(y) === q.x || q.pts.some((p: Pt, i: number) => i > 0 && p[1] === q.pts[i - 1][1]) || !q.pts.some((p: Pt) => p[0] === q.x)) return null;
    const kind = q.odd ? "odd" : "even";
    return {
      key: q.odd ? -y : y,
      stem: `The function $f$ is ${kind}. The part of the graph of $y = f(x)$ where $x \\ge 0$ is shown ${inPlane}. What is the value of $f(${-q.x})$?`,
      visual: drawn(q.pts, `${path(q.pts)} Nothing is drawn to the left of the y-axis.`),
      sol: [[`Read the graph at the opposite input, $x = ${q.x}$.`, `f(${q.x}) = ${y}`], [q.odd ? "For an odd function, opposite inputs give opposite outputs." : "For an even function, opposite inputs give the same output.", `f(${-q.x}) = ${q.odd ? -y : y}`]],
      hints: [`What can you read from the graph that is related to $x = ${-q.x}$?`, `Read the height of the graph at $x = ${q.x}$. When $f$ is ${kind}, how is $f(${-q.x})$ related to $f(${q.x})$?`],
      wrong: [["same", "transformation_direction_flip", "sign-slip", q.odd ? "Used the rule for an even function." : "Used the rule for an odd function."], ["input", "rate_of_change_vs_value", "read-input", "Gave the input instead of the output."], ["pos", "rate_of_change_vs_value", "wrong-side", "Gave the opposite of the input."], ["zero", "transformation_direction_flip", "overgeneralize", "Assumed the function is 0 where the graph is not drawn."], ["twice", "wrong_target_quantity", "wrong-operation", "Doubled the output. It should be used only once."]]
    };
  },
  read: (d, q) => { const y = pathAt(d.points, q.x); return y === null ? null : q.odd ? -y : y; }
});

/* ---------- U4.S4 · an exponential graph ---------- */
const expE = { line: (q: Q) => q.a + q.n * (q.a * q.b - q.a), noA: (q: Q) => q.b ** q.n, times: (q: Q) => q.a * q.b * q.n, less: (q: Q) => q.a * q.b ** (q.n - 1), more: (q: Q) => q.a * q.b ** (q.n + 1), add: (q: Q) => q.a + q.b ** q.n, twice: (q: Q) => q.a * q.b ** q.n + q.a };
const figExp = figure({
  skill: "U4.S4", variant: "figExp", level: 4, steps: 3, closer: "value", errs: expE,
  draw: (r) => ({ a: r.int(1, 6), b: r.pick([2, 3, 4]), n: r.int(3, 6), c: r.int(0, 1) }),
  fixed: { a: 3, b: 2, n: 5, c: 0 },
  item: (q) => {
    const y1 = q.a * q.b, key = q.a * q.b ** q.n;
    if (y1 > 12 || key > 1000 || key <= 13) return null;
    const f = q.c ? "g" : "f", top = y1 > 6 ? 14 : 8;
    return {
      key,
      stem: `The function $${f}$ is defined by $${f}(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. The graph of $y = ${f}(x)$ is shown ${inPlane} and passes through the two marked points. What is the value of $${f}(${q.n})$?`,
      visual: graph({ window: [-4, 4, 0, top], grid: [1, 1], numbers: [1, 2], curves: [{ kind: "exp", a: q.a, b: q.b }], points: [[0, q.a], [1, y1]], alt: `A rising curve through the marked points (0, ${q.a}) and (1, ${y1}).` }),
      sol: [["The graph meets the $y$-axis at $a$.", `a = ${q.a}`], ["Divide the two marked heights to find $b$.", `b = ${y1} \\div ${q.a} = ${q.b}`], [`Put in $x = ${q.n}$.`, `${q.a} \\cdot ${q.b}^${q.n} = ${key}`]],
      hints: ["What does $a \\cdot b^x$ equal when $x = 0$?", `The marked points are at heights ${q.a} and ${y1}. What do you multiply by to get from the first to the second?`],
      wrong: [["line", "growth_factor_vs_rate", "wrong-operation", "Added the same amount each time instead of multiplying."], ["noA", "answered_intermediate_value", "missing-term", "Left out the starting value $a$."], ["times", "exponent_period_mult_vs_div", "overgeneralize", "Multiplied by the exponent instead of raising to a power."], ["less", "sequence_term_slip", "off-by-one", "Used one factor of $b$ too few."], ["more", "sequence_term_slip", "off-by-one", "Used one factor of $b$ too many."], ["add", "growth_factor_vs_rate", "rule-almost-right", "Added $a$ instead of multiplying by it."], ["twice", "growth_factor_vs_rate", "sign-slip", "Multiplied by $a$ and then added it again."]]
    };
  },
  read: (d, q) => { const [[, a], [, b]] = d.points; return a * (b / a) ** q.n; }
});

/* ---------- U4.S5 · a step graph ---------- */
const stepAt = (q: Q, n: number): number => (q.i + q.j * (n - 1)) * q.box;
const stepE = { edge: (q: Q) => stepAt(q, q.a + 1) + stepAt(q, q.b + 1), floor: (q: Q) => stepAt(q, q.a) + stepAt(q, q.b), one: (q: Q) => stepAt(q, q.b + 1), diff: (q: Q) => above0(Math.abs(stepAt(q, q.b + 1) - stepAt(q, q.a))), first: (q: Q) => stepAt(q, q.a), late: (q: Q) => (q.b < 4 ? stepAt(q, q.a) + stepAt(q, q.b + 2) : null), same: (q: Q) => 2 * stepAt(q, q.b + 1) };
const PARK = [["park in a garage", "parks", "park"], ["rent a scooter", "rents a scooter", "rent"], ["use a skating rink", "skates", "skate"], ["rent a paddle boat", "rents a boat", "rent"]] as const;
const figStep = figure({
  skill: "U4.S5", variant: "figStep", level: 4, steps: 3, closer: "what", modeling: true, errs: stepE,
  draw: (r) => ({ c: r.int(0, 3), box: r.pick([1, 2]), i: r.int(2, 6), j: r.int(1, 3), a: r.int(1, 4), b: r.int(1, 4), m: r.pick([10, 15, 20, 30, 40, 45]) }),
  fixed: { c: 0, box: 2, i: 3, j: 1, a: 2, b: 3, m: 30 },
  item: (q) => {
    const top = 2 * Math.ceil((q.i + 4 * q.j + 1) / 2) * q.box, h = (n: number): string => `${n} ${n === 1 ? "hour" : "hours"}`;
    if (q.a === q.b || top > 16 * q.box) return null;
    const [to, does] = PARK[q.c]!, A = stepAt(q, q.a), B = stepAt(q, q.b + 1), hours = [1, 2, 3, 4, 5];
    return {
      key: A + B,
      stem: `The graph shows the cost, in dollars, to ${to} for up to 5 hours. Ana ${does} for exactly ${h(q.a)}, and Ben ${does} for ${h(q.b)} and ${q.m} minutes. What is the total cost, in dollars, for Ana and Ben?`,
      visual: graph({ window: [0, 5, 0, top], grid: [1, q.box], numbers: [1, 2 * q.box], xTitle: "Time (hours)", yTitle: "Cost (dollars)", curves: hours.map((n) => ({ kind: "poly", pts: [[n - 1, stepAt(q, n)], [n, stepAt(q, n)]] })), points: hours.map((n) => [n, stepAt(q, n)]), open: hours.map((n) => [n - 1, stepAt(q, n)]), alt: `A step graph. ${hours.map((n) => `From ${n - 1} to ${n} hours the height is ${stepAt(q, n)}`).join(". ")}. Each step has an open dot at its left end and a filled dot at its right end.` }),
      sol: [[`At exactly ${h(q.a)}, use the filled dot.`, `${A}`], [`${h(q.b)} and ${q.m} minutes is between ${q.b} and ${q.b + 1} hours.`, `${B}`], ["Add the two costs.", `${A} + ${B} = ${A + B}`]],
      hints: [`Two dots sit above ${q.a}. Which one counts, the filled dot or the open dot?`, `Ben's time, ${h(q.b)} and ${q.m} minutes, is past ${h(q.b)} but not yet ${h(q.b + 1)}. Which step is above it?`],
      wrong: [["edge", "domain_exclusion_forgotten", "rule-almost-right", `Used the open dot at ${h(q.a)}. The filled dot shows the cost.`], ["floor", "sequence_term_slip", "off-by-one", `Ignored the extra ${q.m} minutes.`], ["one", "answered_intermediate_value", "stop-early", "Found only Ben's cost."], ["first", "answered_intermediate_value", "missing-term", "Found only Ana's cost."], ["diff", "wrong_target_quantity", "wrong-operation", "Subtracted the two costs."], ["late", "sequence_term_slip", "wrong-side", "Read one step too far to the right for Ben."], ["same", "wrong_target_quantity", "read-input", "Used Ben's cost for both people."]]
    };
  },
  read: (d, q) => { const on = (t: number): number => { const n = Math.ceil(t); return d.points[n - 1][1]; }; return on(q.a) + on(q.b + q.m / 60); }
});

/* ---------- U5.S6 · points, circles and triangles on a grid ---------- */
const STEPS: Pt[] = [[3, 4], [4, 3], [6, 8], [8, 6], [12, 5], [5, 12]];
const distE = { add: (q: Q) => q.dx + q.dy, sq: (q: Q) => q.dx ** 2 + q.dy ** 2, wide: (q: Q) => q.dx, high: (q: Q) => q.dy, diff: (q: Q) => above0(Math.abs(q.dy - q.dx)), near: (q: Q) => Math.max(q.dx, q.dy) };
const figDistance = figure({
  skill: "U5.S6", variant: "figDistance", level: 3, steps: 3, closer: "what", most: 5, errs: distE,
  draw: (r) => { const [dx, dy] = r.pick(STEPS); return { dx, dy, x: r.int(-7, 3), y: r.int(-6, 5), up: r.pick([-1, 1]), n: r.int(0, 2) }; },
  fixed: { dx: 8, dy: 6, x: -4, y: -3, up: 1, n: 0 },
  item: (q) => {
    const a: Pt = [q.x, q.y], b: Pt = [q.x + q.dx, q.y + q.up * q.dy], c = Math.hypot(q.dx, q.dy);
    if (b[0] > 7 || Math.abs(b[1]) > 6 || [a, b].some((p) => Math.abs(p[0]) < 1 || Math.abs(p[1]) < 1) || onNumbers(a, q.up < 0) || onNumbers(b, q.up > 0)) return null;
    const [A, B] = [["A", "B"], ["P", "Q"], ["R", "S"]][q.n]!;
    return {
      key: c,
      stem: `Points $${A}$ and $${B}$ are shown ${inPlane}. What is the distance, in coordinate units, between $${A}$ and $${B}$?`,
      visual: graph({ ...PLANE, points: [a, b], labels: [[a[0], a[1], A, 0, q.up > 0 ? 24 : -10], [b[0], b[1], B, 0, q.up > 0 ? -10 : 24]], alt: `Point ${A} is at ${say(a)} and point ${B} is at ${say(b)}.` }),
      sol: [["Read the coordinates of both points.", `${p2(a)}, \\quad ${p2(b)}`], ["Find how far apart they are across and up or down.", `${minus(b[0], a[0])} = ${q.dx}, \\quad ${minus(Math.max(a[1], b[1]), Math.min(a[1], b[1]))} = ${q.dy}`], ["Use the distance formula.", `\\sqrt{${q.dx}^2 + ${q.dy}^2} = ${c}`]],
      hints: ["Read the coordinates of each point first.", `The points are $${p2(a)}$ and $${p2(b)}$. How far apart are they across, and how far up or down? Those are the legs of a right triangle.`],
      wrong: [["add", "distance_formula_sign", "wrong-operation", "Added the two distances instead of using the distance formula."], ["sq", "distance_formula_sign", "stop-early", "Forgot to take the square root."], ["wide", "distance_formula_sign", "missing-term", "Used only the distance across."], ["high", "distance_formula_sign", "read-input", "Used only the distance up or down."], ["diff", "distance_formula_sign", "sign-slip", "Subtracted the two distances."]]
    };
  },
  read: (d) => { const [[a, b], [c, e]] = d.points; return Math.sqrt((c - a) ** 2 + (e - b) ** 2); }
});

const circ = (h: number, k: number, r: number | string): string => `${sq(h, "x")} + ${sq(k, "y")} = ${r}`;
const sq = (h: number, v: string): string => `(${xm(h, v)})^2`;
const cirE = { signs: (q: Q) => circ(-q.h, -q.k, q.r * q.r), noSq: (q: Q) => circ(q.h, q.k, q.r), swap: (q: Q) => circ(q.k, q.h, q.r * q.r), diam: (q: Q) => circ(q.h, q.k, 2 * q.r), both: (q: Q) => circ(-q.h, -q.k, q.r) };
const figCircle = figure({
  skill: "U5.S6", variant: "figCircle", level: 3, steps: 2, closer: "which", errs: cirE,
  draw: (r) => ({ h: r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), k: r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), r: r.int(2, 5), d: r.int(0, 1) }),
  fixed: { h: -3, k: 2, r: 4, d: 0 },
  item: (q) => {
    if (Math.abs(q.h) + q.r > 8 || Math.abs(q.k) + q.r > 6 || Math.abs(q.h) === Math.abs(q.k)) return null;
    const on: Pt = q.d ? [q.h, q.k + q.r] : [q.h + q.r, q.k];
    return {
      key: circ(q.h, q.k, q.r * q.r),
      stem: `A circle is shown ${inPlane}. The center of the circle and one point on the circle are marked, and their coordinates are integers. Which of the following is an equation of the circle?`,
      visual: graph({ ...PLANE, curves: [{ kind: "circle", h: q.h, k: q.k, r: q.r }], points: [[q.h, q.k], on], alt: `A circle with its center marked at ${say([q.h, q.k])}. The point ${say(on)} on the circle is also marked.` }),
      sol: [["Read the center and count from it to the marked point on the circle.", `(h, k) = (${q.h}, ${q.k}), \\quad r = ${q.r}`], ["Use $(x - h)^2 + (y - k)^2 = r^2$.", circ(q.h, q.k, q.r * q.r)]],
      hints: ["Find the center and the radius from the graph.", `The center is $${p2([q.h, q.k])}$. How far is it from there to the marked point? What does $x - h$ become when $h = ${q.h}$?`],
      wrong: [["signs", "vertex_form_sign_flip", "sign-slip", "Used the coordinates of the center with the wrong signs."], ["noSq", "distance_formula_sign", "not-powered", "Used the radius instead of its square."], ["swap", "distance_formula_sign", "wrong-side", "Swapped the two coordinates of the center."], ["diam", "diameter_used_as_radius", "radius-diameter", "Used the diameter instead of the radius squared."], ["both", "vertex_form_sign_flip", "missing-term", "Used the wrong signs and did not square the radius."]]
    };
  },
  read: (d) => { const [[h, k], [x, y]] = d.points; return circ(h, k, (x - h) ** 2 + (y - k) ** 2); }
});

const triE = { full: (q: Q) => q.b * q.h, add: (q: Q) => q.b + q.h, count: (q: Q) => whole(((q.b + 1) * (q.h + 1)) / 2), base: (q: Q) => q.b, quarter: (q: Q) => whole((q.b * q.h) / 4), wrongH: (q: Q) => whole((q.b * Math.abs(q.up ? q.p[1] : q.p[0])) / 2) };
const figTriangle = figure({
  skill: "U5.S6", variant: "figTriangle", level: 4, steps: 3, closer: "what", errs: triE,
  draw: (r) => ({ up: r.int(0, 1) === 1, x: r.int(-7, 2), y: r.int(-6, 1), b: r.int(3, 11), p: [r.int(-7, 7), r.int(-6, 6)] }),
  fixed: { up: true, x: -5, y: -3, b: 8, p: [1, 4] },
  item: (q) => {
    const a: Pt = [q.x, q.y], c: Pt = q.up ? [q.x + q.b, q.y] : [q.x, q.y + q.b], h = Math.abs(q.up ? q.p[1] - q.y : q.p[0] - q.x);
    q.h = h;
    if (c[0] > 7 || c[1] > 6 || h < 3 || (q.b * h) % 2 || q.p[0] === 0 || q.p[1] === 0 || q.b === h) return null;
    const pts: Pt[] = [a, c, q.p];
    const [far, base] = q.up ? [q.p[1], q.y] : [q.p[0], q.x], start = q.up ? q.x : q.y;
    return {
      key: (q.b * h) / 2,
      stem: `A triangle is shown ${inPlane}. The coordinates of its vertices are integers. What is the area, in square coordinate units, of the triangle?`,
      visual: graph({ ...PLANE, curves: [{ kind: "poly", pts: [...pts, a] }], points: pts, alt: `A triangle with vertices at ${pts.map(say).join(", ")}.` }),
      sol: [[`One side is ${q.up ? "horizontal" : "vertical"}. Use it as the base.`, `${minus(start + q.b, start)} = ${q.b}`], [`The height is the distance from that side to the third vertex, measured ${q.up ? "up or down" : "across"}.`, `${minus(Math.max(far, base), Math.min(far, base))} = ${h}`], ["Use the area formula.", `\\frac{1}{2}(${q.b})(${h}) = ${(q.b * h) / 2}`]],
      hints: [`Which side lies along a ${q.up ? "horizontal" : "vertical"} grid line?`, `The base goes from $${p2(a)}$ to $${p2(c)}$. How far is $${p2(q.p)}$ from that line, measured straight ${q.up ? 'up or down' : 'across'}?`],
      wrong: [["full", "answered_intermediate_value", "stop-early", "Multiplied the base and the height and did not take half."], ["add", "composite_area_double_count", "wrong-operation", "Added the base and the height."], ["count", "sequence_term_slip", "off-by-one", "Counted grid lines instead of the spaces between them."], ["wrongH", "distance_formula_sign", "read-input", "Used a coordinate of the third vertex as the height."], ["base", "wrong_target_quantity", "missing-term", "Gave only the length of the base."], ["quarter", "answered_intermediate_value", "rule-almost-right", "Took half of the base times the height twice."]]
    };
  },
  read: (d) => { const [[a, b], [c, e], [x, y]] = d.points; return Math.abs((c - a) * (y - b) - (x - a) * (e - b)) / 2; }
});

/* ---------- U6.S3 · a wave in context ---------- */
const WAVES = [
  { x: "Time (hours)", y: "Depth (feet)", per: "hours", h: "d", t: "t", lead: "The depth $d$, in feet, of the water at a dock $t$ hours after midnight is shown in the graph." },
  { x: "Time (seconds)", y: "Height (feet)", per: "seconds", h: "h", t: "t", lead: "The height $h$, in feet, of a point on a turning wheel after $t$ seconds is shown in the graph." },
  { x: "Time (seconds)", y: "Height (inches)", per: "seconds", h: "h", t: "t", lead: "The height $h$, in inches, of a weight on a spring after $t$ seconds is shown in the graph." },
  { x: "Time (hours)", y: "Level (meters)", per: "hours", h: "w", t: "t", lead: "The water level $w$, in meters, in a harbor after $t$ hours is shown in the graph." }
] as const;
const waveGraph = (q: Q): VisualSpec => {
  const w = WAVES[q.c]!, end = 2 * q.P, top = 2 * Math.ceil((q.D + q.A + 1) / 2);
  return graph({ window: [0, end, 0, top], grid: [1, 1], numbers: [end > 16 ? 4 : 2, 2], xTitle: w.x, yTitle: w.y, curves: [{ kind: "wave", A: q.A, D: q.D, P: q.P }], alt: `A wave that starts at height ${q.D} and rises. Its greatest height is ${q.D + q.A}, its least height is ${q.D - q.A}, and it repeats every ${q.P} ${w.per}.` });
};
const wave = (r: { int(a: number, b: number): number }): Q => { const A = r.int(2, 6); return { c: r.int(0, 3), A, D: A + r.int(1, 5), P: 4 * r.int(1, 3), amp: r.int(0, 1) === 1 }; };
const ampE = { max: (q: Q) => q.D + q.A, range: (q: Q) => 2 * q.A, mid: (q: Q) => q.D, min: (q: Q) => q.D - q.A, per: (q: Q) => q.P, amp: (q: Q) => q.A, half: (q: Q) => q.P / 2, ends: (q: Q) => 2 * q.P };
const figWave = figure({
  skill: "U6.S3", variant: "figWave", level: 2, steps: 2, closer: "what", errs: ampE,
  draw: wave, fixed: { c: 0, A: 3, D: 5, P: 8, amp: true },
  item: (q) => {
    const w = WAVES[q.c]!, unit = w.y.match(/\((.*)\)/)![1], [hi, lo] = [q.D + q.A, q.D - q.A];
    if (q.A === q.P || q.D === q.P) return null;
    const common = [["max", "amplitude_period_swap", "read-input", "Gave the greatest value on the graph."], ["min", "amplitude_period_swap", "rule-almost-right", "Gave the least value on the graph."], ["mid", "amplitude_period_swap", "wrong-side", "Gave the middle height."]] as const;
    return {
      key: q.amp ? q.A : q.P,
      stem: `${w.lead} What is the ${q.amp ? `amplitude, in ${unit},` : `period, in ${w.per},`} of the function?`,
      visual: waveGraph(q),
      sol: q.amp ? [["Read the greatest and least values.", `${hi}, \\quad ${lo}`], ["Amplitude is half the distance between them.", `\\frac{${hi} - ${lo}}{2} = ${q.A}`]] : [["Read two peaks that are next to each other.", `${q.P / 4}, \\quad ${(5 * q.P) / 4}`], ["The period is the distance between them.", `${(5 * q.P) / 4} - ${q.P / 4} = ${q.P}`]],
      hints: q.amp ? ["Find the greatest and least heights on the graph.", `The heights go from ${lo} to ${hi}. The amplitude is half of that distance.`] : ["Pick one peak and find the next one.", `The first peak is at $${w.t} = ${q.P / 4}$. Where is the next one, and how far apart are they?`],
      wrong: q.amp ? [...common, ["range", "amplitude_period_swap", "stop-early", "Found the full distance from least to greatest and did not take half."], ["per", "amplitude_period_swap", "wrong-operation", "Gave the period, the time for one full cycle."]] : [["half", "amplitude_period_swap", "stop-early", "Measured half of a cycle, from a peak to a low point or between two middle points."], ["ends", "answered_intermediate_value", "read-input", "Gave the full width of the graph, which is two cycles."], ["amp", "amplitude_period_swap", "wrong-side", "Gave the amplitude, a height, not a time."], ["range", "amplitude_period_swap", "wrong-operation", "Measured up and down instead of across."], ["max", "amplitude_period_swap", "wrong-base", "Gave the greatest value."]]
    };
  },
  read: (d, q) => { const [c] = d.curves; return q.amp ? c.A : c.P; }
});

const piOver = (n: number, d: number): string => { const g = gcd(n, d); return d / g === 1 ? piText(n / g) : frac(piText(n / g), String(d / g)); };
const model = (q: Q, A: number, B: string, D: number): string => { const w = WAVES[q.c]!; return `${w.h} = ${A}\\sin\\left(${B}${w.t}\\right) + ${D}`; };
const modE = { raw: (q: Q) => model(q, q.A, String(q.P), q.D), half: (q: Q) => model(q, q.A, piOver(1, q.P), q.D), swap: (q: Q) => model(q, q.D, piOver(2, q.P), q.A), max: (q: Q) => model(q, q.D + q.A, piOver(2, q.P), q.D), range: (q: Q) => model(q, 2 * q.A, piOver(2, q.P), q.D) };
const figWaveRule = figure({
  skill: "U6.S3", variant: "figWaveRule", level: 3, steps: 3, closer: "which", modeling: true, errs: modE,
  draw: wave, fixed: { c: 1, A: 4, D: 6, P: 8, amp: true },
  item: (q) => ({
    key: model(q, q.A, piOver(2, q.P), q.D),
    stem: `${WAVES[q.c]!.lead} Which of the following equations models the graph?`,
    visual: waveGraph(q),
    sol: [["Find the middle height.", `\\frac{${q.D + q.A} + ${q.D - q.A}}{2} = ${q.D}`], ["Find the amplitude, the distance from the middle to the top.", `${q.D + q.A} - ${q.D} = ${q.A}`], [`The graph repeats every ${q.P} ${WAVES[q.c]!.per}. Divide $2\\pi$ by the period.`, `${frac("2\\pi", String(q.P))} = ${piOver(2, q.P)}`], ["Put the three numbers into the equation.", model(q, q.A, piOver(2, q.P), q.D)]],
    hints: ["Find the middle height and the amplitude from the greatest and least heights.", `The heights go from ${q.D - q.A} to ${q.D + q.A}, and the graph repeats every ${q.P} ${WAVES[q.c]!.per}. Divide $2\\pi$ by ${q.P} to find the number that multiplies $t$.`],
    wrong: [["raw", "amplitude_period_swap", "stop-early", "Put the period in the equation without dividing $2\\pi$ by it."], ["half", "amplitude_period_swap", "missing-term", "Divided $\\pi$ by the period instead of $2\\pi$."], ["swap", "amplitude_period_swap", "wrong-side", "Swapped the amplitude and the middle height."], ["max", "amplitude_period_swap", "read-input", "Used the greatest height as the amplitude."], ["range", "amplitude_period_swap", "wrong-operation", "Used the full distance from least to greatest as the amplitude."]]
  }),
  read: (d, q) => { const [c] = d.curves; return model(q, c.A, piOver(2, c.P), c.D); }
});

/* ---------- U7.S1 · mean of a dot plot ---------- */
const COUNTS = [["Number of books read", "the number of books that some students read last month", "books per student"], ["Number of pets", "the number of pets that some families have", "pets per family"], ["Goals scored", "the number of goals that a team scored in some games", "goals per game"], ["Emails received", "the number of emails that some workers received in one hour", "emails per worker"], ["Trips made", "the number of trips that some drivers made in one day", "trips per driver"], ["Questions missed", "the number of questions that some students missed on a quiz", "questions per student"]] as const;
const list = (q: Q): number[] => q.n.flatMap((k: number, i: number) => Array.from({ length: k }, () => i));
const total = (v: number[]): number => v.reduce((a, b) => a + b, 0);
const mid = (v: number[]): number | null => (v.length % 2 ? v[(v.length - 1) / 2]! : whole((v[v.length / 2 - 1]! + v[v.length / 2]!) / 2));
const dotE = { median: (q: Q) => mid(list(q)), mode: (q: Q) => q.n.indexOf(Math.max(...q.n)), values: (q: Q) => { const v = [...new Set(list(q))]; return exact(total(v), v.length); }, center: (q: Q) => { const v = list(q); return whole((v[0]! + v[v.length - 1]!) / 2); }, count: (q: Q) => q.n.filter((k: number) => k > 0).length, most: (q: Q) => Math.max(...q.n), noZero: (q: Q) => (q.n[0] ? exact(total(list(q)), list(q).length - q.n[0]) : null) };
const figDots = figure({
  skill: "U7.S1", variant: "figDots", level: 3, steps: 3, closer: "what", errs: dotE,
  draw: (r) => { const late = r.int(0, 1) === 1; return { c: r.int(0, 5), n: Array.from({ length: 9 }, (_, i) => Math.max(0, !late ? r.int(-1, 5) : i < 5 ? r.int(-2, 1) : r.int(1, 5))) }; },
  fixed: { c: 0, n: [2, 2, 5, 1, 2, 0, 1, 0, 2] },
  item: (q) => {
    const v = list(q), n = v.length, mean = exact(total(v), n), [title, what, unit] = COUNTS[q.c]!;
    if (mean === null || n < 8 || n > 16 || q.n.filter((k: number) => k > 0).length < 5 || q.n.filter((k: number) => k === Math.max(...q.n)).length > 1 || mid(v) === mean) return null;
    const terms = q.n.flatMap((k: number, i: number) => (k ? [`${k} \\cdot ${i}`] : []));
    return {
      key: mean,
      stem: `The dot plot shows ${what}. Each dot stands for one ${unit.split(" per ")[1]}. What is the mean number of ${unit}?`,
      visual: dots({ kind: "dot", values: v, min: 0, max: 8, title, alt: `Dot plot. ${title}: ${q.n.flatMap((k: number, i: number) => (k ? [`${i} has ${k} ${k === 1 ? "dot" : "dots"}`] : [])).join(", ")}.` }),
      sol: [["Multiply each value by its number of dots, and add.", `${terms.join(" + ")} = ${total(v)}`], ["Count the dots.", `${q.n.filter((k: number) => k > 0).join(" + ")} = ${n}`], ["Divide the total by the number of dots.", `${total(v)} \\div ${n} = ${mean}`]],
      hints: ["How many dots are there in all?", `There are ${Math.max(...q.n)} dots above ${q.n.indexOf(Math.max(...q.n))}, so that value counts ${Math.max(...q.n)} times. What is the total of all the values?`],
      wrong: [["median", "mean_median_shift_effect", "wrong-operation", "Found the median, the middle value, instead of the mean."], ["mode", "mean_median_shift_effect", "read-input", "Gave the value with the most dots."], ["values", "mean_median_shift_effect", "wrong-base", "Averaged the values on the number line and ignored how many dots each one has."], ["center", "mean_median_shift_effect", "overgeneralize", "Gave the number halfway between the least and greatest values."], ["count", "wrong_target_quantity", "stop-early", "Gave how many different values have dots."], ["most", "wrong_target_quantity", "wrong-side", "Gave the number of dots in the tallest column."], ["noZero", "mean_median_shift_effect", "missing-term", "Left out the dots at 0 when counting."]]
    };
  },
  read: (d) => exact(total(d.values), d.values.length)
});

/* ---------- U7.S2 · scatterplots with a line of best fit ---------- */
const SCATTER = [["Weeks of training", "Laps completed", "runners", "runner", "weeks of training", "number of laps", 1], ["Hours of practice", "Free throws made", "players", "player", "hours of practice", "number of free throws", 1], ["Temperature (°C)", "Drinks sold", "days", "day", "temperature", "number of drinks", 0], ["Pages in report", "Minutes to print", "reports", "report", "number of pages", "number of minutes", 0], ["Years of experience", "Hourly pay (dollars)", "workers", "worker", "years of experience", "hourly pay", 0]] as const;
const cloud = (r: { int(a: number, b: number): number }): Q => ({ c: r.int(0, 4), g: [1, 2, 5, 10][r.int(0, 3)], b: r.int(1, 5), off: Array.from({ length: 9 }, () => r.int(-3, 3)), x: r.int(2, 8) });
const fitted = (q: Q): Pt[] => q.off.map((o: number, i: number): Pt => [i + 1, (i + 1 + q.b + o) * q.g]);
const scatterOf = (q: Q): VisualSpec => {
  const [xT, yT] = SCATTER[q.c]!, pts = fitted(q);
  return graph({ window: [0, 10, 0, 16 * q.g], grid: [1, q.g], numbers: [1, 2 * q.g], xTitle: xT, yTitle: yT, curves: [{ kind: "line", m: q.g, b: q.b * q.g, tone: "secondary" }], points: pts, alt: `Scatterplot with a line of best fit through (0, ${q.b * q.g}) and (10, ${(10 + q.b) * q.g}). The points are ${pts.map(say).join(", ")}.` });
};
const cloudOk = (q: Q): boolean => fitted(q).every(([, y]) => y > 0) && Math.abs(total(q.off)) <= 4 && q.off.filter((o: number) => o !== 0).length >= 6;
const resE = {
  far: (q: Q) => (q.off[q.x - 1] + Math.sign(q.off[q.x - 1])) * q.g, near: (q: Q) => (q.off[q.x - 1] - Math.sign(q.off[q.x - 1])) * q.g,
  sign: (q: Q) => -q.off[q.x - 1] * q.g, guess: (q: Q) => (q.x + q.b) * q.g, actual: (q: Q) => (q.x + q.b + q.off[q.x - 1]) * q.g, boxes: (q: Q) => (q.g > 1 ? q.off[q.x - 1] : null), sum: (q: Q) => (2 * (q.x + q.b) + q.off[q.x - 1]) * q.g };
const figResidual = figure({
  skill: "U7.S2", variant: "figResidual", level: 3, steps: 3, closer: "what", errs: resE,
  draw: cloud, fixed: { c: 0, g: 2, b: 2, off: [1, -1, 1, 0, 1, 0, -3, 1, -1], x: 7 },
  item: (q) => {
    const o = q.off[q.x - 1], [, , many, one, xs] = SCATTER[q.c]!, y = (q.x + q.b + o) * q.g, fit = (q.x + q.b) * q.g;
    if (!cloudOk(q) || Math.abs(o) < 2) return null;
    const value = q.c === 0 ? `${q.x} weeks of training` : q.c === 1 ? `${q.x} hours of practice` : q.c === 2 ? `a temperature of ${q.x}°C` : q.c === 3 ? `${q.x} pages` : `${q.x} years of experience`;
    return {
      key: o * q.g,
      stem: `The scatterplot shows data for 9 ${many}, along with the line of best fit. The horizontal axis shows the ${xs}. What is the residual for the ${one} with ${value}? (Note: A residual is the actual value minus the predicted value.)`,
      visual: scatterOf(q),
      sol: [[`Read the height of the point at ${q.x}. This is the actual value.`, `${y}`], [`Read the height of the line at ${q.x}. This is the predicted value.`, `${fit}`], ["Subtract the predicted value from the actual value.", `${y} - ${fit} = ${o * q.g}`]],
      hints: [`Find ${q.x} on the horizontal axis. What are the heights of the point and of the line there?`, `At ${q.x}, the height of the line is ${fit}. How far is the point from there, and is it above or below?`],
      wrong: [["sign", "residual_sign_reversed", "sign-slip", "Subtracted in the wrong order."], ["guess", "answered_intermediate_value", "stop-early", "Gave the predicted value."], ["actual", "answered_intermediate_value", "read-input", "Gave the actual value."], ["boxes", "figure_assumed_to_scale", "scale-unit", "Counted boxes instead of using the numbers on the axis."], ["sum", "residual_sign_reversed", "wrong-operation", "Added the two values instead of subtracting."], ["far", "sequence_term_slip", "off-by-one", "Misread one of the heights by one grid line."], ["near", "sequence_term_slip", "off-by-one", "Misread one of the heights by one grid line."]]
    };
  },
  read: (d, q) => { const [c] = d.curves; return d.points.find((p: Pt) => p[0] === q.x)[1] - (c.m * q.x + c.b); }
});

const n0 = (q: Q, f: (o: number) => boolean): number => q.off.filter(f).length;
const upE = { below: (q: Q) => n0(q, (o) => o < 0), on: (q: Q) => (n0(q, (o) => o === 0) ? n0(q, (o) => o >= 0) : null), all: () => 9, half: (q: Q) => n0(q, (o) => o > 0) - 1, off: (q: Q) => n0(q, (o) => o !== 0), under: (q: Q) => (n0(q, (o) => o === 0) ? n0(q, (o) => o <= 0) : null), touch: (q: Q) => n0(q, (o) => o === 0) };
const figAbove = figure({
  skill: "U7.S2", variant: "figAbove", level: 2, steps: 2, closer: "howmany", errs: upE,
  draw: (r) => ({ ...cloud(r), more: r.int(0, 1) === 1 }), fixed: { c: 0, g: 2, b: 2, off: [1, -1, 1, 0, 1, 2, -3, 1, -1], x: 7, more: true },
  item: (z) => {
    // `off` is measured in the direction the question asks about, so one set of mistakes serves both wordings.
    const [, , many, , , ys] = SCATTER[z.c]!, plotted = { ...z, off: z.off.map((o: number) => (z.more ? o : -o)) }, k = n0(z, (o) => o > 0);
    if (!cloudOk(plotted) || k < 3 || k > 6 || n0(z, (o) => o === 0) < 1) return null;
    const [side, word] = z.more ? ["above", "greater"] : ["below", "less"];
    return {
      key: k,
      stem: `The scatterplot shows data for 9 ${many}, along with the line of best fit. For how many of the ${many} is the actual ${ys} ${word} than the ${ys} that the line predicts?`,
      visual: scatterOf(plotted),
      sol: [[`The line gives the predicted values, so the points ${side} the line have an actual value that is ${word}.`], [`Count the points that are ${side} the line. Points on the line do not count.`, String(k)]],
      hints: ["Which shows the predicted values, the points or the line?", "There are 9 points, and some are exactly on the line. For those, are the actual and predicted values different?"],
      wrong: [["below", "residual_sign_reversed", "sign-slip", `Counted the points on the other side of the line.`], ["on", "integer_range_extreme_missed", "rule-almost-right", "Counted points on the line, where the actual and predicted values are equal."], ["all", "wrong_target_quantity", "read-input", "Gave the number of points in all."], ["half", "sequence_term_slip", "off-by-one", "Missed one of the points."], ["off", "wrong_target_quantity", "overgeneralize", "Counted every point that is not on the line."], ["under", "residual_sign_reversed", "wrong-side", "Counted the points on the other side of the line and the points on it."], ["touch", "wrong_target_quantity", "stop-early", "Counted only the points that are on the line."]]
    };
  },
  read: (d, q) => { const [c] = d.curves; return d.points.filter(([x, y]: Pt) => (q.more ? 1 : -1) * (y - c.m * x - c.b) > 0).length; }
});

export const GRAPH_TYPES: readonly FigureType[] = [figTravel, figAbs, figIneq, figPerpSlope, figPerpY, figFee, figPlans, figSystem, figParabola, figFactors, figLead, figInverse, figRate, figShift, figSymmetry, figExp, figStep, figDistance, figCircle, figTriangle, figWave, figWaveRule, figDots, figResidual, figAbove];
