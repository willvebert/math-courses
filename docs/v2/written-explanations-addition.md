# Written explanations for the core courses

**Status:** Approved by the owner on 2026-12-26. The shared pieces in Section 5 are built on the branch `written-explanations`. No course has its questions yet. **Date:** 2026-12-26
**Applies to:** Prealgebra, Algebra 1, Geometry and Algebra 2. AP Precalculus has its own version in `v2/ap-precalculus/02`, Section 1. SAT and ACT are left out, because their math sections have no written answers.
**Paths:** `v2/geometry/`, `v2/algebra2/` and `v2/ap-precalculus/` are folders in the Claude project. In the code repository, they are `vdm-geometry-v2-specs`, `vdm-algebra2-v2-specs` and `vdm-ap-precalculus-v2-specs`, inside `docs/v2/`.

## 1. Why

- **The gap:** today these courses check reasons mostly by choosing one. Geometry also has proof building. No course asks a student to write a reason and have it scored.
- **Why it matters:** choosing a good reason is easier than writing one. New York's scored Algebra II papers show students losing credit for weak explanations even when the math is right (`v2/algebra2/03`, Section 6). AP students averaged 0.30 of 1 point in 2025 for justifying a type of function.
- **The goal:** by AP Precalculus, writing a clear reason is a habit and not a new skill.

## 2. How it works for the student

1. After each unit check, passed or not, a card says **"Explain it."** It has one question and takes about 5 to 10 minutes.
2. The student writes on paper or types.
3. The app shows a short scoring guide and one full-credit sample. The student may score their own answer. This is optional.
4. A tutor scores it later. The tutor's score replaces the student's, if there is one, with an optional comment.
5. If the tutor marked a point as missed, the student may revise once. Any tutor can score the revision. The first answer and its scores stay on record.

**Fixed rules**

- It never counts toward passing, never lowers mastery and never holds up the next unit.
- The scoring guide stays hidden until the student has submitted an answer.
- The sample answer uses different numbers when the student will revise.
- The app never marks a written reason right or wrong.
- Clear thinking earns the points, not spelling, grammar or length.
- The wording follows the course's normal voice. "Explain how you know" is enough; no essay is asked for.

## 3. Scoring

Two points for each explanation, always in the same two parts:

| Point | Earned by |
| --- | --- |
| **Claim** | A correct answer to the question |
| **Reason** | A true fact, calculation or example **from this question** that supports the claim |

- A correct reason with a small arithmetic slip can still earn the reason point.
- "Because that's the rule" does not earn it.
- **Geometry's written proofs are worth 4:** the givens used correctly, each step in a valid order, a reason for every step, and a stated conclusion.

## 4. The questions

One question family for each unit. Each family needs at least three versions with different numbers or settings: two for students and one for the tutor to use live. That is 40 families and 120 versions.

### Prealgebra (9)

Unit 0 is quick recall, so it has none.

| Unit | Question | Full credit |
| --- | --- | --- |
| 1 | Is −3² the same as (−3)²? Explain how you know. | No: −9 and 9 · Without parentheses, the exponent applies only to 3 |
| 2 | A student says 1/2 + 1/3 = 2/5. Without adding, explain how you can tell this is wrong. | The sum must be more than 1/2 · 2/5 is less than 1/2 |
| 3 | A student writes 5 − 2(x − 4) = 5 − 2x − 8. Find the mistake and explain it. | The last term should be + 8 · −2 times −4 is positive 8 |
| 4 | Explain why 3(x + 2) = 3x + 5 has no solution. | It becomes 6 = 5 · That is false for every value of x |
| 5 | Solve −2x > 6. Use a test number to show why the sign turns around. | x < −3 · A number such as −4 works, and 0 does not |
| 6 | A price goes up 20%, then down 20%. Is it back to the start? Explain. | No, it is 4% lower · The 20% cut is taken from a larger amount |
| 7 | Explain why 2⁰ equals 1. | A quotient such as 2³ ÷ 2³ is 1 · Subtracting exponents gives 2⁰, or the halving pattern 8, 4, 2, 1 |
| 8 | A plan costs y = 15x + 40 dollars for x months. Explain what 15 and 40 mean. | $15 for each month · $40 charged once, at the start |
| 9 | The data are 4, 5, 6, 7 and 8. Then 60 is added. Which changes more, the mean or the median? Explain. | The mean: 6 to 15, while the median goes from 6 to 6.5 · The mean uses the size of every value |

### Algebra 1 (9)

| Unit | Question | Full credit |
| --- | --- | --- |
| 1 | Are y = (2/3)x + 1 and 3x + 2y = 8 perpendicular? Explain. | Yes · The slopes are 2/3 and −3/2, and their product is −1 |
| 2 | Solving a system by elimination gives 0 = 0. A student says every point is a solution. Is that right? | No · The equations are the same line, so only points on that line work |
| 3 | The average rate of change of f from x = 1 to x = 4 is 3. Must f be linear? Explain. | No · An example such as f(x) = x² − 2x has that rate but is a curve |
| 4 | Plan A adds $60 each year to $500. Plan B grows $500 by 8% each year. Which is worth more in the long run, and why? | Plan B · Its yearly increase keeps growing, while Plan A's stays at $60 |
| 5 | A student factors x² + 9 as (x + 3)². Explain why this is wrong. | (x + 3)² = x² + 6x + 9 · The middle term is missing |
| 6 | Do (x − 3)² − 4 and (x − 1)(x − 5) describe the same parabola? What does each form show best? | Yes, both equal x² − 6x + 5 · The first shows the vertex, the second the zeros |
| 7 | A student solves x² = 5x by dividing both sides by x and gets x = 5. What went wrong? | The solution x = 0 is lost · Dividing by x is not allowed when x is 0 |
| 8 | Solving √(x + 6) = x gives 3 and −2. Explain which to keep. | Keep only 3 · With −2, the left side is 2 and the right side is −2 |
| 9 | In grades 1 to 6, students with bigger shoes read better. Do bigger feet cause better reading? Explain. | No · Older students have bigger feet and more reading practice |

### Geometry (11)

Units 3, 4, 7 and 10 use the course's planned handwritten proofs (Stage 6 of `v2/geometry/02`, Section 1), so this adds no second task there.

| Unit | Question | Full credit |
| --- | --- | --- |
| 1 | "If two angles are vertical, they are congruent." Write the converse. Is it true? Explain. | "If two angles are congruent, they are vertical" is false · A counterexample, such as two base angles of an isosceles triangle |
| 2 | Explain why (x, y) → (2x, y) is not a rigid motion. | A distance changes · A specific pair, such as (0, 0) and (1, 0) going from 1 apart to 2 |
| 3 | **Written proof (4 points):** two parallel lines are cut by a transversal. Prove that same-side interior angles are supplementary. | Rubric in Section 3 |
| 4 | **Written proof (4 points):** two overlapping triangles share a side. Prove that a pair of matching parts is congruent. | Rubric in Section 3 |
| 5 | Can a triangle have sides 5, 8 and 13? Explain. | No · 5 + 8 equals 13, so the sides would lie flat |
| 6 | A quadrilateral has perpendicular diagonals. Must it be a rhombus? Explain. | No · A kite with unequal pairs of sides also has them |
| 7 | **Written proof (4 points):** a segment is parallel to one side of a triangle. Prove that the small triangle is similar to the large one. | Rubric in Section 3 |
| 8 | Explain why sin 35° is the same in every right triangle with a 35° angle. | All such triangles are similar, by AA · Matching sides have equal ratios |
| 9 | AB is a diameter and C is another point on the circle. Explain why angle ACB is a right angle. | It is an inscribed angle whose arc is 180° · An inscribed angle is half its arc |
| 10 | **Written proof (4 points):** use coordinates to prove that a midsegment is parallel to the third side and half as long. | Rubric in Section 3 |
| 11 | Which increases a cylinder's volume more: doubling its radius or doubling its height? Explain. | Doubling the radius · The radius is squared, so volume is 4 times as large, not 2 |

### Algebra 2 (11)

| Unit | Question | Full credit |
| --- | --- | --- |
| 1 | Explain why f(x) = x² has no inverse function on all real numbers, and give a domain where it does. | Two inputs, such as 2 and −2, share an output · A domain such as x ≥ 0 |
| 2 | A student writes √(−4) · √(−9) = √36 = 6. Explain the mistake. | The product is −6 · It is 2i · 3i = 6i², and the rule for multiplying roots does not hold when both numbers are negative |
| 3 | Can a cubic polynomial with real coefficients have no real zeros? Explain. | No · Non-real zeros come in pairs, so at least one of the three is real; or its ends go in opposite directions |
| 4 | Solving √(2x + 3) = x gives 3 and −1. Explain where the extra value came from. | −1 fails, because the left side is 1 · Squaring makes 1 and −1 look equal |
| 5 | Are (x² − 9)/(x − 3) and x + 3 the same function? Explain. | No · The first is undefined at x = 3, where its graph has a hole at (3, 6) |
| 6 | Without a calculator, explain which two whole numbers log₂ 50 is between. | 5 and 6 · 2⁵ = 32 and 2⁶ = 64 |
| 7 | A linear model has r = 0.97, but its residuals form a U shape. Is it a good model? Explain. | Not the best one · A pattern in the residuals means the line misses a curve |
| 8 | Use a geometric series to explain why 0.999… equals 1. | 0.9 + 0.09 + … has first term 0.9 and ratio 0.1 · The sum is 0.9/(1 − 0.1) = 1 |
| 9 | Explain why sin θ = 0.6 has two solutions for 0 ≤ θ < 2π. | One is in Quadrant I and one in Quadrant II · Two points on the unit circle have height 0.6 |
| 10 | P(A) = 0.4, P(B) = 0.5 and P(A and B) = 0.1. Are A and B independent? Can both happen? Explain. | Not independent, but both can happen · 0.4 · 0.5 = 0.2, not 0.1, and 0.1 is not 0 |
| 11 | 60 volunteers are randomly assigned to two study methods, and the difference is too large to blame on chance. What can you conclude, and about whom? | The method likely caused the difference, because of random assignment · It may not apply to people unlike these volunteers |

## 5. What the app needs

I searched the shared app code on 2026-12-25 and 2026-12-26. The app already has a typed free-response box, a scoring-guide format, and a printed booklet whose scoring guide only staff can see. I found no screen for entering a score.

| # | Need | Notes |
| ---: | --- | --- |
| 1 | **"Explain it" card** after a unit check | Paper or typed. Kept apart from the check, so it cannot affect passing |
| 2 | **Student self-scoring** | New: today the scoring guide is staff only. Show it only after an answer is submitted |
| 3 | **Tutor scoring page** | A list of unscored answers, one tap for each point, a comment box, and a "seen on paper" choice |
| 4 | **Saved scores** | Both scores and the date. Check whether existing storage can hold them before adding a table |
| 5 | **Printing** | Question on one page; scoring guide on a separate, staff-only page |

AP Precalculus needs all five as well. Build them once in the shared app, never inside a course. Photo upload is left out: it adds storage and privacy work, and a tutor can look at the paper.

**Tests to add:** a score of 0 never locks a unit; a skipped explanation never blocks anything; the scoring guide cannot be opened before an answer is submitted; students can see only their own tutor score and comment, and can never set one.

**As built (2026-12-26)**

- **Paper:** the student checks "I finished my answer on paper" and submits. A tutor must check "Seen on paper" before saving a score.
- **Tutor page:** Mentor View, "Explanations" tab. Oldest answers come first, points start blank, and the student's own score shows only after the tutor saves.
- **Revision (changed from the first approved rule):** the first rule let the student revise once at any time. Now the revision opens only after a tutor marks a point as missed, so it answers real feedback.
- **Self-scoring is optional (owner, 2026-12-26):** an answer goes to the tutor as soon as it is submitted, with or without a self-score.
- **Skipped questions** stay on the Study Desk. Test-Outs do not show the card.
- **Storage:** one new table, `migrations/0021_written_explanations.sql`, applied only by the owner (`cutover-runbook.md`, Section 3a). Until then, every course still loads, and answers wait on the student's device.
- **Adding questions to a course:** give the cartridge a `writtenExplanations(unitId)` function. The format is in `packages/contracts/src/explanation.ts`. A course without it shows nothing.

## 6. Time and order

- **Course length:** no days added. At 5 to 10 minutes a unit, this is about 2 hours over a full course, so Algebra 2 stays at 36 weeks.
- **Order:**
  1. The shared pieces in Section 5
  2. Algebra 2, while it is being built
  3. Geometry, while it is being built
  4. Algebra 1 and Prealgebra, which are already live
- **Pilot:** one Algebra 2 unit. Two tutors score the same ten answers. Any point they disagree on gets a clearer scoring guide before the rest are written. Do this on paper with the printed scoring guide: the app keeps one tutor score per answer, so a second tutor would see the first score.

If the shared pieces are not ready when a course is finished, launch without them. The questions can still be printed for a tutor to use.

## 7. Where this is recorded

This file holds the rules. Each course plan lists its own questions, so a builder sees them with the unit.

| Course | Where |
| --- | --- |
| Geometry | `01`, at the end of each unit; `02`, Section 9; README |
| Algebra 2 | `01`, at the end of each unit; `02`, Section 9; README |
| Algebra 1 | `docs/v2/vdm-algebra1-v2-specs/01`, Section 6; README |
| Prealgebra | Section 4 above. Its older specs predate this design |
| Every later course | `docs/v2/05`, Section 3; `docs/v2/07`, Stages 1 and 4 and Section 3; `docs/v2/v2-handoff.md`, decision 25 |

If a question changes, change it in both places.
