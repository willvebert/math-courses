import { describe, expect, it } from "vitest";
import { gradeResponse } from "@vdm/math-kernel";
import { engine as satEngine } from "../../courses/sat-math/engine.ts";
import { engine as actEngine } from "../../courses/act-math/engine.ts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";

const NEW_FORMS = ["prime_factorization", "scientific_notation", "simplified_radical", "exact_pi", "factored_complete", "factored_gcf"];

describe("new expression format nudges stay opt-in", () => {
  it("equivalent expressions are correct when no required form is set", () => {
    expect(gradeResponse("4 * 20", { type: "expression", canonical: "80" }).status).toBe("correct");
    expect(gradeResponse("0.025", { type: "expression", canonical: "2.5 * 10^-2" }).status).toBe("correct");
    expect(gradeResponse("sqrt(8)", { type: "expression", canonical: "2sqrt(2)" }).status).toBe("correct");
    expect(gradeResponse("2 * 2 * 5", { type: "expression", canonical: "2^2 * 5", meta: { requiredForm: "any" } }).status).toBe("correct");
  });

  it("no SAT or ACT item sets one of the new required forms", () => {
    for (const [name, eng, skills] of [["sat", satEngine, SAT_SKILLS], ["act", actEngine, ACT_SKILLS]] as const) {
      for (const sk of skills) {
        for (let seed = 1; seed <= 6; seed++) {
          const p = eng.generate(sk.id, seed, { surface: "study" });
          expect(NEW_FORMS, `${name} ${sk.id} seed ${seed}`).not.toContain(p.answer.meta?.requiredForm as string);
        }
      }
    }
  });
});
