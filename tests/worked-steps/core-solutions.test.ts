/**
 * Every Prealgebra, Algebra 1 and Geometry question must come with a fully worked solution:
 * more than one step, the question's own numbers, true arithmetic, and the answer at the end.
 * `prealgebra.test.ts`, `algebra1.test.ts` and `geometry.test.ts` check each statement of the algebra on study questions.
 */
import type { CourseEngine, ProblemObject } from "@vdm/contracts";
import { gradeResponse } from "@vdm/math-kernel";
import { describe, expect, it } from "vitest";
import { ALG1_SKILLS } from "../../courses/algebra1/curriculum.ts";
import { engine as algebra1, getRefresher } from "../../courses/algebra1/engine.ts";
import { A2_SKILLS } from "../../courses/algebra2/curriculum.ts";
import { engine as algebra2 } from "../../courses/algebra2/engine.ts";
import { GEO_SKILLS } from "../../courses/geometry/curriculum.ts";
import { engine as geometry } from "../../courses/geometry/engine.ts";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { engine as prealgebra } from "../../courses/prealgebra/engine.ts";
import { checkWorkedSteps } from "./check.ts";
import { unfinishedMath } from "./display.ts";
import { chain, hasRelation, holds, variables } from "./evaluate.ts";

const SEEDS = Array.from({ length: 60 }, (_, i) => 1000 + i * 37);
const SURFACES = ["study", "drill", "exam"] as const;

/** Questions about ideas, words, letters or pictures. Their solutions explain; a calculation would be for show. */
const NO_ARITHMETIC = {
  prealgebra: ["U1.S1", "U4.S5", "U5.S1", "U5.S5"],
  algebra1: ["U1.S5", "U3.S2", "U3.S3", "U6.S4", "U9.S2", "U9.S5"],
  geometry: ["U3.S2", "U3.S3"],
  algebra2: ["U5.S1", "U5.S2", "U5.S3"]
};
/** These end in a statement that is false on purpose, such as 0 = 7, because the equation has no solution. */
const CONTRADICTION = /no (?:real )?solution/i;

const squash = (s: string) => s.replace(/\\left|\\right|\\[,;: ]|[\s{}$]/g, "").replace(/\\dfrac/g, "\\frac");
const texts = (p: ProblemObject) => p.steps.map((s) => `${s.latex ?? ""} ${s.annotation}`);

/** Statements made only of numbers, from the math of a step and from its note. */
function arithmetic(p: ProblemObject): string[] {
  const math = p.steps.flatMap((s) => [s.latex ?? "", ...[...s.annotation.replace(/\$[^$]+\$, which is false/g, "").matchAll(/(?<!\\)\$((?:\\\$|[^$])+)(?<!\\)\$/g)].map((m) => m[1]!)]);
  const parts = math.filter((s) => !/\\begin|\\gcd/.test(s)).flatMap((s) => s.split(/,\\;|,\s|,?\\quad|\\Rightarrow|\\implies|\\iff|\\to(?![a-z])|\\;|\\text\{ (?:or|and) \}/));
  return parts.map((s) => s.replace(/\\text\{ ?[a-zA-Z/]+\}/g, "").trim()).filter((s) => hasRelation(s) && variables(s).size === 0 && !/\\(?:text|pm|infty|Delta|hat)/.test(s) && chain(s).every((side) => side.trim()));
}

/** True when the end of the solution shows the answer: as printed, at the end of its own work (`x = \frac{35}{5} = 7`), or value by value. */
function reaches(p: ProblemObject): boolean {
  const last = p.steps.slice(-3);
  const end = squash(last.map((s) => `${s.latex ?? ""} ${s.annotation}`).join(" "));
  const answer = squash(p.answer.latex ?? p.answer.canonical);
  const solved = /^([a-z])(=|<|>|\\leq?|\\geq?)(.+)$/.exec(answer);
  if (end.includes(answer)) return true;
  if (solved && last.some((s) => squash(s.latex ?? "").startsWith(solved[1]! + solved[2]!) && squash(s.latex ?? "").endsWith(`=${solved[3]}`))) return true;
  return !solved && answer.split(/,|\\text\{or\}/).every((v) => end.includes(v.replace(/^\(|\)$/g, "")));
}

function problems(p: ProblemObject): string[] {
  const out: string[] = [];
  if (p.steps.length < 2) out.push("has only one step");
  if (p.steps.some((s) => s.annotation.trim().length < 4)) out.push("has a step without a note");
  out.push(...unfinishedMath(p));
  if (!texts(p).some((t) => CONTRADICTION.test(t))) {
    for (const s of arithmetic(p)) {
      let ok = false;
      try {
        ok = holds(s);
      } catch {
        out.push(`cannot read: ${s}`);
        continue;
      }
      if (!ok) out.push(`false: ${s}`);
    }
  }
  // The answer must be in the last three steps, as printed or value by value (a check may follow the answer).
  // A proof and a "select every" list explain each line or option instead (`geometry.test.ts`).
  if (!["choice", "proof", "multi_select"].includes(p.answer.type)) {
    if (!reaches(p)) out.push(`never reaches ${p.answer.latex ?? p.answer.canonical}`);
  }
  return out.map((s) => `${p.id} ${p.surface}: ${s}`);
}

const COURSES: ReadonlyArray<["prealgebra" | "algebra1" | "geometry" | "algebra2", CourseEngine, readonly string[]]> = [
  ["prealgebra", prealgebra, PREALG_SKILLS.map((s) => s.id)],
  ["algebra1", algebra1, ALG1_SKILLS.map((s) => s.id)],
  ["geometry", geometry, GEO_SKILLS.map((s) => s.id)],
  ["algebra2", algebra2, A2_SKILLS.map((s) => s.id)]
];

describe.each(COURSES)("%s: fully worked solutions", (course, engine, skills) => {
  it.each(skills)("%s: works every step with the question's numbers", (id) => {
    let calculated = 0;
    for (const surface of SURFACES) {
      for (const seed of SEEDS) {
        const p = engine.generate(id, seed, { surface });
        expect(problems(p)).toEqual([]);
        if (p.steps.some((s) => /\d/.test(s.latex ?? "") && hasRelation(s.latex ?? "")) || /\d.*(?:[+·-]|\\cdot) .*= -?\d/.test(p.steps.map((s) => s.annotation).join(" "))) calculated++;
      }
    }
    if (!NO_ARITHMETIC[course].includes(id)) expect(calculated / (SEEDS.length * SURFACES.length), `${id}: share of solutions that show a calculation`).toBeGreaterThan(0.5);
  });

  // Geometry and Algebra 2 worked-step algebra checks live in `geometry.test.ts` and `algebra2.test.ts`.
  if (course === "geometry" || course === "algebra2") return;

  it.each(skills)("%s: the test version is worked out correctly too", (id) => {
    for (const seed of SEEDS) {
      const report = checkWorkedSteps(engine.generate(id, seed, { surface: "exam" }), course);
      expect([...report.wrong, ...report.unread]).toEqual([]);
    }
  });
});

it("covers every skill in every core course", () => {
  expect(COURSES.map(([, , skills]) => skills.length)).toEqual([51, 52, 5, 6]);
});

describe("algebra1: questions outside the skill lists", () => {
  it("works out the corrected step in every find-the-mistake question", () => {
    const seen = new Set<string>();
    for (const skill of ALG1_SKILLS) for (const seed of SEEDS.slice(0, 5)) {
      const p = algebra1.generate(skill.id, seed, { surface: "exam", variant: "error_debug" });
      seen.add(p.promptText);
      expect(problems(p)).toEqual([]);
      expect(p.steps.some((s) => s.annotation === p.choices!.find((c) => c.isCorrect)!.label), "names the mistake").toBe(true);
    }
    expect(seen.size).toBe(9);
  });

  it.each(["REF.INT_FRAC", "REF.DIST_LIKE", "REF.SLOPE_INT", "REF.POWERS", "REF.SQUARES"] as const)("%s", (ref) => {
    for (const seed of SEEDS) expect(problems(getRefresher(ref, seed, "study"))).toEqual([]);
  });
});

it("writes the distribution refresher's answer without 0x or 1x, and still accepts those forms", () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 400; seed++) {
    const { answer, promptLatex } = getRefresher("REF.DIST_LIKE", seed, "study");
    const [k, a, b, c] = promptLatex!.match(/-?\d+/g)!.map(Number) as [number, number, number, number];
    const x = k * a + c;
    const n = k * b;
    expect(answer.canonical).toBe(x === 0 ? `${n}` : `${Math.abs(x) === 1 ? (x < 0 ? "-" : "") : x}x + ${n}`);
    expect(answer.latex).toBe(answer.canonical);
    for (const typed of [answer.canonical, `${x}x + ${n}`, `${n} + ${x}x`]) expect(gradeResponse(typed, answer).status, typed).toBe("correct");
    expect(gradeResponse(`${x + 1}x + ${n}`, answer).status).toBe("incorrect");
    if (Math.abs(x) <= 1) seen.add(String(x));
  }
  expect([...seen].sort()).toEqual(["-1", "0", "1"]);
});

describe("the checks themselves", () => {
  const good = () => structuredClone(prealgebra.generate("U8.S5", SEEDS[0]!, { surface: "study" }));
  it("reject a one-step solution, false arithmetic and a missing answer", () => {
    expect(problems(good())).toEqual([]);
    const short = good();
    short.steps = short.steps.slice(-1);
    expect(problems(short).join()).toContain("only one step");
    const wrong = good();
    wrong.steps[0]!.latex = "5 - 1 = 3";
    expect(problems(wrong).join()).toContain("false: 5 - 1 = 3");
    const lost = good();
    lost.steps = lost.steps.slice(0, 2);
    expect(problems(lost).join()).toContain("never reaches");
  });
});
