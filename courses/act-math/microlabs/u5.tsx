/** Unit 5 Micro-Labs: Angle-Chase Board (U5.M1), Scale-Factor k, k², k³ Lab (U5.M2), Right-Triangle Side Labeler (U5.M3). */
import { Btn, Slider, Try, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U5.M1 Angle-Chase Board ------------------------------ */
interface AngleState {
  guess: number;
  checked: boolean;
}
interface AnglePuzzle {
  title: string;
  desc: string;
  givenDeg: number;
  wantDeg: number;
  ruleText: string;
  kind: "supp" | "alt" | "tri";
}
const ANGLE_PUZZLES: readonly AnglePuzzle[] = [
  { title: "Same-side interior angles", desc: "Two parallel lines cut by a transversal: top interior angle is 115°. Find the same-side interior angle.", givenDeg: 115, wantDeg: 65, ruleText: "180° - 115° = 65°", kind: "supp" },
  { title: "Alternate interior angles", desc: "Two parallel lines cut by a transversal: upper-left interior angle is 55°. Find the alternate interior angle.", givenDeg: 55, wantDeg: 55, ruleText: "Alternate interior angles are equal: 55°", kind: "alt" },
  { title: "Triangle exterior angle", desc: "A triangle has remote interior angles 40° and 65°. Find the exterior angle at the third vertex.", givenDeg: 40, wantDeg: 105, ruleText: "Exterior angle = 40° + 65° = 105°", kind: "tri" }
];
const angleDone = (m: number, s: AngleState) => s.checked && s.guess === ANGLE_PUZZLES[m]!.wantDeg;

export const u5m1 = defineLab<AngleState>({
  id: "U5.M1",
  title: "Angle-Chase Board",
  skillId: "U5.S1",
  custom: (
    <Try
      inputs={[["Polygon sides n", 8]]}
      fn={(n) => {
        const k = Math.max(3, Math.round(n));
        const sum = 180 * (k - 2);
        return `${k}-gon: interior sum ${sum}°, regular interior ${fmt(sum / k)}°, exterior ${fmt(360 / k)}°`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Chase ${m + 1} (${ANGLE_PUZZLES[m]!.title}): ${ANGLE_PUZZLES[m]!.desc} Set the angle with the slider and press Check.`,
    init: { guess: 90, checked: false },
    done: (s) => angleDone(m, s),
    solve: { guess: ANGLE_PUZZLES[m]!.wantDeg, checked: true }
  })),
  view: ({ s, set, m }) => {
    const p = ANGLE_PUZZLES[m]!;
    const ok = angleDone(m, s);
    return {
      stage: (
        <g>
          <Txt x={340} y={28} size={14} weight={700}>{p.title}</Txt>
          {p.kind !== "tri" ? (
            <g>
              <line x1={60} y1={105} x2={360} y2={105} stroke={TONE.axis} stroke-width={2.5} />
              <line x1={60} y1={215} x2={360} y2={215} stroke={TONE.axis} stroke-width={2.5} />
              {/* Drawn at the true angle: 115° opens to the right of the top crossing, 55° to the left of it. */}
              <line x1={p.kind === "supp" ? 260 : 282} y1={55} x2={p.kind === "supp" ? 162 : 135} y2={265} stroke={TONE.primary} stroke-width={2.5} />
              <path d="M84 98 l9 7 l-9 7" fill="none" stroke={TONE.primary} stroke-width={2.5} />
              <path d="M84 208 l9 7 l-9 7" fill="none" stroke={TONE.primary} stroke-width={2.5} />
              <Txt x={p.kind === "supp" ? 264 : 192} y={130} size={14} weight={700} tone={TONE.primary}>{`${p.givenDeg}°`}</Txt>
              <Txt x={p.kind === "supp" ? 238 : 226} y={204} size={14} weight={700} tone={TONE.secondary}>{`? = ${s.guess}°`}</Txt>
            </g>
          ) : (
            <g>
              <polygon points="70,220 270,220 233,83" fill="none" stroke={TONE.axis} stroke-width={2.5} />
              <line x1={270} y1={220} x2={390} y2={220} stroke={TONE.primary} stroke-width={2.5} stroke-dasharray="6,4" />
              <Txt x={215} y={130} size={13} weight={700} tone={TONE.primary}>65°</Txt>
              <Txt x={124} y={212} size={13} weight={700} tone={TONE.primary}>40°</Txt>
              <Txt x={330} y={206} size={14} weight={700} tone={TONE.secondary}>{`ext = ${s.guess}°`}</Txt>
            </g>
          )}
          <Txt x={528} y={96} size={13} weight={700}>Your angle:</Txt>
          <Txt x={528} y={132} size={24} weight={700} tone={ok ? TONE.primary : s.checked ? TONE.error : "var(--text-primary)"}>{`${s.guess}°`}</Txt>
          <Txt x={528} y={162} size={12} tone="var(--text-muted)">Figures are not to scale.</Txt>
          <Txt x={528} y={222} size={12} weight={700} tone={ok ? TONE.primary : s.checked ? TONE.error : "var(--text-muted)"}>
            {s.checked ? (ok ? `✓ ${p.ruleText}` : "✗ Check equal vs. supplementary") : "Dial the angle, then press Check"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Slider label="Target angle (degrees)" min={30} max={150} step={5} value={s.guess} on={(guess) => set({ guess, checked: false })} />
          <Btn active={s.checked} on={() => set({ checked: true })}>Check angle</Btn>
        </>
      ),
      takeaway: ok
        ? `Solved: ${p.ruleText}.`
        : "Use geometric rules (equal alternate/corresponding pairs, 180° supplementary pairs, or remote-interior sum), never visual appearance."
    };
  }
});

/* ------------------------------ U5.M2 Scale-Factor k, k², k³ Lab ------------------------------ */
interface ScaleState {
  pickArea: number | null;
  pickVol: number | null;
}
const SCALE_TASKS = [
  { k: 2, areaChoices: [2, 4, 8], volChoices: [4, 6, 8] },
  { k: 3, areaChoices: [3, 6, 9], volChoices: [9, 18, 27] },
  { k: 4, areaChoices: [4, 8, 16], volChoices: [16, 32, 64] }
] as const;
const scaleDone = (m: number, s: ScaleState) => {
  const k = SCALE_TASKS[m]!.k;
  return s.pickArea === k * k && s.pickVol === k * k * k;
};

export const u5m2 = defineLab<ScaleState>({
  id: "U5.M2",
  title: "Scale-Factor k, k², k³ Lab",
  skillId: "U5.S2",
  custom: (
    <Try
      inputs={[["Linear scale factor k", 2.5]]}
      fn={(k) => `Lengths × ${fmt(k)}, Areas × ${fmt(k * k)}, Volumes × ${fmt(k * k * k)}`}
    />
  ),
  missions: three((m) => ({
    prompt: `Scale factor k = ${SCALE_TASKS[m]!.k}: every edge is multiplied by ${SCALE_TASKS[m]!.k}. Predict both the area multiplier (k²) and the volume multiplier (k³).`,
    init: { pickArea: null, pickVol: null },
    done: (s) => scaleDone(m, s),
    solve: { pickArea: SCALE_TASKS[m]!.k ** 2, pickVol: SCALE_TASKS[m]!.k ** 3 }
  })),
  view: ({ s, set, m }) => {
    const t = SCALE_TASKS[m]!;
    const k = t.k;
    const areaOk = s.pickArea === k * k;
    const volOk = s.pickVol === k * k * k;
    const cell = Math.floor(108 / k);
    return {
      stage: (
        <g>
          <Txt x={340} y={28} size={15} weight={700}>{`Linear scale factor k = ${k}`}</Txt>
          <rect x={60} y={136} width={36} height={36} fill={TONE.secondary} stroke={TONE.axis} stroke-width={2} />
          <Txt x={78} y={194} size={12}>1 × 1 (Area 1)</Txt>
          <Txt x={136} y={158} size={18} weight={700}>→</Txt>
          <g>
            {Array.from({ length: k }, (_, rIdx) =>
              Array.from({ length: k }, (_, cIdx) => (
                <rect
                  key={`${rIdx}-${cIdx}`}
                  x={170 + cIdx * cell}
                  y={80 + rIdx * cell}
                  width={cell}
                  height={cell}
                  fill={TONE.primary}
                  fill-opacity={0.25}
                  stroke={TONE.primary}
                  stroke-width={1.5}
                />
              ))
            )}
          </g>
          <Txt x={170 + (k * cell) / 2} y={80 + k * cell + 22} size={12} weight={700}>{`${k} × ${k} = ${k * k} unit squares`}</Txt>
          <Txt x={510} y={90} size={13} weight={700}>1D Length: × {k}</Txt>
          <Txt x={510} y={136} size={14} weight={700} tone={areaOk ? TONE.primary : s.pickArea ? TONE.error : "var(--text-primary)"}>
            {`2D Area: ${s.pickArea ? `× ${s.pickArea} ${areaOk ? "✓" : "✗"}` : "pick k²"}`}
          </Txt>
          <Txt x={510} y={182} size={14} weight={700} tone={volOk ? TONE.primary : s.pickVol ? TONE.error : "var(--text-primary)"}>
            {`3D Volume: ${s.pickVol ? `× ${s.pickVol} ${volOk ? "✓" : "✗"}` : "pick k³"}`}
          </Txt>
          <Txt x={510} y={232} size={12} tone="var(--text-muted)">Length k · Area k² · Volume k³</Txt>
        </g>
      ),
      controls: (
        <>
          {t.areaChoices.map((v) => (
            <Btn key={`A${v}`} active={s.pickArea === v} label={`Area ratio ×${v}`} on={() => set({ pickArea: v })}>
              Area ×{v}
            </Btn>
          ))}
          {t.volChoices.map((v) => (
            <Btn key={`V${v}`} active={s.pickVol === v} label={`Volume ratio ×${v}`} on={() => set({ pickVol: v })}>
              Volume ×{v}
            </Btn>
          ))}
        </>
      ),
      takeaway: scaleDone(m, s)
        ? `Confirmed for k = ${k}: lengths scale by ${k}, areas by ${k}² = ${k * k}, and volumes by ${k}³ = ${k * k * k}.`
        : "Count the grid squares to see why area scales by k², then multiply by k once more for 3D volume (k³)."
    };
  }
});

/* ------------------------------ U5.M3 Right-Triangle Side Labeler ------------------------------ */
interface TrigState {
  angle: "A" | "B";
  pick: string | null;
}
interface TrigMission {
  wantAngle: "A" | "B";
  prompt: string;
  wantRatio: string;
  choices: readonly string[];
  /** Sides on legs a (vertical, opp A), b (horizontal, opp B), c (hyp). */
  a: number;
  b: number;
  c: number;
}
const TRIG_MISSIONS: readonly TrigMission[] = [
  { wantAngle: "A", prompt: "Mission 1: Select angle A, inspect Opp/Adj/Hyp, and pick sin(A) for this 3-4-5 right triangle.", wantRatio: "3/5", choices: ["3/5", "4/5", "3/4"], a: 3, b: 4, c: 5 },
  { wantAngle: "B", prompt: "Mission 2: Switch to angle B (notice Opp and Adj swap!) and pick cos(B) for this 5-12-13 right triangle.", wantRatio: "5/13", choices: ["5/13", "12/13", "5/12"], a: 5, b: 12, c: 13 },
  { wantAngle: "A", prompt: "Mission 3: Select angle A and pick tan(A) for this 8-15-17 right triangle.", wantRatio: "8/15", choices: ["8/17", "15/8", "8/15"], a: 8, b: 15, c: 17 }
];
const trigDone = (m: number, s: TrigState) => s.angle === TRIG_MISSIONS[m]!.wantAngle && s.pick === TRIG_MISSIONS[m]!.wantRatio;

export const u5m3 = defineLab<TrigState>({
  id: "U5.M3",
  title: "Right-Triangle Side Labeler",
  skillId: "U5.S3",
  custom: (
    <Try
      inputs={[["Opposite", 5], ["Adjacent", 12]]}
      fn={(opp, adj) => {
        const hyp = Math.hypot(opp, adj);
        if (hyp === 0) return "Enter positive leg lengths.";
        return `Hyp = ${fmt(hyp)} · sin = ${fmt(opp / hyp)}, cos = ${fmt(adj / hyp)}, tan = ${adj === 0 ? "vertical" : fmt(opp / adj)}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: TRIG_MISSIONS[m]!.prompt,
    init: { angle: m === 1 ? "A" : "B", pick: null },
    done: (s) => trigDone(m, s),
    solve: { angle: TRIG_MISSIONS[m]!.wantAngle, pick: TRIG_MISSIONS[m]!.wantRatio }
  })),
  view: ({ s, set, m }) => {
    const t = TRIG_MISSIONS[m]!;
    // Triangle vertices: C(110, 240) right angle, A(330, 240) bottom-right, B(110, 80) top-left.
    // Side BC (vertical, length a) is opposite A; side AC (horizontal, length b) is opposite B; AB (length c) is hypotenuse.
    const vertRole = s.angle === "A" ? "OPP" : "ADJ";
    const horizRole = s.angle === "A" ? "ADJ" : "OPP";
    const opp = s.angle === "A" ? t.a : t.b;
    const adj = s.angle === "A" ? t.b : t.a;
    const ok = trigDone(m, s);
    return {
      stage: (
        <g>
          <polygon points="110,240 330,240 110,80" fill="none" stroke={TONE.axis} stroke-width={2.5} />
          <rect x={110} y={224} width={16} height={16} fill="none" stroke={TONE.axis} stroke-width={1.8} />
          <circle cx={s.angle === "A" ? 330 : 110} cy={s.angle === "A" ? 240 : 80} r={10} fill={TONE.primary} />
          <Txt x={346} y={250} size={14} weight={700} tone={s.angle === "A" ? TONE.primary : "var(--text-primary)"}>A</Txt>
          <Txt x={98} y={74} size={14} weight={700} tone={s.angle === "B" ? TONE.primary : "var(--text-primary)"}>B</Txt>
          <Txt x={94} y={254} size={13} tone="var(--text-muted)">C (90°)</Txt>
          <Txt x={72} y={162} size={13} weight={700} tone={vertRole === "OPP" ? TONE.primary : TONE.secondary}>{`${vertRole} = ${t.a}`}</Txt>
          <Txt x={220} y={266} size={13} weight={700} tone={horizRole === "OPP" ? TONE.primary : TONE.secondary}>{`${horizRole} = ${t.b}`}</Txt>
          <Txt x={238} y={146} size={13} weight={700}>{`HYP = ${t.c}`}</Txt>
          <Txt x={526} y={72} size={14} weight={700}>{`Standing at angle ${s.angle}`}</Txt>
          <Txt x={526} y={108} size={13} tone={TONE.primary}>{`Opposite = ${opp}`}</Txt>
          <Txt x={526} y={136} size={13} tone={TONE.secondary}>{`Adjacent = ${adj}`}</Txt>
          <Txt x={526} y={164} size={13}>{`Hypotenuse = ${t.c}`}</Txt>
          <Txt x={526} y={214} size={14} weight={700} tone={ok ? TONE.primary : s.pick ? TONE.error : "var(--text-muted)"}>
            {s.pick ? `Ratio ${s.pick} ${ok ? "✓" : "✗"}` : "Pick the trig ratio below"}
          </Txt>
        </g>
      ),
      controls: (
        <>
          <Btn active={s.angle === "A"} on={() => set({ angle: "A" })}>Stand at angle A</Btn>
          <Btn active={s.angle === "B"} on={() => set({ angle: "B" })}>Stand at angle B</Btn>
          {t.choices.map((ch) => (
            <Btn key={ch} active={s.pick === ch} label={`Ratio ${ch}`} on={() => set({ pick: ch })}>
              {ch}
            </Btn>
          ))}
        </>
      ),
      takeaway: ok
        ? `Right on: from angle ${s.angle}, Opp = ${opp}, Adj = ${adj}, Hyp = ${t.c}, giving ${t.wantRatio}.`
        : "Switch between angle A and angle B to watch Opposite and Adjacent swap while Hypotenuse stays opposite 90°."
    };
  }
});

export const U5_LABS: DefinedLab[] = [u5m1, u5m2, u5m3];
