/** Page side of "cache a course on first open": asks the active Service Worker to cache the course's chunks. */
import { WARM_COURSE_MESSAGE } from "./runtime.ts";

export function warmCourseCache(courseId: string): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready
    .then((reg) => reg.active?.postMessage({ type: WARM_COURSE_MESSAGE, courseId }))
    .catch(() => undefined);
}
