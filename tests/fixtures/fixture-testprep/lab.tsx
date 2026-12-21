/**
 * Mock Micro-Lab ("lab-slope"): drag the slope with a slider until the line passes through a target point.
 * Mounted through the platform's 5-part `MicroLabShell`; rendered with Preact (no HTML strings) and colored
 * only with `--svg-*` tokens. Lazy-loaded, so Drill and the course chunk never parse it.
 */
import { render } from "preact";
import { useState } from "preact/hooks";
import type { MicroLab } from "@vdm/contracts";
import { createRng } from "@vdm/math-kernel";
import { MicroLabShell } from "../../../packages/core/lessons/MicroLab.tsx";

const W = 680;
const H = 320;
const X = (x: number) => W / 2 + x * 30;
const Y = (y: number) => H / 2 - y * 15;

function SlopeLab(props: { seed: number; onComplete(): void }) {
  const rng = createRng(props.seed);
  const targets = [rng.int(1, 3), rng.int(-3, -1), rng.int(2, 4)];
  const [mission, setMission] = useState(0);
  const [m, setM] = useState(0);
  const goal = targets[Math.min(mission, targets.length - 1)]!;
  const hit = m === goal;
  const done = mission >= targets.length;
  const next = () => {
    const n = mission + 1;
    setMission(n);
    setM(0);
    if (n >= targets.length) props.onComplete();
  };
  return (
    <MicroLabShell
      title="Slope Explorer"
      skillId="T1.S1"
      viewBox={`0 0 ${W} ${H}`}
      mission={done ? "All missions complete." : `Set the slope so the line passes through $(2, ${2 * goal})$.`}
      missionIndex={Math.min(mission, targets.length)}
      missionCount={targets.length}
      takeaway={hit ? `Slope $${m}$: every step right, the line rises $${m}$.` : `Current line: $y = ${m}x$.`}
      onReset={() => setM(0)}
      {...(hit && !done ? { onNext: next } : {})}
      controls={
        <label class="row-wrap">
          <span>Slope</span>
          <input type="range" min={-4} max={4} step={1} value={m} onInput={(e) => setM(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Slope" />
        </label>
      }
    >
      <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="var(--svg-axis)" />
      <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="var(--svg-axis)" />
      <line x1={X(-10)} y1={Y(-10 * m)} x2={X(10)} y2={Y(10 * m)} stroke="var(--svg-curve-primary)" stroke-width={3} />
      {!done ? <circle cx={X(2)} cy={Y(2 * goal)} r={7} fill={hit ? "var(--svg-curve-primary)" : "var(--svg-error)"} /> : null}
    </MicroLabShell>
  );
}

export const slopeLab: MicroLab = {
  id: "lab-slope",
  title: "Slope Explorer",
  skillId: "T1.S1",
  mount(container, ctx) {
    const el = container as unknown as HTMLElement;
    render(<SlopeLab seed={ctx.seed} onComplete={ctx.onComplete} />, el);
    return () => render(null, el);
  }
};
