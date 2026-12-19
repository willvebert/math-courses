/** Every constrained generator retries at most this many times before using its deterministic fallback. */
export const MAX_ATTEMPTS = 100;

/**
 * Bounded rejection sampling (v1 `boundedSample` / Prealgebra `sampleWithGuard`): calls `attempt(i)` until it
 * returns a non-null value, at most `maxAttempts` times, then returns the fallback.
 */
export function boundedSample<T>(
  attempt: (i: number) => T | null | undefined,
  fallback: T | (() => T),
  maxAttempts: number = MAX_ATTEMPTS
): T {
  const limit = Math.max(1, Math.min(MAX_ATTEMPTS, Math.trunc(maxAttempts)));
  for (let i = 0; i < limit; i++) {
    const res = attempt(i);
    if (res !== null && res !== undefined) return res;
  }
  return typeof fallback === "function" ? (fallback as () => T)() : fallback;
}
