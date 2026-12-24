/**
 * Drill (§4H): strictly no calculator on every device — the surface is chosen by mode, not screen size, so no
 * tool bar or `#calc` drawer is ever mounted here and items are generated with `surface: "drill"`.
 * Practice mode mixes FSRS-due skills from other unlocked units with the current unit (70/30); 60s sprints use one
 * scope (Current Unit | Cumulative Spiral). With the timer off, a sprint becomes an Untimed Set: it waits for the
 * student after every answer and runs until they end it. Misses offer the worked steps (after the sprint, on its
 * summary); opening them never changes the graded rep. Every drill rep is a cold retrieval for Two-Stage Mastery.
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CourseModule, GradeResult, ProblemObject, WordScaffold } from "@vdm/contracts";
import { gradeItem } from "../../items/grade.ts";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import { SolutionPanel } from "../../lessons/HelpControls.tsx";
import { RichText } from "../../render/RichMath.tsx";
import { addSprint, applyRep, unlockedCandidates } from "../../learn/progress.ts";
import { drillPick, generateDistinct, type DrillScope } from "../../learn/queue.ts";
import type { CourseSync } from "../../sync/client.ts";
import { currentUnitId, useCourseData } from "../course-data.ts";
import { onLinkClick, routePath } from "../router.ts";
import { useServices, useSessionUser } from "../services.tsx";
import { ItemActions } from "../study/ItemActions.tsx";
import { useKeepPlace } from "../../a11y/focus.ts";
import { Shortcuts } from "../../a11y/Shortcuts.tsx";

export const SPRINT_SECONDS = 60;
const DRILL_EVENT_EVERY = 10;
const ADVANCE_MS = 650;
const SPRINT_ADVANCE_MS = 280;

export interface DrillAppProps {
  module: CourseModule;
  sync: CourseSync;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
}

interface Item {
  problem: ProblemObject;
  isSpiral: boolean;
}

interface Miss {
  problem: ProblemObject;
  answer: string;
}

type Mode = "practice" | "sprint" | "summary";

export function DrillApp(props: DrillAppProps) {
  const { module, sync } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const user = useSessionUser();
  const data = useCourseData(module, sync, user);
  const candidates = useMemo(() => unlockedCandidates(config, data.access), [config, data.access]);
  // A course can leave Unit 0 out of drills. Then the menu names the unit the questions really come from.
  const drilled = new Set(candidates.map((c) => c.unitId));
  const current = currentUnitId(module, data);
  const unitId = drilled.has(current) ? current : (candidates[0]?.unitId ?? current);
  const nonce = useMemo(now, []);
  const recent = useRef<string[]>([]);
  const blockRef = useRef({ reps: 0, correct: 0, startedAt: now() });
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mode, setMode] = useState<Mode>("practice");
  const [scope, setScope] = useState<DrillScope>("unit");
  const [hideTimer, setHideTimer] = useState(false);
  const timerOff = !!config.features?.timerOffOption && data.state.preferences.timerOff;
  const [n, setN] = useState(0);
  const [item, setItem] = useState<Item | null>(null);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [counted, setCounted] = useState(false);
  const [sprint, setSprint] = useState({ endsAt: 0, left: SPRINT_SECONDS, score: 0, reps: 0, startedAt: 0 });
  /** Fixed when the set starts, so a preference change (or sync) cannot turn a running set into a sprint. */
  const [untimed, setUntimed] = useState(false);
  const [misses, setMisses] = useState<readonly Miss[]>([]);
  // Live copies for the timer callback (state captured by the interval closure would be stale).
  const sprintRef = useRef(sprint);
  sprintRef.current = sprint;
  const scopeRef = useRef(scope);
  scopeRef.current = scope;

  function clearAdvance() {
    if (advanceTimer.current !== null) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
  }

  function next(i: number, sprinting = mode === "sprint", sprintScope = scope) {
    clearAdvance();
    setValue("");
    setResult(null);
    setCounted(false);
    const pick = drillPick({
      n: i,
      scope: sprintScope,
      sprint: sprinting,
      currentUnit: unitId,
      state: sync.state(),
      candidates,
      spiral: config.spiral,
      now: now()
    });
    if (!pick) {
      setItem(null);
      return;
    }
    try {
      const g = generateDistinct(module.engine, pick.skillId, `${config.id}:drill:${nonce}:${i}`, { surface: "drill" }, recent.current);
      recent.current = g.recent;
      setItem({ problem: g.problem, isSpiral: pick.isSpiral });
    } catch {
      setItem(null);
    }
    setN(i);
  }

  useEffect(() => {
    next(0);
    return clearAdvance;
  }, [unitId]);

  // Sprint clock: derived from the wall clock so a throttled background tab cannot stretch the minute.
  useEffect(() => {
    if (mode !== "sprint" || untimed) return;
    const t = setInterval(() => {
      const left = Math.max(0, Math.ceil((sprint.endsAt - now()) / 1000));
      if (left <= 0) finishSprint();
      else setSprint((s) => (s.left === left ? s : { ...s, left }));
    }, 250);
    return () => clearInterval(t);
  }, [mode, sprint.endsAt, untimed]);

  function startSprint() {
    const t = now();
    setSprint({ endsAt: t + SPRINT_SECONDS * 1000, left: SPRINT_SECONDS, score: 0, reps: 0, startedAt: t });
    setUntimed(timerOff);
    setMisses([]);
    setMode("sprint");
    next(0, true);
  }

  function finishSprint() {
    clearAdvance();
    const s = sprintRef.current;
    const sc = scopeRef.current;
    setMode("summary");
    sync.update((st) => addSprint(st, now()));
    sync.enqueueEvent({
      eventType: "Drill",
      device: "Phone",
      subSkill: sc === "spiral" ? "CUMULATIVE-SPIRAL" : unitId || "CURRENT",
      reps: s.reps,
      accuracy: s.reps > 0 ? s.score / s.reps : null,
      elapsedMs: Math.max(0, now() - s.startedAt),
      meta: { mode: "sprint", scope: sc, score: s.score }
    });
  }

  function submit() {
    if (!item || counted) return;
    const p = item.problem;
    const r = gradeItem(p, value);
    setResult(r);
    if (r.status === "invalid" || r.status === "needs_format") return;
    setCounted(true);
    let delta: ReturnType<typeof applyRep>["conceptDelta"] = null;
    sync.update((s) => {
      const out = applyRep(s, config, { skillId: p.skillId, status: r.status, assisted: false, context: "drill", now: now(), misconceptionTag: r.misconceptionTag ?? null });
      delta = out.conceptDelta;
      return out.state;
    });
    if (delta) sync.recordConceptDelta(delta);
    const ok = r.status === "correct";
    if (mode === "sprint") {
      const s = { ...sprintRef.current, reps: sprintRef.current.reps + 1, score: sprintRef.current.score + (ok ? 1 : 0) };
      sprintRef.current = s;
      setSprint(s);
      if (!ok) setMisses((m) => [...m, { problem: p, answer: value }]);
    } else {
      const b = blockRef.current;
      b.reps += 1;
      if (ok) b.correct += 1;
      if (b.reps >= DRILL_EVENT_EVERY) {
        sync.enqueueEvent({
          eventType: "Drill",
          device: "Phone",
          subSkill: p.skillId,
          reps: b.reps,
          accuracy: b.correct / b.reps,
          elapsedMs: Math.max(0, now() - b.startedAt),
          meta: { mode: "fsrs_70_30", unit: unitId }
        });
        blockRef.current = { reps: 0, correct: 0, startedAt: now() };
      }
    }
    if (mode === "sprint" ? !untimed : ok) {
      const i = n + 1;
      advanceTimer.current = setTimeout(() => next(i), mode === "sprint" ? SPRINT_ADVANCE_MS : ADVANCE_MS);
    }
  }

  const open = data.access.filter((a) => a.unlocked).map((a) => a.unitId);
  const root = useRef<HTMLDivElement>(null);
  const { store } = useServices();
  useKeepPlace(root, [n, item, mode], [".item", ".drill-main .btn-primary"]);
  useKeepPlace(root, [counted], ['[data-key="next"]', ".item"]);

  return (
    <div ref={root} class="drill-shell" data-testid="drill-app" data-mode={mode}>
      <header class="drill-header">
        <strong>{config.title} · Drills</strong>
        <div class="row-wrap">
          {mode === "sprint" ? (
            <>
              <span class="pill pill-amber" data-testid="sprint-timer">
                {untimed ? "Untimed Set" : hideTimer ? "Timer Hidden" : `${sprint.left}s`}
              </span>
              <button type="button" class="btn btn-ghost btn-sm" onClick={finishSprint}>
                End
              </button>
            </>
          ) : (
            <button type="button" class="btn btn-secondary btn-sm" onClick={startSprint}>
              {timerOff ? "Untimed Set" : `${SPRINT_SECONDS}s Sprint`}
            </button>
          )}
          {config.features?.timerOffOption && mode !== "sprint" ? (
            <button
              type="button"
              class={`btn btn-sm ${timerOff ? "btn-primary" : "btn-ghost"}`}
              aria-pressed={timerOff}
              data-testid="drill-timer-off"
              onClick={() =>
                sync.update((s) => {
                  s.preferences = { ...s.preferences, timerOff: !s.preferences.timerOff };
                })
              }
            >
              {timerOff ? "Timer Off" : "Timer On"}
            </button>
          ) : null}
          <a class="btn btn-ghost btn-sm" href={routePath({ name: "study", courseId: config.id })} onClick={onLinkClick}>
            ← Desk
          </a>
        </div>
      </header>

      <div class="row-between drill-controls" style={{ padding: "0.4rem 0.85rem", borderBottom: "1px solid var(--border-subtle)" }}>
        {mode === "sprint" ? (
          <>
            <div class="row-wrap" role="group" aria-label="Sprint scope">
              {(["unit", "spiral"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  class={`btn btn-sm ${scope === s ? "btn-primary" : "btn-ghost"}`}
                  aria-pressed={scope === s}
                  onClick={() => {
                    setScope(s);
                    next(n + 1, true, s);
                  }}
                >
                  {s === "unit" ? "Current Unit" : "Cumulative Spiral"}
                </button>
              ))}
            </div>
            {untimed ? null : (
              <label class="checkbox-row">
                <input type="checkbox" checked={hideTimer} onChange={() => setHideTimer(!hideTimer)} />
                <span>Hide Timer</span>
              </label>
            )}
          </>
        ) : (
          <select
            class="input-sm"
            aria-label="Select active unit"
            value={unitId}
            onChange={(e) => sync.updateMeta({ currentUnit: (e.currentTarget as HTMLSelectElement).value })}
          >
            {config.units.filter((u) => drilled.has(u.id) || !open.includes(u.id)).map((u) => (
              <option key={u.id} value={u.id} disabled={!open.includes(u.id)}>
                {open.includes(u.id) ? "" : "🔒 "}
                {u.id}: {u.title}
              </option>
            ))}
          </select>
        )}
      </div>

      <div class="drill-main stack-md">
        {mode === "summary" ? (
          <div class="card stack-md" data-testid="sprint-summary">
            <h2 style={{ margin: 0 }}>{untimed ? "Untimed Set Complete!" : `${SPRINT_SECONDS}s Sprint Complete!`}</h2>
            <p>
              Score: {sprint.score} / {sprint.reps} correct
            </p>
            {!untimed && misses.length > 0 ? (
              <div class="stack-sm" data-testid="sprint-misses">
                <strong>Questions You Missed</strong>
                {misses.map((m, i) => (
                  <MissedItem key={i} miss={m} {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})} />
                ))}
              </div>
            ) : null}
            <button
              type="button"
              class="btn btn-primary btn-block"
              onClick={() => {
                setMode("practice");
                next(n + 1, false);
              }}
            >
              Back to Drill
            </button>
          </div>
        ) : !item ? (
          <p class="muted">{candidates.length === 0 ? "No skills are open yet. Start in the Study Desk." : "This problem could not load."}</p>
        ) : (
          <DrillItem
            key={`${item.problem.id}:${n}`}
            item={item}
            blindBadge={config.spiral.blindBadge}
            sprint={mode === "sprint"}
            waits={mode === "sprint" && untimed}
            value={value}
            onChange={(v) => {
              setValue(v);
              if (result && !counted) setResult(null);
            }}
            onSubmit={submit}
            result={result}
            counted={counted}
            onNext={() => next(n + 1)}
            sync={sync}
            {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
          />
        )}
        {mode === "summary" ? null : <Shortcuts root={root} store={store} />}
      </div>
    </div>
  );
}

function DrillItem(props: {
  item: Item;
  blindBadge: boolean;
  sprint: boolean;
  /** Untimed Set: every answer stays on screen until the student taps Next. */
  waits: boolean;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  result: GradeResult | null;
  counted: boolean;
  onNext: () => void;
  sync: CourseSync;
  mathLoader?: () => Promise<boolean>;
}) {
  const p = props.item.problem;
  const renderer = ITEM_RENDERERS[p.itemType];
  const blind = props.item.isSpiral && props.blindBadge && !props.counted;
  const ok = props.result?.status === "correct";
  const [eliminated, setEliminated] = useState<Set<string>>(new Set());
  const [steps, setSteps] = useState(false);
  const missed = props.counted && !ok && (!props.sprint || props.waits);
  return (
    <div class="card stack-sm" data-testid="drill-item" data-skill={p.skillId}>
      <div class="row-between">
        <span class={`pill ${blind ? "pill-spiral" : "pill-teal"}`} data-testid="drill-badge">
          {blind ? "Mixed Review" : p.skillId}
        </span>
      </div>
      {!props.sprint && p.wordScaffold ? <MobileWordBreakdown scaffold={p.wordScaffold} /> : null}
      {renderer.renderInteractive({
        problem: p,
        value: props.value,
        onChange: props.onChange,
        onSubmit: props.onSubmit,
        locked: props.counted,
        reveal: props.counted,
        result: props.result,
        showKeypad: true,
        eliminated,
        onToggleEliminate: (id) => {
          const s = new Set(eliminated);
          if (s.has(id)) s.delete(id);
          else s.add(id);
          setEliminated(s);
        },
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}
      {missed && steps ? <SolutionPanel problem={p} /> : null}
      {!props.counted ? (
        <button type="button" class="btn btn-primary btn-block" data-key="check" disabled={!renderer.autoGraded} onClick={props.onSubmit}>
          Check
        </button>
      ) : missed || props.waits ? (
        <>
          {missed && !steps && p.steps.length > 0 ? (
            <button type="button" class="btn btn-secondary btn-block" onClick={() => setSteps(true)}>
              Show Worked Steps
            </button>
          ) : null}
          <button type="button" class="btn btn-primary btn-block" data-key="next" onClick={props.onNext}>
            Next Problem →
          </button>
        </>
      ) : null}
      {!props.sprint ? (
        <ItemActions
          sync={props.sync}
          problem={p}
          surface="drill"
          device="Phone"
          studentInput={props.value}
          expectedAnswer={props.counted ? p.answer.canonical : ""}
        />
      ) : null}
    </div>
  );
}

/** One missed sprint question on the summary: the question as answered, with its worked steps. */
function MissedItem(props: { miss: Miss; mathLoader?: () => Promise<boolean> }) {
  const { problem, answer } = props.miss;
  return (
    <details class="card-subtle" data-testid="sprint-miss" data-skill={problem.skillId}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>
        {problem.skillId}: <RichText text={problem.promptText} />
      </summary>
      <div class="stack-sm" style={{ marginTop: "0.6rem" }}>
        {ITEM_RENDERERS[problem.itemType].renderInteractive({
          problem,
          value: answer,
          onChange: () => undefined,
          onSubmit: () => undefined,
          locked: true,
          reveal: true,
          result: null,
          ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
        })}
        {problem.steps.length > 0 ? <SolutionPanel problem={problem} /> : null}
      </div>
    </details>
  );
}

/** Collapsible, non-sprint only: the target, clue roles and a concrete check (no full scaffold on a phone). */
function MobileWordBreakdown(props: { scaffold: WordScaffold }) {
  const s = props.scaffold;
  return (
    <details class="mobile-word-breakdown">
      <summary>Break It Down</summary>
      <div class="stack-xs" style={{ marginTop: "0.45rem" }}>
        <RichText as="div" text={`Target: ${s.targetQuantity}`} />
        {s.cluePhrases.map((c, i) => (
          <RichText key={i} as="div" text={`• ${c.role}: “${c.text}”`} />
        ))}
        <RichText as="div" class="muted" text={s.concreteCheck.prompt} />
      </div>
    </details>
  );
}
