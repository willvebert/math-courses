# Enhanced ACT Math v2 Curriculum Blueprint, 74 Watch-Outs & 36-Assessment Matrix (`03-act-math-curriculum-blueprint-v2.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** 9 Units · 46 Skills · 74 `WATCHOUT_LABELS` · 36 Assessments

---


## 1. Units

> **Placeholder:** the `prereqUnits` column is a stand-in so the config validates. The owner's ACT unit map replaces it. It is flagged `// REPLACE` in `06`. The platform treats unit-level `prereqUnits` as an opt-in for test-prep courses.

| Unit | Track | Title | Skills | Days | Placeholder `prereqUnits` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `U0` | META | Test Craft: attempt plan, back-solving, word problems & calculator | 4 | 3.5 | none |
| `U1` | NUM | Numbers, Ratios, Percent & Rates | 7 | 6 | none |
| `U2` | ALG | Linear Models, Systems & Sequences | 5 | 4 | U1 |
| `U3` | ALG | Expressions, Quadratics, Polynomials & Complex Numbers | 7 | 6.5 | U2 |
| `U4` | FN | Functions & Models | 6 | 4.5 | U2 |
| `U5` | GEO | Plane & Coordinate Geometry | 6 | 5.5 | none |
| `U6` | GEO | Solids, Trigonometry & Vectors | 4 | 3 | U5 |
| `U7` | STAT | Data, Probability & Counting | 5 | 4.5 | U1 |
| `U8` | INT | Synthesis: Integrated Problems & Hard-Question Playbook | 2 | 2 | U3, U4, U5, U7 |

**Surface contract.** On `study` and `exam` surfaces, skills allow `["graphing-calc"]` and `desmosGuides[]` show only in Study. On `drill` surface every skill returns `allowedTools: []`. There is no reference sheet (the ACT gives none); formulas live in the flashcard deck.

**Tiers:** Core 34 · Support 4 · Watch 2 · Meta 6. `(F)` marks a Foundation-linked skill (has a refresher link to the Prealgebra or Algebra 1 cartridge through its `conceptId`).

## 2. Skills by unit

### U0: Test Craft: attempt plan, back-solving, word problems & calculator

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U0.S1` | Target score, attempt plan & triage | META | Meta | none | `act.strategy.attempt_plan` | strategy | `U0.M1` | Full | 0.00 | - |
| `U0.S2` | Back-solving & picking numbers | META | Meta | none | `act.strategy.backsolve_pick_numbers` | choice | `U0.M2` | Full | 0.00 | - |
| `U0.S3` | Ask · Pull · Build · Check for word and set-up-only problems | META | Meta | none | `act.word.ask_pull_build_check` | choice | `U0.M3` | Full | 0.00 | - |
| `U0.S4` | Calculator set-up & decision (ACT Desmos build or handheld) | META | Meta | none | `act.calc.setup_decision` | strategy | contrastCard | Lean | 0.00 | C1, C2 |

**Archetypes the generator must emit:**

- `U0.S1` Given a target scale score and accuracy, decide how many questions to guess; Mark-and-return versus guess-now at a time checkpoint; Which question in a set to skip first. Traps: `blank_left_no_penalty`, `time_sink_early_question`.
- `U0.S2` Test a middle numeric choice and use the direction; Pick 2, 3 or 5 when variables appear in the choices; Check expression equivalence with one non-trivial test value. Traps: `backsolve_started_at_extreme`, `picked_zero_or_one`.
- `U0.S3` Eight recurring story types: fixed plus rate, two unknowns, percent chain, average and sum, rate-time, scale, fraction of the remainder, geometry sketch; Set-up-only: choose the expression or equation without solving; Last-sentence target swap (asked for 3x + 1, not x). Traps: `wrong_target_quantity`, `unit_mismatch_in_setup`, `less_than_order_reversed`, `setup_only_solved_anyway`.
- `U0.S4` Recognize a disabled function and choose the 1/sin workaround; Degrees versus radians check before a trig problem; Calculator or mental: pick the faster route. Traps: `deg_rad_mode_mismatch`, `disabled_function_assumed`, `calc_slower_than_mental`.


### U1: Numbers, Ratios, Percent & Rates

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U1.S1` | Fractions, decimals & repeating decimals | N | Core (F) | none | `num.fractions.decimals` | choice | contrastCard | Full | 1.25 | - |
| `U1.S2` | Number types, divisibility & “must be true” reasoning | N | Core | `U1.S1` | `num.types.properties` | choice | `U1.M1` | Full | 2.25 | C9 |
| `U1.S3` | Exponents, roots & radicals | N | Core (F) | `U1.S1` | `num.exponents.radicals` | choice | contrastCard | Full | 0.75 | - |
| `U1.S4` | Ratios, proportions & scale | IES | Core (F) | `U1.S1` | `ratio.proportion.scale` | choice | contrastCard | Full | 0.50 | - |
| `U1.S5` | Percent & percent change | IES | Core (F) | `U1.S1` | `ratio.percent.change` | choice | `U1.M2` | Lean | 0.25 | - |
| `U1.S6` | Rates, unit conversion & dimensional analysis | IES | Core (F) | `U1.S4` | `ratio.rates.units` | choice | `U1.M3` | Full | 1.25 | - |
| `U1.S7` | Absolute value, number line & integer-range reasoning | N | Watch | `U1.S1` | `num.abs.number_line` | choice | contrastCard | Lean | 0.25 | - |

**Archetypes the generator must emit:**

- `U1.S1` Fraction and decimal equivalence; order on a number line; Digit position in a repeating decimal; Fraction-of-the-remainder money chains. Traps: `repeating_cycle_off_by_one`, `fraction_of_remainder_vs_original`.
- `U1.S2` Is a sum or product with a variable always irrational?; Parity, sign and integer-restriction “which must be true” statements; Shared-item GCF problems and divisor restrictions (when is 72/s an integer?). Traps: `must_be_true_single_example`, `rational_irrational_rule_misapplied`.
- `U1.S3` Exponent laws with negative and fractional exponents; Simplify radicals; the √(a+b) misconception; Solve for x when both sides share a base. Traps: `neg_exponent_flips_sign`, `radical_distribution_error`.
- `U1.S4` Part-to-part versus part-to-whole; Proportions with units; scale drawings; Ratio chains with three quantities. Traps: `ratio_part_vs_whole`, `unit_mismatch_in_setup`.
- `U1.S5` p% of x and p% more or less; percent of one variable in terms of another; Successive percent changes; Reverse percent: find the original. Traps: `percent_of_vs_percent_more`, `successive_percent_added`, `reverse_percent_multiplied`.
- `U1.S6` Convert with a given factor in a note; Compare two rates in different units; Dimensional analysis of a product or quotient of quantities; density-style averages. Traps: `unit_conversion_inverted`, `unit_mismatch_in_setup`.
- `U1.S7` Two-branch absolute value equations and inequalities; Largest or smallest |m - n| over integer ranges; Points that split a number line into equal parts. Traps: `abs_value_one_branch`, `integer_range_extreme_missed`.


### U2: Linear Models, Systems & Sequences

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U2.S1` | Linear equations & inequalities, literal equations & expression targets | A | Core (F) | `U1.S1` | `alg.linear.solve_one_var` | choice | `U2.M1` | Full | 1.25 | C3 |
| `U2.S2` | Lines: slope, intercepts, forms & parallel/perpendicular | A | Core (F) | `U2.S1` | `alg.linear.slope_perp_graph` | choice | contrastCard | Lean | 0.75 | C4 |
| `U2.S3` | Linear models & word set-ups (fixed plus rate, tiered pay) | IES | Core | `U2.S1`, `U1.S4` | `alg.linear.model_interpret` | choice | contrastCard | Lean | 0.75 | - |
| `U2.S4` | Systems of equations: solving, word systems & solution counts | A | Core | `U2.S1` | `alg.systems.linear_solve` | choice | `U2.M2` | Full | 1.50 | C5 |
| `U2.S5` | Arithmetic & geometric sequences and sums | A | Core | `U2.S1` | `alg.sequences.arith_geo` | choice | contrastCard | Lean | 1.00 | C7 |

**Archetypes the generator must emit:**

- `U2.S1` Given 3x + 1 = 2, find (9x + 3)³-type targets; Solve a formula for one variable; Equivalent inequality after a sign flip. Traps: `wrong_target_quantity`, `inequality_flip_missed`, `distribute_negative_dropped`.
- `U2.S2` Slope from two points, a table or standard form; Parallel, perpendicular, horizontal and vertical lines; Equation of the line through two points on a curve. Traps: `slope_perpendicular_sign`.
- `U2.S3` Starting amount plus weekly rate: minimum number of weeks; Overtime or tiered pay; Interpret slope and intercept in context. Traps: `fixed_vs_rate_swapped`, `unit_mismatch_in_setup`.
- `U2.S4` Elimination or substitution; ask for x + y or 2x - y directly; Two-unknown word problems: tickets, prices, three-quantity chains; Line and curve intersections from a graph; zero, one or infinite solutions. Traps: `system_target_combination_missed`, `no_solution_vs_infinite_swap`.
- `U2.S5` Find a term from two other terms; Sum of the first n integers; finite geometric sum; Pattern to formula; off-by-one n. Traps: `sequence_term_slip`.


### U3: Expressions, Quadratics, Polynomials & Complex Numbers

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U3.S1` | Equivalent expressions: expand, factor & special products | A | Core (F) | `U1.S3`, `U2.S1` | `alg.poly.ops_factoring` | choice | contrastCard | Full | 1.75 | - |
| `U3.S2` | Quadratic equations: solving, roots & discriminant | A | Core (F) | `U3.S1` | `alg.quadratic.solve_roots` | choice | contrastCard | Full | 0.50 | C4 |
| `U3.S3` | Parabolas: vertex, axis, intercepts & quadratic models | F | Core | `U3.S2`, `U2.S2` | `alg.quadratic.parabola_features` | choice | `U3.M1` | Lean | 1.00 | C4 |
| `U3.S4` | Polynomials: factor theorem, zeros & graphs | A | Core | `U3.S1`, `U3.S2` | `alg.poly.zeros_factor_theorem` | choice | `U3.M2` | Lean | 1.00 | C4 |
| `U3.S5` | Radical & rational equations; extraneous solutions | A | Core | `U3.S1`, `U1.S3` | `alg.rational.radical_extraneous` | choice | contrastCard | Lean | 1.00 | - |
| `U3.S6` | Binomial expansion & coefficient matching | A | Core | `U3.S1` | `alg.poly.binomial_identity` | choice | contrastCard | Lean | 0.75 | - |
| `U3.S7` | Complex numbers | N | Core | `U1.S3`, `U3.S1` | `num.complex.ops` | choice | `U3.M3` | Full | 1.25 | - |

**Archetypes the generator must emit:**

- `U3.S1` Multiply binomials and subtract expressions; Factor a GCF, a difference of squares or a trinomial; Pick the equivalent form among near-identical choices by testing a value. Traps: `freshman_square`, `distribute_negative_dropped`, `factor_missed_gcf`.
- `U3.S2` Build an equation from given solutions; Sum or product of roots without solving; Discriminant and the number of real solutions. Traps: `vieta_sign_error`, `discriminant_sign_or_4a_drop`.
- `U3.S3` Axis of symmetry from two x-intercepts; Quadrant or coordinates of a vertex from standard or vertex form; Maximum of a revenue or height model. Traps: `axis_of_symmetry_not_midpoint`, `vertex_form_sign_flip`.
- `U3.S4` Given a factor like x + 4, find the missing constant; Match a product of linear factors to its graph; Remainder by substitution. Traps: `factor_theorem_sign`.
- `U3.S5` Solve √(ax + b) = c and check; Recognize equation types that produce extraneous solutions; Rational equations with a common denominator. Traps: `extraneous_root_unchecked`, `radical_distribution_error`.
- `U3.S6` Number of terms and the second term of (x + by)ⁿ; An identity true for all x: match coefficients; Solve for constants in a given identity. Traps: `binomial_coefficient_slip`.
- `U3.S7` Solutions of z² = -k; Powers and products of i; Simplify expressions with i² = -1. Traps: `complex_i_slip`.


### U4: Functions & Models

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U4.S1` | Function notation, tables, composition & domain/range | F | Core (F) | `U2.S1` | `fn.notation.compose` | choice | contrastCard | Lean | 0.50 | C6 |
| `U4.S2` | Inverse functions & verification | F | Support | `U4.S1` | `fn.inverse` | choice | `U4.M1` | Lean | 0.50 | C6 |
| `U4.S3` | Reading graphs: rate of change, symmetry, intervals & transformations | F | Core | `U4.S1`, `U2.S2` | `fn.graph_reading` | choice | contrastCard | Full | 1.50 | C4 |
| `U4.S4` | Exponential growth, decay & models | F | Core | `U4.S1`, `U1.S3`, `U1.S5` | `fn.exponential.models` | choice | `U4.M2` | Full | 1.50 | C7 |
| `U4.S5` | Asymptotes, piecewise & step functions | F | Support | `U4.S1`, `U3.S5` | `fn.asymptote.piecewise` | choice | contrastCard | Lean | 0.50 | C4 |
| `U4.S6` | Logarithms | F | Watch | `U4.S4` | `fn.log` | choice | contrastCard | Lean | 0.00 | - |

**Archetypes the generator must emit:**

- `U4.S1` Evaluate g(f(6)) from two tables; Range or domain of a given function; Evaluate with an expression as the input. Traps: `composition_order_reversed`, `domain_exclusion_forgotten`.
- `U4.S2` Find f⁻¹(x); Yes or no: does g undo f? Show it with compositions; Inverse values from a table or graph. Traps: `inverse_swap_missed`, `composition_order_reversed`.
- `U4.S3` Average rate of change between two x-values; Even and odd symmetry facts; Increasing intervals; shifts and flips. Traps: `rate_of_change_vs_value`, `transformation_direction_flip`.
- `U4.S4` Interpret a·bˣ: starting value, factor, percent rate; Doubles or triples every k years; Solve for b from two table values. Traps: `growth_factor_vs_rate`, `exponent_period_mult_vs_div`.
- `U4.S5` Vertical and horizontal asymptotes of a rational function; Piecewise evaluation at a boundary; Step or ceiling cost models. Traps: `asymptote_vs_hole`, `domain_exclusion_forgotten`.
- `U4.S6` Convert between log and exponent form; Apply the log laws; Solve a simple log equation; domain x > 0. Traps: `log_rule_misapplied`.


### U5: Plane & Coordinate Geometry

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U5.S1` | Angles, parallel lines, triangles & polygons | G | Core | none | `geo.angles.polygons` | choice | `U5.M1` | Lean | 1.00 | - |
| `U5.S2` | Similarity, congruence & scale factors | G | Core | `U1.S4` | `geo.similarity.scale` | choice | `U5.M2` | Full | 1.25 | - |
| `U5.S3` | Right triangles: Pythagorean, special triangles & SOHCAHTOA | G | Core | `U5.S1`, `U1.S3` | `geo.right_tri.trig_pyth` | choice | `U5.M3` | Full | 1.25 | C10 |
| `U5.S4` | Circles: arcs, sectors, inscribed shapes & tangents | G | Core | `U5.S1` | `geo.circles.arc_sector_angles` | choice | contrastCard | Lean | 0.75 | - |
| `U5.S5` | Area, perimeter, composite shapes & practical measurement | IES | Core | `U5.S1` | `geo.area.composite` | choice | contrastCard | Full | 1.25 | - |
| `U5.S6` | Coordinate geometry: distance, midpoint, sections, grid area & circle equations | G | Core | `U2.S2`, `U5.S3` | `geo.coord.core` | choice | contrastCard | Full | 1.75 | C11 |

**Archetypes the generator must emit:**

- `U5.S1` Transversal angle chase with algebraic expressions; Triangle sums, side-angle order and exterior angles; Polygon angle sums; rotation symmetry of regular polygons. Traps: `figure_assumed_to_scale`, `polygon_angle_formula_slip`.
- `U5.S2` Similar-triangle proportions and indirect measurement; Scale factor k for length, area and volume; Congruence criteria and midsegments. Traps: `scale_factor_not_powered`.
- `U5.S3` Which expression gives a side or ratio (set-up-only); Angle of elevation and two-step heights; Altitude to the hypotenuse; Pythagorean triples. Traps: `sohcahtoa_wrong_side`, `special_triangle_ratio_swap`, `deg_rad_mode_mismatch`.
- `U5.S4` Circle inscribed in or circumscribed about a square; Concentric arcs and sector proportions; Tangent is perpendicular to the radius. Traps: `diameter_used_as_radius`, `inscribed_vs_central_angle`.
- `U5.S5` Shaded region equals whole minus cutout; Border or path around a rectangle on a scale drawing; Cost and coverage problems; roof slope. Traps: `composite_area_double_count`, `unit_mismatch_in_setup`.
- `U5.S6` Midpoint or missing endpoint; the point 1/4 of the way along a segment; Equidistant point; distance formula; Triangle area on a grid; circle equation and tangent line; dilation of points. Traps: `distance_formula_sign`, `section_fraction_wrong_end`.


### U6: Solids, Trigonometry & Vectors

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U6.S1` | Solids: volume, surface area, inscribed & scaled | G | Core | `U5.S2`, `U5.S5` | `geo.solids.volume_sa_scaling` | choice | contrastCard | Lean | 1.00 | - |
| `U6.S2` | Trig beyond right triangles: laws, unit circle & identities | G | Core | `U5.S3` | `trig.general` | choice | contrastCard | Lean | 1.00 | C10 |
| `U6.S3` | Trig graphs: amplitude, period & midline | F | Support | `U6.S2`, `U4.S3` | `trig.graphs` | choice | `U6.M1` | Lean | 0.50 | C10 |
| `U6.S4` | Vectors & matrices | N | Support | `U5.S3` | `vec.matrix` | choice | contrastCard | Lean | 0.50 | - |

**Archetypes the generator must emit:**

- `U6.S1` Sphere in a cube; cone-shaped pile; Surface area with a formula given in a note; Ratio of volumes under scaling. Traps: `cone_forgot_one_third`, `diameter_used_as_radius`, `scale_factor_not_powered`.
- `U6.S2` Law of sines or cosines set-up (formula supplied in a note); Coordinates of a point on the unit circle; sin and cos relationships: sin² + cos² = 1; cofunction. Traps: `law_choice_wrong`, `deg_rad_mode_mismatch`.
- `U6.S3` Amplitude and period of y = A sin(Bx); Midline and shift from a graph; Match an equation to its graph. Traps: `amplitude_period_swap`.
- `U6.S4` Magnitude and direction of a vector between two points; Force vectors that sum to zero (equilibrium); Matrix dimensions and a 2 × 2 determinant (rare). Traps: `vector_component_slip`.


### U7: Data, Probability & Counting

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U7.S1` | Averages, center, spread & the normal curve | S | Core | `U1.S6` | `stats.center_spread_normal` | choice | `U7.M1` | Full | 1.25 | C8 |
| `U7.S2` | Scatterplots, linear models, residuals & correlation | S | Core | `U2.S2`, `U7.S1` | `stats.bivariate.models` | choice | `U7.M2` | Full | 1.25 | C12 |
| `U7.S3` | Sampling, bias & inference | S | Core | `U7.S1` | `stats.sampling.inference` | choice | contrastCard | Lean | 1.00 | - |
| `U7.S4` | Probability: independent, dependent & conditional (with two-way tables) | S | Core | `U1.S1`, `U1.S4` | `stats.prob.conditional` | choice | `U7.M3` | Full | 2.75 | - |
| `U7.S5` | Counting & expected value | S | Core | `U7.S4` | `stats.counting.expected` | choice | contrastCard | Lean | 0.75 | C9 |

**Archetypes the generator must emit:**

- `U7.S1` Mean as sum over n; the score needed to reach a target mean; Effect of adding, scaling or an outlier on mean, median and SD; Empirical-rule intervals; histogram shapes; dot plot to box plot. Traps: `empirical_rule_wrong_tail`, `mean_median_shift_effect`.
- `U7.S2` Residual is actual minus predicted; Which line or model fits a scatterplot better; Interpret r and compare models. Traps: `residual_sign_reversed`, `correlation_vs_causation`.
- `U7.S3` Which sampling plan is least biased; What a sample result does and does not justify; Is this result convincing evidence against a fair coin?. Traps: `sample_vs_population_bias`, `inference_overreach`.
- `U7.S4` With and without replacement; P(A given B) from a table or a formula; Union and intersection counts; independent repeated trials. Traps: `conditional_wrong_denominator`, `with_vs_without_replacement`.
- `U7.S5` Multiplication principle for yes/no questionnaires with a condition; Expected value from a probability table; Permutation versus combination. Traps: `order_matters_confusion`.


### U8: Synthesis: Integrated Problems & Hard-Question Playbook

| Skill | Title | Cat | Tier | Prereqs | `conceptId` | Drill | Anchor | Lesson | Per form | Calc moves taught |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U8.S1` | Nonroutine reasoning: constraints, structure & multi-step chains | IES | Meta | `U2.S4`, `U3.S2`, `U1.S6` | `act.integrated.chains` | choice | contrastCard | Full | 0.25 | - |
| `U8.S2` | Hard-question playbook: set-ups, estimation & the last ten | META | Meta | `U8.S1`, `U0.S1` | `act.strategy.hard_questions` | strategy | `U8.M1` | Full | 0.00 | - |

**Archetypes the generator must emit:**

- `U8.S1` Digit and base puzzles over a small domain; Chains that combine ratio, percent and area; Counting valid cases under constraints. Traps: `answered_intermediate_value`, `wrong_target_quantity`.
- `U8.S2` Decide solve, skip or guess in ten seconds on a late-ramp item; Estimate and eliminate by magnitude; Pick the fastest method under time pressure. Traps: `time_sink_early_question`, `calc_slower_than_mental`, `answered_intermediate_value`.


## 3. Skill-level prerequisite graph (drives the "ready to learn" frontier)

A skill is **ready** when all its prerequisites are Stage 2 (Proficient) or better and it is not yet mastered. The course map shows ready skills first. This graph is separate from unit gating.

```
U0.S1 <- (none)
U0.S2 <- (none)
U0.S3 <- (none)
U0.S4 <- (none)
U1.S1 <- (none)
U1.S2 <- U1.S1
U1.S3 <- U1.S1
U1.S4 <- U1.S1
U1.S5 <- U1.S1
U1.S6 <- U1.S4
U1.S7 <- U1.S1
U2.S1 <- U1.S1
U2.S2 <- U2.S1
U2.S3 <- U2.S1, U1.S4
U2.S4 <- U2.S1
U2.S5 <- U2.S1
U3.S1 <- U1.S3, U2.S1
U3.S2 <- U3.S1
U3.S3 <- U3.S2, U2.S2
U3.S4 <- U3.S1, U3.S2
U3.S5 <- U3.S1, U1.S3
U3.S6 <- U3.S1
U3.S7 <- U1.S3, U3.S1
U4.S1 <- U2.S1
U4.S2 <- U4.S1
U4.S3 <- U4.S1, U2.S2
U4.S4 <- U4.S1, U1.S3, U1.S5
U4.S5 <- U4.S1, U3.S5
U4.S6 <- U4.S4
U5.S1 <- (none)
U5.S2 <- U1.S4
U5.S3 <- U5.S1, U1.S3
U5.S4 <- U5.S1
U5.S5 <- U5.S1
U5.S6 <- U2.S2, U5.S3
U6.S1 <- U5.S2, U5.S5
U6.S2 <- U5.S3
U6.S3 <- U6.S2, U4.S3
U6.S4 <- U5.S3
U7.S1 <- U1.S6
U7.S2 <- U2.S2, U7.S1
U7.S3 <- U7.S1
U7.S4 <- U1.S1, U1.S4
U7.S5 <- U7.S4
U8.S1 <- U2.S4, U3.S2, U1.S6
U8.S2 <- U8.S1, U0.S1
```

Rules: acyclic, every prerequisite appears earlier in `skillOrder`, no skill has more than 3 prerequisites. A script in `06` checks all three.

## 4. Concept IDs

- **Shared with the SAT cartridge** (7 skills: `U2.S1`, `U2.S2`, `U2.S3`, `U2.S4`, `U3.S1`, `U5.S4`, `U6.S1`): mastery earned in either course counts in both.
- **New to ACT:** the other 39 skills. Namespaces `num.*`, `ratio.*`, `fn.*`, `trig.*`, `vec.*`, `stats.*`, `alg.*`, `geo.*` and `act.*` (ACT-only strategy). These should be reconciled with Prealgebra and Algebra 1 cartridges when those are built.

## 5. Authoritative `WATCHOUT_LABELS` (74 labels)

Every `misconceptionTag` and every `defaultWatchOuts` entry must match one of these keys in `courses/act-math/watchouts.ts`.

1. `blank_left_no_penalty`: "There is no penalty for a wrong answer on the ACT. Fill in a bubble for every question before time runs out."
2. `time_sink_early_question`: "One stubborn question can cost the time of three easy ones. Mark it, move on, and come back if time allows."
3. `backsolve_started_at_extreme`: "With numeric choices in order, start at a middle choice. One test tells you whether to go higher or lower."
4. `picked_zero_or_one`: "Do not plug in 0 or 1 when picking numbers. They make different expressions look equal. Use 2, 3 or 5."
5. `wrong_target_quantity`: "Reread the last sentence before you answer. The question may want 3x + 1, a total, or y instead of x."
6. `unit_mismatch_in_setup`: "Match units before you build the equation: minutes with minutes, feet with feet, diameter with radius."
7. `less_than_order_reversed`: ""A less than B" means B - A. Do not write the numbers in the order you read them."
8. `setup_only_solved_anyway`: "Some questions only ask for the expression or equation that models the situation. Pick the setup and stop; solving wastes time."
9. `deg_rad_mode_mismatch`: "Check the angle mode. The ACT calculator starts in degrees; a radian problem or a radian setting changes every answer."
10. `disabled_function_assumed`: "csc, sec, cot and some statistics commands are switched off on the ACT calculator. Use 1/sin, 1/cos and 1/tan instead."
11. `calc_slower_than_mental`: "If you can see the answer in 20 seconds, do not open the calculator. Typing and reading a graph can take longer than thinking."
12. `answered_intermediate_value`: "A multi-step problem has a middle answer that looks like a choice. Check that you finished the last step."
13. `repeating_cycle_off_by_one`: "For the nth digit of a repeating decimal, divide n by the cycle length and use the remainder. A remainder of 0 means the last digit of the cycle."
14. `fraction_of_remainder_vs_original`: ""Then spent 1/5 of what was left" is 1/5 of the remainder, not 1/5 of the starting amount."
15. `must_be_true_single_example`: "One example that works does not prove a statement must be true. Try 0, 1, a negative, a fraction and an irrational number before you commit."
16. `rational_irrational_rule_misapplied`: "A rational plus an irrational is irrational, but two irrationals can add to a rational (√2 + (-√2) = 0). A nonzero rational times an irrational is irrational; zero times it is not."
17. `neg_exponent_flips_sign`: "A negative exponent flips the base to the other side of the fraction bar. It does not make the value negative."
18. `radical_distribution_error`: "√(a + b) is not √a + √b. Add under the root first, then take the root."
19. `ratio_part_vs_whole`: "A ratio of 1 : 4 means 1 part and 4 parts out of 5 total. Four fifths of the total, not four."
20. `percent_of_vs_percent_more`: ""20% of x" is 0.20x. "20% more than x" is 1.20x."
21. `successive_percent_added`: "Two percent changes in a row multiply: a 10% rise then a 10% drop is 1.10 × 0.90, not zero change."
22. `reverse_percent_multiplied`: "To undo a percent change, divide by the factor. Do not multiply by the opposite percent."
23. `unit_conversion_inverted`: "Set up each conversion so the unit you want to cancel is on the bottom. If the unit does not cancel, flip the ratio."
24. `abs_value_one_branch`: "An absolute-value equation has two cases. Solve both, then check which ones the question allows."
25. `integer_range_extreme_missed`: "To maximize |m - n| over ranges, pair opposite extremes. Test all four corner combinations."
26. `inequality_flip_missed`: "Multiplying or dividing both sides of an inequality by a negative number flips the sign."
27. `distribute_negative_dropped`: "A minus sign in front of parentheses changes every term inside."
28. `slope_perpendicular_sign`: "Perpendicular slopes are negative reciprocals: flip the fraction and change the sign. Parallel slopes are equal."
29. `fixed_vs_rate_swapped`: "The flat fee or starting amount is the constant term. The "per" amount multiplies x."
30. `system_target_combination_missed`: "If the question asks for x + y or 2x - y, try adding or subtracting the equations before you solve for each variable."
31. `no_solution_vs_infinite_swap`: "Same slope with a different intercept: no solution. Same slope and the same line: infinitely many."
32. `sequence_term_slip`: "The nth term of an arithmetic sequence is a1 + (n - 1)d. Count the steps between terms, not the terms."
33. `freshman_square`: "(a + b)² is a² + 2ab + b². The middle term is never missing."
34. `factor_missed_gcf`: "Pull out any common factor first. It often leaves a difference of squares or an easy trinomial."
35. `vieta_sign_error`: "For ax² + bx + c = 0, the roots add to -b/a and multiply to c/a. Watch the negative."
36. `discriminant_sign_or_4a_drop`: "The discriminant is b² - 4ac. Positive means two real roots, zero means one, negative means none."
37. `axis_of_symmetry_not_midpoint`: "The axis of symmetry is halfway between the x-intercepts, and the vertex sits on it."
38. `vertex_form_sign_flip`: "In a(x - h)² + k the vertex is (h, k). The sign inside the parentheses is the opposite of h."
39. `factor_theorem_sign`: "If x + 4 is a factor, then x = -4 is a root. Plug in -4, not 4."
40. `extraneous_root_unchecked`: "Squaring both sides or clearing denominators can create answers that do not work. Check every answer in the original equation."
41. `binomial_coefficient_slip`: "When an identity is true for all x, the coefficients on each power of x must match. Match them one power at a time. In (x + y)ⁿ there are n + 1 terms."
42. `complex_i_slip`: "i² = -1, and powers of i repeat every four: i, -1, -i, 1. Reduce the exponent mod 4 before you multiply."
43. `composition_order_reversed`: "f(g(x)) means work on g first and feed the result into f."
44. `domain_exclusion_forgotten`: "Check for zero denominators and negative numbers under even roots before you accept an input."
45. `inverse_swap_missed`: "To find the inverse, swap x and y, then solve for y. To verify, check that f(g(x)) and g(f(x)) both return x."
46. `rate_of_change_vs_value`: "Average rate of change is (change in y) divided by (change in x) between two points. It is not a y-value."
47. `transformation_direction_flip`: "f(x - 3) moves the graph right 3, not left. Inside changes act opposite to how they look; outside changes act as they look."
48. `growth_factor_vs_rate`: "In y = a(b)^x, b is the growth factor. 1.008 means 0.8% growth. Read the percent from b - 1."
49. `exponent_period_mult_vs_div`: ""Triples every 4 years" means the exponent is t divided by 4, not t times 4."
50. `asymptote_vs_hole`: "A factor that cancels from top and bottom leaves a hole. Only a factor left in the denominator makes a vertical asymptote."
51. `log_rule_misapplied`: "log_b(x) = y means b^y = x, and the input of a log must be positive. log(a + b) is not log a + log b."
52. `figure_assumed_to_scale`: "Figures are not necessarily drawn to scale. Use the labeled numbers, not how the picture looks."
53. `polygon_angle_formula_slip`: "The angles inside an n-sided polygon add to 180(n - 2). A regular polygon's outside angle is 360/n."
54. `scale_factor_not_powered`: "Scale factor k multiplies lengths by k, areas by k² and volumes by k³."
55. `sohcahtoa_wrong_side`: "Label the sides from the angle you are given: opposite, adjacent, hypotenuse. Then pick sine, cosine or tangent."
56. `special_triangle_ratio_swap`: "In a 30-60-90 triangle the sides are x, x√3 and 2x, with the short side opposite 30°. In a 45-45-90 they are x, x and x√2."
57. `diameter_used_as_radius`: "Formulas use the radius. If the problem gives the diameter, halve it first."
58. `inscribed_vs_central_angle`: "An inscribed angle is half of the central angle that cuts off the same arc."
59. `composite_area_double_count`: "For shaded regions, find the whole and subtract the pieces. Do not count an overlap twice."
60. `distance_formula_sign`: "Square the differences. The order of subtraction does not matter once you square."
61. `section_fraction_wrong_end`: "A point 1/4 of the way from R to T is R + (1/4)(T - R). Check which end the fraction starts from."
62. `cone_forgot_one_third`: "Cones and pyramids hold one third of the matching cylinder or prism."
63. `law_choice_wrong`: "Use the law of sines when you know an angle and its opposite side. Use the law of cosines when you know two sides and the angle between them, or all three sides."
64. `amplitude_period_swap`: "For y = A sin(Bx), amplitude is |A| and period is 360°/|B| (or 2π/|B|). Do not swap the two."
65. `vector_component_slip`: "Add vectors component by component. Magnitude is the square root of the sum of squared components; direction comes from the tangent of rise over run."
66. `empirical_rule_wrong_tail`: "About 68% of a normal distribution lies within 1 standard deviation, 95% within 2. A one-sided tail is what is left, divided by 2."
67. `mean_median_shift_effect`: "Adding a constant shifts every center value by that constant; multiplying scales center and spread. One outlier moves the mean far more than the median."
68. `residual_sign_reversed`: "Residual is actual minus predicted. A point above the line has a positive residual."
69. `correlation_vs_causation`: "A strong correlation does not prove one variable causes the other. Only a randomized experiment can support a cause."
70. `sample_vs_population_bias`: "A sample is only fair if every member of the target group had a chance to be picked. Friends, volunteers and one class are biased."
71. `inference_overreach`: "A sample result supports a claim only about the group it was randomly drawn from, and only up to chance variation."
72. `conditional_wrong_denominator`: ""Given that" shrinks the denominator to the group named after "given." Use that row or column total."
73. `with_vs_without_replacement`: "If the first pick is not put back, the total and maybe the favorable count both drop by one for the second pick."
74. `order_matters_confusion`: "If swapping the people or items makes a different outcome, order matters: use a permutation. If not, use a combination."

## 6. Assessment matrix (36 assessments)

| Unit | Gate forms | Test-Out |
| :--- | :--- | :--- |
| `U0` | Form A, Form B | none (short unit) |
| `U1` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U2` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U3` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U4` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U5` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U6` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U7` | Form A, Form B | Challenge (90%, 1 attempt) |
| `U8` | Form A, Form B | Challenge (90%, 1 attempt) |

| Assessment | Count | Notes |
| :--- | :--- | :--- |
| Unit gate quizzes, Forms A and B | 18 | 10 items each, 80% to pass, Form B used for retakes. Cold-blind items from earlier units (spiral) fill 20% of each form |
| Challenge Test-Outs | 8 | 90% unlocks the unit at once, status "Proficient", then 3 follow-up cold checks |
| Diagnostic | 1 | Adaptive branching over the skill graph, 32 items, 37 minutes. Opens units by area. See `06` §5 |
| Cumulative unit tests | 3 | After U3, after U6, after U8. Fully mixed, 5 items per unit covered, timed softly |
| Full mocks | 6 | 45 items (41 scored + 4 unscored), 50 minutes, linear. See `06` §6 |

The 4 unscored mock items are real items drawn the same way and flagged `unscored: true`. They never count toward score or mastery.

## 7. Mock form blueprint (41 scored questions)

| Category | Items | Official range | Seen on A1D / J08 / R4A |
| :--- | :--- | :--- | :--- |
| Number & Quantity | 5 | 4–5 | 4 / 5 / 5 |
| Algebra | 8 | 7–8 | 8 / 8 / 8 |
| Functions | 7 | 7–8 | 8 / 7 / 7 |
| Geometry | 8 | 7–8 | 8 / 7 / 8 |
| Statistics & Probability | 5 | 5–6 | 5 / 6 / 5 |
| Integrating Essential Skills | 8 | about 8 | 8 / 8 / 8 |
| **Total** | **41** | | |

Modeling counts on the three Enhanced forms in the bank were 13, 10 and 15 of 41, so the mock target is 10–15 and the floor is 9 (ACT's stated minimum is 20%, which is 8.2 questions). Skills are drawn within each category in proportion to their observed frequency. Position is assigned so that difficulty rises roughly with position, using each skill's mean position as a prior. An early-position skill can still appear late at a harder level.
