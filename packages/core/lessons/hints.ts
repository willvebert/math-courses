/**
 * Productive-struggle guardrail (spec §4F): Hint 1 and the word-problem breakdown are always open; Hint 2 and the
 * Full Solution unlock after a 15-second pause, a first submitted attempt, or "I'm stuck".
 */
import { useEffect, useState } from "preact/hooks";

export const HINT_GUARD_MS = 15_000;

export interface HintGate {
  /** True once Hint 2 / Full Solution may be shown. */
  open: boolean;
  /** Seconds left on the pause, for the button label. */
  secondsLeft: number;
  markAttempt(): void;
  imStuck(): void;
}

export function useHintGate(resetKey: unknown, now: () => number = Date.now): HintGate {
  const [start, setStart] = useState(now);
  const [unlocked, setUnlocked] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setStart(now());
    setUnlocked(false);
  }, [resetKey]);
  const elapsed = now() - start;
  const open = unlocked || elapsed >= HINT_GUARD_MS;
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setTick((n) => n + 1), 1000);
    return () => clearTimeout(t);
  }, [open, tick, start]);
  return {
    open,
    secondsLeft: open ? 0 : Math.ceil((HINT_GUARD_MS - elapsed) / 1000),
    markAttempt: () => setUnlocked(true),
    imStuck: () => setUnlocked(true)
  };
}
