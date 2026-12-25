import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MicroLab } from "@vdm/contracts";
import course from "../../courses/act-math/index.ts";
import { WATCHOUT_LABELS } from "../../courses/act-math/watchouts.ts";
import { MicroLabHost } from "../../packages/core/lessons/MicroLab.tsx";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { stubEngine } from "../../packages/core/dev/fixtures.ts";
import type { DefinedLab } from "../../courses/act-math/microlabs/kit.tsx";
import { CORR_MISSIONS, fitOf, shownPts } from "../../courses/act-math/microlabs/u7.tsx";

afterEach(() => cleanup());

const AUTHORED = ["U0.M1", "U0.M2", "U0.M3", "U1.M1", "U1.M2", "U1.M3", "U2.M1", "U2.M2", "U3.M1", "U3.M2", "U3.M3", "U4.M1", "U4.M2", "U5.M1", "U5.M2", "U5.M3", "U6.M1", "U7.M1", "U7.M2", "U7.M3", "U8.M1"];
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

  it("walks U1.M1: edge-case counterexamples disprove each claim and fire onComplete", async () => {
    const lab = (await load()).find((l) => l.id === "U1.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    const picks = ["Test 1/2 (fraction)", "Test 0 (zero)", "Test -2 (negative)"];
    for (const name of picks) {
      expect(screen.queryByText("Next Example →")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name }));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U2.M2: sets 0, 1 and infinitely many solutions in order and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U2.M2")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    const targets = [
      { m2: "1", b2: "-2" },
      { m2: "-1", b2: "3" },
      { m2: "1", b2: "1" }
    ];
    for (const t of targets) {
      fireEvent.input(screen.getByLabelText("Slope m2"), { target: { value: t.m2 } });
      fireEvent.input(screen.getByLabelText("Intercept b2"), { target: { value: t.b2 } });
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U3.M3: reduces all 3 exponents mod 4 and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U3.M3")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    for (const ans of ["-1", "-i", "1"]) {
      fireEvent.click(screen.getByRole("button", { name: `Choose ${ans}` }));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U4.M1: verifies all 3 inverse pairs and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U4.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    for (const btn of ["Yes, g undoes f", "No, not inverses", "Yes, g undoes f"]) {
      fireEvent.click(screen.getByText(btn));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U5.M2: predicts k² and k³ for k = 2, 3, 4 and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U5.M2")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    for (const [a, v] of [["Area ratio ×4", "Volume ratio ×8"], ["Area ratio ×9", "Volume ratio ×27"], ["Area ratio ×16", "Volume ratio ×64"]] as const) {
      fireEvent.click(screen.getByRole("button", { name: a }));
      fireEvent.click(screen.getByRole("button", { name: v }));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U6.M1: matches amplitude and period on all 3 sine waves and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U6.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    const targets = [
      { a: "3", b: "1", pick: "Amp 3, Period 360°" },
      { a: "2", b: "2", pick: "Amp 2, Period 180°" },
      { a: "4", b: "3", pick: "Amp 4, Period 120°" }
    ];
    for (const t of targets) {
      fireEvent.input(screen.getByLabelText("Amplitude A"), { target: { value: t.a } });
      fireEvent.input(screen.getByLabelText("Frequency B"), { target: { value: t.b } });
      fireEvent.click(screen.getByText(t.pick));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U7.M3: highlights each conditional denominator and completes", async () => {
    const lab = (await load()).find((l) => l.id === "U7.M3")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    const steps = [
      { scope: "Given: Tea (40)", frac: "Fraction 24/40" },
      { scope: "Given: Morning (60)", frac: "Fraction 24/60" },
      { scope: "Given: Coffee (60)", frac: "Fraction 24/60" }
    ];
    for (const st of steps) {
      fireEvent.click(screen.getByText(st.scope));
      fireEvent.click(screen.getByRole("button", { name: st.frac }));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("walks U8.M1: identifies the two biggest over-budget time losses across all 3 sample mocks", async () => {
    const lab = (await load()).find((l) => l.id === "U8.M1")!;
    const done = vi.fn();
    render(<MicroLabHost lab={lab as MicroLab} seed={1} onComplete={done} />);
    const pairs = [
      [/^Q9 /, /^Q33 /],
      [/^Q17 /, /^Q23 /],
      [/^Q31 /, /^Q41 /]
    ] as const;
    for (const [a, b] of pairs) {
      fireEvent.click(screen.getByRole("button", { name: a }));
      fireEvent.click(screen.getByRole("button", { name: b }));
      fireEvent.click(screen.getByText("Next Example →"));
    }
    expect(done).toHaveBeenCalledTimes(1);
  });
});

describe("ACT lessons inside the platform lesson view", () => {
  it("renders every authored lesson with its lab or contrast card and no broken text", async () => {
    for (const u of UNITS) {
      const lessons = await course.lessons(u);
      for (const [id, lesson] of Object.entries(lessons)) {
        const { container, unmount } = render(<LessonView lesson={lesson} courseId="act-math" engine={stubEngine} mathLoader={() => Promise.resolve(false)} />);
        const html = container.innerHTML;
        expect(html, id).not.toMatch(/NaN|undefined|\[object/);
        expect(container.textContent, id).toContain("Error Debugger");
        expect(container.querySelectorAll('[data-widget="worked-example"]').length, id).toBeGreaterThanOrEqual(2);
        unmount();
      }
    }
  });
});

describe("ACT 7.2 correlation lab", () => {
  it("keeps the strongest-to-weakest order at every slider position", () => {
    for (const mission of CORR_MISSIONS) for (let dy = -3; dy <= 3; dy++) {
      const r = mission.plots.map((pl, i) => ({ id: pl.id, size: Math.abs(fitOf(shownPts(mission.plots, i, dy)).r) }));
      r.sort((a, b) => b.size - a.size);
      expect(r.map((x) => x.id).join(", "), `${mission.prompt} dy=${dy}`).toBe(mission.wantPick);
      expect(r[0]!.size - r[1]!.size).toBeGreaterThan(0.05);
      expect(r[1]!.size - r[2]!.size).toBeGreaterThan(0.05);
    }
  });
});
