/** Every worked example in every lesson shows its work: at least two steps, each with its own explanation. */
import { readdirSync } from "node:fs";
import type { Lesson } from "@vdm/contracts";
import { describe, expect, it } from "vitest";

/** Lessons in each course. Add a new course here when it goes live. */
const COURSES: Record<string, number> = { prealgebra: 51, algebra1: 52, geometry: 5, algebra2: 6, "sat-math": 56, "act-math": 46 };

async function lessonsOf(id: string): Promise<Lesson[]> {
  const dir = new URL(`../../courses/${id}/lessons/`, import.meta.url);
  const found = new Map<string, Lesson>();
  const walk = (v: unknown): void => {
    if (!v || typeof v !== "object") return;
    const l = v as Lesson;
    if (l.id && Array.isArray(l.examples)) found.set(l.id, l);
    else Object.values(v).forEach(walk);
  };
  for (const f of readdirSync(dir).filter((x) => /^u\d+\.ts$/.test(x))) walk({ ...(await import(new URL(f, dir).href)) });
  return [...found.values()];
}

describe.each(Object.entries(COURSES))("%s lesson examples", (id, count) => {
  it("have at least two steps", async () => {
    const lessons = await lessonsOf(id);
    expect(lessons).toHaveLength(count);
    const bad: string[] = [];
    for (const l of lessons) for (const e of l.examples) {
      if (e.steps.length < 2 || new Set(e.steps.map((s) => s.annotation)).size !== e.steps.length) bad.push(`${l.id} ${e.title}`);
    }
    expect(bad).toEqual([]);
  });
});
