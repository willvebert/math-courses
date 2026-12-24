/** Root component: session gate + route switch. */
import type { ComponentType } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { isAdminUser, isStaffUser } from "../sync/session.ts";
import { SignInCard, TopBar } from "./auth.tsx";
import type { CourseShell as CourseShellType } from "./CourseShell.tsx";
import type { StaffShell as StaffShellType } from "./StaffShell.tsx";
import { NotFound } from "./NotFound.tsx";
import { Hub } from "./Hub.tsx";
import { useRoute, type Route } from "./router.ts";
import { useServices, useSessionUser } from "./services.tsx";
import { warmCourseCache } from "../sw/warm.ts";
import { CourseAssetContext } from "../visuals/image-path.ts";
import { focusLost, focusOn, useCatchLostFocus } from "../a11y/focus.ts";
import { PAGE_NAMES } from "./page-names.ts";
export function App() {
  const { session, site, dev, courses } = useServices();
  const route = useRoute(dev);
  const user = useSessionUser();
  const [phase, setPhase] = useState<"loading" | "ready">(session.user ? "ready" : "loading");
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let live = true;
    void session.init().then((info) => {
      if (!live) return;
      setOffline(info.offline);
      setPhase("ready");
    });
    return () => {
      live = false;
    };
  }, [session]);

  useCatchLostFocus();
  const isCourseRoute = "courseId" in route;
  const course = "courseId" in route ? courses.find((c) => c.id === route.courseId)?.title : null;
  const title = [phase === "ready" && !user ? "Sign In" : PAGE_NAMES[route.name], course, "Vebert Does Math"].filter(Boolean).join(" · ");
  const shown = useRef(title);
  useEffect(() => {
    document.title = title;
    // A new page starts at its content, not at the top of the document. The first page is left alone.
    if (shown.current !== title && focusLost()) focusOn(document.querySelector("main"));
    shown.current = title;
  }, [title]);
  return (
    <>
      <a
        class="skip-link no-print"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          focusOn(document.querySelector("main"));
        }}
      >
        Skip to main content
      </a>
      {!isCourseRoute || !user ? <TopBar /> : null}
      {offline && user ? (
        <div class="cloud-sync-banner" role="status">
          You are offline. Progress is saved on this device and syncs when you reconnect.
        </div>
      ) : null}
      {phase === "loading" ? (
        <main class="hub-main">
          <section class="auth-gate" aria-live="polite">
            <div class="card auth-card muted" data-testid="auth-status">
              Loading…
            </div>
          </section>
        </main>
      ) : !user ? (
        <main class="hub-main">
          <SignInCard />
        </main>
      ) : user.mustChangePassword ? (
        <main class="hub-main">
          <section class="auth-gate">
            <div class="card auth-card">
              <h1 class="auth-heading">Update your password</h1>
              <p class="muted">Your account needs a new password before you continue. Change it on the Practice Site, then sign in again.</p>
              <a class="btn btn-primary" href={site.practiceSiteUrl} rel="noopener noreferrer">
                Go to the Practice Site
              </a>
            </div>
          </section>
        </main>
      ) : (
        <Routed route={route} staff={isStaffUser(user)} admin={isAdminUser(user)} />
      )}
      {!isCourseRoute ? (
        <footer class="hub-footer no-print">
          <div class="hub-footer-inner">{site.footer}</div>
        </footer>
      ) : null}
    </>
  );
}

function Placeholder(props: { title: string }) {
  return (
    <main class="hub-main">
      <div class="card card-subtle">
        <h1 class="hub-title">{props.title}</h1>
        <p class="muted">This view is not built yet.</p>
      </div>
    </main>
  );
}

function Routed(props: { route: Route; staff: boolean; admin: boolean }) {
  const { route } = props;
  switch (route.name) {
    case "hub":
      return (
        <main class="hub-main">
          <Hub />
        </main>
      );
    case "study":
    case "drill":
    case "exam":
    case "review":
      return <LazyCourseShell route={route} />;
    case "mentor":
      return props.staff ? <LazyStaffShell page="mentor" admin={props.admin} /> : <NotFound path="/mentor" />;
    case "admin":
      return props.admin ? <LazyStaffShell page="admin" admin /> : <NotFound path="/admin" />;
    case "workbench":
      return <DevWorkbench />;
    case "not-found":
      return <NotFound path={route.path} />;
  }
}

/** DEV-only: the dynamic import is dropped from production builds (import.meta.env.DEV is statically false). */
const loadWorkbench = import.meta.env.DEV ? () => import("../dev/Workbench.tsx") : null;

function DevWorkbench() {
  const [C, setC] = useState<ComponentType | null>(null);
  useEffect(() => {
    void loadWorkbench?.().then((m) => setC(() => m.default));
  }, []);
  return C ? <C /> : <Placeholder title="Workbench" />;
}

/** The course area (KaTeX, items, tools) is its own chunk so the catalog and sign-in load fast. */
let courseShellPromise: Promise<typeof CourseShellType> | null = null;
function LazyCourseShell(props: Parameters<typeof CourseShellType>[0]) {
  const [C, setC] = useState<typeof CourseShellType | null>(null);
  useEffect(() => {
    courseShellPromise ??= import("./CourseShell.tsx").then((m) => m.CourseShell);
    void courseShellPromise.then((c) => setC(() => c));
  }, []);
  const courseId = "courseId" in props.route ? props.route.courseId : null;
  useEffect(() => {
    if (courseId && import.meta.env.PROD) warmCourseCache(courseId);
  }, [courseId]);
  return C ? (
    <CourseAssetContext.Provider value={courseId}>
      <C {...props} />
    </CourseAssetContext.Provider>
  ) : (
    <main class="hub-main">
      <div class="card auth-card muted">Loading…</div>
    </main>
  );
}

let staffShellPromise: Promise<typeof StaffShellType> | null = null;
function LazyStaffShell(props: Parameters<typeof StaffShellType>[0]) {
  const [C, setC] = useState<typeof StaffShellType | null>(null);
  useEffect(() => {
    staffShellPromise ??= import("./StaffShell.tsx").then((m) => m.StaffShell);
    void staffShellPromise.then((c) => setC(() => c));
  }, []);
  return C ? (
    <C {...props} />
  ) : (
    <main class="hub-main">
      <div class="card auth-card muted">Loading…</div>
    </main>
  );
}
