/**
 * Links from a skill to the earlier skills it builds on, offered after three misses in a row.
 */
import type { CourseModule } from "@vdm/contracts";

export interface EarlierLink {
  /** Null for a skill in the student's own course. */
  courseId: string | null;
  courseTitle: string | null;
  skillId: string;
  title: string;
}

/** The links to offer for a skill. One that leads nowhere (an unknown skill or course, or the skill itself) is dropped. */
export function earlierLinks(module: CourseModule, courses: ReadonlyArray<{ id: string; title: string }>, skillId: string): EarlierLink[] {
  const own = new Map(module.config.units.flatMap((u) => u.skills.map((s) => [s.id, s.title] as const)));
  const out: EarlierLink[] = [];
  for (const e of module.earlierSkills?.[skillId] ?? []) {
    if (e.course !== undefined && e.course !== module.config.id) {
      const course = courses.find((c) => c.id === e.course);
      if (course) out.push({ courseId: course.id, courseTitle: course.title, skillId: e.skill, title: e.title });
    } else if (e.skill !== skillId && own.has(e.skill)) {
      out.push({ courseId: null, courseTitle: null, skillId: e.skill, title: own.get(e.skill)! });
    }
  }
  return out;
}

/** `U5.S2`, or `prealgebra:U0.S2` for another course: how a link is written in the address bar. */
export const linkKey = (l: Pick<EarlierLink, "courseId" | "skillId">): string => (l.courseId ? `${l.courseId}:${l.skillId}` : l.skillId);

/** `U5.S2`, or `Prealgebra U0.S2` for another course. */
export const linkName = (l: EarlierLink): string => (l.courseTitle ? `${l.courseTitle} ${l.skillId}` : l.skillId);
