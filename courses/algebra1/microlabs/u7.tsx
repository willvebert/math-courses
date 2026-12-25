/** Algebra 1 Unit 7 Micro-Labs: U7.M1 (Completing-the-Square Tile Lab) & U7.M2 (Discriminant Root Counter). */
import { Btn, ControlRows, Dot, Panel, Stepper, TONE, Try, Txt, defineLab, fmt, plane, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U7_M1 = defineLab<{ step: 0 | 1 | 2 | 3; b: number; rhs: number }>({
  id: "U7.M1",
  skillId: "U7.S2",
  title: "Completing-the-Square Tile Lab",
  missions: [
    {
      prompt: r`To complete the square for $x^2 + 6x = 7$, the $6x$ bar is split into two equal strips. Predict the area of each strip. Then split it to check.`,
      init: { step: 0, b: 6, rhs: 7 },
      done: (s) => s.step >= 1,
      solve: { step: 1 },
      predict: [
        pick(
          "Each strip is",
          ["$2x$", r`That makes three strips. Two equal strips share $6x$.`],
          ["$3x$"],
          ["$6x$", r`Two strips of $6x$ would make $12x$.`],
          ["$3$", r`Each strip is $3$ wide and $x$ long, so its area still has an $x$.`]
        )
      ]
    },
    {
      prompt: r`One $3x$ strip now wraps along the bottom of the $x^2$ square. Predict the size of the missing corner. Then rotate the strip to check.`,
      init: { step: 1, b: 6, rhs: 7 },
      done: (s) => s.step >= 2,
      solve: { step: 2 },
      predict: [
        pick(
          "The missing corner is",
          ["$3$ by $3$"],
          ["$3$ by $x$", r`That is the size of a whole strip. The corner is only as wide as each strip.`],
          ["$6$ by $6$", r`Each strip is half of the $6$, so the corner is $3$ on each side.`]
        )
      ]
    },
    {
      prompt: r`Predict the number that fills the corner, and the equation you get after adding it to BOTH sides of $x^2 + 6x = 7$. Then drop in the corner to check.`,
      init: { step: 2, b: 6, rhs: 7 },
      done: (s) => s.step === 3,
      solve: { step: 3 },
      predict: [
        pick(
          "The corner is",
          ["$3$", r`$3$ is the side of the corner. Its area is $3 \cdot 3$.`],
          ["$6$", r`The corner's area is $3 \cdot 3$, not $3 + 3$.`],
          ["$9$"],
          ["$36$", r`That squares all of $6$. Take half first, then square.`]
        ),
        pick(
          "The equation becomes",
          ["$(x + 3)^2 = 7$", r`The corner is added to both sides, so the right side grows too.`],
          ["$(x + 9)^2 = 16$", r`The side of the full square is $x + 3$. $9$ is the area of the corner.`],
          ["$(x + 6)^2 = 43$", r`Half of $6$ goes in the binomial, and half of $6$ is what gets squared.`],
          ["$(x + 3)^2 = 16$"]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Even b", 10], ["RHS c", 11]]}
      fn={(b, c) => `Add (${b}/2)² = ${(b / 2) * (b / 2)} to both sides → (x + ${b / 2})² = ${c + (b / 2) * (b / 2)}`}
    />
  ),
  view: ({ s, set, known }) => {
    const half = s.b / 2;
    const corner = half * half;
    const totalRhs = s.rhs + corner;
    return {
      stage: (
        <g>
          {/* Side length labels */}
          <Txt x={135} y={54} size={13} weight={700} tone={TONE.axis}>x</Txt>
          <Txt x={64} y={126} size={13} weight={700} tone={TONE.axis}>x</Txt>
          {s.step === 0 ? <Txt x={245} y={54} size={13} weight={700} tone={TONE.secondary}>{String(s.b)}</Txt> : null}
          {s.step >= 1 ? <Txt x={218} y={54} size={13} weight={700} tone={TONE.secondary}>{String(half)}</Txt> : null}
          {known && s.step >= 2 ? <Txt x={64} y={208} size={13} weight={700} tone={TONE.secondary}>{String(half)}</Txt> : null}

          {/* x^2 square */}
          <rect x={80} y={66} width={110} height={110} fill={TONE.primary} fill-opacity={0.16} stroke={TONE.primary} stroke-width={2.5} />
          <Txt x={135} y={126} size={18} weight={700} tone={TONE.primary}>x²</Txt>

          {s.step === 0 ? (
            <g>
              <rect x={190} y={66} width={110} height={110} fill={TONE.secondary} fill-opacity={0.16} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={245} y={126} size={16} weight={700} tone={TONE.secondary}>{`${s.b}x`}</Txt>
            </g>
          ) : s.step === 1 ? (
            <g>
              <rect x={190} y={66} width={55} height={110} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <rect x={252} y={66} width={55} height={110} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} stroke-dasharray="5 3" />
              <Txt x={218} y={126} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <Txt x={280} y={126} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
            </g>
          ) : (
            <g>
              <rect x={190} y={66} width={55} height={110} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={218} y={126} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <rect x={80} y={176} width={110} height={55} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={135} y={208} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <rect
                x={190}
                y={176}
                width={55}
                height={55}
                fill={s.step === 3 ? TONE.error : "none"}
                fill-opacity={s.step === 3 ? 0.2 : 0}
                stroke={TONE.error}
                stroke-width={2.5}
                stroke-dasharray={s.step === 3 ? undefined : "5 3"}
              />
              <Txt x={218} y={208} size={15} weight={700} tone={TONE.error}>{s.step === 3 ? `+${corner}` : "?"}</Txt>
              {s.step === 3 ? (
                <Txt x={162} y={260} size={13} weight={700} tone={TONE.primary}>{`Full Square: (x + ${half}) × (x + ${half})`}</Txt>
              ) : null}
            </g>
          )}

          <Panel x={356} y={40} w={308} h={226} active={s.step === 3} tone={TONE.secondary}>
            <Txt x={510} y={74} size={12} weight={700} tone="var(--text-muted)">LIVE BALANCED EQUATION</Txt>
            <Txt x={510} y={114} size={16.5} weight={700} tone={TONE.primary}>
              {s.step < 3 ? `x² + ${s.b}x = ${s.rhs}` : `x² + ${s.b}x + ${corner} = ${s.rhs} + ${corner}`}
            </Txt>
            <line x1={380} y1={138} x2={640} y2={138} stroke={TONE.grid} />
            {s.step === 3 ? (
              <>
                <Txt x={510} y={176} size={18} weight={700} tone={TONE.secondary}>{`(x + ${half})² = ${totalRhs}`}</Txt>
                <Txt x={510} y={210} size={13} tone="var(--text-muted)">{`x + ${half} = ±${Math.sqrt(totalRhs)}  →  x = 1, −7`}</Txt>
              </>
            ) : (
              <>
                <Txt x={510} y={174} size={13.5} tone="var(--text-muted)">Missing corner tile: ?</Txt>
                {known ? <Txt x={510} y={206} size={12.5} tone="var(--text-muted)">Add to BOTH sides to balance.</Txt> : null}
              </>
            )}
          </Panel>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.step >= 1} on={() => set({ step: 1 })}>1. Split b in Half</Btn>
          <Btn active={s.step >= 2} on={() => set({ step: 2 })}>2. Rotate Half</Btn>
          <Btn active={s.step === 3} on={() => set({ step: 3 })}>3. Drop Missing Corner</Btn>
        </div>
      ),
      takeaway:
        s.step === 3
          ? r`Adding $+${corner}$ to BOTH sides completes the square: $(x + ${half})^2 = ${totalRhs}$.`
          : s.step === 2
            ? r`The corner is $${half}$ wide and $${half}$ tall. Fill it to complete the square.`
            : s.step === 1
              ? r`$${s.b}x$ splits into two $${half}x$ strips, each $${half}$ wide.`
              : r`Split the $${s.b}x$ bar in half to begin.`
    };
  }
});

const U7_M2 = defineLab<{ c: number }>({
  id: "U7.M2",
  skillId: "U7.S4",
  title: "Discriminant Root Counter",
  missions: [
    {
      prompt: r`Predict the discriminant $\Delta$ of $y = x^2 - 4x$ and its number of real roots. Then set $c = 0$ to check.`,
      init: { c: 5 },
      done: (s) => s.c === 0,
      solve: { c: 0 },
      show: { c: 0 },
      predict: [
        pick(
          r`$\Delta =$`,
          ["$-16$", r`$(-4)^2$ is $+16$.`],
          ["$0$", r`$c = 0$ makes $4ac = 0$, but $b^2$ is still there.`],
          ["$12$", r`Here $c = 0$, so $4ac = 4(1)(0) = 0$, not $4$.`],
          ["$16$"]
        ),
        pick(
          "Real roots:",
          ["$0$", r`$\Delta$ is positive, so the parabola crosses the $x$-axis.`],
          ["$1$", r`One tangent root needs $\Delta = 0$.`],
          ["$2$"]
        )
      ]
    },
    {
      prompt: r`Predict the value of $c$ that gives $y = x^2 - 4x + c$ exactly ONE real root, where the parabola is tangent to the $x$-axis. Then set $c$ to check.`,
      init: { c: 0 },
      done: (s) => s.c === 4,
      solve: { c: 4 },
      predict: [
        pick(
          "$c =$",
          ["$-4$", r`Then $\Delta = 16 + 16 = 32$. You need $\Delta = 0$.`],
          ["$2$", r`Then $\Delta = 16 - 8 = 8$. You need $\Delta = 0$.`],
          ["$4$"],
          ["$16$", r`$4ac$ must equal $16$, so $4c = 16$.`]
        )
      ]
    },
    {
      prompt: r`For $y = x^2 - 4x + 6$, predict whether $\Delta$ is positive, zero or negative, and the number of real roots. Then set $c = 6$ to check.`,
      init: { c: 4 },
      done: (s) => s.c === 6,
      solve: { c: 6 },
      show: { c: 6 },
      predict: [
        pick(
          r`$\Delta$ is`,
          ["positive", r`$\Delta = 16 - 24$, because $4ac = 4(1)(6) = 24$.`],
          ["zero", r`$\Delta = 0$ needs $4ac = 16$. Here $4ac = 24$.`],
          ["negative"]
        ),
        pick(
          "Real roots:",
          ["$0$"],
          ["$1$", r`One tangent root needs $\Delta = 0$.`],
          ["$2$", r`Two real roots need $\Delta > 0$.`]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["a", 1], ["b", -5], ["c", 3]]}
      fn={(a, b, c) => {
        const d = b * b - 4 * a * c;
        return `Δ = ${d} → ${d > 0 ? "2 real roots" : d === 0 ? "1 tangent root" : "0 real roots"}`;
      }}
    />
  ),
  view: ({ s, set, m, known }) => {
    const p = plane(-2, 6, -6, 8, { x: 10, w: 364, h: 304, gx: 1, gy: 2, labels: true });
    const disc = 16 - 4 * s.c;
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -2 + (8 * i) / 60;
      const y = x * x - 4 * x + s.c;
      pts.push(`${p.X(x)},${p.Y(Math.max(-10, Math.min(12, y)))}`);
    }
    const r1 = disc >= 0 ? 2 - Math.sqrt(disc) / 2 : null;
    const r2 = disc >= 0 ? 2 + Math.sqrt(disc) / 2 : null;
    const status = disc > 0 ? "2 Real Roots (Crosses Twice)" : disc === 0 ? "1 Real Root (Tangent Vertex)" : "0 Real Roots (No Crossing)";
    const vy = s.c - 4;
    return {
      stage: (
        <g>
          {p.el}
          {known ? <g clip-path={`url(#${p.clipId})`}>
            <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          </g> : null}
          {known ? <Dot
            x={p.X(2)}
            y={p.Y(vy)}
            tone={TONE.secondary}
            r={6}
            label={`V(2, ${vy < 0 ? `−${-vy}` : vy})`}
            dx={0}
            dy={vy === 0 ? 38 : 20}
            anchor="middle"
          /> : null}
          {known && r1 !== null && r2 !== null ? (
            <g>
              <Dot x={p.X(r1)} y={p.Y(0)} tone={TONE.error} r={6} label={disc > 0 ? `x = ${fmt(r1)}` : "x = 2"} dx={disc > 0 ? -10 : 0} dy={-12} anchor={disc > 0 ? "end" : "middle"} />
              {disc > 0 ? <Dot x={p.X(r2)} y={p.Y(0)} tone={TONE.error} r={6} label={`x = ${fmt(r2)}`} dx={10} dy={-12} anchor="start" /> : null}
            </g>
          ) : null}

          <Panel x={388} y={24} w={280} h={256} active={known && disc === 0} tone={TONE.secondary}>
            <Txt x={528} y={56} size={12} weight={700} tone="var(--text-muted)">QUADRATIC EQUATION</Txt>
            <Txt x={528} y={86} size={16} weight={700} tone={TONE.primary}>{!known && m === 1 ? "y = x² − 4x + c" : `y = x² − 4x ${s.c >= 0 ? "+" : "−"} ${Math.abs(s.c)}`}</Txt>
            <line x1={410} y1={108} x2={646} y2={108} stroke={TONE.grid} />

            <Txt x={528} y={136} size={12} weight={700} tone="var(--text-muted)">DISCRIMINANT Δ = b² − 4ac</Txt>
            <Txt x={528} y={168} size={17} weight={700} tone={known && disc < 0 ? TONE.error : TONE.secondary}>
              {!known ? "Δ = ?" : `Δ = (−4)² − 4(1)(${s.c < 0 ? `−${-s.c}` : s.c}) = ${disc < 0 ? `−${-disc}` : disc}`}
            </Txt>
            <line x1={410} y1={190} x2={646} y2={190} stroke={TONE.grid} />

            {known ? <Txt x={528} y={224} size={14} weight={700} tone={disc < 0 ? TONE.error : TONE.primary}>{status}</Txt> : null}
            {known ? <Txt x={528} y={252} size={12} tone="var(--text-muted)">
              {disc > 0 ? "Δ > 0 → 2 x-intercepts" : disc === 0 ? "Δ = 0 → tangent vertex" : "Δ < 0 → floats above x-axis"}
            </Txt> : null}
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="Vertical shift c" value={s.c} min={-2} max={6} on={(c) => set({ c })} />
          </div>

        </ControlRows>
      ),
      takeaway: r`At $c = ${s.c}$, $\Delta = ${disc}$: **${status}**.`
    };
  }
});

export const U7_LABS: DefinedLab[] = [U7_M1, U7_M2];
