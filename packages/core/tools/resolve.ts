/**
 * Which tools an item may use. Mode-driven (spec §4H): Drill never gets tools on any device. In an assessment the
 * section's list is authoritative (No-Calc sections get nothing); otherwise the item's own `allowedTools`, then the
 * course defaults. Tips & Tricks shows only outside assessments.
 */
import type { AssessmentSection, CourseConfig, ProblemObject, Tool } from "@vdm/contracts";

export interface ToolContext {
  problem: Pick<ProblemObject, "surface" | "allowedTools"> | null;
  config: Pick<CourseConfig, "defaultTools" | "desmosGuides">;
  assessment?: { section?: Pick<AssessmentSection, "allowedTools"> | null } | null;
}

export interface ResolvedTools {
  tools: Tool[];
  showTips: boolean;
  isAssessment: boolean;
}

export function resolveTools(ctx: ToolContext): ResolvedTools {
  const isAssessment = !!ctx.assessment;
  const none = { tools: [] as Tool[], showTips: false, isAssessment };
  if (!ctx.problem || ctx.problem.surface === "drill" || ctx.problem.surface === "print") return none;
  let tools: Tool[];
  if (ctx.assessment?.section) tools = [...ctx.assessment.section.allowedTools];
  else if (ctx.problem.allowedTools.length > 0) tools = [...ctx.problem.allowedTools];
  else tools = isAssessment ? [] : [...ctx.config.defaultTools];
  tools = [...new Set(tools)];
  return { tools, showTips: !isAssessment && tools.includes("desmos") && ctx.config.desmosGuides.length > 0, isAssessment };
}
