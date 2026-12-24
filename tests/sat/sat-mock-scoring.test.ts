import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type CourseModule } from "@vdm/contracts";
import { routeModule1, scoreAdaptiveSatEap } from "@vdm/math-kernel";
import { config } from "../../courses/sat-math/config.ts";
import { engine, scorer } from "../../courses/sat-math/engine.ts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { advanceSection, currentSection, initialState, scoreExam, setAnswer, start, type ExamSpec, type ExamState } from "../../packages/core/exam/machine.ts";
import { applyExamResult } from "../../packages/core/exam/outcome.ts";
import { earlierScoringNote, testRecord } from "../../packages/core/exam/records.ts";

const module = { config, engine, scorer } as unknown as CourseModule;
const build = (form = "A") =>
  buildExam({ module, assessment: config.assessments.find((a) => a.id === "MOCK1")!, mode: "standard", form, state: emptySyncStateV2(), access: [], now: 0 });

/** Takes the mock, answering the section's questions as `right(level, position)` says. */
function take(spec: ExamSpec, right: (level: number, k: number) => boolean): ExamState {
  let st = start(spec, initialState(spec), 0);
  while (st.phase === "active") {
    currentSection(spec, st)!.items.forEach((i, k) => {
      const p = spec.items[i]!.problem;
      if (right(p.band!, k)) st = setAnswer(st, i, p.answer.canonical);
    });
    st = advanceSection(spec, st, 1000, scorer);
  }
  return st;
}

describe("SAT mock scoring by question level", () => {
  it("routes and scores with each question's own level and type", () => {
    for (const form of ["A", "A-2", "A-3"]) {
      const spec = build(form);
      const st = take(spec, (level, k) => level <= 4 || k % 3 === 0);
      const served = (id: string) => spec.sections.find((s) => s.id === id)!.items.map((i, k) => {
        const p = spec.items[i]!.problem;
        return { band: p.band!, mcq: p.itemType === "choice", correct: p.band! <= 4 || k % 3 === 0 };
      });
      const m1 = served("M1");
      const { route } = routeModule1(m1);
      expect(st.served).toEqual(["M1", route]);
      expect(scoreExam(spec, st, scorer).scaledScore).toBe(scoreAdaptiveSatEap({ module1: m1, module2: served(route), route }));
    }
  });

  it("gives more for a level 7 answer than for a level 5 answer in the same skill", () => {
    const score = (band: number) =>
      scorer.scaledScore!({ assessmentId: "MOCK1", correct: 22, total: 44, outcomes: Array.from({ length: 44 }, (_, i) => ({ skillId: "U4.S3", ok: i % 2 === 0, band, mcq: true })) })!;
    expect(score(7)).toBeGreaterThan(score(5));
  });

  it("saves the method with new scores, and leaves an earlier mock's score alone with a note", () => {
    const spec = build();
    const st = take(spec, (level) => level <= 5);
    const result = scoreExam(spec, st, scorer);
    const { state, record } = applyExamResult({ module, spec, result, served: st.served, attemptId: "att_new", priorStandardAttempts: 0, now: 2000 })(emptySyncStateV2());
    expect(record.scorerVersion).toBe(2);
    expect(earlierScoringNote(record, scorer)).toBeNull();

    const { scorerVersion: _v, ...old } = { ...record, id: "att_old", scaledScore: 640, createdAt: 1 };
    const after = applyExamResult({ module, spec, result, served: st.served, attemptId: "att_next", priorStandardAttempts: 1, now: 3000 })({ ...state, tests: { ...state.tests, att_old: old } }).state;
    const kept = testRecord(after, "att_old")!;
    expect(kept.scaledScore).toBe(640);
    expect(earlierScoringNote(kept, scorer)).toBe("Scored with an earlier method that usually read higher.");
    // Tests without a scaled score never show the note.
    expect(earlierScoringNote({ scaledScore: null }, scorer)).toBeNull();
  });
});
