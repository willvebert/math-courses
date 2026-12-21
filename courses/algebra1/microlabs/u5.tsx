/** Algebra 1 Unit 5 Micro-Lab: U5.M1 (Interactive Area Model — Expand & Factor). */
import { Btn, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const PAIRS: readonly [number, number][] = [
  [-2, -3],
  [-6, 1],
  [2, 3],
  [6, -1]
];

const U5_M1 = defineLab<{ pairIdx: number; targetB: number; targetC: number }>({
  id: "U5.M1",
  skillId: "U5.S4",
  title: "Interactive Area Model (Expand & Factor)",
  missions: [
    { prompt: "Click the factor pair $(p, q)$ that fills the $2 \\times 2$ area box for $x^2 - 5x + 6$.", init: { pairIdx: 2, targetB: -5, targetC: 6 }, done: (s) => s.pairIdx === 0, solve: { pairIdx: 0 } },
    { prompt: "Now factor the neighbor trap $x^2 - 5x - 6$ (same $b = -5$, opposite $c = -6$!) — notice why $(-2, -3)$ fails here.", init: { pairIdx: 0, targetB: -5, targetC: -6 }, done: (s) => s.pairIdx === 1, solve: { pairIdx: 1 } },
    { prompt: "Factor $x^2 + 5x - 6$ by picking the pair whose sum is $+5$ and product is $-6$.", init: { pairIdx: 2, targetB: 5, targetC: -6 }, done: (s) => s.pairIdx === 3, solve: { pairIdx: 3 } }
  ],
  custom: (
    <Try
      inputs={[["Factor p", -6], ["Factor q", 1]]}
      fn={(p, q) => `(x ${p >= 0 ? "+" : "-"} ${Math.abs(p)})(x ${q >= 0 ? "+" : "-"} ${Math.abs(q)}) = x^2 ${p + q >= 0 ? "+" : "-"} ${Math.abs(p + q)}x ${p * q >= 0 ? "+" : "-"} ${Math.abs(p * q)}`}
    />
  ),
  view: ({ s, set }) => {
    const [p, q] = PAIRS[s.pairIdx]!;
    const sum = p + q;
    const prod = p * q;
    const match = sum === s.targetB && prod === s.targetC;
    const targetExpr = `x² ${s.targetB >= 0 ? "+" : "−"} ${Math.abs(s.targetB)}x ${s.targetC >= 0 ? "+" : "−"} ${Math.abs(s.targetC)}`;
    const gotExpr = `x² ${sum >= 0 ? "+" : "−"} ${Math.abs(sum)}x ${prod >= 0 ? "+" : "−"} ${Math.abs(prod)}`;
    return {
      stage: (
        <g>
          <Txt x={340} y={34} size={16} weight={700} tone={TONE.primary}>{`Target: ${targetExpr}`}</Txt>
          {/* 2x2 area grid */}
          <Txt x={200} y={70} size={14} weight={700} tone={TONE.axis}>x</Txt>
          <Txt x={320} y={70} size={14} weight={700} tone={TONE.secondary}>{p >= 0 ? `+${p}` : `${p}`}</Txt>
          <Txt x={118} y={128} size={14} weight={700} tone={TONE.axis}>x</Txt>
          <Txt x={118} y={208} size={14} weight={700} tone={TONE.secondary}>{q >= 0 ? `+${q}` : `${q}`}</Txt>

          <rect x={140} y={84} width={120} height={80} fill={TONE.primary} fill-opacity={0.12} stroke={TONE.axis} stroke-width={2} />
          <rect x={260} y={84} width={120} height={80} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2} />
          <rect x={140} y={164} width={120} height={80} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2} />
          <rect x={260} y={164} width={120} height={80} fill={match ? TONE.primary : TONE.error} fill-opacity={0.16} stroke={TONE.axis} stroke-width={2} />

          <Txt x={200} y={130} size={16} weight={700}>x²</Txt>
          <Txt x={320} y={130} size={16} weight={700} tone={TONE.secondary}>{`${p}x`}</Txt>
          <Txt x={200} y={210} size={16} weight={700} tone={TONE.secondary}>{`${q}x`}</Txt>
          <Txt x={320} y={210} size={16} weight={700} tone={match ? TONE.primary : TONE.error}>{String(prod)}</Txt>

          <Txt x={530} y={118} size={14} weight={700} tone={TONE.axis}>Box Total:</Txt>
          <Txt x={530} y={150} size={16} weight={700} tone={match ? TONE.primary : TONE.error}>{gotExpr}</Txt>
          <Txt x={530} y={188} size={13} tone="var(--text-muted)">{`Sum = ${sum} (want ${s.targetB})`}</Txt>
          <Txt x={530} y={212} size={13} tone="var(--text-muted)">{`Product = ${prod} (want ${s.targetC})`}</Txt>
          <Txt x={530} y={248} size={14} weight={700} tone={match ? TONE.secondary : TONE.error}>
            {match ? "✓ Exact Match!" : "✗ Sign/Product Mismatch"}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {PAIRS.map(([a, b], idx) => (
            <Btn key={`${a},${b}`} active={s.pairIdx === idx} on={() => set({ pairIdx: idx })}>
              {`(x ${a >= 0 ? "+" : "−"} ${Math.abs(a)})(x ${b >= 0 ? "+" : "−"} ${Math.abs(b)})`}
            </Btn>
          ))}
        </div>
      ),
      takeaway: match
        ? `Match! (${p}) + (${q}) = ${sum} and (${p})(${q}) = ${prod}, giving ${gotExpr}.`
        : `Honest check: (${p}, ${q}) expands to ${gotExpr}, not ${targetExpr} — check the sign of c!`
    };
  }
});

export const U5_LABS: DefinedLab[] = [U5_M1];
