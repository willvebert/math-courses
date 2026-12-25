# Digital SAT Math v2 Curriculum Blueprint, 64 Watch-Outs & 18-Assessment Matrix (`03-sat-math-curriculum-blueprint-v2.md`)

**Cartridge:** `courses/sat-math/` (SAT v2.0.5 · Platform Core v2.0.4)  
**Scope:** 10 Units · 56 Canonical Sub-Skills (`U0.S1`–`U9.S4`) · 64 Synced `WATCHOUT_LABELS` · 8 Prerequisite Refresher Cards · 18 Assessments (including 3 Full 66-Item Adaptive Mocks)

---

## 1. Complete 10-Unit · 56-Skill Blueprint & `conceptId` Taxonomy

* **Surface Contract:** On `surface: "study"` and `surface: "exam"`, all 56 skills inherit `allowedTools: ["graphing-calc", "reference-sheet"]` (with `desmosGuides[]` enabled in Study only and strictly hidden in Exam). On `surface: "drill"` (desktop & mobile), EVERY skill strictly returns `allowedTools: []` (Mode-Driven No-Calculator Rule). On `surface: "sprint"` (desktop/tablet only, v2.0.5), skills return Study-style CB-realistic items with `allowedTools: ["graphing-calc", "reference-sheet"]` and `desmosGuides[]` hidden.
* **Input Contract:** `answerType: "sat_spr"` uses the exact Bluebook 5/6-character input field (`0–9`, `.`, `/`, `-`) with `SATGridVal` grading; structured algebra/step-check practice reps lazy-load offline MathLive; MCQ items sort numeric choices strictly ascending (`sortNumericChoicesAsc()`).
* **Knowledge Graph Namespaces:** Shared math concepts (`alg.*`, `stats.*`, `geo.*`) sync across VDM courses via `learning_concept_mastery`; SAT-exclusive concepts (`sat.*`) stay scoped to test-prep strategy, SPR, and Desmos workflows. Hack stages are tracked as `sat.hack.<stage>` concepts (e.g., `sat.hack.h6`, `sat.hack.h10b`).

### 1A. Skill Metadata Overlay (v2.0.5): Tiers, Early Access, Skill Gates & Hack Dependency Map

**Tiers.** Every skill is `core` except three `stretch` skills: `U3.S7`, `U4.S8`, `U9.S4` (Band 5–7 or Desmos-resistant). Unit-check gates are computed on **core base items only**; stretch items and the `+3` spiral tail are scored and reported but never fail a gate. The plan includes stretch skills only when `targetScore >= 650` or after every core skill is done (`01` §8).

**Early access.** These easy, Module-1-priority skills open before their unit gate. Lessons, practice and FSRS count immediately; the unit check and the unit's own unlock still follow the unit DAG.

| Skill | Opens after | Reason |
| :--- | :--- | :--- |
| `U5.S1` | `U1` | Function evaluation and tables need only linear work |
| `U5.S3` | `U1` | Linear vs. percent-change comparison |
| `U7.S1`, `U7.S2`, `U7.S3`, `U7.S5` | none (open) | Center, spread, residuals and inference do not need percent/ratio fluency (`U7.S4` stays behind `U6`) |

**Skill gate.** `U9.S4` (capstone) opens only when `U2`, `U5` and `U7` are satisfied, in addition to `U9` itself (which implies `U8`). While locked, its two `U9` check items are replaced by spiral items from unlocked skills.

**Hack Dependency Map (20 stages / 15 hacks).** (Platform names: `teachesCards[]`/`requiresCards[]`, `docs/v2/04` §4.K.) A skill's `teachesHacks[]` embed the Hack Card in the lesson; `requiresHacks[]` trigger the card automatically (≤3 min, with 2 check items) if the stage is unseen. A stage is "seen" when its card is completed, its 2 check items are passed cold, or its teaching skill is completed. **Test-Out and DIAG never mark stages seen.** `U9.S4` requires every stage.

| Stage | First taught in | Also required by (card inserted if unseen) |
| :--- | :--- | :--- |
| `H1` | `U0.S4` | `U1.S1`, `U1.S6`, `U3.S4`, `U4.S1` |
| `H2` | `U0.S4` | `U2.S1`, `U2.S2`, `U4.S5` |
| `H3a` Gear -> Table | `U0.S4` | `U5.S1` |
| `H3b` define + `p(c)` | `U3.S6` | `U5.S1`, `U5.S2` |
| `H3c` `f(x1)` table + composition | `U5.S1` | `U5.S2`, `U5.S4` |
| `H4` overlap + hole guard | `U0.S4` | `U1.S5`, `U2.S4`, `U3.S1`, `U3.S2`, `U5.S2`, `U5.S4` |
| `H5` auto-regression | `U1.S2` | `U4.S6`, `U5.S5`, `U7.S3` |
| `H6` tilde solve + residual check | `U1.S1` | `U3.S3`, `U4.S1`, `U6.S1`, `U6.S3`, `U7.S1` |
| `H7` list identity | `U3.S2` | `U3.S3` |
| `H8` bracket regression | `U2.S1` | `U2.S2`, `U2.S5`, `U4.S5`, `U4.S6`, `U5.S5` |
| `H9a` list testing | `U0.S3` | `U3.S2` |
| `H9b` slider point-lock | `U1.S4` | — |
| `H10a` slider sweeps | `U1.S4` | `U2.S3`, `U4.S4`, `U4.S5` |
| `H10b` domain braces | `U1.S1` | `U4.S1`, `U5.S6` |
| `H11` implicit circle | `U9.S1` | — |
| `H12` list stats / `repeat` | `U7.S1` | `U7.S2` |
| `H13` percent sentences | `U6.S3` | `U6.S4` |
| `H14a` cofunction probe | `U8.S4` | — |
| `H14b` DEG/RAD wrench | `U8.S5` | — |
| `H15` triage gate | `U2.S5` | `U3.S5`, `U3.S7`, `U4.S3`, `U4.S7`, `U4.S8`, `U7.S5` |

### Unit 0: Digital SAT Playbook, Core Desmos & 5-Step Word-Problem Intro (`prereqUnits: []` · 5 Skills · Est. 3 Days)

> **v2.0.4 — Teach at First Use:** Unit 0 is a short orientation. Every other Desmos hack is taught in the lesson of the first skill that uses it (marked **first taught here** below; full map in `02` §3), so students learn each technique when they meet the math it serves. The 6 Desmos Traps and the "When to Put Desmos Down" triage are consolidated in the `U9.S4` capstone. The in-drawer `desmosGuides[]` reference always shows every hack. **v2.0.5:** each first-use is delivered as a Hack Card (§1A), so a student who reaches a skill by any path still meets the hack before the math that needs it.

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U0.S1` | Adaptive 2-Module Pacing, Module 1 Priority & Choice Elimination | META | L1 (1–2) | `sat.strategy.adaptive_pacing` | `choice` | — | Scenario-based adaptive-module decisions (Module 1 routing priority, 2-min mark-and-skip threshold, never leave blank, 2×2 choice elimination). |
| `U0.S2` | Bluebook SPR Formatting, Negatives & Fill-the-Box Precision | META | L1 (1–2) | `sat.spr.formatting_rules` | `sat_spr` | `U0.M1`, `errDbg` | Convert mixed numbers (`2 3/4 -> 11/4` or `2.75`), strip `$`/`,`/`%`, fit 5-char pos / 6-char neg box (`-.3266`), fill-the-box rounding/truncation (`2/3 -> .6666` or `0.667`). Traps: `sat_spr_no_mixed_number`, `sat_spr_fill_box`. |
| `U0.S3` | Backsolving, Plugging In & Target-Quantity Traps | META | L1–L2 (2–4) | `sat.strategy.backsolve_plugin` | `choice` | — | Multi-variable expressions solved by testing clean numbers (avoid `0`/`1`), backsolving ascending middle choices (B/C), Desmos list testing of all 4 choices at once (`L = [A, B, C, D]`, `f(L)`; **Hack H9a, first taught here**), and CB target twists (*"What is the value of $3x-2$?"*). Trap: `wrong_target_quantity`. |
| `U0.S4` | Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap | META | L1–L2 (1–4) | `sat.desmos.core_graph_table` | `choice` | `U0.M2` | **Core Hacks H1–H4 (taught here):** Rename `p, t, n -> x`, graph implicit `Ax+By=C` systems, click gray dots & fraction toggle, **Gear -> Convert to Table**, curve overlap, choice point-plotting. Also **H3a** (Gear -> Table). **H4 guard rail:** matching curves can still hide an excluded-denominator hole (`rational_hole_hidden_desmos`; full treatment in `U3.S7`). Drill: 4-choice entry/graph-reading items (zero calc). Trap: `desmos_non_x_slider_trap`. |
| `U0.S5` | 5-Step Word-Problem Deconstruction (Strip->Tag->Anchor->Translate->Check) | META | L1–L3 (2–6) | `sat.word.five_step_protocol` | `choice` | `U0.M3`, `word`, `faded`, `errDbg` | **Explicit 5-Step Protocol:** Read target first, tag roles/units (`b`, `m`, `1±r`, constraint, unit trap), concrete anchor test (`Test 1 or 2`), clause-by-clause translation, target/unit sanity gate. Traps: `word_at_least_vs_at_most`, `word_unit_scale_missed`, `word_rate_vs_fixed_swap`. |

### Unit 1: Linear Equations, Functions, Inequalities & Absolute Value (`prereqUnits: []` · 6 Skills · Est. 7 Days · ~20% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U1.S1` | Linear Equations, Clearing Fractions & Solving for $ax+b$ | ALG | L1–L2 (1–4) | `alg.linear.solve_one_var` | `sat_spr` | `U1.M3`, `word`, `faded`, `errDbg` | CB stems (*"If $4(2p-3)+5 = 17$, what is the value of $2p-3$?"*); >= 40% ask for a target expression (`6x-4`) rather than $x$. Hack H1 + **Hack H6 Tilde Direct-Solve, first taught here** (`LHS(x1) ~ RHS(x1) {x1 > 0}`; single-fact constant solve `16 ~ (p-3)*4 + (2p+4)`). **H10b domain braces first taught here** (`{x1 > 0}`), and the **residual check** (T5): a `~` on an impossible equation still returns numbers, so verify `LHS - RHS`. Traps: `wrong_target_quantity`, `desmos_tilde_x_not_x1`. |
| `U1.S2` | Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps | ALG | L1–L2 (1–5) | `alg.linear.slope_perp_graph` | `sat_spr` | `U1.M1`, `errDbg` | CB phrasing (*"In the $xy$-plane, line $k$ passes through..."*); `-A/B`, negative reciprocal, unequal $x/y$ axis scales, non-consecutive tables. **Hack H5 Auto-Regression, first taught here** (2-point table -> line). Traps: `perp_missing_neg_recip`, `axis_scale_counting_trap`, `non_consecutive_table_step`. |
| `U1.S3` | Writing & Interpreting Linear Models ($y=mx+b$, $Ax+By=C$, Shifted $y$-Int) | ALG | L1–L3 (1–5) | `alg.linear.model_interpret` | `choice` | `word`, `faded` | Exact CB phrasing (*"Which of the following is the best interpretation of the number $c$ in this context?"*) with parallel 2×2 distractor grid; unit-scaled outputs ("in thousands") and shifted starting years ("years after 2018"). **Function-notation primer** (`f(x)` as an output, `f(a) = b` as the point $(a, b)$, evaluation; `REF.FUNC_NOTATION`) so `U0.S4`, `U3.S6` and `U5` can assume it. Traps: `slope_vs_intercept_swap`, `word_unit_scale_missed`. |
| `U1.S4` | Linear Equations with Constants: No Solution vs. Infinite Solutions | ALG | L2–L3 (4–6) | `alg.linear.constant_sol_count` | `sat_spr` | `errDbg` | Exact CB stem (*"In the given equation, $k$ is a constant. The equation has no solution. What is the value of $k$?"*). **Hacks H10a slider sweep + H9b slider point-lock, first taught here** (H9b for parametric `(r, 3 - 3r)` choices and free-constant test values like $a > b > 87$), or coefficient match. Trap: `inf_vs_no_sol_confusion`. |
| `U1.S5` | Linear Inequalities & 2D Shaded Regions | ALG | L1–L2 (2–5) | `alg.linear.ineq_2d_region` | `choice` | `U1.M2`, `word` | CB inequality stems (*"Which point $(x, y)$ is a solution to the given inequality?"*); negative flip rule & dashed vs. solid boundary. Hack H4. Traps: `neg_divide_no_flip`, `dashed_boundary_included`. |
| `U1.S6` | Absolute Value Equations & Desmos V-Graph Intersections | ALG | L2–L3 (3–6) | `alg.linear.abs_val_eq` | `sat_spr` | `errDbg` | CB stems (*"What is the sum of the solutions to the given equation?"* for $a\lvert bx+c \rvert + d = e$, plus impossible negative-RHS checks). Hack H1. Trap: `abs_single_branch_only`. |

### Unit 2: Systems of Linear Equations & Parameter Traps (`prereqUnits: ["U1"]` · 5 Skills · Est. 5 Days · ~15% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U2.S1` | Solving Systems: Elimination, Substitution & Desmos Intersections | ALG | L1–L2 (1–4) | `alg.systems.linear_solve` | `sat_spr` | `errDbg` | CB systems asking for $x$, $y$, or a fast linear combination ($2x+3y$, $x-y$ directly by adding/subtracting equations). Hack H2 (implicit graph) & **Hack H8 Bracket Regression, first taught here** (`[L1,L2]~[R1,R2]`). Traps: `wrong_coordinate_reported`, `desmos_bracket_mismatch`. |
| `U2.S2` | Systems Word Problems (Count + Value / Mixture Modeling) | ALG | L1–L3 (2–5) | `alg.systems.word_models` | `choice` | `word`, `faded` | 2-constraint stories (ticket count + revenue, mixture volume + concentration, total weight + unit price) built with 5-Step Protocol then solved via Hack H2/H8. Trap: `word_rate_vs_fixed_swap`. |
| `U2.S3` | Linear Systems with Constants $k$: No Solution vs. Infinite Solutions | ALG | L2–L4 (4–7) | `alg.systems.constant_sol_count` | `sat_spr` | `U2.M1`, `errDbg` | Hard Module 2 staple (*"In the given system of equations, $a$ and $b$ are constants. The system has infinitely many solutions [or no solution]..."*), including swapped $x$/$y$ term order and fractional coefficients. Hack H10 slider sweep vs. aligned ratio rule $a_1/a_2 = b_1/b_2$. Traps: `system_ratio_order_flip`, `inf_vs_no_sol_confusion`. |
| `U2.S4` | Systems of Linear Inequalities, Feasible Regions & Quadrant Traps | ALG | L2–L3 (3–6) | `alg.systems.ineq_feasible` | `choice` | `U2.M2`, `word`, `faded` | Overlap feasibility, point membership on dashed vs. solid intersections, quadrant exclusion (*"contains no points in Quadrant IV"*), and context budget/capacity inequalities. Hack H4. Traps: `dashed_boundary_included`, `word_at_least_vs_at_most`. |
| `U2.S5` | Systems Strategy: Elimination vs. Desmos Graph vs. Bracket Regression | ALG | L2–L4 (4–7) | `sat.strategy.systems_triage` | `strategy` | — | **Hack H15 triage gate, first taught here.** Fast-path selector: 3-sec elimination sum ($x+y$), aligned ratio rule for constant $k$, Desmos implicit graph (clean coordinates), or Bracket Regression `[L1, L2] ~ [R1, R2]` (ugly decimals/non-$x,y$ letters). |

### Unit 3: Equivalent Expressions, Exponents, Radicals, Polynomials & Rationals (`prereqUnits: []` · 7 Skills · Est. 7 Days · ~12% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U3.S1` | Polynomial Operations, Factoring & Difference of Squares | ADV | L1–L2 (1–4) | `alg.poly.ops_factoring` | `choice` | `errDbg` | CB stem (*"Which expression is equivalent to..."*); negative distribution, $(ax+b)^2$, $a^2-b^2$, $ax^2+bx+c$, 4-term grouping. Hack H4 overlap check. Traps: `freshman_dream_square`, `neg_distrib_drop`. |
| `U3.S2` | Equivalent Expressions: Graph Overlap & List Identity (`x1=[1...10]`) | ADV | L2–L4 (4–7) | `alg.poly.equivalent_identities` | `choice` | `U3.M1` | (a) Rational/polynomial equivalence via Hack H4 + H9 (`L=[...]`); (b) *"The equation $(ax+b)(cx+d) = ...$ is true for all values of $x$"* via **Hack H7, first taught here** (`x1=[1...10]` + zero-residual check). Trap: `desmos_regression_nonzero_residual`. |
| `U3.S3` | Laws of Exponents, Rational Exponents & Same-Base Equations | ADV | L1–L3 (2–6) | `alg.exp.laws_rational_exp` | `sat_spr` | `errDbg` | Product/quotient/power/negative rules, $\sqrt[n]{x^m} = x^{m/n}$, same-base equations ($9^{2x} = 27^{x+4}$). Hack H6/H7. Traps: `exponent_add_vs_mult`, `neg_base_no_parens`. |
| `U3.S4` | Radical & Rational Equations (Extraneous Solution Traps) | ADV | L2–L3 (4–6) | `alg.rad_rat.equations_extraneous` | `sat_spr` | `U3.M2`, `faded`, `errDbg` | CB stem ($\sqrt{ax+b} = x+c$, >= 45% generate 1 valid + 1 extraneous root, plus rational $1/(x-a)$). Hack H1 automatically rejects extraneous roots. Trap: `extraneous_root_unchecked`. |
| `U3.S5` | Literal Equations ("Isolate a Variable in Terms of Others") | ADV | L1–L3 (2–6) | `alg.literal.isolate_variable` | `choice` | — | Exact CB stem (*"The given equation relates the positive numbers $a$, $b$, and $c$. Which equation correctly expresses $a$ in terms of $b$ and $c$?"*), incl. double-appearance factoring (`15p - 2m = 2mq + 300`). Hack H15 reinforced + Plug-In verify. |
| `U3.S6` | Polynomial Factors, Zeros & Remainder Theorem ($p(c)=0$) | ADV | L2–L4 (4–7) | `alg.poly.zeros_remainder` | `sat_spr` | — | CB stems (*"For the polynomial function $p$, $p(4) = 0$. Which of the following must be a factor of $p(x)$?"* and graph-to-equation matching). **Hack H3b function define, first taught here** (`p(x) = ...`, evaluate `p(c)`; factor/remainder test `p(b/a)`). Trap: `factor_root_sign_flip`. |
| `U3.S7` | *(NEW)* Rational Simplification, Polynomial Division, Holes & Lost Roots | ADV | L3–L4 (5–7) | `alg.rat.division_holes_structure` | `choice` | `U3.M3`, `faded`, `errDbg` | **Stretch tier · 2026 Desmos-Resistant Skill:** Removable discontinuities concealed by Desmos ($\frac{x^2+5x-14}{x-2}$), rewriting $\frac{ax^2+bx+c}{dx+e} = q(x) + \frac{r}{dx+e}$, combining rational fractions with common denominators, and avoiding dividing both sides by $(x-a)$ which drops root $x=a$. Traps: `rational_hole_hidden_desmos`, `divided_by_variable_lost_root`. |

### Unit 4: Quadratics, Parabolas, Discriminants, Structure & Nonlinear Systems (`prereqUnits: ["U3"]` · 8 Skills · Est. 8 Days · ~13% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U4.S1` | Solving Quadratics: Factoring, Formula & Desmos Zeros/Tilde | ADV | L1–L2 (1–4) | `alg.quad.solve_roots` | `sat_spr` | — | CB stems (*"What is the positive solution to the given equation?"* with non-zero RHS >= 50%). Hacks H1 & H6 (`{x1 > 0}`). |
| `U4.S2` | Quadratic Forms (Standard, Vertex, Factored) & Completing the Square | ADV | L2–L3 (3–6) | `alg.quad.forms_vertex` | `choice` | `errDbg` | Exact CB stem (*"Which of the following equivalent forms of the equation displays the minimum value of $f$ as a constant or coefficient?"*); completing the square into $a(x-h)^2+k$. Trap: `vertex_h_sign_flip`. |
| `U4.S3` | Vieta's Formulas ($-b/a$, $c/a$) & Vertex Symmetry | ADV | L2–L4 (4–7) | `alg.quad.vieta_symmetry` | `sat_spr` | `errDbg` | High-yield CB stems (*"What is the sum of the solutions?"*, symmetric points $(-2, k)$ and $(8, k)$). Hack H15 (3-sec Vieta). Traps: `vieta_missing_negative`, `vieta_forgot_divide_a`. |
| `U4.S4` | The Discriminant ($b^2-4ac$) & Constant-$k$ Solution Counts | ADV | L3–L4 (5–7) | `alg.quad.discriminant_params` | `sat_spr` | `U4.M1`, `faded`, `errDbg` | Hard Module 2 CB stem (*"In the given equation, $c$ is a constant. The equation has exactly one real solution [or no real solutions]. What is the [value / greatest integer value] of $c$?"*). Hack H10 vs. $b^2 - 4ac = 0$. Trap: `discriminant_sign_or_4a_drop`. |
| `U4.S5` | Nonlinear Systems (Line–Parabola Intersections & Tangency) | ADV | L2–L4 (4–7) | `alg.systems.nonlinear_tangency` | `sat_spr` | — | CB stems (*"intersects line $p$ at $(1, a)$ and $(5, b)$"* and 1-point tangency constant $k$). Hacks H2, H8, H10. |
| `U4.S6` | Desmos Quadratic Regression & Bracket Conditions from Tables | ADV | L2–L4 (4–7) | `sat.desmos.quad_regression` | `choice` | `U4.M2` | CB table stems (3 values of $x$ and $f(x)$, find $a+b+c$ or $f(t)$). Hacks H5 (Auto-Regression/vertex) & H8 (bracket conditions). |
| `U4.S7` | Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos | ADV | L2–L4 (4–7) | `sat.strategy.quad_triage` | `strategy` | — | Fast-path selector: Vieta `-b/a` (3 sec), discriminant $b^2-4ac=0$, Desmos graph/vertex click, or Auto/Bracket Regression. |
| `U4.S8` | *(NEW)* Integer-Constraint Quadratics, Factor Counting & Structure Sub | ADV | L3–L4 (6–7) | `alg.quad.integer_structure_sub` | `sat_spr` | `faded`, `errDbg` | **Stretch tier · 2026 Desmos-Resistant Skill:** Integer factor-pair counting (*"For how many integer values of $b$ can $x^2 + bx + 24$ be factored over the integers?"*), parity/divisibility constraints on $ax^2+bx+c=(px+r)(qx+s)$, and structural $u$-substitution ($(2x-5)^2 - 7(2x-5) + 12 = 0$). Trap: `structure_sub_expanded_slow`. |

### Unit 5: Functions, Transformations & Exponential Models (`prereqUnits: ["U4"]` · 6 Skills · Est. 5 Days · ~10% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U5.S1` | Function Notation, Evaluation, Composition & Table Lookups | ADV | L1–L2 (1–4) | `alg.func.eval_composition` | `sat_spr` | — | CB stems (*"if $f(3x) = x - 6$ for all values of $x$, what is the value of $f(6)$?"*). Hacks H3 & H6, plus **H3c `f(x1)` table backsolving and composition `f(g(2))`, first taught here** (Gear -> Table with an `f(x1)` column). |
| `U5.S2` | Function Translations & Reflections ($f(x-h)+k$, $-f(x)$) | ADV | L2–L3 (3–6) | `alg.func.transformations` | `choice` | `U5.M1`, `errDbg` | CB phrasing (*"translated $h$ units to the right and $k$ units down"*). Hacks H3/H4. Trap: `horiz_shift_direction_flip`. |
| `U5.S3` | Exponential Growth/Decay ($a(1\pm r)^t$) vs. Linear Change | ADV | L1–L2 (1–4) | `alg.exp.growth_decay_linear` | `choice` | `word`, `faded` | CB verbal & interpretation stems (*"decreases by $12\%$ each year"* vs. *"decreases by $12$ each year"*), plus non-consecutive table step comparisons. Traps: `growth_factor_vs_rate`, `non_consecutive_table_step`. |
| `U5.S4` | Rewriting Exponential Time Periods ($t/n$, $kt$) & Equivalent Rates | ADV | L3–L4 (5–7) | `alg.exp.period_rewrites` | `choice` | `U5.M2`, `faded`, `errDbg` | Hard Module 2 classic ($P(t) = a(1.21)^{t/2}$, find annual rate $r\%$). Hacks H3/H4. Trap: `exp_period_mult_vs_div`. |
| `U5.S5` | Shifted Exponentials ($a\cdot b^x + c$), $y$-Intercepts, Asymptotes & Regression | ADV | L2–L4 (4–7) | `alg.exp.shifted_asymptote_fit` | `choice` | — | CB stems ($f(x) = a\cdot b^x + c$, where $y$-intercept is $a+c$, NOT $a$, and tables missing $x=0$). Hacks H5 & H8. Trap: `exp_shifted_yintercept_trap`. |
| `U5.S6` | Nonlinear Word Problems & Context Domain Constraints | ADV | L2–L3 (3–6) | `alg.quad_exp.context_domain` | `choice` | `word`, `faded` | CB projectile, revenue, & area-border stories; enforce context domain ($t \ge 0$). Hack H10a + **domain braces `{0 <= x <= 20}`** (H10b, first taught in `U1.S1`; reinforced here). |

### Unit 6: Ratios, Rates, Unit Conversions & Percentages (`prereqUnits: []` · 5 Skills · Est. 4 Days · ~7% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U6.S1` | Ratios, Proportions & Part-to-Part vs. Part-to-Whole | PSDA | L1–L2 (1–4) | `alg.ratio.part_whole_prop` | `sat_spr` | `word`, `faded` | CB ratio & map-scaling stems. Hack H6 (`3/5 ~ x1/40`). Trap: `part_to_part_vs_whole`. |
| `U6.S2` | Multi-Step Unit Conversions & Squared/Cubed Units | PSDA | L2–L3 (3–6) | `alg.units.dimensional_power` | `sat_spr` | `word`, `faded`, `errDbg` | Explicit parenthetical conversion factors (`1 mile = 5,280 feet`) + 2D/3D squared/cubed units ($\text{yd}^2 \to \text{ft}^2 \times 3^2$). Trap: `unit_square_cube_forgot_power`. |
| `U6.S3` | Percentages, Percent Change & Reverse Percentages | PSDA | L1–L2 (1–5) | `alg.percent.change_reverse` | `sat_spr` | `word`, `faded`, `errDbg` | CB discount/tax/original-value stems. **Hack H13 percent sentences, first taught here** (`162% of 405`, `80% of x1 ~ 720`). Trap: `reverse_percent_multiply_trap`. |
| `U6.S4` | Successive Percent Changes & Multi-Variable Percent Chains | PSDA | L2–L4 (4–7) | `alg.percent.chains_multi_var` | `sat_spr` | `U6.M1`, `word`, `faded`, `errDbg` | Hard Module 2 chain (*"$a$ is $224\%$ of $b$, and $b$ is $25\%$ less than $c$"*). Hack H13 / Plug-In $c=100$. Traps: `successive_percent_add_trap`, `percent_of_vs_greater_than`. |
| `U6.S5` | Density ($D=m/V$), Harmonic Average Speed & Proportional Scaling | PSDA | L2–L3 (3–6) | `alg.rates.density_avg_speed` | `sat_spr` | `word`, `faded` | CB mass/density, harmonic average speed (total dist / total time), and proportional scaling. |

### Unit 7: Data Distributions, Desmos Stats, Probability & Inference (`prereqUnits: ["U6"]` · 5 Skills · Est. 5 Days · ~8% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U7.S1` | Mean, Median, Frequency Stats (`repeat`), Missing-Value `~` & Combined Sets | PSDA | L1–L4 (1–7) | `stats.center.mean_median_freq` | `sat_spr` | `U7.M1`, `word`, `faded` | Frequency tables, dot plots, weighted averages, missing-value mean (`mean([..., x1]) ~ M`), and **Band 6–7 combined-dataset mean/median bounds**. **Hack H12 list stats, first taught here** (`mean(L)`, `stats(L)`, `D = repeat(V, F)`). Traps: `median_unsorted_or_freq_ignored`, `combined_dataset_median_bound`. |
| `U7.S2` | Standard Deviation Comparison, Box Plots, Histogram Median Bounds & Outliers | PSDA | L2–L4 (3–7) | `stats.spread.sd_box_outliers` | `choice` | `U7.M2` | CB two-dataset comparison, outlier impact, `+k` shift invariance, and **Band 6–7 binned histogram possible-median / max-mean bounds**. Hack H12. Traps: `outlier_moves_median_trap`, `sd_shift_vs_scale`, `histogram_bin_median_trap`. |
| `U7.S3` | Scatterplots, Best-Fit Models & Residuals ($\text{Actual} - \text{Predicted}$) | PSDA | L1–L2 (1–4) | `stats.bivar.scatter_residuals` | `choice` | `word`, `faded` | CB scatterplot stems (*"For how many of the data points is the actual $y$-value greater than predicted?"*). Hack H5. Trap: `residual_order_reversed`. |
| `U7.S4` | Two-Way Tables, Relative Frequency & Conditional Probability | PSDA | L1–L3 (2–6) | `stats.prob.two_way_conditional` | `sat_spr` | `word`, `faded`, `errDbg` | CB conditional probability (*"selected at random from those who chose Option B"*). Reduced fraction `a/b`. Trap: `cond_prob_wrong_denom`. |
| `U7.S5` | Sampling Bias, Margin of Error & Scope of Statistical Claims | PSDA | L2–L3 (3–6) | `stats.inf.sampling_moe_scope` | `choice` | — | Pure conceptual (Hack H15): largest population for generalization, random sampling vs. random assignment, plausible value inside $\hat{p} \pm \text{ME}$. Traps: `overgeneralize_sample_bias`, `margin_of_error_bounds`. |

### Unit 8: Lines, Angles, Triangles & Trigonometry (`prereqUnits: []` · 5 Skills · Est. 5 Days · ~8% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U8.S1` | Intersecting Lines, Parallel Transversals & Polygon/Triangle Angles | GEO | L1–L2 (1–4) | `geo.angles.parallel_triangles` | `sat_spr` | — | `sat-angle-tri` with *"Note: Figure not drawn to scale."*, exterior angle theorem, $180(n-2)$. |
| `U8.S2` | Congruence, Similarity, Altitude-to-Hypotenuse & Area Scale ($k^2$) | GEO | L2–L4 (3–7) | `geo.triangles.similarity_area` | `sat_spr` | `faded` | Corresponding vertices (`JKL ~ MNP`), area ratio $k^2$, congruence sufficiency, and **Band 6–7 right-triangle altitude-to-hypotenuse similarity**. Trap: `scale_area_forgot_square`. |
| `U8.S3` | Pythagorean Triples, Special Right Triangles & Composite Figures | GEO | L1–L4 (2–7) | `geo.triangles.pythag_special` | `choice` | — | 3-4-5, 5-12-13, 8-15-17 multiples, 30-60-90 / 45-45-90, plus **Band 6–7 inscribed squares/equilateral triangles in circles & isosceles trapezoid decompositions**. |
| `U8.S4` | Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions | GEO | L2–L4 (3–7) | `geo.trig.right_cofunction` | `sat_spr` | `U8.M1`, `errDbg` | CB stems ($\sin R = 5/13 \implies \cos S = ?$), scaled similar triangles. **Hack H14a cofunction check, first taught here** (Bluebook defaults to Degrees, so degree trig is safe; the DEG/RAD wrench, H14b, follows in `U8.S5`). Trap: `trig_opp_adj_swap`. |
| `U8.S5` | Radians, Degree–Radian Conversion & Special-Angle Trig (DEG/RAD Trap) | GEO | L2–L3 (4–6) | `geo.trig.radians_unit_circle` | `choice` | — | Radians to degrees ($\frac{7\pi}{6}$ rad), Q1–Q4 exact trig. **Hack H14b DEG/RAD wrench check, first taught here** (Desmos Trap T1). Trap: `desmos_deg_rad_mismatch`. |

### Unit 9: Circles, Area, Volume & Hard Module 2 Synthesis (`prereqUnits: ["U8"]` · 4 Skills · Est. 4 Days · ~7% Exam)

| Skill ID | Title | Domain | Level / Band | `conceptId` | Drill Mode | Scaffolding / Lab | Generation Constraints, CB Mirroring, Desmos Hacks & Traps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U9.S1` | Circle Equations: Standard Form, Completing the Square & Implicit Desmos | GEO | L2–L4 (4–7) | `geo.circles.equation_general` | `sat_spr` | `U9.M1`, `faded`, `errDbg` | General form $x^2 + y^2 + Dx + Ey = F$, radius/center/translated center. **Hack H11 implicit circle, first taught here** (`midpoint`/`distance`). Traps: `circle_radius_not_squared`, `circle_center_sign_flip`. |
| `U9.S2` | Arc Length, Sector Area, Central/Inscribed Angles & Tangents | GEO | L2–L3 (3–6) | `geo.circles.arc_sector_angles` | `choice` | — | $\theta/360 = \text{arc}/2\pi r = \text{sector}/\pi r^2$, radian arc $s=r\theta$, inscribed = half central, radius $\perp$ tangent (`sat-circle-geo`). Trap: `inscribed_vs_central_half`. |
| `U9.S3` | 2D Area, 3D Composite Volume, Pyramid Surface Area & $k^3$ Scaling | GEO | L1–L4 (2–7) | `geo.solids.volume_sa_scaling` | `sat_spr` | `U9.M2`, `word`, `faded` | Reference solids, $k^2/k^3$ scaling, plus **Band 6–7 right square pyramid slant-height surface area and composite solids (cylinder + hemisphere, prism with cavity)** (`sat-solid-3d`). Traps: `diameter_used_as_radius`, `cone_forgot_one_third`, `scale_vol_forgot_cube`, `pyramid_height_vs_slant`. |
| `U9.S4` | Desmos Traps, Triage & Hard Module 2 Synthesis Capstone | META | L3–L4 (6–7) | `sat.strategy.mod2_hard_synthesis` | `strategy` | `U9.M3` | **Stretch tier; skill-gated on `U2`, `U5`, `U7` (§1A); requires every Hack stage.** Capstone strategy skill (absorbs former `U0.S8`): diagnose the 6 Desmos Traps T1–T6 and apply the 2-Second Pre-Typing Check (Hacks H14–H15), then choose the fastest guaranteed path across Band 6–7 multi-concept stems (`[L1,L2]~[R1,R2]`, `x1=[1...10]`, `LHS(x1)~RHS(x1)`, Slider Tangency, Implicit Circle, 5-Step + Plug-In-100, or By-Hand Vieta/Ratio/Structure Sub). Traps: `desmos_time_sink_m1`, `desmos_deg_rad_mismatch`. |

---

## 2. Authoritative `WATCHOUT_LABELS` Dictionary (64 Synced Tags)

> **Updated 2026-12-25:** 42 more tags were added so that every wrong choice names its mistake, which makes 106. The full list is `courses/sat-math/watchouts.ts`. The 64 below keep their names.

Every `misconceptionTag` returned by `engine.ts` and every `units[u].defaultWatchOuts` entry MUST match one of these 64 canonical keys in `courses/sat-math/watchouts.ts`:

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
48. `desmos_deg_rad_mismatch`: "Bluebook Desmos can open in **Degrees** or **Radians** — click the wrench menu to switch to **Radians** for radian trig problems."
49. `circle_radius_not_squared`: "In $(x - h)^2 + (y - k)^2 = r^2$, the right side is $r^2$, so take the square root to get the radius $r$ (and double for diameter)."
50. `circle_center_sign_flip`: "In $(x - h)^2 + (y - k)^2 = r^2$, flip the signs inside the parentheses to read the center $(h, k)$."
51. `inscribed_vs_central_half`: "An inscribed angle measures *half* its intercepted arc, while a central angle equals its intercepted arc."
52. `diameter_used_as_radius`: "Check whether the prompt gives diameter $d$ or radius $r$ — halve the diameter before using $\pi r^2$ or $\frac{4}{3}\pi r^3$."
53. `cone_forgot_one_third`: "Cones ($V = \frac{1}{3}\pi r^2 h$) and pyramids ($V = \frac{1}{3}\ell w h$) carry a $\frac{1}{3}$ factor — check the SAT Reference Sheet."
54. `scale_vol_forgot_cube`: "Scaling all 3 dimensions of a solid by $k$ multiplies volume by $k^3$ (scaling only radius $r$ in a cylinder/cone multiplies volume by $k^2$)."
55. `rational_hole_hidden_desmos`: "Desmos graphs $\frac{x^2-a^2}{x-a}$ as a solid line — always factor and check excluded denominator values ($x \neq a$) by hand."
56. `divided_by_variable_lost_root`: "Never divide both sides of an equation by an expression containing $x$ — move terms to one side and factor so you don't lose a root."
57. `structure_sub_expanded_slow`: "Look for a repeated chunk like $(2x-5)$ or $(x+3)$ before expanding — substitute $u$ to solve in half the time."
58. `non_consecutive_table_step`: "Check $\Delta x$ between rows in a table — when $x$ jumps by 3 instead of 1, divide $\Delta y$ by $\Delta x$ (linear) or take the $\Delta x$-th root (exponential)."
59. `combined_dataset_median_bound`: "When combining two data sets, track total counts and position indices — you cannot simply average the two means or medians."
60. `histogram_bin_median_trap`: "In a binned histogram, locate the bar containing the middle item's rank, remembering the exact median can be anywhere inside that bin's interval."
61. `pyramid_height_vs_slant`: "Pyramid volume uses perpendicular height $h$, while triangular face surface area requires the slant height $\ell = \sqrt{h^2 + (s/2)^2}$."
62. `desmos_time_sink_m1`: "If you don't know what to type and what to read in 2 seconds, stop — on Module 1, direct algebra or Vieta often beats graphing by 45+ seconds."
63. `sat_spr_no_symbols`: "Bluebook SPR boxes accept only digits, `.`, `/`, and a leading `-` — never type `$`, `%`, commas, or spaces."
64. `sat_spr_too_long`: "An SPR answer can be at most 5 characters (6 with a leading `-`) — use a fraction or a rounded/truncated decimal that fits the box."

---

## 3. Prerequisite Refresher Cards (`Engine.getRefresher(id)` — 8 Cards)

1. `REF.SAT_REF_SHEET`: Official Bluebook Reference Sheet formulas vs. the 12 must-memorize formulas.
2. `REF.DESMOS_HACKS`: 1-page 15-Hack Desmos Cheat Sheet + 2-Second Pre-Typing Check.
3. `REF.WORD_TRANSLATOR`: 5-Step Word-Problem Deconstruction Protocol + Master English-to-Math Translation Matrix.
4. `REF.SPR_RULES`: Bluebook 5-char pos / 6-char neg SPR formatting checklist.
5. `REF.FRAC_PCT`: Fraction ops, clearing denominators, decimal multipliers ($1\pm r$), and reverse-percent division.
6. `REF.QUAD_TOOLKIT`: Standard / Vertex / Factored forms, Vieta $-b/a$ & $c/a$, Discriminant $b^2-4ac$ sign chart, and $u$-substitution.
7. `REF.GEO_TRIG`: Parallel-line angle pairs, 3-4-5 / 5-12-13 triples, Special Right Triangles, SOHCAHTOA, pyramid slant height, and Circle standard form.
8. `REF.FUNC_NOTATION`: Reading $f(x)$ as an output, evaluating $f(a)$, $f(a) = b$ as the point $(a, b)$, composition $f(g(x))$, and table/graph lookups.

---

## 4. Assessment Suite Weighting Matrix (18 Assessments · 45 Seeded Forms)

*(Note: Under Platform Core v2, `U2`–`U9` checks automatically append +3 deterministic FSRS prior-unit spiral items via `buildUnitSpiralTail()`. **v2.0.5:** unit gates use the 80% of **core base items only**; spiral-tail and `stretch` items are reported separately and never fail a gate. Form count: 1 `DIAG` + 30 unit forms + 4 `CI*` + 4 `MOD*` + 6 mock/final = 45.)*

| ID | Type | Title | Forms (Open) | Base Items (MCQ / SPR) | Time | Adaptive / Gating & Skill Distribution |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DIAG` | `diagnostic` | Placement Diagnostic (2-stage adaptive) | A (A) | 28 | 42m (18 + 24) | Stage 1: 12 items (4 ALG, 4 ADV, 2 PSDA, 2 GEO; Levels 1–4). Stage 2: 16 items (4 ALG, 4 ADV, 4 PSDA, 4 GEO) routed by Stage 1 (>= 7/12 -> Harder, Bands 4–7; else Easier, Bands 1–4). In the Harder half the four GEO items come from four skills and the four PSDA items are four different types. Seeds plan priority and *provisional* FSRS state. **Opens units by area (2026-12-24), only for students served the Harder half, counting both stages:** ALG 7/8 opens `U2`; ADV 7/8 opens `U4` and `U5`; PSDA 5/6 opens `U7`; GEO 5/6 opens `U9`. Opened units still have to be passed. Generates the Test-Date Study Plan (`01` §8) |
| `U0` | `unit` | Unit 0 Check: Playbook, Desmos & Word Problems | A, B, C (A) | 10 (8 / 2) | 15m | `U0.S1–S5` (2 each; `U0.S2` SPR) |
| `U1` | `unit` | Unit 1 Check: Linear Core | A, B, C (A) | 15 (11 / 4) | 22m | `U1.S1`(3), `S2`(3), `S3`(2), `S4`(3), `S5`(2), `S6`(2) — gates `U2` |
| `U2` | `unit` | Unit 2 Check: Systems & Constants *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22m | `U2.S1`(3), `S2`(3), `S3`(4), `S4`(3), `S5`(2) |
| `U3` | `unit` | Unit 3 Check: Expressions, Poly & Rationals *(+3 Spiral)* | A, B, C (A) | 16 (12 / 4) | 24m | `U3.S1`(2), `S2`(3), `S3`(2), `S4`(3), `S5`(2), `S6`(2), `S7`(2, stretch) — gates `U4` on the 14 core items |
| `CI1` | `checkin` | Cumulative Sprint 1 (`U0`–`U3`) | A, B (A) | 22 (16 / 6) | 35m | Full Module length: `U0`(4), `U1`(6), `U2`(6), `U3`(6) |
| `U4` | `unit` | Unit 4 Check: Quadratics & Structure *(+3 Spiral)* | A, B, C (A) | 16 (12 / 4) | 24m | `U4.S1`(2), `S2`(2), `S3`(2), `S4`(3), `S5`(2), `S6`(2), `S7`(1), `S8`(2, stretch) — gates `U5` on the 14 core items |
| `U5` | `unit` | Unit 5 Check: Functions & Exp *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22m | `U5.S1`(3), `S2`(2), `S3`(2), `S4`(3), `S5`(3), `S6`(2) |
| `U6` | `unit` | Unit 6 Check: Ratios & Percents *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22m | `U6.S1`(3), `S2`(3), `S3`(3), `S4`(4), `S5`(2) — gates `U7` |
| `CI2` | `checkin` | Cumulative Sprint 2 (`U4`–`U6`) | A, B (A) | 22 (16 / 6) | 35m | Full Module length: `U4`(8), `U5`(7), `U6`(7) |
| `U7` | `unit` | Unit 7 Check: Data & Stats *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22m | `U7.S1`(3), `S2`(3), `S3`(3), `S4`(3), `S5`(3) |
| `U8` | `unit` | Unit 8 Check: Angles & Trig *(+3 Spiral)* | A, B, C (A) | 15 (11 / 4) | 22m | `U8.S1`(3), `S2`(3), `S3`(3), `S4`(3), `S5`(3) — gates `U9` |
| `U9` | `unit` | Unit 9 Check: Circles, 3D & M2 *(+3 Spiral)* | A, B, C (A) | 12 (9 / 3) | 20m | `U9.S1`(3), `S2`(3), `S3`(4), `S4`(2, stretch; skill-gated, replaced by spiral items while locked) — 10 core items |
| `MOD1A` | `checkin` | *(NEW)* Module 1 Accuracy & Desmos-Discipline Sprint | A, B (A) | 22 (16 / 6) | 35m | L1–L3; >= 90% accuracy target; flags Band 1–3 items >75s on Pacing Radar |
| `MOD2H` | `checkin` | Hard Module 2 Gauntlet (Band 6–7) | A, B (A) | 22 (16 / 6) | 35m | Pure Band 6–7: 7 ALG, 8 ADV (incl. `U3.S7`, `U4.S8`), 3 PSDA, 4 GEO |
| `MOCK1` | `mock-exam` | Full Adaptive Digital SAT Math Mock 1 | A, B (A) | 44 shown (66 pool) | 70m | `M1`(22) -> EAP `510` cut -> `M2E`(22) or `M2H`(22); `lockOnAdvance: true`; 15/15/7/7 |
| `MOCK2` | `mock-exam` | *(NEW)* Full Adaptive Digital SAT Math Mock 2 | A, B (A) | 44 shown (66 pool) | 70m | `M1`(22) -> EAP `510` cut -> `M2E`(22) or `M2H`(22); `lockOnAdvance: true`; 15/15/7/7 |
| `FINAL` | `final` | Cumulative Adaptive Digital SAT Math Final | A, B (none) | 44 shown (66 pool) | 70m | Staff-gated capstone; `M1` -> `M2E`/`M2H` + 200–800 Portfolio report |
