/** v1 parity for the deterministic PRNG and the currency-span heuristic. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { boundedSample, createRng, deriveSeed, hashSeed, looksLikeCurrencySpan, parseRichText } from "@vdm/math-kernel";

const ROOT = path.resolve(import.meta.dirname, "../..");
type Draws = Array<[number, number, number, string, number[]]>;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/kernel/v1-parity.fixtures.json"), "utf8")) as {
  inputs: Array<number | string>;
  engines: Record<string, { hs: number[]; draws: Record<string, Draws> }>;
  currency: Array<[string, boolean]>;
};

/** Expected values were frozen from the v1 engines at git tag `v1.3.2-pre-v2`. */
describe.each(Object.keys(FIX.engines))("PRNG parity with frozen v1 %s engine", (course) => {
  const v1 = FIX.engines[course]!;

  it("hashSeed matches", () => {
    FIX.inputs.forEach((x, i) => expect(hashSeed(x), String(x)).toBe(v1.hs[i]));
  });

  it("next/int/nonZeroInt/pick/shuffle sequences match for 500 draws", () => {
    for (const [key, draws] of Object.entries(v1.draws)) {
      const a = createRng(key === "abc" ? key : Number(key));
      for (const [n, i, nz, pick, shuf] of draws) {
        expect(a.next()).toBe(n);
        expect(a.int(-9, 9)).toBe(i);
        expect(a.nonZeroInt(-3, 3)).toBe(nz);
        expect(a.pick(["a", "b", "c", "d"])).toBe(pick);
        expect(a.shuffle([1, 2, 3, 4, 5])).toEqual(shuf);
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

describe("looksLikeCurrencySpan parity with frozen v1 widgets-core.js", () => {
  it.each(FIX.currency)("%s", (s, expected) => {
    expect(looksLikeCurrencySpan(s)).toBe(expected);
  });

  it("parseRichText keeps money as text and math as math", () => {
    const nodes = parseRichText("It costs $5 and costs $7 total; solve $x^2 = 9$.");
    expect(nodes.filter((n) => n.type === "math").map((n) => (n as { latex: string }).latex)).toEqual(["x^2 = 9"]);
  });
});
