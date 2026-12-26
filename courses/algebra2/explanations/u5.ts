/**
 * Algebra 2 Unit 5 Written Explanation ("Explain it"): Hole vs. Line.
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` (Unit 5)
 *       and `docs/v2/written-explanations-addition.md`.
 *
 * 2 points (Claim + Reason), never counts toward passing, never lowers mastery, never blocks Unit 6.
 * Three versions with different numbers: two student versions (A, B) and one tutor live version (T).
 */
import { WrittenExplanationSchema, type WrittenExplanation } from "@vdm/contracts";

export const U5_EXPLANATIONS: WrittenExplanation[] = [
  WrittenExplanationSchema.parse({
    id: "U5.EX1",
    unitId: "U5",
    title: "Same Function or Missing a Point?",
    kind: "explanation",
    maxPoints: 2,
    criteria: [
      {
        id: "claim",
        label: "Claim",
        maxPoints: 1,
        evidence: "States clearly that the two expressions do not define the same function."
      },
      {
        id: "reason",
        label: "Reason",
        maxPoints: 1,
        evidence:
          "Uses this question's specific excluded value of $x$ to show that the first function has a zero denominator (undefined, with a hole on its graph) while the linear function is defined there."
      }
    ],
    versions: [
      {
        id: "A",
        audience: "student",
        prompt: "Are $f(x) = \\frac{x^2 - 9}{x - 3}$ and $g(x) = x + 3$ the same function? Explain.",
        fullCreditSample:
          "No. Although $\\frac{x^2 - 9}{x - 3} = \\frac{(x - 3)(x + 3)}{x - 3} = x + 3$ for every $x \\ne 3$, the two functions have different domains: $f(3)$ is undefined because the denominator $3 - 3 = 0$, leaving a hole at $(3, 6)$, whereas $g(3) = 6$.",
        nearMissSample: "No, because you are never allowed to divide by zero in a fraction.",
        nearMissNote:
          "Earns 1 of 2 points (Claim only). It states a general rule without naming $x = 3$ or showing how $f$ and $g$ differ at $x = 3$."
      },
      {
        id: "B",
        audience: "student",
        prompt: "Are $f(x) = \\frac{x^2 - 16}{x + 4}$ and $g(x) = x - 4$ the same function? Explain.",
        fullCreditSample:
          "No. Factoring gives $\\frac{(x + 4)(x - 4)}{x + 4} = x - 4$ for every $x \\ne -4$, but $f(-4)$ is undefined because $-4 + 4 = 0$. The graph of $f$ has a hole at $(-4, -8)$, while $g(-4) = -8$ is a solid point.",
        nearMissSample: "No, because $f(x)$ has a denominator and $g(x)$ does not, so they cannot be equal.",
        nearMissNote:
          "Earns 1 of 2 points (Claim only). Having a denominator alone does not prove two functions differ; the reason must point to $x = -4$ where the denominator is $0$."
      },
      {
        id: "T",
        audience: "tutor",
        prompt: "Are $f(x) = \\frac{x^2 - 25}{x - 5}$ and $g(x) = x + 5$ the same function? Explain.",
        fullCreditSample:
          "No. For every $x \\ne 5$ the factor $(x - 5)$ cancels to give $x + 5$, but at $x = 5$ the denominator of $f$ is $0$, so $f(5)$ is undefined (a hole at $(5, 10)$) while $g(5) = 10$.",
        nearMissSample: "Yes, because $x^2 - 25 = (x - 5)(x + 5)$ and canceling $(x - 5)$ leaves $x + 5$.",
        nearMissNote:
          "Earns 0 of 2 points. Canceling $(x - 5)$ is valid only when $x \\ne 5$; it misses that $x = 5$ is excluded from the domain of $f$."
      }
    ]
  })
];
