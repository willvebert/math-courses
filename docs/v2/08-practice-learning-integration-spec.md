# Vebert Does Math — Practice Site & Learning Site Integration Specification

**Document Role:** Shared Cross-Platform Architecture & Implementation Spec  
**Twin Copies (Keep in Sync):**
- Practice Site Repo: `Website Files/PRACTICE_LEARNING_INTEGRATION_SPEC.md`
- Learning Site Repo: `Math Courses/docs/v2/08-practice-learning-integration-spec.md`

**Status:** Draft Architecture & Implementation Specification (Read-Only Planning — No Code or Schema Changes Applied Yet)  
**Last Updated:** 2026-12-25  
**Target Systems:**
- **Practice Site:** `practice.vebertdoesmath.com` (`Website Files`, v34.6.13 live / v34.6.16 local / v35 planned)
- **Learning Site:** `learning.vebertdoesmath.com` (`Math Courses`, v2 multi-course PWA platform)
- **Shared Database:** Cloudflare D1 `vebert-practice-auth` (`database_id = "af1574f8-0e07-40dd-b79d-1242d7729ca7"`)

---

## 1. Executive Summary & Product Vision

### 1.1 The Core Opportunity
The Practice Site and the Learning Site already share the hardest pieces of multi-app infrastructure: the exact same Cloudflare D1 database (`vebert-practice-auth`), the same `users` and `sessions` tables, identical role semantics (`admin`, `tutor`, `student`), the same `SESSION_SIGNING_KEY`, the same 90-day student inactivity rules, and pinned KaTeX `0.16.27` rendering.

Yet today the two sites are nearly invisible to each other:
- Practice Site has **zero** references to `learning.vebertdoesmath.com`.
- Learning Site references `practice.vebertdoesmath.com` only to delegate forced password resets (`/change-password`) and store a static `practiceSiteUrl` constant.

Because both Workers read and write the same D1 instance directly, they can form a closed-loop **Test → Diagnose → Learn → Re-test** tutoring ecosystem **without** merging repositories, duplicating user accounts, introducing fragile cross-origin Worker-to-Worker API chains, or compromising either platform's content and IP boundaries.

### 1.2 The Closed Pedagogical Loop
1. **Test (Practice Site):** A student takes an authentic timed or untimed SAT or ACT practice session (or a tutor-assigned `practice_assignments` set) drawn from the 6,588-item canonical bank.
2. **Diagnose (Shared D1 Rollups):** Practice Site (v35+) writes normalized per-question attempts and per-skill rollups (`student_skill_rollups`) into D1, surfacing exact weak skills and difficulty bands.
3. **Learn (Learning Site):** From any missed question or post-session summary, the student clicks **"Study this concept"** and lands seamlessly (via one-time SSO handoff) inside the matching `sat-math` or `act-math` lesson, microlab, or Foundation refresher (`prealgebra`, `algebra1`, `geometry`)—where Learning's FSRS spaced-repetition graph and original parameterized generators build genuine mastery.
4. **Re-test (Practice Site):** After passing a Learning skill check or unit mastery gate, the student clicks **"Test on real SAT/ACT questions"** (or completes a tutor-issued targeted assignment) to verify transfer under real exam conditions at the appropriate difficulty band.

### 1.3 Why Two Separate Codebases Remain the Right Architecture
Merging the two repositories would create unnecessary coupling and legal/operational risk:
- **Practice Site** is a hardened, single-bundle Worker + static-asset delivery engine for 6,588 curated SAT & ACT items with its own Mac GUI Deployer (`v1.8.36`), question-bank seed pipeline, and official-score tracking.
- **Learning Site** is a Vite + TypeScript + Preact offline-first PWA (`@vdm/contracts`, `@vdm/math-kernel`, swappable course cartridges) built around 100% original parameterized generators and FSRS mastery.
- **Shared D1 + Lightweight Contracts** gives the UX of a single unified platform while keeping build pipelines, release cadences, and content licensing strictly decoupled.

---

## 2. Current-State Inventory & Shared Infrastructure

### 2.1 Platform Comparison

| Dimension | Practice Site (`Website Files`) | Learning Site (`Math Courses`) |
| :--- | :--- | :--- |
| **Production Host** | `practice.vebertdoesmath.com` | `learning.vebertdoesmath.com` |
| **Runtime & Deploy** | Cloudflare Worker (`server/worker.js`) + static assets; Mac GUI Deployer (`v1.8.33`–`v1.8.36`) | Cloudflare Worker (`server/worker.ts`) + Cloudflare Pages bridge (`vdm-learning`, `/api/*` via `MATH_COURSES` service binding) |
| **Frontend Stack** | Vanilla JS/HTML/CSS + KaTeX `0.16.27` | Vite + TypeScript + Preact offline-first PWA + KaTeX `0.16.27` + Zod (`@vdm/contracts`) |
| **D1 Binding** | `vebert-practice-auth` (`af1574f8-0e07-40dd-b79d-1242d7729ca7`) | `vebert-practice-auth` (`af1574f8-0e07-40dd-b79d-1242d7729ca7`) |
| **Session Cookie** | `__Host-vdm_session` (`Path=/; HttpOnly; Secure; SameSite=Strict`) | `__Host-vdm_session` (`Path=/; HttpOnly; Secure; SameSite=Strict`) |
| **Content Inventory** | 6,588 canonical records: 3,797 SAT (1,931 Math, 1,866 R&W) + 2,791 ACT (783 Math, 945 English, 521 Reading, 542 Science) | Live v2 cartridges: `prealgebra`, `algebra1`, `sat-math`, `act-math`; in-dev: `geometry` (61 skills); planned: `algebra2`, AP Precalc/Calc/Stats |
| **Catalog Metadata** | SAT: `d` (A–D), exact College Board `skill` (19 Math skills), `band` (1–7), `diff`, `bluebook`, `choiceCount` (`0`=SPR). ACT: `primaryCategory` (`IES`, `PHM-A/F/G/N/S`), `categories`, `estimatedBand` (1–3), `skill: "Unclassified"` | Canonical cross-course `conceptId` (`<domain>.<topic>.<concept>[.<depth>]`) across 9 locked math domains + exam-craft `sat.*`/`act.*` |
| **Active D1 Migrations** | `0001`–`0018` deployed; `V35_SPEC.md` planned (currently numbered `0019` — **collision!**) | `0019_learning_platform.sql`, `0020_learning_v2_platform.sql` |

### 2.2 Existing Shared & App-Specific D1 Tables

#### Shared Core Identity Tables (`0001`–`0003`)
- `users`: Canonical user ID, credentials, role (`admin`, `tutor`, `student`), password-reset flags, last activity timestamps.
- `sessions`: Active session rows keyed by `token_hash = sha256(sid)`.
- `login_attempts`: Shared brute-force / rate-limiting log.

#### Practice Site Tables (`0004`–`0018` + v35 Planned)
- `progress_cloud` (`0004`): Active sessions + compressed history blob (currently caps at 80 completed sessions).
- `practice_assignments` (`0006` + `0017` guided): Staff-assigned fixed `question_ids_json`, `exam`, `section`, `due_at`, `status`.
- `staff_student_notes` (`0007`): **Strictly private** tutor notes (never exposed to students), optionally tied to `session_key`.
- `staff_bluebook_scores` (`0011`), `staff_external_results` (`0013`/`0016`), `student_external_submissions` (`0014`/`0018`): Official and student-reported exam scores kept strictly separate from website-generated scores.
- **v35 Planned Normalized Tables** (to be renumbered `0021_practice_durable_history.sql`):
  - `completed_sessions`: Durable per-session summary rows (removes the 80-session cap).
  - `session_question_attempts`: Per-question rows (`question_id`, `exam`, `section`, `topic_key`, `skill_key`, `band`, `correct`, `blank`, `flagged`, `is_guided`).
  - `student_skill_rollups`: Indexed per-student skill aggregates (`attempts`, `correct`, `distinct_questions`, `missed_questions`, `last_practiced_at`, `band_stats_json`).

#### Learning Site Tables (`0019`–`0020`)
- `learning_course_state` & `learning_course_state_backup`: Offline-first course progress snapshots.
- `learning_events`: Append-only telemetry (`Lesson`, `Practice`, `Drill`, `Pin`, `Test`, `top_misconception`, `review_link`).
- `learning_mentor_notes`: **Student-visible** Monday Morning Mentor Notes (dismissible).
- `learning_concept_mastery`: Cross-course FSRS graph (`stability`, `difficulty`, `reps`, `lapses`, `mastery_stage` 0–3, `due_at`, `last_course_id`, `last_skill_id`).
- `learning_unit_overrides`: Staff manual lock/unlock overrides per course unit.
- `learning_assessment_attempts`: Saved assessment reviews, pacing, 90% test-out challenges, and diagnostic error codes (`c` concept, `a` algebra/arithmetic, `r` reading/setup, `t` time/careless).
- `learning_problem_reports`: Student-submitted item bug reports keyed by `?review=SKILL:SEED`.
- `learning_user_accommodations`: Extended time multiplier (`time_multiplier`: `1`, `1.5`, `2`).
- `learning_course_goals`: Student target score (`target_score`), `test_date`, `self_score`, and `self_domain_bars_json`.

---

## 3. Non-Negotiable Architectural & Pedagogical Guardrails

Every integration feature in this specification must satisfy five hard invariants:

1. **Content & IP Isolation:** The 6,588 official/commercial SAT and ACT question records, passages, images, and rationales stay strictly inside Practice Site's Worker and static assets. Learning Site remains 100% original parameterized math generators. Cross-site routes and D1 reads may pass only opaque identifiers (`conceptId`, `skill_key`, `primaryCategory`, `band`, aggregate counts)—never question stems, choices, or answer keys.
2. **Never Lower the Standard — Scaffold Instead:** Practice Site accuracy must **never** auto-unlock Learning Site units (`unitGating.conceptGraphUnlockPct = 0.8`) or promote a concept to FSRS Stage 3 (`Verified Mastered`). Unguided multiple-choice hits can reflect guessing or familiarity. Practice errors route students *into* Learning's lessons, microlabs, and Foundation refreshers; Learning's own mastery checks govern progression.
3. **Strict Score-Evidence Separation:** Official and reported scores (`staff_bluebook_scores`, `staff_external_results`, `student_external_submissions`) must always be labeled and stored separately from Practice Site generated scores and Learning Site mock/diagnostic scores. Surfacing official scores inside Learning is read-only context, never blended into Learning's internal score estimates.
4. **Strict Note-Privacy Separation:** Practice Site's `staff_student_notes` are **private tutor-only records** and must never be returned by any student-scoped API endpoint or merged with Learning Site's student-visible `learning_mentor_notes`. Any unified Staff Cockpit must render them in visually and structurally distinct panels with explicit visibility labels (`Private — Staff Only` vs. `Visible to Student`).
5. **D1 Free-Tier Read/Write Discipline:** Never introduce polling loops, per-click cross-site API calls, or full-blob decompression of `progress_cloud` from Learning Site. All cross-site reads must piggyback onto existing bootstrap/dashboard queries using indexed tables (`learning_user_accommodations`, `learning_course_goals`, `student_skill_rollups`, `learning_concept_mastery`).

---

## 4. Immediate Prerequisite: Shared D1 Migration Governance

### 4.1 The Collision Discovered
Both repositories execute SQL migrations against the **exact same** `vebert-practice-auth` D1 database:
- Practice Site has deployed `0001` through `0018`, and `Website Files/V35_SPEC.md` currently proposes `PRIVATE_QA_SITE/migrations/0019_durable_history.sql`.
- Learning Site has **already claimed** `0019_learning_platform.sql` and `0020_learning_v2_platform.sql` in `Math Courses/migrations/`.

If Practice Site's v35 migration ships as `0019_durable_history.sql`, it will collide with Learning Site's `0019` sequence slot in any shared migration tracker or deployer audit.

### 4.2 Mandatory Resolution Protocol
1. **Renumber Practice v35:** Change `V35_SPEC.md`'s migration filename to `0021_practice_durable_history.sql` before implementation.
2. **Adopt App-Prefixed Numbering Going Forward:** All future migrations across both repos must claim the next monotonic 4-digit integer and include an explicit app prefix:
   - `NNNN_shared_<name>.sql` (auth, SSO handoff, cross-site tables)
   - `NNNN_practice_<name>.sql` (Practice Site tables)
   - `NNNN_learning_<name>.sql` (Learning Site tables)
3. **Idempotent Additive DDL Only:** Every migration must use `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` and never drop or destructively alter another app's tables.
4. **Shared Migration Registry:** Maintain the following ledger in both twin spec copies whenever a new migration number is reserved:

| Seq | Owner | Filename | Status |
| :--- | :--- | :--- | :--- |
| `0001`–`0018` | Practice / Shared | Core auth, `progress_cloud`, `practice_assignments`, notes, external scores | Deployed |
| `0019` | Learning | `0019_learning_platform.sql` | Defined (Learning v1/v2) |
| `0020` | Learning | `0020_learning_v2_platform.sql` | Defined (Learning v2) |
| `0021` | Practice | `0021_practice_durable_history.sql` *(renumbered from `0019` in `V35_SPEC.md`)* | Reserved (v35) |
| `0022` | Shared | `0022_shared_sso_handoff.sql` *(single-use nonce table for SSO handoff)* | Reserved (Phase 1) |

---

## 5. Layer 1: Cross-Subdomain SSO & Unified Navigation

### 5.1 The Cookie Constraint
Both Workers set `__Host-vdm_session` with `Path=/; HttpOnly; Secure; SameSite=Strict`. By browser specification, any cookie prefixed with `__Host-` **must not** include a `Domain` attribute—it is strictly locked to its exact host (`practice.vebertdoesmath.com` OR `learning.vebertdoesmath.com`). Consequently, a student signed into Practice Site is not automatically signed into Learning Site.

### 5.2 Recommended Design: One-Time Signed Handoff Token
Preserves `__Host-vdm_session` and `SameSite=Strict` on both Workers with zero downgrade in CSRF or subdomain security.

#### Flow Diagram
```text
[User on Practice Site]
   │ 1. Clicks "Open Learning Site" or "Study this concept"
   ▼
[Practice Worker: POST /api/auth/handoff-mint]
   │ 2. Verifies active __Host-vdm_session against D1 `sessions`
   │ 3. Validates `targetHost` & `nextPath` against strict allowlist
   │ 4. Creates short-lived payload: { jti, uid, sid_hash, exp: now+30s, dest, next }
   │ 5. Signs with HMAC-SHA256(SESSION_SIGNING_KEY) -> base64url(payload).sig
   │ 6. Inserts (jti, expires_at) into `auth_handoff_nonces`
   │ 7. Returns { redirectPath: "/api/auth/handoff?token=...", targetHost }
   ▼
[Browser navigates to Learning Worker: GET /api/auth/handoff?token=...]
   │ 8. Verifies HMAC-SHA256 signature & exp <= 30s
   │ 9. Atomically consumes `jti` (UPDATE ... WHERE consumed_at IS NULL; rejects replays)
   │ 10. Verifies `sessions` row for (uid, sid_hash) is still active & not expired
   │ 11. Issues a fresh session row in `sessions` for the destination subdomain and sets
   │     `Set-Cookie: __Host-vdm_session=<new_sid>; Path=/; HttpOnly; Secure; SameSite=Strict`
   │ 12. 302 Redirect -> sanitized `next` path (e.g. `/c/sat-math/skill/U4.S2`)
   ▼
[User lands authenticated on Learning Site]
```

#### Security Requirements
- **Strict Host & Path Allowlist:** `dest` must match an exact static allowlist of the two production hosts (`practice.vebertdoesmath.com` or `learning.vebertdoesmath.com`). `next` must start with `/` and must **not** start with `//` or contain scheme delimiters.
- **No Raw Credentials in Query Strings:** The token contains only `jti`, `uid`, `sid_hash`, `exp`, `dest`, and `next`—never the raw session ID (`sid`) or password hashes. The receiving Worker mints a fresh `sid` (stored hashed in `sessions`) for its own subdomain cookie.
- **Single-Use Replay Prevention (`0022_shared_sso_handoff.sql`):**
  ```sql
  CREATE TABLE IF NOT EXISTS auth_handoff_nonces (
    jti TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    consumed_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_auth_handoff_expires ON auth_handoff_nonces(expires_at);
  ```
  Opportunistically prune expired rows (`DELETE FROM auth_handoff_nonces WHERE expires_at < ?`) on mint so the table stays tiny.
- **Unified Logout:** Signing out on either site executes `DELETE FROM sessions WHERE user_id = ?` (or deletes the linked session family) so both subdomains terminate together.
- **Fallback When Logged Out:** If a user opens a cross-site link while unauthenticated, redirect to `/login?next=<encoded_path>` on the destination site.

#### Why Not a Shared `.vebertdoesmath.com` Cookie?
Switching to `vdm_session` with `Domain=.vebertdoesmath.com; SameSite=Lax` is simpler (no handoff endpoint), but:
1. Loses `__Host-` cookie-tossing protection across any future subdomains on `vebertdoesmath.com`.
2. Downgrades `SameSite=Strict` to `SameSite=Lax`.
3. Requires coordinated cookie-name migration across both Workers and active student sessions.

The HMAC handoff preserves both apps' hardened cookie posture and can be shipped incrementally.

### 5.3 Unified Top-Bar App Switcher
Add a lightweight, consistent app-switcher control to both headers:
- On **Practice Site:** `Learning Courses ↗` button (calls `POST /api/auth/handoff-mint` targeting `learning.vebertdoesmath.com` at `/`).
- On **Learning Site:** `Practice Bank ↗` button (calls `POST /api/auth/handoff-mint` targeting `practice.vebertdoesmath.com` at `/`).
- **Password Management:** Keep `practice.vebertdoesmath.com/change-password` as the canonical password-change route (already wired in `Math Courses/server/auth.ts`).

---

## 6. Layer 2: Taxonomy Bridge & Bidirectional Deep Linking

### 6.1 Bridge Contract (`cross-site-bridge.v1.json`)
Create a versioned, static JSON contract (validated by a Zod schema in `@vdm/contracts` and mirrored as a read-only asset in Practice Site) that maps Practice Site catalog identifiers to Learning Site canonical `conceptId`s and course routes.

```json
{
  "version": 1,
  "satMath": [
    {
      "domainCode": "A",
      "practiceSkill": "Linear equations in one variable",
      "slug": "sat-linear-eq-1v",
      "primaryCourse": "sat-math",
      "targetSkills": ["U1", "U1.S4", "U1.S6"],
      "conceptIds": [
        "alg.linear.solve_one_var",
        "alg.linear.constant_sol_count",
        "alg.linear.abs_val_eq"
      ],
      "foundationCourses": ["prealgebra", "algebra1"]
    }
  ],
  "actMath": [
    {
      "primaryCategory": "PHM-A",
      "label": "Preparing for Higher Math — Algebra",
      "slug": "act-phm-a",
      "primaryCourse": "act-math",
      "targetUnits": ["U2", "U3"],
      "conceptPrefixes": ["alg.linear.", "alg.systems.", "alg.poly.", "alg.quad.", "alg.radicals.", "alg.sequences."],
      "foundationCourses": ["algebra1"]
    }
  ]
}
```

### 6.2 Complete SAT Math Mapping Table (All 19 Official Skills — 1,931 Items)

Every SAT Math question in `sat-catalog.json` carries a domain code `d` (`A`–`D`) and an exact College Board `skill` string. All 19 skills map cleanly onto live `sat-math` curriculum skills and canonical `conceptId`s:

| Domain | Exact Practice Site `skill` String | Items | Primary `sat-math` Skills | Canonical `conceptId`s | Foundation Refresher Course(s) |
| :--- | :--- | ---: | :--- | :--- | :--- |
| **A** | `Linear equations in one variable` | 112 | `U1`, `U1.S4`, `U1.S6` | `alg.linear.solve_one_var`, `alg.linear.constant_sol_count`, `alg.linear.abs_val_eq` | `prealgebra`, `algebra1` |
| **A** | `Linear equations in two variables` | 130 | `U1.S2`, `U1.S3` | `alg.linear.slope_perp_graph`, `alg.linear.model_interpret` | `algebra1` |
| **A** | `Linear functions` | 171 | `U1.S2`, `U1.S3`, `U5` | `alg.linear.slope_perp_graph`, `alg.linear.model_interpret`, `fn.notation.eval_compose` | `algebra1` |
| **A** | `Linear inequalities in one or two variables` | 78 | `U1.S5`, `U2.S4` | `alg.linear.ineq_2d_region`, `alg.systems.ineq_feasible` | `algebra1` |
| **A** | `Systems of two linear equations in two variables` | 126 | `U2`, `U2.S2`, `U2.S3`, `U2.S5` | `alg.systems.linear_solve`, `alg.systems.word_models`, `alg.systems.constant_sol_count` | `algebra1` |
| **B** | `Equivalent expressions` | 117 | `U3`, `U3.S2`, `U3.S3`, `U3.S5`, `U3.S7` | `alg.poly.ops_factoring`, `alg.poly.equivalent_identities`, `fn.exp.laws_rational`, `alg.linear.literal_formulas.isolate`, `alg.rational.division_holes` | `algebra1` |
| **B** | `Nonlinear equations in one variable and systems of equations in two variables` | 166 | `U3.S4`, `U4`, `U4.S3`, `U4.S4`, `U4.S5`, `U4.S8` | `alg.radicals.equations_extraneous`, `alg.quad.solve_roots`, `alg.quad.vieta_symmetry`, `alg.quad.discriminant_params`, `alg.systems.nonlinear_tangency`, `alg.quad.integer_structure_sub` | `algebra1` |
| **B** | `Nonlinear functions` | 260 | `U3.S6`, `U4.S2`, `U5`, `U5.S2`, `U5.S3`, `U5.S4`, `U5.S5`, `U5.S6` | `alg.poly.zeros_remainder`, `alg.quad.forms_vertex`, `fn.notation.eval_compose`, `fn.transform.shifts_scale`, `fn.exp.growth_decay`, `fn.exp.period_rewrites`, `fn.exp.shifted_asymptote`, `alg.quad_exp.context_domain` | `algebra1` |
| **C** | `Ratios, rates, proportional relationships, and units` | 93 | `U6`, `U6.S2`, `U6.S5` | `ratio.proportion.scale`, `ratio.rates.units.power`, `ratio.rates.density_speed` | `prealgebra` |
| **C** | `Percentages` | 84 | `U6.S3`, `U6.S4` | `ratio.percent.change`, `ratio.percent.chains` | `prealgebra` |
| **C** | `One-variable data: Distributions and measures of center and spread` | 84 | `U7`, `U7.S2` | `stats.center.mean_median_freq`, `stats.spread.sd_box_outliers` | `prealgebra`, `algebra1` |
| **C** | `Two-variable data: Models and scatterplots` | 71 | `U7` (scatter/regression skill) | `stats.bivar.scatter_residuals` | `algebra1` |
| **C** | `Probability and conditional probability` | 49 | `U7.S4` | `stats.prob.two_way_conditional` | `prealgebra` |
| **C** | `Inference from sample statistics and margin of error` | 28 | `U7.S5` | `stats.inf.sampling_moe_scope` | — |
| **C** | `Evaluating statistical claims: Observational studies and experiments` | 12 | `U7.S5` | `stats.inf.sampling_moe_scope` | — |
| **D** | `Lines, angles, and triangles` | 102 | `U8`, `U8.S2` | `geo.angles.parallel_triangles`, `geo.triangles.similarity_area` | `geometry` |
| **D** | `Right triangles and trigonometry` | 70 | `U8.S3`, `U8.S4`, `U8.S5` | `geo.triangles.pythag_special`, `trig.right.cofunction`, `trig.unit_circle.radians` | `geometry` |
| **D** | `Circles` | 68 | `U9`, `U9.S2` | `geo.circles.equation_general`, `geo.circles.arc_sector_angles` | `geometry` |
| **D** | `Area and volume` | 110 | `U9.S3` | `geo.solids.volume_sa_scaling` | `prealgebra`, `geometry` |

*Note on SAT Reading & Writing (1,866 items):* Because Learning Site is currently Math-only, SAT R&W items do not display a "Study in Learning Site" button until/unless an R&W cartridge exists.

### 6.3 Complete ACT Math Mapping Table (All 6 Reporting Categories — 783 Items)

In `act-catalog.json`, all 783 ACT Math items currently have `skill: "Unclassified"`, but every item is tagged with an official `primaryCategory` and `estimatedBand` (`1`: 262 items, `2`: 259 items, `3`: 262 items).

| Practice `primaryCategory` | Items | Primary `act-math` Units | Canonical `conceptId` Prefixes | Foundation Refresher Course(s) |
| :--- | ---: | :--- | :--- | :--- |
| `PHM-N` (Number & Quantity) | 70 | `U1`, `U3.S7`, `U6.S4` | `num.exponents.radicals`, `num.complex.ops`, `vec.matrix` | `prealgebra`, `algebra1` |
| `PHM-A` (Algebra) | 113 | `U2`, `U3` | `alg.linear.*`, `alg.systems.*`, `alg.poly.*`, `alg.quad.*`, `alg.radicals.*`, `alg.sequences.*` | `algebra1` |
| `PHM-F` (Functions) | 110 | `U4` | `fn.notation.*`, `fn.inverse`, `fn.graph_reading`, `fn.exp.*`, `fn.asymptote.piecewise`, `fn.log` | `algebra1` |
| `PHM-G` (Geometry) | 111 | `U5`, `U6` | `geo.*`, `trig.general`, `trig.graphs` | `geometry` |
| `PHM-S` (Statistics & Probability) | 81 | `U7` | `stats.center_spread_normal`, `stats.bivar.*`, `stats.inf.*`, `stats.prob.*`, `stats.counting.*` | `prealgebra`, `algebra1` |
| `IES` (Integrating Essential Skills) | 298 | `U1`, `U5.S5`, `U8` | `num.fractions.decimals`, `ratio.*`, `geo.area.composite`, `act.integrated.chains` | `prealgebra` |

*Future Upgrade Path:* Once ACT Math items receive granular skill tags (replacing `"Unclassified"`), the same bridge JSON adds an optional `actMathSkills` array that overrides the `primaryCategory` fallback with 1-to-1 `act-math` skill deep links.

### 6.4 Band-Aware Deep-Link Routing Rules
- **Practice → Learning (`Study this concept`):**
  - Default target path on Learning Site: `/c/sat-math/skill/<firstMappedSkill>?from=practice&band=<1-7>&skill=<slug>` (or `/c/act-math/unit/<unit>?from=practice&band=<1-3>&cat=<primaryCategory>`).
  - **Foundation Refresher Suggestion:** When the student missed a **low-band** item (SAT `band` 1–3 or ACT `estimatedBand` 1), Learning's landing banner displays a secondary chip: *"Need a ground-up refresher first? Review in Prealgebra / Algebra 1 / Geometry"*, resolved automatically via `concept-id-taxonomy.md`'s prefix-matching rule (base 3-segment ID matches exact ID first, 4-segment `.depth` sub-IDs second).
- **Learning → Practice (`Practice on real SAT/ACT items`):**
  - Available on `sat-math` and `act-math` skill/unit completion cards and mastery review screens.
  - Target path on Practice Site: `/?launch=targeted&exam=sat&skill=<slug>&bands=<min>-<max>&count=10` (for ACT: `/?launch=targeted&exam=act&category=<primaryCategory>&bands=<1-3>&count=10`).
  - Band defaults scale with the student's Learning `mastery_stage`:
    - Stage 1 (Developing) → SAT bands `2–4` / ACT band `1–2`
    - Stage 2 (Proficient) → SAT bands `4–6` / ACT band `2–3`
    - Stage 3 (Verified Mastered) → SAT bands `5–7` / ACT band `3`
  - Practice Site's launcher pre-populates the session builder with unseen questions first (excluding recently answered IDs from `session_question_attempts` once v35 is live).

---

## 7. Layer 3: Bidirectional Mastery Signals (Unlocked by Practice v35)

### 7.1 Why Practice v35 (`0021_practice_durable_history.sql`) Is the Inflection Point
Before v35, Practice Site's completed history lives inside a compressed JSON blob in `progress_cloud` (capped at 80 sessions). Learning Site cannot efficiently query per-skill accuracy from compressed blobs. Once v35 writes normalized rows to `student_skill_rollups` and `session_question_attempts`, Learning Site's Worker can read Practice performance in a single indexed SQL query (`WHERE user_id = ?`) inside its existing `/api/bootstrap` handler.

### 7.2 Schema Alignment Check for `V35_SPEC.md`
To make `student_skill_rollups` directly consumable by Learning Site without fragile string parsing:
- Ensure `student_skill_rollups` indexes `(user_id, exam, section)` and stores the canonical `skill_key` matching `sat-catalog.json`'s `skill` string (for SAT) and `primaryCategory` (for ACT, until ACT skills are classified).
- Include `last_practiced_at` and `band_stats_json` (per-band attempts/correct) so Learning can distinguish between missing band-2 fundamentals vs. band-7 Module 2 stretch problems.

### 7.3 Practice → Learning: Priority Flagging Without Inflating Mastery
When Learning loads a student's `sat-math` or `act-math` dashboard:
1. Query `student_skill_rollups` for the current `user_id` and `exam`.
2. Map each Practice row through `cross-site-bridge.v1.json` to Learning `conceptId`s.
3. Flag a Learning skill as **"Priority from Practice Site"** when:
   - `attempts >= 3` AND `correct / attempts < 0.65`, **OR**
   - `missed_questions >= 2` within the last 14 days on bands `<= 5` (SAT) / `<= 2` (ACT).
4. **Effect on FSRS:** Never alter `mastery_stage` upward, never credit `unitGating.conceptGraphUnlockPct`, and never corrupt FSRS `stability`/`difficulty` math directly from Practice hits. Instead, surface a dedicated **"Recommended from Practice"** queue chip at the top of the student's Daily Review / Dashboard so the student can immediately drill the exact concept in Learning.

### 7.4 Learning → Practice: Tutor-Guided & Self-Guided Practice Sets
- **Student Self-Launch:** From any mastered or recently studied `sat-math`/`act-math` skill, students launch an untimed or timed 8–12 question Practice set filtered by the mapped skill and band range.
- **Tutor Assignment Bridge:** From Learning's Mentor View, a tutor seeing high FSRS `lapses` or repeated `c`/`r` error codes on a concept can click **"Assign real Practice set"**, which navigates (via SSO handoff) to Practice Site's Assignment Builder pre-filtered to that exact skill and difficulty band to save a fixed `practice_assignments` row.

---

## 8. Layer 4: Shared Student Context (Accommodations, Goals & Official Scores)

All three shared-context features use existing tables in `vebert-practice-auth`—requiring **zero** new tables:

### 8.1 Extended Time Accommodations (`learning_user_accommodations`)
- **Source of Truth:** `learning_user_accommodations` (`user_id`, `time_multiplier` in `{1, 1.5, 2}`, `updated_by`, `updated_at`).
- **Integration:** Practice Site reads `time_multiplier` during `/api/bootstrap` and automatically scales SAT/ACT timed-section clocks (e.g., 35 min SAT Math module → 52.5 min at `1.5x`, 70 min at `2x`; 60 min ACT Math → 90 min / 120 min) with a clear `1.5x Time` / `2x Time` badge in the timer bar.
- **Staff Editing:** Tutors/admins can update `time_multiplier` from either Staff UI; both write to the same row in `learning_user_accommodations`.

### 8.2 Target Scores & Test Dates (`learning_course_goals`)
- **Source of Truth:** `learning_course_goals` (`user_id`, `course_id` in `{'sat-math', 'act-math'}`, `target_score`, `test_date`).
- **Integration:** Practice Site's Growth & Scores view reads the student's `sat-math` / `act-math` goal row to render a consistent target line on score-trend charts and a test-day countdown badge. Editing the goal on either site updates the same `learning_course_goals` row.

### 8.3 Official & Reported Score Context (Read-Only in Learning)
- **Source of Truth:** Practice Site's `staff_bluebook_scores`, `staff_external_results`, and `student_external_submissions`.
- **Integration:** Learning Site's `sat-math` and `act-math` dashboards (and Mentor View) may display the student's latest verified official/Bluebook Math score as a **read-only benchmark card** labeled *"Official / Reported Score (from Practice Site)"*.
- **Hard Rule:** Learning Site never writes to these tables and never mixes them into Learning's internal mock/diagnostic score calculations.

---

## 9. Layer 5: Unified Tutor & Staff Cockpit

### 9.1 The Tutor Workflow Problem Solved
Currently, preparing for a 1-on-1 tutoring session requires opening two tabs, signing in twice, and mentally stitching together Practice Site test results with Learning Site FSRS progress.

### 9.2 Read-Only Cross-Site Student Summary API
Expose a staff-only endpoint (`GET /api/staff/student/:userId/ecosystem-summary`, requiring `effectiveRole` in `['admin', 'tutor']`) on either or both Workers that executes a single batched D1 read (`env.DB.batch([...])`):
1. **Identity & Context:** `users` (display name, last active), `learning_user_accommodations` (`time_multiplier`), `learning_course_goals` (`target_score`, `test_date`).
2. **Practice Snapshot:** Latest official scores (`staff_bluebook_scores` / `staff_external_results`), active `practice_assignments` count & overdue flags, and top 5 weakest skills from v35 `student_skill_rollups`.
3. **Learning Snapshot:** `learning_concept_mastery` summary (Stage 0–3 counts, overdue FSRS reviews, top lapsed concepts), recent `learning_assessment_attempts` error-code breakdown (`c|a|r|t`), active `learning_unit_overrides`, and open `learning_problem_reports`.
4. **Separated Notes Panels:**
   - **Private Tutor Notes (`staff_student_notes`):** Rendered inside an amber/locked *"Private — Staff Only"* drawer. Never queried by student routes.
   - **Student Mentor Notes (`learning_mentor_notes`):** Rendered inside a clearly labeled *"Visible to Student (Monday Morning Notes)"* panel.

### 9.3 Cross-Site Quick Actions for Tutors
From a student's unified Staff card, a tutor can jump directly (via SSO handoff) to:
- Assign a targeted Practice Site question set (`practice_assignments`) for a lapsed Learning `conceptId`.
- Unlock/lock a Learning unit (`learning_unit_overrides`) based on a Practice Site diagnostic.
- Review an open `learning_problem_reports` item via `?review=SKILL:SEED`.

---

## 10. Phased Implementation Roadmap & Verification Checklists

### Phase 0: Migration Governance & Schema Prep (Prerequisite)
- [ ] Renumber `Website Files/V35_SPEC.md` migration from `0019_durable_history.sql` to `0021_practice_durable_history.sql`.
- [ ] Update Practice Site's Mac GUI Deployer pinned migration list to recognize `0019` and `0020` (Learning) as valid existing shared-DB migrations without warning or re-running.
- [ ] Confirm `student_skill_rollups` stores exact `sat-catalog.json` `skill` strings and `act-catalog.json` `primaryCategory` codes.

### Phase 1: Seamless Handoff & Shared Context (Lowest Risk, Immediate Value)
- [ ] Add `0022_shared_sso_handoff.sql` (`auth_handoff_nonces`).
- [ ] Implement `POST /api/auth/handoff-mint` and `GET /api/auth/handoff` on both Workers using shared `SESSION_SIGNING_KEY` and strict host/path allowlists.
- [ ] Add the top-bar app switcher (`Learning Courses ↗` / `Practice Bank ↗`) to both UIs.
- [ ] Wire Practice Site to read `learning_user_accommodations` (`time_multiplier`) for timed tests and `learning_course_goals` (`target_score`, `test_date`) for the Growth dashboard.
- **Verification:** Confirm `__Host-vdm_session` remains `HttpOnly; Secure; SameSite=Strict`; test token replay rejection, 30s expiration, protocol-relative open-redirect rejection, and cross-site logout termination.

### Phase 2: Taxonomy Bridge & Bidirectional Deep Links
- [ ] Author and validate `cross-site-bridge.v1.json` covering all 19 SAT Math skills and all 6 ACT Math `primaryCategory` codes.
- [ ] Add **"Study this concept"** buttons on Practice Site missed-question cards and session topic summaries (with band-aware Foundation refresher hints for SAT bands 1–3 / ACT band 1).
- [ ] Add **"Practice on real SAT/ACT items"** launcher links on Learning Site `sat-math` / `act-math` skill completion and mastery screens, plus `?launch=targeted&...` query handling in Practice Site.
- **Verification:** Automated test verifying every `conceptId` and `skillId` in `cross-site-bridge.v1.json` resolves to a real entry in `courses/sat-math/curriculum.ts` or `courses/act-math/curriculum.ts` (`npm run typecheck && npx vitest run`).

### Phase 3: v35 Rollup Intelligence (Post-v35 Launch)
- [ ] Piggyback a read of `student_skill_rollups` into Learning Site's `/api/bootstrap` for `sat-math` and `act-math`.
- [ ] Surface **"Priority from Practice Site"** badges and a recommended review chip on Learning dashboards without mutating `mastery_stage` or `unitGating.conceptGraphUnlockPct`.
- [ ] Exclude recently answered `session_question_attempts` IDs when launching targeted Practice sets from Learning.
- **Verification:** Confirm D1 query count per bootstrap stays bounded (`env.DB.batch`); verify Practice hits never unlock gated Learning units.

### Phase 4: Unified Tutor & Staff Cockpit
- [ ] Implement staff-only `GET /api/staff/student/:userId/ecosystem-summary` using a single `env.DB.batch([...])` call.
- [ ] Add read-only official score context (`staff_bluebook_scores`, `staff_external_results`) to Learning's SAT/ACT Mentor View.
- [ ] Add one-click **"Assign real Practice set"** from Learning Mentor View → Practice Assignment Builder.
- **Verification:** Role-guard test confirming student sessions receive `403` on staff endpoints and zero `staff_student_notes` rows ever appear in student payloads.

---

## 11. Risk Matrix & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| :--- | :--- | :--- | :--- |
| **D1 migration number collision** (`0019` in `V35_SPEC.md` vs. Learning `0019`/`0020`) | Certain if unfixed | High | Renumber Practice v35 to `0021_practice_durable_history.sql` in Phase 0; enforce monotonic shared registry. |
| **Concept ID drift** breaking deep links as cartridges evolve | Medium | Medium | Validate `cross-site-bridge.v1.json` in Learning's Vitest suite against `courses/*/curriculum.ts` and `ConceptIdSchema`. |
| **Private tutor note leakage** into student-facing Mentor Notes | Low | Critical | Keep `staff_student_notes` and `learning_mentor_notes` in separate tables, separate API fields, and role-tested endpoints. |
| **SSO open-redirect or token replay** | Low | High | Strict host/path allowlist, 30s TTL, HMAC-SHA256 verification, and atomic single-use `jti` consumption in D1. |
| **D1 free-tier read spike** from cross-site dashboards | Medium | Medium | Batch all cross-site reads inside existing `/api/bootstrap` calls; query indexed `student_skill_rollups`, never `progress_cloud` blobs. |
| **ACT skill granularity gap** (`skill: "Unclassified"`) | Current state | Low | Map ACT at `primaryCategory` level immediately; add optional `actMathSkills` override layer once ACT items are classified. |
