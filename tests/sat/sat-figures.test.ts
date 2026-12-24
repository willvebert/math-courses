/** Step 4 of round 2: questions with figures. Answers read back from the drawing, honest labels, phone readability, share on tests. */
import { describe, expect, it, vi } from "vitest";
import type { ProblemObject, SvgNode } from "@vdm/contracts";
import { config } from "../../courses/sat-math/config.ts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { engine, generateSkill, verifyItem } from "../../courses/sat-math/engine.ts";
import { ALWAYS_SHOWN, FIGURE_LEVELS, SOMETIMES_SHOWN } from "../../courses/sat-math/figure-levels.ts";
import { FIGURES } from "../../courses/sat-math/generators/figures.ts";
import { GRAPH_GENERATORS, GRAPH_PREFIX } from "../../courses/sat-math/generators/graphs.ts";
import { HARD_VARIANT, hardSeed, testSeed } from "../../courses/sat-math/generators/index.ts";
import { MOCK_TOP_TYPES, typeKey } from "../../courses/sat-math/top-types.ts";
import { visuals } from "../../courses/sat-math/visuals.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";
import { CustomVisualSchemaGuard } from "./visual-guard.ts";

vi.setConfig({ testTimeout: 30_000 });
const isGraph = (p: ProblemObject): boolean => p.variant?.startsWith(GRAPH_PREFIX) ?? false;
const drawn = (p: ProblemObject): p is ProblemObject & { visual: { type: string; data: Record<string, unknown> } } => p.visual !== null && p.visual.type in visuals;
const sampleOf = (id: string, n: number, surface: "study" | "exam" = "study"): ProblemObject[] => Array.from({ length: n }, (_, i) => generateSkill(id, testSeed(i * 7919 + 1), { surface }));
const GRAPHS = Object.keys(GRAPH_GENERATORS).map((id) => [id, sampleOf(id, 600).filter(isGraph)] as const);
const besides = (key: string): ProblemObject[] => {
  const [id, variant] = key.split(" ") as [string, string];
  const hard = variant.startsWith("hard-");
  return Array.from({ length: 900 }, (_, i) => (hard ? generateSkill(id, hardSeed(((i * 7919) % 65536) * 65536), { surface: "study", variant: HARD_VARIANT }) : generateSkill(id, i * 7919 + 1, { surface: "study" }))).filter((p) => p.variant === variant);
};
const BESIDE = Object.keys(FIGURES).map((key) => [key, besides(key)] as const);

/* ---------- geometry of a drawing at 390 px, where the app enlarges text ---------- */
type Box = { s: string; x0: number; x1: number; y0: number; y1: number };
type Seg = [number, number, number, number];
const flat = (nodes: readonly SvgNode[]): SvgNode[] => nodes.flatMap((n) => [n, ...flat(n.children ?? [])]);
const phone = (n: number): number => Math.max(n * 1.2, Math.min(n * 1.65, 20));
function parts(p: ProblemObject & { visual: { type: string; data: Record<string, unknown> } }) {
  const v = visuals[p.visual.type]!(p.visual.data);
  const all = flat(v.nodes);
  const texts = all.filter((n) => n.tag === "text").map((n): Box => {
    const a = n.attrs as Record<string, number | string>;
    const size = phone(Number(a["font-size"]));
    const w = (n.text ?? "").length * size * (n.text!.length > 12 ? 0.47 : 0.56);
    const x0 = Number(a.x) - (a["text-anchor"] === "middle" ? w / 2 : a["text-anchor"] === "end" ? w : 0);
    return { s: n.text ?? "", x0, x1: x0 + w, y0: Number(a.y) - size * 0.72, y1: Number(a.y) + size * 0.04 };
  });
  const segs = all.flatMap((n): Seg[] => {
    const a = n.attrs as Record<string, number | string>;
    if (n.tag === "line") return [[Number(a.x1), Number(a.y1), Number(a.x2), Number(a.y2)]];
    const oval = (cx: number, cy: number, rx: number, ry: number): Array<[number, number]> => Array.from({ length: 73 }, (_, i) => [cx + rx * Math.cos((i * Math.PI) / 36), cy + ry * Math.sin((i * Math.PI) / 36)]);
    // A cone's or cylinder's rim is two half ellipses, each drawn as `M x y A rx ry 0 0 s x2 y`.
    const rim = /^M ([\d.]+) ([\d.]+) A ([\d.]+) ([\d.]+) 0 0 [01] ([\d.]+) \2$/.exec(n.tag === "path" ? String(a.d) : "")?.slice(1).map(Number);
    const pts = rim ? oval((rim[0]! + rim[4]!) / 2, rim[1]!, rim[2]!, rim[3]!) : n.tag === "ellipse" ? oval(Number(a.cx), Number(a.cy), Number(a.rx), Number(a.ry)) : n.tag === "polygon" || n.tag === "polyline" ? String(a.points).split(" ").map((q) => q.split(",").map(Number) as [number, number])
      : n.tag === "circle" && Number(a.r) > 20 ? oval(Number(a.cx), Number(a.cy), Number(a.r), Number(a.r)) : [];
    const closed = n.tag === "polygon" ? [...pts, pts[0]!] : pts;
    return closed.slice(1).map((q, i) => [closed[i]![0], closed[i]![1], q[0], q[1]]);
  });
  return { v, texts, segs };
}
const crosses = (b: Box, [x1, y1, x2, y2]: Seg): boolean => Array.from({ length: 101 }, (_, i) => [x1 + ((x2 - x1) * i) / 100, y1 + ((y2 - y1) * i) / 100] as const).some(([x, y]) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);

describe("graph question types", () => {
  it("every answer matches the figure, at the planned level and format, with full help", () => {
    const plan: Record<string, [number, string]> = { "U1.S2": [3, "sat_spr"], "U2.S4": [5, "choice"], "U3.S6": [4, "sat_spr"], "U4.S2": [4, "choice"], "U5.S2": [4, "choice"], "U7.S1": [4, "sat_spr"], "U7.S2": [4, "choice"], "U7.S3": [3, "choice"] };
    for (const [id, ps] of GRAPHS) {
      expect(ps.length, id).toBeGreaterThan(120);
      expect(new Set(ps.map((p) => p.promptText + JSON.stringify(p.visual))).size, id).toBeGreaterThanOrEqual(35);
      for (const p of ps) {
        const where = `${id} ${p.promptText}`;
        expect(verifyItem(p), where).toBe(true);
        expect([p.band, p.itemType], where).toEqual(plan[id]);
        expect(p.hints.length, where).toBeGreaterThanOrEqual(2);
        expect(p.steps.length, where).toBeGreaterThanOrEqual(2);
        expect(p.promptText + JSON.stringify([p.steps, p.choices, p.hints, p.misconceptions]), where).not.toMatch(/\+ -|- -|\+ 0\b|NaN|undefined/);
        for (const c of p.choices ?? []) if (!c.isCorrect) expect(c.feedback.length, where).toBeGreaterThan(10);
        for (const t of [...(p.choices ?? []).map((c) => c.misconceptionTag), ...p.misconceptions.map((m) => m.tag)]) if (t) expect(t in WATCHOUT_LABELS, t).toBe(true);
      }
    }
  });

  it("spreads the right answer over the letters", () => {
    for (const [id, ps] of GRAPHS) {
      if (ps[0]!.itemType !== "choice") continue;
      const n = ["A", "B", "C", "D"].map((l) => ps.filter((p) => p.answer.canonical === l).length);
      expect(Math.max(...n) / ps.length, id).toBeLessThanOrEqual(0.45);
    }
  });

  it("rejects a wrong key, and rejects the right key beside another figure", () => {
    for (const [id, ps] of GRAPHS) {
      let caught = 0;
      ps.slice(0, 60).forEach((p, i) => {
        const bad = structuredClone(p);
        if (bad.choices) {
          const k = bad.choices.findIndex((c) => !c.isCorrect);
          bad.choices.forEach((c, j) => (c.isCorrect = j === k));
          bad.answer.canonical = bad.choices[k]!.id;
        } else bad.answer.canonical = "1/997";
        expect(verifyItem(bad), id).toBe(false);
        if (!verifyItem({ ...p, visual: ps[i + 1]!.visual })) caught++;
      });
      expect(caught, id).toBeGreaterThan(30);
    }
  });

  it("a retry keeps the type with a new figure, and review rebuilds the same question", () => {
    for (const [, ps] of GRAPHS)
      for (const p of ps.slice(0, 15)) {
        const again = engine.generateTwin(p);
        expect(again.variant).toBe(p.variant);
        expect(JSON.stringify(again.visual)).not.toBe(JSON.stringify(p.visual));
        expect(generateSkill(p.skillId, p.seed, { surface: "study" })).toEqual(p);
      }
  });
});

describe("figures beside geometry questions", () => {
  it("draws 40–75% of each type and leaves words, numbers and answers alone", () => {
    for (const [key, ps] of BESIDE) {
      expect(ps.length, key).toBeGreaterThan(50);
      const share = ps.filter((p) => p.visual).length / ps.length;
      expect(share, key).toBeGreaterThan(0.4);
      expect(share, key).toBeLessThan(0.75);
      for (const p of ps) expect(verifyItem(p), key).toBe(true);
    }
  });

  it("prints only numbers that the question states", () => {
    for (const [key, ps] of BESIDE)
      for (const p of ps.filter(drawn)) {
        const stem = p.promptText.replace(/\\circ|[$^\\{}]/g, "").replace(/-/g, "−");
        const { v, texts } = parts(p);
        const words = [...texts.map((t) => t.s).filter((s) => !s.startsWith("Note")), v.ariaLabel];
        for (const n of words.join(" ").match(/\d+/g) ?? []) expect(stem.match(/\d+/g), `${key} ${n} | ${p.promptText}`).toContain(n);
      }
  });

  it("leaves out the types where a figure would give away a step", () => {
    for (const p of [...sampleOf("U8.S3", 300), ...sampleOf("U9.S3", 300)]) if (["diag", "slant", "scale"].includes(p.variant!)) expect(p.visual).toBeNull();
  });
});

describe("every figure", () => {
  const all = [...GRAPHS, ...BESIDE].flatMap(([key, ps]) => ps.filter(drawn).slice(0, 150).map((p) => [key, p] as const));

  it("uses only allowed shapes and theme colors, and has its own description", () => {
    for (const [key, p] of all) {
      const { v } = parts(p);
      expect(CustomVisualSchemaGuard(v.nodes), key).toEqual([]);
      expect(JSON.stringify(v), key).not.toMatch(/NaN|Infinity|undefined|null|#[0-9a-f]{3}/i);
      expect(v.ariaLabel, key).toBe(p.visual.data.alt);
      expect(v.ariaLabel.length, key).toBeGreaterThan(20);
    }
  });

  it("keeps every label inside the drawing and clear of other labels and lines at phone text size", () => {
    const problems = new Set<string>();
    for (const [key, p] of all) {
      const { v, texts, segs } = parts(p);
      const [, , w, h] = v.viewBox.split(" ").map(Number) as [number, number, number, number];
      texts.forEach((t, i) => {
        if (t.x0 < 0 || t.x1 > w || t.y0 < 0 || t.y1 > h) problems.add(`${key}: "${t.s}" leaves the drawing`);
        for (const u of texts.slice(i + 1)) if (t.x0 < u.x1 && u.x0 < t.x1 && t.y0 < u.y1 && u.y0 < t.y1) problems.add(`${key}: "${t.s}" covers "${u.s}"`);
        // Axis numbers sit on a patch over the grid, so only the other drawings are checked against their lines.
        if (p.visual.type !== "sat-graph" && segs.some((s) => crosses(t, s))) problems.add(`${key}: a line runs through "${t.s}"`);
      });
    }
    expect([...problems]).toEqual([]);
  });

  it("stays off the phone drill", () => {
    for (const s of SAT_SKILLS) for (let i = 0; i < 60; i++) expect(drawn(generateSkill(s.id, i * 7919 + 1, { surface: "drill" }))).toBe(false);
  });
});

describe("figures on tests", () => {
  const build = (id: string, form: string, seed: number, surface: "exam" | "print" = "exam") => engine.generateAssessment(config.assessments.find((a) => a.id === id)!, form, seed, surface).items;

  it("the lists of figure levels match what the skills produce", () => {
    const found: Record<string, number[]> = {};
    for (const s of SAT_SKILLS) {
      const levels = [...new Set(sampleOf(s.id, 700, "exam").filter((p) => p.visual && p.band! < 6).map((p) => p.band!))].sort();
      if (levels.length) found[s.id] = levels;
    }
    expect(found).toEqual(FIGURE_LEVELS);
    const known = new Set(MOCK_TOP_TYPES.map(typeKey));
    for (const k of [...ALWAYS_SHOWN, ...SOMETIMES_SHOWN]) expect(known.has(k), k).toBe(true);
  });

  it("every 22-question mock module has 3 to 5 questions with a figure, graph or table, almost always 4 or 5", () => {
    for (const id of ["MOCK1", "MOCK2", "FINAL"])
      for (const form of ["A", "B", "C"])
        for (let k = 1; k <= 12; k++)
          for (const section of ["M1", "M2E", "M2H"]) {
            const ps = build(id, form, k * 101, k % 2 ? "exam" : "print").filter((i) => i.sectionId === section).map((i) => i.problem).filter((p) => p.visual);
            expect([3, 4, 5], `${id} ${form} ${k} ${section}`).toContain(ps.length);
            const graphs = ps.filter(isGraph).map((p) => p.variant);
            expect(new Set(graphs).size).toBe(graphs.length);
          }
  });

  it("no test asks the same words twice, once with a drawing and once without", () => {
    for (const a of config.assessments)
      for (let k = 1; k <= 12; k++) {
        const words = build(a.id, "A", k * 101).map((i) => i.problem).filter((p) => !isGraph(p) && p.visual?.type !== "table").map((p) => p.promptText + (p.promptLatex ?? ""));
        expect(new Set(words).size, `${a.id} ${k}`).toBe(words.length);
      }
  });
});
