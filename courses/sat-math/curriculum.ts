/**
 * SAT Math v2.0.5 curriculum table: 10 units, 56 skills, domain/band/concept/drill metadata and watch-out tags.
 * Source: `docs/v2/vdm-sat-math-v2-specs/03` §1 (the tier/early-access/hack overlay lives in `config.ts` + `hacks.ts`).
 * `traps` are the watch-out tags a skill's distractors may emit (validated against `WATCHOUT_LABELS` by tests).
 */
import type { EarlierSkill } from "@vdm/contracts";

export type SatDomain = "META" | "ALG" | "ADV" | "PSDA" | "GEO";
export type SatDrill = "choice" | "sat_spr" | "strategy";

export interface SatSkillRow {
  id: string;
  title: string;
  domain: SatDomain;
  /** Level label, e.g. `L1–L2`. */
  level: string;
  /** College Board difficulty-band range (1–7). */
  band: readonly [number, number];
  conceptId: string;
  drill: SatDrill;
  labs: readonly string[];
  word: boolean;
  faded: boolean;
  errDbg: boolean;
  traps: readonly string[];
}

export interface SatUnitRow {
  id: string;
  number: number;
  title: string;
  track: SatDomain;
  prereqUnits: readonly string[];
  skills: readonly SatSkillRow[];
}

export const SAT_UNITS: readonly SatUnitRow[] = [
  {
    id: "U0",
    number: 0,
    title: "Digital SAT Playbook, Core Desmos & 5-Step Word-Problem Intro",
    track: "META",
    prereqUnits: [],
    skills: [
      { id: "U0.S1", title: "Adaptive 2-Module Pacing, Module 1 Priority & Choice Elimination", domain: "META", level: "L1", band: [1, 2], conceptId: "sat.strategy.adaptive_pacing", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["blank_left_no_penalty", "equation_sign_slip", "inverse_operation_mixup", "module_routing_missed", "partial_term_operation", "substitution_slip", "unanswered_questions_first"] },
      { id: "U0.S2", title: "Bluebook SPR Formatting, Negatives & Fill-the-Box Precision", domain: "META", level: "L1", band: [1, 2], conceptId: "sat.spr.formatting_rules", drill: "sat_spr", labs: ["U0.M1"], word: false, faded: false, errDbg: true, traps: ["sat_spr_no_mixed_number", "sat_spr_fill_box"] },
      { id: "U0.S3", title: "Backsolving, Plugging In & Target-Quantity Traps", domain: "META", level: "L1–L2", band: [2, 4], conceptId: "sat.strategy.backsolve_plugin", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["wrong_target_quantity", "equation_sign_slip", "inverse_operation_mixup", "partial_term_operation", "substitution_slip"] },
      { id: "U0.S4", title: "Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap", domain: "META", level: "L1–L2", band: [1, 4], conceptId: "sat.desmos.core_graph_table", drill: "choice", labs: ["U0.M2"], word: false, faded: false, errDbg: false, traps: ["rational_hole_hidden_desmos", "desmos_non_x_slider_trap", "equation_sign_slip", "wrong_point_read"] },
      { id: "U0.S5", title: "5-Step Word-Problem Deconstruction (Strip->Tag->Anchor->Translate->Check)", domain: "META", level: "L1–L3", band: [2, 6], conceptId: "sat.word.five_step_protocol", drill: "choice", labs: ["U0.M3"], word: true, faded: true, errDbg: true, traps: ["word_at_least_vs_at_most", "word_unit_scale_missed", "word_rate_vs_fixed_swap"] },
    ]
  },
  {
    id: "U1",
    number: 1,
    title: "Linear Equations, Functions, Inequalities & Absolute Value",
    track: "ALG",
    prereqUnits: [],
    skills: [
      { id: "U1.S1", title: "Linear Equations, Clearing Fractions & Solving for $ax+b$", domain: "ALG", level: "L1–L2", band: [1, 4], conceptId: "alg.linear.solve_one_var", drill: "sat_spr", labs: ["U1.M3"], word: true, faded: true, errDbg: true, traps: ["wrong_target_quantity", "desmos_tilde_x_not_x1"] },
      { id: "U1.S2", title: "Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps", domain: "ALG", level: "L1–L2", band: [1, 5], conceptId: "alg.linear.slope_perp_graph", drill: "sat_spr", labs: ["U1.M1"], word: false, faded: false, errDbg: true, traps: ["perp_missing_neg_recip", "axis_scale_counting_trap", "non_consecutive_table_step"] },
      { id: "U1.S3", title: "Writing & Interpreting Linear Models ($y=mx+b$, $Ax+By=C$, Shifted $y$-Int)", domain: "ALG", level: "L1–L3", band: [1, 5], conceptId: "alg.linear.model_interpret", drill: "choice", labs: [], word: true, faded: true, errDbg: false, traps: ["slope_vs_intercept_swap", "word_unit_scale_missed", "increase_decrease_flip"] },
      { id: "U1.S4", title: "Linear Equations with Constants: No Solution vs. Infinite Solutions", domain: "ALG", level: "L2–L3", band: [4, 6], conceptId: "alg.linear.constant_sol_count", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: true, traps: ["inf_vs_no_sol_confusion"] },
      { id: "U1.S5", title: "Linear Inequalities & 2D Shaded Regions", domain: "ALG", level: "L1–L2", band: [2, 5], conceptId: "alg.linear.ineq_2d_region", drill: "choice", labs: ["U1.M2"], word: true, faded: false, errDbg: false, traps: ["neg_divide_no_flip", "dashed_boundary_included", "equation_sign_slip", "inverse_operation_mixup", "shaded_side_flip"] },
      { id: "U1.S6", title: "Absolute Value Equations & Desmos V-Graph Intersections", domain: "ALG", level: "L2–L3", band: [3, 6], conceptId: "alg.linear.abs_val_eq", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: true, traps: ["abs_single_branch_only"] },
    ]
  },
  {
    id: "U2",
    number: 2,
    title: "Systems of Linear Equations & Parameter Traps",
    track: "ALG",
    prereqUnits: ["U1"],
    skills: [
      { id: "U2.S1", title: "Solving Systems: Elimination, Substitution & Desmos Intersections", domain: "ALG", level: "L1–L2", band: [1, 4], conceptId: "alg.systems.linear_solve", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: true, traps: ["wrong_coordinate_reported", "desmos_bracket_mismatch"] },
      { id: "U2.S2", title: "Systems Word Problems (Count + Value / Mixture Modeling)", domain: "ALG", level: "L1–L3", band: [2, 5], conceptId: "alg.systems.word_models", drill: "choice", labs: [], word: true, faded: true, errDbg: false, traps: ["word_rate_vs_fixed_swap", "one_condition_only"] },
      { id: "U2.S3", title: "Linear Systems with Constants $k$: No Solution vs. Infinite Solutions", domain: "ALG", level: "L2–L4", band: [4, 7], conceptId: "alg.systems.constant_sol_count", drill: "sat_spr", labs: ["U2.M1"], word: false, faded: false, errDbg: true, traps: ["system_ratio_order_flip", "inf_vs_no_sol_confusion"] },
      { id: "U2.S4", title: "Systems of Linear Inequalities, Feasible Regions & Quadrant Traps", domain: "ALG", level: "L2–L3", band: [3, 6], conceptId: "alg.systems.ineq_feasible", drill: "choice", labs: ["U2.M2"], word: true, faded: true, errDbg: false, traps: ["dashed_boundary_included", "word_at_least_vs_at_most", "one_condition_only"] },
      { id: "U2.S5", title: "Systems Strategy: Elimination vs. Desmos Graph vs. Bracket Regression", domain: "ALG", level: "L2–L4", band: [4, 7], conceptId: "sat.strategy.systems_triage", drill: "strategy", labs: [], word: false, faded: false, errDbg: false, traps: ["area_formula_slip", "graph_length_slip", "wrong_point_read", "elimination_scaling_slip", "equation_sign_slip", "one_condition_only", "strategy_method_mismatch"] },
    ]
  },
  {
    id: "U3",
    number: 3,
    title: "Equivalent Expressions, Exponents, Radicals, Polynomials & Rationals",
    track: "ADV",
    prereqUnits: [],
    skills: [
      { id: "U3.S1", title: "Polynomial Operations, Factoring & Difference of Squares", domain: "ADV", level: "L1–L2", band: [1, 4], conceptId: "alg.poly.ops_factoring", drill: "choice", labs: [], word: false, faded: false, errDbg: true, traps: ["freshman_dream_square", "neg_distrib_drop", "factoring_slip"] },
      { id: "U3.S2", title: "Equivalent Expressions: Graph Overlap & List Identity (`x1=[1...10]`)", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "alg.poly.equivalent_identities", drill: "choice", labs: ["U3.M1"], word: false, faded: false, errDbg: false, traps: ["desmos_regression_nonzero_residual", "binomial_cross_terms", "factoring_slip"] },
      { id: "U3.S3", title: "Laws of Exponents, Rational Exponents & Same-Base Equations", domain: "ADV", level: "L1–L3", band: [2, 6], conceptId: "fn.exp.laws_rational", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: true, traps: ["exponent_add_vs_mult", "neg_base_no_parens"] },
      { id: "U3.S4", title: "Radical & Rational Equations (Extraneous Solution Traps)", domain: "ADV", level: "L2–L3", band: [4, 6], conceptId: "alg.radicals.equations_extraneous", drill: "sat_spr", labs: ["U3.M2"], word: false, faded: true, errDbg: true, traps: ["extraneous_root_unchecked"] },
      { id: "U3.S5", title: "Literal Equations (\"Isolate a Variable in Terms of Others\")", domain: "ADV", level: "L1–L3", band: [2, 6], conceptId: "alg.linear.literal_formulas.isolate", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["equation_sign_slip", "factoring_slip", "inverse_operation_mixup", "partial_term_operation"] },
      { id: "U3.S6", title: "Polynomial Factors, Zeros & Remainder Theorem ($p(c)=0$)", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "alg.poly.zeros_remainder", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: false, traps: ["factor_root_sign_flip"] },
      { id: "U3.S7", title: "Rational Simplification, Polynomial Division, Holes & Lost Roots", domain: "ADV", level: "L3–L4", band: [5, 7], conceptId: "alg.rational.division_holes", drill: "choice", labs: ["U3.M3"], word: false, faded: true, errDbg: true, traps: ["rational_hole_hidden_desmos", "divided_by_variable_lost_root", "factoring_slip", "polynomial_division_slip"] },
    ]
  },
  {
    id: "U4",
    number: 4,
    title: "Quadratics, Parabolas, Discriminants, Structure & Nonlinear Systems",
    track: "ADV",
    prereqUnits: ["U3"],
    skills: [
      { id: "U4.S1", title: "Solving Quadratics: Factoring, Formula & Desmos Zeros/Tilde", domain: "ADV", level: "L1–L2", band: [1, 4], conceptId: "alg.quad.solve_roots", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: false, traps: [] },
      { id: "U4.S2", title: "Quadratic Forms (Standard, Vertex, Factored) & Completing the Square", domain: "ADV", level: "L2–L3", band: [3, 6], conceptId: "alg.quad.forms_vertex", drill: "choice", labs: [], word: false, faded: false, errDbg: true, traps: ["vertex_h_sign_flip", "complete_square_unbalanced", "leading_coefficient_missed", "wrong_point_read"] },
      { id: "U4.S3", title: "Vieta's Formulas ($-b/a$, $c/a$) & Vertex Symmetry", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "alg.quad.vieta_symmetry", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: true, traps: ["vieta_missing_negative", "vieta_forgot_divide_a"] },
      { id: "U4.S4", title: "The Discriminant ($b^2-4ac$) & Constant-$k$ Solution Counts", domain: "ADV", level: "L3–L4", band: [5, 7], conceptId: "alg.quad.discriminant_params", drill: "sat_spr", labs: ["U4.M1"], word: false, faded: true, errDbg: true, traps: ["discriminant_sign_or_4a_drop"] },
      { id: "U4.S5", title: "Nonlinear Systems (Line–Parabola Intersections & Tangency)", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "alg.systems.nonlinear_tangency", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: false, traps: [] },
      { id: "U4.S6", title: "Desmos Quadratic Regression & Bracket Conditions from Tables", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "sat.desmos.quad_regression", drill: "choice", labs: ["U4.M2"], word: false, faded: false, errDbg: false, traps: ["equation_sign_slip", "model_type_mixup", "substitution_slip", "table_row_unchecked"] },
      { id: "U4.S7", title: "Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "sat.strategy.quad_triage", drill: "strategy", labs: [], word: false, faded: false, errDbg: false, traps: ["midpoint_not_halved", "wrong_point_read", "complete_square_unbalanced", "leading_coefficient_missed", "model_type_mixup", "not_set_to_zero_first", "strategy_method_mismatch", "substitution_slip"] },
      { id: "U4.S8", title: "Integer-Constraint Quadratics, Factor Counting & Structure Sub", domain: "ADV", level: "L3–L4", band: [6, 7], conceptId: "alg.quad.integer_structure_sub", drill: "sat_spr", labs: [], word: false, faded: true, errDbg: true, traps: ["structure_sub_expanded_slow"] },
    ]
  },
  {
    id: "U5",
    number: 5,
    title: "Functions, Transformations & Exponential Models",
    track: "ADV",
    prereqUnits: ["U4"],
    skills: [
      { id: "U5.S1", title: "Function Notation, Evaluation, Composition & Table Lookups", domain: "ADV", level: "L1–L2", band: [1, 4], conceptId: "fn.notation.eval_compose", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: false, traps: [] },
      { id: "U5.S2", title: "Function Translations & Reflections ($f(x-h)+k$, $-f(x)$)", domain: "ADV", level: "L2–L3", band: [3, 6], conceptId: "fn.transform.shifts_scale", drill: "choice", labs: ["U5.M1"], word: false, faded: false, errDbg: true, traps: ["horiz_shift_direction_flip", "reflection_axis_swap", "shift_inside_vs_outside"] },
      { id: "U5.S3", title: "Exponential Growth/Decay ($a(1\\pm r)^t$) vs. Linear Change", domain: "ADV", level: "L1–L2", band: [1, 4], conceptId: "fn.exp.growth_decay", drill: "choice", labs: [], word: true, faded: true, errDbg: false, traps: ["growth_factor_vs_rate", "non_consecutive_table_step", "exponent_on_coefficient", "increase_decrease_flip", "model_type_mixup", "table_row_unchecked"] },
      { id: "U5.S4", title: "Rewriting Exponential Time Periods ($t/n$, $kt$) & Equivalent Rates", domain: "ADV", level: "L3–L4", band: [5, 7], conceptId: "fn.exp.period_rewrites", drill: "choice", labs: ["U5.M2"], word: false, faded: true, errDbg: true, traps: ["exp_period_mult_vs_div", "exponent_on_coefficient"] },
      { id: "U5.S5", title: "Shifted Exponentials ($a\\cdot b^x + c$), $y$-Intercepts, Asymptotes & Regression", domain: "ADV", level: "L2–L4", band: [4, 7], conceptId: "fn.exp.shifted_asymptote", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["exp_shifted_yintercept_trap", "asymptote_is_shift", "equation_sign_slip", "substitution_slip", "wrong_point_read"] },
      { id: "U5.S6", title: "Nonlinear Word Problems & Context Domain Constraints", domain: "ADV", level: "L2–L3", band: [3, 6], conceptId: "alg.quad_exp.context_domain", drill: "choice", labs: [], word: true, faded: true, errDbg: false, traps: ["equation_sign_slip", "wrong_point_read"] },
    ]
  },
  {
    id: "U6",
    number: 6,
    title: "Ratios, Rates, Unit Conversions & Percentages",
    track: "PSDA",
    prereqUnits: [],
    skills: [
      { id: "U6.S1", title: "Ratios, Proportions & Part-to-Part vs. Part-to-Whole", domain: "PSDA", level: "L1–L2", band: [1, 4], conceptId: "ratio.proportion.scale", drill: "sat_spr", labs: [], word: true, faded: true, errDbg: false, traps: ["part_to_part_vs_whole"] },
      { id: "U6.S2", title: "Multi-Step Unit Conversions & Squared/Cubed Units", domain: "PSDA", level: "L2–L3", band: [3, 6], conceptId: "ratio.rates.units.power", drill: "sat_spr", labs: [], word: true, faded: true, errDbg: true, traps: ["unit_square_cube_forgot_power"] },
      { id: "U6.S3", title: "Percentages, Percent Change & Reverse Percentages", domain: "PSDA", level: "L1–L2", band: [1, 5], conceptId: "ratio.percent.change", drill: "sat_spr", labs: [], word: true, faded: true, errDbg: true, traps: ["reverse_percent_multiply_trap"] },
      { id: "U6.S4", title: "Successive Percent Changes & Multi-Variable Percent Chains", domain: "PSDA", level: "L2–L4", band: [4, 7], conceptId: "ratio.percent.chains", drill: "sat_spr", labs: ["U6.M1"], word: true, faded: true, errDbg: true, traps: ["successive_percent_add_trap", "percent_of_vs_greater_than"] },
      { id: "U6.S5", title: "Density ($D=m/V$), Harmonic Average Speed & Proportional Scaling", domain: "PSDA", level: "L2–L3", band: [3, 6], conceptId: "ratio.rates.density_speed", drill: "sat_spr", labs: [], word: true, faded: true, errDbg: false, traps: [] },
    ]
  },
  {
    id: "U7",
    number: 7,
    title: "Data Distributions, Desmos Stats, Probability & Inference",
    track: "PSDA",
    prereqUnits: ["U6"],
    skills: [
      { id: "U7.S1", title: "Mean, Median, Frequency Stats (`repeat`), Missing-Value `~` & Combined Sets", domain: "PSDA", level: "L1–L4", band: [1, 7], conceptId: "stats.center.mean_median_freq", drill: "sat_spr", labs: ["U7.M1"], word: true, faded: true, errDbg: false, traps: ["median_unsorted_or_freq_ignored", "combined_dataset_median_bound", "mean_total_missed"] },
      { id: "U7.S2", title: "Standard Deviation Comparison, Box Plots, Histogram Median Bounds & Outliers", domain: "PSDA", level: "L2–L4", band: [3, 7], conceptId: "stats.spread.sd_box_outliers", drill: "choice", labs: ["U7.M2"], word: false, faded: false, errDbg: false, traps: ["outlier_moves_median_trap", "sd_shift_vs_scale", "histogram_bin_median_trap", "extreme_value_not_pushed", "grouped_data_bounds", "mean_total_missed", "one_condition_only", "box_plot_misread", "sd_not_spread"] },
      { id: "U7.S3", title: "Scatterplots, Best-Fit Models & Residuals ($\\text{Actual} - \\text{Predicted}$)", domain: "PSDA", level: "L1–L2", band: [1, 4], conceptId: "stats.bivar.scatter_residuals", drill: "choice", labs: [], word: true, faded: true, errDbg: false, traps: ["residual_order_reversed", "substitution_slip", "wrong_point_read"] },
      { id: "U7.S4", title: "Two-Way Tables, Relative Frequency & Conditional Probability", domain: "PSDA", level: "L1–L3", band: [2, 6], conceptId: "stats.prob.two_way_conditional", drill: "sat_spr", labs: [], word: true, faded: true, errDbg: true, traps: ["cond_prob_wrong_denom"] },
      { id: "U7.S5", title: "Sampling Bias, Margin of Error & Scope of Statistical Claims", domain: "PSDA", level: "L2–L3", band: [3, 6], conceptId: "stats.inf.sampling_moe_scope", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["overgeneralize_sample_bias", "margin_of_error_bounds", "random_sample_too_narrow"] },
    ]
  },
  {
    id: "U8",
    number: 8,
    title: "Lines, Angles, Triangles & Trigonometry",
    track: "GEO",
    prereqUnits: [],
    skills: [
      { id: "U8.S1", title: "Intersecting Lines, Parallel Transversals & Polygon/Triangle Angles", domain: "GEO", level: "L1–L2", band: [1, 4], conceptId: "geo.angles.parallel_triangles", drill: "sat_spr", labs: [], word: false, faded: false, errDbg: false, traps: [] },
      { id: "U8.S2", title: "Congruence, Similarity, Altitude-to-Hypotenuse & Area Scale ($k^2$)", domain: "GEO", level: "L2–L4", band: [3, 7], conceptId: "geo.triangles.similarity_area", drill: "sat_spr", labs: [], word: false, faded: true, errDbg: false, traps: ["scale_area_forgot_square"] },
      { id: "U8.S3", title: "Pythagorean Triples, Special Right Triangles & Composite Figures", domain: "GEO", level: "L1–L4", band: [2, 7], conceptId: "geo.triangles.pythag_special", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["area_formula_slip", "figure_pieces_miscounted", "pythagorean_setup_slip", "special_triangle_ratio_swap"] },
      { id: "U8.S4", title: "Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions", domain: "GEO", level: "L2–L4", band: [3, 7], conceptId: "trig.right.cofunction", drill: "sat_spr", labs: ["U8.M1"], word: false, faded: false, errDbg: true, traps: ["trig_opp_adj_swap"] },
      { id: "U8.S5", title: "Radians, Degree–Radian Conversion & Special-Angle Trig (DEG/RAD Trap)", domain: "GEO", level: "L2–L3", band: [4, 6], conceptId: "trig.unit_circle.radians", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["desmos_deg_rad_mismatch", "deg_rad_conversion_slip", "minor_major_arc_mixup", "special_angle_value_mixup"] },
    ]
  },
  {
    id: "U9",
    number: 9,
    title: "Circles, Area, Volume & Hard Module 2 Synthesis",
    track: "GEO",
    prereqUnits: ["U8"],
    skills: [
      { id: "U9.S1", title: "Circle Equations: Standard Form, Completing the Square & Implicit Desmos", domain: "GEO", level: "L2–L4", band: [4, 7], conceptId: "geo.circles.equation_general", drill: "sat_spr", labs: ["U9.M1"], word: false, faded: true, errDbg: true, traps: ["circle_radius_not_squared", "circle_center_sign_flip"] },
      { id: "U9.S2", title: "Arc Length, Sector Area, Central/Inscribed Angles & Tangents", domain: "GEO", level: "L2–L3", band: [3, 6], conceptId: "geo.circles.arc_sector_angles", drill: "choice", labs: [], word: false, faded: false, errDbg: false, traps: ["inscribed_vs_central_half", "circle_formula_mixup", "minor_major_arc_mixup"] },
      { id: "U9.S3", title: "2D Area, 3D Composite Volume, Pyramid Surface Area & $k^3$ Scaling", domain: "GEO", level: "L1–L4", band: [2, 7], conceptId: "geo.solids.volume_sa_scaling", drill: "sat_spr", labs: ["U9.M2"], word: true, faded: true, errDbg: false, traps: ["diameter_used_as_radius", "cone_forgot_one_third", "scale_vol_forgot_cube", "pyramid_height_vs_slant"] },
      { id: "U9.S4", title: "Desmos Traps, Triage & Hard Module 2 Synthesis Capstone", domain: "META", level: "L3–L4", band: [6, 7], conceptId: "sat.strategy.mod2_hard_synthesis", drill: "strategy", labs: ["U9.M3"], word: false, faded: false, errDbg: false, traps: ["desmos_time_sink_m1", "desmos_deg_rad_mismatch", "area_formula_slip", "binomial_cross_terms", "circle_formula_mixup", "complete_square_unbalanced", "equation_sign_slip", "figure_pieces_miscounted", "graph_length_slip", "increase_decrease_flip", "one_condition_only", "partial_term_operation", "strategy_method_mismatch", "tangent_condition_missed"] },
    ]
  },
];

export const SAT_SKILLS: readonly SatSkillRow[] = SAT_UNITS.flatMap((u) => u.skills);
export const SAT_SKILL_IDS: readonly string[] = SAT_SKILLS.map((s) => s.id);

/**
 * Where a student can look back after three misses in a row: the earlier skill this one builds on, most useful first.
 * A `course` marks a skill in another course; its `title` is a copy, so the message works before that course loads
 * (`tests/ui/earlier-skills.test.tsx` keeps the copies in step). Skills not listed keep the link to their own lesson.
 */
export const SAT_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U0.S2": [{ course: "prealgebra", skill: "U2.S5", title: "Signed decimals & FDP benchmarks" }],
  "U0.S3": [{ course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U0.S4": [{ course: "algebra1", skill: "U2.S1", title: "Solving Systems by Graphing" }],
  "U0.S5": [{ course: "prealgebra", skill: "U3.S5", title: "Translating English phrases to expressions" }, { course: "prealgebra", skill: "U4.S6", title: "Linear equation modeling" }],
  "U1.S1": [{ course: "prealgebra", skill: "U4.S4", title: "Clearing fractions & decimals" }, { course: "prealgebra", skill: "U4.S3", title: "Variables on both sides & special cases" }],
  "U1.S2": [{ course: "prealgebra", skill: "U8.S2", title: "Slope from two points & graphs" }, { course: "algebra1", skill: "U1.S3", title: "Parallel & Perpendicular Lines" }],
  "U1.S3": [{ course: "prealgebra", skill: "U8.S6", title: "Interpreting slope (m) & y-intercept (b) in context" }, { skill: "U1.S2" }],
  "U1.S4": [{ skill: "U1.S1" }, { course: "prealgebra", skill: "U4.S3", title: "Variables on both sides & special cases" }],
  "U1.S5": [{ course: "prealgebra", skill: "U5.S2", title: "1- & 2-step inequalities with sign-flip" }, { skill: "U1.S2" }],
  "U1.S6": [{ skill: "U1.S1" }, { course: "algebra1", skill: "U1.S6", title: "Absolute-Value Equations" }],
  "U2.S1": [{ skill: "U1.S1" }, { course: "algebra1", skill: "U2.S3", title: "Solving Systems by Elimination & Special Cases" }],
  "U2.S2": [{ skill: "U2.S1" }, { skill: "U0.S5" }],
  "U2.S3": [{ skill: "U1.S4" }, { skill: "U2.S1" }],
  "U2.S4": [{ skill: "U1.S5" }, { course: "algebra1", skill: "U2.S5", title: "Two-Variable Linear Inequalities & Feasible Regions" }],
  "U2.S5": [{ skill: "U2.S1" }, { skill: "U0.S4" }],
  "U3.S1": [{ course: "algebra1", skill: "U5.S2", title: "Multiplying Polynomials & Special Products" }, { course: "algebra1", skill: "U5.S4", title: "Factoring Monic Quadratics ($x^2+bx+c$)" }],
  "U3.S2": [{ skill: "U3.S1" }, { skill: "U0.S4" }],
  "U3.S3": [{ course: "prealgebra", skill: "U7.S1", title: "Product, quotient & power-of-power rules" }, { course: "algebra1", skill: "U4.S1", title: "Exponent Fluency Review & Rational Exponents" }],
  "U3.S4": [{ skill: "U3.S1" }, { course: "algebra1", skill: "U8.S4", title: "Solving Radical Equations & Extraneous Solutions" }],
  "U3.S5": [{ skill: "U1.S1" }, { course: "algebra1", skill: "U1.S5", title: "Literal Equations & Formula Rearrangement" }],
  "U3.S6": [{ skill: "U3.S1" }],
  "U3.S7": [{ skill: "U3.S1" }, { skill: "U3.S6" }],
  "U4.S1": [{ skill: "U3.S1" }, { course: "algebra1", skill: "U7.S1", title: "Square-Root Property & Zero-Product Property" }],
  "U4.S2": [{ skill: "U4.S1" }, { course: "algebra1", skill: "U6.S4", title: "Comparing All Three Quadratic Forms" }],
  "U4.S3": [{ skill: "U4.S1" }],
  "U4.S4": [{ skill: "U4.S1" }, { course: "algebra1", skill: "U7.S4", title: "The Discriminant & Number of Real Solutions" }],
  "U4.S5": [{ skill: "U4.S1" }, { skill: "U4.S4" }],
  "U4.S6": [{ skill: "U4.S2" }, { skill: "U0.S4" }],
  "U4.S7": [{ skill: "U4.S4" }, { skill: "U4.S3" }],
  "U4.S8": [{ skill: "U4.S3" }, { skill: "U4.S1" }],
  "U5.S1": [{ course: "algebra1", skill: "U3.S1", title: "Functions, Relations & Function Notation $f(x)$" }, { course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U5.S2": [{ skill: "U5.S1" }, { skill: "U4.S2" }],
  "U5.S3": [{ course: "prealgebra", skill: "U6.S5", title: "Percent increase/decrease & reverse-percent" }, { course: "algebra1", skill: "U4.S5", title: "Linear vs. Exponential Growth Models" }],
  "U5.S4": [{ skill: "U5.S3" }, { skill: "U3.S3" }],
  "U5.S5": [{ skill: "U5.S3" }, { skill: "U5.S2" }],
  "U5.S6": [{ skill: "U4.S1" }, { skill: "U4.S2" }],
  "U6.S1": [{ course: "prealgebra", skill: "U6.S2", title: "Algebraic proportions" }],
  "U6.S2": [{ course: "prealgebra", skill: "U6.S3", title: "Dimensional analysis / unit conversion" }, { skill: "U6.S1" }],
  "U6.S3": [{ course: "prealgebra", skill: "U6.S5", title: "Percent increase/decrease & reverse-percent" }, { course: "prealgebra", skill: "U6.S4", title: "Mental-math percent equation" }],
  "U6.S4": [{ skill: "U6.S3" }],
  "U6.S5": [{ skill: "U6.S2" }, { skill: "U6.S1" }],
  "U7.S1": [{ course: "prealgebra", skill: "U9.S5", title: "Mean, median, mode, range & missing value" }],
  "U7.S2": [{ skill: "U7.S1" }, { course: "algebra1", skill: "U9.S1", title: "Dot Plots, Box Plots, IQR & Outliers" }],
  "U7.S3": [{ skill: "U1.S3" }, { course: "algebra1", skill: "U9.S4", title: "Scatter Plots, Line of Best Fit & Residuals" }],
  "U7.S4": [{ course: "algebra1", skill: "U9.S3", title: "Two-Way Frequency Tables & Conditional Frequencies" }, { skill: "U6.S1" }],
  "U8.S1": [{ course: "prealgebra", skill: "U9.S1", title: "Angle pairs & triangle angle sum" }],
  "U8.S2": [{ skill: "U6.S1" }, { skill: "U8.S1" }],
  "U8.S3": [{ course: "prealgebra", skill: "U9.S4", title: "Pythagorean theorem (triples, exact radicals, decimal)" }, { course: "algebra1", skill: "U8.S1", title: "Simplifying Square Roots & Variable Radicals" }],
  "U8.S4": [{ skill: "U8.S3" }, { skill: "U8.S2" }],
  "U8.S5": [{ skill: "U8.S4" }],
  "U9.S1": [{ skill: "U4.S2" }, { course: "algebra1", skill: "U7.S2", title: "Completing the Square" }],
  "U9.S2": [{ course: "prealgebra", skill: "U9.S2", title: "Perimeter, area & circumference (exact in π)" }, { skill: "U8.S1" }],
  "U9.S3": [{ course: "prealgebra", skill: "U9.S3", title: "Volume of prisms & cylinders (exact in π)" }, { skill: "U8.S2" }],
  "U9.S4": [{ skill: "U4.S7" }, { skill: "U2.S5" }]
};
