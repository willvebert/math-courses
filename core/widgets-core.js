/**
 * Vebert Does Math — Shared Widgets, 5-Step Word Deconstructor & Visual Primitives
 * File: core/widgets-core.js (v1.3.1)
 *
 * Public API:
 *   window.Widgets = {
 *     register(id, factoryFn),
 *     mount(id, el, options),
 *     registerVisual(type, drawFn),
 *     renderVisual(visualData, el),
 *     createMicroLabShell(config),
 *     renderRichText(targetEl, text)
 *   }
 *
 * Built-in Lesson Components:
 *   - worked-example (Predict-Before-Reveal)
 *   - error-debugger (Click Line -> Pick Why -> Prove with a Number)
 *   - word-scaffold  (Explicit 5-Step Word-Problem Deconstruction Accordion; backward-compatible)
 *   - inline-check   (2-3 live reps with 3-tier hints & fresh-number twin)
 *   - contrast-card  (side-by-side structural contrast)
 *
 * Shared Visual Primitives:
 *   - number-line, coord-plane, table, image (CSS custom property tokenized)
 */
(function (root) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const widgetRegistry = new Map();
  const visualRegistry = new Map();

  // -------------------------------------------------------------------------
  // XSS-Safe Rich Text & KaTeX Renderer
  // -------------------------------------------------------------------------

  function renderLatexToEl(el, latex, displayMode) {
    if (!el) return;
    el.textContent = "";
    const str = String(latex ?? "");
    if (typeof root !== "undefined" && root.katex && typeof root.katex.render === "function") {
      try {
        root.katex.render(str, el, { displayMode: Boolean(displayMode), throwOnError: false });
        return;
      } catch {
        // Fallback to plain text below
      }
    }
    el.textContent = str;
  }

  function appendFormattedProse(targetEl, rawText) {
    if (!rawText) return;
    // Unescape \$ -> $ for currency/literal dollar signs in prose
    const text = rawText.replace(/\\\$/g, "$");
    // Safe inline formatting: **bold**, *italic*, and `code` (zero innerHTML)
    const tokenRe = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
    let lastIdx = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        targetEl.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
      }
      const tok = m[0];
      if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
        const strong = document.createElement("strong");
        strong.textContent = tok.slice(2, -2);
        targetEl.appendChild(strong);
      } else if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
        const em = document.createElement("em");
        em.textContent = tok.slice(1, -1);
        targetEl.appendChild(em);
      } else if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
        const code = document.createElement("code");
        code.className = "inline-code";
        code.textContent = tok.slice(1, -1);
        targetEl.appendChild(code);
      } else {
        targetEl.appendChild(document.createTextNode(tok));
      }
      lastIdx = m.index + tok.length;
    }
    if (lastIdx < text.length) {
      targetEl.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function looksLikeCurrencySpan(inner) {
    // Rejects prose spans accidentally trapped between two currency amounts like "$45 and a shirt costs $20"
    if (/^\d[\d,]*(?:\.\d+)?\s+[a-z]{2,}/i.test(inner)) return true;
    // Strip LaTeX commands (\frac, \implies, \neq, \checkmark, etc.) before counting prose words
    const stripped = inner.replace(/\\[a-zA-Z]+/g, " ");
    const words = stripped.match(/\b[a-z]{3,}\b/gi);
    if (words && words.length >= 3 && !/\\text\{|\\mathrm\{|\\operatorname\{/.test(inner)) return true;
    return false;
  }

  function renderRichText(targetEl, text) {
    if (!targetEl) return;
    targetEl.textContent = "";
    if (text === null || text === undefined) return;

    const str = String(text);
    const len = str.length;
    let i = 0;
    let buf = "";

    const flushProse = () => {
      if (!buf) return;
      appendFormattedProse(targetEl, buf);
      buf = "";
    };

    while (i < len) {
      // Escaped dollar sign \$ -> literal $
      if (str[i] === "\\" && i + 1 < len && str[i + 1] === "$") {
        buf += "\\$";
        i += 2;
        continue;
      }
      // Display math $$...$$
      if (str[i] === "$" && i + 1 < len && str[i + 1] === "$") {
        const closeIdx = str.indexOf("$$", i + 2);
        if (closeIdx !== -1 && closeIdx > i + 2) {
          flushProse();
          const div = document.createElement("div");
          div.className = "math-display";
          renderLatexToEl(div, str.slice(i + 2, closeIdx), true);
          targetEl.appendChild(div);
          i = closeIdx + 2;
          continue;
        }
      }
      // Inline math $...$
      if (str[i] === "$") {
        let j = i + 1;
        let closeIdx = -1;
        while (j < len) {
          if (str[j] === "\\" && j + 1 < len && str[j + 1] === "$") {
            j += 2;
            continue;
          }
          if (str[j] === "\n") break;
          if (str[j] === "$") {
            closeIdx = j;
            break;
          }
          j++;
        }
        if (closeIdx > i + 1) {
          const inner = str.slice(i + 1, closeIdx);
          const leadingSpace = /^\s/.test(inner);
          const trailingSpace = /\s$/.test(inner);
          if (!leadingSpace && !trailingSpace && !looksLikeCurrencySpan(inner)) {
            flushProse();
            const span = document.createElement("span");
            span.className = "math-inline";
            renderLatexToEl(span, inner, false);
            targetEl.appendChild(span);
            i = closeIdx + 1;
            continue;
          }
        }
      }
      buf += str[i];
      i++;
    }
    flushProse();
  }

  function looksLikePlainProse(str) {
    const s = String(str || "").trim();
    if (!s) return false;
    // If it contains explicit LaTeX commands or math delimiters, treat as math/rich
    if (/\\[a-zA-Z]+|[_^{}]/.test(s)) return false;
    // 3+ alphabetic words separated by spaces is English prose, not a KaTeX formula
    const words = s.match(/[a-zA-Z]{2,}/g);
    return Boolean(words && words.length >= 3 && /\s/.test(s));
  }

  function renderChoiceContent(targetEl, choice) {
    if (!targetEl) return;
    targetEl.textContent = "";
    if (!choice) return;
    const rawLatex = choice.latex !== undefined && choice.latex !== null ? String(choice.latex).trim() : "";
    const rawLabel = choice.label !== undefined && choice.label !== null ? String(choice.label).trim() : "";
    if (rawLatex && !looksLikePlainProse(rawLatex)) {
      renderLatexToEl(targetEl, rawLatex, false);
    } else {
      renderRichText(targetEl, rawLabel || rawLatex);
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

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

  // Zero-eval arithmetic expression evaluator for step checkers & widgets (CSP-safe)
  function evalSafeExpr(rawExpr, vars) {
    let s = String(rawExpr ?? "").replace(/\u2212/g, "-").replace(/\s+/g, "");
    if (!s) return NaN;
    if (vars && typeof vars === "object") {
      s = s.replace(/(\d|\))([a-zA-Z])/g, "$1*$2").replace(/([a-zA-Z])(\()/g, "$1*$2");
      s = s.replace(/[a-zA-Z]+/g, (id) => {
        if (Object.prototype.hasOwnProperty.call(vars, id)) return `(${Number(vars[id])})`;
        if (id.length === 1 && Object.prototype.hasOwnProperty.call(vars, id.toLowerCase())) {
          return `(${Number(vars[id.toLowerCase()])})`;
        }
        return id;
      });
    }
    if (!/^[0-9+\-*/^().]+$/.test(s)) return NaN;
    let pos = 0;
    function peek() { return s[pos] || ""; }
    function parseExpr() {
      let val = parseTerm();
      while (peek() === "+" || peek() === "-") {
        const op = s[pos++];
        const r = parseTerm();
        val = op === "+" ? val + r : val - r;
      }
      return val;
    }
    function parseTerm() {
      let val = parsePower();
      while (peek() === "*" || peek() === "/" || peek() === "(") {
        if (peek() === "(") {
          val *= parsePower();
        } else {
          const op = s[pos++];
          const r = parsePower();
          val = op === "*" ? val * r : (r === 0 ? NaN : val / r);
        }
      }
      return val;
    }
    function parsePower() {
      const base = parseUnary();
      if (peek() === "^") {
        pos++;
        const exp = parsePower();
        return Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (peek() === "+") { pos++; return parseUnary(); }
      if (peek() === "-") { pos++; return -parseUnary(); }
      return parsePrimary();
    }
    function parsePrimary() {
      if (peek() === "(") {
        pos++;
        const v = parseExpr();
        if (peek() !== ")") return NaN;
        pos++;
        return v;
      }
      const start = pos;
      while (/[0-9.]/.test(peek())) pos++;
      if (pos === start) return NaN;
      return Number(s.slice(start, pos));
    }
    const out = parseExpr();
    return pos === s.length && Number.isFinite(out) ? out : NaN;
  }

  function makeBtn(label, onClick, cls) {
    const b = el("button", cls || "btn btn-sm btn-ghost", label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function makeNumInput(label, val, min, max, step, onChange) {
    const wrap = el("label", "field-inline");
    wrap.style.display = "inline-flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "0.35rem";
    wrap.style.fontSize = "0.82rem";
    const span = el("span", "muted", label);
    const inp = el("input", "");
    inp.type = "number";
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.width = "4.6rem";
    inp.style.padding = "0.25rem 0.4rem";
    const handle = () => {
      if (inp.value.trim() === "") return;
      let v = Number(inp.value);
      if (!Number.isFinite(v)) return;
      if (min !== undefined && v < min) v = min;
      if (max !== undefined && v > max) v = max;
      onChange(v);
    };
    inp.addEventListener("input", handle);
    inp.addEventListener("change", handle);
    wrap.appendChild(span);
    wrap.appendChild(inp);
    wrap.inputEl = inp;
    wrap.syncValue = (v) => { inp.value = String(v); };
    return wrap;
  }

  function registerInteractiveLab(labId, cfg) {
    register(labId, (targetEl, options) => {
      targetEl.textContent = "";
      const missions = Array.isArray(cfg.missions) ? cfg.missions : [];
      const defaultStart = (missions[0] && missions[0].preset)
        ? Object.assign({}, cfg.initialState, missions[0].preset)
        : Object.assign({}, cfg.initialState);
      const state = Object.assign({}, defaultStart);
      const history = [];
      let missionIdx = 0;
      let hasInteracted = false;
      const customSyncFns = [];

      function resetStateTo(source) {
        Object.keys(state).forEach((k) => { delete state[k]; });
        Object.assign(state, source);
      }

      function syncCustomInputs() {
        customSyncFns.forEach((fn) => { try { fn(state); } catch (_) {} });
      }

      const firstPrompt = (missions[0] && (missions[0].prompt || missions[0].goal)) || cfg.goal || "Interact with the diagram below.";
      const shell = createMicroLabShell({
        title: cfg.title,
        skillId: (options && options.skillId) || cfg.skillId,
        viewBox: cfg.viewBox || "0 0 640 240",
        totalSteps: missions.length || 3,
        goal: firstPrompt,
        initialTakeaway: typeof cfg.takeaway === "function" ? cfg.takeaway(state) : (cfg.initialTakeaway || ""),
        hasCustom: typeof cfg.buildCustom === "function",
        onReset() {
          history.push(Object.assign({}, state));
          resetStateTo(defaultStart);
          missionIdx = 0;
          hasInteracted = false;
          shell.setMission(firstPrompt, 0);
          syncCustomInputs();
          redraw();
        },
        onUndo() {
          if (history.length > 0) {
            resetStateTo(history.pop());
            syncCustomInputs();
            redraw();
          }
        },
        onNextExample() {
          if (missions.length > 1) {
            history.push(Object.assign({}, state));
            missionIdx = (missionIdx + 1) % missions.length;
            hasInteracted = false;
            if (missions[missionIdx] && missions[missionIdx].preset) {
              Object.assign(state, cfg.initialState, missions[missionIdx].preset);
            }
            const mPrompt = missions[missionIdx].prompt || missions[missionIdx].goal || "";
            shell.setMission(mPrompt, missionIdx);
            syncCustomInputs();
            redraw();
          }
        }
      });

      function redraw() {
        shell.svg.textContent = "";
        if (typeof cfg.draw === "function") cfg.draw(shell.svg, state);
        else if (typeof cfg.render === "function") cfg.render(shell.svg, state);
        if (typeof cfg.takeaway === "function") shell.setTakeaway(cfg.takeaway(state));
        const m = missions[missionIdx];
        if (hasInteracted && m && typeof m.check === "function" && m.check(state)) {
          shell.setMission("✓ Mission complete! " + (m.doneText || ""), missionIdx + 1);
        }
      }

      const applyPatch = (patch) => {
        history.push(Object.assign({}, state));
        hasInteracted = true;
        Object.assign(state, patch);
        syncCustomInputs();
        redraw();
      };

      if (typeof cfg.buildControls === "function") {
        cfg.buildControls(shell.controlsBar, state, applyPatch);
      }
      if (typeof cfg.buildCustom === "function") {
        cfg.buildCustom(shell.customBody, state, applyPatch, (fn) => customSyncFns.push(fn));
      }

      redraw();
      targetEl.appendChild(shell.root);
    });
  }

  // -------------------------------------------------------------------------
  // 5-Part Guided Micro-Lab Shell
  // -------------------------------------------------------------------------

  function createMicroLabShell(config) {
    const cfg = config || {};
    const section = el("section", "widget-shell micro-lab");

    // 1. Header Bar
    const header = el("div", "lab-header");
    const titleWrap = el("div", "row-wrap");
    const titleEl = el("strong", "", cfg.title || "Interactive Micro-Lab");
    titleWrap.appendChild(titleEl);
    if (cfg.skillId) {
      titleWrap.appendChild(el("span", "pill pill-teal", cfg.skillId));
    }
    const headerActions = el("div", "row-wrap");
    const pinBtn = el("button", "btn btn-ghost btn-sm", "Pin");
    pinBtn.type = "button";
    const undoBtn = el("button", "btn btn-ghost btn-sm", "Undo");
    undoBtn.type = "button";
    const resetBtn = el("button", "btn btn-ghost btn-sm", "Reset");
    resetBtn.type = "button";
    if (typeof cfg.onPin === "function") {
      pinBtn.addEventListener("click", cfg.onPin);
      headerActions.appendChild(pinBtn);
    }
    if (typeof cfg.onUndo === "function") {
      undoBtn.addEventListener("click", cfg.onUndo);
      headerActions.appendChild(undoBtn);
    }
    if (typeof cfg.onReset === "function") {
      resetBtn.addEventListener("click", cfg.onReset);
      headerActions.appendChild(resetBtn);
    }
    header.appendChild(titleWrap);
    header.appendChild(headerActions);
    section.appendChild(header);

    // 2. Goal + Mission Box
    const missionBox = el("div", "lab-mission-box");
    const missionText = el("div", "lab-mission-text");
    missionText.setAttribute("aria-live", "polite");
    renderRichText(missionText, cfg.goal || "Follow the highlighted step below.");
    const dotsWrap = el("div", "lab-dots");
    const totalSteps = Number(cfg.totalSteps) || 3;
    const dotNodes = [];
    for (let i = 0; i < totalSteps; i++) {
      const d = el("span", "lab-dot" + (i === 0 ? " current" : ""));
      d.setAttribute("aria-label", `Mission ${i + 1} of ${totalSteps}`);
      dotNodes.push(d);
      dotsWrap.appendChild(d);
    }
    missionBox.appendChild(missionText);
    missionBox.appendChild(dotsWrap);
    section.appendChild(missionBox);

    // 3. CSS-Tokenized Visual Stage
    const stage = el("div", "lab-stage");
    const svg = svgEl("svg", {
      viewBox: cfg.viewBox || "0 0 680 320",
      role: "img",
      "aria-label": cfg.title || "Interactive mathematical diagram"
    });
    const controlsBar = el("div", "row-wrap lab-controls");
    stage.appendChild(svg);
    stage.appendChild(controlsBar);
    section.appendChild(stage);

    // 4. Live Takeaway Strip
    const takeaway = el("div", "lab-takeaway");
    takeaway.setAttribute("aria-live", "polite");
    renderRichText(takeaway, cfg.initialTakeaway || "Interact with the diagram to observe the mathematical rule.");
    section.appendChild(takeaway);

    // 5. Footer Bar
    const footer = el("div", "lab-footer");
    const customDetails = el("details", "lab-custom-numbers");
    if (cfg.hasCustom === false) customDetails.classList.add("hidden");
    const customSummary = el("summary", "muted", "Try Your Own Numbers");
    const customBody = el("div", "row-wrap");
    customDetails.appendChild(customSummary);
    customDetails.appendChild(customBody);

    const nextBtn = el("button", "btn btn-primary btn-sm", "Next Example →");
    nextBtn.type = "button";
    nextBtn.setAttribute("data-next-action", "true");
    if (typeof cfg.onNextExample === "function") {
      nextBtn.addEventListener("click", cfg.onNextExample);
    } else {
      nextBtn.classList.add("hidden");
    }

    footer.appendChild(customDetails);
    footer.appendChild(nextBtn);
    section.appendChild(footer);

    return {
      root: section,
      svg,
      stage,
      controlsBar,
      customBody,
      nextBtn,
      setMission(text, stepIdx) {
        renderRichText(missionText, text);
        dotNodes.forEach((d, i) => {
          d.className = "lab-dot" + (i < stepIdx ? " done" : (i === stepIdx ? " current" : ""));
        });
      },
      setTakeaway(text) {
        renderRichText(takeaway, text);
      }
    };
  }

  // -------------------------------------------------------------------------
  // Shared Visual Primitives (`registerVisual` / `renderVisual`)
  // -------------------------------------------------------------------------

  function drawNumberLine(data, container) {
    const min = Number.isFinite(Number(data.min)) ? Number(data.min) : -6;
    const max = Number.isFinite(Number(data.max)) ? Number(data.max) : 6;
    const step = Number(data.step) > 0 ? Number(data.step) : 1;
    const w = 640;
    const h = 110;
    const padX = 40;
    const axisY = 58;
    const mapX = (v) => padX + ((v - min) / (max - min || 1)) * (w - padX * 2);

    const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": data.ariaLabel || "Number line" });
    // Main axis
    svg.appendChild(svgEl("line", {
      x1: padX - 14, y1: axisY, x2: w - padX + 14, y2: axisY,
      stroke: "var(--svg-axis)", "stroke-width": 2
    }));
    // Arrows
    svg.appendChild(svgEl("polygon", {
      points: `${padX - 18},${axisY} ${padX - 8},${axisY - 5} ${padX - 8},${axisY + 5}`,
      fill: "var(--svg-axis)"
    }));
    svg.appendChild(svgEl("polygon", {
      points: `${w - padX + 18},${axisY} ${w - padX + 8},${axisY - 5} ${w - padX + 8},${axisY + 5}`,
      fill: "var(--svg-axis)"
    }));

    // Ticks & labels
    for (let v = min; v <= max + 1e-9; v += step) {
      const val = Math.round(v * 1000) / 1000;
      const x = mapX(val);
      svg.appendChild(svgEl("line", {
        x1: x, y1: axisY - 7, x2: x, y2: axisY + 7,
        stroke: "var(--svg-axis)", "stroke-width": 1.5
      }));
      const txt = svgEl("text", {
        x, y: axisY + 24, "text-anchor": "middle", "font-size": 12, fill: "var(--text-primary)"
      });
      txt.textContent = String(val);
      svg.appendChild(txt);
    }

    // Optional shaded intervals / rays
    const intervals = Array.isArray(data.intervals) ? data.intervals : [];
    for (const iv of intervals) {
      const fromX = iv.from === "-inf" || iv.from === null ? (padX - 14) : mapX(Number(iv.from));
      const toX = iv.to === "inf" || iv.to === null ? (w - padX + 14) : mapX(Number(iv.to));
      svg.appendChild(svgEl("line", {
        x1: fromX, y1: axisY, x2: toX, y2: axisY,
        stroke: iv.color || "var(--svg-curve-primary)", "stroke-width": 5, "stroke-linecap": "round"
      }));
    }

    // Points (open / closed)
    const points = Array.isArray(data.points) ? data.points : [];
    for (const pt of points) {
      const x = mapX(Number(pt.value));
      svg.appendChild(svgEl("circle", {
        cx: x, cy: axisY, r: 6,
        fill: pt.open ? "var(--bg-card)" : (pt.color || "var(--svg-curve-primary)"),
        stroke: pt.color || "var(--svg-curve-primary)",
        "stroke-width": 2.5
      }));
      if (pt.label) {
        const lbl = svgEl("text", {
          x, y: axisY - 14, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--svg-curve-primary)"
        });
        lbl.textContent = String(pt.label);
        svg.appendChild(lbl);
      }
    }

    container.appendChild(svg);
  }

  function drawCoordPlane(data, container) {
    const xMin = Number.isFinite(Number(data.xMin)) ? Number(data.xMin) : -6;
    const xMax = Number.isFinite(Number(data.xMax)) ? Number(data.xMax) : 6;
    const yMin = Number.isFinite(Number(data.yMin)) ? Number(data.yMin) : -6;
    const yMax = Number.isFinite(Number(data.yMax)) ? Number(data.yMax) : 6;
    const w = 420;
    const h = 340;
    const pad = 34;

    const mapX = (x) => pad + ((x - xMin) / (xMax - xMin || 1)) * (w - pad * 2);
    const mapY = (y) => h - pad - ((y - yMin) / (yMax - yMin || 1)) * (h - pad * 2);

    const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": data.ariaLabel || "Coordinate plane" });

    // Gridlines
    const xStep = Number(data.xStep) > 0 ? Number(data.xStep) : 1;
    const yStep = Number(data.yStep) > 0 ? Number(data.yStep) : 1;
    for (let x = Math.ceil(xMin); x <= xMax; x += xStep) {
      const px = mapX(x);
      svg.appendChild(svgEl("line", { x1: px, y1: pad, x2: px, y2: h - pad, stroke: "var(--svg-grid)", "stroke-width": 1 }));
    }
    for (let y = Math.ceil(yMin); y <= yMax; y += yStep) {
      const py = mapY(y);
      svg.appendChild(svgEl("line", { x1: pad, y1: py, x2: w - pad, y2: py, stroke: "var(--svg-grid)", "stroke-width": 1 }));
    }

    // Axes
    if (yMin <= 0 && yMax >= 0) {
      const y0 = mapY(0);
      svg.appendChild(svgEl("line", { x1: pad, y1: y0, x2: w - pad, y2: y0, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      const xl = svgEl("text", { x: w - pad + 12, y: y0 + 4, "font-size": 12, "font-style": "italic", fill: "var(--svg-axis)" });
      xl.textContent = data.xLabel || "x";
      svg.appendChild(xl);
    }
    if (xMin <= 0 && xMax >= 0) {
      const x0 = mapX(0);
      svg.appendChild(svgEl("line", { x1: x0, y1: pad, x2: x0, y2: h - pad, stroke: "var(--svg-axis)", "stroke-width": 2 }));
      const yl = svgEl("text", { x: x0 - 4, y: pad - 10, "font-size": 12, "font-style": "italic", fill: "var(--svg-axis)" });
      yl.textContent = data.yLabel || "y";
      svg.appendChild(yl);
    }

    // Lines: { m, b, dashed, secondary } or { x1, y1, x2, y2 }
    const lines = Array.isArray(data.lines) ? data.lines : [];
    for (const ln of lines) {
      let x1, y1, x2, y2;
      if (ln.m !== undefined && ln.b !== undefined) {
        x1 = xMin; y1 = ln.m * xMin + ln.b;
        x2 = xMax; y2 = ln.m * xMax + ln.b;
      } else {
        x1 = ln.x1; y1 = ln.y1; x2 = ln.x2; y2 = ln.y2;
      }
      const attrs = {
        x1: mapX(x1), y1: mapY(y1), x2: mapX(x2), y2: mapY(y2),
        stroke: ln.secondary ? "var(--svg-curve-secondary)" : "var(--svg-curve-primary)",
        "stroke-width": 2.5
      };
      if (ln.dashed) attrs["stroke-dasharray"] = "6,4";
      svg.appendChild(svgEl("line", attrs));
    }

    // Curves: { points: [[x, y], ...], secondary, dashed }
    const curves = Array.isArray(data.curves) ? data.curves : [];
    for (const cv of curves) {
      if (!Array.isArray(cv.points) || cv.points.length < 2) continue;
      const d = cv.points.map((pt, idx) => `${idx === 0 ? "M" : "L"}${mapX(pt[0]).toFixed(1)},${mapY(pt[1]).toFixed(1)}`).join(" ");
      const attrs = {
        d,
        fill: "none",
        stroke: cv.secondary ? "var(--svg-curve-secondary)" : "var(--svg-curve-primary)",
        "stroke-width": 2.5
      };
      if (cv.dashed) attrs["stroke-dasharray"] = "6,4";
      svg.appendChild(svgEl("path", attrs));
    }

    // Plotted points
    const pts = Array.isArray(data.points) ? data.points : [];
    for (const pt of pts) {
      const cx = mapX(Number(pt.x));
      const cy = mapY(Number(pt.y));
      const color = pt.error ? "var(--svg-error)" : (pt.secondary ? "var(--svg-curve-secondary)" : "var(--svg-curve-primary)");
      svg.appendChild(svgEl("circle", {
        cx, cy, r: 5,
        fill: pt.open ? "var(--bg-card)" : color,
        stroke: color, "stroke-width": 2
      }));
      if (pt.label) {
        const t = svgEl("text", { x: cx + 8, y: cy - 8, "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" });
        t.textContent = String(pt.label);
        svg.appendChild(t);
      }
    }

    container.appendChild(svg);
  }

  function drawTable(data, container) {
    const table = el("table", "visual-table");
    if (Array.isArray(data.headers) && data.headers.length > 0) {
      const thead = document.createElement("thead");
      const tr = document.createElement("tr");
      for (const h of data.headers) {
        const th = document.createElement("th");
        renderRichText(th, h);
        tr.appendChild(th);
      }
      thead.appendChild(tr);
      table.appendChild(thead);
    }
    const tbody = document.createElement("tbody");
    const rows = Array.isArray(data.rows) ? data.rows : [];
    for (const row of rows) {
      const tr = document.createElement("tr");
      for (const cell of row) {
        const td = document.createElement("td");
        renderRichText(td, cell);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    container.appendChild(table);
  }

  function drawImage(data, container) {
    const figure = el("figure", "visual-figure");
    const img = el("img", "static-diagram");
    img.src = String(data.src || "");
    img.alt = String(data.alt || "Diagram");
    img.loading = "lazy";
    img.style.maxWidth = "100%";
    figure.appendChild(img);
    if (data.caption) {
      const cap = el("figcaption", "muted");
      renderRichText(cap, data.caption);
      figure.appendChild(cap);
    }
    container.appendChild(figure);
  }

  function registerVisual(type, drawFn) {
    if (type && typeof drawFn === "function") {
      visualRegistry.set(type, drawFn);
    }
  }

  function renderVisual(visualData, targetEl) {
    if (!targetEl) return false;
    targetEl.textContent = "";
    if (!visualData || typeof visualData !== "object" || !visualData.type) return false;
    const fn = visualRegistry.get(visualData.type);
    if (!fn) return false;
    fn(visualData, targetEl);
    return true;
  }

  registerVisual("number-line", drawNumberLine);
  registerVisual("coord-plane", drawCoordPlane);
  registerVisual("table", drawTable);
  registerVisual("image", drawImage);

  // -------------------------------------------------------------------------
  // Built-in Reusable Lesson Components (5 Components)
  // -------------------------------------------------------------------------

  // 1. worked-example (Predict-Before-Reveal)
  function mountWorkedExample(targetEl, options) {
    const opts = options || {};
    targetEl.textContent = "";
    const wrap = el("div", "card-subtle stack-sm");
    if (opts.title || opts.label) wrap.appendChild(el("strong", "", opts.title || opts.label));

    if (opts.prompt || opts.promptText) {
      const p = el("div", "problem-prompt");
      renderRichText(p, opts.prompt || opts.promptText);
      wrap.appendChild(p);
    }
    if (opts.promptLatex) {
      const lx = el("div", "problem-latex");
      renderLatexToEl(lx, opts.promptLatex, true);
      wrap.appendChild(lx);
    }

    const steps = Array.isArray(opts.steps) ? opts.steps : [];
    const predictMode = Boolean(opts.predict || opts.mode === "predict");
    let revealed = predictMode ? 0 : steps.length;

    const stepsWrap = el("div", "stack-xs");
    const btnRow = el("div", "row-wrap");
    const revealBtn = el("button", "btn btn-secondary btn-sm", "Predict & Reveal Next Step");
    revealBtn.type = "button";

    function renderSteps() {
      stepsWrap.textContent = "";
      for (let i = 0; i < revealed && i < steps.length; i++) {
        const st = steps[i];
        const row = el("div", "worked-step");
        if (st.latex) {
          const m = el("div", "");
          renderLatexToEl(m, st.latex, true);
          row.appendChild(m);
        }
        if (st.annotation || st.text || st.note) {
          const note = el("div", "muted");
          renderRichText(note, st.annotation || st.text || st.note);
          row.appendChild(note);
        }
        stepsWrap.appendChild(row);
      }
      if (revealed >= steps.length) {
        revealBtn.classList.add("hidden");
      } else {
        revealBtn.classList.remove("hidden");
        revealBtn.textContent = `Reveal Step ${revealed + 1} of ${steps.length}`;
      }
    }

    revealBtn.addEventListener("click", () => {
      revealed = Math.min(steps.length, revealed + 1);
      renderSteps();
    });

    btnRow.appendChild(revealBtn);
    wrap.appendChild(stepsWrap);
    if (predictMode) wrap.appendChild(btnRow);
    renderSteps();
    targetEl.appendChild(wrap);
  }

  // 2. error-debugger (3-Step: Click Line -> Pick Why -> Prove with a Number)
  function mountErrorDebugger(targetEl, options) {
    const opts = options || {};
    targetEl.textContent = "";
    const wrap = el("div", "card-subtle stack-sm");
    wrap.appendChild(el("div", "eyebrow", "Error Debugger — Spot the Mistake"));
    if (opts.prompt) {
      const p = el("div", "");
      renderRichText(p, opts.prompt);
      wrap.appendChild(p);
    }
    if (opts.promptLatex) {
      const plx = el("div", "problem-latex");
      renderLatexToEl(plx, opts.promptLatex, true);
      wrap.appendChild(plx);
    }

    const lines = Array.isArray(opts.lines) ? opts.lines : [];
    const inferredErr = lines.findIndex((ln) => ln && typeof ln === "object" && ln.isError);
    const errorIndex = Number.isInteger(opts.errorLineIndex) ? opts.errorLineIndex : (inferredErr >= 0 ? inferredErr : 0);
    const reasons = Array.isArray(opts.reasons) ? opts.reasons : (Array.isArray(opts.diagnoses) ? opts.diagnoses : []);

    // Backward-compatible interactive fallback for { prompt, wrongStep, fix } schema
    if (lines.length === 0 && (opts.wrongStep || opts.fix)) {
      if (opts.wrongStep) {
        const wrongBox = el("div", "alert alert-error");
        wrongBox.appendChild(el("strong", "", "Flawed Move: "));
        const wSpan = el("span", "");
        renderRichText(wSpan, opts.wrongStep);
        wrongBox.appendChild(wSpan);
        wrap.appendChild(wrongBox);
      }
      if (opts.fix) {
        const revBtn = el("button", "btn btn-secondary btn-sm", "Reveal the Correct Fix");
        revBtn.type = "button";
        const fixBox = el("div", "alert alert-success hidden");
        fixBox.appendChild(el("strong", "", "Verified Fix: "));
        const fSpan = el("span", "");
        renderRichText(fSpan, opts.fix);
        fixBox.appendChild(fSpan);
        revBtn.addEventListener("click", () => {
          fixBox.classList.remove("hidden");
          revBtn.classList.add("hidden");
        });
        wrap.appendChild(revBtn);
        wrap.appendChild(fixBox);
      }
      targetEl.appendChild(wrap);
      return;
    }

    const lineBox = el("div", "stack-xs");
    const feedback = el("div", "alert hidden");
    const whyBox = el("div", "stack-xs hidden");
    const proveBox = el("div", "card hidden");

    lines.forEach((line, idx) => {
      const btn = el("button", "debugger-line");
      btn.type = "button";
      btn.appendChild(el("span", "pill pill-slate", `Line ${idx + 1}`));
      const content = el("span", "");
      if (typeof line === "string") renderRichText(content, line);
      else if (line && line.latex) renderLatexToEl(content, line.latex, false);
      else if (line && line.text) renderRichText(content, line.text);
      btn.appendChild(content);

      btn.addEventListener("click", () => {
        feedback.classList.remove("hidden", "alert-error", "alert-success");
        if (idx === errorIndex) {
          btn.classList.add("selected-right");
          feedback.classList.add("alert-success");
          renderRichText(feedback, "Good catch — the mistake happens on Line " + (idx + 1) + ". Now pick why.");
          whyBox.classList.remove("hidden");
        } else {
          btn.classList.add("selected-wrong");
          feedback.classList.add("alert-error");
          renderRichText(feedback, "Line " + (idx + 1) + " is valid. Check the transition to the next line.");
        }
      });
      lineBox.appendChild(btn);
    });

    if (reasons.length > 0) {
      whyBox.appendChild(el("div", "field-label", "Step 2 — Why is that move invalid?"));
      reasons.forEach((r) => {
        const rb = el("button", "btn btn-sm");
        rb.type = "button";
        renderRichText(rb, r.label || r.text || "");
        rb.addEventListener("click", () => {
          feedback.classList.remove("hidden", "alert-error", "alert-success");
          if (r.correct) {
            feedback.classList.add("alert-success");
            renderRichText(feedback, r.feedback || "Exactly right.");
            proveBox.classList.remove("hidden");
          } else {
            feedback.classList.add("alert-error");
            renderRichText(feedback, r.feedback || "Not quite — look closely at what changed on that line.");
          }
        });
        whyBox.appendChild(rb);
      });
    }

    // Step 3 — Prove with a Number / Corrected Work
    proveBox.appendChild(el("div", "eyebrow", "Step 3 — Prove It with a Concrete Number"));
    const proveText = el("div", "");
    const tvNote = opts.testValue && opts.testValue.note ? opts.testValue.note : null;
    renderRichText(proveText, opts.counterexample || opts.proofText || opts.correction || tvNote || "Substitute a test value into the original expression and the incorrect line to confirm they do not match.");
    proveBox.appendChild(proveText);
    if (opts.fixedLatex) {
      const fx = el("div", "problem-latex");
      renderLatexToEl(fx, opts.fixedLatex, true);
      proveBox.appendChild(fx);
    }

    wrap.appendChild(lineBox);
    wrap.appendChild(feedback);
    wrap.appendChild(whyBox);
    wrap.appendChild(proveBox);
    targetEl.appendChild(wrap);
  }

  // 3. word-scaffold (Explicit 5-Step Word-Problem Deconstruction Accordion — Backward Compatible)
  function classifyRoleClass(roleText) {
    const r = String(roleText || "").toLowerCase();
    if (r.includes("trap") || r.includes("unit")) return "ws-role-trap";
    if (r.includes("constraint") || r.includes("bound") || r.includes("limit") || r.includes("ineq")) return "ws-role-constraint";
    if (r.includes("mult") || r.includes("percent") || r.includes("factor")) return "ws-role-multiplier";
    if (r.includes("rate") || r.includes("slope") || r.includes("per")) return "ws-role-rate";
    return "ws-role-start";
  }

  function mountWordScaffold(targetEl, scaffold) {
    targetEl.textContent = "";
    if (!scaffold || typeof scaffold !== "object") return;

    const wrap = el("div", "word-scaffold stack-xs");
    wrap.appendChild(el("div", "eyebrow", "Word-Problem Deconstructor"));

    let stepNum = 0;

    // Step 1 — Strip & Target First (optional for backward compatibility)
    if (scaffold.targetPrompt || scaffold.targetQuantity || (Array.isArray(scaffold.noisePhrases) && scaffold.noisePhrases.length > 0)) {
      stepNum++;
      const s1 = el("details", "ws-step");
      s1.open = true;
      const sum1 = el("summary", "ws-step-head", `Step ${stepNum} — Strip & Target First`);
      s1.appendChild(sum1);

      const body1 = el("div", "stack-xs");
      if (scaffold.targetPrompt) {
        const tp = el("div", "muted");
        renderRichText(tp, scaffold.targetPrompt);
        body1.appendChild(tp);
      }
      if (scaffold.targetQuantity) {
        const tq = el("div", "");
        const strong = el("strong", "", "Target: ");
        tq.appendChild(strong);
        const span = el("span", "");
        renderRichText(span, scaffold.targetQuantity);
        tq.appendChild(span);
        if (scaffold.targetUnits) {
          tq.appendChild(document.createTextNode(" "));
          tq.appendChild(el("span", "pill pill-teal", `Units: ${scaffold.targetUnits}`));
        }
        body1.appendChild(tq);
      }
      if (Array.isArray(scaffold.noisePhrases) && scaffold.noisePhrases.length > 0) {
        const noiseWrap = el("div", "stack-xs");
        noiseWrap.appendChild(el("div", "eyebrow", "Ignore Story Fluff"));
        scaffold.noisePhrases.forEach((n) => {
          const item = el("div", "ws-noise-item");
          renderRichText(item, n);
          noiseWrap.appendChild(item);
        });
        body1.appendChild(noiseWrap);
      }
      s1.appendChild(body1);
      wrap.appendChild(s1);
    }

    // Step 2 — Tag Roles & Units
    if (Array.isArray(scaffold.cluePhrases) && scaffold.cluePhrases.length > 0) {
      stepNum++;
      const s2 = el("details", "ws-step");
      if (stepNum === 1) s2.open = true;
      s2.appendChild(el("summary", "ws-step-head", `Step ${stepNum} — Tag Roles & Units`));
      const list = el("div", "ws-clue-list");
      scaffold.cluePhrases.forEach((clue) => {
        const row = el("div", "ws-clue-row");
        const badge = el("span", "ws-role-badge " + classifyRoleClass(clue.role));
        renderRichText(badge, clue.role || "Clue");
        const phrase = el("span", "");
        renderRichText(phrase, `"${clue.text || ""}"`);
        row.appendChild(badge);
        row.appendChild(phrase);
        if (clue.mathPiece) {
          row.appendChild(el("span", "muted", "→"));
          const mp = el("span", "pill pill-slate");
          renderLatexToEl(mp, clue.mathPiece, false);
          row.appendChild(mp);
        }
        list.appendChild(row);
      });
      s2.appendChild(list);
      wrap.appendChild(s2);
    }

    // Step 3 — Define Variable & Concrete Anchor
    if (scaffold.varPrompt || (Array.isArray(scaffold.varOptions) && scaffold.varOptions.length > 0) || scaffold.concreteCheck) {
      stepNum++;
      const s3 = el("details", "ws-step");
      s3.appendChild(el("summary", "ws-step-head", `Step ${stepNum} — Define Variable & Concrete Anchor`));
      const body3 = el("div", "stack-xs");

      if (scaffold.varPrompt) {
        const vp = el("div", "");
        renderRichText(vp, scaffold.varPrompt);
        body3.appendChild(vp);
      }
      if (Array.isArray(scaffold.varOptions) && scaffold.varOptions.length > 0) {
        const optFeedback = el("div", "alert hidden");
        const optWrap = el("div", "row-wrap");
        scaffold.varOptions.forEach((opt) => {
          const btn = el("button", "btn btn-sm");
          btn.type = "button";
          renderRichText(btn, opt.label || "");
          btn.addEventListener("click", () => {
            optFeedback.classList.remove("hidden", "alert-success", "alert-error");
            if (opt.correct) {
              optFeedback.classList.add("alert-success");
              renderRichText(optFeedback, "Locked in — always keep track of the variable's exact units.");
            } else {
              optFeedback.classList.add("alert-error");
              renderRichText(optFeedback, "Re-read the unknown quantity the problem asks you to represent.");
            }
          });
          optWrap.appendChild(btn);
        });
        body3.appendChild(optWrap);
        body3.appendChild(optFeedback);
      }
      if (scaffold.concreteCheck && (scaffold.concreteCheck.prompt || scaffold.concreteCheck.answer)) {
        const ccBox = el("div", "card-subtle stack-xs");
        const cp = el("div", "");
        renderRichText(cp, scaffold.concreteCheck.prompt || "Test a concrete number in plain arithmetic first.");
        ccBox.appendChild(cp);
        const revealCc = el("button", "btn btn-ghost btn-sm", "Show Arithmetic Check");
        revealCc.type = "button";
        const ca = el("div", "hidden");
        renderRichText(ca, scaffold.concreteCheck.answer || "");
        revealCc.addEventListener("click", () => {
          ca.classList.remove("hidden");
          revealCc.classList.add("hidden");
        });
        ccBox.appendChild(revealCc);
        ccBox.appendChild(ca);
        body3.appendChild(ccBox);
      }
      s3.appendChild(body3);
      wrap.appendChild(s3);
    }

    // Step 4 — Clause-by-Clause Translation & Model
    if ((Array.isArray(scaffold.translationSteps) && scaffold.translationSteps.length > 0) || scaffold.modelLatex) {
      stepNum++;
      const s4 = el("details", "ws-step");
      s4.appendChild(el("summary", "ws-step-head", `Step ${stepNum} — Clause-by-Clause Translation`));
      const body4 = el("div", "stack-xs");
      if (Array.isArray(scaffold.translationSteps)) {
        scaffold.translationSteps.forEach((tr) => {
          const row = el("div", "ws-translation-row");
          const eng = el("span", "");
          renderRichText(eng, tr.english || "");
          const arrow = el("span", "muted", "→");
          const math = el("span", "");
          renderLatexToEl(math, tr.mathLatex || "", false);
          row.appendChild(eng);
          row.appendChild(arrow);
          row.appendChild(math);
          body4.appendChild(row);
        });
      }
      if (scaffold.modelLatex) {
        const modelBox = el("div", "problem-latex");
        renderLatexToEl(modelBox, scaffold.modelLatex, true);
        body4.appendChild(modelBox);
      }
      s4.appendChild(body4);
      wrap.appendChild(s4);
    }

    // Step 5 — Target & Unit Sanity Gate
    if (scaffold.sanityQuestion || scaffold.sanityAnswer || scaffold.unitTrapCheck) {
      stepNum++;
      const s5 = el("details", "ws-step");
      s5.appendChild(el("summary", "ws-step-head", `Step ${stepNum} — Target & Unit Sanity Gate`));
      const body5 = el("div", "stack-xs");
      if (scaffold.sanityQuestion) {
        const sq = el("div", "");
        renderRichText(sq, scaffold.sanityQuestion);
        body5.appendChild(sq);
      }
      if (scaffold.sanityAnswer) {
        const revBtn = el("button", "btn btn-ghost btn-sm", "Reveal Sanity Check");
        revBtn.type = "button";
        const sa = el("div", "alert alert-success hidden");
        renderRichText(sa, scaffold.sanityAnswer);
        revBtn.addEventListener("click", () => {
          sa.classList.remove("hidden");
          revBtn.classList.add("hidden");
        });
        body5.appendChild(revBtn);
        body5.appendChild(sa);
      }
      if (scaffold.unitTrapCheck) {
        const ut = el("div", "alert alert-warn");
        renderRichText(ut, scaffold.unitTrapCheck);
        body5.appendChild(ut);
      }
      s5.appendChild(body5);
      wrap.appendChild(s5);
    }

    targetEl.appendChild(wrap);
  }

  // 4. inline-check (2-3 live reps with 3-tier hints & twin replacement)
  function mountInlineCheck(targetEl, options) {
    const opts = options || {};
    targetEl.textContent = "";
    const engine = opts.engine || root.Engine;
    const skillId = opts.skillId;
    const targetReps = Number(opts.reps) || 2;
    if (!engine || !skillId) return;

    const wrap = el("div", "card stack-sm");
    const head = el("div", "row-between");
    head.appendChild(el("strong", "", "Quick Check"));
    const progressPill = el("span", "pill pill-indigo", `0 / ${targetReps}`);
    head.appendChild(progressPill);
    wrap.appendChild(head);

    const promptEl = el("div", "problem-prompt");
    const latexEl = el("div", "problem-latex hidden");
    const visualHost = el("div", "problem-visual hidden");
    const choicesHost = el("div", "choices-list hidden");
    const input = el("input");
    input.type = "text";
    input.placeholder = "Type your answer...";
    const btnRow = el("div", "row-wrap");
    const checkBtn = el("button", "btn btn-primary btn-sm", "Check");
    checkBtn.type = "button";
    const hintBtn = el("button", "btn btn-ghost btn-sm", "Hint");
    hintBtn.type = "button";
    const feedback = el("div", "alert hidden");

    let completed = 0;
    let seed = (root.Sync && root.Sync.hashSeed ? root.Sync.hashSeed(`inline:${skillId}:0`) : 101);
    let currentProblem = null;
    let hintTier = 0;
    let selectedChoice = "";
    let locked = false;
    let pendingTimer = null;
    const recentInlineSigs = [];

    function clearPendingTimer() {
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
    }

    function loadProblem(prob) {
      clearPendingTimer();
      if (prob) {
        currentProblem = prob;
      } else {
        let chosen = null;
        for (let attempt = 0; attempt < 10; attempt++) {
          const cand = engine.generate(skillId, seed + attempt * 7919, { surface: "desktop" });
          const sig = `${cand.promptText || ""}||${cand.promptLatex || ""}`;
          chosen = cand;
          if (!recentInlineSigs.includes(sig)) {
            recentInlineSigs.push(sig);
            if (recentInlineSigs.length > 6) recentInlineSigs.shift();
            break;
          }
        }
        currentProblem = chosen;
      }
      hintTier = 0;
      selectedChoice = "";
      locked = false;
      input.value = "";
      input.disabled = false;
      checkBtn.disabled = false;
      hintBtn.disabled = false;
      feedback.classList.add("hidden");
      renderRichText(promptEl, currentProblem.promptText || "");
      if (currentProblem.promptLatex) {
        latexEl.classList.remove("hidden");
        renderLatexToEl(latexEl, currentProblem.promptLatex, true);
      } else {
        latexEl.classList.add("hidden");
      }

      visualHost.textContent = "";
      if (currentProblem.svgData) {
        visualHost.classList.remove("hidden");
        renderVisual(currentProblem.svgData, visualHost);
      } else {
        visualHost.classList.add("hidden");
      }

      choicesHost.textContent = "";
      const isChoiceMode = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
      const isMultiSelect = !isChoiceMode && (currentProblem.inputType === "multi_select" || (Array.isArray(currentProblem.multiSelectOptions) && currentProblem.multiSelectOptions.length > 0));
      if (isChoiceMode) {
        choicesHost.classList.remove("hidden");
        input.classList.add("hidden");
        currentProblem.choices.forEach((ch) => {
          const btn = el("button", "choice-btn");
          btn.type = "button";
          btn.dataset.choice = ch.id;
          const badge = el("span", "choice-letter", ch.id);
          const content = el("span", "choice-content");
          renderChoiceContent(content, ch);
          btn.appendChild(badge);
          btn.appendChild(content);
          btn.addEventListener("click", () => {
            if (locked) return;
            selectedChoice = ch.id;
            choicesHost.querySelectorAll(".choice-btn").forEach((b) => {
              b.classList.toggle("selected", b.dataset.choice === ch.id);
            });
          });
          choicesHost.appendChild(btn);
        });
      } else if (isMultiSelect) {
        choicesHost.classList.remove("hidden");
        input.classList.add("hidden");
        mountMultiSelect(choicesHost, currentProblem.multiSelectOptions, "", (val) => {
          if (locked) return;
          selectedChoice = val;
        });
      } else {
        choicesHost.classList.add("hidden");
        input.classList.remove("hidden");
      }
    }

    function submitCheck() {
      if (!currentProblem || locked) return;
      const isChoiceMode = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
      const isMultiSelect = !isChoiceMode && (currentProblem.inputType === "multi_select" || (Array.isArray(currentProblem.multiSelectOptions) && currentProblem.multiSelectOptions.length > 0));
      const userVal = (isChoiceMode || isMultiSelect) ? selectedChoice : input.value;
      if ((isChoiceMode || isMultiSelect) && !userVal) {
        feedback.classList.remove("hidden", "alert-success", "alert-error", "alert-info");
        feedback.classList.add("alert-warn");
        renderRichText(feedback, isMultiSelect ? "Toggle at least one option (or 'none') before checking." : "Select one of the choices before checking.");
        return;
      }
      const res = engine.grade(currentProblem, userVal);
      feedback.classList.remove("hidden", "alert-success", "alert-error", "alert-warn", "alert-info");
      if (res.status === "correct") {
        locked = true;
        input.disabled = true;
        checkBtn.disabled = true;
        completed++;
        progressPill.textContent = `${completed} / ${targetReps}`;
        feedback.classList.add("alert-success");
        renderRichText(feedback, res.feedback || res.message || "Correct!");
        if (completed >= targetReps) {
          hintBtn.disabled = true;
          if (typeof opts.onComplete === "function") opts.onComplete();
        } else {
          seed++;
          pendingTimer = setTimeout(() => loadProblem(), 650);
        }
      } else if (res.status === "needs_format" || res.status === "invalid") {
        feedback.classList.add("alert-warn");
        renderRichText(feedback, res.feedback || res.message || "Check your answer format and try again.");
      } else {
        feedback.classList.add("alert-error");
        renderRichText(feedback, res.feedback || res.message || "Not quite — try a hint or check your steps.");
      }
    }

    checkBtn.addEventListener("click", submitCheck);
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        submitCheck();
      }
    });

    hintBtn.addEventListener("click", () => {
      if (!currentProblem || locked) return;
      const hints = Array.isArray(currentProblem.hints) ? currentProblem.hints : [];
      feedback.classList.remove("hidden", "alert-success", "alert-error", "alert-warn");
      feedback.classList.add("alert-info");
      if (hintTier < hints.length) {
        renderRichText(feedback, hints[hintTier]);
        hintTier++;
      } else {
        locked = true;
        input.disabled = true;
        checkBtn.disabled = true;
        const twin = typeof engine.generateTwin === "function" ? engine.generateTwin(currentProblem) : null;
        const ansStr = currentProblem.answer && (currentProblem.answer.latex || currentProblem.answer.canonical);
        const msg = ansStr ? `Full answer: $${ansStr}$. Loading a fresh twin...` : "Loading a fresh twin...";
        renderRichText(feedback, msg);
        clearPendingTimer();
        pendingTimer = setTimeout(() => loadProblem(twin || undefined), 1200);
      }
    });

    btnRow.appendChild(checkBtn);
    btnRow.appendChild(hintBtn);
    wrap.appendChild(promptEl);
    wrap.appendChild(latexEl);
    wrap.appendChild(visualHost);
    wrap.appendChild(choicesHost);
    wrap.appendChild(input);
    wrap.appendChild(btnRow);
    wrap.appendChild(feedback);
    targetEl.appendChild(wrap);
    loadProblem();
  }

  // 5. contrast-card (Side-by-side structural contrast)
  function mountContrastCard(targetEl, options) {
    const opts = options || {};
    targetEl.textContent = "";
    const wrap = el("div", "card-subtle stack-sm");
    if (opts.title) wrap.appendChild(el("strong", "", opts.title));
    const grid = el("div", "contrast-grid");
    const leftSide = opts.left || ((opts.leftTitle || opts.leftBody) ? { label: opts.leftTitle || "Case A", summary: opts.leftBody || "" } : null);
    const rightSide = opts.right || ((opts.rightTitle || opts.rightBody) ? { label: opts.rightTitle || "Case B", summary: opts.rightBody || "" } : null);
    const sides = [leftSide, rightSide].filter(Boolean);
    sides.forEach((side, idx) => {
      const box = el("div", "card stack-xs");
      box.appendChild(el("span", "pill " + (idx === 0 ? "pill-teal" : "pill-indigo"), side.label || (idx === 0 ? "Case A" : "Case B")));
      if (side.latex) {
        const lx = el("div", "problem-latex");
        renderLatexToEl(lx, side.latex, true);
        box.appendChild(lx);
      }
      if (side.summary || side.text) {
        const p = el("div", "");
        renderRichText(p, side.summary || side.text);
        box.appendChild(p);
      }
      if (Array.isArray(opts.steps) && opts.steps.length > 0) {
        opts.steps.forEach((st) => {
          const stLatex = idx === 0 ? st.leftLatex : st.rightLatex;
          if (stLatex) {
            const slx = el("div", "problem-latex");
            renderLatexToEl(slx, stLatex, true);
            box.appendChild(slx);
          }
          if (st.note && idx === 1) {
            const sn = el("div", "muted");
            renderRichText(sn, st.note);
            box.appendChild(sn);
          }
        });
      }
      grid.appendChild(box);
    });
    wrap.appendChild(grid);
    if (opts.takeaway) {
      const tk = el("div", "alert alert-info");
      renderRichText(tk, opts.takeaway);
      wrap.appendChild(tk);
    }
    targetEl.appendChild(wrap);
  }

  // -------------------------------------------------------------------------
  // Registry API
  // -------------------------------------------------------------------------

  function register(id, factoryFn) {
    if (id && typeof factoryFn === "function") {
      widgetRegistry.set(id, factoryFn);
    }
  }

  function mountMultiSelect(targetEl, optionsList, initialValue, onChange) {
    if (!targetEl) return;
    const rawOpts = Array.isArray(optionsList) && optionsList.length > 0
      ? optionsList
      : ["2", "3", "5", "9", "10", "none"];
    const opts = rawOpts.map((o) => (typeof o === "object" && o !== null
      ? { value: String(o.value), label: String(o.label || o.value) }
      : { value: String(o), label: String(o) }));
    const selected = new Set(
      String(initialValue || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );
    const grid = el("div", "multi-select-grid");
    const buttons = [];

    function serialize() {
      if (selected.size === 0) return "";
      const ordered = opts.filter((o) => selected.has(o.value)).map((o) => o.value);
      return ordered.join(", ");
    }

    function syncVisuals() {
      buttons.forEach(({ btn, val }) => {
        const isSel = selected.has(val);
        btn.classList.toggle("selected", isSel);
        btn.setAttribute("aria-pressed", String(isSel));
      });
    }

    opts.forEach((opt) => {
      const btn = el("button", "multi-select-btn", opt.label);
      btn.type = "button";
      btn.dataset.val = opt.value;
      btn.addEventListener("click", () => {
        const isNone = opt.value.toLowerCase() === "none";
        if (selected.has(opt.value)) {
          selected.delete(opt.value);
        } else {
          if (isNone) {
            selected.clear();
          } else {
            for (const v of Array.from(selected)) {
              if (v.toLowerCase() === "none") selected.delete(v);
            }
          }
          selected.add(opt.value);
        }
        syncVisuals();
        if (typeof onChange === "function") onChange(serialize());
      });
      buttons.push({ btn, val: opt.value });
      grid.appendChild(btn);
    });

    syncVisuals();
    targetEl.appendChild(grid);
    return {
      getValue: serialize,
      setDisabled(dis) {
        buttons.forEach(({ btn }) => { btn.disabled = Boolean(dis); });
      }
    };
  }

  function mount(id, targetEl, options) {
    const factory = widgetRegistry.get(id);
    if (!factory || !targetEl) return false;
    factory(targetEl, options || {});
    return true;
  }

  register("worked-example", mountWorkedExample);
  register("error-debugger", mountErrorDebugger);
  register("word-scaffold", mountWordScaffold);
  register("inline-check", mountInlineCheck);
  register("contrast-card", mountContrastCard);

  const Widgets = {
    register,
    mount,
    mountMultiSelect,
    registerVisual,
    renderVisual,
    createMicroLabShell,
    registerInteractiveLab,
    svgEl,
    makeBtn,
    makeNumInput,
    evalSafeExpr,
    renderRichText,
    renderLatexToEl,
    renderChoiceContent
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Widgets;
  }
  if (root) {
    root.Widgets = Widgets;
  }
})(typeof window !== "undefined" ? window : globalThis);
