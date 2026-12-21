/** Prealgebra Unit 0 Micro-Labs: U0.M1 (Slow Facts Grid) & U0.M2 (Factor Tree Builder). */
import { Btn, Slider, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U0_M1 = defineLab<{ a: number; b: number; split: number }>({
  id: "U0.M1",
  skillId: "U0.S1",
  title: "My Slow Facts Grid",
  missions: [
    { prompt: r`Split $7 \times 8$ into $7 \times 4 + 7 \times 4$ by setting the split to $4$.`, init: { a: 7, b: 8, split: 2 }, done: (s) => s.a === 7 && s.b === 8 && s.split === 4, solve: { a: 7, b: 8, split: 4 } },
    { prompt: r`Split $12 \times 7$ into $10 + 2$ by setting $a = 7$, $b = 12$, and split $= 10$.`, init: { a: 7, b: 12, split: 6 }, done: (s) => s.a === 7 && s.b === 12 && s.split === 10, solve: { a: 7, b: 12, split: 10 } },
    { prompt: r`Check the mirror twin: set $a = 8$, $b = 7$, and split $= 5$ to see $8 \times (5 + 2) = 56$.`, init: { a: 6, b: 9, split: 4 }, done: (s) => s.a === 8 && s.b === 7 && s.split === 5, solve: { a: 8, b: 7, split: 5 } }
  ],
  custom: <Try inputs={[["Custom a", 8], ["Custom b", 9]]} fn={(a, b) => `${a} × ${b} = ${a * b} (twin: ${b} × ${a})`} />,
  view: ({ s, set }) => {
    const left = Math.min(Math.max(1, s.split), s.b - 1);
    const right = s.b - left;
    const cellW = Math.min(34, Math.floor(420 / s.b));
    const cellH = Math.min(24, Math.floor(180 / s.a));
    const ox = 120;
    const oy = 70;
    const w1 = left * cellW;
    const w2 = right * cellW;
    const h = s.a * cellH;
    return {
      stage: (
        <g>
          <Txt x={340} y={32} size={15} weight={700}>{`${s.a} × ${s.b} = (${s.a} × ${left}) + (${s.a} × ${right}) = ${s.a * left} + ${s.a * right} = ${s.a * s.b}`}</Txt>
          <rect x={ox} y={oy} width={w1} height={h} fill={TONE.primary} fill-opacity={0.18} stroke={TONE.primary} stroke-width={2} />
          <rect x={ox + w1} y={oy} width={w2} height={h} fill={TONE.secondary} fill-opacity={0.18} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={ox - 18} y={oy + h / 2 + 5} weight={700}>{s.a}</Txt>
          <Txt x={ox + w1 / 2} y={oy - 10} tone={TONE.primary} weight={700}>{left}</Txt>
          <Txt x={ox + w1 + w2 / 2} y={oy - 10} tone={TONE.secondary} weight={700}>{right}</Txt>
          <Txt x={ox + w1 / 2} y={oy + h / 2 + 5} size={16} weight={700} tone={TONE.primary}>{s.a * left}</Txt>
          <Txt x={ox + w1 + w2 / 2} y={oy + h / 2 + 5} size={16} weight={700} tone={TONE.secondary}>{s.a * right}</Txt>
          <Txt x={340} y={292} size={12} tone="var(--text-muted)">Same rectangle area — two friendlier facts added together.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Factor a" min={6} max={12} value={s.a} on={(a) => set({ a })} />
          <Slider label="Factor b" min={6} max={12} value={s.b} on={(b) => set({ b, split: Math.min(s.split, b - 1) })} />
          <Slider label="Split b at" min={1} max={Math.max(1, s.b - 1)} value={left} on={(split) => set({ split })} />
        </div>
      ),
      takeaway: r`$${s.a} \times ${s.b} = (${s.a} \times ${left}) + (${s.a} \times ${right}) = ${s.a * left} + ${s.a * right} = ${s.a * s.b}$.`
    };
  }
});

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

function splitFactor(n: number): [number, number] | null {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return [d, n / d];
  return null;
}

function factorize(n: number): string {
  let rem = Math.max(2, Math.floor(Math.abs(n)));
  const counts = new Map<number, number>();
  for (let d = 2; d * d <= rem; d++) {
    while (rem % d === 0) {
      counts.set(d, (counts.get(d) ?? 0) + 1);
      rem /= d;
    }
  }
  if (rem > 1) counts.set(rem, (counts.get(rem) ?? 0) + 1);
  return [...counts.entries()].map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p))).join(" × ");
}

const U0_M2 = defineLab<{ target: number; leaves: number[] }>({
  id: "U0.M2",
  skillId: "U0.S3",
  title: "Factor Tree Builder",
  missions: [
    { prompt: r`Split every composite leaf of $36$ until all leaves are prime.`, init: { target: 36, leaves: [6, 6] }, done: (s) => s.target === 36 && s.leaves.every(isPrime), solve: { target: 36, leaves: [2, 3, 2, 3] } },
    { prompt: r`Split $60$ completely into prime leaves ($2, 2, 3, 5$).`, init: { target: 60, leaves: [6, 10] }, done: (s) => s.target === 60 && s.leaves.every(isPrime), solve: { target: 60, leaves: [2, 3, 2, 5] } },
    { prompt: r`Test sneaky composite $51$: split it into prime leaves ($3 \times 17$).`, init: { target: 51, leaves: [51] }, done: (s) => s.target === 51 && s.leaves.every(isPrime), solve: { target: 51, leaves: [3, 17] } }
  ],
  custom: <Try inputs={[["Custom integer", 84]]} fn={(n) => `${Math.max(2, Math.floor(Math.abs(n)))} = ${factorize(n)}`} />,
  view: ({ s, set }) => {
    const allPrime = s.leaves.every(isPrime);
    const n = s.leaves.length;
    const stepX = Math.min(110, Math.floor(540 / Math.max(1, n)));
    const startX = 340 - ((n - 1) * stepX) / 2;
    return {
      stage: (
        <g>
          <circle cx={340} cy={62} r={26} fill="var(--bg-card)" stroke={TONE.axis} stroke-width={2} />
          <Txt x={340} y={67} size={16} weight={700}>{s.target}</Txt>
          {s.leaves.map((val, i) => {
            const x = startX + i * stepX;
            const prime = isPrime(val);
            return (
              <g key={`${i}-${val}`}>
                <line x1={340} y1={88} x2={x} y2={166} stroke={TONE.grid} stroke-width={2} />
                <circle cx={x} cy={190} r={24} fill={prime ? TONE.secondary : TONE.error} fill-opacity={0.16} stroke={prime ? TONE.secondary : TONE.error} stroke-width={2.2} />
                <Txt x={x} y={195} size={15} weight={700} tone={prime ? TONE.secondary : TONE.error}>{val}</Txt>
                <Txt x={x} y={232} size={11} tone="var(--text-muted)">{prime ? "Prime" : "Composite"}</Txt>
              </g>
            );
          })}
          <Txt x={340} y={286} size={13} weight={700} tone={allPrime ? TONE.secondary : TONE.primary}>
            {allPrime ? `Prime factorization: ${s.target} = ${factorize(s.target)}` : `Current product: ${s.leaves.join(" × ")} = ${s.target} (split remaining composite leaves)`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {s.leaves.map((val, i) => {
            const pair = splitFactor(val);
            if (!pair) return null;
            return (
              <Btn
                key={`split-${i}-${val}`}
                on={() => {
                  const next = [...s.leaves];
                  next.splice(i, 1, pair[0], pair[1]);
                  set({ leaves: next });
                }}
              >
                {`Split ${val} → ${pair[0]} × ${pair[1]}`}
              </Btn>
            );
          })}
          {allPrime ? <span class="muted">Every leaf is prime!</span> : null}
        </div>
      ),
      takeaway: allPrime
        ? r`Every leaf is prime: $${s.target} = ${factorize(s.target).replace(/×/g, "\\cdot ")}$.`
        : r`Click a composite leaf to keep branching until every leaf is prime.`
    };
  }
});

export const U0_LABS: DefinedLab[] = [U0_M1, U0_M2];
