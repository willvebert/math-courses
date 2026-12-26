/**
 * UI, printing, and gating tests for Written Explanations ("Explain it").
 * Covers every required test in `docs/v2/written-explanations-addition.md` §5:
 * - Scoring guide cannot be opened before an answer is submitted.
 * - Sample answer uses different numbers while the student can still revise.
 * - Score of 0 and skipping an explanation never lock a unit, lower mastery, or alter pass status.
 * - Revision is limited to 1 revision.
 * - Printable sheet keeps the scoring guide on a separate page for staff only (never shown to students).
 * - Tutor Explanations queue loads unscored answers, lets tutor tap points + comment + save.
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import algebra2 from "../../courses/algebra2/index.ts";
import { computeAccess } from "../../packages/core/learn/progress.ts";
import { ExplainItCard } from "../../packages/core/app/study/ExplainItCard.tsx";
import { ExplanationsQueue } from "../../packages/core/app/mentor/ExplanationsQueue.tsx";
import { createStaffApi } from "../../packages/core/app/mentor/staff-api.ts";
import { WrittenExplanationPrintView } from "../../packages/core/print/PrintSheets.tsx";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { pickSampleVersion, pickStudentVersion } from "../../packages/core/learn/explanations.ts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import type { StaffWrittenExplanation } from "@vdm/contracts";

afterEach(cleanup);

function makeSync(userId = "stu-1") {
  const store = createMemoryStorage();
  const api = createApi(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
  return new CourseSync({
    courseId: "algebra2",
    api,
    store,
    session: { user: { id: userId, username: "ava", displayName: "Ava", role: "student", mustChangePassword: false } },
    now: () => 1_750_000_000_000
  });
}

describe("Algebra 2 Unit 5 written explanation content", () => {
  it("provides at least 3 distinct versions (2 student + 1 tutor), 2-point rubric, samples, and clean copy", async () => {
    const list = await algebra2.writtenExplanations!("U5");
    expect(list).toHaveLength(1);
    const ex = list[0]!;
    expect(ex.unitId).toBe("U5");
    expect(ex.maxPoints).toBe(2);
    expect(ex.criteria.map((c) => c.label)).toEqual(["Claim", "Reason"]);
    expect(ex.versions.filter((v) => v.audience === "student").length).toBeGreaterThanOrEqual(2);
    expect(ex.versions.filter((v) => v.audience === "tutor").length).toBeGreaterThanOrEqual(1);
    // Distinct prompts (different numbers) and zero exclamation marks or classroom jargon.
    const prompts = new Set(ex.versions.map((v) => v.prompt));
    expect(prompts.size).toBe(ex.versions.length);
    for (const v of ex.versions) {
      const combined = `${v.prompt} ${v.fullCreditSample} ${v.nearMissSample} ${v.nearMissNote}`;
      expect(combined).not.toContain("!");
      expect(combined.toLowerCase()).not.toMatch(/\b(classroom|homework|your teacher|remediation)\b/);
    }
  });
});

describe("ExplainItCard student flow & gating invariants", () => {
  it("hides the scoring guide before submission, shows a different-number sample while revising is open, and limits to 1 revision", async () => {
    const sync = makeSync("stu-1");
    render(<ExplainItCard module={algebra2} sync={sync} unitId="U5" userId="stu-1" />);

    await waitFor(() => expect(screen.getByTestId("explain-it-card")).toBeTruthy());
    // Scoring guide MUST NOT exist before submitting.
    expect(screen.queryByTestId("explain-scoring-guide")).toBeNull();
    expect(screen.queryByTestId("explain-samples")).toBeNull();

    const activeVersion = screen.getByTestId("explain-prompt").getAttribute("data-version");
    expect(activeVersion).toBeTruthy();

    // Submit a typed explanation.
    fireEvent.input(screen.getByTestId("explain-textarea"), { target: { value: "No, because dividing by 0 is not allowed." } });
    fireEvent.click(screen.getByTestId("explain-submit-btn"));

    // Now scoring guide appears, and sample uses DIFFERENT numbers (different version id).
    await waitFor(() => expect(screen.getByTestId("explain-scoring-guide")).toBeTruthy());
    const sampleVersionBeforeRev = screen.getByTestId("explain-samples").getAttribute("data-sample-version");
    expect(sampleVersionBeforeRev).not.toBe(activeVersion);

    // Self-score 0 / 2 and verify unit gating & mastery are completely untouched.
    const stateBefore = JSON.stringify(sync.state());
    const accessBefore = computeAccess(algebra2.config, "student", sync.boot(), sync.state());
    fireEvent.click(screen.getByTestId("save-self-score-btn"));
    expect(sync.boot().writtenExplanations[0]?.studentScore).toBe(0);
    expect(JSON.stringify(sync.state())).toBe(stateBefore);
    const accessAfter = computeAccess(algebra2.config, "student", sync.boot(), sync.state());
    expect(accessAfter).toEqual(accessBefore);

    // Revise once — button disappears after the 1 allowed revision.
    fireEvent.click(screen.getByTestId("explain-revise-btn"));
    fireEvent.input(screen.getByTestId("explain-revision-textarea"), { target: { value: "No, it has a hole at x = 3." } });
    fireEvent.click(screen.getByTestId("explain-revision-submit"));

    await waitFor(() => expect(screen.queryByTestId("explain-revise-btn")).toBeNull());
    expect(sync.boot().writtenExplanations[0]?.revisionCount).toBe(1);
  });

  it("skipping an explanation never blocks unit access or alters exam records", () => {
    const sync = makeSync("stu-skip");
    sync.submitAttempt({ assessmentId: "U5", form: "A", mode: "standard", score: 13, total: 15, passedGate: true, elapsedMs: 60_000, items: [] });
    expect(sync.boot().writtenExplanations).toHaveLength(0);
    const access = computeAccess(algebra2.config, "student", sync.boot(), sync.state());
    expect(access[0]?.unlocked).toBe(true);
    expect(access[0]?.finished).toBe(true);
  });

  it("renders tutor feedback safely as text (no HTML injection)", async () => {
    const sync = makeSync("stu-xss");
    const rec = sync.submitWrittenExplanation({
      unitId: "U5",
      explanationId: "U5.EX1",
      versionId: "A",
      mode: "typed",
      responseText: "<img src=x onerror=alert(1)> No, hole at x = 3.",
      maxPoints: 2
    });
    // Simulate server-delivered tutor score in boot cache.
    const raw = sync.boot();
    raw.writtenExplanations = [{ ...rec, tutorScore: 2, tutorStatus: "scored", tutorComment: "<script>alert(2)</script> Nice work." }];
    (sync as unknown as { writeBoot(b: typeof raw): void }).writeBoot(raw);

    const { container } = render(<ExplainItCard module={algebra2} sync={sync} unitId="U5" userId="stu-xss" />);
    await waitFor(() => expect(screen.getByTestId("explain-tutor-feedback")).toBeTruthy());
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByTestId("explain-tutor-feedback").textContent).toContain("Tutor score: 2 / 2");
  });
});

describe("WrittenExplanationPrintView", () => {
  it("never prints the scoring guide for students, and prints it on a separate page for staff", async () => {
    const family = (await algebra2.writtenExplanations!("U5"))[0]!;
    const version = pickStudentVersion(family, "stu-1");
    expect(pickSampleVersion(family, version.id, true).id).not.toBe(version.id);

    // Student with showRubric=true still NEVER gets the scoring guide.
    const studentView = render(
      <WrittenExplanationPrintView courseTitle="Algebra 2" unitTitle="Rational Expressions & Functions" family={family} version={version} staff={false} showRubric />
    );
    expect(studentView.queryByTestId("explanation-print-rubric")).toBeNull();
    expect(studentView.getByTestId("print-explanation").textContent).not.toContain("Scoring Guide");
    studentView.unmount();

    // Staff with showRubric=true gets the scoring guide on a separate page break.
    const staffView = render(
      <WrittenExplanationPrintView courseTitle="Algebra 2" unitTitle="Rational Expressions & Functions" family={family} version={version} staff showRubric />
    );
    const rubric = staffView.getByTestId("explanation-print-rubric");
    expect(rubric.className).toContain("print-page-break-before");
    expect(rubric.textContent).toContain("Claim");
    expect(rubric.textContent).toContain("Reason");
    expect(rubric.textContent).toContain("Full-credit sample");
    expect(rubric.textContent).toContain("Near-miss sample");
  });
});

describe("ExplanationsQueue tutor scoring UI", () => {
  it("lists unscored explanations, lets tutor tap points + comment + save, and removes them from pending", async () => {
    let savedBody: Record<string, unknown> | null = null;
    const queueRow: StaffWrittenExplanation = {
      id: "exp-queue-1",
      userId: "s1",
      studentName: "Ava Student",
      courseId: "algebra2",
      unitId: "U5",
      explanationId: "U5.EX1",
      versionId: "A",
      mode: "typed",
      responseText: "No, at x = 3 the denominator is zero so there is a hole at (3, 6).",
      revisionText: null,
      revisionCount: 0,
      maxPoints: 2,
      studentPoints: { claim: 1, reason: 1 },
      studentScore: 2,
      studentScoredAt: 1_750_000_000_000,
      tutorPoints: null,
      tutorScore: null,
      tutorComment: "",
      seenOnPaper: false,
      tutorScoredBy: null,
      tutorScoredAt: null,
      tutorStatus: "pending",
      submittedAt: 1_750_000_000_000,
      updatedAt: 1_750_000_000_000
    };
    const fakeApi = createApi(async (input, init) => {
      const url = String(input);
      if (url.includes("/api/staff/learning/explanations?status=pending")) {
        return new Response(JSON.stringify({ status: "pending", explanations: savedBody ? [] : [queueRow] }), { status: 200 });
      }
      if (url.includes("/api/staff/learning/explanations/exp-queue-1") && init?.method === "PATCH") {
        savedBody = JSON.parse(String(init.body));
        return new Response(JSON.stringify({ ok: true, id: "exp-queue-1", tutorScore: 2, tutorScoredAt: 1_750_000_100_000, updatedAt: 1_750_000_100_000 }), {
          status: 200
        });
      }
      return new Response(JSON.stringify({ status: "scored", explanations: [] }), { status: 200 });
    });
    const courses: CourseEntry[] = [{ id: "algebra2", title: "Algebra 2", category: "Core Math", subtitle: "", status: "beta", devOnly: true, load: async () => algebra2 }];

    render(<ExplanationsQueue api={createStaffApi(fakeApi)} courses={courses} />);
    await waitFor(() => expect(screen.getByTestId("tutor-save-exp-queue-1")).toBeTruthy());

    fireEvent.input(screen.getByTestId("tutor-comment-exp-queue-1"), { target: { value: "Spot on." } });
    fireEvent.click(screen.getByTestId("tutor-save-exp-queue-1"));

    await waitFor(() => expect(screen.queryByTestId("tutor-save-exp-queue-1")).toBeNull());
    expect(savedBody).toEqual({ points: { claim: 1, reason: 1 }, comment: "Spot on.", seenOnPaper: false });
  });
});
