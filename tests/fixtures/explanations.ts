/** Made-up "Explain it" questions for tests: 2 points, a 4-point written proof and a multi-part 6-point question. */
import { WrittenExplanationSchema, defineCourse, type WrittenExplanation } from "@vdm/contracts";
import mock from "./fixture-algebra/index.ts";

const version = (id: string, audience: "student" | "tutor", n: number) => ({
  id,
  audience,
  prompt: `Is $x + ${n} = x$ ever true? Explain.`,
  fullCreditSample: `No. Subtracting $x$ leaves $${n} = 0$, which is false.`,
  nearMissSample: `No, it just is not (${n}).`,
  nearMissNote: "Earns the claim only."
});
const versions = [version("A", "student", 5), version("B", "student", 8), version("T", "tutor", 11)];
const criterion = (id: string, label: string, maxPoints = 1) => ({ id, label, maxPoints, evidence: `GUIDE-${label}` });

export const TWO_POINT = WrittenExplanationSchema.parse({
  id: "U1.EX1", unitId: "U1", title: "Never Equal", maxPoints: 2, versions,
  criteria: [criterion("claim", "Claim"), criterion("reason", "Reason")]
});
export const PROOF = WrittenExplanationSchema.parse({
  id: "U2.EX1", unitId: "U2", title: "A Proof", kind: "written_proof", maxPoints: 4, versions,
  criteria: [criterion("givens", "Givens"), criterion("order", "Order"), criterion("reasons", "Reasons"), criterion("conclusion", "Conclusion")]
});
export const MULTI_PART = WrittenExplanationSchema.parse({
  id: "U3.EX1", unitId: "U3", title: "Three Parts", maxPoints: 6, versions,
  criteria: [criterion("part_a", "Part A", 2), criterion("part_b", "Part B", 3), criterion("part_c", "Part C")]
});
const BY_UNIT: Record<string, WrittenExplanation[]> = { U1: [TWO_POINT], U2: [PROOF], U3: [MULTI_PART] };

export const explainCourse = defineCourse({ ...mock, writtenExplanations: async (unitId) => BY_UNIT[unitId] ?? [] });
