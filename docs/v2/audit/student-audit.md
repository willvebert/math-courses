<!-- Evidence file. Where this and docs/v2/06-fix-plan-handoff.md differ, the handoff wins. Findings describe the uncommitted project as of 2026-12-21. -->

> **Status note:** this audit describes the courses before the fixes. For what is done and what is left, see section 0 of [the fix plan](../06-fix-plan-handoff.md).

# Math Courses student audit

Dec 23, 2026 · @Will

Most lessons teach well, but the checks around them can’t yet be trusted. A student can pass a unit test without doing any math, while another who solves nearly everything correctly can fail. Fix the nine problems under **Fix first** before relying on scores, with or without a tutor.

## Verdict by course

No course is ready for a student working alone. All four can support tutoring now if the tutor doesn’t rely on the scores.

| Course | Teaching | Practice and tests | Student alone | With a tutor |
| --- | --- | --- | --- | --- |
| Prealgebra | Good, but dense; 8 lessons need rewriting | Least reliable | Not yet | Yes, with the tutor checking work |
| Algebra 1 | Good, but assumes prior skills; 8 lessons need rewriting | Several skills have too few questions | Not yet | Yes, with a tutor-made placement check |
| Digital SAT | Strong | Good questions; calculator missing outside the main tests | Close | Yes |
| Enhanced ACT | Strong | Good questions; same calculator problem | Close | Yes |

## Fix first

These nine break the promise itself. I saw each type of problem in the running app. The counts come from computer-generated samples and the course settings.

### 1. Copying the question counts as a correct answer

- **What happens:** Asked to combine like terms, a student can type the same expression back and see “Correct!” Five copied questions in a row earned “Proficient Today.”
- **On a test:** I copied the questions on the Prealgebra Unit 1 test and got 18 of 20. It said “Passed” and opened Unit 2.
- **How far it reaches:** Across three versions of each test, copying alone would average 90% on Prealgebra Unit 1, 86% on Unit 2 and 84% on Unit 7. Algebra 1 Unit 5 would average 74%.
- **Fix:** Reject an answer that repeats the question or isn’t simplified. On tests, stop giving full credit for the wrong form.

### 2. Correct answers fail tests without a warning

- **What happens:** If the key is “x = 12,” typing “12” is wrong. Practice explains this and lets the student try again. Tests say nothing and mark it wrong.
- **Proof:** I entered the right number for every equation on the Prealgebra Unit 4 test, without “x =.” The score was 7 of 23.
- **Fix:** Accept the number alone, or warn before the test is submitted.

### 3. Test review can show a different question

- **What happens:** I was tested on GCF(33, 6). The review showed that question as LCM(60, 18).
- **How far it reaches:** About 30% of Prealgebra test questions and 3% of Algebra 1 questions. I found none in SAT or ACT.
- **For tutors:** The links from a student’s test results rebuild questions the same way, so a tutor could coach the wrong problem. I confirmed this in the code, not by clicking each link.
- **Fix:** Save the exact question, including which variation was used.

### 4. Calculators are missing where they’re needed *(not fully independent)*

- **SAT and ACT:** Unit checks, shorter cumulative tests and the ACT placement test say “No calculator.” That affects 14 of 18 SAT assessments and 13 of 19 ACT assessments. The full practice tests do have one.
- **Algebra 1:** The Unit 7 test asks for a square-root answer to the nearest hundredth, with no calculator.
- **Fix:** Give each test the same tools its questions allow in practice.

### 5. Students can’t take the midterm or final

- **What happens:** The Prealgebra final, Algebra 1 midterm and final, and SAT final are blocked. The message says a tutor opens them during a session.
- **The gap:** I found no way for a tutor to open one for a student, and no print option. A tutor can take it only on the tutor’s own account, or type in a score by hand.
- **Fix:** Add an “Open for this student” button, plus a printable version.

### 6. Some questions give away the answer

| Skill | What gives it away | How often |
| --- | --- | --- |
| Prealgebra 5.1, matching a number line | The answer is printed above the graph | Every matching question sampled |
| Prealgebra 4.6, word problems | The finished equation is shown under the story | Every question sampled |
| Algebra 1 1.7, absolute-value inequalities | The solution is already drawn on the number line | 60 of 60 |
| Algebra 1 7.4, discriminant | Only the right choice has the extra detail | 60 of 60 |
| Algebra 1 9.1, interquartile range | A finished box plot shows the quartiles | 60 of 60 |
| Prealgebra 4.6 and Algebra 1 2.6, word problems | “Break Down This Word Problem” uses the real answer as its example. Opening it isn’t recorded as help. | 116 of 120 |
| SAT 0.5, 1.5 and 2.2, word problems | The same help panel | About half in 0.5 and 2.2; 19 of the 21 I could check in 1.5 |

### 7. The app doesn’t say what to do next

- **After practice:** Reaching “Proficient” changes a small dot in the sidebar. The practice screen says nothing and keeps serving questions. On a phone, the sidebar is hidden.
- **After a lesson:** Today’s Session still points to the lesson just finished.
- **After the SAT placement test:** Today’s Session still starts at the first lesson.
- **Fix:** Show progress (“3 of 5 in a row”), say when a skill is done, and offer one clear next step.

### 8. Math is cut off on phones

- **What happens:** On a typical phone screen, long math runs past the right edge and can’t be scrolled into view. The lost part is often the end of a worked step or the corrected answer.
- **How far it reaches:** 69 of 205 lessons: 22 in Prealgebra, 26 in Algebra 1, 2 in SAT and 19 in ACT.
- **Fix:** Let long math wrap or scroll sideways, then check every lesson at phone width.

### 9. Lessons describe pictures they don’t show

- **What happens:** Every lesson has a place for a picture, and none of the 205 uses it. In 109 lessons, there is no picture, table or graph anywhere on the screen. In another 75, the only one is inside the lab.
- **Where it hurts most:** Similar triangles (SAT 8.2), circles (SAT 9.2), graph features (Algebra 1 3.3) and data spread (Algebra 1 9.2).
- **Practice too:** No ACT practice skill includes a figure, and no SAT geometry skill does. Real tests use them.
- **Fix:** Add a labeled picture beside the explanation, starting with geometry, graphs and data.

## Fix next

These are ranked by how much they hurt students.

| # | Problem | What I found | Suggested fix |
| --- | --- | --- | --- |
| 10 | Tutors get an incomplete picture | A weekly goal saved by a tutor never appears for the student. Viewing full solutions without answering leaves no record. “Mark Lesson Complete” logs a finished lesson even if nothing was done. | Show the goal, log viewed solutions, and separate “opened” from “completed” |
| 11 | Too few different questions | Some Algebra 1 skills have 3 to 6 questions in total: 1.5, 2.4, 5.7, 6.4, 7.5 and 9.5. Prealgebra 4.5 has 6. Five right in a row can be memory. | Set a minimum of about 40 different questions per skill |
| 12 | 23 lessons need a new explanation | They put the general rule before an example or pack several ideas into one paragraph. Another 72 need trimming. | Use the list under Lesson by lesson below |
| 13 | “Spot the mistake” is broken in Prealgebra | In 27 of 51 lessons, the instructions name the wrong line, and Line 1 is a label rather than math. In all 103 Prealgebra and Algebra 1 lessons, the correct reason is listed first. | Write real student work for each one and shuffle the reasons |
| 14 | Wrong math in a worked solution | Algebra 1 1.2 turns y = ¾x − 3 into 4y = −3x − 12. It should be 4y = 3x − 12. All 15 positive-slope examples sampled had this error; the final answers were right. | Correct the sign |
| 15 | Some labs are broken or wrong | One lab mission can’t be finished, three SAT labs don’t draw a line they talk about, and several labs state something false. Most Prealgebra and Algebra 1 labs give away the thinking. | Use the list under Labs below |
| 16 | No placement for Prealgebra or Algebra 1 | Algebra 1 opens with point-slope form and assumes slope, graphing and multi-step equations. | Add a short readiness check that points to specific Prealgebra lessons |
| 17 | Locked material is still testable | On day one, a Prealgebra student can take the Units 7–9 check-in. I did and scored 0 of 18, and the misses went on the student’s record. | Open each check-in only after its units |
| 18 | Extra time isn’t usable | The system can store extra time for a student, but I found no tutor control and no effect on test timers. In ACT, “Timer: Off” still leaves the mock test timer running. *(The timer point is not fully independent.)* | Add the tutor control and apply it to every timer |
| 19 | No study plan by test date | I found nowhere to enter an SAT target score, or a test date for either exam. | Ask for both at the start and build a weekly plan |
| 20 | Review questions affect passing | Questions from earlier units count toward the 80% needed to pass. Your own specification says they shouldn’t. | Report them separately |
| 21 | Common ways of typing are rejected | “x = 1, x = 4” can’t be read. “3.2x10^3” and “X = 12” are marked wrong. | Accept them, or explain the format before counting a miss |
| 22 | Math is silent for screen readers | Formulas are hidden from assistive technology and have no spoken version. | Turn on the accessible math output |
| 23 | ACT pacing plan has no cushion | It suggests attempting only enough questions to land exactly on the target, on average. For a 24 at 80% accuracy, that means guessing on 16. | Add a margin of 2 to 3 questions |
| 24 | Word problems repeat one story | Algebra 1 ticket problems always use a community theater. Budget problems always use notebooks and folders. | Use at least 5 settings per skill |

## Small fixes

Each is quick, but together they make the courses look unfinished.

- **ACT, 10 lessons:** Students see an internal note: “flagged for the cross-course refresher registry.”
- **ACT 1.2:** A hint says to try y = 0 and y = 1, but the question has no y.
- **SAT 2.2:** “Each student passe cost $6.”
- **SAT 6.1:** “There are 81 juniors members.”
- **SAT 3.7:** One answer choice reads “x = --7.”
- **Algebra 1:** Students are told to enter computer-style codes such as NO\_SOLUTION and INFINITE. Plain “no solution” works, but the instructions don’t say so.
- **Algebra 1 1.2:** The key rule uses symbols for integers and greatest common divisor without explaining them. Keep them and add a plain-language meaning.
- **Prealgebra, every skill:** Hints read “Hint 1: Hint 1: …”
- **Prealgebra 8.4:** Every question sampled shows an empty graph that does nothing.
- **Prealgebra and Algebra 1:** Steps contain unfinished math such as “-1x,” “(x + 0)” and “3-th root.”
- **Labels:** Replace “blind review items,” “clean reps,” “spiral,” “FSRS” and “every 3th rep” with everyday words.
- **Today’s Session:** “Open Lesson” looks like plain text beside the solid “Start Practice” button, so practice looks like the first step.
- **Formula cards:** A new ACT student sees 32 cards “due” before any lesson.
- **Phones:** The skill name above practice questions runs off the screen in 54 of 56 SAT skills and 20 of 46 ACT skills, drills show two Check buttons, and a 45-question test fills half the screen with question numbers.

## Lesson by lesson

I read all 205 lessons as the students most likely to struggle: 110 are clear, 72 need trimming and 23 need their explanation rewritten. The math is accurate apart from the slips listed below. The writing is the problem: too many ideas arrive at once.

| Course | Clear | Trim | Rewrite the explanation |
| --- | --- | --- | --- |
| Prealgebra (51) | 25 | 18: 1.1, 2.3, 4.3, 4.4, 5.1, 5.4, 6.1, 6.3, 6.4, 7.2, 7.3, 7.4, 8.2, 8.3, 8.5, 9.1, 9.2, 9.4 | 8: 2.1, 2.5, 4.6, 5.2, 5.3, 7.5, 8.4, 9.5 |
| Algebra 1 (52) | 16 | 28: 1.1, 1.5, 1.6, 1.7, 2.3, 2.4, 2.5, 2.6, 3.2, 3.3, 3.4, 3.5, 4.5, 5.3, 5.6, 5.7, 6.1, 6.2, 6.3, 6.5, 7.4, 7.5, 7.6, 8.1, 8.2, 8.4, 9.2, 9.4 | 8: 1.2, 4.1, 4.2, 5.5, 7.1, 7.3, 8.3, 9.1 |
| Digital SAT (56) | 41 | 12: 3.2, 3.7, 4.6, 5.5, 6.2, 6.4, 6.5, 7.1, 8.1, 8.2, 8.3, 9.2 | 3: 4.8, 8.5, 9.3 |
| Enhanced ACT (46) | 28 | 14: 1.2, 2.4, 3.2, 3.4, 4.2, 5.1, 5.6, 6.1, 6.3, 6.4, 7.1, 7.4, 7.5, 8.2 | 4: 0.1, 4.3, 4.5, 6.2 |

Lessons not listed are clear. These ratings are my judgment. The SAT lessons are the style to copy: short sentences, plain words and one idea at a time.

“Trim” means cutting repetition, shouting and filler. It never means removing math, terms, steps or difficulty.

### What makes lessons hard to follow

- **Too much at once:** “Core Intuition” is one block with three or four ideas. Prealgebra’s runs about 111 words; SAT’s runs about 70.
- **Letters before numbers:** Some lessons give the general rule before any example. Algebra 1 5.5 opens with (mx + p)(nx + q).
- **Shouting and speed claims:** All-capital words, exclamation marks, and phrases like “simply,” “effortless” and “in two seconds.” A student who is stuck reads these as “you should know this.”
- **Words never explained:** Examples are secant line, Δx, mantissa, asymptote, square-free and irreducible.
- **Wrong notes in Prealgebra:** All 25 comparison cards print the same note under both sides. In 6.4, the “15% of 80” side says “30% of 60 = 18.”
- **Solving hidden inside “Check”:** In many of the 30 SAT examples that use the five steps, the answer first appears in Step 5. The solving itself is never shown.
- **Promised but missing:** SAT 8.5 says to memorize values for 30°, 45° and 60° but never lists them all. SAT 8.2 names the altitude rule and 9.2 names tangents, with no example of either.

### Sample rewrites

Each rewrite goes before the lesson’s current explanation and replaces none of it. The general rule, proper terms and harder cases stay, defined and split into shorter parts.

**Prealgebra 5.3, solving inequalities.** It opens with a “pro tip” about two solution paths before showing the basic method.

> Solve an inequality the same way you solve an equation. There is one new rule. If you multiply or divide both sides by a negative number, turn the sign around. Example: −2x < 8. Divide both sides by −2 and turn the sign: x > −4. Check with x = 0: −2(0) = 0, and 0 is less than 8, so it works.

**Algebra 1 5.5, factoring when x² has a number in front.** It opens with a proof in eight letters.

> Factor 2x² + 7x + 3. Multiply the first and last numbers: 2 × 3 = 6. Find two numbers that multiply to 6 and add to 7: 6 and 1. Use them to split the middle: 2x² + 6x + x + 3. Factor each pair: 2x(x + 3) + 1(x + 3). Both pairs share (x + 3), so the answer is (2x + 1)(x + 3).

**Algebra 1 4.2, exponential graphs.** Growth, decay, asymptotes and two-step tables share one paragraph.

> Start with 5 and double each time: 5, 10, 20, 40. The rule is 5 · 2ˣ. The 5 is where you start. The 2 is what you multiply by at every step. If you multiply by a number between 0 and 1, the amounts shrink instead: 80, 40, 20, 10. They get close to 0 but never reach it.

**ACT 4.3, reading graphs.** Average rate of change, shifts and symmetry should be three short parts, each with its own graph.

### Facts to correct

- **SAT 8.3:** It says a hypotenuse of 14 “would exceed” the two legs, 6 and 8. It equals their sum.
- **SAT 6.2:** It says 88 feet per second is larger than 60 miles per hour because feet and seconds are smaller units. Smaller seconds make the number smaller; the feet make it larger.
- **ACT 6.2:** A note says 4.1 is shorter than 2.
- **SAT card H14A:** It gives sin 37° as exactly 3/5, then shows 0.6018.
- **SAT 5.6:** A formula in the word-problem breakdown fails to display.
- **ACT, 10 lessons:** A step ends with a stray author’s note that starts “Reuse Gray dots…” or a similar card name.

## Labs

I worked all three missions of all 81 labs at computer and phone sizes. Eighty can be finished on both; one can’t be finished at all.

### Broken or wrong

| Lab | What a student sees | Fix |
| --- | --- | --- |
| Algebra 1 3.5, V-graph | Mission 2 can’t be completed. It needs a = −2, but pressing − at 1 returns to 1. | Let the button skip 0 to −1 |
| Algebra 1 6.2, parabolas | The same fault: the graph can never be flipped upside down | Same |
| SAT 0.4, 2.3 and 3.4 | A line the student is told to look at is never drawn. In 2.3, the “parallel lines” mission shows one line. | Draw lines that run past the window edge |
| Algebra 1 4.5, growth race | It says the exponential overtakes at x = 10. The screen shows 288 against 300 and “Linear leads.” | Use x = 11 |
| ACT 7.2, correlation | Printed r values don’t match the dots. One labeled −0.78 is really −0.96; one labeled 0.65 is 0.88. | Calculate r from the dots |
| ACT 5.1, angles | 115° is printed on an angle drawn as narrow | Draw angles close to true size |
| Algebra 1 4.2, exponentials | The flat line y = 3 is labeled with the asymptote y = 0 | Remove the label when b = 1 |
| Prealgebra 6.5, percent bar | The explanation spills out of its box | Wrap the text |

### Most labs don’t ask students to think

- **Prealgebra:** All 24 labs tell the student what to do or what the result will be, such as “set the common denominator to 6.”
- **Algebra 1:** 12 of 14 do the same.
- **SAT:** The labs ask better questions, but many finish when a button is pressed, not when the question is answered.
- **ACT:** This is the model to copy. Nearly every mission asks the student to predict, choose or decide before the answer appears.

**On a phone,** 29 of the 81 labs have at least one place where text prints over other text, and the smallest labels are tiny.

## Tools and printouts

The everyday tools work. Two of them mislead students, and one gives away answers.

### Needs fixing

- **“Break Down This Word Problem” gives away answers:** This is part of problem 6 above.
- **It can describe a different story:** In Algebra 1, 174 of 234 “story fluff” phrases it tells students to ignore aren’t in the problem. A rocket problem’s breakdown asks about “the ball.”
- **A wrong Desmos tip:** The SAT tips say Desmos resets to Degrees. The College Board version the course links to opened in Radians: sin(30) gave −0.988. Another card in the same course says this correctly.
- **A Desmos tip that fails as written:** Typing “162% of 405” doesn’t work, because Desmos adds “of” by itself after the % sign. Tell students to type 162%405.
- **Computer code in menus:** In 18 lesson titles, students see raw symbols such as `$a(1\pm r)^t$` in the sidebar and on printed notes and roadmaps.
- **ACT “Pace Radar”:** Lesson 8.2 tells students to check it after each mock. I found the pacing chart only on the tutor’s page.
- **Tutor page:** A student who fails a unit test looks the same as everyone else in the student list. The tutor must open that student and look under Checks. An alert is built for repeated failed retakes, but I didn’t trigger it.
- **Printed graphs:** Prealgebra coordinate grids have no numbers on the axes.
- **Printed repeats:** One ACT practice sheet had the same question twice, #2 and #8.

### Works well

| Tool | What I did |
| --- | --- |
| Desmos methods | Ran equation solving, two-equation solving and missing-mean methods on the real College Board version; all gave the right answers. The ACT version opens in Degrees, as its card says. |
| Scientific calculator | 12 calculations, including powers, roots, trig and errors; all behaved correctly |
| Drills and 60-second sprint | Scored 77 of 77 with a correct tally |
| Full practice tests | Finished one ACT mock (30 of 41, scaled 28) and one SAT mock (32 of 44, scaled 650) |
| Testing out | A perfect score opened the unit right away |
| Failing | A failed test blocked the retake until a short practice list was done |
| Working offline | Practice kept working, and progress synced afterward |
| Backup, dark mode, problem reports | All worked, and a report reached the tutor |

## The 12 students

The courses would fully deliver for none of the 12 working alone. With a tutor, they would deliver for 5 and partly deliver for 7. These are my judgments of invented students, not results from real ones.

| Student | Situation | Where the course helps | Where it lets them down | Alone | With a tutor |
| --- | --- | --- | --- | --- | --- |
| Ellie, 12 · Prealgebra | Homeschooled, careful, likes clear directions | Explanations that check themselves with numbers | No next step; right answers marked wrong for format | Partly | Yes |
| Marcus, 13 · Prealgebra | Wants to finish quickly | Only the first try counts in practice | Can copy questions and pass | No | Partly |
| Rosa, 14 · Prealgebra | Learning English | Worked examples and labs | Dense paragraphs, slang and jargon | No | Partly |
| Theo, 11 · Prealgebra | Ahead and easily bored | Can test out of units | One unit at a time, with no placement test | Partly | Yes |
| Jada, 14 · Algebra 1 | Weak on fractions and slope | Clear common-mistake sections | Starts above her level and nothing notices | No | Partly |
| Ben, 15 · Algebra 1 | ADHD, uses only a phone | Short drills | Cut-off math, long scrolling lessons and no finish line | No | Partly |
| Noor, 14 · Algebra 1 | Strong, heading toward the SAT | Pace, and early Desmos use | Runs out of new questions; can’t take the final | Partly | Yes |
| Caleb, 15 · Algebra 1 | Uses a screen reader | Labs use buttons and sliders, not dragging | Can’t hear the math | No | Partly |
| Devon, 17 · SAT | Scoring 480, test in six weeks | Calculator methods and realistic full tests | No date-based plan; checks lack a calculator | Partly | Yes |
| Grace, 16 · SAT | Scoring 700, wants 780 | Hard-module practice and method choices | Unit checks lack a calculator | Partly | Yes |
| Tasha, 17 · ACT | Wants a 22, gets extra time | Pacing lessons and practice without a timer | Mock tests ignore extra time | No | Partly |
| Owen, 18 · ACT | Rusty, takes the paper test | Paper and handheld-calculator choices | Placement test has no calculator | Partly | Partly |

## Keep these

The foundation is good, and most of the fixes don’t require rewriting lessons.

- **Real mistakes:** Lessons target errors students actually make, then disprove them with numbers.
- **Lesson order:** Purpose, idea, rule, example, common mistakes and a quick check make a dependable pattern.
- **Answer keys:** I found no wrong final answer in the questions I could check independently.
- **SAT and ACT questions:** They read close to the real tests and cover a wide range of question types.
- **Labs:** The ACT labs, the Algebra 1 tile square (7.2) and the Algebra 1 area model (5.4) are the best examples to copy.
- **Honest mastery:** “Verified” requires a correct answer at least a day later. That’s a strong idea once grading is reliable.
- **Recovery after failing:** Students get a short, specific practice list before a retake.
- **Tutor page:** Unit locks, missed skills, time per question and notes are useful and easy to find.

## Rules for future courses

These findings suggest 16 rules for your model document. The project’s own 1,031 automated tests pass today, so most of these rules need new tests.

1. Typing the question back is never correct.
2. Reasonable ways to type an answer work the same in practice and on tests.
3. Review always shows the exact question the student saw.
4. A test offers the tools its questions need.
5. No picture, choice or prompt reveals the answer.
6. Every skill has enough different questions that five in a row can’t be memorized.
7. Every worked step is checked, not just the final answer.
8. Every screen gives one clear next step and says when the student is done.
9. Everything a tutor sets is visible to the student, and every shortcut a student takes is visible to the tutor.
10. No course goes live until someone has completed a unit as a student, on a phone and on a computer, including the test, a failed attempt and the review.
11. Each paragraph teaches one idea, and a number example comes before the general rule.
12. Every new word or symbol is explained the first time it appears.
13. If the lesson is about a picture, the picture is beside the explanation.
14. A lab asks the student to decide something before it shows the result, and every mission can be finished with the controls provided.
15. Help explains the method without using the question’s own answer.
16. All math fits or scrolls on a phone.

## What was checked

I audited the current version in a separate copy and changed nothing in the project folder.

**Used as a student or tutor**

- Signed in with test accounts on computer and phone screen sizes
- Read all 205 lessons, worked all 81 labs on both screen sizes, practiced, drilled, took unit tests, failed one, and used the review and tutor pages
- Completed the SAT placement test, one full SAT mock and one full ACT mock

**Checked by computer**

- 24,600 generated questions for broken text, duplicate choices and answer-key problems
- 3,641 Prealgebra and Algebra 1 answers against separate math software
- All 205 lessons for repeated patterns

**Not checked**

- I opened the ACT placement test but didn’t finish it.
- Desmos couldn’t load in my test copy, so I tested it on its own website, not inside the app.
- I didn’t use an actual screen reader, test long-term review over days, or watch real students.
- I didn’t compare the ACT and SAT score estimates with official score tables.

**Not fully independent:** Your message named some of Gemini’s findings before I began. Two overlap with mine: the missing calculators (#4) and the ACT timer setting (part of #18). I found nothing to report on guest sign-in because the app requires an account. I didn’t reach a finding on “Stage-3 softening.”

**Separate from the audit:** The project’s GitHub repository is public. Anyone, including students, can read the code that creates the questions and answers.
