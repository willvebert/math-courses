/** Unit 6 Micro-Lab: Unit Circle & Trig Graph Linker (U6.M1). */
import { Btn, Curve, Dot, Slider, Try, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

interface TrigGraphState {
  amp: number;
  b: number;
  pick: string | null;
}
interface WaveTask {
  prompt: string;
  wantA: number;
  wantB: number;
  wantPick: string;
  choices: readonly string[];
}
const WAVE_TASKS: readonly WaveTask[] = [
  {
    prompt: "Mission 1: Build y = 3 sin(x) (amplitude 3, B = 1), then pick its amplitude and degree period.",
    wantA: 3,
    wantB: 1,
    wantPick: "Amp 3, Period 360°",
    choices: ["Amp 3, Period 360°", "Amp 6, Period 360°", "Amp 3, Period 180°"]
  },
  {
    prompt: "Mission 2: Build y = 2 sin(2x) (amplitude 2, B = 2), then pick its amplitude and degree period.",
    wantA: 2,
    wantB: 2,
    wantPick: "Amp 2, Period 180°",
    choices: ["Amp 2, Period 720°", "Amp 2, Period 180°", "Amp 4, Period 180°"]
  },
  {
    prompt: "Mission 3: Build y = 4 sin(3x) (amplitude 4, B = 3), then pick its amplitude and degree period.",
    wantA: 4,
    wantB: 3,
    wantPick: "Amp 4, Period 120°",
    choices: ["Amp 3, Period 90°", "Amp 4, Period 1080°", "Amp 4, Period 120°"]
  }
];
const waveDone = (m: number, s: TrigGraphState) => s.amp === WAVE_TASKS[m]!.wantA && s.b === WAVE_TASKS[m]!.wantB && s.pick === WAVE_TASKS[m]!.wantPick;

export const u6m1 = defineLab<TrigGraphState>({
  id: "U6.M1",
  title: "Unit Circle & Trig Graph Linker",
  skillId: "U6.S3",
  custom: (
    <Try
      inputs={[["Custom amplitude A", 4], ["Custom frequency B", 3]]}
      fn={(a, b) => (b === 0 ? "Frequency B must be nonzero." : `Amplitude = ${fmt(Math.abs(a))}, period = ${fmt(360 / Math.abs(b))}° (or 2π / ${fmt(Math.abs(b))} rad)`)}
    />
  ),
  missions: three((m) => ({
    prompt: WAVE_TASKS[m]!.prompt,
    init: { amp: 1, b: 1, pick: null },
    done: (s) => waveDone(m, s),
    solve: { amp: WAVE_TASKS[m]!.wantA, b: WAVE_TASKS[m]!.wantB, pick: WAVE_TASKS[m]!.wantPick }
  })),
  view: ({ s, set, m }) => {
    const task = WAVE_TASKS[m]!;
    const period = 360 / s.b;
    const P = plane(0, 360, -4.5, 4.5, { x: 220, y: 20, w: 440, h: 260, px: 32, py: 22, gx: 90, gy: 1, labels: true });
    // Circle on the left (radius scaled by amp)
    const cx = 110;
    const cy = 150;
    const rPx = 16 * s.amp;
    const thetaRad = (90 * Math.PI) / 180; // highlight peak at 90° / B
    const dotX = cx + rPx * Math.cos(thetaRad);
    const dotY = cy - rPx * Math.sin(thetaRad);
    const ok = waveDone(m, s);
    return {
      stage: (
        <g>
          <circle cx={cx} cy={cy} r={rPx} fill="none" stroke={TONE.primary} stroke-width={2} />
          <line x1={cx - 72} y1={cy} x2={cx + 72} y2={cy} stroke={TONE.axis} stroke-width={1.5} />
          <line x1={cx} y1={cy - 72} x2={cx} y2={cy + 72} stroke={TONE.axis} stroke-width={1.5} />
          <Dot x={dotX} y={dotY} tone={TONE.secondary} r={5} />
          <Txt x={cx} y={38} size={13} weight={700}>{`Circle r = ${s.amp}`}</Txt>
          <Txt x={cx} y={248} size={13} weight={700}>{`y = ${s.amp} sin(${s.b}x)`}</Txt>
          <Txt x={cx} y={270} size={12} tone="var(--text-muted)">{`Period = 360° / ${s.b} = ${fmt(period)}°`}</Txt>
          {P.el}
          <Curve f={(deg) => s.amp * Math.sin((s.b * deg * Math.PI) / 180)} x0={0} x1={360} y0={-4.5} y1={4.5} P={P} tone={TONE.primary} />
          <Dot x={P.X(period / 4)} y={P.Y(s.amp)} tone={TONE.secondary} label={`peak (${fmt(period / 4)}°, ${s.amp})`} dx={8} dy={-8} />
          <Dot x={P.X(period)} y={P.Y(0)} tone={TONE.primary} label={`${fmt(period)}°`} dx={4} dy={16} />
          <Txt x={440} y={302} size={12} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `Selected: ${s.pick} ${ok ? "✓" : "✗"}` : "Match amplitude and period below"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Amplitude A" min={1} max={4} step={1} value={s.amp} on={(amp) => set({ amp })} />
          <Slider label="Frequency B" min={1} max={4} step={1} value={s.b} on={(b) => set({ b })} />
          {task.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Matched: y = ${s.amp} sin(${s.b}x) reaches height ${s.amp} (circle radius) and finishes one cycle every ${fmt(period)}°.`
        : "Adjust A to change the circle radius and wave height, and adjust B to see how many full waves fit in 360°."
    };
  }
});

export const U6_LABS: DefinedLab[] = [u6m1];
