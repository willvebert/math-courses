/**
 * Vebert Does Math — ACT Math Interactive Micro-Labs & Custom Visual Renderers
 * File: courses/act-math/widgets-course.js
 * 18 Guided Micro-Labs (U0.M1–U10.M2) + 6 Custom CSS-Tokenized SVG Visual Renderers.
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
  // 1. SIX CUSTOM CSS-TOKENIZED VISUAL RENDERERS (`Widgets.registerVisual`)
  // =========================================================================

  // 1) angle-diagram: parallel lines + transversal
  Widgets.registerVisual("angle-diagram", (data, container) => {
    container.textContent = "";
    const angle = Number(data && data.angle) || 55;
    const askObtuse = Boolean(data && data.askObtuse);
    const svg = svgEl("svg", { viewBox: "0 0 360 180", role: "img", "aria-label": "Parallel lines and transversal diagram" });
    svg.appendChild(svgEl("line", { x1: 30, y1: 55, x2: 330, y2: 55, stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
    svg.appendChild(svgEl("line", { x1: 30, y1: 125, x2: 330, y2: 125, stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
    // Transversal slanting top-right to bottom-left so top-left interior & bottom-right interior are acute
    svg.appendChild(svgEl("line", { x1: 250, y1: 15, x2: 110, y2: 165, stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
    svg.appendChild(svgEl("text", { x: 334, y: 59, fill: "var(--text-muted)", "font-size": 12 }, "ℓ₁"));
    svg.appendChild(svgEl("text", { x: 334, y: 129, fill: "var(--text-muted)", "font-size": 12 }, "ℓ₂"));
    // Acute interior angle on ℓ₁ (left of transversal, below ℓ₁)
    svg.appendChild(svgEl("text", { x: 162, y: 74, fill: "var(--svg-curve-primary)", "font-size": 13, "font-weight": "700" }, `${angle}°`));
    // If askObtuse -> co-interior obtuse on ℓ₂ (same left side, above ℓ₂); else -> alternate interior acute (right side, above ℓ₂)
    svg.appendChild(svgEl("text", { x: askObtuse ? 116 : 168, y: 118, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, "?"));
    container.appendChild(svg);
  });

  // 2) triangle-trig: right, isosceles, or oblique triangles
  Widgets.registerVisual("triangle-trig", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 360 190", role: "img", "aria-label": "Triangle diagram" });
    if (d.kind === "isosceles") {
      svg.appendChild(svgEl("polygon", { points: "180,25 80,160 280,160", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("line", { x1: 123, y1: 88, x2: 137, y2: 96, stroke: "var(--svg-curve-secondary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 237, y1: 88, x2: 223, y2: 96, stroke: "var(--svg-curve-secondary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("text", { x: 175, y: 18, fill: "var(--text-primary)", "font-size": 13 }, "A"));
      svg.appendChild(svgEl("text", { x: 64, y: 166, fill: "var(--text-primary)", "font-size": 13 }, "B"));
      svg.appendChild(svgEl("text", { x: 286, y: 166, fill: "var(--text-primary)", "font-size": 13 }, "C"));
      if (d.vertexAngle) svg.appendChild(svgEl("text", { x: 168, y: 56, fill: "var(--svg-curve-primary)", "font-size": 12, "font-weight": "700" }, `${d.vertexAngle}°`));
    } else if (d.kind === "oblique") {
      svg.appendChild(svgEl("polygon", { points: "145,28 55,158 305,158", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("text", { x: 42, y: 165, fill: "var(--text-primary)", "font-size": 13 }, "A"));
      svg.appendChild(svgEl("text", { x: 312, y: 165, fill: "var(--text-primary)", "font-size": 13 }, "B"));
      svg.appendChild(svgEl("text", { x: 140, y: 20, fill: "var(--text-primary)", "font-size": 13 }, "C"));
      if (d.angA) svg.appendChild(svgEl("text", { x: 80, y: 150, fill: "var(--svg-curve-secondary)", "font-size": 12 }, `${d.angA}°`));
      if (d.angB) svg.appendChild(svgEl("text", { x: 256, y: 150, fill: "var(--svg-curve-secondary)", "font-size": 12 }, `${d.angB}°`));
      if (d.a) svg.appendChild(svgEl("text", { x: 230, y: 88, fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, `a = ${d.a}`));
    } else {
      // Right triangle
      svg.appendChild(svgEl("polygon", { points: "75,155 275,155 275,35", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("polyline", { points: "259,155 259,139 275,139", fill: "none", stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      if (d.a !== undefined) svg.appendChild(svgEl("text", { x: 284, y: 100, fill: "var(--text-primary)", "font-size": 13, "font-weight": "700" }, String(d.a)));
      if (d.b !== undefined) svg.appendChild(svgEl("text", { x: 168, y: 174, fill: "var(--text-primary)", "font-size": 13, "font-weight": "700" }, String(d.b)));
      if (d.c !== undefined) svg.appendChild(svgEl("text", { x: 155, y: 86, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, String(d.c)));
      if (d.angleA) svg.appendChild(svgEl("text", { x: 105, y: 147, fill: "var(--svg-curve-secondary)", "font-size": 12 }, `${d.angleA}°`));
      if (d.angleLabel) svg.appendChild(svgEl("text", { x: 105, y: 147, fill: "var(--svg-curve-secondary)", "font-size": 13 }, d.angleLabel));
    }
    container.appendChild(svg);
  });

  // 3) circle-arc: circles, diameter/radius callouts, concentric arcs
  Widgets.registerVisual("circle-arc", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 360 190", role: "img", "aria-label": "Circle diagram" });
    const cx = 180, cy = 95;
    if (d.kind === "concentric") {
      const deg = Number(d.angle) || 60;
      const rad = (deg * Math.PI) / 180;
      svg.appendChild(svgEl("circle", { cx, cy, r: 72, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("circle", { cx, cy, r: 38, fill: "none", stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: cx + 72, y2: cy, stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: cx + 72 * Math.cos(rad), y2: cy - 72 * Math.sin(rad), stroke: "var(--svg-axis)", "stroke-width": 1.6 }));
      const largeArc = deg > 180 ? 1 : 0;
      const ax = cx + 20 * Math.cos(rad);
      const ay = cy - 20 * Math.sin(rad);
      svg.appendChild(svgEl("path", { d: `M ${cx + 20} ${cy} A 20 20 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`, fill: "none", stroke: "var(--svg-curve-secondary)", "stroke-width": 1.6 }));
      svg.appendChild(svgEl("text", { x: cx + 22, y: cy - 10, fill: "var(--svg-curve-secondary)", "font-size": 11, "font-weight": "700" }, `${deg}°`));
      svg.appendChild(svgEl("text", { x: cx + 10, y: cy + 16, fill: "var(--text-primary)", "font-size": 12 }, `r₁=${d.r1 || 3}`));
      svg.appendChild(svgEl("text", { x: cx + 44, y: cy + 16, fill: "var(--text-primary)", "font-size": 12 }, `r₂=${d.r2 || 6}`));
    } else {
      svg.appendChild(svgEl("circle", { cx, cy, r: 68, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("line", { x1: cx - 68, y1: cy, x2: cx + 68, y2: cy, stroke: "var(--svg-curve-secondary)", "stroke-width": 2, "stroke-dasharray": "5 3" }));
      svg.appendChild(svgEl("circle", { cx, cy, r: 3, fill: "var(--svg-axis)" }));
      svg.appendChild(svgEl("text", { x: cx - 18, y: cy - 8, fill: "var(--svg-curve-secondary)", "font-size": 13, "font-weight": "700" }, `d = ${d.diameter || 12}`));
    }
    container.appendChild(svg);
  });

  // 4) solid-3d: dashed-back isometric cube + inscribed sphere / prism
  Widgets.registerVisual("solid-3d", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 360 190", role: "img", "aria-label": "3D solid diagram" });
    if (d.kind === "cylinder") {
      svg.appendChild(svgEl("ellipse", { cx: 180, cy: 42, rx: 58, ry: 16, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 122, y1: 42, x2: 122, y2: 142, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("line", { x1: 238, y1: 42, x2: 238, y2: 142, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("path", { d: "M 122 142 A 58 16 0 0 0 238 142", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("path", { d: "M 122 142 A 58 16 0 0 1 238 142", fill: "none", stroke: "var(--svg-grid)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
      if (d.radius) svg.appendChild(svgEl("text", { x: 180, y: 22, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, `d = ${2 * d.radius}`));
      if (d.height) svg.appendChild(svgEl("text", { x: 248, y: 96, fill: "var(--svg-curve-secondary)", "font-size": 12, "font-weight": "700" }, `h = ${d.height}`));
      container.appendChild(svg);
      return;
    }
    // Front square
    svg.appendChild(svgEl("rect", { x: 115, y: 55, width: 95, height: 95, fill: "none", stroke: "var(--svg-axis)", "stroke-width": 2 }));
    // Back offset square (dashed hidden edges)
    svg.appendChild(svgEl("rect", { x: 145, y: 28, width: 95, height: 95, fill: "none", stroke: "var(--svg-grid)", "stroke-width": 1.6, "stroke-dasharray": "4 4" }));
    svg.appendChild(svgEl("line", { x1: 115, y1: 55, x2: 145, y2: 28, stroke: "var(--svg-axis)", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 210, y1: 55, x2: 240, y2: 28, stroke: "var(--svg-axis)", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 210, y1: 150, x2: 240, y2: 123, stroke: "var(--svg-axis)", "stroke-width": 2 }));
    svg.appendChild(svgEl("line", { x1: 115, y1: 150, x2: 145, y2: 123, stroke: "var(--svg-grid)", "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
    if (d.kind === "inscribed-sphere") {
      svg.appendChild(svgEl("circle", { cx: 177, cy: 89, r: 46, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("ellipse", { cx: 177, cy: 89, rx: 46, ry: 14, fill: "none", stroke: "var(--svg-curve-secondary)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
    }
    if (d.edge) svg.appendChild(svgEl("text", { x: 148, y: 170, fill: "var(--text-primary)", "font-size": 13, "font-weight": "700" }, `edge = ${d.edge}`));
    container.appendChild(svg);
  });

  // 5) matrix-grid: bracketed matrices or 2D vectors
  Widgets.registerVisual("matrix-grid", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 360 150", role: "img", "aria-label": "Matrix or vector visual" });
    if (d.kind === "vector") {
      const cx = 180, cy = 80;
      svg.appendChild(svgEl("line", { x1: 40, y1: cy, x2: 320, y2: cy, stroke: "var(--svg-grid)", "stroke-width": 1.5 }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 15, x2: cx, y2: 140, stroke: "var(--svg-grid)", "stroke-width": 1.5 }));
      const vx = d.vx ?? 3;
      const vy = d.vy ?? 4;
      const maxComp = Math.max(Math.abs(vx), Math.abs(vy), 1);
      const scale = Math.min(8, 52 / maxComp);
      const ex = cx + vx * scale;
      const ey = cy - vy * scale;
      svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: ex, y2: ey, stroke: "var(--svg-curve-primary)", "stroke-width": 3 }));
      svg.appendChild(svgEl("circle", { cx: ex, cy: ey, r: 4, fill: "var(--svg-curve-primary)" }));
      svg.appendChild(svgEl("text", { x: Math.min(285, ex + 8), y: Math.max(22, Math.min(138, ey)), fill: "var(--text-primary)", "font-size": 12, "font-weight": "700" }, `<${vx}, ${vy}>`));
    } else {
      const rows = d.rows || [[1, 2], [3, 4]];
      svg.appendChild(svgEl("path", { d: "M 135 28 L 122 28 L 122 122 L 135 122", fill: "none", stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("path", { d: "M 225 28 L 238 28 L 238 122 L 225 122", fill: "none", stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
      rows.forEach((r, ri) => {
        r.forEach((v, ci) => {
          svg.appendChild(svgEl("text", {
            x: 155 + ci * 50,
            y: 62 + ri * 42,
            "text-anchor": "middle",
            fill: "var(--text-primary)",
            "font-size": 16,
            "font-weight": "700"
          }, String(v)));
        });
      });
    }
    container.appendChild(svg);
  });

  // 6) stats-plot: normal empirical curve or scatterplot + regression line
  Widgets.registerVisual("stats-plot", (data, container) => {
    container.textContent = "";
    const d = data || {};
    const svg = svgEl("svg", { viewBox: "0 0 360 175", role: "img", "aria-label": "Statistics plot" });
    if (d.kind === "normal") {
      const mu = d.mu ?? 70, sd = d.sd ?? 5;
      svg.appendChild(svgEl("line", { x1: 30, y1: 140, x2: 330, y2: 140, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      svg.appendChild(svgEl("path", { d: "M 40 138 Q 100 136 135 75 Q 180 12 225 75 Q 260 136 320 138", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("line", { x1: 180, y1: 36, x2: 180, y2: 140, stroke: "var(--svg-grid)", "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("line", { x1: 135, y1: 75, x2: 135, y2: 140, stroke: "var(--svg-curve-secondary)", "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("line", { x1: 225, y1: 75, x2: 225, y2: 140, stroke: "var(--svg-curve-secondary)", "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("text", { x: 180, y: 158, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 12 }, String(mu)));
      svg.appendChild(svgEl("text", { x: 135, y: 158, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 12 }, String(mu - sd)));
      svg.appendChild(svgEl("text", { x: 225, y: 158, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 12 }, String(mu + sd)));
      svg.appendChild(svgEl("text", { x: 180, y: 108, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 12, "font-weight": "700" }, "68%"));
    } else {
      // Scatterplot + regression line
      svg.appendChild(svgEl("line", { x1: 45, y1: 145, x2: 325, y2: 145, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 45, y1: 20, x2: 45, y2: 145, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      svg.appendChild(svgEl("line", { x1: 55, y1: 132, x2: 310, y2: 32, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      const pts = [[80, 118], [115, 112], [155, 88], [195, 82], [235, 58], [275, 48]];
      pts.forEach(([px, py]) => {
        svg.appendChild(svgEl("circle", { cx: px, cy: py, r: 4, fill: "var(--svg-curve-secondary)" }));
      });
      svg.appendChild(svgEl("text", { x: 245, y: 135, fill: "var(--text-muted)", "font-size": 11 }, "Residual = y - ŷ"));
    }
    container.appendChild(svg);
  });

  // =========================================================================
  // 2. GUIDED MICRO-LAB BUILDER HELPER (3 CURATED MISSIONS + CUSTOM DRAWER)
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

  // =========================================================================
  // 3. ALL 18 GUIDED MICRO-LABS (`U0.M1` – `U10.M2`)
  // =========================================================================

  // 1) U0.M1 — 45-Q / 50-Min Pacing & Two-Pass Simulator
  registerInteractiveLab("U0.M1", {
    skillId: "U0.S1",
    title: "45-Q / 50-Min Pacing & Two-Pass Simulator",
    initialState: { minute: 20, eliminated: 2 },
    missions: [
      { prompt: "Mission 1: Set the clock to 20 minutes to check the 9-Q/10-min benchmark.", preset: { minute: 10 }, check: (s) => s.minute === 20, doneText: "At 20 min, you should be at Q18." },
      { prompt: "Mission 2: Advance to 40 minutes to see how many Pass 1 questions should be done.", preset: { minute: 30 }, check: (s) => s.minute === 40, doneText: "At 40 min, Q36 is done with 10 min left." },
      { prompt: "Mission 3: Eliminate 2 choices on a flagged item to verify guessing odds jump to 50%.", preset: { eliminated: 0 }, check: (s) => s.eliminated === 2, doneText: "Eliminating 2 of 4 choices doubles odds to 50%." }
    ],
    buildControls(bar, st, update) {
      [10, 20, 30, 40, 50].forEach((m) => bar.appendChild(makeBtn(`${m} min`, () => update({ minute: m }))));
      [0, 1, 2].forEach((e) => bar.appendChild(makeBtn(`Elim ${e}`, () => update({ eliminated: e }))));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Minute (0-50)", st.minute, 0, 50, 5, (v) => update({ minute: Math.max(0, Math.min(50, v)) })));
    },
    draw(svg, st) {
      const targetQ = Math.round((st.minute / 50) * 45);
      const pct = Math.round((1 / (4 - st.eliminated)) * 100);
      svg.appendChild(svgEl("rect", { x: 40, y: 40, width: 560, height: 34, rx: 6, fill: "none", stroke: "var(--svg-axis)", "stroke-width": 2 }));
      svg.appendChild(svgEl("rect", { x: 40, y: 40, width: (st.minute / 50) * 560, height: 34, rx: 6, fill: "var(--svg-curve-primary)", opacity: "0.25" }));
      svg.appendChild(svgEl("text", { x: 320, y: 63, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 15, "font-weight": "700" }, `Minute ${st.minute} / 50  →  Target: Q${targetQ} / 45`));
      svg.appendChild(svgEl("text", { x: 320, y: 135, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 18, "font-weight": "700" }, `Eliminated ${st.eliminated} of 4 choices → Guess Odds = ${pct}%`));
    },
    takeaway: (st) => `At minute $${st.minute}$, target pace is Q$${Math.round((st.minute / 50) * 45)}$ ($9$ Qs per $10$ min). Zero guessing penalty!`
  });

  // 2) U0.M2 — T-G-U-M Word Problem Dissector
  registerInteractiveLab("U0.M2", {
    skillId: "U0.S5",
    title: "T-G-U-M Word Problem Dissector",
    initialState: { step: 0, years: 3 },
    missions: [
      { prompt: "Mission 1: Click 'T — Target' to lock the final question before reading the fluff.", preset: { step: 0 }, check: (s) => s.step === 1, doneText: "Target locked: total cost in dollars." },
      { prompt: "Mission 2: Click 'U — Unit Audit' to catch the years-vs-months trap.", preset: { step: 1 }, check: (s) => s.step === 3, doneText: "3 years = 36 months!" },
      { prompt: "Mission 3: Click 'M — Model' to assemble C = 35 + 20(36).", preset: { step: 3 }, check: (s) => s.step === 4, doneText: "Model verified: $755." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("T — Target", () => update({ step: 1 })));
      bar.appendChild(makeBtn("G — Givens", () => update({ step: 2 })));
      bar.appendChild(makeBtn("U — Unit Audit", () => update({ step: 3 })));
      bar.appendChild(makeBtn("M — Model", () => update({ step: 4 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Years", st.years, 1, 6, 1, (v) => update({ years: Math.max(1, v) })));
    },
    draw(svg, st) {
      const labels = ["Select a T-G-U-M step below", "T: Solve for total cost ($)", "G: $35 fee + $20/month (ignore 'opened 2019')", `U: Convert ${st.years} years → ${st.years * 12} months`, `M: C = 35 + 20(${st.years * 12}) = $${35 + 20 * st.years * 12}`];
      svg.appendChild(svgEl("rect", { x: 35, y: 45, width: 570, height: 110, rx: 10, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2 }));
      svg.appendChild(svgEl("text", { x: 320, y: 105, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 16, "font-weight": "700" }, labels[st.step]));
    },
    takeaway: (st) => `T-G-U-M converts $${st.years}$ years into $${st.years * 12}$ months before plugging into $C = 35 + 20m = \\$${35 + 20 * st.years * 12}$.`
  });

  // 3) U1.M1 — Complex Powers & Argand Plane Explorer
  registerInteractiveLab("U1.M1", {
    skillId: "U1.S4",
    title: "Complex Powers & Argand Plane Explorer",
    initialState: { exp: 1, a: 3, b: 4 },
    missions: [
      { prompt: "Mission 1: Step to i² to see the 90° rotation land on -1.", preset: { exp: 1 }, check: (s) => s.exp % 4 === 2, doneText: "i² = -1." },
      { prompt: "Mission 2: Step to i³ to see it land on -i.", preset: { exp: 2 }, check: (s) => s.exp % 4 === 3, doneText: "i³ = -i." },
      { prompt: "Mission 3: Step to i⁴ to complete the mod-4 cycle back to 1.", preset: { exp: 3 }, check: (s) => s.exp % 4 === 0, doneText: "Every 4th power resets to 1." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("× i (Step +1)", () => update({ exp: st.exp + 1 })));
      [1, 2, 3, 4, 27].forEach((e) => bar.appendChild(makeBtn(`i^${e}`, () => update({ exp: e }))));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Exponent n", st.exp, 1, 200, 1, (v) => update({ exp: Math.max(1, Math.trunc(v)) })));
    },
    draw(svg, st) {
      const rem = st.exp % 4;
      const pts = [[400, 120, "1"], [320, 45, "i"], [240, 120, "-1"], [320, 195, "-i"]];
      svg.appendChild(svgEl("line", { x1: 200, y1: 120, x2: 440, y2: 120, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("line", { x1: 320, y1: 20, x2: 320, y2: 220, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      svg.appendChild(svgEl("circle", { cx: 320, cy: 120, r: 75, fill: "none", stroke: "var(--svg-grid)", "stroke-dasharray": "4 4" }));
      const [px, py, lbl] = pts[rem];
      svg.appendChild(svgEl("line", { x1: 320, y1: 120, x2: px, y2: py, stroke: "var(--svg-curve-primary)", "stroke-width": 3 }));
      svg.appendChild(svgEl("circle", { cx: px, cy: py, r: 7, fill: "var(--svg-curve-primary)" }));
      svg.appendChild(svgEl("text", { x: px + 14, y: py + 5, fill: "var(--text-primary)", "font-size": 15, "font-weight": "700" }, `i^${st.exp} = ${lbl}`));
    },
    takeaway: (st) => `$${st.exp} \\equiv ${st.exp % 4} \\pmod{4} \\implies i^{${st.exp}} = ${["1", "i", "-1", "-i"][st.exp % 4]}$. Conjugate norm: $(${st.a}+${st.b}i)(${st.a}-${st.b}i) = ${st.a * st.a + st.b * st.b}$.`
  });

  // 4) U1.M2 — Matrix Dimensions & 2x2 Determinant Lab
  registerInteractiveLab("U1.M2", {
    skillId: "U1.S5",
    title: "Matrix Dimensions & 2×2 Determinant Lab",
    initialState: { a: 4, b: 3, c: 2, d: 5 },
    missions: [
      { prompt: "Mission 1: Observe ad - bc for [[4,3],[2,5]] (det = 14).", preset: { a: 4, b: 3, c: 2, d: 5 }, check: (s) => s.a * s.d - s.b * s.c === 14, doneText: "4(5) - 3(2) = 14." },
      { prompt: "Mission 2: Flip b to -3 to watch subtracting a negative INCREASE the determinant.", preset: { a: 4, b: 3, c: 2, d: 5 }, check: (s) => s.b === -3, doneText: "4(5) - (-3)(2) = 26." },
      { prompt: "Mission 3: Make a singular matrix with det = 0 (set a = 6, b = 3, c = 4, d = 2).", preset: { a: 6, b: 3, c: 4, d: 2 }, check: (s) => s.a * s.d - s.b * s.c === 0, doneText: "Determinant 0 means no inverse." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Flip b → -3", () => update({ b: -3 })));
      bar.appendChild(makeBtn("Singular (det=0)", () => update({ a: 6, b: 3, c: 4, d: 2 })));
      bar.appendChild(makeBtn("Default", () => update({ a: 4, b: 3, c: 2, d: 5 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("a", st.a, -9, 9, 1, (v) => update({ a: v })));
      body.appendChild(makeNumInput("b", st.b, -9, 9, 1, (v) => update({ b: v })));
      body.appendChild(makeNumInput("c", st.c, -9, 9, 1, (v) => update({ c: v })));
      body.appendChild(makeNumInput("d", st.d, -9, 9, 1, (v) => update({ d: v })));
    },
    draw(svg, st) {
      const det = st.a * st.d - st.b * st.c;
      svg.appendChild(svgEl("line", { x1: 210, y1: 65, x2: 290, y2: 145, stroke: "var(--svg-curve-primary)", "stroke-width": 4, opacity: "0.35" }));
      svg.appendChild(svgEl("line", { x1: 290, y1: 65, x2: 210, y2: 145, stroke: "var(--svg-error)", "stroke-width": 4, opacity: "0.35" }));
      [[st.a, 210, 75], [st.b, 290, 75], [st.c, 210, 150], [st.d, 290, 150]].forEach(([val, x, y]) => {
        svg.appendChild(svgEl("text", { x, y, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 22, "font-weight": "700" }, String(val)));
      });
      svg.appendChild(svgEl("text", { x: 465, y: 115, "text-anchor": "middle", fill: "var(--svg-curve-primary)", "font-size": 18, "font-weight": "700" }, `det = ${st.a}(${st.d}) - ${st.b}(${st.c}) = ${det}`));
    },
    takeaway: (st) => `$\\det = (${st.a})(${st.d}) - (${st.b})(${st.c}) = ${st.a * st.d - st.b * st.c}$. Inner dims must match: $(m\\times n)(n\\times p) \\to (m\\times p)$.`
  });

  // 5) U2.M1 — Successive & Reverse Percent Multiplier Lab
  registerInteractiveLab("U2.M1", {
    skillId: "U2.S3",
    title: "Successive & Reverse Percent Multiplier Lab",
    initialState: { r1: 20, r2: -20 },
    missions: [
      { prompt: "Mission 1: Compare +20% then -20% against naive 0% net change.", preset: { r1: 20, r2: -20 }, check: (s) => s.r1 === 20 && s.r2 === -20, doneText: "1.20 × 0.80 = 0.96 (-4%, not 0%)." },
      { prompt: "Mission 2: Test double 20% discount (-20% then -20%).", preset: { r1: -20, r2: -20 }, check: (s) => s.r1 === -20 && s.r2 === -20, doneText: "0.80 × 0.80 = 0.64 (-36%, not -40%)." },
      { prompt: "Mission 3: Test +10% then +10% compound growth.", preset: { r1: 10, r2: 10 }, check: (s) => s.r1 === 10 && s.r2 === 10, doneText: "1.10 × 1.10 = 1.21 (+21%, not +20%)." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("+20%, -20%", () => update({ r1: 20, r2: -20 })));
      bar.appendChild(makeBtn("-20%, -20%", () => update({ r1: -20, r2: -20 })));
      bar.appendChild(makeBtn("+10%, +10%", () => update({ r1: 10, r2: 10 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Change 1 (%)", st.r1, -50, 50, 5, (v) => update({ r1: v })));
      body.appendChild(makeNumInput("Change 2 (%)", st.r2, -50, 50, 5, (v) => update({ r2: v })));
    },
    draw(svg, st) {
      const m1 = 1 + st.r1 / 100, m2 = 1 + st.r2 / 100;
      const trueEnd = Number((100 * m1 * m2).toFixed(2));
      const naiveEnd = 100 + st.r1 + st.r2;
      const barScale = Math.min(3.5, 520 / Math.max(trueEnd, naiveEnd, 100));
      svg.appendChild(svgEl("rect", { x: 80, y: 55, width: Math.max(4, trueEnd * barScale), height: 34, fill: "var(--svg-curve-primary)", opacity: "0.7" }));
      svg.appendChild(svgEl("rect", { x: 80, y: 115, width: Math.max(4, naiveEnd * barScale), height: 34, fill: "var(--svg-error)", opacity: "0.4" }));
      svg.appendChild(svgEl("text", { x: 90, y: 78, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, `True Multiplier: $${trueEnd}`));
      svg.appendChild(svgEl("text", { x: 90, y: 138, fill: "var(--text-primary)", "font-size": 14 }, `Naive Sum Trap: $${naiveEnd}`));
    },
    takeaway: (st) => `Multiplier $(1 + ${st.r1 / 100})(1 + ${st.r2 / 100}) = ${((1 + st.r1 / 100) * (1 + st.r2 / 100)).toFixed(4)}$ — never add successive percents.`
  });

  // 6) U3.M1 — Standard Form Slope & Perpendicular Flipper
  registerInteractiveLab("U3.M1", {
    skillId: "U3.S3",
    title: "Standard Form Slope & Perpendicular Flipper",
    initialState: { A: 3, B: 4, showPerp: false },
    missions: [
      { prompt: "Mission 1: Read slope m = -A/B for 3x + 4y = 12.", preset: { A: 3, B: 4, showPerp: false }, check: (s) => s.A === 3 && s.B === 4, doneText: "m = -3/4 (do not drop the minus!)." },
      { prompt: "Mission 2: Toggle the Perpendicular line to see m⊥ = +4/3.", preset: { A: 3, B: 4, showPerp: false }, check: (s) => s.showPerp, doneText: "Flip fraction AND sign: +4/3." },
      { prompt: "Mission 3: Set A = 2, B = -5 to verify m = +2/5 and m⊥ = -5/2.", preset: { A: 2, B: -5, showPerp: true }, check: (s) => s.A === 2 && s.B === -5, doneText: "-2/(-5) = +2/5." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Toggle ⊥ Line", () => update({ showPerp: !st.showPerp })));
      bar.appendChild(makeBtn("3x + 4y = 12", () => update({ A: 3, B: 4 })));
      bar.appendChild(makeBtn("2x - 5y = 10", () => update({ A: 2, B: -5 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("A", st.A, -9, 9, 1, (v) => update({ A: v || 1 })));
      body.appendChild(makeNumInput("B", st.B, -9, 9, 1, (v) => update({ B: v || 1 })));
    },
    draw(svg, st) {
      const m = -st.A / st.B;
      const cx = 320, cy = 120;
      svg.appendChild(svgEl("line", { x1: 80, y1: cy, x2: 560, y2: cy, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 20, x2: cx, y2: 220, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx - 140, y1: cy + m * 140, x2: cx + 140, y2: cy - m * 140, stroke: "var(--svg-curve-primary)", "stroke-width": 3 }));
      if (st.showPerp && m !== 0) {
        const mp = -1 / m;
        svg.appendChild(svgEl("line", { x1: cx - 120, y1: cy + mp * 120, x2: cx + 120, y2: cy - mp * 120, stroke: "var(--svg-curve-secondary)", "stroke-width": 2.5, "stroke-dasharray": "6 4" }));
      }
      svg.appendChild(svgEl("text", { x: 110, y: 40, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, `${st.A}x + (${st.B})y = 12  →  m = ${(-st.A / st.B).toFixed(2)}`));
    },
    takeaway: (st) => `Standard form $Ax+By=C$ gives $m = -A/B = ${(-st.A / st.B).toFixed(2)}$; perpendicular slope $m_\\perp = ${(st.B / st.A).toFixed(2)}$.`
  });

  // 7) U3.M2 — Linear System Solution-Count Explorer
  registerInteractiveLab("U3.M2", {
    skillId: "U3.S5",
    title: "Linear System Solution-Count Explorer",
    initialState: { m2: -1, b2: 4 },
    missions: [
      { prompt: "Mission 1: Different slopes (m₁=2, m₂=-1) give 1 unique intersection.", preset: { m2: -1, b2: 4 }, check: (s) => s.m2 !== 2, doneText: "Different slopes always cross once." },
      { prompt: "Mission 2: Set m₂ = 2, b₂ = 4 for parallel lines (0 solutions).", preset: { m2: 2, b2: 4 }, check: (s) => s.m2 === 2 && s.b2 !== 1, doneText: "Equal slopes, different intercepts -> 0 solutions." },
      { prompt: "Mission 3: Set m₂ = 2, b₂ = 1 for coincident lines (∞ solutions).", preset: { m2: 2, b2: 1 }, check: (s) => s.m2 === 2 && s.b2 === 1, doneText: "Identical lines -> infinitely many solutions." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("1 Solution", () => update({ m2: -1, b2: 4 })));
      bar.appendChild(makeBtn("0 Solutions (Parallel)", () => update({ m2: 2, b2: 4 })));
      bar.appendChild(makeBtn("∞ Solutions (Same)", () => update({ m2: 2, b2: 1 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("m₂", st.m2, -4, 4, 1, (v) => update({ m2: v })));
      body.appendChild(makeNumInput("b₂", st.b2, -5, 5, 1, (v) => update({ b2: v })));
    },
    draw(svg, st) {
      const cx = 320, cy = 130, sc = 22;
      svg.appendChild(svgEl("line", { x1: 80, y1: cy, x2: 560, y2: cy, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 20, x2: cx, y2: 220, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx - 5 * sc, y1: cy - (2 * -5 + 1) * sc, x2: cx + 5 * sc, y2: cy - (2 * 5 + 1) * sc, stroke: "var(--svg-curve-primary)", "stroke-width": 3 }));
      svg.appendChild(svgEl("line", { x1: cx - 5 * sc, y1: cy - (st.m2 * -5 + st.b2) * sc, x2: cx + 5 * sc, y2: cy - (st.m2 * 5 + st.b2) * sc, stroke: "var(--svg-curve-secondary)", "stroke-width": 2.5, "stroke-dasharray": "6 4" }));
      const status = st.m2 !== 2 ? "1 Solution" : (st.b2 === 1 ? "∞ Solutions (Coincident)" : "0 Solutions (Parallel)");
      svg.appendChild(svgEl("text", { x: 110, y: 40, fill: "var(--text-primary)", "font-size": 15, "font-weight": "700" }, status));
    },
    takeaway: (st) => st.m2 !== 2 ? "Different slopes ($m_1 \\ne m_2$) guarantee exactly $1$ solution." : (st.b2 === 1 ? "Same slope and same $y$-intercept give $\\infty$ solutions." : "Same slope with different $y$-intercepts gives $0$ solutions (parallel).")
  });

  // 8) U4.M1 — Discriminant & Root-Count Visualizer
  registerInteractiveLab("U4.M1", {
    skillId: "U4.S2",
    title: "Discriminant & Root-Count Visualizer",
    initialState: { a: 1, b: -4, c: 3 },
    missions: [
      { prompt: "Mission 1: c = 3 gives Δ = 4 > 0 (2 distinct real roots).", preset: { a: 1, b: -4, c: 3 }, check: (s) => s.b * s.b - 4 * s.a * s.c > 0, doneText: "Δ > 0 crosses the x-axis twice." },
      { prompt: "Mission 2: Set c = 4 to hit Δ = 0 (1 repeated tangent root).", preset: { a: 1, b: -4, c: 4 }, check: (s) => s.b * s.b - 4 * s.a * s.c === 0, doneText: "Δ = 0 touches the x-axis at the vertex." },
      { prompt: "Mission 3: Set c = 6 for Δ = -8 < 0 (0 real / 2 complex roots).", preset: { a: 1, b: -4, c: 6 }, check: (s) => s.b * s.b - 4 * s.a * s.c < 0, doneText: "Δ < 0 never crosses the x-axis." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Δ > 0 (c=3)", () => update({ c: 3 })));
      bar.appendChild(makeBtn("Δ = 0 (c=4)", () => update({ c: 4 })));
      bar.appendChild(makeBtn("Δ < 0 (c=6)", () => update({ c: 6 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("b", st.b, -8, 8, 1, (v) => update({ b: v })));
      body.appendChild(makeNumInput("c", st.c, -5, 10, 1, (v) => update({ c: v })));
    },
    draw(svg, st) {
      const disc = st.b * st.b - 4 * st.a * st.c;
      const cx = 240, cy = 155, sc = 24;
      svg.appendChild(svgEl("line", { x1: 60, y1: cy, x2: 580, y2: cy, stroke: "var(--svg-axis)", "stroke-width": 1.8 }));
      let d = "";
      for (let x = -2; x <= 6; x += 0.25) {
        const y = st.a * x * x + st.b * x + st.c;
        const px = cx + x * sc;
        const py = cy - y * (sc * 0.6);
        d += (d ? " L " : "M ") + `${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      svg.appendChild(svgEl("path", { d, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 3 }));
      const txt = disc > 0 ? "2 Real Roots" : (disc === 0 ? "1 Repeated Real Root" : "0 Real (2 Complex) Roots");
      svg.appendChild(svgEl("text", { x: 624, y: 40, "text-anchor": "end", fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, `Δ = ${disc} → ${txt}`));
    },
    takeaway: (st) => `$\\Delta = (${st.b})^2 - 4(${st.a})(${st.c}) = ${st.b * st.b - 4 * st.a * st.c}$.`
  });

  // 9) U4.M2 — Arithmetic vs. Geometric Sequence Builder
  registerInteractiveLab("U4.M2", {
    skillId: "U4.S6",
    title: "Arithmetic vs. Geometric Sequence Builder",
    initialState: { kind: "arith", start: 3, step: 2 },
    missions: [
      { prompt: "Mission 1: Inspect the arithmetic sequence a₁ = 3, d = 2.", preset: { kind: "arith", start: 3, step: 2 }, check: (s) => s.kind === "arith", doneText: "Constant additive step +d." },
      { prompt: "Mission 2: Switch to Geometric (r = 2) to watch exponential growth.", preset: { kind: "geom", start: 3, step: 2 }, check: (s) => s.kind === "geom", doneText: "Constant multiplicative factor ×r." },
      { prompt: "Mission 3: Increase ratio r to 3 and compare term 5.", preset: { kind: "geom", start: 3, step: 3 }, check: (s) => s.kind === "geom" && s.step === 3, doneText: "g₅ = 3·3⁴ = 243." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Arithmetic (+d)", () => update({ kind: "arith" })));
      bar.appendChild(makeBtn("Geometric (×r)", () => update({ kind: "geom" })));
      bar.appendChild(makeBtn("Step = 3", () => update({ step: 3 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("First term", st.start, 1, 10, 1, (v) => update({ start: v })));
      body.appendChild(makeNumInput("d or r", st.step, 1, 5, 1, (v) => update({ step: v })));
    },
    draw(svg, st) {
      const terms = [];
      for (let n = 1; n <= 5; n++) {
        terms.push(st.kind === "arith" ? st.start + (n - 1) * st.step : st.start * Math.pow(st.step, n - 1));
      }
      const maxV = Math.max(...terms, 10);
      terms.forEach((v, idx) => {
        const h = Math.max(12, (v / maxV) * 140);
        const x = 90 + idx * 105;
        svg.appendChild(svgEl("rect", { x, y: 190 - h, width: 52, height: h, rx: 4, fill: st.kind === "arith" ? "var(--svg-curve-primary)" : "var(--svg-curve-secondary)", opacity: "0.75" }));
        svg.appendChild(svgEl("text", { x: x + 26, y: 182 - h, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 13, "font-weight": "700" }, String(v)));
        svg.appendChild(svgEl("text", { x: x + 26, y: 210, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 12 }, `n=${idx + 1}`));
      });
    },
    takeaway: (st) => st.kind === "arith" ? `Arithmetic: $a_n = ${st.start} + (n-1)(${st.step})$ (notice $n-1$ steps!).` : `Geometric: $g_n = ${st.start}\\cdot ${st.step}^{n-1}$ (notice $n-1$ exponent!).`
  });

  // 10) U5.M1 — Function Transformation Shifter
  registerInteractiveLab("U5.M1", {
    skillId: "U5.S3",
    title: "Function Transformation Shifter",
    initialState: { h: 0, k: 0 },
    missions: [
      { prompt: "Mission 1: Set h = +3 to see (x - 3)² shift RIGHT by 3.", preset: { h: 0, k: 0 }, check: (s) => s.h === 3, doneText: "x - 3 shifts right because x = 3 zeros the square." },
      { prompt: "Mission 2: Set k = +2 to shift UP by 2.", preset: { h: 3, k: 0 }, check: (s) => s.k === 2, doneText: "Vertex is now at (3, 2)." },
      { prompt: "Mission 3: Set h = -2 to see (x + 2)² shift LEFT.", preset: { h: -2, k: 2 }, check: (s) => s.h === -2, doneText: "Inside sign is opposite horizontal motion." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Right 3 (x-3)", () => update({ h: 3 })));
      bar.appendChild(makeBtn("Left 2 (x+2)", () => update({ h: -2 })));
      bar.appendChild(makeBtn("Up 2 (+2)", () => update({ k: 2 })));
      bar.appendChild(makeBtn("Reset (0,0)", () => update({ h: 0, k: 0 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("h", st.h, -5, 5, 1, (v) => update({ h: v })));
      body.appendChild(makeNumInput("k", st.k, -4, 4, 1, (v) => update({ k: v })));
    },
    draw(svg, st) {
      const cx = 320, cy = 155, sc = 24;
      svg.appendChild(svgEl("line", { x1: 60, y1: cy, x2: 580, y2: cy, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 20, x2: cx, y2: 220, stroke: "var(--svg-grid)" }));
      const curve = (h, k, stroke, dash) => {
        let d = "";
        for (let dx = -3; dx <= 3; dx += 0.25) {
          const px = cx + (h + dx) * sc;
          const py = cy - (k + dx * dx * 0.5) * sc;
          d += (d ? " L " : "M ") + `${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        svg.appendChild(svgEl("path", { d, fill: "none", stroke, "stroke-width": 2.6, "stroke-dasharray": dash || "" }));
      };
      curve(0, 0, "var(--svg-grid)", "4 4");
      curve(st.h, st.k, "var(--svg-curve-primary)");
      svg.appendChild(svgEl("circle", { cx: cx + st.h * sc, cy: cy - st.k * sc, r: 5, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("text", { x: 100, y: 40, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, `Vertex: (${st.h}, ${st.k})`));
    },
    takeaway: (st) => `$y = (x ${st.h >= 0 ? "- " + st.h : "+ " + (-st.h)})^2 ${st.k >= 0 ? "+ " + st.k : "- " + (-st.k)}$ has vertex $(${st.h}, ${st.k})$.`
  });

  // 11) U5.M2 — Exponential <-> Logarithm Loop Converter
  registerInteractiveLab("U5.M2", {
    skillId: "U5.S6",
    title: "Exponential ↔ Logarithm Loop Converter",
    initialState: { b: 2, y: 3 },
    missions: [
      { prompt: "Mission 1: Verify log₂(8) = 3 ↔ 2³ = 8.", preset: { b: 2, y: 3 }, check: (s) => s.b === 2 && s.y === 3, doneText: "Base stays base: 2³ = 8." },
      { prompt: "Mission 2: Set b = 3, y = 4 to see log₃(81) = 4.", preset: { b: 3, y: 4 }, check: (s) => s.b === 3 && s.y === 4, doneText: "3⁴ = 81." },
      { prompt: "Mission 3: Set y = 0 to confirm log_b(1) = 0 for any valid base.", preset: { b: 5, y: 0 }, check: (s) => s.y === 0, doneText: "b⁰ = 1 → log_b(1) = 0." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("2³ = 8", () => update({ b: 2, y: 3 })));
      bar.appendChild(makeBtn("3⁴ = 81", () => update({ b: 3, y: 4 })));
      bar.appendChild(makeBtn("5⁰ = 1", () => update({ b: 5, y: 0 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Base b", st.b, 2, 10, 1, (v) => update({ b: Math.max(2, v) })));
      body.appendChild(makeNumInput("Exp y", st.y, 0, 5, 1, (v) => update({ y: v })));
    },
    draw(svg, st) {
      const x = Math.pow(st.b, st.y);
      svg.appendChild(svgEl("rect", { x: 55, y: 65, width: 230, height: 90, rx: 10, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("rect", { x: 355, y: 65, width: 230, height: 90, rx: 10, fill: "none", stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2 }));
      svg.appendChild(svgEl("text", { x: 170, y: 118, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 20, "font-weight": "700" }, `log_${st.b}(${x}) = ${st.y}`));
      svg.appendChild(svgEl("text", { x: 320, y: 118, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 22 }, "↔"));
      svg.appendChild(svgEl("text", { x: 470, y: 118, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 20, "font-weight": "700" }, `${st.b}^${st.y} = ${x}`));
    },
    takeaway: (st) => `$\\log_{${st.b}}(${Math.pow(st.b, st.y)}) = ${st.y} \\iff ${st.b}^{${st.y}} = ${Math.pow(st.b, st.y)}$.`
  });

  // 12) U6.M1 — Parallel Transversal & Auxiliary Line Lab
  registerInteractiveLab("U6.M1", {
    skillId: "U6.S1",
    title: "Parallel Transversal & Auxiliary Line Lab",
    initialState: { acute: 52, showAux: false },
    missions: [
      { prompt: "Mission 1: Observe acute (52°) vs. supplementary obtuse (128°).", preset: { acute: 52, showAux: false }, check: (s) => s.acute === 52, doneText: "Only two angle measures exist: θ and 180° - θ." },
      { prompt: "Mission 2: Toggle the Auxiliary Parallel Line to split a crook angle.", preset: { acute: 52, showAux: false }, check: (s) => s.showAux, doneText: "Auxiliary line turns a crook into two alternate-interior pairs!" },
      { prompt: "Mission 3: Change acute angle to 70° and check 180° - 70° = 110°.", preset: { acute: 70, showAux: true }, check: (s) => s.acute === 70, doneText: "70° + 110° = 180°." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Toggle Aux Line", () => update({ showAux: !st.showAux })));
      bar.appendChild(makeBtn("52°", () => update({ acute: 52 })));
      bar.appendChild(makeBtn("70°", () => update({ acute: 70 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("Acute °", st.acute, 20, 85, 1, (v) => update({ acute: Math.max(15, Math.min(85, v)) })));
    },
    draw(svg, st) {
      svg.appendChild(svgEl("line", { x1: 60, y1: 55, x2: 580, y2: 55, stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("line", { x1: 60, y1: 185, x2: 580, y2: 185, stroke: "var(--svg-axis)", "stroke-width": 2.5 }));
      if (st.showAux) {
        svg.appendChild(svgEl("line", { x1: 60, y1: 120, x2: 580, y2: 120, stroke: "var(--svg-curve-secondary)", "stroke-width": 2, "stroke-dasharray": "6 4" }));
      }
      svg.appendChild(svgEl("polyline", { points: "220,55 340,120 250,185", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.8 }));
      svg.appendChild(svgEl("text", { x: 265, y: 74, fill: "var(--svg-curve-primary)", "font-size": 14, "font-weight": "700" }, `${st.acute}°`));
      svg.appendChild(svgEl("text", { x: 155, y: 74, fill: "var(--svg-curve-secondary)", "font-size": 14 }, `${180 - st.acute}°`));
    },
    takeaway: (st) => `Parallel lines produce only $${st.acute}^\\circ$ (acute) and $${180 - st.acute}^\\circ$ (obtuse). Auxiliary parallel lines split crook angles cleanly.`
  });

  // 13) U7.M1 — Circle Center-Radius & Completing-the-Square Lab
  registerInteractiveLab("U7.M1", {
    skillId: "U7.S3",
    title: "Circle Center-Radius & Completing-the-Square Lab",
    initialState: { h: 3, k: -2, r: 4 },
    missions: [
      { prompt: "Mission 1: Read center (3, -2) and radius 4 from (x - 3)² + (y + 2)² = 16.", preset: { h: 3, k: -2, r: 4 }, check: (s) => s.h === 3 && s.k === -2 && s.r === 4, doneText: "Flip signs for center; take √16 = 4 for radius." },
      { prompt: "Mission 2: Change radius to 5 to watch RHS jump to 25.", preset: { h: 3, k: -2, r: 5 }, check: (s) => s.r === 5, doneText: "RHS = r² = 25." },
      { prompt: "Mission 3: Move center to (-2, 3) to see signs flip inside parentheses.", preset: { h: -2, k: 3, r: 5 }, check: (s) => s.h === -2 && s.k === 3, doneText: "(x + 2)² + (y - 3)² = 25." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("(3,-2), r=4", () => update({ h: 3, k: -2, r: 4 })));
      bar.appendChild(makeBtn("r = 5 (RHS=25)", () => update({ r: 5 })));
      bar.appendChild(makeBtn("(-2, 3)", () => update({ h: -2, k: 3 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("h", st.h, -5, 5, 1, (v) => update({ h: v })));
      body.appendChild(makeNumInput("k", st.k, -5, 5, 1, (v) => update({ k: v })));
      body.appendChild(makeNumInput("r", st.r, 1, 7, 1, (v) => update({ r: Math.max(1, v) })));
    },
    draw(svg, st) {
      const cx = 320, cy = 120, sc = 16;
      svg.appendChild(svgEl("line", { x1: 80, y1: cy, x2: 560, y2: cy, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: cx, y1: 15, x2: cx, y2: 225, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("circle", { cx: cx + st.h * sc, cy: cy - st.k * sc, r: st.r * sc, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.6 }));
      svg.appendChild(svgEl("circle", { cx: cx + st.h * sc, cy: cy - st.k * sc, r: 4, fill: "var(--svg-curve-secondary)" }));
      svg.appendChild(svgEl("text", { x: 95, y: 38, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, `Center (${st.h}, ${st.k}), r = ${st.r} (r² = ${st.r * st.r})`));
    },
    takeaway: (st) => `$(x ${st.h >= 0 ? "- " + st.h : "+ " + (-st.h)})^2 + (y ${st.k >= 0 ? "- " + st.k : "+ " + (-st.k)})^2 = ${st.r * st.r}$. Never read $r^2$ as $r$!`
  });

  // 14) U8.M1 — Right-Triangle Reference Angle & SOHCAHTOA Lab
  registerInteractiveLab("U8.M1", {
    skillId: "U8.S1",
    title: "Right-Triangle Reference Angle & SOHCAHTOA Lab",
    initialState: { ref: "A" },
    missions: [
      { prompt: "Mission 1: From angle A, sin(A) = Opp/Hyp = 3/5.", preset: { ref: "A" }, check: (s) => s.ref === "A", doneText: "Opposite A is 3; Adjacent is 4." },
      { prompt: "Mission 2: Switch reference angle to B to see Opp and Adj swap!", preset: { ref: "B" }, check: (s) => s.ref === "B", doneText: "Now sin(B) = 4/5 = cos(A) (cofunction identity!)." },
      { prompt: "Mission 3: Switch back to A to confirm tan(A) = 3/4.", preset: { ref: "A" }, check: (s) => s.ref === "A", doneText: "Always label Opp/Adj relative to the named angle." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Reference ∠A", () => update({ ref: "A" })));
      bar.appendChild(makeBtn("Reference ∠B", () => update({ ref: "B" })));
    },
    draw(svg, st) {
      svg.appendChild(svgEl("polygon", { points: "170,190 430,190 430,50", fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.8 }));
      svg.appendChild(svgEl("text", { x: 150, y: 198, fill: st.ref === "A" ? "var(--svg-curve-secondary)" : "var(--text-primary)", "font-size": 16, "font-weight": "700" }, "A"));
      svg.appendChild(svgEl("text", { x: 438, y: 46, fill: st.ref === "B" ? "var(--svg-curve-secondary)" : "var(--text-primary)", "font-size": 16, "font-weight": "700" }, "B"));
      svg.appendChild(svgEl("text", { x: 444, y: 125, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, st.ref === "A" ? "3 (Opp)" : "3 (Adj)"));
      svg.appendChild(svgEl("text", { x: 295, y: 212, fill: "var(--text-primary)", "font-size": 14, "font-weight": "700" }, st.ref === "A" ? "4 (Adj)" : "4 (Opp)"));
      svg.appendChild(svgEl("text", { x: 270, y: 108, fill: "var(--svg-curve-primary)", "font-size": 14, "font-weight": "700" }, "5 (Hyp)"));
    },
    takeaway: (st) => st.ref === "A" ? `From $\\angle A$: $\\sin A = \\frac{3}{5},\\; \\cos A = \\frac{4}{5},\\; \\tan A = \\frac{3}{4}$.` : `From $\\angle B$: $\\sin B = \\frac{4}{5} = \\cos A,\\; \\cos B = \\frac{3}{5} = \\sin A$ (cofunctions!).`
  });

  // 15) U8.M2 — Trig Wave Amplitude, Period & Midline Tuner
  registerInteractiveLab("U8.M2", {
    skillId: "U8.S4",
    title: "Trig Wave Amplitude, Period & Midline Tuner",
    initialState: { A: 2, B: 1, D: 0 },
    missions: [
      { prompt: "Mission 1: Set A = 3 to watch the wave peak stretch to ±3.", preset: { A: 1, B: 1, D: 0 }, check: (s) => s.A === 3, doneText: "Amplitude = |A| = 3." },
      { prompt: "Mission 2: Set B = 2 to cut the period in half (2π / 2 = π).", preset: { A: 2, B: 2, D: 0 }, check: (s) => s.B === 2, doneText: "Larger B compresses horizontally (period = 2π/|B|)." },
      { prompt: "Mission 3: Set D = 1 to lift the midline up by 1.", preset: { A: 2, B: 2, D: 1 }, check: (s) => s.D === 1, doneText: "Range shifts to [D - A, D + A]." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("A = 3", () => update({ A: 3 })));
      bar.appendChild(makeBtn("B = 2 (Period π)", () => update({ B: 2 })));
      bar.appendChild(makeBtn("D = +1", () => update({ D: 1 })));
      bar.appendChild(makeBtn("Default", () => update({ A: 2, B: 1, D: 0 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("A", st.A, 1, 4, 1, (v) => update({ A: Math.max(1, v) })));
      body.appendChild(makeNumInput("B", st.B, 1, 4, 1, (v) => update({ B: Math.max(1, v) })));
      body.appendChild(makeNumInput("D", st.D, -2, 2, 1, (v) => update({ D: v })));
    },
    draw(svg, st) {
      const cy = 120;
      svg.appendChild(svgEl("line", { x1: 50, y1: cy, x2: 590, y2: cy, stroke: "var(--svg-grid)" }));
      svg.appendChild(svgEl("line", { x1: 50, y1: cy - st.D * 20, x2: 590, y2: cy - st.D * 20, stroke: "var(--svg-curve-secondary)", "stroke-dasharray": "5 4" }));
      let d = "";
      for (let i = 0; i <= 180; i++) {
        const x = 50 + (i / 180) * 540;
        const rad = (i / 180) * 2 * Math.PI;
        const y = cy - (st.D + st.A * Math.sin(st.B * rad)) * 20;
        d += (d ? " L " : "M ") + `${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      svg.appendChild(svgEl("path", { d, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.8 }));
    },
    takeaway: (st) => `$y = ${st.A}\\sin(${st.B}x) + ${st.D}$: Amplitude $= ${st.A}$, Period $= \\frac{2\\pi}{${st.B}}$, Midline $y = ${st.D}$. (Switch ACT Desmos to **Radians** for $2\\pi$ periods.)`
  });

  // 16) U9.M1 — Permutation vs. Combination Slot Counter
  registerInteractiveLab("U9.M1", {
    skillId: "U9.S3",
    title: "Permutation vs. Combination Slot Counter",
    initialState: { n: 6, r: 3, ordered: true },
    missions: [
      { prompt: "Mission 1: With Order Matters ON, compute ₆P₃ = 6 × 5 × 4 = 120.", preset: { n: 6, r: 3, ordered: true }, check: (s) => s.ordered, doneText: "120 ordered slates." },
      { prompt: "Mission 2: Toggle Order Matters OFF to divide by 3! = 6 → ₆C₃ = 20.", preset: { n: 6, r: 3, ordered: false }, check: (s) => !s.ordered, doneText: "Dividing out 3! = 6 duplicate orderings gives 20 committees." },
      { prompt: "Mission 3: Change n = 5, r = 2 to compare ₅P₂ = 20 vs. ₅C₂ = 10.", preset: { n: 5, r: 2, ordered: false }, check: (s) => s.n === 5 && s.r === 2, doneText: "Combinations are always smaller by a factor of r!." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Order Matters (nPr)", () => update({ ordered: true })));
      bar.appendChild(makeBtn("Unordered (nCr)", () => update({ ordered: false })));
      bar.appendChild(makeBtn("n=5, r=2", () => update({ n: 5, r: 2 })));
    },
    buildCustom(body, st, update) {
      body.appendChild(makeNumInput("n", st.n, 3, 9, 1, (v) => update({ n: Math.max(st.r, v) })));
      body.appendChild(makeNumInput("r", st.r, 1, 5, 1, (v) => update({ r: Math.max(1, Math.min(st.n, v)) })));
    },
    draw(svg, st) {
      let perm = 1, rf = 1;
      for (let i = 0; i < st.r; i++) perm *= (st.n - i);
      for (let i = 2; i <= st.r; i++) rf *= i;
      const val = st.ordered ? perm : perm / rf;
      const boxW = st.r >= 5 ? 80 : 85;
      const gap = st.r >= 5 ? 18 : 25;
      const totalW = st.r * boxW + (st.r - 1) * gap;
      const startX = Math.max(20, (640 - totalW) / 2);
      for (let i = 0; i < st.r; i++) {
        const x = startX + i * (boxW + gap);
        svg.appendChild(svgEl("rect", { x, y: 55, width: boxW, height: 65, rx: 8, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 }));
        svg.appendChild(svgEl("text", { x: x + boxW / 2, y: 95, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 22, "font-weight": "700" }, String(st.n - i)));
      }
      svg.appendChild(svgEl("text", { x: 320, y: 175, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 18, "font-weight": "700" }, st.ordered ? `nPr = ${perm}` : `nCr = ${perm} / ${st.r}! = ${val}`));
    },
    takeaway: (st) => st.ordered ? `Order matters: multiply descending slots ($_{${st.n}}P_{${st.r}}$).` : `Order does not matter: divide by $${st.r}!$ to remove duplicate arrangements ($_{${st.n}}C_{${st.r}}$).`
  });

  // 17) U10.M1 — ACT Testing Desmos Mode & Restriction Simulator (SY2026-2027)
  registerInteractiveLab("U10.M1", {
    skillId: "U10.S1",
    title: "ACT Testing Desmos Mode & Restriction Simulator",
    initialState: { angleMode: "Degrees", complexOn: false, lastCmd: "1/cos(35)" },
    missions: [
      { prompt: "Mission 1: Turn Complex Mode ON, then OFF — notice Angle Mode stays stuck in Radians!", preset: { angleMode: "Degrees", complexOn: false }, check: (s) => !s.complexOn && s.angleMode === "Radians", doneText: "Complex Mode forces Radians and does NOT auto-reset!" },
      { prompt: "Mission 2: Manually click 'Reset to Degrees' to fix the angle mode.", preset: { angleMode: "Radians", complexOn: false }, check: (s) => !s.complexOn && s.angleMode === "Degrees", doneText: "Degrees restored: sin(30) = 0.5." },
      { prompt: "Mission 3: Test a disabled ACT command (sec(35)) vs. valid 1/cos(35).", preset: { angleMode: "Degrees", complexOn: false, lastCmd: "sec(35)" }, check: (s) => s.lastCmd === "1/cos(35)", doneText: "Use 1/sin, 1/cos, 1/tan on ACT Testing Desmos." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Complex ON", () => update({ complexOn: true, angleMode: "Radians" })));
      bar.appendChild(makeBtn("Complex OFF", () => update({ complexOn: false }))); // deliberately leaves Radians!
      bar.appendChild(makeBtn("Reset to Degrees", () => update({ angleMode: "Degrees", complexOn: false })));
      bar.appendChild(makeBtn("Try sec(35)", () => update({ lastCmd: "sec(35)" })));
      bar.appendChild(makeBtn("Use 1/cos(35)", () => update({ lastCmd: "1/cos(35)" })));
    },
    draw(svg, st) {
      const blocked = st.lastCmd === "sec(35)";
      const sin30 = st.angleMode === "Degrees" ? "0.5" : "-0.988 (RADIANS TRAP!)";
      svg.appendChild(svgEl("rect", { x: 45, y: 25, width: 550, height: 175, rx: 10, fill: "none", stroke: blocked ? "var(--svg-error)" : "var(--svg-curve-primary)", "stroke-width": 2.4 }));
      svg.appendChild(svgEl("text", { x: 320, y: 65, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 16, "font-weight": "700" }, `Angle Mode: ${st.angleMode}   |   Complex Mode: ${st.complexOn ? "ON" : "OFF"}`));
      svg.appendChild(svgEl("text", { x: 320, y: 112, "text-anchor": "middle", fill: st.angleMode === "Degrees" ? "var(--svg-curve-primary)" : "var(--svg-error)", "font-size": 15 }, `sin(30) = ${sin30}`));
      svg.appendChild(svgEl("text", { x: 320, y: 158, "text-anchor": "middle", fill: blocked ? "var(--svg-error)" : "var(--svg-curve-secondary)", "font-size": 15, "font-weight": "700" }, blocked ? "sec(35) → DISABLED on SY2026-2027 ACT Desmos!" : "1/cos(35) → VALID ACT Desmos syntax"));
    },
    takeaway: (st) => `ACT Testing Desmos defaults to **Degrees**, disables \`sec/csc/cot/mad/cov/folders/notes\`, and leaves **Radians** on after Complex Mode OFF.`
  });

  // 18) U10.M2 — ACT Desmos Regression & Log Mode Workbench
  registerInteractiveLab("U10.M2", {
    skillId: "U10.S6",
    title: "ACT Desmos Regression & Log Mode Workbench",
    initialState: { model: "exp", logMode: false },
    missions: [
      { prompt: "Mission 1: Inspect y₁ ~ a·b^(x₁) with ACT's default unticked Log Mode.", preset: { model: "exp", logMode: false }, check: (s) => s.model === "exp" && !s.logMode, doneText: "ACT does NOT auto-enable Log Mode." },
      { prompt: "Mission 2: Toggle Log Mode ON to match handheld TI-84 ExpReg on noisy data.", preset: { model: "exp", logMode: false }, check: (s) => s.model === "exp" && s.logMode, doneText: "Log Mode toggled ON manually." },
      { prompt: "Mission 3: Switch to Linear (y₁ ~ m·x₁ + b) to inspect linear regression syntax.", preset: { model: "lin", logMode: false }, check: (s) => s.model === "lin", doneText: "Linear regression syntax verified." }
    ],
    buildControls(bar, st, update) {
      bar.appendChild(makeBtn("Linear (~)", () => update({ model: "lin" })));
      bar.appendChild(makeBtn("Exponential (~)", () => update({ model: "exp" })));
      bar.appendChild(makeBtn("Toggle Log Mode", () => update({ logMode: !st.logMode })));
    },
    draw(svg, st) {
      svg.appendChild(svgEl("rect", { x: 50, y: 35, width: 540, height: 155, rx: 10, fill: "none", stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 }));
      const syntax = st.model === "lin" ? "y₁ ~ m·x₁ + b" : "y₁ ~ a·b^(x₁)";
      svg.appendChild(svgEl("text", { x: 320, y: 80, "text-anchor": "middle", fill: "var(--text-primary)", "font-size": 20, "font-weight": "700" }, syntax));
      svg.appendChild(svgEl("text", { x: 320, y: 128, "text-anchor": "middle", fill: "var(--svg-curve-secondary)", "font-size": 15 }, st.model === "exp" ? `Log Mode Checkbox: ${st.logMode ? "[✓] ON (matches TI-84 ExpReg)" : "[ ] OFF (ACT default)"}` : "Linear regression uses exact least squares"));
      svg.appendChild(svgEl("text", { x: 320, y: 164, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 13 }, "Exact points: (0, 3), (1, 6), (2, 12) → a = 3, b = 2, R² = 1"));
    },
    takeaway: (st) => st.model === "exp" ? `On ACT Testing Desmos, \`Log Mode\` is **not** auto-enabled on \`y₁ ~ a·b^x₁\` — toggle it manually when matching TI-84 ExpReg on noisy data.` : `Type \`y1 ~ m*x1 + b\` after entering points into a Desmos table.`
  });
})(typeof window !== "undefined" ? window : globalThis);
