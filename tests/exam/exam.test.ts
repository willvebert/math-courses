import { describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type SyncStateV2 } from "@vdm/contracts";
import { formSeed } from "@vdm/math-kernel";
import mock from "../fixtures/fixture-algebra/index.ts";
import { buildExam, examAccess, resolveForm, TEST_OUT_FORM } from "../../packages/core/exam/build.ts";
import {
  advanceSection,
  currentSection,
  goTo,
  initialState,
  isLastSection,
  reachableItems,
  restoreState,
  scoreExam,
  setAnswer,
  start,
  step,
  submit,
  tick,
  timeLeftMs,
  toggleMark,
  type ExamSpec,
  type ExamState
} from "../../packages/core/exam/machine.ts";
import { applyExamResult } from "../../packages/core/exam/outcome.ts";
import { diagnosticUnitPct, keepNewest, latestMissedSkills, MAX_TEST_RECORDS, pacingSummary, setAudit, testRecord, testRecords } from "../../packages/core/exam/records.ts";
import { computeAccess, pendingTutorAlerts } from "../../packages/core/learn/progress.ts";
import { promptSig } from "../../packages/core/learn/queue.ts";
import { emptyBootstrapCache, type BootstrapCache } from "../../packages/core/sync/client.ts";

const config = mock.config;
const NOW = Date.UTC(2026, 11, 1, 15);
const DAY = 86_400_000;

const passed = (assessmentId: string): AttemptSummary => ({ id: `att_${assessmentId}`, assessmentId, form: "A", mode: "standard", pct: 0.9, passedGate: true, createdAt: NOW - DAY });
const failedAttempt = (assessmentId: string, i = 0): AttemptSummary => ({ id: `att_${assessmentId}_f${i}`, assessmentId, form: i === 0 ? "A" : `A-${i + 1}`, mode: "standard", pct: 0.3, passedGate: false, createdAt: NOW - (5 - i) * DAY });

function ctx(boot: BootstrapCache = emptyBootstrapCache(), state: SyncStateV2 = emptySyncStateV2(), role: "student" | "tutor" = "student") {
  return { boot, state, role, access: computeAccess(config, role, boot, state) };
}

function exam(assessmentId: string, mode: "standard" | "challenge" | "diagnostic" = "standard", c = ctx({ ...emptyBootstrapCache(), recentAttempts: [passed("U1"), passed("U2")] })): ExamSpec {
  const a = config.assessments.find((x) => x.id === assessmentId)!;
  const form = mode === "challenge" ? TEST_OUT_FORM : "A";
  return buildExam({ module: mock, assessment: a, mode, form, state: c.state, access: c.access, now: NOW });
}

/** Answers every item in `idx` correctly (canonical key) or with a wrong value. */
function answerAll(spec: ExamSpec, st: ExamState, idx: readonly number[], correct: boolean | ((i: number) => boolean)): ExamState {
  let s = st;
  for (const i of idx) {
    const p = spec.items[i]!.problem;
    const ok = typeof correct === "function" ? correct(i) : correct;
    s = setAnswer(s, i, ok ? p.answer.canonical : p.itemType === "choice" ? (p.choices?.find((c) => c.id !== p.answer.canonical)?.id ?? "zz") : "999999");
  }
  return s;
}

describe("buildExam", () => {
  it("builds Part A / Part B with the spiral tail appended to the last section, deterministically", () => {
    const spec = exam("U2");
    expect(spec.seed).toBe(formSeed(config.id, "U2", "A"));
    expect(spec.sections.map((s) => [s.id, s.items.length, s.allowedTools.length, s.lockOnAdvance])).toEqual([
      ["PA", 3, 0, true],
      ["PB", 5, 1, false]
    ]);
    const tail = spec.items.filter((i) => i.spiral);
    expect(tail).toHaveLength(2);
    expect(tail.every((i) => i.problem.skillId.startsWith("M1.") && i.sectionId === "PB")).toBe(true);
    expect(spec.passPct).toBe(0.8);
    expect(exam("U2").items.map((i) => promptSig(i.problem))).toEqual(spec.items.map((i) => promptSig(i.problem)));
    // Every item replays from skill + seed alone (what Post-Test Review does).
    for (const it of spec.items) expect(promptSig(mock.engine.generate(it.problem.skillId, it.problem.seed, { surface: "exam" }))).toBe(promptSig(it.problem));
  });

  it("gives Unit 1 one untimed section with no tail, and Test-Outs their own form at 90%", () => {
    const u1 = exam("U1");
    expect(u1.sections).toHaveLength(1);
    expect(u1.items).toHaveLength(6);
    const to = exam("U2", "challenge");
    expect(to.form).toBe("T");
    expect(to.passPct).toBe(0.9);
    expect(to.items.some((i) => i.spiral)).toBe(false);
    expect(promptSig(to.items[0]!.problem)).not.toBe(promptSig(exam("U2").items[0]!.problem));
  });
});

describe("exam machine", () => {
  it("locks Part A on advance, keeps navigation inside reachable sections, and scores served items", () => {
    const spec = exam("U2");
    let st = start(spec, initialState(spec), NOW);
    expect(st.phase).toBe("active");
    expect(currentSection(spec, st)!.id).toBe("PA");
    expect(goTo(spec, st, 4, NOW)).toBe(st);
    st = answerAll(spec, st, [0, 1], true);
    st = toggleMark(st, 2);
    st = step(spec, st, 1, NOW + 10_000);
    expect(st.cursor).toBe(1);
    expect(st.ms["0"]).toBe(10_000);
    st = step(spec, st, -1, NOW + 15_000);
    expect(step(spec, st, -1, NOW + 15_000)).toBe(st);
    expect(isLastSection(spec, st)).toBe(false);
    st = advanceSection(spec, st, NOW + 20_000);
    expect(currentSection(spec, st)!.id).toBe("PB");
    expect(st.locked).toEqual(["PA"]);
    expect(reachableItems(spec, st)).toEqual([3, 4, 5, 6, 7]);
    expect(goTo(spec, st, 0, NOW)).toBe(st);
    st = answerAll(spec, st, [3, 4, 5, 6, 7], (i) => i !== 7);
    expect(isLastSection(spec, st)).toBe(true);
    st = advanceSection(spec, st, NOW + 60_000);
    expect(st.phase).toBe("submitted");
    const r = scoreExam(spec, st);
    // Six questions belong to the unit. The two review questions at the end (one missed here) are not in the score.
    expect(r.total).toBe(6);
    expect(r.score).toBe(5);
    expect(r.passed).toBe(true);
    expect(r.items.filter((i) => i.sp).map((i) => i.ok)).toEqual([true, false]);
    expect(r.items[2]).toMatchObject({ a: "", ok: false, fl: true });
    expect(r.elapsedMs).toBe(60_000);
    expect(r.items.map((i) => i.sd)).toEqual(spec.items.map((i) => i.problem.seed));
  });

  it("does not count an unfinished answer and records the nudge tag", () => {
    const spec = exam("U1");
    let st = start(spec, initialState(spec), NOW);
    const p = spec.items[0]!.problem;
    st = setAnswer(st, 0, `${Number(p.answer.canonical) * 2}/2`);
    const r = scoreExam(spec, submit(st, NOW + 1000));
    expect(r.items[0]).toMatchObject({ ok: false, tag: "needs_format" });
  });

  it("routes adaptive Module 2 through the scorer, serves only one variant, and times out sections", () => {
    const spec = exam("MOCK1");
    let st = start(spec, initialState(spec), NOW);
    expect(timeLeftMs(st, NOW + 60_000)).toBe(7 * 60_000);
    st = answerAll(spec, st, spec.sections[0]!.items, true);
    st = advanceSection(spec, st, NOW + 1000, mock.scorer);
    expect(currentSection(spec, st)!.id).toBe("M2H");
    expect(st.routed).toBe(true);
    expect(isLastSection(spec, st, mock.scorer)).toBe(true);
    // Module 2's clock runs out: the exam submits.
    st = tick(spec, st, NOW + 1000 + 8 * 60_000, mock.scorer);
    expect(st.phase).toBe("submitted");
    expect(st.served).toEqual(["M1", "M2H"]);
    const r = scoreExam(spec, st, mock.scorer);
    expect(r.total).toBe(8);
    expect(r.score).toBe(4);
    expect(r.scaledScore).toBe(500);

    let low = start(spec, initialState(spec), NOW);
    low = answerAll(spec, low, spec.sections[0]!.items, (i) => i < 2);
    low = tick(spec, low, NOW + 8 * 60_000, mock.scorer);
    expect(currentSection(spec, low)!.id).toBe("M2E");
    low = advanceSection(spec, low, NOW + 9 * 60_000, mock.scorer);
    expect(low.phase).toBe("submitted");
    expect(low.served).toEqual(["M1", "M2E"]);
  });

  it("submits when a whole-exam limit runs out", () => {
    const spec = { ...exam("U1"), totalTimeMs: 60_000 };
    const st = start(spec, initialState(spec), NOW);
    expect(tick(spec, st, NOW + 59_000)).toBe(st);
    expect(tick(spec, st, NOW + 61_000)).toMatchObject({ phase: "submitted", submittedAt: NOW + 60_000 });
  });

  it("restores only a matching active snapshot", () => {
    const spec = exam("U1");
    const st = setAnswer(start(spec, initialState(spec), NOW), 0, "4");
    const json = JSON.parse(JSON.stringify(st));
    expect(restoreState(spec, json)?.answers["0"]).toBe("4");
    expect(restoreState(spec, { ...json, key: "U1:standard:A-2" })).toBeNull();
    expect(restoreState(spec, initialState(spec))).toBeNull();
    expect(restoreState(spec, { ...json, served: ["NOPE"] })).toBeNull();
  });
});

describe("examAccess", () => {
  it("applies unit locks, Test-Out availability, recovery, passed gates and the one diagnostic", () => {
    const base = ctx();
    const req = (assessmentId: string, requested: "standard" | "challenge" | "diagnostic", c = base) => examAccess({ module: mock, assessmentId, requested, role: c.role, access: c.access, boot: c.boot });
    expect(req("U1", "standard")).toMatchObject({ ok: true, form: "A", mode: "standard" });
    expect(req("U2", "standard")).toMatchObject({ ok: false, reason: "unit_locked", unitId: "U2" });
    expect(req("U2", "challenge")).toMatchObject({ ok: true, form: "T", mode: "challenge" });
    expect(req("U1", "challenge")).toMatchObject({ ok: false, reason: "test_out_unavailable" });
    expect(req("NOPE", "standard")).toMatchObject({ ok: false, reason: "unknown" });
    expect(req("DIAG", "standard")).toMatchObject({ ok: true, mode: "diagnostic" });

    const usedTo = ctx({ ...emptyBootstrapCache(), usedChallenges: ["U2"] });
    expect(req("U2", "challenge", usedTo)).toMatchObject({ ok: false, reason: "test_out_unavailable" });

    // Failed gate → Recovery Checklist required → finished checklist → retake on A-2.
    const spec = exam("U1", "standard", base);
    let st = start(spec, initialState(spec), NOW);
    st = submit(answerAll(spec, st, spec.sections[0]!.items, false), NOW + 1000);
    const applied = applyExamResult({ module: mock, spec, result: scoreExam(spec, st), served: st.served, attemptId: "att_U1_f0", priorStandardAttempts: 0, now: NOW })(emptySyncStateV2());
    const failedCtx = ctx({ ...emptyBootstrapCache(), recentAttempts: [failedAttempt("U1")] }, applied.state);
    expect(req("U1", "standard", failedCtx)).toMatchObject({ ok: false, reason: "recovery_required" });
    const cl = applied.state.recovery.U1!;
    const doneState = { ...applied.state, recovery: { U1: { ...cl, items: cl.items.map((it) => ({ ...it, completedReps: it.requiredReps })) } } };
    const doneCtx = ctx(failedCtx.boot, doneState);
    const ok = req("U1", "standard", doneCtx);
    expect(ok).toMatchObject({ ok: true, form: "A-2" });
    if (ok.ok) expect(resolveForm(ok, doneState, "U1")).toBe("A-2");

    const passedCtx = ctx({ ...emptyBootstrapCache(), recentAttempts: [passed("U1")] });
    expect(req("U1", "standard", passedCtx)).toMatchObject({ ok: false, reason: "gate_passed" });
    expect(req("U3", "standard", ctx(emptyBootstrapCache(), emptySyncStateV2(), "tutor"))).toMatchObject({ ok: true });

    const diagDone = ctx({ ...emptyBootstrapCache(), recentAttempts: [{ ...passed("DIAG"), mode: "diagnostic" }] });
    expect(req("DIAG", "diagnostic", diagDone)).toMatchObject({ ok: false, reason: "diagnostic_taken" });
  });
});

describe("applyExamResult", () => {
  it("records cold reps, the Recovery Checklist, the review record and a Test event; a pass clears Recovery", () => {
    const spec = exam("U1", "standard", ctx());
    let st = start(spec, initialState(spec), NOW);
    st = submit(answerAll(spec, st, spec.sections[0]!.items, (i) => i < 2), NOW + 30_000);
    const result = scoreExam(spec, st);
    const before: SyncStateV2 = { ...emptySyncStateV2(), inProgress: { [st.key]: st, other: 1 } };
    const out = applyExamResult({ module: mock, spec, result, served: st.served, attemptId: "att_1", priorStandardAttempts: 0, now: NOW })(before);
    expect(out.state.skills["M1.S1"]!.reps).toBeGreaterThan(0);
    expect(out.recoveryUnit).toBe("U1");
    expect(out.state.recovery.U1).toMatchObject({ assessmentId: "U1", sourceAttemptId: "att_1", nextForm: "A-2" });
    expect(out.state.recovery.U1!.items.map((i) => i.skillId).sort()).toEqual(["M1.S1", "M1.S2"]);
    expect(out.state.inProgress).toEqual({ other: 1 });
    expect(testRecord(out.state, "att_1")).toMatchObject({ v: 2, assessmentId: "U1", form: "A", score: 2, total: 6, passed: false });
    expect(out.event).toMatchObject({ eventType: "Test", subSkill: "U1", reps: 6 });
    expect(out.conceptDeltas.length).toBeGreaterThan(0);
    expect(latestMissedSkills(out.state, "U1").sort()).toEqual(["M1.S1", "M1.S2"]);

    let st2 = start(spec, initialState(spec), NOW);
    st2 = submit(answerAll(spec, st2, spec.sections[0]!.items, true), NOW + 1000);
    const pass = applyExamResult({ module: mock, spec, result: scoreExam(spec, st2), served: st2.served, attemptId: "att_2", priorStandardAttempts: 1, now: NOW + DAY })(out.state);
    expect(pass.state.recovery.U1).toBeUndefined();
    expect(pass.recoveryUnit).toBeNull();
  });

  it("a passed Test-Out marks the unit's skills Proficient with cold checks (never Verified)", () => {
    const spec = exam("U2", "challenge", ctx());
    let st = start(spec, initialState(spec), NOW);
    st = submit(answerAll(spec, st, spec.items.map((i) => i.index), true), NOW + 1000);
    const out = applyExamResult({ module: mock, spec, result: scoreExam(spec, st), served: st.served, attemptId: "att_to", priorStandardAttempts: 0, now: NOW })(emptySyncStateV2());
    expect(out.state.skills["M2.S1"]).toMatchObject({ stage: 2, pendingColdChecks: 3 });
    expect(out.state.skills["M2.S2"]).toMatchObject({ stage: 2 });
    expect(out.state.recovery).toEqual({});
  });

  it("the diagnostic opens units it shows are known and seeds those skills as Proficient", () => {
    const spec = exam("DIAG", "diagnostic", ctx());
    let st = start(spec, initialState(spec), NOW);
    st = submit(answerAll(spec, st, spec.items.map((i) => i.index), (i) => spec.items[i]!.problem.skillId.startsWith("M1")), NOW + 1000);
    const out = applyExamResult({ module: mock, spec, result: scoreExam(spec, st), served: st.served, attemptId: "att_d", priorStandardAttempts: 0, now: NOW })(emptySyncStateV2());
    // 100% on U1's cluster counts as passing U1, so U2 opens; U2's cluster (0%) keeps U3 locked.
    expect(diagnosticUnitPct(config, out.state)).toEqual({ U1: 1, U2: 0, U3: 0 });
    expect(computeAccess(config, "student", emptyBootstrapCache(), out.state).map((a) => a.unlocked)).toEqual([true, true, false]);
    expect(out.state.skills["M1.S1"]?.stage).toBe(2);
    expect(out.state.skills["M2.S1"]).toBeUndefined();
  });
});

describe("records", () => {
  it("caps saved records, sets audits, summarizes pacing, and fills the stuck alert's missed skills", () => {
    let tests: SyncStateV2["tests"] = { "U1-A": { score: 1 } };
    for (let i = 0; i < MAX_TEST_RECORDS + 5; i++) {
      tests[`att_${i}`] = { v: 2, id: `att_${i}`, assessmentId: "U1", title: "t", mode: "standard", form: "A", seed: 1, unitId: "U1", score: 0, total: 1, pct: 0, passed: false, scaledScore: null, elapsedMs: 0, createdAt: i, served: ["S1"], items: [{ s: "M1.S1", sd: 1, a: "", ok: false, tag: "", ms: 0, fl: false, err: "" }], indices: [0], frq: {} };
    }
    tests = keepNewest(tests);
    const state = { ...emptySyncStateV2(), tests };
    expect(testRecords(state)).toHaveLength(MAX_TEST_RECORDS);
    expect(testRecords(state)[0]!.id).toBe(`att_${MAX_TEST_RECORDS + 4}`);
    expect(tests["U1-A"]).toEqual({ score: 1 });
    expect(testRecord(state, "att_0")).toBeNull();

    const audited = setAudit(state, "att_44", 0, "a");
    expect(testRecord(audited, "att_44")!.items[0]!.err).toBe("a");
    expect(setAudit(state, "missing", 0, "a")).toBe(state);

    const pace = pacingSummary([
      { s: "A", sd: 1, a: "1", ok: true, tag: "", ms: 10_000, fl: false, err: "" },
      { s: "B", sd: 1, a: "1", ok: true, tag: "", ms: 60_000, fl: false, err: "" },
      { s: "C", sd: 1, a: "1", ok: false, tag: "", ms: 20_000, fl: false, err: "" }
    ]);
    expect(pace.medianMs).toBe(20_000);
    expect(pace.slowCorrect.map((r) => r.skillId)).toEqual(["B"]);
    expect(pace.avgCorrectMs).toBe(35_000);

    const attempts = [failedAttempt("U1", 0), failedAttempt("U1", 1), failedAttempt("U1", 2)];
    const alerts = pendingTutorAlerts({ config, attempts, userId: "u1", now: NOW, alreadySent: [], state });
    expect(alerts).toHaveLength(1);
    expect(alerts[0]!.meta).toMatchObject({ reason: "gate_stuck", missedSkills: ["M1.S1"] });
  });
});
