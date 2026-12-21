/** Unit 4 Micro-Labs: Composition & Inverse Machine (U4.M1) and Exponential Factor Slider (U4.M2). */
import { Btn, Curve, Dot, Slider, Try, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U4.M1 Composition & Inverse Machine ------------------------------ */
interface InvState {
  x: number;
  verdict: "yes" | "no" | null;
}
interface InvPair {
  fLabel: string;
  gLabel: string;
  f(x: number): number;
  g(x: number): number;
  isInverse: boolean;
}
const INV_PAIRS: readonly InvPair[] = [
  { fLabel: "f(x) = 3x - 5", gLabel: "g(x) = (x + 5) / 3", f: (x) => 3 * x - 5, g: (x) => (x + 5) / 3, isInverse: true },
  { fLabel: "f(x) = 2x + 6", gLabel: "g(x) = x / 2 + 6", f: (x) => 2 * x + 6, g: (x) => x / 2 + 6, isInverse: false },
  { fLabel: "f(x) = 4x - 2", gLabel: "g(x) = (x + 2) / 4", f: (x) => 4 * x - 2, g: (x) => (x + 2) / 4, isInverse: true }
];
const invInit: InvState = { x: 4, verdict: null };
const invDone = (m: number, s: InvState) => s.verdict === (INV_PAIRS[m]!.isInverse ? "yes" : "no");

export const u4m1 = defineLab<InvState>({
  id: "U4.M1",
  title: "Composition & Inverse Machine",
  skillId: "U4.S2",
  custom: (
    <Try
      inputs={[["Custom input x", 5], ["Slope m (nonzero)", 3], ["Shift b", -5]]}
      fn={(x, m, b) => {
        if (m === 0) return "Slope m must be nonzero for an inverse.";
        const y = m * x + b;
        const back = (y - b) / m;
        return `f(${fmt(x)}) = ${fmt(y)}, then f⁻¹(${fmt(y)}) = (${fmt(y)} - (${fmt(b)})) / ${fmt(m)} = ${fmt(back)}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Pair ${m + 1}: run ${INV_PAIRS[m]!.fLabel} then ${INV_PAIRS[m]!.gLabel}. Test inputs with the slider and decide whether g truly undoes f.`,
    init: invInit,
    done: (s) => invDone(m, s),
    solve: { x: 4, verdict: INV_PAIRS[m]!.isInverse ? "yes" : "no" }
  })),
  view: ({ s, set, m }) => {
    const pair = INV_PAIRS[m]!;
    const mid = pair.f(s.x);
    const out = pair.g(mid);
    const matches = Math.abs(out - s.x) < 1e-6;
    const ok = invDone(m, s);
    return {
      stage: (
        <g>
          <Txt x={340} y={32} size={14} weight={700}>{`${pair.fLabel}   then   ${pair.gLabel}`}</Txt>
          <rect x={36} y={96} width={116} height={74} rx={8} fill="var(--bg-card)" stroke={TONE.axis} stroke-width={2} />
          <Txt x={94} y={124} size={12} tone="var(--text-muted)">Input x</Txt>
          <Txt x={94} y={152} size={20} weight={700}>{s.x}</Txt>
          <line x1={152} y1={133} x2={198} y2={133} stroke={TONE.axis} stroke-width={2} />
          <rect x={198} y={88} width={130} height={90} rx={8} fill={TONE.primary} stroke={TONE.primary} stroke-width={2} />
          <Txt x={263} y={118} size={12} tone="var(--bg-card)">Machine f</Txt>
          <Txt x={263} y={144} size={14} weight={700} tone="var(--bg-card)">{`f(${s.x}) = ${fmt(mid)}`}</Txt>
          <line x1={328} y1={133} x2={374} y2={133} stroke={TONE.axis} stroke-width={2} />
          <rect x={374} y={88} width={130} height={90} rx={8} fill={TONE.secondary} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={439} y={118} size={12} tone="var(--bg-card)">Machine g</Txt>
          <Txt x={439} y={144} size={14} weight={700} tone="var(--bg-card)">{`g(${fmt(mid)}) = ${fmt(out)}`}</Txt>
          <line x1={504} y1={133} x2={540} y2={133} stroke={TONE.axis} stroke-width={2} />
          <rect x={540} y={96} width={112} height={74} rx={8} fill={matches ? TONE.primary : TONE.error} stroke={matches ? TONE.primary : TONE.error} stroke-width={2} />
          <Txt x={596} y={124} size={11} tone="var(--bg-card)">g(f(x))</Txt>
          <Txt x={596} y={150} size={18} weight={700} tone="var(--bg-card)">{`${fmt(out)} ${matches ? "✓" : "✗"}`}</Txt>
          <Txt x={340} y={228} size={14} weight={700} tone={matches ? TONE.primary : TONE.error}>
            {matches ? `Returned original input ${s.x}: g(f(${s.x})) = ${s.x}` : `Did NOT return ${s.x}: g(f(${s.x})) = ${fmt(out)}`}
          </Txt>
          <Txt x={340} y={266} size={12} tone="var(--text-muted)">
            {s.verdict ? `Verdict: ${s.verdict === "yes" ? "Yes, inverses" : "No, not inverses"} ${ok ? "✓" : "✗"}` : "Decide whether g is the inverse of f."}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Input x" min={-3} max={6} step={1} value={s.x} on={(x) => set({ x })} />
          <Btn active={s.verdict === "yes"} on={() => set({ verdict: "yes" })}>Yes, g undoes f</Btn>
          <Btn active={s.verdict === "no"} on={() => set({ verdict: "no" })}>No, not inverses</Btn>
        </>
      ),
      takeaway: ok
        ? pair.isInverse
          ? `Verified: ${pair.gLabel} undoes ${pair.fLabel} for every input, returning x.`
          : `Caught it: ${pair.gLabel} does not undo ${pair.fLabel} because g(f(${s.x})) = ${fmt(out)} ≠ ${s.x}.`
        : "Sweep input x and check whether the final box always returns the exact starting input x."
    };
  }
});

/* ------------------------------ U4.M2 Exponential Factor Slider ------------------------------ */
interface ExpState {
  a: number;
  b: number;
  pick: string | null;
}
interface ExpTask {
  prompt: string;
  wantA: number;
  wantB: number;
  wantPick: string;
  choices: readonly string[];
}
const EXP_TASKS: readonly ExpTask[] = [
  {
    prompt: "Mission 1: Set y = a(b)^x to start at 2 with 20% growth per step, then match the factor-to-percent statement.",
    wantA: 2,
    wantB: 1.2,
    wantPick: "b = 1.20 means +20% growth",
    choices: ["b = 1.20 means +20% growth", "b = 1.20 means +120% growth", "b = 0.20 means +20% growth"]
  },
  {
    prompt: "Mission 2: Set y = a(b)^x to start at 5 with 20% decay per step, then match the factor-to-percent statement.",
    wantA: 5,
    wantB: 0.8,
    wantPick: "b = 0.80 means -20% decay",
    choices: ["b = 0.80 means -80% decay", "b = 0.80 means -20% decay", "b = 0.20 means -20% decay"]
  },
  {
    prompt: "Mission 3: Set y = a(b)^x to start at 3 with 50% growth per step, then match the factor-to-percent statement.",
    wantA: 3,
    wantB: 1.5,
    wantPick: "b = 1.50 means +50% growth",
    choices: ["b = 1.50 means +50% growth", "b = 1.50 means +150% growth", "b = 0.50 means +50% growth"]
  }
];
const expDone = (m: number, s: ExpState) => s.a === EXP_TASKS[m]!.wantA && Math.abs(s.b - EXP_TASKS[m]!.wantB) < 1e-6 && s.pick === EXP_TASKS[m]!.wantPick;

export const u4m2 = defineLab<ExpState>({
  id: "U4.M2",
  title: "Exponential Factor Slider",
  skillId: "U4.S4",
  custom: (
    <Try
      inputs={[["Custom start a", 100], ["Custom factor b", 1.08]]}
      fn={(a, b) => {
        const pct = (b - 1) * 100;
        return `a = ${fmt(a)}, factor b = ${fmt(b)} → ${pct >= 0 ? `+${fmt(pct)}% growth` : `${fmt(pct)}% decay`}; at x = 2, y = ${fmt(a * b * b)}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: EXP_TASKS[m]!.prompt,
    init: { a: 1, b: 1, pick: null },
    done: (s) => expDone(m, s),
    solve: { a: EXP_TASKS[m]!.wantA, b: EXP_TASKS[m]!.wantB, pick: EXP_TASKS[m]!.wantPick }
  })),
  view: ({ s, set, m }) => {
    const task = EXP_TASKS[m]!;
    const P = plane(0, 4, 0, 12, { w: 400, h: 280, x: 18, y: 20, gx: 1, gy: 2, labels: true });
    const pct = Math.round((s.b - 1) * 100);
    const ok = expDone(m, s);
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={(x) => s.a * s.b ** x} x0={0} x1={4} y0={0} y1={12} P={P} tone={TONE.primary} />
          <Dot x={P.X(0)} y={P.Y(s.a)} tone={TONE.primary} label={`(0, ${s.a})`} dx={10} dy={-8} />
          {s.a * s.b <= 12 ? <Dot x={P.X(1)} y={P.Y(s.a * s.b)} tone={TONE.secondary} label={`(1, ${fmt(s.a * s.b)})`} dx={10} dy={-8} /> : null}
          <Txt x={548} y={54} size={15} weight={700}>{`y = ${s.a}(${s.b.toFixed(1)})^x`}</Txt>
          <Txt x={548} y={94} size={13} tone={TONE.primary}>{`Start (x = 0): a = ${s.a}`}</Txt>
          <Txt x={548} y={124} size={13} tone={TONE.secondary}>{`Factor b = ${s.b.toFixed(1)}`}</Txt>
          <Txt x={548} y={160} size={14} weight={700} tone={pct > 0 ? TONE.primary : pct < 0 ? TONE.error : "var(--text-muted)"}>
            {pct > 0 ? `+${pct}% growth per step` : pct < 0 ? `${pct}% decay per step` : "0% (flat)"}
          </Txt>
          <Txt x={548} y={208} size={12} tone="var(--text-muted)">Percent rate = (b - 1) × 100%</Txt>
          <Txt x={548} y={244} size={12} weight={700} tone={ok ? TONE.primary : "var(--text-muted)"}>
            {s.pick ? `${s.pick} ${s.pick === task.wantPick ? "✓" : "✗"}` : "Match the statement below"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Initial value a" min={1} max={6} step={1} value={s.a} on={(a) => set({ a })} />
          <Slider label="Factor b" min={0.5} max={1.8} step={0.1} value={s.b} on={(b) => set({ b: Math.round(b * 10) / 10 })} />
          {task.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Matched: a = ${s.a} sets the y-intercept and b = ${s.b.toFixed(1)} gives ${pct >= 0 ? `+${pct}%` : `${pct}%`} change per step.`
        : "Set the starting value a and growth/decay factor b, then select the matching percent statement."
    };
  }
});

export const U4_LABS: DefinedLab[] = [u4m1, u4m2];
