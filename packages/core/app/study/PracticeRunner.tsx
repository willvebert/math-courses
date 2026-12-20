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
import { isRecoveryComplete, type QueueItem, type RepContext } from "@vdm/math-kernel";
import { gradeItem } from "../../items/grade.ts";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import { HelpButtons, HintList, SolutionPanel } from "../../lessons/HelpControls.tsx";
import { useHintGate } from "../../lessons/hints.ts";
import { WordScaffoldView } from "../../lessons/widgets.tsx";
import { applyRep, localDayKey, topMisconception, unlockedCandidates } from "../../learn/progress.ts";
import { generateDistinct, practicePick } from "../../learn/queue.ts";
import type { CourseSync } from "../../sync/client.ts";
import { resolveTools } from "../../tools/resolve.ts";
import { ToolBar } from "../../tools/Tools.tsx";
import type { CourseData } from "../course-data.ts";
import { ItemActions } from "./ItemActions.tsx";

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

const isCold = (c: RepContext) => c === "warmup" || c === "mixed_review" || c === "spiral";

export function PracticeRunner(props: PracticeRunnerProps) {
  const { module, sync, mode } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const nonce = useMemo(now, []);
  const recent = useRef<string[]>([]);
  const counters = useRef({ sinceEvent: 0, startedAt: now(), misses: 0 });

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
  const [eliminated, setEliminated] = useState<Set<string>>(new Set());
  const [showRefresher, setShowRefresher] = useState(false);
  const gate = useHintGate(slot?.problem.id + ":" + n);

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
    setEliminated(new Set());
    setShowRefresher(false);
    setLoadError(false);
    try {
      const next = preset ?? makeSlot(i);
      if (!next) {
        setSlot(null);
        setFinished(true);
        finishSession();
        return;
      }
      setSlot(next);
    } catch {
      setSlot(null);
      setLoadError(true);
    }
    setN(i);
  }

  useEffect(() => load(0), []);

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
      <div class="card stack-md" data-testid="practice-done">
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
  const assistedNow = hintsShown >= 2 || solution;
  const tools = resolveTools({ problem: p, config });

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
        misconceptionTag: r.misconceptionTag ?? null
      });
      return outcome.state;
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
    <div class="card stack-md" data-testid="practice-runner" data-mode={mode.kind}>
      <div class="row-between">
        <div class="row-wrap">
          {blind ? (
            <span class="pill pill-spiral" data-testid="blind-badge">
              Mixed Review
            </span>
          ) : (
            <span class="pill pill-teal" data-testid="skill-badge">
              {p.skillId} · {info?.title ?? ""}
            </span>
          )}
          {slot.isSpiral && !blind && slot.context === "spiral" ? <span class="pill pill-indigo">Spiral Review</span> : null}
          {position ? <span class="pill pill-slate">{position}</span> : null}
          {recoveryCl ? (
            <span class="pill pill-amber">
              Recovery {recoveryCl.items.reduce((s, it) => s + it.completedReps, 0)} / {recoveryCl.items.reduce((s, it) => s + it.requiredReps, 0)}
            </span>
          ) : null}
        </div>
        <ToolBar resolved={tools} />
      </div>

      {p.wordScaffold ? (
        <details class="word-breakdown">
          <summary>Break Down This Word Problem</summary>
          <WordScaffoldView scaffold={p.wordScaffold} />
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
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}

      {counted && !correct && result && !lockedCold && !solution ? (
        <p class="muted" style={{ margin: 0 }}>
          Try again for practice — the first answer is the one that counts.
        </p>
      ) : null}
      {counted && slot.isSpiral ? (
        <p class="muted" style={{ margin: 0 }} data-testid="spiral-source">
          Source skill: {p.skillId} · {info?.title ?? ""}
        </p>
      ) : null}

      <HintList hints={p.hints} shown={hintsShown} />
      {solution ? <SolutionPanel problem={p} /> : null}
      {showRefresher ? (
        <div class="alert alert-info stack-xs" role="status">
          <span>Three misses in a row. A quick look back at the lesson usually helps.</span>
          {props.onOpenLesson ? (
            <div>
              <button type="button" class="btn btn-secondary btn-sm" onClick={() => props.onOpenLesson?.(p.skillId)}>
                Review the {p.skillId} lesson
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div class="row-wrap">
        {locked ? (
          <button type="button" class="btn btn-primary" onClick={() => (solution && !counted ? load(n, { ...slot, problem: module.engine.generateTwin(p) }) : load(n + 1))}>
            {solution && !counted ? "Try a fresh twin →" : "Next Problem →"}
          </button>
        ) : (
          <>
            <button type="button" class="btn btn-primary" disabled={!renderer.autoGraded} onClick={() => submit(false)}>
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
        studentInput={value}
        expectedAnswer={counted || solution ? p.answer.canonical : ""}
      />
    </div>
  );
}
