/**
 * Where a test can find a figure, graph or table: the skills whose own questions have one and the levels they reach,
 * and the level 6–7 types that always or sometimes have one. A test checks these lists against the generators.
 */
export const FIGURE_LEVELS: Readonly<Record<string, readonly number[]>> = {
  "U1.S2": [3],
  "U2.S4": [5],
  "U3.S6": [4],
  "U4.S2": [4],
  "U4.S6": [4, 5],
  "U5.S1": [2],
  "U5.S2": [4],
  "U5.S3": [4],
  "U7.S1": [3, 4],
  "U7.S2": [4],
  "U7.S3": [3],
  "U7.S4": [3],
  "U8.S1": [1, 3],
  "U8.S2": [3],
  "U8.S3": [2, 3],
  "U8.S4": [3, 4],
  "U9.S2": [3, 4],
  "U9.S3": [3, 4]
};
/** Keys are `typeKey` values from `top-types.ts`. */
export const ALWAYS_SHOWN: ReadonlySet<string> = new Set(["U5.S5 table", "U7.S2 hard-greatest-mean"]);
export const SOMETIMES_SHOWN: ReadonlySet<string> = new Set(["U8.S2 altitude", "U8.S3 hard-inscribed-equilateral", "U8.S3 hard-trapezoid-area", "U8.S4 hard-altitude-trig", "U9.S2 hard-two-tangents"]);
