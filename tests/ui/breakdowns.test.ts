/** The breakdowns approved on 2026-12-24 (docs/v2/audit/breakdown-plan.md): what each free step may show, and the approved samples. */
import { describe, expect, it } from "vitest";
import type { ProblemObject } from "@vdm/contracts";
import { listCourses } from "../../courses/registry.ts";

const SKILLS: ReadonlyArray<readonly [course: string, skill: string]> = [
  ["prealgebra", "U5.S5"], ["prealgebra", "U6.S5"], ["prealgebra", "U8.S6"], ["prealgebra", "U9.S5"],
  ["algebra1", "U4.S3"], ["algebra1", "U6.S5"]
];
/** The ACT types that had none. Its other types keep the breakdowns they had. */
const ACT_TYPES: Record<string, string[]> = { "U1.S6": ["figFill", "figTravel"], "U2.S3": ["figFee", "figPlans"], "U4.S4": ["figGrowth", "twoPaces"], "U5.S5": ["shaded", "figEll", "figFloor", "wholeUnits", "pens"] };

const questions = async (course: string, skill: string, surface: "study" | "drill" = "study"): Promise<ProblemObject[]> => {
  const mod = await listCourses({ dev: false }).find((c) => c.id === course)!.load();
  return Array.from({ length: 300 }, (_, i) => mod.engine.generate(skill, (i + 1) * 7919, { surface }));
};
const numbers = (s: string): number[] => (s.replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(\.\d+)?/g) ?? []).map(Number);
const plain = (s: string): string => s.replace(/[$\\*]/g, "").toLowerCase();
const answerOf = (p: ProblemObject): string => { const key = p.choices?.find((c) => c.isCorrect); return key ? (key.latex ?? key.label) : p.answer.canonical; };

/** Steps 1, 3 and 5 are free, and so are the clue names in step 2, which the phone shows. */
function check(p: ProblemObject): void {
  const w = p.wordScaffold!, answer = answerOf(p), where = `${p.id} ${JSON.stringify(w)}`;
  const free = [w.targetPrompt, w.targetQuantity, w.varPrompt, ...w.varOptions.map((o) => o.label), w.concreteCheck.prompt, w.concreteCheck.answer, w.sanityQuestion, w.sanityAnswer, w.unitTrapCheck, ...w.cluePhrases.map((c) => c.role)].join(" | ");
  const given = numbers(`${p.promptText} ${p.promptLatex ?? ""} ${JSON.stringify(p.visual)}`);
  if (/^-?\d+(\.\d+)?$/.test(answer)) expect(numbers(free).filter((n) => n === Math.abs(Number(answer)) && !given.includes(n)), where).toEqual([]);
  else expect(plain(free), where).not.toContain(plain(answer));
  for (const equation of [w.modelLatex, ...w.translationSteps.map((t) => t.mathLatex)]) if (/[+=<>]|\\[lg]e/.test(equation) && equation.length > 3) expect(free, where).not.toContain(equation);
  expect(w.varOptions.filter((o) => o.correct), where).toHaveLength(1);
}

describe("new word-problem breakdowns", () => {
  it.each(SKILLS)("%s %s: the free steps never show the answer or the equation", async (course, skill) => {
    for (const surface of ["study", "drill"] as const) {
      const some = (await questions(course, skill, surface)).filter((p) => p.wordScaffold && (skill !== "U4.S3" || /compounded/.test(p.promptText)));
      if (surface === "study") expect(some.length).toBeGreaterThan(50);
      some.forEach(check);
    }
  });
  it.each(Object.entries(ACT_TYPES))("act-math %s: the free steps never show the answer, and each clue is quoted from the question", async (skill, types) => {
    const all = await questions("act-math", skill);
    for (const type of types) {
      const some = all.filter((p) => p.variant === type);
      expect(some.length, type).toBeGreaterThan(0);
      for (const p of some) {
        check(p);
        for (const c of p.wordScaffold!.cluePhrases) expect(plain(p.promptText), p.id).toContain(plain(c.text));
      }
    }
  });
  it("quotes the limit the way the story prints it", async () => {
    for (const p of await questions("prealgebra", "U5.S5")) expect(plain(p.promptText), p.id).toContain(plain(p.wordScaffold!.cluePhrases[0]!.text));
  });
  it("tells which trial values fit, and leaves the limit itself to the student", async () => {
    for (const p of await questions("prealgebra", "U5.S5")) {
      const [, op, limit] = /^\w (<=|>=|<|>) (\d+)$/.exec(p.answer.canonical)!, L = Number(limit), w = p.wordScaffold!;
      const trials = [...w.concreteCheck.answer.matchAll(/(\d+): (yes|no)/g)].map((m) => [Number(m[1]), m[2]] as const);
      expect(trials).toHaveLength(2);
      for (const [n, says] of trials) { expect(n).not.toBe(L); expect(says, p.id).toBe((op!.startsWith("<") ? n < L : n > L) ? "yes" : "no"); }
    }
  });
  it("works out each trial correctly", async () => {
    for (const p of (await questions("prealgebra", "U9.S5")).filter((q) => q.wordScaffold)) {
      const [a, b, c, mean] = numbers(p.promptText) as [number, number, number, number];
      const x = Number(/x = (-?\d+)/.exec(p.wordScaffold!.concreteCheck.prompt)![1]);
      expect(x).toBeGreaterThan(0);
      expect(x).not.toBe(Number(p.answer.canonical));
      expect(p.wordScaffold!.concreteCheck.answer).toContain(`= ${(a + b + c + x) / 4}`);
      expect((a + b + c + x) / 4).not.toBe(mean);
    }
    for (const p of (await questions("algebra1", "U4.S3")).filter((q) => /compounded/.test(q.promptText))) {
      const P = Number(/\\\$(\d+)/.exec(p.promptText)![1]), rate = Number(/(\d+)% annual/.exec(p.promptText)![1]), n = Number(/n = (\d+)/.exec(p.promptText)![1]), t = Number(/for (\d+) years/.exec(p.promptText)![1]);
      const w = p.wordScaffold!, one = numbers(w.concreteCheck.answer.replace(/\.$/, ""));
      expect(one[1]!, p.id).toBeCloseTo(P * (1 + rate / 100 / n), 1);
      expect(Number(/be \\\$(\d+)/.exec(w.sanityQuestion)![1])).toBeCloseTo(P * (1 + (rate / 100) * t), 6);
      expect(Number(p.answer.canonical)).toBeGreaterThan(P * (1 + (rate / 100) * t));
    }
  });
});

describe("partly worked steps for reading the center of a circle", () => {
  it("leave the student something to solve", async () => {
    for (const p of (await questions("sat-math", "U9.S1")).filter((q) => q.variant === "center")) {
      const f = p.fadedSteps!;
      expect(f.steps.slice(0, f.shownStepCounts[0]).some((s) => s.latex!.includes(`= ${p.answer.canonical}`)), p.id).toBe(false);
    }
  });
});
