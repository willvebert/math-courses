import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { useState } from "preact/hooks";
import { afterEach, describe, expect, it } from "vitest";
import { AnswerTypeSchema, ItemTypeSchema, ProblemObjectSchema, type GradeResult, type ProblemObject } from "@vdm/contracts";
import { FIXTURES } from "../../packages/core/dev/fixtures.ts";
import { MathInput } from "../../packages/core/input/MathInput.tsx";
import { keypadFor, usesMathField } from "../../packages/core/input/keypads.ts";
import { filterSprInput, gradeItem, normalizeMultiOptions, sprPreviewLatex, toggleMulti } from "../../packages/core/items/grade.ts";
import { ITEM_RENDERERS, ItemView, shownStepCount } from "../../packages/core/items/renderers.tsx";
import type { InteractiveProps } from "../../packages/core/items/types.ts";

afterEach(() => cleanup());

const noMathLive = () => Promise.resolve(false);

function Harness(props: { problem: ProblemObject; extra?: Partial<InteractiveProps> }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [struck, setStruck] = useState(new Set<string>());
  return (
    <div>
      <ItemView
        problem={props.problem}
        value={value}
        onChange={setValue}
        onSubmit={() => setResult(gradeItem(props.problem, value))}
        result={result}
        reveal={!!result}
        eliminated={struck}
        onToggleEliminate={(id) => setStruck((s) => new Set(s.has(id) ? [...s].filter((x) => x !== id) : [...s, id]))}
        mathLoader={noMathLive}
        {...props.extra}
      />
      <span data-testid="value">{value}</span>
    </div>
  );
}

describe("Item Renderer Registry", () => {
  it("pairs interactive and print renderers for every item type, and every fixture is a valid ProblemObject", () => {
    for (const t of ItemTypeSchema.options) {
      expect(ITEM_RENDERERS[t]?.type).toBe(t);
      expect(typeof ITEM_RENDERERS[t].renderInteractive).toBe("function");
      expect(typeof ITEM_RENDERERS[t].renderPrint).toBe("function");
      expect(FIXTURES[t], `fixture for ${t}`).toBeDefined();
      expect(ProblemObjectSchema.safeParse(FIXTURES[t]).success).toBe(true);
    }
  });

  it("print renders every type with no controls, numbers the item, and shows the key only on request", () => {
    for (const p of Object.values(FIXTURES)) {
      const plain = render(ITEM_RENDERERS[p.itemType].renderPrint({ problem: p, number: 4 }));
      expect(plain.container.querySelector("button, input, textarea, select")).toBeNull();
      expect(plain.container.textContent).toContain("4.");
      expect(plain.container.querySelector(".print-answer-key")).toBeNull();
      cleanup();
      if (ITEM_RENDERERS[p.itemType].autoGraded) {
        const keyed = render(ITEM_RENDERERS[p.itemType].renderPrint({ problem: p, number: 4, showAnswer: true }));
        expect(keyed.container.querySelector(".print-answer-key"), p.itemType).not.toBeNull();
        cleanup();
      }
    }
  });

  it("choice: select, eliminate, grade and reveal the key", () => {
    render(<Harness problem={FIXTURES.choice!} />);
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.querySelector(".choice-letter")?.textContent)).toEqual(["A", "B", "C", "D"]);
    fireEvent.click(screen.getByLabelText("Eliminate choice C"));
    expect(radios[2]!.className).toContain("choice-eliminated");
    fireEvent.click(radios[0]!);
    expect(radios[0]!.getAttribute("aria-checked")).toBe("true");
  });

  it("choice grading reports the misconception and marks right/wrong after reveal", async () => {
    const p = FIXTURES.choice!;
    expect(gradeItem(p, "A")).toMatchObject({ status: "incorrect", misconceptionTag: "swap_xy" });
    expect(gradeItem(p, "B").status).toBe("correct");
    function Revealed() {
      return <ItemView problem={p} value="A" onChange={() => undefined} reveal />;
    }
    const { container } = render(<Revealed />);
    expect(container.querySelector('[data-choice="A"]')!.className).toContain("choice-wrong");
    expect(container.querySelector('[data-choice="B"]')!.className).toContain("choice-correct");
  });

  it("multi-select: 'none' is exclusive and output keeps option order", () => {
    const opts = normalizeMultiOptions(FIXTURES.multi_select!.multiSelectOptions);
    let v = toggleMulti(opts, "", "10");
    v = toggleMulti(opts, v, "2");
    expect(v).toBe("2, 10");
    expect(toggleMulti(opts, v, "none")).toBe("none");
    expect(toggleMulti(opts, "none", "5")).toBe("5");
    render(<Harness problem={FIXTURES.multi_select!} />);
    for (const n of ["2", "3", "5", "10"]) fireEvent.click(screen.getByRole("button", { name: n }));
    expect(screen.getByTestId("value").textContent).toBe("2, 3, 5, 10");
    expect(gradeItem(FIXTURES.multi_select!, "10, 5, 3, 2").status).toBe("correct");
  });

  it("SAT SPR: Bluebook entry rules and fraction preview", () => {
    expect(filterSprInput("3.5.2")).toBe("3.52");
    expect(filterSprInput("12345678")).toBe("12345");
    expect(filterSprInput("-12345678")).toBe("-12345");
    expect(filterSprInput("1 1/2")).toBe("11/2");
    expect(filterSprInput("7//2$%")).toBe("7/2");
    expect(filterSprInput("4-2")).toBe("42");
    expect(sprPreviewLatex("-7/2")).toBe("-\\frac{7}{2}");
    expect(sprPreviewLatex("7/")).toBeNull();
    render(<Harness problem={FIXTURES.sat_spr!} />);
    const input = screen.getByTestId("answer-input") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "7/2" } });
    expect(document.querySelector(".spr-preview .katex")).not.toBeNull();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(document.querySelector(".item-live > [data-status]")?.getAttribute("data-status")).toBe("correct");
  });

  it("free response: falls back to a plain field when MathLive is unavailable and grades on Enter", async () => {
    render(<Harness problem={FIXTURES.free_response!} />);
    const input = await screen.findByTestId("answer-input");
    fireEvent.input(input, { target: { value: "6 + 2x" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(document.querySelector(".item-live > [data-status]")?.getAttribute("data-status")).toBe("correct");
  });

  it("shared stimulus shows the stimulus in a collapsible drawer above the response", () => {
    const { container } = render(<Harness problem={FIXTURES.shared_stimulus!} />);
    const drawer = container.querySelector("details.stimulus-drawer")!;
    expect(drawer.querySelector("summary")?.textContent).toBe("Lemonade Stand");
    expect(drawer.querySelector("table")).not.toBeNull();
  });

  it("step check reveals the faded steps for the current rep and blanks the rest", () => {
    const p = FIXTURES.step_check!;
    expect([0, 1, 2].map((r) => shownStepCount(p, r))).toEqual([2, 1, 0]);
    const { container, rerender } = render(<ItemView problem={p} value="" onChange={() => undefined} fadeRep={0} mathLoader={noMathLive} />);
    expect(container.querySelectorAll(".worked-step").length).toBe(2);
    expect(container.textContent).toContain("Finish the last step");
    rerender(<ItemView problem={p} value="" onChange={() => undefined} fadeRep={2} mathLoader={noMathLive} />);
    expect(container.querySelectorAll(".worked-step").length).toBe(0);
  });

  it("typed FRQ is not auto-graded and collects free text", () => {
    expect(ITEM_RENDERERS.typed_frq.autoGraded).toBe(false);
    render(<Harness problem={FIXTURES.typed_frq!} />);
    fireEvent.input(screen.getByTestId("frq-input"), { target: { value: "Because no number times 0 gives a." } });
    expect(screen.getByTestId("value").textContent).toContain("no number");
  });
});

describe("Math input and keypads", () => {
  it("has a keypad for every answer type and uses MathLive only for structured answers", () => {
    for (const t of AnswerTypeSchema.options) expect(keypadFor(t).main.length).toBe(16);
    expect(usesMathField("expression")).toBe(true);
    expect(usesMathField("sat_spr")).toBe(false);
    expect(keypadFor("interval").extra.map((k) => k.label)).toContain("∞");
  });

  it("keypad edits the plain field at the caret and submits", () => {
    let submitted = 0;
    function Box() {
      const [v, setV] = useState("");
      return (
        <>
          <MathInput answerType="integer" value={v} onChange={setV} onSubmit={() => submitted++} showKeypad />
          <span data-testid="v">{v}</span>
        </>
      );
    }
    render(<Box />);
    for (const k of ["1", "2", "Backspace", "7", "Minus"]) fireEvent.click(screen.getByRole("button", { name: k }));
    expect(screen.getByTestId("v").textContent).toBe("17-");
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(submitted).toBe(1);
  });

  it("drives a math-field element through the keypad when MathLive loads", async () => {
    class FakeField extends HTMLElement {
      value = "";
      mathVirtualKeyboardPolicy = "";
      commands: unknown[] = [];
      executeCommand(cmd: unknown) {
        this.commands.push(cmd);
        if (Array.isArray(cmd) && cmd[0] === "insert") this.value += String(cmd[1]);
        return true;
      }
    }
    if (!customElements.get("math-field")) customElements.define("math-field", FakeField);
    const seen: string[] = [];
    render(<MathInput answerType="expression" value="" onChange={(v) => seen.push(v)} showKeypad loader={() => Promise.resolve(true)} />);
    await waitFor(() => expect(document.querySelector("math-field")).not.toBeNull());
    const mf = document.querySelector("math-field") as unknown as FakeField;
    expect(mf.mathVirtualKeyboardPolicy).toBe("manual");
    fireEvent.click(screen.getByRole("button", { name: "Fraction" }));
    expect(mf.commands[0]).toEqual(["insert", "\\frac{#@}{#0}", { focus: true, selectionMode: "placeholder" }]);
    expect(seen.at(-1)).toBe("\\frac{#@}{#0}");
  });
});

describe("right and wrong in words", () => {
  const p = FIXTURES.choice!;
  const right = p.choices!.find((c) => c.isCorrect)!;
  const wrong = p.choices!.find((c) => !c.isCorrect)!;
  const marks = (value: string, reveal: boolean) => {
    const { container } = render(<ItemView problem={p} value={value} onChange={() => undefined} reveal={reveal} locked={reveal} result={null} mathLoader={noMathLive} />);
    return Object.fromEntries([...container.querySelectorAll(".choice-mark")].map((m) => [m.closest("[data-choice]")!.getAttribute("data-choice"), m.textContent]));
  };
  it("names the correct answer and a wrong pick once the answer is shown, and nothing before", () => {
    expect(marks(wrong.id, false)).toEqual({});
    cleanup();
    expect(marks(wrong.id, true)).toEqual({ [right.id]: "✓ Correct answer", [wrong.id]: "✗ Your answer" });
    cleanup();
    expect(marks(right.id, true)).toEqual({ [right.id]: "✓ Correct answer" });
  });
});
