/**
 * Learner state, events, sync and mentor-note endpoints (v1 behavior preserved) plus the v2 additions:
 * `conceptDeltas[]` on `PUT /api/learning/state` and the 25-event batch cap.
 */
import { ConceptDeltaSchema, MAX_CONCEPT_DELTAS, MAX_EVENTS_BATCH, MAX_STATE_BYTES, type ConceptDelta } from "@vdm/contracts";
import { randomId } from "../crypto.ts";
import type { AuthResult, Env, Row } from "../env.ts";
import { VALID_COURSE_ID, invalidOrigin, isObjectLike, jsonResponse, readJsonBody, renewHeaders, safeJsonParse, validOrigin } from "../http.ts";
import { V1_SQL, V2_SQL } from "../sql.ts";

const MAX_EVENT_META_BYTES = 4096;
const VALID_REVIEW_LINK = /^(\?review=[^\s<>"]+)?$/;
const VALID_EVENT_TYPES = new Set(["Lesson", "Practice", "Drill", "Pin", "Test"]);
const VALID_DEVICES = new Set(["Desktop", "Phone"]);

type Authed = AuthResult & { user: NonNullable<AuthResult["user"]> };

function noteFrom(noteRow: Row | null | undefined) {
  return noteRow
    ? { id: noteRow.id, course_id: noteRow.course_id, note_text: noteRow.note_text, created_at: Number(noteRow.created_at) }
    : null;
}

function conflictBody(row: Row | null | undefined, fallbackRev: number, now: number) {
  return {
    conflict: true,
    revision: row ? Number(row.revision) : fallbackRev,
    updatedAt: row ? Number(row.updated_at) : now,
    state: row ? safeJsonParse(row.state_json, {}) : {},
    meta: row ? safeJsonParse(row.meta_json, {}) : {}
  };
}

export async function handleGetLearningState(request: Request, env: Env, auth: Authed): Promise<Response> {
  const courseId = String(new URL(request.url).searchParams.get("course") || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid or missing course parameter." }, 400, env);
  const [stateRes, noteRes] = await env.DB.batch<Row>([
    env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId),
    env.DB.prepare(V1_SQL.activeMentorNote).bind(auth.user.id, courseId)
  ]);
  const row = stateRes?.results?.[0] ?? null;
  return jsonResponse(
    {
      courseId,
      state: row ? safeJsonParse(row.state_json, {}) : {},
      meta: row ? safeJsonParse(row.meta_json, {}) : {},
      revision: row ? Number(row.revision) : 0,
      updatedAt: row ? Number(row.updated_at) : 0,
      mentorNote: noteFrom(noteRes?.results?.[0])
    },
    200,
    env,
    renewHeaders(auth)
  );
}

/** Validates optional concept deltas; returns an error string on any invalid entry. */
export function parseConceptDeltas(raw: unknown): { ok: true; deltas: ConceptDelta[] } | { ok: false; error: string } {
  if (raw === undefined || raw === null) return { ok: true, deltas: [] };
  if (!Array.isArray(raw)) return { ok: false, error: "conceptDeltas must be an array." };
  if (raw.length > MAX_CONCEPT_DELTAS) return { ok: false, error: `conceptDeltas exceeds limit of ${MAX_CONCEPT_DELTAS}.` };
  const deltas: ConceptDelta[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const parsed = ConceptDeltaSchema.safeParse(item);
    if (!parsed.success) return { ok: false, error: "Invalid concept delta." };
    if (seen.has(parsed.data.conceptId)) continue;
    seen.add(parsed.data.conceptId);
    deltas.push(parsed.data);
  }
  return { ok: true, deltas };
}

export function conceptUpsertStatements(env: Env, userId: string, courseId: string, deltas: readonly ConceptDelta[], now: number): D1PreparedStatement[] {
  return deltas.map((d) =>
    env.DB.prepare(V2_SQL.conceptUpsert).bind(
      userId,
      d.conceptId,
      d.stability,
      d.difficulty,
      d.reps,
      d.lapses,
      d.masteryStage,
      d.proficientAt,
      d.verifiedAt,
      d.lastReviewAt,
      d.dueAt,
      courseId,
      d.lastSkillId,
      now
    )
  );
}

export async function handlePutLearningState(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid courseId." }, 400, env);
  const baseRevision = Number(body.baseRevision);
  if (!Number.isInteger(baseRevision) || baseRevision < 0) return jsonResponse({ error: "baseRevision must be a non-negative integer." }, 400, env);
  const deltaParse = parseConceptDeltas(body.conceptDeltas);
  if (!deltaParse.ok) return jsonResponse({ error: deltaParse.error }, 400, env);

  const stateJson = JSON.stringify(isObjectLike(body.state) ? body.state : {});
  const metaJson = JSON.stringify(isObjectLike(body.meta) ? body.meta : {});
  if (stateJson.length + metaJson.length > MAX_STATE_BYTES) return jsonResponse({ error: "State snapshot exceeds maximum allowed size." }, 413, env);

  const now = Date.now();
  const headers = renewHeaders(auth);
  const conceptStmts = conceptUpsertStatements(env, auth.user.id, courseId, deltaParse.deltas, now);
  const conceptsAccepted = conceptStmts.length;

  const existing = await env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId).first<Row>();
  if (!existing) {
    if (baseRevision !== 0) return jsonResponse({ conflict: true, revision: 0, updatedAt: 0, state: {}, meta: {} }, 409, env, headers);
    const results = await env.DB.batch([env.DB.prepare(V1_SQL.insertState).bind(auth.user.id, courseId, stateJson, metaJson, now), ...conceptStmts]);
    const changes = Number(results[0]?.meta?.changes ?? 0);
    if (changes === 0) {
      const latest = await env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId).first<Row>();
      return jsonResponse(conflictBody(latest, 1, now), 409, env, headers);
    }
    return jsonResponse({ ok: true, revision: 1, updatedAt: now, conceptsAccepted }, 200, env, headers);
  }

  if (Number(existing.revision) !== baseRevision) {
    return jsonResponse(conflictBody(existing, baseRevision, now), 409, env, headers);
  }

  if (existing.state_json === stateJson && existing.meta_json === metaJson) {
    if (conceptStmts.length > 0) await env.DB.batch(conceptStmts);
    return jsonResponse(
      { ok: true, unchanged: true, revision: Number(existing.revision), updatedAt: Number(existing.updated_at), conceptsAccepted },
      200,
      env,
      headers
    );
  }

  const nextRevision = baseRevision + 1;
  const results = await env.DB.batch([
    env.DB.prepare(V1_SQL.backupState).bind(auth.user.id, courseId, baseRevision),
    env.DB.prepare(V1_SQL.updateState).bind(stateJson, metaJson, nextRevision, now, auth.user.id, courseId, baseRevision),
    ...conceptStmts
  ]);
  if (Number(results[1]?.meta?.changes ?? 0) === 0) {
    const latest = await env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId).first<Row>();
    return jsonResponse(conflictBody(latest, baseRevision, now), 409, env, headers);
  }
  return jsonResponse({ ok: true, revision: nextRevision, updatedAt: now, conceptsAccepted }, 200, env, headers);
}

export function buildEventInsertStatements(env: Env, userId: string, events: readonly unknown[], now: number): D1PreparedStatement[] {
  const stmts: D1PreparedStatement[] = [];
  for (const ev of events) {
    if (!isObjectLike(ev)) continue;
    const courseId = String(ev.courseId || "").trim();
    const eventType = String(ev.eventType || "").trim();
    const device = VALID_DEVICES.has(String(ev.device)) ? String(ev.device) : "Desktop";
    if (!VALID_COURSE_ID.test(courseId) || !VALID_EVENT_TYPES.has(eventType)) continue;
    const id = (String(ev.eventId || ev.id || "").trim() || randomId(16)).slice(0, 128);
    const subSkill = String(ev.subSkill || "").slice(0, 128);
    const reps = Number.isFinite(Number(ev.reps)) ? Math.max(0, Math.floor(Number(ev.reps))) : 0;
    const rawAcc = ev.accuracy === null || ev.accuracy === undefined || ev.accuracy === "" ? null : Number(ev.accuracy);
    const accuracy = rawAcc !== null && Number.isFinite(rawAcc) ? Math.max(0, Math.min(1, rawAcc)) : null;
    const topMisconception = String(ev.topMisconception || "").slice(0, 128);
    const rawReviewLink = String(ev.reviewLink || "").trim().slice(0, 512);
    const reviewLink = VALID_REVIEW_LINK.test(rawReviewLink) ? rawReviewLink : "";
    const elapsedMs = Number.isFinite(Number(ev.elapsedMs)) ? Math.max(0, Math.floor(Number(ev.elapsedMs))) : 0;
    let metaJson = JSON.stringify(isObjectLike(ev.meta) ? ev.meta : {});
    if (metaJson.length > MAX_EVENT_META_BYTES) metaJson = JSON.stringify({ truncated: true });
    const createdAt = Number.isFinite(Number(ev.createdAt)) ? Math.floor(Number(ev.createdAt)) : now;
    stmts.push(
      env.DB.prepare(V1_SQL.insertEvent).bind(id, userId, courseId, device, eventType, subSkill, reps, accuracy, topMisconception, reviewLink, elapsedMs, metaJson, createdAt)
    );
  }
  return stmts;
}

export async function handlePostLearningEvents(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  const events = isObjectLike(body) && Array.isArray(body.events) ? body.events : null;
  if (!events || events.length === 0) return jsonResponse({ error: "events array is required." }, 400, env);
  if (events.length > MAX_EVENTS_BATCH) return jsonResponse({ error: `Batch exceeds limit of ${MAX_EVENTS_BATCH} events.` }, 400, env);
  const stmts = buildEventInsertStatements(env, auth.user.id, events, Date.now());
  if (stmts.length > 0) await env.DB.batch(stmts);
  return jsonResponse({ ok: true, accepted: stmts.length }, 200, env, renewHeaders(auth));
}

/** Combined single-request sync (v1): flush events, push dirty state (skipping no-ops), return newer state + note. */
export async function handleLearningSync(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid courseId." }, 400, env);
  const events = Array.isArray(body.events) ? body.events : [];
  if (events.length > MAX_EVENTS_BATCH) return jsonResponse({ error: `Batch exceeds limit of ${MAX_EVENTS_BATCH} events.` }, 400, env);
  const dirty = Boolean(body.dirty);
  const baseRevision = Number(body.baseRevision ?? 0);
  if (!Number.isInteger(baseRevision) || baseRevision < 0) return jsonResponse({ error: "baseRevision must be a non-negative integer." }, 400, env);

  let stateJson: string | null = null;
  let metaJson: string | null = null;
  if (dirty) {
    stateJson = JSON.stringify(isObjectLike(body.state) ? body.state : {});
    metaJson = JSON.stringify(isObjectLike(body.meta) ? body.meta : {});
    if (stateJson.length + metaJson.length > MAX_STATE_BYTES) return jsonResponse({ error: "State snapshot exceeds maximum allowed size." }, 413, env);
  }

  const now = Date.now();
  const headers = renewHeaders(auth);
  const eventStmts = buildEventInsertStatements(env, auth.user.id, events, now);
  const batchResults = await env.DB.batch<Row>([
    ...eventStmts,
    env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId),
    env.DB.prepare(V1_SQL.activeMentorNote).bind(auth.user.id, courseId)
  ]);
  const existing = batchResults[eventStmts.length]?.results?.[0] ?? null;
  const mentorNote = noteFrom(batchResults[eventStmts.length + 1]?.results?.[0]);
  const eventsAccepted = eventStmts.length;

  if (!dirty) {
    const serverRev = existing ? Number(existing.revision) : 0;
    const serverUpdatedAt = existing ? Number(existing.updated_at) : 0;
    if (serverRev === baseRevision) {
      return jsonResponse({ ok: true, courseId, unchanged: true, revision: serverRev, updatedAt: serverUpdatedAt, eventsAccepted, mentorNote }, 200, env, headers);
    }
    return jsonResponse(
      {
        ok: true,
        courseId,
        unchanged: false,
        revision: serverRev,
        updatedAt: serverUpdatedAt,
        state: existing ? safeJsonParse(existing.state_json, {}) : {},
        meta: existing ? safeJsonParse(existing.meta_json, {}) : {},
        eventsAccepted,
        mentorNote
      },
      200,
      env,
      headers
    );
  }

  if (!existing) {
    if (baseRevision !== 0) {
      return jsonResponse({ conflict: true, courseId, revision: 0, updatedAt: 0, state: {}, meta: {}, eventsAccepted, mentorNote }, 409, env, headers);
    }
    const insertRes = await env.DB.prepare(V1_SQL.insertState).bind(auth.user.id, courseId, stateJson, metaJson, now).run();
    if (Number(insertRes.meta?.changes ?? 0) === 0) {
      const latest = await env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId).first<Row>();
      return jsonResponse({ ...conflictBody(latest, 1, now), courseId, eventsAccepted, mentorNote }, 409, env, headers);
    }
    return jsonResponse({ ok: true, courseId, unchanged: false, pushed: true, revision: 1, updatedAt: now, eventsAccepted, mentorNote }, 200, env, headers);
  }

  if (Number(existing.revision) !== baseRevision) {
    return jsonResponse({ ...conflictBody(existing, baseRevision, now), courseId, eventsAccepted, mentorNote }, 409, env, headers);
  }
  if (existing.state_json === stateJson && existing.meta_json === metaJson) {
    return jsonResponse(
      { ok: true, courseId, unchanged: true, pushed: false, revision: Number(existing.revision), updatedAt: Number(existing.updated_at), eventsAccepted, mentorNote },
      200,
      env,
      headers
    );
  }
  const nextRevision = baseRevision + 1;
  const updateResults = await env.DB.batch([
    env.DB.prepare(V1_SQL.backupState).bind(auth.user.id, courseId, baseRevision),
    env.DB.prepare(V1_SQL.updateState).bind(stateJson, metaJson, nextRevision, now, auth.user.id, courseId, baseRevision)
  ]);
  if (Number(updateResults[1]?.meta?.changes ?? 0) === 0) {
    const latest = await env.DB.prepare(V1_SQL.courseState).bind(auth.user.id, courseId).first<Row>();
    return jsonResponse({ ...conflictBody(latest, baseRevision, now), courseId, eventsAccepted, mentorNote }, 409, env, headers);
  }
  return jsonResponse({ ok: true, courseId, unchanged: false, pushed: true, revision: nextRevision, updatedAt: now, eventsAccepted, mentorNote }, 200, env, headers);
}

export async function handleDismissNote(request: Request, env: Env, auth: Authed, noteId: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const cleanId = String(noteId || "").trim();
  if (!cleanId) return jsonResponse({ error: "Missing note id." }, 400, env);
  await env.DB.prepare("UPDATE learning_mentor_notes SET dismissed_at = ?, active = 0 WHERE id = ? AND user_id = ?").bind(Date.now(), cleanId, auth.user.id).run();
  return jsonResponse({ ok: true }, 200, env, renewHeaders(auth));
}

export type { Authed };
