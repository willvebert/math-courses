import { Rational, type RationalLike } from "./rational.ts";

/** `coef · √radicand` in simplest form (square-free integer radicand ≥ 1; radicand 1 means rational). */
export class Radical {
  readonly coef: Rational;
  readonly radicand: bigint;

  private constructor(coef: Rational, radicand: bigint) {
    this.coef = coef;
    this.radicand = radicand;
  }

  static of(coef: RationalLike, radicand: bigint | number): Radical {
    let c = Rational.from(coef);
    let r = typeof radicand === "bigint" ? radicand : BigInt(radicand);
    if (r < 0n) throw new RangeError("Radical radicand must be non-negative (no imaginary numbers)");
    if (r === 0n || c.isZero()) return new Radical(Rational.ZERO, 1n);
    for (let f = 2n; f * f <= r; f++) {
      while (r % (f * f) === 0n) {
        r /= f * f;
        c = c.mul(Rational.of(f, 1n));
      }
    }
    return new Radical(c, r);
  }

  /** `√n` simplified, e.g. `sqrt(72)` → `6√2`. */
  static sqrt(n: bigint | number): Radical {
    return Radical.of(1, n);
  }

  /** `√(p/q)` rationalized: `√(p/q) = √(pq)/q`. */
  static sqrtRational(x: RationalLike): Radical {
    const r = Rational.from(x);
    if (r.sign() < 0) throw new RangeError("Cannot take the square root of a negative rational");
    return Radical.of(Rational.of(1n, r.d), r.n * r.d);
  }

  isRational(): boolean {
    return this.radicand === 1n;
  }
  isLike(o: Radical): boolean {
    return this.radicand === o.radicand || this.coef.isZero() || o.coef.isZero();
  }
  /** Adds like radicals; returns null for unlike radicands (e.g. `√2 + √3`). */
  add(o: Radical): Radical | null {
    if (this.coef.isZero()) return o;
    if (o.coef.isZero()) return this;
    if (this.radicand !== o.radicand) return null;
    return Radical.of(this.coef.add(o.coef), this.radicand);
  }
  mul(o: Radical): Radical {
    return Radical.of(this.coef.mul(o.coef), this.radicand * o.radicand);
  }
  scale(k: RationalLike): Radical {
    return Radical.of(this.coef.mul(Rational.from(k)), this.radicand);
  }
  equals(o: Radical): boolean {
    return this.coef.eq(o.coef) && (this.coef.isZero() || this.radicand === o.radicand);
  }
  toNumber(): number {
    return this.coef.toNumber() * Math.sqrt(Number(this.radicand));
  }
  /** `6\sqrt{2}`, `-\frac{\sqrt{3}}{2}`, `\frac{5\sqrt{2}}{3}`. */
  toLatex(): string {
    if (this.radicand === 1n) return this.coef.toLatex();
    const root = `\\sqrt{${this.radicand}}`;
    const c = this.coef;
    const sign = c.sign() < 0 ? "-" : "";
    const abs = c.abs();
    const numer = abs.n === 1n ? root : `${abs.n}${root}`;
    return abs.d === 1n ? `${sign}${numer}` : `${sign}\\frac{${numer}}{${abs.d}}`;
  }
}
