/** Geometry worked solutions: every equation is true at the solution, agrees with the question, and ends at the answer. */
import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { TYPES, engine } from "../../courses/geometry/engine.ts";
import { unfinishedMath } from "./display.ts";
import { chain, close, evalMath } from "./evaluate.ts";

const SEEDS = Array.from({ length: 80 }, (_, i) => 1 + i * 37);
const ALL = [...Object.entries(TYPES).flatMap(([skill, types]) => types.map((t) => [skill, t.name] as const)), ["U3.S1", "spot_mistake"] as const];
/** Angles and segments such as `m\angle ABC`, `m\angle 3` or `PA`. */
const THING = /m\\angle (?:[A-Z]{3}|[A-Z]|\d)|\b[A-Z]{2}\b/g;
const tidy = (s: string): string => s.replace(/\^\\circ/g, "");
const dollars = (s: string): string[] => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]!);

/** Everything wrong with the equations in a question's steps. Also returns how many were checked. */
function check(p: ProblemObject): { wrong: string[]; checked: number } {
  const wrong: string[] = [];
  const known = new Map<string, number>();
  let checked = 0;
  const xs = [...new Set(p.steps.flatMap((s) => /^x = (-?\d+)$/.exec(s.latex ?? "")?.[1] ?? []))];
  if (xs.length > 1) wrong.push(`two values of x: ${xs.join(", ")}`);
  const x = xs.length > 0 ? Number(xs[0]) : undefined;
  const value = (side: string): number | null => {
    const names = side.match(THING) ?? [];
    if (names.some((n) => !known.has(n))) return null;
    const plain = side.replace(THING, (n) => `(${known.get(n)})`);
    if (plain.includes("x") && x === undefined) return null;
    return evalMath(plain, x === undefined ? {} : { x });
  };
  const read = (s: string): void => {
    const latex = tidy(s);
    if (!latex.includes("=") || /\\(?:parallel|perp|cong|overline|text)/.test(latex)) return;
    const sides = chain(latex).filter((_, i) => i % 2 === 0);
    const values = sides.map(value);
    const sure = values.find((v) => v !== null);
    if (sure === undefined || sure === null) return;
    sides.forEach((side, i) => {
      const v = values[i];
      if (v === null || v === undefined) {
        const only = side.trim().match(THING);
        if (only?.length === 1 && only[0] === side.trim()) known.set(only[0]!, sure);
        return;
      }
      if (!close(v, sure)) wrong.push(`${s}: ${side} is ${v}, not ${sure}`);
      else if (i > 0) checked++;
    });
  };
  // Facts in the question come first, so a step cannot disagree with them. A student's own wrong work is not a fact.
  if (p.variant !== "spot_mistake") dollars(p.promptText).forEach(read);
  for (const m of p.promptText.matchAll(/Angle (\d) measures (\d+)°/g)) known.set(`m\\angle ${m[1]}`, Number(m[2]));
  // On "select every" questions each option is a separate "if", and a choice's wrong value of x is never a step.
  if (p.answer.type !== "multi_select") {
    for (const s of p.steps) {
      if (s.latex) read(s.latex);
      dollars(s.annotation).forEach(read);
    }
  }
  if (p.answer.type === "integer") {
    const end = chain(tidy(p.steps[p.steps.length - 1]!.latex!)).at(-1)!;
    if (!close(evalMath(end), Number(p.answer.canonical))) wrong.push(`ends at ${end}, not ${p.answer.canonical}`);
    if (/Find \$x\$|value of \$x\$/.test(p.promptText) && x !== Number(p.answer.canonical)) wrong.push(`x is ${x}`);
  }
  return { wrong, checked };
}

describe("Geometry worked steps", () => {
  it.each(ALL)("%s %s: every equation is true and the last one is the answer", (skill, variant) => {
    let checked = 0;
    for (const surface of ["study", "exam"] as const) {
      for (const seed of SEEDS) {
        const p = engine.generate(skill, seed, { surface, variant });
        const r = check(p);
        expect(r.wrong, `${p.id} ${p.promptText}`).toEqual([]);
        expect(unfinishedMath(p)).toEqual([]);
        checked += r.checked;
      }
    }
    if (engine.generate(skill, 1, { surface: "study", variant }).answer.type === "integer") expect(checked).toBeGreaterThan(SEEDS.length);
  });

  it("catches a planted wrong number", () => {
    const p = structuredClone(engine.generate("U3.S1", 5, { surface: "study", variant: "solve_x" }));
    p.steps[1]!.latex = p.steps[1]!.latex!.replace(/= (-?\d+)/, (_, n) => `= ${Number(n) + 2}`);
    expect(check(p).wrong.length).toBeGreaterThan(0);
    const q = structuredClone(engine.generate("U3.S5", 5, { surface: "study", variant: "zigzag" }));
    q.answer.canonical = String(Number(q.answer.canonical) + 1);
    expect(check(q).wrong.length).toBeGreaterThan(0);
  });

  it("explains every option of a select-every question, and every line of a proof", () => {
    for (const seed of SEEDS) {
      const all = engine.generate("U3.S2", seed, { surface: "study", variant: "choose_all" });
      const options = all.multiSelectOptions!.filter((o) => typeof o !== "string");
      expect(all.steps.map((s) => `$${s.latex}$`)).toEqual(options.map((o) => o.label));
      expect(all.steps.flatMap((s, i) => (s.annotation.startsWith("Yes.") ? [options[i]!.value] : [])).join(", ")).toBe(all.answer.canonical);
      const proof = engine.generate("U3.S3", seed, { surface: "study", variant: "build_proof" });
      expect(proof.steps).toHaveLength(proof.proof!.answer.length);
    }
  });
});
