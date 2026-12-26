import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { engine as algebra1 } from "../../courses/algebra1/engine.ts";
import { engine as algebra2 } from "../../courses/algebra2/engine.ts";
import { ALG1_SKILLS } from "../../courses/algebra1/curriculum.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const SURFACES = ["study", "drill"] as const;
type Course = typeof algebra1;
const questions = (course: Course, id: string, surface: "study" | "drill") => SEEDS.map((seed) => course.generate(id, seed, { surface }));
const numbers = (s: string) => s.match(/-?\d+/g) ?? [];
const mentions = (text: string, n: string) => new RegExp(`(?<![\\d.])${n.replace(/[.]/g, "\\.")}(?!\\d|\\.\\d)`).test(text);

describe("Prealgebra questions do not show their answers", () => {
  it("5.1 prints no inequality over a graph, and shades nothing when rewriting", () => {
    for (const surface of SURFACES) {
      for (const p of questions(prealgebra, "U5.S1", surface)) {
        const intervals = p.visual && "intervals" in p.visual ? p.visual.intervals : null;
        if (/^Rewrite/.test(p.promptText)) expect(intervals).toEqual([]);
        else {
          expect(p.promptLatex).toBeNull();
          expect(p.promptText).not.toMatch(/[<>≤≥\d]/);
          expect(intervals).toHaveLength(1);
        }
      }
    }
  });

  it("5.1 gives a different twin for a graph question", () => {
    for (const p of questions(prealgebra, "U5.S1", "study").slice(0, 60)) {
      const twin = prealgebra.generateTwin(p);
      expect([twin.promptText, twin.promptLatex, twin.visual]).not.toEqual([p.promptText, p.promptLatex, p.visual]);
    }
  });

  it("4.6 leaves the equation for the student to write", () => {
    for (const surface of SURFACES) for (const p of questions(prealgebra, "U4.S6", surface)) expect(p.promptLatex).toBeNull();
  });

  it("7.3 uses an example that is never the answer, and says to enter two numbers", () => {
    for (const p of questions(prealgebra, "U7.S3", "study").filter((q) => /consecutive/.test(q.promptText))) {
      expect(p.promptText).toContain("Enter two whole numbers, such as 20 and 21.");
      expect(p.answer.meta?.rawCanonical).not.toBe("20 and 21");
    }
  });

  it("4.4 and 6.2 ask for lowest terms, and send an unreduced fraction back to be reduced", () => {
    for (const id of ["U4.S4", "U6.S2"]) {
      const p = questions(prealgebra, id, "study").find((q) => /^x = -?\d+\/\d+$/.test(q.answer.canonical))!;
      expect(p.promptText).toContain("lowest terms");
      const [n, d] = numbers(p.answer.canonical).map(Number) as [number, number];
      expect(gradeItem(p, `x = ${n}/${d}`).status).toBe("correct");
      expect(gradeItem(p, `x = ${2 * n}/${2 * d}`)).toMatchObject({ status: "needs_format", nudgeCode: "reduce_fraction" });
    }
  });
});

describe("Prealgebra phone choices all answer the same question", () => {
  const right = (p: ProblemObject) => p.choices!.find((c) => c.isCorrect)!.label;
  const cases: Array<[id: string, shared: (label: string) => string]> = [
    ["U4.S5", (s) => s.split(" = ")[0]!],
    ["U4.S6", (s) => s.split(" = ")[0]!],
    ["U5.S1", (s) => numbers(s).join()],
    ["U5.S5", (s) => `${s[0]} ${numbers(s).join()}`]
  ];
  it.each(cases)("%s", (id, shared) => {
    const places = new Map<string, number>();
    for (const p of questions(prealgebra, id, "drill")) {
      expect(new Set(p.choices!.map((c) => c.label)).size).toBe(4);
      for (const c of p.choices!) {
        expect(shared(c.label)).toBe(shared(right(p)));
        if (!c.isCorrect) expect(c.misconceptionTag).not.toBe("mobile_distractor");
      }
      places.set(p.answer.canonical, (places.get(p.answer.canonical) ?? 0) + 1);
    }
    for (const letter of ["A", "B", "C", "D"]) expect(places.get(letter) ?? 0).toBeGreaterThan(SEEDS.length * 0.15);
  });

  it("4.6 lists its number choices from least to greatest", () => {
    for (const p of questions(prealgebra, "U4.S6", "drill")) {
      const values = p.choices!.map((c) => Number(numbers(c.label)[0]));
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });

  it.each(["U3.S5", "U5.S4", "U8.S4"])("%s uses four different choices about its own numbers, with feedback", (id) => {
    const places = new Map<string, number>();
    for (const p of questions(prealgebra, id, "drill")) {
      expect(new Set(p.choices!.map((c) => c.latex ?? c.label)).size, p.id).toBe(4);
      for (const c of p.choices!) {
        if (!c.latex) expect(c.label).not.toMatch(/<=|>=/);
        if (c.isCorrect) continue;
        expect(c.misconceptionTag).not.toBe("mobile_distractor");
        expect(c.feedback, `${p.id} ${c.label}`).not.toBe("");
      }
      places.set(p.answer.canonical, (places.get(p.answer.canonical) ?? 0) + 1);
    }
    for (const letter of ["A", "B", "C", "D"]) expect(places.get(letter) ?? 0).toBeGreaterThan(SEEDS.length * 0.15);
  });

  it("3.5 keeps the number from the phrase in every choice", () => {
    for (const p of questions(prealgebra, "U3.S5", "drill")) {
      const k = numbers(p.promptText)[0]!;
      for (const c of p.choices!) expect(numbers(c.latex!), `${p.promptText} ${c.latex}`).toContain(k);
    }
  });

  it("5.4 has only one choice with the right solutions", () => {
    /** Reads "-3 ≤ x < 2" or "x < -3 or x ≥ 2" and says whether x fits. */
    const fits = (choice: string, x: number) => {
      const flat = choice.replace(/\$/g, "").replace(/\\le\b/g, "<=").replace(/\\ge\b/g, ">=");
      const one = (l: number, op: string, r: number) => (op === "<" ? l < r : op === "<=" ? l <= r : op === ">" ? l > r : l >= r);
      const read = (part: string) => {
        const t = part.trim().split(/\s+/).map((w) => (w === "x" ? x : /^-?\d+$/.test(w) ? Number(w) : w)) as Array<number | string>;
        for (let i = 0; i + 2 < t.length; i += 2) if (!one(Number(t[i]), String(t[i + 1]), Number(t[i + 2]))) return false;
        return true;
      };
      return flat.split(" or ").some(read);
    };
    const tests = Array.from({ length: 141 }, (_, i) => i / 2 - 35);
    for (const p of questions(prealgebra, "U5.S4", "drill")) {
      const sets = p.choices!.map((c) => ({ ok: c.isCorrect, set: tests.map((x) => fits(c.latex ?? c.label, x)).join() }));
      const answer = sets.find((c) => c.ok)!.set;
      expect(sets.filter((c) => c.set === answer), `${p.promptLatex}`).toHaveLength(1);
    }
  });

  it("4.3 always offers two numbers, No Solution and All Real Numbers, in that order", () => {
    const zero = { offered: 0, right: 0 };
    for (const p of questions(prealgebra, "U4.S3", "drill")) {
      const labels = p.choices!.map((c) => c.label);
      expect(labels.slice(2), p.id).toEqual(["No Solution", "All Real Numbers"]);
      const [low, high] = labels.slice(0, 2).map((l) => Number(/^x = (-?\d+)$/.exec(l)![1])) as [number, number];
      expect(low).toBeLessThan(high);
      for (const c of p.choices!) if (!c.isCorrect) expect(c.feedback, `${p.id} ${c.label}`).not.toBe("");
      if (labels.includes("x = 0")) zero.offered++;
      if (right(p) === "x = 0") zero.right++;
    }
    expect(zero.right).toBeLessThan(zero.offered * 0.6);
  });

  it("4.3 keeps each solution line short enough for a phone", () => {
    for (const p of questions(prealgebra, "U4.S3", "drill")) for (const step of p.steps) expect(step.latex ?? "", p.id).not.toMatch(/implies/);
  });

  it("8.1 offers every quadrant and both axes on every location question", () => {
    const answers = new Set<string>();
    for (const surface of SURFACES) {
      for (const p of questions(prealgebra, "U8.S1", surface).filter((q) => /Where does/.test(q.promptText))) {
        expect(p.choices!.map((c) => c.label)).toEqual(["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "x-axis", "y-axis"]);
        const [x, y] = numbers(p.promptText).map(Number) as [number, number];
        expect(right(p)).toBe(x === 0 ? "y-axis" : y === 0 ? "x-axis" : `Quadrant ${x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III"}`);
        answers.add(right(p));
      }
    }
    expect(answers.size).toBe(6);
  });

  it("8.1 offers only ordered pairs for an ordered-pair question", () => {
    for (const p of questions(prealgebra, "U8.S1", "drill").filter((q) => /ordered pair/.test(q.promptText))) {
      for (const c of p.choices!) expect(c.label).toMatch(/^\(-?\d+, -?\d+\)$/);
      const x = numbers(right(p))[0];
      expect(p.choices!.filter((c) => numbers(c.label)[0] === x).length).toBeGreaterThan(1);
    }
  });
});

describe("Algebra 1 questions do not show their answers", () => {
  it("1.7 shades nothing on its number line", () => {
    for (const surface of SURFACES) for (const p of questions(algebra1, "U1.S7", surface)) expect(p.visual).toMatchObject({ type: "number-line", intervals: [], points: [] });
  });

  it("7.4 writes every choice in the same style", () => {
    for (const p of questions(algebra1, "U7.S4", "study")) {
      expect(p.choices!.map((c) => c.label).sort()).toEqual([
        "0 real solutions ($\\Delta < 0$)",
        "1 repeated real solution ($\\Delta = 0$)",
        "2 distinct real solutions ($\\Delta > 0$)",
        "Infinitely many real solutions"
      ]);
    }
  });

  it("9.2 offers the same four plain pairs every time", () => {
    for (const p of questions(algebra1, "U9.S2", "study").filter((q) => /Which pair/.test(q.promptText))) {
      expect(p.choices!.map((c) => c.label).sort()).toEqual(["Mean and IQR", "Mean and standard deviation", "Median and IQR", "Median and standard deviation"]);
    }
  });

  it("9.2 labels each wrong choice with a mistake about center or spread", () => {
    for (const p of questions(algebra1, "U9.S2", "study")) {
      const tag = /Which pair/.test(p.promptText) ? "center_spread_mismatch" : "sd_not_spread";
      for (const c of p.choices!) expect(c.misconceptionTag, c.label).toBe(c.isCorrect ? null : tag);
    }
  });

  it("9.1 writes each data value separately, so the list can wrap on a phone", () => {
    for (const p of questions(algebra1, "U9.S1", "study")) {
      const values = p.promptText.split("dataset: ")[1]!;
      expect(values).toMatch(/^(\$\d+\$, ){10}\$\d+\$\.$/);
    }
  });

  it("9.1 shows no finished box plot", () => {
    for (const surface of SURFACES) for (const p of questions(algebra1, "U9.S1", surface)) expect(p.visual).toBeNull();
  });
});

describe("Word-problem help does not show the answer", () => {
  const shown = (p: ProblemObject) => {
    const { modelCanonical: _hidden, ...panel } = p.wordScaffold!;
    return JSON.stringify(panel);
  };
  /** A number already printed in the question can appear in the help without giving anything away. */
  const inQuestion = (p: ProblemObject, n: string) => mentions(`${p.promptText} ${p.promptLatex ?? ""} ${JSON.stringify(p.visual)}`, n);

  it("Prealgebra 4.6", () => {
    for (const surface of SURFACES) {
      for (const p of questions(prealgebra, "U4.S6", surface)) {
        const answer = numbers(String(p.answer.meta?.rawCanonical))[0]!;
        if (!inQuestion(p, answer)) expect(mentions(shown(p), answer), `${p.id} ${shown(p)}`).toBe(false);
        expect(p.wordScaffold!.concreteCheck.prompt).not.toContain(`= ${answer}:`);
      }
    }
  });

  // 3.4 and 3.6 name a step count, and 9.4 a trial x-value, that can match the answer by chance.
  const BY_CHANCE = ["U3.S4", "U3.S6", "U9.S4"];
  it.each(ALG1_SKILLS.map((s) => s.id).filter((id) => questions(algebra1, id, "study").some((p) => p.wordScaffold)))("Algebra 1 %s", (id) => {
    for (const p of questions(algebra1, id, "study").filter((q) => q.wordScaffold)) {
      const text = shown(p);
      const { canonical, latex, type } = p.answer;
      if (type === "choice" || type === "equation") expect(text).not.toContain(JSON.stringify(latex ?? p.choices!.find((c) => c.isCorrect)!.label).slice(1, -1));
      else {
        if (!BY_CHANCE.includes(id) && !inQuestion(p, canonical)) expect(mentions(text, canonical), `${p.id} ${text}`).toBe(false);
        for (const t of [...p.wordScaffold!.translationSteps.map((s) => s.mathLatex), p.wordScaffold!.modelLatex, p.wordScaffold!.sanityAnswer]) expect(t.trim().endsWith(`= ${latex}`)).toBe(false);
      }
    }
  });

  it("Algebra 2 U5.S6 word-problem breakdowns never show the answer", () => {
    for (const p of questions(algebra2, "U5.S6", "study").filter((q) => q.wordScaffold)) {
      const w = p.wordScaffold!;
      const free = JSON.stringify([w.targetPrompt, w.targetQuantity, w.varPrompt, w.varOptions, w.concreteCheck, w.sanityQuestion, w.sanityAnswer]);
      const { canonical, type } = p.answer;
      if (type === "choice") {
        const rightChoice = p.choices!.find((c) => c.isCorrect)!;
        expect(free).not.toContain(rightChoice.latex ?? rightChoice.label);
      } else if (!inQuestion(p, canonical)) {
        expect(mentions(free, canonical), `${p.id} ${free}`).toBe(false);
      }
    }
  });
});
