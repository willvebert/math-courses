import type { ExplanationVersion, WrittenExplanation } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";

/** Picks a deterministic student version (or keeps the version the student already submitted). */
export function pickStudentVersion(family: WrittenExplanation, userId: string, existingVersionId?: string | null): ExplanationVersion {
  if (existingVersionId) {
    const found = family.versions.find((v) => v.id === existingVersionId);
    if (found) return found;
  }
  const studentVersions = family.versions.filter((v) => v.audience === "student");
  const pool = studentVersions.length > 0 ? studentVersions : family.versions;
  const idx = hashSeed(`${userId || "anon"}:${family.id}`) % pool.length;
  return pool[idx]!;
}

/** Picks a sample version: always uses different numbers while the student can still revise. */
export function pickSampleVersion(family: WrittenExplanation, activeVersionId: string, canStillRevise: boolean): ExplanationVersion {
  if (canStillRevise) {
    const diffStudent = family.versions.find((v) => v.audience === "student" && v.id !== activeVersionId);
    if (diffStudent) return diffStudent;
    const diffAny = family.versions.find((v) => v.id !== activeVersionId);
    if (diffAny) return diffAny;
  }
  return family.versions.find((v) => v.id === activeVersionId) ?? family.versions[0]!;
}
