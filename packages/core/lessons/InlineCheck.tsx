/**
 * Inline check: 2–3 live reps on a skill with consecutive-prompt deduplication, faded worked examples on the
 * first reps (§4E), hint guardrails (§4F), and a fresh deterministic twin after the full solution.
 */
import { useMemo, useRef, useState } from "preact/hooks";
import type { CourseEngine, GradeResult, ProblemObject } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";
import { gradeItem } from "../items/grade.ts";
import { ITEM_RENDERERS } from "../items/renderers.tsx";
import { HelpButtons, HintList, SolutionPanel } from "./HelpControls.tsx";
import { useHintGate } from "./hints.ts";
import { WordScaffoldView } from "./widgets.tsx";
import { useKeepPlace } from "../a11y/focus.ts";

export interface RepOutcome {
  problem: ProblemObject;
  result: GradeResult;
  /** Hint 2 or the Full Solution was viewed before answering. */
  assisted: boolean;
}

export interface InlineCheckProps {
  engine: CourseEngine;
  courseId: string;
  skillId: string;
  reps?: number;
  onRep?: (outcome: RepOutcome) => void;
  onComplete?: () => void;
  mathLoader?: () => Promise<boolean>;
}

const RECENT_MAX = 6;
export const promptSignature = (p: ProblemObject) => `${p.promptText}||${p.promptLatex ?? ""}`;

/** Deterministic generation that skips any prompt seen in the last few reps (bounded: 10 tries). */
export function generateFresh(engine: CourseEngine, courseId: string, skillId: string, n: number, recent: readonly string[]): ProblemObject {
  let chosen: ProblemObject | null = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    const cand = engine.generate(skillId, hashSeed(`${courseId}:inline:${skillId}:${n}:${attempt}`), { surface: "study" });
    chosen = cand;
    if (!recent.includes(promptSignature(cand))) break;
  }
  return chosen as ProblemObject;
}

export function InlineCheck(props: InlineCheckProps) {
  const target = props.reps ?? 2;
  const [n, setN] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [problem, setProblem] = useState<ProblemObject | null>(() => {
    try {
      return generateFresh(props.engine, props.courseId, props.skillId, 0, []);
    } catch {
      return null;
    }
  });
  // Starts with the first question so the second one cannot repeat it.
  const [recent, setRecent] = useState<string[]>(() => (problem ? [promptSignature(problem)] : []));
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState(false);
  /** True once this question has had a graded answer. */
  const [answered, setAnswered] = useState(false);
  /** Opened a word-problem step that shows the equation, before the first answer. */
  const [equationSeen, setEquationSeen] = useState(false);
  const [done, setDone] = useState(false);
  const gate = useHintGate(problem?.id ?? "none");
  const root = useRef<HTMLDivElement>(null);
  useKeepPlace(root, [n], [".item"]);
  useKeepPlace(root, [result, solution, done], ['[data-key="next"]', ".item"]);
  useKeepPlace(root, [hintsShown], ['[data-hint="new"]', ".item"]);

  const assisted = hintsShown >= 2 || solution || equationSeen;
  const correct = result?.status === "correct";
  const view = useMemo(() => {
    if (!problem) return null;
    // Faded steps run on the first reps, then the item is solved from a blank start.
    if (problem.fadedSteps && completed < problem.fadedSteps.shownStepCounts.length) return { ...problem, itemType: "step_check" as const };
    return problem;
  }, [problem, completed]);

  function load(next: ProblemObject | null) {
    try {
      const p = next ?? generateFresh(props.engine, props.courseId, props.skillId, n + 1, recent);
      setN(n + 1);
      setRecent([...recent, promptSignature(p)].slice(-RECENT_MAX));
      setProblem(p);
      setValue("");
      setResult(null);
      setHintsShown(0);
      setSolution(false);
      setAnswered(false);
      setEquationSeen(false);
    } catch {
      setError("This check could not load. Continue with the lesson and try again later.");
    }
  }

  function submit() {
    if (!problem || correct || solution || done) return;
    const r = gradeItem(problem, value);
    setResult(r);
    if (r.status === "invalid" || r.status === "needs_format") return;
    setAnswered(true);
    props.onRep?.({ problem, result: r, assisted });
    if (r.status === "correct") {
      const c = completed + 1;
      setCompleted(c);
      if (c >= target) {
        setDone(true);
        props.onComplete?.();
      }
    } else gate.markAttempt();
  }

  if (error || !problem || !view) {
    return <div class="alert alert-warn">{error ?? "This check could not load."}</div>;
  }
  const renderer = ITEM_RENDERERS[view.itemType];
  const hints = problem.hints;

  return (
    <div ref={root} class="card stack-sm" data-widget="inline-check">
      <div class="row-between">
        <strong>Quick Check</strong>
        <span class="pill pill-indigo" data-testid="inline-progress">
          {completed} / {target}
        </span>
      </div>
      {problem.wordScaffold ? (
        <details key={problem.id}>
          <summary class="muted">Break Down This Word Problem</summary>
          <WordScaffoldView scaffold={problem.wordScaffold} warn={!answered && !solution} onEquationStep={() => !answered && setEquationSeen(true)} />
        </details>
      ) : null}
      {renderer.renderInteractive({
        problem: view,
        value,
        onChange: (v) => {
          setValue(v);
          if (result && !correct) setResult(null);
        },
        onSubmit: submit,
        locked: correct || solution || done,
        reveal: correct || solution,
        result,
        fadeRep: completed,
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}
      <HintList hints={hints} shown={hintsShown} />
      {solution ? <SolutionPanel problem={problem} /> : null}
      {done ? (
        <div class="alert alert-success" role="status">
          Quick Check complete.
        </div>
      ) : (
        <div class="row-wrap">
          {correct || solution ? (
            <button type="button" class="btn btn-primary btn-sm" data-key="next" onClick={() => load(solution ? props.engine.generateTwin(problem) : null)}>
              {solution ? "Try a fresh twin →" : "Next check →"}
            </button>
          ) : (
            <button type="button" class="btn btn-primary btn-sm" onClick={submit} disabled={!renderer.autoGraded}>
              Check
            </button>
          )}
          {!correct && !solution && (hints.length > 0 || hintsShown > 0) ? (
            <HelpButtons hints={hints} shown={hintsShown} onShow={setHintsShown} onSolution={() => setSolution(true)} gate={gate} />
          ) : null}
        </div>
      )}
    </div>
  );
}
