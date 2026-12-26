# AP Precalculus course plan: units, skills and questions

**Status:** Stage 1 approved by the owner on 2026-12-26 (`07-cartridge-build-playbook.md`), including the unit order.
**Date:** 2026-12-26
**Course:** `courses/ap-precalc/` (`id: "ap-precalc"`, `subject: "math"`, `syncPrefix: "PC"`), all proposed
**Size:** 11 units, 62 skills, 264 question types, 18 labs

## How to read this

- **Level 1** is a first correct use. **Level 2** is the expected standard. **Level 3** is the ceiling and must stay in the course. Levels are the author's judgment until tested (`v2-handoff.md` decision 19).
- **AP topic** is the College Board topic number the skill covers. Units 1 to 7 cover everything on the exam. Units 9 to 11 cover College Board's Unit 4, which is not on the exam.
- **Answer types** "complex," "vector," "matrix" and "free response" need work first; see `02`, Section 3.
- **Wording** is the instruction the question uses. The grader reads some of these words, so keep them. Numbers in a question are one example; the app generates others.
- **Exam twin:** every typed question type in Units 1 to 7 also needs a four-choice version, because the real exam's first section is all multiple choice. The practice exams use the twins.
- **Room for variety** is a planning estimate against the 40-question minimum. Confirm it by test before a skill is finished.
- **Faded steps** and **word help** are promises: "Yes" means every question type (faded steps) or every story question (word help) has them.
- **Written part:** Units 1 to 7 each end with a short handwritten question in an exam format. `02`, Section 1 maps them.
- **Links** are the earlier skills offered after three misses in a row.

> **Check the official pages first.** Before building a unit, open that unit's pages in the current [AP Precalculus Course and Exam Description](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf) and compare every learning objective with the skills below. Record the date checked in `03`, Section 3. This plan was compared with summaries of those pages, not their exact wording.

## Units at a glance

| Unit | Title | Area | AP exam? | Skills | Days | Labs |
| --- | --- | --- | :---: | ---: | ---: | ---: |
| U1 | Polynomial Functions & Rates of Change | A | Yes | 6 | 13 | 2 |
| U2 | Rational Functions, Transformations & Models | A | Yes | 7 | 15 | 2 |
| U3 | Exponential Functions & Models | B | Yes | 5 | 11 | 2 |
| U4 | Composition, Inverses & Logarithms | B | Yes | 8 | 17 | 2 |
| U5 | Periodic & Sinusoidal Functions | C | Yes | 7 | 15 | 2 |
| U6 | Trigonometric Equations & Identities | C | Yes | 6 | 13 | 2 |
| U7 | Polar Functions | C | Yes | 5 | 11 | 2 |
| U8 | Free-Response Workshop | D | Yes | 4 | 9 | 0 |
| U9 | Parametric Functions & Conics | E | No | 5 | 11 | 1 |
| U10 | Triangles & Vectors | E | No | 4 | 9 | 1 |
| U11 | Matrices | E | No | 5 | 11 | 2 |

Days allow two per skill and one for the unit check.

- **Before the exam:** 48 skills, 8 unit checks, 3 cumulative tests and 2 practice exams of 2 days each make 111 days, about 28 weeks at 4 days a week.
- **After the exam:** 14 skills, 3 unit checks and the Final make 32 days, or 8 weeks.
- **Total:** 143 days, about 36 weeks. This is at the owner's soft cap.

**Areas:** A Change, polynomials and rational functions · B Exponentials and logarithms · C Trigonometry and polar functions · D Exam writing · E After the exam

## Rules for every skill

1. **Four views of every function:** graph, table, formula and words. Each unit's questions use all four.
2. **Value, rate, and change in the rate are three different things.** Every question and explanation says which one it means. "Increasing at a decreasing rate" is not used as a description of how a rate changes.
3. **Reasons are full sentences** that name the function, the interval and the evidence. "It goes up" is never a correct choice.
4. **End behavior uses limit notation** from 1.6 on. A limit of ∞ is explained as "grows past every number," not as a value.
5. **Open or closed intervals both count** when a question asks where a function increases or decreases. The exam no longer tests that difference. Solutions of inequalities and domains still need the right brackets.
6. **Three decimal places.** Calculator answers are rounded to the nearest thousandth in Units 1 to 8, as on the exam, and never before the last step. Units 10 and 11 may use tenths.
7. **Radians throughout Units 5 to 9.** Degrees appear only in Unit 10, always with a degree sign.
8. **Exact first.** Use π, radicals, e and logarithms unless the question asks for rounding.
9. **Check every value in the original equation,** and state domain limits before solving.
10. **Unfinished work is not correct.** Copying the question gets a "keep going" message and never credit.
11. **Models come with limits.** Every modeling answer has units, a sensible domain and one stated assumption.
12. **Name likely sign slips** on every typed algebra question type, even when the skill's own list does not mention one.
13. **Exam wording lives in the exam twins.** Practice questions use the short instructions here. Four-choice twins and Unit 8 follow `05` and the wording table in `04`, Section 4.


## Unit 1: Polynomial Functions & Rates of Change

How quantities change together, how fast they change, and how that rate itself changes. This language is used in every later unit and on every free-response question.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 1.1 How Two Quantities Change Together | 1.1 | `fn.graph.features.covariation` | choice | — | Yes | U1.M1 | Algebra 2 1.1, Algebra 1 3.4 |
| 1.2 Average Rate of Change | 1.2, 1.3 | `fn.graph.rate_of_change.average` | typed | Yes | Yes | contrast card | Algebra 2 1.1, Algebra 1 3.4 |
| 1.3 How Rates Change: Linear, Quadratic & Concavity | 1.1, 1.3 | `fn.graph.rate_of_change.changing` | typed | — | Yes | U1.M2 | 1.2, 1.1 |
| 1.4 Extrema & Points of Inflection | 1.4 | `alg.poly.graphs.extrema_inflection` | choice | — | — | contrast card | 1.3, Algebra 2 3.6 |
| 1.5 Zeros, Multiplicity, Complex Zeros & Symmetry | 1.5 | `alg.poly.zeros_factor_theorem.symmetry` | typed | Yes | — | contrast card | Algebra 2 3.5, Algebra 2 3.6 |
| 1.6 End Behavior & Limit Notation | 1.6 | `alg.poly.graphs.end_limits` | choice | — | — | contrast card | 1.5, Algebra 2 3.6 |

### 1.1 How Two Quantities Change Together

- **Level 1, choice:** Use the graph of f. On which interval is f increasing?
- **Level 2, choice:** Water flows into the bottle shown at a constant rate. Which graph gives the depth of the water as a function of time?
- **Level 2, choice:** f is decreasing, and its graph is concave up. Which table could give values of f?
- **Level 3, choice:** On 0 < t < 5, f is positive and decreasing, and its graph is concave down. Which statement describes the rate of change of f?
- **Mistakes to diagnose:** reads a negative output as a decreasing function (`sign_as_direction`); treats concave down as decreasing (`concavity_as_direction`); draws the shape of the container, not the depth (`graph_as_picture`); says the rate must rise because the output rises (`rate_follows_value`).
- **Lesson picture:** Four curve pieces: rising or falling, each concave up or concave down, with short secant lines drawn on them.
- **Room for variety:** about 160 (4 types × 40+ sets, 8 settings).

### 1.2 Average Rate of Change

- **Level 1, whole number:** f(x) = x³ − 2x. Find the average rate of change of f over the interval [1, 3].
- **Level 2, decimal:** The table gives the temperature of a pond, in °C, at several times. Find the average rate of change from t = 2 to t = 7 hours. Give an exact decimal.
- **Level 2, choice:** Which sentence correctly interprets this average rate of change in the situation?
- **Level 2, decimal:** V(2) = 14, and the average rate of change of V from t = 2 to t = 6 is 3.25. Use this rate to estimate V(5). Give an exact decimal.
- **Level 2, choice:** Average rates of change of f over shorter and shorter intervals that start at x = 2 are shown. Which value best approximates the rate of change of f at x = 2?
- **Level 3, expression:** f(x) = x² + 3x. Find the average rate of change of f over the interval [a, a + h], where h ≠ 0. Simplify.
- **Mistakes to diagnose:** gives the change in output without dividing (`rate_of_change_vs_value`); divides the change in input by the change in output (`rate_inverted`); leaves out the units or reverses them (`rate_units_wrong`); multiplies rate by time and forgets the starting value (`secant_start_forgotten`); uses the right slope from the wrong point (`secant_wrong_point`).
- **Lesson picture:** A curve with one secant line, its rise and run labeled with the lesson's numbers.
- **Room for variety:** about 240 (6 types × 40+ sets, 8 settings).

### 1.3 How Rates Change: Linear, Quadratic & Concavity

- **Level 1, choice:** Over equal steps in x, the average rates of change of f are 3, 5, 7 and 9. Which type of function could f be?
- **Level 2, whole number:** f is a quadratic function with f(0) = 4, f(1) = 7 and f(2) = 14. Find f(3).
- **Level 2, choice:** The table gives values of f at equal steps. Is the graph of f concave up or concave down? Choose the answer with the correct reason.
- **Level 3, choice:** The graph of f is concave down on 0 < x < 6. A secant line through x = 0 and x = 6 is used to estimate f(2). Which statement about the estimate is true?
- **Mistakes to diagnose:** uses first differences where second differences are needed (`first_second_difference_swap`); judges concavity from whether outputs rise or fall (`concavity_as_direction`); compares changes over steps of different sizes (`unequal_steps_ignored`); places the secant line on the wrong side of the curve (`secant_side_swap`).
- **Lesson picture:** A parabola with four equal-width secant lines and their slopes listed in order.
- **Room for variety:** about 180 (4 types × 45+ sets, 6 settings).

### 1.4 Extrema & Points of Inflection

- **Level 1, whole number:** The graph of a polynomial function is shown. How many points of inflection does it have in this window?
- **Level 2, choice:** Use the graph of f. At which labeled point does the rate of change of f stop increasing and start decreasing?
- **Level 2, choice:** A nonconstant polynomial p has zeros at x = −1 and x = 4. Which statement must be true for −1 < x < 4?
- **Level 3, choose all:** p is a nonconstant polynomial with even degree and a negative leading coefficient. Select every statement that must be true.
- **Mistakes to diagnose:** calls every local maximum the absolute maximum (`local_absolute_swap`); marks an extremum where only the concavity changes (`inflection_called_extremum`); gives the input when the maximum value was asked for (`location_value_swap`); forgets the endpoints of a closed domain (`endpoint_ignored`).
- **Lesson picture:** One quartic with its extrema and its points of inflection marked in two different shapes.
- **Room for variety:** about 160 (16 graph shapes × 10+ placements).

### 1.5 Zeros, Multiplicity, Complex Zeros & Symmetry

- **Level 1, list:** p(x) = x(x − 3)²(x + 1). List every zero of p.
- **Level 2, list:** A degree 4 polynomial with real coefficients has the zeros 3i and 2 − i. List every zero.
- **Level 2, interval:** Solve x(x − 2)²(x + 3) ≥ 0. Write the solution in interval notation.
- **Level 2, whole number:** The table gives values of a polynomial function at equal steps in x. Find the least possible degree of the polynomial.
- **Level 3, whole number:** p is an odd polynomial function of degree 5. It has a zero of multiplicity 2 at x = 2, and p(1) = 9. Find p(3).
- **Mistakes to diagnose:** changes the sign at a zero of even multiplicity (`multiplicity_parity`); stops one row early when finding differences (`first_second_difference_swap`); leaves out the conjugate of a complex zero (`conjugate_missed`); gives an odd function the symmetry of an even one (`even_odd_swap`); assumes the leading coefficient is 1 (`scale_factor_missed`).
- **Lesson picture:** A sign line under a graph, with one zero that crosses and one that touches.
- **Room for variety:** about 200 (5 types × 40+ sets).

### 1.6 End Behavior & Limit Notation

- **Level 1, choice:** p(x) = −2x³ + x. Which limit statement describes the graph as x increases without bound?
- **Level 2, choice:** p(x) = 5x⁴ − x⁷. Which pair of limit statements describes both ends of the graph?
- **Level 2, choice:** Which polynomial satisfies both limit statements?
- **Level 3, choice:** p(x) = (3 − x)²(x + 1)(2 − 5x). Which pair of limit statements describes both ends of the graph?
- **Mistakes to diagnose:** reads end behavior from the first term written, not the term of highest degree (`end_behavior_wrong_term`); reverses x → ∞ and x → −∞ (`limit_direction_swap`); treats ∞ as an input that can be substituted (`infinity_as_number`).
- **Lesson picture:** Four end-behavior pictures, each beside its two limit statements.
- **Room for variety:** about 200 (4 types × 50+ sets).

**Hardest level in this unit, sample:** p is a degree 4 polynomial with a zero of multiplicity 2 at −1 and zeros at 1 and 3. Its y-intercept is −6. Find p(2), write limit statements for both ends, and explain how you know that p has an absolute maximum.

*Answer:* p(x) = a(x + 1)²(x − 1)(x − 3) and p(0) = 3a = −6, so a = −2 and p(2) = −2 · 9 · 1 · (−1) = 18. Both limits are −∞. An even-degree polynomial that falls at both ends has an absolute maximum.

## Unit 2: Rational Functions, Transformations & Models

What happens far away and near a break, then how to pick, build and question a model.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 2.1 End Behavior of Rational Functions | 1.7 | `alg.rational.graphs.end_behavior` | typed | — | — | contrast card | 1.6, Algebra 2 5.4 |
| 2.2 Zeros & Signs of Rational Functions | 1.8 | `alg.rational.equations.sign_intervals` | typed | Yes | — | contrast card | Algebra 2 5.5, 1.5 |
| 2.3 Vertical Asymptotes, Holes & One-Sided Limits | 1.9, 1.10 | `alg.rational.graphs.one_sided_limits` | typed | — | — | U2.M1 | 2.2, Algebra 2 5.4 |
| 2.4 Choosing a Useful Form | 1.11 | `alg.rational.division_holes.useful_form` | typed | Yes | — | contrast card | Algebra 2 3.3, Algebra 2 3.7 |
| 2.5 Transformations of Functions | 1.12 | `fn.transform.shifts_scale.domain_range` | typed | — | — | U2.M2 | Algebra 2 1.2, Algebra 2 1.3 |
| 2.6 Choosing a Model & Naming Its Assumptions | 1.13 | `fn.graph.model_choice.assumptions` | choice | — | Yes | contrast card | 1.3, Algebra 2 7.4 |
| 2.7 Building & Using Models | 1.14 | `fn.graph.model_build.polynomial_rational` | typed | — | Yes | contrast card | 2.6, Algebra 2 5.6 |

### 2.1 End Behavior of Rational Functions

- **Level 1, equation:** Write the equation of the horizontal asymptote of f(x) = (4x² − 1)/(2x² + 3x).
- **Level 2, choice:** Which limit statement describes f(x) = (5x − 1)/(x² + 4) as x increases without bound?
- **Level 2, equation:** Write the equation of the slant asymptote of f(x) = (2x² + 3x − 1)/(x − 1).
- **Level 3, choice:** Which rational function satisfies both limit statements?
- **Mistakes to diagnose:** compares the wrong terms or the wrong degrees (`degree_comparison_wrong`); gives only the quotient of the leading terms as the slant asymptote (`slant_constant_missed`); claims that a graph can never cross its horizontal asymptote (`horizontal_never_crossed`).
- **Lesson picture:** Three rational graphs, zoomed far out, beside the simpler functions they come to resemble.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 2.2 Zeros & Signs of Rational Functions

- **Level 1, list:** List every zero of f(x) = (x − 4)(x + 1)/(x + 5).
- **Level 2, list:** List every zero of f(x) = (x² − x − 6)/(x² − 9).
- **Level 2, interval:** Solve (x − 1)/(x + 4) ≥ 0. Write the solution in interval notation.
- **Level 3, interval:** Solve x/(x − 2) < 3. Write the solution in interval notation.
- **Mistakes to diagnose:** counts a hole as a zero (`hole_counted_as_zero`); multiplies both sides by an expression that can be negative (`inequality_cleared_sign`); includes a value that makes the denominator zero (`excluded_endpoint_included`).
- **Lesson picture:** A sign line with zeros as closed points and excluded values as open points.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 2.3 Vertical Asymptotes, Holes & One-Sided Limits

- **Level 1, equation:** Write the equation of the vertical asymptote of f(x) = (x + 1)/(x − 6).
- **Level 2, choice:** Which statement describes f(x) = (x + 1)/(2 − x) as x approaches 2 from the left?
- **Level 2, point:** The graph of f(x) = (x² − x − 6)/(x² − 9) has a hole. Write its coordinates.
- **Level 3, whole number:** f(x) = (x² + kx − 12)/(x − 3) has a hole at x = 3, not a vertical asymptote. Find k.
- **Mistakes to diagnose:** draws an asymptote where a factor cancels (`hole_called_asymptote`); mixes up the left side and the right side (`one_sided_direction`); gives the wrong sign of infinity (`one_sided_sign_swap`); says the hole is on the x-axis because f is undefined there (`hole_height_zero`).
- **Lesson picture:** A graph near a break, with arrows from each side and a small table of values closing in.
- **Room for variety:** about 180 (6 graph types × 30+ sets).

### 2.4 Choosing a Useful Form

- **Level 1, choice:** Which form of the function shows its zeros without more work?
- **Level 2, expression:** Divide 2x² + 3x − 1 by x − 1. Write the quotient plus the remainder over the divisor.
- **Level 2, whole number:** Find the coefficient of x² in the expansion of (3x − 2)⁴.
- **Level 3, expression:** A rational function has the slant asymptote y = x + 2 and the vertical asymptote x = 1, and its graph passes through (2, 7). Write f(x) as the asymptote plus a constant over x − 1.
- **Mistakes to diagnose:** drops the remainder (`remainder_dropped`); leaves out a zero for a missing power (`missing_zero_term`); raises x to the power but not its coefficient (`coefficient_not_raised`).
- **Lesson picture:** One function in factored, expanded and divided form, with the feature each form shows circled.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 2.5 Transformations of Functions

- **Level 1, point:** The point (6, −2) is on y = f(x). Write the matching point on y = −3f(x + 1).
- **Level 2, choice:** The graph of f is shown. Which graph is y = f(2x) − 1?
- **Level 2, interval:** The domain of f is [−4, 8], and g(x) = f(2x) + 3. Write the domain of g in interval notation.
- **Level 3, interval:** The range of f is [−1, 5], and g(x) = 2 − 3f(x − 1). Write the range of g in interval notation.
- **Mistakes to diagnose:** moves the graph the wrong way (`horiz_shift_direction_flip`); doubles the inputs for f(2x) (`horizontal_scale_inverted`); keeps the ends of the range in the old order after a reflection (`range_reflection_missed`); applies a change to x to the range (`inside_outside_change`).
- **Lesson picture:** A box around a graph, showing its domain and range before and after a transformation.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 2.6 Choosing a Model & Naming Its Assumptions

- **Level 1, choice:** Which type of function best fits the pattern in the table?
- **Level 2, choice:** Which assumption does this model depend on?
- **Level 2, interval:** Squares with side x inches are cut from the corners of a 12-inch by 8-inch sheet, and the sides are folded up. Write the domain of the volume function in this situation, in interval notation.
- **Level 2, choice:** One length in a design changes, and the volume depends on it. Which type of function is the natural choice, and why?
- **Level 3, choice:** A model gives 37.6 as the greatest number of buses that a budget covers. Which statement uses the model correctly in this situation?
- **Mistakes to diagnose:** picks a model from the look of the picture and not from how values change (`model_by_looks`); gives the domain of the formula and not of the situation (`context_domain_ignored`); names a result of the model as an assumption (`assumption_called_result`).
- **Lesson picture:** One data set with three candidate models, and the rates of change listed below.
- **Room for variety:** about 160 (32 situations × 5 questions, 32 settings).

### 2.7 Building & Using Models

- **Level 1, whole number:** The brightness of a light varies inversely with the square of the distance from it. Its brightness is 90 units at 2 meters. Find its brightness at 3 meters.
- **Level 2, equation:** A quadratic model passes through (0, 25), (2, 31) and (4, 33). Write its equation in the form y = ax² + bx + c.
- **Level 2, decimal:** Use Desmos to find the cubic regression for the data. Use it to predict the value when x = 7. Round to the nearest thousandth.
- **Level 2, decimal:** A parking garage charges by a piecewise rule, as shown. Find the cost for 5.5 hours. Give an exact decimal.
- **Level 3, decimal:** Squares are cut from the corners of a 14-inch by 10-inch sheet to make an open box. Use Desmos to find the greatest possible volume, in cubic inches. Round to the nearest thousandth.
- **Mistakes to diagnose:** uses 1/d where 1/d² is needed (`inverse_square_as_inverse`); rounds the coefficients before using the model (`rounded_too_early`); gives the size of the cut when the volume was asked for (`location_value_swap`); uses the wrong rule at a boundary (`boundary_wrong_piece`).
- **Lesson picture:** The path from a situation to a table, a rule and a prediction with units.
- **Room for variety:** about 200 (5 model types × 40+ sets, 8 settings).

**Hardest level in this unit, sample:** r(x) = (2x³ + ax² + bx)/(x² − x − 2) has a hole at x = 2 and the slant asymptote y = 2x + 4. Find a, b and the coordinates of the hole.

*Answer:* Dividing gives 2x + (a + 2) plus a remainder, so a = 2. The numerator is 0 at x = 2, so 16 + 4a + 2b = 0 and b = −12. Then r(x) = 2x(x + 3)/(x + 1) for x ≠ 2, and the hole is (2, 20/3).

## Unit 3: Exponential Functions & Models

Repeated multiplication as a function, and the evidence that a model does or does not fit.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 3.1 Constant Differences & Constant Ratios | 2.1, 2.2 | `alg.sequences.arith_geo.as_functions` | typed | Yes | — | contrast card | Algebra 2 8.1, 1.2 |
| 3.2 Exponential Functions: Shape & Limits | 2.3 | `fn.exp.graphs.limits` | typed | — | — | U3.M1 | Algebra 2 6.1, 1.6 |
| 3.3 Rewriting Exponential Expressions | 2.4 | `fn.exp.laws_rational.equivalent_forms` | typed | Yes | — | contrast card | Algebra 2 4.1, Algebra 2 6.2 |
| 3.4 Exponential Models from Points & Data | 2.5 | `fn.exp.growth_decay.data_models` | typed | — | Yes | contrast card | 3.1, Algebra 2 7.3 |
| 3.5 Competing Models, Residuals & Error | 2.6 | `stats.bivar.scatter_residuals.competing_models` | typed | — | Yes | U3.M2 | 3.4, Algebra 2 7.4 |

### 3.1 Constant Differences & Constant Ratios

- **Level 1, whole number:** A geometric sequence has g₀ = 5 and common ratio 3. Find g₄.
- **Level 2, expression:** An arithmetic sequence has a₄ = 17 and a₁₀ = 47. Write aₙ in terms of n.
- **Level 2, choice:** Over equal steps in x, the outputs of f are multiplied by the same number. Which statement about f is true?
- **Level 3, expression:** An exponential function passes through (2, 12) and (5, 96). Write f(x).
- **Mistakes to diagnose:** uses a common difference for a geometric sequence (`difference_ratio_swap`); starts counting at 1 when the sequence starts at 0 (`sequence_term_slip`); divides the total growth by the number of steps (`rate_divided_not_rooted`).
- **Lesson picture:** A line and an exponential curve, each with its equal steps and matching jumps marked.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 3.2 Exponential Functions: Shape & Limits

- **Level 1, interval:** Write the range of f(x) = 4 · 3ˣ − 7 in interval notation.
- **Level 2, choice:** f(x) = −2(0.5)ˣ. Which statement describes both the direction and the concavity of the graph?
- **Level 2, choice:** Which pair of limit statements describes f(x) = 6(0.8)ˣ + 2?
- **Level 3, whole number:** f(x) = a · bˣ + k. At x = 0, 1, 2 and 3 its values are 5, 8, 14 and 26. Find k.
- **Mistakes to diagnose:** assumes every exponential function increases (`exp_always_grows`); leaves the asymptote at y = 0 after a vertical shift (`asymptote_not_shifted`); looks for an extremum or a point of inflection that is not there (`exp_false_turning_point`); checks for a constant ratio before removing the shift (`shift_hides_ratio`).
- **Lesson picture:** The four shapes of a · bˣ, by the sign of a and the size of b.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 3.3 Rewriting Exponential Expressions

- **Level 1, expression:** Write 3 · 9ˣ as a single power of 3.
- **Level 2, choice:** Which function is the same as f(x) = 5 · 2^(x + 3)?
- **Level 2, expression:** Write (1/4)^(x − 1) as a single power of 2.
- **Level 3, decimal:** f(t) = 300(1.6)^(t/5). Write f as 300 · bᵗ. Find b, rounded to the nearest thousandth.
- **Mistakes to diagnose:** multiplies the exponents of a product (`exponent_add_vs_mult`); multiplies the coefficient and the base (`coefficient_base_multiplied`); multiplies by the period in place of dividing (`exp_period_mult_vs_div`); turns a negative exponent into a negative number (`neg_exponent_flips_sign`).
- **Lesson picture:** One graph with two names: a horizontal shift and a vertical stretch of 2ˣ.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 3.4 Exponential Models from Points & Data

- **Level 1, choice:** A sample of 80 mg loses 15% each hour. Which model gives the amount after t hours?
- **Level 2, decimal:** A population grows exponentially from 400 to 520 in 3 years. Find the yearly percent increase. Round to the nearest thousandth of a percent.
- **Level 2, decimal:** Use Desmos to find the exponential regression for the data. Use it to predict the value when t = 12. Round to the nearest thousandth.
- **Level 3, decimal:** A cup of tea cools toward a room temperature of 21°C. It is 85°C at t = 0 and 60°C at t = 8 minutes. The difference from room temperature decays exponentially. Find the temperature at t = 20. Round to the nearest thousandth.
- **Mistakes to diagnose:** uses the percent lost as the base (`decay_rate_as_base`); models the temperature itself, not its difference from the room (`asymptote_not_removed`); rounds the base before using it (`rounded_too_early`); mixes hourly and daily units (`rate_exponent_unit_mismatch`).
- **Lesson picture:** Data points with an exponential curve and its asymptote.
- **Room for variety:** about 200 (4 types × 50+ sets, 8 settings).

### 3.5 Competing Models, Residuals & Error

- **Level 1, decimal:** A model predicts 15.0 when the actual value is 14.2. Find the residual. Give an exact decimal.
- **Level 2, choice:** Which model does the residual plot support? Choose the answer with the correct reason.
- **Level 2, choice:** The residual at t = 4 is negative. Did the model predict too much or too little there?
- **Level 3, choice:** A quadratic model and an exponential model both fit months 0 to 10 well. Which statement gives the best reason to choose one of them for month 24?
- **Mistakes to diagnose:** subtracts the actual value from the prediction (`residual_reversed`); accepts residuals that show a clear pattern (`residual_pattern_ignored`); reads a negative residual as a low prediction (`over_under_swap`); trusts a prediction far outside the data (`extrapolation_trusted`).
- **Lesson picture:** One data set, two models and their two residual plots stacked below.
- **Room for variety:** about 160 (4 types × 40+ sets, 8 settings).

**Hardest level in this unit, sample:** f(x) = a · bˣ + k has the values 7, 10, 16 and 28 at x = 0, 1, 2 and 3. Write f(x), give its limit as x decreases without bound, and find the least whole number x with f(x) > 1000.

*Answer:* The differences 3, 6, 12 have ratio 2, so f(x) = 3 · 2ˣ + 4. The limit is 4. f(8) = 772 and f(9) = 1540, so x = 9.

## Unit 4: Composition, Inverses & Logarithms

Chain functions together, undo them, and use the logarithm as the inverse of an exponential.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 4.1 Composition of Functions | 2.7 | `fn.notation.eval_compose.domain` | typed | Yes | — | contrast card | Algebra 2 1.5, 2.2 |
| 4.2 Inverse Functions | 2.8 | `fn.inverse.algebraic.restricted` | typed | Yes | — | contrast card | Algebra 2 1.6, 4.1 |
| 4.3 Logarithms & Inverses of Exponentials | 2.9, 2.10 | `fn.log.meaning.inverse_pair` | typed | — | — | contrast card | Algebra 2 6.4, 4.2 |
| 4.4 Logarithmic Functions: Shape & Limits | 2.11 | `fn.log.graphs.limits` | typed | — | — | contrast card | 4.3, Algebra 2 6.5 |
| 4.5 Rewriting Logarithmic Expressions | 2.12 | `fn.log.properties.equivalent_forms` | typed | Yes | — | U4.M1 | Algebra 2 6.6, 4.3 |
| 4.6 Exponential & Logarithmic Equations and Inequalities | 2.13 | `fn.log.equations.inequalities` | typed | Yes | — | contrast card | Algebra 2 7.1, Algebra 2 7.2 |
| 4.7 Logarithmic Models | 2.14 | `fn.log.models` | typed | — | Yes | contrast card | 4.4, 3.4 |
| 4.8 Semi-Log Plots | 2.15 | `fn.log.models.semi_log` | typed | — | — | U4.M2 | 4.7, 3.5 |

### 4.1 Composition of Functions

- **Level 1, whole number:** f is given by the graph and g by the table. Find f(g(3)).
- **Level 2, expression:** f(x) = 1/(x − 2) and g(x) = x² + 1. Find (f ∘ g)(x). Write the answer in lowest terms.
- **Level 2, choice:** h(x) = √(5 − 2ˣ). Which functions f and g give h(x) = f(g(x))?
- **Level 3, interval:** f(x) = √x and g(x) = (x − 1)/(x + 2). Write the domain of f(g(x)) in interval notation.
- **Mistakes to diagnose:** finds g(f(x)) when f(g(x)) was asked for (`composition_order_reversed`); multiplies the functions in place of composing them (`compose_as_product`); checks the domain of only the final formula (`domain_exclusion_forgotten`).
- **Lesson picture:** A table feeding a graph, with one input followed through both.
- **Room for variety:** about 200 (5 function pairs × 40+ sets).

### 4.2 Inverse Functions

- **Level 1, whole number:** The table shows values of an invertible function f. Find f⁻¹(6).
- **Level 2, expression:** f(x) = (2x + 1)/(x − 3). Write f⁻¹(x).
- **Level 2, choice:** Which domain restriction makes the function shown invertible without changing its range?
- **Level 2, choice:** f is given by the table shown. Does f have an inverse function? Choose the answer with the correct reason.
- **Level 3, interval:** f(x) = x² − 6x + 2 for x ≤ 3. Write the domain of f⁻¹ in interval notation.
- **Mistakes to diagnose:** writes 1/f(x) for f⁻¹(x) (`inverse_as_reciprocal`); gives the domain of f as the domain of f⁻¹ (`domain_range_swap`); undoes the steps in the original order (`undo_order_wrong`); keeps the wrong branch after restricting the domain (`wrong_branch_kept`).
- **Lesson picture:** A restricted parabola and its inverse, mirrored across y = x.
- **Room for variety:** about 200 (5 types × 40+ sets).

### 4.3 Logarithms & Inverses of Exponentials

- **Level 1, whole number:** Evaluate log₃ 81.
- **Level 2, fraction:** Evaluate log₄ 8. Write the answer as a fraction.
- **Level 2, expression:** f(x) = 5 · 2ˣ. Write f⁻¹(x).
- **Level 3, whole number:** On a scale that uses base-10 logarithms, one signal reads 7.2 and another reads 5.2. How many times as strong is the first signal?
- **Mistakes to diagnose:** divides 81 by 3 (`log_as_division`); swaps the base and the input (`log_base_argument_swap`); subtracts readings on a log scale and stops there (`log_scale_read_as_linear`).
- **Lesson picture:** A table for 2ˣ and the same table turned around for log₂ x.
- **Room for variety:** about 160 (8 bases × 20+ values).

### 4.4 Logarithmic Functions: Shape & Limits

- **Level 1, interval:** Write the domain of f(x) = log₂(x + 5) in interval notation.
- **Level 2, choice:** Which limit statement describes f(x) = ln x as x approaches 0 from the right?
- **Level 2, choice:** f(x) = −3 log x. Which statement describes both the direction and the concavity of the graph?
- **Level 3, whole number:** f(x) = a log₂ x + b passes through (4, 7) and (32, 16). Find f(1/2).
- **Mistakes to diagnose:** gives a logarithm a horizontal asymptote (`log_asymptote_horizontal`); says the graph levels off because it grows slowly (`slow_growth_as_limit`); moves the asymptote the wrong way (`horiz_shift_direction_flip`).
- **Lesson picture:** log₂ x with equal upward steps, each needing twice the input.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 4.5 Rewriting Logarithmic Expressions

- **Level 1, expression:** Expand log₅(x²y), where x and y are positive.
- **Level 2, expression:** Write 2 log₃ x + log₃ 5 − log₃ y as a single logarithm.
- **Level 2, choice:** Which transformation of y = log₂ x gives the graph of y = log₂(8x)?
- **Level 3, expression:** Write 3 ln x − (1/2) ln(4x²) as a single logarithm, where x > 0. Simplify.
- **Mistakes to diagnose:** splits the logarithm of a sum (`log_of_sum_split`); turns (log a)/(log b) into log a − log b (`log_quotient_misread`); combines logarithms before moving a coefficient into the exponent (`log_coefficient_skipped`); reads log₂(8x) as a stretch only and misses the matching shift (`log_shift_missed`).
- **Lesson picture:** log₂(8x) and 3 + log₂ x drawn as one curve with two labels.
- **Room for variety:** about 200 (5 types × 40+ sets).

### 4.6 Exponential & Logarithmic Equations and Inequalities

- **Level 1, whole number:** Solve 2^(x + 1) = 64.
- **Level 2, list:** Solve log₂ x + log₂(x − 6) = 4. List every solution.
- **Level 2, expression:** Solve 3 · 5^(2x) = 12. Give the exact answer.
- **Level 3, list:** Solve e^(2x) − 3eˣ − 4 = 0. Give exact answers.
- **Level 3, interval:** Solve log₃(x − 1) ≤ 2. Write the solution in interval notation.
- **Level 3, expression:** f(x) = 3 · 2^(x − 1) + 4. Write f⁻¹(x).
- **Mistakes to diagnose:** keeps a value that needs the logarithm of a negative number (`extraneous_root_unchecked`); takes the logarithm of each term in a sum (`log_term_by_term`); solves the inequality but forgets the domain (`log_inequality_domain_missed`); solves eˣ = −1 (`exp_equals_negative`); undoes the steps in the original order (`undo_order_wrong`).
- **Lesson picture:** A logarithm graph and a horizontal line, with the domain wall marked.
- **Room for variety:** about 240 (6 types × 40+ sets).

### 4.7 Logarithmic Models

- **Level 1, choice:** Each time the input doubles, the output rises by 4. Which type of function fits?
- **Level 2, equation:** A model y = a + b log₂ x passes through (2, 9) and (16, 18). Write its equation.
- **Level 2, decimal:** Use Desmos to find the logarithmic regression for the data. Use it to predict the value when x = 20. Round to the nearest thousandth.
- **Level 3, decimal:** A learner's typing speed after x hours of practice is S(x) = 18 + 9.4 ln x words per minute, for x ≥ 1. Find how many hours it takes to reach 50 words per minute. Round to the nearest thousandth.
- **Mistakes to diagnose:** picks an exponential model when the inputs multiply (`exp_log_pattern_swap`); reads the output when the input was asked for (`time_value_swap`); uses the model where x is 0 or negative (`log_of_negative`).
- **Lesson picture:** A table with multiplied inputs and added outputs, beside its curve.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

### 4.8 Semi-Log Plots

- **Level 1, choice:** Data form a straight line when the y-axis has a logarithmic scale. Which type of function models y in terms of x?
- **Level 2, decimal:** A semi-log plot gives the line log₁₀ y = 0.2x + 1.5. Write the model as y = a · bˣ. Find b, rounded to the nearest thousandth.
- **Level 2, choice:** Which semi-log plot matches the data in the table?
- **Level 3, expression:** On a plot of log₂ y against x, the line passes through (0, 2) and (3, 8). Write y in terms of x.
- **Mistakes to diagnose:** reads the straight line as a linear model of y (`semilog_read_linear`); uses the slope as the growth factor (`semilog_slope_as_base`); reads the halfway mark between 10 and 100 as 55 (`log_scale_read_as_linear`).
- **Lesson picture:** The same data on an ordinary grid and on a semi-log grid.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** Solve log₂(x − 1) + log₂(x + 5) ≤ 4. Explain why part of the algebraic answer must be thrown out.

*Answer:* (x − 1)(x + 5) ≤ 16 gives x² + 4x − 21 ≤ 0, so −7 ≤ x ≤ 3. Both logarithms need x > 1, so the solution is (1, 3].

## Unit 5: Periodic & Sinusoidal Functions

Quantities that repeat, the circle behind them, and models written the way the exam asks for them.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 5.1 Periodic Phenomena | 3.1 | `trig.graphs.periodic` | typed | — | Yes | contrast card | 1.1, Algebra 2 9.4 |
| 5.2 Sine, Cosine & Tangent on Any Circle | 3.2 | `trig.unit_circle.definitions.any_radius` | typed | — | — | contrast card | Algebra 2 9.1, Algebra 2 9.2 |
| 5.3 Exact Values & Coordinates on a Circle | 3.3 | `trig.unit_circle.exact_values.coordinates` | typed | Yes | — | contrast card | Algebra 2 9.3, 5.2 |
| 5.4 Graphs of Sine & Cosine: Rates & Concavity | 3.4 | `trig.graphs.concavity` | choice | — | — | U5.M1 | 1.3, Algebra 2 9.4 |
| 5.5 Sinusoidal Functions & Transformations | 3.5, 3.6 | `trig.graphs.amplitude_period.phase` | typed | — | — | U5.M2 | 2.5, Algebra 2 9.5 |
| 5.6 Sinusoidal Models | 3.7 | `trig.graphs.models.exam_form` | typed | — | Yes | contrast card | 5.5, Algebra 2 9.6 |
| 5.7 The Tangent Function | 3.8 | `trig.graphs.tangent` | typed | — | — | contrast card | 5.2, 2.3 |

### 5.1 Periodic Phenomena

- **Level 1, whole number:** The graph shows a periodic function. Find its period.
- **Level 2, whole number:** f has period 8, and its values at x = 0 to 7 are in the table. Find f(37).
- **Level 2, choice:** A cart goes around the track shown at a constant speed. Which graph gives its distance from the wall as a function of time?
- **Level 3, choice:** f has period 6. Between x = 0 and x = 6, it is increasing only for 1 < x < 3. On which interval must f also be increasing?
- **Mistakes to diagnose:** measures from a maximum to the next minimum (`half_period_used`); measures between two crossings of the midline (`period_from_crossings`); draws the shape of the track, not the distance (`graph_as_picture`).
- **Lesson picture:** One cycle shaded, then copied twice to the right.
- **Room for variety:** about 160 (4 types × 40+ sets, 8 settings).

### 5.2 Sine, Cosine & Tangent on Any Circle

- **Level 1, fraction:** The terminal side of θ passes through (3, −4). Write sin θ as a fraction in lowest terms.
- **Level 2, choice:** cos θ < 0 and tan θ < 0. In which quadrant is θ?
- **Level 2, choice:** Which quantity in the figure equals tan θ?
- **Level 3, fraction:** A point in Quadrant III is on a circle with radius 10 centered at the origin. Its y-coordinate is −6. The terminal side of θ passes through the point. Write tan θ as a fraction in lowest terms.
- **Mistakes to diagnose:** uses the coordinates as sine and cosine when the radius is not 1 (`radius_not_one`); reads sine from the x-coordinate (`sin_cos_coordinate_swap`); gives a positive value where the quadrant makes it negative (`quadrant_sign_lost`); gives run over rise for tangent (`tangent_inverted`).
- **Lesson picture:** Two circles with the same angle, showing equal ratios and the slope of the terminal side.
- **Room for variety:** about 160 (10 triples × 4 quadrants × 4 questions).

### 5.3 Exact Values & Coordinates on a Circle

- **Level 1, radical:** Find the exact value of cos(5π/6).
- **Level 2, radical:** Find the exact value of tan(7π/6).
- **Level 2, point:** A circle centered at the origin has radius 6. Write the exact coordinates of the point on it at the angle 2π/3.
- **Level 3, choice:** Which list orders sin 1, sin 2 and sin 3 from least to greatest, with angles in radians?
- **Mistakes to diagnose:** swaps the values for π/6 and π/3 (`special_triangle_ratio_swap`); measures the reference angle from the y-axis (`reference_from_y_axis`); forgets to multiply by the radius (`radius_not_one`); treats radians as degrees (`radian_read_as_degree`).
- **Lesson picture:** The first quadrant's five angles, folded into the other three quadrants.
- **Room for variety:** about 128 (16 angles × 4 questions × 2 forms).

### 5.4 Graphs of Sine & Cosine: Rates & Concavity

- **Level 1, choice:** On which interval is y = cos x decreasing?
- **Level 2, choice:** On which interval is y = sin x both decreasing and concave up?
- **Level 2, list:** List every x with 0 < x < 4π where the graph of y = sin x has a point of inflection. Leave your answers in terms of π.
- **Level 3, choice:** On which interval is the rate of change of y = cos x both positive and decreasing?
- **Mistakes to diagnose:** treats concave up as increasing (`concavity_as_direction`); places points of inflection at the maximums and minimums (`inflection_called_extremum`); mixes up the function with its rate of change (`rate_follows_value`).
- **Lesson picture:** One sine wave cut into four quarters, each labeled with its direction and its concavity.
- **Room for variety:** about 128 (4 types × 32+ sets).

### 5.5 Sinusoidal Functions & Transformations

- **Level 1, whole number:** Find the amplitude of y = −4 cos(3x) + 1.
- **Level 2, expression:** Find the period of y = 5 sin(6x) − 2. Leave your answer in terms of π.
- **Level 2, equation:** The graph shows a sinusoidal function with a maximum at x = 0. Write its equation in the form y = a cos(bx) + d.
- **Level 2, fraction:** A sinusoidal function has period 0.4 seconds. Find its frequency, in cycles per second. Write the answer in lowest terms.
- **Level 2, choice:** Which statement about the symmetry of y = sin x and y = cos x is true?
- **Level 3, equation:** y = 3 sin(2(x + π/4)) + 1. Write the same function in the form y = a cos(bx) + d.
- **Mistakes to diagnose:** gives b as the period (`period_is_coefficient`); uses the distance from maximum to minimum as the amplitude (`amplitude_full_height`); reads sin(2x + π) as a shift of π in place of π/2 (`shift_not_factored`); changes the sign of the shift between x + c and x − c (`horiz_shift_direction_flip`); gives the period as the frequency (`period_frequency_swap`).
- **Lesson picture:** One wave with amplitude, midline, period and phase shift marked.
- **Room for variety:** about 240 (6 types × 40+ sets).

### 5.6 Sinusoidal Models

- **Level 1, decimal:** High tide is 6.8 feet and low tide is 1.4 feet. Find the height of the midline. Give an exact decimal.
- **Level 2, choice:** Five points on one cycle are labeled. Which list gives their coordinates?
- **Level 2, decimal:** Use Desmos to find a sinusoidal regression for the data. Use it to predict the value when t = 9. Round to the nearest thousandth.
- **Level 3, equation:** A point on a wheel is 4 feet from the center, and the center is 5 feet up. The wheel turns once every 12 seconds, and the point is highest at t = 1. Write h(t) = a sin(b(t + c)) + d with a > 0 and the least positive c.
- **Mistakes to diagnose:** writes the period itself for b (`period_is_coefficient`); uses c = −2 when the form has t + c (`horiz_shift_direction_flip`); starts sine at a maximum (`starting_point_wrong`); calculates in degree mode (`deg_rad_mode_mismatch`).
- **Lesson picture:** A wheel beside its wave, with five matching points numbered on both.
- **Room for variety:** about 160 (4 types × 40+ sets, 8 settings).

### 5.7 The Tangent Function

- **Level 1, expression:** Find the period of y = tan(3x). Leave your answer in terms of π.
- **Level 2, choice:** Which statement describes y = tan x on every interval between two neighboring asymptotes?
- **Level 2, choice:** Which equation matches the graph?
- **Level 3, list:** f(x) = 2 tan(x/2) + 1. List every x with −2π < x < 4π where the graph of f has a vertical asymptote. Leave your answers in terms of π.
- **Mistakes to diagnose:** uses 2π as the period of tangent (`tangent_period_doubled`); places the asymptotes at the zeros (`tangent_zero_asymptote_swap`); gives tangent an amplitude (`tangent_given_amplitude`).
- **Lesson picture:** The slope of the terminal side turning, beside the tangent graph it draws.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** h(t) = a sin(b(t + c)) + d has a maximum of 11 at t = 2 and its next minimum of 3 at t = 7. Write h(t) with a > 0 and the least positive c. On which part of 2 < t < 7 is h decreasing while its rate of change is increasing?

*Answer:* a = 4, d = 7, the period is 10, and b = π/5. The maximum needs t + c = 2.5 at t = 2, so c = 0.5. The graph changes from concave down to concave up at the midline, t = 4.5, so the answer is 4.5 < t < 7.

## Unit 6: Trigonometric Equations & Identities

Run trigonometric functions backward, rewrite them, and find every solution.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 6.1 Inverse Trigonometric Functions | 3.9 | `trig.graphs.inverse` | typed | — | — | U6.M1 | 4.2, 5.3 |
| 6.2 Trigonometric Equations & Inequalities | 3.10 | `trig.identities.equations_general` | typed | Yes | — | contrast card | 6.1, Algebra 2 9.7 |
| 6.3 Secant, Cosecant & Cotangent | 3.11 | `trig.graphs.reciprocal` | typed | — | — | contrast card | 5.7, 2.3 |
| 6.4 Pythagorean Identities & Rewriting | 3.12 | `trig.identities.pythagorean.rewrite` | typed | Yes | — | contrast card | Algebra 2 9.7, 6.3 |
| 6.5 Sum, Difference & Double-Angle Identities | 3.12 | `trig.identities.sum_double` | typed | Yes | — | U6.M2 | 6.4, 5.3 |
| 6.6 Solving with Identities | 3.10, 3.12 | `trig.identities.equations_rewrite` | typed | Yes | — | contrast card | 6.2, 6.5 |

### 6.1 Inverse Trigonometric Functions

- **Level 1, expression:** Find the exact value of arcsin(−1/2). Leave your answer in terms of π.
- **Level 2, expression:** Find the exact value of arccos(cos(5π/3)). Leave your answer in terms of π.
- **Level 2, interval:** Write the domain of f(x) = arcsin(2x − 1) in interval notation.
- **Level 3, expression:** f(x) = 3 sin(2x) for −π/4 ≤ x ≤ π/4. Write f⁻¹(x).
- **Mistakes to diagnose:** reads sin⁻¹ x as 1/sin x (`inverse_as_reciprocal`); gives an angle outside the range of the inverse function (`inverse_trig_range_missed`); cancels arccos and cos without checking the range (`inverse_cancelled_blindly`); mixes up the input and the output (`domain_range_swap`).
- **Lesson picture:** Sine with one piece kept in color, and that piece mirrored across y = x.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.2 Trigonometric Equations & Inequalities

- **Level 1, list:** Solve 2 cos x = 1 for 0 ≤ x < 2π. List every solution in terms of π.
- **Level 2, list:** Solve 2 sin(2x) = √3 for 0 ≤ x < 2π. List every solution in terms of π.
- **Level 2, choice:** Which expression gives every solution of tan x = −1, where n is any integer?
- **Level 3, interval:** Solve 2 sin x ≥ 1 for 0 ≤ x ≤ 2π. Write the solution in interval notation.
- **Mistakes to diagnose:** lists one solution when a second quadrant has another (`one_angle_only`); finds the solutions for 2x between 0 and 2π and stops (`multiple_angle_range_short`); adds 2πn after dividing by 2 (`period_not_divided`); uses 2πn for tangent (`tangent_period_doubled`).
- **Lesson picture:** A horizontal line across two full waves, with every crossing numbered.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.3 Secant, Cosecant & Cotangent

- **Level 1, whole number:** Find the exact value of sec(π/3).
- **Level 2, choice:** Which list gives every vertical asymptote of y = cot x for 0 ≤ x ≤ 2π?
- **Level 2, interval:** Write the range of y = 2 csc x + 1 in interval notation.
- **Level 3, radical:** sec θ = −3, and θ is in Quadrant II. Find the exact value of cot θ.
- **Mistakes to diagnose:** pairs secant with sine (`reciprocal_partner_swap`); reads sec x as the inverse of cosine (`inverse_as_reciprocal`); includes the values between the branches in the range (`reciprocal_range_gap`); loses the sign for the quadrant (`quadrant_sign_lost`).
- **Lesson picture:** A cosine wave with secant built above and below it.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.4 Pythagorean Identities & Rewriting

- **Level 1, choice:** Which expression equals 1 + tan²x wherever both are defined?
- **Level 2, expression:** Write (1 − cos²x)/(sin x cos x) as a single trigonometric function.
- **Level 2, expression:** Write (sec²x − 1)/sin²x in terms of cos x only. Simplify.
- **Level 3, choice:** One line of this proof is false for some values of x where both sides are defined. Which line is it?
- **Mistakes to diagnose:** writes sin x + cos x = 1 (`identity_unsquared`); cancels terms that are added (`cancel_terms_not_factors`); writes 1 − tan²x for sec²x (`pythagorean_sign_slip`); accepts one number check as proof (`example_as_proof`).
- **Lesson picture:** The unit-circle triangle, divided by cos²x to give the tangent and secant version.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.5 Sum, Difference & Double-Angle Identities

- **Level 1, choice:** Which expression equals sin(x + π/6) for every x?
- **Level 2, radical:** Find the exact value of sin(π/12).
- **Level 2, fraction:** sin θ = 3/5, and θ is in Quadrant II. Write sin(2θ) as a fraction.
- **Level 3, expression:** Write √3 sin x + cos x in the form a sin(x + c), with a > 0 and 0 < c < π.
- **Mistakes to diagnose:** writes sin(a + b) as sin a + sin b (`trig_of_sum_split`); keeps the plus sign in cos(a + b) (`cosine_sum_sign`); doubles the value for a double angle (`double_angle_doubled`); loses the sign for the quadrant (`quadrant_sign_lost`).
- **Lesson picture:** Two stacked triangles that show where each product comes from.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 6.6 Solving with Identities

- **Level 1, choice:** Which substitution turns cos(2x) = sin x into an equation in sin x only?
- **Level 2, list:** Solve cos(2x) = sin x for 0 ≤ x < 2π. List every solution in terms of π.
- **Level 2, list:** Solve sin(2x) = cos x for 0 ≤ x < 2π. List every solution in terms of π.
- **Level 3, list:** Solve sec²x − tan x = 1 for 0 ≤ x < 2π. List every solution in terms of π.
- **Mistakes to diagnose:** divides both sides by cos x and loses solutions (`divided_by_variable_lost_root`); picks the double-angle form that leaves two functions (`identity_form_unhelpful`); keeps a value where secant or tangent is undefined (`extraneous_root_unchecked`); lists only one angle for each value (`one_angle_only`).
- **Lesson picture:** Two graphs, cos(2x) and sin x, with their three meeting points in one period.
- **Room for variety:** about 128 (4 types × 32+ sets).

**Hardest level in this unit, sample:** Solve sin(2x) = √3 cos x for 0 ≤ x < 2π. Then write every real solution.

*Answer:* cos x(2 sin x − √3) = 0, so x = π/2, 3π/2, π/3 or 2π/3. Every solution: π/2 + πn, π/3 + 2πn and 2π/3 + 2πn, where n is any integer.

## Unit 7: Polar Functions

A second way to name points, and what it means when a distance from the origin changes with an angle.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 7.1 Polar Coordinates | 3.13 | `vec.polar.coordinates` | typed | Yes | — | contrast card | 5.3, 6.1 |
| 7.2 Complex Numbers in Polar Form | 3.13 | `num.complex.ops.polar_form` | typed | — | — | contrast card | 7.1, Algebra 2 2.2 |
| 7.3 Polar Graphs: Circles, Roses & Limaçons | 3.14 | `vec.polar.graphs` | typed | — | — | U7.M1 | 7.1, 5.5 |
| 7.4 Tracing Part of a Polar Graph | 3.14 | `vec.polar.graphs.tracing` | choice | — | — | U7.M2 | 7.3, 6.2 |
| 7.5 Rates of Change in Polar Functions | 3.15 | `vec.polar.rates` | typed | — | — | contrast card | 1.2, 7.4 |

### 7.1 Polar Coordinates

- **Level 1, point:** The polar coordinates of a point are (4, 5π/6). Write its exact rectangular coordinates.
- **Level 2, point:** A point has rectangular coordinates (−3, 3). Write polar coordinates (r, θ) with r > 0 and 0 ≤ θ < 2π.
- **Level 2, choice:** Which polar coordinates name the same point as (3, π/4)?
- **Level 3, equation:** Write r = 6 cos θ as an equation in x and y, in the form (x − h)² + (y − k)² = c.
- **Mistakes to diagnose:** uses arctan and ignores the quadrant (`polar_quadrant_missed`); plots a negative r in the direction of θ (`negative_r_direction`); swaps cosine and sine in the conversion (`sin_cos_coordinate_swap`); gives the angle first (`polar_order_reversed`).
- **Lesson picture:** One point with three polar names, one of them with a negative r.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 7.2 Complex Numbers in Polar Form

- **Level 1, choice:** Which point in the complex plane is −2 + 3i?
- **Level 2, complex:** Write 4(cos(2π/3) + i sin(2π/3)) in a + bi form. Give the exact answer.
- **Level 2, choice:** Which is a polar form of −1 − i?
- **Level 3, choose all:** Select every expression that equals −2√3 + 2i.
- **Mistakes to diagnose:** multiplies only the real part by r (`polar_r_one_part`); uses the reference angle in place of the angle (`reference_as_angle`); swaps the real and imaginary parts (`real_imaginary_swap`).
- **Lesson picture:** One complex number as a point, an arrow and an angle.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 7.3 Polar Graphs: Circles, Roses & Limaçons

- **Level 1, choice:** Which equation gives a circle centered at the origin?
- **Level 2, whole number:** How many petals does the graph of r = 5 cos(3θ) have?
- **Level 2, choice:** Which equation matches the polar graph?
- **Level 3, equation:** A rose has 4 petals. Each reaches 3 units from the origin, and the tip of one petal is at θ = 0. Write its equation in the form r = a cos(nθ), with a > 0.
- **Mistakes to diagnose:** counts n petals when n is even (`rose_petal_count`); reads the graph as if r and θ were x and y (`polar_read_rectangular`); puts a cosine rose where a sine rose belongs (`rose_start_angle`).
- **Lesson picture:** r as a wave on a flat axis, beside the same function drawn around the origin.
- **Room for variety:** about 160 (8 graph types × 20+ sets).

### 7.4 Tracing Part of a Polar Graph

- **Level 1, choice:** Which part of the graph of r = 3 sin θ is traced for 0 ≤ θ ≤ π/2?
- **Level 2, choice:** The graph of r = f(θ) on a flat axis is shown. Which polar graph matches it?
- **Level 2, interval:** r = 4 sin(2θ) traces its Quadrant IV petal for which θ between 0 and π? Write the answer in interval notation.
- **Level 3, interval:** r = 1 + 2 cos θ traces its inner loop for which θ between 0 and 2π? Write the answer in interval notation.
- **Mistakes to diagnose:** places a point with negative r in the quadrant of θ (`negative_r_direction`); assumes a full graph always needs 0 to 2π (`full_turn_assumed`); gives where r is positive as the inner loop (`loop_sign_swap`).
- **Lesson picture:** A limaçon with its inner loop in a second line style, and the matching part of the flat graph.
- **Room for variety:** about 128 (4 types × 32+ sets).

### 7.5 Rates of Change in Polar Functions

- **Level 1, choice:** On an interval of θ, r is positive and increasing. What happens to the distance from the origin?
- **Level 2, expression:** r = 2 + 3 sin θ. Find the average rate of change of r from θ = 0 to θ = π/2. Give the exact answer.
- **Level 2, choice:** On an interval of θ, r is negative and decreasing. What happens to the distance from the origin?
- **Level 2, decimal:** r = f(θ) has f(1) = 2.4, and its average rate of change from θ = 1 to θ = 2 is 1.5 per radian. Use this rate to estimate f(1.6). Give an exact decimal.
- **Level 3, choice:** r = 1 − 2 cos θ for 0 < θ < π/3. Which statement describes r and the distance from the origin?
- **Mistakes to diagnose:** says the distance shrinks whenever r decreases (`negative_r_distance`); gives the slope of the curve in place of the rate of change of r (`polar_rate_as_slope`); divides by degrees (`radian_read_as_degree`).
- **Lesson picture:** A table of four cases: r positive or negative, increasing or decreasing.
- **Room for variety:** about 200 (5 types × 40+ sets).

**Hardest level in this unit, sample:** r = 2 − 4 sin θ for 0 ≤ θ ≤ 2π. Find the interval that traces the inner loop, the rectangular coordinates of the loop's farthest point from the origin, and what happens to the distance from the origin for π/6 < θ < π/2.

*Answer:* r = 0 at π/6 and 5π/6, and r < 0 between them, so the loop is traced on [π/6, 5π/6]. At θ = π/2, r = −2, which is the point (0, −2). There r is negative and decreasing, so the distance increases.

## Unit 8: Free-Response Workshop

The four exam questions, one skill each. Every one is six points, and most points go to a specific sentence, value or equation. New math is not taught here.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 8.1 Question 1: Function Concepts | 1–2 | `ap.precalc.frq1_function_concepts` | choice | — | — | contrast card | 4.1, 3.2 |
| 8.2 Question 2: Modeling a Non-Periodic Context | 1–2 | `ap.precalc.frq2_nonperiodic` | choice | — | Yes | contrast card | 2.7, 3.5 |
| 8.3 Question 3: Modeling a Periodic Context | 3 | `ap.precalc.frq3_periodic` | choice | — | Yes | contrast card | 5.6, 5.4 |
| 8.4 Question 4: Symbolic Manipulations | 2–3 | `ap.precalc.frq4_symbolic` | typed | Yes | — | contrast card | 4.6, 6.6 |

### 8.1 Question 1: Function Concepts

- **Level 1, choice:** Two students answer the same part. Which response earns the point?
- **Level 2, decimal:** f is given by a graph and g by a formula. h(x) = g(f(x)). Use Desmos. Find h(3), rounded to the nearest thousandth.
- **Level 2, choice:** Which response gives a complete reason for choosing an exponential model?
- **Level 2, choice:** Which response gives a complete reason why f does, or does not, have an inverse function?
- **Level 3, free response:** Answer all three parts, with supporting work. (6 points)
- **Mistakes to diagnose:** gives a value with fewer than three correct decimal places (`decimal_places_short`); describes end behavior without limit notation (`limit_notation_missing`); names a model with no reason from the table (`reason_missing`).
- **Lesson picture:** One question marked up to show where each of its six points sits.
- **Room for variety:** see `02`, Section 5.

### 8.2 Question 2: Modeling a Non-Periodic Context

- **Level 1, choice:** Which set of equations can be used to find the constants in the model?
- **Level 2, decimal:** Use the data. Find the average rate of change. Round to the nearest thousandth.
- **Level 2, choice:** Which sentence interprets this rate correctly in the situation?
- **Level 2, decimal:** Use Desmos to find when the model reaches the given value. Round to the nearest thousandth.
- **Level 2, choice:** Which response best explains how this time limits the domain of the model?
- **Level 3, free response:** Answer all three parts, with supporting work. (6 points)
- **Mistakes to diagnose:** solves for the constants but never writes the equations (`setup_missing`); states a rate with no units or no context (`rate_units_wrong`); gives a domain limit with no reason from the situation (`context_missing`); rounds the constants and then uses them (`rounded_too_early`).
- **Lesson picture:** The path from data to equations, constants, a rate, a time and a domain.
- **Room for variety:** see `02`, Section 5.

### 8.3 Question 3: Modeling a Periodic Context

- **Level 1, choice:** The graph has no scale. Which list gives possible coordinates for the five labeled points?
- **Level 2, equation:** Use the five points. Write h(t) in the form the question names: a sin(b(t + c)) + d or a cos(b(t + c)) + d.
- **Level 2, choice:** On this interval, which statement describes h and its rate of change?
- **Level 3, free response:** Answer all three parts, with supporting work. (6 points)
- **Mistakes to diagnose:** labels the heights correctly but not the times (`times_unlabeled`); says "increasing at a decreasing rate" when asked how the rate itself changes (`rate_language_mixed`); uses the period for b (`period_is_coefficient`).
- **Lesson picture:** A generic wave with its five points, before and after labels are added.
- **Room for variety:** see `02`, Section 5.

### 8.4 Question 4: Symbolic Manipulations

- **Level 1, choice:** Which response shows enough work to earn the point?
- **Level 2, list:** Solve ln(x + 3) + ln(x − 3) = ln 16. List every solution.
- **Level 2, expression:** Write (sin(2x) sec x)/2 as a single trigonometric function.
- **Level 3, free response:** Answer all three parts, with supporting work. (6 points)
- **Mistakes to diagnose:** gives a decimal when an exact answer is needed (`exact_form_missed`); keeps a value outside the domain (`extraneous_root_unchecked`); gives solutions in one period when every solution was asked for (`general_solution_missing`); stops before the requested form (`requested_form_missed`).
- **Lesson picture:** A full solution beside the same solution with its three missing lines marked.
- **Room for variety:** see `02`, Section 5.

**Hardest level in this unit, sample:** Without a calculator, find every real solution of 2 sin²x − cos x = 1, and show the work that a reader would need.

*Answer:* 2(1 − cos²x) − cos x − 1 = 0 gives 2cos²x + cos x − 1 = 0, so cos x = 1/2 or cos x = −1. Every solution: π/3 + 2πn, 5π/3 + 2πn and π + 2πn, where n is any integer.

## Unit 9: Parametric Functions & Conics

After the exam. Two functions of time draw one path, and equations that are not functions draw whole curves.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 9.1 Parametric Functions, Lines & Circles | 4.1, 4.4 | `vec.param.functions` | typed | Yes | — | U9.M1 | 5.3, 4.1 |
| 9.2 Motion in the Plane & Its Rates | 4.2, 4.3 | `vec.param.motion` | typed | — | Yes | contrast card | 9.1, 1.2 |
| 9.3 Implicitly Defined Functions | 4.5 | `fn.graph.implicit` | typed | — | — | contrast card | 4.2, Algebra 2 2.6 |
| 9.4 Parabolas & Ellipses | 4.6 | `geo.coord.conics.parabola_ellipse` | typed | Yes | Yes | contrast card | Geometry 10.6, Geometry 10.5 |
| 9.5 Hyperbolas & Conics in Parametric Form | 4.6, 4.7 | `geo.coord.conics.hyperbola_param` | typed | — | — | contrast card | 9.4, 6.4 |

### 9.1 Parametric Functions, Lines & Circles

- **Level 1, point:** x(t) = t² − 1 and y(t) = 2t + 3. Write the point where t = 2.
- **Level 2, equation:** x = 2t − 1 and y = 4t + 5. Write y in terms of x.
- **Level 2, choice:** Which parametric equations, with 0 ≤ t ≤ 1, trace the segment from (1, 2) to (5, −4)?
- **Level 3, choice:** Which parametric equations trace the circle with center (2, −1) and radius 3 clockwise, starting at (5, −1)?
- **Mistakes to diagnose:** plots t as the x-coordinate (`parameter_as_x`); draws the whole curve and ignores the limits on t (`parameter_domain_ignored`); gets the path right but the direction wrong (`param_direction_reversed`).
- **Lesson picture:** A path with four labeled times and arrows that show direction.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 9.2 Motion in the Plane & Its Rates

- **Level 1, interval:** x(t) = t² − 4t for 0 ≤ t ≤ 6. Write the interval of times when the particle moves right, in interval notation.
- **Level 2, list:** x(t) = 3t and y(t) = t² − 5t + 6. List every time when the particle is on the x-axis.
- **Level 2, fraction:** x(t) = t² + 1 and y(t) = 3t. Find the slope of the line through the particle's positions at t = 1 and t = 3. Write the answer in lowest terms.
- **Level 3, choice:** On an interval, x(t) is decreasing and y(t) is increasing. Which statement describes the motion and the average slope of the path?
- **Mistakes to diagnose:** gives a position when a time was asked for (`time_value_swap`); divides the change in x by the change in y (`rate_inverted`); reads left and right from y(t) (`param_axis_swap`).
- **Lesson picture:** Flat graphs of x(t) and y(t) beside the path they make.
- **Room for variety:** about 160 (4 types × 40+ sets, 5 settings).

### 9.3 Implicitly Defined Functions

- **Level 1, choice:** Which point is on the graph of x² + xy + y² = 7?
- **Level 2, list:** x² + xy + y² = 7 and x = 1. List every value of y.
- **Level 2, choice:** Which pair of functions together gives the graph of x = y² − 4?
- **Level 3, choice:** Near the point (1, 2), the graph of x² + xy + y² = 7 falls as x increases. Which statement about small changes in x and y there is true?
- **Mistakes to diagnose:** says a graph that fails the vertical line test has no equation (`implicit_not_graphable`); keeps only the positive root (`missing_plus_minus`); gives a positive ratio when one variable rises and the other falls (`ratio_sign_lost`).
- **Lesson picture:** A tilted closed curve cut into an upper function and a lower function.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 9.4 Parabolas & Ellipses

- **Level 1, point:** Write the center of (x − 1)²/25 + (y + 2)²/9 = 1.
- **Level 2, equation:** Write 4x² + 9y² − 16x + 18y − 11 = 0 in the form (x − h)²/a² + (y − k)²/b² = 1.
- **Level 2, choice:** Which equation gives a parabola that opens left with vertex (3, 1)?
- **Level 3, equation:** An ellipse has foci (−4, 0) and (4, 0) and vertices (−5, 0) and (5, 0). Write its equation in the form x²/a² + y²/b² = 1.
- **Mistakes to diagnose:** gives a² as the distance from the center (`radius_not_rooted`); adds a number inside the parentheses but not its multiple outside (`square_completed_unbalanced`); uses a² + b² for the foci of an ellipse (`conic_focus_sign`).
- **Lesson picture:** One ellipse with its center, both radii and both foci marked.
- **Room for variety:** about 180 (4 types × 45+ sets, 5 settings).

### 9.5 Hyperbolas & Conics in Parametric Form

- **Level 1, choice:** Which equation gives a hyperbola that opens up and down?
- **Level 2, choice:** Which pair of lines are the asymptotes of x²/9 − y²/16 = 1?
- **Level 2, choice:** Which parametric equations trace x²/9 − y²/16 = 1?
- **Level 3, equation:** A hyperbola has vertices (0, −2) and (0, 2) and asymptotes y = x/3 and y = −x/3. Write its equation in the form y²/a² − x²/b² = 1.
- **Mistakes to diagnose:** picks the direction from the larger number, as with an ellipse (`hyperbola_direction_by_size`); turns the slope of the asymptotes over (`asymptote_slope_inverted`); uses sine and cosine for a hyperbola (`conic_param_identity_swap`).
- **Lesson picture:** A hyperbola, its asymptotes and the box that gives their slopes.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** x = 2 + 3 cos t and y = −1 + 2 sin t for 0 ≤ t ≤ 2π. Write one equation in x and y, find the leftmost point and its time, and give the direction of motion.

*Answer:* (x − 2)²/9 + (y + 1)²/4 = 1. The leftmost point is (−1, −1) at t = π. The motion is counterclockwise.

## Unit 10: Triangles & Vectors

After the exam. Triangles without a right angle, then quantities with a size and a direction.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 10.1 Any Triangle & the Ambiguous Case | 4.8 (part) | `trig.general.laws.ambiguous` | typed | Yes | Yes | U10.M1 | Geometry 8.6, 6.2 |
| 10.2 Vectors: Size, Direction & Sums | 4.8 | `vec.vectors.components.operations` | typed | — | Yes | contrast card | 7.1, 10.1 |
| 10.3 The Dot Product & Angles Between Vectors | 4.8 | `vec.vectors.dot` | typed | Yes | — | contrast card | 10.2, 6.1 |
| 10.4 Vector-Valued Functions | 4.9 | `vec.vectors.valued_functions` | typed | — | Yes | contrast card | 9.2, 10.2 |

### 10.1 Any Triangle & the Ambiguous Case

- **Level 1, decimal:** In triangle ABC, A = 50°, B = 60° and a = 8. Find b. Round to the nearest tenth.
- **Level 2, whole number:** A = 40°, a = 7 and b = 10. How many different triangles are possible?
- **Level 2, decimal:** Two sides of a triangle are 9 and 12, and the angle between them is 110°. Find the third side. Round to the nearest tenth.
- **Level 3, list:** A = 40°, a = 7 and b = 10. List every possible measure of angle B, in degrees. Round to the nearest tenth.
- **Mistakes to diagnose:** gives one triangle when there are two (`ambiguous_second_missed`); keeps an obtuse angle that makes the angle sum too large (`ambiguous_sum_unchecked`); uses the law of sines with two sides and the angle between them (`law_choice_wrong`); drops the minus sign when the cosine is negative (`cosine_law_sign`).
- **Lesson picture:** A side of fixed length swinging and meeting the base twice.
- **Room for variety:** about 180 (4 types × 45+ sets, 6 settings).

### 10.2 Vectors: Size, Direction & Sums

- **Level 1, vector:** Find ⟨3, −2⟩ + 2⟨−1, 4⟩. Write the answer in component form.
- **Level 2, radical:** Find the exact magnitude of ⟨−4, 6⟩.
- **Level 2, vector:** A vector has magnitude 10 and direction 2π/3. Write it in component form. Give exact values.
- **Level 2, vector:** Find the unit vector in the direction of 3i − 4j. Write the answer in component form.
- **Level 3, decimal:** A plane flies due east at 300 mph through still air. A 40 mph wind blows toward the northeast, 45° north of east. Find the plane's speed over the ground. Round to the nearest tenth.
- **Mistakes to diagnose:** adds magnitudes in place of components (`magnitudes_added`); subtracts the points in the wrong order (`vector_reversed`); uses arctan and ignores the quadrant (`polar_quadrant_missed`).
- **Lesson picture:** Two arrows placed tip to tail, and the same sum by components.
- **Room for variety:** about 200 (5 types × 40+ sets, 5 settings).

### 10.3 The Dot Product & Angles Between Vectors

- **Level 1, whole number:** Find ⟨2, −5⟩ · ⟨4, 1⟩.
- **Level 2, decimal:** Find the angle between ⟨3, 1⟩ and ⟨1, 4⟩, in degrees. Round to the nearest tenth.
- **Level 2, whole number:** ⟨3, k⟩ and ⟨−4, 6⟩ are perpendicular. Find k.
- **Level 3, choice:** u · v is negative, and neither vector is zero. Which statement about the angle between u and v must be true?
- **Mistakes to diagnose:** gives a vector for a dot product (`dot_as_vector`); forgets to divide by both magnitudes (`dot_not_normalized`); tests for perpendicular with equal slopes (`perpendicular_parallel_swap`).
- **Lesson picture:** Three pairs of vectors: positive, zero and negative dot products.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 10.4 Vector-Valued Functions

- **Level 1, vector:** p(t) = ⟨t², 3t − 1⟩. Find p(2) in component form.
- **Level 2, radical:** p(t) = ⟨2t, t²⟩. Find the exact distance from the origin at t = 3.
- **Level 2, vector:** A boat starts at ⟨1, 4⟩ and moves with constant velocity ⟨3, −2⟩ per hour. Find its position after 5 hours in component form.
- **Level 2, whole number:** A particle has the constant velocity vector ⟨−5, 12⟩, in feet per second. Find its speed.
- **Level 3, whole number:** Two particles have positions ⟨2t, t²⟩ and ⟨t + 3, 4t − 3⟩. Find the time when they collide.
- **Mistakes to diagnose:** calls crossing paths a collision when the times differ (`crossing_called_collision`); adds the velocity once and ignores the time (`velocity_not_scaled`); gives a position when a speed was asked for (`position_velocity_swap`).
- **Lesson picture:** Two paths that cross twice, with times marked, and only one true collision.
- **Room for variety:** about 200 (5 types × 40+ sets, 5 settings).

**Hardest level in this unit, sample:** In triangle ABC, A = 30°, a = 6 and b = 10. Find every possible exact length of side c.

*Answer:* 36 = 100 + c² − 20c · (√3/2), so c² − 10√3 c + 64 = 0 and c = 5√3 ± √11. Both are positive, so there are two triangles.

## Unit 11: Matrices

After the exam. Tables of numbers that act as functions: they move points, and they predict what comes next.

| Skill | AP topic | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 11.1 Matrix Operations | 4.10 | `vec.matrix.ops.multiply` | typed | Yes | — | contrast card | 10.3, Algebra 1 9.3 |
| 11.2 Determinants, Inverses & Systems | 4.11 | `vec.matrix.inverse_det` | typed | Yes | — | contrast card | 11.1, Algebra 1 2.3 |
| 11.3 Linear Transformations | 4.12 | `vec.matrix.transform` | typed | — | — | U11.M1 | 11.1, Geometry 2.1 |
| 11.4 Matrices as Functions | 4.13 | `vec.matrix.compose` | typed | — | — | contrast card | 11.3, 4.2 |
| 11.5 Matrices That Predict | 4.14 | `vec.matrix.transition` | typed | — | Yes | U11.M2 | 11.2, 3.4 |

### 11.1 Matrix Operations

- **Level 1, matrix:** Add the two matrices.
- **Level 2, matrix:** Multiply the two matrices.
- **Level 2, choice:** A is 2 × 3 and B is 3 × 4. Which product is defined, and what size is it?
- **Level 3, whole number:** The product of the two matrices has 0 in its first row, second column. Find k.
- **Mistakes to diagnose:** multiplies matching entries (`matrix_entrywise_product`); multiplies in the wrong order (`matrix_order_reversed`); gives the size of the product from the inner numbers (`matrix_size_inner`).
- **Lesson picture:** One row and one column meeting at one entry of the product.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 11.2 Determinants, Inverses & Systems

- **Level 1, whole number:** Find the determinant of the matrix.
- **Level 2, matrix:** Find the inverse of the matrix.
- **Level 2, point:** Use the inverse matrix shown to solve the system. Write (x, y).
- **Level 3, list:** The matrix with rows k, 3 and 12, k has no inverse. List every possible value of k.
- **Mistakes to diagnose:** adds the diagonal products (`determinant_added`); swaps the wrong pair of entries (`inverse_entries_swapped`); forgets to divide by the determinant (`inverse_not_scaled`); multiplies by the inverse on the wrong side (`matrix_order_reversed`).
- **Lesson picture:** A unit square and the parallelogram that the matrix turns it into.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 11.3 Linear Transformations

- **Level 1, vector:** Multiply the matrix and the vector. Write the answer in component form.
- **Level 2, matrix:** A linear transformation sends ⟨1, 0⟩ to ⟨2, 5⟩ and ⟨0, 1⟩ to ⟨−1, 3⟩. Write its matrix.
- **Level 2, whole number:** A figure with area 6 is transformed by the matrix shown. Find the area of the image.
- **Level 3, choice:** Which matrix rotates every point π/3 counterclockwise about the origin?
- **Mistakes to diagnose:** writes the images as rows (`columns_as_rows`); uses a negative determinant as an area (`area_sign_kept`); puts the minus sign on the wrong sine (`rotation_sign_swap`).
- **Lesson picture:** A grid before and after, with the images of ⟨1, 0⟩ and ⟨0, 1⟩ in heavier lines.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 11.4 Matrices as Functions

- **Level 1, choice:** Which matrix undoes a dilation by a factor of 3?
- **Level 2, matrix:** Transformation A is done first, then transformation B. Write the matrix for both together.
- **Level 2, choice:** Which transformation has no inverse? Choose the answer with the correct reason.
- **Level 3, vector:** A linear transformation sends v to ⟨5, 3⟩. Use its matrix to find v in component form.
- **Mistakes to diagnose:** writes the first transformation on the left (`matrix_order_reversed`); inverts a product without reversing the order (`inverse_product_order`); applies the matrix again in place of undoing it (`inverse_not_used`).
- **Lesson picture:** Two transformations in both orders, with different results.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 11.5 Matrices That Predict

- **Level 1, choice:** Which matrix matches the percents described?
- **Level 2, whole number:** Each month, 10% of members move from plan A to plan B, and 30% move from B to A. There are 200 members on each plan. Find the number on plan A after 2 months.
- **Level 2, matrix:** Use the inverse of the transition matrix. Find last month's numbers.
- **Level 3, whole number:** Each month, 10% of members move from plan A to plan B, and 30% move from B to A. In the long run, what percent are on plan A?
- **Mistakes to diagnose:** puts the "from" groups in rows when they belong in columns (`transition_transposed`); applies one month of change when two were asked for (`one_step_only`); says the group with more people leaving must empty out (`steady_state_missed`).
- **Lesson picture:** Two groups with arrows between them, beside the matching matrix.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

**Hardest level in this unit, sample:** A linear transformation sends ⟨1, 0⟩ to ⟨3, 1⟩ and ⟨0, 1⟩ to ⟨1, 1⟩. Find the vector that it sends to ⟨5, 3⟩, and the area of the image of the unit square.

*Answer:* 3x + y = 5 and x + y = 3 give ⟨1, 2⟩. The determinant is 3 · 1 − 1 · 1 = 2, so the area is 2.
