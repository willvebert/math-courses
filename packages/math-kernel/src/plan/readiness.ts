/**
 * Readiness resolver (SAT PRD §7): official score first, then a self-reported official score, then the latest
 * adaptive-mock estimate (always labeled an estimate). Targets are relative to the student's `targetScore`.
 */
import type { PlacementRubric, ReadinessDomain, ReadinessSource } from "@vdm/contracts";

export interface ScoreRecord {
  score: number;
  /** Epoch ms the score was earned/entered. */
  at: number;
}

export interface ReadinessInput {
  rubric: PlacementRubric;
  targetScore: number;
  now: number;
  official?: ScoreRecord | null;
  selfReported?: ScoreRecord | null;
  eapMock?: ScoreRecord | null;
  /** Share correct per readiness-domain id (recent mocks / checks), for the secondary core-domain check. */
  domainAccuracy?: Readonly<Record<string, number>>;
  domains?: readonly ReadinessDomain[];
}

export type ReadinessStatus = "ready" | "conditional" | "not-ready" | "unknown";

export interface Readiness {
  status: ReadinessStatus;
  source: ReadinessSource | null;
  /** "Official", "Self-reported" or the rubric's estimate label. */
  sourceLabel: string;
  score: number | null;
  readyAt: number;
  conditionalAt: number;
  gap: number | null;
  label: string;
  /** Core domains below `readyCoreDomainPct` (only when `domainAccuracy` is given). */
  weakCoreDomains: string[];
}

const DAY = 86_400_000;

export function resolveReadiness(input: ReadinessInput): Readiness {
  const { rubric, targetScore, now } = input;
  const readyAt = rubric.readyScaledScore === "targetScore" ? targetScore : rubric.readyScaledScore;
  const conditionalAt = readyAt + rubric.conditionalScaledScoreOffset;
  const label = rubric.nextCourseLabel.replace("{target}", String(readyAt));
  const maxAge = rubric.officialScoreMaxAgeDays * DAY;
  const pick = (src: ReadinessSource): { rec: ScoreRecord; text: string } | null => {
    if ((src === "official-bluebook" || src === "official-act-practice") && input.official) return { rec: input.official, text: "Official" };
    if (src === "self-reported" && input.selfReported) return { rec: input.selfReported, text: "Self-reported" };
    if (src === "eap-mock" && input.eapMock) return { rec: input.eapMock, text: rubric.eapLabel };
    return null;
  };
  for (const src of rubric.readinessSource) {
    const hit = pick(src);
    if (!hit) continue;
    // Official and self-reported scores go stale; mock estimates are always the latest available.
    if (src !== "eap-mock" && now - hit.rec.at > maxAge) continue;
    const score = hit.rec.score;
    const weakCoreDomains = (input.domains ?? [])
      .filter((d) => d.isCore && input.domainAccuracy && d.id in input.domainAccuracy && (input.domainAccuracy[d.id] as number) < rubric.readyCoreDomainPct)
      .map((d) => d.id);
    let status: ReadinessStatus = score >= readyAt ? "ready" : score >= conditionalAt ? "conditional" : "not-ready";
    if (status === "ready" && weakCoreDomains.length > 0) status = "conditional";
    return { status, source: src, sourceLabel: hit.text, score, readyAt, conditionalAt, gap: Math.max(0, readyAt - score), label, weakCoreDomains };
  }
  return { status: "unknown", source: null, sourceLabel: "", score: null, readyAt, conditionalAt, gap: null, label, weakCoreDomains: [] };
}
