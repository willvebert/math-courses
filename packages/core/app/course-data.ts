/**
 * Live view of one course's local learning data for Study / Drill: synced state, bootstrap cache, device meta and
 * the client-evaluated unit access. Re-renders whenever the `CourseSync` reports a change.
 */
import { useEffect, useMemo, useState } from "preact/hooks";
import type { CourseModule, SessionUser, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { computeAccess, skillIndex, type SkillInfo } from "../learn/progress.ts";
import type { CourseMeta } from "../sync/merge.ts";
import type { BootstrapCache, CourseSync } from "../sync/client.ts";

export interface CourseData {
  state: SyncStateV2;
  boot: BootstrapCache;
  meta: CourseMeta;
  access: UnitAccess[];
  skills: Map<string, SkillInfo>;
}

export function useCourseData(module: CourseModule, sync: CourseSync, user: SessionUser | null): CourseData {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const reread = () => setVersion((v) => v + 1);
    const stop = sync.onChange(reread);
    // The server may have answered between the first drawing and now; without this the tutor's unlock or note waits for a reload.
    reread();
    return stop;
  }, [sync]);
  const skills = useMemo(() => skillIndex(module.config), [module]);
  return useMemo(() => {
    const state = sync.state();
    const boot = sync.boot();
    const meta = sync.meta();
    const access = computeAccess(module.config, user?.role ?? "student", boot, state);
    return { state, boot, meta, access, skills };
  }, [version, sync, module, user?.role, skills]);
}

/** The unit a student is working in: their saved choice if still unlocked, else the first unlocked unit. */
export function currentUnitId(module: CourseModule, data: Pick<CourseData, "meta" | "access">): string {
  const open = data.access.filter((a) => a.unlocked).map((a) => a.unitId);
  if (open.includes(data.meta.currentUnit)) return data.meta.currentUnit;
  return open[0] ?? module.config.units[0]?.id ?? "";
}
