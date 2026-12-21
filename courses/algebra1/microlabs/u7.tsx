/** Algebra 1 Unit 7 Micro-Labs: U7.M1 (Completing-the-Square Tile Lab) & U7.M2 (Discriminant Root Counter). */
import { Btn, Dot, Stepper, TONE, Try, Txt, defineLab, plane, type DefinedLab } from "./kit.tsx";

const U7_M1 = defineLab<{ step: 0 | 1 | 2 | 3; b: number; rhs: number }>({
  id: "U7.M1",
  skillId: "U7.S2",
  title: "Completing-the-Square Tile Lab",
  missions: [
    { prompt: "Step 1: Click **Split b in Half** to slice the $6x$ bar of $x^2 + 6x = 7$ into two $3x$ strips.", init: { step: 0, b: 6, rhs: 7 }, done: (s) => s.step >= 1, solve: { step: 1 } },
    { prompt: "Step 2: Click **Rotate Half** to wrap one $3x$ strip along the bottom edge of the $x^2$ square.", init: { step: 1, b: 6, rhs: 7 }, done: (s) => s.step >= 2, solve: { step: 2 } },
    { prompt: "Step 3: Click **Drop Missing Corner** to add $(6/2)^2 = 9$ to BOTH sides, completing $(x + 3)^2 = 16$!", init: { step: 2, b: 6, rhs: 7 }, done: (s) => s.step === 3, solve: { step: 3 } }
  ],
  custom: (
    <Try
      inputs={[["Even b", 8], ["RHS c", 9]]}
      fn={(b, c) => `Add (${b}/2)^2 = ${(b / 2) * (b / 2)} to both sides -> (x + ${b / 2})^2 = ${c + (b / 2) * (b / 2)}`}
    />
  ),
  view: ({ s, set }) => {
    const half = s.b / 2;
    const corner = half * half;
    const totalRhs = s.rhs + corner;
    return {
      stage: (
        <g>
          {/* x^2 square */}
          <rect x={80} y={64} width={110} height={110} fill={TONE.primary} fill-opacity={0.18} stroke={TONE.primary} stroke-width={2.5} />
          <Txt x={135} y={124} size={18} weight={700} tone={TONE.primary}>x²</Txt>

          {s.step === 0 ? (
            <g>
              <rect x={190} y={64} width={110} height={110} fill={TONE.secondary} fill-opacity={0.18} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={245} y={124} size={16} weight={700} tone={TONE.secondary}>{`${s.b}x`}</Txt>
            </g>
          ) : s.step === 1 ? (
            <g>
              <rect x={190} y={64} width={55} height={110} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <rect x={252} y={64} width={55} height={110} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} stroke-dasharray="5 3" />
              <Txt x={218} y={124} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <Txt x={280} y={124} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
            </g>
          ) : (
            <g>
              <rect x={190} y={64} width={55} height={110} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={218} y={124} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <rect x={80} y={174} width={110} height={55} fill={TONE.secondary} fill-opacity={0.2} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={135} y={206} size={14} weight={700} tone={TONE.secondary}>{`${half}x`}</Txt>
              <rect
                x={190}
                y={174}
                width={55}
                height={55}
                fill={s.step === 3 ? TONE.error : "none"}
                fill-opacity={s.step === 3 ? 0.22 : 0}
                stroke={TONE.error}
                stroke-width={2.5}
                stroke-dasharray={s.step === 3 ? undefined : "5 3"}
              />
              <Txt x={218} y={206} size={14} weight={700} tone={TONE.error}>{s.step === 3 ? `+${corner}` : "?"}</Txt>
            </g>
          )}

          <Txt x={500} y={96} size={14} weight={700} tone={TONE.axis}>Live Balanced Equation:</Txt>
          <Txt x={500} y={136} size={17} weight={700} tone={TONE.primary}>
            {s.step < 3 ? `x² + ${s.b}x = ${s.rhs}` : `x² + ${s.b}x + ${corner} = ${s.rhs} + ${corner}`}
          </Txt>
          {s.step === 3 ? (
            <Txt x={500} y={180} size={17} weight={700} tone={TONE.secondary}>{`(x + ${half})² = ${totalRhs}`}</Txt>
          ) : (
            <Txt x={500} y={180} size={13} tone="var(--text-muted)">{`Missing corner tile: (${s.b}/2)² = ${corner}`}</Txt>
          )}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.step >= 1} on={() => set({ step: 1 })}>1. Split b in Half</Btn>
          <Btn active={s.step >= 2} on={() => set({ step: 2 })}>2. Rotate Half</Btn>
          <Btn active={s.step === 3} on={() => set({ step: 3 })}>3. Drop Missing Corner (+{corner})</Btn>
        </div>
      ),
      takeaway:
        s.step === 3
          ? `Adding +${corner} to BOTH sides completes the square: (x + ${half})² = ${totalRhs}!`
          : `Split ${s.b}x into two ${half}x strips so the missing corner is (${half})² = ${corner}.`
    };
  }
});

const U7_M2 = defineLab<{ c: number }>({
  id: "U7.M2",
  skillId: "U7.S4",
  title: "Discriminant Root Counter",
  missions: [
    { prompt: "Set $c = 0$ on $y = x^2 - 4x + c$ to confirm $\\Delta = 16 > 0$ crosses the $x$-axis at 2 real roots.", init: { c: 5 }, done: (s) => s.c === 0, solve: { c: 0 } },
    { prompt: "Step $c$ up to $c = 4$ so the parabola kisses the $x$-axis at ONE tangent root ($\\Delta = 0$).", init: { c: 0 }, done: (s) => s.c === 4, solve: { c: 4 } },
    { prompt: "Lift $c$ to $c = 6$ so $\\Delta = -8 < 0$ and the parabola floats above the $x$-axis with 0 real roots.", init: { c: 4 }, done: (s) => s.c === 6, solve: { c: 6 } }
  ],
  custom: (
    <Try
      inputs={[["a", 1], ["b", -4], ["c", 4]]}
      fn={(a, b, c) => {
        const d = b * b - 4 * a * c;
        return `Δ = ${d} → ${d > 0 ? "2 real roots" : d === 0 ? "1 tangent root" : "0 real roots"}`;
      }}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-2, 6, -6, 8, { x: 20, w: 350, h: 300, gx: 1, gy: 2, labels: true });
    const disc = 16 - 4 * s.c;
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const x = -2 + (8 * i) / 50;
      const y = x * x - 4 * x + s.c;
      if (y >= -6.2 && y <= 8.2) pts.push(`${p.X(x)},${p.Y(y)}`);
    }
    const r1 = disc >= 0 ? 2 - Math.sqrt(disc) / 2 : null;
    const r2 = disc >= 0 ? 2 + Math.sqrt(disc) / 2 : null;
    const status = disc > 0 ? "2 Real Roots (Crosses Twice)" : disc === 0 ? "1 Real Root (Tangent Vertex)" : "0 Real Roots (No Crossing)";
    return {
      stage: (
        <g>
          {p.el}
          <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(2)} y={p.Y(s.c - 4)} tone={TONE.secondary} label={`V(2, ${s.c - 4})`} />
          {r1 !== null && r2 !== null ? (
            <g>
              <Dot x={p.X(r1)} y={p.Y(0)} tone={TONE.error} />
              {disc > 0 ? <Dot x={p.X(r2)} y={p.Y(0)} tone={TONE.error} /> : null}
            </g>
          ) : null}
          <Txt x={530} y={82} size={16} weight={700} tone={TONE.primary}>{`y = x² − 4x ${s.c >= 0 ? "+" : "−"} ${Math.abs(s.c)}`}</Txt>
          <Txt x={530} y={128} size={17} weight={700} tone={disc < 0 ? TONE.error : TONE.secondary}>{`Δ = (−4)² − 4(1)(${s.c}) = ${disc}`}</Txt>
          <Txt x={530} y={176} size={14} weight={700} tone={disc < 0 ? TONE.error : TONE.primary}>{status}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Vertical shift c" value={s.c} min={-2} max={6} on={(c) => set({ c })} />
          <Btn on={() => set({ c: 0 })}>c = 0 (Δ &gt; 0)</Btn>
          <Btn on={() => set({ c: 4 })}>c = 4 (Δ = 0)</Btn>
          <Btn on={() => set({ c: 6 })}>c = 6 (Δ &lt; 0)</Btn>
        </div>
      ),
      takeaway: `At c = ${s.c}, Δ = ${disc}: ${status}.`
    };
  }
});

export const U7_LABS: DefinedLab[] = [U7_M1, U7_M2];
