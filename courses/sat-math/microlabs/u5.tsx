/** Unit 5 Micro-Labs: function shift & reflection comparator, exponential period rewriter. */
import { Try, Btn, Curve, Dot, Slider, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U5.M1 Function Shift & Reflection Comparator ------------------------------ */
interface Shift {
  h: number;
  k: number;
  neg: boolean;
}
const shInit: Shift = { h: 0, k: 0, neg: false };
const base = (x: number) => x * x + 1;
const g = (s: Shift) => (x: number) => (s.neg ? -1 : 1) * base(x - s.h) + s.k;

export const u5m1 = defineLab<Shift>({
  id: "U5.M1",
  title: "Function Shift & Reflection Comparator",
  skillId: "U5.S2",
  custom: <Try inputs={[["h", 3], ["k", 1]]} fn={(h, k) => `Reference point (2, 5) moves to (${2+h}, ${5+k})`} />,
  missions: [
    { prompt: "Shift $f(x)=x^2+1$ right by 3 with $f(x-3)$. Watch the reference point $(2,5)$ move.", init: shInit, done: (s) => s.h === 3 && s.k === 0 && !s.neg, solve: { h: 3 } },
    { prompt: "Reflect with $-f(x)$ and lift it by 4: build $-f(x)+4$.", init: shInit, done: (s) => s.neg && s.k === 4 && s.h === 0, solve: { neg: true, k: 4 } },
    { prompt: "Make the reference point land on $(5,1)$.", init: shInit, done: (s) => 2 + s.h === 5 && (s.neg ? -5 : 5) + s.k === 1, solve: { h: 3, k: 6, neg: true } }
  ],
  view: ({ s, set }) => {
    const P = plane(-8, 10, -12, 12, { labels: true, gx: 2, gy: 2 });
    const fn = g(s);
    const ref = { x: 2 + s.h, y: (s.neg ? -5 : 5) + s.k };
    const vtx = { x: s.h, y: (s.neg ? -1 : 1) + s.k };
    const yi = fn(0);
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={base} x0={-8} x1={10} y0={-12} y1={12} P={P} tone={TONE.axis} dashed width={2} />
          <Curve f={fn} x0={-8} x1={10} y0={-12} y1={12} P={P} />
          <Dot x={P.X(2)} y={P.Y(5)} tone={TONE.axis} open r={5} />
          <Dot x={P.X(ref.x)} y={P.Y(ref.y)} tone={TONE.error} label={`(${ref.x}, ${ref.y})`} />
          <Dot x={P.X(vtx.x)} y={P.Y(vtx.y)} tone={TONE.secondary} r={5} />
          <Txt x={520} y={34} size={13} weight={700}>{`g(x) = ${s.neg ? "−" : ""}f(x ${s.h >= 0 ? "−" : "+"} ${Math.abs(s.h)}) ${s.k >= 0 ? "+" : "−"} ${Math.abs(s.k)}`}</Txt>
          <Txt x={520} y={54} size={12} tone="var(--text-muted)">{`vertex (${vtx.x}, ${vtx.y})   y-intercept ${fmt(yi)}`}</Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="h" min={-4} max={6} value={s.h} on={(h) => set({ h })} />
          <Slider label="k" min={-6} max={8} value={s.k} on={(k) => set({ k })} />
          <Btn active={s.neg} on={() => set({ neg: !s.neg })}>−f(x)</Btn>
        </>
      ),
      takeaway: "Inside the parentheses the shift goes the opposite way: $f(x-3)$ moves right. A minus out front flips the graph over the $x$-axis."
    };
  }
});

/* ------------------------------ U5.M2 Exponential Period Rewriter ------------------------------ */
interface Per {
  n: number;
  cmp: boolean;
}
const pInit: Per = { n: 1, cmp: false };
const P1 = (t: number, n: number) => 100 * 1.44 ** (t / n);

export const u5m2 = defineLab<Per>({
  id: "U5.M2",
  title: "Exponential Period Rewriter",
  skillId: "U5.S4",
  custom: <Try inputs={[["base", 1.44], ["n", 2]]} fn={(b, n) => `One-unit factor = ${b}^(1/${n}) = ${fmt(b ** (1/n))}`} />,
  missions: [
    { prompt: "In $P(t)=100(1.44)^{t/n}$, set the period $n=2$ and read the one-unit growth factor.", init: pInit, done: (s) => s.n === 2, solve: { n: 2 } },
    { prompt: "Compare tables: $100(1.44)^{t/2}$ against $100(1.2)^{t}$. Do the values match?", init: { n: 2, cmp: false }, done: (s) => s.cmp && s.n === 2, solve: { cmp: true } },
    { prompt: "Make the period $n=0.5$: dividing by a half multiplies the exponent. What is the one-unit factor now?", init: { n: 2, cmp: true }, done: (s) => s.n === 0.5, solve: { n: 0.5 } }
  ],
  view: ({ s, set }) => {
    const unit = 1.44 ** (1 / s.n);
    const ts = [0, 1, 2, 3, 4];
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={16} weight={700}>{`P(t) = 100(1.44)^(t/${s.n})`}</Txt>
          <Txt x={340} y={62} size={14}>{`one-unit factor = 1.44^(1/${s.n}) = ${fmt(unit)}  (${fmt((unit - 1) * 100)}% per unit)`}</Txt>
          {ts.map((t, i) => (
            <g key={t}>
              <rect x={50 + i * 120} y={92} width={110} height={s.cmp ? 130 : 90} rx={8} fill="var(--bg-card)" stroke="var(--svg-grid)" stroke-width={2} />
              <Txt x={105 + i * 120} y={118} weight={700}>{`t = ${t}`}</Txt>
              <Txt x={105 + i * 120} y={146}>{fmt(P1(t, s.n))}</Txt>
              {s.cmp ? <Txt x={105 + i * 120} y={186} tone={Math.abs(P1(t, s.n) - 100 * unit ** t) < 1e-9 ? TONE.primary : TONE.error} weight={700}>{fmt(100 * unit ** t)}</Txt> : null}
              {s.cmp ? <Txt x={105 + i * 120} y={206} size={11} tone="var(--text-muted)">{`100(${fmt(unit)})^t`}</Txt> : null}
            </g>
          ))}
        </g>
      ),
      controls: (
        <>
          <Slider label="n" min={0.5} max={4} step={0.5} value={s.n} on={(n) => set({ n })} />
          <Btn active={s.cmp} on={() => set({ cmp: !s.cmp })}>Compare with 100(factor)^t</Btn>
        </>
      ),
      takeaway: s.n === 0.5 ? "Period $0.5$ means $t/0.5=2t$: the factor per unit is $1.44^2=2.0736$, far bigger." : "Dividing $t$ by $n$ takes the $n$th root of the factor: $1.44^{1/2}=1.2$, so $100(1.44)^{t/2}=100(1.2)^t$."
    };
  }
});

export const U5_LABS: DefinedLab[] = [u5m1, u5m2];
