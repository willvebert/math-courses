// @vitest-environment happy-dom
/** "Spot the mistake" activities in Prealgebra and Algebra 1: real student work, no giveaways, reasons in mixed order. */
import { cleanup, fireEvent, render, within } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import type { Lesson } from "@vdm/contracts";
import { ErrorDebugger, orderedReasons } from "../../packages/core/lessons/widgets.tsx";

const modules = import.meta.glob("../../courses/{prealgebra,algebra1}/lessons/u*.ts", { eager: true }) as Record<string, Record<string, Record<string, Lesson>>>;
const lessonsOf = (course: string): Lesson[] =>
  Object.entries(modules)
    .filter(([path]) => path.includes(`/${course}/`))
    .flatMap(([, m]) => Object.values(m).flatMap((group) => Object.values(group)))
    .filter((l) => l?.errorDebugger);
const PREALGEBRA = lessonsOf("prealgebra");
const CORE = [...PREALGEBRA, ...lessonsOf("algebra1")];

afterEach(cleanup);

describe("spot the mistake", () => {
  it("covers every core lesson", () => {
    expect(PREALGEBRA).toHaveLength(51);
    expect(CORE).toHaveLength(103);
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
