# Fix plan and handoff

**Date:** 2026-12-23
**Owner:** Will, who runs a tutoring company
**Read next:** `AGENTS.md`, then `docs/v2/v2-handoff.md` (decisions 12 to 19). Evidence is in `docs/v2/audit/student-audit.md`.

## 0. Progress and current order (updated 2026-12-23)

**Done and combined on branch `fix-plan` (local, not pushed):**
- The clean-start checks, and removal of the `longDrill` check.
- Item 1, SAT part: strategy questions are off every SAT test except the skill's own unit check.
- Item 2, parts 1 to 4: ACT ratings approved and applied; 11 level 6 and 7 question types added (`courses/act-math/generators/hard.ts`); five ACT question types that were too close to official questions replaced. Records: `audit/act-rerating-table.md`, `audit/act-hard-question-samples.md`, `audit/act-replacement-samples.md`.
- Item 2, part 5; item 1, ACT part; item 6: ACT mocks place questions by level and official position with at least four level 6 or 7 questions in the last seven scored places (raise `HARD_LATE_MIN` in `courses/act-math/mocks.ts` as more types are written), no question appears twice on a mock or cumulative test, strategy questions are off cumulative tests and other units' checks, and lesson 8.2 uses 45 questions. The lesson 1.7 example that was too close to an official question is replaced. Record: `audit/act-mock-samples.md`.
- Item 15, ACT parts: wrong or unfinished math, lesson notes and the 5.1 and 7.2 labs, plus an automatic step check (`tests/act/act-step-accuracy.test.ts`). Record: `audit/act-fix-samples.md`.
- Item 5, ACT part: lesson 8.2 has four full-problem types at levels 5 to 7 (`courses/act-math/generators/late.ts`) beside its strategy questions. They stay off mocks, cumulative tests, placement and phone drills. Record: `audit/act-8-2-samples.md`.
- Item 4: 12 of 22 SAT hard-module questions are level 6 or 7, with 21 new types (`courses/sat-math/generators/hard.ts`). Record: `audit/sat-test-samples.md`.
- Items 9, 10 and 11: unfinished answers, answer formats, and exact questions saved for review. Checked in a browser.
- Item 20, part: the 16 Prealgebra and Algebra 1 rewrites. Record: `audit/lesson-rewrite-samples.md`. Blank lines now show as paragraph breaks, and math in skill titles displays instead of raw code.

**Round 2.** Each track does one item at a time and stops at every approval point.

| Track | Items, in order | Files it may change |
| --- | --- | --- |
| Core course fixes | 15, 16, 12, then 13 (Prealgebra and Algebra 1 parts), the lab repairs in 24 | `courses/prealgebra/`, `courses/algebra1/` except `config.ts`, their tests |
| Test access and tools | 8, 14, then mock scoring by question level | `packages/`, `server/`, calculator and access settings in `courses/*/config.ts`, their tests |
| SAT | 15 and 24 (SAT parts), the SAT spec gaps below, 5 (SAT 9.4), then 3 (SAT figures) | `courses/sat-math/` (in `config.ts`, only question counts and area mixes, not calculator settings), their tests |
| ACT | 7 and 3 | `courses/act-math/` except `config.ts`, their tests, this file |

Each track works on its own branch cut from `fix-plan`, and the branches are merged back only when the owner says so. Only the ACT track edits this file.

**Passed on from round 1:**
- Test access track: mock scoring uses each skill's middle level, not the question's own level, so level 6 and 7 questions do not get full weight.
- SAT track, the SAT spec gaps: Module 1 has no level 6 or 7 questions (spec: 4), the typed-answer split between modules is reversed, some hard modules have 3 calculator-resistant questions (spec: at least 4), and the placement and Hard Module 2 Gauntlet area mixes differ from the spec.
- Prealgebra `U5.S1` prints its answer; the example in `U7.S3` is sometimes the answer, and it never says to enter two numbers; `U4.S4` and `U6.S2` never ask for lowest terms.
- Algebra 1 `U9.S1`: the "Spot the Unsorted Quartile Error" title does not match its mistake.

- When the branches are combined: the ACT cumulative test titles in `courses/act-math/config.ts` still say "U0–U3", "U0–U6" and "U0–U8"; Unit 0 is no longer on them. Measure SAT scores again after question-level scoring and the harder Module 1 are together.
- In 27 of 51 Prealgebra lessons, the "spot the mistake" activity names the wrong line. No track has this yet.

**After round 2:** items 17 to 19 and 22 (hints, worked solutions, links to earlier skills), the 7 SAT and ACT lesson rewrites, the 72 trims, labs and pictures, then the app items in Step 4.

**Known test quirk:** slow tests can go past their 5-second limit in a full run on a busy computer, most often the Algebra 1 "strict KaTeX" test. Use `npx vitest run --maxWorkers=3`, rerun any timeout alone, and do not raise the limit.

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
- **Placement:** a strong score in one area opens units in that area. The exact rule in section 7 still needs the owner's approval.

## 4. How to work

1. Work on a new branch, never on `main`. Pushing to `main` updates the live site.
2. Do one numbered item at a time. Give a short plain-language plan, get approval, make the change, then show results.
3. For changed questions, show at least five samples per skill beside the originals.
4. Run `npm run typecheck`, `npx vitest run` and `npm run build` after the final edit. Report failures plainly.
5. Some tests compare questions with saved copies (`tests/golden/`, `tests/act/golden/`). When a planned change alters them, list what changed and why before updating them. Never update them just to make a test pass.
6. Never touch the live database or deploy. Never open `.dev.vars`.
7. Never put official or commercial test questions in the repo.
8. The counts below came from sampled questions on 2026-12-23. Measure again before and after each fix.

## 5. Start here

### Before Step 1: confirm a clean start

- Confirm the owner's earlier changes are committed. If not, stop and ask.
- Run the three checks above and record the results. On 2026-12-23, a cloud copy with the owner's changes, but without `cartridge-quality-gate.test.ts`, passed type checks and 1,046 tests with 1 skipped. The build was not rerun that day.
- In `tests/ui/cartridge-quality-gate.test.ts`, remove the strict check that rejects drill questions of 35 words or more (`longDrill`). It conflicts with the rule in section 2.

### First task: re-rate the ACT questions (item 2)

**Why:** each question template carries a 1 to 7 `level` typed in by its author. The levels were not taken from ACT or student results. The mock builder sorts by that number alone.

**What is known:**
- Levels are set in `courses/act-math/generators/u*.ts`. `finish()` in `generators/kit.ts` copies `level` to `band`. `buildMock()` in `mocks.ts` sorts by `band`.
- Only three skills ever reach level 6: `U1.S7`, `U8.S1` and `U8.S2`. None reaches 7. `U8.S2` is strategy and is not drawn for mocks.
- Of 2,520 sampled questions, 286 had fewer steps than their level calls for. They are in `U2.S4`, `U4.S6`, `U5.S2`, `U5.S3`, `U5.S6`, `U6.S1`, `U6.S2`, `U6.S3`, `U7.S2`, `U7.S3` and `U8.S2`.
- In 126 sampled questions at scored positions 35 to 41, 20 took 2 steps and 106 took 3. None took 4.
- Better evidence already exists: `docs/v2/vdm-act-math-v2-specs/02` §5 lists where each skill appeared on four official forms, and `07` §2 and §4 give question length and steps by position. No ACT course code uses the position data.

**Do this:**
1. List every template with its skill, current level, actual step count, the skill's average position on the official forms, a proposed level and a one-line reason.
2. Mark weak evidence. Some skills appeared only once in 164 questions, and a skill's average position does not rate one template.
3. **Stop. Show the owner the table and sample questions.** Change nothing until he approves.
4. Apply the approved levels. Then write the missing level 6 and 7 questions, with sample approval before adding them.
5. Update the mock builder to use position as well as level, as `06` §6 of the ACT spec describes, and to reserve late places for the hardest questions.

### Where the other Step 1 items live

| Item | Where to look |
| --- | --- |
| 1. Strategy questions on tests | SAT: skills `U2.S5`, `U4.S7`, `U9.S4` and `U0.S1`; `courses/sat-math/assemble.ts`. ACT: `U0.*` and `U8.S2` in `buildCumulative()`, `courses/act-math/mocks.ts`. |
| 3. Figures | SAT drawing tools in `courses/sat-math/visuals.ts` are not used by questions. ACT has no drawing file yet. |
| 4. SAT hard module | `realize()` in `courses/sat-math/assemble.ts` accepts the first question in a wide range |
| 5 and 6. Hardest lessons, old test format | `courses/sat-math/generators/u9.ts`; `courses/act-math/generators/u8.ts` |
| 8. Calculator missing on tests | `packages/core/exam/build.ts` gives a test with no sections an empty tool list; also `packages/core/tools/resolve.ts` |

Other useful starting points:
- **Algebra 1 7.6 failure (item 16):** seeds 10971 and 3151762 with `surface: "study"`.
- **Two Quick Checks (item 28):** `courses/sat-math/lessons/kit.ts` and `courses/act-math/lessons/kit.ts` each add an `inline-check`, and `packages/core/lessons/LessonView.tsx` adds another.
- **Placement (item 30):** message in `packages/core/app/exam/ExamApp.tsx`; rules in `packages/math-kernel/src/learning/unit-access.ts`. `packages/contracts/src/course-config.ts` currently forbids an adaptive placement test from opening units.

## 6. The full plan

In this section, "your" means the owner's, and "I" and "my" mean Claude during the audit.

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

## 7. Placement proposal

Not yet approved. Confirm it with the owner before building.

### Smarter placement

A student who scores at least 80% in an area, on at least five questions, opens the next units in that area. Scores in one area never open units in another.

| Strong area | Opens on the SAT | Opens on the ACT |
| --- | --- | --- |
| Algebra | Unit 2 (Unit 1 is already open) | Strong on Unit 1: Units 2 and 7. Strong on Unit 2 as well: Units 3 and 4. |
| Advanced math | Units 4 and 5 (Unit 3 is already open) | Covered by the Algebra row |
| Data | Unit 7 (Unit 6 is already open) | Covered by the Algebra row |
| Geometry | Unit 9 (Unit 8 is already open) | Unit 6 (Unit 5 is already open) |

- **Opening isn’t passing:** The student must still pass each unit’s test, and skipped skills return in review.
- **The easier path doesn’t open units:** SAT placement gives stronger students a harder second half. Only a strong score on that harder half counts.
- **More geometry questions are needed:** Both placement tests ask only four, too few to judge. Add at least two to each.
- **Strategy questions come out first,** so the score reflects math.
- **ACT Unit 8 stays closed** until its earlier units are done, because it combines them all.

## 8. When all four steps are done

- Turn on the strict quality test for all four live courses and remove their exemption (`LEGACY_AUDIT_DEBT`).
- Have a tutor run the blind comparison in ACT spec `07` §8B. The packet is `docs/v2/vdm-act-math-v2-specs/review/act-review-packet.md`; regenerate it after the questions change.
- Finalize `docs/v2/05-cartridge-authoring-and-quality-spec.md` as the model for new courses.
