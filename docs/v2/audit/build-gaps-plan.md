# Plan for three build gaps, with samples

Written 2026-12-24. **Approved and built on 2026-12-24.** Results are in `06-fix-plan-handoff.md`, under "Build gaps". The gaps come from the scorecard in `docs/v2/07-cartridge-build-playbook.md`, Section 9.1. None of it makes the math easier, and none of it adds Cloudflare requests.

## Keeping clear of other work

The leftovers plan (`leftovers-plan.md`, groups 1 to 4) is being built in another session, so this plan leaves out:

- **Second hints in Algebra 1.** That is group 2 there.
- **Word-problem help and faded steps that do not always appear.** That is in group 5 there, and needs its own plan.

**Start only after groups 1 to 4 are committed.** The files below are different, but both jobs may update the saved question copies (`tests/golden/`, `tests/act/golden/`) and `06-fix-plan-handoff.md`. Before starting, check again that no other session is working in this folder.

## Gap 1: Lesson examples with only one step

57 examples in 45 lessons: 37 in Prealgebra, 16 in Algebra 1 and 4 in ACT. The numbers, answers and terms stay. Each example gets at least two real steps.

| Lesson | Problem | Now | New |
| --- | --- | --- | --- |
| Prealgebra 2.1 | Convert −3 2/5 to a reduced improper fraction | Convert the positive part, 3 2/5 = 17/5, then put the negative sign back. −(3 · 5 + 2)/5 = −17/5 | 1. Set the negative sign aside. Multiply and add: 3 · 5 + 2 = 17, so 3 2/5 = 17/5.<br>2. Put the sign back: −17/5. |
| Prealgebra 8.2 | Slope through (1, 4) and (4, −2) | Rise = −6, run = +3, so m = −2 | 1. Subtract the y-values for the rise: −2 − 4 = −6.<br>2. Subtract the x-values in the same order for the run: 4 − 1 = 3.<br>3. Divide rise by run: −6/3 = −2. The line goes down from left to right. |
| Algebra 1 6.2 | y-intercept of f(x) = 2(x − 3)² − 5 | Put in x = 0. The answer is f(0) = 13, not −5 | 1. Put in x = 0: 2(0 − 3)² − 5.<br>2. Square first: 2(9) − 5.<br>3. Multiply, then subtract: 18 − 5 = 13. The y-intercept is (0, 13). The −5 is the y-value of the vertex. |
| Algebra 1 2.5 | Is (3, 1) a solution to x + 2y ≤ 5? | 3 + 2(1) = 5 ≤ 5 is true, because points on the solid boundary count | 1. Put in x = 3 and y = 1: 3 + 2(1) = 5.<br>2. Compare: 5 ≤ 5 is true, so (3, 1) is a solution.<br>3. The two sides are equal, so the point is on the boundary line. The line is solid because ≤ includes "equal to." |
| ACT 7.5 | Expected payout: $20 with probability 0.25, $4 with 0.50, $0 with 0.25 | Multiply each payout by its probability and sum: 7 dollars | 1. Multiply each payout by its probability: 20(0.25) = 5, 4(0.50) = 2, 0(0.25) = 0.<br>2. Add: 5 + 2 + 0 = 7 dollars per spin, on average. |

A new test would require at least two steps in every lesson example, in every course.

## Gap 2: Two SAT skills with too few questions

The target is 40 different questions per skill.

**SAT 3.5, rearranging formulas: 24 now, about 56 after.** There are three equation shapes, each with 8 numbers. I would add four shapes at the same level (3):

| New shape | Correct answer | Wrong choices |
| --- | --- | --- |
| ab + ad = 6c | a = 6c/(b + d) | 6c/(bd), 6c − b − d, (b + d)/(6c) |
| c/(4a) = b | a = c/(4b) | 4bc, 4b/c, bc/4 |
| (a − b)/3 = c | a = 3c + b | 3c − b, c/3 + b, 3(c + b) |
| 3(a + b) = cd | a = cd/3 − b | (cd − b)/3, cd − 3b, cd/3 + b |

The wording stays the same: "The equation … relates the positive numbers … Which equation correctly expresses a in terms of …?" Each wrong choice would also get its own explanation. Today all of them share one sentence: "Substitute sample numbers to check the rearrangement."

**SAT 8.5, radians and degrees: 35 now, 59 after.** I would add 12 angles to each conversion type. The exact-value and calculator-mode questions stay as they are. For example:

- What is the radian measure of an angle of 75°? **(5π/12)**
- What is the radian measure of an angle of 20°? **(π/9)**
- What is the degree measure of an angle of 7π/4 radians? **(315)**
- What is the degree measure of an angle of 5π/12 radians? **(75)**

## Gap 3: Repeated questions on ACT unit checks

I built 40 versions of every test in all four courses. Only five ACT unit checks ever repeated a question:

| Check | Versions with a repeat |
| --- | --- |
| Unit 0 | 3 of 40 |
| Unit 1 | 1 of 40 |
| Unit 6 | 2 of 40 |
| Unit 7 | 1 of 40 |
| Unit 8 | 6 of 40 |

**Cause:** these checks compare each question only with the one just before it. **Fix:** compare it with every question already on the test, as the ACT mocks do. A repeat is replaced by another question from the same skill. The skills, question count and passing score stay the same. A new test would build many versions of every test and allow no repeats.

A check a student already started keeps its saved questions.

## Order

1. Gap 3, the smallest.
2. Gap 2.
3. Gap 1, one course at a time, showing the finished examples for each course.
