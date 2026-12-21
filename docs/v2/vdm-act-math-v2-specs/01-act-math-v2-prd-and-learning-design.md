# Enhanced ACT Math v2: PRD & Learning Design (`01-act-math-v2-prd-and-learning-design.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** goals, learner model, educational framework, design rules, non-goals

---


## 1. Purpose

Help a student raise their ACT Math score by a planned amount before a known test date. The course must work for a student who starts at raw 10 of 41 and for one who starts at raw 32 and wants 36. It must be usable alone at home and also by a tutor who watches progress in Mentor View.

## 2. The learner and the test, in plain terms

| Fact | Design consequence |
| :--- | :--- |
| 45 questions in 50 minutes (about 67 seconds each) | Time is a skill. Train it, do not just measure it. |
| 41 count, 4 are unscored field-test items you cannot spot | Treat every question as scored. Mocks hide the 4 unscored ones the same way. |
| No guessing penalty | Never leave a bubble blank. Plan which questions to guess on before test day. |
| Difficulty rises through the test | The last ten questions are for students aiming high. Teach a different goal for the last ten per target. |
| No formula sheet | Formulas must be memorized. Use spaced flashcards. |
| Calculator allowed on every question, rarely needed | Teach when **not** to use it. Desmos and handheld both supported. |
| Content is a jagged mix (middle-school number sense to trig) | Skill-level map, not a straight line through units. |
| The same raw score maps to scale scores up to 2 points apart across the four official conversion tables we checked | Report ranges, never a single "your score is 32". |

## 3. Learner model

Each student has, per skill, a mastery state from the platform (`learning_concept_mastery`, stages 0–3) plus these course-level fields:

| Field | Meaning |
| :--- | :--- |
| `targetScale` | Goal scale score (1–36) |
| `testDate`, `testMode` | Date and `digital` or `paper` |
| `calcPreference` | `desmos` or `handheld` (TI-84 family) |
| `timeMultiplier` | 1.0 by default; 1.5 or 2.0 when the student has extended-time accommodations |
| `accuracyBySkill` | Rolling accuracy from drills and mocks |
| `pacePctile` | Median seconds per question versus the position budget (see `04`) |

## 4. Three learner paths (same course, different routes)

| Path | Typical entry | What the plan does |
| :--- | :--- | :--- |
| **Rescue** | Diagnostic raw below 15, or many Foundation skills unknown | Starts on the 10 Foundation-linked skills, links to Prealgebra and Algebra 1 refreshers, defers Support and Watch skills, trains only a short attempt plan |
| **Build** | Raw 15–28 | All Core skills in frontier order, attempt plan, progressive timing |
| **Sharpen** | Raw 29+ and target 33+ | Skips what the diagnostic shows is known, adds Support and Watch skills, trains the last ten questions and the hard-question playbook |

Path is a **suggestion** set from the diagnostic and target score. The student or tutor can switch it.

## 5. Educational framework: what the research says and what we do with it

These are the findings the design relies on. Effect sizes are averages across many studies and vary with the student and the topic. They guide choices; they do not guarantee results.

| Finding | Source | Design rule |
| :--- | :--- | :--- |
| Of ten common study techniques, practice testing and distributed practice rank among the most effective (mean effect 0.56 across 242 studies of the ten) | Donoghue & Hattie meta-analysis of the Dunlosky techniques | Retrieval and spacing are the default. Re-reading is not offered as practice. |
| Spaced practice beats massed practice in math (Hedges g about 0.28) | Educational Psychology Review 2025 meta-analysis (27 studies) | FSRS schedules each skill's reviews. Warm-ups pull from due skills. |
| Retrieval plus spacing together are the strongest pairing | Carpenter, Pan & Butler 2022, *Nature Reviews Psychology* | Spiral questions are cold and blind (no skill label shown). |
| Mixing problem types (interleaving) helps on average (g about 0.42) but results vary a lot | Brunmair & Richter 2019; PMC10950551 | Teach a skill blocked first, then interleave. Mocks and cumulative tests are fully mixed. |
| Worked examples help in math, more when learners explain the steps | Educational Psychology Review 2023 meta-analysis | Lessons use worked examples with self-explanation prompts. |
| Worked examples help novices but can hurt experts (expertise-reversal effect); faded examples bridge the two | Kalyuga et al. 2003; Tetzlaff et al. meta-analysis; Renkl & Atkinson | Full-tier lessons use `fadedSteps`. A student who already knows a skill sees problems first, not a worked example. |
| Mapping what a student is **ready to learn** (the "outer fringe") works for jagged knowledge | Knowledge Space Theory; ALEKS research (Cosyn et al.) | Skills form a prerequisite graph. The diagnostic finds the frontier. The plan teaches the frontier first. |
| Timed fluency practice has strong evidence in the What Works Clearinghouse; critics link strict timing to anxiety; recent studies found no anxiety increase | WWC; EdWeek 2024 summary of a timed-task study; Boaler (dissent) | Timing is introduced in steps (untimed, soft, hard, mock). A timer-off option is always available. |

**What we are not claiming.** The research does not say a particular timer length or mock count works best. Those numbers in `04` are defaults to adjust from student data.

## 6. Design rules (the 12 things the build must honor)

1. **Mastery before moving on** (platform gating): 80% unit gate, 90% Test-Out that unlocks at once with follow-up cold checks, tutor alert after the second failed retake.
2. **Skill-level frontier.** The course map highlights skills whose prerequisites are met and that are not yet mastered.
3. **Target-driven scope.** The plan's required skills depend on the target (see §7).
4. **Attempt plan first.** Taught and personalized in `U0.S1`, then used in every mock.
5. **Timing ladder.** Untimed, soft timer, hard timer, mock. Never skip steps for a student below target accuracy.
6. **Teach the calculator at first use.** Each move is taught in the lesson of the first skill that needs it (`04` §5).
7. **Teach when not to calculate.** Several skills include "do it in your head" contrast cards.
8. **Misconception-first distractors.** Every wrong choice maps to a `misconceptionTag`.
9. **Formulas as a permanent flashcard deck** with FSRS, because the ACT gives none.
10. **Honest estimates.** Score shown as a range and labeled "Estimate". Official ACT practice scores take priority over mock scores.
11. **No copying.** Official and commercial questions are used only to calibrate frequency and difficulty. Everything shipped is original but must read, look and fail like the real test (`07`).
12. **Generators are verified.** Each generator has an independent `verify()` and golden seeds.

## 7. Target-to-scope rule

Raw targets come from the score table in `04` §1. Required skills by target:

| Target scale | About raw | Required |
| :--- | :--- | :--- |
| 1–19 | up to 20 | Foundation-linked Core skills; U0.S1, U0.S2 |
| 20–26 | 21–27 | All Core skills |
| 27–31 | 28–34 | All Core + Support skills |
| 32–36 | 35–41 | Everything, including Watch skills and the hard-question playbook |

Skills outside the required set stay available as optional extra practice. A student can always choose to study more.

## 8. Tiering rule (how each skill got its tier)

From the four official forms, each skill has an observed rate (questions per form).

- **Core:** at least 0.75 per form, **or** a prerequisite of a Core skill.
- **Support:** 0.5 per form and not a prerequisite of a Core skill.
- **Watch:** 0.25 or fewer per form and not a prerequisite of a Core skill.
- **Meta:** U0 (test craft) and U8 (synthesis). Not content frequency.

Four forms is a small sample and some questions repeat across forms. Re-tier when more forms are classified (see `02` §6).

## 9. Non-goals

- No unit maps (owner builds them).
- No adaptive mock routing, no SPR input.
- No live tutoring features beyond the existing Mentor View.
- No score guarantee in any student-facing text.
