/**
 * Pure-JS statistics distributions for the offline stats pane and AP Stats generators.
 * Built on log-gamma (Lanczos), regularized incomplete gamma (series + continued fraction) and
 * regularized incomplete beta (Lentz continued fraction): ~1e-12 accuracy over typical inputs.
 */

const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
];

export function lnGamma(z: number): number {
  if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lnGamma(1 - z);
  const x = z - 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < LANCZOS.length; i++) a += (LANCZOS[i] as number) / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

const EPS = 1e-15;
const FPMIN = 1e-300;
const MAX_ITER = 500;

/** Regularized lower incomplete gamma P(a, x). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let sum = 1 / a;
    let term = sum;
    for (let n = 1; n < MAX_ITER; n++) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * EPS) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a));
  }
  return 1 - gammaQ(a, x);
}

/** Regularized upper incomplete gamma Q(a, x) = 1 - P(a, x). */
export function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) return 1 - gammaP(a, x);
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < MAX_ITER; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}

function betaCf(a: number, b: number, x: number): number {
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAX_ITER; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b). */
export function betaInc(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return (bt * betaCf(a, b, x)) / a;
  return 1 - (bt * betaCf(b, a, 1 - x)) / b;
}

export function erf(x: number): number {
  return x >= 0 ? gammaP(0.5, x * x) : -gammaP(0.5, x * x);
}

export function erfc(x: number): number {
  return x >= 0 ? gammaQ(0.5, x * x) : 1 + gammaP(0.5, x * x);
}

function standardCdf(z: number): number {
  if (z === Infinity) return 1;
  if (z === -Infinity) return 0;
  return 0.5 * erfc(-z / Math.SQRT2);
}

/** TI-style normalcdf(lower, upper, mean, sd); use ±Infinity for open tails. */
export function normalCdf(lower: number, upper: number, mean = 0, sd = 1): number {
  if (!(sd > 0)) throw new RangeError("sd must be positive");
  if (upper < lower) return 0;
  return Math.max(0, Math.min(1, standardCdf((upper - mean) / sd) - standardCdf((lower - mean) / sd)));
}

/** Inverse standard normal (Acklam) with one Halley refinement step, then scaled: invNorm(area, mean, sd). */
export function invNormal(area: number, mean = 0, sd = 1): number {
  if (!(area > 0 && area < 1)) throw new RangeError("area must be in (0, 1)");
  if (!(sd > 0)) throw new RangeError("sd must be positive");
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const p = area;
  let x: number;
  const A = (i: number) => a[i] as number;
  const B = (i: number) => b[i] as number;
  const C = (i: number) => c[i] as number;
  const D = (i: number) => d[i] as number;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = (((((C(0) * q + C(1)) * q + C(2)) * q + C(3)) * q + C(4)) * q + C(5)) / ((((D(0) * q + D(1)) * q + D(2)) * q + D(3)) * q + 1);
  } else if (p <= 1 - pLow) {
    const q = p - 0.5;
    const r = q * q;
    x = ((((((A(0) * r + A(1)) * r + A(2)) * r + A(3)) * r + A(4)) * r + A(5)) * q) / (((((B(0) * r + B(1)) * r + B(2)) * r + B(3)) * r + B(4)) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    x = -(((((C(0) * q + C(1)) * q + C(2)) * q + C(3)) * q + C(4)) * q + C(5)) / ((((D(0) * q + D(1)) * q + D(2)) * q + D(3)) * q + 1);
  }
  const e = standardCdf(x) - p;
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
  x = x - u / (1 + (x * u) / 2);
  return mean + sd * x;
}

function lnChoose(n: number, k: number): number {
  return lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1);
}

function checkBinom(n: number, p: number): void {
  if (!Number.isInteger(n) || n < 0) throw new RangeError("n must be a non-negative integer");
  if (!(p >= 0 && p <= 1)) throw new RangeError("p must be in [0, 1]");
}

export function binomPmf(n: number, p: number, k: number): number {
  checkBinom(n, p);
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lnChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

/** P(X <= k). */
export function binomCdf(n: number, p: number, k: number): number {
  checkBinom(n, p);
  if (k < 0) return 0;
  const kk = Math.min(n, Math.floor(k));
  let sum = 0;
  for (let i = 0; i <= kk; i++) sum += binomPmf(n, p, i);
  return Math.min(1, sum);
}

function tCdfPoint(t: number, df: number): number {
  if (t === Infinity) return 1;
  if (t === -Infinity) return 0;
  const x = df / (df + t * t);
  const tail = 0.5 * betaInc(df / 2, 0.5, x);
  return t >= 0 ? 1 - tail : tail;
}

/** TI-style tcdf(lower, upper, df). */
export function tCdf(lower: number, upper: number, df: number): number {
  if (!(df > 0)) throw new RangeError("df must be positive");
  if (upper < lower) return 0;
  return Math.max(0, Math.min(1, tCdfPoint(upper, df) - tCdfPoint(lower, df)));
}

/** Inverse t: the t with left-tail area `area`. */
export function invT(area: number, df: number): number {
  if (!(area > 0 && area < 1)) throw new RangeError("area must be in (0, 1)");
  if (!(df > 0)) throw new RangeError("df must be positive");
  let lo = -1e3;
  let hi = 1e3;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (tCdfPoint(mid, df) < area) lo = mid;
    else hi = mid;
    if (hi - lo < 1e-13) break;
  }
  return (lo + hi) / 2;
}

/** P(χ² >= x) with `df` degrees of freedom (the χ² test p-value). */
export function chiSqUpperCdf(x: number, df: number): number {
  if (!(df > 0)) throw new RangeError("df must be positive");
  if (x <= 0) return 1;
  return gammaQ(df / 2, x / 2);
}

export type DistName = "normalCdf" | "invNormal" | "binomPmf" | "binomCdf" | "tCdf" | "invT" | "chiSqUpperCdf";
export type DistResult = { ok: true; value: number; formatted: string } | { ok: false; error: string };

function p(params: Record<string, unknown>, key: string, fallback?: number): number {
  const raw = params[key];
  if (raw === undefined || raw === null || raw === "") {
    if (fallback !== undefined) return fallback;
    throw new RangeError(`Missing parameter: ${key}`);
  }
  if (raw === "-inf" || raw === "-Infinity") return -Infinity;
  if (raw === "inf" || raw === "Infinity") return Infinity;
  const n = Number(raw);
  if (Number.isNaN(n)) throw new RangeError(`Parameter ${key} must be a number`);
  return n;
}

/** v1-compatible `Engine.evalDist(fnName, params)` for the offline stats pane. */
export function evalDist(name: string, params: Record<string, unknown>): DistResult {
  try {
    let value: number;
    switch (name as DistName) {
      case "normalCdf":
        value = normalCdf(p(params, "lower", -Infinity), p(params, "upper", Infinity), p(params, "mean", 0), p(params, "sd", 1));
        break;
      case "invNormal":
        value = invNormal(p(params, "area"), p(params, "mean", 0), p(params, "sd", 1));
        break;
      case "binomPmf":
        value = binomPmf(p(params, "n"), p(params, "p"), p(params, "k"));
        break;
      case "binomCdf":
        value = binomCdf(p(params, "n"), p(params, "p"), p(params, "k"));
        break;
      case "tCdf":
        value = tCdf(p(params, "lower", -Infinity), p(params, "upper", Infinity), p(params, "df"));
        break;
      case "invT":
        value = invT(p(params, "area"), p(params, "df"));
        break;
      case "chiSqUpperCdf":
        value = chiSqUpperCdf(p(params, "x"), p(params, "df"));
        break;
      default:
        return { ok: false, error: `Unknown distribution: ${name}` };
    }
    return { ok: true, value, formatted: Number(value.toPrecision(10)).toString() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Evaluation failed." };
  }
}
