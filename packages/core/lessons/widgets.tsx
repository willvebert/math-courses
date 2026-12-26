/** Lesson components (v1 widgets-core.js parity): worked example, error debugger, contrast card, word scaffold. */
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { ContrastCardWidget as ContrastCardW, ErrorDebuggerWidget as ErrorDebuggerW, WorkedExampleWidget as WorkedExampleW, WordScaffold } from "@vdm/contracts";
import { createRng } from "@vdm/math-kernel";
import { RichText, TeX } from "../render/RichMath.tsx";
import { Visual } from "../visuals/Visual.tsx";

/** Annotated example; `predict` reveals one step at a time (predict before reveal). */
export function WorkedExample(props: { widget: WorkedExampleW; predict?: boolean }) {
  const w = props.widget;
  const [revealed, setRevealed] = useState(props.predict ? 0 : w.steps.length);
  return (
    <div class="card-subtle stack-sm" data-widget="worked-example">
      <strong><RichText text={w.title} /></strong>
      <RichText as="div" class="problem-prompt" text={w.prompt} />
      {w.promptLatex ? <TeX class="problem-latex" latex={w.promptLatex} display /> : null}
      {w.visual ? <Visual spec={w.visual} /> : null}
      <div class="stack-xs">
        {w.steps.slice(0, revealed).map((s, i) => (
          <div key={i} class="worked-step">
            {s.latex ? <TeX latex={s.latex} display /> : null}
            <RichText as="div" class="muted" text={s.annotation} />
          </div>
        ))}
      </div>
      {revealed < w.steps.length ? (
        <div class="row-wrap">
          <button type="button" class="btn btn-secondary btn-sm" onClick={() => setRevealed(revealed + 1)}>
            {revealed === 0 ? "Predict, then reveal step 1" : `Reveal step ${revealed + 1} of ${w.steps.length}`}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Mixes the reasons so the correct one has no fixed place. The order is the same every time for a given activity. */
export function orderedReasons(w: ErrorDebuggerW): ErrorDebuggerW["reasons"] {
  return createRng([w.prompt, w.promptLatex ?? "", ...w.reasons.map((r) => r.label)].join("|")).shuffle(w.reasons);
}

function lineMessage(picked: number, errorLine: number): string {
  if (picked === errorLine) return `Good catch — the mistake happens on Line ${picked + 1}. Now pick why.`;
  if (picked < errorLine) return `Line ${picked + 1} is valid. Check the move to the next line.`;
  return `Line ${picked + 1} is not where it starts. An earlier line already has a mistake.`;
}

/** 3-step debugger: click the wrong line → pick why → prove it with a number. */
export function ErrorDebugger(props: { widget: ErrorDebuggerW }) {
  const w = props.widget;
  const reasons = orderedReasons(w);
  const [picked, setPicked] = useState<Record<number, "right" | "wrong">>({});
  const [found, setFound] = useState(false);
  const [reason, setReason] = useState<{ ok: boolean; label: string } | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div class="card-subtle stack-sm" data-widget="error-debugger">
      <div class="eyebrow">Error Debugger — Spot the Mistake</div>
      {w.title ? <strong><RichText text={w.title} /></strong> : null}
      <RichText as="div" text={w.prompt} />
      {w.promptLatex ? <TeX class="problem-latex" latex={w.promptLatex} display /> : null}
      <div class="stack-xs">
        {w.lines.map((line, i) => (
          <button
            key={i}
            type="button"
            class={`debugger-line${picked[i] === "right" ? " selected-right" : picked[i] === "wrong" ? " selected-wrong" : ""}`}
            onClick={() => {
              const ok = i === w.errorLineIndex;
              setPicked({ ...picked, [i]: ok ? "right" : "wrong" });
              if (ok) setFound(true);
              setMessage({ ok, text: lineMessage(i, w.errorLineIndex) });
            }}
          >
            <span class="pill pill-slate">Line {i + 1}</span>
            <span>{line.latex ? <TeX latex={line.latex} /> : <RichText text={line.text ?? ""} />}</span>
          </button>
        ))}
      </div>
      {message ? (
        <div class={`alert ${message.ok ? "alert-success" : "alert-error"}`} role="status">
          {message.text}
        </div>
      ) : null}
      {found ? (
        <div class="stack-xs">
          <div class="field-label">Step 2 — Why is that move invalid?</div>
          <div class="row-wrap">
            {reasons.map((r, i) => (
              <button key={i} type="button" class="btn btn-sm" onClick={() => setReason({ ok: r.correct, label: r.label })}>
                <RichText text={r.label} />
              </button>
            ))}
          </div>
          {reason ? (
            <div class={`alert ${reason.ok ? "alert-success" : "alert-error"}`} role="status">
              {reason.ok ? "Exactly right." : "Not quite — look closely at what changed on that line."}
            </div>
          ) : null}
        </div>
      ) : null}
      {reason?.ok ? (
        <div class="card stack-xs">
          <div class="eyebrow">Step 3 — Prove It with a Concrete Number</div>
          <RichText as="div" text={w.counterexample} />
          {w.fixedLatex ? <TeX class="problem-latex" latex={w.fixedLatex} display /> : null}
        </div>
      ) : null}
    </div>
  );
}

export function ContrastCard(props: { widget: ContrastCardW }) {
  const w = props.widget;
  return (
    <div class="card-subtle stack-sm" data-widget="contrast-card">
      {w.title ? <strong><RichText text={w.title} /></strong> : null}
      <div class="contrast-grid">
        {[w.left, w.right].map((side, idx) => (
          <div key={idx} class="card stack-xs">
            <span class={`pill ${idx === 0 ? "pill-teal" : "pill-indigo"}`}><RichText text={side.title} /></span>
            {side.latex ? <TeX class="problem-latex" latex={side.latex} display /> : null}
            <RichText as="div" text={side.summary} />
            {(w.steps ?? []).map((st, i) => {
              const lx = idx === 0 ? st.leftLatex : st.rightLatex;
              return (
                <div key={i}>
                  {lx ? <TeX class="problem-latex" latex={lx} display /> : null}
                  {st.note && idx === 1 ? <RichText as="div" class="muted" text={st.note} /> : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function roleClass(role: string): string {
  const r = role.toLowerCase();
  if (r.includes("trap") || r.includes("unit")) return "ws-role-trap";
  if (r.includes("constraint") || r.includes("bound") || r.includes("limit") || r.includes("ineq")) return "ws-role-constraint";
  if (r.includes("mult") || r.includes("percent") || r.includes("factor")) return "ws-role-multiplier";
  if (r.includes("rate") || r.includes("slope") || r.includes("per")) return "ws-role-rate";
  return "ws-role-start";
}

function Reveal(props: { label: string; children: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <>{props.children}</>
  ) : (
    <button type="button" class="btn btn-sm" onClick={() => setOpen(true)}>
      {props.label}
    </button>
  );
}

/** 5-step word-problem deconstruction: Strip & Target → Tag Roles → Variable + Anchor → Translate → Sanity. */
/**
 * Steps 2 and 4 show the equation or parts of it. Where answers count, `onEquationStep` runs when one is opened, so the
 * rep can be marked as helped (like Hint 2), and `warn` says so before they open it. Steps 1, 3 and 5 are always free.
 */
export function WordScaffoldView(props: { scaffold: WordScaffold; onEquationStep?: () => void; warn?: boolean }) {
  const s = props.scaffold;
  const equationStep = {
    onToggle: (e: Event) => {
      if ((e.currentTarget as HTMLDetailsElement).open) props.onEquationStep?.();
    }
  };
  const warning = props.warn ? <span class="ws-step-note">Shows math for this problem. Counts like Hint 2.</span> : null;
  const [varPick, setVarPick] = useState<boolean | null>(null);
  return (
    <div class="word-scaffold stack-xs" data-widget="word-scaffold">
      <div class="eyebrow">Word-Problem Deconstructor</div>
      <details class="ws-step" open>
        <summary class="ws-step-head">Step 1 — Strip &amp; Target First</summary>
        <div class="stack-xs">
          <RichText as="div" class="muted" text={s.targetPrompt} />
          <div>
            <strong>Target: </strong>
            <RichText text={s.targetQuantity} />
            {s.targetUnits ? <span class="pill pill-teal"> Units: {s.targetUnits}</span> : null}
          </div>
          {s.noisePhrases.length ? (
            <div class="stack-xs">
              <div class="eyebrow">Ignore Story Fluff</div>
              {s.noisePhrases.map((n, i) => (
                <RichText key={i} as="div" class="ws-noise-item" text={n} />
              ))}
            </div>
          ) : null}
        </div>
      </details>
      <details class="ws-step" {...equationStep}>
        <summary class="ws-step-head">
          Step 2 — Tag Roles &amp; Units
          {warning}
        </summary>
        <div class="ws-clue-list">
          {s.cluePhrases.map((c, i) => (
            <div key={i} class="ws-clue-row">
              <span class={`ws-role-badge ${roleClass(c.role)}`}><RichText text={c.role} /></span>
              <span>“<RichText text={c.text} />”</span>
              {c.mathPiece ? (
                <>
                  <span class="muted">→</span>
                  <span class="pill pill-slate">
                    <TeX latex={c.mathPiece} />
                  </span>
                </>
              ) : null}
            </div>
          ))}
        </div>
      </details>
      <details class="ws-step">
        <summary class="ws-step-head">Step 3 — Define Variable &amp; Concrete Anchor</summary>
        <div class="stack-xs">
          <RichText as="div" text={s.varPrompt} />
          <div class="row-wrap">
            {s.varOptions.map((o, i) => (
              <button key={i} type="button" class="btn btn-sm" onClick={() => setVarPick(o.correct)}>
                <RichText text={o.label} />
              </button>
            ))}
          </div>
          {varPick !== null ? (
            <div class={`alert ${varPick ? "alert-success" : "alert-error"}`} role="status">
              {varPick ? "Locked in — keep track of the variable's exact units." : "Re-read the unknown quantity the problem asks you to represent."}
            </div>
          ) : null}
          <div class="card-subtle stack-xs">
            <RichText as="div" text={s.concreteCheck.prompt} />
            <Reveal label="Show Arithmetic Check">
              <RichText as="div" text={s.concreteCheck.answer} />
            </Reveal>
          </div>
        </div>
      </details>
      <details class="ws-step" {...equationStep}>
        <summary class="ws-step-head">
          Step 4 — Clause-by-Clause Translation
          {warning}
        </summary>
        <div class="stack-xs">
          {s.translationSteps.map((t, i) => (
            <div key={i} class="ws-translation-row">
              <RichText text={t.english} />
              <span class="muted">→</span>
              <TeX latex={t.mathLatex} />
            </div>
          ))}
          <TeX class="problem-latex" latex={s.modelLatex} display />
        </div>
      </details>
      <details class="ws-step">
        <summary class="ws-step-head">Step 5 — Target &amp; Unit Sanity Gate</summary>
        <div class="stack-xs">
          <RichText as="div" text={s.sanityQuestion} />
          <Reveal label="Reveal Sanity Check">
            <RichText as="div" class="alert alert-success" text={s.sanityAnswer} />
          </Reveal>
          {s.unitTrapCheck ? <RichText as="div" class="alert alert-warn" text={s.unitTrapCheck} /> : null}
        </div>
      </details>
    </div>
  );
}
