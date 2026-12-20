### Digital SAT Math Curriculum Blueprint (02-sat-math-curriculum-blueprint.md)
**Cartridge:** `courses/sat-math/`
**Scope:** 10 Units · 56 Canonical Sub-Skills (`U0.S1`–`U9.S4`) · 54 Synced `WATCHOUT_LABELS` · 7 Prerequisite Refreshers · 16 Seeded Assessments (41 Forms + Automatic Unit 2–9 Spiral Tails)
**Purpose:** Single source of truth for CB-mirrored procedural item generation constraints, 15 Desmos tips/tricks/hacks, explicit word-problem deconstruction, Mobile No-Calculator rules, keypad reachability, misconception tags, and assessment item weightings.
**Formatting Guardrail:** Every Markdown pipe inside expressions uses `\lvert \dots \rvert` or escaped `\|` so zero table rows truncate.

---

#### 1. Unit & Sub-Skill Blueprint (56 Canonical Skills)
*All 56 skills inherit `allowedTools: ["graphing-calc"]` and `allowToolsInPractice: true` on desktop (`surface: "desktop"`), and strictly emit `allowedTools: []` on mobile (`surface: "mobile"`). Every `keypad` skill guarantees 100% character reachability from `"math"` preset (`0–9, +, -, /, .`) $\cup$ `keypadRow`. Every generator follows the **College Board SAT Question Bank Style & Structure Mirroring Contract** (`00b` Section 5): neutral CB stems, explicit constant declarations, non-`x,y` variable rotation, and strictly ascending numeric MCQ choices.*

##### Unit 0: Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction (7 Skills · Est. 7 Days)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U0.S1 | Adaptive 2-Module Pacing, Two-Pass Strategy & Choice Elimination | META | L1 | choice | `["()", ",", "x", "="]` | Scenario-based adaptive-module decisions (Module 1 accuracy priority, 2-min mark-and-skip threshold, never leave blank, 2×2 choice-elimination logic). |
| U0.S2 | Student-Produced Response (SPR) Formatting & Precision Rules | META | L1 | keypad | `["()", ",", "x", "="]` | Convert mixed numbers (`2 3/4 -> 11/4` or `2.75`), strip `$/,/\%`, fit 5-char pos / 6-char neg box (`-.3266`), and fill-the-box rounding/truncation (`2/3 -> .6666` or `0.667`). Traps: `sat_spr_no_mixed_number`, `sat_spr_fill_box`. |
| U0.S3 | Backsolving, Plugging In Numbers & Target-Quantity Traps | META | L1–L2 | choice | `["()", ",", "x", "="]` | Multi-variable expressions solved by testing clean numbers (avoid 0/1), backsolving ascending middle choices (B/C), and CB target-quantity twists (*"What is the value of $3x-2$?"*). Trap: `wrong_target_quantity`. |
| U0.S4 | Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap | META | L1–L2 | choice | `["()", ",", "x", "="]` | **Hacks H1–H4:** Desktop: rename `p, t, n -> x` to solve 1-var equations, graph implicit `Ax+By=C` systems, click gray dots & fraction toggle, use **Gear → Convert to Table** for integer threshold scans, check equivalent expressions by curve overlap, and plot choice coordinates `(a,b)`. Mobile: 4-choice Desmos entry/graph-reading items (zero calc). Trap: `desmos_non_x_slider_trap`. |
| U0.S5 | Desmos Regression & List Hacks: Auto-Fit, Tilde Solve (`~`), `x1=[1...10]` & Bracket Systems | META | L2–L4 | choice | `["()", ",", "x", "="]` | **Hacks H5–H9:** Desktop: one-click Auto-Regression & custom `~` models; **Tilde Direct-Solve** (`LHS(x1) ~ RHS(x1)` with `{x1 > 0}` for off-screen roots); **List-Identity Constant Hack** (`x1=[1...10]` + zero-residual check); **Bracket Multi-Equation Regression** (`[L1, L2] ~ [R1, R2]`); **Multi-Choice List Testing** (`L=[A,B,C,D]`) & slider point-lock. Mobile: 4-choice syntax/error debugger (e.g., forgetting `x1` subscript or mismatched bracket length). Traps: `desmos_tilde_x_not_x1`, `desmos_bracket_mismatch`, `desmos_regression_nonzero_residual`. |
| U0.S6 | Desmos Power Toolkit & Triage: Sliders, Circles, Stats (`repeat`), Percents & When to Put Desmos Down | META | L2–L4 | strategy | `["()", ",", "x", "="]` | **Hacks H10–H15 (WWC Rec. 3 strategy skill):** Choose & apply slider sweeps (`k`), implicit circles (`midpoint`/`distance`), `repeat(V,F)` + `mean([..., x1]) ~ M`, percent sentences (`p% of 80 ~ 52`), DEG/RAD wrench checks, vs. **putting Desmos down** (Vieta, ratio rule, literal equations, scope of inference). Mobile: 4-choice fastest-method triage selector. |
| U0.S7 | Breaking Down SAT Word Problems: Target-First Deconstruction, Phrase Translation & Sanity Checks | META | L1–L3 | choice | `["()", ",", "x", "="]` | **Explicit T-U-M-S Word-Problem Protocol (`hasWordScaffold: true`):** Read target sentence first, separate fixed anchors vs. per-unit rates vs. totals, decode CB trap phrases (*"at least/at most"*, *"$p\%$ greater than vs. of"*, *"every $n$ hours"*, *"in thousands"*, *"how many more"*), and run $t=0, 1$ Plug-In-Points sanity checks. Mobile: 4-choice phrase-to-equation translation & trap-spotter drills. Traps: `word_at_least_vs_at_most`, `word_unit_scale_missed`, `word_rate_vs_fixed_swap`. |

##### Unit 1: Linear Equations, Functions, Inequalities & Absolute Value (6 Skills · Est. 6 Days · ~20% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U1.S1 | Linear Equations, Clearing Fractions & Solving for $ax+b$ | ALG | L1–L2 | keypad | `["()", ",", "x", "="]` | CB stems (*"If $4(2p-3)+5 = 17$, what is the value of $2p-3$?"*); ≥40% ask for a target expression (`6x-4`) rather than `x`. Desmos Hack H1/H6: graph `y=LHS, y=RHS` or direct tilde solve `LHS(x1) ~ RHS(x1)`. Mobile: clean integer/reduced fraction. Trap: `wrong_target_quantity`. |
| U1.S2 | Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps | ALG | L1–L2 | keypad | `["()", ",", "x", "="]` | CB phrasing (*"In the $xy$-plane, line $k$ passes through..."*); two-point slope, standard-form `-A/B`, perpendicular negative reciprocal, and coord-plane graphs with unequal `x/y` axis scales. Desmos Hack H5: 2-point table Auto-Regression. Mobile: exact integer or reduced fraction. Traps: `perp_missing_neg_recip`, `axis_scale_counting_trap`. |
| U1.S3 | Writing & Interpreting Linear Models (`y=mx+b` & `Ax+By=C`) | ALG | L1–L2 | choice | `["()", ",", "x", "="]` | Exact CB phrasing (*"Which of the following is the best interpretation of the number $c$ in this context?"*) with parallel 2×2 distractor grid; unit-scaled outputs (*"in thousands"*); T-U-M-S `hasWordScaffold: true`. Traps: `slope_vs_intercept_swap`, `word_unit_scale_missed`. |
| U1.S4 | Linear Equations with Constants: No Solution vs. Infinite Solutions | ALG | L2–L3 | keypad | `["()", ",", "x", "="]` | Exact CB stem (*"In the given equation, $k$ is a constant. The equation has no solution. What is the value of $k$?"*). Desmos Hack H10: slider sweep or coefficient match. Mobile: integer or clean fraction `k`. Trap: `inf_vs_no_sol_confusion`. |
| U1.S5 | Linear Inequalities & 2D Shaded Regions | ALG | L1–L2 | choice | `["()", ",", "x", "="]` | CB inequality stems (*"Which point $(x, y)$ is a solution to the given inequality?"*); negative flip rule & dashed vs. solid boundary (`sat-ineq-region`). Desmos Hack H4: graph inequality & plot all 4 choice points. Traps: `neg_divide_no_flip`, `dashed_boundary_included`. |
| U1.S6 | Absolute Value Equations & Desmos V-Graph Intersections | ALG | L2–L3 | keypad | `["()", ",", "x", "="]` | CB stems (*"What is the sum of the solutions to the given equation?"* for $a\lvert bx+c \rvert + d = e$, plus impossible negative-RHS checks). Desmos Hack H1: graph `y=abs(...)` & `y=e`. Mobile: single clean sum/larger root. Trap: `abs_single_branch_only`. |

##### Unit 2: Systems of Linear Equations & Parameter Traps (5 Skills · Est. 5 Days · ~15% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U2.S1 | Solving Linear Systems: Desmos Intersection, Bracket Regression & Elimination | ALG | L1–L2 | keypad | `["()", ",", "x", "="]` | Exact CB phrasing (*"The solution to the given system of equations is $(x, y)$. What is the value of $x + 2y$?"*); non-`x,y` variables (`p, q`). Desmos Hack H2 (implicit intersection) & **Hack H8** (`[L1, L2] ~ [R1, R2]` for off-screen intersections). Mobile: clean integer/half-integer target. Trap: `wrong_coordinate_reported`. |
| U2.S2 | Linear System Word Problems (Value, Ticket & Mixture Models) | ALG | L1–L2 | keypad | `["()", ",", "x", "="]` | Two-constraint CB story stems (`hasWordScaffold: true`, T-U-M-S translation into count + total cost/weight/rate). Desmos Hack H2/H8: type translated system directly. Mobile: clean integer count/price. Trap: `word_rate_vs_fixed_swap`. |
| U2.S3 | Systems with Constants (`k, a, b`): No Solution & Infinite Solutions | ALG | L2–L4 | keypad | `["()", ",", "x", "="]` | Classic Hard Module 2 CB stem (*"In the given system of equations, $p$ is a constant. If the system has no solution, what is the value of $p$?"*), including fractional coefficients and swapped variable order. Desmos Hack H10 (slider sweep) vs. aligned ratio rule (`a1/a2 = b1/b2`). Mobile: exact integer or reduced fraction. Trap: `system_ratio_order_flip`. |
| U2.S4 | Systems of Linear Inequalities & Feasible-Region Testing | ALG | L2–L3 | choice | `["()", ",", "x", "="]` | CB constraint word problems (*"at least"*, *"at most"*, `hasWordScaffold: true`) + 2D overlap/quadrant-exclusion (`sat-ineq-region`). Desmos Hack H4: graph both & plot candidate points. Trap: `word_at_least_vs_at_most`. |
| U2.S5 | Desmos vs. Algebra Strategy: Linear & Systems Fast-Path Selector | ALG | L2–L3 | strategy | `["()", ",", "x", "="]` | WWC Rec. 3 strategy skill. Pick fastest move across 4 CB archetypes: implicit Desmos intersection, Bracket Regression `[L1,L2]~[R1,R2]`, instant add/subtract combination for `ax+by`, or ratio rule for no/inf solutions. |

##### Unit 3: Equivalent Expressions, Exponents, Radicals & Polynomials (6 Skills · Est. 6 Days · ~12% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U3.S1 | Polynomial Operations, Factoring & Difference of Squares | ADV | L1–L2 | choice | `["()", ",", "x", "^"]` | CB stem (*"Which expression is equivalent to..."*); negative distribution, `(ax+b)^2`, `a^2-b^2`, `ax^2+bx+c`, 4-term grouping. Desmos Hack H4 overlap check. Traps: `freshman_dream_square`, `neg_distrib_drop`. |
| U3.S2 | Equivalent Expressions: Desmos Graph-Overlap, List Identity (`x1=[1...10]`) & Multi-Choice Lists | ADV | L2–L4 | choice | `["()", ",", "x", "="]` | Two CB archetypes: (a) rational/polynomial equivalence via Desmos Hack H4 + Hack H9 (`L=[...]`); (b) *"The equation $(ax+b)(cx+d) = ...$ is true for all values of $x$, where $a, b, c$ are constants"* via **Hack H7** (`x1=[1...10]` + zero-residual verification). Trap: `desmos_regression_nonzero_residual`. |
| U3.S3 | Laws of Exponents, Rational Exponents & Same-Base Equations | ADV | L1–L3 | keypad | `["()", ",", "x", "^"]` | Product/quotient/power/negative rules, $\sqrt[n]{x^m} = x^{m/n}$, same-base equations ($9^{2x} = 27^{x+4}$). Desmos Hack H6 (`9^{2x1} ~ 27^{x1+4}`) or Hack H7 (`x1=[2...8]` for exponent constant `k`). Mobile: clean numeric exponent/value. Traps: `exponent_add_vs_mult`, `neg_base_no_parens`. |
| U3.S4 | Radical & Rational Equations (Extraneous Solution Traps) | ADV | L2–L3 | keypad | `["()", ",", "x", "="]` | CB stem (*"What is the solution to the given equation?"* for $\sqrt{ax+b} = x+c$, ≥45% generate 1 valid + 1 extraneous root, plus rational `1/(x-a)`). Desmos Hack H1 (`y=LHS, y=RHS`) automatically rejects extraneous roots! Mobile: clean integer valid solution. Trap: `extraneous_root_unchecked`. |
| U3.S5 | Literal Equations ("Isolate a Variable in Terms of Others") | ADV | L1–L3 | choice | `["()", ",", "x", "="]` | Exact CB stem (*"The given equation relates the positive numbers $a$, $b$, and $c$. Which equation correctly expresses $a$ in terms of $b$ and $c$?"*), including Level 3–4 double-appearance factoring (`15p - 2m = 2mq + 300`). Hack H15 (by hand) + Plug-In sanity verify. |
| U3.S6 | Polynomial Factors, Zeros & Remainder Theorem (`p(c)=0`) | ADV | L2–L4 | keypad | `["()", ",", "x", "="]` | CB stems (*"For the polynomial function $p$, $p(4) = 0$. Which of the following must be a factor of $p(x)$?"* and graph-to-equation matching). Desmos Hack H3: define `p(x)` & click zeros or evaluate `p(c)`. Mobile: clean integer/fraction zero or constant `k`. Trap: `factor_root_sign_flip`. |

##### Unit 4: Quadratics, Parabolas, Discriminants & Nonlinear Systems (7 Skills · Est. 7 Days · ~13% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U4.S1 | Solving Quadratics: Factoring, Quadratic Formula & Desmos Zeros/Tilde | ADV | L1–L2 | keypad | `["()", ",", "x", "="]` | CB stems (*"What is the positive solution to the given equation?"* with non-zero RHS ≥50%). Desmos Hack H1 (`x`-intercepts) & Hack H6 (`LHS(x1) ~ RHS(x1) {x1 > 0}`). Mobile: clean rational roots. |
| U4.S2 | Quadratic Forms (Standard, Vertex, Factored) & Reading Constants | ADV | L2–L3 | choice | `["()", ",", "x", "^"]` | Exact CB stem (*"Which of the following equivalent forms of the equation displays the minimum value of $f$ as a constant or coefficient?"*); completing the square into `a(x-h)^2+k`. Desmos Hack H1/H4 vertex dot + overlap. Trap: `vertex_h_sign_flip`. |
| U4.S3 | Vieta's Formulas (Sum `-b/a`, Product `c/a`) & Vertex Symmetry | ADV | L2–L4 | keypad | `["()", ",", "x", "="]` | High-yield CB stems (*"What is the sum of the solutions to the given equation?"*, *"The graph passes through $(-2, k)$ and $(8, k)$. What is the $x$-coordinate of the vertex?"*). Hack H15 (3-sec Vieta) vs. Desmos zeros. Mobile: exact integer or reduced fraction. Traps: `vieta_missing_negative`, `vieta_forgot_divide_a`. |
| U4.S4 | The Discriminant (`b^2-4ac`) & Constant `k` Solution Counts | ADV | L3–L4 | keypad | `["()", ",", "x", "="]` | Hard Module 2 CB stem (*"In the given equation, $c$ is a constant. The equation has exactly one real solution [or no real solutions]. What is the [value / greatest integer value] of $c$?"*). Desmos Hack H10 (slider `c` to tangency) vs. `b^2 - 4ac = 0`. Mobile: exact integer or clean fraction. Trap: `discriminant_sign_or_4a_drop`. |
| U4.S5 | Nonlinear Systems (Line–Parabola Intersections & Tangency) | ADV | L2–L4 | keypad | `["()", ",", "x", "="]` | CB stems (*"In the $xy$-plane, the graph of $y = x^2 + bx + c$ intersects line $p$ at $(1, a)$ and $(5, b)$..."* and 1-point tangency constant `k`). Desmos Hack H2 (intersection), Hack H8 (bracket regression), & Hack H10 (slider tangency). Mobile: clean integer/fraction. |
| U4.S6 | Desmos Quadratic Regression (`y1 ~ ax1^2 + bx1 + c`) & Bracket Conditions from Tables | ADV | L2–L4 | choice | `["()", ",", "x", "="]` | CB table stems (*"For the quadratic function $f$, the table shows three values of $x$ and their corresponding values of $f(x)$. What is the value of $a+b+c$?"*). Desmos **Hack H5** (Auto-Regression / vertex regression) & **Hack H8** (bracket regression for vertex + 1 point). Mobile: 4-choice regression syntax, vertex setup, or table symmetry. |
| U4.S7 | Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos | ADV | L2–L4 | strategy | `["()", ",", "x", "="]` | WWC Rec. 3 strategy skill. Choose fastest CB tool: Vieta `-b/a` (3 sec), discriminant `b^2-4ac=0` (exact `k`), Desmos graph/vertex click, or Auto-Regression / Bracket Regression. |

##### Unit 5: Functions, Transformations & Exponential Models (6 Skills · Est. 5 Days · ~10% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U5.S1 | Function Notation, Evaluation, Compositions & Graphs | ADV | L1–L2 | keypad | `["()", ",", "x", "="]` | CB stems (*"The function $f$ is defined by..."*, *"For the function $f$, if $f(3x) = x - 6$ for all values of $x$, what is the value of $f(6)$?"*). Desmos Hack H3 (`f(x)` + `f(g(c))`) & Hack H6 (`3x1 ~ 6`). Mobile: clean integer/fraction. |
| U5.S2 | Function Translations & Reflections (`f(x-h)+k`, `-f(x)`) | ADV | L2–L3 | choice | `["()", ",", "x", "="]` | CB phrasing (*"The graph of $y = f(x)$ is translated $h$ units to the right and $k$ units down..."*). Desmos Hack H3/H4: define `f(x)`, plot `g(x) = f(x-h)+k`, click new intercepts/vertex. Trap: `horiz_shift_direction_flip`. |
| U5.S3 | Exponential Growth & Decay Models (`a(1±r)^t`) vs. Linear Change | ADV | L1–L2 | choice | `["()", ",", "x", "="]` | CB verbal & interpretation stems (*"decreases by $12\%$ each year"* vs. *"decreases by $12$ each year"*, `hasWordScaffold: true`, T-U-M-S). Trap: `growth_factor_vs_rate`. |
| U5.S4 | Rewriting Exponential Time Periods (`t/n`, `kt`) & Equivalent Rates | ADV | L3–L4 | choice | `["()", ",", "x", "^"]` | Hard Module 2 CB classic (*"The function $P(t) = a(1.21)^{t/2}$ models... According to the model, the quantity increases by $r\%$ every year. What is the value of $r$?"*). Desmos Hack H3/H4: Gear-icon table at `t=0,1,2` + curve overlap. Trap: `exp_period_mult_vs_div`. |
| U5.S5 | Exponential Equations, Asymptotes & Desmos Regression (`y1 ~ ab^{x1} + c`) | ADV | L2–L4 | choice | `["()", ",", "x", "="]` | CB stems (*"The function $f$ is defined by $f(x) = a \cdot b^x + c$..."* where y-intercept is `a+c`, NOT `a`!). Desmos Hack H5 (`y1 ~ a*b^{x1} + c`) & Hack H8 (bracket conditions). Mobile: 4-choice asymptote/y-intercept/regression setup. Trap: `exp_shifted_yintercept_trap`. |
| U5.S6 | Nonlinear Word Problems & Context Domain Constraints | ADV | L2–L3 | choice | `["()", ",", "x", "="]` | CB projectile, revenue, & area-border stories (`hasWordScaffold: true`, T-U-M-S); verify valid domain (`t >= 0`). Desmos Hack H10: graph with `{x >= 0}` restriction and click peak/landing dot. |

##### Unit 6: Ratios, Rates, Unit Conversions & Percentages (5 Skills · Est. 4 Days · ~7% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U6.S1 | Ratios, Proportions & Part-to-Part vs. Part-to-Whole | PSDA | L1–L2 | keypad | `["()", ",", "x", "="]` | CB ratio & map-scaling stems (`hasWordScaffold: true`, T-U-M-S). Desmos Hack H6 (`3/5 ~ x1/40`). Mobile: clean integer/decimal. Trap: `part_to_part_vs_whole`. |
| U6.S2 | Multi-Step Unit Conversions & Squared/Cubed Units | PSDA | L2–L3 | keypad | `["()", ",", "x", "="]` | CB stems explicitly stating conversion factor in parentheses (*"(1 mile = 5,280 feet)"*) + **2D/3D squared/cubed units** (`yd^2 -> ft^2 × 3^2`, `hasWordScaffold: true`). Desmos: chain factor fractions on one line. Mobile: clean integer/terminating decimal. Trap: `unit_square_cube_forgot_power`. |
| U6.S3 | Percentages, Percent Change & Reverse Percentages | PSDA | L1–L2 | keypad | `["()", ",", "x", "="]` | CB discount/tax/original-value stems (`hasWordScaffold: true`, T-U-M-S). Desmos **Hack H13**: `80% of x1 ~ 720` or `720/0.8`. Mobile: clean mental-math integer. Trap: `reverse_percent_multiply_trap`. |
| U6.S4 | Successive Percent Changes & Multi-Variable Percent Chains | PSDA | L2–L4 | keypad | `["()", ",", "x", "="]` | Hard Module 2 CB wording (*"The positive number $a$ is $224\%$ of the number $b$, and $b$ is $25\%$ less than $c$. If $a$ is $p\%$ of $c$, what is the value of $p$?"*, `hasWordScaffold: true`). Desmos Hack H13 / Plug-In `c=100`. Mobile: clean integer percent (no `%`). Traps: `successive_percent_add_trap`, `percent_of_vs_greater_than`. |
| U6.S5 | Density (`D=m/V`), Average Speed & Proportional Scaling | PSDA | L2–L3 | keypad | `["()", ",", "x", "="]` | CB density (*"What is the mass, in grams, of an object with volume..."*), harmonic average speed (total dist / total time), and scaling (`hasWordScaffold: true`). Mobile: clean integer/terminating decimal. |

##### Unit 7: Data Distributions, Desmos Stats, Probability & Inference (5 Skills · Est. 5 Days · ~8% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U7.S1 | Mean, Median, Range & Desmos List/Frequency Stats (`repeat` & Missing-Value `~`) | PSDA | L1–L3 | keypad | `["()", ",", "x", "="]` | CB frequency tables, dot plots, weighted averages, and missing-value mean stems (`hasWordScaffold: true`). Desmos **Hack H12**: `D = repeat(V, F)`, `mean(D)`, `median(D)`, and `mean([12, 15, 19, x1]) ~ 16`! Mobile: small 5–7 item integer lists solvable mentally. Trap: `median_unsorted_or_freq_ignored`. |
| U7.S2 | Standard Deviation Comparison, Box Plots, Histograms & Outliers | PSDA | L2–L4 | choice | `["()", ",", "x", "="]` | Exact CB stem (*"Data set A consists of... Data set B is created by... Which statement best compares..."*, `sat-stats-plot`). Desmos Hack H12: live-edit list `L` and watch `stats(L)` / `stdev(L)` update! Traps: `outlier_moves_median_trap`, `sd_shift_vs_scale`. |
| U7.S3 | Two-Variable Scatterplots, Best-Fit Models & Residuals | PSDA | L1–L2 | choice | `["()", ",", "x", "="]` | CB scatterplot stems (*"For how many of the data points is the actual $y$-value greater than the value predicted by the line of best fit?"*, `hasWordScaffold: true`). Desmos Hack H5 table regression. Trap: `residual_order_reversed`. |
| U7.S4 | Two-Way Tables, Relative Frequency & Conditional Probability | PSDA | L1–L3 | keypad | `["()", ",", "x", "="]` | CB two-way table stems (*"If a participant is selected at random from those who chose Option B, what is the probability that..."*, `hasWordScaffold: true`). Mobile: exact reduced fraction (`a/b`). Trap: `cond_prob_wrong_denom`. |
| U7.S5 | Sampling Bias, Margin of Error & Scope of Statistical Claims | PSDA | L2–L3 | choice | `["()", ",", "x", "="]` | Exact CB wording (*"Based on the sample, which of the following is the largest population to which the results can be generalized?"*, *"plausible value"* inside `p̂ ± ME`). Pure conceptual (Hack H15: put Desmos down). Traps: `overgeneralize_sample_bias`, `margin_of_error_bounds`. |

##### Unit 8: Lines, Angles, Triangles & Trigonometry (5 Skills · Est. 5 Days · ~8% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U8.S1 | Intersecting Lines, Parallel Transversals & Triangle Angles | GEO | L1–L2 | keypad | `["()", ",", "x", "="]` | CB stems (*"In the figure shown, line $m$ is parallel to line $n$..."*, `sat-angle-tri` with *"Note: Figure not drawn to scale."*), exterior angle theorem, `180(n-2)`. Mobile: exact integer degree measure. |
| U8.S2 | Triangle Congruence, Similarity & Scale Ratios (`k` vs. `k^2`) | GEO | L2–L4 | keypad | `["()", ",", "x", "="]` | Exact CB stem (*"Triangle $JKL$ is similar to triangle $MNP$, such that $J, K, L$ correspond to $M, N, P$ respectively..."*), **area ratio = `k^2`**, and congruence sufficiency (*"Which additional piece of information is sufficient to prove..."*). Mobile: clean integer/fraction. Trap: `scale_area_forgot_square`. |
| U8.S3 | Pythagorean Theorem, Triples & Special Right Triangles | GEO | L1–L3 | choice | `["()", ",", "x", "√"]` | 3-4-5, 5-12-13, 8-15-17 multiples and 30-60-90 / 45-45-90 from Reference Sheet (equilateral height/area, square diagonal). Choice on mobile avoids messy radical typing. |
| U8.S4 | Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions | GEO | L2–L4 | keypad | `["()", ",", "x", "="]` | CB stems (*"In right triangle $RST$, angle $T$ is a right angle. If $\sin R = \frac{5}{13}$, what is the value of $\cos S$?"* and scaled similar triangles). Desmos Hack H14 cofunction check (`x=17`). Mobile: exact reduced fraction. Trap: `trig_opp_adj_swap`. |
| U8.S5 | Radians, Degree–Radian Conversion & Special-Angle Trig | GEO | L2–L3 | choice | `["()", ",", "π", "√"]` | CB stems (*"The measure of angle $A$ is $\frac{7\pi}{6}$ radians. What is the measure of angle $A$, in degrees?"* + Q1–Q4 exact trig). Explicitly trains Desmos **Hack H14** DEG/RAD wrench toggle! Trap: `desmos_deg_rad_mismatch`. |

##### Unit 9: Circles, Area, Volume & Hard Module 2 Synthesis (4 Skills · Est. 4 Days · ~7% of Exam)
| Skill ID | Title | Domain | Level | Mobile Mode | Keypad Row | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| U9.S1 | Circle Equations: Standard Form, Completing the Square & Desmos Implicit Circles | GEO | L2–L4 | keypad | `["()", ",", "x", "="]` | CB stems (*"In the $xy$-plane, the graph of $x^2 + y^2 + Dx + Ey = F$ is a circle. What is the radius [or center / translated center] of the circle?"*). Desmos **Hack H11**: type equation verbatim + `midpoint(A,B)` & `distance(A,B)/2`! Mobile: single clean integer/fraction (`h, k, r`, or `c`). Traps: `circle_radius_not_squared`, `circle_center_sign_flip`. |
| U9.S2 | Arc Length, Sector Area, Central/Inscribed Angles & Tangents | GEO | L2–L3 | choice | `["()", ",", "π", "="]` | CB circle-fraction stems ($\theta/360 = \text{arc}/2\pi r = \text{sector}/\pi r^2$), radian arc $s=r\theta$, inscribed = half central angle, radius $\perp$ tangent (`sat-circle-geo`). Trap: `inscribed_vs_central_half`. |
| U9.S3 | 2D Area, 3D Surface Area, Volume (Reference Solids) & `k^3` Scaling | GEO | L1–L4 | keypad | `["()", ",", "x", "="]` | CB solid stems (*"Right circular cylinder A has volume... Cylinder B has twice the radius and the same height..."*, `sat-solid-3d`, `hasWordScaffold: true`), prism/cube surface area, and `k^2`/`k^3` scaling. Mobile: clean integer/rational (or coefficient of $\pi$). Traps: `diameter_used_as_radius`, `cone_forgot_one_third`, `scale_vol_forgot_cube`. |
| U9.S4 | Master Desmos Hacks & Hard Module 2 Synthesis Selector | META | L3–L4 | strategy | `["()", ",", "x", "="]` | WWC Rec. 3 capstone strategy skill. Given a Band 6–7 multi-concept CB stem, pick the fastest guaranteed path: **Bracket Regression (`[L1,L2]~[R1,R2]`)**, **List Identity (`x1=[1...10]`)**, **Tilde Solve (`LHS(x1)~RHS(x1)`)**, **Slider Tangency**, **Implicit Circle**, **T-U-M-S + Plug-In-100**, or **By-Hand Vieta/Ratio**. |

---

#### 2. Authoritative `WATCHOUT_LABELS` Dictionary (54 Synced Tags)
Every `misconceptionTag` returned by `engine.js` and every `units[u].defaultWatchOuts` entry MUST match one of these 54 canonical keys in `lessons-data.js`:
1. `sat_spr_no_mixed_number`: "Never type a mixed number like $1\ 1/2$ in a Bluebook SPR box — enter it as an improper fraction ($3/2$) or decimal ($1.5$)."
2. `sat_spr_fill_box`: "For a repeating or non-terminating decimal, fill the entire 5-character (or 6-character negative) box — e.g., `.6666` or `0.667`, never `.67`."
3. `wrong_target_quantity`: "Re-read the final question phrase before submitting — the SAT often asks for $3x+1$, $y$, or $a+b$ instead of $x$."
4. `desmos_non_x_slider_trap`: "When graphing a one-variable equation in Desmos, replace letters like $p$, $t$, or $n$ with $x$ so Desmos solves it instead of asking for a slider."
5. `desmos_tilde_x_not_x1`: "For a Desmos tilde regression (`~`), never use plain `x` or `y` — add a subscript (`x1`, `y1`) or another parameter letter so Desmos solves for it."
6. `desmos_bracket_mismatch`: "In a bracket multi-equation regression (`[L1, L2] ~ [R1, R2]`), both lists must have the exact same number of entries in matching order."
7. `desmos_regression_nonzero_residual`: "After running a Desmos identity regression (`x1=[1...10]`), verify `LHS - RHS = 0` for every entry so you know the fit is exact."
8. `word_at_least_vs_at_most`: "'At least' means $\ge$ (minimum floor) and 'at most / no more than' means $\le$ (maximum ceiling)."
9. `word_unit_scale_missed`: "Check the axis or story unit scale (e.g., 'in thousands', 'minutes vs. hours') before translating or interpreting a slope."
10. `word_rate_vs_fixed_swap`: "Separate the one-time starting value ($b$, no variable attached) from the repeating per-unit rate ($m$, multiplied by the variable)."
11. `perp_missing_neg_recip`: "Perpendicular slopes are *negative* reciprocals ($m_2 = -1/m_1$) — flip the fraction AND change the sign."
12. `axis_scale_counting_trap`: "Never count grid squares for slope — check the tick labels on both axes first, because SAT graphs often scale $x$ and $y$ differently."
13. `slope_vs_intercept_swap`: "In $y = mx + b$, the slope $m$ is the rate *per unit* and the intercept $b$ is the starting amount when $x = 0$."
14. `inf_vs_no_sol_confusion`: "Same $x$-coefficient with *different* constants gives no solution; same $x$-coefficient AND same constant gives infinitely many solutions."
15. `neg_divide_no_flip`: "Multiplying or dividing an inequality by a negative number flips the inequality sign."
16. `dashed_boundary_included`: "A dashed boundary line ($<$ or $>$) excludes points lying directly on the line."
17. `abs_single_branch_only`: "An absolute value equation $\lvert A \rvert = k$ ($k > 0$) splits into *two* branches: $A = k$ and $A = -k$."
18. `wrong_coordinate_reported`: "When clicking a Desmos intersection $(x, y)$, double-check whether the prompt asks for $x$, $y$, or a combination."
19. `system_ratio_order_flip`: "Before comparing ratios $a_1/a_2 = b_1/b_2$, align both equations into the same order ($Ax + By = C$)."
20. `freshman_dream_square`: "Never distribute an exponent across addition: $(a + b)^2 = a^2 + 2ab + b^2$, not $a^2 + b^2$."
21. `neg_distrib_drop`: "Distribute a minus sign in front of parentheses to *every* term inside."
22. `exponent_add_vs_mult`: "Multiplying same bases *adds* exponents ($x^a x^b = x^{a+b}$); raising a power to a power *multiplies* exponents ($(x^a)^b = x^{ab}$)."
23. `neg_base_no_parens`: "Wrap negative inputs in parentheses before raising to a power: $(-3)^2 = 9$, while $-3^2 = -9$."
24. `extraneous_root_unchecked`: "Always check radical and rational solutions back in the original equation (or confirm the intersection on Desmos)."
25. `factor_root_sign_flip`: "A linear factor $(x - r)$ corresponds to a zero at $x = +r$, and $(ax - b)$ gives $x = b/a$."
26. `vertex_h_sign_flip`: "In vertex form $a(x - h)^2 + k$, the vertex is at $(+h, k)$ — the sign inside the parentheses flips."
27. `vieta_missing_negative`: "For $ax^2 + bx + c = 0$, the sum of the solutions is $-b/a$ (don't forget the minus sign and dividing by $a$!)."
28. `vieta_forgot_divide_a`: "Divide by the leading coefficient $a$ before taking sum ($-b/a$), product ($c/a$), or vertex ($-b/(2a)$)."
29. `discriminant_sign_or_4a_drop`: "Set the equation equal to $0$ first, then compute $b^2 - 4ac$ carefully (keep the $4$ AND the leading coefficient $a$)."
30. `horiz_shift_direction_flip`: "$f(x - h)$ shifts the graph *right* by $h$ units, while $f(x + h)$ shifts it *left*."
31. `growth_factor_vs_rate`: "A base of $1.08$ means $8\%$ growth ($1 + 0.08$), and a base of $0.85$ means a $15\%$ *decrease* ($1 - 0.15$)."
32. `exp_period_mult_vs_div`: "An exponent of $t/n$ means the base applies once every $n$ units of time; $nt$ means $n$ times per unit."
33. `exp_shifted_yintercept_trap`: "For $y = a \cdot b^x + c$, the $y$-intercept is $a + c$ (plug in $x = 0$), not $a$."
34. `part_to_part_vs_whole`: "Check whether the ratio compares part-to-part ($a:b$) or part-to-whole ($a : (a+b)$)."
35. `unit_square_cube_forgot_power`: "When converting area units ($\text{ft}^2 \to \text{in}^2$) or volume units ($\text{yd}^3 \to \text{ft}^3$), square or cube the conversion factor."
36. `reverse_percent_multiply_trap`: "To find the original price before a $20\%$ discount, divide by $0.80$ — never multiply the sale price by $1.20$."
37. `successive_percent_add_trap`: "Back-to-back percent changes multiply, never add: $+20\%$ then $-20\%$ gives $1.2 \times 0.8 = 0.96$ ($-4\%$)."
38. `percent_of_vs_greater_than`: "'$p\%$ *of* $x$' is $(p/100)x$, while '$p\%$ *greater than* $x$' is $(1 + p/100)x$."
39. `median_unsorted_or_freq_ignored`: "Sort values (and include every repeated count in a frequency table — or use `repeat(V, F)` in Desmos) before taking the median."
40. `outlier_moves_median_trap`: "Adding an extreme outlier pulls the mean, range, and standard deviation strongly, while the median barely moves."
41. `sd_shift_vs_scale`: "Adding a constant $+k$ to every data point shifts the mean and median by $+k$ but leaves the standard deviation and range unchanged."
42. `residual_order_reversed`: "Residual is always $\text{Actual} - \text{Predicted}$ (positive when the dot sits above the line of best fit)."
43. `cond_prob_wrong_denom`: "In conditional probability ('given Group B'), restrict the denominator to *only* Group B, not the grand total."
44. `overgeneralize_sample_bias`: "Survey results generalize only to the population that was *randomly sampled*, and causation requires *random assignment*."
45. `margin_of_error_bounds`: "A plausible population value lies inside $\text{estimate} \pm \text{margin of error}$; larger samples shrink the margin of error."
46. `scale_area_forgot_square`: "If similar lengths scale by $k$, perimeters scale by $k$, areas scale by $k^2$, and volumes scale by $k^3$."
47. `trig_opp_adj_swap`: "Check which acute angle is referenced before labeling Opposite and Adjacent; $\sin x^\circ = \cos(90^\circ - x^\circ)$."
48. `desmos_deg_rad_mismatch`: "Bluebook Desmos resets to **Degrees** on every reload — click the wrench menu to switch to **Radians** for radian trig problems."
49. `circle_radius_not_squared`: "In $(x - h)^2 + (y - k)^2 = r^2$, the right side is $r^2$, so take the square root to get the radius $r$ (and double for diameter)."
50. `circle_center_sign_flip`: "In $(x - h)^2 + (y - k)^2 = r^2$, flip the signs inside the parentheses to read the center $(h, k)$."
51. `inscribed_vs_central_half`: "An inscribed angle measures *half* its intercepted arc, while a central angle equals its intercepted arc."
52. `diameter_used_as_radius`: "Check whether the prompt gives diameter $d$ or radius $r$ — halve the diameter before using $\pi r^2$ or $\frac{4}{3}\pi r^3$."
53. `cone_forgot_one_third`: "Cones ($V = \frac{1}{3}\pi r^2 h$) and pyramids ($V = \frac{1}{3}\ell w h$) carry a $\frac{1}{3}$ factor — check the SAT Reference Sheet."
54. `scale_vol_forgot_cube`: "Scaling all 3 dimensions of a solid by $k$ multiplies volume by $k^3$ (scaling only radius $r$ in a cylinder/cone multiplies volume by $k^2$)."

---

#### 3. Prerequisite Refresher Cards (`Engine.getRefresher(id)` — 7 Cards)
1. `REF.SAT_REF_SHEET`: Official Bluebook Reference Sheet formulas vs. the 12 must-memorize formulas.
2. `REF.DESMOS_HACKS`: 1-page 15-Hack Desmos Cheat Sheet (variable swap, gear tables, Auto-Regression, `LHS(x1)~RHS(x1)`, `x1=[1...10]`, `[L1,L2]~[R1,R2]`, `L=[A,B,C,D]`, `repeat(V,F)`, `mean([...x1])~M`, `midpoint`/`distance`, `p% of x`, `{x>=0}`, DEG/RAD, keyboard shortcuts).
3. `REF.WORD_TRANSLATE`: T-U-M-S 4-step Word-Problem Protocol + Phrase-to-Math Translation Dictionary (at least/at most, `p%` greater than/of, every `n` hours, unit-scale checks, $t=0,1$ sanity test).
4. `REF.SPR_RULES`: Bluebook 5-char pos / 6-char neg SPR formatting checklist.
5. `REF.FRAC_PCT`: Fraction ops, clearing denominators, decimal multipliers (`1±r`), and reverse-percent division.
6. `REF.QUAD_TOOLKIT`: Standard / Vertex / Factored forms, Vieta `-b/a` & `c/a`, and Discriminant `b^2-4ac` sign chart.
7. `REF.GEO_TRIG`: Parallel-line angle pairs, 3-4-5 / 5-12-13 triples, Special Right Triangles, SOHCAHTOA, and Circle standard form.

---

#### 4. Assessment Suite Weighting Matrix (16 Assessments · 41 Seeded Forms)
*(Note: Under Platform Core v1.2.3, `U2`–`U9` checks automatically append +3 deterministic prior-unit spiral items via `Spiral.buildUnitSpiralTail()`.)*

| ID | Type | Title | Forms (Open) | Base Items (MCQ / SPR) | Time | Sections / Skill Distribution |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| DIAG | diagnostic | Placement Diagnostic | A (A) | 20 (15 / 5) | 30 min | 6 ALG, 6 ADV, 4 PSDA, 4 GEO (Levels 1–4; seeds Leitner) |
| U0 | unit | Unit 0 Check: Playbook, Desmos Hacks & Word Problems | A, B, C (A) | 15 (11 / 4) | 22 min | U0.S1 (2), S2 (2 SPR), S3 (2), S4 (2), S5 (3), S6 (2), S7 (2) |
| U1 | unit | Unit 1 Check: Linear Core | A, B, C (A) | 15 (11 / 4) | 22 min | U1.S1 (3), S2 (3), S3 (2), S4 (3), S5 (2), S6 (2) |
| U2 | unit | Unit 2 Check: Systems & Constants *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U2.S1 (3), S2 (3), S3 (4), S4 (3), S5 (2) |
| U3 | unit | Unit 3 Check: Expressions & Poly *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U3.S1 (2), S2 (3), S3 (3), S4 (3), S5 (2), S6 (2) |
| CI1 | checkin | Cumulative Sprint 1 (U0–U3) | A, B (A) | 22 (16 / 6) | 35 min | Full Module length: U0 (4 — Desmos/Word/SPR), U1 (6), U2 (6), U3 (6) |
| U4 | unit | Unit 4 Check: Quadratics *(+3 Spiral)* | A, B, C (A) | 16 (12 / 4) | 24 min | U4.S1 (2), S2 (2), S3 (3), S4 (3), S5 (2), S6 (2), S7 (2) |
| U5 | unit | Unit 5 Check: Functions & Exp *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U5.S1 (3), S2 (2), S3 (2), S4 (3), S5 (3), S6 (2) |
| U6 | unit | Unit 6 Check: Ratios & Percents *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U6.S1 (3), S2 (3), S3 (3), S4 (4), S5 (2) |
| CI2 | checkin | Cumulative Sprint 2 (U4–U6) | A, B (A) | 22 (16 / 6) | 35 min | Full Module length: U4 (8), U5 (7), U6 (7) |
| U7 | unit | Unit 7 Check: Data & Stats *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U7.S1 (3), S2 (3), S3 (3), S4 (3), S5 (3) |
| U8 | unit | Unit 8 Check: Angles & Trig *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22 min | U8.S1 (3), S2 (3), S3 (3), S4 (3), S5 (3) |
| U9 | unit | Unit 9 Check: Circles, 3D & M2 *(+3 Spiral)* | A, B, C (A) | 12 (9 / 3) | 20 min | U9.S1 (3), S2 (3), S3 (3), S4 (3) |
| MOD2H | checkin | Hard Module 2 Gauntlet (Band 6–7) | A, B (A) | 22 (16 / 6) | 35 min | Level 3–4 items only: 7 ALG, 8 ADV, 3 PSDA, 4 GEO |
| MOCK1 | mock-exam | Full Digital SAT Math Mock 1 | A, B (A) | 44 (33 / 11) | 70 min | **Mod 1** (1–22, 35m, L1–L3) + **Mod 2** (23–44, 35m, L2–L4); `lockOnAdvance: true`; 15 ALG / 15 ADV / 7 PSDA / 7 GEO |
| FINAL | final | Cumulative Digital SAT Math Final | A, B (none) | 44 (33 / 11) | 70 min | **Mod 1** (1–22, 35m, L1–L3) + **Mod 2** (23–44, 35m, L2–L4); `lockOnAdvance: true`; 15 ALG / 15 ADV / 7 PSDA / 7 GEO |
