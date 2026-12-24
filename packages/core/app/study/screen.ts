/**
 * Study Desk screens in the address bar, so the browser's Back button returns to the last screen instead of leaving
 * the course. Today's Session is the bare `/study` path (its skill is kept in `history.state`); every other screen
 * is a query string: `?tab=lesson&skill=U1.S2`, `?run=recovery&unit=U1`.
 */
export type StudyTab = "today" | "lesson" | "practice" | "formulas";
export type RunKind = "warmup" | "review" | "recovery";

export interface Screen {
  tab: StudyTab;
  skill: string | null;
  run: { kind: RunKind; unitId: string | null } | null;
}

const TABS: readonly string[] = ["today", "lesson", "practice", "formulas"];
const RUNS: readonly string[] = ["warmup", "review", "recovery"];

/** The screen for a query string, or null when it names none (Today's Session, or the caller's default). */
export function parseScreen(search: string): Screen | null {
  const q = new URLSearchParams(search);
  const run = q.get("run");
  if (run && RUNS.includes(run)) return { tab: "practice", skill: q.get("skill"), run: { kind: run as RunKind, unitId: q.get("unit") } };
  const tab = q.get("tab");
  return tab && TABS.includes(tab) ? { tab: tab as StudyTab, skill: q.get("skill"), run: null } : null;
}

export function screenSearch(s: Screen): string {
  if (s.tab === "today") return "";
  const q = new URLSearchParams(s.run ? { run: s.run.kind } : { tab: s.tab });
  if (s.run?.unitId) q.set("unit", s.run.unitId);
  if (s.skill) q.set("skill", s.skill);
  return `?${q.toString()}`;
}

/** Adds the screen to the browser history (or rewrites the current entry); showing the same screen again adds nothing. */
export function recordScreen(s: Screen, opts: { replace?: boolean; fromToday?: boolean } = {}): void {
  const url = location.pathname + screenSearch(s);
  if (url === location.pathname + location.search && savedSkill() === s.skill) return;
  const state = { skill: s.skill, ...(opts.fromToday ? { fromToday: true } : {}) };
  if (opts.replace || url === location.pathname + location.search) history.replaceState(state, "", url);
  else history.pushState(state, "", url);
}

/** True when this entry was opened from Today's Session, so leaving it is one step Back rather than a new entry. */
export function openedFromToday(): boolean {
  return (history.state as { fromToday?: unknown } | null)?.fromToday === true;
}

/** The skill saved with the current history entry (Today's Session keeps it out of the address). */
export function savedSkill(): string | null {
  const s = history.state as { skill?: unknown } | null;
  return typeof s?.skill === "string" ? s.skill : null;
}
