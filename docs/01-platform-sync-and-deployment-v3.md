# Platform Auth, Cloudflare Worker/D1 Sync & Deployment Spec (`01-platform-cloudflare-auth-and-sync.md`)

**Version:** 4.2 *(Exact Practice Site Auth, D1 Schema Parity, Consolidated Sync & Staff/Admin Workspaces — Verified Against `server/worker.js`, `server/analytics.js`, and `pages-bridge/_worker.js`)*
**Platform:** Vebert Does Math — Learning (`math-courses` repository)
**Domain:** `https://learning.vebertdoesmath.com`
**Hosting & Backend:** GitHub (`math-courses`) -> Cloudflare Worker with Static Assets (`vebert-learning`), bound to the existing `vebert-practice-auth` D1 database (`DB`) shared with `https://practice.vebertdoesmath.com` (`vebert-sat-act-private`).
**Scope:** Shared `/core/platform-sync.js`, Cloudflare Worker (`server/worker.js`), byte-for-byte Practice Site `users`/`sessions`/`login_attempts` auth compatibility, account-scoped `localStorage`, optimistic revision-based D1 cloud sync, 5 explicit telemetry triggers, role-based Mentor/Tutor access (`role === 'admin' || staff_role === 'tutor'`), additive D1 migration `0019_learning_platform.sql`, offline PWA Service Worker contract, and Prealgebra dual-track policy.
**Depends On:** `00-platform-core-spec.md` (v1.3.2)

---

## 1. Architectural Shift: Adapting the Existing Practice Site

Instead of Google Apps Script (`Code.gs`), 6-tab Google Sheets, `?sync=` credential URLs, Crockford Base32 Sync Codes, and local Mentor PINs, `learning.vebertdoesmath.com` adapts the proven Cloudflare Worker + D1 architecture from `practice.vebertdoesmath.com`:

| Layer | Retired (v3.1 Google Sheets) | Adopted (v4.1 Cloudflare Worker / D1) |
| --- | --- | --- |
| **Hosting** | GitHub Pages (`/math-courses/`) | GitHub repo (`math-courses`) deployed via **Cloudflare Workers with Static Assets** at `learning.vebertdoesmath.com` |
| **Identity & Login** | Local first-name prompt / `?sync=&learner=` | Existing D1 `vebert-practice-auth` `users` & `sessions` tables (email or legacy username + PBKDF2-SHA256 password, HMAC-SHA256 signed `__Host-vdm_session` cookie via shared `SESSION_SIGNING_KEY`) |
| **Mentor / Answer Key Security** | Device-local SHA-256 PIN (`pinMode`) | Real D1 roles (`effectiveRole(row) = row.staff_role === 'tutor' ? 'tutor' : row.role`; `tutor` / `admin` automatically unlock Mentor View, Forms B/C, Answer Keys, and student roster; `student` gets `403` on staff/admin APIs) |
| **Cross-Device Sync** | Manual Sync Codes + Apps Script 15s cold-start polling | Automatic user-scoped revision-based cloud sync (`learning_course_state`) modeled on the Practice Site's `progress_cloud` / `cloud-sync.js`, plus offline retry queue (`vdm_queue_*`) |
| **Tracking & Dashboards** | 6-tab Google Sheet (`RawLog` A1:N1) | Additive D1 tables `learning_events` + `learning_mentor_notes` keyed by `user_id REFERENCES users(id) ON DELETE CASCADE` |
| **Offline Local Backup** | Base32 Sync Code + `.json` export | User-scoped `localStorage` cache + `.json` export/import backup (zero external CDNs, full offline PWA support) |
| **Prealgebra Policy** | Single site migration | **Dual-Track:** Leave the existing standalone Prealgebra GitHub Pages repo untouched (sisters stay uninterrupted); add `courses/prealgebra/` as a cartridge inside `math-courses` for `learning.vebertdoesmath.com` students |

---

## 2. Exact Practice Site Auth & Session Contract (Byte-for-Byte Compatibility)

`vebert-learning`'s `server/worker.js` MUST match `practice.vebertdoesmath.com`'s exact D1 schema, password derivation, and signed session cookie format so existing student, tutor, and admin credentials work on day one with zero changes to the live Practice Site:

### A. Existing D1 Tables Read/Written (Never Alter These Schemas)
- **`users`**: `id TEXT PRIMARY KEY`, `username TEXT NOT NULL COLLATE NOCASE UNIQUE`, `display_name TEXT NOT NULL`, `role TEXT NOT NULL CHECK (role IN ('admin', 'student'))`, `staff_role TEXT NOT NULL DEFAULT '' CHECK (staff_role IN ('', 'tutor'))`, `password_salt TEXT NOT NULL`, `password_hash TEXT NOT NULL`, `password_iterations INTEGER NOT NULL`, `must_change_password INTEGER NOT NULL DEFAULT 1`, `disabled INTEGER NOT NULL DEFAULT 0`, `created_at INTEGER NOT NULL`, `last_login_at INTEGER`, `login_email TEXT`, `activated_at INTEGER`, `recovery_email TEXT`, `email_verified_at INTEGER`, `first_name TEXT`, `last_name TEXT`, `notify_homework INTEGER`.
- **`sessions`**: `token_hash TEXT PRIMARY KEY`, `user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `created_at INTEGER NOT NULL`, `expires_at INTEGER NOT NULL`.
- **`login_attempts`**: `throttle_key TEXT PRIMARY KEY`, `failures INTEGER NOT NULL DEFAULT 0`, `last_failure_at INTEGER NOT NULL`, `locked_until INTEGER NOT NULL DEFAULT 0`.

### B. Exact Crypto, Cookie & Role Helpers
- **Base64URL (`b64` / `unb64`):** URL-safe Base64 (`+`->`-`, `/`->`_`, padding `=` stripped).
- **`sha256(value)`:** `b64(SHA-256(UTF8(value)))` — produces a 43-character URL-safe Base64 digest.
- **Password Hashing (PBKDF2-SHA256):** `HASH_ITERATIONS = 100_000` (Cloudflare Workers limit). `derivePassword(password, salt, iterations)` imports raw UTF-8 password, runs PBKDF2 / SHA-256 with `salt: unb64(salt)` and 256 derived bits, returns `b64(bytes)`. Compare with constant-time `safeCompare(actual, row.password_hash)`.
- **Effective Role & Inactivity Rules:**
  - `effectiveRole(row) = row.staff_role === 'tutor' ? 'tutor' : row.role` -> `'admin' | 'tutor' | 'student'`.
  - `staff` check = `!!user && !user.mustChangePassword && (user.role === 'admin' || user.role === 'tutor')`.
  - `inactiveStudent(row, now)` = `row.role === 'student' && row.staff_role !== 'tutor'` AND `now - Number(row.last_login_at ?? row.activityAt ?? row.created_at) >= 90 * 24 * 60 * 60 * 1000` (90 days).
- **Login Lookup & Throttling:**
  - Normalize identifier: lowercase trimmed username (`/^[a-z][a-z0-9._-]{2,31}$/`) OR email.
  - Query: `SELECT * FROM users WHERE login_email=? OR (login_email IS NULL AND username=?) LIMIT 1`.
  - Throttle key: `sha256('login:' + (CF-Connecting-IP || 'local') + ':' + username)` in `login_attempts` (5 failures within 15 min -> 15-min lock, HTTP `429`).
  - Reject `row.login_email && row.activated_at === null` (`403` pending invitation), `row.disabled || inactiveStudent(row)` (`403` inactive), and `must_change_password === 1` (direct user to change password on `https://practice.vebertdoesmath.com/change-password`).
- **Signed Cookie (`__Host-vdm_session`):**
  - **Important Host-Only Note:** Because Practice Site uses the `__Host-` cookie prefix (`__Host-vdm_session=...; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=...`), browsers strictly scope it to the exact subdomain (no `Domain=` attribute is allowed). Students sign in once on `learning.vebertdoesmath.com` with their existing Practice Site email/username and password (supporting `rememberMe: true` for 7 days, or 24-hour default), and both sites share the same D1 `sessions` table and `SESSION_SIGNING_KEY` secret.
  - **Token Format:** `v1.<b64(JSON.stringify(payload))>.<b64(HMAC-SHA256(SESSION_SIGNING_KEY, 'v1.' + encoded))>`.
  - **Payload:** `{ v: 1, sid: sessionId, id: user.id, username: user.username, displayName: user.displayName, role: user.role, mustChangePassword: !!user.mustChangePassword, activityAt, iat: now, exp: now + seconds * 1000, ...(rememberMe ? { rememberMe: true } : {}) }`.
  - **Session Storage:** `sessions.token_hash = sha256(sessionId)` (always hash the 43-char `sid`, never the full signed cookie). Support silent renewal when `< 6h` remain (or `< 24h` for `rememberMe`), and verify against D1 on every `/api/*` request.
- **Security Headers & CSRF:**
  - Enforce `validOrigin(request)` (`request.headers.get('origin') === new URL(request.url).origin`) on all `POST` and `PUT` API calls.
  - CSP allows `frame-src https://www.desmos.com` (and `https://challenges.cloudflare.com` on login if Turnstile is configured).
  - **Turnstile (Optional in Local Dev):** If `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are configured in production, verify `turnstileToken` on `/api/auth/login` (add `learning.vebertdoesmath.com` to the Cloudflare Turnstile widget's allowed hostnames); if unset in local `wrangler dev`, skip Turnstile cleanly so local testing works without external keys.

---

## 3. Additive D1 Migration (`migrations/0019_learning_platform.sql`)

Strictly additive (appended after the Practice Site's `0001`–`0018` migration chain). Never modify or drop existing Practice Site tables. All foreign keys reference `users(id) ON DELETE CASCADE` and timestamps use Unix epoch milliseconds (`INTEGER`) matching the Practice Site's existing conventions:

```sql
PRAGMA foreign_keys = ON;

-- 1. User-scoped course state snapshot (optimistic revision sync + 1-deep backup)
CREATE TABLE IF NOT EXISTS learning_course_state (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  state_json TEXT NOT NULL DEFAULT '{}',
  meta_json TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS learning_course_state_backup (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  state_json TEXT NOT NULL DEFAULT '{}',
  meta_json TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

-- 2. Append-only telemetry log for the 5 explicit learning triggers
CREATE TABLE IF NOT EXISTS learning_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  device TEXT NOT NULL,               -- 'Desktop' | 'Phone'
  event_type TEXT NOT NULL,           -- 'Lesson' | 'Practice' | 'Drill' | 'Pin' | 'Test'
  sub_skill TEXT NOT NULL DEFAULT '',
  reps INTEGER NOT NULL DEFAULT 0,
  accuracy REAL,                      -- 0.0..1.0 or NULL
  top_misconception TEXT NOT NULL DEFAULT '',
  review_link TEXT NOT NULL DEFAULT '',
  elapsed_ms INTEGER NOT NULL DEFAULT 0,
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_learning_events_user_course_time
  ON learning_events (user_id, course_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_events_pins
  ON learning_events (user_id, course_id, event_type, created_at DESC);

-- 3. Monday Morning Mentor Notes (replaces Google Sheet 'Mentor Notes' tab)
CREATE TABLE IF NOT EXISTS learning_mentor_notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL DEFAULT 'ALL', -- course slug or 'ALL'
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  note_text TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  dismissed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_learning_notes_user_active
  ON learning_mentor_notes (user_id, active, created_at DESC);
```

---

## 4. User-Scoped Local Storage & Revision Sync (`core/platform-sync.js`)

Adapts the Practice Site's `account-bootstrap.js` and `cloud-sync.js` isolation rules so two students sharing one computer never inherit each other's progress:

1. **Storage Keys:**
   - `vdm_global_v1`: `{ "theme": "light" }` (locked Light Mode default; explicit toggle only; zero hardcoded learner names).
   - `vdm_state_<courseId>_acct_<userId>_v1`: Full learner state (`skills`, `dailyLog`, `pins`, `tests`, `inProgress`, `seenBankIds`) + `_sync: { revision, updatedAt, dirty }`.
   - `vdm_meta_<courseId>_acct_<userId>_v1`: `{ currentUnit, weeklyGoal, onboardingDone, scratchpadOpen }`.
   - `vdm_queue_<courseId>_acct_<userId>_v1`: Offline retry queue (capped at 200 events) for `learning_events` when offline on mobile `drill.html`.
   - On sign-out, clear active session state in memory; never merge guest/unassigned storage silently into a signed-in user.

2. **Worker API Endpoints (`server/worker.js`):**
   - `GET /api/auth/me` — Fresh D1 session check (with silent cookie renewal inside the 6h/24h window); returns `{ authenticated: true, user: { id, username, displayName, role, mustChangePassword }, turnstileSiteKey }` or `{ authenticated: false, turnstileSiteKey }`.
   - `POST /api/auth/login` — Validates credentials against `users` + `login_attempts`, inserts into `sessions`, sets `__Host-vdm_session` cookie (supports `rememberMe: true`).
   - `POST /api/auth/logout` — Deletes `sessions` row by `sha256(sid)` and clears `__Host-vdm_session` (`Max-Age=0`).
   - `GET /api/learning/state?course=<courseId>` — Returns `{ state, meta, revision, updatedAt, mentorNote }` for the signed-in user.
   - `PUT /api/learning/state` — Accepts `{ courseId, state, meta, baseRevision }`. Executes atomic `env.DB.batch()` (archives prior snapshot into `learning_course_state_backup`, updates `learning_course_state` only when `revision = baseRevision`). If stale (`409`), returns the current server snapshot so `platform-sync.js` runs monotonic merge (higher status, higher reps, union of pins, `dailyLog`, and `tests`) and retries once cleanly.
   - `POST /api/learning/events` — Batch-inserts queued `learning_events` (idempotent via `INSERT OR IGNORE` on client-generated `eventId`, capped at `200` events/batch, `meta_json <= 4096` bytes, validated `reviewLink`).
   - `POST /api/learning/sync` — Consolidated sync endpoint combining state save/conflict check and event batch ingestion in a single round-trip.
   - `POST /api/learning/notes/:id/dismiss` — Marks a Monday Morning Note dismissed (`dismissed_at = Date.now()`).
   - **Auth Cache Policy:** Routine read-only learner `GET` routes may reuse a 60-second per-isolate `authCache` (`AUTH_CACHE_MAX_ENTRIES = 512`). `/api/auth/me`, `/api/staff/*`, `/api/admin/*`, and all non-`GET` write endpoints **always** verify directly against D1.
   - **Staff / Tutor Endpoints (`staff === true`, i.e., `role === 'admin' || staff_role === 'tutor'` and `!mustChangePassword`; `403` for students; `assertTargetStudent()` blocks non-admin tutors from modifying non-student accounts):**
     - `GET /api/staff/learning/roster?course=<courseId>` — Lists students (`WHERE role='student' AND COALESCE(staff_role,'')!='tutor'`) with last sync time, 7-day active days, current skill, unresolved pins, and Tune-Up Radar count.
     - `GET /api/staff/learning/student/:userId?course=<courseId>` — Returns full student state, meta, and recent `learning_events` to power `students.html` and Mentor View (B11 15-Min Agenda, B13 Portfolio Sheet, `?review=` Call Pen).
     - `PUT /api/staff/learning/student/:userId/goal` — Updates `weeklyGoal` or resolves a pin (revision-checked).
     - `POST /api/staff/learning/notes` — Creates/deactivates a Monday Morning Note for a student.
     - `POST /api/staff/learning/portfolio` — Saves proctored paper Final / Portfolio domain scores into the student's `tests["FINAL-PORTFOLIO"]`.
   - **Admin-Only Endpoints (`role === 'admin'` and `!mustChangePassword`; `403` for students and tutors):**
     - `GET /api/admin/usage` — Powered by `server/analytics.js` (read-only Cloudflare GraphQL Analytics client comparing Worker requests and D1 rows read/written against daily UTC free-tier limits; cached 10 minutes per isolate; never writes to D1 or exposes API tokens).

---

## 5. The 5 Explicit Telemetry Triggers (Preserved Verbatim)

`Sync.enqueue()` fires on the exact 5 milestone triggers (never spamming per keystroke), flushing to `POST /api/learning/events` and syncing the state snapshot to `PUT /api/learning/state`:

| # | `eventType` | Exact Trigger Condition | Key Payload Fields |
| --- | --- | --- | --- |
| **1** | `"Lesson"` | Learner clicks **"Mark Lesson Complete"** (or completes the Inline Check). | `subSkill`, `reps: 0`, `elapsedMs` |
| **2** | `"Practice"` | Every **5 completed practice reps** on desktop **OR** immediately when a skill reaches **Mastered** (`status === 3`). | `subSkill`, `reps`, `accuracy`, `topMisconception`, `elapsedMs` |
| **3** | `"Drill"` | Completing a mobile drill set or 60-second sprint on `drill.html`. | `subSkill`, `reps`, `accuracy`, `topMisconception`, `elapsedMs`, `meta: { mode }` |
| **4** | `"Pin"` | Clicking **Pin for Check-In** on any lesson, micro-lab, practice item, or mobile drill (with optional 1-line note). | `subSkill`, `topMisconception`, `reviewLink` (`?review=SKILL:SEED&m=...&note=...`) |
| **5** | `"Test"` | Submitting an interactive **Form A** Practice Check **OR** Tutor saving a proctored paper score. | `subSkill: assessmentId + "-" + form`, `reps`, `accuracy`, `elapsedMs`, `meta: { score, total, domains }` |

- **Flush-Before-Pull & Offline Resilience:** On `drill.html` reconnect (`online` / `visibilitychange`), flush `vdm_queue_*` via `POST /api/learning/events` and sync dirty state via `PUT /api/learning/state` before pulling remote updates, with graceful silent offline fallback when disconnected.
- **No-Polling Policy:** Consistent with the Practice Site's architecture, avoid background polling timers; sync only on boot, milestone triggers, `visibilitychange`, `online`, and explicit manual **"Sync Now"**.

---

## 6. Shared UI & Cross-Site Integration

- **Workspace Header Alignment:** Practice-aligned two-row header: Row 1 holds brand lockup, **Practice Site ↗** (`https://practice.vebertdoesmath.com`), and a single `<details class="workspace-account-menu">` dropdown (`<Display Name> ▾` housing Switch Course, Staff/Admin links to `students.html` and `admin.html`, Theme toggle, Account settings, and Sign Out — zero `Export .json`/`Import .json` buttons or noisy sync pills in the top nav).
- **Standalone Staff & Admin Pages:**
  - `students.html` (`core/students.js`): Dedicated Staff/Tutor workspace for reviewing synced student progress, resolving pins, setting weekly goals, and posting Monday Morning Notes across courses.
  - `admin.html` (`core/admin.js`): Dedicated Admin-only Cloudflare Usage & Platform Health dashboard powered by `GET /api/admin/usage`.
- **Cloudflare Pages Custom-Domain Bridge (`pages-bridge/`):** `pages-bridge/_worker.js` and `_routes.json` route incoming custom CNAME requests directly to the `math-courses` Worker via the `MATH_COURSES` Service Binding, preserving URL, `Origin`, `Cookies`, and `CF-Connecting-IP` (returning `502` on upstream failure).
- **Smart Desktop "Install Phone Drills" QR:** Encodes plain `https://learning.vebertdoesmath.com/courses/<slug>/drill.html` (no private tokens or `?sync=` secrets in QR codes—students sign in once on their phone with their normal account and stay signed in via `__Host-vdm_session` cookie).
- **Check-In Review Overlay (`?review=`):** Unchanged deterministic URL format (`?review=<SKILL>:<SEED>&m=<desktop|mobile>[&v=<variant>][&ans=<encoded>][&note=<encoded>]`) with transparent `<canvas>` Call Pen.
- **Monday Morning Note Banner:** Rendered above Today's Session strictly via `element.textContent = mentorNote.note_text` (zero `innerHTML`, hidden during assessments and `@media print`).

---

## 7. Course-Scoped Service Worker, `.assetsignore` & Deployment QA Gate

- **Relative Paths Preserved:** Keep strictly relative paths (`./` and `../../core/`) for all static cartridge assets so local dev and `learning.vebertdoesmath.com` work identically.
- **`.assetsignore` (Mandatory at Repo Root):** Exclude `server/`, `migrations/`, `docs/`, `pages-bridge/`, `wrangler.toml`, `.dev.vars`, `AGENTS.md`, and `core/test-core.js` so server code and docs are never uploaded to public Cloudflare Static Assets.
- **`_headers` (Security & Cache-Control):** Enforces `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS, strict CSP (`default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://www.desmos.com https://challenges.cloudflare.com; frame-ancestors 'none'`), `Cache-Control: no-cache` on `/`, `/*.html`, `/courses/*/*.html`, `/site-config.js`, and `/courses/*/service-worker.js`, `max-age=3600, must-revalidate` on `/core/*.js`, `/core/*.css`, `/courses/*/*.js`, and `immutable` on `/core/assets/katex/*` and `/core/vendor/*`.
- **Service Worker (`courses/<slug>/service-worker.js`):**
  - Precaches `../../core/*` + local cartridge files (including local KaTeX `0.16.27` + `mhchem` + QR SVG).
  - **Core Asset Version Parity (`SiteConfig.coreAssetVersion`):** Every mutable `../../core/*.{css,js}` URL in `index.html`, `drill.html`, and `service-worker.js` `PRECACHE_URLS` (and `./core/*.{css,js}` in root `index.html`, `students.html`, `admin.html`) MUST append `?v=<coreAssetVersion>` verbatim so offline subresource cache lookups match 1:1 (enforced by `core/test-core.js` Assertion 8).
  - **Strictly network-only (never cache):** `/api/*` and cross-origin requests (`desmos.com`, `challenges.cloudflare.com`).
  - Navigation requests use `{ ignoreSearch: true }` so `?review=` resolves cleanly offline.
- **Deployment QA Gate (6 Checks):**
  1. **Existing Login Works:** Sign in at `learning.vebertdoesmath.com` using an existing `practice.vebertdoesmath.com` student account (both `login_email` and legacy `username`); verify `GET /api/auth/me` returns the user profile and zero Practice tables are altered.
  2. **Role Isolation (`staff_role` Check):** Verify a student account (`role='student'`, `staff_role=''`) receives `403` on `/api/staff/*` and cannot unlock Forms B/C or Answer Keys; verify both `admin` (`role='admin'`) and `tutor` (`role='student'`, `staff_role='tutor'`) unlock Mentor View and the student roster.
  3. **Shared-Computer Isolation:** Sign out Student A, sign in as Student B in the same browser; verify Student A's `localStorage` state never leaks into Student B's session.
  4. **Cross-Device Revision Sync:** Complete 5 reps + 1 Pin on Desktop, open `drill.html` on Phone signed into the same account; verify progress and Leitner boxes sync via D1.
  5. **Offline Airplane Mode + Reconnect:** Complete a mobile drill offline, reconnect, verify `vdm_queue_*` flushes cleanly to `learning_events` and state merges without duplicate rows or sync loops.
  6. **Prealgebra Isolation:** Confirm the legacy Prealgebra GitHub Pages site remains untouched and unaffected while `courses/prealgebra/` runs cleanly on `learning.vebertdoesmath.com`.
