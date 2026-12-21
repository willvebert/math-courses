# Enhanced ACT Math v2: Widgets, Micro-Labs & Lessons (`05-act-math-widgets-microlabs-and-lessons-v2.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** 21 micro-labs, lesson tiers, scaffolds, coverage rules

---


## 1. Lesson tiers

### A. Full tier (24 skills)
`U0.S1`, `U0.S2`, `U0.S3`, `U1.S1`, `U1.S2`, `U1.S3`, `U1.S4`, `U1.S6`, `U2.S1`, `U2.S4`, `U3.S1`, `U3.S2`, `U3.S7`, `U4.S3`, `U4.S4`, `U5.S2`, `U5.S3`, `U5.S5`, `U5.S6`, `U7.S1`, `U7.S2`, `U7.S4`, `U8.S1`, `U8.S2`

Required parts: `hook` (1–2 sentences on what the ACT asks), `steps` (worked example in stages, with a self-explanation prompt after each stage), `examples` (one per archetype in `03`), `traps` (at least 1, each with a numeric counterexample), `fastPath`, `refresherCard` (at least 3 bullets, and a link to the Prealgebra or Algebra 1 refresher on Foundation-linked skills), `errorDebugger` where listed below.

### B. Lean tier (22 skills)
`U0.S4`, `U1.S5`, `U1.S7`, `U2.S2`, `U2.S3`, `U2.S5`, `U3.S3`, `U3.S4`, `U3.S5`, `U3.S6`, `U4.S1`, `U4.S2`, `U4.S5`, `U4.S6`, `U5.S1`, `U5.S4`, `U6.S1`, `U6.S2`, `U6.S3`, `U6.S4`, `U7.S3`, `U7.S5`

Required parts: `hook`, `examples` (one annotated example per archetype), `traps` (at least 1 with counterexample), `fastPath`, `refresherCard`.

### C. Coverage rules (both tiers)

- **Anchor on 100% of skills:** 21 skills have a micro-lab; the other 25 have a populated `contrastCard` (two near-identical problems whose answers differ for a reason the student must name).
- **Calculator moves** are taught in the lesson where the move is first needed (`03` table, `04` §5) with both a Desmos card and a handheld card.
- **`errorDebugger` (22 skills = Full tier with at least 2 traps):** `U0.S1`, `U0.S2`, `U0.S3`, `U1.S1`, `U1.S2`, `U1.S3`, `U1.S4`, `U1.S6`, `U2.S1`, `U2.S4`, `U3.S1`, `U3.S2`, `U4.S3`, `U4.S4`, `U5.S3`, `U5.S5`, `U5.S6`, `U7.S1`, `U7.S2`, `U7.S4`, `U8.S1`, `U8.S2`.
- **`hasWordScaffold: true` (9 skills):** `U0.S3`, `U1.S4`, `U1.S5`, `U1.S6`, `U2.S3`, `U2.S4`, `U4.S4`, `U5.S5`, `U8.S1`.
- **`fadedSteps` (14 skills = all word-scaffold skills plus 5 multi-step skills):** `U0.S3`, `U1.S4`, `U1.S5`, `U1.S6`, `U2.S3`, `U2.S4`, `U3.S2`, `U3.S4`, `U4.S4`, `U5.S3`, `U5.S5`, `U5.S6`, `U7.S4`, `U8.S1`.
- **Expertise reversal:** if a student's rolling accuracy on a skill is 80% or higher at lesson start, show problems first and make the worked example opt-in.
- **Copy hygiene:** independent-study tone, no copied official or commercial questions, no classroom jargon (`remediation`, `teacher mode`, `class readiness`).

## 2. Formula flashcard deck (permanent FSRS deck)

The ACT gives no formula sheet. The deck holds the formulas below, each as a recall card (name to formula) and an apply card (small numeric use). Cards unlock when the matching skill starts and never expire. Warm-ups draw due cards first.

Core cards: slope, point-slope, slope-intercept, midpoint, distance, quadratic formula, discriminant, Vieta sums, vertex form and vertex, difference of squares, perfect-square trinomial, exponent laws, percent change, simple and compound growth, arithmetic and geometric term and sum, mean, expected value, combinations and permutations, conditional probability, Pythagorean theorem and triples, special right triangles, SOHCAHTOA, law of sines and cosines (when it is not given), area of triangle, trapezoid, circle, sector, arc length, circumference, volumes of prism, cylinder, cone, sphere, pyramid, surface area of cylinder and sphere, polygon angle sum, circle equation, unit-circle values for 30°, 45°, 60°, sin² + cos² = 1, amplitude and period.

## 3. Mobile and accessibility

Every lab has a keyboard path, text alternatives for graphs, and works at 360 px width. Timers can be turned off. Color is never the only signal.

## 4. Micro-lab list

| Lab ID | Title | Skill |
| :--- | :--- | :--- |
| `U0.M1` | Attempt-Plan Calculator | `U0.S1` |
| `U0.M2` | Back-Solve Walker | `U0.S2` |
| `U0.M3` | Word-Problem Dissector | `U0.S3` |
| `U1.M1` | Must-Be-True Counterexample Lab | `U1.S2` |
| `U1.M2` | Percent Chain Bars | `U1.S5` |
| `U1.M3` | Unit-Conversion Chain Builder | `U1.S6` |
| `U2.M1` | Split-Graph Solver | `U2.S1` |
| `U2.M2` | System Solution-Count Explorer | `U2.S4` |
| `U3.M1` | Quadratic Forms Linker | `U3.S3` |
| `U3.M2` | Zeros & Multiplicity Graph | `U3.S4` |
| `U3.M3` | Powers-of-i Cycle Wheel | `U3.S7` |
| `U4.M1` | Composition & Inverse Machine | `U4.S2` |
| `U4.M2` | Exponential Factor Slider | `U4.S4` |
| `U5.M1` | Angle-Chase Board | `U5.S1` |
| `U5.M2` | Scale-Factor k, k², k³ Lab | `U5.S2` |
| `U5.M3` | Right-Triangle Side Labeler | `U5.S3` |
| `U6.M1` | Unit Circle & Trig Graph Linker | `U6.S3` |
| `U7.M1` | Normal Curve & Empirical Rule | `U7.S1` |
| `U7.M2` | Residual & Correlation Lab | `U7.S2` |
| `U7.M3` | Two-Way Table Conditional Lab | `U7.S4` |
| `U8.M1` | Pace Radar Review | `U8.S2` |

## 5. Micro-lab specs

- `U0.M1` **Attempt-Plan Calculator** (skill `U0.S1`): Sliders for target scale and accuracy; shows raw needed, questions to attempt, questions to guess, seconds per attempted question. Success: student predicts the attempt count before reveal on 3 scenarios.
- `U0.M2` **Back-Solve Walker** (skill `U0.S2`): Four numeric choices on a number line; student picks a middle choice and the lab says higher or lower. Success: solves 3 problems in at most 2 tests each.
- `U0.M3` **Word-Problem Dissector** (skill `U0.S3`): Click a story to tag quantities as Ask, Pull, Build, Check. Success: tags all four correctly on 3 stories, including one set-up-only.
- `U1.M1` **Must-Be-True Counterexample Lab** (skill `U1.S2`): Drop test numbers (0, 1, negative, fraction, irrational) into a "must be true" statement and see which survive. Success: finds the counterexample on 3 statements.
- `U1.M2` **Percent Chain Bars** (skill `U1.S5`): Bars that scale for percent of, percent more, successive change, reverse percent. Success: matches factor to phrase on 6 items.
- `U1.M3` **Unit-Conversion Chain Builder** (skill `U1.S6`): Drag unit fractions to cancel units. Success: builds 3 chains where every unwanted unit cancels.
- `U2.M1` **Split-Graph Solver** (skill `U2.S1`): Graph the left and right sides and read the crossing; also shows the algebra. Success: both routes agree on 3 equations.
- `U2.M2` **System Solution-Count Explorer** (skill `U2.S4`): Two lines with sliders for slope and intercept, shows 0, 1 or infinite solutions. Success: sets up each case on demand.
- `U3.M1` **Quadratic Forms Linker** (skill `U3.S3`): One parabola shown in standard, vertex and factored form with linked sliders. Success: reads vertex and intercepts from any form on 4 items.
- `U3.M2` **Zeros & Multiplicity Graph** (skill `U3.S4`): Zeros and multiplicity of a product of linear factors, with the graph. Success: matches 4 factor lists to graphs.
- `U3.M3` **Powers-of-i Cycle Wheel** (skill `U3.S7`): A wheel showing i, -1, -i, 1 repeating. Success: reduces 4 exponents mod 4.
- `U4.M1` **Composition & Inverse Machine** (skill `U4.S2`): A function machine that runs forward, backward and in composition. Success: verifies inverse pairs on 3 functions.
- `U4.M2` **Exponential Factor Slider** (skill `U4.S4`): Slider for the factor b and initial value a in a(b)^x, with percent rate readout. Success: converts between factor and percent on 5 items.
- `U5.M1` **Angle-Chase Board** (skill `U5.S1`): Draggable transversal and triangles with angle expressions. Success: solves 4 angle chases.
- `U5.M2` **Scale-Factor k, k², k³ Lab** (skill `U5.S2`): A shape scaled by k showing length, area and volume ratios. Success: predicts ratios for 3 k values.
- `U5.M3` **Right-Triangle Side Labeler** (skill `U5.S3`): Rotate a right triangle; the lab relabels opposite, adjacent and hypotenuse from the chosen angle. Success: picks the right trig ratio on 5 items.
- `U6.M1` **Unit Circle & Trig Graph Linker** (skill `U6.S3`): Unit circle linked to a sine graph, with sliders for amplitude and period. Success: reads amplitude and period from 4 graphs.
- `U7.M1` **Normal Curve & Empirical Rule** (skill `U7.S1`): Normal curve with shading by standard deviations and a mean and SD slider. Success: estimates 4 percentages.
- `U7.M2` **Residual & Correlation Lab** (skill `U7.S2`): Scatterplot with a fitted line and draggable points showing residuals and r. Success: orders 3 scatterplots by correlation strength.
- `U7.M3` **Two-Way Table Conditional Lab** (skill `U7.S4`): Two-way table where clicking a cell highlights numerator and denominator. Success: answers 4 conditional questions.
- `U8.M1` **Pace Radar Review** (skill `U8.S2`): Pace radar: after a mock, a chart of time per question versus budget, colored by correct or wrong. Success: student names their two biggest time losses.

## 6. Mentor View additions for ACT

- Attempt plan versus actual (planned guesses, actual guesses, time left).
- Time per question versus budget by position band.
- Skills on the frontier and their mastery stage.
- Stage of the timing ladder.
- `gate_stuck` alert after the second failed retake, as in platform v2.0.3.
