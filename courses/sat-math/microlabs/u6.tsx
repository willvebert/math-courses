/** Unit 6 Micro-Lab: successive percent multipliers on a plug-in-100 bar. */
import { Try, Btn, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

interface Pct {
  chain: number[];
  pick: number | null;
}
const pcInit: Pct = { chain: [], pick: null };
const value = (chain: readonly number[]) => chain.reduce((v, p) => v * (1 + p / 100), 100);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export const u6m1 = defineLab<Pct>({
  id: "U6.M1",
  title: "Successive Percent Multiplier & Plug-In-100 Bar",
  skillId: "U6.S4",
  custom: <Try inputs={[["first %", 25], ["second %", -20]]} fn={(a, b) => `Net change = ${fmt(((1+a/100)*(1+b/100)-1)*100)}%`} />,
  missions: [
    { prompt: "Start at 100. Apply $+25\\%$, then $-20\\%$. Is the net change $+5\\%$?", init: pcInit, done: (s) => same(s.chain, [25, -20]), solve: { chain: [25, -20] } },
    { prompt: "\"$a$ is 150% greater than $b$.\" Put $b=100$ on the bar and choose $a$.", init: pcInit, done: (s) => s.pick === 250, solve: { pick: 250 } },
    { prompt: "Apply $+10\\%$ twice. Why is it not $+20\\%$?", init: pcInit, done: (s) => same(s.chain, [10, 10]), solve: { chain: [10, 10] } }
  ],
  view: ({ s, set, m }) => {
    const cur = m === 1 ? (s.pick ?? 100) : value(s.chain);
    const scale = 2.2;
    const row = (y: number, label: string, v: number, tone: string) => (
      <g key={label}>
        <rect x={80} y={y} width={Math.max(2, v * scale)} height={34} rx={6} fill={tone} fill-opacity={0.3} stroke={tone} stroke-width={2} />
        <Txt x={86} y={y + 22} anchor="start" size={13} weight={700}>{`${label}: ${fmt(v)}`}</Txt>
      </g>
    );
    const steps = s.chain.reduce<number[]>((a, p) => [...a, (a[a.length - 1] ?? 100) * (1 + p / 100)], []);
    return {
      stage: (
        <g>
          <line x1={80 + 100 * scale} y1={40} x2={80 + 100 * scale} y2={290} stroke="var(--svg-axis)" stroke-width={1.5} stroke-dasharray="5,4" />
          <Txt x={80 + 100 * scale} y={32} size={11} tone="var(--text-muted)">100</Txt>
          {row(50, "Start", 100, TONE.axis)}
          {m === 1
            ? row(100, "a", cur, s.pick === 250 ? TONE.primary : TONE.secondary)
            : steps.map((v, i) => row(100 + i * 50, `after ${s.chain[i]! > 0 ? "+" : ""}${s.chain[i]}%`, v, i === steps.length - 1 ? TONE.secondary : TONE.axis))}
          <Txt x={560} y={34} size={13} weight={700}>{m === 1 ? "" : `Net: ${fmt(cur - 100)}%`}</Txt>
        </g>
      ),
      controls:
        m === 0 ? (
          <>
            <Btn active={s.chain[0] === 25} on={() => set({ chain: s.chain.length === 0 ? [25] : s.chain })}>1. Apply +25%</Btn>
            <Btn active={s.chain.length === 2} disabled={s.chain.length === 0} on={() => set({ chain: s.chain.length === 1 ? [...s.chain, -20] : s.chain })}>2. Apply −20%</Btn>
          </>
        ) : m === 1 ? (
          [150, 250].map((v) => (
            <Btn key={v} active={s.pick === v} on={() => set({ pick: v })}>{`a = ${v}`}</Btn>
          ))
        ) : (
          <Btn active={s.chain.length >= 2} on={() => set({ chain: s.chain.length < 2 ? [...s.chain, 10] : s.chain })}>Apply +10%</Btn>
        ),
      takeaway:
        m === 0
          ? s.chain.length === 2
            ? "$100\\times1.25\\times0.80=100$: the net change is $0\\%$, not $+5\\%$. Percents multiply, they do not add."
            : "Multiply by $1.25$, then by $0.80$ on the new total."
          : m === 1
            ? s.pick === 250
              ? "\"150% greater\" means add $150\\%$ of $b$ on top of $b$: $100+150=250$."
              : "\"150% greater than\" is $b+1.5b$, not $1.5b$. Try again."
            : s.chain.length === 2
              ? "$100\\times1.1\\times1.1=121$: the second $10\\%$ is taken on the larger total."
              : "Apply $+10\\%$ once, then once more."
    };
  }
});

export const U6_LABS: DefinedLab[] = [u6m1];
