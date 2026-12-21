/**
 * Shared Micro-Lab scaffolding for the ACT cartridge (same shape as the SAT kit, without its Desmos simulator). `defineLab` turns a declarative lab (3 missions, a state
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
export function Btn(props: { on(): void; children: ComponentChildren; active?: boolean; label?: string }) {
  return (
    <button type="button" class={`btn btn-sm ${props.active ? "btn-primary" : "btn-ghost"}`} aria-pressed={props.active ?? false} aria-label={props.label} onClick={props.on}>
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

export function Txt(props: { x: number; y: number; children: ComponentChildren; size?: number; anchor?: "start" | "middle" | "end"; tone?: string; weight?: number; italic?: boolean }) {
  return (
    <text
      x={props.x}
      y={props.y}
      font-size={props.size ?? 13}
      text-anchor={props.anchor ?? "middle"}
      fill={props.tone ?? "var(--text-primary)"}
      {...(props.weight ? { "font-weight": props.weight } : {})}
      {...(props.italic ? { "font-style": "italic" } : {})}
    >
      {props.children}
    </text>
  );
}

export const TONE = {
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)",
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)"
} as const;

export const fmt = (n: number) => String(Math.round(n * 1000) / 1000);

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
