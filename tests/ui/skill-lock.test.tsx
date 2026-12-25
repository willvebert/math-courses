/** SAT lesson 9.4 stays closed inside an open Unit 9 until Units 2, 5 and 7 are done. */
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type AttemptSummary, type SyncStateV2 } from "@vdm/contracts";
import { newSkillProgress } from "@vdm/math-kernel";
import act from "../../courses/act-math/index.ts";
import sat from "../../courses/sat-math/index.ts";
import { nextStep } from "../../packages/core/app/study/next-step.ts";
import { UnitMap } from "../../packages/core/app/study/UnitMap.tsx";
import { computeAccess, unlockedCandidates } from "../../packages/core/learn/progress.ts";
import { isSkillOpen, lockedSkills } from "../../packages/core/learn/skill-lock.ts";
import { buildGuidedNotes, buildPracticeSheet } from "../../packages/core/print/packets.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";

const NOW = Date.UTC(2026, 11, 24, 15);
const CAPSTONE = "U9.S4";
const passed = (id: string): AttemptSummary => ({ id: `a_${id}`, assessmentId: id, form: "A", mode: "standard", pct: 0.95, passedGate: true, createdAt: NOW - 1000 });
const accessFor = (done: string[], role: "student" | "tutor" = "student") =>
  computeAccess(sat.config, role, { ...emptyBootstrapCache(), recentAttempts: done.map(passed) }, emptySyncStateV2());
const early = accessFor(["U1", "U8"]);
const ready = accessFor(["U1", "U2", "U5", "U7", "U8"]);

afterEach(cleanup);

describe("SAT 9.4 lock", () => {
  it("opens only when Units 2, 5 and 7 are all done, and the rest of Unit 9 is not affected", () => {
    expect(early.find((a) => a.unitId === "U9")?.unlocked).toBe(true);
    expect(lockedSkills(sat.config, early)).toEqual(new Map([[CAPSTONE, ["U2", "U5", "U7"]]]));
    expect(isSkillOpen(sat.config, early, "U9.S1")).toBe(true);
    for (const missing of ["U2", "U5", "U7"]) {
      const access = accessFor(["U1", "U2", "U5", "U7", "U8"].filter((u) => u !== missing));
      expect(lockedSkills(sat.config, access).get(CAPSTONE)).toEqual([missing]);
      expect(isSkillOpen(sat.config, access, CAPSTONE)).toBe(false);
    }
    expect(isSkillOpen(sat.config, ready, CAPSTONE)).toBe(true);
    expect(isSkillOpen(sat.config, accessFor([], "tutor"), CAPSTONE)).toBe(true);
  });

  it("is greyed out on the unit map with the units left", () => {
    const picked: string[] = [];
    const map = (access: typeof early) => (
      <UnitMap config={sat.config} state={emptySyncStateV2()} access={access} activeSkillId="U9.S1" currentUnit="U9" onSelectSkill={(id) => picked.push(id)} onRecovery={() => undefined} />
    );
    const { container, rerender } = render(map(early));
    const button = () => container.querySelector<HTMLButtonElement>(`[data-skill="${CAPSTONE}"]`)!;
    expect(button().disabled).toBe(true);
    expect(screen.getByText("Opens after you pass Units 2, 5 and 7")).toBeTruthy();
    fireEvent.click(button());
    expect(picked).toEqual([]);
    rerender(map(ready));
    expect(button().disabled).toBe(false);
    expect(button().textContent).not.toContain("Opens after");
    fireEvent.click(button());
    expect(picked).toEqual([CAPSTONE]);
  });

  it("stays out of warm-ups, drills, next steps and printed pages while closed", () => {
    const has = (access: typeof early) => unlockedCandidates(sat.config, access).some((c) => c.skillId === CAPSTONE);
    expect([has(early), has(ready)]).toEqual([false, true]);

    const u9 = sat.config.units.find((u) => u.id === "U9")!;
    const state: SyncStateV2 = { ...emptySyncStateV2(), skills: Object.fromEntries(u9.skills.filter((s) => s.id !== CAPSTONE).map((s) => [s.id, { ...newSkillProgress(), stage: 2 as const }])) };
    expect(nextStep(sat.config, early, state, "U9.S3")).toMatchObject({ kind: "check", unitId: "U9" });
    expect(nextStep(sat.config, ready, state, "U9.S3")).toMatchObject({ kind: "skill", skillId: CAPSTONE });

    const sheet = (access: typeof early) => buildPracticeSheet({ module: sat, unitId: "U9", state, access, seed: 7, now: NOW });
    expect(sheet(early).items).toHaveLength(20);
    expect(sheet(early).items.some((i) => i.problem.skillId === CAPSTONE)).toBe(false);
    expect(sheet(ready).items.some((i) => i.problem.skillId === CAPSTONE)).toBe(true);
    const notes = (access: typeof early) => buildGuidedNotes({ module: sat, unitId: "U9", lessons: {}, state, access, now: NOW }).skills.map((s) => s.id);
    expect(notes(early)).toEqual(["U9.S1", "U9.S2", "U9.S3"]);
    expect(notes(ready)).toContain(CAPSTONE);
  });

  it("leaves the ACT alone", () => {
    const access = computeAccess(act.config, "student", emptyBootstrapCache(), emptySyncStateV2());
    expect(lockedSkills(act.config, access).size).toBe(0);
  });
});
