/**
 * Typed client for the staff endpoints (`/api/staff/*`, tutor/admin only; the Worker returns 403 to students).
 * Every call is on demand: Mentor View never polls.
 */
import type {
  CriterionPoints,
  ExplanationTutorStatus,
  Goals,
  ReportStatus,
  StaffReport,
  StaffWrittenExplanation,
  TimeMultiplier,
  UnitOverrideState,
  WrittenExplanationRecord
} from "@vdm/contracts";
import type { Api, ApiResult } from "../../sync/api.ts";

/** Standing on one unit check. `stuck` follows the server's rule: three failed tries, not passed, not cleared since. */
export interface UnitCheckStatus {
  courseId: string;
  assessmentId: string;
  failedTries: number;
  passed: boolean;
  bestPct: number | null;
  lastFailedAt: number | null;
  stuck: boolean;
}

export interface RosterStudent {
  userId: string;
  username: string;
  displayName: string;
  loginEmail: string;
  disabled: boolean;
  pendingActivation: boolean;
  expired: boolean;
  lastLoginAt: number | null;
  lastSyncAt: number | null;
  lastActivityAt: number | null;
  activeCourseId: string;
  currentUnit: string;
  weeklyGoal: string;
  weeklyGoalUpdatedAt?: number | null;
  /** Unit checks failed and not yet passed, newest first. */
  failedChecks?: UnitCheckStatus[];
  timeMultiplier?: TimeMultiplier;
  currentSkill: string;
  activeDays7: number;
  unresolvedPins: number;
  masteredCount: number;
  tuneUpCount: number;
}

export interface SnapshotEvent {
  id: string;
  device: string;
  event_type: string;
  sub_skill: string;
  reps: number;
  accuracy: number | null;
  top_misconception: string;
  review_link: string;
  elapsed_ms: number;
  meta: Record<string, unknown>;
  created_at: number;
}

export interface SnapshotNote {
  id: string;
  course_id: string;
  note_text: string;
  active: number;
  dismissed_at: number | null;
  created_at: number;
}

export interface SnapshotAttempt {
  id: string;
  assessmentId: string;
  form: string;
  mode: "standard" | "challenge" | "diagnostic";
  score: number;
  total: number;
  pct: number;
  passedGate: boolean;
  elapsedMs: number;
  /** Extra time in effect when the test was taken. */
  timeMult?: number;
  items: Array<{ s: string; sd: number; a: string; ok: boolean; tag?: string; ms: number; fl?: boolean; err?: string }>;
  createdAt: number;
  updatedAt: number;
}

export interface StudentSnapshot {
  /** Extra time on timed tests, in every course. */
  timeMultiplier?: TimeMultiplier;
  /** Test date and target score for this course (null until set). */
  goals?: Goals | null;
  courseId: string;
  syncedCourses: Array<{ courseId: string; revision: number; updatedAt: number }>;
  student: {
    userId: string;
    username: string;
    displayName: string;
    loginEmail: string;
    disabled: boolean;
    pendingActivation: boolean;
    expired: boolean;
    lastLoginAt: number | null;
  };
  state: unknown;
  meta: Record<string, unknown>;
  revision: number;
  updatedAt: number;
  events: SnapshotEvent[];
  notes: SnapshotNote[];
  unitOverrides: Array<{ unitId: string; state: UnitOverrideState; reason: string; updatedBy: string | null; updatedAt: number }>;
  attempts: SnapshotAttempt[];
  /** Every unit check tried in this course, passed or not. */
  unitChecks?: UnitCheckStatus[];
  /** Written explanations ("Explain it") submitted by this student in this course. */
  writtenExplanations?: WrittenExplanationRecord[];
}

const enc = encodeURIComponent;

export function createStaffApi(api: Api) {
  return {
    roster: (courseId: string) => api<{ students: RosterStudent[] }>(`/api/staff/learning/roster?course=${enc(courseId || "all")}`),
    snapshot: (userId: string, courseId?: string) =>
      api<StudentSnapshot>(`/api/staff/learning/student/${enc(userId)}${courseId ? `?course=${enc(courseId)}` : ""}`),
    updateGoal: (userId: string, body: { courseId: string; weeklyGoal?: string; resolvePinId?: string; baseRevision: number }) =>
      api<{ ok: true; revision: number; updatedAt: number; meta: Record<string, unknown> }>(`/api/staff/learning/student/${enc(userId)}/goal`, { method: "PUT", body }),
    postNote: (body: { userId: string; courseId: string; noteText: string }) => api<{ ok: true; id: string }>("/api/staff/learning/notes", { method: "POST", body }),
    deactivateNote: (noteId: string) => api<{ ok: true }>("/api/staff/learning/notes", { method: "POST", body: { action: "deactivate", noteId } }),
    portfolio: (body: { userId: string; courseId: string; assessmentKey: string; score: number; total: number }) =>
      api<{ ok: true; revision: number }>("/api/staff/learning/portfolio", { method: "POST", body }),
    setOverride: (body: { studentId: string; courseId: string; unitId: string; state: UnitOverrideState; reason: string }) =>
      api<{ ok: true }>("/api/staff/learning/overrides", { method: "PUT", body }),
    clearOverride: (body: { studentId: string; courseId: string; unitId: string }) => api<{ ok: true; removed: number }>("/api/staff/learning/overrides", { method: "DELETE", body }),
    resetChallenge: (body: { studentId: string; courseId: string; assessmentId: string }) =>
      api<{ ok: true; removed: number }>("/api/staff/learning/challenge", { method: "DELETE", body }),
    clearStuckAlert: (body: { studentId: string; courseId: string; assessmentId: string }) =>
      api<{ ok: true; clearedAt: number }>("/api/staff/learning/stuck-alert", { method: "DELETE", body }),
    setExtraTime: (body: { studentId: string; timeMultiplier: TimeMultiplier }) =>
      api<{ ok: true; timeMultiplier: TimeMultiplier }>("/api/staff/learning/accommodations", { method: "PUT", body }),
    setGoals: (body: Goals & { studentId: string; courseId: string }) => api<{ ok: true }>("/api/staff/learning/goals", { method: "PUT", body }),
    reports: (status: ReportStatus) => api<{ reports: StaffReport[] }>(`/api/staff/learning/reports?status=${enc(status)}`),
    updateReport: (id: string, status: ReportStatus) => api<{ ok: true }>(`/api/staff/learning/reports/${enc(id)}`, { method: "PATCH", body: { status } }),
    explanations: (status: ExplanationTutorStatus) => api<{ status: ExplanationTutorStatus; explanations: StaffWrittenExplanation[] }>(`/api/staff/learning/explanations?status=${enc(status)}`),
    scoreExplanation: (id: string, body: { points: CriterionPoints; comment?: string; seenOnPaper?: boolean }) =>
      api<{ ok: true; id: string; tutorScore: number; tutorScoredAt: number; updatedAt: number }>(`/api/staff/learning/explanations/${enc(id)}`, { method: "PATCH", body })
  };
}

export type StaffApi = ReturnType<typeof createStaffApi>;

/** Network failures reject; turn them into a 0-status result so views can show one message. */
export async function safeCall<T>(p: Promise<ApiResult<T>>): Promise<ApiResult<T>> {
  try {
    return await p;
  } catch {
    return { status: 0, ok: false, data: null };
  }
}

export function errorText(res: ApiResult<unknown>, fallback: string): string {
  if (res.status === 0) return "You appear to be offline. Try again when you reconnect.";
  const d = res.data as { error?: unknown } | null;
  return typeof d?.error === "string" && d.error ? d.error : fallback;
}
