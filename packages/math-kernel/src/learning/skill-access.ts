/**
 * `resolveSkillAccess()` (v2.0.4 §4.J): skill-level access for test-prep cartridges.
 *
 * A skill is open when staff, or its unit is open, or its `earlyAccess.prereqUnits` are all satisfied; and, if it
 * declares a `skillGate`, every required unit is satisfied. A staff `locked` unit override always wins.
 * Early access opens lessons, practice and FSRS only; the unit check and unit unlock still follow the unit DAG.
 */
import type { UnitAccess } from "@vdm/contracts";
import { createGateEvaluator, type AccessUnit, type ResolveUnitAccessInput } from "./unit-access.ts";

export interface AccessSkill {
  id: string;
  unitId: string;
  earlyAccess?: { prereqUnits: readonly string[] } | undefined;
  skillGate?: { requiresUnits: readonly string[] } | undefined;
}

export type SkillAccessReason = "staff" | "unit-open" | "early-access" | "skill-gate-pending" | "unit-locked" | "override-locked";

export interface SkillAccess {
  skillId: string;
  open: boolean;
  reason: SkillAccessReason;
  /** Units still unsatisfied for the reason above. */
  blockedBy: string[];
}

export function resolveSkillAccess(
  input: ResolveUnitAccessInput & { skills: readonly AccessSkill[]; unitAccess: readonly UnitAccess[] }
): SkillAccess[] {
  const ev = createGateEvaluator(input);
  const unitsById = new Map<string, AccessUnit>(input.units.map((u) => [u.id, u]));
  const accessByUnit = new Map(input.unitAccess.map((a) => [a.unitId, a]));
  const isSatisfied = (id: string): boolean => {
    const u = unitsById.get(id);
    return !!u && ev.satisfied(u);
  };
  const staff = input.role === "admin" || input.role === "tutor";

  return input.skills.map((s): SkillAccess => {
    if (staff) return { skillId: s.id, open: true, reason: "staff", blockedBy: [] };
    const ua = accessByUnit.get(s.unitId);
    if (ua?.reason === "override-locked") return { skillId: s.id, open: false, reason: "override-locked", blockedBy: [] };
    const gateBlocked = (s.skillGate?.requiresUnits ?? []).filter((id) => !isSatisfied(id));
    if (gateBlocked.length > 0) return { skillId: s.id, open: false, reason: "skill-gate-pending", blockedBy: gateBlocked };
    if (ua?.unlocked) return { skillId: s.id, open: true, reason: "unit-open", blockedBy: [] };
    const early = s.earlyAccess?.prereqUnits;
    if (early) {
      const pending = early.filter((id) => !isSatisfied(id));
      if (pending.length === 0) return { skillId: s.id, open: true, reason: "early-access", blockedBy: [] };
    }
    return { skillId: s.id, open: false, reason: "unit-locked", blockedBy: ua?.blockedBy ?? [] };
  });
}
