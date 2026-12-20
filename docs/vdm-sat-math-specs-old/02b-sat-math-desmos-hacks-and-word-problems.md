### Digital SAT Math — Desmos Tips, Tricks & Hacks Playbook + Explicit Word-Problem Deconstruction Spec (02b-sat-math-desmos-hacks-and-word-problems.md)
**Cartridge:** `courses/sat-math/` (`syncPrefix: "SATM"`, mounted on Platform Core `/core/` v1.2.4)
**Purpose:** Authoritative instructional, UI, and engine specification for (1) the dedicated **Desmos Tips, Tricks & Hacks** portion (`U0.S4`–`U0.S8`, `CourseConfig.desmosGuides[]`, and offline Desmos simulators) and (2) **Explicit 5-Step Word-Problem Deconstruction** (`U0.S9`, `U0.M4`, `REF.WORD_TRANSLATOR`, and upgraded `wordScaffold` payloads across 15 modeling skills).
**Depends On:** `00-platform-core-spec.md` (v1.2.4), `03-platform-data-contracts-and-schemas.md` (v1.3), `01-sat-math-architecture-prd.md`, `02-sat-math-curriculum-blueprint.md`

---

#### PART I — DESMOS TIPS, TRICKS & HACKS PLAYBOOK

##### 1. In-Drawer Quick Reference (`CourseConfig.desmosGuides[]` inside `#calc`)
Under Platform Core v1.2.4, opening the floating `#calc` Desmos drawer during **Lessons** or **Practice** displays a toggleable **Tips & Tricks** tab beside Reset Graph and Offline Calc (strictly **hidden** during timed/untimed Assessments & Mocks so test conditions match Bluebook). `courses/sat-math/course-config.js` populates `desmosGuides[]` with 5 scannable cheat-sheet panels:
1. **Keyboard Speed Shortcuts (Save 5–10 sec/question):**
   * `Ctrl+Alt+T` (or type `table`) → Insert data table (`x1, y1`)
   * `Shift+` `` ` `` (`~`) → Regression tilde (fit constants/models)
   * `/` → Stacked fraction · `^` → Exponent · `Ctrl+Z` / `Cmd+Z` → Undo
   * `sqrt`, `cbrt`, `nthroot(x, n)` → Roots · `abs(...)` or `|...|` → Absolute value
   * `<=`, `>=` → $\le$, $\ge$ · `pi` → $\pi$ · `{a <= x <= b}` → Domain/range restriction
   * **Zoom Fit** (magnifying glass beside table) & **Wrench Icon** (DEG vs. RAD, axis step/window)
   * **Fraction Toggle** (circle-fraction icon on the left of any decimal output line)
2. **Hack Pack 1 — Instant Solving & Graph Reading (`U0.S4`):**
   * **Any 1-Variable Equation:** Graph `y = LHS` and `y = RHS` (or type `LHS = RHS` directly for vertical solution lines), click the gray intersection dot(s), and read the **$x$-coordinate**.
   * **Non-$x$ Variable Swap:** Replace $p$, $t$, $n$, or $w$ with $x$ so Desmos solves for it instead of asking to add a slider.
   * **Implicit Systems (No Isolating $y$):** Type `3x - 5y = 14` and `y = 2x^2 - 7` *exactly as printed*; click all gray intersection dots (pan/zoom to ensure no second dot is off-screen).
   * **Quadratics & Polynomials:** Graph `y = f(x)`, click gray dots for **zeros ($x$-intercepts)**, **$y$-intercept**, and **vertex (min/max)**—remembering the max/min *value* is the **$y$-coordinate**, while *where* it occurs is the **$x$-coordinate**.
3. **Hack Pack 2 — Sliders, Constants & Infinite-Solution Tracing (`U0.S5`):**
   * **Unknown Constant $k$ Sweep:** Enter `kx + 4y = 12` and `6x + 8y = 15`, click **Add Slider `k`**, set bounds/step (e.g., integer step 1 or positive bounds `> 0`), and sweep until lines turn parallel (0 solutions), overlap (∞ solutions), or become tangent to a parabola (1 intersection).
   * **Parametric Infinite-Solution Answer Choices (`r`):** When choices look like `(r, 3 - 3r)`, graph the system and plot each choice as a point `(r, 3 - 3r)` with slider `r` — the correct choice rides directly along the graphed line for every slider value.
   * **Free-Constant Test Values:** When a prompt gives inequalities like $a > b > 87$ with no exact values, set explicit compliant sliders (`b = 88`, `a = 89`), evaluate the target expression, and confirm invariance with a second pair (`b = 90`, `a = 95`).
4. **Hack Pack 3 — Regression Power Hacks with `~` (`U0.S6`):**
   * **Table Regressions (`x1, y1`):**
     * Linear: `y1 ~ m*x1 + b`
     * Quadratic (Standard / Vertex): `y1 ~ a*x1^2 + b*x1 + c` or `y1 ~ a*(x1 - h)^2 + k`
     * Exponential (Base / Shifted): `y1 ~ a*b^{x1}` or `y1 ~ a*b^{x1} + c`
     * Circle from 3+ Points: `(x1 - h)^2 + (y1 - k)^2 ~ r^2`
   * **No-Table Custom Constant Regression (Hard Module 2 Weapon):**
     * Single fact (`f(4) = 16` with `f(x) = (p-3)x + (2p+4)`): type `16 ~ (p-3)*4 + (2p+4)` → Desmos solves `p` instantly.
     * Multi-equation system for non-$x,y$ constants (`2a + b = 11` and `3a - b = 4`): type `[2a + b, 3a - b] ~ [11, 4]` → Desmos outputs exact `a` and `b` in one line.
   * **List-Identity Regression (`x1 = [1...10]`):**
     * For *"equivalent for all $x$"* constant problems like $(ax+3)(2x-b) = 6x^2 + cx - 15$:
       1. Type `x1 = [1...10]` (shift list to `[5...15]` if a denominator vanishes at a small integer).
       2. Type `(a*x1 + 3)(2*x1 - b) ~ 6*x1^2 + c*x1 - 15`.
       3. **Mandatory Exactness Check:** Type `LHS(x1) - RHS(x1)` (or check `e1` / `R^2 = 1`) — every entry must equal `0` to confirm an exact identity rather than a least-squares approximation.
5. **Hack Pack 4 — Hidden Utilities: Table Backsolving, Braces, Percents, Stats & Circles (`U0.S7`):**
   * **Instant Table Backsolving (`f(x1)`):** Define `f(x) = ...`, create a table of prompt $x$-values in `x1`, and change the second column header to `f(x1)` to auto-fill all outputs.
   * **Function Composition & Factor/Remainder Test:** Define `f(x)` and `g(x)`, type `f(g(2))`; test whether `(ax - b)` is a factor of `p(x)` by typing `p(b/a)` (`0` = factor; non-zero = exact remainder!).
   * **Inequality Overlap & Domain Braces `{}`:** Type both inequalities directly and plot candidate choices `(a, b)` to check shaded overlap vs. dashed boundary. Restrict word-problem domains with `{0 <= x <= 20}`.
   * **Percent Sentences:** Type `162% of 405` directly, or `p% of 80 ~ 52` for reverse-percent solving.
   * **List & Frequency-Table Statistics:** `L = [4, 7, 7, 10, 15]` → `mean(L)`, `median(L)`, `stdev(L)`, `stdevp(L)`, `stats(L)`, `total(L)`, `boxplot(L)`, `dotplot(L)`. For a frequency table with values `V = [1, 2, 3]` and counts `F = [4, 7, 2]`, type `D = repeat(V, F)` and call `mean(D)`, `median(D)`, `stdev(D)`!
   * **Implicit Circle Extrema + `midpoint` / `distance`:** Type `x^2 + y^2 - 6x + 8y + 9 = 0` directly; click top and bottom extrema points `A` and `B`, then compute `midpoint(A, B)` for center and `distance(A, B)/2` for radius.

##### 2. The 6 Desmos Traps & "When to Put Desmos Down" Decision Matrix (`U0.S8`)
Explicitly drilled in `U0.S8` (`mobileMode: "strategy"`):
| # | Desmos Trap | Why Students Lose Points | Counter-Habit Taught |
| ------ | ------ | ------ | ------ |
| **T1** | **DEG / RAD Wrench Reset** | Bluebook Desmos resets to **Degrees** on every reload; radian trig returns wrong decimals. | Check wrench icon before typing `sin`, `cos`, or `tan`. |
| **T2** | **Hidden Off-Screen Intersections** | Default `[-10, 10]` window hides large-coordinate roots or a 2nd line–parabola intersection. | Zoom out or check degree (quadratics/circles can have **2** intersections!). |
| **T3** | **Non-$x$ Slider Hijack** | Typing `3p + 7 = 19` creates a slider `p = 1` instead of solving. | Rename single solve-for variable to `x` (or use `~` regression: `3p + 7 ~ 19`). |
| **T4** | **Fake Equivalence Match** | Two expressions look identical at `x = 0` or `x = 1`, or share a hidden denominator restriction / second variable. | Pan across multiple quadrants + check excluded denominator values algebraically. |
| **T5** | **Least-Squares Fake Fit** | Running `~` on an impossible constant equation still returns approximate numbers! | Always inspect residuals (`LHS - RHS = 0` for all entries, `R^2 = 1`). |
| **T6** | **Slow-Calculator Time Sink** | Typing a clean 3-second mental shortcut into Desmos burns 45 seconds. | Put Desmos down for: Vieta `-b/a`, parallel ratio `a1/a2 = b1/b2`, cofunction `sin x = cos(90-x)`, literal "in terms of", and scope-of-inference stats. |

---

#### PART II — EXPLICIT 5-STEP WORD-PROBLEM DECONSTRUCTION SYSTEM

##### 1. Why Students Struggle & The 5-Step Protocol ("Strip → Tag → Anchor → Translate → Check")
Most word-problem errors on the Digital SAT (and in Algebra 1 / ACT Math) are **reading-structure errors**, not algebra errors: students grab the first two numbers they see, misidentify the rate vs. fixed fee, miss unit shifts (*thousands*, *minutes vs. hours*, *percent greater than*), or solve for $x$ when the question asks for $3x + 2$ or *"for 4 items without tax"*.

Every modeling lesson (`U0.S9` + all 15 `hasWordScaffold: true` skills) teaches and drills the exact same **5-Step Deconstruction Protocol**—mirrored interactively in Platform Core v1.2.4's upgraded `word-scaffold` accordion:

| Step | Action Name | Explicit Student Move | Concrete Example (*Kayak & Bacteria / Burger Traps*) |
| ------ | ------ | ------ | ------ |
| **1** | **Strip & Target First** | Read the **final sentence first** (before the story!). Box the exact **target quantity** and **target units**; mentally gray out story fluff (names, cities, background lore). | *"What would be the cost **without sales tax** if Jason bought **4 burgers**?"* → Target = `4 × unit_price` (NOT 5, NOT with tax!). |
| **2** | **Tag Roles & Units** | Walk sentence by sentence and sort every number into 5 color-coded buckets: **Start/Fixed (`b`)**, **Rate/Per-Unit (`m`)**, **Multiplier/Percent (`1±r`)**, **Total/Constraint (`=, <=, >=`)**, or **Unit Trap / Fluff**. | `P(x) = 12.5 + 0.5x`, $P$ in **thousands of bacteria**, $x$ in **weeks** → Rate `0.5` is tagged **Unit Trap**: `0.5 × 1,000 = 500` bacteria/week! |
| **3** | **Variable + Concrete Anchor ("Test 1 or 2")** | Write down what each variable stands for **with units**. Before writing algebra, test **1 concrete number** (e.g., 2 hours or `$100` start) using plain arithmetic to expose the exact operation! | *"If 1 copy has `10` pages at `$0.02`/page plus `$2.45` cover: `2.45 + 0.02(10)`"* → instantly locks `2.45 + 0.02x` instead of `2.45x + 0.02`. |
| **4** | **Clause-by-Clause Translation** | Turn **one English sentence into one math clause** using the Translation Matrix below—watching especially for **reversed English order** ("5 less than twice x" → `2x - 5`, NEVER `5 - 2x`). | *"At most 40 total tickets"* → `a + c <= 40`; *"Adult tickets ($12) and child tickets ($7) raise at least $350"* → `12a + 7c >= 350`. |
| **5** | **Solve + Target/Unit Sanity Gate** | Solve via Algebra or Desmos, then run a 3-second gate before submitting: **(a)** Did I answer Step 1's exact target? **(b)** Do units match? **(c)** Does size/sign make physical sense (`t >= 0`, sale price < original)? | If `x = 12` hours, check `12(12) + 35 = 179` dollars matches the prompt total; verify prompt didn't ask for `x + 2` or minutes. |

##### 2. Master English-to-Math Translation Matrix (`REF.WORD_TRANSLATOR`)
Bundled into `Engine.getRefresher("REF.WORD_TRANSLATOR")` and printed inside Unit 0 Guided Notes:

| English Phrase / Structure | Exact Mathematical Translation | High-Frequency SAT Trap to Flag |
| ------ | ------ | ------ |
| "is", "was", "equals", "gives", "total of" | $=$ | Separating subject and verb cleanly splits LHS from RHS. |
| "$k$ more than $x$" / "increased by $k$" | $x + k$ | Additive, not multiplicative ("$k$ times" is $kx$). |
| "$k$ less than $x$" / "$k$ fewer than $x$" | $x - k$ | **English-order flip:** NEVER write $k - x$! |
| "at least $N$" / "no less than $N$" / "minimum of $N$" | $\ge N$ | "At least" sounds small, so students flip to $\le$ — test `N + 1` to confirm! |
| "at most $N$" / "no more than $N$" / "maximum of $N$" / "budget of $N$" | $\le N$ | "At most" caps from above — test `N - 1` to confirm! |
| "per", "each", "every", "for every additional 1" | Slope $m$ (multiply by unit variable) | Watch scaled units ("for every 5 minutes" → divide rate by 5, or exponent $t/5$). |
| "initial", "base fee", "starting", "flat", "in 2010 (when t=0)" | $y$-intercept $b$ (linear) or $a$ (exponential) | For shifted exponentials $a\cdot b^x + c$, initial value at $x=0$ is $a + c$. |
| "$p\%$ of $x$" | $\frac{p}{100} x$ | Contrast sharply with "$p\%$ greater than" below! |
| "$p\%$ greater than $x$" / "increased by $p\%$" | $(1 + \frac{p}{100}) x$ | "200% greater than x" = $3x$, NOT $2x$! |
| "$p\%$ less than $x$" / "decreased by $p\%$" / "$p\%$ off" | $(1 - \frac{p}{100}) x$ | Reverse original price = divide by $(1 - p/100)$, never multiply by $(1 + p/100)$. |
| "doubles every $n$ hours" / "loses $r\%$ every $n$ years" | $a(2)^{t/n}$ / $a(1-r)^{t/n}$ | Test $t = n$ (must apply multiplier once) and $t = 0$ (must give $a$). |
| "how many times as large as" / "ratio of $A$ to $B$" | $\frac{\text{New}}{\text{Old}}$ / $\frac{A}{B}$ | Distinguish part-to-part ($A:B$) from part-to-whole ($A:(A+B)$). |
| "given that [condition B]" (two-way table) | Denominator = **Row/Col B total only** | Never divide by the grand total on a conditional "given" / "among" prompt! |

##### 3. Six Digital SAT Word-Problem Archetypes Taught Explicitly
Every archetype receives a worked deconstruction template in `U0.S9` and reappears across Units 1–9 with upgraded `wordScaffold` interactive support:
1. **Linear Rate + Fixed Fee & Unit-Scaling Traps** (`U1.S3`, `U1.S5`) — separating $m$ vs. $b$, catching "thousands"/"hundreds" scale shifts and "at least / at most" bounds.
2. **Two-Constraint Systems (Count + Value / Mixture)** (`U2.S2`, `U2.S4`) — building Equation 1 (quantity/count) and Equation 2 (dollars/concentration/weight), then handing straight to Desmos.
3. **Exponential Growth/Decay & Time-Period Traps** (`U5.S3`, `U5.S4`, `U5.S6`) — distinguishing additive linear vs. multiplicative percent change, testing $t = 0$ and $t = n$ to lock $t/n$ vs. $nt$, and enforcing context domains ($t \ge 0$).
4. **Percent Chains, Reverse Percents & Multi-Variable Ratios** (`U6.S1`–`U6.S5`) — anchoring base quantity at 100, catching "of" vs. "greater than", squaring/cubing unit conversion factors, and computing total distance / total time.
5. **Scatterplots, Two-Way Tables & Statistical Wording** (`U7.S3`, `U7.S4`, `U7.S5`) — separating "actual vs. predicted" residuals, isolating "given that / among" conditional denominators, and distinguishing "randomly selected" vs. "randomly assigned".
6. **Geometry, Density & 2D/3D Scaling Word Problems** (`U6.S5`, `U8.S3`, `U9.S3`) — sketching the figure, converting diameter to radius immediately, pulling the Reference Sheet formula, and plugging in simple dimensions (`l=2, w=3`) or $k / k^2 / k^3$ rules.
