/** Round 2 step 1: no broken math or wording in generated questions, no answers in the word-problem help, lab lines drawn. */
import { describe, expect, it } from "vitest";
import katex from "katex";
import type { ProblemObject } from "@vdm/contracts";
import { SAT_SKILL_IDS } from "../../courses/sat-math/curriculum.ts";
import { config } from "../../courses/sat-math/config.ts";
import { engine, generateSkill } from "../../courses/sat-math/engine.ts";
import { visuals } from "../../courses/sat-math/visuals.ts";

/** `- -5`, `--5`, `+ -5`; `1x`; an unfilled placeholder. */
const BROKEN = [/[-+] ?-\s?(\d|[a-z])/, /(?<![\d.])1[a-z](?![a-z])/, /(?<!\\)\$\{/];
/** `+ 0` in a question or choice (a solution step may subtract a coordinate that is 0). */
const PLUS_ZERO = /[-+] 0(?![\d.])/;
const shown = (p: ProblemObject): string[] => {
  const w = p.wordScaffold;
  return [
    p.promptText,
    ...(p.choices ?? []).map((c) => c.latex ?? c.label),
    ...p.steps.flatMap((s) => [s.latex ?? "", s.annotation]),
    ...(w ? [w.modelLatex, ...w.cluePhrases.flatMap((c) => [c.role, c.mathPiece]), ...w.translationSteps.map((t) => t.mathLatex)] : [])
  ];
};
const broken = (p: ProblemObject) => [...(p.choices ?? []).map((c) => c.latex ?? c.label), p.promptText].filter((t) => PLUS_ZERO.test(t)).map((t) => `${p.id} plus zero: ${t}`).concat(shown(p).flatMap((t) => BROKEN.filter((re) => re.test(t)).map((re) => `${p.id} ${re.source}: ${t}`)));
const sampleOf = (id: string, n: number) => Array.from({ length: n }, (_, i) => generateSkill(id, i * 7919 + 1, { surface: i % 2 ? "study" : "exam" }));

describe("SAT questions read cleanly", () => {
  it("shows no doubled signs, 1x, + 0 or unfilled placeholders in practice or unit checks", () => {
    expect(SAT_SKILL_IDS.flatMap((id) => sampleOf(id, 120).flatMap(broken)).slice(0, 5)).toEqual([]);
  });

  it("shows none on the mocks, final and gauntlets", () => {
    const bad: string[] = [];
    for (const a of config.assessments.filter((x) => ["DIAG", "MOD2H", "MOCK1", "MOCK2", "FINAL"].includes(x.id)))
      for (const seed of [11, 222, 3333]) bad.push(...engine.generateAssessment(a, "A", seed, "exam").items.flatMap((i) => broken(i.problem)));
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("names people and passes correctly", () => {
    const text = ["U2.S2", "U6.S1"].flatMap((id) => sampleOf(id, 200)).map((p) => p.promptText).join("\n");
    expect(text).toContain("Each student pass cost");
    expect(text).not.toMatch(/passe\b|juniors|seniors/);
  });
});

describe("SAT word-problem help", () => {
  const key = (p: ProblemObject) => {
    const c = p.choices?.find((x) => x.isCorrect);
    return c ? (c.latex ?? c.label) : p.answer.canonical;
  };
  const items = SAT_SKILL_IDS.flatMap((id) => sampleOf(id, 160)).filter((p) => p.wordScaffold);

  it("displays every formula", () => {
    for (const p of items) {
      const w = p.wordScaffold!;
      for (const t of [w.modelLatex, ...w.cluePhrases.map((c) => c.mathPiece), ...w.translationSteps.map((s) => s.mathLatex)]) if (t) expect(() => katex.renderToString(t, { throwOnError: true, strict: "ignore" }), `${p.id}: ${t}`).not.toThrow();
    }
  });

  it("never uses the answer as its example number (0.5, 1.5, 2.2)", () => {
    for (const p of items.filter((x) => ["U0.S5", "U1.S5", "U2.S2"].includes(x.skillId))) {
      const c = p.wordScaffold!.concreteCheck;
      const n = /(?:cost|after|If) (\d+)|What would (\d+)/.exec(c.prompt);
      expect(n, c.prompt).not.toBeNull();
      expect(n![1] ?? n![2], p.id).not.toBe(key(p));
      if (p.skillId === "U2.S2") expect(c.answer, p.id).not.toBe(key(p));
    }
  });

  it("stops at the setup instead of ending with the finished answer (5.3, 5.6, 7.1, 9.3)", () => {
    for (const p of items.filter((x) => ["U5.S3", "U5.S6", "U7.S1", "U9.S3"].includes(x.skillId))) {
      const w = p.wordScaffold!;
      const k = key(p);
      expect(w.modelLatex, p.id).not.toBe(k);
      for (const t of [w.modelLatex, ...w.translationSteps.map((s) => s.mathLatex)]) {
        expect(t.replace(/\s/g, ""), p.id).not.toMatch(new RegExp(`^[a-z]=${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
      }
    }
  });
});

describe("SAT graph lines reach the window's edge", () => {
  const lines = (window: object, curves: object[]) => visuals["sat-desmos-sim"]!({ window, curves }).nodes.filter((n) => n.tag === "polyline").map((n) => String(n.attrs?.points).split(" ").map((q) => q.split(",").map(Number) as [number, number]));

  it("draws the lines labs 0.4, 2.3 and 3.4 talk about", () => {
    expect(lines({ x: [-2, 8], y: [-2, 30] }, [{ kind: "line", m: 3, b: 7 }])).toHaveLength(1);
    for (let k = 1; k <= 6; k++) for (let c = 12; c <= 30; c += 3) expect(lines({ x: [-4, 8], y: [-4, 8] }, [{ kind: "line", m: -k / 4, b: 3 }, { kind: "line", m: -0.75, b: c / 8 }]), `k=${k} c=${c}`).toHaveLength(2);
    expect(lines({ x: [-7, 7], y: [-4, 6] }, [{ kind: "line", m: 1, b: 0 }])).toHaveLength(1);
  });

  it("trims to the edge exactly and leaves out a line that never enters", () => {
    // y = x in a window from -7 to 7 by -4 to 6 runs from (-4, -4) to (6, 6). The pane is 408 by 304 at (266, 8).
    const [[a, b]] = lines({ x: [-7, 7], y: [-4, 6] }, [{ kind: "line", m: 1, b: 0 }]) as [[[number, number], [number, number]]];
    expect(a[0]).toBeCloseTo(266 + (3 / 14) * 408, 0);
    expect(a[1]).toBeCloseTo(312, 0);
    expect(b[0]).toBeCloseTo(266 + (13 / 14) * 408, 0);
    expect(b[1]).toBeCloseTo(8, 0);
    expect(lines({ x: [-1, 1], y: [-1, 1] }, [{ kind: "line", m: 0, b: 5 }])).toHaveLength(0);
  });
});
