/** Unit 7 Micro-Labs: Normal Curve & Empirical Rule (U7.M1), Residual & Correlation Lab (U7.M2), Two-Way Table Conditional Lab (U7.M3). */
import { Btn, Curve, Dot, Slider, Try, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U7.M1 Normal Curve & Empirical Rule ------------------------------ */
interface NormState {
  mu: number;
  sd: number;
  band: "1sd" | "2sd" | "tail1" | "tail2";
  pick: string | null;
}
interface NormTask {
  prompt: string;
  wantBand: "1sd" | "2sd" | "tail1" | "tail2";
  wantPct: string;
  choices: readonly string[];
  desc: string;
}
const NORM_TASKS: readonly NormTask[] = [
  {
    prompt: "Mission 1: Highlight within ±1 standard deviation of the mean, then pick the approximate percentage inside that shaded region.",
    wantBand: "1sd",
    wantPct: "68%",
    choices: ["34%", "68%", "95%"],
    desc: "Between μ - σ and μ + σ"
  },
  {
    prompt: "Mission 2: Highlight the single upper tail above μ + 1σ (remember: one tail is HALF of what lies outside 68%) and pick its percentage.",
    wantBand: "tail1",
    wantPct: "16%",
    choices: ["16%", "32%", "68%"],
    desc: "Above μ + 1σ (one-sided upper tail)"
  },
  {
    prompt: "Mission 3: Highlight the single upper tail above μ + 2σ (half of what lies outside 95%) and pick its percentage.",
    wantBand: "tail2",
    wantPct: "2.5%",
    choices: ["2.5%", "5%", "95%"],
    desc: "Above μ + 2σ (one-sided upper tail)"
  }
];
const normDone = (m: number, s: NormState) => s.band === NORM_TASKS[m]!.wantBand && s.pick === NORM_TASKS[m]!.wantPct;

export const u7m1 = defineLab<NormState>({
  id: "U7.M1",
  title: "Normal Curve & Empirical Rule",
  skillId: "U7.S1",
  custom: (
    <Try
      inputs={[["Mean μ", 70], ["Std dev σ", 5]]}
      fn={(mu, sd) => {
        const s = Math.max(0.1, Math.abs(sd));
        return `68% in [${fmt(mu - s)}, ${fmt(mu + s)}], 95% in [${fmt(mu - 2 * s)}, ${fmt(mu + 2 * s)}], 2.5% above ${fmt(mu + 2 * s)}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: NORM_TASKS[m]!.prompt,
    init: { mu: 70, sd: 5, band: m === 0 ? "2sd" : "1sd", pick: null },
    done: (s) => normDone(m, s),
    solve: { mu: 70, sd: 5, band: NORM_TASKS[m]!.wantBand, pick: NORM_TASKS[m]!.wantPct }
  })),
  view: ({ s, set, m }) => {
    const t = NORM_TASKS[m]!;
    const P = plane(-3.5, 3.5, 0, 0.48, { x: 20, y: 18, w: 640, h: 240, px: 36, py: 22, gx: 1, gy: 0.2, labels: false });
    const pdf = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    const range: [number, number] =
      s.band === "1sd" ? [-1, 1] : s.band === "2sd" ? [-2, 2] : s.band === "tail1" ? [1, 3.5] : [2, 3.5];
    const pts: string[] = [`${P.X(range[0])},${P.Y(0)}`];
    for (let i = 0; i <= 60; i++) {
      const z = range[0] + ((range[1] - range[0]) * i) / 60;
      pts.push(`${Math.round(P.X(z) * 10) / 10},${Math.round(P.Y(pdf(z)) * 10) / 10}`);
    }
    pts.push(`${P.X(range[1])},${P.Y(0)}`);
    const ok = normDone(m, s);
    return {
      stage: (
        <g>
          <polygon points={pts.join(" ")} fill={TONE.primary} fill-opacity={0.3} stroke="none" />
          <Curve f={pdf} x0={-3.5} x1={3.5} y0={0} y1={0.48} P={P} tone={TONE.primary} width={3} />
          <line x1={P.X(-3.5)} y1={P.Y(0)} x2={P.X(3.5)} y2={P.Y(0)} stroke={TONE.axis} stroke-width={2} />
          {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
            <g key={z}>
              <line x1={P.X(z)} y1={P.Y(0)} x2={P.X(z)} y2={P.Y(pdf(z))} stroke={TONE.grid} stroke-width={1} stroke-dasharray="3,3" />
              <Txt x={P.X(z)} y={P.Y(0) + 18} size={11}>{`${s.mu + z * s.sd}`}</Txt>
              <Txt x={P.X(z)} y={P.Y(0) + 33} size={10} tone="var(--text-muted)">{z === 0 ? "μ" : `${z > 0 ? "+" : ""}${z}σ`}</Txt>
            </g>
          ))}
          <Txt x={340} y={24} size={14} weight={700}>{`Normal(μ = ${s.mu}, σ = ${s.sd}) — ${t.desc}`}</Txt>
          <Txt x={340} y={298} size={13} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `Estimate: ${s.pick} ${ok ? "✓" : "✗"}` : "Shade the target region and pick its percent"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Mean μ" min={50} max={90} step={5} value={s.mu} on={(mu) => set({ mu })} />
          <Slider label="Std dev σ" min={2} max={10} step={1} value={s.sd} on={(sd) => set({ sd })} />
          <Btn active={s.band === "1sd"} on={() => set({ band: "1sd" })}>Shade ±1σ</Btn>
          <Btn active={s.band === "2sd"} on={() => set({ band: "2sd" })}>Shade ±2σ</Btn>
          <Btn active={s.band === "tail1"} on={() => set({ band: "tail1" })}>Shade &gt; +1σ</Btn>
          <Btn active={s.band === "tail2"} on={() => set({ band: "tail2" })}>Shade &gt; +2σ</Btn>
          {t.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} label={`Percent ${ch}`} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Confirmed: ${t.desc} holds about ${t.wantPct} regardless of what μ and σ are.`
        : "Changing μ or σ shifts and stretches the axis labels, while the empirical percentages (68%, 95%, 16%, 2.5%) stay fixed."
    };
  }
});

/* ------------------------------ U7.M2 Residual & Correlation Lab ------------------------------ */
interface CorrState {
  dy: number;
  pick: string | null;
}
interface CorrMission {
  prompt: string;
  wantPick: string;
  choices: readonly string[];
  /** Dots for plots A, B, C. The correlation shown is always calculated from the dots on screen. */
  plots: readonly { id: string; pts: ReadonlyArray<readonly [number, number]> }[];
}
type Pts = ReadonlyArray<readonly [number, number]>;
/** Least-squares line and correlation of a set of dots. */
export function fitOf(pts: Pts): { line: (x: number) => number; r: number } {
  const n = pts.length;
  const mx = pts.reduce((t, [x]) => t + x, 0) / n;
  const my = pts.reduce((t, [, y]) => t + y, 0) / n;
  const sxx = pts.reduce((t, [x]) => t + (x - mx) ** 2, 0);
  const syy = pts.reduce((t, [, y]) => t + (y - my) ** 2, 0);
  const sxy = pts.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0);
  return { line: (x) => my + (sxy / sxx) * (x - mx), r: sxy / Math.sqrt(sxx * syy) };
}
/** Dots on screen: the slider moves Plot C's middle dot `dy / 2` above or below its line. */
export function shownPts(plots: readonly { id: string; pts: Pts }[], idx: number, dy: number): Pts {
  const pts = plots[idx]!.pts;
  if (idx !== 2) return pts;
  const { line } = fitOf(pts);
  return pts.map(([x, y], i) => (i === 2 ? ([x, line(x) + dy * 0.5] as const) : ([x, y] as const)));
}
export const CORR_MISSIONS: readonly CorrMission[] = [
  {
    prompt: "Mission 1: Compare the three scatterplots A, B, C and order them from STRONGEST to WEAKEST linear correlation (by |r|).",
    wantPick: "A, C, B",
    choices: ["A, B, C", "A, C, B", "C, A, B"],
    plots: [
      { id: "A", pts: [[1, 1.5], [2, 1.6], [3, 3.0], [4, 4.4], [5, 4.5]] },
      { id: "B", pts: [[1, 3.4], [2, 1.0], [3, 3.0], [4, 5.0], [5, 2.6]] },
      { id: "C", pts: [[1, 5.0], [2, 2.7], [3, 3.0], [4, 3.3], [5, 1.0]] }
    ]
  },
  {
    prompt: "Mission 2: Remember strength uses |r| (negative can be stronger than positive!). Order A, B, C from STRONGEST to WEAKEST.",
    wantPick: "B, A, C",
    choices: ["A, B, C", "B, A, C", "C, B, A"],
    plots: [
      { id: "A", pts: [[1, 2.5], [2, 1.0], [3, 3.0], [4, 5.0], [5, 3.5]] },
      { id: "B", pts: [[1, 4.5], [2, 4.5], [3, 3.0], [4, 1.5], [5, 1.5]] },
      { id: "C", pts: [[1, 4.3], [2, 1.2], [3, 3.0], [4, 4.8], [5, 1.7]] }
    ]
  },
  {
    prompt: "Mission 3: Adjust the test point on the right to see its residual (Actual - Predicted), and order A, B, C from STRONGEST to WEAKEST.",
    wantPick: "C, B, A",
    choices: ["A, B, C", "B, C, A", "C, B, A"],
    plots: [
      { id: "A", pts: [[1, 1.7], [2, 4.6], [3, 3.0], [4, 1.4], [5, 4.3]] },
      { id: "B", pts: [[1, 0.9], [2, 3.7], [3, 3.0], [4, 2.3], [5, 5.1]] },
      { id: "C", pts: [[1, 5.1], [2, 3.4], [3, 3.0], [4, 2.6], [5, 0.9]] }
    ]
  }
];
const corrDone = (m: number, s: CorrState) => s.pick === CORR_MISSIONS[m]!.wantPick;

export const u7m2 = defineLab<CorrState>({
  id: "U7.M2",
  title: "Residual & Correlation Lab",
  skillId: "U7.S2",
  custom: (
    <Try
      inputs={[["Actual y", 28], ["Predicted y-hat", 25]]}
      fn={(actual, pred) => {
        const res = actual - pred;
        return `Residual = ${fmt(actual)} - ${fmt(pred)} = ${res >= 0 ? `+${fmt(res)}` : fmt(res)} (${res > 0 ? "above" : res < 0 ? "below" : "on"} the line)`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: CORR_MISSIONS[m]!.prompt,
    init: { dy: 2, pick: null },
    done: (s) => corrDone(m, s),
    solve: { dy: 2, pick: CORR_MISSIONS[m]!.wantPick }
  })),
  view: ({ s, set, m }) => {
    const task = CORR_MISSIONS[m]!;
    const ok = corrDone(m, s);
    return {
      stage: (
        <g>
          {task.plots.map((pl, idx) => {
            const ox = 20 + idx * 218;
            const P = plane(0, 6, 0, 6, { x: ox, y: 26, w: 200, h: 190, px: 20, py: 18, gx: 2, gy: 2, labels: false });
            const lineF = fitOf(pl.pts).line;
            const dots = shownPts(task.plots, idx, s.dy);
            const r = fitOf(dots).r;
            return (
              <g key={pl.id}>
                <Txt x={ox + 100} y={20} size={13} weight={700}>{`Plot ${pl.id} (r = ${r.toFixed(2)})`}</Txt>
                {P.el}
                <Curve f={lineF} x0={0.5} x1={5.5} y0={0} y1={6} P={P} tone={TONE.secondary} dashed width={2} />
                {dots.map(([x, yVal], pi) => {
                  return (
                    <g key={pi}>
                      <line x1={P.X(x)} y1={P.Y(lineF(x))} x2={P.X(x)} y2={P.Y(yVal)} stroke={TONE.error} stroke-width={1.5} />
                      <Dot x={P.X(x)} y={P.Y(yVal)} tone={TONE.primary} r={4.5} />
                    </g>
                  );
                })}
                <Txt x={ox + 100} y={232} size={11} tone="var(--text-muted)">{`|r| = ${Math.abs(r).toFixed(2)}`}</Txt>
              </g>
            );
          })}
          <Txt x={340} y={268} size={12}>
            {`Plot C middle dot: Actual - Predicted = ${s.dy * 0.5 >= 0 ? `+${fmt(s.dy * 0.5)}` : fmt(s.dy * 0.5)} (${s.dy > 0 ? "above line" : s.dy < 0 ? "below line" : "on line"})`}
          </Txt>
          <Txt x={340} y={296} size={13} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `Order chosen: ${s.pick} ${ok ? "✓" : "✗"}` : "Pick strongest-to-weakest order below"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Shift Plot C residual" min={-3} max={3} step={1} value={s.dy} on={(dy) => set({ dy })} />
          {task.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} label={`Order ${ch}`} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Correct order: ${task.wantPick}. Strength depends on |r| (closeness to 1), regardless of positive or negative slope.`
        : "Compare how tightly the dots hug the dashed line (larger |r| means stronger correlation, even when r is negative)."
    };
  }
});

/* ------------------------------ U7.M3 Two-Way Table Conditional Lab ------------------------------ */
interface TableState {
  /** Which denominator scope the student highlighted. */
  scope: "all" | "tea" | "coffee" | "morning";
  pick: string | null;
}
// Table: Morning/Afternoon x Tea/Coffee (total 100)
// Tea: 24 morning, 16 afternoon (40 total)
// Coffee: 36 morning, 24 afternoon (60 total)
// Totals: 60 morning, 40 afternoon, 100 grand total
interface TableMission {
  prompt: string;
  wantScope: TableState["scope"];
  wantPick: string;
  choices: readonly string[];
  cell: [number, number]; // [row 0=Tea 1=Coffee, col 0=Morning 1=Afternoon]
}
const TABLE_MISSIONS: readonly TableMission[] = [
  {
    prompt: "Mission 1: Find P(Morning | Tea). Highlight the Tea row as your denominator, then pick the fraction.",
    wantScope: "tea",
    wantPick: "24/40",
    choices: ["24/100", "24/60", "24/40"],
    cell: [0, 0]
  },
  {
    prompt: "Mission 2: Find P(Tea | Morning). Highlight the Morning column as your denominator, then pick the fraction.",
    wantScope: "morning",
    wantPick: "24/60",
    choices: ["24/40", "24/60", "24/100"],
    cell: [0, 0]
  },
  {
    prompt: "Mission 3: Find P(Afternoon | Coffee). Highlight the Coffee row as your denominator, then pick the fraction.",
    wantScope: "coffee",
    wantPick: "24/60",
    choices: ["24/40", "24/60", "24/100"],
    cell: [1, 1]
  }
];
const tableDone = (m: number, s: TableState) => s.scope === TABLE_MISSIONS[m]!.wantScope && s.pick === TABLE_MISSIONS[m]!.wantPick;

export const u7m3 = defineLab<TableState>({
  id: "U7.M3",
  title: "Two-Way Table Conditional Lab",
  skillId: "U7.S4",
  custom: (
    <Try
      inputs={[["Both A and B (numerator)", 24], ["Given group B total (denominator)", 40]]}
      fn={(num, den) => (den <= 0 ? "Denominator must be positive." : `P(A | B) = ${fmt(num)} / ${fmt(den)} = ${fmt(num / den)} (${fmt((num / den) * 100)}%)`)}
    />
  ),
  missions: three((m) => ({
    prompt: TABLE_MISSIONS[m]!.prompt,
    init: { scope: "all", pick: null },
    done: (s) => tableDone(m, s),
    solve: { scope: TABLE_MISSIONS[m]!.wantScope, pick: TABLE_MISSIONS[m]!.wantPick }
  })),
  view: ({ s, set, m }) => {
    const t = TABLE_MISSIONS[m]!;
    const rows = [
      { name: "Tea", vals: [24, 16, 40] },
      { name: "Coffee", vals: [36, 24, 60] },
      { name: "Total", vals: [60, 40, 100] }
    ] as const;
    const cols = ["Morning", "Afternoon", "Row Total"] as const;
    const inScope = (rIdx: number, cIdx: number) =>
      s.scope === "all" ||
      (s.scope === "tea" && rIdx === 0) ||
      (s.scope === "coffee" && rIdx === 1) ||
      (s.scope === "morning" && cIdx === 0);
    const ok = tableDone(m, s);
    return {
      stage: (
        <g>
          <Txt x={340} y={28} size={14} weight={700}>Beverage Preference × Time of Day (n = 100)</Txt>
          {cols.map((c, ci) => (
            <Txt key={c} x={240 + ci * 130} y={64} size={12} weight={700}>{c}</Txt>
          ))}
          {rows.map((row, ri) => (
            <g key={row.name}>
              <Txt x={110} y={108 + ri * 52} size={13} weight={700}>{row.name}</Txt>
              {row.vals.map((v, ci) => {
                const isTarget = ri === t.cell[0] && ci === t.cell[1];
                const hi = inScope(ri, ci);
                const x = 180 + ci * 130;
                const y = 78 + ri * 52;
                return (
                  <g key={ci}>
                    <rect
                      x={x}
                      y={y}
                      width={120}
                      height={44}
                      rx={6}
                      fill={isTarget ? TONE.primary : hi ? TONE.secondary : "var(--bg-card)"}
                      fill-opacity={isTarget ? 0.9 : hi ? 0.22 : 1}
                      stroke={isTarget ? TONE.primary : hi ? TONE.secondary : TONE.axis}
                      stroke-width={isTarget ? 2.5 : 1.5}
                    />
                    <Txt x={x + 60} y={y + 27} size={14} weight={700} tone={isTarget ? "var(--bg-card)" : "var(--text-primary)"}>
                      {isTarget ? `${v} ★` : v}
                    </Txt>
                  </g>
                );
              })}
            </g>
          ))}
          <Txt x={340} y={266} size={13}>
            {`Highlighted denominator group: ${s.scope === "all" ? "Grand Total (100)" : s.scope === "tea" ? "Tea Row (40)" : s.scope === "coffee" ? "Coffee Row (60)" : "Morning Column (60)"}`}
          </Txt>
          <Txt x={340} y={296} size={13} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `Selected ${s.pick} ${ok ? "✓" : "✗"}` : "Highlight the 'given' group and pick the fraction"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Btn active={s.scope === "tea"} on={() => set({ scope: "tea" })}>Given: Tea (40)</Btn>
          <Btn active={s.scope === "coffee"} on={() => set({ scope: "coffee" })}>Given: Coffee (60)</Btn>
          <Btn active={s.scope === "morning"} on={() => set({ scope: "morning" })}>Given: Morning (60)</Btn>
          <Btn active={s.scope === "all"} on={() => set({ scope: "all" })}>All (100)</Btn>
          {t.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} label={`Fraction ${ch}`} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Spot on: the word after 'given' shrinks the denominator to that row or column total, giving ${t.wantPick}.`
        : "Look at what follows the vertical bar '|' (or 'given that'): highlight that row or column first to read the right denominator."
    };
  }
});

export const U7_LABS: DefinedLab[] = [u7m1, u7m2, u7m3];
