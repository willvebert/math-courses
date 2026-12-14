# ACT Math Curriculum Blueprint & Assessment Map (`02-act-math-curriculum-blueprint.md`)

**Cartridge:** `courses/act-math/` (11 Units · 62 Canonical Sub-Skills · 16 Seeded Assessments)  
**Depends On:** `01-act-math-architecture-prd.md`, `02b-act-math-style-and-desmos-compliance.md`

---

## 1. Unit & Sub-Skill Blueprint (62 Canonical Skills)

### Unit 0: ACT Playbook, Word Problems & Formulas (6 Skills · Est. 6 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U0.S1` | Enhanced ACT Pacing & Two-Pass Strategy | META | L1 | `strategy` | `["()", ",", "%", ":"]` | Scenarios on 45 Qs / 50 min (9 Qs per 10 min), 2-min skip-and-return rule, 4-choice guessing math, and handling unfamiliar field-test items calmly. |
| `U0.S2` | Back-Solving & Plugging In Numbers | META | L1 | `strategy` | `["()", ",", "x", "="]` | Test middle numeric choices (B/C) first; pick non-trivial test values ($2, 3, 5$) when variables appear in choices—never $0$ or $1$. |
| `U0.S3` | Smart Calculator & Graphing Shortcuts | META | L2 | `strategy` | `["()", "^", ",", "x"]` | Decide fastest path: mental algebra vs. calculator (LCM/GCD, fraction convert, matrix det) vs. graphing/intersection/regression. |
| `U0.S4` | Rapid Formula Recall (The Beast Drill) | META | L1 | `choice` | `["()", "^", ",", "x"]` | Timed recall: midpoint, distance, slope, quadratic formula, circle eq, ellipse eq, $180(n-2)$, $\frac{1}{2}n(n-3)$, triples, trig period, log rules. |
| `U0.S5` | 4-Step Word Problem Breakdown (T-G-U-M) | MDL | L1 | `strategy` | `["()", ",", "%", ":"]` | Explicit decoding protocol: **T**arget first (read last sentence) -> **G**ivens & noise stripping -> **U**nit/boundary audit (years vs. months, diameter vs. radius, $x=0$ vs. $x=1$) -> **M**odel, solve & sanity-check across the 6 ACT story archetypes. |
| `U0.S6` | English-to-Math Translation & Hidden Equations | MDL | L1 | `choice` | `["x", "=", "<", ">"]` | Drill exact ACT phrase traps: *"$A$ less than $B$"* ($B-A$), *"at least"* ($\ge$) vs. *"at most / no more than"* ($\le$), *"twice the sum of"* ($2(x+k)$), fractional percents ($0.8\%=0.008$), fixed fee ($b$) vs. rate ($m$), and part-to-whole ratios. |

### Unit 1: Number & Quantity (5 Skills · Est. 5 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U1.S1` | Divisibility, GCF/LCM & Scientific Notation | PHM-N | L1 | `keypad` | `["^", "()", ",", "x"]` | Prime factorization, GCF/LCM word & algebraic problems, repeating decimal digit cycles ($0.\overline{abcd}$), closure/parity reasoning, scientific notation ops. |
| `U1.S2` | Absolute Value Expressions & Equations | PHM-N | L1 | `keypad` | `[",", "()", "|", "x"]` | Nested absolute values, $|ax+b|=c$ two-branch solving, distance on number line. Trap: dropping negative branch. |
| `U1.S3` | Integer/Rational Exponents & Exact Radicals | PHM-N | L2 | `choice` | `["^", "()", ",", "x"]` | Negative/fractional exponents ($a^{m/n} = \sqrt[n]{a^m}$), simplifying radicals, rationalizing denominators. |
| `U1.S4` | Complex & Imaginary Numbers (Powers & Conjugates) | PHM-N | L3 | `keypad` | `["i", "()", ",", "^"]` | Powers of $i$ mod 4 ($i^{4k+r}$), $(a+bi)(c+di)$ with $i^2 = -1$, complex conjugate division, magnitude $|a+bi|$. |
| `U1.S5` | Matrices & Vectors (Ops, Dimensions & Determinants) | PHM-N | L4 | `keypad` | `["()", ",", "i", "j"]` | Scalar mult, matrix addition, $2\times 2$ determinant $ad-bc$, valid product dimensions $(m\times n)(n\times p)$, component vector addition, magnitude $\|\vec{v}\|$, and direction $\tan^{-1}(\Delta y/\Delta x)$. |

### Unit 2: Integrating Essential Skills — Rates, Ratios & Percents (5 Skills · Est. 5 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U2.S1` | Ratios, Proportions & Part-to-Whole Scaling | IES | L1 | `keypad` | `[":", "()", "x", ","]` | Ratio $a:b$ vs. fraction $a/(a+b)$, three-part ratios $a:b:c$, scaling recipes/maps. |
| `U2.S2` | Unit Rates, Dimensional Analysis & Time Math | IES | L2 | `keypad` | `[":", "()", "%", ","]` | Multi-step unit conversion chains, unitless dimensional analysis ($k = c/(nw)$), hours/minutes arithmetic, setup-only overtime pay expressions. |
| `U2.S3` | Percent Of, Percent Change & Compound Percents | IES | L1 | `keypad` | `["%", "()", "$", ","]` | Reverse percent (finding original pre-tax/pre-discount price), successive percent changes $(1\pm r_1)(1\pm r_2)$, fractional percents ($0.5\%$). |
| `U2.S4` | Averages, Weighted Averages & Missing-Value Mean | IES | L2 | `keypad` | `["()", ",", "%", "x"]` | Sum $= \text{Mean} \times n$, finding a required score to raise an average, weighted group averages. |
| `U2.S5` | Multi-Step Modeling: Distance-Rate-Time & Limits | MDL | L3 | `choice` | `["()", ",", "%", ":"]` | Round-trip average speed $\frac{d_1+d_2}{t_1+t_2}$ (trap: arithmetic mean of speeds), capacity/budget optimization with integer floor/ceiling constraints. |

### Unit 3: Linear Algebra & Systems (6 Skills · Est. 6 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U3.S1` | Multi-Step Linear Equations & Expression Targets | PHM-A | L1 | `keypad` | `["x", "()", "=", ","]` | Fractional coefficients, distributing negatives, target expressions (e.g., given $3x+1=2$, find $(9x+3)^3$). |
| `U3.S2` | Linear & Compound Inequalities on Number Lines | PHM-A | L2 | `choice` | `["x", "<", ">", "()"]` | Dividing/multiplying by negative flips sign; compound AND/OR inequalities; open vs. closed circles. |
| `U3.S3` | Slope, Intercepts, Parallel & Perpendicular Lines | PHM-A | L1 | `keypad` | `["x", "y", "=", "()"]` | $m = (y_2-y_1)/(x_2-x_1)$, standard form $Ax+By=C \implies m = -A/B$, perpendicular negative reciprocal $m_\perp = -1/m$. |
| `U3.S4` | Writing & Interpreting Linear Models | MDL | L2 | `choice` | `["x", "y", "=", "()"]` | Slope as rate of change, $y$-intercept as initial value, unit-mismatch traps (months vs. years). |
| `U3.S5` | Systems of Linear Equations & Solution Counts | PHM-A | L3 | `keypad` | `["()", ",", "x", "y"]` | Substitution/elimination, solving directly for $x+y$ or $2x-y$, 0 vs. 1 vs. infinitely many solutions (parallel vs. coincident lines). |
| `U3.S6` | Systems of Inequalities & Shaded Half-Planes | PHM-A | L3 | `choice` | `["x", "y", "<", ">"]` | Boundary line solid vs. dashed, quadrant/test-point shading, feasible region vertices. |

### Unit 4: Expressions, Quadratics, Polynomials & Sequences (6 Skills · Est. 7 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U4.S1` | Equivalent Expressions, FOIL & Special Factoring | PHM-A | L1 | `choice` | `["x", "^", "()", ","]` | $(a\pm b)^2 = a^2\pm 2ab+b^2$ (trap: Freshman's Dream), difference of squares, GCF + trinomial factoring ($a>1$), polynomial division/simplification. |
| `U4.S2` | Solving Quadratics, Discriminant & Root Formulas | PHM-A | L2 | `keypad` | `[",", "()", "x", "^"]` | Zero-product property, quadratic formula, discriminant $b^2-4ac$ root counts, Vieta's sum ($-b/a$) and product ($c/a$) of roots. |
| `U4.S3` | Completing the Square & Vertex Form | PHM-A | L3 | `keypad` | `["()", ",", "x", "^"]` | Converting $ax^2+bx+c$ to $a(x-h)^2+k$, axis of symmetry $x = -b/(2a)$, max/min optimization. |
| `U4.S4` | Polynomials: Zeros, Multiplicity & Remainder Theorem | PHM-A | L3 | `keypad` | `[",", "()", "x", "^"]` | Factor theorem $(x-r)$, bounce vs. cross multiplicity on graphs, Remainder Theorem $P(c)$, end behavior. |
| `U4.S5` | Rational & Radical Equations (Extraneous Roots) | PHM-A | L3 | `keypad` | `[",", "()", "x", "∅"]` | Cross-multiplying/LCD with domain exclusions, squaring both sides; >=40% extraneous-root items and ~15% `∅` (no solution) cases. |
| `U4.S6` | Arithmetic/Geometric Sequences & Binomial Patterns | PHM-A | L4 | `keypad` | `["()", ",", "^", "n"]` | $a_n = a_1 + (n-1)d$, $g_n = g_1 r^{n-1}$, finite series sums, binomial expansion coefficient patterns. |

### Unit 5: Functions, Exponentials & Logarithms (6 Skills · Est. 6 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U5.S1` | Function Notation, Graphs & Domain/Range | PHM-F | L1 | `keypad` | `["()", ",", "x", "y"]` | Evaluating $f(a+h)$, vertical line test, domain restrictions (denominators $\ne 0$, even radicands $\ge 0$), two-part verification stems. |
| `U5.S2` | Composite & Inverse Functions | PHM-F | L2 | `keypad` | `["()", ",", "x", "y"]` | $f(g(x))$ order of evaluation, finding $f^{-1}(x)$ by swapping $x,y$, reflection across $y=x$, two-part inverse verification stems. |
| `U5.S3` | Function Transformations (Shifts, Stretches, Flips) | PHM-F | L3 | `choice` | `["x", "()", "^", ","]` | $a\cdot f(x-h)+k$: horizontal shift $x-h$ goes right (trap: sign flip), reflections across $x$- and $y$-axes. |
| `U5.S4` | Piecewise, Step & Asymptotic Functions | PHM-F | L3 | `choice` | `["x", "()", ",", "="]` | Evaluating piecewise branches at boundary points, ceiling/floor step costs, vertical & horizontal asymptotes of rational functions. |
| `U5.S5` | Exponential Growth/Decay & Common-Base Solving | PHM-F | L2 | `choice` | `["^", "()", "%", "x"]` | $A = P(1\pm r)^{t/k}$, doubling/half-life periods, rewriting $b^{f(x)} = b^{g(x)}$, linear vs. exponential verification stems. |
| `U5.S6` | Logarithms: Definition, Laws & Log Equations | PHM-F | L4 | `keypad` | `["()", "^", ",", "x"]` | $\log_b(x)=y \iff b^y=x$, product/quotient/power log laws, change of base, domain check $x>0$. |

### Unit 6: Plane Geometry — Angles, Triangles & Polygons (6 Skills · Est. 6 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U6.S1` | Parallel Lines, Transversals & Angle Chasing | PHM-G | L1 | `keypad` | `["()", ",", "x", "°"]` | Vertical, supplementary, corresponding, alternate interior angles; auxiliary parallel line construction. |
| `U6.S2` | Triangles: Angle Sum, Isosceles & Side Bounds | PHM-G | L1 | `keypad` | `["()", ",", "x", "°"]` | $180^\circ$ interior sum, exterior angle theorem, isosceles base angles, triangle inequality $|a-b| < c < a+b$. |
| `U6.S3` | Congruence, Similarity & 1D/2D/3D Scale Factors | PHM-G | L2 | `keypad` | `["()", ",", "^", ":"]` | Similar triangle proportions, $k : k^2 : k^3$ length-to-area-to-volume scaling (trap: forgetting to square $k$ for area). |
| `U6.S4` | Pythagorean Triples & Special Right Triangles | PHM-G | L2 | `choice` | `["()", "^", ",", "x"]` | 3-4-5, 5-12-13, 8-15-17, 7-24-25 multiples; $45^\circ\text{-}45^\circ\text{-}90^\circ$ ($x, x, x\sqrt{2}$) and $30^\circ\text{-}60^\circ\text{-}90^\circ$ ($x, x\sqrt{3}, 2x$). |
| `U6.S5` | Polygons & Quadrilaterals: Angles, Diagonals & Area | PHM-G | L2 | `keypad` | `["()", ",", "°", "^"]` | Interior angle sum $180(n-2)$, regular exterior angle $360/n$, diagonals $\frac{1}{2}n(n-3)$, trapezoid & parallelogram areas. |
| `U6.S6` | Composite & Shaded Region Area & Perimeter | PHM-G | L3 | `choice` | `["()", "^", ",", "x"]` | Subtracting cutouts, walking-path borders ($L+2w$), decomposing irregular polygons into triangles/rectangles. |

### Unit 7: Coordinate Geometry, Circles, Conics & 3D Solids (5 Skills · Est. 5 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U7.S1` | Distance, Midpoint & Coordinate Polygons | PHM-G | L1 | `keypad` | `["()", ",", "x", "y"]` | Distance formula, midpoint formula (including finding missing endpoint given midpoint), area/perimeter in the standard $(x,y)$ coordinate plane. |
| `U7.S2` | Circles: Area, Circumference, Arcs & Inscribed Angles | PHM-G | L2 | `choice` | `["()", "^", "°", ","]` | $A=\pi r^2$, $C=2\pi r$, sector area & arc length via $\theta/360$, inscribed angle $= \frac{1}{2}$ central angle, concentric circle arc proportions. |
| `U7.S3` | Circle Equations in the Coordinate Plane | PHM-G | L3 | `choice` | `["x", "y", "^", "()"]` | $(x-h)^2+(y-k)^2=r^2$ (traps: sign flip on $(h,k)$ and forgetting $\sqrt{\text{RHS}}$ for $r$), completing the square to find center/radius. |
| `U7.S4` | Conic Sections: Ellipses, Parabolas & Hyperbolas | PHM-G | L4 | `choice` | `["x", "y", "^", "()"]` | Standard ellipse $\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1$ vertices & axes, ellipse area $\pi ab$ (with `(Note: ...)`), hyperbola asymptotes/orientation. |
| `U7.S5` | 3D Solids: Volume, Surface Area & Cross-Sections | MDL | L3 | `choice` | `["()", "^", ",", "x"]` | Prisms, cylinders ($\pi r^2 h$), cones ($\frac{1}{3}\pi r^2 h$), spheres ($\frac{4}{3}\pi r^3$), inscribed solids (sphere inside cube), planar cross-sections. |

### Unit 8: Trigonometry (4 Skills · Est. 4 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U8.S1` | Right-Triangle Trig (SOHCAHTOA & Reciprocals) | PHM-G | L2 | `keypad` | `["()", ",", "^", "x"]` | Exact reduced fractions on mobile (`3/5`), $\csc, \sec, \cot$, cofunction identity $\sin\theta = \cos(90^\circ-\theta)$, setup-only side expressions (`9 / tan 70°`). |
| `U8.S2` | Radians, Unit Circle & Quadrant Signs (ASTC) | PHM-F | L3 | `choice` | `["()", ",", "^", "°"]` | Converting degrees $\leftrightarrow$ radians ($\times \pi/180$), reference angles, All-Students-Take-Calculus quadrant signs given one trig ratio. |
| `U8.S3` | Law of Sines & Law of Cosines | PHM-G | L4 | `choice` | `["()", "^", ",", "°"]` | Setup-only Law of Sines/Cosines equations (include `(Note: ...)` formula in stem matching ACT practice), oblique triangle area $\frac{1}{2}ab\sin C$. |
| `U8.S4` | Trig Graphs (Amplitude, Period, Shifts) & Identities | PHM-F | L4 | `choice` | `["()", ",", "^", "x"]` | $y = A\sin(Bx-C)+D$: amplitude $|A|$, period $2\pi/|B|$ (or $360^\circ/|B|$), midline $D$, $\sin^2\theta + \cos^2\theta = 1$. |

### Unit 9: Statistics, Counting & Probability (5 Skills · Est. 5 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U9.S1` | Center, Spread & Distribution Shifts (Mean/Median/SD) | PHM-S | L2 | `choice` | `["()", ",", "%", "x"]` | Effect of adding a constant vs. multiplying vs. outlier on mean, median, range, IQR, SD; normal curve 68% empirical rule & shaded tail $1-q$. |
| `U9.S2` | Data Displays, Scatterplots & Linear Regression | MDL | L2 | `choice` | `["x", "y", "=", "()"]` | Box plots, histograms, dot plots, scatterplot slope/intercept adjustment to improve fit, linear residuals ($y_{\text{actual}} - y_{\text{pred}}$). |
| `U9.S3` | Counting Principle, Permutations & Combinations | PHM-S | L3 | `keypad` | `["!", "()", ",", "^"]` | Fundamental Counting Principle, digits/passwords with/without repetition, $_nP_r$ (order matters) vs. $_nC_r$ (order doesn't). |
| `U9.S4` | Simple, Compound & Mutually Exclusive Probability | PHM-S | L2 | `keypad` | `["%", "()", ",", "x"]` | Independent vs. without-replacement draws, $P(A\cup B) = P(A)+P(B)-P(A\cap B)$, expected value $\sum x_i P(x_i)$. |
| `U9.S5` | Conditional Probability, Two-Way Tables & Study Design | PHM-S | L3 | `choice` | `["%", "()", ",", "x"]` | Two-way contingency tables, subgroup denominator lock (*"Given that..."*), random sampling vs. random assignment causality. |

### Unit 10: Desmos Tips, Tricks & Hacks (8 Skills · Est. 5 Days)

| Skill ID | Title | ACT Code | Level | Mobile Mode | Keypad Row | Generation Constraints, Traps & Fast Paths |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U10.S1` | Tips: ACT Desmos Setup, Modes & Keyboard Speed | DESMOS | L1 | `strategy` | `["()", ",", "%", ":"]` | Degrees default (vs. Radians), wrench menu, fraction toggle icon, keyboard shortcuts (`~`, `^`, `_`, `sqrt`, `cbrt`, `nthroot`), choosing Desmos vs. mental/handheld. |
| `U10.S2` | Hacks: Equation Solving (Split-Graph vs. Tilde `~`) | DESMOS | L1 | `strategy` | `["x", "y", "=", "()"]` | Swapping non-`x` letters (`a, p, t`) to `x`; `y = LHS` & `y = RHS` intersection vs. `LHS ~ RHS` regression (warning: `~` finds only 1 root on multi-root equations). |
| `U10.S3` | Hacks: Systems, Half-Planes & Parameter Sliders | DESMOS | L2 | `choice` | `["x", "y", "<", ">"]` | Linear/nonlinear intersections, inequality shading overlap, adding sliders for unknown constants (`k`, `c`) to match parallel/tangent/no-solution conditions. |
| `U10.S4` | Tricks: Gray Dots, Function Notation & Tables | DESMOS | L2 | `choice` | `["()", ",", "x", "y"]` | Clicking gray key points (zeros, extrema, $y$-intercept, intersections), defining `f(x) = ...` to evaluate `f(3)`, `f(g(2))`, and table expansion (`+` -> Table). |
| `U10.S5` | Hacks: 3-Way Equivalence & Literal Rearranging | DESMOS | L2 | `strategy` | `["x", "y", "^", "()"]` | Matching graph curves, comparing values at non-trivial test sliders (`x = 2.7`), and verifying literal equation rearrangements. |
| `U10.S6` | Hacks: Table Regressions & Multi-Constant `~` | DESMOS | L3 | `choice` | `["x", "y", "^", "()"]` | Linear (`y1 ~ m*x1 + b`), quadratic, exponential (`y1 ~ a*b^x1` noting ACT **Log Mode** checkbox is NOT auto-enabled), and 2-point circle/line fits. |
| `U10.S7` | Tricks: Number Theory, Complex Mode, Lists & Counting | DESMOS | L3 | `choice` | `["i", "!", "()", ","]` | `lcm()`, `gcd()`, `mod()`, `nCr()`, `nPr()`, `!`, summation `sum`, row-by-row list ops for matrices (no Matrix Calculator on ACT), and Complex Mode (`i`) -> mandatory reset to **Degrees**. |
| `U10.S8` | Tricks: Circles, `distance`/`midpoint` & Stats Built-Ins | DESMOS | L2 | `choice` | `["()", ",", "x", "y"]` | Graphing general circle equations directly, `distance((x1,y1),(x2,y2))`, `midpoint(...)`, and confirmed active stats commands (`mean`, `median`, `stdev`, `stdevp`, `var`, `varp`, `quartile`, `boxplot`—never `mad`/`cov`). |

---

## 2. Explicit Word Problem System (`U0.S5`–`U0.S6` & 14 `wordScaffold` Skills)

### A. The 4-Step ACT Word Problem Protocol (T-G-U-M)
1. **T — Target First:** Read the final question sentence first and lock the exact target (`2x`, total cost, increase, radius, remaining amount).
2. **G — Givens & Noise Stripping:** Pull out numeric facts and relationships; discard narrative flavor text.
3. **U — Unit & Boundary Audit:** Reconcile units (years -> months, hours -> minutes, diameter -> radius, part vs. whole) and check whether the starting amount is at $x = 0$ or $x = 1$.
4. **M — Model, Solve & Sanity-Check:** Match one of the 6 ACT story archetypes, solve, and run a 5-second magnitude/boundary check.

### B. English-to-Math Translation Matrix
- *is, was, yields, equals, totals, results in* -> `=`
- *$A$ less than $B$ / $A$ fewer than $B$* -> $B - A$ (Trap: writing $A - B$ in reading order)
- *no more than / at most / up to* -> $\le$
- *at least / no less than / a minimum of* -> $\ge$
- *$p\%$ of $x$* -> $\frac{p}{100} \cdot x$ (Trap: fractional percents like $0.8\% = 0.008$)
- *$p\%$ more / less than $x$* -> $x(1 \pm \frac{p}{100})$
- *per, each, every, for every* -> Rate / Slope ($m$)
- *flat fee, initial deposit, setup cost, base pay* -> Starting value ($b$)
- *twice the sum of $x$ and $5$* -> $2(x + 5)$ (Trap: dropping parentheses)
- *ratio of $A$ to $B$ is $3:5$* -> $\frac{A}{B} = \frac{3}{5}$, Total $= 8k$ (fraction of whole is $3/8$, not $3/5$)
- *average of $n$ items is $M$* -> $\text{Sum} = n \cdot M$
- *unpictured shape described in words* -> Sketch + label immediately

### C. The 6 Recurring ACT Story Archetypes
1. **Fixed + Recurring Rate (`U3.S4`):** $\text{Total} = \text{Rate}\cdot x + \text{Base}$.
2. **Two-Constraint System (`U3.S5`):** Count equation ($x+y=N$) + Value equation ($p_1 x + p_2 y = V$).
3. **Percent Chain / Reverse Percent (`U2.S3`, `U5.S5`):** $\text{Final} = \text{Start}(1\pm r_1)(1\pm r_2)$.
4. **Total-Pool Average / Weighted Rate (`U2.S4`, `U2.S5`):** Convert averages to sums; round-trip speed $= \frac{d_1+d_2}{t_1+t_2}$.
5. **Unpictured Geometry Story (`U6.S2`–`U7.S5`):** Sketch clean lines/triangles/boxes first.
6. **Subgroup-Restricted Table (`U9.S5`):** Lock denominator to the *"given that / among those who"* row or column.

---

## 3. Assessment Blueprints (16 Seed-Locked Assessments)

All assessment items are generated deterministically via `hashSeed(CourseConfig.id + ":" + assessmentId + ":FORM-" + form)` with `:retry:` prompt deduplication and 4-choice Enhanced ACT formatting. Every Unit 2–10 `type: "unit"` assessment automatically appends 3 deterministic prior-unit spiral items (`unitTestSpiralCount: 3`, `hashSeed(masterSeed + ":spiral:" + j)`) under a separated **"Spiral Review (Prior Units)"** block.

- **`DIAG` (20 Qs, 25 min):** 4 Domain N (`U1.S2`, `U1.S4`, `U2.S3`, `U2.S4`), 5 Domain A (`U3.S1`, `U3.S3`, `U3.S5`, `U4.S2`, `U4.S6`), 4 Domain F (`U5.S1`, `U5.S3`, `U5.S5`, `U5.S6`), 4 Domain G (`U6.S1`, `U6.S4`, `U7.S3`, `U8.S1`), 3 Domain S (`U9.S1`, `U9.S3`, `U9.S5`). Covers 5 L1, 6 L2, 6 L3, 3 L4.
- **`U0` (18 Qs, untimed):** 3 items per skill (`U0.S1`–`U0.S6`, covering pacing, back-solving, calculator choices, Beast formulas, T-G-U-M word-problem breakdown, and English-to-math translation).
- **`U1`–`U7`, `U9` (15 Qs + 3 spiral tail on U2+, 17 min):** Even rotation across each unit's 5–6 skills, ordered from Level 1–2 fluency into Level 3–4 synthesis.
- **`U8` (12 Qs + 3 spiral tail, 14 min):** 3 items per skill (`U8.S1`–`U8.S4`).
- **`U10` (16 Qs + 3 spiral tail, 16 min):** 2 items per skill (`U10.S1`–`U10.S8`) testing live Desmos execution on desktop and syntax/mode/hack selection on print/review.
- **`CI1` (20 Qs, 22 min, Units 1–4):** 5 items per unit across `U1`, `U2`, `U3`, `U4`.
- **`CI2` (20 Qs, 22 min, Units 5–7):** 7 from `U5`, 7 from `U6`, 6 from `U7`.
- **`MOCK1` & `FINAL` (45 Qs, 50 min):** Exact Enhanced ACT difficulty ramp (Q1–Q15 mostly L1–L2, Q16–Q30 mostly L2–L3, Q31–Q45 mostly L3–L4) and exact 5-domain distribution: **12 Domain N** (5 U1 + 7 U2), **10 Domain A** (5 U3 + 5 U4), **8 Domain F** (8 U5), **9 Domain G** (3 U6 + 3 U7 + 3 U8), **6 Domain S** (6 U9).
