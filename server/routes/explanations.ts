/**
 * Written explanations ("Explain it"): the student's first answer, one revision and self-score, and tutor scoring.
 * Nothing here reads or writes attempts, mastery or unit locks. Every handler runs through `explanationsReady()`, so a
 * database without `0021` answers 503 here and leaves the rest of the app working.
 */
import {
  SelfScoreExplanationRequestSchema,
  SubmitExplanationRequestSchema,
  TutorScoreExplanationRequestSchema,
  sumPoints,
  type StaffWrittenExplanation,
  type WrittenExplanationRecord
} from "@vdm/contracts";
import { assertTargetStudent } from "../auth.ts";
import type { Env, Row } from "../env.ts";
import { VALID_COURSE_ID, invalidOrigin, jsonResponse, readJsonBody, renewHeaders, safeJsonParse, validOrigin, zodMessage } from "../http.ts";
import { EXPLANATION_SQL } from "../sql.ts";
import type { Authed } from "./learning.ts";

const VALID_ID = /^[A-Za-z0-9_-]{8,128}$/;
const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

export async function explanationsReady(env: Env, run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (err) {
    if (!/no such table: (main\.)?learning_written_explanations/.test(err instanceof Error ? err.message : "")) throw err;
    return jsonResponse({ error: "Written explanations are not set up yet." }, 503, env);
  }
}

function fromRow(r: Row): WrittenExplanationRecord {
  return {
    id: String(r.id),
    courseId: String(r.course_id),
    unitId: String(r.unit_id),
    explanationId: String(r.explanation_id),
    versionId: String(r.version_id),
    tryNo: Number(r.try_no) === 2 ? 2 : 1,
    mode: r.mode === "paper" ? "paper" : "typed",
    responseText: String(r.response_text ?? ""),
    maxPoints: Number(r.max_points),
    studentPoints: r.student_points_json ? safeJsonParse(r.student_points_json, null) : null,
    studentScore: num(r.student_score),
    studentScoredAt: num(r.student_scored_at),
    tutorPoints: r.tutor_points_json ? safeJsonParse(r.tutor_points_json, null) : null,
    tutorScore: num(r.tutor_score),
    tutorComment: String(r.tutor_comment ?? ""),
    seenOnPaper: Number(r.seen_on_paper) === 1,
    tutorScoredAt: num(r.tutor_scored_at),
    submittedAt: Number(r.submitted_at)
  };
}

function fromStaffRow(r: Row): StaffWrittenExplanation {
  return {
    ...fromRow(r),
    userId: String(r.user_id),
    studentName: String(r.display_name || r.username || ""),
    tutorName: String(r.tutor_name ?? ""),
    first: r.p_mode
      ? {
          mode: r.p_mode === "paper" ? "paper" : "typed",
          responseText: String(r.p_text ?? ""),
          tutorScore: num(r.p_score),
          maxPoints: Number(r.p_max),
          tutorComment: String(r.p_comment ?? ""),
          tutorScoredAt: num(r.p_scored_at),
          tutorName: String(r.p_tutor_name ?? "")
        }
      : null
  };
}

/** `GET /api/learning/explanations?course=<id>`: the signed-in student's own answers. */
export async function handleGetExplanations(request: Request, env: Env, auth: Authed): Promise<Response> {
  const courseId = String(new URL(request.url).searchParams.get("course") || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid or missing course parameter." }, 400, env);
  const res = await env.DB.prepare(EXPLANATION_SQL.mine).bind(auth.user.id, courseId).all<Row>();
  return jsonResponse({ explanations: res.results.map(fromRow) }, 200, env, renewHeaders(auth));
}

/** `PUT /api/learning/explanations`: saves the first answer, or the one revision once a tutor has scored the first. */
export async function handleSubmitExplanation(request: Request, env: Env, auth: Authed): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const parsed = SubmitExplanationRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const e = parsed.data;
  const tries = (await env.DB.prepare(EXPLANATION_SQL.tries).bind(auth.user.id, e.courseId, e.unitId).all<Row>()).results;
  // An offline retry resends the same id: keep what is saved. A submitted answer never changes.
  const resent = tries.find((r) => r.id === e.id);
  if (resent) return jsonResponse({ ok: true, explanation: fromRow(resent), duplicate: true }, 200, env, renewHeaders(auth));
  if (tries.some((r) => Number(r.try_no) === e.tryNo)) {
    return jsonResponse({ error: e.tryNo === 1 ? "You already submitted this answer." : "You already used your one revision." }, 409, env);
  }
  const first = tries.find((r) => Number(r.try_no) === 1);
  if (e.tryNo === 2 && (!first || first.tutor_scored_at === null || Number(first.tutor_score) >= Number(first.max_points))) {
    return jsonResponse({ error: "A revision opens after a tutor scores the first answer, if it missed points." }, 409, env);
  }
  const res = await env.DB.prepare(EXPLANATION_SQL.insert)
    .bind(
      e.id,
      auth.user.id,
      e.courseId,
      e.unitId,
      first ? String(first.explanation_id) : e.explanationId,
      first ? String(first.version_id) : e.versionId,
      e.tryNo,
      e.mode,
      e.mode === "paper" ? "" : e.responseText.trim(),
      first ? Number(first.max_points) : e.maxPoints,
      Date.now()
    )
    .run();
  if (Number(res.meta?.changes ?? 0) === 0) return jsonResponse({ error: "This answer could not be saved. Reload and try again." }, 409, env);
  const saved = (await env.DB.prepare(EXPLANATION_SQL.tries).bind(auth.user.id, e.courseId, e.unitId).all<Row>()).results.find((r) => r.id === e.id);
  return jsonResponse({ ok: true, explanation: saved ? fromRow(saved) : null }, 200, env, renewHeaders(auth));
}

/** `PATCH /api/learning/explanations/:id/self-score`: closed once a tutor has scored the answer. */
export async function handleSelfScoreExplanation(request: Request, env: Env, auth: Authed, id: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  if (!VALID_ID.test(id)) return jsonResponse({ error: "Invalid explanation id." }, 400, env);
  const parsed = SelfScoreExplanationRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const row = await env.DB.prepare(EXPLANATION_SQL.byId).bind(id).first<Row>();
  if (!row || row.user_id !== auth.user.id) return jsonResponse({ error: "Explanation not found." }, 404, env);
  const total = sumPoints(parsed.data.points);
  if (total > Number(row.max_points)) return jsonResponse({ error: `The score cannot be more than ${Number(row.max_points)}.` }, 400, env);
  const res = await env.DB.prepare(EXPLANATION_SQL.selfScore).bind(JSON.stringify(parsed.data.points), total, Date.now(), id, auth.user.id).run();
  if (Number(res.meta?.changes ?? 0) === 0) return jsonResponse({ error: "A tutor has already scored this answer." }, 409, env);
  return jsonResponse({ ok: true, studentScore: total }, 200, env, renewHeaders(auth));
}

/** `GET /api/staff/learning/explanations?status=pending|scored[&course=]`, or `?student=<id>&course=<id>` for one student. */
export async function handleStaffExplanations(request: Request, env: Env, auth: Authed): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const courseId = String(q.get("course") || "").trim();
  const student = String(q.get("student") || "").trim();
  const status = q.get("status") || "pending";
  if ((courseId || student) && !VALID_COURSE_ID.test(courseId)) return jsonResponse({ error: "Invalid course parameter." }, 400, env);
  if (status !== "pending" && status !== "scored") return jsonResponse({ error: "Invalid status parameter." }, 400, env);
  if (student) {
    const target = await assertTargetStudent(env, student, auth.user.role);
    if (!target.ok) return jsonResponse({ error: target.error }, target.status, env);
  }
  const res = await (student
    ? env.DB.prepare(EXPLANATION_SQL.staffForStudent).bind(student, courseId)
    : env.DB.prepare(status === "pending" ? EXPLANATION_SQL.staffWaiting : EXPLANATION_SQL.staffScored).bind(courseId, courseId)
  ).all<Row>();
  return jsonResponse({ explanations: res.results.map(fromStaffRow) }, 200, env, renewHeaders(auth));
}

/** `PATCH /api/staff/learning/explanations/:id`: saves or corrects a tutor score. Paper must be marked as seen. */
export async function handleTutorScoreExplanation(request: Request, env: Env, auth: Authed, id: string): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  if (!VALID_ID.test(id)) return jsonResponse({ error: "Invalid explanation id." }, 400, env);
  const parsed = TutorScoreExplanationRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonResponse({ error: zodMessage(parsed.error) }, 400, env);
  const row = await env.DB.prepare(EXPLANATION_SQL.byId).bind(id).first<Row>();
  if (!row) return jsonResponse({ error: "Explanation not found." }, 404, env);
  const target = await assertTargetStudent(env, String(row.user_id), auth.user.role);
  if (!target.ok) return jsonResponse({ error: target.error }, target.status, env);
  const { points, maxPoints, comment, seenOnPaper } = parsed.data;
  if (row.mode === "paper" && !seenOnPaper) return jsonResponse({ error: "Mark the paper as seen before saving a score." }, 400, env);
  const total = sumPoints(points);
  if (total > maxPoints) return jsonResponse({ error: `The score cannot be more than ${maxPoints}.` }, 400, env);
  const now = Date.now();
  await env.DB.prepare(EXPLANATION_SQL.tutorScore)
    .bind(JSON.stringify(points), total, maxPoints, comment.trim(), row.mode === "paper" ? 1 : 0, auth.user.id, now, id)
    .run();
  return jsonResponse({ ok: true, tutorScore: total, tutorScoredAt: now }, 200, env, renewHeaders(auth));
}
