# Digital SAT Math v2 Visuals, 22 Guided Micro-Labs & Full/Lean Lesson Spec (`05-sat-math-widgets-microlabs-and-lessons-v2.md`)

**Cartridge:** `courses/sat-math/` (`visuals.ts`, `microlabs/u0.ts..u9.ts`, `lessons/u0.ts..u9.ts`, `watchouts.ts`)  
**Version:** SAT v2.0.5 · **Platform Core Target:** v2.0.4 (Preact + TypeScript + Declarative `VisualSpec` JSON + Per-Unit Lazy Chunks)

---

## 1. v2 Technical Rules for Visuals & Micro-Labs

1. **Per-Unit Lazy Loading (Zero Mobile/Drill Parse Tax):** Micro-Labs split into `microlabs/u0.ts`..`u9.ts` and dynamically import only inside Study mode. Drill mode (`surface: "drill"`) never downloads or parses Micro-Lab bundles.
2. **5-Part Guided Micro-Lab Shell:** Every lab mounts via `createMicroLabShell()` in `packages/core/` with **3 curated missions**, click-first keyboard-accessible controls (zero required dragging), live KaTeX/HTML takeaway strip (`aria-live="polite"`), and a collapsed *"Try Your Own Numbers"* drawer.
3. **100% CSS Custom Properties + `.katex svg` Protection:** Zero hardcoded hex colors inside SVG fills/strokes. Every diagram inherits `--bg-card`, `--text-primary`, `--text-muted`, `--accent-teal`, `--accent-crimson`, `--accent-indigo`, `--accent-amber`, `--svg-axis`, and `--svg-grid` for Light, Dark, and monochrome `@media print` parity. Diagram CSS MUST strictly exclude `.katex svg` so KaTeX radical glyphs never collapse on narrow screens.
4. **7 Offline Desmos Hack Simulators (`sat-desmos-sim`):** 7 of the 22 Micro-Labs simulate authentic Bluebook Desmos workflows (expression lines, gear-icon tables, tilde solve, bracket multi-equation regressions `[L1,L2]~[R1,R2]`, list-identity residuals `x1=[1...10]`, `repeat(V,F)` frequency stats, slider sweeps, and implicit circle probes) purely offline in SVG/Preact before students execute them live in the `#calc` Desmos `<iframe>`.

---

## 2. Shared Core vs. Custom SAT Declarative Visual Renderers (`VisualSpec`)

### Reused from `packages/core/visuals/` (Zero Duplication)
* Coordinate planes (supporting explicit unequal $x$/$y$ axis scales for `U1.S2`)
* Shaded 2D linear inequality regions (`sat-ineq-region` -> core `ineq-region` with grayscale-safe cross-hatching for `@media print` and labeled test points `(a, b)`)
* Statistical plots (`sat-stats-plot` -> core `stats-plot`: dot plots, 5-number box plots, binned histograms, scatterplots with line of best fit & vertical residual segments)
* Responsive overflow-safe HTML tables (local horizontal scroll container on `390px–425px` viewports; zero global `.row` flex collisions)

### Registered in `courses/sat-math/visuals.ts` (5 SAT-Specific Renderers)

| Visual Type | Purpose & Key Rendering Rules |
| :--- | :--- |
| `sat-desmos-sim` | Split expression-list + coordinate-grid mock Bluebook Desmos viewport showing typed syntax (`[2x1+3y1, x1-y1] ~ [12, 4]`, `x1=[1...10]`, `D=repeat(V,F)`), parameter readout box ($m=...$, $b=...$, $R^2=1$, fraction toggle icon), and clickable gray points of interest (zeros, vertex, intersections). |
| `sat-angle-tri` | Parallel lines with chevrons, transversal/zigzag auxiliary lines, triangle congruence/similarity tick marks, altitude-to-hypotenuse right-angle boxes, inscribed polygons, and optional italic *"Note: Figure not drawn to scale."* caption. |
| `sat-circle-geo` | Circle with center dot, central/inscribed angle arcs, shaded sectors, tangent line with perpendicular square, or coordinate-grid circle with diameter extrema dots. |
| `sat-solid-3d` | Clean isometric/orthographic grayscale-safe 3D solids (rectangular prism, cylinder, cone, sphere, right square pyramid with perpendicular height $h$ & slant height $\ell$, composite solids) with dashed hidden edges and labeled dimensions. |
| `sat-ref-card` | Compact Official Digital SAT Math Reference Sheet SVG/HTML grid (Circle, Rectangle, Triangle, Pythagorean, 30-60-90, 45-45-90, 5 Volume Solids, and 3 facts: $360^\circ$, $2\pi$ rad, $180^\circ$ triangle) rendered in the floating Exam/Study Reference drawer, `REF.SAT_REF_SHEET`, and printed Mock covers. |

---

## 3. Complete Blueprint for All 22 Guided Micro-Labs (`U0.M1`–`U9.M3`)

| Lab ID | Skill | Title & 3 Curated Interactive Missions |
| :--- | :--- | :--- |
| `U0.M1` | `U0.S2` | **Bluebook SPR Box Validator:** Interactive 5-char pos / 6-char neg entry simulator; test `1 1/2` (`11/2` bug), `.67` vs. `.6667`, and `-.3266` to see exact Bluebook acceptance live. |
| `U0.M2` | `U0.S4` | **Desmos Core Hacks Lab (Offline Sim):** M1: swap `3p+7=19` to `x` for vertical line; M2: graph `y=LHS` & `y=RHS`, click gray dot, toggle fraction icon; M3: **Gear -> Table** to find first integer $x$ where $f(x)>50$. |
| `U0.M3` | `U0.S5` | **SAT Word-Problem X-Ray & 5-Step Workbench:** Click clue phrases to tag `[Target Lock]`, `[Fixed Anchor b]`, `[Rate/Multiplier m]`, `[Constraint Total]`, and `[Unit Trap]`, test a concrete anchor (`Test 1 or 2`), assemble the model live, and run the Step 5 sanity gate. |
| `U1.M1` | `U1.S2` | **Axis-Scale Trap & Perpendicular Flip Lab:** Toggle unequal $x$/$y$ axis scales ($x$ by 5, $y$ by 1) to see why counting boxes fails, then click to flip/negate into a perpendicular line. |
| `U1.M2` | `U1.S5` | **Inequality Boundary & Point-Test Sandbox:** Toggle `<`, `<=`, `>`, `>=` to swap dashed/solid boundaries and shading, then drop answer-choice points `(a, b)` onto the boundary and shaded region. |
| `U1.M3` | `U1.S1` | **Desmos Tilde-Solve Lab (Offline Sim):** M1: solve an off-screen root directly via `LHS(x1) ~ RHS(x1) {x1 > 0}`; M2: catch the plain-`x` tilde mistake (`desmos_tilde_x_not_x1`) and fix it with `x1`; M3: solve a single-fact unknown constant (`16 ~ (p-3)*4 + (2p+4)`) in one line. |
| `U2.M1` | `U2.S3` | **Desmos Slider Sweep: 1 vs. 0 vs. Infinite Solutions (Offline Sim):** Adjust constant $k$ in `kx + 4y = 12` and `6x + 8y = c` to watch lines snap from intersecting -> parallel (0 sol) -> coincident ($\infty$ sol) while live ratios highlight. |
| `U2.M2` | `U2.S4` | **Feasible Region & Quadrant-Exclusion Explorer:** Adjust two linear inequalities to watch double-shaded overlap vacate Quadrant IV or trap integer points. |
| `U3.M1` | `U3.S2` | **Desmos Identity List-Regression Lab (`x1=[1...10]`, Offline Sim):** Set `x1=[1...10]`, regress `(ax+3)(2x-b) ~ 6x^2+cx-15`, read `a,b,c`, and inspect residuals `LHS - RHS = [0,...,0]` (including M3 "fake fit" catching non-zero residuals). |
| `U3.M2` | `U3.S4` | **Extraneous Root Detector (Algebra vs. Desmos):** Compare algebraic squaring of $\sqrt{x+6} = x$ (2 candidate roots) against Desmos graph of $y=\sqrt{x+6}$ and $y=x$ (only 1 intersection!). |
| `U3.M3` | `U3.S7` | *(NEW)* **Rational Hole & Polynomial Remainder Visualizer:** M1: compare Desmos's solid line for $\frac{x^2-9}{x-3}$ against the true open hole at $(3, 6)$; M2: inspect $\frac{ax^2+bx+c}{dx+e} = q(x) + \frac{r}{dx+e}$ quotient/remainder split; M3: compare dividing by $(x-4)$ (loses root!) vs. factoring $(x-4)(x-5)=0$. |
| `U4.M1` | `U4.S4` | **Discriminant & Slider Tangency Slicer (Offline Sim):** Sweep $k$ in $y = 2x^2 - 12x + k$ (and line–parabola system) while watching $b^2 - 4ac$ cross from $>0$ (2 dots) to $=0$ (1 tangent dot) to $<0$ (0 dots). |
| `U4.M2` | `U4.S6` | **Desmos Auto-Regression & Quadratic Table Builder (Offline Sim):** Enter 3 points into `(x1, y1)`, click Auto-Regression vs. custom vertex form `y1 ~ a(x1-h)^2 + k`, and read $a+b+c$ and $f(t)$. |
| `U5.M1` | `U5.S2` | **Function Shift & Reflection Comparator:** Toggle $f(x-h)+k$ and $-f(x)$ to track how reference point `(2, 5)`, vertex, and $y$-intercept move. |
| `U5.M2` | `U5.S4` | **Exponential Period Rewriter ($t/n$ vs. $nt$):** Slide period $n$ in $P(t) = 100(1.44)^{t/2}$ to watch equivalent 1-unit base $(1.44)^{1/2} = 1.20$ and table values match identically. |
| `U6.M1` | `U6.S4` | **Successive Percent Multiplier & Plug-In-100 Bar:** Chain `+25% then -20%` and *"a is 150% greater than b"* on a 100-unit visual bar to bust additive-percent illusions. |
| `U7.M1` | `U7.S1` | **Desmos `repeat(V, F)`, Mean-Tilde & Outlier Live Lab (Offline Sim):** Click dots to build `D = repeat(V, F)`, solve missing value via `mean([..., x1]) ~ M`, then drag an outlier to watch Mean/SD jump while Median holds steady. |
| `U7.M2` | `U7.S2` | **Spread, SD & Histogram Median-Bin Explorer:** Compare clustered vs. extreme datasets with identical means/ranges, shift all points by `+10` to prove SD stays frozen, and inspect binned histogram median rank intervals. |
| `U8.M1` | `U8.S4` | **Similar Right-Triangle Trig & Cofunction Swapper:** Scale a 3-4-5 right triangle by $k$ to prove trig invariance, then swap acute angles $x^\circ$ and $(90-x)^\circ$ to prove $\sin(x^\circ) = \cos(90^\circ - x^\circ)$. |
| `U9.M1` | `U9.S1` | **Desmos Circle Inspector (Offline Sim):** Type $x^2 + y^2 + Dx + Ey = F$, click top/bottom extrema dots to compute `midpoint(A,B)` and `distance(A,B)/2`, and compare against completing the square. |
| `U9.M2` | `U9.S3` | **2D/3D Scaling & Pyramid Slant-Height Lab:** Adjust scale factor $k$ on cylinder/cone/prism (all dimensions vs. radius-only) to watch $k / k^2 / k^3$ ratios update, plus toggle pyramid height $h$ vs. slant height $\ell$ right-triangle cross-section. |
| `U9.M3` | `U9.S4` | *(NEW)* **Desmos vs. By-Hand Pacing Stopwatch Lab:** Side-by-side execution clock comparing Desmos entry time vs. 3-second structural algebra across 6 Band 6–7 archetypes (Vieta, Parallel Ratio, Rational Hole, Integer Factor Count, Bracket Regression, List Identity) to reinforce the 2-Second Pre-Typing Check. |

---

## 4. Lesson Authoring Contract (Full + Lean Tiers) & 56-Skill Coverage Matrix

Every skill in `lessons/u0.ts`..`u9.ts` (authored using `String.raw` to eliminate `\\frac` escaping bugs and validated by Zod + Vitest) satisfies the canonical `LessonSchema` in one of two tiers (`lessonTier: "full" | "lean"`). SAT students mostly want one worked example per problem type, the trap, and the fast path, so the full format is reserved for the hardest skills.

### A. Full Tier (24 High-Trap Skills — the `errorDebugger` list below)
* `whyItMatters` (>= 35 words — notes Digital SAT frequency, Module 1 vs. Hard Module 2 ROI, and how Desmos hacks or 5-Step Word Deconstruction save time).
* `intuition` (>= 55 words — includes explicit **Desmos Hack vs. By-Hand Rule** block whenever applicable, mirroring official SAT Question Bank phrasing).
* `steps` (3–5 concise numbered playbook steps; explicit Bluebook Desmos keystrokes where Desmos applies; 5-Step Protocol where modeling applies).
* `examples` (>= 2: Example 1 `annotated` in authentic CB Question Bank phrasing showing both Algebraic & Desmos Hack paths where applicable; Example 2 `predict` with Predict-Before-Reveal).
* `traps` (>= 1 high-frequency SAT distractor with numeric counterexample proof).
* `refresherCard` (>= 3 crisp bullets).
* `errorDebugger` (required).

### B. Lean Tier (Remaining 32 Skills)
* `hook` (1–2 sentences: what the SAT asks and why it matters).
* `examples` (**one annotated worked example per problem archetype the generator emits**, in CB Question Bank phrasing, with Algebraic and Desmos paths where applicable).
* `traps` (>= 1 with numeric counterexample proof).
* `fastPath` (the quickest reliable route — exact Desmos keystrokes or the by-hand shortcut — plus when to use it).
* `refresherCard` (>= 3 crisp bullets).

### C. Coverage Rules (Both Tiers)
* **Teach at First Use (via Hack Cards):** A lesson whose skill lists a stage in `teachesHacks[]` (`03` §1A) must embed that stage's Hack Card (`hackCardRef`) at the point of use (in `steps` for Full, in `fastPath` for Lean) instead of re-authoring the keystrokes. The card is the single source of truth; later lessons reference it in one line, and the app inserts the card automatically for any skill whose `requiresHacks[]` includes an unseen stage.
* **Guard Rails With Hacks:** The H4 lesson (`U0.S4`) includes the hole guard; the H6 lesson (`U1.S1`) includes the residual check and domain braces (H10b); the H14a lesson (`U8.S4`) notes the Degrees default.
* **Function-Notation Primer:** The `U1.S3` lesson includes a primer (output meaning, `f(a) = b` as a point, evaluation) linked to `REF.FUNC_NOTATION`.
* **Mandatory Visual/Interactive Anchor on 100% of Skills:** Every skill has either a registered `microLabId` (**22 skills**) OR a populated `contrastCard` (**34 skills**).
* **Targeted `errorDebugger` (24 High-Trap Skills = Full Tier):** `U0.S2`, `U0.S5`, `U1.S1`, `U1.S2`, `U1.S4`, `U1.S6`, `U2.S1`, `U2.S3`, `U3.S1`, `U3.S3`, `U3.S4`, `U3.S7`, `U4.S2`, `U4.S3`, `U4.S4`, `U4.S8`, `U5.S2`, `U5.S4`, `U6.S2`, `U6.S3`, `U6.S4`, `U7.S4`, `U8.S4`, `U9.S1`.
* **Targeted `hasWordScaffold: true` (16 Modeling Skills):** `U0.S5`, `U1.S1`, `U1.S3`, `U2.S2`, `U2.S4`, `U5.S3`, `U5.S6`, `U6.S1`, `U6.S2`, `U6.S3`, `U6.S4`, `U6.S5`, `U7.S1`, `U7.S3`, `U7.S4`, `U9.S3`.
* **Targeted `fadedSteps` Worked Examples (24 Skills):** All 16 `hasWordScaffold: true` skills PLUS 8 multi-step Band 5–7 skills (`U3.S4`, `U3.S7`, `U4.S4`, `U4.S8`, `U5.S4`, `U8.S2`, `U9.S1`, `U9.S3`).
* **Copy Hygiene:** Independent-study tone only; zero copied CB/PrepPros problems; zero banned classroom jargon (`remediation`, `teacher mode`, `class readiness`, `period 1`).

### D. Hack Cards (`courses/sat-math/hacks.ts`, v2.0.5)
* **15 hacks / 20 stages** (`H1`, `H2`, `H3a–c`, `H4`, `H5`, `H6`, `H7`, `H8`, `H9a–b`, `H10a–b`, `H11`, `H12`, `H13`, `H14a–b`, `H15`) per the map in `03` §1A.
* Each card: title, when-to-use line, 3–5 numbered exact Bluebook keystrokes, one worked example in CB phrasing (with the by-hand path alongside), one **guard rail** (trap id), **2 check items** (cold-pass marks the stage seen), `firstSkill`, `verifiedOn`, `verifiedBuild`.
* Time cap 3 minutes, no Micro-Lab required; Offline `sat-desmos-sim` renders the demo where applicable.
* **Time Budget & Labs:** Micro-Labs are optional below `labsOptionalBelowWeeks: 6` (`01` §9); their mission content is unchanged.
