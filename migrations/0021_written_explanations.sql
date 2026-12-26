-- migrations/0021_written_explanations.sql
-- Strictly additive v2 table for unit-end Written Explanations ("Explain it").
-- Never alters Practice Site tables (0001-0018), v1 learning tables (0019), or existing 0020 tables.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS learning_written_explanations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  explanation_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('typed', 'paper')),
  response_text TEXT NOT NULL DEFAULT '',
  revision_text TEXT,
  revision_count INTEGER NOT NULL DEFAULT 0 CHECK (revision_count IN (0, 1)),
  max_points INTEGER NOT NULL DEFAULT 2 CHECK (max_points >= 1 AND max_points <= 20),
  student_points_json TEXT,
  student_score INTEGER,
  student_scored_at INTEGER,
  tutor_points_json TEXT,
  tutor_score INTEGER,
  tutor_comment TEXT NOT NULL DEFAULT '',
  seen_on_paper INTEGER NOT NULL DEFAULT 0 CHECK (seen_on_paper IN (0, 1)),
  tutor_scored_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  tutor_scored_at INTEGER,
  tutor_status TEXT NOT NULL DEFAULT 'pending' CHECK (tutor_status IN ('pending', 'scored')),
  submitted_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (user_id, course_id, unit_id)
);

CREATE INDEX IF NOT EXISTS idx_written_explanations_user_course
  ON learning_written_explanations (user_id, course_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_written_explanations_tutor_queue
  ON learning_written_explanations (tutor_status, updated_at DESC);
