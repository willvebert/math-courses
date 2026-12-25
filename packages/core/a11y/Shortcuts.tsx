/**
 * Keyboard shortcuts for Practice and Drills (never tests): A to D picks a choice, Enter checks and then moves on,
 * H shows a hint, ? opens the list. They press the buttons already on the page, so nothing new can happen by key.
 * Letters do nothing while typing, and can be switched off on this device because some screen readers use them.
 */
import type { RefObject } from "preact";
import { useEffect, useState } from "preact/hooks";
import { GLOBAL_KEY, readJson, writeJson, type KeyValueStorage } from "../sync/storage.ts";

const TYPING = "input, textarea, select, math-field, [contenteditable], [role='dialog']";

function lettersOn(store: KeyValueStorage): boolean {
  return readJson<{ letterKeys?: boolean }>(store, GLOBAL_KEY, {}).letterKeys !== false;
}

const press = (el: HTMLElement | null | undefined): boolean => {
  if (!el || el.hasAttribute("disabled")) return false;
  el.focus({ preventScroll: true });
  el.click();
  return true;
};

export function Shortcuts(props: { root: RefObject<HTMLElement>; store: KeyValueStorage; hints?: boolean }) {
  const [open, setOpen] = useState(false);
  const [letters, setLetters] = useState(() => lettersOn(props.store));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const root = props.root.current;
      const target = e.target instanceof Element ? e.target : null;
      if (!root || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || target?.closest(TYPING)) return;
      const key = e.key.toLowerCase();
      let done = false;
      if (e.key === "Enter") {
        // Enter keeps its usual meaning on every other button and link.
        const control = target?.closest("button, a, summary");
        if (control && !(control.getAttribute("role") === "radio" && control.getAttribute("aria-checked") === "true")) return;
        done = press(root.querySelector<HTMLElement>('[data-key="next"]')) || press(root.querySelector<HTMLElement>('[data-key="check"]'));
      } else if (!letters) return;
      else if (e.key === "?") {
        setOpen((o) => !o);
        done = true;
      } else if (key === "h" && props.hints) done = press(root.querySelector<HTMLElement>('[data-key="hint"]'));
      else if (/^[a-z]$/.test(key)) done = press(root.querySelectorAll<HTMLElement>('.choices-list [role="radio"]')[key.charCodeAt(0) - 97]);
      if (done) e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [letters, props.hints]);

  return (
    <div class="shortcut-help stack-xs no-print">
      <div>
        <button type="button" class="btn btn-ghost btn-sm muted" aria-expanded={open} onClick={() => setOpen(!open)}>
          Keyboard shortcuts
        </button>
      </div>
      {open ? (
        <div class="card-subtle stack-xs" data-testid="shortcut-list">
          <ul class="stack-xs" style={{ margin: 0 }}>
            <li><kbd>↑</kbd> <kbd>↓</kbd> Move between answer choices. <kbd>Space</kbd> picks one.</li>
            <li><kbd>Enter</kbd> Check your answer, then go to the next problem.</li>
            <li><kbd>A</kbd> to <kbd>D</kbd> Pick that choice.</li>
            {props.hints ? <li><kbd>H</kbd> Show a hint.</li> : null}
            <li><kbd>?</kbd> Show or hide this list.</li>
          </ul>
          <label class="checkbox-row">
            <input
              type="checkbox"
              checked={letters}
              onChange={() => {
                writeJson(props.store, GLOBAL_KEY, { ...readJson<Record<string, unknown>>(props.store, GLOBAL_KEY, {}), letterKeys: !letters });
                setLetters(!letters);
              }}
            />
            <span>Use the letter and ? shortcuts on this device</span>
          </label>
          <span class="muted">Tests use the arrow keys and Space only.</span>
        </div>
      ) : null}
    </div>
  );
}
