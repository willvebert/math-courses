/**
 * Phase 1 placeholder shell for the v2 Preact PWA.
 * Phase 2 replaces this with the unified Study / Drill / Exam / Mentor app.
 */
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

type AuthState = { status: "loading" } | { status: "signed-out" } | { status: "signed-in"; displayName: string };

function App() {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { authenticated?: boolean; user?: { displayName?: string } } | null) => {
        if (cancelled) return;
        if (body && body.authenticated && body.user) {
          setAuth({ status: "signed-in", displayName: String(body.user.displayName || "") });
        } else {
          setAuth({ status: "signed-out" });
        }
      })
      .catch(() => {
        if (!cancelled) setAuth({ status: "signed-out" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: "40rem", margin: "3rem auto", padding: "0 1rem" }}>
      <h1>Vebert Does Math — Learning</h1>
      <p>The v2 platform is under construction. Courses stay available on the current site until v2 is ready.</p>
      <p data-testid="auth-status">
        {auth.status === "loading" && "Checking your sign-in…"}
        {auth.status === "signed-out" && "You are not signed in."}
        {auth.status === "signed-in" && `Signed in as ${auth.displayName}.`}
      </p>
    </main>
  );
}

const mount = document.getElementById("app");
if (mount) render(<App />, mount);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Offline caching is an enhancement; the app works without it.
    });
  });
}
