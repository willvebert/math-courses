import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MicroLab } from "@vdm/contracts";
import course from "../../courses/act-math/index.ts";
import { WATCHOUT_LABELS } from "../../courses/act-math/watchouts.ts";
import { MicroLabHost } from "../../packages/core/lessons/MicroLab.tsx";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { stubEngine } from "../../packages/core/dev/fixtures.ts";
import type { DefinedLab } from "../../courses/act-math/microlabs/kit.tsx";

afterEach(() => cleanup());

const AUTHORED = ["U0.M1", "U0.M2", "U0.M3"];
const UNITS = Array.from({ length: 9 }, (_, i) => `U${i}`);
const load = async () => (await Promise.all(UNITS.map((u) => course.microlabs!(u)))).flat() as DefinedLab[];

describe("ACT course module", () => {
  it("is the v2 cartridge with its watch-out labels and lazy lesson and lab chunks", async () => {
    expect(course.config.id).toBe("act-math");
    expect(course.watchoutLabels).toBe(WATCHOUT_LABELS);
    expect(Object.keys(await course.lessons("U0")).sort()).toEqual(["U0.S1", "U0.S2", "U0.S3", "U0.S4"]);
    expect(await course.lessons("U99")).toEqual({});
    expect(await course.microlabs!("U99")).toEqual([]);
  });
});

describe("ACT Micro-Labs authored so far", () => {
  it("lazy-loads the labs, each tied to the skill that names it in the curriculum", async () => {
    const labs = await load();
    expect(labs.map((l) => l.id).sort()).toEqual(AUTHORED);
    const fromConfig = new Map(course.config.units.flatMap((u) => u.skills.filter((s) => s.microLabId).map((s) => [s.microLabId!, s.id] as const)));
    expect(fromConfig.size).toBe(21);
    for (const l of labs) expect(fromConfig.get(l.id), l.id).toBe(l.skillId);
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

  it("mounts every lab in the 5-part shell with a live takeaway, a closed own-numbers drawer, no hex colors and no mouse-only controls", async () => {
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
      // Keyboard path: every control is a real button or input, reachable by Tab.
      for (const b of container.querySelectorAll(".lab-controls button")) expect(b.getAttribute("tabindex"), l.id).not.toBe("-1");
      unmount();
    }
  });

  it("walks U0.M1: revealing a wrong prediction cannot finish a scenario, a right one can, and onComplete fires once", async () => {
    const lab = (await load()).find((l) => l.id === "U0.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    for (let m = 0; m < 3; m++) {
      const want = (lab.def.missions[m]!.solve as { pred: number }).pred;
      // Start from the default prediction of 20; reveal first to prove a wrong guess does not finish the mission.
      fireEvent.click(screen.getByText("Reveal the plan"));
      expect(screen.queryByText("Next Example →"), `mission ${m + 1} wrong`).toBeNull();
      const delta = want - 20;
      for (let i = 0; i < Math.floor(Math.abs(delta) / 5); i++) fireEvent.click(screen.getByText(delta > 0 ? "+5" : "-5"));
      for (let i = 0; i < Math.abs(delta) % 5; i++) fireEvent.click(screen.getByText(delta > 0 ? "+1" : "-1"));
      fireEvent.click(screen.getByText("Reveal the plan"));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain("All 3 missions complete");
  });

  it("U0.M2 enforces the 2-test limit and U0.M3 accepts only the right tags", async () => {
    const labs = await load();
    const walk = labs.find((l) => l.id === "U0.M2")!;
    const d2 = vi.fn();
    render(<MicroLabHost lab={walk as MicroLab} seed={1} onComplete={d2} />);
    // Problem 1: the smallest is 24. Testing 22, 28 then 24 uses 3 tests, which is too many.
    fireEvent.click(screen.getByRole("button", { name: "Test choice A, 22" }));
    fireEvent.click(screen.getByRole("button", { name: "Test choice D, 28" }));
    fireEvent.click(screen.getByRole("button", { name: "Test choice B, 24" }));
    expect(screen.queryByText("Next Example →")).toBeNull();
    fireEvent.click(screen.getByText("Reset"));
    fireEvent.click(screen.getByRole("button", { name: "Test choice C, 26" }));
    expect(document.body.textContent).toContain("too big");
    fireEvent.click(screen.getByRole("button", { name: "Test choice B, 24" }));
    expect(screen.getByText("Next Example →")).toBeTruthy();
    cleanup();

    const dis = labs.find((l) => l.id === "U0.M3")!;
    render(<MicroLabHost lab={dis as MicroLab} seed={1} />);
    expect(screen.queryByText("Next Example →")).toBeNull();
    const want = [2, 2, 1, 3, 4];
    for (let i = 0; i < want.length; i++) {
      const btn = () => screen.getByRole("button", { name: new RegExp(`^Line ${i + 1}:`) });
      for (let k = 0; k < want[i]!; k++) fireEvent.click(btn());
    }
    expect(screen.getByText("Next Example →")).toBeTruthy();
  });

  it("the own-numbers drawer computes live results", async () => {
    const lab = (await load()).find((l) => l.id === "U0.M1")!;
    const { container } = render(<MicroLabHost lab={lab as MicroLab} seed={1} />);
    const out = () => container.querySelector("[data-try-result]")!.textContent;
    expect(out()).toContain("Attempt");
    fireEvent.input(screen.getByLabelText("Accuracy on attempted questions (percent)"), { target: { value: "20" } });
    expect(out()).toMatch(/Build skills first|blind guess/);
  });
});

describe("ACT lessons inside the platform lesson view", () => {
  it("renders every Unit 0 lesson with its lab or contrast card and no broken text", async () => {
    const lessons = await course.lessons("U0");
    for (const [id, lesson] of Object.entries(lessons)) {
      const { container, unmount } = render(<LessonView lesson={lesson} courseId="act-math" engine={stubEngine} mathLoader={() => Promise.resolve(false)} />);
      const html = container.innerHTML;
      expect(html, id).not.toMatch(/NaN|undefined|\[object/);
      expect(container.textContent, id).toContain("Error Debugger");
      expect(container.querySelectorAll('[data-widget="worked-example"]').length, id).toBeGreaterThanOrEqual(2);
      unmount();
    }
  });
});
