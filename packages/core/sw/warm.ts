/** Page side of "cache a course on first open": asks the active Service Worker to cache the course's chunks. */

/**
 * Must equal `WARM_COURSE_MESSAGE` in runtime.ts (a test enforces it). Deliberately not imported: sharing a module
 * with the Service Worker would make Vite emit a shared chunk, and `sw.js` must stay a self-contained classic script.
 */
const WARM_COURSE_MESSAGE = "vdm-warm-course";

export function warmCourseCache(courseId: string): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready
    .then((reg) => reg.active?.postMessage({ type: WARM_COURSE_MESSAGE, courseId }))
    .catch(() => undefined);
}
