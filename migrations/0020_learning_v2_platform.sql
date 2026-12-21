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
  -- v2.0.4 optional fields: sp (spiral-tail item), tr ('c'|'s' core/stretch tier), st (diagnostic stage 1|2), mr (marked for review)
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

-- 5. Staff-set accommodations (platform-wide, one row per student; v2.0.4 section 4.L)
CREATE TABLE IF NOT EXISTS learning_user_accommodations (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  time_multiplier REAL NOT NULL DEFAULT 1 CHECK (time_multiplier IN (1, 1.5, 2)),
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL
);

-- 6. Per-course goals for test-prep courses (v2.0.4 section 4.J): target score, test date, self-reported score.
-- Score ranges are validated per course in Zod (SAT 200-800, ACT 1-36), not in SQL.
CREATE TABLE IF NOT EXISTS learning_course_goals (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  target_score INTEGER,
  test_date TEXT,
  self_score INTEGER,
  self_score_at INTEGER,
  self_domain_bars_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);
