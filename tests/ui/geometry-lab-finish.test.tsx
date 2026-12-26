/** After Mission 3 a Geometry lab keeps its picture, and the picture still follows the controls, Undo and Reset. */
import { cleanup, fireEvent, waitFor, within } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import geometry from "../../courses/geometry/index.ts";
import type { DefinedLab } from "../../courses/geometry/microlabs/kit.tsx";

afterEach(cleanup);

describe("Transversal Angle Explorer after Mission 3", () => {
  it("keeps the finished picture and lets the student go on, undo and reset", async () => {
    const lab = ((await geometry.microlabs!("U3")) as DefinedLab[]).find((l) => l.id === "U3.M1")!;
    const host = document.body.appendChild(document.createElement("div"));
    const onComplete = vi.fn();
    const close = lab.mount(host as never, { onComplete } as never) as () => void;
    const ui = within(host);
    const press = async (name: string | RegExp, times = 1) => {
      for (let i = 0; i < times; i++) {
        const before = host.innerHTML;
        fireEvent.click(ui.getByRole("button", { name }));
        await waitFor(() => expect(host.innerHTML).not.toBe(before));
      }
    };
    const predict = async (picks: number[]) => {
      for (const [i, n] of picks.entries()) {
        const before = host.innerHTML;
        fireEvent.click(host.querySelectorAll("[data-predict]")[i]!.querySelectorAll("button")[n]!);
        await waitFor(() => expect(host.innerHTML).not.toBe(before));
      }
      await press("Test my prediction");
    };
    const stage = () => host.querySelector(".lab-stage svg")!;
    const labels = () => [...stage().querySelectorAll("text")].map((t) => t.textContent);

    await predict([1, 0]);
    await press("Decrease Angle at m", 3);
    await press(/^Next/);
    await predict([1, 0]);
    await press("Increase Tilt of n", 2);
    await press(/^Next/);
    // The prediction starts at 5, and 15 is right.
    await press("Raise your prediction by 5", 3);
    await press("Test my prediction");
    await press("Increase Tilt of n", 3);
    const solved = stage().innerHTML;
    expect(labels()).toEqual(["m", "n", "t", "70°", "70°"]);

    await press(/^Next/);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain("All 3 missions complete");
    expect(stage().innerHTML).toBe(solved);

    // The picture still follows the controls, and Undo goes back one change.
    await press("Decrease Angle at m");
    expect(labels()).toEqual(["m", "n", "t", "65°", "65°"]);
    await press("Undo");
    expect(stage().innerHTML).toBe(solved);
    expect(host.textContent).toContain("All 3 missions complete");
    expect(onComplete).toHaveBeenCalledTimes(1);

    await press("Reset");
    expect(host.textContent).not.toContain("All 3 missions complete");
    expect(host.textContent).toContain("Step 1 of 3");
    expect(host.querySelectorAll("[data-predict]")).toHaveLength(2);
    close();
    host.remove();
  });
});
