/** Unit 3 Micro-Labs: Quadratic Forms Linker (U3.M1), Zeros & Multiplicity Graph (U3.M2), Powers-of-i Cycle Wheel (U3.M3). */
import { Btn, Curve, Dot, Slider, Try, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U3.M1 Quadratic Forms Linker ------------------------------ */
interface QuadState {
  h: number;
  k: number;
  pick: string | null;
}
interface QuadTask {
  prompt: string;
  h: number;
  k: number;
  want: string;
  choices: readonly string[];
  formShown: string;
}
const QUAD_TASKS: readonly QuadTask[] = [
  {
    prompt: "Mission 1: Match the parabola y = (x - 2)² - 4 with the sliders, then pick its vertex and x-intercepts.",
    h: 2,
    k: -4,
    want: "Vertex (2, -4); zeros 0 and 4",
    choices: ["Vertex (-2, -4); zeros 0 and 4", "Vertex (2, -4); zeros 0 and 4", "Vertex (2, 4); zeros -2 and 2"],
    formShown: "Vertex form: y = (x - 2)² - 4"
  },
  {
    prompt: "Mission 2: Match y = (x + 1)(x - 3) with the sliders (expand or average the zeros), then pick its vertex and y-intercept.",
    h: 1,
    k: -4,
    want: "Vertex (1, -4); y-int -3",
    choices: ["Vertex (1, -4); y-int -3", "Vertex (-1, -4); y-int 3", "Vertex (2, -4); y-int -3"],
    formShown: "Factored form: y = (x + 1)(x - 3)"
  },
  {
    prompt: "Mission 3: Match y = x² + 4x + 3 with the sliders, then pick its vertex and zeros.",
    h: -2,
    k: -1,
    want: "Vertex (-2, -1); zeros -3 and -1",
    choices: ["Vertex (2, -1); zeros 1 and 3", "Vertex (-2, 1); zeros -3 and -1", "Vertex (-2, -1); zeros -3 and -1"],
    formShown: "Standard form: y = x² + 4x + 3"
  }
];
const quadDone = (m: number, s: QuadState) => s.h === QUAD_TASKS[m]!.h && s.k === QUAD_TASKS[m]!.k && s.pick === QUAD_TASKS[m]!.want;

export const u3m1 = defineLab<QuadState>({
  id: "U3.M1",
  title: "Quadratic Forms Linker",
  skillId: "U3.S3",
  custom: (
    <Try
      inputs={[["Custom h", 2], ["Custom k", -4]]}
      fn={(h, k) => {
        const b = -2 * h;
        const c = h * h + k;
        const roots = k <= 0 ? `zeros ${fmt(h - Math.sqrt(-k))} and ${fmt(h + Math.sqrt(-k))}` : "no real zeros";
        return `Vertex (${fmt(h)}, ${fmt(k)}), standard x² ${b >= 0 ? "+" : "-"} ${fmt(Math.abs(b))}x ${c >= 0 ? "+" : "-"} ${fmt(Math.abs(c))}, ${roots}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: QUAD_TASKS[m]!.prompt,
    init: { h: 0, k: 0, pick: null },
    done: (s) => quadDone(m, s),
    solve: { h: QUAD_TASKS[m]!.h, k: QUAD_TASKS[m]!.k, pick: QUAD_TASKS[m]!.want }
  })),
  view: ({ s, set, m }) => {
    const t = QUAD_TASKS[m]!;
    const P = plane(-5, 6, -6, 6, { w: 400, h: 280, x: 16, y: 20, gx: 1, gy: 2, labels: true });
    const b = -2 * s.h;
    const c = s.h * s.h + s.k;
    const r1 = s.k <= 0 ? s.h - Math.sqrt(-s.k) : null;
    const r2 = s.k <= 0 ? s.h + Math.sqrt(-s.k) : null;
    const ok = quadDone(m, s);
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={(x) => (x - s.h) ** 2 + s.k} x0={-5} x1={6} y0={-6} y1={6} P={P} tone={TONE.primary} />
          <line x1={P.X(s.h)} y1={P.Y(-6)} x2={P.X(s.h)} y2={P.Y(6)} stroke={TONE.secondary} stroke-width={1.5} stroke-dasharray="5,4" />
          <Dot x={P.X(s.h)} y={P.Y(s.k)} tone={TONE.primary} label={`V(${s.h},${s.k})`} />
          {r1 !== null && r1 >= -5 && r1 <= 6 ? <Dot x={P.X(r1)} y={P.Y(0)} tone={TONE.secondary} r={5} /> : null}
          {r2 !== null && r2 >= -5 && r2 <= 6 && r2 !== r1 ? <Dot x={P.X(r2)} y={P.Y(0)} tone={TONE.secondary} r={5} /> : null}
          <Txt x={548} y={44} size={13} weight={700}>{t.formShown}</Txt>
          <Txt x={548} y={84} size={12} tone={TONE.primary}>{`Vertex: y = (x ${s.h >= 0 ? "-" : "+"} ${Math.abs(s.h)})² ${s.k >= 0 ? "+" : "-"} ${Math.abs(s.k)}`}</Txt>
          <Txt x={548} y={114} size={12}>{`Standard: y = x² ${b >= 0 ? "+" : "-"} ${Math.abs(b)}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`}</Txt>
          <Txt x={548} y={144} size={12} tone={TONE.secondary}>
            {r1 !== null && r2 !== null ? `Zeros: ${fmt(r1)} and ${fmt(r2)}` : "No real x-intercepts"}
          </Txt>
          <Txt x={548} y={184} size={12}>{`Axis: x = ${s.h}, y-int: ${c}`}</Txt>
          <Txt x={548} y={224} size={12} weight={700} tone={ok ? TONE.primary : "var(--text-muted)"}>
            {s.pick ? `${s.pick} ${s.pick === t.want ? "✓" : "✗"}` : "Set sliders & pick features"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Vertex h" min={-3} max={3} step={1} value={s.h} on={(h) => set({ h })} />
          <Slider label="Vertex k" min={-4} max={2} step={1} value={s.k} on={(k) => set({ k })} />
          {t.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `All three forms describe the exact same parabola: vertex (${t.h}, ${t.k}) sits midway between its x-intercepts.`
        : "Slide h and k to match the given parabola, then select the matching vertex and intercepts."
    };
  }
});

/* ------------------------------ U3.M2 Zeros & Multiplicity Graph ------------------------------ */
interface PolyState {
  pick: string | null;
}
interface PolyTask {
  title: string;
  f(x: number): number;
  want: string;
  choices: readonly string[];
  zeros: readonly [number, string][];
}
const POLY_TASKS: readonly PolyTask[] = [
  {
    title: "Crosses at -2 and 1, bounces at 3",
    f: (x) => 0.08 * (x + 2) * (x - 1) * (x - 3) ** 2,
    want: "(x + 2)(x - 1)(x - 3)²",
    choices: ["(x - 2)(x + 1)(x + 3)²", "(x + 2)(x - 1)(x - 3)²", "(x + 2)²(x - 1)(x - 3)"],
    zeros: [[-2, "cross (odd)"], [1, "cross (odd)"], [3, "bounce (even)"]]
  },
  {
    title: "Bounces at -1, crosses at 2",
    f: (x) => 0.25 * (x + 1) ** 2 * (x - 2),
    want: "(x + 1)²(x - 2)",
    choices: ["(x + 1)²(x - 2)", "(x - 1)²(x + 2)", "(x + 1)(x - 2)²"],
    zeros: [[-1, "bounce (even)"], [2, "cross (odd)"]]
  },
  {
    title: "Crosses at -3, 0 and 2 (all simple zeros)",
    f: (x) => 0.2 * x * (x + 3) * (x - 2),
    want: "x(x + 3)(x - 2)",
    choices: ["x(x - 3)(x + 2)", "x²(x + 3)(x - 2)", "x(x + 3)(x - 2)"],
    zeros: [[-3, "cross"], [0, "cross"], [2, "cross"]]
  }
];
const polyInit: PolyState = { pick: null };

export const u3m2 = defineLab<PolyState>({
  id: "U3.M2",
  title: "Zeros & Multiplicity Graph",
  skillId: "U3.S4",
  custom: (
    <Try
      inputs={[["Root c", -3], ["Multiplicity m (1 or 2)", 2]]}
      fn={(c, m) => `Factor (x ${c >= 0 ? "-" : "+"} ${fmt(Math.abs(c))})^${Math.max(1, Math.round(m))} has zero x = ${fmt(c)} and ${Math.round(m) % 2 === 0 ? "bounces off" : "crosses"} the x-axis.`}
    />
  ),
  missions: three((m) => ({
    prompt: `Graph ${m + 1}: read each x-intercept and whether the curve crosses (odd multiplicity) or bounces (even multiplicity), then choose its matching factor list.`,
    init: polyInit,
    done: (s) => s.pick === POLY_TASKS[m]!.want,
    solve: { pick: POLY_TASKS[m]!.want }
  })),
  view: ({ s, set, m }) => {
    const t = POLY_TASKS[m]!;
    const P = plane(-4, 5, -5, 5, { w: 420, h: 280, x: 16, y: 20, gx: 1, gy: 1, labels: true });
    const ok = s.pick === t.want;
    return {
      stage: (
        <g>
          {P.el}
          <Curve f={t.f} x0={-4} x1={5} y0={-5} y1={5} P={P} tone={TONE.primary} />
          {t.zeros.map(([z, kind]) => (
            <Dot key={z} x={P.X(z)} y={P.Y(0)} tone={kind.startsWith("bounce") ? TONE.secondary : TONE.primary} label={`${z}`} dy={-12} />
          ))}
          <Txt x={556} y={48} size={13} weight={700}>Observed zeros:</Txt>
          {t.zeros.map(([z, kind], i) => (
            <Txt key={z} x={556} y={82 + i * 28} size={12} tone={kind.startsWith("bounce") ? TONE.secondary : TONE.primary}>
              {`x = ${z}: ${kind}`}
            </Txt>
          ))}
          <Txt x={556} y={196} size={12} tone="var(--text-muted)">Zero at c ↔ factor (x - c)</Txt>
          <Txt x={556} y={230} size={13} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `${s.pick} ${ok ? "✓" : "✗"}` : "Pick the matching factor list"}
          </Txt>
        </g>
      ),
      controls: t.choices.map((ch) => (
        <Btn key={ch} active={s.pick === ch} on={() => set({ pick: ch })}>
          {ch}
        </Btn>
      )),
      takeaway: ok
        ? `Exact match: ${t.want}. Remember to flip the sign from each zero c to factor (x - c), and square factors where the graph bounces.`
        : "Check each x-intercept: a zero at c gives factor (x - c); crossing means odd exponent, bouncing means even exponent."
    };
  }
});

/* ------------------------------ U3.M3 Powers-of-i Cycle Wheel ------------------------------ */
interface IState {
  pick: string | null;
}
const I_CYCLE = ["1", "i", "-1", "-i"] as const;
interface ITask {
  exp: number;
  want: string;
}
const I_TASKS: readonly ITask[] = [
  { exp: 14, want: "-1" },
  { exp: 39, want: "-i" },
  { exp: 52, want: "1" }
];
const iInit: IState = { pick: null };

export const u3m3 = defineLab<IState>({
  id: "U3.M3",
  title: "Powers-of-i Cycle Wheel",
  skillId: "U3.S7",
  custom: (
    <Try
      inputs={[["Exponent n", 27]]}
      fn={(n) => {
        const k = Math.round(n);
        const rem = ((k % 4) + 4) % 4;
        return `i^${k}: remainder ${rem} mod 4 → ${I_CYCLE[rem]!}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Reduce i^${I_TASKS[m]!.exp}: divide ${I_TASKS[m]!.exp} by 4, read the remainder around the cycle wheel, and pick the simplified value.`,
    init: iInit,
    done: (s) => s.pick === I_TASKS[m]!.want,
    solve: { pick: I_TASKS[m]!.want }
  })),
  view: ({ s, set, m }) => {
    const task = I_TASKS[m]!;
    const rem = task.exp % 4;
    const cx = 220;
    const cy = 160;
    const R = 86;
    const pts = [
      { rem: 0, label: "1 (r=0)", x: cx + R, y: cy },
      { rem: 1, label: "i (r=1)", x: cx, y: cy - R },
      { rem: 2, label: "-1 (r=2)", x: cx - R, y: cy },
      { rem: 3, label: "-i (r=3)", x: cx, y: cy + R }
    ] as const;
    const ok = s.pick === task.want;
    return {
      stage: (
        <g>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={TONE.axis} stroke-width={2} stroke-dasharray="6,4" />
          <Txt x={cx} y={cy + 6} size={16} weight={700}>{`i^${task.exp}`}</Txt>
          {pts.map((p) => {
            const val = I_CYCLE[p.rem]!;
            const picked = s.pick === val;
            const good = picked && ok;
            const bad = picked && !ok;
            return (
              <g key={p.rem}>
                <circle cx={p.x} cy={p.y} r={28} fill={good ? TONE.primary : bad ? TONE.error : "var(--bg-card)"} stroke={good ? TONE.primary : bad ? TONE.error : TONE.axis} stroke-width={2.5} />
                <Txt x={p.x} y={p.y + 4} size={13} weight={700} tone={picked ? "var(--bg-card)" : "var(--text-primary)"}>{val}</Txt>
                <Txt x={p.x} y={p.y + 44} size={11} tone="var(--text-muted)">{`r = ${p.rem}`}</Txt>
              </g>
            );
          })}
          <Txt x={500} y={76} size={16} weight={700}>{`Target: i^${task.exp}`}</Txt>
          <Txt x={500} y={114} size={13}>{`${task.exp} = ${Math.floor(task.exp / 4)} × 4 + ${rem}`}</Txt>
          <Txt x={500} y={144} size={12} tone="var(--text-muted)">Every 4 steps returns to 1 (i⁴ = 1).</Txt>
          <Txt x={500} y={196} size={14} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `You picked ${s.pick} ${ok ? "✓" : "✗"}` : "Pick i, -1, -i or 1 below"}
          </Txt>
        </g>
      ),
      controls: I_CYCLE.map((val) => (
        <Btn key={val} active={s.pick === val} label={`Choose ${val}`} on={() => set({ pick: val })}>
          {val}
        </Btn>
      )),
      takeaway: ok
        ? `Correct: ${task.exp} leaves remainder ${rem} mod 4, so i^${task.exp} = ${task.want}.`
        : "Divide the exponent by 4 and match the remainder on the wheel: 1 → i, 2 → -1, 3 → -i, 0 → 1."
    };
  }
});

export const U3_LABS: DefinedLab[] = [u3m1, u3m2, u3m3];
