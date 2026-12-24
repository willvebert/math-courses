/**
 * Study Desk screens in the address bar, so the browser's Back button returns to the last screen instead of leaving
 * the course. Today's Session is the bare `/study` path (its skill is kept in `history.state`); every other screen
 * is a query string: `?tab=lesson&skill=U1.S2`, `?run=recovery&unit=U1`. `look` adds a look back at an earlier skill
 * (`U1.S1`, or `prealgebra:U8.S2` in another course) on top of the practice, or the readiness results, it was opened from.
 */
export type StudyTab = "today" | "lesson" | "practice" | "formulas" | "readiness";
export type RunKind = "warmup" | "review" | "recovery";

export interface Screen {
  tab: StudyTab;
  skill: string | null;
  run: { kind: RunKind; unitId: string | null } | null;
  look?: LookRef | null;
}

/** The skill the student is stuck on (or `readiness` for the readiness results), and the link they opened from it. */
export interface LookRef {
  from: string;
  to: string;
}

const TABS: readonly string[] = ["today", "lesson", "practice", "formulas", "readiness"];
const RUNS: readonly string[] = ["warmup", "review", "recovery"];

/** The screen for a query string, or null when it names none (Today's Session, or the caller's default). */
export function parseScreen(search: string): Screen | null {
  const q = new URLSearchParams(search);
  const run = q.get("run");
  const from = q.get("from");
  const to = q.get("look");
  const look = from && to ? { look: { from, to } } : {};
  if (run && RUNS.includes(run)) return { tab: "practice", skill: q.get("skill"), run: { kind: run as RunKind, unitId: q.get("unit") }, ...look };
  const tab = q.get("tab");
  return tab && TABS.includes(tab) ? { tab: tab as StudyTab, skill: q.get("skill"), run: null, ...(tab === "practice" || tab === "readiness" ? look : {}) } : null;
}

export function screenSearch(s: Screen): string {
  if (s.tab === "today") return "";
  const q = new URLSearchParams(s.run ? { run: s.run.kind } : { tab: s.tab });
  if (s.run?.unitId) q.set("unit", s.run.unitId);
  if (s.skill) q.set("skill", s.skill);
  if (s.look) {
    q.set("from", s.look.from);
    q.set("look", s.look.to);
  }
  return `?${q.toString()}`;
}

/** Adds the screen to the browser history (or rewrites the current entry); showing the same screen again adds nothing. */
export function recordScreen(s: Screen, opts: { replace?: boolean; fromToday?: boolean; fromPractice?: boolean } = {}): void {
  const url = location.pathname + screenSearch(s);
  if (url === location.pathname + location.search && savedSkill() === s.skill) return;
  const state = { skill: s.skill, ...(opts.fromToday ? { fromToday: true } : {}), ...(opts.fromPractice ? { fromPractice: true } : {}) };
  if (opts.replace || url === location.pathname + location.search) history.replaceState(state, "", url);
  else history.pushState(state, "", url);
}

/** True when this entry was opened from Today's Session, so leaving it is one step Back rather than a new entry. */
export function openedFromToday(): boolean {
  return (history.state as { fromToday?: unknown } | null)?.fromToday === true;
}

/** True when this look back was opened from the screen just before it, so returning is one step Back. */
export function openedFromPractice(): boolean {
  return (history.state as { fromPractice?: unknown } | null)?.fromPractice === true;
}

/** The skill saved with the current history entry (Today's Session keeps it out of the address). */
export function savedSkill(): string | null {
  const s = history.state as { skill?: unknown } | null;
  return typeof s?.skill === "string" ? s.skill : null;
}
