/** Algebra 1 Unit 4 Micro-Labs: U4.M1 (Exponential Growth & Decay Explorer) & U4.M2 (Linear vs. Exponential Race). */
import { Btn, Dot, Stepper, TONE, Try, Txt, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const BASE_CHIPS = [
  { label: "1/4", val: 0.25 },
  { label: "1/2", val: 0.5 },
  { label: "1", val: 1 },
  { label: "2", val: 2 },
  { label: "3", val: 3 }
] as const;

const U4_M1 = defineLab<{ a: number; bIdx: number }>({
  id: "U4.M1",
  skillId: "U4.S2",
  title: "Exponential Growth & Decay Explorer",
  missions: [
    { prompt: r`Set $a = 2$ and $b = 2$ to inspect rapid doubling growth and confirm $(0, 2)$ stays the $y$-intercept.`, init: { a: 1, bIdx: 2 }, done: (s) => s.a === 2 && s.bIdx === 3, solve: { a: 2, bIdx: 3 } },
    { prompt: r`Switch to decay with $a = 4$ and $b = \frac{1}{2}$ and watch the curve approach the dashed asymptote $y = 0$ without crossing it.`, init: { a: 2, bIdx: 3 }, done: (s) => s.a === 4 && s.bIdx === 1, solve: { a: 4, bIdx: 1 } },
    { prompt: r`Test $b = 1$ with $a = 3$ to see why $b = 1$ collapses into a flat constant line instead of growth or decay.`, init: { a: 4, bIdx: 1 }, done: (s) => s.a === 3 && s.bIdx === 2, solve: { a: 3, bIdx: 2 } }
  ],
  custom: (
    <Try
      inputs={[["Start a", 3], ["Base b", 2], ["Input x", 4]]}
      fn={(a, b, x) => `f(${x}) = ${fmt(a * Math.pow(b, x))} (${b > 1 ? "Growth" : b > 0 && b < 1 ? "Decay" : "Constant"})`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-3, 4, -1, 14, { x: 20, w: 360, h: 300, gx: 1, gy: 2, labels: true });
    const chip = BASE_CHIPS[s.bIdx]!;
    const b = chip.val;
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = -3 + (7 * i) / 40;
      const y = s.a * Math.pow(b, x);
      if (y <= 14.2) pts.push(`${p.X(x)},${p.Y(y)}`);
    }
    const kind = b > 1 ? "Exponential Growth (b > 1)" : b < 1 ? "Exponential Decay (0 < b < 1)" : "Constant Line (b = 1)";
    return {
      stage: (
        <g>
          {p.el}
          <line x1={p.X(-3)} y1={p.Y(0)} x2={p.X(4)} y2={p.Y(0)} stroke={TONE.error} stroke-width={2} stroke-dasharray="6 4" />
          <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(0)} y={p.Y(s.a)} tone={TONE.secondary} label={`(0, ${s.a})`} />
          <Txt x={530} y={76} size={16} weight={700} tone={TONE.primary}>{`f(x) = ${s.a} · (${chip.label})^x`}</Txt>
          <Txt x={530} y={108} size={13} weight={700} tone={TONE.secondary}>{kind}</Txt>
          <Txt x={530} y={148} size={12} tone="var(--text-muted)">{`x = 0 → ${fmt(s.a)}   |   x = 1 → ${fmt(s.a * b)}`}</Txt>
          <Txt x={530} y={174} size={12} tone="var(--text-muted)">{`x = 2 → ${fmt(s.a * b * b)}   (× ${chip.label} each step)`}</Txt>
          <Txt x={530} y={214} size={12} weight={700} tone={TONE.error}>Asymptote: y = 0 (dashed)</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Start a" value={s.a} min={1} max={6} on={(a) => set({ a })} />
          {BASE_CHIPS.map((c, idx) => (
            <Btn key={c.label} active={s.bIdx === idx} on={() => set({ bIdx: idx })}>{`b = ${c.label}`}</Btn>
          ))}
        </div>
      ),
      takeaway: `f(x) = ${s.a} · (${chip.label})^x starts at (0, ${s.a}) and multiplies by ${chip.label} every +1 step in x.`
    };
  }
});

const U4_M2 = defineLab<{ x: number }>({
  id: "U4.M2",
  skillId: "U4.S5",
  title: "Linear vs. Exponential Race",
  missions: [
    { prompt: "Step to $x = 3$ and notice Linear $L(x) = 20x + 100$ is way ahead of Exponential $E(x) = 5 \\cdot 1.5^x$.", init: { x: 0 }, done: (s) => s.x === 3, solve: { x: 3 } },
    { prompt: "Advance to $x = 10$ — watch Exponential $E(x)$ close in and overtake Linear $L(x)$!", init: { x: 3 }, done: (s) => s.x === 10, solve: { x: 10 } },
    { prompt: "Step to $x = 14$ to see Exponential dwarf Linear once its constant $\\times 1.5$ multiplier compounds.", init: { x: 10 }, done: (s) => s.x === 14, solve: { x: 14 } }
  ],
  custom: (
    <Try
      inputs={[["Step x", 12]]}
      fn={(x) => `Linear L(${x}) = ${fmt(20 * x + 100)} vs. Exp E(${x}) = ${fmt(5 * Math.pow(1.5, x))}`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(0, 15, 0, 1600, { x: 20, w: 380, h: 290, gx: 3, gy: 400, labels: true });
    const L = (x: number) => 20 * x + 100;
    const E = (x: number) => 5 * Math.pow(1.5, x);
    const lPts = Array.from({ length: 16 }, (_, i) => `${p.X(i)},${p.Y(L(i))}`).join(" ");
    const ePts = Array.from({ length: 16 }, (_, i) => `${p.X(i)},${p.Y(Math.min(1600, E(i)))}`).join(" ");
    const lv = L(s.x);
    const ev = E(s.x);
    const leader = ev > lv ? "Exponential leads!" : "Linear leads (for now)";
    return {
      stage: (
        <g>
          {p.el}
          <polyline points={lPts} fill="none" stroke={TONE.secondary} stroke-width={2.8} stroke-dasharray="6 3" />
          <polyline points={ePts} fill="none" stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(s.x)} y={p.Y(lv)} tone={TONE.secondary} />
          <Dot x={p.X(s.x)} y={p.Y(Math.min(1600, ev))} tone={TONE.primary} />
          <Txt x={540} y={80} size={14} weight={700} tone={TONE.secondary}>{`L(${s.x}) = ${fmt(lv)} (+20/step)`}</Txt>
          <Txt x={540} y={118} size={14} weight={700} tone={TONE.primary}>{`E(${s.x}) = ${fmt(ev)} (×1.5/step)`}</Txt>
          <Txt x={540} y={170} size={15} weight={700} tone={ev > lv ? TONE.primary : TONE.secondary}>{leader}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Time x" value={s.x} min={0} max={15} on={(x) => set({ x })} />
          <Btn on={() => set({ x: 3 })}>x = 3</Btn>
          <Btn on={() => set({ x: 10 })}>x = 10</Btn>
          <Btn on={() => set({ x: 14 })}>x = 14</Btn>
        </div>
      ),
      takeaway: `At x = ${s.x}: Linear = ${fmt(lv)} (constant +20) vs. Exponential = ${fmt(ev)} (constant ×1.5). ${leader}`
    };
  }
});

export const U4_LABS: DefinedLab[] = [U4_M1, U4_M2];
