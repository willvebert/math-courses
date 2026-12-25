/** Approved extra time lengthens every timer once, is fixed when a test starts, and never touches the questions or the score. */
import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type CourseModule } from "@vdm/contracts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { advanceSection, initialState, restoreState, scoreExam, setAnswer, start, tick, timeLeftMs, withExtraTime, type ExamSpec } from "../../packages/core/exam/machine.ts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { config as satConfig } from "../../courses/sat-math/config.ts";
import { engine as satEngine } from "../../courses/sat-math/engine.ts";
import { config as actConfig } from "../../courses/act-math/config.ts";
import { engine as actEngine } from "../../courses/act-math/engine.ts";

const NOW = Date.UTC(2026, 11, 1, 15);
const MIN = 60_000;
const build = (module: CourseModule, id: string): ExamSpec =>
  buildExam({ module, assessment: module.config.assessments.find((a) => a.id === id)!, mode: id === "DIAG" ? "diagnostic" : "standard", form: "A", state: emptySyncStateV2(), access: [], now: NOW });
const mockTest = () => build(mock, "MOCK1");
const sat = { config: satConfig, engine: satEngine } as unknown as CourseModule;
const act = { config: actConfig, engine: actEngine } as unknown as CourseModule;

describe("extra time", () => {
  it("lengthens each module's timer, including the second", () => {
    const spec = mockTest();
    for (const [mult, minutes] of [[1, 8], [1.5, 12], [2, 16]] as const) {
      const first = start(spec, initialState(spec), NOW, mult);
      expect(timeLeftMs(first, NOW)).toBe(minutes * MIN);
      const second = advanceSection(spec, first, NOW + MIN, mock.scorer);
      expect(second.served).toHaveLength(2);
      expect(timeLeftMs(second, NOW + MIN)).toBe(minutes * MIN);
    }
  });

  it("handles sections of different lengths and a test with only a whole-test limit", () => {
    const base = mockTest();
    const uneven = { ...base, sections: base.sections.map((s, i) => ({ ...s, timeLimitMs: (i === 0 ? 18 : 24) * MIN })) };
    const first = start(uneven, initialState(uneven), NOW, 1.5);
    expect(timeLeftMs(first, NOW)).toBe(27 * MIN);
    expect(timeLeftMs(advanceSection(uneven, first, NOW, mock.scorer), NOW)).toBe(36 * MIN);
    const whole = { ...base, totalTimeMs: 37 * MIN, sections: [{ ...base.sections[0]!, timeLimitMs: null }] };
    expect(timeLeftMs(start(whole, initialState(whole), NOW, 2), NOW)).toBe(74 * MIN);
  });

  it("the test ends at the longer limit, not the standard one", () => {
    const spec = mockTest();
    const st = start(spec, initialState(spec), NOW, 1.5);
    expect(tick(spec, st, NOW + 11 * MIN, mock.scorer).served).toHaveLength(1);
    expect(tick(spec, st, NOW + 12 * MIN, mock.scorer).served).toHaveLength(2);
  });

  it("a saved test keeps the time it started with; one saved before this feature keeps standard time", () => {
    const spec = mockTest();
    const saved = JSON.parse(JSON.stringify(start(spec, initialState(spec), NOW, 1.5)));
    const back = restoreState(spec, saved)!;
    expect(timeLeftMs(advanceSection(spec, back, NOW, mock.scorer), NOW)).toBe(12 * MIN);
    const old = JSON.parse(JSON.stringify(start(spec, initialState(spec), NOW)));
    delete old.timeMult;
    expect(timeLeftMs(advanceSection(spec, restoreState(spec, old)!, NOW, mock.scorer), NOW)).toBe(8 * MIN);
  });

  it("does not change the questions or the score", () => {
    const spec = mockTest();
    const run = (mult: 1 | 2) => {
      let st = start(spec, initialState(spec), NOW, mult);
      for (const i of spec.sections[0]!.items) st = setAnswer(st, i, spec.items[i]!.problem.answer.canonical);
      st = advanceSection(spec, st, NOW + MIN, mock.scorer);
      st = advanceSection(spec, st, NOW + 2 * MIN, mock.scorer);
      return { phase: st.phase, served: st.served, result: scoreExam(spec, st, mock.scorer) };
    };
    expect(run(1).phase).toBe("submitted");
    expect(run(2)).toEqual(run(1));
    expect(withExtraTime(spec, 2).items).toBe(spec.items);
  });

  it.each([
    ["SAT mock", sat, "MOCK1"],
    ["SAT placement", sat, "DIAG"],
    ["ACT mock", act, "MOCK1"],
    ["ACT placement", act, "DIAG"]
  ] as const)("%s: the times shown are the standard ones multiplied once", (_name, module, id) => {
    const spec = build(module, id);
    const shown = withExtraTime(spec, 1.5);
    expect(shown.sections.map((s) => s.timeLimitMs)).toEqual(spec.sections.map((s) => (s.timeLimitMs === null ? null : s.timeLimitMs * 1.5)));
    expect(shown.totalTimeMs).toBe(spec.totalTimeMs === null ? null : spec.totalTimeMs * 1.5);
    const firstLimit = shown.sections[0]!.timeLimitMs ?? shown.totalTimeMs;
    expect(firstLimit).toBeGreaterThan(0);
    expect(timeLeftMs(start(spec, initialState(spec), NOW, 1.5), NOW)).toBe(firstLimit);
    expect(withExtraTime(spec, 1)).toBe(spec);
  });
});
