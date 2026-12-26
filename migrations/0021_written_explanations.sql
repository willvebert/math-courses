-- migrations/0021_written_explanations.sql
-- Strictly additive: one new table for the "Explain it" written answers. No existing table is changed.
-- Owner-run with `wrangler d1 execute --file`. Until it is applied, every course still loads; only this feature waits.

PRAGMA foreign_keys = ON;

-- One row per answer: try_no 1 is the first answer, 2 is the one revision. Each keeps its own scores and dates.
CREATE TABLE IF NOT EXISTS learning_written_explanations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  explanation_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  try_no INTEGER NOT NULL CHECK (try_no IN (1, 2)),
  mode TEXT NOT NULL CHECK (mode IN ('typed', 'paper')),
  response_text TEXT NOT NULL DEFAULT '',
  max_points INTEGER NOT NULL CHECK (max_points BETWEEN 1 AND 20),
  student_points_json TEXT,
  student_score INTEGER,
  student_scored_at INTEGER,
  tutor_points_json TEXT,
  tutor_score INTEGER,
  tutor_comment TEXT NOT NULL DEFAULT '',
  seen_on_paper INTEGER NOT NULL DEFAULT 0 CHECK (seen_on_paper IN (0, 1)),
  tutor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  tutor_scored_at INTEGER,
  tutor_status TEXT NOT NULL DEFAULT 'pending' CHECK (tutor_status IN ('pending', 'scored')),
  submitted_at INTEGER NOT NULL,
  UNIQUE (user_id, course_id, unit_id, try_no)
);

-- The tutor's list: waiting answers oldest first, scored answers newest first.
CREATE INDEX IF NOT EXISTS idx_written_explanations_waiting
  ON learning_written_explanations (tutor_status, submitted_at);

CREATE INDEX IF NOT EXISTS idx_written_explanations_scored
  ON learning_written_explanations (tutor_status, tutor_scored_at DESC);
