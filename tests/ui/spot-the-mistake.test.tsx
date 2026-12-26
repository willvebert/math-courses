// @vitest-environment happy-dom
/** "Spot the mistake" activities in every live course: real student work, no giveaways, reasons in mixed order. */
import { cleanup, fireEvent, render, within } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import type { Lesson } from "@vdm/contracts";
import { ErrorDebugger, orderedReasons } from "../../packages/core/lessons/widgets.tsx";

const modules = import.meta.glob("../../courses/{prealgebra,algebra1,geometry,algebra2,sat-math,act-math}/lessons/u*.ts", { eager: true }) as Record<string, Record<string, Record<string, Lesson>>>;
const lessonsOf = (course: string): Lesson[] =>
  Object.entries(modules)
    .filter(([path]) => path.includes(`/${course}/`))
    .flatMap(([, m]) => Object.values(m).flatMap((group) => Object.values(group)))
    .filter((l) => l?.errorDebugger);
const PREALGEBRA = lessonsOf("prealgebra");
const ALGEBRA1 = lessonsOf("algebra1");
const GEOMETRY = lessonsOf("geometry");
const ALGEBRA2 = lessonsOf("algebra2");
const CORE = [...PREALGEBRA, ...ALGEBRA1, ...GEOMETRY, ...ALGEBRA2];
/** Every live course. Add a new course here, and in the glob above, when it goes live. */
const COURSES: [string, Lesson[], number][] = [
  ["prealgebra", PREALGEBRA, 51],
  ["algebra1", ALGEBRA1, 52],
  ["geometry", GEOMETRY, 5],
  ["algebra2", ALGEBRA2, 6],
  ["sat-math", lessonsOf("sat-math"), 56],
  ["act-math", lessonsOf("act-math"), 46]
];
/** Rough length on screen: no dollar signs, braces or LaTeX command names. */
const shownLength = (s: string) => s.replace(/\\[a-zA-Z]+/g, "#").replace(/[${}\\\s]/g, "").length;

afterEach(cleanup);

describe("spot the mistake", () => {
  it.each(COURSES)("%s: every lesson has 3 or more lines of work and exactly 3 different reasons, one correct", (_, lessons, count) => {
    expect(lessons).toHaveLength(count);
    const problems: string[] = [];
    for (const l of lessons) {
      const d = l.errorDebugger;
      if (d.lines.length < 3) problems.push(`${l.id}: only ${d.lines.length} lines of work`);
      if (d.lines.some((x) => !(x.text ?? x.latex ?? "").trim())) problems.push(`${l.id}: an empty line`);
      if (new Set(d.lines.map((x) => x.text ?? x.latex)).size !== d.lines.length) problems.push(`${l.id}: a repeated line`);
      if (new Set(d.reasons.map((r) => r.label)).size !== 3 || d.reasons.length !== 3) problems.push(`${l.id}: ${d.reasons.length} reasons`);
      if (d.reasons.filter((r) => r.correct).length !== 1) problems.push(`${l.id}: not exactly one correct reason`);
    }
    expect(problems).toEqual([]);
  });

  it.each(COURSES)("%s: the length of the correct reason does not give it away", (_, lessons) => {
    const problems: string[] = [];
    let longest = 0;
    for (const l of lessons) {
      const d = l.errorDebugger;
      const right = shownLength(d.reasons.find((r) => r.correct)!.label);
      const wrong = Math.max(...d.reasons.filter((r) => !r.correct).map((r) => shownLength(r.label)));
      if (right > wrong) longest++;
      if (right > wrong * 1.25) problems.push(`${l.id}: the correct reason stands out as the longest`);
    }
    expect(problems).toEqual([]);
    expect(longest, "correct reason is the longest").toBeLessThanOrEqual(Math.ceil(lessons.length / 3));
  });

  it.each(COURSES)("%s: the instructions never name a line or the kind of mistake", (_, lessons) => {
    const bad = lessons.filter((l) => /\bLine \d|loses a solution|without checking/i.test([l.errorDebugger.prompt, ...l.errorDebugger.lines.map((x) => x.text ?? "")].join(" ")));
    expect(bad.map((l) => l.id)).toEqual([]);
  });

  it("never gives away the line or the reason in Prealgebra", () => {
    const problems: string[] = [];
    for (const l of PREALGEBRA) {
      const d = l.errorDebugger;
      if (/\bLine \d/i.test(`${d.title ?? ""} ${d.prompt}`)) problems.push(`${l.id}: the instructions name a line`);
      if (/^Spot the Trap/.test(d.title ?? "")) problems.push(`${l.id}: the title names the mistake`);
      if (d.lines.some((x) => /common trap/i.test(x.text ?? ""))) problems.push(`${l.id}: a line is a label, not work`);
      if (d.reasons.some((r) => /^The mistake is actually|^Every step shown/.test(r.label))) problems.push(`${l.id}: a filler reason`);
    }
    expect(problems).toEqual([]);
  });

  it("never gives away the line or the reason in Algebra 1 and Algebra 2", () => {
    const problems: string[] = [];
    for (const l of [...ALGEBRA1, ...ALGEBRA2]) {
      const d = l.errorDebugger;
      if (d.title !== "Spot the First Mistake") problems.push(`${l.id}: the title is not neutral`);
      if (!d.prompt.endsWith("Find the first line that contains a mistake.")) problems.push(`${l.id}: the instructions are not neutral`);
      if (/\bLine \d/i.test(d.prompt)) problems.push(`${l.id}: the instructions name a line`);
    }
    expect(problems).toEqual([]);
  });

  it("puts the Algebra 1 mistake on different lines", () => {
    const counts = new Map<number, number>();
    for (const l of ALGEBRA1) counts.set(l.errorDebugger.errorLineIndex, (counts.get(l.errorDebugger.errorLineIndex) ?? 0) + 1);
    expect(counts.size).toBeGreaterThanOrEqual(4);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(ALGEBRA1.length * 0.65);
  });

  it("spreads the correct reason over all three places", () => {
    const places = [0, 0, 0];
    for (const l of CORE) {
      const at = orderedReasons(l.errorDebugger).findIndex((r) => r.correct);
      places[at] = (places[at] ?? 0) + 1;
    }
    for (const n of places) expect(n, places.join(" / ")).toBeGreaterThanOrEqual(Math.floor(CORE.length / 4));
  });

  it("does not call a line after the mistake valid", () => {
    const d = PREALGEBRA.find((l) => l.id === "U4.S1")!.errorDebugger;
    const { container } = render(<ErrorDebugger widget={d} />);
    const view = within(container as HTMLElement);
    fireEvent.click(view.getByText("Line 3").closest("button")!);
    expect(view.getByRole("status").textContent).toMatch(/An earlier line already has a mistake/);
    fireEvent.click(view.getByText("Line 1").closest("button")!);
    expect(view.getByRole("status").textContent).toMatch(/Line 1 is valid/);
  });
});
