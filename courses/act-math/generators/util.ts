/** Small helpers shared by the Unit 4+ generators. */
export const sgn = (n: number): string => (n < 0 ? "-" : "+");
/** A number as it goes after an operator: `(-3)` or `3`. */
export const par = (n: number): string => (n < 0 ? `(${n})` : String(n));
/** A decimal without floating-point dust: `880`, never `880.0000000000001`. */
export const num = (v: number): string => String(Number(v.toFixed(10)));
/** Signed sum of terms: `[[4, ""], [-6, "i"], [1, "i^2"]]` becomes `4 - 6i + i^2`. Zero terms drop out. */
export const sumTex = (terms: ReadonlyArray<readonly [number, string]>): string => {
  const out = terms
    .filter(([c]) => c !== 0)
    .map(([c, v], i) => `${i === 0 ? (c < 0 ? "-" : "") : c < 0 ? " - " : " + "}${v && Math.abs(c) === 1 ? v : `${Math.abs(c)}${v}`}`)
    .join("");
  return out || "0";
};
/** `n/d` as a stacked fraction, or just `n` when `d` is 1. */
export const over = (n: number, d: number): string => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);
/** `(n/d)^e = n^e/d^e`, without a denominator of 1. */
export const powRatio = (n: number, d: number, e: number): string => `${d === 1 ? n : `\\left(\\frac{${n}}{${d}}\\right)`}^${e} = ${over(n ** e, d ** e)}`;
/** `a x + b` text. */
export const lin = (a: number, b: number, v = "x"): string => {
  const head = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  return b === 0 ? head : `${head} ${sgn(b)} ${Math.abs(b)}`;
};
/** `(x - h)` text for a root at h. */
export const xm = (h: number, v = "x"): string => (h === 0 ? v : `${v} ${h < 0 ? "+" : "-"} ${Math.abs(h)}`);
export const frac = (n: string, d: string): string => `\\frac{${n}}{${d}}`;
export const nonzero = (lo: number, hi: number, rng: { int(a: number, b: number): number }): number => {
  let v = 0;
  for (let i = 0; i < 100 && v === 0; i++) v = rng.int(lo, hi);
  return v === 0 ? hi : v;
};
export const ipow = (b: number, e: number): number => b ** e;
/** `n / d` when exact, else null. */
export const exact = (n: number, d: number): number | null => (d !== 0 && n % d === 0 ? n / d : null);
/** Shuffle-free pick of a permutation of 1..n that moves every item (a derangement), drawn deterministically. */
export function derangement(rng: { int(a: number, b: number): number }, n: number): number[] {
  for (let t = 0; t < 100; t++) {
    const a = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) { const j = rng.int(0, i); [a[i], a[j]] = [a[j]!, a[i]!]; }
    if (a.every((v, i) => v !== i + 1)) return a;
  }
  return Array.from({ length: n }, (_, i) => ((i + 1) % n) + 1);
}
/** Multiple of pi as text: `3\\pi`, `\\pi`, or `0`. */
export const piText = (k: number): string => (k === 0 ? "0" : k === 1 ? "\\pi" : `${k}\\pi`);
/** Pythagorean triples (a, b, c) with a < b. */
export const TRIPLES: ReadonlyArray<readonly [number, number, number]> = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 12, 15], [6, 8, 10], [15, 20, 25]];
/** What to do to both sides so that `+ b` goes away: `Subtract 5 from both sides.` or `Add 5 to both sides.` */
export const undo = (b: number): string => (b < 0 ? `Add ${-b} to both sides.` : `Subtract ${b} from both sides.`);
/** A polynomial, highest power first, with a number put in for the variable: `3(-2)^2 + 5(-2) + 1`. */
export const at = (coefs: readonly number[], x: number): string =>
  sumTex(coefs.map((c, i) => {
    const e = coefs.length - 1 - i;
    return [c, e === 0 ? "" : `${Math.abs(c) === 1 ? par(x) : `(${x})`}${e > 1 ? `^${e}` : ""}`] as const;
  }));
