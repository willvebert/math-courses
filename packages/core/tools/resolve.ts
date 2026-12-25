/**
 * Which tools an item may use. Mode-driven (spec §4H): Drill never gets tools on any device. In an assessment the
 * section's list is authoritative, plus any tool the exam builder granted to this one question; otherwise the item's
 * own `allowedTools`, then the course defaults. Tips & Tricks shows only outside assessments.
 *
 * Assessments use Desmos only: a section that lists the generic `scientific` tool gets Desmos scientific, and the
 * built-in calculators never open on a test.
 */
import type { AssessmentSection, CourseConfig, ProblemObject, Tool } from "@vdm/contracts";

export interface ToolContext {
  problem: Pick<ProblemObject, "surface" | "allowedTools"> | null;
  config: Pick<CourseConfig, "defaultTools" | "desmosGuides">;
  assessment?: { section?: Pick<AssessmentSection, "allowedTools"> | null; itemTools?: readonly Tool[] | undefined } | null;
}

export interface ResolvedTools {
  tools: Tool[];
  showTips: boolean;
  isAssessment: boolean;
}

export const isCalculator = (t: Tool): boolean => t === "desmos" || t === "desmos-scientific" || t === "scientific" || t === "stats";

/** Desmos-only form of a test's tool list. Graphing already covers scientific, so the two never show together. */
export function assessmentTools(tools: readonly Tool[]): Tool[] {
  const mapped = tools.filter((t) => t !== "stats").map((t): Tool => (t === "scientific" ? "desmos-scientific" : t));
  return [...new Set(mapped)].filter((t) => t !== "desmos-scientific" || !mapped.includes("desmos"));
}

/** True when the course author marked the question for a calculator and it asks for a rounded decimal. */
export function asksForRoundedAnswer(p: Pick<ProblemObject, "allowedTools" | "promptText" | "promptLatex">): boolean {
  return p.allowedTools.includes("scientific") && /\bnearest (tenth|hundredth|thousandth|cent)\b/i.test(`${p.promptText} ${p.promptLatex ?? ""}`);
}

export function resolveTools(ctx: ToolContext): ResolvedTools {
  const isAssessment = !!ctx.assessment;
  const none = { tools: [] as Tool[], showTips: false, isAssessment };
  if (!ctx.problem || ctx.problem.surface === "drill" || ctx.problem.surface === "print") return none;
  let tools: Tool[];
  if (ctx.assessment) tools = assessmentTools([...(ctx.assessment.section?.allowedTools ?? []), ...(ctx.assessment.itemTools ?? [])]);
  else if (ctx.problem.allowedTools.length > 0) tools = [...ctx.problem.allowedTools];
  else tools = [...ctx.config.defaultTools];
  tools = [...new Set(tools)];
  return { tools, showTips: !isAssessment && tools.includes("desmos") && ctx.config.desmosGuides.length > 0, isAssessment };
}
