/** Phase D gate: attempt plan, pace plan, timing ladder and the skill-frontier diagnostic (spec 06 §5, §9; spec 04 §2–4). */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createRng } from "@vdm/math-kernel";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { PACE_CHECKPOINTS, attemptPlan, budgetSeconds, chooseGuesses, nextLadderStage } from "../../courses/act-math/attempt-plan.ts";
import { ANCHORS, DIAG_MAX_ITEMS, EXTRA_GEOMETRY, nextProbe, recordResult, runDiagnostic, startDiagnostic, staticProbeOrder, summarize } from "../../courses/act-math/diagnostic.ts";

describe("attempt plan (04 §2)", () => {
  it("matches the worked example: target raw 25, accuracy 0.85 -> attempt 25, guess 16, about 109 seconds each", () => {
    const p = attemptPlan(25, 0.85);
    expect(p).toMatchObject({ kind: "plan", attempt: 25, guess: 16, secondsEach: 109 });
  });
  it("attempts everything when the plan needs every question, and builds first at or below a blind guess", () => {
    expect(attemptPlan(41, 0.9).kind).toBe("all");
    expect(attemptPlan(36, 0.95)).toMatchObject({ kind: "plan", attempt: 37, guess: 4 });
    expect(attemptPlan(25, 0.25).kind).toBe("build-first");
    expect(attemptPlan(25, 0.1).kind).toBe("build-first");
  });
  it("never attempts a negative or oversized count and always attempts + guess = 41", () => {
    for (let r = 0; r <= 41; r++) for (const a of [0.3, 0.5, 0.7, 0.85, 0.95, 1]) {
      const p = attemptPlan(r, a);
      expect(p.attempt).toBeGreaterThanOrEqual(0);
      expect(p.attempt).toBeLessThanOrEqual(41);
      expect(p.attempt + p.guess).toBe(41);
    }
  });
  it("is monotone: a higher target never asks for fewer attempts", () => {
    for (const a of [0.5, 0.8, 0.95]) {
      let prev = -1;
      for (let r = 0; r <= 41; r++) { const k = attemptPlan(r, a).attempt; expect(k).toBeGreaterThanOrEqual(prev); prev = k; }
    }
  });
  it("guesses the late questions in the weakest categories first", () => {
    const items = Array.from({ length: 41 }, (_, i) => ({ index: i + 1, category: i % 2 ? "G" : "A" }));
    const g = chooseGuesses(items, { A: 0.9, G: 0.3 }, 5);
    expect(g).toHaveLength(5);
    for (const i of g) expect(items[i - 1]!.category).toBe("G");
    expect(Math.max(...g)).toBe(40);
  });
});

describe("pace plan (04 §3)", () => {
  it("budgets 50 / 65 / 80 seconds by position and scales by the time multiplier", () => {
    expect([budgetSeconds(1), budgetSeconds(14), budgetSeconds(15), budgetSeconds(28), budgetSeconds(29), budgetSeconds(45)]).toEqual([50, 50, 65, 65, 80, 80]);
    expect(budgetSeconds(30, 1.5)).toBe(120);
    expect(14 * 50 + 14 * 65 + 17 * 80).toBe(2970);
    expect(PACE_CHECKPOINTS.map((c) => c.minutes)).toEqual([12, 30, 43, 50]);
  });
});

describe("timing ladder (04 §4)", () => {
  const right = (n: number, wrong = 0) => [...Array(wrong).fill(false), ...Array(n - wrong).fill(true)] as boolean[];
  it("moves from untimed to soft timer at 80% over the last 10 items", () => {
    expect(nextLadderStage(0, { recentCorrect: right(10, 2), recentSeconds: [], budget: 60 })).toEqual({ stage: 1, moved: true });
    expect(nextLadderStage(0, { recentCorrect: right(10, 3), recentSeconds: [], budget: 60 }).moved).toBe(false);
    expect(nextLadderStage(0, { recentCorrect: right(9), recentSeconds: [], budget: 60 }).moved).toBe(false);
  });
  it("needs both accuracy and speed to leave the soft timer and the hard sprint", () => {
    const fast = Array(10).fill(70);
    expect(nextLadderStage(1, { recentCorrect: right(10, 2), recentSeconds: fast, budget: 60 }).stage).toBe(2); // 70 <= 1.3 * 60
    expect(nextLadderStage(1, { recentCorrect: right(10, 2), recentSeconds: Array(10).fill(90), budget: 60 }).moved).toBe(false);
    expect(nextLadderStage(1, { recentCorrect: right(10, 4), recentSeconds: fast, budget: 60 }).moved).toBe(false);
    expect(nextLadderStage(2, { recentCorrect: right(10, 1), recentSeconds: Array(10).fill(60), budget: 60 }).stage).toBe(3);
    expect(nextLadderStage(2, { recentCorrect: right(10, 1), recentSeconds: fast, budget: 60 }).moved).toBe(false);
  });
  it("never skips a stage, never leaves the mock stage, and honours a hold", () => {
    const perfect = { recentCorrect: right(10), recentSeconds: Array(10).fill(10), budget: 60 };
    expect(nextLadderStage(0, perfect).stage).toBe(1);
    expect(nextLadderStage(3, perfect)).toEqual({ stage: 3, moved: false });
    expect(nextLadderStage(0, perfect, true)).toEqual({ stage: 0, moved: false });
  });
});

describe("skill-frontier diagnostic (06 §5)", () => {
  const idx = new Map(ACT_SKILLS.map((s) => [s.id, s]));
  const CORE = ACT_SKILLS.filter((s) => s.tier === "Core").map((s) => s.id);

  /** Synthetic student: ability theta; a skill is known when its random threshold is below theta and all its prerequisites are known. */
  function student(seed: number, theta: number): Set<string> {
    const rng = createRng(seed);
    const known = new Set<string>();
    for (const s of ACT_SKILLS) if (rng.next() <= theta && s.prereq.every((p) => known.has(p))) known.add(s.id);
    return known;
  }
  const oracle = (known: Set<string>, rng: ReturnType<typeof createRng>) => (id: string) => (known.has(id) ? rng.next() < 0.95 : rng.next() < 0.25);

  it("starts at the four anchors with two items each", () => {
    const st = startDiagnostic();
    const seen: string[] = [];
    for (let i = 0; i < 8; i++) {
      const pr = nextProbe(st)!;
      seen.push(pr.skillId);
      recordResult(st, pr.skillId, true);
    }
    expect(seen).toEqual(ANCHORS.flatMap((a) => [a, a]));
  });
  it("marks a skill known and its prerequisites known on two correct answers; unknown and its dependents on a miss", () => {
    const st = startDiagnostic();
    recordResult(st, "U3.S3", true); recordResult(st, "U3.S3", true);
    expect(st.mark["U3.S3"]).toBe("known");
    for (const p of ["U3.S2", "U2.S2", "U3.S1", "U2.S1", "U1.S1"]) expect(st.mark[p], p).toBe("known");
    const st2 = startDiagnostic();
    recordResult(st2, "U2.S1", false);
    expect(st2.mark["U2.S1"]).toBe("unknown");
    for (const d of ["U2.S2", "U3.S1", "U3.S3"]) expect(st2.mark[d], d).toBe("unknown");
  });
  it("never asks more than 30 items and always terminates, on 300 synthetic students", () => {
    const stats = { agree: 0, total: 0, items: 0 };
    for (let k = 0; k < 300; k++) {
      const known = student(100 + k, 0.1 + (k % 10) * 0.09);
      const rng = createRng(7000 + k);
      const o = oracle(known, rng);
      const r = runDiagnostic((id) => o(id));
      expect(r.asked.length).toBeLessThanOrEqual(DIAG_MAX_ITEMS);
      expect(r.items).toBe(r.asked.length);
      for (const id of CORE) { stats.total++; if ((r.verdicts[id] === "known") === known.has(id)) stats.agree++; }
      stats.items += r.items;
      // Verdicts are consistent with the graph: a known skill has only known prerequisites; a ready skill has all prerequisites known.
      for (const s of ACT_SKILLS) {
        if (r.verdicts[s.id] === "known") for (const p of s.prereq) expect(r.verdicts[p], `${s.id} <- ${p}`).toBe("known");
        if (r.verdicts[s.id] === "ready") for (const p of s.prereq) expect(r.verdicts[p]).toBe("known");
      }
    }
    writeFileSync(process.env.DIAG_OUT ?? "/dev/null", JSON.stringify({ accuracy: stats.agree / stats.total, meanItems: stats.items / 300 }));
    expect(stats.agree / stats.total).toBeGreaterThanOrEqual(0.8);
  });
  it("classifies a perfect student as nearly all known and a zero student as all unknown or ready", () => {
    const all = new Set(ACT_SKILLS.map((s) => s.id));
    const best = runDiagnostic(() => true);
    // 30 items (15 skills) cannot map all 46 skills for a perfect student; the rest surface as "ready", not "unknown".
    expect(best.known.length).toBeGreaterThanOrEqual(24);
    expect(best.frontier.length).toBeGreaterThan(0);
    const none = runDiagnostic(() => false);
    expect(none.known).toEqual([]);
    expect(none.path).toBe("Rescue");
    expect(all.size).toBe(46);
    expect(none.frontier.every((id) => idx.get(id)!.prereq.length === 0)).toBe(true);
  });
  it("suggests a path from the starting raw and the target score", () => {
    const strong = runDiagnostic(() => true, 34);
    expect(strong.startRaw[0]).toBeGreaterThanOrEqual(20);
    expect(strong.path).not.toBe("Rescue");
    const mid = runDiagnostic((id) => idx.get(id)!.tier !== "Core" || id < "U4", 25);
    expect(mid.path).not.toBe("Sharpen");
  });
  it("is deterministic and the static form matches the first probes", () => {
    const a = staticProbeOrder();
    expect(a).toHaveLength(DIAG_MAX_ITEMS + EXTRA_GEOMETRY.length);
    expect(staticProbeOrder()).toEqual(a);
    expect(a.slice(0, 8)).toEqual(ANCHORS.flatMap((x) => [x, x]));
    const st = startDiagnostic();
    recordResult(st, "U1.S1", true, 40); recordResult(st, "U1.S1", true, 60);
    expect(summarize(st).medianSeconds).toBe(50);
  });
});
