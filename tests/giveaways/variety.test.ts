import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { engine as algebra2 } from "../../courses/algebra2/engine.ts";
import { engine as geometry } from "../../courses/geometry/engine.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";
import { chain, close, evalMath } from "../worked-steps/evaluate.ts";

/* Skills that once had fewer than 40 questions. Each must keep at least 40, and every one must have exactly one right answer. */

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
  ["Prealgebra 4.5", prealgebra, "U4.S5"],
  ["Algebra 1 4.1", algebra1, "U4.S1"],
  ["Algebra 1 4.4", algebra1, "U4.S4"],
  ["Algebra 1 4.5", algebra1, "U4.S5"],
  ["Algebra 1 6.5", algebra1, "U6.S5"],
  ["Algebra 1 8.2", algebra1, "U8.S2"],
  ["Algebra 1 9.2", algebra1, "U9.S2"],
  ["Prealgebra 1.4", prealgebra, "U1.S4"],
  ["Prealgebra 5.5", prealgebra, "U5.S5"],
  ["Prealgebra 6.5", prealgebra, "U6.S5"],
  ["Prealgebra 9.4", prealgebra, "U9.S4"],
  ["Geometry 3.1", geometry, "U3.S1"],
  ["Geometry 3.2", geometry, "U3.S2"],
  ["Geometry 3.3", geometry, "U3.S3"],
  ["Geometry 3.4", geometry, "U3.S4"],
  ["Geometry 3.5", geometry, "U3.S5"],
  ["Algebra 2 5.1", algebra2, "U5.S1"],
  ["Algebra 2 5.2", algebra2, "U5.S2"],
  ["Algebra 2 5.3", algebra2, "U5.S3"],
  ["Algebra 2 5.4", algebra2, "U5.S4"],
  ["Algebra 2 5.5", algebra2, "U5.S5"],
  ["Algebra 2 5.6", algebra2, "U5.S6"]
];
/** These ask for a typed answer on the phone too. */
const TYPED = [
  "Algebra 1 4.1", "Algebra 1 4.4", "Algebra 1 6.5", "Algebra 1 8.2", "Prealgebra 1.4",
  "Geometry 3.1", "Geometry 3.4", "Geometry 3.5",
  "Algebra 2 5.1", "Algebra 2 5.2", "Algebra 2 5.3", "Algebra 2 5.4", "Algebra 2 5.5", "Algebra 2 5.6"
];
/** These mix typed and multiple-choice questions. */
const MIXED = ["Prealgebra 6.5"];

const cache = new Map<string, ProblemObject[]>();
function questions(course: Course, id: string, surface: "study" | "drill"): ProblemObject[] {
  const key = `${course === algebra1 ? "a" : course === algebra2 ? "a2" : course === geometry ? "g" : "p"}${id}${surface}`;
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

  it.each(SKILLS.filter(([name]) => !TYPED.includes(name)))("%s: four different choices, with the right one spread over A to D", (name, course, id) => {
    const places = new Map<string, number>();
    const list = questions(course, id, "drill").filter((p) => p.choices || !MIXED.includes(name));
    expect(list.length).toBeGreaterThan(SEEDS.length / 5);
    for (const p of list) {
      expect(new Set(p.choices!.map((c) => c.label)).size, wording(p)).toBe(4);
      expect(p.choices!.filter((c) => c.isCorrect)).toHaveLength(1);
      places.set(p.answer.canonical, (places.get(p.answer.canonical) ?? 0) + 1);
    }
    for (const letter of ["A", "B", "C", "D"]) expect(places.get(letter) ?? 0, letter).toBeGreaterThan(list.length * 0.15);
  });

  it.each(SKILLS)("%s: the answer key grades as right, and no mistake message matches it", (_, course, id) => {
    for (const p of unique(questions(course, id, "study"))) {
      expect(gradeItem(p, p.answer.canonical).status, wording(p)).toBe("correct");
      for (const m of p.misconceptions) expect(m.match, wording(p)).not.toBe(p.answer.canonical);
    }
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

/** Every question of a skill, from both surfaces, once each. */
const every = (course: Course, id: string) => SURFACES.flatMap((s) => unique(questions(course, id, s)));
const nums = (s: string) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

describe("answers recalculated from the question alone", () => {
  it("Algebra 1 4.1 and Prealgebra 1.4 powers", () => {
    for (const p of [...every(algebra1, "U4.S1"), ...every(prealgebra, "U1.S4")]) expect(close(evalMath(p.promptLatex!), evalMath(p.answer.canonical)), p.promptLatex!).toBe(true);
  });

  it("Algebra 1 4.4 sequences", () => {
    for (const p of every(algebra1, "U4.S4")) {
      const [a, b, c] = p.promptLatex!.split(/,\\ /).slice(0, 3).map((t) => evalMath(t)) as [number, number, number];
      expect(close(b / a, c / b), p.promptLatex!).toBe(true);
      expect(close(evalMath(p.answer.canonical), (c * b) / a), p.promptLatex!).toBe(true);
      expect(a, "a first term equal to the ratio hides which one is raised to a power").not.toBe(b / a);
    }
  });

  it("Algebra 1 4.5 tables", () => {
    const settings = new Set<string>();
    for (const surface of SURFACES) {
      for (const p of questions(algebra1, "U4.S5", surface)) {
        const setting = /shows (.+?), \$f\(x\)\$/.exec(p.promptText);
        if (setting) settings.add(setting[1]!);
        expect(p.promptText).not.toMatch(/linear|exponential|constant|percent|doubl|tripl|each/i);
        const rows = (p.visual as unknown as { rows: string[][] }).rows.map((r) => r.map(Number));
        expect(rows.map((r) => r[0])).toEqual([0, 1, 2, 3]);
        const y = rows.map((r) => r[1]!);
        const same = (list: number[]) => list.every((v) => close(v, list[0]!));
        const diffs = y.slice(1).map((v, i) => v - y[i]!);
        const ratios = y.slice(1).map((v, i) => v / y[i]!);
        expect(same(diffs)).not.toBe(same(ratios));
        for (const c of p.choices!) {
          const n = nums(c.label)[0];
          const holds = c.label.startsWith("Linear") ? same(diffs) && diffs[0] === n : c.label.startsWith("Exponential") ? same(ratios) && ratios[0] === n : false;
          expect(holds, `${y} ${c.label}`).toBe(c.isCorrect);
        }
      }
    }
    expect(settings.size).toBeGreaterThanOrEqual(5);
  });

  it("Algebra 1 6.5 greatest fenced areas, with a rule that fits the fence", () => {
    const settings = new Set<string>();
    for (const p of every(algebra1, "U6.S5").filter((q) => /fence/.test(q.promptText))) {
      settings.add(p.promptText.replace(/\$[^$]+\$|\d+/g, "#"));
      const fence = nums(p.promptText)[0]!;
      const rule = /\$A\(x\) = ([^$]+)\$/.exec(p.promptText)![1]!;
      const area = (x: number) => (/three sides/.test(p.promptText) ? x * (fence - 2 * x) : x * (fence / 2 - x));
      let best = -Infinity;
      for (let x = 0; x <= fence / 2; x += 0.5) {
        expect(close(evalMath(rule, { x }), area(x)), p.promptText).toBe(true);
        best = Math.max(best, area(x));
      }
      expect(Number(p.answer.canonical), p.promptText).toBe(best);
    }
    expect(settings.size).toBeGreaterThanOrEqual(5);
    // About a quarter of the whole-number questions, so launches stay the main kind.
    for (const surface of SURFACES) {
      const share = questions(algebra1, "U6.S5", surface).filter((p) => /fence/.test(p.promptText)).length / SEEDS.length;
      expect(share, surface).toBeGreaterThan(0.08);
      expect(share, surface).toBeLessThan(0.32);
    }
  });

  it("Algebra 1 6.5 greatest heights", () => {
    const settings = new Set<string>();
    for (const p of every(algebra1, "U6.S5").filter((q) => !/fence/.test(q.promptText))) {
      settings.add(p.promptText.split(/'s height| upward/)[0]!);
      const rule = /\$h\(t\) = ([^$]+)\$/.exec(p.promptText)![1]!;
      let best = -Infinity;
      for (let t = 0; t <= 8; t += 0.125) best = Math.max(best, evalMath(rule, { t }));
      expect(Number(p.answer.canonical), p.promptText).toBe(best);
    }
    expect(settings.size).toBeGreaterThanOrEqual(10);
  });

  it("Algebra 1 8.2 radicals are equal to the question and fully simplified", () => {
    for (const p of every(algebra1, "U8.S2")) {
      expect(close(evalMath(p.promptLatex!), evalMath(p.answer.latex!)), p.promptLatex!).toBe(true);
      const inside = [...p.answer.latex!.matchAll(/\\sqrt\{(\d+)\}/g)].map((m) => Number(m[1]));
      expect(inside.length).toBeGreaterThan(0);
      expect(new Set(inside).size, p.answer.latex!).toBe(inside.length);
      for (const n of inside) for (const k of [2, 3, 5, 7]) expect(n % (k * k), p.answer.latex!).not.toBe(0);
    }
  });

  it("Algebra 1 9.2 spreads and shapes", () => {
    const seen = { dots: new Set<string>(), skewed: new Set<string>(), symmetric: new Set<string>() };
    for (const surface of SURFACES) {
      for (const p of questions(algebra1, "U9.S2", surface)) {
        const label = right(p);
        if (p.visual) {
          seen.dots.add(p.promptText.split(".")[0]!);
          const { seriesA, seriesB } = (p.visual as unknown as { data: Record<"seriesA" | "seriesB", number[]> }).data;
          const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
          const sd = (v: number[]) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)));
          const stated = nums(/mean \(\$(\d+)\$\)/.exec(p.promptText)![0])[0];
          expect([mean(seriesA), mean(seriesB)]).toEqual([stated, stated]);
          expect(seriesA.length).toBe(seriesB.length);
          const [wide, tight, name] = sd(seriesA) > sd(seriesB) ? [seriesA, seriesB, "Set A"] : [seriesB, seriesA, "Set B"];
          expect(sd(wide)).toBeGreaterThan(2 * sd(tight));
          expect(label.startsWith(`${name} has the larger`), label).toBe(true);
          const atCenter = (v: number[]) => v.filter((x) => x === stated).length;
          expect(atCenter(tight)).toBeGreaterThan(atCenter(wide));
        } else {
          const skewed = /strongly (?:left|right)-skewed .*outlier/.test(p.promptText);
          expect(skewed).not.toBe(/symmetric and bell-shaped with no outliers/.test(p.promptText));
          seen[skewed ? "skewed" : "symmetric"].add(p.promptText);
          expect(label).toMatch(skewed ? /^Median and IQR$/ : /^Mean and standard deviation$/);
          for (const c of p.choices!) if (!c.isCorrect) expect(c.label).not.toMatch(skewed ? /^Median and IQR$/ : /^Mean and standard deviation$/);
        }
      }
    }
    for (const [kind, set] of Object.entries(seen)) expect(set.size, kind).toBeGreaterThanOrEqual(5);
  });

  it("Prealgebra 5.5 phrases", () => {
    const PHRASES: Array<[RegExp, string]> = [[/at most|no more than/, "<="], [/at least|no fewer than/, ">="], [/exceed/, ">"], [/fewer than/, "<"]];
    const settings = new Map<string, Set<string>>();
    for (const p of unique(questions(prealgebra, "U5.S5", "drill"))) {
      const op = PHRASES.find(([words]) => words.test(p.promptText))![1];
      const [limit, ...rest] = nums(p.promptText);
      expect(rest, p.promptText).toEqual([]);
      const letter = right(p)[0]!;
      expect(p.promptText).toMatch(new RegExp(`\\b${letter}\\b`));
      expect(right(p)).toBe(`${letter} ${op} ${limit}`);
      expect(p.choices!.map((c) => c.label).sort()).toEqual(["<", "<=", ">", ">="].map((o) => `${letter} ${o} ${limit}`).sort());
      settings.set(op, (settings.get(op) ?? new Set()).add(p.promptText.replace(/\d+/, "")));
    }
    for (const set of settings.values()) expect(set.size).toBeGreaterThanOrEqual(4);
  });

  it("Prealgebra 6.5 percents", () => {
    const settings = new Set<string>();
    for (const p of every(prealgebra, "U6.S5")) {
      settings.add(p.promptText.replace(/\d+/g, "#"));
      const n = nums(p.promptText);
      if (p.choices) {
        const rate = n[0]! / 100;
        const up = /marked up|marks it up|goes up|rises|raised/.test(p.promptText);
        expect(up).not.toBe(/discounted|% off|reduced|falls/.test(p.promptText));
        for (const cost of [40, 170]) {
          const target = up ? cost + rate * cost : cost - rate * cost;
          for (const c of p.choices) expect(close(evalMath(c.label, { p: cost }), target), `${p.promptText} ${c.label}`).toBe(c.isCorrect);
        }
      } else if (/discount/.test(p.promptText)) {
        const [off, paid] = n as [number, number];
        const original = Number(p.answer.canonical);
        expect(close(original - (off / 100) * original, paid), p.promptText).toBe(true);
        expect(p.misconceptions.map((m) => Number(m.match))).toEqual([paid + (off / 100) * paid]);
      } else {
        const [from, to] = n as [number, number];
        expect(close(Number(p.answer.canonical), (Math.abs(to - from) / from) * 100), p.promptText).toBe(true);
        expect(p.promptText).toContain(to > from ? "percent increase" : "percent decrease");
        expect(Math.abs(Number(p.misconceptions[0]!.match) - (Math.abs(to - from) / to) * 100)).toBeLessThan(0.05);
      }
    }
    expect(settings.size).toBeGreaterThanOrEqual(20);
  });

  it("Prealgebra 9.4 triangles, with every phone choice from a mistake on the same triangle", () => {
    const value = (s: string) => evalMath(s.replace(/sqrt\((\d+)\)/, "\\sqrt{$1}"));
    for (const p of unique(questions(prealgebra, "U9.S4", "drill"))) {
      const [x, y] = nums(p.promptText) as [number, number];
      const side = /hypotenuse c = \d+ and leg/.test(p.promptText) ? Math.sqrt(x * x - y * y) : Math.sqrt(x * x + y * y);
      for (const c of p.choices!) {
        expect(close(value(c.label), side), `${p.promptText} ${c.label}`).toBe(c.isCorrect);
        expect(close(value(c.label), evalMath(c.latex!)), c.label).toBe(true);
        if (!c.isCorrect) expect(c.misconceptionTag, c.label).not.toBe("mobile_distractor");
      }
      expect(new Set(p.choices!.map((c) => value(c.label))).size).toBe(4);
    }
  });
});
