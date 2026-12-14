PRAGMA foreign_keys = ON;

-- Strictly additive Learning Platform tables appended after Practice Site migrations 0001-0018.
-- Never alters or drops existing Practice Site tables (users, sessions, login_attempts, etc.).
-- All timestamps use Unix epoch milliseconds (INTEGER).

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

-- 3. Monday Morning Mentor Notes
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
