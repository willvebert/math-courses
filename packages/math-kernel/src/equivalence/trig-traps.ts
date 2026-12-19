import { containsTrig, evaluate, type Node } from "./parser.ts";

export type TrigTrapTag = "trig_radian_mode_trap" | "trig_degree_mode_trap";

/**
 * Detects calculator angle-mode mistakes on trig items.
 *
 * - `trig_radian_mode_trap`: the item is in degrees, but the student's value is what radian mode produces
 *   (e.g. sin 30 → -0.988 instead of 0.5).
 * - `trig_degree_mode_trap`: the item is in radians, but the student's value is what degree mode produces
 *   (e.g. sin(π/6) → 0.00914 instead of 0.5).
 */
export function detectTrigModeTrap(
  expected: Node,
  studentValue: number,
  intendedMode: "deg" | "rad",
  vars: Readonly<Record<string, number>> = {},
  tol = 1e-3
): TrigTrapTag | null {
  if (!Number.isFinite(studentValue) || !containsTrig(expected)) return null;
  const intended = evaluate(expected, vars, { angleMode: intendedMode });
  const other = evaluate(expected, vars, { angleMode: intendedMode === "deg" ? "rad" : "deg" });
  if (Number.isNaN(other)) return null;
  const close = (a: number, b: number) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  if (!Number.isNaN(intended) && close(intended, other)) return null;
  if (!close(studentValue, other)) return null;
  if (!Number.isNaN(intended) && close(studentValue, intended)) return null;
  return intendedMode === "deg" ? "trig_radian_mode_trap" : "trig_degree_mode_trap";
}
