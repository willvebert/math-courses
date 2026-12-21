/** Algebra 1 Unit 2 Micro-Labs: U2.M1 (Systems Intersection Explorer) & U2.M2 (Feasible Region Shader). */
import { Btn, Dot, Stepper, TONE, Try, Txt, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U2_M1 = defineLab<{ m1: number; b1: number; m2: number; b2: number }>({
  id: "U2.M1",
  skillId: "U2.S1",
  title: "Systems Intersection Explorer",
  missions: [
    { prompt: r`Set Line 1 to $y = 2x - 1$ and Line 2 to $y = -x + 5$ to lock onto the single intersection $(2, 3)$.`, init: { m1: 2, b1: 1, m2: -1, b2: 5 }, done: (s) => s.m1 === 2 && s.b1 === -1 && s.m2 === -1 && s.b2 === 5, solve: { m1: 2, b1: -1, m2: -1, b2: 5 } },
    { prompt: r`Make both lines parallel with slope $m = 2$ and different $y$-intercepts ($b_1 = -2, b_2 = 3$) to produce No Solution.`, init: { m1: 2, b1: -2, m2: 1, b2: 3 }, done: (s) => s.m1 === 2 && s.m2 === 2 && s.b1 === -2 && s.b2 === 3, solve: { m1: 2, b1: -2, m2: 2, b2: 3 } },
    { prompt: r`Match both slope and intercept ($m_1 = m_2 = -1, b_1 = b_2 = 2$) to see Infinitely Many Solutions (coincident lines).`, init: { m1: -1, b1: 2, m2: -1, b2: -2 }, done: (s) => s.m1 === -1 && s.m2 === -1 && s.b1 === 2 && s.b2 === 2, solve: { m1: -1, b1: 2, m2: -1, b2: 2 } }
  ],
  custom: (
    <Try
      inputs={[["Slope m1", 2], ["Int b1", -1], ["Slope m2", -1], ["Int b2", 5]]}
      fn={(m1, b1, m2, b2) =>
        m1 === m2
          ? b1 === b2
            ? "INFINITE (coincident lines)"
            : "NO_SOLUTION (parallel lines)"
          : `Intersection: (${fmt((b2 - b1) / (m1 - m2))}, ${fmt(m1 * ((b2 - b1) / (m1 - m2)) + b1)})`
      }
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-8, 8, -8, 8, { x: 20, w: 340, h: 300, gx: 2, gy: 2, labels: true });
    const parallel = s.m1 === s.m2 && s.b1 !== s.b2;
    const coin = s.m1 === s.m2 && s.b1 === s.b2;
    const xi = s.m1 !== s.m2 ? (s.b2 - s.b1) / (s.m1 - s.m2) : 0;
    const yi = s.m1 * xi + s.b1;
    const clampY = (x: number, m: number, b: number) => Math.max(-8, Math.min(8, m * x + b));
    return {
      stage: (
        <g>
          {p.el}
          <line x1={p.X(-8)} y1={p.Y(clampY(-8, s.m1, s.b1))} x2={p.X(8)} y2={p.Y(clampY(8, s.m1, s.b1))} stroke={TONE.primary} stroke-width={3} />
          <line x1={p.X(-8)} y1={p.Y(clampY(-8, s.m2, s.b2))} x2={p.X(8)} y2={p.Y(clampY(8, s.m2, s.b2))} stroke={TONE.secondary} stroke-width={3} stroke-dasharray={coin ? "8 5" : undefined} />
          {!parallel && !coin && Math.abs(xi) <= 8 && Math.abs(yi) <= 8 ? (
            <Dot x={p.X(xi)} y={p.Y(yi)} tone={TONE.error} label={`(${fmt(xi)}, ${fmt(yi)})`} />
          ) : null}
          <Txt x={520} y={84} size={14} weight={700} tone={TONE.primary}>{`L1: y = ${s.m1}x ${s.b1 >= 0 ? "+" : "-"} ${Math.abs(s.b1)}`}</Txt>
          <Txt x={520} y={114} size={14} weight={700} tone={TONE.secondary}>{`L2: y = ${s.m2}x ${s.b2 >= 0 ? "+" : "-"} ${Math.abs(s.b2)}`}</Txt>
          <Txt x={520} y={168} size={15} weight={700} tone={parallel ? TONE.error : TONE.primary}>
            {coin ? "∞ Solutions (Same Line)" : parallel ? "0 Solutions (Parallel)" : `1 Solution: (${fmt(xi)}, ${fmt(yi)})`}
          </Txt>
          {!parallel && !coin ? (
            <Txt x={520} y={206} size={12} tone="var(--text-muted)">{`Check L1 & L2: y = ${fmt(yi)} matches both!`}</Txt>
          ) : null}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="m₁" value={s.m1} min={-3} max={3} on={(m1) => set({ m1 })} />
          <Stepper label="b₁" value={s.b1} min={-5} max={5} on={(b1) => set({ b1 })} />
          <Stepper label="m₂" value={s.m2} min={-3} max={3} on={(m2) => set({ m2 })} />
          <Stepper label="b₂" value={s.b2} min={-5} max={5} on={(b2) => set({ b2 })} />
        </div>
      ),
      takeaway: coin
        ? "Identical slopes and intercepts overlap everywhere (Infinitely Many Solutions)."
        : parallel
          ? "Equal slopes with different intercepts stay parallel forever (No Solution)."
          : `Unique intersection at (${fmt(xi)}, ${fmt(yi)}) satisfies both equations.`
    };
  }
});

const TEST_PTS: readonly [number, number][] = [[0, 0], [2, 0], [3, 4], [-2, -3]];

const U2_M2 = defineLab<{ dashed: boolean; shadeAbove: boolean; ptIdx: number }>({
  id: "U2.M2",
  skillId: "U2.S5",
  title: "Feasible Region Shader",
  missions: [
    { prompt: r`Model $y < x - 2$: choose **Dashed** boundary, shade **Below**, and test $(0, 0)$ (false!).`, init: { dashed: false, shadeAbove: true, ptIdx: 2 }, done: (s) => s.dashed && !s.shadeAbove && s.ptIdx === 0, solve: { dashed: true, shadeAbove: false, ptIdx: 0 } },
    { prompt: r`Click the boundary test point $(2, 0)$ on the **Dashed** line $y < x - 2$ to verify boundary points are excluded.`, init: { dashed: true, shadeAbove: false, ptIdx: 0 }, done: (s) => s.dashed && !s.shadeAbove && s.ptIdx === 1, solve: { dashed: true, shadeAbove: false, ptIdx: 1 } },
    { prompt: r`Flip to a **Solid** boundary ($y \le x - 2$) while testing $(2, 0)$ so the boundary point flips to INCLUDED.`, init: { dashed: true, shadeAbove: false, ptIdx: 1 }, done: (s) => !s.dashed && !s.shadeAbove && s.ptIdx === 1, solve: { dashed: false, shadeAbove: false, ptIdx: 1 } }
  ],
  custom: (
    <Try
      inputs={[["Test x", 2], ["Test y", 0]]}
      fn={(x, y) => `y < x - 2: ${y < x - 2 ? "TRUE" : "FALSE"} | y <= x - 2: ${y <= x - 2 ? "TRUE" : "FALSE"}`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-6, 6, -6, 6, { x: 20, w: 340, h: 300, gx: 2, gy: 2, labels: true });
    const [tx, ty] = TEST_PTS[s.ptIdx]!;
    const rhs = tx - 2;
    const isSol = s.shadeAbove ? (s.dashed ? ty > rhs : ty >= rhs) : (s.dashed ? ty < rhs : ty <= rhs);
    const opStr = s.shadeAbove ? (s.dashed ? ">" : "≥") : (s.dashed ? "<" : "≤");
    const polyPts = s.shadeAbove
      ? `${p.X(-4)},${p.Y(-6)} ${p.X(6)},${p.Y(4)} ${p.X(6)},${p.Y(6)} ${p.X(-6)},${p.Y(6)} ${p.X(-6)},${p.Y(-6)}`
      : `${p.X(-4)},${p.Y(-6)} ${p.X(6)},${p.Y(4)} ${p.X(6)},${p.Y(-6)}`;
    return {
      stage: (
        <g>
          {p.el}
          <polygon points={polyPts} fill={TONE.secondary} fill-opacity={0.18} />
          <line x1={p.X(-4)} y1={p.Y(-6)} x2={p.X(6)} y2={p.Y(4)} stroke={TONE.primary} stroke-width={3} stroke-dasharray={s.dashed ? "8 5" : undefined} />
          <Dot x={p.X(tx)} y={p.Y(ty)} tone={isSol ? TONE.secondary : TONE.error} open={!isSol} label={`(${tx}, ${ty})`} />
          <Txt x={520} y={84} size={17} weight={700} tone={TONE.primary}>{`y ${opStr} x − 2`}</Txt>
          <Txt x={520} y={126} size={13} tone="var(--text-muted)">{`Boundary: ${s.dashed ? "Dashed (excluded)" : "Solid (included)"}`}</Txt>
          <Txt x={520} y={156} size={13} tone="var(--text-muted)">{`Plug (${tx}, ${ty}): ${ty} ${opStr} ${rhs}`}</Txt>
          <Txt x={520} y={196} size={16} weight={700} tone={isSol ? TONE.secondary : TONE.error}>
            {isSol ? "✓ Solution (True)" : "✗ Not a Solution (False)"}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.dashed} on={() => set({ dashed: !s.dashed })}>{s.dashed ? "Boundary: Dashed (<, >)" : "Boundary: Solid (≤, ≥)"}</Btn>
          <Btn active={s.shadeAbove} on={() => set({ shadeAbove: !s.shadeAbove })}>{s.shadeAbove ? "Shade: Above" : "Shade: Below"}</Btn>
          {TEST_PTS.map(([x, y], idx) => (
            <Btn key={`${x},${y}`} active={s.ptIdx === idx} on={() => set({ ptIdx: idx })}>{`Test (${x}, ${y})`}</Btn>
          ))}
        </div>
      ),
      takeaway: `For y ${opStr} x − 2, test point (${tx}, ${ty}) makes ${ty} ${opStr} ${rhs} (${isSol ? "TRUE — included" : "FALSE — excluded"}).`
    };
  }
});

export const U2_LABS: DefinedLab[] = [U2_M1, U2_M2];
