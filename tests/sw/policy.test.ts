import { describe, expect, it } from "vitest";
import { precacheCacheName, RUNTIME_CACHE, staleCaches, strategyFor } from "../../packages/core/sw/policy.ts";

const O = "https://learning.vebertdoesmath.com";

describe("service worker policy", () => {
  it("keeps /api, writes, /sw.js and cross-origin hosts network-only", () => {
    expect(strategyFor({ url: `${O}/api/learning/bootstrap?course=x`, method: "GET" }, O)).toBe("network-only");
    expect(strategyFor({ url: `${O}/assets/main.js`, method: "POST" }, O)).toBe("network-only");
    expect(strategyFor({ url: `${O}/sw.js`, method: "GET" }, O)).toBe("network-only");
    expect(strategyFor({ url: "https://www.desmos.com/testing/digital-act/graphing", method: "GET", mode: "navigate" }, O)).toBe("network-only");
    expect(strategyFor({ url: "https://challenges.cloudflare.com/turnstile/v0/api.js", method: "GET" }, O)).toBe("network-only");
  });
  it("caches hashed assets first, shell network-first, others SWR", () => {
    expect(strategyFor({ url: `${O}/assets/main-abc123.js`, method: "GET" }, O)).toBe("cache-first");
    expect(strategyFor({ url: `${O}/vendor/katex-0.16.27/katex.min.css`, method: "GET" }, O)).toBe("cache-first");
    expect(strategyFor({ url: `${O}/sat-math/`, method: "GET", mode: "navigate" }, O)).toBe("network-first-shell");
    expect(strategyFor({ url: `${O}/favicon.svg`, method: "GET" }, O)).toBe("stale-while-revalidate");
  });
  it("versions the precache by its manifest and prunes only this app's stale caches", () => {
    const a = precacheCacheName(["/", "/assets/main-1.js"]);
    const b = precacheCacheName(["/", "/assets/main-2.js"]);
    expect(a).not.toBe(b);
    expect(staleCaches([a, b, RUNTIME_CACHE, "vdm_queue_x", "other-app"], ["/", "/assets/main-2.js"])).toEqual([a]);
  });
});
