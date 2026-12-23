/**
 * 5-part Guided Micro-Lab shell (header · mission + dots · SVG stage + controls · live takeaway · footer) and a
 * host that mounts a cartridge `MicroLab` into a container.
 */
import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { RichText } from "../render/RichMath.tsx";

export interface MicroLabShellProps {
  title: string;
  skillId?: string;
  viewBox?: string;
  mission: string;
  missionIndex: number;
  missionCount: number;
  takeaway: string;
  /** SVG children drawn on the stage (CSS-token colors only). */
  children?: ComponentChildren;
  controls?: ComponentChildren;
  custom?: ComponentChildren;
  onUndo?: () => void;
  onReset?: () => void;
  onNext?: () => void;
  onPin?: () => void;
}

export function MicroLabShell(p: MicroLabShellProps) {
  return (
    <section class="widget-shell micro-lab" data-widget="micro-lab">
      <div class="lab-header">
        <div class="row-wrap">
          <strong>{p.title}</strong>
          {p.skillId ? <span class="pill pill-teal">{p.skillId}</span> : null}
        </div>
        <div class="row-wrap">
          {p.onPin ? (
            <button type="button" class="btn btn-ghost btn-sm" onClick={p.onPin}>
              Pin
            </button>
          ) : null}
          {p.onUndo ? (
            <button type="button" class="btn btn-ghost btn-sm" onClick={p.onUndo}>
              Undo
            </button>
          ) : null}
          {p.onReset ? (
            <button type="button" class="btn btn-ghost btn-sm" onClick={p.onReset}>
              Reset
            </button>
          ) : null}
        </div>
      </div>
      <div class="lab-mission-box">
        <RichText as="div" class="lab-mission-text" text={p.mission} />
        <div class="lab-progress">
          <span class="lab-step-label">
            {p.missionIndex >= p.missionCount ? "Done" : `Step ${p.missionIndex + 1} of ${p.missionCount}`}
          </span>
          <div class="lab-dots">
            {Array.from({ length: p.missionCount }, (_, i) => (
              <span
                key={i}
                class={`lab-dot${i < p.missionIndex ? " done" : i === p.missionIndex ? " current" : ""}`}
                aria-label={`Mission ${i + 1} of ${p.missionCount}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div class="lab-stage">
        <svg viewBox={p.viewBox ?? "0 0 680 320"} role="img" aria-label={p.title}>
          {p.children}
        </svg>
        {p.controls ? <div class="row-wrap lab-controls">{p.controls}</div> : null}
      </div>
      <div class="lab-takeaway" aria-live="polite">
        <RichText text={p.takeaway} />
      </div>
      <div class="lab-footer">
        {p.custom ? (
          <details class="lab-custom-numbers">
            <summary class="muted">Try Your Own Numbers</summary>
            <div class="row-wrap">{p.custom}</div>
          </details>
        ) : (
          <span />
        )}
        {p.onNext ? (
          <button type="button" class="btn btn-primary btn-sm" onClick={p.onNext}>
            Next Example →
          </button>
        ) : null}
      </div>
    </section>
  );
}

export function MicroLabHost(props: { lab: MicroLab; seed: number; onComplete?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const done = useRef(props.onComplete);
  done.current = props.onComplete;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cleanup: (() => void) | undefined;
    try {
      cleanup = props.lab.mount(el, { seed: props.seed, onComplete: () => done.current?.() });
    } catch {
      el.textContent = "This interactive could not load.";
    }
    return () => {
      try {
        cleanup?.();
      } finally {
        el.replaceChildren();
      }
    };
  }, [props.lab, props.seed]);
  return <div ref={host} class="micro-lab-host" data-lab={props.lab.id} />;
}
