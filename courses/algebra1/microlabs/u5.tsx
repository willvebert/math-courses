/** Algebra 1 Unit 5 Micro-Lab: U5.M1 (Interactive Area Model — Expand & Factor). */
import { Btn, Panel, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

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
    {
      prompt: r`Predict the factored form of $x^2 - 5x + 6$. Then put your factors in the $2 \times 2$ area box to check.`,
      init: { pairIdx: 2, targetB: -5, targetC: 6 },
      done: (s) => s.pairIdx === 0,
      solve: { pairIdx: 0 },
      predict: [
        pick(
          "$x^2 - 5x + 6 =$",
          ["$(x - 2)(x - 3)$"],
          ["$(x - 6)(x + 1)$", r`The sum is $-5$, but the product is $-6$, not $+6$.`],
          ["$(x + 2)(x + 3)$", r`The product is $6$, but the sum is $+5$, not $-5$.`],
          ["$(x + 6)(x - 1)$", r`The sum is $+5$ and the product is $-6$. Both signs are wrong.`]
        )
      ]
    },
    {
      prompt: r`Only the last sign changes: $x^2 - 5x - 6$. Predict its factored form. Then use the area box to check.`,
      init: { pairIdx: 0, targetB: -5, targetC: -6 },
      done: (s) => s.pairIdx === 1,
      solve: { pairIdx: 1 },
      predict: [
        pick(
          "$x^2 - 5x - 6 =$",
          ["$(x - 2)(x - 3)$", r`The sum is $-5$, but the product is $+6$, not $-6$.`],
          ["$(x + 6)(x - 1)$", r`The product is $-6$, but the sum is $+5$, not $-5$.`],
          ["$(x - 6)(x + 1)$"],
          ["$(x + 2)(x + 3)$", r`The sum is $+5$ and the product is $+6$. Both signs are wrong.`]
        )
      ]
    },
    {
      prompt: r`Predict the factored form of $x^2 + 5x - 6$. Then use the area box to check.`,
      init: { pairIdx: 2, targetB: 5, targetC: -6 },
      done: (s) => s.pairIdx === 3,
      solve: { pairIdx: 3 },
      predict: [
        pick(
          "$x^2 + 5x - 6 =$",
          ["$(x + 2)(x + 3)$", r`The sum is $5$, but the product is $+6$, not $-6$.`],
          ["$(x + 6)(x - 1)$"],
          ["$(x - 6)(x + 1)$", r`The product is $-6$, but the sum is $-5$, not $+5$.`],
          ["$(x - 2)(x - 3)$", r`The sum is $-5$ and the product is $+6$. Both signs are wrong.`]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Factor p", 4], ["Factor q", -7]]}
      fn={(p, q) => `(x ${p >= 0 ? "+" : "−"} ${Math.abs(p)})(x ${q >= 0 ? "+" : "−"} ${Math.abs(q)}) = x² ${p + q >= 0 ? "+" : "−"} ${Math.abs(p + q)}x ${p * q >= 0 ? "+" : "−"} ${Math.abs(p * q)}`}
    />
  ),
  view: ({ s, set, known }) => {
    const [p, q] = PAIRS[s.pairIdx]!;
    const sum = p + q;
    const prod = p * q;
    const match = sum === s.targetB && prod === s.targetC;
    const targetSvg = `x² ${s.targetB >= 0 ? "+" : "−"} ${Math.abs(s.targetB)}x ${s.targetC >= 0 ? "+" : "−"} ${Math.abs(s.targetC)}`;
    const gotSvg = `x² ${sum >= 0 ? "+" : "−"} ${Math.abs(sum)}x ${prod >= 0 ? "+" : "−"} ${Math.abs(prod)}`;
    const targetLat = `x^2 ${s.targetB >= 0 ? "+" : "-"} ${Math.abs(s.targetB)}x ${s.targetC >= 0 ? "+" : "-"} ${Math.abs(s.targetC)}`;
    const gotLat = `x^2 ${sum >= 0 ? "+" : "-"} ${Math.abs(sum)}x ${prod >= 0 ? "+" : "-"} ${Math.abs(prod)}`;
    const facLat = `(x ${p >= 0 ? "+" : "-"} ${Math.abs(p)})(x ${q >= 0 ? "+" : "-"} ${Math.abs(q)})`;
    return {
      stage: (
        <g>
          <Txt x={225} y={36} size={16} weight={700} tone={TONE.primary}>{`Target: ${targetSvg}`}</Txt>

          {/* 2x2 area grid */}
          <Txt x={170} y={76} size={15} weight={700} tone={TONE.axis}>x</Txt>
          <Txt x={290} y={76} size={15} weight={700} tone={TONE.secondary}>{!known ? "?" : p >= 0 ? `+${p}` : `−${-p}`}</Txt>
          <Txt x={88} y={134} size={15} weight={700} tone={TONE.axis}>x</Txt>
          <Txt x={88} y={214} size={15} weight={700} tone={TONE.secondary}>{!known ? "?" : q >= 0 ? `+${q}` : `−${-q}`}</Txt>

          <rect x={110} y={90} width={120} height={80} fill={TONE.primary} fill-opacity={0.12} stroke={TONE.axis} stroke-width={2} />
          <rect x={230} y={90} width={120} height={80} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2} />
          <rect x={110} y={170} width={120} height={80} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2} />
          <rect x={230} y={170} width={120} height={80} fill={match || !known ? TONE.primary : TONE.error} fill-opacity={0.16} stroke={TONE.axis} stroke-width={2} />

          <Txt x={170} y={136} size={17} weight={700}>x²</Txt>
          <Txt x={290} y={136} size={16} weight={700} tone={TONE.secondary}>{known ? `${p < 0 ? `−${-p}` : p}x` : "?"}</Txt>
          <Txt x={170} y={216} size={16} weight={700} tone={TONE.secondary}>{known ? `${q < 0 ? `−${-q}` : q}x` : "?"}</Txt>
          <Txt x={290} y={216} size={17} weight={700} tone={match || !known ? TONE.primary : TONE.error}>{!known ? "?" : prod < 0 ? `−${-prod}` : String(prod)}</Txt>

          <Panel x={392} y={40} w={274} h={230} active={known && match} tone={TONE.secondary}>
            <Txt x={529} y={72} size={12} weight={700} tone="var(--text-muted)">AREA MODEL EXPANSION</Txt>
            <Txt x={529} y={104} size={17} weight={700} tone={match || !known ? TONE.primary : TONE.error}>{known ? gotSvg : "?"}</Txt>
            <line x1={414} y1={126} x2={644} y2={126} stroke={TONE.grid} />
            {known ? <Txt x={529} y={156} size={13} tone="var(--text-muted)">{`Sum: p + q = ${sum < 0 ? `−${-sum}` : sum}   (want ${s.targetB < 0 ? `−${-s.targetB}` : s.targetB})`}</Txt> : null}
            {known ? <Txt x={529} y={184} size={13} tone="var(--text-muted)">{`Product: pq = ${prod < 0 ? `−${-prod}` : prod}   (want ${s.targetC < 0 ? `−${-s.targetC}` : s.targetC})`}</Txt> : null}
            {known ? <Txt x={529} y={232} size={15} weight={700} tone={match ? TONE.secondary : TONE.error}>
              {match ? "✓ Exact Match!" : "✗ Sign / Product Mismatch"}
            </Txt> : null}
          </Panel>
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
        ? r`Exact match: $${facLat} = ${gotLat}$ ($p + q = ${sum}$ and $pq = ${prod}$).`
        : r`Honest check: $${facLat}$ expands to $${gotLat}$, not $${targetLat}$ — check the sign of $c$!`
    };
  }
});

export const U5_LABS: DefinedLab[] = [U5_M1];
