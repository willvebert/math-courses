# Vebert Does Math — Platform v2 Refactor Specification & Build Handoff (`04-platform-v2-refactor-spec-and-handoff.md`)

**Version:** 2.0.4 *(v2.0.4: additive, opt-in extensions requested by the SAT v2.0.5 bundle: §4.J–P — test-prep skill tiers/early access/skill gates/advisory gates/target score, prerequisite micro-cards, accommodations, exam-shell options, Sprint surface, two-stage adaptive diagnostic, goals and self-reported scores, 2 new tables; nothing in v2.0.3 behavior changes for courses that do not opt in. v2.0.3: Test-Out unlocks immediately with follow-up cold checks; post-unlock spiral re-checks never relock; stuck-student tutor alert; gating evaluated client-side with anti-cheat machinery removed. v2.0.2: hosting keeps the existing Worker + Pages bridge; bridge serves static `dist/`, proxies `/api/*` only)* *(Locked Architecture, Cloudflare Free-Tier Optimization, Unit Gating with Test-Prep-Only Parallel Domain Tracks, 1-Attempt 90% Test-Out & Cognitive-Science Pedagogy Edition)*
**Repository:** `math-courses` (developed on dedicated `v2-refactor` branch; `main` v1.3.2 stays untouched until Phase 3 cutover)
**Hosting & Domain:** Existing two-part v1 deployment stays in place — the `math-courses` Cloudflare Worker (auth, student tracking, all `/api/*`, D1 binding) behind the existing Cloudflare Pages bridge (`vdm-learning`, mapped to the Learning custom subdomain via Squarespace CNAME). v2 changes only the bridge's routing: it serves the static `dist/` build itself and forwards `/api/*` to the Worker via the `MATH_COURSES` service binding.
**Shared D1 Database:** `vebert-practice-auth` (shared with the Practice Site; strictly additive migration `0020_learning_v2_platform.sql`)
**Prealgebra Dual-Track Policy:** Legacy standalone Prealgebra GitHub Pages repo remains completely untouched.

---

## 1. Locked Technology Stack & Rendering Architecture

| Layer | Locked v2 Decision | Key Guardrails |
| --- | --- | --- |
| **Build & Contracts** | Vite + TypeScript + Zod (`@vdm/contracts`) + Vitest | Single source of truth for all schemas; `tsc --noEmit` + Zod eliminate prose spec drift and mixed widget dialects. |
| **UI Layer** | Preact + TypeScript (~4 KB gzipped) | Manages responsive PWA chrome (Study, Drill, Exam, Mentor), timers, drawers, and state cleanly. |
| **Math Rendering** | Local vendored KaTeX `0.16.27` + `mhchem` + `.woff2` fonts | Rendered via `<RichMath />` with `{ output: "html" }` (**zero MathML**); preserves `$...$`, `*italic*`, and LaTeX-aware `looksLikeCurrencySpan()`. |
| **Diagrams & Visuals** | Declarative JSON (`VisualSpec`) -> shared inline `<svg>` components (+ static local `.webp`/`.svg`) | Every SVG uses CSS custom properties (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`) for Light, Dark, and monochrome `@media print` parity. Exclude `.katex svg` from generic diagram SVG sizing rules. |
| **Math Input** | Offline vendored **MathLive** (lazy-loaded on interactive free-response views only) | Renders HTML/CSS (zero MathML, zero CDN), outputs clean LaTeX to `@vdm/math-kernel`, and auto-generates virtual keypads from each item's `answerType`. |
| **Graphing Calculator** | Lazy-loaded College Board Desmos `<iframe>` + Practice-only Tips & Tricks tab + offline scientific/stats fallback | Zero API key; never preloaded; strictly hidden on Assessments and No-Calc sections; explicit Radians indicator + automated `trig_degree_mode_trap` / `trig_radian_mode_trap` detection. |
| **Item Render Pipeline** | Unified **Item Renderer Registry** (`packages/core/items/`) | Every item type (`free_response`, `choice`, `multi_select`, `shared_stimulus`, `typed_frq`, `step_check`, `sat_spr`) requires paired `renderInteractive()` and `renderPrint()` implementations so print can never fall behind. |
| **Offline PWA & Caching** | Single root Service Worker (`sw.ts`) + Vite content-hashed assets | Eliminates per-cartridge `service-worker.js` and `?v=3` cache drift; caches core + active course chunks on demand; strictly bypasses `/api/*` and external hosts. |
| **Cartridge Modularity** | Native ES module imports + per-unit lazy chunks | `courses/ap-calc-bc` directly imports AB Unit 1–8 generators/visuals; Micro-Labs and unit lessons (`lessons/u1.ts`, `microlabs.ts`) lazy-load so Drill mode never parses desktop labs. |
| **Dev Tooling** | Dev-only Cartridge Workbench (`/__workbench`, stripped from prod builds) | Previews any skill across 10 seeds in Light, Dark, and Print layouts side-by-side, mounts every Micro-Lab, and tests every misconception trigger. |

### Target Monorepo Layout

```text
math-courses/
├── packages/
│   ├── contracts/          # TS interfaces + Zod schemas + schemaVersion 1 -> 2 migrator
│   ├── math-kernel/        # Mulberry32/FNV-1a, exact types (Rational, Polynomial, FactoredPoly,
│   │                       # Interval, Radical), equivalence + trig deg/rad traps, pure-JS stats
│   │                       # distributions, parseRichText + looksLikeCurrencySpan, FSRS,
│   │                       # Two-Stage Mastery, Recovery & Unit Access resolver
│   └── core/
│       ├── sync/           # D1 bootstrap/sync client, revision 409 merge, dirty-only deltas, offline queue
│       ├── items/          # Paired Interactive + Print Item Renderer Registry
│       ├── input/          # Lazy MathLive wrapper + answerType-driven virtual keyboards
│       ├── visuals/        # Shared declarative SVG/table/image primitives
│       ├── exam/           # Timed multi-section Exam State Machine, Part A/B gating, typed FRQ workspace
│       └── app/            # Unified responsive Preact PWA (Study / Drill / Exam / Mentor / __workbench)
├── courses/
│   ├── sat-math/           # Thin declarative TS cartridges (migrated in Phase 3)
│   ├── act-math/
│   ├── prealgebra/
│   └── <future-courses>/   # Algebra 1, Geometry, Algebra 2, AP Precalc, AP Calc AB/BC, AP Stats
├── server/
│   └── worker.ts           # Existing `math-courses` Worker, typed (wrangler bundles TS natively;
│                           # same name, bindings, secrets & Workers Builds pipeline as v1)
├── pages-bridge/
│   ├── _worker.js          # Unchanged MATH_COURSES service-binding proxy; copied into dist/
│   └── _routes.json        # Narrowed to /api/* only; copied into dist/
├── migrations/
│   ├── 0019_learning_platform.sql     # Existing v1 tables (untouched)
│   └── 0020_learning_v2_platform.sql  # Strictly additive v2 tables & covering indexes
├── sw.ts                   # Single root Service Worker
├── wrangler.toml           # Committed Worker config (main = "server/worker.ts", [assets] directory = "dist",
│                           # DB binding; no secrets, no migrations_dir). .dev.vars stays gitignored
├── vite.config.ts
└── vitest.config.ts        # TS + Zod + kernel + Worker/D1 + fuzz + print + EXPLAIN QUERY PLAN suite
```

---

## 2. Cloudflare Free-Tier Architecture & Usage Minimization (2026 Limits)

Cloudflare strictly enforces daily D1 free-tier caps (100k Worker req/day, 10 ms CPU/invocation, 5M D1 reads/day, **100k D1 writes/day**, 500 MB D1 storage, 50 queries/invocation). The v2 architecture is engineered so ~100 daily active students stay under ~3% of every cap:

1. **Zero Worker Invocations for Static Assets (Bridge Serves Static, Worker Serves API):** Keep the existing v1 Worker + Pages bridge deployment; change only what the bridge serves.
   * **Worker (unchanged role):** The `math-courses` Worker keeps its name, `DB` binding to `vebert-practice-auth`, secrets (`SESSION_SIGNING_KEY`, `TURNSTILE_SECRET_KEY`, `CLOUDFLARE_ANALYTICS_TOKEN`), and Workers Builds deploy from the committed `wrangler.toml`. It handles all auth and student-tracking `/api/*` traffic exactly as in v1. Only `main` moves to `server/worker.ts` and `[assets].directory` moves to `dist` (Workers Builds runs `npm run build` first).
   * **Pages bridge (new role):** The bridge project (`vdm-learning`) now builds from the `math-courses` repo (`npm run build`, output `dist`). Vite copies the unchanged `pages-bridge/_worker.js` proxy and `pages-bridge/_routes.json` into `dist/`, with `_routes.json` narrowed from `["/*"]` to `{ "version": 1, "include": ["/api/*"], "exclude": [] }`. The standalone `math-courses-bridge` repo is then no longer needed.
   * **Result:** All HTML, JS, CSS, KaTeX fonts, MathLive chunks, and SVGs serve directly from the Pages CDN with zero bridge or Worker invocations. Only `/api/*` requests invoke the bridge and the Worker (vs. two invocations per static file in v1).
   * **Headers & private paths:** `_headers` (CSP, HSTS, cache rules) ships inside `dist/` so Pages applies it to static responses. `docs/`, `migrations/`, `packages/`, `server/`, `wrangler.toml`, and tests never enter `dist/`; a Vitest check fails the build if any private path appears there (replacing v1's Worker-side `isPrivatePath()` 404s for static traffic).
   * **Rollback:** Because the Worker keeps its `[assets]` block, restoring the bridge's `_routes.json` to `["/*"]` returns to v1 routing with no other change.
2. **Single Bootstrap Round-Trip:** `GET /api/learning/bootstrap?course=<id>` verifies `__Host-vdm_session` once and runs one `env.DB.batch()` returning `{ user, state, unitOverrides, conceptMastery, usedChallenges, recentAttempts, mentorNote }` (`recentAttempts`: latest gate/Test-Out attempt summaries per unit — no `items_json` — so the client can run `resolveUnitAccess()` offline-first).
3. **Dirty-Only Sync & Event Batching (Zero Polling):** Practice updates `localStorage` immediately and flushes `PUT /api/learning/state` + `POST /api/learning/events` (up to 25 events in one `env.DB.batch()`) only on a 60-second active-study debounce, milestone transitions (Lesson Complete, Proficient/Mastered, Assessment Submit, Unit Unlock), `visibilitychange`, `online`, or manual "Sync Now".
4. **Delta-Only Concept Graph Upserts:** `PUT /api/learning/state` accepts an optional `conceptDeltas[]` array containing only the 1–3 `concept_id`s touched since last sync (2–4 row writes per save instead of 50+).
5. **1-Row Assessment Attempts (Zero Stored HTML):** Submitting an assessment writes **1 compact row** to `learning_assessment_attempts` storing `items_json` (`[{ s, sd, a, ok, tag, ms, fl, err }]` where `err` is the optional 1-char post-test error audit code). Deterministic seeding (`skillId + seed`) reconstructs full prompts/visuals locally on review (~1.5 KB/attempt).
6. **Indexed Queries Only + `LIMIT` Everywhere:** Every D1 query uses covering indexes and explicit `LIMIT` bounds. Mentor Roster queries cap at `LIMIT 100`, cache in client memory during the session, and refresh on click (never on timers). Vitest verifies `EXPLAIN QUERY PLAN` produces zero full-table `SCAN`s on v2 tables.
7. **Exact Practice Site Auth Parity:** Never alter `users`, `sessions`, `login_attempts`, or `0019` tables. Preserve exact PBKDF2-SHA256 (`100_000` iterations, 256-bit key, URL-safe Base64), `__Host-vdm_session` HMAC-SHA256 signed cookies (`v1.<b64>.<sig>`), `sessions.token_hash = sha256(sid)`, `effectiveRole(row) = row.staff_role === 'tutor' ? 'tutor' : row.role`, 90-day inactivity check, login throttling, `validOrigin` CSRF, and optional Turnstile.

---

## 3. Additive D1 Migration (`migrations/0020_learning_v2_platform.sql`)

Execute with `npx wrangler d1 execute vebert-practice-auth --remote --file=./migrations/0020_learning_v2_platform.sql` (never `d1 migrations apply` on the shared database):

```sql
-- migrations/0020_learning_v2_platform.sql
-- Strictly additive v2 tables & covering indexes for Vebert Does Math Learning.
-- Never alters Practice Site tables (0001-0018) or v1 learning tables (0019).

PRAGMA foreign_keys = ON;

-- 1. Cross-Course FSRS Knowledge Graph
CREATE TABLE IF NOT EXISTS learning_concept_mastery (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL,
  stability REAL NOT NULL DEFAULT 0,
  difficulty REAL NOT NULL DEFAULT 5.0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  mastery_stage INTEGER NOT NULL DEFAULT 0 CHECK (mastery_stage IN (0, 1, 2, 3)),
  -- 0=Unstarted, 1=Learning, 2=Proficient Today, 3=Verified Mastered (cold >=24h retrieval)
  proficient_at INTEGER,
  verified_at INTEGER,
  last_review_at INTEGER,
  due_at INTEGER,
  last_course_id TEXT NOT NULL DEFAULT '',
  last_skill_id TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, concept_id)
);

CREATE INDEX IF NOT EXISTS idx_concept_mastery_user_due
  ON learning_concept_mastery (user_id, due_at);

-- 2. Tutor / Admin Manual Unit Lock & Unlock Overrides
CREATE TABLE IF NOT EXISTS learning_unit_overrides (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  override_state TEXT NOT NULL CHECK (override_state IN ('unlocked', 'locked')),
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id, unit_id)
);

CREATE INDEX IF NOT EXISTS idx_unit_overrides_user_course
  ON learning_unit_overrides (user_id, course_id);

-- 3. Saved Assessment Reviews, Pacing Telemetry & 90% Test-Out Attempts (1 row/attempt)
-- Gating is evaluated client-side; the server only records attempts (no in-progress locks or expiry).
CREATE TABLE IF NOT EXISTS learning_assessment_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  assessment_id TEXT NOT NULL,
  form TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('standard', 'challenge', 'diagnostic')),
  score INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  pct REAL NOT NULL DEFAULT 0,
  passed_gate INTEGER NOT NULL DEFAULT 0,
  elapsed_ms INTEGER NOT NULL DEFAULT 0,
  time_mult REAL NOT NULL DEFAULT 1,
  items_json TEXT NOT NULL DEFAULT '[]',
  -- Compact JSON array of { s, sd, a, ok, tag, ms, fl, err } (err: 'c'|'a'|'r'|'t'|'')
  -- v2.0.4 optional fields: sp (true = spiral-tail item), tr ('c'|'s' core/stretch tier), st (diagnostic stage 1|2), mr (true = marked for review)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assessment_attempts_user_course_created
  ON learning_assessment_attempts (user_id, course_id, created_at DESC);

-- 4. Deterministic 1-Click Problem Issue Reports (?review=SKILL:SEED)
CREATE TABLE IF NOT EXISTS learning_problem_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  seed INTEGER NOT NULL,
  surface TEXT NOT NULL,
  student_input TEXT NOT NULL DEFAULT '',
  expected_answer TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  app_version TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_problem_reports_status_created
  ON learning_problem_reports (status, created_at DESC);

-- 5. Staff-set accommodations (platform-wide, one row per student; v2.0.4 §4.L)
CREATE TABLE IF NOT EXISTS learning_user_accommodations (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  time_multiplier REAL NOT NULL DEFAULT 1 CHECK (time_multiplier IN (1, 1.5, 2)),
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL
);

-- 6. Per-course goals for test-prep courses (v2.0.4 §4.J): target score, test date, self-reported official score.
-- Score ranges are validated per course in Zod (SAT 200-800, ACT 1-36), not in SQL.
CREATE TABLE IF NOT EXISTS learning_course_goals (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  target_score INTEGER,
  test_date TEXT,                              -- ISO date (YYYY-MM-DD) or NULL
  self_score INTEGER,                          -- self-reported official practice/test score
  self_score_at INTEGER,
  self_domain_bars_json TEXT NOT NULL DEFAULT '{}',  -- e.g. {"ALG":5,"ADV":4,"PSDA":6,"GEO":3} (1-7 bars)
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);
```

---

## 4. Locked Progression, Unit Gating & Cognitive-Science Pedagogy Rules

All v1 pedagogical pillars remain intact: deterministic Mulberry32 + FNV-1a, misconception-first `error-debugger`, numeric counterexamples, `WATCHOUT_LABELS`, 5-step word-problem deconstruction, non-penalizing `needs_format` nudges, and blind interleaved spiraling with Fair Streak Protection (upgraded from 4-box Leitner to **FSRS**). On top of those pillars, v2 locks in **9 core learning & assessment upgrades (A–I)**, plus the **v2.0.4 opt-in extensions (J–P)** at the end of this section:

### A. Default Linear Unit Gating (80%) + Tutor Manual Overrides + Test-Prep-Only Parallel Domain Tracks
The purpose of gating is mastery before moving on, not anti-cheating. `resolveUnitAccess()` in `@vdm/math-kernel` is evaluated **client-side** from the bootstrap payload (attempts, overrides, used Test-Outs, concept mastery). The server records attempts and serves overrides; it does not run in-progress locks, expiry timers, or duplicate-attempt rejection.

1. **Tutor / Admin View:** Staff (`role === 'admin' || staff_role === 'tutor'`) always see all units unlocked in their own navigation while inspecting each student's exact lock/override state in Mentor View.
2. **Manual Tutor Override Wins First:** In `learning_unit_overrides`, `'unlocked'` opens the unit immediately; `'locked'` locks the unit and **disables Test-Out** until cleared or flipped by staff.
3. **Default Strictly Sequential Gate (All Standard Math / AP Courses):** When `UnitConfig.prereqUnits` is omitted (required for all non-test-prep courses: Prealgebra, Algebra 1, Geometry, Algebra 2, AP Precalculus, AP Calculus AB/BC, AP Statistics), Unit 0 (when present) and Unit 1 start unlocked, and Unit $N$ unlocks automatically only when the student scores **>= 80%** on Unit $N - 1$'s Form A gate quiz (or receives credit via Unit 0 diagnostic `seedsMastery` / cross-course Stage 3 Verified Mastery when configured). Students cannot bounce around units out of sequence.
4. **Opt-In Parallel Domain-Track DAG (`subject === "test-prep"` Only — SAT / ACT):** Cartridges with `subject: "test-prep"` may declare optional `prereqUnits?: string[]` per unit in `CourseConfig.units[]` so domain entry units can start open in parallel (`prereqUnits: []`, e.g., SAT Math `U0`, `U1`, `U3`, `U6`, `U8`) while still enforcing strict 80% sequential gating + Mandatory Recovery + 1-Attempt 90% Test-Outs *within* each domain's prerequisite chain (`U1 -> U2`, `U3 -> U4 -> U5`, `U6 -> U7`, `U8 -> U9`). A child unit unlocks when every unit in its `prereqUnits[]` is satisfied via >= 80% on the Form A check (computed on **core base items only**, §4.J), Stage 3 Verified Mastery on >= 80% of its shared `conceptIds`, or a passed Test-Out. *(v2.0.4: the v2.0.3 "diagnostic cluster >= 80%" path is removed for test-prep courses; see §4.O.)*
5. **Schema-Level Guardrail (`@vdm/contracts`):** `CourseConfigSchema.superRefine()` strictly rejects multiple `prereqUnits: []` entry units (beyond `U0`/`U1`) or custom `prereqUnits` DAGs on any cartridge where `subject !== "test-prep"`, guaranteeing standard courses can never accidentally allow out-of-order unit jumping.

### B. One-Attempt 90% Test-Out (Immediate Unlock + Follow-Up Cold Checks)
* Any locked unit without a manual `'locked'` staff override offers **"Test Out (90% required — 1 attempt)"**. The attempt limit is enforced client-side from the bootstrap `usedChallenges` list.
* **Submission:** A Test-Out is submitted like any assessment (`POST /api/learning/attempts`, `mode: 'challenge'`). No online-only start step, no expiry timer.
* **Immediate Unlock:** Scoring **>= 90%** unlocks the unit right away, so students who already know the material move on without delay. Scoring < 90% shows the button as *"Test-Out used"*; the student continues through the normal unit path.
* **Proficient, Not Verified:** A passed Test-Out marks the unit's skills as **Stage 2 — Proficient** (not Stage 3 Verified Mastered) and schedules a cold check for each skill in the next few Daily Warm-Ups (`unitGating.testOutColdCheckSessions`, default 3). A correct, unassisted cold check promotes the skill to Verified Mastered; a miss sends that skill into review (Recovery-style reps). **The unit is never relocked.**
* **Tutor Safety Valve:** Mentor View provides **Unlock Unit** and **Reset Test-Out** (`DELETE /api/staff/learning/challenge`, tutor/admin only, deletes the recorded attempt) for genuine tech glitches.

### C. Mandatory Targeted Recovery Before Retaking a Failed Unit Gate (< 80%)
* Scoring < 80% on a normal Unit Gate automatically generates a **Recovery Checklist** requiring **2–3 unassisted correct reps** on each missed skill from that attempt.
* Completing the checklist automatically unlocks the next retake on a **fresh parallel deterministic seed/form** (Form A-2, A-3, etc.), preventing slot-machine retakes and answer memorization. Tutors retain manual override control.
* **Stuck-Student Tutor Alert:** After the **second failed retake** of the same gate (`unitGating.tutorAlertAfterFailedRetakes`, default 2), the client posts an automatic Pin event (existing `learning_events` `event_type = 'Pin'`, `meta_json.reason = 'gate_stuck'`, with the missed skills) so the student appears in Mentor View's pin queue. The student keeps their Recovery Checklist; the tutor decides whether to reteach, adjust, or override. No new table or endpoint.

### D. Two-Stage Mastery ("Proficient Today" vs. "Verified Mastered")
* **Stage 2 — Proficient Today:** Earned in the same sitting (5 consecutive unassisted correct reps or >= 85% across 10 reps). Allows smooth progression to the next lesson immediately so pacing never stalls.
* **Stage 3 — Verified Mastered:** Unlocked only after **1 unassisted cold retrieval >= 24 hours after `proficient_at`** (in a Daily Warm-Up, Blind Mixed Review check, Drill, or Unit Quiz).
* Mentor View surfaces Proficient vs. Verified Mastered distinctly so tutors separate short-term familiarity from durable ownership.
* **Post-Unlock Spiral Re-Checks (No Relock):** Passing a gate is not the last check. Skills from every unlocked unit keep appearing in Daily Warm-Ups, Blind Mixed Review, and Unit 2+ Spiral Tails. A missed, unassisted re-check of a Verified skill records a lapse, drops it to Stage 1, and schedules review reps. Units are never relocked automatically. Cumulative check-ins after every ~3 units (e.g., SAT `CI1`, `CI2`) act as the second formal check, and their missed skills feed the same review queue.

### E. Faded Worked Examples (`fadedSteps`)
* Multi-step skills can declare an optional `fadedSteps` progression on the first 1–2 inline-check reps: Rep 1 displays Steps 1–2 and asks only for the final step; Rep 2 displays Step 1 and asks for Steps 2–3; Rep 3 drops to a full blank solve—reusing the lesson's step breakdown to prevent working-memory overload.

### F. Productive Struggle Guardrails on Hints
* **Hint 1** and **"Break Down This Word Problem"** stay immediately accessible so students do not freeze.
* **Hint 2 and Full Solution** require a calm guardrail (either a 15-second pause OR submitting a first attempt / tapping *"I'm stuck"*).
* Only **unassisted reps** (no Hint 2 / Full Solution viewed) increment the Mastery streak or trigger Stage 3 Verified Mastery; viewing Full Solution still serves a fresh deterministic twin.

### G. Saved Assessment Reviews, Pacing Radar & 1-Tap Post-Test Error Audit
* Students and tutors can reopen any submitted assessment via deterministic replay (`skillId + seed`), walk through missed items with the Call Pen (supporting **Blind-Reveal** by default so submitted values, answer keys, and explanations stay hidden until toggled and re-hide on Next/Prev), and launch **1-Click "Drill My Missed Skills"**.
* Mentor View surfaces per-item `elapsedMs` as a **Pacing Bottleneck Radar** (high accuracy vs. slow time).
* On each missed item in Post-Test Review, students can tap a 1-tap error-audit chip: **Didn't know concept (`c`)**, **Sign / arithmetic slip (`a`)**, **Misread prompt (`r`)**, or **Ran out of time (`t`)**, patched into `items_json` (`PATCH /api/learning/attempts/:id/audit`, single-row update) and rolled into the 15-Minute Check-In Agenda.

### H. Mode-Driven (Not Screen-Size-Driven) No-Calculator Rule
* **Drill Mode** (`surface: "drill"`) is strictly no-calculator on *every* device (phone, tablet, desktop), serving fast mental/setup/concept variants.
* **Study & Exam Modes** are fully responsive on phones and tablets, honoring `allowedTools[]` and collapsible stimulus drawers so mobile/iPad learners are never stranded.
* **Sprint Mode** (`surface: "sprint"`, v2.0.4 §4.N) is the opt-in complement to Drill: tools allowed, timed, desktop/tablet only.

### I. Deterministic 1-Click "Report a Problem" Loop
* Quiet **"Flag an issue with this problem"** button in Practice, Drill, and Post-Test Review writes `{ courseId, skillId, seed, surface, studentInput, expectedAnswer, note, appVersion }` to `learning_problem_reports` (`POST /api/learning/reports`). Clicking any report in Mentor View opens `?review=SKILL:SEED` immediately.

### v2.0.4 Opt-In Extensions (J–P)

All of §4.J–P is **additive and opt-in**. Every new field is optional in `@vdm/contracts`; a course that sets none of them behaves exactly as in v2.0.3. Test-prep-only fields are rejected by `CourseConfigSchema.superRefine()` when `subject !== "test-prep"`. First consumer: SAT Math (SAT bundle v2.0.5); ACT Math is expected to reuse them.

### J. Test-Prep Skill Tiers, Early Access, Skill Gates, Advisory Gates & Goals (`subject === "test-prep"` only)

> **Not built (2026-12-24):** early access and `resolveSkillAccess()` (items 1 and 3), advisory gates (4), and the readiness and replan parts of item 6. `audit/study-plan-plan.md` holds the study plan rules as built. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.
1. **Skill fields (on `skills[id]`):** `tier?: "core" | "stretch"` (default `"core"`), `earlyAccess?: { prereqUnits: string[] }`, `skillGate?: { requiresUnits: string[] }`.
2. **Core-only gate math:** `resolveUnitAccess()` computes the 80% gate (and Test-Out 90%) on **core base items only**. Spiral-tail items (`sp = 1`) and stretch items (`tr = 's'`) in `items_json` are stored, scored and reported but never count toward `passed_gate`. When a locked skill's items cannot appear, the assessment builder substitutes spiral items.
3. **`resolveSkillAccess(skillId)`** (new, `@vdm/math-kernel`): a skill is open when staff, or its unit is open, or its `earlyAccess.prereqUnits` are all satisfied; and, if present, every `skillGate.requiresUnits` unit is satisfied. A staff `'locked'` unit override still wins. Early access opens lessons/practice/FSRS only; the unit check and unit unlock still follow the unit DAG.
4. **Advisory gates:** `unitGating.advisoryBelowWeeks?: number`. When weeks to the student's `test_date` fall below it, a gate-failed child unit resolves to `"advisory"` (open, with a visible warning; Recovery is recommended, not mandatory) instead of `"locked"`. Staff `'locked'` overrides, Test-Out and the `gate_stuck` pin are unchanged.
5. **Goals:** `CourseConfig.targetScore?: { default, min, max, step, stretchThreshold }`. Per-student `target_score`, `test_date`, `self_score`, `self_score_at` and `self_domain_bars_json` live in `learning_course_goals`. Students write their own row; staff may write any student's row.
6. **Kernel:** `buildTestDatePlan()` (minute-based scheduling, target-score-aware stretch inclusion, early-access and skill-gate aware, card insertion per §4.K, advisory-gate handling, student-visible cut list, replan diff) and the readiness resolver with ordered sources `official-bluebook | self-reported | eap-mock` (first available wins) live in `@vdm/math-kernel`. The replan snapshot is stored in the existing course-state blob (`plan.snapshot`), not a new table. Cartridge-specific scoring (e.g., SAT 7-band EAP) stays in the kernel's `sat-scoring.ts`.

### K. Prerequisite Micro-Cards (generic; any course)

> **Not built (2026-12-24):** cards inserted before a skill or into the plan. SAT Hack Cards appear inside the lessons. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.
* **Config:** `CourseConfig.features.prereqCards?: { enabled, maxMinutes (<= 3), checkItems (2), seenConceptPrefix }`, per-skill `teachesCards?: string[]` and `requiresCards?: string[] | "all"`, and lazy-loaded card content chunks (`cards.ts`). `superRefine()` requires every `requiresCards` id to exist and to have exactly one `teachesCards` owner skill.
* **Seen-state:** stored as a `learning_concept_mastery` row with `concept_id = seenConceptPrefix + cardId` (e.g., `sat.hack.h6`). A card is *seen* when it is completed, its 2 check items are passed cold, or its owner skill is completed. **Test-Out and diagnostics never mark cards seen.** No new table.
* **Behavior:** Study Desk and the plan builder insert a card (<= 3 min) before any lesson/practice whose skill `requiresCards` includes an unseen card. Cards are not skills: no unit check, no gate effect, no Mentor skill row (Mentor shows "cards seen n / N"). The 2 check items render through the Item Renderer Registry.
* **SAT naming:** the SAT cartridge calls cards "Hack Cards" and maps `teachesHacks[]`/`requiresHacks[]` to these fields at build time.

### L. Accommodations (all courses)
* `learning_user_accommodations.time_multiplier` ∈ {1, 1.5, 2}, written only by `tutor`/`admin` (`PUT /api/staff/learning/accommodations`, `403` for students); delivered in the bootstrap payload.
* Applied by the Exam State Machine (module timers), every timed assessment, Pacing Radar thresholds, Drill and Sprint clocks and the stopping nudge. It never changes scoring, gates, routing or `elapsed_ms`; the multiplier used is stored per attempt in `time_mult`.

### M. Exam-Shell Options (generic)
`ExamShellOptions` on the course or assessment config, all default `false` so v2.0.3 behavior is unchanged: `questionNavigator`, `markForReview` (stored as `mr` in `items_json`), `reviewScreen`, `hideTimerToggle`, `minViewportWidthPx` (soft, dismissible warning only). Cross-module navigation stays blocked by the existing `lockOnAdvance`. Wording and look are cartridge-themed; the platform only provides the controls.

### N. Sprint Surface

> **Not built (2026-12-24):** no screen offers this surface. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.
`surface` values: `"drill" | "study" | "exam" | "sprint" | "print" | "mentor"`. **`"sprint"`:** viewport >= `features.desmosSprint.minViewportWidthPx` (default 768; below it the app routes to Study with a message), Study-equivalent items (`Engine.generate(skillId, seed, { surface: "sprint" })`), `allowedTools` from the course defaults, `desmosGuides[]` hidden, per-item time targets scaled by the accommodation multiplier. Results log through the existing batched events endpoint with `surface: "sprint"` in `meta_json`; no new table or endpoint.

### O. Two-Stage Adaptive Diagnostic (generic)
`Assessment.diagnostic?: { adaptive: { stages: 2, routeAfter: number, harderAtOrAbove: number } }` and `features.diagnostic: { seedsMastery: true | "provisional", unlocksUnits: boolean, adaptive?: boolean, stages?: number }`. Routing is client-side and deterministic from Stage 1 results (reusing the exam router); one `mode: 'diagnostic'` attempt row stores items with `st: 1|2`. `seedsMastery: "provisional"` writes Stage 1 with reduced stability and never Stage 2/3. `unlocksUnits: false` (required for test-prep diagnostics shorter than a unit gate) means the diagnostic only seeds the plan and suggests Test-Out for clusters with >= `unitGating.diagnosticMinClusterItems` items at >= `unitGating.diagnosticTestOutSuggestPct`. **2026-12-24:** a test-prep diagnostic may set `unlocksUnits: true` with `diagnostic.placement` (areas, `minItems`, `requiresSection`), which opens units by area at `unitGating.diagnosticUnlockPct`. An adaptive diagnostic must name `requiresSection`. Opened units never count as passed prerequisites.

### P. Contracts, Storage & Endpoint Delta (summary)
* **`@vdm/contracts`:** the optional fields in §4.J–O; `GoalsPayload`, `AccommodationPayload`, `SurfaceSchema` (adds `"sprint"`), `ItemsJsonEntry` (adds optional `sp`, `tr`, `st`, `mr`), bootstrap payload additions (`goals`, `accommodations`). `superRefine()`: tier/earlyAccess/skillGate/targetScore/advisory/testDatePlan only when `subject === "test-prep"`; referenced unit ids exist; `earlyAccess`/`skillGate` unit graph is acyclic; card ids resolve.
* **Tables (0020 amended; it is unapplied):** `learning_user_accommodations`, `learning_course_goals`, plus `learning_assessment_attempts.time_mult`.
* **Endpoints:** `GET/PUT /api/learning/goals?course=<id>` (student, own row), `PUT /api/staff/learning/goals` and `PUT /api/staff/learning/accommodations` (`tutor`/`admin`, `403` for students). `GET /api/learning/bootstrap` adds the student's goals row and accommodation row to the same single `env.DB.batch()` (two indexed primary-key lookups; stays far below 50 queries/invocation).
* **Kernel:** `resolveUnitAccess()` (core-only gate, advisory state), `resolveSkillAccess()`, `buildTestDatePlan()`, readiness resolver, card-seen helpers.
* **Tests:** schema rejects test-prep-only fields on other subjects; core-only gate math; early access / skill gate / advisory resolution; card insertion and "Test-Out never marks seen"; accommodation multiplier scaling; goals/accommodations auth (`403`); `EXPLAIN QUERY PLAN` zero `SCAN` on the two new tables.

---

## 5. Phased Execution Plan

| Phase | Scope | Exit Gate |
| --- | --- | --- |
| **0. Freeze & Backup** | Tag live `main` (`v1.3.2-pre-v2`), export remote D1 backup off-repo, branch `v2-refactor`. | Clean backup verified; `node core/test-core.js --all` passes. |
| **1. Foundation** | Vite + TS + Preact + Zod + Vitest monorepo, `@vdm/contracts`, `@vdm/math-kernel`, `migrations/0020_learning_v2_platform.sql`, typed `server/worker.ts` (existing Worker), v2.0.4 extensions (§4.J–P contracts, kernel, 2 tables, goals/accommodations endpoints), bridge `dist/` output with `/api/*`-only `_routes.json`, `sw.ts`, Worker/D1 + kernel Vitest suite. | `tsc --noEmit && vitest run` green; `EXPLAIN QUERY PLAN` zero `SCAN`s; `wrangler dev` (Worker) + `wrangler pages dev dist --service MATH_COURSES=math-courses` (bridge) serve cleanly, with static files never reaching the Worker. |
| **2. Unified Core UI** | Responsive Preact PWA (Study / Drill / Exam / Mentor / `__workbench`), Item Renderer Registry (Interactive + Print), lazy MathLive input, declarative SVG visuals, Exam State Machine (Part A/B gating, timers, typed FRQs, adaptive M1->M2 router), Unit Gating (default linear + test-prep-only DAG, client-evaluated) + 90% Test-Out with follow-up cold checks + Recovery + stuck-student tutor alert + post-unlock spiral re-checks + Two-Stage Mastery + Faded Examples + Hint Guardrails + Blind-Reveal Post-Test Audit + Problem Reporter + v2.0.4 UI (§4.K–O: prerequisite cards, Sprint surface, exam-shell options, two-stage diagnostic, accommodations, Student Home goals). | Mock cartridge passes full Vitest + fuzz + print snapshot + offline SW suite. |
| **3. Migrate Live 3** | Port in order: **1)** `sat-math` (upgraded to the SAT v2.0.5 bundle in `docs/v2/vdm-sat-math-v2-specs/`, 56 skills) -> **2)** `act-math` -> **3)** `prealgebra` (deduplicate `numberLine`/`coordGrid`, split 24 Micro-Labs into lazy chunks, shrink engine onto `@vdm/math-kernel`). | Full parity + v1 -> v2 D1 state upgrader verified on staging; apply `0020` migration; merge `v2-refactor -> main`. |
| **4. Scale to 9+ Courses** | Update `AGENTS.md` to v2 TS workflow; build Algebra 1, Geometry, Algebra 2, AP Precalc, AP Calc AB/BC (with native AB imports), and AP Stats directly in v2. | Every new cartridge ships green on first merge. |

---

## 6. Copy-Paste Phase 1 Kickoff Prompt for Antigravity (Agy)

```text
/plan We are executing Phase 1 of the Vebert Does Math v2 Platform Refactor on a dedicated `v2-refactor` branch in `math-courses`. Keep `main` and all existing v1 live courses intact until Phase 3 cutover.

GOAL OF PHASE 1:
Stand up the TypeScript + Vite + Preact + Zod + Vitest monorepo foundation, shared `@vdm/contracts` and `@vdm/math-kernel` packages, a `dist/` static build served by the existing Pages bridge (which forwards only `/api/*` to the existing `math-courses` Worker), additive migration `0020_learning_v2_platform.sql`, and automated Worker/D1 + kernel unit tests—engineered strictly to stay well within Cloudflare's 2026 Free Tier limits (100k Worker req/day, 10ms CPU, 5M D1 reads/day, 100k D1 writes/day, 500 MB D1 cap, 50 queries/invocation).

NON-NEGOTIABLE CONSTRAINTS:
1. KEEP THE EXISTING WORKER + PAGES BRIDGE (NO HOSTING MIGRATION):
   - The `math-courses` Worker stays in place (same name, `DB` binding, secrets, Workers Builds pipeline, committed `wrangler.toml`) and keeps handling all auth and student-tracking `/api/*` traffic. Do NOT move it into Pages Advanced Mode or compile it to `dist/_worker.js`.
   - Vite builds the static app to `dist/` and copies the unchanged `pages-bridge/_worker.js` service-binding proxy plus `pages-bridge/_routes.json`, narrowed to `{ "version": 1, "include": ["/api/*"], "exclude": [] }`, into `dist/`. The bridge Pages project (`vdm-learning`, Squarespace CNAME) serves `dist/`.
   - Because `docs/`, `migrations/`, `packages/`, `server/`, `wrangler.toml`, and tests never enter `dist/`, ALL static HTML/JS/CSS/KaTeX/MathLive/SVG assets serve directly from the Pages CDN with ZERO bridge or Worker invocations. `_headers` ships inside `dist/`; a Vitest check fails the build if any private path lands in `dist/`.
   - Update the committed `wrangler.toml` only as follows: `main = "server/worker.ts"`, `[assets] directory = "dist"` (kept as the rollback path), keep the existing `DB` binding, remove `migrations_dir` (the shared database is migrated only with `wrangler d1 execute --file`). Keep `.dev.vars` gitignored and zero secrets in the file.
2. EXACT PRACTICE SITE AUTH & D1 PARITY:
   - Never alter `users`, `sessions`, `login_attempts`, or `0019_learning_platform.sql` tables.
   - Preserve exact byte-for-byte Practice Site auth from current `server/worker.js` (PBKDF2-SHA256 100k iterations, URL-safe Base64, `__Host-vdm_session` HMAC-SHA256 cookie, `sessions.token_hash = sha256(sid)`, `effectiveRole(row) = row.staff_role === 'tutor' ? 'tutor' : row.role`, 90-day inactivity check, login throttling, CSRF `validOrigin`, optional Turnstile).
3. CLOUDFLARE FREE-TIER USAGE MINIMIZATION:
   - Implement `GET /api/learning/bootstrap?course=<id>` so client startup uses 1 Worker request and 1 `env.DB.batch()` call (auth check + course state + unit overrides + relevant concept mastery + used Test-Out list + recent gate attempts + unread Monday note + course goals + accommodations), giving the client everything `resolveUnitAccess()` needs.
   - `PUT /api/learning/state` accepts optional `conceptDeltas[]` so only touched `concept_id`s are upserted (never bulk-rewriting unchanged skills) and maintains optimistic `revision` conflict handling (`409` with server state for monotonic merge).
   - `POST /api/learning/events` accepts batched arrays (up to 25 events per call) executed via `env.DB.batch()`.
   - `POST /api/learning/attempts` stores 1 compact row per submitted standard/diagnostic/Test-Out assessment (`mode: 'standard' | 'diagnostic' | 'challenge'`; `items_json` array of `{ s, sd, a, ok, tag, ms, fl, err }` plus optional `sp`, `tr`, `st`, `mr`, zero stored prompt HTML). It records attempts only; unit-gating rules (80% gate, Recovery Checklist, fresh parallel retake seed, 90% Test-Out, 1-attempt limit) are evaluated client-side by `resolveUnitAccess()`. Gating exists to ensure mastery, not to stop cheating, so there are NO in-progress challenge rows, expiry timers, or duplicate-attempt 409s.
   - `DELETE /api/staff/learning/challenge` (tutor/admin only, `403` for students) deletes a recorded Test-Out attempt so the student can retry after a genuine glitch.
   - `PATCH /api/learning/attempts/:id/audit` updates only the 1-char post-test error-audit tags (`c`|`a`|`r`|`t`) inside `items_json` (single-row update).
   - `POST /api/learning/reports` logs deterministic `skillId + seed` issue flags; `/api/staff/learning/overrides` lets `tutor`/`admin` set or clear `'unlocked' | 'locked'` unit overrides (`403` for students).
   - Every D1 query must use indexed lookups and explicit `LIMIT` bounds (zero full-table scans).
4. RENDERING & INPUT STANDARDS (LOCKED):
   - UI layer: Preact + TypeScript.
   - Math rendering: Local vendored KaTeX `0.16.27` (`output: "html"`, zero MathML) + `mhchem` + `.woff2` fonts (zero external CDNs).
   - Diagrams: Declarative JSON -> shared CSS-tokenized inline `<svg>` components (Light/Dark/monochrome Print) + static local `.webp`/`.svg` support; strictly exclude `.katex svg` from generic diagram SVG sizing rules.
   - Math input: Local vendored MathLive (lazy-loaded on interactive free-response views only, zero CDN, item-driven virtual keyboards derived from `answerType`).
   - Desmos: Lazy-loaded College Board testing Desmos `<iframe>` (from existing `site-config.js` / cartridge `desmosUrl`) with practice-only `Tips & Tricks` tab and offline scientific fallback.

PHASE 1 DELIVERABLES ONLY:
1. Workspace & build setup: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, updated committed `wrangler.toml` (per constraint 1), `pages-bridge/_routes.json` narrowed to `/api/*` + Vite copy step for the bridge files and `_headers` into `dist/`, and `sw.ts` (single root Service Worker caching content-hashed core + on-demand course chunks; strictly bypassing `/api/*` and cross-origin hosts).
2. `migrations/0020_learning_v2_platform.sql`: Strictly additive tables (`learning_concept_mastery` with `mastery_stage`, `proficient_at`, `verified_at`; `learning_unit_overrides`; `learning_assessment_attempts` with `mode` (`standard` | `diagnostic` | `challenge`); `learning_problem_reports`) + all covering indexes.
3. `packages/contracts/`: Single-source-of-truth TypeScript types + Zod schemas for `SiteConfig`, `CourseConfig` (including `unitGating: { defaultPassPct: 0.80, challengePassPct: 0.90, challengeMaxAttempts: 1, recoveryRepsPerMissedSkill: 2, testOutColdCheckSessions: 3, tutorAlertAfterFailedRetakes: 2 }` and optional `UnitConfig.prereqUnits?: string[]` with a `superRefine()` guardrail allowing `prereqUnits` / multiple entry units ONLY when `subject === "test-prep"`, enforcing strict linear progression on all standard courses), `ProblemObject` (with `conceptId`, `answerType`, `fadedSteps`, `wordScaffold`, `stimulus`, `allowedTools`), `GradeResult`, `Lesson` (canonical schema only — no mixed legacy aliases), `VisualSpec`, `Assessment`, `FRQPacket`, `FSRSState`, `RecoveryChecklist`, `ErrorAuditTag` (`'c'|'a'|'r'|'t'`), `SyncStateV2` (with `schemaVersion: 1 -> 2` migrator from v1 state blobs), and API request/response payloads.
4. `packages/math-kernel/`: Shared, tested pure-TS math library extracted from v1 cartridges:
   - Deterministic `hashSeed` (FNV-1a) + `createRng` (Mulberry32) + bounded `maxAttempts = 100` retry helper.
   - Exact types: `Rational`, `Polynomial`, `FactoredPoly`, `Interval`, `Radical`.
   - Symbolic/LaTeX parser + numerical equivalence prober (with `ln|x|` domain checks, `trig_radian_mode_trap` & `trig_degree_mode_trap` detection, numeric counterexamples, and non-penalizing `needs_format` checks).
   - Pure-JS stats distribution evaluator (`normalCdf`, `invNormal`, `binomPmf`, `binomCdf`, `tCdf`, `invT`, `chiSqUpperCdf`).
   - XSS-safe `parseRichText()` AST helper (preserving `$...$` KaTeX spans, `*italic*`, and the LaTeX-command-aware `looksLikeCurrencySpan()` guard).
   - Learning & Progression engine: `scheduleFsrs()`, `migrateLeitnerToFsrs()`, Two-Stage Mastery evaluator (`recordRep()` enforcing unassisted-only streak increments and >= 24h cold verification for Stage 3 `Verified Mastered`), `buildRecoveryChecklist()` + parallel retake seed resolver, `selectDueSkills()`, `buildWarmUpQueue()`, `buildUnitSpiralTail()`, and `resolveUnitAccess()` (staff all-unlocked, manual override priority, default strict linear 80% gate for standard courses, optional `prereqUnits[]` parallel domain-track DAG evaluation for `subject === "test-prep"` courses, and 1-attempt 90% Test-Out that unlocks immediately but seeds skills at Stage 2 Proficient), plus `scheduleTestOutColdChecks()`, `recordSpiralRecheck()` (lapse -> Stage 1 + review, never relock), and `shouldAlertTutor()` (second failed retake -> auto `gate_stuck` Pin).
5. `server/worker.ts`: Typed port of the existing `math-courses` Worker (deployed by wrangler/Workers Builds as today, not via Pages) preserving 100% of existing `/api/auth/*` and `/api/staff/*` behavior plus all free-tier-optimized v2 endpoints (`/api/learning/bootstrap`, `conceptDeltas`, `/api/learning/attempts`, `/api/learning/attempts/:id/audit`, `/api/learning/reports`, `/api/staff/learning/overrides`, `/api/staff/learning/challenge`), with zero changes to the Worker's name, bindings, or secrets.
6. Vitest suite (`tests/`):
   - Unit tests for all `@vdm/contracts` Zod schemas (including `v1 -> v2` state migration and rejecting `prereqUnits` / multi-entry DAGs on non-`test-prep` courses) and `@vdm/math-kernel` (PRNG determinism, equivalence, trig traps, stats distributions, `looksLikeCurrencySpan()`, FSRS, Two-Stage Mastery 24h verification + unassisted hint rule, Recovery Checklist generation, and `resolveUnitAccess()` for both default linear courses and `test-prep` parallel domain tracks + 80%/90%/1-attempt/override rules, Test-Out skills seeded at Stage 2 with cold checks scheduled, spiral lapses never relocking a unit, and tutor alert firing exactly on the second failed retake).
   - Worker & D1 integration tests verifying auth parity, `403` student gates on `/api/staff/*`, `409` revision merge, batched events, attempt recording for all three modes, bootstrap returning attempts/overrides/used Test-Outs, staff Test-Out reset (`403` for students), post-test audit patch, and `EXPLAIN QUERY PLAN` index usage (zero `SCAN` on v2 tables).

7. v2.0.4 extensions (spec §4.J–P), all optional/additive: contract fields + `superRefine()` guards; kernel `resolveUnitAccess()` core-only gate + `"advisory"` state, `resolveSkillAccess()`, card-seen helpers and (if time allows) `buildTestDatePlan()`; tables `learning_user_accommodations` and `learning_course_goals` + `time_mult`; endpoints `GET/PUT /api/learning/goals`, `PUT /api/staff/learning/goals`, `PUT /api/staff/learning/accommodations`; matching Vitest cases. No UI in Phase 1.

Inspect the current repo first (`server/worker.js`, `pages-bridge/`, `wrangler.toml`, `_headers`, `migrations/0019_learning_platform.sql`, `core/`, `site-config.js`), present a concise file-by-file Phase 1 plan, and pause for my approval before writing any files.
```
