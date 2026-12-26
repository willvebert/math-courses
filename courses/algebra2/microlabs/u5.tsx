/**
 * Algebra 2 Unit 5 Micro-Lab: U5.M1 — Hole or Asymptote? (Skill 5.4)
 * Spec: `docs/v2/vdm-algebra2-v2-specs/02-algebra2-functions-labs-tests-and-platform.md` §2
 *
 * Student chooses the factor on top and the power/factor on the bottom to explore when x = 2
 * creates a vertical asymptote vs. a removable hole — including Mission 3 where (x - 2) appears
 * twice below and once above so canceling still leaves an asymptote!
 */
import { Btn, ControlRows, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

interface S {
  /** Numerator choice: 0 = 1, 1 = (x - 2), 2 = (x + 1) */
  top: number;
  /** Power of (x - 2) in denominator: 1 = (x - 2), 2 = (x - 2)^2 */
  botPow: number;
}

const TOP_LABELS = ["1", "(x − 2)", "(x + 1)"] as const;
const BOT_LABELS = ["(x − 2)", "(x − 2)²"] as const;

const RULE = "After every shared factor is canceled, a zero left in the denominator makes an asymptote. A zero that is gone leaves a hole.";

/** Evaluates f(x) for the chosen numerator and denominator power of (x - 2). */
function evalFn(s: S, x: number): number {
  const num = s.top === 0 ? 1 : s.top === 1 ? x - 2 : x + 1;
  const den = (x - 2) ** s.botPow;
  return Math.abs(den) < 1e-6 ? NaN : num / den;
}

/** True when x = 2 cancels completely from the denominator (hole). */
const isHole = (s: S): boolean => s.top === 1 && s.botPow === 1;

/** Builds clean SVG polyline point strings for one branch of f(x) on [xLo, xHi]. */
function branchPoints(s: S, xLo: number, xHi: number, X: (x: number) => number, Y: (y: number) => number): string[] {
  const segs: string[] = [];
  let cur: string[] = [];
  const flush = () => {
    if (cur.length >= 2) segs.push(cur.join(" "));
    cur = [];
  };
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const x = xLo + ((xHi - xLo) * i) / n;
    const y = evalFn(s, x);
    if (!Number.isFinite(y) || y < -5.2 || y > 5.2) {
      flush();
    } else {
      cur.push(`${Math.round(X(x) * 10) / 10},${Math.round(Y(y) * 10) / 10}`);
    }
  }
  flush();
  return segs;
}

const U5_M1 = defineLab<S>({
  id: "U5.M1",
  skillId: "U5.S4",
  title: "Hole or Asymptote?",
  viewBox: "0 0 460 300",
  missions: [
    {
      prompt: "No shared factor: set the top to $x + 1$ and the bottom to $(x - 2)$. Predict what the graph does at $x = 2$, then build it to check.",
      init: { top: 0, botPow: 1 },
      done: (s) => s.top === 2 && s.botPow === 1,
      solve: { top: 2, botPow: 1 },
      show: { top: 2, botPow: 1 },
      predict: [
        pick(
          "At $x = 2$, the graph of $f(x) = \\frac{x + 1}{x - 2}$ has",
          ["a vertical asymptote"],
          ["a hole", "A hole happens only when the factor $(x - 2)$ cancels completely out of the denominator. Here $(x + 1)$ does not share the factor $(x - 2)$."],
          ["a solid point on the curve", "At $x = 2$, the denominator is $0$, so the function is undefined there and cannot have a solid point."]
        )
      ]
    },
    {
      prompt: "One shared factor: set the top to $(x - 2)$ and keep the bottom as $(x - 2)$. Predict what happens at $x = 2$ after canceling, then test it.",
      init: { top: 2, botPow: 1 },
      done: (s) => s.top === 1 && s.botPow === 1,
      solve: { top: 1, botPow: 1 },
      show: { top: 1, botPow: 1 },
      predict: [
        pick(
          "At $x = 2$, the graph of $f(x) = \\frac{x - 2}{x - 2}$ has",
          ["a vertical asymptote", "Because $(x - 2)$ cancels completely from the denominator, the output stays at $1$ near $x = 2$ instead of shooting off toward infinity."],
          ["a hole at $(2, 1)$"],
          ["a solid point at $(2, 1)$", "Even after canceling, $x = 2$ made the original denominator $0$, so that single point is missing from the graph."]
        )
      ]
    },
    {
      prompt: "The same factor twice below and once above: set the top to $(x - 2)$ and the bottom to $(x - 2)^2$. Predict what remains at $x = 2$, then test it.",
      init: { top: 1, botPow: 1 },
      done: (s) => s.top === 1 && s.botPow === 2,
      solve: { top: 1, botPow: 2 },
      show: { top: 1, botPow: 2 },
      predict: [
        pick(
          "After canceling one factor of $(x - 2)$ in $f(x) = \\frac{x - 2}{(x - 2)^2}$, the graph at $x = 2$ has",
          ["a hole at $(2, 0)$", "Canceling one copy of $(x - 2)$ leaves $\\frac{1}{x - 2}$, which still has $(x - 2)$ in the denominator."],
          ["a vertical asymptote"],
          ["no break at all", "One copy of $(x - 2)$ stays in the denominator, so the function is still undefined at $x = 2$ and blows up near it."]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Copies of (x − 2) on top", 1], ["Copies of (x − 2) on bottom", 2]]}
      fn={(topCount, botCount) => {
        if (topCount < 0 || botCount < 0 || !Number.isInteger(topCount) || !Number.isInteger(botCount)) {
          return "Enter whole numbers 0 or greater for each power.";
        }
        if (botCount === 0) return "With 0 copies in the denominator, x = 2 is defined (a solid point).";
        if (topCount >= botCount) return `All ${botCount} denominator copies cancel, leaving a hole at x = 2.`;
        return `After canceling ${topCount}, ${botCount - topCount} copy${botCount - topCount === 1 ? "" : " copies"} stay below, making a vertical asymptote at x = 2.`;
      }}
    />
  ),
  view: ({ s, set, known }) => {
    const xMin = -3;
    const xMax = 7;
    const yMin = -5;
    const yMax = 5;
    const px = 48;
    const pw = 382;
    const py = 40;
    const ph = 228;
    const X = (x: number) => px + ((x - xMin) / (xMax - xMin)) * pw;
    const Y = (y: number) => py + ph - ((y - yMin) / (yMax - yMin)) * ph;

    const hole = isHole(s);
    const formula = `f(x) = ${TOP_LABELS[s.top]} / ${BOT_LABELS[s.botPow - 1]}`;
    const leftSegs = known ? branchPoints(s, xMin, 1.97, X, Y) : [];
    const rightSegs = known ? branchPoints(s, 2.03, xMax, X, Y) : [];
    const reducedText =
      s.top === 1 && s.botPow === 1
        ? "Cancels to 1 (x ≠ 2) → hole at (2, 1)"
        : s.top === 1 && s.botPow === 2
          ? "Cancels to 1 / (x − 2) → vertical asymptote at x = 2"
          : "No shared factor cancels → vertical asymptote at x = 2";

    return {
      stage: (
        <g>
          {/* Grid */}
          {[-2, -1, 0, 1, 2, 3, 4, 5, 6].map((x) => (
            <line key={`gx${x}`} x1={X(x)} y1={py} x2={X(x)} y2={py + ph} stroke={TONE.grid} stroke-width={1} />
          ))}
          {[-4, -2, 0, 2, 4].map((y) => (
            <line key={`gy${y}`} x1={px} y1={Y(y)} x2={px + pw} y2={Y(y)} stroke={TONE.grid} stroke-width={1} />
          ))}
          {/* Axes */}
          <line x1={px} y1={Y(0)} x2={px + pw} y2={Y(0)} stroke={TONE.axis} stroke-width={2} />
          <line x1={X(0)} y1={py} x2={X(0)} y2={py + ph} stroke={TONE.axis} stroke-width={2} />
          <Txt x={px + pw + 12} y={Y(0) + 4} size={12} italic>x</Txt>
          <Txt x={X(0) + 10} y={py + 10} size={12} italic>y</Txt>
          {[-2, 2, 4, 6].map((x) => (
            <Txt key={`lx${x}`} x={X(x)} y={Y(0) + 17} size={11}>{x < 0 ? `−${-x}` : String(x)}</Txt>
          ))}
          {[-4, -2, 2, 4].map((y) => (
            <Txt key={`ly${y}`} x={X(0) - 12} y={Y(y) + 4} size={11} anchor="end">{y < 0 ? `−${-y}` : String(y)}</Txt>
          ))}
          {/* Formula banner */}
          <Txt x={230} y={24} size={14} weight={700}>{formula}</Txt>
          {known ? (
            <g>
              {/* Dashed vertical asymptote only when x = 2 stays in denominator */}
              {!hole ? (
                <line x1={X(2)} y1={py} x2={X(2)} y2={py + ph} stroke={TONE.secondary} stroke-width={2} stroke-dasharray="6,4" />
              ) : null}
              {[...leftSegs, ...rightSegs].map((pts, i) => (
                <polyline key={`b${i}`} points={pts} fill="none" stroke={TONE.primary} stroke-width={2.5} />
              ))}
              {hole ? (
                <circle cx={X(2)} cy={Y(1)} r={5.5} fill="var(--bg-card)" stroke={TONE.primary} stroke-width={2.5} />
              ) : null}
              <Txt x={230} y={290} size={12} weight={700}>{reducedText}</Txt>
            </g>
          ) : (
            <g>
              <rect x={85} y={96} width={290} height={46} rx={8} fill="var(--bg-card)" stroke={TONE.grid} stroke-width={1.5} />
              <Txt x={230} y={115} size={13} weight={700}>Lock in your prediction</Txt>
              <Txt x={230} y={133} size={12}>to reveal the graph at x = 2</Txt>
            </g>
          )}
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap" role="group" aria-label="Numerator factor">
            <span class="muted">Top:</span>
            {TOP_LABELS.map((lbl, i) => (
              <Btn key={lbl} active={s.top === i} on={() => set({ top: i })}>
                {lbl}
              </Btn>
            ))}
          </div>
          <div class="row-wrap" role="group" aria-label="Denominator power of x minus 2">
            <span class="muted">Bottom:</span>
            {BOT_LABELS.map((lbl, i) => (
              <Btn key={lbl} active={s.botPow === i + 1} on={() => set({ botPow: i + 1 })}>
                {lbl}
              </Btn>
            ))}
          </div>
        </ControlRows>
      ),
      takeaway: hole
        ? `All copies of $(x - 2)$ canceled from the denominator, leaving a hole at $(2, 1)$. **${RULE}**`
        : s.top === 1
          ? `One copy of $(x - 2)$ canceled, but one copy stayed in the denominator, creating a vertical asymptote at $x = 2$. **${RULE}**`
          : `No copy of $(x - 2)$ canceled, so $(x - 2)$ stayed in the denominator and created a vertical asymptote at $x = 2$. **${RULE}**`
    };
  }
});

export const U5_LABS: DefinedLab[] = [U5_M1];
