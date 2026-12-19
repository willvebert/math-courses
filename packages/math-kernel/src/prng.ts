/**
 * Deterministic seeding (FNV-1a 32-bit) + Mulberry32 PRNG — a byte-for-byte port of the v1 cartridge engines
 * (`courses/<slug>/engine.js`). `tests/golden/` verifies the streams match v1 exactly.
 *
 * Difference from v1: `hashSeed()` requires an input. v1 fell back to `Date.now()`, which is never allowed
 * in deterministic generation.
 */

export type SeedInput = number | string;

/** Numbers pass through as unsigned 32-bit (0 → 1); anything else is FNV-1a hashed from its string form. */
export function hashSeed(input: SeedInput): number {
  if (typeof input === "number" && Number.isFinite(input)) {
    return input >>> 0 || 1;
  }
  const str = String(input);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

export interface Rng {
  readonly seed: number;
  /** Uniform float in [0, 1). */
  next(): number;
  /** Uniform integer in [min, max] inclusive. */
  int(min: number, max: number): number;
  /** Uniform non-zero integer in [min, max]; bounded to 100 tries, falling back to 1 (v1 SAT/ACT behavior). */
  nonZeroInt(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  weightedPick<T>(entries: ReadonlyArray<{ value: T; weight: number }>): T;
  /** Fisher–Yates on a copy. */
  shuffle<T>(arr: readonly T[]): T[];
}

export function createRng(rawSeed: SeedInput): Rng {
  const seed = hashSeed(rawSeed);
  let state = seed;

  function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    seed,
    next,
    int(min, max) {
      return Math.floor(next() * (max - min + 1)) + min;
    },
    nonZeroInt(min, max) {
      let v = 0;
      let tries = 0;
      do {
        v = Math.floor(next() * (max - min + 1)) + min;
        tries++;
      } while (v === 0 && tries < 100);
      return v || 1;
    },
    pick<T>(arr: readonly T[]): T {
      return arr[Math.floor(next() * arr.length)] as T;
    },
    weightedPick<T>(entries: ReadonlyArray<{ value: T; weight: number }>): T {
      const total = entries.reduce((s, e) => s + e.weight, 0);
      let r = next() * total;
      for (const e of entries) {
        r -= e.weight;
        if (r <= 0) return e.value;
      }
      return (entries[entries.length - 1] as { value: T }).value;
    },
    shuffle<T>(arr: readonly T[]): T[] {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const tmp = copy[i] as T;
        copy[i] = copy[j] as T;
        copy[j] = tmp;
      }
      return copy;
    }
  };
}

/** Deterministic child seed, e.g. `deriveSeed(master, "pool", i)` → `hashSeed("master:pool:i")`. */
export function deriveSeed(...parts: SeedInput[]): number {
  return hashSeed(parts.map(String).join(":"));
}
