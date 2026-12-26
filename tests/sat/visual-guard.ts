/**
 * Mirrors the core `renderSvgNodes` allowlists (tags, attributes, paints) so cartridge visuals are checked
 * against exactly what will actually be drawn: anything outside them is silently dropped at render time.
 */
import type { SvgNode } from "@vdm/contracts";

const TAGS = new Set(["g", "line", "path", "circle", "ellipse", "rect", "polygon", "polyline", "text", "tspan"]);
const ATTRS = new Set([
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "d", "points", "transform",
  "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "fill-opacity", "stroke-opacity", "opacity",
  "font-size", "font-family", "font-weight", "font-style", "text-anchor", "dominant-baseline", "fill", "stroke"
]);
const SAFE_PAINT = /^(none|var\(--(svg-[a-z-]+|text-primary|text-muted|bg-card)\))$/;

/** Returns a list of problems (empty when every node would render exactly as authored). */
export function CustomVisualSchemaGuard(nodes: readonly SvgNode[], path = "nodes"): string[] {
  const out: string[] = [];
  nodes.forEach((n, i) => {
    const at = `${path}[${i}]`;
    if (!TAGS.has(n.tag)) out.push(`${at}: tag ${n.tag}`);
    for (const [k, v] of Object.entries(n.attrs ?? {})) {
      if (!ATTRS.has(k)) out.push(`${at}: attr ${k}`);
      if (k === "font-family" && v !== "KaTeX_Main, serif") out.push(`${at}: font ${String(v)}`);
      if ((k === "fill" || k === "stroke") && !SAFE_PAINT.test(String(v))) out.push(`${at}: paint ${k}=${String(v)}`);
      if (typeof v === "number" && !Number.isFinite(v)) out.push(`${at}: non-finite ${k}`);
    }
    if (n.children) out.push(...CustomVisualSchemaGuard(n.children, `${at}.children`));
  });
  return out;
}
