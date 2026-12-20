### Digital SAT Math Resources, Desmos Hacks Taxonomy, Word-Problem Protocol & CB Style Guide (00b-sat-math-resources-and-scope.md)
**Cartridge:** `courses/sat-math/` (`syncPrefix: "SATM"`, mounted on Platform Core `/core/` v1.2.3)
**Exam Alignment:** College Board Digital SAT Math (Bluebook Adaptive Format — 2025/2026 Specifications)
**Role:** Authoritative resource inventory, copyright firewall, 15-technique Bluebook Desmos Tips/Tricks/Hacks taxonomy, 4-step Word-Problem Deconstruction Protocol, College Board SAT Question Bank Style & Structure Mirroring Contract, and 10-unit (56-skill) curriculum scope.

---

#### 1. Resource Inventory & Copyright Firewall

##### A. Private Vebert Does Math Reference Library (Offline Calibration Only)
Audited from Google Drive (`SAT-ACT/SAT/` and `Vebert_Practice_Site_v34.6.13/`):
1. **`PrepPros Complete Guide to Digital SAT Math.pdf` & Chapter Extracts (Ch. 1–30):**
   * Primary pedagogical benchmark for test-taking tactics (**Ch. 1 Backsolving**, **Ch. 2 Substitution / Plugging In**, **Ch. 3 Equivalent Expressions**, **Ch. 4 Desmos Hacks**, **Ch. 18 Interpreting Lines**, **Ch. 30 Word Problems**), the **4-Level Score-Band System** (Level 1 Core Fundamentals → Level 4 Expert 740–800 Differentiators), and high-trap visual patterns (axis-scale slope traps, *"Note: Figure not drawn to scale"*).
2. **`Vebert_Practice_Site_v34.6.13/` (Live Practice App Engineering Patterns):**
   * **Bluebook Desmos `<iframe>` Drawer (`#calc` / `#desmos-frame` → `https://www.desmos.com/testing/collegeboard/graphing`):** Zero-API-key floating resizable drawer standardized into Platform Core v1.2.3.
   * **Bluebook SPR Grid-In Grader Rules (`qa_v32_4_27_sat_grid.mjs`, `SAT_Table_Sweep_v32_3_Report.md`):** Verified 5-character positive / 6-character negative limit (`-.3266` valid), exact rational equivalence, maximal-precision rounding and truncation (`.6666`, `.6667`, `0.666`, `0.667` for `2/3`), rejection of commas/`$`/`%`/mixed numbers.
   * **Official Reference Sheet Spec (`flat-practice-reference.png`):** Exact geometry formulas and 3 angle/radian facts provided in Bluebook.
   * **7-Band Difficulty Calibration & Adaptive Model (`sat-catalog.json`, `SAT_SCORING_AND_BLUEBOOK_IDS.md`):** 1,924 SAT Math items mapped across 4 official domains, 19 College Board skill tags, and 7 difficulty bands (Easy 1–3, Medium 4–5, Hard 6–7), with Module 1 → Module 2 routing threshold around scaled ~510 Math and 20 operational + 2 pretest items per module.
3. **`SAT Question Bank PDFs/` (Algebra, Advanced Math, Problem-Solving & Data Analysis, Geometry & Trigonometry — By Topic & By Skill Level), `MathBook 2.0.pdf`, `Actual Tests/`, `SAT Prep Black Book.pdf`, & Commercial Guides (Kaplan, Princeton Review, For Dummies):**
   * Used strictly offline to calibrate **authentic College Board sentence structures, variable/constant phrasing, distractor grids, and Hard Module 2 archetypes**.

##### B. Public Open Educational Resources (OER) & Official Specs
* **College Board Digital SAT Suite Math Specifications (Public):** 4 domains (~35% / ~35% / ~15% / ~15%), Bluebook calculator & SPR formatting rules, and August 2025 CAS handheld calculator ban (making Bluebook Desmos mastery even more essential).
* **OpenStax *Algebra and Trigonometry 2e* & *Introductory Statistics 2e* (CC BY 4.0):** Underlying conceptual definitions and clean mathematical exposition.

##### C. Strict Copyright Firewall
* **Zero copied stems, numbers, diagrams, or passages** from College Board Bluebook tests, the SAT Question Bank, PrepPros, MathBook 2.0, Kaplan, or Princeton Review may enter `courses/sat-math/`.
* Every single problem in `courses/sat-math/engine.js` is **100% original and procedurally generated** via deterministic Mulberry32 PRNG — **deliberately mirroring the structure, register, and linguistic patterns of the official SAT Question Bank** (Section 5 below) using freshly synthesized parameters and original contexts.

---

#### 2. Digital SAT Math Exam Blueprint (2025/2026 Bluebook Spec)
| Exam Dimension | Official Digital SAT Math Spec | Cartridge Implementation (`courses/sat-math/`) |
| ------ | ------ | ------ |
| **Structure & Timing** | 44 questions in 70 min: Module 1 (22 Qs, 35 min) + Module 2 (22 Qs, 35 min) (~1:35/Q) | Unit checks paced at ~1:30/Q (+ 3 automatic v1.2.3 spiral items on U2–U9); 44-Q 2-module MOCK1 & FINAL + 22-Q Hard Module 2 Gauntlet (MOD2H) |
| **Scored vs. Pretest** | 20 operational + 2 unscored pretest per module (40 scored total) | Trains calm two-pass pacing so one brutal pretest item never derails a module |
| **Question Formats** | ~75% 4-choice MCQ (A–D, numeric choices ordered ascending) + ~25% SPR (5 chars pos / 6 chars neg) | Interactive desktop/print assessments mirror exact ~75% MCQ / ~25% SPR split with ascending numeric choices & `SATGridVal` Bluebook grader |
| **Calculator Policy** | Built-in Bluebook Desmos Graphing Calculator on 100% of items (CAS handhelds banned Aug 2025) | `defaultTools: ["graphing-calc"]` + `allowToolsInPractice: true` (resizable Desmos `<iframe>` + offline DEG scientific fallback); **Mobile `drill.html` enforces No-Calculator Rule** via mental math & Desmos-syntax/hack recognition |
| **Reference Sheet** | Built-in geometry/volume/special-right formula sheet + 3 facts ($360^\circ$, $2\pi$ rad, $180^\circ$) | Rendered inside `sat-ref-card` visual hook and printed on Mock Exam cover pages; lessons explicitly contrast *Provided* vs. *Must-Memorize* formulas |
| **4 Official Domains** | **Algebra** (~35%, 13–15 Qs) · **Advanced Math** (~35%, 13–15 Qs) · **Problem-Solving & Data Analysis** (~15%, 5–7 Qs) · **Geometry & Trigonometry** (~15%, 5–7 Qs) | Direct 1:1 mapping into Units 1–9 + Unit 0 Playbook, Desmos Hacks & Word-Problem Deconstruction |

---

#### 3. Expanded Bluebook Desmos Mastery Taxonomy (15 Tips, Tricks & Hacks)
Desmos is treated as a **first-class exam superpower**, taught explicitly in **three dedicated Unit 0 skills (`U0.S4`–`U0.S6`)**, rehearsed in **7 offline Desmos simulator Micro-Labs**, reinforced inside every applicable Unit 1–9 lesson, and spiraled continuously via v1.2.3's `[1, 2, 5, 7]` schedule (`includeUnit0InSpiral: true`):

| # | Desmos Tip / Trick / Hack | Exact Bluebook Syntax & Speed Move | Primary Skills |
| ------ | ------ | ------ | ------ |
| **H1** | **Variable-Swap 1-Var Solver & Fraction Toggle** | Replace `p, t, n, a -> x`; type `LHS = RHS` (vertical line) or `y = LHS` & `y = RHS`, click gray intersection dot, tap the **fraction button** (`a/b`) to convert decimals cleanly. | U0.S4, U1.S1, U1.S6, U3.S4 |
| **H2** | **Implicit Standard-Form & Nonlinear Systems** | Type `Ax + By = C` and `y - 5x = 4x^2 - 7` verbatim (never waste time isolating `y`); click gray intersection dots; use **Home / Zoom Fit** and keyboard shortcuts (`Ctrl+Alt+T`, `^`, `/`, `~`, `sqrt`, `abs`, `Ctrl+Z`). | U0.S4, U2.S1, U4.S5 |
| **H3** | **Function Define (`f(x)`) + Gear-Icon Table Scanner** | Define `f(x) = ...` and `g(x) = ...`; evaluate `f(g(3))` or `p(c)` directly; click **Gear → Convert to Table** to scan consecutive integers ("first integer $x$ where $f(x) > 50$"). | U0.S4, U3.S6, U5.S1, U5.S2 |
| **H4** | **Equivalent-Expression Overlap & Choice Point-Plotting** | Graph `y = [original]` and `y = [choice]` (rename variables to `x`) — identical curves prove equivalence; plot answer-choice points `(a, b)` directly onto inequality/line graphs to spot membership. | U0.S4, U1.S5, U2.S4, U3.S2 |
| **H5** | **One-Click Auto-Regression & Custom Form Regression (`~`)** | Enter table `(x1, y1)` (`Ctrl+Alt+T`) and click Bluebook's **Add Regression** icon (2 pts → line, 3 pts → parabola), OR type custom form `y1 ~ a(x1-h)^2 + k` or `y1 ~ a*b^{x1} + c` (verify `R^2 = 1` / Log Mode). | U0.S5, U4.S6, U5.S5, U7.S3 |
| **H6** | **The Tilde Direct-Solve Hack (`LHS(x1) ~ RHS(x1)`)** | When an ugly 1-var equation's intersection is off-screen (e.g., $x = 4800$), replace `x` with `x1` and `=` with `~` (`3(x1-4)/5 + 7 ~ 2x1 - 1`) — Desmos outputs `x1 = ...` directly with **zero zooming**! Add `{x1 > 0}` to force the positive root. | U0.S5, U1.S1, U3.S3, U4.S1 |
| **H7** | **List-Identity Constant Hack (`x1 = [1...10]`)** | For *"true for all values of $x$"* identities with unknown constants `a, b, c`, define `x1 = [1...10]` (obeying domain limits like $x > 4 \implies$ `x1 = [5...14]`), regress `LHS(x1) ~ RHS(x1)`, and verify exactness via `LHS(x1) - RHS(x1) = [0, 0, ...]`. | U0.S5, U3.S2, U9.S4 |
| **H8** | **Bracket Multi-Equation Regression (`[L1, L2] ~ [R1, R2]`)** | Solve systems of 2–3 equations or multi-condition constant problems (`f(2)=7` and `f(5)=19`, or 3 unknowns `a, b, c`) in **one single line**: `[2x1 + 3y1, x1 - y1] ~ [12, 4]`. Zero graphing, zero zooming, works for any variable names! | U0.S5, U2.S1, U4.S6, U9.S4 |
| **H9** | **Multi-Choice List Testing (`L = [A, B, C, D]`) & Slider Point-Lock** | Test all 4 numeric choices at once by putting them in a list `L = [2, 6, 14, 18]` and computing `f(L)`; for constant-parameter choices (`r`), add slider `r`, plot each choice as a point, and see which dot stays locked on the curve as `r` slides! | U0.S5, U0.S3, U3.S2 |
| **H10** | **Slider Sweeps & Context Domain Braces (`{x >= 0}`)** | Add a slider for `k`, customize bounds/step, and sweep to parallel lines (0 solutions), overlap (∞ solutions), or line–parabola tangency (1 solution); append `{x >= 0}` so projectile/cost graphs show only valid context roots. | U0.S6, U1.S4, U2.S3, U4.S4, U5.S6 |
| **H11** | **Implicit Circle Hack + `midpoint(A, B)` / `distance(A, B)/2`** | Type `x^2 + y^2 + Dx + Ey = F` verbatim (never complete the square); click top/bottom extrema dots `A, B`, then compute `midpoint(A, B)` for center and `distance(A, B)/2` for radius. | U0.S6, U9.S1 |
| **H12** | **List Stats, `repeat(V, F)` & Mean-Missing-Value Tilde Hack** | Define `L = [...]`, run `mean(L)`, `median(L)`, `stats(L)`, `stdev(L)` vs. `stdevp(L)`, `total(L)`, `boxplot(L)`, `dotplot(L)`; build frequency tables with `D = repeat(V, F)`; find a missing value in one line via `mean([12, 15, 19, x1]) ~ 16`! | U0.S6, U7.S1, U7.S2 |
| **H13** | **Percent Sentences & Chained Multipliers** | Type `162% of 405`, solve reverse percents via `p% of 80 ~ 52` or `80% of x1 ~ 720`, and chain successive changes `(1.25)(0.80)` on one clean line without rounding drift. | U0.S6, U6.S3, U6.S4 |
| **H14** | **DEG vs. RAD Wrench Gate & Trig Cofunction Probe** | Remember Bluebook Desmos resets to **Degrees** on every reload — check the wrench before radian trig; verify trig identities (`cos(2x) = sin(90 - 2x)`) by setting `x = 17` and comparing decimals. | U0.S6, U8.S4, U8.S5 |
| **H15** | **Triage Gate: When to Put Desmos Down** | Instant recognition of prompts faster or safer by hand: Vieta `-b/a` & `c/a`, parallel ratio `a1/a2 = b1/b2`, literal *"in terms of"*, statistical scope of inference, and exact radical forms. | U0.S6, U2.S5, U4.S7, U9.S4 |

---

#### 4. Explicit Word-Problem Deconstruction Protocol (`U0.S7` & 16 `hasWordScaffold` Skills)
Students rarely miss SAT word problems because of algebra—they miss them during **translation and target reading**. Every word-problem lesson and the dedicated **`U0.S7` Playbook + `U0.M4` Word-Problem X-Ray Micro-Lab** teach a single repeatable 4-step protocol (**T-U-M-S**):
1. **T — Target First:** Read the **final question sentence first** and lock in the exact target quantity and unit (*"in thousands of dollars"*, *"per hour"*, *"how many MORE red than blue"*, *"what is the value of $x + 5$?"*).
2. **U — Units & Anchor Inventory:** List every given number alongside its unit and tag its structural role:
   * **Fixed Anchor / Starting Value ($b$ or $a$):** *"initial"*, *"base fee"*, *"at $t = 0$"*, *"in 2015"*, *"down payment"*.
   * **Rate / Multiplier ($m$ or $1 \pm r$):** *"per"*, *"each"*, *"every $n$ years"* (`t/n`), *"$p\%$ greater than"* (`1 + p/100`), *"decreases by $p\%$"* (`1 - p/100`).
   * **Constraint Total ($C$):** *"total cost of $35$"*, *"at most 40 hours"* ($\le$), *"at least 120 tickets"* ($\ge$).
3. **M — Model & Phrase Translation Dictionary (`REF.WORD_TRANSLATE`):**
   * Explicitly contrast SAT's 6 highest-trap verbal pairs:
     1. *"$p\%$ **of** $x$"* (`0.01px`) vs. *"$p\%$ **greater than** $x$"* (`(1 + 0.01p)x`) vs. *"$p\%$ **less than** $x$"* (`(1 - 0.01p)x`).
     2. *"at least"* ($\ge$) vs. *"at most / no more than"* ($\le$) vs. *"more than / exceeds"* ($>$) vs. *"fewer than"* ($<$).
     3. *"every $n$ days"* (linear rate `k/n`, exponential exponent `t/n`) vs. *"$n$ times per day"* (linear `kn`, exponential `nt`).
     4. *"ratio of $a$ to $b$ is $3$ to $5$"* (part-to-part `3:5`, whole = `8` parts).
     5. *"increases by a constant amount"* (linear) vs. *"increases by a constant percent / doubles"* (exponential).
     6. *"in thousands"* / *"in minutes vs. hours"* / *"diameter vs. radius"* / *"square feet vs. square yards"* ($k^2$).
4. **S — Sanity Check & Escape Hatch:**
   * Test $t = 0$ and $t = 1$ (Plug-In-Points) directly against the story to eliminate 2–3 wrong equation choices in 10 seconds, or Backsolve Choice B/C when setting up an equation feels ambiguous. Always re-read Step 1's Target Lock before clicking Submit.

---

#### 5. Official SAT Question Bank Style & Structure Mirroring Contract
Whenever possible, every procedurally generated item in `courses/sat-math/engine.js` MUST mirror the **authentic structure, phrasing, formatting, and distractor architecture** of the College Board Digital SAT Question Bank (while keeping 100% original parameters and contexts under the copyright firewall):
1. **Authentic College Board Stem Templates (Neutral Academic Register):**
   * **Displayed Equation / System / Table First, Question Second:** Place equations, systems, tables, and figures cleanly above the prose stem (using `promptLatex` / `stimulus` / `svgData`), then reference them with exact CB phrasing: *"The given equation..."*, *"In the given system of equations, $k$ is a constant..."*, *"The table shows three values of $x$ and their corresponding values of $f(x)$..."*.
   * **Explicit Constant & Domain Declarations:** Always declare constants and restrictions just like CB: *"where $a$, $b$, and $c$ are constants"*, *"where $p$ is a positive constant"*, *"for all values of $x$"*, *"for $x > 4$"*, *"in the $xy$-plane"*.
   * **Exact CB Prompt Archetypes:**
     * Linear/Exponential Interpretation: *"Which of the following is the best interpretation of the number $[c]$ in this context?"*
     * Equivalent Form Structure: *"Which of the following equivalent forms of the equation displays the [minimum value / $y$-intercept / $x$-intercepts] of $f$ as a constant or coefficient?"*
     * Literal Equations: *"The given equation relates the positive numbers $a$, $b$, and $c$. Which equation correctly expresses $a$ in terms of $b$ and $c$?"*
     * Target-Quantity Twists: *"What is the value of $3x - 2$?"*, *"What is the sum of the solutions to the given equation?"*, *"What is the positive solution to the given equation?"*, *"What is the greatest possible integer value of $k$?"*.
     * Data Comparison: *"Data set A consists of... Data set B is created by... Which of the following statements best compares the [mean / median / standard deviation] of data set A and data set B?"*.
     * Geometry Figures: *"In triangle $ABC$, the measure of angle $B$ is $90^\circ$..."*, paired with italic *"Note: Figure not drawn to scale."* whenever angles/lengths are intentionally distorted.
2. **Non-`x,y` Variable Diversity:** Rotate realistic CB variables (`t, n, p, q, r, w, h, x, y, f(x), g(x), P(t)`) so students automatically practice Desmos variable-swapping.
3. **CB Choice Ordering & Parallel Distractor Grids:**
   * **Numeric MCQ choices MUST be sorted strictly ascending** (e.g., `-6, -2, 2, 6` or `1/3, 2/3, 3/2, 3`) so Backsolving (starting at B/C) mirrors real exam day.
   * **Verbal/Interpretation MCQ choices MUST use parallel grammatical stems** built on a 2×2 misconception grid (e.g., `[Initial vs. Rate] × [Correct Unit vs. Unscaled Unit]`).
4. **Authentic Real-World Context Pool:** Procedural generators draw from a curated pool of crisp, 2–3 sentence CB-style academic contexts (ecology/botany, transit/shipping, manufacturing/materials, geology/weather, architecture/design, retail/finance, athletics, laboratory sampling) — never bloated multi-paragraph stories and never cartoonish classroom fluff.

---

#### 6. Custom 10-Unit Scope at a Glance (56 Sub-Skills · 10 Weeks · 50 Study Days)
| Unit | Title | Official SAT Domain | Exam Weight | Skills | Days | Micro-Labs |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| **U0** | Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction | Cross-Domain / Strategy | Core Meta | 7* | 7 | U0.M1–U0.M4 |
| **U1** | Linear Equations, Functions, Inequalities & Absolute Value | Algebra | ~20% | 6 | 6 | U1.M1, U1.M2 |
| **U2** | Systems of Linear Equations & Parameter Traps | Algebra | ~15% | 5* | 5 | U2.M1, U2.M2 |
| **U3** | Equivalent Expressions, Exponents, Radicals & Polynomials | Advanced Math | ~12% | 6 | 6 | U3.M1, U3.M2 |
| **U4** | Quadratics, Parabolas, Discriminants & Nonlinear Systems | Advanced Math | ~13% | 7* | 7 | U4.M1, U4.M2 |
| **U5** | Functions, Transformations & Exponential Models | Advanced Math | ~10% | 6 | 5 | U5.M1, U5.M2 |
| **U6** | Ratios, Rates, Unit Conversions & Percentages | Problem-Solving & Data Analysis | ~7% | 5 | 4 | U6.M1 |
| **U7** | Data Distributions, Desmos Stats, Probability & Inference | Problem-Solving & Data Analysis | ~8% | 5 | 5 | U7.M1, U7.M2 |
| **U8** | Lines, Angles, Triangles & Trigonometry | Geometry & Trigonometry | ~8% | 5 | 5 | U8.M1 |
| **U9** | Circles, Area, Volume & Hard Module 2 Synthesis | Geometry & Trigonometry | ~7% | 4* | 4 | U9.M1, U9.M2 |
| **Total** | **10 Units · 56 Sub-Skills** | **100% of Digital SAT Math** | **100%** | **56** | **54** | **20 Labs** |

*Includes 4 WWC Rec. 3 `mobileMode: "strategy"` fast-path selector skills: `U0.S6`, `U2.S5`, `U4.S7`, and `U9.S4`.*
*Pacing: 46 instructional days + 8 diagnostic/sprint/mock-exam days = **54 study days (~10–11 weeks at 5 days/week, ~40 min/day)** — compressible to a 6-week intensive or expandable to a 16-week semester.*
