/**
 * Shared click-first Micro-Lab scaffolding for Algebra 1:
 * - `defineLab`, `Btn`, bordered `Stepper` (zero dragging), `NumField`, `Try`
 * - Exact rational formatters for both SVG readouts and KaTeX takeaways (no `1.33` or `2/3x`)
 * - Clipped `plane()` with BOTH x- and y-axis tick numbers + axis letters
 * - Halo-backed `Dot` labels and phone-wrapping `Txt`
 */
import { render } from "preact";
import type { ComponentChildren } from "preact";
import { useId, useState } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { Rational } from "@vdm/math-kernel";
import { MicroLabShell } from "../../../packages/core/lessons/MicroLab.tsx";
import { withPredictions, type PredictQuestion } from "../../../packages/core/lessons/predict.tsx";

export { number, pick } from "../../../packages/core/lessons/predict.tsx";

export interface Mission<S> {
  prompt: string;
  init: S;
  done(s: S): boolean;
  solve: Partial<S>;
  /** What the student predicts before the lab opens. */
  predict: readonly PredictQuestion[];
  /** Changes to `init` for drawing the question while the student predicts. */
  show?: Partial<S>;
}

export interface LabView {
  stage: ComponentChildren;
  controls?: ComponentChildren;
  takeaway: string;
  custom?: ComponentChildren;
}

export interface LabContext<S> {
  s: S;
  set(patch: Partial<S>): void;
  m: number;
  /** False while the student is still predicting: hide every result. */
  known: boolean;
}

export interface LabDef<S extends object> {
  id: string;
  title: string;
  skillId: string;
  viewBox?: string;
  missions: readonly [Mission<S>, Mission<S>, Mission<S>];
  custom?: ComponentChildren;
  view(c: LabContext<S>): LabView;
}

type PredictLab<S extends object> = ReturnType<typeof withPredictions<S, LabDef<S>>>;

function Lab<S extends object>(props: { def: PredictLab<S>; onComplete(): void }) {
  const { def } = props;
  const [m, setM] = useState(0);
  const [s, setS] = useState(def.missions[0].init);
  const [hist, setHist] = useState<(typeof s)[]>([]);
  const finished = m >= def.missions.length;
  const mission = def.missions[Math.min(m, def.missions.length - 1)]!;
  const set = (patch: Partial<typeof s>) => {
    setHist((h) => [...h.slice(-30), s]);
    setS({ ...s, ...patch });
  };
  const ok = !finished && mission.done(s);
  const next = () => {
    const n = m + 1;
    setM(n);
    setHist([]);
    if (n >= def.missions.length) props.onComplete();
    else setS(def.missions[n]!.init);
  };
  const v = def.view({ s, set, m: Math.min(m, def.missions.length - 1) });
  return (
    <MicroLabShell
      title={def.title}
      skillId={def.skillId}
      {...(def.viewBox ? { viewBox: def.viewBox } : {})}
      mission={finished ? "All 3 missions complete. Reset to run them again." : mission.prompt}
      missionIndex={m}
      missionCount={def.missions.length}
      takeaway={finished ? "Nice work — you have practiced every pattern in this lab." : ok ? `✓ Mission done. ${v.takeaway}` : v.takeaway}
      onReset={() => {
        setM(0);
        setHist([]);
        setS(def.missions[0].init);
      }}
      {...(hist.length ? { onUndo: () => (setS(hist[hist.length - 1]!), setHist(hist.slice(0, -1))) } : {})}
      {...(ok ? { onNext: next } : {})}
      {...(v.controls ? { controls: v.controls } : {})}
      {...(def.custom ?? v.custom ? { custom: def.custom ?? v.custom } : {})}
    >
      {finished ? null : v.stage}
    </MicroLabShell>
  );
}

export type DefinedLab = MicroLab & { def: PredictLab<any> };

export function defineLab<S extends object>(raw: LabDef<S>): DefinedLab {
  const def = withPredictions<S, LabDef<S>>(raw);
  return {
    id: def.id,
    title: def.title,
    skillId: def.skillId,
    def,
    mount(container, ctx) {
      const el = container as unknown as HTMLElement;
      render(<Lab def={def} onComplete={ctx.onComplete} />, el);
      return () => render(null, el);
    }
  };
}

export function fs(n: number): number {
  const phone = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 520px)").matches;
  return phone ? Math.round(Math.max(n * 1.2, Math.min(n * 1.65, 20)) * 10) / 10 : n;
}

export function Btn(props: { on(): void; children: ComponentChildren; active?: boolean; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      class={`btn btn-sm${props.active ? " btn-primary" : ""}`}
      aria-pressed={props.active ?? false}
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.on}
    >
      {props.children}
    </button>
  );
}

/** Click-first grouped stepper pill (zero dragging, clear boundaries on desktop & phone). */
export function Stepper(props: { label: string; value: number; min: number; max: number; step?: number; on(v: number): void; format?(v: number): string }) {
  const step = props.step ?? 1;
  const round = (x: number) => Math.round(x * 1000) / 1000;
  const dec = () => props.on(Math.max(props.min, round(props.value - step)));
  const inc = () => props.on(Math.min(props.max, round(props.value + step)));
  return (
    <div
      role="group"
      aria-label={props.label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "2px 6px",
        border: "1px solid var(--svg-grid)",
        borderRadius: "8px",
        background: "var(--bg-card)"
      }}
    >
      <span style={{ fontSize: "0.85em", color: "var(--text-muted)", paddingRight: "2px" }}>{props.label}</span>
      <button type="button" class="btn btn-sm" aria-label={`Decrease ${props.label}`} disabled={props.value <= props.min} onClick={dec}>
        −
      </button>
      <strong style={{ minWidth: "24px", textAlign: "center" }}>{props.format ? props.format(props.value) : props.value}</strong>
      <button type="button" class="btn btn-sm" aria-label={`Increase ${props.label}`} disabled={props.value >= props.max} onClick={inc}>
        +
      </button>
    </div>
  );
}

/** Vertical stack helper for clean 2-row control layouts with zero awkward orphans. */
export function ControlRows(props: { children: ComponentChildren }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", alignItems: "center" }}>
      {props.children}
    </div>
  );
}

export function NumField(props: { label: string; value: number; on(v: number): void; min?: number; max?: number; step?: number }) {
  return (
    <label class="row-wrap">
      <span>{props.label}</span>
      <input
        class="input-sm"
        type="number"
        value={props.value}
        {...(props.min !== undefined ? { min: props.min } : {})}
        {...(props.max !== undefined ? { max: props.max } : {})}
        step={props.step ?? 1}
        aria-label={props.label}
        onInput={(e) => {
          const n = Number((e.currentTarget as HTMLInputElement).value);
          if (Number.isFinite(n)) props.on(n);
        }}
      />
    </label>
  );
}

/* ------------------------------ Exact Fraction Formatters ------------------------------ */

export function rat(num: number, den = 1): Rational {
  return Rational.of(BigInt(Math.round(num)), BigInt(Math.round(den)));
}

/** Plain SVG-friendly exact rational (`4/3`, `−1/2`, `5`). */
export function ratText(r: Rational): string {
  if (r.isInteger()) return r.n < 0n ? `−${-r.n}` : String(r.n);
  return r.n < 0n ? `−${-r.n}/${r.d}` : `${r.n}/${r.d}`;
}

/** KaTeX exact rational (`\frac{4}{3}`, `-\frac{1}{2}`, `5`). */
export function ratLatex(r: Rational): string {
  return r.toLatex();
}

/** Unambiguous SVG linear equation (`y = (2/3)x + 4/3`, `y = −2x + 5`, `y = x − 1`). */
export function linearSvg(m: Rational, b: Rational): string {
  if (m.isZero()) return `y = ${ratText(b)}`;
  let mx: string;
  if (m.eq(1)) mx = "x";
  else if (m.eq(-1)) mx = "−x";
  else if (m.isInteger()) mx = `${ratText(m)}x`;
  else mx = `(${ratText(m)})x`;

  if (b.isZero()) return `y = ${mx}`;
  const sign = b.sign() > 0 ? "+" : "−";
  return `y = ${mx} ${sign} ${ratText(b.abs())}`;
}

/** Crisp KaTeX linear equation (`y = \frac{2}{3}x + \frac{4}{3}`). */
export function linearLatex(m: Rational, b: Rational): string {
  if (m.isZero()) return `y = ${ratLatex(b)}`;
  let mx: string;
  if (m.eq(1)) mx = "x";
  else if (m.eq(-1)) mx = "-x";
  else mx = `${ratLatex(m)}x`;

  if (b.isZero()) return `y = ${mx}`;
  const sign = b.sign() > 0 ? "+" : "-";
  return `y = ${mx} ${sign} ${ratLatex(b.abs())}`;
}

export const W = 680;
export const H = 320;

export const TONE = {
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)",
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)"
} as const;

export interface Plane {
  X(x: number): number;
  Y(y: number): number;
  clipId: string;
  el: ComponentChildren;
}

export function plane(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  o: {
    x?: number;
    y?: number;
    w?: number;
    h?: number;
    px?: number;
    py?: number;
    gx?: number;
    gy?: number;
    labels?: boolean;
    xLabel?: string;
    yLabel?: string;
  } = {}
): Plane {
  const rawId = useId();
  const clipId = `clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ox = o.x ?? 0;
  const oy = o.y ?? 0;
  const w = o.w ?? W;
  const h = o.h ?? H;
  const px = o.px ?? 36;
  const py = o.py ?? 24;
  const plotLeft = ox + px;
  const plotRight = ox + w - px;
  const plotTop = oy + py;
  const plotBottom = oy + h - py;
  const X = (x: number) => plotLeft + ((x - x0) / (x1 - x0)) * (plotRight - plotLeft);
  const Y = (y: number) => plotBottom - ((y - y0) / (y1 - y0)) * (plotBottom - plotTop);
  const gx = o.gx ?? 1;
  const gy = o.gy ?? 1;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = Math.ceil(x0 / gx) * gx; x <= x1 + 1e-9; x += gx) xs.push(Math.round(x * 1e6) / 1e6);
  for (let y = Math.ceil(y0 / gy) * gy; y <= y1 + 1e-9; y += gy) ys.push(Math.round(y * 1e6) / 1e6);
  const xAxisY = Y(Math.max(y0, Math.min(0, y1)));
  const yAxisX = X(Math.max(x0, Math.min(0, x1)));

  return {
    X,
    Y,
    clipId,
    el: (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect x={plotLeft} y={plotTop} width={plotRight - plotLeft} height={plotBottom - plotTop} />
          </clipPath>
        </defs>
        <rect x={plotLeft} y={plotTop} width={plotRight - plotLeft} height={plotBottom - plotTop} fill="var(--bg-card)" stroke={TONE.grid} stroke-width={1} />
        {xs.map((x) => (
          <line key={`gx${x}`} x1={X(x)} y1={plotTop} x2={X(x)} y2={plotBottom} stroke={TONE.grid} stroke-width={1} />
        ))}
        {ys.map((y) => (
          <line key={`gy${y}`} x1={plotLeft} y1={Y(y)} x2={plotRight} y2={Y(y)} stroke={TONE.grid} stroke-width={1} />
        ))}
        {y0 <= 0 && y1 >= 0 ? <line x1={plotLeft} y1={Y(0)} x2={plotRight} y2={Y(0)} stroke={TONE.axis} stroke-width={2} /> : null}
        {x0 <= 0 && x1 >= 0 ? <line x1={X(0)} y1={plotTop} x2={X(0)} y2={plotBottom} stroke={TONE.axis} stroke-width={2} /> : null}
        {o.labels
          ? xs
              .filter((x) => x !== 0 && Math.abs(x - x0) > 1e-9 && Math.abs(x - x1) > 1e-9)
              .map((x) => (
                <text
                  key={`lx${x}`}
                  x={X(x)}
                  y={xAxisY > plotBottom - 16 ? plotBottom + 14 : xAxisY + 14}
                  font-size={fs(10.5)}
                  text-anchor="middle"
                  fill="var(--text-muted)"
                  paint-order="stroke"
                  stroke="var(--bg-card)"
                  stroke-width={3}
                >
                  {x < 0 ? `−${-x}` : x}
                </text>
              ))
          : null}
        {o.labels
          ? ys
              .filter((y) => y !== 0 && Math.abs(y - y0) > 1e-9 && Math.abs(y - y1) > 1e-9)
              .map((y) => (
                <text
                  key={`ly${y}`}
                  x={yAxisX < plotLeft + 22 ? plotLeft - 6 : yAxisX - 6}
                  y={Y(y) + 3.5}
                  font-size={fs(10.5)}
                  text-anchor="end"
                  fill="var(--text-muted)"
                  paint-order="stroke"
                  stroke="var(--bg-card)"
                  stroke-width={3}
                >
                  {y < 0 ? `−${-y}` : y}
                </text>
              ))
          : null}
        {o.labels ? (
          <>
            <text x={plotRight - 4} y={xAxisY - 6} font-size={fs(11)} font-style="italic" font-weight={700} text-anchor="end" fill="var(--text-muted)">
              {o.xLabel ?? "x"}
            </text>
            <text x={yAxisX + 7} y={plotTop + 12} font-size={fs(11)} font-style="italic" font-weight={700} text-anchor="start" fill="var(--text-muted)">
              {o.yLabel ?? "y"}
            </text>
          </>
        ) : null}
      </g>
    )
  };
}

/** Crisp rounded side-panel card inside SVG stages. */
export function Panel(props: { x: number; y: number; w: number; h: number; tone?: string; active?: boolean; children?: ComponentChildren }) {
  const stroke = props.active ? (props.tone ?? TONE.primary) : TONE.grid;
  return (
    <g>
      <rect
        x={props.x}
        y={props.y}
        width={props.w}
        height={props.h}
        rx={10}
        fill={props.active ? (props.tone ?? TONE.primary) : "var(--bg-card)"}
        fill-opacity={props.active ? 0.08 : 1}
        stroke={stroke}
        stroke-width={props.active ? 2 : 1.25}
      />
      {props.children}
    </g>
  );
}

export function NumberLineBase(props: { min: number; max: number; step?: number; y?: number; x0?: number; x1?: number }) {
  const step = props.step ?? 1;
  const y = props.y ?? 160;
  const x0 = props.x0 ?? 50;
  const x1 = props.x1 ?? 630;
  const X = (v: number) => x0 + ((v - props.min) / (props.max - props.min)) * (x1 - x0);
  const ticks: number[] = [];
  for (let v = props.min; v <= props.max; v += step) ticks.push(v);
  return (
    <g>
      <line x1={x0 - 12} y1={y} x2={x1 + 12} y2={y} stroke={TONE.axis} stroke-width={2} />
      <polygon points={`${x0 - 18},${y} ${x0 - 8},${y - 5} ${x0 - 8},${y + 5}`} fill={TONE.axis} />
      <polygon points={`${x1 + 18},${y} ${x1 + 8},${y - 5} ${x1 + 8},${y + 5}`} fill={TONE.axis} />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={y - 7} x2={X(v)} y2={y + 7} stroke={v === 0 ? TONE.axis : TONE.grid} stroke-width={v === 0 ? 2.2 : 1.3} />
          <text x={X(v)} y={y + 24} font-size={fs(12)} text-anchor="middle" fill={v === 0 ? "var(--text-primary)" : "var(--text-muted)"} font-weight={v === 0 ? 700 : 400}>
            {v < 0 ? `−${-v}` : v}
          </text>
        </g>
      ))}
    </g>
  );
}

export function Dot(props: {
  x: number;
  y: number;
  tone?: string;
  open?: boolean;
  r?: number;
  label?: string;
  dx?: number;
  dy?: number;
  anchor?: "start" | "middle" | "end";
}) {
  const tone = props.tone ?? TONE.primary;
  return (
    <g>
      <circle cx={props.x} cy={props.y} r={props.r ?? 6} fill={props.open ? "var(--bg-card)" : tone} stroke={tone} stroke-width={2.5} />
      {props.label ? (
        <text
          x={props.x + (props.dx ?? 10)}
          y={props.y + (props.dy ?? -10)}
          font-size={fs(12)}
          font-weight={700}
          text-anchor={props.anchor ?? "start"}
          fill="var(--text-primary)"
          paint-order="stroke"
          stroke="var(--bg-card)"
          stroke-width={4}
          stroke-linejoin="round"
        >
          {props.label}
        </text>
      ) : null}
    </g>
  );
}

/** Rough text width in em: capitals are wide, spaces and punctuation are narrow. */
function textEm(text: string, bold: boolean): number {
  let em = 0;
  for (const ch of text) em += /[\s.,:;()'!|]/.test(ch) ? 0.29 : /[A-ZΔ→&]/.test(ch) ? 0.68 : 0.53;
  return bold ? em : em * 0.95;
}

function splitLines(text: string, max: number, bold: boolean): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && textEm(cur + " " + w, bold) > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  return out;
}

export function Txt(props: { x: number; y: number; children: ComponentChildren; size?: number; anchor?: "start" | "middle" | "end"; tone?: string; weight?: number; italic?: boolean }) {
  const size = fs(props.size ?? 13);
  const anchor = props.anchor ?? "middle";
  const text = typeof props.children === "string" ? props.children : null;
  const room = Math.max(120, anchor === "start" ? 672 - props.x : anchor === "end" ? props.x - 8 : 2 * Math.min(props.x, 680 - props.x) - 16);
  const bold = Boolean(props.weight);
  const wrap = text !== null && size !== (props.size ?? 13) && textEm(text, bold) * size > room;
  const lines = wrap ? splitLines(text, room / size, bold) : null;
  return (
    <text
      x={props.x}
      y={lines && props.y > 160 ? props.y - (lines.length - 1) * size * 1.15 : props.y}
      font-size={size}
      text-anchor={anchor}
      fill={props.tone ?? "var(--text-primary)"}
      {...(props.weight ? { "font-weight": props.weight } : {})}
      {...(props.italic ? { "font-style": "italic" } : {})}
    >
      {lines ? lines.map((ln, i) => <tspan key={i} x={props.x} dy={i === 0 ? 0 : size * 1.15}>{ln}</tspan>) : props.children}
    </text>
  );
}

export const fmt = (n: number) => String(Math.round(n * 100) / 100);

export function Try(props: { inputs: ReadonlyArray<readonly [string, number]>; fn(...v: number[]): string }) {
  const [vals, setVals] = useState<number[]>(props.inputs.map((i) => i[1]));
  return (
    <div class="row-wrap">
      {props.inputs.map(([label], i) => (
        <NumField key={label} label={label} value={vals[i]!} on={(n) => setVals(vals.map((v, j) => (j === i ? n : v)))} />
      ))}
      <span aria-live="polite" data-try-result>
        {props.fn(...vals)}
      </span>
    </div>
  );
}
