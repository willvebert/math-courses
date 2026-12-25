/** The 8 item renderers. Each pairs `renderInteractive` with `renderPrint` (enforced by `Record<ItemType, …>`). */
import type { ComponentChildren } from "preact";
import type { ItemType, ProblemObject } from "@vdm/contracts";
import { MathInput } from "../input/MathInput.tsx";
import { ChoiceContent, RichText, TeX } from "../render/RichMath.tsx";
import { choiceLetter, filterSprInput, normalizeMultiOptions, sprPreviewLatex, toggleMulti } from "./grade.ts";
import { Visual } from "../visuals/Visual.tsx";
import { ProofBuilder, ProofPrint } from "./ProofBuilder.tsx";
import { AnswerKey, Feedback, ItemPrompt, StimulusPanel } from "./parts.tsx";
import type { InteractiveProps, ItemRenderer, PrintProps } from "./types.ts";
import { onChoiceKeys } from "../a11y/focus.ts";

// ---------------------------------------------------------------- shared print shell
function PrintShell(props: PrintProps & { children?: ComponentChildren }) {
  const p = props.problem;
  return (
    <article class="print-item" data-item-type={p.itemType} data-skill={p.skillId} data-seed={p.seed}>
      <div class="print-item-head">
        {props.number}. <RichText text={p.promptText} />
      </div>
      {p.promptLatex ? <TeX class="print-indent" latex={p.promptLatex} display /> : null}
      {p.visual ? (
        <div class="print-indent">
          <Visual spec={p.visual} />
        </div>
      ) : null}
      {props.children}
      {props.showAnswer ? (
        <div class="print-answer-key">
          Answer: <AnswerKey problem={p} />
        </div>
      ) : null}
    </article>
  );
}

// ---------------------------------------------------------------- choice
function ChoiceList(props: InteractiveProps) {
  const p = props.problem;
  const choices = p.choices ?? [];
  return (
    <div class="choices-list" role="radiogroup" aria-label="Answer choices" onKeyDown={onChoiceKeys}>
      {choices.map((c, i) => {
        const selected = props.value === c.id;
        const struck = props.eliminated?.has(c.id) ?? false;
        const cls = ["choice-btn", selected ? "selected" : "", struck ? "choice-eliminated" : "", props.reveal && c.isCorrect ? "choice-correct" : "", props.reveal && selected && !c.isCorrect ? "choice-wrong" : ""]
          .filter(Boolean)
          .join(" ");
        return (
          <div class="choice-row" key={c.id}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected || (i === 0 && !choices.some((x) => x.id === props.value)) ? 0 : -1}
              class={cls}
              data-choice={c.id}
              disabled={props.locked}
              onClick={() => props.onChange(c.id)}
            >
              <span class="choice-letter">{choiceLetter(i)}</span>
              <span class="choice-content">
                <ChoiceContent label={c.label} latex={c.latex} />
                {props.reveal && c.isCorrect ? (
                  <span class="choice-mark is-right">✓ Correct answer</span>
                ) : props.reveal && selected ? (
                  <span class="choice-mark is-wrong">✗ Your answer</span>
                ) : null}
              </span>
            </button>
            {props.onToggleEliminate ? (
              <button
                type="button"
                class="choice-strike-btn"
                aria-label={`Eliminate choice ${choiceLetter(i)}`}
                aria-pressed={struck}
                disabled={props.locked}
                onClick={() => props.onToggleEliminate?.(c.id)}
              >
                ⊘
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function ChoicePrint(props: PrintProps) {
  const key = props.problem.choices?.findIndex((c) => c.isCorrect) ?? -1;
  return (
    <div class="print-choices">
      {(props.problem.choices ?? []).map((c, i) => (
        <div key={c.id} class={`print-choice${props.showAnswer && i === key ? " is-key" : ""}`}>
          {choiceLetter(i)}) <ChoiceContent label={c.label} latex={c.latex} />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- multi-select
function MultiSelect(props: InteractiveProps) {
  const options = normalizeMultiOptions(props.problem.multiSelectOptions);
  const selected = new Set(props.value.split(",").map((s) => s.trim()).filter(Boolean));
  return (
    <div class="stack-xs">
      <div class="muted">Select all that apply.</div>
      <div class="multi-select-grid" role="group" aria-label="Options">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            class={`multi-select-btn${selected.has(o.value) ? " selected" : ""}`}
            aria-pressed={selected.has(o.value)}
            data-val={o.value}
            disabled={props.locked}
            onClick={() => props.onChange(toggleMulti(options, props.value, o.value))}
          >
            {o.latex ? <TeX latex={o.latex} /> : <RichText text={o.label} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiSelectPrint(props: PrintProps) {
  const options = normalizeMultiOptions(props.problem.multiSelectOptions);
  return (
    <>
      <div class="print-multi-select-cue">Select all that apply:</div>
      <div class="print-choices">
        {options.map((o) => (
          <div key={o.value} class="print-multi-select-option">
            ☐ {o.latex ? <TeX latex={o.latex} /> : <RichText text={o.label} />}
          </div>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- free response
function FreeInput(props: InteractiveProps) {
  return (
    <MathInput
      answerType={props.problem.answerType}
      value={props.value}
      onChange={props.onChange}
      disabled={!!props.locked}
      showKeypad={!!props.showKeypad}
      {...(props.onSubmit ? { onSubmit: props.onSubmit } : {})}
      {...(props.mathLoader ? { loader: props.mathLoader } : {})}
    />
  );
}

function RevealKey(props: InteractiveProps) {
  if (!props.reveal || props.problem.choices) return null;
  // The student's own correct proof is the answer.
  if (props.problem.proof) return props.result?.status === "correct" ? null : <AnswerKey problem={props.problem} />;
  return (
    <div class="muted">
      Answer: <AnswerKey problem={props.problem} />
    </div>
  );
}

function Interactive(props: InteractiveProps & { children: ComponentChildren; hidePrompt?: boolean }) {
  return (
    <div class="item stack-sm" data-item-type={props.problem.itemType} data-skill={props.problem.skillId} data-seed={props.problem.seed}>
      {props.hidePrompt ? null : <ItemPrompt problem={props.problem} />}
      {props.children}
      {/* Always on the page, so a screen reader hears what appears in it. */}
      <div class="item-live stack-sm" aria-live="polite">
        <RevealKey {...props} />
        <Feedback result={props.result} />
      </div>
    </div>
  );
}

/** Response control for an item's answer type (choice, multi-select or typed). */
function ResponseFor(props: InteractiveProps) {
  const p = props.problem;
  if (p.choices) return <ChoiceList {...props} />;
  if (p.answerType === "multi_select") return <MultiSelect {...props} />;
  if (p.answerType === "sat_spr") return <SprInput {...props} />;
  return <FreeInput {...props} />;
}

function ResponsePrint(props: PrintProps) {
  const p = props.problem;
  if (p.choices) return <ChoicePrint {...props} />;
  if (p.answerType === "multi_select") return <MultiSelectPrint {...props} />;
  if (p.answerType === "sat_spr") return <SprPrint />;
  return props.workSpace ? <div class="print-workspace-box" /> : <div class="print-answer-line">Answer: ____________________</div>;
}

// ---------------------------------------------------------------- SAT student-produced response
function SprInput(props: InteractiveProps) {
  const preview = sprPreviewLatex(props.value);
  return (
    <div class="stack-xs">
      <input
        type="text"
        class="answer-input"
        data-testid="answer-input"
        inputMode="decimal"
        autoComplete="off"
        aria-label="Your answer"
        aria-describedby="spr-rules"
        value={props.value}
        disabled={props.locked}
        onInput={(e) => {
          const el = e.currentTarget as HTMLInputElement;
          const next = filterSprInput(el.value);
          if (next !== el.value) el.value = next;
          props.onChange(next);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            props.onSubmit?.();
          }
        }}
      />
      <div id="spr-rules" class="muted spr-preview">
        Up to 5 characters (6 with a negative sign). Fractions and decimals are fine; no mixed numbers.
      </div>
      {preview ? (
        <div class="spr-preview">
          Answer preview: <TeX latex={preview} />
        </div>
      ) : null}
    </div>
  );
}

function SprPrint() {
  return (
    <div class="print-indent">
      <div class="muted">Student-produced response: up to 5 characters (6 with a negative sign); no mixed numbers or symbols.</div>
      <div class="print-spr-grid" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- step check (faded worked examples)
export function shownStepCount(problem: ProblemObject, rep = 0): number {
  const f = problem.fadedSteps;
  if (f) return rep < f.shownStepCounts.length ? (f.shownStepCounts[rep] ?? 0) : 0;
  return Math.max(0, problem.steps.length - 1);
}

function StepList(props: { problem: ProblemObject; rep: number; print?: boolean }) {
  const steps = props.problem.fadedSteps?.steps ?? props.problem.steps;
  const shown = shownStepCount(props.problem, props.rep);
  const blanks = steps.length - shown;
  return (
    <div class="stack-xs">
      {steps.slice(0, shown).map((s, i) => (
        <div key={i} class={props.print ? "print-step" : "worked-step"}>
          {s.latex ? <TeX latex={s.latex} display /> : null}
          <RichText as="div" class="muted" text={s.annotation} />
        </div>
      ))}
      {props.print ? (
        Array.from({ length: blanks }, (_, i) => <div key={`b${i}`} class="print-step-blank" />)
      ) : (
        <div class="muted">{shown === 0 ? "Solve it from the start, then enter your final answer." : blanks === 1 ? "Finish the last step and enter the answer." : `Finish the remaining ${blanks} steps and enter the final answer.`}</div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- typed FRQ
function FrqInput(props: InteractiveProps) {
  return (
    <textarea
      class="frq-textarea"
      data-testid="frq-input"
      aria-label="Your written response"
      value={props.value}
      maxLength={4000}
      disabled={props.locked}
      onInput={(e) => props.onChange((e.currentTarget as HTMLTextAreaElement).value)}
    />
  );
}

// ---------------------------------------------------------------- registry
const r = (type: ItemType, autoGraded: boolean, interactive: ItemRenderer["renderInteractive"], print: ItemRenderer["renderPrint"]): ItemRenderer => ({
  type,
  autoGraded,
  renderInteractive: interactive,
  renderPrint: print
});

export const ITEM_RENDERERS: Record<ItemType, ItemRenderer> = {
  free_response: r(
    "free_response",
    true,
    (p) => (
      <Interactive {...p}>
        <FreeInput {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <ResponsePrint {...p} />
      </PrintShell>
    )
  ),
  choice: r(
    "choice",
    true,
    (p) => (
      <Interactive {...p}>
        <ChoiceList {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <ChoicePrint {...p} />
      </PrintShell>
    )
  ),
  multi_select: r(
    "multi_select",
    true,
    (p) => (
      <Interactive {...p}>
        <MultiSelect {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <MultiSelectPrint {...p} />
      </PrintShell>
    )
  ),
  shared_stimulus: r(
    "shared_stimulus",
    true,
    (p) => (
      <div class="stack-sm">
        {p.problem.stimulus ? <StimulusPanel stimulus={p.problem.stimulus} collapsible /> : null}
        <Interactive {...p}>
          <ResponseFor {...p} />
        </Interactive>
      </div>
    ),
    (p) => (
      <div class="print-stimulus-group">
        {p.problem.stimulus ? <StimulusPanel stimulus={p.problem.stimulus} /> : null}
        <PrintShell {...p}>
          <ResponsePrint {...p} />
        </PrintShell>
      </div>
    )
  ),
  typed_frq: r(
    "typed_frq",
    false,
    (p) => (
      <Interactive {...p}>
        <FrqInput {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <div class="print-frq-box" />
      </PrintShell>
    )
  ),
  step_check: r(
    "step_check",
    true,
    (p) => (
      <Interactive {...p}>
        <StepList problem={p.problem} rep={p.fadeRep ?? 0} />
        <ResponseFor {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <StepList problem={p.problem} rep={p.fadeRep ?? 0} print />
        <ResponsePrint {...p} />
      </PrintShell>
    )
  ),
  sat_spr: r(
    "sat_spr",
    true,
    (p) => (
      <Interactive {...p}>
        <SprInput {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <SprPrint />
      </PrintShell>
    )
  ),
  proof_builder: r(
    "proof_builder",
    true,
    (p) => (
      <Interactive {...p}>
        <ProofBuilder key={p.problem.id} {...p} />
      </Interactive>
    ),
    (p) => (
      <PrintShell {...p}>
        <ProofPrint {...p} />
      </PrintShell>
    )
  )
};

export function ItemView(props: InteractiveProps) {
  return ITEM_RENDERERS[props.problem.itemType].renderInteractive(props);
}

export function ItemPrint(props: PrintProps) {
  return ITEM_RENDERERS[props.problem.itemType].renderPrint(props);
}
