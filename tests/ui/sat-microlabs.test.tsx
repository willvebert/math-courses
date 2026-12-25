import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MicroLab } from "@vdm/contracts";
import course from "../../courses/sat-math/index.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { stubEngine } from "../../packages/core/dev/fixtures.ts";
import { MicroLabHost } from "../../packages/core/lessons/MicroLab.tsx";
import { CustomVisualsContext, Visual } from "../../packages/core/visuals/Visual.tsx";
import type { DefinedLab } from "../../courses/sat-math/microlabs/kit.tsx";

afterEach(() => cleanup());

const EXPECTED = [
  "U0.M1", "U0.M2", "U0.M3", "U1.M1", "U1.M2", "U1.M3", "U2.M1", "U2.M2", "U3.M1", "U3.M2", "U3.M3",
  "U4.M1", "U4.M2", "U5.M1", "U5.M2", "U6.M1", "U7.M1", "U7.M2", "U8.M1", "U9.M1", "U9.M2", "U9.M3"
];
const UNITS = Array.from({ length: 10 }, (_, i) => `U${i}`);
const load = async () => (await Promise.all(UNITS.map((u) => course.microlabs!(u)))).flat() as DefinedLab[];

describe("SAT course module", () => {
  it("is the registered v2.0.5 cartridge with its watch-out labels", () => {
    expect(course.config.id).toBe("sat-math");
    expect(course.config.version).toBe("2.0.5");
    expect(course.watchoutLabels).toBe(WATCHOUT_LABELS);
  });
});

describe("SAT Micro-Labs", () => {
  it("lazy-loads all 22 labs, each tied to the skill that names it in the curriculum", async () => {
    const labs = await load();
    expect(labs.map((l) => l.id).sort()).toEqual([...EXPECTED].sort());
    const fromConfig = new Map(course.config.units.flatMap((u) => u.skills.filter((s) => s.microLabId).map((s) => [s.microLabId!, s.id] as const)));
    expect(fromConfig.size).toBe(22);
    for (const l of labs) expect(fromConfig.get(l.id), l.id).toBe(l.skillId);
    expect(await course.microlabs!("U99")).toEqual([]);
  });

  it("every lab has 3 missions that start unsolved and are solvable", async () => {
    for (const l of await load()) {
      expect(l.def.missions, l.id).toHaveLength(3);
      for (const [i, m] of l.def.missions.entries()) {
        expect(m.done(m.init), `${l.id} mission ${i + 1} starts done`).toBe(false);
        expect(m.done({ ...m.init, ...m.solve }), `${l.id} mission ${i + 1} unsolvable`).toBe(true);
        expect(m.prompt.length).toBeGreaterThan(20);
      }
    }
  });

  it("mounts every lab in the 5-part shell with a live takeaway, a closed own-numbers drawer and no hex colors", async () => {
    for (const l of await load()) {
      const { container, unmount } = render(<MicroLabHost lab={l as MicroLab} seed={7} />);
      expect(container.querySelector(".micro-lab"), l.id).not.toBeNull();
      expect(container.querySelectorAll(".lab-dot"), l.id).toHaveLength(3);
      expect(container.querySelector('.lab-takeaway[aria-live="polite"]'), l.id).not.toBeNull();
      const drawer = container.querySelector("details.lab-custom-numbers") as HTMLDetailsElement | null;
      expect(drawer, `${l.id} drawer`).not.toBeNull();
      expect(drawer!.open).toBe(false);
      expect(container.querySelector(".lab-stage svg"), l.id).not.toBeNull();
      const html = container.innerHTML;
      expect(html, l.id).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
      expect(html, l.id).not.toMatch(/NaN|undefined|Infinity/);
      expect(container.querySelector("[draggable]"), l.id).toBeNull();
      expect(container.querySelector("[data-try-result]")?.textContent ?? "x", l.id).not.toMatch(/NaN|Infinity/);
      unmount();
    }
  });

  it("walks U0.M1 end to end: click-first entries advance the missions and fire onComplete", async () => {
    const lab = (await load()).find((l) => l.id === "U0.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    expect(screen.queryByText("Next Example →")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "1 1/2" }));
    fireEvent.click(screen.getByText("Next Example →"));
    fireEvent.click(screen.getByRole("button", { name: ".67" }));
    expect(screen.queryByText("Next Example →")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: ".6667" }));
    fireEvent.click(screen.getByText("Next Example →"));
    fireEvent.click(screen.getByRole("button", { name: "-.3266" }));
    fireEvent.click(screen.getByText("Next Example →"));
    expect(done).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("All 3 missions complete");
  });

  it("walks U9.M3 through three races and supports Undo and Reset", async () => {
    const lab = (await load()).find((l) => l.id === "U9.M3")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    for (const [a, b] of [["Vieta", "Parallel Ratio"], ["Rational Hole", "Integer Factor Count"], ["Bracket Regression", "List Identity"]]) {
      fireEvent.click(screen.getByRole("button", { name: `Race ${a}` }));
      expect(screen.queryByText("Next Example →")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: `Race ${b}` }));
      if (a === "Vieta") {
        fireEvent.click(screen.getByText("Undo"));
        expect(screen.queryByText("Next Example →")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: `Race ${b}` }));
      }
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("Reset"));
    expect(screen.getByRole("button", { name: "Race Vieta" })).toBeTruthy();
  });

  it("the own-numbers drawer computes live results", async () => {
    const lab = (await load()).find((l) => l.id === "U4.M1")!;
    const { container } = render(<MicroLabHost lab={lab as MicroLab} seed={1} />);
    const out = () => container.querySelector("[data-try-result]")!.textContent;
    expect(out()).toContain("b² − 4ac = 0");
    fireEvent.input(screen.getByLabelText("c"), { target: { value: "20" } });
    expect(out()).toContain("b² − 4ac = -16");
    expect(out()).toContain("0 real solutions");
  });
});

describe("SAT visuals inside the platform renderer", () => {
  const wrap = (spec: Record<string, unknown>) =>
    render(
      <CustomVisualsContext.Provider value={course.visuals ?? {}}>
        <Visual spec={spec as never} />
      </CustomVisualsContext.Provider>
    );

  it("draws every SAT visual as a role=img SVG that uses only CSS-token paints", () => {
    const specs = [
      { type: "sat-angle-tri", data: { kind: "parallel", labels: { a: "x°" } } },
      { type: "sat-circle-geo", data: { kind: "sector", angle: 60 } },
      { type: "sat-solid-3d", data: { solid: "cone", labels: { h: "h", r: "r", l: "ℓ" } } },
      { type: "sat-graph", data: { region: [{ m: 1, b: 0, side: "above" }], curves: [{ kind: "line", m: 1, b: 0 }], points: [[1, 1]] } },
      { type: "sat-ref-card", data: {} },
      { type: "sat-desmos-sim", data: { lines: [{ text: "y=x" }], curves: [{ kind: "line", m: 1, b: 0 }] } },
      { type: "sat-stats-plot", data: { kind: "box", values: [1, 2, 3, 4, 9] } }
    ];
    for (const spec of specs) {
      const { container, unmount } = wrap(spec);
      const svg = container.querySelector(`svg.visual-${spec.type}`);
      expect(svg, spec.type).not.toBeNull();
      expect(svg!.getAttribute("role")).toBe("img");
      expect(container.textContent).not.toContain("Diagram unavailable");
      for (const el of Array.from(container.querySelectorAll("[fill],[stroke]"))) {
        for (const a of ["fill", "stroke"]) {
          const v = el.getAttribute(a);
          if (v !== null) expect(v, `${spec.type} ${a}`).toMatch(/^(none|var\(--[a-z-]+\))$/);
        }
      }
      unmount();
    }
  });

  it("exposes the Reference Sheet with its drawing and angle default", () => {
    const sheet = course.tools?.referenceSheet;
    expect(sheet?.visual).toMatchObject({ type: "sat-ref-card" });
    expect(sheet?.bullets.length).toBeGreaterThanOrEqual(4);
    expect(course.tools?.defaultAngleMode).toBe("deg");
    const { container } = wrap(sheet!.visual as never);
    expect(container.querySelector("svg.visual-sat-ref-card")).not.toBeNull();
  });
});

describe("SAT lessons in the Study Desk lesson view", () => {
  it("lazy-loads 56 lessons across the 10 unit chunks and renders every one with its debugger, examples and Hack Cards", async () => {
    const chunks = await Promise.all(UNITS.map((u) => course.lessons(u)));
    const all = Object.assign({}, ...chunks) as Record<string, import("@vdm/contracts").Lesson>;
    expect(Object.keys(all)).toHaveLength(56);
    for (const [id, lesson] of Object.entries(all)) {
      const { container, unmount } = render(<LessonView lesson={lesson} courseId="sat-math" engine={stubEngine} mathLoader={() => Promise.resolve(false)} />);
      const text = container.textContent ?? "";
      expect(text, id).toContain("Error Debugger");
      expect(container.querySelectorAll('[data-widget="worked-example"]').length, id).toBeGreaterThanOrEqual(2);
      expect(container.querySelector(".katex-error"), id).toBeNull();
      // The only MathML is the hidden copy that screen readers use.
      expect([...container.querySelectorAll("math")].filter((m) => !m.closest(".katex-mathml")), id).toEqual([]);
      unmount();
    }
  }, 60000);
});
