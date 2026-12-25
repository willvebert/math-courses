/**
 * Shared productive-struggle help UI (§4F) for Quick Checks, Practice and Warm-Ups: Hint 1 is always available;
 * Hint 2 and the Full Solution wait on the hint gate (15s pause, a first attempt, or "I'm stuck").
 */
import type { ProblemObject } from "@vdm/contracts";
import { AnswerKey } from "../items/parts.tsx";
import { RichText, TeX } from "../render/RichMath.tsx";
import type { HintGate } from "./hints.ts";

export function HintList(props: { hints: readonly string[]; shown: number }) {
  return (
    // Always on the page, so a screen reader hears each hint as it appears.
    <div class="item-live stack-sm" aria-live="polite">
      {props.hints.slice(0, props.shown).map((h, i) => (
        <div key={i} class="alert alert-info" data-hint={i === props.shown - 1 ? "new" : undefined}>
          <strong>Hint {i + 1}: </strong>
          <RichText text={h} />
        </div>
      ))}
    </div>
  );
}

export function SolutionPanel(props: { problem: ProblemObject }) {
  return (
    <div class="card-subtle stack-xs" data-testid="full-solution">
      <strong>Full Solution</strong>
      {props.problem.steps.map((s, i) => (
        <div key={i} class="worked-step">
          {s.latex ? <TeX latex={s.latex} display /> : null}
          <RichText as="div" class="muted" text={s.annotation} />
        </div>
      ))}
      {/* A proof's answer is a whole table, already shown with the question. */}
      {props.problem.proof ? null : (
        <div>
          Answer: <AnswerKey problem={props.problem} />
        </div>
      )}
    </div>
  );
}

export interface HelpButtonsProps {
  hints: readonly string[];
  shown: number;
  onShow: (n: number) => void;
  onSolution: () => void;
  gate: HintGate;
  /** The Full Solution needs worked steps or an answer to show. */
  canSolve?: boolean;
}

/** Hint / Hint 2 / Full Solution / I'm stuck buttons (rendered inside the caller's action row). */
export function HelpButtons(props: HelpButtonsProps) {
  const { hints, shown, gate } = props;
  if (shown === 0) {
    if (hints.length > 0) {
      return (
        <button type="button" class="btn btn-sm" data-key="hint" onClick={() => props.onShow(1)}>
          Hint
        </button>
      );
    }
    // No authored hints: the gate still guards the Full Solution.
    if (props.canSolve === false) return null;
  }
  if (!gate.open) {
    return (
      <>
        <button type="button" class="btn btn-sm" disabled>
          More help in {gate.secondsLeft}s
        </button>
        <button type="button" class="btn btn-sm" onClick={gate.imStuck}>
          I'm stuck
        </button>
      </>
    );
  }
  return (
    <>
      {shown >= 1 && shown < 2 && hints.length > 1 ? (
        <button type="button" class="btn btn-sm" data-key="hint" onClick={() => props.onShow(2)}>
          Hint 2
        </button>
      ) : null}
      {props.canSolve === false ? null : (
        <button type="button" class="btn btn-sm" onClick={props.onSolution}>
          Full Solution
        </button>
      )}
    </>
  );
}
