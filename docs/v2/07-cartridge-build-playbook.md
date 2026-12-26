# 07: Building a new course right the first time

**Date:** 2026-12-24
**Use it for:** every new course (Geometry, Algebra 2 and later), and any new unit in a live course.
**Goes with:** `05-cartridge-authoring-and-quality-spec.md`. That file holds the rules. This one gives the order of work, the stops for approval, and the tests that prove each rule.

The four live courses were built first and checked later. The repair took 34 numbered items, and many of them reached whole courses. All 1,031 automated tests were passing when the audit found those problems. **Passing tests mean little unless a test exists for the rule in question.** So this playbook puts the tests and a small approved sample before the bulk of the writing.

## 0. For the owner

To start a course, paste this into a new session and fill in the course name:

> Build the [course name] course. Read `docs/v2/07-cartridge-build-playbook.md` and follow it from Stage 1. Stop at each approval point and show me samples in plain language.

You will be asked for approval four times:

| Stop | What you see | What to look for |
| --- | --- | --- |
| 1. The course plan | Units, skills, tests, and what students must know first | Is anything missing, out of order or too easy? |
| 2. The pilot unit | One finished unit you can use on a phone, plus five sample questions per skill | Is this the standard for the whole course? This is the most important stop. |
| 3. The tests | Sample unit checks, a final, and what they score | Would passing convince you a student knows this? |
| 4. Going live | The filled-in scorecard (Section 9) and the walk-through | Has someone used it as a student and as a tutor? |

## 1. What went wrong before, and what prevents it

"Rule" is the section of spec 05. "Test to copy" is the file that now catches the problem in at least one live course.

| What we had to repair | How far it reached | Do this from the start | Rule | Test to copy |
| --- | --- | --- | --- | --- |
| Typing the question back was marked correct | A copied Prealgebra Unit 1 check scored 18 of 20 | Word the instructions so the grader knows what "finished" means | 4 | `tests/exam/finished-answers.test.ts` |
| Right answers were marked wrong for format | 7 of 23 on a Unit 4 check with every number right | Try each answer the ways a student would type it | 4 | `tests/exam/answer-formats.test.ts` |
| Questions, pictures or help showed the answer | Some skills, every time | Check the prompt, picture, choices, hints and word-problem help against the answer | 4 | `tests/giveaways/giveaways.test.ts` |
| Too few different questions | 17 skills | At least 40 per skill, counted by wording and numbers | 4 | `tests/giveaways/variety.test.ts` |
| Wrong or unfinished math inside worked steps | Final answers were right, so nobody noticed | Recalculate every step, not only the answer | 4 | `tests/worked-steps/`, `tests/act/act-step-accuracy.test.ts` |
| One hint, one-step solutions, unexplained wrong choices | All 102 SAT and ACT skills had one hint; 97% of ACT wrong choices had no note | Write the help with the question, never later | 4 | `tests/act/act-hints-solutions.test.ts` |
| Skills promised help that some questions lacked | All four courses, still open | Turn on a help flag only when every question type has it | 4 | Strict quality test |
| Lessons gave the rule before an example | 23 rewritten, 72 trimmed, of 205 | Number example first, one idea per paragraph | 3 | Reading by a person |
| Lessons described pictures they did not show | None of 205 used the picture space | Plan the picture with the lesson | 3 | `tests/lessons/lesson-pictures.test.ts` |
| "Spot the mistake" named the mistake | 27 Prealgebra and all 52 Algebra 1 lessons | Neutral title, real student work, equal-length reasons | 3 | `tests/ui/spot-the-mistake.test.tsx` |
| Two Quick Checks in a row | All 102 SAT and ACT lessons | Never add an `inline-check`; the app adds one | 3 | `tests/ui/one-quick-check.test.tsx` |
| Labs told students the result | All 24 Prealgebra and 12 of 14 Algebra 1 labs | Predict, test, correct | 5 | `tests/ui/lab-predictions.test.tsx` |
| Labs that could not be finished or stated false math | 1 impossible lab; several false statements | Search every mission with its own buttons | 5 | `tests/ui/lab-missions.test.tsx` |
| Tests withheld the calculator | 14 of 18 SAT and 13 of 19 ACT tests | Decide the tools for each test in the plan | 2 | `tests/exam/test-tools.test.ts` |
| Strategy questions on scored tests | 14% of SAT mock questions | Teach strategy in lessons and its own unit check only | 6 | `tests/act/act-mocks.test.ts` |
| Tests too easy at the end, few figures | 1 of 810 ACT mock questions was level 6; none was level 7 | Reserve places by level and by figure | 6 | `tests/sat/sat-hard-module.test.ts`, `tests/sat/sat-figures.test.ts` |
| Repeated questions on one test | Found on an ACT mock | Compare against the whole test, not the previous question | 6 | `tests/act/act-mocks.test.ts` |
| Cumulative checks opened before their units | Any student could take them on day one | Set `afterUnits` on every cumulative check | 2 | `tests/exam/review-and-check-ins.test.ts` |
| No link back to the earlier skill | Links were written but never shown | Fill in `earlierSkills` | 3 | `tests/ui/earlier-skills.test.tsx` |
| Course assumed skills it never checked | Algebra 1 | Plan the readiness check with the course | 2 | `tests/ui/readiness.test.tsx` |
| No question asked students to write a reason and have it scored | All four live courses | Plan one written explanation per unit for core and AP courses | 3 | None yet; add with the shared scoring page |
| Math silent for screen readers; graphs undescribed | Every formula in all four courses | Use the shared math and picture tools; describe custom pictures in words | 5 | `tests/ui/spoken-math.test.tsx` |

## 2. The order of work

Work on a new branch, never on `main`. Do one stage at a time. **Do not write the whole course and then check it.**

### Stage 1: The course plan (stop for approval)

Write the plan in `docs/v2/vdm-<course>-v2-specs/`. Use the Algebra 1 folder as the pattern for a core course and the ACT folder for test prep. It must contain:

1. **Units and skills in order**, each with a `conceptId` from `concept-id-taxonomy.md`. The owner sets unit order and unit maps; never invent them.
2. **Earlier skills:** one or two for each skill, in this course or an earlier one. List the skills the course assumes on day one; they become the readiness check.
3. **Question types for each skill,** with level, answer type, and the exact instruction wording. Confirm on paper that they can produce 40 different questions.
4. **Common mistakes for each skill.** These become the wrong choices, the feedback and "Spot the mistake."
5. **What each skill gets:** picture, lab or contrast card, word-problem help, faded steps. Promise help only if every question type will have it.
6. **Every test:** questions per skill, tools, time limit, units required first, and whether a tutor opens it.
7. **Grader needs:** any new answer form, such as a proof step or a complex number. Shared grading changes come before the questions that use them.
8. **Test prep only:** measured facts about the real test (length, figures, levels by position, answer formats), with sources. Follow ACT spec `07`.
9. **Core and AP courses only:** one written explanation for each unit, with what earns each point (`written-explanations-addition.md`). Test prep has none.

### Stage 2: The frame and its tests

1. Create `courses/<id>/` with `config.ts`, `curriculum.ts`, `engine.ts`, `index.ts`, `visuals.ts` and `watchouts.ts`. Copy the shape of `courses/algebra1/`.
2. **List only finished units in `config.ts`.** Keep the full list in `curriculum.ts`. The quality test needs a lesson for every listed skill, so listing an unwritten unit turns the whole test run red.
3. Register the course in `DEV_COURSES` in `courses/registry.ts` with `devOnly: true`. This keeps it out of the live site. It also starts the strict quality test, which new courses may not skip. **Never add a new course to `LEGACY_AUDIT_DEBT`.**
4. Add the course to every shared test in Section 4 now, while it is small.

### Stage 3: One pilot unit (stop for approval)

Finish one unit completely: lessons, pictures, questions, hints, solutions, labs, links to earlier skills and the unit check. Choose a typical unit, not the easiest.

Build each skill in this order:

1. Write the question types, the answer key, and a second way to compute the answer.
2. Write both hints, every step, and a note for each wrong choice, for each question type.
3. Run the Section 3 checks on that skill before starting the next.
4. Write the lesson, using its own numbers for the picture.
5. Build the lab.

Then use the unit as a student at phone width (390 px) and on a computer: read a lesson, finish a lab, practice, miss three in a row, fail the check, do the recovery work and pass.

Rate every lesson in the unit with the guide in Section 9.2.

Show the owner the running unit, the ratings, five questions per skill with full help, one lesson and one lab. Write the approved choices into the course plan. They are the standard for every later unit.

### Stage 4: The other units

One unit at a time, in the same order as the pilot. For core and AP courses, that includes the unit's written explanation. Add each to `config.ts` only when it passes Section 3. Commit each unit separately.

### Stage 5: Cumulative tests (stop for approval)

Build check-ins, midterm, final, mocks and placement after their units exist. Add the readiness check in `packages/core/learn/readiness.ts`. Show sample tests, and what a copied, blank and perfect attempt each score.

### Stage 6: The full check

1. Everything in spec 05 Section 8, and a filled-in scorecard for this course (Section 9).
2. The walk-through from Stage 3 on two more units, plus the tutor's page: failed checks, opening a test for a student, extra time and printing.
3. Offline: open the course, go offline, practice, reconnect.
4. VoiceOver on an iPhone: one lesson and one practice question.
5. Test prep only: a tutor's blind comparison (ACT spec `07` §8B).

### Stage 7: Going live (stop for approval)

Follow Section 5. Push to `main` only when the owner explicitly asks.

## 3. When is each piece finished?

### A skill's questions

- [ ] At least 40 different questions, on both practice and phone drill. New names, pictures or one changed label do not count as new.
- [ ] The key grades as correct. The question typed back, or any half-finished form, does not.
- [ ] Two hints. The second uses this question's numbers. Neither states the answer.
- [ ] At least two steps, each true, using this question's numbers, ending at the answer.
- [ ] Four different choices, one right, with the right one spread over A to D. Each wrong one has a tag and its own sentence naming the mistake.
- [ ] No choice stands out by length, detail or style.
- [ ] No `1x`, `x + 0`, `+ -3`, `NaN` or raw LaTeX anywhere, including feedback.
- [ ] Drill questions use no calculator, and no test-prep question was shortened for the phone.
- [ ] At least five different settings for word problems.
- [ ] Help flags match what every question type provides.

### A lesson

- [ ] Meets `LessonSchema`: at least 35 words in `whyItMatters`, 55 in `intuition`, 3 to 5 steps, 2 worked examples.
- [ ] A number example comes before the general rule, and each paragraph has one idea.
- [ ] Every new term and symbol is explained where it first appears. No term is removed.
- [ ] If it is about a picture, the picture is there, and it uses the lesson's own numbers.
- [ ] "Spot the mistake" gives away neither the line nor the reason.
- [ ] No "simply," "just," "effortless," capitals for emphasis or exclamation marks.
- [ ] Every general statement survives its odd cases: zero, negatives, right angles, equal values.

### A lab

- [ ] Three missions. Each asks for a prediction first, and shows no result until it is locked in.
- [ ] Every wrong prediction has its own explanation and must be corrected to finish.
- [ ] Every mission can be finished using only the buttons on screen, starting from its opening state.
- [ ] Every takeaway is true for every setting a student can reach, not only the intended one.
- [ ] Labels are readable and do not overlap at 390 px.

### A written explanation (core and AP courses)

- [ ] At least three versions, with different numbers or settings.
- [ ] Each point names the evidence it needs, with one full-credit sample and one near miss.
- [ ] It asks for a reason about this question, not a rule from memory.
- [ ] Students cannot open the scoring guide before they submit.
- [ ] Skipping it, or scoring 0, changes nothing about passing, mastery or locks.
- [ ] Two tutors agree on the points for ten sample answers.

### A test

- [ ] The question count, skills, levels and tools match the plan on every form.
- [ ] No question repeats anywhere on the test.
- [ ] No strategy questions, except on the strategy skill's own unit check.
- [ ] Copying the questions scores zero on typed answers.
- [ ] Review questions are marked `spiral`, so they do not count toward passing.
- [ ] Cumulative checks name their units in `afterUnits`.

## 4. Which tests cover a new course?

**Most tests name the four live courses by hand.** A new course is not covered until someone adds it. This was tried on 2026-12-24 with a pretend fifth course in a throwaway copy: in development, only the quality test noticed it.

### Automatic as soon as the course is registered

Only `tests/ui/cartridge-quality-gate.test.ts`. It samples five practice questions and one drill question per skill. It checks:

- choices, hints, feedback, doubled signs, drill tools and help flags
- error debuggers, duplicate Quick Checks and a few banned classroom words
- Desmos guide syntax

It does **not** check for giveaways, copied answers, variety, true steps, reaching the answer, missing mistake tags, pictures, labs or tests. **A pass here is the minimum, not proof of quality.**

### Automatic once the course is live

- `tests/ui/one-quick-check.test.tsx`
- `tests/ui/earlier-skills.test.tsx`
- `tests/ui/course-images.test.ts`

These use the live list, so problems would first appear on launch day. Run them against the course before then.

### Must be added by hand

| Test | What to change |
| --- | --- |
| `tests/exam/finished-answers.test.ts` | Add to `COURSES` (typed-answer courses) |
| `tests/exam/saved-questions.test.ts` | Add to `COURSES` |
| `tests/exam/test-tools.test.ts` | Add the tools each test should offer |
| `tests/exam/review-and-check-ins.test.ts` | Add to `configs` |
| `tests/learn/stuck-rule.test.ts` | Add the config; the server assumes this pass mark and retake count |
| `tests/exam/no-repeats.test.ts` | Add the course to `COURSES` |
| `tests/lessons/example-steps.test.ts` | Add the course and its number of lessons |
| `tests/lessons/no-exclamation-marks.test.ts` | Make sure it reads the new course's lessons |
| `tests/ui/breakdowns.test.ts` | Add each skill with word-problem help |
| `tests/ui/cartridge-quality-gate.test.ts` | List question types with no story in `PLAIN_MATH`, only in skills labeled for word-problem help |
| `tests/giveaways/giveaways.test.ts` | Add word-problem help checks, and one for each picture or choice that could show an answer |
| `tests/giveaways/variety.test.ts` | Add **every** skill to `SKILLS`, not only small ones |
| `tests/worked-steps/core-solutions.test.ts` | Add to `COURSES` and to the skill-count check |
| `tests/worked-steps/<course>.test.ts` | New file, modeled on `algebra1.test.ts`. `checkWorkedSteps` in `check.ts` accepts only the two core course names, so extend it. |
| `tests/lessons/lesson-pictures.test.ts` | Add to `COURSES` with its picture count and key values |
| `tests/ui/spot-the-mistake.test.tsx` | Add to the file pattern and counts, using the stricter Algebra 1 rules |
| `tests/ui/lab-missions.test.tsx`, `tests/ui/lab-predictions.test.tsx` | Add to the course and unit lists |
| `tests/ui/spoken-math.test.tsx` | Add to `courses`, and add a check for each new kind of graph |
| `tests/ui/tutor-opened-tests.test.tsx` | Add each test that a tutor opens |
| `tests/<course>/` | New engine and lesson tests. Copy `tests/algebra1/`, or `tests/act/` and `tests/sat/` for test prep. |

**Test the test.** For each new check, break one question on purpose and confirm that the check fails. `tests/worked-steps/core-solutions.test.ts` and `tests/act/act-generators.test.ts` show how.

## 5. Files to change when a course goes live

1. `courses/registry.ts`: move the entry to `LIVE_COURSES`, remove `devOnly`, and check the counts in its subtitle.
2. `vite.config.ts`: add the id to `PRODUCTION_COURSES`. If a built file passes the size limit, give the course's question generators their own group in `codeSplitting`. Then load the built site, because two files that import each other can break loading.
3. `tests/build/budget.test.ts` and `tests/build/dist.test.ts`: add the id to the course lists and to the "never precached" patterns. Never raise a size limit just to pass.
4. `tests/ui/one-quick-check.test.tsx`: add the id to the list of live courses.
5. `tests/ui/earlier-skills.test.tsx`: add the skills with no earlier skill to `NONE`. Extend the rule for which courses may link to which; today it allows links only to Prealgebra, and to Algebra 1 from test prep.
6. `tests/ui/readiness.test.tsx`: if the course has a readiness check, update the test that says only Algebra 1 has one.
7. `server/routes/staff.ts`: test-prep courses have an entry in `COURSE_TUNEUP_DAYS`.
8. `AGENTS.md`: update the list of production courses.

In the pretend launch, steps 1 and 2 alone built the site, and the tests then failed at steps 3, 4 and 5 as listed. Those failures are reminders, not faults. Steps 6 to 8 give no such warning, except that step 6 fails once a readiness check exists. A failure that says "timed out in 5000ms" usually means a busy computer: rerun that file alone, and do not raise the limit.

Do not add old-style redirects in `pages-bridge/_redirects`. Those are only for courses that existed in v1.

## 6. Things that are easy to get wrong

- **The instruction wording controls grading.** `finishTask` in `packages/core/items/grade.ts` reads `promptText` for phrases such as "simplify," "combine like," "expand," "multiply," "lowest terms," "positive exponent" and "on the left." A reworded instruction can quietly accept unfinished work. Reuse existing wording, or set `answer.meta.requiredForm`.
- **"Nearest tenth" opens the calculator on core tests.** This needs `testCalculator: "rounded-items"`, `scientific` in the question's tools, and wording such as "nearest hundredth."
- **`refresherId` and a lesson's `prereqs` do not show anything to students.** The look back after three misses uses `earlierSkills` in `index.ts`.
- **Use exact ids.** Unit checks are named `U1`, `U2` and so on. No other test's id may start with `U` and a digit, because the server treats those as unit checks.
- **Ten or more units:** the lesson-picture test and the "never precached" pattern read one-digit unit files (`u1.ts` to `u9.ts`). Widen both first.
- **A seed must always rebuild the same question,** including its variation. Never use `Math.random()`.
- **Every retry loop needs a backup that works.** Test the backup itself; seven ACT backups were found that would not load.
- **Rare question types hide from sampling.** Test each type directly, not only through its skill. One Algebra 1 graph failed about 1 time in 400.
- **Courses do not load each other.** Lesson graphs in every course already borrow the SAT graph tool, and Prealgebra and Algebra 1 keep matching copies of `microlabs/predict.tsx`. Before making a third copy, move the shared file into `packages/core/` and update its test.
- **Difficulty levels typed in by the author are guesses.** Record why each was chosen.
- **Saved snapshots are evidence.** List what changed and why before updating one. Never update one just to make a test pass.

## 7. Best examples to copy

| For | Copy |
| --- | --- |
| Core course structure | `courses/algebra1/` |
| Clean signs, coefficients and worked steps | `courses/algebra1/generators/helpers.ts` |
| Hints, wrong-choice notes, checking an item a second way | `courses/act-math/generators/` (`kit.ts`, and `verifyItem` in `engine.ts`) |
| Lesson voice | The SAT lessons, and `audit/lesson-rewrite-samples.md` |
| Lesson pictures | `courses/algebra1/lessons/pictures.ts` with `packages/core/visuals/figure-kit.ts` |
| Labs with predictions | `courses/algebra1/microlabs/` and `audit/lab-prediction-samples.md` |
| "Spot the mistake" | The Algebra 1 lessons and `audit/core-giveaway-samples.md` |
| Worked solutions | `audit/core-solution-samples.md` |
| Test-prep mocks | `courses/act-math/mocks.ts`, `courses/sat-math/assemble.ts` |

**Known gaps not to copy** (from the strict quality test, 2026-12-24):

- Word-problem help and faded steps were once missing on some questions in all four courses. This is fixed and tested; see note (f) in Section 9.1.
- Some Algebra 1 questions have only one hint.
- Section 9.1 lists every measured gap.

`06-fix-plan-handoff.md` lists the other open work.

## 8. Keep this current

When a problem is found in any course:

1. Fix it and add a test that would have caught it.
2. Check the other courses for the same problem.
3. Add a row to Section 1 here, and a rule to spec 05 if there was none.

## 9. Quality scorecard

Three parts: how the course is built (9.1), how well it is written (9.2), and whether students learn from it (9.3). A new course needs every target in 9.1 and 9.2 before it goes live. 9.3 is for reference after students use it, and does not decide whether a course is ready.

### 9.1 Build targets

Measured on 2026-12-25 on the branch `build-gaps`, which is `1655d99` plus the work in `audit/build-gaps-plan.md`. Rows 2, 3, 5, 17 and 18 were updated later that day, after the gaps they listed were closed; their tests now enforce them. A one-time script checked 200 questions per skill (100 practice, 100 phone drill), and 1,600 per skill for variety. "Tests" means the named tests pass, not that a person checked. Targets come from spec 05 and Section 3.

| # | Target | How it is checked | Prealgebra | Algebra 1 | SAT | ACT |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | At least 40 different questions per skill, on practice and on drill | Script; `variety.test.ts` covers 17 skills, `sat-variety.test.ts` covers SAT 3.5 and 8.5 | Met | Met (a) | Met (b) | Met |
| 2 | At least 2 hints on every question | Strict quality test (practice and drill) (g) | Met | Met | Met | Met |
| 3 | At least 2 solution steps on every question | Script; `prealgebra-engine.test.ts` for 2.2 | Met | Met | Met | Met |
| 4 | Every wrong choice has its own sentence | Strict quality test | Met | Met | Met | Met |
| 5 | Every wrong choice has a mistake tag | Script; `sat-generators.test.ts` for SAT | Met | Met | Met | Met |
| 6 | No two choices alike on one question | Quality test | Met | Met | Met | Met |
| 7 | Word-problem help on every question of a skill that promises it | Quality test, 150 questions per skill (f) | Met | Met | Met | Met |
| 8 | Faded steps on every question of a skill that promises them | Quality test, 150 questions per skill | None promised | Met | Met | Met |
| 9 | The answer key is always graded correct | Script | Met | Met | Met | Met |
| 10 | Typing the question back is never correct | `finished-answers.test.ts`; script | Met | Met | Met (c) | All multiple choice |
| 11 | No calculator on phone drill | Quality test | Met | Met | Met | Met |
| 12 | No doubled signs such as `+ -3` | Strict quality test | Met | Met | Met | Met |
| 13 | Every worked step is true | `tests/worked-steps/`, SAT and ACT solution tests | Tests | Tests | Tests | Tests |
| 14 | No hint gives the answer | `giveaways.test.ts`, SAT and ACT hint tests | Tests, some skills | Tests, some skills | Tests | Tests |
| 15 | At least 5 settings for word problems | By hand | Not measured | 1.4 and 2.6 have 5 each; others not measured | Not measured | Not measured |
| 16 | Every lesson example has 2 or more steps | `example-steps.test.ts` | Met | Met | Met | Met |
| 17 | "Spot the mistake" has 3 or more lines and 3 reasons | `spot-the-mistake.test.tsx` | Met | Met | Met | Met |
| 18 | No exclamation marks in lesson text | `no-exclamation-marks.test.ts` | Met | Met | Met | Met |
| 19 | One Quick Check per lesson | `one-quick-check.test.tsx` | Met | Met | Met | Met |
| 20 | A picture in every lesson about something visual | By hand; lessons with one today | 23 of 51 | 32 of 52 | 28 of 56 | 25 of 46 |
| 21 | Links to earlier skills, except on starting skills | `earlier-skills.test.tsx` | Met | Met | Met | Met |
| 22 | 3 missions per lab, all possible to finish | Lab tests | Tests | Tests | Tests (d) | Tests (d) |
| 23 | Predict before the result, in every lab | `lab-predictions.test.tsx` | Tests | Tests | Not measured | Not measured |
| 24 | No question repeats on a test | `no-repeats.test.ts`: 40 versions of every test | Met | Met | Met | Met (e) |
| 25 | The right calculator on every test | `test-tools.test.ts` | Tests | Tests | Tests | Tests |
| 26 | Fits a 390 px phone | By hand in the running app | Not measured | Not measured | Not measured | Not measured |
| 27 | Works with a real screen reader | By hand | Not done | Not done | Not done | Not done |
| 28 | A tutor cannot tell our questions from real ones (ACT spec `07` §8B) | Blind comparison | Does not apply | Does not apply | Not done | Not done |

Notes:

- (a) Algebra 1 9.3 uses 2 wordings with many different graphs. SAT 4.6 and 7.4 likewise change their tables or graphs. The numbers are in the picture, so these count as different questions.
- (b) SAT 3.5 went from 24 to 56 possible questions, and SAT 8.5 from 35 to 59.
- (c) The SAT grader alone would accept `27^(2/3)` for 9, but the answer box does not let a student type `^` or parentheses. Keep that filter.
- (d) The SAT and ACT tests confirm that each mission has a correct finish. Only the Prealgebra and Algebra 1 test searches for it using the on-screen buttons.
- (e) Some ACT unit checks used to repeat a question, because each question was compared only with the one before it. Compare each new question with every question already on the test.
- (f) **Rule:** in a skill labeled `hasWordScaffold`, every question that tells a story must have a breakdown. A question type with no story goes in `PLAIN_MATH` in `tests/ui/cartridge-quality-gate.test.ts`. A skill with no stories must not have the label. `tests/ui/breakdowns.test.ts` checks that the free steps never show the answer.
- (g) Check hints on drill as well as Practice. Five Algebra 1 skills once gave one hint on the phone and two in Practice, and a test that read only Practice missed it. (The drill screen does not show hints today; it shows worked steps after a miss.)

"Met" means no failure in the sample. Rare question types can still hide (Section 6). When you re-measure, replace the numbers, the date and the commit together.

**Automatic checking is thinner than the rule.** Spec 05 asks for 10 sample sets per skill; the quality test uses 5 for practice and 1 for drill. For a new course, run at least 10 of each.

### 9.2 Rating guide for lessons

Score each lesson 1 to 4 on each line. The rater must not be the writer. Rate all of the pilot unit, then at least two lessons in every later unit.

| Line | 1: Rewrite | 2: Needs work | 3: Ready | 4: Model lesson |
| --- | --- | --- | --- | --- |
| **Correct math** | A false statement | True, but misses a case such as zero or a negative | True in every case, with conditions stated | Also shows why the condition matters |
| **Rigor** | Drops a term, step or case | Keeps them but skips the reasoning | Full reasoning and proper terms | Also prepares the hardest questions in the skill |
| **Order** | Rule only | Rule first, example later | Number example first, one idea per paragraph | Each example answers the question the last one raises |
| **Clear words** | Unexplained terms throughout | One or two unexplained terms or symbols | Every new term explained where it appears | A student could explain it back in their own words |
| **Picture** | Needed but missing, or wrong | Present but generic or hard to read | Uses the lesson's own numbers and reads well on a phone | The idea is clear from the picture alone |
| **Practice match** | Examples do not match the questions | Match only the easy questions | Cover every main question type | Also show the most common mistake and its fix |

- **Passing:** every line is 3 or 4. A 1 or 2 is fixed and rated again. Averages do not count, so a strong picture cannot make up for a false statement.
- **If the lesson needs no picture,** mark that line "not needed."
- **Record** the lesson, scores, rater and date in the course's `docs/v2/vdm-<course>-v2-specs/` folder.
- **Live courses:** no lesson has been rated with this guide yet.

### 9.3 Student results

**Owner's decision, 2026-12-24:** these are targets for reference only. The owner expects to change a course very little once it is set, as long as it was built correctly. So 9.1 and 9.2 decide whether a course is ready, and they must be right before launch. Missing a target here does not block a launch or start a rewrite. A wrong or broken question is still fixed whenever it is found.

The numbers are starting guesses, not based on student data, except the question-review range, which comes from the ACT spec.

| Question | Target | Where the data is |
| --- | --- | --- |
| Do lessons and practice prepare students? | At least 70% pass a unit check on the first try | Saved test attempts |
| Does recovery work? | At least 90% pass by the second try | Saved test attempts |
| Does it last? | At least 80% of skills marked Proficient later become Verified (right again, without help, a day or more later) | Saved skill progress |
| Is any question broken? | Review any question type that under 15% or over 95% of students get right, after 30 tries (ACT spec `07` §8C) | Saved test answers |
| Are students ready for what comes next? | At least 80% pass the first unit check of the next course on the first try | Saved test attempts |

- **Wait for enough students:** at least 20 per unit. Below that, read individual work instead.
- **Never meet a target by making the math easier.**
- **Not possible yet:** the app saves this information, but no page adds it up across students. That would need a new report, which is optional.
