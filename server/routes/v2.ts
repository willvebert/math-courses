/**
 * v2 learner endpoints. The server records; the client decides gating (`resolveUnitAccess()` in
 * `@vdm/math-kernel`). No in-progress challenge rows, expiry timers, or duplicate-attempt rejection.
 */
import { AuditPatchRequestSchema, CreateAttemptRequestSchema, CreateReportRequestSchema, PutGoalsRequestSchema, type AttemptItem } from "@vdm/contracts";
import { randomId } from "../crypto.ts";
import type { Env, Row } from "../env.ts";
import { VALID_COURSE_ID, invalidOrigin, jsonResponse, readJsonBody, renewHeaders, safeJsonParse, validOrigin, zodMessage } from "../http.ts";
import { V1_SQL, V2_SQL } from "../sql.ts";
import type { Authed } from "./learning.ts";

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

export function goalsFromRow(r: Row) {
  return {
    targetScore: num(r.target_score),
    testDate: r.test_date === null || r.test_date === undefined ? null : String(r.test_date),
    selfScore: num(r.self_score),
    selfScoreAt: num(r.self_score_at),
    selfDomainBars: safeJsonParse<Record<string, number>>(r.self_domain_bars_json, {})
  };
}

/** `GET /api/learning/bootstrap?course=<id>`: one session check + one `DB.batch()` with everything the client needs. */
export async function handleBootstrap(request: Request, env: Env, auth: Authed): Promise<Response> {
  const courseId = String(new URL(request.url).searchParams.get("course") || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid or missing course parameter." }, 400, env);
  const uid = auth.user.id;
  const [stateRes, overridesRes, conceptsRes, usedRes, attemptsRes, noteRes, goalsRes, accomRes] = await env.DB.batch<Row>([
    env.DB.prepare(V1_SQL.courseState).bind(uid, courseId),
    env.DB.prepare(V2_SQL.bootstrapOverrides).bind(uid, courseId),
    env.DB.prepare(V2_SQL.bootstrapConcepts).bind(uid),
    env.DB.prepare(V2_SQL.bootstrapUsedChallenges).bind(uid, courseId),
    env.DB.prepare(V2_SQL.bootstrapAttempts).bind(uid, courseId),
    env.DB.prepare(V1_SQL.activeMentorNote).bind(uid, courseId),
    env.DB.prepare(V2_SQL.bootstrapGoals).bind(uid, courseId),
    env.DB.prepare(V2_SQL.bootstrapAccommodations).bind(uid)
  ]);
  const goalsRow = goalsRes?.results?.[0] ?? null;
  const accomRow = accomRes?.results?.[0] ?? null;
  const stateRow = stateRes?.results?.[0] ?? null;
  const noteRow = noteRes?.results?.[0] ?? null;
  return jsonResponse(
    {
      user: auth.user,
      courseId,
      state: stateRow ? safeJsonParse(stateRow.state_json, {}) : {},
      meta: stateRow ? safeJsonParse(stateRow.meta_json, {}) : {},
      revision: stateRow ? Number(stateRow.revision) : 0,
      updatedAt: stateRow ? Number(stateRow.updated_at) : 0,
      unitOverrides: (overridesRes?.results ?? []).map((r) => ({
        unitId: String(r.unit_id),
        state: String(r.override_state),
        reason: String(r.reason ?? ""),
        updatedBy: r.updated_by === null || r.updated_by === undefined ? null : String(r.updated_by),
        updatedAt: Number(r.updated_at)
      })),
      conceptMastery: (conceptsRes?.results ?? []).map((r) => ({
        conceptId: String(r.concept_id),
        stability: Number(r.stability),
        difficulty: Number(r.difficulty),
        reps: Number(r.reps),
        lapses: Number(r.lapses),
        masteryStage: Number(r.mastery_stage),
        proficientAt: num(r.proficient_at),
        verifiedAt: num(r.verified_at),
        lastReviewAt: num(r.last_review_at),
        dueAt: num(r.due_at),
        lastCourseId: String(r.last_course_id ?? ""),
        lastSkillId: String(r.last_skill_id ?? ""),
        updatedAt: Number(r.updated_at)
      })),
      usedChallenges: (usedRes?.results ?? []).map((r) => String(r.assessment_id)),
      recentAttempts: (attemptsRes?.results ?? []).map((r) => ({
        id: String(r.id),
        assessmentId: String(r.assessment_id),
        form: String(r.form),
        mode: String(r.mode),
        pct: Number(r.pct),
        passedGate: Number(r.passed_gate) === 1,
        createdAt: Number(r.created_at)
      })),
      mentorNote: noteRow
        ? { id: noteRow.id, course_id: noteRow.course_id, note_text: noteRow.note_text, created_at: Number(noteRow.created_at) }
        : null,
      goals: goalsRow ? goalsFromRow(goalsRow) : null,
      accommodations: { timeMultiplier: accomRow ? Number(accomRow.time_multiplier) : 1 }
    },
    200,
    env,
    renewHeaders(auth)
  );
}

/** `POST /api/learning/attempts`: 1 compact row per submitted assessment (standard, diagnostic or Test-Out). */
export async function handleCreateAttempt(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = CreateAttemptRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const a = parsed.data;
  const id = a.id ?? randomId(16);
  const now = Date.now();
  const pct = Math.round((a.score / a.total) * 10000) / 10000;
  const itemsJson = JSON.stringify(a.items);
  const res = await env.DB.prepare(V2_SQL.attemptInsert)
    .bind(id, auth.user.id, a.courseId, a.assessmentId, a.form, a.mode, a.score, a.total, pct, a.passedGate ? 1 : 0, a.elapsedMs, a.timeMult, itemsJson, now, now)
    .run();
  const headers = renewHeaders(auth);
  if (Number(res.meta?.changes ?? 0) === 0) {
    // Same client-generated id resent (offline retry): idempotent for the owner, conflict for anyone else.
    const existing = await env.DB.prepare(V2_SQL.attemptOwner).bind(id).first<Row>();
    if (existing && existing.user_id === auth.user.id) {
      return jsonResponse({ ok: true, id, pct: Number(existing.pct), createdAt: Number(existing.created_at), duplicate: true }, 200, env, headers);
    }
    return jsonResponse({ error: "Attempt id already in use." }, 409, env, headers);
  }
  return jsonResponse({ ok: true, id, pct, createdAt: now }, 200, env, headers);
}

/** `PATCH /api/learning/attempts/:id/audit`: sets 1-char error-audit tags on missed items only. */
export async function handleAuditAttempt(request: Request, env: Env, auth: Authed, attemptId: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(attemptId)) return jsonResponse({ error: "Invalid attempt id." }, 400, env);
  const parsed = AuditPatchRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const row = await env.DB.prepare(V2_SQL.attemptForAudit).bind(attemptId, auth.user.id).first<Row>();
  if (!row) return jsonResponse({ error: "Attempt not found." }, 404, env);
  const items = safeJsonParse<AttemptItem[]>(row.items_json, []);
  if (!Array.isArray(items)) return jsonResponse({ error: "Attempt items are unreadable." }, 500, env);
  for (const { index, err } of parsed.data.audits) {
    const item = items[index];
    if (!item) return jsonResponse({ error: `No item at index ${index}.` }, 400, env);
    if (item.ok) return jsonResponse({ error: `Item ${index} was answered correctly; only missed items take an audit tag.` }, 400, env);
    item.err = err;
  }
  const now = Date.now();
  await env.DB.prepare(V2_SQL.attemptAuditUpdate).bind(JSON.stringify(items), now, attemptId, auth.user.id).run();
  return jsonResponse({ ok: true, updatedAt: now }, 200, env, renewHeaders(auth));
}

/** `POST /api/learning/reports`: deterministic `skillId + seed` problem flags (Mentor View opens `?review=SKILL:SEED`). */
export async function handleCreateReport(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = CreateReportRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const r = parsed.data;
  const id = randomId(16);
  const now = Date.now();
  await env.DB.prepare(V2_SQL.reportInsert)
    .bind(id, auth.user.id, r.courseId, r.skillId, r.seed, r.surface, r.studentInput, r.expectedAnswer, r.note, r.appVersion, now, now)
    .run();
  return jsonResponse({ ok: true, id, reviewLink: `?review=${encodeURIComponent(r.skillId)}:${r.seed}` }, 200, env, renewHeaders(auth));
}

/** `GET /api/learning/goals?course=<id>`: the student's own goals row (null until set). */
export async function handleGetGoals(request: Request, env: Env, auth: Authed): Promise<Response> {
  const courseId = String(new URL(request.url).searchParams.get("course") || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid or missing course parameter." }, 400, env);
  const row = await env.DB.prepare(V2_SQL.bootstrapGoals).bind(auth.user.id, courseId).first<Row>();
  return jsonResponse({ goals: row ? goalsFromRow(row) : null }, 200, env, renewHeaders(auth));
}

/** `PUT /api/learning/goals`: replaces the student's own goals row for one course. */
export async function handlePutGoals(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = PutGoalsRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const g = parsed.data;
  const now = Date.now();
  await env.DB.prepare(V2_SQL.goalsUpsert)
    .bind(auth.user.id, g.courseId, g.targetScore, g.testDate, g.selfScore, g.selfScore === null ? null : (g.selfScoreAt ?? now), JSON.stringify(g.selfDomainBars), auth.user.id, now)
    .run();
  return jsonResponse({ ok: true, updatedAt: now }, 200, env, renewHeaders(auth));
}
