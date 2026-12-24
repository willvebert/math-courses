/**
 * Hints, mistake notes and worked solutions for every ACT question type: two hints, a second hint that uses the
 * question's own details, no hint that gives the answer away, one clear sentence on every wrong choice, and steps whose
 * arithmetic is right and that reach the answer.
 */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { FIGURE_TYPES } from "../../courses/act-math/generators/figures.ts";
import { HARD } from "../../courses/act-math/generators/hard.ts";
import { generateSkill } from "../../courses/act-math/generators/index.ts";
import { finish, metaOf } from "../../courses/act-math/generators/kit.ts";
import { late } from "../../courses/act-math/generators/late.ts";
import { LONG } from "../../courses/act-math/generators/long.ts";
import { hasRelation, holds, variables } from "../worked-steps/evaluate.ts";
import { unfinishedMath } from "../worked-steps/display.ts";

const SEEDS = Array.from({ length: 90 }, (_, i) => 5003 + i * 7919);
/** Types about a decision, where nothing is calculated. */
const DECISIONS = new Set(["U7.S3 plan", "U7.S3 conclusion", "U8.S2 backsolve", "U8.S2 triage"]);

/** Seeds for each surface, plus every hard, longer, figure and late type on its own, so that rare types are covered too. */
function questions(id: string): Array<[string, ProblemObject]> {
  const out: Array<[string, ProblemObject]> = [];
  const own = [...LONG.filter((t) => t.skill === id), ...FIGURE_TYPES.filter((t) => t.skill === id), ...(HARD[id] ? [HARD[id]] : []), ...(id === "U8.S2" ? [{ gen: late }] : [])];
  for (const seed of SEEDS) {
    for (const surface of ["study", "drill", "exam"] as const) out.push([surface, generateSkill(id, seed, { surface })]);
    for (const [i, t] of own.entries()) {
      const rng = createRng(deriveSeed("help", id, i, seed));
      out.push(["own", finish(id, seed, "study", rng, t.gen.make(rng, "study"))]);
    }
  }
  return out.map(([mode, p]) => [`${id} ${p.variant} ${mode} ${p.seed}`, p]);
}

const squash = (s: string): string => s.replace(/\\left|\\right|\\,|\\!|[\s$\\{}]/g, "").replace(/dfrac|tfrac/g, "frac");
const key = (p: ProblemObject) => p.choices!.find((c) => c.isCorrect)!;
/** The answer as it is printed, with the two sides of an equation in either order. */
const answers = (p: ProblemObject): string[] => {
  const text = key(p).latex ?? key(p).label;
  const sides = text.split(" = ");
  return [text, ...(sides.length === 2 ? [`${sides[1]} = ${sides[0]}`] : [])];
};
const mathIn = (s: string): string[] => [...s.matchAll(/(?<!\\)\$((?:\\\$|[^$])+)\$/g)].map((m) => m[1]!);

/** True when a hint states the answer: as a result (`= 12`, `is 12`), or word for word when it is an expression. */
export function givesAnswer(p: ProblemObject, hint: string): boolean {
  const printed = squash(p.promptText) + squash(JSON.stringify(p.visual ?? ""));
  return answers(p).some((a) => {
    const want = squash(a), text = want.replace(/[.*+?^$|()[\]\-/]/g, "\\$&");
    if (!/^-?(?:\d+(?:\.\d+)?|\d+\/\d+|frac\d+)(?:sqrt\d+|pi|circ)?$/.test(want)) return want.length > 2 && new RegExp(`(?<![\\w.-])${text}(?![\\w.])`).test(squash(hint)) && !printed.includes(want);
    if (want === "0") return false; // Hints say "set it equal to 0" whatever the answer is.
    if (new RegExp(`(?<![\\d.])${text}(?![\\d.]*\\d)`).test(printed)) return false;
    return new RegExp(`(?:=|answeris|valueis)${text}(?![\\d.]*\\d|[a-z(+\\-/^])`).test(squash(hint));
  });
}

/** Statements with numbers only, which can be recalculated. */
function falseMath(p: ProblemObject): string[] {
  const notes = p.choices!.map((c) => c.feedback ?? "");
  const lines = [...p.steps.map((s) => s.latex ?? ""), ...[...p.hints, ...notes, ...p.steps.map((s) => s.annotation)].flatMap(mathIn)];
  return lines
    .filter((l) => !l.includes("\\text{(false)}")) // A step that shows why something fails is false on purpose.
    .flatMap((l) => l.split(/\\Rightarrow|\\quad|\\text\{ ?(?:or|and) ?\}|\\ne\b.*|,(?!\d{3})|\\ |\\to/))
    .filter((s) => {
      if (!hasRelation(s) || variables(s).size > 0 || /\\ldots|\\sim|\\text|\^\\circ/.test(s)) return false;
      try {
        return !holds(s);
      } catch {
        return false; // Half of an inequality or a form the reader does not know.
      }
    });
}

it("notices a hint that gives the answer and a false calculation", () => {
  const p = generateSkill("U1.S4", 5003, { surface: "study" });
  expect(givesAnswer({ ...p, promptText: "", visual: null }, `Multiply to get $= ${key(p).latex}$.`)).toBe(true);
  expect(falseMath({ ...p, steps: [{ annotation: "Add.", latex: "2 + 2 = 5" }] })).toHaveLength(1);
});

describe.each(ACT_SKILLS.map((s) => s.id))("%s hints, notes and solutions", (id) => {
  const all = questions(id);

  it("gives two different hints, and the second uses the question's own details", () => {
    for (const [where, p] of all) {
      expect(p.hints, where).toHaveLength(2);
      expect(p.hints[0], where).not.toBe(p.hints[1]);
      if (!DECISIONS.has(`${id} ${p.variant}`)) expect(p.hints[1], `${where}: ${p.hints[1]}`).toMatch(/\d|\$/);
    }
  });

  it("never gives the answer away in a hint", () => {
    for (const [where, p] of all) for (const h of p.hints) expect(givesAnswer(p, h), `${where} (${answers(p)[0]}): ${h}`).toBe(false);
  });

  it("names the mistake behind every wrong choice, with a different note for each", () => {
    for (const [where, p] of all) {
      const notes = p.choices!.filter((c) => !c.isCorrect).map((c) => c.feedback ?? "");
      for (const n of notes) expect(n, where).toMatch(/^["$A-Z][\s\S]{18,}[.?"]$/);
      expect(new Set(notes).size, `${where}\n${notes.join("\n")}`).toBe(3);
    }
  });

  it("works the problem in at least two steps, with true arithmetic and finished math", () => {
    for (const [where, p] of all) {
      expect(p.steps.length, where).toBeGreaterThanOrEqual(2);
      expect(falseMath(p), where).toEqual([]);
      expect(unfinishedMath({ ...p, promptText: "", promptLatex: "", misconceptions: [] }), where).toEqual([]);
      const help = [...p.hints, ...p.choices!.map((c) => c.feedback ?? ""), ...p.steps.map((s) => `${s.annotation} ${s.latex ?? ""}`)].join(" ");
      expect(help, where).not.toMatch(/(?<!is )undefined|NaN|Infinity|\[object|\\"/);
    }
  });

  it("reaches the answer", () => {
    for (const [where, p] of all) {
      if (metaOf(p).mode === "verbal" || !key(p).latex) continue;
      const shown = squash(p.steps.map((s) => `${s.annotation} ${s.latex ?? ""}`).join(" "));
      expect(answers(p).some((a) => shown.includes(squash(a))), `${where}: ${answers(p)[0]}\n${p.steps.map((s) => s.latex).join("\n")}`).toBe(true);
    }
  });
});
