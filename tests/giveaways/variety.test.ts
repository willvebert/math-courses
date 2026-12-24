import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { chain, close, evalMath } from "../worked-steps/evaluate.ts";

/* Skills that once had 3 to 6 questions. Each must keep at least 40, and every one must have exactly one right answer. */

const MINIMUM = 40;
const SEEDS = Array.from({ length: 800 }, (_, i) => i + 1);
const SURFACES = ["study", "drill"] as const;
type Course = typeof algebra1;
const SKILLS: Array<[name: string, course: Course, id: string]> = [
  ["Algebra 1 1.5", algebra1, "U1.S5"],
  ["Algebra 1 2.4", algebra1, "U2.S4"],
  ["Algebra 1 5.7", algebra1, "U5.S7"],
  ["Algebra 1 6.4", algebra1, "U6.S4"],
  ["Algebra 1 7.5", algebra1, "U7.S5"],
  ["Algebra 1 9.5", algebra1, "U9.S5"],
  ["Prealgebra 4.5", prealgebra, "U4.S5"]
];

const cache = new Map<string, ProblemObject[]>();
function questions(course: Course, id: string, surface: "study" | "drill"): ProblemObject[] {
  const key = `${course === algebra1 ? "a" : "p"}${id}${surface}`;
  if (!cache.has(key)) cache.set(key, SEEDS.map((seed) => course.generate(id, seed, { surface })));
  return cache.get(key)!;
}
/** The words and math of a question. A new picture or a new `r` alone does not count as a new question. */
const wording = (p: ProblemObject) => `${p.promptText} ${p.promptLatex ?? ""}`.replace(/r = [\d.]+/, "r");
const right = (p: ProblemObject) => p.choices!.find((c) => c.isCorrect)!.label;
const unique = (list: ProblemObject[]) => [...new Map(list.map((p) => [wording(p), p])).values()];

describe("skills that need many different questions", () => {
  it.each(SKILLS)("%s has at least 40", (_, course, id) => {
    for (const surface of SURFACES) expect(new Set(questions(course, id, surface).map(wording)).size, surface).toBeGreaterThanOrEqual(MINIMUM);
  });

  it.each(SKILLS)("%s: four different choices, with the right one spread over A to D", (_, course, id) => {
    const places = new Map<string, number>();
    for (const p of questions(course, id, "drill")) {
      expect(new Set(p.choices!.map((c) => c.label)).size, wording(p)).toBe(4);
      expect(p.choices!.filter((c) => c.isCorrect)).toHaveLength(1);
      places.set(p.answer.canonical, (places.get(p.answer.canonical) ?? 0) + 1);
    }
    for (const letter of ["A", "B", "C", "D"]) expect(places.get(letter) ?? 0, letter).toBeGreaterThan(SEEDS.length * 0.15);
  });
});

describe("rearranged formulas", () => {
  const LETTERS = [..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const samples = [0, 1, 2].map((j) => Object.fromEntries(LETTERS.map((v, i) => [v, 2.3 + 0.37 * ((i * 11 + j * 5) % 17)])));

  it.each([["Algebra 1 1.5", algebra1, "U1.S5"], ["Prealgebra 4.5", prealgebra, "U4.S5"]] as Array<[string, Course, string]>)(
    "%s: the answer solves the printed formula, and every wrong choice is wrong",
    (_, course, id) => {
      const drills = questions(course, id, "drill");
      const seen = new Set<string>();
      questions(course, id, "study").forEach((p, i) => {
        if (seen.has(wording(p))) return;
        seen.add(wording(p));
        const formula = p.promptLatex ?? /\$([^$]+)\$/.exec(p.promptText)![1]!;
        const [target, answer] = p.answer.latex!.split(/ = (.*)/s) as [string, string];
        const [left, , rhs] = chain(formula) as [string, string, string];
        for (const env of samples) {
          const full = { ...env, [target]: evalMath(answer, env) };
          expect(close(evalMath(left, full), evalMath(rhs, full)), `${formula} -> ${p.answer.latex}`).toBe(true);
        }
        // Typed answers: the key, and the same answer as printed.
        expect(gradeItem(p, p.answer.canonical).status, p.answer.canonical).toBe("correct");
        expect(gradeItem(p, p.answer.latex!).status, p.answer.latex!).toBe("correct");
        const drill = drills[i]!;
        expect(wording(drill)).toBe(wording(p));
        for (const c of drill.choices!) expect(gradeItem(p, c.latex!).status === "correct", `${formula}: ${c.latex}`).toBe(c.isCorrect);
      });
    }
  );
});

describe("best-method questions have one best method", () => {
  const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
  /** a, b and c of a quadratic, found from its values. */
  const quadratic = (s: string): [number, number, number] => {
    const [f0, f1, f_1] = [0, 1, -1].map((x) => evalMath(s, { x })) as [number, number, number];
    return [(f1 + f_1) / 2 - f0, (f1 - f_1) / 2, f0].map((v) => Math.round(v) + 0) as [number, number, number];
  };

  it("2.4 systems", () => {
    for (const p of unique(questions(algebra1, "U2.S4", "study"))) {
      const lines = /\{cases\} (.*) \\\\ (.*) \\end/.exec(p.promptLatex!)!.slice(1);
      const isolated = lines.filter((l) => /^[xy] = /.test(l)).length;
      const rows = lines.map((l) => {
        const [a, b] = l.split(" = ") as [string, string];
        const f = (x: number, y: number) => evalMath(a, { x, y }) - evalMath(b, { x, y });
        return [f(1, 0) - f(0, 0), f(0, 1) - f(0, 0), -f(0, 0)].map((v) => Math.round(v)) as [number, number, number];
      }) as [[number, number, number], [number, number, number]];
      const [[a, b, c], [d, e, f]] = rows;
      const det = a * e - b * d;
      expect(det, p.promptLatex!).not.toBe(0);
      for (const v of [(c * e - b * f) / det, (a * f - c * d) / det]) expect(Number.isInteger(v), p.promptLatex!).toBe(true);
      const matches = Math.abs(a) === Math.abs(d) || Math.abs(b) === Math.abs(e);
      const best = isolated === 2 ? "Graphing" : isolated === 1 ? "Substitution" : matches ? "Elimination (Add/Sub)" : "Elimination (Multiply First)";
      expect(right(p), p.promptLatex!).toBe(best);
      // A bare x or y in a standard-form pair would make substitution just as quick.
      if (isolated === 0) for (const n of [a, b, d, e]) expect(Math.abs(n), p.promptLatex!).toBeGreaterThan(1);
    }
  });

  it("5.7 factoring", () => {
    for (const p of unique(questions(algebra1, "U5.S7", "study"))) {
      const [a, b, c] = quadratic(p.promptLatex!);
      expect(isSquare(b * b - 4 * a * c), `${p.promptLatex} factors`).toBe(true);
      const best = gcd(gcd(a, b), c) > 1 ? "Factor Out GCF First" : b === 0 ? "Difference of Squares" : a === 1 ? "Monic Trinomial" : "AC Method / Grouping";
      expect(right(p), p.promptLatex!).toBe(best);
    }
  });

  it("7.5 quadratic equations", () => {
    for (const p of unique(questions(algebra1, "U7.S5", "study"))) {
      const [lhs, rhs] = p.promptLatex!.split(" = ") as [string, string];
      const [a, b, c0] = quadratic(lhs);
      const c = c0 - Number(rhs);
      const disc = b * b - 4 * a * c;
      expect(disc, p.promptLatex!).toBeGreaterThan(0);
      const best = lhs.includes(")^2") ? "Square-Root Property" : isSquare(disc) ? "Factoring (Zero-Product)" : a === 1 && b % 2 === 0 ? "Completing the Square" : "Quadratic Formula";
      expect(right(p), p.promptLatex!).toBe(best);
      if (best === "Square-Root Property") expect(isSquare(disc), p.promptLatex!).toBe(true);
      if (best === "Factoring (Zero-Product)") expect(b % 2, p.promptLatex!).not.toBe(0);
    }
  });

  it("6.4 forms: all four choices are the same parabola, and only the right one shows the feature", () => {
    for (const p of unique(questions(algebra1, "U6.S4", "study"))) {
      const bodies = p.choices!.map((c) => /f\(x\) = (.+)\$$/.exec(c.label)![1]!);
      for (const x of [-3, 0.5, 2, 6]) for (const b of bodies) expect(close(evalMath(b, { x }), evalMath(bodies[0]!, { x })), p.choices!.map((c) => c.label).join(" | ")).toBe(true);
      const point = /\((-?\d+), (-?\d+)\)/.exec(p.promptText);
      if (point) expect(evalMath(bodies[0]!, { x: Number(point[1]) })).toBe(Number(point[2]));
      const shows: Array<[RegExp, (b: string) => boolean]> = [
        [/vertex/, (b) => /\)\^2/.test(b)],
        [/zeros/, (b) => /^-?\d*\([^()]+\)\([^()]+\)$/.test(b)],
        [/constant term/, (b) => / [+-] \d+$/.test(b) && !/\)\^2/.test(b)]
      ];
      const [, has] = shows.find(([ask]) => ask.test(p.promptText))!;
      p.choices!.forEach((c, i) => expect(has(bodies[i]!), `${p.promptText} ${c.label}`).toBe(c.isCorrect));
    }
  });
});

describe("9.5 residual plots and studies", () => {
  it("has at least 20 stories, 20 fitted lines and 20 plots, each with the right conclusion", () => {
    const all = questions(algebra1, "U9.S5", "study");
    const plots = all.filter((p) => p.visual);
    expect(new Set(all.filter((p) => !p.visual).map(wording)).size).toBeGreaterThanOrEqual(20);
    expect(new Set(plots.map(wording)).size).toBeGreaterThanOrEqual(20);
    expect(new Set(plots.map((p) => JSON.stringify(p.visual))).size).toBeGreaterThanOrEqual(20);
    for (const p of plots) {
      const e = (p.visual as unknown as { data: { points: Array<{ y: number }> } }).data.points.map((q) => q.y);
      const label = right(p);
      const crossings = e.slice(1).filter((v, i) => v * e[i]! < 0).length;
      const where = `${label} ${e.join(", ")}`;
      if (/NOT appropriate/.test(label)) {
        // "cross the e = 0 line twice" is a true observation in the wrong choice.
        expect(crossings, where).toBe(2);
        expect(e[0]! > 0, where).toBe(/U-shaped/.test(label));
        expect(e[0]! > 0, where).toBe(e[7]! > 0);
      } else expect(crossings, where).toBeGreaterThanOrEqual(4);
    }
  });
});
