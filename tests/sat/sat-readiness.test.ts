/** The official-score-first readiness resolver, on the real SAT config. */
import { describe, expect, it } from "vitest";
import { resolveReadiness } from "@vdm/math-kernel";
import { config } from "../../courses/sat-math/config.ts";

const DAY = 86_400_000;
const NOW = Date.UTC(2027, 0, 4);

describe("readiness resolver", () => {
  const rubric = config.placementRubric!;
  const base = { rubric, targetScore: 700, now: NOW };
  it("prefers a recent official score over self-reported over an EAP estimate", () => {
    const r = resolveReadiness({ ...base, official: { score: 690, at: NOW - 10 * DAY }, selfReported: { score: 720, at: NOW }, eapMock: { score: 740, at: NOW } });
    expect(r).toMatchObject({ source: "official-bluebook", sourceLabel: "Official", score: 690, status: "conditional", gap: 10 });
    const s = resolveReadiness({ ...base, selfReported: { score: 720, at: NOW }, eapMock: { score: 600, at: NOW } });
    expect(s).toMatchObject({ source: "self-reported", status: "ready" });
  });
  it("skips an official score older than 60 days and labels EAP results as estimates", () => {
    const r = resolveReadiness({ ...base, official: { score: 750, at: NOW - 61 * DAY }, eapMock: { score: 640, at: NOW - 100 * DAY } });
    expect(r).toMatchObject({ source: "eap-mock", sourceLabel: "Estimate", status: "conditional", readyAt: 700, conditionalAt: 620 });
  });
  it("is relative to the target score and reports unknown with no data", () => {
    expect(resolveReadiness({ ...base, targetScore: 600, eapMock: { score: 600, at: NOW } }).status).toBe("ready");
    expect(resolveReadiness({ ...base, targetScore: 760, eapMock: { score: 600, at: NOW } }).status).toBe("not-ready");
    const none = resolveReadiness(base);
    expect(none).toMatchObject({ status: "unknown", source: null, score: null, label: "700+ Digital SAT Math Ready" });
  });
  it("downgrades ready to conditional when a core domain is weak", () => {
    const r = resolveReadiness({ ...base, eapMock: { score: 720, at: NOW }, domains: config.readinessDomains!, domainAccuracy: { ALG: 0.9, ADV: 0.6, PSDA: 0.85, GEO: 0.2 } });
    expect(r.status).toBe("conditional");
    expect(r.weakCoreDomains).toEqual(["ADV"]);
  });
});
