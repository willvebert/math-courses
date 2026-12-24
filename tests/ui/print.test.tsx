/**
 * Print snapshots (preact-render-to-string) for every packet type, plus role gating: answer keys and rubrics
 * render only for staff, and the Study Desk Print menu never offers students a unit-check form.
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { renderToString } from "preact-render-to-string";
import { afterEach, describe, expect, it } from "vitest";
import { emptySyncStateV2, type CourseModule } from "@vdm/contracts";
import mockAlgebra from "../fixtures/fixture-algebra/index.ts";
import mockTestPrep from "../fixtures/fixture-testprep/index.ts";
import { computeAccess, skillIndex } from "../../packages/core/learn/progress.ts";
import { emptyBootstrapCache } from "../../packages/core/sync/client.ts";
import { buildFormPacket, buildGuidedNotes, buildPracticeSheet } from "../../packages/core/print/packets.ts";
import {
  CallSheetView,
  FormPacketView,
  FRQBookletView,
  GuidedNotesView,
  PortfolioView,
  PracticeSheetView,
  WallRoadmapView
} from "../../packages/core/print/PrintSheets.tsx";
import { PrintMenu } from "../../packages/core/app/study/PrintMenu.tsx";
import type { CourseData } from "../../packages/core/app/course-data.ts";

const NOW = Date.UTC(2026, 11, 1, 12);
afterEach(() => cleanup());

function ctx(mod: CourseModule, role: "student" | "tutor" = "tutor") {
  const state = emptySyncStateV2();
  return { state, access: computeAccess(mod.config, role, emptyBootstrapCache(), state) };
}

const html = (vnode: preact.VNode) => renderToString(vnode);

describe("print packets", () => {
  it("Form A with Part A/B headers and the spiral tail; key only for staff", () => {
    const { state, access } = ctx(mockAlgebra);
    const a = mockAlgebra.config.assessments.find((x) => x.id === "U2")!;
    const packet = buildFormPacket({ module: mockAlgebra, assessment: a, form: "A", state, access, now: NOW });
    expect(packet.items.length).toBe(8);
    expect(packet.sections.map((s) => [s.id, s.calculator, s.items.length])).toEqual([
      ["PA", "none", 3],
      ["PB", "all", 5]
    ]);
    expect(packet.items.filter((i) => i.spiral).length).toBe(2);
    const staff = html(<FormPacketView packet={packet} staff showKey />);
    expect(staff).toContain("Part A · No Calculator");
    expect(staff).not.toContain("No Calculator · No calculator");
    expect(staff).toContain("Spiral Review (Prior Units)");
    expect(staff).toContain("Answer Key (Tutor / Admin Only)");
    expect(html(<FormPacketView packet={packet} staff={false} showKey />)).not.toContain("Answer Key");
    expect(staff).toMatchSnapshot();
  });

  it("Forms A, B and C differ and are reproducible", () => {
    const { state, access } = ctx(mockAlgebra);
    const a = mockAlgebra.config.assessments.find((x) => x.id === "U1")!;
    const sig = (f: string) => buildFormPacket({ module: mockAlgebra, assessment: a, form: f, state, access, now: NOW }).items.map((i) => i.problem.id).join("|");
    expect(new Set([sig("A"), sig("B"), sig("C")]).size).toBe(3);
    expect(sig("B")).toBe(sig("B"));
  });

  it("20-problem practice sheet with a spiral share from prior units", () => {
    const { state, access } = ctx(mockAlgebra);
    const sheet = buildPracticeSheet({ module: mockAlgebra, unitId: "U3", state, access, seed: 4242, now: NOW });
    expect(sheet.items.length).toBe(20);
    // One item per distinct prior skill (U1 + U2 have 4), up to the configured share of 20.
    expect(sheet.items.length - sheet.spiralStart).toBe(Math.min(4, Math.round(20 * mockAlgebra.config.spiral.printSheetSpiralRatio)));
    expect(sheet.items.slice(sheet.spiralStart).every((i) => i.problem.unit !== "U3")).toBe(true);
    expect(sheet.items.every((i) => i.problem.surface === "print")).toBe(true);
    const out = html(<PracticeSheetView sheet={sheet} staff={false} />);
    expect(out).toContain("Sheet #4242");
    expect(out).toMatchSnapshot();
  });

  it("guided notes: prior-unit warm-up then one page per skill", async () => {
    const { state, access } = ctx(mockAlgebra);
    const notes = buildGuidedNotes({ module: mockAlgebra, unitId: "U1", lessons: await mockAlgebra.lessons("U1"), state, access, now: NOW });
    expect(notes.warmUp).toEqual([]);
    expect(notes.skills.map((s) => [s.id, !!s.lesson])).toEqual([
      ["M1.S1", false],
      ["M1.S2", true]
    ]);
    const u2 = buildGuidedNotes({ module: mockAlgebra, unitId: "U2", lessons: {}, state, access, now: NOW });
    expect(u2.warmUp.length).toBe(2);
    expect(html(<GuidedNotesView notes={notes} />)).toMatchSnapshot();
  });

  it("FRQ booklet; the rubric prints for staff only", async () => {
    const [packet] = await mockTestPrep.frqPackets!();
    const staff = html(<FRQBookletView packet={packet!} staff showRubric />);
    expect(staff).toContain("Scoring Rubric (Tutor / Admin Only)");
    expect(html(<FRQBookletView packet={packet!} staff={false} showRubric />)).not.toContain("Scoring Rubric");
    expect(staff).toMatchSnapshot();
  });

  it("roadmap, call sheet and portfolio", () => {
    const state = emptySyncStateV2();
    expect(html(<WallRoadmapView config={mockTestPrep.config} state={state} />)).toMatchSnapshot();
    expect(
      html(
        <CallSheetView
          data={{ courseTitle: "Mock Algebra", studentName: "<b>Ava</b>", weeklyGoal: "Finish U2", pins: [{ label: "M2.S1 (seed 7)", note: "Why negative?" }], tuneUps: [{ skillId: "M1.S1", title: "One-Step" }], recentChecks: [{ label: "U1", score: "5/6" }] }}
        />
      )
    ).toMatchSnapshot();
    const portfolio = html(<PortfolioView data={{ courseTitle: "Mock Algebra", studentName: "Ava", totalSkills: 6, proficient: 2, verified: 1, rows: [{ assessment: "U1 Unit Check", form: "A", score: "5 / 6", pct: "83%", date: "Dec 1, 2026" }] }} />);
    expect(portfolio).toContain("Verified Mastered: 1 / 6");
    expect(portfolio).toMatchSnapshot();
  });

  it("escapes user-written strings and prints only neutral colors", () => {
    const out = html(<CallSheetView data={{ courseTitle: "C", studentName: "<script>x</script>", weeklyGoal: "", pins: [], tuneUps: [], recentChecks: [] }} />);
    expect(out).not.toContain("<script>");
    expect(out).toContain("&lt;script>");
    expect(out).not.toMatch(/#[0-9a-f]{3,6}\b/i);
  });
});

describe("Study Desk Print menu", () => {
  function data(mod: CourseModule, role: "student" | "tutor"): CourseData {
    const { state, access } = ctx(mod, role);
    return { state, boot: emptyBootstrapCache(), meta: { currentUnit: "U1" } as CourseData["meta"], access, skills: skillIndex(mod.config) };
  }

  it("students get practice sheets, notes, roadmap and FRQ Form A; no unit-check forms or keys", async () => {
    render(<PrintMenu module={mockTestPrep} data={data(mockTestPrep, "student")} unitId="U0" staff={false} now={() => NOW} />);
    expect(screen.queryByTestId("print-staff")).toBeNull();
    expect(await screen.findByText(/Free-Response Booklet \(Form A\)/)).toBeTruthy();
    fireEvent.click(screen.getByText("Practice Sheet"));
    const preview = await screen.findByTestId("print-preview");
    expect(preview.querySelector("[data-testid=print-practice]")).toBeTruthy();
    expect(preview.textContent).not.toContain("Answer Key");
    await waitFor(() => expect(document.body.classList.contains("is-printing-sheet")).toBe(true));
    fireEvent.click(screen.getByText("Close"));
    expect(document.body.classList.contains("is-printing-sheet")).toBe(false);
  });

  it("staff can print Forms A/B/C with the answer key", async () => {
    render(<PrintMenu module={mockAlgebra} data={data(mockAlgebra, "tutor")} unitId="U2" staff now={() => NOW} />);
    fireEvent.change(screen.getByLabelText("Form"), { target: { value: "B" } });
    fireEvent.click(screen.getByLabelText("Include answer key / rubric"));
    fireEvent.click(screen.getByText("Unit 2 Check"));
    const preview = await screen.findByTestId("print-preview");
    expect(preview.textContent).toContain("Form B");
    expect(preview.querySelector("[data-testid=answer-key]")).toBeTruthy();
  });
});
