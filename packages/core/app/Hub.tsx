/** Course Catalog (v1 `index.html` hub, same classes). */
import { routePath, onLinkClick } from "./router.ts";
import { useServices, useSessionUser } from "./services.tsx";

export function Hub() {
  const { courses } = useServices();
  const user = useSessionUser();
  return (
    <section class="hub-catalog">
      <div class="hub-intro">
        <div>
          <h1 class="hub-title">Course Catalog</h1>
          <p class="muted">{user ? `Welcome back, ${user.displayName || user.username}. Pick a course to open your Study Desk or launch mobile drills.` : "Pick a course."}</p>
        </div>
      </div>
      {courses.length === 0 ? (
        <div class="card card-subtle" data-testid="hub-empty">
          <p class="muted" style={{ margin: 0 }}>
            No courses are available in the new app yet. Your current courses keep working on the existing site.
          </p>
        </div>
      ) : (
        <div class="course-grid" data-testid="course-grid">
          {courses.map((c) => {
            const disabled = c.status === "coming-soon";
            return (
              <article class="card course-card" key={c.id}>
                <div class="course-card-head">
                  <span class={`pill ${c.status === "live" ? "pill-indigo" : "pill-slate"}`}>
                    {c.status === "live" ? "Available" : c.status === "beta" ? "Beta" : "Coming Soon"}
                  </span>
                </div>
                <div class="eyebrow">{c.category}</div>
                <h2 class="course-card-title">{c.title}</h2>
                <p class="muted course-card-sub">{c.subtitle}</p>
                <div class="course-card-actions">
                  {disabled ? (
                    <span class="btn btn-primary btn-disabled" aria-disabled="true">
                      Open Study Desk
                    </span>
                  ) : (
                    <>
                      <a class="btn btn-primary" href={routePath({ name: "study", courseId: c.id })} onClick={onLinkClick}>
                        Open Study Desk
                      </a>
                      <a class="btn btn-secondary" href={routePath({ name: "drill", courseId: c.id })} onClick={onLinkClick}>
                        Phone Drills
                      </a>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
