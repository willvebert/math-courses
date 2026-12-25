/** Building blocks shared by item renderers (interactive and print). */
import type { GradeResult, ProblemObject, Stimulus } from "@vdm/contracts";
import { RichText, TeX } from "../render/RichMath.tsx";
import { Visual } from "../visuals/Visual.tsx";
import { ProofAnswer } from "./ProofBuilder.tsx";

export function ItemPrompt(props: { problem: ProblemObject }) {
  const p = props.problem;
  return (
    <div class="stack-sm">
      {p.promptText ? <RichText as="div" class="problem-prompt" text={p.promptText} /> : null}
      {p.promptLatex ? <TeX class="problem-latex" latex={p.promptLatex} display /> : null}
      <Visual spec={p.visual} />
    </div>
  );
}

export function StimulusPanel(props: { stimulus: Stimulus; collapsible?: boolean }) {
  const s = props.stimulus;
  const body = (
    <div class="stack-sm">
      {s.lineNumbers ? (
        <ol class="stimulus-lines">
          {s.body.split("\n").map((line, i) => (
            <li key={i}>
              <RichText text={line} />
            </li>
          ))}
        </ol>
      ) : (
        <RichText as="div" text={s.body} />
      )}
      <Visual spec={s.visual} />
    </div>
  );
  if (props.collapsible) {
    return (
      <details class="stimulus-box stimulus-drawer" open>
        <summary>{s.title || (s.type === "data" ? "Data" : s.type === "figure" ? "Figure" : "Passage")}</summary>
        {body}
      </details>
    );
  }
  return (
    <section class="stimulus-box" aria-label={s.title || "Stimulus"}>
      {s.title ? <strong>{s.title}</strong> : null}
      {body}
    </section>
  );
}

const STATUS_CLASS: Record<GradeResult["status"], string> = {
  correct: "alert-success",
  incorrect: "alert-error",
  needs_format: "alert-warn",
  invalid: "alert-warn"
};

export function Feedback(props: { result: GradeResult | null | undefined }) {
  const r = props.result;
  if (!r) return null;
  return (
    <div class={`alert ${STATUS_CLASS[r.status]}`} data-status={r.status}>
      <RichText text={r.feedback || (r.status === "correct" ? "Correct!" : "Not quite.")} />
      {r.counterexample ? (
        <div class="muted">
          <RichText text={r.counterexample} />
        </div>
      ) : null}
    </div>
  );
}

/** Key shown on reveal / answer-key print: KaTeX when the item has `answer.latex`, otherwise text. */
export function AnswerKey(props: { problem: ProblemObject }) {
  const p = props.problem;
  if (p.proof) return <ProofAnswer problem={p} />;
  if (p.choices) {
    const i = p.choices.findIndex((c) => c.isCorrect);
    return <span>{String.fromCharCode(65 + i)}</span>;
  }
  if (p.answer.latex) return <TeX latex={p.answer.latex} />;
  return <span>{p.answer.canonical}</span>;
}
