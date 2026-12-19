import { Polynomial } from "./polynomial.ts";
import { Rational, type RationalLike } from "./rational.ts";

export interface FactorTerm {
  root: Rational;
  multiplicity: number;
}

/** `lead * Π (x - rootᵢ)^mᵢ` with rational roots — the SAT/ACT "factored form" used for zeros and Vieta. */
export class FactoredPoly {
  readonly lead: Rational;
  readonly factors: readonly FactorTerm[];
  readonly variable: string;

  private constructor(lead: Rational, factors: FactorTerm[], variable: string) {
    const merged = new Map<string, FactorTerm>();
    for (const f of factors) {
      if (f.multiplicity <= 0) continue;
      const key = f.root.toString();
      const prev = merged.get(key);
      merged.set(key, { root: f.root, multiplicity: (prev?.multiplicity ?? 0) + f.multiplicity });
    }
    this.lead = lead;
    this.factors = Object.freeze([...merged.values()].sort((a, b) => a.root.cmp(b.root)));
    this.variable = variable;
  }

  static of(lead: RationalLike, roots: ReadonlyArray<RationalLike | { root: RationalLike; multiplicity: number }>, variable = "x"): FactoredPoly {
    const l = Rational.from(lead);
    if (l.isZero()) throw new RangeError("Leading coefficient cannot be zero");
    const factors = roots.map((r) =>
      typeof r === "object" && r !== null && !(r instanceof Rational) && "root" in r
        ? { root: Rational.from(r.root), multiplicity: r.multiplicity }
        : { root: Rational.from(r as RationalLike), multiplicity: 1 }
    );
    return new FactoredPoly(l, factors, variable);
  }

  /** Factors a polynomial whose roots are all rational; returns null otherwise. */
  static fromPolynomial(p: Polynomial): FactoredPoly | null {
    if (p.isZero()) return null;
    const roots = p.rationalRoots();
    if (roots.length !== p.degree()) return null;
    return FactoredPoly.of(p.leading(), roots, p.variable);
  }

  degree(): number {
    return this.factors.reduce((s, f) => s + f.multiplicity, 0);
  }
  /** Distinct zeros, ascending. */
  zeros(): Rational[] {
    return this.factors.map((f) => f.root);
  }
  /** Sum of roots with multiplicity (Vieta: -b/a for quadratics). */
  sumOfRoots(): Rational {
    return this.factors.reduce((s, f) => s.add(f.root.mul(f.multiplicity)), Rational.ZERO);
  }
  /** Product of roots with multiplicity (Vieta: c/a for quadratics). */
  productOfRoots(): Rational {
    return this.factors.reduce((s, f) => s.mul(f.root.pow(f.multiplicity)), Rational.ONE);
  }
  expand(): Polynomial {
    let p = Polynomial.fromCoeffs([this.lead], this.variable);
    for (const f of this.factors) p = p.mul(Polynomial.fromCoeffs([f.root.neg(), 1], this.variable).pow(f.multiplicity));
    return p;
  }
  evaluateNumber(x: number): number {
    return this.factors.reduce((acc, f) => acc * (x - f.root.toNumber()) ** f.multiplicity, this.lead.toNumber());
  }

  /** `3(x - 2)(x + \frac{1}{2})^{2}` */
  toLatex(): string {
    const lead = this.lead.eq(1) ? "" : this.lead.eq(-1) ? "-" : this.lead.toLatex();
    const body = this.factors
      .map((f) => {
        const r = f.root;
        const inner = r.isZero() ? this.variable : `${this.variable} ${r.sign() > 0 ? "-" : "+"} ${r.abs().toLatex()}`;
        const base = r.isZero() && f.multiplicity === 1 ? inner : `(${inner})`;
        return f.multiplicity === 1 ? base : `${r.isZero() ? `${inner}` : base}^{${f.multiplicity}}`;
      })
      .join("");
    return body ? `${lead}${body}` : this.lead.toLatex();
  }
}
