/** Algebra 1 Unit 2 Micro-Labs: U2.M1 (Systems Intersection Explorer) & U2.M2 (Feasible Region Shader). */
import {
  Btn,
  ControlRows,
  Dot,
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
  type DefinedLab
} from "./kit.tsx";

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
      fn={(m1, b1, m2, b2) => {
        if (m1 === m2) return b1 === b2 ? "INFINITE (coincident lines)" : "NO_SOLUTION (parallel lines)";
        const x = rat(b2 - b1, m1 - m2);
        const y = rat(m1).mul(x).add(rat(b1));
        return `Exact intersection: (${ratText(x)}, ${ratText(y)})`;
      }}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-8, 8, -8, 8, { x: 10, w: 374, h: 304, gx: 2, gy: 2, labels: true });
    const parallel = s.m1 === s.m2 && s.b1 !== s.b2;
    const coin = s.m1 === s.m2 && s.b1 === s.b2;
    const xRat = !parallel && !coin ? rat(s.b2 - s.b1, s.m1 - s.m2) : rat(0);
    const yRat = !parallel && !coin ? rat(s.m1).mul(xRat).add(rat(s.b1)) : rat(0);
    const xi = xRat.toNumber();
    const yi = yRat.toNumber();
    const l1Svg = linearSvg(rat(s.m1), rat(s.b1));
    const l2Svg = linearSvg(rat(s.m2), rat(s.b2));
    const l1Lat = linearLatex(rat(s.m1), rat(s.b1));
    const l2Lat = linearLatex(rat(s.m2), rat(s.b2));
    const inView = !parallel && !coin && Math.abs(xi) <= 7.8 && Math.abs(yi) <= 7.8;

    return {
      stage: (
        <g>
          {p.el}
          <g clip-path={`url(#${p.clipId})`}>
            <line x1={p.X(-8)} y1={p.Y(s.m1 * -8 + s.b1)} x2={p.X(8)} y2={p.Y(s.m1 * 8 + s.b1)} stroke={TONE.primary} stroke-width={3} />
            <line x1={p.X(-8)} y1={p.Y(s.m2 * -8 + s.b2)} x2={p.X(8)} y2={p.Y(s.m2 * 8 + s.b2)} stroke={TONE.secondary} stroke-width={3} stroke-dasharray={coin ? "8 5" : undefined} />
          </g>
          {inView ? (
            <Dot
              x={p.X(xi)}
              y={p.Y(yi)}
              tone={TONE.error}
              r={6.5}
              label={`(${ratText(xRat)}, ${ratText(yRat)})`}
              dx={xi > 3 ? -12 : 12}
              dy={yi > 5 ? 16 : -10}
              anchor={xi > 3 ? "end" : "start"}
            />
          ) : null}

          <Panel x={398} y={24} w={270} h={256}>
            <Txt x={533} y={54} size={12} weight={700} tone="var(--text-muted)">SYSTEM EQUATIONS</Txt>
            <Txt x={533} y={84} size={15} weight={700} tone={TONE.primary}>{`L1: ${l1Svg}`}</Txt>
            <Txt x={533} y={114} size={15} weight={700} tone={TONE.secondary}>{`L2: ${l2Svg}`}</Txt>
            <line x1={420} y1={134} x2={646} y2={134} stroke={TONE.grid} />

            <Txt x={533} y={168} size={15} weight={700} tone={parallel ? TONE.error : TONE.primary}>
              {coin ? "∞ Solutions (Same Line)" : parallel ? "0 Solutions (Parallel)" : `1 Solution: (${ratText(xRat)}, ${ratText(yRat)})`}
            </Txt>
            {!parallel && !coin ? (
              <>
                <Txt x={533} y={204} size={12.5} tone="var(--text-muted)">{`Check L1: y = ${ratText(yRat)} ✓`}</Txt>
                <Txt x={533} y={228} size={12.5} tone="var(--text-muted)">{`Check L2: y = ${ratText(yRat)} ✓`}</Txt>
              </>
            ) : (
              <Txt x={533} y={208} size={12.5} tone="var(--text-muted)">
                {coin ? "Every point on L1 satisfies L2." : `Equal slope m = ${s.m1}, different intercepts.`}
              </Txt>
            )}
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="L1 slope m₁" value={s.m1} min={-3} max={3} on={(m1) => set({ m1 })} />
            <Stepper label="L1 int b₁" value={s.b1} min={-5} max={5} on={(b1) => set({ b1 })} />
          </div>
          <div class="row-wrap">
            <Stepper label="L2 slope m₂" value={s.m2} min={-3} max={3} on={(m2) => set({ m2 })} />
            <Stepper label="L2 int b₂" value={s.b2} min={-5} max={5} on={(b2) => set({ b2 })} />
          </div>
        </ControlRows>
      ),
      takeaway: coin
        ? r`Both equations are $${l1Lat}$ — coincident lines have **Infinitely Many Solutions**.`
        : parallel
          ? r`$${l1Lat}$ and $${l2Lat}$ share slope $m = ${s.m1}$ with different intercepts — **No Solution**.`
          : r`Exact intersection $\left(${ratLatex(xRat)},\; ${ratLatex(yRat)}\right)$ satisfies both $${l1Lat}$ and $${l2Lat}$.`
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
      fn={(x, y) => `y < x − 2: ${y < x - 2 ? "TRUE" : "FALSE"} | y ≤ x − 2: ${y <= x - 2 ? "TRUE" : "FALSE"}`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-6, 6, -6, 6, { x: 10, w: 374, h: 304, gx: 2, gy: 2, labels: true });
    const [tx, ty] = TEST_PTS[s.ptIdx]!;
    const rhs = tx - 2;
    const isSol = s.shadeAbove ? (s.dashed ? ty > rhs : ty >= rhs) : (s.dashed ? ty < rhs : ty <= rhs);
    const opSvg = s.shadeAbove ? (s.dashed ? ">" : "≥") : (s.dashed ? "<" : "≤");
    const opLat = s.shadeAbove ? (s.dashed ? ">" : "\\ge") : (s.dashed ? "<" : "\\le");
    const polyPts = s.shadeAbove
      ? `${p.X(-6)},${p.Y(-8)} ${p.X(6)},${p.Y(4)} ${p.X(6)},${p.Y(6)} ${p.X(-6)},${p.Y(6)}`
      : `${p.X(-6)},${p.Y(-8)} ${p.X(6)},${p.Y(4)} ${p.X(6)},${p.Y(-6)} ${p.X(-6)},${p.Y(-6)}`;

    return {
      stage: (
        <g>
          {p.el}
          <g clip-path={`url(#${p.clipId})`}>
            <polygon points={polyPts} fill={TONE.secondary} fill-opacity={0.18} />
            <line x1={p.X(-6)} y1={p.Y(-8)} x2={p.X(6)} y2={p.Y(4)} stroke={TONE.primary} stroke-width={3} stroke-dasharray={s.dashed ? "8 5" : undefined} />
          </g>
          <Dot
            x={p.X(tx)}
            y={p.Y(ty)}
            tone={isSol ? TONE.secondary : TONE.error}
            open={!isSol}
            r={6.5}
            label={`(${tx < 0 ? `−${-tx}` : tx}, ${ty < 0 ? `−${-ty}` : ty})`}
            dx={tx >= 2 ? -10 : 10}
            dy={ty >= 3 ? 16 : -10}
            anchor={tx >= 2 ? "end" : "start"}
          />

          <Panel x={398} y={24} w={270} h={256} active={isSol} tone={TONE.secondary}>
            <Txt x={533} y={56} size={12} weight={700} tone="var(--text-muted)">INEQUALITY</Txt>
            <Txt x={533} y={88} size={19} weight={700} tone={TONE.primary}>{`y ${opSvg} x − 2`}</Txt>
            <Txt x={533} y={118} size={12.5} tone="var(--text-muted)">{`Boundary: ${s.dashed ? "Dashed (excluded)" : "Solid (included)"}`}</Txt>
            <line x1={420} y1={138} x2={646} y2={138} stroke={TONE.grid} />

            <Txt x={533} y={168} size={13} tone="var(--text-muted)">{`Test (${tx < 0 ? `−${-tx}` : tx}, ${ty < 0 ? `−${-ty}` : ty}):`}</Txt>
            <Txt x={533} y={196} size={15} weight={700} tone={TONE.axis}>{`${ty < 0 ? `−${-ty}` : ty} ${opSvg} ${rhs < 0 ? `−${-rhs}` : rhs}`}</Txt>
            <Txt x={533} y={236} size={16} weight={700} tone={isSol ? TONE.secondary : TONE.error}>
              {isSol ? "✓ Solution (True)" : "✗ Not a Solution (False)"}
            </Txt>
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Btn active={s.dashed} on={() => set({ dashed: !s.dashed })}>{s.dashed ? "Boundary: Dashed (<, >)" : "Boundary: Solid (≤, ≥)"}</Btn>
            <Btn active={s.shadeAbove} on={() => set({ shadeAbove: !s.shadeAbove })}>{s.shadeAbove ? "Shade: Above" : "Shade: Below"}</Btn>
          </div>
          <div class="row-wrap">
            {TEST_PTS.map(([x, y], idx) => (
              <Btn key={`${x},${y}`} active={s.ptIdx === idx} on={() => set({ ptIdx: idx })}>{`Test (${x < 0 ? `−${-x}` : x}, ${y < 0 ? `−${-y}` : y})`}</Btn>
            ))}
          </div>
        </ControlRows>
      ),
      takeaway: r`For $y ${opLat} x - 2$, testing $(${tx}, ${ty})$ gives $${ty} ${opLat} ${rhs}$ (${isSol ? "**TRUE** — included" : "**FALSE** — excluded"}).`
    };
  }
});

export const U2_LABS: DefinedLab[] = [U2_M1, U2_M2];
