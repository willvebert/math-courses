/** Algebra 1 Unit 1 Micro-Labs: U1.M1 (Point-Slope Pivoting Line) & U1.M2 (Absolute-Value Distance Bar). */
import {
  Btn,
  ControlRows,
  Dot,
  NumberLineBase,
  Panel,
  Stepper,
  TONE,
  Try,
  Txt,
  defineLab,
  linearLatex,
  linearSvg,
  plane,
  rat,
  ratLatex,
  ratText,
  pick,
  type DefinedLab
} from "./kit.tsx";

const r = String.raw;

const SLOPE_CHIPS = [
  { label: "−3", num: -3, den: 1 },
  { label: "−2", num: -2, den: 1 },
  { label: "−1/2", num: -1, den: 2 },
  { label: "1/2", num: 1, den: 2 },
  { label: "2/3", num: 2, den: 3 },
  { label: "2", num: 2, den: 1 },
  { label: "3", num: 3, den: 1 }
] as const;

const U1_M1 = defineLab<{ x1: number; y1: number; mIdx: number }>({
  id: "U1.M1",
  skillId: "U1.S1",
  title: "Point-Slope Pivoting Line",
  missions: [
    {
      prompt: r`A line passes through $(-4, 2)$ with slope $\frac{1}{2}$. Predict its point-slope equation. Then set the anchor and slope to check.`,
      init: { x1: 1, y1: 2, mIdx: 5 },
      done: (s) => s.x1 === -4 && s.y1 === 2 && s.mIdx === 3,
      solve: { x1: -4, y1: 2, mIdx: 3 },
      show: { x1: -4, mIdx: 3 },
      predict: [
        pick(
          "The equation is",
          [r`$y - 2 = \frac{1}{2}(x + 4)$`],
          [r`$y - 2 = \frac{1}{2}(x - 4)$`, r`The form subtracts $x_1$, and $x - (-4) = x + 4$.`],
          [r`$y + 2 = \frac{1}{2}(x + 4)$`, r`The form subtracts $y_1$, and $y_1 = 2$ is positive.`],
          [r`$y + 2 = \frac{1}{2}(x - 4)$`, r`Both signs are reversed. The form subtracts $x_1$ and $y_1$.`]
        )
      ]
    },
    {
      prompt: r`A line passes through $(-3, -1)$ with slope $\frac{2}{3}$. Predict its $y$-intercept $b$. Then set the anchor and slope to check.`,
      init: { x1: -3, y1: 2, mIdx: 3 },
      done: (s) => s.x1 === -3 && s.y1 === -1 && s.mIdx === 4,
      solve: { x1: -3, y1: -1, mIdx: 4 },
      show: { y1: -1, mIdx: 4 },
      predict: [
        pick(
          "$b =$",
          ["$-3$", r`Moving right from $x = -3$ to $x = 0$ makes this line rise $2$, not fall $2$.`],
          ["$-1$", r`That is the height at $x = -3$. The line still rises on the way to $x = 0$.`],
          ["$1$"],
          ["$2$", r`$2$ is the rise from $x = -3$ to $x = 0$. Start from the height $-1$.`]
        )
      ]
    },
    {
      prompt: r`A line passes through $(2, -2)$ with slope $-2$. Predict its point-slope form and its slope-intercept form. Then set the anchor and slope to verify both.`,
      init: { x1: 2, y1: 1, mIdx: 5 },
      done: (s) => s.x1 === 2 && s.y1 === -2 && s.mIdx === 1,
      solve: { x1: 2, y1: -2, mIdx: 1 },
      show: { y1: -2, mIdx: 1 },
      predict: [
        pick(
          "Point-slope form:",
          ["$y - 2 = -2(x - 2)$", r`The form subtracts $y_1$, and $y - (-2) = y + 2$.`],
          ["$y + 2 = -2(x - 2)$"],
          ["$y + 2 = -2(x + 2)$", r`The form subtracts $x_1$, and $x_1 = 2$ is positive.`]
        ),
        pick(
          "Slope-intercept form:",
          ["$y = -2x - 6$", r`$-2$ times $-2$ is $+4$, so the constant is $4 - 2$.`],
          ["$y = -2x - 2$", r`$-2$ is the height at $x = 2$, not at $x = 0$.`],
          ["$y = -2x + 6$", r`After distributing, subtract $2$ from both sides: $4 - 2$.`],
          ["$y = -2x + 2$"]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Anchor x1", 3], ["Anchor y1", 4], ["Rise", 1], ["Run", 3]]}
      fn={(x1, y1, rise, run) => {
        if (run === 0) return "Run cannot be 0 (vertical line x = " + x1 + ")";
        const m = rat(rise, run);
        const b = rat(y1).sub(m.mul(rat(x1)));
        return linearSvg(m, b);
      }}
    />
  ),
  view: ({ s, set, known }) => {
    const p = plane(-7, 7, -7, 7, { x: 10, w: 374, h: 304, gx: 2, gy: 2, labels: true });
    const chip = SLOPE_CHIPS[s.mIdx]!;
    const mRat = rat(chip.num, chip.den);
    const bRat = rat(s.y1).sub(mRat.mul(rat(s.x1)));
    const mVal = mRat.toNumber();
    const bVal = bRat.toNumber();

    const xPartSvg = s.x1 === 0 ? "x" : s.x1 > 0 ? `x − ${s.x1}` : `x + ${-s.x1}`;
    const yPartSvg = s.y1 === 0 ? "y" : s.y1 > 0 ? `y − ${s.y1}` : `y + ${-s.y1}`;
    const xPartLat = s.x1 === 0 ? "x" : s.x1 > 0 ? `x - ${s.x1}` : `x + ${-s.x1}`;
    const yPartLat = s.y1 === 0 ? "y" : s.y1 > 0 ? `y - ${s.y1}` : `y + ${-s.y1}`;

    const psSvg = s.x1 === 0 ? `${yPartSvg} = ${mRat.isInteger() ? ratText(mRat) : `(${ratText(mRat)})`}x` : `${yPartSvg} = ${ratText(mRat)}(${xPartSvg})`;
    const psLat = s.x1 === 0 ? `${yPartLat} = ${ratLatex(mRat)}x` : `${yPartLat} = ${ratLatex(mRat)}(${xPartLat})`;
    const siSvg = linearSvg(mRat, bRat);
    const siLat = linearLatex(mRat, bRat);

    // Rise/run helper point from anchor (keep inside grid when possible)
    const dir = s.x1 + chip.den <= 6 && Math.abs(s.y1 + chip.num) <= 6 ? 1 : -1;
    const rx2 = s.x1 + dir * chip.den;
    const ry2 = s.y1 + dir * chip.num;

    // Position anchor label AWAY from the line slope so it never collides with the plotted line.
    const anchorOnLeft = mVal > 0 ? s.x1 > -4 : s.x1 > 4;
    const anchorDx = anchorOnLeft ? -11 : 11;
    const anchorAnchor: "start" | "end" = anchorOnLeft ? "end" : "start";
    const anchorDy = s.y1 >= 5 ? 16 : -10;

    // Position y-intercept label on the OPPOSITE side of the y-axis from the anchor point.
    const showSeparateB = s.x1 !== 0 && Math.abs(bVal) <= 6.8;
    const bOnLeft = s.x1 > 0;
    const bDy = Math.abs(s.x1) <= 2 && Math.abs(bVal - s.y1) <= 2 ? (bVal < s.y1 ? 16 : -12) : 5;

    return {
      stage: (
        <g>
          {p.el}
          {known ? <g clip-path={`url(#${p.clipId})`}>
            <line x1={p.X(-7)} y1={p.Y(mVal * -7 + bVal)} x2={p.X(7)} y2={p.Y(mVal * 7 + bVal)} stroke={TONE.primary} stroke-width={3} />
            {/* Dashed rise/run triangle */}
            <line x1={p.X(s.x1)} y1={p.Y(s.y1)} x2={p.X(rx2)} y2={p.Y(s.y1)} stroke={TONE.secondary} stroke-width={2} stroke-dasharray="4 3" />
            <line x1={p.X(rx2)} y1={p.Y(s.y1)} x2={p.X(rx2)} y2={p.Y(ry2)} stroke={TONE.secondary} stroke-width={2} stroke-dasharray="4 3" />
          </g> : null}
          {known && showSeparateB ? (
            <Dot
              x={p.X(0)}
              y={p.Y(bVal)}
              tone={TONE.error}
              r={5}
              label={`b = ${ratText(bRat)}`}
              dx={bOnLeft ? -10 : 10}
              dy={bDy}
              anchor={bOnLeft ? "end" : "start"}
            />
          ) : null}
          <Dot
            x={p.X(s.x1)}
            y={p.Y(s.y1)}
            tone={TONE.secondary}
            r={6.5}
            label={`(${s.x1 < 0 ? `−${-s.x1}` : s.x1}, ${s.y1 < 0 ? `−${-s.y1}` : s.y1})`}
            dx={anchorDx}
            dy={anchorDy}
            anchor={anchorAnchor}
          />

          <Panel x={398} y={24} w={270} h={256}>
            <Txt x={533} y={56} size={12} weight={700} tone="var(--text-muted)">POINT-SLOPE FORM</Txt>
            <Txt x={533} y={84} size={16} weight={700} tone={TONE.secondary}>{known ? psSvg : "?"}</Txt>
            <line x1={420} y1={104} x2={646} y2={104} stroke={TONE.grid} />

            <Txt x={533} y={132} size={12} weight={700} tone="var(--text-muted)">SLOPE-INTERCEPT FORM</Txt>
            <Txt x={533} y={160} size={16} weight={700} tone={TONE.primary}>{known ? siSvg : "?"}</Txt>
            <line x1={420} y1={180} x2={646} y2={180} stroke={TONE.grid} />

            <Txt x={533} y={208} size={13} tone="var(--text-muted)">{!known ? `Slope m = ${chip.label}` : `Rise = ${chip.num < 0 ? `−${-chip.num}` : `+${chip.num}`},  Run = +${chip.den}`}</Txt>
            <Txt x={533} y={232} size={13} weight={700} tone={TONE.error}>{known ? `Exact y-intercept: (0, ${ratText(bRat)})` : "y-intercept: ?"}</Txt>
            {known && (s.x1 < 0 || s.y1 < 0) ? (
              <Txt x={533} y={258} size={11.5} weight={700} tone={TONE.secondary}>
                {s.x1 < 0 ? `Sign flip: x − (−${-s.x1}) = x + ${-s.x1}` : `Sign flip: y − (−${-s.y1}) = y + ${-s.y1}`}
              </Txt>
            ) : null}
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="x₁" value={s.x1} min={-6} max={6} on={(x1) => set({ x1 })} />
            <Stepper label="y₁" value={s.y1} min={-6} max={6} on={(y1) => set({ y1 })} />
          </div>
          <div class="row-wrap">
            {SLOPE_CHIPS.map((c, idx) => (
              <Btn key={c.label} active={s.mIdx === idx} on={() => set({ mIdx: idx })}>{`m = ${c.label}`}</Btn>
            ))}
          </div>
        </ControlRows>
      ),
      takeaway: r`$${psLat}$ expands to $${siLat}$ (exact $y$-intercept $b = ${ratLatex(bRat)}$).`
    };
  }
});

const U1_M2 = defineLab<{ c: number; d: number }>({
  id: "U1.M2",
  skillId: "U1.S6",
  title: "Absolute-Value Distance Bar",
  missions: [
    {
      prompt: r`Predict the solutions of $|x - 2| = 5$. Then set the center and the distance to check.`,
      init: { c: 0, d: 3 },
      done: (s) => s.c === 2 && s.d === 5,
      solve: { c: 2, d: 5 },
      show: { c: 2, d: 5 },
      predict: [
        pick(
          "The solutions are",
          ["$x = 7$ only", r`$x$ can also be $5$ units to the left of the center.`],
          ["$x = -3$ and $x = 7$"],
          ["$x = -7$ and $x = 3$", r`That centers the distance at $-2$. The center of $|x - 2|$ is $2$.`],
          ["$x = -7$ and $x = 7$", r`The solutions are balanced around the center, $2$, not around $0$.`]
        )
      ]
    },
    {
      prompt: r`Predict the solutions of $|x + 3| = 0$. Then set the center and the distance to check.`,
      init: { c: -3, d: 4 },
      done: (s) => s.c === -3 && s.d === 0,
      solve: { c: -3, d: 0 },
      show: { d: 0 },
      predict: [
        pick(
          "The solutions are",
          ["$x = 3$ only", r`$3 + 3 = 6$, not $0$. The center makes the inside of the bars $0$.`],
          ["$x = -3$ and $x = 3$", r`A distance of $0$ leaves nothing to step left or right.`],
          ["$x = -3$ only"],
          ["No solution", r`A distance can be $0$. That happens exactly at the center.`]
        )
      ]
    },
    {
      prompt: r`Predict the solutions of $|x - 1| = -2$. Then set the distance to $-2$ to check.`,
      init: { c: 1, d: 2 },
      done: (s) => s.c === 1 && s.d === -2,
      solve: { c: 1, d: -2 },
      show: { d: -2 },
      predict: [
        pick(
          "The solutions are",
          ["$x = -1$ only", r`Test it: $|-1 - 1| = 2$, not $-2$.`],
          ["$x = -1$ and $x = 3$", r`Those solve $|x - 1| = 2$. A distance cannot equal $-2$.`],
          ["No solution"]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Center c", 3], ["Distance d", 4]]}
      fn={(c, d) => (d < 0 ? "NO_SOLUTION (distance < 0)" : d === 0 ? `Single root: x = ${c}` : `Two roots: x = ${c - d} and x = ${c + d}`)}
    />
  ),
  view: ({ s, set, known }) => {
    const X = (v: number) => 50 + ((v + 12) / 24) * 580;
    const eqSvg = s.c === 0 ? `|x| = ${s.d}` : s.c > 0 ? `|x − ${s.c}| = ${s.d}` : `|x + ${-s.c}| = ${s.d}`;
    const eqLat = s.c === 0 ? `|x| = ${s.d}` : s.c > 0 ? `|x - ${s.c}| = ${s.d}` : `|x + ${-s.c}| = ${s.d}`;
    const leftVal = s.c - s.d;
    const rightVal = s.c + s.d;
    const closeTogether = s.d <= 2;
    return {
      stage: (
        <g>
          <Panel x={150} y={18} w={380} h={74} active={known && s.d < 0} tone={TONE.error}>
            <Txt x={340} y={48} size={18} weight={700} tone={known && s.d < 0 ? TONE.error : TONE.primary}>{eqSvg}</Txt>
            <Txt x={340} y={76} size={13} weight={700} tone={known && s.d < 0 ? TONE.error : TONE.secondary}>
              {!known
                ? "Which x-values make this true?"
                : s.d > 0
                ? `2 Solutions: x = ${leftVal < 0 ? `−${-leftVal}` : leftVal}  and  x = ${rightVal < 0 ? `−${-rightVal}` : rightVal}`
                : s.d === 0
                  ? `1 Solution: distance 0 lands directly on x = ${s.c < 0 ? `−${-s.c}` : s.c}`
                  : `NO SOLUTION — distance can never be negative (${s.d})!`}
            </Txt>
          </Panel>

          <NumberLineBase min={-12} max={12} step={2} y={204} />
          {known ? <Dot x={X(s.c)} y={204} tone={TONE.axis} r={5} label={`center ${s.c < 0 ? `−${-s.c}` : s.c}`} dx={0} dy={52} anchor="middle" /> : null}
          {!known ? null : s.d > 0 ? (
            <g>
              <line x1={X(Math.max(-12, leftVal))} y1={144} x2={X(s.c)} y2={144} stroke={TONE.secondary} stroke-width={3.5} stroke-dasharray="6 3" />
              <line x1={X(s.c)} y1={144} x2={X(Math.min(12, rightVal))} y2={144} stroke={TONE.primary} stroke-width={3.5} />
              <line x1={X(s.c)} y1={134} x2={X(s.c)} y2={204} stroke={TONE.grid} stroke-dasharray="3 3" />
              <Txt x={(X(Math.max(-12, leftVal)) + X(s.c)) / 2} y={132} size={12} weight={700} tone={TONE.secondary}>{`−${s.d}`}</Txt>
              <Txt x={(X(s.c) + X(Math.min(12, rightVal))) / 2} y={132} size={12} weight={700} tone={TONE.primary}>{`+${s.d}`}</Txt>
              <Dot
                x={X(Math.max(-12, leftVal))}
                y={204}
                tone={TONE.secondary}
                label={`x = ${leftVal < 0 ? `−${-leftVal}` : leftVal}`}
                dx={closeTogether ? -10 : 0}
                dy={-18}
                anchor={closeTogether ? "end" : "middle"}
              />
              <Dot
                x={X(Math.min(12, rightVal))}
                y={204}
                tone={TONE.primary}
                label={`x = ${rightVal < 0 ? `−${-rightVal}` : rightVal}`}
                dx={closeTogether ? 10 : 0}
                dy={-18}
                anchor={closeTogether ? "start" : "middle"}
              />
            </g>
          ) : s.d === 0 ? (
            <Dot x={X(s.c)} y={204} tone={TONE.primary} r={7.5} label={`only x = ${s.c < 0 ? `−${-s.c}` : s.c}`} dx={0} dy={-20} anchor="middle" />
          ) : null}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Center c" value={s.c} min={-6} max={6} on={(c) => set({ c })} />
          <Stepper label="Distance d" value={s.d} min={-2} max={6} on={(d) => set({ d })} />
        </div>
      ),
      takeaway:
        s.d < 0
          ? r`$${eqLat}$ has **No Solution** because absolute value measures unsigned distance ($\ge 0$).`
          : s.d === 0
            ? r`$${eqLat}$ has exactly one solution: $x = ${s.c}$.`
            : r`$${eqLat}$ steps $${s.d}$ units left and right of $${s.c}$: $x = ${leftVal}$ and $x = ${rightVal}$.`
    };
  }
});

export const U1_LABS: DefinedLab[] = [U1_M1, U1_M2];
