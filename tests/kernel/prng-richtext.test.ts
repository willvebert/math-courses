/** v1 parity for the deterministic PRNG and the currency-span heuristic. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { boundedSample, createRng, deriveSeed, hashSeed, looksLikeCurrencySpan, parseRichText } from "@vdm/math-kernel";
import { loadV1Engine } from "../../scripts/golden/v1-engines.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
type V1Engine = { hashSeed(x: unknown): number; createRng(x: unknown): { next(): number; int(a: number, b: number): number; nonZeroInt(a: number, b: number): number; pick<T>(a: T[]): T; shuffle<T>(a: T[]): T[] } };

describe.each(["sat-math", "act-math"])("PRNG parity with v1 %s engine", (course) => {
  const v1 = loadV1Engine(ROOT, course) as V1Engine;
  const inputs: Array<number | string> = [1, 2, 42, 123456, 4294967295, 0, "sat-math:U1:FORM-A", "LIN-SLOPE:default", "", "ü-unicode"];

  it("hashSeed matches", () => {
    for (const x of inputs) expect(hashSeed(x), String(x)).toBe(v1.hashSeed(x));
  });

  it("next/int/nonZeroInt/pick/shuffle sequences match for 500 draws", () => {
    for (const seed of [1, 7, 99, "abc"]) {
      const a = createRng(seed);
      const b = v1.createRng(seed);
      for (let i = 0; i < 100; i++) {
        expect(a.next()).toBe(b.next());
        expect(a.int(-9, 9)).toBe(b.int(-9, 9));
        expect(a.nonZeroInt(-3, 3)).toBe(b.nonZeroInt(-3, 3));
        expect(a.pick(["a", "b", "c", "d"])).toBe(b.pick(["a", "b", "c", "d"]));
        expect(a.shuffle([1, 2, 3, 4, 5])).toEqual(b.shuffle([1, 2, 3, 4, 5]));
      }
    }
  });
});

describe("PRNG helpers", () => {
  it("is deterministic and never returns 0 from hashSeed", () => {
    expect(createRng("x").next()).toBe(createRng("x").next());
    expect(hashSeed(0)).toBe(1);
    expect(deriveSeed("a", 1)).toBe(deriveSeed("a", 1));
    expect(deriveSeed("a", 1)).not.toBe(deriveSeed("a", 2));
  });

  it("boundedSample gives up after 100 tries with the fallback", () => {
    let calls = 0;
    const out = boundedSample<number>(() => (calls++, null), () => -1, 500);
    expect(out).toBe(-1);
    expect(calls).toBe(100);
  });
});

function loadV1CurrencyFn(): (s: string) => boolean {
  const src = fs.readFileSync(path.join(ROOT, "core/widgets-core.js"), "utf8");
  const start = src.indexOf("function looksLikeCurrencySpan(inner) {");
  const end = src.indexOf("\n  }\n", start);
  expect(start).toBeGreaterThan(0);
  const ctx = vm.createContext({});
  vm.runInContext(`${src.slice(start, end + 4)}; this.fn = looksLikeCurrencySpan;`, ctx);
  return (ctx as { fn: (s: string) => boolean }).fn;
}

describe("looksLikeCurrencySpan parity with v1 widgets-core.js", () => {
  const v1 = loadV1CurrencyFn();
  const cases = [
    "5 and costs ",
    "12.50 per hour, so the total is ",
    "x^2 + 3x",
    "\\frac{a}{b}",
    "\\text{the price per item}",
    "the sum of these numbers",
    "\\sqrt{x} \\cdot \\pi r^2",
    "3,000 dollars",
    "y = mx + b",
    "\\operatorname{lcm}(4, 6) for each case here",
    "\\left(\\frac{1}{2}\\right)^{n}"
  ];
  it.each(cases)("%s", (s) => {
    expect(looksLikeCurrencySpan(s)).toBe(v1(s));
  });

  it("parseRichText keeps money as text and math as math", () => {
    const nodes = parseRichText("It costs $5 and costs $7 total; solve $x^2 = 9$.");
    expect(nodes.filter((n) => n.type === "math").map((n) => (n as { latex: string }).latex)).toEqual(["x^2 = 9"]);
  });
});
