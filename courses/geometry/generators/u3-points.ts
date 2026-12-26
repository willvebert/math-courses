/** Unit 3: 3.4 Perpendicular Bisectors & Distance to a Line, and 3.5 Triangle Angle Sum, Exterior Angles & Added Lines. */
import type { VisualSpec } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import { geoSpec, triangleASA, type GeoPart, type Pt } from "../../../packages/core/visuals/geo-figure.ts";
import { anyTurn, clearFigure, degTex, degText, lin, linText, solveEqual, tries, type Cand, type QuestionType, type Step } from "./kit.ts";

const seg = (a: string, b: string): string => `$\\overline{${a}${b}}$`;
const deg = (n: number): string => `${n}^\\circ`;
const plug = (a: number, b: number, x: number): string => `${a === 1 ? x : `${a}(${x})`}${b === 0 ? "" : ` ${b < 0 ? "-" : "+"} ${Math.abs(b)}`}`;

/* ------------------------------ 3.4 ------------------------------ */
/** Letters for the ends of the segment, its midpoint and the point on the bisector. */
const LETTERS = [["A", "B", "M", "P"], ["C", "D", "M", "Q"], ["R", "S", "T", "P"], ["J", "K", "M", "Q"], ["E", "F", "G", "H"], ["X", "Y", "Z", "W"]] as const;
/** Half the segment, the height and the slanted side: right triangles with whole-number sides. */
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const;

interface Bisected { half: number; height: number; names: readonly [string, string, string, string]; labels?: { pa?: string; pb?: string; am?: string; pm?: string; ab?: string }; marks?: boolean; off?: number; notToScale?: boolean }
/** Segment AB with a point P joined to both ends. `off` moves P away from the bisector for figures that prove nothing. */
function bisected(rng: Rng, f: Bisected): VisualSpec {
  const [A, B, M, P] = f.names;
  const parts: GeoPart[] = [{ k: "segment", ends: [A, M], tone: "primary" }, { k: "segment", ends: [M, B], tone: "primary" }, { k: "segment", ends: [P, A] }, { k: "segment", ends: [P, B] }, { k: "segment", ends: [P, M] }];
  const side = (ends: [string, string], label?: string, ticks?: number) => { if (label !== undefined || ticks) parts.push({ k: "side", ends, ...(label !== undefined ? { label } : {}), ...(ticks ? { ticks } : {}) }); };
  side([A, M], f.labels?.am, f.marks ? 1 : 0);
  side([M, B], undefined, f.marks ? 1 : 0);
  side([P, A], f.labels?.pa);
  side([P, B], f.labels?.pb);
  side([P, M], f.labels?.pm);
  if (f.marks && !f.off) parts.push({ k: "angle", at: [P, M, B], right: true });
  return geoSpec({ points: { [A]: [-f.half, 0], [B]: [f.half, 0], [M]: [0, 0], [P]: [f.off ?? 0, f.height] }, parts, dots: [A, B, M, P], ...anyTurn(rng), ...(f.notToScale ? { notToScale: true } : {}) });
}
const THEOREM = "A point on the perpendicular bisector of a segment is equidistant from the endpoints of the segment.";

const findDistance: QuestionType = {
  name: "find_distance", level: 1, weight: 3, drill: true,
  make(rng) {
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.int(1, c > 20 ? 2 : 4);
    const [half, height] = (rng.int(0, 1) ? [a * k, b * k] : [b * k, a * k]) as [number, number];
    const long = c * k;
    const names = rng.pick(LETTERS);
    const [A, B, M, P] = names;
    const known = rng.int(0, 1) ? [A, B] : [B, A];
    // Flat and tall triangles leave no room for labels, so the drawing keeps a readable shape.
    const scale = half / height > 1.6 || height / half > 1.6;
    return {
      prompt: `Line $${P}${M}$ is the perpendicular bisector of ${seg(A, B)}. ${P}${known[0]} is ${long}, ${A}${M} is ${half}, and ${P}${M} is ${height}. Find $${P}${known[1]}$.`,
      visual: bisected(rng, { half: scale ? 1 : half, height: scale ? 1.2 : height, names, marks: true, labels: { [known[0] === A ? "pa" : "pb"]: String(long), am: String(half), pm: String(height) }, notToScale: scale }),
      answer: { k: "number", value: long, slips: [
        { value: height, tag: "wrong_segment_used", why: `That is $${P}${M}$, the distance from $${P}$ to the middle of the segment. The question asks for the distance from $${P}$ to $${known[1]}$.` },
        { value: half, tag: "wrong_segment_used", why: `That is half of $${A}${B}$. The question asks for the distance from $${P}$ to $${known[1]}$.` },
        { value: 2 * half, tag: "wrong_segment_used", why: `That is $${A}${B}$. The question asks for the distance from $${P}$ to $${known[1]}$.` }
      ] },
      hints: [`Point $${P}$ is on the perpendicular bisector of ${seg(A, B)}. What does that say about its distances to $${A}$ and $${B}$?`, `Compare $${P}${A}$ with $${P}${B}$. The other two lengths are not needed.`],
      steps: [
        { latex: `${P}${known[1]} = ${P}${known[0]}`, annotation: `${THEOREM} So $${P}$ is the same distance from $${A}$ and $${B}$.` },
        { latex: `${P}${known[1]} = ${long}`, annotation: `Check with the Pythagorean Theorem: $${half}^2 + ${height}^2 = ${half * half + height * height}$, and $${long}^2 = ${long * long}$.` }
      ]
    };
  }
};

/** Two different expressions that are equal lengths at a whole-number x. */
function equalLengths(rng: Rng): { x: number; long: number; one: readonly [number, number]; two: readonly [number, number] } {
  return tries(() => {
    const [x, long, a, c] = [rng.int(3, 14), rng.int(14, 60), rng.int(2, 8), rng.int(1, 7)];
    const [b, d] = [long - a * x, long - c * x];
    return a <= c || b === 0 || d === 0 || Math.abs(b) > 40 || Math.abs(d) > 40 || long === x ? null : { x, long, one: [a, b] as const, two: [c, d] as const };
  }, { x: 6, long: 23, one: [5, -7], two: [3, 5] });
}

const bisectorX: QuestionType = {
  name: "bisector_x", level: 2, weight: 3, drill: true,
  make(rng) {
    const names = rng.pick(LETTERS);
    const [A, B, M, P] = names;
    const e = equalLengths(rng);
    const [pa, pb] = rng.int(0, 1) ? [e.one, e.two] : [e.two, e.one];
    const length = rng.int(0, 2) === 0;
    const [ask, askExpr] = rng.int(0, 1) ? [`${P}${A}`, pa] : [`${P}${B}`, pb];
    const solve = solveEqual(e.one[0], e.one[1], e.two[0], e.two[1], `$${P}$ is on the perpendicular bisector of ${seg(A, B)}, so $${P}${A} = ${P}${B}$. Write the two expressions as equal.`, `Check: $${plug(...e.one, e.x)} = ${e.long}$ and $${plug(...e.two, e.x)} = ${e.long}$.`);
    return {
      prompt: `Line $${P}${M}$ is the perpendicular bisector of ${seg(A, B)}. $${P}${A} = ${lin(...pa)}$ and $${P}${B} = ${lin(...pb)}$. Find $${length ? ask : "x"}$.`,
      visual: bisected(rng, { half: 1, height: rng.pick([1.1, 1.3, 1.5]), names, marks: true, labels: { pa: linText(...pa), pb: linText(...pb) } }),
      answer: length
        ? { k: "number", value: e.long, slips: [{ value: e.x, tag: "stopped_at_x", why: `That is $x$. Put it into the expression for $${ask}$.` }] }
        : { k: "number", value: e.x, slips: [{ value: e.long, tag: "length_instead_of_x", why: `That is the length of ${seg(P, A)}. The question asks for $x$.` }] },
      hints: [`What is true about every point on the perpendicular bisector of a segment?`, `$${P}$ is equidistant from $${A}$ and $${B}$. Use that to write an equation.`],
      steps: length ? [...solve, { latex: `${ask} = ${plug(...askExpr, e.x)} = ${e.long}`, annotation: `Put $x = ${e.x}$ into the expression for $${ask}$.` }] : solve
    };
  }
};

const distanceSegment: QuestionType = {
  name: "distance_segment", level: 2, weight: 2, drill: false,
  make(rng) {
    const P = rng.pick(["P", "Q", "T", "K"]);
    const line = rng.pick(["m", "n", "k", "j"]);
    const feet = [...rng.pick([["A", "B", "C", "D"], ["E", "F", "G", "H"], ["R", "S", "U", "V"], ["W", "X", "Y", "Z"]])];
    const at = rng.int(0, 3);
    const xs = [0, 1, 2, 3].map((i) => (i - at) * 1.5);
    const names = rng.int(0, 1) ? feet : [...feet].reverse();
    const foot = names[at]!;
    const edge = at === 3 ? names[2]! : names[at + 1]!;
    return {
      prompt: `Points $${feet[0]}$, $${feet[1]}$, $${feet[2]}$ and $${feet[3]}$ are on line $${line}$. Which segment gives the distance from $${P}$ to line $${line}$?`,
      visual: geoSpec({
        points: { [P]: [0, 3], ...Object.fromEntries(names.map((n, i) => [n, [xs[i]!, 0] as Pt])) },
        parts: [{ k: "line", through: [names[0]!, names[3]!], past: 0.8, name: line }, ...names.map((n): GeoPart => ({ k: "segment", ends: [P, n] })), { k: "angle", at: [P, foot, edge], right: true }],
        dots: [P, ...names],
        alt: `Points ${names.join(", ")} are on line ${line}, in that order. Segments join ${P} to each of them. Angle ${P}${foot}${edge} has a right-angle mark.`,
        ...anyTurn(rng)
      }),
      answer: { k: "choice", choices: names.map((n): Cand => (n === foot ? { text: seg(P, n), right: true } : { text: seg(P, n), tag: "slanted_distance", why: `${seg(P, n)} meets line $${line}$ at a slant, so it is longer than the shortest path. The distance to a line is measured along a perpendicular segment.` })) },
      hints: ["The distance from a point to a line is the length of the shortest path between them.", `Which segment is perpendicular to line $${line}$? Look for a mark, not for a segment that looks vertical.`],
      steps: [
        { annotation: "The distance from a point to a line is the length of the perpendicular segment from the point to the line." },
        { annotation: `${seg(P, foot)} has a right-angle mark where it meets line $${line}$. Every other segment is the hypotenuse of a right triangle that has ${seg(P, foot)} as a leg, so every other segment is longer.` }
      ]
    };
  }
};

const whichGiven: QuestionType = {
  name: "which_given", level: 3, weight: 2, drill: false,
  make(rng) {
    const names = rng.pick(LETTERS);
    const [A, B, M, P] = names;
    const ask = `Which added fact would prove that $${P}$ is on the perpendicular bisector of ${seg(A, B)}?`;
    const height = rng.pick([1.4, 1.7]);
    if (rng.int(0, 1)) {
      const e = equalLengths(rng);
      const [pa, pb] = rng.int(0, 1) ? [e.one, e.two] : [e.two, e.one];
      // The wrong value of x must still give real lengths.
      const off = tries(() => { const o = e.x + rng.pick([-2, -1, 1, 2]); return [pa, pb].every(([p, q]) => p * o + q > 0) ? o : null; }, e.x + 1);
      const [u, v] = [pa[0] * off + pa[1], pb[0] * off + pb[1]];
      return {
        prompt: `Point $${M}$ is on ${seg(A, B)}. $${P}${A} = ${lin(...pa)}$ and $${P}${B} = ${lin(...pb)}$. ${ask}`,
        visual: bisected(rng, { half: 1.4, height, off: rng.pick([-0.5, 0.5]), names, labels: { pa: linText(...pa), pb: linText(...pb) }, notToScale: true }),
        answer: { k: "choice", choices: [
          { text: `$x = ${e.x}$`, right: true },
          { text: `$x = ${off}$`, tag: "converse_missed", why: `When $x = ${off}$, $${P}${A} = ${u}$ and $${P}${B} = ${v}$. The distances are different, so $${P}$ is not on the perpendicular bisector.` },
          { text: `$${A}${M} = ${M}${B}$`, tag: "bisector_not_perp", why: `This makes $${M}$ the midpoint, so ${seg(P, M)} bisects ${seg(A, B)}. Nothing says that it is perpendicular to ${seg(A, B)}.` },
          { text: `$\\overline{${P}${M}} \\perp \\overline{${A}${B}}$`, tag: "perp_not_bisector", why: `This gives a right angle. Nothing says that $${M}$ is the midpoint of ${seg(A, B)}.` }
        ] },
        hints: ["There are two ways to prove it: show a right angle at the midpoint, or show equal distances to the endpoints.", `One fact can do it only if it gives $${P}${A} = ${P}${B}$. When does that happen?`],
        steps: [
          { annotation: `The converse of the Perpendicular Bisector Theorem says that a point equidistant from $${A}$ and $${B}$ is on the perpendicular bisector of ${seg(A, B)}. So look for a fact that makes $${P}${A} = ${P}${B}$.` },
          ...solveEqual(e.one[0], e.one[1], e.two[0], e.two[1], "Set the two distances equal.", `Both distances are then ${e.long}.`),
          { annotation: `A midpoint alone does not give a right angle, and a right angle alone does not give a midpoint. Only $x = ${e.x}$ is enough.` }
        ]
      };
    }
    const x = rng.int(6, 20);
    const a = rng.int(2, 4);
    const b = 90 - a * x;
    const off = x + rng.pick([-3, -2, 2, 3]);
    return {
      prompt: `Point $${M}$ is the midpoint of ${seg(A, B)}, and $m\\angle ${P}${M}${A} = ${degTex(a, b)}$. ${ask}`,
      visual: bisected(rng, { half: 1.4, height, off: rng.pick([-0.35, 0.35]), names, marks: true, notToScale: true }),
      answer: { k: "choice", choices: [
        { text: `$x = ${x}$`, right: true },
        { text: `$x = ${off}$`, tag: "bisector_not_perp", why: `When $x = ${off}$, the angle at $${M}$ is $${deg(a * off + b)}$. Line $${P}${M}$ still bisects ${seg(A, B)}, but it is not perpendicular.` },
        { text: `$${A}${B} = 2 \\cdot ${A}${M}$`, tag: "bisector_not_perp", why: `This is already known, because $${M}$ is the midpoint. A bisector does not have to be perpendicular.` },
        { text: `$${P}${M} = ${A}${M}$`, tag: "converse_missed", why: `This compares $${P}${M}$ with half of ${seg(A, B)}. It does not show that $${P}$ is equidistant from $${A}$ and $${B}$.` }
      ] },
      hints: [`$${M}$ is already the midpoint. What else must be true about line $${P}${M}$?`, `A perpendicular bisector makes a right angle at the midpoint. Which fact gives a right angle at $${M}$?`],
      steps: [
        { annotation: `$${M}$ is the midpoint, so line $${P}${M}$ bisects ${seg(A, B)}. It is the perpendicular bisector only if the angle at $${M}$ is a right angle.` },
        { latex: `${lin(a, b)} = 90`, annotation: "Set the angle equal to 90°." },
        ...(b === 0 ? [] : [{ latex: `${lin(a, 0)} = ${90 - b}`, annotation: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} ${b > 0 ? "from" : "to"} both sides.` }]),
        { latex: `x = ${x}`, annotation: `Divide both sides by ${a}. Then line $${P}${M}$ is perpendicular to ${seg(A, B)} at its midpoint.` }
      ]
    };
  }
};

/* ------------------------------ 3.5 ------------------------------ */
const TRI = [["A", "B", "C"], ["D", "E", "F"], ["J", "K", "L"], ["P", "Q", "R"], ["R", "S", "T"], ["X", "Y", "Z"], ["G", "H", "K"]] as const;
const sound = (a: number, b: number): boolean => a >= 32 && b >= 32 && 180 - a - b >= 32;
const sumWhy = "The angles of a triangle add to 180°.";

const triangleX: QuestionType = {
  name: "triangle_x", level: 1, weight: 3, drill: true,
  make(rng) {
    const [A, B, C] = rng.pick(TRI);
    const k = rng.pick([1, 1, 2, 3, 4]);
    const { a, b, c } = tries(() => { const [p, q] = [rng.int(32, 100), rng.int(32, 100)]; const r = 180 - p - q; return sound(p, q) && r % k === 0 && p !== r && q !== r && p + q !== r ? { a: p, b: q, c: r } : null; }, { a: 47, b: 61, c: 72 });
    const [pa, pb, pc] = triangleASA(a, 5, b);
    const x = c / k;
    return {
      prompt: `The angles of triangle $${A}${B}${C}$ measure $${deg(a)}$, $${deg(b)}$ and $${degTex(k, 0).replace(/[()]/g, "")}$. Find $x$.`,
      visual: geoSpec({ points: { [A]: pa, [B]: pb, [C]: pc }, parts: [{ k: "polygon", at: [A, B, C] }, { k: "angle", at: [C, A, B], label: `${a}°` }, { k: "angle", at: [A, B, C], label: `${b}°` }, { k: "angle", at: [A, C, B], label: k === 1 ? "x°" : `${k}x°` }], ...anyTurn(rng) }),
      answer: { k: "number", value: x, slips: [
        { value: (360 - a - b) / k, tag: "sum_to_360", why: "You used 360°. The angles of a triangle add to 180°." },
        { value: a + b, tag: "stopped_at_sum", why: "That is the sum of the two known angles. Subtract it from 180°." },
        ...(k > 1 ? [{ value: c, tag: "angle_instead_of_x", why: `That is the third angle, $${k}x$. The question asks for $x$.` }] : [])
      ] },
      hints: ["What do the three angles of a triangle add to?", "Add the two angles you know. Then find what is left for the third angle."],
      steps: [
        { latex: `${k === 1 ? "x" : `${k}x`} + ${a} + ${b} = 180`, annotation: sumWhy },
        { latex: `${k === 1 ? "x" : `${k}x`} + ${a + b} = 180`, annotation: "Add the known angles." },
        { latex: `${k === 1 ? "x" : `${k}x`} = ${c}`, annotation: `Subtract ${a + b} from both sides.${k === 1 ? ` Check: $${c} + ${a} + ${b} = 180$.` : ""}` },
        ...(k > 1 ? [{ latex: `x = ${x}`, annotation: `Divide both sides by ${k}. Check: $${k}(${x}) + ${a} + ${b} = 180$.` }] : [])
      ]
    };
  }
};

const exterior: QuestionType = {
  name: "exterior_angle", level: 2, weight: 3, drill: true,
  make(rng) {
    const [A, B, C] = rng.pick(TRI);
    const D = ["D", "N", "W", "M"].find((n) => ![A, B, C].includes(n as never))!;
    const draw = (a: number, b: number, la: string, lb: string, le: string): VisualSpec => {
      // The exterior angle is at C, on side AC extended past C to D.
      const [pa, pc, pb] = triangleASA(a, 5, 180 - a - b);
      return clearFigure(() => geoSpec({
        points: { [A]: pa, [B]: pb, [C]: pc, [D]: [7.6, 0] },
        parts: [{ k: "polygon", at: [A, B, C] }, { k: "segment", ends: [C, D], tone: "primary" }, { k: "angle", at: [B, A, C], label: la }, { k: "angle", at: [A, B, C], label: lb }, { k: "angle", at: [B, C, D], label: le }],
        dots: [D],
        alt: `Triangle ${A}${B}${C}, with side ${A}${C} extended past ${C} to ${D}. Angle ${A} is labeled ${la.replace("°", " degrees")}. Angle ${B} is labeled ${lb.replace("°", " degrees")}. Angle ${B}${C}${D} is labeled ${le.replace("°", " degrees")}.`,
        ...anyTurn(rng)
      }));
    };
    const head = `Side ${seg(A, C)} of triangle $${A}${B}${C}$ is extended to $${D}$.`;
    const goal = `Find the measure of exterior angle $${B}${C}${D}$ in degrees.`;
    const theorem = `An exterior angle of a triangle equals the sum of the two angles that are not beside it, $\\angle ${A}$ and $\\angle ${B}$.`;
    const beside = (ext: number) => ({ value: 180 - ext, tag: "exterior_equals_adjacent", why: `That is $\\angle ${A}${C}${B}$, the angle inside the triangle at $${C}$. The exterior angle and that angle are a linear pair, so they add to 180°.` });
    if (rng.int(0, 1)) {
      const { a, b } = tries(() => { const [p, q] = [rng.int(32, 95), rng.int(32, 95)]; return sound(p, q) && p + q !== 90 ? { a: p, b: q } : null; }, { a: 52, b: 71 });
      return {
        prompt: `${head} $m\\angle ${A} = ${deg(a)}$ and $m\\angle ${B} = ${deg(b)}$. ${goal}`,
        visual: draw(a, b, `${a}°`, `${b}°`, "?"),
        answer: { k: "number", value: a + b, slips: [beside(a + b), { value: 360 - a - b, tag: "sum_to_360", why: "You used 360°. Use the two angles that are not beside the exterior angle." }] },
        hints: [`Which two angles of the triangle are not beside $\\angle ${B}${C}${D}$?`, "An exterior angle is equal to the sum of those two angles."],
        steps: [{ latex: `m\\angle ${B}${C}${D} = m\\angle ${A} + m\\angle ${B}`, annotation: theorem }, { latex: `m\\angle ${B}${C}${D} = ${a} + ${b} = ${a + b}`, annotation: `Check: the angle inside at $${C}$ is $180 - ${a} - ${b} = ${180 - a - b}$, and $${180 - a - b} + ${a + b} = 180$.` }]
      };
    }
    const e = tries(() => {
      const [x, a, b] = [rng.int(5, 20), rng.int(32, 95), rng.int(32, 95)];
      const [p, q, r] = [rng.int(1, 4), rng.int(1, 4), rng.int(3, 9)];
      const [bp, bq, br] = [a - p * x, b - q * x, a + b - r * x];
      return !sound(a, b) || a + b === 90 || r <= p + q || [bp, bq, br].some((n) => Math.abs(n) > 45) || bp === 0 || bq === 0 || bp + bq === 0 ? null : { x, a, b, one: [p, bp] as const, two: [q, bq] as const, ext: [r, br] as const };
    }, { x: 12, a: 41, b: 58, one: [3, 5] as const, two: [4, 10] as const, ext: [8, 3] as const });
    const ext = e.a + e.b;
    return {
      prompt: `${head} $m\\angle ${A} = ${degTex(...e.one)}$, $m\\angle ${B} = ${degTex(...e.two)}$ and $m\\angle ${B}${C}${D} = ${degTex(...e.ext)}$. ${goal}`,
      visual: draw(e.a, e.b, degText(...e.one), degText(...e.two), degText(...e.ext)),
      answer: { k: "number", value: ext, slips: [{ value: e.x, tag: "stopped_at_x", why: `That is $x$. Put it into $${lin(...e.ext)}$ to find the angle.` }, beside(ext)] },
      hints: [`Which two angles of the triangle are not beside $\\angle ${B}${C}${D}$?`, "The exterior angle is equal to the sum of those two angles. Write an equation, solve for $x$, and then find the angle."],
      steps: [
        { annotation: theorem },
        { latex: `${lin(...e.ext)} = (${lin(...e.one)}) + (${lin(...e.two)})`, annotation: "Write that as an equation." },
        ...solveEqual(e.ext[0], e.ext[1], e.one[0] + e.two[0], e.one[1] + e.two[1], "Combine like terms.", ""),
        { latex: `m\\angle ${B}${C}${D} = ${plug(...e.ext, e.x)} = ${ext}`, annotation: `Put $x = ${e.x}$ into the expression for the exterior angle. Check: $${e.a} + ${e.b} = ${ext}$.` }
      ].map((s): Step => ({ ...s, annotation: s.annotation.trim() }))
    };
  }
};

const addedLine: QuestionType = {
  name: "added_line", level: 2, weight: 2, drill: false,
  make(rng) {
    const base = rng.pick(TRI);
    const [A, B, C] = rng.shuffle([...base]) as [string, string, string];
    const tri = base.join("");
    const [a, b] = tries(() => { const [p, q] = [rng.int(42, 75), rng.int(42, 75)]; return sound(p, q) && Math.abs(p - q) > 6 ? [p, q] : null; }, [50, 66]);
    const [pa, pb, pc] = triangleASA(a!, 5, b!);
    const points = { [A]: pa, [B]: pb, [C]: pc };
    const plain: GeoPart = { k: "polygon", at: [A, B, C] };
    const turn = anyTurn(rng);
    const side = `\\overline{${[A, B].sort().join("")}}`;
    const close: Step = { annotation: `Now the three angles at $${C}$ form a straight line, and they are congruent to the three angles of the triangle. So the angles of the triangle add to 180°.` };
    if (rng.int(0, 1)) {
      return {
        prompt: `To prove that the angles of triangle $${tri}$ add to 180°, you add one line through $${C}$. Which line lets you use alternate interior angles?`,
        visual: geoSpec({ points, parts: [plain], ...turn }),
        answer: { k: "choice", choices: [
          { text: `The line through $${C}$ parallel to $${side}$`, right: true },
          { text: `The line through $${C}$ perpendicular to $${side}$`, tag: "wrong_added_line", why: `That line makes two right triangles. It has no parallel partner, so there are no congruent alternate interior angles to use.` },
          { text: `The line through $${C}$ and the midpoint of $${side}$`, tag: "wrong_added_line", why: `That line cuts $${side}$ in half. It has no parallel partner, so there are no congruent alternate interior angles to use.` },
          { text: `The line through $${C}$ that bisects $\\angle ${C}$`, tag: "wrong_added_line", why: `That line splits the angle at $${C}$. It does not move the other two angles to $${C}$.` }
        ] },
        hints: ["Alternate interior angles are congruent only when two lines have a special relationship. Which one?", `You want copies of the angles at $${A}$ and $${B}$ to appear at $${C}$, beside the angle that is already there.`],
        steps: [{ annotation: `Draw the line through $${C}$ parallel to $${side}$. The Parallel Postulate says that there is exactly one.` }, { annotation: `The sides $\\overline{${[A, C].sort().join("")}}$ and $\\overline{${[B, C].sort().join("")}}$ are transversals. By the Alternate Interior Angles Theorem, the angles at $${A}$ and $${B}$ have congruent partners at $${C}$.` }, close]
      };
    }
    const l = rng.pick(["m", "n", "k"]);
    return {
      prompt: `A proof about triangle $${tri}$ begins, "Draw line $${l}$ through $${C}$ parallel to $${side}$." Which reason allows this line to be drawn?`,
      visual: geoSpec({ points: { ...points, u1: [pc[0] - 2, pc[1]], u2: [pc[0] + 2, pc[1]] }, parts: [plain, { k: "line", through: ["u1", "u2"], past: 0.6, name: l, dash: true }], alt: `Triangle ${A}${B}${C}. Dashed line ${l} passes through ${C}.`, ...turn }),
      answer: { k: "choice", choices: [
        { text: "Parallel Postulate", right: true },
        { text: "Alternate Interior Angles Theorem", tag: "added_line_not_justified", why: "That theorem is used after the line is drawn. It compares angles, and it does not say that the line exists." },
        { text: "Triangle Angle Sum Theorem", tag: "circular_reasoning", why: "That is what the proof is trying to show, so it cannot be used as a reason." },
        { text: "Definition of parallel lines", tag: "added_line_not_justified", why: `The definition says what "parallel" means. It does not say that there is such a line through $${C}$.` }
      ] },
      hints: ["An added line needs a reason, like every other line of a proof. The reason must say that the line exists.", `Which fact is about a line and a point that is not on it?`],
      steps: [{ annotation: `$${C}$ is a point that is not on line $${[A, B].sort().join("")}$.` }, { annotation: "The Parallel Postulate says that through a point not on a line, there is exactly one line parallel to the given line. So the added line exists, and there is only one." }]
    };
  }
};

/** A and B on parallel lines, with P between them. C and D are points on the lines. */
const zigzag: QuestionType = {
  name: "zigzag", level: 3, weight: 2, drill: true,
  make(rng) {
    const [m, n] = rng.pick([["m", "n"], ["j", "k"], ["r", "s"]] as const);
    const mode = rng.int(0, 2);
    const e = tries(() => {
      const [a, b] = [rng.int(28, 68), rng.int(28, 68)];
      if (Math.abs(a - b) < 3 || a + b === 90) return null;
      const [x, p, q, r] = [rng.int(4, 16), rng.int(1, 5), rng.int(1, 5), rng.int(3, 11)];
      const [bp, bq, br] = [a - p * x, b - q * x, a + b - r * x];
      if (mode === 2 && (r <= p + q || [bp, bq, br].some((v) => Math.abs(v) > 40) || bp === 0 || bq === 0 || bp + bq === 0)) return null;
      return { a, b, x, one: [p, bp] as const, two: [q, bq] as const, sum: [r, br] as const };
    }, { a: 38, b: 47, x: 9, one: [3, 11] as const, two: [4, 11] as const, sum: [8, 13] as const });
    const { a, b } = e;
    const total = a + b;
    const rad = Math.PI / 180;
    const [ax, bx] = [-2.8 / Math.tan(a * rad), -3 / Math.tan(b * rad)];
    // C is on m. It is on the side of A toward P, or on the other side when the obtuse angle is given.
    const back = mode === 1;
    const cx = back ? ax - 2 : Math.max(ax + 2.4, 0.9);
    const dx = Math.max(bx + 2.4, 0.9);
    const la = mode === 2 ? degText(...e.one) : `${back ? 180 - a : a}°`;
    const lb = mode === 2 ? degText(...e.two) : `${b}°`;
    const lp = mode === 2 ? degText(...e.sum) : "?";
    const right = Math.max(cx, dx, 1.2);
    const left = Math.min(ax, bx, cx);
    const visual = clearFigure(() => geoSpec({
      points: { P: [0, 0], A: [ax, 2.8], B: [bx, -3], C: [cx, 2.8], D: [dx, -3], m1: [left, 2.8], m2: [right, 2.8], n1: [left, -3], n2: [right, -3] },
      parts: [
        { k: "line", through: ["m1", "m2"], past: 0.8, name: m, arrows: 1 }, { k: "line", through: ["n1", "n2"], past: 0.8, name: n, arrows: 1 },
        { k: "segment", ends: ["A", "P"] }, { k: "segment", ends: ["P", "B"] },
        { k: "angle", at: ["C", "A", "P"], label: la }, { k: "angle", at: ["D", "B", "P"], label: lb }, { k: "angle", at: ["A", "P", "B"], label: lp }
      ],
      dots: ["A", "B", "C", "D", "P"],
      alt: `Lines ${m} and ${n} are marked parallel. A and C are on ${m}, B and D are on ${n}, and P is between the lines. Segments join P to A and to B. Angle CAP is labeled ${la.replace("°", " degrees")}, angle DBP is labeled ${lb.replace("°", " degrees")} and angle APB is labeled ${lp === "?" ? "with a question mark" : lp.replace("°", " degrees")}.`,
      ...anyTurn(rng)
    }));
    const head = `Lines $${m}$ and $${n}$ are parallel, and $P$ is between them.`;
    const goal = "Find the measure of angle $APB$ in degrees.";
    const add: Step = { annotation: `Draw a line through $P$ parallel to $${m}$. The Parallel Postulate says that there is exactly one. It is also parallel to $${n}$, and it splits $\\angle APB$ into two parts.` };
    const split: Step = { annotation: `By the Alternate Interior Angles Theorem, one part is congruent to ${back ? "the acute angle at $A$" : "$\\angle CAP$"} and the other is congruent to $\\angle DBP$.` };
    const hint1 = `Add a line through $P$ that is parallel to $${m}$ and $${n}$. It splits $\\angle APB$ into two parts.`;
    const slip = { value: 180 - total, tag: "sum_to_180", why: "You subtracted from 180°. The added line shows that the two parts of the angle add to give angle $APB$." };
    if (mode === 2) {
      return {
        prompt: `${head} $m\\angle CAP = ${degTex(...e.one)}$, $m\\angle DBP = ${degTex(...e.two)}$ and $m\\angle APB = ${degTex(...e.sum)}$. ${goal}`,
        visual,
        answer: { k: "number", value: total, slips: [{ value: e.x, tag: "stopped_at_x", why: `That is $x$. Put it into $${lin(...e.sum)}$ to find angle $APB$.` }, slip] },
        hints: [hint1, "Each part is congruent to one of the other labeled angles. Write an equation that says the two parts add to $\\angle APB$."],
        steps: [add, split, { latex: `${lin(...e.sum)} = (${lin(...e.one)}) + (${lin(...e.two)})`, annotation: "The two parts add to the whole angle." },
          ...solveEqual(e.sum[0], e.sum[1], e.one[0] + e.two[0], e.one[1] + e.two[1], "Combine like terms.", "").map((s) => ({ ...s, annotation: s.annotation.trim() })),
          { latex: `m\\angle APB = ${plug(...e.sum, e.x)} = ${total}`, annotation: `Put $x = ${e.x}$ into the expression for $\\angle APB$. Check: $${a} + ${b} = ${total}$.` }]
      };
    }
    return {
      prompt: `${head} $m\\angle CAP = ${deg(back ? 180 - a : a)}$ and $m\\angle DBP = ${deg(b)}$. ${goal}`,
      visual,
      answer: { k: "number", value: total, slips: [slip, ...(back ? [{ value: 180 - a + b, tag: "obtuse_not_converted", why: `$\\angle CAP$ opens away from $P$. First find the acute angle at $A$ that makes a linear pair with it.` }] : []), { value: Math.abs(a - b), tag: "subtracted_parts", why: "You subtracted the two parts. They are side by side at $P$, so add them." }] },
      hints: [hint1, back ? "$\\angle CAP$ is obtuse. Find the angle beside it at $A$ first. Then use alternate interior angles for each part." : "Use alternate interior angles for each part. Which labeled angle is each part congruent to?"],
      steps: [
        ...(back ? [{ latex: `180 - ${180 - a} = ${a}`, annotation: `$\\angle CAP$ and the acute angle at $A$ are a linear pair, so they add to 180°.` }] : []),
        add, split,
        { latex: `m\\angle APB = ${a} + ${b} = ${total}`, annotation: "Add the two parts." }
      ]
    };
  }
};

export const S34: readonly QuestionType[] = [findDistance, bisectorX, distanceSegment, whichGiven];
export const S35: readonly QuestionType[] = [triangleX, exterior, addedLine, zigzag];
