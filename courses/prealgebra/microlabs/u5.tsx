/** Prealgebra Unit 5 Micro-Labs: U5.M0 (Number-Line Grapher), U5.M1 (Why the Sign Flips), U5.M2 (Overlap vs. Either AND/OR). */
import { Btn, Dot, NumberLineBase, Slider, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U5_M0 = defineLab<{ boundary: number; open: boolean; dir: "left" | "right" }>({
  id: "U5.M0",
  skillId: "U5.S1",
  title: "Number-Line Grapher",
  missions: [
    { prompt: r`Graph $x \ge -2$: set boundary to $-2$, closed dot, and shade RIGHT.`, init: { boundary: 0, open: true, dir: "left" }, done: (s) => s.boundary === -2 && !s.open && s.dir === "right", solve: { boundary: -2, open: false, dir: "right" } },
    { prompt: r`Read variable-on-right $3 > x$ as $x < 3$: boundary $3$, open circle, shade LEFT.`, init: { boundary: 3, open: false, dir: "right" }, done: (s) => s.boundary === 3 && s.open && s.dir === "left", solve: { boundary: 3, open: true, dir: "left" } },
    { prompt: r`Graph $-4 \ge x$ (meaning $x \le -4$): boundary $-4$, closed dot, shade LEFT.`, init: { boundary: 0, open: true, dir: "right" }, done: (s) => s.boundary === -4 && !s.open && s.dir === "left", solve: { boundary: -4, open: false, dir: "left" } }
  ],
  custom: <Try inputs={[["Custom boundary", -3]]} fn={(b) => `Variable-first: x ≤ ${b} means the same set as ${b} ≥ x`} />,
  view: ({ s, set }) => {
    const X = (v: number) => 50 + ((v + 8) / 16) * 580;
    const bx = X(s.boundary);
    const sym = s.dir === "right" ? (s.open ? ">" : "≥") : s.open ? "<" : "≤";
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={20} weight={700} tone={TONE.primary}>{`x ${sym} ${s.boundary}`}</Txt>
          <NumberLineBase min={-8} max={8} step={2} y={170} />
          <line x1={bx} y1={170} x2={s.dir === "right" ? 638 : 42} y2={170} stroke={TONE.secondary} stroke-width={5} />
          <Dot x={bx} y={170} tone={TONE.secondary} open={s.open} r={7} label={String(s.boundary)} dy={-18} dx={0} />
          <Txt x={340} y={262} size={12} tone="var(--text-muted)">Rewrite variable-first before shading so the arrow direction never tricks you.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Boundary" min={-8} max={8} value={s.boundary} on={(boundary) => set({ boundary })} />
          <Btn active={s.open} on={() => set({ open: true })}>Open ○ (&lt; / &gt;)</Btn>
          <Btn active={!s.open} on={() => set({ open: false })}>Closed ● (≤ / ≥)</Btn>
          <Btn active={s.dir === "left"} on={() => set({ dir: "left" })}>Shade Left ←</Btn>
          <Btn active={s.dir === "right"} on={() => set({ dir: "right" })}>Shade Right →</Btn>
        </div>
      ),
      takeaway: r`Graphing $x ${sym === "≤" ? "\\le" : sym === "≥" ? "\\ge" : sym} ${s.boundary}$: ${s.open ? "open circle (excluded)" : "closed dot (included)"}, shaded ${s.dir}.`
    };
  }
});

const U5_M1 = defineLab<{ a: number; b: number; mult: number }>({
  id: "U5.M1",
  skillId: "U5.S2",
  title: "Why the Sign Flips",
  missions: [
    { prompt: r`Start with $2 < 5$ and multiply both sides by $-1$ to see $-2$ land to the RIGHT of $-5$.`, init: { a: 2, b: 5, mult: 1 }, done: (s) => s.mult === -1, solve: { mult: -1 } },
    { prompt: r`Multiply both sides of $2 < 5$ by $-2$ to confirm the inequality flips to $-4 > -10$.`, init: { a: 2, b: 5, mult: 1 }, done: (s) => s.mult === -2, solve: { mult: -2 } },
    { prompt: r`Check a positive multiplier ($+2$) on $-3 < 1$: the sign does NOT flip even though $-3$ is negative!`, init: { a: -3, b: 1, mult: -1 }, done: (s) => s.a === -3 && s.mult === 2, solve: { a: -3, b: 1, mult: 2 } }
  ],
  custom: <Try inputs={[["Custom left", 2], ["Custom right", 5], ["Custom factor", -3]]} fn={(a, b, k) => `${a * k} ${a * k < b * k ? "<" : a * k > b * k ? ">" : "="} ${b * k}`} />,
  view: ({ s, set }) => {
    const na = s.a * s.mult;
    const nb = s.b * s.mult;
    const clamp = (v: number) => Math.max(-12, Math.min(12, v));
    const X = (v: number) => 50 + ((clamp(v) + 12) / 24) * 580;
    const flipped = s.mult < 0;
    const rel = na < nb ? "<" : na > nb ? ">" : "=";
    return {
      stage: (
        <g>
          <Txt x={340} y={48} size={18} weight={700} tone={flipped ? TONE.error : TONE.secondary}>
            {`Original: ${s.a} < ${s.b}    →    ×(${s.mult}):    ${na} ${rel} ${nb}${flipped ? "  (FLIPPED!)" : "  (same direction)"}`}
          </Txt>
          <NumberLineBase min={-12} max={12} step={2} y={176} />
          <Dot x={X(na)} y={176} tone={TONE.primary} label={String(na)} dy={-18} dx={0} />
          <Dot x={X(nb)} y={176} tone={TONE.error} label={String(nb)} dy={-38} dx={0} />
          <Txt x={340} y={266} size={12} tone="var(--text-muted)">
            {flipped ? "Multiplying by a negative reflects the entire number line across 0, reversing left and right." : "Multiplying by a positive scales distance without reflecting across 0."}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {[-2, -1, 1, 2].map((k) => (
            <Btn key={k} active={s.mult === k} on={() => set({ mult: k })}>
              {`Multiply by ${k > 0 ? `+${k}` : k}`}
            </Btn>
          ))}
        </div>
      ),
      takeaway: flipped
        ? r`Multiplying by $${s.mult} < 0$ reflects across $0$, flipping $<$ to $>$ ($${na} > ${nb}$).`
        : r`Multiplying by $${s.mult} > 0$ keeps order unchanged ($${na} < ${nb}$).`
    };
  }
});

const U5_M2 = defineLab<{ mode: "AND" | "OR"; lo: number; hi: number }>({
  id: "U5.M2",
  skillId: "U5.S4",
  title: "Overlap vs. Either (AND / OR)",
  missions: [
    { prompt: r`Show the AND intersection $-3 \le x \le 4$: select AND, set low $= -3$ and high $= 4$.`, init: { mode: "OR", lo: -2, hi: 3 }, done: (s) => s.mode === "AND" && s.lo === -3 && s.hi === 4, solve: { mode: "AND", lo: -3, hi: 4 } },
    { prompt: r`Switch to OR to show the two outer tails $x \le -3$ or $x \ge 4$.`, init: { mode: "AND", lo: -3, hi: 4 }, done: (s) => s.mode === "OR" && s.lo === -3 && s.hi === 4, solve: { mode: "OR", lo: -3, hi: 4 } },
    { prompt: r`Set AND between $-5$ and $1$ to see every number that satisfies BOTH inequalities.`, init: { mode: "OR", lo: -3, hi: 4 }, done: (s) => s.mode === "AND" && s.lo === -5 && s.hi === 1, solve: { mode: "AND", lo: -5, hi: 1 } }
  ],
  custom: <Try inputs={[["Custom test x", 0], ["Custom low", -3], ["Custom high", 4]]} fn={(x, lo, hi) => `AND (${lo}≤x≤${hi}): ${x >= lo && x <= hi ? "TRUE" : "false"} | OR (x≤${lo} or x≥${hi}): ${x <= lo || x >= hi ? "TRUE" : "false"}`} />,
  view: ({ s, set }) => {
    const X = (v: number) => 50 + ((v + 8) / 16) * 580;
    return {
      stage: (
        <g>
          <Txt x={340} y={54} size={18} weight={700} tone={TONE.primary}>
            {s.mode === "AND" ? `AND (Overlap):  ${s.lo} ≤ x ≤ ${s.hi}` : `OR (Either tail):  x ≤ ${s.lo}  or  x ≥ ${s.hi}`}
          </Txt>
          <NumberLineBase min={-8} max={8} step={2} y={175} />
          {s.mode === "AND" ? (
            <line x1={X(s.lo)} y1={175} x2={X(s.hi)} y2={175} stroke={TONE.secondary} stroke-width={6} />
          ) : (
            <g>
              <line x1={42} y1={175} x2={X(s.lo)} y2={175} stroke={TONE.error} stroke-width={6} />
              <line x1={X(s.hi)} y1={175} x2={638} y2={175} stroke={TONE.error} stroke-width={6} />
            </g>
          )}
          <Dot x={X(s.lo)} y={175} tone={s.mode === "AND" ? TONE.secondary : TONE.error} label={String(s.lo)} dy={-18} dx={0} />
          <Dot x={X(s.hi)} y={175} tone={s.mode === "AND" ? TONE.secondary : TONE.error} label={String(s.hi)} dy={-18} dx={0} />
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.mode === "AND"} on={() => set({ mode: "AND" })}>AND (between)</Btn>
          <Btn active={s.mode === "OR"} on={() => set({ mode: "OR" })}>OR (outer tails)</Btn>
          <Slider label="Low endpoint" min={-7} max={s.hi - 1} value={s.lo} on={(lo) => set({ lo })} />
          <Slider label="High endpoint" min={s.lo + 1} max={7} value={s.hi} on={(hi) => set({ hi })} />
        </div>
      ),
      takeaway:
        s.mode === "AND"
          ? r`AND keeps only the overlap between $${s.lo}$ and $${s.hi}$: $${s.lo} \le x \le ${s.hi}$.`
          : r`OR keeps either outer tail: $x \le ${s.lo}$ or $x \ge ${s.hi}$.`
    };
  }
});

export const U5_LABS: DefinedLab[] = [U5_M0, U5_M1, U5_M2];
