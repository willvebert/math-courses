/** Exact rational arithmetic on BigInt (always reduced, denominator > 0). */

function bigAbs(a: bigint): bigint {
  return a < 0n ? -a : a;
}

export function bigGcd(a: bigint, b: bigint): bigint {
  a = bigAbs(a);
  b = bigAbs(b);
  while (b !== 0n) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a;
}

export type RationalLike = Rational | number | bigint | string;

export class Rational {
  readonly n: bigint;
  readonly d: bigint;

  private constructor(n: bigint, d: bigint) {
    this.n = n;
    this.d = d;
  }

  static readonly ZERO = new Rational(0n, 1n);
  static readonly ONE = new Rational(1n, 1n);

  static of(n: bigint | number, d: bigint | number = 1n): Rational {
    const bn = typeof n === "bigint" ? n : Rational.intToBig(n);
    const bd = typeof d === "bigint" ? d : Rational.intToBig(d);
    if (bd === 0n) throw new RangeError("Rational denominator cannot be zero");
    if (bn === 0n) return Rational.ZERO;
    const g = bigGcd(bn, bd);
    const sign = bd < 0n ? -1n : 1n;
    return new Rational((sign * bn) / g, (sign * bd) / g);
  }

  private static intToBig(x: number): bigint {
    if (!Number.isInteger(x)) throw new RangeError(`Expected an integer, got ${x}`);
    return BigInt(x);
  }

  /** Exact conversion of a finite JS number (terminating binary fraction) or a decimal/fraction string. */
  static from(x: RationalLike): Rational {
    if (x instanceof Rational) return x;
    if (typeof x === "bigint") return Rational.of(x, 1n);
    if (typeof x === "number") {
      if (!Number.isFinite(x)) throw new RangeError("Cannot convert non-finite number to Rational");
      if (Number.isInteger(x)) return Rational.of(BigInt(x), 1n);
      return Rational.parse(Rational.numberToPlainString(x));
    }
    return Rational.parse(x);
  }

  private static numberToPlainString(x: number): string {
    const s = String(x);
    if (!/e/i.test(s)) return s;
    return x.toFixed(20).replace(/0+$/, "").replace(/\.$/, "");
  }

  /** Parses `-3`, `2.75`, `-.5`, `7/4`, `-7/-4`, `1 3/4` (mixed), with optional unicode minus. Throws on bad input. */
  static parse(raw: string): Rational {
    const parsed = Rational.tryParse(raw);
    if (!parsed) throw new SyntaxError(`Not a rational number: ${raw}`);
    return parsed;
  }

  static tryParse(raw: string): Rational | null {
    const s = String(raw).replace(/\u2212/g, "-").trim();
    let m = /^([+-]?)(\d+)\s+(\d+)\/(\d+)$/.exec(s);
    if (m) {
      const whole = BigInt(m[2] as string);
      const num = BigInt(m[3] as string);
      const den = BigInt(m[4] as string);
      if (den === 0n) return null;
      const r = Rational.of(whole * den + num, den);
      return m[1] === "-" ? r.neg() : r;
    }
    m = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
    if (m) {
      const den = BigInt(m[2] as string);
      if (den === 0n) return null;
      return Rational.of(BigInt(m[1] as string), den);
    }
    m = /^([+-]?)(\d*)(?:\.(\d+))?$/.exec(s);
    if (m && ((m[2] ?? "") !== "" || (m[3] ?? "") !== "")) {
      const intPart = m[2] ? BigInt(m[2]) : 0n;
      const frac = m[3] ?? "";
      const scale = 10n ** BigInt(frac.length);
      const r = Rational.of(intPart * scale + (frac ? BigInt(frac) : 0n), scale);
      return m[1] === "-" ? r.neg() : r;
    }
    return null;
  }

  add(o: RationalLike): Rational {
    const b = Rational.from(o);
    return Rational.of(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  sub(o: RationalLike): Rational {
    return this.add(Rational.from(o).neg());
  }
  mul(o: RationalLike): Rational {
    const b = Rational.from(o);
    return Rational.of(this.n * b.n, this.d * b.d);
  }
  div(o: RationalLike): Rational {
    const b = Rational.from(o);
    if (b.n === 0n) throw new RangeError("Division by zero");
    return Rational.of(this.n * b.d, this.d * b.n);
  }
  neg(): Rational {
    return this.n === 0n ? this : new Rational(-this.n, this.d);
  }
  abs(): Rational {
    return this.n < 0n ? this.neg() : this;
  }
  inv(): Rational {
    return Rational.ONE.div(this);
  }
  pow(k: number): Rational {
    if (!Number.isInteger(k)) throw new RangeError("Rational.pow needs an integer exponent");
    if (k < 0) return this.inv().pow(-k);
    return Rational.of(this.n ** BigInt(k), this.d ** BigInt(k));
  }
  cmp(o: RationalLike): -1 | 0 | 1 {
    const b = Rational.from(o);
    const l = this.n * b.d;
    const r = b.n * this.d;
    return l < r ? -1 : l > r ? 1 : 0;
  }
  eq(o: RationalLike): boolean {
    return this.cmp(o) === 0;
  }
  isZero(): boolean {
    return this.n === 0n;
  }
  isInteger(): boolean {
    return this.d === 1n;
  }
  sign(): -1 | 0 | 1 {
    return this.n < 0n ? -1 : this.n > 0n ? 1 : 0;
  }
  toNumber(): number {
    return Number(this.n) / Number(this.d);
  }
  /** `3`, `-7/4`. */
  toString(): string {
    return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`;
  }
  /** `3`, `-\frac{7}{4}` (sign outside the fraction). */
  toLatex(): string {
    if (this.d === 1n) return String(this.n);
    const sign = this.n < 0n ? "-" : "";
    return `${sign}\\frac{${bigAbs(this.n)}}{${this.d}}`;
  }
  /** Terminating decimal string, or null when the denominator has prime factors other than 2 and 5. */
  toTerminatingDecimal(): string | null {
    let d = this.d;
    let twos = 0;
    let fives = 0;
    while (d % 2n === 0n) {
      d /= 2n;
      twos++;
    }
    while (d % 5n === 0n) {
      d /= 5n;
      fives++;
    }
    if (d !== 1n) return null;
    const places = Math.max(twos, fives);
    if (places === 0) return String(this.n);
    const scaled = (bigAbs(this.n) * 10n ** BigInt(places)) / this.d;
    const digits = scaled.toString().padStart(places + 1, "0");
    const out = `${digits.slice(0, -places)}.${digits.slice(-places)}`.replace(/0+$/, "").replace(/\.$/, "");
    return (this.n < 0n ? "-" : "") + out;
  }
}
