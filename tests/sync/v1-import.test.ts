import { describe, expect, it } from "vitest";
import { migrateSyncState, V1_DEFAULT_INTERVALS_DAYS } from "@vdm/contracts";
import { migrateLeitnerToFsrs } from "@vdm/math-kernel";
import { config as prealgebraConfig } from "../../courses/prealgebra/config.ts";

const DAY = 86_400_000;
const SEEN = 1_700_000_000_000;

/** Shape written by v1 `core/platform-sync.js` for `vdm_state_prealgebra_acct_<userId>_v1`. */
const v1Blob = {
  skills: {
    "U1.S1": { status: 3, reps: 12, correct: 11, bestStreak: 5, leitnerBox: 0, lastSeen: SEEN, lessonDone: true, misconceptions: { sign: 2 } },
    "U1.S2": { status: 2, reps: 6, correct: 4, leitnerBox: 1, lastSeen: SEEN },
    "U1.S3": { status: 1, reps: 3, correct: 3, leitnerBox: 2, lastSeen: SEEN },
    "U1.S4": { status: 3, reps: 20, correct: 19, leitnerBox: 3, lastSeen: SEEN },
    "U1.S5": { status: 0, reps: 0, correct: 0, leitnerBox: 0, lastSeen: 0 }
  },
  dailyLog: { "2026-12-01": { reps: 10, correct: 8, minutes: 12 } },
  pins: [],
  _sync: { revision: 7, updatedAt: SEEN, dirty: false }
};

describe("v1 Prealgebra progress import", () => {
  it("Prealgebra declares the [1, 2, 5, 7] Leitner intervals", () => {
    expect(prealgebraConfig.spiral.v1ImportIntervalsDays).toEqual([1, 2, 5, 7]);
    expect([...V1_DEFAULT_INTERVALS_DAYS]).toEqual([1, 3, 7, 14]);
  });

  it("maps each Leitner box to the [1, 2, 5, 7] day due offset", () => {
    const intervals = prealgebraConfig.spiral.v1ImportIntervalsDays!;
    const s = migrateSyncState(v1Blob, { intervalsDays: intervals });
    expect(s.schemaVersion).toBe(2);
    expect(s.skills["U1.S1"]!.fsrs.dueAt).toBe(SEEN + 1 * DAY);
    expect(s.skills["U1.S2"]!.fsrs.dueAt).toBe(SEEN + 2 * DAY);
    expect(s.skills["U1.S3"]!.fsrs.dueAt).toBe(SEEN + 5 * DAY);
    expect(s.skills["U1.S4"]!.fsrs.dueAt).toBe(SEEN + 7 * DAY);
    expect(s.skills["U1.S4"]!.fsrs.stability).toBe(7);
    expect(s.skills["U1.S5"]!.fsrs.dueAt).toBeNull();
    expect(migrateLeitnerToFsrs(2, SEEN, intervals).dueAt).toBe(SEEN + 5 * DAY);
  });

  it("keeps stages, counters, daily log and misconceptions; v1 'mastered' becomes Proficient, never Verified", () => {
    const s = migrateSyncState(v1Blob, { intervalsDays: [1, 2, 5, 7] });
    expect(s.skills["U1.S1"]).toMatchObject({ stage: 2, reps: 12, correct: 11, bestStreak: 5, lessonDone: true, verifiedAt: null, misconceptions: { sign: 2 } });
    expect(s.skills["U1.S2"]!.stage).toBe(1);
    expect(s.skills["U1.S5"]!.stage).toBe(0);
    expect(s.dailyLog["2026-12-01"]!.reps).toBe(10);
    expect(s._sync.revision).toBe(7);
  });

  it("is idempotent on already-migrated state and defaults to [1, 3, 7, 14] when no intervals are given", () => {
    const once = migrateSyncState(v1Blob, { intervalsDays: [1, 2, 5, 7] });
    expect(migrateSyncState(once, { intervalsDays: [1, 2, 5, 7] })).toEqual(once);
    expect(migrateSyncState(v1Blob).skills["U1.S4"]!.fsrs.dueAt).toBe(SEEN + 14 * DAY);
  });

  it("tolerates garbage input", () => {
    expect(migrateSyncState(null).skills).toEqual({});
    expect(migrateSyncState("x").schemaVersion).toBe(2);
  });
});
