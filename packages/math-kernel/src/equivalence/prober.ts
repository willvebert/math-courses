import { createRng } from "../prng.ts";
import { evaluate, freeVariables, parseStatement, type AngleMode, type Node, type RelOp, type Statement } from "./parser.ts";

export interface ProbeOptions {
  /** Variables to sample; defaults to the union of both sides' free variables. */
  variables?: readonly string[];
  /** Deterministic sampling seed (same seed → same probe points → same verdict). */
  seed?: number;
  /** Probe points to try (valid points needed: `minValid`). */
  samples?: number;
  minValid?: number;
  relTol?: number;
  absTol?: number;
  angleMode?: AngleMode;
  /** Skip up to this many isolated undefined points (removable holes like `(x^2-4)/(x-2)` at x=2). Default 0. */
  allowIsolatedHoles?: number;
}

export interface Counterexample {
  bindings: Record<string, number>;
  expected: number | null;
  actual: number | null;
}

export type ProbeVerdict =
  | { equivalent: true }
  | { equivalent: false; reason: "value_mismatch" | "domain_mismatch" | "insufficient_samples" | "shape_mismatch"; counterexample?: Counterexample };

const RANGES: ReadonlyArray<[number, number]> = [
  [-10, 10],
  [0.05, 10],
  [-100, 100],
  [0.001, 1],
  [1, 1000]
];

function approxEqual(a: number, b: number, relTol: number, absTol: number): boolean {
  if (a === b) return true;
  const diff = Math.abs(a - b);
  return diff <= absTol || diff <= relTol * Math.max(Math.abs(a), Math.abs(b));
}

/** Deterministic probe points: a few "nice" values, then seeded reals across several ranges. */
function* probePoints(vars: readonly string[], seed: number, count: number): Generator<Record<string, number>> {
  const rng = createRng(seed);
  const nice = [0.5, -1.5, 2, 3.25, -0.75, 7];
  for (let i = 0; i < count; i++) {
    const point: Record<string, number> = {};
    for (const [vi, v] of vars.entries()) {
      if (i < nice.length) {
        point[v] = (nice[(i + vi * 2) % nice.length] as number) + vi * 0.37;
      } else {
        const range = RANGES[(i + vi) % RANGES.length] as [number, number];
        const raw = range[0] + rng.next() * (range[1] - range[0]);
        point[v] = Math.round(raw * 1000) / 1000 || 0.123;
      }
    }
    yield point;
  }
}

function round(x: number): number {
  return Math.round(x * 1e6) / 1e6;
}

/**
 * Numerical equivalence of two expressions. Points where exactly one side is undefined are domain mismatches
 * (e.g. `ln|x|` vs `ln x` at x < 0), reported with a concrete numeric counterexample.
 */
export function probeExpressions(expected: Node, actual: Node, options: ProbeOptions = {}): ProbeVerdict {
  const vars = options.variables ?? [...new Set([...freeVariables(expected), ...freeVariables(actual)])].sort();
  const samples = options.samples ?? 40;
  const minValid = options.minValid ?? (vars.length === 0 ? 1 : 6);
  const relTol = options.relTol ?? 1e-9;
  const absTol = options.absTol ?? 1e-9;
  const evalOpts = { angleMode: options.angleMode ?? "rad" } as const;
  const maxHoles = options.allowIsolatedHoles ?? 0;
  let valid = 0;
  let holes = 0;
  for (const point of probePoints(vars, options.seed ?? 0x5eed, vars.length === 0 ? 1 : samples)) {
    const e = evaluate(expected, point, evalOpts);
    const a = evaluate(actual, point, evalOpts);
    const eOk = !Number.isNaN(e);
    const aOk = !Number.isNaN(a);
    if (!eOk && !aOk) continue;
    if (eOk !== aOk) {
      holes++;
      if (holes <= maxHoles) continue;
      return { equivalent: false, reason: "domain_mismatch", counterexample: { bindings: point, expected: eOk ? round(e) : null, actual: aOk ? round(a) : null } };
    }
    if (!approxEqual(e, a, relTol, absTol)) {
      return { equivalent: false, reason: "value_mismatch", counterexample: { bindings: point, expected: round(e), actual: round(a) } };
    }
    valid++;
    if (valid >= minValid && vars.length === 0) break;
  }
  if (valid < minValid) return { equivalent: false, reason: "insufficient_samples" };
  return { equivalent: true };
}

function difference(lhs: Node, rhs: Node): Node {
  return { k: "bin", op: "-", a: lhs, b: rhs };
}

const FLIP: Record<RelOp, RelOp> = { "=": "=", "!=": "!=", "<": ">", ">": "<", "<=": ">=", ">=": "<=" };

/**
 * Equivalence of single relations: `F(x,y) op 0` vs `G(x,y) op' 0` are equivalent when `G = k·F` for a constant
 * k ≠ 0 (k > 0 keeps the direction; k < 0 flips it). Covers `y = 2x + 1` vs `2x - y = -1` and `x < 3` vs `-x > -3`.
 */
export function probeRelations(expected: Statement, actual: Statement, options: ProbeOptions = {}): ProbeVerdict {
  if (expected.kind !== "relation" || actual.kind !== "relation") return { equivalent: false, reason: "shape_mismatch" };
  if (expected.ops.length !== 1 || actual.ops.length !== 1) {
    return probeChained(expected, actual, options);
  }
  const eOp = expected.ops[0] as RelOp;
  const aOp = actual.ops[0] as RelOp;
  const f = difference(expected.terms[0] as Node, expected.terms[1] as Node);
  const g = difference(actual.terms[0] as Node, actual.terms[1] as Node);
  const vars = options.variables ?? [...new Set([...freeVariables(f), ...freeVariables(g)])].sort();
  const relTol = options.relTol ?? 1e-8;
  const evalOpts = { angleMode: options.angleMode ?? "rad" } as const;
  let ratio: number | null = null;
  let valid = 0;
  for (const point of probePoints(vars, options.seed ?? 0x5eed, options.samples ?? 40)) {
    const fv = evaluate(f, point, evalOpts);
    const gv = evaluate(g, point, evalOpts);
    if (Number.isNaN(fv) && Number.isNaN(gv)) continue;
    if (Number.isNaN(fv) !== Number.isNaN(gv)) {
      return { equivalent: false, reason: "domain_mismatch", counterexample: { bindings: point, expected: Number.isNaN(fv) ? null : round(fv), actual: Number.isNaN(gv) ? null : round(gv) } };
    }
    if (Math.abs(fv) < 1e-12) {
      if (Math.abs(gv) > 1e-9) return { equivalent: false, reason: "value_mismatch", counterexample: { bindings: point, expected: 0, actual: round(gv) } };
      continue;
    }
    const r = gv / fv;
    if (ratio === null) ratio = r;
    else if (!approxEqual(r, ratio, relTol, 1e-12)) {
      return { equivalent: false, reason: "value_mismatch", counterexample: { bindings: point, expected: round(fv), actual: round(gv) } };
    }
    valid++;
  }
  if (ratio === null || valid < (options.minValid ?? 6) || Math.abs(ratio) < 1e-12) return { equivalent: false, reason: "insufficient_samples" };
  const expectedOp = ratio > 0 ? eOp : FLIP[eOp];
  if (expectedOp !== aOp) return { equivalent: false, reason: "shape_mismatch" };
  return { equivalent: true };
}

/** Chained inequalities (`-2 < x <= 5`): compare each link after normalizing direction to ascending. */
function probeChained(expected: Statement, actual: Statement, options: ProbeOptions): ProbeVerdict {
  if (expected.kind !== "relation" || actual.kind !== "relation") return { equivalent: false, reason: "shape_mismatch" };
  const norm = (s: Extract<Statement, { kind: "relation" }>) => {
    const descending = s.ops.every((o) => o === ">" || o === ">=");
    if (!descending) return s;
    return { kind: "relation" as const, terms: [...s.terms].reverse(), ops: [...s.ops].reverse().map((o) => FLIP[o]) };
  };
  const e = norm(expected);
  const a = norm(actual);
  if (e.ops.length !== a.ops.length || e.ops.some((o, i) => o !== a.ops[i])) return { equivalent: false, reason: "shape_mismatch" };
  for (let i = 0; i < e.terms.length; i++) {
    const verdict = probeExpressions(e.terms[i] as Node, a.terms[i] as Node, options);
    if (!verdict.equivalent) return verdict;
  }
  return { equivalent: true };
}

/** Convenience: parse both strings and compare (expressions or relations). Parse failures are not equivalent. */
export function equivalent(expectedSrc: string, actualSrc: string, options: ProbeOptions = {}): ProbeVerdict {
  let e: Statement;
  let a: Statement;
  try {
    e = parseStatement(expectedSrc);
    a = parseStatement(actualSrc);
  } catch {
    return { equivalent: false, reason: "shape_mismatch" };
  }
  if (e.kind === "expr" && a.kind === "expr") return probeExpressions(e.node, a.node, options);
  return probeRelations(e, a, options);
}

export function describeCounterexample(c: Counterexample): string {
  const where = Object.entries(c.bindings)
    .map(([k, v]) => `${k} = ${v}`)
    .join(", ");
  const exp = c.expected === null ? "undefined" : String(c.expected);
  const act = c.actual === null ? "undefined" : String(c.actual);
  return where ? `When ${where}, the correct expression gives ${exp} but yours gives ${act}.` : `The correct value is ${exp} but yours is ${act}.`;
}
