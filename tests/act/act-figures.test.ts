/** ACT questions with figures: answers read back from the drawing, honest labels, phone readability, no figures on drills, share on mocks. */
import { describe, expect, it, vi } from "vitest";
import type { ProblemObject, SvgNode } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { config } from "../../courses/act-math/config.ts";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { engine, generateSkill, verifyItem } from "../../courses/act-math/engine.ts";
import { BESIDE, FIGURE_TYPES, isFigure } from "../../courses/act-math/generators/figures.ts";
import { choiceIntegrity, finish, stemWords } from "../../courses/act-math/generators/kit.ts";
import { isLong } from "../../courses/act-math/generators/long.ts";
import { MOCK_FIGURES, buildMock, describeMock } from "../../courses/act-math/mocks.ts";
import { visuals } from "../../courses/act-math/visuals.ts";
import { CustomVisualSchemaGuard } from "../sat/visual-guard.ts";

vi.setConfig({ testTimeout: 60_000 });
type Drawn = ProblemObject & { visual: { type: string; data: Record<string, unknown> } };
const drawn = (p: ProblemObject): p is Drawn => p.visual !== null && p.visual.type in visuals;
const variantOf = (p: ProblemObject): string => (p.answer.meta as { variant: string }).variant;
const TYPES = FIGURE_TYPES.map((t) => [t, Array.from({ length: 400 }, (_, i) => { const rng = createRng(deriveSeed("figure-test", t.variant, i)); return finish(t.skill, i, "study", rng, t.gen.make(rng, "study")); })] as const);
const BESIDES = Object.keys(BESIDE).map((key) => {
  const [id, variant] = key.split(" ") as [string, string];
  return [key, Array.from({ length: 2000 }, (_, i) => generateSkill(id, i * 7919 + 1, { surface: "study" })).filter((p) => variantOf(p) === variant)] as const;
});

/* ---------- geometry of a drawing at 390 px, where the app enlarges text ---------- */
type Box = { s: string; x0: number; x1: number; y0: number; y1: number };
type Seg = [number, number, number, number];
const flat = (nodes: readonly SvgNode[]): SvgNode[] => nodes.flatMap((n) => [n, ...flat(n.children ?? [])]);
const phone = (n: number): number => Math.max(n * 1.2, Math.min(n * 1.65, 20));
const oval = (cx: number, cy: number, rx: number, ry: number): Array<[number, number]> => Array.from({ length: 73 }, (_, i) => [cx + rx * Math.cos((i * Math.PI) / 36), cy + ry * Math.sin((i * Math.PI) / 36)]);
function parts(p: Drawn) {
  const v = visuals[p.visual.type]!(p.visual.data);
  const all = flat(v.nodes);
  const texts = all.filter((n) => n.tag === "text").map((n): Box => {
    const a = n.attrs as Record<string, number | string>, s = n.text ?? "", size = phone(Number(a["font-size"]));
    const w = s.length * size * (s.length > 12 ? 0.47 : 0.56);
    const x0 = Number(a.x) - (a["text-anchor"] === "middle" ? w / 2 : a["text-anchor"] === "end" ? w : 0);
    return { s, x0, x1: x0 + w, y0: Number(a.y) - size * 0.72, y1: Number(a.y) + size * 0.04 };
  });
  const segs = all.flatMap((n): Seg[] => {
    const a = n.attrs as Record<string, number | string>;
    if (n.tag === "line") return [[Number(a.x1), Number(a.y1), Number(a.x2), Number(a.y2)]];
    // A cylinder's rim is two half ellipses, each drawn as `M x y A rx ry 0 0 s x2 y`.
    const rim = /^M ([\d.]+) ([\d.]+) A ([\d.]+) ([\d.]+) 0 0 [01] ([\d.]+) \2$/.exec(n.tag === "path" ? String(a.d) : "")?.slice(1).map(Number);
    const pts = rim ? oval((rim[0]! + rim[4]!) / 2, rim[1]!, rim[2]!, rim[3]!) : n.tag === "ellipse" ? oval(Number(a.cx), Number(a.cy), Number(a.rx), Number(a.ry))
      : n.tag === "polygon" || n.tag === "polyline" ? String(a.points).split(" ").map((q) => q.split(",").map(Number) as [number, number]) : n.tag === "circle" && Number(a.r) > 20 ? oval(Number(a.cx), Number(a.cy), Number(a.r), Number(a.r)) : [];
    const closed = n.tag === "polygon" ? [...pts, pts[0]!] : pts;
    return closed.slice(1).map((q, i) => [closed[i]![0], closed[i]![1], q[0], q[1]]);
  });
  return { v, texts, segs };
}
const crosses = (b: Box, [x1, y1, x2, y2]: Seg): boolean => Array.from({ length: 101 }, (_, i) => [x1 + ((x2 - x1) * i) / 100, y1 + ((y2 - y1) * i) / 100] as const).some(([x, y]) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);

describe("questions that need their figure", () => {
  it("every answer matches the figure, with sound choices, enough steps and full help", () => {
    for (const [t, ps] of TYPES) {
      expect(new Set(ps.map((p) => p.promptText + JSON.stringify(p.visual))).size, t.variant).toBeGreaterThanOrEqual(40);
      for (const p of ps) {
        const where = `${t.variant} ${p.promptText}`;
        expect(verifyItem(p) && choiceIntegrity(p), where).toBe(true);
        expect(p.band, where).toBe(t.level);
        expect(p.visual, where).not.toBeNull();
        expect(stemWords(p.promptText), where).toBeLessThanOrEqual(70);
        expect(p.hints.length, where).toBeGreaterThanOrEqual(2);
        expect(p.steps.length, where).toBeGreaterThanOrEqual(t.steps);
        expect(p.promptText + JSON.stringify([p.steps, p.choices, p.hints]), where).not.toMatch(/\+ -|- -|\+ 0\b|NaN|undefined/);
        for (const c of p.choices ?? []) if (!c.isCorrect) expect(c.feedback.length, where).toBeGreaterThan(10);
      }
    }
  });

  it("spreads the right answer over the letters", () => {
    for (const [t, ps] of TYPES) {
      const n = ["A", "B", "C", "D"].map((l) => ps.filter((p) => p.answer.canonical === l).length);
      expect(Math.max(...n) / ps.length, t.variant).toBeLessThanOrEqual(0.45);
    }
  });

  it("rejects a wrong key, and rejects the right key beside another figure", () => {
    for (const [t, ps] of TYPES) {
      let caught = 0;
      ps.slice(0, 60).forEach((p, i) => {
        const bad = structuredClone(p), k = bad.choices!.findIndex((c) => !c.isCorrect);
        bad.choices!.forEach((c, j) => (c.isCorrect = j === k));
        bad.answer.canonical = bad.choices![k]!.id;
        expect(verifyItem(bad), t.variant).toBe(false);
        if (!verifyItem({ ...p, visual: ps[i + 1]!.visual })) caught++;
      });
      // Two figures can share an answer, so not every swap can be caught.
      expect(caught, t.variant).toBeGreaterThan(20);
    }
  });

  it("reach students in practice, and review rebuilds the same question", () => {
    for (const id of new Set(FIGURE_TYPES.map((t) => t.skill))) {
      const ps = Array.from({ length: 400 }, (_, i) => generateSkill(id, i * 7919 + 1, { surface: "study" })), mine = ps.filter((p) => isFigure(p.variant));
      expect(new Set(mine.map((p) => p.variant)).size, id).toBe(FIGURE_TYPES.filter((t) => t.skill === id).length);
      expect(mine.length / ps.length, id).toBeGreaterThan(0.15);
      expect(mine.length / ps.length, id).toBeLessThan(0.45);
      for (const p of mine.slice(0, 10)) expect(generateSkill(id, p.seed, { surface: "study" })).toEqual(p);
    }
  });
});

describe("figures beside geometry questions", () => {
  it("draws 40–75% of each type, turns every list of values into a table, and leaves answers alone", () => {
    for (const [key, ps] of BESIDES) {
      expect(ps.length, key).toBeGreaterThan(100);
      const share = ps.filter((p) => p.visual).length / ps.length;
      if (key.endsWith(" table")) expect(share, key).toBe(1);
      else { expect(share, key).toBeGreaterThan(0.4); expect(share, key).toBeLessThan(0.75); }
      for (const p of ps) expect(verifyItem(p), key).toBe(true);
    }
  });

  it("prints only numbers that the question states", () => {
    for (const [key, ps] of BESIDES)
      for (const p of ps.filter(drawn)) {
        const stated: string[] = p.promptText.replace(/\\circ/g, "").match(/\d+/g) ?? [], { v, texts } = parts(p);
        for (const n of [...texts.map((t) => t.s), v.ariaLabel].join(" ").match(/\d+/g) ?? []) expect(stated, `${key} ${n} | ${p.promptText}`).toContain(n);
      }
  });

  it("leaves out the types where a figure would give away a step", () => {
    for (const id of ["U5.S2", "U5.S3", "U5.S4", "U5.S5"])
      for (let i = 0; i < 400; i++) { const p = generateSkill(id, i * 7919 + 1, { surface: "study" }); if (["indirect", "setup", "path", "pens", "inscribed", "tangent", "rectInCircle"].includes(variantOf(p))) expect(p.visual, p.promptText).toBeNull(); }
  });
});

describe("every figure", () => {
  const all = [...TYPES.map(([t, ps]) => [t.variant, ps] as const), ...BESIDES].flatMap(([key, ps]) => ps.filter(drawn).slice(0, 250).map((p) => [key, p] as const));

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
        if (p.visual.type !== "act-graph" && segs.some((s) => crosses(t, s))) problems.add(`${key}: a line runs through "${t.s}"`);
      });
    }
    expect([...problems]).toEqual([]);
  });

  it("stays off the phone drill", () => {
    for (const s of ACT_SKILLS) for (let i = 0; i < 80; i++) {
      const p = generateSkill(s.id, i * 7919 + 1, { surface: "drill" });
      expect(p.visual, s.id).toBeNull();
      expect(p.allowedTools).toEqual([]);
    }
  });
});

describe("figures on tests", () => {
  it(`every 45-question mock has ${MOCK_FIGURES.join(" to ")} questions with a figure, graph, number line or table`, () => {
    const bp = config.mockBlueprint!;
    for (const id of ["MOCK1", "MOCK2", "MOCK3", "MOCK4", "MOCK5", "MOCK6"])
      for (const form of ["A", "B"])
        for (let k = 1; k <= 12; k++) {
          const items = buildMock(id, form, k * 101, k % 2 ? "exam" : "print"), where = `${id} ${form} ${k}`, ps = items.map((i) => i.problem);
          const shown = ps.filter((p) => p.visual).length;
          expect(shown, where).toBeGreaterThanOrEqual(MOCK_FIGURES[0]);
          expect(shown, where).toBeLessThanOrEqual(MOCK_FIGURES[1]);
          const own = ps.filter((p) => isFigure(p.variant)).map((p) => p.variant);
          expect(new Set(own).size, where).toBe(own.length);
          expect(ps.some((p) => isLong(p.variant)), where).toBe(true);
          expect(new Set(ps.map((p) => p.promptText + (p.promptLatex ?? "") + JSON.stringify(p.visual))).size, where).toBe(45);
          const d = describeMock(items);
          expect(d.byCategory, where).toEqual(bp.byCategory);
          expect(d.modeling, where).toBeGreaterThanOrEqual(bp.minModeling);
          expect(d.modeling, where).toBeLessThanOrEqual(bp.targetModeling[1]);
        }
  });

  it("placement never uses a type that needs a figure", () => {
    const a = config.assessments.find((x) => x.type === "diagnostic")!;
    for (let k = 1; k <= 12; k++) for (const i of engine.generateAssessment(a, "A", k * 101, "exam").items) expect(isFigure(i.problem.variant)).toBe(false);
  });
});

it("still builds a triangle-angle question when 100 random draws in a row do not fit (U5.S1, seed 4007025)", () => {
  for (const surface of ["study", "exam"] as const) {
    const p = generateSkill("U5.S1", 4007025, { surface });
    expect(variantOf(p)).toBe("figAngles");
    expect(verifyItem(p)).toBe(true);
    expect(choiceIntegrity(p)).toBe(true);
  }
});
