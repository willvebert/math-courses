/**
 * Loads a cartridge, owns its `CourseSync`, binds auto-sync (online / tab visible / cross-tab storage),
 * and hosts the course surfaces: Study Desk, Drill, Exam and Post-Test Review.
 */
import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { CourseModule } from "@vdm/contracts";
import { CourseSync } from "../sync/client.ts";
import { ToolsProvider } from "../tools/Tools.tsx";
import { DrillApp } from "./drill/DrillApp.tsx";
import { ExamApp } from "./exam/ExamApp.tsx";
import { ReviewApp } from "./review/ReviewApp.tsx";
import { StudyDesk } from "./study/StudyDesk.tsx";
import { CustomVisualsContext } from "../visuals/Visual.tsx";
import { TopBar } from "./auth.tsx";
import { NotFound } from "./NotFound.tsx";
import { onLinkClick, routePath, type Route } from "./router.ts";
import { useServices } from "./services.tsx";
import { PAGE_NAMES } from "./page-names.ts";

type CourseRoute = Extract<Route, { courseId: string }>;

const CLEAN_COOLDOWN_MS = 5 * 60_000;
const DIRTY_COOLDOWN_MS = 15_000;

export function useAutoSync(sync: CourseSync | null): void {
  useEffect(() => {
    if (!sync) return;
    const trigger = (force: boolean) => {
      if (!force) {
        const cooldown = sync.hasPendingWork()
          ? DIRTY_COOLDOWN_MS
          : CLEAN_COOLDOWN_MS;
        if (Date.now() - sync.lastSyncAt < cooldown) return;
      }
      void sync.syncNow();
    };
    const online = () => trigger(true);
    const visible = () =>
      document.visibilityState === "visible" && trigger(false);
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [sync]);
}

export function CourseShell(props: {
  route: CourseRoute;
  children?: (ctx: {
    module: CourseModule;
    sync: CourseSync;
  }) => ComponentChildren;
}) {
  const services = useServices();
  const entry = services.courses.find((c) => c.id === props.route.courseId);
  const [module, setModule] = useState<CourseModule | null>(null);
  const [sync, setSync] = useState<CourseSync | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!entry) return;
    let live = true;
    let created: CourseSync | null = null;
    setModule(null);
    setSync(null);
    setError(null);
    entry
      .load()
      .then((mod) => {
        if (!live) return;
        const skillIds = new Set(
          mod.config.units.flatMap((u) => u.skills.map((s) => s.id)),
        );
        created = new CourseSync({
          courseId: mod.config.id,
          api: services.api,
          store: services.store,
          session: services.session,
          validSkillIds: skillIds,
          ...(mod.config.spiral.v1ImportIntervalsDays ? { intervalsDays: mod.config.spiral.v1ImportIntervalsDays } : {}),
          firstUnitId: mod.config.units[0]?.id ?? "",
          schedule: (fn, ms) => {
            const t = setTimeout(fn, ms);
            return () => clearTimeout(t);
          },
        });
        setModule(mod);
        setSync(created);
        void created.bootstrap();
      })
      .catch(
        () =>
          live &&
          setError(
            "This course could not be loaded. Check your connection and try again.",
          ),
      );
    return () => {
      live = false;
      created?.dispose();
    };
  }, [entry, services]);

  useAutoSync(sync);

  if (!entry) return <NotFound path={routePath(props.route)} />;
  const nav = (["study", "drill"] as const).map((v) => (
    <a
      key={v}
      class="topbar-nav-link"
      href={routePath({ name: v, courseId: entry.id })}
      aria-current={props.route.name === v ? "page" : undefined}
      onClick={onLinkClick}
    >
      {v === "study" ? "Study Desk" : "Drills"}
    </a>
  ));

  return (
    <>
      <TopBar
        title={entry.title}
        subtitle={entry.category}
        sync={sync}
        nav={nav}
        onNotice={setNotice}
      />
      <main class="hub-main" data-testid="course-shell" data-course={entry.id}>
        <h1 class="sr-only">{entry.title}: {PAGE_NAMES[props.route.name]}</h1>
        {notice ? (
          <div class="alert" role="status">
            {notice}
          </div>
        ) : null}
        {error ? (
          <div class="alert alert-error" role="alert">
            {error}
          </div>
        ) : !module || !sync ? (
          <div class="card auth-card muted">Loading…</div>
        ) : (
          <CustomVisualsContext.Provider value={module.visuals ?? {}}>
            {!props.children && props.route.name === "drill" ? (
              // Drill is no-calculator: no ToolsProvider, so no #calc drawer or Reference drawer is ever mounted.
              <DrillApp module={module} sync={sync} />
            ) : (
              <ToolsProvider
                desmosUrl={module.config.desmosUrl}
                guides={module.config.desmosGuides}
                referenceSheet={module.tools?.referenceSheet}
                defaultAngle={module.tools?.defaultAngleMode ?? "deg"}
              >
                {props.children ? (
                  props.children({ module, sync })
                ) : props.route.name === "exam" ? (
                  <ExamApp key={`${props.route.assessmentId}${location.search}`} module={module} sync={sync} assessmentId={props.route.assessmentId} />
                ) : props.route.name === "review" ? (
                  <ReviewApp key={props.route.attemptId} module={module} sync={sync} attemptId={props.route.attemptId} />
                ) : (
                  <StudyDesk module={module} sync={sync} />
                )}
              </ToolsProvider>
            )}
          </CustomVisualsContext.Provider>
        )}
      </main>
    </>
  );
}
