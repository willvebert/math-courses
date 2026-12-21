import { onLinkClick } from "./router.ts";

export function NotFound(props: { path: string }) {
  const course = /^\/c\/[^/]+(\/|$)/.test(props.path);
  return (
    <section class="auth-gate" data-testid="not-found">
      <div class="card auth-card">
        <h1 class="auth-heading">{course ? "Course not available yet" : "Page not found"}</h1>
        <p class="muted">
          {course ? "This course is not open for study yet. The catalog lists everything you can start today." : `Nothing lives at ${props.path}.`}
        </p>
        <a class="btn btn-primary" href="/" onClick={onLinkClick}>
          Back to Course Catalog
        </a>
      </div>
    </section>
  );
}
