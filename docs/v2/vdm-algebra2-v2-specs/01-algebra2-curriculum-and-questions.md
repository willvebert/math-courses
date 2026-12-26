# Algebra 2 course plan: units, skills and questions

**Status:** Stage 1 approved by the owner on 2026-12-25 (`07-cartridge-build-playbook.md`), including the unit order.
**Date:** 2026-12-25
**Course:** `courses/algebra2/` (`id: "algebra2"`, `subject: "math"`, `syncPrefix: "A2"`)
**Size:** 11 units, 64 skills, 258 question types, 18 labs

## How to read this

- **Level 1** is a first correct use. **Level 2** is the expected standard. **Level 3** is the ceiling and must stay in the course. Levels are the author's judgment until tested (`v2-handoff.md` decision 19).
- **Answer types:** "complex" and "ordered triple" need grading work first; see `02`, Section 3. The other types exist today, but some need fixes listed there. "Whole number" includes negative whole numbers.
- **Wording** is the instruction the question uses. The grader reads some of these words, so keep them. Numbers in a question are one example; the app generates others.
- **Room for variety** is a planning estimate against the 40-question minimum. Confirm it by test before a skill is finished.
- **Faded steps** and **word-problem help** are promises. "Yes" on faded steps means every question type gets them, including the choice types. "Yes" on word help means every question with a story has a breakdown.
- **Links** are the earlier skills offered after three misses in a row.
- Every lesson gets a picture. Every skill has a lab or a contrast card.

- **Explain it** is one written question at the end of each unit. A tutor scores it. The student may score it first, but does not have to. It never counts toward passing and never holds up a unit. Rules: `written-explanations-addition.md`.

## Units at a glance

| Unit | Title | Area | Skills | Days | Labs |
| --- | --- | --- | ---: | ---: | ---: |
| U1 | Functions: Features, Transformations & Inverses | A | 6 | 13 | 2 |
| U2 | Quadratics, Complex Numbers & Systems | B | 6 | 13 | 2 |
| U3 | Polynomials | B | 7 | 15 | 2 |
| U4 | Rational Exponents & Radical Functions | B | 5 | 11 | 1 |
| U5 | Rational Expressions & Functions | B | 6 | 13 | 1 |
| U6 | Exponential & Logarithmic Functions | C | 6 | 13 | 2 |
| U7 | Exponential & Logarithmic Equations and Models | C | 5 | 11 | 1 |
| U8 | Sequences & Series | C | 5 | 11 | 1 |
| U9 | Trigonometric Functions | C | 7 | 15 | 2 |
| U10 | Probability & Counting | D | 5 | 11 | 2 |
| U11 | Statistics & Inference | D | 6 | 13 | 2 |

Days allow two per skill and one for the unit check. With five cumulative tests, the course is 144 days: about 36 weeks at 4 days a week. Geometry is 35 weeks and Algebra 1 is 30. The owner's soft cap for any course is 36.

**Areas:** A Functions and their language · B Algebra: equations, polynomials, roots and fractions · C Function families: exponential, logarithmic, sequences and trigonometric · D Probability and statistics

## Rules for every skill

1. **Same routine for every function family.** Name the domain, find the key features, move the graph, undo the function, solve with it, model with it. See `02`, Section 1.
2. **Check every value in the original equation.** Any step that can create a false solution is named when it is taken: squaring, clearing a variable denominator, combining logarithms.
3. **Say what is excluded first.** List values that make a denominator zero or a logarithm undefined before solving.
4. **Exact first.** Use radicals, π, e and logarithms unless the question asks for a rounded answer.
5. **Unfinished work is not correct.** Copying the question, or leaving a common factor in a fraction, gets a "keep going" message and never full credit.
6. **"No real solution" and "no solution" mean different things** from Unit 2 on. Questions say which numbers are allowed.
7. **Graphs show enough.** Every graph labels its scale. Asymptotes are dashed and named in the description. A graph shows two clear points when a student must write its equation.
8. **Radians and degrees are always stated.** An angle with π in it is in radians, and an angle in degrees has a degree sign.
9. **Probability answers are fractions in lowest terms or exact decimals,** and the question says which.
10. **Statistics conclusions name their limits:** who the result covers, and whether the design allows a claim about cause.
11. **Watch for lost negative signs everywhere.** Every typed algebra question type recognizes its most likely sign slip and names it, even when the skill's own list does not mention one.


## Unit 1: Functions: Features, Transformations & Inverses

One language for every function in the course: domain, range, moves on a graph, combining and undoing. Later units reuse it for each new family.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 1.1 Domain, Range & Key Features | F-IF.B.4–6 | `fn.domain_range.intervals.features` | typed | — | Yes | contrast card | Algebra 1 3.2, Algebra 1 3.4 |
| 1.2 Parent Functions, Shifts & Reflections | F-BF.B.3 | `fn.transform.shifts_scale.parents` | typed | — | — | contrast card | Algebra 1 6.2, Algebra 1 3.5 |
| 1.3 Stretches, Compressions & Order of Moves | F-BF.B.3 | `fn.transform.shifts_scale.order` | typed | — | — | U1.M1 | 1.2, Algebra 1 6.2 |
| 1.4 Piecewise, Step & Absolute-Value Functions | F-IF.C.7b | `fn.piecewise.step_abs` | typed | — | Yes | contrast card | Algebra 1 3.5, 1.1 |
| 1.5 Combining & Composing Functions | F-BF.A.1b–c | `fn.notation.eval_compose.rules` | typed | Yes | — | contrast card | Algebra 1 3.1, Algebra 1 5.2 |
| 1.6 Inverse Functions | F-BF.B.4 | `fn.inverse.algebraic` | typed | Yes | — | U1.M2 | 1.5, Algebra 1 1.5 |

### 1.1 Domain, Range & Key Features

- **Level 1, interval:** Write the domain of the function shown in interval notation.
- **Level 2, interval:** Write the interval of x-values where the function shown is decreasing.
- **Level 2, whole number:** Find the average rate of change of f(x) = x³ − x from x = 1 to x = 3.
- **Level 2, choice:** A tank drains as shown. Which domain fits this situation?
- **Level 3, choose all:** The function f is even and its graph passes through (3, −5). Select every statement that must be true.
- **Mistakes to diagnose:** gives the range when the domain was asked for (`domain_range_swap`); names an increasing or decreasing interval with y-values (`interval_in_y`); gives an even function the symmetry of an odd one (`even_odd_swap`); gives the change in f(x) without dividing by the change in x (`rate_of_change_vs_value`).
- **Lesson picture:** One graph with its domain marked along the x-axis and its range along the y-axis.
- **Room for variety:** about 160 (16 graph shapes × 10+ placements, 5 settings).

### 1.2 Parent Functions, Shifts & Reflections

- **Level 1, choice:** Which equation matches the graph?
- **Level 2, point:** The point (4, −3) is on y = f(x). Write the matching point on y = f(x − 2) + 5.
- **Level 2, choice:** Which description gives the change from y = f(x) to y = −f(x) + 3?
- **Level 3, choice:** The graph of y = √x is reflected across the y-axis, then shifted 3 units right. Which rule gives the new graph?
- **Mistakes to diagnose:** moves the graph left for x − h (`horiz_shift_direction_flip`); reflects across the wrong axis (`reflection_axis_swap`); treats a change to x as a change to y (`inside_outside_change`).
- **Lesson picture:** The six parent graphs, each with one shifted copy.
- **Room for variety:** about 200 (8 parent functions × 25+ moves).

### 1.3 Stretches, Compressions & Order of Moves

- **Level 1, point:** The point (6, 4) is on y = f(x). Write the matching point on y = f(2x).
- **Level 2, point:** The point (6, 4) is on y = f(x). Write the matching point on y = 3f(x) − 5.
- **Level 2, choice:** Which moves, in order, change y = f(x) into y = 2f(x) + 3?
- **Level 3, choice:** The graph of f is shifted 4 units right, then every x-coordinate is halved. Which rule gives the new graph?
- **Mistakes to diagnose:** doubles the x-coordinates for f(2x) (`horizontal_scale_inverted`); shifts before stretching when the stretch comes first (`order_of_moves`); reads f(2x − 4) as a shift of 4 in place of 2 (`shift_not_factored`).
- **Lesson picture:** One point followed through a stretch, then a shift, with both positions labeled.
- **Room for variety:** about 200 (10 rules × 20+ points).

### 1.4 Piecewise, Step & Absolute-Value Functions

- **Level 1, whole number:** Use the piecewise rule shown. Find f(−2).
- **Level 2, choice:** Which graph matches the piecewise rule?
- **Level 2, decimal:** A garage charges for each hour or part of an hour, as shown. Find the cost of parking for 3.2 hours.
- **Level 3, whole number:** f(x) = 3x + k when x < 2, and f(x) = x² + 5 when x ≥ 2. Find the value of k that makes the two pieces meet.
- **Mistakes to diagnose:** uses the wrong rule at the boundary (`boundary_wrong_piece`); uses both rules for one input (`both_pieces_added`); rounds down when the step rule rounds up (`step_rounding`).
- **Lesson picture:** Two pieces with one open and one closed point at the boundary.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

### 1.5 Combining & Composing Functions

- **Level 1, whole number:** f(x) = x² − 3 and g(x) = 2x + 1. Find f(g(2)).
- **Level 2, expression:** f(x) = x² − 3 and g(x) = 2x + 1. Find (f ∘ g)(x). Expand and simplify.
- **Level 2, choice:** What is the domain of (f/g)(x)?
- **Level 3, expression:** f(g(x)) = 2x − 5 and g(x) = x − 3. Write f(x). Simplify.
- **Mistakes to diagnose:** finds g(f(x)) when f(g(x)) was asked for (`composition_order_reversed`); multiplies the functions in place of composing them (`compose_as_product`); keeps inputs that make a denominator zero (`domain_exclusion_forgotten`); adds a to the end of f(x) to get f(x + a) (`input_added_to_output`).
- **Lesson picture:** Two machines in a row, with the lesson's numbers passing through.
- **Room for variety:** about 200 (5 function pairs × 40+ number sets).

### 1.6 Inverse Functions

- **Level 1, whole number:** The table shows values of f. Find f⁻¹(5).
- **Level 2, expression:** f(x) = (2x + 7)/3. Write f⁻¹(x).
- **Level 2, choice:** Are f and g inverses? Choose the answer with the correct reason.
- **Level 3, choice:** f(x) = (x − 3)² + 1. Which limit on the domain gives f an inverse function?
- **Mistakes to diagnose:** writes 1/f(x) for f⁻¹(x) (`inverse_as_reciprocal`); undoes the steps in the original order (`undo_order_wrong`); gives an inverse to a function that is not one-to-one (`restriction_missed`); changes the signs in f(x) in place of undoing its steps (`inverse_as_opposite`); finds f(5) when f⁻¹(5) was asked for (`inverse_evaluated_as_function`).
- **Lesson picture:** A graph and its inverse mirrored across the line y = x.
- **Room for variety:** about 180 (6 function types × 30+ sets).

**Hardest level in this unit, sample:** f(x) = (x − 3)² + 1 with x ≥ 3. Write f⁻¹(x) and its domain, then find f⁻¹(10).

*Answer:* f⁻¹(x) = 3 + √(x − 1) with domain x ≥ 1, and f⁻¹(10) = 6.

**Explain it (2 points, never counts toward passing):** Explain why f(x) = x² has no inverse function on all real numbers, and give a domain where it does.

*Full credit:* (1) Two inputs, such as 2 and −2, share an output. (2) A domain such as x ≥ 0.

## Unit 2: Quadratics, Complex Numbers & Systems

Stretch Algebra 1 quadratics: see hidden structure, solve equations with no real solutions, and handle systems with curves or three variables.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 2.1 Quadratic Structure & Substitution | A-SSE.A.2, A-REI.B.4 | `alg.quad.solve_roots.structure` | typed | Yes | — | contrast card | Algebra 1 7.1, Algebra 1 7.3 |
| 2.2 Complex Numbers | N-CN.A.1–3 | `num.complex.ops.arithmetic` | typed | Yes | — | U2.M1 | Algebra 1 5.2, Algebra 1 8.1 |
| 2.3 Quadratics with Complex Solutions | N-CN.C.7, A-REI.B.4b | `alg.quad.solve_roots.complex` | typed | Yes | — | contrast card | 2.2, Algebra 1 7.3 |
| 2.4 Quadratic Inequalities | A-CED.A.1 | `alg.ineq.quadratic` | typed | — | Yes | U2.M2 | Algebra 1 1.7, Algebra 1 6.3 |
| 2.5 Systems in Three Variables | A-CED.A.3, A-REI.C.6 | `alg.systems.linear_solve.three_var` | typed | Yes | Yes | contrast card | Algebra 1 2.3, Algebra 1 2.6 |
| 2.6 Nonlinear Systems: Lines, Parabolas & Circles | A-REI.C.7 | `alg.systems.nonlinear_tangency.curves` | typed | Yes | — | contrast card | Algebra 1 7.6, 2.1 |

### 2.1 Quadratic Structure & Substitution

- **Level 1, list:** Solve 2x² − 5x − 3 = 0. List every solution.
- **Level 2, list:** Solve x² − 6x + 2 = 0. Give exact answers.
- **Level 2, list:** Solve (2x − 1)² = 5(2x − 1). List every solution.
- **Level 3, list:** Solve x⁴ − 13x² + 36 = 0. List every solution.
- **Mistakes to diagnose:** reports the substituted value in place of x (`stopped_at_u`); takes only the positive square root (`missing_plus_minus`); divides both sides by an expression that can be zero (`divided_by_variable_lost_root`); sets each factor equal to 0 when the product equals another number (`quadratic_missing_zero`).
- **Lesson picture:** A quartic rewritten as a quadratic, with matching parts shaded.
- **Room for variety:** about 200 (5 structures × 40+ sets).

### 2.2 Complex Numbers

- **Level 1, complex:** Simplify √(−48).
- **Level 2, complex:** Multiply (2 + 3i)(1 − 4i). Write your answer in a + bi form.
- **Level 2, choice:** Which value equals i²⁷?
- **Level 3, complex:** Write (5 + i)/(2 − 3i) in a + bi form.
- **Mistakes to diagnose:** replaces i² with 1 (`i_squared_positive`); multiplies √(−4) and √(−9) before taking out i (`negative_radicals_multiplied`); multiplies only the denominator by the conjugate (`conjugate_one_part`); leaves i under the radical, as in 4√(3i) (`i_left_under_radical`).
- **Lesson picture:** The complex plane with 3 + 2i, its conjugate and its product with i.
- **Room for variety:** about 240 (4 types × 60+ sets).

### 2.3 Quadratics with Complex Solutions

- **Level 1, choice:** The discriminant is −20. Which statement describes the solutions?
- **Level 2, list:** Solve x² − 4x + 13 = 0. List every solution in a + bi form.
- **Level 2, list:** Solve 2x² + 2x + 5 = 0. List every solution in a + bi form.
- **Level 3, equation:** A quadratic equation with real coefficients has the solution 3 − 2i. Write the equation in the form x² + bx + c = 0.
- **Mistakes to diagnose:** says there is no solution when only real solutions are missing (`complex_called_no_solution`); divides only one part of the numerator by 2a (`partial_division`); forgets that complex solutions come in pairs (`conjugate_missed`).
- **Lesson picture:** Three parabolas: two crossings, one touch and none, with their solutions.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 2.4 Quadratic Inequalities

- **Level 1, choice:** Use the graph. For which x-values is f(x) < 0?
- **Level 2, interval:** Solve x² − 2x − 15 > 0. Write the solution in interval notation.
- **Level 2, interval:** A ball's height in feet after t seconds is h = −16t² + 64t. When is it above 48 feet? Write the answer in interval notation.
- **Level 3, choice:** For which values of k is x² + kx + 9 > 0 true for every real number x?
- **Mistakes to diagnose:** gives the boundary values as the whole solution (`boundary_only`); chooses between the zeros when the answer is outside them (`between_outside_swap`); divides by a negative number without turning the sign around (`inequality_flip_missed`).
- **Lesson picture:** A parabola above a number line, with the sign of each region marked.
- **Room for variety:** about 200 (4 types × 50+ sets, 5 settings).

### 2.5 Systems in Three Variables

- **Level 1, ordered triple:** Solve x + 2y − z = 3, y + z = 5 and 2z = 6. Write (x, y, z).
- **Level 2, ordered triple:** Solve the system. Write (x, y, z).
- **Level 2, choice:** Which system models the ticket sales?
- **Level 3, equation:** A parabola passes through (1, 4), (2, 9) and (−1, 6). Write its equation in the form y = ax² + bx + c.
- **Mistakes to diagnose:** eliminates different variables from the two pairs (`different_variable_eliminated`); loses a sign when subtracting equations (`elimination_sign_slip`); stops after finding two of the three values (`system_half_solution`).
- **Lesson picture:** Three equations shrinking to two, then to one.
- **Room for variety:** about 160 (4 types × 40+ sets, 5 settings).

### 2.6 Nonlinear Systems: Lines, Parabolas & Circles

- **Level 1, whole number:** Use the graph. How many real solutions does the system have?
- **Level 2, list:** Solve x² + y² = 25 and y = x + 1. List the x-coordinate of every solution.
- **Level 2, point:** The line y = 2x − 2 touches the parabola y = x² − 4x + 7 at one point. Write that point.
- **Level 3, list:** The line y = x + k touches the circle x² + y² = 8 at exactly one point. List every possible value of k.
- **Mistakes to diagnose:** squares x + 1 as x² + 1 (`freshman_dream`); joins an x-value with the other solution's y-value (`pairs_mismatched`); counts a point of tangency as two solutions (`tangent_counted_twice`); finds only one of two solutions (`system_half_solution`).
- **Lesson picture:** A circle with one line crossing it, one touching it and one missing it.
- **Room for variety:** about 180 (4 types × 45+ sets).

**Hardest level in this unit, sample:** x² + bx + c = 0 has real coefficients, and one solution is (8 + i)/(2 − i). Find b and c.

*Answer:* (8 + i)(2 + i)/5 = (15 + 10i)/5 = 3 + 2i. The other solution is 3 − 2i, so b = −6 and c = 13.

**Explain it (2 points, never counts toward passing):** A student writes √(−4) · √(−9) = √36 = 6. Explain the mistake.

*Full credit:* (1) The product is −6. (2) It is 2i · 3i = 6i², and the rule for multiplying roots does not hold when both numbers are negative.

## Unit 3: Polynomials

Factor, divide and find every zero, then connect each zero to what the graph does there.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 3.1 Polynomial Operations & Identities | A-APR.A.1, C.4 | `alg.poly.multiply_special.identities` | typed | Yes | — | contrast card | Algebra 1 5.1, Algebra 1 5.2 |
| 3.2 Factoring Higher-Degree Polynomials | A-SSE.A.2 | `alg.poly.ops_factoring.higher_degree` | typed | Yes | — | contrast card | Algebra 1 5.6, Algebra 1 5.3 |
| 3.3 Dividing Polynomials | A-APR.D.6 | `alg.poly.division` | typed | Yes | — | contrast card | 3.1, Algebra 1 5.2 |
| 3.4 Remainder & Factor Theorems | A-APR.B.2 | `alg.poly.zeros_remainder.theorems` | typed | — | — | U3.M1 | 3.3, Algebra 1 3.1 |
| 3.5 Finding Every Zero | A-APR.B.3, N-CN.C.8–9 (+) | `alg.poly.zeros_factor_theorem.complex` | typed | Yes | — | contrast card | 3.4, 2.3 |
| 3.6 Graphs of Polynomial Functions | F-IF.C.7c, A-APR.B.3 | `alg.poly.graphs` | choice | — | Yes | U3.M2 | 3.5, Algebra 1 6.3 |
| 3.7 The Binomial Theorem & Pascal's Triangle | A-APR.C.5 (+) | `alg.poly.binomial_identity.expansion` | typed | Yes | — | contrast card | 3.1, Algebra 1 5.2 |

### 3.1 Polynomial Operations & Identities

- **Level 1, expression:** Subtract and simplify. Write the answer in standard form.
- **Level 2, expression:** Multiply and simplify: (2x − 3)(x² − 4x + 5).
- **Level 2, choice:** Which work shows that the identity is true for every value of x?
- **Level 3, whole number:** x² + y² = 40 and xy = 12. Find (x + y)².
- **Mistakes to diagnose:** subtracts only the first term (`distribute_negative_dropped`); squares a sum term by term (`freshman_dream`); accepts one number check as proof of an identity (`example_as_proof`); turns 3(x + 1)² into (3x + 3)² (`coefficient_into_power`).
- **Lesson picture:** An area model for a binomial times a trinomial.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 3.2 Factoring Higher-Degree Polynomials

- **Level 1, expression:** Factor completely: x³ − 27.
- **Level 2, expression:** Factor completely: 2x⁴ − 32.
- **Level 2, expression:** Factor completely: x³ + 2x² − 9x − 18.
- **Level 3, expression:** Factor completely: x⁶ − 64.
- **Mistakes to diagnose:** writes a³ + b³ as (a + b)³ (`cube_sum_as_cube`); uses 2ab for the middle term of the cube pattern (`cube_trinomial_doubled`); leaves a factor that can still be factored (`factoring_stopped_early`); gives solutions for x when only factoring was asked for (`expression_solved_as_equation`).
- **Lesson picture:** A cube with a smaller cube removed, cut into three blocks.
- **Room for variety:** about 160 (5 patterns × 32+ sets).

### 3.3 Dividing Polynomials

- **Level 1, expression:** Divide x³ + x² − 10x + 8 by x − 2. Write the quotient.
- **Level 2, whole number:** Find the remainder when 2x³ − 5x + 4 is divided by x + 2.
- **Level 2, expression:** Divide x³ + x² − x + 2 by x − 2. Write the quotient plus the remainder over the divisor.
- **Level 3, expression:** Divide 2x⁴ − 3x³ + x − 5 by x² − 2x + 1. Write the quotient plus the remainder over the divisor.
- **Mistakes to diagnose:** leaves out a zero for a missing power (`missing_zero_term`); uses −2 when dividing by x − 2 (`synthetic_sign_wrong`); adds a row that should be subtracted (`subtraction_sign_in_division`).
- **Lesson picture:** Whole-number long division beside the same steps with polynomials.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 3.4 Remainder & Factor Theorems

- **Level 1, whole number:** p(x) = x³ − 4x + 1. Find the remainder when p(x) is divided by x − 3.
- **Level 2, choice:** Which binomial is a factor of p(x)?
- **Level 2, whole number:** x + 2 is a factor of x³ + kx² − 4x − 12. Find k.
- **Level 3, expression:** p(x) leaves remainder 5 when divided by x − 1, and −4 when divided by x + 2. Find the remainder when p(x) is divided by (x − 1)(x + 2).
- **Mistakes to diagnose:** tests p(2) for the factor x + 2 (`factor_root_sign_flip`); reports the quotient in place of the remainder (`remainder_quotient_swap`); calls x − c a factor when p(c) is not zero (`nonzero_remainder_ignored`).
- **Lesson picture:** A graph of p with p(3) marked beside the matching division.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 3.5 Finding Every Zero

- **Level 1, choice:** Which list gives every possible rational zero?
- **Level 2, list:** Find every zero of x³ − 2x² − 5x + 6.
- **Level 2, expression:** A degree 3 polynomial has real coefficients, leading coefficient 1, and zeros 2 and 3i. Write it in standard form. Expand and simplify.
- **Level 3, list:** Find every zero of x³ − 5x² + 17x − 13. Include complex zeros.
- **Mistakes to diagnose:** divides factors of the leading coefficient by factors of the constant (`p_over_q_inverted`); stops at the real zeros (`complex_zeros_missed`); leaves out the conjugate of a complex zero (`conjugate_missed`).
- **Lesson picture:** A cubic with one real zero, beside its three zeros in the complex plane.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 3.6 Graphs of Polynomial Functions

- **Level 1, choice:** Which statement describes the end behavior of the graph?
- **Level 2, choice:** Which equation could match the graph?
- **Level 2, expression:** Squares with side x are cut from the corners of a 12-inch by 8-inch sheet, and the sides are folded up. Write the volume of the box as a product.
- **Level 3, expression:** The graph crosses the x-axis at −2, touches it at 1 and passes through (0, −4). Write the rule in factored form, using the lowest possible degree.
- **Mistakes to diagnose:** has the graph cross at a zero of even multiplicity (`multiplicity_parity`); reads end behavior from the constant (`end_behavior_wrong_term`); leaves out the leading coefficient (`scale_factor_missed`); writes the factor x + 4 for a zero at 4 (`factor_root_sign_flip`).
- **Lesson picture:** One polynomial that crosses at one zero and touches at another.
- **Room for variety:** about 160 (8 zero patterns × 20+ sets, 5 settings).

### 3.7 The Binomial Theorem & Pascal's Triangle

- **Level 1, whole number:** Find the coefficient of x² in the expansion of (x + 1)⁵.
- **Level 2, expression:** Expand and simplify: (x + 2)⁴.
- **Level 2, whole number:** Find the coefficient of x³ in the expansion of (2x − 1)⁵.
- **Level 3, whole number:** Find the constant term in the expansion of (x + 2/x)⁶.
- **Mistakes to diagnose:** raises x to the power but not its coefficient (`coefficient_not_raised`); uses the wrong row or position in Pascal's triangle (`term_index_off_by_one`); keeps every term positive when expanding a difference (`binomial_signs_not_alternated`).
- **Lesson picture:** Pascal's triangle beside the matching expansions.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** A degree 4 polynomial has real coefficients, a zero of multiplicity 2 at 1, and a zero at 2 − i. Its y-intercept is 10. Find p(2).

*Answer:* p(x) = a(x − 1)²(x² − 4x + 5). p(0) = 5a = 10, so a = 2 and p(2) = 2 · 1 · 1 = 2.

**Explain it (2 points, never counts toward passing):** Can a cubic polynomial with real coefficients have no real zeros? Explain.

*Full credit:* (1) No. (2) Non-real zeros come in pairs, so at least one of the three is real; or its ends go in opposite directions.

## Unit 4: Rational Exponents & Radical Functions

Roots of any index, their graphs, and the first full treatment of false solutions.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 4.1 nth Roots & Rational Exponents | N-RN.A.1–2, B.3 | `fn.exp.laws_rational.nth_roots` | typed | Yes | — | contrast card | Algebra 1 4.1, Algebra 1 8.1 |
| 4.2 Operations with Radicals of Any Index | N-RN.A.2 | `alg.radicals.mul_rationalize.higher_index` | typed | Yes | — | contrast card | 4.1, Algebra 1 8.2 |
| 4.3 Graphs of Radical Functions | F-IF.C.7b, F-BF.B.3 | `fn.graph.radical` | typed | — | — | contrast card | 1.2, 1.1 |
| 4.4 Radical Equations & False Solutions | A-REI.A.2 | `alg.radicals.equations_extraneous.two_radicals` | typed | Yes | — | U4.M1 | Algebra 1 8.4, 2.1 |
| 4.5 Radical Models & Rearranging Formulas | A-CED.A.4, F-BF.B.4a | `alg.radicals.models` | typed | — | Yes | contrast card | 4.4, Algebra 1 1.5 |

### 4.1 nth Roots & Rational Exponents

- **Level 1, whole number:** Evaluate 16^(3/4).
- **Level 2, expression:** Write x^(1/2) · x^(2/3) as a single power of x.
- **Level 2, choice:** Which statement about the sum of a rational number and an irrational number is always true?
- **Level 3, expression:** Simplify (27x⁶y⁻³)^(2/3). Write the answer with positive exponents.
- **Mistakes to diagnose:** uses the denominator as the power (`power_root_swap`); multiplies the exponents of a product (`exponent_add_vs_mult`); turns a negative exponent into a negative number (`neg_exponent_flips_sign`); treats a fractional exponent as a reciprocal (`fraction_exponent_as_reciprocal`).
- **Lesson picture:** One value reached two ways: root first, then power first.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 4.2 Operations with Radicals of Any Index

- **Level 1, radical:** Simplify the radical: ∛54.
- **Level 2, radical:** Simplify ∛16 + 5∛2.
- **Level 2, expression:** Simplify the radical: ∛(24x⁵).
- **Level 3, radical:** Rationalize the denominator and simplify: 6/(√5 − √2).
- **Mistakes to diagnose:** takes out a square from a cube root (`index_ignored`); adds the numbers under the radicals (`radical_distribution_error`); multiplies by the same binomial, not its conjugate (`conjugate_sign_kept`).
- **Lesson picture:** ∛54 drawn as groups of three equal factors.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 4.3 Graphs of Radical Functions

- **Level 1, interval:** Write the domain of f(x) = √(x − 4) + 1 in interval notation.
- **Level 2, interval:** Write the range of f(x) = −2√(x + 3) + 5 in interval notation.
- **Level 2, choice:** Which equation matches the graph?
- **Level 3, interval:** Write the domain of f(x) = √(x² − 9) in interval notation.
- **Mistakes to diagnose:** starts the graph on the wrong side of the y-axis (`horiz_shift_direction_flip`); limits the domain of a cube root to x ≥ 0 (`cube_root_restricted`); gives the range as if the graph opened upward (`range_reflection_missed`).
- **Lesson picture:** Square root and cube root graphs with their domains marked.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 4.4 Radical Equations & False Solutions

- **Level 1, whole number:** Solve ∛(2x − 1) = 3.
- **Level 2, list:** Solve √(2x + 3) = x. List every solution.
- **Level 2, list:** Solve x^(2/3) = 9. List every real solution.
- **Level 3, list:** Solve √(x + 7) − √x = 1. List every solution.
- **Mistakes to diagnose:** keeps a value that fails in the original equation (`extraneous_root_unchecked`); squares each term of a sum separately (`squared_term_by_term`); loses the negative solution of an even power (`missing_plus_minus`).
- **Lesson picture:** y = √(2x + 3) with y = x and y = −x, showing where the false solution comes from.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 4.5 Radical Models & Rearranging Formulas

- **Level 1, choice:** T = 2π√(L/32). Which equation gives L in terms of T?
- **Level 2, decimal:** A pendulum's period is T = 2π√(L/32) seconds, with L in feet. Find L when T = 3. Round to the nearest tenth.
- **Level 2, choice:** V = (4/3)πr³. Which equation gives r in terms of V?
- **Level 3, whole number:** Speed is s = √(30fd), where d is the skid length and f does not change. The speed doubles. By what factor does the skid length grow?
- **Mistakes to diagnose:** squares before the radical is alone (`undo_order_wrong`); squares the radical but not the number multiplying it (`coefficient_not_squared`); assumes that doubling one quantity doubles the other (`linear_thinking`).
- **Lesson picture:** A pendulum at two lengths with its period graph.
- **Room for variety:** about 160 (6 formulas × 27+ sets, 6 settings).

**Hardest level in this unit, sample:** Solve √(3x + 1) − √(x − 1) = 2. Explain why both values must be checked.

*Answer:* Isolating and squaring twice gives (x − 1)² = 4(x − 1), so x = 1 or x = 5. Squaring can create false solutions, but here both check: 2 − 0 = 2 and 4 − 2 = 2.

**Explain it (2 points, never counts toward passing):** Solving √(2x + 3) = x gives 3 and −1. Explain where the extra value came from.

*Full credit:* (1) −1 fails, because the left side is 1. (2) Squaring makes 1 and −1 look equal.

## Unit 5: Rational Expressions & Functions

Fractions with polynomials in them: the arithmetic first, then graphs, equations and models.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 5.1 Simplifying Rational Expressions & Excluded Values | A-APR.D.6 | `alg.rational.division_holes.simplify` | typed | Yes | — | contrast card | Algebra 1 5.6, Prealgebra 2.1 |
| 5.2 Multiplying & Dividing Rational Expressions | A-APR.D.7 (+) | `alg.rational.mul_div` | typed | Yes | — | contrast card | 5.1, Prealgebra 2.3 |
| 5.3 Adding & Subtracting; Complex Fractions | A-APR.D.7 (+) | `alg.rational.add_sub` | typed | Yes | — | contrast card | 5.1, Prealgebra 2.2 |
| 5.4 Graphs of Rational Functions | F-IF.C.7d (+) | `alg.rational.graphs` | typed | — | — | U5.M1 | 5.1, 1.2 |
| 5.5 Rational Equations & Inequalities | A-REI.A.2 | `alg.rational.equations` | typed | Yes | — | contrast card | 5.3, 4.4 |
| 5.6 Rational Models: Variation, Work & Averages | A-CED.A.1–2 | `alg.rational.models` | typed | — | Yes | contrast card | 5.5, Prealgebra 6.2 |

### 5.1 Simplifying Rational Expressions & Excluded Values

- **Level 1, list:** List every value of x that is excluded from (x + 5)/(x² − x − 6).
- **Level 2, expression:** Simplify (x² + 5x + 6)/(x² − 4). Write the answer in lowest terms.
- **Level 2, choice:** Which value is excluded from the original expression but not from the simplified one?
- **Level 3, expression:** Simplify (6 − x − x²)/(x² − 4). Write the answer in lowest terms.
- **Mistakes to diagnose:** cancels terms that are added, not multiplied (`cancel_terms_not_factors`); drops an excluded value after canceling (`domain_exclusion_forgotten`); misses the −1 from factors such as 2 − x and x − 2 (`opposite_factor_missed`); subtracts matching terms or divides only the coefficients (`cancel_by_subtracting`).
- **Lesson picture:** A numeric fraction and a rational expression reduced side by side.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 5.2 Multiplying & Dividing Rational Expressions

- **Level 1, expression:** Multiply. Write the answer in lowest terms.
- **Level 2, expression:** Divide. Write the answer in lowest terms.
- **Level 2, list:** List every value of x that is excluded from the division problem.
- **Level 3, expression:** A rectangle has area (x² − 9)/(x² + 2x) and width (x − 3)/x. Find its length. Write the answer in lowest terms.
- **Mistakes to diagnose:** flips the first fraction in place of the second (`wrong_fraction_flipped`); cancels before factoring (`cancel_terms_not_factors`); forgets that the divisor itself cannot equal zero (`divisor_zero_missed`).
- **Lesson picture:** Two factored fractions with matching factors crossed out in pairs.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 5.3 Adding & Subtracting; Complex Fractions

- **Level 1, expression:** Add. Write the answer as one fraction in lowest terms.
- **Level 2, expression:** Add 2/(x + 1) + 3/(x − 1). Write the answer as one fraction in lowest terms.
- **Level 2, expression:** Subtract x/(x − 2) − 8/(x² − 4). Write the answer as one fraction in lowest terms.
- **Level 3, expression:** Simplify (1 − 4/x²)/(1 + 2/x). Write the answer as one fraction in lowest terms.
- **Mistakes to diagnose:** adds the denominators (`denominators_added`); subtracts only the first term of the second numerator (`distribute_negative_dropped`); changes a denominator without changing its numerator (`numerator_not_scaled`); clears the denominators as if the expression were an equation (`expression_cleared_like_equation`).
- **Lesson picture:** Fraction bars showing why a common denominator is needed, then the same idea with x.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 5.4 Graphs of Rational Functions

- **Level 1, equation:** Write the equation of the vertical asymptote of f(x) = 3/(x − 4).
- **Level 2, equation:** Write the equation of the horizontal asymptote of f(x) = (6x² − 1)/(2x² + x).
- **Level 2, point:** The graph of f(x) = (x² − x − 6)/(x − 3) has a hole. Write its coordinates.
- **Level 3, choice:** Which function has a hole at x = 2, a vertical asymptote x = −1 and a horizontal asymptote y = 3?
- **Mistakes to diagnose:** draws an asymptote where a factor cancels (`hole_called_asymptote`); finds the horizontal asymptote from the wrong terms (`degree_comparison_wrong`); claims that a graph can never cross its horizontal asymptote (`horizontal_never_crossed`).
- **Lesson picture:** One graph with a hole, a vertical asymptote and a horizontal asymptote.
- **Room for variety:** about 180 (6 graph types × 30+ sets).

### 5.5 Rational Equations & Inequalities

- **Level 1, list:** Solve 3/(x − 2) = 5/x. List every solution.
- **Level 2, list:** Solve 1/x + 1/(x + 3) = 1/2. List every solution.
- **Level 2, list:** Solve x/(x − 3) = 3/(x − 3) + 2. List every solution, or enter "no solution."
- **Level 3, interval:** Solve (x − 4)/(x + 1) ≤ 0. Write the solution in interval notation.
- **Mistakes to diagnose:** keeps a value that makes a denominator zero (`extraneous_root_unchecked`); multiplies only the fractions by the common denominator (`lcd_missed_a_term`); cross-multiplies when one side is a sum (`cross_multiply_sum`).
- **Lesson picture:** An equation with each denominator cleared, and the excluded values listed first.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 5.6 Rational Models: Variation, Work & Averages

- **Level 1, whole number:** y varies inversely with x, and y = 12 when x = 5. Find y when x = 4.
- **Level 2, decimal:** Ana paints a room in 4 hours and Ben in 6 hours. Find how many hours they need together. Give an exact decimal.
- **Level 2, choice:** Which equation models the trip?
- **Level 3, whole number:** Making x shirts costs 500 + 8x dollars. Find the fewest shirts that bring the average cost to $10.50 or less.
- **Mistakes to diagnose:** adds or averages the times in place of adding rates (`times_added_not_rates`); uses y = kx for an inverse relationship (`direct_inverse_swap`); averages two speeds driven over equal distances (`average_speed_averaged`).
- **Lesson picture:** Average cost falling toward the cost of one shirt.
- **Room for variety:** about 200 (4 types × 50+ sets, 6 settings).

**Hardest level in this unit, sample:** Solve x/(x − 2) + 2/(x + 3) = 10/(x² + x − 6).

*Answer:* Clearing denominators gives x² + 5x − 14 = 0, so x = 2 or x = −7. Since 2 is excluded, the only solution is −7.

**Explain it (2 points, never counts toward passing):** Are (x² − 9)/(x − 3) and x + 3 the same function? Explain.

*Full credit:* (1) No. (2) The first is undefined at x = 3, where its graph has a hole at (3, 6).

## Unit 6: Exponential & Logarithmic Functions

Growth, the number e, and the logarithm as the function that finds an exponent.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 6.1 Exponential Functions & Their Graphs | F-IF.C.7e, F-BF.B.3 | `fn.exp.graphs.transformations` | typed | — | — | contrast card | Algebra 1 4.2, 1.2 |
| 6.2 Growth, Decay & Equivalent Rates | F-IF.C.8b, A-SSE.B.3c, F-LE.B.5 | `fn.exp.period_rewrites.equivalent` | typed | — | Yes | contrast card | Algebra 1 4.3, Algebra 1 4.1 |
| 6.3 The Number e & Continuous Growth | F-IF.C.8b, F-LE.B.5 | `fn.exp.continuous` | typed | — | Yes | U6.M1 | 6.2, Algebra 1 4.3 |
| 6.4 Logarithms as Exponents | F-BF.B.5 (+), F-LE.A.4 | `fn.log.meaning` | typed | — | — | U6.M2 | 1.6, Algebra 1 4.1 |
| 6.5 Graphs of Logarithmic Functions | F-IF.C.7e, F-BF.B.5 (+) | `fn.log.graphs` | typed | — | — | contrast card | 6.4, 6.1 |
| 6.6 Properties of Logarithms & Change of Base | F-BF.B.5 (+), F-LE.A.4 | `fn.log.properties` | typed | Yes | — | contrast card | 6.4, Algebra 1 4.1 |

### 6.1 Exponential Functions & Their Graphs

- **Level 1, equation:** Write the equation of the asymptote of f(x) = 3 · 2ˣ − 5.
- **Level 2, interval:** Write the range of f(x) = −2 · 3ˣ + 4 in interval notation.
- **Level 2, choice:** Which equation matches the graph?
- **Level 3, expression:** f(x) = a · bˣ + k has the asymptote y = 3 and passes through (0, 8) and (2, 23). Write f(x).
- **Mistakes to diagnose:** gives a as the y-intercept when the graph is shifted (`exp_shifted_yintercept_trap`); turns 3 · 2ˣ into 6ˣ (`coefficient_base_multiplied`); leaves the asymptote at y = 0 after a vertical shift (`asymptote_not_shifted`).
- **Lesson picture:** A growth curve and its shifted copy, each with its asymptote.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 6.2 Growth, Decay & Equivalent Rates

- **Level 1, choice:** A population is P = 450(0.92)ᵗ after t years. Which statement describes the yearly change?
- **Level 2, decimal:** A balance grows 9% per year. Find the equivalent monthly growth, as a percent. Round to the nearest hundredth.
- **Level 2, choice:** Which function doubles every 3 years?
- **Level 3, expression:** A colony starts at 200 cells and triples every 8 hours. Write the number of cells after t hours.
- **Mistakes to diagnose:** uses the percent lost as the base (`decay_rate_as_base`); writes 3^(8t) for tripling every 8 hours (`exp_period_mult_vs_div`); divides the yearly rate by 12 (`rate_divided_not_rooted`); uses a monthly rate with an exponent in years (`rate_exponent_unit_mismatch`); uses 1 + r for a decrease (`decay_written_as_growth`).
- **Lesson picture:** One curve with yearly steps and monthly steps marked.
- **Room for variety:** about 200 (4 types × 50+ sets, 6 settings).

### 6.3 The Number e & Continuous Growth

- **Level 1, choice:** Which function shows continuous decay at 3% per year?
- **Level 2, decimal:** $2,000 earns 4% interest compounded continuously. Find the balance after 5 years. Round to the nearest hundredth.
- **Level 2, choice:** Interest is compounded more and more often at the same yearly rate. What happens to the balance after one year?
- **Level 3, decimal:** A balance grows continuously at 6% per year. Find the actual percent increase in one year. Round to the nearest hundredth.
- **Mistakes to diagnose:** treats e as an unknown and not as a number (`e_as_variable`); uses 4 in the exponent for 4% (`percent_not_decimal`); treats a continuous rate as the yearly percent increase (`continuous_annual_same`).
- **Lesson picture:** (1 + 1/n)ⁿ leveling off as n grows.
- **Room for variety:** about 160 (4 types × 40+ sets, 5 settings).

### 6.4 Logarithms as Exponents

- **Level 1, whole number:** Evaluate log₂ 32.
- **Level 2, choice:** Which exponential equation says the same thing as log₅ x = 3?
- **Level 2, fraction:** Evaluate log₈ 4. Write the answer as a fraction.
- **Level 3, choice:** Between which two consecutive whole numbers is log₃ 50?
- **Mistakes to diagnose:** divides 32 by 2 (`log_as_division`); swaps the base and the result (`log_base_argument_swap`); gives a value for the logarithm of a negative number (`log_of_negative`).
- **Lesson picture:** The same fact written as a power and as a logarithm, with colors for each part.
- **Room for variety:** about 160 (8 bases × 20+ values).

### 6.5 Graphs of Logarithmic Functions

- **Level 1, equation:** Write the equation of the vertical asymptote of f(x) = log₂(x − 3).
- **Level 2, interval:** Write the domain of f(x) = log(5 − 2x) in interval notation.
- **Level 2, choice:** Which equation matches the graph?
- **Level 3, expression:** f(x) = 2^(x − 1) + 3. Write f⁻¹(x).
- **Mistakes to diagnose:** gives a logarithm a horizontal asymptote (`log_asymptote_horizontal`); moves the asymptote the wrong way (`horiz_shift_direction_flip`); gives the domain of the exponential, not of its inverse (`domain_range_swap`).
- **Lesson picture:** 2ˣ and log₂ x mirrored across y = x, with both asymptotes.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.6 Properties of Logarithms & Change of Base

- **Level 1, whole number:** Evaluate log₆ 4 + log₆ 9.
- **Level 2, expression:** Expand log₂(8x³/y), where x and y are positive.
- **Level 2, expression:** Write 2 ln x + ln 5 − ln y as a single logarithm.
- **Level 2, decimal:** Find log₅ 40. Round to the nearest hundredth.
- **Level 3, expression:** p is the base-b logarithm of 2, and q is the base-b logarithm of 3. Write the base-b logarithm of 72 in terms of p and q.
- **Mistakes to diagnose:** writes log(a + b) as log a + log b (`log_of_sum_split`); turns (log a)/(log b) into log a − log b (`log_quotient_misread`); treats (log x)² as 2 log x (`log_power_on_whole`); factors out "log" as if it were a variable (`log_factored_out`); combines logarithms before moving a coefficient into the exponent (`log_coefficient_skipped`).
- **Lesson picture:** Exponent rules beside the log rules they produce.
- **Room for variety:** about 200 (5 types × 40+ sets).

**Hardest level in this unit, sample:** f(x) = 3 · 2^(x + 1) − 6. Write f⁻¹(x) and its domain, then find f⁻¹(18).

*Answer:* f⁻¹(x) = log₂((x + 6)/3) − 1 with domain x > −6, and f⁻¹(18) = log₂ 8 − 1 = 2.

**Explain it (2 points, never counts toward passing):** Without a calculator, explain which two whole numbers log₂ 50 is between.

*Full credit:* (1) 5 and 6. (2) 2⁵ = 32 and 2⁶ = 64.

## Unit 7: Exponential & Logarithmic Equations and Models

Use logarithms to solve, then choose and test models for real data.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 7.1 Exponential Equations | F-LE.A.4 | `fn.exp.solve` | typed | Yes | — | contrast card | 6.4, 6.6 |
| 7.2 Logarithmic Equations | F-LE.A.4, A-REI.A.2 | `fn.log.equations` | typed | Yes | — | contrast card | 6.6, 4.4 |
| 7.3 Half-Life, Doubling & Cooling | F-LE.A.4, A-CED.A.1, F-BF.A.1b | `fn.exp.growth_decay.solve_time` | typed | — | Yes | contrast card | 7.1, 6.2 |
| 7.4 Choosing & Testing a Model | S-ID.B.6a, F-LE.A.1, F-IF.C.9 | `stats.bivar.scatter_residuals.model_choice` | choice | — | Yes | U7.M1 | Algebra 1 4.5, Algebra 1 9.5 |
| 7.5 Solving Equations with Graphs & Tables | A-REI.D.11 | `fn.graph.solve_by_intersection` | typed | — | — | contrast card | 7.1, Algebra 1 2.1 |

### 7.1 Exponential Equations

- **Level 1, whole number:** Solve 4^(x + 1) = 8^(x − 1).
- **Level 2, expression:** Solve 5 · 2ˣ = 60. Give the exact answer.
- **Level 2, decimal:** Solve 300e^(0.05t) = 450. Round to the nearest hundredth.
- **Level 3, list:** Solve e^(2x) − 5eˣ + 6 = 0. Give exact answers.
- **Mistakes to diagnose:** multiplies the coefficient and the base first (`coefficient_base_multiplied`); takes the logarithm of each term in a sum (`log_term_by_term`); divides by 2 to undo an exponent on 2 (`divided_by_base`).
- **Lesson picture:** One equation solved three ways: same base, logarithm and graph.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 7.2 Logarithmic Equations

- **Level 1, whole number:** Solve log₃(x − 2) = 4.
- **Level 2, expression:** Solve ln(3x) = 2. Give the exact answer.
- **Level 2, list:** Solve log₂ x + log₂(x − 2) = 3. List every solution.
- **Level 3, list:** Solve 2 log₃ x − log₃(x − 2) = 2. List every solution.
- **Mistakes to diagnose:** keeps a value that needs the logarithm of a negative number (`extraneous_root_unchecked`); splits a logarithm across addition (`log_of_sum_split`); removes the logarithm from one side without changing the other (`log_dropped`).
- **Lesson picture:** The two log graphs from an equation, showing where each one exists.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 7.3 Half-Life, Doubling & Cooling

- **Level 1, choice:** A 40 mg sample has a half-life of 8 days. Which model gives the amount after t days?
- **Level 2, decimal:** A 40 mg sample has a half-life of 8 days. Find when 6 mg is left. Round to the nearest tenth of a day.
- **Level 2, decimal:** A town grows 7% per year. Find how many years it takes to double. Round to the nearest tenth.
- **Level 3, decimal:** Coffee at 180°F cools in a 70°F room to 150°F after 10 minutes. The difference from room temperature decays exponentially. Find when the coffee is 100°F. Round to the nearest minute.
- **Mistakes to diagnose:** models the temperature itself, not its difference from the room (`asymptote_not_removed`); says that two half-lives remove everything (`linear_thinking`); multiplies by the half-life in the exponent (`exp_period_mult_vs_div`); rounds the rate before using it to find the time (`rounded_too_early`).
- **Lesson picture:** A decay curve with each half-life marked.
- **Room for variety:** about 200 (4 types × 50+ sets, 8 settings).

### 7.4 Choosing & Testing a Model

- **Level 1, choice:** Which type of function fits the data in the table?
- **Level 2, choice:** Which model does the residual plot support?
- **Level 2, decimal:** Use the model shown to predict the value in year 12. Round to the nearest tenth.
- **Level 3, choice:** The model fits years 0 to 10 well. Which statement best judges its prediction for year 40?
- **Mistakes to diagnose:** chooses a model from only two points (`two_points_prove_pattern`); trusts a high r even though the residuals curve (`correlation_hides_curve`); trusts a prediction far outside the data (`extrapolation_trusted`).
- **Lesson picture:** One data set with a linear fit and an exponential fit, and both residual plots.
- **Room for variety:** about 120 (4 model types × 30+ data sets, 8 settings).

### 7.5 Solving Equations with Graphs & Tables

- **Level 1, whole number:** The graphs of f and g are shown. How many solutions does f(x) = g(x) have in this window?
- **Level 2, list:** Use the graph. List every solution of f(x) = g(x).
- **Level 2, decimal:** Use the table to solve 2ˣ = x + 4 for the positive solution. Round to the nearest tenth.
- **Level 3, choice:** Which interval contains a solution of eˣ = 5 − x²?
- **Mistakes to diagnose:** gives the y-value of the intersection (`wrong_coordinate_reported`); reports where one graph meets the x-axis (`zeros_not_intersections`); assumes there are no solutions outside the picture (`window_too_small`).
- **Lesson picture:** Two curves that cross twice, with the x-values dropped to the axis.
- **Room for variety:** about 120 (8 function pairs × 15+ sets).

**Hardest level in this unit, sample:** Solve 2 · 9ˣ − 7 · 3ˣ + 3 = 0. Give exact answers.

*Answer:* With u = 3ˣ, 2u² − 7u + 3 = 0, so u = 3 or u = 1/2. Then x = 1 or x = −log₃ 2.

**Explain it (2 points, never counts toward passing):** A linear model has r = 0.97, but its residuals form a U shape. Is it a good model? Explain.

*Full credit:* (1) Not the best one. (2) A pattern in the residuals means the line misses a curve.

## Unit 8: Sequences & Series

Patterns written two ways, sums found without adding every term, and the math of saving and borrowing.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 8.1 Arithmetic & Geometric Sequences | F-BF.A.2, F-IF.A.3 | `alg.sequences.arith_geo.rules` | typed | Yes | — | contrast card | Algebra 1 3.6, Algebra 1 4.4 |
| 8.2 Sigma Notation & Arithmetic Series | A-SSE.B.4 (support) | `alg.sequences.arithmetic_series` | typed | Yes | — | contrast card | 8.1, Algebra 1 3.6 |
| 8.3 Finite Geometric Series | A-SSE.B.4 | `alg.sequences.geometric_series` | typed | Yes | — | contrast card | 8.1, Algebra 1 4.4 |
| 8.4 Infinite Geometric Series | A-SSE.B.4 (extension) | `alg.sequences.infinite_series` | typed | — | Yes | U8.M1 | 8.3, Prealgebra 2.3 |
| 8.5 Saving & Borrowing with Series | A-SSE.B.4, F-BF.A.1a | `alg.sequences.finance_models` | typed | — | Yes | contrast card | 8.3, 6.2 |

### 8.1 Arithmetic & Geometric Sequences

- **Level 1, whole number:** The first term is 5, and each later term is 3 less than twice the term before it. Find the 4th term.
- **Level 2, expression:** Write an explicit rule for the nth term of 3, 6, 12, 24, …
- **Level 2, choice:** Which recursive rule gives the same sequence as aₙ = 4n − 1?
- **Level 3, whole number:** In an arithmetic sequence, the 4th term is 17 and the 10th term is 47. Find the 25th term.
- **Mistakes to diagnose:** multiplies by n where n − 1 is needed (`sequence_term_slip`); uses a common difference for a geometric sequence (`difference_ratio_swap`); gives a recursive rule with no starting value (`first_term_missing`); gives an explicit rule when a recursive one was asked for (`explicit_recursive_swap`).
- **Lesson picture:** The same sequence as a table, a graph and two rules.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 8.2 Sigma Notation & Arithmetic Series

- **Level 1, whole number:** Find the sum of 3k − 1 for k = 1 to 4, written in sigma notation.
- **Level 2, whole number:** Find the sum 7 + 11 + 15 + … + 83.
- **Level 2, choice:** Which sigma expression gives the sum shown?
- **Level 3, whole number:** The first n terms of 5 + 8 + 11 + … add to 258. Find n.
- **Mistakes to diagnose:** counts one term too many or too few (`term_count_off_by_one`); forgets to divide by 2 (`pairs_not_halved`); gives the last term when the sum was asked for (`term_vs_sum`).
- **Lesson picture:** A staircase and its copy forming a rectangle.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 8.3 Finite Geometric Series

- **Level 1, whole number:** Find the sum of the first 10 terms of 3 + 6 + 12 + …
- **Level 2, choice:** S is the sum of a geometric series with ratio r. Why does S − rS leave only two terms?
- **Level 2, whole number:** Find the sum of 2(3)^(k − 1) for k = 1 to 6, written in sigma notation.
- **Level 3, whole number:** A geometric series starts with 5, has ratio 2 and adds to 635. Find the number of terms.
- **Mistakes to diagnose:** uses n − 1 as the exponent in the sum formula (`sum_exponent_off_by_one`); gives the last term when the sum was asked for (`term_vs_sum`); drops the sign of a negative ratio (`ratio_sign_lost`); starts at the second term or adds the wrong number of terms (`term_count_off_by_one`).
- **Lesson picture:** S and rS lined up so the matching terms cancel.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 8.4 Infinite Geometric Series

- **Level 1, choice:** Which infinite series has a finite sum?
- **Level 2, whole number:** Find the sum of the infinite series 4 + 8/3 + 16/9 + …
- **Level 2, fraction:** Write 0.272727… as a fraction in lowest terms.
- **Level 3, whole number:** A ball dropped from 12 feet always bounces back to 3/4 of its last height. Find the total distance it travels, in feet.
- **Mistakes to diagnose:** uses the formula when the ratio is 1 or more, or −1 or less (`diverging_sum_used`); counts each bounce up but not down (`bounce_counted_once`); says every endless sum is infinite (`infinite_means_unbounded`).
- **Lesson picture:** A square filled by halves: 1/2, 1/4, 1/8 and so on.
- **Room for variety:** about 120 (4 types × 30+ sets, 5 settings).

### 8.5 Saving & Borrowing with Series

- **Level 1, choice:** Which recursive rule gives the balance after each month?
- **Level 2, decimal:** You deposit $100 at the end of each month in an account that earns 0.5% per month. Find the balance after 24 months. Round to the nearest hundredth.
- **Level 2, decimal:** A $12,000 loan charges 0.5% interest per month for 48 months. Find the monthly payment. Round to the nearest hundredth.
- **Level 3, decimal:** A patient takes 200 mg of a drug daily, and 30% of any amount remains a day later. After many days, find the amount right after a dose. Round to the nearest tenth.
- **Mistakes to diagnose:** uses a yearly rate with monthly payments (`rate_period_mismatch`); multiplies the payment by the number of months (`interest_ignored`); gives the last deposit a month of interest it did not earn (`payment_timing_off`).
- **Lesson picture:** Each deposit on a timeline, growing for a different number of months.
- **Room for variety:** about 200 (4 types × 50+ sets, 6 settings).

**Hardest level in this unit, sample:** Find the fewest terms of 5 + 10 + 20 + … that add to more than 5,000, and give that sum.

*Answer:* 5(2ⁿ − 1) > 5000 means 2ⁿ > 1001, so n = 10. The sum is 5 · 1023 = 5115.

**Explain it (2 points, never counts toward passing):** Use a geometric series to explain why 0.999… equals 1.

*Full credit:* (1) 0.9 + 0.09 + … has first term 0.9 and ratio 0.1. (2) The sum is 0.9/(1 − 0.1) = 1.

## Unit 9: Trigonometric Functions

Move trigonometry off the triangle and onto the circle, then use waves to model things that repeat.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 9.1 Angles of Rotation & Radians | F-TF.A.1 | `trig.unit_circle.radians.rotation` | typed | — | Yes | contrast card | Geometry 9.6, Prealgebra 6.3 |
| 9.2 Sine, Cosine & Tangent on the Unit Circle | F-TF.A.2 | `trig.unit_circle.definitions` | typed | — | — | U9.M1 | 9.1, Geometry 8.3 |
| 9.3 Exact Values & Reference Angles | F-TF.A.3–4 (+) | `trig.unit_circle.exact_values` | typed | Yes | — | contrast card | 9.2, Geometry 8.2 |
| 9.4 Graphs of Sine & Cosine | F-IF.C.7e, F-BF.B.3 | `trig.graphs.amplitude_period` | typed | — | — | U9.M2 | 9.2, 1.3 |
| 9.5 Phase Shifts & the Tangent Graph | F-IF.C.7e, F-TF.A.4 (+) | `trig.graphs.phase_tangent` | choice | — | — | contrast card | 9.4, 1.3 |
| 9.6 Modeling Things That Repeat | F-TF.B.5 | `trig.graphs.models` | typed | — | Yes | contrast card | 9.4, 9.5 |
| 9.7 The Pythagorean Identity & Trig Equations | F-TF.C.8 | `trig.identities.pythagorean` | typed | Yes | — | contrast card | 9.2, 9.3 |

### 9.1 Angles of Rotation & Radians

- **Level 1, expression:** Convert 210° to radians. Leave your answer in terms of π.
- **Level 2, whole number:** Find the smallest positive angle, in degrees, with the same terminal side as −480°.
- **Level 2, choice:** In which quadrant is the terminal side of an angle of 5 radians?
- **Level 3, whole number:** A wheel with radius 14 inches turns at 5 radians per second. Find how many inches a point on its rim travels in 8 seconds.
- **Mistakes to diagnose:** multiplies by 180/π to change degrees to radians (`conversion_inverted`); turns clockwise for a positive angle (`rotation_direction`); treats 5 radians as 5 degrees (`radian_read_as_degree`).
- **Lesson picture:** One angle drawn as a turn, a full extra turn and a negative turn.
- **Room for variety:** about 160 (4 types × 40+ sets, 5 settings).

### 9.2 Sine, Cosine & Tangent on the Unit Circle

- **Level 1, fraction:** The terminal side of θ meets the unit circle at (−3/5, 4/5). Write cos θ as a fraction.
- **Level 2, choice:** sin θ < 0 and tan θ > 0. In which quadrant is θ?
- **Level 2, fraction:** The terminal side of θ passes through (−5, 12). Write sin θ as a fraction in lowest terms.
- **Level 3, choice:** sin θ = k, and θ is in Quadrant I. Which expression equals sin(θ + π)?
- **Mistakes to diagnose:** reads sine from the x-coordinate (`sin_cos_coordinate_swap`); gives a positive value where the quadrant makes it negative (`quadrant_sign_lost`); uses the coordinates when the point is not on the unit circle (`radius_not_one`).
- **Lesson picture:** The unit circle with one point's height and side distance marked.
- **Room for variety:** about 160 (10 triples × 4 quadrants × 4 questions).

### 9.3 Exact Values & Reference Angles

- **Level 1, whole number:** Find the reference angle for 305°, in degrees.
- **Level 2, radical:** Find the exact value of cos(5π/6).
- **Level 2, radical:** Find the exact value of tan(4π/3).
- **Level 3, list:** List every θ with 0 ≤ θ < 2π and cos θ = −1/2. Leave your answers in terms of π.
- **Mistakes to diagnose:** swaps the values for 30° and 60° (`special_triangle_ratio_swap`); measures the reference angle from the y-axis (`reference_from_y_axis`); lists one solution when a second quadrant has another (`one_angle_only`).
- **Lesson picture:** The same triangle placed in all four quadrants.
- **Room for variety:** about 96 (16 angles × 3 functions × 2 units).

### 9.4 Graphs of Sine & Cosine

- **Level 1, whole number:** Find the amplitude of y = −3 sin(2x) + 1.
- **Level 2, whole number:** Find the period of y = cos(πx/4).
- **Level 2, choice:** Which equation matches the graph?
- **Level 3, equation:** A cosine graph has a maximum of 7 at x = 0 and its next minimum of −1 at x = π/2. Write its equation in the form y = A cos(Bx) + D.
- **Mistakes to diagnose:** gives B as the period (`period_is_coefficient`); uses the distance from maximum to minimum (`amplitude_full_height`); leaves out the vertical shift (`midline_missed`); uses π/B for the period of sine or cosine (`period_half_of_two_pi`).
- **Lesson picture:** One wave with amplitude, midline and period marked.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 9.5 Phase Shifts & the Tangent Graph

- **Level 1, choice:** How is the graph of y = sin(x − π/3) shifted from y = sin x?
- **Level 2, choice:** Which equation matches the graph?
- **Level 2, expression:** Find the period of y = tan(2x). Leave your answer in terms of π.
- **Level 3, choose all:** Select every function whose graph is the same as y = sin x.
- **Mistakes to diagnose:** reads sin(2x − π) as a shift of π in place of π/2 (`shift_not_factored`); uses 2π as the period of tangent (`tangent_period_doubled`); shifts the wave the wrong way (`horiz_shift_direction_flip`).
- **Lesson picture:** Sine and cosine on one grid, a quarter period apart.
- **Room for variety:** about 120 (4 types × 30+ sets).

### 9.6 Modeling Things That Repeat

- **Level 1, whole number:** A Ferris wheel rider is 15 feet up at the lowest point and 135 feet up at the highest. Find the height of the midline.
- **Level 2, choice:** Which function models the rider's height?
- **Level 2, decimal:** The model gives the depth of water in a harbor. Find the depth after 4 hours. Round to the nearest tenth.
- **Level 3, whole number:** h = 75 − 60 cos(πt/6) gives a rider's height in feet after t minutes. Find the first time the rider is 105 feet up.
- **Mistakes to diagnose:** uses sine when the motion starts at its lowest point (`starting_point_wrong`); uses the time from low to high as the full period (`half_period_used`); calculates in degree mode (`deg_rad_mode_mismatch`); gives the time when the height was asked for, or the reverse (`time_value_swap`).
- **Lesson picture:** A wheel beside the wave it makes.
- **Room for variety:** about 160 (4 types × 40+ sets, 7 settings).

### 9.7 The Pythagorean Identity & Trig Equations

- **Level 1, choice:** Which expression equals 1 − sin²θ for every θ?
- **Level 2, fraction:** sin θ = 3/5, and θ is in Quadrant II. Write cos θ as a fraction.
- **Level 2, choice:** Which step uses x² + y² = 1 to prove the identity?
- **Level 3, list:** Solve 2cos²θ − cos θ − 1 = 0 for 0 ≤ θ < 2π. List every solution in terms of π.
- **Mistakes to diagnose:** writes sin θ + cos θ = 1 (`identity_unsquared`); chooses the positive root in every quadrant (`quadrant_sign_lost`); divides by a trig function that can be zero (`divided_by_variable_lost_root`).
- **Lesson picture:** The right triangle inside the unit circle with legs cos θ and sin θ.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** Solve 2 sin²θ + 3 cos θ = 3 for 0 ≤ θ < 2π.

*Answer:* Replacing sin²θ gives 2cos²θ − 3cos θ + 1 = 0, so cos θ = 1 or 1/2. Then θ = 0, π/3 or 5π/3.

**Explain it (2 points, never counts toward passing):** Explain why sin θ = 0.6 has two solutions for 0 ≤ θ < 2π.

*Full credit:* (1) One is in Quadrant I and one in Quadrant II. (2) Two points on the unit circle have height 0.6.

## Unit 10: Probability & Counting

Moved here from Geometry by the owner. Events, independence, conditional probability, counting and fair decisions.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 10.1 Events, Venn Diagrams & the Addition Rule | S-CP.A.1, B.7 | `stats.prob.events_addition` | typed | — | Yes | contrast card | Algebra 1 9.3, Prealgebra 2.1 |
| 10.2 Independent Events & the Multiplication Rule | S-CP.A.2, B.8 (+) | `stats.prob.independence` | typed | — | Yes | contrast card | 10.1, Prealgebra 2.3 |
| 10.3 Conditional Probability | S-CP.A.3–6 | `stats.prob.two_way_conditional.formula` | typed | — | Yes | U10.M1 | 10.2, Algebra 1 9.3 |
| 10.4 Counting: Permutations & Combinations | S-CP.B.9 (+) | `stats.counting.perm_comb` | typed | — | Yes | U10.M2 | 10.1, 3.7 |
| 10.5 Expected Value, Repeated Trials & Fair Decisions | S-MD.B.5–7 (+) | `stats.counting.expected.decisions` | typed | — | Yes | contrast card | 10.2, 10.4 |

### 10.1 Events, Venn Diagrams & the Addition Rule

- **Level 1, fraction:** Use the Venn diagram. Find the probability that a student plays a sport or an instrument. Write the answer in lowest terms.
- **Level 2, fraction:** One card is drawn from a standard deck. Find the probability that it is a heart or a king. Write the answer in lowest terms.
- **Level 2, choice:** Which event is the complement of "at least one is late"?
- **Level 3, fraction:** Two number cubes are rolled. Find the probability that at least one shows a 6. Write the answer in lowest terms.
- **Mistakes to diagnose:** adds both probabilities without removing the overlap (`overlap_counted_twice`); finds the overlap when "or" was asked for (`or_and_swap`); takes "all" as the opposite of "at least one" (`complement_wrong`).
- **Lesson picture:** A Venn diagram with counts in all four regions.
- **Room for variety:** about 200 (4 types × 50+ sets, 8 settings).

### 10.2 Independent Events & the Multiplication Rule

- **Level 1, fraction:** The events are independent. Find the probability that both happen. Write the answer in lowest terms.
- **Level 2, choice:** Are the events independent? Choose the answer with the correct reason.
- **Level 2, fraction:** A bag has 5 red and 7 blue marbles. Two are drawn without replacement. Find the probability that both are red. Write the answer in lowest terms.
- **Level 3, decimal:** Each of 3 backup batteries works with probability 0.8, independently. Find the probability that at least one works. Give an exact decimal.
- **Mistakes to diagnose:** keeps the total the same after a draw without replacement (`replacement_assumed`); calls events independent because they cannot happen together (`exclusive_called_independent`); adds the probabilities for "and" (`independent_added`); compares P(A or B), not P(A and B), with P(A) · P(B) (`independence_wrong_test`); finds that the two numbers differ but still calls the events independent (`independence_reversed`).
- **Lesson picture:** Two tree diagrams: with and without replacement.
- **Room for variety:** about 180 (4 types × 45+ sets, 8 settings).

### 10.3 Conditional Probability

- **Level 1, fraction:** Use the table. Find the probability that a student has a job, given that the student is a senior. Write the answer in lowest terms.
- **Level 2, fraction:** P(A and B) = 3/20 and P(B) = 2/5. Find P(A | B). Write the answer in lowest terms.
- **Level 2, choice:** Which probability matches the sentence?
- **Level 3, fraction:** Of 10,000 people, 1% have a condition. A test finds 90% of them and wrongly flags 5% of the others. Find the probability that a flagged person has it. Write the answer in lowest terms.
- **Mistakes to diagnose:** finds P(B | A) when P(A | B) was asked for (`conditional_reversed`); divides by the whole group in place of the given group (`joint_for_conditional`); gives the test's accuracy as the answer (`base_rate_ignored`).
- **Lesson picture:** A two-way table with only the given row kept in color.
- **Room for variety:** about 200 (4 types × 50+ sets, 8 settings).

### 10.4 Counting: Permutations & Combinations

- **Level 1, choice:** Does order matter here? Choose the answer with the correct reason.
- **Level 2, whole number:** Eight runners race. In how many ways can first, second and third place be filled?
- **Level 2, whole number:** In how many ways can a committee of 4 be chosen from 10 people?
- **Level 3, fraction:** Three students are chosen at random from 5 juniors and 4 seniors. Find the probability of exactly 2 juniors. Write the answer in lowest terms.
- **Mistakes to diagnose:** counts orders when only the group matters, or the reverse (`order_matters_swap`); adds the choices at each stage in place of multiplying (`stages_added`); counts the juniors but not the ways to choose the senior (`one_group_forgotten`).
- **Lesson picture:** Six orders of three letters collapsing into one group.
- **Room for variety:** about 160 (4 types × 40+ sets, 7 settings).

### 10.5 Expected Value, Repeated Trials & Fair Decisions

- **Level 1, decimal:** Use the table. Find the expected value. Give an exact decimal.
- **Level 2, choice:** Which plan costs less on average? Choose the answer with the correct reason.
- **Level 2, fraction:** A fair coin is tossed 5 times. Find the probability of exactly 2 heads. Write the answer in lowest terms.
- **Level 3, decimal:** A ticket wins $20 with probability 0.1 and $5 with probability 0.3. Find the ticket price, in dollars, that makes the game fair. Give an exact decimal.
- **Mistakes to diagnose:** averages the outcomes and ignores their probabilities (`outcomes_averaged`); leaves the price out of the comparison (`cost_to_play_forgotten`); finds one order and forgets the others (`arrangements_not_counted`).
- **Lesson picture:** Outcomes and probabilities balanced at the expected value.
- **Room for variety:** about 160 (4 types × 40+ sets, 7 settings).

**Hardest level in this unit, sample:** A bag has 6 red and 4 blue marbles, and 3 are drawn without replacement. Given that at least one is blue, find the probability that exactly two are blue.

*Answer:* 36 of the 120 draws have exactly two blue, and 120 − 20 = 100 have at least one. The probability is 36/100 = 9/25.

**Explain it (2 points, never counts toward passing):** P(A) = 0.4, P(B) = 0.5 and P(A and B) = 0.1. Are A and B independent? Can both happen? Explain.

*Full credit:* (1) Not independent, but both can happen. (2) 0.4 · 0.5 = 0.2, not 0.1, and 0.1 is not 0.

## Unit 11: Statistics & Inference

What a sample can and cannot tell you, using the normal curve, simulation and study design.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 11.1 The Normal Curve & the 68–95–99.7 Rule | S-ID.A.4 | `stats.spread.normal` | typed | — | Yes | contrast card | Algebra 1 9.2, Algebra 1 9.1 |
| 11.2 z-Scores & Areas Under the Curve | S-ID.A.4 | `stats.spread.normal.z_scores` | typed | — | Yes | contrast card | 11.1, Algebra 1 1.5 |
| 11.3 Samples, Surveys & Experiments | S-IC.A.1, B.3 | `stats.inf.sampling_moe_scope.design` | choice | — | — | contrast card | Algebra 1 9.5, 10.1 |
| 11.4 Sampling Variability & Simulation | S-IC.A.2 | `stats.inf.simulation` | typed | — | — | U11.M1 | 11.3, 10.1 |
| 11.5 Estimates & Margin of Error | S-IC.B.4 | `stats.inf.margin_error` | typed | — | — | contrast card | 11.4, 11.3 |
| 11.6 Comparing Treatments & Judging Reports | S-IC.B.5–6 | `stats.inf.experiment_compare` | choice | — | — | U11.M2 | 11.4, 11.3 |

### 11.1 The Normal Curve & the 68–95–99.7 Rule

- **Level 1, whole number:** Scores are normal with mean 70 and standard deviation 4. About what percent are between 66 and 74?
- **Level 2, decimal:** Scores are normal with mean 70 and standard deviation 4. Use the 68–95–99.7 rule. About what percent are above 78?
- **Level 2, choice:** For which data set would a normal model be a poor choice?
- **Level 3, whole number:** 1,200 heights are normal with mean 68 inches and standard deviation 3 inches. Use the 68–95–99.7 rule. About how many are between 62 and 71 inches?
- **Mistakes to diagnose:** gives both tails when only one was asked for (`tail_not_halved`); counts the wrong number of standard deviations from the mean (`sd_count_wrong`); uses the rule on strongly skewed data (`normal_assumed`).
- **Lesson picture:** A normal curve with the percent in each region.
- **Room for variety:** about 180 (4 types × 45+ sets, 6 settings).

### 11.2 z-Scores & Areas Under the Curve

- **Level 1, decimal:** A score is 82, the mean is 70 and the standard deviation is 8. Find the z-score. Give an exact decimal.
- **Level 2, choice:** Which student did better compared with the group? Choose the answer with the correct reason.
- **Level 2, decimal:** Use the table of areas shown. Find the percent of values above the given score. Round to the nearest tenth.
- **Level 3, whole number:** Scores are normal with mean 500 and standard deviation 100. Use the table of areas shown. Find the lowest score in the top 10%. Round to the nearest whole number.
- **Mistakes to diagnose:** compares raw scores from different groups (`raw_scores_compared`); gives the area below when the area above was asked for (`area_side_swap`); subtracts the score from the mean (`z_sign_flip`).
- **Lesson picture:** Two different normal curves lined up on one z-axis.
- **Room for variety:** about 180 (4 types × 45+ sets, 6 settings).

### 11.3 Samples, Surveys & Experiments

- **Level 1, choice:** Which type of study is described?
- **Level 2, choice:** Which change would do the most to reduce bias in this survey?
- **Level 2, choice:** Why are the subjects assigned to groups at random?
- **Level 3, choose all:** Select every conclusion that this study's design supports.
- **Mistakes to diagnose:** blames bias on a small sample, or thinks a larger one removes it (`big_sample_fixes_bias`); mixes up choosing people at random and assigning them at random (`random_sample_vs_assignment`); claims a cause from an observational study (`correlation_as_causation`).
- **Lesson picture:** A grid: random sampling or not, random assignment or not, and what each allows.
- **Room for variety:** about 96 (24 studies × 4 questions, 24 settings).

### 11.4 Sampling Variability & Simulation

- **Level 1, choice:** Which simulation fits the claim?
- **Level 2, decimal:** The dot plot shows 100 simulated results. Estimate the probability of a result of 14 or more. Give an exact decimal.
- **Level 2, choice:** Is the observed result surprising if the claim is true? Choose the answer with the correct reason.
- **Level 3, choice:** The sample size is made 4 times as large. How does the spread of the simulated results change?
- **Mistakes to diagnose:** treats a rare result as one that cannot happen (`unlikely_called_impossible`); expects every sample to match the claim exactly (`sample_equals_population`); thinks larger samples vary more (`larger_sample_more_spread`); judges by how close the result looks to the claim and ignores the spread of the simulated results (`spread_ignored`).
- **Lesson picture:** A dot plot of simulated results with the observed result marked.
- **Room for variety:** about 120 (15 claims × 8+ data sets).

### 11.5 Estimates & Margin of Error

- **Level 1, whole number:** A poll finds 54% support with a margin of error of 3 percentage points. Find the low end of the interval, as a percent.
- **Level 2, decimal:** Simulated sample percents have a standard deviation of 2.4 percentage points. Use two standard deviations. Find the margin of error. Give an exact decimal.
- **Level 2, choice:** Which conclusion does the interval support?
- **Level 3, whole number:** A poll's margin of error must be cut in half. By what factor must the sample size grow?
- **Mistakes to diagnose:** uses one standard deviation in place of two (`one_sd_margin`); thinks the margin of error includes bias (`moe_covers_bias`); doubles the sample size to halve the margin (`moe_sample_size_linear`); sees that a value is outside the interval but not that the whole interval is above it (`interval_side_ignored`).
- **Lesson picture:** Many samples' intervals, most of them containing the true value.
- **Room for variety:** about 120 (4 types × 30+ sets).

### 11.6 Comparing Treatments & Judging Reports

- **Level 1, decimal:** Find the difference between the mean of the treatment group and the mean of the control group. Give an exact decimal.
- **Level 2, choice:** What does shuffling the results into new groups show?
- **Level 2, decimal:** The plot shows 200 shuffles. Find the fraction of shuffles with a difference at least as large as the one observed. Give an exact decimal.
- **Level 3, choice:** Which conclusion fits both the design and the results?
- **Mistakes to diagnose:** treats any difference as a real effect (`chance_not_considered`); applies results from volunteers to everyone (`scope_too_wide`); says a result that could be chance proves there is no effect (`no_effect_proved`).
- **Lesson picture:** The observed difference marked on a plot of shuffled differences.
- **Room for variety:** about 100 (25 studies × 4 questions).

**Hardest level in this unit, sample:** 60 volunteers are randomly assigned to two study methods. Method A's mean is 4.1 points higher. In 200 shuffles, 6 differences were 4.1 or more. What can be concluded, and for whom?

*Answer:* 6/200 = 0.03, so chance alone rarely gives a difference this large. Random assignment supports a cause. The subjects were volunteers, so the result does not automatically apply to everyone.

**Explain it (2 points, never counts toward passing):** 60 volunteers are randomly assigned to two study methods, and the difference is too large to blame on chance. What can you conclude, and about whom?

*Full credit:* (1) The method likely caused the difference, because of random assignment. (2) It may not apply to people unlike these volunteers.
