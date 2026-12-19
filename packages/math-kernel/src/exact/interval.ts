import { Rational, type RationalLike } from "./rational.ts";

/** One interval; `null` endpoints mean ±infinity (always open). */
export interface Interval {
  lo: Rational | null;
  hi: Rational | null;
  loOpen: boolean;
  hiOpen: boolean;
}

export function interval(lo: RationalLike | null, hi: RationalLike | null, loOpen = false, hiOpen = false): Interval {
  const l = lo === null ? null : Rational.from(lo);
  const h = hi === null ? null : Rational.from(hi);
  return { lo: l, hi: h, loOpen: l === null ? true : loOpen, hiOpen: h === null ? true : hiOpen };
}

function isEmpty(iv: Interval): boolean {
  if (iv.lo === null || iv.hi === null) return false;
  const c = iv.lo.cmp(iv.hi);
  return c > 0 || (c === 0 && (iv.loOpen || iv.hiOpen));
}

function cmpLo(a: Interval, b: Interval): number {
  if (a.lo === null) return b.lo === null ? 0 : -1;
  if (b.lo === null) return 1;
  const c = a.lo.cmp(b.lo);
  if (c !== 0) return c;
  return a.loOpen === b.loOpen ? 0 : a.loOpen ? 1 : -1;
}

/** True when `a` (sorted first) overlaps or touches `b` so they merge into one interval. */
function connects(a: Interval, b: Interval): boolean {
  if (a.hi === null || b.lo === null) return true;
  const c = a.hi.cmp(b.lo);
  if (c > 0) return true;
  if (c < 0) return false;
  return !(a.hiOpen && b.loOpen);
}

function maxHi(a: Interval, b: Interval): Pick<Interval, "hi" | "hiOpen"> {
  if (a.hi === null || b.hi === null) return { hi: null, hiOpen: true };
  const c = a.hi.cmp(b.hi);
  if (c > 0) return { hi: a.hi, hiOpen: a.hiOpen };
  if (c < 0) return { hi: b.hi, hiOpen: b.hiOpen };
  return { hi: a.hi, hiOpen: a.hiOpen && b.hiOpen };
}

/** Normalized union of disjoint, sorted intervals (answers like `(-\infty, -2) \cup [3, \infty)`). */
export class IntervalSet {
  readonly parts: readonly Interval[];

  private constructor(parts: Interval[]) {
    this.parts = Object.freeze(parts);
  }

  static of(...intervals: Interval[]): IntervalSet {
    const sorted = intervals.filter((iv) => !isEmpty(iv)).sort(cmpLo);
    const merged: Interval[] = [];
    for (const iv of sorted) {
      const last = merged[merged.length - 1];
      if (last && connects(last, iv)) {
        merged[merged.length - 1] = { lo: last.lo, loOpen: last.loOpen, ...maxHi(last, iv) };
      } else {
        merged.push({ ...iv });
      }
    }
    return new IntervalSet(merged);
  }

  static readonly REALS = IntervalSet.of(interval(null, null));
  static readonly EMPTY = IntervalSet.of();

  contains(x: RationalLike): boolean {
    const r = Rational.from(x);
    return this.parts.some((iv) => {
      if (iv.lo !== null) {
        const c = r.cmp(iv.lo);
        if (c < 0 || (c === 0 && iv.loOpen)) return false;
      }
      if (iv.hi !== null) {
        const c = r.cmp(iv.hi);
        if (c > 0 || (c === 0 && iv.hiOpen)) return false;
      }
      return true;
    });
  }

  union(o: IntervalSet): IntervalSet {
    return IntervalSet.of(...this.parts, ...o.parts);
  }

  intersect(o: IntervalSet): IntervalSet {
    const out: Interval[] = [];
    for (const a of this.parts) {
      for (const b of o.parts) {
        const lo = cmpLo(a, b) >= 0 ? { lo: a.lo, loOpen: a.loOpen } : { lo: b.lo, loOpen: b.loOpen };
        let hi: Pick<Interval, "hi" | "hiOpen">;
        if (a.hi === null) hi = { hi: b.hi, hiOpen: b.hiOpen };
        else if (b.hi === null) hi = { hi: a.hi, hiOpen: a.hiOpen };
        else {
          const c = a.hi.cmp(b.hi);
          hi = c < 0 ? { hi: a.hi, hiOpen: a.hiOpen } : c > 0 ? { hi: b.hi, hiOpen: b.hiOpen } : { hi: a.hi, hiOpen: a.hiOpen || b.hiOpen };
        }
        out.push({ ...lo, ...hi });
      }
    }
    return IntervalSet.of(...out);
  }

  equals(o: IntervalSet): boolean {
    if (this.parts.length !== o.parts.length) return false;
    return this.parts.every((a, i) => {
      const b = o.parts[i] as Interval;
      const sameLo = a.lo === null ? b.lo === null : b.lo !== null && a.lo.eq(b.lo) && a.loOpen === b.loOpen;
      const sameHi = a.hi === null ? b.hi === null : b.hi !== null && a.hi.eq(b.hi) && a.hiOpen === b.hiOpen;
      return sameLo && sameHi;
    });
  }

  isEmpty(): boolean {
    return this.parts.length === 0;
  }

  /**
   * Parses interval notation: `(-inf, 3]`, `[2, 5) U (7, oo)`, `\left(-\infty, 4\right]\cup\{...}` (no sets of points),
   * `\varnothing` / `{}` for empty. Returns null on malformed input.
   */
  static parse(raw: string): IntervalSet | null {
    const s = String(raw)
      .replace(/\\left|\\right/g, "")
      .replace(/\\infty|infinity|inf|oo|∞/gi, "INF")
      .replace(/\u2212/g, "-")
      .replace(/\s+/g, "");
    if (s === "" ) return null;
    if (/^(\\varnothing|\\emptyset|\{\}|∅)$/.test(s)) return IntervalSet.EMPTY;
    const pieces = s.split(/\\cup|∪|U/);
    const parts: Interval[] = [];
    for (const piece of pieces) {
      const m = /^([([])([+-]?INF|[^,]+),([+-]?INF|[^)\]]+)([)\]])$/.exec(piece);
      if (!m) return null;
      const [, open, a, b, close] = m as unknown as [string, string, string, string, string];
      const lo = /INF/.test(a) ? (a.startsWith("-") ? null : undefined) : parseEndpoint(a);
      const hi = /INF/.test(b) ? (b.startsWith("-") ? undefined : null) : parseEndpoint(b);
      if (lo === undefined || hi === undefined) return null;
      if ((lo === null && open === "[") || (hi === null && close === "]")) return null;
      parts.push(interval(lo, hi, open === "(", close === ")"));
    }
    return IntervalSet.of(...parts);
  }

  toLatex(): string {
    if (this.parts.length === 0) return "\\varnothing";
    return this.parts
      .map((iv) => {
        const lo = iv.lo === null ? "-\\infty" : iv.lo.toLatex();
        const hi = iv.hi === null ? "\\infty" : iv.hi.toLatex();
        return `${iv.loOpen ? "(" : "["}${lo}, ${hi}${iv.hiOpen ? ")" : "]"}`;
      })
      .join(" \\cup ");
  }
}

function parseEndpoint(raw: string): Rational | undefined {
  const frac = /^(-?)\\frac\{(-?\d+)\}\{(-?\d+)\}$/.exec(raw);
  if (frac) {
    const r = Rational.tryParse(`${frac[2]}/${frac[3]}`);
    if (!r) return undefined;
    return frac[1] === "-" ? r.neg() : r;
  }
  return Rational.tryParse(raw) ?? undefined;
}
