/** Prealgebra Unit 6 Micro-Labs: U6.M1 (Percent Bar: Reverse %) & U6.M2 (Unit Canceler). */
import { Btn, Slider, TONE, Try, Txt, defineLab, fmt, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

/** "≈" when `money` rounds the value to the nearest cent, "=" when it is exact. */
const eq = (n: number) => (Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? "=" : "≈");

/** Whole dollars as `80`, other amounts to the cent as `76.80`. */
const money = (n: number) => (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(2));

const U6_M1 = defineLab<{ sale: number; pctOff: number; method: "wrong" | "right" }>({
  id: "U6.M1",
  skillId: "U6.S5",
  title: "Percent Bar: Why Reverse % Tricks You",
  missions: [
    {
      prompt: r`An item costs $\$80$ after $20\%$ off. Predict the original price. Then find the method whose check comes back to $\$80$.`,
      init: { sale: 80, pctOff: 20, method: "wrong" },
      done: (s) => s.pctOff === 20 && s.method === "right",
      solve: { pctOff: 20, method: "right" },
      predict: [
        pick(
          "The original price was",
          [r`$\$64$`, r`That takes $20\%$ off again. The original price is higher than the sale price.`],
          [r`$\$96$`, r`That adds $20\%$ of the sale price. The discount was $20\%$ of the original price, which is larger.`],
          [r`$\$100$`],
          [r`$\$400$`, r`That divides by $0.20$, the part taken off. $\$80$ is the part paid, $0.80$ of the original.`]
        )
      ]
    },
    {
      prompt: r`An item costs $\$60$ after $25\%$ off. Predict the original price. Then set the discount to $25\%$ and find the method whose check comes back to $\$60$.`,
      init: { sale: 60, pctOff: 20, method: "wrong" },
      done: (s) => s.sale === 60 && s.pctOff === 25 && s.method === "right",
      solve: { sale: 60, pctOff: 25, method: "right" },
      show: { pctOff: 25 },
      predict: [
        pick(
          "The original price was",
          [r`$\$45$`, r`That takes $25\%$ off again. The original price is higher than the sale price.`],
          [r`$\$75$`, r`That adds $25\%$ of the sale price. The discount was $25\%$ of the original price, which is larger.`],
          [r`$\$80$`],
          [r`$\$85$`, r`That adds $\$25$. The discount was $25\%$, not $25$ dollars.`]
        )
      ]
    },
    {
      prompt: r`An item costs $\$50$ after $50\%$ off. Predict the original price. Then set the discount to $50\%$ and check.`,
      init: { sale: 50, pctOff: 20, method: "wrong" },
      done: (s) => s.sale === 50 && s.pctOff === 50 && s.method === "right",
      solve: { sale: 50, pctOff: 50, method: "right" },
      show: { pctOff: 50 },
      predict: [
        pick(
          "The original price was",
          [r`$\$25$`, r`That takes $50\%$ off again. The original price is higher than the sale price.`],
          [r`$\$75$`, r`That adds half of the sale price. $\$50$ is half of the original price.`],
          [r`$\$100$`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom sale $", 64], ["Custom % off", 20]]} fn={(sale, pct) => `Original = ${sale} ÷ ${fmt((100 - pct) / 100)} ${eq(sale / (1 - pct / 100))} $${money(sale / (1 - pct / 100))}`} />,
  view: ({ s, set, known }) => {
    const mult = (100 - s.pctOff) / 100;
    const trueOrig = s.sale / mult;
    const wrongAdd = s.sale * (1 + s.pctOff / 100);
    const barW = 440;
    const ox = 120;
    const tone = s.method === "right" ? TONE.secondary : TONE.error;
    const explain =
      s.method === "right"
        ? [
            `Divide by ${mult.toFixed(2)}`,
            `$${s.sale} ÷ ${mult.toFixed(2)} ${eq(trueOrig)} $${money(trueOrig)}`,
            `Check: ${mult.toFixed(2)} × $${money(trueOrig)} ${eq(trueOrig)} $${s.sale} ✓`
          ]
        : [
            `Trap: add ${s.pctOff}% back`,
            `$${s.sale} × ${(1 + s.pctOff / 100).toFixed(2)} ${eq(wrongAdd)} $${money(wrongAdd)}`,
            `Check: ${mult.toFixed(2)} × $${money(wrongAdd)} ${eq(wrongAdd * mult)} $${money(wrongAdd * mult)} ≠ $${s.sale}`
          ];
    return {
      stage: (
        <g>
          <Txt x={340} y={40} size={16} weight={700}>
            {known ? `Sale price $${s.sale} after ${s.pctOff}% off → paid ${100 - s.pctOff}% (multiplier ${mult.toFixed(2)})` : `Sale price $${s.sale} after ${s.pctOff}% off`}
          </Txt>
          <rect x={ox} y={88} width={barW} height={42} fill={TONE.primary} fill-opacity={0.12} stroke={TONE.primary} stroke-width={2} />
          <rect x={ox} y={88} width={barW * mult} height={42} fill={TONE.secondary} fill-opacity={0.28} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={ox + (barW * mult) / 2} y={114} size={13} weight={700} tone={TONE.secondary}>{`Sale $${s.sale} (${100 - s.pctOff}%)`}</Txt>
          <Txt x={ox + barW * mult + (barW * (1 - mult)) / 2} y={114} size={12} weight={700} tone={TONE.error}>{`−${s.pctOff}%`}</Txt>
          {known ? <rect x={ox} y={156} width={barW} height={122} rx={8} fill={tone} fill-opacity={0.14} stroke={tone} stroke-width={2} /> : null}
          {known ? (
            explain.map((line, i) => (
              <Txt key={line} x={340} y={189 + i * 34} size={15} weight={700} tone={tone}>{line}</Txt>
            ))
          ) : (
            <Txt x={340} y={200} size={16} weight={700}>Whole bar = original price = ?</Txt>
          )}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Discount %" min={10} max={50} step={5} value={s.pctOff} on={(pctOff) => set({ pctOff })} />
          <Btn active={s.method === "wrong"} on={() => set({ method: "wrong" })}>{`Add ${s.pctOff}% Back`}</Btn>
          <Btn active={s.method === "right"} on={() => set({ method: "right" })}>{`Divide by ${mult.toFixed(2)}`}</Btn>
        </div>
      ),
      takeaway:
        s.method === "right"
          ? r`Reverse percent divides by $(1 - r) = ${mult.toFixed(2)}$: $\$${s.sale} \div ${mult.toFixed(2)} ${eq(trueOrig) === "=" ? "=" : "\\approx"} \$${money(trueOrig)}$.`
          : r`Adding ${s.pctOff}% onto the smaller sale price takes ${s.pctOff}% of the wrong base!`
    };
  }
});

const U6_M2 = defineLab<{ flipped: boolean; canceled: boolean; mph: number }>({
  id: "U6.M2",
  skillId: "U6.S3",
  title: "Unit Canceler",
  missions: [
    {
      prompt: r`Change $60\text{ mi/hr}$ into feet per hour. Predict the conversion factor that cancels miles, and the unit that is left. Then set the factor and cancel to check.`,
      init: { flipped: true, canceled: false, mph: 60 },
      done: (s) => !s.flipped && s.canceled,
      solve: { flipped: false, canceled: true },
      predict: [
        pick(
          "Multiply by",
          [r`$\frac{1\text{ mi}}{5280\text{ ft}}$`, r`That puts miles on top twice, so nothing cancels.`],
          [r`$\frac{5280\text{ ft}}{1\text{ mi}}$`]
        ),
        pick(
          "The unit left is",
          ["ft/hr"],
          ["ft/mi", r`Miles cancel, and hours stay on the bottom.`],
          ["mi/ft", r`Miles cancel, feet stay on top, and hours stay on the bottom.`]
        )
      ]
    },
    {
      prompt: r`Predict $30\text{ mi/hr}$ in $\text{ft/min}$. Then line up the factor, cancel and read the result to check. (There are $5280$ feet in a mile.)`,
      init: { flipped: true, canceled: false, mph: 30 },
      done: (s) => s.mph === 30 && !s.flipped && s.canceled,
      solve: { mph: 30, flipped: false, canceled: true },
      predict: [
        pick(
          r`$30\text{ mi/hr}$ is`,
          [r`$44\text{ ft/min}$`, r`$44$ is feet per second. Divide by $60$ once to go from hours to minutes.`],
          [r`$2640\text{ ft/min}$`],
          [r`$158{,}400\text{ ft/min}$`, r`That is feet per hour. Divide by $60$ to get feet per minute.`],
          [r`$9{,}504{,}000\text{ ft/min}$`, r`That multiplies by $60$. In one minute you go less far than in one hour, so divide.`]
        )
      ]
    },
    {
      prompt: r`$45\text{ mi/hr}$ is $1.5$ times as fast as $30\text{ mi/hr}$. Predict it in $\text{ft/min}$, then line up the factor and cancel to check.`,
      init: { flipped: true, canceled: false, mph: 45 },
      done: (s) => s.mph === 45 && !s.flipped && s.canceled,
      solve: { mph: 45, flipped: false, canceled: true },
      predict: [
        pick(
          r`$45\text{ mi/hr}$ is`,
          [r`$2655\text{ ft/min}$`, r`That adds $15$ to $2640$. The speed is $1.5$ times as fast, so multiply.`],
          [r`$5280\text{ ft/min}$`, r`That doubles $2640$, which is the answer for $60\text{ mi/hr}$.`],
          [r`$237{,}600\text{ ft/min}$`, r`That is feet per hour. Divide by $60$ to get feet per minute.`],
          [r`$3960\text{ ft/min}$`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom mi/hr", 20]]} fn={(v) => `${v} mi/hr = ${fmt((v * 5280) / 60)} ft/min = ${fmt((v * 5280) / 3600)} ft/sec`} />,
  view: ({ s, set, known }) => {
    const canCancel = !s.flipped;
    const ftPerHr = s.mph * 5280;
    return {
      stage: (
        <g>
          <Txt x={340} y={40} size={15} weight={700}>{known ? "Place the old unit diagonally opposite so it cancels cleanly" : `Convert ${s.mph} mi/hr`}</Txt>
          <Txt x={200} y={118} size={18} weight={700} tone={canCancel && s.canceled ? TONE.secondary : TONE.primary}>{`${s.mph} mi`}</Txt>
          <line x1={145} y1={134} x2={255} y2={134} stroke={TONE.axis} stroke-width={2.2} />
          <Txt x={200} y={162} size={18} weight={700}>1 hr</Txt>
          <Txt x={290} y={142} size={22} weight={700}>×</Txt>
          <Txt x={390} y={118} size={18} weight={700} tone={known && s.flipped ? TONE.error : TONE.primary}>{!known ? "?" : s.flipped ? "1 mi" : "5280 ft"}</Txt>
          <line x1={325} y1={134} x2={455} y2={134} stroke={TONE.axis} stroke-width={2.2} />
          <Txt x={390} y={162} size={18} weight={700} tone={canCancel && s.canceled ? TONE.secondary : TONE.primary}>{!known ? "?" : s.flipped ? "5280 ft" : "1 mi"}</Txt>
          {canCancel && s.canceled ? (
            <g>
              <line x1={215} y1={104} x2={245} y2={122} stroke={TONE.error} stroke-width={2.5} />
              <line x1={392} y1={148} x2={422} y2={166} stroke={TONE.error} stroke-width={2.5} />
            </g>
          ) : null}
          <Txt x={340} y={244} size={15} weight={700} tone={!known ? "var(--text-muted)" : canCancel && s.canceled ? TONE.secondary : TONE.error}>
            {!known
              ? "Which factor cancels miles?"
              : s.flipped
              ? "mi × mi on top makes mi²/(hr · ft) — upside down! Flip the conversion factor so mi is on the bottom."
              : s.canceled
                ? `mi cancels cleanly → ${ftPerHr.toLocaleString()} ft/hr (${fmt(ftPerHr / 60)} ft/min)`
                : "mi is on top AND bottom — click Cancel Matching Units!"}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn on={() => set({ flipped: !s.flipped, canceled: false })}>Flip Conversion Factor</Btn>
          <Btn active={canCancel && s.canceled} disabled={!canCancel} on={() => set({ canceled: canCancel })}>Cancel Matching Units</Btn>
        </div>
      ),
      takeaway: canCancel
        ? r`Diagonal units cancel: $\frac{${s.mph}\text{ mi}}{1\text{ hr}} \cdot \frac{5280\text{ ft}}{1\text{ mi}} = ${ftPerHr}\text{ ft/hr}$.`
        : r`Old unit is on top in both fractions — flip the conversion factor so it sits on the bottom.`
    };
  }
});

export const U6_LABS: DefinedLab[] = [U6_M1, U6_M2];
