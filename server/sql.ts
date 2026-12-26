/**
 * Every SQL statement that touches the v2 tables (`0020_learning_v2_platform.sql`), in one place so
 * `tests/worker/query-plan.test.ts` can run `EXPLAIN QUERY PLAN` on each and fail on any full-table SCAN.
 * Every read has an explicit LIMIT and an indexed predicate.
 */
export const V2_SQL = {
  bootstrapOverrides: `SELECT unit_id, override_state, reason, updated_by, updated_at
     FROM learning_unit_overrides
     WHERE user_id = ? AND course_id = ?
     LIMIT 200`,
  bootstrapConcepts: `SELECT concept_id, stability, difficulty, reps, lapses, mastery_stage, proficient_at, verified_at,
            last_review_at, due_at, last_course_id, last_skill_id, updated_at
     FROM learning_concept_mastery
     WHERE user_id = ?
     ORDER BY concept_id
     LIMIT 1000`,
  bootstrapUsedChallenges: `SELECT DISTINCT assessment_id
     FROM learning_assessment_attempts
     WHERE user_id = ? AND course_id = ? AND mode = 'challenge'
     LIMIT 200`,
  bootstrapAttempts: `SELECT id, assessment_id, form, mode, pct, passed_gate, created_at
     FROM learning_assessment_attempts
     WHERE user_id = ? AND course_id = ?
     ORDER BY created_at DESC
     LIMIT 200`,
  conceptUpsert: `INSERT INTO learning_concept_mastery
       (user_id, concept_id, stability, difficulty, reps, lapses, mastery_stage, proficient_at, verified_at,
        last_review_at, due_at, last_course_id, last_skill_id, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, concept_id) DO UPDATE SET
       stability = excluded.stability,
       difficulty = excluded.difficulty,
       reps = excluded.reps,
       lapses = excluded.lapses,
       mastery_stage = excluded.mastery_stage,
       proficient_at = excluded.proficient_at,
       verified_at = excluded.verified_at,
       last_review_at = excluded.last_review_at,
       due_at = excluded.due_at,
       last_course_id = excluded.last_course_id,
       last_skill_id = excluded.last_skill_id,
       updated_at = excluded.updated_at
     WHERE learning_concept_mastery.last_review_at IS NULL
        OR (excluded.last_review_at IS NOT NULL AND excluded.last_review_at >= learning_concept_mastery.last_review_at)`,
  attemptInsert: `INSERT OR IGNORE INTO learning_assessment_attempts
       (id, user_id, course_id, assessment_id, form, mode, score, total, pct, passed_gate, elapsed_ms, time_mult, items_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  attemptOwner: `SELECT user_id, pct, created_at FROM learning_assessment_attempts WHERE id = ? LIMIT 1`,
  attemptForAudit: `SELECT items_json FROM learning_assessment_attempts WHERE id = ? AND user_id = ? LIMIT 1`,
  attemptAuditUpdate: `UPDATE learning_assessment_attempts SET items_json = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
  reportInsert: `INSERT INTO learning_problem_reports
       (id, user_id, course_id, skill_id, seed, surface, student_input, expected_answer, note, app_version, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`,
  /** Staff problem-report queue: newest first per status (index on status, created_at); `rowid` orders reports saved in the same millisecond. Users joined by primary key. */
  reportsByStatus: `SELECT r.id, r.user_id, r.course_id, r.skill_id, r.seed, r.surface, r.student_input, r.expected_answer, r.note,
            r.app_version, r.status, r.created_at, r.updated_at, u.display_name, u.username
     FROM learning_problem_reports r
     JOIN users u ON u.id = r.user_id
     WHERE r.status = ?
     ORDER BY r.created_at DESC, r.rowid DESC
     LIMIT 100`,
  reportStatusUpdate: `UPDATE learning_problem_reports SET status = ?, updated_at = ? WHERE id = ?`,
  staffAttempts: `SELECT id, assessment_id, form, mode, score, total, pct, passed_gate, elapsed_ms, time_mult, items_json, created_at, updated_at
     FROM learning_assessment_attempts
     WHERE user_id = ? AND course_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
  overridesForStudent: `SELECT unit_id, override_state, reason, updated_by, updated_at
     FROM learning_unit_overrides
     WHERE user_id = ? AND course_id = ?
     LIMIT 200`,
  overrideUpsert: `INSERT INTO learning_unit_overrides (user_id, course_id, unit_id, override_state, reason, updated_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, course_id, unit_id) DO UPDATE SET
       override_state = excluded.override_state,
       reason = excluded.reason,
       updated_by = excluded.updated_by,
       updated_at = excluded.updated_at`,
  overrideDelete: `DELETE FROM learning_unit_overrides WHERE user_id = ? AND course_id = ? AND unit_id = ?`,
  /** v2.0.4: bootstrap reads (primary-key lookups). */
  bootstrapGoals: `SELECT target_score, test_date, self_score, self_score_at, self_domain_bars_json
     FROM learning_course_goals WHERE user_id = ? AND course_id = ? LIMIT 1`,
  bootstrapAccommodations: `SELECT time_multiplier FROM learning_user_accommodations WHERE user_id = ? LIMIT 1`,
  goalsUpsert: `INSERT INTO learning_course_goals
       (user_id, course_id, target_score, test_date, self_score, self_score_at, self_domain_bars_json, updated_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, course_id) DO UPDATE SET
       target_score = excluded.target_score,
       test_date = excluded.test_date,
       self_score = excluded.self_score,
       self_score_at = excluded.self_score_at,
       self_domain_bars_json = excluded.self_domain_bars_json,
       updated_by = excluded.updated_by,
       updated_at = excluded.updated_at`,
  accommodationUpsert: `INSERT INTO learning_user_accommodations (user_id, time_multiplier, updated_by, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       time_multiplier = excluded.time_multiplier,
       updated_by = excluded.updated_by,
       updated_at = excluded.updated_at`,
  /**
   * One row per student, course and unit check with the failed tries, best score and whether it is passed. A Test-Out
   * counts only as a pass. Binds a JSON array of user ids, then the course id twice ('' for every course). The newest
   * tutor clear is one event row per check, read by primary key; `device = 'Tutor'` is a value no student event can carry.
   */
  unitCheckStatus: `SELECT a.user_id, a.course_id, a.assessment_id,
            SUM(CASE WHEN a.mode = 'standard' AND a.passed_gate = 0 AND a.pct < 0.8 THEN 1 ELSE 0 END) AS failed_tries,
            MAX(CASE WHEN a.passed_gate = 1 OR (a.mode = 'standard' AND a.pct >= 0.8) THEN 1 ELSE 0 END) AS passed,
            MAX(CASE WHEN a.mode = 'standard' THEN a.pct END) AS best_pct,
            MAX(CASE WHEN a.mode = 'standard' AND a.passed_gate = 0 AND a.pct < 0.8 THEN a.created_at END) AS last_failed_at,
            (SELECT e.created_at FROM learning_events e
              WHERE e.id = 'gate_stuck_clear:' || a.user_id || ':' || a.course_id || ':' || a.assessment_id AND e.device = 'Tutor') AS cleared_at
     FROM json_each(?) ids
     CROSS JOIN learning_assessment_attempts a ON a.user_id = ids.value
     WHERE (? = '' OR a.course_id = ?) AND a.assessment_id GLOB 'U[0-9]*' AND a.mode IN ('standard', 'challenge')
     GROUP BY a.user_id, a.course_id, a.assessment_id
     ORDER BY last_failed_at DESC
     LIMIT 5000`,
  /** A tutor clears a "stuck" alert: one row per check, moved forward each time. */
  stuckAlertClear: `INSERT INTO learning_events
       (id, user_id, course_id, device, event_type, sub_skill, meta_json, created_at)
     VALUES (?, ?, ?, 'Tutor', 'Pin', ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       user_id = excluded.user_id,
       course_id = excluded.course_id,
       device = excluded.device,
       event_type = excluded.event_type,
       sub_skill = excluded.sub_skill,
       meta_json = excluded.meta_json,
       created_at = excluded.created_at`,
  challengeDelete: `DELETE FROM learning_assessment_attempts
     WHERE user_id = ? AND course_id = ? AND mode = 'challenge' AND assessment_id = ?`
} as const;

/**
 * Written explanations (`0021_written_explanations.sql`). Never batch these with other statements: until the owner
 * applies `0021`, a missing table would make the whole batch fail.
 */
const EXPLANATION_STAFF_SELECT = `SELECT e.*, u.display_name, u.username, t.display_name AS tutor_name,
            p.mode AS p_mode, p.response_text AS p_text, p.tutor_score AS p_score, p.max_points AS p_max,
            p.tutor_comment AS p_comment, p.tutor_scored_at AS p_scored_at, pt.display_name AS p_tutor_name
     FROM learning_written_explanations e
     CROSS JOIN users u ON u.id = e.user_id
     LEFT JOIN users t ON t.id = e.tutor_id
     LEFT JOIN learning_written_explanations p
       ON e.try_no = 2 AND p.user_id = e.user_id AND p.course_id = e.course_id AND p.unit_id = e.unit_id AND p.try_no = 1
     LEFT JOIN users pt ON pt.id = p.tutor_id
`;
export const EXPLANATION_SQL = {
  mine: `SELECT * FROM learning_written_explanations WHERE user_id = ? AND course_id = ? ORDER BY unit_id, try_no LIMIT 200`,
  tries: `SELECT * FROM learning_written_explanations WHERE user_id = ? AND course_id = ? AND unit_id = ? ORDER BY try_no LIMIT 2`,
  byId: `SELECT id, user_id, mode, max_points, tutor_scored_at FROM learning_written_explanations WHERE id = ? LIMIT 1`,
  insert: `INSERT OR IGNORE INTO learning_written_explanations
       (id, user_id, course_id, unit_id, explanation_id, version_id, try_no, mode, response_text, max_points, submitted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  selfScore: `UPDATE learning_written_explanations
     SET student_points_json = ?, student_score = ?, student_scored_at = ?
     WHERE id = ? AND user_id = ? AND tutor_scored_at IS NULL`,
  tutorScore: `UPDATE learning_written_explanations
     SET tutor_points_json = ?, tutor_score = ?, max_points = ?, tutor_comment = ?, seen_on_paper = ?, tutor_id = ?,
         tutor_scored_at = ?, tutor_status = 'scored'
     WHERE id = ?`,
  staffWaiting: `${EXPLANATION_STAFF_SELECT}     WHERE e.tutor_status = 'pending' AND (? = '' OR e.course_id = ?)
       AND u.disabled = 0 AND u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'
     ORDER BY e.submitted_at ASC
     LIMIT 100`,
  staffScored: `${EXPLANATION_STAFF_SELECT}     WHERE e.tutor_status = 'scored' AND (? = '' OR e.course_id = ?)
       AND u.disabled = 0 AND u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'
     ORDER BY e.tutor_scored_at DESC
     LIMIT 100`,
  staffForStudent: `${EXPLANATION_STAFF_SELECT}     WHERE e.user_id = ? AND e.course_id = ?
     ORDER BY e.unit_id, e.try_no
     LIMIT 200`
} as const;

/** A student is stuck after the first try plus two failed retakes (every course's `tutorAlertAfterFailedRetakes`). */
export const STUCK_FAILED_TRIES = 3;

export type V2SqlName = keyof typeof V2_SQL;

/** v1 statements reused by v2 routes (tables from `0019`). */
export const V1_SQL = {
  courseState: "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1",
  activeMentorNote: `SELECT id, course_id, note_text, created_at
       FROM learning_mentor_notes
       WHERE user_id = ? AND (course_id = ? OR course_id = 'ALL') AND active = 1 AND dismissed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
  backupState: `INSERT OR REPLACE INTO learning_course_state_backup (user_id, course_id, state_json, meta_json, revision, updated_at)
       SELECT user_id, course_id, state_json, meta_json, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ? AND course_id = ? AND revision = ?`,
  updateState: `UPDATE learning_course_state
       SET state_json = ?, meta_json = ?, revision = ?, updated_at = ?
       WHERE user_id = ? AND course_id = ? AND revision = ?`,
  insertState: `INSERT OR IGNORE INTO learning_course_state (user_id, course_id, state_json, meta_json, revision, updated_at)
       VALUES (?, ?, ?, ?, 1, ?)`,
  insertEvent: `INSERT OR IGNORE INTO learning_events
       (id, user_id, course_id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
} as const;
