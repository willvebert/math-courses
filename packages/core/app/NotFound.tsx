import { onLinkClick } from "./router.ts";

export function NotFound(props: { path: string }) {
  return (
    <section class="auth-gate" data-testid="not-found">
      <div class="card auth-card">
        <h1 class="auth-heading">Page not found</h1>
        <p class="muted">Nothing lives at {props.path}.</p>
        <a class="btn btn-primary" href="/" onClick={onLinkClick}>
          Back to Course Catalog
        </a>
      </div>
    </section>
  );
}
