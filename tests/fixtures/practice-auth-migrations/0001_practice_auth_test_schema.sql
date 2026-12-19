-- TEST-ONLY schema for the Practice Site tables the Learning Worker reads (users, sessions, login_attempts).
-- Derived from Practice Site migrations 0001_accounts.sql, 0002_tutor_accounts.sql and
-- 0008_email_first_onboarding.sql, keeping only the columns `server/worker.ts` uses.
-- Applied ONLY to the throwaway local D1 created by Vitest. Never run this against any real database:
-- the live `vebert-practice-auth` already has these tables and they must never be altered.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_iterations INTEGER NOT NULL,
  must_change_password INTEGER NOT NULL DEFAULT 1,
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER,
  staff_role TEXT NOT NULL DEFAULT '' CHECK (staff_role IN ('', 'tutor')),
  login_email TEXT COLLATE NOCASE,
  activated_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_single_administrator ON users(role) WHERE role='admin';
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_login_email ON users(login_email) WHERE login_email IS NOT NULL;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  throttle_key TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  last_failure_at INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);
