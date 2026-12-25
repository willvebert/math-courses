/**
 * Keeps a keyboard or screen-reader user's place. When the button they just pressed disappears, the browser drops them
 * at the top of the page; these helpers move them to what comes next instead. Scrolling is left alone.
 */
import type { RefObject } from "preact";
import { useEffect, useRef } from "preact/hooks";

/** Until the student does something there is no place to keep, so a page that is still loading never takes the focus. */
let started = false;
if (typeof document !== "undefined") for (const type of ["keydown", "pointerdown", "click", "focusin"]) document.addEventListener(type, () => (started = true), { capture: true, once: true });

/** True when nothing useful has the focus: the focused control was removed or switched off. */
export function focusLost(): boolean {
  if (!started) return false;
  const el = document.activeElement;
  return !el || el === document.body || el.hasAttribute("disabled");
}

export function focusOn(el: Element | null | undefined): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (!el.matches("a[href], button, input, select, textarea, summary, [tabindex]")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return true;
}

/**
 * After `keys` change (never on the first draw), if the focus was lost, moves it to the first match of `targets`
 * inside `root`, or to `root` itself.
 */
export function useKeepPlace(root: RefObject<HTMLElement>, keys: readonly unknown[], targets: readonly string[] = []): void {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!root.current || !focusLost()) return;
    const hit = targets.map((t) => root.current!.querySelector(t)).find((el) => el && !el.hasAttribute("disabled"));
    focusOn(hit ?? root.current);
  }, [...keys]);
}

/**
 * The safety net for every other button that removes itself (lab steps, "Reveal", "Retake"): a moment after the click,
 * if no screen has claimed the focus, it goes to the nearest box that still holds the student's place.
 */
export function useCatchLostFocus(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      const control = e.target instanceof Element ? e.target.closest("button, a, summary") : null;
      const around: Element[] = [];
      for (let el = control?.parentElement; el && el !== document.body; el = el.parentElement) around.push(el);
      if (around.length > 0) timer = setTimeout(() => focusLost() && focusOn(around.find((el) => el.isConnected && el.closest("main"))), 120);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
}

/** Left / Right (and Home / End) move between the tabs of a `role="tablist"`. */
export function onTabListKeys(e: KeyboardEvent): void {
  const list = e.currentTarget as HTMLElement;
  moveAmong(e, [...list.querySelectorAll<HTMLElement>('[role="tab"]')], ["ArrowLeft"], ["ArrowRight"]);
}

/** The arrow keys move between answer choices. Space or Enter picks one, so moving never changes an answer. */
export function onChoiceKeys(e: KeyboardEvent): void {
  const list = e.currentTarget as HTMLElement;
  if (!(e.target as Element).closest('[role="radio"]')) return;
  moveAmong(e, [...list.querySelectorAll<HTMLElement>('[role="radio"]:not([disabled])')], ["ArrowUp", "ArrowLeft"], ["ArrowDown", "ArrowRight"]);
}

function moveAmong(e: KeyboardEvent, items: HTMLElement[], back: string[], forward: string[]): void {
  if (e.altKey || e.ctrlKey || e.metaKey || items.length === 0) return;
  const at = items.indexOf(document.activeElement as HTMLElement);
  const to = back.includes(e.key) ? at - 1 : forward.includes(e.key) ? at + 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
  if (to === null) return;
  e.preventDefault();
  items[(to + items.length) % items.length]!.focus();
}
