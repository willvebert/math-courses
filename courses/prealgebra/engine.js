/**
 * engine.js — Homeschool Prealgebra Self-Study Suite Math Core
 * Shared identically by index.html, drill.html, widgets.js, sync.js, and test-engine.js.
 * Pure vanilla ES6, zero external dependencies, 100% synchronous, zero Math.random().
 */
(function (global) {
  "use strict";

  const VERSION = "1.0.0";

  // =========================================================================
  // 1. DETERMINISTIC PRNG & SEEDING (Mulberry32 + FNV-1a 32-bit)
  // =========================================================================

  function hashSeed(input) {
    if (typeof input === "number" && Number.isFinite(input)) {
      return (input >>> 0) || 1;
    }
    const str = String(input ?? Date.now());
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function createRng(rawSeed) {
    const seed = hashSeed(rawSeed);
    let state = seed;

    function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    return {
      seed,
      next,
      int(min, max) {
        return Math.floor(next() * (max - min + 1)) + min;
      },
      nonZeroInt(min, max) {
        let v = 0;
        do {
          v = Math.floor(next() * (max - min + 1)) + min;
        } while (v === 0);
        return v;
      },
      pick(arr) {
        return arr[Math.floor(next() * arr.length)];
      },
      weightedPick(entries) {
        const total = entries.reduce((s, e) => s + e.weight, 0);
        let r = next() * total;
        for (const e of entries) {
          r -= e.weight;
          if (r <= 0) return e.value;
        }
        return entries[entries.length - 1].value;
      },
      shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }
    };
  }

  function sampleWithGuard(maxAttempts, attemptFn, fallbackFn) {
    for (let i = 0; i < maxAttempts; i++) {
      const res = attemptFn(i);
      if (res !== null && res !== undefined) return res;
    }
    return fallbackFn();
  }

  // =========================================================================
  // 2. EXACT INTERNAL MATH TYPES
  // =========================================================================

  function gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    if (a === 0 || b === 0) return 0;
    return (a / gcd(a, b)) * b;
  }

  function isPrime(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  class Fraction {
    constructor(n, d = 1, autoReduce = true) {
      if (d === 0) throw new Error("Division by zero in Fraction");
      if (!Number.isFinite(n) || !Number.isFinite(d)) {
        throw new Error("Non-finite Fraction arguments");
      }
      n = Math.trunc(n);
      d = Math.trunc(d);
      if (autoReduce) {
        if (d < 0) {
          n = -n;
          d = -d;
        }
        if (n === 0) {
          this.n = 0;
          this.d = 1;
        } else {
          const g = gcd(n, d);
          this.n = n / g;
          this.d = d / g;
        }
      } else {
        this.n = n;
        this.d = d;
      }
    }

    static raw(n, d = 1) {
      return new Fraction(n, d, false);
    }

    static from(val) {
      if (val instanceof Fraction) return val;
      if (typeof val === "number") {
        if (Number.isInteger(val)) return new Fraction(val, 1);
        return Fraction.fromDecimal(String(val));
      }
      if (typeof val === "string") {
        const s = val.trim();
        if (s.includes("/")) {
          const parts = s.split("/");
          if (parts.length === 2) {
            return new Fraction(Number(parts[0]), Number(parts[1]));
          }
        }
        return Fraction.fromDecimal(s);
      }
      throw new Error("Cannot convert to Fraction: " + val);
    }

    static fromDecimal(str) {
      const s = String(str).trim();
      const m = s.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
      if (!m) throw new Error("Invalid decimal: " + str);
      const sign = m[1] === "-" ? -1 : 1;
      const intPart = m[2];
      const fracPart = m[3] || "";
      const denom = Math.pow(10, fracPart.length);
      const num = sign * Number(intPart + fracPart);
      return new Fraction(num, denom, true);
    }

    static gcd(a, b) {
      return gcd(a, b);
    }

    static lcm(a, b) {
      return lcm(a, b);
    }

    reduce() {
      return new Fraction(this.n, this.d, true);
    }

    isReduced() {
      if (this.d <= 0) return false;
      if (this.n === 0) return this.d === 1;
      return gcd(this.n, this.d) === 1;
    }

    add(other) {
      const o = Fraction.from(other);
      return new Fraction(this.n * o.d + o.n * this.d, this.d * o.d);
    }

    sub(other) {
      const o = Fraction.from(other);
      return new Fraction(this.n * o.d - o.n * this.d, this.d * o.d);
    }

    mul(other) {
      const o = Fraction.from(other);
      return new Fraction(this.n * o.n, this.d * o.d);
    }

    div(other) {
      const o = Fraction.from(other);
      if (o.n === 0) throw new Error("Division by zero");
      return new Fraction(this.n * o.d, this.d * o.n);
    }

    pow(exp) {
      if (!Number.isInteger(exp)) throw new Error("Non-integer exponent");
      if (exp === 0) return new Fraction(1, 1);
      if (exp < 0) {
        if (this.n === 0) throw new Error("Zero to negative power");
        return new Fraction(this.d, this.n).pow(-exp);
      }
      return new Fraction(Math.pow(this.n, exp), Math.pow(this.d, exp));
    }

    neg() {
      return new Fraction(-this.n, this.d);
    }

    abs() {
      return new Fraction(Math.abs(this.n), Math.abs(this.d));
    }

    equals(other) {
      const a = this.reduce();
      const b = Fraction.from(other).reduce();
      return a.n === b.n && a.d === b.d;
    }

    compare(other) {
      const a = this.reduce();
      const b = Fraction.from(other).reduce();
      const diff = a.n * b.d - b.n * a.d;
      return diff < 0 ? -1 : diff > 0 ? 1 : 0;
    }

    isZero() {
      return this.n === 0;
    }

    isOne() {
      const r = this.reduce();
      return r.n === 1 && r.d === 1;
    }

    isNegOne() {
      const r = this.reduce();
      return r.n === -1 && r.d === 1;
    }

    isInteger() {
      return this.reduce().d === 1;
    }

    toDecimal() {
      return this.n / this.d;
    }

    toExactDecimalString() {
      const r = this.reduce();
      if (r.d === 1) return String(r.n);
      let d = r.d;
      let twos = 0;
      let fives = 0;
      while (d % 2 === 0) {
        d /= 2;
        twos++;
      }
      while (d % 5 === 0) {
        d /= 5;
        fives++;
      }
      if (d !== 1) return null;
      const k = Math.max(twos, fives);
      const scale = Math.pow(2, k - twos) * Math.pow(5, k - fives);
      const sign = r.n < 0 ? "-" : "";
      const digits = String(Math.abs(r.n) * scale).padStart(k + 1, "0");
      const intPart = digits.slice(0, digits.length - k);
      const fracPart = digits.slice(digits.length - k).replace(/0+$/, "");
      return fracPart ? `${sign}${intPart}.${fracPart}` : `${sign}${intPart}`;
    }

    toLatex() {
      const r = this.reduce();
      if (r.d === 1) return String(r.n);
      if (r.n < 0) return `-\\frac{${-r.n}}{${r.d}}`;
      return `\\frac{${r.n}}{${r.d}}`;
    }

    toCanonical() {
      const r = this.reduce();
      if (r.d === 1) return String(r.n);
      return `${r.n}/${r.d}`;
    }

    toString() {
      return this.toCanonical();
    }
  }

  Fraction.ZERO = new Fraction(0, 1);
  Fraction.ONE = new Fraction(1, 1);
  Fraction.NEG_ONE = new Fraction(-1, 1);

  class Radical {
    constructor(coeff, rad = 1) {
      this.coeff = coeff instanceof Fraction ? coeff : Fraction.from(coeff);
      if (!Number.isInteger(rad) || rad < 1) {
        throw new Error("Radical radicand must be a positive integer");
      }
      this.rad = rad;
    }

    static largestSquareFactor(n) {
      let best = 1;
      for (let k = 2; k * k <= n; k++) {
        if (n % (k * k) === 0) best = k;
      }
      return best;
    }

    simplify() {
      if (this.coeff.isZero()) return new Radical(Fraction.ZERO, 1);
      const k = Radical.largestSquareFactor(this.rad);
      const newRad = this.rad / (k * k);
      return new Radical(this.coeff.mul(new Fraction(k)).reduce(), newRad);
    }

    isFullySimplified() {
      if (this.coeff.isZero()) return this.rad === 1;
      return this.coeff.isReduced() && Radical.largestSquareFactor(this.rad) === 1;
    }

    equals(other) {
      if (!(other instanceof Radical)) return false;
      const a = this.simplify();
      const b = other.simplify();
      return a.coeff.equals(b.coeff) && a.rad === b.rad;
    }

    toLatex() {
      const c = this.coeff.reduce();
      if (c.isZero()) return "0";
      if (this.rad === 1) return c.toLatex();
      if (c.isOne()) return `\\sqrt{${this.rad}}`;
      if (c.isNegOne()) return `-\\sqrt{${this.rad}}`;
      return `${c.toLatex()}\\sqrt{${this.rad}}`;
    }

    toCanonical() {
      const c = this.coeff.reduce();
      if (c.isZero()) return "0";
      if (this.rad === 1) return c.toCanonical();
      if (c.isOne()) return `sqrt(${this.rad})`;
      if (c.isNegOne()) return `-sqrt(${this.rad})`;
      if (c.d === 1) return `${c.n}sqrt(${this.rad})`;
      return `(${c.toCanonical()})sqrt(${this.rad})`;
    }
  }

  class PiTerm {
    constructor(coeff) {
      this.coeff = coeff instanceof Fraction ? coeff : Fraction.from(coeff);
    }

    isReduced() {
      return this.coeff.isReduced();
    }

    reduce() {
      return new PiTerm(this.coeff.reduce());
    }

    equals(other) {
      if (!(other instanceof PiTerm)) return false;
      return this.coeff.equals(other.coeff);
    }

    toDecimal() {
      return this.coeff.toDecimal() * Math.PI;
    }

    toLatex() {
      const c = this.coeff.reduce();
      if (c.isZero()) return "0";
      if (c.isOne()) return "\\pi";
      if (c.isNegOne()) return "-\\pi";
      return `${c.toLatex()}\\pi`;
    }

    toCanonical() {
      const c = this.coeff.reduce();
      if (c.isZero()) return "0";
      if (c.isOne()) return "pi";
      if (c.isNegOne()) return "-pi";
      if (c.d === 1) return `${c.n}pi`;
      return `(${c.toCanonical()})pi`;
    }
  }

  class Monomial {
    constructor(coeff = Fraction.ONE, vars = new Map()) {
      this.coeff = coeff instanceof Fraction ? coeff.reduce() : Fraction.from(coeff).reduce();
      this.vars = new Map();
      if (vars instanceof Map) {
        const keys = Array.from(vars.keys()).sort();
        for (const k of keys) {
          const e = Math.trunc(vars.get(k));
          if (e !== 0) this.vars.set(k, e);
        }
      } else if (vars && typeof vars === "object") {
        const keys = Object.keys(vars).sort();
        for (const k of keys) {
          const e = Math.trunc(vars[k]);
          if (e !== 0) this.vars.set(k, e);
        }
      }
      if (this.coeff.isZero()) {
        this.vars.clear();
      }
    }

    hasNegativeExponent() {
      for (const e of this.vars.values()) {
        if (e < 0) return true;
      }
      return false;
    }

    mul(other) {
      const nv = new Map(this.vars);
      for (const [k, e] of other.vars.entries()) {
        const sum = (nv.get(k) || 0) + e;
        if (sum === 0) nv.delete(k);
        else nv.set(k, sum);
      }
      return new Monomial(this.coeff.mul(other.coeff), nv);
    }

    div(other) {
      if (other.coeff.isZero()) throw new Error("Division by zero monomial");
      const nv = new Map(this.vars);
      for (const [k, e] of other.vars.entries()) {
        const diff = (nv.get(k) || 0) - e;
        if (diff === 0) nv.delete(k);
        else nv.set(k, diff);
      }
      return new Monomial(this.coeff.div(other.coeff), nv);
    }

    pow(exp) {
      if (!Number.isInteger(exp)) throw new Error("Non-integer monomial power");
      if (exp === 0) return new Monomial(Fraction.ONE, new Map());
      const nv = new Map();
      for (const [k, e] of this.vars.entries()) {
        nv.set(k, e * exp);
      }
      return new Monomial(this.coeff.pow(exp), nv);
    }

    equals(other) {
      if (!(other instanceof Monomial)) return false;
      if (!this.coeff.equals(other.coeff)) return false;
      if (this.vars.size !== other.vars.size) return false;
      for (const [k, e] of this.vars.entries()) {
        if (other.vars.get(k) !== e) return false;
      }
      return true;
    }

    toPositiveLatex() {
      if (this.coeff.isZero()) return "0";
      const sign = this.coeff.n < 0 ? "-" : "";
      const absN = Math.abs(this.coeff.n);
      const absD = this.coeff.d;
      const numVars = [];
      const denVars = [];
      for (const [k, e] of this.vars.entries()) {
        if (e > 0) numVars.push(e === 1 ? k : `${k}^{${e}}`);
        else if (e < 0) denVars.push(e === -1 ? k : `${k}^{${-e}}`);
      }
      const numStr =
        numVars.length === 0
          ? String(absN)
          : (absN === 1 ? "" : String(absN)) + numVars.join("");
      const denStr =
        denVars.length === 0
          ? String(absD)
          : (absD === 1 ? "" : String(absD)) + denVars.join("");
      if (absD === 1 && denVars.length === 0) {
        return sign + numStr;
      }
      return `${sign}\\frac{${numStr}}{${denStr}}`;
    }

    toLatex() {
      return this.toPositiveLatex();
    }

    toCanonical() {
      if (this.coeff.isZero()) return "0";
      const sign = this.coeff.n < 0 ? "-" : "";
      const absN = Math.abs(this.coeff.n);
      const absD = this.coeff.d;
      const numVars = [];
      const denVars = [];
      for (const [k, e] of this.vars.entries()) {
        if (e > 0) numVars.push(e === 1 ? k : `${k}^${e}`);
        else if (e < 0) denVars.push(e === -1 ? k : `${k}^${-e}`);
      }
      const numStr =
        numVars.length === 0
          ? String(absN)
          : (absN === 1 ? "" : String(absN)) + numVars.join("");
      const denStr =
        denVars.length === 0
          ? String(absD)
          : (absD === 1 ? "" : String(absD)) + denVars.join("");
      if (absD === 1 && denVars.length === 0) {
        return sign + numStr;
      }
      const wrappedDen = denVars.length + (absD > 1 ? 1 : 0) > 1 ? `(${denStr})` : denStr;
      return `${sign}${numStr}/${wrappedDen}`;
    }
  }

  function varKeyDegree(key) {
    let deg = 0;
    const re = /([a-zA-Z])(?:\^(\d+))?/g;
    let m;
    while ((m = re.exec(key)) !== null) {
      deg += m[2] ? Number(m[2]) : 1;
    }
    return deg;
  }

  function varKeyToLatex(key) {
    return key.replace(/([a-zA-Z])\^(\d+)/g, "$1^{$2}");
  }

  class LinearExpr {
    constructor(terms = new Map(), constant = Fraction.ZERO) {
      this.terms = new Map();
      if (terms instanceof Map) {
        for (const [k, v] of terms.entries()) {
          const f = Fraction.from(v).reduce();
          if (!f.isZero()) this.terms.set(k, f);
        }
      } else if (terms && typeof terms === "object") {
        for (const k of Object.keys(terms)) {
          const f = Fraction.from(terms[k]).reduce();
          if (!f.isZero()) this.terms.set(k, f);
        }
      }
      this.constant = Fraction.from(constant).reduce();
    }

    static fromConstant(c) {
      return new LinearExpr(new Map(), Fraction.from(c));
    }

    static fromVar(varKey, coeff = Fraction.ONE) {
      const m = new Map();
      m.set(varKey, Fraction.from(coeff));
      return new LinearExpr(m, Fraction.ZERO);
    }

    add(other) {
      const nt = new Map(this.terms);
      for (const [k, v] of other.terms.entries()) {
        const sum = (nt.get(k) || Fraction.ZERO).add(v);
        if (sum.isZero()) nt.delete(k);
        else nt.set(k, sum);
      }
      return new LinearExpr(nt, this.constant.add(other.constant));
    }

    sub(other) {
      return this.add(other.scale(Fraction.NEG_ONE));
    }

    scale(frac) {
      const f = Fraction.from(frac);
      if (f.isZero()) return new LinearExpr();
      const nt = new Map();
      for (const [k, v] of this.terms.entries()) {
        nt.set(k, v.mul(f));
      }
      return new LinearExpr(nt, this.constant.mul(f));
    }

    substitute(env) {
      let total = this.constant;
      for (const [key, coeff] of this.terms.entries()) {
        let termVal = coeff;
        const re = /([a-zA-Z])(?:\^(\d+))?/g;
        let m;
        while ((m = re.exec(key)) !== null) {
          const vName = m[1];
          const exp = m[2] ? Number(m[2]) : 1;
          if (!(vName in env)) throw new Error("Missing variable in substitute: " + vName);
          termVal = termVal.mul(Fraction.from(env[vName]).pow(exp));
        }
        total = total.add(termVal);
      }
      return total.reduce();
    }

    equals(other) {
      if (!(other instanceof LinearExpr)) return false;
      if (!this.constant.equals(other.constant)) return false;
      if (this.terms.size !== other.terms.size) return false;
      for (const [k, v] of this.terms.entries()) {
        const ov = other.terms.get(k);
        if (!ov || !v.equals(ov)) return false;
      }
      return true;
    }

    isZero() {
      return this.terms.size === 0 && this.constant.isZero();
    }

    sortedKeys() {
      return Array.from(this.terms.keys()).sort((a, b) => {
        const da = varKeyDegree(a);
        const db = varKeyDegree(b);
        if (db !== da) return db - da;
        return a.localeCompare(b);
      });
    }

    toLatex() {
      const keys = this.sortedKeys();
      const parts = [];
      for (const k of keys) {
        const c = this.terms.get(k);
        const isFirst = parts.length === 0;
        const absC = c.abs();
        const kLatex = varKeyToLatex(k);
        const mag = absC.isOne() ? kLatex : `${absC.toLatex()}${kLatex}`;
        if (isFirst) {
          parts.push(c.n < 0 ? `-${mag}` : mag);
        } else {
          parts.push(c.n < 0 ? ` - ${mag}` : ` + ${mag}`);
        }
      }
      if (!this.constant.isZero() || parts.length === 0) {
        const c = this.constant;
        if (parts.length === 0) {
          parts.push(c.toLatex());
        } else {
          parts.push(c.n < 0 ? ` - ${c.abs().toLatex()}` : ` + ${c.toLatex()}`);
        }
      }
      return parts.join("");
    }

    toCanonical() {
      const keys = this.sortedKeys();
      const parts = [];
      for (const k of keys) {
        const c = this.terms.get(k);
        const isFirst = parts.length === 0;
        const absC = c.abs();
        let mag;
        if (absC.isOne()) {
          mag = k;
        } else if (absC.d === 1) {
          mag = `${absC.n}${k}`;
        } else {
          mag = `(${absC.toCanonical()})${k}`;
        }
        if (isFirst) {
          parts.push(c.n < 0 ? `-${mag}` : mag);
        } else {
          parts.push(c.n < 0 ? ` - ${mag}` : ` + ${mag}`);
        }
      }
      if (!this.constant.isZero() || parts.length === 0) {
        const c = this.constant;
        if (parts.length === 0) {
          parts.push(c.toCanonical());
        } else {
          parts.push(c.n < 0 ? ` - ${c.abs().toCanonical()}` : ` + ${c.toCanonical()}`);
        }
      }
      return parts.join("");
    }
  }

  class SciNumber {
    constructor(mantissa, exp = 0) {
      this.mantissa = mantissa instanceof Fraction ? mantissa.reduce() : Fraction.from(mantissa).reduce();
      this.exp = Math.trunc(exp);
    }

    isNormalized() {
      if (this.mantissa.isZero()) return this.exp === 0;
      const absM = this.mantissa.abs();
      return absM.compare(Fraction.ONE) >= 0 && absM.compare(new Fraction(10, 1)) < 0;
    }

    normalize() {
      if (this.mantissa.isZero()) return new SciNumber(Fraction.ZERO, 0);
      let m = this.mantissa;
      let e = this.exp;
      const ten = new Fraction(10, 1);
      while (m.abs().compare(ten) >= 0) {
        m = m.div(ten);
        e += 1;
      }
      while (m.abs().compare(Fraction.ONE) < 0) {
        m = m.mul(ten);
        e -= 1;
      }
      return new SciNumber(m, e);
    }

    mul(other) {
      return new SciNumber(this.mantissa.mul(other.mantissa), this.exp + other.exp).normalize();
    }

    div(other) {
      if (other.mantissa.isZero()) throw new Error("Division by zero SciNumber");
      return new SciNumber(this.mantissa.div(other.mantissa), this.exp - other.exp).normalize();
    }

    toFraction() {
      const ten = new Fraction(10, 1);
      return this.mantissa.mul(ten.pow(this.exp)).reduce();
    }

    equals(other) {
      if (!(other instanceof SciNumber)) return false;
      return this.toFraction().equals(other.toFraction());
    }

    toLatex() {
      const dec = this.mantissa.toExactDecimalString() || this.mantissa.toLatex();
      return `${dec} \\times 10^{${this.exp}}`;
    }

    toCanonical() {
      const dec = this.mantissa.toExactDecimalString() || this.mantissa.toCanonical();
      return `${dec} * 10^${this.exp}`;
    }
  }

  // =========================================================================
  // 3. KEYWORD-FIRST TOKENIZER, NORMALIZER & EXPRESSION PARSER
  // =========================================================================

  const SUPERSCRIPT_MAP = {
    "\u2070": "0",
    "\u00b9": "1",
    "\u00b2": "2",
    "\u00b3": "3",
    "\u2074": "4",
    "\u2075": "5",
    "\u2076": "6",
    "\u2077": "7",
    "\u2078": "8",
    "\u2079": "9",
    "\u207b": "-"
  };

  function replaceSuperscripts(str) {
    return str.replace(/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b]+/g, (m) => {
      let out = "";
      for (const ch of m) out += SUPERSCRIPT_MAP[ch] || ch;
      return "^" + out;
    });
  }

  const RESERVED_PHRASES = [
    "all real numbers",
    "infinitely many",
    "no solution",
    "no slope"
  ];

  const RESERVED_WORDS = new Set([
    "sqrt",
    "pi",
    "and",
    "or",
    "undefined",
    "undef",
    "dne",
    "infinite",
    "none",
    "identity",
    "abs"
  ]);

  /**
   * Keyword-first normalizeInput (Patch 05 Section 2C):
   * Tokenizes reserved keywords BEFORE inserting implicit multiplication
   * so sqrt/pi/and/or/undefined are never split into single-letter products.
   */
  function normalizeInput(raw, variables = []) {
    if (raw === null || raw === undefined) return "";
    let s = String(raw).trim();
    if (!s) return "";

    // Replace Unicode math operators and superscripts
    s = replaceSuperscripts(s);
    s = s
      .replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/[\u00d7\u00b7\u22c5]/g, "*")
      .replace(/\u00f7/g, "/")
      .replace(/\u2264/g, "<=")
      .replace(/\u2265/g, ">=")
      .replace(/\u03c0/g, "pi")
      .replace(/\u221a/g, "sqrt")
      .replace(/\u2205/g, "no solution")
      .replace(/\s+/g, " ")
      .trim();

    // Check full-string reserved phrase aliases first
    const lower = s.toLowerCase();
    for (const phrase of RESERVED_PHRASES) {
      if (lower === phrase) return lower;
    }
    if (RESERVED_WORDS.has(lower)) return lower;

    // Build variable scope set
    const varSet = new Set(variables.map((v) => String(v)));
    const varSetLower = new Set(variables.map((v) => String(v).toLowerCase()));

    // Keyword-first lexical scan
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      if (s[i] === " ") {
        tokens.push({ type: "SPACE", value: " " });
        i++;
        continue;
      }

      // Multi-char comparison operators
      if (s.slice(i, i + 2) === "<=" || s.slice(i, i + 2) === ">=") {
        tokens.push({ type: "OP", value: s.slice(i, i + 2) });
        i += 2;
        continue;
      }

      // Single-char operators & punctuation
      if ("+-*/^()=<>|,".includes(s[i])) {
        tokens.push({ type: s[i] === "(" || s[i] === ")" ? "PAREN" : "OP", value: s[i] });
        i++;
        continue;
      }

      // Number literal (integer or decimal)
      if (/[0-9.]/.test(s[i])) {
        let j = i;
        let dotCount = 0;
        while (j < s.length && (/[0-9]/.test(s[j]) || (s[j] === "." && dotCount === 0))) {
          if (s[j] === ".") dotCount++;
          j++;
        }
        tokens.push({ type: "NUM", value: s.slice(i, j) });
        i = j;
        continue;
      }

      // Identifier / keyword
      if (/[a-zA-Z]/.test(s[i])) {
        let j = i;
        while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        const word = s.slice(i, j);
        const wLow = word.toLowerCase();

        // Check multi-word phrase match at current position
        let matchedPhrase = null;
        for (const phrase of RESERVED_PHRASES) {
          if (s.slice(i, i + phrase.length).toLowerCase() === phrase) {
            const after = s[i + phrase.length];
            if (!after || !/[a-zA-Z]/.test(after)) {
              matchedPhrase = phrase;
              break;
            }
          }
        }
        if (matchedPhrase) {
          tokens.push({ type: "KW", value: matchedPhrase });
          i += matchedPhrase.length;
          continue;
        }

        if (RESERVED_WORDS.has(wLow)) {
          tokens.push({ type: "KW", value: wLow });
          i = j;
          continue;
        }

        // Check if word ends with a reserved keyword like "xsqrt" or "api" -> keep safe
        // Split adjacent single-letter variables ONLY if all letters are in scope (or single-letter vars)
        if (word.length > 1) {
          const allInScope =
            varSet.size > 0 &&
            Array.from(word).every((ch) => varSet.has(ch) || varSetLower.has(ch.toLowerCase()));
          if (allInScope) {
            for (const ch of word) {
              tokens.push({ type: "VAR", value: ch });
            }
          } else {
            tokens.push({ type: "VAR", value: word });
          }
        } else {
          tokens.push({ type: "VAR", value: word });
        }
        i = j;
        continue;
      }

      // Unknown char — keep verbatim so parser can reject cleanly
      tokens.push({ type: "OTHER", value: s[i] });
      i++;
    }

    // Reassemble with implicit multiplication where unambiguous
    // Preserve spaces around logical keywords ("and", "or") and mixed-number detection ("2 3/4")
    const out = [];
    for (let k = 0; k < tokens.length; k++) {
      const tok = tokens[k];
      if (tok.type === "SPACE") {
        // Keep space if adjacent to "and"/"or" or between two NUMs (e.g. mixed number "2 3/4")
        const prev = out.length > 0 ? out[out.length - 1] : null;
        let nextNonSpace = null;
        for (let m = k + 1; m < tokens.length; m++) {
          if (tokens[m].type !== "SPACE") {
            nextNonSpace = tokens[m];
            break;
          }
        }
        if (
          prev &&
          nextNonSpace &&
          (prev.value === "and" ||
            prev.value === "or" ||
            nextNonSpace.value === "and" ||
            nextNonSpace.value === "or" ||
            (prev.type === "NUM" && nextNonSpace.type === "NUM"))
        ) {
          out.push(tok);
        }
        continue;
      }

      const prev = out.length > 0 ? out[out.length - 1] : null;
      if (prev && prev.type !== "SPACE") {
        const prevEndsValue =
          prev.type === "NUM" ||
          prev.type === "VAR" ||
          (prev.type === "KW" && prev.value === "pi") ||
          (prev.type === "PAREN" && prev.value === ")");

        const currStartsValue =
          tok.type === "VAR" ||
          (tok.type === "KW" && (tok.value === "sqrt" || tok.value === "pi" || tok.value === "abs")) ||
          (tok.type === "PAREN" && tok.value === "(");

        if (prevEndsValue && currStartsValue) {
          // Do not insert * between function name and "("
          if (!(prev.type === "KW" && (prev.value === "sqrt" || prev.value === "abs"))) {
            out.push({ type: "OP", value: "*" });
          }
        }
        // Handle sqrt followed immediately by number: sqrt2 -> sqrt(2)
        if (prev.type === "KW" && prev.value === "sqrt" && tok.type === "NUM") {
          out.push({ type: "PAREN", value: "(" });
          out.push(tok);
          out.push({ type: "PAREN", value: ")" });
          continue;
        }
      }

      out.push(tok);
    }

    return out.map((t) => t.value).join("");
  }

  // Recursive-descent AST parser for arithmetic & algebraic expressions
  function tokenizeExpr(normStr) {
    const tokens = [];
    let i = 0;
    while (i < normStr.length) {
      const ch = normStr[i];
      if (ch === " ") {
        i++;
        continue;
      }
      if ("+-*/^(),".includes(ch)) {
        tokens.push({ type: "OP", value: ch });
        i++;
        continue;
      }
      if (/[0-9.]/.test(ch)) {
        let j = i;
        let dots = 0;
        while (j < normStr.length && (/[0-9]/.test(normStr[j]) || (normStr[j] === "." && dots === 0))) {
          if (normStr[j] === ".") dots++;
          j++;
        }
        const raw = normStr.slice(i, j);
        if (raw === ".") throw new Error("Bare decimal point");
        tokens.push({ type: "NUM", value: raw });
        i = j;
        continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        let j = i;
        while (j < normStr.length && /[a-zA-Z]/.test(normStr[j])) j++;
        const word = normStr.slice(i, j);
        const low = word.toLowerCase();
        if (low === "sqrt" || low === "abs") {
          tokens.push({ type: "FUNC", value: low });
        } else if (low === "pi") {
          tokens.push({ type: "PI", value: "pi" });
        } else {
          tokens.push({ type: "VAR", value: word });
        }
        i = j;
        continue;
      }
      throw new Error("Unexpected character: " + ch);
    }
    return tokens;
  }

  function parseExpression(rawStr, options = {}) {
    const variables = options.variables || [];
    const norm = options.alreadyNormalized ? rawStr : normalizeInput(rawStr, variables);
    if (!norm) throw new Error("Empty expression");
    const tokens = tokenizeExpr(norm);
    let pos = 0;

    function peek() {
      return tokens[pos] || null;
    }

    function consume() {
      return tokens[pos++];
    }

    function parseAddSub() {
      let node = parseMulDiv();
      while (peek() && peek().type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseMulDiv();
        node = { type: "bin", op, left: node, right };
      }
      return node;
    }

    function parseMulDiv() {
      let node = parseUnary();
      while (peek() && peek().type === "OP" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        node = { type: "bin", op, left: node, right };
      }
      return node;
    }

    function parseUnary() {
      if (peek() && peek().type === "OP" && (peek().value === "-" || peek().value === "+")) {
        const op = consume().value;
        const arg = parseUnary();
        if (op === "+") return arg;
        return { type: "neg", arg };
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePrimary();
      if (peek() && peek().type === "OP" && peek().value === "^") {
        consume();
        const exp = parseUnary();
        return { type: "bin", op: "^", left: base, right: exp };
      }
      return base;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error("Unexpected end of expression");
      if (tok.type === "NUM") {
        consume();
        return { type: "num", raw: tok.value, value: Fraction.fromDecimal(tok.value) };
      }
      if (tok.type === "PI") {
        consume();
        return { type: "pi" };
      }
      if (tok.type === "VAR") {
        consume();
        return { type: "var", name: options.caseInsensitive ? tok.value.toLowerCase() : tok.value };
      }
      if (tok.type === "FUNC") {
        const fn = consume().value;
        if (!peek() || peek().value !== "(") throw new Error("Expected '(' after " + fn);
        consume();
        const arg = parseAddSub();
        if (!peek() || peek().value !== ")") throw new Error("Expected ')'");
        consume();
        return { type: "func", name: fn, arg };
      }
      if (tok.type === "OP" && tok.value === "(") {
        consume();
        const inner = parseAddSub();
        if (!peek() || peek().value !== ")") throw new Error("Unclosed parenthesis");
        consume();
        return { type: "paren", inner };
      }
      throw new Error("Unexpected token: " + tok.value);
    }

    const ast = parseAddSub();
    if (pos !== tokens.length) {
      throw new Error("Trailing tokens in expression");
    }
    return ast;
  }

  // Evaluate AST to exact Fraction (optionally with variable env)
  function evalAstToFraction(ast, env = null) {
    switch (ast.type) {
      case "num":
        return ast.value;
      case "paren":
        return evalAstToFraction(ast.inner, env);
      case "neg":
        return evalAstToFraction(ast.arg, env).neg();
      case "var":
        if (!env || !(ast.name in env)) throw new Error("Unbound variable: " + ast.name);
        return Fraction.from(env[ast.name]);
      case "func":
        if (ast.name === "abs") return evalAstToFraction(ast.arg, env).abs();
        throw new Error("Unsupported function in rational eval: " + ast.name);
      case "bin": {
        const l = evalAstToFraction(ast.left, env);
        const r = evalAstToFraction(ast.right, env);
        if (ast.op === "+") return l.add(r);
        if (ast.op === "-") return l.sub(r);
        if (ast.op === "*") return l.mul(r);
        if (ast.op === "/") return l.div(r);
        if (ast.op === "^") {
          if (!r.isInteger()) throw new Error("Non-integer exponent");
          return l.pow(r.n);
        }
      }
    }
    throw new Error("Cannot evaluate AST to Fraction");
  }

  // Evaluate AST to polynomial LinearExpr (supports integer exponents on vars, e.g., x^2y)
  function astToPolynomial(ast) {
    function combineVarMaps(m1, m2) {
      const out = new Map(m1);
      for (const [k, e] of m2.entries()) {
        const s = (out.get(k) || 0) + e;
        if (s === 0) out.delete(k);
        else out.set(k, s);
      }
      return out;
    }

    function varMapToKey(m) {
      const keys = Array.from(m.keys()).sort();
      return keys.map((k) => (m.get(k) === 1 ? k : `${k}^${m.get(k)}`)).join("");
    }

    function keyToVarMap(key) {
      const m = new Map();
      const re = /([a-zA-Z])(?:\^(\d+))?/g;
      let match;
      while ((match = re.exec(key)) !== null) {
        m.set(match[1], match[2] ? Number(match[2]) : 1);
      }
      return m;
    }

    function mulPoly(p1, p2) {
      const terms = new Map();
      let constant = p1.constant.mul(p2.constant);

      // p1.terms * p2.constant
      if (!p2.constant.isZero()) {
        for (const [k, c] of p1.terms.entries()) {
          terms.set(k, (terms.get(k) || Fraction.ZERO).add(c.mul(p2.constant)));
        }
      }
      // p2.terms * p1.constant
      if (!p1.constant.isZero()) {
        for (const [k, c] of p2.terms.entries()) {
          terms.set(k, (terms.get(k) || Fraction.ZERO).add(c.mul(p1.constant)));
        }
      }
      // p1.terms * p2.terms
      for (const [k1, c1] of p1.terms.entries()) {
        const m1 = keyToVarMap(k1);
        for (const [k2, c2] of p2.terms.entries()) {
          const m2 = keyToVarMap(k2);
          const k = varMapToKey(combineVarMaps(m1, m2));
          terms.set(k, (terms.get(k) || Fraction.ZERO).add(c1.mul(c2)));
        }
      }
      return new LinearExpr(terms, constant);
    }

    function evalPoly(node) {
      switch (node.type) {
        case "num":
          return LinearExpr.fromConstant(node.value);
        case "var":
          return LinearExpr.fromVar(node.name, Fraction.ONE);
        case "paren":
          return evalPoly(node.inner);
        case "neg":
          return evalPoly(node.arg).scale(Fraction.NEG_ONE);
        case "bin": {
          const l = evalPoly(node.left);
          const r = evalPoly(node.right);
          if (node.op === "+") return l.add(r);
          if (node.op === "-") return l.sub(r);
          if (node.op === "*") return mulPoly(l, r);
          if (node.op === "/") {
            if (r.terms.size > 0) throw new Error("Division by variable in polynomial");
            if (r.constant.isZero()) throw new Error("Division by zero");
            return l.scale(Fraction.ONE.div(r.constant));
          }
          if (node.op === "^") {
            if (r.terms.size > 0 || !r.constant.isInteger() || r.constant.n < 0) {
              throw new Error("Unsupported polynomial exponent");
            }
            let res = LinearExpr.fromConstant(Fraction.ONE);
            for (let i = 0; i < r.constant.n; i++) {
              res = mulPoly(res, l);
            }
            return res;
          }
        }
      }
      throw new Error("Unsupported node in polynomial");
    }

    return evalPoly(ast);
  }

  // Evaluate AST to Monomial (supports negative exponents and variable denominators for U7.S1/S2)
  function astToMonomial(ast) {
    let sawNegativeExp = false;

    function evalMono(node) {
      switch (node.type) {
        case "num":
          return new Monomial(node.value, new Map());
        case "var": {
          const m = new Map();
          m.set(node.name, 1);
          return new Monomial(Fraction.ONE, m);
        }
        case "paren":
          return evalMono(node.inner);
        case "neg": {
          const inner = evalMono(node.arg);
          return new Monomial(inner.coeff.neg(), inner.vars);
        }
        case "bin": {
          if (node.op === "*") return evalMono(node.left).mul(evalMono(node.right));
          if (node.op === "/") return evalMono(node.left).div(evalMono(node.right));
          if (node.op === "^") {
            const expFrac = evalAstToFraction(node.right);
            if (!expFrac.isInteger()) throw new Error("Non-integer exponent in monomial");
            if (expFrac.n < 0) sawNegativeExp = true;
            return evalMono(node.left).pow(expFrac.n);
          }
          throw new Error("Non-monomial op: " + node.op);
        }
      }
      throw new Error("Unsupported node in monomial");
    }

    const mono = evalMono(ast);
    return { monomial: mono, sawNegativeExp };
  }

  // Check if an expression AST has uncombined like terms (e.g., 5 - 6x + 8 or 2x + 3x)
  function hasUncombinedLikeTerms(ast) {
    const terms = [];
    function collect(node) {
      if (node.type === "paren") {
        collect(node.inner);
        return;
      }
      if (node.type === "bin" && (node.op === "+" || node.op === "-")) {
        collect(node.left);
        collect(node.right);
        return;
      }
      terms.push(node);
    }
    collect(ast);
    if (terms.length <= 1) return false;
    const seenKeys = new Set();
    for (const t of terms) {
      let poly;
      try {
        poly = astToPolynomial(t);
      } catch (_) {
        return false;
      }
      // If a single additive term still expands into multiple terms (unexpanded product), flag it
      const keyCount = poly.terms.size + (poly.constant.isZero() ? 0 : 1);
      if (keyCount > 1) return true;
      const key = poly.terms.size === 1 ? Array.from(poly.terms.keys())[0] : "__CONST__";
      if (seenKeys.has(key)) return true;
      seenKeys.add(key);
    }
    return false;
  }

  // =========================================================================
  // 4. CANONICAL EQUIVALENCE GRADER (Engine.grade)
  // =========================================================================

  function parseRawFractionInspection(normStr) {
    // Check if the user entered a single literal fraction a/b (possibly with leading -)
    const m = normStr.match(/^(-?\d+)\/(-?\d+)$/);
    if (!m) return null;
    const n = Number(m[1]);
    const d = Number(m[2]);
    if (d === 0) return null;
    return Fraction.raw(n, d);
  }

  function parseRadicalString(normStr) {
    // Matches forms: sqrt(n), -sqrt(n), a*sqrt(n), (a/b)*sqrt(n), a*sqrt(n)/b, plain rational
    const s = normStr.replace(/\s+/g, "");
    if (!s.includes("sqrt")) {
      const f = evalAstToFraction(parseExpression(s, { alreadyNormalized: true }));
      const rawFrac = parseRawFractionInspection(s);
      return { radical: new Radical(f, 1), rawUnreduced: rawFrac ? !rawFrac.isReduced() : false };
    }
    const m = s.match(/^(?:([+-]?(?:\(\-?\d+\/\d+\)|\d+\/\d+|\d+)?)\*?)?sqrt\((\d+)\)(?:\/(\d+))?$/);
    if (!m) return null;
    let coeffStr = m[1];
    const rad = Number(m[2]);
    const extraDen = m[3] ? Number(m[3]) : 1;
    if (!Number.isInteger(rad) || rad < 1 || extraDen === 0) return null;
    let coeff;
    let rawUnreduced = false;
    if (!coeffStr || coeffStr === "+") {
      coeff = new Fraction(1, extraDen);
    } else if (coeffStr === "-") {
      coeff = new Fraction(-1, extraDen);
    } else {
      const clean = coeffStr.replace(/[()]/g, "");
      const rf = parseRawFractionInspection(clean);
      if (rf && !rf.isReduced()) rawUnreduced = true;
      coeff = evalAstToFraction(parseExpression(clean, { alreadyNormalized: true })).div(new Fraction(extraDen));
    }
    return { radical: new Radical(coeff, rad), rawUnreduced };
  }

  function parsePiTermString(normStr) {
    const s = normStr.replace(/\s+/g, "");
    if (!s.includes("pi")) return null;
    // Allow forms: pi, -pi, 25*pi, (9/2)*pi, 9*pi/2, -9*pi/2
    const replaced = s.replace(/\bpi\b/g, "1");
    // Ensure pi appears exactly once (not pi^2)
    const piMatches = s.match(/\bpi\b/g);
    if (!piMatches || piMatches.length !== 1) return null;
    if (/pi\^/.test(s) || /\/[^()]*pi/.test(s)) return null;
    try {
      const ast = parseExpression(replaced, { alreadyNormalized: true });
      const coeff = evalAstToFraction(ast);
      // Detect unreduced fraction in user input like (6/4)*pi or 6*pi/4
      let rawUnreduced = false;
      const fracMatch = s.match(/(-?\d+)\/(-?\d+)/);
      if (fracMatch) {
        const rf = Fraction.raw(Number(fracMatch[1]), Number(fracMatch[2]));
        if (!rf.isReduced()) rawUnreduced = true;
      }
      const splitMatch = s.match(/^(-?\d+)\*pi\/(-?\d+)$/);
      if (splitMatch) {
        const rf = Fraction.raw(Number(splitMatch[1]), Number(splitMatch[2]));
        if (!rf.isReduced()) rawUnreduced = true;
      }
      return { piTerm: new PiTerm(coeff), rawUnreduced };
    } catch (_) {
      return null;
    }
  }

  function parseSciNumberString(normStr) {
    const s = normStr.replace(/\s+/g, "");
    // Support a*10^k or a*10^(k) or aek / aEk
    let m = s.match(/^([+-]?\d+(?:\.\d+)?)\*10\^\(?([+-]?\d+)\)?$/);
    if (!m) {
      m = s.match(/^([+-]?\d+(?:\.\d+)?)[eE]([+-]?\d+)$/);
    }
    if (!m) return null;
    const mantissa = Fraction.fromDecimal(m[1]);
    const exp = Number(m[2]);
    return new SciNumber(mantissa, exp);
  }

  function parsePrimeFactorization(normStr) {
    const s = normStr.replace(/\s+/g, "");
    if (!s) return null;
    const parts = s.split("*");
    const factors = [];
    for (const p of parts) {
      const m = p.match(/^(\d+)(?:\^(\d+))?$/);
      if (!m) return null;
      const base = Number(m[1]);
      const exp = m[2] ? Number(m[2]) : 1;
      if (base < 2 || exp < 1) return null;
      factors.push({ base, exp });
    }
    return factors;
  }

  function flipInequalityOp(op) {
    if (op === "<") return ">";
    if (op === ">") return "<";
    if (op === "<=") return ">=";
    if (op === ">=") return "<=";
    return op;
  }

  function parseSingleInequality(normStr, expectedVar) {
    const s = normStr.replace(/\s+/g, "");
    const m = s.match(/^(.+?)(<=|>=|<|>)(.+)$/);
    if (!m) return null;
    const lhs = m[1];
    const op = m[2];
    const rhs = m[3];
    // Reject chained inequalities here
    if (/[<>]/.test(lhs) || /[<>]/.test(rhs)) return null;
    const vRegex = new RegExp(`^${expectedVar}$`, "i");
    if (vRegex.test(lhs)) {
      const val = evalAstToFraction(parseExpression(rhs, { alreadyNormalized: true }));
      return { varName: expectedVar, op, boundary: val };
    }
    if (vRegex.test(rhs)) {
      const val = evalAstToFraction(parseExpression(lhs, { alreadyNormalized: true }));
      return { varName: expectedVar, op: flipInequalityOp(op), boundary: val };
    }
    return null;
  }

  function parseCompoundInequality(normStr, expectedVar) {
    const lower = normStr.toLowerCase().trim();
    // Split OR
    if (/\bor\b/.test(lower)) {
      const parts = lower.split(/\bor\b/).map((p) => p.trim());
      if (parts.length !== 2) return null;
      const a = parseSingleInequality(parts[0], expectedVar);
      const b = parseSingleInequality(parts[1], expectedVar);
      if (!a || !b) return null;
      return { kind: "OR", clauses: [a, b] };
    }
    // Split AND
    if (/\band\b/.test(lower)) {
      const parts = lower.split(/\band\b/).map((p) => p.trim());
      if (parts.length !== 2) return null;
      const a = parseSingleInequality(parts[0], expectedVar);
      const b = parseSingleInequality(parts[1], expectedVar);
      if (!a || !b) return null;
      return normalizeAndBounds(a, b);
    }
    // Chained AND: low < x <= high OR high >= x > low
    const s = lower.replace(/\s+/g, "");
    const m = s.match(/^(.+?)(<=|>=|<|>)(.+?)(<=|>=|<|>)(.+)$/);
    if (!m) return null;
    const leftVal = evalAstToFraction(parseExpression(m[1], { alreadyNormalized: true }));
    const op1 = m[2];
    const mid = m[3];
    const op2 = m[4];
    const rightVal = evalAstToFraction(parseExpression(m[5], { alreadyNormalized: true }));
    if (mid.toLowerCase() !== expectedVar.toLowerCase()) return null;
    const c1 = { varName: expectedVar, op: flipInequalityOp(op1), boundary: leftVal };
    const c2 = { varName: expectedVar, op: op2, boundary: rightVal };
    return normalizeAndBounds(c1, c2);
  }

  function normalizeAndBounds(c1, c2) {
    // Expect one lower bound (> or >=) and one upper bound (< or <=)
    const isLow = (c) => c.op === ">" || c.op === ">=";
    const isHigh = (c) => c.op === "<" || c.op === "<=";
    let low = null;
    let high = null;
    if (isLow(c1) && isHigh(c2)) {
      low = c1;
      high = c2;
    } else if (isLow(c2) && isHigh(c1)) {
      low = c2;
      high = c1;
    } else {
      return null;
    }
    return {
      kind: "AND",
      low: { val: low.boundary, inclusive: low.op === ">=" },
      high: { val: high.boundary, inclusive: high.op === "<=" }
    };
  }

  function parseOrderedPair(normStr) {
    const s = normStr.replace(/\s+/g, "");
    const m = s.match(/^\(([^,]+),([^,]+)\)$/);
    if (!m) return null;
    const x = evalAstToFraction(parseExpression(m[1], { alreadyNormalized: true }));
    const y = evalAstToFraction(parseExpression(m[2], { alreadyNormalized: true }));
    return { x, y };
  }

  function parseIntBound(normStr) {
    const s = normStr.trim().toLowerCase();
    // Accept "7 and 8", "7, 8", "7-8", "7 < sqrt(54) < 8", "8 and 7"
    let m = s.match(/^(\d+)\s*(?:and|,|-|to)\s*(\d+)$/);
    if (!m) {
      m = s.match(/^(\d+)\s*<\s*sqrt\(\d+\)\s*<\s*(\d+)$/);
    }
    if (!m) return null;
    const a = Number(m[1]);
    const b = Number(m[2]);
    return { low: Math.min(a, b), high: Math.max(a, b) };
  }

  function parseMultiSelect(rawInput) {
    let arr;
    if (Array.isArray(rawInput)) {
      arr = rawInput.map((v) => Number(String(v).trim()));
    } else {
      const s = String(rawInput ?? "").trim();
      if (!s) return null;
      if (/^none$/i.test(s)) return [];
      arr = s
        .replace(/[\[\]{}()]/g, "")
        .split(/[\s,]+/)
        .filter(Boolean)
        .map((v) => Number(v));
    }
    if (arr.some((n) => !Number.isFinite(n))) return null;
    return Array.from(new Set(arr)).sort((a, b) => a - b);
  }

  function normalizeSpecialAlias(normStr) {
    const s = normStr.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();
    if (["no solution", "none", "ns", "nosolution"].includes(s)) return "NO_SOLUTION";
    if (["all real numbers", "infinite", "infinitely many", "ims", "identity", "allrealnumbers"].includes(s)) {
      return "INFINITE";
    }
    if (["undefined", "undef", "dne", "no slope", "noslope"].includes(s)) return "UNDEFINED";
    return null;
  }

  // 5 deterministic prime-rational test tuples for literal equation RHS verification (U4.S5)
  const LITERAL_TEST_TUPLES = [
    [3, 5, 7, 11, 13, 17, 19],
    [5, 7, 11, 13, 17, 19, 23],
    [7, 11, 13, 17, 19, 23, 29],
    [11, 13, 17, 19, 23, 29, 31],
    [13, 17, 19, 23, 29, 31, 37]
  ];

  function checkLiteralEquivalence(userStr, targetStr, targetVar, variables) {
    const uParts = userStr.split("=");
    const tParts = targetStr.split("=");
    if (uParts.length !== 2 || tParts.length !== 2) return false;

    const tvLow = targetVar.toLowerCase();
    let uRhsStr = null;
    if (uParts[0].trim().toLowerCase() === tvLow) {
      uRhsStr = uParts[1].trim();
    } else if (uParts[1].trim().toLowerCase() === tvLow) {
      uRhsStr = uParts[0].trim();
    } else {
      return false;
    }

    const tRhsStr =
      tParts[0].trim().toLowerCase() === tvLow ? tParts[1].trim() : tParts[0].trim();

    let uAst, tAst;
    try {
      uAst = parseExpression(uRhsStr, { variables, caseInsensitive: true });
      tAst = parseExpression(tRhsStr, { variables, caseInsensitive: true });
    } catch (_) {
      return false;
    }

    const otherVars = variables
      .map((v) => v.toLowerCase())
      .filter((v) => v !== tvLow);

    for (const tuple of LITERAL_TEST_TUPLES) {
      const env = {};
      otherVars.forEach((v, idx) => {
        env[v] = new Fraction(tuple[idx % tuple.length], 1);
      });
      try {
        const uVal = evalAstToFraction(uAst, env);
        const tVal = evalAstToFraction(tAst, env);
        if (!uVal.equals(tVal)) return false;
      } catch (_) {
        return false;
      }
    }
    return true;
  }

  function matchSingleValueForMisconception(problem, normStr, targetMatch) {
    const type = problem.answer.type;
    const vars = problem.answer.variables || [];
    const targetNorm = normalizeInput(targetMatch, vars);
    if (normStr.toLowerCase() === targetNorm.toLowerCase()) return true;

    try {
      if (type === "numeric" || type === "fraction" || type === "undefined_or_numeric") {
        const ua = normalizeSpecialAlias(normStr);
        const ta = normalizeSpecialAlias(targetNorm);
        if (ua || ta) return ua === ta;
        const uf = evalAstToFraction(parseExpression(normStr, { alreadyNormalized: true }));
        const tf = evalAstToFraction(parseExpression(targetNorm, { alreadyNormalized: true }));
        return uf.equals(tf);
      }
      if (type === "expression") {
        if (problem.answer.meta && problem.answer.meta.monomial) {
          const um = astToMonomial(parseExpression(normStr, { alreadyNormalized: true })).monomial;
          const tm = astToMonomial(parseExpression(targetNorm, { alreadyNormalized: true })).monomial;
          return um.equals(tm);
        }
        const up = astToPolynomial(parseExpression(normStr, { alreadyNormalized: true }));
        const tp = astToPolynomial(parseExpression(targetNorm, { alreadyNormalized: true }));
        return up.equals(tp);
      }
      if (type === "equation") {
        const ua = normalizeSpecialAlias(normStr);
        const ta = normalizeSpecialAlias(targetNorm);
        if (ua || ta) return ua === ta;
        const v = vars[0] || "x";
        const extractVal = (s) => {
          if (s.includes("=")) {
            const parts = s.split("=");
            if (parts.length !== 2) return null;
            if (parts[0].trim().toLowerCase() === v.toLowerCase()) {
              return evalAstToFraction(parseExpression(parts[1], { alreadyNormalized: true }));
            }
            if (parts[1].trim().toLowerCase() === v.toLowerCase()) {
              return evalAstToFraction(parseExpression(parts[0], { alreadyNormalized: true }));
            }
            return null;
          }
          return evalAstToFraction(parseExpression(s, { alreadyNormalized: true }));
        };
        const uf = extractVal(normStr);
        const tf = extractVal(targetNorm);
        return uf !== null && tf !== null && uf.equals(tf);
      }
      if (type === "pi_term") {
        const up = parsePiTermString(normStr);
        const tp = parsePiTermString(targetNorm);
        return up !== null && tp !== null && up.piTerm.equals(tp.piTerm);
      }
      if (type === "radical") {
        const ur = parseRadicalString(normStr);
        const tr = parseRadicalString(targetNorm);
        return ur !== null && tr !== null && ur.radical.equals(tr.radical);
      }
      if (type === "inequality") {
        const v = vars[0] || "x";
        const ui = parseSingleInequality(normStr, v);
        const ti = parseSingleInequality(targetNorm, v);
        return ui && ti && ui.op === ti.op && ui.boundary.equals(ti.boundary);
      }
      if (type === "ordered_pair") {
        const uo = parseOrderedPair(normStr);
        const to = parseOrderedPair(targetNorm);
        return uo && to && uo.x.equals(to.x) && uo.y.equals(to.y);
      }
      if (type === "sci_notation") {
        const us = parseSciNumberString(normStr);
        const ts = parseSciNumberString(targetNorm);
        return us && ts && us.equals(ts);
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  function findMisconception(problem, normStr) {
    if (!problem.misconceptions || !problem.misconceptions.length) return null;
    for (const m of problem.misconceptions) {
      if (matchSingleValueForMisconception(problem, normStr, m.match)) {
        return { tag: m.tag, feedback: m.feedback };
      }
    }
    return null;
  }

  function grade(problem, rawInput) {
    const vars = (problem.answer && problem.answer.variables) || [];
    const type = problem.answer.type;
    const meta = (problem.answer && problem.answer.meta) || {};

    // Handle choice4 / error_debug first
    if (type === "choice4" || (problem.inputType === "choice4" && Array.isArray(problem.choices))) {
      const s = String(rawInput ?? "").trim();
      if (!s) {
        return {
          status: "invalid",
          feedback: "Select an answer choice first.",
          misconceptionTag: null,
          normalizedInput: ""
        };
      }
      const chosen = problem.choices.find(
        (c, idx) =>
          c.id === s ||
          String(idx) === s ||
          c.label === s ||
          c.latex === s
      );
      if (!chosen) {
        return {
          status: "invalid",
          feedback: "Check your selection—that option was not found.",
          misconceptionTag: null,
          normalizedInput: s
        };
      }
      if (chosen.isCorrect) {
        return {
          status: "correct",
          feedback: "Correct!",
          misconceptionTag: null,
          normalizedInput: chosen.id
        };
      }
      return {
        status: "incorrect",
        feedback: chosen.feedback || "Not quite—review the steps and try again.",
        misconceptionTag: chosen.misconceptionTag || null,
        normalizedInput: chosen.id
      };
    }

    // Handle multi_select (U0.S2)
    if (type === "multi_select") {
      const userSet = parseMultiSelect(rawInput);
      if (userSet === null) {
        return {
          status: "invalid",
          feedback: "Check your typing—select valid divisor numbers.",
          misconceptionTag: null,
          normalizedInput: String(rawInput ?? "")
        };
      }
      const targetSet = parseMultiSelect(problem.answer.canonical);
      const norm = userSet.join(", ");
      const same =
        userSet.length === targetSet.length &&
        userSet.every((v, idx) => v === targetSet[idx]);
      if (same) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const missed3 = targetSet.includes(3) && !userSet.includes(3);
      return {
        status: "incorrect",
        feedback: missed3
          ? "Check divisibility by 3: add the digits and see if the sum is divisible by 3."
          : "Not quite—check each divisor rule (2, 3, 5, 9, 10) carefully.",
        misconceptionTag: missed3 ? "div3_digit_sum_miss" : "fake_prime",
        normalizedInput: norm
      };
    }

    const norm = normalizeInput(rawInput, vars);
    if (!norm) {
      return {
        status: "invalid",
        feedback: "Check your typing—something looks incomplete.",
        misconceptionTag: null,
        normalizedInput: ""
      };
    }

    // 1. prime_factorization (U0.S3 — Patch 05 Section 2B)
    if (type === "prime_factorization") {
      const factors = parsePrimeFactorization(norm);
      if (!factors || factors.length === 0) {
        return {
          status: "invalid",
          feedback: "Enter a product of prime powers like 2^3 * 3^2.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      const targetN = meta.targetNumber;
      let product = 1;
      for (const f of factors) {
        product *= Math.pow(f.base, f.exp);
      }
      if (product !== targetN) {
        return {
          status: "incorrect",
          feedback: `Your product equals ${product}, not ${targetN}. Check your factors and exponents.`,
          misconceptionTag: "exponent_count_err",
          normalizedInput: norm
        };
      }
      // Check composite bases
      const compositeBase = factors.find((f) => !isPrime(f.base));
      if (compositeBase) {
        return {
          status: "needs_simplify",
          feedback: `Keep splitting—${compositeBase.base} is composite, not prime!`,
          misconceptionTag: "composite_leaf_unsplit",
          normalizedInput: norm
        };
      }
      // Check uncombined repeated primes (e.g., 2*2*2*3*3)
      const seenBases = new Set();
      for (const f of factors) {
        if (seenBases.has(f.base)) {
          return {
            status: "needs_simplify",
            feedback: "Combine repeated prime factors using exponents (e.g., 2^3 * 3^2).",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        seenBases.add(f.base);
      }
      return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
    }

    // 2. undefined_or_numeric (U1.S3, U8.S2 — Patch 05 Section 2B)
    if (type === "undefined_or_numeric") {
      const userAlias = normalizeSpecialAlias(norm);
      const targetAlias = normalizeSpecialAlias(problem.answer.canonical);
      if (targetAlias === "UNDEFINED") {
        if (userAlias === "UNDEFINED") {
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: "UNDEFINED" };
        }
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "Division by zero is undefined.",
          misconceptionTag: misc ? misc.tag : "zero_div_swap",
          normalizedInput: norm
        };
      }
      if (userAlias === "UNDEFINED") {
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "This value is defined—check which number is zero.",
          misconceptionTag: misc ? misc.tag : "zero_div_swap",
          normalizedInput: "UNDEFINED"
        };
      }
      // Fall through to numeric/fraction grading
    }

    // 3. numeric / fraction (and numeric fallthrough from undefined_or_numeric)
    if (type === "numeric" || type === "fraction" || type === "undefined_or_numeric") {
      // Reject mixed-number syntax like "2 3/4" in Units 2–9
      if (problem.unit >= 2 && /^-?\d+\s+\d+\/\d+$/.test(norm)) {
        return {
          status: "needs_simplify",
          feedback: "Write as a reduced improper fraction like 11/4.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      let userFrac;
      try {
        userFrac = evalAstToFraction(parseExpression(norm, { alreadyNormalized: true }));
      } catch (_) {
        return {
          status: "invalid",
          feedback: "Check your typing—something looks incomplete.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      const targetFrac = Fraction.from(problem.answer.canonical);
      if (userFrac.equals(targetFrac)) {
        // Check unreduced literal fraction or negative denominator
        const rawFrac = parseRawFractionInspection(norm);
        if (rawFrac && !rawFrac.isReduced()) {
          return {
            status: "needs_simplify",
            feedback: "Correct value—now reduce to lowest terms!",
            misconceptionTag: "unreduced_fraction",
            normalizedInput: norm
          };
        }
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—check your arithmetic and signs.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 4. pi_term (U9.S2, U9.S3 — Patch 05 Section 2B)
    if (type === "pi_term") {
      const targetParsed = parsePiTermString(normalizeInput(problem.answer.canonical, vars));
      const targetPi = targetParsed ? targetParsed.piTerm : new PiTerm(Fraction.from(meta.piCoeff || 1));

      if (norm.includes("pi")) {
        const userParsed = parsePiTermString(norm);
        if (!userParsed) {
          return {
            status: "invalid",
            feedback: "Enter an exact multiple of pi such as 25pi or (9/2)pi.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        if (userParsed.piTerm.equals(targetPi)) {
          if (userParsed.rawUnreduced) {
            return {
              status: "needs_simplify",
              feedback: "Correct value—now reduce the fraction coefficient to lowest terms!",
              misconceptionTag: "unreduced_fraction",
              normalizedInput: norm
            };
          }
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
        }
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "Not quite—check your radius/diameter and formula.",
          misconceptionTag: misc ? misc.tag : null,
          normalizedInput: norm
        };
      } else {
        // Check if learner entered a decimal approximation within ±0.5% of ans * Math.PI
        let numVal;
        try {
          numVal = evalAstToFraction(parseExpression(norm, { alreadyNormalized: true })).toDecimal();
        } catch (_) {
          return {
            status: "invalid",
            feedback: "Check your typing—leave your answer exact in terms of π.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        const exactApprox = targetPi.toDecimal();
        if (Math.abs(exactApprox) > 0 && Math.abs(numVal - exactApprox) / Math.abs(exactApprox) <= 0.005) {
          return {
            status: "needs_simplify",
            feedback: "Leave your answer exact in terms of π.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        return {
          status: "incorrect",
          feedback: "Not quite—remember to include π and check your formula.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
    }

    // 5. int_bound (U7.S3 — Patch 05 Section 2B)
    if (type === "int_bound") {
      const parsed = parseIntBound(norm);
      if (!parsed) {
        return {
          status: "invalid",
          feedback: "Enter two consecutive integers like 7 and 8.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      const target = parseIntBound(problem.answer.canonical);
      if (parsed.low === target.low && parsed.high === target.high) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: `${parsed.low} and ${parsed.high}` };
      }
      return {
        status: "incorrect",
        feedback: `Check nearby perfect squares: ${target.low}² = ${target.low * target.low} and ${target.high}² = ${target.high * target.high}.`,
        misconceptionTag: "bound_off_by_one",
        normalizedInput: `${parsed.low} and ${parsed.high}`
      };
    }

    // 6. expression (Units 3 & 7)
    if (type === "expression") {
      // Monomial mode (U7.S1, U7.S2)
      if (meta.monomial) {
        let userRes, targetRes;
        try {
          userRes = astToMonomial(parseExpression(norm, { alreadyNormalized: true }));
          targetRes = astToMonomial(parseExpression(normalizeInput(problem.answer.canonical, vars), { alreadyNormalized: true }));
        } catch (_) {
          return {
            status: "invalid",
            feedback: "Check your typing—something looks incomplete.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        if (userRes.monomial.equals(targetRes.monomial)) {
          if (meta.requirePositiveExponents && userRes.sawNegativeExp) {
            return {
              status: "needs_simplify",
              feedback: "Rewrite your answer using positive exponents only.",
              misconceptionTag: null,
              normalizedInput: norm
            };
          }
          // Check uncombined powers like x^2*x^3
          if (/\*[a-zA-Z]/.test(norm)) {
            const varCounts = {};
            const matches = norm.match(/[a-zA-Z]/g) || [];
            for (const ch of matches) varCounts[ch] = (varCounts[ch] || 0) + 1;
            if (Object.values(varCounts).some((c) => c > 1)) {
              return {
                status: "needs_simplify",
                feedback: "Combine matching bases into a single power.",
                misconceptionTag: null,
                normalizedInput: norm
              };
            }
          }
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
        }
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "Not quite—check your exponent rules and coefficients.",
          misconceptionTag: misc ? misc.tag : null,
          normalizedInput: norm
        };
      }

      // Polynomial / LinearExpr mode (Unit 3)
      let userAst, userPoly, targetPoly;
      try {
        userAst = parseExpression(norm, { alreadyNormalized: true });
        userPoly = astToPolynomial(userAst);
        targetPoly = astToPolynomial(
          parseExpression(normalizeInput(problem.answer.canonical, vars), { alreadyNormalized: true })
        );
      } catch (_) {
        return {
          status: "invalid",
          feedback: "Check your typing—something looks incomplete.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }

      if (userPoly.equals(targetPoly)) {
        // U3.S4 Factoring GCF check
        if (meta.requireFactored) {
          const expectedGcf = Math.abs(meta.gcf || 1);
          // Unwrap leading neg if user wrote -3*(2x-5)
          let outerFactor = 1;
          let innerNode = null;
          if (userAst.type === "bin" && userAst.op === "*") {
            try {
              outerFactor = evalAstToFraction(userAst.left).toDecimal();
              innerNode = userAst.right;
            } catch (_) {
              try {
                outerFactor = evalAstToFraction(userAst.right).toDecimal();
                innerNode = userAst.left;
              } catch (_2) {
                innerNode = null;
              }
            }
          } else if (userAst.type === "neg" && userAst.arg.type === "bin" && userAst.arg.op === "*") {
            try {
              outerFactor = -evalAstToFraction(userAst.arg.left).toDecimal();
              innerNode = userAst.arg.right;
            } catch (_) {
              innerNode = null;
            }
          }

          if (!innerNode || Math.abs(outerFactor) < expectedGcf) {
            return {
              status: "needs_simplify",
              feedback: "Good start—pull out the greatest common factor.",
              misconceptionTag: "non_maximal_gcf",
              normalizedInput: norm
            };
          }
          if (meta.requireNegativeGcf && outerFactor > 0) {
            return {
              status: "needs_simplify",
              feedback: "Factor out a negative GCF as requested.",
              misconceptionTag: "neg_gcf_inner_sign_err",
              normalizedInput: norm
            };
          }
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
        }

        // Check uncombined like terms in U3.S2 / U3.S3
        if (hasUncombinedLikeTerms(userAst)) {
          return {
            status: "needs_simplify",
            feedback: "Combine remaining like terms to finish.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }

      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—check your signs and like terms.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 7. literal (U4.S5 — Case-insensitive variable matching, Patch 05 Section 2C)
    if (type === "literal") {
      if (!norm.includes("=")) {
        return {
          status: "invalid",
          feedback: `Write an equation solved for ${meta.targetVar} (e.g., ${meta.targetVar} = ...).`,
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (checkLiteralEquivalence(norm, problem.answer.canonical, meta.targetVar, vars)) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : `Check your inverse operations to isolate ${meta.targetVar}.`,
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 8. equation (Units 4 & 8)
    if (type === "equation") {
      // Special cases (U4.S3)
      const targetAlias = normalizeSpecialAlias(problem.answer.canonical);
      const userAlias = normalizeSpecialAlias(norm);
      if (targetAlias) {
        if (userAlias === targetAlias) {
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: targetAlias };
        }
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback:
            misc
              ? misc.feedback
              : targetAlias === "NO_SOLUTION"
              ? "A false statement like 3 = -5 means there is No Solution."
              : "A true identity like 0 = 0 means All Real Numbers (Infinitely Many Solutions).",
          misconceptionTag: misc ? misc.tag : "identity_contradiction_swap",
          normalizedInput: norm
        };
      }
      if (userAlias) {
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "This equation has a single unique solution—keep solving!",
          misconceptionTag: misc ? misc.tag : "zero_solution_as_none",
          normalizedInput: userAlias
        };
      }

      // Linear 2-variable equation (U8.S4, U8.S5: y = mx + b, x = c, y = c)
      if (meta.linearEquation) {
        if (!norm.includes("=")) {
          return {
            status: "invalid",
            feedback: "Write a full equation (e.g., y = 2x - 3).",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        const targetVar = meta.targetVar || "y";
        const allVars = vars.length ? vars : ["x", "y"];
        if (checkLiteralEquivalence(norm, problem.answer.canonical, targetVar, allVars)) {
          return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
        }
        const misc = findMisconception(problem, norm);
        return {
          status: "incorrect",
          feedback: misc ? misc.feedback : "Not quite—check both the slope m and y-intercept b.",
          misconceptionTag: misc ? misc.tag : null,
          normalizedInput: norm
        };
      }

      // 1-variable solution: accept bare value (-7/5), x = -7/5, or -7/5 = x
      const v = vars[0] || "x";
      let rhsStr = norm;
      if (norm.includes("=")) {
        const parts = norm.split("=");
        if (parts.length !== 2) {
          return {
            status: "invalid",
            feedback: "Check your typing—something looks incomplete.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        if (parts[0].trim().toLowerCase() === v.toLowerCase()) {
          rhsStr = parts[1].trim();
        } else if (parts[1].trim().toLowerCase() === v.toLowerCase()) {
          rhsStr = parts[0].trim();
        } else {
          return {
            status: "invalid",
            feedback: `Solve for ${v} (e.g., ${v} = ${problem.answer.canonical.split("=").pop().trim()}).`,
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
      }
      if (problem.unit >= 2 && /^-?\d+\s+\d+\/\d+$/.test(rhsStr)) {
        return {
          status: "needs_simplify",
          feedback: "Write as a reduced improper fraction like 11/4.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      let userFrac;
      try {
        userFrac = evalAstToFraction(parseExpression(rhsStr, { alreadyNormalized: true }));
      } catch (_) {
        return {
          status: "invalid",
          feedback: "Check your typing—something looks incomplete.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      const targetCanon = problem.answer.canonical.includes("=")
        ? problem.answer.canonical.split("=")[1].trim()
        : problem.answer.canonical.trim();
      const targetFrac = Fraction.from(targetCanon);
      if (userFrac.equals(targetFrac)) {
        const rawFrac = parseRawFractionInspection(rhsStr);
        if (rawFrac && !rawFrac.isReduced()) {
          return {
            status: "needs_simplify",
            feedback: "Correct value—now reduce to lowest terms!",
            misconceptionTag: "unreduced_fraction",
            normalizedInput: norm
          };
        }
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—check your inverse operations and signs.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 9. inequality (Unit 5)
    if (type === "inequality") {
      const v = vars[0] || "x";
      let userIneq, targetIneq;
      try {
        userIneq = parseSingleInequality(norm, v);
        targetIneq = parseSingleInequality(normalizeInput(problem.answer.canonical, vars), v);
      } catch (_) {
        userIneq = null;
      }
      if (!userIneq) {
        return {
          status: "invalid",
          feedback: `Enter an inequality like ${v} <= -4.`,
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (userIneq.op === targetIneq.op && userIneq.boundary.equals(targetIneq.boundary)) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Check both the boundary value and whether the inequality sign should flip.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 10. compound_inequality (U5.S4)
    if (type === "compound_inequality") {
      const v = vars[0] || "x";
      let userComp, targetComp;
      try {
        userComp = parseCompoundInequality(norm, v);
        targetComp = parseCompoundInequality(normalizeInput(problem.answer.canonical, vars), v);
      } catch (_) {
        userComp = null;
      }
      if (!userComp) {
        return {
          status: "invalid",
          feedback: "Enter a compound inequality like -2 < x <= 5 or x < -2 or x >= 5.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (userComp.kind === targetComp.kind) {
        if (userComp.kind === "AND") {
          const match =
            userComp.low.val.equals(targetComp.low.val) &&
            userComp.low.inclusive === targetComp.low.inclusive &&
            userComp.high.val.equals(targetComp.high.val) &&
            userComp.high.inclusive === targetComp.high.inclusive;
          if (match) {
            return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
          }
        } else {
          const sameClause = (a, b) => a.op === b.op && a.boundary.equals(b.boundary);
          const match =
            (sameClause(userComp.clauses[0], targetComp.clauses[0]) &&
              sameClause(userComp.clauses[1], targetComp.clauses[1])) ||
            (sameClause(userComp.clauses[0], targetComp.clauses[1]) &&
              sameClause(userComp.clauses[1], targetComp.clauses[0]));
          if (match) {
            return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
          }
        }
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Check both boundary values, inequality directions, and AND vs. OR.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 11. radical (U7.S4, U9.S4)
    if (type === "radical") {
      let userRes, targetRes;
      try {
        userRes = parseRadicalString(norm);
        targetRes = parseRadicalString(normalizeInput(problem.answer.canonical, vars));
      } catch (_) {
        userRes = null;
      }
      if (!userRes) {
        return {
          status: "invalid",
          feedback: "Enter a radical like 6sqrt(2).",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (userRes.radical.equals(targetRes.radical)) {
        if (!userRes.radical.isFullySimplified() || userRes.rawUnreduced) {
          return {
            status: "needs_simplify",
            feedback: "Keep simplifying—a perfect square factor remains inside the root!",
            misconceptionTag: "incomplete_square_extract",
            normalizedInput: norm
          };
        }
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—extract the largest perfect square factor.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 12. sci_notation (U7.S5)
    if (type === "sci_notation") {
      let userSci, targetSci;
      try {
        userSci = parseSciNumberString(norm);
        targetSci = parseSciNumberString(normalizeInput(problem.answer.canonical, vars));
      } catch (_) {
        userSci = null;
      }
      if (!userSci) {
        return {
          status: "invalid",
          feedback: "Enter scientific notation like 2.5 * 10^4.",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (userSci.equals(targetSci)) {
        if (!userSci.isNormalized()) {
          return {
            status: "needs_simplify",
            feedback: "Almost there—adjust the mantissa so it is between 1 and 10.",
            misconceptionTag: null,
            normalizedInput: norm
          };
        }
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—check both the mantissa and the power of 10.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 13. ordered_pair (U8.S1, U8.S3)
    if (type === "ordered_pair") {
      let userPair, targetPair;
      try {
        userPair = parseOrderedPair(norm);
        targetPair = parseOrderedPair(normalizeInput(problem.answer.canonical, vars));
      } catch (_) {
        userPair = null;
      }
      if (!userPair) {
        return {
          status: "invalid",
          feedback: "Enter an ordered pair in parentheses like (3, -2).",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      if (userPair.x.equals(targetPair.x) && userPair.y.equals(targetPair.y)) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Check the order (x, y) and signs of both coordinates.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    // 14. decimal_rounded (Unit 9 allowCalculator: true only)
    if (type === "decimal_rounded") {
      const val = Number(norm);
      if (!Number.isFinite(val)) {
        return {
          status: "invalid",
          feedback: "Enter a rounded decimal number (e.g., 8.5).",
          misconceptionTag: null,
          normalizedInput: norm
        };
      }
      const target = Number(problem.answer.canonical);
      const tol = meta.tolerance !== undefined ? meta.tolerance : 0.05;
      if (Math.abs(val - target) <= tol + 1e-9) {
        return { status: "correct", feedback: "Correct!", misconceptionTag: null, normalizedInput: norm };
      }
      const misc = findMisconception(problem, norm);
      return {
        status: "incorrect",
        feedback: misc ? misc.feedback : "Not quite—check your setup and rounding.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: norm
      };
    }

    return {
      status: "invalid",
      feedback: "Unsupported answer type: " + type,
      misconceptionTag: null,
      normalizedInput: norm
    };
  }

  // =========================================================================
  // 4B. MODULE B3 & B7 HELPERS (Numeric Counterexamples & Live Step Checker)
  // =========================================================================

  const COUNTEREXAMPLE_CANDIDATES = [2, 3, -2, 4, 5, -3];

  function replaceLatexCommandBraces(str, cmd, replacer) {
    let out = str;
    const token = "\\" + cmd;
    let guard = 0;
    while (out.includes(token) && guard < 30) {
      guard++;
      const idx = out.indexOf(token);
      if (idx === -1) break;
      let p = idx + token.length;
      while (p < out.length && out[p] === " ") p++;
      if (out[p] !== "{") break;
      const readGroup = (start) => {
        let depth = 0;
        let i = start;
        while (i < out.length) {
          if (out[i] === "{") depth++;
          else if (out[i] === "}") {
            depth--;
            if (depth === 0) return { content: out.slice(start + 1, i), next: i + 1 };
          }
          i++;
        }
        return null;
      };
      const g1 = readGroup(p);
      if (!g1) break;
      if (cmd === "frac") {
        let p2 = g1.next;
        while (p2 < out.length && out[p2] === " ") p2++;
        if (out[p2] !== "{") break;
        const g2 = readGroup(p2);
        if (!g2) break;
        out = out.slice(0, idx) + replacer(g1.content, g2.content) + out.slice(g2.next);
      } else {
        out = out.slice(0, idx) + replacer(g1.content) + out.slice(g1.next);
      }
    }
    return out;
  }

  function latexToPlainMath(raw) {
    if (raw === null || raw === undefined) return "";
    let s = String(raw).trim();
    if (!s || (!s.includes("\\") && !s.includes("{"))) return s;
    s = s
      .replace(/\\left\s*\(/g, "(")
      .replace(/\\right\s*\)/g, ")")
      .replace(/\\left\s*\|/g, "|")
      .replace(/\\right\s*\|/g, "|")
      .replace(/\\leq?/g, "<=")
      .replace(/\\geq?/g, ">=")
      .replace(/\\cdot|\\times/g, "*")
      .replace(/\\div/g, "/")
      .replace(/\\pi\b/g, "pi")
      .replace(/\\text\s*\{\s*(or|and)\s*\}/gi, " $1 ");
    s = replaceLatexCommandBraces(s, "frac", (num, den) => `((${num})/(${den}))`);
    s = replaceLatexCommandBraces(s, "sqrt", (arg) => `sqrt(${arg})`);
    // Convert ^{...} with balanced braces to ^(...)
    let guard = 0;
    while (/\^\{/.test(s) && guard < 30) {
      guard++;
      const idx = s.search(/\^\{/);
      if (idx === -1) break;
      let depth = 0;
      let i = idx + 1;
      let end = -1;
      while (i < s.length) {
        if (s[i] === "{") depth++;
        else if (s[i] === "}") {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
        i++;
      }
      if (end === -1) break;
      const inner = s.slice(idx + 2, end);
      s = s.slice(0, idx) + `^(${inner})` + s.slice(end + 1);
    }
    s = s.replace(/\{/g, "(").replace(/\}/g, ")").replace(/\s+/g, " ").trim();
    return s;
  }

  function plainToLatex(raw) {
    const s = String(raw ?? "").trim();
    if (!s) return "";
    if (s.includes("\\")) return s;
    return s
      .replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/\u2264|<=/g, " \\le ")
      .replace(/\u2265|>=/g, " \\ge ")
      .replace(/\b(and|or)\b/gi, (m) => ` \\text{ ${m.toLowerCase()} } `)
      .replace(/\u03c0|\bpi\b/gi, "\\pi")
      .replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}")
      .replace(/\u221a(\d+)/g, "\\sqrt{$1}")
      .replace(/\^\(([^()]+)\)/g, "^{$1}")
      .replace(/\^(-?\d+)/g, "^{$1}")
      .replace(/(?<![a-zA-Z0-9)])(-?\d+)\s*\/\s*(\d+)(?![a-zA-Z0-9(])/g, "\\frac{$1}{$2}")
      .replace(/[\*\u00b7\u22c5\u00d7]/g, " \\cdot ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function extractVarsFromAst(ast, outSet) {
    if (!ast || typeof ast !== "object") return;
    if (ast.type === "var" && ast.name) {
      outSet.add(ast.name);
      return;
    }
    if (ast.type === "paren") extractVarsFromAst(ast.inner, outSet);
    else if (ast.type === "neg") extractVarsFromAst(ast.arg, outSet);
    else if (ast.type === "func") extractVarsFromAst(ast.arg, outSet);
    else if (ast.type === "bin") {
      extractVarsFromAst(ast.left, outSet);
      extractVarsFromAst(ast.right, outSet);
    }
  }

  function isSafeFrac(f) {
    return (
      f instanceof Fraction &&
      Number.isSafeInteger(f.n) &&
      Number.isSafeInteger(f.d) &&
      f.d > 0 &&
      Math.abs(f.n) < 1e12 &&
      f.d < 1e12
    );
  }

  function normCompareKey(raw) {
    const plain = latexToPlainMath(raw);
    const norm = normalizeInput(plain, []);
    return norm
      .toLowerCase()
      .replace(/\s+(and|or)\s+/g, " $1 ")
      .replace(/\s+/g, "");
  }

  function solveLinearInequality(plainStr, expectedVar) {
    const norm = normalizeInput(plainStr, [expectedVar]);
    const s = norm.replace(/\s+/g, "");
    const m = s.match(/^(.+?)(<=|>=|<|>)(.+)$/);
    if (!m) return null;
    const lhsStr = m[1];
    let op = m[2];
    const rhsStr = m[3];
    if (/[<>]/.test(lhsStr) || /[<>]/.test(rhsStr)) return null;

    let lhsPoly, rhsPoly;
    try {
      lhsPoly = astToPolynomial(parseExpression(lhsStr, { alreadyNormalized: true }));
      rhsPoly = astToPolynomial(parseExpression(rhsStr, { alreadyNormalized: true }));
    } catch (_) {
      return null;
    }

    const diff = lhsPoly.sub(rhsPoly);
    if (diff.terms.size !== 1) return null;
    const entry = Array.from(diff.terms.entries())[0];
    if (entry[0].toLowerCase() !== expectedVar.toLowerCase()) return null;
    const a = entry[1];
    if (a.isZero()) return null;
    const boundary = diff.constant.neg().div(a);
    if (a.n < 0) op = flipInequalityOp(op);
    return { varName: expectedVar, op, boundary };
  }

  function solveGeneralCompoundInequality(plainStr, expectedVar) {
    const norm = normalizeInput(plainStr, [expectedVar]);
    const lower = norm.toLowerCase().trim();
    if (/\bor\b/.test(lower)) {
      const parts = norm.split(/\bor\b/i).map((p) => p.trim());
      if (parts.length !== 2) return null;
      const a = solveLinearInequality(parts[0], expectedVar);
      const b = solveLinearInequality(parts[1], expectedVar);
      if (!a || !b) return null;
      return { kind: "OR", clauses: [a, b] };
    }
    if (/\band\b/.test(lower)) {
      const parts = norm.split(/\band\b/i).map((p) => p.trim());
      if (parts.length !== 2) return null;
      const a = solveLinearInequality(parts[0], expectedVar);
      const b = solveLinearInequality(parts[1], expectedVar);
      if (!a || !b) return null;
      return normalizeAndBounds(a, b);
    }
    const s = norm.replace(/\s+/g, "");
    const m = s.match(/^(.+?)(<=|>=|<|>)(.+?)(<=|>=|<|>)(.+)$/);
    if (!m) return null;
    const op1 = m[2];
    const op2 = m[4];
    const bothLt = (op1 === "<" || op1 === "<=") && (op2 === "<" || op2 === "<=");
    const bothGt = (op1 === ">" || op1 === ">=") && (op2 === ">" || op2 === ">=");
    if (!bothLt && !bothGt) return null;
    const c1 = solveLinearInequality(`${m[1]}${op1}${m[3]}`, expectedVar);
    const c2 = solveLinearInequality(`${m[3]}${op2}${m[5]}`, expectedVar);
    if (!c1 || !c2) return null;
    return normalizeAndBounds(c1, c2);
  }

  function extractOriginalEquationSides(problem) {
    if (problem.equationSides && problem.equationSides.lhs && problem.equationSides.rhs) {
      return [String(problem.equationSides.lhs), String(problem.equationSides.rhs)];
    }
    if (problem.promptLatex) {
      const pPlain = latexToPlainMath(problem.promptLatex);
      const parts = pPlain.split("=");
      if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
        return [parts[0].trim(), parts[1].trim()];
      }
    }
    if (Array.isArray(problem.steps) && problem.steps[0] && problem.steps[0].latex) {
      const sPlain = latexToPlainMath(problem.steps[0].latex);
      const parts = sPlain.split("=");
      if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
        return [parts[0].trim(), parts[1].trim()];
      }
    }
    return null;
  }

  /**
   * Module B3: Deterministic numeric counterexamples for wrong Practice answers.
   */
  function buildCounterexample(problem, rawInput) {
    if (!problem || !problem.answer) return null;
    const type = problem.answer.type;
    if (type !== "expression" && type !== "equation" && type !== "literal") return null;

    const plainUser = latexToPlainMath(rawInput);
    const g = grade(problem, plainUser);
    if (g.status !== "incorrect") return null;

    const meta = problem.answer.meta || {};
    if (normalizeSpecialAlias(problem.answer.canonical) || normalizeSpecialAlias(g.normalizedInput)) {
      return null;
    }

    // 1. Expressions (U3.S2, U3.S3, U3.S4, U7.S1, U7.S2)
    if (type === "expression") {
      const baseVars = Array.isArray(problem.answer.variables) ? problem.answer.variables.slice() : [];
      let canonAst, userAst;
      try {
        canonAst = parseExpression(latexToPlainMath(problem.answer.canonical), { variables: baseVars });
        const tempSet = new Set(baseVars);
        extractVarsFromAst(canonAst, tempSet);
        const rawVars = Array.from(tempSet);
        userAst = parseExpression(plainUser, { variables: rawVars });
        extractVarsFromAst(userAst, tempSet);
      } catch (_) {
        return null;
      }

      const varSet = new Set(baseVars);
      extractVarsFromAst(canonAst, varSet);
      extractVarsFromAst(userAst, varSet);
      const vars = Array.from(varSet);
      if (vars.length === 0) return null;

      const envs = [];
      if (vars.length === 1) {
        for (const c of COUNTEREXAMPLE_CANDIDATES) {
          envs.push({ [vars[0]]: Fraction.from(c) });
        }
      } else {
        for (let shift = 0; shift < COUNTEREXAMPLE_CANDIDATES.length; shift++) {
          const env = {};
          vars.forEach((v, idx) => {
            env[v] = Fraction.from(COUNTEREXAMPLE_CANDIDATES[(shift + idx) % COUNTEREXAMPLE_CANDIDATES.length]);
          });
          envs.push(env);
        }
        const extraOffsets = [2, 3, 4];
        for (const off of extraOffsets) {
          const env = {};
          vars.forEach((v, idx) => {
            env[v] = Fraction.from(COUNTEREXAMPLE_CANDIDATES[(idx * off + 1) % COUNTEREXAMPLE_CANDIDATES.length]);
          });
          envs.push(env);
        }
      }

      let tier1 = null;
      let tier2 = null;
      let tier3 = null;
      for (const env of envs) {
        let expectedFrac, userFrac;
        try {
          expectedFrac = evalAstToFraction(canonAst, env);
          userFrac = evalAstToFraction(userAst, env);
        } catch (_) {
          continue;
        }
        if (!isSafeFrac(expectedFrac) || !isSafeFrac(userFrac)) continue;
        if (expectedFrac.equals(userFrac)) continue;

        const hit = { env, expectedFrac, userFrac };
        if (expectedFrac.isInteger() && userFrac.isInteger()) {
          tier1 = hit;
          break;
        }
        if (!tier2 && expectedFrac.d <= 12 && userFrac.d <= 12) {
          tier2 = hit;
        }
        if (!tier3) {
          tier3 = hit;
        }
      }

      const chosen = tier1 || tier2 || tier3;
      if (!chosen) return null;

      const expectedLatex = chosen.expectedFrac.toLatex();
      const userLatex = chosen.userFrac.toLatex();
      if (expectedLatex === userLatex) return null;

      const substitutionLatex = vars.map((v) => `${v} = ${chosen.env[v].toLatex()}`).join(",\\; ");
      const subPlain = vars.map((v) => `${v} = ${chosen.env[v].toCanonical()}`).join(", ");
      return {
        kind: "expression",
        substitutionLatex,
        expectedLatex,
        userLatex,
        plainText: `Try plugging in ${subPlain}: the original gives ${chosen.expectedFrac.toCanonical()}, but your answer gives ${chosen.userFrac.toCanonical()}.`
      };
    }

    // 2. Literal equations (U4.S5) & 2-variable linear equations (U8.S4, U8.S5)
    if (type === "literal" || (type === "equation" && meta.linearEquation)) {
      const vars =
        Array.isArray(problem.answer.variables) && problem.answer.variables.length
          ? problem.answer.variables.slice()
          : ["x", "y"];
      const targetVar = meta.targetVar || (type === "literal" ? vars[0] : "y");
      const tvLow = targetVar.toLowerCase();

      const uNorm = normalizeInput(plainUser, vars);
      const tNorm = normalizeInput(latexToPlainMath(problem.answer.canonical), vars);
      const uParts = uNorm.split("=");
      const tParts = tNorm.split("=");
      if (uParts.length !== 2 || tParts.length !== 2) return null;

      let uRhsStr = null;
      if (uParts[0].trim().toLowerCase() === tvLow) uRhsStr = uParts[1].trim();
      else if (uParts[1].trim().toLowerCase() === tvLow) uRhsStr = uParts[0].trim();
      else return null;

      const tRhsStr = tParts[0].trim().toLowerCase() === tvLow ? tParts[1].trim() : tParts[0].trim();
      let uAst, tAst;
      try {
        uAst = parseExpression(uRhsStr, { variables: vars, caseInsensitive: true });
        tAst = parseExpression(tRhsStr, { variables: vars, caseInsensitive: true });
      } catch (_) {
        return null;
      }

      const otherVarsDisplay = vars.filter((v) => v.toLowerCase() !== tvLow);
      const otherVarsLow = otherVarsDisplay.map((v) => v.toLowerCase());

      // Special horizontal/vertical line with no other vars in canonical expression
      if (otherVarsLow.length === 0) {
        try {
          const expectedFrac = evalAstToFraction(tAst, {});
          const userFrac = evalAstToFraction(uAst, {});
          if (!isSafeFrac(expectedFrac) || !isSafeFrac(userFrac) || expectedFrac.equals(userFrac)) return null;
          const expectedLatex = expectedFrac.toLatex();
          const userLatex = userFrac.toLatex();
          if (expectedLatex === userLatex) return null;
          return {
            kind: "literal",
            substitutionLatex: "",
            expectedLatex,
            userLatex,
            plainText: `The original gives ${targetVar} = ${expectedFrac.toCanonical()}, but your answer gives ${targetVar} = ${userFrac.toCanonical()}.`
          };
        } catch (_) {
          return null;
        }
      }

      const tupleCandidates = [];
      if (otherVarsLow.length === 1) {
        for (const c of COUNTEREXAMPLE_CANDIDATES) tupleCandidates.push([c]);
      } else {
        tupleCandidates.push([2, 3, 12, 4, 5, -2, -3]);
        tupleCandidates.push([2, 3, -2, 4, 5, -3, 6]);
        tupleCandidates.push([3, 2, 12, 5, 4, -2, -3]);
        for (const c of COUNTEREXAMPLE_CANDIDATES) {
          tupleCandidates.push(
            otherVarsLow.map((_, idx) => COUNTEREXAMPLE_CANDIDATES[(idx + COUNTEREXAMPLE_CANDIDATES.indexOf(c)) % COUNTEREXAMPLE_CANDIDATES.length])
          );
        }
      }
      for (const tup of LITERAL_TEST_TUPLES) {
        tupleCandidates.push(tup);
      }

      let tier1 = null;
      let tier2 = null;
      let tier3 = null;
      for (const tup of tupleCandidates) {
        const env = {};
        otherVarsLow.forEach((vLow, idx) => {
          env[vLow] = Fraction.from(tup[idx % tup.length]);
        });
        let expectedFrac, userFrac;
        try {
          expectedFrac = evalAstToFraction(tAst, env);
          userFrac = evalAstToFraction(uAst, env);
        } catch (_) {
          continue;
        }
        if (!isSafeFrac(expectedFrac) || !isSafeFrac(userFrac)) continue;
        if (expectedFrac.equals(userFrac)) continue;
        const hit = { env, expectedFrac, userFrac };
        if (expectedFrac.isInteger() && userFrac.isInteger()) {
          tier1 = hit;
          break;
        }
        if (!tier2 && expectedFrac.d <= 12 && userFrac.d <= 12) {
          tier2 = hit;
        }
        if (!tier3) {
          tier3 = hit;
        }
      }

      const chosen = tier1 || tier2 || tier3;
      if (!chosen) return null;

      const expectedLatex = chosen.expectedFrac.toLatex();
      const userLatex = chosen.userFrac.toLatex();
      if (expectedLatex === userLatex) return null;

      const substitutionLatex = otherVarsDisplay
        .map((vDisp) => `${vDisp} = ${chosen.env[vDisp.toLowerCase()].toLatex()}`)
        .join(",\\; ");
      const subPlain = otherVarsDisplay
        .map((vDisp) => `${vDisp} = ${chosen.env[vDisp.toLowerCase()].toCanonical()}`)
        .join(", ");

      return {
        kind: "literal",
        substitutionLatex,
        expectedLatex,
        userLatex,
        plainText: `Try plugging in ${subPlain}: the original gives ${targetVar} = ${chosen.expectedFrac.toCanonical()}, but your answer gives ${targetVar} = ${chosen.userFrac.toCanonical()}.`
      };
    }

    // 3. Single-variable equation (U4.S1-U4.S4, U4.S6)
    const v = (problem.answer.variables && problem.answer.variables[0]) || "x";
    const norm = normalizeInput(plainUser, [v]);
    let rhsStr = norm;
    if (norm.includes("=")) {
      const parts = norm.split("=");
      if (parts.length !== 2) return null;
      if (parts[0].trim().toLowerCase() === v.toLowerCase()) rhsStr = parts[1].trim();
      else if (parts[1].trim().toLowerCase() === v.toLowerCase()) rhsStr = parts[0].trim();
      else return null;
    }

    let uFrac;
    try {
      uFrac = evalAstToFraction(parseExpression(rhsStr, { alreadyNormalized: true }));
    } catch (_) {
      return null;
    }
    if (!isSafeFrac(uFrac)) return null;

    const sides = extractOriginalEquationSides(problem);
    if (!sides) return null;

    let lhsVal, rhsVal;
    try {
      const lhsAst = parseExpression(sides[0], { variables: [v] });
      const rhsAst = parseExpression(sides[1], { variables: [v] });
      lhsVal = evalAstToFraction(lhsAst, { [v]: uFrac });
      rhsVal = evalAstToFraction(rhsAst, { [v]: uFrac });
    } catch (_) {
      return null;
    }
    if (!isSafeFrac(lhsVal) || !isSafeFrac(rhsVal) || lhsVal.equals(rhsVal)) return null;

    const expectedLatex = lhsVal.toLatex();
    const userLatex = rhsVal.toLatex();
    if (expectedLatex === userLatex) return null;

    return {
      kind: "equation",
      substitutionLatex: `${v} = ${uFrac.toLatex()}`,
      expectedLatex,
      userLatex,
      lhsLatex: expectedLatex,
      rhsLatex: userLatex,
      plainText: `Test your answer ${v} = ${uFrac.toCanonical()}: Left side = ${lhsVal.toCanonical()}, Right side = ${rhsVal.toCanonical()} (not equal).`
    };
  }

  /**
   * Module B7: Live Step-by-Step Line Checker for intermediate algebra lines.
   */
  function checkIntermediateStep(problem, currentLineRaw, prevLineRaw = "") {
    if (!problem || !problem.answer) {
      return { status: "invalid", latex: "", message: "No active problem.", counterexample: null };
    }
    const rawStr = String(currentLineRaw ?? "").trim();
    if (!rawStr) {
      return { status: "invalid", latex: "", message: "Type a step to check.", counterexample: null };
    }

    const latex = plainToLatex(rawStr);
    const type = problem.answer.type;
    const vars = Array.isArray(problem.answer.variables) ? problem.answer.variables : [];
    const meta = problem.answer.meta || {};

    // Handle \implies steps (e.g., U4.S3 "-10 = -7 \implies \text{No Solution}")
    if (/\\implies/.test(rawStr)) {
      const parts = rawStr.split(/\\implies/);
      if (parts.length === 2) {
        const rhsClean = parts[1].replace(/\\text\s*\{([^}]*)\}/g, "$1").trim();
        const rhsGrade = grade(problem, rhsClean);
        if (rhsGrade.status === "correct") {
          const lhsRes = checkIntermediateStep(problem, parts[0].trim(), prevLineRaw);
          if (lhsRes.status === "valid" || lhsRes.status === "unchanged" || lhsRes.status === "final") {
            return {
              status: "final",
              latex,
              message: "Looks done — ready to submit!",
              counterexample: null
            };
          }
        }
      }
    }

    // Handle \iff steps (e.g., U5.S1 "-6 \le x \iff x \ge -6")
    if (/\\iff/.test(rawStr)) {
      const parts = rawStr.split(/\\iff/);
      if (parts.length === 2) {
        const leftRes = checkIntermediateStep(problem, parts[0].trim(), "");
        const rightRes = checkIntermediateStep(problem, parts[1].trim(), "");
        const leftOk = leftRes.status === "valid" || leftRes.status === "final" || leftRes.status === "unchanged";
        const rightOk = rightRes.status === "valid" || rightRes.status === "final" || rightRes.status === "unchanged";
        if (leftOk && rightOk) {
          return {
            status: rightRes.status === "final" ? "final" : "valid",
            latex,
            message: rightRes.status === "final" ? "Looks done — ready to submit!" : "Still equivalent — keep going",
            counterexample: null
          };
        }
      }
    }

    const plain = latexToPlainMath(rawStr);
    const isUnchanged = () => Boolean(prevLineRaw && normCompareKey(plain) === normCompareKey(prevLineRaw));

    // 1. Expressions (U3.S2, U3.S3, U3.S4, U7.S1, U7.S2)
    if (type === "expression") {
      const equivExpr = (candPlain) => {
        const normCand = normalizeInput(candPlain, vars);
        const normCanon = normalizeInput(latexToPlainMath(problem.answer.canonical), vars);
        if (!normCand) return { ok: false, invalid: true };
        try {
          const userAst = parseExpression(normCand, { alreadyNormalized: true });
          const canonAst = parseExpression(normCanon, { alreadyNormalized: true });
          if (meta.monomial) {
            const um = astToMonomial(userAst).monomial;
            const cm = astToMonomial(canonAst).monomial;
            return { ok: um.equals(cm), invalid: false };
          }
          const up = astToPolynomial(userAst);
          const cp = astToPolynomial(canonAst);
          return { ok: up.equals(cp), invalid: false };
        } catch (_) {
          // Try monomial fallback if polynomial failed (e.g. negative exponents in intermediate step)
          try {
            const um = astToMonomial(parseExpression(normCand, { alreadyNormalized: true })).monomial;
            const cm = astToMonomial(parseExpression(normCanon, { alreadyNormalized: true })).monomial;
            return { ok: um.equals(cm), invalid: false };
          } catch (_2) {
            return { ok: false, invalid: true };
          }
        }
      };

      if (plain.includes("=")) {
        const parts = plain.split("=").map((p) => p.trim());
        if (parts.length < 2 || parts.some((p) => !p)) {
          return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
        }
        for (const part of parts) {
          const r = equivExpr(part);
          if (r.invalid) {
            return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
          }
          if (!r.ok) {
            return {
              status: "changed",
              latex,
              message: "Wait — something changed on this line",
              counterexample: buildCounterexample(problem, part)
            };
          }
        }
        const lastGrade = grade(problem, parts[parts.length - 1]);
        if (lastGrade.status === "correct") {
          return { status: "final", latex, message: "That's fully simplified — ready to submit!", counterexample: null };
        }
        return isUnchanged()
          ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
          : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
      }

      const g = grade(problem, plain);
      if (g.status === "correct") {
        return { status: "final", latex, message: "That's fully simplified — ready to submit!", counterexample: null };
      }
      const eqRes = equivExpr(plain);
      if (eqRes.invalid) {
        return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
      }
      if (eqRes.ok) {
        return isUnchanged()
          ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
          : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
      }
      return {
        status: "changed",
        latex,
        message: "Wait — something changed on this line",
        counterexample: buildCounterexample(problem, plain)
      };
    }

    // 2. Literal equations (U4.S5) & 2-variable linear equations (U8.S4, U8.S5)
    if (type === "literal" || (type === "equation" && meta.linearEquation)) {
      const litVars = vars.length ? vars : ["x", "y"];
      const targetVar = meta.targetVar || (type === "literal" ? litVars[0] : "y");
      const tvLow = targetVar.toLowerCase();

      const g = grade(problem, plain);
      if (g.status === "correct") {
        return { status: "final", latex, message: "Solved — ready to submit!", counterexample: null };
      }
      if (!plain.includes("=")) {
        return { status: "invalid", latex, message: "Include an = sign on each equation step.", counterexample: null };
      }
      const parts = plain.split("=").map((p) => p.trim());
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
      }
      const canonParts = latexToPlainMath(problem.answer.canonical).split("=").map((p) => p.trim());
      if (canonParts.length !== 2) {
        return { status: "invalid", latex, message: "Cannot compare step.", counterexample: null };
      }
      const canonRhsStr = canonParts[0].toLowerCase() === tvLow ? canonParts[1] : canonParts[0];

      let uLhsAst, uRhsAst, canonRhsAst;
      try {
        uLhsAst = parseExpression(parts[0], { variables: litVars, caseInsensitive: true });
        uRhsAst = parseExpression(parts[1], { variables: litVars, caseInsensitive: true });
        canonRhsAst = parseExpression(canonRhsStr, { variables: litVars, caseInsensitive: true });
      } catch (_) {
        return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
      }

      const otherVarsLow = litVars.map((v) => v.toLowerCase()).filter((v) => v !== tvLow);
      let allMatch = true;
      let nonTrivial = false;
      for (const tup of LITERAL_TEST_TUPLES) {
        const env = {};
        otherVarsLow.forEach((vLow, idx) => {
          env[vLow] = Fraction.from(tup[idx % tup.length]);
        });
        try {
          const tvVal = evalAstToFraction(canonRhsAst, env);
          env[tvLow] = tvVal;
          const lVal = evalAstToFraction(uLhsAst, env);
          const rVal = evalAstToFraction(uRhsAst, env);
          if (!lVal.equals(rVal)) {
            allMatch = false;
            break;
          }
          // Verify equation actually depends on targetVar (reject trivial 0 = 0)
          const envPerturbed = Object.assign({}, env, { [tvLow]: tvVal.add(Fraction.ONE) });
          const lPert = evalAstToFraction(uLhsAst, envPerturbed);
          const rPert = evalAstToFraction(uRhsAst, envPerturbed);
          if (!lPert.equals(rPert)) nonTrivial = true;
        } catch (_) {
          allMatch = false;
          break;
        }
      }

      if (allMatch && nonTrivial) {
        return isUnchanged()
          ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
          : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
      }
      return {
        status: "changed",
        latex,
        message: "Wait — something changed on this line",
        counterexample: buildCounterexample(problem, plain)
      };
    }

    // 3. Single-variable equations (U4.S1–U4.S4)
    if (type === "equation") {
      const targetAlias = normalizeSpecialAlias(problem.answer.canonical);
      const g = grade(problem, plain);
      if (g.status === "correct") {
        return { status: "final", latex, message: "Solved — ready to submit!", counterexample: null };
      }
      if (!plain.includes("=")) {
        return { status: "invalid", latex, message: "Include an = sign on each equation step.", counterexample: null };
      }

      const v = vars[0] || "x";
      const checkPair = (lhsStr, rhsStr) => {
        let lhsPoly, rhsPoly;
        try {
          lhsPoly = astToPolynomial(parseExpression(lhsStr, { variables: [v] }));
          rhsPoly = astToPolynomial(parseExpression(rhsStr, { variables: [v] }));
        } catch (_) {
          return { invalid: true, equiv: false, diff: null };
        }
        const diff = lhsPoly.sub(rhsPoly);
        for (const k of diff.terms.keys()) {
          if (k !== v) return { invalid: false, equiv: false, diff };
        }
        const a = diff.terms.get(v) || Fraction.ZERO;
        const b = diff.constant;
        if (targetAlias === "INFINITE") {
          return { invalid: false, equiv: diff.isZero(), diff };
        }
        if (targetAlias === "NO_SOLUTION") {
          return { invalid: false, equiv: a.isZero() && !b.isZero(), diff };
        }
        const canonValStr = problem.answer.canonical.includes("=")
          ? problem.answer.canonical.split("=")[1].trim()
          : problem.answer.canonical.trim();
        const r = Fraction.from(canonValStr);
        const equiv = !a.isZero() && diff.substitute({ [v]: r }).isZero();
        return { invalid: false, equiv, diff, a, b };
      };

      const eqParts = plain.split("=").map((p) => p.trim());
      if (eqParts.length < 2 || eqParts.some((p) => !p)) {
        return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
      }

      let lastRes = null;
      for (let i = 1; i < eqParts.length; i++) {
        const res = checkPair(eqParts[0], eqParts[i]);
        lastRes = res;
        if (res.invalid) {
          return { status: "invalid", latex, message: "Check your typing—something looks incomplete.", counterexample: null };
        }
        if (!res.equiv) {
          let ce = null;
          if (!targetAlias && res.a && !res.a.isZero()) {
            const u = res.b.neg().div(res.a);
            ce = buildCounterexample(problem, `${v} = ${u.toCanonical()}`);
          }
          return {
            status: "changed",
            latex,
            message: "Wait — something changed on this line",
            counterexample: ce
          };
        }
      }

      if (eqParts.length > 2) {
        const tailGrade = grade(problem, `${eqParts[0]} = ${eqParts[eqParts.length - 1]}`);
        if (tailGrade.status === "correct") {
          return { status: "final", latex, message: "Solved — ready to submit!", counterexample: null };
        }
      }
      void lastRes;
      return isUnchanged()
        ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
        : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
    }

    // 4. Single inequalities (U5.S1, U5.S2, U5.S3)
    if (type === "inequality") {
      const g = grade(problem, plain);
      if (g.status === "correct") {
        return { status: "final", latex, message: "Solved — ready to submit!", counterexample: null };
      }
      const v = vars[0] || "x";
      const userIneq = solveLinearInequality(plain, v);
      if (!userIneq) {
        return {
          status: "invalid",
          latex,
          message: `Enter an inequality step with ${v} and <, <=, >, or >=.`,
          counterexample: null
        };
      }
      const targetIneq = parseSingleInequality(normalizeInput(problem.answer.canonical, vars), v);
      if (userIneq.op === targetIneq.op && userIneq.boundary.equals(targetIneq.boundary)) {
        return isUnchanged()
          ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
          : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
      }
      if (userIneq.boundary.equals(targetIneq.boundary) && userIneq.op === flipInequalityOp(targetIneq.op)) {
        return {
          status: "changed",
          latex,
          message: "Wait — something changed on this line (check whether the inequality sign should flip)",
          counterexample: null
        };
      }
      return {
        status: "changed",
        latex,
        message: "Wait — something changed on this line",
        counterexample: null
      };
    }

    // 5. Compound inequalities (U5.S4)
    if (type === "compound_inequality") {
      const g = grade(problem, plain);
      if (g.status === "correct") {
        return { status: "final", latex, message: "Solved — ready to submit!", counterexample: null };
      }
      const v = vars[0] || "x";
      const userComp = solveGeneralCompoundInequality(plain, v);
      if (!userComp) {
        return {
          status: "invalid",
          latex,
          message: "Enter a compound inequality step like -12 < 2x <= -4 or 3x < -9 or 2x > 2.",
          counterexample: null
        };
      }
      const targetComp = parseCompoundInequality(normalizeInput(problem.answer.canonical, vars), v);
      let match = false;
      if (userComp.kind === targetComp.kind) {
        if (userComp.kind === "AND") {
          match =
            userComp.low.val.equals(targetComp.low.val) &&
            userComp.low.inclusive === targetComp.low.inclusive &&
            userComp.high.val.equals(targetComp.high.val) &&
            userComp.high.inclusive === targetComp.high.inclusive;
        } else {
          const sameClause = (a, b) => a.op === b.op && a.boundary.equals(b.boundary);
          match =
            (sameClause(userComp.clauses[0], targetComp.clauses[0]) &&
              sameClause(userComp.clauses[1], targetComp.clauses[1])) ||
            (sameClause(userComp.clauses[0], targetComp.clauses[1]) &&
              sameClause(userComp.clauses[1], targetComp.clauses[0]));
        }
      }
      if (match) {
        return isUnchanged()
          ? { status: "unchanged", latex, message: "Same as the previous line — keep going", counterexample: null }
          : { status: "valid", latex, message: "Still equivalent — keep going", counterexample: null };
      }
      return {
        status: "changed",
        latex,
        message: "Wait — something changed on this line",
        counterexample: null
      };
    }

    return { status: "invalid", latex, message: "Step checker is not available for this answer type.", counterexample: null };
  }

  // =========================================================================
  // 5. CANONICAL 51-SKILL REGISTRY & PREREQUISITE REFRESHERS
  // =========================================================================

  const SKILL_ORDER = [
    "U0.S1", "U0.S2", "U0.S3", "U0.S4",
    "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5",
    "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
    "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5",
    "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5", "U4.S6",
    "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5",
    "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5",
    "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5",
    "U8.S1", "U8.S2", "U8.S3", "U8.S4", "U8.S5", "U8.S6",
    "U9.S1", "U9.S2", "U9.S3", "U9.S4", "U9.S5"
  ];

  const SKILLS = {
    "U0.S1": { unit: 0, title: "Multiplication & division facts", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: [], contextKeys: [], readinessDomain: "A", keyRuleLatex: "a \\cdot b = b \\cdot a \\text{ and } (a \\cdot b) \\div a = b", miniExampleLatex: "7 \\times 8 = 56,\\; 56 \\div 7 = 8" },
    "U0.S2": { unit: 0, title: "Divisibility rules (2, 3, 5, 9, 10) & factor pairs", mobileMode: "multi_select", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S1"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "3 \\mid n \\iff 3 \\mid \\text{sum of digits}(n)", miniExampleLatex: "51: 5 + 1 = 6 \\implies 51 = 3 \\cdot 17" },
    "U0.S3": { unit: 0, title: "Prime factorization", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S2"], contextKeys: ["·", "^", "2", "3"], readinessDomain: "A", keyRuleLatex: "\\text{Split every composite leaf until all bases are prime}", miniExampleLatex: "72 = 8 \\cdot 9 = 2^3 \\cdot 3^2" },
    "U0.S4": { unit: 0, title: "GCF & LCM of two numbers", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S3"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\text{GCF: shared primes (min exp)};\\; \\text{LCM: all primes (max exp)}", miniExampleLatex: "\\text{GCF}(18, 24) = 6,\\; \\text{LCM}(18, 24) = 72" },

    "U1.S1": { unit: 1, title: "Signed numbers & absolute value", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: [], contextKeys: [], readinessDomain: "A", keyRuleLatex: "|-a| = a,\\; -|a| = -a,\\; -(-a) = a \\; (a > 0)", miniExampleLatex: "|-7| = 7,\\; -|-7| = -7" },
    "U1.S2": { unit: 1, title: "Adding & subtracting integers", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S1"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "a - (-b) = a + b;\\; -a - b = -(a + b)", miniExampleLatex: "-6 - 4 = -10,\\; 3 - (-4) = 7" },
    "U1.S3": { unit: 1, title: "Multiplying, dividing & zero rules", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S1", "U1.S2"], contextKeys: ["Undefined", "−", "/", "0"], readinessDomain: "A", keyRuleLatex: "\\frac{0}{k} = 0,\\; \\frac{k}{0} = \\text{Undefined} \\; (k \\neq 0)", miniExampleLatex: "0 \\div (-7) = 0,\\; (-7) \\div 0 = \\text{Undefined}" },
    "U1.S4": { unit: 1, title: "Exponents with negative signs", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S3"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "-a^2 = -(a \\cdot a) \\neq (-a)^2 = (-a)(-a)", miniExampleLatex: "-3^2 = -9,\\; (-3)^2 = 9" },
    "U1.S5": { unit: 1, title: "Order of operations (GEMS) with negatives", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S2", "U1.S4"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\text{Grouping (incl. }|\\cdot|\\text{ and fraction bars)} \\to \\text{Exp} \\to \\text{MD (L}\\to\\text{R)} \\to \\text{AS (L}\\to\\text{R)}", miniExampleLatex: "\\frac{-12 + 4}{-2} = \\frac{-8}{-2} = 4" },

    "U2.S1": { unit: 2, title: "Reducing fractions via GCF & sign normalization", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S4", "U1.S3"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\frac{-a}{-b} = \\frac{a}{b},\\; \\frac{a}{-b} = -\\frac{a}{b}", miniExampleLatex: "\\frac{-18}{24} = -\\frac{3}{4}" },
    "U2.S2": { unit: 2, title: "Adding & subtracting signed fractions", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S4", "U1.S2"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd} \\text{ (scale to LCD first)}", miniExampleLatex: "-\\frac{2}{3} + \\frac{1}{4} = \\frac{-8 + 3}{12} = -\\frac{5}{12}" },
    "U2.S3": { unit: 2, title: "Multiplying & dividing signed fractions", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S1", "U1.S3"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c} \\text{ (cross-cancel after flipping)}", miniExampleLatex: "-\\frac{4}{9} \\div \\frac{2}{3} = -\\frac{4}{9} \\cdot \\frac{3}{2} = -\\frac{2}{3}" },
    "U2.S4": { unit: 2, title: "Complex fractions", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S2", "U2.S3"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\frac{a/b}{c/d} = \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}", miniExampleLatex: "\\frac{-3/4}{9/10} = -\\frac{3}{4} \\cdot \\frac{10}{9} = -\\frac{5}{6}" },
    "U2.S5": { unit: 2, title: "Signed decimals & FDP benchmarks", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S1"], contextKeys: [], readinessDomain: "A", keyRuleLatex: "\\frac{1}{8}=0.125,\\; \\frac{3}{8}=0.375,\\; \\frac{5}{8}=0.625,\\; \\frac{7}{8}=0.875", miniExampleLatex: "0.75 = \\frac{3}{4},\\; -1.4 + 0.65 = -0.75" },

    "U3.S1": { unit: 3, title: "Evaluating expressions with negative/fractional inputs", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S4", "U2.S3"], contextKeys: [], readinessDomain: "B", keyRuleLatex: "\\text{Always wrap negative substitutions in parentheses}", miniExampleLatex: "-x^2 \\text{ at } x=-3 \\implies -(-3)^2 = -9" },
    "U3.S2": { unit: 3, title: "Combining like terms", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S2", "U2.S2"], contextKeys: ["x", "y", "^", "( )"], readinessDomain: "B", keyRuleLatex: "\\text{Combine only identical variable-exponent parts; keep leading signs}", miniExampleLatex: "3x^2 - 5x + 2x^2 + x = 5x^2 - 4x" },
    "U3.S3": { unit: 3, title: "Distributive property & negative distribution traps", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S3", "U3.S2"], contextKeys: ["x", "y", "^", "( )"], readinessDomain: "B", keyRuleLatex: "c - d(ax - b) = c - adx + bd", miniExampleLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13" },
    "U3.S4": { unit: 3, title: "Factoring out the GCF", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S4", "U3.S3"], contextKeys: ["x", "y", "^", "( )"], readinessDomain: "B", keyRuleLatex: "-abx + ac = -a(bx - c)", miniExampleLatex: "-6x + 15 = -3(2x - 5)" },
    "U3.S5": { unit: 3, title: "Translating English phrases to expressions", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U3.S1"], contextKeys: [], readinessDomain: "B", keyRuleLatex: "\\text{``}a \\text{ less than } b\\text{''} = b - a", miniExampleLatex: "\\text{``7 less than twice } n\\text{''} \\implies 2n - 7" },

    "U4.S1": { unit: 4, title: "1-step & 2-step linear equations", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S3", "U2.S3"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Undo addition/subtraction first, then multiply by reciprocal}", miniExampleLatex: "-\\frac{3}{4}x - 2 = 7 \\implies -\\frac{3}{4}x = 9 \\implies x = -12" },
    "U4.S2": { unit: 4, title: "Multi-step linear equations", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U3.S3", "U4.S1"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Distribute and combine like terms before inverse operations}", miniExampleLatex: "5 - 2(x - 3) = 17 \\implies -2x + 11 = 17 \\implies x = -3" },
    "U4.S3": { unit: 4, title: "Variables on both sides & special cases", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U4.S2"], contextKeys: ["No Solution", "All Real", "x", "="], readinessDomain: "C", keyRuleLatex: "kx = 0 \\implies x = 0;\\; 0 = 0 \\implies \\text{All Real};\\; 3 = -5 \\implies \\text{No Solution}", miniExampleLatex: "2(x + 3) = 2x + 5 \\implies 6 = 5 \\implies \\text{No Solution}" },
    "U4.S4": { unit: 4, title: "Clearing fractions & decimals", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S4", "U2.S2", "U4.S3"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Multiply EVERY term—including standalone integers—by the LCD}", miniExampleLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 24 = 3x + 6" },
    "U4.S5": { unit: 4, title: "Literal equations & formulas", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U4.S1", "U4.S2"], contextKeys: ["( )", "/", "=", "y"], readinessDomain: "C", keyRuleLatex: "Ax + By = C \\implies y = \\frac{C - Ax}{B}", miniExampleLatex: "A = \\frac{1}{2}bh \\implies h = \\frac{2A}{b}" },
    "U4.S6": { unit: 4, title: "Linear equation modeling", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U3.S5", "U4.S2"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Total} = \\text{Flat Fee} + (\\text{Rate})(\\text{Units})", miniExampleLatex: "45 + 12m = 20 + 17m \\implies m = 5" },

    "U5.S1": { unit: 5, title: "Inequality notation & number-line graphs", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S1"], contextKeys: ["<", "≤", ">", "≥"], readinessDomain: "C", keyRuleLatex: "a \\ge x \\iff x \\le a \\text{ (always read from the variable)}", miniExampleLatex: "-4 \\ge x \\iff x \\le -4" },
    "U5.S2": { unit: 5, title: "1- & 2-step inequalities with sign-flip", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S3", "U4.S1"], contextKeys: ["<", "≤", ">", "≥"], readinessDomain: "C", keyRuleLatex: "\\text{Flip symbol ONLY when multiplying or dividing by a negative}", miniExampleLatex: "-4x \\le 20 \\implies x \\ge -5;\\; 4x \\le -20 \\implies x \\le -5" },
    "U5.S3": { unit: 5, title: "Multi-step inequalities & variables on both sides", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U3.S3", "U4.S3", "U5.S2"], contextKeys: ["<", "≤", ">", "≥"], readinessDomain: "C", keyRuleLatex: "\\text{Simplify both sides, collect }x\\text{, flip only if dividing by negative}", miniExampleLatex: "3 - 2(x + 1) > 7 \\implies -2x > 6 \\implies x < -3" },
    "U5.S4": { unit: 5, title: "Compound inequalities (AND / OR)", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U5.S2", "U5.S3"], contextKeys: ["<", "≤", ">", "≥"], readinessDomain: "C", keyRuleLatex: "\\text{Apply every step to ALL 3 parts; flip BOTH signs if dividing by negative}", miniExampleLatex: "-4 < -2x \\le 6 \\implies -3 \\le x < 2" },
    "U5.S5": { unit: 5, title: "Inequality boundary phrasing", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U5.S1"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{at most }(\\le),\\; \\text{at least }(\\ge),\\; \\text{exceeds }(>)", miniExampleLatex: "\\text{``at most 1200''} \\implies w \\le 1200" },

    "U6.S1": { unit: 6, title: "Unit rates & proportional tables", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S1", "U2.S3"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Proportional} \\iff \\frac{y}{x} = k \\text{ is constant for every row}", miniExampleLatex: "\\frac{12}{3} = 4,\\; \\frac{20}{5} = 4 \\implies k = 4" },
    "U6.S2": { unit: 6, title: "Algebraic proportions", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U3.S3", "U4.S2"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\frac{x + a}{b} = \\frac{c}{d} \\implies d(x + a) = bc", miniExampleLatex: "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2(x + 3) = 20 \\implies x = 7" },
    "U6.S3": { unit: 6, title: "Dimensional analysis / unit conversion", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S3"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Place the unit to cancel diagonally opposite (top vs. bottom)}", miniExampleLatex: "60\\text{ ft/min} \\cdot \\frac{1\\text{ yd}}{3\\text{ ft}} = 20\\text{ yd/min}" },
    "U6.S4": { unit: 6, title: "Mental-math percent equation", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U2.S5", "U4.S1"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\text{Part} = \\text{Rate} \\times \\text{Whole}", miniExampleLatex: "25\\% \\text{ of } 80 = \\frac{1}{4}(80) = 20" },
    "U6.S5": { unit: 6, title: "Percent increase/decrease & reverse-percent", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U6.S4", "U4.S1"], contextKeys: [], readinessDomain: "C", keyRuleLatex: "\\%\\Delta = \\frac{|\\text{new}-\\text{old}|}{\\text{old}};\\; (1 \\pm r)P = \\text{Final}", miniExampleLatex: "0.80P = 80 \\implies P = 100" },

    "U7.S1": { unit: 7, title: "Product, quotient & power-of-power rules", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S4"], contextKeys: ["x", "y", "^", "( )"], readinessDomain: "D", keyRuleLatex: "x^a \\cdot x^b = x^{a+b},\\; (x^a)^b = x^{ab},\\; (cx^a)^b = c^b x^{ab}", miniExampleLatex: "(-3x^2)^3 = -27x^6" },
    "U7.S2": { unit: 7, title: "Zero & negative exponents", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S4", "U7.S1"], contextKeys: ["x", "y", "^", "( )"], readinessDomain: "D", keyRuleLatex: "a^0 = 1,\\; a^{-n} = \\frac{1}{a^n} \\; (a \\neq 0)", miniExampleLatex: "5x^0 = 5,\\; 2^{-3} = \\frac{1}{8}" },
    "U7.S3": { unit: 7, title: "Perfect squares, cubes & bounding roots", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S1"], contextKeys: [], readinessDomain: "D", keyRuleLatex: "k^2 < n < (k+1)^2 \\implies k < \\sqrt{n} < k+1", miniExampleLatex: "49 < 54 < 64 \\implies 7 < \\sqrt{54} < 8" },
    "U7.S4": { unit: 7, title: "Simplifying square roots (exact radicals)", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U0.S3", "U7.S3"], contextKeys: ["√", "^", "/", "−"], readinessDomain: "D", keyRuleLatex: "\\sqrt{k^2 \\cdot m} = k\\sqrt{m} \\text{ (extract largest square)}", miniExampleLatex: "\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}" },
    "U7.S5": { unit: 7, title: "Scientific notation convert, multiply & divide", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U7.S1", "U7.S2"], contextKeys: ["×10^", ".", "−", "^"], readinessDomain: "D", keyRuleLatex: "a \\times 10^k \\text{ with } 1 \\le |a| < 10", miniExampleLatex: "20 \\times 10^8 = 2 \\times 10^9" },

    "U8.S1": { unit: 8, title: "Coordinate plane, quadrants & testing solutions", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S2", "U3.S1"], contextKeys: ["(", ",", ")", "−"], readinessDomain: "D", keyRuleLatex: "(x, y): x \\text{ moves left/right},\\; y \\text{ moves up/down}", miniExampleLatex: "(0, -4) \\text{ lies on the } y\\text{-axis}" },
    "U8.S2": { unit: 8, title: "Slope from two points & graphs", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U1.S2", "U1.S3", "U2.S1"], contextKeys: ["Undefined", "−", "/", "0"], readinessDomain: "D", keyRuleLatex: "m = \\frac{y_2 - y_1}{x_2 - x_1}", miniExampleLatex: "m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = \\frac{3}{2}" },
    "U8.S3": { unit: 8, title: "x- & y-intercepts and tables of values", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U4.S1", "U8.S1"], contextKeys: ["(", ",", ")", "−"], readinessDomain: "D", keyRuleLatex: "x\\text{-int: set } y=0;\\; y\\text{-int: set } x=0", miniExampleLatex: "3x - 2y = 12 \\implies (4, 0) \\text{ and } (0, -6)" },
    "U8.S4": { unit: 8, title: "Graphing y = mx + b & rearranging Ax + By = C", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U4.S5", "U8.S2"], contextKeys: ["y", "=", "x", "/"], readinessDomain: "D", keyRuleLatex: "y = mx + b;\\; y = c \\text{ (horiz.)},\\; x = c \\text{ (vert.)}", miniExampleLatex: "2x + 3y = 12 \\implies y = -\\frac{2}{3}x + 4" },
    "U8.S5": { unit: 8, title: "Writing y = mx + b from graph, table, or m & b", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U8.S2", "U8.S4"], contextKeys: ["y", "=", "x", "/"], readinessDomain: "D", keyRuleLatex: "m = \\frac{\\Delta y}{\\Delta x} \\text{ (always divide by } \\Delta x\\text{)}", miniExampleLatex: "(0, 3),(2, 9) \\implies m = \\frac{6}{2} = 3,\\; y = 3x + 3" },
    "U8.S6": { unit: 8, title: "Interpreting slope (m) & y-intercept (b) in context", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U8.S4", "U8.S5"], contextKeys: [], readinessDomain: "D", keyRuleLatex: "m = \\text{rate per unit (with sign)};\\; b = \\text{starting value at } t = 0", miniExampleLatex: "V = 500 - 15t: \\text{ starts at } 500,\\; \\text{drains } 15/\\text{min}" },

    "U9.S1": { unit: 9, title: "Angle pairs & triangle angle sum", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: false, refreshers: ["U4.S2", "U4.S3"], contextKeys: [], readinessDomain: "E", keyRuleLatex: "\\text{Comp: } 90^\\circ,\\; \\text{Supp/Tri: } 180^\\circ,\\; \\text{Vert: equal}", miniExampleLatex: "(2x + 10) + (3x + 20) = 180 \\implies x = 30" },
    "U9.S2": { unit: 9, title: "Perimeter, area & circumference (exact in π)", mobileMode: "keypad", hasPiKey: true, allowCalcDesktop: false, refreshers: ["U4.S5", "U7.S3"], contextKeys: ["π", "/", "^", "−"], readinessDomain: "E", keyRuleLatex: "r = \\frac{d}{2};\\; A = \\pi r^2,\\; C = 2\\pi r,\\; A_{\\triangle} = \\frac{1}{2}bh", miniExampleLatex: "d = 10 \\implies r = 5 \\implies A = 25\\pi" },
    "U9.S3": { unit: 9, title: "Volume of prisms & cylinders (exact in π)", mobileMode: "keypad", hasPiKey: true, allowCalcDesktop: false, refreshers: ["U4.S5", "U9.S2"], contextKeys: ["π", "/", "^", "−"], readinessDomain: "E", keyRuleLatex: "V_{\\text{prism}} = lwh,\\; V_{\\text{cyl}} = \\pi r^2 h", miniExampleLatex: "r = 3, h = 5 \\implies V = 45\\pi" },
    "U9.S4": { unit: 9, title: "Pythagorean theorem (triples, exact radicals, decimal)", mobileMode: "choice4", hasPiKey: false, allowCalcDesktop: true, refreshers: ["U7.S3", "U7.S4"], contextKeys: ["√", "^", "/", "−"], readinessDomain: "E", keyRuleLatex: "a^2 + b^2 = c^2 \\text{ (}c \\text{ is always opposite the } 90^\\circ \\text{ angle)}", miniExampleLatex: "a = 5, c = 13 \\implies b = \\sqrt{13^2 - 5^2} = 12" },
    "U9.S5": { unit: 9, title: "Mean, median, mode, range & missing value", mobileMode: "keypad", hasPiKey: false, allowCalcDesktop: true, refreshers: ["U4.S1", "U2.S5"], contextKeys: [], readinessDomain: "E", keyRuleLatex: "\\text{Sort first for median; } \\text{mean} = \\frac{\\sum x_i}{n}", miniExampleLatex: "\\{14, 5, 22, 8, 11\\} \\to \\{5, 8, 11, 14, 22\\} \\implies \\text{med} = 11" }
  };

  function getRefresher(skillId) {
    const meta = SKILLS[skillId];
    if (!meta) return { targetSkill: skillId, prereqs: [] };
    return {
      targetSkill: skillId,
      prereqs: meta.refreshers.map((id) => {
        const p = SKILLS[id];
        return {
          skillId: id,
          title: p.title,
          keyRuleLatex: p.keyRuleLatex,
          miniExampleLatex: p.miniExampleLatex
        };
      })
    };
  }

  // =========================================================================
  // 6. SHARED FORMATTING & PROBLEM-BUILDING HELPERS
  // =========================================================================

  function fmtSignedNum(n) {
    return n < 0 ? `(${n})` : String(n);
  }

  function fmtLinearLatex(a, b, v = "x") {
    const e = new LinearExpr(a === 0 ? new Map() : new Map([[v, Fraction.from(a)]]), Fraction.from(b));
    return e.toLatex();
  }

  function fmtLinearCanon(a, b, v = "x") {
    const e = new LinearExpr(a === 0 ? new Map() : new Map([[v, Fraction.from(a)]]), Fraction.from(b));
    return e.toCanonical();
  }

  function buildChoices(rng, correctObj, distractorObjs) {
    // Deduplicate choices by latex/label so no two tiles are ever identical
    const seen = new Set();
    const list = [];
    const addUnique = (obj, isCorrect) => {
      const key = String(obj.latex || obj.label).replace(/\s+/g, "");
      if (seen.has(key)) return false;
      seen.add(key);
      list.push({
        id: "",
        label: obj.label,
        latex: obj.latex,
        isCorrect,
        misconceptionTag: isCorrect ? null : obj.misconceptionTag || "general_error",
        feedback: isCorrect ? "Correct!" : obj.feedback || "Not quite—check your setup."
      });
      return true;
    };
    addUnique(correctObj, true);
    for (const d of distractorObjs) {
      if (list.length >= 4) break;
      addUnique(d, false);
    }
    const shuffled = rng.shuffle(list);
    const ids = ["A", "B", "C", "D"];
    shuffled.forEach((c, idx) => {
      c.id = ids[idx];
    });
    return shuffled;
  }

  const DIGIT_SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };

  function cleanPlainMath(str) {
    if (typeof str !== "string" || !str) return "";
    let out = str
      .replace(/^Hint 1 \(First Move\):/, "Hint 1:")
      .replace(/^Hint 2 \(Halfway Checkpoint\):/, "Hint 2:")
      .replace(/\\text\{([^{}]*)\}/g, "$1")
      .replace(/\\left\(/g, "(")
      .replace(/\\right\)/g, ")")
      .replace(/\\times/g, "×")
      .replace(/\\cdot/g, "·")
      .replace(/\\div/g, "÷")
      .replace(/\\le\b/g, "≤")
      .replace(/\\ge\b/g, "≥")
      .replace(/\\neq\b/g, "≠")
      .replace(/\\pm\b/g, "±")
      .replace(/\\pi\b/g, "π")
      .replace(/\\implies\b/g, "→")
      .replace(/\\to\b/g, "→")
      .replace(/\\approx\b/g, "≈")
      .replace(/\\quad|\\;/g, " ");

    // Convert ^{n} exponents to clean Unicode superscripts BEFORE \frac so denominators have no nested braces
    out = out.replace(/\^\{([0-9-]+)\}/g, (_, exp) =>
      Array.from(exp).map((ch) => DIGIT_SUP[ch] || ch).join("")
    );
    out = out.replace(/\^\{([^{}]+)\}/g, "^($1)");

    // Convert \frac{a}{b} (iteratively for any nesting)
    for (let i = 0; i < 3; i++) {
      out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, num, den) => {
        const simpleNum = /^-?[a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/.test(num.trim());
        const simpleDen = /^-?[a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/.test(den.trim());
        return `${simpleNum ? num.trim() : "(" + num.trim() + ")"}/${simpleDen ? den.trim() : "(" + den.trim() + ")"}`;
      });
    }

    // Convert \sqrt{x}
    out = out.replace(/\\sqrt\{([^{}]+)\}/g, (_, inner) => {
      return /^[a-zA-Z0-9]+$/.test(inner.trim()) ? `√${inner.trim()}` : `√(${inner.trim()})`;
    });
    return out;
  }

  function makeProblem(skillId, seed, mode, variant, spec) {
    const meta = SKILLS[skillId];
    const choices = spec.choices || null;
    let answer = spec.answer;
    if (spec.inputType === "choice4" && choices) {
      const correctChoice = choices.find((c) => c.isCorrect);
      answer = {
        type: "choice4",
        canonical: correctChoice.id,
        latex: correctChoice.latex,
        variables: (spec.answer && spec.answer.variables) || [],
        meta: (spec.answer && spec.answer.meta) || {}
      };
    }
    return {
      id: `${skillId}:${seed}`,
      skill: skillId,
      unit: meta.unit,
      seed,
      mode,
      variant: variant || "standard",
      allowCalculator: Boolean(spec.allowCalculator),
      hasPiKey: spec.hasPiKey !== undefined ? Boolean(spec.hasPiKey) : meta.hasPiKey,
      embedGrid: Boolean(spec.embedGrid),
      inputType: spec.inputType || answer.type,
      promptText: cleanPlainMath(spec.promptText),
      promptLatex: spec.promptLatex,
      svgData: spec.svgData || null,
      answer,
      hints: (spec.hints || []).map(cleanPlainMath),
      steps: (spec.steps || []).map((st) => ({ latex: st.latex, annotation: cleanPlainMath(st.annotation) })),
      misconceptions: (spec.misconceptions || []).map((m) => ({ ...m, feedback: cleanPlainMath(m.feedback) })),
      choices: choices ? choices.map((c) => ({ ...c, feedback: cleanPlainMath(c.feedback) })) : null,
      wordScaffold: spec.wordScaffold || null,
      proofCheck: spec.proofCheck || null,
      brokenIndex: spec.brokenIndex !== undefined ? spec.brokenIndex : null,
      readinessDomain: meta.readinessDomain
    };
  }

  // =========================================================================
  // 7. ALL 51 SUB-SKILL GENERATORS (Units 0–9)
  // =========================================================================

  const GENERATORS = {};

  // ---- UNIT 0: Fluency Skill Check ----

  GENERATORS["U0.S1"] = function (rng, seed, mode, variant) {
    const cluster = [6, 7, 8, 9, 12];
    const others = [2, 3, 4, 5, 11];
    const a = rng.next() < 0.7 ? rng.pick(cluster) : rng.pick(others);
    const b = rng.next() < 0.7 ? rng.pick(cluster) : rng.pick(others);
    const prod = a * b;
    const isDiv = rng.next() < 0.45;

    if (isDiv) {
      return makeProblem("U0.S1", seed, mode, variant || "div_fact", {
        promptText: "Compute the exact quotient:",
        promptLatex: `${prod} \\div ${a}`,
        answer: { type: "numeric", canonical: String(b), latex: String(b), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Ask yourself: ${a} times what number equals ${prod}?`,
          `Hint 2 (Halfway Checkpoint): Since ${a} \\cdot ${b} = ${prod}, the quotient is ${b}.`
        ],
        steps: [
          { latex: `${prod} \\div ${a}`, annotation: `Find the missing factor that multiplies with ${a} to give ${prod}.` },
          { latex: `${b}`, annotation: `Because ${a} \\cdot ${b} = ${prod}, we get ${b}.` }
        ],
        misconceptions: [
          { tag: "operation_swap", match: String(prod - a), feedback: "This is division, not subtraction." },
          { tag: "fact_cluster_miss", match: String(b + 1), feedback: `Check your multiplication fact: ${a} × ${b + 1} = ${a * (b + 1)}, not ${prod}.` },
          { tag: "fact_cluster_miss", match: String(b - 1), feedback: `Check your multiplication fact: ${a} × ${b - 1} = ${a * (b - 1)}, not ${prod}.` }
        ]
      });
    }

    return makeProblem("U0.S1", seed, mode, variant || "mul_fact", {
      promptText: "Compute the exact product:",
      promptLatex: `${a} \\times ${b}`,
      answer: { type: "numeric", canonical: String(prod), latex: String(prod), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Break one factor into an easier pair (for example, ${a} \\times ${b} = ${a} \\times ${b - 1} + ${a}).`,
        `Hint 2 (Halfway Checkpoint): ${a} \\times ${b - 1} = ${a * (b - 1)}; add one more ${a}.`
      ],
      steps: [
        { latex: `${a} \\times ${b}`, annotation: `Multiply ${a} and ${b}.` },
        { latex: `${prod}`, annotation: `Exact product is ${prod}.` }
      ],
      misconceptions: [
        { tag: "operation_swap", match: String(a + b), feedback: "Multiply the two numbers instead of adding them." },
        { tag: "fact_cluster_miss", match: String(prod + a), feedback: `Off by one group of ${a}: ${a} × ${b} = ${prod}.` },
        { tag: "fact_cluster_miss", match: String(prod - a), feedback: `Off by one group of ${a}: ${a} × ${b} = ${prod}.` }
      ]
    });
  };

  GENERATORS["U0.S2"] = function (rng, seed, mode, variant) {
    const sneakyComposites = [51, 57, 87, 91];
    const truePrimes = [53, 59, 67, 71];
    const roll = rng.next();
    let n;
    if (roll < 0.25) n = rng.pick(sneakyComposites);
    else if (roll < 0.4) n = rng.pick(truePrimes);
    else n = rng.int(18, 120);

    const divisors = [2, 3, 5, 9, 10].filter((d) => n % d === 0);
    const canon = divisors.length ? divisors.join(", ") : "none";
    const ansLatex = divisors.length ? `\\{${divisors.join(", ")}\\}` : "\\text{None}";
    const digitSum = String(n).split("").reduce((s, ch) => s + Number(ch), 0);

    return makeProblem("U0.S2", seed, mode, variant || "divisibility", {
      inputType: "multi_select",
      promptText: "Select all numbers from {2, 3, 5, 9, 10} that evenly divide this integer (or enter none):",
      promptLatex: `${n}`,
      answer: { type: "multi_select", canonical: canon, latex: ansLatex, variables: [], meta: { targetNumber: n } },
      hints: [
        `Hint 1 (First Move): Check the last digit for 2, 5, and 10; sum the digits (${digitSum}) to test 3 and 9.`,
        `Hint 2 (Halfway Checkpoint): The digit sum of ${n} is ${digitSum} (${digitSum % 3 === 0 ? "divisible by 3" : "not divisible by 3"}).`
      ],
      steps: [
        { latex: `${n}`, annotation: `Last digit is ${n % 10}; digit sum is ${digitSum}.` },
        { latex: ansLatex, annotation: divisors.length ? `${n} is divisible by ${divisors.join(", ")}.` : `None of {2, 3, 5, 9, 10} divide ${n}.` }
      ],
      misconceptions: [
        { tag: "fake_prime", match: "none", feedback: `Careful: ${n} has digit sum ${digitSum}, so check divisibility by 3.` }
      ]
    });
  };

  GENERATORS["U0.S3"] = function (rng, seed, mode, variant) {
    // Composites 12-144 built strictly from primes {2, 3, 5, 7, 11}, >=2 distinct primes or exp >= 3
    const validComposites = [];
    for (let n = 12; n <= 144; n++) {
      let tmp = n;
      const counts = {};
      for (const p of [2, 3, 5, 7, 11]) {
        while (tmp % p === 0) {
          counts[p] = (counts[p] || 0) + 1;
          tmp /= p;
        }
      }
      if (tmp === 1) {
        const distinct = Object.keys(counts).length;
        const maxExp = Math.max(...Object.values(counts));
        if (distinct >= 2 || maxExp >= 3) {
          validComposites.push({ n, counts });
        }
      }
    }
    const chosen = rng.pick(validComposites);
    const primes = Object.keys(chosen.counts).map(Number).sort((a, b) => a - b);
    const canon = primes.map((p) => (chosen.counts[p] === 1 ? `${p}` : `${p}^${chosen.counts[p]}`)).join(" * ");
    const latex = primes.map((p) => (chosen.counts[p] === 1 ? `${p}` : `${p}^{${chosen.counts[p]}}`)).join(" \\cdot ");
    const firstP = primes[0];

    return makeProblem("U0.S3", seed, mode, variant || "prime_fact", {
      inputType: "prime_factorization",
      promptText: "Write the prime factorization using exponents:",
      promptLatex: `${chosen.n}`,
      answer: {
        type: "prime_factorization",
        canonical: canon,
        latex,
        variables: [],
        meta: { targetNumber: chosen.n }
      },
      hints: [
        `Hint 1 (First Move): Start by dividing ${chosen.n} by its smallest prime factor, ${firstP}.`,
        `Hint 2 (Halfway Checkpoint): ${chosen.n} = ${firstP} \\cdot ${chosen.n / firstP}. Keep splitting every composite factor until only primes remain.`
      ],
      steps: [
        { latex: `${chosen.n} = ${firstP} \\cdot ${chosen.n / firstP}`, annotation: `Pull out prime factor ${firstP}.` },
        { latex: `${chosen.n} = ${latex}`, annotation: "Combine repeated prime factors with exponents." }
      ],
      misconceptions: [
        { tag: "composite_leaf_unsplit", match: `${firstP} * ${chosen.n / firstP}`, feedback: "Keep splitting composite factors until every base is prime." }
      ]
    });
  };

  GENERATORS["U0.S4"] = function (rng, seed, mode, variant) {
    const wantGcf = variant === "gcf" ? true : variant === "lcm" ? false : rng.next() < 0.5;
    const requireNonTrivial = rng.next() < 0.75;

    const pair = sampleWithGuard(
      100,
      () => {
        const g = rng.int(2, 12);
        const m1 = rng.int(2, Math.floor(72 / g));
        const m2 = rng.int(2, Math.floor(72 / g));
        if (m1 === m2) return null;
        if (gcd(m1, m2) !== 1) return null;
        const a = g * m1;
        const b = g * m2;
        if (a < 6 || b < 6 || a > 72 || b > 72) return null;
        if (requireNonTrivial && (g === 1 || g === Math.min(a, b))) return null;
        const L = lcm(a, b);
        if (g === L) return null;
        return { a, b, g, L };
      },
      () => ({ a: 18, b: 24, g: 6, L: 72 })
    );

    const ans = wantGcf ? pair.g : pair.L;
    const other = wantGcf ? pair.L : pair.g;

    return makeProblem("U0.S4", seed, mode, wantGcf ? "gcf" : "lcm", {
      promptText: wantGcf
        ? "Find the Greatest Common Factor (GCF — largest number that divides both):"
        : "Find the Least Common Multiple (LCM — smallest positive number both divide into):",
      promptLatex: wantGcf ? `\\text{GCF}(${pair.a},\\; ${pair.b})` : `\\text{LCM}(${pair.a},\\; ${pair.b})`,
      answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
      hints: [
        wantGcf
          ? `Hint 1 (First Move): List the factors of ${pair.a} and ${pair.b}, or compare their prime factorizations.`
          : `Hint 1 (First Move): Find the shared GCF (${pair.g}) or list multiples of ${Math.max(pair.a, pair.b)} until ${Math.min(pair.a, pair.b)} divides evenly.`,
        wantGcf
          ? `Hint 2 (Halfway Checkpoint): Both ${pair.a} and ${pair.b} divide cleanly by ${pair.g}, leaving coprime quotients ${pair.a / pair.g} and ${pair.b / pair.g}.`
          : `Hint 2 (Halfway Checkpoint): Use \\text{LCM}(a,b) = \\frac{a \\cdot b}{\\text{GCF}(a,b)} = \\frac{${pair.a} \\cdot ${pair.b}}{${pair.g}}.`
      ],
      steps: [
        { latex: `${pair.a} = ${pair.g} \\cdot ${pair.a / pair.g},\\; ${pair.b} = ${pair.g} \\cdot ${pair.b / pair.g}`, annotation: `Factor out the greatest common factor ${pair.g}.` },
        { latex: `${ans}`, annotation: wantGcf ? `GCF is ${pair.g}.` : `LCM = ${pair.g} · ${pair.a / pair.g} · ${pair.b / pair.g} = ${pair.L}.` }
      ],
      misconceptions: [
        {
          tag: "gcf_lcm_inversion",
          match: String(other),
          feedback: wantGcf
            ? `${other} is the LCM (multiple), not the GCF (divisor).`
            : `${other} is the GCF (divisor), not the LCM (multiple).`
        }
      ]
    });
  };

  // ---- UNIT 1: Signed Numbers & Order of Operations ----

  GENERATORS["U1.S1"] = function (rng, seed, mode, variant) {
    // Restored from 05 Section 2A: pair |-a| vs -|a| vs -(-a) on [-25, 25]
    const a = rng.int(2, 25);
    const kind = rng.pick(["abs_neg", "neg_abs_neg", "neg_abs_pos", "double_neg"]);
    let promptLatex, ans, steps, misc;

    if (kind === "abs_neg") {
      promptLatex = `|-${a}|`;
      ans = a;
      steps = [
        { latex: `|-${a}|`, annotation: "Absolute value measures distance from 0, which is never negative." },
        { latex: `${a}`, annotation: `Distance from 0 to -${a} is ${a}.` }
      ];
      misc = [{ tag: "abs_always_neg", match: String(-a), feedback: "Absolute value is always non-negative (distance from 0)." }];
    } else if (kind === "neg_abs_neg") {
      promptLatex = `-|-${a}|`;
      ans = -a;
      steps = [
        { latex: `-|-${a}|`, annotation: "Evaluate inside the absolute value bars first." },
        { latex: `-(${a}) = ${-a}`, annotation: "Then apply the negative sign outside the bars." }
      ];
      misc = [{ tag: "abs_as_opposite", match: String(a), feedback: "The negative sign outside the bars applies AFTER taking the absolute value." }];
    } else if (kind === "neg_abs_pos") {
      promptLatex = `-|${a}|`;
      ans = -a;
      steps = [
        { latex: `-|${a}|`, annotation: `Evaluate |${a}| = ${a} first.` },
        { latex: `${-a}`, annotation: "Apply the leading minus sign." }
      ];
      misc = [{ tag: "abs_as_opposite", match: String(a), feedback: "The minus sign is outside the absolute value bars, so the final result is negative." }];
    } else {
      promptLatex = `-(-${a})`;
      ans = a;
      steps = [
        { latex: `-(-${a})`, annotation: "The opposite of a negative number is positive." },
        { latex: `${a}`, annotation: `Result is ${a}.` }
      ];
      misc = [{ tag: "abs_always_neg", match: String(-a), feedback: "Taking the opposite of a negative number gives a positive number." }];
    }

    return makeProblem("U1.S1", seed, mode, variant || kind, {
      promptText: "Evaluate the expression:",
      promptLatex,
      answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Evaluate anything inside absolute value bars or parentheses before applying an outside minus sign.",
        `Hint 2 (Halfway Checkpoint): Remember |-a| = a, while -|a| = -a.`
      ],
      steps,
      misconceptions: misc
    });
  };

  GENERATORS["U1.S2"] = function (rng, seed, mode, variant) {
    const kind = rng.weightedPick([
      { value: "neg_minus_pos", weight: 30 },
      { value: "sub_neg", weight: 30 },
      { value: "chain", weight: 40 }
    ]);

    if (kind === "neg_minus_pos") {
      const a = rng.int(2, 20);
      const b = rng.int(2, 20);
      const ans = -a - b;
      return makeProblem("U1.S2", seed, mode, variant || kind, {
        promptText: "Evaluate:",
        promptLatex: `-${a} - ${b}`,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Rewrite subtraction as adding the opposite: -${a} + (-${b}).`,
          `Hint 2 (Halfway Checkpoint): Both numbers are negative, so add their magnitudes (${a} + ${b}) and keep the negative sign.`
        ],
        steps: [
          { latex: `-${a} - ${b} = -${a} + (-${b})`, annotation: "Rewrite subtraction as adding a negative." },
          { latex: `${ans}`, annotation: "Combine two negative vectors moving further left." }
        ],
        misconceptions: [
          { tag: "double_neg_add_trap", match: String(a + b), feedback: "Two negatives make a positive only when multiplying/dividing, not when adding two negatives!" },
          { tag: "sub_neg_sign_miss", match: String(Math.abs(a - b)), feedback: "Both terms are negative, so their magnitudes add rather than cancel." }
        ]
      });
    }

    if (kind === "sub_neg") {
      const a = rng.nonZeroInt(-18, 18);
      const b = rng.int(2, 18);
      const ans = a + b;
      return makeProblem("U1.S2", seed, mode, variant || kind, {
        promptText: "Evaluate:",
        promptLatex: `${a} - (-${b})`,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Subtracting a negative flips direction to addition: ${a} + ${b}.`,
          `Hint 2 (Halfway Checkpoint): Compute ${a} + ${b}.`
        ],
        steps: [
          { latex: `${a} - (-${b}) = ${a} + ${b}`, annotation: "Subtracting a negative is equivalent to adding its opposite." },
          { latex: `${ans}`, annotation: `Sum is ${ans}.` }
        ],
        misconceptions: [
          { tag: "sub_neg_sign_miss", match: String(a - b), feedback: "Subtracting a negative adds the positive value: a - (-b) = a + b." }
        ]
      });
    }

    // 3-4 term chain
    const a = rng.nonZeroInt(-15, 12);
    const b = rng.int(2, 12);
    const c = rng.int(2, 15);
    const d = rng.int(2, 10);
    const ans = a - b + c + d;
    return makeProblem("U1.S2", seed, mode, variant || "chain", {
      promptText: "Evaluate from left to right:",
      promptLatex: `${a} - ${b} + ${c} - (-${d})`,
      answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Rewrite -(-${d}) as + ${d}, then evaluate strictly left to right.`,
        `Hint 2 (Halfway Checkpoint): ${a} - ${b} = ${a - b}; next add ${c} to get ${a - b + c}.`
      ],
      steps: [
        { latex: `${a} - ${b} + ${c} + ${d}`, annotation: `Rewrite -(-${d}) as + ${d}.` },
        { latex: `${a - b} + ${c} + ${d}`, annotation: `Compute ${a} - ${b} = ${a - b}.` },
        { latex: `${ans}`, annotation: `Finish adding left to right to get ${ans}.` }
      ],
      misconceptions: [
        { tag: "sub_neg_sign_miss", match: String(a - b + c - d), feedback: `Remember that -(-${d}) becomes + ${d}, not - ${d}.` }
      ]
    });
  };

  GENERATORS["U1.S3"] = function (rng, seed, mode, variant) {
    const kind = rng.weightedPick([
      { value: "mul", weight: 35 },
      { value: "div", weight: 35 },
      { value: "zero_num", weight: 15 },
      { value: "zero_den", weight: 15 }
    ]);

    if (kind === "zero_num") {
      const k = rng.nonZeroInt(-12, 12);
      return makeProblem("U1.S3", seed, mode, variant || kind, {
        inputType: "undefined_or_numeric",
        promptText: "Evaluate (or enter Undefined):",
        promptLatex: `0 \\div ${fmtSignedNum(k)}`,
        answer: { type: "undefined_or_numeric", canonical: "0", latex: "0", variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Zero divided by any nonzero number asks: what times k equals 0?",
          `Hint 2 (Halfway Checkpoint): Since ${k} \\cdot 0 = 0, the quotient is 0.`
        ],
        steps: [
          { latex: `0 \\div ${fmtSignedNum(k)} = 0`, annotation: "Zero in the numerator (with nonzero denominator) always equals 0." }
        ],
        misconceptions: [
          { tag: "zero_div_swap", match: "undefined", feedback: "0 divided by a nonzero number is 0. Dividing BY 0 is undefined." }
        ]
      });
    }

    if (kind === "zero_den") {
      const k = rng.nonZeroInt(-12, 12);
      return makeProblem("U1.S3", seed, mode, variant || kind, {
        inputType: "undefined_or_numeric",
        promptText: "Evaluate (or enter Undefined):",
        promptLatex: `${fmtSignedNum(k)} \\div 0`,
        answer: { type: "undefined_or_numeric", canonical: "UNDEFINED", latex: "\\text{Undefined}", variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Ask: is there any number q such that 0 · q equals a nonzero number?",
          "Hint 2 (Halfway Checkpoint): No number multiplied by 0 gives a nonzero result, so division by 0 is Undefined."
        ],
        steps: [
          { latex: `${fmtSignedNum(k)} \\div 0 = \\text{Undefined}`, annotation: "Division by zero is always undefined." }
        ],
        misconceptions: [
          { tag: "zero_div_swap", match: "0", feedback: "You cannot divide by 0—the result is Undefined, not 0." }
        ]
      });
    }

    const a = rng.nonZeroInt(-12, 12);
    const b = rng.nonZeroInt(-12, 12);
    if (kind === "mul") {
      const ans = a * b;
      return makeProblem("U1.S3", seed, mode, variant || kind, {
        inputType: "undefined_or_numeric",
        promptText: "Compute the exact product:",
        promptLatex: `${fmtSignedNum(a)} \\cdot ${fmtSignedNum(b)}`,
        answer: { type: "undefined_or_numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Same signs give a positive product; opposite signs give a negative product.",
          `Hint 2 (Halfway Checkpoint): Magnitude is ${Math.abs(a)} \\cdot ${Math.abs(b)} = ${Math.abs(ans)}.`
        ],
        steps: [
          { latex: `${fmtSignedNum(a)} \\cdot ${fmtSignedNum(b)} = ${ans}`, annotation: "Multiply magnitudes and apply the sign rule." }
        ],
        misconceptions: [
          { tag: "sign_product_err", match: String(-ans), feedback: "Check the sign rule: same signs → positive, opposite signs → negative." }
        ]
      });
    }

    const dividend = a * b;
    return makeProblem("U1.S3", seed, mode, variant || "div", {
      inputType: "undefined_or_numeric",
      promptText: "Compute the exact quotient:",
      promptLatex: `${dividend} \\div ${fmtSignedNum(a)}`,
      answer: { type: "undefined_or_numeric", canonical: String(b), latex: String(b), variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Same signs yield a positive quotient; opposite signs yield a negative quotient.",
        `Hint 2 (Halfway Checkpoint): |${dividend}| \\div |${a}| = ${Math.abs(b)}.`
      ],
      steps: [
        { latex: `${dividend} \\div ${fmtSignedNum(a)} = ${b}`, annotation: "Divide magnitudes and apply the sign rule." }
      ],
      misconceptions: [
        { tag: "sign_product_err", match: String(-b), feedback: "Check the sign of your quotient." }
      ]
    });
  };

  GENERATORS["U1.S4"] = function (rng, seed, mode, variant) {
    const a = rng.int(2, 6);
    const n = rng.next() < 0.7 ? rng.pick([2, 4]) : 3;
    const base = a > 4 && n === 4 ? rng.int(2, 3) : a;
    const kind = rng.pick(["neg_bare", "neg_paren", "neg_neg_paren"]);
    const mag = Math.pow(base, n);
    let promptLatex, ans, steps, misc;

    if (kind === "neg_bare") {
      promptLatex = `-${base}^{${n}}`;
      ans = -mag;
      steps = [
        { latex: `-${base}^{${n}} = -(${base}^{${n}})`, annotation: `Exponent ${n} applies only to ${base}, not the leading minus sign.` },
        { latex: `-${mag}`, annotation: `Evaluate ${base}^${n} = ${mag}, then negate.` }
      ];
      misc = [
        { tag: "neg_base_paren_trap", match: String(mag), feedback: `Without parentheses, -${base}^${n} means -(${base}^${n}) = -${mag}.` },
        { tag: "base_times_exponent", match: String(-base * n), feedback: `Exponents mean repeated multiplication, not ${base} × ${n}.` }
      ];
    } else if (kind === "neg_paren") {
      promptLatex = `(-${base})^{${n}}`;
      ans = n % 2 === 0 ? mag : -mag;
      steps = [
        { latex: `(-${base})^{${n}}`, annotation: `Parentheses include the minus sign in the base (-${base}).` },
        { latex: `${ans}`, annotation: n % 2 === 0 ? "Even power of a negative base is positive." : "Odd power of a negative base is negative." }
      ];
      misc = [
        { tag: "neg_base_paren_trap", match: String(-ans), feedback: n % 2 === 0 ? "An even power of a negative base inside parentheses is positive." : "An odd power of a negative base stays negative." },
        { tag: "base_times_exponent", match: String(-base * n), feedback: `Raise -${base} to the ${n}th power by repeated multiplication.` }
      ];
    } else {
      promptLatex = `-(-${base})^{${n}}`;
      const inner = n % 2 === 0 ? mag : -mag;
      ans = -inner;
      steps = [
        { latex: `-(-${base})^{${n}} = -(${inner})`, annotation: `First evaluate (-${base})^${n} = ${inner}.` },
        { latex: `${ans}`, annotation: "Then apply the outer negative sign." }
      ];
      misc = [
        { tag: "neg_base_paren_trap", match: String(inner), feedback: "Evaluate the power first, then apply the outer negative sign." }
      ];
    }

    return makeProblem("U1.S4", seed, mode, variant || kind, {
      promptText: "Evaluate carefully:",
      promptLatex,
      answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Check whether the negative sign is inside or outside the parentheses.",
        `Hint 2 (Halfway Checkpoint): ${base}^{${n}} = ${mag}; now apply the sign rule carefully.`
      ],
      steps,
      misconceptions: misc
    });
  };

  GENERATORS["U1.S5"] = function (rng, seed, mode, variant) {
    // Restored from 05 Section 2A: 3-4 op GEMS with negatives, nested brackets, |...|, fraction bars.
    // Exact integer intermediate & final divisions; forbid left-to-right coincidences.
    const kind = rng.pick(["frac_bar", "abs_gems", "paren_exp"]);

    if (kind === "frac_bar") {
      const tuple = sampleWithGuard(
        100,
        () => {
          const den = rng.nonZeroInt(-6, 6);
          if (Math.abs(den) < 2) return null;
          const q = rng.nonZeroInt(-7, 7);
          const numTarget = den * q;
          const b = rng.nonZeroInt(-12, 12);
          const a = numTarget - b;
          const c = rng.nonZeroInt(-9, 9);
          const ans = q + c;
          // Ensure no accidental zero or trivial
          if (a === 0 || b === 0) return null;
          return { a, b, den, q, c, ans };
        },
        () => ({ a: -14, b: 2, den: -3, q: 4, c: -5, ans: -1 })
      );
      const numLatex = tuple.b > 0 ? `${tuple.a} + ${tuple.b}` : `${tuple.a} - ${-tuple.b}`;
      const tailLatex = tuple.c > 0 ? ` + ${tuple.c}` : ` - ${-tuple.c}`;
      const promptLatex = `\\frac{${numLatex}}{${tuple.den}}${tailLatex}`;
      return makeProblem("U1.S5", seed, mode, variant || kind, {
        promptText: "Evaluate using order of operations (GEMS):",
        promptLatex,
        answer: { type: "numeric", canonical: String(tuple.ans), latex: String(tuple.ans), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Treat the fraction bar as an implied grouping symbol—simplify the entire numerator first.",
          `Hint 2 (Halfway Checkpoint): The numerator equals ${tuple.a + tuple.b}. Divide by ${tuple.den} before adding ${tuple.c}.`
        ],
        steps: [
          { latex: `\\frac{${tuple.a + tuple.b}}{${tuple.den}}${tailLatex}`, annotation: "Simplify the numerator grouped above the fraction bar." },
          { latex: `${tuple.q}${tailLatex}`, annotation: `Divide: (${tuple.a + tuple.b}) ÷ (${tuple.den}) = ${tuple.q}.` },
          { latex: `${tuple.ans}`, annotation: "Finish the addition/subtraction." }
        ],
        misconceptions: [
          { tag: "frac_bar_grouping_miss", match: String(tuple.a + Math.trunc(tuple.b / tuple.den) + tuple.c), feedback: "A fraction bar groups the entire numerator—combine the top before dividing." }
        ]
      });
    }

    if (kind === "abs_gems") {
      const tuple = sampleWithGuard(
        100,
        () => {
          const c = rng.nonZeroInt(-10, 10);
          const m = rng.int(2, 5);
          const x = rng.int(1, 9);
          const y = rng.int(x + 2, x + 11);
          const inner = x - y; // negative
          const ans = c - m * Math.abs(inner);
          const leftToRight = (c - m) * Math.abs(inner);
          if (leftToRight === ans) return null;
          return { c, m, x, y, inner, ans, leftToRight };
        },
        () => ({ c: 5, m: 3, x: 2, y: 7, inner: -5, ans: -10, leftToRight: 10 })
      );
      const promptLatex = `${tuple.c} - ${tuple.m}|${tuple.x} - ${tuple.y}|`;
      return makeProblem("U1.S5", seed, mode, variant || kind, {
        promptText: "Evaluate using order of operations (GEMS):",
        promptLatex,
        answer: { type: "numeric", canonical: String(tuple.ans), latex: String(tuple.ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Evaluate inside the absolute value bars first: |${tuple.x} - ${tuple.y}| = |${tuple.inner}|.`,
          `Hint 2 (Halfway Checkpoint): Multiply ${tuple.m} \\cdot ${Math.abs(tuple.inner)} = ${tuple.m * Math.abs(tuple.inner)} before subtracting from ${tuple.c}.`
        ],
        steps: [
          { latex: `${tuple.c} - ${tuple.m}|${tuple.inner}|`, annotation: `Subtract inside the absolute value bars: ${tuple.x} - ${tuple.y} = ${tuple.inner}.` },
          { latex: `${tuple.c} - ${tuple.m}(${Math.abs(tuple.inner)})`, annotation: `Take the absolute value: |${tuple.inner}| = ${Math.abs(tuple.inner)}.` },
          { latex: `${tuple.c} - ${tuple.m * Math.abs(tuple.inner)} = ${tuple.ans}`, annotation: "Multiply before subtracting." }
        ],
        misconceptions: [
          { tag: "left_to_right_gems", match: String(tuple.leftToRight), feedback: `Do not subtract ${tuple.c} - ${tuple.m} first—multiplication happens before subtraction.` }
        ]
      });
    }

    // Nested brackets + exponent with no left-to-right coincidence
    const tuple = sampleWithGuard(
      100,
      () => {
        const a = rng.nonZeroInt(-8, 10);
        const b = rng.int(2, 5);
        const base = rng.int(2, 4);
        const d = rng.int(1, 6);
        const inner = -base + d; // could be neg/pos
        if (inner === 0 || inner === 1) return null;
        const ans = a - b * (inner * inner);
        const ltr = (a - b) * (inner * inner);
        if (ltr === ans) return null;
        return { a, b, base, d, inner, ans, ltr };
      },
      () => ({ a: 4, b: 2, base: 5, d: 2, inner: -3, ans: -14, ltr: 18 })
    );
    const promptLatex = `${tuple.a} - ${tuple.b}(-${tuple.base} + ${tuple.d})^2`;
    return makeProblem("U1.S5", seed, mode, variant || "paren_exp", {
      promptText: "Evaluate using order of operations (GEMS):",
      promptLatex,
      answer: { type: "numeric", canonical: String(tuple.ans), latex: String(tuple.ans), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Simplify inside parentheses first: -${tuple.base} + ${tuple.d} = ${tuple.inner}.`,
        `Hint 2 (Halfway Checkpoint): Square (${tuple.inner})^2 = ${tuple.inner * tuple.inner}, then multiply by ${tuple.b} before subtracting from ${tuple.a}.`
      ],
      steps: [
        { latex: `${tuple.a} - ${tuple.b}(${tuple.inner})^2`, annotation: "Evaluate inside parentheses first." },
        { latex: `${tuple.a} - ${tuple.b}(${tuple.inner * tuple.inner})`, annotation: `Square the result: (${tuple.inner})^2 = ${tuple.inner * tuple.inner}.` },
        { latex: `${tuple.a} - ${tuple.b * tuple.inner * tuple.inner} = ${tuple.ans}`, annotation: "Multiply, then subtract." }
      ],
      misconceptions: [
        { tag: "left_to_right_gems", match: String(tuple.ltr), feedback: `Do not subtract ${tuple.a} - ${tuple.b} before multiplying.` },
        { tag: "neg_paren_eval_err", match: String(tuple.a + tuple.b * tuple.inner * tuple.inner), feedback: `Remember (${tuple.inner})^2 is positive, and the minus sign outside stays subtraction.` }
      ]
    });
  };

  // ---- UNIT 2: Rational Numbers ----

  GENERATORS["U2.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.weightedPick([
      { value: "reduce_signed", weight: 65 },
      { value: "mixed_to_improper", weight: 35 }
    ]);

    if (kind === "mixed_to_improper") {
      const whole = rng.int(1, 6);
      const d = rng.pick([2, 3, 4, 5, 6, 8]);
      const r = sampleWithGuard(50, () => {
        const v = rng.int(1, d - 1);
        return gcd(v, d) === 1 ? v : null;
      }, () => 1);
      const neg = rng.next() < 0.5;
      const num = (whole * d + r) * (neg ? -1 : 1);
      const ans = new Fraction(num, d);
      const signStr = neg ? "-" : "";
      return makeProblem("U2.S1", seed, mode, variant || kind, {
        inputType: "fraction",
        promptText: "Convert the mixed number to a reduced improper fraction:",
        promptLatex: `${signStr}${whole}\\frac{${r}}{${d}}`,
        answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Ignore the sign temporarily; multiply ${whole} \\cdot ${d} and add ${r}.`,
          `Hint 2 (Halfway Checkpoint): The numerator magnitude is ${whole * d + r} over ${d}${neg ? ", then attach the negative sign" : ""}.`
        ],
        steps: [
          { latex: `${signStr}\\frac{${whole} \\cdot ${d} + ${r}}{${d}}`, annotation: "Multiply whole part by denominator and add numerator." },
          { latex: ans.toLatex(), annotation: "Write as a reduced improper fraction." }
        ],
        misconceptions: [
          { tag: "mixed_to_improper_err", match: new Fraction((whole * d - r) * (neg ? -1 : 1), d).toCanonical(), feedback: "Convert the magnitude first (whole × denom + numer), then apply the negative sign." }
        ]
      });
    }

    const g = rng.int(2, 12);
    const pair = sampleWithGuard(
      100,
      () => {
        const n = rng.int(1, 9);
        const d = rng.int(2, 11);
        if (n === d || gcd(n, d) !== 1) return null;
        return { n, d };
      },
      () => ({ n: 3, d: 4 })
    );
    const signCase = rng.pick(["neg_neg", "pos_neg", "neg_pos"]);
    const rawN = signCase === "pos_neg" ? pair.n * g : -pair.n * g;
    const rawD = signCase === "neg_pos" ? pair.d * g : -pair.d * g;
    const ans = new Fraction(rawN, rawD);

    return makeProblem("U2.S1", seed, mode, variant || signCase, {
      inputType: "fraction",
      promptText: "Reduce to lowest terms and normalize the sign:",
      promptLatex: `\\frac{${rawN}}{${rawD}}`,
      answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Divide both numerator and denominator by their GCF, ${g}.`,
        "Hint 2 (Halfway Checkpoint): Negative divided by negative is positive; a single negative belongs in front."
      ],
      steps: [
        { latex: `\\frac{${rawN} \\div ${g}}{${rawD} \\div ${g}}`, annotation: `Divide top and bottom by GCF = ${g}.` },
        { latex: ans.toLatex(), annotation: "Normalize the sign." }
      ],
      misconceptions: [
        { tag: "double_neg_frac_err", match: ans.neg().toCanonical(), feedback: "Check the sign: negative divided by negative is positive." }
      ]
    });
  };

  GENERATORS["U2.S2"] = function (rng, seed, mode, variant) {
    const denoms = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    const intPlusFrac = rng.next() < 0.2;

    if (intPlusFrac) {
      const k = rng.nonZeroInt(-6, 6);
      const d = rng.pick([2, 3, 4, 5, 6, 8]);
      const n = sampleWithGuard(50, () => {
        const v = rng.int(1, d - 1);
        return gcd(v, d) === 1 ? v : null;
      }, () => 1);
      const isSub = rng.next() < 0.5;
      const f1 = new Fraction(k, 1);
      const f2 = new Fraction(n, d);
      const ans = isSub ? f1.sub(f2) : f1.add(f2);
      const opLatex = isSub ? "-" : "+";
      return makeProblem("U2.S2", seed, mode, variant || "int_frac", {
        inputType: "fraction",
        promptText: "Compute and write as a reduced improper fraction:",
        promptLatex: `${k} ${opLatex} ${f2.toLatex()}`,
        answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Rewrite ${k} as \\frac{${k * d}}{${d}} so both terms share denominator ${d}.`,
          `Hint 2 (Halfway Checkpoint): Combine numerators: ${k * d} ${opLatex} ${n} over ${d}.`
        ],
        steps: [
          { latex: `\\frac{${k * d}}{${d}} ${opLatex} ${f2.toLatex()}`, annotation: `Convert ${k} to denominator ${d}.` },
          { latex: ans.toLatex(), annotation: "Combine numerators and reduce." }
        ],
        misconceptions: [
          { tag: "sign_combine_err", match: (isSub ? f1.add(f2) : f1.sub(f2)).toCanonical(), feedback: "Watch the sign when combining the numerators." }
        ]
      });
    }

    const unlike = rng.next() < 0.85;
    const tuple = sampleWithGuard(
      100,
      () => {
        const d1 = rng.pick(denoms);
        const d2 = unlike ? rng.pick(denoms.filter((d) => d !== d1)) : d1;
        const L = lcm(d1, d2);
        if (L > 36) return null;
        const n1 = rng.nonZeroInt(-d1 + 1, d1 - 1);
        const n2 = rng.nonZeroInt(1, d2 - 1);
        if (gcd(n1, d1) !== 1 || gcd(n2, d2) !== 1) return null;
        const isSub = rng.next() < 0.5;
        const f1 = new Fraction(n1, d1);
        const f2 = new Fraction(n2, d2);
        const ans = isSub ? f1.sub(f2) : f1.add(f2);
        const buggyAcross = new Fraction(isSub ? n1 - n2 : n1 + n2, d1 + d2);
        if (buggyAcross.equals(ans)) return null;
        return { n1, d1, n2, d2, L, isSub, f1, f2, ans, buggyAcross };
      },
      () => {
        const f1 = new Fraction(-2, 3);
        const f2 = new Fraction(1, 4);
        return { n1: -2, d1: 3, n2: 1, d2: 4, L: 12, isSub: false, f1, f2, ans: f1.add(f2), buggyAcross: new Fraction(-1, 7) };
      }
    );

    const op = tuple.isSub ? "-" : "+";
    const s1 = tuple.n1 * (tuple.L / tuple.d1);
    const s2 = tuple.n2 * (tuple.L / tuple.d2);

    return makeProblem("U2.S2", seed, mode, variant || "signed_add_sub", {
      inputType: "fraction",
      promptText: "Compute and write in lowest terms:",
      promptLatex: `${tuple.f1.toLatex()} ${op} ${tuple.f2.toLatex()}`,
      answer: { type: "fraction", canonical: tuple.ans.toCanonical(), latex: tuple.ans.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Find the LCD of ${tuple.d1} and ${tuple.d2}, which is ${tuple.L}.`,
        `Hint 2 (Halfway Checkpoint): Scale both fractions to denominator ${tuple.L}: \\frac{${s1}}{${tuple.L}} ${op} \\frac{${s2}}{${tuple.L}}.`
      ],
      steps: [
        { latex: `\\frac{${s1}}{${tuple.L}} ${op} \\frac{${s2}}{${tuple.L}}`, annotation: `Scale both fractions to LCD = ${tuple.L}.` },
        { latex: `\\frac{${tuple.isSub ? s1 - s2 : s1 + s2}}{${tuple.L}}`, annotation: "Combine the scaled numerators." },
        { latex: tuple.ans.toLatex(), annotation: "Reduce to lowest terms." }
      ],
      misconceptions: [
        { tag: "add_denominators_across", match: tuple.buggyAcross.toCanonical(), feedback: "Never add or subtract denominators straight across—find a common denominator first." },
        { tag: "lcd_numerator_unscaled", match: new Fraction(tuple.isSub ? tuple.n1 - tuple.n2 : tuple.n1 + tuple.n2, tuple.L).toCanonical(), feedback: "Remember to scale each numerator by the same factor used on its denominator." }
      ]
    });
  };

  GENERATORS["U2.S3"] = function (rng, seed, mode, variant) {
    const isDiv = rng.next() < 0.5;
    const tuple = sampleWithGuard(
      100,
      () => {
        const d1 = rng.pick([3, 4, 5, 6, 8, 9, 10, 12, 15]);
        const d2 = rng.pick([3, 4, 5, 6, 8, 9, 10, 12, 15]);
        const n1 = rng.nonZeroInt(-14, 14);
        const n2 = rng.nonZeroInt(-14, 14);
        if (Math.abs(n1) < 2 || Math.abs(n2) < 2) return null;
        if (gcd(n1, d1) !== 1 || gcd(n2, d2) !== 1) return null;
        // For mul: cross cancel gcd(n1, d2) > 1 or gcd(n2, d1) > 1
        // For div: after flipping second, cross cancel gcd(n1, n2) > 1 or gcd(d1, d2) > 1
        const hasCrossCancel = isDiv
          ? gcd(n1, n2) > 1 || gcd(d1, d2) > 1
          : gcd(n1, d2) > 1 || gcd(n2, d1) > 1;
        if (!hasCrossCancel) return null;
        const f1 = new Fraction(n1, d1);
        const f2 = new Fraction(n2, d2);
        const ans = isDiv ? f1.div(f2) : f1.mul(f2);
        if (ans.d > 15 || Math.abs(ans.n) > 40) return null;
        return { f1, f2, ans };
      },
      () => {
        const f1 = new Fraction(-4, 9);
        const f2 = new Fraction(3, 8);
        return { f1, f2, ans: isDiv ? f1.div(f2) : f1.mul(f2) };
      }
    );

    const op = isDiv ? "\\div" : "\\cdot";
    const f2Disp = tuple.f2.n < 0 ? `\\left(${tuple.f2.toLatex()}\\right)` : tuple.f2.toLatex();
    const misc = isDiv
      ? [
          { tag: "forgot_reciprocal", match: tuple.f1.mul(tuple.f2).toCanonical(), feedback: "To divide fractions, multiply by the reciprocal of the second fraction." },
          { tag: "flipped_dividend", match: Fraction.ONE.div(tuple.f1).mul(tuple.f2).toCanonical(), feedback: "Flip the divisor (second fraction), not the dividend (first fraction)." }
        ]
      : [
          { tag: "sign_product_err", match: tuple.ans.neg().toCanonical(), feedback: "Check the sign of your product." }
        ];

    return makeProblem("U2.S3", seed, mode, variant || (isDiv ? "div" : "mul"), {
      inputType: "fraction",
      promptText: "Compute and write in lowest terms:",
      promptLatex: `${tuple.f1.toLatex()} ${op} ${f2Disp}`,
      answer: { type: "fraction", canonical: tuple.ans.toCanonical(), latex: tuple.ans.toLatex(), variables: [], meta: {} },
      hints: [
        isDiv
          ? `Hint 1 (First Move): Keep the first fraction, change \\div to \\cdot, and flip the second fraction to ${Fraction.ONE.div(tuple.f2).toLatex()}.`
          : "Hint 1 (First Move): Look for common factors diagonally between numerators and denominators to pre-cancel before multiplying.",
        "Hint 2 (Halfway Checkpoint): Multiply straight across after canceling, and verify the sign."
      ],
      steps: isDiv
        ? [
            { latex: `${tuple.f1.toLatex()} \\cdot \\left(${Fraction.ONE.div(tuple.f2).toLatex()}\\right)`, annotation: "Multiply by the reciprocal of the divisor." },
            { latex: tuple.ans.toLatex(), annotation: "Pre-cancel common factors and multiply." }
          ]
        : [
            { latex: `${tuple.f1.toLatex()} \\cdot ${f2Disp}`, annotation: "Cross-cancel any shared factors between top and bottom." },
            { latex: tuple.ans.toLatex(), annotation: "Multiply remaining numerators and denominators." }
          ],
      misconceptions: misc
    });
  };

  GENERATORS["U2.S4"] = function (rng, seed, mode, variant) {
    const tier2 = rng.next() < 0.45;
    if (!tier2) {
      const tuple = sampleWithGuard(
        100,
        () => {
          const f1 = new Fraction(rng.nonZeroInt(-7, 7), rng.pick([2, 3, 4, 5, 6, 8]));
          const f2 = new Fraction(rng.nonZeroInt(-7, 7), rng.pick([2, 3, 4, 5, 6, 8, 9, 10]));
          if (f1.d === 1 || f2.d === 1) return null;
          const ans = f1.div(f2);
          if (ans.d > 12 || Math.abs(ans.n) > 30) return null;
          return { f1, f2, ans };
        },
        () => ({ f1: new Fraction(-3, 4), f2: new Fraction(9, 10), ans: new Fraction(-5, 6) })
      );
      return makeProblem("U2.S4", seed, mode, variant || "tier1_complex", {
        inputType: "fraction",
        promptText: "Simplify the complex fraction:",
        promptLatex: `\\dfrac{${tuple.f1.toLatex()}}{${tuple.f2.toLatex()}}`,
        answer: { type: "fraction", canonical: tuple.ans.toCanonical(), latex: tuple.ans.toLatex(), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Rewrite the main fraction bar as division: ${tuple.f1.toLatex()} \\div \\left(${tuple.f2.toLatex()}\\right).`,
          `Hint 2 (Halfway Checkpoint): Multiply ${tuple.f1.toLatex()} by the reciprocal ${Fraction.ONE.div(tuple.f2).toLatex()}.`
        ],
        steps: [
          { latex: `${tuple.f1.toLatex()} \\cdot \\left(${Fraction.ONE.div(tuple.f2).toLatex()}\\right)`, annotation: "Rewrite complex fraction as top times reciprocal of bottom." },
          { latex: tuple.ans.toLatex(), annotation: "Cancel common factors and simplify." }
        ],
        misconceptions: [
          { tag: "complex_frac_flip_top", match: Fraction.ONE.div(tuple.f1).mul(tuple.f2).toCanonical(), feedback: "Flip the bottom fraction (divisor), not the top fraction." }
        ]
      });
    }

    const tuple = sampleWithGuard(
      100,
      () => {
        const a = new Fraction(rng.int(1, 5), rng.pick([2, 3, 4, 6]));
        const b = new Fraction(rng.int(1, 5), rng.pick([2, 3, 4, 6]));
        if (a.d === 1 || b.d === 1 || a.d === b.d) return null;
        const isSub = rng.next() < 0.5;
        const top = isSub ? a.sub(b) : a.add(b);
        if (top.isZero()) return null;
        const bot = new Fraction(rng.nonZeroInt(-5, 5), rng.pick([2, 3, 4, 6]));
        if (bot.d === 1) return null;
        const ans = top.div(bot);
        if (ans.d > 12 || Math.abs(ans.n) > 30) return null;
        return { a, b, isSub, top, bot, ans };
      },
      () => {
        const a = new Fraction(1, 2);
        const b = new Fraction(1, 3);
        const bot = new Fraction(5, 6);
        return { a, b, isSub: false, top: a.add(b), bot, ans: Fraction.ONE };
      }
    );
    const op = tuple.isSub ? "-" : "+";
    return makeProblem("U2.S4", seed, mode, variant || "tier2_complex", {
      inputType: "fraction",
      promptText: "Simplify the complex fraction:",
      promptLatex: `\\dfrac{${tuple.a.toLatex()} ${op} ${tuple.b.toLatex()}}{${tuple.bot.toLatex()}}`,
      answer: { type: "fraction", canonical: tuple.ans.toCanonical(), latex: tuple.ans.toLatex(), variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Combine the fractions in the numerator into a single fraction first.",
        `Hint 2 (Halfway Checkpoint): The numerator simplifies to ${tuple.top.toLatex()}. Now divide by ${tuple.bot.toLatex()}.`
      ],
      steps: [
        { latex: `\\dfrac{${tuple.top.toLatex()}}{${tuple.bot.toLatex()}}`, annotation: "Combine the numerator into a single reduced fraction." },
        { latex: `${tuple.top.toLatex()} \\cdot \\left(${Fraction.ONE.div(tuple.bot).toLatex()}\\right) = ${tuple.ans.toLatex()}`, annotation: "Multiply by the reciprocal of the denominator." }
      ],
      misconceptions: [
        { tag: "order_of_ops_complex", match: tuple.a.add(tuple.b.div(tuple.bot)).toCanonical(), feedback: "Combine the entire numerator before dividing by the denominator." }
      ]
    });
  };

  GENERATORS["U2.S5"] = function (rng, seed, mode, variant) {
    const benchmarks = [
      { f: new Fraction(1, 8), dec: "0.125" },
      { f: new Fraction(1, 5), dec: "0.2" },
      { f: new Fraction(1, 4), dec: "0.25" },
      { f: new Fraction(3, 8), dec: "0.375" },
      { f: new Fraction(1, 2), dec: "0.5" },
      { f: new Fraction(5, 8), dec: "0.625" },
      { f: new Fraction(3, 4), dec: "0.75" },
      { f: new Fraction(7, 8), dec: "0.875" },
      { f: new Fraction(2, 5), dec: "0.4" },
      { f: new Fraction(3, 5), dec: "0.6" },
      { f: new Fraction(4, 5), dec: "0.8" }
    ];

    const kind = rng.pick(["dec_to_frac", "frac_to_dec", "signed_dec_op"]);
    if (kind === "dec_to_frac") {
      const bm = rng.pick(benchmarks);
      const neg = rng.next() < 0.35;
      const ans = neg ? bm.f.neg() : bm.f;
      const promptDec = (neg ? "-" : "") + bm.dec;
      return makeProblem("U2.S5", seed, mode, variant || kind, {
        inputType: "fraction",
        promptText: "Convert the benchmark decimal to a reduced fraction:",
        promptLatex: promptDec,
        answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Recognize common eighth, quarter, and fifth decimal benchmarks.",
          `Hint 2 (Halfway Checkpoint): ${bm.dec} corresponds to ${bm.f.toLatex()}.`
        ],
        steps: [
          { latex: `${promptDec} = ${ans.toLatex()}`, annotation: "Recall the exact FDP benchmark fraction." }
        ],
        misconceptions: [
          { tag: "fdp_benchmark_miss", match: ans.neg().toCanonical(), feedback: "Keep the negative sign when converting." }
        ]
      });
    }

    if (kind === "frac_to_dec") {
      const bm = rng.pick(benchmarks);
      return makeProblem("U2.S5", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: "Convert the benchmark fraction to an exact decimal:",
        promptLatex: bm.f.toLatex(),
        answer: { type: "numeric", canonical: bm.dec, latex: bm.dec, variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Recall that 1/8 = 0.125, 1/4 = 0.25, and 1/5 = 0.2.",
          `Hint 2 (Halfway Checkpoint): Multiply the unit benchmark by ${bm.f.n}.`
        ],
        steps: [
          { latex: `${bm.f.toLatex()} = ${bm.dec}`, annotation: "Convert benchmark fraction to its exact decimal." }
        ],
        misconceptions: [
          { tag: "decimal_place_shift", match: String(Number(bm.dec) * 10), feedback: "Check your decimal place value—this fraction is less than 1." }
        ]
      });
    }

    // Signed decimal addition/subtraction (tenths/hundredths)
    const aInt = rng.nonZeroInt(-45, 45);
    const bInt = rng.nonZeroInt(-35, 35);
    const a = new Fraction(aInt, 10);
    const b = new Fraction(bInt, 20); // hundredths (.05 steps)
    const ans = a.add(b);
    const aStr = a.toExactDecimalString();
    const bAbsStr = b.abs().toExactDecimalString();
    const op = b.n >= 0 ? "+" : "-";
    const ansStr = ans.toExactDecimalString();

    return makeProblem("U2.S5", seed, mode, variant || kind, {
      inputType: "numeric",
      promptText: "Compute the exact decimal value:",
      promptLatex: `${aStr} ${op} ${bAbsStr}`,
      answer: { type: "numeric", canonical: ansStr, latex: ansStr, variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Align the decimal points and determine whether the two numbers have the same or opposite signs.",
        `Hint 2 (Halfway Checkpoint): Combine ${aStr} and ${b.toExactDecimalString()} carefully.`
      ],
      steps: [
        { latex: `${aStr} ${op} ${bAbsStr} = ${ansStr}`, annotation: "Align decimal places and apply signed-number rules." }
      ],
      misconceptions: [
        { tag: "decimal_place_shift", match: ans.neg().toExactDecimalString(), feedback: "Check the sign of your final decimal." }
      ]
    });
  };

  // ---- UNIT 3: Algebraic Expressions & Structure ----

  GENERATORS["U3.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["neg_x_sq", "a_minus_b_sq", "quad_neg", "frac_sub"]);

    if (kind === "neg_x_sq") {
      const x = -rng.int(2, 5);
      const c = rng.nonZeroInt(-7, 7);
      const ans = -(x * x) + c;
      const tail = c > 0 ? ` + ${c}` : ` - ${-c}`;
      return makeProblem("U3.S1", seed, mode, variant || kind, {
        promptText: `Evaluate when x = ${x}:`,
        promptLatex: `-x^{2}${tail}`,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Wrap negative substitutions in parentheses: -(${x})^2${tail}.`,
          `Hint 2 (Halfway Checkpoint): (${x})^2 = ${x * x}, so -(${x})^2 = -${x * x}.`
        ],
        steps: [
          { latex: `-(${x})^{2}${tail}`, annotation: `Substitute x = ${x} inside parentheses.` },
          { latex: `-${x * x}${tail} = ${ans}`, annotation: "Square first, then apply the leading minus sign." }
        ],
        misconceptions: [
          { tag: "bare_neg_substitution", match: String(x * x + c), feedback: `Careful: -x² at x = ${x} is -(${x})² = -${x * x}, not +${x * x}.` }
        ]
      });
    }

    if (kind === "a_minus_b_sq") {
      const a = rng.nonZeroInt(-5, 5);
      const b = -rng.int(2, 5);
      const ans = a - b * b;
      return makeProblem("U3.S1", seed, mode, variant || kind, {
        promptText: `Evaluate when a = ${a} and b = ${b}:`,
        promptLatex: `a - b^{2}`,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Substitute with parentheses: ${a} - (${b})^2.`,
          `Hint 2 (Halfway Checkpoint): (${b})^2 = ${b * b}, so compute ${a} - ${b * b}.`
        ],
        steps: [
          { latex: `${a} - (${b})^{2}`, annotation: "Wrap the negative value of b in parentheses." },
          { latex: `${a} - ${b * b} = ${ans}`, annotation: "Square before subtracting." }
        ],
        misconceptions: [
          { tag: "bare_neg_substitution", match: String(a + b * b), feedback: `Do not turn -(${b})² into +${b * b}; square ${b} first to get ${b * b}, then subtract.` }
        ]
      });
    }

    if (kind === "quad_neg") {
      const k = rng.int(2, 4);
      const m = rng.int(2, 5);
      const x = -rng.int(2, 4);
      const ans = k * x * x - m * x;
      return makeProblem("U3.S1", seed, mode, variant || kind, {
        promptText: `Evaluate when x = ${x}:`,
        promptLatex: `${k}x^{2} - ${m}x`,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Substitute (${x}) everywhere x appears: ${k}(${x})^2 - ${m}(${x}).`,
          `Hint 2 (Halfway Checkpoint): ${k}(${x * x}) = ${k * x * x}, and -${m}(${x}) = +${-m * x}.`
        ],
        steps: [
          { latex: `${k}(${x})^{2} - ${m}(${x})`, annotation: "Wrap negative substitutions in parentheses." },
          { latex: `${k * x * x} + ${-m * x} = ${ans}`, annotation: "Compute each term carefully, watching double negatives." }
        ],
        misconceptions: [
          { tag: "sign_eval_err", match: String(k * x * x + m * x), feedback: `Watch the second term: -${m}(${x}) = +${-m * x}.` }
        ]
      });
    }

    // Fractional input
    const fracChoices = [new Fraction(-1, 2), new Fraction(1, 2), new Fraction(-1, 3), new Fraction(2, 3), new Fraction(-2, 3)];
    const xVal = rng.pick(fracChoices);
    const a = rng.pick([4, 6, 9, 12]);
    const b = rng.nonZeroInt(-6, 6);
    const ans = Fraction.from(a).mul(xVal).add(Fraction.from(b));
    const tail = b > 0 ? ` + ${b}` : ` - ${-b}`;
    return makeProblem("U3.S1", seed, mode, variant || "frac_sub", {
      inputType: "fraction",
      promptText: `Evaluate when x = ${xVal.toCanonical()}:`,
      promptLatex: `${a}x${tail}`,
      answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Multiply ${a} \\cdot \\left(${xVal.toLatex()}\\right) first.`,
        `Hint 2 (Halfway Checkpoint): ${a} \\cdot \\left(${xVal.toLatex()}\\right) = ${Fraction.from(a).mul(xVal).toLatex()}; then combine with ${b}.`
      ],
      steps: [
        { latex: `${a}\\left(${xVal.toLatex()}\\right)${tail}`, annotation: "Substitute the fraction for x." },
        { latex: `${Fraction.from(a).mul(xVal).toLatex()}${tail} = ${ans.toLatex()}`, annotation: "Multiply and combine." }
      ],
      misconceptions: [
        { tag: "sign_eval_err", match: Fraction.from(a).mul(xVal.neg()).add(Fraction.from(b)).toCanonical(), feedback: "Check the sign when multiplying by a negative fraction." }
      ]
    });
  };

  GENERATORS["U3.S2"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["linear_int", "multivar", "frac_coeff"]);

    if (kind === "multivar") {
      const a1 = rng.nonZeroInt(-6, 6);
      const a2 = rng.nonZeroInt(-6, 6);
      const b1 = rng.nonZeroInt(-6, 6);
      const b2 = rng.nonZeroInt(-6, 6);
      const c = rng.nonZeroInt(-8, 8);
      if (a1 + a2 === 0 || b1 + b2 === 0) {
        return GENERATORS["U3.S2"](rng, seed, mode, "linear_int");
      }
      const res = new LinearExpr(
        new Map([
          ["x^2y", Fraction.from(a1 + a2)],
          ["xy", Fraction.from(b1 + b2)]
        ]),
        Fraction.from(c)
      );
      const t1 = fmtLinearLatex(a1, 0, "x^{2}y");
      const t2 = b1 > 0 ? ` + ${b1 === 1 ? "" : b1}xy` : ` - ${b1 === -1 ? "" : -b1}xy`;
      const t3 = a2 > 0 ? ` + ${a2 === 1 ? "" : a2}x^{2}y` : ` - ${a2 === -1 ? "" : -a2}x^{2}y`;
      const t4 = b2 > 0 ? ` + ${b2 === 1 ? "" : b2}xy` : ` - ${b2 === -1 ? "" : -b2}xy`;
      const t5 = c > 0 ? ` + ${c}` : ` - ${-c}`;
      return makeProblem("U3.S2", seed, mode, variant || kind, {
        inputType: "expression",
        promptText: "Combine like terms:",
        promptLatex: `${t1}${t2}${t3}${t4}${t5}`,
        answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x", "y"], meta: {} },
        hints: [
          "Hint 1 (First Move): Group terms with identical variable-exponent parts: x²y terms together, xy terms together.",
          `Hint 2 (Halfway Checkpoint): The x²y terms combine to ${a1 + a2}x²y and the xy terms combine to ${b1 + b2}xy.`
        ],
        steps: [
          { latex: `(${a1} ${a2 >= 0 ? "+" : "-"} ${Math.abs(a2)})x^{2}y + (${b1} ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)})xy${t5}`, annotation: "Group like terms while keeping each term's leading sign." },
          { latex: res.toLatex(), annotation: "Do not combine unlike terms (x²y, xy, and constants stay separate)." }
        ],
        misconceptions: [
          { tag: "forced_closure", match: new LinearExpr(new Map([["x^2y", Fraction.from(a1 + a2 + b1 + b2 + c)]]), Fraction.ZERO).toCanonical(), feedback: "Never merge unlike terms like x²y, xy, and constants into one term." }
        ]
      });
    }

    if (kind === "frac_coeff") {
      const d = rng.pick([2, 3, 4]);
      const n1 = rng.nonZeroInt(-5, 5);
      const n2 = rng.nonZeroInt(-5, 5);
      const c1 = rng.nonZeroInt(-7, 7);
      const c2 = rng.nonZeroInt(-7, 7);
      const f1 = new Fraction(n1, d);
      const f2 = new Fraction(n2, d);
      const xCoeff = f1.add(f2);
      const kSum = Fraction.from(c1 + c2);
      if (xCoeff.isZero() || kSum.isZero()) {
        return GENERATORS["U3.S2"](rng, seed, mode, "linear_int");
      }
      const res = new LinearExpr(new Map([["x", xCoeff]]), kSum);
      const p1 = f1.isOne() ? "x" : f1.isNegOne() ? "-x" : `${f1.toLatex()}x`;
      const p2 = c1 > 0 ? ` + ${c1}` : ` - ${-c1}`;
      const p3 = f2.n > 0 ? ` + ${f2.isOne() ? "" : f2.toLatex()}x` : ` - ${f2.isNegOne() ? "" : f2.abs().toLatex()}x`;
      const p4 = c2 > 0 ? ` + ${c2}` : ` - ${-c2}`;
      return makeProblem("U3.S2", seed, mode, variant || kind, {
        inputType: "expression",
        promptText: "Combine like terms:",
        promptLatex: `${p1}${p2}${p3}${p4}`,
        answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Combine the x-coefficients (${f1.toLatex()} and ${f2.toLatex()}) separately from the constants (${c1} and ${c2}).`,
          `Hint 2 (Halfway Checkpoint): The x-term is ${xCoeff.toLatex()}x and the constant is ${c1 + c2}.`
        ],
        steps: [
          { latex: `\\left(${f1.toLatex()} ${f2.n >= 0 ? "+" : "-"} ${f2.abs().toLatex()}\\right)x + (${c1} ${c2 >= 0 ? "+" : "-"} ${Math.abs(c2)})`, annotation: "Group x-terms and constant terms." },
          { latex: res.toLatex(), annotation: "Simplify each group and reduce fractions." }
        ],
        misconceptions: []
      });
    }

    // Standard linear integer like terms with >= 2 unlike groups
    const tuple = sampleWithGuard(
      100,
      () => {
        const a1 = rng.nonZeroInt(-8, 8);
        const a2 = rng.nonZeroInt(-8, 8);
        const c1 = rng.nonZeroInt(-9, 9);
        const c2 = rng.nonZeroInt(-9, 9);
        if (a1 + a2 === 0 || c1 + c2 === 0) return null;
        return { a1, a2, c1, c2 };
      },
      () => ({ a1: 3, a2: -7, c1: 5, c2: -2 })
    );
    const res = new LinearExpr(new Map([["x", Fraction.from(tuple.a1 + tuple.a2)]]), Fraction.from(tuple.c1 + tuple.c2));
    const s1 = fmtLinearLatex(tuple.a1, 0, "x");
    const s2 = tuple.c1 > 0 ? ` + ${tuple.c1}` : ` - ${-tuple.c1}`;
    const s3 = tuple.a2 > 0 ? ` + ${tuple.a2 === 1 ? "" : tuple.a2}x` : ` - ${tuple.a2 === -1 ? "" : -tuple.a2}x`;
    const s4 = tuple.c2 > 0 ? ` + ${tuple.c2}` : ` - ${-tuple.c2}`;

    return makeProblem("U3.S2", seed, mode, variant || "linear_int", {
      inputType: "expression",
      promptText: "Combine like terms:",
      promptLatex: `${s1}${s2}${s3}${s4}`,
      answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
      hints: [
        "Hint 1 (First Move): Keep the leading sign attached to every term as you group x-terms together and constants together.",
        `Hint 2 (Halfway Checkpoint): ${tuple.a1}x + (${tuple.a2}x) = ${tuple.a1 + tuple.a2}x; constants combine to ${tuple.c1 + tuple.c2}.`
      ],
      steps: [
        { latex: `(${tuple.a1} ${tuple.a2 >= 0 ? "+" : "-"} ${Math.abs(tuple.a2)})x + (${tuple.c1} ${tuple.c2 >= 0 ? "+" : "-"} ${Math.abs(tuple.c2)})`, annotation: "Group like terms with their signs." },
        { latex: res.toLatex(), annotation: "Leave x-terms and constants separate." }
      ],
      misconceptions: [
        { tag: "forced_closure", match: `${tuple.a1 + tuple.a2 + tuple.c1 + tuple.c2}x`, feedback: "You cannot combine an x-term with a plain constant." },
        { tag: "exponent_added_on_like_terms", match: `${tuple.a1 + tuple.a2}x^2 + ${tuple.c1 + tuple.c2}`, feedback: "Adding like terms keeps the exponent the same (x + x = 2x, not 2x²)." }
      ]
    });
  };

  GENERATORS["U3.S3"] = function (rng, seed, mode, variant) {
    // Weight >= 60% to Tier 2 c - d(ax - b) and Tier 4 double distribution with leading minus
    const tier =
      variant && ["tier1", "tier2", "tier3", "tier4"].includes(variant)
        ? variant
        : rng.weightedPick([
            { value: "tier1", weight: 18 },
            { value: "tier2", weight: 40 },
            { value: "tier3", weight: 17 },
            { value: "tier4", weight: 25 }
          ]);

    if (tier === "tier1") {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const res = new LinearExpr(new Map([["x", Fraction.from(-a)]]), Fraction.from(b));
      return makeProblem("U3.S3", seed, mode, "tier1", {
        inputType: "expression",
        promptText: "Simplify the expression completely:",
        promptLatex: `-(${a}x - ${b})`,
        answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
        hints: [
          "Hint 1 (First Move): Treat the leading minus sign as multiplying by -1 across BOTH terms.",
          `Hint 2 (Halfway Checkpoint): (-1)(${a}x) = -${a}x and (-1)(-${b}) = +${b}.`
        ],
        steps: [
          { latex: `-(${a}x - ${b})`, annotation: "Distribute -1 to both terms inside parentheses." },
          { latex: res.toLatex(), annotation: "Both signs flip." }
        ],
        misconceptions: [
          { tag: "partial_distribution_sign", match: `-${a}x - ${b}`, feedback: `Distribute the negative to -${b} as well: -(-${b}) = +${b}.` }
        ]
      });
    }

    if (tier === "tier3") {
      const q = rng.pick([2, 3, 4, 5]);
      const p = sampleWithGuard(50, () => {
        const v = rng.int(1, q - 1);
        return gcd(v, q) === 1 ? v : null;
      }, () => 1);
      const k1 = rng.int(1, 4);
      const k2 = rng.int(1, 4);
      const m = q * k1;
      const n = q * k2;
      const res = new LinearExpr(new Map([["x", Fraction.from(-p * k1)]]), Fraction.from(p * k2));
      return makeProblem("U3.S3", seed, mode, "tier3", {
        inputType: "expression",
        promptText: "Simplify the expression completely:",
        promptLatex: `-\\frac{${p}}{${q}}(${m}x - ${n})`,
        answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Distribute -\\frac{${p}}{${q}} to both ${m}x and -${n}, pre-canceling the denominator ${q}.`,
          `Hint 2 (Halfway Checkpoint): -\\frac{${p}}{${q}}(${m}x) = -${p * k1}x, and -\\frac{${p}}{${q}}(-${n}) = +${p * k2}.`
        ],
        steps: [
          { latex: `-\\frac{${p}}{${q}}(${m}x) - \\frac{${p}}{${q}}(-${n})`, annotation: "Distribute the negative fraction to both terms." },
          { latex: res.toLatex(), annotation: "Pre-cancel cleanly and watch the double negative on the second term." }
        ],
        misconceptions: [
          { tag: "partial_distribution_sign", match: `-${p * k1}x - ${p * k2}`, feedback: "Negative times negative gives a positive second term." }
        ]
      });
    }

    if (tier === "tier4") {
      const a = rng.int(2, 4);
      const b = rng.nonZeroInt(-5, 5);
      const c = rng.int(2, 4);
      const d = rng.int(2, 4);
      const e = rng.int(1, 6);
      const xCoeff = a - c * d;
      const constTerm = a * b + c * e;
      if (xCoeff === 0) {
        return GENERATORS["U3.S3"](rng, seed, mode, "tier2");
      }
      const res = new LinearExpr(new Map([["x", Fraction.from(xCoeff)]]), Fraction.from(constTerm));
      const inner1 = b > 0 ? `x + ${b}` : `x - ${-b}`;
      return makeProblem("U3.S3", seed, mode, "tier4", {
        inputType: "expression",
        promptText: "Simplify the expression completely:",
        promptLatex: `${a}(${inner1}) - ${c}(${d}x - ${e})`,
        answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Distribute ${a} across (${inner1}) and -${c} across (${d}x - ${e}).`,
          `Hint 2 (Halfway Checkpoint): You should have ${a}x ${a * b >= 0 ? "+" : "-"} ${Math.abs(a * b)} - ${c * d}x + ${c * e}. Now combine like terms.`
        ],
        steps: [
          { latex: `${a}x ${a * b >= 0 ? "+" : "-"} ${Math.abs(a * b)} - ${c * d}x + ${c * e}`, annotation: `Distribute ${a} and -${c} to every term inside their parentheses.` },
          { latex: res.toLatex(), annotation: "Combine like terms." }
        ],
        misconceptions: [
          { tag: "partial_distribution_sign", match: new LinearExpr(new Map([["x", Fraction.from(xCoeff)]]), Fraction.from(a * b - c * e)).toCanonical(), feedback: `Check the sign: (-${c})(-${e}) = +${c * e}, not -${c * e}.` }
        ]
      });
    }

    // Tier 2: c - d(ax - b)
    const c = rng.int(2, 9);
    const d = rng.int(2, 5);
    const a = rng.int(2, 5);
    const b = rng.int(1, 7);
    const res = new LinearExpr(new Map([["x", Fraction.from(-d * a)]]), Fraction.from(c + d * b));
    const preDist = new LinearExpr(new Map([["x", Fraction.from((c - d) * a)]]), Fraction.from(-(c - d) * b));
    const wrongSign = new LinearExpr(new Map([["x", Fraction.from(-d * a)]]), Fraction.from(c - d * b));
    const dropped = new LinearExpr(new Map([["x", Fraction.from(-d * a)]]), Fraction.from(c - b));

    return makeProblem("U3.S3", seed, mode, "tier2", {
      inputType: "expression",
      promptText: "Simplify the expression completely:",
      promptLatex: `${c} - ${d}(${a}x - ${b})`,
      answer: { type: "expression", canonical: res.toCanonical(), latex: res.toLatex(), variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Do not subtract ${c} - ${d} first. Distribute -${d} across both terms inside (${a}x - ${b}).`,
        `Hint 2 (Halfway Checkpoint): After distributing -${d}, you should have ${c} - ${d * a}x + ${d * b}. Now combine constants.`
      ],
      steps: [
        { latex: `${c} - ${d}(${a}x - ${b})`, annotation: `Identify the multiplier -${d} attached to the parentheses.` },
        { latex: `${c} - ${d * a}x + ${d * b}`, annotation: `Distribute -${d} to ${a}x (-${d * a}x) and to -${b} (+${d * b}).` },
        { latex: res.toLatex(), annotation: `Combine constant like terms: ${c} + ${d * b} = ${c + d * b}.` }
      ],
      misconceptions: [
        { tag: "pre_distributive_add", match: preDist.toCanonical(), feedback: `Watch order of operations: ${d} is multiplied by (${a}x - ${b}), so you cannot compute ${c} - ${d} first.` },
        { tag: "partial_distribution_sign", match: wrongSign.toCanonical(), feedback: `Check the sign on the second term: (-${d})(-${b}) = +${d * b}, not -${d * b}.` },
        { tag: "partial_distribution_dropped", match: dropped.toCanonical(), feedback: `Distribute -${d} to BOTH terms inside the parentheses, not just ${a}x.` }
      ]
    });
  };

  GENERATORS["U3.S4"] = function (rng, seed, mode, variant) {
    const negGcf = variant === "neg_gcf" ? true : rng.next() < 0.45;
    const g = rng.int(2, 8);
    const pair = sampleWithGuard(
      100,
      () => {
        const a = rng.int(2, 6);
        const b = rng.int(1, 7);
        if (gcd(a, b) !== 1) return null;
        return { a, b };
      },
      () => ({ a: 2, b: 5 })
    );
    const secondSign = rng.next() < 0.5 ? 1 : -1;
    const leadCoeff = negGcf ? -g * pair.a : g * pair.a;
    const constCoeff = g * pair.b * secondSign;
    const expanded = new LinearExpr(new Map([["x", Fraction.from(leadCoeff)]]), Fraction.from(constCoeff));

    const outer = negGcf ? -g : g;
    const innerA = leadCoeff / outer; // positive
    const innerB = constCoeff / outer;
    const innerExpr = new LinearExpr(new Map([["x", Fraction.from(innerA)]]), Fraction.from(innerB));
    const canon = `${outer}(${innerExpr.toCanonical()})`;
    const ansLatex = `${outer}(${innerExpr.toLatex()})`;

    return makeProblem("U3.S4", seed, mode, variant || (negGcf ? "neg_gcf" : "pos_gcf"), {
      inputType: "expression",
      promptText: negGcf
        ? "Factor out the negative greatest common factor (GCF):"
        : "Factor out the greatest common factor (GCF):",
      promptLatex: expanded.toLatex(),
      answer: {
        type: "expression",
        canonical: canon,
        latex: ansLatex,
        variables: ["x"],
        meta: { requireFactored: true, gcf: g, requireNegativeGcf: negGcf }
      },
      hints: [
        `Hint 1 (First Move): Find the GCF of ${Math.abs(leadCoeff)} and ${Math.abs(constCoeff)}, which is ${g}${negGcf ? " (pull out -" + g + ")" : ""}.`,
        `Hint 2 (Halfway Checkpoint): Divide each term by ${outer} to find the expression inside the parentheses.`
      ],
      steps: [
        { latex: expanded.toLatex(), annotation: `GCF of ${Math.abs(leadCoeff)} and ${Math.abs(constCoeff)} is ${g}.` },
        { latex: ansLatex, annotation: `Divide each term by ${outer} and check by distributing back.` }
      ],
      misconceptions: [
        { tag: "neg_gcf_inner_sign_err", match: `${outer}(${innerA}x ${innerB > 0 ? "-" : "+"} ${Math.abs(innerB)})`, feedback: `Check the inner sign when dividing ${constCoeff} by ${outer}.` }
      ]
    });
  };

  GENERATORS["U3.S5"] = function (rng, seed, mode, variant) {
    const k = rng.int(3, 12);
    const mult = rng.pick([
      { word: "twice", m: 2 },
      { word: "three times", m: 3 },
      { word: "four times", m: 4 }
    ]);
    const kind = rng.pick(["less_than", "half_sum", "decreased_by"]);

    if (kind === "less_than") {
      const promptText = `Translate into an algebraic expression: "${k} less than ${mult.word} a number n"`;
      const correct = { label: `${mult.m}n - ${k}`, latex: `${mult.m}n - ${k}` };
      const choices = buildChoices(rng, correct, [
        { label: `${k} - ${mult.m}n`, latex: `${k} - ${mult.m}n`, misconceptionTag: "subtraction_reversal", feedback: `"${k} less than X" means subtract ${k} FROM X (${mult.m}n - ${k}), not ${k} - ${mult.m}n.` },
        { label: `${mult.m}(n - ${k})`, latex: `${mult.m}(n - ${k})`, misconceptionTag: "grouping_omission", feedback: `"${mult.word} a number" multiplies only n, not (n - ${k}).` },
        { label: `${k} < ${mult.m}n`, latex: `${k} < ${mult.m}n`, misconceptionTag: "inequality_confusion", feedback: `"less than" (without "is") means subtraction, not the inequality symbol <.` }
      ]);
      const isDrill = mode === "drill";
      return makeProblem("U3.S5", seed, mode, variant || kind, {
        inputType: isDrill ? "choice4" : "expression",
        promptText,
        promptLatex: `\\text{“}${k}\\text{ less than ${mult.word} }n\\text{”}`,
        answer: { type: "expression", canonical: `${mult.m}n - ${k}`, latex: `${mult.m}n - ${k}`, variables: ["n"], meta: {} },
        choices: isDrill ? choices : null,
        hints: [
          `Hint 1 (First Move): "less than" reverses the order—start with "${mult.word} n" (${mult.m}n).`,
          `Hint 2 (Halfway Checkpoint): Subtract ${k} from ${mult.m}n.`
        ],
        steps: [
          { latex: `${mult.m}n`, annotation: `"${mult.word} a number n" translates to ${mult.m}n.` },
          { latex: `${mult.m}n - ${k}`, annotation: `"${k} less than ${mult.m}n" subtracts ${k} at the end.` }
        ],
        misconceptions: [
          { tag: "subtraction_reversal", match: `${k} - ${mult.m}n`, feedback: `"${k} less than ${mult.m}n" means ${mult.m}n - ${k}, not ${k} - ${mult.m}n.` },
          { tag: "grouping_omission", match: `${mult.m}(n - ${k})`, feedback: `Multiply n by ${mult.m} first, then subtract ${k}.` }
        ]
      });
    }

    if (kind === "half_sum") {
      const promptText = `Translate into an algebraic expression: "half the sum of a number n and ${k}"`;
      const canon = `(1/2)n + ${new Fraction(k, 2).toCanonical()}`;
      const displayLatex = `\\frac{1}{2}(n + ${k})`;
      const choices = buildChoices(rng, { label: `(1/2)(n + ${k})`, latex: displayLatex }, [
        { label: `(1/2)n + ${k}`, latex: `\\frac{1}{2}n + ${k}`, misconceptionTag: "grouping_omission", feedback: `"half THE SUM" requires parentheses around (n + ${k}).` },
        { label: `2(n + ${k})`, latex: `2(n + ${k})`, misconceptionTag: "grouping_omission", feedback: `"half" means multiply by 1/2 (or divide by 2), not multiply by 2.` },
        { label: `(1/2)(n - ${k})`, latex: `\\frac{1}{2}(n - ${k})`, misconceptionTag: "subtraction_reversal", feedback: `"sum" means addition (+), not subtraction.` }
      ]);
      const isDrill = mode === "drill";
      return makeProblem("U3.S5", seed, mode, variant || kind, {
        inputType: isDrill ? "choice4" : "expression",
        promptText,
        promptLatex: `\\text{“half the sum of }n\\text{ and }${k}\\text{”}`,
        answer: { type: "expression", canonical: canon, latex: displayLatex, variables: ["n"], meta: {} },
        choices: isDrill ? choices : null,
        hints: [
          `Hint 1 (First Move): "the sum of n and ${k}" must be grouped as (n + ${k}).`,
          `Hint 2 (Halfway Checkpoint): Take half of the grouped sum: (1/2)(n + ${k}).`
        ],
        steps: [
          { latex: `n + ${k}`, annotation: `Translate "the sum of n and ${k}".` },
          { latex: displayLatex, annotation: "Multiply the entire sum by 1/2." }
        ],
        misconceptions: [
          { tag: "grouping_omission", match: `(1/2)n + ${k}`, feedback: `Wrap (n + ${k}) in parentheses before taking half.` }
        ]
      });
    }

    // "k decreased by mult.word n"
    const promptText = `Translate into an algebraic expression: "${k} decreased by ${mult.word} a number n"`;
    const correct = { label: `${k} - ${mult.m}n`, latex: `${k} - ${mult.m}n` };
    const choices = buildChoices(rng, correct, [
      { label: `${mult.m}n - ${k}`, latex: `${mult.m}n - ${k}`, misconceptionTag: "subtraction_reversal", feedback: `"${k} decreased by X" keeps the order: ${k} - X.` },
      { label: `${k} + ${mult.m}n`, latex: `${k} + ${mult.m}n`, misconceptionTag: "subtraction_reversal", feedback: `"decreased by" means subtract, not add.` },
      { label: `${mult.m}(${k} - n)`, latex: `${mult.m}(${k} - n)`, misconceptionTag: "grouping_omission", feedback: `Only n is multiplied by ${mult.m}.` }
    ]);
    const isDrill = mode === "drill";
    return makeProblem("U3.S5", seed, mode, variant || kind, {
      inputType: isDrill ? "choice4" : "expression",
      promptText,
      promptLatex: `\\text{“}${k}\\text{ decreased by ${mult.word} }n\\text{”}`,
      answer: { type: "expression", canonical: `${k} - ${mult.m}n`, latex: `${k} - ${mult.m}n`, variables: ["n"], meta: {} },
      choices: isDrill ? choices : null,
      hints: [
        `Hint 1 (First Move): "decreased by" keeps the left-to-right order—start with ${k}.`,
        `Hint 2 (Halfway Checkpoint): Subtract ${mult.m}n from ${k}.`
      ],
      steps: [
        { latex: `${k} - ${mult.m}n`, annotation: `Start with ${k} and subtract ${mult.m}n.` }
      ],
      misconceptions: [
        { tag: "subtraction_reversal", match: `${mult.m}n - ${k}`, feedback: `"${k} decreased by ${mult.m}n" keeps the order: ${k} - ${mult.m}n.` }
      ]
    });
  };

  // ---- UNIT 4: Linear Equations in One Variable ----

  GENERATORS["U4.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["neg_two_step", "frac_coeff", "frac_bar"]);

    if (kind === "frac_coeff") {
      const q = rng.pick([2, 3, 4, 5]);
      const p = sampleWithGuard(50, () => {
        const v = rng.int(2, q + 2);
        return gcd(v, q) === 1 ? v : null;
      }, () => 3);
      const k = rng.nonZeroInt(-4, 4);
      const xAns = q * k;
      const b = rng.nonZeroInt(-9, 9);
      const c = -p * k + b;
      const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;
      return makeProblem("U4.S1", seed, mode, variant || kind, {
        inputType: "equation",
        promptText: "Solve for x:",
        promptLatex: `-\\frac{${p}}{${q}}x${bStr} = ${c}`,
        answer: { type: "equation", canonical: `x = ${xAns}`, latex: `x = ${xAns}`, variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): ${b > 0 ? "Subtract " + b : "Add " + (-b)} on both sides to isolate the x-term.`,
          `Hint 2 (Halfway Checkpoint): You get -\\frac{${p}}{${q}}x = ${c - b}. Multiply both sides by the reciprocal -\\frac{${q}}{${p}}.`
        ],
        steps: [
          { latex: `-\\frac{${p}}{${q}}x = ${c - b}`, annotation: "Undo the constant term first." },
          { latex: `x = ${c - b} \\cdot \\left(-\\frac{${q}}{${p}}\\right) = ${xAns}`, annotation: "Multiply both sides by the negative reciprocal." }
        ],
        misconceptions: [
          { tag: "sign_divide_err", match: String(-xAns), feedback: "Watch the sign when multiplying by a negative reciprocal." }
        ]
      });
    }

    if (kind === "frac_bar") {
      const b = rng.pick([2, 3, 4, 5, -2, -3, -4]);
      const c = rng.nonZeroInt(-6, 6);
      const a = rng.nonZeroInt(-8, 8);
      const xAns = b * c + a;
      const numStr = a > 0 ? `x - ${a}` : `x + ${-a}`;
      return makeProblem("U4.S1", seed, mode, variant || kind, {
        inputType: "equation",
        promptText: "Solve for x:",
        promptLatex: `\\frac{${numStr}}{${b}} = ${c}`,
        answer: { type: "equation", canonical: `x = ${xAns}`, latex: `x = ${xAns}`, variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Clear the denominator first by multiplying both sides by ${b}.`,
          `Hint 2 (Halfway Checkpoint): ${numStr} = ${b * c}. Now isolate x.`
        ],
        steps: [
          { latex: `${numStr} = ${b * c}`, annotation: `Multiply both sides by ${b}.` },
          { latex: `x = ${xAns}`, annotation: a > 0 ? `Add ${a} to both sides.` : `Subtract ${-a} from both sides.` }
        ],
        misconceptions: [
          { tag: "wrong_inverse_op", match: String(b * c - a), feedback: "Check the inverse operation for the constant term." }
        ]
      });
    }

    // -ax + b = c
    const a = rng.int(2, 7);
    const xAns = rng.nonZeroInt(-9, 9);
    const b = rng.nonZeroInt(-12, 12);
    const c = -a * xAns + b;
    const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;
    return makeProblem("U4.S1", seed, mode, variant || "neg_two_step", {
      inputType: "equation",
      promptText: "Solve for x:",
      promptLatex: `-${a}x${bStr} = ${c}`,
      answer: { type: "equation", canonical: `x = ${xAns}`, latex: `x = ${xAns}`, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Undo ${b > 0 ? "+ " + b : "- " + (-b)} on both sides.`,
        `Hint 2 (Halfway Checkpoint): -${a}x = ${c - b}. Divide both sides by -${a}.`
      ],
      steps: [
        { latex: `-${a}x = ${c - b}`, annotation: "Isolate the variable term." },
        { latex: `x = ${xAns}`, annotation: `Divide both sides by -${a}.` }
      ],
      misconceptions: [
        { tag: "sign_divide_err", match: String(-xAns), feedback: `Divide by -${a}, keeping track of the negative sign.` }
      ]
    });
  };

  GENERATORS["U4.S2"] = function (rng, seed, mode, variant) {
    // Multi-step c - d(ax - b) = e; 60% integer / 40% reduced fraction (denom <= 9)
    const wantFrac = variant === "frac_sol" ? true : rng.next() < 0.4;
    const tuple = sampleWithGuard(
      100,
      () => {
        const c = rng.int(2, 10);
        const d = rng.int(2, 4);
        const a = rng.int(2, 4);
        const b = rng.int(1, 6);
        const coeff = -d * a; // negative
        if (wantFrac) {
          const e = rng.nonZeroInt(-15, 15);
          const rhs = e - (c + d * b);
          const ans = new Fraction(rhs, coeff);
          if (ans.d === 1 || ans.d > 9 || Math.abs(ans.n) > 25) return null;
          return { c, d, a, b, e, ans };
        } else {
          const xInt = rng.nonZeroInt(-7, 7);
          const e = c - d * (a * xInt - b);
          return { c, d, a, b, e, ans: new Fraction(xInt, 1) };
        }
      },
      () => ({ c: 5, d: 2, a: 3, b: 4, e: 1, ans: new Fraction(2, 1) })
    );

    const { c, d, a, b, e, ans } = tuple;
    const constSum = c + d * b;
    return makeProblem("U4.S2", seed, mode, variant || (wantFrac ? "frac_sol" : "int_sol"), {
      inputType: "equation",
      promptText: "Solve for x (leave non-integers as reduced improper fractions):",
      promptLatex: `${c} - ${d}(${a}x - ${b}) = ${e}`,
      answer: { type: "equation", canonical: `x = ${ans.toCanonical()}`, latex: `x = ${ans.toLatex()}`, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Do not compute ${c} - ${d} first—distribute -${d} across (${a}x - ${b}).`,
        `Hint 2 (Halfway Checkpoint): After distributing and combining constants, you should have -${d * a}x + ${constSum} = ${e}.`
      ],
      steps: [
        { latex: `${c} - ${d * a}x + ${d * b} = ${e}`, annotation: `Distribute -${d} to both ${a}x and -${b}.` },
        { latex: `-${d * a}x + ${constSum} = ${e}`, annotation: `Combine constants: ${c} + ${d * b} = ${constSum}.` },
        { latex: `-${d * a}x = ${e - constSum}`, annotation: `Subtract ${constSum} from both sides.` },
        { latex: `x = ${ans.toLatex()}`, annotation: `Divide by -${d * a} and reduce.` }
      ],
      misconceptions: [
        { tag: "partial_distribution_sign", match: new Fraction(e - (c - d * b), -d * a).toCanonical(), feedback: `Check the distribution sign: (-${d})(-${b}) = +${d * b}.` },
        { tag: "inverted_final_division", match: ans.isZero() ? "999" : Fraction.ONE.div(ans).toCanonical(), feedback: `Divide the constant by the coefficient (-${d * a}), not the other way around.` }
      ]
    });
  };

  GENERATORS["U4.S3"] = function (rng, seed, mode, variant) {
    // 70% unique (incl. x = 0), 15% Identity, 15% Contradiction
    const kind =
      variant && ["unique", "zero_sol", "identity", "contradiction"].includes(variant)
        ? variant
        : rng.weightedPick([
            { value: "unique", weight: 55 },
            { value: "zero_sol", weight: 15 },
            { value: "identity", weight: 15 },
            { value: "contradiction", weight: 15 }
          ]);

    if (kind === "identity") {
      const a = rng.int(2, 5);
      const b = rng.nonZeroInt(-6, 6);
      const c = rng.nonZeroInt(-5, 5);
      const inner = b > 0 ? `x + ${b}` : `x - ${-b}`;
      const cStr = c > 0 ? ` + ${c}` : ` - ${-c}`;
      const rhsConst = a * b + c;
      const rhsStr = rhsConst === 0 ? `${a}x` : rhsConst > 0 ? `${a}x + ${rhsConst}` : `${a}x - ${-rhsConst}`;
      return makeProblem("U4.S3", seed, mode, "identity", {
        inputType: "equation",
        promptText: "Solve for x (or state No Solution / All Real Numbers):",
        promptLatex: `${a}(${inner})${cStr} = ${rhsStr}`,
        answer: { type: "equation", canonical: "INFINITE", latex: "\\text{All Real Numbers}", variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Distribute ${a} on the left side and combine constants.`,
          "Hint 2 (Halfway Checkpoint): Both sides simplify to the exact same expression—subtracting the x-terms gives a true identity."
        ],
        steps: [
          { latex: `${rhsStr} = ${rhsStr}`, annotation: "Distribute and combine like terms on the left." },
          { latex: `${rhsConst} = ${rhsConst} \\implies \\text{All Real Numbers}`, annotation: "A true statement with no variable means every real number is a solution." }
        ],
        misconceptions: [
          { tag: "identity_contradiction_swap", match: "NO_SOLUTION", feedback: "Both sides are identical (true for all x), so the answer is All Real Numbers, not No Solution." }
        ]
      });
    }

    if (kind === "contradiction") {
      const a = rng.int(2, 5);
      const b = rng.nonZeroInt(-5, 5);
      const diff = rng.nonZeroInt(-6, 6);
      const inner = b > 0 ? `x + ${b}` : `x - ${-b}`;
      const rhsConst = a * b + diff;
      const rhsStr = rhsConst === 0 ? `${a}x` : rhsConst > 0 ? `${a}x + ${rhsConst}` : `${a}x - ${-rhsConst}`;
      return makeProblem("U4.S3", seed, mode, "contradiction", {
        inputType: "equation",
        promptText: "Solve for x (or state No Solution / All Real Numbers):",
        promptLatex: `${a}(${inner}) = ${rhsStr}`,
        answer: { type: "equation", canonical: "NO_SOLUTION", latex: "\\text{No Solution}", variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Distribute ${a} on the left side.`,
          `Hint 2 (Halfway Checkpoint): Subtract ${a}x from both sides to get ${a * b} = ${rhsConst}, which is false.`
        ],
        steps: [
          { latex: `${a}x ${a * b >= 0 ? "+" : "-"} ${Math.abs(a * b)} = ${rhsStr}`, annotation: `Distribute ${a}.` },
          { latex: `${a * b} = ${rhsConst} \\implies \\text{No Solution}`, annotation: "A false statement means no value of x can satisfy the equation." }
        ],
        misconceptions: [
          { tag: "identity_contradiction_swap", match: "INFINITE", feedback: `${a * b} = ${rhsConst} is false, so there is No Solution.` }
        ]
      });
    }

    if (kind === "zero_sol") {
      const a = rng.int(3, 8);
      const c = rng.int(1, a - 1);
      const b = rng.nonZeroInt(-9, 9);
      const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;
      return makeProblem("U4.S3", seed, mode, "zero_sol", {
        inputType: "equation",
        promptText: "Solve for x (or state No Solution / All Real Numbers):",
        promptLatex: `${a}x${bStr} = ${c === 1 ? "" : c}x${bStr}`,
        answer: { type: "equation", canonical: "x = 0", latex: "x = 0", variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Subtract ${c === 1 ? "" : c}x from both sides and cancel ${b}.`,
          `Hint 2 (Halfway Checkpoint): You get ${a - c}x = 0. Dividing 0 by ${a - c} gives x = 0 (a valid unique solution!).`
        ],
        steps: [
          { latex: `${fmtLinearLatex(a - c, 0, "x")} = 0`, annotation: "Collect x-terms on the left and constants on the right." },
          { latex: `x = 0`, annotation: "0 is a real number—this is NOT No Solution." }
        ],
        misconceptions: [
          { tag: "zero_solution_as_none", match: "NO_SOLUTION", feedback: `${a - c}x = 0 has the valid solution x = 0; it is NOT No Solution.` }
        ]
      });
    }

    // Standard unique solution with variables on both sides
    const tuple = sampleWithGuard(
      100,
      () => {
        const a = rng.nonZeroInt(-7, 7);
        const c = rng.nonZeroInt(-7, 7);
        if (Math.abs(a - c) < 2) return null;
        const xAns = rng.nonZeroInt(-8, 8);
        const b = rng.nonZeroInt(-12, 12);
        const d = (a - c) * xAns + b;
        if (Math.abs(d) > 30) return null;
        return { a, b, c, d, xAns };
      },
      () => ({ a: 5, b: -3, c: 2, d: 9, xAns: 4 })
    );
    const lhs = fmtLinearLatex(tuple.a, tuple.b, "x");
    const rhs = fmtLinearLatex(tuple.c, tuple.d, "x");
    return makeProblem("U4.S3", seed, mode, "unique", {
      inputType: "equation",
      promptText: "Solve for x (or state No Solution / All Real Numbers):",
      promptLatex: `${lhs} = ${rhs}`,
      answer: { type: "equation", canonical: `x = ${tuple.xAns}`, latex: `x = ${tuple.xAns}`, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Move the x-terms to one side by ${tuple.c > 0 ? "subtracting " + tuple.c + "x" : "adding " + (-tuple.c) + "x"} on both sides.`,
        `Hint 2 (Halfway Checkpoint): ${tuple.a - tuple.c}x = ${tuple.d - tuple.b}.`
      ],
      steps: [
        { latex: `${tuple.a - tuple.c}x ${tuple.b >= 0 ? "+" : "-"} ${Math.abs(tuple.b)} = ${tuple.d}`, annotation: "Collect x-terms on the left." },
        { latex: `${tuple.a - tuple.c}x = ${tuple.d - tuple.b}`, annotation: "Collect constants on the right." },
        { latex: `x = ${tuple.xAns}`, annotation: `Divide both sides by ${tuple.a - tuple.c}.` }
      ],
      misconceptions: tuple.a + tuple.c !== 0 ? [
        { tag: "same_side_sign_flip", match: new Fraction(tuple.d - tuple.b, tuple.a + tuple.c).toCanonical(), feedback: "Use the inverse operation when moving a term across the equals sign." }
      ] : []
    });
  };

  GENERATORS["U4.S4"] = function (rng, seed, mode, variant) {
    const isDec = variant === "decimal" ? true : variant === "fraction" ? false : rng.next() < 0.3;

    if (isDec) {
      const tuple = sampleWithGuard(
        100,
        () => {
          const a = rng.pick([2, 3, 4, 5, 6, 8]); // tenths
          const c = rng.pick([1, 2, 3, 4, 5]);
          if (a === c) return null;
          const xAns = rng.nonZeroInt(-8, 8);
          const k = rng.nonZeroInt(-5, 5); // standalone integer constant!
          const d = (a - c) * xAns + 10 * k;
          if (d === 0 || Math.abs(d) > 80) return null;
          return { a, c, k, d, xAns };
        },
        () => ({ a: 5, c: 2, k: -3, d: -18, xAns: 4 })
      );
      const aStr = new Fraction(tuple.a, 10).toExactDecimalString();
      const cStr = new Fraction(tuple.c, 10).toExactDecimalString();
      const dStr = new Fraction(tuple.d, 10).toExactDecimalString();
      const kStr = tuple.k > 0 ? ` + ${tuple.k}` : ` - ${-tuple.k}`;
      return makeProblem("U4.S4", seed, mode, "decimal", {
        inputType: "equation",
        promptText: "Clear the decimals and solve for x:",
        promptLatex: `${aStr}x${kStr} = ${cStr}x ${tuple.d >= 0 ? "+" : "-"} ${new Fraction(Math.abs(tuple.d), 10).toExactDecimalString()}`,
        answer: { type: "equation", canonical: `x = ${tuple.xAns}`, latex: `x = ${tuple.xAns}`, variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Multiply EVERY term—including the standalone integer ${tuple.k}—by 10.`,
          `Hint 2 (Halfway Checkpoint): After multiplying by 10: ${tuple.a}x ${tuple.k >= 0 ? "+" : "-"} ${Math.abs(tuple.k * 10)} = ${tuple.c}x ${tuple.d >= 0 ? "+" : "-"} ${Math.abs(tuple.d)}.`
        ],
        steps: [
          { latex: `${fmtLinearLatex(tuple.a, tuple.k * 10, "x")} = ${fmtLinearLatex(tuple.c, tuple.d, "x")}`, annotation: "Multiply every term by 10 to clear tenths." },
          { latex: `${fmtLinearLatex(tuple.a - tuple.c, 0, "x")} = ${tuple.d - tuple.k * 10}`, annotation: "Collect x-terms and constants." },
          { latex: `x = ${tuple.xAns}`, annotation: `Divide by ${tuple.a - tuple.c}.` }
        ],
        misconceptions: [
          { tag: "forgot_scale_constant", match: new Fraction(tuple.d - tuple.k, tuple.a - tuple.c).toCanonical(), feedback: `Don't forget to multiply the standalone integer ${tuple.k} by 10 too!` }
        ]
      });
    }

    // Clear fractions with mandatory standalone integer constant, LCD in {4,6,8,10,12}
    const lcdChoices = [
      { lcd: 6, d1: 3, d2: 2 },
      { lcd: 8, d1: 4, d2: 8 },
      { lcd: 10, d1: 5, d2: 2 },
      { lcd: 12, d1: 4, d2: 3 },
      { lcd: 12, d1: 6, d2: 4 },
      { lcd: 4, d1: 2, d2: 4 }
    ];
    const tuple = sampleWithGuard(
      100,
      () => {
        const cfg = rng.pick(lcdChoices);
        const n1 = rng.int(1, cfg.d1 - 1);
        const n2 = rng.int(1, cfg.d2 - 1);
        if (gcd(n1, cfg.d1) !== 1 || gcd(n2, cfg.d2) !== 1) return null;
        const m1 = n1 * (cfg.lcd / cfg.d1);
        const m2 = n2 * (cfg.lcd / cfg.d2);
        if (m1 === m2) return null;
        const k1 = rng.nonZeroInt(-5, 5); // mandatory standalone integer constant
        const k2 = rng.nonZeroInt(-5, 5);
        const diff = m1 - m2;
        const rhsCleared = (k2 - k1) * cfg.lcd;
        const ans = new Fraction(rhsCleared, diff);
        if (ans.d > 8 || Math.abs(ans.n) > 40) return null;
        return { cfg, n1, n2, m1, m2, k1, k2, ans };
      },
      () => ({ cfg: { lcd: 6, d1: 3, d2: 2 }, n1: 2, n2: 1, m1: 4, m2: 3, k1: -4, k2: 1, ans: new Fraction(30, 1) })
    );

    const { cfg, n1, n2, m1, m2, k1, k2, ans } = tuple;
    const f1 = new Fraction(n1, cfg.d1);
    const f2 = new Fraction(n2, cfg.d2);
    const k1Str = k1 > 0 ? ` + ${k1}` : ` - ${-k1}`;
    const k2Str = k2 > 0 ? ` + ${k2}` : ` - ${-k2}`;
    return makeProblem("U4.S4", seed, mode, "fraction", {
      inputType: "equation",
      promptText: "Clear the fractions using the LCD and solve for x:",
      promptLatex: `${f1.toLatex()}x${k1Str} = ${f2.toLatex()}x${k2Str}`,
      answer: { type: "equation", canonical: `x = ${ans.toCanonical()}`, latex: `x = ${ans.toLatex()}`, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Multiply EVERY term—including ${k1} and ${k2}—by the LCD = ${cfg.lcd}.`,
        `Hint 2 (Halfway Checkpoint): Clearing gives ${m1}x ${k1 >= 0 ? "+" : "-"} ${Math.abs(k1 * cfg.lcd)} = ${m2}x ${k2 >= 0 ? "+" : "-"} ${Math.abs(k2 * cfg.lcd)}.`
      ],
      steps: [
        { latex: `${fmtLinearLatex(m1, k1 * cfg.lcd, "x")} = ${fmtLinearLatex(m2, k2 * cfg.lcd, "x")}`, annotation: `Multiply every term by LCD = ${cfg.lcd}.` },
        { latex: `${fmtLinearLatex(m1 - m2, 0, "x")} = ${(k2 - k1) * cfg.lcd}`, annotation: "Collect x-terms and constants." },
        { latex: `x = ${ans.toLatex()}`, annotation: `Divide by ${m1 - m2} and reduce.` }
      ],
      misconceptions: [
        { tag: "forgot_scale_constant", match: new Fraction(k2 - k1, m1 - m2).toCanonical(), feedback: `You must multiply standalone integer constants (${k1} and ${k2}) by the LCD (${cfg.lcd}) too!` }
      ]
    });
  };

  GENERATORS["U4.S5"] = function (rng, seed, mode, variant) {
    // Weight Ax + By = C for y at 30% (Unit 8 bridge)
    const formulas = [
      {
        weight: 30,
        id: "std_linear",
        promptText: "Solve the literal equation for y:",
        promptLatex: "Ax + By = C",
        targetVar: "y",
        variables: ["A", "B", "C", "x", "y"],
        canonical: "y = (C - Ax)/B",
        latex: "y = \\frac{C - Ax}{B}",
        hints: [
          "Hint 1 (First Move): Subtract Ax from both sides to isolate the By term.",
          "Hint 2 (Halfway Checkpoint): By = C - Ax; divide the entire right side by B."
        ],
        steps: [
          { latex: "By = C - Ax", annotation: "Subtract Ax from both sides." },
          { latex: "y = \\frac{C - Ax}{B}", annotation: "Divide both sides by B." }
        ],
        distractors: [
          { label: "y = C/B - Ax", latex: "y = \\frac{C}{B} - Ax", misconceptionTag: "literal_partial_divide", feedback: "Divide EVERY term on the right side by B, not just C." },
          { label: "y = (C + Ax)/B", latex: "y = \\frac{C + Ax}{B}", misconceptionTag: "literal_sign_flip", feedback: "Subtract Ax from both sides, rather than adding Ax." },
          { label: "y = B(C - Ax)", latex: "y = B(C - Ax)", misconceptionTag: "literal_wrong_inverse", feedback: "Undo multiplication by B with division, not multiplication." }
        ]
      },
      {
        weight: 14,
        id: "dist_rate",
        promptText: "Solve the formula for t:",
        promptLatex: "d = rt",
        targetVar: "t",
        variables: ["d", "r", "t"],
        canonical: "t = d/r",
        latex: "t = \\frac{d}{r}",
        hints: [
          "Hint 1 (First Move): r is multiplied by t; use the inverse operation.",
          "Hint 2 (Halfway Checkpoint): Divide both sides by r."
        ],
        steps: [{ latex: "t = \\frac{d}{r}", annotation: "Divide both sides by r." }],
        distractors: [
          { label: "t = r/d", latex: "t = \\frac{r}{d}", misconceptionTag: "literal_wrong_inverse", feedback: "Divide d by r, not r by d." },
          { label: "t = d - r", latex: "t = d - r", misconceptionTag: "literal_wrong_inverse", feedback: "r and t are multiplied, so divide rather than subtract." },
          { label: "t = dr", latex: "t = dr", misconceptionTag: "literal_wrong_inverse", feedback: "Divide by r instead of multiplying by r." }
        ]
      },
      {
        weight: 14,
        id: "tri_area",
        promptText: "Solve the triangle area formula for h:",
        promptLatex: "A = \\frac{1}{2}bh",
        targetVar: "h",
        variables: ["A", "b", "h"],
        canonical: "h = (2A)/b",
        latex: "h = \\frac{2A}{b}",
        hints: [
          "Hint 1 (First Move): Multiply both sides by 2 to clear the 1/2.",
          "Hint 2 (Halfway Checkpoint): 2A = bh; now divide both sides by b."
        ],
        steps: [
          { latex: "2A = bh", annotation: "Multiply both sides by 2." },
          { latex: "h = \\frac{2A}{b}", annotation: "Divide both sides by b." }
        ],
        distractors: [
          { label: "h = A/(2b)", latex: "h = \\frac{A}{2b}", misconceptionTag: "literal_wrong_inverse", feedback: "Multiply by 2 to clear 1/2, rather than dividing by 2." },
          { label: "h = 2A - b", latex: "h = 2A - b", misconceptionTag: "literal_wrong_inverse", feedback: "Divide by b since b is multiplied by h." },
          { label: "h = b/(2A)", latex: "h = \\frac{b}{2A}", misconceptionTag: "literal_wrong_inverse", feedback: "Keep 2A in the numerator and divide by b." }
        ]
      },
      {
        weight: 14,
        id: "rect_perim",
        promptText: "Solve the perimeter formula for w:",
        promptLatex: "P = 2l + 2w",
        targetVar: "w",
        variables: ["P", "l", "w"],
        canonical: "w = (P - 2l)/2",
        latex: "w = \\frac{P - 2l}{2}",
        hints: [
          "Hint 1 (First Move): Subtract 2l from both sides.",
          "Hint 2 (Halfway Checkpoint): 2w = P - 2l; divide the entire left/right side by 2."
        ],
        steps: [
          { latex: "P - 2l = 2w", annotation: "Subtract 2l from both sides." },
          { latex: "w = \\frac{P - 2l}{2}", annotation: "Divide both sides by 2." }
        ],
        distractors: [
          { label: "w = P/2 - 2l", latex: "w = \\frac{P}{2} - 2l", misconceptionTag: "literal_partial_divide", feedback: "Divide both P and -2l by 2." },
          { label: "w = (P + 2l)/2", latex: "w = \\frac{P + 2l}{2}", misconceptionTag: "literal_sign_flip", feedback: "Subtract 2l from P rather than adding." },
          { label: "w = P - l", latex: "w = P - l", misconceptionTag: "literal_partial_divide", feedback: "P must also be divided by 2." }
        ]
      },
      {
        weight: 14,
        id: "interest",
        promptText: "Solve the simple interest formula for r:",
        promptLatex: "I = Prt",
        targetVar: "r",
        variables: ["I", "P", "r", "t"],
        canonical: "r = I/(Pt)",
        latex: "r = \\frac{I}{Pt}",
        hints: [
          "Hint 1 (First Move): Both P and t are multiplied by r.",
          "Hint 2 (Halfway Checkpoint): Divide both sides by Pt."
        ],
        steps: [{ latex: "r = \\frac{I}{Pt}", annotation: "Divide both sides by Pt." }],
        distractors: [
          { label: "r = (It)/P", latex: "r = \\frac{It}{P}", misconceptionTag: "literal_wrong_inverse", feedback: "Divide by both P and t." },
          { label: "r = I - Pt", latex: "r = I - Pt", misconceptionTag: "literal_wrong_inverse", feedback: "Use division, not subtraction." },
          { label: "r = (Pt)/I", latex: "r = \\frac{Pt}{I}", misconceptionTag: "literal_wrong_inverse", feedback: "I stays in the numerator." }
        ]
      },
      {
        weight: 14,
        id: "temp_cf",
        promptText: "Solve the temperature formula for F:",
        promptLatex: "C = \\frac{5}{9}(F - 32)",
        targetVar: "F",
        variables: ["C", "F"],
        canonical: "F = (9/5)C + 32",
        latex: "F = \\frac{9}{5}C + 32",
        hints: [
          "Hint 1 (First Move): Multiply both sides by the reciprocal 9/5 first.",
          "Hint 2 (Halfway Checkpoint): (9/5)C = F - 32; now add 32 to both sides."
        ],
        steps: [
          { latex: "\\frac{9}{5}C = F - 32", annotation: "Multiply both sides by 9/5." },
          { latex: "F = \\frac{9}{5}C + 32", annotation: "Add 32 to both sides." }
        ],
        distractors: [
          { label: "F = (5/9)C + 32", latex: "F = \\frac{5}{9}C + 32", misconceptionTag: "literal_wrong_inverse", feedback: "Multiply by the reciprocal 9/5, not 5/9." },
          { label: "F = (9/5)C - 32", latex: "F = \\frac{9}{5}C - 32", misconceptionTag: "literal_sign_flip", feedback: "Add 32 to undo -32." },
          { label: "F = (9/5)(C + 32)", latex: "F = \\frac{9}{5}(C + 32)", misconceptionTag: "literal_partial_divide", feedback: "Clear 5/9 before adding 32." }
        ]
      }
    ];

    const f =
      variant === "std_linear"
        ? formulas[0]
        : rng.weightedPick(formulas.map((item) => ({ value: item, weight: item.weight })));
    const isDrill = mode === "drill";
    const choices = buildChoices(rng, { label: f.canonical, latex: f.latex }, f.distractors);

    return makeProblem("U4.S5", seed, mode, variant || f.id, {
      inputType: isDrill ? "choice4" : "literal",
      promptText: f.promptText,
      promptLatex: f.promptLatex,
      answer: {
        type: "literal",
        canonical: f.canonical,
        latex: f.latex,
        variables: f.variables,
        meta: { targetVar: f.targetVar }
      },
      choices: isDrill ? choices : null,
      hints: f.hints,
      steps: f.steps,
      misconceptions: f.distractors.map((d) => ({ tag: d.misconceptionTag, match: d.label, feedback: d.feedback }))
    });
  };

  GENERATORS["U4.S6"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["flat_rate", "break_even", "perimeter", "consecutive"]);
    const isDrill = mode === "drill";

    if (kind === "break_even") {
      const mAns = rng.int(4, 12);
      const r1 = rng.int(8, 15);
      const r2 = r1 + rng.int(3, 8);
      const f2 = rng.int(10, 30);
      const f1 = f2 + (r2 - r1) * mAns;
      const eqLatex = `${f1} + ${r1}m = ${f2} + ${r2}m`;
      const promptText = `Plan A charges $${f1} upfront plus $${r1}/month. Plan B charges $${f2} upfront plus $${r2}/month. ${isDrill ? "Which equation finds the number of months m when both plans cost the same?" : "After how many months m do both plans cost the same?"}`;
      const choices = buildChoices(rng, { label: eqLatex, latex: eqLatex }, [
        { label: `${r1} + ${f1}m = ${r2} + ${f2}m`, latex: `${r1} + ${f1}m = ${r2} + ${f2}m`, misconceptionTag: "rate_constant_swap", feedback: "Attach m to the monthly rate, not the one-time fee." },
        { label: `(${f1} + ${r1})m = (${f2} + ${r2})m`, latex: `(${f1} + ${r1})m = (${f2} + ${r2})m`, misconceptionTag: "combined_rate_and_fee", feedback: "Do not add the flat fee to the monthly rate." },
        { label: `${f1} - ${r1}m = ${f2} - ${r2}m`, latex: `${f1} - ${r1}m = ${f2} - ${r2}m`, misconceptionTag: "rate_constant_swap", feedback: "Monthly charges add to the total cost." }
      ]);
      return makeProblem("U4.S6", seed, mode, variant || kind, {
        inputType: isDrill ? "choice4" : "equation",
        promptText,
        promptLatex: isDrill ? "\\text{Choose the break-even equation for } m" : eqLatex,
        answer: { type: "equation", canonical: `m = ${mAns}`, latex: `m = ${mAns}`, variables: ["m"], meta: {} },
        choices: isDrill ? choices : null,
        wordScaffold: {
          cluePhrases: [
            { text: `$${f1} upfront`, role: "constant" },
            { text: `$${r1}/month`, role: "rate" },
            { text: `$${f2} upfront`, role: "constant" },
            { text: `$${r2}/month`, role: "rate" }
          ],
          varPrompt: "Define m:",
          varOptions: ["m = number of months", "m = total dollars", "m = monthly fee"],
          modelCanonical: eqLatex,
          modelLatex: eqLatex,
          unitLabel: "months",
          sanityQuestion: `Does ${f1} + ${r1}(${mAns}) equal ${f2} + ${r2}(${mAns})?`,
          sanityAnswer: `Yes, both equal $${f1 + r1 * mAns}.`
        },
        hints: [
          `Hint 1 (First Move): Set Plan A's total (${f1} + ${r1}m) equal to Plan B's total (${f2} + ${r2}m).`,
          `Hint 2 (Halfway Checkpoint): Subtract ${r1}m and ${f2} from both sides: ${f1 - f2} = ${r2 - r1}m.`
        ],
        steps: [
          { latex: eqLatex, annotation: "Set both total cost expressions equal." },
          { latex: `${f1 - f2} = ${r2 - r1}m`, annotation: "Collect constants on the left and m-terms on the right." },
          { latex: `m = ${mAns}`, annotation: `Divide by ${r2 - r1}.` }
        ],
        misconceptions: []
      });
    }

    if (kind === "perimeter") {
      const w = rng.int(4, 14);
      const extra = rng.int(3, 9);
      const P = 2 * w + 2 * (w + extra);
      const eqLatex = `2w + 2(w + ${extra}) = ${P}`;
      const promptText = `A rectangle's length is ${extra} cm more than its width w, and its perimeter is ${P} cm. ${isDrill ? "Which equation models this perimeter?" : "Find the width w (in cm)."}`;
      const choices = buildChoices(rng, { label: eqLatex, latex: eqLatex }, [
        { label: `w + (w + ${extra}) = ${P}`, latex: `w + (w + ${extra}) = ${P}`, misconceptionTag: "perimeter_half_trap", feedback: "Perimeter includes BOTH lengths and BOTH widths (multiply by 2)." },
        { label: `2w + ${extra} = ${P}`, latex: `2w + ${extra} = ${P}`, misconceptionTag: "perimeter_half_trap", feedback: "Both lengths include + " + extra + ", so use 2(w + " + extra + ")." },
        { label: `w(w + ${extra}) = ${P}`, latex: `w(w + ${extra}) = ${P}`, misconceptionTag: "rate_constant_swap", feedback: "Multiplying length by width gives Area, not Perimeter." }
      ]);
      return makeProblem("U4.S6", seed, mode, variant || kind, {
        inputType: isDrill ? "choice4" : "equation",
        promptText,
        promptLatex: isDrill ? `\\text{Perimeter } P = ${P}\\text{ cm}` : eqLatex,
        answer: { type: "equation", canonical: `w = ${w}`, latex: `w = ${w}`, variables: ["w"], meta: {} },
        choices: isDrill ? choices : null,
        wordScaffold: {
          cluePhrases: [
            { text: `${extra} cm more than width w`, role: "expression" },
            { text: `perimeter is ${P} cm`, role: "total" }
          ],
          varPrompt: "Define w:",
          varOptions: ["w = width in cm", "w = perimeter in cm", "w = area in cm²"],
          modelCanonical: eqLatex,
          modelLatex: eqLatex,
          unitLabel: "cm",
          sanityQuestion: `Check: 2(${w}) + 2(${w + extra}) = ${P}?`,
          sanityAnswer: `Yes, ${2 * w} + ${2 * (w + extra)} = ${P}.`
        },
        hints: [
          `Hint 1 (First Move): Use P = 2l + 2w with l = w + ${extra}: ${eqLatex}.`,
          `Hint 2 (Halfway Checkpoint): 4w + ${2 * extra} = ${P}, so 4w = ${P - 2 * extra}.`
        ],
        steps: [
          { latex: eqLatex, annotation: "Substitute l = w + " + extra + " into P = 2w + 2l." },
          { latex: `4w + ${2 * extra} = ${P}`, annotation: "Distribute and combine like terms." },
          { latex: `w = ${w}`, annotation: "Subtract " + 2 * extra + " and divide by 4." }
        ],
        misconceptions: [
          { tag: "perimeter_half_trap", match: String((P - extra) / 2), feedback: "Remember a rectangle has 2 widths and 2 lengths." }
        ]
      });
    }

    if (kind === "consecutive") {
      const n = rng.int(10, 35);
      const sum = 3 * n + 3;
      const eqLatex = `n + (n + 1) + (n + 2) = ${sum}`;
      const promptText = `The sum of three consecutive integers is ${sum}. ${isDrill ? "Which equation finds the smallest integer n?" : "Find the smallest integer n."}`;
      const choices = buildChoices(rng, { label: eqLatex, latex: eqLatex }, [
        { label: `3n = ${sum}`, latex: `3n = ${sum}`, misconceptionTag: "combined_rate_and_fee", feedback: "Consecutive integers increase by 1 each time: n, n+1, n+2." },
        { label: `n + (n + 2) + (n + 4) = ${sum}`, latex: `n + (n + 2) + (n + 4) = ${sum}`, misconceptionTag: "rate_constant_swap", feedback: "Steps of +2 are for consecutive EVEN/ODD integers, not consecutive integers." },
        { label: `3(n + 1) + 2 = ${sum}`, latex: `3(n + 1) + 2 = ${sum}`, misconceptionTag: "combined_rate_and_fee", feedback: "Check the sum of constants: 0 + 1 + 2 = 3." }
      ]);
      return makeProblem("U4.S6", seed, mode, variant || kind, {
        inputType: isDrill ? "choice4" : "equation",
        promptText,
        promptLatex: isDrill ? `\\text{Sum of 3 consecutive integers} = ${sum}` : eqLatex,
        answer: { type: "equation", canonical: `n = ${n}`, latex: `n = ${n}`, variables: ["n"], meta: {} },
        choices: isDrill ? choices : null,
        wordScaffold: {
          cluePhrases: [
            { text: "three consecutive integers", role: "expression" },
            { text: `sum is ${sum}`, role: "total" }
          ],
          varPrompt: "Define n:",
          varOptions: ["n = smallest integer", "n = middle integer", "n = total sum"],
          modelCanonical: eqLatex,
          modelLatex: eqLatex,
          unitLabel: "",
          sanityQuestion: `Does ${n} + ${n + 1} + ${n + 2} = ${sum}?`,
          sanityAnswer: `Yes, ${n} + ${n + 1} + ${n + 2} = ${sum}.`
        },
        hints: [
          `Hint 1 (First Move): Represent the three integers as n, n + 1, and n + 2.`,
          `Hint 2 (Halfway Checkpoint): 3n + 3 = ${sum}, so 3n = ${sum - 3}.`
        ],
        steps: [
          { latex: eqLatex, annotation: "Write the sum of three consecutive integers." },
          { latex: `3n + 3 = ${sum} \\implies n = ${n}`, annotation: "Combine like terms and solve." }
        ],
        misconceptions: []
      });
    }

    // flat_rate
    const flat = rng.int(15, 50);
    const rate = rng.int(4, 12);
    const hAns = rng.int(3, 12);
    const total = flat + rate * hAns;
    const eqLatex = `${flat} + ${rate}h = ${total}`;
    const promptText = `A repair shop charges a $${flat} flat fee plus $${rate} per hour. The bill totals $${total}. ${isDrill ? "Which equation finds the number of hours h?" : "How many hours h did the repair take?"}`;
    const choices = buildChoices(rng, { label: eqLatex, latex: eqLatex }, [
      { label: `${rate} + ${flat}h = ${total}`, latex: `${rate} + ${flat}h = ${total}`, misconceptionTag: "rate_constant_swap", feedback: "Multiply h by the per-hour rate, not the flat fee." },
      { label: `(${flat} + ${rate})h = ${total}`, latex: `(${flat} + ${rate})h = ${total}`, misconceptionTag: "combined_rate_and_fee", feedback: "The flat fee is charged only once, not every hour." },
      { label: `${flat} - ${rate}h = ${total}`, latex: `${flat} - ${rate}h = ${total}`, misconceptionTag: "rate_constant_swap", feedback: "Hourly charges add to the flat fee." }
    ]);
    return makeProblem("U4.S6", seed, mode, variant || "flat_rate", {
      inputType: isDrill ? "choice4" : "equation",
      promptText,
      promptLatex: isDrill ? `\\text{Total bill} = \\$${total}` : eqLatex,
      answer: { type: "equation", canonical: `h = ${hAns}`, latex: `h = ${hAns}`, variables: ["h"], meta: {} },
      choices: isDrill ? choices : null,
      wordScaffold: {
        cluePhrases: [
          { text: `$${flat} flat fee`, role: "constant" },
          { text: `$${rate} per hour`, role: "rate" },
          { text: `totals $${total}`, role: "total" }
        ],
        varPrompt: "Define h:",
        varOptions: ["h = number of hours", "h = flat fee", "h = total cost"],
        modelCanonical: eqLatex,
        modelLatex: eqLatex,
        unitLabel: "hours",
        sanityQuestion: `Check: ${flat} + ${rate}(${hAns}) = ${total}?`,
        sanityAnswer: `Yes, ${flat} + ${rate * hAns} = ${total}.`
      },
      hints: [
        `Hint 1 (First Move): Write Flat Fee + (Rate)(h) = Total: ${eqLatex}.`,
        `Hint 2 (Halfway Checkpoint): Subtract ${flat} from ${total} to get ${rate}h = ${total - flat}.`
      ],
      steps: [
        { latex: eqLatex, annotation: "Model flat fee plus hourly rate." },
        { latex: `${rate}h = ${total - flat} \\implies h = ${hAns}`, annotation: `Subtract ${flat}, then divide by ${rate}.` }
      ],
      misconceptions: []
    });
  };

  // ---- UNIT 5: Linear Inequalities ----

  GENERATORS["U5.S1"] = function (rng, seed, mode, variant) {
    // >= 50% variable on right (-4 >= x)
    const boundary = rng.int(-9, 9);
    const op = rng.pick(["<", "<=", ">", ">="]);
    const varOnRight = variant === "var_right" ? true : rng.next() < 0.6;
    const opLatexMap = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
    const flippedOp = flipInequalityOp(op);

    const promptLatex = varOnRight
      ? `${boundary} ${opLatexMap[flippedOp]} x`
      : `x ${opLatexMap[op]} ${boundary}`;
    const canon = `x ${op} ${boundary}`;
    const ansLatex = `x ${opLatexMap[op]} ${boundary}`;
    const inclusive = op === "<=" || op === ">=";
    const dir = op === ">" || op === ">=" ? "right" : "left";

    const isDrill = mode === "drill";
    const choices = buildChoices(rng, { label: canon, latex: ansLatex }, [
      { label: `x ${flippedOp} ${boundary}`, latex: `x ${opLatexMap[flippedOp]} ${boundary}`, misconceptionTag: "arrow_tip_shading", feedback: "Read from the variable x, not from the direction the arrow points when x is on the right." },
      { label: `x ${inclusive ? op[0] : op + "="} ${boundary}`, latex: `x ${opLatexMap[inclusive ? op[0] : op + "="]} ${boundary}`, misconceptionTag: "open_closed_circle_swap", feedback: "Closed circle = ≤ or ≥; open circle = < or >." },
      { label: `x ${inclusive ? flippedOp[0] : flippedOp + "="} ${boundary}`, latex: `x ${opLatexMap[inclusive ? flippedOp[0] : flippedOp + "="]} ${boundary}`, misconceptionTag: "arrow_tip_shading", feedback: "Check both the circle type and shading direction." }
    ]);

    return makeProblem("U5.S1", seed, mode, variant || (varOnRight ? "var_right" : "var_left"), {
      inputType: isDrill ? "choice4" : "inequality",
      promptText: varOnRight
        ? "Rewrite the inequality with x on the left:"
        : "Write the inequality matching this number-line graph:",
      promptLatex,
      svgData: { type: "numberLine", params: { min: -10, max: 10, boundary, inclusive, direction: dir } },
      answer: { type: "inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: {} },
      choices: isDrill ? choices : null,
      hints: [
        "Hint 1 (First Move): Read the inequality starting from x (if you swap sides, flip the symbol).",
        `Hint 2 (Halfway Checkpoint): The boundary is ${boundary} with a ${inclusive ? "closed" : "open"} circle, shaded ${dir}.`
      ],
      steps: [
        { latex: `${promptLatex} \\iff ${ansLatex}`, annotation: "Always read the inequality from the variable's perspective." }
      ],
      misconceptions: [
        { tag: "arrow_tip_shading", match: `x ${flippedOp} ${boundary}`, feedback: "When x is on the right, swapping x to the left flips the inequality symbol." }
      ]
    });
  };

  GENERATORS["U5.S2"] = function (rng, seed, mode, variant) {
    // Deliberately alternate flip (-4x <= 20) vs no-flip (4x <= -20)
    const shouldFlip = variant === "flip" ? true : variant === "no_flip" ? false : rng.next() < 0.55;
    const a = rng.int(2, 7);
    const coeff = shouldFlip ? -a : a;
    const b = rng.nonZeroInt(-9, 9);
    const xBound = rng.nonZeroInt(-7, 7);
    const op = rng.pick(["<", "<=", ">", ">="]);
    const opLatex = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
    // Ensure RHS is negative on no_flip to expose phantom_sign_flip
    const rhs = shouldFlip ? coeff * xBound + b : -Math.abs(coeff * xBound) + b;
    const realBound = new Fraction(rhs - b, coeff);
    const finalOp = shouldFlip ? flipInequalityOp(op) : op;
    const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;

    const canon = `x ${finalOp} ${realBound.toCanonical()}`;
    const ansLatex = `x ${opLatex[finalOp]} ${realBound.toLatex()}`;
    const wrongOp = flipInequalityOp(finalOp);

    return makeProblem("U5.S2", seed, mode, variant || (shouldFlip ? "flip" : "no_flip"), {
      inputType: "inequality",
      promptText: "Solve the inequality for x:",
      promptLatex: `${coeff}x${bStr} ${opLatex[op]} ${rhs}`,
      answer: { type: "inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): ${b > 0 ? "Subtract " + b : "Add " + (-b)} on both sides (adding/subtracting NEVER flips the inequality).`,
        `Hint 2 (Halfway Checkpoint): You get ${coeff}x ${opLatex[op]} ${rhs - b}. Now divide by ${coeff} (${shouldFlip ? "NEGATIVE → flip symbol!" : "POSITIVE → keep symbol!"}).`
      ],
      steps: [
        { latex: `${coeff}x ${opLatex[op]} ${rhs - b}`, annotation: "Isolate the variable term." },
        { latex: ansLatex, annotation: shouldFlip ? `Divide by negative ${coeff} and FLIP the inequality sign.` : `Divide by positive ${coeff}; KEEP the inequality sign.` }
      ],
      misconceptions: [
        {
          tag: shouldFlip ? "forgot_sign_flip" : "phantom_sign_flip",
          match: `x ${wrongOp} ${realBound.toCanonical()}`,
          feedback: shouldFlip
            ? `Remember to FLIP the inequality symbol when dividing by a negative (${coeff}).`
            : `Do NOT flip the symbol when dividing by a positive (${coeff}), even if the right side is negative!`
        }
      ]
    });
  };

  GENERATORS["U5.S3"] = function (rng, seed, mode, variant) {
    // Embed c - d(ax - b) negative distribution trap and negative final coeff; denoms <= 6
    const tuple = sampleWithGuard(
      100,
      () => {
        const c = rng.int(2, 9);
        const d = rng.int(2, 3);
        const a = rng.int(1, 3);
        const b = rng.int(1, 5);
        const e = rng.nonZeroInt(-12, 12);
        const coeff = -d * a; // negative
        const constSum = c + d * b;
        const bound = new Fraction(e - constSum, coeff);
        if (bound.d > 6 || Math.abs(bound.n) > 25) return null;
        const op = rng.pick(["<", "<=", ">", ">="]);
        return { c, d, a, b, e, coeff, constSum, bound, op };
      },
      () => ({ c: 3, d: 2, a: 1, b: 2, e: 11, coeff: -2, constSum: 7, bound: new Fraction(-2, 1), op: ">" })
    );
    const opLatex = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
    const finalOp = flipInequalityOp(tuple.op);
    const aStr = tuple.a === 1 ? "x" : `${tuple.a}x`;
    const canon = `x ${finalOp} ${tuple.bound.toCanonical()}`;
    const ansLatex = `x ${opLatex[finalOp]} ${tuple.bound.toLatex()}`;

    return makeProblem("U5.S3", seed, mode, variant || "multi_step_ineq", {
      inputType: "inequality",
      promptText: "Solve the inequality for x:",
      promptLatex: `${tuple.c} - ${tuple.d}(${aStr} - ${tuple.b}) ${opLatex[tuple.op]} ${tuple.e}`,
      answer: { type: "inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Distribute -${tuple.d} across (${aStr} - ${tuple.b}) before combining with ${tuple.c}.`,
        `Hint 2 (Halfway Checkpoint): Simplify to ${tuple.coeff}x + ${tuple.constSum} ${opLatex[tuple.op]} ${tuple.e}, then remember to flip when dividing by ${tuple.coeff}.`
      ],
      steps: [
        { latex: `${tuple.c} - ${tuple.d * tuple.a}x + ${tuple.d * tuple.b} ${opLatex[tuple.op]} ${tuple.e}`, annotation: `Distribute -${tuple.d}.` },
        { latex: `${tuple.coeff}x ${opLatex[tuple.op]} ${tuple.e - tuple.constSum}`, annotation: `Combine constants (${tuple.constSum}) and subtract from both sides.` },
        { latex: ansLatex, annotation: `Divide by ${tuple.coeff} and flip the inequality sign.` }
      ],
      misconceptions: [
        { tag: "forgot_sign_flip", match: `x ${tuple.op} ${tuple.bound.toCanonical()}`, feedback: `You divided by negative ${tuple.coeff}, so the inequality symbol must flip.` }
      ]
    });
  };

  GENERATORS["U5.S4"] = function (rng, seed, mode, variant) {
    const isAnd = variant === "and_neg" || variant === "and" ? true : variant === "or" ? false : rng.next() < 0.6;
    const opLatex = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };

    if (isAnd) {
      // Mandatory: on negative middle-coeff AND, force asymmetric bounds (one strict <, one inclusive <=)
      const negMid = variant === "and_neg" ? true : rng.next() < 0.6;
      const m = rng.int(2, 4);
      const lowX = rng.int(-6, 1);
      const highX = rng.int(lowX + 2, 7);
      const b = rng.nonZeroInt(-5, 5);
      const leftStrict = rng.next() < 0.5;

      if (negMid) {
        // -m*x + b lies between (-m*highX + b) and (-m*lowX + b)
        const leftNum = -m * highX + b;
        const rightNum = -m * lowX + b;
        const op1 = leftStrict ? "<" : "<=";
        const op2 = leftStrict ? "<=" : "<"; // forced asymmetric!
        // Dividing by -m flips both: highX >/>= x >=/> lowX => lowX </<= x <=/< highX
        const ansOp1 = leftStrict ? "<=" : "<";
        const ansOp2 = leftStrict ? "<" : "<=";
        const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;
        const canon = `${lowX} ${ansOp1} x ${ansOp2} ${highX}`;
        const ansLatex = `${lowX} ${opLatex[ansOp1]} x ${opLatex[ansOp2]} ${highX}`;
        return makeProblem("U5.S4", seed, mode, "and_neg", {
          inputType: "compound_inequality",
          promptText: "Solve the compound inequality for x:",
          promptLatex: `${leftNum} ${opLatex[op1]} -${m}x${bStr} ${opLatex[op2]} ${rightNum}`,
          answer: { type: "compound_inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: { asymmetric: true } },
          hints: [
            `Hint 1 (First Move): ${b > 0 ? "Subtract " + b : "Add " + (-b)} from ALL THREE parts.`,
            `Hint 2 (Halfway Checkpoint): Divide all three parts by -${m}, flipping BOTH inequality symbols and rewriting least-to-greatest.`
          ],
          steps: [
            { latex: `${leftNum - b} ${opLatex[op1]} -${m}x ${opLatex[op2]} ${rightNum - b}`, annotation: "Isolate -mx in the middle by operating on all three parts." },
            { latex: `${highX} ${opLatex[flipInequalityOp(op1)]} x ${opLatex[flipInequalityOp(op2)]} ${lowX}`, annotation: `Divide all three parts by -${m} and flip BOTH symbols.` },
            { latex: ansLatex, annotation: "Rewrite from smallest to largest." }
          ],
          misconceptions: [
            { tag: "compound_half_flip", match: `${lowX} ${op1} x ${op2} ${highX}`, feedback: "Track both strict (<) and inclusive (≤) symbols carefully when flipping both signs." }
          ]
        });
      }

      const leftNum = m * lowX + b;
      const rightNum = m * highX + b;
      const op1 = leftStrict ? "<" : "<=";
      const op2 = leftStrict ? "<=" : "<";
      const bStr = b > 0 ? ` + ${b}` : ` - ${-b}`;
      const canon = `${lowX} ${op1} x ${op2} ${highX}`;
      const ansLatex = `${lowX} ${opLatex[op1]} x ${opLatex[op2]} ${highX}`;
      return makeProblem("U5.S4", seed, mode, "and_pos", {
        inputType: "compound_inequality",
        promptText: "Solve the compound inequality for x:",
        promptLatex: `${leftNum} ${opLatex[op1]} ${m}x${bStr} ${opLatex[op2]} ${rightNum}`,
        answer: { type: "compound_inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: {} },
        hints: [
          `Hint 1 (First Move): Undo ${b > 0 ? "+ " + b : "- " + (-b)} across ALL THREE parts.`,
          `Hint 2 (Halfway Checkpoint): Divide all three parts by ${m}.`
        ],
        steps: [
          { latex: `${leftNum - b} ${opLatex[op1]} ${m}x ${opLatex[op2]} ${rightNum - b}`, annotation: "Operate on all three parts." },
          { latex: ansLatex, annotation: `Divide all three parts by ${m}.` }
        ],
        misconceptions: []
      });
    }

    // Compound OR
    const a1 = rng.int(2, 4);
    const lowX = rng.int(-7, -1);
    const b1 = rng.nonZeroInt(-6, 6);
    const c1 = a1 * lowX + b1;
    const a2 = rng.int(2, 4);
    const highX = rng.int(1, 7);
    const b2 = rng.nonZeroInt(-6, 6);
    const c2 = a2 * highX + b2;
    const op1 = rng.pick(["<", "<="]);
    const op2 = rng.pick([">", ">="]);
    const b1Str = b1 > 0 ? ` + ${b1}` : ` - ${-b1}`;
    const b2Str = b2 > 0 ? ` + ${b2}` : ` - ${-b2}`;
    const canon = `x ${op1} ${lowX} or x ${op2} ${highX}`;
    const ansLatex = `x ${opLatex[op1]} ${lowX} \\text{ or } x ${opLatex[op2]} ${highX}`;
    return makeProblem("U5.S4", seed, mode, "or", {
      inputType: "compound_inequality",
      promptText: "Solve the compound OR inequality for x:",
      promptLatex: `${a1}x${b1Str} ${opLatex[op1]} ${c1} \\text{ or } ${a2}x${b2Str} ${opLatex[op2]} ${c2}`,
      answer: { type: "compound_inequality", canonical: canon, latex: ansLatex, variables: ["x"], meta: {} },
      hints: [
        "Hint 1 (First Move): Solve each inequality separately, keeping the word 'or' between them.",
        `Hint 2 (Halfway Checkpoint): The left clause gives x ${op1} ${lowX}; now solve the right clause.`
      ],
      steps: [
        { latex: `${a1}x ${opLatex[op1]} ${c1 - b1} \\text{ or } ${a2}x ${opLatex[op2]} ${c2 - b2}`, annotation: "Isolate x-terms in both clauses." },
        { latex: ansLatex, annotation: "Divide each clause by its positive coefficient." }
      ],
      misconceptions: []
    });
  };

  GENERATORS["U5.S5"] = function (rng, seed, mode, variant) {
    const scenarios = [
      { phrase: "at most", op: "<=", v: "w", limit: rng.pick([800, 1200, 1500, 2000]), text: (L) => `An elevator holds at most ${L} lbs. Write an inequality for load w.` },
      { phrase: "at least", op: ">=", v: "s", limit: rng.pick([75, 80, 85, 90]), text: (L) => `You need a score of at least ${L} to pass. Write an inequality for score s.` },
      { phrase: "no more than", op: "<=", v: "c", limit: rng.pick([40, 50, 60, 100]), text: (L) => `Your budget allows no more than $${L}. Write an inequality for cost c.` },
      { phrase: "exceeds", op: ">", v: "h", limit: rng.pick([48, 52, 54, 60]), text: (L) => `A rider's height h must exceed ${L} inches. Write an inequality for h.` },
      { phrase: "fewer than", op: "<", v: "n", limit: rng.pick([12, 15, 20, 25]), text: (L) => `A box holds fewer than ${L} items. Write an inequality for count n.` }
    ];
    const sc = rng.pick(scenarios);
    const opLatex = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
    const allOps = ["<", "<=", ">", ">="];
    const canon = `${sc.v} ${sc.op} ${sc.limit}`;
    const ansLatex = `${sc.v} ${opLatex[sc.op]} ${sc.limit}`;

    const distractors = allOps
      .filter((o) => o !== sc.op)
      .map((o) => ({
        label: `${sc.v} ${o} ${sc.limit}`,
        latex: `${sc.v} ${opLatex[o]} ${sc.limit}`,
        misconceptionTag:
          (sc.op === "<=" && o === "<") || (sc.op === ">=" && o === ">") || (sc.op === ">" && o === ">=") || (sc.op === "<" && o === "<=")
            ? "strict_vs_inclusive_err"
            : "at_most_gt_swap",
        feedback: `"${sc.phrase}" translates to ${sc.op}.`
      }));

    const isDrill = mode === "drill";
    const choices = buildChoices(rng, { label: canon, latex: ansLatex }, distractors);

    return makeProblem("U5.S5", seed, mode, variant || sc.phrase.replace(/\s+/g, "_"), {
      inputType: isDrill ? "choice4" : "inequality",
      promptText: sc.text(sc.limit),
      promptLatex: `\\text{“${sc.phrase} }${sc.limit}\\text{”}`,
      answer: { type: "inequality", canonical: canon, latex: ansLatex, variables: [sc.v], meta: {} },
      choices: isDrill ? choices : null,
      hints: [
        `Hint 1 (First Move): Decide whether ${sc.limit} itself is allowed (inclusive ≤/≥) or excluded (strict </>).`,
        `Hint 2 (Halfway Checkpoint): "${sc.phrase}" corresponds to ${opLatex[sc.op]}.`
      ],
      steps: [
        { latex: ansLatex, annotation: `"${sc.phrase} ${sc.limit}" translates directly to ${sc.v} ${sc.op} ${sc.limit}.` }
      ],
      misconceptions: distractors.map((d) => ({ tag: d.misconceptionTag, match: d.label, feedback: d.feedback }))
    });
  };

  // ---- UNIT 6: Ratios, Proportions & Percent Change ----

  GENERATORS["U6.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["unit_rate", "prop_table"]);

    if (kind === "unit_rate") {
      const rateChoices = [
        new Fraction(3, 1), new Fraction(4, 1), new Fraction(5, 1), new Fraction(6, 1),
        new Fraction(5, 2), new Fraction(7, 2), new Fraction(9, 2), new Fraction(5, 4), new Fraction(9, 4)
      ];
      const rate = rng.pick(rateChoices);
      const mult = rng.int(2, 6);
      const qty = rate.d * mult;
      const total = rate.n * mult;
      const ansStr = rate.toExactDecimalString();
      return makeProblem("U6.S1", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: `A store sells ${qty} lbs of fruit for $${total}. Find the unit rate (dollars per pound):`,
        promptLatex: `\\frac{\\$${total}}{${qty}\\text{ lb}}`,
        answer: { type: "numeric", canonical: rate.toCanonical(), latex: ansStr, variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Divide dollars by pounds: ${total} ÷ ${qty}.`,
          `Hint 2 (Halfway Checkpoint): Reduce \\frac{${total}}{${qty}} = ${rate.toLatex()} = ${ansStr}.`
        ],
        steps: [
          { latex: `\\frac{${total}}{${qty}} = ${rate.toLatex()} = ${ansStr}`, annotation: "Divide total cost by quantity." }
        ],
        misconceptions: [
          { tag: "unit_rate_inverted", match: Fraction.ONE.div(rate).toCanonical(), feedback: "Divide dollars by pounds (cost per 1 lb), not pounds by dollars." }
        ]
      });
    }

    // Proportional table check (choice4 on mobile & desktop)
    const isProp = rng.next() < 0.5;
    const k = rng.int(2, 6);
    const b = isProp ? 0 : rng.int(2, 5);
    const xs = [2, 4, 6];
    const ys = xs.map((x) => k * x + b);
    const tableLatex = `\\begin{array}{c|ccc} x & ${xs[0]} & ${xs[1]} & ${xs[2]} \\\\ \\hline y & ${ys[0]} & ${ys[1]} & ${ys[2]} \\end{array}`;
    const choices = buildChoices(
      rng,
      {
        label: isProp ? `Proportional (k = ${k})` : "Not Proportional",
        latex: isProp ? `\\text{Proportional } (k = ${k})` : "\\text{Not Proportional}"
      },
      isProp
        ? [
            { label: "Not Proportional", latex: "\\text{Not Proportional}", misconceptionTag: "constant_diff_as_proportional", feedback: `Every row has the same ratio y/x = ${k}, so it IS proportional.` },
            { label: `Proportional (k = 1/${k})`, latex: `\\text{Proportional } (k = \\frac{1}{${k}})`, misconceptionTag: "unit_rate_inverted", feedback: `Compute y/x = ${ys[0]}/${xs[0]} = ${k}, not x/y.` },
            { label: `Proportional (k = ${k * 2})`, latex: `\\text{Proportional } (k = ${k * 2})`, misconceptionTag: "constant_diff_as_proportional", feedback: `Divide y by x (${ys[0]} ÷ ${xs[0]} = ${k}), not the step difference Δy.` }
          ]
        : [
            { label: `Proportional (k = ${k})`, latex: `\\text{Proportional } (k = ${k})`, misconceptionTag: "constant_diff_as_proportional", feedback: `A constant change in y does not guarantee proportionality—check y/x: ${ys[0]}/${xs[0]} ≠ ${ys[1]}/${xs[1]}.` },
            { label: `Proportional (k = ${ys[0] / xs[0]})`, latex: `\\text{Proportional } (k = ${new Fraction(ys[0], xs[0]).toLatex()})`, misconceptionTag: "constant_diff_as_proportional", feedback: "Check ALL rows: the ratio y/x changes from row 1 to row 2." },
            { label: `Proportional (k = ${b})`, latex: `\\text{Proportional } (k = ${b})`, misconceptionTag: "constant_diff_as_proportional", feedback: "A nonzero starting offset means the table is not proportional." }
          ]
    );
    return makeProblem("U6.S1", seed, mode, variant || kind, {
      inputType: "choice4",
      promptText: "Determine whether the table represents a proportional relationship:",
      promptLatex: tableLatex,
      choices,
      answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Compute y/x for EVERY column: ${ys[0]}/${xs[0]}, ${ys[1]}/${xs[1]}, and ${ys[2]}/${xs[2]}.`,
        `Hint 2 (Halfway Checkpoint): A table is proportional if and only if y/x is identical in every row.`
      ],
      steps: [
        { latex: `\\frac{${ys[0]}}{${xs[0]}},\\; \\frac{${ys[1]}}{${xs[1]}},\\; \\frac{${ys[2]}}{${xs[2]}}`, annotation: isProp ? `All ratios equal ${k} → Proportional.` : "Ratios are not equal → Not Proportional." }
      ]
    });
  };

  GENERATORS["U6.S2"] = function (rng, seed, mode, variant) {
    // >= 70% binomial numerator; reduced denoms <= 8
    const tuple = sampleWithGuard(
      100,
      () => {
        const a = rng.nonZeroInt(-7, 7);
        const b = rng.int(2, 8);
        const d = rng.int(2, 7);
        if (b === d) return null;
        const twoBinom = rng.next() < 0.4;
        if (twoBinom) {
          const c = rng.nonZeroInt(-7, 7);
          if (a === c) return null;
          // d(x + a) = b(x + c) => (d - b)x = bc - da
          const ans = new Fraction(b * c - d * a, d - b);
          if (ans.d > 8 || Math.abs(ans.n) > 30) return null;
          return { twoBinom: true, a, b, c, d, ans };
        } else {
          const c = rng.nonZeroInt(-7, 7);
          if (gcd(Math.abs(c), d) !== 1) return null;
          // d(x + a) = b*c => dx = bc - da
          const ans = new Fraction(b * c - d * a, d);
          if (ans.d > 8 || Math.abs(ans.n) > 30) return null;
          return { twoBinom: false, a, b, c, d, ans };
        }
      },
      () => ({ twoBinom: false, a: 3, b: 4, c: 5, d: 2, ans: new Fraction(7, 1) })
    );

    const num1 = tuple.a > 0 ? `x + ${tuple.a}` : `x - ${-tuple.a}`;
    const num2 = tuple.twoBinom ? (tuple.c > 0 ? `x + ${tuple.c}` : `x - ${-tuple.c}`) : String(tuple.c);
    const crossLeft = `${tuple.d}(${num1})`;
    const crossRight = tuple.twoBinom ? `${tuple.b}(${num2})` : `${tuple.b * tuple.c}`;
    const unprotected = tuple.twoBinom
      ? new Fraction(tuple.b * tuple.c - tuple.a, tuple.d - tuple.b)
      : new Fraction(tuple.b * tuple.c - tuple.a, tuple.d);

    return makeProblem("U6.S2", seed, mode, variant || (tuple.twoBinom ? "two_binom" : "one_binom"), {
      inputType: "equation",
      promptText: "Solve the proportion for x:",
      promptLatex: `\\frac{${num1}}{${tuple.b}} = \\frac{${num2}}{${tuple.d}}`,
      answer: { type: "equation", canonical: `x = ${tuple.ans.toCanonical()}`, latex: `x = ${tuple.ans.toLatex()}`, variables: ["x"], meta: {} },
      hints: [
        `Hint 1 (First Move): Wrap (${num1}) in parentheses before cross-multiplying: ${crossLeft} = ${crossRight}.`,
        `Hint 2 (Halfway Checkpoint): Distribute ${tuple.d} to BOTH x and ${tuple.a}, then solve the linear equation.`
      ],
      steps: [
        { latex: `${crossLeft} = ${crossRight}`, annotation: "Cross-multiply with parentheses protecting every binomial." },
        { latex: `x = ${tuple.ans.toLatex()}`, annotation: "Distribute, isolate x, and reduce." }
      ],
      misconceptions: [
        { tag: "unprotected_binomial_cross", match: unprotected.toCanonical(), feedback: `Wrap (${num1}) in parentheses when cross-multiplying—distribute ${tuple.d} to both terms!` }
      ]
    });
  };

  GENERATORS["U6.S3"] = function (rng, seed, mode, variant) {
    const conversions = [
      { prompt: (v) => `Convert ${v} feet to inches:`, val: () => rng.int(3, 12), mult: new Fraction(12, 1), uFrom: "ft", uTo: "in", factor: "\\frac{12\\text{ in}}{1\\text{ ft}}" },
      { prompt: (v) => `Convert ${v} inches to feet:`, val: () => rng.int(2, 9) * 12, mult: new Fraction(1, 12), uFrom: "in", uTo: "ft", factor: "\\frac{1\\text{ ft}}{12\\text{ in}}" },
      { prompt: (v) => `Convert ${v} yards to feet:`, val: () => rng.int(4, 15), mult: new Fraction(3, 1), uFrom: "yd", uTo: "ft", factor: "\\frac{3\\text{ ft}}{1\\text{ yd}}" },
      { prompt: (v) => `Convert ${v} minutes to hours:`, val: () => rng.pick([30, 45, 90, 120, 150, 180]), mult: new Fraction(1, 60), uFrom: "min", uTo: "hr", factor: "\\frac{1\\text{ hr}}{60\\text{ min}}" },
      { prompt: (v) => `Convert ${v} ft/sec to ft/min:`, val: () => rng.int(2, 12), mult: new Fraction(60, 1), uFrom: "ft/sec", uTo: "ft/min", factor: "\\frac{60\\text{ sec}}{1\\text{ min}}" },
      { prompt: (v) => `Convert ${v} mi/hr to ft/sec (1 mi = 5280 ft):`, val: () => rng.pick([15, 30, 45, 60, 75]), mult: new Fraction(5280, 3600), uFrom: "mi/hr", uTo: "ft/sec", factor: "\\frac{5280\\text{ ft}}{1\\text{ mi}} \\cdot \\frac{1\\text{ hr}}{3600\\text{ sec}}" },
      { prompt: (v) => `Convert ${v} centimeters to meters:`, val: () => rng.pick([50, 125, 150, 250, 300, 450]), mult: new Fraction(1, 100), uFrom: "cm", uTo: "m", factor: "\\frac{1\\text{ m}}{100\\text{ cm}}" }
    ];
    const cfg = rng.pick(conversions);
    const v = cfg.val();
    const ans = Fraction.from(v).mul(cfg.mult);
    const wrongInv = Fraction.from(v).div(cfg.mult);

    return makeProblem("U6.S3", seed, mode, variant || "dim_analysis", {
      inputType: "fraction",
      promptText: cfg.prompt(v),
      promptLatex: `${v}\\text{ ${cfg.uFrom}} \\to \\text{${cfg.uTo}}`,
      answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toExactDecimalString() || ans.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Multiply by ${cfg.factor} so ${cfg.uFrom} cancels diagonally.`,
        `Hint 2 (Halfway Checkpoint): Pre-cancel common factors before multiplying.`
      ],
      steps: [
        { latex: `${v} \\cdot ${cfg.factor} = ${ans.toLatex()}\\text{ ${cfg.uTo}}`, annotation: "Cancel diagonal units and simplify." }
      ],
      misconceptions: [
        { tag: "upside_down_conversion", match: wrongInv.toCanonical(), feedback: "Your conversion factor was upside-down—match units diagonally so the starting unit cancels." }
      ]
    });
  };

  GENERATORS["U6.S4"] = function (rng, seed, mode, variant) {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150];
    const unknown = rng.pick(["part", "whole", "percent"]);
    const p = rng.pick(pcts);
    const whole = rng.pick([20, 40, 60, 80, 100, 120, 160, 200]);
    const part = (p * whole) / 100; // guaranteed integer!

    if (unknown === "part") {
      return makeProblem("U6.S4", seed, mode, variant || "find_part", {
        inputType: "numeric",
        promptText: `What is ${p}% of ${whole}?`,
        promptLatex: `${p}\\% \\text{ of } ${whole}`,
        answer: { type: "numeric", canonical: String(part), latex: String(part), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Use Part = Rate × Whole with Rate = ${new Fraction(p, 100).toExactDecimalString()}.`,
          `Hint 2 (Halfway Checkpoint): Compute ${new Fraction(p, 100).toLatex()} \\cdot ${whole}.`
        ],
        steps: [
          { latex: `\\text{Part} = \\frac{${p}}{100} \\cdot ${whole} = ${part}`, annotation: "Multiply rate by whole." }
        ],
        misconceptions: [
          { tag: "percent_decimal_shift", match: String(part * 10), feedback: `Convert ${p}% to a decimal (${p / 100}) by moving the decimal two places left.` }
        ]
      });
    }

    if (unknown === "whole") {
      return makeProblem("U6.S4", seed, mode, variant || "find_whole", {
        inputType: "numeric",
        promptText: `${part} is ${p}% of what number?`,
        promptLatex: `${part} = ${p}\\% \\cdot W`,
        answer: { type: "numeric", canonical: String(whole), latex: String(whole), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Set up Part = Rate × Whole: ${part} = ${new Fraction(p, 100).toLatex()}W.`,
          `Hint 2 (Halfway Checkpoint): Divide ${part} by ${new Fraction(p, 100).toLatex()} (multiply by its reciprocal).`
        ],
        steps: [
          { latex: `W = ${part} \\div \\frac{${p}}{100} = ${whole}`, annotation: "Divide Part by Rate to recover Whole." }
        ],
        misconceptions: [
          { tag: "part_whole_swap", match: new Fraction(p * part, 100).toCanonical(), feedback: `${part} is the Part, not the Whole—divide by ${p / 100} instead of multiplying.` }
        ]
      });
    }

    return makeProblem("U6.S4", seed, mode, variant || "find_percent", {
      inputType: "numeric",
      promptText: `${part} is what percent of ${whole}? (Enter the number without %)`,
      promptLatex: `\\frac{${part}}{${whole}} = \\text{?}\\%`,
      answer: { type: "numeric", canonical: String(p), latex: `${p}\\%`, variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Divide Part by Whole: \\frac{${part}}{${whole}}.`,
        `Hint 2 (Halfway Checkpoint): Reduce \\frac{${part}}{${whole}} = ${new Fraction(part, whole).toLatex()} and convert to percent.`
      ],
      steps: [
        { latex: `\\frac{${part}}{${whole}} = ${new Fraction(part, whole).toExactDecimalString()} = ${p}\\%`, annotation: "Divide Part by Whole, then multiply by 100." }
      ],
      misconceptions: [
        { tag: "percent_decimal_shift", match: new Fraction(p, 100).toExactDecimalString(), feedback: "Convert the decimal to a percent by multiplying by 100." }
      ]
    });
  };

  GENERATORS["U6.S5"] = function (rng, seed, mode, variant) {
    const isDrill = mode === "drill";
    const kind = variant === "reverse" ? "reverse_pct" : variant === "change" ? "pct_change" : rng.pick(["pct_change", "reverse_pct", "multiplier_id"]);

    if (kind === "multiplier_id" || isDrill) {
      const r = rng.pick([15, 20, 25, 30, 40]);
      const isDisc = rng.next() < 0.6;
      const mult = isDisc ? new Fraction(100 - r, 100).toExactDecimalString() : new Fraction(100 + r, 100).toExactDecimalString();
      const decR = new Fraction(r, 100).toExactDecimalString();
      const oppMult = isDisc ? new Fraction(100 + r, 100).toExactDecimalString() : new Fraction(100 - r, 100).toExactDecimalString();
      const promptText = isDisc
        ? `An item originally costing p dollars is discounted by ${r}%. Which expression gives the sale price?`
        : `An item originally costing p dollars is marked up by ${r}%. Which expression gives the new price?`;
      const choices = buildChoices(rng, { label: `${mult}p`, latex: `${mult}p` }, [
        { label: `${decR}p`, latex: `${decR}p`, misconceptionTag: "discount_vs_sale_price", feedback: `${decR}p is only the ${isDisc ? "discount" : "markup"} amount, not the final price.` },
        { label: `${oppMult}p`, latex: `${oppMult}p`, misconceptionTag: "wrong_percent_denom", feedback: isDisc ? "A discount subtracts from 100%, giving (1 - r)p." : "A markup adds to 100%, giving (1 + r)p." },
        { label: `p ${isDisc ? "-" : "+"} ${decR}`, latex: `p ${isDisc ? "-" : "+"} ${decR}`, misconceptionTag: "discount_vs_sale_price", feedback: `Subtract/add ${r}% OF p (${decR}p), not ${decR} dollars.` }
      ]);
      return makeProblem("U6.S5", seed, mode, "multiplier_id", {
        inputType: "choice4",
        promptText,
        promptLatex: `${isDisc ? "-" : "+"}${r}\\% \\text{ on } p`,
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["p"], meta: {} },
        hints: [
          `Hint 1 (First Move): Start with 100% of p (1p) and ${isDisc ? "subtract" : "add"} ${r}% of p.`,
          `Hint 2 (Halfway Checkpoint): (1 ${isDisc ? "-" : "+"} ${decR})p = ${mult}p.`
        ],
        steps: [
          { latex: `(1 ${isDisc ? "-" : "+"} ${decR})p = ${mult}p`, annotation: "Combine the 100% base with the percent change." }
        ]
      });
    }

    if (kind === "pct_change") {
      // Mandatory: both Δ/old and Δ/new are clean percents
      const pairs = [
        { oldVal: 50, newVal: 40, pct: 20, wrongPct: 25, dir: "decrease" },
        { oldVal: 40, newVal: 50, pct: 25, wrongPct: 20, dir: "increase" },
        { oldVal: 80, newVal: 100, pct: 25, wrongPct: 20, dir: "increase" },
        { oldVal: 100, newVal: 80, pct: 20, wrongPct: 25, dir: "decrease" },
        { oldVal: 40, newVal: 32, pct: 20, wrongPct: 25, dir: "decrease" },
        { oldVal: 60, newVal: 75, pct: 25, wrongPct: 20, dir: "increase" },
        { oldVal: 50, newVal: 80, pct: 60, wrongPct: 37.5, dir: "increase" },
        { oldVal: 80, newVal: 60, pct: 25, wrongPct: 33.3, dir: "decrease" }
      ];
      const p = rng.pick(pairs);
      return makeProblem("U6.S5", seed, mode, "pct_change", {
        inputType: "numeric",
        promptText: `A price changes from $${p.oldVal} to $${p.newVal}. Find the percent ${p.dir} (number without %):`,
        promptLatex: `\\$${p.oldVal} \\to \\$${p.newVal}`,
        answer: { type: "numeric", canonical: String(p.pct), latex: `${p.pct}\\%`, variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Always divide the amount of change (|${p.newVal} - ${p.oldVal}| = ${Math.abs(p.newVal - p.oldVal)}) by the ORIGINAL value (${p.oldVal}).`,
          `Hint 2 (Halfway Checkpoint): \\frac{${Math.abs(p.newVal - p.oldVal)}}{${p.oldVal}} = ${new Fraction(Math.abs(p.newVal - p.oldVal), p.oldVal).toExactDecimalString()}.`
        ],
        steps: [
          { latex: `\\frac{|${p.newVal} - ${p.oldVal}|}{${p.oldVal}} = \\frac{${Math.abs(p.newVal - p.oldVal)}}{${p.oldVal}} = ${p.pct}\\%`, annotation: "Divide change by the original value." }
        ],
        misconceptions: [
          { tag: "wrong_percent_denom", match: String(p.wrongPct), feedback: `Divide by the ORIGINAL value (${p.oldVal}), not the new value (${p.newVal}).` }
        ]
      });
    }

    // Reverse-percent: sale divisible by both (1 - r) and 10
    const revCases = [
      { disc: 20, sale: 80, orig: 100, trap: 96 },
      { disc: 20, sale: 120, orig: 150, trap: 144 },
      { disc: 20, sale: 40, orig: 50, trap: 48 },
      { disc: 25, sale: 60, orig: 80, trap: 75 },
      { disc: 25, sale: 90, orig: 120, trap: 112.5 },
      { disc: 25, sale: 120, orig: 160, trap: 150 },
      { disc: 40, sale: 60, orig: 100, trap: 84 }
    ];
    const rc = rng.pick(revCases);
    const multStr = new Fraction(100 - rc.disc, 100).toExactDecimalString();
    return makeProblem("U6.S5", seed, mode, "reverse_pct", {
      inputType: "numeric",
      promptText: `After a ${rc.disc}% discount, a jacket costs $${rc.sale}. Find the original price (in dollars):`,
      promptLatex: `${multStr}P = ${rc.sale}`,
      answer: { type: "numeric", canonical: String(rc.orig), latex: `${rc.orig}`, variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): A ${rc.disc}% discount means you paid ${100 - rc.disc}% of the original price: ${multStr}P = ${rc.sale}.`,
        `Hint 2 (Halfway Checkpoint): Divide ${rc.sale} by ${multStr} (do NOT add ${rc.disc}% of ${rc.sale}).`
      ],
      steps: [
        { latex: `${multStr}P = ${rc.sale}`, annotation: `Set retained multiplier (${multStr}) times P equal to $${rc.sale}.` },
        { latex: `P = \\frac{${rc.sale}}{${multStr}} = ${rc.orig}`, annotation: `Divide by ${multStr}.` }
      ],
      misconceptions: [
        { tag: "reverse_percent_addback", match: String(rc.trap), feedback: `Do not add ${rc.disc}% of the sale price ($${rc.sale})—divide by ${multStr} instead!` }
      ]
    });
  };

  // ---- UNIT 7: Exponents, Roots & Scientific Notation ----

  GENERATORS["U7.S1"] = function (rng, seed, mode, variant) {
    // Mandatory: FORBID (2, 2) exponent pairs!
    const kind = rng.pick(["product_rule", "quotient_rule", "power_monomial", "numeric_base"]);

    if (kind === "numeric_base") {
      const base = rng.pick([2, 3, 5, 10]);
      const pair = sampleWithGuard(
        100,
        () => {
          const a = rng.int(2, 6);
          const b = rng.int(2, 6);
          if (a === 2 && b === 2) return null;
          return { a, b };
        },
        () => ({ a: 3, b: 4 })
      );
      const ans = `${base}^${pair.a + pair.b}`;
      const ansVal = Math.pow(base, pair.a + pair.b);
      return makeProblem("U7.S1", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: `Simplify using exponent laws (enter the exact value or ${base}^k):`,
        promptLatex: `${base}^{${pair.a}} \\cdot ${base}^{${pair.b}}`,
        answer: { type: "numeric", canonical: String(ansVal), latex: `${base}^{${pair.a + pair.b}}`, variables: [], meta: { expPair: [pair.a, pair.b] } },
        hints: [
          `Hint 1 (First Move): Keep the matching base ${base} unchanged and ADD the exponents.`,
          `Hint 2 (Halfway Checkpoint): ${base}^{${pair.a} + ${pair.b}} = ${base}^{${pair.a + pair.b}}.`
        ],
        steps: [
          { latex: `${base}^{${pair.a} + ${pair.b}} = ${base}^{${pair.a + pair.b}}`, annotation: "Keep the same base and add exponents." }
        ],
        misconceptions: [
          { tag: "mul_exponents_on_product", match: String(Math.pow(base, pair.a * pair.b)), feedback: "Add exponents when multiplying matching bases, do not multiply them." },
          { tag: "multiplied_matching_bases", match: String(Math.pow(base * base, pair.a + pair.b)), feedback: `Keep the base ${base} unchanged—do not multiply ${base} × ${base}.` }
        ]
      });
    }

    if (kind === "product_rule") {
      const pair = sampleWithGuard(
        100,
        () => {
          const a = rng.int(2, 7);
          const b = rng.int(2, 7);
          if (a === 2 && b === 2) return null;
          return { a, b };
        },
        () => ({ a: 3, b: 5 })
      );
      const c1 = rng.nonZeroInt(-4, 5);
      const c2 = rng.nonZeroInt(-4, 5);
      const mono = new Monomial(Fraction.from(c1 * c2), new Map([["x", pair.a + pair.b]]));
      const fmtC = (c) => (c === 1 ? "" : c === -1 ? "-" : String(c));
      return makeProblem("U7.S1", seed, mode, variant || kind, {
        inputType: "expression",
        promptText: "Simplify completely:",
        promptLatex: `(${fmtC(c1)}x^{${pair.a}})(${fmtC(c2)}x^{${pair.b}})`,
        answer: { type: "expression", canonical: mono.toCanonical(), latex: mono.toLatex(), variables: ["x"], meta: { monomial: true, expPair: [pair.a, pair.b] } },
        hints: [
          `Hint 1 (First Move): Multiply the coefficients (${c1} · ${c2}) and ADD the exponents on x (${pair.a} + ${pair.b}).`,
          `Hint 2 (Halfway Checkpoint): Result is ${mono.toLatex()}.`
        ],
        steps: [
          { latex: `(${c1} \\cdot ${c2})x^{${pair.a} + ${pair.b}} = ${mono.toLatex()}`, annotation: "Multiply coefficients; add exponents of matching bases." }
        ],
        misconceptions: [
          { tag: "mul_exponents_on_product", match: `${c1 * c2}x^${pair.a * pair.b}`, feedback: "On a product of powers, ADD the exponents rather than multiplying them." }
        ]
      });
    }

    if (kind === "quotient_rule") {
      const pair = sampleWithGuard(
        100,
        () => {
          const a = rng.int(4, 9);
          const b = rng.int(1, a - 1);
          if (a === 2 && b === 2) return null;
          return { a, b };
        },
        () => ({ a: 7, b: 3 })
      );
      const k = rng.int(2, 5);
      const q = rng.nonZeroInt(-5, 5);
      const mono = new Monomial(Fraction.from(q), new Map([["x", pair.a - pair.b]]));
      const qStr = q === 1 ? "" : q === -1 ? "-" : String(q);
      return makeProblem("U7.S1", seed, mode, variant || kind, {
        inputType: "expression",
        promptText: "Simplify completely:",
        promptLatex: `\\frac{${k * q}x^{${pair.a}}}{${k}x^{${pair.b}}}`,
        answer: { type: "expression", canonical: mono.toCanonical(), latex: mono.toLatex(), variables: ["x"], meta: { monomial: true, expPair: [pair.a, pair.b] } },
        hints: [
          `Hint 1 (First Move): Divide coefficients (${k * q} ÷ ${k}) and SUBTRACT exponents (${pair.a} - ${pair.b}).`,
          `Hint 2 (Halfway Checkpoint): Result is ${mono.toLatex()}.`
        ],
        steps: [
          { latex: `${qStr}x^{${pair.a} - ${pair.b}} = ${mono.toLatex()}`, annotation: "Divide coefficients and subtract exponents." }
        ],
        misconceptions: []
      });
    }

    // Power-of-product with negative coefficient inside powers: (-c x^a y^b)^p
    const tuple = sampleWithGuard(
      100,
      () => {
        const c = rng.pick([-3, -2, 2, 3, -4]);
        const p = rng.pick([2, 3]);
        const a = rng.int(2, 4);
        const b = rng.int(1, 4);
        if ((a === 2 && p === 2) || (b === 2 && p === 2)) return null;
        if (Math.abs(c) === 4 && p === 3) return null;
        return { c, a, b, p };
      },
      () => ({ c: -3, a: 2, b: 4, p: 3 })
    );
    const mono = new Monomial(Fraction.from(Math.pow(tuple.c, tuple.p)), new Map([["x", tuple.a * tuple.p], ["y", tuple.b * tuple.p]]));
    const yPart = tuple.b === 1 ? "y" : `y^{${tuple.b}}`;
    return makeProblem("U7.S1", seed, mode, variant || "power_monomial", {
      inputType: "expression",
      promptText: "Simplify completely:",
      promptLatex: `(${tuple.c}x^{${tuple.a}}${yPart})^{${tuple.p}}`,
      answer: { type: "expression", canonical: mono.toCanonical(), latex: mono.toLatex(), variables: ["x", "y"], meta: { monomial: true, expPair: [tuple.a, tuple.p] } },
      hints: [
        `Hint 1 (First Move): Raise the coefficient (${tuple.c}) to the ${tuple.p} power AND multiply every inner exponent by ${tuple.p}.`,
        `Hint 2 (Halfway Checkpoint): (${tuple.c})^{${tuple.p}} = ${Math.pow(tuple.c, tuple.p)}, x^{${tuple.a * tuple.p}}, y^{${tuple.b * tuple.p}}.`
      ],
      steps: [
        { latex: `(${tuple.c})^{${tuple.p}} x^{${tuple.a}\\cdot ${tuple.p}} y^{${tuple.b}\\cdot ${tuple.p}} = ${mono.toLatex()}`, annotation: "Apply the outer exponent to the coefficient and multiply variable exponents." }
      ],
      misconceptions: [
        { tag: "dropped_coeff_power", match: `${tuple.c}x^${tuple.a * tuple.p}y^${tuple.b * tuple.p}`, feedback: `Don't forget to raise the coefficient (${tuple.c}) to the ${tuple.p} power as well!` },
        { tag: "add_exponents_on_power", match: `${Math.pow(tuple.c, tuple.p)}x^${tuple.a + tuple.p}y^${tuple.b + tuple.p}`, feedback: "Multiply exponents for a power of a power, do not add them." }
      ]
    });
  };

  GENERATORS["U7.S2"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["zero_contrast", "neg_numeric", "mono_quotient"]);

    if (kind === "zero_contrast") {
      const c = rng.int(2, 9);
      const inside = rng.next() < 0.5;
      const ans = inside ? 1 : c;
      const promptLatex = inside ? `(${c}x)^{0}` : `${c}x^{0}`;
      return makeProblem("U7.S2", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: "Simplify completely (assume x ≠ 0):",
        promptLatex,
        answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
        hints: [
          inside
            ? `Hint 1 (First Move): The parentheses include both ${c} and x inside the 0 exponent.`
            : `Hint 1 (First Move): Without parentheses, the exponent 0 applies ONLY to x, not to ${c}.`,
          `Hint 2 (Halfway Checkpoint): Any nonzero base to the 0 power equals 1.`
        ],
        steps: [
          { latex: inside ? `(${c}x)^{0} = 1` : `${c}x^{0} = ${c} \\cdot 1 = ${c}`, annotation: "Check whether the coefficient is inside the parentheses." }
        ],
        misconceptions: [
          { tag: "zero_exp_as_zero", match: "0", feedback: "A nonzero base raised to the 0 power equals 1, not 0." },
          { tag: "coeff_moved_with_neg_exp", match: String(inside ? c : 1), feedback: inside ? `Because ${c} is inside the parentheses, (${c}x)^0 = 1.` : `Only x has exponent 0, so ${c}x^0 = ${c}(1) = ${c}.` }
        ]
      });
    }

    if (kind === "neg_numeric") {
      const b = rng.pick([2, 3, 4, 5]);
      const n = b <= 3 ? rng.pick([2, 3]) : 2;
      const negBase = rng.next() < 0.4;
      const ans = Fraction.from(negBase ? -b : b).pow(-n);
      const promptLatex = negBase ? `(-${b})^{-${n}}` : `${b}^{-${n}}`;
      return makeProblem("U7.S2", seed, mode, variant || kind, {
        inputType: "fraction",
        promptText: "Evaluate and write with positive exponents (as a reduced fraction):",
        promptLatex,
        answer: { type: "fraction", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): A negative exponent means reciprocal, NOT a negative number: a^{-n} = \\frac{1}{a^n}.`,
          `Hint 2 (Halfway Checkpoint): Rewrite as \\frac{1}{${negBase ? `(-${b})^{${n}}` : `${b}^{${n}}`}}.`
        ],
        steps: [
          { latex: `\\frac{1}{${negBase ? `(-${b})^{${n}}` : `${b}^{${n}}`}} = ${ans.toLatex()}`, annotation: "Take the reciprocal and evaluate the positive power." }
        ],
        misconceptions: [
          { tag: "neg_exp_as_neg_number", match: String(-b * n), feedback: "A negative exponent creates a reciprocal fraction, not multiplication by -1." },
          { tag: "neg_exp_as_neg_number", match: String(-Math.pow(b, n)), feedback: "A negative exponent means 1 over the positive power, not a negative integer." }
        ]
      });
    }

    // Monomial quotient with negative exponents -> positive exponents only
    const a1 = -rng.int(1, 4);
    const a2 = rng.int(1, 4);
    const b1 = rng.int(1, 4);
    const b2 = -rng.int(1, 4);
    const mono = new Monomial(Fraction.ONE, new Map([["x", a1 - a2], ["y", b1 - b2]]));
    return makeProblem("U7.S2", seed, mode, variant || "mono_quotient", {
      inputType: "expression",
      promptText: "Simplify using positive exponents only:",
      promptLatex: `\\frac{x^{${a1}}y^{${b1}}}{x^{${a2}}y^{${b2}}}`,
      answer: {
        type: "expression",
        canonical: mono.toCanonical(),
        latex: mono.toPositiveLatex(),
        variables: ["x", "y"],
        meta: { monomial: true, requirePositiveExponents: true }
      },
      hints: [
        `Hint 1 (First Move): Subtract exponents for each base: x^{${a1} - ${a2}} and y^{${b1} - (${b2})}.`,
        `Hint 2 (Halfway Checkpoint): Move any negative exponent across the fraction bar to make it positive.`
      ],
      steps: [
        { latex: `x^{${a1 - a2}}y^{${b1 - b2}}`, annotation: "Apply quotient rule (subtract exponents)." },
        { latex: mono.toPositiveLatex(), annotation: "Rewrite with positive exponents only." }
      ],
      misconceptions: []
    });
  };

  GENERATORS["U7.S3"] = function (rng, seed, mode, variant) {
    const kind = variant === "bound" ? "bound" : rng.weightedPick([
      { value: "perf_sq", weight: 35 },
      { value: "perf_cube", weight: 25 },
      { value: "bound", weight: 40 }
    ]);

    if (kind === "perf_sq") {
      const k = rng.int(2, 15);
      const n = k * k;
      return makeProblem("U7.S3", seed, mode, kind, {
        inputType: "numeric",
        promptText: "Evaluate the exact square root:",
        promptLatex: `\\sqrt{${n}}`,
        answer: { type: "numeric", canonical: String(k), latex: String(k), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Find the positive integer whose square equals ${n}.`,
          `Hint 2 (Halfway Checkpoint): Check ${k} \\cdot ${k} = ${n}.`
        ],
        steps: [{ latex: `\\sqrt{${n}} = ${k}`, annotation: `Because ${k}² = ${n}.` }],
        misconceptions: [
          { tag: "sqrt_halving_err", match: String(n / 2), feedback: "Square root asks what number times ITSELF equals " + n + ", not dividing by 2." }
        ]
      });
    }

    if (kind === "perf_cube") {
      const k = rng.int(2, 6);
      const n = k * k * k;
      return makeProblem("U7.S3", seed, mode, kind, {
        inputType: "numeric",
        promptText: "Evaluate the exact cube root:",
        promptLatex: `\\sqrt[3]{${n}}`,
        answer: { type: "numeric", canonical: String(k), latex: String(k), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Find the integer k such that k · k · k = ${n}.`,
          `Hint 2 (Halfway Checkpoint): ${k}^3 = ${n}.`
        ],
        steps: [{ latex: `\\sqrt[3]{${n}} = ${k}`, annotation: `Because ${k}³ = ${n}.` }],
        misconceptions: []
      });
    }

    // Bounding sqrt(n) between consecutive integers (int_bound)
    const low = rng.int(2, 14);
    const high = low + 1;
    const n = rng.int(low * low + 1, high * high - 1);
    return makeProblem("U7.S3", seed, mode, "bound", {
      inputType: "int_bound",
      promptText: `Between which two consecutive integers does √${n} lie? (e.g., ${low} and ${high})`,
      promptLatex: `\\sqrt{${n}}`,
      answer: { type: "int_bound", canonical: `${low} and ${high}`, latex: `${low} < \\sqrt{${n}} < ${high}`, variables: [], meta: { low, high, n } },
      hints: [
        `Hint 1 (First Move): Find the perfect squares directly below and above ${n}.`,
        `Hint 2 (Halfway Checkpoint): ${low}^2 = ${low * low} < ${n} < ${high * high} = ${high}^2.`
      ],
      steps: [
        { latex: `${low * low} < ${n} < ${high * high}`, annotation: `Trap ${n} between consecutive perfect squares.` },
        { latex: `${low} < \\sqrt{${n}} < ${high}`, annotation: "Take square roots across all three parts." }
      ],
      misconceptions: []
    });
  };

  GENERATORS["U7.S4"] = function (rng, seed, mode, variant) {
    // >= 40% double-square traps (72, 48, 96, 108, 128, 162, 192)
    const doubleTraps = [72, 48, 96, 108, 128, 162, 192];
    const squareFree = [2, 3, 5, 6, 7, 10];
    const useTrap = rng.next() < 0.45;
    let rad;
    if (useTrap) {
      rad = rng.pick(doubleTraps);
    } else {
      const m = rng.pick(squareFree);
      const maxK = Math.floor(Math.sqrt(200 / m));
      const k = rng.int(2, Math.max(2, maxK));
      rad = k * k * m;
    }
    const frontCoeff = rng.next() < 0.35 ? rng.int(2, 4) : 1;
    const rawRad = new Radical(Fraction.from(frontCoeff), rad);
    const simp = rawRad.simplify();
    const kMax = Radical.largestSquareFactor(rad);
    const mLeft = rad / (kMax * kMax);
    const promptLatex = frontCoeff === 1 ? `\\sqrt{${rad}}` : `${frontCoeff}\\sqrt{${rad}}`;

    return makeProblem("U7.S4", seed, mode, variant || (useTrap ? "double_square" : "standard_rad"), {
      inputType: "radical",
      promptText: "Simplify the square root completely (exact radical form):",
      promptLatex,
      answer: { type: "radical", canonical: simp.toCanonical(), latex: simp.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Find the LARGEST perfect square factor dividing ${rad} (try ${kMax * kMax}).`,
        `Hint 2 (Halfway Checkpoint): \\sqrt{${rad}} = \\sqrt{${kMax * kMax} \\cdot ${mLeft}} = ${kMax}\\sqrt{${mLeft}}${frontCoeff > 1 ? "; then multiply by the outer " + frontCoeff : ""}.`
      ],
      steps: [
        { latex: frontCoeff === 1 ? `\\sqrt{${kMax * kMax} \\cdot ${mLeft}}` : `${frontCoeff}\\sqrt{${kMax * kMax} \\cdot ${mLeft}}`, annotation: `Factor out the largest perfect square ${kMax * kMax}.` },
        { latex: simp.toLatex(), annotation: frontCoeff > 1 ? `Extract ${kMax} and multiply by ${frontCoeff}.` : `Extract √${kMax * kMax} = ${kMax}.` }
      ],
      misconceptions: [
        { tag: "sqrt_halving_err", match: String(rad / 2), feedback: "Square root is not dividing by 2—extract perfect square factors instead." },
        ...(frontCoeff > 1
          ? [{ tag: "forgot_outer_coeff_mul", match: `${kMax}sqrt(${mLeft})`, feedback: `Multiply the extracted ${kMax} by the outer coefficient ${frontCoeff}.` }]
          : [])
      ]
    });
  };

  GENERATORS["U7.S5"] = function (rng, seed, mode, variant) {
    const mantissas = ["1.5", "2", "2.5", "3", "4", "5", "6", "8"];
    const kind = rng.weightedPick([
      { value: "mul_renorm", weight: 40 },
      { value: "div_renorm", weight: 35 },
      { value: "convert", weight: 25 }
    ]);

    if (kind === "convert") {
      const mStr = rng.pick(["1.5", "2.5", "3.2", "4.5", "6.4", "7.5", "8.2"]);
      const exp = rng.pick([-4, -3, -2, 3, 4, 5]);
      const sci = new SciNumber(Fraction.fromDecimal(mStr), exp);
      const stdStr = sci.toFraction().toExactDecimalString();
      return makeProblem("U7.S5", seed, mode, variant || kind, {
        inputType: "sci_notation",
        promptText: "Write in scientific notation (e.g., 2.5 * 10^4):",
        promptLatex: stdStr,
        answer: { type: "sci_notation", canonical: sci.toCanonical(), latex: sci.toLatex(), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Move the decimal point so the mantissa is between 1 and 10.",
          `Hint 2 (Halfway Checkpoint): Count ${Math.abs(exp)} places (${exp > 0 ? "large number → positive exponent" : "small decimal → negative exponent"}).`
        ],
        steps: [
          { latex: `${stdStr} = ${sci.toLatex()}`, annotation: "Place decimal after the first nonzero digit and count shifts." }
        ],
        misconceptions: [
          { tag: "sci_sign_shift_err", match: new SciNumber(sci.mantissa, -exp).toCanonical(), feedback: exp > 0 ? "Numbers ≥ 10 have POSITIVE exponents of 10." : "Decimals between 0 and 1 have NEGATIVE exponents of 10." }
        ]
      });
    }

    if (kind === "mul_renorm") {
      // Force renormalization >= 60% of the time (product >= 10)
      const pairs = [
        ["4", "5"], ["5", "6"], ["4", "6"], ["5", "8"], ["2.5", "6"], ["2.5", "8"], ["3", "4"], ["3", "5"], ["2", "6"]
      ];
      const [m1, m2] = rng.pick(pairs);
      const e1 = rng.int(-5, 6);
      const e2 = rng.int(-4, 6);
      const s1 = new SciNumber(Fraction.fromDecimal(m1), e1);
      const s2 = new SciNumber(Fraction.fromDecimal(m2), e2);
      const rawM = s1.mantissa.mul(s2.mantissa);
      const rawE = e1 + e2;
      const ans = s1.mul(s2);
      const wrongShift = new SciNumber(ans.mantissa, rawE - (ans.exp - rawE));
      return makeProblem("U7.S5", seed, mode, variant || kind, {
        inputType: "sci_notation",
        promptText: "Multiply and write in normalized scientific notation:",
        promptLatex: `(${s1.toLatex()})(${s2.toLatex()})`,
        answer: { type: "sci_notation", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Multiply mantissas (${m1} · ${m2} = ${rawM.toExactDecimalString()}) and ADD exponents (${e1} + ${e2} = ${rawE}).`,
          `Hint 2 (Halfway Checkpoint): Renormalize ${rawM.toExactDecimalString()} × 10^${rawE} so the mantissa is between 1 and 10.`
        ],
        steps: [
          { latex: `${rawM.toExactDecimalString()} \\times 10^{${rawE}}`, annotation: "Multiply mantissas and add exponents." },
          { latex: ans.toLatex(), annotation: "Mantissa got 10× smaller, so the power of 10 gets 10× bigger (+1)." }
        ],
        misconceptions: [
          { tag: "renorm_exp_wrong_direction", match: wrongShift.toCanonical(), feedback: "When moving the decimal left to shrink the mantissa, ADD 1 to the exponent rather than subtracting." }
        ]
      });
    }

    // Division with renormalization (quotient < 1)
    const divPairs = [
      ["2", "8"], ["1.5", "6"], ["2", "4"], ["3", "6"], ["2", "5"], ["1.5", "3"], ["3", "4"]
    ];
    const [m1, m2] = rng.pick(divPairs);
    const e1 = rng.int(-2, 7);
    const e2 = rng.int(-5, 4);
    const s1 = new SciNumber(Fraction.fromDecimal(m1), e1);
    const s2 = new SciNumber(Fraction.fromDecimal(m2), e2);
    const rawM = s1.mantissa.div(s2.mantissa);
    const rawE = e1 - e2;
    const ans = s1.div(s2);
    const wrongShift = new SciNumber(ans.mantissa, rawE + 1);
    return makeProblem("U7.S5", seed, mode, variant || "div_renorm", {
      inputType: "sci_notation",
      promptText: "Divide and write in normalized scientific notation:",
      promptLatex: `\\frac{${s1.toLatex()}}{${s2.toLatex()}}`,
      answer: { type: "sci_notation", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Divide mantissas (${m1} ÷ ${m2} = ${rawM.toExactDecimalString()}) and SUBTRACT exponents (${e1} - (${e2}) = ${rawE}).`,
        `Hint 2 (Halfway Checkpoint): Renormalize ${rawM.toExactDecimalString()} × 10^${rawE} by shifting decimal right (+10×) and subtracting 1 from the exponent.`
      ],
      steps: [
        { latex: `${rawM.toExactDecimalString()} \\times 10^{${rawE}}`, annotation: "Divide mantissas and subtract exponents." },
        { latex: ans.toLatex(), annotation: "Mantissa got 10× bigger, so exponent drops by 1." }
      ],
      misconceptions: [
        { tag: "renorm_exp_wrong_direction", match: wrongShift.toCanonical(), feedback: "When moving the decimal right to enlarge the mantissa, SUBTRACT 1 from the exponent." }
      ]
    });
  };

  // ---- UNIT 8: Coordinate Plane & Linear Models ----

  GENERATORS["U8.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["identify_quad", "test_solution"]);

    if (kind === "identify_quad") {
      const axisPoint = rng.next() < 0.4;
      let x, y, correctLabel;
      if (axisPoint) {
        const onY = rng.next() < 0.5;
        x = onY ? 0 : rng.nonZeroInt(-8, 8);
        y = onY ? rng.nonZeroInt(-8, 8) : 0;
        correctLabel = onY ? "y-axis" : "x-axis";
      } else {
        x = rng.nonZeroInt(-8, 8);
        y = rng.nonZeroInt(-8, 8);
        correctLabel = x > 0 && y > 0 ? "Quadrant I" : x < 0 && y > 0 ? "Quadrant II" : x < 0 && y < 0 ? "Quadrant III" : "Quadrant IV";
      }
      const allLabels = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "x-axis", "y-axis"];
      const distractors = allLabels
        .filter((l) => l !== correctLabel)
        .slice(0, 3)
        .map((l) => ({
          label: l,
          latex: `\\text{${l}}`,
          misconceptionTag: axisPoint ? "axis_as_quadrant" : "xy_coord_swap",
          feedback: axisPoint ? "Points with a 0 coordinate lie ON an axis, not inside a quadrant." : "Check the signs of (x, y): x moves left/right, y moves up/down."
        }));
      const choices = buildChoices(rng, { label: correctLabel, latex: `\\text{${correctLabel}}` }, distractors);
      return makeProblem("U8.S1", seed, mode, variant || kind, {
        inputType: "choice4",
        promptText: `Where does the point (${x}, ${y}) lie on the coordinate plane?`,
        promptLatex: `(${x},\\; ${y})`,
        svgData: { type: "coordGrid", params: { min: -8, max: 8, points: [{ x, y }] } },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Move x = ${x} horizontally first, then y = ${y} vertically.`,
          "Hint 2 (Halfway Checkpoint): If x = 0, the point is on the y-axis; if y = 0, it is on the x-axis."
        ],
        steps: [
          { latex: `(${x}, ${y}) \\to \\text{${correctLabel}}`, annotation: "Locate horizontally by x, then vertically by y." }
        ]
      });
    }

    // Test ordered pair in Ax + By = C -> find missing coordinate
    const m = rng.nonZeroInt(-3, 3);
    const b = rng.nonZeroInt(-5, 5);
    const x = rng.nonZeroInt(-5, -1); // negative coordinate to test signed substitution
    const y = m * x + b;
    const eqLatex = `y = ${fmtLinearLatex(m, b, "x")}`;
    return makeProblem("U8.S1", seed, mode, variant || "find_point", {
      inputType: "ordered_pair",
      promptText: `Complete the solution ordered pair (x, y) for ${eqLatex} when x = ${x}:`,
      promptLatex: `${eqLatex},\\quad x = ${x}`,
      answer: { type: "ordered_pair", canonical: `(${x}, ${y})`, latex: `(${x}, ${y})`, variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Substitute x = (${x}) into ${eqLatex}.`,
        `Hint 2 (Halfway Checkpoint): y = ${m}(${x}) ${b >= 0 ? "+" : "-"} ${Math.abs(b)} = ${y}. Write as (${x}, ${y}).`
      ],
      steps: [
        { latex: `y = ${m}(${x}) ${b >= 0 ? "+" : "-"} ${Math.abs(b)} = ${y}`, annotation: "Evaluate y carefully with parentheses around the negative x." },
        { latex: `(${x}, ${y})`, annotation: "Write in (x, y) order." }
      ],
      misconceptions: [
        { tag: "xy_coord_swap", match: `(${y}, ${x})`, feedback: "Write x first and y second: (x, y)." },
        { tag: "neg_sub_eval_err", match: `(${x}, ${-m * x + b})`, feedback: `Watch the negative sign when computing ${m}(${x}).` }
      ]
    });
  };

  GENERATORS["U8.S2"] = function (rng, seed, mode, variant) {
    // Restored from 05 Section 2A:
    // Mandatory: FORBID |Δx| === |Δy| (reject m = ±1) on 2-point formula items!
    // Include negative coordinates + zero (y1=y2) and undefined (x1=x2) slopes.
    const kind =
      variant && ["two_point", "zero_slope", "undef_slope"].includes(variant)
        ? variant
        : rng.weightedPick([
            { value: "two_point", weight: 74 },
            { value: "zero_slope", weight: 13 },
            { value: "undef_slope", weight: 13 }
          ]);

    if (kind === "zero_slope") {
      const y = rng.nonZeroInt(-7, 7);
      const x1 = rng.int(-7, -1);
      const x2 = rng.int(1, 7);
      return makeProblem("U8.S2", seed, mode, "zero_slope", {
        inputType: "undefined_or_numeric",
        promptText: "Find the slope of the line through the two points (or enter Undefined):",
        promptLatex: `(${x1}, ${y}) \\text{ and } (${x2}, ${y})`,
        answer: { type: "undefined_or_numeric", canonical: "0", latex: "0", variables: [], meta: { isTwoPoint: true } },
        hints: [
          `Hint 1 (First Move): Use m = (y₂ - y₁)/(x₂ - x₁): (${y} - ${y})/(${x2} - (${x1})).`,
          "Hint 2 (Halfway Checkpoint): 0 divided by a nonzero run is 0 (horizontal line)."
        ],
        steps: [
          { latex: `m = \\frac{${y} - ${y}}{${x2} - (${x1})} = \\frac{0}{${x2 - x1}} = 0`, annotation: "Zero rise over nonzero run gives slope 0." }
        ],
        misconceptions: [
          { tag: "zero_undefined_slope_swap", match: "undefined", feedback: "A horizontal line has rise 0, so its slope is 0 (not Undefined)." }
        ]
      });
    }

    if (kind === "undef_slope") {
      const x = rng.nonZeroInt(-7, 7);
      const y1 = rng.int(-7, -1);
      const y2 = rng.int(1, 7);
      return makeProblem("U8.S2", seed, mode, "undef_slope", {
        inputType: "undefined_or_numeric",
        promptText: "Find the slope of the line through the two points (or enter Undefined):",
        promptLatex: `(${x}, ${y1}) \\text{ and } (${x}, ${y2})`,
        answer: { type: "undefined_or_numeric", canonical: "UNDEFINED", latex: "\\text{Undefined}", variables: [], meta: { isTwoPoint: true } },
        hints: [
          `Hint 1 (First Move): Compute m = (${y2} - (${y1})) / (${x} - ${x}).`,
          "Hint 2 (Halfway Checkpoint): The denominator (run) is 0, and division by 0 is Undefined."
        ],
        steps: [
          { latex: `m = \\frac{${y2} - (${y1})}{${x} - ${x}} = \\frac{${y2 - y1}}{0} = \\text{Undefined}`, annotation: "Vertical lines have 0 run, so slope is Undefined." }
        ],
        misconceptions: [
          { tag: "zero_undefined_slope_swap", match: "0", feedback: "A vertical line divides by 0, so its slope is Undefined (not 0)." }
        ]
      });
    }

    // 2-point formula with negative coordinates and MANDATORY |Δx| !== |Δy| (forbid m = ±1)
    const tuple = sampleWithGuard(
      100,
      () => {
        const x1 = rng.int(-7, -1); // negative coordinate guaranteed
        const y1 = rng.int(-7, -1);
        const x2 = rng.int(1, 7);
        const y2 = rng.int(-6, 7);
        const dx = x2 - x1;
        const dy = y2 - y1;
        if (dx === 0 || dy === 0) return null;
        if (Math.abs(dx) === Math.abs(dy)) return null; // FORBID m = ±1!
        const m = new Fraction(dy, dx);
        if (m.d > 8) return null;
        return { x1, y1, x2, y2, dx, dy, m };
      },
      () => ({ x1: -2, y1: -1, x2: 2, y2: 5, dx: 4, dy: 6, m: new Fraction(3, 2) })
    );

    const invSlope = new Fraction(tuple.dx, tuple.dy);
    const negSlope = tuple.m.neg();
    return makeProblem("U8.S2", seed, mode, "two_point", {
      inputType: "undefined_or_numeric",
      promptText: "Find the slope of the line passing through the two points (reduced fraction):",
      promptLatex: `(${tuple.x1}, ${tuple.y1}) \\text{ and } (${tuple.x2}, ${tuple.y2})`,
      svgData: { type: "coordGrid", params: { min: -8, max: 8, points: [{ x: tuple.x1, y: tuple.y1 }, { x: tuple.x2, y: tuple.y2 }] } },
      answer: {
        type: "undefined_or_numeric",
        canonical: tuple.m.toCanonical(),
        latex: tuple.m.toLatex(),
        variables: [],
        meta: { isTwoPoint: true, dx: tuple.dx, dy: tuple.dy }
      },
      hints: [
        `Hint 1 (First Move): Put rise (Δy) over run (Δx) with parentheses around negatives: \\frac{${tuple.y2} - (${tuple.y1})}{${tuple.x2} - (${tuple.x1})}.`,
        `Hint 2 (Halfway Checkpoint): Δy = ${tuple.dy} and Δx = ${tuple.dx}. Reduce \\frac{${tuple.dy}}{${tuple.dx}}.`
      ],
      steps: [
        { latex: `m = \\frac{${tuple.y2} - (${tuple.y1})}{${tuple.x2} - (${tuple.x1})}`, annotation: "Substitute coordinates into rise over run." },
        { latex: `m = \\frac{${tuple.dy}}{${tuple.dx}} = ${tuple.m.toLatex()}`, annotation: "Simplify double negatives and reduce to lowest terms." }
      ],
      misconceptions: [
        { tag: "slope_inverted_run_over_rise", match: invSlope.toCanonical(), feedback: "Slope is rise over run (Δy / Δx), not run over rise (Δx / Δy)." },
        { tag: "slope_mismatched_order", match: negSlope.toCanonical(), feedback: "Subtract in the SAME order in both numerator and denominator." }
      ]
    });
  };

  GENERATORS["U8.S3"] = function (rng, seed, mode, variant) {
    // Restored from 05 Section 2A: Ax + By = C where A | C and B | C, integer intercepts in [-8, 8]
    const tuple = sampleWithGuard(
      100,
      () => {
        const A = rng.nonZeroInt(-6, 6);
        const B = rng.nonZeroInt(-6, 6);
        if (Math.abs(A) < 2 || Math.abs(B) < 2) return null;
        if (gcd(Math.abs(A), Math.abs(B)) !== 1) return null;
        const k = rng.pick([-1, 1, 2, -2]);
        const C = A * B * k;
        const xInt = C / A; // = B * k
        const yInt = C / B; // = A * k
        if (Math.abs(xInt) > 8 || Math.abs(yInt) > 8 || xInt === yInt) return null;
        return { A, B, C, xInt, yInt };
      },
      () => ({ A: 3, B: -2, C: 12, xInt: 4, yInt: -6 })
    );

    const askX = rng.next() < 0.5;
    const eqLatex = `${tuple.A}x ${tuple.B >= 0 ? "+" : "-"} ${Math.abs(tuple.B)}y = ${tuple.C}`;
    const ansPair = askX ? `(${tuple.xInt}, 0)` : `(0, ${tuple.yInt})`;
    const swapped = askX ? `(0, ${tuple.xInt})` : `(${tuple.yInt}, 0)`;
    const signErr = askX ? `(${-tuple.xInt}, 0)` : `(0, ${-tuple.yInt})`;

    return makeProblem("U8.S3", seed, mode, variant || (askX ? "x_int" : "y_int"), {
      inputType: "ordered_pair",
      promptText: askX
        ? "Find the x-intercept as an ordered pair (x, 0):"
        : "Find the y-intercept as an ordered pair (0, y):",
      promptLatex: eqLatex,
      answer: { type: "ordered_pair", canonical: ansPair, latex: ansPair, variables: [], meta: {} },
      hints: [
        askX ? "Hint 1 (First Move): Set y = 0 and solve for x." : "Hint 1 (First Move): Set x = 0 and solve for y.",
        askX
          ? `Hint 2 (Halfway Checkpoint): ${tuple.A}x = ${tuple.C} → x = ${tuple.xInt}. Write as (${tuple.xInt}, 0).`
          : `Hint 2 (Halfway Checkpoint): ${tuple.B}y = ${tuple.C} → y = ${tuple.yInt}. Write as (0, ${tuple.yInt}).`
      ],
      steps: [
        {
          latex: askX ? `${tuple.A}x = ${tuple.C} \\implies x = ${tuple.xInt}` : `${tuple.B}y = ${tuple.C} \\implies y = ${tuple.yInt}`,
          annotation: askX ? "Substitute y = 0." : "Substitute x = 0."
        },
        { latex: ansPair, annotation: "Write the intercept as an ordered pair." }
      ],
      misconceptions: [
        { tag: "intercept_coord_swap", match: swapped, feedback: askX ? "An x-intercept has y = 0, so it is written (x, 0)." : "A y-intercept has x = 0, so it is written (0, y)." },
        { tag: "intercept_sign_err", match: signErr, feedback: "Watch the sign when dividing by a negative coefficient." }
      ]
    });
  };

  GENERATORS["U8.S4"] = function (rng, seed, mode, variant) {
    const isDrill = mode === "drill";
    const kind = variant === "graph" ? "rearrange" : rng.weightedPick([
      { value: "rearrange", weight: 70 },
      { value: "special_line", weight: 30 }
    ]);

    if (kind === "special_line") {
      const isVert = rng.next() < 0.5;
      const c = rng.nonZeroInt(-6, 6);
      const eq = isVert ? `x = ${c}` : `y = ${c}`;
      const wrongAxis = isVert ? `y = ${c}` : `x = ${c}`;
      const choices = buildChoices(rng, { label: eq, latex: eq }, [
        { label: wrongAxis, latex: wrongAxis, misconceptionTag: "horiz_vert_swap", feedback: isVert ? "Vertical lines have constant x (x = c), not y = c." : "Horizontal lines have constant y (y = c), not x = c." },
        { label: `y = ${c}x`, latex: `y = ${c}x`, misconceptionTag: "horiz_vert_swap", feedback: `y = ${c}x is a slanted line through the origin with slope ${c}.` },
        { label: isVert ? `x = ${-c}` : `y = ${-c}`, latex: isVert ? `x = ${-c}` : `y = ${-c}`, misconceptionTag: "rearrange_slope_sign_err", feedback: `Check the sign of the constant (${c}).` }
      ]);
      return makeProblem("U8.S4", seed, mode, "special_line", {
        inputType: isDrill ? "choice4" : "equation",
        embedGrid: true,
        promptText: isVert
          ? `Write the equation of the vertical line passing through (${c}, 0):`
          : `Write the equation of the horizontal line passing through (0, ${c}):`,
        promptLatex: isVert ? `\\text{Vertical line through } (${c}, 0)` : `\\text{Horizontal line through } (0, ${c})`,
        svgData: { type: "coordGrid", params: { min: -8, max: 8, specialLine: isVert ? { vertical: c } : { horizontal: c } } },
        choices: isDrill ? choices : null,
        answer: { type: "equation", canonical: eq, latex: eq, variables: ["x", "y"], meta: { linearEquation: true, targetVar: isVert ? "x" : "y" } },
        hints: [
          isVert ? "Hint 1 (First Move): Every point on a vertical line shares the same x-coordinate." : "Hint 1 (First Move): Every point on a horizontal line shares the same y-coordinate.",
          `Hint 2 (Halfway Checkpoint): The equation is ${eq}.`
        ],
        steps: [
          { latex: eq, annotation: isVert ? `Vertical lines have form x = c (here c = ${c}).` : `Horizontal lines have form y = c (here c = ${c}).` }
        ],
        misconceptions: [
          { tag: "horiz_vert_swap", match: wrongAxis, feedback: isVert ? "Vertical lines are x = c; horizontal lines are y = c." : "Horizontal lines are y = c; vertical lines are x = c." }
        ]
      });
    }

    // Rearrange Ax + By = C -> y = mx + b
    const A = rng.nonZeroInt(-5, 5);
    const B = rng.pick([-4, -3, -2, 2, 3, 4]);
    const b = rng.int(-6, 6);
    const C = B * b;
    const m = new Fraction(-A, B);
    const rhsExpr = new LinearExpr(new Map([["x", m]]), Fraction.from(b));
    const canon = `y = ${rhsExpr.toCanonical()}`;
    const ansLatex = `y = ${rhsExpr.toLatex()}`;
    const stdLatex = `${fmtLinearLatex(A, 0, "x")} ${B >= 0 ? "+" : "-"} ${Math.abs(B)}y = ${C}`;

    const wrongSign = new LinearExpr(new Map([["x", m.neg()]]), Fraction.from(b));
    const partialDiv = new LinearExpr(new Map([["x", Fraction.from(-A)]]), Fraction.from(b));
    const swapped = new LinearExpr(new Map([["x", Fraction.from(b === 0 ? 1 : b)]]), m);

    const choices = buildChoices(rng, { label: canon, latex: ansLatex }, [
      { label: `y = ${wrongSign.toCanonical()}`, latex: `y = ${wrongSign.toLatex()}`, misconceptionTag: "rearrange_slope_sign_err", feedback: `Watch the sign when moving ${A}x to the right side and dividing by ${B}.` },
      { label: `y = ${partialDiv.toCanonical()}`, latex: `y = ${partialDiv.toLatex()}`, misconceptionTag: "rearrange_partial_divide", feedback: `Divide BOTH the x-term and the constant by ${B}.` },
      { label: `y = ${swapped.toCanonical()}`, latex: `y = ${swapped.toLatex()}`, misconceptionTag: "rearrange_slope_sign_err", feedback: "Keep the slope m attached to x and the y-intercept b as the constant." }
    ]);

    return makeProblem("U8.S4", seed, mode, variant || "rearrange", {
      inputType: isDrill ? "choice4" : "equation",
      embedGrid: true,
      promptText: "Rewrite in slope-intercept form (y = mx + b):",
      promptLatex: stdLatex,
      svgData: { type: "coordGrid", params: { min: -8, max: 8, slope: m.toDecimal(), intercept: b } },
      choices: isDrill ? choices : null,
      answer: { type: "equation", canonical: canon, latex: ansLatex, variables: ["x", "y"], meta: { linearEquation: true, targetVar: "y" } },
      hints: [
        `Hint 1 (First Move): Move the x-term to the right side: ${B}y = ${-A}x ${C >= 0 ? "+" : "-"} ${Math.abs(C)}.`,
        `Hint 2 (Halfway Checkpoint): Divide EVERY term on the right side by ${B}.`
      ],
      steps: [
        { latex: `${B}y = ${fmtLinearLatex(-A, C, "x")}`, annotation: `Subtract ${A}x from both sides.` },
        { latex: ansLatex, annotation: `Divide every term by ${B} and reduce.` }
      ],
      misconceptions: [
        { tag: "rearrange_slope_sign_err", match: `y = ${wrongSign.toCanonical()}`, feedback: `Check the sign of the slope after dividing by ${B}.` }
      ]
    });
  };

  GENERATORS["U8.S5"] = function (rng, seed, mode, variant) {
    // Mandatory: >= 50% of tables use non-unit steps (Δx in {2, 3, 4}), and 25% omit x = 0
    const dx = variant === "non_unit_table" ? rng.pick([2, 3, 4]) : rng.next() < 0.65 ? rng.pick([2, 3, 4]) : 1;
    const omitZero = rng.next() < 0.3;
    const mInt = rng.nonZeroInt(-4, 4);
    const b = rng.int(-6, 6);
    const startX = omitZero ? rng.pick([1, 2, -2]) : 0;
    const xs = [startX, startX + dx, startX + 2 * dx, startX + 3 * dx];
    const ys = xs.map((x) => mInt * x + b);
    const dy = ys[1] - ys[0];

    const rhsExpr = new LinearExpr(new Map([["x", Fraction.from(mInt)]]), Fraction.from(b));
    const canon = `y = ${rhsExpr.toCanonical()}`;
    const ansLatex = `y = ${rhsExpr.toLatex()}`;
    const tableLatex = `\\begin{array}{c|cccc} x & ${xs[0]} & ${xs[1]} & ${xs[2]} & ${xs[3]} \\\\ \\hline y & ${ys[0]} & ${ys[1]} & ${ys[2]} & ${ys[3]} \\end{array}`;

    return makeProblem("U8.S5", seed, mode, variant || (dx > 1 ? "non_unit_table" : "unit_table"), {
      inputType: "equation",
      promptText: "Write the linear equation y = mx + b represented by this table:",
      promptLatex: tableLatex,
      answer: { type: "equation", canonical: canon, latex: ansLatex, variables: ["x", "y"], meta: { linearEquation: true, targetVar: "y", dx } },
      hints: [
        `Hint 1 (First Move): Compute m = Δy / Δx = (${ys[1]} - ${ys[0]}) / (${xs[1]} - ${xs[0]}) = ${dy}/${dx} = ${mInt}.`,
        omitZero
          ? `Hint 2 (Halfway Checkpoint): Plug (${xs[0]}, ${ys[0]}) into y = ${mInt}x + b to solve for b = ${b}.`
          : `Hint 2 (Halfway Checkpoint): Read the y-intercept directly at x = 0: b = ${b}.`
      ],
      steps: [
        { latex: `m = \\frac{${dy}}{${dx}} = ${mInt}`, annotation: `Divide Δy by Δx (note Δx = ${dx}).` },
        { latex: ansLatex, annotation: `Combine m = ${mInt} and y-intercept b = ${b}.` }
      ],
      misconceptions: [
        ...(dx > 1
          ? [{ tag: "unit_step_table_assumption", match: `y = ${new LinearExpr(new Map([["x", Fraction.from(dy)]]), Fraction.from(b)).toCanonical()}`, feedback: `Always divide Δy (${dy}) by Δx (${dx})—do not assume Δx = 1!` }]
          : [])
      ]
    });
  };

  GENERATORS["U8.S6"] = function (rng, seed, mode, variant) {
    // Restored from 05 Section 2A:
    // Interpret m (rate + sign/direction) and b (starting value) in real-world linear models (V = 500 - 15t).
    // Mobile choice4 separates rate-per-unit, starting value, x-intercept (time to zero), and value at t = |m|.
    const rate = rng.pick([10, 12, 15, 20, 25]);
    const timeToZero = rng.int(10, 30);
    const startVal = rate * timeToZero;
    const askSlope = rng.next() < 0.6;

    const eqLatex = `V = ${startVal} - ${rate}t`;
    const promptText = askSlope
      ? `A water tank's volume (gallons) after t minutes is modeled by V = ${startVal} - ${rate}t. What does -${rate} represent?`
      : `A water tank's volume (gallons) after t minutes is modeled by V = ${startVal} - ${rate}t. What does ${startVal} represent?`;

    const rateOpt = { label: `The tank drains ${rate} gallons each minute`, latex: `\\text{Drains } ${rate}\\text{ gal/min}` };
    const startOpt = { label: `The tank starts with ${startVal} gallons at t = 0`, latex: `\\text{Starts at } ${startVal}\\text{ gal}` };
    const xIntOpt = { label: `It takes ${timeToZero} minutes for the tank to empty`, latex: `\\text{Empties at } t = ${timeToZero}\\text{ min}` };
    const atMOpt = { label: `The volume remaining after ${rate} minutes`, latex: `\\text{Volume at } t = ${rate}\\text{ min}` };

    const choices = askSlope
      ? buildChoices(rng, rateOpt, [
          { ...startOpt, misconceptionTag: "slope_intercept_role_swap", feedback: `${startVal} is the starting value (y-intercept), while -${rate} is the rate of change (slope).` },
          { ...xIntOpt, misconceptionTag: "ignored_negative_rate", feedback: `-${rate} is the rate per minute, not the total time to empty.` },
          { ...atMOpt, misconceptionTag: "ignored_negative_rate", feedback: `-${rate} is the change per 1 minute, not a specific time value.` }
        ])
      : buildChoices(rng, startOpt, [
          { ...rateOpt, misconceptionTag: "slope_intercept_role_swap", feedback: `-${rate} is the rate per minute; ${startVal} is the initial amount at t = 0.` },
          { ...xIntOpt, misconceptionTag: "slope_intercept_role_swap", feedback: `${startVal} is in gallons (starting volume), not minutes.` },
          { ...atMOpt, misconceptionTag: "slope_intercept_role_swap", feedback: `${startVal} is the volume at t = 0.` }
        ]);

    return makeProblem("U8.S6", seed, mode, variant || (askSlope ? "interp_slope" : "interp_intercept"), {
      inputType: "choice4",
      promptText,
      promptLatex: eqLatex,
      choices,
      answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: {} },
      hints: [
        "Hint 1 (First Move): Compare to y = b + mt: the number multiplied by t is the rate per unit (slope); the standalone constant is the starting value.",
        askSlope
          ? `Hint 2 (Halfway Checkpoint): The minus sign on -${rate} means volume is DECREASING by ${rate} gallons per minute.`
          : `Hint 2 (Halfway Checkpoint): At t = 0, V = ${startVal} - ${rate}(0) = ${startVal}.`
      ],
      steps: [
        { latex: eqLatex, annotation: askSlope ? `Slope m = -${rate} means draining ${rate} gal/min.` : `Intercept b = ${startVal} is the starting volume at t = 0.` }
      ]
    });
  };

  // ---- UNIT 9: Formula Geometry & Data ----

  GENERATORS["U9.S1"] = function (rng, seed, mode, variant) {
    const kind = rng.pick(["comp", "supp", "vertical", "triangle"]);
    const askAngle = rng.next() < 0.4;

    if (kind === "vertical") {
      const tuple = sampleWithGuard(
        100,
        () => {
          const x = rng.int(6, 25);
          const a = rng.int(3, 6);
          const c = rng.int(1, a - 1);
          const b = rng.nonZeroInt(-15, 25);
          const angleVal = a * x + b;
          const d = angleVal - c * x;
          if (angleVal < 20 || angleVal > 160 || Math.abs(d) > 40) return null;
          return { x, a, b, c, d, angleVal };
        },
        () => ({ x: 15, a: 4, b: 10, c: 2, d: 40, angleVal: 70 })
      );
      const e1 = fmtLinearLatex(tuple.a, tuple.b, "x");
      const e2 = fmtLinearLatex(tuple.c, tuple.d, "x");
      const ans = askAngle ? tuple.angleVal : tuple.x;
      return makeProblem("U9.S1", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: askAngle
          ? "Two vertical angles have measures shown below. Find the measure of each angle (in degrees):"
          : "Two vertical angles have measures shown below. Solve for x:",
        promptLatex: `(${e1})^\\circ \\text{ and } (${e2})^\\circ`,
        svgData: { type: "anglePair", params: { kind: "vertical", expr1: e1, expr2: e2 } },
        answer: { type: "numeric", canonical: String(ans), latex: askAngle ? `${ans}^\\circ` : String(ans), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): Vertical angles are EQUAL, so set ${e1} = ${e2}.`,
          `Hint 2 (Halfway Checkpoint): Solving gives x = ${tuple.x}${askAngle ? "; substitute back to get " + tuple.angleVal + "°" : ""}.`
        ],
        steps: [
          { latex: `${e1} = ${e2} \\implies x = ${tuple.x}`, annotation: "Vertical angles are congruent (equal)." },
          ...(askAngle ? [{ latex: `${tuple.a}(${tuple.x}) ${tuple.b >= 0 ? "+" : "-"} ${Math.abs(tuple.b)} = ${tuple.angleVal}^\\circ`, annotation: "Substitute x to find the angle measure." }] : [])
        ],
        misconceptions: [
          ...(askAngle ? [{ tag: "stopped_at_x_not_angle", match: String(tuple.x), feedback: `x = ${tuple.x}, but the question asks for the ANGLE MEASURE (${tuple.angleVal}°).` }] : []),
          { tag: "vertical_sum_180_err", match: new Fraction(180 - tuple.b - tuple.d, tuple.a + tuple.c).toCanonical(), feedback: "Vertical angles are EQUAL to each other—they do not sum to 180°." }
        ]
      });
    }

    if (kind === "triangle") {
      const tuple = sampleWithGuard(
        100,
        () => {
          const x = rng.int(8, 25);
          const a = rng.int(1, 3);
          const b = rng.int(1, 3);
          const c = rng.int(1, 3);
          const k1 = rng.nonZeroInt(-10, 20);
          const k2 = rng.nonZeroInt(-10, 20);
          const ang1 = a * x + k1;
          const ang2 = b * x + k2;
          const ang3 = 180 - ang1 - ang2;
          if (ang1 < 15 || ang2 < 15 || ang3 < 15) return null;
          const k3 = ang3 - c * x;
          if (Math.abs(k3) > 40) return null;
          return { x, a, k1, b, k2, c, k3, ang1, ang2, ang3 };
        },
        () => ({ x: 20, a: 2, k1: 10, b: 3, k2: 0, c: 2, k3: 30, ang1: 50, ang2: 60, ang3: 70 })
      );
      const e1 = fmtLinearLatex(tuple.a, tuple.k1, "x");
      const e2 = fmtLinearLatex(tuple.b, tuple.k2, "x");
      const e3 = fmtLinearLatex(tuple.c, tuple.k3, "x");
      return makeProblem("U9.S1", seed, mode, variant || kind, {
        inputType: "numeric",
        promptText: "A triangle has interior angles shown below. Solve for x:",
        promptLatex: `(${e1})^\\circ,\\; (${e2})^\\circ,\\; (${e3})^\\circ`,
        answer: { type: "numeric", canonical: String(tuple.x), latex: String(tuple.x), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): The three interior angles of any triangle sum to 180°.",
          `Hint 2 (Halfway Checkpoint): Combine like terms: ${tuple.a + tuple.b + tuple.c}x + (${tuple.k1 + tuple.k2 + tuple.k3}) = 180.`
        ],
        steps: [
          { latex: `(${e1}) + (${e2}) + (${e3}) = 180`, annotation: "Sum of triangle interior angles equals 180°." },
          { latex: `x = ${tuple.x}`, annotation: "Combine like terms and solve for x." }
        ],
        misconceptions: []
      });
    }

    // Complementary (90) or Supplementary (180)
    const targetSum = kind === "comp" ? 90 : 180;
    const wrongSum = kind === "comp" ? 180 : 90;
    const tuple = sampleWithGuard(
      100,
      () => {
        const x = rng.int(5, 25);
        const a = rng.int(1, 4);
        const c = rng.int(1, 4);
        const b = rng.nonZeroInt(-10, 20);
        const ang1 = a * x + b;
        const ang2 = targetSum - ang1;
        if (ang1 < 12 || ang2 < 12) return null;
        const d = ang2 - c * x;
        if (Math.abs(d) > 35) return null;
        return { x, a, b, c, d, ang1, ang2 };
      },
      () =>
        kind === "comp"
          ? { x: 15, a: 2, b: 10, c: 3, d: 5, ang1: 40, ang2: 50 }
          : { x: 30, a: 2, b: 10, c: 3, d: 20, ang1: 70, ang2: 110 }
    );
    const e1 = fmtLinearLatex(tuple.a, tuple.b, "x");
    const e2 = fmtLinearLatex(tuple.c, tuple.d, "x");
    const ans = askAngle ? tuple.ang1 : tuple.x;
    const label = kind === "comp" ? "complementary" : "supplementary";
    return makeProblem("U9.S1", seed, mode, variant || kind, {
      inputType: "numeric",
      promptText: askAngle
        ? `Two ${label} angles measure (${e1})° and (${e2})°. Find the measure of the first angle (in degrees):`
        : `Two ${label} angles measure (${e1})° and (${e2})°. Solve for x:`,
      promptLatex: `(${e1})^\\circ \\text{ and } (${e2})^\\circ \\text{ (${label})}`,
      svgData: { type: "anglePair", params: { kind, expr1: e1, expr2: e2 } },
      answer: { type: "numeric", canonical: String(ans), latex: askAngle ? `${ans}^\\circ` : String(ans), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): ${label[0].toUpperCase() + label.slice(1)} angles add up to ${targetSum}°.`,
        `Hint 2 (Halfway Checkpoint): (${e1}) + (${e2}) = ${targetSum} gives x = ${tuple.x}.`
      ],
      steps: [
        { latex: `(${e1}) + (${e2}) = ${targetSum} \\implies x = ${tuple.x}`, annotation: `${label} angles sum to ${targetSum}°.` },
        ...(askAngle ? [{ latex: `${tuple.a}(${tuple.x}) ${tuple.b >= 0 ? "+" : "-"} ${Math.abs(tuple.b)} = ${tuple.ang1}^\\circ`, annotation: "Substitute x into the first angle expression." }] : [])
      ],
      misconceptions: [
        { tag: "comp_supp_swap", match: new Fraction(wrongSum - tuple.b - tuple.d, tuple.a + tuple.c).toCanonical(), feedback: `Complementary angles sum to 90°; supplementary angles sum to 180°.` },
        ...(askAngle ? [{ tag: "stopped_at_x_not_angle", match: String(tuple.x), feedback: `x = ${tuple.x}, so plug x back in to find the angle (${tuple.ang1}°).` }] : [])
      ]
    });
  };

  GENERATORS["U9.S2"] = function (rng, seed, mode, variant) {
    const kind = variant === "circle" ? "circle_area" : rng.weightedPick([
      { value: "circle_area", weight: 35 },
      { value: "circle_circ", weight: 25 },
      { value: "tri_area", weight: 20 },
      { value: "reverse_tri", weight: 20 }
    ]);

    if (kind === "circle_area") {
      // Mandatory: >= 50% give diameter d (even integer)
      const giveDiam = rng.next() < 0.6;
      const r = rng.int(3, 12);
      const d = 2 * r;
      const ans = new PiTerm(Fraction.from(r * r));
      const trapDiam = new PiTerm(Fraction.from(d * d));
      return makeProblem("U9.S2", seed, mode, variant || "circle_area", {
        inputType: "pi_term",
        hasPiKey: true,
        promptText: giveDiam
          ? `Find the exact area (in terms of π) of a circle with diameter d = ${d}:`
          : `Find the exact area (in terms of π) of a circle with radius r = ${r}:`,
        promptLatex: giveDiam ? `d = ${d},\\quad A = \\text{?}` : `r = ${r},\\quad A = \\text{?}`,
        svgData: { type: "circle", params: { r, showDiameter: giveDiam } },
        answer: { type: "pi_term", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: { piCoeff: r * r } },
        hints: [
          giveDiam ? `Hint 1 (First Move): Cut the diameter in half first: r = ${d} ÷ 2 = ${r}.` : "Hint 1 (First Move): Use the area formula A = πr².",
          `Hint 2 (Halfway Checkpoint): Substitute r = ${r}: A = π(${r})² = ${r * r}π.`
        ],
        steps: [
          ...(giveDiam ? [{ latex: `r = \\frac{${d}}{2} = ${r}`, annotation: "Convert diameter to radius." }] : []),
          { latex: `A = \\pi(${r})^{2} = ${ans.toLatex()}`, annotation: "Leave the answer exact in terms of π." }
        ],
        misconceptions: [
          ...(giveDiam ? [{ tag: "diameter_used_as_radius", match: trapDiam.toCanonical(), feedback: `Halve the diameter (${d} → r = ${r}) before squaring in A = πr²!` }] : []),
          { tag: "area_perimeter_swap", match: new PiTerm(Fraction.from(2 * r)).toCanonical(), feedback: "2πr is circumference; circle AREA is πr²." }
        ]
      });
    }

    if (kind === "circle_circ") {
      const giveDiam = rng.next() < 0.5;
      const r = rng.int(3, 12);
      const d = 2 * r;
      const ans = new PiTerm(Fraction.from(d));
      return makeProblem("U9.S2", seed, mode, variant || "circle_circ", {
        inputType: "pi_term",
        hasPiKey: true,
        promptText: giveDiam
          ? `Find the exact circumference (in terms of π) of a circle with diameter d = ${d}:`
          : `Find the exact circumference (in terms of π) of a circle with radius r = ${r}:`,
        promptLatex: giveDiam ? `d = ${d},\\quad C = \\text{?}` : `r = ${r},\\quad C = \\text{?}`,
        svgData: { type: "circle", params: { r, showDiameter: giveDiam } },
        answer: { type: "pi_term", canonical: ans.toCanonical(), latex: ans.toLatex(), variables: [], meta: { piCoeff: d } },
        hints: [
          "Hint 1 (First Move): Use C = 2πr = πd.",
          `Hint 2 (Halfway Checkpoint): C = ${d}π.`
        ],
        steps: [
          { latex: giveDiam ? `C = \\pi d = ${ans.toLatex()}` : `C = 2\\pi(${r}) = ${ans.toLatex()}`, annotation: "Leave exact in terms of π." }
        ],
        misconceptions: [
          { tag: "area_perimeter_swap", match: new PiTerm(Fraction.from(r * r)).toCanonical(), feedback: "πr² is area; circumference is 2πr = πd." }
        ]
      });
    }

    if (kind === "tri_area") {
      const b = rng.int(4, 16);
      const h = rng.int(3, 14);
      const bEven = b % 2 === 0 ? b : b + 1;
      const area = (bEven * h) / 2;
      return makeProblem("U9.S2", seed, mode, variant || kind, {
        inputType: "numeric",
        hasPiKey: false,
        promptText: `Find the area of a triangle with base b = ${bEven} and height h = ${h}:`,
        promptLatex: `b = ${bEven},\\; h = ${h},\\; A_{\\triangle} = \\text{?}`,
        answer: { type: "numeric", canonical: String(area), latex: String(area), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Use A = (1/2)bh (don't forget the 1/2!).",
          `Hint 2 (Halfway Checkpoint): (1/2)(${bEven})(${h}) = ${bEven / 2} · ${h}.`
        ],
        steps: [
          { latex: `A = \\frac{1}{2}(${bEven})(${h}) = ${area}`, annotation: "Multiply base by height and divide by 2." }
        ],
        misconceptions: [
          { tag: "forgot_half_triangle", match: String(bEven * h), feedback: "A triangle's area is HALF of base × height: A = (1/2)bh." }
        ]
      });
    }

    // Reverse-formula: given triangle Area and base, find height h
    const b = rng.pick([6, 8, 10, 12, 14]);
    const h = rng.int(4, 15);
    const area = (b * h) / 2;
    return makeProblem("U9.S2", seed, mode, variant || "reverse_tri", {
      inputType: "numeric",
      hasPiKey: false,
      promptText: `A triangle has area A = ${area} and base b = ${b}. Find its height h:`,
      promptLatex: `A = ${area},\\; b = ${b},\\; h = \\text{?}`,
      answer: { type: "numeric", canonical: String(h), latex: String(h), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Substitute into A = (1/2)bh: ${area} = (1/2)(${b})h.`,
        `Hint 2 (Halfway Checkpoint): ${area} = ${b / 2}h, so divide ${area} by ${b / 2}.`
      ],
      steps: [
        { latex: `${area} = \\frac{1}{2}(${b})h \\implies ${area} = ${b / 2}h`, annotation: "Substitute known values into A = (1/2)bh." },
        { latex: `h = ${h}`, annotation: `Divide both sides by ${b / 2}.` }
      ],
      misconceptions: [
        { tag: "forgot_half_triangle", match: new Fraction(area, b).toCanonical(), feedback: "Remember the 1/2 in A = (1/2)bh—multiply area by 2 before dividing by base!" }
      ]
    });
  };

  GENERATORS["U9.S3"] = function (rng, seed, mode, variant) {
    const kind = rng.weightedPick([
      { value: "cylinder", weight: 50 },
      { value: "prism", weight: 25 },
      { value: "missing_h", weight: 25 }
    ]);

    if (kind === "cylinder") {
      // >= 40% give diameter d
      const giveDiam = rng.next() < 0.5;
      const r = rng.int(2, 8);
      const d = 2 * r;
      const h = rng.int(3, 12);
      const vol = new PiTerm(Fraction.from(r * r * h));
      return makeProblem("U9.S3", seed, mode, variant || "cylinder", {
        inputType: "pi_term",
        hasPiKey: true,
        promptText: giveDiam
          ? `Find the exact volume (in terms of π) of a cylinder with diameter d = ${d} and height h = ${h}:`
          : `Find the exact volume (in terms of π) of a cylinder with radius r = ${r} and height h = ${h}:`,
        promptLatex: giveDiam ? `d = ${d},\\; h = ${h},\\; V = \\text{?}` : `r = ${r},\\; h = ${h},\\; V = \\text{?}`,
        svgData: { type: "cylinder", params: { r, h, showDiameter: giveDiam } },
        answer: { type: "pi_term", canonical: vol.toCanonical(), latex: vol.toLatex(), variables: [], meta: { piCoeff: r * r * h } },
        hints: [
          giveDiam ? `Hint 1 (First Move): Find radius first: r = ${d} ÷ 2 = ${r}. Then use V = πr²h.` : "Hint 1 (First Move): Use V = πr²h.",
          `Hint 2 (Halfway Checkpoint): V = π(${r})²(${h}) = π(${r * r})(${h}).`
        ],
        steps: [
          ...(giveDiam ? [{ latex: `r = \\frac{${d}}{2} = ${r}`, annotation: "Convert diameter to radius." }] : []),
          { latex: `V = \\pi(${r})^{2}(${h}) = ${vol.toLatex()}`, annotation: "Square the radius, multiply by height, and keep exact π." }
        ],
        misconceptions: [
          ...(giveDiam ? [{ tag: "diameter_used_as_radius", match: new PiTerm(Fraction.from(d * d * h)).toCanonical(), feedback: `Use radius r = ${r} (half of diameter ${d}), not ${d}.` }] : []),
          { tag: "cylinder_forgot_square_r", match: new PiTerm(Fraction.from(r * h)).toCanonical(), feedback: "Remember to SQUARE the radius in V = πr²h." }
        ]
      });
    }

    if (kind === "prism") {
      const l = rng.int(3, 12);
      const w = rng.int(2, 9);
      const h = rng.int(2, 10);
      const V = l * w * h;
      return makeProblem("U9.S3", seed, mode, variant || "prism", {
        inputType: "numeric",
        hasPiKey: false,
        promptText: `Find the volume of a rectangular prism with length ${l}, width ${w}, and height ${h}:`,
        promptLatex: `l = ${l},\\; w = ${w},\\; h = ${h},\\; V = \\text{?}`,
        answer: { type: "numeric", canonical: String(V), latex: String(V), variables: [], meta: {} },
        hints: [
          "Hint 1 (First Move): Use V = lwh.",
          `Hint 2 (Halfway Checkpoint): Base area B = ${l} · ${w} = ${l * w}; multiply by height ${h}.`
        ],
        steps: [{ latex: `V = (${l})(${w})(${h}) = ${V}`, annotation: "Multiply length × width × height." }],
        misconceptions: []
      });
    }

    // Missing height h of a cylinder given V = k*pi and r
    const r = rng.int(2, 6);
    const h = rng.int(3, 12);
    const volCoeff = r * r * h;
    return makeProblem("U9.S3", seed, mode, variant || "missing_h", {
      inputType: "numeric",
      hasPiKey: false,
      promptText: `A cylinder has volume V = ${volCoeff}π and radius r = ${r}. Find its height h:`,
      promptLatex: `V = ${volCoeff}\\pi,\\; r = ${r},\\; h = \\text{?}`,
      svgData: { type: "cylinder", params: { r, h: "?", showDiameter: false } },
      answer: { type: "numeric", canonical: String(h), latex: String(h), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Substitute into V = πr²h: ${volCoeff}π = π(${r})²h.`,
        `Hint 2 (Halfway Checkpoint): Divide both sides by ${r * r}π.`
      ],
      steps: [
        { latex: `${volCoeff}\\pi = ${r * r}\\pi h`, annotation: "Square the radius." },
        { latex: `h = \\frac{${volCoeff}}{${r * r}} = ${h}`, annotation: `Cancel π and divide by ${r * r}.` }
      ],
      misconceptions: [
        { tag: "cylinder_forgot_square_r", match: new Fraction(volCoeff, r).toCanonical(), feedback: `Divide by r² (${r * r}), not r (${r}).` }
      ]
    });
  };

  GENERATORS["U9.S4"] = function (rng, seed, mode, variant) {
    const isDrill = mode === "drill";
    const missingLeg = variant === "hyp_triple" ? false : variant === "leg_triple" ? true : rng.next() < 0.55;

    // Tier 3: Desktop / U9 Item 15 / Final Item 29 ONLY (allowCalculator: true)
    if (variant === "decimal_calc") {
      const pairs = [
        { a: 6, c: 11, leg: true },
        { a: 7, c: 12, leg: true },
        { a: 5, b: 9, leg: false },
        { a: 8, b: 11, leg: false },
        { a: 9, c: 14, leg: true }
      ];
      const p = rng.pick(pairs);
      const rawVal = p.leg ? Math.sqrt(p.c * p.c - p.a * p.a) : Math.sqrt(p.a * p.a + p.b * p.b);
      const rounded = Math.round(rawVal * 10) / 10;
      const ansStr = rounded.toFixed(1);
      return makeProblem("U9.S4", seed, mode, "decimal_calc", {
        allowCalculator: true,
        inputType: "decimal_rounded",
        promptText: p.leg
          ? `A ${p.c}-ft ladder leans against a wall, reaching ${p.a} ft high. Find the base distance to the nearest tenth (calculator allowed):`
          : `A right triangle has legs ${p.a} m and ${p.b} m. Find the hypotenuse length to the nearest tenth (calculator allowed):`,
        promptLatex: p.leg ? `a = ${p.a},\\; c = ${p.c},\\; b \\approx \\text{?}` : `a = ${p.a},\\; b = ${p.b},\\; c \\approx \\text{?}`,
        svgData: { type: "rightTriangle", params: p.leg ? { a: p.a, b: "x", c: p.c } : { a: p.a, b: p.b, c: "x" } },
        answer: { type: "decimal_rounded", canonical: ansStr, latex: ansStr, variables: [], meta: { tolerance: 0.05 } },
        hints: [
          p.leg ? `Hint 1 (First Move): Set up ${p.a}² + x² = ${p.c}² (hypotenuse ${p.c} goes alone!).` : `Hint 1 (First Move): Set up ${p.a}² + ${p.b}² = c².`,
          p.leg ? `Hint 2 (Halfway Checkpoint): x = √(${p.c * p.c} - ${p.a * p.a}) = √${p.c * p.c - p.a * p.a}.` : `Hint 2 (Halfway Checkpoint): c = √(${p.a * p.a} + ${p.b * p.b}) = √${p.a * p.a + p.b * p.b}.`
        ],
        steps: [
          { latex: p.leg ? `x^{2} = ${p.c}^{2} - ${p.a}^{2} = ${p.c * p.c - p.a * p.a}` : `c^{2} = ${p.a}^{2} + ${p.b}^{2} = ${p.a * p.a + p.b * p.b}`, annotation: "Solve for the squared unknown." },
          { latex: `\\approx ${ansStr}`, annotation: "Take the square root and round to the nearest tenth." }
        ]
      });
    }

    // Mobile choice4 setup drill
    if (isDrill) {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]];
      const [a, b, c] = rng.pick(triples);
      const correctEq = missingLeg ? `x^2 + ${a}^2 = ${c}^2` : `${a}^2 + ${b}^2 = x^2`;
      const correctLatex = missingLeg ? `x^{2} + ${a}^{2} = ${c}^{2}` : `${a}^{2} + ${b}^{2} = x^{2}`;
      const promptText = missingLeg
        ? `A right triangle has hypotenuse ${c} and one leg ${a}. Which equation finds the missing leg x?`
        : `A right triangle has legs ${a} and ${b}. Which equation finds the hypotenuse x?`;
      const choices = missingLeg
        ? buildChoices(rng, { label: correctEq, latex: correctLatex }, [
            { label: `${a}^2 + ${c}^2 = x^2`, latex: `${a}^{2} + ${c}^{2} = x^{2}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: `The hypotenuse (${c}) must go ALONE on the right side of a² + b² = c²!` },
            { label: `x + ${a} = ${c}`, latex: `x + ${a} = ${c}`, misconceptionTag: "radical_add_distribute", feedback: "Pythagorean theorem squares each side: a² + b² = c²." },
            { label: `x^2 - ${a}^2 = ${c}^2`, latex: `x^{2} - ${a}^{2} = ${c}^{2}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: "The two legs ADD to equal the hypotenuse squared: x² + a² = c²." }
          ])
        : buildChoices(rng, { label: correctEq, latex: correctLatex }, [
            { label: `x^2 + ${a}^2 = ${b}^2`, latex: `x^{2} + ${a}^{2} = ${b}^{2}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: "The hypotenuse x is opposite the 90° angle, so x² goes alone." },
            { label: `${a} + ${b} = x`, latex: `${a} + ${b} = x`, misconceptionTag: "radical_add_distribute", feedback: "Square each side before adding: a² + b² = c²." },
            { label: `${b}^2 - ${a}^2 = x^2`, latex: `${b}^{2} - ${a}^{2} = x^{2}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: "When finding the hypotenuse, ADD the squares of the legs." }
          ]);
      return makeProblem("U9.S4", seed, mode, variant || "setup_drill", {
        inputType: "choice4",
        promptText,
        promptLatex: missingLeg ? `\\text{Leg } ${a},\\; \\text{Hypotenuse } ${c}` : `\\text{Legs } ${a} \\text{ and } ${b}`,
        svgData: { type: "rightTriangle", params: missingLeg ? { a, b: "x", c } : { a, b, c: "x" } },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: {} },
        hints: [
          "Hint 1 (First Move): Locate the hypotenuse (longest side, opposite the 90° angle)—it always goes alone as c².",
          `Hint 2 (Halfway Checkpoint): Substitute into a² + b² = c²: ${correctEq}.`
        ],
        steps: [{ latex: correctLatex, annotation: "Place the hypotenuse alone as c²." }]
      });
    }

    // Tier 2: Exact simplified radical (no-calc)
    const isRadical = variant === "radical" ? true : variant === "hyp_triple" || variant === "leg_triple" ? false : rng.next() < 0.35;
    if (isRadical) {
      const radCases = [
        { a: 3, b: 6, missingLeg: false }, // sqrt(45) = 3sqrt(5)
        { a: 4, b: 8, missingLeg: false }, // sqrt(80) = 4sqrt(5)
        { a: 6, b: 6, missingLeg: false }, // sqrt(72) = 6sqrt(2)
        { a: 4, c: 8, missingLeg: true },  // sqrt(48) = 4sqrt(3)
        { a: 6, c: 10, missingLeg: false }, // skip? no 6,10 -> leg=8, so use 5, c=9 -> sqrt(56)=2sqrt(14)
        { a: 3, c: 7, missingLeg: true },  // sqrt(40) = 2sqrt(10)
        { a: 6, c: 12, missingLeg: true }  // sqrt(108) = 6sqrt(3)
      ];
      const rc = rng.pick(radCases.filter((r) => !(r.a === 6 && r.c === 10)));
      const radSq = rc.missingLeg ? rc.c * rc.c - rc.a * rc.a : rc.a * rc.a + rc.b * rc.b;
      const ansRad = new Radical(Fraction.ONE, radSq).simplify();
      return makeProblem("U9.S4", seed, mode, "radical", {
        inputType: "radical",
        promptText: rc.missingLeg
          ? `A right triangle has hypotenuse c = ${rc.c} and leg a = ${rc.a}. Find the exact simplified length of the other leg:`
          : `A right triangle has legs a = ${rc.a} and b = ${rc.b}. Find the exact simplified hypotenuse:`,
        promptLatex: rc.missingLeg ? `a = ${rc.a},\\; c = ${rc.c},\\; b = \\text{?}` : `a = ${rc.a},\\; b = ${rc.b},\\; c = \\text{?}`,
        svgData: { type: "rightTriangle", params: rc.missingLeg ? { a: rc.a, b: "x", c: rc.c } : { a: rc.a, b: rc.b, c: "x" } },
        answer: { type: "radical", canonical: ansRad.toCanonical(), latex: ansRad.toLatex(), variables: [], meta: {} },
        hints: [
          rc.missingLeg ? `Hint 1 (First Move): Subtract squares: b² = ${rc.c}² - ${rc.a}² = ${radSq}.` : `Hint 1 (First Move): Add squares: c² = ${rc.a}² + ${rc.b}² = ${radSq}.`,
          `Hint 2 (Halfway Checkpoint): Take √${radSq} and extract the largest perfect square factor.`
        ],
        steps: [
          { latex: `x^{2} = ${radSq}`, annotation: "Compute the squared unknown." },
          { latex: `x = \\sqrt{${radSq}} = ${ansRad.toLatex()}`, annotation: "Extract the largest perfect square factor." }
        ],
        misconceptions: [
          { tag: "pyth_forgot_sqrt", match: String(radSq), feedback: `Don't stop at x² = ${radSq}—take the square root!` },
          ...(rc.missingLeg ? [{ tag: "pyth_always_add_hypotenuse", match: new Radical(Fraction.ONE, rc.c * rc.c + rc.a * rc.a).simplify().toCanonical(), feedback: "When the hypotenuse is given, SUBTRACT c² - a² instead of adding." }] : [])
        ]
      });
    }

    // Tier 1: Pythagorean Triples (no-calc)
    const triples = [
      [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
      [6, 8, 10], [9, 12, 15], [10, 24, 26], [12, 16, 20]
    ];
    const [a, b, c] = rng.pick(triples);
    const ans = missingLeg ? b : c;
    return makeProblem("U9.S4", seed, mode, variant || (missingLeg ? "leg_triple" : "hyp_triple"), {
      inputType: "numeric",
      promptText: missingLeg
        ? `A right triangle has hypotenuse c = ${c} and leg a = ${a}. Find the missing leg b:`
        : `A right triangle has legs a = ${a} and b = ${b}. Find the hypotenuse c:`,
      promptLatex: missingLeg ? `a = ${a},\\; c = ${c},\\; b = \\text{?}` : `a = ${a},\\; b = ${b},\\; c = \\text{?}`,
      svgData: { type: "rightTriangle", params: missingLeg ? { a, b: "x", c } : { a, b, c: "x" } },
      answer: { type: "numeric", canonical: String(ans), latex: String(ans), variables: [], meta: {} },
      hints: [
        missingLeg ? `Hint 1 (First Move): Set up ${a}² + b² = ${c}² and subtract ${a}² from ${c}².` : `Hint 1 (First Move): Set up ${a}² + ${b}² = c².`,
        missingLeg ? `Hint 2 (Halfway Checkpoint): b² = ${c * c} - ${a * a} = ${b * b}; take the square root.` : `Hint 2 (Halfway Checkpoint): c² = ${a * a} + ${b * b} = ${c * c}; take the square root.`
      ],
      steps: [
        { latex: missingLeg ? `b^{2} = ${c}^{2} - ${a}^{2} = ${b * b}` : `c^{2} = ${a}^{2} + ${b}^{2} = ${c * c}`, annotation: "Solve for the squared side." },
        { latex: `${missingLeg ? "b" : "c"} = \\sqrt{${ans * ans}} = ${ans}`, annotation: "Take the positive square root." }
      ],
      misconceptions: [
        { tag: "pyth_forgot_sqrt", match: String(ans * ans), feedback: `Don't forget the final square root: √${ans * ans} = ${ans}!` },
        ...(missingLeg ? [{ tag: "pyth_always_add_hypotenuse", match: String(c * c + a * a), feedback: "When finding a missing leg, subtract c² - a² (never add c² + a²)." }] : [])
      ]
    });
  };

  GENERATORS["U9.S5"] = function (rng, seed, mode, variant) {
    // Decimal calculator data set ONLY for Final Item 30 (variant === "decimal_calc")
    if (variant === "decimal_calc") {
      const vals = [12.4, 15.8, 19.2, 14.6, 17.5].map((v) => Math.round((v + rng.int(-3, 3) * 0.4) * 10) / 10);
      const sum = vals.reduce((s, v) => s + v, 0);
      const mean = Math.round((sum / vals.length) * 10) / 10;
      const ansStr = mean.toFixed(1);
      return makeProblem("U9.S5", seed, mode, "decimal_calc", {
        allowCalculator: true,
        inputType: "decimal_rounded",
        promptText: "Find the mean of the data set, rounded to the nearest tenth (calculator allowed):",
        promptLatex: `\\{${vals.map((v) => v.toFixed(1)).join(",\\; ")}\\}`,
        answer: { type: "decimal_rounded", canonical: ansStr, latex: ansStr, variables: [], meta: { tolerance: 0.05 } },
        hints: [
          "Hint 1 (First Move): Add all 5 data values together.",
          `Hint 2 (Halfway Checkpoint): Divide the sum (${sum.toFixed(1)}) by 5.`
        ],
        steps: [
          { latex: `\\frac{${sum.toFixed(1)}}{5} \\approx ${ansStr}`, annotation: "Divide total sum by count (5)." }
        ]
      });
    }

    const kind = variant === "median" ? "median" : variant === "missing_mean" ? "missing_mean" : rng.weightedPick([
      { value: "median", weight: 40 },
      { value: "mean", weight: 30 },
      { value: "missing_mean", weight: 30 }
    ]);

    if (kind === "median") {
      // MANDATORY: Guarantee raw middle element of unsorted list NEVER equals true sorted median!
      const list = sampleWithGuard(
        100,
        () => {
          const count = rng.pick([5, 7]);
          const arr = [];
          for (let i = 0; i < count; i++) arr.push(rng.int(4, 35));
          const sorted = arr.slice().sort((a, b) => a - b);
          const midIdx = Math.floor(count / 2);
          const trueMed = sorted[midIdx];
          const rawMid = arr[midIdx];
          if (rawMid === trueMed) return null;
          // Ensure all elements aren't trivially identical
          if (sorted[0] === sorted[count - 1]) return null;
          return { arr, sorted, trueMed, rawMid };
        },
        () => ({ arr: [14, 5, 22, 8, 11], sorted: [5, 8, 11, 14, 22], trueMed: 11, rawMid: 22 })
      );

      return makeProblem("U9.S5", seed, mode, "median", {
        inputType: "numeric",
        promptText: "Find the median of the data set:",
        promptLatex: `\\{${list.arr.join(",\\; ")}\\}`,
        answer: {
          type: "numeric",
          canonical: String(list.trueMed),
          latex: String(list.trueMed),
          variables: [],
          meta: { rawList: list.arr, rawMiddle: list.rawMid, trueMedian: list.trueMed }
        },
        hints: [
          "Hint 1 (First Move): ALWAYS sort the numbers from least to greatest before picking the middle value!",
          `Hint 2 (Halfway Checkpoint): Sorted order is {${list.sorted.join(", ")}}.`
        ],
        steps: [
          { latex: `\\{${list.sorted.join(",\\; ")}\\}`, annotation: "Sort the data set from least to greatest." },
          { latex: `${list.trueMed}`, annotation: "Pick the middle value of the sorted list." }
        ],
        misconceptions: [
          { tag: "unsorted_median", match: String(list.rawMid), feedback: `${list.rawMid} is only the middle of the UNSORTED list—sort the numbers first!` }
        ]
      });
    }

    if (kind === "missing_mean") {
      const targetMean = rng.int(78, 92);
      const s1 = targetMean - rng.int(4, 12);
      const s2 = targetMean + rng.int(1, 7);
      const s3 = targetMean - rng.int(1, 6);
      const xAns = 4 * targetMean - (s1 + s2 + s3);
      return makeProblem("U9.S5", seed, mode, "missing_mean", {
        inputType: "numeric",
        promptText: `Your first three quiz scores are ${s1}, ${s2}, and ${s3}. What score x on the 4th quiz gives a mean of ${targetMean}?`,
        promptLatex: `\\frac{${s1} + ${s2} + ${s3} + x}{4} = ${targetMean}`,
        answer: { type: "numeric", canonical: String(xAns), latex: String(xAns), variables: [], meta: {} },
        hints: [
          `Hint 1 (First Move): A mean of ${targetMean} across 4 quizzes requires a total sum of 4 · ${targetMean} = ${4 * targetMean}.`,
          `Hint 2 (Halfway Checkpoint): Your first three scores sum to ${s1 + s2 + s3}. Subtract from ${4 * targetMean}.`
        ],
        steps: [
          { latex: `${s1 + s2 + s3} + x = ${4 * targetMean}`, annotation: "Multiply both sides by 4 (total count including x)." },
          { latex: `x = ${xAns}`, annotation: `Subtract ${s1 + s2 + s3} from ${4 * targetMean}.` }
        ],
        misconceptions: [
          { tag: "missing_mean_count_err", match: String(3 * targetMean - (s1 + s2 + s3)), feedback: "There are 4 quizzes total (including x), so multiply the target mean by 4, not 3." }
        ]
      });
    }

    // Clean integer or .5 mean on 5 unsorted integers
    const count = 5;
    const meanInt = rng.int(10, 28);
    const d1 = rng.int(2, 7);
    const d2 = rng.int(1, 6);
    const arr = rng.shuffle([meanInt - d1, meanInt + d2, meanInt + d1, meanInt - d2, meanInt]);
    const sum = arr.reduce((s, v) => s + v, 0);
    return makeProblem("U9.S5", seed, mode, "mean", {
      inputType: "numeric",
      promptText: "Find the mean (average) of the data set:",
      promptLatex: `\\{${arr.join(",\\; ")}\\}`,
      answer: { type: "numeric", canonical: String(meanInt), latex: String(meanInt), variables: [], meta: {} },
      hints: [
        `Hint 1 (First Move): Add all ${count} numbers together.`,
        `Hint 2 (Halfway Checkpoint): The sum is ${sum}; divide by ${count}.`
      ],
      steps: [
        { latex: `\\frac{${arr.join(" + ")}}{${count}} = \\frac{${sum}}{${count}} = ${meanInt}`, annotation: `Sum the values and divide by ${count}.` }
      ],
      misconceptions: []
    });
  };

  // =========================================================================
  // 8. WWC "SPOT THE ILLEGAL STEP" ERROR-ANALYSIS GENERATOR (variant: "error_debug")
  // =========================================================================

  function generateErrorDebug(skillId, rng, seed, mode) {
    const unit = SKILLS[skillId].unit;

    // Unit-specific parameterized illegal-step generators with guaranteed originalResult !== brokenResult
    if (unit === 1) {
      const a = rng.int(3, 9);
      const b = rng.int(2, 5);
      const c = rng.int(2, 6);
      const d = rng.int(1, 4);
      const inner = c + d;
      const origVal = a - b * inner;
      const brokenVal = (a - b) * inner;
      const choices = buildChoices(rng, { label: "Line 2", latex: "\\text{Line 2: } " + `${a - b}(${c} + ${d})` }, [
        { label: "Line 1", latex: `\\text{Line 1: } ${a} - ${b}(${c} + ${d})`, misconceptionTag: "left_to_right_gems", feedback: "Line 1 is the original given expression." },
        { label: "Line 3", latex: `\\text{Line 3: } ${a - b}(${inner})`, misconceptionTag: "left_to_right_gems", feedback: "The illegal step happened earlier—check Line 2." },
        { label: "Line 4", latex: `\\text{Line 4: } ${brokenVal}`, misconceptionTag: "left_to_right_gems", feedback: "Line 4 just multiplies Line 3; the rule violation occurred at Line 2." }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the first line where an illegal mathematical step occurs:",
        promptLatex: `${a} - ${b}(${c} + ${d})`,
        brokenIndex: 1,
        proofCheck: {
          varName: null,
          testValue: null,
          originalResultLatex: String(origVal),
          brokenResultLatex: String(brokenVal)
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: { brokenIndex: 1 } },
        hints: [
          "Hint 1 (First Move): Check order of operations (GEMS) between Line 1 and Line 2.",
          `Hint 2 (Halfway Checkpoint): Line 2 subtracted ${a} - ${b} before multiplying by (${c} + ${d}).`
        ],
        steps: [
          { latex: `${a} - ${b}(${c} + ${d})`, annotation: "Original expression." },
          { latex: `${a - b}(${c} + ${d})`, annotation: "ILLEGAL: Subtracted before multiplying." },
          { latex: `${a - b}(${inner})`, annotation: "Evaluated parentheses." },
          { latex: `${brokenVal}`, annotation: `Incorrect final value (true value is ${origVal}).` }
        ]
      });
    }

    if (unit === 2) {
      const a = rng.pick([2, 3, 4]);
      const b = rng.pick([3, 5, 7]);
      const d = rng.pick([5, 7, 11]);
      const orig = new Fraction(a, b).add(new Fraction(b, d));
      const broken = new Fraction(a, d);
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } \\frac{${a}}{${d}}` }, [
        { label: "Line 1", latex: `\\text{Line 1: } \\frac{${a}}{${b}} + \\frac{${b}}{${d}}`, misconceptionTag: "cross_cancel_on_div", feedback: "Line 1 is the original expression." },
        { label: "Line 3", latex: `\\text{Line 3: } \\text{Final } \\frac{${a}}{${d}}`, misconceptionTag: "cross_cancel_on_div", feedback: "The illegal cancellation happened in Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "cross_cancel_on_div", feedback: "You can NEVER cross-cancel across addition (+)." }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in this fraction work:",
        promptLatex: `\\frac{${a}}{${b}} + \\frac{${b}}{${d}}`,
        brokenIndex: 1,
        proofCheck: {
          varName: null,
          testValue: null,
          originalResultLatex: orig.toLatex(),
          brokenResultLatex: broken.toLatex()
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: { brokenIndex: 1 } },
        hints: [
          "Hint 1 (First Move): Look closely at the operation between the two fractions (+ vs ·).",
          `Hint 2 (Halfway Checkpoint): Line 2 illegally canceled ${b} across addition!`
        ],
        steps: [
          { latex: `\\frac{${a}}{${b}} + \\frac{${b}}{${d}}`, annotation: "Original sum." },
          { latex: `\\frac{${a}}{${d}}`, annotation: `ILLEGAL: Cross-canceled ${b} across addition (+).` },
          { latex: `\\text{True value: } ${orig.toLatex()}`, annotation: "Find LCD instead of canceling across +." }
        ]
      });
    }

    if (unit === 3) {
      const c = rng.int(4, 9);
      const d = rng.int(2, 4);
      const a = rng.int(2, 4);
      const b = rng.int(2, 6);
      let testX = 2;
      while (c - d * (a * testX - b) === (c - d) * (a * testX - b)) testX++;
      const origVal = c - d * (a * testX - b);
      const brokenVal = (c - d) * (a * testX - b);
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } ${c - d}(${a}x - ${b})` }, [
        { label: "Line 1", latex: `\\text{Line 1: } ${c} - ${d}(${a}x - ${b})`, misconceptionTag: "pre_distributive_add", feedback: "Line 1 is the given expression." },
        { label: "Line 3", latex: `\\text{Line 3: } ${(c - d) * a}x - ${(c - d) * b}`, misconceptionTag: "pre_distributive_add", feedback: "Line 3 correctly distributed Line 2; the bug started at Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "pre_distributive_add", feedback: `Test x = ${testX}: Original = ${origVal}, Line 2 = ${brokenVal} (Mismatch!).` }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the first line with an illegal algebraic step:",
        promptLatex: `${c} - ${d}(${a}x - ${b})`,
        brokenIndex: 1,
        proofCheck: {
          varName: "x",
          testValue: testX,
          originalResultLatex: String(origVal),
          brokenResultLatex: String(brokenVal)
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: { brokenIndex: 1 } },
        hints: [
          `Hint 1 (First Move): Test x = ${testX} in Line 1 vs. Line 2.`,
          `Hint 2 (Halfway Checkpoint): Line 2 subtracted ${c} - ${d} before distributing -${d}.`
        ],
        steps: [
          { latex: `${c} - ${d}(${a}x - ${b})`, annotation: "Original expression." },
          { latex: `${c - d}(${a}x - ${b})`, annotation: `ILLEGAL: Subtracted ${c} - ${d} before multiplying.` },
          { latex: `${(c - d) * a}x - ${(c - d) * b}`, annotation: "Distributed the broken multiplier." }
        ]
      });
    }

    if (unit === 4) {
      // Forgot to scale standalone constant when clearing fractions
      const k = rng.int(2, 6);
      const testX = 6;
      const origLhs = (2 * testX) / 3 - k;
      const brokenLhs = 4 * testX - k; // multiplied by 6 except -k
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } 4x - ${k} = 3x + 6` }, [
        { label: "Line 1", latex: `\\text{Line 1: } \\frac{2}{3}x - ${k} = \\frac{1}{2}x + 1`, misconceptionTag: "forgot_scale_constant", feedback: "Line 1 is the given equation." },
        { label: "Line 3", latex: `\\text{Line 3: } x = ${6 + k}`, misconceptionTag: "forgot_scale_constant", feedback: "The error occurred earlier when clearing fractions in Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "forgot_scale_constant", feedback: `Line 2 forgot to multiply the standalone integer -${k} by LCD = 6.` }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in clearing fractions (LCD = 6):",
        promptLatex: `\\frac{2}{3}x - ${k} = \\frac{1}{2}x + 1`,
        brokenIndex: 1,
        proofCheck: {
          varName: "x",
          testValue: testX,
          originalResultLatex: `${origLhs} \\text{ vs } ${testX / 2 + 1}`,
          brokenResultLatex: `${brokenLhs} \\text{ vs } ${3 * testX + 6}`
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: { brokenIndex: 1 } },
        hints: [
          "Hint 1 (First Move): Check whether EVERY term in Line 1 was multiplied by 6.",
          `Hint 2 (Halfway Checkpoint): The standalone constant -${k} was NOT multiplied by 6 in Line 2.`
        ],
        steps: [
          { latex: `\\frac{2}{3}x - ${k} = \\frac{1}{2}x + 1`, annotation: "Original equation (LCD = 6)." },
          { latex: `4x - ${k} = 3x + 6`, annotation: `ILLEGAL: Forgot to multiply -${k} by 6 (should be -${6 * k}).` },
          { latex: `x = ${6 + k}`, annotation: "Solved broken equation." }
        ]
      });
    }

    if (unit === 5) {
      // Phantom sign flip on 4x < -20 -> x > -5
      const a = rng.int(2, 6);
      const b = rng.int(2, 7);
      const rhs = -a * b;
      const testX = -b - 2; // satisfies a*x < rhs, fails x > -b
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } x > ${-b}` }, [
        { label: "Line 1", latex: `\\text{Line 1: } ${a}x < ${rhs}`, misconceptionTag: "phantom_sign_flip", feedback: "Line 1 is the original inequality." },
        { label: "Line 3", latex: `\\text{Line 3: } \\text{Shade right from } ${-b}`, misconceptionTag: "phantom_sign_flip", feedback: "Line 3 just graphs Line 2; the phantom flip happened at Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "phantom_sign_flip", feedback: `Dividing by POSITIVE ${a} does NOT flip the inequality sign.` }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in this inequality solution:",
        promptLatex: `${a}x < ${rhs}`,
        brokenIndex: 1,
        proofCheck: {
          varName: "x",
          testValue: testX,
          originalResultLatex: `${a * testX} < ${rhs} \\text{ (True)}`,
          brokenResultLatex: `${testX} > ${-b} \\text{ (False)}`
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: { brokenIndex: 1 } },
        hints: [
          `Hint 1 (First Move): Did we divide by a positive number (${a}) or a negative number?`,
          `Hint 2 (Halfway Checkpoint): Line 2 flipped < to > even though we divided by POSITIVE ${a}.`
        ],
        steps: [
          { latex: `${a}x < ${rhs}`, annotation: "Original inequality." },
          { latex: `x > ${-b}`, annotation: `ILLEGAL: Phantom sign flip when dividing by positive ${a}.` },
          { latex: `\\text{True solution: } x < ${-b}`, annotation: "Keep < because the divisor is positive." }
        ]
      });
    }

    if (unit === 6) {
      // Unprotected binomial cross-product: (x + a)/4 = 5/2 -> 2x + a = 20
      const a = rng.int(2, 7);
      const testX = 10 - a; // true solution
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } 2x + ${a} = 20` }, [
        { label: "Line 1", latex: `\\text{Line 1: } \\frac{x + ${a}}{4} = \\frac{5}{2}`, misconceptionTag: "unprotected_binomial_cross", feedback: "Line 1 is the given proportion." },
        { label: "Line 3", latex: `\\text{Line 3: } 2x = ${20 - a}`, misconceptionTag: "unprotected_binomial_cross", feedback: "The error occurred in Line 2 during cross-multiplication." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "unprotected_binomial_cross", feedback: `Line 2 multiplied only x by 2, forgetting to distribute 2 to +${a}.` }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in solving this proportion:",
        promptLatex: `\\frac{x + ${a}}{4} = \\frac{5}{2}`,
        brokenIndex: 1,
        proofCheck: {
          varName: "x",
          testValue: testX,
          originalResultLatex: `2(${testX} + ${a}) = 20`,
          brokenResultLatex: `2(${testX}) + ${a} = ${2 * testX + a}`
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: { brokenIndex: 1 } },
        hints: [
          `Hint 1 (First Move): Wrap (x + ${a}) in parentheses before cross-multiplying by 2.`,
          `Hint 2 (Halfway Checkpoint): 2(x + ${a}) = 2x + ${2 * a}, not 2x + ${a}.`
        ],
        steps: [
          { latex: `\\frac{x + ${a}}{4} = \\frac{5}{2}`, annotation: "Original proportion." },
          { latex: `2x + ${a} = 20`, annotation: `ILLEGAL: Dropped parentheses on 2(x + ${a}).` },
          { latex: `2x = ${20 - a}`, annotation: "Carried the error forward." }
        ]
      });
    }

    if (unit === 7) {
      // Dropped coefficient power: (c x^a)^2 = c x^{2a}
      const c = rng.int(2, 5);
      const a = rng.int(3, 5);
      const testX = 1;
      const origVal = c * c;
      const brokenVal = c;
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } ${c}x^{${2 * a}}` }, [
        { label: "Line 1", latex: `\\text{Line 1: } (${c}x^{${a}})^{2}`, misconceptionTag: "dropped_coeff_power", feedback: "Line 1 is the original expression." },
        { label: "Line 3", latex: `\\text{Line 3: } \\text{Simplified: } ${c}x^{${2 * a}}`, misconceptionTag: "dropped_coeff_power", feedback: "The error occurred in Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "dropped_coeff_power", feedback: `Raise the coefficient ${c} to the 2nd power too: ${c}² = ${c * c}.` }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in this exponent simplification:",
        promptLatex: `(${c}x^{${a}})^{2}`,
        brokenIndex: 1,
        proofCheck: {
          varName: "x",
          testValue: testX,
          originalResultLatex: String(origVal),
          brokenResultLatex: String(brokenVal)
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: ["x"], meta: { brokenIndex: 1 } },
        hints: [
          `Hint 1 (First Move): Test x = 1: (${c} · 1^${a})² = ${c * c}.`,
          `Hint 2 (Halfway Checkpoint): Line 2 forgot to square the coefficient ${c}.`
        ],
        steps: [
          { latex: `(${c}x^{${a}})^{2}`, annotation: "Original expression." },
          { latex: `${c}x^{${2 * a}}`, annotation: `ILLEGAL: Forgot to square the coefficient ${c} (should be ${c * c}x^{${2 * a}}).` }
        ]
      });
    }

    if (unit === 8) {
      // Mismatched slope subtraction order or inverted run/rise
      const x1 = -rng.int(1, 4);
      const y1 = -rng.int(1, 4);
      const x2 = rng.int(1, 5);
      const y2 = rng.int(2, 6);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const origM = new Fraction(dy, dx);
      const brokenM = new Fraction(dy, -dx);
      const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } m = \\frac{${y2} - (${y1})}{${x1} - ${x2}}` }, [
        { label: "Line 1", latex: `\\text{Line 1: } (${x1}, ${y1}) \\text{ and } (${x2}, ${y2})`, misconceptionTag: "slope_mismatched_order", feedback: "Line 1 simply lists the two given points." },
        { label: "Line 3", latex: `\\text{Line 3: } m = ${brokenM.toLatex()}`, misconceptionTag: "slope_mismatched_order", feedback: "Line 3 correctly evaluates Line 2; the order swap happened in Line 2." },
        { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "slope_mismatched_order", feedback: "Line 2 subtracted Point 2 minus Point 1 in the numerator, but Point 1 minus Point 2 in the denominator!" }
      ]);
      return makeProblem(skillId, seed, mode, "error_debug", {
        inputType: "choice4",
        promptText: "Spot the illegal step in this slope calculation:",
        promptLatex: `(${x1}, ${y1}) \\text{ and } (${x2}, ${y2})`,
        brokenIndex: 1,
        proofCheck: {
          varName: null,
          testValue: null,
          originalResultLatex: origM.toLatex(),
          brokenResultLatex: brokenM.toLatex()
        },
        choices,
        answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: { brokenIndex: 1 } },
        hints: [
          "Hint 1 (First Move): Compare the subtraction order in the numerator vs. the denominator of Line 2.",
          "Hint 2 (Halfway Checkpoint): Numerator used y₂ - y₁, while denominator flipped to x₁ - x₂."
        ],
        steps: [
          { latex: `(${x1}, ${y1}),\\; (${x2}, ${y2})`, annotation: "Given points." },
          { latex: `m = \\frac{${y2} - (${y1})}{${x1} - ${x2}}`, annotation: "ILLEGAL: Reversed subtraction order in the denominator." },
          { latex: `m = ${brokenM.toLatex()}`, annotation: `Wrong sign (true slope is ${origM.toLatex()}).` }
        ]
      });
    }

    // Unit 9: Hypotenuse plugged into leg slot
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
    const [a, b, c] = rng.pick(triples);
    const choices = buildChoices(rng, { label: "Line 2", latex: `\\text{Line 2: } x^{2} = ${a}^{2} + ${c}^{2}` }, [
      { label: "Line 1", latex: `\\text{Line 1: Leg } a = ${a},\\; \\text{Hypotenuse } c = ${c}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: "Line 1 states the given triangle sides." },
      { label: "Line 3", latex: `\\text{Line 3: } x^{2} = ${a * a + c * c}`, misconceptionTag: "pyth_always_add_hypotenuse", feedback: "The setup error happened at Line 2." },
      { label: "No Error", latex: "\\text{All steps valid}", misconceptionTag: "pyth_always_add_hypotenuse", feedback: `The hypotenuse ${c} must go alone as c²: ${a}² + x² = ${c}².` }
    ]);
    return makeProblem(skillId, seed, mode, "error_debug", {
      inputType: "choice4",
      promptText: "Spot the illegal step in this Pythagorean theorem solution:",
      promptLatex: `\\text{Leg } a = ${a},\\; \\text{Hypotenuse } c = ${c}`,
      brokenIndex: 1,
      proofCheck: {
        varName: null,
        testValue: null,
        originalResultLatex: String(b * b),
        brokenResultLatex: String(a * a + c * c)
      },
      choices,
      answer: { type: "choice4", canonical: "", latex: "", variables: [], meta: { brokenIndex: 1 } },
      hints: [
        `Hint 1 (First Move): Where does the hypotenuse (${c}) belong in a² + b² = c²?`,
        `Hint 2 (Halfway Checkpoint): Line 2 added ${a}² + ${c}² instead of subtracting ${c}² - ${a}².`
      ],
      steps: [
        { latex: `a = ${a},\\; c = ${c}`, annotation: "Given leg and hypotenuse." },
        { latex: `x^{2} = ${a}^{2} + ${c}^{2}`, annotation: `ILLEGAL: Plugged hypotenuse ${c} into a leg slot.` },
        { latex: `x^{2} = ${a * a + c * c}`, annotation: `Incorrect (true x² = ${b * b}, so x = ${b}).` }
      ]
    });
  }

  // =========================================================================
  // 9. CORE GENERATE & GENERATE-TWIN ENTRYPOINTS
  // =========================================================================

  function generate(skillId, options = {}) {
    if (!GENERATORS[skillId]) {
      throw new Error("Unknown skillId: " + skillId);
    }
    const seed = hashSeed(options.seed !== undefined ? options.seed : 1);
    const mode = options.mode || "practice";
    const variant = options.variant || undefined;
    const rng = createRng(seed);

    if (variant === "error_debug") {
      return generateErrorDebug(skillId, rng, seed, mode);
    }
    return GENERATORS[skillId](rng, seed, mode, variant);
  }

  function generateTwin(problem) {
    for (let attempt = 1; attempt <= 50; attempt++) {
      const nextSeed = hashSeed(`${problem.seed}:twin:${attempt}`);
      const twin = generate(problem.skill, {
        seed: nextSeed,
        mode: problem.mode,
        variant: problem.variant === "standard" ? undefined : problem.variant
      });
      if (twin.promptLatex !== problem.promptLatex) {
        return twin;
      }
    }
    // Fallback: advance seed linearly
    return generate(problem.skill, {
      seed: hashSeed(problem.seed + 99991),
      mode: problem.mode,
      variant: problem.variant === "standard" ? undefined : problem.variant
    });
  }

  // =========================================================================
  // 10. SEEDED PRINTABLE ASSESSMENT REGISTRY (All 38 Forms)
  // =========================================================================

  const ASSESSMENT_BLUEPRINTS = {
    U0: {
      title: "Unit 0 Skill Check",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U0.S1" }, { skill: "U0.S1" }, { skill: "U0.S1" }, { skill: "U0.S1" },
        { skill: "U0.S2" }, { skill: "U0.S2" }, { skill: "U0.S2" }, { skill: "U0.S2" },
        { skill: "U0.S3" }, { skill: "U0.S3" }, { skill: "U0.S3" }, { skill: "U0.S3" },
        { skill: "U0.S4", variant: "gcf" }, { skill: "U0.S4", variant: "gcf" },
        { skill: "U0.S4", variant: "lcm" }, { skill: "U0.S4", variant: "lcm" }
      ]
    },
    U1: {
      title: "Unit 1 Assessment: Signed Numbers & Order of Operations",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U1.S1" }, { skill: "U1.S1" },
        { skill: "U1.S2" }, { skill: "U1.S2" }, { skill: "U1.S2" }, { skill: "U1.S2" },
        { skill: "U1.S3" }, { skill: "U1.S3" }, { skill: "U1.S3" },
        { skill: "U1.S4" }, { skill: "U1.S4" }, { skill: "U1.S4" }, { skill: "U1.S4" },
        { skill: "U1.S5" }, { skill: "U1.S5" }, { skill: "U1.S5" }, { skill: "U1.S5" }, { skill: "U1.S5" },
        { skill: "U1.S5", variant: "error_debug" },
        { skill: "U1.S2" }
      ]
    },
    U2: {
      title: "Unit 2 Assessment: Rational Numbers",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U2.S1" }, { skill: "U2.S1" }, { skill: "U2.S1" },
        { skill: "U2.S2" }, { skill: "U2.S2" }, { skill: "U2.S2" }, { skill: "U2.S2" }, { skill: "U2.S2" },
        { skill: "U2.S3" }, { skill: "U2.S3" }, { skill: "U2.S3" }, { skill: "U2.S3" },
        { skill: "U2.S4" }, { skill: "U2.S4" }, { skill: "U2.S4" },
        { skill: "U2.S5" }, { skill: "U2.S5" }, { skill: "U2.S5" },
        { skill: "U2.S2", variant: "error_debug" },
        { skill: "U2.S3" }
      ]
    },
    U3: {
      title: "Unit 3 Assessment: Algebraic Expressions & Structure",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U3.S1" }, { skill: "U3.S1" }, { skill: "U3.S1" },
        { skill: "U3.S2" }, { skill: "U3.S2" }, { skill: "U3.S2" }, { skill: "U3.S2" },
        { skill: "U3.S3", variant: "tier1" }, { skill: "U3.S3", variant: "tier2" }, { skill: "U3.S3", variant: "tier2" }, { skill: "U3.S3", variant: "tier4" }, { skill: "U3.S3", variant: "tier3" },
        { skill: "U3.S4", variant: "pos_gcf" }, { skill: "U3.S4", variant: "neg_gcf" }, { skill: "U3.S4", variant: "neg_gcf" },
        { skill: "U3.S5" }, { skill: "U3.S5" }, { skill: "U3.S5" },
        { skill: "U3.S3", variant: "error_debug" },
        { skill: "U3.S5" }
      ]
    },
    U4: {
      title: "Unit 4 Assessment: Linear Equations in One Variable",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U4.S1" }, { skill: "U4.S1" }, { skill: "U4.S1" },
        { skill: "U4.S2" }, { skill: "U4.S2" }, { skill: "U4.S2", variant: "frac_sol" }, { skill: "U4.S2", variant: "frac_sol" },
        { skill: "U4.S3", variant: "unique" }, { skill: "U4.S3", variant: "zero_sol" }, { skill: "U4.S3", variant: "contradiction" }, { skill: "U4.S3", variant: "identity" },
        { skill: "U4.S4", variant: "fraction" }, { skill: "U4.S4", variant: "fraction" }, { skill: "U4.S4", variant: "decimal" },
        { skill: "U4.S5", variant: "std_linear" }, { skill: "U4.S5" }, { skill: "U4.S5" },
        { skill: "U4.S4", variant: "error_debug" },
        { skill: "U4.S6" }, { skill: "U4.S6" }
      ]
    },
    U5: {
      title: "Unit 5 Assessment: Linear Inequalities",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U5.S1", variant: "var_right" }, { skill: "U5.S1", variant: "var_right" }, { skill: "U5.S1" },
        { skill: "U5.S2", variant: "flip" }, { skill: "U5.S2", variant: "no_flip" }, { skill: "U5.S2", variant: "flip" }, { skill: "U5.S2", variant: "no_flip" },
        { skill: "U5.S3" }, { skill: "U5.S3" }, { skill: "U5.S3" }, { skill: "U5.S3" }, { skill: "U5.S3" },
        { skill: "U5.S4", variant: "and_neg" }, { skill: "U5.S4", variant: "and_pos" }, { skill: "U5.S4", variant: "or" }, { skill: "U5.S4", variant: "or" },
        { skill: "U5.S5" },
        { skill: "U5.S2", variant: "error_debug" },
        { skill: "U5.S5" }, { skill: "U5.S5" }
      ]
    },
    U6: {
      title: "Unit 6 Assessment: Ratios, Proportions & Percent Change",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U6.S1" }, { skill: "U6.S1" }, { skill: "U6.S1" },
        { skill: "U6.S2" }, { skill: "U6.S2" }, { skill: "U6.S2" }, { skill: "U6.S2" },
        { skill: "U6.S3" }, { skill: "U6.S3" }, { skill: "U6.S3" },
        { skill: "U6.S4" }, { skill: "U6.S4" }, { skill: "U6.S4" }, { skill: "U6.S4" },
        { skill: "U6.S5", variant: "change" }, { skill: "U6.S5", variant: "reverse" }, { skill: "U6.S5", variant: "change" },
        { skill: "U6.S2", variant: "error_debug" },
        { skill: "U6.S5", variant: "reverse" }, { skill: "U6.S4" }
      ]
    },
    U7: {
      title: "Unit 7 Assessment: Exponents, Roots & Scientific Notation",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U7.S1" }, { skill: "U7.S1" }, { skill: "U7.S1" }, { skill: "U7.S1" },
        { skill: "U7.S2" }, { skill: "U7.S2" }, { skill: "U7.S2" }, { skill: "U7.S2" },
        { skill: "U7.S3" }, { skill: "U7.S3" }, { skill: "U7.S3", variant: "bound" },
        { skill: "U7.S4" }, { skill: "U7.S4" }, { skill: "U7.S4" }, { skill: "U7.S4" },
        { skill: "U7.S5" }, { skill: "U7.S5" }, { skill: "U7.S5" },
        { skill: "U7.S1", variant: "error_debug" },
        { skill: "U7.S5" }
      ]
    },
    U8: {
      title: "Unit 8 Assessment: Coordinate Plane & Linear Relationships",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U8.S1" }, { skill: "U8.S1" },
        { skill: "U8.S2", variant: "two_point" }, { skill: "U8.S2", variant: "two_point" }, { skill: "U8.S2", variant: "zero_slope" }, { skill: "U8.S2", variant: "undef_slope" },
        { skill: "U8.S3" }, { skill: "U8.S3" }, { skill: "U8.S3" },
        { skill: "U8.S4", embedGrid: true }, { skill: "U8.S4", embedGrid: true }, { skill: "U8.S4", embedGrid: true }, { skill: "U8.S4", embedGrid: true },
        { skill: "U8.S5", variant: "non_unit_table" }, { skill: "U8.S5" }, { skill: "U8.S5", variant: "non_unit_table" },
        { skill: "U8.S6" },
        { skill: "U8.S2", variant: "error_debug" },
        { skill: "U8.S6" }, { skill: "U8.S6" }
      ]
    },
    U9: {
      title: "Unit 9 Assessment: Formula Geometry & Data",
      forms: ["A", "B", "C"],
      slots: [
        { skill: "U9.S1" }, { skill: "U9.S1" }, { skill: "U9.S1" }, { skill: "U9.S1" },
        { skill: "U9.S2" }, { skill: "U9.S2" }, { skill: "U9.S2", variant: "circle" }, { skill: "U9.S2" },
        { skill: "U9.S3" }, { skill: "U9.S3" }, { skill: "U9.S3" },
        { skill: "U9.S4", variant: "hyp_triple" },
        { skill: "U9.S4", variant: "leg_triple" },
        { skill: "U9.S4", variant: "radical" },
        { skill: "U9.S4", variant: "decimal_calc" }, // Item 15: ONLY allowCalculator: true item on U9!
        { skill: "U9.S5", variant: "median" }, { skill: "U9.S5", variant: "missing_mean" },
        { skill: "U9.S4", variant: "error_debug" },
        { skill: "U9.S2" }, { skill: "U9.S5" }
      ]
    },
    CI1: {
      title: "Cumulative Check-In 1 (Units 1–3)",
      forms: ["A", "B"],
      slots: [
        { skill: "U1.S1" }, { skill: "U1.S2" }, { skill: "U1.S3" }, { skill: "U1.S4" }, { skill: "U1.S5" },
        { skill: "U2.S1" }, { skill: "U2.S2" }, { skill: "U2.S3" }, { skill: "U2.S4" }, { skill: "U2.S5" },
        { skill: "U3.S1" }, { skill: "U3.S2" }, { skill: "U3.S3", variant: "tier2" }, { skill: "U3.S3", variant: "tier4" },
        { skill: "U3.S4", variant: "neg_gcf" }, { skill: "U3.S5" }, { skill: "U3.S3", variant: "error_debug" }, { skill: "U3.S2" }
      ]
    },
    CI2: {
      title: "Cumulative Check-In 2 (Units 4–6 + Spiral)",
      forms: ["A", "B"],
      slots: [
        { skill: "U1.S5" }, { skill: "U2.S2" }, { skill: "U3.S3", variant: "tier2" }, { skill: "U3.S4", variant: "neg_gcf" },
        { skill: "U4.S2", variant: "frac_sol" }, { skill: "U4.S3", variant: "contradiction" }, { skill: "U4.S4", variant: "fraction" }, { skill: "U4.S5", variant: "std_linear" }, { skill: "U4.S6" },
        { skill: "U5.S2", variant: "flip" }, { skill: "U5.S3" }, { skill: "U5.S4", variant: "and_neg" }, { skill: "U5.S5" },
        { skill: "U6.S2" }, { skill: "U6.S3" }, { skill: "U6.S4" }, { skill: "U6.S5", variant: "reverse" }, { skill: "U6.S2", variant: "error_debug" }
      ]
    },
    CI3: {
      title: "Cumulative Check-In 3 (Units 7–9 + Spiral)",
      forms: ["A", "B"],
      slots: [
        { skill: "U2.S4" }, { skill: "U4.S4", variant: "fraction" }, { skill: "U5.S4", variant: "and_neg" }, { skill: "U6.S5", variant: "reverse" },
        { skill: "U7.S1" }, { skill: "U7.S2" }, { skill: "U7.S4" }, { skill: "U7.S5" }, { skill: "U7.S1", variant: "error_debug" },
        { skill: "U8.S2", variant: "two_point" }, { skill: "U8.S4", embedGrid: true }, { skill: "U8.S4", embedGrid: true }, { skill: "U8.S5", variant: "non_unit_table" }, { skill: "U8.S6" },
        { skill: "U9.S1" }, { skill: "U9.S2", variant: "circle" }, { skill: "U9.S4", variant: "leg_triple" }, { skill: "U9.S5", variant: "missing_mean" }
      ]
    },
    FINAL: {
      title: "Cumulative Final Exam — Algebra I Readiness Assessment",
      forms: ["A", "B"],
      slots: [
        // Domain A (6 items: Units 1–2)
        { skill: "U1.S4", domain: "A" },
        { skill: "U1.S5", domain: "A" },
        { skill: "U2.S2", domain: "A" },
        { skill: "U2.S3", domain: "A" },
        { skill: "U2.S4", domain: "A" },
        { skill: "U2.S5", domain: "A" },
        // Domain B (4 items: Unit 3)
        { skill: "U3.S1", domain: "B" },
        { skill: "U3.S3", variant: "tier2", domain: "B" },
        { skill: "U3.S4", variant: "neg_gcf", domain: "B" },
        { skill: "U3.S5", domain: "B" },
        // Domain C (9 items: Units 4–6)
        { skill: "U4.S2", variant: "frac_sol", domain: "C" },
        { skill: "U4.S3", variant: "contradiction", domain: "C" },
        { skill: "U4.S4", variant: "fraction", domain: "C" },
        { skill: "U4.S5", variant: "std_linear", domain: "C" },
        { skill: "U5.S3", domain: "C" },
        { skill: "U5.S4", variant: "and_neg", domain: "C" },
        { skill: "U6.S2", domain: "C" },
        { skill: "U6.S5", variant: "reverse", domain: "C" },
        { skill: "U4.S6", domain: "C" },
        // Domain D (7 items: Units 7–8)
        { skill: "U7.S1", domain: "D" },
        { skill: "U7.S2", domain: "D" },
        { skill: "U7.S4", domain: "D" },
        { skill: "U7.S5", domain: "D" },
        { skill: "U8.S2", variant: "two_point", domain: "D" },
        { skill: "U8.S4", embedGrid: true, domain: "D" },
        { skill: "U8.S5", variant: "non_unit_table", domain: "D" },
        // Domain E (4 items: Unit 9; Items 29-30 allowCalculator: true)
        { skill: "U9.S1", domain: "E" },
        { skill: "U9.S2", variant: "circle", domain: "E" },
        { skill: "U9.S4", variant: "decimal_calc", domain: "E" }, // Item 29
        { skill: "U9.S5", variant: "decimal_calc", domain: "E" }  // Item 30
      ]
    }
  };

  function generateAssessment(assessmentId, form = "A") {
    const bp = ASSESSMENT_BLUEPRINTS[assessmentId];
    if (!bp) throw new Error("Unknown assessmentId: " + assessmentId);
    const normForm = String(form).toUpperCase();
    if (!bp.forms.includes(normForm)) {
      throw new Error(`Invalid form ${normForm} for assessment ${assessmentId}`);
    }

    const masterSeed = `PA-V1-${assessmentId}-${normForm}`;
    const pinLocked = !(/^U\d$/.test(assessmentId) && normForm === "A");
    const seenPrompts = new Set();
    const items = [];

    for (let i = 0; i < bp.slots.length; i++) {
      const slot = bp.slots[i];
      let prob = null;
      let chosenSeed = hashSeed(`${masterSeed}:item:${i}`);

      for (let retry = 0; retry < 50; retry++) {
        const s = retry === 0 ? chosenSeed : hashSeed(`${masterSeed}:item:${i}:retry:${retry}`);
        const candidate = generate(slot.skill, {
          seed: s,
          mode: "print",
          variant: slot.variant
        });
        const sig = `${candidate.promptText || ""}||${candidate.promptLatex || ""}`;
        if (!seenPrompts.has(sig)) {
          prob = candidate;
          chosenSeed = s;
          break;
        }
      }
      if (!prob) {
        prob = generate(slot.skill, { seed: chosenSeed, mode: "print", variant: slot.variant });
      }
      seenPrompts.add(`${prob.promptText || ""}||${prob.promptLatex || ""}`);

      if (slot.embedGrid) prob.embedGrid = true;

      items.push({
        itemNumber: i + 1,
        skill: slot.skill,
        seed: chosenSeed,
        readinessDomain: slot.domain || prob.readinessDomain,
        answerLatex: prob.answer.latex,
        keySteps: prob.steps.map((st) => st.latex),
        problem: prob
      });
    }

    const result = {
      id: assessmentId,
      form: normForm,
      title: `${bp.title} — Form ${normForm}`,
      seedString: masterSeed,
      pinLocked,
      items
    };

    if (assessmentId === "FINAL") {
      result.domainMap = {
        A: { name: "Number Sense & Rational Fluency", units: "Units 1–2", items: [1, 2, 3, 4, 5, 6] },
        B: { name: "Algebraic Structure", units: "Unit 3", items: [7, 8, 9, 10] },
        C: { name: "Equations, Inequalities & Proportions", units: "Units 4–6", items: [11, 12, 13, 14, 15, 16, 17, 18, 19] },
        D: { name: "Exponents, Radicals & Linear Models", units: "Units 7–8", items: [20, 21, 22, 23, 24, 25, 26] },
        E: { name: "Formula Geometry & Data", units: "Unit 9", items: [27, 28, 29, 30] }
      };
      result.readinessRubric = {
        ready: "≥ 80% overall (≥ 24/30) AND ≥ 75% in Core Domains A, B, C, and D",
        conditional: "70–79% overall OR < 70% in any single Core Domain",
        review: "< 70% overall (< 21/30)"
      };
    }

    return result;
  }

  // =========================================================================
  // 10B. OPTIONAL SANITY CHECK / ESTIMATION GENERATOR (06a Module 4)
  // =========================================================================

  function generateSanityCheck(unit, seed, options = {}) {
    const rawSeed = seed !== undefined ? seed : 1;
    let resolvedUnit;
    if (String(unit).toLowerCase() === "mixed") {
      const rawUnlocked = Array.isArray(options.unlockedUnits) ? options.unlockedUnits : [];
      const pool = Array.from(
        new Set(rawUnlocked.map(Number).filter((u) => Number.isInteger(u) && u >= 1 && u <= 9))
      ).sort((a, b) => a - b);
      const activePool = pool.length ? pool : [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const mixRng = createRng(hashSeed(`SC-MIX:${rawSeed}`));
      resolvedUnit = mixRng.pick(activePool);
    } else {
      resolvedUnit = Number(unit);
      if (!Number.isInteger(resolvedUnit) || resolvedUnit < 1 || resolvedUnit > 9) {
        throw new RangeError(`generateSanityCheck: unit must be 1..9 or "mixed", got ${unit}`);
      }
    }

    const rng = createRng(hashSeed(`SC-U${resolvedUnit}:${rawSeed}`));
    const id = `SC-U${resolvedUnit}:${rawSeed}`;

    if (resolvedUnit === 1) {
      if (rng.next() < 0.5) {
        // Template 1: Sign of a sum/diff (-a + b, a - b, -a - b)
        const form = rng.pick(["-a+b", "a-b", "-a-b"]);
        const a = rng.int(2, 25);
        let b = rng.int(2, 25);
        while (b === a) b = rng.int(2, 25);
        let val;
        let promptLatex;
        let oneLineWhy;
        if (form === "-a+b") {
          val = -a + b;
          promptLatex = `-${a} + ${b}`;
          oneLineWhy = val < 0
            ? `−${a} has a larger magnitude than +${b}, so the negative side wins.`
            : `+${b} has a larger magnitude than −${a}, so the positive side wins.`;
        } else if (form === "a-b") {
          val = a - b;
          promptLatex = `${a} - ${b}`;
          oneLineWhy = val < 0
            ? `Subtracting ${b} from ${a} crosses past 0 into negative territory.`
            : `${a} is larger than ${b}, so ${a} − ${b} stays positive.`;
        } else {
          val = -a - b;
          promptLatex = `-${a} - ${b}`;
          oneLineWhy = `Starting at −${a} and moving ${b} further left stays negative.`;
        }
        return {
          id,
          unit: 1,
          templateId: "U1_SIGN_SUM_DIFF",
          promptText: "Without computing the exact total, is the result negative or positive?",
          promptLatex,
          leftLabel: "Negative",
          rightLabel: "Positive",
          correctSide: val < 0 ? "left" : "right",
          oneLineWhy
        };
      }

      // Template 2: Sign of an exponent expression (-a^n, (-a)^n, -(-a)^n)
      const a = rng.int(2, 9);
      const isEven = rng.next() < 0.65;
      const n = isEven ? rng.pick([2, 4]) : rng.pick([3, 5]);
      const form = rng.pick(["-a^n", "(-a)^n", "-(-a)^n"]);
      let isNeg;
      let promptLatex;
      let parenNote;
      if (form === "-a^n") {
        isNeg = true;
        promptLatex = `-${a}^{${n}}`;
        parenNote = `No parentheses around −${a}, so the minus waits outside`;
      } else if (form === "(-a)^n") {
        isNeg = !isEven;
        promptLatex = `(-${a})^{${n}}`;
        parenNote = isEven
          ? `Parentheses wrap −${a} and exponent ${n} is even`
          : `Parentheses wrap −${a} and exponent ${n} is odd`;
      } else {
        isNeg = isEven;
        promptLatex = `-(-${a})^{${n}}`;
        parenNote = isEven
          ? `(-${a})^${n} is positive, then the outside minus flips it`
          : `(-${a})^${n} is negative, then the outside minus flips it`;
      }
      const sideWord = isNeg ? "negative" : "positive";
      return {
        id,
        unit: 1,
        templateId: "U1_SIGN_EXP",
        promptText: "Watch the parentheses: is this power negative or positive?",
        promptLatex,
        leftLabel: "Negative",
        rightLabel: "Positive",
        correctSide: isNeg ? "left" : "right",
        oneLineWhy: `${parenNote}: the expression evaluates to a ${sideWord} value.`
      };
    }

    if (resolvedUnit === 2) {
      if (rng.next() < 0.5) {
        // Template 3: Sign of unlike-denominator fraction sum (> 2/3 vs < 1/3)
        const bigPool = [[3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [5, 7]];
        const smallPool = [[1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [2, 7], [2, 9]];
        const [bn, bd] = rng.pick(bigPool);
        let [sn, sd] = rng.pick(smallPool);
        while (sd === bd) [sn, sd] = rng.pick(smallPool);
        const bigIsNeg = rng.next() < 0.5;
        const bigFirst = rng.next() < 0.5;
        let promptLatex;
        if (bigFirst) {
          promptLatex = `${bigIsNeg ? "-" : ""}\\frac{${bn}}{${bd}} ${bigIsNeg ? "+" : "-"} \\frac{${sn}}{${sd}}`;
        } else {
          promptLatex = `${bigIsNeg ? "" : "-"}\\frac{${sn}}{${sd}} ${bigIsNeg ? "-" : "+"} \\frac{${bn}}{${bd}}`;
        }
        return {
          id,
          unit: 2,
          templateId: "U2_FRAC_SUM_SIGN",
          promptText: "Without computing the exact LCD, is the result positive or negative?",
          promptLatex,
          leftLabel: "Negative",
          rightLabel: "Positive",
          correctSide: bigIsNeg ? "left" : "right",
          oneLineWhy: `${bn}/${bd} is larger than ${sn}/${sd}, so its ${bigIsNeg ? "negative" : "positive"} sign wins.`
        };
      }

      // Template 4: Fraction vs 1/2 benchmark
      const d = rng.int(5, 15);
      const candidates = [];
      for (let num = 1; num < d; num++) {
        if (2 * num !== d && gcd(num, d) === 1) candidates.push(num);
      }
      const n = candidates.length ? rng.pick(candidates) : 1;
      const isLess = 2 * n < d;
      const halfDisp = d % 2 === 0 ? String(d / 2) : (d / 2).toFixed(1);
      return {
        id,
        unit: 2,
        templateId: "U2_FRAC_HALF_BENCHMARK",
        promptText: "Compare this fraction to the 1/2 benchmark:",
        promptLatex: `\\frac{${n}}{${d}}`,
        leftLabel: "Less than 1/2",
        rightLabel: "Greater than 1/2",
        correctSide: isLess ? "left" : "right",
        oneLineWhy: `Half of ${d} is ${halfDisp}, and ${n} is ${isLess ? "less than" : "greater than"} ${halfDisp}.`
      };
    }

    if (resolvedUnit === 3) {
      // Template 5: Constant sign after negative distribution c(ax +- b)
      const c = -rng.int(2, 5);
      const a = rng.int(1, 5);
      const bAbs = rng.int(1, 9);
      const b = rng.next() < 0.5 ? -bAbs : bAbs;
      const axStr = a === 1 ? "x" : `${a}x`;
      const bStr = b > 0 ? `+ ${bAbs}` : `- ${bAbs}`;
      const prod = c * b;
      const bDisp = b < 0 ? `−${bAbs}` : `+${bAbs}`;
      return {
        id,
        unit: 3,
        templateId: "U3_DIST_CONST_SIGN",
        promptText: "After distributing, does the simplified expression end in − or +?",
        promptLatex: `${c}(${axStr} ${bStr})`,
        leftLabel: "Ends in −",
        rightLabel: "Ends in +",
        correctSide: prod < 0 ? "left" : "right",
        oneLineWhy: `Outside (${c}) times inside (${bDisp}) gives a ${prod < 0 ? "negative" : "positive"} constant (${prod}).`
      };
    }

    if (resolvedUnit === 4) {
      // Template 6: Is x positive or negative?
      const isOneStep = rng.next() < 0.4;
      const a = (rng.next() < 0.5 ? -1 : 1) * rng.int(2, 7);
      const k = (rng.next() < 0.5 ? -1 : 1) * rng.int(2, 9);
      const rhs = a * k; // guaranteed non-zero
      let promptLatex;
      if (isOneStep) {
        promptLatex = `${a}x = ${rhs}`;
      } else {
        const b = (rng.next() < 0.5 ? -1 : 1) * rng.int(2, 12);
        const c = rhs + b; // c - b = rhs != 0
        const bStr = b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
        promptLatex = `${a}x ${bStr} = ${c}`;
      }
      return {
        id,
        unit: 4,
        templateId: "U4_EQ_X_SIGN",
        promptText: "Without solving all the way, is the solution x negative or positive?",
        promptLatex,
        leftLabel: "x < 0",
        rightLabel: "x > 0",
        correctSide: k < 0 ? "left" : "right",
        oneLineWhy: `Isolating x leaves ${a}x = ${rhs}, so ${rhs} ÷ (${a}) is ${k < 0 ? "negative" : "positive"}.`
      };
    }

    if (resolvedUnit === 5) {
      // Template 7: Flip or Keep the inequality sign? (strict 50/50)
      const shouldFlip = rng.next() < 0.5;
      const absA = rng.int(2, 8);
      const k = rng.int(2, 9);
      const sym = rng.pick(["<", "\\le", ">", "\\ge"]);
      const a = shouldFlip ? -absA : absA;
      const rhs = shouldFlip ? (rng.next() < 0.5 ? absA * k : -absA * k) : -absA * k;
      return {
        id,
        unit: 5,
        templateId: "U5_INEQ_FLIP_KEEP",
        promptText: "To isolate x in one step, do you keep or flip the inequality symbol?",
        promptLatex: `${a}x ${sym} ${rhs}`,
        leftLabel: "Keep Sign",
        rightLabel: "Flip Sign",
        correctSide: shouldFlip ? "right" : "left",
        oneLineWhy: `You divide by ${a} (${shouldFlip ? "negative" : "positive"}), so you ${shouldFlip ? "flip" : "keep"} the sign.`
      };
    }

    if (resolvedUnit === 6) {
      if (rng.next() < 0.5) {
        // Template 8: Mental percent ballpark
        const bank = [
          [15, 80, 12, "10% of 80 is 8, plus half of that (4) = 12."],
          [25, 120, 30, "25% is 1/4 of 120 = 30."],
          [120, 50, 60, "100% of 50 is 50, plus 20% (10) = 60."],
          [20, 90, 18, "10% of 90 is 9, doubled = 18."],
          [15, 40, 6, "10% of 40 is 4, plus half of that (2) = 6."],
          [30, 70, 21, "10% of 70 is 7, times 3 = 21."],
          [150, 40, 60, "100% of 40 is 40, plus half (20) = 60."],
          [10, 250, 25, "10% shifts one decimal place: 250 → 25."],
          [25, 60, 15, "25% is 1/4 of 60 = 15."],
          [75, 80, 60, "75% is 3/4 of 80 = 60."]
        ];
        const [pct, base, exact, hint] = rng.pick(bank);
        let decoy = rng.next() < 0.5 ? Math.round(exact * 2.5) : Math.max(1, Math.round(exact * 0.4));
        if (decoy === exact) decoy = Math.round(exact * 2.5);
        const exactOnLeft = rng.next() < 0.5;
        const leftVal = exactOnLeft ? exact : decoy;
        const rightVal = exactOnLeft ? decoy : exact;
        return {
          id,
          unit: 6,
          templateId: "U6_PCT_BALLPARK",
          promptText: "Which estimate is closer to the exact result?",
          promptLatex: `${pct}\\% \\text{ of } ${base}`,
          leftLabel: `Closer to ${leftVal}`,
          rightLabel: `Closer to ${rightVal}`,
          correctSide: exactOnLeft ? "left" : "right",
          oneLineWhy: hint
        };
      }

      // Template 9: Reverse-percent size check (discount vs markup/tax)
      const sale = rng.pick([30, 40, 45, 60, 75, 80, 90, 120]);
      const pct = rng.pick([10, 15, 20, 25, 30]);
      const isDiscount = rng.next() < 0.5;
      if (isDiscount) {
        return {
          id,
          unit: 6,
          templateId: "U6_REV_PCT_SIZE",
          promptText: `After a ${pct}% discount, a jacket costs $${sale}. The original price was...`,
          promptLatex: `${pct}\\%\\text{ off} \\implies \\$${sale}`,
          leftLabel: `Less than $${sale}`,
          rightLabel: `More than $${sale}`,
          correctSide: "right",
          oneLineWhy: `A discount shrinks the price, so the original MUST be higher than $${sale}.`
        };
      }
      const kind = rng.next() < 0.5 ? "markup" : "tax";
      return {
        id,
        unit: 6,
        templateId: "U6_REV_PCT_SIZE",
        promptText: `After a ${pct}% ${kind}, an item costs $${sale}. The price before ${kind} was...`,
        promptLatex: `+${pct}\\%\\text{ ${kind}} \\implies \\$${sale}`,
        leftLabel: `Less than $${sale}`,
        rightLabel: `More than $${sale}`,
        correctSide: "left",
        oneLineWhy: `Adding ${kind} raises the price, so the original MUST be lower than $${sale}.`
      };
    }

    if (resolvedUnit === 7) {
      // Template 10: Radical integer bracket (k^2 + 2 <= n <= (k+1)^2 - 2)
      const k = rng.int(3, 11);
      const n = rng.int(k * k + 2, (k + 1) * (k + 1) - 2);
      const altHigher = rng.next() < 0.5;
      const leftLabel = altHigher ? `Between ${k} and ${k + 1}` : `Between ${k - 1} and ${k}`;
      const rightLabel = altHigher ? `Between ${k + 1} and ${k + 2}` : `Between ${k} and ${k + 1}`;
      return {
        id,
        unit: 7,
        templateId: "U7_RADICAL_BRACKET",
        promptText: "Which two consecutive whole numbers bracket this square root?",
        promptLatex: `\\sqrt{${n}}`,
        leftLabel,
        rightLabel,
        correctSide: altHigher ? "left" : "right",
        oneLineWhy: `${k}² = ${k * k} and ${k + 1}² = ${(k + 1) * (k + 1)}, so √${n} sits right between them.`
      };
    }

    if (resolvedUnit === 8) {
      // Template 11: Slope sign from two points (x2 > x1, y2 != y1)
      const x1 = rng.int(-6, 4);
      const dx = rng.int(1, 6);
      const x2 = x1 + dx;
      const y1 = rng.int(-6, 6);
      const dy = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      const y2 = y1 + dy;
      return {
        id,
        unit: 8,
        templateId: "U8_SLOPE_SIGN",
        promptText: "Does the line through these points have a negative or positive slope?",
        promptLatex: `(${x1}, ${y1}) \\text{ to } (${x2}, ${y2})`,
        leftLabel: "Negative Slope",
        rightLabel: "Positive Slope",
        correctSide: dy < 0 ? "left" : "right",
        oneLineWhy: `As x moves right from ${x1} to ${x2}, y moves ${dy < 0 ? "down" : "up"} from ${y1} to ${y2}.`
      };
    }

    // resolvedUnit === 9 — Template 12: Pythagorean setup check
    const triples = [
      [3, 4, 5],
      [5, 12, 13],
      [6, 8, 10],
      [8, 15, 17],
      [9, 12, 15],
      [7, 24, 25]
    ];
    const [a, b, c] = rng.pick(triples);
    const missingLeg = rng.next() < 0.5;
    if (missingLeg) {
      const givenLeg = rng.next() < 0.5 ? a : b;
      return {
        id,
        unit: 9,
        templateId: "U9_PYTH_SETUP",
        promptText: `Given hypotenuse ${c} and leg ${givenLeg}, the missing leg is...`,
        promptLatex: `c = ${c},\\; a = ${givenLeg}`,
        leftLabel: `Shorter than ${c}`,
        rightLabel: `Longer than ${c}`,
        correctSide: "left",
        oneLineWhy: `The hypotenuse is always the longest side, so any leg must be shorter than ${c}.`
      };
    }
    const maxLeg = Math.max(a, b);
    return {
      id,
      unit: 9,
      templateId: "U9_PYTH_SETUP",
      promptText: `Given legs ${a} and ${b}, the missing hypotenuse is...`,
      promptLatex: `a = ${a},\\; b = ${b}`,
      leftLabel: `Shorter than ${maxLeg}`,
      rightLabel: `Longer than ${maxLeg}`,
      correctSide: "right",
      oneLineWhy: `The hypotenuse is always the longest side, so it must be longer than ${maxLeg}.`
    };
  }

  // =========================================================================
  // 10C. PLATFORM CORE v1.3.1 ADAPTER LAYER
  // =========================================================================

  const MOBILE_CHOICE_SKILLS = new Set([
    "U3.S5", "U4.S3", "U4.S5", "U4.S6",
    "U5.S1", "U5.S4", "U5.S5",
    "U8.S1", "U8.S4", "U9.S4"
  ]);

  const PREALG_REF_SHEET = {
    id: "REF.PREALG_REF_SHEET",
    title: "Prealgebra Reference Sheet",
    bullets: [
      "Fraction–Decimal–Percent Benchmarks: $\\frac{1}{4}=0.25=25\\%$, $\\frac{1}{2}=0.5=50\\%$, $\\frac{3}{4}=0.75=75\\%$, $\\frac{1}{8}=0.125$, $\\frac{3}{8}=0.375$, $\\frac{1}{3}=0.\\overline{3}$, $\\frac{2}{3}=0.\\overline{6}$",
      "Signed Arithmetic & Exponents: $a - (-b) = a + b$; $-a^2 = -(a \\cdot a) \\neq (-a)^2$; $x^a \\cdot x^b = x^{a+b}$; $(x^a)^b = x^{ab}$; $x^0 = 1$; $x^{-n} = \\frac{1}{x^n}$",
      "Inequality Keywords: \"at least / no less than\" $\\Rightarrow \\ge$ (closed); \"at most / no more than\" $\\Rightarrow \\le$ (closed); multiplying or dividing both sides by a negative flips the inequality sign",
      "Linear Equations & Slope: $m = \\frac{y_2 - y_1}{x_2 - x_1}$, slope-intercept $y = mx + b$, standard form $Ax + By = C$",
      "Geometry Formulas: Circle $C = 2\\pi r = \\pi d$, $A = \\pi r^2$; Triangle $A = \\frac{1}{2}bh$; Prism $V = Bh$; Cylinder $V = \\pi r^2 h$; Pythagorean Theorem $a^2 + b^2 = c^2$"
    ]
  };

  function normalizeSvgData(svgData) {
    if (!svgData || typeof svgData !== "object") return svgData;
    if (svgData.type === "numberLine") {
      const p = svgData.params || {};
      const min = p.min !== undefined ? p.min : -10;
      const max = p.max !== undefined ? p.max : 10;
      const b = p.boundary !== undefined ? p.boundary : 0;
      const inclusive = Boolean(p.inclusive);
      const isRight = p.direction === "right";
      return {
        type: "number-line",
        min,
        max,
        step: 2,
        intervals: [
          isRight
            ? { from: b, to: max, fromClosed: inclusive, toClosed: false, toInf: true }
            : { from: min, to: b, fromClosed: false, toClosed: inclusive, fromNegInf: true }
        ]
      };
    }
    return svgData;
  }

  function normalizeWordScaffold(ws, rng) {
    if (!ws || typeof ws !== "object") return ws;
    const out = Object.assign({}, ws);
    if (Array.isArray(out.varOptions) && out.varOptions.length > 0 && typeof out.varOptions[0] === "string") {
      const mapped = out.varOptions.map((label, idx) => ({ label, correct: idx === 0 }));
      // Deterministic Fisher-Yates shuffle
      for (let i = mapped.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        const tmp = mapped[i];
        mapped[i] = mapped[j];
        mapped[j] = tmp;
      }
      out.varOptions = mapped;
    }
    return out;
  }

  function normalizeChoices(choices) {
    if (!Array.isArray(choices) || choices.length === 0) return choices;
    return choices.map((c) => {
      const copy = Object.assign({}, c);
      if (typeof copy.latex === "string" && copy.latex.includes("\\text{")) {
        copy.latex = null;
      }
      return copy;
    });
  }

  function buildMobileChoices(skillId, prob, seed, rng) {
    const canon = String(prob.answer && prob.answer.canonical !== undefined ? prob.answer.canonical : "").trim();
    const canonLatex = (prob.answer && prob.answer.latex && !String(prob.answer.latex).includes("\\text{"))
      ? String(prob.answer.latex)
      : null;
    const pool = [{ label: canon, latex: canonLatex, isCorrect: true }];
    const seen = new Set([canon.toLowerCase()]);

    // Sample distractors from sibling seeds of the same skill
    for (let k = 1; k <= 40 && pool.length < 4; k++) {
      const altSeed = hashSeed(`${seed}:mobd:${skillId}:${k}`);
      const alt = generate(skillId, { seed: altSeed, mode: "practice" });
      if (!alt || !alt.answer || alt.answer.canonical === undefined) continue;
      const altCanon = String(alt.answer.canonical).trim();
      const key = altCanon.toLowerCase();
      if (!altCanon || seen.has(key)) continue;
      seen.add(key);
      const altLatex = (alt.answer.latex && !String(alt.answer.latex).includes("\\text{"))
        ? String(alt.answer.latex)
        : null;
      pool.push({ label: altCanon, latex: altLatex, isCorrect: false });
    }

    // Deterministic fallback distractors if skill has small canonical space
    const fallbacks = ["NO_SOLUTION", "INFINITE", "x = 0", "x = 1", "x = -1", "x > 0", "x < 0", "0", "1", "-1", "2"];
    for (const fb of fallbacks) {
      if (pool.length >= 4) break;
      if (!seen.has(fb.toLowerCase())) {
        seen.add(fb.toLowerCase());
        pool.push({ label: fb, latex: null, isCorrect: false });
      }
    }

    // Deterministic shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const letters = ["A", "B", "C", "D"];
    return pool.slice(0, 4).map((item, idx) => ({
      id: letters[idx],
      label: item.label,
      latex: item.latex,
      isCorrect: item.isCorrect,
      misconceptionTag: item.isCorrect ? null : "mobile_distractor"
    }));
  }

  function normalizeProblemForCore(prob, skillId, surface, seed) {
    if (!prob || typeof prob !== "object") return prob;
    const sk = SKILLS[skillId] || { unit: 0 };
    const rng = createRng(hashSeed(`norm:${skillId}:${seed}:${surface}`));

    prob.skillId = skillId;
    prob.skill = skillId;
    prob.unit = typeof sk.unit === "number" ? `U${sk.unit}` : String(sk.unit || "U0");

    // Strictly no calculator unless absolutely necessary (desktop U9.S4 / U9.S5 decimal items only; zero on mobile)
    if (surface === "mobile") {
      prob.allowedTools = [];
      prob.allowCalculator = false;
    } else {
      prob.allowedTools = prob.allowCalculator ? ["scientific-calc"] : [];
    }

    if (prob.svgData) {
      prob.svgData = normalizeSvgData(prob.svgData);
    }
    if (prob.wordScaffold) {
      prob.wordScaffold = normalizeWordScaffold(prob.wordScaffold, rng);
    }
    if (Array.isArray(prob.choices) && prob.choices.length > 0) {
      prob.choices = normalizeChoices(prob.choices);
    }

    // Native multi_select for U0.S2
    if (prob.inputType === "multi_select") {
      prob.multiSelectOptions = ["2", "3", "5", "9", "10", "none"];
      prob.mode = "multi_select";
      return prob;
    }

    // Mobile choice fallback for choice4 / complex symbolic skills so mobile stays thumb-friendly & Assertion 6 passes
    if (surface === "mobile" && (!Array.isArray(prob.choices) || prob.choices.length === 0) && MOBILE_CHOICE_SKILLS.has(skillId)) {
      prob.choices = buildMobileChoices(skillId, prob, seed, rng);
      prob._mobileGeneratedChoices = true;
    }

    prob.mode = (Array.isArray(prob.choices) && prob.choices.length > 0) ? "choice" : "keypad";
    return prob;
  }

  function generateCore(skillId, seedOrOpts, options) {
    let seed = 1;
    let surface = "desktop";
    let variant;
    let legacyMode = "practice";

    if (seedOrOpts && typeof seedOrOpts === "object") {
      seed = seedOrOpts.seed !== undefined ? seedOrOpts.seed : 1;
      surface = seedOrOpts.surface || (seedOrOpts.mode === "mobile" ? "mobile" : (seedOrOpts.mode === "print" ? "print" : "desktop"));
      variant = seedOrOpts.variant;
      legacyMode = seedOrOpts.mode || "practice";
    } else {
      seed = seedOrOpts !== undefined ? seedOrOpts : 1;
      const opts = options || {};
      surface = opts.surface || (opts.mode === "mobile" ? "mobile" : (opts.mode === "print" ? "print" : "desktop"));
      variant = opts.variant;
      legacyMode = opts.mode || (surface === "print" ? "print" : "practice");
    }

    const prob = generate(skillId, { seed, mode: legacyMode, variant });
    return normalizeProblemForCore(prob, skillId, surface, seed);
  }

  function generateTwinCore(problem) {
    const skId = problem.skillId || problem.skill;
    const surface = problem._mobileGeneratedChoices ? "mobile" : "desktop";
    for (let attempt = 1; attempt <= 50; attempt++) {
      const nextSeed = hashSeed(`${problem.seed}:twin:${attempt}`);
      const keepVariant = attempt <= 15 && problem.variant && problem.variant !== "standard";
      const twin = generateCore(skId, nextSeed, {
        surface,
        variant: keepVariant ? problem.variant : undefined
      });
      if (twin.promptLatex !== problem.promptLatex || twin.promptText !== problem.promptText) {
        return twin;
      }
    }
    return generateCore(skId, hashSeed(problem.seed + 99991), {
      surface,
      variant: undefined
    });
  }

  function gradeCore(problem, userInput) {
    if (problem && problem.inputType === "multi_select") {
      const rawMs = String(userInput === undefined || userInput === null ? "" : userInput).trim();
      if (!rawMs || !/^(?:none|\d+(?:\s*,\s*\d+)*)$/i.test(rawMs)) {
        return {
          status: "invalid",
          feedback: "Toggle one or more numbers from the list (or 'none').",
          misconceptionTag: null,
          normalizedInput: ""
        };
      }
    }
    if (problem && problem._mobileGeneratedChoices && Array.isArray(problem.choices)) {
      const raw = String(userInput === undefined || userInput === null ? "" : userInput).trim();
      if (!raw) {
        return { status: "invalid", feedback: "Select one of the answer choices.", misconceptionTag: null, normalizedInput: "" };
      }
      const upper = raw.toUpperCase();
      const matched = problem.choices.find((c) => c.id === upper);
      if (matched) {
        return {
          status: matched.isCorrect ? "correct" : "incorrect",
          feedback: matched.isCorrect ? "Correct!" : `Not quite — the correct answer is ${problem.answer.canonical}.`,
          misconceptionTag: matched.isCorrect ? null : (matched.misconceptionTag || "mobile_distractor"),
          normalizedInput: upper
        };
      }
    }
    const res = grade(problem, userInput);
    if (res && !res.feedback && !res.message) {
      res.feedback = res.status === "correct" ? "Correct!" : "Check your work and try again.";
    }
    return res;
  }

  function generateAssessmentCore(assessmentId, form = "A") {
    const built = generateAssessment(assessmentId, form);
    if (built && Array.isArray(built.items)) {
      for (const it of built.items) {
        if (it.problem) {
          it.problem = normalizeProblemForCore(it.problem, it.skill || it.problem.skill, "desktop", it.seed);
          it.skillId = it.problem.skillId;
        }
      }
    }
    return built;
  }

  function getRefresherCore(id) {
    if (id === "REF.PREALG_REF_SHEET") return PREALG_REF_SHEET;
    return getRefresher(id);
  }

  // =========================================================================
  // 11. PUBLIC API EXPORT (window.Engine + CommonJS)
  // =========================================================================

  const Engine = {
    VERSION,
    SKILL_ORDER,
    SKILLS,
    createRng,
    hashSeed,
    normalizeInput,
    generate: generateCore,
    generateTwin: generateTwinCore,
    grade: gradeCore,
    buildCounterexample,
    checkIntermediateStep,
    generateAssessment: generateAssessmentCore,
    generateSanityCheck,
    getRefresher: getRefresherCore,
    MathTypes: {
      Fraction,
      Radical,
      PiTerm,
      LinearExpr,
      Monomial,
      SciNumber,
      parseExpression
    }
  };

  if (typeof global !== "undefined") {
    global.Engine = Engine;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = Engine;
  }
})(typeof window !== "undefined" ? window : globalThis);
