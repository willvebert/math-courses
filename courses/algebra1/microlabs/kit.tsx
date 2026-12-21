/**
 * Shared click-first Micro-Lab scaffolding for Algebra 1 (`defineLab`, `Stepper`, `Btn`, CSS-tokenized SVG helpers).
 * Lab files are lazy chunks: only Study Desk's dynamic `import()` loads them, never Drill.
 */
import { render } from "preact";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { MicroLabShell } from "../../../packages/core/lessons/MicroLab.tsx";

export interface Mission<S> {
  prompt: string;
  init: S;
  done(s: S): boolean;
  solve: Partial<S>;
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

function Lab<S extends object>(props: { def: LabDef<S>; onComplete(): void }) {
  const { def } = props;
  const [m, setM] = useState(0);
  const [s, setS] = useState<S>(def.missions[0].init);
  const [hist, setHist] = useState<S[]>([]);
  const finished = m >= def.missions.length;
  const mission = def.missions[Math.min(m, def.missions.length - 1)]!;
  const set = (patch: Partial<S>) => {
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

export type DefinedLab = MicroLab & { def: LabDef<any> };

export function defineLab<S extends object>(def: LabDef<S>): DefinedLab {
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
      class={`btn btn-sm ${props.active ? "btn-primary" : "btn-ghost"}`}
      aria-pressed={props.active ?? false}
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.on}
    >
      {props.children}
    </button>
  );
}

/** Click-first touch-sized stepper control (zero dragging). */
export function Stepper(props: { label: string; value: number; min: number; max: number; step?: number; on(v: number): void; format?(v: number): string }) {
  const step = props.step ?? 1;
  const round = (x: number) => Math.round(x * 1000) / 1000;
  const dec = () => props.on(Math.max(props.min, round(props.value - step)));
  const inc = () => props.on(Math.min(props.max, round(props.value + step)));
  return (
    <div class="row-wrap" role="group" aria-label={props.label}>
      <span>{props.label}:</span>
      <button type="button" class="btn btn-sm btn-ghost" aria-label={`Decrease ${props.label}`} disabled={props.value <= props.min} onClick={dec}>
        −
      </button>
      <strong>{props.format ? props.format(props.value) : props.value}</strong>
      <button type="button" class="btn btn-sm btn-ghost" aria-label={`Increase ${props.label}`} disabled={props.value >= props.max} onClick={inc}>
        +
      </button>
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
  el: ComponentChildren;
}

export function plane(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  o: { x?: number; y?: number; w?: number; h?: number; px?: number; py?: number; gx?: number; gy?: number; labels?: boolean } = {}
): Plane {
  const ox = o.x ?? 0;
  const oy = o.y ?? 0;
  const w = o.w ?? W;
  const h = o.h ?? H;
  const px = o.px ?? 40;
  const py = o.py ?? 24;
  const X = (x: number) => ox + px + ((x - x0) / (x1 - x0)) * (w - 2 * px);
  const Y = (y: number) => oy + h - py - ((y - y0) / (y1 - y0)) * (h - 2 * py);
  const gx = o.gx ?? 1;
  const gy = o.gy ?? 1;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = Math.ceil(x0 / gx) * gx; x <= x1 + 1e-9; x += gx) xs.push(Math.round(x * 1e6) / 1e6);
  for (let y = Math.ceil(y0 / gy) * gy; y <= y1 + 1e-9; y += gy) ys.push(Math.round(y * 1e6) / 1e6);
  return {
    X,
    Y,
    el: (
      <g>
        {xs.map((x) => (
          <line key={`gx${x}`} x1={X(x)} y1={Y(y0)} x2={X(x)} y2={Y(y1)} stroke={TONE.grid} stroke-width={1} />
        ))}
        {ys.map((y) => (
          <line key={`gy${y}`} x1={X(x0)} y1={Y(y)} x2={X(x1)} y2={Y(y)} stroke={TONE.grid} stroke-width={1} />
        ))}
        {y0 <= 0 && y1 >= 0 ? <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke={TONE.axis} stroke-width={2} /> : null}
        {x0 <= 0 && x1 >= 0 ? <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1)} stroke={TONE.axis} stroke-width={2} /> : null}
        {o.labels
          ? xs
              .filter((x) => x !== 0)
              .map((x) => (
                <text key={`lx${x}`} x={X(x)} y={Y(Math.max(y0, Math.min(0, y1))) + 14} font-size={fs(11)} text-anchor="middle" fill="var(--text-muted)">
                  {x}
                </text>
              ))
          : null}
      </g>
    )
  };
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
            {v}
          </text>
        </g>
      ))}
    </g>
  );
}

export function Dot(props: { x: number; y: number; tone?: string; open?: boolean; r?: number; label?: string; dx?: number; dy?: number }) {
  const tone = props.tone ?? TONE.primary;
  return (
    <g>
      <circle cx={props.x} cy={props.y} r={props.r ?? 6} fill={props.open ? "var(--bg-card)" : tone} stroke={tone} stroke-width={2.5} />
      {props.label ? (
        <text x={props.x + (props.dx ?? 10)} y={props.y + (props.dy ?? -10)} font-size={fs(12)} font-weight={700} fill="var(--text-primary)">
          {props.label}
        </text>
      ) : null}
    </g>
  );
}

export function Txt(props: { x: number; y: number; children: ComponentChildren; size?: number; anchor?: "start" | "middle" | "end"; tone?: string; weight?: number }) {
  const size = fs(props.size ?? 13);
  return (
    <text
      x={props.x}
      y={props.y}
      font-size={size}
      text-anchor={props.anchor ?? "middle"}
      fill={props.tone ?? "var(--text-primary)"}
      {...(props.weight ? { "font-weight": props.weight } : {})}
    >
      {props.children}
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
