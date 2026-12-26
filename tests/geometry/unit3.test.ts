/**
 * Geometry Unit 3 questions, checked a second way: angles are measured from the drawing's own coordinates, pairs are
 * named from the drawing, and every proof rule is tested against many sets of real lines.
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { checkProof, createRng, formatProof, gradeProof, type Rng } from "@vdm/math-kernel";
import { config } from "../../courses/geometry/config.ts";
import { ASSESSMENT_BLUEPRINTS, TYPES, engine } from "../../courses/geometry/engine.ts";
import { finish, rngFor } from "../../courses/geometry/generators/kit.ts";
import { TEMPLATES, REASON, backing, cong, key, makeFamily, reorder, say, statementPool, supp, supports, toProof, type Fact, type Family, type ReasonId } from "../../courses/geometry/generators/proofs.ts";
import { SPOT_U3 } from "../../courses/geometry/generators/u3-mistake.ts";
import { plantError } from "../../courses/geometry/generators/u3-proofs.ts";
import { EXAMPLE_PICTURES } from "../../courses/geometry/lessons/pictures.ts";
import { U3_LESSONS } from "../../courses/geometry/lessons/u3.ts";
import { angleAt, checkFigure, describeFigure, distance, layoutFigure, type GeoFigureData, type Pt } from "../../packages/core/visuals/geo-figure.ts";

const SEEDS = Array.from({ length: 120 }, (_, i) => i + 1);
const ALL = [...Object.entries(TYPES).flatMap(([skill, types]) => types.map((t) => [skill, t.name] as const)), ["U3.S1", "spot_mistake"] as const];
const make = (skill: string, variant: string, seed: number): ProblemObject => engine.generate(skill, seed, { surface: "study", variant });
const figures = (p: ProblemObject): GeoFigureData[] => [p.visual, p.stimulus?.visual].flatMap((v) => (v?.type === "geo-figure" ? [(v as unknown as { data: GeoFigureData }).data] : []));
const nums = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);
const options = (p: ProblemObject) => p.multiSelectOptions!.filter((o) => typeof o !== "string");
const right = (p: ProblemObject): string => p.choices!.find((c) => c.isCorrect)!.label;

type AnglePart = Extract<GeoFigureData["parts"][number], { k: "angle" }>;
const angles = (f: GeoFigureData): AnglePart[] => f.parts.filter((p): p is AnglePart => p.k === "angle");
const measure = (f: GeoFigureData, a: AnglePart): number => angleAt(...(a.at.map((n) => f.points[n]!) as [Pt, Pt, Pt]));
const named = (f: GeoFigureData, n: number | string): AnglePart => angles(f).find((a) => a.name === String(n))!;

/* ---------- naming a pair from the drawing alone ---------- */
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Pt, b: Pt): number => a[0] * b[1] - a[1] * b[0];
const dot = (a: Pt, b: Pt): number => a[0] * b[0] + a[1] * b[1];
const level = (a: Pt, b: Pt): boolean => Math.abs(cross(a, b)) < 1e-6 * Math.hypot(...a) * Math.hypot(...b);
function pairInDrawing(f: GeoFigureData, a: AnglePart, b: AnglePart): string | null {
  const read = (x: AnglePart) => { const [p, v, q] = x.at.map((n) => f.points[n]!) as [Pt, Pt, Pt]; return { v, rays: [sub(p, v), sub(q, v)] as [Pt, Pt] }; };
  const [A, B] = [read(a), read(b)];
  if (distance(A.v, B.v) < 1e-6) {
    const opposite = A.rays.filter((r) => B.rays.some((s) => level(r, s) && dot(r, s) < 0)).length;
    return opposite === 2 ? "vertical" : opposite === 1 ? "linear" : null;
  }
  const along = sub(B.v, A.v);
  const look = (x: { rays: [Pt, Pt] }, toward: Pt) => { const t = x.rays.find((r) => level(r, along)); const o = x.rays.find((r) => !level(r, along)); return t && o ? { inside: dot(t, toward) > 0, side: Math.sign(cross(along, o)) } : null; };
  const [p, q] = [look(A, along), look(B, [-along[0], -along[1]])];
  if (!p || !q) return null;
  const same = p.side === q.side;
  if (p.inside !== q.inside) return same ? "corresponding" : null;
  return p.inside ? (same ? "sameInt" : "altInt") : same ? "sameExt" : "altExt";
}
const KIND: Record<string, string> = { "corresponding angles": "corresponding", "alternate interior angles": "altInt", "alternate exterior angles": "altExt", "same-side interior angles": "sameInt" };
const mustAdd = (k: string): boolean => k === "sameInt" || k === "linear";

describe("every Unit 3 question type", () => {
  it.each(ALL)("%s %s: draws, reads clearly, and never gives the answer away", (skill, variant) => {
    for (const seed of SEEDS) {
      const p = make(skill, variant, seed);
      const where = `${variant} ${seed}: ${p.promptText}`;
      expect(figures(p).length, where).toBeGreaterThan(0);
      for (const f of figures(p)) {
        expect(layoutFigure(f).labels.filter((l) => !l.clear).map((l) => l.s), where).toEqual([]);
        const words = describeFigure(f);
        // Marks and labels only: no conclusion, and no number that the question does not print.
        expect(words, where).not.toMatch(/congruent|supplementary|equal|must be/i);
        if (p.answer.type === "integer" && !nums(p.promptText).includes(Number(p.answer.canonical))) expect(nums(words), where).not.toContain(Number(p.answer.canonical));
      }
      expect(p.hints, where).toHaveLength(2);
      if (p.answer.type === "integer") for (const h of p.hints) expect(nums(h.replace(/angles? \d( and \d)?/gi, "").replace(/\\angle \d/g, "").replace(/angles \d/gi, "")), where).not.toContain(Number(p.answer.canonical));
      if (p.choices) for (const h of p.hints) expect(h.includes(right(p)) && !/^Line \d$/.test(right(p)), `${where} ${h}`).toBe(false);
      const shown = JSON.stringify([p.promptText, p.hints, p.steps, p.choices, p.misconceptions]).replaceAll("Correct!", "");
      expect(shown, where).not.toMatch(/homework|classroom|teacher|remediation|undefined|NaN|\bdegrees degrees\b|!/);
    }
  });

  it("each backup used after 100 failed tries is a working question", () => {
    // Random streams that always give the same place in the list, so most searches fail and use their backup.
    const stuck = (t: number): Rng => ({ ...createRng(1), int: (lo: number, hi: number) => Math.min(hi, lo + Math.floor(t * (hi - lo + 1))), pick: <T,>(xs: readonly T[]) => xs[Math.min(xs.length - 1, Math.floor(t * xs.length))]!, shuffle: <T,>(xs: readonly T[]) => [...xs] }) as Rng;
    for (const [skill, types] of [...Object.entries(TYPES), ["U3.S1", [SPOT_U3]] as const]) {
      for (const type of types) for (const t of [0, 0.2, 0.4, 0.5, 0.7, 0.99]) {
        const rng = stuck(t);
        const p = finish(skill, type, 1, "study", rng, type.make(rng));
        expect(p.answer.canonical.length, `${type.name} ${t}`).toBeGreaterThan(0);
        for (const f of figures(p)) layoutFigure(f);
      }
    }
  });
});

describe("answers measured from the drawing", () => {
  /** The value of `(3x + 10)°`, `x°`, `4x°` or `85°` at x. */
  const labelValue = (label: string, x: number): number => {
    const m = /^\(?(?:(\d*)x)?\s*([+−]?)\s*(\d+)?\)?°$/.exec(label)!;
    const a = label.includes("x") ? Number(m[1] || 1) * x : 0;
    return a + (m[3] ? Number(m[3]) * (m[2] === "−" ? -1 : 1) : 0);
  };
  const xOf = (p: ProblemObject): number => Number(p.steps.flatMap((s) => /^x = (\d+)$/.exec(s.latex ?? "")?.[1] ?? [])[0] ?? NaN);

  it.each([["U3.S1", "solve_x"], ["U3.S5", "triangle_x"], ["U3.S5", "exterior_angle"], ["U3.S5", "zigzag"]])("%s %s: every label is the real size of its angle", (skill, variant) => {
    for (const seed of SEEDS) {
      const p = make(skill, variant, seed);
      const f = figures(p)[0]!;
      for (const a of angles(f)) {
        const want = a.label === "?" ? Number(p.answer.canonical) : labelValue(a.label!, xOf(p));
        expect(measure(f, a), `${p.promptText} ${a.label}`).toBeCloseTo(want, 4);
      }
      if (variant === "exterior_angle") expect(measure(f, angles(f)[2]!)).toBeCloseTo(Number(p.answer.canonical), 4);
      if (variant === "zigzag") expect(measure(f, angles(f)[2]!)).toBeCloseTo(Number(p.answer.canonical), 4);
    }
  });

  it.each(["find_angle", "two_pairs"])("%s: the asked angle measures the answer", (variant) => {
    for (const seed of SEEDS) {
      const p = make("U3.S1", variant, seed);
      const n = /measure of angle (\d)/.exec(p.promptText)![1]!;
      const f = figures(p)[0]!;
      expect(measure(f, named(f, n)), p.promptText).toBeCloseTo(Number(p.answer.canonical), 4);
      const given = /Angle (\d) measures (\d+)°/.exec(p.promptText);
      if (given) expect(measure(f, named(f, given[1]!))).toBeCloseTo(Number(given[2]), 4);
    }
  });

  it("3.4: the point really is equidistant, and the distance segment is the shortest", () => {
    for (const seed of SEEDS) {
      for (const v of ["find_distance", "bisector_x"]) {
        const f = figures(make("U3.S4", v, seed))[0]!;
        const [a, b] = f.parts.filter((x) => x.k === "segment").slice(2, 4) as Array<{ ends: [string, string] }>;
        expect(distance(f.points[a!.ends[0]]!, f.points[a!.ends[1]]!)).toBeCloseTo(distance(f.points[b!.ends[0]]!, f.points[b!.ends[1]]!), 6);
      }
      const p = make("U3.S4", "distance_segment", seed);
      const f = figures(p)[0]!;
      const long = (s: string): number => { const [u, w] = /overline\{(.)(.)\}/.exec(s)!.slice(1); return distance(f.points[u!]!, f.points[w!]!); };
      const shortest = [...p.choices!].sort((x, y) => long(x.label) - long(y.label))[0]!;
      expect(shortest.isCorrect).toBe(true);
    }
  });

  it("3.4: only the right added fact puts the point on the perpendicular bisector", () => {
    for (const seed of SEEDS) {
      const p = make("U3.S4", "which_given", seed);
      const lines = [...p.promptText.matchAll(/= \(?(\d*)x ?([+-]?) ?(\d*)/g)].map((m) => (x: number) => Number(m[1] || 1) * x + (m[3] ? Number(`${m[2]}${m[3]}`) : 0));
      for (const c of p.choices!) {
        const x = /^\$x = (\d+)\$$/.exec(c.label);
        const works = !!x && (lines.length === 2 ? lines[0]!(Number(x[1])) === lines[1]!(Number(x[1])) : lines[0]!(Number(x[1])) === 90);
        expect(works, `${p.promptText} ${c.label}`).toBe(c.isCorrect);
        if (x) for (const l of lines) expect(l(Number(x[1]))).toBeGreaterThan(0);
      }
    }
  });
});

describe("pairs named from the drawing", () => {
  it("3.1: exactly one choice is the pair asked for", () => {
    for (const seed of SEEDS) {
      const p = make("U3.S1", "pair_name", seed);
      const f = figures(p)[0]!;
      const want = KIND[/names (.*)\?/.exec(p.promptText)![1]!];
      for (const c of p.choices!) { const [a, b] = nums(c.label); expect(pairInDrawing(f, named(f, a!), named(f, b!)) === want, `${p.promptText} ${c.label}`).toBe(c.isCorrect); }
    }
  });

  it("3.1: only the vertical angle must be equal when the lines are not parallel", () => {
    for (const seed of SEEDS) {
      const p = make("U3.S1", "must_equal", seed);
      const f = figures(p)[0]!;
      const base = named(f, /angle (\d)/.exec(p.promptText)![1]!);
      for (const c of p.choices!) expect(pairInDrawing(f, base, named(f, nums(c.label)[0]!)) === "vertical").toBe(c.isCorrect);
    }
  });

  /** Whether two measured angles at different crossings prove the lines parallel. */
  const proves = (f: GeoFigureData, a: number, ma: number, b: number, mb: number): boolean => {
    const k = pairInDrawing(f, named(f, a), named(f, b));
    if (!k || k === "vertical" || k === "linear") return false;
    return k === "sameInt" || k === "sameExt" ? ma + mb === 180 : ma === mb;
  };
  it("3.2: a fact is right exactly when it proves the lines parallel, and no fact is impossible at its own crossing", () => {
    for (const seed of SEEDS) for (const v of ["which_fact", "choose_all"]) {
      const p = make("U3.S2", v, seed);
      const f = figures(p)[0]!;
      const [, a, ma] = /angle (\d) = (\d+)/.exec(p.promptText)!.map(Number) as [number, number, number];
      const facts = p.choices?.map((c) => ({ label: c.label, ok: c.isCorrect })) ?? options(p).map((o) => ({ label: o.label, ok: p.answer.canonical.split(", ").includes(o.value) }));
      expect(facts.filter((o) => o.ok).length).toBeGreaterThanOrEqual(v === "choose_all" ? 2 : 1);
      expect(facts.some((o) => !o.ok)).toBe(true);
      for (const o of facts) {
        const [b, mb] = nums(o.label) as [number, number];
        expect(proves(f, a, ma, b, mb), `${p.promptText} ${o.label}`).toBe(o.ok);
        const k = pairInDrawing(f, named(f, a), named(f, b))!;
        if (k === "vertical") expect(mb).toBe(ma);
        if (k === "linear") expect(mb).toBe(180 - ma);
      }
    }
  });

  it("3.2: the reason and the equation fit the pair in the drawing", () => {
    for (const seed of SEEDS) {
      const p = make("U3.S2", "which_reason", seed);
      const f = figures(p)[0]!;
      const [a, ma, b, mb] = [...p.promptText.matchAll(/angle (\d) = (\d+)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]) as [number, number, number, number];
      expect(proves(f, a, ma, b, mb)).toBe(true);
      const name = Object.entries(KIND).find(([, k]) => k === pairInDrawing(f, named(f, a), named(f, b)))![0];
      expect(right(p).toLowerCase()).toBe(`converse of the ${name} theorem`);
      const q = make("U3.S2", "x_parallel", seed);
      const g = figures(q)[0]!;
      const [s, t] = angles(g) as [AnglePart, AnglePart];
      const at = (l: string): number => { const m = /(\d+)x ([+−]) (\d+)/.exec(l)!; return Number(m[1]) * Number(q.answer.canonical) + Number(m[3]) * (m[2] === "−" ? -1 : 1); };
      expect(mustAdd(pairInDrawing(g, s, t)!) ? at(s.label!) + at(t.label!) : at(s.label!) - at(t.label!)).toBe(mustAdd(pairInDrawing(g, s, t)!) ? 180 : 0);
    }
  });

  it("3.2: which lines are parallel, tested pair by pair", () => {
    const places = new Set<string>();
    for (const seed of SEEDS) {
      const p = make("U3.S2", "which_lines", seed);
      const f = figures(p)[0]!;
      const m = [...p.promptText.matchAll(/angle (\d) = (\d+)/g)].map((x) => Number(x[2]));
      const found = ([[1, 2], [1, 3], [2, 3]] as const).map(([a, b]) => proves(f, a, m[a - 1]!, b, m[b - 1]!));
      expect(p.choices!.map((c) => c.isCorrect), p.promptText).toEqual([...found, !found.some(Boolean)]);
      places.add(p.answer.canonical);
    }
    expect(places.size).toBe(4);
  });
});

/* ---------- proofs ---------- */
const FAMILIES = TEMPLATES.map((t) => [t.id, t] as const);
const family = (id: string, seed: number) => makeFamily(rngFor("test", seed, id), TEMPLATES.find((t) => t.id === id)!);
/** Real lines: a direction for each one. A fact is true or false of them, with no theorem involved. */
function holds(f: Family, fact: Fact, dir: Record<string, number>): boolean {
  const size = (n: number): number => { const s = f.scene.spots[n - 1]!; const ur = dir[f.scene.ts[s.t]!]! - dir[f.scene.hs[s.h]!]!; return s.q === "UR" || s.q === "LL" ? ur : 180 - ur; };
  if (fact.k === "cong") return size(fact.a) === size(fact.b);
  if (fact.k === "supp") return size(fact.a) + size(fact.b) === 180;
  const turn = Math.abs(dir[fact.a]! - dir[fact.b]!);
  return fact.k === "par" ? turn === 0 : turn === 90;
}
const mix = <T,>(xs: readonly T[], n: number): T[][] => (n === 0 ? [[]] : mix(xs, n - 1).flatMap((r) => xs.map((x) => [...r, x])));
const worlds = (f: Family): Array<Record<string, number>> => mix([0, 10, 25], f.scene.hs.length).flatMap((h) => mix([70, 90, 100, 115], f.scene.ts.length).map((t) => Object.fromEntries([...f.scene.hs.map((n, i) => [n, h[i]!] as const), ...f.scene.ts.map((n, i) => [n, t[i]!] as const)])));
const REASONS = (Object.keys(REASON) as ReasonId[]).filter((r) => r !== "given");
const PAIR: Partial<Record<ReasonId, string>> = { vertical: "vertical", linear: "linear", corr: "corresponding", aia: "altInt", aea: "altExt", ssi: "sameInt" };

describe.each(FAMILIES)("proof family %s", (id) => {
  it("every rule is true of every set of lines, and the givens do not already say what is proved", () => {
    for (const seed of [1, 2, 3, 4]) {
      const f = family(id, seed);
      const all = worlds(f);
      for (const fact of statementPool(f)) for (const r of REASONS) for (const needs of supports(f.scene, r, fact)) {
        const bad = all.filter((w) => needs.every((n) => holds(f, n, w)) && !holds(f, fact, w));
        expect(bad, `${r}: ${needs.map(say).join(", ")} -> ${say(fact)}`).toEqual([]);
      }
      const fits = all.filter((w) => f.givens.every((g) => holds(f, g, w)));
      expect(fits.length).toBeGreaterThan(0);
      expect(fits.every((w) => holds(f, f.prove, w))).toBe(true);
      for (const g of f.givens) expect(all.some((w) => f.givens.filter((x) => x !== g).every((x) => holds(f, x, w)) && !holds(f, f.prove, w)), `needs ${say(g)}`).toBe(true);
    }
  });

  it("each angle theorem is offered for exactly the pairs that the drawing shows", () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const f = family(id, seed);
      const fig = (f.figure as unknown as { data: GeoFigureData }).data;
      const n = f.scene.spots.length;
      for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) {
        const shown = pairInDrawing(fig, named(fig, a), named(fig, b));
        for (const [r, k] of Object.entries(PAIR) as Array<[ReasonId, string]>) {
          expect(supports(f.scene, r, cong(a, b)).length > 0, `${r} ${a} ${b}`).toBe(shown === k && !mustAdd(k));
          expect(supports(f.scene, r, supp(a, b)).length > 0, `${r} ${a} ${b}`).toBe(shown === k && mustAdd(k));
        }
      }
    }
  });

  it("the builder accepts every valid order and rejects a missing line or a wrong reason", () => {
    for (const seed of SEEDS.slice(0, 25)) {
      const f = family(id, seed);
      const rng = rngFor("test", seed, "proof");
      const p = toProof(rng, f);
      expect(gradeProof(p, formatProof(p.answer)).status).toBe("correct");
      const S = new Map(p.statements.map((s) => [s.text, s.id]));
      const R = new Map(p.reasons.map((r) => [r.text, r.id]));
      const write = (list: Family["path"]) => formatProof(list.map((x) => ({ statement: S.get(say(x.fact))!, reason: R.get(REASON[x.reason])! })));
      for (let k = 0; k < 6; k++) expect(gradeProof(p, write(reorder(rng, f))).status).toBe("correct");
      f.path.forEach((_, i) => { if (i < f.path.length - 1) expect(gradeProof(p, write(f.path.filter((__, j) => j !== i))).status, `without line ${i + 1}`).not.toBe("correct"); });
      f.path.forEach((x, i) => {
        for (const r of p.reasons) {
          const reason = (Object.keys(REASON) as ReasonId[]).find((q) => REASON[q] === r.text)!;
          const above = f.path.slice(0, i).map((y) => y.fact);
          const fine = reason === "given" ? f.givens.some((g) => key(g) === key(x.fact)) : backing(f.scene, reason, x.fact, above) !== null;
          const lines = p.answer.map((l, j) => (j === i ? { ...l, reason: r.id } : l));
          expect(checkProof(p, formatProof(lines)).lines[i] === "supported", `${say(x.fact)} by ${r.text}`).toBe(fine);
        }
      });
    }
  });

  it("a planted mistake is on one line only", () => {
    const tags = new Set<string>();
    for (const seed of SEEDS) {
      const f = family(id, seed);
      const e = plantError(rngFor("test", seed, "error"), f);
      tags.add(e.tag);
      const wrong = e.list.flatMap((x, i) => {
        const above = e.list.slice(0, i).map((y) => y.fact);
        const ok = x.reason === "given" ? f.givens.some((g) => key(g) === key(x.fact)) : backing(f.scene, x.reason, x.fact, above) !== null;
        return ok ? [] : [i];
      });
      expect(wrong).toEqual([e.at]);
    }
    expect(tags.size).toBeGreaterThan(1);
  });
});

describe("Unit 3 check", () => {
  const a = config.assessments.find((x) => x.id === "U3")!;
  it("has 15 questions, one proof to build, five at Level 3, and every skill, on every form", () => {
    expect(ASSESSMENT_BLUEPRINTS.U3).toHaveLength(a.itemCount);
    for (const form of ["A", "B", "A-2", "B-7"]) for (const seed of SEEDS.slice(0, 25)) {
      const { items } = engine.generateAssessment(a, form, seed, "exam");
      expect(items).toHaveLength(15);
      expect(items.filter((i) => i.problem.proof)).toHaveLength(1);
      expect(items.filter((i) => i.problem.answer.meta?.level === 3)).toHaveLength(5);
      expect(new Set(items.map((i) => i.problem.skillId)).size).toBe(5);
      expect(new Set(items.map((i) => i.problem.promptText)).size).toBe(15);
      expect(items.every((i) => i.problem.allowedTools.length === 0)).toBe(true);
    }
  });

  it("a twin is the same kind of question with something new in it", () => {
    for (const [skill, v] of ALL) {
      const p = make(skill, v, 9);
      const t = engine.generateTwin(p);
      expect(t.variant).toBe(v);
      expect(t.promptText).not.toBe(p.promptText);
    }
  });
});

describe("Unit 3 example figures", () => {
  // The value of x each example finds, and the labels it must match in the drawing.
  const X: Record<string, number> = { "U3.S1 equal": 15, "U3.S1 sum": 20, "U3.S5 exterior": 20, "U3.S5 expressions": 15 };
  const drawn = Object.entries(EXAMPLE_PICTURES).map(([key, v]) => [key, (v as unknown as { data: GeoFigureData }).data] as const);

  it("are all used by their own lesson", () => {
    const used = Object.entries(U3_LESSONS).flatMap(([skill, l]) => l.examples.flatMap((e) => (e.visual ? [[skill, e.visual] as const] : [])));
    expect(used).toHaveLength(drawn.length);
    for (const [key, v] of Object.entries(EXAMPLE_PICTURES)) expect(used.some(([skill, u]) => u === v && key.startsWith(skill)), key).toBe(true);
  });

  it("draw true figures, with every label clear at phone size", () => {
    for (const [key, f] of drawn) {
      expect(checkFigure(f), key).toEqual([]);
      for (const l of layoutFigure(f).labels) expect(l.clear, `${key} "${l.s}"`).toBe(true);
    }
  });

  it("match the numbers their examples find", () => {
    const fig = (key: string): GeoFigureData => drawn.find(([k]) => k === key)![1];
    for (const [key, x] of Object.entries(X)) for (const a of angles(fig(key))) {
      const [, m, sign, b] = /^\((\d+)x ([+−]) (\d+)\)°$/.exec(a.label!)!;
      expect(measure(fig(key), a), `${key} ${a.label}`).toBeCloseTo(Number(m) * x + (sign === "+" ? 1 : -1) * Number(b), 6);
    }
    const sizes: Array<[string, Record<string, number>]> = [["U3.S1 two", { 1: 110, 2: 70, 3: 70 }], ["U3.S2 facts", { 2: 68, 3: 68, 5: 112, 6: 68 }], ["U3.S2 three", { 1: 118, 2: 62, 3: 70 }]];
    for (const [key, want] of sizes) for (const [n, size] of Object.entries(want)) expect(measure(fig(key), named(fig(key), n)), `${key} angle ${n}`).toBeCloseTo(size, 6);
  });
});
