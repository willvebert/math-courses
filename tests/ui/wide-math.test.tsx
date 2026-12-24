// @vitest-environment happy-dom
/** Long math on phones: where a line may break, and the labeled scroll box for math that cannot wrap. */
import { readFileSync } from "node:fs";
import { render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderLatex } from "../../packages/core/render/katex.ts";
import { TeX } from "../../packages/core/render/RichMath.tsx";
import { fitMath } from "../../packages/core/render/wide-math.ts";

function dom(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
}
/** Visible text of an element, without the invisible break points. */
const text = (el: Element) => (el.textContent ?? "").replace(/[\u200b\u00a0\s]/g, "");
const rootPieces = (latex: string, display = true) => [...dom(renderLatex(latex, display, true)).querySelector(".katex-html")!.children];

describe("where long math may break", () => {
  it("breaks after a wide gap first, then after an equals sign", () => {
    const lines = rootPieces("A = 16 \\cdot 12 = 192;\\qquad W = 192 - 96 = 96");
    expect(lines.map(text)).toEqual(["A=16⋅12=192;", "W=192−96=96"]);
    expect([...lines[0]!.children].map(text)).toEqual(["A=", "16⋅12=", "192;"]);
  });
  it("breaks after an arrow", () => {
    expect(rootPieces("x + 3 = 5 \\implies x = 2").map((l) => text(l).slice(-1))).toEqual(["⟹", "2"]);
  });
  it("keeps parentheses together, even with a sign inside them", () => {
    const parts = rootPieces("P(x \\le 3) = (a + b)(c = d) + 1").flatMap((l) => [...l.children].map(text));
    expect(parts).toEqual(["P(x≤3)=", "(a+b)(c=d)+1"]);
  });
  it("keeps a divider bar with what comes before it", () => {
    const lines = rootPieces("a \\quad|\\quad b").map(text);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe("b");
  });
  it("marks the spaces between words", () => {
    const html = renderLatex("\\text{two diets}", false, true);
    expect(html).toContain("two\u00a0\u200bdiets");
  });
  it.each(["\\frac{a}{b} = \\sqrt{x^2 + 1}", "a;\\quad b,\\ c", "[2, 5) \\cup (7, \\infty) \\Rightarrow x = 1", "\\begin{aligned} a &= b,\\ c \\\\ d &= e \\quad f \\end{aligned}", "\\ce{H2O + CO2 -> H2CO3}", "f(x) = \\begin{cases} 1 & x > 0 \\\\ 2,\\quad x \\le 0 \\end{cases}"])(
    "renders %s completely, with no error",
    (latex) => {
      const host = dom(renderLatex(latex, true, true));
      expect(host.querySelector(".katex-error")).toBeNull();
      expect(host.innerHTML).not.toContain("#cc0000");
      // The regrouped HTML is still one well-formed piece with nothing lost.
      expect(host.querySelectorAll(".katex-html").length).toBe(1);
      expect(host.children.length).toBe(1);
      expect(text(host)).toBe(text(dom(renderLatex(latex, false))));
    }
  );
});

describe("computer screens and print", () => {
  it("get KaTeX's own output, with none of the phone markers", () => {
    const html = renderLatex("A = \\text{two diets};\\qquad B = 1", true);
    expect(html).not.toMatch(/math-line|math-part|allowbreak|\u200b/);
  });
});

describe("the scroll box", () => {
  let narrow = true;
  let host: HTMLElement;
  beforeEach(() => {
    narrow = true;
    vi.spyOn(window, "matchMedia").mockImplementation((q: string) => ({ matches: narrow, media: q }) as MediaQueryList);
    host = document.createElement("div");
    document.body.append(host);
  });
  afterEach(() => {
    act(() => render(null, host));
    host.remove();
    vi.restoreAllMocks();
  });

  /** Mounts block math `content` px wide in a box `box` px wide (happy-dom does no layout of its own). */
  function mount(content: number, box: number, inButton = false): HTMLElement {
    const math = <TeX latex="\frac{a}{b}" display />;
    act(() => render(inButton ? <button type="button">{math}</button> : math, host));
    const el = host.querySelector<HTMLElement>("[data-latex]")!;
    el.style.display = "block";
    const size = { scrollWidth: content, clientWidth: box };
    for (const [key, value] of Object.entries(size)) Object.defineProperty(el, key, { value, configurable: true });
    el.getBoundingClientRect = () => ({ left: 0, right: box }) as DOMRect;
    for (const piece of el.querySelectorAll(".base")) piece.getBoundingClientRect = () => ({ left: 0, right: content }) as DOMRect;
    fitMath(el);
    return el;
  }

  it("is reachable by keyboard and labeled when the math is too wide", () => {
    const el = mount(500, 300);
    expect(el.getAttribute("data-wide")).toBe("right");
    expect(el.tabIndex).toBe(0);
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("aria-label")).toMatch(/scroll sideways/i);
  });
  it("moves the fade as the student scrolls", () => {
    const el = mount(500, 300);
    el.scrollLeft = 100;
    el.dispatchEvent(new Event("scroll"));
    expect(el.getAttribute("data-wide")).toBe("both");
    el.scrollLeft = 200;
    el.dispatchEvent(new Event("scroll"));
    expect(el.getAttribute("data-wide")).toBe("left");
  });
  it("leaves math that fits, and every wide screen, alone", () => {
    expect(mount(200, 300).hasAttribute("data-wide")).toBe(false);
    narrow = false;
    const el = mount(500, 300);
    expect(el.hasAttribute("data-wide")).toBe(false);
    expect(el.hasAttribute("tabindex")).toBe(false);
  });
  it("goes away when the math fits again, such as after turning the phone", () => {
    const el = mount(500, 300);
    Object.defineProperty(el, "clientWidth", { value: 600, configurable: true });
    fitMath(el);
    for (const name of ["data-wide", "tabindex", "role", "aria-label"]) expect(el.hasAttribute(name)).toBe(false);
  });
  it("switches to the wrapping version when the window becomes narrow", () => {
    narrow = false;
    const el = mount(200, 300);
    act(() => render(<TeX latex="x = 1 + 2" display />, host));
    act(() => void window.dispatchEvent(new Event("resize")));
    expect(el.querySelector(".math-line, .math-part")).toBeNull();
    narrow = true;
    act(() => void window.dispatchEvent(new Event("resize")));
    expect(host.querySelector(".math-line, .math-part")).not.toBeNull();
  });
  it("adds no second keyboard stop inside a button", () => {
    const el = mount(500, 300, true);
    expect(el.hasAttribute("data-wide")).toBe(true);
    expect(el.hasAttribute("tabindex")).toBe(false);
  });
});

describe("phone styles", () => {
  it("apply to screens only, at the same width the scroll box uses", () => {
    const css = readFileSync("packages/core/app/styles/items.css", "utf8");
    const code = readFileSync("packages/core/render/wide-math.ts", "utf8");
    expect(css).toContain("@media screen and (max-width: 920px)");
    expect(code).toContain('"screen and (max-width: 920px)"');
    expect(css).toContain("Scroll sideways to see it all");
  });
});
