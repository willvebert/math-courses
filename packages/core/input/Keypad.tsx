/** On-screen keypad (v1 `.k-btn` styling). Buttons never steal focus, so the caret stays in the field. */
import type { AnswerType } from "@vdm/contracts";
import { keypadFor, type Key } from "./keypads.ts";

export function Keypad(props: { answerType: AnswerType; onKey: (key: Key) => void; disabled?: boolean; dock?: boolean }) {
  const { extra, main } = keypadFor(props.answerType);
  const btn = (key: Key, i: number, cls: string) => (
    <button
      key={`${key.label}${i}`}
      type="button"
      class={`k-btn ${cls}${key.cmd === "submit" ? " k-submit" : ""}`}
      aria-label={key.aria ?? key.label}
      disabled={props.disabled}
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => props.onKey(key)}
    >
      {key.label}
    </button>
  );
  return (
    <div class={props.dock ? "drill-keypad-dock" : "keypad stack-xs"} data-testid="keypad">
      {extra.length ? <div class="keypad-extra-row">{extra.map((key, i) => btn(key, i, "k-extra"))}</div> : null}
      <div class="keypad-main-grid">{main.map((key, i) => btn(key, i, ""))}</div>
    </div>
  );
}
