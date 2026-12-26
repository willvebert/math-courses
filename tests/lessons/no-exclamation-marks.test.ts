/** Lesson text never uses an exclamation mark as punctuation. Factorial signs are allowed in the two ACT lessons that teach them. */
import { readdirSync } from "node:fs";
import type { Lesson } from "@vdm/contracts";
import { describe, expect, it } from "vitest";

/** Lessons in each course. Add a new course here when it goes live. */
const COURSES: Record<string, number> = { prealgebra: 51, algebra1: 52, geometry: 5, algebra2: 6, "sat-math": 56, "act-math": 46 };
const FACTORIAL_LESSONS = new Set(["act-math U1.S2", "act-math U7.S5"]);
/** `3!`, `n!`, `(n - r)!`, and the calculator key named on its own: `nPr, !, gcd` or `nPr and !.` */
const FACTORIAL = /(?:\d|\b[nr]|\([^()]*\))!|(?<=nPr(?:,| and) )!/g;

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

function textsOf(v: unknown): string[] {
  if (typeof v === "string") return [v];
  return v && typeof v === "object" ? Object.values(v).flatMap(textsOf) : [];
}

describe.each(Object.entries(COURSES))("%s lesson text", (id, count) => {
  it("has no exclamation marks", async () => {
    const lessons = await lessonsOf(id);
    expect(lessons).toHaveLength(count);
    const bad = lessons.flatMap((l) =>
      textsOf(l)
        .filter((s) => (FACTORIAL_LESSONS.has(`${id} ${l.id}`) ? s.replace(FACTORIAL, "") : s).includes("!"))
        .map((s) => `${l.id}: ${s.slice(0, 120)}`)
    );
    expect(bad).toEqual([]);
  });
});
