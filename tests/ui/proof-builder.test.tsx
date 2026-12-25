/** Building a proof by tap and by keyboard, what practice shows, and what test review and paper show. */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/preact";
import { useState } from "preact/hooks";
import { afterEach, describe, expect, it } from "vitest";
import type { GradeResult } from "@vdm/contracts";
import { SAMPLE_PROOF as P } from "../../packages/core/dev/geometry-samples.ts";
import { ReviewItem } from "../../packages/core/app/review/ReviewItem.tsx";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { AnswerKey } from "../../packages/core/items/parts.tsx";
import { ITEM_RENDERERS, ItemView } from "../../packages/core/items/renderers.tsx";
import type { InteractiveProps } from "../../packages/core/items/types.ts";

afterEach(() => cleanup());

function Harness(props: { start?: string; extra?: Partial<InteractiveProps> }) {
  const [value, setValue] = useState(props.start ?? "");
  const [result, setResult] = useState<GradeResult | null>(null);
  return (
    <div>
      <ItemView problem={P} value={value} onChange={(v) => { setValue(v); setResult(null); }} result={result} reveal={result?.status === "correct"} {...props.extra} />
      <button type="button" onClick={() => setResult(gradeItem(P, value))}>Check</button>
      <span data-testid="value">{value}</span>
    </div>
  );
}
const value = () => screen.getByTestId("value").textContent;
const slot = (line: number, kind: string) => document.querySelector<HTMLElement>(`[data-slot="${line - 1}-${kind}"]`)!;
const option = (id: string) => document.querySelector<HTMLElement>(`[data-option="${id}"]`)!;
const line = (n: number) => document.querySelector<HTMLElement>(`[data-line="${n}"]`)!;
const check = () => fireEvent.click(screen.getByRole("button", { name: "Check" }));

describe("ProofBuilder", () => {
  it("builds a whole proof by tapping: the reason list opens after the statement, and a new line opens its list", () => {
    render(<Harness />);
    expect(document.querySelectorAll("[data-line]").length).toBe(1);
    fireEvent.click(slot(1, "statement"));
    P.proof!.answer.forEach((l, i) => {
      if (i > 0) fireEvent.click(screen.getByRole("button", { name: "+ Add a line" }));
      fireEvent.click(option(l.statement));
      fireEvent.click(option(l.reason));
    });
    expect(value()).toBe(P.answer.canonical);
    check();
    expect(document.body.textContent).toContain("Every line is supported");
    expect(document.querySelectorAll(".proof-mark.is-right").length).toBe(5);
  });

  it("works by keyboard: arrows move, Enter chooses, Escape closes, and focus is never lost", () => {
    render(<Harness />);
    fireEvent.click(slot(1, "statement"));
    expect(document.activeElement).toBe(option("s1"));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(option("s2"));
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(value()).toMatch(/^s2:/);
    expect((document.activeElement as HTMLElement).dataset.option).toMatch(/^r/);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(slot(1, "reason"));
    expect(document.querySelector(".proof-options")).toBeNull();
  });

  it("moves and removes lines, and says so", () => {
    render(<Harness start="s1:r2;s2:r1;s7:r1" />);
    fireEvent.click(slot(2, "statement"));
    fireEvent.click(within(line(2)).getByRole("button", { name: /Move up/ }));
    expect(value()).toBe("s2:r1;s1:r2;s7:r1");
    expect(document.body.textContent).toContain("Line 2 is now line 1.");
    expect(line(1).contains(document.activeElement)).toBe(true);
    fireEvent.click(within(line(1)).getByRole("button", { name: /Remove/ }));
    expect(value()).toBe("s1:r2;s7:r1");
    expect(document.querySelectorAll("[data-line]").length).toBe(2);
  });

  it("marks the first line without support and leaves the later ones unchecked while the student can still fix it", () => {
    render(<Harness start="s2:r1;s1:r7;s7:r1;s4:r6;s5:r5" />);
    check();
    expect(line(1).textContent).toContain("✓ Supported");
    expect(line(2).textContent).toContain("✗ First line without support");
    expect(line(3).textContent).toContain("Not checked yet");
    expect(document.body.textContent).toContain("Look at line 2.");
  });

  it("shows the line count only when practice asks for it", () => {
    const { unmount } = render(<Harness extra={{ showLineCount: true }} />);
    expect(screen.getByTestId("proof-line-count").textContent).toBe("This proof can be done in 5 lines.");
    expect(document.querySelectorAll("[data-line]").length).toBe(5);
    unmount();
    render(<Harness />);
    expect(screen.queryByTestId("proof-line-count")).toBeNull();
  });

  it("a test shows no marks and no count; its review shows the credit, every line and one complete proof", () => {
    const { unmount } = render(<Harness start="s2:r1;s1:r2" />);
    expect(document.querySelector(".proof-mark")).toBeNull();
    unmount();
    render(<ReviewItem problem={P} submitted={{ answer: "s2:r1;s1:r2;s4:r5;s5:r5", ok: false, tag: "", credit: 0.3333, ms: 1000, err: "" }} />);
    expect(document.body.textContent).not.toContain("of the credit");
    fireEvent.click(screen.getByRole("button", { name: /Reveal/ }));
    const text = document.body.textContent ?? "";
    expect(text).toContain("⅓ of the credit");
    expect(line(3).textContent).toContain("First line without support");
    expect(line(4).textContent).toContain("No support");
    expect(text).toContain("One complete proof");
    expect(text).not.toContain("s2:r1");
    expect(slot(1, "statement").hasAttribute("disabled")).toBe(true);
  });

  it("prints both lists and the same ten blank lines for every proof, with no controls", () => {
    render(<>{ITEM_RENDERERS.proof_builder.renderPrint({ problem: P, number: 1 })}</>);
    expect(document.querySelectorAll(".print-proof tbody tr").length).toBe(10);
    expect(document.querySelectorAll(".print-proof-lists li").length).toBe(14);
    expect(document.querySelector("button, input")).toBeNull();
    cleanup();
    render(<AnswerKey problem={P} />);
    expect(document.querySelectorAll(".proof-answer tbody tr").length).toBe(5);
  });
});
