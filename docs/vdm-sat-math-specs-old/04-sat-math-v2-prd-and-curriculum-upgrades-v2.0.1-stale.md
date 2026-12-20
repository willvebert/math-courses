# Vebert Does Math — Digital SAT Math v2 Architecture PRD, Curriculum Upgrades & Practice Site Synthesis (`04-sat-math-v2-prd-and-curriculum-upgrades.md`)

**Version:** 2.0.1 *(Platform Core v2 Native Cartridge Specification — Parallel Domain-Track Gating Locked)*
**Cartridge Path:** `courses/sat-math/` (`id: "sat-math"`, `subject: "test-prep"`, `syncPrefix: "SATM"`)
**Platform Dependency:** `04-platform-v2-refactor-spec-and-handoff.md` (v2.0.1 — Vite + TypeScript + Preact + Zod `@vdm/contracts` + `@vdm/math-kernel` + Vitest + Cloudflare Pages + D1 `0020_learning_v2_platform.sql`)
**Exam Alignment:** College Board Digital SAT Math (Bluebook Adaptive 2025/2026 Specifications, Post-Aug 2025 CAS Ban, Bluebook Test 11 / May 2026 Trends)
**Scope:** 10 Units · 60 Canonical Sub-Skills · 22 Guided Micro-Labs · 18 Assessments (including 3 Full Adaptive Mocks) · 62 Synced `WATCHOUT_LABELS`
**Target Pacing:** 10–11 Weeks (~56 Study Days · 5 days/week · ~40 min/day · 35-min gentle stopping nudge)

---

## 1. SAT Prep & Engineering Patterns Harvested from `Vebert_Practice_Site_v34.6.13`

Audited from the Google Drive `Vebert_Practice_Site_v34.6.13` archive and integrated directly into v2 Digital SAT Math:

1. **7-Band 3PL / EAP Adaptive Scoring Engine (`SAT_SCORING_AND_BLUEBOOK_IDS.md`):** Ported into `@vdm/math-kernel/sat-scoring.ts` for exact parity across the Learning and Practice sites. Uses provisional 7-band difficulties `[-1.85, -1.24, -0.63, -0.02, 0.59, 1.20, 1.81]`, discrimination `1.15`, guessing baseline `0.25` (4-choice MCQ) and `0.005` (SPR), centered normal prior (`SD = 1.65`), Module 1 -> Module 2 routing at scaled Math `510`, and pooled ability mapped via (`mean = 505`, `SD = 115`) rounded to the nearest 10 with no artificial 580 ceiling.
2. **Blind-Reveal Completed-Session Review (`V34_6_7` & `V34_6_10`):** Completed practice sets and mock reviews show only the item status badge (Correct / Incorrect / Unanswered) while keeping the student's submitted value, answer key, choice highlights, and explanation hidden by default (and automatically re-hiding on Previous/Next). Lets students re-attempt missed mock questions cold and lets tutors screen-share reviews without spoiling answers.
3. **3-Bucket Skill Priority Engine & Balanced Set Composer (`qa_v34_6_2_recommendation_browser.py`, `qa_v34_6_3_history_browser.py`):** Merges weak (priority 130), retention (priority 65), and untested (priority 30) ranking onto v2 FSRS `due_at`/`lapses` to drive Student Home "Next Highest-ROI Session" recommendations and Mentor 15-Min Agendas, separating Guided vs. Homework practice sets while skipping recently seen items.
4. **Cross-Site Official Bluebook Score-Bar Context (`qa_v34_6_6_sat_report_save.py`, `qa_v34_5_staff_workflow.py`):** Because Learning v2 shares the `vebert-practice-auth` D1 database with the Practice Site, Mentor View can display a student's logged official/Bluebook SAT score reports and clickable 1–7 domain bar diagnostics (Algebra, Advanced Math, PSDA, Geometry & Trig) right next to their course mastery to guide tutor unit overrides and target-band focus.
5. **710-Check Bluebook SPR Property Suite (`qa_v32_4_27_sat_grid.mjs`):** Ported directly into `courses/sat-math/tests/sat-grid-val.test.ts` covering 5-char positive / 6-char negative limits (`-.3266`), exact rational equivalence, maximal-precision rounding/truncation, and non-penalizing `needs_format` nudges.
6. **Hardened SAT Browser QA Guardrails (`V34_6_12`, `V34_6_13`, `SAT_Table_Sweep_v32_3_Report.md`):**
   * Exclude `.katex svg` from all generic diagram SVG sizing rules (`height: auto; max-width: 100%`) so radical glyphs never collapse on narrow screens.
   * Wrap all tables in local horizontal-scroll containers (390px–425px safe) and never apply flex layout to global `.row` classes that could collide with `<tr>`.
   * Enforce flat, zero-shadow question/navigation cards (reserving subtle elevation strictly for floating Desmos/Reference drawers and dialogs) and retain the zero-D1 `GET /api/release-check` asset-hash verification endpoint.

---

## 2. Curriculum Upgrades (`v1.2.3`/`v1.2.4` -> `v2.0.0`)

### A. Reconcile 56-vs-58 Drift & Expand to 60 Canonical Skills
* Locks `02b`'s expanded Unit 0 structure (`U0.S1`–`U0.S9`, splitting Desmos into Core, Sliders, Regressions, Hidden Utilities, and the 6-Trap Triage Matrix, plus the unified 5-step Word-Problem Deconstruction Protocol: *Strip & Target -> Tag Roles & Units -> Variable + Concrete Anchor -> Clause-by-Clause Translation -> Solve + Sanity Gate*).
* Adds **2 Band 6–7 Desmos-Resistant Skills** reflecting Bluebook Test 11 and 2026 Hard Module 2 trends:
  1. **`U3.S7` — Rational Simplification, Polynomial Division, Holes & Lost Roots (`ADV`, L3–L4):** Simplifying rational expressions with removable discontinuities concealed by Desmos, polynomial quotient-plus-remainder rewrites $\frac{ax^2+bx+c}{dx+e} = q(x) + \frac{r}{dx+e}$, and avoiding dividing by variable factors that discard roots.
  2. **`U4.S8` — Integer-Constraint Quadratics, Factor Counting & Structure Substitution (`ADV`, L3–L4):** Integer-factor counting (*"For how many integer values of $b$ can $x^2 + bx + 24$ be factored?"*), parity/divisibility constraints, and structural substitution ($(2x-5)^2 - 7(2x-5) + 12 = 0$).

### B. Deepened Archetypes Inside Existing Skills
* **`U0.S8`:** Adds the **2-Second Pre-Typing Check** ("state what you'll type and what you'll read before opening Desmos") paired with v2's **Pacing Bottleneck Radar** flagging correct items exceeding 135s.
* **`U1.S3`, `U5.S3`, `U5.S5`:** Adds shifted $y$-intercept stories (*"years after 2018"* where $x=0$ is absent from the table) and non-consecutive $x$-step tables ($x = 2, 5, 11$).
* **`U7.S1`, `U7.S2`:** Adds Band 6–7 combined-dataset mean/median bounds and possible-median / max-mean bounds from binned histograms and frequency tables.
* **`U8.S2`, `U8.S3`:** Adds right-triangle altitude-to-hypotenuse similarity, inscribed squares/equilateral triangles in circles, and isosceles trapezoid special-right decompositions.
* **`U9.S3`:** Adds right square pyramid slant-height surface area and composite 3D solids (cylinder + hemisphere, prism with cavity) not printed on the Reference Sheet.

### C. Assessment & Cognitive-Science Upgrades
* **New `MOD1A` Assessment:** Module 1 Accuracy & Desmos-Discipline Sprint (22 items, 35 min, L1–L3, >=90% target; flags Band 1–3 items >75s).
* **Second Full Adaptive Mock (`MOCK2`) & True 66-Item 3-Pool Routing:** Upgrades `MOCK1`, `MOCK2`, and `FINAL` to authentic 3-pool adaptive exams (`M1` + `M2E` + `M2H`).
* **Faded Worked Examples (`fadedSteps`):** Deployed across all 16 modeling skills plus 8 multi-step Band 5–7 algebra/geometry skills (`U3.S4`, `U3.S7`, `U4.S4`, `U4.S8`, `U5.S4`, `U8.S2`, `U9.S1`, `U9.S3`).
* **Mode-Driven No-Calculator Drills (`surface: "drill"`):** Enforces strictly no-calculator mental math, Desmos syntax recognition, and 60-second "Desmos or By-Hand?" triage sprints on *both* desktop and mobile, while Study and Exam modes remain fully responsive with Desmos on phones/tablets.
* **8 New `WATCHOUT_LABELS` (54 -> 62 Total):**
  * 55. `rational_hole_hidden_desmos`: "Desmos graphs $\frac{x^2-a^2}{x-a}$ as a solid line — always factor and check excluded denominator values ($x \neq a$) by hand."
  * 56. `divided_by_variable_lost_root`: "Never divide both sides of an equation by an expression containing $x$ — move terms to one side and factor so you don't lose a root."
  * 57. `structure_sub_expanded_slow`: "Look for a repeated chunk like $(2x-5)$ or $(x+3)$ before expanding — substitute $u$ to solve in half the time."
  * 58. `non_consecutive_table_step`: "Check $\Delta x$ between rows in a table — when $x$ jumps by 3 instead of 1, divide $\Delta y$ by $\Delta x$ (linear) or take the $\Delta x$-th root (exponential)."
  * 59. `combined_dataset_median_bound`: "When combining two data sets, track total counts and position indices — you cannot simply average the two medians."
  * 60. `histogram_bin_median_trap`: "In a binned histogram, locate the bar containing the middle item's rank, remembering the exact median can be anywhere inside that bin's interval."
  * 61. `pyramid_height_vs_slant`: "Pyramid volume uses perpendicular height $h$, while triangular face surface area requires the slant height $\ell = \sqrt{h^2 + (s/2)^2}$."
  * 62. `desmos_time_sink_m1`: "If you don't know what to type and what to read in 2 seconds, stop — on Module 1, direct algebra or Vieta often beats graphing by 45+ seconds."

---

## 3. v2 Cartridge File Architecture (`courses/sat-math/`)

```text
courses/sat-math/
├── config.ts               # Zod-validated CourseConfig: 10 units (with prereqUnits[] DAG), 60 skills,
│                           # conceptId map, desmosGuides[], unitGating config, 18 assessments, EAP params
├── engine.ts               # Thin dispatcher + SATGridVal + CB mirroring helpers (imports @vdm/math-kernel)
├── generators/             # Modular deterministic per-unit generators (u0.ts .. u9.ts)
├── visuals.ts              # SAT-specific declarative SVG components (sat-desmos-sim, sat-angle-tri,
│                           # sat-circle-geo, sat-solid-3d, sat-ref-card); reuses core coord/stats/ineq visuals
├── microlabs/              # Lazy-loaded per-unit Micro-Labs (u0.ts .. u9.ts; 22 labs, 0 KB parsed in Drill)
├── lessons/                # Lazy-loaded per-unit 7-part lessons (u0.ts .. u9.ts using String.raw)
├── watchouts.ts            # 62 synced WATCHOUT_LABELS + 7 prerequisite refreshers
└── tests/
    ├── sat-grid-val.test.ts     # Port of 710-check Bluebook SPR grader suite
    ├── sat-adaptive-eap.test.ts # 7-band 3PL/EAP routing & 200-800 bounds verification
    └── sat-cartridge.test.ts    # Zod schema, 100-seed fuzzing (study/drill/print), ascending MCQ invariant
```

* **Shared Core Imports (`@vdm/math-kernel` & `packages/core/`):** Mulberry32/FNV-1a, `maxAttempts = 100`, `Rational`, `Polynomial`, `FactoredPoly`, `Radical`, `Interval`, equivalence probing, `trig_degree_mode_trap` / `trig_radian_mode_trap`, FSRS, Two-Stage Mastery, Recovery Checklist, `resolveUnitAccess()` (with `prereqUnits[]` DAG support), coordinate planes, shaded inequality regions, statistical plots, responsive tables, and paired Interactive+Print `sat_spr` item rendering.
* **Lazy-Loaded Input & Labs:** `answerType: "sat_spr"` renders an exact Bluebook 5/6-char input box (`0–9`, `.`, `/`, `-`); offline MathLive lazy-loads only on structured symbolic items; all 22 Micro-Labs (including new **`U3.M3`** Rational Hole & Remainder Visualizer and **`U9.M3`** Desmos-vs-By-Hand Pacing Stopwatch Lab) lazy-load per unit.

---

## 4. Reconciled 10-Unit · 60-Skill Blueprint & `conceptId` Taxonomy

* **Shared Math Concepts** (`alg.*`, `stats.*`, `geo.*`): Synchronized across courses in `learning_concept_mastery`.
* **SAT-Exclusive Concepts** (`sat.*`): Scoped to SAT test tactics, SPR formatting, Desmos workflows, and Hard Module 2 synthesis.

| Unit | Skill ID | Title | Domain | Level | Band | `conceptId` | Drill Mode | Scaffolding / Lab |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **U0** | `U0.S1` | Adaptive 2-Module Pacing, Module 1 Priority & Choice Elimination | META | L1 | 1–2 | `sat.strategy.adaptive_pacing` | `choice` | — |
| | `U0.S2` | Bluebook SPR Formatting, Negatives & Fill-the-Box Precision | META | L1 | 1–2 | `sat.spr.formatting_rules` | `sat_spr` | `U0.M1` |
| | `U0.S3` | Backsolving, Plugging In & Target-Quantity Traps | META | L1–L2 | 2–4 | `sat.strategy.backsolve_plugin` | `choice` | — |
| | `U0.S4` | Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap | META | L1–L2 | 1–4 | `sat.desmos.core_graph_table` | `choice` | `U0.M2` |
| | `U0.S5` | Desmos Sliders, Unknown Constants & Parametric Line Tracing | META | L2–L3 | 4–6 | `sat.desmos.sliders_constants` | `choice` | — |
| | `U0.S6` | Desmos Regressions (`~`): Auto-Fit, Tilde Solve, `x1=[1...10]` & Brackets | META | L2–L4 | 4–7 | `sat.desmos.regressions_lists` | `choice` | `U0.M3` |
| | `U0.S7` | Desmos Hidden Utilities: `f(x1)` Tables, Braces, Percents, `repeat` & Circles | META | L2–L4 | 4–7 | `sat.desmos.utilities_stats_circles` | `choice` | — |
| | `U0.S8` | The 6 Desmos Traps & "When to Put Desmos Down" Triage Matrix | META | L2–L4 | 3–7 | `sat.desmos.traps_and_triage` | `strategy` | — |
| | `U0.S9` | 5-Step Word-Problem Deconstruction (Strip->Tag->Anchor->Translate->Check) | META | L1–L3 | 2–6 | `sat.word.five_step_protocol` | `choice` | `U0.M4`, word, faded |
| **U1** | `U1.S1` | Linear Equations, Clearing Fractions & Solving for $ax+b$ | ALG | L1–L2 | 1–4 | `alg.linear.solve_one_var` | `sat_spr` | word, faded |
| | `U1.S2` | Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps | ALG | L1–L2 | 1–5 | `alg.linear.slope_perp_graph` | `sat_spr` | `U1.M1` |
| | `U1.S3` | Writing & Interpreting Linear Models ($y=mx+b$, $Ax+By=C$, Shifted $y$-Int) | ALG | L1–L3 | 1–5 | `alg.linear.model_interpret` | `choice` | word, faded |
| | `U1.S4` | Linear Equations with Constants: No Solution vs. Infinite Solutions | ALG | L2–L3 | 4–6 | `alg.linear.constant_sol_count` | `sat_spr` | — |
| | `U1.S5` | Linear Inequalities & 2D Shaded Regions | ALG | L1–L2 | 2–5 | `alg.linear.ineq_2d_region` | `choice` | `U1.M2`, word |
| | `U1.S6` | Absolute Value Equations & Desmos V-Graph Intersections | ALG | L2–L3 | 3–6 | `alg.linear.abs_val_eq` | `sat_spr` | — |
| **U2** | `U2.S1` | Solving Systems: Elimination, Substitution & Desmos Intersections | ALG | L1–L2 | 1–4 | `alg.systems.linear_solve` | `sat_spr` | — |
| | `U2.S2` | Systems Word Problems (Count + Value / Mixture Modeling) | ALG | L1–L3 | 2–5 | `alg.systems.word_models` | `choice` | word, faded |
| | `U2.S3` | Linear Systems with Constants $k$: No Solution vs. Infinite Solutions | ALG | L2–L4 | 4–7 | `alg.systems.constant_sol_count` | `sat_spr` | `U2.M1` |
| | `U2.S4` | Systems of Linear Inequalities, Feasible Regions & Quadrant Traps | ALG | L2–L3 | 3–6 | `alg.systems.ineq_feasible` | `choice` | `U2.M2`, word, faded |
| | `U2.S5` | Systems Strategy: Elimination vs. Desmos Graph vs. Bracket Regression | ALG | L2–L4 | 4–7 | `sat.strategy.systems_triage` | `strategy` | — |
| **U3** | `U3.S1` | Polynomial Operations, Factoring & Difference of Squares | ADV | L1–L2 | 1–4 | `alg.poly.ops_factoring` | `choice` | — |
| | `U3.S2` | Equivalent Expressions: Graph Overlap & List Identity (`x1=[1...10]`) | ADV | L2–L4 | 4–7 | `alg.poly.equivalent_identities` | `choice` | `U3.M1` |
| | `U3.S3` | Laws of Exponents, Rational Exponents & Same-Base Equations | ADV | L1–L3 | 2–6 | `alg.exp.laws_rational_exp` | `sat_spr` | — |
| | `U3.S4` | Radical & Rational Equations (Extraneous Solution Traps) | ADV | L2–L3 | 4–6 | `alg.rad_rat.equations_extraneous` | `sat_spr` | `U3.M2`, faded |
| | `U3.S5` | Literal Equations ("Isolate a Variable in Terms of Others") | ADV | L1–L3 | 2–6 | `alg.literal.isolate_variable` | `choice` | — |
| | `U3.S6` | Polynomial Factors, Zeros & Remainder Theorem ($p(c)=0$) | ADV | L2–L4 | 4–7 | `alg.poly.zeros_remainder` | `sat_spr` | — |
| | `U3.S7` | *(NEW)* Rational Simplification, Polynomial Division, Holes & Lost Roots | ADV | L3–L4 | 5–7 | `alg.rat.division_holes_structure` | `choice` | `U3.M3`, faded |
| **U4** | `U4.S1` | Solving Quadratics: Factoring, Formula & Desmos Zeros/Tilde | ADV | L1–L2 | 1–4 | `alg.quad.solve_roots` | `sat_spr` | — |
| | `U4.S2` | Quadratic Forms (Standard, Vertex, Factored) & Completing the Square | ADV | L2–L3 | 3–6 | `alg.quad.forms_vertex` | `choice` | — |
| | `U4.S3` | Vieta's Formulas ($-b/a$, $c/a$) & Vertex Symmetry | ADV | L2–L4 | 4–7 | `alg.quad.vieta_symmetry` | `sat_spr` | — |
| | `U4.S4` | The Discriminant ($b^2-4ac$) & Constant-$k$ Solution Counts | ADV | L3–L4 | 5–7 | `alg.quad.discriminant_params` | `sat_spr` | `U4.M1`, faded |
| | `U4.S5` | Nonlinear Systems (Line–Parabola Intersections & Tangency) | ADV | L2–L4 | 4–7 | `alg.systems.nonlinear_tangency` | `sat_spr` | — |
| | `U4.S6` | Desmos Quadratic Regression & Bracket Conditions from Tables | ADV | L2–L4 | 4–7 | `sat.desmos.quad_regression` | `choice` | `U4.M2` |
| | `U4.S7` | Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos | ADV | L2–L4 | 4–7 | `sat.strategy.quad_triage` | `strategy` | — |
| | `U4.S8` | *(NEW)* Integer-Constraint Quadratics, Factor Counting & Structure Sub | ADV | L3–L4 | 6–7 | `alg.quad.integer_structure_sub` | `sat_spr` | faded |
| **U5** | `U5.S1` | Function Notation, Evaluation, Composition & Table Lookups | ADV | L1–L2 | 1–4 | `alg.func.eval_composition` | `sat_spr` | — |
| | `U5.S2` | Function Translations & Reflections ($f(x-h)+k$, $-f(x)$) | ADV | L2–L3 | 3–6 | `alg.func.transformations` | `choice` | `U5.M1` |
| | `U5.S3` | Exponential Growth/Decay ($a(1\pm r)^t$) vs. Linear Change | ADV | L1–L2 | 1–4 | `alg.exp.growth_decay_linear` | `choice` | word, faded |
| | `U5.S4` | Rewriting Exponential Time Periods ($t/n$, $kt$) & Equivalent Rates | ADV | L3–L4 | 5–7 | `alg.exp.period_rewrites` | `choice` | `U5.M2`, faded |
| | `U5.S5` | Shifted Exponentials ($a\cdot b^x + c$), $y$-Intercepts, Asymptotes & Regression | ADV | L2–L4 | 4–7 | `alg.exp.shifted_asymptote_fit` | `choice` | — |
| | `U5.S6` | Nonlinear Word Problems & Context Domain Constraints | ADV | L2–L3 | 3–6 | `alg.quad_exp.context_domain` | `choice` | word, faded |
| **U6** | `U6.S1` | Ratios, Proportions & Part-to-Part vs. Part-to-Whole | PSDA | L1–L2 | 1–4 | `alg.ratio.part_whole_prop` | `sat_spr` | word, faded |
| | `U6.S2` | Multi-Step Unit Conversions & Squared/Cubed Units | PSDA | L2–L3 | 3–6 | `alg.units.dimensional_power` | `sat_spr` | word, faded |
| | `U6.S3` | Percentages, Percent Change & Reverse Percentages | PSDA | L1–L2 | 1–5 | `alg.percent.change_reverse` | `sat_spr` | word, faded |
| | `U6.S4` | Successive Percent Changes & Multi-Variable Percent Chains | PSDA | L2–L4 | 4–7 | `alg.percent.chains_multi_var` | `sat_spr` | `U6.M1`, word, faded |
| | `U6.S5` | Density ($D=m/V$), Harmonic Average Speed & Proportional Scaling | PSDA | L2–L3 | 3–6 | `alg.rates.density_avg_speed` | `sat_spr` | word, faded |
| **U7** | `U7.S1` | Mean, Median, Frequency Stats (`repeat`), Missing-Value `~` & Combined Sets | PSDA | L1–L4 | 1–7 | `stats.center.mean_median_freq` | `sat_spr` | `U7.M1`, word, faded |
| | `U7.S2` | Standard Deviation Comparison, Box Plots, Histogram Median Bounds & Outliers | PSDA | L2–L4 | 3–7 | `stats.spread.sd_box_outliers` | `choice` | `U7.M2` |
| | `U7.S3` | Scatterplots, Best-Fit Models & Residuals ($\text{Actual} - \text{Predicted}$) | PSDA | L1–L2 | 1–4 | `stats.bivar.scatter_residuals` | `choice` | word, faded |
| | `U7.S4` | Two-Way Tables, Relative Frequency & Conditional Probability | PSDA | L1–L3 | 2–6 | `stats.prob.two_way_conditional` | `sat_spr` | word, faded |
| | `U7.S5` | Sampling Bias, Margin of Error & Scope of Statistical Claims | PSDA | L2–L3 | 3–6 | `stats.inf.sampling_moe_scope` | `choice` | — |
| **U8** | `U8.S1` | Intersecting Lines, Parallel Transversals & Polygon/Triangle Angles | GEO | L1–L2 | 1–4 | `geo.angles.parallel_triangles` | `sat_spr` | — |
| | `U8.S2` | Congruence, Similarity, Altitude-to-Hypotenuse & Area Scale ($k^2$) | GEO | L2–L4 | 3–7 | `geo.triangles.similarity_area` | `sat_spr` | faded |
| | `U8.S3` | Pythagorean Triples, Special Right Triangles & Composite Figures | GEO | L1–L4 | 2–7 | `geo.triangles.pythag_special` | `choice` | — |
| | `U8.S4` | Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions | GEO | L2–L4 | 3–7 | `geo.trig.right_cofunction` | `sat_spr` | `U8.M1` |
| | `U8.S5` | Radians, Degree–Radian Conversion & Special-Angle Trig (DEG/RAD Trap) | GEO | L2–L3 | 4–6 | `geo.trig.radians_unit_circle` | `choice` | — |
| **U9** | `U9.S1` | Circle Equations: Standard Form, Completing the Square & Implicit Desmos | GEO | L2–L4 | 4–7 | `geo.circles.equation_general` | `sat_spr` | `U9.M1`, faded |
| | `U9.S2` | Arc Length, Sector Area, Central/Inscribed Angles & Tangents | GEO | L2–L3 | 3–6 | `geo.circles.arc_sector_angles` | `choice` | — |
| | `U9.S3` | 2D Area, 3D Composite Volume, Pyramid Surface Area & $k^3$ Scaling | GEO | L1–L4 | 2–7 | `geo.solids.volume_sa_scaling` | `sat_spr` | `U9.M2`, word, faded |
| | `U9.S4` | Master Desmos vs. By-Hand Hard Module 2 Synthesis Selector | META | L3–L4 | 6–7 | `sat.strategy.mod2_hard_synthesis` | `strategy` | `U9.M3` |

---

## 5. Adaptive Module 1 -> Module 2 Routing & 7-Band EAP Scoring Contract

Implemented in `@vdm/math-kernel/sat-scoring.ts` and consumed by `packages/core/exam/`:

### A. 3-Pool Adaptive Exam Assembly (`MOCK1`, `MOCK2`, `FINAL`)
Every full mock generates **66 deterministic items** per form (`hashSeed(masterSeed + ":" + pool + ":" + i)`):

* **Module 1 (`M1` — 22 items, 35:00 live countdown, `lockOnAdvance: true`):** 8 ALG / 7 ADV / 4 PSDA / 3 GEO; 16 MCQ / 6 SPR; Bands 1–3 (10), Bands 4–5 (8), Bands 6–7 (4).
* **Module 2 — Harder (`M2H` — 22 items, 35:00):** 7 ALG / 8 ADV / 3 PSDA / 4 GEO (pooled: 15/15/7/7); 17 MCQ / 5 SPR (pooled: 33/11); Bands 3–4 (4), Band 5 (6), Bands 6–7 (12, including >=4 Desmos-resistant structural items from `U3.S7`, `U4.S3`, `U4.S8`, `U7.S2`, `U9.S3`).
* **Module 2 — Easier (`M2E` — 22 items, 35:00):** 7 ALG / 8 ADV / 3 PSDA / 4 GEO; 17 MCQ / 5 SPR; Bands 1–2 (8), Bands 3–4 (10), Band 5 (4).

### B. 7-Band 3PL / EAP Ability Estimator & Routing Cut
* Provisional item difficulties $b_i \in \{-1.85, -1.24, -0.63, -0.02, 0.59, 1.20, 1.81\}$; discrimination $a = 1.15$; guessing $c_i = 0.25$ (MCQ) or $0.005$ (SPR); normal prior $\mathcal{N}(0, 1.65^2)$ integrated over an 81-point grid on $[-4.5, 4.5]$.
* On Module 1 submit: compute $S_{\text{M1}} = \text{round}_{10}(505 + 115\hat{\theta}_{\text{M1}})$. Route $S_{\text{M1}} \ge 510 \to \text{M2H}$, else $\text{M2E}$.
* On Module 2 submit: pooled $\hat{\theta}_{\text{total}}$ across all 44 displayed items maps to $\text{clamp}_{200,800}(\text{round}_{10}(505 + 115\hat{\theta}_{\text{total}}))$, forcing 800 on 44/44 via `M2H` and 200 on 0/44.

---

## 6. Progression, Parallel Domain-Track Gating (Locked) & 18-Assessment Suite

### A. Locked Unit Gating Model: Parallel Domain-Track Gating (`prereqUnits[]` DAG)
Digital SAT Math uses **Parallel Domain-Track Gating** instead of a single linear `U1 -> U9` chain so a bottleneck in one domain (e.g., Systems) never blocks an upcoming student from studying Percents, Statistics, or Geometry.

* **Unlocked on Day 1 (5 Open Entry Units):**
  * `U0` — Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction (`prereqUnits: []`)
  * `U1` — Algebra Entry: Linear Core (`prereqUnits: []`)
  * `U3` — Advanced Math Entry: Expressions, Exponents & Polynomials (`prereqUnits: []`)
  * `U6` — PSDA Entry: Ratios, Rates & Percentages (`prereqUnits: []`)
  * `U8` — Geometry & Trig Entry: Angles, Triangles & Trig (`prereqUnits: []`)
* **Gated Within Genuine Prerequisite Tracks (5 Child Units):**
  * **Algebra Track:** `U1 -> U2` (`U2.prereqUnits = ["U1"]`)
  * **Advanced Math Track:** `U3 -> U4 -> U5` (`U4.prereqUnits = ["U3"]`, `U5.prereqUnits = ["U4"]`)
  * **PSDA Track:** `U6 -> U7` (`U7.prereqUnits = ["U6"]`)
  * **Geometry & Trig Track:** `U8 -> U9` (`U9.prereqUnits = ["U8"]`)
* **Evaluation Order in `resolveUnitAccess()` (Server-Enforced):**
  1. **Tutor / Admin Role:** Staff always see all 10 units unlocked in their own navigation while inspecting each student's exact track/override state in Mentor View.
  2. **Manual Tutor Override Wins (`learning_unit_overrides`):** `'unlocked'` opens the unit immediately; `'locked'` locks the unit and disables its 1-shot Challenge until cleared/flipped by staff.
  3. **Zero-Prereq Entry Units:** Any unit with `prereqUnits: []` (`U0`, `U1`, `U3`, `U6`, `U8`) is open by default.
  4. **Track Unlock (80% Gate / Diagnostic / Cross-Course Mastery):** A gated child unit (`U2`, `U4`, `U5`, `U7`, `U9`) unlocks automatically when every unit in `prereqUnits` is satisfied via: (a) >= 80% on the prerequisite unit's Form A check, (b) >= 80% on that unit's cluster in `DIAG`, OR (c) Stage 3 Verified Mastered on >= 80% of that unit's shared `conceptIds` in `learning_concept_mastery`.
  5. **Mandatory Targeted Recovery (< 80%):** Failing a unit check generates a Recovery Checklist (2 unassisted correct reps per missed skill) before unlocking a fresh parallel deterministic retake seed (`A-2`, `A-3`).
  6. **One-Shot 90% Challenge (`idx_one_challenge_per_unit`):** Any locked child unit (`U2`, `U4`, `U5`, `U7`, `U9`) without a staff `'locked'` override offers one online-verified 90% Test-Out Challenge (45-min expiry, refresh-resumable, tutor-resettable via `DELETE /api/staff/learning/challenge`).
* **Platform Core v2 Schema Hook (`@vdm/contracts`):** Add optional `prereqUnits?: string[]` to `UnitConfigSchema`. When omitted on linear courses (Algebra 1, Prealgebra, AP Calc), `resolveUnitAccess()` defaults to `[previousUnitId]` (with `U0`/`U1` open); when provided (SAT Math, ACT Math), it evaluates the exact DAG with zero course-specific branching.

```ts
// courses/sat-math/config.ts — Parallel Domain-Track Unit Graph
unitGating: {
  defaultPassPct: 0.80,
  challengePassPct: 0.90,
  challengeMaxAttempts: 1,
  recoveryRepsPerMissedSkill: 2,
  diagnosticUnlockPct: 0.80,
  conceptGraphUnlockPct: 0.80
},
units: [
  { id: "U0", number: 0, track: "META", prereqUnits: [], /* ... */ },
  { id: "U1", number: 1, track: "ALG",  prereqUnits: [], /* ... */ },
  { id: "U2", number: 2, track: "ALG",  prereqUnits: ["U1"], /* ... */ },
  { id: "U3", number: 3, track: "ADV",  prereqUnits: [], /* ... */ },
  { id: "U4", number: 4, track: "ADV",  prereqUnits: ["U3"], /* ... */ },
  { id: "U5", number: 5, track: "ADV",  prereqUnits: ["U4"], /* ... */ },
  { id: "U6", number: 6, track: "PSDA", prereqUnits: [], /* ... */ },
  { id: "U7", number: 7, track: "PSDA", prereqUnits: ["U6"], /* ... */ },
  { id: "U8", number: 8, track: "GEO",  prereqUnits: [], /* ... */ },
  { id: "U9", number: 9, track: "GEO",  prereqUnits: ["U8"], /* ... */ }
]
```

### B. Complete 18-Assessment Suite

| ID | Type | Title | Items (MCQ/SPR) | Time | Adaptive / Gating Role |
| --- | --- | --- | --- | --- | --- |
| `DIAG` | `diagnostic` | Placement Diagnostic | 20 (15 / 5) | 30m | Seeds FSRS & fast-track unit unlocks |
| `U0`–`U9` | `unit` | 10 Unit Checks (+3 FSRS Spiral Tail on `U2`–`U9`) | 12–16 each | 20–24m | 80% track gate / 90% 1-shot challenge + Recovery (<80%) |
| `CI1`, `CI2` | `checkin` | Cumulative Sprints (`U0`–`U3`, `U4`–`U6`) | 22 (16 / 6) | 35m | Full single-module pacing checkpoints |
| `MOD1A` | `checkin` | *(NEW)* Module 1 Accuracy & Desmos-Discipline Sprint | 22 (16 / 6) | 35m | L1–L3; >=90% target; flags M1 Desmos time sinks |
| `MOD2H` | `checkin` | Hard Module 2 Gauntlet (Band 6–7) | 22 (16 / 6) | 35m | Pure Band 6–7 conditioning |
| `MOCK1`, `MOCK2` | `mock-exam` | Full Adaptive Digital SAT Math Mocks 1 & 2 | 44 shown (66 pool) | 70m | Live 2-module lock + EAP router (510 cut) |
| `FINAL` | `final` | Cumulative Adaptive Digital SAT Math Final | 44 shown (66 pool) | 70m | Staff-gated capstone + Portfolio 200–800 report |

### C. Mastery, Review & Telemetry Guardrails
* **Two-Stage Mastery:** Stage 2 (*Proficient Today* = 5 consecutive unassisted or >=85% over 10) vs. Stage 3 (*Verified Mastered* = 1 unassisted cold retrieval >=24h later via FSRS Warm-Up, Blind Mixed Review, or Drill).
* **Productive Struggle Guardrails:** Hint 1 & 5-Step Word Breakdown instant; Hint 2 (Desmos keystrokes) & Full Solution gated behind 15-sec pause or first attempt; unassisted reps only increment mastery streaks.
* **Saved Review, Pacing Radar & Error Audit:** 1-row `learning_assessment_attempts` storage with deterministic replay, **Blind-Reveal** by default, *"Correct but >135s"* Desmos time-sink flags, 1-tap `c`/`a`/`r`/`t` error audit chips, 1-click `?review=SKILL:SEED` problem reporting, and *"Drill My Missed Skills"*.
