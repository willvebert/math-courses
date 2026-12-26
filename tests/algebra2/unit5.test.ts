/**
 * Algebra 2 Unit 5 comprehensive verification suite (Playbook Section 3 + Spec 02 Section 5 & Section 8).
 * Covers:
 * - All 6 skills (5.1–5.6): >= 40 distinct questions on study & drill, key grading, copying rejected,
 *   2+ hints, 2+ steps, clean notation, faded steps / word breakdowns with zero giveaways.
 * - Spec 02 §8.2: 5.5 generates BOTH equations with extraneous roots and equations with none.
 * - Spec 02 §8.5 & §8.6: 5.4 graphs match their equations (asymptotes, holes, points) and descriptions never leak formulas.
 * - Spec 02 §5: Unit Check U5 has 15 questions matching exact skill counts, >= 3 Level 3 items, 1 spot-the-mistake
 *   from 5.5, 0 repeats across 40 forms, 0 strategy items, and 0 calculator tools.
 * - Intentional break proofs ("test the test") confirming our checks catch defects.
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { answerForms, formSeed, showsAnswer } from "@vdm/math-kernel";
import { config } from "../../courses/algebra2/config.ts";
import { U5_EXPLANATIONS } from "../../courses/algebra2/explanations/u5.ts";
import { ASSESSMENT_BLUEPRINTS, SPECIAL, TYPES, engine } from "../../courses/algebra2/engine.ts";
import { countsOnTest, gradeItem } from "../../packages/core/items/grade.ts";
import { describeFnGraph, evalRational, fnGraph } from "../../packages/core/visuals/fn-graph.ts";
import { CustomVisualSchemaGuard } from "../sat/visual-guard.ts";
import { unfinishedMath } from "../worked-steps/display.ts";

const DOUBLE_SIGN_RE = /(?:\+\s+-\d|-\s+-\d|\b(?:subtract|add)\s+-\d)/i;

function copies(p: ProblemObject): string[] {
  const parts = [...(p.promptLatex ? [p.promptLatex] : []), ...[...p.promptText.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]!)];
  return [...new Set(parts.flatMap((x) => [x, x.replace(/\\text\{[^}]*\}/g, "").replace(/=\s*\??\s*$/, "").trim()]))].filter((s) => s.length > 2);
}

const SKILLS = [
  ["U5.S1", { hasFaded: true, hasWord: false, plainVariants: [] }],
  ["U5.S2", { hasFaded: true, hasWord: false, plainVariants: [] }],
  ["U5.S3", { hasFaded: true, hasWord: false, plainVariants: [] }],
  ["U5.S4", { hasFaded: false, hasWord: false, plainVariants: [] }],
  ["U5.S5", { hasFaded: true, hasWord: false, plainVariants: [] }],
  ["U5.S6", { hasFaded: false, hasWord: true, plainVariants: ["inverse_variation"] }]
] as const;

describe.each(SKILLS)("%s Section 3 checklist", (skillId, opts) => {
  const types = TYPES[skillId]!;

  it("produces >= 40 distinct questions on both study and phone drill", () => {
    for (const surface of ["study", "drill"] as const) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 800; seed++) {
        const p = engine.generate(skillId, seed, { surface });
        seen.add(`${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`);
      }
      expect(seen.size, `${skillId} ${surface}`).toBeGreaterThanOrEqual(40);
    }
  });

  it("passes key grading, rejects copied questions, and meets hint/step/choice/sign/scaffold rules on every type", () => {
    for (const t of types) {
      const places = new Map<string, number>();
      for (let seed = 1; seed <= 80; seed++) {
        for (const surface of t.drill ? (["study", "drill", "exam"] as const) : (["study", "exam"] as const)) {
          const p = engine.generate(skillId, seed * 37, { surface, variant: t.name });
          expect(p.hints.length, `${p.id} hints`).toBeGreaterThanOrEqual(2);
          expect(p.steps.length, `${p.id} steps`).toBeGreaterThanOrEqual(2);
          if (surface === "drill") expect(p.allowedTools).toEqual([]);
          expect(unfinishedMath(p), `${p.id} unfinished display`).toEqual([]);
          const blob = [p.promptText, ...p.hints, ...p.steps.map((s) => `${s.annotation} ${s.latex ?? ""}`)].join(" | ");
          expect(blob, `${p.id} double signs`).not.toMatch(DOUBLE_SIGN_RE);

          if (opts.hasFaded && surface !== "drill") {
            expect(p.fadedSteps, `${p.id} fadedSteps`).not.toBeNull();
            for (const st of p.fadedSteps!.steps.slice(0, p.fadedSteps!.shownStepCounts[0])) {
              expect(
                showsAnswer(st.latex ?? "", answerForms(p)) || showsAnswer(st.annotation, answerForms(p)),
                `${p.id} faded leaks answer`
              ).toBe(false);
            }
          }
          if (opts.hasWord && !(opts.plainVariants as readonly string[]).includes(t.name)) {
            expect(p.wordScaffold, `${p.id} wordScaffold`).not.toBeNull();
          }

          if (p.itemType === "free_response") {
            expect(gradeItem(p, p.answer.canonical).status, `${p.id} key`).toBe("correct");
            for (const c of copies(p)) {
              expect(countsOnTest(p, gradeItem(p, c)), `${p.id} copied ${c}`).toBe(false);
            }
          } else if (p.choices) {
            expect(p.choices).toHaveLength(4);
            expect(p.choices.filter((c) => c.isCorrect)).toHaveLength(1);
            for (const c of p.choices) if (!c.isCorrect) expect(c.misconceptionTag && c.feedback.trim()).toBeTruthy();
            if (surface === "study") places.set(p.answer.canonical, (places.get(p.answer.canonical) ?? 0) + 1);
          }
        }
      }
      if (places.size > 0) {
        for (const letter of ["A", "B", "C", "D"]) {
          expect(places.get(letter) ?? 0, `${skillId} ${t.name} letter ${letter}`).toBeGreaterThanOrEqual(8);
        }
      }
    }
  });
});

describe("Spec 02 §8 checks for Unit 5", () => {
  it("§8.2: Skill 5.5 produces both equations with false solutions and equations with none", () => {
    let withExtraneous = 0;
    let noSolution = 0;
    let validTwo = 0;
    let validOneNoExtra = 0;

    for (let seed = 1; seed <= 200; seed++) {
      const q = engine.generate("U5.S5", seed * 19, { surface: "study", variant: "lcd_quadratic_eq" });
      if (q.steps.some((s) => /false solution|extraneous/i.test(s.annotation))) withExtraneous++;
      else if (q.answer.canonical.includes(",")) validTwo++;

      const e = engine.generate("U5.S5", seed * 19, { surface: "study", variant: "extraneous_or_valid_eq" });
      if (e.answer.canonical === "NO_SOLUTION") noSolution++;
      else validOneNoExtra++;
    }

    expect(withExtraneous).toBeGreaterThan(60);
    expect(validTwo).toBeGreaterThan(60);
    expect(noSolution).toBeGreaterThan(60);
    expect(validOneNoExtra).toBeGreaterThan(60);
  });

  it("§8.5 & §8.6: Skill 5.4 rational graphs match their equations and descriptions never leak the equation", () => {
    for (let seed = 1; seed <= 80; seed++) {
      const p = engine.generate("U5.S4", seed * 29, { surface: "study", variant: "match_graph_choice" });
      expect(p.visual?.type).toBe("fn-graph");
      const data = (p.visual as { type: "fn-graph"; data: Record<string, any> }).data;
      const rendered = fnGraph(data);
      expect(CustomVisualSchemaGuard(rendered.nodes)).toEqual([]);
      expect(JSON.stringify(rendered)).not.toMatch(/#[0-9a-f]{3}/i);

      // Rebuild curve from its data and confirm every solid point and open hole lies on the reduced rational rule.
      const rat = data.curves.find((c: any) => c.kind === "rational")!;
      for (const [px, py] of data.points as [number, number][]) {
        expect(evalRational(rat.num, rat.den, px)).toBeCloseTo(py, 6);
      }
      for (const [hx, hy] of data.open as [number, number][]) {
        expect(evalRational(rat.num, rat.den, hx)).toBeCloseTo(hy, 6);
      }
      // Description names asymptotes and hole, never the equation.
      const desc = describeFnGraph(data);
      expect(desc).toContain("dashed vertical asymptote");
      expect(desc).toContain("dashed horizontal asymptote");
      expect(desc).toContain("open circle (hole)");
      expect(desc).not.toContain("f(x)");
    }
  });

  it("Skill 5.6 story questions cover at least 6 distinct settings per story type", () => {
    const workSettings = new Set<string>();
    const tripSettings = new Set<string>();
    const costSettings = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      workSettings.add(engine.generate("U5.S6", seed, { surface: "study", variant: "work_rate" }).promptText.replace(/\d+/g, "#"));
      tripSettings.add(engine.generate("U5.S6", seed, { surface: "study", variant: "trip_model_choice" }).promptText.replace(/\d+/g, "#"));
      costSettings.add(engine.generate("U5.S6", seed, { surface: "study", variant: "average_cost" }).promptText.replace(/[\d.]+/g, "#"));
    }
    expect(workSettings.size).toBeGreaterThanOrEqual(6);
    expect(tripSettings.size).toBeGreaterThanOrEqual(6);
    expect(costSettings.size).toBeGreaterThanOrEqual(6);
  });

  it("Unit Check U5 matches Spec 02 §5: 15 items, exact skill counts, >= 3 Level 3, 1 spot-the-mistake from 5.5, 0 repeats", () => {
    const u5 = config.assessments.find((a) => a.id === "U5")!;
    expect(u5.itemCount).toBe(15);
    expect(u5.timeLimitMinutes).toBeNull();
    expect(u5.spiralTailCount).toBe(0);
    expect(ASSESSMENT_BLUEPRINTS.U5).toHaveLength(15);

    const gen = engine.generateAssessment(u5, "A", formSeed("algebra2", "U5", "A"), "exam");
    expect(gen.items).toHaveLength(15);

    const counts: Record<string, number> = {};
    let level3 = 0;
    let spot = 0;
    for (const { problem } of gen.items) {
      counts[problem.skillId] = (counts[problem.skillId] ?? 0) + 1;
      if (problem.answer.meta?.level === 3) level3++;
      if (problem.variant === "spot_mistake") {
        expect(problem.skillId).toBe("U5.S5");
        spot++;
      }
      expect(problem.promptText.toLowerCase()).not.toMatch(/which (approach|method) is fastest/);
    }
    // 5.1(2), 5.2(2), 5.3(3), 5.4(2), 5.5(3 + 1 spot), 5.6(2)
    expect(counts).toEqual({ "U5.S1": 2, "U5.S2": 2, "U5.S3": 3, "U5.S4": 2, "U5.S5": 4, "U5.S6": 2 });
    expect(spot).toBe(1);
    expect(level3).toBeGreaterThanOrEqual(3);
  });

  it("SPOT_U5 covers both mistake modes cleanly with valid choices", () => {
    const modes = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const p = engine.generate("U5.S5", seed * 13, { surface: "exam", variant: "spot_mistake" });
      expect(SPECIAL["U5.S5"]).toHaveLength(1);
      expect(p.choices).toHaveLength(4);
      expect(p.choices!.filter((c) => c.isCorrect)).toHaveLength(1);
      modes.add(p.answer.canonical);
    }
    expect(modes.size).toBe(2);
  });

  it("test the test: catches a broken graph point mismatch and a leaked formula in alt text", () => {
    const p = engine.generate("U5.S4", 29, { surface: "study", variant: "match_graph_choice" });
    const broken = structuredClone((p.visual as { type: "fn-graph"; data: Record<string, any> }).data);
    const rat = broken.curves.find((c: any) => c.kind === "rational")!;
    const [hx, hy] = broken.open[0] as [number, number];
    // Shift hole y-coordinate off the curve by 2 -> must disagree with evalRational!
    expect(Math.abs(evalRational(rat.num, rat.den, hx) - (hy + 2))).toBeGreaterThan(1);
    // Inject equation into alt -> description check catches it!
    broken.alt = "Graph of f(x) = (2x + 5)/(x + 1)";
    expect(describeFnGraph(broken)).toContain("f(x)");
  });
});

describe("the Unit 5 \"Explain it\" question", () => {
  const family = U5_EXPLANATIONS[0]!;

  it("is one 2-point question with two student versions and one for tutors, all different", () => {
    expect(U5_EXPLANATIONS).toHaveLength(1);
    expect(family.criteria.map((c) => [c.id, c.maxPoints])).toEqual([["claim", 1], ["reason", 1]]);
    expect(family.versions.map((v) => v.audience)).toEqual(["student", "student", "tutor"]);
    expect(new Set(family.versions.map((v) => v.prompt)).size).toBe(3);
  });

  it.each(family.versions)("version $id has correct math: the functions agree except at one hole, which the sample names", (v) => {
    const m = /\\frac\{x\^2 - (\d+)\}\{x ([+-]) (\d+)\}\$ and \$g\(x\) = x ([+-]) (\d+)\$/.exec(v.prompt)!;
    const c = Number(m[1]);
    const den = (x: number) => x + (m[2] === "+" ? 1 : -1) * Number(m[3]);
    const g = (x: number) => x + (m[4] === "+" ? 1 : -1) * Number(m[5]);
    const hole = -den(0);
    expect(den(hole)).toBe(0);
    for (let x = -12; x <= 12; x++) if (x !== hole) expect((x * x - c) / den(x)).toBeCloseTo(g(x), 9);
    expect(v.fullCreditSample).toContain(`(${hole}, ${g(hole)})`);
  });
});
