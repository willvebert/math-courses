# Study plan by test date: plan with samples

**Drafted 2026-12-24. Nothing here is built. It waits for the owner's approval.** This is the last feature before going live.

SAT and ACT only. Prealgebra and Algebra 1 have no test date.

## What exists today

- The database table, the server routes and a planner are already in the code. **No screen uses them,** so students can't enter a test date, or an SAT target score.
- The planner has faults. I ran it on made-up students:
  - With 5 weeks left on the SAT, only 21 study days fit, but it lists 35.
  - It puts a unit's check after the first skill, not the last.
  - It never schedules a practice test along the way.
  - With 5 weeks left and no placement test, it drops every Data and Geometry skill.

## Part 1: The Study Plan card

It sits in Today's Session. The student enters a test date and a target score. A tutor can enter them too, on the student's page. The ACT target is the one already in Study Setup, so there is only one to set.

The plan is by week, not by day. A missed Tuesday doesn't break it.

**Sample: SAT, 8 weeks left, target 700, seven weak skills from the placement test** (from a test run of the new rules)

> **Your SAT is in 56 days. Target: 700.**
>
> **This week** (about 40 minutes a day, 5 days)
> - 1.2 Slope, intercepts, parallel and perpendicular lines: *weak spot*
> - 1.3 Writing and interpreting linear models: *weak spot*
> - 8.2 Congruence and similarity: *weak spot*
> - 3.1 Polynomials and factoring: *weak spot*
> - 0.1 Pacing the two modules
> - 0.2 Entering answers in Bluebook
>
> **Next week:** 0.3, 0.4, 0.5, Unit 0 Check, 6.2, 1.4
>
> **Practice tests:** weeks 3, 6 and 7. **Last week:** no new skills. Warm-Ups and one short set a day.
>
> **Won't fit before your test: 26 skills** (show list)

How much fits, in the test run:

| Weeks left | SAT, target 700 | ACT, target 24 |
| --- | --- | --- |
| 4 | 15 of 56 skills | 16 of 46 |
| 8 | 30 of 56 | 31 of 46 |
| 12 | 50 of 56 | not run |

The finished numbers may differ by a few. Skills the student has already mastered free up time for others.

## Part 2: Fix the planner

1. Fill weeks by minutes, so the plan never runs past the test date.
2. Put each unit check after the unit's last skill.
3. Schedule practice tests: about every 3 weeks, and one the week before the last.
4. Weak skills come first. After that, each SAT skill counts by its area's share of the test, divided by the number of skills in that area.
5. Add no new skills in the last week.
6. With less than 2 weeks left, show only review, weak spots and one practice test.
7. Stretch skills appear only for a target of 650 or more on the SAT, or 27 or more on the ACT, or when everything else is done.

The plan is worked out again each time the page opens, from the student's latest results. If the student hasn't taken the placement test, the card asks for it first.

## Part 3: Locks stay as they are

The SAT spec opens units after a failed check when fewer than 6 weeks remain. **I suggest leaving that out.** The plan would list only skills the student can reach by passing checks in order. A tutor can still open any unit by hand.

## What does not change

- Questions, answers, hints, tests, passing scores and locks.
- The database. The table is already defined.
- **Cloudflare:** one extra save each time someone changes the date or target. The app already loads these with the course. The plan itself is worked out on the student's device.

## Left out on purpose

These are in the specs. I would mark them there as "not built", so nobody mistakes them for unfinished work:

- A "What changed and why" list each week.
- Entering official scores, and a "Ready" result against the target.
- Desmos Sprints.
- A Hack Card popping up before a skill. The cards already appear inside the SAT lessons.
- A reminder to stop after 35 minutes.
- Opening locked units when time is short (Part 3).

Students see no sign of any of these today.

## Checks

- Plans for many made-up students: every length from 1 to 30 weeks, several targets, with and without weak spots. None may run past the test date, list a skill before the ones it needs, or drop a skill without saying so.
- The card at phone width, for a student and for a tutor.
- The full set of tests.
