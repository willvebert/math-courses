/**
 * Algebra 2 curriculum: all 11 units and 64 skills from the approved plan
 * (`docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md`).
 *
 * The course serves only `FINISHED_UNITS`. A unit joins that list when it passes Section 3 of the build playbook.
 */
import type { EarlierSkill } from "@vdm/contracts";

/**
 * A Functions and their language
 * B Algebra: equations, polynomials, roots and fractions
 * C Function families: exponential, logarithmic, sequences and trigonometric
 * D Probability and statistics
 */
export type A2Domain = "A" | "B" | "C" | "D";
export type A2Drill = "typed" | "choice";

export interface A2SkillRow {
  id: string;
  unit: string;
  title: string;
  standard: string;
  conceptId: string;
  drill: A2Drill;
  microLabId: string | null;
  hasFadedSteps: boolean;
  hasWordScaffold: boolean;
}

export interface A2UnitRow {
  id: string;
  number: number;
  title: string;
  domain: A2Domain;
  days: number;
  skills: readonly A2SkillRow[];
}

const row = (
  id: string,
  title: string,
  standard: string,
  conceptId: string,
  drill: A2Drill,
  microLabId: string | null,
  hasFadedSteps: boolean,
  hasWordScaffold: boolean
): A2SkillRow => ({
  id,
  unit: id.split(".")[0]!,
  title,
  standard,
  conceptId,
  drill,
  microLabId,
  hasFadedSteps,
  hasWordScaffold
});

export const ALL_A2_UNITS: readonly A2UnitRow[] = [
  {
    id: "U1", number: 1, title: "Functions: Features, Transformations & Inverses", domain: "A", days: 13,
    skills: [
      row("U1.S1", "Domain, Range & Key Features", "F-IF.B.4–6", "fn.domain_range.intervals.features", "typed", null, false, true),
      row("U1.S2", "Parent Functions, Shifts & Reflections", "F-BF.B.3", "fn.transform.shifts_scale.parents", "typed", null, false, false),
      row("U1.S3", "Stretches, Compressions & Order of Moves", "F-BF.B.3", "fn.transform.shifts_scale.order", "typed", "U1.M1", false, false),
      row("U1.S4", "Piecewise, Step & Absolute-Value Functions", "F-IF.C.7b", "fn.piecewise.step_abs", "typed", null, false, true),
      row("U1.S5", "Combining & Composing Functions", "F-BF.A.1b–c", "fn.notation.eval_compose.rules", "typed", null, true, false),
      row("U1.S6", "Inverse Functions", "F-BF.B.4", "fn.inverse.algebraic", "typed", "U1.M2", true, false)
    ]
  },
  {
    id: "U2", number: 2, title: "Quadratics, Complex Numbers & Systems", domain: "B", days: 13,
    skills: [
      row("U2.S1", "Quadratic Structure & Substitution", "A-SSE.A.2, A-REI.B.4", "alg.quad.solve_roots.structure", "typed", null, true, false),
      row("U2.S2", "Complex Numbers", "N-CN.A.1–3", "num.complex.ops.arithmetic", "typed", "U2.M1", true, false),
      row("U2.S3", "Quadratics with Complex Solutions", "N-CN.C.7, A-REI.B.4b", "alg.quad.solve_roots.complex", "typed", null, true, false),
      row("U2.S4", "Quadratic Inequalities", "A-CED.A.1", "alg.ineq.quadratic", "typed", "U2.M2", false, true),
      row("U2.S5", "Systems in Three Variables", "A-CED.A.3, A-REI.C.6", "alg.systems.linear_solve.three_var", "typed", null, true, true),
      row("U2.S6", "Nonlinear Systems: Lines, Parabolas & Circles", "A-REI.C.7", "alg.systems.nonlinear_tangency.curves", "typed", null, true, false)
    ]
  },
  {
    id: "U3", number: 3, title: "Polynomials", domain: "B", days: 15,
    skills: [
      row("U3.S1", "Polynomial Operations & Identities", "A-APR.A.1, C.4", "alg.poly.multiply_special.identities", "typed", null, true, false),
      row("U3.S2", "Factoring Higher-Degree Polynomials", "A-SSE.A.2", "alg.poly.ops_factoring.higher_degree", "typed", null, true, false),
      row("U3.S3", "Dividing Polynomials", "A-APR.D.6", "alg.poly.division", "typed", null, true, false),
      row("U3.S4", "Remainder & Factor Theorems", "A-APR.B.2", "alg.poly.zeros_remainder.theorems", "typed", "U3.M1", false, false),
      row("U3.S5", "Finding Every Zero", "A-APR.B.3, N-CN.C.8–9 (+)", "alg.poly.zeros_factor_theorem.complex", "typed", null, true, false),
      row("U3.S6", "Graphs of Polynomial Functions", "F-IF.C.7c, A-APR.B.3", "alg.poly.graphs", "choice", "U3.M2", false, true),
      row("U3.S7", "The Binomial Theorem & Pascal's Triangle", "A-APR.C.5 (+)", "alg.poly.binomial_identity.expansion", "typed", null, true, false)
    ]
  },
  {
    id: "U4", number: 4, title: "Rational Exponents & Radical Functions", domain: "B", days: 11,
    skills: [
      row("U4.S1", "nth Roots & Rational Exponents", "N-RN.A.1–2, B.3", "fn.exp.laws_rational.nth_roots", "typed", null, true, false),
      row("U4.S2", "Operations with Radicals of Any Index", "N-RN.A.2", "alg.radicals.mul_rationalize.higher_index", "typed", null, true, false),
      row("U4.S3", "Graphs of Radical Functions", "F-IF.C.7b, F-BF.B.3", "fn.graph.radical", "typed", null, false, false),
      row("U4.S4", "Radical Equations & False Solutions", "A-REI.A.2", "alg.radicals.equations_extraneous.two_radicals", "typed", "U4.M1", true, false),
      row("U4.S5", "Radical Models & Rearranging Formulas", "A-CED.A.4, F-BF.B.4a", "alg.radicals.models", "typed", null, false, true)
    ]
  },
  {
    id: "U5", number: 5, title: "Rational Expressions & Functions", domain: "B", days: 13,
    skills: [
      row("U5.S1", "Simplifying Rational Expressions & Excluded Values", "A-APR.D.6", "alg.rational.division_holes.simplify", "typed", null, true, false),
      row("U5.S2", "Multiplying & Dividing Rational Expressions", "A-APR.D.7 (+)", "alg.rational.mul_div", "typed", null, true, false),
      row("U5.S3", "Adding & Subtracting; Complex Fractions", "A-APR.D.7 (+)", "alg.rational.add_sub", "typed", null, true, false),
      row("U5.S4", "Graphs of Rational Functions", "F-IF.C.7d (+)", "alg.rational.graphs", "typed", "U5.M1", false, false),
      row("U5.S5", "Rational Equations & Inequalities", "A-REI.A.2", "alg.rational.equations", "typed", null, true, false),
      row("U5.S6", "Rational Models: Variation, Work & Averages", "A-CED.A.1–2", "alg.rational.models", "typed", null, false, true)
    ]
  },
  {
    id: "U6", number: 6, title: "Exponential & Logarithmic Functions", domain: "C", days: 13,
    skills: [
      row("U6.S1", "Exponential Functions & Their Graphs", "F-IF.C.7e, F-BF.B.3", "fn.exp.graphs.transformations", "typed", null, false, false),
      row("U6.S2", "Growth, Decay & Equivalent Rates", "F-IF.C.8b, A-SSE.B.3c, F-LE.B.5", "fn.exp.period_rewrites.equivalent", "typed", null, false, true),
      row("U6.S3", "The Number e & Continuous Growth", "F-IF.C.8b, F-LE.B.5", "fn.exp.continuous", "typed", "U6.M1", false, true),
      row("U6.S4", "Logarithms as Exponents", "F-BF.B.5 (+), F-LE.A.4", "fn.log.meaning", "typed", "U6.M2", false, false),
      row("U6.S5", "Graphs of Logarithmic Functions", "F-IF.C.7e, F-BF.B.5 (+)", "fn.log.graphs", "typed", null, false, false),
      row("U6.S6", "Properties of Logarithms & Change of Base", "F-BF.B.5 (+), F-LE.A.4", "fn.log.properties", "typed", null, true, false)
    ]
  },
  {
    id: "U7", number: 7, title: "Exponential & Logarithmic Equations and Models", domain: "C", days: 11,
    skills: [
      row("U7.S1", "Exponential Equations", "F-LE.A.4", "fn.exp.solve", "typed", null, true, false),
      row("U7.S2", "Logarithmic Equations", "F-LE.A.4, A-REI.A.2", "fn.log.equations", "typed", null, true, false),
      row("U7.S3", "Half-Life, Doubling & Cooling", "F-LE.A.4, A-CED.A.1, F-BF.A.1b", "fn.exp.growth_decay.solve_time", "typed", null, false, true),
      row("U7.S4", "Choosing & Testing a Model", "S-ID.B.6a, F-LE.A.1, F-IF.C.9", "stats.bivar.scatter_residuals.model_choice", "choice", "U7.M1", false, true),
      row("U7.S5", "Solving Equations with Graphs & Tables", "A-REI.D.11", "fn.graph.solve_by_intersection", "typed", null, false, false)
    ]
  },
  {
    id: "U8", number: 8, title: "Sequences & Series", domain: "C", days: 11,
    skills: [
      row("U8.S1", "Arithmetic & Geometric Sequences", "F-IF.A.3, F-BF.A.2, F-LE.A.2", "alg.sequences.explicit_recursive", "typed", null, false, false),
      row("U8.S2", "Sigma Notation & Arithmetic Series", "A-SSE.B.4", "alg.sequences.arithmetic_series", "typed", null, true, false),
      row("U8.S3", "Finite Geometric Series", "A-SSE.B.4", "alg.sequences.geometric_series", "typed", null, true, false),
      row("U8.S4", "Infinite Geometric Series", "A-SSE.B.4", "alg.sequences.infinite_series", "typed", "U8.M1", false, false),
      row("U8.S5", "Saving & Borrowing with Series", "A-SSE.A.1, B.4, F-BF.A.1a", "alg.sequences.financial_models", "typed", null, false, true)
    ]
  },
  {
    id: "U9", number: 9, title: "Trigonometric Functions", domain: "C", days: 15,
    skills: [
      row("U9.S1", "Angles of Rotation & Radians", "F-TF.A.1", "trig.unit_circle.radians.rotation", "typed", null, false, true),
      row("U9.S2", "Sine, Cosine & Tangent on the Unit Circle", "F-TF.A.2", "trig.unit_circle.definitions", "typed", "U9.M1", false, false),
      row("U9.S3", "Exact Values & Reference Angles", "F-TF.A.3–4 (+)", "trig.unit_circle.exact_values", "typed", null, true, false),
      row("U9.S4", "Graphs of Sine & Cosine", "F-IF.C.7e, F-BF.B.3", "trig.graphs.amplitude_period", "typed", "U9.M2", false, false),
      row("U9.S5", "Phase Shifts & the Tangent Graph", "F-IF.C.7e, F-TF.A.4 (+)", "trig.graphs.phase_tangent", "choice", null, false, false),
      row("U9.S6", "Modeling Things That Repeat", "F-TF.B.5", "trig.graphs.models", "typed", null, false, true),
      row("U9.S7", "The Pythagorean Identity & Trig Equations", "F-TF.C.8", "trig.identities.pythagorean", "typed", null, true, false)
    ]
  },
  {
    id: "U10", number: 10, title: "Probability & Counting", domain: "D", days: 11,
    skills: [
      row("U10.S1", "Events, Venn Diagrams & the Addition Rule", "S-CP.A.1, B.7", "stats.prob.events_addition", "typed", null, false, true),
      row("U10.S2", "Independent Events & the Multiplication Rule", "S-CP.A.2, B.8 (+)", "stats.prob.independence", "typed", null, false, true),
      row("U10.S3", "Conditional Probability", "S-CP.A.3–6", "stats.prob.two_way_conditional.formula", "typed", "U10.M1", false, true),
      row("U10.S4", "Counting: Permutations & Combinations", "S-CP.B.9 (+)", "stats.counting.perm_comb", "typed", "U10.M2", false, true),
      row("U10.S5", "Expected Value, Repeated Trials & Fair Decisions", "S-MD.B.5–7 (+)", "stats.counting.expected.decisions", "typed", null, false, true)
    ]
  },
  {
    id: "U11", number: 11, title: "Statistics & Inference", domain: "D", days: 13,
    skills: [
      row("U11.S1", "The Normal Curve & the 68–95–99.7 Rule", "S-ID.A.4", "stats.spread.normal", "typed", null, false, true),
      row("U11.S2", "z-Scores & Areas Under the Curve", "S-ID.A.4", "stats.spread.normal.z_scores", "typed", null, false, true),
      row("U11.S3", "Samples, Surveys & Experiments", "S-IC.A.1, B.3", "stats.inf.sampling_moe_scope.design", "choice", null, false, false),
      row("U11.S4", "Sampling Variability & Simulation", "S-IC.A.2", "stats.inf.simulation", "typed", "U11.M1", false, false),
      row("U11.S5", "Estimates & Margin of Error", "S-IC.B.4", "stats.inf.margin_error", "typed", null, false, false),
      row("U11.S6", "Comparing Treatments & Judging Reports", "S-IC.B.5–6", "stats.inf.experiment_compare", "choice", "U11.M2", false, false)
    ]
  }
];

/** Units students can open. Unit 5 is the approved pilot. */
export const FINISHED_UNITS: readonly string[] = ["U5"];
export const A2_UNITS: readonly A2UnitRow[] = ALL_A2_UNITS.filter((u) => FINISHED_UNITS.includes(u.id));
export const A2_SKILLS: readonly A2SkillRow[] = A2_UNITS.flatMap((u) => u.skills);
export const A2_SKILL_BY_ID: Readonly<Record<string, A2SkillRow>> = Object.fromEntries(A2_SKILLS.map((s) => [s.id, s]));

/**
 * Look-back links offered after three misses in a row.
 * Deferred until Units 1–4 exist: U5.S4 → U1.S2 and U5.S5 → U4.S4 (recorded in 04-build-log.md).
 */
export const A2_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U5.S1": [
    { course: "algebra1", skill: "U5.S6", title: "Special Patterns & Complete Multi-Step Factoring" },
    { course: "prealgebra", skill: "U2.S1", title: "Reducing fractions via GCF & sign normalization" }
  ],
  "U5.S2": [
    { skill: "U5.S1" },
    { course: "prealgebra", skill: "U2.S3", title: "Multiplying & dividing signed fractions" }
  ],
  "U5.S3": [
    { skill: "U5.S1" },
    { course: "prealgebra", skill: "U2.S2", title: "Adding & subtracting signed fractions" }
  ],
  "U5.S4": [{ skill: "U5.S1" }],
  "U5.S5": [{ skill: "U5.S3" }],
  "U5.S6": [
    { skill: "U5.S5" },
    { course: "prealgebra", skill: "U6.S2", title: "Algebraic proportions" }
  ]
};
