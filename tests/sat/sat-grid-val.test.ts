/** Exact Bluebook SPR grading, ported from the Practice Site's v32.4.27 grid QA (qa_v32_4_27_sat_grid.mjs). */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SATGridVal, gradeGrid, isGridCorrect } from "../../courses/sat-math/sat-grid-val.ts";

type Case = [answers: string[], accept: string[], reject: string[]];
const CASES: Case[] = [
  [["2/3"], ["2/3", "4/6", "6/9", "10/15", ".6666", ".6667", "0.666", "0.667"], [".66", "0.66", ".67", "0.67", "2/4", "3/4", "4/7", ".6665", ".6668", "0.668", "1/0", "2/0", "2/3 ", " 2/3", "2 /3", "+2/3", "2,3", "2/3%", "2/3$", "2e0", "31/2"]],
  [["-1/3"], ["-1/3", "-2/6", "-.3333", "-0.333"], ["-.33", "-0.33", "-.34", "-.333", "-0.334", "-.3332", "-0.332", "-.3334", "-3/-9", "--.3333", "-.33333"]],
  [["3.5"], ["3.5", "3.50", "7/2", "14/4", "3.500"], ["31/2", "3 1/2", "3,5", "3.51", "+3.5", "3.5.0"]],
  [["1/6"], ["1/6", "2/12", ".1666", ".1667", "0.166", "0.167"], [".16", ".1670", "0.17", ".1665", "0.168"]],
  [["29/3"], ["29/3", "9.666", "9.667"], ["9.66", "9.668", "9.6667", "9.67"]],
  [["203/50", "4.06"], ["4.06", "203/50", "406/100"], ["4.061", "4.05", "2.03"]],
  [["-49/150", "-.3266", "-.3267"], ["-49/150", "-.3266", "-.3267", "-0.326", "-0.327"], ["-.325", "-.328", "-.326", "-.327", "-.32", "-0.32"]],
  [["10/3", "15/4", "25/6", "3.75"], ["10/3", "3.333", "3.75", "15/4", "25/6", "4.166", "4.167"], ["3.331", "3.76", "4.168"]],
  [["3"], ["3", "3.0", "6/2", "9/3", "3.00"], ["3.001", "2.999", "3,", "+3", "3 ", "3%"]],
  [[".0014"], [".0014", "0.0014"], [".0015", ".0013", "0.001", "0.002"]]
];

describe("SATGridVal: accepted and rejected entries", () => {
  for (const [answers, accept, reject] of CASES) {
    it(`answers ${answers.join(" | ")}`, () => {
      for (const s of accept) {
        // Only strings that fit the actual Bluebook entry field can be accepted.
        const fits = s.length <= (s.startsWith("-") ? 6 : 5);
        expect(isGridCorrect(s, answers), `accept ${s}`).toBe(fits);
      }
      for (const s of reject) expect(isGridCorrect(s, answers), `reject ${s}`).toBe(false);
    });
  }

  it("enforces the 5/6 character caps on the scoring path", () => {
    expect(isGridCorrect("-.33333", ["-1/3"])).toBe(false);
    expect(isGridCorrect(".66666", ["2/3"])).toBe(false);
    expect(SATGridVal.limit("-1")).toBe(6);
    expect(SATGridVal.limit("1")).toBe(5);
    expect(SATGridVal.limit("\u22121")).toBe(6);
  });

  it("treats the Unicode minus like a hyphen", () => {
    expect(isGridCorrect("\u22121/3", ["-1/3"])).toBe(true);
  });

  it("never trims: surrounding or internal whitespace is a format error, not a free pass", () => {
    expect(gradeGrid(" 2/3", ["2/3"]).status).toBe("needs_format");
    expect(gradeGrid("2/3 ", ["2/3"]).status).toBe("needs_format");
  });

  it("names the Bluebook watch-out for each format mistake", () => {
    expect(gradeGrid("3 1/2", ["7/2"])).toMatchObject({ status: "needs_format", misconceptionTag: "sat_spr_no_mixed_number" });
    expect(gradeGrid("$12", ["12"])).toMatchObject({ status: "needs_format", misconceptionTag: "sat_spr_no_symbols" });
    expect(gradeGrid("1,000", ["1000"])).toMatchObject({ status: "needs_format", misconceptionTag: "sat_spr_no_symbols" });
    expect(gradeGrid("123456", ["123456"])).toMatchObject({ status: "needs_format", misconceptionTag: "sat_spr_too_long" });
    expect(gradeGrid(".67", ["2/3"])).toMatchObject({ status: "needs_format", misconceptionTag: "sat_spr_fill_box" });
    expect(gradeGrid("", ["1"]).status).toBe("invalid");
    expect(gradeGrid("1/0", ["1"]).status).toBe("invalid");
    expect(gradeGrid("7", ["8"]).status).toBe("incorrect");
  });

  it("supports interval answers and canonical/acceptedValues specs", () => {
    const iv = { interval: { min: 2, max: 5, minInclusive: false, maxInclusive: true } };
    expect(isGridCorrect("5", iv)).toBe(true);
    expect(isGridCorrect("2", iv)).toBe(false);
    expect(isGridCorrect("3.5", iv)).toBe(true);
    expect(isGridCorrect("1/2", { canonical: "1/2" })).toBe(true);
    expect(isGridCorrect("3/4", { acceptedValues: ["1/2", "3/4"] })).toBe(true);
  });

  it("isValid matches the shape and length rules", () => {
    for (const ok of ["1", "-1", ".5", "-.5", "12/5", "99999", "-12345", "0.25"]) expect(SATGridVal.isValid(ok), ok).toBe(true);
    for (const bad of ["", "1/0", "123456", "-123456", "1.2.3", "--1", "1/2/3", "a", "2,3"]) expect(SATGridVal.isValid(bad), bad).toBe(false);
  });
});

// The Practice Site's real 466 SPR records are not part of this repo. Point PRACTICE_SITE_DIR at the Practice
// Site's PRIVATE_QA_SITE folder to also verify every stored key self-scores.
const bankDir = process.env.PRACTICE_SITE_DIR;
describe.skipIf(!bankDir || !existsSync(`${bankDir}/bank/manifest.json`))("SATGridVal: Practice Site question bank", () => {
  it("every representable stored answer self-scores", () => {
    const dir = bankDir as string;
    const manifest = JSON.parse(readFileSync(`${dir}/bank/manifest.json`, "utf8")) as { parts: string[] };
    const bank = manifest.parts.flatMap((p) => JSON.parse(readFileSync(`${dir}/bank/${p}`, "utf8")) as Array<{ id: string; section: string; c?: string[]; a: string; answers?: string[] }>);
    const spr = bank.filter((q) => q.section === "Math" && !q.c?.length);
    expect(spr.length).toBeGreaterThan(400);
    for (const q of spr) {
      const options = q.answers?.length ? q.answers : [q.a];
      let any = false;
      for (const a of options) {
        if (a.length > (a.startsWith("-") ? 6 : 5) || !SATGridVal.isValid(a)) continue;
        expect(isGridCorrect(a, options), `${q.id}: ${a}`).toBe(true);
        any = true;
      }
      expect(any, `${q.id} needs a representable answer`).toBe(true);
    }
  });
});
