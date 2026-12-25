/** Prealgebra Unit 2 Micro-Labs: U2.M1 (Matching Fraction Slices) & U2.M2 (Shrink Before Multiplying). */
import { Btn, Slider, TONE, Try, Txt, defineLab, number, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

const lcdWhy = (n: number, a: number, b: number): string =>
  n % a === 0 && n % b === 0 ? `$${n}$ is a common denominator, but not the least one.` : `$${n % a === 0 ? b : a}$ does not divide $${n}$ evenly, so those slices cannot match.`;

const U2_M1 = defineLab<{ n1: number; d1: number; n2: number; d2: number; commonD: number }>({
  id: "U2.M1",
  skillId: "U2.S2",
  title: "Matching Fraction Slices",
  missions: [
    {
      prompt: r`Predict the least common denominator (LCD) of $\frac{1}{2}$ and $\frac{1}{3}$. Then set it on the slider and see whether both bars cut into equal slices.`,
      init: { n1: 1, d1: 2, n2: 1, d2: 3, commonD: 3 },
      done: (s) => s.commonD === 6,
      solve: { commonD: 6 },
      predict: [number("LCD of $2$ and $3$", { min: 2, max: 24, start: 2, answer: 6, why: (n) => lcdWhy(n, 2, 3) })]
    },
    {
      prompt: r`Predict the LCD of $\frac{3}{4}$ and $\frac{1}{6}$. Then set it and see whether both bars cut into equal slices.`,
      init: { n1: 3, d1: 4, n2: 1, d2: 6, commonD: 6 },
      done: (s) => s.commonD === 12,
      solve: { commonD: 12 },
      predict: [number("LCD of $4$ and $6$", { min: 2, max: 24, start: 4, answer: 12, why: (n) => lcdWhy(n, 4, 6) })]
    },
    {
      prompt: r`For $\frac{2}{3} + \frac{2}{5}$, predict the LCD and the sum of the new numerators. Then set the LCD to check both.`,
      init: { n1: 2, d1: 3, n2: 2, d2: 5, commonD: 5 },
      done: (s) => s.commonD === 15,
      solve: { commonD: 15 },
      predict: [
        number("LCD of $3$ and $5$", { min: 2, max: 24, start: 3, answer: 15, why: (n) => lcdWhy(n, 3, 5) }),
        pick(
          "The new numerators add to",
          ["$4$", r`$2 + 2$ uses the old numerators. Each one grows when its slices are cut smaller.`],
          ["$8$", r`$3 + 5$ adds the denominators. Scale each numerator, then add those.`],
          ["$16$"],
          ["$20$", r`That multiplies both numerators by $5$. The second one is multiplied by $3$.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom d1", 6], ["Custom d2", 9]]} fn={(a, b) => `LCD(${Math.max(1, a)}, ${Math.max(1, b)}) = ${lcm(Math.max(1, a), Math.max(1, b))}`} />,
  view: ({ s, set, known }) => {
    const aligned = s.commonD % s.d1 === 0 && s.commonD % s.d2 === 0;
    const least = s.commonD === lcm(s.d1, s.d2);
    const s1 = s.commonD / s.d1;
    const s2 = s.commonD / s.d2;
    const barW = 440;
    const ox = 120;
    const drawBar = (y: number, num: number, den: number, tone: string, label: string) => (
      <g>
        <Txt x={64} y={y + 24} weight={700} tone={tone}>{label}</Txt>
        {Array.from({ length: den }, (_, i) => (
          <rect
            key={i}
            x={ox + (i * barW) / den}
            y={y}
            width={barW / den}
            height={36}
            fill={i < num ? tone : "var(--bg-card)"}
            fill-opacity={i < num ? 0.28 : 1}
            stroke={tone}
            stroke-width={1.6}
          />
        ))}
      </g>
    );
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={15} weight={700}>
            {!known
              ? `${s.n1}/${s.d1} + ${s.n2}/${s.d2} = ?`
              : aligned
              ? `${s.n1}/${s.d1} + ${s.n2}/${s.d2} = ${s.n1 * s1}/${s.commonD} + ${s.n2 * s2}/${s.commonD} = ${s.n1 * s1 + s.n2 * s2}/${s.commonD}`
              : `Testing slice size 1/${s.commonD} — does ${s.commonD} divide evenly by both ${s.d1} and ${s.d2}?`}
          </Txt>
          {drawBar(80, aligned ? s.n1 * s1 : s.n1, aligned ? s.commonD : s.d1, TONE.primary, `${s.n1}/${s.d1}`)}
          {drawBar(148, aligned ? s.n2 * s2 : s.n2, aligned ? s.commonD : s.d2, TONE.secondary, `${s.n2}/${s.d2}`)}
          <Txt x={340} y={248} size={13} tone={aligned ? TONE.secondary : TONE.error} weight={700}>
            {!known
              ? "These slices are different sizes."
              : !aligned
                ? "The slices do not match yet. Try another denominator."
                : least
                  ? `Matched! Both bars use 1/${s.commonD} slices — add only the numerators.`
                  : `1/${s.commonD} slices match, but a smaller denominator works too.`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Common denominator" min={2} max={24} value={s.commonD} on={(commonD) => set({ commonD })} />
        </div>
      ),
      takeaway: aligned
        ? r`Scaled both fractions to denominator $${s.commonD}$: $\frac{${s.n1 * s1}}{${s.commonD}} + \frac{${s.n2 * s2}}{${s.commonD}} = \frac{${s.n1 * s1 + s.n2 * s2}}{${s.commonD}}$.`
        : r`Never add denominators — pick a multiple of both $${s.d1}$ and $${s.d2}$.`
    };
  }
});

const U2_M2 = defineLab<{ a: number; b: number; c: number; d: number; canceledDiag1: boolean; canceledDiag2: boolean }>({
  id: "U2.M2",
  skillId: "U2.S3",
  title: "Shrink Before Multiplying",
  missions: [
    {
      prompt: r`Pre-cancel the diagonals in $\frac{3}{4} \times \frac{8}{9}$: $3$ with $9$, and $8$ with $4$. Predict the product in lowest terms, then cancel both diagonals to check.`,
      init: { a: 3, b: 4, c: 8, d: 9, canceledDiag1: false, canceledDiag2: false },
      done: (s) => s.canceledDiag1 && s.canceledDiag2,
      solve: { canceledDiag1: true, canceledDiag2: true },
      predict: [
        pick(
          r`$\frac{3}{4} \times \frac{8}{9} =$`,
          [r`$\frac{1}{6}$`, r`$8 \div 4 = 2$ stays on top, where the $8$ was.`],
          [r`$\frac{2}{3}$`],
          [r`$\frac{24}{36}$`, r`The value is right, but it is not in lowest terms: $12$ divides both numbers.`],
          [r`$\frac{8}{3}$`, r`That cancels the $4$ without dividing the $8$ by $4$ too.`]
        )
      ]
    },
    {
      prompt: r`For $\frac{5}{6} \times \frac{12}{15}$, predict the largest number you can cancel on each diagonal, and the product in lowest terms. Then cancel to check.`,
      init: { a: 5, b: 6, c: 12, d: 15, canceledDiag1: false, canceledDiag2: false },
      done: (s) => s.canceledDiag1 && s.canceledDiag2,
      solve: { canceledDiag1: true, canceledDiag2: true },
      predict: [
        pick("$5$ and $15$ cancel by", ["$3$", r`$3$ does not divide $5$.`], ["$5$"], ["$15$", r`$15$ does not divide $5$.`]),
        pick("$12$ and $6$ cancel by", ["$2$", r`$2$ divides both, but a larger number does too.`], ["$3$", r`$3$ divides both, but a larger number does too.`], ["$6$"]),
        pick(
          "The product is",
          [r`$\frac{2}{3}$`],
          [r`$\frac{10}{15}$`, r`That cancels only the $12$ and $6$. The $5$ and $15$ still share a factor.`],
          [r`$\frac{12}{18}$`, r`That cancels only the $5$ and $15$. The $12$ and $6$ still share a factor.`]
        )
      ]
    },
    {
      prompt: r`Predict $\frac{7}{10} \times \frac{15}{14}$ in lowest terms. Then cancel both diagonals to check.`,
      init: { a: 7, b: 10, c: 15, d: 14, canceledDiag1: false, canceledDiag2: false },
      done: (s) => s.canceledDiag1 && s.canceledDiag2,
      solve: { canceledDiag1: true, canceledDiag2: true },
      predict: [
        pick(
          r`$\frac{7}{10} \times \frac{15}{14} =$`,
          [r`$\frac{3}{4}$`],
          [r`$\frac{105}{140}$`, r`The value is right, but it is not in lowest terms: $35$ divides both numbers.`],
          [r`$\frac{4}{3}$`, r`That is upside down. The $3$ from the $15$ stays on top.`],
          [r`$\frac{3}{2}$`, r`Both denominators leave a $2$: $10 \div 5$ and $14 \div 7$. Multiply them.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom top-left", 6], ["Custom bottom-right", 15]]} fn={(a, b) => `GCF(${a}, ${b}) = ${gcd(a, b)} → ${a / gcd(a, b)} and ${b / gcd(a, b)}`} />,
  view: ({ s, set, known }) => {
    const g1 = gcd(s.a, s.d);
    const g2 = gcd(s.c, s.b);
    const a1 = s.canceledDiag1 ? s.a / g1 : s.a;
    const d1 = s.canceledDiag1 ? s.d / g1 : s.d;
    const c1 = s.canceledDiag2 ? s.c / g2 : s.c;
    const b1 = s.canceledDiag2 ? s.b / g2 : s.b;
    const prodN = a1 * c1;
    const prodD = b1 * d1;
    return {
      stage: (
        <g>
          <Txt x={340} y={38} size={15} weight={700}>Cancel shared diagonal factors BEFORE multiplying straight across</Txt>
          <Txt x={200} y={118} size={24} weight={700} tone={s.canceledDiag1 ? TONE.secondary : TONE.primary}>{a1}</Txt>
          <line x1={170} y1={134} x2={230} y2={134} stroke={TONE.axis} stroke-width={2.5} />
          <Txt x={200} y={168} size={24} weight={700} tone={s.canceledDiag2 ? TONE.secondary : TONE.primary}>{b1}</Txt>
          <Txt x={275} y={142} size={22} weight={700}>×</Txt>
          <Txt x={350} y={118} size={24} weight={700} tone={s.canceledDiag2 ? TONE.secondary : TONE.primary}>{c1}</Txt>
          <line x1={320} y1={134} x2={380} y2={134} stroke={TONE.axis} stroke-width={2.5} />
          <Txt x={350} y={168} size={24} weight={700} tone={s.canceledDiag1 ? TONE.secondary : TONE.primary}>{d1}</Txt>
          <Txt x={425} y={142} size={22} weight={700}>=</Txt>
          <Txt x={505} y={118} size={24} weight={700} tone={TONE.secondary}>{known ? prodN : "?"}</Txt>
          <line x1={470} y1={134} x2={540} y2={134} stroke={TONE.axis} stroke-width={2.5} />
          <Txt x={505} y={168} size={24} weight={700} tone={TONE.secondary}>{known ? prodD : "?"}</Txt>
          <Txt x={340} y={248} size={13} tone="var(--text-muted)">
            {!known
              ? "Which factors do the diagonal pairs share?"
              : s.canceledDiag1 && s.canceledDiag2
              ? `Smallest numbers possible: ${a1} × ${c1} = ${prodN} over ${b1} × ${d1} = ${prodD} (already reduced!).`
              : `Without pre-canceling you would multiply ${s.a} × ${s.c} = ${s.a * s.c} over ${s.b} × ${s.d} = ${s.b * s.d}.`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.canceledDiag1} on={() => set({ canceledDiag1: !s.canceledDiag1 })}>
            {`Cancel ${s.a} & ${s.d} by ÷${g1}`}
          </Btn>
          <Btn active={s.canceledDiag2} on={() => set({ canceledDiag2: !s.canceledDiag2 })}>
            {`Cancel ${s.c} & ${s.b} by ÷${g2}`}
          </Btn>
        </div>
      ),
      takeaway: r`Pre-canceling gives $\frac{${a1}}{${b1}} \cdot \frac{${c1}}{${d1}} = \frac{${prodN}}{${prodD}}$ with tiny mental arithmetic.`
    };
  }
});

export const U2_LABS: DefinedLab[] = [U2_M1, U2_M2];
