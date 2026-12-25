import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProblemObjectSchema, type CourseEngine, type Tool } from "@vdm/contracts";
import { GUIDES, LESSON, REFERENCE, linearProblem, stubEngine } from "../../packages/core/dev/fixtures.ts";
import fixtureAlgebra from "../fixtures/fixture-algebra/index.ts";
import { InlineCheck, generateFresh, promptSignature } from "../../packages/core/lessons/InlineCheck.tsx";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { HINT_GUARD_MS } from "../../packages/core/lessons/hints.ts";
import { resolveTools } from "../../packages/core/tools/resolve.ts";
import { evaluateScientific } from "../../packages/core/tools/ScientificCalc.tsx";
import { ToolBar, ToolsProvider } from "../../packages/core/tools/Tools.tsx";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const noMathLive = () => Promise.resolve(false);

function answerOf(): string {
  const latex = document.querySelector('[data-widget="inline-check"] .problem-latex')?.getAttribute("data-latex") ?? "";
  const m = /^(-?\d+)x \+ (\d+) = (-?\d+)$/.exec(latex);
  if (!m) throw new Error(`unexpected prompt ${latex}`);
  return String((Number(m[3]) - Number(m[2])) / Number(m[1]));
}

describe("InlineCheck", () => {
  it("counts correct reps, reports outcomes and completes", async () => {
    const reps: Array<{ ok: boolean; assisted: boolean }> = [];
    let done = 0;
    render(<InlineCheck engine={stubEngine} courseId="c" skillId="S-LIN" reps={2} mathLoader={noMathLive} onRep={(o) => reps.push({ ok: o.result.status === "correct", assisted: o.assisted })} onComplete={() => done++} />);
    for (let i = 0; i < 2; i++) {
      const input = await screen.findByTestId("answer-input");
      fireEvent.input(input, { target: { value: answerOf() } });
      fireEvent.click(screen.getByRole("button", { name: "Check" }));
      if (i === 0) fireEvent.click(screen.getByRole("button", { name: "Next check →" }));
    }
    expect(screen.getByTestId("inline-progress").textContent).toBe("2 / 2");
    expect(reps).toEqual([{ ok: true, assisted: false }, { ok: true, assisted: false }]);
    expect(done).toBe(1);
  });

  it("flags a rep as helped when a word-problem step with math was opened before that answer, retries included", async () => {
    for (const [step, before, helped] of [[2, true, true], [4, true, true], [3, true, false], [4, false, true], [3, false, false]] as const) {
      const reps: boolean[] = [];
      render(<InlineCheck engine={fixtureAlgebra.engine} courseId="c" skillId="M3.S2" mathLoader={noMathLive} onRep={(o) => reps.push(o.assisted)} />);
      const input = await screen.findByTestId("answer-input");
      const open = () => {
        const d = document.querySelectorAll<HTMLDetailsElement>(".ws-step")[step - 1]!;
        d.open = true;
        fireEvent(d, new Event("toggle"));
      };
      const answer = () => {
        fireEvent.input(input, { target: { value: "9999" } });
        fireEvent.click(screen.getByRole("button", { name: "Check" }));
      };
      if (before) open();
      answer();
      if (!before) {
        open();
        answer();
      }
      expect(reps.at(-1), `step ${step}`).toBe(helped);
      cleanup();
    }
  });

  it("does not count invalid input, and skips recently seen prompts", async () => {
    const reps: unknown[] = [];
    render(<InlineCheck engine={stubEngine} courseId="c" skillId="S-LIN" mathLoader={noMathLive} onRep={(o) => reps.push(o)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Check" }));
    expect(reps).toHaveLength(0);
    const repeat: CourseEngine = { ...stubEngine, generate: (s, seed, o) => (seed % 2 ? stubEngine.generate(s, 1, o) : stubEngine.generate(s, 2, o)) };
    const first = generateFresh(repeat, "c", "S-LIN", 0, []);
    const second = generateFresh(repeat, "c", "S-LIN", 1, [promptSignature(first)]);
    expect(promptSignature(second)).not.toBe(promptSignature(first));
  });

  it("guards Hint 2 and the Full Solution until a pause, an attempt or I'm stuck; the solution leads to a twin", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    const reps: Array<{ assisted: boolean }> = [];
    render(<InlineCheck engine={stubEngine} courseId="c" skillId="S-LIN" mathLoader={noMathLive} onRep={(o) => reps.push({ assisted: o.assisted })} />);
    await act(async () => undefined);
    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(screen.getByText(/More help in/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Full Solution" })).toBeNull();
    act(() => void vi.advanceTimersByTime(HINT_GUARD_MS + 1000));
    expect(screen.getByRole("button", { name: "Hint 2" })).toBeTruthy();
    const before = document.querySelector('[data-widget="inline-check"] .problem-latex')?.getAttribute("data-latex");
    fireEvent.click(screen.getByRole("button", { name: "Full Solution" }));
    expect(screen.getByTestId("full-solution")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try a fresh twin →" }));
    const after = document.querySelector('[data-widget="inline-check"] .problem-latex')?.getAttribute("data-latex");
    expect(after).not.toBe(before);
    expect(screen.queryByTestId("full-solution")).toBeNull();
  });

  it("I'm stuck unlocks more help immediately, and assisted reps are flagged", async () => {
    const reps: Array<{ assisted: boolean }> = [];
    render(<InlineCheck engine={stubEngine} courseId="c" skillId="S-LIN" mathLoader={noMathLive} onRep={(o) => reps.push({ assisted: o.assisted })} />);
    fireEvent.click(await screen.findByRole("button", { name: "Hint" }));
    fireEvent.click(screen.getByRole("button", { name: "I'm stuck" }));
    fireEvent.click(screen.getByRole("button", { name: "Hint 2" }));
    fireEvent.input(screen.getByTestId("answer-input"), { target: { value: answerOf() } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(reps).toEqual([{ assisted: true }]);
  });

  it("runs faded steps on the first reps (2 steps shown, then 1)", async () => {
    render(<InlineCheck engine={stubEngine} courseId="c" skillId="S-FADE" reps={3} mathLoader={noMathLive} />);
    const box = await screen.findByText("Quick Check");
    const card = box.closest('[data-widget="inline-check"]') as HTMLElement;
    expect(card.querySelectorAll(".worked-step").length).toBe(2);
    expect(card.querySelector('[data-item-type="step_check"]')).not.toBeNull();
  });
});

describe("LessonView", () => {
  it("renders the 7 parts in order and the debugger walks line → reason → proof", async () => {
    let completed = 0;
    const { container } = render(<LessonView lesson={LESSON} courseId="c" engine={stubEngine} mathLoader={noMathLive} onComplete={() => completed++} />);
    const text = container.textContent ?? "";
    const order = ["Why It Matters", "Core Intuition", "Key Rule", "Same numbers, different order", "Example 1", "Common Traps", "Error Debugger", "Quick Check"].map((s) => text.indexOf(s));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);

    const dbg = container.querySelector('[data-widget="error-debugger"]') as HTMLElement;
    fireEvent.click(within(dbg).getByText("Line 1").closest("button")!);
    expect(within(dbg).getByRole("status").textContent).toMatch(/Line 1 is valid/);
    expect(within(dbg).queryByText(/Step 2/)).toBeNull();
    fireEvent.click(within(dbg).getByText("Line 2").closest("button")!);
    fireEvent.click(within(dbg).getByText("Subtracted 6 instead of adding 6").closest("button")!);
    expect(within(dbg).getByText(/Prove It/)).toBeTruthy();

    const ex2 = container.querySelectorAll('[data-widget="worked-example"]')[1] as HTMLElement;
    expect(ex2.querySelectorAll(".worked-step").length).toBe(0);
    fireEvent.click(within(ex2).getByRole("button"));
    expect(ex2.querySelectorAll(".worked-step").length).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: /Mark Lesson Complete/ }));
    fireEvent.click(screen.getByRole("button", { name: /Mark Lesson Complete/ }));
    expect(completed).toBe(1);
  });

  it("mounts the lesson's Micro-Lab from the cartridge and cleans it up", async () => {
    const cleanupSpy = vi.fn();
    const lab = { id: "LAB-1", title: "Balance", mount: (el: { nodeType: number }) => ((el as HTMLElement).textContent = "lab mounted", cleanupSpy) };
    const { unmount } = render(<LessonView lesson={{ ...LESSON, microLabId: "LAB-1" }} courseId="c" engine={stubEngine} mathLoader={noMathLive} loadMicroLabs={async () => [lab]} />);
    expect(await screen.findByText("lab mounted")).toBeTruthy();
    unmount();
    expect(cleanupSpy).toHaveBeenCalledOnce();
  });
});

describe("Tools", () => {
  const config = { defaultTools: ["scientific" as const], desmosGuides: GUIDES };
  const study = linearProblem(1);
  const drill = { ...study, surface: "drill" as const, allowedTools: [] };

  it("resolves tools by mode: drill never, assessment sections are authoritative, tips only outside assessments", () => {
    expect(resolveTools({ problem: drill, config }).tools).toEqual([]);
    expect(resolveTools({ problem: { ...study, surface: "drill" }, config }).tools).toEqual([]);
    expect(resolveTools({ problem: study, config })).toEqual({ tools: ["desmos", "scientific", "reference-sheet"], showTips: true, isAssessment: false });
    expect(resolveTools({ problem: { ...study, allowedTools: [] }, config }).tools).toEqual(["scientific"]);
    const noCalc = resolveTools({ problem: study, config, assessment: { section: { allowedTools: [] } } });
    expect(noCalc.tools).toEqual([]);
    const calc = resolveTools({ problem: study, config, assessment: { section: { allowedTools: ["desmos"] } } });
    expect(calc).toEqual({ tools: ["desmos"], showTips: false, isAssessment: true });
  });

  it("scientific calculator honours angle mode without eval", () => {
    expect(evaluateScientific("sin(30)", "deg")).toBeCloseTo(0.5);
    expect(evaluateScientific("2pi", "rad")).toBeCloseTo(2 * Math.PI);
    expect(evaluateScientific("sqrt(16)+10^(2)", "deg")).toBe(104);
    let v: number;
    try {
      v = evaluateScientific("alert(1)", "deg");
    } catch {
      v = NaN;
    }
    expect(Number.isFinite(v)).toBe(false);
  });

  function Host(props: { tools: Parameters<typeof resolveTools>[0]; online?: boolean }) {
    return (
      <ToolsProvider desmosUrl="https://www.desmos.com/testing/collegeboard/graphing" guides={GUIDES} referenceSheet={REFERENCE} isOnline={() => props.online ?? true}>
        <ToolBar resolved={resolveTools(props.tools)} />
      </ToolsProvider>
    );
  }

  it("keeps one Desmos iframe alive across tab switches; Tips & Tricks only in practice", async () => {
    render(<Host tools={{ problem: study, config }} />);
    const drawer = screen.getByTestId("calc-drawer");
    expect(drawer.className).toContain("hidden");
    expect(drawer.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Desmos Calculator" }));
    const frame = drawer.querySelector("iframe#desmos-frame") as HTMLIFrameElement;
    expect(frame.getAttribute("src")).toBe("https://www.desmos.com/testing/collegeboard/graphing");
    fireEvent.click(within(drawer).getByRole("button", { name: "Tips & Tricks" }));
    expect(screen.getByTestId("tips-pane").textContent).toContain("Intersect two lines");
    fireEvent.click(within(drawer).getByRole("button", { name: "Scientific" }));
    fireEvent.click(within(drawer).getByRole("button", { name: "Graphing" }));
    expect(drawer.querySelector("iframe#desmos-frame")).toBe(frame);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(drawer.className).toContain("hidden");
    cleanup();

    render(<Host tools={{ problem: study, config, assessment: { section: { allowedTools: ["desmos"] } } }} />);
    fireEvent.click(screen.getByRole("button", { name: "Desmos Calculator" }));
    expect(within(screen.getByTestId("calc-drawer")).queryByRole("button", { name: "Tips & Tricks" })).toBeNull();
  });

  it("falls back to the scientific calculator offline and opens the reference sheet", () => {
    render(<Host tools={{ problem: study, config }} online={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Desmos Calculator" }));
    expect(screen.getByTestId("sci-calc").textContent).toContain("Offline");
    expect(document.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reference Sheet" }));
    expect(screen.getByTestId("reference-drawer").querySelectorAll(".katex").length).toBe(2);
  });

  it("tests open Desmos only: no built-in tabs, a reconnect note offline, and scientific without graphing", () => {
    const test = (allowedTools: Tool[], itemTools?: Tool[]) => ({ problem: study, config, assessment: { section: { allowedTools }, itemTools } });
    const { rerender } = render(<Host tools={test(["desmos"])} online={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Desmos Calculator" }));
    const drawer = screen.getByTestId("calc-drawer");
    expect(screen.getByTestId("desmos-offline").textContent).toContain("Reconnect");
    expect(screen.queryByTestId("sci-calc")).toBeNull();
    for (const name of ["Scientific", "Graphing", "Tips & Tricks"]) expect(within(drawer).queryByRole("button", { name })).toBeNull();
    rerender(<Host tools={test(["desmos"])} online />);
    const frame = drawer.querySelector("iframe")!;
    expect(frame.getAttribute("src")).toContain("/graphing");
    // Going offline after it loaded keeps the same calculator.
    rerender(<Host tools={test(["desmos"])} online={false} />);
    expect(drawer.querySelector("iframe")).toBe(frame);
    expect(screen.queryByTestId("desmos-offline")).toBeNull();
    cleanup();

    const core = render(<Host tools={test([], ["desmos-scientific"])} />);
    fireEvent.click(screen.getByRole("button", { name: "Desmos Scientific Calculator" }));
    const sci = document.querySelector("iframe")!;
    expect(sci.getAttribute("src")).toBe("https://www.desmos.com/testing/collegeboard/scientific");
    // The next question has no calculator: the drawer closes, and the loaded calculator is kept for later.
    core.rerender(<Host tools={test([])} />);
    expect(screen.getByTestId("tool-bar").children.length).toBe(0);
    expect(screen.getByTestId("calc-drawer").className).toContain("hidden");
    expect(document.querySelector("iframe")).toBe(sci);
  });

  it("closes a drawer left open in practice when a test starts", () => {
    const { rerender } = render(<Host tools={{ problem: study, config }} />);
    fireEvent.click(screen.getByRole("button", { name: "Desmos Calculator" }));
    fireEvent.click(within(screen.getByTestId("calc-drawer")).getByRole("button", { name: "Tips & Tricks" }));
    rerender(<Host tools={{ problem: study, config, assessment: { section: { allowedTools: ["desmos"] } } }} />);
    expect(screen.getByTestId("calc-drawer").className).toContain("hidden");
    expect(screen.queryByTestId("tips-pane")).toBeNull();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("shows no tool bar buttons for drill items and closes an open drawer when tools disappear", () => {
    const { rerender } = render(<Host tools={{ problem: study, config }} />);
    fireEvent.click(screen.getByRole("button", { name: "Scientific Calc" }));
    expect(screen.getByTestId("calc-drawer").className).not.toContain("hidden");
    rerender(<Host tools={{ problem: drill, config }} />);
    expect(screen.getByTestId("tool-bar").children.length).toBe(0);
    expect(screen.getByTestId("calc-drawer").className).toContain("hidden");
  });
});

describe("Stub engine contract", () => {
  it("drill items always come back with allowedTools: []", () => {
    const p = stubEngine.generate("S-LIN", 5, { surface: "drill" });
    expect(ProblemObjectSchema.safeParse(p).success).toBe(true);
    expect(p.allowedTools).toEqual([]);
  });
});
