/**
 * Staff / Tutor endpoints (`role === 'admin' || staff_role === 'tutor'`). v1 handlers are ported unchanged;
 * v2 adds unit overrides and Test-Out resets. Every target goes through `assertTargetStudent()`.
 */
import {
  ClearOverrideRequestSchema,
  ExplanationTutorStatusSchema,
  ReportStatusSchema,
  ResetChallengeRequestSchema,
  SetOverrideRequestSchema,
  StaffPutGoalsRequestSchema,
  StaffSetAccommodationRequestSchema,
  TutorScoreExplanationRequestSchema,
  UpdateReportRequestSchema,
  type StaffReport,
  type StaffWrittenExplanation
} from "@vdm/contracts";
import { assertTargetStudent, effectiveRole, inactiveStudent } from "../auth.ts";
import { randomId } from "../crypto.ts";
import type { Env, Row } from "../env.ts";
import { VALID_COURSE_ID, invalidOrigin, isObject, isObjectLike, jsonResponse, readJsonBody, renewHeaders, safeJsonParse, validOrigin, zodMessage } from "../http.ts";
import { STUCK_FAILED_TRIES, V1_SQL, V2_SQL } from "../sql.ts";
import type { Authed } from "./learning.ts";
import { explanationFromRow, goalsFromRow } from "./v2.ts";

// Zero-D1-cost in-memory tune-up interval lookup (matches CourseConfig.features.spiral.intervalsDays max)
const COURSE_TUNEUP_DAYS: Record<string, number> = { "sat-math": 7, "act-math": 7 };

type AnyObj = Record<string, unknown>;

/** One unit check's standing. A stuck alert ends with a pass, or when a tutor clears it, until the next failed try. */
export function unitCheckFromRow(r: Row) {
  const failedTries = Number(r.failed_tries) || 0;
  const passed = Number(r.passed) === 1;
  const lastFailedAt = r.last_failed_at ? Number(r.last_failed_at) : null;
  const clearedAt = r.cleared_at ? Number(r.cleared_at) : null;
  return {
    courseId: String(r.course_id),
    assessmentId: String(r.assessment_id),
    failedTries,
    passed,
    bestPct: r.best_pct === null || r.best_pct === undefined ? null : Number(r.best_pct),
    lastFailedAt,
    stuck: !passed && failedTries >= STUCK_FAILED_TRIES && (clearedAt === null || (lastFailedAt ?? 0) > clearedAt)
  };
}

export function computeRosterSummary(state: AnyObj, meta: AnyObj, nowMs: number, courseId: string) {
  const skills = state && isObject(state.skills) ? (state.skills as Record<string, unknown>) : {};
  const pins = Array.isArray(state && state.pins) ? (state.pins as unknown[]) : [];
  const dailyLog = state && isObject(state.dailyLog) ? (state.dailyLog as Record<string, AnyObj | undefined>) : {};

  let activeDays7 = 0;
  for (let d = 0; d < 7; d++) {
    const key = new Date(nowMs - d * 86400000).toISOString().slice(0, 10);
    const entry = dailyLog[key];
    if (entry && (Number(entry.reps || 0) > 0 || Number(entry.minutes || 0) > 0 || Number(entry.lessons || 0) > 0)) activeDays7++;
  }

  const unresolvedPins = pins.filter((p) => isObject(p) && !p.resolved).length;

  let currentSkill = "";
  let latestSeen = 0;
  let tuneUpCount = 0;
  let masteredCount = 0;
  const tuneUpThresholdMs = (COURSE_TUNEUP_DAYS[courseId] || 14) * 86400000;
  for (const [skillId, raw] of Object.entries(skills)) {
    if (!isObject(raw)) continue;
    const s = raw;
    if (s.status === 3) {
      masteredCount++;
      if (s.lastSeen && nowMs - Number(s.lastSeen) >= tuneUpThresholdMs) tuneUpCount++;
    }
    if (s.lastSeen && Number(s.lastSeen) > latestSeen) {
      latestSeen = Number(s.lastSeen);
      currentSkill = skillId;
    }
  }

  return {
    currentUnit: (meta && (meta.currentUnit as string)) || "",
    weeklyGoal: (meta && (meta.weeklyGoal as string)) || "",
    weeklyGoalUpdatedAt: Number(meta && meta.weeklyGoalUpdatedAt) || null,
    currentSkill,
    activeDays7,
    unresolvedPins,
    masteredCount,
    tuneUpCount
  };
}

export async function handleStaffRoster(request: Request, env: Env, auth: Authed): Promise<Response> {
  const url = new URL(request.url);
  const rawCourse = String(url.searchParams.get("course") || "").trim();
  const isAllCourses = !rawCourse || rawCourse.toLowerCase() === "all";
  if (!isAllCourses && !VALID_COURSE_ID.test(rawCourse)) return jsonResponse({ error: "Invalid course parameter." }, 400, env);
  const includeAll = isAllCourses || url.searchParams.get("includeAll") === "1";

  const now = Date.now();
  const disabledFilter = includeAll ? "" : " AND u.disabled = 0";
  let res: D1Result<Row>;
  if (isAllCourses) {
    res = await env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.login_email, u.disabled,
              u.activated_at, u.created_at, u.last_login_at,
              s.course_id AS active_course_id, s.state_json, s.meta_json, s.revision, s.updated_at, x.time_multiplier
       FROM users u
       LEFT JOIN learning_user_accommodations x ON x.user_id = u.id
       LEFT JOIN learning_course_state s
         ON s.user_id = u.id
        AND s.updated_at = (
          SELECT MAX(s2.updated_at) FROM learning_course_state s2 WHERE s2.user_id = u.id
        )
       WHERE u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'${disabledFilter}
       ORDER BY COALESCE(s.updated_at, u.last_login_at, u.created_at, 0) DESC, u.display_name COLLATE NOCASE ASC
       LIMIT 250`
    ).all<Row>();
  } else {
    res = await env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.login_email, u.disabled,
              u.activated_at, u.created_at, u.last_login_at,
              s.course_id AS active_course_id, s.state_json, s.meta_json, s.revision, s.updated_at, x.time_multiplier
       FROM users u
       LEFT JOIN learning_user_accommodations x ON x.user_id = u.id
       LEFT JOIN learning_course_state s
         ON s.user_id = u.id AND s.course_id = ?
       WHERE u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'${disabledFilter}
       ORDER BY COALESCE(s.updated_at, u.last_login_at, u.created_at, 0) DESC, u.display_name COLLATE NOCASE ASC
       LIMIT 250`
    )
      .bind(rawCourse)
      .all<Row>();
  }

  const rows = res && Array.isArray(res.results) ? res.results : [];
  const checksByUser = new Map<unknown, ReturnType<typeof unitCheckFromRow>[]>();
  if (rows.length > 0) {
    const ids = JSON.stringify([...new Set(rows.map((r) => r.id))]);
    const checks = await env.DB.prepare(V2_SQL.unitCheckStatus).bind(ids, ...(isAllCourses ? ["", ""] : [rawCourse, rawCourse])).all<Row>();
    for (const row of checks.results ?? []) {
      const check = unitCheckFromRow(row);
      if (check.passed || check.failedTries === 0) continue;
      checksByUser.set(row.user_id, [...(checksByUser.get(row.user_id) ?? []), check]);
    }
  }
  const seenUsers = new Set<unknown>();
  const students: AnyObj[] = [];
  for (const r of rows) {
    if (seenUsers.has(r.id)) continue;
    seenUsers.add(r.id);
    const state = r.state_json ? safeJsonParse<AnyObj>(r.state_json, {}) : {};
    const meta = r.meta_json ? safeJsonParse<AnyObj>(r.meta_json, {}) : {};
    const activeCid = (r.active_course_id as string) || (isAllCourses ? "" : rawCourse);
    const summary = computeRosterSummary(state, meta, now, activeCid);
    const lastLoginAt = r.last_login_at ? Number(r.last_login_at) : null;
    const lastSyncAt = r.updated_at ? Number(r.updated_at) : null;
    const lastActivityAt = Math.max(lastSyncAt || 0, lastLoginAt || 0) || null;
    students.push({
      userId: r.id,
      username: r.username,
      displayName: r.display_name,
      loginEmail: r.login_email || "",
      disabled: Number(r.disabled) === 1,
      pendingActivation: Boolean(r.login_email && r.activated_at === null),
      expired: inactiveStudent({ role: "student", staff_role: "", last_login_at: lastLoginAt, created_at: r.created_at }, now),
      createdAt: r.created_at ? Number(r.created_at) : null,
      lastLoginAt,
      lastSyncAt,
      lastActivityAt,
      activeCourseId: activeCid,
      revision: r.revision ? Number(r.revision) : 0,
      ...summary,
      timeMultiplier: Number(r.time_multiplier) || 1,
      failedChecks: checksByUser.get(r.id) ?? []
    });
  }
  return jsonResponse({ user: auth.user, courseId: isAllCourses ? "all" : rawCourse, students }, 200, env, renewHeaders(auth));
}

export async function handleStaffStudentSnapshot(request: Request, env: Env, auth: Authed, targetUserId: string): Promise<Response> {
  const rawCourse = String(new URL(request.url).searchParams.get("course") || "").trim();
  if (rawCourse && !VALID_COURSE_ID.test(rawCourse)) return jsonResponse({ error: "Invalid course parameter." }, 400, env);

  const [studentBatch, coursesBatch, accomBatch] = await env.DB.batch<Row>([
    env.DB.prepare(
      `SELECT id, username, display_name, login_email, role, staff_role,
              disabled, activated_at, created_at, last_login_at
       FROM users WHERE id = ? LIMIT 1`
    ).bind(targetUserId),
    env.DB.prepare(
      `SELECT course_id, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ?
       ORDER BY updated_at DESC
       LIMIT 100`
    ).bind(targetUserId),
    env.DB.prepare(V2_SQL.bootstrapAccommodations).bind(targetUserId)
  ]);

  const studentRow = studentBatch?.results?.[0] ?? null;
  if (!studentRow) return jsonResponse({ error: "Student not found." }, 404, env);
  if (effectiveRole(studentRow) !== "student" && auth.user.role !== "admin") {
    return jsonResponse({ error: "Cannot access non-student accounts." }, 403, env);
  }

  const syncedCourses = (coursesBatch?.results ?? []).map((c) => ({
    courseId: String(c.course_id),
    revision: Number(c.revision) || 0,
    updatedAt: Number(c.updated_at) || 0
  }));
  const effectiveCourseId = rawCourse || (syncedCourses[0] ? syncedCourses[0].courseId : "");
  const now = Date.now();

  let stateRow: Row | null = null;
  let events: AnyObj[] = [];
  let notes: Row[] = [];
  let unitOverrides: AnyObj[] = [];
  let attempts: AnyObj[] = [];
  let unitChecks: AnyObj[] = [];
  let goals: AnyObj | null = null;
  let writtenExplanations: AnyObj[] = [];

  if (effectiveCourseId) {
    const [stateBatch, eventsRes, notesRes, overridesRes, attemptsRes, checksRes, goalsRes, explRes] = await env.DB.batch<Row>([
      env.DB.prepare(V1_SQL.courseState).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(
        `SELECT id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at
         FROM learning_events
         WHERE user_id = ? AND course_id = ?
         ORDER BY created_at DESC LIMIT 50`
      ).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(
        `SELECT id, course_id, note_text, active, dismissed_at, created_at
         FROM learning_mentor_notes
         WHERE user_id = ? AND (course_id = ? OR course_id = 'ALL')
         ORDER BY created_at DESC LIMIT 10`
      ).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(V2_SQL.overridesForStudent).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(V2_SQL.staffAttempts).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(V2_SQL.unitCheckStatus).bind(JSON.stringify([targetUserId]), effectiveCourseId, effectiveCourseId),
      env.DB.prepare(V2_SQL.bootstrapGoals).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(V2_SQL.bootstrapExplanations).bind(targetUserId, effectiveCourseId)
    ]);
    goals = goalsRes?.results?.[0] ? goalsFromRow(goalsRes.results[0]) : null;
    writtenExplanations = (explRes?.results ?? []).map(explanationFromRow);
    stateRow = stateBatch?.results?.[0] ?? null;
    events = (eventsRes?.results ?? []).map((e) => ({ ...e, meta: safeJsonParse(e.meta_json, {}) }));
    notes = notesRes?.results ?? [];
    unitOverrides = (overridesRes?.results ?? []).map((r) => ({
      unitId: r.unit_id,
      state: r.override_state,
      reason: r.reason ?? "",
      updatedBy: r.updated_by ?? null,
      updatedAt: Number(r.updated_at)
    }));
    unitChecks = (checksRes?.results ?? []).map(unitCheckFromRow);
    attempts = (attemptsRes?.results ?? []).map((r) => ({
      id: r.id,
      assessmentId: r.assessment_id,
      form: r.form,
      mode: r.mode,
      score: Number(r.score),
      total: Number(r.total),
      pct: Number(r.pct),
      passedGate: Number(r.passed_gate) === 1,
      elapsedMs: Number(r.elapsed_ms),
      timeMult: Number(r.time_mult) || 1,
      items: safeJsonParse(r.items_json, []),
      createdAt: Number(r.created_at),
      updatedAt: Number(r.updated_at)
    }));
  } else {
    const notesRes = await env.DB.prepare(
      `SELECT id, course_id, note_text, active, dismissed_at, created_at
       FROM learning_mentor_notes
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 10`
    )
      .bind(targetUserId)
      .all<Row>();
    notes = notesRes?.results ?? [];
  }

  return jsonResponse(
    {
      courseId: effectiveCourseId,
      syncedCourses,
      timeMultiplier: Number(accomBatch?.results?.[0]?.time_multiplier) || 1,
      student: {
        userId: studentRow.id,
        username: studentRow.username,
        displayName: studentRow.display_name,
        loginEmail: studentRow.login_email || "",
        disabled: Number(studentRow.disabled) === 1,
        pendingActivation: Boolean(studentRow.login_email && studentRow.activated_at === null),
        expired: inactiveStudent(studentRow, now),
        createdAt: studentRow.created_at ? Number(studentRow.created_at) : null,
        lastLoginAt: studentRow.last_login_at ? Number(studentRow.last_login_at) : null
      },
      state: stateRow ? safeJsonParse(stateRow.state_json, {}) : {},
      meta: stateRow ? safeJsonParse(stateRow.meta_json, {}) : {},
      revision: stateRow ? Number(stateRow.revision) : 0,
      updatedAt: stateRow ? Number(stateRow.updated_at) : 0,
      events,
      notes,
      unitOverrides,
      attempts,
      unitChecks,
      goals,
      writtenExplanations
    },
    200,
    env,
    renewHeaders(auth)
  );
}

export async function handleStaffUpdateGoal(request: Request, env: Env, auth: Authed, targetUserId: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid courseId." }, 400, env);

  const targetCheck = await assertTargetStudent(env, targetUserId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);

  const now = Date.now();
  const row = await env.DB.prepare(V1_SQL.courseState).bind(targetUserId, courseId).first<Row>();
  const currentRev = row ? Number(row.revision) : 0;
  if (body.baseRevision !== undefined && Number(body.baseRevision) !== currentRev) {
    return jsonResponse(
      { conflict: true, revision: currentRev, state: row ? safeJsonParse(row.state_json, {}) : {}, meta: row ? safeJsonParse(row.meta_json, {}) : {} },
      409,
      env
    );
  }

  const state = row ? safeJsonParse<AnyObj>(row.state_json, {}) : {};
  const meta = row ? safeJsonParse<AnyObj>(row.meta_json, {}) : {};
  if (body.weeklyGoal !== undefined) {
    meta.weeklyGoal = String(body.weeklyGoal).slice(0, 240);
    meta.weeklyGoalUpdatedAt = now;
  }
  if (body.resolvePinId && Array.isArray(state.pins)) {
    for (const pin of state.pins as unknown[]) {
      if (isObject(pin) && String(pin.id) === String(body.resolvePinId)) {
        pin.resolved = true;
        pin.resolvedAt = now;
        pin.resolvedBy = auth.user.id;
      }
    }
  }
  const stateJson = JSON.stringify(state);
  const metaJson = JSON.stringify(meta);
  const headers = renewHeaders(auth);

  if (!row) {
    const insRes = await env.DB.prepare(V1_SQL.insertState).bind(targetUserId, courseId, stateJson, metaJson, now).run();
    if (Number(insRes.meta?.changes ?? 0) === 0) return jsonResponse({ conflict: true }, 409, env, headers);
    return jsonResponse({ ok: true, revision: 1, updatedAt: now, state, meta }, 200, env, headers);
  }

  const nextRev = currentRev + 1;
  const batchRes = await env.DB.batch([
    env.DB.prepare(V1_SQL.backupState).bind(targetUserId, courseId, currentRev),
    env.DB.prepare(V1_SQL.updateState).bind(stateJson, metaJson, nextRev, now, targetUserId, courseId, currentRev)
  ]);
  if (Number(batchRes[1]?.meta?.changes ?? 0) === 0) return jsonResponse({ conflict: true }, 409, env, headers);
  return jsonResponse({ ok: true, revision: nextRev, updatedAt: now, state, meta }, 200, env, headers);
}

export async function handleStaffNotes(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  const headers = renewHeaders(auth);

  if (body.action === "deactivate" && body.noteId) {
    const noteRow = await env.DB.prepare("SELECT id, user_id, author_id FROM learning_mentor_notes WHERE id = ? LIMIT 1").bind(String(body.noteId)).first<Row>();
    if (!noteRow) return jsonResponse({ error: "Note not found." }, 404, env, headers);
    const targetCheck = await assertTargetStudent(env, String(noteRow.user_id), auth.user.role);
    if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env, headers);
    await env.DB.prepare("UPDATE learning_mentor_notes SET active = 0 WHERE id = ?").bind(String(body.noteId)).run();
    return jsonResponse({ ok: true }, 200, env, headers);
  }

  const userId = String(body.userId || "").trim();
  const courseId = String(body.courseId || "ALL").trim();
  const noteText = String(body.noteText || "").trim().slice(0, 600);
  if (!userId || !noteText) return jsonResponse({ error: "userId and noteText are required." }, 400, env);
  if (courseId !== "ALL" && !VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid courseId." }, 400, env);
  const targetCheck = await assertTargetStudent(env, userId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env, headers);

  const now = Date.now();
  const noteId = randomId(16);
  const stmts: D1PreparedStatement[] = [];
  if (body.replaceActive !== false) {
    stmts.push(env.DB.prepare("UPDATE learning_mentor_notes SET active = 0 WHERE user_id = ? AND course_id = ? AND active = 1").bind(userId, courseId));
  }
  stmts.push(
    env.DB.prepare(
      `INSERT INTO learning_mentor_notes (id, user_id, course_id, author_id, note_text, active, dismissed_at, created_at)
       VALUES (?, ?, ?, ?, ?, 1, NULL, ?)`
    ).bind(noteId, userId, courseId, auth.user.id, noteText, now)
  );
  await env.DB.batch(stmts);
  return jsonResponse({ ok: true, id: noteId, createdAt: now }, 200, env, headers);
}

export async function handleStaffPortfolio(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);

  const userId = String(body.userId || "").trim();
  const courseId = String(body.courseId || "").trim();
  if (!userId || !VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "userId and valid courseId are required." }, 400, env);
  const targetCheck = await assertTargetStudent(env, userId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);

  const assessmentKey = String(body.assessmentKey || "FINAL-PORTFOLIO").slice(0, 64);
  const score = Number(body.score);
  const total = Number(body.total);
  const domains = isObjectLike(body.domains) ? body.domains : {};
  const notes = String(body.notes || "").slice(0, 500);
  if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0) {
    return jsonResponse({ error: "Valid score and total are required." }, 400, env);
  }

  const now = Date.now();
  const row = await env.DB.prepare(V1_SQL.courseState).bind(userId, courseId).first<Row>();
  const state = row ? safeJsonParse<AnyObj>(row.state_json, {}) : {};
  const meta = row ? safeJsonParse<AnyObj>(row.meta_json, {}) : {};
  if (!isObject(state.tests)) state.tests = {};

  const record = {
    assessmentKey,
    form: String(body.form || "PROCTORED").slice(0, 24),
    score,
    total,
    accuracy: Math.max(0, Math.min(1, score / total)),
    domains,
    notes,
    proctoredBy: auth.user.displayName,
    recordedAt: now
  };
  (state.tests as AnyObj)[assessmentKey] = record;

  const stateJson = JSON.stringify(state);
  const metaJson = JSON.stringify(meta);
  const eventStmt = env.DB.prepare(
    `INSERT OR IGNORE INTO learning_events
     (id, user_id, course_id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at)
     VALUES (?, ?, ?, 'Desktop', 'Test', ?, ?, ?, '', '', 0, ?, ?)`
  ).bind(randomId(16), userId, courseId, assessmentKey, Math.round(total), record.accuracy, JSON.stringify({ score, total, domains, proctored: true }), now);

  const headers = renewHeaders(auth);
  let nextRev = 1;
  if (!row) {
    const insRes = await env.DB.prepare(V1_SQL.insertState).bind(userId, courseId, stateJson, metaJson, now).run();
    if (Number(insRes.meta?.changes ?? 0) === 0) return jsonResponse({ conflict: true, error: "Concurrent update detected. Please retry." }, 409, env, headers);
    await eventStmt.run();
  } else {
    const currentRev = Number(row.revision);
    nextRev = currentRev + 1;
    const batchRes = await env.DB.batch([
      env.DB.prepare(V1_SQL.backupState).bind(userId, courseId, currentRev),
      env.DB.prepare(V1_SQL.updateState).bind(stateJson, metaJson, nextRev, now, userId, courseId, currentRev)
    ]);
    if (Number(batchRes[1]?.meta?.changes ?? 0) === 0) return jsonResponse({ conflict: true, error: "Concurrent update detected. Please retry." }, 409, env, headers);
    await eventStmt.run();
  }
  return jsonResponse({ ok: true, revision: nextRev, record }, 200, env, headers);
}

// ---------------------------------------------------------------------------
// v2: unit overrides and Test-Out reset
// ---------------------------------------------------------------------------

export async function handleSetOverride(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = SetOverrideRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const o = parsed.data;
  const targetCheck = await assertTargetStudent(env, o.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.overrideUpsert).bind(o.studentId, o.courseId, o.unitId, o.state, o.reason, auth.user.id, now).run();
  return jsonResponse({ ok: true, unitId: o.unitId, state: o.state, updatedAt: now }, 200, env, renewHeaders(auth));
}

export async function handleClearOverride(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = ClearOverrideRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const o = parsed.data;
  const targetCheck = await assertTargetStudent(env, o.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const res = await env.DB.prepare(V2_SQL.overrideDelete).bind(o.studentId, o.courseId, o.unitId).run();
  return jsonResponse({ ok: true, removed: Number(res.meta?.changes ?? 0) }, 200, env, renewHeaders(auth));
}

/** Deletes the recorded Test-Out attempt(s) for one assessment so the student can try again. */
export async function handleResetChallenge(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = ResetChallengeRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const o = parsed.data;
  const targetCheck = await assertTargetStudent(env, o.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const res = await env.DB.prepare(V2_SQL.challengeDelete).bind(o.studentId, o.courseId, o.assessmentId).run();
  return jsonResponse({ ok: true, removed: Number(res.meta?.changes ?? 0) }, 200, env, renewHeaders(auth));
}

/** `DELETE /api/staff/learning/stuck-alert`: hides one check's stuck alert until the student fails that check again. */
export async function handleClearStuckAlert(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  // Same body as a Test-Out reset: student, course and assessment.
  const parsed = ResetChallengeRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const o = parsed.data;
  const targetCheck = await assertTargetStudent(env, o.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.stuckAlertClear)
    .bind(
      `gate_stuck_clear:${o.studentId}:${o.courseId}:${o.assessmentId}`,
      o.studentId,
      o.courseId,
      o.assessmentId,
      JSON.stringify({ reason: "gate_stuck_cleared", assessmentId: o.assessmentId, clearedBy: auth.user.id }),
      now
    )
    .run();
  return jsonResponse({ ok: true, clearedAt: now }, 200, env, renewHeaders(auth));
}

// ---------------------------------------------------------------------------
// v2: problem-report queue
// ---------------------------------------------------------------------------

/** `GET /api/staff/learning/reports?status=open|reviewed|resolved` (default open), newest 100. */
export async function handleStaffReports(request: Request, env: Env, auth: Authed): Promise<Response> {
  const raw = new URL(request.url).searchParams.get("status") || "open";
  const status = ReportStatusSchema.safeParse(raw);
  if (!status.success) return jsonResponse({ error: "Invalid status parameter." }, 400, env);
  const res = await env.DB.prepare(V2_SQL.reportsByStatus).bind(status.data).all<Row>();
  const reports: StaffReport[] = (res?.results ?? []).map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    studentName: String(r.display_name || r.username || ""),
    courseId: String(r.course_id),
    skillId: String(r.skill_id),
    seed: Number(r.seed),
    surface: String(r.surface),
    studentInput: String(r.student_input ?? ""),
    expectedAnswer: String(r.expected_answer ?? ""),
    note: String(r.note ?? ""),
    appVersion: String(r.app_version ?? ""),
    status: status.data,
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at)
  }));
  return jsonResponse({ status: status.data, reports }, 200, env, renewHeaders(auth));
}

/** `PATCH /api/staff/learning/reports/:id` with `{ status }`. */
export async function handleUpdateReport(request: Request, env: Env, auth: Authed, reportId: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = UpdateReportRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const now = Date.now();
  const res = await env.DB.prepare(V2_SQL.reportStatusUpdate).bind(parsed.data.status, now, reportId).run();
  if (Number(res.meta?.changes ?? 0) === 0) return jsonResponse({ error: "Report not found." }, 404, env);
  return jsonResponse({ ok: true, id: reportId, status: parsed.data.status, updatedAt: now }, 200, env, renewHeaders(auth));
}

// ---------------------------------------------------------------------------
// v2.0.4: staff-set goals and accommodations
// ---------------------------------------------------------------------------

/** `PUT /api/staff/learning/goals`: staff replace any student's goals row for one course. */
export async function handleStaffPutGoals(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = StaffPutGoalsRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const g = parsed.data;
  const targetCheck = await assertTargetStudent(env, g.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.goalsUpsert)
    .bind(g.studentId, g.courseId, g.targetScore, g.testDate, g.selfScore, g.selfScore === null ? null : (g.selfScoreAt ?? now), JSON.stringify(g.selfDomainBars), auth.user.id, now)
    .run();
  return jsonResponse({ ok: true, updatedAt: now }, 200, env, renewHeaders(auth));
}

/** `PUT /api/staff/learning/accommodations`: staff set a student's time multiplier (1, 1.5 or 2). */
export async function handleStaffSetAccommodation(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = StaffSetAccommodationRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const a = parsed.data;
  const targetCheck = await assertTargetStudent(env, a.studentId, auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.accommodationUpsert).bind(a.studentId, a.timeMultiplier, auth.user.id, now).run();
  return jsonResponse({ ok: true, timeMultiplier: a.timeMultiplier, updatedAt: now }, 200, env, renewHeaders(auth));
}

// ---------------------------------------------------------------------------
// Written explanations ("Explain it") tutor scoring queue
// ---------------------------------------------------------------------------

/** `GET /api/staff/learning/explanations?status=pending|scored` (default pending), newest 100. */
export async function handleStaffExplanations(request: Request, env: Env, auth: Authed): Promise<Response> {
  const raw = new URL(request.url).searchParams.get("status") || "pending";
  const status = ExplanationTutorStatusSchema.safeParse(raw);
  if (!status.success) return jsonResponse({ error: "Invalid status parameter." }, 400, env);
  const res = await env.DB.prepare(V2_SQL.staffExplanationsByStatus).bind(status.data).all<Row>();
  const explanations: StaffWrittenExplanation[] = (res?.results ?? []).map((r) => ({
    ...explanationFromRow(r),
    userId: String(r.user_id),
    studentName: String(r.display_name || r.username || "")
  }));
  return jsonResponse({ status: status.data, explanations }, 200, env, renewHeaders(auth));
}

/** `PATCH /api/staff/learning/explanations/:id`: tutor/admin scores a student's written explanation. */
export async function handleTutorScoreExplanation(request: Request, env: Env, auth: Authed, explanationId: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(explanationId)) return jsonResponse({ error: "Invalid explanation id." }, 400, env);
  const parsed = TutorScoreExplanationRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const row = await env.DB.prepare(V2_SQL.explanationById).bind(explanationId).first<Row>();
  if (!row) return jsonResponse({ error: "Explanation not found." }, 404, env);
  const targetCheck = await assertTargetStudent(env, String(row.user_id), auth.user.role);
  if (!targetCheck.ok) return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  const maxPoints = Number(row.max_points) || 2;
  const total = Object.values(parsed.data.points).reduce((s, n) => s + n, 0);
  if (total > maxPoints) return jsonResponse({ error: `Score cannot exceed ${maxPoints}.` }, 400, env);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.staffExplanationScore)
    .bind(JSON.stringify(parsed.data.points), total, parsed.data.comment.trim(), parsed.data.seenOnPaper ? 1 : 0, auth.user.id, now, now, explanationId)
    .run();
  return jsonResponse({ ok: true, id: explanationId, tutorScore: total, tutorScoredAt: now, updatedAt: now }, 200, env, renewHeaders(auth));
}
