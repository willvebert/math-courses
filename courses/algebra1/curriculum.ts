/**
 * Algebra 1 v2 curriculum table: 9 units (`U1`–`U9`), 52 skills (`U1.S1`–`U9.S5`),
 * canonical cross-course `conceptId`s (`docs/v2/concept-id-taxonomy.md`),
 * readiness domains, 30-week pacing metadata, per-skill prereqs, and 5 reactive refreshers.
 *
 * Kept separate from `config.ts` because `CourseConfigSchema.superRefine()` forbids
 * `pacing`, `readinessDomains`, `prereqUnits`, and `prereqSkills` on `subject: "math"`.
 */
import type { EarlierSkill } from "@vdm/contracts";

export type Alg1Domain = "A" | "B" | "C" | "D";
export type Alg1Drill = "free_response" | "choice" | "strategy";
export type Alg1RefresherId = "REF.INT_FRAC" | "REF.DIST_LIKE" | "REF.SLOPE_INT" | "REF.POWERS" | "REF.SQUARES";

export interface Alg1SkillRow {
  id: string;
  unit: string;
  title: string;
  ccss: string;
  conceptId: string;
  domain: Alg1Domain;
  drill: Alg1Drill;
  microLabId: string | null;
  hasFadedSteps: boolean;
  hasWordScaffold: boolean;
  refresherId: Alg1RefresherId | null;
  prereqs: readonly string[];
}

export interface Alg1UnitRow {
  id: string;
  number: number;
  title: string;
  domain: Alg1Domain;
  estimatedWeeks: number;
  skills: readonly Alg1SkillRow[];
}

export interface Alg1ReadinessDomain {
  id: Alg1Domain;
  label: string;
  units: readonly string[];
  finalItemCount: number;
}

export const ALGEBRA1_READINESS_DOMAINS: readonly Alg1ReadinessDomain[] = [
  { id: "A", label: "Linear Equations, Inequalities & Systems", units: ["U1", "U2"], finalItemCount: 7 },
  { id: "B", label: "Functions, Sequences & Exponential Models", units: ["U3", "U4"], finalItemCount: 7 },
  { id: "C", label: "Polynomials, Factoring & Quadratics", units: ["U5", "U6", "U7"], finalItemCount: 10 },
  { id: "D", label: "Radicals, Coordinate Geometry & Data Analysis", units: ["U8", "U9"], finalItemCount: 6 }
];

export const ALGEBRA1_PACING = {
  totalWeeks: 30,
  daysPerWeek: 4,
  dailyTargetMinutes: 35,
  stoppingNudgeMinutes: 45
} as const;

export const ALG1_REFRESHERS: Readonly<Record<Alg1RefresherId, { id: Alg1RefresherId; title: string; summary: string; units: readonly string[] }>> = {
  "REF.INT_FRAC": {
    id: "REF.INT_FRAC",
    title: "Signed Integer & Fraction Arithmetic",
    summary: "Quick warm-up on signed addition/subtraction, negative signs, and reducing fractions.",
    units: ["U1", "U2", "U3"]
  },
  "REF.DIST_LIKE": {
    id: "REF.DIST_LIKE",
    title: "Distributive Property & Combining Like Terms",
    summary: "Distribute negatives cleanly across parentheses and combine matching variable powers.",
    units: ["U1", "U2", "U5"]
  },
  "REF.SLOPE_INT": {
    id: "REF.SLOPE_INT",
    title: "Slope Formula & y = mx + b Basics",
    summary: "Compute rise-over-run slope from two points and identify slope and y-intercept.",
    units: ["U1", "U3"]
  },
  "REF.POWERS": {
    id: "REF.POWERS",
    title: "Integer Exponent Laws & Order of Operations",
    summary: "Product, quotient, power, zero, and negative exponent rules with signed bases.",
    units: ["U4", "U5"]
  },
  "REF.SQUARES": {
    id: "REF.SQUARES",
    title: "Perfect Squares (1²–15²) & Factor-Pair Fluency",
    summary: "Spot perfect squares quickly and find signed factor pairs with a target sum and product.",
    units: ["U5", "U7", "U8"]
  }
};

export const ALG1_UNITS: readonly Alg1UnitRow[] = [
  {
    id: "U1",
    number: 1,
    title: "Linear Models, Forms & Literal Equations",
    domain: "A",
    estimatedWeeks: 4,
    skills: [
      { id: "U1.S1", unit: "U1", title: "Point-Slope Form & Writing Linear Equations", ccss: "HSA-CED.A.2", conceptId: "alg.linear.point_slope", domain: "A", drill: "free_response", microLabId: "U1.M1", hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SLOPE_INT", prereqs: [] },
      { id: "U1.S2", unit: "U1", title: "Standard Form & Intercepts", ccss: "HSA-CED.A.2", conceptId: "alg.linear.standard_form", domain: "A", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SLOPE_INT", prereqs: ["U1.S1"] },
      { id: "U1.S3", unit: "U1", title: "Parallel & Perpendicular Lines", ccss: "HSG-GPE.B.5", conceptId: "alg.linear.slope_perp_graph", domain: "A", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SLOPE_INT", prereqs: ["U1.S1", "U1.S2"] },
      { id: "U1.S4", unit: "U1", title: "Linear Modeling & Word Problems", ccss: "HSA-CED.A.2", conceptId: "alg.linear.model_interpret", domain: "A", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: "REF.INT_FRAC", prereqs: ["U1.S1", "U1.S2"] },
      { id: "U1.S5", unit: "U1", title: "Literal Equations & Formula Rearrangement", ccss: "HSA-CED.A.4", conceptId: "alg.linear.literal_formulas.isolate", domain: "A", drill: "choice", microLabId: null, hasFadedSteps: true, hasWordScaffold: true, refresherId: "REF.DIST_LIKE", prereqs: ["U1.S2"] },
      { id: "U1.S6", unit: "U1", title: "Absolute-Value Equations", ccss: "HSA-REI.A.1", conceptId: "alg.linear.abs_val_eq", domain: "A", drill: "free_response", microLabId: "U1.M2", hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S1"] },
      { id: "U1.S7", unit: "U1", title: "Compound & Absolute-Value Inequalities", ccss: "HSA-REI.B.3", conceptId: "alg.ineq.abs_val_compound", domain: "A", drill: "choice", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S6"] }
    ]
  },
  {
    id: "U2",
    number: 2,
    title: "Systems of Equations & Inequalities",
    domain: "A",
    estimatedWeeks: 3,
    skills: [
      { id: "U2.S1", unit: "U2", title: "Solving Systems by Graphing", ccss: "HSA-REI.C.6", conceptId: "alg.systems.graphing", domain: "A", drill: "free_response", microLabId: "U2.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.SLOPE_INT", prereqs: ["U1.S1", "U1.S2"] },
      { id: "U2.S2", unit: "U2", title: "Solving Systems by Substitution", ccss: "HSA-REI.C.6", conceptId: "alg.systems.substitution", domain: "A", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.DIST_LIKE", prereqs: ["U2.S1"] },
      { id: "U2.S3", unit: "U2", title: "Solving Systems by Elimination & Special Cases", ccss: "HSA-REI.C.6", conceptId: "alg.systems.linear_solve", domain: "A", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U2.S2"] },
      { id: "U2.S4", unit: "U2", title: "Choosing the Smartest System Strategy", ccss: "WWC Rec. 3", conceptId: "alg.systems.strategy_triage", domain: "A", drill: "strategy", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U2.S1", "U2.S2", "U2.S3"] },
      { id: "U2.S5", unit: "U2", title: "Two-Variable Linear Inequalities & Feasible Regions", ccss: "HSA-REI.D.12", conceptId: "alg.systems.ineq_feasible", domain: "A", drill: "choice", microLabId: "U2.M2", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S7", "U2.S1"] },
      { id: "U2.S6", unit: "U2", title: "Systems Modeling & Constraint Word Problems", ccss: "HSA-CED.A.3", conceptId: "alg.systems.word_models", domain: "A", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: "REF.INT_FRAC", prereqs: ["U2.S3", "U2.S5"] }
    ]
  },
  {
    id: "U3",
    number: 3,
    title: "Functions, Graphs & Sequences",
    domain: "B",
    estimatedWeeks: 3,
    skills: [
      { id: "U3.S1", unit: "U3", title: "Functions, Relations & Function Notation $f(x)$", ccss: "HSF-IF.A.1–2", conceptId: "fn.notation.eval_compose", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S1"] },
      { id: "U3.S2", unit: "U3", title: "Domain & Range (Inequality & Interval Notation)", ccss: "HSF-IF.A.1, B.5", conceptId: "fn.domain_range.intervals", domain: "B", drill: "choice", microLabId: "U3.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S7", "U3.S1"] },
      { id: "U3.S3", unit: "U3", title: "Key Features of Graphs", ccss: "HSF-IF.B.4", conceptId: "fn.graph.key_features", domain: "B", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U3.S2"] },
      { id: "U3.S4", unit: "U3", title: "Average Rate of Change Over an Interval", ccss: "HSF-IF.B.6", conceptId: "fn.graph.avg_rate_change", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: true, refresherId: "REF.SLOPE_INT", prereqs: ["U1.S1", "U3.S1", "U3.S3"] },
      { id: "U3.S5", unit: "U3", title: "Absolute-Value & Simple Piecewise Graphs", ccss: "HSF-IF.C.7b", conceptId: "fn.transform.abs_piecewise", domain: "B", drill: "free_response", microLabId: "U3.M2", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.INT_FRAC", prereqs: ["U1.S6", "U3.S1"] },
      { id: "U3.S6", unit: "U3", title: "Arithmetic Sequences", ccss: "HSF-BF.A.2, F-LE.A.2", conceptId: "alg.sequences.arithmetic", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: "REF.SLOPE_INT", prereqs: ["U1.S1", "U3.S1"] }
    ]
  },
  {
    id: "U4",
    number: 4,
    title: "Exponential Functions & Rational Exponents",
    domain: "B",
    estimatedWeeks: 3,
    skills: [
      { id: "U4.S1", unit: "U4", title: "Exponent Fluency Review & Rational Exponents", ccss: "HSN-RN.A.1–2", conceptId: "fn.exp.laws_rational", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.POWERS", prereqs: ["U3.S1"] },
      { id: "U4.S2", unit: "U4", title: "Exponential Functions & Graphs ($f(x)=a\\cdot b^x$)", ccss: "HSF-IF.C.7e", conceptId: "fn.exp.graphs", domain: "B", drill: "free_response", microLabId: "U4.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.POWERS", prereqs: ["U4.S1", "U3.S2"] },
      { id: "U4.S3", unit: "U4", title: "Exponential Growth, Decay & Compound Multipliers", ccss: "HSF-LE.A.1, B.5", conceptId: "fn.exp.growth_decay", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: "REF.POWERS", prereqs: ["U4.S2"] },
      { id: "U4.S4", unit: "U4", title: "Geometric Sequences", ccss: "HSF-BF.A.2, F-LE.A.2", conceptId: "alg.sequences.geometric", domain: "B", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.POWERS", prereqs: ["U3.S6", "U4.S2"] },
      { id: "U4.S5", unit: "U4", title: "Linear vs. Exponential Growth Models", ccss: "HSF-LE.A.1, A.3", conceptId: "fn.exp.linear_vs_exp", domain: "B", drill: "choice", microLabId: "U4.M2", hasFadedSteps: false, hasWordScaffold: true, refresherId: null, prereqs: ["U1.S4", "U4.S3"] }
    ]
  },
  {
    id: "U5",
    number: 5,
    title: "Polynomials & Factoring",
    domain: "C",
    estimatedWeeks: 4,
    skills: [
      { id: "U5.S1", unit: "U5", title: "Adding & Subtracting Polynomials", ccss: "HSA-APR.A.1", conceptId: "alg.poly.add_sub", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.DIST_LIKE", prereqs: ["U4.S1"] },
      { id: "U5.S2", unit: "U5", title: "Multiplying Polynomials & Special Products", ccss: "HSA-APR.A.1", conceptId: "alg.poly.multiply_special", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.DIST_LIKE", prereqs: ["U5.S1"] },
      { id: "U5.S3", unit: "U5", title: "Factoring Out the GCF & Factoring by Grouping", ccss: "HSA-SSE.A.2", conceptId: "alg.poly.factor_gcf_group", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S2"] },
      { id: "U5.S4", unit: "U5", title: "Factoring Monic Quadratics ($x^2+bx+c$)", ccss: "HSA-SSE.B.3a", conceptId: "alg.poly.factor_monic", domain: "C", drill: "free_response", microLabId: "U5.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S3"] },
      { id: "U5.S5", unit: "U5", title: "Factoring General Quadratics ($ax^2+bx+c$)", ccss: "HSA-SSE.B.3a", conceptId: "alg.poly.factor_general", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S3", "U5.S4"] },
      { id: "U5.S6", unit: "U5", title: "Special Patterns & Complete Multi-Step Factoring", ccss: "HSA-SSE.A.2", conceptId: "alg.poly.ops_factoring", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S4", "U5.S5"] },
      { id: "U5.S7", unit: "U5", title: "Choosing the Smartest Factoring Strategy", ccss: "WWC Rec. 3", conceptId: "alg.poly.strategy_triage", domain: "C", drill: "strategy", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U5.S3", "U5.S4", "U5.S5", "U5.S6"] }
    ]
  },
  {
    id: "U6",
    number: 6,
    title: "Quadratic Functions & Graphs",
    domain: "C",
    estimatedWeeks: 3,
    skills: [
      { id: "U6.S1", unit: "U6", title: "Parabola Key Features & Standard Form", ccss: "HSF-IF.C.7a", conceptId: "alg.quad.standard_features", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U3.S3", "U5.S2"] },
      { id: "U6.S2", unit: "U6", title: "Vertex Form & Quadratic Transformations", ccss: "HSF-BF.B.3", conceptId: "alg.quad.forms_vertex", domain: "C", drill: "free_response", microLabId: "U6.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U3.S5", "U6.S1"] },
      { id: "U6.S3", unit: "U6", title: "Factored Form & Connecting Zeros to Intercepts", ccss: "HSF-IF.C.8a", conceptId: "alg.quad.factored_zeros", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U5.S4", "U6.S1"] },
      { id: "U6.S4", unit: "U6", title: "Comparing All Three Quadratic Forms", ccss: "HSF-IF.C.8a", conceptId: "alg.quad.three_forms_compare", domain: "C", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U6.S1", "U6.S2", "U6.S3"] },
      { id: "U6.S5", unit: "U6", title: "Projectile & Area Optimization Modeling", ccss: "HSF-IF.B.4", conceptId: "alg.quad.optimization_models", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: null, prereqs: ["U6.S1", "U6.S2"] }
    ]
  },
  {
    id: "U7",
    number: 7,
    title: "Solving Quadratic Equations",
    domain: "C",
    estimatedWeeks: 4,
    skills: [
      { id: "U7.S1", unit: "U7", title: "Square-Root Property & Zero-Product Property", ccss: "HSA-REI.B.4b", conceptId: "alg.quad.solve_factor_sqrt", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S6", "U6.S3"] },
      { id: "U7.S2", unit: "U7", title: "Completing the Square", ccss: "HSA-REI.B.4a", conceptId: "alg.quad.complete_square", domain: "C", drill: "free_response", microLabId: "U7.M1", hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U6.S2", "U7.S1"] },
      { id: "U7.S3", unit: "U7", title: "The Quadratic Formula & Exact Radical Roots", ccss: "HSA-REI.B.4b", conceptId: "alg.quad.solve_roots", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: true, refresherId: "REF.SQUARES", prereqs: ["U7.S2"] },
      { id: "U7.S4", unit: "U7", title: "The Discriminant & Number of Real Solutions", ccss: "HSA-REI.B.4b", conceptId: "alg.quad.discriminant_params", domain: "C", drill: "choice", microLabId: "U7.M2", hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U7.S3"] },
      { id: "U7.S5", unit: "U7", title: "Choosing the Smartest Quadratic Strategy", ccss: "WWC Rec. 3", conceptId: "alg.quad.strategy_triage", domain: "C", drill: "strategy", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U7.S1", "U7.S2", "U7.S3", "U7.S4"] },
      { id: "U7.S6", unit: "U7", title: "Linear–Quadratic Systems", ccss: "HSA-REI.C.7", conceptId: "alg.systems.nonlinear_tangency", domain: "C", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: null, prereqs: ["U2.S2", "U7.S1"] }
    ]
  },
  {
    id: "U8",
    number: 8,
    title: "Radical Expressions & Equations",
    domain: "D",
    estimatedWeeks: 3,
    skills: [
      { id: "U8.S1", unit: "U8", title: "Simplifying Square Roots & Variable Radicals", ccss: "HSN-RN.A.2", conceptId: "num.radicals.simplify_exact.vars", domain: "D", drill: "free_response", microLabId: "U8.M1", hasFadedSteps: false, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U4.S1"] },
      { id: "U8.S2", unit: "U8", title: "Adding & Subtracting Radical Expressions", ccss: "HSN-RN.A.2", conceptId: "alg.radicals.add_sub", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U8.S1"] },
      { id: "U8.S3", unit: "U8", title: "Multiplying Radicals & Rationalizing Denominators", ccss: "HSN-RN.A.2", conceptId: "alg.radicals.mul_rationalize", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: "REF.SQUARES", prereqs: ["U5.S2", "U8.S2"] },
      { id: "U8.S4", unit: "U8", title: "Solving Radical Equations & Extraneous Solutions", ccss: "HSA-REI.A.2", conceptId: "alg.radicals.equations_extraneous", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: true, hasWordScaffold: false, refresherId: null, prereqs: ["U7.S1", "U8.S3"] },
      { id: "U8.S5", unit: "U8", title: "Distance, Midpoint & Radical Modeling", ccss: "HSG-GPE.B.7", conceptId: "geo.coord.distance_midpoint", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: null, prereqs: ["U8.S1", "U8.S4"] }
    ]
  },
  {
    id: "U9",
    number: 9,
    title: "Data Analysis & Regression",
    domain: "D",
    estimatedWeeks: 3,
    skills: [
      { id: "U9.S1", unit: "U9", title: "Dot Plots, Box Plots, IQR & Outliers", ccss: "HSS-ID.A.1–3", conceptId: "stats.spread.box_iqr_outliers", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: [] },
      { id: "U9.S2", unit: "U9", title: "Center, Spread & Standard Deviation", ccss: "HSS-ID.A.2–3", conceptId: "stats.spread.sd_box_outliers", domain: "D", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U9.S1"] },
      { id: "U9.S3", unit: "U9", title: "Two-Way Frequency Tables & Conditional Frequencies", ccss: "HSS-ID.B.5", conceptId: "stats.prob.two_way_conditional", domain: "D", drill: "free_response", microLabId: null, hasFadedSteps: false, hasWordScaffold: true, refresherId: null, prereqs: ["U9.S1"] },
      { id: "U9.S4", unit: "U9", title: "Scatter Plots, Line of Best Fit & Residuals", ccss: "HSS-ID.B.6, C.7", conceptId: "stats.bivar.scatter_residuals", domain: "D", drill: "free_response", microLabId: "U9.M1", hasFadedSteps: false, hasWordScaffold: true, refresherId: null, prereqs: ["U1.S4", "U9.S1"] },
      { id: "U9.S5", unit: "U9", title: "Residual Plots & Correlation vs. Causation", ccss: "HSS-ID.B.6b, C.8–9", conceptId: "stats.bivar.residuals_causation", domain: "D", drill: "choice", microLabId: null, hasFadedSteps: false, hasWordScaffold: false, refresherId: null, prereqs: ["U9.S4"] }
    ]
  }
];

export const ALG1_SKILLS: readonly Alg1SkillRow[] = ALG1_UNITS.flatMap((u) => u.skills);
export const ALG1_SKILL_IDS: readonly string[] = ALG1_SKILLS.map((s) => s.id);
export const ALG1_SKILL_BY_ID: Readonly<Record<string, Alg1SkillRow>> = Object.fromEntries(ALG1_SKILLS.map((s) => [s.id, s]));

/**
 * Where a student can look back after three misses in a row: the earlier skill this one builds on, most useful first.
 * A `course` marks a skill in another course; its `title` is a copy, so the message works before that course loads
 * (`tests/ui/earlier-skills.test.tsx` keeps the copies in step). Skills not listed keep the link to their own lesson.
 */
export const ALG1_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U1.S1": [{ course: "prealgebra", skill: "U8.S2", title: "Slope from two points & graphs" }, { course: "prealgebra", skill: "U8.S5", title: "Writing y = mx + b from graph, table, or m & b" }],
  "U1.S2": [{ course: "prealgebra", skill: "U8.S3", title: "x- & y-intercepts and tables of values" }, { course: "prealgebra", skill: "U4.S4", title: "Clearing fractions & decimals" }],
  "U1.S3": [{ skill: "U1.S1" }, { course: "prealgebra", skill: "U8.S2", title: "Slope from two points & graphs" }],
  "U1.S4": [{ course: "prealgebra", skill: "U4.S6", title: "Linear equation modeling" }, { skill: "U1.S2" }],
  "U1.S5": [{ course: "prealgebra", skill: "U4.S5", title: "Literal equations & formulas" }, { course: "prealgebra", skill: "U3.S3", title: "Distributive property & negative distribution traps" }],
  "U1.S6": [{ course: "prealgebra", skill: "U4.S2", title: "Multi-step linear equations" }, { course: "prealgebra", skill: "U1.S1", title: "Signed numbers & absolute value" }],
  "U1.S7": [{ skill: "U1.S6" }, { course: "prealgebra", skill: "U5.S4", title: "Compound inequalities (AND / OR)" }],
  "U2.S1": [{ skill: "U1.S2" }, { course: "prealgebra", skill: "U8.S4", title: "Graphing y = mx + b & rearranging Ax + By = C" }],
  "U2.S2": [{ course: "prealgebra", skill: "U4.S2", title: "Multi-step linear equations" }, { course: "prealgebra", skill: "U3.S3", title: "Distributive property & negative distribution traps" }],
  "U2.S3": [{ skill: "U2.S2" }, { course: "prealgebra", skill: "U1.S2", title: "Adding & subtracting integers" }],
  "U2.S4": [{ skill: "U2.S3" }, { skill: "U2.S2" }],
  "U2.S5": [{ skill: "U2.S1" }, { course: "prealgebra", skill: "U5.S2", title: "1- & 2-step inequalities with sign-flip" }],
  "U2.S6": [{ skill: "U2.S3" }, { skill: "U2.S5" }],
  "U3.S1": [{ course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U3.S2": [{ skill: "U3.S1" }, { course: "prealgebra", skill: "U5.S1", title: "Inequality notation & number-line graphs" }],
  "U3.S3": [{ skill: "U3.S2" }],
  "U3.S4": [{ skill: "U3.S1" }, { course: "prealgebra", skill: "U8.S2", title: "Slope from two points & graphs" }],
  "U3.S5": [{ skill: "U3.S1" }, { skill: "U1.S6" }],
  "U3.S6": [{ skill: "U3.S1" }, { skill: "U1.S1" }],
  "U4.S1": [{ course: "prealgebra", skill: "U7.S1", title: "Product, quotient & power-of-power rules" }, { course: "prealgebra", skill: "U7.S2", title: "Zero & negative exponents" }],
  "U4.S2": [{ skill: "U3.S1" }, { course: "prealgebra", skill: "U7.S2", title: "Zero & negative exponents" }],
  "U4.S3": [{ course: "prealgebra", skill: "U6.S5", title: "Percent increase/decrease & reverse-percent" }, { skill: "U4.S2" }],
  "U4.S4": [{ skill: "U3.S6" }, { skill: "U4.S2" }],
  "U4.S5": [{ skill: "U4.S3" }, { skill: "U1.S4" }],
  "U5.S1": [{ course: "prealgebra", skill: "U3.S2", title: "Combining like terms" }, { course: "prealgebra", skill: "U3.S3", title: "Distributive property & negative distribution traps" }],
  "U5.S2": [{ skill: "U5.S1" }, { course: "prealgebra", skill: "U7.S1", title: "Product, quotient & power-of-power rules" }],
  "U5.S3": [{ course: "prealgebra", skill: "U3.S4", title: "Factoring out the GCF" }, { skill: "U5.S2" }],
  "U5.S4": [{ skill: "U5.S2" }, { course: "prealgebra", skill: "U0.S2", title: "Divisibility rules (2, 3, 5, 9, 10) & factor pairs" }],
  "U5.S5": [{ skill: "U5.S4" }, { skill: "U5.S3" }],
  "U5.S6": [{ skill: "U5.S2" }, { skill: "U5.S3" }],
  "U5.S7": [{ skill: "U5.S6" }, { skill: "U5.S5" }],
  "U6.S1": [{ skill: "U3.S3" }, { course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U6.S2": [{ skill: "U6.S1" }, { skill: "U3.S5" }],
  "U6.S3": [{ skill: "U6.S1" }, { skill: "U5.S4" }],
  "U6.S4": [{ skill: "U6.S3" }, { skill: "U6.S2" }],
  "U6.S5": [{ skill: "U6.S1" }, { skill: "U6.S2" }],
  "U7.S1": [{ skill: "U5.S4" }, { course: "prealgebra", skill: "U7.S3", title: "Perfect squares, cubes & bounding roots" }],
  "U7.S2": [{ skill: "U7.S1" }, { skill: "U6.S2" }],
  "U7.S3": [{ course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }, { course: "prealgebra", skill: "U7.S4", title: "Simplifying square roots (exact radicals)" }],
  "U7.S4": [{ skill: "U7.S3" }],
  "U7.S5": [{ skill: "U7.S3" }, { skill: "U7.S1" }],
  "U7.S6": [{ skill: "U7.S1" }, { skill: "U2.S2" }],
  "U8.S1": [{ course: "prealgebra", skill: "U7.S4", title: "Simplifying square roots (exact radicals)" }, { course: "prealgebra", skill: "U7.S3", title: "Perfect squares, cubes & bounding roots" }],
  "U8.S2": [{ skill: "U8.S1" }, { course: "prealgebra", skill: "U3.S2", title: "Combining like terms" }],
  "U8.S3": [{ skill: "U8.S1" }, { skill: "U5.S2" }],
  "U8.S4": [{ skill: "U7.S1" }, { skill: "U8.S3" }],
  "U8.S5": [{ course: "prealgebra", skill: "U9.S4", title: "Pythagorean theorem (triples, exact radicals, decimal)" }, { skill: "U8.S1" }],
  "U9.S1": [{ course: "prealgebra", skill: "U9.S5", title: "Mean, median, mode, range & missing value" }],
  "U9.S2": [{ skill: "U9.S1" }, { course: "prealgebra", skill: "U9.S5", title: "Mean, median, mode, range & missing value" }],
  "U9.S3": [{ course: "prealgebra", skill: "U6.S4", title: "Mental-math percent equation" }],
  "U9.S4": [{ skill: "U1.S4" }, { course: "prealgebra", skill: "U8.S6", title: "Interpreting slope (m) & y-intercept (b) in context" }],
  "U9.S5": [{ skill: "U9.S4" }]
};
