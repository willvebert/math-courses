/** Prealgebra Unit 8 Micro-Labs: U8.M0 (Point Plotter), U8.M1 (Rise & Run Triangle), U8.M2 (Table-to-Graph Linker). */
import { Btn, Dot, Slider, TONE, Try, Txt, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const r = String.raw;

function quadrantOf(x: number, y: number): string {
  if (x === 0 && y === 0) return "Origin (0, 0)";
  if (x === 0) return "y-axis";
  if (y === 0) return "x-axis";
  if (x > 0 && y > 0) return "Quadrant I (+, +)";
  if (x < 0 && y > 0) return "Quadrant II (−, +)";
  if (x < 0 && y < 0) return "Quadrant III (−, −)";
  return "Quadrant IV (+, −)";
}

const U8_M0 = defineLab<{ x: number; y: number }>({
  id: "U8.M0",
  skillId: "U8.S1",
  title: "Point Plotter & Coordinate Reader",
  missions: [
    { prompt: r`Plot $(-4, 3)$ in Quadrant II (go LEFT $4$ first, then UP $3$).`, init: { x: 2, y: 2 }, done: (s) => s.x === -4 && s.y === 3, solve: { x: -4, y: 3 } },
    { prompt: r`Plot $(0, -4)$ on the $y$-axis (not the $x$-axis!).`, init: { x: -4, y: 0 }, done: (s) => s.x === 0 && s.y === -4, solve: { x: 0, y: -4 } },
    { prompt: r`Plot $(3, -2)$ in Quadrant IV and verify the signs $(+, -)$.`, init: { x: -2, y: 3 }, done: (s) => s.x === 3 && s.y === -2, solve: { x: 3, y: -2 } }
  ],
  custom: <Try inputs={[["Custom x", -3], ["Custom y", 5]]} fn={(x, y) => `(${x}, ${y}) lies in ${quadrantOf(x, y)}`} />,
  view: ({ s, set }) => {
    const P = plane(-6, 6, -5, 5, { labels: true, gx: 1, gy: 1 });
    return {
      stage: (
        <g>
          {P.el}
          <line x1={P.X(0)} y1={P.Y(0)} x2={P.X(s.x)} y2={P.Y(0)} stroke={TONE.primary} stroke-width={3} stroke-dasharray="5 3" />
          <line x1={P.X(s.x)} y1={P.Y(0)} x2={P.X(s.x)} y2={P.Y(s.y)} stroke={TONE.secondary} stroke-width={3} stroke-dasharray="5 3" />
          <Dot x={P.X(s.x)} y={P.Y(s.y)} tone={TONE.error} r={7} label={`(${s.x}, ${s.y})`} />
          <Txt x={540} y={40} size={13} weight={700} tone={TONE.primary}>{quadrantOf(s.x, s.y)}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="x (left/right)" min={-5} max={5} value={s.x} on={(x) => set({ x })} />
          <Slider label="y (down/up)" min={-4} max={4} value={s.y} on={(y) => set({ y })} />
        </div>
      ),
      takeaway: r`Always move horizontally ($x = ${s.x}$) FIRST, then vertically ($y = ${s.y}$): ${quadrantOf(s.x, s.y)}.`
    };
  }
});

const U8_M1 = defineLab<{ x1: number; y1: number; x2: number; y2: number }>({
  id: "U8.M1",
  skillId: "U8.S2",
  title: "Rise & Run Triangle",
  missions: [
    { prompt: r`Move Point B to $(4, 3)$ from $A(0, 1)$ to build slope $m = \frac{2}{4} = \frac{1}{2}$.`, init: { x1: 0, y1: 1, x2: 2, y2: 3 }, done: (s) => s.x2 === 4 && s.y2 === 3, solve: { x2: 4, y2: 3 } },
    { prompt: r`Build a horizontal line ($y_2 = 1$, slope $0$) by setting $y_2 = 1$ with $x_2 = 4$.`, init: { x1: 0, y1: 1, x2: 4, y2: 3 }, done: (s) => s.y2 === 1 && s.x2 !== s.x1, solve: { x2: 4, y2: 1 } },
    { prompt: r`Build a vertical line ($x_2 = x_1 = 0$, zero run) to see why vertical slope is Undefined.`, init: { x1: 0, y1: 1, x2: 3, y2: 4 }, done: (s) => s.x2 === s.x1 && s.y2 !== s.y1, solve: { x2: 0, y2: 4 } }
  ],
  custom: <Try inputs={[["Custom rise Δy", 6], ["Custom run Δx", 3]]} fn={(dy, dx) => (dx === 0 ? "Run = 0 → Undefined slope" : `m = ${dy}/${dx} = ${fmt(dy / dx)}`)} />,
  view: ({ s, set }) => {
    const P = plane(-5, 6, -4, 5, { labels: true, gx: 1, gy: 1 });
    const dx = s.x2 - s.x1;
    const dy = s.y2 - s.y1;
    const slopeText = dx === 0 ? "Undefined (Δx = 0)" : dy === 0 ? "0 (horizontal)" : `${dy}/${dx} = ${fmt(dy / dx)}`;
    return {
      stage: (
        <g>
          {P.el}
          <line x1={P.X(s.x1)} y1={P.Y(s.y1)} x2={P.X(s.x2)} y2={P.Y(s.y1)} stroke={TONE.secondary} stroke-width={3} stroke-dasharray="5 3" />
          <line x1={P.X(s.x2)} y1={P.Y(s.y1)} x2={P.X(s.x2)} y2={P.Y(s.y2)} stroke={TONE.error} stroke-width={3} stroke-dasharray="5 3" />
          <line x1={P.X(s.x1)} y1={P.Y(s.y1)} x2={P.X(s.x2)} y2={P.Y(s.y2)} stroke={TONE.primary} stroke-width={3} />
          <Dot x={P.X(s.x1)} y={P.Y(s.y1)} tone={TONE.axis} label={`A(${s.x1},${s.y1})`} />
          <Dot x={P.X(s.x2)} y={P.Y(s.y2)} tone={TONE.primary} label={`B(${s.x2},${s.y2})`} />
          <Txt x={515} y={36} size={13} weight={700} tone={TONE.primary}>{`Rise Δy = ${dy}, Run Δx = ${dx}`}</Txt>
          <Txt x={515} y={56} size={13} weight={700} tone={dx === 0 ? TONE.error : TONE.secondary}>{`m = ${slopeText}`}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Point B x₂" min={-4} max={5} value={s.x2} on={(x2) => set({ x2 })} />
          <Slider label="Point B y₂" min={-3} max={4} value={s.y2} on={(y2) => set({ y2 })} />
        </div>
      ),
      takeaway: dx === 0
        ? r`Zero run ($\Delta x = 0$) divides by $0$ — vertical lines have no numeric slope (Undefined).`
        : r`Slope = $\frac{\Delta y}{\Delta x} = \frac{${dy}}{${dx}} = ${fmt(dy / dx)}$.`
    };
  }
});

const U8_M2 = defineLab<{ m: number; b: number; stepX: number }>({
  id: "U8.M2",
  skillId: "U8.S5",
  title: "Table-to-Graph Linker",
  missions: [
    { prompt: r`Match a table with $y$-intercept $b = 1$ and slope $m = 2$ (watch $\Delta x = 2$ jump $\Delta y = 4$!).`, init: { m: 1, b: 0, stepX: 2 }, done: (s) => s.m === 2 && s.b === 1, solve: { m: 2, b: 1 } },
    { prompt: r`Build a decreasing line $y = -2x + 3$ and verify the table drops by $2$ per $+1$ in $x$.`, init: { m: 2, b: 1, stepX: 1 }, done: (s) => s.m === -2 && s.b === 3, solve: { m: -2, b: 3 } },
    { prompt: r`Set table jump $\Delta x = 3$ on $y = 2x - 1$ to see $\Delta y = 6$ still divides back to $m = \frac{6}{3} = 2$.`, init: { m: 2, b: -1, stepX: 1 }, done: (s) => s.m === 2 && s.b === -1 && s.stepX === 3, solve: { m: 2, b: -1, stepX: 3 } }
  ],
  custom: <Try inputs={[["Custom Δy", 6], ["Custom Δx", 2], ["Custom b", -3]]} fn={(dy, dx, b) => (dx === 0 ? "Δx cannot be 0" : `m = ${dy}/${dx} = ${fmt(dy / dx)} → y = ${fmt(dy / dx)}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}`)} />,
  view: ({ s, set }) => {
    const P = plane(-4, 6, -5, 7, { x: 260, w: 410, labels: true, gx: 2, gy: 2 });
    const xs = [0, s.stepX, 2 * s.stepX];
    const eq = `y = ${s.m}x ${s.b >= 0 ? `+ ${s.b}` : `− ${Math.abs(s.b)}`}`;
    return {
      stage: (
        <g>
          <Txt x={130} y={38} size={15} weight={700} tone={TONE.primary}>{eq}</Txt>
          <rect x={30} y={56} width={200} height={152} rx={8} fill="var(--bg-card)" stroke={TONE.grid} stroke-width={1.5} />
          <Txt x={85} y={82} size={13} weight={700}>x</Txt>
          <Txt x={175} y={82} size={13} weight={700}>y</Txt>
          <line x1={30} y1={92} x2={230} y2={92} stroke={TONE.grid} />
          {xs.map((x, i) => (
            <g key={x}>
              <Txt x={85} y={122 + i * 32} size={13}>{x}</Txt>
              <Txt x={175} y={122 + i * 32} size={13} weight={700} tone={TONE.secondary}>{s.m * x + s.b}</Txt>
            </g>
          ))}
          <Txt x={130} y={240} size={12} tone="var(--text-muted)">{`Δy / Δx = ${s.m * s.stepX} / ${s.stepX} = ${s.m}`}</Txt>
          {P.el}
          <line x1={P.X(-4)} y1={P.Y(s.m * -4 + s.b)} x2={P.X(6)} y2={P.Y(s.m * 6 + s.b)} stroke={TONE.primary} stroke-width={2.5} />
          {xs.map((x) => (
            <Dot key={x} x={P.X(x)} y={P.Y(s.m * x + s.b)} tone={TONE.secondary} r={5} />
          ))}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Slope m" min={-3} max={3} value={s.m} on={(m) => set({ m })} />
          <Slider label="y-intercept b" min={-3} max={4} value={s.b} on={(b) => set({ b })} />
          <Btn active={s.stepX === 1} on={() => set({ stepX: 1 })}>Δx = 1</Btn>
          <Btn active={s.stepX === 2} on={() => set({ stepX: 2 })}>Δx = 2</Btn>
          <Btn active={s.stepX === 3} on={() => set({ stepX: 3 })}>Δx = 3</Btn>
        </div>
      ),
      takeaway: r`Non-unit table check: divide $\Delta y = ${s.m * s.stepX}$ by $\Delta x = ${s.stepX}$ to get $m = ${s.m}$, with $b = ${s.b}$.`
    };
  }
});

export const U8_LABS: DefinedLab[] = [U8_M0, U8_M1, U8_M2];
