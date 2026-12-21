/** Unit 2 Micro-Labs: Split-Graph Solver (U2.M1) and System Solution-Count Explorer (U2.M2). */
import { Btn, Curve, Dot, Slider, Try, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U2.M1 Split-Graph Solver ------------------------------ */
interface SplitState {
  x: number;
  checked: boolean;
}
interface SplitEq {
  label: string;
  lhsText: string;
  rhsText: string;
  a1: number;
  b1: number;
  a2: number;
  b2: number;
  solX: number;
  solY: number;
}
const SPLIT_EQS: readonly SplitEq[] = [
  { label: "2x - 1 = x + 2", lhsText: "y = 2x - 1", rhsText: "y = x + 2", a1: 2, b1: -1, a2: 1, b2: 2, solX: 3, solY: 5 },
  { label: "3x - 4 = x - 2", lhsText: "y = 3x - 4", rhsText: "y = x - 2", a1: 3, b1: -4, a2: 1, b2: -2, solX: 1, solY: -1 },
  { label: "-x + 4 = x + 8", lhsText: "y = -x + 4", rhsText: "y = x + 8", a1: -1, b1: 4, a2: 1, b2: 8, solX: -2, solY: 6 }
];
const splitInit: SplitState = { x: 0, checked: false };
const splitDone = (m: number, s: SplitState) => s.checked && Math.abs(s.x - SPLIT_EQS[m]!.solX) < 1e-6;

export const u2m1 = defineLab<SplitState>({
  id: "U2.M1",
  title: "Split-Graph Solver",
  skillId: "U2.S1",
  custom: (
    <Try
      inputs={[["Left slope", 2], ["Left intercept", -1], ["Right slope", 1], ["Right intercept", 2]]}
      fn={(a1, b1, a2, b2) => {
        if (a1 === a2) return b1 === b2 ? "Same line: every x solves it." : "Parallel lines: no solution.";
        const x = (b2 - b1) / (a1 - a2);
        return `Crossing at x = ${fmt(x)}, y = ${fmt(a1 * x + b1)} (both sides match)`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Equation ${m + 1}: solve ${SPLIT_EQS[m]!.label} by moving the test x to where the two lines cross, then confirm with algebra.`,
    init: splitInit,
    done: (s) => splitDone(m, s),
    solve: { x: SPLIT_EQS[m]!.solX, checked: true }
  })),
  view: ({ s, set, m }) => {
    const eq = SPLIT_EQS[m]!;
    const P = plane(-5, 6, -6, 8, { w: 420, h: 280, x: 20, y: 20, gx: 1, gy: 2, labels: true });
    const yL = eq.a1 * s.x + eq.b1;
    const yR = eq.a2 * s.x + eq.b2;
    const match = Math.abs(yL - yR) < 1e-6;
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={(x) => eq.a1 * x + eq.b1} x0={-5} x1={6} y0={-6} y1={8} P={P} tone={TONE.primary} />
          <Curve f={(x) => eq.a2 * x + eq.b2} x0={-5} x1={6} y0={-6} y1={8} P={P} tone={TONE.secondary} dashed />
          <line x1={P.X(s.x)} y1={P.Y(-6)} x2={P.X(s.x)} y2={P.Y(8)} stroke={TONE.axis} stroke-width={1.2} stroke-dasharray="4,4" />
          {yL >= -6 && yL <= 8 ? <Dot x={P.X(s.x)} y={P.Y(yL)} tone={TONE.primary} label="L" dx={-18} dy={-8} /> : null}
          {yR >= -6 && yR <= 8 ? <Dot x={P.X(s.x)} y={P.Y(yR)} tone={TONE.secondary} label="R" dx={10} dy={-8} /> : null}
          <Txt x={556} y={48} size={14} weight={700}>{eq.label}</Txt>
          <Txt x={556} y={82} size={13} tone={TONE.primary}>{`Left (${eq.lhsText}): ${fmt(yL)}`}</Txt>
          <Txt x={556} y={108} size={13} tone={TONE.secondary}>{`Right (${eq.rhsText}): ${fmt(yR)}`}</Txt>
          <Txt x={556} y={146} size={14} weight={700} tone={match ? TONE.primary : TONE.error}>
            {match ? `Crossing at (${eq.solX}, ${eq.solY})` : `Gap = ${fmt(Math.abs(yL - yR))}`}
          </Txt>
          {s.checked ? (
            <g>
              <Txt x={556} y={196} size={12} weight={700}>Algebra check:</Txt>
              <Txt x={556} y={218} size={12}>{`(${eq.a1} - ${eq.a2})x = ${eq.b2} - (${eq.b1})`}</Txt>
              <Txt x={556} y={240} size={13} weight={700} tone={TONE.primary}>{`x = ${eq.solX} (matches graph)`}</Txt>
            </g>
          ) : (
            <Txt x={556} y={208} size={12} tone="var(--text-muted)">Find the crossing, then press Confirm algebra.</Txt>
          )}
        </g>
      ),
      controls: (
        <>
          <Slider label="Test x" min={-4} max={5} step={1} value={s.x} on={(x) => set({ x, checked: false })} />
          <Btn active={s.checked} on={() => set({ checked: true })}>Confirm algebra</Btn>
        </>
      ),
      takeaway: splitDone(m, s)
        ? `Both routes agree: graph crossing x = ${eq.solX} gives y = ${eq.solY} on both sides, matching the algebra.`
        : match
          ? `At x = ${s.x}, both sides equal ${fmt(yL)}. Press Confirm algebra to verify both routes agree.`
          : `At x = ${s.x}, left is ${fmt(yL)} and right is ${fmt(yR)}. Move x toward the point where the solid and dashed lines cross.`
    };
  }
});

/* ------------------------------ U2.M2 System Solution-Count Explorer ------------------------------ */
interface SysState {
  m2: number;
  b2: number;
}
const FIXED_M = 1;
const FIXED_B = 1;
const SYS_GOALS = [
  { name: "0 solutions (parallel)", check: (s: SysState) => s.m2 === FIXED_M && s.b2 !== FIXED_B, solve: { m2: 1, b2: -2 } },
  { name: "1 solution (unique crossing)", check: (s: SysState) => s.m2 !== FIXED_M, solve: { m2: -1, b2: 3 } },
  { name: "infinitely many solutions (same line)", check: (s: SysState) => s.m2 === FIXED_M && s.b2 === FIXED_B, solve: { m2: 1, b2: 1 } }
] as const;

export const u2m2 = defineLab<SysState>({
  id: "U2.M2",
  title: "System Solution-Count Explorer",
  skillId: "U2.S4",
  custom: (
    <Try
      inputs={[["Custom slope m2", -1], ["Custom intercept b2", 3]]}
      fn={(m2, b2) => {
        if (m2 === FIXED_M && b2 === FIXED_B) return "Same slope and intercept: infinitely many solutions.";
        if (m2 === FIXED_M) return "Same slope, different intercept: 0 solutions (parallel).";
        const x = (b2 - FIXED_B) / (FIXED_M - m2);
        return `1 solution at (${fmt(x)}, ${fmt(FIXED_M * x + FIXED_B)}).`;
      }}
    />
  ),
  missions: [
    { prompt: "Mission 1: Fixed line is y = x + 1. Adjust Line 2 (m2, b2) so the system has 0 solutions (parallel distinct lines).", init: { m2: -1, b2: 2 }, done: SYS_GOALS[0].check, solve: SYS_GOALS[0].solve },
    { prompt: "Mission 2: Now adjust Line 2 so the system has exactly 1 solution (one unique crossing).", init: { m2: 1, b2: -2 }, done: SYS_GOALS[1].check, solve: SYS_GOALS[1].solve },
    { prompt: "Mission 3: Now adjust Line 2 so the system has infinitely many solutions (the exact same line).", init: { m2: -1, b2: 3 }, done: SYS_GOALS[2].check, solve: SYS_GOALS[2].solve }
  ],
  view: ({ s, set, m }) => {
    const P = plane(-5, 5, -5, 5, { w: 410, h: 280, x: 20, y: 20, gx: 1, gy: 1, labels: true });
    const kind = s.m2 === FIXED_M ? (s.b2 === FIXED_B ? "inf" : "zero") : "one";
    const ix = kind === "one" ? (s.b2 - FIXED_B) / (FIXED_M - s.m2) : null;
    const iy = ix !== null ? FIXED_M * ix + FIXED_B : null;
    const ok = SYS_GOALS[m]!.check(s);
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={(x) => FIXED_M * x + FIXED_B} x0={-5} x1={5} y0={-5} y1={5} P={P} tone={TONE.primary} width={3.5} />
          <Curve f={(x) => s.m2 * x + s.b2} x0={-5} x1={5} y0={-5} y1={5} P={P} tone={TONE.secondary} dashed width={3} />
          {ix !== null && iy !== null && ix >= -5 && ix <= 5 && iy >= -5 && iy <= 5 ? (
            <Dot x={P.X(ix)} y={P.Y(iy)} tone={TONE.primary} label={`(${fmt(ix)}, ${fmt(iy)})`} />
          ) : null}
          <Txt x={556} y={54} size={14} weight={700} tone={TONE.primary}>Line 1: y = x + 1</Txt>
          <Txt x={556} y={84} size={14} weight={700} tone={TONE.secondary}>{`Line 2: y = ${s.m2}x ${s.b2 >= 0 ? "+" : "-"} ${Math.abs(s.b2)}`}</Txt>
          <Txt x={556} y={136} size={15} weight={700} tone={ok ? TONE.primary : "var(--text-primary)"}>
            {kind === "zero" ? "0 solutions (parallel)" : kind === "inf" ? "∞ solutions (same line)" : "1 solution (crosses once)"}
          </Txt>
          <Txt x={556} y={170} size={12} tone="var(--text-muted)">
            {kind === "zero" ? "Slopes equal (1 = 1), intercepts differ." : kind === "inf" ? "Slopes equal (1 = 1) and intercepts equal (1 = 1)." : `Slopes differ (1 ≠ ${s.m2}).`}
          </Txt>
          <Txt x={556} y={214} size={12} tone="var(--text-muted)">{`Goal: ${SYS_GOALS[m]!.name}`}</Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Slope m2" min={-2} max={2} step={1} value={s.m2} on={(m2) => set({ m2 })} />
          <Slider label="Intercept b2" min={-3} max={3} step={1} value={s.b2} on={(b2) => set({ b2 })} />
        </>
      ),
      takeaway:
        kind === "zero"
          ? "0 solutions: matching slope m2 = 1 with a different intercept creates parallel lines that never meet."
          : kind === "inf"
            ? "Infinitely many solutions: matching both slope (1) and intercept (1) makes the two lines coincide."
            : `1 solution: different slopes (1 vs. ${s.m2}) force the two lines to cross at (${fmt(ix!)}, ${fmt(iy!)}).`
    };
  }
});

export const U2_LABS: DefinedLab[] = [u2m1, u2m2];
