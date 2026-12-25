/**
 * SAT and ACT figures must look exactly as they did before their drawing code moved to `packages/core/visuals/`.
 * `tests/golden/shared-figures.json` was recorded from the code before the move (commit `c0a6fa6`): figures from real
 * questions of every skill, plus every option of every drawing. Never edit or regenerate it to make a test pass.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visuals as act } from "../../courses/act-math/visuals.ts";
import { visuals as sat } from "../../courses/sat-math/visuals.ts";

interface Case { type: string; data: Record<string, unknown>; from: "question" | "option"; sha: string; drawing?: unknown }
const { cases } = JSON.parse(readFileSync(new URL("../golden/shared-figures.json", import.meta.url), "utf8")) as { cases: Case[] };
const all = { ...sat, ...act };

describe("SAT and ACT figures after the move to the shared drawing tool", () => {
  it("the record covers every moved drawing, with figures from real questions", () => {
    for (const type of ["sat-angle-tri", "sat-circle-geo", "sat-solid-3d", "act-circle", "act-solid"]) {
      expect(cases.filter((c) => c.type === type && c.from === "question").length, type).toBeGreaterThan(20);
      expect(cases.filter((c) => c.type === type && c.from === "option").length, type).toBeGreaterThan(10);
    }
  });

  it("one drawing of each kind is unchanged, piece by piece", () => {
    for (const c of cases) if (c.drawing) expect(all[c.type]!(c.data), JSON.stringify(c.data)).toEqual(c.drawing);
  });

  it("every recorded drawing is unchanged, character for character", () => {
    const changed = cases.filter((c) => createHash("sha256").update(JSON.stringify(all[c.type]!(c.data))).digest("hex") !== c.sha);
    expect(changed.map((c) => `${c.type} ${JSON.stringify(c.data)}`)).toEqual([]);
  });
});
