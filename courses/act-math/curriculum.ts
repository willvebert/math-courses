/**
 * Enhanced ACT Math v2.0.0 curriculum table: 9 units, 46 skills, tiers, skill-level prerequisite graph and trap tags.
 * Source: `docs/v2/vdm-act-math-v2-specs/03` §1–3 and `06` §1 (generated once from the spec tables; edit here, not the spec copy).
 * `traps` are the watch-out tags a skill's distractors may emit (validated against `WATCHOUT_LABELS` by tests).
 */
import type { EarlierSkill } from "@vdm/contracts";

export type ActCategory = "META" | "N" | "A" | "F" | "G" | "S" | "IES";
export type ActTier = "Core" | "Support" | "Watch" | "Meta";
export type ActDrill = "choice" | "strategy";
export type ActLessonTier = "Full" | "Lean";

export interface ActSkillRow {
  id: string;
  title: string;
  cat: ActCategory;
  tier: ActTier;
  /** Foundation-linked: has a refresher link to the Prealgebra / Algebra 1 cartridge through its concept id. */
  foundation: boolean;
  /** Skill-level prerequisites (drive the "ready to learn" frontier; at most 3, all earlier in `skillOrder`). */
  prereq: readonly string[];
  conceptId: string;
  drill: ActDrill;
  /** Micro-lab id, or `null` when the skill carries a contrast card instead. */
  lab: string | null;
  lesson: ActLessonTier;
  /** Observed questions per form on four official Enhanced ACT forms. */
  perForm: number;
  /** Calculator moves first taught in this skill (`04` §5). */
  calcMoves: readonly string[];
  /** Estimated study days. */
  estDays: number;
  /** Archetypes the generator must emit (`03` §2). */
  archetypes: string;
  traps: readonly string[];
}

export interface ActUnitRow {
  id: string;
  number: number;
  title: string;
  track: string;
  /**
   * PLACEHOLDER unit prerequisites so the config validates. REPLACE with the owner's ACT unit map
   * (`v2-handoff.md` decision 2: do not invent unit maps). They do not cover every skill-level prerequisite.
   */
  prereqUnits: readonly string[];
  estDays: number;
  defaultWatchOuts: readonly string[];
  skills: readonly ActSkillRow[];
}

export const ACT_UNITS: readonly ActUnitRow[] = [
  {
    id: "U0",
    number: 0,
    title: "Test Craft: attempt plan, back-solving, word problems & calculator",
    track: "META",
    prereqUnits: [], // REPLACE with owner unit map
    estDays: 3.5,
    defaultWatchOuts: ["blank_left_no_penalty", "time_sink_early_question", "backsolve_started_at_extreme"],
    skills: [
      { id: "U0.S1", title: "Target score, attempt plan & triage", cat: "META", tier: "Meta", foundation: false, prereq: [], conceptId: "act.strategy.attempt_plan", drill: "strategy", lab: "U0.M1", lesson: "Full", perForm: 0.0, calcMoves: [], estDays: 1.0,
        archetypes: "Given a target scale score and accuracy, decide how many questions to guess; Mark-and-return versus guess-now at a time checkpoint; Which question in a set to skip first",
        traps: ["blank_left_no_penalty", "time_sink_early_question"] },
      { id: "U0.S2", title: "Back-solving & picking numbers", cat: "META", tier: "Meta", foundation: false, prereq: [], conceptId: "act.strategy.backsolve_pick_numbers", drill: "choice", lab: "U0.M2", lesson: "Full", perForm: 0.0, calcMoves: [], estDays: 1.0,
        archetypes: "Test a middle numeric choice and use the direction; Pick 2, 3 or 5 when variables appear in the choices; Check expression equivalence with one non-trivial test value",
        traps: ["backsolve_started_at_extreme", "picked_zero_or_one"] },
      { id: "U0.S3", title: "Ask · Pull · Build · Check for word and set-up-only problems", cat: "META", tier: "Meta", foundation: false, prereq: [], conceptId: "act.word.ask_pull_build_check", drill: "choice", lab: "U0.M3", lesson: "Full", perForm: 0.0, calcMoves: [], estDays: 1.0,
        archetypes: "Eight recurring story types: fixed plus rate, two unknowns, percent chain, average and sum, rate-time, scale, fraction of the remainder, geometry sketch; Set-up-only: choose the expression or equation without solving; Last-sentence target swap (asked for 3x + 1, not x)",
        traps: ["wrong_target_quantity", "unit_mismatch_in_setup", "less_than_order_reversed", "setup_only_solved_anyway"] },
      { id: "U0.S4", title: "Calculator set-up & decision (ACT Desmos build or handheld)", cat: "META", tier: "Meta", foundation: false, prereq: [], conceptId: "act.calc.setup_decision", drill: "strategy", lab: null, lesson: "Lean", perForm: 0.0, calcMoves: ["C1", "C2"], estDays: 0.5,
        archetypes: "Recognize a disabled function and choose the 1/sin workaround; Degrees versus radians check before a trig problem; Calculator or mental: pick the faster route",
        traps: ["deg_rad_mode_mismatch", "disabled_function_assumed", "calc_slower_than_mental"] },
    ]
  },
  {
    id: "U1",
    number: 1,
    title: "Numbers, Ratios, Percent & Rates",
    track: "NUM",
    prereqUnits: [], // REPLACE with owner unit map
    estDays: 6.0,
    defaultWatchOuts: ["unit_mismatch_in_setup", "repeating_cycle_off_by_one", "fraction_of_remainder_vs_original"],
    skills: [
      { id: "U1.S1", title: "Fractions, decimals & repeating decimals", cat: "N", tier: "Core", foundation: true, prereq: [], conceptId: "num.fractions.decimals", drill: "choice", lab: null, lesson: "Full", perForm: 1.25, calcMoves: [], estDays: 1.0,
        archetypes: "Fraction and decimal equivalence; order on a number line; Digit position in a repeating decimal; Fraction-of-the-remainder money chains",
        traps: ["repeating_cycle_off_by_one", "fraction_of_remainder_vs_original"] },
      { id: "U1.S2", title: "Number types, divisibility & “must be true” reasoning", cat: "N", tier: "Core", foundation: false, prereq: ["U1.S1"], conceptId: "num.types.properties", drill: "choice", lab: "U1.M1", lesson: "Full", perForm: 2.25, calcMoves: ["C9"], estDays: 1.0,
        archetypes: "Is a sum or product with a variable always irrational?; Parity, sign and integer-restriction “which must be true” statements; Shared-item GCF problems and divisor restrictions (when is 72/s an integer?)",
        traps: ["must_be_true_single_example", "rational_irrational_rule_misapplied"] },
      { id: "U1.S3", title: "Exponents, roots & radicals", cat: "N", tier: "Core", foundation: true, prereq: ["U1.S1"], conceptId: "num.exponents.radicals", drill: "choice", lab: null, lesson: "Full", perForm: 0.75, calcMoves: [], estDays: 1.0,
        archetypes: "Exponent laws with negative and fractional exponents; Simplify radicals; the √(a+b) misconception; Solve for x when both sides share a base",
        traps: ["neg_exponent_flips_sign", "radical_distribution_error"] },
      { id: "U1.S4", title: "Ratios, proportions & scale", cat: "IES", tier: "Core", foundation: true, prereq: ["U1.S1"], conceptId: "ratio.proportion.scale", drill: "choice", lab: null, lesson: "Full", perForm: 0.5, calcMoves: [], estDays: 1.0,
        archetypes: "Part-to-part versus part-to-whole; Proportions with units; scale drawings; Ratio chains with three quantities",
        traps: ["ratio_part_vs_whole", "unit_mismatch_in_setup"] },
      { id: "U1.S5", title: "Percent & percent change", cat: "IES", tier: "Core", foundation: true, prereq: ["U1.S1"], conceptId: "ratio.percent.change", drill: "choice", lab: "U1.M2", lesson: "Lean", perForm: 0.25, calcMoves: [], estDays: 0.5,
        archetypes: "p% of x and p% more or less; percent of one variable in terms of another; Successive percent changes; Reverse percent: find the original",
        traps: ["percent_of_vs_percent_more", "successive_percent_added", "reverse_percent_multiplied"] },
      { id: "U1.S6", title: "Rates, unit conversion & dimensional analysis", cat: "IES", tier: "Core", foundation: true, prereq: ["U1.S4"], conceptId: "ratio.rates.units", drill: "choice", lab: "U1.M3", lesson: "Full", perForm: 1.25, calcMoves: [], estDays: 1.0,
        archetypes: "Convert with a given factor in a note; Compare two rates in different units; Dimensional analysis of a product or quotient of quantities; density-style averages",
        traps: ["unit_conversion_inverted", "unit_mismatch_in_setup"] },
      { id: "U1.S7", title: "Absolute value, number line & integer-range reasoning", cat: "N", tier: "Watch", foundation: false, prereq: ["U1.S1"], conceptId: "num.abs.number_line", drill: "choice", lab: null, lesson: "Lean", perForm: 0.25, calcMoves: [], estDays: 0.5,
        archetypes: "Two-branch absolute value equations and inequalities; Largest or smallest |m - n| over integer ranges; Points that split a number line into equal parts",
        traps: ["abs_value_one_branch", "integer_range_extreme_missed"] },
    ]
  },
  {
    id: "U2",
    number: 2,
    title: "Linear Models, Systems & Sequences",
    track: "ALG",
    prereqUnits: ["U1"], // REPLACE with owner unit map
    estDays: 4.0,
    defaultWatchOuts: ["wrong_target_quantity", "unit_mismatch_in_setup", "inequality_flip_missed"],
    skills: [
      { id: "U2.S1", title: "Linear equations & inequalities, literal equations & expression targets", cat: "A", tier: "Core", foundation: true, prereq: ["U1.S1"], conceptId: "alg.linear.solve_one_var", drill: "choice", lab: "U2.M1", lesson: "Full", perForm: 1.25, calcMoves: ["C3"], estDays: 1.0,
        archetypes: "Given 3x + 1 = 2, find (9x + 3)³-type targets; Solve a formula for one variable; Equivalent inequality after a sign flip",
        traps: ["wrong_target_quantity", "inequality_flip_missed", "distribute_negative_dropped"] },
      { id: "U2.S2", title: "Lines: slope, intercepts, forms & parallel/perpendicular", cat: "A", tier: "Core", foundation: true, prereq: ["U2.S1"], conceptId: "alg.linear.slope_perp_graph", drill: "choice", lab: null, lesson: "Lean", perForm: 0.75, calcMoves: ["C4"], estDays: 0.5,
        archetypes: "Slope from two points, a table or standard form; Parallel, perpendicular, horizontal and vertical lines; Equation of the line through two points on a curve",
        traps: ["slope_perpendicular_sign"] },
      { id: "U2.S3", title: "Linear models & word set-ups (fixed plus rate, tiered pay)", cat: "IES", tier: "Core", foundation: false, prereq: ["U2.S1", "U1.S4"], conceptId: "alg.linear.model_interpret", drill: "choice", lab: null, lesson: "Lean", perForm: 0.75, calcMoves: [], estDays: 0.5,
        archetypes: "Starting amount plus weekly rate: minimum number of weeks; Overtime or tiered pay; Interpret slope and intercept in context",
        traps: ["fixed_vs_rate_swapped", "unit_mismatch_in_setup"] },
      { id: "U2.S4", title: "Systems of equations: solving, word systems & solution counts", cat: "A", tier: "Core", foundation: false, prereq: ["U2.S1"], conceptId: "alg.systems.linear_solve", drill: "choice", lab: "U2.M2", lesson: "Full", perForm: 1.5, calcMoves: ["C5"], estDays: 1.0,
        archetypes: "Elimination or substitution; ask for x + y or 2x - y directly; Two-unknown word problems: tickets, prices, three-quantity chains; Line and curve intersections from a graph; zero, one or infinite solutions",
        traps: ["system_target_combination_missed", "no_solution_vs_infinite_swap"] },
      { id: "U2.S5", title: "Arithmetic & geometric sequences and sums", cat: "A", tier: "Core", foundation: false, prereq: ["U2.S1"], conceptId: "alg.sequences.arith_geo", drill: "choice", lab: null, lesson: "Lean", perForm: 1.0, calcMoves: ["C7"], estDays: 1.0,
        archetypes: "Find a term from two other terms; Sum of the first n integers; finite geometric sum; Pattern to formula; off-by-one n",
        traps: ["sequence_term_slip"] },
    ]
  },
  {
    id: "U3",
    number: 3,
    title: "Expressions, Quadratics, Polynomials & Complex Numbers",
    track: "ALG",
    prereqUnits: ["U2"], // REPLACE with owner unit map
    estDays: 6.5,
    defaultWatchOuts: ["radical_distribution_error", "distribute_negative_dropped", "freshman_square"],
    skills: [
      { id: "U3.S1", title: "Equivalent expressions: expand, factor & special products", cat: "A", tier: "Core", foundation: true, prereq: ["U1.S3", "U2.S1"], conceptId: "alg.poly.ops_factoring", drill: "choice", lab: null, lesson: "Full", perForm: 1.75, calcMoves: [], estDays: 1.0,
        archetypes: "Multiply binomials and subtract expressions; Factor a GCF, a difference of squares or a trinomial; Pick the equivalent form among near-identical choices by testing a value",
        traps: ["freshman_square", "distribute_negative_dropped", "factor_missed_gcf"] },
      { id: "U3.S2", title: "Quadratic equations: solving, roots & discriminant", cat: "A", tier: "Core", foundation: true, prereq: ["U3.S1"], conceptId: "alg.quad.solve_roots", drill: "choice", lab: null, lesson: "Full", perForm: 0.5, calcMoves: ["C4"], estDays: 1.0,
        archetypes: "Build an equation from given solutions; Sum or product of roots without solving; Discriminant and the number of real solutions",
        traps: ["vieta_sign_error", "discriminant_sign_or_4a_drop"] },
      { id: "U3.S3", title: "Parabolas: vertex, axis, intercepts & quadratic models", cat: "F", tier: "Core", foundation: false, prereq: ["U3.S2", "U2.S2"], conceptId: "alg.quad.forms_vertex", drill: "choice", lab: "U3.M1", lesson: "Lean", perForm: 1.0, calcMoves: ["C4"], estDays: 1.0,
        archetypes: "Axis of symmetry from two x-intercepts; Quadrant or coordinates of a vertex from standard or vertex form; Maximum of a revenue or height model",
        traps: ["axis_of_symmetry_not_midpoint", "vertex_form_sign_flip"] },
      { id: "U3.S4", title: "Polynomials: factor theorem, zeros & graphs", cat: "A", tier: "Core", foundation: false, prereq: ["U3.S1", "U3.S2"], conceptId: "alg.poly.zeros_factor_theorem", drill: "choice", lab: "U3.M2", lesson: "Lean", perForm: 1.0, calcMoves: ["C4"], estDays: 1.0,
        archetypes: "Given a factor like x + 4, find the missing constant; Match a product of linear factors to its graph; Remainder by substitution",
        traps: ["factor_theorem_sign"] },
      { id: "U3.S5", title: "Radical & rational equations; extraneous solutions", cat: "A", tier: "Core", foundation: false, prereq: ["U3.S1", "U1.S3"], conceptId: "alg.radicals.equations_extraneous", drill: "choice", lab: null, lesson: "Lean", perForm: 1.0, calcMoves: [], estDays: 1.0,
        archetypes: "Solve √(ax + b) = c and check; Recognize equation types that produce extraneous solutions; Rational equations with a common denominator",
        traps: ["extraneous_root_unchecked", "radical_distribution_error"] },
      { id: "U3.S6", title: "Binomial expansion & coefficient matching", cat: "A", tier: "Core", foundation: false, prereq: ["U3.S1"], conceptId: "alg.poly.binomial_identity", drill: "choice", lab: null, lesson: "Lean", perForm: 0.75, calcMoves: [], estDays: 0.5,
        archetypes: "Number of terms and the second term of (x + by)ⁿ; An identity true for all x: match coefficients; Solve for constants in a given identity",
        traps: ["binomial_coefficient_slip"] },
      { id: "U3.S7", title: "Complex numbers", cat: "N", tier: "Core", foundation: false, prereq: ["U1.S3", "U3.S1"], conceptId: "num.complex.ops", drill: "choice", lab: "U3.M3", lesson: "Full", perForm: 1.25, calcMoves: [], estDays: 1.0,
        archetypes: "Solutions of z² = -k; Powers and products of i; Simplify expressions with i² = -1",
        traps: ["complex_i_slip"] },
    ]
  },
  {
    id: "U4",
    number: 4,
    title: "Functions & Models",
    track: "FN",
    prereqUnits: ["U2"], // REPLACE with owner unit map
    estDays: 4.5,
    defaultWatchOuts: ["composition_order_reversed", "domain_exclusion_forgotten", "inverse_swap_missed"],
    skills: [
      { id: "U4.S1", title: "Function notation, tables, composition & domain/range", cat: "F", tier: "Core", foundation: true, prereq: ["U2.S1"], conceptId: "fn.notation.eval_compose", drill: "choice", lab: null, lesson: "Lean", perForm: 0.5, calcMoves: ["C6"], estDays: 1.0,
        archetypes: "Evaluate g(f(6)) from two tables; Range or domain of a given function; Evaluate with an expression as the input",
        traps: ["composition_order_reversed", "domain_exclusion_forgotten"] },
      { id: "U4.S2", title: "Inverse functions & verification", cat: "F", tier: "Support", foundation: false, prereq: ["U4.S1"], conceptId: "fn.inverse", drill: "choice", lab: "U4.M1", lesson: "Lean", perForm: 0.5, calcMoves: ["C6"], estDays: 0.5,
        archetypes: "Find f⁻¹(x); Yes or no: does g undo f? Show it with compositions; Inverse values from a table or graph",
        traps: ["inverse_swap_missed", "composition_order_reversed"] },
      { id: "U4.S3", title: "Reading graphs: rate of change, symmetry, intervals & transformations", cat: "F", tier: "Core", foundation: false, prereq: ["U4.S1", "U2.S2"], conceptId: "fn.graph_reading", drill: "choice", lab: null, lesson: "Full", perForm: 1.5, calcMoves: ["C4"], estDays: 1.0,
        archetypes: "Average rate of change between two x-values; Even and odd symmetry facts; Increasing intervals; shifts and flips",
        traps: ["rate_of_change_vs_value", "transformation_direction_flip"] },
      { id: "U4.S4", title: "Exponential growth, decay & models", cat: "F", tier: "Core", foundation: false, prereq: ["U4.S1", "U1.S3", "U1.S5"], conceptId: "fn.exp.growth_decay", drill: "choice", lab: "U4.M2", lesson: "Full", perForm: 1.5, calcMoves: ["C7"], estDays: 1.0,
        archetypes: "Interpret a·bˣ: starting value, factor, percent rate; Doubles or triples every k years; Solve for b from two table values",
        traps: ["growth_factor_vs_rate", "exponent_period_mult_vs_div"] },
      { id: "U4.S5", title: "Asymptotes, piecewise & step functions", cat: "F", tier: "Support", foundation: false, prereq: ["U4.S1", "U3.S5"], conceptId: "fn.asymptote.piecewise", drill: "choice", lab: null, lesson: "Lean", perForm: 0.5, calcMoves: ["C4"], estDays: 0.5,
        archetypes: "Vertical and horizontal asymptotes of a rational function; Piecewise evaluation at a boundary; Step or ceiling cost models",
        traps: ["asymptote_vs_hole", "domain_exclusion_forgotten"] },
      { id: "U4.S6", title: "Logarithms", cat: "F", tier: "Watch", foundation: false, prereq: ["U4.S4"], conceptId: "fn.log", drill: "choice", lab: null, lesson: "Lean", perForm: 0.0, calcMoves: [], estDays: 0.5,
        archetypes: "Convert between log and exponent form; Apply the log laws; Solve a simple log equation; domain x > 0",
        traps: ["log_rule_misapplied"] },
    ]
  },
  {
    id: "U5",
    number: 5,
    title: "Plane & Coordinate Geometry",
    track: "GEO",
    prereqUnits: [], // REPLACE with owner unit map
    estDays: 5.5,
    defaultWatchOuts: ["unit_mismatch_in_setup", "deg_rad_mode_mismatch", "figure_assumed_to_scale"],
    skills: [
      { id: "U5.S1", title: "Angles, parallel lines, triangles & polygons", cat: "G", tier: "Core", foundation: false, prereq: [], conceptId: "geo.angles.polygons", drill: "choice", lab: "U5.M1", lesson: "Lean", perForm: 1.0, calcMoves: [], estDays: 1.0,
        archetypes: "Transversal angle chase with algebraic expressions; Triangle sums, side-angle order and exterior angles; Polygon angle sums; rotation symmetry of regular polygons",
        traps: ["figure_assumed_to_scale", "polygon_angle_formula_slip"] },
      { id: "U5.S2", title: "Similarity, congruence & scale factors", cat: "G", tier: "Core", foundation: false, prereq: ["U1.S4"], conceptId: "geo.similarity.scale", drill: "choice", lab: "U5.M2", lesson: "Full", perForm: 1.25, calcMoves: [], estDays: 1.0,
        archetypes: "Similar-triangle proportions and indirect measurement; Scale factor k for length, area and volume; Congruence criteria and midsegments",
        traps: ["scale_factor_not_powered"] },
      { id: "U5.S3", title: "Right triangles: Pythagorean, special triangles & SOHCAHTOA", cat: "G", tier: "Core", foundation: false, prereq: ["U5.S1", "U1.S3"], conceptId: "geo.right_tri.trig_pyth", drill: "choice", lab: "U5.M3", lesson: "Full", perForm: 1.25, calcMoves: ["C10"], estDays: 1.0,
        archetypes: "Which expression gives a side or ratio (set-up-only); Angle of elevation and two-step heights; Altitude to the hypotenuse; Pythagorean triples",
        traps: ["sohcahtoa_wrong_side", "special_triangle_ratio_swap", "deg_rad_mode_mismatch"] },
      { id: "U5.S4", title: "Circles: arcs, sectors, inscribed shapes & tangents", cat: "G", tier: "Core", foundation: false, prereq: ["U5.S1"], conceptId: "geo.circles.arc_sector_angles", drill: "choice", lab: null, lesson: "Lean", perForm: 0.75, calcMoves: [], estDays: 0.5,
        archetypes: "Circle inscribed in or circumscribed about a square; Concentric arcs and sector proportions; Tangent is perpendicular to the radius",
        traps: ["diameter_used_as_radius", "inscribed_vs_central_angle"] },
      { id: "U5.S5", title: "Area, perimeter, composite shapes & practical measurement", cat: "IES", tier: "Core", foundation: false, prereq: ["U5.S1"], conceptId: "geo.area.composite", drill: "choice", lab: null, lesson: "Full", perForm: 1.25, calcMoves: [], estDays: 1.0,
        archetypes: "Shaded region equals whole minus cutout; Border or path around a rectangle on a scale drawing; Cost and coverage problems; roof slope",
        traps: ["composite_area_double_count", "unit_mismatch_in_setup"] },
      { id: "U5.S6", title: "Coordinate geometry: distance, midpoint, sections, grid area & circle equations", cat: "G", tier: "Core", foundation: false, prereq: ["U2.S2", "U5.S3"], conceptId: "geo.coord.core", drill: "choice", lab: null, lesson: "Full", perForm: 1.75, calcMoves: ["C11"], estDays: 1.0,
        archetypes: "Midpoint or missing endpoint; the point 1/4 of the way along a segment; Equidistant point; distance formula; Triangle area on a grid; circle equation and tangent line; dilation of points",
        traps: ["distance_formula_sign", "section_fraction_wrong_end"] },
    ]
  },
  {
    id: "U6",
    number: 6,
    title: "Solids, Trigonometry & Vectors",
    track: "GEO",
    prereqUnits: ["U5"], // REPLACE with owner unit map
    estDays: 3.0,
    defaultWatchOuts: ["deg_rad_mode_mismatch", "scale_factor_not_powered", "diameter_used_as_radius"],
    skills: [
      { id: "U6.S1", title: "Solids: volume, surface area, inscribed & scaled", cat: "G", tier: "Core", foundation: false, prereq: ["U5.S2", "U5.S5"], conceptId: "geo.solids.volume_sa_scaling", drill: "choice", lab: null, lesson: "Lean", perForm: 1.0, calcMoves: [], estDays: 1.0,
        archetypes: "Sphere in a cube; cone-shaped pile; Surface area with a formula given in a note; Ratio of volumes under scaling",
        traps: ["cone_forgot_one_third", "diameter_used_as_radius", "scale_factor_not_powered"] },
      { id: "U6.S2", title: "Trig beyond right triangles: laws, unit circle & identities", cat: "G", tier: "Core", foundation: false, prereq: ["U5.S3"], conceptId: "trig.general", drill: "choice", lab: null, lesson: "Lean", perForm: 1.0, calcMoves: ["C10"], estDays: 1.0,
        archetypes: "Law of sines or cosines set-up (formula supplied in a note); Coordinates of a point on the unit circle; sin and cos relationships: sin² + cos² = 1; cofunction",
        traps: ["law_choice_wrong", "deg_rad_mode_mismatch"] },
      { id: "U6.S3", title: "Trig graphs: amplitude, period & midline", cat: "F", tier: "Support", foundation: false, prereq: ["U6.S2", "U4.S3"], conceptId: "trig.graphs", drill: "choice", lab: "U6.M1", lesson: "Lean", perForm: 0.5, calcMoves: ["C10"], estDays: 0.5,
        archetypes: "Amplitude and period of y = A sin(Bx); Midline and shift from a graph; Match an equation to its graph",
        traps: ["amplitude_period_swap"] },
      { id: "U6.S4", title: "Vectors & matrices", cat: "N", tier: "Support", foundation: false, prereq: ["U5.S3"], conceptId: "vec.matrix", drill: "choice", lab: null, lesson: "Lean", perForm: 0.5, calcMoves: [], estDays: 0.5,
        archetypes: "Magnitude and direction of a vector between two points; Force vectors that sum to zero (equilibrium); Matrix dimensions and a 2 × 2 determinant (rare)",
        traps: ["vector_component_slip"] },
    ]
  },
  {
    id: "U7",
    number: 7,
    title: "Data, Probability & Counting",
    track: "STAT",
    prereqUnits: ["U1"], // REPLACE with owner unit map
    estDays: 4.5,
    defaultWatchOuts: ["empirical_rule_wrong_tail", "mean_median_shift_effect", "residual_sign_reversed"],
    skills: [
      { id: "U7.S1", title: "Averages, center, spread & the normal curve", cat: "S", tier: "Core", foundation: false, prereq: ["U1.S6"], conceptId: "stats.center_spread_normal", drill: "choice", lab: "U7.M1", lesson: "Full", perForm: 1.25, calcMoves: ["C8"], estDays: 1.0,
        archetypes: "Mean as sum over n; the score needed to reach a target mean; Effect of adding, scaling or an outlier on mean, median and SD; Empirical-rule intervals; histogram shapes; dot plot to box plot",
        traps: ["empirical_rule_wrong_tail", "mean_median_shift_effect"] },
      { id: "U7.S2", title: "Scatterplots, linear models, residuals & correlation", cat: "S", tier: "Core", foundation: false, prereq: ["U2.S2", "U7.S1"], conceptId: "stats.bivar.scatter_residuals", drill: "choice", lab: "U7.M2", lesson: "Full", perForm: 1.25, calcMoves: ["C12"], estDays: 1.0,
        archetypes: "Residual is actual minus predicted; Which line or model fits a scatterplot better; Interpret r and compare models",
        traps: ["residual_sign_reversed", "correlation_vs_causation"] },
      { id: "U7.S3", title: "Sampling, bias & inference", cat: "S", tier: "Core", foundation: false, prereq: ["U7.S1"], conceptId: "stats.inf.sampling_moe_scope", drill: "choice", lab: null, lesson: "Lean", perForm: 1.0, calcMoves: [], estDays: 1.0,
        archetypes: "Which sampling plan is least biased; What a sample result does and does not justify; Is this result convincing evidence against a fair coin?",
        traps: ["sample_vs_population_bias", "inference_overreach"] },
      { id: "U7.S4", title: "Probability: independent, dependent & conditional (with two-way tables)", cat: "S", tier: "Core", foundation: false, prereq: ["U1.S1", "U1.S4"], conceptId: "stats.prob.two_way_conditional", drill: "choice", lab: "U7.M3", lesson: "Full", perForm: 2.75, calcMoves: [], estDays: 1.0,
        archetypes: "With and without replacement; P(A given B) from a table or a formula; Union and intersection counts; independent repeated trials",
        traps: ["conditional_wrong_denominator", "with_vs_without_replacement"] },
      { id: "U7.S5", title: "Counting & expected value", cat: "S", tier: "Core", foundation: false, prereq: ["U7.S4"], conceptId: "stats.counting.expected", drill: "choice", lab: null, lesson: "Lean", perForm: 0.75, calcMoves: ["C9"], estDays: 0.5,
        archetypes: "Multiplication principle with a condition or an optional part; Expected value from a probability table; Permutation versus combination",
        traps: ["order_matters_confusion"] },
    ]
  },
  {
    id: "U8",
    number: 8,
    title: "Synthesis: Integrated Problems & Hard-Question Playbook",
    track: "INT",
    prereqUnits: ["U3", "U4", "U5", "U7"], // REPLACE with owner unit map
    estDays: 2.0,
    defaultWatchOuts: ["time_sink_early_question", "wrong_target_quantity", "calc_slower_than_mental"],
    skills: [
      { id: "U8.S1", title: "Nonroutine reasoning: constraints, structure & multi-step chains", cat: "IES", tier: "Meta", foundation: false, prereq: ["U2.S4", "U3.S2", "U1.S6"], conceptId: "act.integrated.chains", drill: "choice", lab: null, lesson: "Full", perForm: 0.25, calcMoves: [], estDays: 1.0,
        archetypes: "Digit and base puzzles over a small domain; Chains that combine ratio, percent and area; Counting valid cases under constraints",
        traps: ["answered_intermediate_value", "wrong_target_quantity"] },
      { id: "U8.S2", title: "Hard-question playbook: set-ups, estimation & the last ten", cat: "META", tier: "Meta", foundation: false, prereq: ["U8.S1", "U0.S1"], conceptId: "act.strategy.hard_questions", drill: "strategy", lab: "U8.M1", lesson: "Full", perForm: 0.0, calcMoves: [], estDays: 1.0,
        archetypes: "Decide solve, skip or guess in ten seconds on a late-ramp item; Estimate and eliminate by magnitude; Pick the fastest method under time pressure",
        traps: ["time_sink_early_question", "calc_slower_than_mental", "answered_intermediate_value"] },
    ]
  },
];

export const ACT_SKILLS: readonly ActSkillRow[] = ACT_UNITS.flatMap((u) => u.skills);
export const ACT_SKILL_IDS: readonly string[] = ACT_SKILLS.map((s) => s.id);

/** Unit id owning a skill id (`U3.S2` -> `U3`). */
export const unitOfSkill = (skillId: string): string => skillId.split(".")[0] as string;

/**
 * Where a student can look back after three misses in a row: the earlier skill this one builds on, most useful first.
 * A `course` marks a skill in another course; its `title` is a copy, so the message works before that course loads
 * (`tests/ui/earlier-skills.test.tsx` keeps the copies in step). Skills not listed keep the link to their own lesson.
 */
export const ACT_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U0.S2": [{ course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U0.S3": [{ course: "prealgebra", skill: "U3.S5", title: "Translating English phrases to expressions" }],
  "U1.S1": [{ course: "prealgebra", skill: "U2.S5", title: "Signed decimals & FDP benchmarks" }, { course: "prealgebra", skill: "U2.S3", title: "Multiplying & dividing signed fractions" }],
  "U1.S2": [{ course: "prealgebra", skill: "U0.S2", title: "Divisibility rules (2, 3, 5, 9, 10) & factor pairs" }, { course: "prealgebra", skill: "U0.S3", title: "Prime factorization" }],
  "U1.S3": [{ course: "prealgebra", skill: "U7.S1", title: "Product, quotient & power-of-power rules" }, { course: "prealgebra", skill: "U7.S4", title: "Simplifying square roots (exact radicals)" }],
  "U1.S4": [{ course: "prealgebra", skill: "U6.S2", title: "Algebraic proportions" }, { course: "prealgebra", skill: "U6.S1", title: "Unit rates & proportional tables" }],
  "U1.S5": [{ course: "prealgebra", skill: "U6.S5", title: "Percent increase/decrease & reverse-percent" }, { course: "prealgebra", skill: "U6.S4", title: "Mental-math percent equation" }],
  "U1.S6": [{ course: "prealgebra", skill: "U6.S1", title: "Unit rates & proportional tables" }, { course: "prealgebra", skill: "U6.S3", title: "Dimensional analysis / unit conversion" }],
  "U1.S7": [{ course: "algebra1", skill: "U1.S6", title: "Absolute-Value Equations" }, { course: "algebra1", skill: "U1.S7", title: "Compound & Absolute-Value Inequalities" }],
  "U2.S1": [{ course: "prealgebra", skill: "U5.S2", title: "1- & 2-step inequalities with sign-flip" }, { course: "prealgebra", skill: "U4.S5", title: "Literal equations & formulas" }],
  "U2.S2": [{ course: "prealgebra", skill: "U8.S2", title: "Slope from two points & graphs" }, { skill: "U2.S1" }],
  "U2.S3": [{ course: "prealgebra", skill: "U4.S6", title: "Linear equation modeling" }, { skill: "U2.S1" }],
  "U2.S4": [{ course: "algebra1", skill: "U2.S3", title: "Solving Systems by Elimination & Special Cases" }, { skill: "U2.S1" }],
  "U2.S5": [{ course: "algebra1", skill: "U3.S6", title: "Arithmetic Sequences" }, { course: "algebra1", skill: "U4.S4", title: "Geometric Sequences" }],
  "U3.S1": [{ course: "algebra1", skill: "U5.S2", title: "Multiplying Polynomials & Special Products" }, { course: "algebra1", skill: "U5.S3", title: "Factoring Out the GCF & Factoring by Grouping" }],
  "U3.S2": [{ skill: "U3.S1" }, { course: "algebra1", skill: "U7.S3", title: "The Quadratic Formula & Exact Radical Roots" }],
  "U3.S3": [{ course: "algebra1", skill: "U6.S1", title: "Parabola Key Features & Standard Form" }, { course: "algebra1", skill: "U6.S2", title: "Vertex Form & Quadratic Transformations" }],
  "U3.S4": [{ skill: "U3.S2" }, { skill: "U3.S1" }],
  "U3.S5": [{ skill: "U3.S2" }, { course: "algebra1", skill: "U8.S4", title: "Solving Radical Equations & Extraneous Solutions" }],
  "U3.S6": [{ skill: "U3.S1" }],
  "U3.S7": [{ skill: "U3.S1" }, { skill: "U1.S3" }],
  "U4.S1": [{ course: "algebra1", skill: "U3.S1", title: "Functions, Relations & Function Notation $f(x)$" }, { course: "prealgebra", skill: "U3.S1", title: "Evaluating expressions with negative/fractional inputs" }],
  "U4.S2": [{ skill: "U4.S1" }],
  "U4.S3": [{ skill: "U4.S1" }, { skill: "U2.S2" }],
  "U4.S4": [{ course: "algebra1", skill: "U4.S2", title: "Exponential Functions & Graphs ($f(x)=a\\cdot b^x$)" }, { skill: "U1.S5" }],
  "U4.S5": [{ skill: "U4.S1" }, { skill: "U3.S5" }],
  "U4.S6": [{ skill: "U1.S3" }, { skill: "U4.S4" }],
  "U5.S1": [{ course: "prealgebra", skill: "U9.S1", title: "Angle pairs & triangle angle sum" }],
  "U5.S2": [{ skill: "U1.S4" }],
  "U5.S3": [{ course: "prealgebra", skill: "U9.S4", title: "Pythagorean theorem (triples, exact radicals, decimal)" }, { skill: "U1.S3" }],
  "U5.S4": [{ course: "prealgebra", skill: "U9.S2", title: "Perimeter, area & circumference (exact in π)" }, { skill: "U5.S3" }],
  "U5.S5": [{ course: "prealgebra", skill: "U9.S2", title: "Perimeter, area & circumference (exact in π)" }, { skill: "U5.S1" }],
  "U5.S6": [{ course: "algebra1", skill: "U8.S5", title: "Distance, Midpoint & Radical Modeling" }, { skill: "U5.S3" }],
  "U6.S1": [{ skill: "U5.S5" }, { skill: "U5.S2" }],
  "U6.S2": [{ skill: "U5.S3" }],
  "U6.S3": [{ skill: "U6.S2" }, { skill: "U4.S3" }],
  "U6.S4": [{ skill: "U5.S3" }],
  "U7.S1": [{ course: "prealgebra", skill: "U9.S5", title: "Mean, median, mode, range & missing value" }],
  "U7.S2": [{ skill: "U2.S2" }, { course: "algebra1", skill: "U9.S4", title: "Scatter Plots, Line of Best Fit & Residuals" }],
  "U7.S3": [{ skill: "U7.S1" }],
  "U7.S4": [{ course: "algebra1", skill: "U9.S3", title: "Two-Way Frequency Tables & Conditional Frequencies" }, { course: "prealgebra", skill: "U2.S3", title: "Multiplying & dividing signed fractions" }],
  "U7.S5": [{ skill: "U7.S4" }],
  "U8.S1": [{ skill: "U2.S4" }, { skill: "U3.S2" }],
  "U8.S2": [{ skill: "U8.S1" }, { skill: "U0.S1" }]
};
