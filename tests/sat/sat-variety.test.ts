/** SAT skills that once had too few questions. Each keeps at least 40, and every one has a single right answer and sensible choices. */
import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { generateSkill, verifyItem } from "../../courses/sat-math/generators/index.ts";

const wording = (p: ProblemObject) => `${p.promptText} ${p.promptLatex ?? ""}`;
const questions = (id: string, surface: "study" | "drill") => Array.from({ length: 1500 }, (_, i) => generateSkill(id, (i + 1) * 7919, { surface }));

describe.each(["U3.S5", "U8.S5"])("%s", (id) => {
  it.each(["study", "drill"] as const)("has at least 40 different questions on %s, each with one right answer", (surface) => {
    const list = questions(id, surface);
    expect(new Set(list.map(wording)).size).toBeGreaterThanOrEqual(40);
    for (const p of list) {
      expect(verifyItem(p), wording(p)).toBe(true);
      expect(new Set(p.choices!.map((c) => c.latex || c.label)).size, wording(p)).toBe(4);
    }
  });
});

it("3.5 explains each wrong choice in its own words", () => {
  for (const p of questions("U3.S5", "study")) {
    const why = p.choices!.filter((c) => !c.isCorrect).map((c) => c.feedback);
    expect(new Set(why).size, wording(p)).toBe(3);
  }
});

it("8.5 never offers a zero or negative angle", () => {
  for (const p of questions("U8.S5", "study").filter((q) => q.variant === "rad2deg")) {
    for (const c of p.choices!) expect(Number(c.latex), wording(p)).toBeGreaterThan(0);
  }
});

it("0.5 does not favor one place for the right answer", () => {
  for (const surface of ["study", "drill"] as const) {
    const places = [0, 0, 0, 0];
    for (const p of questions("U0.S5", surface)) {
      expect(verifyItem(p), wording(p)).toBe(true);
      expect(new Set(p.choices!.map((c) => c.latex)).size, wording(p)).toBe(4);
      for (const c of p.choices!) expect(Number(c.latex), wording(p)).toBeGreaterThan(0);
      places[p.choices!.findIndex((c) => c.isCorrect)]!++;
    }
    for (const n of places) {
      expect(n / 1500, `${surface}: ${places.join(", ")}`).toBeGreaterThan(0.15);
      expect(n / 1500, `${surface}: ${places.join(", ")}`).toBeLessThan(0.35);
    }
  }
});

it("7.3 does not favor one place for the right answer", () => {
  for (const surface of ["study", "drill"] as const) {
    const byKind = new Map<string, number[]>();
    for (const p of questions("U7.S3", surface)) {
      expect(verifyItem(p), wording(p)).toBe(true);
      expect(new Set(p.choices!.map((c) => c.latex)).size, wording(p)).toBe(4);
      const kind = p.variant ?? "other";
      const places = byKind.get(kind) ?? [0, 0, 0, 0];
      places[p.choices!.findIndex((c) => c.isCorrect)]!++;
      byKind.set(kind, places);
      // Subtracting in the wrong order is the main trap, so every residual question offers it.
      if (kind.includes("residual")) {
        const key = Number(p.choices!.find((c) => c.isCorrect)!.latex);
        expect(p.choices!.some((c) => Number(c.latex) === -key), wording(p)).toBe(true);
      }
    }
    for (const [kind, places] of byKind) {
      const total = places.reduce((a, b) => a + b, 0);
      for (const n of places) {
        expect(n / total, `${surface} ${kind}: ${places.join(", ")}`).toBeGreaterThan(0.15);
        expect(n / total, `${surface} ${kind}: ${places.join(", ")}`).toBeLessThan(0.35);
      }
    }
  }
});
