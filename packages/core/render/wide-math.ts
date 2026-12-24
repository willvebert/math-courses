/**
 * Math that still does not fit after wrapping (a long fraction, a list of numbers) scrolls inside its own box on phones
 * and tablets. The box is marked `data-wide`, can be reached with the Tab key, and says that it scrolls (`items.css`).
 * Wider screens are left alone.
 */
export const NARROW_SCREEN = "screen and (max-width: 920px)";

/** False without a window (print packets are rendered to text). */
export function isNarrow(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(NARROW_SCREEN).matches;
}

/** Every piece of math on the page listens here, so the browser needs only one listener. */
const listeners = new Set<(narrow: boolean) => void>();
let wasNarrow = false;

export function onNarrowChange(fn: (narrow: boolean) => void): () => void {
  if (listeners.size === 0) {
    wasNarrow = isNarrow();
    window.addEventListener("resize", tellListeners);
  }
  listeners.add(fn);
  // The window may have changed between drawing the math and listening.
  fn(isNarrow());
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) window.removeEventListener("resize", tellListeners);
  };
}

function tellListeners(): void {
  const narrow = isNarrow();
  if (narrow === wasNarrow) return;
  wasNarrow = narrow;
  for (const fn of [...listeners]) fn(narrow);
}

/** Each watched box and the math inside it. One observer serves the whole page. */
const watched = new Map<Element, Set<HTMLElement>>();
let observer: ResizeObserver | null = null;

const isInline = (el: Element) => getComputedStyle(el).display === "inline";

function blockAround(el: HTMLElement): HTMLElement {
  let box: HTMLElement = el;
  while (isInline(box) && box.parentElement) box = box.parentElement;
  return box;
}

function overflows(el: HTMLElement): boolean {
  if (el.hasAttribute("data-wide")) return el.scrollWidth > el.clientWidth + 1;
  const box = blockAround(el);
  const edge = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth - parseFloat(getComputedStyle(box).paddingRight || "0");
  return [...el.querySelectorAll(".base")].some((piece) => piece.getBoundingClientRect().right > edge + 1);
}

/** Marks which side still has hidden math, so the fade shows on that side only. */
function markEdges(el: HTMLElement): void {
  const left = el.scrollLeft > 2;
  const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
  el.setAttribute("data-wide", left && right ? "both" : left ? "left" : "right");
}

const onScroll = (e: Event) => markEdges(e.currentTarget as HTMLElement);

function setWide(el: HTMLElement, wide: boolean): void {
  if (wide) {
    markEdges(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    // Inside a button, the button itself takes the keyboard focus.
    if (el.closest("button")) return;
    el.tabIndex = 0;
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Long math. Scroll sideways to see all of it.");
  } else if (el.hasAttribute("data-wide")) {
    el.removeEventListener("scroll", onScroll);
    for (const name of ["data-wide", "tabindex", "role", "aria-label"]) el.removeAttribute(name);
  }
}

export function fitMath(el: HTMLElement): void {
  setWide(el, isNarrow() && overflows(el));
}

function fitAll(): void {
  for (const group of watched.values()) group.forEach(fitMath);
}

/** Checks the math now and whenever its box changes size (rotation, an opened panel). Returns the cleanup. */
export function watchMath(el: HTMLElement): () => void {
  if (typeof ResizeObserver === "undefined") return () => undefined;
  if (!observer) {
    observer = new ResizeObserver((entries) => entries.forEach((entry) => watched.get(entry.target)?.forEach(fitMath)));
    // Math fonts can arrive after the first check and change every width.
    document.fonts?.addEventListener?.("loadingdone", fitAll);
  }
  const box = blockAround(el);
  const group = watched.get(box) ?? new Set<HTMLElement>();
  group.add(el);
  watched.set(box, group);
  observer.observe(box);
  fitMath(el);
  return () => {
    setWide(el, false);
    group.delete(el);
    if (group.size === 0 && watched.get(box) === group) {
      watched.delete(box);
      observer?.unobserve(box);
    }
  };
}
