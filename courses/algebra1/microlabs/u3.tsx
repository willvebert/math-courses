/** Algebra 1 Unit 3 Micro-Labs: U3.M1 (Domain-Range Shadow Slicer) & U3.M2 (Absolute-Value & Piecewise Shifter). */
import { Btn, ControlRows, Dot, Panel, Stepper, TONE, Try, Txt, defineLab, plane, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U3_M1 = defineLab<{ showX: boolean; showY: boolean; leftOpen: boolean; rightOpen: boolean }>({
  id: "U3.M1",
  skillId: "U3.S2",
  title: "Domain–Range Shadow Slicer",
  missions: [
    { prompt: r`Turn ON the vertical $x$-axis shadow (Domain) with left endpoint OPEN and right endpoint CLOSED to build $(-4, 5]$.`, init: { showX: false, showY: false, leftOpen: false, rightOpen: false }, done: (s) => s.showX && s.leftOpen && !s.rightOpen, solve: { showX: true, leftOpen: true, rightOpen: false } },
    { prompt: r`Turn ON the horizontal $y$-axis shadow (Range) while keeping left open and right closed to read $(-2, 4]$.`, init: { showX: true, showY: false, leftOpen: true, rightOpen: false }, done: (s) => s.showY && s.leftOpen && !s.rightOpen, solve: { showY: true, leftOpen: true, rightOpen: false } },
    { prompt: r`Close BOTH endpoints so both Domain $[-4, 5]$ and Range $[-2, 4]$ use square brackets.`, init: { showX: true, showY: true, leftOpen: true, rightOpen: true }, done: (s) => s.showX && s.showY && !s.leftOpen && !s.rightOpen, solve: { showX: true, showY: true, leftOpen: false, rightOpen: false } }
  ],
  custom: (
    <Try
      inputs={[["Left x", -4], ["Right x", 5], ["Low y", -2], ["High y", 4]]}
      fn={(x1, x2, y1, y2) => `Domain: [${Math.min(x1, x2)}, ${Math.max(x1, x2)}] | Range: [${Math.min(y1, y2)}, ${Math.max(y1, y2)}]`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-6, 6, -5, 6, { x: 10, w: 374, h: 304, gx: 2, gy: 2, labels: true });
    const domStr = `${s.leftOpen ? "(" : "["}−4, 5${s.rightOpen ? ")" : "]"}`;
    const rngStr = `${s.leftOpen ? "(" : "["}−2, 4${s.rightOpen ? ")" : "]"}`;
    const domLat = `${s.leftOpen ? "(" : "["}-4, 5${s.rightOpen ? ")" : "]"}`;
    const rngLat = `${s.leftOpen ? "(" : "["}-2, 4${s.rightOpen ? ")" : "]"}`;
    return {
      stage: (
        <g>
          {p.el}
          {s.showX ? (
            <g>
              <line x1={p.X(-4)} y1={p.Y(-2)} x2={p.X(-4)} y2={p.Y(0)} stroke={TONE.secondary} stroke-dasharray="4 3" />
              <line x1={p.X(5)} y1={p.Y(4)} x2={p.X(5)} y2={p.Y(0)} stroke={TONE.secondary} stroke-dasharray="4 3" />
              <line x1={p.X(-4)} y1={p.Y(0)} x2={p.X(5)} y2={p.Y(0)} stroke={TONE.secondary} stroke-width={5} />
              <Dot x={p.X(-4)} y={p.Y(0)} tone={TONE.secondary} open={s.leftOpen} r={5} />
              <Dot x={p.X(5)} y={p.Y(0)} tone={TONE.secondary} open={s.rightOpen} r={5} />
            </g>
          ) : null}
          {s.showY ? (
            <g>
              <line x1={p.X(-4)} y1={p.Y(-2)} x2={p.X(0)} y2={p.Y(-2)} stroke={TONE.error} stroke-dasharray="4 3" />
              <line x1={p.X(5)} y1={p.Y(4)} x2={p.X(0)} y2={p.Y(4)} stroke={TONE.error} stroke-dasharray="4 3" />
              <line x1={p.X(0)} y1={p.Y(-2)} x2={p.X(0)} y2={p.Y(4)} stroke={TONE.error} stroke-width={5} />
              <Dot x={p.X(0)} y={p.Y(-2)} tone={TONE.error} open={s.leftOpen} r={5} />
              <Dot x={p.X(0)} y={p.Y(4)} tone={TONE.error} open={s.rightOpen} r={5} />
            </g>
          ) : null}
          <line x1={p.X(-4)} y1={p.Y(-2)} x2={p.X(5)} y2={p.Y(4)} stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(-4)} y={p.Y(-2)} tone={TONE.primary} open={s.leftOpen} label="(−4, −2)" dx={0} dy={22} anchor="middle" />
          <Dot x={p.X(5)} y={p.Y(4)} tone={TONE.primary} open={s.rightOpen} label="(5, 4)" dx={-6} dy={-12} anchor="end" />

          <Panel x={398} y={24} w={270} h={256}>
            <Txt x={533} y={60} size={12} weight={700} tone="var(--text-muted)">DOMAIN (x-SHADOW)</Txt>
            <Txt x={533} y={92} size={19} weight={700} tone={TONE.secondary}>{domStr}</Txt>
            <line x1={420} y1={116} x2={646} y2={116} stroke={TONE.grid} />

            <Txt x={533} y={148} size={12} weight={700} tone="var(--text-muted)">RANGE (y-SHADOW)</Txt>
            <Txt x={533} y={180} size={19} weight={700} tone={TONE.error}>{rngStr}</Txt>
            <line x1={420} y1={206} x2={646} y2={206} stroke={TONE.grid} />

            <Txt x={533} y={236} size={12} tone="var(--text-muted)">Open ○ → ( )   |   Solid ● → [ ]</Txt>
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Btn active={s.showX} on={() => set({ showX: !s.showX })}>{s.showX ? "x-Shadow (Domain): ON" : "Show x-Shadow"}</Btn>
            <Btn active={s.showY} on={() => set({ showY: !s.showY })}>{s.showY ? "y-Shadow (Range): ON" : "Show y-Shadow"}</Btn>
          </div>
          <div class="row-wrap">
            <Btn active={s.leftOpen} on={() => set({ leftOpen: !s.leftOpen })}>{s.leftOpen ? "Left Dot: Open ○" : "Left Dot: Solid ●"}</Btn>
            <Btn active={s.rightOpen} on={() => set({ rightOpen: !s.rightOpen })}>{s.rightOpen ? "Right Dot: Open ○" : "Right Dot: Solid ●"}</Btn>
          </div>
        </ControlRows>
      ),
      takeaway: r`Domain projects onto the $x$-axis as $${domLat}$; Range projects onto the $y$-axis as $${rngLat}$.`
    };
  }
});

const U3_M2 = defineLab<{ a: number; h: number; k: number; piecewise: boolean }>({
  id: "U3.M2",
  skillId: "U3.S5",
  title: "Absolute-Value & Piecewise Shifter",
  missions: [
    { prompt: r`Shift the V-graph to vertex $(-3, 2)$ with $a = 1$ to see $|x + 3| + 2$ shift LEFT.`, init: { a: 1, h: 0, k: 0, piecewise: false }, done: (s) => !s.piecewise && s.a === 1 && s.h === -3 && s.k === 2, solve: { a: 1, h: -3, k: 2, piecewise: false } },
    { prompt: r`Flip the V upside down with $a = -2$, $h = 2$, $k = 4$.`, init: { a: 1, h: 2, k: 4, piecewise: false }, done: (s) => !s.piecewise && s.a === -2 && s.h === 2 && s.k === 4, solve: { a: -2, h: 2, k: 4, piecewise: false } },
    { prompt: r`Switch to **Piecewise Mode** to inspect how the solid dot ($x \le 1$) owns the boundary while the open dot ($x > 1$) does not.`, init: { a: 1, h: 0, k: 0, piecewise: false }, done: (s) => s.piecewise, solve: { piecewise: true } }
  ],
  custom: (
    <Try
      inputs={[["Stretch a", -2], ["Shift h", 2], ["Shift k", 4], ["Eval x", 0]]}
      fn={(a, h, k, x) => `f(${x}) = ${a * Math.abs(x - h) + k}, vertex (${h}, ${k})`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-6, 6, -6, 6, { x: 10, w: 374, h: 304, gx: 2, gy: 2, labels: true });
    const f = (x: number) => s.a * Math.abs(x - s.h) + s.k;
    const aSvg = s.a === 1 ? "" : s.a === -1 ? "−" : s.a < 0 ? `−${-s.a}` : String(s.a);
    const aLat = s.a === 1 ? "" : s.a === -1 ? "-" : String(s.a);
    const hSvg = s.h === 0 ? "x" : s.h > 0 ? `x − ${s.h}` : `x + ${-s.h}`;
    const hLat = s.h === 0 ? "x" : s.h > 0 ? `x - ${s.h}` : `x + ${-s.h}`;
    const kSvg = s.k === 0 ? "" : s.k > 0 ? ` + ${s.k}` : ` − ${-s.k}`;
    const kLat = s.k === 0 ? "" : s.k > 0 ? ` + ${s.k}` : ` - ${-s.k}`;
    const eqSvg = `f(x) = ${aSvg}|${hSvg}|${kSvg}`;
    const eqLat = `f(x) = ${aLat}|${hLat}|${kLat}`;

    return {
      stage: (
        <g>
          {p.el}
          {!s.piecewise ? (
            <>
              <g clip-path={`url(#${p.clipId})`}>
                <line x1={p.X(s.h)} y1={p.Y(-6)} x2={p.X(s.h)} y2={p.Y(6)} stroke={TONE.grid} stroke-width={1.5} stroke-dasharray="4 3" />
                <polyline points={`${p.X(-6)},${p.Y(f(-6))} ${p.X(s.h)},${p.Y(s.k)} ${p.X(6)},${p.Y(f(6))}`} fill="none" stroke={TONE.primary} stroke-width={3} />
              </g>
              <Dot
                x={p.X(s.h)}
                y={p.Y(s.k)}
                tone={TONE.secondary}
                r={6.5}
                label={`(${s.h < 0 ? `−${-s.h}` : s.h}, ${s.k < 0 ? `−${-s.k}` : s.k})`}
                dx={0}
                dy={s.a > 0 ? 22 : -14}
                anchor="middle"
              />
              <Panel x={398} y={24} w={270} h={256}>
                <Txt x={533} y={58} size={12} weight={700} tone="var(--text-muted)">ABSOLUTE-VALUE FORM</Txt>
                <Txt x={533} y={92} size={17} weight={700} tone={TONE.primary}>{eqSvg}</Txt>
                <line x1={420} y1={116} x2={646} y2={116} stroke={TONE.grid} />
                <Txt x={533} y={150} size={14} weight={700} tone={TONE.secondary}>{`Vertex: (${s.h < 0 ? `−${-s.h}` : s.h}, ${s.k < 0 ? `−${-s.k}` : s.k})`}</Txt>
                <Txt x={533} y={180} size={13} tone="var(--text-muted)">{`Axis of symmetry: x = ${s.h < 0 ? `−${-s.h}` : s.h}`}</Txt>
                <Txt x={533} y={208} size={13} tone="var(--text-muted)">{`Opens ${s.a > 0 ? "Upward (V)" : "Downward (Λ)"}`}</Txt>
              </Panel>
            </>
          ) : (
            <>
              <g clip-path={`url(#${p.clipId})`}>
                <line x1={p.X(-6)} y1={p.Y(-7)} x2={p.X(1)} y2={p.Y(0)} stroke={TONE.primary} stroke-width={3} />
                <line x1={p.X(1)} y1={p.Y(3)} x2={p.X(6)} y2={p.Y(-2)} stroke={TONE.secondary} stroke-width={3} stroke-dasharray="6 3" />
              </g>
              <Dot x={p.X(1)} y={p.Y(0)} tone={TONE.primary} open={false} label="f(1) = 0" dx={-12} dy={-12} anchor="end" />
              <Dot x={p.X(1)} y={p.Y(3)} tone={TONE.secondary} open={true} label="open (1, 3)" dx={10} dy={-10} anchor="start" />
              <Panel x={398} y={24} w={270} h={256}>
                <Txt x={533} y={56} size={12} weight={700} tone="var(--text-muted)">2-BRANCH PIECEWISE</Txt>
                <Txt x={533} y={92} size={14} weight={700} tone={TONE.primary}>x ≤ 1:  y = x − 1 (solid)</Txt>
                <Txt x={533} y={124} size={14} weight={700} tone={TONE.secondary}>x &gt; 1:  y = −x + 4 (open)</Txt>
                <line x1={420} y1={148} x2={646} y2={148} stroke={TONE.grid} />
                <Txt x={533} y={184} size={14} weight={700} tone={TONE.error}>Boundary Check at x = 1:</Txt>
                <Txt x={533} y={214} size={13} tone="var(--text-muted)">1 ≤ 1 is TRUE → f(1) = 0</Txt>
              </Panel>
            </>
          )}
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Btn active={!s.piecewise} on={() => set({ piecewise: false })}>Absolute Value</Btn>
            <Btn active={s.piecewise} on={() => set({ piecewise: true })}>Piecewise Boundary</Btn>
          </div>
          {!s.piecewise ? (
            <div class="row-wrap">
              <Stepper label="a" value={s.a} min={-2} max={2} on={(a) => set({ a: a === 0 ? -Math.sign(s.a) : a })} />
              <Stepper label="h" value={s.h} min={-4} max={4} on={(h) => set({ h })} />
              <Stepper label="k" value={s.k} min={-4} max={4} on={(k) => set({ k })} />
            </div>
          ) : null}
        </ControlRows>
      ),
      takeaway: s.piecewise
        ? r`At boundary $x = 1$, the inclusive branch $x \le 1$ owns the point (solid dot), so $f(1) = 0$.`
        : r`$${eqLat}$ places the vertex at $(${s.h}, ${s.k})$ (notice $x - h$ flips the sign inside $|\cdot|$).`
    };
  }
});

export const U3_LABS: DefinedLab[] = [U3_M1, U3_M2];
