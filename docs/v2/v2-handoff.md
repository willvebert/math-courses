# v2 Handoff — Decisions & Phase 1 Brief

Read this first, then `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.3) and
`docs/v2/vdm-sat-math-v2-specs/README.md` (SAT v2.0.4 bundle).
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
8. **SAT is a curriculum rewrite (SAT spec v2.0.4).** The SAT cartridge moves to 56 skills with a restructured Unit 0 (Desmos taught at first use). Golden-seed parity applies to kernel primitives and to SAT skills whose ID and archetypes are unchanged; renumbered, merged, and new SAT skills go in the parity allowlist as intentional. `buildTestDatePlan()` and the official-score-first readiness resolver belong in `@vdm/math-kernel` (Phase 1 if time allows, otherwise SAT Phase S1). The Practice Site's SAT score-report table name must be confirmed (read-only) before wiring readiness.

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
2. `migrations/0020_learning_v2_platform.sql` (v2.0.3 schema).
3. `packages/contracts/` — Zod schemas and types.
4. `packages/math-kernel/` — PRNG, exact types, equivalence + trig traps, stats, `parseRichText`, FSRS, Two-Stage Mastery, Recovery, `resolveUnitAccess()`, Test-Out cold checks, spiral re-checks, tutor alert.
5. `server/worker.ts` — typed port of `server/worker.js` with all v2 endpoints.
6. Vitest suite, including Worker/D1 integration tests, `EXPLAIN QUERY PLAN`, and the golden-seed parity harness.

**Not in Phase 1:** Preact UI, course ports, unit maps, content changes.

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
- Run `tsc --noEmit && vitest run` and the three v1 `test-core.js` checks before reporting done.
