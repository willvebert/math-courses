import { Rational, type RationalLike } from "./rational.ts";

/** Dense single-variable polynomial with exact rational coefficients; `coeffs[i]` multiplies `x^i`. */
export class Polynomial {
  readonly coeffs: readonly Rational[];
  readonly variable: string;

  private constructor(coeffs: Rational[], variable: string) {
    let end = coeffs.length;
    while (end > 0 && (coeffs[end - 1] as Rational).isZero()) end--;
    this.coeffs = Object.freeze(coeffs.slice(0, end));
    this.variable = variable;
  }

  /** Coefficients from lowest to highest degree: `fromCoeffs([c, b, a])` is `ax^2 + bx + c`. */
  static fromCoeffs(coeffs: readonly RationalLike[], variable = "x"): Polynomial {
    return new Polynomial(coeffs.map((c) => Rational.from(c)), variable);
  }

  /** Coefficients from highest to lowest degree: `fromDescending([a, b, c])` is `ax^2 + bx + c`. */
  static fromDescending(coeffs: readonly RationalLike[], variable = "x"): Polynomial {
    return Polynomial.fromCoeffs([...coeffs].reverse(), variable);
  }

  /** `lead * Π (x - r)` */
  static fromRoots(roots: readonly RationalLike[], lead: RationalLike = 1, variable = "x"): Polynomial {
    let p = Polynomial.fromCoeffs([lead], variable);
    for (const r of roots) p = p.mul(Polynomial.fromCoeffs([Rational.from(r).neg(), 1], variable));
    return p;
  }

  static zero(variable = "x"): Polynomial {
    return new Polynomial([], variable);
  }

  /** -1 for the zero polynomial. */
  degree(): number {
    return this.coeffs.length - 1;
  }
  isZero(): boolean {
    return this.coeffs.length === 0;
  }
  coeff(i: number): Rational {
    return this.coeffs[i] ?? Rational.ZERO;
  }
  leading(): Rational {
    return this.coeffs[this.coeffs.length - 1] ?? Rational.ZERO;
  }

  add(o: Polynomial): Polynomial {
    const n = Math.max(this.coeffs.length, o.coeffs.length);
    const out: Rational[] = [];
    for (let i = 0; i < n; i++) out.push(this.coeff(i).add(o.coeff(i)));
    return new Polynomial(out, this.variable);
  }
  sub(o: Polynomial): Polynomial {
    return this.add(o.scale(-1));
  }
  scale(k: RationalLike): Polynomial {
    const r = Rational.from(k);
    return new Polynomial(this.coeffs.map((c) => c.mul(r)), this.variable);
  }
  mul(o: Polynomial): Polynomial {
    if (this.isZero() || o.isZero()) return Polynomial.zero(this.variable);
    const out: Rational[] = Array.from({ length: this.coeffs.length + o.coeffs.length - 1 }, () => Rational.ZERO);
    this.coeffs.forEach((a, i) => {
      o.coeffs.forEach((b, j) => {
        out[i + j] = (out[i + j] as Rational).add(a.mul(b));
      });
    });
    return new Polynomial(out, this.variable);
  }
  pow(k: number): Polynomial {
    if (!Number.isInteger(k) || k < 0) throw new RangeError("Polynomial.pow needs a non-negative integer");
    let result = Polynomial.fromCoeffs([1], this.variable);
    for (let i = 0; i < k; i++) result = result.mul(this);
    return result;
  }
  /** Substitutes another polynomial: `p.compose(q)` is `p(q(x))` (structure substitution). */
  compose(q: Polynomial): Polynomial {
    let result = Polynomial.zero(this.variable);
    for (let i = this.coeffs.length - 1; i >= 0; i--) {
      result = result.mul(q).add(Polynomial.fromCoeffs([this.coeff(i)], this.variable));
    }
    return result;
  }
  derivative(): Polynomial {
    return new Polynomial(this.coeffs.slice(1).map((c, i) => c.mul(i + 1)), this.variable);
  }

  /** Long division: `this = quotient * divisor + remainder`, `deg(remainder) < deg(divisor)`. */
  divmod(divisor: Polynomial): { quotient: Polynomial; remainder: Polynomial } {
    if (divisor.isZero()) throw new RangeError("Polynomial division by zero");
    let rem: Rational[] = this.coeffs.slice();
    const dDeg = divisor.degree();
    const q: Rational[] = Array.from({ length: Math.max(0, this.degree() - dDeg + 1) }, () => Rational.ZERO);
    const lead = divisor.leading();
    while (rem.length - 1 >= dDeg && rem.length > 0) {
      const shift = rem.length - 1 - dDeg;
      const factor = (rem[rem.length - 1] as Rational).div(lead);
      q[shift] = factor;
      for (let i = 0; i <= dDeg; i++) rem[shift + i] = (rem[shift + i] as Rational).sub(divisor.coeff(i).mul(factor));
      rem = new Polynomial(rem, this.variable).coeffs.slice();
      if (rem.length - 1 < dDeg) break;
    }
    return { quotient: new Polynomial(q, this.variable), remainder: new Polynomial(rem, this.variable) };
  }

  /** Monic greatest common divisor in Q[x], or the zero polynomial when both inputs are zero. */
  static gcd(a: Polynomial, b: Polynomial): Polynomial {
    let x = a;
    let y = b;
    while (!y.isZero()) {
      const r = x.divmod(y).remainder;
      x = y;
      y = r;
    }
    return x.isZero() ? x : x.scale(x.leading().inv());
  }

  /** Remainder Theorem helper: exact `p(c)`. */
  evaluate(x: RationalLike): Rational {
    const r = Rational.from(x);
    let acc = Rational.ZERO;
    for (let i = this.coeffs.length - 1; i >= 0; i--) acc = acc.mul(r).add(this.coeff(i));
    return acc;
  }
  evaluateNumber(x: number): number {
    let acc = 0;
    for (let i = this.coeffs.length - 1; i >= 0; i--) acc = acc * x + this.coeff(i).toNumber();
    return acc;
  }

  equals(o: Polynomial): boolean {
    if (this.coeffs.length !== o.coeffs.length) return false;
    return this.coeffs.every((c, i) => c.eq(o.coeff(i)));
  }

  /** Rational roots via the rational root theorem (integer-coefficient scaling first), ascending, with multiplicity. */
  rationalRoots(): Rational[] {
    if (this.degree() < 1) return [];
    let lcm = 1n;
    for (const c of this.coeffs) lcm = (lcm * c.d) / gcdBig(lcm, c.d);
    let p: Polynomial = this.scale(Rational.of(lcm, 1n));
    const roots: Rational[] = [];
    while (p.degree() >= 1 && p.coeff(0).isZero()) {
      roots.push(Rational.ZERO);
      p = new Polynomial(p.coeffs.slice(1), this.variable);
    }
    let changed = true;
    while (changed && p.degree() >= 1) {
      changed = false;
      const a0 = absBig(p.coeff(0).n);
      const an = absBig(p.leading().n);
      for (const num of divisors(a0)) {
        for (const den of divisors(an)) {
          for (const sgn of [1n, -1n]) {
            const cand = Rational.of(sgn * num, den);
            if (p.evaluate(cand).isZero()) {
              roots.push(cand);
              p = p.divmod(Polynomial.fromCoeffs([cand.neg(), 1], this.variable)).quotient;
              changed = true;
              break;
            }
          }
          if (changed) break;
        }
        if (changed) break;
      }
    }
    return roots.sort((a, b) => a.cmp(b));
  }

  toString(): string {
    return this.render(false);
  }
  toLatex(): string {
    return this.render(true);
  }

  private render(latex: boolean): string {
    if (this.isZero()) return "0";
    const v = this.variable;
    const parts: string[] = [];
    for (let i = this.coeffs.length - 1; i >= 0; i--) {
      const c = this.coeff(i);
      if (c.isZero()) continue;
      const negative = c.sign() < 0;
      const mag = c.abs();
      let coefStr = "";
      if (i === 0 || !mag.eq(1)) coefStr = latex ? mag.toLatex() : mag.isInteger() ? mag.toString() : `(${mag.toString()})`;
      const varStr = i === 0 ? "" : i === 1 ? v : latex ? `${v}^{${i}}` : `${v}^${i}`;
      const term = coefStr + varStr;
      if (parts.length === 0) parts.push(negative ? `-${term}` : term);
      else parts.push(negative ? ` - ${term}` : ` + ${term}`);
    }
    return parts.join("");
  }
}

function absBig(a: bigint): bigint {
  return a < 0n ? -a : a;
}
function gcdBig(a: bigint, b: bigint): bigint {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}
function divisors(n: bigint): bigint[] {
  if (n === 0n) return [1n];
  const out: bigint[] = [];
  for (let i = 1n; i * i <= n; i++) {
    if (n % i === 0n) {
      out.push(i);
      if (i * i !== n) out.push(n / i);
    }
    if (i > 1_000_000n) break;
  }
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
