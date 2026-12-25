/** Prealgebra Unit 8 Micro-Labs: U8.M0 (Point Plotter), U8.M1 (Rise & Run Triangle), U8.M2 (Table-to-Graph Linker). */
import { Btn, Dot, Slider, TONE, Try, Txt, defineLab, fmt, plane, pick, type DefinedLab } from "./kit.tsx";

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
    {
      prompt: r`Predict how to reach $(-4, 3)$ from the origin, and which quadrant it is in. Then plot it to check.`,
      init: { x: 2, y: 2 },
      done: (s) => s.x === -4 && s.y === 3,
      solve: { x: -4, y: 3 },
      predict: [
        pick(
          "From the origin, go",
          ["right $4$, up $3$", r`The $x$-coordinate is $-4$, and negative means left.`],
          ["left $4$, up $3$"],
          ["right $3$, down $4$", r`The first number is $x$ (left or right). The second is $y$ (up or down).`]
        ),
        pick(
          "The point is in Quadrant",
          ["I", r`Quadrant I is right and up. This point is to the left.`],
          ["II"],
          ["III", r`Quadrant III is left and down. This point is up.`],
          ["IV", r`Quadrant IV is right and down. This point is left and up.`]
        )
      ]
    },
    {
      prompt: r`Predict where $(0, -4)$ lies. Then plot it to check.`,
      init: { x: -4, y: 0 },
      done: (s) => s.x === 0 && s.y === -4,
      solve: { x: 0, y: -4 },
      predict: [
        pick(
          "$(0, -4)$ is",
          ["on the $x$-axis", r`The $0$ is the $x$-coordinate, so there is no left or right move. The point is straight down.`],
          ["in Quadrant III", r`A point in a quadrant has two nonzero coordinates.`],
          ["in Quadrant IV", r`A point in a quadrant has two nonzero coordinates.`],
          ["on the $y$-axis"]
        )
      ]
    },
    {
      prompt: r`Predict the quadrant of $(3, -2)$, and of $(-2, 3)$, which has the same numbers in the other order. Then plot $(3, -2)$ to check.`,
      init: { x: -2, y: 3 },
      done: (s) => s.x === 3 && s.y === -2,
      solve: { x: 3, y: -2 },
      predict: [
        pick(
          "$(3, -2)$ is in Quadrant",
          ["I", r`The signs $(+, -)$ mean right and down.`],
          ["II", r`Quadrant II has signs $(-, +)$. This point has $(+, -)$.`],
          ["III", r`Quadrant III has signs $(-, -)$. This point has $(+, -)$.`],
          ["IV"]
        ),
        pick(
          "$(-2, 3)$ is in Quadrant",
          ["I", r`The signs $(-, +)$ mean left and up.`],
          ["II"],
          ["III", r`Quadrant III has signs $(-, -)$. This point has $(-, +)$.`],
          ["IV", r`Order matters. Its signs are $(-, +)$, so it is left and up.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom x", -3], ["Custom y", 5]]} fn={(x, y) => `(${x}, ${y}) lies in ${quadrantOf(x, y)}`} />,
  view: ({ s, set, known }) => {
    const P = plane(-6, 6, -5, 5, { labels: true, gx: 1, gy: 1 });
    return {
      stage: (
        <g>
          {P.el}
          {known ? (
            <g>
              <line x1={P.X(0)} y1={P.Y(0)} x2={P.X(s.x)} y2={P.Y(0)} stroke={TONE.primary} stroke-width={3} stroke-dasharray="5 3" />
              <line x1={P.X(s.x)} y1={P.Y(0)} x2={P.X(s.x)} y2={P.Y(s.y)} stroke={TONE.secondary} stroke-width={3} stroke-dasharray="5 3" />
              <Dot x={P.X(s.x)} y={P.Y(s.y)} tone={TONE.error} r={7} label={`(${s.x}, ${s.y})`} />
              <Txt x={540} y={40} size={13} weight={700} tone={TONE.primary}>{quadrantOf(s.x, s.y)}</Txt>
            </g>
          ) : null}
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
    {
      prompt: r`A line goes through $A(0, 1)$ and $B(4, 3)$. Predict its slope. Then move Point B there to check.`,
      init: { x1: 0, y1: 1, x2: 2, y2: 3 },
      done: (s) => s.x2 === 4 && s.y2 === 3,
      solve: { x2: 4, y2: 3 },
      show: { x2: 4, y2: 3 },
      predict: [
        pick(
          "The slope is",
          [r`$-\frac{1}{2}$`, r`The line rises from left to right, so the slope is positive.`],
          [r`$\frac{1}{2}$`],
          [r`$\frac{3}{4}$`, r`That uses only the coordinates of $B$. The rise is measured from $A$, so it is $3 - 1$.`],
          ["$2$", r`That is run over rise. Slope is rise over run.`]
        )
      ]
    },
    {
      prompt: r`Point B moves to $(4, 1)$, level with $A(0, 1)$. Predict the slope. Then move Point B to check.`,
      init: { x1: 0, y1: 1, x2: 4, y2: 3 },
      done: (s) => s.y2 === 1 && s.x2 === 4,
      solve: { x2: 4, y2: 1 },
      show: { y2: 1 },
      predict: [
        pick(
          "The slope is",
          ["$0$"],
          [r`$\frac{1}{4}$`, r`That uses only the coordinates of $B$. The rise is $1 - 1 = 0$.`],
          ["$4$", r`$4$ is the run. The rise is $0$.`],
          ["undefined", r`The rise is $0$, but the run is $4$, and $0 \div 4$ is a number.`]
        )
      ]
    },
    {
      prompt: r`Point B moves to $(0, 4)$, straight above $A(0, 1)$. Predict the slope. Then move Point B to check.`,
      init: { x1: 0, y1: 1, x2: 3, y2: 4 },
      done: (s) => s.x2 === s.x1 && s.y2 === 4,
      solve: { x2: 0, y2: 4 },
      show: { x2: 0 },
      predict: [
        pick(
          "The slope is",
          ["$0$", r`A slope of $0$ needs zero rise. Here the run is zero, and dividing by $0$ is undefined.`],
          ["$3$", r`$3$ is the rise. Slope divides it by the run, which is $0$.`],
          ["undefined"]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom rise Δy", 6], ["Custom run Δx", 4]]} fn={(dy, dx) => (dx === 0 ? "Run = 0 → Undefined slope" : `m = ${dy}/${dx} = ${fmt(dy / dx)}`)} />,
  view: ({ s, set, known }) => {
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
          <Dot x={P.X(s.x2)} y={P.Y(s.y2)} tone={TONE.primary} label={`B(${s.x2},${s.y2})`} {...(s.x2 === 0 ? { dx: 14, dy: 20 } : {})} />
          <Txt x={515} y={22} size={13} weight={700} tone={TONE.primary}>{known ? `Rise Δy = ${dy}, Run Δx = ${dx}` : "Rise Δy = ?, Run Δx = ?"}</Txt>
          <Txt x={170} y={22} size={13} weight={700} tone={known && dx === 0 ? TONE.error : TONE.secondary}>{`m = ${known ? slopeText : "?"}`}</Txt>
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
    {
      prompt: r`On $y = 2x + 1$, the $x$-values in a table go up by $2$. Predict how much $y$ goes up each time. Then set the slope and $y$-intercept to check.`,
      init: { m: 1, b: 0, stepX: 2 },
      done: (s) => s.m === 2 && s.b === 1 && s.stepX === 2,
      solve: { m: 2, b: 1, stepX: 2 },
      show: { m: 2, b: 1 },
      predict: [
        pick(
          r`When $\Delta x = 2$, $\Delta y =$`,
          ["$2$", r`That is the change for $\Delta x = 1$. The $x$-values jump by $2$.`],
          ["$3$", r`The $+ 1$ shifts every $y$-value equally, so it does not change the jump.`],
          ["$4$"],
          ["$5$", r`$5$ is the $y$-value at $x = 2$. The jump is measured from $y = 1$.`]
        )
      ]
    },
    {
      prompt: r`Predict the $y$-values of $y = -2x + 3$ at $x = 0, 1, 2$. Then build the line to check.`,
      init: { m: 2, b: 1, stepX: 1 },
      done: (s) => s.m === -2 && s.b === 3,
      solve: { m: -2, b: 3 },
      show: { m: -2, b: 3 },
      predict: [
        pick(
          "The $y$-values are",
          ["$3, 5, 7$", r`The slope is $-2$, so $y$ drops by $2$ for each $+1$ in $x$.`],
          ["$-2, 1, 4$", r`That switches the slope and the $y$-intercept.`],
          ["$0, -2, -4$", r`At $x = 0$, $y$ is the $y$-intercept, $3$.`],
          ["$3, 1, -1$"]
        )
      ]
    },
    {
      prompt: r`On $y = 2x - 1$, the $x$-values jump by $\Delta x = 3$. Predict $\Delta y$, and the slope you get from the table. Then choose $\Delta x = 3$ to check.`,
      init: { m: 2, b: -1, stepX: 1 },
      done: (s) => s.m === 2 && s.b === -1 && s.stepX === 3,
      solve: { m: 2, b: -1, stepX: 3 },
      show: { stepX: 3 },
      predict: [
        pick(
          r`$\Delta y =$`,
          ["$2$", r`That is the change for $\Delta x = 1$. Here $x$ jumps by $3$.`],
          ["$5$", r`$5$ is the $y$-value at $x = 3$. The jump is measured from $y = -1$.`],
          ["$6$"]
        ),
        pick(
          r`$\frac{\Delta y}{\Delta x} =$`,
          ["$2$"],
          ["$3$", r`$3$ is $\Delta x$. Divide $\Delta y$ by it.`],
          ["$6$", r`$6$ is $\Delta y$. Divide it by $\Delta x$. The line's slope has not changed.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom Δy", 10], ["Custom Δx", 2], ["Custom b", -3]]} fn={(dy, dx, b) => (dx === 0 ? "Δx cannot be 0" : `m = ${dy}/${dx} = ${fmt(dy / dx)} → y = ${fmt(dy / dx)}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}`)} />,
  view: ({ s, set, known }) => {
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
              <Txt x={175} y={122 + i * 32} size={13} weight={700} tone={TONE.secondary}>{known ? s.m * x + s.b : "?"}</Txt>
            </g>
          ))}
          <Txt x={130} y={240} size={12} tone="var(--text-muted)">{known ? `Δy / Δx = ${s.m * s.stepX} / ${s.stepX} = ${s.m}` : `Δy / Δx = ? / ${s.stepX}`}</Txt>
          {P.el}
          {known ? <line x1={P.X(-4)} y1={P.Y(s.m * -4 + s.b)} x2={P.X(6)} y2={P.Y(s.m * 6 + s.b)} stroke={TONE.primary} stroke-width={2.5} /> : null}
          {known ? xs.map((x) => (
            <Dot key={x} x={P.X(x)} y={P.Y(s.m * x + s.b)} tone={TONE.secondary} r={5} />
          )) : null}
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
