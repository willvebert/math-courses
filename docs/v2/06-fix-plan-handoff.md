# Fix plan and handoff

**Date:** 2026-12-23
**Owner:** Will, who runs a tutoring company
**Read next:** `AGENTS.md`, then `docs/v2/v2-handoff.md` (decisions 12 to 19). Evidence is in `docs/v2/audit/student-audit.md`.

## 0. Where things stand (updated 2026-12-25)

**Start here in a new session.** Rounds 1 to 4 are finished. All finished work is on `main` and live since 2026-12-25 (`9f70022`, then `b8bab43` for SAT 0.5 and `6379d96` for SAT 7.3). `fix-plan` may hold small document edits that are not pushed.

- **Checks on the combined version:** `npm run typecheck` and `npm run build` pass, and 2,765 tests pass with 1 skipped, plus 21 build tests (2026-12-25, after the last small gaps were combined on `fix-plan`). At phone width, a made-up offline student also finished the readiness check and saw the ACT 5.5 lesson picture. Before that merge, a made-up student, working offline on the development version, also tried the ACT placement test, SAT and ACT start pages with 1.5× time, ACT hints and mistake notes, a look back after three misses, an ACT Quick Check and a long formula at phone width. The combined tutor page was not opened in a browser; its own session did that before the merge. None of this is the same as the signed-in app.
- **Old branches:** every `claude/…` branch so far, including `lesson-pictures-e8a001` and `readiness-check-565211`, and `lab-predictions`, is merged into `fix-plan`, except one document-only commit on `question-gaps-08e49c` (`1e17478`) that was left out because `fix-plan` already covers it. Do not continue work on them. Cut new branches from `fix-plan`.
- **Next tasks:** every numbered item is done. What remains is smaller work that never got a number (see "Still open beyond the numbered items") and the owner's checks under "Checks left for the owner". Show a short plan and samples, and get approval before starting any of it.
- **Sessions:** ask the owner before starting any new session. At most 3 may run on the computer at once, counting other projects.

### Status of every item

| Item | Status | Record or remaining work |
| --- | --- | --- |
| 1. Strategy questions on tests | Done | They stay only in lessons, practice and the skill's own unit check |
| 2. ACT ratings and hard questions | Done | `audit/act-rerating-table.md`, `audit/act-hard-question-samples.md`, `audit/act-replacement-samples.md`, `audit/act-mock-samples.md` |
| 3. Figures | Done | SAT: `audit/sat-figure-samples.html`; about 4 figures, graphs or tables per 22-question mock module. ACT: `audit/act-figure-samples.html`; 13 to 16 per 45-question mock |
| 4. SAT hard module | Done | `audit/sat-test-samples.md` |
| 5. Full problems in SAT 9.4 and ACT 8.2 | Done | `audit/sat-round2-samples.md`, `audit/act-8-2-samples.md` |
| 6. ACT 8.2 test format | Done | Uses 45 questions |
| 7. Longer late ACT questions | Done | Median after question 28 went from 33 to 38 words. `audit/act-longer-question-samples.md` |
| 8. Calculators on tests | Done | SAT and ACT tests offer Desmos; core tests open it only on questions that ask for a rounded decimal |
| 9, 10, 11. Unfinished answers, answer formats, test review | Done | Checked in a browser |
| 12. Giveaways | Done | `audit/core-fix-samples.md`. One related gap is under "Found along the way" |
| 13. More questions | Done | 17 Prealgebra and Algebra 1 skills now have at least 44 each |
| 14. Midterm and finals | Done | Tutors open the Prealgebra Final and the Algebra 1 Midterm and Final for one student, one attempt per opening. SAT and ACT have no Final (v2-handoff decision 20) |
| 15. Wrong math | Done | `audit/act-fix-samples.md`, `audit/core-fix-samples.md`, `audit/sat-round2-samples.md` |
| 16. Algebra 1 7.6 failure | Done | |
| 17. Second hints (SAT, ACT) | Done | `audit/sat-hint-samples.md`, `audit/act-hint-samples.md` |
| 18. Why each ACT wrong choice is wrong | Done | `audit/act-hint-samples.md` |
| 19. Worked solutions with the actual numbers | Done | `audit/sat-hint-samples.md`, `audit/act-hint-samples.md`, `audit/core-solution-samples.md` |
| 20. Lesson rewrites and trims | Done | All 23 rewrites and 72 trims. `audit/lesson-rewrite-samples.md`, `audit/lesson-trim-samples.md` |
| 21. Lesson pictures | Done | 108 of 205 lessons. `audit/lesson-picture-samples.html`. Test: `tests/lessons/lesson-pictures.test.ts` |
| 22. Links to earlier skills after three misses | Done | 200 of 205 skills. Test: `tests/ui/earlier-skills.test.tsx` |
| 23. Predictions in Prealgebra and Algebra 1 labs | Done | All 38 labs. `audit/lab-prediction-samples.md` |
| 24. Lab repairs | Done | Prealgebra, Algebra 1, SAT and ACT |
| 25. Long math on phones | Done | It wraps, or scrolls in a labeled box. Test: `tests/ui/wide-math.test.tsx` |
| 26. Algebra 1 readiness check | Done | 10 Prealgebra skills, 10 to 20 questions, advice only. Tutors see the result on the student's page. Test: `tests/ui/readiness.test.tsx` |
| 27, 29, 31. Next step, Back button, drills | Done | Tests: `tests/ui/next-step.test.ts`, `tests/ui/study-drill.test.tsx` |
| 28. One Quick Check per lesson | Done | Test: `tests/ui/one-quick-check.test.tsx` |
| 30. Placement | Done | Approved rule in section 7. Test: `tests/exam/placement.test.ts` |
| 32. Tutor page | Done | Failed checks, weekly goals, stuck alerts and extra time. Test: `tests/exam/extra-time.test.ts` |
| 33. Accessibility | Done | Approved plan: `audit/accessibility-plan.html`. Tests: `tests/ui/spoken-math.test.tsx`, `tests/ui/keyboard.test.tsx` |
| 34. Desmos degrees or radians | Done | Course and spec both say to check the setting every time |

The SAT spec gaps (Module 1 levels, typed answers, hard-module, placement and Gauntlet mixes) and SAT mock scoring by question level are also done.

### SAT mock scores, measured on the combined version

I simulated 750 students at each of ten true levels, on 30 mocks. The average score was within 9 points of the true level from 300 to 750, and 8 in 10 students scored within about 60 points of it, or up to 80 at the lowest level. Students at 500 reached the harder module 41% of the time, and at 550, 76%. This tests the app's own scoring model, not agreement with real SAT scores.

### Suggested order for what is left

1. The checks under "Before this goes live".
2. The list below, as the owner chooses. Groups 1 to 4 of `audit/leftovers-plan.md` are approved and done. Each part of Group 5 needs its own plan and approval.

### Accessibility (done 2026-12-24)

- **Reading aloud:** every formula now carries hidden math for screen readers, and answer buttons carry it in words. Algebra 1 graphs, dot plots and scatter plots describe themselves without giving away the answer. Printed pages look the same.
- **Keyboard:** the student keeps their place after Start, Check, Next, a hint and Submit. The arrow keys move between choices everywhere, including tests. Practice and drills also have A to D, Enter, H (practice only) and ?. Students can turn the letter and ? keys off on their device. Each page has its own title and a "Skip to main content" link.
- **Sight and touch:** buttons are at least 44 pixels tall on phones and touch screens. Choices say "✓ Correct answer" or "✗ Your answer" beside the color.
- **Tutor pages:** the same fixes, plus the "Students" and "Problem Reports" tabs, which were hard to read.
- **Cloudflare:** all of this runs in the browser and adds no requests.
- **Not checked:** nobody has listened to it with a real screen reader. Desmos is not part of this.

### Test rules fixed (2026-12-24)

- **Review questions no longer count toward passing a unit.** The results page, test review and tutor's printed key show them on their own line. A missed one still sets review for that skill and still joins the Recovery Checklist. Scores saved before this change are not recalculated.
- **Check-ins open only after their units are passed** (or tested out of). Each check lists its units in `afterUnits` in the course's `config.ts`, matching its title. The Study Desk shows which units are left. A check a student already started stays open. Mocks and the two SAT module sprints (`MOD1A`, `MOD2H`) stay open, because they are not tied to a set of units.
- **SAT stretch questions no longer count toward passing Units 3, 4 and 9** or their Test-Outs (skills 3.7, 4.8 and 9.4, approved by the owner). Students still see them, and the result has its own line. `gatePctBasis` in the SAT `config.ts` turns this on; no other course uses it.
- **Unit 9 swap:** until a student finishes Units 2, 5 and 7, the two 9.4 questions on the Unit 9 check are replaced by review questions.
- **SAT lesson 9.4 is locked** until Units 2, 5 and 7 are done. The unit map shows it greyed out with the units left, and its questions stay out of warm-ups, drills, mixed review and printed sheets until then. Staff always see it. A tutor who opens Unit 9 for a student does not open 9.4. Code: `packages/core/learn/skill-lock.ts`.
- **ACT Support and Watch skills** (6 skills) count toward passing their units. The owner decided on 2026-12-24 to keep it that way.
- Tests: `tests/exam/review-and-check-ins.test.ts`, `tests/sat/sat-stretch-gate.test.ts`, `tests/ui/skill-lock.test.tsx`.

### Still open beyond the numbered items

Checked in the code on 2026-12-24. These came from `audit/student-audit.md` or the strict quality test. The smaller audit repairs were spot-checked, not all retested.

- **Strict quality test:** all four courses pass it. It still runs only on request, because the exemption (`LEGACY_AUDIT_DEBT`) is still in place (section 8).
- **Study plan by test date (`audit/study-plan-plan.md`, approved 2026-12-24):** built for SAT and ACT, for students and tutors, with locks unchanged. Checked at phone width in the signed-in local copy as a student and as a tutor. The extras left out on purpose are listed in `v2-handoff.md` decision 24 and marked in the specs. Test: `tests/ui/study-plan.test.tsx`.
- **Written explanations (approved 2026-12-26):** the shared pieces (student card, tutor page, printing, storage) are built on the branch `written-explanations`, with no course questions yet. Migration `0021` is not applied. Prealgebra and Algebra 1 still need one question per unit. Rules and all questions: `written-explanations-addition.md`.

### Leftover groups 1 to 4 (done 2026-12-24)

- **ACT pacing:** the Study Desk plan works on 3 more questions than the formula gives. Lesson 0.1 teaches the cushion as its own step after the formula, and the lab mentions it.
- **SAT:** the Module 1 Accuracy Sprint has 16 multiple-choice and 6 typed questions. The 9.4 similar-solids answer lands in every place about equally often. The percent card notes that Desmos types "of" itself.
- **ACT backup questions:** every backup set of numbers builds. Test: `tests/act/backups.test.ts`.
- **Algebra 1:** every practice question has at least two hints. The 1.4 budget problems and the 2.6 systems problems each have five stories. Tests: `tests/algebra1/algebra1-engine.test.ts`.
- **New on screen:** the weekly goal in Today's Session, "Pace Radar" in the review of an ACT mock, and the readiness result on the tutor's page. Pace Radar uses the extra time the mock was taken under; mocks saved before this change show standard goals.
- **Word-problem help:** opening step 2 or 4 of the breakdown counts like Hint 2: in practice when opened before the first answer, and in lesson Quick Checks on retries too, because retries count there. Steps 1, 3 and 5 and the phone version are free. Step 3 of the Algebra 1 1.4 budget problems now asks what x and y stand for; it used to list the equation.
- **Phones 320 px wide:** all practice screens fit. "Open Lesson" now looks like a button.

### Placement credit (done 2026-12-24)

- **SAT and ACT placement:** each right answer counts as one of the 5 in a row, and the skill is Learning, not Proficient. A miss on a skill means no head start for it. The skill is due for review the next day. Code: `applyPlacementCredit` in `packages/math-kernel/src/learning/spiral.ts`.
- **Test-Out reviews, all four courses:** skills the student never practiced now come back in Warm-Ups 24 hours after a passed Test-Out. Before, they never did. Skills an earlier placement marked Proficient come back too.
- Plan and samples: `audit/placement-credit-plan.md`.

### Help that gave answers away, SAT calculator cards, phone menu (done 2026-12-24)

- **Finished steps in Quick Checks** stop before the first one that shows the answer, in Algebra 1, SAT and ACT. If that is the first step, its instruction shows without the math. The rule is `hideAnswerInFaded` in `packages/math-kernel/src/learning/faded.ts`. Tests: `tests/ui/breakdowns.test.ts`.
- **ACT breakdowns:** step 3 of the 8.1 two-integers question tries a pair that is never the answer. Step 4 of the 1.4 scale question shows the proportion, not the answer.
- **SAT calculator cards:** each line is a command with real numbers. The new commands were evaluated on the live College Board Desmos on 2026-12-24.
- **Account menu:** on phones it stays on the right, so it opens on screen.

### Word-problem breakdowns (done 2026-12-24)

- **Ten skills gained breakdowns** on the story questions that had none: Prealgebra 5.5, 6.5, 8.6 and 9.5, Algebra 1 4.3 and 6.5, and ACT 1.6, 2.3, 4.4 and 5.5. Prealgebra's are in `courses/prealgebra/generators/breakdowns.ts`.
- **Partly worked steps** now appear on every question type in the SAT and ACT skills labeled for them.
- **Labels:** six Prealgebra skills with no stories lost `hasWordScaffold`: 1.5, 2.4, 3.5, 6.3, 7.5 and 9.4.
- **Quality test:** in `tests/ui/cartridge-quality-gate.test.ts`, every question type in a labeled skill needs a breakdown unless `PLAIN_MATH` lists it. This runs for all courses, not only in strict mode. Free steps are checked in `tests/ui/breakdowns.test.ts`.
- **Test time limit:** 20 seconds, up from 5, because big tests timed out on a busy computer. Waits for something to appear on screen get 5 seconds, up from 1 (`tests/ui/setup.ts`).
- Plan and samples: `audit/breakdown-plan.md`.

### Build gaps (done 2026-12-24)

Approved plan and samples: `audit/build-gaps-plan.md`.

- **ACT unit checks:** no question comes up twice on a check. Versions that had no repeat are unchanged. Test: `tests/exam/no-repeats.test.ts`, 40 versions of every test in every course.
- **SAT 3.5 and 8.5:** 56 and 59 possible questions, up from 24 and 35. Each wrong choice in 3.5 has its own explanation. Test: `tests/sat/sat-variety.test.ts`.
- **Lesson examples:** the 57 one-step examples now show two to four steps, with the same problems and answers. Test: `tests/lessons/example-steps.test.ts`.
- **Scorecard:** `07-cartridge-build-playbook.md`, Section 9, was measured again. The bold cells are the known gaps. Five of them were closed on 2026-12-25 (next section).

### Last small gaps (done 2026-12-25)

Done in three sub-sessions at the owner's request and combined on `fix-plan`.

- **"Spot the mistake":** all 205 activities were read and 112 changed. Some marked a true line as the mistake, and in 107 the correct reason stood out by its length. Every activity now has at least 3 lines and 3 reasons. **Rule:** the correct reason must not stand out by length. Exclamation marks are gone from lesson text. Tests: `tests/ui/spot-the-mistake.test.tsx`, `tests/lessons/no-exclamation-marks.test.ts`.
- **Hints:** Algebra 1 1.4, 1.5, 1.7, 2.6 and 3.2 give two hints on phone-drill questions. The drill screen itself shows worked steps after a miss and never shows hints, so students do not see these today.
- **SAT mistake tags:** every wrong choice names its mistake (42 new tags, 106 in all; old names unchanged). A `+` before a tag in a generator marks a secondary mistake; it is removed before the student sees the question.
- **Prealgebra 2.2:** every question has at least two solution steps.
- **Look-back links:** all 356 were judged and 40 skills changed. SAT 7.5 offers its own lesson, because no earlier skill teaches sampling or margin of error. All 355 were opened at phone width.

### Changes in round 4 that students or tutors will notice

- **"Proficient Today" on the SAT and ACT:** the duplicate Quick Check gave students up to four correct answers toward the five in a row. It now gives two, as in the other courses.
- **Placement in progress:** a student partway through an old SAT or ACT placement test starts over, because the questions changed. Units already opened stay open.
- **SAT placement, harder half:** 8 of its 16 questions are typed answers; before, it was 3 of 12.
- **Extra time:** a tutor sets 1.5× or 2× on a student's page. It applies from the next test the student starts.
- **Math statements corrected in lessons:** ACT 0.1, 4.2, 5.1 and 7.1, SAT 3.7 and 4.6, and Algebra 1 4.5. SAT 8.2 and 9.2 gained one short example each.

### "Spot the mistake" (done 2026-12-24)

In 27 of 51 lessons the instructions told students which line was wrong, so there was nothing to find. (An earlier version of this file read that as naming an incorrect line.) Each now has full student work with new numbers. In all four courses the app mixes the order of the reasons, and it no longer calls a line after the mistake "valid." Samples: `audit/spot-the-mistake-samples.md`. Test: `tests/ui/spot-the-mistake.test.tsx`.

All 52 Algebra 1 activities were then rewritten the same way, because their titles named the mistake and the correct reason was always the longest. Samples: `audit/core-giveaway-samples.md`, which also covers the fixes to Algebra 1 9.1 and 9.2 and Prealgebra 3.5, 4.3, 5.4, 8.1 and 8.4.

### Found along the way, not fixed

- **Figure position:** figures appear below the question text in every course. The SAT spec wants them above. This is shared code in `packages/core/`.
- **ACT size limit:** the largest ACT file is about 357 KB, against a limit of 380 KB.
- **Size limit:** the SAT question file is about 103 KB compressed, against a limit of 110 KB. Large additions will need another split in `vite.config.ts`.

### Checked in the signed-in app (2026-12-24)

Done on a local copy with made-up accounts and its own database.

- **All 205 lessons and practice screens** at phone and computer size: no broken math or images, and nothing cut off. Long skill names used to run off phone screens; they now wrap.
- **Also worked:** readiness check online then offline, a failed Unit Check, its review and Recovery Checklist, the Back button, a blank placement test, the drill page, tutor unlocks, notes, and 1.5× time on tests.
- **Blank page after an update, fixed:** if a file of a new version had not arrived yet, the browser could save the wrong page in its place and stay blank. The app now refuses such files, says it is getting the latest version, and reloads. A page left open during an update reloads itself once.
- **Tutor changes missing after sign-in, fixed:** an unlock or note could stay hidden until the student reloaded.
- **Not covered there:** each lab, activity and look-back link by hand, passing a Unit Check, and a real iPhone.

### Checked on the combined version (2026-12-25)

- **All 205 lessons and practice screens** at phone size, and all 205 lessons at computer size: no broken math or pictures, nothing cut off.
- **All 87 labs** at computer size: 30 clicks in each, with no errors. This finds crashes; it does not judge the teaching.
- **Passing a Unit Check:** a made-up student passed ACT Unit 5, the score was saved and Unit 6 opened. Extra time showed on the test.
- **Tested by code only, not looked at by hand:** most "spot the mistake" activities on a phone, and most new figures and solutions one by one.
- **No database step is needed.** `migrations/` and `wrangler.toml` match the live version, and the format of saved student progress is unchanged. By the platform spec, one push to `main` rebuilds both the Worker and the Pages site; watch both.

### Live since 2026-12-25

Pushed to `main` as `9f70022`, with the owner's approval. All 121 app files on the live site matched the tested build, the public pages loaded, and the site opened offline in Chrome. The version before it was `69ba0a3`; to go back, run `git revert -m 1 9f70022` on `main` and push, only with the owner's approval. The owner still has to check it signed in and on an iPhone (below).

**Fixed and pushed after the launch (2026-12-25):** in SAT 0.5 the right answer was choice B 59% of the time and never D. Each place now holds it 21% to 28% of the time, with new wrong answers smaller than the right one. Test: `tests/sat/sat-variety.test.ts`. **SAT 7.3 (live as `6379d96`):** the right answer was choice B 49% of the time and almost never D. Each place now holds it 24% to 26% of the time, and every residual question still offers the reversed subtraction. Same test file. Full check after this fix: 2,767 passed, 1 skipped, plus 21 build tests.

### Checks left for the owner, and rules for the next push

- At 390 px in the built-in browser (2026-12-25), no formula in ACT 5.5, Prealgebra 6.2, Algebra 1 3.3 or SAT 7.1 is cut off; five long ones slide sideways in their own box. A real iPhone and VoiceOver are still not checked: the simulator needs Xcode, which is not installed.
- On a real iPhone, open ACT 5.5, Prealgebra 6.2, Algebra 1 3.3 and SAT 7.1 to check long math. Only the owner can do this.
- With iPhone VoiceOver on, listen to one lesson and one practice question that have formulas.
- The SAT level changes and scoring by question level must go live together. On `fix-plan`, they are together.
- Pushing to `main` updates the live site. Do it only when the owner explicitly asks.

**Known test quirk:** slow tests can pass their 5-second limit in a full run on a busy computer. Use `npx vitest run --maxWorkers=3` after the build finishes, rerun any timeout alone, and do not raise the limit.

## 1. The goal

A student can learn this math independently, usually with a tutor guiding and monitoring, and finish ready for the next course or the test. Fix the four live courses first. The finished work then becomes the model for new course cartridges.

Two audits are complete, one by Gemini and one by Claude. This file merges them. `student-audit-notes.md` is Gemini's original report. Where it conflicts with this file, follow this file.

## 2. The rule that decides everything

No fix may make the math easier, shorten the reasoning, remove a proper math term, or move an SAT or ACT question away from the real test's structure, wording or presentation. When students struggle, add support around the material. Compare every change with the original. If a student could now succeed with less math, reject the change.

"Trim" in the audit means cutting repetition, all-capitals and filler. It never means removing math.

## 3. The owner's decisions

- **Strategy questions** ("Which approach is fastest?") stay for teaching: lessons, practice and the strategy skill's own unit check. They come off mocks, finals, module tests, placement and cumulative checks.
- **Prealgebra formula sheet:** never on a test.
- **Untimed unit checks (SAT and ACT):** allowed for a first pass and marked untimed. A timed pass is required before "test-ready." Mocks stay timed, with approved extra time.
- **Placement:** a strong score in one area opens units in that area. The owner approved the exact rule in section 7 on 2026-12-24.

## 4. How to work

1. Work on a new branch, never on `main`. Pushing to `main` updates the live site.
2. Do one numbered item at a time. Give a short plain-language plan, get approval, make the change, then show results.
3. For changed questions, show at least five samples per skill beside the originals.
4. Run `npm run typecheck`, `npx vitest run` and `npm run build` after the final edit. Report failures plainly.
5. Some tests compare questions with saved copies (`tests/golden/`, `tests/act/golden/`). When a planned change alters them, list what changed and why before updating them. Never update them just to make a test pass.
6. Never touch the live database or deploy. Never open `.dev.vars`.
7. Never put official or commercial test questions in the repo.
8. The counts below came from sampled questions on 2026-12-23. Measure again before and after each fix.

## 5. Where to look in the code

The clean-start checks and the ACT re-rating, which used to be described here, are finished. The re-rating record is `audit/act-rerating-table.md`.

- **ACT questions:** `courses/act-math/generators/`. `hard.ts` has one level 6 or 7 type per skill, `long.ts` the longer late types, `late.ts` the full problems for 8.2. Mocks are built in `courses/act-math/mocks.ts`.
- **Figures:** ACT: `courses/act-math/generators/figures*.ts`, `courses/act-math/visuals.ts` and `tests/act/act-figures.test.ts`. SAT: `courses/sat-math/visuals.ts` and `tests/sat/sat-figures.test.ts`.
- **SAT hints and solutions (the model for ACT):** `tests/sat/sat-hints-solutions.test.ts`.
- **SAT tests:** `courses/sat-math/assemble.ts`; hard types in `courses/sat-math/generators/hard.ts`.
- **Tutor-opened tests:** `tests/ui/tutor-opened-tests.test.tsx` shows the expected behavior.
- **Placement (item 30):** the rule is `diagnostic.placement` in each course's `config.ts`; `placementOpens` in `packages/math-kernel/src/learning/unit-access.ts` applies it.
- **Built files:** `vite.config.ts` splits the SAT and ACT question generators into their own files to stay inside the size limit. The ACT helpers must stay with the late questions, or the built course will not load.

## 6. The full plan

This is the original audit plan. **Many items are done; see the status table in section 0.** The evidence describes the courses before the fixes. In this section, "your" means the owner's, and "I" and "my" mean Claude during the audit.

### Step 1: Bring the test prep up to the real tests

These are the biggest problems under your rule. The benchmarks are your own SAT and ACT specifications, not a fresh comparison with official tests.

| # | What’s wrong | Evidence | Fix | Found by |
| --- | --- | --- | --- | --- |
| 1 | SAT practice tests include questions the SAT doesn’t ask, such as “Which approach is fastest?” | 171 of 1,188 questions (14%) across MOCK1, MOCK2 and the final; also 10% of the placement test | Keep them for teaching: lessons, practice and the strategy skill’s own unit test. On practice, placement and cumulative tests, ask for the math answer. | Claude |
| 2 | ACT difficulty ratings are unproven, and the practice tests appear too easy at the end | The 1 to 7 ratings were typed in by whoever wrote each question template. They don’t come from ACT or student results. By those ratings, 1 of 810 questions was level 6 and none was level 7. Also, none of the last seven scored questions took more than 3 steps; your spec calls for 3 to 4 or more. | Re-rate every template against the four official ACT forms, using where each skill appears and how many steps it takes. Then write the missing hard questions and place them by the new ratings. | Claude |
| 3 | ACT and SAT figures are missing | ACT: none in 810 mock questions, when your spec says about a third of real ones have a figure, graph, table or number line. SAT: 6% have a table, and none has a drawn graph or figure. | Add original, labeled figures and graphs. Five SAT drawing tools are already built but unused in questions. | Both |
| 4 | The SAT hard module leans easy | About 80% of its questions sit at level 5, the lowest level allowed. Four of 198 were level 7. Your spec calls these ratings provisional too. | Reserve places for levels 6 and 7 | Gemini; Claude confirmed |
| 5 | The hardest lessons don’t practice hard math | SAT 9.4 only asks which approach to start with (60 of 60). ACT 8.2 asks about methods, timing and estimates. | Keep the strategy questions and add full multi-step problems at the top level | Gemini; Claude confirmed |
| 6 | ACT 8.2 describes the old test | “You are on question 49 of 60” appears in 35 of 150 samples. The Enhanced ACT has 45 questions. | Update the question numbers and times | Claude |
| 7 | Late ACT questions are too short | The typical length after question 28 is 29 words; your spec measured about 42 on real tests. My count treats each formula as one word, so the gap is approximate. | Lengthen setups where the real test would, without padding | Claude |
| 8 | Tests withhold the calculator | 14 of 18 SAT and 13 of 19 ACT assessments | Give every SAT and ACT test the tools the real one allows. Turn it on test by test in the core courses. | Both |

One ACT practice test (MOCK5, Form C) also repeated a question in my check. The builder only compares neighbors; it should compare the whole test.

### Step 2: Make scores trustworthy

A high standard means little if a student can pass without meeting it. Gemini’s report missed most of this group.

| # | What’s wrong | Fix | Found by |
| --- | --- | --- | --- |
| 9 | Typing the question back counts as correct; it passed a unit test with 18 of 20 | Reject unfinished answers in practice and on tests | Claude |
| 10 | Correct answers are marked wrong for format, such as “12” for “x = 12” or a capital X | Accept the same math in a different format, or say what to change before it counts | Both |
| 11 | Test review can show a different question from the one the student saw | Save the exact question | Claude |
| 12 | “Break Down This Word Problem” and some questions reveal the answer | Use a different number in the example and remove the giveaways | Claude |
| 13 | Some skills have only 3 to 6 questions, so five in a row can be memory | At least 40 questions per skill at the same difficulty | Claude |
| 14 | Students can’t take the midterm or final | Let a tutor open it for one student | Both |
| 15 | Some math shown to students is wrong: a sign error in Algebra 1 1.2, a missing parenthesis in ACT 3.4, and false lab statements | Correct each one and check every step automatically | Both |
| 16 | One question in Algebra 1 7.6 fails to load (1 in 400 tested) | Fix the graph it tries to draw | Claude |

### Step 3: Add support that gets students there

Nothing in this group changes a question or removes content.

| # | Gap | Support to add | Found by |
| --- | --- | --- | --- |
| 17 | Every SAT and ACT skill has one hint, then the full solution | A second hint that starts the work with this problem’s numbers | Gemini; Claude confirmed |
| 18 | On the ACT, 97% of wrong choices have no explanation | One sentence naming the mistake behind each choice | Gemini; Claude confirmed |
| 19 | Many solutions state a rule but don’t work the problem; 20 SAT skills show only one step | Work every step with the actual numbers | Both |
| 20 | 23 lessons need a clearer explanation and 72 need lighter help | Put a number example first, split long paragraphs and define each term. Keep the full rule, terms and harder cases after it. | Both |
| 21 | None of the 205 lessons uses its picture space | Start with geometry, graphs and data | Claude |
| 22 | After three misses, students are sent back to the same lesson | Link to the earlier skill. The links are already written for 33 Algebra 1 skills and 15 SAT skills but never shown. | Gemini; Claude confirmed |
| 23 | Most Prealgebra and Algebra 1 labs tell students what to do | Ask for a prediction first, as the ACT labs do. This raises the thinking required. | Claude |
| 24 | One lab mission can’t be finished, and three SAT labs don’t draw a needed line | Repair them | Claude |
| 25 | Long math is cut off on phones in 69 lessons | Let it wrap or scroll | Claude |
| 26 | Algebra 1 assumes skills it never checks | Add a readiness check that points to Prealgebra lessons | Claude |

### Step 4: Make the app easier to use

- **27. One clear next step:** Show progress toward finishing a skill, say when it’s done and point to what’s next. *(Both)*
- **28. One Quick Check per lesson:** All 102 SAT and ACT lessons show two in a row with the same first question. Finishing the first doesn’t complete the lesson. *(Gemini; Claude confirmed)*
- **29. Back button:** It leaves the course instead of returning to the last screen. *(Gemini; Claude confirmed)*
- **30. Placement message:** It says strong units open, but none do. Open units by subject area, as described under Smarter placement. *(Both; Gemini caught the false message)*
- **31. Drills:** After a miss, offer the worked steps. “Untimed Set” still rushes ahead and ends with “60s Sprint Complete!” *(Gemini; Claude confirmed in the code)*
- **32. Tutor page:** Show failed tests and weekly goals clearly, add extra-time controls, and clear old “stuck” alerts. *(Both)*
- **33. Accessibility:** Make math readable aloud, enlarge small buttons and add keyboard shortcuts. *(Both)*
- **34. Conflicting Desmos advice:** The SAT course says both Degrees and Radians. Tell students to check the setting every time. *(Both)*

The smaller repairs are listed in the [student audit](audit/student-audit.md).

### Gemini’s recommendations to change

Most of Gemini’s main findings held up. The first four recommendations below would weaken the standard as written. The last four rest on something that isn’t quite right.

| Gemini’s recommendation | Concern | Do this instead |
| --- | --- | --- |
| Shorten long SAT and ACT drill questions to under 30 words | It changes real test wording. In my sample, 12 SAT and 26 ACT skills had drill questions of 35 words or more. | Keep the wording. Choose naturally short questions for drills and leave long ones for practice. |
| Replace “coprime” and “mantissas” with simpler words | It contradicts Gemini’s own rule to keep vocabulary | Keep each term and define it beside its first use |
| After one miss on a mastered skill, ask for only 1 or 2 more correct answers | “Verified” would no longer mean remembered on a later day | Drop the skill one level, not to the bottom, and require a correct answer on a later day |
| When a timed test expires while the student is away, offer “Restart fresh” | A student could see a test, leave and start over | Save the answers and let the tutor assign a new form |
| Add a math keyboard because students have “zero clickable buttons” | A small, unlabeled button already opens one | Label it and use the simpler keys already built for drills |
| Write missing feedback for 25% of SAT answer choices | That 25% is the correct answers. Every wrong choice has feedback. | Replace vague notes such as “Check by substituting” with the specific mistake |
| Save progress made before signing in | The app requires sign-in first, so I found no way to lose it | Skip unless you add guest access |
| Warn when “1 1/2” becomes 11/2 in an SAT answer box | The box does say “no mixed numbers” and previews 11/2, though the change is easy to miss | Add a clear warning in practice. Match the real test’s behavior on mocks. |

## 7. Placement rule (approved 2026-12-24, built)

A student who scores at least 80% in an area, on at least five questions, opens the next units in that area. Scores in one area never open units in another.

| Test and area | Strong score | Opens |
| --- | --- | --- |
| SAT Algebra | 7 of 8 | Unit 2 |
| SAT Advanced Math | 7 of 8 | Units 4 and 5 |
| SAT Data | 5 of 6 | Unit 7 |
| SAT Geometry | 5 of 6 | Unit 9 |
| ACT Unit 1 | 8 of 10 | Units 2 and 7 |
| ACT Unit 2, with a strong Unit 1 | 5 of 6 | Units 3 and 4 |
| ACT Unit 5 (geometry) | 5 of 6 | Unit 6 |

- **Opening isn't passing:** the student must still pass each unit's test.
- **SAT:** both halves count, but only for students who reach the harder half. The easier path opens nothing.
- **Length:** SAT, 28 questions in 42 minutes. ACT, 32 in 37.
- **ACT Unit 8:** placement never opens it. It opens after the checks for Units 3, 4, 5 and 7.
- **Earlier placements** keep every unit they opened, including ACT Unit 8.

## 8. When all four steps are done

- Turn on the strict quality test for all four live courses and remove their exemption (`LEGACY_AUDIT_DEBT`).
- Have a tutor run the blind comparison in ACT spec `07` §8B. The packet is `docs/v2/vdm-act-math-v2-specs/review/act-review-packet.md`; regenerate it after the questions change.
- Give `docs/v2/05-cartridge-authoring-and-quality-spec.md` its final sign-off. It was updated with the lessons from rounds 1 to 4 on 2026-12-24, and `docs/v2/07-cartridge-build-playbook.md` now gives the build order for new courses. The four live courses pass the strict quality test (2026-12-25); they are still listed in `LEGACY_AUDIT_DEBT`.
