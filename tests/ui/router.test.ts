import { describe, expect, it } from "vitest";
import { parseRoute, routePath, type Route } from "../../packages/core/app/router.ts";

describe("router", () => {
  it("round-trips every route", () => {
    const routes: Route[] = [
      { name: "hub" },
      { name: "study", courseId: "sat-math" },
      { name: "drill", courseId: "act-math" },
      { name: "exam", courseId: "sat-math", assessmentId: "U2T" },
      { name: "review", courseId: "sat-math", attemptId: "att_abc123XYZ" },
      { name: "mentor" },
      { name: "admin" }
    ];
    for (const r of routes) expect(parseRoute(routePath(r))).toEqual(r);
  });
  it("tolerates trailing and doubled slashes", () => {
    expect(parseRoute("/c/sat-math/study/")).toEqual({ name: "study", courseId: "sat-math" });
    expect(parseRoute("//c//sat-math//drill")).toEqual({ name: "drill", courseId: "sat-math" });
  });
  it("rejects malformed ids, extra segments and bad encodings", () => {
    for (const p of ["/c/SAT/study", "/c/sat-math/exam/<script>", "/c/sat-math/study/x", "/c/%E0%A4%A/study", "/c/sat-math", "/nope"]) {
      expect(parseRoute(p).name).toBe("not-found");
    }
  });
  it("exposes the workbench only in development", () => {
    expect(parseRoute("/__workbench").name).toBe("not-found");
    expect(parseRoute("/__workbench", { dev: true }).name).toBe("workbench");
  });
});
