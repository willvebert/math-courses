import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type CourseModule } from "@vdm/contracts";
import { config as prealgebra } from "../../courses/prealgebra/config.ts";
import { engine as prealgebraEngine } from "../../courses/prealgebra/engine.ts";
import { config as algebra1 } from "../../courses/algebra1/config.ts";
import { engine as algebra1Engine } from "../../courses/algebra1/engine.ts";
import { config as geometry } from "../../courses/geometry/config.ts";
import { engine as geometryEngine } from "../../courses/geometry/engine.ts";
import { config as algebra2 } from "../../courses/algebra2/config.ts";
import { engine as algebra2Engine } from "../../courses/algebra2/engine.ts";
import { config as sat } from "../../courses/sat-math/config.ts";
import { engine as satEngine } from "../../courses/sat-math/engine.ts";
import { config as act } from "../../courses/act-math/config.ts";
import { engine as actEngine } from "../../courses/act-math/engine.ts";
import { buildExam, calculatorUse } from "../../packages/core/exam/build.ts";
import { resolveTools } from "../../packages/core/tools/resolve.ts";

const course = (config: unknown, engine: unknown) => ({ config, engine }) as unknown as CourseModule;
const build = (module: CourseModule, id: string, form = "A") =>
  buildExam({ module, assessment: module.config.assessments.find((a) => a.id === id)!, mode: "standard", form, state: emptySyncStateV2(), access: [], now: 0 });

describe("SAT and ACT tests offer the real test's tools", () => {
  for (const [module, tools] of [
    [course(sat, satEngine), ["desmos", "reference-sheet"]],
    [course(act, actEngine), ["desmos"]]
  ] as const) {
    it(`${module.config.id}: every test, every question`, () => {
      for (const a of module.config.assessments) {
        const spec = build(module, a.id);
        for (const s of spec.sections) {
          expect(s.allowedTools, `${a.id} ${s.id}`).toEqual(tools);
          expect(calculatorUse(spec, s)).toBe("all");
          for (const i of s.items) {
            const r = resolveTools({ problem: spec.items[i]!.problem, config: module.config, assessment: { section: s, itemTools: spec.items[i]!.tools } });
            expect(r, `${a.id} item ${i}`).toEqual({ tools, showTips: false, isAssessment: true });
          }
        }
      }
    });
  }
});

describe("Prealgebra, Algebra 1 and Geometry tests open Desmos scientific only on rounded-decimal questions", () => {
  const NEVER: Record<string, string[]> = {
    prealgebra: ["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "CI1", "CI2", "CI3"],
    algebra1: ["U1", "U2", "U3", "CI1"],
    geometry: ["U3"],
    algebra2: ["U5"]
  };
  for (const module of [course(prealgebra, prealgebraEngine), course(algebra1, algebra1Engine), course(geometry, geometryEngine), course(algebra2, algebra2Engine)]) {
    it(module.config.id, () => {
      const used = new Set<string>();
      for (const a of module.config.assessments) {
        for (let k = 1; k <= 25; k++) {
          const spec = build(module, a.id, k === 1 ? "A" : `A-${k}`);
          for (const s of spec.sections) {
            for (const i of s.items) {
              const it = spec.items[i]!;
              const { tools } = resolveTools({ problem: it.problem, config: module.config, assessment: { section: s, itemTools: it.tools } });
              const rounded = /nearest (tenth|hundredth|thousandth|cent)/i.test(it.problem.promptText);
              // Never the formula sheet, never graphing.
              expect(tools, `${a.id} ${spec.form} ${it.problem.promptText}`).toEqual(rounded ? ["desmos-scientific"] : []);
              if (rounded) used.add(a.id);
            }
          }
        }
      }
      expect(module.config.assessments.map((a) => a.id).filter((id) => !used.has(id)).sort()).toEqual([...NEVER[module.config.id]!].sort());
    });
  }
});
