# ACT Math Authoring Style Guide & Official ACT Desmos Compliance Spec (`02b-act-math-style-and-desmos-compliance.md`)

**Cartridge:** `courses/act-math/` (Platform Core v1.2.3 Compliant)  
**Scope:** Mandatory authoring guardrails for (1) **SY2026–2027 ACT Testing Desmos** restrictions in Unit 10 and cross-unit fast paths, and (2) **Authentic Enhanced ACT Math** item structure, phrasing, notation, `(Note: ...)` rules, and distractor engineering grounded in released Enhanced ACT forms (A1D, J08, R4A) and legacy forms (D03–Z04).

---

## PART 1: Official ACT Testing Desmos Compliance Spec (SY2026–2027)

Every Desmos lesson (`U10.S1`–`U10.S8`), Micro-Lab (`U10.M1`–`U10.M2`), cross-unit fast-path hint, and Practice Check MUST strictly adhere to the **ACT and PreACT Online Suite of Assessments** Desmos configuration (SY2026–2027). Never teach a standard `desmos.com` or College Board SAT move that fails or behaves differently on the ACT build.

### 1.1 Official ACT Testing Desmos Feature & Restriction Matrix

| Feature / Function | ACT Testing Desmos Status | Mandatory Cartridge Rule & Workaround |
| :--- | :--- | :--- |
| **Angle Mode Default** | Opens in **Degrees** (unlike `desmos.com` and SAT Bluebook, which open in Radians) | Keep `defaultAngleMode: "deg"` and instruct students to switch to **Radians** in the wrench menu whenever $\pi$ appears inside a trig function or `"radians"` is in the stem. |
| **Reciprocal & Inverse Reciprocal Trig** | **Disabled:** `csc`, `sec`, `cot`, `arccsc` (`csc⁻¹`), `arcsec` (`sec⁻¹`), `arccot` (`cot⁻¹`) | Never teach typing `sec(x)`, `csc(x)`, or `cot(x)`. Always teach `1/cos(x)`, `1/sin(x)`, and `1/tan(x)` (and `arcsin(1/k)`, `arccos(1/k)`, `arctan(1/k)` for inverse reciprocals). |
| **Hyperbolic Trig** | **Disabled:** `sinh`, `cosh`, `tanh`, `csch`, `sech`, `coth`, and all inverses | Excluded from ACT Math; never reference. |
| **Statistics Built-Ins** | **Disabled:** `mad`, `cov`, `covp` | Use only confirmed active stats commands: `mean`, `median`, `stdev`, `stdevp`, `var`, `varp`, `total`, `length`, `min`, `max`, `quantile`, `quartile`, `boxplot`, `histogram`, `dotplot`. |
| **UI & Media Features** | **Disabled:** `images`, `folders`, `notes`, `tone` (audio trace/cues restricted to approved test-day accommodations) | Never tell students to organize lines in Desmos folders or add note blocks. |
| **Complex Mode (`i`)** | **Enabled** via wrench menu (OFF by default) | **Critical Trap:** Turning Complex Mode ON forces **Radians** and turning it OFF does **not** switch back to Degrees. Every Complex Mode workflow (`U1.S4`, `U10.S7`) must end with manually clicking **Degrees**. |
| **Exponential Regression (`Log Mode`)** | **Not auto-enabled** (unlike SAT Desmos) | Explicitly note the `Log Mode` checkbox under `y1 ~ a*b^x1` in `U10.S6` rather than assuming SAT defaults. |
| **Matrices** | **No Matrix Calculator tool** | Use row-by-row lists for add/subtract/scale (`[10,-13,-8,11] - [-9,-17,-8,14]`) and single-line `~` list equations for missing entries; compute $2\times 2$ determinants ($ad-bc$) and products by hand or approved handheld. |
| **Non-`x,y` Variables** | Typing `2a + 5 = 11` prompts a slider instead of graphing | Because ACT routinely uses `a, b, c, m, n, p, q, t, w, z`, instruct students to swap the target variable to `x` (and `y` for systems) when graphing, or use `~` with a free non-reserved letter. |
| **Confirmed Active Built-Ins** | Tables, sliders, `~` regressions, lists, `distance()`, `midpoint()`, `lcm()`, `gcd()`, `mod()`, `nCr()`, `nPr()`, `!`, sum ($\Sigma$), fraction toggle, `sqrt`/`cbrt`/`nthroot`/`abs` | Cleared for all `U10.S1`–`U10.S8` drills and lessons. |

### 1.2 Audit Rules for Every U10 Item & Cross-Unit Desmos Hint
1. **Zero Prohibited Functions:** Automated QA and authoring review must reject any lesson, hint, or choice that suggests typing `sec(`, `csc(`, `cot(`, `mad(`, `cov(`, `covp(`, `tone(`, Desmos folders, or Desmos notes as a valid ACT Desmos command (except inside a *Classic ACT Distractor / Bug-Spot* prompt that explicitly marks it as disabled).
2. **Every Trig Example States Angle Mode:** Whenever a Desmos hint or example uses `sin`, `cos`, or `tan`, explicitly note whether to stay in **Degrees (default)** or switch to **Radians**.
3. **Every Complex-Mode Example Includes the Reset Step:** Any `U1.S4` or `U10.S7` solution using Complex Mode must explicitly include clicking **Degrees** afterward.
4. **Paper-Test Parity:** Desmos is embedded only on the **online** ACT; paper test-takers use an approved non-CAS handheld (e.g., TI-84, non-CAS TI-Nspire, scientific). Units 1–9 always teach the clean algebraic/conceptual method first, with Desmos presented as an optional digital fast path.
5. **Embed Target:** Desktop `#calc` drawer MUST point to the official **ACT Testing Desmos** configuration (`https://www.desmos.com/testing` -> ACT Graphing Calculator, Degrees default), never College Board's SAT Desmos URL.

---

## PART 2: Authentic Enhanced ACT Math Question Authoring Guide

Every procedurally generated question (`engine.js`) and every worked example (`lessons-*.js`) MUST mirror the exact structure, tone, mathematical notation, and distractor engineering observed across released Enhanced ACT forms (A1D, J08, R4A) and legacy forms (D03–Z04).

### 2.1 Enhanced ACT Structural Rules (Mandatory Across All 62 Skills)
1. **100% Standalone Items:** Enhanced ACT Math eliminated multi-question shared contexts (*"Use the following information to answer questions 38–40"*). Every generated item in `courses/act-math/` MUST be self-contained (`stimulus: null`), with any required table or diagram embedded directly inside that item (`svgData`).
2. **Exactly 4 Choices (Enhanced ACT Standard):** Every choice / strategy drill and every assessment item emits **4 distinct options** (matching Enhanced ACT A–D / F–J). Never emit 5-choice legacy items.
3. **Strict Monotonic Choice Ordering:**
   - **Numeric choices:** Sort **strictly ascending** (least to greatest, e.g., `-49, -41, 8, 23` or `1/12, 1/5, 5, 12`) unless a paired structural symmetry overrides it. Never randomize numeric choices out of order.
   - **Verbal / Algebraic pairs:** Group symmetrically (e.g., two *"increase"* / two *"decrease"*; two *"They are **not** inverse functions because..."* / two *"They are inverse functions because..."*; or grouped by leading coefficient/sign).
4. **Lean Stems, Clean Real-World Contexts:** Keep stems concise (typically 1–3 crisp sentences for straightforward items, 3–5 for word problems). Use neutral, everyday contexts (gym memberships, fuel economy, charity donations, high school surveys, hiking trails, trailer load limits, theater pricing, landscaping borders, sports statistics). Zero gimmicky humor or classroom jargon.
5. **Bold Emphasis & Variable Diversity:** Bold critical constraints (*"for 3 **years**"* when $x$ is months, *"Does **not** play sports"*, *"but **not** both"*, *"**must** have the same"*, *"The figure is **not** drawn to scale."*). Rotate through variables `a, b, c, d, g, h, k, m, n, p, q, r, s, t, w, z` (not just `x` and `y`) and use standard ACT notation (`△ABC`, `∠ACB`, `m∠QPS`, `\overline{AB}`, `△ABC ∼ △DEF`, `\cong`, `P(A \mid B)`).

### 2.2 Canonical ACT Phrasing Templates (Use Verbatim Patterns)

| Question Archetype | Authentic ACT Stem Phrasing (From A1D, J08, R4A, D03–Z04) |
| :--- | :--- |
| **Coordinate Plane** | Always write **"in the standard $(x,y)$ coordinate plane"** and measure lengths/areas in **"coordinate units"** / **"square coordinate units"**. |
| **Equivalent Expression** | *"Which of the following expressions is equivalent to $...$?"* / *"For all nonzero values of $x$ and $y$, which of the following expressions is equivalent to $...$?"* |
| **Direct Evaluation** | *"Given that $3x + 1 = 2$, what is the value of $(9x + 3)^3$?"* / *"$(-9i)(6i)(i) = ?$"* / *"$\log_5 25 = ?$"* |
| **Equation Solving** | *"What value of $x$ is the solution for the equation $...$?"* / *"What is the value of $x$ in the solution to the given system of linear equations?"* |
| **Estimation / Rounding** | *"Which of the following is closest to the [quantity], in [units], of ...?"* / *"To the nearest $0.01$, what is ...?"* |
| **Graph / Model Match** | *"One of the following [graphs / equations / statements / intervals] ... Which one?"* |
| **Must Be True / Cannot** | *"Let $x$ be an irrational number. Which of the following statements about the value of $19 + x$ **must** be true?"* / *"Which of the following CANNOT be ...?"* |
| **Verification / Reasoning** | *"Which of the following statements tells whether $f$ and $g$ are inverse functions and provides correct verification?"* / *"One of the following identifies the best type of functional model ... and gives a valid reason why that model is best. Which one?"* |
| **Setup-Only Expression** | *"Which of the following expressions gives the length, in inches, of $\overline{AC}$?"* / *"Which of the following equations, when solved for $x$, gives ...?"* |
| **Literal Rearranging** | *"Which of the following expressions gives $x$ in terms of $y$?"* / *"Which of the following equations shows the relationship between $h$ and $w$?"* |
| **Two-Way Table / Prob.** | *"One of the $600$ students will be randomly selected. What is the probability that the selected student ...?"* / *"Given that a customer selected at random likes corn bread, what is the probability that the customer dislikes banana bread?"* |

### 2.3 Units & Parenthetical `(Note: ...)` Policy
- **Units:** State units inside the stem using parenthetical commas (*"What is the area, in square centimeters, of..."*) and keep numeric choices bare—including symbols in choices only for currency (`$1,465`), degrees (`48°`), percents (`14%`), and compound time (`1 hour 48 minutes`).
- **Omit Core Formulas:** Never give slope, midpoint, distance, quadratic formula, circle equation, triangle/trapezoid/circle area, Pythagorean theorem, SOHCAHTOA, or polygon angle sum in a `(Note: ...)`.
- **Include Trailing `(Note: ...)` Where ACT Does:** Law of Sines/Cosines, sphere/cone volume, ellipse area ($\pi ab$), conditional probability formula, arithmetic series sum, non-standard trig values (`cos 50° ≈ 0.64`), unit conversions (`1 mile = 5,280 feet`), `(Note: i² = −1)`, `(Note: 1 is NOT a prime number.)`, `(Note: No sales tax is charged.)`, and `(Note: The figure is **not** drawn to scale.)`.

### 2.4 Distractor Engineering
Every 4-choice item builds its 3 distractors from:
1. The skill's primary `WATCHOUT_LABELS` misconception (e.g., forgetting the negative sign in $-A/B$, using diameter instead of radius, failing to square scale factor $k$ for area).
2. A partial / one-step-early intermediate value (e.g., solving for $x$ when the target asks for $2x + 3$, or computing tax amount instead of total price).
3. A structural, sign, or formula swap (e.g., reciprocal without negative sign for perpendicular slope, arithmetic mean of speeds instead of total distance / total time).

### 2.5 High-Signal Enhanced ACT Item Archetypes to Include in `engine.js`
- **Setup-Only Expressions:** Choosing `9 / tan 70°` (`U8.S1`), Law of Sines ratio equations (`U8.S3`), or overtime pay expressions (`U2.S2` / `U0.S6`) without evaluating to a decimal.
- **Unitless Dimensional Analysis:** Determining units of $k = \frac{c}{nw}$ from given units of $c, n, w$ (`U2.S2`).
- **Conceptual Proof / Verification Stems:** Two-part yes/no + mathematical justification choices for inverse functions (`U5.S2`), linear vs. exponential models (`U5.S5`), and function definitions (`U5.S1`).
- **Closure & Parity Reasoning:** Rational vs. irrational closure ($19 + x$, $x^3 + y$), odd/even integer parity (`U1.S1`, `U1.S3`).
- **Normal Distribution Empirical Rule & Symmetry:** 68% within $1\sigma$ intervals and shaded tail probability $1 - q$ (`U9.S1`).
- **Scatterplot Fit Adjustment & Linear Residual:** Predicting how changing slope or $y$-intercept improves fit, and computing actual minus predicted (`U9.S2`).
- **Repeating Decimal Cycles & Place Value:** Finding the $k$-th digit of $0.\overline{abcd}$ (`U1.S1` / `U10.S7`).
- **Concentric Circle Arc Proportions & Inscribed 3D Solids:** Arc length scaling by radius and sphere inscribed in a cube (`U7.S2`, `U7.S5`).
- **Vector Magnitude & Direction:** Computing $\|\overrightarrow{RT}\|$ and $\tan^{-1}(\Delta y/\Delta x)$ (`U1.S5`, `U8.S1`).
