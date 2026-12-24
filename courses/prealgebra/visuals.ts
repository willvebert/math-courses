/**
 * Prealgebra declarative CSS-tokenized custom visuals (`SvgNode` trees rendered through
 * `packages/core/visuals/Visual.tsx` allowlists — zero hardcoded hex colors, print-safe).
 * `number-line` and `coord-plane` are deduplicated onto core's built-in visual primitives.
 */
import type { CustomVisual, CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { shape } from "../../packages/core/visuals/shape.ts";
import { visuals as sat } from "../sat-math/visuals.ts";

const str = (v: unknown, fallback = ""): string => (v === undefined || v === null ? fallback : String(v));
const num = (v: unknown, fallback = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || fallback);

function renderRightTriangle(data: Record<string, unknown>): CustomVisual {
  const a = str(data.a, "a");
  const b = str(data.b, "b");
  const c = str(data.c, "c");
  const nodes: SvgNode[] = [
    {
      tag: "polygon",
      attrs: { points: "65,122 225,122 65,30", fill: "var(--svg-curve-secondary)", "fill-opacity": 0.14, stroke: "var(--svg-axis)", "stroke-width": 2 }
    },
    {
      tag: "rect",
      attrs: { x: 65, y: 108, width: 14, height: 14, fill: "none", stroke: "var(--svg-error)", "stroke-width": 1.8 }
    },
    { tag: "text", attrs: { x: 54, y: 80, "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: "var(--text-primary)" }, text: a },
    { tag: "text", attrs: { x: 145, y: 140, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "var(--text-primary)" }, text: b },
    { tag: "text", attrs: { x: 160, y: 66, "text-anchor": "start", "font-size": 13, "font-weight": 700, fill: "var(--svg-error)" }, text: c }
  ];
  return { viewBox: "0 0 280 150", ariaLabel: `Right triangle with legs ${a} and ${b} and hypotenuse ${c}`, nodes };
}

function renderCircle(data: Record<string, unknown>): CustomVisual {
  const r = num(data.r, 5);
  const showDiameter = Boolean(data.showDiameter);
  const dim = showDiameter ? `d = ${2 * r}` : `r = ${r}`;
  const nodes: SvgNode[] = [
    {
      tag: "circle",
      attrs: { cx: 110, cy: 68, r: 50, fill: "var(--svg-curve-primary)", "fill-opacity": 0.12, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }
    },
    {
      tag: "line",
      attrs: {
        x1: showDiameter ? 60 : 110,
        y1: 68,
        x2: 160,
        y2: 68,
        stroke: showDiameter ? "var(--svg-error)" : "var(--svg-curve-secondary)",
        "stroke-width": 2.5
      }
    },
    { tag: "circle", attrs: { cx: 110, cy: 68, r: 3, fill: "var(--svg-axis)" } },
    { tag: "text", attrs: { x: showDiameter ? 110 : 135, y: 58, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: dim }
  ];
  return { viewBox: "0 0 220 136", ariaLabel: `Circle with ${dim}`, nodes };
}

function renderCylinder(data: Record<string, unknown>): CustomVisual {
  const r = num(data.r, 4);
  const h = num(data.h, 8);
  const showDiameter = Boolean(data.showDiameter);
  const dim = showDiameter ? `d = ${2 * r}` : `r = ${r}`;
  const nodes: SvgNode[] = [
    {
      tag: "ellipse",
      attrs: { cx: 100, cy: 34, rx: 46, ry: 14, fill: "var(--svg-curve-primary)", "fill-opacity": 0.14, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }
    },
    { tag: "line", attrs: { x1: 54, y1: 34, x2: 54, y2: 114, stroke: "var(--svg-curve-primary)", "stroke-width": 2 } },
    { tag: "line", attrs: { x1: 146, y1: 34, x2: 146, y2: 114, stroke: "var(--svg-curve-primary)", "stroke-width": 2 } },
    { tag: "path", attrs: { d: "M54 114 A46 14 0 0 0 146 114", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 } },
    { tag: "path", attrs: { d: "M54 114 A46 14 0 0 1 146 114", fill: "none", stroke: "var(--svg-grid)", "stroke-width": 1.5, "stroke-dasharray": "4 3" } },
    { tag: "line", attrs: { x1: showDiameter ? 54 : 100, y1: 34, x2: 146, y2: 34, stroke: "var(--svg-error)", "stroke-width": 2 } },
    { tag: "text", attrs: { x: 100, y: 16, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--svg-error)" }, text: dim },
    { tag: "text", attrs: { x: 158, y: 78, "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: `h = ${h}` }
  ];
  return { viewBox: "0 0 220 150", ariaLabel: `Cylinder with ${dim} and height ${h}`, nodes };
}

function renderAnglePair(data: Record<string, unknown>): CustomVisual {
  const kind = str(data.kind, "supp");
  if (kind === "vertical") {
    return {
      viewBox: "0 0 260 120",
      ariaLabel: "Vertical angles formed by two intersecting lines",
      nodes: [
        { tag: "line", attrs: { x1: 30, y1: 22, x2: 230, y2: 98, stroke: "var(--svg-axis)", "stroke-width": 2 } },
        { tag: "line", attrs: { x1: 30, y1: 98, x2: 230, y2: 22, stroke: "var(--svg-axis)", "stroke-width": 2 } },
        { tag: "text", attrs: { x: 64, y: 64, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-secondary)" }, text: "Angle 1" },
        { tag: "text", attrs: { x: 196, y: 64, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-secondary)" }, text: "Angle 2" }
      ]
    };
  }
  if (kind === "comp") {
    return {
      viewBox: "0 0 220 120",
      ariaLabel: "Complementary angles sharing a right angle",
      nodes: [
        { tag: "line", attrs: { x1: 45, y1: 100, x2: 190, y2: 100, stroke: "var(--svg-axis)", "stroke-width": 2 } },
        { tag: "line", attrs: { x1: 45, y1: 100, x2: 45, y2: 18, stroke: "var(--svg-axis)", "stroke-width": 2 } },
        { tag: "line", attrs: { x1: 45, y1: 100, x2: 155, y2: 30, stroke: "var(--svg-curve-primary)", "stroke-width": 2 } },
        { tag: "rect", attrs: { x: 45, y: 86, width: 14, height: 14, fill: "none", stroke: "var(--svg-error)", "stroke-width": 1.6 } },
        { tag: "text", attrs: { x: 95, y: 45, "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-secondary)" }, text: "∠1" },
        { tag: "text", attrs: { x: 132, y: 86, "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-primary)" }, text: "∠2" }
      ]
    };
  }
  return {
    viewBox: "0 0 260 100",
    ariaLabel: "Supplementary angles forming a straight line",
    nodes: [
      { tag: "line", attrs: { x1: 20, y1: 80, x2: 240, y2: 80, stroke: "var(--svg-axis)", "stroke-width": 2 } },
      { tag: "line", attrs: { x1: 130, y1: 80, x2: 185, y2: 18, stroke: "var(--svg-curve-primary)", "stroke-width": 2 } },
      { tag: "text", attrs: { x: 86, y: 62, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-secondary)" }, text: "∠1" },
      { tag: "text", attrs: { x: 176, y: 66, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "var(--svg-curve-primary)" }, text: "∠2" }
    ]
  };
}

export const visuals: Record<string, CustomVisualRenderer> = {
  "prealg-right-triangle": renderRightTriangle,
  "prealg-circle": renderCircle,
  "prealg-cylinder": renderCylinder,
  "prealg-angle-pair": renderAnglePair,
  // Lesson pictures use the shared graph and shape tools.
  "lesson-graph": sat["sat-graph"]!,
  "lesson-shape": shape
};
