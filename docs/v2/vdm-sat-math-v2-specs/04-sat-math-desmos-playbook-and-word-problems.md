# Digital SAT Math — Desmos Playbook & Explicit 5-Step Word-Problem Deconstruction (`04-sat-math-desmos-playbook-and-word-problems.md`)

**Cartridge:** `courses/sat-math/` (SAT v2.0.5 · Platform Core v2.0.4)  
**Purpose:** Authoritative instructional, UI, and engine specification for (1) the **Desmos Tips, Tricks & Hacks** content (core in `U0.S4`, every other hack taught at first use in Units 1–9, traps/triage in the `U9.S4` capstone, `CourseConfig.desmosGuides[]`, offline Desmos simulators) and (2) **Explicit 5-Step Word-Problem Deconstruction** (`U0.S5`, `U0.M3`, `REF.WORD_TRANSLATOR`, `wordScaffold`, and v2 `fadedSteps` across 16 modeling skills).

---

## PART I — DESMOS TIPS, TRICKS & HACKS PLAYBOOK

### 1. In-Drawer Quick Reference (`CourseConfig.desmosGuides[]` inside `#calc`)
Opening the floating `#calc` Desmos drawer during **Study / Practice** displays a toggleable **Tips & Tricks** tab beside Reset Graph and Offline Calc (**strictly hidden** during Exams & Mocks so test conditions match Bluebook). `courses/sat-math/config.ts` populates `desmosGuides[]` with 5 scannable cheat-sheet panels. The drawer always shows all five panels, so students can look up any hack before its first-use lesson. **v2.0.5 ordering & context:** each panel carries `hackIds[]`; inside an item, the drawer opens on a **hack chip for the current skill** (its `teachesHacks[]`/`requiresHacks[]` stages from `03` §1A), lists stages the student has already seen first, and collapses unseen stages under "Not learned yet" with a link to their Hack Card. The skill tags below mark where each hack is **first taught**:

1. **Keyboard Speed Shortcuts (Save 5–10 sec/question):**
   * `Ctrl+Alt+T` (or type `table`) -> Insert data table (`x1, y1`)
   * `Shift+` `` ` `` (`~`) -> Regression tilde (fit constants/models)
   * `/` -> Stacked fraction · `^` -> Exponent · `Ctrl+Z` / `Cmd+Z` -> Undo
   * `sqrt`, `cbrt`, `nthroot(x, n)` -> Roots · `abs(...)` or `|...|` -> Absolute value
   * `<=`, `>=` -> $\le$, $\ge$ · `pi` -> $\pi$ · `{a <= x <= b}` -> Domain/range restriction
   * **Zoom Fit** (magnifying glass beside table) & **Wrench Icon** (DEG vs. RAD, axis step/window)
   * **Fraction Toggle** (circle-fraction icon on the left of any decimal output line)
2. **Hack Pack 1 — Instant Solving & Graph Reading (first taught: `U0.S4`):**
   * **Any 1-Variable Equation:** Graph `y = LHS` and `y = RHS` (or type `LHS = RHS` directly for vertical solution lines), click the gray intersection dot(s), and read the **$x$-coordinate**.
   * **Non-$x$ Variable Swap:** Replace $p$, $t$, $n$, or $w$ with $x$ so Desmos solves for it instead of asking to add a slider.
   * **Implicit Systems (No Isolating $y$):** Type `3x - 5y = 14` and `y = 2x^2 - 7` *exactly as printed*; click all gray intersection dots (pan/zoom to ensure no second dot is off-screen).
   * **Quadratics & Polynomials:** Graph `y = f(x)`, click gray dots for **zeros ($x$-intercepts)**, **$y$-intercept**, and **vertex (min/max)** — remembering the max/min *value* is the **$y$-coordinate**, while *where* it occurs is the **$x$-coordinate**.
3. **Hack Pack 2 — Sliders, Constants & Infinite-Solution Tracing (first taught: `U1.S4`; reinforced `U2.S3`, `U4.S4`):**
   * **Unknown Constant $k$ Sweep:** Enter `kx + 4y = 12` and `6x + 8y = 15`, click **Add Slider `k`**, set bounds/step (e.g., integer step `1` or positive bounds `> 0`), and sweep until lines turn parallel (0 solutions), overlap ($\infty$ solutions), or become tangent to a parabola (1 intersection).
   * **Parametric Infinite-Solution Answer Choices (`r`):** When choices look like `(r, 3 - 3r)`, graph the system and plot each choice as a point `(r, 3 - 3r)` with slider `r` — the correct choice rides directly along the graphed line for every slider value.
   * **Free-Constant Test Values:** When a prompt gives inequalities like $a > b > 87$ with no exact values, set explicit compliant sliders (`b = 88`, `a = 89`), evaluate the target expression, and confirm invariance with a second pair (`b = 90`, `a = 95`).
4. **Hack Pack 3 — Regression Power Hacks with `~` (first taught: tilde solve `U1.S1`, auto-regression `U1.S2`, bracket systems `U2.S1`, list identity `U3.S2`):**
   * **Table Regressions (`x1, y1`):**
     * Linear: `y1 ~ m*x1 + b`
     * Quadratic (Standard / Vertex): `y1 ~ a*x1^2 + b*x1 + c` or `y1 ~ a*(x1 - h)^2 + k`
     * Exponential (Base / Shifted): `y1 ~ a*b^{x1}` or `y1 ~ a*b^{x1} + c`
     * Circle from 3+ Points: `(x1 - h)^2 + (y1 - k)^2 ~ r^2`
   * **No-Table Custom Constant Regression (Hard Module 2 Weapon):**
     * Single fact ($f(4) = 16$ with $f(x) = (p-3)x + (2p+4)$): type `16 ~ (p-3)*4 + (2p+4)` -> Desmos solves `p` instantly.
     * Multi-equation system for non-$x,y$ constants ($2a + b = 11$ and $3a - b = 4$): type `[2a + b, 3a - b] ~ [11, 4]` -> Desmos outputs exact `a` and `b` in one line.
   * **List-Identity Regression (`x1 = [1...10]`):**
     * For *"equivalent for all $x$"* constant problems like $(ax+3)(2x-b) = 6x^2 + cx - 15$:
       1. Type `x1 = [1...10]` (shift list to `[5...15]` if a denominator vanishes at a small integer).
       2. Type `(a*x1 + 3)(2*x1 - b) ~ 6*x1^2 + c*x1 - 15`.
       3. **Mandatory Exactness Check:** Type `LHS(x1) - RHS(x1)` (or check `e1` / $R^2 = 1$) — every entry must equal `0`.
5. **Hack Pack 4 — Hidden Utilities: Table Backsolving, Braces, Percents, Stats & Circles (first taught: `p(c)` `U3.S6`, `f(x1)` tables & composition `U5.S1`, braces `U1.S1`, percents `U6.S3`, stats `U7.S1`, circles `U9.S1`):**
   * **Instant Table Backsolving (`f(x1)`):** Define `f(x) = ...`, create a table of prompt $x$-values in `x1`, and change the second column header to `f(x1)` to auto-fill all outputs.
   * **Function Composition & Factor/Remainder Test:** Define `f(x)` and `g(x)`, type `f(g(2))`; test whether $(ax - b)$ is a factor of $p(x)$ by typing `p(b/a)` (`0` = factor; non-zero = exact remainder!).
   * **Inequality Overlap & Domain Braces `{}`:** Type both inequalities directly and plot candidate choices `(a, b)`. Restrict word-problem domains with `{0 <= x <= 20}`.
   * **Percent Sentences:** Type `162% of 405` directly, or `p% of 80 ~ 52` for reverse-percent solving.
   * **List & Frequency-Table Statistics:** `L = [4, 7, 7, 10, 15]` -> `mean(L)`, `median(L)`, `stdev(L)`, `stdevp(L)`, `stats(L)`, `total(L)`, `boxplot(L)`, `dotplot(L)`. For a frequency table with values `V = [1, 2, 3]` and counts `F = [4, 7, 2]`, type `D = repeat(V, F)` and call `mean(D)`, `median(D)`, `stdev(D)`.
   * **Implicit Circle Extrema + `midpoint` / `distance`:** Type `x^2 + y^2 - 6x + 8y + 9 = 0` directly; click top and bottom extrema points `A` and `B`, then compute `midpoint(A, B)` for center and `distance(A, B)/2` for radius.

### 2. The 6 Desmos Traps, 2-Second Pre-Typing Check & "When to Put Desmos Down" Matrix (Taught at First Use; Consolidated in the `U9.S4` Capstone)

**The 2-Second Pre-Typing Rule (2026 Pacing Discipline):** Never open Desmos unless you can state in 2 seconds *what* you will type and *what* you will read. Paired with v2's **Pacing Bottleneck Radar** flagging correct items taking `> 135s` (or Band 1–3 Module 1 items `> 75s`). Each trap is first taught where it bites, alongside the hack that causes it — T1 `U8.S5` (with H14b), T2 `U1.S1`, T3 `U0.S4`, T4 introduced in `U0.S4` with H4 and given full treatment in `U3.S7`, T5 `U1.S1` (with H6; repeated in `U3.S2`), T6 `U0.S1` (awareness) then `U2.S5` (with H15) — and all six are reviewed together in `U9.S4`.

| # | Desmos Trap | Why Students Lose Points | Counter-Habit Taught |
| :--- | :--- | :--- | :--- |
| **T1** | **DEG / RAD Wrench Reset** | Bluebook Desmos can open in **Degrees** or **Radians**; radian trig returns wrong decimals. | Check wrench icon before typing `sin`, `cos`, or `tan`. |
| **T2** | **Hidden Off-Screen Intersections** | Default `[-10, 10]` window hides large-coordinate roots or a 2nd line–parabola intersection. | Zoom out, use `LHS(x1)~RHS(x1)`, or check degree (quadratics/circles can have **2** intersections!). |
| **T3** | **Non-$x$ Slider Hijack** | Typing `3p + 7 = 19` creates a slider `p = 1` instead of solving. | Rename single solve-for variable to `x` (or use `~` regression: `3p + 7 ~ 19`). |
| **T4** | **Fake Equivalence Match & Hidden Holes** | Two expressions match at $x = 0, 1$, or Desmos draws a solid line over a removable hole in $\frac{x^2-4}{x-2}$. | Pan across multiple quadrants + factor/check excluded denominator restrictions algebraically (`U3.S7`). |
| **T5** | **Least-Squares Fake Fit** | Running `~` on an impossible constant equation still returns approximate numbers! | Always inspect residuals (`LHS - RHS = 0` for all entries, $R^2 = 1$). |
| **T6** | **Slow-Calculator Time Sink** | Typing a clean 3-second mental shortcut into Desmos burns 45–90 seconds on Module 1. | Put Desmos down for: Vieta `-b/a`, parallel ratio `a1/a2 = b1/b2`, cofunction `sin x = cos(90-x)`, literal *"in terms of"*, integer factor counting (`U4.S8`), and scope-of-inference stats. |

### 3. Desmos & Bluebook Verification Gate (v2.0.5)

Every hack depends on an interface College Board and Desmos can change. Each Hack Card in `hacks.ts` carries `verifiedOn` (ISO date) and `verifiedBuild` (what was checked against the live Bluebook testing build). A release checklist re-verifies every stage's keystrokes, the DEG default, the gray-dot/fraction-toggle behavior, and the Bluebook exam-UI contract (`01` §5.D). `sat-hacks.test.ts` fails the build if any `verifiedOn` is older than 180 days or any `requiresHacks` id is missing; a stale card shows an "unverified" banner to staff.

---

## PART II — EXPLICIT 5-STEP WORD-PROBLEM DECONSTRUCTION SYSTEM

### 1. The Unified 5-Step Protocol ("Strip -> Tag -> Anchor -> Translate -> Check")
Every modeling lesson (`U0.S5` + all 16 `hasWordScaffold: true` skills) teaches and drills the exact same **5-Step Deconstruction Protocol** — surfaced via the interactive `word-scaffold` accordion in Study/Practice (and strictly hidden on Assessments), plus **v2 Faded Worked Examples (`fadedSteps`)** on Practice Reps 1–2 (Rep 1 pre-fills Steps 1–3; Rep 2 pre-fills Step 1; Rep 3 drops to a full blank CB prompt):

| Step | Action Name | Explicit Student Move | Concrete Example |
| :--- | :--- | :--- | :--- |
| **1** | **Strip & Target First** | Read the **final sentence first** (before the story!). Box the exact **target quantity** and **target units**; mentally gray out story fluff. | *"What would be the cost **without sales tax** if Jason bought **4 burgers**?"* -> Target = `4 × unit_price` (NOT 5, NOT with tax!). |
| **2** | **Tag Roles & Units** | Walk sentence by sentence and sort every number into 5 buckets: **Start/Fixed ($b$)**, **Rate/Per-Unit ($m$)**, **Multiplier/Percent ($1\pm r$)**, **Total/Constraint ($=, \le, \ge$)**, or **Unit Trap / Fluff**. | $P(x) = 12.5 + 0.5x$, $P$ in **thousands of bacteria**, $x$ in **weeks** -> Rate `0.5` is tagged **Unit Trap**: $0.5 \times 1{,}000 = 500$ bacteria/week! |
| **3** | **Variable + Concrete Anchor ("Test 1 or 2")** | Define each variable **with units**. Test **1 concrete number** (e.g., 2 hours or $100 start) using plain arithmetic to expose the exact operation! | *"10 pages at $0.02/page plus $2.45 cover: $2.45 + 0.02(10)$"* -> locks $2.45 + 0.02x$ instead of $2.45x + 0.02$. |
| **4** | **Clause-by-Clause Translation** | Turn **one English sentence into one math clause** using the Translation Matrix below — watching for reversed English order ("5 less than twice $x$" -> $2x - 5$). | *"At most 40 total tickets"* -> $a + c \le 40$; *"raise at least $350"* -> $12a + 7c \ge 350$. |
| **5** | **Solve + Target/Unit Sanity Gate** | Solve via Algebra or Desmos, then run a 3-second gate: **(a)** Did I answer Step 1's exact target? **(b)** Do units match? **(c)** Does size/sign make physical sense ($t \ge 0$, sale price < original)? | If $x = 12$ hours, verify $12(12) + 35 = 179$ matches prompt total; confirm prompt didn't ask for $x + 2$ or minutes. |

### 2. Master English-to-Math Translation Matrix (`REF.WORD_TRANSLATOR`)

| English Phrase / Structure | Exact Mathematical Translation | High-Frequency SAT Trap to Flag |
| :--- | :--- | :--- |
| "is", "was", "equals", "gives", "total of" | $=$ | Separating subject and verb cleanly splits LHS from RHS. |
| "$k$ more than $x$" / "increased by $k$" | $x + k$ | Additive, not multiplicative ("$k$ times" is $kx$). |
| "$k$ less than $x$" / "$k$ fewer than $x$" | $x - k$ | **English-order flip:** NEVER write $k - x$! |
| "at least $N$" / "no less than $N$" / "minimum of $N$" | $\ge N$ | Test $N + 1$ to confirm floor direction. |
| "at most $N$" / "no more than $N$" / "maximum of $N$" / "budget of $N$" | $\le N$ | Test $N - 1$ to confirm ceiling direction. |
| "per", "each", "every", "for every additional 1" | Slope $m$ (multiply by unit variable) | Watch scaled units ("every 5 minutes" -> divide rate by 5, or exponent $t/5$). |
| "initial", "base fee", "starting", "flat", "in 2018 (when $t=0$)" | $y$-intercept $b$ (linear) or $a$ (exp) | For shifted exponentials $a\cdot b^x + c$, initial value at $x=0$ is $a + c$. |
| "$p\%$ of $x$" | $\frac{p}{100} x$ | Contrast sharply with "$p\%$ greater than"! |
| "$p\%$ greater than $x$" / "increased by $p\%$" | $(1 + \frac{p}{100}) x$ | "200% greater than $x$" = $3x$, NOT $2x$! |
| "$p\%$ less than $x$" / "decreased by $p\%$" / "$p\%$ off" | $(1 - \frac{p}{100}) x$ | Reverse original price = divide by $(1 - p/100)$, never multiply by $(1 + p/100)$. |
| "doubles every $n$ hours" / "loses $r\%$ every $n$ years" | $a(2)^{t/n}$ / $a(1-r)^{t/n}$ | Test $t = n$ (applies multiplier once) and $t = 0$ (gives $a$). |
| "how many times as large as" / "ratio of $A$ to $B$" | $\frac{\text{New}}{\text{Old}}$ / $\frac{A}{B}$ | Distinguish part-to-part ($A:B$) from part-to-whole ($A:(A+B)$). |
| "given that [condition B]" (two-way table) | Denominator = **Row/Col B total only** | Never divide by grand total on conditional "given" / "among" prompts! |

### 3. Six Digital SAT Word-Problem Archetypes Taught Explicitly
1. **Linear Rate + Fixed Fee & Unit-Scaling Traps** (`U1.S3`, `U1.S5`) — separating $m$ vs. $b$, catching "thousands"/"hundreds" scale shifts, shifted starting years, and "at least / at most" bounds.
2. **Two-Constraint Systems (Count + Value / Mixture)** (`U2.S2`, `U2.S4`) — building Equation 1 (count) and Equation 2 (value/concentration), then solving cleanly.
3. **Exponential Growth/Decay & Time-Period Traps** (`U5.S3`, `U5.S4`, `U5.S6`) — distinguishing linear vs. percent change, testing $t=0$ and $t=n$ to lock $t/n$ vs. $nt$, and enforcing context domains ($t \ge 0$).
4. **Percent Chains, Reverse Percents & Multi-Variable Ratios** (`U6.S1`–`U6.S5`) — anchoring base quantity at `100`, catching "of" vs. "greater than", squaring/cubing unit factors, and harmonic average speed.
5. **Scatterplots, Two-Way Tables & Statistical Wording** (`U7.S3`, `U7.S4`, `U7.S5`) — separating actual vs. predicted residuals, isolating conditional denominators, and distinguishing random sampling vs. random assignment.
6. **Geometry, Density & 2D/3D Scaling Word Problems** (`U6.S5`, `U8.S3`, `U9.S3`) — sketching figures, halving diameter to radius, pulling Reference Sheet formulas, computing pyramid slant height, and applying $k / k^2 / k^3$ rules.
