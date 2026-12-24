/**
 * Tiny dependency-free History API router. Routes are plain data so views and tests can switch on `name`.
 */
import { useEffect, useState } from "preact/hooks";

export type Route =
  | { name: "hub" }
  | { name: "study"; courseId: string }
  | { name: "drill"; courseId: string }
  | { name: "exam"; courseId: string; assessmentId: string }
  | { name: "review"; courseId: string; attemptId: string }
  | { name: "mentor" }
  | { name: "admin" }
  | { name: "workbench" }
  | { name: "not-found"; path: string };

const COURSE_ID = /^[a-z0-9-]{1,40}$/;
const TOKEN = /^[A-Za-z0-9_-]{1,64}$/;

function decode(seg: string): string | null {
  try {
    return decodeURIComponent(seg);
  } catch {
    return null;
  }
}

export function parseRoute(pathname: string, opts: { dev?: boolean } = {}): Route {
  const clean = pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
  if (clean === "/" || clean === "/index.html") return { name: "hub" };
  if (clean === "/mentor") return { name: "mentor" };
  if (clean === "/admin") return { name: "admin" };
  if (clean === "/__workbench" && opts.dev) return { name: "workbench" };
  const parts = clean.split("/").slice(1).map(decode);
  if (parts.some((p) => p === null)) return { name: "not-found", path: pathname };
  const [c, courseId, view, arg, ...rest] = parts as string[];
  if (c === "c" && courseId && COURSE_ID.test(courseId) && rest.length === 0) {
    if (view === "study" && arg === undefined) return { name: "study", courseId };
    if (view === "drill" && arg === undefined) return { name: "drill", courseId };
    if (view === "exam" && arg && TOKEN.test(arg)) return { name: "exam", courseId, assessmentId: arg };
    if (view === "review" && arg && TOKEN.test(arg)) return { name: "review", courseId, attemptId: arg };
  }
  return { name: "not-found", path: pathname };
}

export function routePath(route: Route): string {
  const e = encodeURIComponent;
  switch (route.name) {
    case "hub":
      return "/";
    case "study":
    case "drill":
      return `/c/${e(route.courseId)}/${route.name}`;
    case "exam":
      return `/c/${e(route.courseId)}/exam/${e(route.assessmentId)}`;
    case "review":
      return `/c/${e(route.courseId)}/review/${e(route.attemptId)}`;
    case "mentor":
      return "/mentor";
    case "admin":
      return "/admin";
    case "workbench":
      return "/__workbench";
    case "not-found":
      return route.path;
  }
}

const NAV_EVENT = "vdm:navigate";

export function navigate(to: string | Route, opts: { replace?: boolean } = {}): void {
  const path = typeof to === "string" ? to : routePath(to);
  // Opening the address already on screen must not add a second copy for Back to step through.
  if (opts.replace || path === location.pathname + location.search + location.hash) history.replaceState(null, "", path);
  else history.pushState(null, "", path);
  window.dispatchEvent(new Event(NAV_EVENT));
  window.scrollTo?.(0, 0);
}

/** Runs `fn` on Back / Forward and on every `navigate()`. Returns the unsubscribe function. */
export function onNavigation(fn: () => void): () => void {
  window.addEventListener("popstate", fn);
  window.addEventListener(NAV_EVENT, fn);
  return () => {
    window.removeEventListener("popstate", fn);
    window.removeEventListener(NAV_EVENT, fn);
  };
}

export function useRoute(dev = false): Route {
  const [route, setRoute] = useState(() => parseRoute(location.pathname, { dev }));
  useEffect(() => {
    return onNavigation(() => setRoute(parseRoute(location.pathname, { dev })));
  }, [dev]);
  return route;
}

/** Click handler for same-origin `<a href>` links: client-side navigation unless modified / new tab. */
export function onLinkClick(e: MouseEvent): void {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.currentTarget as HTMLAnchorElement | null) ?? null;
  if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  e.preventDefault();
  navigate(url.pathname + url.search + url.hash);
}
