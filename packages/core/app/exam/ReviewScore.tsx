import { scoreText } from "../../exam/score-text.ts";
import { reviewScore, stretchScore, type TestRecord } from "../../exam/records.ts";

/** "Unit 8", "Units 7 and 8", "Units 1, 2 and 3". */
export function unitList(ids: readonly string[]): string {
  const n = ids.map((id) => id.replace(/^U/, ""));
  return n.length === 1 ? `Unit ${n[0]}` : `Units ${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

/** A unit check's review and stretch questions, each on its own line because they are not part of its score. */
export function ReviewScore(props: { record: Pick<TestRecord, "items"> }) {
  const r = reviewScore(props.record);
  const s = stretchScore(props.record);
  return (
    <>
      {s ? (
        <p class="muted" style={{ margin: 0 }} data-testid="stretch-questions-score">
          Stretch questions: {scoreText(s.score)} / {s.total}. These are not part of your score.
        </p>
      ) : null}
      {r ? (
        <p class="muted" style={{ margin: 0 }} data-testid="review-questions-score">
          Review questions from earlier units: {scoreText(r.score)} / {r.total}. These are not part of your score.
        </p>
      ) : null}
    </>
  );
}
