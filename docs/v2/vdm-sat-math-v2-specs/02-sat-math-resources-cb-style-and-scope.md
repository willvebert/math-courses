# Digital SAT Math Resources, Desmos Hacks Taxonomy, CB Style Mirroring & Scope (`02-sat-math-resources-cb-style-and-scope.md`)

**Cartridge:** `courses/sat-math/` (`syncPrefix: "SATM"`, SAT v2.0.5 · Platform Core v2.0.4)  
**Exam Alignment:** College Board Digital SAT Math (Bluebook Adaptive Format — 2025/2026 Specifications)  
**Role:** Authoritative resource inventory, copyright firewall, 15-technique Bluebook Desmos Tips/Tricks/Hacks taxonomy, College Board SAT Question Bank Style & Structure Mirroring Contract, and reconciled 10-unit (56-skill) scope.

---

## 1. Resource Inventory & Strict Copyright Firewall

### A. Private Vebert Does Math Reference Library (Offline Calibration Only)
Audited from Google Drive (`SAT-ACT/SAT/` and `Vebert_Practice_Site_v34.6.13/`):
1. **PrepPros Complete Guide to Digital SAT Math & Chapter Extracts (Ch. 1–30):** Benchmark for test-taking tactics (Ch. 1 Backsolving, Ch. 2 Plugging In, Ch. 3 Equivalent Expressions, Ch. 4 Desmos Hacks, Ch. 18 Interpreting Lines, Ch. 30 Word Problems), the 4-Level Score-Band System (Level 1 Core Fundamentals -> Level 4 Expert 740–800 Differentiators), and visual trap patterns.
2. **`Vebert_Practice_Site_v34.6.13/` (Live Practice App Engineering Patterns):**
   * Bluebook Desmos `<iframe>` drawer (`https://www.desmos.com/testing/collegeboard/graphing`).
   * Bluebook SPR Grid-In grader rules (`qa_v32_4_27_sat_grid.mjs`, `SAT_Table_Sweep_v32_3_Report.md`): 5-char positive / 6-char negative limit (`-.3266` valid), exact rational equivalence, maximal-precision rounding & truncation (`.6666`, `.6667`, `0.666`, `0.667` for `2/3`), rejection of commas/`$`/`%`/mixed numbers.
   * Official Reference Sheet spec (`flat-practice-reference.png`).
   * 7-Band Difficulty Calibration & Adaptive EAP Model (`sat-catalog.json`, `SAT_SCORING_AND_BLUEBOOK_IDS.md`): 1,924 SAT Math items mapped across 4 domains, 19 CB skill tags, and 7 difficulty bands (Easy 1–3, Medium 4–5, Hard 6–7), with Module 1 -> Module 2 routing threshold around scaled `510` Math.
3. **SAT Question Bank PDFs, MathBook 2.0, Actual Tests, SAT Prep Black Book, Commercial Guides:** Used strictly offline to calibrate authentic College Board sentence structures, variable/constant phrasing, distractor grids, and Hard Module 2 archetypes.

### B. Public Open Educational Resources (OER) & Official Specs
* **College Board Digital SAT Suite Math Specifications (Public, 2025/2026):** 4 domains (~35% / ~35% / ~15% / ~15%), 44 questions / 70 minutes (22 Qs / 35 min per module; 20 operational + 2 pretest per module), Bluebook calculator & SPR rules, and the **August 2025 CAS handheld calculator ban** (making Bluebook Desmos mastery essential).
* **OpenStax *Algebra and Trigonometry 2e* & *Introductory Statistics 2e* (CC BY 4.0):** Underlying conceptual definitions and mathematical exposition.

### C. Strict Copyright Firewall
* **Zero copied stems, numbers, diagrams, or passages** from College Board Bluebook tests, the SAT Question Bank, PrepPros, MathBook 2.0, Kaplan, or Princeton Review may enter `courses/sat-math/`.
* Every single problem in `courses/sat-math/generators/` is **100% original and procedurally generated** via deterministic Mulberry32 PRNG — deliberately mirroring the structure, register, and linguistic patterns of the official SAT Question Bank using freshly synthesized parameters and original contexts.

---

## 2. Digital SAT Math Exam Blueprint (2025/2026 Bluebook Spec)

| Exam Dimension | Official Digital SAT Math Spec | v2 Cartridge Implementation (`courses/sat-math/`) |
| :--- | :--- | :--- |
| **Structure & Timing** | 44 questions in 70 min: Module 1 (22 Qs, 35 min) + Module 2 (22 Qs, 35 min) (~1:35/Q) | Unit checks paced at ~1:30/Q (+ 3 automatic FSRS spiral items on U2–U9); `MOD1A`, `MOD2H`, and 3 full adaptive 66-item-pool mocks (`MOCK1`, `MOCK2`, `FINAL`) |
| **Scored vs. Pretest** | 20 operational + 2 unscored pretest per module (40 scored total) | Trains calm two-pass pacing so one brutal pretest item never derails a module; mock estimator scores all 44 displayed items transparently |
| **Question Formats** | ~75% 4-choice MCQ (A–D, numeric choices ordered ascending) + ~25% SPR (5 chars pos / 6 chars neg) | Interactive Study/Exam/Print mirror exact ~75% MCQ / ~25% SPR split with ascending numeric choices & `SATGridVal` Bluebook grader |
| **Calculator Policy** | Built-in Bluebook Desmos Graphing Calculator on 100% of items (CAS handhelds banned Aug 2025) | `defaultTools: ["graphing-calc"]` + resizable Desmos `<iframe>` + Practice-only `Tips & Tricks` tab + offline DEG scientific fallback; **Mode-Driven Drill Mode (`surface: "drill"`) strictly enforces No-Calculator** on desktop & mobile; optional desktop/tablet **Desmos Sprint (`surface: "sprint"`)** rehearses real Desmos typing on CB-realistic numbers under a clock (Tips & Tricks hidden) |
| **Reference Sheet** | Built-in geometry/volume/special-right formula sheet + 3 facts ($360^\circ$, $2\pi$ rad, $180^\circ$) | Rendered via toggleable floating Reference Sheet drawer (`sat-ref-card`) in Study/Exam and printed on Mock Exam covers; lessons contrast *Provided* vs. *Must-Memorize* formulas |
| **4 Official Domains** | **Algebra** (~35%, 13–15 Qs) · **Advanced Math** (~35%, 13–15 Qs) · **PSDA** (~15%, 5–7 Qs) · **Geometry & Trig** (~15%, 5–7 Qs) | Direct 1:1 mapping into Units 1–9 + Unit 0 Playbook, Desmos Hacks & 5-Step Word-Problem Deconstruction |

---

## 3. Expanded Bluebook Desmos Mastery Taxonomy (15 Tips, Tricks & Hacks)

Desmos is taught **at first use**: the core hacks (H1–H4) in `U0.S4`, and every other hack in the lesson of the first skill that uses it (marked **(first)** below). Hacks with more than one teaching moment are split into lettered **stages** (`H3a/b/c`, `H9a/b`, `H10a/b`, `H14a/b`; 20 stages in all). Each stage ships as a ≤3-minute **Hack Card** (`hacks.ts`) that the app inserts automatically before any skill that requires a stage the student has not seen, so Test-Out, DIAG, parallel tracks and plan reordering never skip a hack (full map: `03` §1A). Each is rehearsed in the offline Desmos simulator Micro-Labs, reinforced in later lessons, reviewed together in the `U9.S4` capstone, and retained via FSRS. The in-drawer `desmosGuides[]` reference always shows all 15:

| # | Desmos Tip / Trick / Hack | Exact Bluebook Syntax & Speed Move | Primary Skills |
| :--- | :--- | :--- | :--- |
| **H1** | **Variable-Swap 1-Var Solver & Fraction Toggle** | Replace `p, t, n, a -> x`; type `LHS = RHS` (vertical line) or `y = LHS` & `y = RHS`, click gray intersection dot, tap the **fraction button** (`a/b`). | `U0.S4`, `U1.S1`, `U1.S6`, `U3.S4` |
| **H2** | **Implicit Standard-Form & Nonlinear Systems** | Type `Ax + By = C` and `y - 5x = 4x^2 - 7` verbatim (never isolate `y`); click gray intersection dots; use **Home / Zoom Fit** and keyboard shortcuts (`Ctrl+Alt+T`, `^`, `/`, `~`, `sqrt`, `abs`, `Ctrl+Z`). | `U0.S4`, `U2.S1`, `U4.S5` |
| **H3** | **Function Define (`f(x)`) + Gear-Icon Table Scanner** | Define `f(x) = ...` and `g(x) = ...`; evaluate `f(g(3))` or `p(c)` directly; click **Gear -> Convert to Table** to scan consecutive integers ("first integer $x$ where $f(x) > 50$"). | `U0.S4` (**H3a**: Gear -> Table), `U3.S6` (**H3b**: define + `p(c)`), `U5.S1` (**H3c**: `f(x1)` backsolve + composition), `U5.S2` |
| **H4** | **Equivalent-Expression Overlap & Choice Point-Plotting** | Graph `y = [original]` and `y = [choice]` (rename variables to `x`) — identical curves prove equivalence (guard rail taught with H4 in `U0.S4`: matching curves can still hide an excluded-denominator hole; full treatment in `U3.S7`); plot choice points `(a, b)` onto inequality/line graphs. | `U0.S4`, `U1.S5`, `U2.S4`, `U3.S2` |
| **H5** | **One-Click Auto-Regression & Custom Form Regression (`~`)** | Enter table `(x1, y1)` (`Ctrl+Alt+T`) and click **Add Regression** (2 pts -> line, 3 pts -> parabola), OR type custom form `y1 ~ a(x1-h)^2 + k` or `y1 ~ a*b^{x1} + c` (verify $R^2 = 1$). | `U1.S2` (first), `U4.S6`, `U5.S5`, `U7.S3` |
| **H6** | **The Tilde Direct-Solve Hack (`LHS(x1) ~ RHS(x1)`)** | When an ugly 1-var equation's intersection is off-screen ($x = 4800$), replace `x` with `x1` and `=` with `~` (`3(x1-4)/5 + 7 ~ 2x1 - 1`) — Desmos outputs `x1 = ...` with **zero zooming**! Add `{x1 > 0}` for positive root (domain braces, stage **H10b**, first taught here). Always check residuals: `~` on an impossible equation still returns numbers (Trap T5). | `U1.S1` (first), `U3.S3`, `U4.S1` |
| **H7** | **List-Identity Constant Hack (`x1 = [1...10]`)** | For *"true for all values of $x$"* identities with unknown constants $a, b, c$, define `x1 = [1...10]` (obeying domain limits like $x > 4 \implies$ `x1 = [5...14]`), regress `LHS(x1) ~ RHS(x1)`, and verify exactness via `LHS(x1) - RHS(x1) = [0, 0, ...]`. | `U3.S2` (first), `U9.S4` |
| **H8** | **Bracket Multi-Equation Regression (`[L1, L2] ~ [R1, R2]`)** | Solve systems of 2–3 equations or multi-condition constant problems (`f(2)=7` and `f(5)=19`) in **one single line**: `[2x1 + 3y1, x1 - y1] ~ [12, 4]`. Zero graphing, zero zooming, works for any variable names! | `U2.S1` (first), `U4.S6`, `U9.S4` |
| **H9** | **Multi-Choice List Testing (`L = [A, B, C, D]`) & Slider Point-Lock** | Test all 4 numeric choices at once via `L = [2, 6, 14, 18]` and `f(L)`; for parametric choices `(r, 3 - 3r)`, add slider `r`, plot each choice point, and verify which dot rides the line for every slider value. | `U0.S3` (**H9a**: list testing), `U1.S4` (**H9b**: slider point-lock), `U3.S2` |
| **H10** | **Slider Sweeps & Context Domain Braces (`{x >= 0}`)** | Add slider `k`, customize bounds/step, and sweep to parallel lines (0 solutions), overlap ($\infty$ solutions), or tangency (1 solution); append `{x >= 0}` for valid context roots. | `U1.S4` (**H10a**: sliders), `U1.S1` (**H10b**: domain braces, taught with H6), `U2.S3`, `U4.S4`, `U5.S6` (braces reinforced) |
| **H11** | **Implicit Circle Hack + `midpoint(A, B)` / `distance(A, B)/2`** | Type `x^2 + y^2 + Dx + Ey = F` verbatim; click top/bottom extrema dots `A, B`, then compute `midpoint(A, B)` for center and `distance(A, B)/2` for radius. | `U9.S1` (first) |
| **H12** | **List Stats, `repeat(V, F)` & Mean-Missing-Value Tilde Hack** | Define `L = [...]`, run `mean(L)`, `median(L)`, `stats(L)`, `stdev(L)` vs. `stdevp(L)`, `total(L)`, `boxplot(L)`, `dotplot(L)`; build frequency tables with `D = repeat(V, F)`; find missing value via `mean([12, 15, 19, x1]) ~ 16`. | `U7.S1` (first), `U7.S2` |
| **H13** | **Percent Sentences & Chained Multipliers** | Type `162% of 405`, solve reverse percents via `p% of 80 ~ 52` or `80% of x1 ~ 720`, and chain `(1.25)(0.80)` on one clean line. | `U6.S3` (first), `U6.S4` |
| **H14** | **DEG vs. RAD Wrench Gate & Trig Cofunction Probe** | Bluebook Desmos can open in **Degrees** or **Radians** — check the wrench before radian trig; verify cofunction identities (`cos(2x) = sin(90 - 2x)`) by setting `x = 17`. | `U8.S4` (**H14a**: cofunction probe; Bluebook defaults to Degrees, so degree trig is safe here), `U8.S5` (**H14b**: DEG/RAD wrench), `U9.S4` |
| **H15** | **Triage Gate: When to Put Desmos Down (2-Second Pre-Typing Check)** | Instant recognition of prompts faster or safer by hand: Vieta `-b/a` & `c/a`, parallel ratio `a1/a2 = b1/b2`, literal *"in terms of"*, rational holes (`U3.S7`), integer-constraint factor counting (`U4.S8`), scope of inference, and exact radical forms. | `U2.S5` (first: triage gate), `U3.S5`, `U3.S7`, `U4.S3`, `U4.S7`, `U4.S8`, `U7.S5`, `U9.S4` (capstone) |

---

## 4. Official SAT Question Bank Style & Structure Mirroring Contract

Every procedurally generated item in `courses/sat-math/generators/` MUST mirror the authentic structure, phrasing, formatting, and distractor architecture of the College Board Digital SAT Question Bank (while remaining 100% original under the copyright firewall):

1. **Authentic College Board Stem Templates (Neutral Academic Register):**
   * **Displayed Equation / System / Table First, Question Second:** Place equations, systems, tables, and figures cleanly above the prose stem (`promptLatex` / `stimulus` / `visual`), then reference them with exact CB phrasing: *"The given equation..."*, *"In the given system of equations, $k$ is a constant..."*, *"The table shows three values of $x$ and their corresponding values of $f(x)$..."*.
   * **Explicit Constant & Domain Declarations:** Always declare constants and restrictions just like CB: *"where $a$, $b$, and $c$ are constants"*, *"where $p$ is a positive constant"*, *"for all values of $x$"*, *"for $x > 4$"*, *"in the $xy$-plane"*.
   * **Exact CB Prompt Archetypes:**
     * Interpretation: *"Which of the following is the best interpretation of the number $[c]$ in this context?"*
     * Equivalent Form Structure: *"Which of the following equivalent forms of the equation displays the [minimum value / $y$-intercept / $x$-intercepts] of $f$ as a constant or coefficient?"*
     * Literal Equations: *"The given equation relates the positive numbers $a$, $b$, and $c$. Which equation correctly expresses $a$ in terms of $b$ and $c$?"*
     * Target-Quantity Twists: *"What is the value of $3x - 2$?"*, *"What is the sum of the solutions to the given equation?"*, *"What is the positive solution to the given equation?"*, *"What is the greatest possible integer value of $k$?"*.
     * Data Comparison: *"Data set A consists of... Data set B is created by... Which of the following statements best compares the [mean / median / standard deviation] of data set A and data set B?"*.
     * Geometry Figures: *"In triangle $ABC$, the measure of angle $B$ is $90^\circ$..."*, paired with italic *"Note: Figure not drawn to scale."* whenever angles/lengths are intentionally distorted.
2. **Non-$x,y$ Variable Diversity:** Rotate realistic CB variables ($t, n, p, q, r, w, h, x, y, f(x), g(x), P(t)$) so students automatically practice Desmos variable-swapping.
3. **CB Choice Ordering & Parallel Distractor Grids (Vitest-Enforced):**
   * **Numeric MCQ choices MUST be sorted strictly ascending** (e.g., `-6, -2, 2, 6` or `1/3, 2/3, 3/2, 3`) via `sortNumericChoicesAsc()` so Backsolving starting at Choice B/C works authentically.
   * **Verbal/Interpretation MCQ choices MUST use parallel grammatical stems** built on a 2×2 misconception grid (e.g., `[Initial vs. Rate] × [Correct Unit vs. Unscaled Unit]`).
4. **Authentic Real-World Context Pool:** Crisp, 2–3 sentence CB-style academic contexts (ecology/botany, transit/shipping, manufacturing/materials, geology/weather, architecture/design, retail/finance, athletics, laboratory sampling) — never bloated stories and never classroom fluff.

---

## 5. Reconciled 10-Unit Scope at a Glance (56 Sub-Skills · 22 Labs · 11-Week Default)

| Unit | Title | Domain Track | Prereq Units | Exam Weight | Skills | Est. Days | Micro-Labs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **U0** | Digital SAT Playbook, Core Desmos & 5-Step Word-Problem Intro | `META` | `[]` (Open) | Core Meta | 5 | 3 | `U0.M1`–`U0.M3` |
| **U1** | Linear Equations, Functions, Inequalities & Absolute Value | `ALG` | `[]` (Open) | ~20% | 6 | 7 | `U1.M1`–`U1.M3` |
| **U2** | Systems of Linear Equations & Parameter Traps | `ALG` | `["U1"]` | ~15% | 5* | 5 | `U2.M1`, `U2.M2` |
| **U3** | Equivalent Expressions, Exponents, Radicals, Polynomials & Rationals | `ADV` | `[]` (Open) | ~12% | 7 | 7 | `U3.M1`–`U3.M3` |
| **U4** | Quadratics, Parabolas, Discriminants, Structure & Nonlinear Systems | `ADV` | `["U3"]` | ~13% | 8* | 8 | `U4.M1`, `U4.M2` |
| **U5** | Functions, Transformations & Exponential Models | `ADV` | `["U4"]` | ~10% | 6 | 5 | `U5.M1`, `U5.M2` |
| **U6** | Ratios, Rates, Unit Conversions & Percentages | `PSDA` | `[]` (Open) | ~7% | 5 | 4 | `U6.M1` |
| **U7** | Data Distributions, Desmos Stats, Probability & Inference | `PSDA` | `["U6"]` | ~8% | 5 | 5 | `U7.M1`, `U7.M2` |
| **U8** | Lines, Angles, Triangles & Trigonometry | `GEO` | `[]` (Open) | ~8% | 5 | 5 | `U8.M1` |
| **U9** | Circles, Area, Volume & Hard Module 2 Synthesis | `GEO` | `["U8"]` | ~7% | 4* | 4 | `U9.M1`–`U9.M3` |
| **Total** | **10 Units · 56 Sub-Skills** | **4 Parallel Tracks + Meta** | **DAG** | **100%** | **56** | **53** | **22 Labs** |

*Includes 3 strategy triage skills (`U2.S5`, `U4.S7`, `U9.S4`). **v2.0.5:** 3 of the 56 skills (`U3.S7`, `U4.S8`, `U9.S4`) are `stretch`-tier and never block a unit gate; 6 easy skills are early-access (`03` §1A). The Test-Date Study Plan (`01` §8) compresses or expands this sequence to fit the weeks before each student's test.*
