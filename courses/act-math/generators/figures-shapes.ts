/** ACT questions read from a labeled plane figure, a solid, a Venn diagram or a table. */
import type { VisualSpec } from "@vdm/contracts";
import { R, type Recipe } from "./kit.ts";
import { money } from "./build.ts";
import { exact, lin, piText } from "./util.ts";
import { above0, figure, shape, shown, solid, table, whole, type FigureType, type Pt, type Q, type Wrong } from "./figure-kit.ts";

type Part = Record<string, unknown>;
const text = (x: number, y: number, s: string | number, id?: string, anchor?: string): Part => ({ k: "text", at: [x, y], s: String(s), ...(id ? { id } : {}), ...(anchor ? { anchor } : {}) });
const name = (x: number, y: number, s: string): Part => ({ k: "text", at: [x, y], s, italic: true });
const line = (a: Pt, b: Pt, more: Part = {}): Part => ({ k: "line", a, b, ...more });
const poly = (pts: Pt[], more: Part = {}): Part => ({ k: "poly", pts, ...more });
const drawing = (w: number, h: number, alt: string, parts: Part[]): VisualSpec => shape({ w, h, alt, parts });
/** The label drawn under `id`, and the first number in it. */
const printed = (d: Q, id: string): string => d.parts.find((p: Q) => p.id === id).s;
const num = (d: Q, id: string): number => Number(/\d+/.exec(printed(d, id))![0]);

/* ---------- U1.S6 · a rate from a table ---------- */
const TANKS = [["Water flows into a tank at a constant rate.", "gallons of water in the tank", "Gallons", "What is the rate, in gallons per hour, at which water flows into the tank?"], ["A printer that already has some pages in its tray prints at a constant rate.", "pages in the tray", "Pages", "What is the rate, in pages per hour, at which the printer prints?"], ["A machine adds bottles to a crate at a constant rate.", "bottles in the crate", "Bottles", "What is the rate, in bottles per hour, at which the machine adds bottles?"], ["Grain falls into a bin at a constant rate.", "pounds of grain in the bin", "Pounds", "What is the rate, in pounds per hour, at which grain falls into the bin?"]] as const;
const fillAt = (q: Q, i: number): number => q.S + q.r * (q.t + i * q.d);
const fillE = { perMin: (q: Q) => q.r, prop: (q: Q) => exact(60 * fillAt(q, 0), q.t), last: (q: Q) => exact(60 * fillAt(q, 2), q.t + 2 * q.d), rise: (q: Q) => q.r * q.d, hour: (q: Q) => q.S + 60 * q.r, half: (q: Q) => 30 * q.r };
const figFill = figure({
  skill: "U1.S6", variant: "figFill", level: 3, steps: 3, closer: "what", modeling: true, errs: fillE,
  draw: (r) => ({ c: r.int(0, 3), r: r.int(2, 12), S: r.int(2, 12) * 5, t: r.pick([4, 5, 6, 10]), d: r.pick([4, 5, 6, 8, 10]) }),
  fixed: { c: 0, r: 6, S: 30, t: 5, d: 10 },
  item: (q) => {
    const [lead, what, unit, ask] = TANKS[q.c]!, ts = [0, 1, 2].map((i) => q.t + i * q.d), ys = [0, 1, 2].map((i) => fillAt(q, i)), rise = q.r * q.d;
    return {
      key: 60 * q.r,
      stem: `${lead} The table shows the number of ${what} at three different times. ${ask}`,
      visual: table(["Time (minutes)", unit], ts.map((t, i) => [t, ys[i]!])),
      sol: [["Find how much the amount and the time change from one row to the next.", `${ys[1]} - ${ys[0]} = ${rise}, \\quad ${ts[1]} - ${ts[0]} = ${q.d}`], ["Divide to find the rate for one minute.", `${rise} \\div ${q.d} = ${q.r}`], ["Multiply by 60 minutes in an hour.", `${q.r} \\cdot 60 = ${60 * q.r}`]],
      hints: ["The amount does not start at 0, so compare two rows.", `From ${ts[0]} to ${ts[1]} minutes, the amount goes from ${ys[0]} to ${ys[1]}. How much is that for one minute? For 60 minutes?`],
      wrong: [["perMin", "unit_mismatch_in_setup", "stop-early", "Found the rate for one minute, not one hour."], ["prop", "fixed_vs_rate_swapped", "overgeneralize", "Divided the first amount by the first time, as if the amount started at 0."], ["last", "fixed_vs_rate_swapped", "wrong-base", "Divided the last amount by the last time, as if the amount started at 0."], ["rise", "answered_intermediate_value", "read-input", "Gave the change between two rows."], ["hour", "wrong_target_quantity", "wrong-operation", "Found the amount after 1 hour instead of the rate."], ["half", "unit_mismatch_in_setup", "scale-unit", "Multiplied by 30 instead of 60."]],
      scaffold: {
        target: `the rate in ${unit.toLowerCase()} per hour. The table uses minutes.`, units: `${unit.toLowerCase()} per hour`,
        clues: [{ text: "constant rate", role: "any two rows work", math: `\\frac{${ys[1]} - ${ys[0]}}{${ts[1]} - ${ts[0]}}` }, { text: `in ${unit.toLowerCase()} per hour`, role: "unit to end with", math: "\\cdot 60" }],
        variable: { good: `$r$ = ${unit.toLowerCase()} per minute`, bad: `$r$ = total ${unit.toLowerCase()}` },
        anchor: { prompt: `If the rate were ${q.r === 5 ? 4 : 5} ${unit.toLowerCase()} per minute, how many would that be per hour?`, answer: String(q.r === 5 ? 240 : 300) },
        translation: [{ english: `${unit.toLowerCase()} per minute`, math: `\\frac{${ys[1]} - ${ys[0]}}{${ts[1]} - ${ts[0]}}` }, { english: "times 60 minutes in an hour", math: "\\cdot 60" }],
        model: { canonical: `(${ys[1]}-${ys[0]})/(${ts[1]}-${ts[0]})*60`, latex: `\\frac{${ys[1]} - ${ys[0]}}{${ts[1]} - ${ts[0]}} \\cdot 60` },
        sanity: { q: "Is your answer for a whole hour, not one minute?", a: "It should be. The times in the table are in minutes." }
      }
    };
  },
  read: (d) => { const [[a, b], [c, e]] = d.rows.map((r: string[]) => r.map(Number)); return exact(60 * (e - b), c - a); }
});

/* ---------- U4.S4 · growth from a table ---------- */
const GROW = [["the number of bacteria in a dish", "Hour", "Bacteria", "bacteria will be in the dish at hour"], ["the number of members of a club", "Year", "Members", "members will the club have in year"], ["the number of views of a video", "Day", "Views", "views will the video have on day"], ["the number of plants in a pond", "Week", "Plants", "plants will be in the pond in week"]] as const;
const growE = { line: (q: Q) => whole(q.P * q.b ** 4 + ((q.P * q.b ** 4 - q.P * q.b ** 2) * (q.n - 4)) / 2), pair: (q: Q) => q.P * q.b ** (4 + 2 * (q.n - 4)), less: (q: Q) => q.P * q.b ** (q.n - 1), times: (q: Q) => q.P * q.b ** 4 * (q.n - 4) * q.b, noP: (q: Q) => q.b ** q.n, step: (q: Q) => q.P * q.b ** 4 + q.P * q.b ** 2 * (q.n - 4), more: (q: Q) => q.P * q.b ** (q.n + 1), again: (q: Q) => q.P * q.b ** q.n + q.P * q.b ** 4 };
const figGrowth = figure({
  skill: "U4.S4", variant: "figGrowth", level: 4, steps: 3, closer: "howmany", modeling: true, errs: growE,
  draw: (r) => ({ c: r.int(0, 3), P: r.int(2, 15), b: r.pick([2, 3]), n: r.int(5, 7) }),
  fixed: { c: 0, P: 5, b: 2, n: 5 },
  item: (q) => {
    const [what, x, y, ask] = GROW[q.c]!, v = [0, 2, 4].map((t) => q.P * q.b ** t), key = q.P * q.b ** q.n;
    if (key > 4000) return null;
    return {
      key,
      stem: `The table shows ${what}, which is multiplied by the same number every ${x.toLowerCase()}. If this continues, how many ${ask} ${q.n}?`,
      visual: table([x, y], [0, 2, 4].map((t, i) => [t, v[i]!])),
      sol: [[`Find the factor for two ${x.toLowerCase()}s.`, `${v[1]} \\div ${v[0]} = ${q.b * q.b}`], [`The factor for one ${x.toLowerCase()} is the square root.`, `\\sqrt{${q.b * q.b}} = ${q.b}`], [`Go from ${x.toLowerCase()} 4 to ${x.toLowerCase()} ${q.n}.`, `${v[2]} \\cdot ${q.b}${q.n > 5 ? `^${q.n - 4}` : ""} = ${key}`]],
      hints: ["What do you multiply by to get from one row to the next?", `From ${v[0]} to ${v[1]} is 2 ${x.toLowerCase()}s. What number, multiplied by itself, equals $${v[1]} \\div ${v[0]}$?`],
      wrong: [["line", "growth_factor_vs_rate", "wrong-operation", "Added the same amount each time instead of multiplying."], ["pair", "exponent_period_mult_vs_div", "wrong-base", `Used the factor for two ${x.toLowerCase()}s as the factor for one.`], ["less", "sequence_term_slip", "off-by-one", "Used one factor too few."], ["times", "exponent_period_mult_vs_div", "overgeneralize", "Multiplied by the number of steps instead of using a power."], ["noP", "answered_intermediate_value", "missing-term", "Left out the starting amount."], ["step", "growth_factor_vs_rate", "read-input", "Added an amount from the table."], ["more", "sequence_term_slip", "off-by-one", "Used one factor too many."], ["again", "growth_factor_vs_rate", "sign-slip", "Multiplied the last amount in the table, and then added that amount again."]],
      scaffold: {
        target: `the number of ${y.toLowerCase()} for ${x.toLowerCase()} ${q.n}`, units: y.toLowerCase(),
        clues: [{ text: `multiplied by the same number every ${x.toLowerCase()}`, role: "growth", math: `b \\cdot b = \\frac{${v[1]}}{${v[0]}}` }, { text: `${x.toLowerCase()} ${q.n}`, role: "time", math: String(q.n) }],
        variable: { good: `$b$ = the number you multiply by each ${x.toLowerCase()}`, bad: `$b$ = the number you add each ${x.toLowerCase()}` },
        anchor: { prompt: `If an amount starts at 10 and doubles every ${x.toLowerCase()}, what is it after 3 ${x.toLowerCase()}s?`, answer: "80. It goes 10, 20, 40, 80." },
        translation: [{ english: "starting amount", math: String(v[0]) }, { english: `multiplied by $b$ for ${q.n} ${x.toLowerCase()}s`, math: `\\cdot b^{${q.n}}` }],
        model: { canonical: `${v[0]}*b^${q.n}`, latex: `${v[0]} \\cdot b^{${q.n}}, \\quad b^2 = \\frac{${v[1]}}{${v[0]}}` },
        sanity: { q: `Is your number more than ${v[2]}, the last number in the table?`, a: "It should be, because the amount keeps growing." }
      }
    };
  },
  read: (d, q) => { const [[, a], [, b]] = d.rows.map((r: string[]) => r.map(Number)); return a * Math.round(Math.sqrt(b / a)) ** q.n; }
});

/* ---------- U5.S1 · angles ---------- */
const deg = (a: number, b: number): string => shown(`(${lin(a, b)})°`);
const angE = { x: (q: Q) => q.x, other: (q: Q) => q.c * q.x + q.d, noK: (q: Q) => { const x = exact(180 - q.b - q.d, q.a + q.c); return x === null ? null : q.a * x + q.b; }, supp: (q: Q) => 180 - (q.a * q.x + q.b), given: (q: Q) => 180 - (q.a + q.c) * q.x - q.b - q.d, term: (q: Q) => q.a * q.x };
const figAngles = figure({
  skill: "U5.S1", variant: "figAngles", level: 3, steps: 3, closer: "what", errs: angE,
  draw: (r) => ({ a: r.int(2, 6), b: r.pick([-10, -8, -5, -4, 3, 4, 5, 6, 8, 10, 12]), c: r.int(2, 6), d: r.pick([-10, -6, -5, -3, 2, 5, 7, 10, 15]), x: r.int(6, 20) }),
  fixed: { a: 3, b: 10, c: 4, d: 5, x: 15 },
  item: (q) => {
    const A = q.a * q.x + q.b, C = q.c * q.x + q.d, B = 180 - A - C;
    if (A < 40 || A > 62 || C < 65 || C > 100 || B < 35 || B > 62 || A === C || q.a === q.c) return null;
    const k = q.b + q.d, [ta, tb] = [A, B].map((t) => Math.tan((t * Math.PI) / 180)) as [number, number];
    // Drawn with its true angles, as large as fits.
    const w = Math.min(352, 212 / ((ta * tb) / (ta + tb))), left = 200 - w / 2, top: Pt = [left + (w * tb) / (ta + tb), 246 - (w * ta * tb) / (ta + tb)];
    return {
      key: A,
      stem: "The measures of the three angles of triangle $ABC$ are shown in the figure. What is the measure, in degrees, of angle $A$?",
      visual: drawing(400, 282, `Triangle ABC. Angle A is labeled ${deg(q.a, q.b)}, angle B is labeled ${B} degrees, and angle C is labeled ${deg(q.c, q.d)}.`, [poly([[left, 246], [left + w, 246], top]), text(left - 8, 268, "A"), text(left + w + 8, 268, "B"), text(top[0], top[1] - 10, "C"), text(left + 28 / ta + 5, 238, deg(q.a, q.b), "A", "start"), text(left + w - 28 / tb - 5, 238, `${B}°`, "B", "end"), text(top[0] + ((left + w / 2 - top[0]) * 90) / (246 - top[1]), top[1] + 106, deg(q.c, q.d), "C")]),
      sol: [["The three angles add to 180°.", `(${lin(q.a, q.b)}) + (${lin(q.c, q.d)}) + ${B} = 180`], ["Combine like terms and solve for $x$.", `${lin(q.a + q.c, k + B)} = 180 \\quad\\Rightarrow\\quad x = ${q.x}`], ["Put $x$ into the expression for angle $A$.", `${q.a}(${q.x}) ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)} = ${A}`]],
      hints: ["What do the three angles of any triangle add to?", `Add the three labels: $${lin(q.a, q.b)}$, $${lin(q.c, q.d)}$ and ${B}. What must they add to?`],
      wrong: [["x", "wrong_target_quantity", "stop-early", "Found $x$ and stopped."], ["other", "wrong_target_quantity", "wrong-side", "Found angle $C$ instead of angle $A$."], ["noK", "polygon_angle_formula_slip", "missing-term", "Left the third angle out of the sum."], ["supp", "polygon_angle_formula_slip", "wrong-operation", "Subtracted the answer from 180°."], ["given", "answered_intermediate_value", "read-input", "Gave the measure of angle $B$."], ["term", "answered_intermediate_value", "rule-almost-right", "Multiplied by $x$ and forgot the rest of the expression."]]
    };
  },
  read: (d) => {
    const e = (id: string): [number, number] => { const m = /\((\d*)x ([+−]) (\d+)\)/.exec(printed(d, id))!; return [Number(m[1] || 1), (m[2] === "+" ? 1 : -1) * Number(m[3])]; };
    const [[a, b], [c, k]] = [e("A"), e("C")];
    return a * ((180 - num(d, "B") - b - k) / (a + c)) + b;
  }
});

const betE = { rest: (q: Q) => 180 - q.a - q.b, suppA: (q: Q) => 180 - q.a, suppB: (q: Q) => 180 - q.b, round: (q: Q) => 360 - q.a - q.b, diff: (q: Q) => above0(Math.abs(q.a - q.b)), top: (q: Q) => q.a, low: (q: Q) => q.b };
const figBetween = figure({
  skill: "U5.S1", variant: "figBetween", level: 4, steps: 3, closer: "what", errs: betE,
  draw: (r) => ({ a: r.int(28, 62), b: r.int(28, 62), n: r.int(0, 1) }),
  fixed: { a: 35, b: 50, n: 0 },
  item: (q) => {
    if (Math.abs(q.a - q.b) < 5 || q.a + q.b === 90) return null;
    const run = (t: number): number => 90 / Math.tan((t * Math.PI) / 180), P: Pt = [262, 150], A: Pt = [262 - run(q.a), 60], B: Pt = [262 - run(q.b), 240];
    const put = (V: Pt, t: number, down: number): Pt => { const h = ((t / 2) * Math.PI) / 180, far = Math.max(46, 17 / Math.sin(h) + 10); return [V[0] + far * Math.cos(h), V[1] + down * far * Math.sin(h) + 6]; };
    const [l, m] = q.n ? ["j", "k"] : ["ℓ", "m"], [L, M] = q.n ? ["j", "k"] : ["\\ell", "m"], [u, v] = [put(A, q.a, 1), put(B, q.b, -1)];
    return {
      key: q.a + q.b,
      stem: `In the figure shown, lines $${L}$ and $${M}$ are parallel. Point $A$ is on line $${L}$, point $B$ is on line $${M}$, and point $P$ is between the lines. What is the measure, in degrees, of angle $APB$?`,
      visual: drawing(400, 300, `Parallel lines ${l} and ${m}. Segment AP makes a ${q.a}-degree angle with line ${l}, and segment BP makes a ${q.b}-degree angle with line ${m}. Both angles open to the right.`, [line([20, 60], [365, 60]), line([20, 240], [365, 240]), line(A, P, { tone: "secondary" }), line(B, P, { tone: "secondary" }), { k: "dot", at: A }, { k: "dot", at: B }, { k: "dot", at: P }, text(A[0], 46, "A"), text(B[0], 266, "B"), text(P[0] + 18, 156, "P"), name(380, 65, l), name(380, 245, m), text(u[0], u[1], `${q.a}°`, "a"), text(v[0], v[1], `${q.b}°`, "b")]),
      sol: [[`Draw a line through $P$ that is parallel to both lines. It splits angle $APB$ into two parts.`], ["Each part is an alternate interior angle, so it equals the labeled angle on that side.", `${q.a}, \\quad ${q.b}`], ["Add the two parts.", `${q.a} + ${q.b} = ${q.a + q.b}`]],
      hints: ["Draw a third parallel line through $P$.", `The new line splits angle $APB$ into two parts. Which part matches the ${q.a}° angle, and which matches the ${q.b}° angle?`],
      wrong: [["rest", "polygon_angle_formula_slip", "wrong-base", "Subtracted both labeled angles from 180°, as if they were the other two angles of a triangle."], ["suppA", "polygon_angle_formula_slip", "missing-term", "Used only the angle at $A$, and subtracted it from 180°."], ["suppB", "polygon_angle_formula_slip", "wrong-side", "Used only the angle at $B$, and subtracted it from 180°."], ["round", "polygon_angle_formula_slip", "overgeneralize", "Found the angle on the other side of $P$."], ["diff", "polygon_angle_formula_slip", "wrong-operation", "Subtracted the two angles."], ["top", "answered_intermediate_value", "stop-early", "Found only the upper part of the angle."], ["low", "answered_intermediate_value", "read-input", "Found only the lower part of the angle."]]
    };
  },
  read: (d) => num(d, "a") + num(d, "b")
});

/* ---------- U5.S2 · a line parallel to one side ---------- */
const nestE = { part: (q: Q) => exact(q.de * q.db, q.ad), add: (q: Q) => q.de + q.db, inv: (q: Q) => exact(q.de * q.ad, q.ad + q.db), same: (q: Q) => q.de, whole: (q: Q) => q.ad + q.db, twice: (q: Q) => 2 * q.de, sum: (q: Q) => q.de + q.ad + q.db };
const figNested = figure({
  skill: "U5.S2", variant: "figNested", level: 3, steps: 2, closer: "what", errs: nestE,
  draw: (r) => ({ ad: r.int(3, 16), db: r.int(2, 16), de: r.int(4, 24), n: r.int(0, 1) }),
  fixed: { ad: 6, db: 3, de: 8, n: 0 },
  item: (q) => {
    const t = q.ad / (q.ad + q.db), bc = exact(q.de * (q.ad + q.db), q.ad);
    if (bc === null || t < 0.38 || t > 0.68 || q.ad === q.db || bc > 60) return null;
    const [A, B, C, D, E] = q.n ? ["P", "Q", "R", "S", "T"] : ["A", "B", "C", "D", "E"];
    const y = 34 + 210 * t, x = (s: number): number => 200 + s * 150 * t;
    return {
      key: bc,
      stem: `In triangle $${A}${B}${C}$ shown, segment $${D}${E}$ is parallel to side $${B}${C}$. The lengths of some segments are labeled. What is the length of side $${B}${C}$?`,
      visual: drawing(400, 282, `Triangle ${A}${B}${C} with ${D} on side ${A}${B} and ${E} on side ${A}${C}. ${A}${D} is ${q.ad}, ${D}${B} is ${q.db} and ${D}${E} is ${q.de}.`, [poly([[200, 34], [50, 244], [350, 244]]), line([x(-1), y], [x(1), y], { tone: "secondary" }), text(200, 24, A!), text(38, 264, B!), text(362, 264, C!), text(x(-1) - 14, y + 4, D!), text(x(1) + 14, y + 4, E!), text(200 - 75 * t - 13, 34 + 105 * t, q.ad, "ad", "end"), text((x(-1) + 50) / 2 - 13, (y + 244) / 2 + 6, q.db, "db", "end"), text(200, y + 24, q.de, "de")]),
      sol: [[`The two triangles are similar. Side $${A}${B}$ is the whole side, not just $${D}${B}$.`, `${A}${B} = ${q.ad} + ${q.db} = ${q.ad + q.db}`], ["Write and solve the proportion.", `${B}${C} = ${q.de} \\cdot \\frac{${q.ad + q.db}}{${q.ad}} = ${bc}`]],
      hints: ["Which two triangles in the figure have the same angles?", `The small triangle has side $${A}${D} = ${q.ad}$. In the large one, that side is all of $${A}${B}$. How long is $${A}${B}$?`],
      wrong: [["part", "ratio_part_vs_whole", "wrong-base", `Compared $${A}${D}$ with $${D}${B}$ instead of the whole side $${A}${B}$.`], ["add", "scale_factor_not_powered", "wrong-operation", "Added a length instead of using a ratio."], ["inv", "scale_factor_not_powered", "inverted", "Set up the ratio upside down."], ["same", "wrong_target_quantity", "read-input", `Gave the length of $${D}${E}$.`], ["whole", "answered_intermediate_value", "stop-early", `Found the length of $${A}${B}$ and stopped.`], ["twice", "figure_assumed_to_scale", "overgeneralize", "Treated the segment as if it joined two midpoints."], ["sum", "scale_factor_not_powered", "sign-slip", "Added the labeled lengths."]]
    };
  },
  read: (d) => R(num(d, "de") * (num(d, "ad") + num(d, "db")), num(d, "ad"))
});

/* ---------- U5.S3 · two right triangles that share a leg ---------- */
/** Shared leg, then the other leg and hypotenuse of right triangles that have it. */
const LEGS: ReadonlyArray<readonly [number, ReadonlyArray<Pt>]> = [[12, [[5, 13], [9, 15], [16, 20]]], [8, [[6, 10], [15, 17]]], [24, [[7, 25], [10, 26], [18, 30], [32, 40]]], [15, [[8, 17], [20, 25]]], [16, [[12, 20], [30, 34]]], [30, [[16, 34], [40, 50]]], [36, [[15, 39], [27, 45], [48, 60]]], [40, [[30, 50], [42, 58]]], [21, [[20, 29], [28, 35]]], [20, [[15, 25], [21, 29], [48, 52]]]];
const altE = { h: (q: Q) => q.h, all: (q: Q) => q.d + q.e, add: (q: Q) => q.h + q.e, same: (q: Q) => q.s, sides: (q: Q) => q.s + q.e - q.d, sum: (q: Q) => q.s + q.d + q.e };
const figAltitude = figure({
  skill: "U5.S3", variant: "figAltitude", level: 3, steps: 2, closer: "what", errs: altE,
  draw: (r) => { const [h, ts] = r.pick(LEGS), i = r.int(0, ts.length - 1), j = r.int(0, ts.length - 1); return { h, d: ts[i]![0], s: ts[i]![1], e: ts[j]![0], k: ts[j]![1], n: r.int(0, 1) }; },
  fixed: { h: 12, d: 5, s: 13, e: 9, k: 15, n: 0 },
  item: (q) => {
    if (q.d === q.e) return null;
    const [A, B, C, D] = q.n ? ["W", "X", "Y", "Z"] : ["A", "B", "C", "D"];
    const s = Math.min(300 / (q.d + q.e), 190 / q.h), left = 200 - ((q.d + q.e) * s) / 2, foot = left + q.d * s, right = foot + q.e * s, top = 244 - q.h * s;
    if (Math.min(q.d, q.e) * s < 44 || q.h * s < 75) return null;
    return {
      key: q.k,
      stem: `In triangle $${A}${B}${C}$ shown, segment $${C}${D}$ is perpendicular to side $${A}${B}$. The lengths of some segments are labeled. What is the length of side $${B}${C}$?`,
      visual: drawing(400, 296, `Triangle ${A}${B}${C} with ${D} on side ${A}${B}. A right angle is marked at ${D}. ${A}${C} is ${q.s}, ${A}${D} is ${q.d} and ${D}${B} is ${q.e}.`, [poly([[left, 244], [right, 244], [foot, top]]), line([foot, 244], [foot, top], { tone: "secondary" }), { k: "square", at: [foot, 244], u: [1, 0], v: [0, -1] }, text(left - 14, 254, A!), text(right + 14, 254, B!), text(foot, top - 10, C!), text(foot, 286, D!), text((left + foot) / 2 - 12, (244 + top) / 2 - 2, q.s, "s", "end"), text((left + foot) / 2, 266, q.d, "d"), text((right + foot) / 2, 266, q.e, "e")]),
      sol: [[`Find the shared leg $${C}${D}$ in the triangle on the left.`, `\\sqrt{${q.s}^2 - ${q.d}^2} = ${q.h}`], [`Use it in the triangle on the right, where $${B}${C}$ is the hypotenuse.`, `\\sqrt{${q.h}^2 + ${q.e}^2} = ${q.k}`]],
      hints: ["The figure has two right triangles. Which side do they share?", `In the triangle with sides ${q.d} and ${q.s}, the longest side is ${q.s}. Use the Pythagorean theorem to find $${C}${D}$.`],
      wrong: [["h", "answered_intermediate_value", "stop-early", `Found $${C}${D}$ and stopped.`], ["all", "wrong_target_quantity", "wrong-side", `Found the length of $${A}${B}$.`], ["add", "radical_distribution_error", "wrong-operation", "Added the two legs instead of using the Pythagorean theorem."], ["same", "figure_assumed_to_scale", "read-input", `Assumed that $${B}${C}$ is as long as $${A}${C}$.`], ["sides", "radical_distribution_error", "overgeneralize", "Assumed the slanted side grows by as much as the bottom part does."], ["sum", "wrong_target_quantity", "rule-almost-right", "Added all of the labeled lengths."]]
    };
  },
  read: (d) => Math.sqrt(num(d, "s") ** 2 - num(d, "d") ** 2 + num(d, "e") ** 2)
});

/* ---------- U5.S5 · L-shaped figures ---------- */
/** W by H with a corner cut out; the top edge is w and the short side is h, so two lengths are left for the student. */
const ell = (q: Q, unit: string): VisualSpec => {
  const s = Math.min(270 / q.W, 180 / q.H), X = (x: number): number => (q.m ? 400 - (66 + x * s) : 66 + x * s), Y = (y: number): number => 224 - y * s, end = q.m ? "end" : "start", start = q.m ? "start" : "end";
  return drawing(400, 262, `Six-sided figure with square corners. The bottom is ${q.W}, one side is ${q.H}, the top is ${q.w} and the shorter side is ${q.h}, all in ${unit}.`, [
    poly([[X(0), Y(0)], [X(q.W), Y(0)], [X(q.W), Y(q.h)], [X(q.w), Y(q.h)], [X(q.w), Y(q.H)], [X(0), Y(q.H)]]),
    text((X(0) + X(q.W)) / 2, 248, q.W, "W"), text(X(0) + (q.m ? 10 : -10), (Y(0) + Y(q.H)) / 2 + 5, q.H, "H", start), text((X(0) + X(q.w)) / 2, Y(q.H) - 10, q.w, "w"), text(X(q.W) + (q.m ? -10 : 10), (Y(0) + Y(q.h)) / 2 + 5, q.h, "h", end)
  ]);
};
const area = (q: Q): number => q.W * q.H - (q.W - q.w) * (q.H - q.h);
const readEll = (d: Q): number => area({ W: num(d, "W"), H: num(d, "H"), w: num(d, "w"), h: num(d, "h") });
const ellOk = (q: Q): boolean => q.W - q.w >= 3 && q.H - q.h >= 3 && q.w >= 3 && q.h >= 3 && (q.W - q.w) / q.W > 0.22 && (q.H - q.h) / q.H > 0.22 && q.w / q.W > 0.25 && q.h / q.H > 0.25 && q.W - q.w !== q.w && q.H - q.h !== q.h && q.W / q.H < 2.2 && q.H / q.W < 1.4;
const ellE = { full: (q: Q) => q.W * q.H, twice: (q: Q) => q.w * q.H + q.W * q.h, cut: (q: Q) => above0(q.W * q.H - q.w * q.h), edge: (q: Q) => 2 * (q.W + q.H), corner: (q: Q) => (q.W - q.w) * (q.H - q.h), labels: (q: Q) => q.W * q.h };
const PLOTS = [["The floor of a room is shown.", "feet", "What is the area, in square feet, of the floor?"], ["A flat piece of metal is shown.", "inches", "What is the area, in square inches, of the piece of metal?"], ["A garden is shown.", "meters", "What is the area, in square meters, of the garden?"], ["The outline of a patio is shown.", "feet", "What is the area, in square feet, of the patio?"]] as const;
const ellWrong: Wrong[] = [["full", "composite_area_double_count", "overgeneralize", "Found the area of the full rectangle and did not take away the missing corner."], ["twice", "composite_area_double_count", "wrong-base", "Added two rectangles that overlap, so one part was counted twice."], ["cut", "composite_area_double_count", "wrong-side", "Took away a rectangle made from the wrong two labels."], ["edge", "wrong_target_quantity", "wrong-operation", "Found the distance around instead of the area."], ["corner", "answered_intermediate_value", "stop-early", "Found the area of the missing corner."], ["labels", "answered_intermediate_value", "missing-term", "Found the area of only one of the two parts."]];
const ellSteps = (q: Q): Array<readonly [string, string]> => [["Find the two lengths that are not labeled.", `${q.W} - ${q.w} = ${q.W - q.w}, \\quad ${q.H} - ${q.h} = ${q.H - q.h}`], ["Find the area of the full rectangle and of the missing corner.", `${q.W}(${q.H}) = ${q.W * q.H}, \\quad ${q.W - q.w}(${q.H - q.h}) = ${(q.W - q.w) * (q.H - q.h)}`], ["Subtract the corner from the full rectangle.", `${q.W * q.H} - ${(q.W - q.w) * (q.H - q.h)} = ${area(q)}`]];
const figEll = figure({
  skill: "U5.S5", variant: "figEll", level: 4, steps: 3, closer: "what", errs: ellE,
  draw: (r) => ({ c: r.int(0, 3), W: r.int(9, 20), H: r.int(8, 16), w: r.int(3, 14), h: r.int(3, 11), m: r.int(0, 1) }),
  fixed: { c: 0, W: 14, H: 10, w: 9, h: 6, m: 0 },
  item: (q) => {
    if (!ellOk(q)) return null;
    const [lead, unit, ask] = PLOTS[q.c]!;
    return { key: area(q), stem: `${lead} All of its corners are right angles, and the lengths of some sides are given in ${unit}. ${ask}`, visual: ell(q, unit), sol: ellSteps(q), hints: ["Which two side lengths are missing from the figure?", `The full rectangle would be ${q.W} by ${q.H}. The missing corner is $${q.W} - ${q.w}$ by $${q.H} - ${q.h}$.`], wrong: ellWrong,
      scaffold: {
        target: "the area of the shape in the figure", units: `square ${unit}`,
        clues: [{ text: "All of its corners are right angles", role: "shape", math: "\\text{a rectangle with a corner missing}" }, { text: "the lengths of some sides are given", role: "find the missing sides", math: `${q.W} - ${q.w}, \\quad ${q.H} - ${q.h}` }],
        variable: { good: "$A$ = area of the shape shown", bad: "$A$ = area of the full rectangle" },
        anchor: { prompt: `If a ${area(q) === 54 ? 8 : 10} by 6 rectangle had a 3 by 2 corner missing, what would its area be?`, answer: area(q) === 54 ? "$48 - 6 = 42$" : "$60 - 6 = 54$" },
        translation: [{ english: "full rectangle", math: `${q.W} \\cdot ${q.H}` }, { english: "missing corner", math: `(${q.W} - ${q.w})(${q.H} - ${q.h})` }],
        model: { canonical: `${q.W}*${q.H}-(${q.W}-${q.w})*(${q.H}-${q.h})`, latex: `${q.W} \\cdot ${q.H} - (${q.W} - ${q.w})(${q.H} - ${q.h})` },
        sanity: { q: "Is your area less than the area of the full rectangle?", a: "It should be, because a corner is missing." }
      } };
  },
  read: readEll
});
const floorE = { full: (q: Q) => exact(q.W * q.H * q.p, 9), twice: (q: Q) => exact((q.w * q.H + q.W * q.h) * q.p, 9), three: (q: Q) => exact(area(q) * q.p, 3), yards: (q: Q) => exact(area(q), 9), feet: (q: Q) => area(q), cut: (q: Q) => exact(above0(q.W * q.H - q.w * q.h) === null ? 0.5 : (q.W * q.H - q.w * q.h) * q.p, 9), noConvert: (q: Q) => area(q) * q.p };
const figFloor = figure({
  skill: "U5.S5", variant: "figFloor", level: 5, steps: 4, closer: "what", modeling: true, errs: floorE,
  draw: (r) => ({ W: 3 * r.int(4, 9), H: 3 * r.int(3, 7), w: 3 * r.int(1, 7), h: 3 * r.int(1, 5), p: r.int(8, 30), m: r.int(0, 1), c: r.int(0, 1) }),
  fixed: { W: 21, H: 15, w: 12, h: 9, p: 20, m: 0, c: 0 },
  item: (q) => {
    const A = area(q);
    if (!ellOk(q)) return null;
    const [room, stuff] = [["room", "Carpet"], ["play area", "Turf"]][q.c]!;
    return {
      key: (A / 9) * q.p,
      stem: `The floor of a ${room} is shown. All of its corners are right angles, and the lengths of some sides are given in feet. ${stuff} costs ${money(q.p)} per square yard. What is the cost, in dollars, of the ${stuff!.toLowerCase()} needed to cover the entire floor?`,
      visual: ell(q, "feet"),
      sol: [...ellSteps(q), ["One square yard is 9 square feet.", `${A} \\div 9 = ${A / 9}`], ["Multiply by the price for one square yard.", `${A / 9} \\cdot ${q.p} = ${(A / 9) * q.p}`]],
      hints: ["Find the two missing side lengths, and then the area in square feet.", `The full rectangle would be ${q.W} by ${q.H} feet, with one corner missing. One square yard is 3 feet by 3 feet. How many square feet is that?`],
      wrong: [["full", "composite_area_double_count", "overgeneralize", "Covered the full rectangle, including the missing corner."], ["twice", "composite_area_double_count", "wrong-base", "Added two rectangles that overlap, so one part was counted twice."], ["three", "unit_mismatch_in_setup", "not-powered", "Divided by 3 instead of 9 to change to square yards."], ["yards", "answered_intermediate_value", "stop-early", "Found the number of square yards, not the cost."], ["feet", "wrong_target_quantity", "read-input", "Gave the area in square feet."], ["cut", "composite_area_double_count", "wrong-side", "Took away a rectangle made from the wrong two labels."]],
      scaffold: {
        target: `the cost of the ${stuff!.toLowerCase()}`, units: "dollars",
        clues: [{ text: "All of its corners are right angles", role: "shape", math: "\\text{a rectangle with a corner missing}" }, { text: "the lengths of some sides are given", role: "find the missing sides", math: `${q.W} - ${q.w}, \\quad ${q.H} - ${q.h}` }, { text: `${money(q.p)} per square yard`, role: "price", math: `\\cdot ${q.p}` }],
        variable: { good: "$C$ = total cost in dollars", bad: "$C$ = area in square feet" },
        anchor: { prompt: "How many square feet are in one square yard?", answer: "9, because a square yard is 3 feet by 3 feet." },
        translation: [{ english: "full rectangle", math: `${q.W} \\cdot ${q.H}` }, { english: "missing corner", math: `(${q.W} - ${q.w})(${q.H} - ${q.h})` }, { english: "change square feet to square yards", math: "\\div 9" }, { english: "times the price", math: `\\cdot ${q.p}` }],
        model: { canonical: `(${q.W}*${q.H}-(${q.W}-${q.w})*(${q.H}-${q.h}))/9*${q.p}`, latex: `\\frac{${q.W} \\cdot ${q.H} - (${q.W} - ${q.w})(${q.H} - ${q.h})}{9} \\cdot ${q.p}` },
        unitTrap: "The sides are in feet, but the price is for one square yard.",
        sanity: { q: "Did you change square feet to square yards before you used the price?", a: "You should. One square yard is 9 square feet." }
      }
    };
  },
  read: (d, q) => exact(readEll(d) * q.p, 9)
});

/* ---------- U6.S1 · a cone inside a cylinder ---------- */
const conE = { can: (q: Q) => piText(q.r * q.r * q.h), diam: (q: Q) => { const v = exact(4 * q.r * q.r * q.h, 3); return v === null ? null : piText(v); }, half: (q: Q) => { const v = exact(q.r * q.r * q.h, 2); return v === null ? null : piText(v); }, line: (q: Q) => { const v = exact(q.r * q.h, 3); return v === null ? null : piText(v); }, rest: (q: Q) => piText((2 * q.r * q.r * q.h) / 3) };
const figCone = figure({
  skill: "U6.S1", variant: "figCone", level: 3, steps: 3, closer: "what", errs: conE,
  draw: (r) => ({ r: r.int(2, 9), h: r.int(3, 15), c: r.int(0, 2) }),
  fixed: { r: 3, h: 7, c: 0 },
  item: (q) => {
    const v = exact(q.r * q.r * q.h, 3), u = ["inches", "centimeters", "feet"][q.c]!, one = ["inch", "centimeter", "foot"][q.c]!;
    if (v === null || q.h === q.r || q.h === 2 * q.r) return null;
    return {
      key: piText(v),
      stem: `The right circular cylinder shown has its diameter and height labeled in ${u}. A right circular cone has the same base and the same height as the cylinder. What is the volume, in cubic ${u}, of the cone?`,
      visual: solid({ solid: "cylinder", labels: { d: String(2 * q.r), h: String(q.h) }, alt: `Right circular cylinder with a diameter of ${2 * q.r} and a height of ${q.h}. Each unit is one ${one}.` }),
      sol: [["The label across the top is the diameter, so take half to get the radius.", `r = ${2 * q.r} \\div 2 = ${q.r}`], ["Find the volume of the cylinder.", `\\pi(${q.r})^2(${q.h}) = ${piText(q.r * q.r * q.h)}`], ["A cone holds one third as much as a cylinder with the same base and height.", `\\frac{1}{3} \\cdot ${piText(q.r * q.r * q.h)} = ${piText(v)}`]],
      hints: ["Is the label across the top the radius or the diameter?", `The diameter is ${2 * q.r} and the height is ${q.h}. Find the volume of the cylinder first. What fraction of it does the cone fill?`],
      wrong: [["can", "cone_forgot_one_third", "stop-early", "Found the volume of the cylinder."], ["diam", "diameter_used_as_radius", "radius-diameter", "Used the diameter as the radius."], ["half", "cone_forgot_one_third", "rule-almost-right", "Used one half instead of one third."], ["line", "scale_factor_not_powered", "not-powered", "Did not square the radius."], ["rest", "wrong_target_quantity", "wrong-side", "Found the space in the cylinder that is outside the cone."]]
    };
  },
  read: (d) => { const v = exact((Number(d.labels.d) / 2) ** 2 * Number(d.labels.h), 3); return v === null ? null : piText(v); }
});

/* ---------- U7.S1 · a target mean from a frequency table ---------- */
const GAMES = [["the number of goals a team scored in each of its games", "Goals", "Games", "game", "goals", "score"], ["the number of books a store clerk sold in each hour of a shift", "Books", "Hours", "hour", "books", "sell"], ["the number of miles Dana ran on each day of training", "Miles", "Days", "day", "miles", "run"], ["the number of cakes a bakery sold on each day", "Cakes", "Days", "day", "cakes", "sell"]] as const;
const SUBJECT = ["the team", "the clerk", "Dana", "the bakery"];
const sumF = (q: Q): number => q.v.reduce((a: number, x: number, i: number) => a + x * q.f[i], 0);
const cnt = (q: Q): number => q.f.reduce((a: number, b: number) => a + b, 0);
const needE = { same: (q: Q) => above0(q.M * cnt(q) - sumF(q)), mean: (q: Q) => q.M, goal: (q: Q) => q.M * (cnt(q) + 1), sum: (q: Q) => sumF(q), flat: (q: Q) => above0(q.M * (q.v.length + 1) - q.v.reduce((a: number, b: number) => a + b, 0)), high: (q: Q) => q.v[q.v.length - 1], more: (q: Q) => q.M * (cnt(q) + 1) - sumF(q) + 1 };
const figNeed = figure({
  skill: "U7.S1", variant: "figNeed", level: 4, steps: 4, closer: "howmany", errs: needE,
  draw: (r) => { const s = r.int(0, 4); return { c: r.int(0, 3), v: [s, s + 1, s + 2, s + 3], f: [r.int(1, 4), r.int(1, 5), r.int(1, 5), r.int(1, 4)], M: s + r.int(1, 3) }; },
  fixed: { c: 0, v: [1, 2, 3, 4], f: [3, 3, 2, 1], M: 3 },
  item: (q) => {
    const S = sumF(q), n = cnt(q), key = q.M * (n + 1) - S;
    if (n < 6 || n > 14 || key <= q.v[3] || key > 14 || q.M * n <= S) return null;
    const [what, X, Y, one, noun, does] = GAMES[q.c]!, who = SUBJECT[q.c]!;
    return {
      key,
      stem: `The table shows ${what}. How many ${noun} must ${who} ${does} in the next ${one} to make the mean for all of the ${one}s exactly ${q.M}?`.replace("in the next day", "on the next day"),
      visual: table([X, `Number of ${Y.toLowerCase()}`], q.v.map((x: number, i: number) => [x, q.f[i]])),
      sol: [[`Multiply each value by how many times it happened, and add.`, `${q.v.map((x: number, i: number) => `${x} \\cdot ${q.f[i]}`).join(" + ")} = ${S}`], [`Count the ${one}s so far.`, `${q.f.join(" + ")} = ${n}`], [`Find the total needed after one more ${one}.`, `${q.M} \\cdot ${n + 1} = ${q.M * (n + 1)}`], ["Subtract the total so far.", `${q.M * (n + 1)} - ${S} = ${key}`]],
      hints: [`How many ${one}s does the table cover? What is the total number of ${noun}?`, `The table covers ${n} ${one}s. After one more, what total gives a mean of ${q.M}?`],
      wrong: [["same", "mean_median_shift_effect", "off-by-one", `Forgot to count the next ${one} when finding the total needed.`], ["mean", "wrong_target_quantity", "read-input", "Gave the mean that the question asks for, not the number needed to reach it."], ["goal", "answered_intermediate_value", "stop-early", "Found the total needed and did not subtract the total so far."], ["sum", "answered_intermediate_value", "missing-term", "Found the total so far."], ["flat", "mean_median_shift_effect", "wrong-base", "Counted each row once and ignored how many times each value happened."], ["high", "wrong_target_quantity", "wrong-side", "Gave the greatest value in the table."], ["more", "sequence_term_slip", "rule-almost-right", "Went one past the number needed."]]
    };
  },
  read: (d, q) => { const rows = d.rows.map((r: string[]) => r.map(Number)); let [n, s] = [0, 0]; for (const [x, f] of rows) { n += f; s += x * f; } return q.M * (n + 1) - s; }
});

/* ---------- U7.S4 · probability from a table or a Venn diagram ---------- */
const TWO = [
  { rows: ["Juniors", "Seniors"], one: ["a junior", "a senior"], cols: ["Bus", "Car", "Walk"], lead: "The table shows how the juniors and seniors at a school travel to school.", out: ["does not ride the bus", "does not come by car", "does not walk"], who: "students", it: "student" },
  { rows: ["Adults", "Children"], one: ["an adult", "a child"], cols: ["Soup", "Salad", "Pasta"], lead: "The table shows what the adults and children at a dinner ordered. Each person ordered one item.", out: ["did not order soup", "did not order salad", "did not order pasta"], who: "people", it: "person" },
  { rows: ["Members", "Guests"], one: ["a member", "a guest"], cols: ["Pool", "Gym", "Track"], lead: "The table shows the first place that the members and guests at a sports center went one day.", out: ["did not go to the pool first", "did not go to the gym first", "did not go to the track first"], who: "people", it: "person" },
  { rows: ["Cats", "Dogs"], one: ["a cat", "a dog"], cols: ["Under 2", "2 to 8", "Over 8"], lead: "The table shows the ages, in years, of the cats and dogs at a shelter.", out: ["is not under 2 years old", "is not 2 to 8 years old", "is not over 8 years old"], who: "animals", it: "animal" }
] as const;
const kept = (q: Q, r: number): number => q.n[r].reduce((a: number, b: number, i: number) => a + (i === q.out ? 0 : b), 0);
const rowSum = (q: Q, r: number): number => q.n[r].reduce((a: number, b: number) => a + b, 0);
const twoE = {
  all: (q: Q) => R(kept(q, q.r), rowSum(q, 0) + rowSum(q, 1)), row: (q: Q) => R(kept(q, q.r), rowSum(q, q.r)), only: (q: Q) => R(q.n[q.r][(q.out + 1) % 3], kept(q, 0) + kept(q, 1)),
  other: (q: Q) => R(kept(q, 1 - q.r), kept(q, 0) + kept(q, 1)), group: (q: Q) => R(rowSum(q, q.r), rowSum(q, 0) + rowSum(q, 1)), odds: (q: Q) => (kept(q, q.r) < kept(q, 1 - q.r) ? R(kept(q, q.r), kept(q, 1 - q.r)) : null)
};
const figTwoWay = figure({
  skill: "U7.S4", variant: "figTwoWay", level: 4, steps: 3, closer: "what", modeling: true, errs: twoE,
  draw: (r) => ({ c: r.int(0, 3), out: r.int(0, 2), r: r.int(0, 1), n: [0, 1].map(() => [0, 1, 2].map(() => r.int(4, 45))) }),
  fixed: { c: 0, out: 0, r: 1, n: [[42, 18, 20], [24, 30, 12]] },
  item: (q) => {
    const t = TWO[q.c]!, a = kept(q, q.r), b = kept(q, 0) + kept(q, 1), key = R(a, b);
    // Friendly answers: the reduced fraction stays small.
    if (key.d > 40n || Object.values(twoE).some((f) => { const v = f(q); return v !== null && v.d > 200n; })) return null;
    const left = [0, 1, 2].filter((i) => i !== q.out), own = left.map((i) => q.n[q.r][i]), rest = left.map((i) => q.n[1 - q.r][i]);
    return {
      key,
      stem: `${t.lead} One of the ${t.who} who ${t.out[q.out]} will be chosen at random. What is the probability that this ${t.it} is ${t.one[q.r]}?`.replace("animals who", "animals that").replace(/students who does/, "students who do").replace(/animals that is/, "animals that are"),
      visual: table(["Group", ...t.cols], t.rows.map((name, i) => [name, ...q.n[i]])),
      sol: [[`Count everyone in the group to choose from: leave out the "${t.cols[q.out]}" column.`, `${[...own, ...rest].join(" + ")} = ${b}`], [`Count the ${t.rows[q.r]!.toLowerCase()} in that group.`, `${own.join(" + ")} = ${a}`], ["Divide.", `\\frac{${a}}{${b}}${key.d === BigInt(b) ? "" : ` = \\frac{${key.n}}{${key.d}}`}`]],
      hints: ["Which column is left out of the group to choose from?", `Leave out the "${t.cols[q.out]}" column. How many ${t.who} are left, counting $${own.join(' + ')}$ ${t.rows[q.r]!.toLowerCase()} and $${rest.join(' + ')}$ ${t.rows[1 - q.r]!.toLowerCase()}?`],
      wrong: [["all", "conditional_wrong_denominator", "wrong-base", "Divided by everyone in the table."], ["row", "conditional_wrong_denominator", "wrong-side", `Divided by all of the ${t.rows[q.r]!.toLowerCase()} instead of the group to choose from.`], ["only", "answered_intermediate_value", "missing-term", "Counted only one of the two columns that belong."], ["other", "wrong_target_quantity", "sign-slip", `Found the probability for the ${t.rows[1 - q.r]!.toLowerCase()}.`], ["group", "conditional_wrong_denominator", "overgeneralize", "Ignored the condition and used the whole table."], ["odds", "ratio_part_vs_whole", "rule-almost-right", "Compared the two rows with each other instead of with the total."]]
    };
  },
  read: (d, q) => { const n = d.rows.map((r: string[]) => r.slice(1).map(Number).filter((_: number, i: number) => i !== q.out).reduce((a: number, b: number) => a + b, 0)); return R(n[q.r], n[0] + n[1]); }
});

const SETS = [["students", "student", "take French", "take Spanish", "French", "Spanish", "takes"], ["neighbors", "neighbor", "own a cat", "own a dog", "Cat", "Dog", "owns"], ["campers", "camper", "chose swimming", "chose hiking", "Swimming", "Hiking", "chose"], ["workers", "worker", "drink coffee", "drink tea", "Coffee", "Tea", "drinks"]] as const;
const venE = { all: (q: Q) => R(q.x, q.a + q.b + q.x + q.o), only: (q: Q) => (q.x < q.a ? R(q.x, q.a) : null), other: (q: Q) => R(q.x, q.b + q.x), either: (q: Q) => R(q.x, q.a + q.b + q.x), not: (q: Q) => R(q.a, q.a + q.x), whole: (q: Q) => R(q.a + q.x, q.a + q.b + q.x + q.o) };
const figVenn = figure({
  skill: "U7.S4", variant: "figVenn", level: 4, steps: 3, closer: "what", modeling: true, errs: venE,
  draw: (r) => ({ c: r.int(0, 3), a: r.int(3, 30), x: r.int(3, 20), b: r.int(3, 30), o: r.int(3, 25) }),
  fixed: { c: 0, a: 12, x: 8, b: 15, o: 5 },
  item: (q) => {
    const n = q.a + q.b + q.x + q.o, key = R(q.x, q.a + q.x), [many, one, does, also, L, M, verb] = SETS[q.c]!;
    if (n % 5 || n > 80 || q.a === q.b || key.d > 25n || new Set([q.a, q.x, q.b, q.o]).size < 4) return null;
    const what = also.split(" ").slice(1).join(" ");
    return {
      key,
      stem: `The Venn diagram shows how many of ${n} ${many} ${does}, ${also}, both or neither. One of the ${many} who ${does} will be chosen at random. What is the probability that this ${one} also ${verb} ${what}?`,
      visual: drawing(400, 262, `Venn diagram with two overlapping circles, ${L} and ${M}. ${L} only: ${q.a}. Both: ${q.x}. ${M} only: ${q.b}. Neither: ${q.o}.`, [{ k: "line", a: [6, 6], b: [394, 6], tone: "axis" }, { k: "line", a: [394, 6], b: [394, 256], tone: "axis" }, { k: "line", a: [394, 256], b: [6, 256], tone: "axis" }, { k: "line", a: [6, 256], b: [6, 6], tone: "axis" }, { k: "circle", at: [150, 142], r: 84 }, { k: "circle", at: [250, 142], r: 84 }, text(118, 44, L), text(282, 44, M), text(112, 148, q.a, "a"), text(200, 148, q.x, "x"), text(288, 148, q.b, "b"), text(368, 242, q.o, "o")]),
      sol: [[`Everyone in the ${L} circle is in the group to choose from.`, `${q.a} + ${q.x} = ${q.a + q.x}`], ["The overlap shows how many are in both circles.", String(q.x)], ["Divide.", `\\frac{${q.x}}{${q.a + q.x}}${key.d === BigInt(q.a + q.x) ? "" : ` = \\frac{${key.n}}{${key.d}}`}`]],
      hints: [`Which numbers are inside the ${L} circle?`, `The ${L} circle holds ${q.a} and ${q.x}. How many ${many} is that in all, and which of those numbers is in both circles?`],
      wrong: [["all", "conditional_wrong_denominator", "wrong-base", `Divided by all ${n} ${many}.`], ["only", "ratio_part_vs_whole", "missing-term", "Left the overlap out of the bottom of the fraction."], ["other", "conditional_wrong_denominator", "wrong-side", `Divided by the number in the ${M} circle.`], ["either", "conditional_wrong_denominator", "rule-almost-right", "Divided by everyone who is in at least one circle."], ["not", "wrong_target_quantity", "sign-slip", "Found the probability of not being in both circles."], ["whole", "conditional_wrong_denominator", "overgeneralize", `Found the probability of being in the ${L} circle.`]]
    };
  },
  read: (d) => R(num(d, "x"), num(d, "a") + num(d, "x"))
});

export const SHAPE_TYPES: readonly FigureType[] = [figFill, figGrowth, figAngles, figBetween, figNested, figAltitude, figEll, figFloor, figCone, figNeed, figTwoWay, figVenn];
