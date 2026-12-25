/**
 * One replayed item with Blind-Reveal: the prompt shows first and the student can try it again (not counted);
 * the submitted answer, the key, feedback and the worked solution stay hidden until "Reveal" and re-hide when
 * the parent changes `key` (Next / Prev). Used by Post-Test Review and the `?review=SKILL:SEED` Call Pen.
 */
import { useState } from "preact/hooks";
import type { ErrorAuditTag, GradeResult, ProblemObject } from "@vdm/contracts";
import { scoreText } from "../../exam/score-text.ts";
import { gradeItem } from "../../items/grade.ts";
import { AnswerKey } from "../../items/parts.tsx";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import { SolutionPanel } from "../../lessons/HelpControls.tsx";
import { RichText } from "../../render/RichMath.tsx";

export const AUDIT_CHIPS: ReadonlyArray<{ code: ErrorAuditTag; label: string }> = [
  { code: "c", label: "Didn't know the concept" },
  { code: "a", label: "Sign / arithmetic slip" },
  { code: "r", label: "Misread the question" },
  { code: "t", label: "Ran out of time" }
];

export interface SubmittedInfo {
  answer: string;
  ok: boolean;
  /** Misconception tag, or "needs_format". */
  tag: string;
  /** Partial credit on a proof. */
  credit?: number;
  ms: number;
  err: ErrorAuditTag | "";
}

export function ReviewItem(props: {
  problem: ProblemObject;
  submitted?: SubmittedInfo;
  watchoutLabel?: (tag: string) => string;
  onAudit?: (err: ErrorAuditTag | "") => void;
  mathLoader?: () => Promise<boolean>;
}) {
  const p = props.problem;
  const renderer = ITEM_RENDERERS[p.itemType];
  const [revealed, setRevealed] = useState(false);
  const [retry, setRetry] = useState("");
  const [retryResult, setRetryResult] = useState<GradeResult | null>(null);
  const s = props.submitted;

  return (
    <div class="stack-md" data-testid="review-item" data-revealed={String(revealed)}>
      {renderer.renderInteractive({
        problem: p,
        // Once revealed, "Your answer" marks the one from the test, not a later try.
        value: revealed && s && (p.choices || p.proof) ? s.answer : retry,
        onChange: (v) => {
          setRetry(v);
          setRetryResult(null);
        },
        onSubmit: () => renderer.autoGraded && setRetryResult(gradeItem(p, retry)),
        locked: revealed,
        reveal: revealed,
        result: revealed ? null : retryResult,
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}
      <div class="row-wrap">
        {!revealed && renderer.autoGraded ? (
          <button type="button" class="btn btn-ghost" disabled={!retry.trim()} onClick={() => setRetryResult(gradeItem(p, retry))}>
            Try It Again (not counted)
          </button>
        ) : null}
        <button type="button" class="btn btn-secondary" aria-pressed={revealed} onClick={() => setRevealed(!revealed)} data-testid="reveal-toggle">
          {revealed ? "Hide Answer" : "Reveal Answer"}
        </button>
      </div>
      {revealed ? (
        <div class="stack-sm" data-testid="review-reveal">
          {s ? (
            <div class="card-subtle stack-xs">
              <div class="row-wrap">
                <span class={`pill ${s.ok ? "pill-teal" : "pill-crimson"}`}>{s.ok ? "Correct" : s.credit ? `Partly right: ${scoreText(s.credit)} of the credit` : s.answer.trim() ? "Missed" : "Left blank"}</span>
                <span class="muted">{Math.round(s.ms / 1000)}s on this question</span>
              </div>
              {/* A proof is shown line by line in the question itself. */}
              {p.proof && s.answer.trim() ? null : (
                <span>
                  Your answer: <span data-testid="review-answer">{s.answer.trim() ? s.answer : "(blank)"}</span>
                </span>
              )}
              {p.proof && !s.ok && s.answer.trim() ? <RichText text={gradeItem(p, s.answer).feedback.replace(/ This does not count as a miss\./, "")} /> : null}
              {s.tag === "needs_format" ? (
                <span class="muted">
                  {s.ok ? "Right value; next time write it in the requested form." : "Right value, but not in the finished form the question asks for. " + (gradeItem(p, s.answer).status === "needs_format" ? gradeItem(p, s.answer).feedback : "")}
                </span>
              ) : null}
              {s.tag && s.tag !== "needs_format" && !s.ok ? <span class="muted">Watch-out: {props.watchoutLabel ? props.watchoutLabel(s.tag) : s.tag}</span> : null}
            </div>
          ) : null}
          {/* Auto-graded renderers show the key on reveal; the Full Solution repeats it. Typed FRQs need it here. */}
          {!renderer.autoGraded && p.steps.length === 0 ? (
            <div>
              Answer: <AnswerKey problem={p} />
            </div>
          ) : null}
          {p.steps.length > 0 ? <SolutionPanel problem={p} /> : null}
          {p.hints.length > 0 && p.steps.length === 0 ? <RichText text={p.hints[p.hints.length - 1]} as="p" /> : null}
          {s && !s.ok && props.onAudit ? (
            <div class="stack-xs" data-testid="audit-chips">
              <strong>What happened here?</strong>
              <div class="row-wrap" role="group" aria-label="Error audit">
                {AUDIT_CHIPS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    class={`btn btn-sm ${s.err === c.code ? "btn-primary" : "btn-ghost"}`}
                    aria-pressed={s.err === c.code}
                    onClick={() => props.onAudit?.(s.err === c.code ? "" : c.code)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
