/**
 * Declarative visuals (`VisualSpec`) as Preact SVG. Every stroke/fill is a CSS custom property, so light, dark
 * and print themes recolor them without code. Pure render (no effects), so the same output serves print.
 */
import type { ComponentChildren } from "preact";
import { createContext, h } from "preact";
import { useContext, useId } from "preact/hooks";
import type { CustomVisualRenderer, SvgNode, VisualSpec } from "@vdm/contracts";
import { RichText } from "../render/RichMath.tsx";
import { CourseAssetContext, courseAssetUrl } from "./image-path.ts";

type Tone = "axis" | "grid" | "primary" | "secondary" | "error";
export const TONE_VAR: Record<Tone, string> = {
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)",
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)"
};
const TEXT = "var(--text-primary)";
const PAPER = "var(--bg-card)";

const r2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number) => String(Math.round(n * 1000) / 1000);

/** Custom renderers provided by the active cartridge. */
export const CustomVisualsContext = createContext<Record<string, CustomVisualRenderer>>({});

type NumberLineSpec = Extract<VisualSpec, { type: "number-line" }>;
type CoordSpec = Extract<VisualSpec, { type: "coord-plane" }>;
type TableSpec = Extract<VisualSpec, { type: "table" }>;
type ImageSpec = Extract<VisualSpec, { type: "image" }>;

export function NumberLine(props: { spec: NumberLineSpec }) {
  const s = props.spec;
  const step = s.step > 0 ? s.step : 1;
  const span = s.max - s.min || 1;
  const w = 640;
  const h = 110;
  const pad = 40;
  const axisY = 58;
  const X = (v: number) => r2(pad + ((v - s.min) / span) * (w - pad * 2));
  const ticks: number[] = [];
  const count = Math.min(200, Math.floor(span / step + 1e-9));
  for (let i = 0; i <= count; i++) ticks.push(Math.round((s.min + i * step) * 1e6) / 1e6);
  const labelEvery = Math.max(1, s.labelEvery);
  const left = pad - 14;
  const right = w - pad + 14;
  const desc = [
    `Number line from ${fmt(s.min)} to ${fmt(s.max)}`,
    ...s.intervals.map((iv) => `shaded ${iv.from === null ? "from negative infinity" : `from ${fmt(iv.from)}${iv.fromOpen ? " (open)" : ""}`} ${iv.to === null ? "to infinity" : `to ${fmt(iv.to)}${iv.toOpen ? " (open)" : ""}`}`),
    ...s.points.map((p) => `${p.open ? "open" : "closed"} point at ${fmt(p.x)}`)
  ].join("; ");
  const dot = (x: number, open: boolean, tone: Tone, key: string) => (
    <circle key={key} cx={X(x)} cy={axisY} r={6} fill={open ? PAPER : TONE_VAR[tone]} stroke={TONE_VAR[tone]} stroke-width={2.5} />
  );
  return (
    <svg class="visual visual-number-line" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={desc}>
      <line x1={left} y1={axisY} x2={right} y2={axisY} stroke={TONE_VAR.axis} stroke-width={2} />
      <polygon points={`${pad - 18},${axisY} ${pad - 8},${axisY - 5} ${pad - 8},${axisY + 5}`} fill={TONE_VAR.axis} />
      <polygon points={`${w - pad + 18},${axisY} ${w - pad + 8},${axisY - 5} ${w - pad + 8},${axisY + 5}`} fill={TONE_VAR.axis} />
      {ticks.map((v, i) => (
        <g key={`t${i}`}>
          <line x1={X(v)} y1={axisY - 7} x2={X(v)} y2={axisY + 7} stroke={TONE_VAR.axis} stroke-width={1.5} />
          {i % labelEvery === 0 ? (
            <text x={X(v)} y={axisY + 24} text-anchor="middle" font-size={phoneFontSize(12)} fill={TEXT}>
              {fmt(v)}
            </text>
          ) : null}
        </g>
      ))}
      {s.intervals.map((iv, i) => {
        const tone = iv.tone ?? "primary";
        const x1 = iv.from === null ? left : X(iv.from);
        const x2 = iv.to === null ? right : X(iv.to);
        return (
          <g key={`i${i}`}>
            <line x1={x1} y1={axisY} x2={x2} y2={axisY} stroke={TONE_VAR[tone]} stroke-width={5} stroke-linecap="round" />
            {iv.from !== null ? dot(iv.from, iv.fromOpen, tone, "a") : null}
            {iv.to !== null ? dot(iv.to, iv.toOpen, tone, "b") : null}
          </g>
        );
      })}
      {s.points.map((p, i) => (
        <g key={`p${i}`}>
          {dot(p.x, p.open, p.tone ?? "primary", "d")}
          {p.label ? (
            <text x={X(p.x)} y={axisY - 14} text-anchor="middle" font-size={phoneFontSize(12)} font-weight={700} fill={TONE_VAR[p.tone ?? "primary"]}>
              {p.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function CoordPlane(props: { spec: CoordSpec }) {
  const s = props.spec;
  const clipId = `vdm-clip-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  const [xMin, xMax] = s.xRange;
  const [yMin, yMax] = s.yRange;
  const w = 420;
  const h = 340;
  const pad = 34;
  const X = (x: number) => r2(pad + ((x - xMin) / (xMax - xMin || 1)) * (w - pad * 2));
  const Y = (y: number) => r2(h - pad - ((y - yMin) / (yMax - yMin || 1)) * (h - pad * 2));
  const step = s.gridStep > 0 ? s.gridStep : 1;
  const grid = (lo: number, hi: number) => {
    const out: number[] = [];
    const start = Math.ceil(lo / step) * step;
    for (let v = start, i = 0; v <= hi + 1e-9 && i < 200; v += step, i++) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  };
  const path = (pts: Array<{ x: number; y: number }>) => pts.map((p, i) => `${i ? "L" : "M"}${X(p.x)},${Y(p.y)}`).join(" ");
  const desc = [
    `Coordinate plane, x from ${fmt(xMin)} to ${fmt(xMax)}, y from ${fmt(yMin)} to ${fmt(yMax)}`,
    ...s.points.map((p) => `point ${p.label ? `${p.label} ` : ""}(${fmt(p.x)}, ${fmt(p.y)})`),
    s.curves.length ? `${s.curves.length} graphed curve${s.curves.length > 1 ? "s" : ""}` : "",
    s.regions.length ? `${s.regions.length} shaded region${s.regions.length > 1 ? "s" : ""}` : ""
  ]
    .filter(Boolean)
    .join("; ");
  return (
    <svg class="visual visual-coord-plane" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={desc}>
      <defs>
        <clipPath id={clipId}>
          <rect x={pad} y={pad} width={w - pad * 2} height={h - pad * 2} />
        </clipPath>
      </defs>
      {grid(xMin, xMax).map((x) => (
        <line key={`gx${x}`} x1={X(x)} y1={pad} x2={X(x)} y2={h - pad} stroke={TONE_VAR.grid} stroke-width={1} />
      ))}
      {grid(yMin, yMax).map((y) => (
        <line key={`gy${y}`} x1={pad} y1={Y(y)} x2={w - pad} y2={Y(y)} stroke={TONE_VAR.grid} stroke-width={1} />
      ))}
      {yMin <= 0 && yMax >= 0 ? (
        <g>
          <line x1={pad} y1={Y(0)} x2={w - pad} y2={Y(0)} stroke={TONE_VAR.axis} stroke-width={2} />
          <text x={w - pad + 10} y={Y(0) + 4} font-size={phoneFontSize(12)} font-style="italic" fill={TONE_VAR.axis}>
            x
          </text>
        </g>
      ) : null}
      {xMin <= 0 && xMax >= 0 ? (
        <g>
          <line x1={X(0)} y1={pad} x2={X(0)} y2={h - pad} stroke={TONE_VAR.axis} stroke-width={2} />
          <text x={X(0) - 4} y={pad - 10} font-size={phoneFontSize(12)} font-style="italic" fill={TONE_VAR.axis}>
            y
          </text>
        </g>
      ) : null}
      <g clip-path={`url(#${clipId})`}>
        {s.regions.map((rg, i) => (
          <polygon key={`r${i}`} points={rg.polygon.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} fill={TONE_VAR[rg.tone]} fill-opacity={0.18} stroke="none" />
        ))}
        {s.curves.map((c, i) => (
          <path key={`c${i}`} d={path(c.points)} fill="none" stroke={TONE_VAR[c.tone]} stroke-width={2.5} stroke-dasharray={c.dashed ? "6,4" : undefined} />
        ))}
      </g>
      {s.points.map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={5} fill={p.open ? PAPER : TONE_VAR.primary} stroke={TONE_VAR.primary} stroke-width={2} />
          {p.label ? (
            <text x={X(p.x) + 8} y={Y(p.y) - 8} font-size={phoneFontSize(12)} font-weight={700} fill={TEXT}>
              {p.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function TableVisual(props: { spec: TableSpec }) {
  const s = props.spec;
  return (
    <table class="visual-table">
      {s.caption ? (
        <caption>
          <RichText text={s.caption} />
        </caption>
      ) : null}
      {s.headers.length ? (
        <thead>
          <tr>
            {s.headers.map((c, i) => (
              <th key={i} scope="col">
                <RichText text={c} />
              </th>
            ))}
          </tr>
        </thead>
      ) : null}
      <tbody>
        {s.rows.map((row, i) => (
          <tr key={i}>
            {row.map((c, j) => (
              <td key={j}>
                <RichText text={c} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ImageVisual(props: { spec: ImageSpec }) {
  const s = props.spec;
  const courseId = useContext(CourseAssetContext);
  return (
    <figure class="visual-figure">
      <img class="static-diagram" src={courseAssetUrl(s.src, courseId)} alt={s.alt} loading="lazy" width={s.width} height={s.height} style={{ maxWidth: "100%", height: "auto" }} />
    </figure>
  );
}

/**
 * SVG text sizes are in viewBox units, so a wide figure shrinks 11-12px labels to about 4px on a phone.
 * On narrow screens lift small text to roughly 8px effective and larger text proportionally less.
 */
export function phoneFontSize(n: number): number {
  const phone = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 520px)").matches;
  return phone ? Math.round(Math.max(n * 1.2, Math.min(n * 1.65, 20)) * 10) / 10 : n;
}

const SVG_TAGS = new Set<SvgNode["tag"]>(["g", "line", "path", "circle", "ellipse", "rect", "polygon", "polyline", "text", "tspan"]);
const SVG_ATTRS = new Set([
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "d", "points", "transform",
  "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "fill-opacity", "stroke-opacity", "opacity",
  "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "fill", "stroke"
]);
const SAFE_PAINT = /^(none|var\(--(svg-[a-z-]+|text-primary|text-muted|bg-card)\))$/;

/** Renders a cartridge `SvgNode` tree through tag/attribute allowlists; unsafe attributes are dropped. */
export function renderSvgNodes(nodes: readonly SvgNode[], depth = 0): ComponentChildren {
  if (depth > 12) return null;
  return nodes.map((n, i) => {
    if (!SVG_TAGS.has(n.tag)) return null;
    const attrs: Record<string, string | number> = { key: i };
    for (const [k, v] of Object.entries(n.attrs ?? {})) {
      if (!SVG_ATTRS.has(k)) continue;
      if ((k === "fill" || k === "stroke") && !SAFE_PAINT.test(String(v))) continue;
      attrs[k] = k === "font-size" && Number.isFinite(Number(v)) ? phoneFontSize(Number(v)) : v;
    }
    if (n.tone) {
      const paint = TONE_VAR[n.tone];
      if (n.tag === "text" || n.tag === "tspan") attrs.fill ??= paint;
      else attrs.stroke ??= paint;
    }
    const kids = n.text !== undefined ? n.text : n.children ? renderSvgNodes(n.children, depth + 1) : null;
    return h(n.tag, attrs, kids);
  });
}

export function Visual(props: { spec: VisualSpec | null | undefined }) {
  const custom = useContext(CustomVisualsContext);
  const s = props.spec;
  if (!s) return null;
  let body: ComponentChildren = null;
  switch (s.type) {
    case "number-line":
      body = <NumberLine spec={s as NumberLineSpec} />;
      break;
    case "coord-plane":
      body = <CoordPlane spec={s as CoordSpec} />;
      break;
    case "table":
      body = <TableVisual spec={s as TableSpec} />;
      break;
    case "image":
      body = <ImageVisual spec={s as ImageSpec} />;
      break;
    default: {
      const fn = custom[s.type];
      const data = "data" in s ? (s.data as Record<string, unknown>) : {};
      if (!fn) {
        body = <div class="muted">Diagram unavailable.</div>;
        break;
      }
      try {
        const v = fn(data);
        body = (
          <svg class={`visual visual-${s.type}`} viewBox={v.viewBox} role="img" aria-label={v.ariaLabel}>
            {renderSvgNodes(v.nodes)}
          </svg>
        );
      } catch {
        body = <div class="muted">Diagram unavailable.</div>;
      }
    }
  }
  return (
    <div class="problem-visual" data-visual={s.type}>
      {body}
    </div>
  );
}
