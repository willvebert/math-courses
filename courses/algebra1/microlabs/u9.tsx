/** Algebra 1 Unit 9 Micro-Lab: U9.M1 (Line-of-Best-Fit & Residual Inspector). */
import { Btn, Dot, Stepper, TONE, Try, Txt, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const PTS: readonly { x: number; y: number }[] = [
  { x: 1, y: 4.5 },
  { x: 2, y: 5.5 },
  { x: 3, y: 8.5 },
  { x: 4, y: 9.5 },
  { x: 5, y: 12.5 },
  { x: 6, y: 13.5 },
  { x: 7, y: 16.5 },
  { x: 8, y: 17.5 }
];
// Exact OLS line for PTS is y = 2x + 2! (residuals alternate +0.5, -0.5 -> SSR = 2.0)

const U9_M1 = defineLab<{ m: number; b: number }>({
  id: "U9.M1",
  skillId: "U9.S4",
  title: "Line-of-Best-Fit & Residual Inspector",
  missions: [
    { prompt: "Adjust slope $m$ to $2$ (keep $b = 4$) to align the trend line's tilt and watch the SSR drop.", init: { m: 1, b: 4 }, done: (s) => s.m === 2 && s.b === 4, solve: { m: 2, b: 4 } },
    { prompt: "Lower intercept $b$ to $2$ (with $m = 2$) to balance positive and negative residuals around $0$ and minimize SSR $= 2$.", init: { m: 2, b: 4 }, done: (s) => s.m === 2 && s.b === 2, solve: { m: 2, b: 2 } },
    { prompt: "Try over-tilting to $m = 3, b = 0$ and notice the residual plot below tilts downward systematically instead of staying random!", init: { m: 2, b: 2 }, done: (s) => s.m === 3 && s.b === 0, solve: { m: 3, b: 0 } }
  ],
  custom: (
    <Try
      inputs={[["Slope m", 2], ["Intercept b", 2], ["Actual x", 5], ["Actual y", 12.5]]}
      fn={(m, b, x, y) => `Predicted ŷ = ${fmt(m * x + b)} | Residual e = y - ŷ = ${fmt(y - (m * x + b))}`}
    />
  ),
  view: ({ s, set }) => {
    const top = plane(0, 9, 0, 20, { x: 20, y: 8, w: 360, h: 175, gx: 1, gy: 5, labels: false });
    const bot = plane(0, 9, -6, 6, { x: 20, y: 192, w: 360, h: 118, gx: 1, gy: 3, labels: false });
    const resids = PTS.map((pt) => ({ x: pt.x, y: pt.y, yHat: s.m * pt.x + s.b, e: pt.y - (s.m * pt.x + s.b) }));
    const ssr = resids.reduce((acc, r) => acc + r.e * r.e, 0);
    const balanced = Math.abs(ssr - 2) < 0.01;
    const clampTop = (v: number) => Math.max(0, Math.min(20, v));
    const clampBot = (v: number) => Math.max(-6, Math.min(6, v));

    return {
      stage: (
        <g>
          {top.el}
          <line x1={top.X(0)} y1={top.Y(clampTop(s.b))} x2={top.X(9)} y2={top.Y(clampTop(s.m * 9 + s.b))} stroke={TONE.secondary} stroke-width={2.5} />
          {resids.map((r) => (
            <g key={`t${r.x}`}>
              <line x1={top.X(r.x)} y1={top.Y(r.y)} x2={top.X(r.x)} y2={top.Y(clampTop(r.yHat))} stroke={TONE.error} stroke-width={1.6} stroke-dasharray="3 2" />
              <Dot x={top.X(r.x)} y={top.Y(r.y)} tone={TONE.primary} r={4} />
            </g>
          ))}

          {bot.el}
          <line x1={bot.X(0)} y1={bot.Y(0)} x2={bot.X(9)} y2={bot.Y(0)} stroke={TONE.axis} stroke-width={1.8} stroke-dasharray="4 3" />
          {resids.map((r) => (
            <g key={`b${r.x}`}>
              <line x1={bot.X(r.x)} y1={bot.Y(0)} x2={bot.X(r.x)} y2={bot.Y(clampBot(r.e))} stroke={TONE.error} stroke-width={1.6} />
              <Dot x={bot.X(r.x)} y={bot.Y(clampBot(r.e))} tone={TONE.primary} r={3.5} />
            </g>
          ))}

          <Txt x={530} y={66} size={15} weight={700} tone={TONE.secondary}>{`Line: ŷ = ${s.m}x + ${s.b}`}</Txt>
          <Txt x={530} y={108} size={16} weight={700} tone={balanced ? TONE.secondary : TONE.error}>{`SSR = Σ(y − ŷ)² = ${fmt(ssr)}`}</Txt>
          <Txt x={530} y={150} size={13} tone="var(--text-muted)">Top: Scatter + vertical residuals</Txt>
          <Txt x={530} y={176} size={13} tone="var(--text-muted)">Bottom: Synced residual plot (e vs. x)</Txt>
          <Txt x={530} y={224} size={14} weight={700} tone={balanced ? TONE.secondary : TONE.error}>
            {balanced ? "✓ Minimal SSR & Balanced Residuals!" : "Adjust m and b to minimize SSR"}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Slope m" value={s.m} min={0} max={4} step={0.5} on={(m) => set({ m })} />
          <Stepper label="Intercept b" value={s.b} min={-2} max={6} step={0.5} on={(b) => set({ b })} />
          <Btn on={() => set({ m: 2, b: 2 })}>Best Fit (2x + 2)</Btn>
        </div>
      ),
      takeaway: `ŷ = ${s.m}x + ${s.b} gives SSR = ${fmt(ssr)}. ${balanced ? "Balanced random residuals around 0 confirm the best linear fit." : "Non-random residual tilt shows a better line exists."}`
    };
  }
});

export const U9_LABS: DefinedLab[] = [U9_M1];
