/** How a score is written: whole numbers as they are, and partial credit on a proof as a fraction, like 13⅓. */
const PARTS: ReadonlyArray<readonly [number, string]> = [
  [1 / 2, "½"], [1 / 3, "⅓"], [2 / 3, "⅔"], [1 / 4, "¼"], [3 / 4, "¾"], [1 / 5, "⅕"], [2 / 5, "⅖"], [3 / 5, "⅗"], [4 / 5, "⅘"],
  [1 / 6, "⅙"], [5 / 6, "⅚"], [1 / 7, "⅐"], [1 / 8, "⅛"], [3 / 8, "⅜"], [5 / 8, "⅝"], [7 / 8, "⅞"], [1 / 9, "⅑"], [1 / 10, "⅒"]
];

export function scoreText(score: number): string {
  if (Number.isInteger(score)) return String(score);
  const whole = Math.floor(score);
  const part = PARTS.find(([v]) => Math.abs(score - whole - v) < 0.002);
  return part ? `${whole || ""}${part[1]}` : String(Math.round(score * 100) / 100);
}
