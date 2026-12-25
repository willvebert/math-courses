/**
 * Checks the math in a problem's hints and worked steps against the question and its answer.
 *
 * Each statement ends up in one of three groups:
 * - checked: recalculated and true;
 * - wrong: recalculated and false;
 * - unread: the checker cannot tell. Tests pin which skills may have these, so coverage cannot shrink unnoticed.
 */
import type { ProblemObject } from "@vdm/contracts";
import { chain, close, evalMath, hasRelation, holds, variables, type Env, type Fns } from "./evaluate.ts";

export interface StepReport {
  checked: number;
  wrong: string[];
  unread: string[];
}

interface Facts {
  /** Values that solve the question. Every statement must hold at all of them, or at one of them when `anyOf` is set. */
  solutions: Env[];
  anyOf: boolean;
  /** Values that must never be contradicted: `m`, `b`, `a_1`, `Q_1` and so on. */
  known: Env;
  fns: Fns;
  /** Equations and inequalities printed in the question. */
  given: string[];
  /** The question's own words, for matching a point it names. */
  printed: string;
  /** The answer as printed, for matching a common factor. */
  answer: string;
  /** The expression to simplify or evaluate, when the question is one. */
  expression: string | null;
  answerValue: number | null;
}

// ---------- Reading statements ----------

const NAME = /\\text\{[^{}]*\}|\\hat\{[a-z]\}|\\Delta(?: [a-z](?![a-z]))?|[a-zA-Z]_(?:\{\w+\}|\w)/g;
const names = new Map<string, string>();
/** One stand-in letter per multi-character name, so `a_{20}` and `\text{IQR}` read as single variables. */
function standIn(name: string): string {
  const key = name.replace(/[{}\s]/g, "");
  if (!names.has(key)) names.set(key, String.fromCharCode(0xe000 + names.size));
  return names.get(key)!;
}
const UNIT = /\\text\{ ?(?:sec|min|ft\/sec|ft\/min|ft|mi|hr|m|in|yd|cm|lb|g|kg|oz|km|mm|day|L|mL)\}/g;
const symbols = (s: string) => s.replace(UNIT, "").replace(NAME, (n) => standIn(n));

/** Splits on commas, arrows and spacing commands, but never inside brackets. */
function statements(latex: string): string[] {
  const s = latex.replace(/\\text\{ (?:or|and) \}/g, " ; ").replace(/\\Rightarrow|\\implies|\\iff|\\to(?![a-z])|→|\\q?quad|\\;/g, " ; ");
  const out: string[] = [];
  let depth = 0;
  let part = "";
  for (const c of s) {
    if ("({[".includes(c)) depth++;
    if (")}]".includes(c)) depth--;
    if (depth === 0 && (c === "," || c === ";")) {
      out.push(part);
      part = "";
    } else part += c;
  }
  return [...out, part].map((x) => x.replace(/^(?:\\ |\s)+|(?:\\ |\s|\\)+$/g, "")).filter(Boolean);
}

/** Equations written in plain text, such as "You get -(3/2)x = 9." */
function inlineStatements(text: string): string[] {
  const out: string[] = [];
  let run: string[] = [];
  const add = (s: string) => {
    // A calculation in parentheses, such as "Divide (2 ÷ 8 = 0.25)", is a statement of its own.
    const rest = s.replace(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, (whole, inner: string) => {
      if (!hasRelation(inner)) return whole;
      add(inner);
      return " ";
    });
    if (hasRelation(rest)) out.push(rest.trim());
  };
  const count = (s: string, c: string) => s.split(c).length - 1;
  const flush = () => {
    let s = run.join(" ");
    while (s.startsWith("(") && count(s, "(") > count(s, ")")) s = s.slice(1).trim();
    while (s.endsWith(")") && count(s, ")") > count(s, "(")) s = s.slice(0, -1).trim();
    add(s);
    run = [];
  };
  for (const raw of text.replace(/Δ([xy])/g, (_, v: string) => standIn(`\\Delta ${v}`)).split(/\s+|→|—/)) {
    const word = raw.replace(/[.,;:!?…]+$/, "");
    const mathy =
      word !== "" && word !== "a" && word !== "I" && !/[a-zA-Z]{2}/.test(word) && /^[\da-zA-Z\uE000-\uF8FF.,()|+\-−·×÷/^√π%°$=<>≤≥≈≠⁰¹²³⁴-⁹⁻]+$/.test(word);
    if (mathy) run.push(word);
    if (!mathy || word !== raw) flush();
  }
  flush();
  return out;
}

// ---------- What the question tells us ----------

const SAMPLES: Env[] = [0.7, 1.9, 3.3].map((k, j) =>
  Object.fromEntries([..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((v, i) => [v, k + 0.13 * ((i * 7 + j) % 5)]))
);
const canonicalMath = (s: string) => s.replace(/sqrt\(([^()]*)\)/g, "\\sqrt{$1}").replace(/\bpi\b/g, "π").replace(/\*/g, "·");
const tryEval = (s: string, env: Env = {}, fns: Fns = {}): number | null => {
  try {
    return evalMath(s, env, fns);
  } catch {
    return null;
  }
};
const tuple = (s: string): [string, string] | null => {
  const m = /^(?:\\left)?\(([^,]+),(?:\\ |\s)*(.+?)(?:\\right)?\)$/.exec(s.trim());
  return m ? [m[1]!, m[2]!] : null;
};
const cases = (s: string): string[] =>
  [...s.matchAll(/\\begin\{cases\}(.*?)\\end\{cases\}/gs)].flatMap((m) => m[1]!.split("\\\\").map((x) => x.trim()));

function readFunctions(p: ProblemObject, prompt: string[]): Fns {
  const fns: Fns = {};
  for (const s of prompt) {
    const def = /^([a-zA-Z])\(([a-z])\) = (.+)$/s.exec(s.trim());
    if (!def) continue;
    const [, name, v, body] = def as unknown as [string, string, string, string];
    const branches = cases(body);
    fns[name] = branches.length
      ? (x) => {
          for (const branch of branches) {
            const [rule, condition] = branch.split(", &");
            if (holds(condition!, { [v]: x })) return evalMath(rule!, { [v]: x });
          }
          return NaN;
        }
      : (x) => evalMath(body, { [v]: x });
  }
  const table = p.visual && "headers" in p.visual ? p.visual : null;
  if (table?.headers[1] === "$f(x)$") {
    fns.f = (x) => {
      const row = table.rows.find((r) => close(Number(r[0]), x));
      return row ? evalMath(String(row[1])) : NaN;
    };
  }
  return fns;
}

function readFacts(p: ProblemObject, course: string): Facts {
  const canonical = canonicalMath(String(p.answer.meta?.rawCanonical ?? p.answer.canonical));
  const promptMath = [...(p.promptLatex ? [p.promptLatex] : []), ...[...p.promptText.matchAll(/(?<!\\)\$((?:\\\$|[^$])+)(?<!\\)\$/g)].map((m) => m[1]!)];
  const systems = promptMath.flatMap(cases);
  const given = [...systems, ...promptMath.filter((s) => !s.includes("\\begin")).flatMap(statements)].filter(hasRelation).map(symbols);
  const fns = readFunctions(p, promptMath);
  const answer = p.answer.type === "choice" ? (p.answer.latex ?? "") : canonical;
  const answerValue = tryEval(answer);
  const facts: Facts = {
    solutions: [],
    anyOf: false,
    known: {},
    fns,
    // Two rules for the same y may be set equal to each other.
    given: systems.length === 2 && systems.every((q) => q.startsWith("y = ")) ? [...given, systems.map((q) => q.slice(4)).join(" = ")] : given,
    printed: p.promptText,
    answer: p.answer.canonical,
    expression: p.promptLatex && !hasRelation(p.promptLatex) && !p.promptLatex.includes("\\text") ? p.promptLatex : null,
    answerValue
  };
  const know = (name: string, v: number | null) => {
    if (v !== null) facts.known[/^[a-zA-Z]$/.test(name) ? name : standIn(name)] = v;
  };

  const solved = /^([a-zA-Z]) = (.+)$/s.exec(answer);
  const pair = tuple(answer);
  if (solved) {
    const [, v, rhs] = solved as unknown as [string, string, string];
    const free = [...variables(rhs)];
    if (free.length === 0) facts.solutions = [{ [v]: evalMath(rhs) }];
    else {
      const points: Env[] = free.length === 1 && free[0] === "x" ? [-3, 0.5, 2, 7].map((x) => ({ x })) : SAMPLES.map((e) => Object.fromEntries(free.map((q) => [q, e[q]!])));
      facts.solutions = points.map((e) => ({ ...e, [v]: evalMath(rhs, e) }));
      if (v === "y" && free[0] === "x" && free.length === 1) {
        know("b", evalMath(rhs, { x: 0 }));
        know("m", evalMath(rhs, { x: 1 }) - evalMath(rhs, { x: 0 }));
      }
    }
  } else if (pair && tryEval(pair[0]) !== null && p.answer.type === "ordered_pair") {
    const [x, y] = [evalMath(pair[0]), evalMath(pair[1])];
    facts.solutions = [{ x, y }];
    know("h", x);
    know("k", y);
  } else if (/^-?[\d./]+(?:, -?[\d./]+)*$/.test(answer) && Object.keys(fns).length === 0) {
    const unknowns = new Set(given.flatMap((g) => [...variables(g)]));
    const v = unknowns.has("x") ? "x" : unknowns.size === 1 ? [...unknowns][0]! : null;
    if (v) facts.solutions = answer.split(", ").map((t) => ({ [v]: evalMath(t) }));
    facts.anyOf = facts.solutions.length > 1;
  }

  // Skills whose answer alone does not fix every letter in the steps.
  const numbers = (s: string) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const id = `${course} ${p.skillId}`;
  const stepMath = p.steps.map((s) => s.latex ?? "").join(" ; ");
  // The value of x, whether a step prints it alone or after its work: `x = 7` or `x = \frac{35}{5} = 7`.
  const stepX = /(?:^|[;\s])x = (?:[^;,]*= )?(-?\d+)(?![\d/.\\])/.exec(stepMath);
  if (id === "algebra1 U1.S2" && p.answer.type !== "ordered_pair") {
    const line = given.find((g) => g.startsWith("y = "));
    if (line) facts.solutions = [-3, 1, 4].map((x) => ({ x, y: evalMath(line.slice(4), { x }) }));
  }
  if (id === "algebra1 U1.S4") {
    const hours = /(\d+)-hour/.exec(p.promptText);
    const bought = /buy (\d+) (?:notebooks|seed packets|paintbrushes|muffins|bus tickets)\./.exec(p.promptText);
    facts.solutions = [{ x: Number((hours ?? bought)![1]), y: answerValue! }];
  }
  if (id === "algebra1 U2.S6") facts.solutions = [{ x: answerValue!, y: Number(/(?:sold|cleaned|rented) (\d+)/.exec(p.promptText)![1]) - answerValue! }];
  if (id === "algebra1 U3.S1" && /such that/.test(p.promptText)) facts.solutions = [{ x: answerValue! }];
  if (id === "algebra1 U7.S5") {
    // The question asks for a method, so the solutions come from the printed equation itself.
    const [left, right] = p.promptLatex!.split(" = ") as [string, string];
    const f = (x: number) => evalMath(left, { x }) - evalMath(right, { x });
    const [a, b, c] = [(f(1) + f(-1)) / 2 - f(0), (f(1) - f(-1)) / 2, f(0)];
    const root = Math.sqrt(b * b - 4 * a * c);
    facts.solutions = [{ x: (-b + root) / (2 * a) }, { x: (-b - root) / (2 * a) }];
    facts.anyOf = true;
  }
  if (id === "algebra1 U7.S3" && fns.h) {
    // "Hits the ground" means h(t) = 0.
    const rule = given.find((g) => g.startsWith("h(t) = "))!;
    facts.given = [...facts.given, `${rule.slice(7)} = 0`];
  }
  if (id === "algebra1 U3.S6" || id === "algebra1 U4.S4") {
    const terms = p.promptLatex!.split(/,(?:\\ )?/).slice(0, 2).map((t) => evalMath(t));
    know("a_1", terms[0]!);
    know("a_2", terms[1]!);
    if (p.skillId === "U3.S6") know("d", terms[1]! - terms[0]!);
    else know("r", terms[1]! / terms[0]!);
    const asked = /a_\{?\d+\}?/.exec(p.promptText);
    if (asked) know(asked[0], answerValue);
  }
  if (id === "algebra1 U8.S4" && p.answer.canonical !== "NO_SOLUTION") {
    // Both candidates solve the squared equation; only the answer solves the original.
    const both = p.misconceptions.map((m) => numbers(m.match)).find((m) => m.length === 2);
    if (both) {
      facts.solutions = both.map((x) => ({ x }));
      facts.anyOf = true;
    }
  }
  if (id === "algebra1 U9.S1") {
    const data = numbers(p.promptText.split("dataset:")[1]!.replace(/\\ /g, " ")).sort((a, b) => a - b);
    know("Q_1", data[2]!);
    know("\\text{Med}", data[5]!);
    know("Q_3", data[8]!);
    know("\\text{IQR}", data[8]! - data[2]!);
  }
  if (id === "algebra1 U9.S3" && p.visual && "rows" in p.visual) {
    const rows = p.visual.rows;
    know("\\text{Condition total}", Number(/rode the \*\*Bus\*\*, what/.test(p.promptText) ? rows[0]![3] : rows[2]![1]));
  }
  if (id === "algebra1 U9.S4") {
    const [x, y] = numbers(/data point \$\(([^)]*)\)/.exec(p.promptText)![1]!) as [number, number];
    const predicted = evalMath(given.find((g) => g.startsWith(standIn("\\hat{y}")))!.split("=")[1]!, { x });
    facts.solutions = [];
    know("x", x);
    know("y", y);
    know("\\hat{y}", predicted);
    know("e", y - predicted);
  }
  if (course === "prealgebra" && ["U9.S1", "U9.S4", "U9.S5"].includes(p.skillId) && stepX) facts.solutions = [{ x: Number(stepX[1]) }];
  if (id === "prealgebra U8.S2") know("m", answerValue);
  if (id === "algebra1 U5.S4") {
    const [a, b] = numbers(/\((-?\d+, -?\d+)\)/.exec(stepMath)![1]!) as [number, number];
    know("p", a);
    know("q", b);
  }
  return facts;
}

// ---------- Judging one statement ----------

/** Coefficients of a linear relation in x and y, or null when it is not linear. */
function linearRow(s: string): [number, number, number] | null {
  const sides = s.split("=");
  if (sides.length !== 2) return null;
  const f = (x: number, y: number) => {
    const [a, b] = sides.map((side) => tryEval(side, { x, y }));
    return a == null || b == null ? NaN : a - b;
  };
  const c = f(0, 0);
  const row: [number, number, number] = [f(1, 0) - c, f(0, 1) - c, c];
  return close(f(2.3, -1.7), 2.3 * row[0] - 1.7 * row[1] + c) || Math.abs(f(2.3, -1.7) - (2.3 * row[0] - 1.7 * row[1] + c)) < 1e-9 ? row : null;
}
const det = (m: number[][]) =>
  m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) - m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) + m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!);

/** True when the statement is a rewritten form of something printed in the question. */
function followsFromGiven(s: string, facts: Facts): boolean {
  const vars = [...variables(s)];
  const row = linearRow(s);
  const rows = facts.given.map(linearRow);
  if (row && rows.length === 2 && rows.every(Boolean) && Math.abs(det([rows[0]!, rows[1]!, row])) < 1e-6) return true;
  const points = vars.length === 0 ? SAMPLES : [...SAMPLES, { x: -2.6, y: 4.1 }, { x: 5.2, y: -0.8 }, { x: -7.4, y: -6.3 }];
  return facts.given.some((g) => {
    const [a, b] = [chain(s), chain(g)];
    if (a.length !== 3 || b.length !== 3) return false;
    if (a[1] !== "=" || b[1] !== "=") {
      if (a[1] === "=" || b[1] === "=") return false;
      const grid = [-6, -3.5, -1, 0, 1, 2.5, 5].flatMap((x) => [-7, -2, 0, 1, 3, 6].map((y) => ({ x, y })));
      try {
        return grid.every((e) => holds(s, e) === holds(g, e));
      } catch {
        return false;
      }
    }
    const ratios = points.map((e) => {
      const [p, q, u, v] = [a[0]!, a[2]!, b[0]!, b[2]!].map((side) => tryEval(side, e));
      return p == null || q == null || u == null || v == null ? NaN : (p - q) / (u - v);
    });
    return ratios.filter(Number.isFinite).length >= 3 && ratios.every((r) => Number.isNaN(r) || close(r, ratios.find(Number.isFinite)!)) && ratios[0] !== 0;
  });
}

type Verdict = "checked" | "wrong" | "unread" | "skip";

function judge(raw: string, facts: Facts, defined: Env, fromStep: boolean): Verdict {
  if (raw.includes("\\pm")) {
    const branches = [raw.replace(/\\pm/g, "+"), raw.replace(/\\pm/g, "-")].map((s) => judge(s, facts, defined, fromStep));
    return branches.includes("wrong") ? "wrong" : branches.includes("unread") ? "unread" : "checked";
  }
  if (/= ?\\text\{Undefined\}/.test(raw)) {
    const v = tryEval(raw.replace(/^m = /, "").split("=")[0]!);
    return v === null ? "unread" : Number.isFinite(v) ? "wrong" : "checked";
  }
  const gcd = /^\\gcd\((\d+), (\d+)(?:, (\d+))?\) = (\d+)$/.exec(raw);
  if (gcd) {
    const list = [gcd[1], gcd[2], gcd[3]].filter(Boolean).map(Number);
    let g = Math.min(...list);
    while (list.some((n) => n % g)) g--;
    return g === Number(gcd[4]) ? "checked" : "wrong";
  }
  let s = symbols(raw);
  const env = { ...defined, ...facts.known };

  if (!hasRelation(s)) {
    if (!fromStep) return "skip";
    const point = tuple(s);
    if (point && facts.solutions[0] && "y" in facts.solutions[0]) {
      const { x, y } = facts.solutions[0];
      const [a, b] = [tryEval(point[0]), tryEval(point[1])];
      return a === null || b === null ? "unread" : close(a, x!) && close(b, y!) ? "checked" : "wrong";
    }
    // The second value in "x = -6, 4".
    const value = facts.anyOf ? tryEval(s) : null;
    if (value !== null) return facts.solutions.some((e) => Object.values(e).some((v) => close(v, value))) ? "checked" : "wrong";
    if (!facts.expression) return "skip";
    const target = SAMPLES.map((e) => tryEval(facts.expression!, e));
    const got = SAMPLES.map((e) => tryEval(s, e));
    if (got.includes(null) || target.includes(null)) return "skip";
    if (got.every((v, i) => close(v!, target[i]!))) return "checked";
    // Substitution questions print an expression but ask for its value.
    return facts.answerValue !== null && variables(facts.expression).size > 0 && got.every((v) => close(v!, facts.answerValue!)) ? "checked" : "wrong";
  }

  // "Boundary = 4 + 3 = 7" arrives as "= 4 + 3 = 7": keep only the sides that hold math.
  let sides = chain(s);
  const usable = (side: string) => side.trim() !== "" && !/[+\-*/·×÷]\s*$/.test(side);
  while (sides.length > 1 && !usable(sides[0]!)) sides = sides.slice(2);
  while (sides.length > 1 && !usable(sides.at(-1)!)) sides = sides.slice(0, -2);
  if (sides.length < 3) return "skip";
  s = sides.join("");
  const points = sides.length === 3 && sides[1] === "=" ? [tuple(sides[0]!), tuple(sides[2]!)] : [null, null];
  // `(x_1, y_1) = (9, -1)` or `Vertex = (2, -2)`: the point must be the one printed in the question.
  if (points[1] && (points[0] ? tryEval(points[0][0]) === null : /^[\uE000-\uF8FF]\s*$/.test(sides[0]!))) return facts.printed.includes(`(${points[1].join(", ")})`) ? "checked" : "wrong";
  if (points[0] && points[1]) {
    const [a, b] = points as [[string, string], [string, string]];
    const pairs = [0, 1].map((i) => [tryEval(a[i]!), tryEval(b[i]!)] as const);
    return pairs.some(([u, v]) => u === null || v === null) ? "unread" : pairs.every(([u, v]) => close(u!, v!)) ? "checked" : "wrong";
  }

  if (raw.startsWith("\\text{GCF} = ")) return facts.answer.startsWith(`${sides[2]!.trim()}(`) ? "checked" : "wrong";

  const attempt = (e: Env): boolean | null => {
    try {
      return holds(s, e, facts.fns);
    } catch {
      return null;
    }
  };
  if (facts.given.some((g) => g.replace(/\s/g, "") === s.replace(/\s/g, ""))) return "checked";
  // True or false on its own, once known values are filled in.
  const plain = attempt(env);
  if (plain === true) return "checked";
  const solved = facts.solutions.map((e) => attempt({ ...env, ...e }));
  // "x = -6" may name one of two solutions, but an equation such as (x - 4)(x + 6) = 0 must hold at both.
  const oneBranch = facts.anyOf && linearRow(s) !== null;
  if (solved.length && !solved.includes(null) && (oneBranch ? solved.some(Boolean) : solved.every(Boolean))) return "checked";
  if (followsFromGiven(s, facts)) return "checked";
  // An identity such as `(3 \cdot 2)x^{2+4} = 6x^6`.
  const free = [...variables(s)].filter((v) => !(v in env) && !(v in facts.fns) && !(facts.solutions[0] && v in facts.solutions[0]));
  const identity = SAMPLES.map((e) => attempt({ ...Object.fromEntries(free.map((v, i) => [v, e[v] ?? 1.3 + 0.41 * i])), ...env }));
  if (sides[1] === "=" && identity.every((v) => v === true)) return "checked";
  // The one unknown letter is what the question asks for.
  if (free.length === 1 && facts.answerValue !== null && attempt({ ...env, ...facts.solutions[0], [free[0]!]: facts.answerValue }) === true) return "checked";
  // A name for a computed value, such as `\Delta = 25 - 24 = 1`: every side that can be computed must agree.
  const lead = sides[0]!.trim();
  const newName = sides[1] === "=" && /^[a-zA-Z\uE000-\uF8FF]{1,2}$/.test(lead) && [...lead].every((v) => free.includes(v) || !facts.solutions.length);
  if (newName) {
    const kept: string[] = [];
    for (let i = 2; i < sides.length; i += 2) if (tryEval(sides[i]!, env, facts.fns) !== null) kept.push(...(kept.length ? [sides[i - 1]!] : []), sides[i]!);
    if (kept.length >= 3 && !holds(kept.join(""), env, facts.fns)) return "wrong";
    if (kept.length >= 1 && fromStep && lead.length === 1 && !(lead in env)) defined[lead] = evalMath(kept[0]!, env, facts.fns);
    if (kept.length >= 3) return "checked";
    if (kept.length === 1 && free.includes(lead[0]!)) return "skip";
  }
  if (sides.length > 3) {
    const links = Array.from({ length: (sides.length - 1) / 2 }, (_, i) => judge(sides.slice(2 * i, 2 * i + 3).join(""), facts, defined, fromStep));
    if (links.includes("wrong")) return "wrong";
    if (links.every((v) => v === "checked")) return "checked";
  }
  if (!fromStep) {
    // Hints also name values ("Set x = 0") and quote general formulas; those are not calculations.
    const names = sides.length === 3 && ([0, 2].some((i) => /^\s*[a-zA-Z\uE000-\uF8FF]\s*$/.test(sides[i]!)) || /^\|?[a-z]\|?$/.test(lead));
    const formula = !/\d/.test(s.replace(/\^\{?\d+\}?/g, ""));
    if (names || formula || free.length >= 2) return "skip";
  }
  if (plain === false) return "wrong";
  if (solved.length && !solved.includes(null)) return "wrong";
  return "unread";
}

/** Where each inequality answer is true, so it is worked out once and not for every step. */
const answerTruth = new Map<string, boolean[]>();
/** An inequality answer: each step must describe the same set of numbers. */
function judgeSet(raw: string, answer: string): Verdict {
  const v = [...variables(answer.replace(/ or | and /g, " "))][0]!;
  const ends = (answer.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) ?? []).map((n) => evalMath(n));
  const grid = [...ends.flatMap((e) => [e - 1e-3, e, e + 1e-3]), ...Array.from({ length: 161 }, (_, i) => i / 2 - 40), -1000, 1000];
  const truth = (s: string, x: number) => {
    const t = s.replace(/<=/g, "≤").replace(/>=/g, "≥");
    const either = t.split(/\\text\{ or \}| or /);
    return either.some((part) => part.split(/\\text\{ and \}| and /).every((q) => holds(q, { [v]: x })));
  };
  try {
    const expected = answerTruth.get(answer) ?? grid.map((x) => truth(answer, x));
    answerTruth.set(answer, expected);
    return grid.every((x, i) => truth(raw, x) === expected[i]) ? "checked" : "wrong";
  } catch {
    return "unread";
  }
}

export function checkWorkedSteps(p: ProblemObject, course: "algebra1" | "prealgebra"): StepReport {
  const report: StepReport = { checked: 0, wrong: [], unread: [] };
  const record = (verdict: Verdict, statement: string) => {
    if (verdict === "checked") report.checked++;
    else if (verdict !== "skip") report[verdict].push(`${p.id} ${statement}`);
  };

  const interval = p.answer.type === "interval" ? /^([[(])(.+), (.+)([\])])$/.exec(p.answer.canonical) : null;
  if (p.answer.type === "inequality" || interval) {
    for (const step of p.steps) {
      for (const s of (step.latex ?? "").split(/\\iff|\\Rightarrow|\\implies/).filter(hasRelation)) {
        const letter = [...variables(s)][0] ?? "x";
        const answer = interval ? `${interval[2]} ${interval[1] === "[" ? "≤" : "<"} ${letter} ${interval[4] === "]" ? "≤" : "<"} ${interval[3]}` : canonicalMath(p.answer.canonical);
        record(judgeSet(s, answer), s);
      }
      if (interval && step.latex && !hasRelation(step.latex)) record(step.latex === p.answer.latex ? "checked" : "wrong", step.latex);
    }
    return report;
  }

  const facts = readFacts(p, course);
  const defined: Env = {};
  const squash = (s: string | undefined) => (s ?? "").replace(/\s|\\[;, ]|\\left|\\right/g, "");
  for (const step of p.steps) {
    if (!step.latex) continue;
    if (squash(step.latex) === squash(p.answer.latex)) {
      report.checked++;
      continue;
    }
    if (step === p.steps.at(-1) && !hasRelation(step.latex) && p.answer.type !== "choice" && tryEval(step.latex) === null) {
      record("unread", step.latex);
      continue;
    }
    const sorted = /^\\text\{Sorted: \}(.*)/.exec(step.latex);
    if (sorted) {
      const list = (s: string) => s.replace(/\\ /g, " ").match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const data = list(p.promptText.split("dataset:")[1]!).sort((a, b) => a - b);
      record(data.join() === list(sorted[1]!).join() ? "checked" : "wrong", step.latex);
      continue;
    }
    const parts = step.latex.includes("\\begin{cases}") ? cases(step.latex) : statements(step.latex.replace(/\\text\{Sorted: \}.*/, ""));
    for (const s of parts) record(judge(s, facts, defined, true), s);
  }
  for (const text of [...p.hints, ...p.steps.map((s) => s.annotation)]) {
    const dollars = [...text.matchAll(/(?<!\\)\$((?:\\\$|[^$])+)(?<!\\)\$/g)].map((m) => m[1]!);
    const found = course === "prealgebra" ? inlineStatements(text) : dollars.flatMap(statements).filter(hasRelation);
    for (const s of found) record(judge(s, facts, defined, false), s);
  }
  return report;
}
