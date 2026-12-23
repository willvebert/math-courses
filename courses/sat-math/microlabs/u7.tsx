/** Unit 7 Micro-Labs: Desmos repeat()/mean-tilde/outlier lab (offline sim) and the spread, SD & histogram-median explorer. */
import { fiveNumber, statsPlot } from "../visuals.ts";
import { Try, Btn, Fig, Slider, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1);
const median = (v: readonly number[]) => fiveNumber(v)[2];
const sd = (v: readonly number[]) => Math.sqrt(v.reduce((a, b) => a + (b - mean(v)) ** 2, 0) / (v.length || 1));
const expand = (f: readonly number[]) => f.flatMap((c, i) => Array.from({ length: c }, () => i + 1));

/* ------------------------------ U7.M1 repeat(V, F), Mean-Tilde & Outlier Live Lab ------------------------------ */
interface Rep {
  f: number[];
  tilde: boolean;
  o: number;
}
const TARGET = [0, 2, 3, 0, 1];
const BASE = [4, 5, 5, 6, 6, 7];
const rpInit: Rep = { f: [0, 0, 0, 0, 0], tilde: false, o: 7 };

export const u7m1 = defineLab<Rep>({
  id: "U7.M1",
  title: "Desmos repeat(V, F), Mean-Tilde & Outlier Live Lab",
  skillId: "U7.S1",
  custom: <Try inputs={[["v1", 4], ["v2", 6], ["v3", 7], ["v4", 9]]} fn={(...v) => `Mean = ${fmt(v.reduce((a, b) => a + b, 0)/v.length)}`} />,
  viewBox: "0 0 680 340",
  missions: [
    { prompt: "Build $D=\\text{repeat}(V,F)$ for the data set 2, 2, 3, 3, 3, 5 by clicking values to raise their frequency.", init: rpInit, done: (s) => s.f.every((c, i) => c === TARGET[i]), solve: { f: TARGET } },
    { prompt: "Four values average 6: 4, 6, 7 and a missing one. Click **Run mean tilde** below to solve `mean([4,6,7,x1]) ~ 6`.", init: rpInit, done: (s) => s.tilde, solve: { tilde: true } },
    { prompt: "Slide a seventh value far to the right. Watch the mean and SD jump while the median holds steady.", init: rpInit, done: (s) => s.o >= 30, solve: { o: 30 } }
  ],
  view: ({ s, set, m }) => {
    const data = m === 0 ? expand(s.f) : m === 2 ? [...BASE, s.o] : [4, 6, 7, 7];
    const base = BASE;
    return {
      stage: (
        <g>
          <rect x={20} y={20} width={640} height={40} rx={6} fill="var(--bg-card)" stroke="var(--svg-grid)" stroke-width={1.5} />
          <Txt x={32} y={46} anchor="start" size={13}>{m === 0 ? `V=[1,2,3,4,5]   F=[${s.f.join(",")}]   D=repeat(V,F)` : m === 1 ? (s.tilde ? "mean([4,6,7,x1]) ~ 6      x1 = 7" : "mean([4,6,7,x1]) ~ 6") : `D=[4,5,5,6,6,7,${s.o}]`}</Txt>
          <Fig visual={statsPlot({ kind: "dot", values: data, min: 0, max: m === 2 ? 45 : 8 })} x={110} y={70} w={460} h={190} />
          <Txt x={340} y={290} size={13} weight={700}>{`n = ${data.length}   mean = ${fmt(mean(data))}   median = ${fmt(median(data))}   SD = ${fmt(sd(data))}`}</Txt>
          {m === 2 ? <Txt x={340} y={316} size={12} tone="var(--text-muted)">{`Without the outlier: mean ${fmt(mean(base))}, median ${fmt(median(base))}, SD ${fmt(sd(base))}`}</Txt> : null}
        </g>
      ),
      controls:
        m === 0 ? (
          <>
            {[1, 2, 3, 4, 5].map((v) => (
              <Btn key={v} active={s.f[v - 1]! > 0} on={() => set({ f: s.f.map((c, i) => (i === v - 1 ? c + 1 : c)) })}>{`+1 at ${v}`}</Btn>
            ))}
            <Btn active={false} on={() => set({ f: [0, 0, 0, 0, 0] })}>Clear</Btn>
          </>
        ) : m === 1 ? (
          <Btn active={s.tilde} on={() => set({ tilde: true })}>Run mean tilde</Btn>
        ) : (
          <Slider label="Seventh value" min={7} max={40} value={s.o} on={(o) => set({ o })} />
        ),
      takeaway:
        m === 0
          ? s.f.every((c, i) => c === TARGET[i])
            ? "Frequencies $F=[0,2,3,0,1]$ rebuild the six values. Desmos then gives mean and median in one line."
            : "Each click adds one copy of that value to the data set."
          : m === 1
            ? s.tilde
              ? "$\\frac{4+6+7+x_1}{4}=6$ gives $x_1=7$, found without algebra."
              : "One unknown and a known mean: a tilde solves it directly."
            : `The outlier drags the mean to ${fmt(mean(data))} and the SD to ${fmt(sd(data))}, but the median stays ${fmt(median(data))}.`
    };
  }
});

/* ------------------------------ U7.M2 Spread, SD & Histogram Median-Bin Explorer ------------------------------ */
interface Spread {
  ds: "A" | "B";
  seen: string[];
  shift: boolean;
  bin: number | null;
}
const A = [0, 10, 10, 10, 10, 20];
const B = [0, 0, 0, 20, 20, 20];
const BINS = [3, 5, 8, 4];
const spInit: Spread = { ds: "A", seen: ["A"], shift: false, bin: null };

export const u7m2 = defineLab<Spread>({
  id: "U7.M2",
  title: "Spread, SD & Histogram Median-Bin Explorer",
  skillId: "U7.S2",
  custom: <Try inputs={[["shift", 10]]} fn={(sft) => `Set A shifted by ${sft}: SD stays ${fmt(Math.sqrt(200/6))}; mean becomes ${10 + sft}`} />,
  viewBox: "0 0 680 340",
  missions: [
    { prompt: "Sets A and B both have mean 10 and range 20. Switch between them and compare the SDs.", init: spInit, done: (s) => s.seen.includes("A") && s.seen.includes("B"), solve: { seen: ["A", "B"] } },
    { prompt: "Shift every point of set A by $+10$. Does the SD change?", init: spInit, done: (s) => s.shift, solve: { shift: true } },
    { prompt: "A histogram of 20 values has bins of 3, 5, 8 and 4. Which bin holds the median?", init: spInit, done: (s) => s.bin === 2, solve: { bin: 2 } }
  ],
  view: ({ s, set, m }) => {
    if (m === 2) {
      return {
        stage: (
          <g>
            <Fig visual={statsPlot({ kind: "hist", bins: BINS, min: 0, max: 40 })} x={100} y={30} w={480} h={230} />
            <Txt x={340} y={290} size={13}>{`Cumulative counts: ${BINS.map((_, i) => BINS.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(", ")}. The 10th and 11th values decide the median.`}</Txt>
            {s.bin !== null ? <Txt x={340} y={316} size={13} weight={700} tone={s.bin === 2 ? TONE.primary : TONE.error}>{s.bin === 2 ? "Bin 3: counts 9 through 16 land there ✓" : `Bin ${s.bin + 1} only reaches position ${BINS.slice(0, s.bin + 1).reduce((a, b) => a + b, 0)}`}</Txt> : null}
          </g>
        ),
        controls: BINS.map((_, i) => (
          <Btn key={i} active={s.bin === i} on={() => set({ bin: i })}>{`Bin ${i + 1}`}</Btn>
        )),
        takeaway: "Median position for 20 values is between the 10th and 11th: count up the bins until the running total passes 10."
      };
    }
    const data = (s.ds === "A" ? A : B).map((v) => v + (m === 1 && s.shift ? 10 : 0));
    return {
      stage: (
        <g>
          <Fig visual={statsPlot({ kind: "dot", values: data, min: 0, max: 35 })} x={110} y={40} w={460} h={190} />
          <Txt x={340} y={270} size={13} weight={700}>{`Set ${s.ds}${m === 1 && s.shift ? " shifted +10" : ""}: mean ${fmt(mean(data))}   range ${Math.max(...data) - Math.min(...data)}   SD ${fmt(sd(data))}`}</Txt>
        </g>
      ),
      controls:
        m === 0 ? (
          (["A", "B"] as const).map((k) => (
            <Btn key={k} active={s.ds === k} on={() => set({ ds: k, seen: s.seen.includes(k) ? s.seen : [...s.seen, k] })}>{`Set ${k}`}</Btn>
          ))
        ) : (
          <Btn active={s.shift} on={() => set({ shift: !s.shift })}>Shift all +10</Btn>
        ),
      takeaway: m === 0 ? "Same mean, same range, different spread: B's values sit farther from 10, so its SD is larger." : s.shift ? "Every distance from the mean is unchanged, so the SD is frozen. Shifting moves the mean, not the spread." : "Try the shift: predict the SD first."
    };
  }
});

export const U7_LABS: DefinedLab[] = [u7m1, u7m2];
