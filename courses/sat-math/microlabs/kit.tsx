/**
 * Shared Micro-Lab scaffolding for the SAT cartridge. `defineLab` turns a declarative lab (3 missions, a state
 * object, a `view`) into a `MicroLab` mounted through the platform's 5-part `MicroLabShell`. Every control is a
 * click-first button, range input or text input (no required dragging), takeaways go to the shell's
 * `aria-live="polite"` strip, and every stroke/fill is a CSS custom property.
 * Lab files are lazy chunks: only the Study Desk's dynamic `import()` reaches them, never Drill.
 */
import { render } from "preact";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { MicroLabShell } from "../../../packages/core/lessons/MicroLab.tsx";
import { renderSvgNodes } from "../../../packages/core/visuals/Visual.tsx";
import { desmosSim } from "../visuals.ts";

export interface Mission<S> {
  /** Rich text (KaTeX `$...$`). */
  prompt: string;
  init: S;
  /** True once the student has done what the mission asks. */
  done(s: S): boolean;
  /** A state patch that satisfies `done` (used by tests and the workbench "show me"). */
  solve: Partial<S>;
}

export interface LabView {
  stage: ComponentChildren;
  controls?: ComponentChildren;
  /** Rich text shown in the live takeaway strip. */
  takeaway: string;
  custom?: ComponentChildren;
}

export interface LabContext<S> {
  s: S;
  set(patch: Partial<S>): void;
  /** Mission index (0-based). */
  m: number;
}

export interface LabDef<S extends object> {
  id: string;
  title: string;
  skillId: string;
  viewBox?: string;
  missions: readonly [Mission<S>, Mission<S>, Mission<S>];
  /** Content of the collapsed "Try Your Own Numbers" drawer (self-contained; see `Try`). */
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
      takeaway={finished ? "Nice work: you have seen every case this skill tests." : ok ? `✓ Mission done. ${v.takeaway}` : v.takeaway}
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

/* ------------------------------ controls ------------------------------ */
export function Btn(props: { on(): void; children: ComponentChildren; active?: boolean; disabled?: boolean; label?: string }) {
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

export function Slider(props: { label: string; min: number; max: number; step?: number; value: number; on(v: number): void }) {
  return (
    <label class="row-wrap">
      <span>{props.label}</span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        aria-label={props.label}
        onInput={(e) => props.on(Number((e.currentTarget as HTMLInputElement).value))}
      />
      <strong>{props.value}</strong>
    </label>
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

/* ------------------------------ SVG helpers ------------------------------ */
export const W = 680;
export const H = 320;

export interface Plane {
  X(x: number): number;
  Y(y: number): number;
  el: ComponentChildren;
}

/** Grid + axes in a `w`×`h` stage; unequal x/y scales are allowed (U1.M1 needs them). */
export function plane(x0: number, x1: number, y0: number, y1: number, o: { w?: number; h?: number; px?: number; py?: number; gx?: number; gy?: number; labels?: boolean } = {}): Plane {
  const w = o.w ?? W;
  const h = o.h ?? H;
  const px = o.px ?? 30;
  const py = o.py ?? 18;
  const X = (x: number) => px + ((x - x0) / (x1 - x0)) * (w - 2 * px);
  const Y = (y: number) => h - py - ((y - y0) / (y1 - y0)) * (h - 2 * py);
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
          <line key={`gx${x}`} x1={X(x)} y1={Y(y0)} x2={X(x)} y2={Y(y1)} stroke="var(--svg-grid)" stroke-width={1} />
        ))}
        {ys.map((y) => (
          <line key={`gy${y}`} x1={X(x0)} y1={Y(y)} x2={X(x1)} y2={Y(y)} stroke="var(--svg-grid)" stroke-width={1} />
        ))}
        {y0 <= 0 && y1 >= 0 ? <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke="var(--svg-axis)" stroke-width={2} /> : null}
        {x0 <= 0 && x1 >= 0 ? <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1)} stroke="var(--svg-axis)" stroke-width={2} /> : null}
        {o.labels ? (
          <>
            {xs
              .filter((x) => x !== 0)
              .map((x) => (
                <text key={`lx${x}`} x={X(x)} y={Y(Math.max(y0, Math.min(0, y1))) + 14} font-size={fs(10)} text-anchor="middle" fill="var(--text-muted)">
                  {x}
                </text>
              ))}
            {ys
              .filter((y) => y !== 0)
              .map((y) => (
                <text key={`ly${y}`} x={X(Math.max(x0, Math.min(0, x1))) - 6} y={Y(y) + 3.5} font-size={fs(10)} text-anchor="end" fill="var(--text-muted)">
                  {y}
                </text>
              ))}
            {y0 <= 0 && y1 >= 0 ? (
              <text x={X(x1) - 4} y={Y(0) - 6} font-size={fs(11)} font-weight={700} font-style="italic" text-anchor="end" fill="var(--text-muted)">
                x
              </text>
            ) : null}
            {x0 <= 0 && x1 >= 0 ? (
              <text x={X(0) + 8} y={Y(y1) + 10} font-size={fs(11)} font-weight={700} font-style="italic" text-anchor="start" fill="var(--text-muted)">
                y
              </text>
            ) : null}
          </>
        ) : null}
      </g>
    )
  };
}

/** Polyline from a function sampled over `[x0, x1]`, clipped to `[y0, y1]` (splitting at gaps). */
export function Curve(props: { f(x: number): number; x0: number; x1: number; y0: number; y1: number; P: Plane; tone?: string; dashed?: boolean; width?: number; n?: number }) {
  const n = props.n ?? 160;
  const segs: string[][] = [[]];
  for (let i = 0; i <= n; i++) {
    const x = props.x0 + ((props.x1 - props.x0) * i) / n;
    const y = props.f(x);
    if (!Number.isFinite(y) || y < props.y0 || y > props.y1) {
      if (segs[segs.length - 1]!.length) segs.push([]);
    } else segs[segs.length - 1]!.push(`${Math.round(props.P.X(x) * 10) / 10},${Math.round(props.P.Y(y) * 10) / 10}`);
  }
  return (
    <g>
      {segs
        .filter((s) => s.length > 1)
        .map((s, i) => (
          <polyline
            key={i}
            points={s.join(" ")}
            fill="none"
            stroke={props.tone ?? "var(--svg-curve-primary)"}
            stroke-width={props.width ?? 3}
            {...(props.dashed ? { "stroke-dasharray": "7,5" } : {})}
          />
        ))}
    </g>
  );
}

export function Dot(props: { x: number; y: number; tone?: string; open?: boolean; r?: number; label?: string; dx?: number; dy?: number }) {
  const tone = props.tone ?? "var(--svg-curve-primary)";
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

/**
 * SVG text sizes are in viewBox units, so a 680-wide figure shrinks 12px labels to about 5px on a phone.
 * On narrow screens lift small text to roughly 8px effective and larger text proportionally less.
 */
export function fs(n: number): number {
  const phone = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 520px)").matches;
  return phone ? Math.round(Math.max(n * 1.2, Math.min(n * 1.65, 20)) * 10) / 10 : n;
}

export function Txt(props: { x: number; y: number; children: ComponentChildren; size?: number; anchor?: "start" | "middle" | "end"; tone?: string; weight?: number; italic?: boolean }) {
  const size = fs(props.size ?? 13);
  const anchor = props.anchor ?? "middle";
  const text = typeof props.children === "string" ? props.children : null;
  // Long single-line captions would run off a phone-width figure at the larger text size: wrap them at a word boundary.
  // Room left in the 680-wide figure on the anchored side (text grows right from `start`, left from `end`, both ways from `middle`).
  const room = Math.max(120, anchor === "start" ? 672 - props.x : anchor === "end" ? props.x - 8 : 2 * Math.min(props.x, 680 - props.x) - 16);
  const wrap = text !== null && size !== (props.size ?? 13) && text.length * size * (props.weight ? 0.62 : 0.54) > room;
  const lines = wrap ? splitLines(text, Math.max(12, Math.floor(room / (size * (props.weight ? 0.62 : 0.54))))) : null;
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

function splitLines(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && (cur + " " + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  return out;
}

/** Offline Desmos-style viewport: the same declarative `sat-desmos-sim` renderer the lessons use. */
export function Sim(data: Record<string, unknown>) {
  return <g>{renderSvgNodes(desmosSim(data).nodes)}</g>;
}

export const TONE = {
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)",
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)"
} as const;

export const money = (n: number) => `$${Math.round(n * 100) / 100}`;
export const fmt = (n: number) => String(Math.round(n * 1000) / 1000);

/** Embeds a declarative `CustomVisual` (e.g. `sat-stats-plot`) inside a lab stage at `x,y` with size `w`×`h`. */
export function Fig(props: { visual: { viewBox: string; ariaLabel: string; nodes: Parameters<typeof renderSvgNodes>[0] }; x: number; y: number; w: number; h: number }) {
  return (
    <svg x={props.x} y={props.y} width={props.w} height={props.h} viewBox={props.visual.viewBox} role="img" aria-label={props.visual.ariaLabel}>
      {renderSvgNodes(props.visual.nodes)}
    </svg>
  );
}

/** "Try Your Own Numbers": number fields plus a live result line, independent of the mission state. */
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
