# Algebra 1 v2 Architecture & Curriculum Blueprint (`01-algebra1-v2-architecture-and-curriculum.md`)

**Cartridge:** `courses/algebra1/`
**Dependencies:** `docs/v2/v2-handoff.md`, `docs/v2/04-platform-v2-refactor-spec-and-handoff.md`, `docs/v2/concept-id-taxonomy.md`, `@vdm/contracts`, `@vdm/math-kernel`

---

## 1. Cartridge File Layout & `CourseConfig` Contract

```text
courses/algebra1/
├── index.ts              # defineCourse(...) with per-unit lazy lesson & microlab loaders
├── config.ts             # Zod-validated CourseConfig + ALG1_REFERENCE_SHEET
├── curriculum.ts         # 9-unit / 52-skill table, prereqs, pacing & ALGEBRA1_READINESS_DOMAINS
├── engine.ts             # Deterministic CourseEngine (generate, generateTwin, generateAssessment, getRefresher)
├── visuals.ts            # Unit 9 CustomVisual SvgNode renderers (box-plot, dot-plot, two-way-table, scatter-residual)
├── watchouts.ts          # 14 WATCHOUT_LABELS
├── lessons/
│   └── u1.ts .. u9.ts    # Per-unit lazy-loaded Lesson records (52 total)
└── microlabs/
    └── u1.tsx .. u9.tsx  # Per-unit lazy-loaded Preact MicroLab modules (14 total)
```

### `CourseConfig` (`courses/algebra1/config.ts`)
Because `subject: "math"` is enforced by `CourseConfigSchema.superRefine()`:
* **Must be on `CourseConfig`:** `id: "algebra1"`, `title: "Algebra 1"`, `subject: "math"`, `syncPrefix: "A1"`, `version: "2.0.0"`, `desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing"`, `defaultTools: []`, `unitGating`, `spiral` (`desiredRetention: 0.9`, `maximumIntervalDays: 180`, `unitTestSpiralCount: 3`, `drillSpiralRatio: 0.7`, `includeUnit0InSpiral: false`), `units` (each skill carries `id`, `title`, `conceptId`, `domain`, `drillFormat`, `microLabId`, `hasWordScaffold`, `hasFadedSteps`), and `assessments` (14 entries).
* **Must stay in `curriculum.ts` (NOT on `CourseConfig`):** `ALGEBRA1_READINESS_DOMAINS`, 30-week pacing metadata, and per-skill `prereqs` — `superRefine()` rejects `pacing`, `placementRubric`, `readinessDomains`, `prereqUnits`, and `prereqSkills` on `subject: "math"`.
* **Registration:** Add `algebra1` to `courses/registry.ts` (`devOnly: true` during build, then `LIVE_COURSES`) and `PRODUCTION_COURSES` in `vite.config.ts`.

### Reference Sheet (`ALG1_REFERENCE_SHEET`)
Mounted in `CourseTools.referenceSheet` for Study/Assessment items that include `"reference-sheet"` in `allowedTools`:
* **Linear Forms:** Slope $m = \frac{y_2-y_1}{x_2-x_1}$, Point-Slope $y-y_1 = m(x-x_1)$, Slope-Intercept $y=mx+b$, Standard $Ax+By=C$.
* **Exponentials & Sequences:** $f(x)=a\cdot b^x$, Compound Interest $A=P(1+r/n)^{nt}$, Arithmetic $a_n=a_1+(n-1)d$, Geometric $a_n=a_1 r^{n-1}$.
* **Quadratics:** Vertex Form $f(x)=a(x-h)^2+k$, Axis of Symmetry $x=-\frac{b}{2a}$, Quadratic Formula $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$, Discriminant $\Delta=b^2-4ac$.
* **Coordinate & Data:** Distance $d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$, Midpoint $\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)$, $\text{IQR}=Q_3-Q_1$, Outlier Fences $Q_1-1.5\cdot\text{IQR}$ / $Q_3+1.5\cdot\text{IQR}$, Residual $e=y-\hat{y}$.

---

## 2. Global Generator & Surface Rules

* **Zero `Math.random()`:** Use `@vdm/math-kernel`'s `createRng` / `deriveSeed` with bounded rejection (`maxAttempts = 100`) and deterministic fallbacks. Deduplicate consecutive prompts.
* **Drill Surface (`surface === "drill"`):** Always emit `allowedTools: []` (enforced by `ProblemObjectSchema`). Modeling skills render 1–2 sentence setup `choice` items on Drill and full 5-step `wordScaffold` items on Study.
* **Desmos Policy:** Enabled **only in Study Mode** on `U6.S5` and `U9.S4`–`U9.S5` (`allowedTools` includes `"desmos"`). Strictly OFF on Units 1–5, U6.S1–S4, Units 7–8, all assessments, and all Drill items.
* **Anti-Triviality:** Forbid $m = \pm 1$ on slope-form mastery, $(2,2)$ exponent pairs, $a=1$ on general quadratic factoring (`U5.S5`), $\Delta x = 1$ on every rate table, and $0$ or $1$ as counterexample probes.
* **Choice Hygiene:** Unique choices, balanced lengths, ascending numeric order where applicable, `choice.latex: null` on prose/mixed choices, and a mapped `misconceptionTag` on every distractor.

---

## 3. Canonical 9-Unit / 52-Skill Blueprint

*`conceptId`s follow `docs/v2/concept-id-taxonomy.md`. `Study Tools`: `—` none, `sci` scientific, `desmos` Desmos (Study only), `ref` reference-sheet. `Faded`: `hasFadedSteps: true`.*

### Unit 1: Linear Models, Forms & Literal Equations (7 Skills · Domain A)
*Skips basic 1-/2-step equation drills (covered in Prealgebra; bridged reactively via `REF.SLOPE_INT` / `REF.DIST_LIKE`).*

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U1.S1` | Point-Slope Form & Writing Linear Equations (HSA-CED.A.2) | `alg.linear.point_slope` | `free_response` | — | Y | — | `U1.M1` | Points in $[-7,7]^2$, $\ge 50\%$ negative coords; $m \in \{\pm2,\pm3,\pm\frac{1}{2},\pm\frac{2}{3},\pm\frac{3}{4}\}$ (forbid $m=\pm1$); clean integer $y$-intercepts. |
| `U1.S2` | Standard Form & Intercepts (HSA-CED.A.2) | `alg.linear.standard_form` | `free_response` | — | Y | — | — | $Ax+By=C$, $A>0$, $\gcd(A,B,C)=1$; $A,B \mid C$ for integer intercepts in $[-8,8]$. Use `requiredForm: "standard_form"` when rewriting. |
| `U1.S3` | Parallel & Perpendicular Lines (HSG-GPE.B.5) | `alg.linear.slope_perp_graph` | `free_response` | — | Y | — | — | $\ge 50\%$ fractional slopes (forbid $m=\pm1$); include horizontal/vertical perpendicular pairs ($0 \leftrightarrow \text{Undefined}$). |
| `U1.S4` | Linear Modeling & Word Problems (HSA-CED.A.2) | `alg.linear.model_interpret` | `choice` | — | — | Y | — | Mix rate-plus-fixed-fee ($y=mx+b$) and dual-rate budget constraints ($Ax+By=C$). |
| `U1.S5` | Literal Equations & Formula Rearrangement (HSA-CED.A.4) | `alg.linear.literal_formulas.isolate` | `choice` | — | Y | Y | — | Real formulas ($A=\frac{1}{2}bh$, $P=2l+2w$, $F=\frac{9}{5}C+32$, $Ax+By=C$, $S=\frac{a}{1-r}$) + factoring out target variable ($ax+bx=c$). `requiredForm: "isolated"`. |
| `U1.S6` | Absolute-Value Equations (HSA-REI.A.1) | `alg.linear.abs_val_eq` | `free_response` | — | Y | — | `U1.M2` | $a\|bx+c\|+d=e$ requiring isolation before splitting; include 15% negative-RHS (`NO_SOLUTION`) and 15% single-root (`RHS = 0`). |
| `U1.S7` | Compound & Absolute-Value Inequalities (HSA-REI.B.3) | `alg.ineq.abs_val_compound` | `choice` | — | Y | — | — | Contrast $\|ax+b\|<c$ (AND) vs. $\|ax+b\|>c$ (OR), negative-division flips, and `number-line` visuals using `intervals[]`. |

### Unit 2: Systems of Equations & Inequalities (6 Skills · Domain A)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U2.S1` | Solving Systems by Graphing (HSA-REI.C.6) | `alg.systems.graphing` | `free_response` | — | — | — | `U2.M1` | Integer intersections in $[-7,7]^2$; $\ge 50\%$ require converting one equation from Standard Form; 15% parallel (`NO_SOLUTION`). Declarative `coord-plane` SVG. |
| `U2.S2` | Solving Systems by Substitution (HSA-REI.C.6) | `alg.systems.substitution` | `free_response` | — | Y | — | — | One isolated variable or unit coeff; include negative distribution trap ($2x-3(4-x)=8$); integer or clean half solutions. |
| `U2.S3` | Solving Systems by Elimination & Special Cases (HSA-REI.C.6) | `alg.systems.linear_solve` | `free_response` | — | Y | — | — | Tier 1 direct add/sub; Tier 2 scale 1 eq; Tier 3 scale both; 15% `NO_SOLUTION` ($0=7$) and 15% `INFINITE` ($0=0$). |
| `U2.S4` | Choosing the Smartest System Strategy (WWC Rec. 3) | `alg.systems.strategy_triage` | `strategy` | — | — | — | — | 4 tiles: Graphing · Substitution · Elimination (Add/Sub) · Elimination (Multiply First). Each system has one unambiguously optimal first move. |
| `U2.S5` | Two-Variable Linear Inequalities & Feasible Regions (HSA-REI.D.12) | `alg.systems.ineq_feasible` | `choice` | — | — | — | `U2.M2` | 50% divide by negative $y$-coeff (flips shading); mix dashed ($<,>$) vs. solid ($\le,\ge$); test boundary points on solid vs. dashed lines. |
| `U2.S6` | Systems Modeling & Constraint Word Problems (HSA-CED.A.3) | `alg.systems.word_models` | `choice` | — | — | Y | — | Ticket/coin value-count mixtures, break-even plans, and 2-constraint budget inequalities. |

### Unit 3: Functions, Graphs & Sequences (6 Skills · Domain B)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U3.S1` | Functions, Relations & Function Notation $f(x)$ (HSF-IF.A.1–2) | `fn.notation.eval_compose` | `free_response` | — | — | — | — | Contrast $f(a)$ (evaluate) vs. $f(x)=a$ (solve for input); quadratic & linear $f(x)$ with negative inputs and $f(x+c)$ substitution. |
| `U3.S2` | Domain & Range (Inequality & Interval Notation) (HSF-IF.A.1, B.5) | `fn.domain_range.intervals` | `choice` | — | — | — | `U3.M1` | Discrete points, bounded segments (open/closed endpoints), rays, and continuous curves. Study uses `interval` free-response; Drill uses `choice`. |
| `U3.S3` | Key Features of Graphs (HSF-IF.B.4) | `fn.graph.key_features` | `choice` | — | — | — | — | Intercepts, relative max/min, increasing/decreasing intervals (in $x$-values, never $y$-values), positive/negative intervals, end behavior. |
| `U3.S4` | Average Rate of Change Over an Interval (HSF-IF.B.6) | `fn.graph.avg_rate_change` | `free_response` | — | Y | Y | — | $\frac{f(b)-f(a)}{b-a}$ from nonlinear equations, graphs, and tables with $\Delta x \ne 1$; include negative & fractional rates. |
| `U3.S5` | Absolute-Value & Simple Piecewise Graphs (HSF-IF.C.7b) | `fn.transform.abs_piecewise` | `free_response` | — | — | — | `U3.M2` | $f(x)=a\|x-h\|+k$ vertex/axis/opening + 2-branch linear piecewise evaluation at interior and boundary points. |
| `U3.S6` | Arithmetic Sequences (HSF-BF.A.2, F-LE.A.2) | `alg.sequences.arithmetic` | `free_response` | — | — | Y | — | $d \in [-9,9]\setminus\{0\}$; recursive & simplified explicit $a_n=dn+c$; compute $a_{25}$. |

### Unit 4: Exponential Functions & Rational Exponents (5 Skills · Domain B)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U4.S1` | Exponent Fluency Review & Rational Exponents (HSN-RN.A.1–2) | `fn.exp.laws_rational` | `free_response` | — | Y | — | — | Multi-rule integer exponent simplification + rational exponents $b^{1/n}$ and $b^{m/n}$ using clean perfect powers ($8^{2/3}=4, 16^{-3/4}=\frac{1}{8}$). |
| `U4.S2` | Exponential Functions & Graphs ($f(x)=a\cdot b^x$) (HSF-IF.C.7e) | `fn.exp.graphs` | `free_response` | — | — | — | `U4.M1` | $a \in \{1..8\}$, $b \in \{\frac{1}{4},\frac{1}{3},\frac{1}{2},2,3,4\}$; asymptote $y=0$, $y$-int $(0,a)$, domain/range, tables with $\Delta x=1$ and $\Delta x=2$. |
| `U4.S3` | Exponential Growth, Decay & Compound Multipliers (HSF-LE.A.1, B.5) | `fn.exp.growth_decay` | `free_response` | `sci`*, `ref` | — | Y | — | Contrast rate $r$ vs. multiplier $b=1\pm r$; compound interest $A=P(1+r/n)^{nt}$ ($n \in \{1,4,12\}$). Multiplier-ID items: `allowedTools: []`; decimal rounding: `["scientific", "reference-sheet"]`. |
| `U4.S4` | Geometric Sequences (HSF-BF.A.2, F-LE.A.2) | `alg.sequences.geometric` | `free_response` | — | — | — | — | $r \in \{\pm2,\pm3,\frac{1}{2},\frac{1}{3},-\frac{1}{2}\}$; forbid $a_1=r$ to prevent index confusion. |
| `U4.S5` | Linear vs. Exponential Growth Models (HSF-LE.A.1, A.3) | `fn.exp.linear_vs_exp` | `choice` | `sci` | — | Y | `U4.M2` | Constant first differences vs. constant ratios from tables, graphs, and contexts; exponential overtaking linear. |

### Unit 5: Polynomials & Factoring (7 Skills · Domain C)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U5.S1` | Adding & Subtracting Polynomials (HSA-APR.A.1) | `alg.poly.add_sub` | `free_response` | — | Y | — | — | Degree $\le 3$; $\ge 60\%$ subtraction with negative terms inside second parenthesis; canonical descending standard form. |
| `U5.S2` | Multiplying Polynomials & Special Products (HSA-APR.A.1) | `alg.poly.multiply_special` | `free_response` | — | Y | — | — | Monomial $\times$ trinomial, binomial $\times$ binomial/trinomial, $(ax\pm b)^2$ (Freshman's Dream counterexample), $(ax+b)(ax-b)$. |
| `U5.S3` | Factoring Out the GCF & Factoring by Grouping (HSA-SSE.A.2) | `alg.poly.factor_gcf_group` | `free_response` | — | Y | — | — | Numeric + variable GCF (incl. negative leading coeff); 4-term grouping requiring negative pull-out on second pair. `requiredForm: "factored_gcf"`. |
| `U5.S4` | Factoring Monic Quadratics ($x^2+bx+c$) (HSA-SSE.B.3a) | `alg.poly.factor_monic` | `free_response` | — | — | — | `U5.M1` | Roots $p,q \in [-12,12]\setminus\{0\}$; all 4 sign combos; neighbor traps ($x^2-5x+6$ vs. $x^2-5x-6$). `requiredForm: "factored_complete"`. |
| `U5.S5` | Factoring General Quadratics ($ax^2+bx+c$) (HSA-SSE.B.3a) | `alg.poly.factor_general` | `free_response` | — | Y | — | — | Strictly $a \in \{2,3,4,5,6\}$, $\gcd(a,b,c)=1$ (pure AC/grouping mastery); clean linear factors $(mx+p)(nx+q)$. `requiredForm: "factored_complete"`. |
| `U5.S6` | Special Patterns & Complete Multi-Step Factoring (HSA-SSE.A.2) | `alg.poly.ops_factoring` | `free_response` | — | Y | — | — | Difference of squares, perfect-square trinomials, mandatory GCF-first 2-step factoring, and 15% irreducible sum-of-squares (`PRIME`). `requiredForm: "factored_complete"`. |
| `U5.S7` | Choosing the Smartest Factoring Strategy (WWC Rec. 3) | `alg.poly.strategy_triage` | `strategy` | — | — | — | — | 4 tiles: Factor Out GCF First · Monic Trinomial · Difference of Squares · AC Method / Grouping. |

### Unit 6: Quadratic Functions & Graphs (5 Skills · Domain C)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U6.S1` | Parabola Key Features & Standard Form (HSF-IF.C.7a) | `alg.quad.standard_features` | `free_response` | — | — | — | — | $a \in \{\pm1,\pm2\}$, even $b$ for clean axis $x=-b/(2a) \in [-6,6]$, vertex in $[-9,9]^2$; vertex, axis, $y$-int, min/max, range. |
| `U6.S2` | Vertex Form & Quadratic Transformations (HSF-BF.B.3) | `alg.quad.forms_vertex` | `free_response` | — | — | — | `U6.M1` | $f(x)=a(x-h)^2+k$, $a \in \{\pm1,\pm2,\pm\frac{1}{2}\}$, $h,k \in [-6,6]$; explicitly connect $a,h,k$ to `U3.S5`. |
| `U6.S3` | Factored Form & Connecting Zeros to Intercepts (HSF-IF.C.8a) | `alg.quad.factored_zeros` | `free_response` | — | — | — | — | $f(x)=a(x-r)(x-s)$, $r,s \in [-7,7]$; vertex via midpoint $h=\frac{r+s}{2}$ and $y$-int $a(-r)(-s)$. |
| `U6.S4` | Comparing All Three Quadratic Forms (WWC Rec. 2 / HSF-IF.C.8a) | `alg.quad.three_forms_compare` | `choice` | — | — | — | — | Identify which form exposes vertex, $y$-int, or zeros without computing; match parabola to equivalent expressions. |
| `U6.S5` | Projectile & Area Optimization Modeling (HSF-IF.B.4) | `alg.quad.optimization_models` | `free_response` | `sci`, `desmos`* | — | Y | — | $h(t)=-16t^2+v_0t+h_0$ and fencing area $A(x)=x(P/2-x)$. Clean integer peaks: `allowedTools: []`; applied decimal items: `["scientific", "desmos"]` in Study Mode only. |

### Unit 7: Solving Quadratic Equations (6 Skills · Domain C)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U7.S1` | Square-Root Property & Zero-Product Property (HSA-REI.B.4b) | `alg.quad.solve_factor_sqrt` | `free_response` | — | Y | — | — | $a(x-h)^2+k=c$ (15% negative squared RHS $\to$ `NO_SOLUTION`, exact simplified radicals, integers) + rearrange to $=0$ before factoring. |
| `U7.S2` | Completing the Square (HSA-REI.B.4a) | `alg.quad.complete_square` | `free_response` | — | Y | — | `U7.M1` | $a=1$ with even $b \in \{\pm2,\pm4,\pm6,\pm8,\pm10\}$ (plus 20% $a=2$ divisible-by-2 leading step); exact roots $h\pm\sqrt{k}$ and standard $\to$ vertex conversion. |
| `U7.S3` | The Quadratic Formula & Exact Radical Roots (HSA-REI.B.4b) | `alg.quad.solve_roots` | `free_response` | `sci`*, `ref` | Y | Y | — | Rearrange to $ax^2+bx+c=0$ first; exact simplified radical roots (`allowedTools: []`) + applied hundredths rounding (`["scientific", "reference-sheet"]`). |
| `U7.S4` | The Discriminant & Number of Real Solutions (HSA-REI.B.4b) | `alg.quad.discriminant_params` | `choice` | — | — | — | `U7.M2` | Compute $\Delta=b^2-4ac$ (with negative $a,c$ traps); classify 2 real, 1 tangent, 0 real and match to parabola crossings. |
| `U7.S5` | Choosing the Smartest Quadratic Strategy (WWC Rec. 3) | `alg.quad.strategy_triage` | `strategy` | — | — | — | — | 4 tiles: Square-Root Property · Factoring (Zero-Product) · Completing the Square · Quadratic Formula. |
| `U7.S6` | Linear–Quadratic Systems (HSA-REI.C.7) | `alg.systems.nonlinear_tangency` | `free_response` | — | Y | — | — | Set $ax^2+bx+c=mx+k$ yielding clean factorable quadratics: 2 intersections, 1 tangent, or `NO_SOLUTION` (15%). |

### Unit 8: Radical Expressions & Equations (5 Skills · Domain D)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U8.S1` | Simplifying Square Roots & Variable Radicals (HSN-RN.A.2) | `num.radicals.simplify_exact.vars` | `free_response` | — | — | — | `U8.M1` | Assume $x \ge 0$; double-square traps ($\sqrt{72},\sqrt{96},\sqrt{108}$) and odd/even variable powers ($\sqrt{48x^5}=4x^2\sqrt{3x}$). `requiredForm: "simplified_radical"`. |
| `U8.S2` | Adding & Subtracting Radical Expressions (HSN-RN.A.2) | `alg.radicals.add_sub` | `free_response` | — | Y | — | — | Unlike radicands until simplified ($\sqrt{50}+3\sqrt{18}-\sqrt{8}=12\sqrt{2}$); 20% mixed-radicand answers ($5\sqrt{3}+2\sqrt{2}$). |
| `U8.S3` | Multiplying Radicals & Rationalizing Denominators (HSN-RN.A.2) | `alg.radicals.mul_rationalize` | `free_response` | — | Y | — | — | $\sqrt{a}\cdot\sqrt{b}$, binomial products $(2+\sqrt{3})(4-\sqrt{3})$, conjugates, and monomial rationalization ($\frac{6}{\sqrt{3}}=2\sqrt{3}$). |
| `U8.S4` | Solving Radical Equations & Extraneous Solutions (HSA-REI.A.2) | `alg.radicals.equations_extraneous` | `free_response` | — | Y | — | — | Isolate radical before squaring; $\ge 40\%$ produce an extraneous root (and 15% yield `NO_SOLUTION` when all candidates fail). |
| `U8.S5` | Distance, Midpoint & Radical Modeling (HSG-GPE.B.7) | `geo.coord.distance_midpoint` | `free_response` | `sci`*, `ref` | — | Y | — | Exact simplified radical distance (`allowedTools: []`) + midpoint + applied radical physics ($t=\sqrt{h/16}$, `["scientific", "reference-sheet"]`). Revisited in Geometry. |

### Unit 9: Data Analysis & Regression (5 Skills · Domain D)

| ID | Title (CCSS) | `conceptId` | Drill | Study Tools | Faded | Word | Lab | Generator Constraints |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `U9.S1` | Dot Plots, Box Plots, IQR & Outliers (HSS-ID.A.1–3) | `stats.spread.box_iqr_outliers` | `free_response` | `sci`, `ref` | — | — | — | Unsorted 9–13 value datasets; 5-number summary, IQR, $1.5\times\text{IQR}$ fences; custom SVG box/dot plots. |
| `U9.S2` | Center, Spread & Standard Deviation (HSS-ID.A.2–3) | `stats.spread.sd_box_outliers` | `choice` | `sci` | — | — | — | Match symmetric $\to$ mean/SD vs. skewed/outlier $\to$ median/IQR; visual SD comparison on paired dot plots. |
| `U9.S3` | Two-Way Frequency Tables & Conditional Frequencies (HSS-ID.B.5) | `stats.prob.two_way_conditional` | `free_response` | `sci` | — | Y | — | $2\times2$ and $2\times3$ tables (totals 50–200); contrast joint vs. row-conditional vs. column-conditional frequencies. |
| `U9.S4` | Scatter Plots, Line of Best Fit & Residuals (HSS-ID.B.6, C.7) | `stats.bivar.scatter_residuals` | `free_response` | `sci`, `desmos`*, `ref` | — | Y | `U9.M1` | **No hand LSQR computation.** Interpret slope/intercept of given or Desmos-fitted $\hat{y}=mx+b$, interpolate, and compute exact residuals $e=y-\hat{y}$. |
| `U9.S5` | Residual Plots & Correlation vs. Causation (HSS-ID.B.6b, C.8–9) | `stats.bivar.residuals_causation` | `choice` | `sci`, `desmos`* | — | — | — | Classify random-band vs. curved residual plots; match $r \in [-1,1]$ to scatter plots; reject lurking-variable causation fallacies. |

---

## 4. `WATCHOUT_LABELS` (14) & Refresher Drawers (5)

**`courses/algebra1/watchouts.ts`:**
`sign_flip_point_slope`, `perp_reciprocal_sign`, `abs_single_branch`, `inequality_flip_missed`, `system_half_solution`, `function_input_vs_output`, `decay_rate_as_base`, `freshman_dream`, `unfactored_gcf`, `quadratic_missing_zero`, `missing_plus_minus`, `extraneous_root_unchecked`, `residual_sign_flipped`, `correlation_as_causation`.

**Prerequisite Refreshers (reactive after 3 consecutive misses):**
1. `REF.INT_FRAC` — Signed integer & fraction arithmetic (U1–U3)
2. `REF.DIST_LIKE` — Distributive property & combining like terms (U1.S5, U2.S2, U5.S1–S2)
3. `REF.SLOPE_INT` — Slope formula & $y=mx+b$ basics (U1.S1–S3, U3.S4)
4. `REF.POWERS` — Integer exponent laws & order of operations (U4.S1–S4, U5.S1)
5. `REF.SQUARES` — Perfect squares $1^2$–$15^2$ & factor-pair fluency (U5.S4–S6, U7.S1–S2, U8.S1)

---

## 5. Assessment Suite (14 Assessments)

| ID | Type | Items | `spiralTailCount` | `staffGated` | Scope & Weighting |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `U1` | `unit` | 15 | 0 | `false` | U1.S1–S7 (2 each) + 1 Error Analysis |
| `U2` | `unit` | 15 | 3 | `false` | U2.S1(2), S2(2), S3(3), S4(2), S5(3), S6(2), Error Analysis(1) + 3 U1 spiral items |
| `CI1` | `checkin` | 20 | 0 | `false` | U1 (10) + U2 (10) |
| `U3` | `unit` | 15 | 3 | `false` | U3.S1(3), S2(2), S3(2), S4(2), S5(3), S6(2), Error Analysis(1) + 3 spiral |
| `U4` | `unit` | 15 | 3 | `false` | U4.S1(3), S2(3), S3(3), S4(3), S5(2), Error Analysis(1) + 3 spiral |
| `MIDTERM` | `checkin` | 25 | 0 | `true` | Units 1–4: U1(6), U2(6), U3(7), U4(6) |
| `U5` | `unit` | 15 | 3 | `false` | U5.S1–S5(2 each), S6(3), S7(1), Error Analysis(1) + 3 spiral |
| `U6` | `unit` | 15 | 3 | `false` | U6.S1–S4(3 each), S5(2), Error Analysis(1) + 3 spiral |
| `CI2` | `checkin` | 20 | 0 | `false` | Spiral U1–4(4) + U5(9) + U6(7) |
| `U7` | `unit` | 15 | 3 | `false` | U7.S1(3), S2(2), S3(3), S4(2), S5(2), S6(2), Error Analysis(1) + 3 spiral |
| `U8` | `unit` | 15 | 3 | `false` | U8.S1(3), S2(2), S3(3), S4(4), S5(2), Error Analysis(1) + 3 spiral |
| `CI3` | `checkin` | 20 | 0 | `false` | Spiral U1–6(4) + U7(9) + U8(7) |
| `U9` | `unit` | 15 | 3 | `false` | U9.S1(3), S2(2), S3(3), S4(4), S5(2), Error Analysis(1) + 3 spiral |
| `FINAL` | `final` | 30 | 0 | `true` | Domain A(7), Domain B(7), Domain C(10), Domain D(6) |

---

## 6. Written Explanations (approved 2026-12-26, not built yet)

One "Explain it" question after each unit check, passed or not. It is worth 2 points: one for the claim and one for the reason. A tutor scores it. The student may score it first, but does not have to. It never counts toward passing, lowers mastery or holds up the next unit, and it does not change the assessments in Section 5. Full rules and app needs: `written-explanations-addition.md`.

| Unit | Question | Full credit: claim · reason |
| :--- | :--- | :--- |
| `U1` | Are y = (2/3)x + 1 and 3x + 2y = 8 perpendicular? Explain. | Yes · The slopes are 2/3 and −3/2, and their product is −1 |
| `U2` | Solving a system by elimination gives 0 = 0. A student says every point is a solution. Is that right? | No · The equations are the same line, so only points on that line work |
| `U3` | The average rate of change of f from x = 1 to x = 4 is 3. Must f be linear? Explain. | No · An example such as f(x) = x² − 2x has that rate but is a curve |
| `U4` | Plan A adds $60 each year to $500. Plan B grows $500 by 8% each year. Which is worth more in the long run, and why? | Plan B · Its yearly increase keeps growing, while Plan A's stays at $60 |
| `U5` | A student factors x² + 9 as (x + 3)². Explain why this is wrong. | (x + 3)² = x² + 6x + 9 · The middle term is missing |
| `U6` | Do (x − 3)² − 4 and (x − 1)(x − 5) describe the same parabola? What does each form show best? | Yes, both equal x² − 6x + 5 · The first shows the vertex, the second the zeros |
| `U7` | A student solves x² = 5x by dividing both sides by x and gets x = 5. What went wrong? | The solution x = 0 is lost · Dividing by x is not allowed when x is 0 |
| `U8` | Solving √(x + 6) = x gives 3 and −2. Explain which to keep. | Keep only 3 · With −2, the left side is 2 and the right side is −2 |
| `U9` | In grades 1 to 6, students with bigger shoes read better. Do bigger feet cause better reading? Explain. | No · Older students have bigger feet and more reading practice |

Algebra 1 is live, so these come after the shared scoring pieces are built and tested. Each question needs at least three versions: two for students and one for a tutor to use live.
