/**
 * Gate scoring (v2.0.4 §4.J): the 80% unit gate and 90% Test-Out are computed on **core base items only**.
 * Spiral-tail items (`sp`) and stretch-tier items (`tr === "s"`) are stored and reported but never counted.
 */
import type { AttemptItem } from "@vdm/contracts";

export type GateItem = Pick<AttemptItem, "ok"> & Partial<Pick<AttemptItem, "sp" | "tr" | "cr">>;

export interface GateScore {
  score: number;
  total: number;
  /** Share correct over core base items (0 when there are none). */
  pct: number;
  /** Items excluded from the gate (spiral tail or stretch), reported separately. */
  excluded: { score: number; total: number };
}

export function isGateItem(item: GateItem): boolean {
  return item.sp !== true && item.tr !== "s";
}

export function gateScore(items: readonly GateItem[]): GateScore {
  let score = 0;
  let total = 0;
  let exScore = 0;
  let exTotal = 0;
  for (const it of items) {
    if (isGateItem(it)) {
      total += 1;
      score += it.ok ? 1 : (it.cr ?? 0);
    } else {
      exTotal += 1;
      exScore += it.ok ? 1 : (it.cr ?? 0);
    }
  }
  return { score, total, pct: total === 0 ? 0 : Math.round((score / total) * 10000) / 10000, excluded: { score: exScore, total: exTotal } };
}

/**
 * Diagnostic clusters that suggest Test-Out (v2.0.4 §4.O): at least `minItems` items and at least `suggestPct` correct.
 * `stats` maps unit id → items answered / correct on the placement diagnostic.
 */
export function suggestTestOuts(
  stats: Readonly<Record<string, { correct: number; total: number }>>,
  gating: { diagnosticMinClusterItems: number; diagnosticTestOutSuggestPct: number }
): string[] {
  return Object.entries(stats)
    .filter(([, s]) => s.total >= gating.diagnosticMinClusterItems && s.correct / s.total >= gating.diagnosticTestOutSuggestPct)
    .map(([unitId]) => unitId)
    .sort();
}
