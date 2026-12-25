/** Review questions never decide a unit check, and a cumulative check opens only after its units are passed. */
import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type CourseModule } from "@vdm/contracts";
import { gateScore } from "@vdm/math-kernel";
import * as act from "../../courses/act-math/config.ts";
import * as alg from "../../courses/algebra1/config.ts";
import * as pre from "../../courses/prealgebra/config.ts";
import * as sat from "../../courses/sat-math/config.ts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { buildExam, examAccess } from "../../packages/core/exam/build.ts";
import { advanceSection, initialState, scoreExam, setAnswer, start, type ExamSpec } from "../../packages/core/exam/machine.ts";
import { applyExamResult } from "../../packages/core/exam/outcome.ts";
import { reviewScore } from "../../packages/core/exam/records.ts";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const NOW = Date.UTC(2026, 11, 24, 15);
const attempt = (assessmentId: string, mode: "standard" | "challenge" = "standard", pct = 0.95): AttemptSummary => ({ id: `a_${assessmentId}`, assessmentId, form: "A", mode, pct, passedGate: pct >= 0.8, createdAt: NOW - 1000 });
const boot = (...recentAttempts: AttemptSummary[]) => ({ ...emptyBootstrapCache(), recentAttempts });

function unit2(): ExamSpec {
  const state = emptySyncStateV2();
  const b = boot(attempt("U1"));
  const a = mock.config.assessments.find((x) => x.id === "U2")!;
  return buildExam({ module: mock, assessment: a, mode: "standard", form: "A", state, access: computeAccess(mock.config, "student", b, state), now: NOW });
}
function sit(spec: ExamSpec, right: (i: number) => boolean) {
  let st = start(spec, initialState(spec), NOW);
  for (let s = 0; s < spec.sections.length; s++) {
    for (const i of spec.sections[s]!.items) {
      const p = spec.items[i]!.problem;
      st = setAnswer(st, i, right(i) ? p.answer.canonical : p.itemType === "choice" ? p.choices!.find((c) => c.id !== p.answer.canonical)!.id : "999999");
    }
    st = advanceSection(spec, st, NOW + 1000 * (s + 1));
  }
  return { st, result: scoreExam(spec, st) };
}

describe("review questions on a unit check", () => {
  const spec = unit2();
  const review = spec.items.filter((i) => i.spiral).length;
  const own = spec.items.length - review;

  it("a student who knows the unit passes even with every review question wrong", () => {
    expect(review).toBeGreaterThan(0);
    const { st, result } = sit(spec, (i) => !spec.items[i]!.spiral);
    expect(result).toMatchObject({ score: own, total: own, pct: 1, passed: true });
    const { record } = applyExamResult({ module: mock, spec, result, served: st.served, attemptId: "att_1", priorStandardAttempts: 0, now: NOW })(emptySyncStateV2());
    expect(reviewScore(record)).toEqual({ score: 0, total: review });
    expect(record.items).toHaveLength(spec.items.length);
  });

  it("right review questions cannot lift a failing score, and the score matches the kernel's rule", () => {
    const wrong = new Set(spec.items.filter((i) => !i.spiral).slice(0, Math.floor(own * 0.2) + 1).map((i) => i.index));
    const { result } = sit(spec, (i) => !wrong.has(i));
    expect(result).toMatchObject({ score: own - wrong.size, total: own, passed: false });
    expect(gateScore(result.items)).toMatchObject({ score: result.score, total: result.total, excluded: { score: review, total: review } });
  });

  it("a missed review question still counts for that skill's own review", () => {
    const { st, result } = sit(spec, (i) => !spec.items[i]!.spiral);
    const out = applyExamResult({ module: mock, spec, result, served: st.served, attemptId: "att_1", priorStandardAttempts: 0, now: NOW })(emptySyncStateV2());
    for (const i of spec.items.filter((x) => x.spiral)) expect(out.state.skills[i.problem.skillId]).toBeTruthy();
  });
});

describe("cumulative checks open after their units", () => {
  const configs = [pre, alg, sat, act].map((m) => Object.values(m).find((v) => !!v && typeof v === "object" && "assessments" in v && "units" in v) as CourseModule["config"]);
  const ask = (config: CourseModule["config"], id: string, b = boot(), role: "student" | "tutor" = "student", inProgress = {}) => {
    const state = emptySyncStateV2();
    return examAccess({ module: { config } as CourseModule, assessmentId: id, requested: "standard", role, access: computeAccess(config, role, b, state), boot: b, inProgress });
  };

  it.each(configs.map((c) => [c.id, c] as const))("%s: closed to a new student, open once every named unit is passed", (_id, config) => {
    const checks = config.assessments.filter((a) => a.afterUnits);
    expect(checks.length).toBe(config.id === "sat-math" ? 2 : 3);
    for (const a of checks) {
      // The units are the ones in the title, such as "(Units 5–6 + Spiral)".
      const [, from, to] = a.title.match(/U?(\d)–U?(\d)/)!;
      expect(a.afterUnits).toEqual(Array.from({ length: Number(to) - Number(from) + 1 }, (_, k) => `U${Number(from) + k}`));
      expect(ask(config, a.id)).toEqual({ ok: false, reason: "units_first", unitsLeft: a.afterUnits });
      const last = a.afterUnits!.at(-1)!;
      expect(ask(config, a.id, boot(...a.afterUnits!.slice(0, -1).map((u) => attempt(u))))).toMatchObject({ ok: false, unitsLeft: [last] });
      expect(ask(config, a.id, boot(...a.afterUnits!.map((u) => attempt(u))))).toMatchObject({ ok: true });
      expect(ask(config, a.id, boot(), "tutor")).toMatchObject({ ok: true });
    }
  });

  it("a passed Test-Out counts as finishing a unit, and a check already started stays open", () => {
    const config = configs[1]!;
    expect(ask(config, "CI1", boot(attempt("U1"), attempt("U2", "challenge")))).toMatchObject({ ok: true });
    expect(ask(config, "CI3", boot(), "student", { "CI3:standard:A": {} })).toMatchObject({ ok: true });
  });

  it("practice tests and the SAT module sprints stay open", () => {
    expect(ask(configs[2]!, "MOD1A")).toMatchObject({ ok: true });
    expect(ask(configs[2]!, "MOCK1")).toMatchObject({ ok: true });
    expect(ask(configs[3]!, "MOCK1")).toMatchObject({ ok: true });
  });
});
