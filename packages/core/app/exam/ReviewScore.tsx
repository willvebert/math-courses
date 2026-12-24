import { reviewScore, type TestRecord } from "../../exam/records.ts";

/** "Unit 8", "Units 7 and 8", "Units 1, 2 and 3". */
export function unitList(ids: readonly string[]): string {
  const n = ids.map((id) => id.replace(/^U/, ""));
  return n.length === 1 ? `Unit ${n[0]}` : `Units ${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

/** The earlier-unit review questions of a unit check, on their own line because they are not part of its score. */
export function ReviewScore(props: { record: Pick<TestRecord, "items"> }) {
  const r = reviewScore(props.record);
  if (!r) return null;
  return (
    <p class="muted" style={{ margin: 0 }} data-testid="review-questions-score">
      Review questions from earlier units: {r.score} / {r.total}. These are not part of your score.
    </p>
  );
}
