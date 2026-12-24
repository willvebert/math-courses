/** Skills that stay closed inside an open unit until other units are finished (`skillGate`, e.g. SAT U9.S4). */
import type { CourseConfig, UnitAccess } from "@vdm/contracts";

/** The listed units a student has not finished (none for staff). */
export function unitsUnfinished(ids: readonly string[] | undefined, access: readonly UnitAccess[]): string[] {
  return (ids ?? []).filter((id) => {
    const ua = access.find((x) => x.unitId === id);
    return !!ua && ua.reason !== "staff" && !ua.finished;
  });
}

/** Skill id → the units still to finish before it opens. Skills that are not held back are left out. */
export function lockedSkills(config: Pick<CourseConfig, "units">, access: readonly UnitAccess[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const s of config.units.flatMap((u) => u.skills)) {
    const left = unitsUnfinished(s.skillGate?.requiresUnits, access);
    if (left.length > 0) out.set(s.id, left);
  }
  return out;
}

/** True when the skill's unit is open and the skill itself is not held back. */
export function isSkillOpen(config: Pick<CourseConfig, "units">, access: readonly UnitAccess[], skillId: string): boolean {
  const unit = config.units.find((u) => u.skills.some((s) => s.id === skillId));
  return !!unit && !!access.find((a) => a.unitId === unit.id)?.unlocked && !lockedSkills(config, access).has(skillId);
}
