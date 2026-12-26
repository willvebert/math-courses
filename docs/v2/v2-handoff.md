# v2 Handoff — Decisions & Phase 1 Brief

Read this first, then `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) and
`docs/v2/vdm-sat-math-v2-specs/README.md` (SAT v2.0.5 bundle) and
`docs/v2/vdm-act-math-v2-specs/README.md` (ACT v2.0.0 bundle).
Where this file and the specs disagree, this file wins.

## 1. Project context

- **Vebert Does Math Learning** (learning.vebertdoesmath.com): self-paced high school math courses ("cartridges") on a shared platform core, with tutor oversight (Mentor View). Shares accounts and the `vebert-practice-auth` D1 database with the Practice Site.
- **Audiences:** (1) the owner's two homeschooled sisters (Prealgebra now, Algebra 1 in ~2 months); (2) the owner's tutoring company (SAT and ACT most likely, several tutors, many students).
- **Goal of v2:** scale to 9+ courses, enforce real mastery before moving on, tighten the tutor loop, stay on the Cloudflare free tier, and be buildable and verifiable by AI agents.
- **Timeline:** publish within ~1 month. v1 stays live on `main` until v2 reaches parity.

## 2. Decisions made after the specs (follow these)

1. **No grandfathering / no state remap needed.** There are no active students. The SAT `U0` restructure (live `U0.S1`–`S7` → spec `U0.S1`–`S5`, see decision 8) needs no v1→v2 progress remap. Still keep the `schemaVersion 1 -> 2` migrator in contracts, but it does not need to preserve skill-level progress for renumbered skills.
2. **Unit maps are out of scope.** The owner builds unit maps (including ACT's `prereqUnits` DAG) separately. Do not invent them. Use the SAT DAG in the SAT spec only as a test fixture.
3. **Include FSRS, MathLive, and the cross-course concept graph (`learning_concept_mastery`) as specified.** Do not defer them.
4. **Hosting (already in v2.0.3):** keep the existing `math-courses` Worker and Pages bridge. The bridge serves static `dist/` and forwards only `/api/*`. No Pages Advanced Mode.
5. **Gating (already in v2.0.3):** client-evaluated `resolveUnitAccess()`; server records attempts only; 90% Test-Out unlocks immediately with follow-up cold checks; spiral re-checks never relock; tutor alert (auto `gate_stuck` Pin) after the second failed retake.
6. **Add a golden-seed parity harness to Phase 1** (not in the spec). Snapshot v1 `Engine.generate()` output for every skill in all three live cartridges across a fixed seed set (e.g., 200 seeds × study/mobile surfaces) into `tests/golden/`. The v2 kernel and ported generators must reproduce them exactly, or each difference must be listed in an explicit allowlist with a reason. This is the cutover gate for Phase 3.
7. **Spec corrections:**
   - Phase 0 gate `node core/test-core.js --all` does not exist (the script takes one course path). Run it once per course: `prealgebra`, `act-math`, `sat-math`.
   - Live SAT has **56** `WATCHOUT_LABELS` (file header says 54). Adding the spec's 8 gives **64**, not 62. None of the 8 new keys collide. (Phase 3 concern.)
   - Live `MAX_EVENTS_BATCH` is 200; v2 caps event batches at **25** (D1 free-tier queries-per-invocation limit).
8. **SAT is a curriculum rewrite (SAT spec v2.0.5).** The SAT cartridge moves to 56 skills with a restructured Unit 0 (Desmos taught at first use). Golden-seed parity applies to kernel primitives and to SAT skills whose ID and archetypes are unchanged; renumbered, merged, and new SAT skills go in the parity allowlist as intentional. `buildTestDatePlan()` and the official-score-first readiness resolver belong in `@vdm/math-kernel` (Phase 1 if time allows, otherwise SAT Phase S1). The Practice Site's SAT score-report table name must be confirmed (read-only) before wiring readiness.
9. **Platform v2.0.4 extensions are accepted (spec §4.J–P).** They are additive and opt-in, requested by the SAT v2.0.5 review: test-prep skill `tier`/`earlyAccess`/`skillGate`, core-only gate math, advisory gates below `advisoryBelowWeeks`, per-student goals (`target_score`, `test_date`, self-reported score), prerequisite micro-cards (SAT "Hack Cards"), staff-set time-multiplier accommodations (all courses), exam-shell options, `surface: "sprint"`, and a two-stage adaptive diagnostic that never unlocks units (**superseded by decision 16**). Test-prep-only fields are rejected on other subjects by `superRefine()`. A course that sets none of them behaves exactly as in v2.0.3.
10. **`0020` is amended, not superseded.** It is still unapplied, so add `learning_user_accommodations`, `learning_course_goals` and `learning_assessment_attempts.time_mult` to it directly (6 tables total). Never run `d1 migrations apply`.
11. **Spec correction:** the platform spec's Phase 3 row pointed at a nonexistent `04-sat-math-v2-prd-and-curriculum-upgrades.md` "60-skill" spec. The SAT target is the v2.0.5 bundle in `docs/v2/vdm-sat-math-v2-specs/` (**56 skills**).

9. **ACT is a from-scratch rewrite (ACT spec v2.0.0), not a port of the v1.x ACT specs.** The v1 ACT specs in `docs/act-math-cartridge-specs/` are background only. The new bundle has 46 skills over 9 units (U0 test craft, U1–U7 content, U8 synthesis), 74 watch-outs, 21 labs, 36 assessments. Skill tiers come from observed frequency on four official Enhanced ACT forms. It adds a score-target **attempt plan**, a skill-level prerequisite graph with a "ready to learn" frontier (diagnostic works at skill level), a timing ladder with a timer-off option, and calculator moves tagged official / standard / verify. ACT `prereqUnits` in the config are **placeholders** marked `// REPLACE`; the owner's unit map replaces them. Golden-seed parity does not apply to ACT skills (all new). Open items: verify regression/tables/lists in the ACT testing Desmos; confirm the Practice Site score-report table name; reconcile new concept ID namespaces (`num.*`, `ratio.*`, `fn.*`, `trig.*`, `vec.*`, `stats.*`) with Prealgebra and Algebra 1.
12. **Post-audit Cartridge Authoring Spec & Standards Guardrail (2026-12-21):** All new cartridges and content upgrades must follow `docs/v2/05-cartridge-authoring-and-quality-spec.md`. Never lower mathematical standards, remove appropriate vocabulary (scaffold terms inline on first use instead), dilute multi-step complexity, or alter authentic SAT/ACT stem fidelity.
13. **Desmos-Only Calculator Standard (2026-12-21):** Standardize on Desmos (graphing or scientific) whenever a calculator is needed; retire reliance on custom built-in calculators (`ScientificCalc.tsx`, `StatsCalc.tsx`).
14. **Accepted Post-Audit Core Adjustments (superseding v2.0.3/v2.0.4 where noted):**
    - `buildExam` / `resolveTools`: assessments omitting `sections` (`sections: []`) must inherit `config.defaultTools` instead of defaulting to `allowedTools: []`.
    - Two-Stage Mastery (`mastery.ts`): after one cold miss on a Stage 3 skill, drop it to Stage 2 (Proficient), not Stage 1, and set `needsReview`. It returns to Stage 3 only after a correct unassisted cold rep at least 24 hours later. Do not restore Verified after same-day reps. *(Revised 2026-12-23.)*
    - Guest-to-Signed-In Sync: not needed now. The app requires sign-in, so guests cannot build progress. Revisit only if guest access is added. *(Revised 2026-12-23.)*
    - Timer-Off & Expired-Exam Safety: honor `preferences.timerOff` on unit checks and drills under decision 17, and enable `hideTimerToggle` on timed assessments. When a timed session expires while the student is away, save the answers and let the tutor assign a new form. Never offer the student a restart of a test they have seen. *(Revised 2026-12-23.)*
15. **Strategy questions (2026-12-23):** "Which approach is fastest?" and similar items stay for teaching: lessons, practice and the strategy skill's own unit check. Remove them from mocks, finals, `MOD1A`/`MOD2H`, placement and cumulative checks in both SAT and ACT.
16. **Placement opens units by area (2026-12-23, supersedes the "never unlocks units" part of decision 9):** a strong score in an area opens the next units in that area only. The opened units still have to be passed. The owner approved the exact rule on 2026-12-24 and it is built; see `06-fix-plan-handoff.md` section 7. Units opened by an earlier placement stay open.
17. **Untimed first pass (2026-12-23):** SAT and ACT unit checks may be taken untimed, and the attempt is marked untimed. A timed pass is required before the app calls a student test-ready. Mocks stay timed, with approved extra time.
18. **Prealgebra formula sheet (2026-12-23):** never available on a test. It may be offered in Practice.
19. **Difficulty ratings are unproven (2026-12-23):** the ACT `level` and SAT `band` values were typed in by the template's author. Do not treat them as evidence of real test difficulty. Re-rate ACT first, as described in `06-fix-plan-handoff.md`.
20. **No SAT or ACT Final (2026-12-23, supersedes `FINAL` in the SAT spec):** the full practice tests are the final, 2 for the SAT and 6 for the ACT, and all are open to students. Tutors do not get paper versions of them.
21. **Tutor-opened tests (2026-12-23):** a tutor opens the Prealgebra Final, Algebra 1 Midterm or Algebra 1 Final for one student, for one attempt per opening. It uses the existing override table, so there is no database change. Only staff can print Papers A to C.
22. **SAT mock scoring by question level (2026-12-23):** routing and scores use the level and type of the question the student saw. New scores record the method as version 2. Older scores are kept, with a note.
23. **Study plan by test date (2026-12-24, supersedes the planning rules in decision 9, platform spec §4.J items 4 and 6, and SAT PRD §8):** `audit/study-plan-plan.md` holds the rules as built. The plan goes by week, follows the locks, and appears for students and tutors.
24. **Specified but not built (2026-12-24).** The owner left these out on purpose. They are not unfinished work, and no student sees any sign of them. Do not build one without a new request.
    - **"What changed and why":** the weekly list of plan changes, and mistake tags from test review feeding the plan.
    - **Official scores and "Ready":** entering an official or self-reported score, and a readiness result against the target. `resolveReadiness()` and the database fields exist, but no screen uses them.
    - **Desmos Sprint:** the `"sprint"` surface (platform spec §4.N).
    - **Cards before a skill:** a Hack Card (`prereqCards`, platform spec §4.K) popping up or being added to the plan. The cards do appear inside the SAT lessons.
    - **The reminder to stop after 35 minutes** (`stoppingNudgeMinutes`).
    - **Advisory gates:** opening locked units when time is short (`advisoryBelowWeeks`). Locks never change with the test date; a tutor can open a unit by hand.
    - **Early access:** opening six SAT skills (5.1, 5.3, 7.1, 7.2, 7.3, 7.5) before their unit (`earlyAccess`, `resolveSkillAccess()`). They open with their unit.
    - **The SAT Student Home** in SAT PRD §10 (lane map, gap by area). Today's Session and the Study Plan card do this job.
25. **Written explanations (2026-12-26):** Prealgebra, Algebra 1, Geometry, Algebra 2 and AP courses get one tutor-scored "Explain it" question per unit. The student may score it first; this is optional. It never counts toward passing or holds up a unit. SAT and ACT have none. Rules, questions and app needs: `written-explanations-addition.md`. **The shared pieces are built (2026-12-26); no course has questions yet.** The questions come next: Algebra 2, Geometry, Algebra 1 and Prealgebra.

## 3. Verified repo facts (as of `main` @ d3ddd71)

- Deployment: Cloudflare **Workers with Static Assets** (`wrangler.toml`, `main = "server/worker.js"`, `[assets] directory = "."`), fronted by `pages-bridge/` (service binding `MATH_COURSES`, `_routes.json` include `/*`). A duplicate bridge lives in the separate `math-courses-bridge` repo.
- `wrangler.toml` is committed with the real D1 `database_id` and `migrations_dir = "migrations"` (v2.0.3 removes `migrations_dir`).
- Auth in `server/worker.js` matches the spec exactly: PBKDF2-SHA256 100k, `__Host-vdm_session` `v1.<b64>.<sig>` HMAC cookie (`vdm_session` on local http), `sessions.token_hash = sha256(sid)`, `effectiveRole`, 90-day inactivity, 5-failure/15-min throttle, `validOrigin`, optional Turnstile, 60s per-isolate auth cache for read-only GETs.
- Existing endpoints: `/api/auth/{me,login,logout}`, `/api/learning/{sync,state,events}`, `/api/learning/notes/:id/dismiss`, `/api/staff/learning/{roster,notes,portfolio}`, `/api/admin/usage`.
- KaTeX 0.16.27 vendored at `core/assets/katex/`. `looksLikeCurrencySpan` lives in `core/widgets-core.js`.
- v1 has **no unit gating**. Spiral uses Leitner boxes (`core/platform-sync.js`). Phone surface is `surface: "mobile"` (v2 renames to `"drill"`).
- Baseline: `node core/test-core.js courses/<slug>` passes all 8 assertions for all three courses.

## 4. Phase 1 scope (build this)

Exactly the spec's Phase 1 deliverables (§6 of the platform spec), plus the golden-seed harness:

1. Workspace: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, committed `wrangler.toml` edits, narrowed `pages-bridge/_routes.json`, Vite copy step (bridge files + `_headers` into `dist/`), `sw.ts`.
2. `migrations/0020_learning_v2_platform.sql` (v2.0.4 schema, 6 tables).
3. `packages/contracts/` — Zod schemas and types.
4. `packages/math-kernel/` — PRNG, exact types, equivalence + trig traps, stats, `parseRichText`, FSRS, Two-Stage Mastery, Recovery, `resolveUnitAccess()`, Test-Out cold checks, spiral re-checks, tutor alert.
5. `server/worker.ts` — typed port of `server/worker.js` with all v2 endpoints.
6. Vitest suite, including Worker/D1 integration tests, `EXPLAIN QUERY PLAN`, and the golden-seed parity harness.
7. v2.0.4 extensions (spec §4.J–P): contract fields and guards, kernel access/plan/card helpers, the two added tables plus `time_mult`, goals/accommodations endpoints and tests. **Data and logic only, no UI.**

**Not in Phase 1:** Preact UI (including prerequisite cards, Sprint, exam-shell options, accommodations UI, Student Home goals), course ports, unit maps, content changes.

## 5. Phase 0 checklist (owner runs before Phase 1)

```bash
git checkout main && git pull
for c in prealgebra act-math sat-math; do node core/test-core.js courses/$c; done
git tag v1.3.2-pre-v2 && git push origin v1.3.2-pre-v2
npx wrangler d1 export vebert-practice-auth --remote --output=../vdm-d1-backup-$(date +%F).sql   # keep off-repo
git checkout -b v2-refactor
```

## 6. Working rules

- Never touch `main` or the live D1 database. Never run `wrangler d1 migrations apply`.
- Never alter `users`, `sessions`, `login_attempts`, or `0019` tables.
- Present a file-by-file plan and wait for approval before writing files.
- Run `npm run typecheck`, `npx vitest run` and `npm run build` before reporting done. (The v1 `test-core.js` checks were removed at cutover.)
