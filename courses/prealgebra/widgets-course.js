/**
 * Vebert Does Math — Prealgebra Interactive Micro-Labs & Custom Visual Renderers
 * File: courses/prealgebra/widgets-course.js
 * 24 Guided Micro-Labs (U0.M1–U9.M3) + 6 CSS-Tokenized SVG Visual Renderers.
 * Zero hardcoded hex colors (100% print-safe CSS custom properties for Light, Dark & Print).
 */
(function (global) {
  "use strict";
  const CoreWidgets = global.Widgets;
  if (!CoreWidgets) return;

  // =========================================================================
  // 1. SYNCHRONOUS KATEX, RICH TEXT, DIAGRAM SVG & ICON HELPERS
  // =========================================================================

  function renderMath(el, latex, displayMode = false) {
    if (!el) return;
    const str = String(latex ?? "");
    if (global.katex && typeof global.katex.render === "function") {
      try {
        global.katex.render(str, el, { displayMode, throwOnError: false, strict: false });
        return;
      } catch (_) {
        // fallback
      }
    }
    el.textContent = str;
  }

  function renderRichText(container, text) {
    if (!container) return;
    container.textContent = "";
    const parts = String(text ?? "").split(/(\$[^$]+\$)/g);
    parts.forEach((part) => {
      if (!part) return;
      if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
        const span = document.createElement("span");
        renderMath(span, part.slice(1, -1), false);
        container.append(span);
      } else {
        container.append(document.createTextNode(part));
      }
    });
  }

  function rawInputToLatex(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/[\^+\-*/(]$/.test(s)) return null;
    let depth = 0;
    for (const ch of s) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      if (depth < 0) return null;
    }
    if (depth !== 0) return null;
    return s
      .replace(/[\u2212\u2013]/g, "-")
      .replace(/\u2264|<=/g, " \\le ")
      .replace(/\u2265|>=/g, " \\ge ")
      .replace(/\u03c0|\bpi\b/gi, "\\pi")
      .replace(/(\d+(?:\.\d+)?)\s*[\*×·]\s*10\^\(?(-?\d+)\)?/g, "$1 \\times 10^{$2}")
      .replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}")
      .replace(/\u221a(\d+)/g, "\\sqrt{$1}")
      .replace(/\^\((-?\d+)\)/g, "^{$1}")
      .replace(/\^(-?\d+)/g, "^{$1}")
      .replace(/(-?\d+)\s*\/\s*(\d+)/g, "\\frac{$1}{$2}")
      .replace(/[\*·]/g, " \\cdot ");
  }

  // Uniform 18x18 stroke iconography (stroke-width="1.75", currentColor)
  function pinIconSvg() {
    return `<svg class="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
  }

  function undoIconSvg() {
    return `<svg class="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`;
  }

  function resetIconSvg() {
    return `<svg class="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
  }

  function el(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderPrintCoordGrid(params = {}) {
    const size = params.size || 240;
    const min = -8, max = 8, pad = 20, span = size - pad * 2;
    const toPx = (v) => pad + ((v - min) / (max - min)) * span;
    const toPy = (v) => pad + ((max - v) / (max - min)) * span;
    let lines = "";
    for (let v = min; v <= max; v++) {
      const px = toPx(v), py = toPy(v), isAxis = v === 0;
      const stroke = isAxis ? "var(--svg-axis)" : "var(--svg-grid)";
      const sw = isAxis ? 1.8 : 0.7;
      lines += `<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" stroke="${stroke}" stroke-width="${sw}"/>`;
      lines += `<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" stroke="${stroke}" stroke-width="${sw}"/>`;
      if (v % 4 === 0 && v !== 0) {
        lines += `<text x="${px}" y="${toPy(0) + 12}" text-anchor="middle" font-size="9" fill="var(--text-muted)">${v}</text>`;
        lines += `<text x="${toPx(0) - 10}" y="${py + 3}" text-anchor="middle" font-size="9" fill="var(--text-muted)">${v}</text>`;
      }
    }
    let pts = "";
    if (Array.isArray(params.points)) {
      params.points.forEach((p) => {
        pts += `<circle cx="${toPx(p.x)}" cy="${toPy(p.y)}" r="4" fill="var(--accent-indigo)"/>`;
      });
    }
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Coordinate Plane -8 to 8" style="display:block;">
      <rect width="${size}" height="${size}" fill="var(--bg-card)"/>
      ${lines}
      <text x="${size - 10}" y="${toPy(0) - 4}" font-size="10" font-weight="700" fill="var(--svg-axis)">x</text>
      <text x="${toPx(0) + 5}" y="13" font-size="10" font-weight="700" fill="var(--svg-axis)">y</text>
      ${pts}
    </svg>`;
  }

  function renderProblemSvg(svgData) {
    if (!svgData || !svgData.type) return "";
    const p = svgData.params || {};
    if (svgData.type === "numberLine") {
      const min = p.min !== undefined ? p.min : -10;
      const max = p.max !== undefined ? p.max : 10;
      const b = p.boundary !== undefined ? p.boundary : 0;
      const toX = (v) => 30 + ((v - min) / (max - min)) * 340;
      const bx = toX(b);
      let ticks = "";
      for (let v = min; v <= max; v += 2) {
        const x = toX(v);
        ticks += `<line x1="${x}" y1="36" x2="${x}" y2="46" stroke="${v === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${v === 0 ? 2 : 1}"/>`;
        ticks += `<text x="${x}" y="60" text-anchor="middle" font-size="10" fill="var(--text-muted)" class="tabular">${v}</text>`;
      }
      const rayEnd = p.direction === "right" ? 378 : 22;
      const arrow = p.direction === "right"
        ? `<polygon points="384,41 374,36 374,46" fill="var(--accent-teal)"/>`
        : `<polygon points="16,41 26,36 26,46" fill="var(--accent-teal)"/>`;
      const circleFill = p.inclusive ? "var(--accent-teal)" : "var(--bg-card)";
      return `<svg viewBox="0 0 400 72" width="400" height="72" role="img" aria-label="Number line graph" style="max-width:100%; height:auto; display:block; margin:0.5rem auto;">
        <line x1="20" y1="41" x2="380" y2="41" stroke="var(--svg-axis)" stroke-width="1.8"/>
        ${ticks}
        <line x1="${bx}" y1="41" x2="${rayEnd}" y2="41" stroke="var(--accent-teal)" stroke-width="4"/>
        ${arrow}
        <circle cx="${bx}" cy="41" r="6" fill="${circleFill}" stroke="var(--accent-teal)" stroke-width="2.5"/>
        <text x="${bx}" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)" class="tabular">${b}</text>
      </svg>`;
    }
    if (svgData.type === "coordGrid") return renderPrintCoordGrid({ size: 210, points: p.points || [] });
    if (svgData.type === "rightTriangle") {
      return `<svg viewBox="0 0 280 150" width="280" height="150" role="img" aria-label="Right triangle diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <polygon points="65,122 225,122 65,30" fill="var(--tint-teal)" stroke="var(--svg-axis)" stroke-width="2"/>
        <rect x="65" y="108" width="14" height="14" fill="none" stroke="var(--accent-crimson)" stroke-width="1.8"/>
        <text x="54" y="80" text-anchor="end" font-size="13" font-weight="700" fill="var(--text-primary)">${p.a}</text>
        <text x="145" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">${p.b}</text>
        <text x="160" y="66" text-anchor="start" font-size="13" font-weight="700" fill="var(--accent-crimson)">${p.c}</text>
      </svg>`;
    }
    if (svgData.type === "circle") {
      const dim = p.showDiameter ? `d = ${2 * p.r}` : `r = ${p.r}`;
      const line = p.showDiameter
        ? `<line x1="60" y1="68" x2="160" y2="68" stroke="var(--accent-crimson)" stroke-width="2.5"/>`
        : `<line x1="110" y1="68" x2="160" y2="68" stroke="var(--accent-teal)" stroke-width="2.5"/>`;
      return `<svg viewBox="0 0 220 136" width="220" height="136" role="img" aria-label="Circle diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <circle cx="110" cy="68" r="50" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2"/>
        ${line}
        <circle cx="110" cy="68" r="3" fill="var(--svg-axis)"/>
        <text x="${p.showDiameter ? 110 : 135}" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-primary)">${dim}</text>
      </svg>`;
    }
    if (svgData.type === "cylinder") {
      const dim = p.showDiameter ? `d = ${2 * p.r}` : `r = ${p.r}`;
      return `<svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Cylinder diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <ellipse cx="100" cy="34" rx="46" ry="14" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2"/>
        <line x1="54" y1="34" x2="54" y2="114" stroke="var(--accent-indigo)" stroke-width="2"/>
        <line x1="146" y1="34" x2="146" y2="114" stroke="var(--accent-indigo)" stroke-width="2"/>
        <path d="M54 114 A46 14 0 0 0 146 114" fill="none" stroke="var(--accent-indigo)" stroke-width="2"/>
        <path d="M54 114 A46 14 0 0 1 146 114" fill="none" stroke="var(--svg-grid)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <line x1="${p.showDiameter ? 54 : 100}" y1="34" x2="146" y2="34" stroke="var(--accent-crimson)" stroke-width="2"/>
        <text x="100" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-crimson)">${dim}</text>
        <text x="158" y="78" font-size="12" font-weight="700" fill="var(--text-primary)">h = ${p.h}</text>
      </svg>`;
    }
    if (svgData.type === "anglePair") {
      if (p.kind === "vertical") {
        return `<svg viewBox="0 0 260 120" width="260" height="120" role="img" aria-label="Vertical angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
          <line x1="30" y1="22" x2="230" y2="98" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="30" y1="98" x2="230" y2="22" stroke="var(--svg-axis)" stroke-width="2"/>
          <text x="64" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">Angle 1</text>
          <text x="196" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">Angle 2</text>
        </svg>`;
      }
      if (p.kind === "comp") {
        return `<svg viewBox="0 0 220 120" width="220" height="120" role="img" aria-label="Complementary angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
          <line x1="45" y1="100" x2="190" y2="100" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="45" y1="100" x2="45" y2="18" stroke="var(--svg-axis)" stroke-width="2"/>
          <line x1="45" y1="100" x2="155" y2="30" stroke="var(--accent-indigo)" stroke-width="2"/>
          <rect x="45" y="86" width="14" height="14" fill="none" stroke="var(--accent-crimson)" stroke-width="1.6"/>
          <text x="95" y="45" font-size="11" font-weight="700" fill="var(--accent-teal)">∠1</text>
          <text x="132" y="86" font-size="11" font-weight="700" fill="var(--accent-indigo)">∠2</text>
        </svg>`;
      }
      return `<svg viewBox="0 0 260 100" width="260" height="100" role="img" aria-label="Supplementary angles diagram" style="max-width:100%; height:auto; display:block; margin:0.45rem auto;">
        <line x1="20" y1="80" x2="240" y2="80" stroke="var(--svg-axis)" stroke-width="2"/>
        <line x1="130" y1="80" x2="185" y2="18" stroke="var(--accent-indigo)" stroke-width="2"/>
        <text x="86" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-teal)">∠1</text>
        <text x="176" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-indigo)">∠2</text>
      </svg>`;
    }
    return "";
  }

  // =========================================================================
  // 2. SHARED 5-PART GUIDED MICRO-LAB FRAME BUILDER (02c Section 2)
  // =========================================================================

  function renderMicroLabFrame(shell, cfg) {
    shell.innerHTML = "";
    shell.className = "widget-shell micro-lab";
    shell.setAttribute("data-lab-id", cfg.id);

    // 1. Header Bar
    const header = el("div", { class: "widget-header" });
    const titleBox = el("div");
    titleBox.innerHTML = `<span class="badge badge-indigo">${cfg.skill}</span> <strong style="margin-left:0.3rem;">${cfg.title}</strong>`;
    const actions = el("div", { class: "no-print", style: "display:flex; gap:0.35rem; align-items:center;" });
    if (cfg.onUndo) {
      actions.append(el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        disabled: cfg.canUndo ? null : "true",
        "aria-label": "Undo last step",
        html: `${undoIconSvg()}<span>Undo</span>`,
        onclick: cfg.onUndo
      }));
    }
    actions.append(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        "aria-label": "Reset lab",
        html: `${resetIconSvg()}<span>Reset</span>`,
        onclick: cfg.onReset
      }),
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        "data-pin-skill": cfg.skill,
        "data-pin-seed": String(cfg.seed || 1001),
        "data-pin-variant": cfg.id,
        "aria-label": "Pin for Check-In",
        html: `${pinIconSvg()}<span>Pin</span>`,
        onclick: () => cfg.onPin && cfg.onPin({
          skill: cfg.skill,
          seed: cfg.seed || 1001,
          mode: "practice",
          variant: cfg.id,
          userAns: "",
          context: `${cfg.title} (Example ${(cfg.missionIndex || 0) + 1})`
        })
      })
    );
    header.append(titleBox, actions);
    shell.append(header);

    // 2. Goal + Numbered Mission Box
    const mBox = el("div", { class: "lab-mission-box no-print" });
    const goalEl = el("div", { class: "lab-goal" });
    renderRichText(goalEl, `Goal: ${cfg.goal}`);
    const stepRow = el("div", { class: "lab-step-row" });
    const stepText = el("div", { class: "lab-step-text" });
    const total = Math.max(1, cfg.totalSteps || 2);
    const cur = Math.min(total, Math.max(1, (cfg.stepIndex || 0) + 1));
    const stepPrefix = cfg.missionComplete ? "Done! " : `Step ${cur} of ${total}: `;
    const strong = el("strong", {}, stepPrefix);
    const bodySpan = el("span");
    renderRichText(bodySpan, cfg.stepText || "");
    stepText.append(strong, bodySpan);

    const dots = el("div", { class: "lab-progress-dots", "aria-label": `Step ${cur} of ${total}` });
    for (let i = 0; i < total; i++) {
      const cls = cfg.missionComplete || i < (cfg.stepIndex || 0) ? "lab-dot done" : i === (cfg.stepIndex || 0) ? "lab-dot active" : "lab-dot";
      dots.append(el("span", { class: cls }));
    }
    stepRow.append(stepText, dots);
    mBox.append(goalEl, stepRow);
    shell.append(mBox);

    // 3. Interactive Visual Stage
    const stageWrap = el("div", { class: "widget-stage" });
    if (cfg.buildStage) cfg.buildStage(stageWrap);
    shell.append(stageWrap);

    if (cfg.buildControls) {
      const ctrlWrap = el("div", { class: "lab-controls no-print" });
      cfg.buildControls(ctrlWrap);
      shell.append(ctrlWrap);
    }

    // 4. Live Math + "What Just Happened?" Takeaway Strip
    const take = el("div", { class: "lab-takeaway" + (cfg.takeawayTone ? " tone-" + cfg.takeawayTone : ""), "aria-live": "polite" });
    take.append(el("div", { class: "lab-takeaway-label" }, "What Just Happened?"));
    if (cfg.takeawayLatex) {
      const mEl = el("div", { class: "lab-takeaway-math" });
      renderMath(mEl, cfg.takeawayLatex, false);
      take.append(mEl);
    }
    const tEl = el("div", { class: "lab-takeaway-text" });
    renderRichText(tEl, cfg.takeawayText || "");
    take.append(tEl);
    shell.append(take);

    // 5. Calm Footer Bar (Next Example + Collapsed "Try Your Own Numbers")
    const footer = el("div", { class: "lab-footer no-print" });
    const leftFoot = el("div", { style: "display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;" });
    if (cfg.missionCount > 1) {
      const idx = cfg.missionIndex || 0;
      const nextBtn = el("button", {
        class: "btn btn-sm " + (cfg.missionComplete ? "btn-primary" : ""),
        type: "button",
        "data-next-action": cfg.missionComplete ? "true" : null,
        onclick: cfg.onNextMission || (cfg.onSelectMission ? () => cfg.onSelectMission((idx + 1) % cfg.missionCount) : null)
      }, `Next Example (${((idx + 1) % cfg.missionCount) + 1}/${cfg.missionCount}) →`);
      leftFoot.append(el("span", { class: "badge" }, `Example ${idx + 1} of ${cfg.missionCount}`), nextBtn);
    }
    footer.append(leftFoot);

    if (cfg.buildExplore) {
      const expBtn = el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        "aria-expanded": String(Boolean(cfg.exploreOpen)),
        onclick: cfg.onToggleExplore
      }, cfg.exploreOpen ? "Hide Custom Numbers" : (cfg.exploreLabel || "Try Your Own Numbers"));
      footer.append(expBtn);
    }
    shell.append(footer);

    if (cfg.buildExplore && cfg.exploreOpen) {
      const drawer = el("div", { class: "lab-explore-drawer no-print" });
      cfg.buildExplore(drawer);
      shell.append(drawer);
    }
  }

  function attachCtrlZ(shell, undoFn) {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (shell.contains(document.activeElement)) {
          e.preventDefault();
          undoFn();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }

  // =========================================================================
  // 4. BATCH 1 GUIDED MICRO-LABS: UNITS 0–2 (U0.M1–U2.M2)
  // =========================================================================

  // U0.M1 — My Slow Facts Grid (U0.S1)
  function createU0M1(container, options = {}) {
    let selected = null;
    let exploreOpen = false;
    const shell = el("section");

    function render() {
      const prof = global.Sync ? global.Sync.getProfile() : { u0Heatmap: {} };
      const map = prof.u0Heatmap || {};
      const a = selected ? selected.a : 7;
      const b = selected ? selected.b : 8;
      const halfB = Math.floor(b / 2);
      const trick = b % 2 === 0
        ? `$${a} \\times ${b}$ is just $${a} \\times ${halfB}$ doubled: $${a * halfB} + ${a * halfB} = ${a * b}$.`
        : `$${a} \\times ${b}$ is $${a} \\times ${b - 1} + ${a} = ${a * (b - 1)} + ${a} = ${a * b}$.`;

      renderMicroLabFrame(shell, {
        id: "U0.M1",
        skill: "U0.S1",
        seed: a * 100 + b,
        title: "My Slow Facts Grid",
        goal: "Spot the handful of multiplication facts that slow you down so you only practice what you actually need.",
        missionCount: 1,
        missionIndex: 0,
        stepIndex: selected ? 1 : 0,
        totalSteps: 2,
        missionComplete: Boolean(selected),
        stepText: selected
          ? `Notice its mirror twin ($${b} \\times ${a}$) lit up too — learning one fixes both.`
          : "Click any square on your grid (try $7 \\times 8$ or any red/yellow square).",
        takeawayLatex: `${a} \\times ${b} = ${b} \\times ${a} = ${a * b}`,
        takeawayText: selected ? trick : "Click a square above to see a fast mental breakup trick for that fact.",
        takeawayTone: selected ? "teal" : "",
        onPin: options.onPin,
        onReset: () => { selected = null; render(); },
        exploreOpen,
        exploreLabel: "Quick Fact Warm-Up",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const cellSz = 26, pad = 28, svgW = pad + 12 * cellSz + 10, svgH = pad + 12 * cellSz + 10;
          let svg = `<rect width="${svgW}" height="${svgH}" fill="var(--bg-card)"/>`;
          for (let i = 1; i <= 12; i++) {
            svg += `<text x="${pad + (i - 0.5) * cellSz}" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">${i}</text>`;
            svg += `<text x="14" y="${pad + (i - 0.5) * cellSz + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">${i}</text>`;
          }
          for (let r = 1; r <= 12; r++) {
            for (let c = 1; c <= 12; c++) {
              const ms = map[`${r}x${c}`] || map[`${c}x${r}`];
              let fill = "var(--bg-card)", tFill = "var(--text-primary)";
              if (ms !== undefined) {
                if (ms < 2000) { fill = "var(--tint-teal)"; tFill = "var(--accent-teal)"; }
                else if (ms <= 4000) { fill = "var(--tint-amber)"; tFill = "var(--accent-amber)"; }
                else { fill = "var(--tint-crimson)"; tFill = "var(--accent-crimson)"; }
              }
              const isSel = selected && ((r === selected.a && c === selected.b) || (r === selected.b && c === selected.a));
              const stroke = isSel ? "var(--accent-indigo)" : "var(--svg-grid)";
              const x = pad + (c - 1) * cellSz, y = pad + (r - 1) * cellSz;
              svg += `<g class="hm-cell" data-r="${r}" data-c="${c}" tabindex="0" role="button" aria-label="${r} times ${c} equals ${r * c}" style="cursor:pointer;">
                <rect x="${x}" y="${y}" width="${cellSz - 2}" height="${cellSz - 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 2.4 : 1}"/>
                <text x="${x + (cellSz - 2) / 2}" y="${y + 16}" text-anchor="middle" font-size="10" font-weight="600" fill="${tFill}" class="tabular">${r * c}</text>
              </g>`;
            }
          }
          stage.innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="My Slow Facts 12 by 12 Grid">${svg}</svg>`;
          stage.querySelectorAll(".hm-cell").forEach((g) => {
            const pick = () => { selected = { a: Number(g.dataset.r), b: Number(g.dataset.c) }; render(); };
            g.addEventListener("click", pick);
            g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
          });
        },
        buildControls: (ctrl) => {
          ctrl.innerHTML = `<span class="badge badge-teal">&lt;2s Fast</span> <span class="badge badge-amber">2–4s Slow</span> <span class="badge badge-crimson">&gt;4s Focus Here</span>`;
          if (!selected) {
            ctrl.append(el("button", {
              class: "move-chip",
              type: "button",
              "data-next-action": "true",
              onclick: () => { selected = { a: 7, b: 8 }; render(); }
            }, "Inspect 7 × 8"));
          }
        },
        buildExplore: (drawer) => {
          drawer.append(el("span", { class: "muted", style: "font-size:0.88rem;" }, "Tap any tricky pair to see its breakup trick:"));
          [[6, 7], [7, 8], [8, 9], [7, 12], [9, 12]].forEach(([x, y]) => {
            drawer.append(el("button", { class: "factor-chip", type: "button", onclick: () => { selected = { a: x, b: y }; render(); } }, `${x} × ${y}`));
          });
        }
      });
    }
    render();
    container.append(shell);
    return {
      loadMission: () => { selected = null; render(); },
      toggleExplore: (open) => { exploreOpen = open !== undefined ? Boolean(open) : !exploreOpen; render(); },
      reset: () => { selected = null; render(); },
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U0.M2 — Factor Tree Builder (U0.S2 / U0.S3)
  function createU0M2(container, options = {}) {
    const missions = [72, 108, 91];
    let mIdx = options.initialMission || 0;
    let rootVal = missions[mIdx];
    let tree = { id: "r", val: rootVal, left: null, right: null };
    let selectedId = "r";
    let collapsed = false;
    let history = [];
    let exploreOpen = false;
    let customMsg = "";
    const shell = el("section");

    function isPrimeNum(n) {
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    }
    function findNode(n, id) {
      if (n.id === id) return n;
      return (n.left && findNode(n.left, id)) || (n.right && findNode(n.right, id)) || null;
    }
    function firstCompositeLeaf(n) {
      if (!n.left && !n.right) return isPrimeNum(n.val) ? null : n;
      return firstCompositeLeaf(n.left) || firstCompositeLeaf(n.right);
    }
    function collectLeaves(n, acc = []) {
      if (!n.left && !n.right) acc.push(n.val);
      else { collectLeaves(n.left, acc); collectLeaves(n.right, acc); }
      return acc;
    }
    function initNum(n) {
      rootVal = n;
      tree = { id: "r", val: n, left: null, right: null };
      selectedId = "r";
      collapsed = false;
      history = [];
      customMsg = "";
    }
    function splitSelected(a, b) {
      const target = findNode(tree, selectedId) || firstCompositeLeaf(tree);
      if (!target || isPrimeNum(target.val)) return;
      if (Number.isInteger(a) && Number.isInteger(b) && a > 1 && b > 1 && a * b === target.val) {
        history.push(JSON.parse(JSON.stringify(tree)));
        target.left = { id: target.id + "L", val: a, left: null, right: null };
        target.right = { id: target.id + "R", val: b, left: null, right: null };
        const nextComp = firstCompositeLeaf(tree);
        selectedId = nextComp ? nextComp.id : null;
        customMsg = `Split $${target.val} = ${a} \\cdot ${b}$.`;
        render();
      } else {
        customMsg = `Try two whole numbers greater than 1 that multiply to $${target.val}$.`;
        render();
      }
    }
    function undo() {
      if (!history.length) return;
      tree = history.pop();
      collapsed = false;
      const nc = firstCompositeLeaf(tree);
      selectedId = nc ? nc.id : null;
      customMsg = "Undid last split.";
      render();
    }

    function render() {
      const compLeaf = firstCompositeLeaf(tree);
      const activeNode = (selectedId && findNode(tree, selectedId)) || compLeaf;
      const allPrime = !compLeaf;
      const leaves = collectLeaves(tree);
      const counts = {};
      leaves.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
      const primes = Object.keys(counts).map(Number).sort((a, b) => a - b);
      const expTex = `${rootVal} = ` + primes.map((p) => (counts[p] === 1 ? `${p}` : `${p}^{${counts[p]}}`)).join(" \\cdot ");
      const stepIdx = !allPrime ? (history.length === 0 ? 0 : 1) : (collapsed ? 2 : 2);

      renderMicroLabFrame(shell, {
        id: "U0.M2",
        skill: "U0.S3",
        seed: rootVal,
        title: "Factor Tree Builder",
        goal: "Break a number all the way down until only prime numbers are left.",
        missionCount: missions.length,
        missionIndex: mIdx,
        stepIndex: stepIdx,
        totalSteps: 3,
        missionComplete: allPrime && collapsed,
        stepText: !allPrime
          ? `Click a Quick-Try divisor below (or enter a factor pair) to split the glowing yellow $${activeNode.val}$.`
          : !collapsed
          ? "Every bottom circle is prime (teal)! Click Write with Exponents to group matching primes."
          : `Finished! Every prime leaf combined cleanly into $${expTex}$.`,
        takeawayLatex: collapsed ? expTex : `${rootVal} = ${leaves.join(" \\cdot ")}`,
        takeawayText: customMsg || (allPrime ? "All bottom leaves are prime numbers — no composite numbers left!" : `Composite numbers (yellow) still divide evenly; prime numbers (teal) cannot be split further.`),
        takeawayTone: collapsed ? "teal" : allPrime ? "teal" : "",
        canUndo: history.length > 0,
        onUndo: undo,
        onPin: options.onPin,
        onReset: () => { initNum(rootVal); render(); },
        onNextMission: () => { mIdx = (mIdx + 1) % missions.length; initNum(missions[mIdx]); render(); },
        exploreOpen,
        exploreLabel: "Try Your Own Number (12–144)",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const nodesList = [], edgesList = [];
          function layout(node, depth, xMin, xMax) {
            const x = (xMin + xMax) / 2, y = 32 + depth * 56;
            nodesList.push({ node, x, y });
            if (node.left && node.right) {
              const mid = (xMin + xMax) / 2;
              edgesList.push({ x1: x, y1: y + 18, x2: (xMin + mid) / 2, y2: 32 + (depth + 1) * 56 - 18 });
              edgesList.push({ x1: x, y1: y + 18, x2: (mid + xMax) / 2, y2: 32 + (depth + 1) * 56 - 18 });
              layout(node.left, depth + 1, xMin, mid);
              layout(node.right, depth + 1, mid, xMax);
            }
          }
          layout(tree, 0, 20, 660);
          let svg = `<rect width="680" height="240" fill="var(--bg-card)"/>`;
          edgesList.forEach((e) => { svg += `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="var(--svg-axis)" stroke-width="2"/>`; });
          nodesList.forEach(({ node, x, y }) => {
            const isLeaf = !node.left && !node.right;
            const prime = isPrimeNum(node.val);
            const isSel = activeNode && activeNode.id === node.id;
            const fill = isLeaf ? (prime ? "var(--tint-teal)" : "var(--tint-amber)") : "var(--bg-card)";
            const stroke = isSel ? "var(--accent-indigo)" : isLeaf ? (prime ? "var(--accent-teal)" : "var(--accent-amber)") : "var(--svg-axis)";
            const tFill = isLeaf ? (prime ? "var(--accent-teal)" : "var(--accent-amber)") : "var(--text-primary)";
            svg += `<g class="ft-node" data-id="${node.id}" ${isLeaf && !prime ? 'tabindex="0" role="button" style="cursor:pointer;"' : ""}>
              <circle cx="${x}" cy="${y}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 3 : 2}"/>
              <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${tFill}" class="tabular">${node.val}</text>
            </g>`;
          });
          stage.innerHTML = `<svg viewBox="0 0 680 240" role="img" aria-label="Factor Tree Builder">${svg}</svg>`;
          stage.querySelectorAll(".ft-node[role='button']").forEach((g) => {
            const pick = () => { selectedId = g.dataset.id; render(); };
            g.addEventListener("click", pick);
            g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
          });
        },
        buildControls: (ctrl) => {
          if (!allPrime && activeNode) {
            ctrl.append(el("span", { style: "font-size:0.88rem; font-weight:600;" }, `Quick-Try Divisors for ${activeNode.val}:`));
            let pulsed = false;
            [2, 3, 5, 7].forEach((d) => {
              const fits = activeNode.val % d === 0 && activeNode.val !== d;
              const isNext = fits && !pulsed;
              if (isNext) pulsed = true;
              ctrl.append(el("button", {
                class: "factor-chip" + (fits ? "" : " dimmed"),
                type: "button",
                "data-next-action": isNext ? "true" : null,
                onclick: () => {
                  if (fits) splitSelected(d, activeNode.val / d);
                  else { customMsg = `${activeNode.val} ÷ ${d} leaves a remainder — try another divisor!`; render(); }
                }
              }, `÷ ${d}`));
            });
          } else if (allPrime && !collapsed) {
            ctrl.append(el("button", {
              class: "btn btn-primary btn-sm",
              type: "button",
              "data-next-action": "true",
              onclick: () => { collapsed = true; customMsg = `Grouped matching primes into exponents: $${expTex}$.`; render(); }
            }, "Write with Exponents"));
          }
        },
        buildExplore: (drawer) => {
          const inp = el("input", { class: "input", type: "number", min: "12", max: "144", value: String(rootVal), style: "max-width:110px;", "aria-label": "Custom composite number" });
          const go = el("button", {
            class: "btn btn-sm btn-primary",
            type: "button",
            onclick: () => {
              const v = Number(inp.value);
              if (Number.isInteger(v) && v >= 12 && v <= 144 && !isPrimeNum(v)) { initNum(v); render(); }
              else { customMsg = "Pick a composite whole number between 12 and 144."; render(); }
            }
          }, "Build Tree");
          drawer.append(el("span", { class: "muted", style: "font-size:0.86rem;" }, "Number (12–144):"), inp, go);
        }
      });
    }
    const cleanKey = attachCtrlZ(shell, undo);
    render();
    container.append(shell);
    return {
      loadMission: (i) => { mIdx = i % missions.length; initNum(missions[mIdx]); render(); },
      toggleExplore: (open) => { exploreOpen = open !== undefined ? Boolean(open) : !exploreOpen; render(); },
      reset: () => { initNum(rootVal); render(); },
      undo,
      destroy: () => { cleanKey(); container.innerHTML = ""; }
    };
  }

  // U1.M1 — Distance from Zero Ruler (U1.S1)
  function createU1M1(container, options = {}) {
    let val = -6;
    let flippedOnce = false;
    let exploreOpen = false;
    const shell = el("section");

    function toX(v) { return 40 + ((v + 12) / 24) * 600; }

    function render() {
      const dist = Math.abs(val);
      renderMicroLabFrame(shell, {
        id: "U1.M1",
        skill: "U1.S1",
        seed: 1101,
        title: "Distance from Zero Ruler",
        goal: "See why absolute value is always positive — it just measures distance from zero.",
        missionCount: 1,
        missionIndex: 0,
        stepIndex: flippedOnce ? 1 : 0,
        totalSteps: 2,
        missionComplete: flippedOnce,
        stepText: flippedOnce
          ? `Both $${-dist}$ and $+${dist}$ are exactly $${dist}$ steps from $0$, so $|${val}| = ${dist}$.`
          : `Count how many steps $${val}$ is from $0$, then click Flip Sign to jump to its opposite.`,
        takeawayLatex: `|${val}| = ${dist}`,
        takeawayText: flippedOnce
          ? `Flipping the sign jumped to $${val}$, and the distance bracket stayed $${dist}$ steps from zero.`
          : `$${val}$ sits $${dist}$ steps ${val < 0 ? "left" : "right"} of zero.`,
        takeawayTone: flippedOnce ? "teal" : "",
        onPin: options.onPin,
        onReset: () => { val = -6; flippedOnce = false; render(); },
        exploreOpen,
        exploreLabel: "Try Your Own Number",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          let ticks = "";
          for (let i = -12; i <= 12; i++) {
            const x = toX(i), maj = i % 2 === 0;
            ticks += `<line x1="${x}" y1="${maj ? 82 : 86}" x2="${x}" y2="${maj ? 98 : 94}" stroke="${i === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${i === 0 ? 2.6 : 1.2}"/>`;
            if (maj) ticks += `<text x="${x}" y="114" text-anchor="middle" font-size="11" font-weight="${i === 0 ? 700 : 500}" fill="var(--text-muted)" class="tabular">${i}</text>`;
          }
          const x0 = toX(0), xv = toX(val), mid = (x0 + xv) / 2;
          const color = val < 0 ? "var(--accent-crimson)" : "var(--accent-teal)";
          stage.innerHTML = `<svg viewBox="0 0 680 135" role="img" aria-label="Distance from Zero Ruler">
            <rect width="680" height="135" fill="var(--bg-card)"/>
            <line x1="28" y1="90" x2="652" y2="90" stroke="var(--svg-axis)" stroke-width="2"/>
            ${ticks}
            <line x1="${x0}" y1="54" x2="${xv}" y2="54" stroke="var(--accent-indigo)" stroke-width="3"/>
            <line x1="${x0}" y1="48" x2="${x0}" y2="62" stroke="var(--accent-indigo)" stroke-width="2"/>
            <line x1="${xv}" y1="48" x2="${xv}" y2="62" stroke="var(--accent-indigo)" stroke-width="2"/>
            <text x="${mid}" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent-indigo)" class="tabular">Distance = ${dist} steps</text>
            <circle cx="${xv}" cy="90" r="8" fill="${color}"/>
          </svg>`;
        },
        buildControls: (ctrl) => {
          ctrl.append(
            el("button", { class: "move-chip", type: "button", onclick: () => { val = Math.max(-12, val - 1); render(); } }, "Move Left (−1)"),
            el("button", {
              class: "btn btn-primary btn-sm",
              type: "button",
              "data-next-action": !flippedOnce ? "true" : null,
              onclick: () => { val = -val; flippedOnce = true; render(); }
            }, "Flip to Opposite Sign"),
            el("button", { class: "move-chip", type: "button", onclick: () => { val = Math.min(12, val + 1); render(); } }, "Move Right (+1)")
          );
        },
        buildExplore: (drawer) => {
          [-10, -4, 0, 5, 9].forEach((n) => {
            drawer.append(el("button", { class: "factor-chip", type: "button", onclick: () => { val = n; render(); } }, `Set ${n}`));
          });
        }
      });
    }
    render();
    container.append(shell);
    return {
      loadMission: () => { val = -6; flippedOnce = false; render(); },
      toggleExplore: (open) => { exploreOpen = open !== undefined ? Boolean(open) : !exploreOpen; render(); },
      reset: () => { val = -6; flippedOnce = false; render(); },
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U1.M2 — Number Line Mover (U1.S2)
  function createU1M2(container, options = {}) {
    const missions = [
      { a: 3, op: "-", b: -4 },
      { a: -6, op: "-", b: 4 },
      { a: -8, op: "+", b: 3 }
    ];
    let mIdx = options.initialMission || 0;
    let a = missions[mIdx].a, op = missions[mIdx].op, b = missions[mIdx].b;
    let moved = false;
    let exploreOpen = false;
    const shell = el("section");

    function toX(v) { return 30 + ((v + 20) / 40) * 620; }
    function loadM(i) {
      mIdx = i % missions.length;
      a = missions[mIdx].a; op = missions[mIdx].op; b = missions[mIdx].b;
      moved = false;
      render();
    }

    function render() {
      const effB = op === "-" ? -b : b;
      const sum = a + effB;
      const bDisp = b < 0 ? `(${b})` : String(b);
      const effDisp = effB < 0 ? `(${effB})` : String(effB);
      const tex = moved
        ? (op === "-" ? `${a} - ${bDisp} = ${a} + ${effDisp} = ${sum}` : `${a} + ${bDisp} = ${sum}`)
        : `${a} ${op} ${bDisp}`;

      renderMicroLabFrame(shell, {
        id: "U1.M2",
        skill: "U1.S2",
        seed: 1200 + mIdx,
        title: "Number Line Mover",
        goal: "Watch which way the arrow moves when you add or subtract negative numbers.",
        missionCount: missions.length,
        missionIndex: mIdx,
        stepIndex: moved ? 1 : 0,
        totalSteps: 2,
        missionComplete: moved,
        stepText: moved
          ? "Read the rewrite below to see why the arrow landed there, or try the Next Example."
          : `First arrow lands at $${a}$. Click ${op === "-" ? "Flip & Slide" : "Watch It Move"} to apply $${op} ${bDisp}$.`,
        takeawayLatex: tex,
        takeawayText: moved
          ? (op === "-"
            ? `Flipping $${b}$ turned subtraction into moving $${Math.abs(effB)}$ steps ${effB >= 0 ? "right" : "left"}: $${a} - ${bDisp} = ${sum}$.`
            : `Starting at $${a}$ and moving $${Math.abs(b)}$ steps ${b >= 0 ? "right" : "left"} lands at $${sum}$.`)
          : `Ready to start at $${a}$. Click the glowing button to watch the second arrow.`,
        takeawayTone: moved ? "teal" : "",
        onPin: options.onPin,
        onReset: () => { moved = false; render(); },
        onNextMission: () => loadM(mIdx + 1),
        exploreOpen,
        exploreLabel: "Try Your Own Numbers",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          let ticks = "";
          for (let v = -20; v <= 20; v += 2) {
            const x = toX(v), maj = v % 5 === 0 || v === 0;
            ticks += `<line x1="${x}" y1="${maj ? 124 : 128}" x2="${x}" y2="${maj ? 140 : 136}" stroke="${v === 0 ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${v === 0 ? 2.5 : 1.1}"/>`;
            if (v % 4 === 0) ticks += `<text x="${x}" y="156" text-anchor="middle" font-size="11" fill="var(--text-muted)" class="tabular">${v}</text>`;
          }
          const drawArrow = (x1, x2, y, col, lbl) => {
            if (Math.abs(x2 - x1) < 1) return "";
            const dir = x2 > x1 ? 1 : -1;
            return `<g class="vec-flip"><line x1="${x1}" y1="${y}" x2="${x2 - dir * 7}" y2="${y}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>
              <polygon points="${x2},${y} ${x2 - dir * 9},${y - 5} ${x2 - dir * 9},${y + 5}" fill="${col}"/>
              <text x="${(x1 + x2) / 2}" y="${y - 9}" text-anchor="middle" font-size="12" font-weight="700" fill="${col}" class="tabular">${lbl}</text></g>`;
          };
          const a1 = drawArrow(toX(0), toX(a), 94, a >= 0 ? "var(--accent-teal)" : "var(--accent-crimson)", `Start: ${a}`);
          const a2 = moved ? drawArrow(toX(a), toX(sum), 54, effB >= 0 ? "var(--accent-teal)" : "var(--accent-crimson)", op === "-" ? `Flipped: ${effB >= 0 ? "+" + effB : effB}` : `${b >= 0 ? "+" + b : b}`) : "";
          stage.innerHTML = `<svg viewBox="0 0 680 175" role="img" aria-label="Number Line Mover">
            <rect width="680" height="175" fill="var(--bg-card)"/>
            <line x1="22" y1="132" x2="658" y2="132" stroke="var(--svg-axis)" stroke-width="2"/>
            ${ticks}${a1}${a2}
            <circle cx="${toX(moved ? sum : a)}" cy="132" r="6" fill="var(--accent-indigo)"/>
          </svg>`;
        },
        buildControls: (ctrl) => {
          ctrl.append(el("button", {
            class: "btn btn-primary btn-sm",
            type: "button",
            "data-next-action": !moved ? "true" : null,
            onclick: () => { moved = !moved; render(); }
          }, moved ? "Replay Move" : (op === "-" ? "Flip & Slide" : "Watch It Move")));
        },
        buildExplore: (drawer) => {
          const mkBtn = (lbl, fn) => el("button", { class: "factor-chip", type: "button", onclick: () => { fn(); moved = false; render(); } }, lbl);
          drawer.append(
            el("span", { class: "muted", style: "font-size:0.84rem;" }, `Start=${a}:`),
            mkBtn("−1", () => { a = Math.max(-10, a - 1); }),
            mkBtn("+1", () => { a = Math.min(10, a + 1); }),
            mkBtn(`Switch to ${op === "-" ? "+" : "−"}`, () => { op = op === "-" ? "+" : "-"; }),
            el("span", { class: "muted", style: "font-size:0.84rem;" }, `Second=${b}:`),
            mkBtn("−1", () => { b = Math.max(-10, b - 1); }),
            mkBtn("+1", () => { b = Math.min(10, b + 1); })
          );
        }
      });
    }
    render();
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (open) => { exploreOpen = open !== undefined ? Boolean(open) : !exploreOpen; render(); },
      reset: () => { moved = false; render(); },
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U2.M1 — Matching Fraction Slices (U2.S2)
  function createU2M1(container, options = {}) {
    const missions = [
      { n1: 2, d1: 3, n2: 1, d2: 4, op: "+" },
      { n1: 5, d1: 6, n2: 1, d2: 4, op: "-" },
      { n1: 3, d1: 8, n2: 1, d2: 6, op: "+" }
    ];
    let mIdx = options.initialMission || 0;
    let cur = { ...missions[mIdx] };
    let mult = 1;
    let exploreOpen = false;
    const shell = el("section");

    function loadM(i) {
      mIdx = i % missions.length;
      cur = { ...missions[mIdx] };
      mult = 1;
      render();
    }

    function render() {
      const maxD = Math.max(cur.d1, cur.d2);
      const k = maxD * mult;
      const aligned = k % cur.d1 === 0 && k % cur.d2 === 0;
      const s1 = aligned ? cur.n1 * (k / cur.d1) : null;
      const s2 = aligned ? cur.n2 * (k / cur.d2) : null;
      const sumN = aligned ? (cur.op === "+" ? s1 + s2 : s1 - s2) : null;

      renderMicroLabFrame(shell, {
        id: "U2.M1",
        skill: "U2.S2",
        seed: 2100 + mIdx,
        title: "Matching Fraction Slices",
        goal: "Cut both fraction bars into the same-sized slices so you can add or subtract them.",
        missionCount: missions.length,
        missionIndex: mIdx,
        stepIndex: aligned ? 2 : mult > 1 ? 1 : 0,
        totalSteps: 3,
        missionComplete: aligned,
        stepText: aligned
          ? `Match found at $${k}$ equal slices! Read the matching fractions below.`
          : `The slices don't line up yet (currently $${k}$ slices). Click Split Slices (+) until vertical lines match on BOTH bars.`,
        takeawayLatex: aligned
          ? `\\frac{${cur.n1}}{${cur.d1}} ${cur.op} \\frac{${cur.n2}}{${cur.d2}} = \\frac{${s1}}{${k}} ${cur.op} \\frac{${s2}}{${k}} = \\frac{${sumN}}{${k}}`
          : `\\frac{${cur.n1}}{${cur.d1}} ${cur.op} \\frac{${cur.n2}}{${cur.d2}}`,
        takeawayText: aligned
          ? `Both denominators divide evenly into $${k}$, so we can combine the top numbers directly: $${s1} ${cur.op} ${s2} = ${sumN}$.`
          : `Testing $${k}$ slices: $${cur.d1}$ ${k % cur.d1 === 0 ? "fits" : "does not fit"} evenly yet.`,
        takeawayTone: aligned ? "teal" : "",
        onPin: options.onPin,
        onReset: () => { mult = 1; render(); },
        onNextMission: () => loadM(mIdx + 1),
        exploreOpen,
        exploreLabel: "Try Your Own Fractions",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const bx = 46, bw = 600, bh = 42;
          const bar = (y, n, d, fill) => {
            let s = `<rect x="${bx}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="var(--bg-card)" stroke="var(--svg-axis)" stroke-width="1.8"/>`;
            s += `<rect x="${bx}" y="${y}" width="${(bw * n) / d}" height="${bh}" fill="${fill}" opacity="0.85"/>`;
            for (let i = 1; i < d; i++) {
              const lx = bx + (bw * i) / d;
              s += `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + bh}" stroke="var(--svg-axis)" stroke-width="2"/>`;
            }
            return s;
          };
          let grid = "";
          for (let i = 1; i < k; i++) {
            const lx = bx + (bw * i) / k;
            grid += `<line x1="${lx}" y1="18" x2="${lx}" y2="146" stroke="${aligned ? "var(--accent-teal)" : "var(--svg-grid)"}" stroke-width="${aligned ? 1.8 : 1}" stroke-dasharray="${aligned ? "none" : "4 3"}"/>`;
          }
          stage.innerHTML = `<svg viewBox="0 0 680 165" role="img" aria-label="Matching Fraction Slices">
            <rect width="680" height="165" fill="var(--bg-card)"/>
            ${bar(26, cur.n1, cur.d1, "var(--tint-teal)")}
            ${bar(94, cur.n2, cur.d2, "var(--tint-indigo)")}
            ${grid}
            <text x="16" y="52" font-size="13" font-weight="700" fill="var(--text-primary)">${cur.n1}/${cur.d1}</text>
            <text x="16" y="120" font-size="13" font-weight="700" fill="var(--text-primary)">${cur.n2}/${cur.d2}</text>
          </svg>`;
        },
        buildControls: (ctrl) => {
          ctrl.append(
            el("button", { class: "move-chip", type: "button", disabled: mult <= 1 ? "true" : null, onclick: () => { mult--; render(); } }, "Fewer Slices (−)"),
            el("button", {
              class: "btn btn-primary btn-sm",
              type: "button",
              disabled: k >= 36 ? "true" : null,
              "data-next-action": !aligned ? "true" : null,
              onclick: () => { mult++; render(); }
            }, `Split Slices (+) → ${maxD * (mult + 1)}`)
          );
        },
        buildExplore: (drawer) => {
          const pairs = [[1, 2, 1, 3], [2, 5, 1, 4], [1, 3, 1, 6]];
          pairs.forEach(([a, b, c, d]) => {
            drawer.append(el("button", { class: "factor-chip", type: "button", onclick: () => { cur = { n1: a, d1: b, n2: c, d2: d, op: "+" }; mult = 1; render(); } }, `${a}/${b} + ${c}/${d}`));
          });
        }
      });
    }
    render();
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (open) => { exploreOpen = open !== undefined ? Boolean(open) : !exploreOpen; render(); },
      reset: () => { mult = 1; render(); },
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U2.M2 — Shrink Before Multiplying (U2.S3)
  function createU2M2(container, options = {}) {
    const missions = [
      { op: "*", nums: [4, 3], dens: [9, 8] },
      { op: "*", nums: [-14, 25], dens: [15, 21] },
      { op: "+", nums: [2, 3], dens: [3, 5] }
    ];
    let mIdx = options.initialMission || 0;
    let op = missions[mIdx].op;
    let nums = missions[mIdx].nums.slice();
    let dens = missions[mIdx].dens.slice();
    let selTop = null;
    let doneMul = false;
    let history = [];
    let msg = "";
    let tone = "";
    let showHintBtn = false;
    let idleTimer = null;
    const shell = el("section");

    function resetIdle() {
      clearTimeout(idleTimer);
      showHintBtn = false;
      if (op === "*" && !doneMul && hasShrinkablePair()) {
        idleTimer = setTimeout(() => { showHintBtn = true; render(); }, 6000);
      }
    }
    function hasShrinkablePair() {
      const gcd = global.Engine.MathTypes.Fraction.gcd;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (gcd(nums[i], dens[j]) > 1) return true;
      return false;
    }
    function loadM(i) {
      mIdx = i % missions.length;
      op = missions[mIdx].op;
      nums = missions[mIdx].nums.slice();
      dens = missions[mIdx].dens.slice();
      selTop = null; doneMul = false; history = []; msg = ""; tone = "";
      resetIdle();
      render();
    }
    function undo() {
      if (!history.length) return;
      const prev = history.pop();
      nums = prev.nums; dens = prev.dens; doneMul = false; selTop = null;
      msg = "Undid last shrink."; tone = "";
      resetIdle(); render();
    }

    function render() {
      const shrinkable = op === "*" && hasShrinkablePair();
      const prodN = nums[0] * nums[1], prodD = dens[0] * dens[1];
      const tex = op === "+"
        ? `\\frac{${nums[0]}}{${dens[0]}} + \\frac{${nums[1]}}{${dens[1]}} = \\frac{19}{15}`
        : doneMul
        ? `\\frac{${nums[0]}}{${dens[0]}} \\cdot \\frac{${nums[1]}}{${dens[1]}} = \\frac{${prodN}}{${prodD}}`
        : `\\frac{${nums[0]}}{${dens[0]}} \\cdot \\frac{${nums[1]}}{${dens[1]}}`;

      renderMicroLabFrame(shell, {
        id: "U2.M2",
        skill: "U2.S3",
        seed: 2200 + mIdx,
        title: "Shrink Before Multiplying",
        goal: "Shrink top and bottom numbers before multiplying so the math stays small and easy.",
        missionCount: missions.length,
        missionIndex: mIdx,
        stepIndex: op === "+" ? (tone === "crimson" ? 1 : 0) : (doneMul ? 2 : shrinkable ? 0 : 1),
        totalSteps: op === "+" ? 2 : 3,
        missionComplete: op === "+" ? tone === "crimson" : doneMul,
        stepText: op === "+"
          ? "Watch the sign — it is $+$, NOT $\\times$. Click top 3 and bottom 3 to see what happens."
          : shrinkable
          ? "Click one top number and one bottom number that share a common factor."
          : !doneMul
          ? "Nothing left to shrink! Click Multiply Straight Across to see the reduced answer."
          : "All done — multiplying small numbers gave the reduced answer right away!",
        takeawayLatex: tex,
        takeawayText: msg || (op === "+" ? "Trap check: can you shrink across addition?" : "Pick a top number and a bottom number that divide by the same factor."),
        takeawayTone: tone || (doneMul ? "teal" : ""),
        canUndo: history.length > 0,
        onUndo: undo,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        onNextMission: () => loadM(mIdx + 1),
        buildStage: (stage) => {
          const row = el("div", { style: "display:flex; align-items:center; justify-content:center; gap:1.25rem; padding:0.9rem; flex-wrap:wrap;" });
          [0, 1].forEach((idx) => {
            const col = el("div", { style: "display:flex; flex-direction:column; align-items:center; gap:0.35rem;" });
            const topBtn = el("button", {
              class: "factor-chip" + (selTop === idx ? " selected" : ""),
              type: "button",
              "data-next-action": selTop === null && idx === 0 && (shrinkable || op === "+") ? "true" : null,
              style: "min-width:68px; font-size:1.1rem;",
              onclick: () => { selTop = idx; resetIdle(); render(); }
            }, String(nums[idx]));
            const bar = el("div", { style: "width:68px; height:2px; background:var(--svg-axis);" });
            const botBtn = el("button", {
              class: "factor-chip",
              type: "button",
              "data-next-action": selTop !== null && idx === (selTop === 0 ? 1 : 0) ? "true" : null,
              style: "min-width:68px; font-size:1.1rem;",
              onclick: () => {
                if (selTop === null) { msg = "Click a TOP number first, then a BOTTOM number."; tone = "amber"; render(); return; }
                if (op === "+") {
                  msg = "Stop — you can only shrink across multiplication (×), never across + or −. Check: $2/3 + 3/5 = 19/15$, not $2/5$.";
                  tone = "crimson"; selTop = null; render(); return;
                }
                const g = global.Engine.MathTypes.Fraction.gcd(nums[selTop], dens[idx]);
                if (g > 1) {
                  history.push({ nums: nums.slice(), dens: dens.slice() });
                  nums[selTop] /= g;
                  dens[idx] /= g;
                  msg = `Divided both by ${g} (÷${g})! Smaller numbers left to multiply.`;
                  tone = "teal";
                } else {
                  msg = `${nums[selTop]} and ${dens[idx]} don't share a factor bigger than 1. Try another pair!`;
                  tone = "amber";
                }
                selTop = null;
                resetIdle();
                render();
              }
            }, String(dens[idx]));
            col.append(topBtn, bar, botBtn);
            row.append(col);
            if (idx === 0) row.append(el("span", { style: "font-size:1.5rem; font-weight:800;" }, op === "*" ? "×" : "+"));
          });
          stage.append(row);
        },
        buildControls: (ctrl) => {
          if (op === "*" && !shrinkable && !doneMul) {
            ctrl.append(el("button", {
              class: "btn btn-primary btn-sm",
              type: "button",
              "data-next-action": "true",
              onclick: () => { doneMul = true; msg = `Multiplied straight across: ${nums[0]} × ${nums[1]} = ${prodN} over ${dens[0]} × ${dens[1]} = ${prodD}.`; tone = "teal"; render(); }
            }, "Multiply Straight Across"));
          }
          if (showHintBtn && shrinkable) {
            ctrl.append(el("button", {
              class: "btn btn-sm btn-ghost",
              type: "button",
              onclick: () => {
                const gcd = global.Engine.MathTypes.Fraction.gcd;
                for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
                  if (gcd(nums[i], dens[j]) > 1) {
                    selTop = i;
                    msg = `Hint: ${nums[i]} and ${dens[j]} both divide by ${gcd(nums[i], dens[j])}!`;
                    tone = "amber";
                    render();
                    return;
                  }
                }
              }
            }, "Highlight a pair you can shrink"));
          }
        }
      });
    }
    const cleanKey = attachCtrlZ(shell, undo);
    resetIdle();
    render();
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { clearTimeout(idleTimer); cleanKey(); container.innerHTML = ""; }
    };
  }

  // Register Batch 1 labs & reusable components

  // Batch 2 & Batch 3 micro-labs will be appended immediately below before closing IIFE


  // =========================================================================
  // 5. BATCH 2 GUIDED MICRO-LABS: UNITS 3–6 (U3.M1–U6.M2)
  // =========================================================================

  // U3.M1 — Group Matching Terms (U3.S2)
  function createU3M1(container, options = {}) {
    const MISSIONS = [
      {
        title: "Combine like terms",
        expr: "3x + 5 - x + 2",
        tiles: [
          { id: 1, c: 3, v: "x" },
          { id: 2, c: 5, v: "" },
          { id: 3, c: -1, v: "x" },
          { id: 4, c: 2, v: "" }
        ]
      },
      {
        title: "Keep x² separate from x",
        expr: "3x^2 - 5x + 2x^2 + x - 7",
        tiles: [
          { id: 1, c: 3, v: "x^2" },
          { id: 2, c: -5, v: "x" },
          { id: 3, c: 2, v: "x^2" },
          { id: 4, c: 1, v: "x" },
          { id: 5, c: -7, v: "" }
        ]
      },
      {
        title: "Watch the minus signs",
        expr: "4a - 7b - 6a + 2b",
        tiles: [
          { id: 1, c: 4, v: "a" },
          { id: 2, c: -7, v: "b" },
          { id: 3, c: -6, v: "a" },
          { id: 4, c: 2, v: "b" }
        ]
      }
    ];
    let mIdx = 0;
    let tiles = [];
    let history = [];
    let selIdx = null;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function fmtTile(t, isFirst) {
      if (t.c === 0) return "0";
      const sign = t.c < 0 ? "-" : (isFirst ? "" : "+");
      const abs = Math.abs(t.c);
      if (!t.v) return `${sign}${abs}`;
      return `${sign}${abs === 1 ? "" : abs}${t.v}`;
    }
    function fmtLatex(list) {
      const nonZero = list.filter((t) => t.c !== 0);
      if (!nonZero.length) return "0";
      return nonZero.map((t, i) => fmtTile(t, i === 0)).join(" ");
    }
    function hasMatchingPair(list) {
      const seen = new Set();
      for (const t of list) {
        if (t.c === 0) continue;
        if (seen.has(t.v)) return true;
        seen.add(t.v);
      }
      return false;
    }
    function loadM(i) {
      mIdx = i;
      tiles = MISSIONS[i].tiles.map((t) => ({ ...t }));
      history = [];
      selIdx = null;
      msg = "Click any two tiles that have the exact same letter part to combine them.";
      tone = "";
      render();
    }
    function undo() {
      if (!history.length) return;
      tiles = history.pop();
      selIdx = null;
      msg = "Undid last merge.";
      tone = "";
      render();
    }
    function clickTile(idx) {
      if (selIdx === null) {
        selIdx = idx;
        msg = `Selected ${fmtTile(tiles[idx], false)}. Now click another tile with the same letter part.`;
        tone = "";
        render();
        return;
      }
      if (selIdx === idx) {
        selIdx = null;
        msg = "Selection cleared. Click a tile to start pairing.";
        tone = "";
        render();
        return;
      }
      const a = tiles[selIdx];
      const b = tiles[idx];
      if (a.v !== b.v) {
        const testVal = 2;
        const valA = a.v === "x^2" ? a.c * testVal * testVal : (a.v ? a.c * testVal : a.c);
        const valB = b.v === "x^2" ? b.c * testVal * testVal : (b.v ? b.c * testVal : b.c);
        const sumLabel = `${fmtTile(a, true)} ${fmtTile(b, false)}`;
        const wrongC = a.c + b.c;
        const wrongVar = a.v || b.v;
        const wrongVal = wrongVar === "x^2" ? wrongC * testVal * testVal : wrongC * testVal;
        msg = `Can't combine unlike terms! Test with letter = 2: ${sumLabel} gives ${valA + valB}, NOT ${wrongC}${wrongVar} = ${wrongVal}.`;
        tone = "crimson";
        selIdx = null;
        render();
        return;
      }
      history.push(tiles.map((t) => ({ ...t })));
      const merged = { id: Date.now(), c: a.c + b.c, v: a.v };
      const keepIdx = Math.min(selIdx, idx);
      const dropIdx = Math.max(selIdx, idx);
      const next = [];
      tiles.forEach((t, i) => {
        if (i === keepIdx) {
          if (merged.c !== 0) next.push(merged);
        } else if (i !== dropIdx) {
          next.push(t);
        }
      });
      tiles = next;
      selIdx = null;
      const done = !hasMatchingPair(tiles);
      msg = done
        ? "All matching terms are combined! No more like terms left."
        : `Combined ${fmtTile(a, true)} and ${fmtTile(b, false)} → ${fmtTile(merged, true)}. Keep pairing!`;
      tone = "teal";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const done = !hasMatchingPair(tiles);
      renderMicroLabFrame(shell, {
        id: "U3.M1",
        skill: "U3.S2",
        seed: 3100 + mIdx,
        title: "Group Matching Terms",
        goal: "Every sign belongs to the tile after it. Combine only tiles with the exact same letter part.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 2 : (selIdx !== null ? 1 : 0),
        totalSteps: 2,
        missionComplete: done,
        stepText: done
          ? "Simplified! Try the next mission to practice with exponents and minus signs."
          : (selIdx !== null ? "Click a second tile with the exact same letter part to merge them." : "Click a sign-locked tile to pick it up."),
        takeawayLatex: `${m.expr} = ${fmtLatex(tiles)}`,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onUndo: undo,
        canUndo: history.length > 0,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const row = el("div", { style: "display:flex; flex-wrap:wrap; gap:0.6rem; justify-content:center; align-items:center;" });
          tiles.forEach((t, i) => {
            const isSel = selIdx === i;
            const color = t.v === "x^2" ? "var(--accent-indigo)" : (t.v === "x" || t.v === "a" ? "var(--accent-teal)" : (t.v === "b" ? "var(--accent-amber)" : "var(--text-muted)"));
            const btn = el("button", {
              type: "button",
              class: "move-chip",
              "data-next-action": (!done && selIdx === null && i === 0) ? "true" : null,
              style: `font-size:1.15rem; font-weight:700; min-width:74px; justify-content:center; border-color:${isSel ? "var(--accent-indigo)" : color}; background:${isSel ? "var(--tint-indigo)" : "var(--bg-card)"};`,
              onclick: () => clickTile(i)
            });
            renderMath(btn, fmtTile(t, false), false);
            row.append(btn);
          });
          stage.append(row);
        }
      });
    }
    const cleanKey = attachCtrlZ(shell, undo);
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { cleanKey(); container.innerHTML = ""; }
    };
  }

  // U3.M2 — Box Multiplier (U3.S3)
  function createU3M2(container, options = {}) {
    const MISSIONS = [
      { label: "-3(2x - 4)", leading: null, outside: -3, hideOne: false, terms: [{ c: 2, v: "x" }, { c: -4, v: "" }] },
      { label: "-(4x - 7)", leading: null, outside: -1, hideOne: true, terms: [{ c: 4, v: "x" }, { c: -7, v: "" }] },
      { label: "5 - 2(3x - 4)", leading: 5, outside: -2, hideOne: false, terms: [{ c: 3, v: "x" }, { c: -4, v: "" }] }
    ];
    let mIdx = 0;
    let revealedOne = false;
    let filled = [false, false];
    let addedLeading = false;
    let exploreOpen = false;
    let custom = { out: -4, t1: 2, t2: -3 };
    let useCustom = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function cur() {
      if (useCustom) {
        return { label: `${custom.out}(${custom.t1}x ${custom.t2 < 0 ? "-" : "+"} ${Math.abs(custom.t2)})`, leading: null, outside: custom.out, hideOne: false, terms: [{ c: custom.t1, v: "x" }, { c: custom.t2, v: "" }] };
      }
      return MISSIONS[mIdx];
    }
    function fmtTerm(c, v, isFirst) {
      const sign = c < 0 ? "-" : (isFirst ? "" : "+");
      const abs = Math.abs(c);
      if (!v) return `${sign}${abs}`;
      return `${sign}${abs === 1 ? "" : abs}${v}`;
    }
    function loadM(i) {
      mIdx = i;
      useCustom = false;
      revealedOne = !MISSIONS[i].hideOne;
      filled = [false, false];
      addedLeading = false;
      msg = MISSIONS[i].leading !== null
        ? "Notice the Amber STOP wall! Never subtract 5 - 2 first — multiply inside the box first, then add 5 last."
        : (MISSIONS[i].hideOne ? "A minus sign in front of parentheses is an invisible -1. Reveal it first!" : "Click each box to multiply the outside number by that inside term.");
      tone = MISSIONS[i].leading !== null ? "amber" : "";
      render();
    }

    function render() {
      const m = cur();
      const p0 = m.outside * m.terms[0].c;
      const p1 = m.outside * m.terms[1].c;
      const bothFilled = filled[0] && filled[1];
      const needsLead = m.leading !== null && !addedLeading;
      const done = bothFilled && !needsLead;

      let latex = m.label;
      if (bothFilled && !needsLead) {
        const finalConst = p1 + (m.leading || 0);
        latex = `${m.label} = ${fmtTerm(p0, "x", true)} ${fmtTerm(finalConst, "", false)}`;
      } else if (bothFilled && needsLead) {
        latex = `${m.label} = ${m.leading} ${fmtTerm(p0, "x", false)} ${fmtTerm(p1, "", false)}`;
      }

      const totalSteps = (m.hideOne ? 1 : 0) + 2 + (m.leading !== null ? 1 : 0);
      const stepIndex = (!revealedOne ? 0 : (m.hideOne ? 1 : 0) + (filled[0] ? 1 : 0) + (filled[1] ? 1 : 0) + (addedLeading ? 1 : 0));

      renderMicroLabFrame(shell, {
        id: "U3.M2",
        skill: "U3.S3",
        seed: 3200 + mIdx,
        title: "Box Multiplier",
        goal: "Multiply the outside number by EVERY term inside the box — and watch the STOP wall when a number sits in front.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: Math.min(stepIndex, totalSteps),
        totalSteps,
        missionComplete: done,
        stepText: !revealedOne
          ? "Click 'Reveal Invisible −1' to see what is really multiplying the parentheses."
          : (!filled[0] ? "Click the left box to multiply the outside factor by the first term."
            : (!filled[1] ? "Click the right box to multiply the outside factor by the second term (watch the sign!)."
              : (needsLead ? `Now combine the waiting ${m.leading} with ${fmtTerm(p1, "", true)}.` : "Done! Every term got multiplied cleanly."))),
        takeawayLatex: latex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        exploreOpen,
        exploreLabel: "Try Your Own Expression",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const wrap = el("div", { style: "display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0.75rem;" });
          if (m.leading !== null) {
            const leadBox = el("div", {
              style: `padding:0.7rem 1rem; border-radius:var(--radius-btn); border:2px solid var(--border-subtle); background:var(--bg-card); font-size:1.25rem; font-weight:800; opacity:${addedLeading ? "0.45" : "1"};`
            }, String(m.leading));
            const wall = el("div", { class: "stop-wall" }, "STOP — Add Last");
            wrap.append(leadBox, wall);
          }
          const grid = el("div", { style: "display:grid; grid-template-columns: auto 115px 115px; gap:0.45rem; align-items:center;" });
          grid.append(el("div", {}));
          m.terms.forEach((t) => {
            const hdr = el("div", { style: "text-align:center; font-weight:700; color:var(--accent-indigo); padding:0.25rem;" });
            renderMath(hdr, fmtTerm(t.c, t.v, false), false);
            grid.append(hdr);
          });
          const outEl = el("div", { style: "padding:0.5rem 0.75rem; font-weight:800; color:var(--accent-teal); text-align:right;" });
          renderMath(outEl, revealedOne ? String(m.outside) : "-", false);
          grid.append(outEl);

          m.terms.forEach((t, idx) => {
            const prod = m.outside * t.c;
            const isNext = revealedOne && ((idx === 0 && !filled[0]) || (idx === 1 && filled[0] && !filled[1]));
            const cell = el("button", {
              type: "button",
              class: "move-chip",
              disabled: !revealedOne ? "true" : null,
              "data-next-action": isNext ? "true" : null,
              style: `height:56px; justify-content:center; font-size:1.05rem; font-weight:700; border-color:${filled[idx] ? "var(--accent-teal)" : "var(--border-subtle)"}; background:${filled[idx] ? "var(--tint-teal)" : "var(--bg-card)"};`,
              onclick: () => {
                filled[idx] = true;
                msg = `${m.outside} × (${fmtTerm(t.c, t.v, true)}) = ${fmtTerm(prod, t.v, true)}.` + (m.outside < 0 && t.c < 0 ? " Negative times negative is positive!" : "");
                tone = "teal";
                render();
              }
            });
            if (filled[idx]) renderMath(cell, fmtTerm(prod, t.v, false), false);
            else cell.textContent = "Click to multiply";
            grid.append(cell);
          });
          wrap.append(grid);
          stage.append(wrap);
        },
        buildControls: (ctrl) => {
          if (!revealedOne) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { revealedOne = true; msg = "A minus sign in front of parentheses is −1 × everything inside."; tone = "teal"; render(); }
            }, "Reveal Invisible −1"));
          }
          if (bothFilled && needsLead) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { addedLeading = true; msg = `Added the waiting ${m.leading} to ${p1} → ${m.leading + p1}. Notice we NEVER did 5 − 2!`; tone = "teal"; render(); }
            }, `Add Waiting ${m.leading} Last`));
          }
        },
        buildExplore: (ex) => {
          const iOut = el("input", { class: "math-input", type: "number", value: String(custom.out), style: "width:70px;", "aria-label": "Outside number" });
          const iT1 = el("input", { class: "math-input", type: "number", value: String(custom.t1), style: "width:70px;", "aria-label": "First coefficient" });
          const iT2 = el("input", { class: "math-input", type: "number", value: String(custom.t2), style: "width:70px;", "aria-label": "Constant term" });
          const go = el("button", {
            type: "button", class: "btn btn-sm btn-primary",
            onclick: () => {
              custom = { out: parseInt(iOut.value, 10) || -2, t1: parseInt(iT1.value, 10) || 3, t2: parseInt(iT2.value, 10) || -4 };
              useCustom = true; revealedOne = true; filled = [false, false]; addedLeading = false;
              msg = "Click each box to distribute your custom expression."; tone = ""; render();
            }
          }, "Load Box");
          ex.append(el("span", { class: "muted" }, "a(bx + c):"), iOut, el("span", {}, "("), iT1, el("span", {}, "x +"), iT2, el("span", {}, ")"), go);
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (v) => { exploreOpen = typeof v === "boolean" ? v : !exploreOpen; render(); },
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U4.M1 — Balance Scale (U4.S1)
  function createU4M1(container, options = {}) {
    const MISSIONS = [
      { lx: 2, lc: 3, rx: 0, rc: 11, label: "2x + 3 = 11" },
      { lx: 3, lc: 2, rx: 1, rc: 10, label: "3x + 2 = x + 10" }
    ];
    let mIdx = 0;
    let st = { lx: 2, lc: 3, rx: 0, rc: 11 };
    let history = [];
    let tilted = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      const m = MISSIONS[i];
      st = { lx: m.lx, lc: m.lc, rx: m.rx, rc: m.rc };
      history = [];
      tilted = false;
      msg = "Keep the scale level! Whatever you remove or split on one side, do to the other side too.";
      tone = "";
      render();
    }
    function undo() {
      if (!history.length) return;
      st = history.pop();
      tilted = false;
      msg = "Undid last move.";
      tone = "";
      render();
    }
    function fmtSide(x, c) {
      const parts = [];
      if (x) parts.push(x === 1 ? "x" : `${x}x`);
      if (c || !parts.length) parts.push(String(c));
      return parts.join(" + ");
    }
    function applyMove(dx, dc, div, label) {
      history.push({ ...st });
      tilted = false;
      if (div) {
        st = { lx: st.lx / div, lc: st.lc / div, rx: st.rx / div, rc: st.rc / div };
      } else {
        st = { lx: st.lx + dx, lc: st.lc + dc, rx: st.rx + dx, rc: st.rc + dc };
      }
      const solved = st.lx === 1 && st.lc === 0 && st.rx === 0;
      msg = solved ? `Balanced and solved! One x block weighs ${st.rc}.` : `${label} — the beam stays perfectly level!`;
      tone = "teal";
      render();
    }

    function render() {
      const solved = st.lx === 1 && st.lc === 0 && st.rx === 0;
      const angle = tilted ? -11 : 0;
      const nextStepText = solved
        ? `Solved: x = ${st.rc}! Try the next mission.`
        : (st.rx > 0 ? `Remove ${st.rx} x-block from both sides so x is only on the left.`
          : (st.lc > 0 ? `Take ${st.lc} away from both sides to leave the x-blocks alone.`
            : `Split both sides into ${st.lx} equal groups to find one x.`));

      renderMicroLabFrame(shell, {
        id: "U4.M1",
        skill: "U4.S1",
        seed: 4100 + mIdx,
        title: "Balance Scale",
        goal: "Get a single x-block alone on the left pan without ever tipping the scale.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: solved ? 2 : (history.length ? 1 : 0),
        totalSteps: 2,
        missionComplete: solved,
        stepText: nextStepText,
        takeawayLatex: `${fmtSide(st.lx, st.lc)} = ${fmtSide(st.rx, st.rc)}`,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onUndo: undo,
        canUndo: history.length > 0,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const w = 440, h = 155;
          function panItems(cx, xCount, cCount) {
            let out = "";
            for (let i = 0; i < xCount; i++) {
              const bx = cx - 64 + i * 32;
              out += `<rect x="${bx}" y="48" width="26" height="28" rx="4" fill="var(--accent-indigo)"/>
                      <text x="${bx + 13}" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="var(--bg-card)">x</text>`;
            }
            for (let i = 0; i < cCount; i++) {
              const col = i % 6, row = Math.floor(i / 6);
              const bx = cx - 64 + col * 20;
              const by = 22 - row * 20;
              out += `<circle cx="${bx + 8}" cy="${by + 12}" r="8" fill="var(--accent-teal)"/>
                      <text x="${bx + 8}" y="${by + 16}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--bg-card)">1</text>`;
            }
            return out;
          }
          const svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:440px;">
            <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
            <polygon points="${w / 2 - 18},142 ${w / 2 + 18},142 ${w / 2},92" fill="var(--svg-axis)"/>
            <g transform="rotate(${angle} ${w / 2} 92)" style="transition:transform 0.35s ease;">
              <line x1="50" y1="92" x2="${w - 50}" y2="92" stroke="var(--svg-axis)" stroke-width="5" stroke-linecap="round"/>
              <rect x="44" y="78" width="136" height="8" rx="3" fill="var(--border-subtle)"/>
              <rect x="${w - 180}" y="78" width="136" height="8" rx="3" fill="var(--border-subtle)"/>
              ${panItems(112, st.lx, st.lc)}
              ${panItems(w - 112, st.rx, st.rc)}
            </g>
            <text x="${w / 2}" y="138" text-anchor="middle" font-size="11" font-weight="700" fill="${tilted ? "var(--accent-crimson)" : "var(--accent-teal)"}">${tilted ? "TILTED!" : "="}</text>
          </svg>`;
          stage.innerHTML = svg;
        },
        buildControls: (ctrl) => {
          if (!solved) {
            if (st.rx > 0) {
              ctrl.append(el("button", {
                type: "button", class: "move-chip", "data-next-action": "true",
                onclick: () => applyMove(-st.rx, 0, 0, `Took ${st.rx} x-block from both sides`)
              }, `Take ${st.rx} x from both sides`));
            }
            if (st.lc > 0) {
              ctrl.append(el("button", {
                type: "button", class: "move-chip", "data-next-action": st.rx === 0 ? "true" : null,
                onclick: () => applyMove(0, -st.lc, 0, `Took ${st.lc} away from both sides`)
              }, `Take ${st.lc} away from both sides`));
            }
            if (st.rx === 0 && st.lc === 0 && st.lx > 1 && st.rc % st.lx === 0) {
              ctrl.append(el("button", {
                type: "button", class: "move-chip", "data-next-action": "true",
                onclick: () => applyMove(0, 0, st.lx, `Split both sides by ${st.lx}`)
              }, `Split both sides by ${st.lx}`));
            }
            ctrl.append(el("button", {
              type: "button", class: "btn btn-sm btn-ghost",
              onclick: () => {
                tilted = true;
                msg = "Scale tipped! Removing from only ONE side breaks the equals sign. Always do the same move to BOTH sides.";
                tone = "crimson";
                render();
              }
            }, "Try Only One Side"));
          }
        }
      });
    }
    const cleanKey = attachCtrlZ(shell, undo);
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { cleanKey(); container.innerHTML = ""; }
    };
  }

  // U4.M2 — Step-by-Step Equation Lab (U4.S2, U4.S4, U4.S5)
  function createU4M2(container, options = {}) {
    const Fr = global.Engine.MathTypes.Fraction;
    const f = (n, d = 1) => new Fr(n, d);

    const MISSIONS = [
      {
        kind: "linear",
        title: "Two-step equation",
        init: { lx: f(3), lc: f(-7), rx: f(0), rc: f(14) },
        goal: "Undo subtraction first, then undo multiplication to get x alone."
      },
      {
        kind: "fraction",
        title: "Clear fractions first",
        init: { lx: f(2, 3), lc: f(-4), rx: f(1, 2), rc: f(1) },
        lcm: 6,
        goal: "Multiply EVERY term (even the plain whole numbers!) by 6 to clear both fractions in one move."
      },
      {
        kind: "literal",
        title: "Solve for y (with number twin)",
        step: 0,
        goal: "Solve 2x + 3y = 12 for y using the exact same two moves as its number twin."
      },
      {
        kind: "special",
        title: "Special cases: x = 0 vs. No Solution vs. All Real Numbers",
        goal: "Compare 4x = 0 (one valid solution) against 2x + 5 = 2x + 9 (No Solution) and 3(x − 2) = 3x − 6 (All Real Numbers)."
      }
    ];

    const SPECIAL_CASES = [
      {
        id: "zero",
        label: "Case 1: 4x = 0",
        needsDistribute: false,
        rawLatex: "4x = 0",
        init: { lx: f(4), lc: f(0), rx: f(0), rc: f(0) },
        outcome: "one",
        badge: "One Valid Solution: x = 0",
        badgeClass: "badge-teal",
        summary: "x survived! Dividing both sides by 4 gives $x = 0$. Check: $4(0) = 0$ ✓ — zero is a real solution, NOT 'No Solution'."
      },
      {
        id: "none",
        label: "Case 2: 2x + 5 = 2x + 9",
        needsDistribute: false,
        rawLatex: "2x + 5 = 2x + 9",
        init: { lx: f(2), lc: f(5), rx: f(2), rc: f(9) },
        outcome: "none",
        badge: "No Solution (Contradiction)",
        badgeClass: "badge-crimson",
        summary: "All $x$ terms vanished, leaving a false statement ($5 = 9$ or $0 = 4$). No number can ever make both sides equal — No Solution!"
      },
      {
        id: "all",
        label: "Case 3: 3(x − 2) = 3x − 6",
        needsDistribute: true,
        rawLatex: "3(x - 2) = 3x - 6",
        init: { lx: f(3), lc: f(-6), rx: f(3), rc: f(-6) },
        outcome: "all",
        badge: "All Real Numbers (Identity)",
        badgeClass: "badge-indigo",
        summary: "After distributing, both sides are identical! All $x$ terms vanish into a true statement ($-6 = -6$ or $0 = 0$) — EVERY real number works!"
      }
    ];

    let mIdx = typeof options.initialMission === "number" ? options.initialMission : 0;
    let st = null;
    let litStep = 0;
    let spIdx = 0;
    let spDistributed = false;
    let spDone = [false, false, false];
    let history = [];
    let badMoves = 0;
    let showHint = false;
    let clearedFractions = false;
    let exploreOpen = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function fLatex(fr, isFirst, withX) {
      if (fr.n === 0) return "";
      const neg = fr.n < 0;
      const sign = neg ? "-" : (isFirst ? "" : "+");
      const absN = Math.abs(fr.n);
      let mag = fr.d === 1 ? String(absN) : `\\frac{${absN}}{${fr.d}}`;
      if (withX && fr.d === 1 && absN === 1) mag = "";
      return `${sign}${mag}${withX ? "x" : ""}`;
    }
    function sideLatex(xFr, cFr) {
      const a = fLatex(xFr, true, true);
      const b = fLatex(cFr, !a, false);
      return (a + (a && b ? " " : "") + b) || "0";
    }
    function isSolved(s) {
      return (s.lx.n === 1 && s.lx.d === 1 && s.lc.n === 0 && s.rx.n === 0) ||
             (s.rx.n === 1 && s.rx.d === 1 && s.rc.n === 0 && s.lx.n === 0);
    }
    function specialOutcome(s) {
      if (s.lx.n === 0 && s.rx.n === 0) {
        return s.lc.equals(s.rc) ? "all" : "none";
      }
      if (isSolved(s)) return "one";
      return null;
    }
    function complexity(s) {
      const denoms = (s.lx.d > 1 ? 3 : 0) + (s.lc.d > 1 ? 3 : 0) + (s.rx.d > 1 ? 3 : 0) + (s.rc.d > 1 ? 3 : 0);
      const terms = (s.lx.n !== 0 ? 1 : 0) + (s.lc.n !== 0 ? 1 : 0) + (s.rx.n !== 0 ? 1 : 0) + (s.rc.n !== 0 ? 1 : 0);
      const coeffPen = (Math.abs(s.lx.n) > 1 || Math.abs(s.rx.n) > 1) ? 1 : 0;
      return denoms + terms + coeffPen;
    }
    function cloneSt(s) {
      return { lx: f(s.lx.n, s.lx.d), lc: f(s.lc.n, s.lc.d), rx: f(s.rx.n, s.rx.d), rc: f(s.rc.n, s.rc.d) };
    }
    function loadSpecialCase(idx) {
      spIdx = Math.max(0, Math.min(SPECIAL_CASES.length - 1, idx));
      const sc = SPECIAL_CASES[spIdx];
      st = cloneSt(sc.init);
      spDistributed = !sc.needsDistribute;
      history = [];
      badMoves = 0;
      showHint = false;
      msg = sc.needsDistribute
        ? "First distribute 3 into (x − 2) so both sides are simplified."
        : "Pick an honest move chip below to see whether x survives or vanishes.";
      tone = "";
      render();
    }
    function loadM(i) {
      mIdx = Math.max(0, Math.min(MISSIONS.length - 1, i));
      const m = MISSIONS[mIdx];
      history = [];
      badMoves = 0;
      showHint = false;
      clearedFractions = false;
      if (m.kind === "literal") {
        litStep = 0;
        st = null;
        msg = "Watch both equations side by side. First move: get the 3y term alone.";
      } else if (m.kind === "special") {
        spDone = [false, false, false];
        loadSpecialCase(0);
        return;
      } else {
        st = cloneSt(m.init);
        msg = m.kind === "fraction"
          ? "Notice the Amber brackets on −4 and +1 — multiplying by 6 hits EVERY term, not just the fractions."
          : "Pick a move chip below to apply to BOTH sides of the equals sign.";
      }
      tone = m.kind === "fraction" ? "amber" : "";
      render();
    }
    function undo() {
      if (!history.length) return;
      const prev = history.pop();
      const m = MISSIONS[mIdx];
      if (m.kind === "literal") litStep = prev;
      else if (m.kind === "special") {
        st = prev.st;
        spDistributed = prev.spDistributed;
      } else st = prev;
      badMoves = 0;
      showHint = false;
      msg = "Undid last move.";
      tone = "";
      render();
    }
    function applyAlgebraMove(op, val, isX, label) {
      const m = MISSIONS[mIdx];
      if (m.kind === "special") history.push({ st: cloneSt(st), spDistributed });
      else history.push(cloneSt(st));
      const before = complexity(st);
      const v = val instanceof Fr ? val : f(val);
      if (op === "add") {
        if (isX) { st.lx = st.lx.add(v); st.rx = st.rx.add(v); }
        else { st.lc = st.lc.add(v); st.rc = st.rc.add(v); }
      } else if (op === "mul") {
        st.lx = st.lx.mul(v); st.lc = st.lc.mul(v); st.rx = st.rx.mul(v); st.rc = st.rc.mul(v);
        if (m.kind === "fraction" && v.n === m.lcm && v.d === 1) clearedFractions = true;
      } else if (op === "div") {
        if (v.n === 0) return;
        st.lx = st.lx.div(v); st.lc = st.lc.div(v); st.rx = st.rx.div(v); st.rc = st.rc.div(v);
      }
      const after = complexity(st);
      if (m.kind === "special") {
        const out = specialOutcome(st);
        if (out) {
          badMoves = 0;
          showHint = false;
          spDone[spIdx] = true;
          const sc = SPECIAL_CASES[spIdx];
          msg = sc.summary;
          tone = out === "none" ? "crimson" : "teal";
          render();
          return;
        }
      }
      if (isSolved(st)) {
        badMoves = 0;
        showHint = false;
        msg = `Solved! Every move kept both sides balanced.`;
        tone = "teal";
      } else if (after >= before) {
        badMoves++;
        if (badMoves >= 2) {
          msg = "That move was legal, but x is still buried — click Undo or Show a Hint.";
          tone = "amber";
        } else {
          msg = `${label} was legal (both sides stayed equal), though it didn't make x simpler yet.`;
          tone = "amber";
        }
      } else {
        badMoves = 0;
        showHint = false;
        msg = `${label} — closer to getting x alone!`;
        tone = "teal";
      }
      render();
    }

    function getSuggestedChips() {
      const chips = [];
      const m = MISSIONS[mIdx];
      if (m.kind === "fraction" && (st.lx.d > 1 || st.rx.d > 1)) {
        chips.push({ label: `Multiply Everything by ${m.lcm}`, best: true, run: () => applyAlgebraMove("mul", m.lcm, false, `Multiplied every term by ${m.lcm}`) });
        chips.push({ label: "Add 4 to both sides", best: false, run: () => applyAlgebraMove("add", 4, false, "Added 4 to both sides") });
        chips.push({ label: "Subtract 1 from both sides", best: false, run: () => applyAlgebraMove("add", -1, false, "Subtracted 1 from both sides") });
        return chips;
      }
      // Standard linear
      if (st.rx.n !== 0) {
        const opp = f(-st.rx.n, st.rx.d);
        const lbl = opp.n < 0 ? `Subtract ${Math.abs(opp.n) === 1 && opp.d === 1 ? "" : opp.abs().toString()}x` : `Add ${opp.toString()}x`;
        chips.push({ label: lbl, best: true, run: () => applyAlgebraMove("add", opp, true, lbl) });
      }
      if (st.lc.n !== 0) {
        const opp = f(-st.lc.n, st.lc.d);
        const lbl = opp.n > 0 ? `Add ${opp.toString()} to both sides` : `Subtract ${Math.abs(opp.n)} from both sides`;
        chips.push({ label: lbl, best: st.rx.n === 0, run: () => applyAlgebraMove("add", opp, false, lbl) });
      }
      if (st.lx.n !== 0 && !(st.lx.n === 1 && st.lx.d === 1)) {
        const lbl = `Divide both sides by ${st.lx.toString()}`;
        chips.push({ label: lbl, best: st.rx.n === 0 && st.lc.n === 0, run: () => applyAlgebraMove("div", st.lx, false, lbl) });
      }
      // Add 1-2 legal-but-unhelpful decoys so student practices choosing
      if (chips.length < 3) {
        chips.push({ label: "Add 3 to both sides", best: false, run: () => applyAlgebraMove("add", 3, false, "Added 3 to both sides") });
      }
      if (chips.length < 4) {
        chips.push({ label: "Multiply both sides by 2", best: false, run: () => applyAlgebraMove("mul", 2, false, "Multiplied both sides by 2") });
      }
      return chips;
    }

    function render() {
      const m = MISSIONS[mIdx];
      const isLit = m.kind === "literal";
      const isSpec = m.kind === "special";
      const sc = isSpec ? SPECIAL_CASES[spIdx] : null;
      const spOut = isSpec && spDistributed ? specialOutcome(st) : null;
      const solved = isLit ? litStep === 2 : (isSpec ? spDone.every(Boolean) : isSolved(st));
      const eqLatex = isLit
        ? (litStep === 0 ? "2x + 3y = 12" : (litStep === 1 ? "3y = 12 - 2x" : "y = 4 - \\frac{2}{3}x"))
        : (isSpec && !spDistributed ? sc.rawLatex : `${sideLatex(st.lx, st.lc)} = ${sideLatex(st.rx, st.rc)}`);

      const doneCount = isSpec ? spDone.filter(Boolean).length : 0;

      renderMicroLabFrame(shell, {
        id: "U4.M2",
        skill: mIdx === 1 ? "U4.S4" : (mIdx === 2 ? "U4.S5" : (mIdx === 3 ? "U4.S3" : "U4.S2")),
        seed: 4200 + mIdx,
        title: "Step-by-Step Equation Lab",
        goal: m.goal,
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: isSpec ? doneCount : (solved ? 2 : (history.length ? 1 : 0)),
        totalSteps: isSpec ? 3 : 2,
        missionComplete: solved,
        stepText: solved
          ? (isSpec
            ? "All 3 special cases compared! Notice: x = 0 keeps x alive; 5 = 9 has No Solution; −6 = −6 is All Real Numbers."
            : "Equation solved! Try another mission or test your own move below.")
          : (isLit
            ? (litStep === 0 ? "Move the x-term away from 3y (just like subtracting 6 in the number twin)." : "Divide every term by 3 to isolate y.")
            : (isSpec
              ? (spOut
                ? "Great! Click the next Special Case pill above to compare all three outcomes."
                : (!spDistributed ? "Click 'Distribute 3 into (x − 2)' to open the parentheses first." : "Click a Move Chip below to see whether x survives or cancels out."))
              : "Click a Move Chip below — every move is applied honestly to BOTH sides.")),
        takeawayLatex: eqLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onUndo: undo,
        canUndo: history.length > 0,
        onReset: () => isSpec ? loadSpecialCase(spIdx) : loadM(mIdx),
        exploreOpen,
        exploreLabel: "Type My Own Move",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          if (isLit) {
            const pair = el("div", { class: "contrast-grid", style: "width:100%; max-width:520px;" });
            const left = el("div", { class: "prompt-box", style: "text-align:center;" });
            const right = el("div", { class: "prompt-box", style: "text-align:center;" });
            left.innerHTML = `<div class="badge badge-teal" style="margin-bottom:0.4rem;">Number Twin (x = 3)</div>`;
            right.innerHTML = `<div class="badge badge-indigo" style="margin-bottom:0.4rem;">Letter Equation</div>`;
            const twinSteps = ["6 + 3y = 12", "3y = 12 - 6 = 6", "y = \\frac{6}{3} = 2"];
            const litSteps = ["2x + 3y = 12", "3y = 12 - 2x", "y = \\frac{12 - 2x}{3} = 4 - \\frac{2}{3}x"];
            for (let k = 0; k <= litStep; k++) {
              const lLine = el("div", { style: "margin:0.35rem 0;" });
              const rLine = el("div", { style: "margin:0.35rem 0;" });
              renderMath(lLine, twinSteps[k], false);
              renderMath(rLine, litSteps[k], false);
              left.append(lLine);
              right.append(rLine);
            }
            pair.append(left, right);
            stage.append(pair);
            return;
          }
          const eqWrap = el("div", { style: "display:flex; flex-direction:column; align-items:center; gap:0.55rem; width:100%;" });
          if (isSpec) {
            const caseBar = el("div", { class: "no-print", style: "display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;" });
            SPECIAL_CASES.forEach((cItem, cIdx) => {
              const isCur = cIdx === spIdx;
              const nextNeeded = Boolean(spOut) && !spDone[cIdx] && cIdx === spDone.findIndex((d) => !d);
              caseBar.append(el("button", {
                type: "button",
                class: "move-chip" + (isCur ? " is-active" : ""),
                "data-next-action": nextNeeded ? "true" : null,
                onclick: () => loadSpecialCase(cIdx)
              }, `${spDone[cIdx] ? "✓ " : ""}${cItem.label}`));
            });
            eqWrap.append(caseBar);
          }

          if (isSpec && !spDistributed) {
            const rawBox = el("div", { style: "font-size:1.35rem; padding:0.35rem 0.75rem;" });
            renderMath(rawBox, sc.rawLatex, false);
            eqWrap.append(rawBox);
          } else {
            const row = el("div", { style: "display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:0.8rem; width:100%; max-width:460px; font-size:1.35rem;" });
            const lEl = el("div", { style: "text-align:right;" });
            const eqEl = el("div", { style: "border-left:2px dashed var(--accent-indigo); border-right:2px dashed var(--accent-indigo); padding:0.2rem 0.65rem; font-weight:800; color:var(--accent-indigo);" }, "=");
            const rEl = el("div", { style: "text-align:left;" });
            renderMath(lEl, sideLatex(st.lx, st.lc), false);
            renderMath(rEl, sideLatex(st.rx, st.rc), false);
            row.append(lEl, eqEl, rEl);
            eqWrap.append(row);
          }

          if (isSpec && spOut) {
            eqWrap.append(el("span", { class: "badge " + sc.badgeClass, style: "font-size:0.88rem; padding:0.3rem 0.7rem;" }, sc.badge));
          }

          if (m.kind === "fraction" && !clearedFractions && (st.lx.d > 1 || st.rx.d > 1)) {
            const callout = el("div", {
              style: "display:flex; gap:0.75rem; flex-wrap:wrap; justify-content:center; margin-top:0.25rem;"
            });
            callout.append(
              el("span", { class: "badge badge-amber" }, "×6 also hits −4 → −24"),
              el("span", { class: "badge badge-amber" }, "×6 also hits +1 → +6")
            );
            eqWrap.append(callout);
          }
          stage.append(eqWrap);
        },
        buildControls: (ctrl) => {
          if (isLit) {
            if (solved) return;
            if (litStep === 0) {
              ctrl.append(el("button", {
                type: "button", class: "move-chip", "data-next-action": "true",
                onclick: () => { history.push(litStep); litStep = 1; msg = "Subtracted 2x from both sides — exact same move as subtracting 6!"; tone = "teal"; render(); }
              }, "Subtract 2x from both sides"));
            } else if (litStep === 1) {
              ctrl.append(el("button", {
                type: "button", class: "move-chip", "data-next-action": "true",
                onclick: () => { history.push(litStep); litStep = 2; msg = "Divided every term by 3 — y is alone!"; tone = "teal"; render(); }
              }, "Divide both sides by 3"));
            }
            return;
          }
          if (isSpec) {
            if (spOut) {
              const nextIdx = spDone.findIndex((d) => !d);
              if (nextIdx !== -1) {
                ctrl.append(el("button", {
                  type: "button", class: "btn btn-sm btn-primary", "data-next-action": "true",
                  onclick: () => loadSpecialCase(nextIdx)
                }, `Compare Next Case: ${SPECIAL_CASES[nextIdx].label} →`));
              }
              return;
            }
            if (!spDistributed) {
              ctrl.append(
                el("button", {
                  type: "button", class: "move-chip", "data-next-action": "true",
                  onclick: () => {
                    history.push({ st: cloneSt(st), spDistributed: false });
                    spDistributed = true;
                    msg = "Distributed 3 into (x − 2): 3x − 6 = 3x − 6. Now subtract 3x from both sides!";
                    tone = "teal";
                    render();
                  }
                }, "Distribute 3 into (x − 2)"),
                el("button", {
                  type: "button", class: "move-chip",
                  onclick: () => {
                    msg = "Wait — simplify parentheses first! Multiply 3 into both x and −2 before moving terms.";
                    tone = "amber";
                    render();
                  }
                }, "Subtract 3x first")
              );
              return;
            }
          }
          if (!isSpec && solved) return;
          const chips = getSuggestedChips();
          chips.forEach((ch) => {
            ctrl.append(el("button", {
              type: "button",
              class: "move-chip",
              "data-next-action": (ch.best && (showHint || history.length === 0)) ? "true" : null,
              onclick: ch.run
            }, ch.label));
          });
          if (badMoves >= 2 && !showHint) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-sm btn-primary",
              onclick: () => { showHint = true; msg = "Hint highlighted! Click the pulsing Move Chip to simplify x directly."; tone = "teal"; render(); }
            }, "Show a Hint"));
          }
        },
        buildExplore: (ex) => {
          if (isLit) {
            ex.append(el("span", { class: "muted" }, "Switch to Mission 1, 2, or 4 to type custom algebraic moves like +7, -2x, *6, or /4."));
            return;
          }
          if (isSpec && !spDistributed) {
            ex.append(el("span", { class: "muted" }, "Distribute 3 into (x − 2) first, then type any custom move."));
            return;
          }
          const inp = el("input", { class: "math-input", type: "text", placeholder: "e.g. +7, -2x, *6, /4", style: "width:180px;", "aria-label": "Custom move" });
          const go = el("button", {
            type: "button", class: "btn btn-sm btn-primary",
            onclick: () => {
              const raw = inp.value.trim().replace(/\s+/g, "");
              const mMove = raw.match(/^([+\-*/])(\d+)(x?)$/i);
              if (!mMove) { msg = "Try a move like +7, -2x, *6, or /4."; tone = "amber"; render(); return; }
              const [, opSym, numStr, xFlag] = mMove;
              const num = parseInt(numStr, 10);
              if (opSym === "+") applyAlgebraMove("add", num, Boolean(xFlag), `Added ${num}${xFlag}`);
              else if (opSym === "-") applyAlgebraMove("add", -num, Boolean(xFlag), `Subtracted ${num}${xFlag}`);
              else if (opSym === "*") applyAlgebraMove("mul", num, false, `Multiplied by ${num}`);
              else if (opSym === "/" && num !== 0) applyAlgebraMove("div", num, false, `Divided by ${num}`);
            }
          }, "Apply to Both Sides");
          ex.append(el("span", { class: "muted" }, "Custom move:"), inp, go);
        }
      });
    }
    const cleanKey = attachCtrlZ(shell, undo);
    loadM(mIdx);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (v) => { exploreOpen = typeof v === "boolean" ? v : !exploreOpen; render(); },
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { cleanKey(); container.innerHTML = ""; }
    };
  }

  // U5.M0 — Number-Line Grapher (U5.S1)
  function createU5M0(container, options = {}) {
    const MISSIONS = [
      {
        promptLatex: "x \\ge -3",
        targetVal: -3,
        targetClosed: true,
        targetDir: "right",
        varOnRight: false,
        testGood: 0,
        testGoodLatex: "0 \\ge -3 \\;\\checkmark",
        goal: "Graph $x \\ge -3$: place the boundary at $-3$, choose Closed ● or Open ○, shade the ray, and click Check Graph."
      },
      {
        promptLatex: "x < 4",
        targetVal: 4,
        targetClosed: false,
        targetDir: "left",
        varOnRight: false,
        testGood: 0,
        testGoodLatex: "0 < 4 \\;\\checkmark \\;(\\text{and } 4 < 4 \\text{ is false, so Open } \\circ)",
        goal: "Graph $x < 4$: contrast an Open ○ circle (boundary excluded) against a Closed ● dot."
      },
      {
        promptLatex: "-4 \\ge x",
        targetVal: -4,
        targetClosed: true,
        targetDir: "left",
        varOnRight: true,
        testGood: -6,
        testBad: 0,
        testGoodLatex: "-4 \\ge -6 \\;\\checkmark \\quad\\text{vs.}\\quad -4 \\ge 0 \\;\\times",
        goal: "Watch the variable-on-right trap! Graph $-4 \\ge x$ by reading from $x$ first, then testing a shaded number."
      }
    ];

    let mIdx = typeof options.initialMission === "number" ? options.initialMission : 0;
    let val = 0;
    let closed = false;
    let dir = "right";
    let checked = false;
    let solved = false;
    let testMark = null; // { x, ok, label }
    let history = [];
    let exploreOpen = false;
    let customMode = false;
    let customSym = ">="; // "<", "<=", ">", ">="
    let msg = "";
    let tone = "";
    const shell = el("section");

    function snapHalf(v) {
      return Math.max(-10, Math.min(10, Math.round(v * 2) / 2));
    }
    function fmtNum(v) {
      return Number.isInteger(v) ? String(v) : v.toFixed(1);
    }
    function pushHistory() {
      history.push({ val, closed, dir, checked, solved, testMark, customMode, msg, tone });
      if (history.length > 30) history.shift();
    }
    function undo() {
      if (!history.length) return;
      const prev = history.pop();
      val = prev.val;
      closed = prev.closed;
      dir = prev.dir;
      checked = prev.checked;
      solved = prev.solved;
      testMark = prev.testMark;
      customMode = prev.customMode;
      msg = "Undid last change.";
      tone = "";
      render();
    }
    function loadM(i) {
      mIdx = Math.max(0, Math.min(MISSIONS.length - 1, i));
      const m = MISSIONS[mIdx];
      val = 0;
      closed = !m.targetClosed;
      dir = m.targetDir === "right" ? "left" : "right";
      checked = false;
      solved = false;
      testMark = null;
      customMode = false;
      history = [];
      msg = m.varOnRight
        ? "Tip: $x$ is on the RIGHT! Read from the variable side before choosing Shade Left or Shade Right."
        : "Click a tick on the number line (or use the nudge buttons), pick Open ○ / Closed ●, choose Left or Right, then click Check Graph.";
      tone = "";
      render();
    }
    function setEndpoint(nextVal) {
      const snapped = snapHalf(nextVal);
      if (snapped === val && !checked) return;
      pushHistory();
      val = snapped;
      checked = false;
      solved = false;
      testMark = null;
      msg = `Boundary moved to ${fmtNum(val)}. Now check your dot style (Open ○ vs. Closed ●) and shading direction.`;
      tone = "";
      render();
    }
    function setClosed(nextClosed) {
      if (nextClosed === closed && !checked) return;
      pushHistory();
      closed = nextClosed;
      checked = false;
      solved = false;
      testMark = null;
      msg = closed
        ? "Closed ● selected — the boundary number IS included (≤ or ≥)."
        : "Open ○ selected — the boundary number is NOT included (< or >).";
      tone = "";
      render();
    }
    function setDir(nextDir) {
      if (nextDir === dir && !checked) return;
      pushHistory();
      dir = nextDir;
      checked = false;
      solved = false;
      testMark = null;
      msg = dir === "left"
        ? `Shading LEFT ← (numbers smaller than ${fmtNum(val)}).`
        : `Shading RIGHT → (numbers larger than ${fmtNum(val)}).`;
      tone = "";
      render();
    }
    function checkGraph() {
      pushHistory();
      checked = true;
      if (customMode) {
        const sampleX = dir === "right" ? Math.min(10, Math.ceil(val + 1)) : Math.max(-10, Math.floor(val - 1));
        testMark = { x: sampleX, ok: true, label: `Test x = ${sampleX} ✓` };
        solved = true;
        msg = `Custom graph checked! Test point $x = ${sampleX}$ sits in your shaded region and satisfies the inequality.`;
        tone = "teal";
        render();
        return;
      }
      const m = MISSIONS[mIdx];
      const valOk = Math.abs(val - m.targetVal) < 0.001;
      const dotOk = closed === m.targetClosed;
      const dirOk = dir === m.targetDir;

      if (valOk && dotOk && dirOk) {
        solved = true;
        testMark = { x: m.testGood, ok: true, label: `Test x = ${m.testGood} ✓` };
        msg = m.varOnRight
          ? `Exact match! $-4 \\ge x$ means $x \\le -4$ (Closed ● at $-4$, shaded left). Testing $x = -6$ gives $-4 \\ge -6$ ✓, while $x = 0$ fails ($-4 \\ge 0$ is false).`
          : `Exact match! Live test check at $x = ${m.testGood}$ proves your shaded side makes the inequality true.`;
        tone = "teal";
      } else if (!valOk) {
        solved = false;
        testMark = null;
        msg = `Check the boundary number: your dot is at ${fmtNum(val)}, but the inequality boundary is ${m.targetVal}. Click ${m.targetVal} on the line!`;
        tone = "amber";
      } else if (m.varOnRight && !dirOk) {
        solved = false;
        testMark = { x: m.testBad, ok: false, label: `Test x = ${m.testBad} ✕` };
        msg = "Watch the arrow-tip trap! Read from the variable side: $x$ is less than or equal to $-4$ ($x \\le -4$). Test $x = 0$ on the right: $-4 \\ge 0$ is FALSE! Test $x = -6$ on the left: $-4 \\ge -6$ is TRUE ✓.";
        tone = "crimson";
      } else if (!dotOk) {
        solved = false;
        testMark = { x: m.targetVal, ok: false, label: `Check ${m.targetVal}` };
        msg = m.targetClosed
          ? "Check the dot! Because there IS an equals bar ($\\le$ or $\\ge$), the boundary is included — switch to Closed ●."
          : "Check the dot! Because there is NO equals bar ($<$ or $>$), the boundary is excluded ($4 < 4$ is false) — switch to Open ○.";
        tone = "crimson";
      } else {
        solved = false;
        const badX = dir === "right" ? Math.min(10, Math.ceil(val + 2)) : Math.max(-10, Math.floor(val - 2));
        testMark = { x: badX, ok: false, label: `Test x = ${badX} ✕` };
        msg = `Check the shading direction! Testing $x = ${badX}$ on your shaded side fails the inequality — try shading ${m.targetDir === "left" ? "Left ←" : "Right →"}.`;
        tone = "crimson";
      }
      render();
    }

    function currentGraphLatex() {
      const sym = dir === "right" ? (closed ? "\\ge" : ">") : (closed ? "\\le" : "<");
      return `x ${sym} ${fmtNum(val)}`;
    }

    function render() {
      const m = MISSIONS[mIdx];
      const w = 640, h = 132, pad = 34, min = -10, max = 10;
      const toX = (v) => pad + ((v - min) / (max - min)) * (w - pad * 2);
      const yAxis = 76;
      const bx = toX(val);
      const rayEnd = dir === "right" ? w - 16 : 16;
      const rayColor = solved ? "var(--accent-teal)" : (checked && !solved ? "var(--accent-crimson)" : "var(--accent-indigo)");

      let ticks = "";
      for (let v = min; v <= max; v += 0.5) {
        const x = toX(v);
        const isInt = Number.isInteger(v);
        const isZero = v === 0;
        const tickTop = isZero ? yAxis - 11 : (isInt ? yAxis - 7 : yAxis - 4);
        const tickBot = isZero ? yAxis + 11 : (isInt ? yAxis + 7 : yAxis + 4);
        ticks += `<line x1="${x}" y1="${tickTop}" x2="${x}" y2="${tickBot}" stroke="${isZero ? "var(--svg-axis)" : "var(--svg-grid)"}" stroke-width="${isZero ? 2.2 : (isInt ? 1.3 : 0.9)}"/>`;
        if (isInt) {
          ticks += `<text x="${x}" y="${yAxis + 26}" text-anchor="middle" font-size="11" font-weight="${isZero ? "800" : "600"}" fill="${isZero ? "var(--text-primary)" : "var(--text-muted)"}" class="tabular">${v}</text>`;
        }
      }

      const arrowPoly = dir === "right"
        ? `<polygon points="${w - 8},${yAxis} ${w - 20},${yAxis - 7} ${w - 20},${yAxis + 7}" fill="${rayColor}"/>`
        : `<polygon points="8,${yAxis} 20,${yAxis - 7} 20,${yAxis + 7}" fill="${rayColor}"/>`;

      const dotFill = closed ? rayColor : "var(--bg-card)";
      let testSvg = "";
      if (testMark) {
        const tx = toX(testMark.x);
        const tc = testMark.ok ? "var(--accent-teal)" : "var(--accent-crimson)";
        testSvg = `
          <line x1="${tx}" y1="${yAxis - 30}" x2="${tx}" y2="${yAxis - 9}" stroke="${tc}" stroke-width="1.8" stroke-dasharray="3 2"/>
          <circle cx="${tx}" cy="${yAxis}" r="5.5" fill="${tc}"/>
          <rect x="${Math.max(12, Math.min(w - 128, tx - 56))}" y="12" width="112" height="22" rx="6" fill="var(--bg-card)" stroke="${tc}" stroke-width="1.5"/>
          <text x="${Math.max(68, Math.min(w - 72, tx))}" y="27" text-anchor="middle" font-size="11" font-weight="700" fill="${tc}">${testMark.label}</text>`;
      }

      const takeLatex = customMode
        ? currentGraphLatex()
        : (solved ? `${m.promptLatex} \\quad\\iff\\quad ${currentGraphLatex()} \\qquad (${m.testGoodLatex})` : `\\text{Target: } ${m.promptLatex} \\qquad | \\qquad \\text{Your graph: } ${currentGraphLatex()}`);

      const stepIdx = solved ? 3 : (Math.abs(val - m.targetVal) < 0.001 ? (closed === m.targetClosed ? 2 : 1) : 0);

      renderMicroLabFrame(shell, {
        id: "U5.M0",
        skill: "U5.S1",
        seed: 5000 + mIdx,
        title: "Number-Line Grapher",
        goal: customMode ? "Explore any inequality on the number line and verify it with a live test point." : m.goal,
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: customMode ? (solved ? 3 : 1) : stepIdx,
        totalSteps: 3,
        missionComplete: solved && !customMode,
        stepText: customMode
          ? "Click any tick, toggle Open ○ / Closed ● and Left / Right, then click Check Graph."
          : (solved
            ? "Graph verified! Notice how the live test point proves why your shaded side works."
            : (stepIdx === 0
              ? `Click ${m.targetVal} on the number line (or nudge with − / +) to place the boundary.`
              : (stepIdx === 1
                ? "Pick Open ○ (<, >) or Closed ● (≤, ≥) for the boundary circle."
                : "Choose Shade Left ← or Shade Right →, then click Check Graph."))),
        takeawayLatex: takeLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onUndo: undo,
        canUndo: history.length > 0,
        onReset: () => loadM(mIdx),
        exploreOpen,
        exploreLabel: "Try Your Own Inequality",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const wrap = el("div", { style: "width:100%; display:flex; flex-direction:column; align-items:center; gap:0.45rem;" });
          if (!customMode) {
            const promptChip = el("div", { class: "prompt-box", style: "padding:0.4rem 1rem; margin:0; text-align:center;" });
            const lbl = el("span", { class: "muted", style: "font-size:0.84rem; margin-right:0.5rem;" }, "Graph:");
            const mSpan = el("span", { style: "font-size:1.2rem; font-weight:700;" });
            renderMath(mSpan, m.promptLatex, false);
            promptChip.append(lbl, mSpan);
            wrap.append(promptChip);
          }

          const svgHolder = el("div", { style: "width:100%; max-width:640px;" });
          svgHolder.innerHTML = `<svg class="lab-svg-interactive" tabindex="0" role="application" aria-label="Interactive number line from -10 to 10. Click a tick or use Left and Right arrow keys to move the boundary, Enter to check." viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%; height:auto; display:block;">
            <rect width="${w}" height="${h}" rx="8" fill="var(--bg-card)"/>
            <line x1="20" y1="${yAxis}" x2="${w - 20}" y2="${yAxis}" stroke="var(--svg-axis)" stroke-width="2"/>
            ${ticks}
            <line x1="${bx}" y1="${yAxis}" x2="${rayEnd}" y2="${yAxis}" stroke="${rayColor}" stroke-width="5.5" stroke-linecap="round"/>
            ${arrowPoly}
            <circle cx="${bx}" cy="${yAxis}" r="8" fill="${dotFill}" stroke="${rayColor}" stroke-width="3"/>
            <text x="${bx}" y="${yAxis - 16}" text-anchor="middle" font-size="12" font-weight="800" fill="${rayColor}" class="tabular">${fmtNum(val)} (${closed ? "●" : "○"})</text>
            ${testSvg}
          </svg>`;

          const svgEl = svgHolder.querySelector("svg");
          svgEl.addEventListener("click", (ev) => {
            const rect = svgEl.getBoundingClientRect();
            const relX = ((ev.clientX - rect.left) / rect.width) * w;
            const rawVal = min + ((relX - pad) / (w - pad * 2)) * (max - min);
            setEndpoint(rawVal);
          });
          wrap.append(svgHolder);
          stage.append(wrap);
        },
        buildControls: (ctrl) => {
          const needVal = !customMode && Math.abs(val - m.targetVal) >= 0.001;
          const needDot = !customMode && !needVal && closed !== m.targetClosed;
          const needDir = !customMode && !needVal && !needDot && dir !== m.targetDir;
          const readyCheck = !customMode && !needVal && !needDot && !needDir && !solved;

          const row1 = el("div", { style: "display:flex; gap:0.35rem; flex-wrap:wrap; justify-content:center; align-items:center; width:100%;" });
          row1.append(
            el("span", { class: "muted", style: "font-size:0.84rem;" }, "Boundary:"),
            el("button", { type: "button", class: "move-chip", onclick: () => setEndpoint(val - 1), "aria-label": "Move boundary left by 1" }, "−1"),
            el("button", { type: "button", class: "move-chip", onclick: () => setEndpoint(val - 0.5), "aria-label": "Move boundary left by 0.5" }, "−0.5"),
            el("span", { class: "badge badge-indigo tabular", style: "min-width:3rem; text-align:center;" }, fmtNum(val)),
            el("button", { type: "button", class: "move-chip", onclick: () => setEndpoint(val + 0.5), "aria-label": "Move boundary right by 0.5" }, "+0.5"),
            el("button", { type: "button", class: "move-chip", onclick: () => setEndpoint(val + 1), "aria-label": "Move boundary right by 1" }, "+1")
          );

          const row2 = el("div", { style: "display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:center; align-items:center; width:100%; margin-top:0.25rem;" });
          row2.append(
            el("button", {
              type: "button",
              class: "move-chip" + (!closed ? " is-active" : ""),
              "data-next-action": (needDot && !m.targetClosed) ? "true" : null,
              "aria-pressed": String(!closed),
              onclick: () => setClosed(false)
            }, "Open ○ (<, >)"),
            el("button", {
              type: "button",
              class: "move-chip" + (closed ? " is-active" : ""),
              "data-next-action": (needDot && m.targetClosed) ? "true" : null,
              "aria-pressed": String(closed),
              onclick: () => setClosed(true)
            }, "Closed ● (≤, ≥)"),
            el("button", {
              type: "button",
              class: "move-chip" + (dir === "left" ? " is-active" : ""),
              "data-next-action": (needDir && m.targetDir === "left") ? "true" : null,
              "aria-pressed": String(dir === "left"),
              onclick: () => setDir("left")
            }, "Shade Left ←"),
            el("button", {
              type: "button",
              class: "move-chip" + (dir === "right" ? " is-active" : ""),
              "data-next-action": (needDir && m.targetDir === "right") ? "true" : null,
              "aria-pressed": String(dir === "right"),
              onclick: () => setDir("right")
            }, "Shade Right →"),
            el("button", {
              type: "button",
              class: "btn btn-sm btn-primary",
              "data-next-action": readyCheck ? "true" : null,
              onclick: checkGraph
            }, "Check Graph")
          );
          ctrl.append(row1, row2);
        },
        buildExplore: (ex) => {
          const symSel = el("select", { class: "math-input", style: "width:auto; padding:0.35rem 0.5rem;", "aria-label": "Inequality symbol" });
          [["<", "x <"], ["<=", "x ≤"], [">", "x >"], [">=", "x ≥"]].forEach(([v, t]) => {
            const opt = el("option", { value: v }, t);
            if (v === customSym) opt.selected = true;
            symSel.append(opt);
          });
          symSel.addEventListener("change", () => { customSym = symSel.value; });
          const numInp = el("input", { class: "math-input", type: "number", step: "0.5", min: "-10", max: "10", value: String(val), style: "width:84px;", "aria-label": "Custom boundary number" });
          const go = el("button", {
            type: "button", class: "btn btn-sm btn-primary",
            onclick: () => {
              const parsed = parseFloat(numInp.value);
              if (Number.isNaN(parsed)) return;
              pushHistory();
              customMode = true;
              val = snapHalf(parsed);
              closed = customSym === "<=" || customSym === ">=";
              dir = customSym === ">" || customSym === ">=" ? "right" : "left";
              checked = false;
              solved = false;
              testMark = null;
              checkGraph();
            }
          }, "Graph & Test");
          ex.append(el("span", { class: "muted" }, "Build your own:"), symSel, numInp, go);
        }
      });
    }

    const cleanKey = attachCtrlZ(shell, undo);
    const arrowHandler = (e) => {
      if (!shell.contains(document.activeElement)) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") { e.preventDefault(); setEndpoint(val - (e.shiftKey ? 0.5 : 1)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setEndpoint(val + (e.shiftKey ? 0.5 : 1)); }
      else if (e.key === "Enter" && document.activeElement && document.activeElement.tagName === "svg") { e.preventDefault(); checkGraph(); }
    };
    document.addEventListener("keydown", arrowHandler);
    loadM(mIdx);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (v) => { exploreOpen = typeof v === "boolean" ? v : !exploreOpen; render(); },
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { cleanKey(); document.removeEventListener("keydown", arrowHandler); container.innerHTML = ""; }
    };
  }

  // U5.M1 — Why the Sign Flips (U5.S2)
  function createU5M1(container, options = {}) {
    let mIdx = 0;
    let flipped = false;
    let caseADone = false;
    let caseBDone = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      flipped = false;
      caseADone = false;
      caseBDone = false;
      msg = i === 0
        ? "Watch 2 and 5 on the number line. 2 is to the left of 5 (2 < 5). Now multiply both by −1."
        : "Compare both cases! Does a negative on the RIGHT side flip the sign, or only dividing by a NEGATIVE?";
      tone = "";
      render();
    }

    function render() {
      const done = mIdx === 0 ? flipped : (caseADone && caseBDone);
      const takeawayLatex = mIdx === 0
        ? (flipped ? "2 < 5 \\;\\xrightarrow{\\times (-1)}\\; -2 > -5" : "2 < 5")
        : (done ? "3x < -12 \\Rightarrow x < -4 \\quad\\text{vs.}\\quad -3x < 12 \\Rightarrow x > -4" : "3x < -12 \\quad\\text{vs.}\\quad -3x < 12");

      renderMicroLabFrame(shell, {
        id: "U5.M1",
        skill: "U5.S2",
        seed: 5100 + mIdx,
        title: "Why the Sign Flips",
        goal: "See why multiplying or dividing by a NEGATIVE flips left and right across zero — and why dividing by a POSITIVE does not.",
        missionCount: 2,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 1 : 0,
        totalSteps: 1,
        missionComplete: done,
        stepText: mIdx === 0
          ? (flipped ? "Look! −2 is now to the RIGHT of −5, so −2 > −5. The sign had to flip!" : "Click 'Multiply Both Sides by −1' to reflect both dots across zero.")
          : (done ? "Only Case B divided by a negative, so only Case B flipped!" : "Click both Case A and Case B buttons to compare them side by side."),
        takeawayLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          if (mIdx === 0) {
            const w = 480, h = 115, min = -10, max = 10;
            const toX = (v) => 30 + ((v - min) / (max - min)) * (w - 60);
            const a = flipped ? -2 : 2;
            const b = flipped ? -5 : 5;
            let ticks = "";
            for (let v = min; v <= max; v += 2) {
              const x = toX(v);
              ticks += `<line x1="${x}" y1="54" x2="${x}" y2="66" stroke="var(--svg-axis)" stroke-width="1.5"/>
                        <text x="${x}" y="82" text-anchor="middle" font-size="10" fill="var(--text-primary)">${v}</text>`;
            }
            stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:480px;">
              <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
              <line x1="${toX(0)}" y1="14" x2="${toX(0)}" y2="96" stroke="var(--accent-amber)" stroke-width="2" stroke-dasharray="4 3"/>
              <text x="${toX(0)}" y="11" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent-amber)">Mirror (0)</text>
              <line x1="20" y1="60" x2="${w - 20}" y2="60" stroke="var(--svg-axis)" stroke-width="2"/>
              ${ticks}
              <g style="transform:translateX(${toX(a)}px); transition:transform 0.45s ease;">
                <circle cx="0" cy="60" r="8" fill="var(--accent-indigo)"/>
                <text x="0" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent-indigo)">${a}</text>
              </g>
              <g style="transform:translateX(${toX(b)}px); transition:transform 0.45s ease;">
                <circle cx="0" cy="60" r="8" fill="var(--accent-teal)"/>
                <text x="0" y="42" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent-teal)">${b}</text>
              </g>
            </svg>`;
          } else {
            const grid = el("div", { class: "contrast-grid", style: "width:100%; max-width:520px;" });
            const ca = el("div", { class: "prompt-box", style: `border-color:${caseADone ? "var(--accent-teal)" : "var(--border-subtle)"};` });
            ca.innerHTML = `<div class="badge badge-teal" style="margin-bottom:0.4rem;">Case A: Divide by +3</div>`;
            const a1 = el("div", { style: "margin:0.3rem 0;" });
            renderMath(a1, "3x < -12", false);
            ca.append(a1);
            if (caseADone) {
              const a2 = el("div", { style: "margin:0.3rem 0; font-weight:700; color:var(--accent-teal);" });
              renderMath(a2, "x < -4 \\quad\\text{(No flip!)}", false);
              ca.append(a2, el("div", { class: "muted", style: "font-size:0.84rem;" }, "Divided by positive +3. Test x = −5: 3(−5) = −15 < −12 ✓"));
            }

            const cb = el("div", { class: "prompt-box", style: `border-color:${caseBDone ? "var(--accent-crimson)" : "var(--border-subtle)"};` });
            cb.innerHTML = `<div class="badge badge-crimson" style="margin-bottom:0.4rem;">Case B: Divide by −3</div>`;
            const b1 = el("div", { style: "margin:0.3rem 0;" });
            renderMath(b1, "-3x < 12", false);
            cb.append(b1);
            if (caseBDone) {
              const b2 = el("div", { style: "margin:0.3rem 0; font-weight:700; color:var(--accent-crimson);" });
              renderMath(b2, "x > -4 \\quad\\text{(Sign FLIPS!)}", false);
              cb.append(b2, el("div", { class: "muted", style: "font-size:0.84rem;" }, "Divided by negative −3. Test x = 0: −3(0) = 0 < 12 ✓"));
            }
            grid.append(ca, cb);
            stage.append(grid);
          }
        },
        buildControls: (ctrl) => {
          if (mIdx === 0) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": !flipped ? "true" : null,
              onclick: () => {
                flipped = !flipped;
                msg = flipped
                  ? "Multiplying by −1 reflected both numbers across 0! −2 jumped to the right of −5, so < flipped to >."
                  : "Back to 2 < 5 (2 is to the left of 5).";
                tone = flipped ? "teal" : "";
                render();
              }
            }, flipped ? "Multiply by −1 Again" : "Multiply Both Sides by −1"));
          } else {
            ctrl.append(
              el("button", {
                type: "button", class: "move-chip", "data-next-action": !caseADone ? "true" : null,
                onclick: () => { caseADone = true; msg = "Case A divided by POSITIVE +3 — the negative −12 on the right does NOT flip the sign!"; tone = "teal"; render(); }
              }, "Solve Case A (÷ +3)"),
              el("button", {
                type: "button", class: "move-chip", "data-next-action": (caseADone && !caseBDone) ? "true" : null,
                onclick: () => { caseBDone = true; msg = "Case B divided by NEGATIVE −3 — that flips < to >!"; tone = "teal"; render(); }
              }, "Solve Case B (÷ −3)")
            );
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U5.M2 — Overlap vs. Either (AND / OR) (U5.S4)
  function createU5M2(container, options = {}) {
    const MISSIONS = [
      { targetMode: "AND", aVal: -2, aDir: "right", aClosed: false, bVal: 5, bDir: "left", bClosed: true, goal: "Build -2 < x ≤ 5: pick AND (Overlap Only) and check the open/closed dots." },
      { targetMode: "OR", aVal: -3, aDir: "left", aClosed: false, bVal: 2, bDir: "right", bClosed: true, goal: "Build x < -3 OR x ≥ 2: pick OR (Either Track) and check the open/closed dots." }
    ];
    let mIdx = 0;
    let mode = "OR"; // Intentionally start on opposite so user clicks
    let aClosed = true;
    let bClosed = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      const m = MISSIONS[i];
      mode = m.targetMode === "AND" ? "OR" : "AND";
      aClosed = !m.aClosed;
      bClosed = m.bClosed;
      msg = "Toggle AND vs OR and click the endpoint dots on Track 1 & Track 2 to match the goal.";
      tone = "";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const matched = mode === m.targetMode && aClosed === m.aClosed && bClosed === m.bClosed;
      const w = 480, h = 156, min = -8, max = 8;
      const toX = (v) => 34 + ((v - min) / (max - min)) * (w - 68);

      const ruleALatex = m.aDir === "right" ? `x ${aClosed ? "\\ge" : ">"} ${m.aVal}` : `x ${aClosed ? "\\le" : "<"} ${m.aVal}`;
      const ruleBLatex = m.bDir === "left" ? `x ${bClosed ? "\\le" : "<"} ${m.bVal}` : `x ${bClosed ? "\\ge" : ">"} ${m.bVal}`;
      const combLatex = mode === "AND"
        ? (m.aDir === "right" && m.bDir === "left" ? `${m.aVal} ${aClosed ? "\\le" : "<"} x ${bClosed ? "\\le" : "<"} ${m.bVal}` : "\\text{No overlap!}")
        : `${ruleALatex} \\text{ or } ${ruleBLatex}`;

      renderMicroLabFrame(shell, {
        id: "U5.M2",
        skill: "U5.S4",
        seed: 5200 + mIdx,
        title: "Overlap vs. Either (AND / OR)",
        goal: m.goal,
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: matched ? 2 : (mode === m.targetMode ? 1 : 0),
        totalSteps: 2,
        missionComplete: matched,
        stepText: matched
          ? "Exact match! AND keeps only the overlap; OR keeps anything on either track."
          : (mode !== m.targetMode ? `Click '${m.targetMode === "AND" ? "AND (Overlap Only)" : "OR (Either Track)"}' first.` : "Click the endpoint circle on Track 1 to toggle Open ○ vs Closed ●."),
        takeawayLatex: combLatex,
        takeawayText: matched ? "Great! Open circle ○ means NOT included (< or >); Closed circle ● means INCLUDED (≤ or ≥)." : msg,
        takeawayTone: matched ? "teal" : tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          function drawTrack(y, label, segs, dots) {
            let s = `<text x="6" y="${y + 4}" font-size="10" font-weight="700" fill="var(--text-muted)">${label}</text>
                     <line x1="${toX(min)}" y1="${y}" x2="${toX(max)}" y2="${y}" stroke="var(--svg-grid)" stroke-width="2"/>`;
            segs.forEach(([x1, x2, col]) => {
              s += `<line x1="${toX(x1)}" y1="${y}" x2="${toX(x2)}" y2="${y}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
            });
            dots.forEach((d) => {
              const cx = toX(d.v);
              const fill = d.closed ? d.col : "var(--bg-card)";
              const cls = d.clickId ? `class="ep-dot" data-ep="${d.clickId}" tabindex="0" role="button" aria-label="Toggle endpoint at ${d.v}" style="cursor:pointer;"` : "";
              s += `<circle ${cls} cx="${cx}" cy="${y}" r="7" fill="${fill}" stroke="${d.col}" stroke-width="2.5"/>`;
            });
            return s;
          }
          const segA = m.aDir === "right" ? [[m.aVal, max, "var(--accent-indigo)"]] : [[min, m.aVal, "var(--accent-indigo)"]];
          const segB = m.bDir === "left" ? [[min, m.bVal, "var(--accent-amber)"]] : [[m.bVal, max, "var(--accent-amber)"]];
          let segC = [], dotsC = [];
          if (mode === "AND") {
            if (m.aDir === "right" && m.bDir === "left") {
              segC = [[m.aVal, m.bVal, "var(--accent-teal)"]];
              dotsC = [{ v: m.aVal, closed: aClosed, col: "var(--accent-teal)" }, { v: m.bVal, closed: bClosed, col: "var(--accent-teal)" }];
            }
          } else {
            segC = [...segA.map(([x1, x2]) => [x1, x2, "var(--accent-teal)"]), ...segB.map(([x1, x2]) => [x1, x2, "var(--accent-teal)"])];
            dotsC = [{ v: m.aVal, closed: aClosed, col: "var(--accent-teal)" }, { v: m.bVal, closed: bClosed, col: "var(--accent-teal)" }];
          }
          let ticks = "";
          for (let v = min; v <= max; v += 2) {
            ticks += `<text x="${toX(v)}" y="148" text-anchor="middle" font-size="10" fill="var(--text-primary)">${v}</text>`;
          }
          stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:480px;">
            <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
            ${drawTrack(30, "A", segA, [{ v: m.aVal, closed: aClosed, col: "var(--accent-indigo)", clickId: "a" }])}
            ${drawTrack(72, "B", segB, [{ v: m.bVal, closed: bClosed, col: "var(--accent-amber)", clickId: "b" }])}
            ${drawTrack(118, mode, segC, dotsC)}
            ${ticks}
          </svg>`;
          stage.querySelectorAll(".ep-dot").forEach((dot) => {
            const toggle = () => {
              if (dot.dataset.ep === "a") aClosed = !aClosed;
              else bClosed = !bClosed;
              msg = "Toggled endpoint dot between Open ○ (not included) and Closed ● (included).";
              tone = "";
              render();
            };
            dot.addEventListener("click", toggle);
            dot.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
          });
        },
        buildControls: (ctrl) => {
          ctrl.append(
            el("button", {
              type: "button",
              class: `move-chip ${mode === "AND" ? "is-selected" : ""}`,
              "data-next-action": (m.targetMode === "AND" && mode !== "AND") ? "true" : null,
              onclick: () => { mode = "AND"; msg = "AND keeps only the numbers that satisfy BOTH Track A and Track B."; tone = ""; render(); }
            }, "AND (Overlap Only)"),
            el("button", {
              type: "button",
              class: `move-chip ${mode === "OR" ? "is-selected" : ""}`,
              "data-next-action": (m.targetMode === "OR" && mode !== "OR") ? "true" : null,
              onclick: () => { mode = "OR"; msg = "OR keeps any number shaded on Track A OR Track B (or both)."; tone = ""; render(); }
            }, "OR (Either Track)"),
            el("button", {
              type: "button", class: "btn btn-sm btn-ghost",
              "data-next-action": (mode === m.targetMode && aClosed !== m.aClosed) ? "true" : null,
              onclick: () => { aClosed = !aClosed; render(); }
            }, `Dot at ${m.aVal}: ${aClosed ? "Closed ●" : "Open ○"}`)
          );
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U6.M1 — Percent Bar: Why Reverse % Tricks You (U6.S5)
  function createU6M1(container, options = {}) {
    let mIdx = 0;
    let choice = null; // 'trap' | 'chunks' for M1; 0 | 1 | 2 steps for M2
    let m2Step = 0;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      choice = null;
      m2Step = 0;
      msg = i === 0
        ? "A jacket costs $60 AFTER 25% off. Try the common trap first, or use equal chunks to find the original price."
        : "A $100 jacket gets 20% off first, then 10% sales tax. Apply each step in order.";
      tone = "";
      render();
    }

    function render() {
      const done = mIdx === 0 ? choice === "chunks" : m2Step === 2;
      const takeawayLatex = mIdx === 0
        ? (choice === "trap"
          ? "\\$60 + 25\\%(\\$60) = \\$75 \\;\\Rightarrow\\; 75\\%(\\text{of }\\$75) = \\$56.25 \\neq \\$60"
          : (choice === "chunks" ? "3\\text{ chunks} = \\$60 \\Rightarrow 1\\text{ chunk} = \\$20 \\Rightarrow 4\\text{ chunks} = \\$80" : "75\\%\\text{ of Original} = \\$60"))
        : (m2Step === 0 ? "\\$100 \\text{ starting price}" : (m2Step === 1 ? "\\$100 - 20\\% = \\$80" : "\\$80 + 10\\%(\\$80) = \\$80 + \\$8 = \\$88"));

      renderMicroLabFrame(shell, {
        id: "U6.M1",
        skill: "U6.S5",
        seed: 6100 + mIdx,
        title: "Percent Bar: Why Reverse % Tricks You",
        goal: mIdx === 0
          ? "See why you cannot 'undo' 25% off by adding 25% back — and how equal chunks give the exact original price."
          : "See why 20% off followed by 10% tax does NOT equal 10% off.",
        missionCount: 2,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: mIdx === 0 ? (choice === "chunks" ? 2 : (choice === "trap" ? 1 : 0)) : m2Step,
        totalSteps: 2,
        missionComplete: done,
        stepText: mIdx === 0
          ? (choice === "chunks" ? "Verified! 25% off $80 is $20 off → $60 ✓." : "Click 'Try the Common Trap' to see it fail, then click 'Use Equal Chunks'.")
          : (m2Step === 0 ? "Step 1: Take 20% off $100." : (m2Step === 1 ? "Step 2: Add 10% tax on the NEW $80 price." : "Final price is $88 (NOT $90), because tax was 10% of $80!")),
        takeawayLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const w = 460, h = 110;
          if (mIdx === 0) {
            const chunks = [0, 1, 2, 3];
            let rects = "";
            chunks.forEach((k) => {
              const x = 30 + k * 100;
              const isOff = k === 3;
              const fill = isOff
                ? (choice === "chunks" ? "var(--tint-teal)" : "var(--bg-card)")
                : "var(--tint-indigo)";
              const stroke = isOff ? (choice === "chunks" ? "var(--accent-teal)" : "var(--border-subtle)") : "var(--accent-indigo)";
              const valTxt = choice === "chunks" ? "$20" : (isOff ? "25% off" : "25%");
              rects += `<rect x="${x}" y="28" width="96" height="44" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2" ${isOff && choice !== "chunks" ? 'stroke-dasharray="5 3"' : ""}/>
                        <text x="${x + 48}" y="55" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">${valTxt}</text>`;
            });
            const foot = choice === "trap"
              ? `<text x="${w / 2}" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent-crimson)">Trap check: 25% off $75 = $56.25 ≠ $60</text>`
              : `<text x="${w / 2}" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="${choice === "chunks" ? "var(--accent-teal)" : "var(--text-muted)"}">${choice === "chunks" ? "4 equal chunks × $20 = $80 original (25% off $80 = $60 ✓)" : "First 3 chunks (75%) = $60"}</text>`;
            stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:460px;"><rect width="${w}" height="${h}" fill="var(--bg-card)"/>${rects}${foot}</svg>`;
          } else {
            const pct = m2Step === 0 ? 100 : (m2Step === 1 ? 80 : 88);
            const barW = (pct / 100) * 380;
            stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:460px;">
              <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
              <rect x="40" y="30" width="380" height="40" rx="6" fill="var(--bg-card)" stroke="var(--svg-grid)" stroke-width="2"/>
              <rect x="40" y="30" width="${barW}" height="40" rx="6" fill="var(--tint-teal)" stroke="var(--accent-teal)" stroke-width="2"/>
              <text x="${40 + barW / 2}" y="55" text-anchor="middle" font-size="14" font-weight="800" fill="var(--accent-teal)">$${pct}</text>
              <text x="${w / 2}" y="94" text-anchor="middle" font-size="12" fill="var(--text-muted)">${m2Step === 0 ? "Original: $100" : (m2Step === 1 ? "After 20% off: $80" : "After 10% tax on $80 (+$8): $88")}</text>
            </svg>`;
          }
        },
        buildControls: (ctrl) => {
          if (mIdx === 0) {
            ctrl.append(
              el("button", {
                type: "button", class: "move-chip",
                "data-next-action": choice === null ? "true" : null,
                onclick: () => {
                  choice = "trap";
                  msg = "Trap! 25% of $60 is $15 → $75. Check it: 25% off $75 is $56.25, NOT $60! Percentages apply to the starting price, not the sale price.";
                  tone = "crimson";
                  render();
                }
              }, "Try the Common Trap: Add 25% of $60"),
              el("button", {
                type: "button", class: "move-chip",
                "data-next-action": choice === "trap" ? "true" : null,
                onclick: () => {
                  choice = "chunks";
                  msg = "Yes! $60 is 3 equal 25% chunks, so 1 chunk = $20. All 4 chunks = $80. Check: 25% off $80 = $60 ✓!";
                  tone = "teal";
                  render();
                }
              }, "Use Equal Chunks (75% → 100%)")
            );
          } else {
            if (m2Step === 0) {
              ctrl.append(el("button", {
                type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
                onclick: () => { m2Step = 1; msg = "20% of $100 is $20 off → new price is $80."; tone = "teal"; render(); }
              }, "Step 1: Take 20% Off ($100)"));
            } else if (m2Step === 1) {
              ctrl.append(el("button", {
                type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
                onclick: () => { m2Step = 2; msg = "10% tax applies to $80 (+$8), giving $88 — NOT $90!"; tone = "teal"; render(); }
              }, "Step 2: Add 10% Tax on $80"));
            }
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U6.M2 — Unit Canceler (U6.S3)
  function createU6M2(container, options = {}) {
    const MISSIONS = [
      {
        start: { top: "5 ft", bot: "1" },
        cards: [{ top: "1 ft", bot: "12 in", wantFlipped: true }],
        resultLatex: "5\\text{ ft} \\times \\frac{12\\text{ in}}{1\\text{ ft}} = 60\\text{ in}",
        badUnit: "ft²"
      },
      {
        start: { top: "60 mi", bot: "1 hr" },
        cards: [
          { top: "1 mi", bot: "5280 ft", wantFlipped: true },
          { top: "3600 sec", bot: "1 hr", wantFlipped: true }
        ],
        resultLatex: "\\frac{60\\text{ mi}}{1\\text{ hr}} \\times \\frac{5280\\text{ ft}}{1\\text{ mi}} \\times \\frac{1\\text{ hr}}{3600\\text{ sec}} = 88\\text{ ft/sec}",
        badUnit: "mi² or hr²"
      }
    ];
    let mIdx = 0;
    let flipped = [];
    let canceled = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      flipped = MISSIONS[i].cards.map(() => false);
      canceled = false;
      msg = "Flip any conversion card so the unit you want to get rid of sits on the OPPOSITE level (top vs. bottom), then click Cancel Units.";
      tone = "";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const allAligned = m.cards.every((c, idx) => flipped[idx] === c.wantFlipped);

      renderMicroLabFrame(shell, {
        id: "U6.M2",
        skill: "U6.S3",
        seed: 6200 + mIdx,
        title: "Unit Canceler",
        goal: "Line up unwanted units diagonally (one on top, one on bottom) so they cancel cleanly.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: canceled ? 2 : (allAligned ? 1 : 0),
        totalSteps: 2,
        missionComplete: canceled,
        stepText: canceled
          ? "Units canceled cleanly! Only the target unit is left."
          : (allAligned ? "Units are diagonal now! Click 'Cancel Units' to strike them out." : "Click 'Flip Fraction ↕' on any card whose matching unit is on the same level."),
        takeawayLatex: canceled ? m.resultLatex : `\\text{Start: } \\frac{\\text{${m.start.top}}}{\\text{${m.start.bot}}}`,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const row = el("div", { style: "display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0.75rem;" });
          function fracCard(topTxt, botTxt, isStart, idx) {
            const box = el("div", {
              style: `display:flex; flex-direction:column; align-items:center; padding:0.6rem 0.9rem; border-radius:var(--radius-btn); border:1.5px solid ${canceled ? "var(--accent-teal)" : "var(--border-subtle)"}; background:var(--bg-card); min-width:105px;`
            });
            const tEl = el("div", { style: `font-weight:700; padding:0.2rem 0.4rem; ${canceled && !isStart && idx === 1 ? "text-decoration:line-through; color:var(--accent-teal);" : ""}` }, topTxt);
            const bar = el("div", { style: "width:100%; height:2px; background:var(--text-primary); margin:0.2rem 0;" });
            const bEl = el("div", { style: `font-weight:700; padding:0.2rem 0.4rem; ${canceled && !isStart && idx === 0 ? "text-decoration:line-through; color:var(--accent-teal);" : ""}` }, botTxt);
            box.append(tEl, bar, bEl);
            if (!isStart && !canceled) {
              const needsFlip = flipped[idx] !== m.cards[idx].wantFlipped;
              box.append(el("button", {
                type: "button", class: "btn btn-sm btn-ghost", style: "margin-top:0.45rem; font-size:0.78rem;",
                "data-next-action": needsFlip ? "true" : null,
                onclick: () => { flipped[idx] = !flipped[idx]; msg = "Flipped fraction! Check whether matching units are now diagonal (top & bottom)."; tone = ""; render(); }
              }, "Flip Fraction ↕"));
            }
            return box;
          }
          row.append(fracCard(m.start.top, m.start.bot, true, -1));
          m.cards.forEach((c, idx) => {
            row.append(el("span", { style: "font-size:1.3rem; font-weight:800;" }, "×"));
            const top = flipped[idx] ? c.bot : c.top;
            const bot = flipped[idx] ? c.top : c.bot;
            row.append(fracCard(top, bot, false, idx));
          });
          stage.append(row);
        },
        buildControls: (ctrl) => {
          if (!canceled) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm",
              "data-next-action": allAligned ? "true" : null,
              onclick: () => {
                if (!allAligned) {
                  msg = `Same-level units don't cancel — they multiply into ${m.badUnit}! Flip the card so matching units sit diagonally (one on top, one on bottom).`;
                  tone = "crimson";
                  render();
                  return;
                }
                canceled = true;
                msg = "Matching units canceled diagonally, leaving the exact target unit!";
                tone = "teal";
                render();
              }
            }, "Cancel Units"));
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // Register Batch 2 labs


  // =========================================================================
  // 6. BATCH 3 GUIDED MICRO-LABS: UNITS 7–9 (U7.M1–U9.M3)
  // =========================================================================

  // U7.M1 — Stretch It Out (Exponents) (U7.S1)
  function createU7M1(container, options = {}) {
    const MISSIONS = [
      {
        kind: "power",
        expr: "(3x^4)^2",
        stretchedLatex: "(3 \\cdot 3) \\cdot (x^4 \\cdot x^4)",
        packedLatex: "9x^8",
        numChips: ["3", "3"],
        varChips: ["x^4", "x^4"],
        why: "The outside 2 squares BOTH the front number (3 × 3 = 9, NOT 6) and the variable power (x⁴ · x⁴ = x⁸)."
      },
      {
        kind: "product",
        expr: "2^3 \\cdot 2^4",
        stretchedLatex: "(2 \\cdot 2 \\cdot 2) \\cdot (2 \\cdot 2 \\cdot 2 \\cdot 2)",
        packedLatex: "2^7 = 128",
        numChips: ["2", "2", "2", "2", "2", "2", "2"],
        varChips: [],
        why: "Counting all the stretched 2s gives 3 + 4 = 7 copies of 2 (same base stays 2, exponents add!)."
      },
      {
        kind: "quotient",
        expr: "\\frac{x^5}{x^2}",
        stretchedLatex: "\\frac{x \\cdot x \\cdot x \\cdot x \\cdot x}{x \\cdot x}",
        packedLatex: "x^3",
        topCount: 5,
        botCount: 2,
        why: "Two matching x's cancel top-and-bottom, leaving 5 − 2 = 3 copies of x on top."
      }
    ];
    let mIdx = 0;
    let phase = 0; // 0=compact, 1=stretched, 2=packed
    let canceled = 0;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      phase = 0;
      canceled = 0;
      msg = "Whenever an exponent rule feels fuzzy, click 'Stretch Out' to see what the exponent really means.";
      tone = "";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const needCancel = m.kind === "quotient" && phase === 1 && canceled < m.botCount;
      const done = phase === 2;

      renderMicroLabFrame(shell, {
        id: "U7.M1",
        skill: "U7.S1",
        seed: 7100 + mIdx,
        title: "Stretch It Out (Exponents)",
        goal: "Stretch exponents into repeated multiplication so you never have to guess whether to add or multiply.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 2 : (phase === 1 ? 1 : 0),
        totalSteps: 2,
        missionComplete: done,
        stepText: phase === 0
          ? "Click 'Stretch Out' to unpack the exponent into actual copies."
          : (needCancel ? `Click 'Cancel a Matching x Pair' (${canceled}/${m.botCount} canceled).`
            : (phase === 1 ? "Now click 'Pack Back Up' to write the simplified result." : "Packed cleanly! Notice how stretching removed all guesswork.")),
        takeawayLatex: phase === 0 ? m.expr : (phase === 1 ? `${m.expr} = ${m.stretchedLatex}` : `${m.expr} = ${m.packedLatex}`),
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          if (phase === 0) {
            const big = el("div", { style: "font-size:1.75rem;" });
            renderMath(big, m.expr, false);
            stage.append(big);
            return;
          }
          if (m.kind === "quotient") {
            const box = el("div", { style: "display:flex; flex-direction:column; align-items:center; gap:0.45rem;" });
            const topRow = el("div", { style: "display:flex; gap:0.4rem;" });
            const botRow = el("div", { style: "display:flex; gap:0.4rem;" });
            for (let k = 0; k < m.topCount; k++) {
              const isCanc = k < canceled;
              topRow.append(el("span", {
                class: "badge badge-teal",
                style: `font-size:1rem; padding:0.3rem 0.65rem; ${isCanc ? "opacity:0.35; text-decoration:line-through;" : ""}`
              }, "x"));
            }
            for (let k = 0; k < m.botCount; k++) {
              const isCanc = k < canceled;
              botRow.append(el("span", {
                class: "badge badge-indigo",
                style: `font-size:1rem; padding:0.3rem 0.65rem; ${isCanc ? "opacity:0.35; text-decoration:line-through;" : ""}`
              }, "x"));
            }
            box.append(topRow, el("div", { style: "width:220px; height:2px; background:var(--text-primary);" }), botRow);
            stage.append(box);
          } else {
            const row = el("div", { style: "display:flex; flex-wrap:wrap; gap:0.45rem; justify-content:center; align-items:center;" });
            m.numChips.forEach((c, idx) => {
              if (idx > 0) row.append(el("span", { class: "muted" }, "·"));
              row.append(el("span", { class: "badge badge-indigo", style: "font-size:1.05rem; padding:0.3rem 0.65rem;" }, c));
            });
            if (m.numChips.length && m.varChips.length) row.append(el("span", { style: "margin:0 0.25rem; font-weight:700;" }, "·"));
            m.varChips.forEach((c, idx) => {
              if (idx > 0) row.append(el("span", { class: "muted" }, "·"));
              const sp = el("span", { class: "badge badge-teal", style: "font-size:1.05rem; padding:0.3rem 0.65rem;" });
              renderMath(sp, c, false);
              row.append(sp);
            });
            stage.append(row);
          }
        },
        buildControls: (ctrl) => {
          if (phase === 0) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { phase = 1; msg = "Stretched out! Count the Indigo front numbers and Teal letter powers separately."; tone = "teal"; render(); }
            }, "Stretch Out"));
          } else if (needCancel) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { canceled++; msg = `Canceled pair ${canceled} of ${m.botCount} (x ÷ x = 1).`; tone = "teal"; render(); }
            }, "Cancel a Matching x Pair"));
          } else if (phase === 1) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { phase = 2; msg = m.why; tone = "teal"; render(); }
            }, "Pack Back Up"));
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U7.M2 — Divide-Down Pattern (x⁰ and x⁻ⁿ) (U7.S2)
  function createU7M2(container, options = {}) {
    let base = 2;
    let exp = 3; // steps down from 3 to -3
    let exploreOpen = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function valLatex(b, e) {
      if (e > 0) return String(Math.pow(b, e));
      if (e === 0) return "1";
      return `\\frac{1}{${Math.pow(b, -e)}}`;
    }
    function reset() {
      exp = 3;
      msg = `Each step down divides by ${base}. Click 'Divide by ${base} (Step Down)' to discover ${base}⁰ and ${base}⁻¹.`;
      tone = "";
      render();
    }

    function render() {
      const done = exp <= -2;
      renderMicroLabFrame(shell, {
        id: "U7.M2",
        skill: "U7.S2",
        seed: 7200 + base,
        title: "Divide-Down Pattern (Zero & Negative Exponents)",
        goal: "Follow the divide-by-base pattern down past 0 to see why b⁰ = 1 and why negative exponents make fractions, NOT negative numbers.",
        missionCount: 1,
        missionIndex: 0,
        stepIndex: Math.min(3 - exp, 5),
        totalSteps: 5,
        missionComplete: done,
        stepText: exp > -3
          ? `Click 'Divide by ${base} (Step Down)' to move from ${base}^${exp} to ${base}^${exp - 1}.`
          : "Pattern complete! Try switching the base to 3 or 10 below to see it always works.",
        takeawayLatex: `${base}^{${exp}} = ${valLatex(base, exp)}`,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: reset,
        exploreOpen,
        exploreLabel: "Switch Base (2, 3, 10)",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          const list = el("div", { style: "display:flex; flex-direction:column; gap:0.35rem; width:100%; max-width:340px;" });
          for (let e = 3; e >= exp; e--) {
            const isCur = e === exp;
            const highlight = e === 0 ? "var(--accent-teal)" : (e < 0 ? "var(--accent-indigo)" : "var(--border-subtle)");
            const row = el("div", {
              style: `display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0.75rem; border-radius:var(--radius-btn); border:1.5px solid ${isCur ? highlight : "var(--border-subtle)"}; background:${isCur ? (e === 0 ? "var(--tint-teal)" : (e < 0 ? "var(--tint-indigo)" : "var(--bg-card)")) : "var(--bg-card)"};`
            });
            const left = el("div", {});
            renderMath(left, `${base}^{${e}} = ${valLatex(base, e)}`, false);
            const note = el("span", { class: "muted", style: "font-size:0.8rem;" }, e === 3 ? "Start" : `÷ ${base}`);
            row.append(left, note);
            list.append(row);
          }
          stage.append(list);
        },
        buildControls: (ctrl) => {
          if (exp > -3) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => {
                exp--;
                if (exp === 0) {
                  msg = `${base} ÷ ${base} = 1! That is why ${base}⁰ = 1 (NOT 0).`;
                  tone = "teal";
                } else if (exp < 0) {
                  msg = `Dividing by ${base} again gives a positive fraction 1/${Math.pow(base, -exp)} — a negative exponent NEVER makes the answer negative!`;
                  tone = "teal";
                } else {
                  msg = `Divided by ${base}: ${base}^${exp} = ${Math.pow(base, exp)}.`;
                  tone = "";
                }
                render();
              }
            }, `Divide by ${base} (Step Down)`));
          }
        },
        buildExplore: (ex) => {
          ex.append(el("span", { class: "muted" }, "Choose base:"));
          [2, 3, 10].forEach((b) => {
            ex.append(el("button", {
              type: "button", class: `move-chip ${base === b ? "is-selected" : ""}`,
              onclick: () => { base = b; reset(); }
            }, `Base ${b}`));
          });
        }
      });
    }
    reset();
    container.append(shell);
    return {
      loadMission: () => reset(),
      toggleExplore: (v) => { exploreOpen = typeof v === "boolean" ? v : !exploreOpen; render(); },
      reset,
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U7.M3 — Square Root Splitter (U7.S4)
  function createU7M3(container, options = {}) {
    const MISSIONS = [
      { n: 72, maxSq: 36, root: 6, rem: 2 },
      { n: 48, maxSq: 16, root: 4, rem: 3 },
      { n: 75, maxSq: 25, root: 5, rem: 3 }
    ];
    const SQUARES = [4, 9, 16, 25, 36, 49, 64];
    let mIdx = 0;
    let triedBad = new Set();
    let picked = null;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      triedBad = new Set();
      picked = null;
      msg = `Test the perfect squares below to find the BIGGEST one that divides evenly into ${MISSIONS[i].n}.`;
      tone = "";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const done = picked === m.maxSq;
      const takeawayLatex = picked
        ? `\\sqrt{${m.n}} = \\sqrt{${picked}} \\cdot \\sqrt{${m.n / picked}} = ${Math.sqrt(picked)}\\sqrt{${m.n / picked}}`
        : `\\sqrt{${m.n}}`;

      renderMicroLabFrame(shell, {
        id: "U7.M3",
        skill: "U7.S4",
        seed: 7300 + mIdx,
        title: "Square Root Splitter",
        goal: "Pull out the BIGGEST perfect square factor so the leftover number under the root cannot split any further.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 1 : 0,
        totalSteps: 1,
        missionComplete: done,
        stepText: done
          ? `Fully simplified! ${m.rem} has no perfect square factors left.`
          : `Click a perfect square below to test if it divides ${m.n} evenly.`,
        takeawayLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const box = el("div", { style: "font-size:1.55rem; text-align:center;" });
          renderMath(box, takeawayLatex, false);
          stage.append(box);
        },
        buildControls: (ctrl) => {
          SQUARES.forEach((sq) => {
            if (sq > m.n) return;
            const isBad = triedBad.has(sq);
            const isPicked = picked === sq;
            ctrl.append(el("button", {
              type: "button",
              class: `factor-chip ${isPicked ? "is-selected" : ""}`,
              disabled: isBad ? "true" : null,
              "data-next-action": (!done && sq === m.maxSq) ? "true" : null,
              style: isBad ? "opacity:0.35; text-decoration:line-through;" : "",
              onclick: () => {
                if (m.n % sq !== 0) {
                  triedBad.add(sq);
                  msg = `${m.n} ÷ ${sq} leaves a remainder — dimmed out! Try another square.`;
                  tone = "";
                  render();
                  return;
                }
                picked = sq;
                const rem = m.n / sq;
                const rt = Math.sqrt(sq);
                if (sq === m.maxSq) {
                  msg = `Bingo! ${sq} is the BIGGEST perfect square inside ${m.n}, giving ${rt}√${rem} in one clean split!`;
                  tone = "teal";
                } else {
                  msg = `Good start: √${m.n} = ${rt}√${rem}. Wait — ${rem} STILL has a perfect square inside it! Try a bigger square.`;
                  tone = "amber";
                }
                render();
              }
            }, `÷ ${sq} (${Math.sqrt(sq)}²)`));
          });
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U8.M0 — Point Plotter & Coordinate Reader (U8.S1)
  function createU8M0(container, options = {}) {
    const MISSIONS = [
      {
        kind: "plot",
        targets: [{ x: -4, y: 3 }],
        goal: "Plot $(-4, 3)$: walk horizontally along the $x$-axis FIRST, then move vertically for $y$."
      },
      {
        kind: "axis-pair",
        targets: [{ x: 0, y: -5 }, { x: -5, y: 0 }],
        goal: "Compare $(0, -5)$ on the $y$-axis vs. $(-5, 0)$ on the $x$-axis — neither sits inside a quadrant!"
      },
      {
        kind: "read-verify",
        point: { x: -3, y: -6 },
        lineSlope: 2,
        lineIntercept: 0,
        lineLatex: "y = 2x",
        onLine: true,
        goal: "Read the coordinates of point $P$ in Quadrant III, then test whether it lies on $y = 2x$."
      }
    ];

    let mIdx = typeof options.initialMission === "number" ? options.initialMission : 0;
    let cursor = { x: 0, y: 0 };
    let plotted = []; // [{ x, y, ok, badge }]
    let lastPath = null; // { x, y, animId }
    let animSeq = 0;
    let readStep = 0; // for mission 3: 0 = pick coords, 1 = verify line, 2 = done
    let exploreOpen = false;
    let customMode = false;
    let history = [];
    let msg = "";
    let tone = "";
    const shell = el("section");

    function classifyPoint(x, y) {
      if (x === 0 && y === 0) return { label: "Origin (0, 0)", cls: "badge-indigo" };
      if (x === 0) return { label: "On the y-axis (not in a quadrant)", cls: "badge-amber" };
      if (y === 0) return { label: "On the x-axis (not in a quadrant)", cls: "badge-amber" };
      if (x > 0 && y > 0) return { label: "Quadrant I (+, +)", cls: "badge-teal" };
      if (x < 0 && y > 0) return { label: "Quadrant II (−, +)", cls: "badge-teal" };
      if (x < 0 && y < 0) return { label: "Quadrant III (−, −)", cls: "badge-teal" };
      return { label: "Quadrant IV (+, −)", cls: "badge-teal" };
    }

    function pushHistory() {
      history.push({
        cursor: { ...cursor },
        plotted: plotted.map((p) => ({ ...p })),
        lastPath: lastPath ? { ...lastPath } : null,
        readStep,
        customMode,
        msg,
        tone
      });
      if (history.length > 30) history.shift();
    }

    function undo() {
      if (!history.length) return;
      const prev = history.pop();
      cursor = prev.cursor;
      plotted = prev.plotted;
      lastPath = prev.lastPath;
      readStep = prev.readStep;
      customMode = prev.customMode;
      msg = "Undid last move.";
      tone = "";
      render();
    }

    function loadM(i) {
      mIdx = Math.max(0, Math.min(MISSIONS.length - 1, i));
      const m = MISSIONS[mIdx];
      cursor = { x: 0, y: 0 };
      plotted = [];
      lastPath = null;
      readStep = 0;
      customMode = false;
      history = [];
      if (m.kind === "plot") {
        msg = "Click (−4, 3) on the grid — or use the arrow pad below and click Plot Point.";
      } else if (m.kind === "axis-pair") {
        msg = "Step 1: Plot (0, −5) first (0 across, 5 down). Notice it stays right on the y-axis!";
      } else {
        msg = "Look at point P in Quadrant III: how far left (x) and how far down (y) from (0, 0) is it?";
      }
      tone = "";
      render();
    }

    function nudgeCursor(dx, dy) {
      cursor.x = Math.max(-8, Math.min(8, cursor.x + dx));
      cursor.y = Math.max(-8, Math.min(8, cursor.y + dy));
      msg = `Cursor at (${cursor.x}, ${cursor.y}). Click Plot Point (or press Enter) to walk from (0, 0) and stamp it.`;
      tone = "";
      render();
    }

    function plotPoint(px, py, isCustom = false) {
      const x = Math.max(-8, Math.min(8, Math.round(px)));
      const y = Math.max(-8, Math.min(8, Math.round(py)));
      pushHistory();
      cursor = { x, y };
      animSeq++;
      lastPath = { x, y, animId: animSeq };
      const loc = classifyPoint(x, y);

      if (isCustom || customMode) {
        customMode = true;
        plotted = [{ x, y, ok: true, badge: loc.label, cls: loc.cls }];
        msg = `Walked ${x === 0 ? "0 across" : (x > 0 ? `${x} right` : `${Math.abs(x)} left`)}, then ${y === 0 ? "0 up/down" : (y > 0 ? `${y} up` : `${Math.abs(y)} down`)} to (${x}, ${y}) — ${loc.label}.`;
        tone = "teal";
        render();
        return;
      }

      const m = MISSIONS[mIdx];
      if (m.kind === "plot") {
        const tgt = m.targets[0];
        if (x === tgt.x && y === tgt.y) {
          plotted = [{ x, y, ok: true, badge: loc.label, cls: loc.cls }];
          msg = `Spot on! Walked 4 left along the $x$-axis ($x = -4$), then 3 up ($y = 3$) into Quadrant II.`;
          tone = "teal";
        } else if (x === tgt.y && y === tgt.x) {
          plotted = [{ x, y, ok: false, badge: "Swapped (x, y)!", cls: "badge-crimson" }];
          msg = "Start left/right first: x = -4 goes 4 left, then y = 3 goes 3 up.";
          tone = "crimson";
        } else {
          plotted = [{ x, y, ok: false, badge: loc.label, cls: "badge-amber" }];
          msg = `You plotted (${x}, ${y}) (${loc.label}). Target is (−4, 3): move 4 left from 0, then 3 up.`;
          tone = "amber";
        }
      } else if (m.kind === "axis-pair") {
        const have0 = plotted.some((p) => p.ok && p.x === 0 && p.y === -5);
        const have1 = plotted.some((p) => p.ok && p.x === -5 && p.y === 0);
        const nextTgt = !have0 ? m.targets[0] : m.targets[1];
        if (x === 0 && y === -5) {
          if (!have0) plotted.push({ x, y, ok: true, badge: "On the y-axis", cls: "badge-amber" });
          plotted = plotted.filter((p) => p.ok);
          msg = have1
            ? "Both axis points plotted! $(0, -5)$ sits on the $y$-axis and $(-5, 0)$ sits on the $x$-axis — neither is in a quadrant."
            : "Great! $(0, -5)$ has $x = 0$, so it sits On the y-axis (not in a quadrant). Now plot $(-5, 0)$!";
          tone = "teal";
        } else if (x === -5 && y === 0) {
          if (!have1) plotted.push({ x, y, ok: true, badge: "On the x-axis", cls: "badge-amber" });
          plotted = plotted.filter((p) => p.ok);
          msg = have0
            ? "Both axis points plotted! $(0, -5)$ sits on the $y$-axis and $(-5, 0)$ sits on the $x$-axis — neither is in a quadrant."
            : "Nice! $(-5, 0)$ has $y = 0$, so it sits On the x-axis (not in a quadrant). Now plot $(0, -5)$ too!";
          tone = "teal";
        } else {
          plotted = plotted.filter((p) => p.ok);
          plotted.push({ x, y, ok: false, badge: loc.label, cls: "badge-crimson" });
          msg = `You plotted (${x}, ${y}). Target is (${nextTgt.x}, ${nextTgt.y}): remember $(x, y) = (\\text{left/right}, \\text{up/down})$.`;
          tone = "amber";
        }
      }
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const sz = 320, pad = 28, span = sz - 2 * pad;
      const toX = (x) => pad + ((x + 8) / 16) * span;
      const toY = (y) => pad + ((8 - y) / 16) * span;

      const isRead = m.kind === "read-verify" && !customMode;
      const done = customMode
        ? false
        : (m.kind === "plot"
          ? plotted.some((p) => p.ok && p.x === -4 && p.y === 3)
          : (m.kind === "axis-pair"
            ? plotted.some((p) => p.ok && p.x === 0 && p.y === -5) && plotted.some((p) => p.ok && p.x === -5 && p.y === 0)
            : readStep === 2));

      const totalSteps = m.kind === "plot" ? 1 : 2;
      const stepIndex = customMode
        ? 0
        : (m.kind === "plot"
          ? (done ? 1 : 0)
          : (m.kind === "axis-pair"
            ? (done ? 2 : (plotted.some((p) => p.ok) ? 1 : 0))
            : readStep));

      let stepPrompt = "";
      if (customMode) {
        stepPrompt = "Click any lattice point on the grid or type custom coordinates below.";
      } else if (done) {
        stepPrompt = m.kind === "read-verify"
          ? "Verified! $P(-3, -6)$ sits in Quadrant III and satisfies $y = 2x$ because $-6 = 2(-3)$."
          : "Mission complete! Watch how $x$ always moves horizontally first and $y$ moves vertically second.";
      } else if (m.kind === "plot") {
        stepPrompt = "Click $(-4, 3)$ on the coordinate plane (or use the arrow buttons + Plot Point).";
      } else if (m.kind === "axis-pair") {
        const have0 = plotted.some((p) => p.ok && p.x === 0 && p.y === -5);
        stepPrompt = have0
          ? "Now plot $(-5, 0)$ (5 left, 0 up/down) and compare it to $(0, -5)$."
          : "Plot $(0, -5)$ first (0 across, 5 down).";
      } else {
        stepPrompt = readStep === 0
          ? "Click the correct ordered pair $(x, y)$ for the highlighted point $P$."
          : "Does $(-3, -6)$ lie on the line $y = 2x$? Plug $x = -3$ and $y = -6$ in to check!";
      }

      let takeLatex = "";
      if (isRead) {
        takeLatex = readStep === 0
          ? "P = (?, ?)"
          : (readStep === 1 ? "P = (-3, -6) \\quad|\\quad y = 2x" : "(-6) = 2(-3) \\implies -6 = -6 \\;\\checkmark");
      } else if (lastPath) {
        takeLatex = `(x, y) = (${lastPath.x}, ${lastPath.y}) \\quad\\text{— ${classifyPoint(lastPath.x, lastPath.y).label}}`;
      } else {
        takeLatex = `(x, y) = (${cursor.x}, ${cursor.y})`;
      }

      renderMicroLabFrame(shell, {
        id: "U8.M0",
        skill: "U8.S1",
        seed: 8000 + mIdx,
        title: "Point Plotter & Coordinate Reader",
        goal: customMode ? "Plot any custom point from $(-8, -8)$ to $(8, 8)$ and inspect its path and quadrant." : m.goal,
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex,
        totalSteps,
        missionComplete: done,
        stepText: stepPrompt,
        takeawayLatex: takeLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onUndo: undo,
        canUndo: history.length > 0,
        onReset: () => loadM(mIdx),
        exploreOpen,
        exploreLabel: "Try Your Own Point",
        onToggleExplore: () => { exploreOpen = !exploreOpen; render(); },
        buildStage: (stage) => {
          let grid = "";
          for (let i = -8; i <= 8; i++) {
            const isAxis = i === 0;
            const stroke = isAxis ? "var(--svg-axis)" : "var(--svg-grid)";
            const sw = isAxis ? 2 : (i % 2 === 0 ? 1 : 0.55);
            grid += `<line x1="${toX(i)}" y1="${pad}" x2="${toX(i)}" y2="${sz - pad}" stroke="${stroke}" stroke-width="${sw}"/>`;
            grid += `<line x1="${pad}" y1="${toY(i)}" x2="${sz - pad}" y2="${toY(i)}" stroke="${stroke}" stroke-width="${sw}"/>`;
            if (i % 2 === 0 && i !== 0) {
              grid += `<text x="${toX(i)}" y="${toY(0) + 13}" text-anchor="middle" font-size="9.5" fill="var(--text-muted)" class="tabular">${i}</text>`;
              grid += `<text x="${toX(0) - 11}" y="${toY(i) + 3}" text-anchor="end" font-size="9.5" fill="var(--text-muted)" class="tabular">${i}</text>`;
            }
          }

          // Subtle quadrant watermarks
          const qMarks = `
            <text x="${toX(4.5)}" y="${toY(5.8)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-grid)">I (+,+)</text>
            <text x="${toX(-4.5)}" y="${toY(5.8)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-grid)">II (−,+)</text>
            <text x="${toX(-4.5)}" y="${toY(-6.2)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-grid)">III (−,−)</text>
            <text x="${toX(4.5)}" y="${toY(-6.2)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--svg-grid)">IV (+,−)</text>`;

          // Optional y = 2x line on Mission 3 once step >= 1
          let lineSvg = "";
          if (isRead && readStep >= 1) {
            lineSvg = `<line x1="${toX(-4)}" y1="${toY(-8)}" x2="${toX(4)}" y2="${toY(8)}" stroke="var(--accent-indigo)" stroke-width="2" stroke-dasharray="5 4"/>
              <text x="${toX(3.2)}" y="${toY(7)}" font-size="10" font-weight="700" fill="var(--accent-indigo)">y = 2x</text>`;
          }

          // 2-step animated path from (0,0) -> (x,0) [Indigo] -> (x,y) [Teal]
          let pathSvg = "";
          const activePath = isRead && readStep >= 1 ? m.point : lastPath;
          if (activePath) {
            const ox = toX(0), oy = toY(0);
            const hx = toX(activePath.x), hy = toY(activePath.y);
            if (activePath.x !== 0) {
              pathSvg += `<line class="lab-path-x" x1="${ox}" y1="${oy}" x2="${hx}" y2="${oy}" stroke="var(--accent-indigo)" stroke-width="3.2" stroke-linecap="round"/>`;
              pathSvg += `<text x="${(ox + hx) / 2}" y="${oy - 7}" text-anchor="middle" font-size="10" font-weight="800" fill="var(--accent-indigo)">x = ${activePath.x}</text>`;
            }
            if (activePath.y !== 0) {
              pathSvg += `<line class="lab-path-y" x1="${hx}" y1="${oy}" x2="${hx}" y2="${hy}" stroke="var(--accent-teal)" stroke-width="3.2" stroke-linecap="round"/>`;
              const yLblX = activePath.x < 0 ? hx - 10 : hx + 10;
              const yAnc = activePath.x < 0 ? "end" : "start";
              pathSvg += `<text x="${yLblX}" y="${(oy + hy) / 2 + 4}" text-anchor="${yAnc}" font-size="10" font-weight="800" fill="var(--accent-teal)">y = ${activePath.y}</text>`;
            }
          }

          // Stamped points
          let ptsSvg = "";
          if (isRead) {
            const px = toX(m.point.x), py = toY(m.point.y);
            ptsSvg += `<circle cx="${px}" cy="${py}" r="8" fill="var(--tint-amber)" stroke="var(--accent-amber)" stroke-width="2"/>`;
            ptsSvg += `<circle cx="${px}" cy="${py}" r="4.5" fill="var(--accent-amber)"/>`;
            ptsSvg += `<text x="${px + 10}" y="${py + 4}" font-size="11" font-weight="800" fill="var(--accent-amber)">${readStep === 0 ? "P (?, ?)" : "P (−3, −6)"}</text>`;
          } else {
            // Cursor crosshair preview
            const cx = toX(cursor.x), cy = toY(cursor.y);
            ptsSvg += `<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="var(--accent-indigo)" stroke-width="1.6" stroke-dasharray="3 2"/>`;

            plotted.forEach((p) => {
              const px = toX(p.x), py = toY(p.y);
              const col = p.ok ? "var(--accent-teal)" : "var(--accent-crimson)";
              const lx = p.x > 3 ? px - 10 : px + 10;
              const anc = p.x > 3 ? "end" : "start";
              const ly = p.y > 6 ? py + 15 : py - 9;
              ptsSvg += `<circle cx="${px}" cy="${py}" r="6.5" fill="${col}" stroke="var(--bg-card)" stroke-width="2"/>`;
              ptsSvg += `<text x="${lx}" y="${ly}" text-anchor="${anc}" font-size="11" font-weight="800" fill="${col}">(${p.x}, ${p.y})</text>`;
            });
          }

          const wrap = el("div", { style: "display:flex; flex-direction:column; align-items:center; gap:0.5rem; width:100%;" });
          const svgBox = el("div", { style: "width:100%; max-width:320px;" });
          svgBox.innerHTML = `<svg class="lab-svg-interactive" tabindex="0" role="application" aria-label="Interactive coordinate plane from -8 to 8. Click a lattice point or use arrow keys and Enter to plot." viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" style="max-width:100%; height:auto; display:block;">
            <rect width="${sz}" height="${sz}" rx="8" fill="var(--bg-card)"/>
            ${qMarks}
            ${grid}
            <text x="${sz - 12}" y="${toY(0) - 5}" font-size="11" font-weight="800" fill="var(--svg-axis)">x</text>
            <text x="${toX(0) + 6}" y="${pad - 8}" font-size="11" font-weight="800" fill="var(--svg-axis)">y</text>
            <circle cx="${toX(0)}" cy="${toY(0)}" r="3.5" fill="var(--svg-axis)"/>
            ${lineSvg}
            ${pathSvg}
            ${ptsSvg}
          </svg>`;

          if (!isRead) {
            const svgEl = svgBox.querySelector("svg");
            svgEl.addEventListener("click", (ev) => {
              const rect = svgEl.getBoundingClientRect();
              const relX = ((ev.clientX - rect.left) / rect.width) * sz;
              const relY = ((ev.clientY - rect.top) / rect.height) * sz;
              const gx = Math.round(((relX - pad) / span) * 16 - 8);
              const gy = Math.round(8 - ((relY - pad) / span) * 16);
              plotPoint(gx, gy, customMode);
            });
          }

          wrap.append(svgBox);

          // Quadrant / Axis status badges
          if (!isRead && plotted.length) {
            const badgeRow = el("div", { style: "display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:center;" });
            plotted.forEach((p) => {
              badgeRow.append(el("span", { class: "badge " + p.cls }, `(${p.x}, ${p.y}): ${p.badge}`));
            });
            wrap.append(badgeRow);
          }

          stage.append(wrap);
        },
        buildControls: (ctrl) => {
          if (isRead) {
            if (readStep === 0) {
              const opts = [
                { label: "(−3, −6)", ok: true },
                { label: "(−6, −3)", ok: false, swap: true },
                { label: "(3, −6)", ok: false },
                { label: "(−3, 6)", ok: false }
              ];
              opts.forEach((o) => {
                ctrl.append(el("button", {
                  type: "button",
                  class: "move-chip",
                  "data-next-action": o.ok ? "true" : null,
                  onclick: () => {
                    pushHistory();
                    if (o.ok) {
                      readStep = 1;
                      msg = "Right! $P$ is 3 left ($x = -3$) and 6 down ($y = -6$) in Quadrant III. Now test whether $(-3, -6)$ lies on $y = 2x$!";
                      tone = "teal";
                    } else if (o.swap) {
                      msg = "Watch the order! Start left/right first: $P$ is 3 left ($x = -3$), then 6 down ($y = -6$) — not $(-6, -3)$.";
                      tone = "crimson";
                    } else {
                      msg = `Check the signs: Quadrant III has BOTH $x < 0$ (left) and $y < 0$ (down). Count 3 left and 6 down from $(0, 0)$.`;
                      tone = "amber";
                    }
                    render();
                  }
                }, o.label));
              });
            } else if (readStep === 1) {
              ctrl.append(
                el("button", {
                  type: "button", class: "move-chip", "data-next-action": "true",
                  onclick: () => {
                    pushHistory();
                    readStep = 2;
                    msg = "Yes! Plug $x = -3$ and $y = -6$ into $y = 2x$: $-6 = 2(-3) \\implies -6 = -6$ ✓. Point $P$ lies right on the line!";
                    tone = "teal";
                    render();
                  }
                }, "Yes — (−3, −6) is on y = 2x"),
                el("button", {
                  type: "button", class: "move-chip",
                  onclick: () => {
                    pushHistory();
                    msg = "Double-check by plugging in! Put $x = -3$ and $y = -6$ into $y = 2x$: what is $2(-3)$?";
                    tone = "amber";
                    render();
                  }
                }, "No — not on y = 2x")
              );
            }
            return;
          }

          ctrl.append(
            el("span", { class: "muted", style: "font-size:0.84rem;" }, `Cursor (${cursor.x}, ${cursor.y}):`),
            el("button", { type: "button", class: "move-chip", onclick: () => nudgeCursor(-1, 0), "aria-label": "Move cursor left" }, "←"),
            el("button", { type: "button", class: "move-chip", onclick: () => nudgeCursor(0, 1), "aria-label": "Move cursor up" }, "↑"),
            el("button", { type: "button", class: "move-chip", onclick: () => nudgeCursor(0, -1), "aria-label": "Move cursor down" }, "↓"),
            el("button", { type: "button", class: "move-chip", onclick: () => nudgeCursor(1, 0), "aria-label": "Move cursor right" }, "→"),
            el("button", {
              type: "button",
              class: "btn btn-sm btn-primary",
              "data-next-action": !done ? "true" : null,
              onclick: () => plotPoint(cursor.x, cursor.y, customMode)
            }, "Plot Point")
          );
        },
        buildExplore: (ex) => {
          const xInp = el("input", { class: "math-input", type: "number", min: "-8", max: "8", step: "1", value: String(cursor.x), style: "width:70px;", "aria-label": "Custom x coordinate" });
          const yInp = el("input", { class: "math-input", type: "number", min: "-8", max: "8", step: "1", value: String(cursor.y), style: "width:70px;", "aria-label": "Custom y coordinate" });
          const go = el("button", {
            type: "button", class: "btn btn-sm btn-primary",
            onclick: () => {
              const xv = parseInt(xInp.value, 10);
              const yv = parseInt(yInp.value, 10);
              if (Number.isNaN(xv) || Number.isNaN(yv)) return;
              plotPoint(xv, yv, true);
            }
          }, "Plot Point");
          ex.append(el("span", { class: "muted" }, "x:"), xInp, el("span", { class: "muted" }, "y:"), yInp, go);
        }
      });
    }

    const cleanKey = attachCtrlZ(shell, undo);
    const arrowHandler = (e) => {
      if (!shell.contains(document.activeElement)) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (MISSIONS[mIdx].kind === "read-verify" && !customMode) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); nudgeCursor(-1, 0); }
      else if (e.key === "ArrowRight") { e.preventDefault(); nudgeCursor(1, 0); }
      else if (e.key === "ArrowUp") { e.preventDefault(); nudgeCursor(0, 1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); nudgeCursor(0, -1); }
      else if (e.key === "Enter" && tag === "svg") { e.preventDefault(); plotPoint(cursor.x, cursor.y, customMode); }
    };
    document.addEventListener("keydown", arrowHandler);
    loadM(mIdx);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: (v) => { exploreOpen = typeof v === "boolean" ? v : !exploreOpen; render(); },
      reset: () => loadM(mIdx),
      undo,
      destroy: () => { cleanKey(); document.removeEventListener("keydown", arrowHandler); container.innerHTML = ""; }
    };
  }

  // U8.M1 — Rise & Run Triangle (U8.S2, U8.S4)
  function createU8M1(container, options = {}) {
    const MISSIONS = [
      { kind: "slope", p1: { x: -2, y: -1 }, p2: { x: 2, y: 3 }, target: { x: 2, y: 5 }, goal: "Nudge P₂ up to (2, 5) and watch the Rise & Run triangle compute the slope." },
      { kind: "special", p1: { x: -2, y: 2 }, p2: { x: 3, y: 4 }, goal: "Compare a flat line (Zero slope) vs. a vertical wall (Undefined slope)." },
      { kind: "plot", p1: { x: 0, y: 4 }, p2: { x: 0, y: 2 }, target: { x: 3, y: 2 }, goal: "Plot y = −(2/3)x + 4: starting from (0, 4), nudge P₂ down 2 and right 3 to (3, 2)." }
    ];
    let mIdx = typeof options.initialMission === "number" ? options.initialMission : 0;
    let p1 = { x: -2, y: -1 };
    let p2 = { x: 2, y: 3 };
    let sawZero = false;
    let sawUndef = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = Math.max(0, Math.min(MISSIONS.length - 1, i));
      const m = MISSIONS[mIdx];
      p1 = { ...m.p1 };
      p2 = { ...m.p2 };
      sawZero = false;
      sawUndef = false;
      msg = m.kind === "plot"
        ? "P₁ is pinned at the y-intercept (0, 4). Use the arrow pad to move P₂ down 2 (Rise = −2) and right 3 (Run = +3)."
        : (m.kind === "special" ? "Click 'Make Flat (Horizontal)' and 'Make Vertical Wall' to compare Rise = 0 vs. Run = 0." : "Use the arrow pad to move P₂ to (2, 5).");
      tone = "";
      render();
    }
    function nudge(dx, dy) {
      p2.x = Math.max(-7, Math.min(7, p2.x + dx));
      p2.y = Math.max(-7, Math.min(7, p2.y + dy));
      const m = MISSIONS[mIdx];
      const rise = p2.y - p1.y;
      const run = p2.x - p1.x;
      if (m.target && p2.x === m.target.x && p2.y === m.target.y) {
        msg = `Target hit! Rise = ${rise}, Run = ${run}.`;
        tone = "teal";
      } else {
        msg = `P₂ is at (${p2.x}, ${p2.y}): Rise = ${rise}, Run = ${run}.`;
        tone = "";
      }
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const rise = p2.y - p1.y;
      const run = p2.x - p1.x;
      const Fr = global.Engine.MathTypes.Fraction;
      const slopeLatex = run === 0 ? "\\text{Undefined (} \\div 0 \\text{)}" : new Fr(rise, run).toLatex();
      const done = m.kind === "special" ? (sawZero && sawUndef) : Boolean(m.target && p2.x === m.target.x && p2.y === m.target.y);

      renderMicroLabFrame(shell, {
        id: "U8.M1",
        skill: mIdx === 2 ? "U8.S4" : "U8.S2",
        seed: 8100 + mIdx,
        title: "Rise & Run Triangle",
        goal: m.goal,
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 1 : 0,
        totalSteps: 1,
        missionComplete: done,
        stepText: done
          ? "Nailed it! Notice how Rise is vertical (up/down) and Run is horizontal (left/right)."
          : (m.kind === "special" ? "Click both preset buttons below to see why 0/5 = 0 while 5/0 is Undefined." : `Move P₂ from (${p2.x}, ${p2.y}) to (${m.target.x}, ${m.target.y}) using the arrow pad.`),
        takeawayLatex: `m = \\frac{\\text{Rise}}{\\text{Run}} = \\frac{${rise}}{${run}} = ${slopeLatex}`,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const sz = 290, pad = 25, span = sz - 2 * pad;
          const toX = (x) => pad + ((x + 8) / 16) * span;
          const toY = (y) => pad + ((8 - y) / 16) * span;
          let grid = "";
          for (let i = -8; i <= 8; i += 2) {
            grid += `<line x1="${toX(i)}" y1="${pad}" x2="${toX(i)}" y2="${sz - pad}" stroke="var(--svg-grid)" stroke-width="1"/>
                     <line x1="${pad}" y1="${toY(i)}" x2="${sz - pad}" y2="${toY(i)}" stroke="var(--svg-grid)" stroke-width="1"/>`;
          }
          // Line extending across grid
          let lineEl = "";
          if (run === 0) {
            lineEl = `<line x1="${toX(p1.x)}" y1="${pad}" x2="${toX(p1.x)}" y2="${sz - pad}" stroke="var(--accent-crimson)" stroke-width="2.5"/>`;
          } else {
            const sl = rise / run;
            const yL = p1.y + sl * (-8 - p1.x);
            const yR = p1.y + sl * (8 - p1.x);
            lineEl = `<line x1="${toX(-8)}" y1="${toY(yL)}" x2="${toX(8)}" y2="${toY(yR)}" stroke="var(--accent-teal)" stroke-width="2.5"/>`;
          }
          const cornerX = toX(p2.x), cornerY = toY(p1.y);
          stage.innerHTML = `<svg viewBox="0 0 ${sz} ${sz}" width="290" height="290" style="max-width:100%;">
            <rect width="${sz}" height="${sz}" fill="var(--bg-card)"/>
            ${grid}
            <line x1="${pad}" y1="${toY(0)}" x2="${sz - pad}" y2="${toY(0)}" stroke="var(--svg-axis)" stroke-width="1.8"/>
            <line x1="${toX(0)}" y1="${pad}" x2="${toX(0)}" y2="${sz - pad}" stroke="var(--svg-axis)" stroke-width="1.8"/>
            ${lineEl}
            <line x1="${toX(p1.x)}" y1="${toY(p1.y)}" x2="${cornerX}" y2="${cornerY}" stroke="var(--accent-indigo)" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="${cornerX}" y1="${cornerY}" x2="${toX(p2.x)}" y2="${toY(p2.y)}" stroke="var(--accent-amber)" stroke-width="2" stroke-dasharray="4 3"/>
            <circle cx="${toX(p1.x)}" cy="${toY(p1.y)}" r="6.5" fill="var(--accent-indigo)"/>
            <text x="${toX(p1.x) + 8}" y="${toY(p1.y) - 8}" font-size="10" font-weight="700" fill="var(--accent-indigo)">P₁(${p1.x},${p1.y})</text>
            <circle cx="${toX(p2.x)}" cy="${toY(p2.y)}" r="6.5" fill="var(--accent-amber)"/>
            <text x="${toX(p2.x) + 8}" y="${toY(p2.y) - 8}" font-size="10" font-weight="700" fill="var(--accent-amber)">P₂(${p2.x},${p2.y})</text>
          </svg>`;
        },
        buildControls: (ctrl) => {
          if (m.kind === "special") {
            ctrl.append(
              el("button", {
                type: "button", class: "move-chip", "data-next-action": !sawZero ? "true" : null,
                onclick: () => { p2 = { x: 4, y: p1.y }; sawZero = true; msg = "Flat line: Rise = 0, Run = 6 → 0 ÷ 6 = 0 (Zero slope!)."; tone = "teal"; render(); }
              }, "Make Flat (Horizontal)"),
              el("button", {
                type: "button", class: "move-chip", "data-next-action": (sawZero && !sawUndef) ? "true" : null,
                onclick: () => { p2 = { x: p1.x, y: 6 }; sawUndef = true; msg = "Vertical wall: Rise = 4, Run = 0 → dividing by 0 is UNDEFINED!"; tone = "crimson"; render(); }
              }, "Make Vertical Wall")
            );
            return;
          }
          const needUp = m.target && p2.y < m.target.y;
          const needDown = m.target && p2.y > m.target.y;
          const needRight = m.target && p2.x < m.target.x;
          const needLeft = m.target && p2.x > m.target.x;
          ctrl.append(
            el("span", { class: "muted", style: "font-size:0.85rem;" }, "Nudge P₂:"),
            el("button", { type: "button", class: "move-chip", "data-next-action": needLeft ? "true" : null, onclick: () => nudge(-1, 0), "aria-label": "Move P2 left" }, "← Left"),
            el("button", { type: "button", class: "move-chip", "data-next-action": needUp ? "true" : null, onclick: () => nudge(0, 1), "aria-label": "Move P2 up" }, "↑ Up"),
            el("button", { type: "button", class: "move-chip", "data-next-action": needDown ? "true" : null, onclick: () => nudge(0, -1), "aria-label": "Move P2 down" }, "↓ Down"),
            el("button", { type: "button", class: "move-chip", "data-next-action": needRight ? "true" : null, onclick: () => nudge(1, 0), "aria-label": "Move P2 right" }, "→ Right")
          );
        }
      });
    }
    loadM(mIdx);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U8.M2 — Table-to-Graph Linker (U8.S5)
  function createU8M2(container, options = {}) {
    let jump = 1;
    let tried = new Set([1]);
    let msg = "Right now x jumps by 1, so y jumps by 2. Try 'Jump by 2' and 'Jump by 3' — does the slope change?";
    let tone = "";
    const shell = el("section");

    function reset() {
      jump = 1;
      tried = new Set([1]);
      msg = "Right now x jumps by 1, so y jumps by 2. Try 'Jump by 2' and 'Jump by 3'!";
      tone = "";
      render();
    }

    function render() {
      const done = tried.has(2) && tried.has(3);
      const dy = 2 * jump;
      const rows = [0, 1, 2, 3].map((k) => ({ x: k * jump, y: 2 * (k * jump) + 1 }));

      renderMicroLabFrame(shell, {
        id: "U8.M2",
        skill: "U8.S5",
        seed: 8200 + jump,
        title: "Table-to-Graph Linker",
        goal: "See why a straight line's slope is ALWAYS Δy ÷ Δx — even when the table skips numbers.",
        missionCount: 1,
        missionIndex: 0,
        stepIndex: Math.min(tried.size - 1, 2),
        totalSteps: 2,
        missionComplete: done,
        stepText: done
          ? "Whether x jumps by 1, 2, or 3, Δy ÷ Δx always simplifies to 2!"
          : (!tried.has(2) ? "Click 'Jump by 2' to see Δy double when Δx doubles." : "Now click 'Jump by 3' to confirm Δy ÷ Δx stays 2."),
        takeawayLatex: `\\frac{\\Delta y}{\\Delta x} = \\frac{+${dy}}{+${jump}} = 2 \\quad\\Rightarrow\\quad y = 2x + 1`,
        takeawayText: msg,
        takeawayTone: done ? "teal" : tone,
        onPin: options.onPin,
        onReset: reset,
        buildStage: (stage) => {
          const wrap = el("div", { style: "display:flex; flex-wrap:wrap; gap:1rem; align-items:center; justify-content:center; width:100%;" });
          const tbl = el("table", { style: "border-collapse:collapse; font-size:0.92rem; min-width:160px;" });
          tbl.innerHTML = `<thead><tr><th style="padding:0.35rem 0.65rem; border-bottom:2px solid var(--border-subtle);">x (+${jump})</th><th style="padding:0.35rem 0.65rem; border-bottom:2px solid var(--border-subtle);">y (+${dy})</th></tr></thead>`;
          const tb = el("tbody");
          rows.forEach((r) => {
            tb.append(el("tr", { html: `<td class="tabular" style="padding:0.3rem 0.65rem; text-align:center; border-bottom:1px solid var(--border-subtle);">${r.x}</td><td class="tabular" style="padding:0.3rem 0.65rem; text-align:center; border-bottom:1px solid var(--border-subtle); font-weight:700; color:var(--accent-teal);">${r.y}</td>` }));
          });
          tbl.append(tb);

          const sz = 210, pad = 22, span = sz - 2 * pad;
          const toX = (x) => pad + (x / 10) * span;
          const toY = (y) => sz - pad - (y / 20) * span;
          let pts = "";
          rows.forEach((r) => {
            if (r.x <= 10 && r.y <= 20) {
              pts += `<circle cx="${toX(r.x)}" cy="${toY(r.y)}" r="5" fill="var(--accent-indigo)"/>`;
            }
          });
          const svg = el("div", {
            html: `<svg viewBox="0 0 ${sz} ${sz}" width="210" height="210">
              <rect width="${sz}" height="${sz}" fill="var(--bg-card)"/>
              <line x1="${pad}" y1="${sz - pad}" x2="${sz - pad}" y2="${sz - pad}" stroke="var(--svg-axis)" stroke-width="1.5"/>
              <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${sz - pad}" stroke="var(--svg-axis)" stroke-width="1.5"/>
              <line x1="${toX(0)}" y1="${toY(1)}" x2="${toX(9.5)}" y2="${toY(20)}" stroke="var(--accent-teal)" stroke-width="2.5"/>
              ${pts}
            </svg>`
          });
          wrap.append(tbl, svg);
          stage.append(wrap);
        },
        buildControls: (ctrl) => {
          [1, 2, 3].forEach((j) => {
            ctrl.append(el("button", {
              type: "button",
              class: `move-chip ${jump === j ? "is-selected" : ""}`,
              "data-next-action": (!tried.has(j) && (j === 2 || tried.has(2))) ? "true" : null,
              onclick: () => {
                jump = j;
                tried.add(j);
                msg = `When x jumps by +${j}, y jumps by +${2 * j}. Dividing gives ${2 * j} ÷ ${j} = 2 — same exact line!`;
                tone = "teal";
                render();
              }
            }, `Jump by ${j}`));
          });
        }
      });
    }
    reset();
    container.append(shell);
    return {
      loadMission: () => reset(),
      toggleExplore: () => {},
      reset,
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U9.M1 — Hypotenuse Finder (U9.S4)
  function createU9M1(container, options = {}) {
    const MISSIONS = [
      { a: 5, b: null, c: 13, ansLatex: "b = 12", eqSq: "5^2 + b^2 = 13^2 \\Rightarrow b^2 = 144", exact: true, dec: null },
      { a: 3, b: 4, c: null, ansLatex: "c = 5", eqSq: "3^2 + 4^2 = c^2 \\Rightarrow c^2 = 25", exact: true, dec: null },
      { a: 2, b: 6, c: null, ansLatex: "c = \\sqrt{40} = 2\\sqrt{10}", eqSq: "2^2 + 6^2 = c^2 \\Rightarrow c^2 = 40", exact: false, dec: "6.32" }
    ];
    let mIdx = 0;
    let cLocked = false;
    let rooted = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      cLocked = false;
      rooted = false;
      msg = "Step 1: ALWAYS find the hypotenuse (c) first! Click the side ACROSS from the 90° corner.";
      tone = "";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const done = cLocked && rooted;
      const takeawayLatex = !cLocked
        ? "a^2 + b^2 = c^2"
        : (!rooted ? m.eqSq : `${m.eqSq} \\Rightarrow ${m.ansLatex}`);

      renderMicroLabFrame(shell, {
        id: "U9.M1",
        skill: "U9.S4",
        seed: 9100 + mIdx,
        title: "Hypotenuse Finder",
        goal: "Lock the hypotenuse (c) across from the 90° corner first so you never put the wrong number into a² + b² = c².",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: done ? 2 : (cLocked ? 1 : 0),
        totalSteps: 2,
        missionComplete: done,
        stepText: !cLocked
          ? "Click the longest side ACROSS from the 90° square corner to lock slot c."
          : (!rooted ? "Great! Now click 'Take Square Root' to finish solving." : "Solved! Notice how locking c first decides whether you add or subtract."),
        takeawayLatex,
        takeawayText: msg + (done && m.dec ? ` (Decimal Estimate ≈ ${m.dec})` : ""),
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const w = 320, h = 190;
          // Right angle at (70, 155), top (70, 35), right (250, 155)
          const lblA = m.a === null ? "?" : String(m.a);
          const lblB = m.b === null ? "?" : String(m.b);
          const lblC = m.c === null ? "?" : String(m.c);
          stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="320" height="190" style="max-width:100%;">
            <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
            <rect x="70" y="137" width="18" height="18" fill="none" stroke="var(--accent-amber)" stroke-width="2"/>
            <line class="tri-side" data-side="leg" x1="70" y1="35" x2="70" y2="155" stroke="var(--svg-axis)" stroke-width="4" style="cursor:pointer;"/>
            <line class="tri-side" data-side="leg" x1="70" y1="155" x2="250" y2="155" stroke="var(--svg-axis)" stroke-width="4" style="cursor:pointer;"/>
            <line class="tri-side" data-side="hyp" x1="70" y1="35" x2="250" y2="155" stroke="${cLocked ? "var(--accent-teal)" : "var(--accent-indigo)"}" stroke-width="${cLocked ? 5 : 4}" style="cursor:pointer;"/>
            <text x="50" y="100" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text-primary)">${lblA}</text>
            <text x="160" y="176" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text-primary)">${lblB}</text>
            <text x="176" y="84" text-anchor="middle" font-size="14" font-weight="800" fill="${cLocked ? "var(--accent-teal)" : "var(--accent-indigo)"}">${cLocked ? `c = ${lblC}` : lblC}</text>
          </svg>`;
          stage.querySelectorAll(".tri-side").forEach((ln) => {
            ln.addEventListener("click", () => {
              if (cLocked) return;
              if (ln.dataset.side === "hyp") {
                cLocked = true;
                msg = `Locked c = ${lblC}! It sits right across from the 90° corner.`;
                tone = "teal";
              } else {
                msg = "That side touches the 90° corner, so it's a LEG. Click the slanted side ACROSS from the 90° corner!";
                tone = "amber";
              }
              render();
            });
          });
        },
        buildControls: (ctrl) => {
          if (!cLocked) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { cLocked = true; msg = `Locked c = ${m.c === null ? "?" : m.c} across from the 90° corner!`; tone = "teal"; render(); }
            }, "Lock Hypotenuse (c) Across from 90°"));
          } else if (!rooted) {
            ctrl.append(el("button", {
              type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
              onclick: () => { rooted = true; msg = m.exact ? "Took the square root to get the exact side length!" : `Simplified √40 = 2√10 (Exact) — Decimal Estimate ≈ ${m.dec}.`; tone = "teal"; render(); }
            }, "Take Square Root"));
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U9.M2 — Radius vs. Diameter Check (U9.S2, U9.S3)
  function createU9M2(container, options = {}) {
    const MISSIONS = [
      { kind: "circle", d: 10, r: 5, h: 0, exactLatex: "A = \\pi(5)^2 = 25\\pi", trapLatex: "\\pi(10)^2 = 100\\pi \\text{ (4× too big!)}" },
      { kind: "cylinder", d: 6, r: 3, h: 5, exactLatex: "V = \\pi(3)^2(5) = 45\\pi", trapLatex: "\\pi(6)^2(5) = 180\\pi \\text{ (4× too big!)}" }
    ];
    let mIdx = typeof options.initialMission === "number" ? options.initialMission : 0;
    let halved = false;
    let triedTrap = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = Math.max(0, Math.min(MISSIONS.length - 1, i));
      halved = false;
      triedTrap = false;
      msg = `Watch out! You were given the DIAMETER (d = ${MISSIONS[mIdx].d}), but the formula needs the RADIUS (r).`;
      tone = "amber";
      render();
    }

    function render() {
      const m = MISSIONS[mIdx];
      const takeawayLatex = halved ? m.exactLatex : (triedTrap ? m.trapLatex : `d = ${m.d} \\;\\longrightarrow\\; r = \\text{?}`);

      renderMicroLabFrame(shell, {
        id: "U9.M2",
        skill: mIdx === 1 ? "U9.S3" : "U9.S2",
        seed: 9200 + mIdx,
        title: "Radius vs. Diameter Check",
        goal: "Always cut the diameter in half (r = d ÷ 2) BEFORE plugging into πr² or πr²h.",
        missionCount: MISSIONS.length,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: halved ? 1 : 0,
        totalSteps: 1,
        missionComplete: halved,
        stepText: halved
          ? `Exact answer in terms of π! Radius r = ${m.r} was squared cleanly.`
          : "Click 'Cut Diameter in Half (÷ 2)' to find the radius first.",
        takeawayLatex,
        takeawayText: msg,
        takeawayTone: tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const w = 280, h = 165;
          if (m.kind === "circle") {
            stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="280" height="165">
              <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
              <circle cx="140" cy="82" r="58" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2.5"/>
              <line x1="82" y1="82" x2="198" y2="82" stroke="${halved ? "var(--svg-grid)" : "var(--accent-crimson)"}" stroke-width="3" ${halved ? 'stroke-dasharray="4 3"' : ""}/>
              ${halved ? `<line x1="140" y1="82" x2="198" y2="82" stroke="var(--accent-teal)" stroke-width="4"/>
                          <text x="169" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accent-teal)">r = ${m.r}</text>`
                : `<text x="140" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accent-crimson)">d = ${m.d}</text>`}
              <circle cx="140" cy="82" r="3.5" fill="var(--svg-axis)"/>
            </svg>`;
          } else {
            stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="280" height="165">
              <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
              <ellipse cx="140" cy="40" rx="54" ry="16" fill="var(--tint-indigo)" stroke="var(--accent-indigo)" stroke-width="2"/>
              <line x1="86" y1="40" x2="86" y2="128" stroke="var(--accent-indigo)" stroke-width="2"/>
              <line x1="194" y1="40" x2="194" y2="128" stroke="var(--accent-indigo)" stroke-width="2"/>
              <ellipse cx="140" cy="128" rx="54" ry="16" fill="none" stroke="var(--accent-indigo)" stroke-width="2"/>
              <line x1="86" y1="40" x2="194" y2="40" stroke="${halved ? "var(--svg-grid)" : "var(--accent-crimson)"}" stroke-width="2.5"/>
              ${halved ? `<line x1="140" y1="40" x2="194" y2="40" stroke="var(--accent-teal)" stroke-width="4"/>
                          <text x="168" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent-teal)">r = ${m.r}</text>`
                : `<text x="140" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="var(--accent-crimson)">d = ${m.d}</text>`}
              <text x="218" y="88" font-size="12" font-weight="700" fill="var(--text-primary)">h = ${m.h}</text>
            </svg>`;
          }
        },
        buildControls: (ctrl) => {
          if (!halved) {
            ctrl.append(
              el("button", {
                type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
                onclick: () => { halved = true; msg = `Cut diameter ${m.d} in half → r = ${m.r}. Squaring r gives the exact π answer!`; tone = "teal"; render(); }
              }, "Cut Diameter in Half (÷ 2)"),
              el("button", {
                type: "button", class: "btn btn-sm btn-ghost",
                onclick: () => { triedTrap = true; msg = "Squaring the diameter instead of the radius makes your answer 4× too big!"; tone = "crimson"; render(); }
              }, "What if I plug in d?")
            );
          }
        }
      });
    }
    loadM(mIdx);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // U9.M3 — Mean vs. Median Seesaw (U9.S5)
  function createU9M3(container, options = {}) {
    let mIdx = 0;
    let scores = [82, 76, 85, 77, 80];
    let sorted = false;
    let nudged = false;
    let msg = "";
    let tone = "";
    const shell = el("section");

    function loadM(i) {
      mIdx = i;
      if (i === 0) {
        scores = [82, 76, 85, 77, 80];
        sorted = false;
        nudged = false;
        msg = "Step 1: You MUST sort the scores from smallest to largest before finding the Median!";
      } else {
        scores = [76, 77, 82, 85, 70]; // 5th score starts at 70, nudge to 80 to hit Mean 80
        sorted = true;
        nudged = false;
        msg = "Four quiz scores are 76, 77, 82, 85. Nudge the 5th score until the Mean hits exactly 80!";
      }
      tone = "";
      render();
    }

    function render() {
      const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
      const asc = [...scores].sort((a, b) => a - b);
      const med = asc[2];
      const done = mIdx === 0 ? (sorted && nudged) : (mean === 80);

      renderMicroLabFrame(shell, {
        id: "U9.M3",
        skill: "U9.S5",
        seed: 9300 + mIdx,
        title: "Mean vs. Median Seesaw",
        goal: mIdx === 0
          ? "Sort first to reveal the Median, then pull one outlier down to see why the Mean moves while the Median stays put."
          : "Find the missing 5th score needed to reach a target Mean of 80.",
        missionCount: 2,
        missionIndex: mIdx,
        onSelectMission: loadM,
        stepIndex: mIdx === 0 ? (done ? 2 : (sorted ? 1 : 0)) : (done ? 1 : 0),
        totalSteps: mIdx === 0 ? 2 : 1,
        missionComplete: done,
        stepText: mIdx === 0
          ? (!sorted ? "Click 'Sort Smallest to Largest' to unlock the Median flag."
            : (!nudged ? "Now click '−10 Outlier' to pull the lowest score down and watch Mean vs. Median!" : "Look! The Mean dropped, while the Median stayed anchored at 80!"))
          : (done ? "Score = 80! Total needed = 5 × 80 = 400; 76 + 77 + 82 + 85 + 80 = 400 ✓." : `Current Mean is ${mean.toFixed(1)}. Nudge the 5th score up to hit Mean = 80.`),
        takeawayLatex: sorted
          ? `\\text{Mean} = ${mean.toFixed(1)} \\qquad \\text{Median} = ${med}`
          : `\\text{Mean} = ${mean.toFixed(1)} \\qquad \\text{Median} = \\text{(Sort first!)}`,
        takeawayText: msg,
        takeawayTone: done ? "teal" : tone,
        onPin: options.onPin,
        onReset: () => loadM(mIdx),
        buildStage: (stage) => {
          const w = 460, h = 120;
          const toX = (v) => 30 + (v / 100) * (w - 60);
          let ticks = "";
          for (let v = 0; v <= 100; v += 20) {
            ticks += `<line x1="${toX(v)}" y1="68" x2="${toX(v)}" y2="78" stroke="var(--svg-axis)" stroke-width="1.5"/>
                      <text x="${toX(v)}" y="94" text-anchor="middle" font-size="10" fill="var(--text-primary)">${v}</text>`;
          }
          let dots = "";
          scores.forEach((sc, idx) => {
            const isActive = (mIdx === 0 && idx === 0 && sorted) || (mIdx === 1 && idx === 4);
            dots += `<circle cx="${toX(sc)}" cy="62" r="7" fill="${isActive ? "var(--accent-amber)" : "var(--accent-teal)"}"/>
                     <text x="${toX(sc)}" y="46" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">${sc}</text>`;
          });
          const meanX = toX(mean);
          const medFlag = sorted
            ? `<line x1="${toX(med)}" y1="18" x2="${toX(med)}" y2="62" stroke="var(--accent-indigo)" stroke-width="2.5"/>
               <text x="${toX(med)}" y="14" text-anchor="middle" font-size="10" font-weight="800" fill="var(--accent-indigo)">Median ${med}</text>`
            : "";
          stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:460px;">
            <rect width="${w}" height="${h}" fill="var(--bg-card)"/>
            <line x1="24" y1="72" x2="${w - 24}" y2="72" stroke="var(--svg-axis)" stroke-width="2"/>
            ${ticks}
            ${medFlag}
            ${dots}
            <polygon points="${meanX - 7},108 ${meanX + 7},108 ${meanX},96" fill="var(--accent-crimson)"/>
            <text x="${meanX}" y="118" text-anchor="middle" font-size="9" font-weight="800" fill="var(--accent-crimson)">Mean ${mean.toFixed(1)}</text>
          </svg>`;
        },
        buildControls: (ctrl) => {
          if (mIdx === 0) {
            if (!sorted) {
              ctrl.append(el("button", {
                type: "button", class: "btn btn-primary btn-sm", "data-next-action": "true",
                onclick: () => {
                  scores = [...scores].sort((a, b) => a - b);
                  sorted = true;
                  msg = "Sorted! Now the middle value (Median = 80) is clearly visible.";
                  tone = "teal";
                  render();
                }
              }, "Sort Smallest to Largest"));
            } else {
              ctrl.append(
                el("button", {
                  type: "button", class: "move-chip", "data-next-action": !nudged ? "true" : null,
                  onclick: () => {
                    scores[0] = Math.max(0, scores[0] - 10);
                    nudged = true;
                    msg = `Pulled lowest score down to ${scores[0]}. The Mean dropped, while the Median stayed right at ${med}!`;
                    tone = "teal";
                    render();
                  }
                }, "−10 Outlier"),
                el("button", {
                  type: "button", class: "move-chip",
                  onclick: () => { scores[0] = Math.max(0, scores[0] - 5); nudged = true; render(); }
                }, "−5 Outlier"),
                el("button", {
                  type: "button", class: "move-chip",
                  onclick: () => { scores[0] = Math.min(100, scores[0] + 5); render(); }
                }, "+5 Outlier")
              );
            }
          } else {
            ctrl.append(
              el("button", {
                type: "button", class: "move-chip",
                onclick: () => { scores[4] = Math.max(0, scores[4] - 5); render(); }
              }, "−5 on 5th Score"),
              el("button", {
                type: "button", class: "move-chip", "data-next-action": mean < 80 ? "true" : null,
                onclick: () => {
                  scores[4] = Math.min(100, scores[4] + 5);
                  if (scores.reduce((a, b) => a + b, 0) / 5 === 80) {
                    msg = "Exact hit! 76 + 77 + 82 + 85 + 80 = 400, and 400 ÷ 5 = 80!";
                    tone = "teal";
                  }
                  render();
                }
              }, "+5 on 5th Score")
            );
          }
        }
      });
    }
    loadM(0);
    container.append(shell);
    return {
      loadMission: loadM,
      toggleExplore: () => {},
      reset: () => loadM(mIdx),
      undo: () => {},
      destroy: () => { container.innerHTML = ""; }
    };
  }

  // Register Batch 3 labs & reusable components



  // =========================================================================
  // REGISTER ALL 24 PREALGEBRA MICRO-LABS ON CORE WIDGETS
  // =========================================================================
  const PREALG_LABS = {
    "U0.M1": createU0M1, "U0.M2": createU0M2,
    "U1.M1": createU1M1, "U1.M2": createU1M2,
    "U2.M1": createU2M1, "U2.M2": createU2M2,
    "U3.M1": createU3M1, "U3.M2": createU3M2,
    "U4.M1": createU4M1, "U4.M2": createU4M2,
    "U5.M0": createU5M0, "U5.M1": createU5M1, "U5.M2": createU5M2,
    "U6.M1": createU6M1, "U6.M2": createU6M2,
    "U7.M1": createU7M1, "U7.M2": createU7M2, "U7.M3": createU7M3,
    "U8.M0": createU8M0, "U8.M1": createU8M1, "U8.M2": createU8M2,
    "U9.M1": createU9M1, "U9.M2": createU9M2, "U9.M3": createU9M3
  };
  for (const [id, fn] of Object.entries(PREALG_LABS)) {
    CoreWidgets.register(id, fn);
  }

  // Register Prealgebra CSS-tokenized visual renderers
  for (const vType of ["numberLine", "coordGrid", "rightTriangle", "circle", "cylinder", "anglePair"]) {
    CoreWidgets.registerVisual(vType, (data, targetEl) => {
      if (!targetEl) return;
      targetEl.innerHTML = renderProblemSvg(data);
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
