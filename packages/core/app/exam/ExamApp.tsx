/**
 * Exam route (`/c/:course/exam/:assessmentId[?mode=challenge]`): intro → timed sections with Mark & Skip,
 * Part A/B calculator gating and a Check-Your-Work step → results. The machine state autosaves to
 * `state.inProgress`, so a reload resumes the same form. Submitting writes one attempt row (sync outbox),
 * a local review record, cold reps / Recovery / Test-Out effects, and a Test event.
 */
import { Suspense, lazy } from "preact/compat";
import { scoreText } from "../../exam/score-text.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type { AttemptMode, CourseModule, UnitAccess } from "@vdm/contracts";
import { answerFormatIssue } from "../../items/grade.ts";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import {
  advanceSection,
  currentSection,
  goTo,
  initialState,
  isLastSection,
  reachableItems,
  restoreState,
  scoreExam,
  sectionOf,
  sectionProgress,
  setAnswer,
  start,
  step,
  tick,
  timeLeftMs,
  toggleMark,
  withExtraTime,
  type ExamSpec,
  type ExamState
} from "../../exam/machine.ts";
import { BLOCK_TEXT, buildExam, calculatorUse, examAccess, resolveForm, type CalculatorUse, type ExamAccess } from "../../exam/build.ts";
import { tutorTestStatus } from "../../exam/openings.ts";
import { applyExamResult } from "../../exam/outcome.ts";
import type { TestRecord } from "../../exam/records.ts";
import { isCalculator, resolveTools } from "../../tools/resolve.ts";
import { ToolBar } from "../../tools/Tools.tsx";
import { newClientId, type CourseSync } from "../../sync/client.ts";
import { useCourseData } from "../course-data.ts";
import { ReviewScore, unitList } from "./ReviewScore.tsx";
import { onLinkClick, routePath } from "../router.ts";
import { useSessionUser } from "../services.tsx";
import { focusLost, focusOn } from "../../a11y/focus.ts";

const ExplainItCard = lazy(() => import("../study/ExplainItCard.tsx").then((m) => ({ default: m.ExplainItCard })));

export interface ExamAppProps {
  module: CourseModule;
  sync: CourseSync;
  assessmentId: string;
  /** Defaults to `?mode=` from the URL. */
  requestedMode?: AttemptMode;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
}

const KIND_LABEL: Record<ExamSpec["kind"], string> = { unit: "Unit Check", checkin: "Check-In", "mock-exam": "Practice Test", final: "Final", diagnostic: "Placement Diagnostic" };
const examLabel = (spec: ExamSpec) => (spec.mode === "challenge" ? "Test Out" : KIND_LABEL[spec.kind]);

function modeFromUrl(): AttemptMode {
  const m = typeof location !== "undefined" ? new URLSearchParams(location.search).get("mode") : null;
  return m === "challenge" || m === "diagnostic" ? m : "standard";
}

export function formatClock(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function ExamApp(props: ExamAppProps) {
  const { module, sync } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const user = useSessionUser();
  const data = useCourseData(module, sync, user);

  // Access and the form are decided once, at mount: submitting changes access (e.g. the gate is now passed).
  const decide = () => {
    const access: ExamAccess = examAccess({
      module,
      assessmentId: props.assessmentId,
      requested: props.requestedMode ?? modeFromUrl(),
      role: user?.role ?? "student",
      access: data.access,
      boot: data.boot,
      inProgress: data.state.inProgress
    });
    if (!access.ok) return { access, spec: null, openedAt: null };
    const gateUnit = config.units.find((u) => (u.gateAssessmentId ?? u.id) === access.assessment.id);
    const form = resolveForm(access, data.state, gateUnit?.id ?? null);
    const spec = buildExam({ module, assessment: access.assessment, mode: access.mode, form, state: data.state, access: data.access, now: now() });
    return { access, spec, openedAt: access.assessment.staffGated ? tutorTestStatus(access.assessment.id, data.boot).openedAt : null };
  };
  const [setup, setSetup] = useState(decide);
  // A closed page looks again whenever fresh account data arrives; an exam that has opened is never re-decided.
  useEffect(() => {
    if (!setup.spec) setSetup(decide());
  }, [data]);
  const [checking, setChecking] = useState<"idle" | "busy" | "closed" | "offline">("idle");
  const checkAgain = async () => {
    setChecking("busy");
    const res = await sync.bootstrap();
    setChecking(res.ok ? "closed" : "offline");
  };

  const back = (
    <a class="btn btn-secondary" href={routePath({ name: "study", courseId: config.id })} onClick={onLinkClick}>
      ← Back to Study Desk
    </a>
  );

  if (!setup.access.ok || !setup.spec) {
    const reason = setup.access.ok ? "no_items" : setup.access.reason;
    return (
      <div class="card stack-md exam-shell" data-testid="exam-blocked" data-reason={reason}>
        <h2 style={{ margin: 0 }}>This assessment is not open</h2>
        <p class="muted" style={{ margin: 0 }}>
          {BLOCK_TEXT[reason]}
          {!setup.access.ok && setup.access.unitsLeft ? ` Still to pass: ${unitList(setup.access.unitsLeft)}.` : ""}
        </p>
        {checking === "closed" || checking === "offline" ? (
          <p style={{ margin: 0 }} role="status">
            {checking === "closed" ? "Checked just now: it is not open yet." : "Could not check. Make sure you are online, then try again."}
          </p>
        ) : null}
        <div class="row-wrap">
          {reason === "staff_only" || reason === "staff_taken" ? (
            <button type="button" class="btn btn-primary" disabled={checking === "busy"} onClick={() => void checkAgain()}>
              {checking === "busy" ? "Checking…" : "Check again"}
            </button>
          ) : null}
          {back}
        </div>
      </div>
    );
  }
  return <ExamRunner {...props} spec={setup.spec} openedAt={setup.openedAt} access={data.access} back={back} />;
}

function ExamRunner(props: ExamAppProps & { spec: ExamSpec; openedAt: number | null; access: readonly UnitAccess[]; back: preact.ComponentChildren }) {
  const { module, sync, spec } = props;
  const user = useSessionUser();
  const config = module.config;
  const now = props.now ?? Date.now;
  const scorer = module.scorer;
  const [st, setSt] = useState<ExamState>(() => {
    const saved = restoreState(spec, sync.state().inProgress[initialState(spec).key]);
    // Work left over from an earlier opening is dropped, so a reopened test starts with a full timer.
    return saved && (saved.startedAt ?? 0) >= (props.openedAt ?? 0) ? saved : initialState(spec);
  });
  const [resumed] = useState(() => st.phase === "active");
  const [clock, setClock] = useState(now);
  const [hideTimer, setHideTimer] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [eliminated, setEliminated] = useState<Record<string, string[]>>({});
  const [record, setRecord] = useState<TestRecord | null>(null);
  const applied = useRef(false);
  /** Units open just before this attempt was recorded, so the result names only what it opened. */
  const openBefore = useRef<string[]>([]);

  // Clock + deadlines.
  useEffect(() => {
    if (st.phase !== "active") return;
    const t = setInterval(() => {
      const n = now();
      setClock(n);
      setSt((s) => tick(spec, s, n, scorer));
    }, 250);
    return () => clearInterval(t);
  }, [st.phase]);

  // Autosave the active exam (debounced; problems are never stored, only answers / marks / timing).
  useEffect(() => {
    if (st.phase !== "active") return;
    const t = setTimeout(() => {
      sync.update((s) => {
        s.inProgress = { ...s.inProgress, [st.key]: st };
      });
    }, 400);
    return () => clearTimeout(t);
  }, [st]);

  // Leaving a section or submitting closes the Check-Your-Work panel.
  useEffect(() => setConfirming(false), [st.served.length, st.phase]);

  // Submit: score once, then record everything.
  useEffect(() => {
    if (st.phase !== "submitted" || applied.current) return;
    applied.current = true;
    openBefore.current = unlockedIds(props.access);
    const result = scoreExam(spec, st, scorer);
    const attemptId = newClientId("att");
    const priorStandardAttempts = sync.boot().recentAttempts.filter((a) => a.assessmentId === spec.assessmentId && a.mode === "standard").length;
    let out: ReturnType<ReturnType<typeof applyExamResult>> | null = null;
    sync.update((s) => {
      out = applyExamResult({ module, spec, result, served: st.served, attemptId, priorStandardAttempts, timeMult: st.timeMult, now: now() })(s);
      return out.state;
    });
    const done = out as ReturnType<ReturnType<typeof applyExamResult>> | null;
    if (!done) return;
    for (const d of done.conceptDeltas) sync.recordConceptDelta(d);
    sync.enqueueEvent(done.event);
    if (result.total > 0) {
      sync.submitAttempt({
        id: attemptId,
        assessmentId: spec.assessmentId,
        form: spec.form,
        mode: spec.mode,
        score: result.score,
        total: result.total,
        passedGate: result.passed === true,
        elapsedMs: result.elapsedMs,
        timeMult: st.timeMult ?? 1,
        items: result.items
      });
    }
    void sync.syncNow();
    setRecord(done.record);
  }, [st.phase]);

  const act = (f: (s: ExamState) => ExamState) => setSt((s) => f(s));

  // The keyboard follows the student: to the question they open, the Check-Your-Work panel, and the result.
  const root = useRef<HTMLDivElement>(null);
  const drawn = useRef(false);
  useEffect(() => {
    if (!drawn.current) return;
    focusOn(root.current?.querySelector(".item") ?? root.current);
  }, [st.phase, st.cursor, record]);
  useEffect(() => {
    if (!drawn.current) drawn.current = true;
    else if (confirming) focusOn(root.current?.querySelector('[role="dialog"]'));
    else if (focusLost()) focusOn(root.current?.querySelector(".item"));
  }, [confirming]);

  if (st.phase === "intro") {
    // Read on every render, so extra time that syncs while this page is open still counts. Starting the test fixes it.
    const { timeMultiplier } = sync.boot().accommodations;
    return <Intro spec={withExtraTime(spec, timeMultiplier)} onStart={() => act((s) => start(spec, s, now(), timeMultiplier))} back={props.back} />;
  }
  if (st.phase === "submitted") {
    return record ? (
      <div ref={root} class="stack-md">
        <Results spec={spec} record={record} module={module} newUnits={unlockedIds(props.access).filter((id) => !openBefore.current.includes(id))} back={props.back} />
        {spec.mode === "standard" && spec.kind === "unit" && spec.unitId && module.writtenExplanations ? (
          <Suspense fallback={null}>
            <ExplainItCard module={module} sync={sync} unitId={spec.unitId} userId={user?.id ?? null} skippable />
          </Suspense>
        ) : null}
      </div>
    ) : (
      <div class="card muted">Scoring…</div>
    );
  }

  const sec = currentSection(spec, st)!;
  const item = spec.items[st.cursor]!;
  const p = item.problem;
  const renderer = ITEM_RENDERERS[p.itemType];
  const posInSec = sec.items.indexOf(st.cursor);
  const left = timeLeftMs(st, clock);
  const last = isLastSection(spec, st, scorer);
  const tools = resolveTools({ problem: p, config, assessment: { section: { allowedTools: sec.allowedTools }, itemTools: item.tools } });
  const mixedCalc = calculatorUse(spec, sec) === "some" ? " on this question" : "";
  const reachable = new Set(reachableItems(spec, st));
  const served = st.served.flatMap((id) => sectionOf(spec, id)?.items ?? []);
  const progress = sectionProgress(spec, st, sec.id);
  const value = st.answers[String(st.cursor)] ?? "";
  const formatIssues = confirming
    ? sec.items.flatMap((i) => {
        const issue = answerFormatIssue(spec.items[i]!.problem, st.answers[String(i)] ?? "");
        return issue ? [{ i, issue }] : [];
      })
    : [];
  const elim = new Set(eliminated[String(st.cursor)] ?? []);
  const willLock = sec.lockOnAdvance || sec.timeLimitMs !== null;
  const canHideTimer = config.features?.exam ? config.features.exam.hideTimerToggle : true;

  return (
    <div ref={root} class="card stack-md exam-shell" data-testid="exam-runner" data-section={sec.id}>
      {resumed && st.served.length === 1 && posInSec === 0 && Object.keys(st.answers).length > 0 ? (
        <div class="alert alert-info" role="status">
          Welcome back. Your answers were saved; the timer kept running while you were away.
        </div>
      ) : null}
      <div class="row-between exam-section-bar">
        <div class="stack-xs">
          <strong>
            {sec.title === spec.title ? spec.title : `${spec.title} · ${sec.title}`}
          </strong>
          <span class="muted" style={{ fontSize: "0.85rem" }}>
            Question {posInSec + 1} of {sec.items.length} · {tools.tools.some(isCalculator) ? "Calculator allowed" : "No calculator"}
            {mixedCalc}
          </span>
        </div>
        <div class="row-wrap">
          {left !== null ? (
            <span class={`pill ${left < 5 * 60_000 ? "pill-amber" : "pill-slate"}`} data-testid="exam-timer">
              {canHideTimer && hideTimer ? "Timer hidden" : formatClock(left)}
            </span>
          ) : null}
          <span class="sr-only" aria-live="polite" data-testid="timer-notice">
            {left === null || (canHideTimer && hideTimer) || left >= 5 * 60_000 ? "" : left < 60_000 ? "Less than 1 minute left" : "Less than 5 minutes left"}
          </span>
          {left !== null && canHideTimer ? (
            <button type="button" class="btn btn-ghost btn-sm" onClick={() => setHideTimer(!hideTimer)}>
              {hideTimer ? "Show" : "Hide"}
              <span class="sr-only"> timer</span>
            </button>
          ) : null}
          <ToolBar resolved={tools} />
        </div>
      </div>
      {sec.instructions && posInSec === 0 ? <p class="muted" style={{ margin: 0 }}>{sec.instructions}</p> : null}

      <nav class="assessment-nav" aria-label="Questions" data-testid="exam-nav">
        {served.map((i) => (
          <button
            key={i}
            type="button"
            class={`q-pill${i === st.cursor ? " current" : ""}${(st.answers[String(i)] ?? "").trim() ? " answered" : ""}${st.marked.includes(i) ? " flagged" : ""}`}
            disabled={!reachable.has(i)}
            aria-current={i === st.cursor ? "true" : undefined}
            aria-label={`Question ${i + 1}${st.marked.includes(i) ? ", marked for review" : ""}${(st.answers[String(i)] ?? "").trim() ? ", answered" : ""}`}
            onClick={() => act((s) => goTo(spec, s, i, now()))}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      {item.spiral ? <span class="pill pill-spiral">Spiral Review (Prior Units)</span> : null}

      {renderer.renderInteractive({
        problem: p,
        value,
        onChange: (v) => act((s) => setAnswer(s, s.cursor, v)),
        onSubmit: () => act((s) => step(spec, s, 1, now())),
        locked: false,
        reveal: false,
        result: null,
        eliminated: elim,
        onToggleEliminate: (id) => {
          const k = String(st.cursor);
          const cur = new Set(eliminated[k] ?? []);
          if (cur.has(id)) cur.delete(id);
          else cur.add(id);
          setEliminated({ ...eliminated, [k]: [...cur] });
        },
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}

      <div class="row-between">
        <div class="row-wrap">
          <button type="button" class="btn btn-ghost" disabled={posInSec <= 0} onClick={() => act((s) => step(spec, s, -1, now()))}>
            ← Previous
          </button>
          <button type="button" class="btn btn-secondary" aria-pressed={st.marked.includes(st.cursor)} onClick={() => act((s) => toggleMark(s, s.cursor))}>
            {st.marked.includes(st.cursor) ? "★ Marked for Review" : "☆ Mark for Review"}
          </button>
          <button type="button" class="btn btn-ghost" disabled={posInSec >= sec.items.length - 1} onClick={() => act((s) => step(spec, s, 1, now()))}>
            Next →
          </button>
        </div>
        <button type="button" class="btn btn-primary" onClick={() => setConfirming(true)}>
          {last ? "Review & Submit" : "Review & Continue"}
        </button>
      </div>

      {confirming ? (
        <div class="card-subtle stack-sm" role="dialog" aria-label="Check your work" data-testid="exam-confirm" onKeyDown={(e) => e.key === "Escape" && setConfirming(false)}>
          <strong>Check Your Work · {sec.title}</strong>
          <span>
            Answered {progress.answered} of {progress.total} · Unanswered {progress.unanswered} · Marked for review {progress.marked}
          </span>
          {progress.unanswered + progress.marked > 0 ? (
            <div class="row-wrap">
              {sec.items
                .filter((i) => !(st.answers[String(i)] ?? "").trim() || st.marked.includes(i))
                .map((i) => (
                  <button key={i} type="button" class="btn btn-ghost btn-sm" onClick={() => act((s) => goTo(spec, s, i, now()))}>
                    Go to {i + 1}
                  </button>
                ))}
            </div>
          ) : null}
          {formatIssues.length > 0 ? (
            <div class="alert alert-warn stack-xs" role="alert" data-testid="format-issues">
              <strong>Check how these answers are written. They will not count as they are.</strong>
              {formatIssues.map(({ i, issue }) => (
                <div class="row-wrap" key={i}>
                  <button type="button" class="btn btn-ghost btn-sm" onClick={() => act((s) => goTo(spec, s, i, now()))}>
                    Go to {i + 1}
                  </button>
                  <span>{issue}</span>
                </div>
              ))}
            </div>
          ) : null}
          {!last && willLock ? (
            <div class="alert alert-warn" role="alert">
              After you continue, you cannot return to {sec.title}.
            </div>
          ) : null}
          {last && st.served.length > 0 ? <span class="muted">Submitting ends the test. Unanswered questions count as missed.</span> : null}
          <div class="row-wrap">
            <button type="button" class="btn btn-ghost" onClick={() => setConfirming(false)}>
              Keep Working
            </button>
            <button type="button" class="btn btn-primary" onClick={() => act((s) => advanceSection(spec, s, now(), scorer))} data-testid="exam-advance">
              {last ? "Submit" : "Continue to the Next Section"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const CALCULATOR_SHORT: Record<CalculatorUse, string> = {
  all: "calculator allowed",
  some: "calculator on some questions",
  none: "no calculator"
};

/** The start screen's one-line calculator rule for a test that has the same rule throughout. */
function calculatorRule(spec: ExamSpec): string {
  const first = spec.sections[0]!;
  const use = calculatorUse(spec, first);
  if (use === "none") return "No calculator";
  if (use === "some") return "Calculator only on questions that ask for a rounded decimal";
  return `Desmos calculator${first.allowedTools.includes("reference-sheet") ? " and reference sheet" : ""} on every question`;
}

function Intro(props: { spec: ExamSpec; onStart: () => void; back: preact.ComponentChildren }) {
  const { spec } = props;
  const sectionLimits = [...new Set(spec.sections.flatMap((s) => (s.timeLimitMs ? [s.timeLimitMs] : [])))];
  const limits = sectionLimits.length > 0 || !spec.totalTimeMs ? sectionLimits : [spec.totalTimeMs];
  const total = spec.sections.reduce((n, s) => n + s.items.length, 0);
  const reviewCount = spec.items.filter((i) => i.spiral).length;
  const stretchCount = spec.items.filter((i) => i.stretch).length;
  const adaptive = new Set(spec.sections.map((s) => s.title)).size < spec.sections.length;
  const moduleMinutes = [...new Set(spec.sections.map((s) => Math.round((s.timeLimitMs ?? 0) / 60_000)))];
  return (
    <div class="card stack-md exam-shell" data-testid="exam-intro">
      <div class="row-wrap">
        <span class="pill pill-indigo">{examLabel(spec)}</span>
        <span class="pill pill-slate">Form {spec.form}</span>
      </div>
      <h2 style={{ margin: 0 }}>{spec.title}</h2>
      {spec.mode === "challenge" ? (
        <div class="alert alert-warn">
          One attempt. Score {Math.round((spec.passPct ?? 0.9) * 100)}% or higher and the unit opens right away; its skills start as Proficient and get quick
          follow-up checks in your next warm-ups.
        </div>
      ) : spec.passPct !== null ? (
        <p class="muted" style={{ margin: 0 }}>
          Score {Math.round(spec.passPct * 100)}% to pass. If you do not pass yet, a short Recovery Checklist unlocks a retake on a fresh form.
          {stretchCount > 0 ? ` ${stretchCount} of the questions are stretch questions. They are scored separately and are good practice for the hardest test questions.` : ""}
          {reviewCount > 0 ? ` ${reviewCount} of the questions review earlier units. They are scored separately and shape what you review next.` : ""}
        </p>
      ) : null}
      <ul class="stack-xs" style={{ margin: 0 }}>
        <li>{adaptive ? "Two modules; the second adapts to how the first went." : `${total} questions`}</li>
        {spec.sections.length > 1 && !adaptive
          ? spec.sections.map((s) => (
              <li key={s.id}>
                {s.title}: {s.items.length} questions, {CALCULATOR_SHORT[calculatorUse(spec, s)]}
                {s.timeLimitMs ? `, ${Math.round(s.timeLimitMs / 60_000)} min` : ""}
                {s.lockOnAdvance ? " (locks when you continue)" : ""}
              </li>
            ))
          : null}
        {spec.sections.some((s) => s.timeLimitMs) && adaptive ? <li>{moduleMinutes.length === 1 ? `${moduleMinutes[0]} minutes per module` : `${moduleMinutes[0]} minutes for the first module, ${moduleMinutes[1]} for the second`}</li> : null}
        {spec.sections.length === 1 || adaptive ? <li data-testid="exam-calculator-rule">{calculatorRule(spec)}</li> : null}
        {spec.totalTimeMs ? <li>Time limit: {Math.round(spec.totalTimeMs / 60_000)} minutes</li> : null}
        {spec.extraTime && limits.length > 0 ? (
          <li data-testid="exam-extra-time">
            Your {spec.extraTime}× extra time is included.
            {limits.some((ms) => ms % 60_000) ? ` The timer${limits.length === 1 ? " starts at" : "s start at"} ${limits.map(formatClock).join(" and ")}.` : ""}
          </li>
        ) : null}
        <li>Skip around and mark questions for review; you get a Check-Your-Work screen before each section ends.</li>
      </ul>
      <div class="row-wrap">
        <button type="button" class="btn btn-primary" onClick={props.onStart}>
          Start
        </button>
        {props.back}
      </div>
    </div>
  );
}

const unlockedIds = (access: readonly UnitAccess[]): string[] => access.filter((a) => a.unlocked).map((a) => a.unitId);

/** What a placement opened, by name. It never claims more than the unit map shows. */
function PlacementResult(props: { config: CourseModule["config"]; newUnits: readonly string[] }) {
  const { config } = props;
  const opened = config.units.filter((u) => props.newUnits.includes(u.id));
  return (
    <div class="alert alert-info stack-xs" data-testid="placement-result">
      {opened.length > 0 ? (
        <>
          <strong>Your placement opened {opened.length === 1 ? "a new unit" : `${opened.length} new units`}:</strong>
          <ul style={{ margin: 0 }}>
            {opened.map((u) => (
              <li key={u.id}>
                Unit {u.number}: {u.title}
              </li>
            ))}
          </ul>
          <span>Open does not mean passed. You still take each unit's check.</span>
        </>
      ) : (
        <>
          <strong>Placement saved. It did not open any new units.</strong>
          <span>
            Start with the units that are already open.
            {config.unitGating.challengeMaxAttempts > 0 ? " If you already know a locked unit, you can take its Test-Out to open it." : ""}
          </span>
        </>
      )}
    </div>
  );
}

function Results(props: { spec: ExamSpec; record: TestRecord; module: CourseModule; newUnits: readonly string[]; back: preact.ComponentChildren }) {
  const { spec, record } = props;
  const config = props.module.config;
  const pct = Math.round(record.pct * 100);
  const ungraded = Object.keys(record.frq).length;
  const avgSec = record.items.length ? Math.round(record.items.reduce((s, i) => s + i.ms, 0) / record.items.length / 1000) : 0;
  const unitTitle = config.units.find((u) => u.id === spec.unitId)?.title ?? "";
  const nextUnit = config.units.find((u) => u.number === (config.units.find((x) => x.id === spec.unitId)?.number ?? -9) + 1);
  return (
    <div class="card stack-md exam-shell" data-testid="exam-results" data-passed={String(record.passed)}>
      <ToolBar resolved={{ tools: [], showTips: false, isAssessment: true }} />
      <h2 style={{ margin: 0 }}>{spec.title}: Results</h2>
      <p style={{ margin: 0 }} data-testid="exam-score">
        Score: {scoreText(record.score)} / {record.total} ({pct}%)
      </p>
      <ReviewScore record={record} />
      {record.scaledScore !== null ? (
        <div class="alert alert-info">
          <strong>Estimated scaled score: {record.scaledScore}</strong>
        </div>
      ) : null}
      {spec.mode === "challenge" ? (
        record.passed ? (
          <div class="alert alert-success">Test-Out passed. {unitTitle} is open, and its skills start as Proficient with quick follow-up checks in your next warm-ups.</div>
        ) : (
          <div class="alert alert-warn">Not this time. The Test-Out is used; keep going through the unit in order and it will open when you pass the unit before it.</div>
        )
      ) : spec.passPct !== null ? (
        record.passed ? (
          <div class="alert alert-success">Passed. {nextUnit ? `${nextUnit.id}: ${nextUnit.title} is open.` : "Nice work."}</div>
        ) : (
          <div class="alert alert-warn">
            Not passed yet. Your Recovery Checklist is ready on Today's Session: a few clean reps on each missed skill unlock a retake on a fresh form.
          </div>
        )
      ) : spec.mode === "diagnostic" ? (
        <PlacementResult config={config} newUnits={props.newUnits} />
      ) : null}
      {ungraded > 0 ? <p class="muted" style={{ margin: 0 }}>{ungraded} written response{ungraded === 1 ? "" : "s"} will be scored with the rubric and are not in this score.</p> : null}
      <p class="muted" style={{ margin: 0 }}>Average pace: {avgSec}s per question.</p>
      <div class="row-wrap">
        <a class="btn btn-primary" href={routePath({ name: "review", courseId: config.id, attemptId: record.id })} onClick={onLinkClick} data-testid="exam-review-link">
          Review This Attempt
        </a>
        {props.back}
      </div>
    </div>
  );
}

