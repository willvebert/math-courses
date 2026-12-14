/**
 * Vebert Does Math — Digital SAT Math Interactive Micro-Labs & Custom Visual Renderers
 * File: courses/sat-math/widgets-course.js
 * 20 Guided Micro-Labs (U0.M1–U9.M2) + 6 Custom CSS-Tokenized SVG Visual Renderers.
 * Zero hardcoded hex colors (100% print-safe CSS custom properties for Light, Dark & Print).
 */
(function (root) {
  "use strict";

  const Widgets = root.Widgets;
  if (!Widgets) return;

  const svgEl = Widgets.svgEl;
  const makeBtn = (label, onClick, cls) => Widgets.makeBtn(label, onClick, cls || "btn btn-secondary btn-sm");
  const makeNumInput = Widgets.makeNumInput;
  const registerInteractiveLab = Widgets.registerInteractiveLab;

  // Helper: clip half-plane polygon (a*x + b*y <= c or >= c) against a rectangle [xMin,xMax] x [yMin,yMax]
  function clipHalfPlanePoly(xMin, yMin, xMax, yMax, m, b, isUpper, toSvgX, toSvgY) {
    // Sutherland-Hodgman clip of world rect against y >= m*x + b (isUpper) or y <= m*x + b
    const rect = [
      [xMin, yMin], [xMax, yMin], [xMax, yMax], [xMin, yMax]
    ];
    const inside = ([x, y]) => isUpper ? (y >= m * x + b - 1e-9) : (y <= m * x + b + 1e-9);
    const intersect = ([x1, y1], [x2, y2]) => {
      const f1 = y1 - (m * x1 + b);
      const f2 = y2 - (m * x2 + b);
      const t = f1 / (f1 - f2 || 1e-9);
      return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
    };
    const out = [];
    for (let i = 0; i < rect.length; i++) {
      const curr = rect[i];
      const prev = rect[(i + rect.length - 1) % rect.length];
      const currIn = inside(curr);
      const prevIn = inside(prev);
      if (currIn) {
        if (!prevIn) out.push(intersect(prev, curr));
        out.push(curr);
      } else if (prevIn) {
        out.push(intersect(prev, curr));
      }
    }
    return out.map(([x, y]) => `${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`).join(" ");
  }

  let clipIdCounter = 0;

  // =========================================================================
  // 1. SIX CUSTOM CSS-TOKENIZED VISUAL RENDERERS (`Widgets.registerVisual`)
  // =========================================================================

  // 1) sat-angle-tri: parallel lines, triangles, similarity, special right triangles
  Widgets.registerVisual("sat-angle-tri", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 380 195", role: "img", "aria-label": "SAT geometry angle and triangle figure" });
    if (d.kind === "parallel") {
      svg.appendChild(svgEl("line", { x1: 30, y1: 55, x2: 340, y2: 55, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 30, y1: 125, x2: 340, y2: 125, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      // Transversal from (255, 15) to (115, 162): intersects y=55 at x=217, y=125 at x=150
      svg.appendChild(svgEl("line", { x1: 255, y1: 15, x2: 115, y2: 162, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 346, y: 59, fill: "var(--text-muted)", "font-size": 12 }, "m"));
      svg.appendChild(svgEl("text", { x: 346, y: 129, fill: "var(--text-muted)", "font-size": 12 }, "n"));
      svg.appendChild(svgEl("text", { x: 260, y: 22, fill: "var(--svg-curve-primary)", "font-size": 12, "font-style": "italic" }, "t"));
      svg.appendChild(svgEl("text", { x: 226, y: 49, fill: "var(--svg-curve-primary)", "font-size": 13, "font-weight": "700" }, `${d.acute || 55}°`));
      if (d.askObtuse) {
        svg.appendChild(svgEl("text", { x: 116, y: 118, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "x°"));
      } else {
        svg.appendChild(svgEl("text", { x: 158, y: 118, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "x°"));
      }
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
        svg.appendChild(svgEl("text", { x: 60, y: 158, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "R"));
        svg.appendChild(svgEl("text", { x: 302, y: 36, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "S"));
        svg.appendChild(svgEl("text", { x: 302, y: 162, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "T"));
        if (d.adj !== undefined) svg.appendChild(svgEl("text", { x: 185, y: 170, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, String(d.adj)));
        if (d.opp !== undefined) svg.appendChild(svgEl("text", { x: 306, y: 100, fill: "var(--svg-curve-secondary)", "font-size": 12, "font-weight": "700" }, String(d.opp)));
        if (d.hyp !== undefined) svg.appendChild(svgEl("text", { x: 168, y: 86, fill: "var(--svg-curve-primary)", "font-size": 12, "font-weight": "700" }, String(d.hyp)));
      }
    } else {
      svg.appendChild(svgEl("polygon", { points: "65,148 245,148 150,42", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 245, y1: 148, x2: 335, y2: 148, stroke: "var(--svg-axis)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 96, y: 140, fill: "var(--text-primary)", "font-size": 12 }, `${d.a1 || 50}°`));
      svg.appendChild(svgEl("text", { x: 144, y: 74, fill: "var(--text-primary)", "font-size": 12 }, `${d.a2 || 60}°`));
      svg.appendChild(svgEl("text", { x: 268, y: 140, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "ext°"));
    }
    if (d.notToScale !== false) {
      svg.appendChild(svgEl("text", { x: 190, y: 188, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5, "font-style": "italic" }, "Note: Figure not drawn to scale."));
    }
    container.appendChild(svg);
  });

  // 2) sat-circle-geo: coordinate circle, central/inscribed angles, sectors
  Widgets.registerVisual("sat-circle-geo", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 340 195", role: "img", "aria-label": "SAT circle geometry diagram" });
    const cx = 170, cy = 92, r = 62;
    if (d.kind === "coord") {
      // Draw subtle coordinate axes
      svg.appendChild(svgEl("line", { x1: 45, y1: cy, x2: 295, y2: cy, stroke: "var(--svg-grid)", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 16, x2: cx, y2: 170, stroke: "var(--svg-grid)", "stroke-width": 1.2 }));
    }
    svg.appendChild(svgEl("circle", { cx, cy, r, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
    svg.appendChild(svgEl("circle", { cx, cy, r: 3.5, fill: "var(--text-primary)" }));
    if (d.kind === "inscribed") {
      const centralDeg = Math.max(20, Math.min(160, Number(d.central) || 80));
      const halfRad = ((centralDeg / 2) * Math.PI) / 180;
      const pA = [cx - r * Math.sin(halfRad), cy + r * Math.cos(halfRad)];
      const pB = [cx + r * Math.sin(halfRad), cy + r * Math.cos(halfRad)];
      const pC = [cx - 12, cy - Math.sqrt(Math.max(1, r * r - 144))];
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: pA[0], y2: pA[1], stroke: "var(--svg-curve-secondary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: pB[0], y2: pB[1], stroke: "var(--svg-curve-secondary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: pC[0], y1: pC[1], x2: pA[0], y2: pA[1], stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: pC[0], y1: pC[1], x2: pB[0], y2: pB[1], stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("text", { x: cx + 7, y: cy - 4, fill: "var(--text-primary)", "font-size": 11.5, "font-weight": "700" }, "O"));
      svg.appendChild(svgEl("text", { x: pA[0] - 14, y: pA[1] + 10, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "A"));
      svg.appendChild(svgEl("text", { x: pB[0] + 6, y: pB[1] + 10, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "B"));
      svg.appendChild(svgEl("text", { x: pC[0] + 6, y: pC[1] - 6, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "C"));
      svg.appendChild(svgEl("text", { x: cx, y: cy + 28, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 12, "font-weight": "700" }, `${centralDeg}°`));
      svg.appendChild(svgEl("text", { x: 170, y: 188, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5, "font-style": "italic" }, "Note: Figure not drawn to scale."));
    } else if (d.kind === "sector") {
      const deg = Number(d.theta) || 60;
      const ang = (deg * Math.PI) / 180;
      const largeArc = deg > 180 ? 1 : 0;
      const x2 = cx + r * Math.cos(-ang), y2 = cy + r * Math.sin(-ang);
      svg.appendChild(svgEl("path", {
        d: `M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`,
        fill: "var(--svg-curve-primary)", opacity: "0.2", stroke: "var(--svg-curve-primary)", "stroke-width": 1.8
      }));
      svg.appendChild(svgEl("text", { x: cx + 20, y: cy - 10, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, `${deg}°`));
      svg.appendChild(svgEl("text", { x: cx + 30, y: cy + 16, fill: "var(--text-muted)", "font-size": 12 }, `r = ${d.r || 6}`));
    } else {
      svg.appendChild(svgEl("circle", { cx, cy: cy - r, r: 4, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("circle", { cx, cy: cy + r, r: 4, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy - r, x2: cx, y2: cy + r, stroke: "var(--text-muted)", "stroke-dasharray": "4,3", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: cx + r, y2: cy, stroke: "var(--svg-curve-primary)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("text", { x: cx + 8, y: cy + 15, fill: "var(--text-primary)", "font-size": 11.5 }, `(${d.h ?? 0}, ${d.k ?? 0})`));
      svg.appendChild(svgEl("text", { x: cx + r / 2, y: cy - 6, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 11.5, "font-weight": "700" }, "r = ?"));
    }
    container.appendChild(svg);
  });

  // 3) sat-solid-3d: cylinder, cone, prism, sphere, pyramid (grayscale-safe)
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
    } else if (d.kind === "prism") {
      svg.appendChild(svgEl("rect", { x: 90, y: 64, width: 110, height: 82, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("polygon", { points: "90,64 128,34 238,34 200,64", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("polygon", { points: "200,64 238,34 238,116 200,146", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("text", { x: 145, y: 164, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, `ℓ = ${d.l || "ℓ"}`));
      svg.appendChild(svgEl("text", { x: 248, y: 80, fill: "var(--text-primary)", "font-size": 12 }, `h = ${d.h || "h"}`));
      svg.appendChild(svgEl("text", { x: 224, y: 140, fill: "var(--text-muted)", "font-size": 12 }, `w = ${d.w || "w"}`));
    } else if (d.kind === "sphere") {
      svg.appendChild(svgEl("circle", { cx: 160, cy: 90, r: 62, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("ellipse", { cx: 160, cy: 90, rx: 62, ry: 18, fill: "none", stroke: "var(--svg-axis)", "stroke-dasharray": "4,3", "stroke-width": 1.4 }));
      svg.appendChild(svgEl("line", { x1: 160, y1: 90, x2: 222, y2: 90, stroke: "var(--svg-curve-secondary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("text", { x: 190, y: 82, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, `r = ${d.r || "r"}`));
    } else if (d.kind === "pyramid") {
      svg.appendChild(svgEl("polygon", { points: "95,144 205,144 235,118 125,118", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 1.8 }));
      [[95, 144], [205, 144], [235, 118]].forEach(([bx, by]) => {
        svg.appendChild(svgEl("line", { x1: 165, y1: 28, x2: bx, y2: by, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      });
      svg.appendChild(svgEl("line", { x1: 165, y1: 28, x2: 125, y2: 118, stroke: "var(--svg-curve-primary)", "stroke-dasharray": "4,3", "stroke-width": 1.4 }));
      svg.appendChild(svgEl("line", { x1: 165, y1: 28, x2: 165, y2: 131, stroke: "var(--svg-axis)", "stroke-dasharray": "4,3", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("text", { x: 173, y: 88, fill: "var(--text-primary)", "font-size": 12 }, `h = ${d.h || "h"}`));
    } else {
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

  // 4) sat-stats-plot: dotplot, boxplot, scatter (data-driven & auto-scaled)
  Widgets.registerVisual("sat-stats-plot", (data, container) => {
    container.textContent = "";
    const d = data || {};
    if (d.kind === "boxplot" && Array.isArray(d.sets) && d.sets.length > 0) {
      const h = Math.max(165, 55 + d.sets.length * 54);
      const svg = svgEl("svg", { viewBox: `0 0 420 ${h}`, role: "img", "aria-label": "SAT box plot" });
      const allNums = d.sets.flatMap((s) => [s.min, s.max]).filter(Number.isFinite);
      const lo = (allNums.length ? Math.min(...allNums) : 0) - 2;
      const hi = (allNums.length ? Math.max(...allNums) : 10) + 2;
      const sx = (v) => 65 + ((v - lo) / (hi - lo || 1)) * 320;
      d.sets.forEach((s, idx) => {
        const y = 38 + idx * 52;
        svg.appendChild(svgEl("text", { x: 12, y: y + 4, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, s.label || `Set ${idx + 1}`));
        svg.appendChild(svgEl("line", { x1: sx(s.min), y1: y, x2: sx(s.max), y2: y, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        svg.appendChild(svgEl("line", { x1: sx(s.min), y1: y - 7, x2: sx(s.min), y2: y + 7, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        svg.appendChild(svgEl("line", { x1: sx(s.max), y1: y - 7, x2: sx(s.max), y2: y + 7, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        svg.appendChild(svgEl("rect", { x: sx(s.q1), y: y - 14, width: Math.max(4, sx(s.q3) - sx(s.q1)), height: 28, fill: "var(--bg-card)", stroke: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)", "stroke-width": 2 }));
        svg.appendChild(svgEl("line", { x1: sx(s.med), y1: y - 14, x2: sx(s.med), y2: y + 14, stroke: "var(--svg-error)", "stroke-width": 2.4 }));
      });
      const axisY = h - 24;
      svg.appendChild(svgEl("line", { x1: 60, y1: axisY, x2: 390, y2: axisY, stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
      for (let t = 0; t <= 4; t++) {
        const val = lo + (t / 4) * (hi - lo);
        const tx = sx(val);
        svg.appendChild(svgEl("line", { x1: tx, y1: axisY - 4, x2: tx, y2: axisY + 4, stroke: "var(--svg-axis)", "stroke-width": 1.2 }));
        svg.appendChild(svgEl("text", { x: tx, y: axisY + 16, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5 }, String(Math.round(val))));
      }
      container.appendChild(svg);
      return;
    }

    const svg = svgEl("svg", { viewBox: "0 0 420 175", role: "img", "aria-label": "SAT statistics plot" });
    if (d.kind === "scatter") {
      const pts = Array.isArray(d.points) && d.points.length > 0 ? d.points : [[1, 8], [3, 14], [5, 22], [9, 34]];
      const m = Number.isFinite(Number(d.m)) ? Number(d.m) : 3;
      const b = Number.isFinite(Number(d.b)) ? Number(d.b) : 5;
      const xs = pts.map((p) => p[0]);
      const xMin = Math.min(0, ...xs);
      const xMax = Math.max(10, ...xs) + 1;
      const ys = pts.map((p) => p[1]).concat([m * xMin + b, m * xMax + b]);
      const yMin = Math.min(0, ...ys) - 2;
      const yMax = Math.max(...ys) + 4;
      const sx = (x) => 48 + ((x - xMin) / (xMax - xMin || 1)) * 340;
      const sy = (y) => 145 - ((y - yMin) / (yMax - yMin || 1)) * 122;

      svg.appendChild(svgEl("line", { x1: 48, y1: 145, x2: 392, y2: 145, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: 48, y1: 18, x2: 48, y2: 145, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      // Line of best fit
      svg.appendChild(svgEl("line", {
        x1: sx(xMin), y1: sy(m * xMin + b),
        x2: sx(xMax), y2: sy(m * xMax + b),
        stroke: "var(--svg-curve-primary)", "stroke-width": 2.2
      }));
      // Points + residual vertical dashed connectors
      pts.forEach(([px, py]) => {
        const predY = m * px + b;
        svg.appendChild(svgEl("line", {
          x1: sx(px), y1: sy(py), x2: sx(px), y2: sy(predY),
          stroke: "var(--svg-error)", "stroke-dasharray": "3,2", "stroke-width": 1.2
        }));
        svg.appendChild(svgEl("circle", { cx: sx(px), cy: sy(py), r: 4.5, fill: "var(--svg-curve-secondary)" }));
      });
      svg.appendChild(svgEl("text", { x: 220, y: 167, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5 }, `x (${Math.round(xMin)} to ${Math.round(xMax)})`));
    } else {
      const vals = Array.isArray(d.values) && d.values.length ? d.values : [12, 14, 15, 15, 16, 18];
      const lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
      const sx = (v) => 45 + ((v - lo) / (hi - lo || 1)) * 330;
      const counts = new Map();
      vals.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      const maxFreq = Math.max(1, ...counts.values());
      const stepY = Math.min(16, Math.floor(108 / maxFreq));
      const dotR = Math.max(3, Math.min(5, Math.floor(stepY / 2) - 1));
      svg.appendChild(svgEl("line", { x1: 35, y1: 135, x2: 385, y2: 135, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      const drawn = new Map();
      let lastLabelX = -999;
      vals.slice().sort((a, b) => a - b).forEach((v) => {
        const c = (drawn.get(v) || 0) + 1;
        drawn.set(v, c);
        const px = sx(v);
        svg.appendChild(svgEl("circle", { cx: px, cy: 135 - c * stepY, r: dotR, fill: "var(--svg-curve-primary)" }));
        if (c === 1 && px - lastLabelX >= 18) {
          lastLabelX = px;
          svg.appendChild(svgEl("text", { x: px, y: 154, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 11 }, String(v)));
        }
      });
    }
    container.appendChild(svg);
  });

  // 5) sat-ineq-region: clipped convex half-plane shading & dashed/solid boundary lines
  Widgets.registerVisual("sat-ineq-region", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 320 200", role: "img", "aria-label": "Linear inequality shaded region" });
    const left = 28, right = 292, top = 12, bottom = 188;
    const cx = 160, cy = 100, scale = 16;
    const xMin = (left - cx) / scale, xMax = (right - cx) / scale;
    const yMin = (cy - bottom) / scale, yMax = (cy - top) / scale;
    const toSvgX = (x) => cx + x * scale;
    const toSvgY = (y) => cy - y * scale;

    const cid = `sat-ineq-clip-${++clipIdCounter}`;
    const defs = svgEl("defs");
    const cp = svgEl("clipPath", { id: cid });
    cp.appendChild(svgEl("rect", { x: left, y: top, width: right - left, height: bottom - top }));
    defs.appendChild(cp);
    svg.appendChild(defs);

    const plotG = svgEl("g", { "clip-path": `url(#${cid})` });
    for (let i = -8; i <= 8; i++) {
      plotG.appendChild(svgEl("line", { x1: toSvgX(i), y1: top, x2: toSvgX(i), y2: bottom, stroke: "var(--svg-grid)", "stroke-width": 0.8 }));
      plotG.appendChild(svgEl("line", { x1: left, y1: toSvgY(i), x2: right, y2: toSvgY(i), stroke: "var(--svg-grid)", "stroke-width": 0.8 }));
    }
    plotG.appendChild(svgEl("line", { x1: left, y1: cy, x2: right, y2: cy, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
    plotG.appendChild(svgEl("line", { x1: cx, y1: top, x2: cx, y2: bottom, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));

    const lines = Array.isArray(d.lines) ? d.lines : [{ m: 1, b: 1, op: ">" }];
    lines.forEach((ln, idx) => {
      const m = Number(ln.m) || 0;
      const b = Number(ln.b) || 0;
      const isDashed = ln.op === ">" || ln.op === "<";
      const isUpper = ln.op === ">" || ln.op === ">=";
      const polyPts = clipHalfPlanePoly(xMin, yMin, xMax, yMax, m, b, isUpper, toSvgX, toSvgY);
      if (polyPts) {
        plotG.appendChild(svgEl("polygon", {
          points: polyPts,
          fill: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)",
          opacity: "0.18"
        }));
      }
      plotG.appendChild(svgEl("line", {
        x1: toSvgX(xMin), y1: toSvgY(m * xMin + b),
        x2: toSvgX(xMax), y2: toSvgY(m * xMax + b),
        stroke: idx === 0 ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)",
        "stroke-width": 2.2,
        "stroke-dasharray": isDashed ? "6,4" : null
      }));
    });
    svg.appendChild(plotG);
    svg.appendChild(svgEl("rect", { x: left, y: top, width: right - left, height: bottom - top, fill: "none", stroke: "var(--border-subtle)", "stroke-width": 1 }));
    container.appendChild(svg);
  });

  // 6) sat-ref-card: Official Digital SAT Math Reference Sheet (100% CSS-tokenized)
  Widgets.registerVisual("sat-ref-card", (data, container) => {
    container.textContent = "";
    const wrap = document.createElement("div");
    wrap.className = "card-subtle stack-xs";
    const head = document.createElement("div");
    head.className = "eyebrow";
    head.textContent = "Official Digital SAT Math Reference Sheet (Provided in Bluebook)";
    wrap.appendChild(head);

    const svg = svgEl("svg", { viewBox: "0 0 640 252", role: "img", "aria-label": "Official Digital SAT Math Reference Sheet formulas" });
    const cards = [
      { x: 10, y: 10, w: 120, h: 92, title: "Circle", f1: "A = πr²", f2: "C = 2πr" },
      { x: 136, y: 10, w: 120, h: 92, title: "Rectangle", f1: "A = ℓw", f2: "" },
      { x: 262, y: 10, w: 120, h: 92, title: "Triangle", f1: "A = ½bh", f2: "c² = a² + b²" },
      { x: 388, y: 10, w: 120, h: 92, title: "30°-60°-90°", f1: "x, x√3, 2x", f2: "" },
      { x: 514, y: 10, w: 116, h: 92, title: "45°-45°-90°", f1: "s, s, s√2", f2: "" },
      { x: 10, y: 108, w: 120, h: 80, title: "Rect. Prism", f1: "V = ℓwh", f2: "" },
      { x: 136, y: 108, w: 120, h: 80, title: "Cylinder", f1: "V = πr²h", f2: "" },
      { x: 262, y: 108, w: 120, h: 80, title: "Sphere", f1: "V = 4/3 πr³", f2: "" },
      { x: 388, y: 108, w: 120, h: 80, title: "Cone", f1: "V = 1/3 πr²h", f2: "" },
      { x: 514, y: 108, w: 116, h: 80, title: "Pyramid", f1: "V = 1/3 ℓwh", f2: "" }
    ];
    cards.forEach((c) => {
      svg.appendChild(svgEl("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 6, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 22, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 11.5, "font-weight": "700" }, c.title));
      svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 46, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12.5, "font-weight": "600" }, c.f1));
      if (c.f2) {
        svg.appendChild(svgEl("text", { x: c.x + c.w / 2, y: c.y + 68, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 11.5 }, c.f2));
      }
    });
    svg.appendChild(svgEl("text", { x: 320, y: 214, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 11.5 }, "Circle = 360° = 2π radians  ·  Triangle interior angle sum = 180°"));
    svg.appendChild(svgEl("text", { x: 320, y: 234, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 11 }, "Must Memorize: Slope, Quadratic Formula, Vieta (-b/a, c/a), Discriminant, Circle Eq, SOHCAHTOA, 180(n-2)"));
    wrap.appendChild(svg);
    container.appendChild(wrap);
  });

  // Print-safe Desmos simulator helper (uses --svg-curve-primary & --svg-error)
  function drawDesmosFrame(svg, lines, readout, accentOk = true) {
    svg.appendChild(svgEl("rect", { x: 24, y: 18, width: 592, height: 204, rx: 10, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.6 }));
    svg.appendChild(svgEl("text", { x: 42, y: 42, fill: "var(--text-muted)", "font-size": 11, "font-weight": "700" }, "OFFLINE BLUEBOOK DESMOS SIMULATOR"));
    lines.forEach((ln, idx) => {
      svg.appendChild(svgEl("text", { x: 42, y: 74 + idx * 30, fill: "var(--text-primary)", "font-size": 13, "font-family": "monospace" }, `${idx + 1} |  ${ln}`));
    });
    svg.appendChild(svgEl("rect", { x: 42, y: 170, width: 556, height: 34, rx: 6, fill: "none", stroke: accentOk ? "var(--svg-curve-primary)" : "var(--svg-error)", "stroke-width": 1.8 }));
    svg.appendChild(svgEl("text", { x: 320, y: 192, "text-anchor": "middle", fill: accentOk ? "var(--svg-curve-primary)" : "var(--svg-error)", "font-size": 13, "font-weight": "700" }, readout));
  }

  // Shared mini-coordinate plane helper for interactive visual Micro-Labs (right half of 640x240)
  function drawSplitCoordLab(svg, leftLines, readout, accentOk, drawGraphFn) {
    svg.appendChild(svgEl("rect", { x: 16, y: 14, width: 608, height: 212, rx: 10, fill: "var(--bg-card)", stroke: "var(--border-subtle)", "stroke-width": 1.5 }));
    svg.appendChild(svgEl("line", { x1: 318, y1: 14, x2: 318, y2: 226, stroke: "var(--border-subtle)", "stroke-width": 1.4 }));
    leftLines.forEach((ln, i) => {
      svg.appendChild(svgEl("text", { x: 30, y: 44 + i * 28, fill: i === 0 ? "var(--svg-curve-primary)" : "var(--text-primary)", "font-size": i === 0 ? 12.5 : 12, "font-weight": i === 0 ? "700" : "500" }, ln));
    });
    svg.appendChild(svgEl("rect", { x: 28, y: 176, width: 276, height: 34, rx: 6, fill: "none", stroke: accentOk ? "var(--svg-curve-primary)" : "var(--svg-error)", "stroke-width": 1.6 }));
    svg.appendChild(svgEl("text", { x: 166, y: 197, "text-anchor": "middle", fill: accentOk ? "var(--svg-curve-primary)" : "var(--svg-error)", "font-size": 11.5, "font-weight": "700" }, readout));

    const cid = `sat-lab-clip-${++clipIdCounter}`;
    const defs = svgEl("defs");
    const cp = svgEl("clipPath", { id: cid });
    cp.appendChild(svgEl("rect", { x: 332, y: 24, width: 276, height: 192 }));
    defs.appendChild(cp);
    svg.appendChild(defs);
    const g = svgEl("g", { "clip-path": `url(#${cid})` });
    drawGraphFn(g, { left: 332, top: 24, right: 608, bottom: 216, cx: 470, cy: 120 });
    svg.appendChild(g);
    svg.appendChild(svgEl("rect", { x: 332, y: 24, width: 276, height: 192, fill: "none", stroke: "var(--border-subtle)", "stroke-width": 1 }));
  }

  // =========================================================================
  // 2. ALL 20 GUIDED MICRO-LABS (`U0.M1` – `U9.M2`)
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

  // 2) U0.M2 — Desmos Core Hacks Lab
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

  // 3) U0.M3 — Desmos Tilde-Solve & Bracket-System Lab (exact x1 = 4800 math!)
  registerInteractiveLab("U0.M3", {
    skillId: "U0.S5",
    title: "Desmos Tilde-Solve & Bracket-System Lab (Offline Sim)",
    initialState: { hack: "list" },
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
      // Exact check: 3(4800 - 5)/5 + 7 = 3(959) + 7 = 2884; 2(4800) - 6716 = 9600 - 6716 = 2884!
      if (st.hack === "tilde") drawDesmosFrame(svg, ["3(x1 - 5)/5 + 7 ~ 2x1 - 6716 {x1 > 0}"], "Output: x1 = 4800 (LHS = RHS = 2884, zero zoom!)", true);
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
    buildCustom(body, st, update, registerSync) {
      const ni = makeNumInput("Test h (hrs)", st.hours, 1, 10, 1, (v) => update({ hours: Math.max(1, v) }));
      body.appendChild(ni);
      registerSync((s) => ni.syncValue(s.hours));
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

  // 5) U1.M1 — Axis-Scale Trap & Perpendicular Flip Lab (VISUAL GRAPH!)
  registerInteractiveLab("U1.M1", {
    skillId: "U1.S2",
    title: "Axis-Scale Trap & Perpendicular Flip Lab",
    initialState: { xStep: 1, yStep: 1, perp: false },
    missions: [
      { prompt: "Mission 1: Set x-scale to 5 to see why 1 box up / 1 box right is NOT slope 1.", preset: { xStep: 1, yStep: 1, perp: false }, check: (s) => s.xStep === 5, doneText: "Actual slope = 1/5, not 1!" },
      { prompt: "Mission 2: Set y-scale to 2 while x-scale is 5.", preset: { xStep: 5, yStep: 1, perp: false }, check: (s) => s.yStep === 2, doneText: "Actual slope = 2/5." },
      { prompt: "Mission 3: Click 'Flip Perpendicular' to take the negative reciprocal.", preset: { xStep: 5, yStep: 2, perp: false }, check: (s) => s.perp === true, doneText: "Perpendicular slope = -5/2!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("x-scale = 1", () => update({ xStep: 1 })));
      bar.appendChild(makeBtn("x-scale = 5", () => update({ xStep: 5 })));
      bar.appendChild(makeBtn("y-scale = 1", () => update({ yStep: 1 })));
      bar.appendChild(makeBtn("y-scale = 2", () => update({ yStep: 2 })));
      bar.appendChild(makeBtn("Flip Perpendicular", () => update({ perp: !st.perp })));
    },
    draw(svg, st) {
      const slopeTxt = st.perp ? `-${st.xStep}/${st.yStep}` : `${st.yStep}/${st.xStep}`;
      drawSplitCoordLab(svg, [
        "AXIS-SCALE SLOPE INSPECTOR",
        `1 box right = +${st.xStep} in x`,
        `1 box up = +${st.yStep} in y`,
        st.perp ? `Perp slope = -${st.xStep}/${st.yStep}` : `Line slope = ${st.yStep}/${st.xStep}`
      ], `True Slope = ${slopeTxt}`, true, (g, box) => {
        const ox = box.left + 44, oy = box.bottom - 34, cell = 38;
        for (let i = 0; i <= 5; i++) {
          g.appendChild(svgEl("line", { x1: ox + i * cell, y1: box.top + 8, x2: ox + i * cell, y2: oy, stroke: "var(--svg-grid)", "stroke-width": 1 }));
          if (i > 0) g.appendChild(svgEl("text", { x: ox + i * cell, y: oy + 14, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10 }, String(i * st.xStep)));
        }
        for (let j = 0; j <= 4; j++) {
          g.appendChild(svgEl("line", { x1: ox, y1: oy - j * cell, x2: box.right - 12, y2: oy - j * cell, stroke: "var(--svg-grid)", "stroke-width": 1 }));
          if (j > 0) g.appendChild(svgEl("text", { x: ox - 10, y: oy - j * cell + 4, "text-anchor": "end", fill: "var(--text-muted)", "font-size": 10 }, String(j * st.yStep)));
        }
        g.appendChild(svgEl("line", { x1: ox, y1: oy, x2: box.right - 10, y2: oy, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        g.appendChild(svgEl("line", { x1: ox, y1: box.top + 8, x2: ox, y2: oy, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
        // Original visual 1-box-up / 1-box-right diagonal line
        g.appendChild(svgEl("line", { x1: ox, y1: oy, x2: ox + 4 * cell, y2: oy - 4 * cell, stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
        g.appendChild(svgEl("circle", { cx: ox + 2 * cell, cy: oy - 2 * cell, r: 4, fill: "var(--svg-curve-primary)" }));
        g.appendChild(svgEl("text", { x: ox + 2 * cell + 8, y: oy - 2 * cell + 4, fill: "var(--text-primary)", "font-size": 10.5 }, `(${2 * st.xStep}, ${2 * st.yStep})`));
        if (st.perp) {
          g.appendChild(svgEl("line", { x1: ox + cell, y1: oy - 3 * cell, x2: ox + 3 * cell, y2: oy - cell, stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2, "stroke-dasharray": "5,3" }));
        }
      });
    },
    takeaway: (st) => `With $x$-step $= ${st.xStep}$ and $y$-step $= ${st.yStep}$, true slope is $${st.yStep}/${st.xStep}$ and perpendicular slope is $-${st.xStep}/${st.yStep}$.`
  });

  // 6) U1.M2 — Inequality Boundary & Point-Test Sandbox (VISUAL GRAPH!)
  registerInteractiveLab("U1.M2", {
    skillId: "U1.S5",
    title: "Inequality Boundary & Point-Test Sandbox",
    initialState: { op: ">", ptY: 5 },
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
      const rhs = 3;
      const ok = st.op === ">" ? st.ptY > rhs : st.op === ">=" ? st.ptY >= rhs : st.op === "<" ? st.ptY < rhs : st.ptY <= rhs;
      const isDashed = st.op === ">" || st.op === "<";
      const isUpper = st.op === ">" || st.op === ">=";
      drawSplitCoordLab(svg, [
        "INEQUALITY BOUNDARY SANDBOX",
        `Rule: y ${st.op} x + 2`,
        isDashed ? "Boundary: DASHED (excluded)" : "Boundary: SOLID (included)",
        `Test (1, ${st.ptY}): ${st.ptY} ${st.op} 3`
      ], ok ? "SOLUTION (Valid)" : "NOT A SOLUTION", ok, (g, box) => {
        const sc = 18;
        const sx = (x) => box.cx + x * sc, sy = (y) => box.cy + 26 - y * sc;
        const xMin = (box.left - box.cx) / sc, xMax = (box.right - box.cx) / sc;
        const yMin = (box.cy + 26 - box.bottom) / sc, yMax = (box.cy + 26 - box.top) / sc;
        for (let i = -7; i <= 7; i++) {
          g.appendChild(svgEl("line", { x1: sx(i), y1: box.top, x2: sx(i), y2: box.bottom, stroke: "var(--svg-grid)", "stroke-width": 0.7 }));
          g.appendChild(svgEl("line", { x1: box.left, y1: sy(i), x2: box.right, y2: sy(i), stroke: "var(--svg-grid)", "stroke-width": 0.7 }));
        }
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
        const pts = clipHalfPlanePoly(xMin, yMin, xMax, yMax, 1, 2, isUpper, sx, sy);
        if (pts) g.appendChild(svgEl("polygon", { points: pts, fill: "var(--svg-curve-primary)", opacity: "0.2" }));
        g.appendChild(svgEl("line", { x1: sx(xMin), y1: sy(xMin + 2), x2: sx(xMax), y2: sy(xMax + 2), stroke: "var(--svg-curve-primary)", "stroke-width": 2.2, "stroke-dasharray": isDashed ? "6,4" : null }));
        g.appendChild(svgEl("circle", { cx: sx(1), cy: sy(st.ptY), r: 5.5, fill: ok ? "var(--svg-curve-primary)" : "var(--svg-error)", stroke: "var(--bg-card)", "stroke-width": 1.5 }));
        g.appendChild(svgEl("text", { x: sx(1) + 9, y: sy(st.ptY) + 4, fill: "var(--text-primary)", "font-size": 11, "font-weight": "700" }, `(1, ${st.ptY})`));
      });
    },
    takeaway: (st) => `At $(1, ${st.ptY})$, $x + 2 = 3$. Dashed boundaries ($<, >$) strictly exclude points on the line.`
  });

  // 7) U2.M1 — Desmos Slider Sweep: 1 vs. 0 vs. Infinite Solutions (VISUAL GRAPH!)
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
    buildCustom(body, st, update, registerSync) {
      const ni = makeNumInput("Slider k", st.k, -10, 10, 1, (v) => update({ k: v }));
      body.appendChild(ni);
      registerSync((s) => ni.syncValue(s.k));
    },
    draw(svg, st) {
      const isParallel = st.k === 3 && st.c !== 24;
      const isInf = st.k === 3 && st.c === 24;
      const stateTxt = isInf ? "∞ SOLUTIONS (Coincident)" : isParallel ? "0 SOLUTIONS (Parallel)" : "1 UNIQUE SOLUTION";
      drawSplitCoordLab(svg, [
        "LINEAR SYSTEM SLIDER SWEEP",
        `L1: ${st.k}x + 4y = 12`,
        `L2: 6x + 8y = ${st.c}`,
        `Ratios: ${st.k}/6 vs 4/8 vs 12/${st.c}`
      ], stateTxt, !isParallel, (g, box) => {
        const sc = 16;
        const sx = (x) => box.cx + x * sc, sy = (y) => box.cy + 20 - y * sc;
        const xMin = -8, xMax = 8;
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        const y1 = (x) => (12 - st.k * x) / 4;
        const y2 = (x) => (st.c - 6 * x) / 8;
        g.appendChild(svgEl("line", { x1: sx(xMin), y1: sy(y1(xMin)), x2: sx(xMax), y2: sy(y1(xMax)), stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
        g.appendChild(svgEl("line", { x1: sx(xMin), y1: sy(y2(xMin)), x2: sx(xMax), y2: sy(y2(xMax)), stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2, "stroke-dasharray": isInf ? "6,4" : null }));
        if (!isParallel && !isInf) {
          const ix = (24 - st.c) / (2 * st.k - 6);
          const iy = y1(ix);
          if (Math.abs(ix) < 8 && Math.abs(iy) < 6) {
            g.appendChild(svgEl("circle", { cx: sx(ix), cy: sy(iy), r: 5, fill: "var(--svg-curve-primary)", stroke: "var(--bg-card)", "stroke-width": 1.5 }));
          }
        }
      });
    },
    takeaway: (st) => `Aligned ratios: $k/6 = 4/8 \\implies k = 3$. If $c = 24$, ratios all equal $1/2$ ($\\infty$ solutions); if $c \\neq 24$, no solution.`
  });

  // 8) U2.M2 — Feasible Region & Quadrant-Exclusion Explorer (VISUAL GRAPH!)
  registerInteractiveLab("U2.M2", {
    skillId: "U2.S4",
    title: "Feasible Region & Quadrant-Exclusion Explorer",
    initialState: { b: -2 },
    missions: [
      { prompt: "Mission 1: Set b = 2 for y >= 2x + 2 and y >= -x + 2 to exclude QIII & QIV.", preset: { b: -2 }, check: (s) => s.b === 2, doneText: "Both lines stay above y = 2 -> QIII & QIV excluded!" },
      { prompt: "Mission 2: Shift intercept to b = -2 to reopen Quadrant IV.", preset: { b: 2 }, check: (s) => s.b === -2, doneText: "Lowering b lets the overlap enter QIII & QIV." },
      { prompt: "Mission 3: Test b = 4 to push the feasible vertex higher into y > 0.", preset: { b: -2 }, check: (s) => s.b === 4, doneText: "Vertex (0, 4) keeps every solution in y >= 4 (no QIII or QIV)." }
    ],
    buildControls(bar, st, update) {
      [-2, 2, 4].forEach((b) => bar.appendChild(makeBtn(`b = ${b}`, () => update({ b }))));
    },
    draw(svg, st) {
      const excl = st.b >= 2 ? `QIII & QIV excluded (y >= ${st.b})` : "Enters all 4 quadrants";
      drawSplitCoordLab(svg, [
        "FEASIBLE REGION EXPLORER",
        `y >= 2x + ${st.b}`,
        `y >= -x + ${st.b}`,
        `Vertex: (0, ${st.b})`
      ], excl, st.b >= 2, (g, box) => {
        const sc = 15;
        const sx = (x) => box.cx + x * sc, sy = (y) => box.cy + 14 - y * sc;
        const xMin = (box.left - box.cx) / sc, xMax = (box.right - box.cx) / sc;
        const yMin = (box.cy + 14 - box.bottom) / sc, yMax = (box.cy + 14 - box.top) / sc;
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
        const p1 = clipHalfPlanePoly(xMin, yMin, xMax, yMax, 2, st.b, true, sx, sy);
        const p2 = clipHalfPlanePoly(xMin, yMin, xMax, yMax, -1, st.b, true, sx, sy);
        if (p1) g.appendChild(svgEl("polygon", { points: p1, fill: "var(--svg-curve-primary)", opacity: "0.16" }));
        if (p2) g.appendChild(svgEl("polygon", { points: p2, fill: "var(--svg-curve-secondary)", opacity: "0.16" }));
        g.appendChild(svgEl("line", { x1: sx(xMin), y1: sy(2 * xMin + st.b), x2: sx(xMax), y2: sy(2 * xMax + st.b), stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
        g.appendChild(svgEl("line", { x1: sx(xMin), y1: sy(-xMin + st.b), x2: sx(xMax), y2: sy(-xMax + st.b), stroke: "var(--svg-curve-secondary)", "stroke-width": 2 }));
        g.appendChild(svgEl("circle", { cx: sx(0), cy: sy(st.b), r: 4.5, fill: "var(--svg-curve-primary)" }));
      });
    },
    takeaway: (st) => `The feasible overlap of $y \\ge 2x + ${st.b}$ and $y \\ge -x + ${st.b}$ has minimum point $(0, ${st.b})$.`
  });

  // 9) U3.M1 — Desmos Identity List-Regression Lab
  registerInteractiveLab("U3.M1", {
    skillId: "U3.S2",
    title: "Desmos Identity List-Regression Lab (x1 = [1...10])",
    initialState: { mode: "fake" },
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

  // 10) U3.M2 — Extraneous Root Detector
  registerInteractiveLab("U3.M2", {
    skillId: "U3.S4",
    title: "Extraneous Root Detector (Algebra vs. Desmos)",
    initialState: { root: 3 },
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

  // 11) U4.M1 — Discriminant & Slider Tangency Slicer (VISUAL PARABOLA!)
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
    buildCustom(body, st, update, registerSync) {
      const ni = makeNumInput("k", st.k, 0, 30, 1, (v) => update({ k: v }));
      body.appendChild(ni);
      registerSync((s) => ni.syncValue(s.k));
    },
    draw(svg, st) {
      const disc = 144 - 8 * st.k;
      const cnt = disc > 0 ? "2 Real Roots (Δ > 0)" : disc === 0 ? "1 Real Root (Tangent, Δ = 0)" : "0 Real Roots (Δ < 0)";
      drawSplitCoordLab(svg, [
        "DISCRIMINANT PARABOLA SLICER",
        `y = 2x² - 12x + ${st.k}`,
        `Vertex: (3, ${st.k - 18})`,
        `Δ = 144 - 8(${st.k}) = ${disc}`
      ], cnt, disc >= 0, (g, box) => {
        const sx = (x) => box.left + 44 + x * 32;
        const sy = (y) => box.cy + 20 - y * 8;
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        let dPath = "";
        for (let x = -0.5; x <= 6.5; x += 0.15) {
          const y = 2 * x * x - 12 * x + st.k;
          dPath += (dPath ? " L " : "M ") + `${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
        }
        g.appendChild(svgEl("path", { d: dPath, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
        g.appendChild(svgEl("circle", { cx: sx(3), cy: sy(st.k - 18), r: 4.5, fill: "var(--svg-curve-secondary)" }));
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          const r1 = (12 - sq) / 4, r2 = (12 + sq) / 4;
          g.appendChild(svgEl("circle", { cx: sx(r1), cy: sy(0), r: 4.5, fill: "var(--svg-curve-primary)" }));
          if (disc > 0) g.appendChild(svgEl("circle", { cx: sx(r2), cy: sy(0), r: 4.5, fill: "var(--svg-curve-primary)" }));
        }
      });
    },
    takeaway: (st) => `For $2x^2 - 12x + ${st.k} = 0$, $\\Delta = ${144 - 8 * st.k}$. Tangency occurs at $\\Delta = 0 \\implies k = 18$.`
  });

  // 12) U4.M2 — Desmos Auto-Regression & Quadratic Table Builder
  registerInteractiveLab("U4.M2", {
    skillId: "U4.S6",
    title: "Desmos Auto-Regression & Quadratic Table Builder",
    initialState: { form: "vertex" },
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

  // 13) U5.M1 — Function Shift & Reflection Comparator (VISUAL GRAPH!)
  registerInteractiveLab("U5.M1", {
    skillId: "U5.S2",
    title: "Function Shift & Reflection Comparator",
    initialState: { h: 0, k: 0, reflect: false },
    missions: [
      { prompt: "Mission 1: Set h = 3 (inside x - 3) to see point (2, 5) move RIGHT to (5, 5).", preset: { h: 0, k: 0, reflect: false }, check: (s) => s.h === 3, doneText: "f(x - 3) shifts RIGHT by 3!" },
      { prompt: "Mission 2: Set k = -2 to shift DOWN by 2.", preset: { h: 3, k: 0, reflect: false }, check: (s) => s.k === -2, doneText: "Point moves from (5, 5) to (5, 3)!" },
      { prompt: "Mission 3: Toggle '-f(x)' to reflect across the x-axis.", preset: { h: 0, k: 0, reflect: false }, check: (s) => s.reflect === true, doneText: "y-coordinate flips sign: (2, 5) -> (2, -5)!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("h = 0", () => update({ h: 0 })));
      bar.appendChild(makeBtn("x - 3 (Right 3)", () => update({ h: 3 })));
      bar.appendChild(makeBtn("x + 3 (Left 3)", () => update({ h: -3 })));
      bar.appendChild(makeBtn("k = 0", () => update({ k: 0 })));
      bar.appendChild(makeBtn("Down 2 (-2)", () => update({ k: -2 })));
      bar.appendChild(makeBtn("Toggle -f(x)", () => update({ reflect: !st.reflect })));
    },
    draw(svg, st) {
      const nx = 2 + st.h;
      const ny = (st.reflect ? -5 : 5) + st.k;
      const expr = `${st.reflect ? "-" : ""}f(x ${st.h >= 0 ? "-" : "+"} ${Math.abs(st.h)}) ${st.k >= 0 ? "+" : "-"} ${Math.abs(st.k)}`;
      drawSplitCoordLab(svg, [
        "FUNCTION TRANSFORMATION",
        "Anchor on f(x): (2, 5)",
        `g(x) = ${expr}`,
        `Image: (${nx}, ${ny})`
      ], `(2, 5) -> (${nx}, ${ny})`, true, (g, box) => {
        const sc = 13;
        const sx = (x) => box.cx - 10 + x * sc, sy = (y) => box.cy - y * sc;
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        // Original dashed V-curve with peak at (2, 5)
        g.appendChild(svgEl("polyline", { points: `${sx(-3)},${sy(0)} ${sx(2)},${sy(5)} ${sx(7)},${sy(0)}`, fill: "none", stroke: "var(--text-muted)", "stroke-dasharray": "4,3", "stroke-width": 1.6 }));
        g.appendChild(svgEl("circle", { cx: sx(2), cy: sy(5), r: 4, fill: "var(--text-muted)" }));
        // Transformed curve
        const sign = st.reflect ? -1 : 1;
        g.appendChild(svgEl("polyline", { points: `${sx(-3 + st.h)},${sy(st.k)} ${sx(nx)},${sy(ny)} ${sx(7 + st.h)},${sy(st.k)}`, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
        g.appendChild(svgEl("circle", { cx: sx(nx), cy: sy(ny), r: 5, fill: "var(--svg-curve-primary)" }));
        g.appendChild(svgEl("text", { x: sx(nx) + 7, y: sy(ny) + (sign < 0 ? 12 : -6), fill: "var(--svg-curve-primary)", "font-size": 10.5, "font-weight": "700" }, `(${nx}, ${ny})`));
      });
    },
    takeaway: () => "Inside $f(x - h)$ shifts horizontally by $+h$; outside $+k$ shifts vertically by $+k$."
  });

  // 14) U5.M2 — Exponential Period Rewriter
  registerInteractiveLab("U5.M2", {
    skillId: "U5.S4",
    title: "Exponential Period Rewriter (t/n vs. nt)",
    initialState: { n: 1 },
    missions: [
      { prompt: "Mission 1: Set n = 2 in 100(1.44)^(t/2) -> equivalent 1-year base is 1.20 (+20%/yr).", preset: { n: 1 }, check: (s) => s.n === 2, doneText: "(1.44)^(1/2) = 1.20 -> +20% per year!" },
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
    initialState: { up: 20, down: 20 },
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
        `Start 100 -> +${st.up}% = ${mid.toFixed(1)} -> -${st.down}% = ${end.toFixed(1)}`,
        `Multiplier: ${(1 + st.up / 100).toFixed(2)} × ${(1 - st.down / 100).toFixed(2)} = ${(end / 100).toFixed(2)}`
      ], `Net Change: ${net >= 0 ? "+" : ""}${net}% (Never add/subtract percents!)`, true);
    },
    takeaway: (st) => `Anchoring at $100$ makes successive multipliers $(1 + ${st.up / 100})(1 - ${st.down / 100})$ effortless.`
  });

  // 16) U7.M1 — Desmos repeat(V, F), Mean-Tilde & Outlier Live Lab
  registerInteractiveLab("U7.M1", {
    skillId: "U7.S1",
    title: "Desmos repeat(V, F), Mean-Tilde & Outlier Live Lab",
    initialState: { outlier: 58 },
    missions: [
      { prompt: "Mission 1: Click 'Max = 18' to inspect the balanced set [12, 14, 15, 16, 18].", preset: { outlier: 58 }, check: (s) => s.outlier === 18, doneText: "Balanced set: Mean = 15, Median = 15." },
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

  // 17) U7.M2 — Spread & Standard Deviation Visual Matcher (VISUAL DOTPLOT + EXACT SD!)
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
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const ss = vals.reduce((acc, v) => acc + (v - mean) * (v - mean), 0);
      const popSd = Math.sqrt(ss / vals.length).toFixed(2);
      const sampSd = Math.sqrt(ss / (vals.length - 1)).toFixed(2);
      drawSplitCoordLab(svg, [
        "STANDARD DEVIATION SPREAD",
        `Mean = ${mean}  |  Range = 20`,
        `Pop SD (stdevp) = ${popSd}`,
        `Sample SD (stdev) = ${sampSd}`
      ], st.shift ? `Shifted +10: SD unchanged (${popSd})` : `Same Mean/Range, SD = ${popSd}`, true, (g, box) => {
        const sx = (v) => box.left + 20 + ((v - 36) / 38) * (box.right - box.left - 40);
        const axisY = box.bottom - 38;
        g.appendChild(svgEl("line", { x1: box.left + 12, y1: axisY, x2: box.right - 12, y2: axisY, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
        // Mean vertical dashed line
        g.appendChild(svgEl("line", { x1: sx(mean), y1: box.top + 20, x2: sx(mean), y2: axisY, stroke: "var(--svg-error)", "stroke-dasharray": "4,3", "stroke-width": 1.6 }));
        g.appendChild(svgEl("text", { x: sx(mean), y: box.top + 16, "text-anchor": "middle", fill: "var(--svg-error)", "font-size": 10.5, "font-weight": "700" }, `Mean = ${mean}`));
        const counts = new Map();
        vals.forEach((v) => {
          const c = (counts.get(v) || 0) + 1;
          counts.set(v, c);
          g.appendChild(svgEl("circle", { cx: sx(v), cy: axisY - c * 18, r: 6, fill: "var(--svg-curve-primary)" }));
        });
        [40, 50, 60, 70].forEach((tk) => {
          g.appendChild(svgEl("text", { x: sx(tk), y: axisY + 18, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5 }, String(tk)));
        });
      });
    },
    takeaway: () => "Standard deviation measures average distance from the mean. Adding $+k$ to every point never changes SD."
  });

  // 18) U8.M1 — Similar Right-Triangle Trig & Cofunction Swapper (VISUAL TRIANGLE!)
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
      const ratio = st.angle === "R" ? `sin(R) = ${a}/${c} = 3/5` : `cos(S) = ${a}/${c} = 3/5`;
      drawSplitCoordLab(svg, [
        "SIMILAR RIGHT-TRIANGLE TRIG",
        `Sides: ${a} - ${b} - ${c} (scale ×${st.k})`,
        `Active Angle: ${st.angle}`,
        ratio
      ], "sin(R) = cos(90° - R) = 3/5", true, (g, box) => {
        const w = 52 + st.k * 42;
        const h = w * 0.75;
        const x1 = box.left + 36, y1 = box.bottom - 28;
        const x2 = x1 + w, y2 = y1 - h;
        g.appendChild(svgEl("polygon", { points: `${x1},${y1} ${x2},${y1} ${x2},${y2}`, fill: "var(--svg-curve-primary)", "fill-opacity": "0.1", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
        g.appendChild(svgEl("rect", { x: x2 - 12, y: y1 - 12, width: 12, height: 12, fill: "none", stroke: "var(--svg-axis)", "stroke-width": 1.4 }));
        g.appendChild(svgEl("text", { x: x1 - 14, y: y1 + 4, fill: st.angle === "R" ? "var(--svg-error)" : "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "R"));
        g.appendChild(svgEl("text", { x: x2 + 6, y: y2 - 4, fill: st.angle === "S" ? "var(--svg-error)" : "var(--text-primary)", "font-size": 12, "font-weight": "700" }, "S"));
        g.appendChild(svgEl("text", { x: x2 + 8, y: (y1 + y2) / 2 + 4, fill: "var(--svg-curve-secondary)", "font-size": 12, "font-weight": "700" }, String(a)));
        g.appendChild(svgEl("text", { x: (x1 + x2) / 2, y: y1 + 16, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, String(b)));
        g.appendChild(svgEl("text", { x: (x1 + x2) / 2 - 14, y: (y1 + y2) / 2 - 6, fill: "var(--svg-curve-primary)", "font-size": 12, "font-weight": "700" }, String(c)));
      });
    },
    takeaway: (st) => `Scaling a right triangle by $${st.k}$ never changes trig ratios, and $\\sin R = \\cos(90^\\circ - R)$.`
  });

  // 19) U9.M1 — Desmos Circle Inspector (VISUAL CIRCLE!)
  registerInteractiveLab("U9.M1", {
    skillId: "U9.S1",
    title: "Desmos Circle Inspector: Expanded Form to Center & Radius",
    initialState: { step: 0 },
    missions: [
      { prompt: "Mission 1: Click '1. Graph Implicit' to plot x^2 + y^2 - 6x + 8y = 11 verbatim.", preset: { step: 0 }, check: (s) => s.step === 1, doneText: "No completing the square needed to plot!" },
      { prompt: "Mission 2: Click '2. Find Center' to average top (3, 2) & bottom (3, -10) -> (3, -4).", preset: { step: 1 }, check: (s) => s.step === 2, doneText: "Center = (3, -4)!" },
      { prompt: "Mission 3: Click '3. Find Radius' to compute (y_top - y_bot)/2 = 12/2 = 6.", preset: { step: 2 }, check: (s) => s.step === 3, doneText: "Radius r = 6 (so r^2 = 36)!" }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("1. Graph Implicit", () => update({ step: 1 })));
      bar.appendChild(makeBtn("2. Find Center", () => update({ step: 2 })));
      bar.appendChild(makeBtn("3. Find Radius", () => update({ step: 3 })));
    },
    draw(svg, st) {
      const views = [
        ["IMPLICIT CIRCLE PROBE", "x² + y² - 6x + 8y = 11", "Click Step 1 to plot verbatim."],
        ["STEP 1: EXTREMA DOTS", "Top A = (3, 2)", "Bottom B = (3, -10)"],
        ["STEP 2: CENTER (h, k)", "h = 3", "k = (2 + (-10)) / 2 = -4"],
        ["STEP 3: RADIUS r", "Diameter = 2 - (-10) = 12", "r = 12 / 2 = 6  (r² = 36)"]
      ];
      drawSplitCoordLab(svg, views[st.step], st.step === 3 ? "Center (3, -4), r = 6" : "Hack H11: Implicit Circle", true, (g, box) => {
        const sc = 9.5;
        const sx = (x) => box.cx - 20 + x * sc, sy = (y) => box.cy - 28 - y * sc;
        g.appendChild(svgEl("line", { x1: box.left, y1: sy(0), x2: box.right, y2: sy(0), stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        g.appendChild(svgEl("line", { x1: sx(0), y1: box.top, x2: sx(0), y2: box.bottom, stroke: "var(--svg-axis)", "stroke-width": 1.3 }));
        if (st.step >= 1) {
          g.appendChild(svgEl("circle", { cx: sx(3), cy: sy(-4), r: 6 * sc, fill: "var(--svg-curve-primary)", "fill-opacity": "0.1", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
          g.appendChild(svgEl("circle", { cx: sx(3), cy: sy(2), r: 4, fill: "var(--svg-curve-secondary)" }));
          g.appendChild(svgEl("circle", { cx: sx(3), cy: sy(-10), r: 4, fill: "var(--svg-curve-secondary)" }));
        }
        if (st.step >= 2) {
          g.appendChild(svgEl("circle", { cx: sx(3), cy: sy(-4), r: 4.5, fill: "var(--svg-error)" }));
          g.appendChild(svgEl("text", { x: sx(3) + 8, y: sy(-4) + 4, fill: "var(--text-primary)", "font-size": 10.5, "font-weight": "700" }, "(3, -4)"));
        }
        if (st.step >= 3) {
          g.appendChild(svgEl("line", { x1: sx(3), y1: sy(-4), x2: sx(3), y2: sy(2), stroke: "var(--svg-error)", "stroke-width": 2.2 }));
          g.appendChild(svgEl("text", { x: sx(3) + 8, y: sy(-1), fill: "var(--svg-error)", "font-size": 11, "font-weight": "700" }, "r = 6"));
        }
      });
    },
    takeaway: () => "Hack H11: Type expanded circles verbatim, click top/bottom extrema $(x, y_{\\text{top}})$ and $(x, y_{\\text{bot}})$, and compute center $k = (y_{\\text{top}}+y_{\\text{bot}})/2$ and $r = (y_{\\text{top}}-y_{\\text{bot}})/2$."
  });

  // 20) U9.M2 — 2D/3D Scaling Multiplier Lab (VISUAL CYLINDERS + ACCURATE AREA!)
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
      const lines = st.radiusOnly
        ? ["CYLINDER: RADIUS ONLY ×" + st.k, `Base Area ×${st.k * st.k} | Lateral ×${st.k}`, `Height ×1 (unchanged)`, `Volume = π(${st.k}r)²h -> ×${volMult}`]
        : ["SIMILAR SOLID: ALL DIMS ×" + st.k, `Length ×${st.k}`, `Surface Area ×${st.k * st.k}`, `Volume ×${volMult}`];
      drawSplitCoordLab(svg, lines, `New Volume = ${volMult}× Original`, true, (g, box) => {
        // Original small cylinder on left
        const xA = box.left + 54, yBot = box.bottom - 26, rA = 18, hA = 40;
        g.appendChild(svgEl("ellipse", { cx: xA, cy: yBot - hA, rx: rA, ry: 6, fill: "none", stroke: "var(--text-muted)", "stroke-width": 1.6 }));
        g.appendChild(svgEl("line", { x1: xA - rA, y1: yBot - hA, x2: xA - rA, y2: yBot, stroke: "var(--text-muted)", "stroke-width": 1.6 }));
        g.appendChild(svgEl("line", { x1: xA + rA, y1: yBot - hA, x2: xA + rA, y2: yBot, stroke: "var(--text-muted)", "stroke-width": 1.6 }));
        g.appendChild(svgEl("path", { d: `M ${xA - rA} ${yBot} A ${rA} 6 0 0 0 ${xA + rA} ${yBot}`, fill: "none", stroke: "var(--text-muted)", "stroke-width": 1.6 }));
        g.appendChild(svgEl("text", { x: xA, y: yBot + 16, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10.5 }, "1× Vol"));

        // Scaled cylinder on right
        const xB = box.right - 88;
        const rB = Math.min(62, rA * (1 + (st.k - 1) * 0.65));
        const hB = st.radiusOnly ? hA : Math.min(138, hA * (1 + (st.k - 1) * 0.72));
        g.appendChild(svgEl("ellipse", { cx: xB, cy: yBot - hB, rx: rB, ry: 10, fill: "var(--svg-curve-primary)", "fill-opacity": "0.12", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
        g.appendChild(svgEl("line", { x1: xB - rB, y1: yBot - hB, x2: xB - rB, y2: yBot, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
        g.appendChild(svgEl("line", { x1: xB + rB, y1: yBot - hB, x2: xB + rB, y2: yBot, stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
        g.appendChild(svgEl("path", { d: `M ${xB - rB} ${yBot} A ${rB} 10 0 0 0 ${xB + rB} ${yBot}`, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
        g.appendChild(svgEl("text", { x: xB, y: yBot + 16, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 11, "font-weight": "700" }, `${volMult}× Vol`));
      });
    },
    takeaway: (st) => st.radiusOnly
      ? `Scaling ONLY radius $r$ by $${st.k}$ in $V = \\pi r^2 h$ multiplies volume by $${st.k}^2 = ${st.k * st.k}$ (base area $\\times ${st.k * st.k}$, lateral area $\\times ${st.k}$).`
      : `Scaling all 3 dimensions by $${st.k}$ multiplies surface area by $${st.k}^2 = ${st.k * st.k}$ and volume by $${st.k}^3 = ${st.k * st.k * st.k}$.`
  });

})(typeof window !== "undefined" ? window : globalThis);
