### Digital SAT Math Interactive Micro-Labs & 7-Part Lesson Spec (02c-sat-math-widgets-and-lessons-spec.md)
**Cartridge:** `courses/sat-math/` (`widgets-course.js`, `lessons-data.js`, `lessons-u0-u3.js`, `lessons-u4-u6.js`, `lessons-u7-u9.js`)
**Depends On:** `00-platform-core-spec.md` (v1.2.3), `03-platform-data-contracts-and-schemas.md` (v1.2), `00b-sat-math-resources-and-scope.md`, `01-sat-math-architecture-prd.md`, `02-sat-math-curriculum-blueprint.md`

---

#### 1. Technical Rules for `courses/sat-math/widgets-course.js`
1. **5-Part Guided Micro-Lab Shell:** Every lab mounts via `Widgets.createMicroLabShell()` from `../../core/widgets-core.js` with **3 curated missions**, click-first keyboard-accessible controls (zero required dragging), live KaTeX/HTML takeaway strip (`aria-live="polite"`), and a collapsed *"Try Your Own Numbers"* drawer.
2. **100% CSS Custom Properties:** Zero hardcoded hex colors inside SVG fills/strokes. Every diagram and Micro-Lab inherits `--bg-card`, `--text-primary`, `--text-muted`, `--accent-teal`, `--accent-crimson`, `--accent-indigo`, `--accent-amber`, `--svg-axis`, and `--svg-grid` so Light Mode, Dark Mode, and `@media print` grayscale work automatically.
3. **Offline Desmos Hack Simulators (`sat-desmos-sim`):** **7 of the 20 Micro-Labs** simulate authentic Bluebook Desmos workflows (expression lines, gear-icon tables, tilde solve, bracket multi-equation regressions `[L1,L2]~[R1,R2]`, list-identity residuals `x1=[1...10]`, `repeat(V,F)` frequency stats, slider sweeps, and implicit circle probes) purely in offline SVG/DOM so students master Desmos hacks even in airplane mode before executing them live in the `#calc` Desmos `<iframe>` drawer.

---

#### 2. Custom CSS-Tokenized SAT Visual Renderers (`Widgets.registerVisual`)
Register all 7 renderers at load time in `widgets-course.js`:

| Visual Type | Purpose & Key Rendering Rules |
| ------ | ------ |
| `sat-desmos-sim` | Split expression-list + coordinate-grid mock Bluebook Desmos viewport showing typed syntax (`[2x1+3y1, x1-y1] ~ [12, 4]`, `x1=[1...10]`, `D=repeat(V,F)`), parameter readout box (`m=...`, `b=...`, `R^2=1`, fraction toggle icon), and clickable gray points of interest (zeros, vertex, intersections). |
| `sat-angle-tri` | Parallel lines with chevrons, transversal/zigzag auxiliary lines, triangle congruence/similarity tick marks, right-angle boxes, and optional italic *"Note: Figure not drawn to scale."* caption. |
| `sat-circle-geo` | Circle with center dot, central/inscribed angle arcs, shaded sectors, tangent line with perpendicular square, or coordinate-grid circle with diameter extrema dots. |
| `sat-solid-3d` | Clean isometric/orthographic grayscale-safe 3D solids (rectangular prism, cylinder, cone, sphere, square pyramid) with dashed hidden edges and labeled dimensions (`r, d, h, \ell, w`). |
| `sat-stats-plot` | Side-by-side or single dot plots, box-and-whisker plots (5-number summary), histograms with bin edges, and scatterplots with optional line of best fit & vertical residual segments. |
| `sat-ineq-region` | Coordinate plane supporting dashed vs. solid boundary lines, two-tone cross-hatched feasible overlap regions (grayscale-safe patterns for `@media print`), and labeled test points `(a, b)`. |
| `sat-ref-card` | Compact Official Digital SAT Math Reference Sheet SVG/HTML grid (Circle, Rectangle, Triangle, Pythagorean, 30-60-90, 45-45-90, 5 Volume Solids, and 3 facts: `360°`, `2π rad`, `180°` triangle) usable in `REF.SAT_REF_SHEET` and print Mock covers. |

---

#### 3. Complete Blueprint for All 20 Guided Micro-Labs (`U0.M1`–`U9.M2`)
| Lab ID | Skill | Title & 3 Curated Interactive Missions |
| ------ | ------ | ------ |
| U0.M1 | U0.S2 | **Bluebook SPR Box Validator:** Interactive 5-char positive / 6-char negative entry simulator; test `1 1/2` (shows `11/2` bug), `.67` vs. `.6667`, and `-.3266` to see exact Bluebook acceptance live. |
| U0.M2 | U0.S4 | **Desmos Core Hacks Lab (Offline Sim):** Mission 1: swap `3p+7=19` to `x` so Desmos plots a vertical line instead of a slider; Mission 2: graph `y=LHS` & `y=RHS`, click gray dot, toggle fraction icon; Mission 3: open **Gear → Table** to spot the first integer $x$ where $f(x)>50$. |
| U0.M3 | U0.S5 | **Desmos Tilde-Solve & Bracket-System Lab (Offline Sim):** Mission 1: solve an off-screen equation directly with `LHS(x1) ~ RHS(x1) {x1 > 0}` (zero zooming); Mission 2: solve a 2-equation system in 1 line with `[2x1+3y1, x1-y1] ~ [12, 4]`; Mission 3: test all 4 choices simultaneously via `L = [2, 6, 14, 18]` and `f(L)`. |
| U0.M4 | U0.S7 | **SAT Word-Problem X-Ray & Translation Workbench:** Interactive CB-style story deconstructor — click clue phrases to tag `[Target Lock]`, `[Fixed Anchor b]`, `[Rate/Multiplier m]`, and `[Constraint Total]`, watch the equation/inequality assemble live, and run a $t=0, 1$ Plug-In-Points sanity test (Mission 1: Linear fee/unit-scale trap; Mission 2: *"at least"* vs. *"at most"* constraint; Mission 3: *"$p\%$ greater than"* vs. *"$p\%$ of"*). |
| U1.M1 | U1.S2 | **Axis-Scale Trap & Perpendicular Flip Lab:** Toggle unequal `x/y` axis scales (e.g., `x` by 5, `y` by 1) to see why counting boxes fails, then click to flip/negate into a perpendicular line. |
| U1.M2 | U1.S5 | **Inequality Boundary & Point-Test Sandbox:** Toggle `<, <=, >, >=` to swap dashed/solid boundaries and shading, then drop answer-choice points `(a, b)` onto the boundary and shaded region. |
| U2.M1 | U2.S3 | **Desmos Slider Sweep: 1 vs. 0 vs. Infinite Solutions (Offline Sim):** Adjust constant `k` in `kx + 4y = 12` and `6x + 8y = c` to watch lines snap from intersecting → parallel (no solution) → coincident (infinite solutions) while live ratios `k/6, 4/8, 12/c` highlight. |
| U2.M2 | U2.S4 | **Feasible Region & Quadrant-Exclusion Explorer:** Adjust two linear inequalities to watch the double-shaded overlap vacate Quadrant IV or trap specific integer points. |
| U3.M1 | U3.S2 | **Desmos Identity List-Regression Lab (`x1=[1...10]`, Offline Sim):** Step through setting `x1=[1...10]`, regressing `(ax+3)(2x-b) ~ 6x^2+cx-15`, reading `a,b,c`, and inspecting the residual check `LHS - RHS = [0,0,...,0]` (including a Mission 3 "fake fit" where non-zero residuals expose an impossible constant). |
| U3.M2 | U3.S4 | **Extraneous Root Detector (Algebra vs. Desmos):** Compare algebraic squaring of $\sqrt{x+6} = x$ (creates two candidate roots) against the Desmos graph of $y=\sqrt{x+6}$ and $y=x$ (shows only 1 intersection!). |
| U4.M1 | U4.S4 | **Discriminant & Slider Tangency Slicer (Offline Sim):** Sweep `k` in `y = 2x^2 - 12x + k` (and a line–parabola system) while watching `b^2 - 4ac` cross from `> 0` (2 dots) to `= 0` (1 tangent dot) to `< 0` (0 dots). |
| U4.M2 | U4.S6 | **Desmos Auto-Regression & Quadratic Table Builder (Offline Sim):** Enter 3 points into `(x1, y1)`, click **Auto-Regression** vs. custom vertex form `y1 ~ a(x1-h)^2 + k`, and read `a+b+c` and `f(t)`. |
| U5.M1 | U5.S2 | **Function Shift & Reflection Comparator:** Toggle `f(x-h)+k` and `-f(x)` to track how a reference point `(2, 5)`, vertex, and y-intercept move (proving why `x-3` moves right). |
| U5.M2 | U5.S4 | **Exponential Period Rewriter (`t/n` vs. `nt`):** Slide period `n` in $P(t) = 100(1.44)^{t/2}$ to watch the equivalent 1-unit base $(1.44)^{1/2} = 1.20$ and table values at `t=0,1,2,4` match identically. |
| U6.M1 | U6.S4 | **Successive Percent Multiplier & Plug-In-100 Bar:** Chain "+25% then −20%" and "a is 150% greater than b" using a 100-unit visual bar to bust additive-percent illusions. |
| U7.M1 | U7.S1 | **Desmos `repeat(V, F)`, Mean-Tilde & Outlier Live Lab (Offline Sim):** Click dots on a dot plot/frequency table to build `D = repeat(V, F)`, solve a missing value via `mean([..., x1]) ~ M`, then drag one dot to an outlier and see Mean/SD jump while Median holds steady. |
| U7.M2 | U7.S2 | **Spread & Standard Deviation Visual Matcher:** Toggle between Data Set A (clustered center) and Data Set B (pushed to extremes) with identical means/ranges to see why Set B has higher SD, then shift all points by `+10` to prove SD stays frozen. |
| U8.M1 | U8.S4 | **Similar Right-Triangle Trig & Cofunction Swapper:** Scale a 3-4-5 right triangle by `k` to prove $\sin/\cos/\tan$ stay invariant, then swap active acute angle $x^\circ$ and $(90-x)^\circ$ to prove $\sin(x^\circ) = \cos(90^\circ - x^\circ)$. |
| U9.M1 | U9.S1 | **Desmos Circle Inspector: Expanded Form to Center & Radius (Offline Sim):** Type `x^2 + y^2 + Dx + Ey = F`, click top/bottom extrema dots to compute `midpoint(A,B)` and `distance(A,B)/2`, and compare against algebraic completing the square. |
| U9.M2 | U9.S3 | **2D/3D Scaling Multiplier Lab (`k` vs. `k^2` vs. `k^3`):** Adjust scale factor `k` on a cylinder/cone/prism (all dimensions vs. radius-only) to watch length, surface area, and volume ratios update side-by-side. |

---

#### 4. 7-Part Lesson Authoring Contract & 56-Skill Coverage Matrix
Every skill in `lessons-u0-u3.js` (24 skills), `lessons-u4-u6.js` (18 skills), and `lessons-u7-u9.js` (14 skills) strictly passes `test-core.js` Assertion #3 (`lessonTemplate: "procedural"`):
* `whyItMatters` ($\ge 35$ words — explicitly notes Digital SAT frequency, Module 1 vs. Hard Module 2 ROI, and how Desmos hacks or T-U-M-S word deconstruction save time).
* `intuition` ($\ge 55$ words — includes an explicit **Desmos Hack vs. By-Hand Rule** block whenever applicable, and mirrors official SAT Question Bank phrasing in examples).
* `steps` (3–5 concise numbered playbook steps; whenever Desmos applies, includes an explicit step showing exact Bluebook Desmos keystrokes; whenever a word problem applies, applies the 4-step T-U-M-S protocol).
* `examples` ($\ge 2$: Example 1 `annotated` styled in authentic CB Question Bank phrasing showing both Algebraic & Desmos Hack paths where applicable; Example 2 `predict` with Predict-Before-Reveal).
* `traps` ($\ge 1$ high-frequency SAT distractor with numeric counterexample proof).
* `refresherCard` ($\ge 3$ crisp bullets).
* **Mandatory Visual/Interactive Anchor on 100% of Skills:** Every skill has either a registered `microLabId` (**20 skills**) OR a populated `contrastCard` (**36 skills** — e.g., *"Tilde Solve `LHS(x1)~RHS(x1)` vs. Graphing `y=LHS`"*, *"`p%` of vs. `p%` greater than"*, *"At Least ($\ge$) vs. At Most ($\le$)"*, *"No Solution vs. Infinite Solutions"*, *"Random Sampling vs. Random Assignment"*).
* **Targeted `errorDebugger` (22 High-Trap Skills):** `U0.S2`, `U0.S5`, `U0.S7`, `U1.S1`, `U1.S2`, `U1.S4`, `U1.S6`, `U2.S3`, `U3.S1`, `U3.S3`, `U3.S4`, `U4.S2`, `U4.S3`, `U4.S4`, `U5.S2`, `U5.S4`, `U6.S2`, `U6.S3`, `U6.S4`, `U7.S4`, `U8.S4`, `U9.S1`.
* **Targeted `hasWordScaffold: true` (16 Modeling Skills):** `U0.S7`, `U1.S1`, `U1.S3`, `U2.S2`, `U2.S4`, `U5.S3`, `U5.S6`, `U6.S1`, `U6.S2`, `U6.S3`, `U6.S4`, `U6.S5`, `U7.S1`, `U7.S3`, `U7.S4`, `U9.S3`.
* **Copy Hygiene:** Independent-study tone only; zero copied CB/PrepPros problems; zero banned classroom jargon (`remediation`, `triage`, `teacher mode`, `class readiness`, `period 1`).
