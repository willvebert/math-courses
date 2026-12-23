/**
 * Free-response answer field. Structured answer types mount a lazily loaded MathLive `<math-field>` (LaTeX out,
 * graded by `@vdm/math-kernel`); numeric/SPR/text items use a plain field. If MathLive cannot load, the plain
 * field is used for every type, so answering never depends on it.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import type { AnswerType } from "@vdm/contracts";
import { Keypad } from "./Keypad.tsx";
import { inputModeFor, usesMathField, type Key } from "./keypads.ts";
import { loadMathLive, type MathfieldLike } from "./mathlive.ts";

export interface MathInputProps {
  answerType: AnswerType;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  showKeypad?: boolean;
  ariaLabel?: string;
  /** Test hook: replaces the MathLive loader. */
  loader?: () => Promise<boolean>;
}

function applyToText(el: HTMLInputElement, key: Key, value: string): string {
  const start = el.selectionStart ?? value.length;
  const end = el.selectionEnd ?? value.length;
  let next = value;
  let caret = start;
  if (key.cmd === "backspace") {
    if (start !== end) next = value.slice(0, start) + value.slice(end);
    else if (start > 0) {
      next = value.slice(0, start - 1) + value.slice(end);
      caret = start - 1;
    }
  } else if (key.cmd === "left") caret = Math.max(0, start - 1);
  else if (key.cmd === "right") caret = Math.min(value.length, end + 1);
  else if (key.cmd === "clear") {
    next = "";
    caret = 0;
  } else if (key.text !== undefined) {
    next = value.slice(0, start) + key.text + value.slice(end);
    caret = start + key.text.length;
  }
  queueMicrotask(() => el.setSelectionRange?.(caret, caret));
  return next;
}

export function MathInput(props: MathInputProps) {
  const wantsField = usesMathField(props.answerType);
  const [mode, setMode] = useState<"loading" | "math" | "plain">(wantsField ? "loading" : "plain");
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldLike | null>(null);
  const plain = useRef<HTMLInputElement>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    if (!wantsField) {
      setMode("plain");
      return;
    }
    let live = true;
    setMode("loading");
    (props.loader ?? loadMathLive)().then((ok) => {
      if (!live) return;
      if (!ok || !host.current || typeof customElements === "undefined" || !customElements.get("math-field")) {
        setMode("plain");
        return;
      }
      const mf = document.createElement("math-field") as MathfieldLike;
      mf.mathVirtualKeyboardPolicy = "manual";
      mf.smartFence = true;
      // Without this the space bar does nothing, so "1 1/2" silently became 11/2.
      mf.mathModeSpace = "\\:";
      mf.setAttribute("aria-label", latest.current.ariaLabel ?? "Your answer");
      mf.value = latest.current.value;
      mf.addEventListener("input", () => latest.current.onChange(mf.value));
      mf.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          latest.current.onSubmit?.();
        }
      });
      host.current.replaceChildren(mf);
      field.current = mf;
      setMode("math");
    });
    return () => {
      live = false;
      field.current?.remove();
      field.current = null;
    };
  }, [props.answerType]);

  // Keep MathLive in step when the parent clears or replaces the value (new problem, twin).
  useEffect(() => {
    const mf = field.current;
    if (mf && mf.value !== props.value) mf.value = props.value;
  }, [props.value, mode]);

  useEffect(() => {
    const mf = field.current;
    if (mf) mf.toggleAttribute("disabled", !!props.disabled);
  }, [props.disabled, mode]);

  function onKey(key: Key) {
    if (key.cmd === "submit") return props.onSubmit?.();
    const mf = field.current;
    if (mode === "math" && mf) {
      if (key.cmd === "backspace") mf.executeCommand("deleteBackward");
      else if (key.cmd === "left") mf.executeCommand("moveToPreviousChar");
      else if (key.cmd === "right") mf.executeCommand("moveToNextChar");
      else if (key.cmd === "clear") mf.value = "";
      else if (key.latex !== undefined) mf.executeCommand(["insert", key.latex, { focus: true, selectionMode: "placeholder" }]);
      props.onChange(mf.value);
      mf.focus();
      return;
    }
    const el = plain.current;
    if (el) {
      props.onChange(applyToText(el, key, props.value));
      el.focus();
    }
  }

  return (
    <div class="math-input stack-xs" data-mode={mode}>
      <div ref={host} class={mode === "math" ? "math-field-host" : "hidden"} />
      {mode === "plain" ? (
        <input
          ref={plain}
          type="text"
          class="answer-input"
          data-testid="answer-input"
          inputMode={inputModeFor(props.answerType)}
          autoComplete="off"
          autoCapitalize="off"
          spellcheck={false}
          aria-label={props.ariaLabel ?? "Your answer"}
          placeholder="Type your answer…"
          value={props.value}
          disabled={props.disabled}
          onInput={(e) => props.onChange((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              props.onSubmit?.();
            }
          }}
        />
      ) : null}
      {mode === "loading" ? <div class="muted" aria-live="polite">Loading math keyboard…</div> : null}
      {props.showKeypad ? <Keypad answerType={props.answerType} onKey={onKey} disabled={!!props.disabled} /> : null}
    </div>
  );
}
