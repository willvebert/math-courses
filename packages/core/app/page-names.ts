/** What each page is called in the browser tab and in its (hidden) course heading. */
import type { Route } from "./router.ts";

export const PAGE_NAMES: Record<Route["name"], string> = {
  hub: "Course Catalog",
  study: "Study Desk",
  drill: "Drills",
  exam: "Test",
  review: "Test Review",
  mentor: "Mentor View",
  admin: "Admin",
  workbench: "Workbench",
  "not-found": "Page Not Found"
};
