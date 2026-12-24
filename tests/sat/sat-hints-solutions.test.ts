/**
 * Hints and worked solutions for every SAT skill: two hints, a second hint that uses the question's own details, no
 * hint that gives the answer away, and steps whose arithmetic is right and that reach the answer.
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { fullSeed, generateSkill, hardSeed, ownUnitSeed } from "../../courses/sat-math/generators/index.ts";
import { unfinishedMath } from "../worked-steps/display.ts";
import { hasRelation, holds, variables } from "../worked-steps/evaluate.ts";

const SEEDS = Array.from({ length: 80 }, (_, i) => 5003 + i * 7919);
/** Skills with questions about a decision, where nothing is calculated. */
const DECISIONS = new Set(["U0.S1", "U7.S5"]);
/** Skills with separate versions of their questions on tests. */
const TEST_VERSIONS = new Set(["U2.S5", "U4.S7", "U9.S4"]);

function questions(id: string): Array<[string, ProblemObject]> {
  const out: Array<[string, ProblemObject]> = [];
  const add = (mode: string, seed: number, make: () => ProblemObject) => out.push([`${id} ${mode} ${seed}`, make()]);
  for (const [i, seed] of SEEDS.entries()) {
    for (const surface of ["study", "drill", "exam"] as const) add(surface, seed, () => generateSkill(id, seed, { surface }));
    add("own unit check", seed, () => generateSkill(id, ownUnitSeed(seed), { surface: "exam" }));
    add("hard", seed, () => generateSkill(id, hardSeed((i + 1) * 65536 * 3), { surface: "study", variant: "hard" }));
    if (TEST_VERSIONS.has(id)) add("test", seed, () => generateSkill(id, seed, { surface: "study", variant: "test" }));
    if (id === "U9.S4") add("full", seed, () => generateSkill(id, fullSeed((i + 1) * 65536 * 3), { surface: "exam" }));
  }
  return out;
}

const squash = (s: string): string => s.replace(/\\left|\\right|\\,|[\s$\\{}]/g, "");
const marked = (p: ProblemObject) => p.choices?.find((c) => c.isCorrect);
/** Every way the answer is printed. */
const answers = (p: ProblemObject): string[] => {
  const c = marked(p);
  if (c) {
    const sides = (c.latex ?? c.label).split(" = ");
    return [sides.join(" = "), ...(sides.length === 2 ? [`${sides[1]} = ${sides[0]}`] : [])];
  }
  const key = p.answer.canonical;
  const [, sign, n, d] = /^(-?)(\d+)\/(\d+)$/.exec(key) ?? [];
  return n ? [key, `${sign}\\frac{${n}}{${d}}`, String((Number(n) / Number(d)) * (sign ? -1 : 1))] : [key];
};
/** The math in a line of text. */
const mathIn = (s: string): string[] => [...s.matchAll(/(?<!\\)\$((?:\\\$|[^$])+)\$/g)].map((m) => m[1]!);

/** True when a hint states the answer: as a result (`= 12`, `is 12`), or word for word when the answer is words. */
function givesAnswer(p: ProblemObject, hint: string): boolean {
  const printed = squash(p.promptText) + squash(JSON.stringify(p.visual ?? ""));
  return answers(p).some((a) => {
    const key = squash(a);
    const text = key.replace(/[.*+?^$|()[\]\-/]/g, "\\$&");
    if (!/^-?(?:\d+(?:\.\d+)?|\d+\/\d+|frac\d+)(?:sqrt\d+|pi|c)?$/.test(key)) return key.length > 2 && new RegExp(`(?<![\\w.-])${text}(?![\\w.])`).test(squash(hint)) && !printed.includes(key);
    if (key === "0") return false; // Hints say "set it equal to 0" whatever the answer is.
    // A bare statement such as `b = -5` that copies a number from the question is not the answer.
    if (new RegExp(`(?<![\\d.])${text}(?![\\d.]*\\d)`).test(printed)) return false;
    return new RegExp(`(?:[xyk]=|answeris|valueis)${text}(?![\\d.]*\\d|[a-z(+\\-/^])`).test(squash(hint));
  });
}

/** Statements with numbers only, which can be recalculated. */
function falseMath(p: ProblemObject): string[] {
  const lines = [...p.steps.map((s) => s.latex ?? ""), ...[...p.hints, ...p.steps.map((s) => s.annotation)].flatMap(mathIn)];
  const parts = lines
    // A step that shows why an equation has no solution is false on purpose.
    .filter((l) => !l.includes("\\text{(false)}"))
    .flatMap((l) => l.split(/\\Rightarrow|\\quad|\\text\{ ?(?:or|and) ?\}|\\ne\b.*|,(?!\d{3})|\\ |\\to/));
  return parts.filter((s) => {
    if (!hasRelation(s) || variables(s).size > 0 || /\\ldots|\\sim|\\text|\^\\circ/.test(s)) return false;
    try {
      return !holds(s);
    } catch {
      return false; // Half of an inequality or a form the reader does not know.
    }
  });
}

it("notices a hint that gives the answer, a false calculation and a missing step", () => {
  const p = generateSkill("U1.S1", 5003, { surface: "study" });
  const [key] = answers({ ...p, promptText: "" });
  expect(givesAnswer({ ...p, promptText: "", visual: null }, `Divide to get $x = ${key}$.`)).toBe(true);
  expect(falseMath({ ...p, steps: [{ annotation: "Add.", latex: "2 + 2 = 5" }] })).toHaveLength(1);
});

describe.each(SAT_SKILLS.map((s) => s.id))("%s hints and solutions", (id) => {
  const all = questions(id);

  it("gives two different hints, and the second uses the question's own details", () => {
    for (const [where, p] of all) {
      expect(p.hints, where).toHaveLength(2);
      expect(p.hints[0], where).not.toBe(p.hints[1]);
      // Its numbers, its letters or the words of its table.
      if (!DECISIONS.has(id)) expect(p.hints[1], `${where}: ${p.hints[1]}`).toMatch(/\d|\$|"/);
    }
  });

  it("never gives the answer away in a hint", () => {
    for (const [where, p] of all) for (const h of p.hints) expect(givesAnswer(p, h), `${where} (${answers(p)[0]}): ${h}`).toBe(false);
  });

  it("works the problem in at least two steps, with true arithmetic and finished math", () => {
    for (const [where, p] of all) {
      expect(p.steps.length, where).toBeGreaterThanOrEqual(2);
      expect(falseMath(p), where).toEqual([]);
      expect(unfinishedMath({ ...p, promptText: "", promptLatex: "", misconceptions: [], choices: null }), where).toEqual([]);
    }
  });

  it("reaches the answer", () => {
    for (const [where, p] of all) {
      if (!/\d/.test(answers(p)[0]!) || !(marked(p)?.latex ?? p.answer.canonical)) continue;
      if (marked(p) && !marked(p)!.latex) continue;
      const shown = squash(p.steps.map((s) => `${s.annotation} ${s.latex ?? ""}`).join(" "));
      expect(answers(p).some((a) => shown.includes(squash(a))), `${where}: ${answers(p)[0]}\n${p.steps.map((s) => s.latex).join("\n")}`).toBe(true);
    }
  });
});

it("words the question itself cleanly", () => {
  for (let seed = 0; seed < 4000; seed++) {
    expect(generateSkill("U9.S1", seed, { surface: "study" }).promptText).not.toContain("+ 0 = 0");
    expect(generateSkill("U6.S4", seed, { surface: "study" }).promptText).not.toMatch(/[a-z] The |\. [a-z]/);
    expect(generateSkill("U4.S7", ownUnitSeed(seed * 101), { surface: "exam" }).promptText).not.toMatch(/positive solution to \$x\^2/);
  }
});
