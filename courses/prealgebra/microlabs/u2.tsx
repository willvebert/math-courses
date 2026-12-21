/** Prealgebra Unit 2 Micro-Labs: U2.M1 (Matching Fraction Slices) & U2.M2 (Shrink Before Multiplying). */
import { Btn, Slider, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

const U2_M1 = defineLab<{ n1: number; d1: number; n2: number; d2: number; commonD: number }>({
  id: "U2.M1",
  skillId: "U2.S2",
  title: "Matching Fraction Slices",
  missions: [
    { prompt: r`Align $\frac{1}{2} + \frac{1}{3}$ to their LCD by setting the common denominator to $6$.`, init: { n1: 1, d1: 2, n2: 1, d2: 3, commonD: 3 }, done: (s) => s.commonD === 6, solve: { commonD: 6 } },
    { prompt: r`Align $\frac{3}{4} + \frac{1}{6}$ to their LCD ($12$) so both bars share equal-sized slices.`, init: { n1: 3, d1: 4, n2: 1, d2: 6, commonD: 6 }, done: (s) => s.commonD === 12, solve: { commonD: 12 } },
    { prompt: r`Align $\frac{2}{3} + \frac{2}{5}$ to their LCD ($15$) and read the numerator sum.`, init: { n1: 2, d1: 3, n2: 2, d2: 5, commonD: 5 }, done: (s) => s.commonD === 15, solve: { commonD: 15 } }
  ],
  custom: <Try inputs={[["Custom d1", 4], ["Custom d2", 6]]} fn={(a, b) => `LCD(${Math.max(1, a)}, ${Math.max(1, b)}) = ${lcm(Math.max(1, a), Math.max(1, b))}`} />,
  view: ({ s, set }) => {
    const aligned = s.commonD % s.d1 === 0 && s.commonD % s.d2 === 0;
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
            {aligned
              ? `${s.n1}/${s.d1} + ${s.n2}/${s.d2} = ${s.n1 * s1}/${s.commonD} + ${s.n2 * s2}/${s.commonD} = ${s.n1 * s1 + s.n2 * s2}/${s.commonD}`
              : `Testing slice size 1/${s.commonD} — does ${s.commonD} divide evenly by both ${s.d1} and ${s.d2}?`}
          </Txt>
          {drawBar(80, aligned ? s.n1 * s1 : s.n1, aligned ? s.commonD : s.d1, TONE.primary, `${s.n1}/${s.d1}`)}
          {drawBar(148, aligned ? s.n2 * s2 : s.n2, aligned ? s.commonD : s.d2, TONE.secondary, `${s.n2}/${s.d2}`)}
          <Txt x={340} y={248} size={13} tone={aligned ? TONE.secondary : TONE.error} weight={700}>
            {aligned ? `Matched! Both bars use 1/${s.commonD} slices — add only the numerators.` : `Slices do not match yet (try LCD = ${lcm(s.d1, s.d2)}).`}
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
    { prompt: r`Pre-cancel the diagonal $3$ and $9$ in $\frac{3}{4} \times \frac{8}{9}$, then pre-cancel $4$ and $8$.`, init: { a: 3, b: 4, c: 8, d: 9, canceledDiag1: false, canceledDiag2: false }, done: (s) => s.canceledDiag1 && s.canceledDiag2, solve: { canceledDiag1: true, canceledDiag2: true } },
    { prompt: r`Pre-cancel both diagonals in $\frac{5}{6} \times \frac{12}{15}$ before multiplying.`, init: { a: 5, b: 6, c: 12, d: 15, canceledDiag1: false, canceledDiag2: false }, done: (s) => s.canceledDiag1 && s.canceledDiag2, solve: { canceledDiag1: true, canceledDiag2: true } },
    { prompt: r`Pre-cancel both diagonals in $\frac{7}{10} \times \frac{15}{14}$ to land directly on the reduced fraction.`, init: { a: 7, b: 10, c: 15, d: 14, canceledDiag1: false, canceledDiag2: false }, done: (s) => s.canceledDiag1 && s.canceledDiag2, solve: { canceledDiag1: true, canceledDiag2: true } }
  ],
  custom: <Try inputs={[["Custom top-left", 6], ["Custom bottom-right", 15]]} fn={(a, b) => `GCF(${a}, ${b}) = ${gcd(a, b)} → ${a / gcd(a, b)} and ${b / gcd(a, b)}`} />,
  view: ({ s, set }) => {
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
          <Txt x={505} y={118} size={24} weight={700} tone={TONE.secondary}>{prodN}</Txt>
          <line x1={470} y1={134} x2={540} y2={134} stroke={TONE.axis} stroke-width={2.5} />
          <Txt x={505} y={168} size={24} weight={700} tone={TONE.secondary}>{prodD}</Txt>
          <Txt x={340} y={248} size={13} tone="var(--text-muted)">
            {s.canceledDiag1 && s.canceledDiag2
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
