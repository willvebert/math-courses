/** Phase C gate for the ACT permanent formula flashcard deck (`05` §2). */
import katex from "katex";
import "katex/contrib/mhchem";
import { describe, expect, it } from "vitest";
import { ACT_FORMULA_DECK } from "../../courses/act-math/formula-deck.ts";
import { ACT_SKILL_IDS } from "../../courses/act-math/curriculum.ts";

/** Independent programmatic recomputation for every apply card in the deck (never trust stored numbers). */
const RECOMPUTE: Record<string, () => number> = {
  slope: () => (17 - 5) / (6 - 2),
  point_slope: () => 3 + 4 * (5 - 2),
  slope_intercept: () => -2 * 3 + 9,
  midpoint: () => (-4 + 10) / 2,
  distance: () => Math.hypot(7 - 1, 10 - 2),
  circle_equation: () => Math.sqrt(49),
  quadratic_formula: () => (5 + Math.sqrt(5 * 5 - 4 * 1 * 6)) / 2,
  discriminant: () => (-5) ** 2 - 4 * 2 * 2,
  vieta_sum_product: () => -(-15) / 3,
  vertex_form: () => -(-12) / (2 * 2),
  diff_of_squares: () => 53 ** 2 - 47 ** 2,
  perfect_square_trinomial: () => 2 * 7,
  exponent_laws: () => 2 ** 7 * 2 ** -2 / 2 ** 2,
  percent_change: () => ((50 - 40) / 40) * 100,
  simple_interest: () => 500 * 0.06 * 4,
  compound_growth: () => 1000 * (1 + 0.1) ** 2,
  arith_term: () => 4 + (9 - 1) * 5,
  arith_sum: () => (10 * (2 + 20)) / 2,
  geo_term: () => 3 * 2 ** (5 - 1),
  geo_sum: () => (2 * (3 ** 4 - 1)) / (3 - 1),
  mean: () => (12 + 18 + 21 + 29) / 4,
  expected_value: () => 10 * 0.3 + 2 * 0.7,
  combinations: () => (7 * 6) / 2,
  permutations: () => 6 * 5 * 4,
  conditional_prob: () => 15 / 25,
  pythagorean_theorem: () => Math.hypot(5, 12),
  special_right_triangles: () => 14 / 2,
  sohcahtoa: () => 6 / 10,
  law_of_sines: () => (10 * 0.8) / 0.5,
  law_of_cosines: () => Math.sqrt(5 ** 2 + 8 ** 2 - 2 * 5 * 8 * Math.cos(Math.PI / 3)),
  polygon_angle_sum: () => 180 * (5 - 2),
  unit_circle_special: () => 4 * Math.sin(Math.PI / 6) + 2 * Math.cos(Math.PI / 3),
  pythagorean_identity: () => Math.sqrt(1 - 0.6 ** 2),
  trig_amp_period: () => 360 / 4,
  area_triangle: () => 0.5 * 10 * 7,
  area_trapezoid: () => 0.5 * (6 + 10) * 5,
  area_circle: () => (8 / 2) ** 2,
  circumference: () => 2 * 9,
  arc_length: () => (90 / 360) * 2 * 12,
  area_sector: () => (120 / 360) * 6 ** 2,
  vol_prism: () => 3 * 4 * 5,
  vol_cylinder: () => 3 ** 2 * 5,
  vol_cone: () => (1 / 3) * 3 ** 2 * 10,
  vol_sphere: () => (4 / 3) * 3 ** 3,
  vol_pyramid: () => (1 / 3) * 6 ** 2 * 7,
  sa_cylinder: () => 2 * 2 ** 2 + 2 * 2 * 5,
  sa_sphere: () => 4 * 4 ** 2
};

/** Every core formula named in spec 05 §2. */
const REQUIRED_SPEC_IDS = Object.keys(RECOMPUTE);

describe("ACT formula flashcard deck (spec 05 §2)", () => {
  it("has unique ids and covers every required formula in spec 05 §2", () => {
    const ids = ACT_FORMULA_DECK.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...REQUIRED_SPEC_IDS].sort());
    expect(ACT_FORMULA_DECK.length).toBe(47);
  });

  it("links every card to an existing ACT skill id", () => {
    const valid = new Set(ACT_SKILL_IDS);
    for (const entry of ACT_FORMULA_DECK) {
      expect(valid.has(entry.unlockedBySkill), `${entry.id} -> ${entry.unlockedBySkill}`).toBe(true);
    }
  });

  it("recomputes every apply card's numeric answer independently in code", () => {
    for (const entry of ACT_FORMULA_DECK) {
      const fn = RECOMPUTE[entry.id];
      expect(fn, `recompute ${entry.id}`).toBeDefined();
      expect(entry.apply.numericAnswer, entry.id).toBeCloseTo(fn!(), 6);
    }
  });

  it("parses every recall and apply LaTeX fragment cleanly in strict KaTeX HTML-only mode", () => {
    const checkTex = (label: string, tex: string) => {
      const html = katex.renderToString(tex, { throwOnError: true, trust: false, strict: "error", output: "html", displayMode: false });
      expect(html.includes("<math"), label).toBe(false);
    };
    const checkProse = (label: string, text: string) => {
      for (const m of text.matchAll(/\$([^$]+)\$/g)) checkTex(label, m[1]!);
    };
    for (const entry of ACT_FORMULA_DECK) {
      checkTex(`${entry.id}.recall.formulaLatex`, entry.recall.formulaLatex);
      checkProse(`${entry.id}.recall.prompt`, entry.recall.prompt);
      if (entry.recall.note) checkProse(`${entry.id}.recall.note`, entry.recall.note);
      checkTex(`${entry.id}.apply.answerLatex`, entry.apply.answerLatex);
      checkProse(`${entry.id}.apply.prompt`, entry.apply.prompt);
    }
  });
});
