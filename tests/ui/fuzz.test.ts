/**
 * 100-seed fuzz of both mock cartridges on every surface: every problem validates against the schema, is
 * deterministic, has a key that grades correct, fires every authored misconception tag, keeps choices unique
 * (and ascending when numeric), and Drill items carry no tools and no desktop-only item types.
 * (In the UI project because Mock Test Prep lazy-loads a TSX Micro-Lab.)
 */
import { describe, expect, it } from "vitest";
import { CourseConfigSchema, ProblemObjectSchema, type CourseModule, type Surface } from "@vdm/contracts";
import mockAlgebra from "../fixtures/fixture-algebra/index.ts";
import mockTestPrep from "../fixtures/fixture-testprep/index.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { ITEM_RENDERERS } from "../../packages/core/items/renderers.tsx";
import { misconceptionTriggers } from "../../packages/core/dev/SkillBench.tsx";

const SEEDS = Array.from({ length: 100 }, (_, i) => i * 7919 + 1);
const SURFACES: Surface[] = ["study", "drill", "exam", "print"];
const COURSES: Array<[string, CourseModule]> = [
  ["fixture-algebra", mockAlgebra],
  ["fixture-testprep", mockTestPrep]
];

describe.each(COURSES)("%s fuzz", (_id, mod) => {
  const skills = mod.config.units.flatMap((u) => u.skills.map((s) => s.id));

  it("has a valid config", () => {
    expect(CourseConfigSchema.safeParse(mod.config).success).toBe(true);
  });

  it.each(SURFACES)("every skill × 100 seeds is valid on the %s surface", (surface) => {
    const failures: string[] = [];
    for (const skillId of skills) {
      for (const seed of SEEDS) {
        const tag = `${skillId}:${seed}:${surface}`;
        const p = mod.engine.generate(skillId, seed, { surface });
        if (!ProblemObjectSchema.safeParse(p).success) failures.push(`${tag} schema`);
        if (JSON.stringify(mod.engine.generate(skillId, seed, { surface })) !== JSON.stringify(p)) failures.push(`${tag} not deterministic`);
        if (p.skillId !== skillId || p.seed !== seed || p.surface !== surface) failures.push(`${tag} identity`);
        if (surface === "drill") {
          if (p.allowedTools.length) failures.push(`${tag} drill tools`);
          if (["typed_frq", "step_check", "shared_stimulus"].includes(p.itemType)) failures.push(`${tag} drill item type ${p.itemType}`);
        }
        if (ITEM_RENDERERS[p.itemType].autoGraded) {
          const status = gradeItem(p, p.answer.canonical).status;
          if (status !== "correct") failures.push(`${tag} key grades ${status}`);
        }
        for (const t of misconceptionTriggers(p)) if (!t.ok) failures.push(`${tag} trigger ${t.expectedTag} → ${t.gotTag}`);
        if (p.choices) {
          const nums = p.choices.map((c) => (c.latex !== null && /^-?\d+(\.\d+)?$/.test(c.latex) ? Number(c.latex) : null));
          if (nums.every((n) => n !== null) && nums.some((n, i) => i > 0 && n! <= nums[i - 1]!)) failures.push(`${tag} choices not ascending`);
          for (const c of p.choices) if (c.latex !== null && /[a-z]{4,}/i.test(c.latex.replace(/\\[a-z]+/gi, ""))) failures.push(`${tag} prose in latex`);
        }
      }
    }
    expect(failures.slice(0, 20)).toEqual([]);
  });

  it("generates every assessment with the configured item count on the exam surface", () => {
    for (const a of mod.config.assessments) {
      for (const form of ["A", "B", "C"]) {
        const g = mod.engine.generateAssessment(a, form, 12345, "exam");
        expect(g.items.length, a.id).toBe(a.itemCount);
        expect(g.items.map((i) => i.index)).toEqual(Array.from({ length: a.itemCount }, (_, i) => i + 1));
      }
    }
  });
});

describe("item-type coverage across the mocks", () => {
  it("exercises every item type, every visual and the faded / scaffold / misconception features", () => {
    const types = new Set<string>();
    const visuals = new Set<string>();
    const features = new Set<string>();
    for (const [, mod] of COURSES) {
      for (const u of mod.config.units) {
        for (const s of u.skills) {
          for (const surface of SURFACES) {
            const p = mod.engine.generate(s.id, 3, { surface });
            types.add(p.itemType);
            if (p.visual) visuals.add(p.visual.type);
            if (p.stimulus?.visual) visuals.add(p.stimulus.visual.type);
            if (p.fadedSteps) features.add("faded");
            if (p.wordScaffold) features.add("scaffold");
            if (p.misconceptions.length || p.choices?.some((c) => c.misconceptionTag)) features.add("misconception");
          }
        }
      }
    }
    // No mock course has a proof skill. Proofs are covered by tests/geometry/ and tests/ui/proof-builder.test.tsx.
    expect([...types].sort()).toEqual(Object.keys(ITEM_RENDERERS).filter((t) => t !== "proof_builder").sort());
    expect([...visuals].sort()).toEqual(["coord-plane", "number-line", "table"]);
    expect([...features].sort()).toEqual(["faded", "misconception", "scaffold"]);
  });

  it("Mock Test Prep is a test-prep DAG with a Micro-Lab and an FRQ booklet", async () => {
    expect(mockTestPrep.config.subject).toBe("test-prep");
    expect(mockTestPrep.config.units.find((u) => u.id === "U3")?.prereqUnits).toEqual(["U1", "U2"]);
    const labs = await mockTestPrep.microlabs!("U1");
    expect(labs.map((l) => l.id)).toEqual(["lab-slope"]);
    const frq = await mockTestPrep.frqPackets!();
    expect(frq[0]?.sections[0]?.questions.length).toBe(2);
  });
});
