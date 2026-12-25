/** Algebra 1 Unit 9 Micro-Lab: U9.M1 (Line-of-Best-Fit & Residual Inspector). */
import { ControlRows, Dot, Panel, Stepper, TONE, Try, Txt, defineLab, fmt, plane, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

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
// Exact OLS line for PTS is y = 2x + 2 (residuals alternate +0.5, -0.5 -> SSR = 2.0)

const U9_M1 = defineLab<{ m: number; b: number }>({
  id: "U9.M1",
  skillId: "U9.S4",
  title: "Line-of-Best-Fit & Residual Inspector",
  missions: [
    {
      prompt: r`The trend line $\hat{y} = x + 4$ is too flat for these points. Predict the better slope, and what happens to the SSR when you use it. Then change $m$ (keep $b = 4$) to check.`,
      init: { m: 1, b: 4 },
      done: (s) => s.m === 2 && s.b === 4,
      solve: { m: 2, b: 4 },
      predict: [
        pick(
          "The points rise about",
          ["$0.5$ per step in $x$", r`That is flatter than the line you have, and the points rise faster than it.`],
          ["$2$ per step in $x$"],
          ["$4$ per step in $x$", r`From $x = 1$ to $x = 8$ the points rise $13$ in $7$ steps, which is less than $2$ each.`]
        ),
        pick(
          "The SSR (sum of squared residuals)",
          ["goes up", r`The line gets closer to the points overall, so the squared residuals shrink.`],
          ["stays the same", r`The residuals change when the line tilts, so their squares change too.`],
          ["goes down"]
        )
      ]
    },
    {
      prompt: r`With $\hat{y} = 2x + 4$, every residual is negative. Predict the intercept that balances the residuals around $0$. Then change $b$ to find the smallest SSR.`,
      init: { m: 2, b: 4 },
      done: (s) => s.m === 2 && s.b === 2,
      solve: { m: 2, b: 2 },
      predict: [
        pick(
          "$b =$",
          ["$0$", r`That moves the line too low, so every residual becomes positive.`],
          ["$2$"],
          ["$3$", r`The line is still a little too high. The residuals average $-1$.`],
          ["$6$", r`Negative residuals mean the line is above the points. Raising it makes them more negative.`]
        )
      ]
    },
    {
      prompt: r`Tilt the line too steeply: $\hat{y} = 3x$. Predict the pattern in the residual plot from left to right. Then set $m = 3$ and $b = 0$ to check.`,
      init: { m: 2, b: 2 },
      done: (s) => s.m === 3 && s.b === 0,
      solve: { m: 3, b: 0 },
      predict: [
        pick(
          "The residuals",
          ["stay balanced around $0$", r`The line rises $3$ per step, but the points rise only about $2$, so the gap keeps changing.`],
          ["trend upward", r`The line climbs faster than the points. Residuals are actual minus predicted, so they fall.`],
          ["trend downward"]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Slope m", 1.5], ["Intercept b", 3], ["Actual x", 4], ["Actual y", 11]]}
      fn={(m, b, x, y) => `Predicted ŷ = ${fmt(m * x + b)} | Residual e = y − ŷ = ${fmt(y - (m * x + b))}`}
    />
  ),
  view: ({ s, set }) => {
    const top = plane(0, 9, 0, 20, { x: 10, y: 6, w: 368, h: 178, px: 38, py: 18, gx: 1, gy: 5, labels: true, xLabel: "x", yLabel: "y" });
    const bot = plane(0, 9, -6, 6, { x: 10, y: 194, w: 368, h: 118, px: 38, py: 14, gx: 1, gy: 3, labels: true, xLabel: "x", yLabel: "e" });
    const resids = PTS.map((pt) => ({ x: pt.x, y: pt.y, yHat: s.m * pt.x + s.b, e: pt.y - (s.m * pt.x + s.b) }));
    const ssr = resids.reduce((acc, row) => acc + row.e * row.e, 0);
    const balanced = Math.abs(ssr - 2) < 0.01;
    const lineSvg = `ŷ = ${fmt(s.m)}x ${s.b >= 0 ? "+" : "−"} ${fmt(Math.abs(s.b))}`;
    const lineLat = `\\hat{y} = ${fmt(s.m)}x ${s.b >= 0 ? "+" : "-"} ${fmt(Math.abs(s.b))}`;

    return {
      stage: (
        <g>
          {top.el}
          <g clip-path={`url(#${top.clipId})`}>
            <line x1={top.X(0)} y1={top.Y(s.b)} x2={top.X(9)} y2={top.Y(s.m * 9 + s.b)} stroke={TONE.secondary} stroke-width={2.5} />
            {resids.map((row) => (
              <g key={`t${row.x}`}>
                <line x1={top.X(row.x)} y1={top.Y(row.y)} x2={top.X(row.x)} y2={top.Y(row.yHat)} stroke={TONE.error} stroke-width={1.7} stroke-dasharray="3 2" />
                <Dot x={top.X(row.x)} y={top.Y(row.y)} tone={TONE.primary} r={4} />
              </g>
            ))}
          </g>

          {bot.el}
          <g clip-path={`url(#${bot.clipId})`}>
            <line x1={bot.X(0)} y1={bot.Y(0)} x2={bot.X(9)} y2={bot.Y(0)} stroke={TONE.axis} stroke-width={1.8} stroke-dasharray="4 3" />
            {resids.map((row) => (
              <g key={`b${row.x}`}>
                <line x1={bot.X(row.x)} y1={bot.Y(0)} x2={bot.X(row.x)} y2={bot.Y(row.e)} stroke={TONE.error} stroke-width={1.7} />
                <Dot x={bot.X(row.x)} y={bot.Y(row.e)} tone={TONE.primary} r={3.5} />
              </g>
            ))}
          </g>

          <Panel x={392} y={24} w={276} h={262} active={balanced} tone={TONE.secondary}>
            <Txt x={530} y={56} size={12} weight={700} tone="var(--text-muted)">CANDIDATE TREND LINE</Txt>
            <Txt x={530} y={88} size={17} weight={700} tone={TONE.secondary}>{lineSvg}</Txt>
            <line x1={414} y1={110} x2={646} y2={110} stroke={TONE.grid} />

            <Txt x={530} y={140} size={12} weight={700} tone="var(--text-muted)">Sum of squared residuals</Txt>
            <Txt x={530} y={172} size={18} weight={700} tone={balanced ? TONE.secondary : TONE.error}>{`SSR = ${fmt(ssr)}`}</Txt>
            <line x1={414} y1={194} x2={646} y2={194} stroke={TONE.grid} />

            <Txt x={530} y={224} size={12.5} tone="var(--text-muted)">Top: scatter with e = y − ŷ</Txt>
            <Txt x={530} y={246} size={12.5} tone="var(--text-muted)">Bottom: Synced residual plot</Txt>
            <Txt x={530} y={272} size={13} weight={700} tone={balanced ? TONE.secondary : TONE.error}>
              {balanced ? "✓ Minimal SSR & Balanced!" : "Tune m, b to minimize SSR"}
            </Txt>
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="Slope m" value={s.m} min={0} max={4} step={0.5} on={(m) => set({ m })} />
            <Stepper label="Intercept b" value={s.b} min={-2} max={6} step={0.5} on={(b) => set({ b })} />
          </div>

        </ControlRows>
      ),
      takeaway: r`$${lineLat}$ gives $\text{SSR} = ${fmt(ssr)}$. ${balanced ? "Balanced random residuals around $e = 0$ confirm the best linear fit." : "Systematic residual tilt shows a better line exists."}`
    };
  }
});

export const U9_LABS: DefinedLab[] = [U9_M1];
