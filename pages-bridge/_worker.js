/**
 * Cloudflare Pages Bridge for the `math-courses` Worker
 *
 * Routes all incoming requests (including custom CNAME hostnames from Squarespace)
 * directly to the `math-courses` Worker via a Cloudflare Service Binding,
 * preserving request URL, Origin, Cookies, and CF-Connecting-IP.
 *
 * Required Cloudflare Pages Service Binding (Settings -> Bindings):
 *   Variable name: MATH_COURSES
 *   Service:       math-courses
 */
export default {
  async fetch(request, env) {
    if (!env.MATH_COURSES || typeof env.MATH_COURSES.fetch !== "function") {
      return new Response(
        "Service binding MATH_COURSES is not configured on this Pages bridge.",
        {
          status: 500,
          headers: {
            "Cache-Control": "no-store",
            "Content-Type": "text/plain; charset=utf-8"
          }
        }
      );
    }
    try {
      return await env.MATH_COURSES.fetch(request);
    } catch (err) {
      console.error("Pages bridge upstream error:", err && err.message ? err.message : "Unknown error");
      return new Response("Upstream learning service temporarily unavailable.", {
        status: 502,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "text/plain; charset=utf-8"
        }
      });
    }
  }
};
