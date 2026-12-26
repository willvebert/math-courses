# v2 cutover runbook (Prealgebra first)

Owner-run steps. Claude sessions do not run anything in sections 2, 3 or 5: they touch the live database and `main`.

**Scope of this cutover:** Prealgebra is the only listed course. SAT and ACT stay dev-only (`devOnly` in `courses/registry.ts`) until their own gates clear (ACT: blind side-by-side review and the private near-copy blocklist; both: Mentor View and sync-state work noted in `phase-c-handoff.md`).

## 1. Pre-flight (on `v2-refactor`)

```bash
npm run typecheck
npx vitest run
npm run build
git tag -l "v1.3.2-pre-v2"          # must exist; it marks the last v1 commit on main
```

All green, and the three in-flight cutover items are merged: mock removal, v1 redirects and import, bundle budget and precache.

## 2. Back up D1 (off-repo)

```bash
npx wrangler d1 export vebert-practice-auth --remote --output=../vdm-d1-backup-$(date +%F).sql
```

Keep the file outside the repo. Check it is not empty and contains `users`, `sessions` and `learning_course_state`.

## 3. Apply `0020` (additive)

`migrations/0020_learning_v2_platform.sql` creates six new tables and their indexes, every statement `CREATE ... IF NOT EXISTS`. It does not alter `users`, `sessions`, `login_attempts` or the `0019` tables. The live v1 Worker does not read the new tables, so running this **before** the deploy is safe and reversible by simply not deploying.

Never use `wrangler d1 migrations apply` (the shared database has no `migrations_dir` on purpose).

```bash
npx wrangler d1 execute vebert-practice-auth --remote --file=./migrations/0020_learning_v2_platform.sql
npx wrangler d1 execute vebert-practice-auth --remote --command "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'learning_%' ORDER BY name"
```

Expected tables: `learning_assessment_attempts`, `learning_concept_mastery`, `learning_course_goals`, `learning_course_state`, `learning_course_state_backup`, `learning_events`, `learning_mentor_notes`, `learning_problem_reports`, `learning_unit_overrides`, `learning_user_accommodations`.

## 3a. Apply `0021` (written explanations)

Run this before the first course with "Explain it" questions goes live. It creates one new table, `learning_written_explanations`, and changes nothing else. Until it is run, every course still loads.

Use only the file described here, which has a `try_no` column. The `algebra2` branch has an older file with the same name and a different table. Never run that one: this file would then skip creating its table without an error.

```bash
npx wrangler d1 execute vebert-practice-auth --remote --file=./migrations/0021_written_explanations.sql
```

## 4. Preview before merging

Deploy the branch to a preview (a Worker preview or `wrangler dev` against a copy), then check, signed in as a student, a tutor and an admin: sign-in, the course hub lists only Prealgebra, a lesson and a lab, Practice, a Unit Check, Drill on a phone-size screen, offline after one visit, the Mentor View, and the admin usage page. Open an old v1 URL and confirm the redirect.

## 5. Merge and deploy

Pushing to `main` triggers Workers Builds, which must run `npm run build` first (see `wrangler.toml`).

```bash
git checkout main && git pull
git merge --no-ff v2-refactor
git push origin main
```

Watch the deploy. Then repeat the section 4 smoke test on the live site.

## 6. Rollback

- Code: `git revert -m 1 <merge commit>` on `main` and push (or redeploy the `v1.3.2-pre-v2` tag). The Pages bridge `_routes.json` include can be restored to `["/*"]` to return to v1 routing.
- Database: leave the six new tables in place. They are additive and unused by v1. Restore the section 2 export only if something outside the new tables was damaged.
- Browsers: the v2 service worker replaces the v1 one at cutover. If you roll back, learners may need one reload to pick up the v1 worker again.

## 7. After cutover

Update `AGENTS.md` (done on the branch), remove the `docs/v2` "never touch main" rule from the working notes, and decide the order for SAT and ACT releases.
