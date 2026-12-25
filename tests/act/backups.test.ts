/** Every ACT question maker has fixed backup numbers for when 100 random tries fail. Each set must build a question. */
import { expect, it, vi } from "vitest";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { generateSkill } from "../../courses/act-math/generators/index.ts";

const broken = vi.hoisted(() => new Set<string>());

vi.mock("../../courses/act-math/generators/build.ts", async (original) => {
  const real = await original<typeof import("../../courses/act-math/generators/build.ts")>();
  return {
    ...real,
    attempt: (draw: () => unknown, build: (q: unknown) => unknown, fixed: unknown) => {
      const made = build(fixed);
      if (!made) broken.add(JSON.stringify(fixed));
      return made ?? real.attempt(draw, build as never, fixed);
    }
  };
});

it("builds a question from every set of backup numbers", () => {
  for (const s of ACT_SKILLS) for (let i = 1; i <= 120; i++) generateSkill(s.id, i * 137, { surface: "study" });
  expect([...broken]).toEqual([]);
});
