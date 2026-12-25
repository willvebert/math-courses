import { describe, expect, it } from "vitest";
import { CourseConfigSchema, ProblemObjectSchema } from "@vdm/contracts";
import { config } from "../../courses/prealgebra/config.ts";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine } from "../../courses/prealgebra/engine.ts";
import { visuals } from "../../courses/prealgebra/visuals.ts";
import { WATCHOUT_LABELS } from "../../courses/prealgebra/watchouts.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";

describe("Prealgebra v2 config & curriculum", () => {
  it("validates strictly as a linear math course (no prereqUnits, 10 units, 51 skills, 14 assessments)", () => {
    const parsed = CourseConfigSchema.parse(config);
    expect(parsed.subject).toBe("math");
    expect(parsed.units).toHaveLength(10);
    expect(PREALG_SKILLS).toHaveLength(51);
    expect(parsed.assessments).toHaveLength(14);
    for (const u of parsed.units) expect(u.prereqUnits).toBeUndefined();
  });

  it("includes all 50 watch-out labels", () => {
    expect(Object.keys(WATCHOUT_LABELS)).toHaveLength(50);
  });
});

describe("Prealgebra v2 engine & kernel grading", () => {
  it("generates valid ProblemObjects and grades canonical answers as correct across all 51 skills × 20 seeds × study/drill", () => {
    const failures: string[] = [];
    for (const skill of PREALG_SKILLS) {
      for (const surface of ["study", "drill"] as const) {
        for (let seed = 1; seed <= 20; seed++) {
          const prob = engine.generate(skill.id, seed, { surface });
          const parsed = ProblemObjectSchema.safeParse(prob);
          if (!parsed.success) {
            failures.push(`schema ${skill.id}|${surface}|${seed}: ${parsed.error.issues[0]?.message}`);
            continue;
          }
          if (surface === "drill" && prob.allowedTools.length > 0) {
            failures.push(`drill-tools ${skill.id}|${seed}: ${JSON.stringify(prob.allowedTools)}`);
          }
          const graded = gradeItem(prob, prob.answer.canonical);
          if (graded.status !== "correct") {
            failures.push(
              `grade ${skill.id}|${surface}|${seed} (${prob.answerType} / ${JSON.stringify(prob.answer.canonical)}): got ${graded.status} (${graded.nudgeCode ?? graded.feedback})`
            );
          }
        }
      }
    }
    expect(failures.slice(0, 20), `${failures.length} failures`).toEqual([]);
  });

  it("gives every question at least two solution steps and two hints", () => {
    for (const skill of PREALG_SKILLS) for (let seed = 1; seed <= 200; seed++) for (const surface of ["study", "drill"] as const) {
      const p = engine.generate(skill.id, seed, { surface });
      expect(p.steps.length, `${skill.id} seed ${seed} ${surface} steps`).toBeGreaterThanOrEqual(2);
      expect(p.hints.length, `${skill.id} seed ${seed} ${surface} hints`).toBeGreaterThanOrEqual(2);
    }
  });

  it("generates distinct twins via generateTwin", () => {
    for (const skillId of ["U0.S1", "U2.S2", "U4.S3", "U5.S4", "U7.S5", "U9.S4"]) {
      const p = engine.generate(skillId, 42, { surface: "study" });
      const t = engine.generateTwin(p);
      expect(t.skillId).toBe(skillId);
      expect(t.seed).not.toBe(p.seed);
      expect(t.promptLatex !== p.promptLatex || t.promptText !== p.promptText).toBe(true);
    }
  });

  it("generates all 14 assessments with expected counts, unique prompts, and Unit 2+ spiral tails", () => {
    for (const a of config.assessments) {
      const built = engine.generateAssessment(a, "A", 101, "exam");
      const base = built.items.filter((it) => !it.spiral);
      const tail = built.items.filter((it) => it.spiral);
      expect(base.length, a.id).toBe(a.itemCount);
      expect(tail.length, `${a.id} spiral`).toBe(a.spiralTailCount);
      const sigs = new Set(built.items.map((it) => `${it.problem.promptText}||${it.problem.promptLatex ?? ""}`));
      expect(sigs.size, `${a.id} unique prompts`).toBe(built.items.length);
    }
  });

  it("renders all 4 custom visuals with CSS-tokenized allowlisted paints only", () => {
    const samples: Array<[string, Record<string, unknown>]> = [
      ["prealg-right-triangle", { a: "5", b: "12", c: "c" }],
      ["prealg-circle", { r: 6, showDiameter: true }],
      ["prealg-cylinder", { r: 4, h: 10, showDiameter: false }],
      ["prealg-angle-pair", { kind: "vertical" }],
      ["prealg-angle-pair", { kind: "comp" }],
      ["prealg-angle-pair", { kind: "supp" }]
    ];
    for (const [type, data] of samples) {
      const fn = visuals[type];
      expect(fn, type).toBeTypeOf("function");
      const out = fn!(data);
      expect(out.viewBox).toMatch(/^0 0 \d+ \d+$/);
      expect(out.ariaLabel.length).toBeGreaterThan(5);
      expect(out.nodes.length).toBeGreaterThan(0);
      const serialized = JSON.stringify(out.nodes);
      expect(serialized, `${type} hex color`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    }
  });
});
