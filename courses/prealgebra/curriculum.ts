/**
 * Prealgebra v2 curriculum table: 10 units (`U0`–`U9`), 51 skills (`U0.S1`–`U9.S5`), 24 Micro-Labs,
 * and cross-course `conceptId`s aligned with SAT & ACT Foundation refresher links.
 */
import type { EarlierSkill } from "@vdm/contracts";

export type PrealgDomain = "A" | "B" | "C" | "D" | "E";
export type PrealgDrillFormat = "free_response" | "choice" | "multi_select";

export interface PrealgSkillRow {
  id: string;
  unit: string;
  title: string;
  conceptId: string;
  domain: PrealgDomain;
  drill: PrealgDrillFormat;
  microLabId: string | null;
  hasWordScaffold: boolean;
  prereqs: readonly string[];
}

export interface PrealgUnitRow {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  defaultWatchOuts: readonly string[];
  skills: readonly PrealgSkillRow[];
}

export const PREALG_UNITS: readonly PrealgUnitRow[] = [
  {
    id: "U0",
    number: 0,
    title: "Core Skills Check",
    subtitle: "Quick recall of multiplication facts, divisibility rules, prime factorization, and GCF/LCM.",
    defaultWatchOuts: ["fake_prime", "gcf_lcm_inversion"],
    skills: [
      { id: "U0.S1", unit: "U0", title: "Multiplication & division facts", conceptId: "num.facts.mul_div", domain: "A", drill: "free_response", microLabId: "U0.M1", hasWordScaffold: false, prereqs: [] },
      { id: "U0.S2", unit: "U0", title: "Divisibility rules (2, 3, 5, 9, 10) & factor pairs", conceptId: "num.divisibility.factors", domain: "A", drill: "multi_select", microLabId: "U0.M2", hasWordScaffold: false, prereqs: ["U0.S1"] },
      { id: "U0.S3", unit: "U0", title: "Prime factorization", conceptId: "num.primes.factorization", domain: "A", drill: "free_response", microLabId: "U0.M2", hasWordScaffold: false, prereqs: ["U0.S1", "U0.S2"] },
      { id: "U0.S4", unit: "U0", title: "GCF & LCM of two numbers", conceptId: "num.gcf_lcm.basics", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U0.S2", "U0.S3"] }
    ]
  },
  {
    id: "U1",
    number: 1,
    title: "Signed Numbers & Order of Operations",
    subtitle: "Absolute value, integer arithmetic, zero-division, sign-exponent traps, and GEMS.",
    defaultWatchOuts: ["double_neg_add_trap", "neg_base_paren_trap"],
    skills: [
      { id: "U1.S1", unit: "U1", title: "Signed numbers & absolute value", conceptId: "num.integers.abs_value", domain: "A", drill: "free_response", microLabId: "U1.M1", hasWordScaffold: false, prereqs: ["U0.S1"] },
      { id: "U1.S2", unit: "U1", title: "Adding & subtracting integers", conceptId: "num.integers.add_sub", domain: "A", drill: "free_response", microLabId: "U1.M2", hasWordScaffold: false, prereqs: ["U1.S1"] },
      { id: "U1.S3", unit: "U1", title: "Multiplying, dividing & zero rules", conceptId: "num.integers.mul_div_zero", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U0.S1", "U1.S2"] },
      { id: "U1.S4", unit: "U1", title: "Exponents with negative signs", conceptId: "num.exponents.neg_base", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U1.S3"] },
      { id: "U1.S5", unit: "U1", title: "Order of operations (GEMS) with negatives", conceptId: "num.ops.gems_order", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U1.S1", "U1.S2", "U1.S4"] }
    ]
  },
  {
    id: "U2",
    number: 2,
    title: "Rational Numbers",
    subtitle: "Reduced improper fractions, LCD alignment, pre-cancellation, complex fractions, and FDP benchmarks.",
    defaultWatchOuts: ["add_denominators_across", "forgot_reciprocal"],
    skills: [
      { id: "U2.S1", unit: "U2", title: "Reducing fractions via GCF & sign normalization", conceptId: "num.fractions.reduce_sign", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U0.S2", "U0.S4", "U1.S3"] },
      { id: "U2.S2", unit: "U2", title: "Adding & subtracting signed fractions", conceptId: "num.fractions.add_sub", domain: "A", drill: "free_response", microLabId: "U2.M1", hasWordScaffold: false, prereqs: ["U0.S4", "U1.S2", "U2.S1"] },
      { id: "U2.S3", unit: "U2", title: "Multiplying & dividing signed fractions", conceptId: "num.fractions.mul_div", domain: "A", drill: "free_response", microLabId: "U2.M2", hasWordScaffold: false, prereqs: ["U0.S2", "U1.S3", "U2.S1"] },
      { id: "U2.S4", unit: "U2", title: "Complex fractions", conceptId: "num.fractions.complex", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U1.S5", "U2.S2", "U2.S3"] },
      { id: "U2.S5", unit: "U2", title: "Signed decimals & FDP benchmarks", conceptId: "num.fractions.decimals", domain: "A", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U1.S2", "U1.S3", "U2.S1"] }
    ]
  },
  {
    id: "U3",
    number: 3,
    title: "Algebraic Expressions & Structure",
    subtitle: "Parenthesized negative substitution, sign-locked like terms, negative distribution traps, GCF factoring, and phrase translation.",
    defaultWatchOuts: ["pre_distributive_add", "partial_distribution_sign"],
    skills: [
      { id: "U3.S1", unit: "U3", title: "Evaluating expressions with negative/fractional inputs", conceptId: "alg.expr.evaluate_signed", domain: "B", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U1.S4", "U1.S5", "U2.S2"] },
      { id: "U3.S2", unit: "U3", title: "Combining like terms", conceptId: "alg.expr.like_terms", domain: "B", drill: "free_response", microLabId: "U3.M1", hasWordScaffold: false, prereqs: ["U1.S2", "U2.S2", "U3.S1"] },
      { id: "U3.S3", unit: "U3", title: "Distributive property & negative distribution traps", conceptId: "alg.expr.distribute_neg", domain: "B", drill: "free_response", microLabId: "U3.M2", hasWordScaffold: false, prereqs: ["U1.S3", "U3.S2"] },
      { id: "U3.S4", unit: "U3", title: "Factoring out the GCF", conceptId: "alg.expr.factor_gcf", domain: "B", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U0.S4", "U3.S3"] },
      { id: "U3.S5", unit: "U3", title: "Translating English phrases to expressions", conceptId: "alg.expr.translate_words", domain: "B", drill: "choice", microLabId: null, hasWordScaffold: false, prereqs: ["U3.S1", "U3.S3"] }
    ]
  },
  {
    id: "U4",
    number: 4,
    title: "Linear Equations in One Variable",
    subtitle: "Systematic inverse operations, special cases (No Solution vs. All Real), clearing fractions, literal formulas, and equation modeling.",
    defaultWatchOuts: ["same_side_sign_flip", "forgot_scale_constant"],
    skills: [
      { id: "U4.S1", unit: "U4", title: "1-step & 2-step linear equations", conceptId: "alg.linear.one_two_step", domain: "C", drill: "free_response", microLabId: "U4.M1", hasWordScaffold: false, prereqs: ["U1.S2", "U1.S3", "U2.S3"] },
      { id: "U4.S2", unit: "U4", title: "Multi-step linear equations", conceptId: "alg.linear.solve_one_var", domain: "C", drill: "free_response", microLabId: "U4.M2", hasWordScaffold: false, prereqs: ["U3.S2", "U3.S3", "U4.S1"] },
      { id: "U4.S3", unit: "U4", title: "Variables on both sides & special cases", conceptId: "alg.linear.both_sides_special", domain: "C", drill: "choice", microLabId: "U4.M2", hasWordScaffold: false, prereqs: ["U4.S2"] },
      { id: "U4.S4", unit: "U4", title: "Clearing fractions & decimals", conceptId: "alg.linear.clear_fractions", domain: "C", drill: "free_response", microLabId: "U4.M2", hasWordScaffold: false, prereqs: ["U0.S4", "U2.S3", "U4.S2"] },
      { id: "U4.S5", unit: "U4", title: "Literal equations & formulas", conceptId: "alg.linear.literal_formulas", domain: "C", drill: "choice", microLabId: "U4.M2", hasWordScaffold: false, prereqs: ["U4.S1", "U4.S2"] },
      { id: "U4.S6", unit: "U4", title: "Linear equation modeling", conceptId: "alg.linear.word_models", domain: "C", drill: "choice", microLabId: null, hasWordScaffold: true, prereqs: ["U3.S5", "U4.S2", "U4.S3"] }
    ]
  },
  {
    id: "U5",
    number: 5,
    title: "Linear Inequalities",
    subtitle: "Variable-on-right reading, sign-flip proof vs. phantom flip, multi-step inequalities, and compound AND / OR.",
    defaultWatchOuts: ["forgot_sign_flip", "arrow_tip_shading"],
    skills: [
      { id: "U5.S1", unit: "U5", title: "Inequality notation & number-line graphs", conceptId: "alg.ineq.notation_graph", domain: "C", drill: "choice", microLabId: "U5.M0", hasWordScaffold: false, prereqs: ["U1.S1"] },
      { id: "U5.S2", unit: "U5", title: "1- & 2-step inequalities with sign-flip", conceptId: "alg.ineq.one_two_step_flip", domain: "C", drill: "free_response", microLabId: "U5.M1", hasWordScaffold: false, prereqs: ["U4.S1", "U5.S1"] },
      { id: "U5.S3", unit: "U5", title: "Multi-step inequalities & variables on both sides", conceptId: "alg.ineq.multi_step", domain: "C", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U3.S3", "U4.S2", "U5.S2"] },
      { id: "U5.S4", unit: "U5", title: "Compound inequalities (AND / OR)", conceptId: "alg.ineq.compound_and_or", domain: "C", drill: "choice", microLabId: "U5.M2", hasWordScaffold: false, prereqs: ["U5.S1", "U5.S2", "U5.S3"] },
      { id: "U5.S5", unit: "U5", title: "Inequality boundary phrasing", conceptId: "alg.ineq.word_boundaries", domain: "C", drill: "choice", microLabId: null, hasWordScaffold: true, prereqs: ["U4.S6", "U5.S1", "U5.S2"] }
    ]
  },
  {
    id: "U6",
    number: 6,
    title: "Ratios, Proportions & Percent Change",
    subtitle: "Unit rates, proportional tables, protected binomial cross-products, dimensional analysis, and reverse-percent multipliers.",
    defaultWatchOuts: ["unprotected_binomial_cross", "reverse_percent_addback"],
    skills: [
      { id: "U6.S1", unit: "U6", title: "Unit rates & proportional tables", conceptId: "ratio.unit_rates.tables", domain: "C", drill: "choice", microLabId: null, hasWordScaffold: false, prereqs: ["U2.S1", "U2.S4"] },
      { id: "U6.S2", unit: "U6", title: "Algebraic proportions", conceptId: "ratio.proportion.scale", domain: "C", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U3.S3", "U4.S2", "U6.S1"] },
      { id: "U6.S3", unit: "U6", title: "Dimensional analysis / unit conversion", conceptId: "ratio.rates.units", domain: "C", drill: "free_response", microLabId: "U6.M2", hasWordScaffold: false, prereqs: ["U2.S3", "U6.S1"] },
      { id: "U6.S4", unit: "U6", title: "Mental-math percent equation", conceptId: "ratio.percent.equation", domain: "C", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U2.S5", "U4.S1"] },
      { id: "U6.S5", unit: "U6", title: "Percent increase/decrease & reverse-percent", conceptId: "ratio.percent.change", domain: "C", drill: "choice", microLabId: "U6.M1", hasWordScaffold: true, prereqs: ["U6.S4", "U4.S1"] }
    ]
  },
  {
    id: "U7",
    number: 7,
    title: "Exponents, Roots & Scientific Notation",
    subtitle: "Exponent laws with coefficients, zero & negative exponents, root bounding, exact simplified radicals, and scientific notation.",
    defaultWatchOuts: ["dropped_coeff_power", "neg_exp_as_neg_number"],
    skills: [
      { id: "U7.S1", unit: "U7", title: "Product, quotient & power-of-power rules", conceptId: "num.exponents.radicals", domain: "D", drill: "free_response", microLabId: "U7.M1", hasWordScaffold: false, prereqs: ["U1.S4"] },
      { id: "U7.S2", unit: "U7", title: "Zero & negative exponents", conceptId: "num.exponents.zero_neg", domain: "D", drill: "free_response", microLabId: "U7.M2", hasWordScaffold: false, prereqs: ["U1.S4", "U7.S1"] },
      { id: "U7.S3", unit: "U7", title: "Perfect squares, cubes & bounding roots", conceptId: "num.roots.squares_bounds", domain: "D", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U0.S1", "U1.S4"] },
      { id: "U7.S4", unit: "U7", title: "Simplifying square roots (exact radicals)", conceptId: "num.radicals.simplify_exact", domain: "D", drill: "free_response", microLabId: "U7.M3", hasWordScaffold: false, prereqs: ["U0.S3", "U7.S3"] },
      { id: "U7.S5", unit: "U7", title: "Scientific notation convert, multiply & divide", conceptId: "num.sci_notation.ops", domain: "D", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U2.S5", "U7.S1", "U7.S2"] }
    ]
  },
  {
    id: "U8",
    number: 8,
    title: "Coordinate Plane & Linear Relationships",
    subtitle: "Quadrants & axes, slope with double negatives, intercepts, rearranging Ax + By = C, non-unit tables, and interpreting m & b.",
    defaultWatchOuts: ["slope_inverted_run_over_rise", "unit_step_table_assumption"],
    skills: [
      { id: "U8.S1", unit: "U8", title: "Coordinate plane, quadrants & testing solutions", conceptId: "alg.linear.coord_plane", domain: "D", drill: "choice", microLabId: "U8.M0", hasWordScaffold: false, prereqs: ["U1.S1", "U3.S1"] },
      { id: "U8.S2", unit: "U8", title: "Slope from two points & graphs", conceptId: "alg.linear.slope_perp_graph", domain: "D", drill: "free_response", microLabId: "U8.M1", hasWordScaffold: false, prereqs: ["U1.S2", "U1.S3", "U2.S1"] },
      { id: "U8.S3", unit: "U8", title: "x- & y-intercepts and tables of values", conceptId: "alg.linear.intercepts_tables", domain: "D", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U4.S1", "U8.S1"] },
      { id: "U8.S4", unit: "U8", title: "Graphing y = mx + b & rearranging Ax + By = C", conceptId: "alg.linear.graph_rearrange", domain: "D", drill: "choice", microLabId: "U8.M1", hasWordScaffold: false, prereqs: ["U4.S5", "U8.S2"] },
      { id: "U8.S5", unit: "U8", title: "Writing y = mx + b from graph, table, or m & b", conceptId: "alg.linear.write_slope_intercept", domain: "D", drill: "free_response", microLabId: "U8.M2", hasWordScaffold: false, prereqs: ["U4.S1", "U8.S2", "U8.S4"] },
      { id: "U8.S6", unit: "U8", title: "Interpreting slope (m) & y-intercept (b) in context", conceptId: "alg.linear.model_interpret", domain: "D", drill: "choice", microLabId: null, hasWordScaffold: true, prereqs: ["U4.S6", "U8.S4", "U8.S5"] }
    ]
  },
  {
    id: "U9",
    number: 9,
    title: "Formula Geometry & Data",
    subtitle: "Algebraic angle pairs, exact π area & volume, Pythagorean triples/radicals, and mean/median/missing-value data.",
    defaultWatchOuts: ["diameter_used_as_radius", "pyth_always_add_hypotenuse"],
    skills: [
      { id: "U9.S1", unit: "U9", title: "Angle pairs & triangle angle sum", conceptId: "geo.angles.pairs_triangle", domain: "E", drill: "free_response", microLabId: null, hasWordScaffold: false, prereqs: ["U4.S2"] },
      { id: "U9.S2", unit: "U9", title: "Perimeter, area & circumference (exact in π)", conceptId: "geo.area.perimeter_circle_pi", domain: "E", drill: "free_response", microLabId: "U9.M2", hasWordScaffold: false, prereqs: ["U4.S5", "U7.S1"] },
      { id: "U9.S3", unit: "U9", title: "Volume of prisms & cylinders (exact in π)", conceptId: "geo.volume.prisms_cylinders", domain: "E", drill: "free_response", microLabId: "U9.M2", hasWordScaffold: false, prereqs: ["U4.S5", "U9.S2"] },
      { id: "U9.S4", unit: "U9", title: "Pythagorean theorem (triples, exact radicals, decimal)", conceptId: "geo.triangles.pythagorean", domain: "E", drill: "choice", microLabId: "U9.M1", hasWordScaffold: false, prereqs: ["U4.S2", "U7.S3", "U7.S4"] },
      { id: "U9.S5", unit: "U9", title: "Mean, median, mode, range & missing value", conceptId: "stats.center.mean_median_missing", domain: "E", drill: "free_response", microLabId: "U9.M3", hasWordScaffold: true, prereqs: ["U4.S1"] }
    ]
  }
];

export const PREALG_SKILLS: readonly PrealgSkillRow[] = PREALG_UNITS.flatMap((u) => u.skills);

export const PREALG_SKILL_BY_ID: Readonly<Record<string, PrealgSkillRow>> = Object.fromEntries(
  PREALG_SKILLS.map((s) => [s.id, s])
);

export const PREALG_READINESS_DOMAINS = [
  { id: "A", label: "Number Sense & Rational Fluency", units: ["U0", "U1", "U2"], finalItemCount: 6, isCore: true },
  { id: "B", label: "Algebraic Structure", units: ["U3"], finalItemCount: 4, isCore: true },
  { id: "C", label: "Equations, Inequalities & Proportions", units: ["U4", "U5", "U6"], finalItemCount: 9, isCore: true },
  { id: "D", label: "Exponents, Radicals & Linear Models", units: ["U7", "U8"], finalItemCount: 7, isCore: true },
  { id: "E", label: "Formula Geometry & Data", units: ["U9"], finalItemCount: 4, isCore: false }
] as const;

/**
 * Where a student can look back after three misses in a row: the earlier skill this one builds on, most useful first.
 * A `course` marks a skill in another course; its `title` is a copy, so the message works before that course loads
 * (`tests/ui/earlier-skills.test.tsx` keeps the copies in step). Skills not listed keep the link to their own lesson.
 */
export const PREALG_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U0.S2": [{ skill: "U0.S1" }],
  "U0.S3": [{ skill: "U0.S2" }],
  "U0.S4": [{ skill: "U0.S3" }],
  "U1.S2": [{ skill: "U1.S1" }],
  "U1.S3": [{ skill: "U0.S1" }, { skill: "U1.S2" }],
  "U1.S4": [{ skill: "U1.S3" }],
  "U1.S5": [{ skill: "U1.S4" }, { skill: "U1.S2" }],
  "U2.S1": [{ skill: "U0.S4" }, { skill: "U1.S3" }],
  "U2.S2": [{ skill: "U0.S4" }, { skill: "U2.S1" }],
  "U2.S3": [{ skill: "U2.S1" }, { skill: "U1.S3" }],
  "U2.S4": [{ skill: "U2.S3" }, { skill: "U2.S2" }],
  "U2.S5": [{ skill: "U2.S1" }, { skill: "U1.S2" }],
  "U3.S1": [{ skill: "U1.S5" }, { skill: "U1.S4" }],
  "U3.S2": [{ skill: "U1.S2" }, { skill: "U2.S2" }],
  "U3.S3": [{ skill: "U1.S3" }, { skill: "U3.S2" }],
  "U3.S4": [{ skill: "U0.S4" }, { skill: "U3.S3" }],
  "U3.S5": [{ skill: "U3.S1" }],
  "U4.S1": [{ skill: "U1.S2" }, { skill: "U1.S3" }],
  "U4.S2": [{ skill: "U4.S1" }, { skill: "U3.S3" }],
  "U4.S3": [{ skill: "U4.S2" }],
  "U4.S4": [{ skill: "U4.S2" }, { skill: "U0.S4" }],
  "U4.S5": [{ skill: "U4.S2" }],
  "U4.S6": [{ skill: "U3.S5" }, { skill: "U4.S2" }],
  "U5.S1": [{ skill: "U1.S1" }],
  "U5.S2": [{ skill: "U4.S1" }, { skill: "U5.S1" }],
  "U5.S3": [{ skill: "U5.S2" }, { skill: "U4.S2" }],
  "U5.S4": [{ skill: "U5.S2" }, { skill: "U5.S1" }],
  "U5.S5": [{ skill: "U5.S1" }, { skill: "U4.S6" }],
  "U6.S1": [{ skill: "U2.S1" }, { skill: "U2.S4" }],
  "U6.S2": [{ skill: "U6.S1" }, { skill: "U4.S2" }],
  "U6.S3": [{ skill: "U6.S1" }, { skill: "U2.S3" }],
  "U6.S4": [{ skill: "U2.S5" }, { skill: "U4.S1" }],
  "U6.S5": [{ skill: "U6.S4" }],
  "U7.S1": [{ skill: "U1.S4" }],
  "U7.S2": [{ skill: "U7.S1" }],
  "U7.S3": [{ skill: "U0.S1" }, { skill: "U1.S4" }],
  "U7.S4": [{ skill: "U7.S3" }, { skill: "U0.S3" }],
  "U7.S5": [{ skill: "U7.S2" }, { skill: "U2.S5" }],
  "U8.S1": [{ skill: "U1.S1" }, { skill: "U3.S1" }],
  "U8.S2": [{ skill: "U1.S2" }, { skill: "U2.S1" }],
  "U8.S3": [{ skill: "U8.S1" }, { skill: "U4.S1" }],
  "U8.S4": [{ skill: "U8.S2" }, { skill: "U4.S5" }],
  "U8.S5": [{ skill: "U8.S4" }, { skill: "U8.S2" }],
  "U8.S6": [{ skill: "U8.S5" }, { skill: "U4.S6" }],
  "U9.S1": [{ skill: "U4.S2" }],
  "U9.S2": [{ skill: "U4.S5" }],
  "U9.S3": [{ skill: "U9.S2" }],
  "U9.S4": [{ skill: "U7.S4" }, { skill: "U7.S3" }],
  "U9.S5": [{ skill: "U4.S1" }]
};
