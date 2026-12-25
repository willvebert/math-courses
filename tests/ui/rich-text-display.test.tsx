// @vitest-environment happy-dom
import { render } from "preact";
import { describe, expect, it } from "vitest";
import { ContrastCard } from "../../packages/core/lessons/widgets.tsx";
import { RichText } from "../../packages/core/render/RichMath.tsx";

function mount(node: preact.ComponentChild): HTMLElement {
  const host = document.createElement("div");
  render(node, host);
  return host;
}
const breaks = (text: string) => mount(<RichText as="div" text={text} />).querySelectorAll("br").length;

describe("rich text display", () => {
  it("keeps blank lines between paragraphs", () => {
    expect(breaks("First.\n\nSecond.")).toBe(2);
    expect(breaks("Use $x$\n\n**Then** add.")).toBe(2);
    expect(breaks("One line.")).toBe(0);
  });
  it("adds no extra gap at the ends or beside display math", () => {
    expect(breaks("\n\nOnly.\n\n")).toBe(0);
    expect(breaks("Before:\n\n$$x^2$$\n\nAfter.")).toBe(0);
  });
  it("renders math in card titles instead of raw code", () => {
    const side = { title: "When $a = 1$", latex: "x", summary: "s" };
    const host = mount(<ContrastCard widget={{ type: "contrast-card", title: "Factor $ax^2+bx+c$", left: side, right: side } as never} />);
    expect(host.querySelectorAll("strong .katex").length).toBe(1);
    expect(host.textContent).not.toContain("$");
  });
});
