import { cleanup, render } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { VisualSpecSchema, type CustomVisualRenderer, type SvgNode } from "@vdm/contracts";
import { ChoiceContent, RichText, TeX } from "../../packages/core/render/RichMath.tsx";
import { CustomVisualsContext, Visual } from "../../packages/core/visuals/Visual.tsx";

afterEach(() => cleanup());

const HEX = /#[0-9a-fA-F]{3,8}\b/;

describe("RichMath", () => {
  it("renders inline and display KaTeX and keeps prose as text", () => {
    const { container } = render(<RichText text={"Solve $x^2 = 4$ for **real** $x$. Costs \\$5."} />);
    expect(container.querySelectorAll(".katex").length).toBe(2);
    expect(container.querySelector("strong")?.textContent).toBe("real");
    expect(container.textContent).toContain("Costs $5.");
    const d = render(<TeX latex="\\frac{1}{2}" display />);
    expect(d.container.querySelector(".katex-display")).not.toBeNull();
  });
  it("never injects markup from prose or LaTeX", () => {
    const { container } = render(<RichText text={'<img src=x onerror="alert(1)"> and $\\href{javascript:alert(1)}{click}$'} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("a")).toBeNull();
    expect(container.querySelector("[href]")).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">');
    cleanup();
    const tex = render(<TeX latex="\\href{javascript:alert(1)}{click} \\url{https://x.test} \\htmlClass{x}{y}" />);
    expect(tex.container.querySelector("a, [href], .x")).toBeNull();
    expect(tex.container.innerHTML).not.toContain('href="javascript');
  });
  it("renders \\ce{} chemistry via mhchem", () => {
    const { container } = render(<TeX latex="\\ce{H2O}" />);
    expect(container.querySelector(".katex-error")).toBeNull();
    expect(container.querySelector(".katex")).not.toBeNull();
  });
  it("renders math choices as KaTeX and prose choices (latex: null) as rich text", () => {
    expect(render(<ChoiceContent label="" latex="\\frac{3}{4}" />).container.querySelector(".katex")).not.toBeNull();
    cleanup();
    const prose = render(<ChoiceContent label="It doubles, since $k = 2$" latex={null} />);
    expect(prose.container.textContent).toContain("It doubles, since");
    expect(prose.container.querySelectorAll(".katex").length).toBe(1);
  });
});

describe("Visuals", () => {
  it("number line: intervals with open/closed endpoints, token colors only, descriptive label", () => {
    const spec = VisualSpecSchema.parse({ type: "number-line", min: -3, max: 3, intervals: [{ from: -1, to: null, fromOpen: true }], points: [{ x: 2 }] });
    const { container } = render(<Visual spec={spec} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-label")).toMatch(/from -1 \(open\) to infinity.*closed point at 2/);
    expect(svg.querySelectorAll("text").length).toBe(7);
    expect(svg.outerHTML).not.toMatch(HEX);
    expect(svg.outerHTML).toContain("var(--svg-curve-primary)");
  });
  it("coordinate plane clips curves to the plot area with a unique clip path", () => {
    const spec = VisualSpecSchema.parse({ type: "coord-plane", xRange: [-2, 2], yRange: [-2, 2], curves: [{ points: [{ x: -9, y: -9 }, { x: 9, y: 9 }] }], points: [{ x: 1, y: 1, label: "P" }] });
    const { container } = render(
      <>
        <Visual spec={spec} />
        <Visual spec={spec} />
      </>
    );
    const clips = [...container.querySelectorAll("clipPath")].map((c) => c.id);
    expect(new Set(clips).size).toBe(2);
    expect(container.querySelector("g[clip-path]")).not.toBeNull();
    expect(container.innerHTML).not.toMatch(HEX);
  });
  it("tables render cells as rich text", () => {
    const { container } = render(<Visual spec={{ type: "table", headers: ["$x$", "y"], rows: [["1", "<b>2</b>"]] }} />);
    expect(container.querySelector("th .katex")).not.toBeNull();
    expect(container.querySelector("b")).toBeNull();
  });
  it("custom cartridge visuals go through tag/attribute allowlists", () => {
    const evil: CustomVisualRenderer = () => ({
      viewBox: "0 0 10 10",
      ariaLabel: "Circle",
      nodes: [
        { tag: "circle", attrs: { cx: 5, cy: 5, r: 4, onclick: "alert(1)", fill: "url(https://x.test/a)" }, tone: "primary" },
        { tag: "script" as never, text: "alert(1)" },
        { tag: "text", attrs: { x: 1, y: 1 }, text: "<b>O</b>" }
      ] as unknown as SvgNode[] // deliberately hostile input
    });
    const { container } = render(
      <CustomVisualsContext.Provider value={{ "sat-circle": evil }}>
        <Visual spec={{ type: "sat-circle", data: {} }} />
        <Visual spec={{ type: "unknown-kind", data: {} }} />
      </CustomVisualsContext.Provider>
    );
    const circle = container.querySelector("circle")!;
    expect(circle.getAttribute("onclick")).toBeNull();
    expect(circle.getAttribute("fill")).toBeNull();
    expect(circle.getAttribute("stroke")).toBe("var(--svg-curve-primary)");
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("text")?.textContent).toBe("<b>O</b>");
    expect(container.textContent).toContain("Diagram unavailable.");
  });
});
