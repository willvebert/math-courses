/**
 * Lab tools for Algebra 2: `defineLab`, click-first buttons/steppers, and phone-size text.
 * Uses the single shared prediction step in `packages/core/lessons/predict.tsx`.
 */
import { render } from "preact";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { MicroLabShell } from "../../../packages/core/lessons/MicroLab.tsx";
import { withPredictions, type PredictQuestion } from "../../../packages/core/lessons/predict.tsx";

export { number, pick } from "../../../packages/core/lessons/predict.tsx";

export interface Mission<S> {
  prompt: string;
  init: S;
  done(s: S): boolean;
  solve: Partial<S>;
  predict: readonly PredictQuestion[];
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
      takeaway={finished ? "Nice work. You have practiced every pattern in this lab." : ok ? `✓ Mission done. ${v.takeaway}` : v.takeaway}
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
      {v.stage}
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

export const TONE = {
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)",
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)"
} as const;

export function Txt(props: { x: number; y: number; children: ComponentChildren; size?: number; anchor?: "start" | "middle" | "end"; tone?: string; weight?: number; italic?: boolean }) {
  return (
    <text
      x={props.x}
      y={props.y}
      font-size={fs(props.size ?? 13)}
      text-anchor={props.anchor ?? "middle"}
      fill={props.tone ?? "var(--text-primary)"}
      {...(props.weight ? { "font-weight": props.weight } : {})}
      {...(props.italic ? { "font-style": "italic" } : {})}
    >
      {props.children}
    </text>
  );
}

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
