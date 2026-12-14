/**
 * Vebert Does Math — Digital SAT Math Interactive Micro-Labs & Custom Visual Renderers
 * File: courses/sat-math/widgets-course.js
 * 20 Guided Micro-Labs (U0.M1–U9.M2) + 7 Custom CSS-Tokenized SVG Visual Renderers.
 * Zero hardcoded hex colors (100% CSS custom properties for Light, Dark & Print).
 */
(function (root) {
  "use strict";

  const Widgets = root.Widgets;
  if (!Widgets) return;

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function makeBtn(label, onClick, cls = "btn btn-secondary btn-sm") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }

  function makeNumInput(label, val, min, max, step, onChange) {
    const wrap = document.createElement("label");
    wrap.className = "row-wrap";
    wrap.style.gap = "0.35rem";
    const span = document.createElement("span");
    span.className = "muted";
    span.textContent = label;
    const inp = document.createElement("input");
    inp.type = "number";
    inp.className = "input-sm";
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.width = "4.5rem";
    inp.addEventListener("change", () => {
      const n = Number(inp.value);
      if (Number.isFinite(n)) onChange(n);
    });
    wrap.appendChild(span);
    wrap.appendChild(inp);
    return wrap;
  }

  // =========================================================================
  // 1. SEVEN CUSTOM CSS-TOKENIZED VISUAL RENDERERS (`Widgets.registerVisual`)
  // =========================================================================

  // 1) sat-desmos-sim: split expression list + coordinate grid mock Bluebook Desmos
  Widgets.registerVisual("sat-desmos-sim", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const lines = Array.isArray(d.lines) ? d.lines : ["y = 2x - 3", "y = -x + 6"];
    const readout = d.readout || "Intersection: (3, 3)";
    const svg = svgEl("svg", { viewBox: "0 0 520 190", role: "img", "aria-label": "Offline Bluebook Desmos simulator" });
    svg.appendChild(svgEl("rect", { x: 4, y: 4, width: 512, height: 182, rx: 8, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.5 }));
    svg.appendChild(svgEl("line", { x1: 270, y1: 4, x2: 270, y2: 186, stroke: "var(--border-subtle)", "stroke-width": 1.5 }));
    // Left expression list
    lines.slice(0, 4).forEach((ln, idx) => {
      const y = 34 + idx * 34;
      svg.appendChild(svgEl("circle", { cx: 22, cy: y - 4, r: 6, fill: idx % 2 === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("text", { x: 36, y, fill: "var(--text-primary)", "font-size": 12, "font-family": "monospace" }, ln));
    });
    svg.appendChild(svgEl("rect", { x: 14, y: 150, width: 244, height: 26, rx: 5, fill: "none", stroke: "var(--accent-teal)", "stroke-width": 1.2 }));
    svg.appendChild(svgEl("text", { x: 24, y: 167, fill: "var(--accent-teal)", "font-size": 11, "font-weight": "700" }, readout));
    // Right mini grid
    for (let gx = 300; gx <= 490; gx += 30) {
      svg.appendChild(svgEl("line", { x1: gx, y1: 16, x2: gx, y2: 174, stroke: "var(--svg-grid)", "stroke-width": 1 }));
    }
    for (let gy = 30; gy <= 165; gy += 27) {
      svg.appendChild(svgEl("line", { x1: 282, y1: gy, x2: 504, y2: gy, stroke: "var(--svg-grid)", "stroke-width": 1 }));
    }
    svg.appendChild(svgEl("line", { x1: 282, y1: 111, x2: 504, y2: 111, stroke: "var(--svg-axis)", "stroke-width": 1.5 }));
    svg.appendChild(svgEl("line", { x1: 390, y1: 16, x2: 390, y2: 174, stroke: "var(--svg-axis)", "stroke-width": 1.5 }));
    svg.appendChild(svgEl("line", { x1: 300, y1: 162, x2: 492, y2: 30, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
    svg.appendChild(svgEl("line", { x1: 300, y1: 42, x2: 492, y2: 158, stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2 }));
    svg.appendChild(svgEl("circle", { cx: 400, cy: 94, r: 5, fill: "var(--text-muted)", stroke: "var(--bg-card)", "stroke-width": 1.5 }));
    container.appendChild(svg);
  });

  // 2) sat-angle-tri: parallel lines, triangles, similarity, special right triangles
  Widgets.registerVisual("sat-angle-tri", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 380 195", role: "img", "aria-label": "SAT geometry angle and triangle figure" });
    if (d.kind === "parallel") {
      svg.appendChild(svgEl("line", { x1: 30, y1: 55, x2: 340, y2: 55, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 30, y1: 125, x2: 340, y2: 125, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 255, y1: 15, x2: 115, y2: 162, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 346, y: 59, fill: "var(--text-muted)", "font-size": 12 }, "m"));
      svg.appendChild(svgEl("text", { x: 346, y: 129, fill: "var(--text-muted)", "font-size": 12 }, "n"));
      svg.appendChild(svgEl("text", { x: 165, y: 74, fill: "var(--svg-curve-primary)", "font-size": 13, "font-weight": "700" }, `${d.acute || 55}°`));
      svg.appendChild(svgEl("text", { x: 120, y: 118, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "x°"));
    } else if (d.kind === "similar") {
      svg.appendChild(svgEl("polygon", { points: "35,148 125,148 75,85", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 75, y: 165, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, "△JKL"));
      svg.appendChild(svgEl("polygon", { points: "175,148 335,148 245,35", fill: "none", stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 255, y: 165, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, `△MNP (scale ×${d.scale || 2})`));
    } else if (d.kind === "right-30-60" || d.kind === "right-legs" || d.kind === "right-trig") {
      svg.appendChild(svgEl("polygon", { points: "75,152 295,152 295,38", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("rect", { x: 281, y: 138, width: 14, height: 14, fill: "none", stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
      if (d.kind === "right-30-60") {
        svg.appendChild(svgEl("text", { x: 112, y: 144, fill: "var(--text-primary)", "font-size": 12 }, "30°"));
        svg.appendChild(svgEl("text", { x: 304, y: 100, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, String(d.shortLeg || "x")));
        svg.appendChild(svgEl("text", { x: 185, y: 170, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 13 }, "?"));
      } else if (d.kind === "right-legs") {
        svg.appendChild(svgEl("text", { x: 185, y: 170, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 13 }, String(d.a || 3)));
        svg.appendChild(svgEl("text", { x: 306, y: 100, fill: "var(--text-primary)", "font-size": 13 }, String(d.b || 4)));
        svg.appendChild(svgEl("text", { x: 172, y: 86, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "?"));
      } else {
        svg.appendChild(svgEl("text", { x: 60, y: 158, fill: "var(--text-primary)", "font-size": 12 }, "R"));
        svg.appendChild(svgEl("text", { x: 302, y: 36, fill: "var(--text-primary)", "font-size": 12 }, "S"));
        svg.appendChild(svgEl("text", { x: 302, y: 162, fill: "var(--text-primary)", "font-size": 12 }, "T"));
      }
    } else {
      // Triangle exterior angle
      svg.appendChild(svgEl("polygon", { points: "65,148 245,148 150,42", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 245, y1: 148, x2: 335, y2: 148, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 96, y: 140, fill: "var(--text-primary)", "font-size": 12 }, `${d.a1 || 50}°`));
      svg.appendChild(svgEl("text", { x: 144, y: 74, fill: "var(--text-primary)", "font-size": 12 }, `${d.a2 || 60}°`));
      svg.appendChild(svgEl("text", { x: 268, y: 140, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "ext°"));
    }
    if (d.notToScale) {
      svg.appendChild(svgEl("text", { x: 190, y: 188, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5, "font-style": "italic" }, "Note: Figure not drawn to scale."));
    }
    container.appendChild(svg);
  });

  // 3) sat-circle-geo: coordinate circle, central/inscribed angles, sectors
  Widgets.registerVisual("sat-circle-geo", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 340 190", role: "img", "aria-label": "SAT circle geometry diagram" });
    const cx = 170, cy = 95, r = 64;
    svg.appendChild(svgEl("circle", { cx, cy, r, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
    svg.appendChild(svgEl("circle", { cx, cy, r: 3.5, fill: "var(--text-primary)" }));
    if (d.kind === "inscribed") {
      const pA = [cx - 50, cy + 40], pB = [cx + 50, cy + 40], pC = [cx - 10, cy - 63];
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: pA[0], y2: pA[1], stroke: "var(--svg-curve-secondary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: pB[0], y2: pB[1], stroke: "var(--svg-curve-secondary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: pC[0], y1: pC[1], x2: pA[0], y2: pA[1], stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: pC[0], y1: pC[1], x2: pB[0], y2: pB[1], stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("text", { x: cx, y: cy + 28, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 12, "font-weight": "700" }, `${d.central || 80}°`));
      svg.appendChild(svgEl("text", { x: pC[0] + 6, y: pC[1] - 6, fill: "var(--text-primary)", "font-size": 12 }, "C"));
    } else if (d.kind === "sector") {
      const ang = ((d.theta || 60) * Math.PI) / 180;
      const x2 = cx + r * Math.cos(-ang), y2 = cy + r * Math.sin(-ang);
      svg.appendChild(svgEl("path", { d: `M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`, fill: "var(--svg-curve-primary)", opacity: "0.2", stroke: "var(--svg-curve-primary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("text", { x: cx + 22, y: cy - 8, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, `${d.theta || 60}°`));
      svg.appendChild(svgEl("text", { x: cx + 32, y: cy + 16, fill: "var(--text-muted)", "font-size": 12 }, `r = ${d.r || 6}`));
    } else {
      // Coordinate circle with top/bottom extrema dots
      svg.appendChild(svgEl("circle", { cx, cy: cy - r, r: 4, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("circle", { cx, cy: cy + r, r: 4, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy - r, x2: cx, y2: cy + r, stroke: "var(--text-muted)", "stroke-dasharray": "4,3", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("text", { x: cx + 10, y: cy + 4, fill: "var(--text-primary)", "font-size": 12 }, `(${d.h ?? 0}, ${d.k ?? 0})`));
    }
    container.appendChild(svg);
  });

  // 4) sat-solid-3d: cylinder, cone, prism, sphere, pyramid (grayscale-safe)
  Widgets.registerVisual("sat-solid-3d", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 320 180", role: "img", "aria-label": "3D solid geometry diagram" });
    if (d.kind === "cone") {
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 142, rx: 58, ry: 16, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 102, y1: 142, x2: 160, y2: 26, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 218, y1: 142, x2: 160, y2: 26, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 160, y1: 26, x2: 160, y2: 142, stroke: "var(--svg-axis)", "stroke-dasharray": "4,3", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("text", { x: 168, y: 92, fill: "var(--text-primary)", "font-size": 12 }, `h = ${d.h || "h"}`));
      svg.appendChild(svgEl("text", { x: 160, y: 172, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 12 }, d.d ? `diameter = ${d.d}` : `r = ${d.r || "r"}`));
    } else {
      // Cylinder default
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 40, rx: 54, ry: 15, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 106, y1: 40, x2: 106, y2: 136, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 214, y1: 40, x2: 214, y2: 136, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("path", { d: "M 106 136 A 54 15 0 0 0 214 136", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("path", { d: "M 106 136 A 54 15 0 0 1 214 136", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-dasharray": "4,3", "stroke-width": 1.4 }));
      svg.appendChild(svgEl("line", { x1: 160, y1: 40, x2: 214, y2: 40, stroke: "var(--svg-axis)", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("text", { x: 184, y: 34, fill: "var(--text-primary)", "font-size": 12 }, `r = ${d.r || "r"}`));
      svg.appendChild(svgEl("text", { x: 224, y: 92, fill: "var(--text-primary)", "font-size": 12 }, `h = ${d.h || "h"}`));
    }
    container.appendChild(svg);
  });

  // 5) sat-stats-plot: dotplot, boxplot, scatter
  Widgets.registerVisual("sat-stats-plot", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 420 165", role: "img", "aria-label": "SAT statistics plot" });
    if (d.kind === "boxplot" && Array.isArray(d.sets)) {
      const allNums = d.sets.flatMap((s) => [s.min, s.max]);
      const lo = Math.min(...allNums) - 2, hi = Math.max(...allNums) + 2;
      const sx = (v) => 65 + ((v - lo) / (hi - lo || 1)) * 320;
      d.sets.forEach((s, idx) => {
        const y = 48 + idx * 58;
        svg.appendChild(svgEl("text", { x: 12, y: y + 4, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, s.label || `Set ${idx + 1}`));
        svg.appendChild(svgEl("line", { x1: sx(s.min), y1: y, x2: sx(s.max), y2: y, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        svg.appendChild(svgEl("rect", { x: sx(s.q1), y: y - 14, width: Math.max(4, sx(s.q3) - sx(s.q1)), height: 28, fill: "var(--bg-card)", stroke: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)", "stroke-width": 2 }));
        svg.appendChild(svgEl("line", { x1: sx(s.med), y1: y - 14, x2: sx(s.med), y2: y + 14, stroke: "var(--accent-crimson)", "stroke-width": 2.4 }));
      });
    } else if (d.kind === "scatter") {
      svg.appendChild(svgEl("line", { x1: 45, y1: 140, x2: 390, y2: 140, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: 45, y1: 18, x2: 45, y2: 140, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: 55, y1: 128, x2: 375, y2: 28, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      [[95, 110], [160, 102], [235, 62], [320, 42]].forEach(([px, py]) => {
        svg.appendChild(svgEl("circle", { cx: px, cy: py, r: 4.5, fill: "var(--svg-curve-secondary)" }));
      });
    } else {
      const vals = Array.isArray(d.values) && d.values.length ? d.values : [12, 14, 15, 15, 16, 18];
      const lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
      const sx = (v) => 45 + ((v - lo) / (hi - lo || 1)) * 330;
      svg.appendChild(svgEl("line", { x1: 35, y1: 125, x2: 385, y2: 125, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      const counts = new Map();
      vals.forEach((v) => {
        const c = (counts.get(v) || 0) + 1;
        counts.set(v, c);
        svg.appendChild(svgEl("circle", { cx: sx(v), cy: 125 - c * 16, r: 5, fill: "var(--svg-curve-primary)" }));
        if (c === 1) {
          svg.appendChild(svgEl("text", { x: sx(v), y: 144, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 11 }, String(v)));
        }
      });
    }
    container.appendChild(svg);
  });

  // 6) sat-ineq-region: dashed/solid boundary lines & shaded feasible region
  Widgets.registerVisual("sat-ineq-region", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 320 200", role: "img", "aria-label": "Linear inequality shaded region" });
    const cx = 160, cy = 100, scale = 16;
    for (let i = -8; i <= 8; i++) {
      svg.appendChild(svgEl("line", { x1: cx + i * scale, y1: 12, x2: cx + i * scale, y2: 188, stroke: "var(--svg-grid)", "stroke-width": 0.8 }));
      svg.appendChild(svgEl("line", { x1: 28, y1: cy + i * scale, x2: 292, y2: cy + i * scale, stroke: "var(--svg-grid)", "stroke-width": 0.8 }));
    }
    svg.appendChild(svgEl("line", { x1: 28, y1: cy, x2: 292, y2: cy, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
    svg.appendChild(svgEl("line", { x1: cx, y1: 12, x2: cx, y2: 188, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
    const lines = Array.isArray(d.lines) ? d.lines : [{ m: 1, b: 1, op: ">" }];
    lines.forEach((ln, idx) => {
      const x1 = -7, x2 = 7;
      const y1 = ln.m * x1 + ln.b, y2 = ln.m * x2 + ln.b;
      const px1 = cx + x1 * scale, py1 = cy - y1 * scale;
      const px2 = cx + x2 * scale, py2 = cy - y2 * scale;
      const isDashed = ln.op === ">" || ln.op === "<";
      const isUpper = ln.op === ">" || ln.op === ">=";
      const polyPts = isUpper
        ? `${px1},${py1} ${px2},${py2} ${px2},12 ${px1},12`
        : `${px1},${py1} ${px2},${py2} ${px2},188 ${px1},188`;
      svg.appendChild(svgEl("polygon", {
        points: polyPts,
        fill: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)",
        opacity: "0.16"
      }));
      svg.appendChild(svgEl("line", {
        x1: px1, y1: py1, x2: px2, y2: py2,
        stroke: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)",
        "stroke-width": 2.2,
        "stroke-dasharray": isDashed ? "6,4" : null
      }));
    });
    container.appendChild(svg);
  });

  // 7) sat-ref-card: Official Digital SAT Math Reference Sheet (100% CSS-tokenized)
  Widgets.registerVisual("sat-ref-card", (data, container) => {
    container.textContent = "";
    const wrap = document.createElement("div");
    wrap.className = "card-subtle stack-xs";
    const head = document.createElement("div");
    head.className = "eyebrow";
    head.textContent = "Official Digital SAT Math Reference Sheet (Provided in Bluebook)";
    wrap.appendChild(head);

    const svg = svgEl("svg", { viewBox: "0 0 640 245", role: "img", "aria-label": "Official Digital SAT Math Reference Sheet formulas" });
    const cards = [
      { x: 10, y: 10, w: 120, h: 95, title: "Circle", f1: "A = πr²", f2: "C = 2πr" },
      { x: 136, y: 10, w: 120, h: 95, title: "Rectangle", f1: "A = ℓw", f2: "" },
      { x: 262, y: 10, w: 120, h: 95, title: "Triangle", f1: "A = ½bh", f2: "c² = a² + b²" },
      { x: 388, y: 10, w: 120, h: 95, title: "30°-60°-90°", f1: "x, x√3, 2x", f2: "" },
      { x: 514, y: 10, w: 116, h: 95, title: "45°-45°-90°", f1: "s, s, s√2", f2: "" },
      { x: 10, y: 112, w: 120, h: 82, title: "Rect. Prism", f1: "V = ℓwh", f2: "" },
      { x: 136, y: 112, w: 120, h: 82, title: "Cylinder", f1: "V = πr²h", f2: "" },
      { x: 262, y: 112, w: 120, h: 82, title: "Sphere", f1: "V = 4/3 πr³", f2: "" },
      { x: 388, y: 112, w: 120, h: 82, title: "Cone", f1: "V = 1/3 πr²h", f2: "" },
      { x: 514, y: 112, w: 116, h: 82, title: "Pyramid", f1: "V = 1/3 ℓwh", f2: "" }
    ];
    cards.forEach((c) => {
      svg.appendChild(svgEl("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 6, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 22, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 11.5, "font-weight": "700" }, c.title));
      svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 48, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12.5, "font-weight": "600" }, c.f1));
      if (c.f2) {
        svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 70, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 11.5 }, c.f2));
      }
    });
    svg.appendChild(svgEl("text", { x: 320, y: 218, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 11.5 }, "Circle = 360° = 2π radians  ·  Triangle interior angle sum = 180°"));
    svg.appendChild(svgEl("text", { x: 320, y: 236, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5 }, "Must Memorize: Slope, Quadratic Formula, Vieta (-b/a, c/a), Discriminant, Circle Eq, SOHCAHTOA, 180(n-2)"));
    wrap.appendChild(svg);
    container.appendChild(wrap);
  });

  // =========================================================================
  // 2. SHARED INTERACTIVE MICRO-LAB WRAPPER (`Widgets.createMicroLabShell`)
  // =========================================================================

  function registerInteractiveLab(labId, cfg) {
    Widgets.register(labId, (targetEl, options) => {
      targetEl.textContent = "";
      let missionIdx = 0;
      let hasInteracted = false;
      const state = Object.assign({}, cfg.initialState);

      function resetStateTo(source) {
        Object.keys(state).forEach((k) => { delete state[k]; });
        Object.assign(state, source);
      }

      const shell = Widgets.createMicroLabShell({
        title: cfg.title,
        skillId: (options && options.skillId) || cfg.skillId,
        goal: cfg.missions[0].prompt,
        totalSteps: cfg.missions.length,
        viewBox: cfg.viewBox || "0 0 640 240",
        initialTakeaway: cfg.takeaway(state),
        onReset: () => {
          resetStateTo(cfg.initialState);
          missionIdx = 0;
          hasInteracted = false;
          shell.setMission(cfg.missions[0].prompt, 0);
          redraw();
        },
        onNextExample: () => {
          missionIdx = (missionIdx + 1) % cfg.missions.length;
          hasInteracted = false;
          if (cfg.missions[missionIdx].preset) {
            Object.assign(state, cfg.missions[missionIdx].preset);
          }
          shell.setMission(cfg.missions[missionIdx].prompt, missionIdx);
          redraw();
        }
      });

      function redraw() {
        shell.svg.textContent = "";
        cfg.draw(shell.svg, state);
        shell.setTakeaway(cfg.takeaway(state));
        const m = cfg.missions[missionIdx];
        if (hasInteracted && m && typeof m.check === "function" && m.check(state)) {
          shell.setMission("✓ Mission complete! " + m.doneText, missionIdx + 1);
        }
      }

      const applyPatch = (patch) => {
        hasInteracted = true;
        Object.assign(state, patch);
        redraw();
      };

      if (typeof cfg.buildControls === "function") {
        cfg.buildControls(shell.controlsBar, state, applyPatch);
      }
      if (typeof cfg.buildCustom === "function") {
        cfg.buildCustom(shell.customBody, state, applyPatch);
      }

      redraw();
      targetEl.appendChild(shell.root);
    });
  }

  // Helper for offline Desmos lab canvas banner
  function drawDesmosFrame(svg, lines, readout, accentOk = true) {
    svg.appendChild(svgEl("rect", { x: 24, y: 18, width: 592, height: 204, rx: 10, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.6 }));
    svg.appendChild(svgEl("text", { x: 42, y: 42, fill: "var(--text-muted)", "font-size": 11, "font-weight": "700" }, "OFFLINE BLUEBOOK DESMOS SIMULATOR"));
    lines.forEach((ln, idx) => {
      svg.appendChild(svgEl("text", { x: 42, y: 74 + idx * 30, fill: "var(--text-primary)", "font-size": 14, "font-family": "monospace" }, `${idx + 1} |  ${ln}`));
    });
    svg.appendChild(svgEl("rect", { x: 42, y: 170, width: 556, height: 34, rx: 6, fill: "none", stroke: accentOk ? "var(--accent-teal)" : "var(--accent-crimson)", "stroke-width": 1.8 }));
    svg.appendChild(svgEl("text", { x: 320, y: 192, "text-anchor": "middle", fill: accentOk ? "var(--accent-teal)" : "var(--accent-crimson)", "font-size": 13.5, "font-weight": "700" }, readout));
  }

  // =========================================================================
  // 3. ALL 20 GUIDED MICRO-LABS (`U0.M1` – `U9.M2`)
  // =========================================================================

  // 1) U0.M1 — Bluebook SPR Box Validator
  registerInteractiveLab("U0.M1", {
    skillId: "U0.S2",
    title: "Bluebook SPR Box Validator (5-Char Pos / 6-Char Neg)",
    initialState: { entry: "1 1/2" },
    missions: [
      { prompt: "Mission 1: Click '3/2' to fix the mixed-number bug ('1 1/2' reads as 11/2!).", preset: { entry: "1 1/2" }, check: (s) => s.entry === "3/2", doneText: "3/2 (or 1.5) is exact and Bluebook-safe." },
      { prompt: "Mission 2: Compare '.67' vs '.6667' for 2/3 — click '.6667' to fill the 5-char box.", preset: { entry: ".67" }, check: (s) => s.entry === ".6667", doneText: ".6667 fills all 5 positive slots!" },
      { prompt: "Mission 3: Click '-.3266' to confirm negative answers allow 6 total characters.", preset: { entry: "-.33" }, check: (s) => s.entry === "-.3266", doneText: "Leading '-' + 5 chars = 6 valid slots." }
    ],
    buildControls(bar, st, update) {
      ["1 1/2", "3/2", ".67", ".6667", "-.3266"].forEach((v) => bar.appendChild(makeBtn(v, () => update({ entry: v }))));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeBtn("Try 0.666", () => update({ entry: "0.666" })));
    },
    draw(svg, st) {
      const ok = st.entry === "3/2" || st.entry === ".6667" || st.entry === "-.3266" || st.entry === "0.666";
      const status = st.entry === "1 1/2" ? "REJECTED: Mixed number reads as 11/2"
        : (st.entry === ".67" || st.entry === "-.33") ? "REJECTED: Under-rounded (must fill SPR box)"
        : `ACCEPTED (${st.entry.length} / ${st.entry.startsWith("-") ? 6 : 5} chars)`;
      drawDesmosFrame(svg, [`Entered SPR: "${st.entry}"`, `Box Limit: ${st.entry.startsWith("-") ? "6 chars (negative)" : "5 chars (positive)"}`], status, ok);
    },
    takeaway: (st) => `Bluebook SPR accepts exact fractions or box-filling decimals (max 5 positive / 6 negative chars). Current entry: \`${st.entry}\`.`
  });

  // 2) U0.M2 — Desmos Core Hacks Lab (Offline Sim)
  registerInteractiveLab("U0.M2", {
    skillId: "U0.S4",
    title: "Desmos Core Hacks Lab (Variable Swap, Intersections & Tables)",
    initialState: { mode: "slider-trap" },
    missions: [
      { prompt: "Mission 1: Click 'Swap p -> x' to turn the slider trap into a vertical solution line.", preset: { mode: "slider-trap" }, check: (s) => s.mode === "swap-x", doneText: "x = 4 solved immediately!" },
      { prompt: "Mission 2: Click 'Fraction Toggle' to convert 2.6667 into exact 8/3.", preset: { mode: "swap-x" }, check: (s) => s.mode === "frac", doneText: "Exact fraction 8/3 ready for SPR!" },
      { prompt: "Mission 3: Click 'Gear -> Table' to scan integer x where f(x) > 50.", preset: { mode: "frac" }, check: (s) => s.mode === "table", doneText: "Table scan hits x = 5 -> f(5) = 54." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("3p + 7 = 19 (Trap)", () => update({ mode: "slider-trap" })));
      bar.appendChild(makeBtn("Swap p -> x", () => update({ mode: "swap-x" })));
      bar.appendChild(makeBtn("Fraction Toggle", () => update({ mode: "frac" })));
      bar.appendChild(makeBtn("Gear -> Table", () => update({ mode: "table" })));
    },
    draw(svg, st) {
      if (st.mode === "slider-trap") drawDesmosFrame(svg, ["3p + 7 = 19", "Add slider: p = 1  [!]"], "TRAP: Non-x letter triggers slider instead of solving!", false);
      else if (st.mode === "swap-x") drawDesmosFrame(svg, ["y = 3x + 7", "y = 19"], "Gray intersection dot: (4, 19) -> x = 4", true);
      else if (st.mode === "frac") drawDesmosFrame(svg, ["x = 2.6666667", "[a/b] -> 8/3"], "Click left circle-fraction icon for exact SPR fraction 8/3", true);
      else drawDesmosFrame(svg, ["f(x) = 3x^2 - 7x + 14", "Table: x=4 -> 34 | x=5 -> 54"], "First integer x with f(x) > 50 is x = 5", true);
    },
    takeaway: () => "Hack H1–H3: Always swap non-$x$ letters to $x$, click gray dots, and use Gear -> Convert to Table for integer thresholds."
  });

  // 3) U0.M3 — Desmos Tilde-Solve & Bracket-System Lab (Offline Sim)
  registerInteractiveLab("U0.M3", {
    skillId: "U0.S5",
    title: "Desmos Tilde-Solve & Bracket-System Lab (Offline Sim)",
    initialState: { hack: "tilde" },
    missions: [
      { prompt: "Mission 1: Click 'Tilde Direct-Solve' to solve an off-screen root without zooming.", preset: { hack: "list" }, check: (s) => s.hack === "tilde", doneText: "x1 = 4800 solved with zero zooming!" },
      { prompt: "Mission 2: Click 'Bracket System' to solve 2 equations in 1 line.", preset: { hack: "tilde" }, check: (s) => s.hack === "bracket", doneText: "a = 5, b = 3 in one line!" },
      { prompt: "Mission 3: Click 'Choice List L' to test all 4 choices at once.", preset: { hack: "bracket" }, check: (s) => s.hack === "list", doneText: "f(L) evaluates all 4 choices simultaneously!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Tilde Direct-Solve", () => update({ hack: "tilde" })));
      bar.appendChild(makeBtn("Bracket System", () => update({ hack: "bracket" })));
      bar.appendChild(makeBtn("Choice List L", () => update({ hack: "list" })));
    },
    draw(svg, st) {
      if (st.hack === "tilde") drawDesmosFrame(svg, ["3(x1 - 4)/5 + 7 ~ 2x1 - 6715 {x1 > 0}"], "Output: x1 = 4800 (Zero zooming required!)", true);
      else if (st.hack === "bracket") drawDesmosFrame(svg, ["[2a + 3b, 5a - b] ~ [19, 22]"], "Output: a = 5, b = 3 (Exact 1-line system solve!)", true);
      else drawDesmosFrame(svg, ["L = [2, 6, 14, 18]", "f(L) = [11, 27, 59, 75]"], "All 4 choices evaluated simultaneously in 1 line!", true);
    },
    takeaway: () => "Hacks H6, H8 & H9: Use `x1` (never plain `x`) with `~`, match bracket list lengths `[L1,L2]~[R1,R2]`, and batch-test choices with `L=[A,B,C,D]`."
  });

  // 4) U0.M4 — SAT Word-Problem X-Ray & Translation Workbench
  registerInteractiveLab("U0.M4", {
    skillId: "U0.S7",
    title: "SAT Word-Problem X-Ray & Translation Workbench",
    initialState: { step: 0, hours: 3 },
    missions: [
      { prompt: "Mission 1: Click '1. Strip & Target' to read the final question sentence first.", preset: { step: 0 }, check: (s) => s.step === 1, doneText: "Target locked before reading the fluff." },
      { prompt: "Mission 2: Click '2. Tag Roles & Units' to separate fixed fee b from rate m.", preset: { step: 1 }, check: (s) => s.step === 2, doneText: "Fixed $35 vs. $15/hr vs. 'at most' (<=)." },
      { prompt: "Mission 3: Click '4. Translate & Check' to verify with h = 3 hours.", preset: { step: 2 }, check: (s) => s.step === 4, doneText: "35 + 15(3) = 80 <= 125 verified!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("1. Strip & Target", () => update({ step: 1 })));
      bar.appendChild(makeBtn("2. Tag Roles & Units", () => update({ step: 2 })));
      bar.appendChild(makeBtn("3. Concrete Anchor", () => update({ step: 3 })));
      bar.appendChild(makeBtn("4. Translate & Check", () => update({ step: 4 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Test h (hrs)", st.hours, 1, 10, 1, (v) => update({ hours: Math.max(1, v) })));
    },
    draw(svg, st) {
      const msgs = [
        ["Click Step 1 to strip the story and lock the target."],
        ["TARGET: Inequality for max hours h (in dollars)", "IGNORE: 'community workshop', 'designer'"],
        ["[Fixed b] = 35 | [Rate m] = 15/hr | [Constraint] 'at most 125' -> <="],
        [`ANCHOR TEST (h=${st.hours}): 35 + 15(${st.hours}) = ${35 + 15 * st.hours} dollars`],
        ["MODEL: 35 + 15h <= 125  ->  h <= 6 hours", `SANITY CHECK: 35 + 15(6) = 125 <= 125 (PASS)`]
      ];
      drawDesmosFrame(svg, msgs[st.step], `5-Step Protocol Active (Step ${st.step}/4)`, true);
    },
    takeaway: (st) => `Testing $h = ${st.hours}$ in plain arithmetic ($35 + 15(${st.hours}) = ${35 + 15 * st.hours}$) prevents swapping fixed fee $b$ and rate $m$.`
  });

  // 5) U1.M1 — Axis-Scale Trap & Perpendicular Flip Lab
  registerInteractiveLab("U1.M1", {
    skillId: "U1.S2",
    title: "Axis-Scale Trap & Perpendicular Flip Lab",
    initialState: { xStep: 5, yStep: 1, perp: false },
    missions: [
      { prompt: "Mission 1: Set x-scale to 5 to see why 1 box up / 1 box right is NOT slope 1.", preset: { xStep: 1, yStep: 1, perp: false }, check: (s) => s.xStep === 5, doneText: "Actual slope = 1/5, not 1!" },
      { prompt: "Mission 2: Set y-scale to 2 while x-scale is 5.", preset: { xStep: 5, yStep: 1, perp: false }, check: (s) => s.yStep === 2, doneText: "Actual slope = 2/5." },
      { prompt: "Mission 3: Click 'Flip Perpendicular' to take the negative reciprocal.", preset: { xStep: 5, yStep: 2, perp: false }, check: (s) => s.perp === true, doneText: "Perpendicular slope = -5/2!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("x-scale = 1", () => update({ xStep: 1 })));
      bar.appendChild(makeBtn("x-scale = 5", () => update({ xStep: 5 })));
      bar.appendChild(makeBtn("y-scale = 2", () => update({ yStep: 2 })));
      bar.appendChild(makeBtn("Flip Perpendicular", () => update({ perp: !st.perp })));
    },
    draw(svg, st) {
      const slopeTxt = st.perp ? `-${st.xStep}/${st.yStep}` : `${st.yStep}/${st.xStep}`;
      drawDesmosFrame(svg, [
        `Grid: 1 box right = +${st.xStep} in x  |  1 box up = +${st.yStep} in y`,
        st.perp ? `Perpendicular line (negative reciprocal): m_perp = ${slopeTxt}` : `Original line: m = Δy / Δx = ${slopeTxt}`
      ], `True Slope = ${slopeTxt} (Never blindly count boxes!)`, true);
    },
    takeaway: (st) => `With $x$-step $= ${st.xStep}$ and $y$-step $= ${st.yStep}$, true slope is $${st.yStep}/${st.xStep}$ and perpendicular slope is $-${st.xStep}/${st.yStep}$.`
  });

  // 6) U1.M2 — Inequality Boundary & Point-Test Sandbox
  registerInteractiveLab("U1.M2", {
    skillId: "U1.S5",
    title: "Inequality Boundary & Point-Test Sandbox",
    initialState: { op: ">", ptY: 3 },
    missions: [
      { prompt: "Mission 1: Test boundary point (1, 3) on y > x + 2 (dashed line).", preset: { op: ">", ptY: 5 }, check: (s) => s.op === ">" && s.ptY === 3, doneText: "3 > 3 is FALSE — dashed line excludes boundary!" },
      { prompt: "Mission 2: Switch to '>=' (solid line) to include (1, 3).", preset: { op: ">", ptY: 3 }, check: (s) => s.op === ">=" && s.ptY === 3, doneText: "3 >= 3 is TRUE on a solid boundary!" },
      { prompt: "Mission 3: Move test point to (1, 5) to land strictly inside the shaded region.", preset: { op: ">", ptY: 3 }, check: (s) => s.ptY === 5, doneText: "5 > 3 is TRUE!" }
    ],
    buildControls(bar, st, update) {
      [">", ">=", "<", "<="].forEach((o) => bar.appendChild(makeBtn(`y ${o} x+2`, () => update({ op: o }))));
      bar.appendChild(makeBtn("Point (1,3)", () => update({ ptY: 3 })));
      bar.appendChild(makeBtn("Point (1,5)", () => update({ ptY: 5 })));
    },
    draw(svg, st) {
      const rhs = 3; // 1 + 2
      const ok = st.op === ">" ? st.ptY > rhs : st.op === ">=" ? st.ptY >= rhs : st.op === "<" ? st.ptY < rhs : st.ptY <= rhs;
      const bType = (st.op === ">" || st.op === "<") ? "DASHED (excludes boundary)" : "SOLID (includes boundary)";
      drawDesmosFrame(svg, [`Inequality: y ${st.op} x + 2  [${bType}]`, `Test Point (1, ${st.ptY}): ${st.ptY} ${st.op} 3`], ok ? "SOLUTION (Inside valid region)" : "NOT A SOLUTION", ok);
    },
    takeaway: (st) => `At $(1, ${st.ptY})$, $x + 2 = 3$. Dashed boundaries ($<, >$) strictly exclude points on the line.`
  });

  // 7) U2.M1 — Desmos Slider Sweep: 1 vs. 0 vs. Infinite Solutions (Offline Sim)
  registerInteractiveLab("U2.M1", {
    skillId: "U2.S3",
    title: "Desmos Slider Sweep: 1 vs. 0 vs. Infinite Solutions",
    initialState: { k: 2, c: 20 },
    missions: [
      { prompt: "Mission 1: Set k = 3 (with c = 20) to make the lines parallel (No Solution).", preset: { k: 2, c: 20 }, check: (s) => s.k === 3 && s.c === 20, doneText: "3/6 = 4/8 != 12/20 -> Parallel (0 solutions)!" },
      { prompt: "Mission 2: Now set c = 24 so all three ratios match (Infinite Solutions).", preset: { k: 3, c: 20 }, check: (s) => s.k === 3 && s.c === 24, doneText: "3/6 = 4/8 = 12/24 -> Coincident (∞ solutions)!" },
      { prompt: "Mission 3: Set k = 5 to see a single unique intersection.", preset: { k: 3, c: 24 }, check: (s) => s.k === 5, doneText: "Different slopes -> Exactly 1 solution." }
    ],
    buildControls(bar, st, update) {
      [2, 3, 5].forEach((k) => bar.appendChild(makeBtn(`k = ${k}`, () => update({ k }))));
      [20, 24].forEach((c) => bar.appendChild(makeBtn(`c = ${c}`, () => update({ c }))));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Slider k", st.k, -10, 10, 1, (v) => update({ k: v })));
    },
    draw(svg, st) {
      const stateTxt = st.k !== 3 ? "1 UNIQUE SOLUTION (Intersecting lines)"
        : st.c === 24 ? "INFINITELY MANY SOLUTIONS (Same line)"
        : "NO SOLUTION (Parallel lines)";
      drawDesmosFrame(svg, [
        `Line 1: ${st.k}x + 4y = 12   |   Line 2: 6x + 8y = ${st.c}`,
        `Ratios:  k/6 = ${st.k}/6   |   4/8 = 1/2   |   12/${st.c}`
      ], stateTxt, st.k === 3);
    },
    takeaway: (st) => `Aligned ratios: $k/6 = 4/8 \\implies k = 3$. If $c = 24$, ratios all equal $1/2$ ($\\infty$ solutions); if $c \\neq 24$, no solution.`
  });

  // 8) U2.M2 — Feasible Region & Quadrant-Exclusion Explorer
  registerInteractiveLab("U2.M2", {
    skillId: "U2.S4",
    title: "Feasible Region & Quadrant-Exclusion Explorer",
    initialState: { b: 2 },
    missions: [
      { prompt: "Mission 1: Set y >= 2x + 2 and y >= -x + 2 to see which quadrant has NO solutions.", preset: { b: -2 }, check: (s) => s.b === 2, doneText: "Both lines stay above QIII/QIV near origin — QIV is excluded!" },
      { prompt: "Mission 2: Shift intercept to b = -2 to reopen Quadrant IV.", preset: { b: 2 }, check: (s) => s.b === -2, doneText: "Lowering b lets the overlap enter Quadrant IV." },
      { prompt: "Mission 3: Test b = 4 to push the feasible vertex higher into y > 0.", preset: { b: -2 }, check: (s) => s.b === 4, doneText: "Vertex (0, 4) keeps every solution in y >= 4 (no QIII or QIV)." }
    ],
    buildControls(bar, st, update) {
      [-2, 2, 4].forEach((b) => bar.appendChild(makeBtn(`b = ${b}`, () => update({ b }))));
    },
    draw(svg, st) {
      const excl = st.b >= 2 ? "Excluded: Quadrant III & IV (all y >= " + st.b + ")" : "Overlap enters all 4 quadrants";
      drawDesmosFrame(svg, [`y >= 2x + ${st.b}`, `y >= -x + ${st.b}`, `Intersection vertex: (0, ${st.b})`], excl, st.b >= 2);
    },
    takeaway: (st) => `The feasible overlap of $y \\ge 2x + ${st.b}$ and $y \\ge -x + ${st.b}$ has minimum point $(0, ${st.b})$.`
  });

  // 9) U3.M1 — Desmos Identity List-Regression Lab (x1=[1...10], Offline Sim)
  registerInteractiveLab("U3.M1", {
    skillId: "U3.S2",
    title: "Desmos Identity List-Regression Lab (x1 = [1...10])",
    initialState: { mode: "exact" },
    missions: [
      { prompt: "Mission 1: Click 'Exact Identity' to inspect (a*x1+3)(2*x1-b) ~ 6x1^2+c*x1-15.", preset: { mode: "fake" }, check: (s) => s.mode === "exact", doneText: "a=3, b=5, c=-9 with residuals = [0,0,...,0]!" },
      { prompt: "Mission 2: Click 'Fake Least-Squares Fit' to see non-zero residuals expose an impossible identity.", preset: { mode: "exact" }, check: (s) => s.mode === "fake", doneText: "Non-zero residuals prove no exact identity exists!" },
      { prompt: "Mission 3: Click 'Shifted List [5...14]' for rational identities with x > 4.", preset: { mode: "fake" }, check: (s) => s.mode === "shifted", doneText: "Shifting x1 avoids division by zero at x = 4!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Exact Identity", () => update({ mode: "exact" })));
      bar.appendChild(makeBtn("Fake Least-Squares Fit", () => update({ mode: "fake" })));
      bar.appendChild(makeBtn("Shifted List [5...14]", () => update({ mode: "shifted" })));
    },
    draw(svg, st) {
      if (st.mode === "exact") drawDesmosFrame(svg, ["x1 = [1...10]", "(a*x1 + 3)(2*x1 - b) ~ 6*x1^2 + c*x1 - 15", "LHS(x1) - RHS(x1) = [0, 0, 0, 0, ...]"], "EXACT FIT: a = 3, b = 5, c = -9 (R² = 1)", true);
      else if (st.mode === "fake") drawDesmosFrame(svg, ["x1 = [1...10]", "(a*x1 + 3)(2*x1 - b) ~ 6*x1^2 + 5*x1 + 7", "LHS(x1) - RHS(x1) = [1.4, -0.8, 2.1, ...]"], "WARNING: Non-zero residuals -> FAKE least-squares fit!", false);
      else drawDesmosFrame(svg, ["x1 = [5...14]   (domain x > 4)", "(a*x1 + b)/(x1 - 4) ~ 3 + 10/(x1 - 4)", "LHS(x1) - RHS(x1) = [0, 0, 0, ...]"], "EXACT FIT: a = 3, b = -2 (Safe domain list!)", true);
    },
    takeaway: () => "Hack H7: Always verify `LHS(x1) - RHS(x1) = [0, 0, ...]` after a list-identity regression."
  });

  // 10) U3.M2 — Extraneous Root Detector (Algebra vs. Desmos)
  registerInteractiveLab("U3.M2", {
    skillId: "U3.S4",
    title: "Extraneous Root Detector (Algebra vs. Desmos)",
    initialState: { root: -2 },
    missions: [
      { prompt: "Mission 1: Test x = -2 in sqrt(x + 6) = x to catch the extraneous root.", preset: { root: 3 }, check: (s) => s.root === -2, doneText: "sqrt(4) = +2 != -2 -> EXTRANEOUS!" },
      { prompt: "Mission 2: Test x = 3 to confirm the sole valid solution.", preset: { root: -2 }, check: (s) => s.root === 3, doneText: "sqrt(9) = 3 -> VALID!" },
      { prompt: "Mission 3: Click 'Desmos View' to see only 1 curve intersection.", preset: { root: 3 }, check: (s) => s.root === 99, doneText: "Desmos automatically rejects extraneous roots!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Check x = -2", () => update({ root: -2 })));
      bar.appendChild(makeBtn("Check x = 3", () => update({ root: 3 })));
      bar.appendChild(makeBtn("Desmos View", () => update({ root: 99 })));
    },
    draw(svg, st) {
      if (st.root === -2) drawDesmosFrame(svg, ["Equation: sqrt(x + 6) = x", "Plug in x = -2: sqrt(-2 + 6) = sqrt(4) = +2 != -2"], "EXTRANEOUS ROOT! Principal square root is never negative.", false);
      else if (st.root === 3) drawDesmosFrame(svg, ["Equation: sqrt(x + 6) = x", "Plug in x = 3: sqrt(3 + 6) = sqrt(9) = 3 (Match!)"], "VALID SOLUTION: x = 3", true);
      else drawDesmosFrame(svg, ["y = sqrt(x + 6)", "y = x"], "Graphs intersect ONCE at (3, 3) -> x = 3 only!", true);
    },
    takeaway: () => "Squaring both sides can introduce negative-RHS ghosts. Always plug back in OR confirm intersections in Desmos."
  });

  // 11) U4.M1 — Discriminant & Slider Tangency Slicer (Offline Sim)
  registerInteractiveLab("U4.M1", {
    skillId: "U4.S4",
    title: "Discriminant & Slider Tangency Slicer",
    initialState: { k: 10 },
    missions: [
      { prompt: "Mission 1: Set k = 18 in 2x^2 - 12x + k = 0 to hit exact tangency (Δ = 0).", preset: { k: 10 }, check: (s) => s.k === 18, doneText: "Δ = 144 - 8(18) = 0 -> Exactly 1 real solution!" },
      { prompt: "Mission 2: Set k = 20 to push Δ < 0 (No real solutions).", preset: { k: 18 }, check: (s) => s.k === 20, doneText: "Δ = -16 < 0 -> Parabola floats above x-axis (0 roots)!" },
      { prompt: "Mission 3: Set k = 10 to see Δ > 0 (2 real solutions).", preset: { k: 20 }, check: (s) => s.k === 10, doneText: "Δ = 64 > 0 -> 2 distinct x-intercepts!" }
    ],
    buildControls(bar, st, update) {
      [10, 16, 18, 20].forEach((k) => bar.appendChild(makeBtn(`k = ${k}`, () => update({ k }))));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("k", st.k, 0, 30, 1, (v) => update({ k: v })));
    },
    draw(svg, st) {
      const disc = 144 - 8 * st.k;
      const cnt = disc > 0 ? "2 Real Solutions (2 gray x-intercepts)" : disc === 0 ? "1 Real Solution (Tangent at vertex)" : "0 Real Solutions (No x-intercepts)";
      drawDesmosFrame(svg, [`y = 2x^2 - 12x + ${st.k}`, `Discriminant Δ = (-12)^2 - 4(2)(${st.k}) = ${disc}`], cnt, disc >= 0);
    },
    takeaway: (st) => `For $2x^2 - 12x + ${st.k} = 0$, $\\Delta = ${144 - 8 * st.k}$. Tangency occurs at $\\Delta = 0 \\implies k = 18$.`
  });

  // 12) U4.M2 — Desmos Auto-Regression & Quadratic Table Builder (Offline Sim)
  registerInteractiveLab("U4.M2", {
    skillId: "U4.S6",
    title: "Desmos Auto-Regression & Quadratic Table Builder",
    initialState: { form: "std" },
    missions: [
      { prompt: "Mission 1: Click 'Standard Regression' to fit y1 ~ a*x1^2 + b*x1 + c.", preset: { form: "vertex" }, check: (s) => s.form === "std", doneText: "a = 2, b = -4, c = 5 (R² = 1)!" },
      { prompt: "Mission 2: Click 'Vertex Regression' to read vertex (h, k) directly.", preset: { form: "std" }, check: (s) => s.form === "vertex", doneText: "Vertex (1, 3) read directly from regression!" },
      { prompt: "Mission 3: Click 'Evaluate f(4)' to predict a new output.", preset: { form: "vertex" }, check: (s) => s.form === "eval", doneText: "f(4) = 2(16) - 16 + 5 = 21!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Standard Regression", () => update({ form: "std" })));
      bar.appendChild(makeBtn("Vertex Regression", () => update({ form: "vertex" })));
      bar.appendChild(makeBtn("Evaluate f(4)", () => update({ form: "eval" })));
    },
    draw(svg, st) {
      if (st.form === "std") drawDesmosFrame(svg, ["Table: (0, 5), (1, 3), (2, 5)", "y1 ~ a*x1^2 + b*x1 + c"], "a = 2, b = -4, c = 5  |  a + b + c = 3  |  R² = 1", true);
      else if (st.form === "vertex") drawDesmosFrame(svg, ["Table: (0, 5), (1, 3), (2, 5)", "y1 ~ a*(x1 - h)^2 + k"], "a = 2, h = 1, k = 3 -> Vertex (1, 3)", true);
      else drawDesmosFrame(svg, ["f(x) = 2x^2 - 4x + 5", "f(4) = 2(4)^2 - 4(4) + 5"], "Output: f(4) = 21", true);
    },
    takeaway: () => "Hack H5: Enter 3 table points (`Ctrl+Alt+T`) and regress in Standard OR Vertex form depending on what the question asks."
  });

  // 13) U5.M1 — Function Shift & Reflection Comparator
  registerInteractiveLab("U5.M1", {
    skillId: "U5.S2",
    title: "Function Shift & Reflection Comparator",
    initialState: { h: 3, k: -2, reflect: false },
    missions: [
      { prompt: "Mission 1: Set h = 3 (inside x - 3) to see point (2, 5) move RIGHT to (5, 5).", preset: { h: 0, k: 0, reflect: false }, check: (s) => s.h === 3, doneText: "f(x - 3) shifts RIGHT by 3!" },
      { prompt: "Mission 2: Set k = -2 to shift DOWN by 2.", preset: { h: 3, k: 0, reflect: false }, check: (s) => s.k === -2, doneText: "Point moves from (5, 5) to (5, 3)!" },
      { prompt: "Mission 3: Toggle '-f(x)' to reflect across the x-axis.", preset: { h: 0, k: 0, reflect: false }, check: (s) => s.reflect === true, doneText: "y-coordinate flips sign: (2, 5) -> (2, -5)!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("x - 3 (Right 3)", () => update({ h: 3 })));
      bar.appendChild(makeBtn("x + 3 (Left 3)", () => update({ h: -3 })));
      bar.appendChild(makeBtn("Down 2 (-2)", () => update({ k: -2 })));
      bar.appendChild(makeBtn("Toggle -f(x)", () => update({ reflect: !st.reflect })));
    },
    draw(svg, st) {
      const nx = 2 + st.h;
      const ny = (st.reflect ? -5 : 5) + st.k;
      const expr = `${st.reflect ? "-" : ""}f(x ${st.h >= 0 ? "-" : "+"} ${Math.abs(st.h)}) ${st.k >= 0 ? "+" : "-"} ${Math.abs(st.k)}`;
      drawDesmosFrame(svg, [`Reference point on f(x): (2, 5)`, `Transformed rule: g(x) = ${expr}`], `New Image Point: (${nx}, ${ny})`, true);
    },
    takeaway: (st) => `Inside $f(x - h)$ shifts horizontally by $+h$; outside $+k$ shifts vertically by $+k$.`
  });

  // 14) U5.M2 — Exponential Period Rewriter (t/n vs. nt)
  registerInteractiveLab("U5.M2", {
    skillId: "U5.S4",
    title: "Exponential Period Rewriter (t/n vs. nt)",
    initialState: { n: 2 },
    missions: [
      { prompt: "Mission 1: Inspect n = 2 in 100(1.44)^(t/2) -> equivalent 1-year base is 1.20 (+20%/yr).", preset: { n: 1 }, check: (s) => s.n === 2, doneText: "(1.44)^(1/2) = 1.20 -> +20% per year!" },
      { prompt: "Mission 2: Set n = 3 to see cube-root annualization.", preset: { n: 2 }, check: (s) => s.n === 3, doneText: "Base per 1 unit = (1.44)^(1/3) ≈ 1.129." },
      { prompt: "Mission 3: Reset to n = 1 to compare direct annual compounding.", preset: { n: 3 }, check: (s) => s.n === 1, doneText: "n = 1 means +44% every single year." }
    ],
    buildControls(bar, st, update) {
      [1, 2, 3].forEach((n) => bar.appendChild(makeBtn(`Period n = ${n}`, () => update({ n }))));
    },
    draw(svg, st) {
      const b1 = Math.pow(1.44, 1 / st.n);
      const pct = ((b1 - 1) * 100).toFixed(1);
      drawDesmosFrame(svg, [
        `Model: P(t) = 100(1.44)^(t/${st.n})`,
        `1-Unit Equivalent: 100(${b1.toFixed(3)})^t  |  P(0)=100, P(${st.n})=144`
      ], `Equivalent 1-unit growth rate: +${pct}% per unit`, true);
    },
    takeaway: (st) => `Rewrite $b^{t/${st.n}} = (b^{1/${st.n}})^t$ to read the 1-unit percent change directly.`
  });

  // 15) U6.M1 — Successive Percent Multiplier & Plug-In-100 Bar
  registerInteractiveLab("U6.M1", {
    skillId: "U6.S4",
    title: "Successive Percent Multiplier & Plug-In-100 Bar",
    initialState: { up: 25, down: 20 },
    missions: [
      { prompt: "Mission 1: Test +25% then -20% starting at 100.", preset: { up: 20, down: 20 }, check: (s) => s.up === 25 && s.down === 20, doneText: "100 -> 125 -> 100 (0% net change, NOT +5%)!" },
      { prompt: "Mission 2: Test +20% then -20% to bust the 'cancels out' myth.", preset: { up: 25, down: 20 }, check: (s) => s.up === 20 && s.down === 20, doneText: "100 -> 120 -> 96 (-4% net loss)!" },
      { prompt: "Mission 3: Test +50% then -40%.", preset: { up: 20, down: 20 }, check: (s) => s.up === 50 && s.down === 40, doneText: "100 -> 150 -> 90 (-10% net change)!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("+25% then -20%", () => update({ up: 25, down: 20 })));
      bar.appendChild(makeBtn("+20% then -20%", () => update({ up: 20, down: 20 })));
      bar.appendChild(makeBtn("+50% then -40%", () => update({ up: 50, down: 40 })));
    },
    draw(svg, st) {
      const mid = 100 * (1 + st.up / 100);
      const end = mid * (1 - st.down / 100);
      const net = Number((end - 100).toFixed(1));
      drawDesmosFrame(svg, [
        `Start = 100  ->  After +${st.up}% = ${mid.toFixed(1)}  ->  After -${st.down}% = ${end.toFixed(1)}`,
        `Chained Multiplier: ${(1 + st.up / 100).toFixed(2)} × ${(1 - st.down / 100).toFixed(2)} = ${(end / 100).toFixed(2)}`
      ], `Net Change: ${net >= 0 ? "+" : ""}${net}% (Never add/subtract percents!)`, true);
    },
    takeaway: (st) => `Anchoring at $100$ makes successive multipliers $(1 + ${st.up / 100})(1 - ${st.down / 100})$ effortless.`
  });

  // 16) U7.M1 — Desmos repeat(V, F), Mean-Tilde & Outlier Live Lab (Offline Sim)
  registerInteractiveLab("U7.M1", {
    skillId: "U7.S1",
    title: "Desmos repeat(V, F), Mean-Tilde & Outlier Live Lab",
    initialState: { outlier: 18 },
    missions: [
      { prompt: "Mission 1: Inspect the balanced set [12, 14, 15, 16, 18] (Mean = 15, Median = 15).", preset: { outlier: 58 }, check: (s) => s.outlier === 18, doneText: "Balanced set: Mean = 15, Median = 15." },
      { prompt: "Mission 2: Pull the top value to 58 to watch Mean jump while Median stays frozen at 15!", preset: { outlier: 18 }, check: (s) => s.outlier === 58, doneText: "Mean jumped to 23, while Median stayed 15!" },
      { prompt: "Mission 3: Pull the top value to 108 to verify median resistance.", preset: { outlier: 58 }, check: (s) => s.outlier === 108, doneText: "Median is STILL 15!" }
    ],
    buildControls(bar, st, update) {
      [18, 58, 108].forEach((v) => bar.appendChild(makeBtn(`Max = ${v}`, () => update({ outlier: v }))));
    },
    draw(svg, st) {
      const arr = [12, 14, 15, 16, st.outlier];
      const mean = (arr.reduce((a, b) => a + b, 0) / 5).toFixed(1);
      drawDesmosFrame(svg, [
        `L = [${arr.join(", ")}]   |   D = repeat(V, F)`,
        `mean(L) = ${mean}   |   median(L) = 15   |   range = ${st.outlier - 12}`
      ], `Outlier pulls Mean (${mean}) & Range, while Median stays 15!`, true);
    },
    takeaway: (st) => `With max $= ${st.outlier}$, Mean $= ${((57 + st.outlier) / 5).toFixed(1)}$ while Median stays resistant at $15$.`
  });

  // 17) U7.M2 — Spread & Standard Deviation Visual Matcher
  registerInteractiveLab("U7.M2", {
    skillId: "U7.S2",
    title: "Spread & Standard Deviation Visual Matcher",
    initialState: { mode: "cluster", shift: 0 },
    missions: [
      { prompt: "Mission 1: Click 'Pushed to Extremes' to see SD jump even though Mean stays 50.", preset: { mode: "cluster", shift: 0 }, check: (s) => s.mode === "extreme", doneText: "More points far from the mean -> Higher SD!" },
      { prompt: "Mission 2: Click 'Shift All +10' to prove adding a constant leaves SD unchanged.", preset: { mode: "extreme", shift: 0 }, check: (s) => s.shift === 10, doneText: "Mean shifted +10, SD stayed identical!" },
      { prompt: "Mission 3: Compare back to 'Clustered Center'.", preset: { mode: "extreme", shift: 10 }, check: (s) => s.mode === "cluster", doneText: "Tighter cluster around the mean -> Smaller SD." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Clustered Center", () => update({ mode: "cluster" })));
      bar.appendChild(makeBtn("Pushed to Extremes", () => update({ mode: "extreme" })));
      bar.appendChild(makeBtn("Shift All +10", () => update({ shift: st.shift === 10 ? 0 : 10 })));
    },
    draw(svg, st) {
      const base = st.mode === "cluster" ? [40, 48, 50, 50, 52, 60] : [40, 40, 42, 58, 60, 60];
      const vals = base.map((v) => v + st.shift);
      const sd = st.mode === "cluster" ? "5.8" : "9.5";
      drawDesmosFrame(svg, [
        `Data: [${vals.join(", ")}]`,
        `Mean = ${50 + st.shift}   |   Range = 20   |   SD = ${sd}`
      ], st.shift ? `Shifted +10: Mean changed, SD stayed ${sd}!` : `Same Mean & Range, different SD (${sd})!`, true);
    },
    takeaway: () => "Standard deviation measures average distance from the mean. Adding $+k$ to every point never changes SD."
  });

  // 18) U8.M1 — Similar Right-Triangle Trig & Cofunction Swapper
  registerInteractiveLab("U8.M1", {
    skillId: "U8.S4",
    title: "Similar Right-Triangle Trig & Cofunction Swapper",
    initialState: { k: 1, angle: "R" },
    missions: [
      { prompt: "Mission 1: Scale the 3-4-5 triangle by k = 3 to prove sin(R) stays 3/5.", preset: { k: 1, angle: "R" }, check: (s) => s.k === 3, doneText: "9/15 reduces to 3/5 — trig ratios are scale-invariant!" },
      { prompt: "Mission 2: Swap active angle to S = 90° - R to see cos(S) = sin(R) = 3/5.", preset: { k: 3, angle: "R" }, check: (s) => s.angle === "S", doneText: "Opposite of R is Adjacent to S -> cos(S) = sin(R)!" },
      { prompt: "Mission 3: Scale by k = 2 while viewing angle S.", preset: { k: 3, angle: "S" }, check: (s) => s.k === 2 && s.angle === "S", doneText: "6/10 = 3/5 confirmed!" }
    ],
    buildControls(bar, st, update) {
      [1, 2, 3].forEach((k) => bar.appendChild(makeBtn(`Scale ×${k}`, () => update({ k }))));
      bar.appendChild(makeBtn("Angle R (sin R)", () => update({ angle: "R" })));
      bar.appendChild(makeBtn("Angle S (cos S)", () => update({ angle: "S" })));
    },
    draw(svg, st) {
      const a = 3 * st.k, b = 4 * st.k, c = 5 * st.k;
      const ratio = st.angle === "R" ? `sin(R) = Opp/Hyp = ${a}/${c} = 3/5` : `cos(S) = Adj/Hyp = ${a}/${c} = 3/5`;
      drawDesmosFrame(svg, [`Right Triangle Sides: ${a} - ${b} - ${c} (scale ×${st.k})`, ratio], "Cofunction Identity: sin(R) = cos(90° - R) = 3/5", true);
    },
    takeaway: (st) => `Scaling a right triangle by $${st.k}$ never changes trig ratios, and $\\sin R = \\cos(90^\\circ - R)$.`
  });

  // 19) U9.M1 — Desmos Circle Inspector: Expanded Form to Center & Radius (Offline Sim)
  registerInteractiveLab("U9.M1", {
    skillId: "U9.S1",
    title: "Desmos Circle Inspector: Expanded Form to Center & Radius",
    initialState: { step: 0 },
    missions: [
      { prompt: "Mission 1: Click 'Graph Implicit' to plot x^2 + y^2 - 6x + 8y = 11 verbatim.", preset: { step: 0 }, check: (s) => s.step === 1, doneText: "No completing the square needed to plot!" },
      { prompt: "Mission 2: Click 'midpoint(A, B)' to get center (3, -4).", preset: { step: 1 }, check: (s) => s.step === 2, doneText: "Center = (3, -4)!" },
      { prompt: "Mission 3: Click 'distance(A, B)/2' to get radius r = 6.", preset: { step: 2 }, check: (s) => s.step === 3, doneText: "Radius r = 6 (so r^2 = 36)!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("1. Graph Implicit", () => update({ step: 1 })));
      bar.appendChild(makeBtn("2. midpoint(A, B)", () => update({ step: 2 })));
      bar.appendChild(makeBtn("3. distance(A, B)/2", () => update({ step: 3 })));
    },
    draw(svg, st) {
      const views = [
        ["Equation: x^2 + y^2 - 6x + 8y = 11", "Click Step 1 to plot verbatim in Desmos."],
        ["x^2 + y^2 - 6x + 8y = 11", "Top dot A = (3, 2)  |  Bottom dot B = (3, -10)"],
        ["midpoint((3, 2), (3, -10))", "Center (h, k) = (3, -4)"],
        ["distance((3, 2), (3, -10)) / 2", "Radius r = 12 / 2 = 6  ->  (x - 3)^2 + (y + 4)^2 = 36"]
      ];
      drawDesmosFrame(svg, views[st.step], st.step === 3 ? "Center (3, -4), Radius r = 6 (Verified!)" : "Hack H11: Implicit Circle Probe", true);
    },
    takeaway: () => "Hack H11: Type expanded circles verbatim, click top/bottom extrema $A, B$, and run `midpoint(A,B)` & `distance(A,B)/2`."
  });

  // 20) U9.M2 — 2D/3D Scaling Multiplier Lab (k vs. k^2 vs. k^3)
  registerInteractiveLab("U9.M2", {
    skillId: "U9.S3",
    title: "2D/3D Scaling Multiplier Lab (k vs. k² vs. k³)",
    initialState: { k: 2, radiusOnly: false },
    missions: [
      { prompt: "Mission 1: Set k = 3 (All Dimensions) to see Volume multiply by 3^3 = 27.", preset: { k: 2, radiusOnly: false }, check: (s) => s.k === 3 && !s.radiusOnly, doneText: "All 3 dims ×3 -> Area ×9, Volume ×27!" },
      { prompt: "Mission 2: Toggle 'Radius Only (Cylinder)' with k = 3 to see Volume multiply by 3^2 = 9.", preset: { k: 3, radiusOnly: false }, check: (s) => s.k === 3 && s.radiusOnly, doneText: "In πr²h, only r is squared -> Volume ×9!" },
      { prompt: "Mission 3: Check k = 2 (All Dimensions) -> Volume ×8.", preset: { k: 3, radiusOnly: true }, check: (s) => s.k === 2 && !s.radiusOnly, doneText: "Doubling all dims multiplies volume by 2³ = 8." }
    ],
    buildControls(bar, st, update) {
      [2, 3, 4].forEach((k) => bar.appendChild(makeBtn(`k = ${k}`, () => update({ k }))));
      bar.appendChild(makeBtn("All Dimensions", () => update({ radiusOnly: false })));
      bar.appendChild(makeBtn("Radius Only (Cylinder)", () => update({ radiusOnly: true })));
    },
    draw(svg, st) {
      const volMult = st.radiusOnly ? st.k * st.k : st.k * st.k * st.k;
      const modeLbl = st.radiusOnly ? "Cylinder: Radius ×" + st.k + ", Height unchanged" : "Similar Solid: All 3 Dimensions ×" + st.k;
      drawDesmosFrame(svg, [
        modeLbl,
        `Length ×${st.k}   |   Area ×${st.k * st.k}   |   Volume ×${volMult}`
      ], `New Volume = ${volMult} × Original Volume`, true);
    },
    takeaway: (st) => st.radiusOnly
      ? `Scaling ONLY radius $r$ by $${st.k}$ in $V = \\pi r^2 h$ multiplies volume by $${st.k}^2 = ${st.k * st.k}$.`
      : `Scaling all 3 dimensions by $${st.k}$ multiplies area by $${st.k}^2 = ${st.k * st.k}$ and volume by $${st.k}^3 = ${st.k * st.k * st.k}$.`
  });

})(typeof window !== "undefined" ? window : globalThis);
