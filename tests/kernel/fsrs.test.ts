/** Zero-dependency FSRS-6 must track ts-fsrs (reference implementation) step for step. */
import { fsrs } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import { Fsrs, FSRS6_DEFAULT_WEIGHTS, migrateLeitnerToFsrs, newFsrsState, scheduleFsrs, type FsrsRating } from "@vdm/math-kernel";

const DAY = 86_400_000;

describe("FSRS-6 vs ts-fsrs", () => {
  const ours = new Fsrs({ desiredRetention: 0.9 });
  const ref = fsrs({ enable_fuzz: false, request_retention: 0.9 });
  type RefModel = {
    step(args: { memoryState: { difficulty: number; stability: number } | null; rating: number; elapsedDays: number }): { difficulty: number; stability: number };
    nextInterval(m: { difficulty: number; stability: number }, retention: number): number;
  };
  const model = (ref as unknown as { model: RefModel }).model;

  it("uses the same 21 default weights", () => {
    expect(FSRS6_DEFAULT_WEIGHTS).toHaveLength(21);
  });

  const sequences: Array<Array<[FsrsRating, number]>> = [
    [[3, 0], [3, 1], [3, 3], [3, 8], [3, 20]],
    [[1, 0], [1, 0], [3, 1], [2, 2], [4, 5], [1, 12], [3, 1]],
    [[4, 0], [4, 4], [4, 15], [2, 40], [1, 90], [3, 0], [3, 2]],
    [[2, 0], [3, 0], [3, 0], [3, 2], [1, 7], [2, 1], [3, 3], [4, 10]]
  ];

  it.each(sequences.map((s, i) => [i, s] as const))("sequence %i matches memory states and intervals", (_i, seq) => {
    let a: { difficulty: number; stability: number } | null = null;
    let b: { difficulty: number; stability: number } | null = null;
    for (const [rating, elapsed] of seq) {
      a = ours.step(a, elapsed, rating);
      b = model.step({ memoryState: b, rating, elapsedDays: elapsed });
      expect(a.difficulty).toBeCloseTo(b.difficulty, 6);
      expect(a.stability).toBeCloseTo(b.stability, 6);
      expect(ours.nextInterval(a.stability)).toBe(model.nextInterval(b, 0.9));
    }
  });

  it("scheduleFsrs counts reps/lapses and sets dueAt", () => {
    const t0 = Date.UTC(2026, 0, 1);
    let s = scheduleFsrs(newFsrsState(), 3, t0);
    expect(s.reps).toBe(1);
    expect(s.lapses).toBe(0);
    expect(s.dueAt).toBeGreaterThan(t0);
    s = scheduleFsrs(s, 1, t0 + 3 * DAY);
    expect(s.lapses).toBe(1);
    expect(s.dueAt).toBe(t0 + 4 * DAY);
  });

  it("migrates Leitner boxes to growing stability", () => {
    const now = Date.now();
    const st = [0, 1, 2, 3].map((b) => migrateLeitnerToFsrs(b, now).stability);
    expect(st).toEqual([...st].sort((x, y) => x - y));
    expect(migrateLeitnerToFsrs(3, now).stability).toBeGreaterThan(migrateLeitnerToFsrs(0, now).stability);
  });
});
