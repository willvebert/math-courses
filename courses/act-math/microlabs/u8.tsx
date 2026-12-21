/** Unit 8 Micro-Lab: Pace Radar Review (U8.M1). Uses `paceSummary` and `budgetSeconds` from `../attempt-plan.ts`. */
import { budgetSeconds, paceSummary, type PaceRow } from "../attempt-plan.ts";
import { Btn, Try, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

interface MockItemRow extends PaceRow {
  correct: boolean;
  topic: string;
}
interface SampleMock {
  label: string;
  items: readonly MockItemRow[];
}
const SAMPLE_MOCKS: readonly SampleMock[] = [
  {
    label: "Sample Mock A (early-band sink + late-band sink)",
    items: [
      { position: 4, ms: 42_000, correct: true, topic: "Fractions" },
      { position: 9, ms: 165_000, correct: false, topic: "Word setup" },
      { position: 14, ms: 48_000, correct: true, topic: "Ratios" },
      { position: 19, ms: 62_000, correct: true, topic: "Systems" },
      { position: 25, ms: 70_000, correct: true, topic: "Quadratics" },
      { position: 33, ms: 195_000, correct: false, topic: "Trig graph" },
      { position: 39, ms: 75_000, correct: true, topic: "Probability" },
      { position: 43, ms: 35_000, correct: false, topic: "Planned guess" }
    ]
  },
  {
    label: "Sample Mock B (middle-band drag)",
    items: [
      { position: 5, ms: 44_000, correct: true, topic: "Exponents" },
      { position: 12, ms: 52_000, correct: true, topic: "Percents" },
      { position: 17, ms: 175_000, correct: false, topic: "Parabola" },
      { position: 23, ms: 155_000, correct: false, topic: "Circles" },
      { position: 28, ms: 64_000, correct: true, topic: "Slope" },
      { position: 34, ms: 82_000, correct: true, topic: "Normal curve" },
      { position: 40, ms: 76_000, correct: true, topic: "Counting" },
      { position: 44, ms: 40_000, correct: false, topic: "Planned guess" }
    ]
  },
  {
    label: "Sample Mock C (late-ramp sinks)",
    items: [
      { position: 3, ms: 38_000, correct: true, topic: "Linear" },
      { position: 11, ms: 50_000, correct: true, topic: "Rates" },
      { position: 18, ms: 60_000, correct: true, topic: "Factoring" },
      { position: 26, ms: 68_000, correct: true, topic: "Functions" },
      { position: 31, ms: 210_000, correct: false, topic: "Solids" },
      { position: 36, ms: 85_000, correct: true, topic: "Vectors" },
      { position: 41, ms: 190_000, correct: false, topic: "Synthesis" },
      { position: 45, ms: 30_000, correct: true, topic: "Guess hit" }
    ]
  }
];

/** Over-budget loss in seconds for an item (positive means slower than its position budget). */
const overBudgetSec = (item: MockItemRow) => Math.round(item.ms / 1000) - budgetSeconds(item.position);

/** The two positions with the largest over-budget time loss in a sample mock. */
function topTwoLosses(mock: SampleMock): number[] {
  return [...mock.items]
    .sort((a, b) => overBudgetSec(b) - overBudgetSec(a))
    .slice(0, 2)
    .map((x) => x.position)
    .sort((a, b) => a - b);
}

interface RadarState {
  picked: number[];
}
const radarDone = (m: number, s: RadarState) => {
  const want = topTwoLosses(SAMPLE_MOCKS[m]!);
  const got = [...s.picked].sort((a, b) => a - b);
  return got.length === 2 && got[0] === want[0] && got[1] === want[1];
};

export const u8m1 = defineLab<RadarState>({
  id: "U8.M1",
  title: "Pace Radar Review",
  skillId: "U8.S2",
  custom: (
    <Try
      inputs={[["Question position (1-45)", 22], ["Seconds spent", 130]]}
      fn={(pos, secs) => {
        const p = Math.max(1, Math.min(45, Math.round(pos)));
        const bud = budgetSeconds(p);
        const diff = secs - bud;
        return `Q${p} budget is ${bud}s. Spent ${fmt(secs)}s (${diff >= 0 ? `+${fmt(diff)}s over` : `${fmt(-diff)}s under`} budget; ${secs > 2 * bud ? "exceeds 2× mark limit!" : "within 2× limit"}).`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `${SAMPLE_MOCKS[m]!.label}: compare each question's time bar against its position budget (dashed line) and select the TWO biggest time losses.`,
    init: { picked: [] },
    done: (s) => radarDone(m, s),
    solve: { picked: topTwoLosses(SAMPLE_MOCKS[m]!) }
  })),
  view: ({ s, set, m }) => {
    const mock = SAMPLE_MOCKS[m]!;
    const bands = paceSummary(mock.items);
    const want = topTwoLosses(mock);
    const ok = radarDone(m, s);
    const toggle = (pos: number) => {
      if (s.picked.includes(pos)) set({ picked: s.picked.filter((p) => p !== pos) });
      else if (s.picked.length < 2) set({ picked: [...s.picked, pos] });
      else set({ picked: [s.picked[1]!, pos] });
    };
    const maxSec = 220;
    const baseY = 236;
    const chartH = 165;
    const barY = (sec: number) => baseY - Math.min(chartH, (sec / maxSec) * chartH);
    return {
      stage: (
        <g>
          <Txt x={340} y={24} size={13} weight={700}>{`${mock.label} (sample mock data)`}</Txt>
          <Txt x={340} y={44} size={11} tone="var(--text-muted)">
            {`Band medians — Early: ${bands[0]!.medianSeconds ? `${fmt(bands[0]!.medianSeconds)}s/${bands[0]!.budget}s` : "—"} · Mid: ${bands[1]!.medianSeconds ? `${fmt(bands[1]!.medianSeconds)}s/${bands[1]!.budget}s` : "—"} · Late: ${bands[2]!.medianSeconds ? `${fmt(bands[2]!.medianSeconds)}s/${bands[2]!.budget}s` : "—"}`}
          </Txt>
          <line x1={48} y1={baseY} x2={640} y2={baseY} stroke={TONE.axis} stroke-width={2} />
          {mock.items.map((item, idx) => {
            const secs = Math.round(item.ms / 1000);
            const bud = budgetSeconds(item.position);
            const x = 68 + idx * 72;
            const yTop = barY(secs);
            const yBud = barY(bud);
            const chosen = s.picked.includes(item.position);
            return (
              <g key={item.position}>
                <rect
                  x={x}
                  y={yTop}
                  width={42}
                  height={baseY - yTop}
                  rx={4}
                  fill={item.correct ? TONE.primary : TONE.error}
                  fill-opacity={chosen ? 1 : 0.65}
                  stroke={chosen ? TONE.axis : "none"}
                  stroke-width={chosen ? 2.5 : 0}
                />
                <line x1={x - 4} y1={yBud} x2={x + 46} y2={yBud} stroke={TONE.axis} stroke-width={2} stroke-dasharray="4,3" />
                <Txt x={x + 21} y={yTop - 6} size={11} weight={700}>{`${secs}s`}</Txt>
                <Txt x={x + 21} y={baseY + 16} size={11} weight={700}>{`Q${item.position}`}</Txt>
                <Txt x={x + 21} y={baseY + 32} size={11} tone={item.correct ? TONE.primary : TONE.error}>{item.correct ? "✓ ok" : "✗ miss"}</Txt>
                {chosen ? <Txt x={x + 21} y={baseY + 48} size={11} weight={700}>★</Txt> : null}
              </g>
            );
          })}
          <Txt x={340} y={306} size={12} weight={700} tone={ok ? TONE.primary : "var(--text-muted)"}>
            {s.picked.length === 0
              ? "Click the two questions that ran farthest over their dashed budget line."
              : ok
                ? `Found both biggest time losses: Q${want[0]} and Q${want[1]} ✓`
                : `Selected: ${s.picked.map((p) => `Q${p}`).join(", ")} (pick the 2 largest over-budget sinks)`}
          </Txt>
        </g>
      ),
      controls: mock.items.map((item) => {
        const secs = Math.round(item.ms / 1000);
        const over = overBudgetSec(item);
        return (
          <Btn
            key={item.position}
            active={s.picked.includes(item.position)}
            label={`Q${item.position} (${item.topic}): ${secs}s vs ${budgetSeconds(item.position)}s budget, ${item.correct ? "correct" : "wrong"}`}
            on={() => toggle(item.position)}
          >
            Q{item.position} ({over >= 0 ? `+${over}s` : `${over}s`} {item.correct ? "✓" : "✗"})
          </Btn>
        );
      }),
      takeaway: ok
        ? `Spot on: Q${want[0]} and Q${want[1]} burned the most time past budget (and both were misses). Marking them at 2× budget rescues 3+ minutes.`
        : "Compare each bar's height against its dashed position budget line (Q1–14: 50s, Q15–28: 65s, Q29–45: 80s). Pick the two biggest over-budget losses."
    };
  }
});

export const U8_LABS: DefinedLab[] = [u8m1];
