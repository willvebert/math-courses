import { FREE_LIMITS, getUsageAnalytics } from "../analytics.ts";
import { INACTIVE_STUDENT_MS } from "../auth.ts";
import type { Env, Row } from "../env.ts";
import { jsonResponse, renewHeaders } from "../http.ts";
import type { Authed } from "./learning.ts";

const ADMIN_COUNTS_CACHE_MS = 10 * 60 * 1000;
type Counts = { totalStudents: number; activeStudents: number; syncedSnapshots: number; syncedLearners: number };
let adminCountsCache: { until: number; data: Counts } | null = null;

export function resetAdminCountsCache(): void {
  adminCountsCache = null;
}

async function getAdminPlatformCounts(env: Env, now = Date.now()): Promise<Counts> {
  if (adminCountsCache && adminCountsCache.until > now) return adminCountsCache.data;
  const cutoff = now - INACTIVE_STUDENT_MS;
  const [studentRes, stateRes] = await env.DB.batch<Row>([
    env.DB.prepare(
      `SELECT
         COUNT(*) AS total_students,
         SUM(CASE WHEN disabled = 0 AND (COALESCE(last_login_at, created_at, 0) = 0 OR COALESCE(last_login_at, created_at, 0) > ?) THEN 1 ELSE 0 END) AS active_students
       FROM users
       WHERE role = 'student' AND COALESCE(staff_role, '') != 'tutor'`
    ).bind(cutoff),
    env.DB.prepare("SELECT COUNT(*) AS synced_snapshots, COUNT(DISTINCT user_id) AS synced_learners FROM learning_course_state")
  ]);
  const sRow = studentRes?.results?.[0] ?? {};
  const lRow = stateRes?.results?.[0] ?? {};
  const data: Counts = {
    totalStudents: Number(sRow.total_students) || 0,
    activeStudents: Number(sRow.active_students) || 0,
    syncedSnapshots: Number(lRow.synced_snapshots) || 0,
    syncedLearners: Number(lRow.synced_learners) || 0
  };
  adminCountsCache = { until: now + ADMIN_COUNTS_CACHE_MS, data };
  return data;
}

export async function handleAdminUsage(_request: Request, env: Env, auth: Authed): Promise<Response> {
  const headers = renewHeaders(auth);
  let counts: Counts = { totalStudents: 0, activeStudents: 0, syncedSnapshots: 0, syncedLearners: 0 };
  try {
    counts = await getAdminPlatformCounts(env);
  } catch (err) {
    console.warn("Admin platform counts unavailable:", err instanceof Error ? err.message : "Unknown error");
  }
  try {
    const metrics = await getUsageAnalytics(env);
    return jsonResponse({ user: auth.user, ...counts, ...metrics }, 200, env, headers);
  } catch (cause) {
    // Analytics is optional: never disrupt the site or reveal tokens, account ids or raw upstream errors.
    console.warn("Cloudflare Analytics unavailable:", cause instanceof Error ? cause.message : "Unknown error");
    return jsonResponse(
      {
        user: auth.user,
        ...counts,
        configured: true,
        available: false,
        limits: FREE_LIMITS,
        error: "Cloudflare usage metrics are temporarily unavailable. Verify the Analytics API token and account ID."
      },
      200,
      env,
      headers
    );
  }
}
