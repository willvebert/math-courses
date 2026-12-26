/** Which version of an "Explain it" question a student gets, and whether they can still revise. */
import type { ExplanationVersion, WrittenExplanation, WrittenExplanationRecord } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";

/** The version already answered, or a steady pick for this student. Never the version kept for tutors. */
export function pickStudentVersion(family: WrittenExplanation, userId: string, answeredVersionId?: string): ExplanationVersion {
  const pool = family.versions.filter((v) => v.audience === "student");
  return family.versions.find((v) => v.id === answeredVersionId) ?? pool[hashSeed(`${userId}:${family.id}`) % pool.length]!;
}

/** While a revision is still possible, the sample uses different numbers, so it cannot be copied. */
export function pickSampleVersion(family: WrittenExplanation, version: ExplanationVersion, mayStillRevise: boolean): ExplanationVersion {
  if (!mayStillRevise) return version;
  return family.versions.find((v) => v.audience === "student" && v.id !== version.id) ?? version;
}

const fullMarks = (r: WrittenExplanationRecord) => r.tutorScore !== null && r.tutorScore >= r.maxPoints;

/** `open`: a tutor has scored the first answer and it missed points. `later`: it could still open. */
export function revisionStatus(tries: readonly WrittenExplanationRecord[]): "later" | "open" | "closed" {
  const first = tries.find((r) => r.tryNo === 1);
  if (tries.some((r) => r.tryNo === 2) || (first && fullMarks(first))) return "closed";
  return first && first.tutorScore !== null ? "open" : "later";
}
