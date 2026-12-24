/** Prealgebra Unit 0 Micro-Labs: U0.M1 (Slow Facts Grid) & U0.M2 (Factor Tree Builder). */
import { Btn, Slider, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U0_M1 = defineLab<{ a: number; b: number; split: number }>({
  id: "U0.M1",
  skillId: "U0.S1",
  title: "My Slow Facts Grid",
  missions: [
    {
      prompt: r`You know that $7 \times 4 = 28$. Predict $7 \times 8$. Then split the $8$ at $4$ to check.`,
      init: { a: 7, b: 8, split: 2 },
      done: (s) => s.a === 7 && s.b === 8 && s.split === 4,
      solve: { a: 7, b: 8, split: 4 },
      predict: [
        pick(
          r`$7 \times 8 =$`,
          ["$32$", r`$28 + 4$ adds only one more $4$. The second block is another $7 \times 4$.`],
          ["$35$", r`$28 + 7$ is only $7 \times 5$. Three more $7$s are missing.`],
          ["$54$", r`That is $6 \times 9$. Add the two equal blocks: $28 + 28$.`],
          ["$56$"]
        )
      ]
    },
    {
      prompt: r`Break $7 \times 12$ into friendlier facts by splitting the $12$ at $10$. Predict the two block areas, then set the split to check.`,
      init: { a: 7, b: 12, split: 6 },
      done: (s) => s.a === 7 && s.b === 12 && s.split === 10,
      solve: { a: 7, b: 12, split: 10 },
      predict: [
        pick(
          "The two blocks are",
          ["$70$ and $2$", r`Both parts of the $12$ get multiplied by $7$, so the small block is $7 \times 2$.`],
          ["$70$ and $14$"],
          ["$17$ and $9$", r`Those are sums, $7 + 10$ and $7 + 2$. A block's area is a product.`],
          ["$70$ and $12$", r`The leftover part of the $12$ is $2$, so the small block is $7 \times 2$.`]
        )
      ]
    },
    {
      prompt: r`$8 \times 7$ is the mirror twin of $7 \times 8$. Predict the blocks when the $7$ is split at $5$, and how the total compares with $7 \times 8$. Then set the split to check.`,
      init: { a: 8, b: 7, split: 2 },
      done: (s) => s.a === 8 && s.b === 7 && s.split === 5,
      solve: { a: 8, b: 7, split: 5 },
      predict: [
        pick(
          "The two blocks are",
          ["$40$ and $2$", r`The $2$ also gets multiplied by $8$.`],
          ["$35$ and $21$", r`Those are $7 \times 5$ and $7 \times 3$, which split the $8$ instead of the $7$.`],
          ["$40$ and $16$"]
        ),
        pick(
          r`Compared with $7 \times 8$, the total is`,
          ["smaller", r`Turning the rectangle does not remove any squares, so $8 \times 7 = 7 \times 8$.`],
          ["the same"],
          ["larger", r`Turning the rectangle does not add any squares, so $8 \times 7 = 7 \times 8$.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom a", 6], ["Custom b", 9]]} fn={(a, b) => `${a} × ${b} = ${a * b} (twin: ${b} × ${a})`} />,
  view: ({ s, set, known }) => {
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
          <Txt x={340} y={32} size={15} weight={700}>{known ? `${s.a} × ${s.b} = (${s.a} × ${left}) + (${s.a} × ${right}) = ${s.a * left} + ${s.a * right} = ${s.a * s.b}` : `${s.a} × ${s.b} = ?`}</Txt>
          <rect x={ox} y={oy} width={w1} height={h} fill={TONE.primary} fill-opacity={0.18} stroke={TONE.primary} stroke-width={2} />
          <rect x={ox + w1} y={oy} width={w2} height={h} fill={TONE.secondary} fill-opacity={0.18} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={ox - 18} y={oy + h / 2 + 5} weight={700}>{s.a}</Txt>
          <Txt x={ox + w1 / 2} y={oy - 10} tone={TONE.primary} weight={700}>{left}</Txt>
          <Txt x={ox + w1 + w2 / 2} y={oy - 10} tone={TONE.secondary} weight={700}>{right}</Txt>
          <Txt x={ox + w1 / 2} y={oy + h / 2 + 5} size={16} weight={700} tone={TONE.primary}>{known ? s.a * left : "?"}</Txt>
          <Txt x={ox + w1 + w2 / 2} y={oy + h / 2 + 5} size={16} weight={700} tone={TONE.secondary}>{known ? s.a * right : "?"}</Txt>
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
    {
      prompt: r`Predict the prime factorization of $36$. Then split every composite leaf until all the leaves are prime.`,
      init: { target: 36, leaves: [6, 6] },
      done: (s) => s.target === 36 && s.leaves.every(isPrime),
      solve: { target: 36, leaves: [2, 3, 2, 3] },
      predict: [
        pick(
          "$36 =$",
          [r`$2 \cdot 3$`, r`That product is only $6$. Each $6$ gives its own $2$ and $3$.`],
          [r`$2^2 \cdot 3^2$`],
          [r`$6^2$`, r`The value is right, but $6$ is composite, so it still splits.`],
          [r`$4 \cdot 9$`, r`The value is right, but $4$ and $9$ are composite, so they still split.`]
        )
      ]
    },
    {
      prompt: r`Predict the prime factorization of $60$. Then split every composite leaf to check.`,
      init: { target: 60, leaves: [6, 10] },
      done: (s) => s.target === 60 && s.leaves.every(isPrime),
      solve: { target: 60, leaves: [2, 3, 2, 5] },
      predict: [
        pick(
          "$60 =$",
          [r`$2 \cdot 3 \cdot 5$`, r`That product is only $30$. The $6$ and the $10$ each give a $2$.`],
          [r`$6 \cdot 10$`, r`The value is right, but $6$ and $10$ are composite, so they still split.`],
          [r`$2^2 \cdot 15$`, r`The value is right, but $15 = 3 \cdot 5$ is composite.`],
          [r`$2^2 \cdot 3 \cdot 5$`]
        )
      ]
    },
    {
      prompt: r`Predict whether $51$ is prime or composite, and its prime factorization if it is composite. Then check it on the tree.`,
      init: { target: 51, leaves: [51] },
      done: (s) => s.target === 51 && s.leaves.every(isPrime),
      solve: { target: 51, leaves: [3, 17] },
      predict: [
        pick(
          "$51$ is",
          ["prime", r`Its digits add to $5 + 1 = 6$, a multiple of $3$, so $3$ divides $51$.`],
          [r`composite: $3 \cdot 13$`, r`$3 \cdot 13 = 39$. Divide $51$ by $3$ to find the other factor.`],
          [r`composite: $3 \cdot 17$`],
          [r`composite: $7 \cdot 13$`, r`$7 \cdot 13 = 91$. Test the smallest primes on $51$ first.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom integer", 84]]} fn={(n) => `${Math.max(2, Math.floor(Math.abs(n)))} = ${factorize(n)}`} />,
  view: ({ s, set, known }) => {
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
            const tone = !known ? TONE.axis : prime ? TONE.secondary : TONE.error;
            return (
              <g key={`${i}-${val}`}>
                <line x1={340} y1={88} x2={x} y2={166} stroke={TONE.grid} stroke-width={2} />
                <circle cx={x} cy={190} r={24} fill={tone} fill-opacity={0.16} stroke={tone} stroke-width={2.2} />
                <Txt x={x} y={195} size={15} weight={700} tone={known ? tone : "var(--text-primary)"}>{val}</Txt>
                <Txt x={x} y={232} size={11} tone="var(--text-muted)">{!known ? "?" : prime ? "Prime" : "Composite"}</Txt>
              </g>
            );
          })}
          <Txt x={340} y={286} size={13} weight={700} tone={allPrime ? TONE.secondary : TONE.primary}>
            {!known ? `What are the prime factors of ${s.target}?` : allPrime ? `Prime factorization: ${s.target} = ${factorize(s.target)}` : `Current product: ${s.leaves.join(" × ")} = ${s.target} (split remaining composite leaves)`}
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
