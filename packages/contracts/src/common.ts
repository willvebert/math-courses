import { z } from "zod";

/** Course slug, e.g. `sat-math` (matches the Worker's `VALID_COURSE_ID`). */
export const COURSE_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;
export const CourseIdSchema = z.string().regex(COURSE_ID_PATTERN, "Invalid course id");

/** Unit id, e.g. `U0`, `U10`, `CI1`. */
export const UnitIdSchema = z.string().regex(/^[A-Z][A-Z0-9_]{0,15}$/, "Invalid unit id");

/** Skill id, e.g. `U3.S7` or a Prealgebra-style `u2.s4`. */
export const SkillIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, "Invalid skill id");

/** Cross-course concept id, e.g. `alg.linear.solve_one_var` or `sat.desmos.core_graph_table`. */
export const ConceptIdSchema = z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){1,5}$/, "Invalid concept id");

/** Unsigned 32-bit deterministic seed. */
export const SeedSchema = z.number().int().min(0).max(0xffffffff);

/** Epoch milliseconds. */
export const EpochMsSchema = z.number().int().min(0);

/**
 * v2 surfaces. Drill is strictly no-calculator on every device (mode-driven, not screen-size-driven).
 * `sprint` (v2.0.4 §4.N) is the opt-in timed, tools-allowed complement to Drill (desktop/tablet only).
 * v1 used `desktop` (Study) and `mobile` (Drill); see `surfaceFromV1()`.
 */
export const SurfaceSchema = z.enum(["study", "drill", "exam", "print", "sprint"]);
export type Surface = z.infer<typeof SurfaceSchema>;

export function surfaceFromV1(v1: string): Surface {
  switch (v1) {
    case "mobile":
    case "drill":
      return "drill";
    case "print":
      return "print";
    case "exam":
      return "exam";
    case "sprint":
      return "sprint";
    default:
      return "study";
  }
}

export const RoleSchema = z.enum(["student", "tutor", "admin"]);
export type Role = z.infer<typeof RoleSchema>;

export const ToolSchema = z.enum(["desmos", "desmos-scientific", "scientific", "reference-sheet", "stats"]);
export type Tool = z.infer<typeof ToolSchema>;

export const SubjectSchema = z.enum(["math", "test-prep"]);
export type Subject = z.infer<typeof SubjectSchema>;
