import { describe, expect, it, vi } from "vitest";
import { fireEvent } from "@testing-library/preact";
import course from "../../courses/algebra1/index.ts";
import type { DefinedLab } from "../../courses/algebra1/microlabs/kit.tsx";

const EXPECTED_LAB_IDS = [
  "U1.M1", "U1.M2",
  "U2.M1", "U2.M2",
  "U3.M1", "U3.M2",
  "U4.M1", "U4.M2",
  "U5.M1",
  "U6.M1",
  "U7.M1", "U7.M2",
  "U8.M1",
  "U9.M1"
];

describe("Algebra 1 v2 Micro-Labs (all 14 click-first labs)", () => {
  it("loads all 14 Micro-Labs lazily across U1–U9, renders CSS-tokenized SVGs, and completes all 3 missions", async () => {
    const all: DefinedLab[] = [];
    for (let u = 1; u <= 9; u++) {
      const labs = (await course.microlabs!(`U${u}`)) as DefinedLab[];
      all.push(...labs);
    }
    expect(all.map((l) => l.id)).toEqual(EXPECTED_LAB_IDS);

    for (const lab of all) {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const onComplete = vi.fn();
      const unmount = lab.mount(host as unknown as { nodeType: number }, { seed: 1, onComplete });

      // Stage mounts cleanly with no hardcoded hex colors and no NaN/[object leaks
      const html = host.innerHTML;
      expect(html, `${lab.id} hex color`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(html, `${lab.id} NaN or [object`).not.toMatch(/\bNaN\b|\[object/);

      // Check all 3 missions' `solve` patches satisfy `done` cleanly
      for (const [mi, m] of lab.def.missions.entries()) {
        const solvedState = { ...m.init, ...m.solve };
        expect(m.done(solvedState), `${lab.id} mission ${mi + 1} solve satisfies done`).toBe(true);
      }

      // Verify the "Try Your Own Numbers" drawer starts closed and has unique aria-labels across inputs
      const drawer = host.querySelector("details");
      expect(drawer, `${lab.id} Try Your Own Numbers drawer`).not.toBeNull();
      expect(drawer?.hasAttribute("open"), `${lab.id} drawer starts closed`).toBe(false);
      const summary = drawer?.querySelector("summary");
      if (summary) fireEvent.click(summary);
      const inputs = [...host.querySelectorAll("input[aria-label]")];
      const labels = inputs.map((el) => el.getAttribute("aria-label"));
      expect(labels.length, `${lab.id} custom inputs present`).toBeGreaterThan(0);
      expect(new Set(labels).size, `${lab.id} duplicate input aria-labels: ${labels.join(", ")}`).toBe(labels.length);

      unmount();
      host.remove();
    }
  });
});
