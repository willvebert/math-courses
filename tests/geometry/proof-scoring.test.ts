/** Partial credit on a test, and proof that every other question scores exactly as before. */
import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type ProblemObject } from "@vdm/contracts";
import { gateScore } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import { SAMPLE_PROOF } from "../../packages/core/dev/geometry-samples.ts";
import { FIXTURES } from "../../packages/core/dev/fixtures.ts";
import { buildExam } from "../../packages/core/exam/build.ts";
import { advanceSection, initialState, scoreExam, setAnswer, start, type ExamSpec } from "../../packages/core/exam/machine.ts";
import { scoreText } from "../../packages/core/exam/score-text.ts";
import { countsOnTest, gradeItem, testCredit } from "../../packages/core/items/grade.ts";
import { applyRep, computeAccess } from "../../packages/core/learn/progress.ts";
import { mergeSkill } from "../../packages/core/sync/merge.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const NOW = Date.UTC(2026, 11, 25, 15);
const PARTLY = "s2:r1;s1:r2;s4:r5;s5:r5";
const state = emptySyncStateV2();

/** The first unit check of the fixture course with its first `n` scored questions replaced by the sample proof. */
function withProofs(n: number): ExamSpec {
  const a = mock.config.assessments.find((x) => x.id === "U1")!;
  const spec = buildExam({ module: mock, assessment: a, mode: "standard", form: "A", state, access: computeAccess(mock.config, "admin", emptyBootstrapCache(), state), now: NOW });
  let left = n;
  return { ...spec, items: spec.items.map((it) => (left > 0 && !it.spiral && !it.stretch && !it.unscored ? (left--, { ...it, problem: { ...SAMPLE_PROOF, skillId: it.problem.skillId } }) : it)) };
}
function sit(spec: ExamSpec, proof: string) {
  let st = start(spec, initialState(spec), NOW);
  spec.sections.forEach((s, k) => {
    for (const i of s.items) {
      const p: ProblemObject = spec.items[i]!.problem;
      st = setAnswer(st, i, p.proof ? proof : p.answer.canonical);
    }
    st = advanceSection(spec, st, NOW + 1000 * (k + 1));
  });
  return scoreExam(spec, st);
}

describe("partial credit on a test", () => {
  it("adds the earned part of one question, keeps the question a miss, and shows a fraction", () => {
    const spec = withProofs(1);
    const all = sit(spec, SAMPLE_PROOF.answer.canonical);
    expect(all.score).toBe(all.total);
    expect(all.items.some((i) => "cr" in i)).toBe(false);
    const part = sit(spec, PARTLY);
    expect(part.total).toBe(all.total);
    expect(part.score).toBeCloseTo(all.total - 2 / 3, 3);
    expect(scoreText(part.score)).toBe(`${all.total - 1}⅓`);
    const item = part.items.find((i) => i.cr !== undefined)!;
    expect(item).toMatchObject({ ok: false, cr: 0.3333 });
    expect(gateScore(part.items).score).toBeCloseTo(part.score, 3);
  });

  it("three thirds make a whole number", () => {
    const spec = withProofs(3);
    const r = sit(spec, PARTLY);
    expect(r.score).toBe(r.total - 2);
  });

  it("an empty proof or a proof with only the givens earns nothing", () => {
    for (const v of ["", "s2:r1;s7:r1"]) {
      const r = sit(withProofs(1), v);
      expect(r.score).toBe(r.total - 1);
      expect(r.items.some((i) => "cr" in i)).toBe(false);
    }
  });

  it("no other question type can earn part credit", () => {
    for (const p of Object.values(FIXTURES)) {
      if (p.proof) continue;
      for (const a of [p.answer.canonical, "999999", "A", "B", "1/3", ""]) expect(testCredit(p, a)).toBe(countsOnTest(p, gradeItem(p, a)) ? 1 : 0);
    }
  });

  it("writes whole scores as before", () => {
    expect([0, 7, 15].map(scoreText)).toEqual(["0", "7", "15"]);
    expect([0.333, 13.5, 13.667, 2.43].map(scoreText)).toEqual(["⅓", "13½", "13⅔", "2.43"]);
  });
});

describe("when practice stops showing the line count", () => {
  const skillId = mock.config.units[0]!.skills[0]!.id;
  const rep = (status: "correct" | "incorrect", proof: boolean) => applyRep(state, mock.config, { skillId, status, assisted: false, context: "practice", now: NOW, proof }).state.skills[skillId]!;
  it("only after a whole proof in that skill is right, and a second device keeps it", () => {
    expect(rep("incorrect", true).proofBuilt).toBeUndefined();
    expect("proofBuilt" in rep("correct", false)).toBe(false);
    const done = rep("correct", true);
    expect(done.proofBuilt).toBe(true);
    expect(mergeSkill(done, rep("incorrect", true)).proofBuilt).toBe(true);
    expect("proofBuilt" in mergeSkill(rep("correct", false), rep("correct", false))).toBe(false);
  });
});
