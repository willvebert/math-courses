/**
 * Prerequisite micro-cards (v2.0.4 §4.K). A card is *seen* when its `learning_concept_mastery` row
 * (`concept_id = prefix + cardId`) has `mastery_stage >= 1`. Test-Out and diagnostics never write these rows;
 * only completing the card, passing its check items cold, or completing the teaching skill does.
 */
import type { ConceptDelta, ConceptMastery } from "@vdm/contracts";

export function cardConceptId(prefix: string, cardId: string): string {
  return `${prefix}${cardId}`;
}

export function seenCardIds(
  prefix: string,
  cardIds: readonly string[],
  mastery: ReadonlyArray<Pick<ConceptMastery, "conceptId" | "masteryStage">>
): Set<string> {
  const seenConcepts = new Set(mastery.filter((m) => m.masteryStage >= 1).map((m) => m.conceptId));
  return new Set(cardIds.filter((c) => seenConcepts.has(cardConceptId(prefix, c))));
}

/** Unseen cards a skill needs, in `cardIds` order. `requires` may be `"all"`. */
export function missingCards(
  requires: readonly string[] | "all" | undefined,
  cardIds: readonly string[],
  seen: ReadonlySet<string>
): string[] {
  if (!requires) return [];
  const need = requires === "all" ? cardIds : requires;
  const order = new Map(cardIds.map((c, i) => [c, i]));
  return [...new Set(need)].filter((c) => !seen.has(c)).sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}

/** Concept delta that marks a card seen (Stage 1, no FSRS pressure). */
export function cardSeenDelta(prefix: string, cardId: string, now: number, skillId = ""): ConceptDelta {
  return {
    conceptId: cardConceptId(prefix, cardId),
    stability: 0,
    difficulty: 5,
    reps: 1,
    lapses: 0,
    masteryStage: 1,
    proficientAt: null,
    verifiedAt: null,
    lastReviewAt: now,
    dueAt: null,
    lastSkillId: skillId
  };
}
