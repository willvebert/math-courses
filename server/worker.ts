/**
 * Vebert Does Math — v2 Cloudflare Worker (API only; the Pages bridge serves `dist/` and forwards `/api/*` here
 * through the `MATH_COURSES` service binding). Static fall-through to `ASSETS` stays only as the rollback path.
 */
import { authenticateRequest, handleAuthLogin, handleAuthLogout, handleAuthMe, isAdmin, isStaff, PRACTICE_CHANGE_PW_URL } from "./auth.ts";
import type { Env } from "./env.ts";
import { decodePathParam, isPrivatePath, jsonResponse } from "./http.ts";
import { handleAdminUsage } from "./routes/admin.ts";
import { handleDismissNote, handleGetLearningState, handleLearningSync, handlePostLearningEvents, handlePutLearningState, type Authed } from "./routes/learning.ts";
import {
  handleClearOverride,
  handleResetChallenge,
  handleStaffReports,
  handleUpdateReport,
  handleSetOverride,
  handleStaffPutGoals,
  handleClearStuckAlert,
  handleStaffSetAccommodation,
  handleStaffNotes,
  handleStaffPortfolio,
  handleStaffRoster,
  handleStaffStudentSnapshot,
  handleStaffUpdateGoal
} from "./routes/staff.ts";
import {
  explanationsReady,
  handleGetExplanations,
  handleSelfScoreExplanation,
  handleStaffExplanations,
  handleSubmitExplanation,
  handleTutorScoreExplanation
} from "./routes/explanations.ts";
import { handleAuditAttempt, handleBootstrap, handleCreateAttempt, handleCreateReport, handleGetGoals, handlePutGoals } from "./routes/v2.ts";

function notFoundText(): Response {
  return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
}

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (isPrivatePath(pathname)) return notFoundText();
  if (!pathname.startsWith("/api/")) {
    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") return env.ASSETS.fetch(request);
    return new Response("Not Found", { status: 404 });
  }

  if (pathname === "/api/auth/me" && method === "GET") return handleAuthMe(request, env);
  if (pathname === "/api/auth/login" && method === "POST") return handleAuthLogin(request, env);
  if (pathname === "/api/auth/logout" && method === "POST") return handleAuthLogout(request, env);

  // Staff/admin routes and writes verify against D1; read-only learner GETs may use the 60s isolate cache.
  const verifyDatabase = pathname.startsWith("/api/staff/") || pathname.startsWith("/api/admin/") || method !== "GET";
  const authResult = await authenticateRequest(request, env, { verifyDatabase });
  if (!authResult.authenticated || !authResult.user) return jsonResponse({ error: "Authentication required." }, 401, env);
  const auth = authResult as Authed;
  if (auth.user.mustChangePassword) {
    return jsonResponse(
      { error: "Password change required before accessing learning data.", mustChangePassword: true, changePasswordUrl: PRACTICE_CHANGE_PW_URL },
      403,
      env
    );
  }

  // Learner endpoints
  if (pathname === "/api/learning/bootstrap" && method === "GET") return handleBootstrap(request, env, auth);
  if (pathname === "/api/learning/sync" && method === "POST") return handleLearningSync(request, env, auth);
  if (pathname === "/api/learning/state" && method === "GET") return handleGetLearningState(request, env, auth);
  if (pathname === "/api/learning/state" && method === "PUT") return handlePutLearningState(request, env, auth);
  if (pathname === "/api/learning/events" && method === "POST") return handlePostLearningEvents(request, env, auth);
  if (pathname === "/api/learning/attempts" && method === "POST") return handleCreateAttempt(request, env, auth);
  if (pathname === "/api/learning/reports" && method === "POST") return handleCreateReport(request, env, auth);
  if (pathname === "/api/learning/goals" && method === "GET") return handleGetGoals(request, env, auth);
  if (pathname === "/api/learning/goals" && method === "PUT") return handlePutGoals(request, env, auth);
  const auditMatch = pathname.match(/^\/api\/learning\/attempts\/([^/]+)\/audit$/);
  if (auditMatch && method === "PATCH") {
    const attemptId = decodePathParam(auditMatch[1]);
    if (!attemptId) return jsonResponse({ error: "Invalid attempt id." }, 400, env);
    return handleAuditAttempt(request, env, auth, attemptId);
  }
  if (pathname === "/api/learning/explanations" && method === "GET") return explanationsReady(env, () => handleGetExplanations(request, env, auth));
  if (pathname === "/api/learning/explanations" && method === "PUT") return explanationsReady(env, () => handleSubmitExplanation(request, env, auth));
  const selfScoreMatch = pathname.match(/^\/api\/learning\/explanations\/([^/]+)\/self-score$/);
  if (selfScoreMatch && method === "PATCH") {
    const id = decodePathParam(selfScoreMatch[1]);
    if (!id) return jsonResponse({ error: "Invalid explanation id." }, 400, env);
    return explanationsReady(env, () => handleSelfScoreExplanation(request, env, auth, id));
  }
  const dismissMatch = pathname.match(/^\/api\/learning\/notes\/([^/]+)\/dismiss$/);
  if (dismissMatch && method === "POST") {
    const noteId = decodePathParam(dismissMatch[1]);
    if (!noteId) return jsonResponse({ error: "Invalid note ID." }, 400, env);
    return handleDismissNote(request, env, auth, noteId);
  }

  // Admin-only (403 for students and tutors)
  if (pathname.startsWith("/api/admin/")) {
    if (!isAdmin(auth.user)) return jsonResponse({ error: "Administrator access required." }, 403, env);
    if (pathname === "/api/admin/usage" && method === "GET") return handleAdminUsage(request, env, auth);
  }

  // Staff / Tutor (403 for students)
  if (pathname.startsWith("/api/staff/")) {
    if (!isStaff(auth.user)) return jsonResponse({ error: "Tutor or admin privileges required." }, 403, env);
    if (pathname === "/api/staff/learning/roster" && method === "GET") return handleStaffRoster(request, env, auth);
    const studentMatch = pathname.match(/^\/api\/staff\/learning\/student\/([^/]+)$/);
    if (studentMatch && method === "GET") {
      const targetId = decodePathParam(studentMatch[1]);
      if (!targetId) return jsonResponse({ error: "Invalid student ID." }, 400, env);
      return handleStaffStudentSnapshot(request, env, auth, targetId);
    }
    const goalMatch = pathname.match(/^\/api\/staff\/learning\/student\/([^/]+)\/goal$/);
    if (goalMatch && method === "PUT") {
      const targetId = decodePathParam(goalMatch[1]);
      if (!targetId) return jsonResponse({ error: "Invalid student ID." }, 400, env);
      return handleStaffUpdateGoal(request, env, auth, targetId);
    }
    if (pathname === "/api/staff/learning/notes" && method === "POST") return handleStaffNotes(request, env, auth);
    if (pathname === "/api/staff/learning/portfolio" && method === "POST") return handleStaffPortfolio(request, env, auth);
    if (pathname === "/api/staff/learning/goals" && method === "PUT") return handleStaffPutGoals(request, env, auth);
    if (pathname === "/api/staff/learning/accommodations" && method === "PUT") return handleStaffSetAccommodation(request, env, auth);
    if (pathname === "/api/staff/learning/overrides" && method === "PUT") return handleSetOverride(request, env, auth);
    if (pathname === "/api/staff/learning/overrides" && method === "DELETE") return handleClearOverride(request, env, auth);
    if (pathname === "/api/staff/learning/challenge" && method === "DELETE") return handleResetChallenge(request, env, auth);
    if (pathname === "/api/staff/learning/stuck-alert" && method === "DELETE") return handleClearStuckAlert(request, env, auth);
    if (pathname === "/api/staff/learning/explanations" && method === "GET") return explanationsReady(env, () => handleStaffExplanations(request, env, auth));
    const explanationMatch = pathname.match(/^\/api\/staff\/learning\/explanations\/([^/]+)$/);
    if (explanationMatch && method === "PATCH") {
      const id = decodePathParam(explanationMatch[1]);
      if (!id) return jsonResponse({ error: "Invalid explanation id." }, 400, env);
      return explanationsReady(env, () => handleTutorScoreExplanation(request, env, auth, id));
    }
    if (pathname === "/api/staff/learning/reports" && method === "GET") return handleStaffReports(request, env, auth);
    const reportMatch = pathname.match(/^\/api\/staff\/learning\/reports\/([^/]+)$/);
    if (reportMatch && method === "PATCH") {
      const reportId = decodePathParam(reportMatch[1]);
      if (!reportId) return jsonResponse({ error: "Invalid report id." }, 400, env);
      return handleUpdateReport(request, env, auth, reportId);
    }
  }

  return jsonResponse({ error: "API route not found." }, 404, env);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await route(request, env);
    } catch (err) {
      console.error("Unhandled Worker error:", err instanceof Error ? err.message : "Unknown error");
      return jsonResponse({ error: "Internal server error." }, 500, env);
    }
  }
} satisfies ExportedHandler<Env>;
