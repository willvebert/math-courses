/** Algebra 2 pictures: shared core function-graph and shape tools (zero cross-course imports). */
import type { CustomVisualRenderer } from "@vdm/contracts";
import { fnGraph } from "../../packages/core/visuals/fn-graph.ts";
import { shape } from "../../packages/core/visuals/shape.ts";

export const visuals: Readonly<Record<string, CustomVisualRenderer>> = {
  "fn-graph": fnGraph,
  "lesson-graph": fnGraph,
  "lesson-shape": shape
};
