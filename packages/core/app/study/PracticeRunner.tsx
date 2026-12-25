/**
 * Practice runner for Study: focused skill practice with blind interleaved spiral checks, the Daily Warm-Up,
 * Mixed Review, and Recovery Checklist reps.
 *
 * Counting rules: an item's first graded answer is the rep that counts (`invalid` / `needs_format` are nudges and
 * never count). Hint 2, the Full Solution, or "Check (Guessing)" make the rep assisted. Skill and recovery practice
 * allow an uncounted retry after a miss; cold modes (warm-up, mixed review, spiral checks) lock after one answer.
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CourseModule, GradeResult, ProblemObject } from "@vdm/contracts";
import { isRecoveryComplete, proofInWords, type QueueItem, type RepContext } from "@vdm/math-kernel";
import { gradeItem } from "../../items/grade.ts";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import { HelpButtons, HintList, SolutionPanel } from "../../lessons/HelpControls.tsx";
import { useHintGate } from "../../lessons/hints.ts";
import { WordScaffoldView } from "../../lessons/widgets.tsx";
import { applyRep, localDayKey, topMisconception, unlockedCandidates } from "../../learn/progress.ts";
import { generateDistinct, practicePick } from "../../learn/queue.ts";
import { linkKey, linkName, type EarlierLink } from "../../learn/earlier.ts";
import type { CourseSync } from "../../sync/client.ts";
import { resolveTools } from "../../tools/resolve.ts";
import { ToolBar } from "../../tools/Tools.tsx";
import type { CourseData } from "../course-data.ts";
import { ItemActions } from "./ItemActions.tsx";
import { NextStepButton, SkillProgressLine, type NextHandlers } from "./SkillProgress.tsx";
import { RichText } from "../../render/RichMath.tsx";
import { useKeepPlace } from "../../a11y/focus.ts";
import { Shortcuts } from "../../a11y/Shortcuts.tsx";
import { useServices } from "../services.tsx";

export type PracticeMode =
  | { kind: "skill"; skillId: string }
  | { kind: "warmup"; queue: readonly QueueItem[] }
  | { kind: "review"; queue: readonly QueueItem[] }
  | { kind: "recovery"; unitId: string };

export interface PracticeRunnerProps {
  module: CourseModule;
  sync: CourseSync;
  data: CourseData;
  mode: PracticeMode;
  onExit?: () => void;
  onOpenLesson?: (skillId: string) => void;
  /** Earlier skills to offer after three misses in a row, most useful first; `onLookBack` opens one. */
  earlier?: (skillId: string) => readonly EarlierLink[];
  onLookBack?: (fromSkillId: string, link: EarlierLink) => void;
  /** Where the "what's next" button leads once a practiced skill is done for today. */
  next?: NextHandlers;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
}

interface Slot {
  problem: ProblemObject;
  isSpiral: boolean;
  context: RepContext;
}

const EVENT_EVERY = 5;
const REFRESH_AFTER_MISSES = 3;
const LADDER_LABELS = ["Untimed", "Soft timer", "Hard sprint", "Mock"] as const;
const DEFAULT_LADDER_BUDGET_S = 65;

function medianOf(xs: readonly number[]): number {
  if (xs.length === 0) return Infinity;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function advanceLadderStage(stage: number, recentCorrect: readonly boolean[], recentSeconds: readonly number[], hold: boolean): number {
  if (hold || stage >= 3) return stage;
  const last10 = recentCorrect.slice(-10);
  const acc = last10.length ? last10.filter(Boolean).length / last10.length : 0;
  if (stage === 0) return last10.length >= 10 && acc >= 0.8 ? 1 : 0;
  const limit = stage === 1 ? 1.3 : 1.0;
  return last10.length >= 5 && acc >= 0.75 && medianOf(recentSeconds.slice(-10)) <= limit * DEFAULT_LADDER_BUDGET_S ? stage + 1 : stage;
}

const isCold = (c: RepContext) => c === "warmup" || c === "mixed_review" || c === "spiral";

export function PracticeRunner(props: PracticeRunnerProps) {
  const { module, sync, mode } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const nonce = useMemo(now, []);
  const recent = useRef<string[]>([]);
  const counters = useRef({ sinceEvent: 0, startedAt: now(), itemStartedAt: now(), misses: 0 });
  const [elapsedSec, setElapsedSec] = useState(0);

  const [n, setN] = useState(0);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [finished, setFinished] = useState(false);
  const [tally, setTally] = useState({ reps: 0, correct: 0 });
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [counted, setCounted] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState(false);
  /** Opened a word-problem step that shows the equation, before the first answer. */
  const [equationSeen, setEquationSeen] = useState(false);
  /** Proofs show their line count until the student has built one in that skill. Fixed when the question loads. */
  const [lineCount, setLineCount] = useState(false);
  const [eliminated, setEliminated] = useState<Set<string>>(new Set());
  const [showRefresher, setShowRefresher] = useState(false);
  /** Set on the answer that makes the practiced skill Proficient Today, until the student moves on. */
  const [justDone, setJustDone] = useState(false);
  const gate = useHintGate(slot?.problem.id + ":" + n);
  const root = useRef<HTMLDivElement>(null);
  const { store } = useServices();
  useKeepPlace(root, [n, slot, finished], [".item"]);
  useKeepPlace(root, [result, solution, justDone], ['[data-key="next"]', ".btn-primary"]);
  useKeepPlace(root, [hintsShown], ['[data-hint="new"]', '[data-key="check"]']);

  const queue = mode.kind === "warmup" || mode.kind === "review" ? mode.queue : null;
  const queueContext: RepContext = mode.kind === "warmup" ? "warmup" : "mixed_review";

  function makeSlot(i: number): Slot | null {
    const state = sync.state();
    if (mode.kind === "warmup" || mode.kind === "review") {
      const q = mode.queue[i];
      if (!q) return null;
      return { problem: module.engine.generate(q.skillId, q.seed, { surface: "study" }), isSpiral: true, context: queueContext };
    }
    if (mode.kind === "recovery") {
      const cl = state.recovery[mode.unitId];
      if (!cl || isRecoveryComplete(cl)) return null;
      const open = cl.items.filter((it) => it.completedReps < it.requiredReps);
      const skillId = open[i % open.length]!.skillId;
      const g = generateDistinct(module.engine, skillId, `${config.id}:recovery:${mode.unitId}:${nonce}:${i}`, { surface: "study" }, recent.current);
      recent.current = g.recent;
      return { problem: g.problem, isSpiral: false, context: "recovery" };
    }
    const info = props.data.skills.get(mode.skillId);
    const pick = practicePick({
      skillId: mode.skillId,
      unitId: info?.unitId ?? "",
      repsDone: i,
      state,
      candidates: unlockedCandidates(config, props.data.access),
      spiral: config.spiral,
      now: now()
    });
    const base = pick.isSpiral ? `${config.id}:interleave:${nonce}:${i}` : `${config.id}:prac:${mode.skillId}:${nonce}:${i}`;
    const g = generateDistinct(module.engine, pick.skillId, base, { surface: "study" }, recent.current);
    recent.current = g.recent;
    return { problem: g.problem, isSpiral: pick.isSpiral, context: pick.isSpiral ? "spiral" : "practice" };
  }

  function load(i: number, preset?: Slot) {
    setValue("");
    setResult(null);
    setCounted(false);
    setHintsShown(0);
    setSolution(false);
    setEquationSeen(false);
    setEliminated(new Set());
    setShowRefresher(false);
    setJustDone(false);
    setLoadError(false);
    counters.current.itemStartedAt = now();
    setElapsedSec(0);
    try {
      const next = preset ?? makeSlot(i);
      if (!next) {
        setSlot(null);
        setFinished(true);
        finishSession();
        return;
      }
      setLineCount(!!next.problem.proof && !sync.state().skills[next.problem.skillId]?.proofBuilt);
      setSlot(next);
    } catch {
      setSlot(null);
      setLoadError(true);
    }
    setN(i);
  }

  useEffect(() => load(0), []);

  const timerOff = !!config.features?.timerOffOption && props.data.state.preferences.timerOff;
  const ladderOn = !!config.features?.timingLadder;

  useEffect(() => {
    if (!ladderOn || timerOff || finished || !slot || counted) return;
    const t = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((now() - counters.current.itemStartedAt) / 1000)));
    }, 500);
    return () => clearInterval(t);
  }, [ladderOn, timerOff, finished, slot?.problem.id, n, counted]);

  function finishSession() {
    if (!queue || tally.reps === 0) return;
    sync.enqueueEvent({
      eventType: "Practice",
      device: "Desktop",
      subSkill: mode.kind === "warmup" ? "WARMUP" : "MIXED-REVIEW",
      reps: tally.reps,
      accuracy: tally.reps ? tally.correct / tally.reps : null,
      elapsedMs: Math.max(0, now() - counters.current.startedAt),
      meta: { mode: mode.kind, day: localDayKey(now()) }
    });
  }

  if (finished) {
    return (
      <div ref={root} class="card stack-md" data-testid="practice-done">
        <h2>{mode.kind === "warmup" ? "Daily Warm-Up Complete!" : mode.kind === "recovery" ? "Recovery Checklist Complete!" : "Mixed Review Complete!"}</h2>
        <p class="muted">
          {mode.kind === "recovery"
            ? "Your retake on a fresh parallel form is unlocked."
            : `${tally.correct} of ${tally.reps} correct on the first try.`}
        </p>
        {props.onExit ? (
          <div>
            <button type="button" class="btn btn-primary" onClick={props.onExit}>
              Back to Today's Session
            </button>
          </div>
        ) : null}
      </div>
    );
  }
  if (loadError || !slot) {
    return (
      <div class="card stack-sm">
        <div class="alert alert-warn" role="alert">
          {loadError ? "This problem could not load." : "Loading…"}
        </div>
        {loadError ? (
          <div>
            <button type="button" class="btn btn-secondary btn-sm" onClick={() => load(n + 1)}>
              Skip to the next problem
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  const p = slot.problem;
  const renderer = ITEM_RENDERERS[p.itemType];
  const info = props.data.skills.get(p.skillId);
  const correct = result?.status === "correct";
  const lockedCold = counted && isCold(slot.context);
  const locked = correct || solution || lockedCold;
  const blind = slot.isSpiral && config.spiral.blindBadge && !counted && !solution;
  const assistedNow = hintsShown >= 2 || solution || equationSeen;
  const tools = resolveTools({ problem: p, config });
  const lookBack = showRefresher && props.onLookBack ? (props.earlier?.(p.skillId) ?? []) : [];

  function submit(guessing: boolean) {
    if (locked) return;
    const r = gradeItem(p, value);
    setResult(r);
    if (r.status === "invalid" || r.status === "needs_format") return;
    gate.markAttempt();
    if (counted) return; // uncounted retry after a miss
    setCounted(true);
    const assisted = guessing || assistedNow;
    let outcome: ReturnType<typeof applyRep> | null = null;
    sync.update((s) => {
      outcome = applyRep(s, config, {
        skillId: p.skillId,
        status: r.status,
        assisted,
        context: slot!.context,
        now: now(),
        misconceptionTag: r.misconceptionTag ?? null,
        proof: !!p.proof
      });
      const nextState = outcome.state;
      if (config.features?.timingLadder) {
        const secs = Math.max(1, Math.min(600, Math.round((now() - counters.current.itemStartedAt) / 1000)));
        const prev = nextState.timingLadder[p.skillId] ?? { stage: 0, recentSeconds: [], updatedAt: 0 };
        const recentSeconds = [...prev.recentSeconds, secs].slice(-10);
        const recentCorrect = nextState.skills[p.skillId]?.recent ?? [];
        const stage = advanceLadderStage(prev.stage, recentCorrect, recentSeconds, nextState.preferences.ladderHold);
        nextState.timingLadder = { ...nextState.timingLadder, [p.skillId]: { stage, recentSeconds, updatedAt: now() } };
      }
      return nextState;
    });
    const applied = outcome as ReturnType<typeof applyRep> | null;
    if (applied?.conceptDelta) sync.recordConceptDelta(applied.conceptDelta);
    const ok = r.status === "correct";
    setTally((t) => ({ reps: t.reps + 1, correct: t.correct + (ok ? 1 : 0) }));
    counters.current.misses = ok ? 0 : counters.current.misses + 1;
    if (!ok && counters.current.misses >= REFRESH_AFTER_MISSES && !slot!.isSpiral) {
      setShowRefresher(true);
      counters.current.misses = 0;
    }
    if (mode.kind === "skill" && p.skillId === mode.skillId && applied?.outcome.becameProficient) setJustDone(true);
    counters.current.sinceEvent += 1;
    const milestone = !!applied && (applied.outcome.becameProficient || applied.outcome.becameVerified);
    if (!queue && (counters.current.sinceEvent >= EVENT_EVERY || milestone)) {
      const sk = sync.state().skills[p.skillId];
      sync.enqueueEvent({
        eventType: "Practice",
        device: "Desktop",
        subSkill: p.skillId,
        reps: counters.current.sinceEvent,
        accuracy: sk && sk.reps > 0 ? sk.correct / sk.reps : null,
        topMisconception: topMisconception(sk),
        elapsedMs: Math.max(0, now() - counters.current.startedAt),
        meta: { mode: mode.kind, stage: sk?.stage ?? 0, milestone: applied?.outcome.becameVerified ? "verified" : applied?.outcome.becameProficient ? "proficient" : "" }
      });
      counters.current.sinceEvent = 0;
      counters.current.startedAt = now();
    }
  }

  const position = queue ? `Q ${Math.min(n + 1, queue.length)} / ${queue.length}` : null;
  const recoveryCl = mode.kind === "recovery" ? sync.state().recovery[mode.unitId] : null;

  return (
    <div ref={root} class="card stack-md" data-testid="practice-runner" data-mode={mode.kind}>
      <h2 class="sr-only">Practice</h2>
      <div class="row-between">
        <div class="row-wrap">
          {blind ? (
            <span class="pill pill-spiral" data-testid="blind-badge">
              Mixed Review
            </span>
          ) : (
            <span class="pill pill-teal" data-testid="skill-badge">
              {p.skillId} · <RichText text={info?.title} />
            </span>
          )}
          {slot.isSpiral && !blind && slot.context === "spiral" ? <span class="pill pill-indigo">Spiral Review</span> : null}
          {position ? <span class="pill pill-slate">{position}</span> : null}
          {recoveryCl ? (
            <span class="pill pill-amber">
              Recovery {recoveryCl.items.reduce((s, it) => s + it.completedReps, 0)} / {recoveryCl.items.reduce((s, it) => s + it.requiredReps, 0)}
            </span>
          ) : null}
          {ladderOn ? (
            <span class="pill pill-slate" data-testid="ladder-badge">
              {`Stage ${props.data.state.timingLadder[p.skillId]?.stage ?? 0}: ${LADDER_LABELS[props.data.state.timingLadder[p.skillId]?.stage ?? 0] ?? "Untimed"}`}
              {!timerOff && (props.data.state.timingLadder[p.skillId]?.stage ?? 0) >= 1 ? ` · ${elapsedSec}s` : ""}
            </span>
          ) : null}
          {config.features?.timerOffOption ? (
            <button
              type="button"
              class={`btn btn-sm ${timerOff ? "btn-primary" : "btn-ghost"}`}
              aria-pressed={timerOff}
              data-testid="practice-timer-off"
              onClick={() =>
                sync.update((s) => {
                  s.preferences = { ...s.preferences, timerOff: !s.preferences.timerOff };
                })
              }
            >
              {timerOff ? "Timer Off" : "Turn Timer Off"}
            </button>
          ) : null}
        </div>
        <ToolBar resolved={tools} />
      </div>

      {mode.kind === "skill" && !justDone ? (
        <div class="card-subtle row-between">
          <SkillProgressLine data={props.data} skillId={mode.skillId} now={now()} showRule wordProblem={!!p.wordScaffold} />
          {props.next && (props.data.state.skills[mode.skillId]?.stage ?? 0) >= 2 ? (
            <NextStepButton config={config} data={props.data} skillId={mode.skillId} handlers={props.next} />
          ) : null}
        </div>
      ) : null}

      {p.wordScaffold ? (
        <details key={p.id} class="word-breakdown">
          <summary>Break Down This Word Problem</summary>
          <WordScaffoldView scaffold={p.wordScaffold} warn={!counted && !solution} onEquationStep={() => !counted && setEquationSeen(true)} />
        </details>
      ) : null}

      {renderer.renderInteractive({
        problem: p,
        value,
        onChange: (v) => {
          setValue(v);
          if (result && !correct) setResult(null);
        },
        onSubmit: () => submit(false),
        locked,
        reveal: correct || solution || lockedCold,
        result,
        eliminated,
        onToggleEliminate: (id) => {
          const next = new Set(eliminated);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          setEliminated(next);
        },
        showLineCount: lineCount,
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}

      {counted && !correct && result && !lockedCold && !solution ? (
        <p class="muted" style={{ margin: 0 }}>
          Try again for practice — the first answer is the one that counts.
        </p>
      ) : null}
      {counted && slot.isSpiral ? (
        <p class="muted" style={{ margin: 0 }} data-testid="spiral-source">
          Source skill: {p.skillId} · <RichText text={info?.title} />
        </p>
      ) : null}

      <HintList hints={p.hints} shown={hintsShown} />
      {solution ? <SolutionPanel problem={p} /> : null}
      {showRefresher ? (
        <div class="alert alert-info stack-xs" role="status" data-testid="look-back-offer">
          <span>
            {lookBack.length > 0
              ? "Three misses in a row. This skill builds on an earlier one. A quick look back may help, and then you can pick up here again."
              : "Three misses in a row. A quick look back at the lesson usually helps."}
          </span>
          {lookBack.map((l, i) => (
            <div key={linkKey(l)}>
              <button type="button" class={`btn btn-sm ${i === 0 ? "btn-primary" : "btn-secondary"}`} style={{ whiteSpace: "normal", textAlign: "left" }} onClick={() => props.onLookBack?.(p.skillId, l)}>
                <span>
                  {i === 0 ? "Look back at " : "Or "}
                  {linkName(l)}: <RichText text={l.title} />
                </span>
              </button>
            </div>
          ))}
          {props.onOpenLesson ? (
            <div>
              <button type="button" class={`btn btn-sm ${lookBack.length > 0 ? "btn-ghost" : "btn-secondary"}`} onClick={() => props.onOpenLesson?.(p.skillId)}>
                Review the {p.skillId} lesson
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {mode.kind === "skill" && justDone ? (
        <div class="alert alert-info stack-sm" role="status" data-testid="skill-done">
          <strong>{mode.skillId} is done for today!</strong>
          <SkillProgressLine data={props.data} skillId={mode.skillId} now={now()} />
          <div class="row-wrap">
            {props.next ? <NextStepButton config={config} data={props.data} skillId={mode.skillId} handlers={props.next} primary /> : null}
            <button type="button" class="btn btn-ghost" onClick={() => load(n + 1)}>
              Keep Practicing
            </button>
          </div>
        </div>
      ) : null}

      <div class="row-wrap">
        {justDone ? null : locked ? (
          <button type="button" class="btn btn-primary" data-key="next" onClick={() => (solution && !counted ? load(n, { ...slot, problem: module.engine.generateTwin(p) }) : load(n + 1))}>
            {solution && !counted ? "Try a fresh twin →" : "Next Problem →"}
          </button>
        ) : (
          <>
            <button type="button" class="btn btn-primary" data-key="check" disabled={!renderer.autoGraded} onClick={() => submit(false)}>
              Check Answer
            </button>
            {!counted ? (
              <button type="button" class="btn btn-ghost" disabled={!renderer.autoGraded} onClick={() => submit(true)} title="Counts as an assisted rep">
                Check (Guessing)
              </button>
            ) : null}
            <HelpButtons hints={p.hints} shown={hintsShown} onShow={setHintsShown} onSolution={() => setSolution(true)} gate={gate} canSolve={p.steps.length > 0 || !!p.answer.canonical} />
            {counted ? (
              <button type="button" class="btn btn-ghost" onClick={() => load(n + 1)}>
                Skip →
              </button>
            ) : null}
          </>
        )}
      </div>

      <ItemActions
        sync={sync}
        problem={p}
        surface="study"
        device="Desktop"
        studentInput={p.proof ? proofInWords(p.proof, value) : value}
        expectedAnswer={!(counted || solution) ? "" : p.proof ? proofInWords(p.proof, p.answer.canonical) : p.answer.canonical}
      />
      <Shortcuts root={root} store={store} hints />
    </div>
  );
}
