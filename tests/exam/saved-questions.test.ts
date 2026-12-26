/** Fix plan item 11: test review shows the exact question the student saw. */
import { describe, expect, it } from "vitest";
import { MAX_STATE_BYTES, type CourseConfig, type CourseEngine, type ProblemObject, type SyncStateV2 } from "@vdm/contracts";
import { formSeed } from "@vdm/math-kernel";
import { MAX_QUESTION_BYTES, fitQuestions, reviewQuestion } from "../../packages/core/exam/questions.ts";
import { MAX_TEST_RECORDS, keepNewest } from "../../packages/core/exam/records.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { config as prealgebraConfig } from "../../courses/prealgebra/config.ts";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { config as algebra1Config } from "../../courses/algebra1/config.ts";
import { engine as geometry } from "../../courses/geometry/engine.ts";
import { config as geometryConfig } from "../../courses/geometry/config.ts";
import { engine as algebra2 } from "../../courses/algebra2/engine.ts";
import { config as algebra2Config } from "../../courses/algebra2/config.ts";
import { engine as act } from "../../courses/act-math/engine.ts";
import { config as actConfig } from "../../courses/act-math/config.ts";

const COURSES: Array<[string, CourseEngine, CourseConfig]> = [
  ["prealgebra", prealgebra, prealgebraConfig],
  ["algebra1", algebra1, algebra1Config],
  ["geometry", geometry, geometryConfig],
  ["algebra2", algebra2, algebra2Config]
];

const json = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const seen = (p: ProblemObject | null) => p && JSON.stringify([p.promptText, p.promptLatex, p.visual, p.stimulus, p.answer.canonical, p.choices?.map((c) => [c.id, c.label, c.latex, c.isCorrect]), p.multiSelectOptions]);

function take(engine: CourseEngine, config: CourseConfig, id: string, form: string, createdAt: number) {
  const questions = engine.generateAssessment(config.assessments.find((a) => a.id === id)!, form, formSeed(config.id, id, form), "exam").items.map((i) => i.problem);
  return json({ v: 2, id: `att_${createdAt}`, assessmentId: id, seed: 1, createdAt, indices: questions.map((_, i) => i), items: questions.map((p) => ({ s: p.skillId, sd: p.seed, a: "", ok: false })), questions });
}
const broken: CourseEngine = { ...prealgebra, generate: () => { throw new Error("the course changed"); } };

describe("saved questions", () => {
  it.each(COURSES)("%s: every test replays exactly, whole or shortened, even after the course changes", (_name, engine, config) => {
    let withoutSaving = 0;
    for (const a of config.assessments) {
      const rec = take(engine, config, a.id, "A", 1);
      const older = fitQuestions({ old: rec, new: { ...rec, createdAt: 2, questions: Array.from({ length: Math.ceil(230_000 / JSON.stringify(rec.questions[0]).length) }, () => rec.questions[0]!) } } as unknown as SyncStateV2["tests"]).old as unknown as typeof rec;
      expect("steps" in older.questions[0]!, "older copy is shortened").toBe(false);
      rec.questions.forEach((want, k) => {
        for (const r of [rec, older]) {
          expect(seen(reviewQuestion(r, k, engine).problem)).toBe(seen(want));
          expect(seen(reviewQuestion(r, k, broken).problem)).toBe(seen(want));
        }
        if (seen(reviewQuestion({ items: rec.items }, k, engine).problem) !== seen(want)) withoutSaving++;
      });
    }
    // The defect being fixed: skill + seed alone rebuilds a different question.
    expect(withoutSaving).toBeGreaterThan(0);
  }, 20_000);

  it("brings the worked solution back for a shortened copy when the course still builds the same question", () => {
    const rec = take(algebra1, algebra1Config, "U1", "A", 1);
    const older = fitQuestions({ old: rec, new: { ...rec, createdAt: 2, questions: Array.from({ length: 200 }, () => rec.questions[0]!) } } as unknown as SyncStateV2["tests"]).old as unknown as typeof rec;
    const k = rec.questions.findIndex((q) => q.steps.length > 0);
    expect(reviewQuestion(older, k, algebra1).problem!.steps).toEqual(rec.questions[k]!.steps);
  });

  it("says when an older record cannot show the exact question, and never throws on damaged data", () => {
    const rec = take(prealgebra, prealgebraConfig, "U1", "A", 1);
    expect(reviewQuestion({ items: rec.items }, 0, prealgebra)).toMatchObject({ exact: false, problem: { skillId: rec.items[0]!.s } });
    expect(reviewQuestion({ items: rec.items, questions: [{ junk: true }] }, 0, prealgebra).exact).toBe(false);
    expect(reviewQuestion({ items: rec.items, questions: [rec.questions[1]] }, 0, prealgebra).exact).toBe(false);
    expect(reviewQuestion({ items: rec.items }, 0, broken)).toEqual({ problem: null, exact: false });
  });

  it("keeps 40 of the longest tests well under the saved-state limit and never loses a score", () => {
    let tests: SyncStateV2["tests"] = { "U1-A": { score: 9 } };
    const long = take(act, actConfig, "MOCK5", "A", 1);
    for (let i = 1; i <= MAX_TEST_RECORDS + 3; i++) tests = keepNewest({ ...tests, [`att_${i}`]: { ...long, id: `att_${i}`, createdAt: i } });
    const questionBytes = Object.values(tests).reduce<number>((n, r) => n + JSON.stringify((r as { questions?: unknown }).questions ?? "").length, 0);
    expect(questionBytes).toBeLessThan(MAX_QUESTION_BYTES * 1.1);
    expect(JSON.stringify(tests).length).toBeLessThan(MAX_STATE_BYTES * 0.6);
    expect(Object.keys(tests)).toHaveLength(MAX_TEST_RECORDS + 1);
    expect(tests["U1-A"]).toEqual({ score: 9 });
    expect(Object.values(tests).slice(1).every((r) => (r as typeof long).items.length === long.items.length)).toBe(true);
    const newest = tests[`att_${MAX_TEST_RECORDS + 3}`] as unknown as typeof long;
    expect(newest.questions[0]!.steps.length).toBe(long.questions[0]!.steps.length);
  });
});
