/** Staff area (Mentor View + admin usage): its own lazy chunk, so students never download it. Links live in the account menu. */
import { AdminApp } from "./admin/AdminApp.tsx";
import { MentorApp } from "./mentor/MentorApp.tsx";

export function StaffShell(props: { page: "mentor" | "admin"; admin: boolean }) {
  return props.page === "mentor" ? <MentorApp /> : <AdminApp />;
}
