/**
 * Vebert Does Math — Desktop Study Desk (`core/study-desk.js`)
 * Version: 1.3.1
 *
 * Mounts onto any declarative Course Cartridge (`window.CourseConfig`, `window.Engine`,
 * `window.LessonsData`, optional `window.Widgets`, `window.Sync`, `window.Spiral`,
 * `window.PrintEngine`, `window.QrSvg`). Zero subject-specific logic.
 */
(function (root) {
  "use strict";

  const DESMOS_URL = "https://www.desmos.com/calculator";
  const NUDGE_MINUTES = 35;

  function estimateScaledScore(score, total, scoreScale) {
    if (!scoreScale || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0) return null;
    if (root.Engine && typeof root.Engine.estimateScaledScore === "function") {
      return root.Engine.estimateScaledScore(score, total, scoreScale);
    }
    const minS = Number(scoreScale.min) || 1;
    const maxS = Number(scoreScale.max) || 36;
    const step = Number(scoreScale.step) || 1;
    const bandHalf = Number(scoreScale.bandHalfWidth) || (maxS >= 400 ? 20 : 1);
    const ratio = Math.max(0, Math.min(1, score / total));
    const defaultActAnchors = [
      [0.00, 1], [0.10, 11], [0.20, 14], [0.30, 16], [0.40, 18],
      [0.50, 21], [0.60, 24], [0.70, 26], [0.80, 29], [0.88, 32],
      [0.94, 34], [0.98, 35], [1.00, 36]
    ];
    const anchors = Array.isArray(scoreScale.anchors) && scoreScale.anchors.length >= 2
      ? scoreScale.anchors
      : (maxS === 36 ? defaultActAnchors : [[0, minS], [1, maxS]]);
    let rawEst = minS;
    for (let i = 0; i < anchors.length - 1; i++) {
      const [x0, y0] = anchors[i];
      const [x1, y1] = anchors[i + 1];
      if (ratio >= x0 && ratio <= x1) {
        const t = x1 > x0 ? (ratio - x0) / (x1 - x0) : 0;
        rawEst = y0 + t * (y1 - y0);
        break;
      }
    }
    let est = Math.round(rawEst / step) * step;
    est = Math.max(minS, Math.min(maxS, est));
    return {
      est,
      low: Math.max(minS, est - bandHalf),
      high: Math.min(maxS, est + bandHalf),
      max: maxS,
      label: scoreScale.label || (maxS === 36 ? "Estimated ACT Math Score Band" : `Estimated ${(root.CourseConfig && (root.CourseConfig.shortTitle || root.CourseConfig.title)) || "Scaled"} Score Band`)
    };
  }

  function gradeFeedback(res, fallback) {
    return (res && (res.feedback || res.message)) || fallback;
  }

  function isStepValid(res) {
    if (!res) return false;
    if (typeof res.valid === "boolean") return res.valid;
    return res.status === "correct";
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function renderRich(target, text) {
    if (root.Widgets && typeof root.Widgets.renderRichText === "function") {
      root.Widgets.renderRichText(target, text);
    } else if (target) {
      target.textContent = String(text ?? "");
    }
  }

  function renderMath(target, latex, displayMode) {
    if (root.Widgets && typeof root.Widgets.renderLatexToEl === "function") {
      root.Widgets.renderLatexToEl(target, latex, displayMode);
    } else if (target) {
      target.textContent = String(latex ?? "");
    }
  }

  // Safe scientific expression parser (zero eval / Function)
  function evalScientificExpr(rawExpr, angleMode) {
    const degToRad = angleMode === "deg" ? Math.PI / 180 : 1;
    const radToDeg = angleMode === "deg" ? 180 / Math.PI : 1;

    function factorial(n) {
      if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Invalid factorial");
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    }

    const src = String(rawExpr || "").replace(/\s+/g, "").replace(/π/g, "pi");
    if (!src) return NaN;

    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/[0-9.]/.test(ch)) {
        let num = "";
        while (i < src.length && /[0-9.]/.test(src[i])) {
          num += src[i++];
        }
        // Only treat 'e'/'E' as scientific notation when followed by optional +/- and a digit
        if ((src[i] === "e" || src[i] === "E") && /[+-]?\d/.test(src.slice(i + 1, i + 3))) {
          num += src[i++];
          if (src[i] === "+" || src[i] === "-") num += src[i++];
          while (i < src.length && /[0-9]/.test(src[i])) num += src[i++];
        }
        tokens.push({ type: "num", value: Number(num) });
      } else if (/[a-zA-Z]/.test(ch)) {
        let id = "";
        while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) id += src[i++];
        tokens.push({ type: "id", value: id.toLowerCase() });
      } else if ("+-*/^()!".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i++;
      } else {
        throw new Error(`Unexpected symbol "${ch}"`);
      }
    }

    // Insert implicit multiplication tokens for 2pi, 2(3+4), (2)(3), 2sin(30), pi(2), 3!2
    const expanded = [];
    for (let k = 0; k < tokens.length; k++) {
      const cur = tokens[k];
      const prev = expanded[expanded.length - 1];
      if (prev) {
        const prevIsVal = prev.type === "num"
          || (prev.type === "id" && (prev.value === "pi" || prev.value === "e"))
          || (prev.type === "op" && (prev.value === ")" || prev.value === "!"));
        const curStartsVal = cur.type === "num"
          || cur.type === "id"
          || (cur.type === "op" && cur.value === "(");
        if (prevIsVal && curStartsVal) {
          expanded.push({ type: "op", value: "*" });
        }
      }
      expanded.push(cur);
    }

    let pos = 0;
    const peek = () => expanded[pos] || null;
    const consume = () => expanded[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      while (peek() && peek().type === "op" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        left = op === "*" ? left * right : left / right;
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const v = parseUnary();
        return op === "-" ? -v : v;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek() && peek().type === "op" && peek().value === "^") {
        consume();
        const exp = parseUnary();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === "op" && peek().value === "!") {
        consume();
        val = factorial(val);
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error("Unexpected end of expression");
      if (tok.type === "num") {
        consume();
        return tok.value;
      }
      if (tok.type === "id") {
        consume();
        if (tok.value === "pi") return Math.PI;
        if (tok.value === "e") return Math.E;
        if (peek() && peek().type === "op" && peek().value === "(") {
          consume();
          const arg = parseExpr();
          if (!peek() || peek().value !== ")") throw new Error("Missing ')'");
          consume();
          switch (tok.value) {
            case "sin": return Math.sin(arg * degToRad);
            case "cos": return Math.cos(arg * degToRad);
            case "tan": return Math.tan(arg * degToRad);
            case "asin": return Math.asin(arg) * radToDeg;
            case "acos": return Math.acos(arg) * radToDeg;
            case "atan": return Math.atan(arg) * radToDeg;
            case "sqrt": return Math.sqrt(arg);
            case "abs": return Math.abs(arg);
            case "ln": return Math.log(arg);
            case "log": return Math.log10(arg);
            case "exp": return Math.exp(arg);
            case "tenpow": return Math.pow(10, arg);
            default: throw new Error(`Unknown function "${tok.value}"`);
          }
        }
        throw new Error(`Unknown identifier "${tok.value}"`);
      }
      if (tok.type === "op" && tok.value === "(") {
        consume();
        const val = parseExpr();
        if (!peek() || peek().value !== ")") throw new Error("Missing ')'");
        consume();
        return val;
      }
      throw new Error("Syntax error");
    }

    const result = parseExpr();
    if (pos !== expanded.length) throw new Error("Trailing tokens");
    return result;
  }

  // -------------------------------------------------------------------------
  // Study Desk Controller
  // -------------------------------------------------------------------------

  function initStudyDesk(mountRoot) {
    const SiteConfig = root.SiteConfig || {};
    const CourseConfig = root.CourseConfig || {};
    const Engine = root.Engine;
    const LessonsData = root.LessonsData || {};
    const Sync = root.Sync;
    const Spiral = root.Spiral;
    const Widgets = root.Widgets;
    const PrintEngine = root.PrintEngine;

    const courseId = CourseConfig.id || "course";
    const container = mountRoot || document.getElementById("app") || document.body;

    let state = Sync.defaultState();
    let meta = Sync.defaultMeta(CourseConfig);
    let activeTab = "today"; // today | lesson | practice | assessments | print | mentor
    let activeSkillId = null;
    let sessionStartMs = Date.now();
    let nudgeShown = false;
    let calcDrawerEl = null;
    let calcContext = { surface: "practice", allowedTools: [] };
    let unbindAutoSync = null;

    // Flatten skill lookup
    const skillIndex = new Map();
    const allSkills = [];
    (CourseConfig.units || []).forEach((u, uIdx) => {
      (u.skills || []).forEach((sk) => {
        const entry = { ...sk, unitId: u.id, unitTitle: u.title, unitIndex: uIdx };
        skillIndex.set(sk.id, entry);
        allSkills.push(entry);
      });
    });
    if (allSkills.length > 0) activeSkillId = allSkills[0].id;

    // Register course-scoped service worker update toast
    function registerSwUpdater() {
      if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
      navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).then((reg) => {
        function showToast(worker) {
          if (!worker) return;
          const existing = document.getElementById("sw-update-toast");
          if (existing) existing.remove();
          const toast = el("div", "sw-update-toast no-print");
          toast.id = "sw-update-toast";
          toast.appendChild(el("span", "", "Update available — Tap to reload"));
          const btn = el("button", "btn btn-primary btn-sm", "Reload");
          btn.type = "button";
          btn.addEventListener("click", () => {
            worker.postMessage({ type: "SKIP_WAITING" });
            window.location.reload();
          });
          toast.appendChild(btn);
          document.body.appendChild(toast);
        }
        if (reg.waiting) showToast(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              showToast(nw);
            }
          });
        });
      }).catch(() => { /* ignore SW registration failures on non-HTTPS */ });
    }

    // Tool resolution order: problem -> skill -> section -> assessment -> CourseConfig.features.defaultTools
    function resolveAllowedTools({ problem, skill, section, assessment, isPractice }) {
      const features = CourseConfig.features || {};
      if (isPractice) {
        const allowPrac = (skill && skill.allowToolsInPractice !== undefined)
          ? skill.allowToolsInPractice
          : Boolean(features.allowToolsInPractice);
        const explicitProb = problem && Array.isArray(problem.allowedTools) && problem.allowedTools.length > 0;
        if (!allowPrac && !explicitProb) return [];
      }
      if (problem && Array.isArray(problem.allowedTools) && problem.allowedTools.length > 0) return problem.allowedTools.slice();
      if (skill && Array.isArray(skill.allowedTools) && skill.allowedTools.length > 0) return skill.allowedTools.slice();
      if (section && Array.isArray(section.allowedTools)) return section.allowedTools.slice();
      if (assessment && Array.isArray(assessment.allowedTools)) return assessment.allowedTools.slice();
      if (Array.isArray(features.defaultTools)) return features.defaultTools.slice();
      return [];
    }

    function recordDaily(delta) {
      const day = new Date().toISOString().slice(0, 10);
      if (!state.dailyLog[day]) state.dailyLog[day] = { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
      const d = state.dailyLog[day];
      d.reps += delta.reps || 0;
      d.correct += delta.correct || 0;
      d.lessons += delta.lessons || 0;
      d.minutes = Math.max(d.minutes, Math.round((Date.now() - sessionStartMs) / 60000));
    }

    function ensureSkillState(skillId) {
      if (!state.skills[skillId]) {
        state.skills[skillId] = {
          status: 0,
          reps: 0,
          correct: 0,
          streak: 0,
          bestStreak: 0,
          leitnerBox: 0,
          lastSeen: 0,
          lessonDone: false,
          misconceptions: {}
        };
      }
      return state.skills[skillId];
    }

    function persistLocal() {
      Sync.saveState(courseId, state);
      Sync.saveMeta(courseId, meta);
    }

    function maybeShow35MinNudge(hostEl) {
      if (nudgeShown) return;
      const elapsedMin = (Date.now() - sessionStartMs) / 60000;
      const nudgeMins = (CourseConfig.pacing && Number(CourseConfig.pacing.stoppingNudgeMinutes)) || NUDGE_MINUTES;
      if (elapsedMin >= nudgeMins) {
        nudgeShown = true;
        const bar = el("div", "alert alert-info row-between");
        bar.appendChild(el("span", "", `You've been studying steadily for ${nudgeMins} minutes — great stopping point to let it sink in.`));
        const ok = el("button", "btn btn-ghost btn-sm", "Dismiss");
        ok.type = "button";
        ok.addEventListener("click", () => bar.remove());
        bar.appendChild(ok);
        hostEl.prepend(bar);
      }
    }

    // -----------------------------------------------------------------------
    // Floating Resizable Calculator / Desmos Drawer (`#calc`)
    // -----------------------------------------------------------------------

    let calcDrawerMeta = null;
    let calcEscHandler = null;
    let calcReturnFocusEl = null;
    let refDrawerEl = null;

    function closeRefDrawer() {
      if (refDrawerEl) {
        refDrawerEl.remove();
        refDrawerEl = null;
      }
    }

    function openReferenceSheetDrawer() {
      if (refDrawerEl) {
        closeRefDrawer();
        return;
      }
      const refId = (CourseConfig.features && CourseConfig.features.referenceSheetId) || "REF.SAT_REF_SHEET";
      const ref = (Engine && typeof Engine.getRefresher === "function") ? Engine.getRefresher(refId) : null;
      if (!ref) return;
      const modal = el("aside", "ref-sheet-drawer card stack-sm no-print");
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-label", ref.title || "Reference Sheet");
      const head = el("div", "row-between");
      head.appendChild(el("strong", "", ref.title || "Reference Sheet"));
      const closeB = el("button", "btn btn-ghost btn-sm", "✕");
      closeB.type = "button";
      closeB.setAttribute("aria-label", "Close reference sheet");
      closeB.addEventListener("click", closeRefDrawer);
      head.appendChild(closeB);
      modal.appendChild(head);
      if (ref.svgData && Widgets) {
        const vis = el("div", "");
        Widgets.renderVisual(ref.svgData, vis);
        modal.appendChild(vis);
      }
      if (Array.isArray(ref.bullets) && ref.bullets.length > 0) {
        const ul = el("ul", "stack-xs");
        ref.bullets.forEach((b) => {
          const li = el("li", "");
          renderRich(li, b);
          ul.appendChild(li);
        });
        modal.appendChild(ul);
      }
      document.body.appendChild(modal);
      refDrawerEl = modal;
    }

    function closeCalcDrawer() {
      if (calcEscHandler) {
        document.removeEventListener("keydown", calcEscHandler);
        calcEscHandler = null;
      }
      if (calcDrawerEl) {
        calcDrawerEl.remove();
        calcDrawerEl = null;
        calcDrawerMeta = null;
      }
      if (calcReturnFocusEl && typeof calcReturnFocusEl.focus === "function") {
        try { calcReturnFocusEl.focus(); } catch (_) {}
      }
      calcReturnFocusEl = null;
    }

    function openCalcDrawer({ toolType, isAssessment }) {
      // Preserve live Desmos state if already open with matching mode
      if (calcDrawerEl && calcDrawerMeta && calcDrawerMeta.toolType === toolType && calcDrawerMeta.isAssessment === Boolean(isAssessment)) {
        calcDrawerEl.classList.remove("hidden");
        return;
      }
      calcReturnFocusEl = document.activeElement || null;
      closeCalcDrawer();
      const features = CourseConfig.features || {};
      const angleDefault = (features.defaultAngleMode || CourseConfig.defaultAngleMode) === "rad" ? "rad" : "deg";
      const guides = (!isAssessment && Array.isArray(CourseConfig.desmosGuides) && CourseConfig.desmosGuides.length > 0)
        ? CourseConfig.desmosGuides
        : [];
      const hasStatsDist = Boolean(Engine && typeof Engine.evalDist === "function");

      const aside = el("aside", "no-print");
      aside.id = "calc";
      aside.setAttribute("role", "dialog");
      aside.setAttribute("aria-label", toolType === "graphing-calc" ? "Desmos Graphing Calculator" : "Scientific Calculator");

      const resizeHandle = el("div", "");
      resizeHandle.id = "calc-resize";
      resizeHandle.title = "Drag to resize";
      aside.appendChild(resizeHandle);

      const header = el("div", "");
      header.id = "calc-header";
      const leftHead = el("div", "row-wrap");
      leftHead.appendChild(el("strong", "", toolType === "graphing-calc" ? "Desmos Calculator" : "Scientific Calculator"));
      if (angleDefault === "rad") {
        leftHead.appendChild(el("span", "pill pill-amber", "Radians"));
      }
      header.appendChild(leftHead);

      const tabsRow = el("div", "row-wrap");
      const body = el("div", "");
      body.id = "calc-body";

      // Persistent pane containers so switching tabs never destroys the live Desmos iframe
      const desmosPane = el("div", "calc-pane calc-pane-desmos hidden");
      const otherPane = el("div", "calc-pane hidden");
      body.appendChild(desmosPane);
      body.appendChild(otherPane);

      let activePane = toolType === "graphing-calc" ? "desmos" : "sci";
      let iframeEl = null;
      let desmosMounted = false;

      function renderSciPane(bannerEl) {
        otherPane.textContent = "";
        if (bannerEl) otherPane.appendChild(bannerEl);
        const wrap = el("div", "sci-calc-wrap");
        let angle = angleDefault;
        let inv = false;
        let expr = "";

        const topRow = el("div", "row-between");
        const modeBtn = el("button", "btn btn-sm " + (angle === "rad" ? "btn-amber" : "btn-ghost"), angle.toUpperCase());
        modeBtn.type = "button";
        const invBtn = el("button", "btn btn-sm btn-ghost", "2nd / Inv");
        invBtn.type = "button";
        const clearBtn = el("button", "btn btn-sm btn-ghost", "Clear");
        clearBtn.type = "button";
        topRow.appendChild(modeBtn);
        topRow.appendChild(invBtn);
        topRow.appendChild(clearBtn);
        wrap.appendChild(topRow);

        const disp = el("div", "sci-display", "0");
        wrap.appendChild(disp);

        const grid = el("div", "sci-grid");
        const keys = [
          "sin(", "cos(", "tan(", "ln(", "log(",
          "sqrt(", "^", "(", ")", "!",
          "7", "8", "9", "/", "pi",
          "4", "5", "6", "*", "e",
          "1", "2", "3", "-", "+/-",
          "0", ".", "⌫", "+", "="
        ];

        function updateDisp(val) {
          disp.textContent = val || "0";
        }

        modeBtn.addEventListener("click", () => {
          angle = angle === "deg" ? "rad" : "deg";
          modeBtn.textContent = angle.toUpperCase();
          modeBtn.className = "btn btn-sm " + (angle === "rad" ? "btn-amber" : "btn-ghost");
        });

        invBtn.addEventListener("click", () => {
          inv = !inv;
          invBtn.className = "btn btn-sm " + (inv ? "btn-secondary" : "btn-ghost");
        });

        clearBtn.addEventListener("click", () => {
          expr = "";
          updateDisp("0");
        });

        keys.forEach((k) => {
          const b = el("button", "sci-key" + (k === "=" ? " eq" : (["+", "-", "*", "/", "^"].includes(k) ? " op" : "")), k);
          b.type = "button";
          b.addEventListener("click", () => {
            if (k === "⌫") {
              expr = expr.slice(0, -1);
              updateDisp(expr);
            } else if (k === "+/-") {
              expr = expr.startsWith("-") ? expr.slice(1) : ("-" + expr);
              updateDisp(expr);
            } else if (k === "=") {
              try {
                const v = evalScientificExpr(expr, angle);
                if (!Number.isFinite(v)) throw new Error("Undefined");
                expr = String(Number(v.toPrecision(10)));
                updateDisp(expr);
              } catch (e) {
                updateDisp("Error");
                expr = "";
              }
            } else if (inv && (k === "sin(" || k === "cos(" || k === "tan(")) {
              expr += "a" + k;
              updateDisp(expr);
            } else if (inv && k === "ln(") {
              expr += "exp(";
              updateDisp(expr);
            } else if (inv && k === "log(") {
              expr += "tenpow(";
              updateDisp(expr);
            } else {
              expr += k;
              updateDisp(expr);
            }
          });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
        otherPane.appendChild(wrap);
      }

      function renderStatsPane() {
        otherPane.textContent = "";
        const wrap = el("div", "sci-calc-wrap stack-sm");
        wrap.appendChild(el("strong", "", "Offline Statistics Distributions"));
        const fnSelect = el("select", "");
        ["normalCdf", "invNormal", "binomPmf", "binomCdf", "tCdf", "invT", "chiSqUpperCdf"].forEach((fn) => {
          const opt = el("option", "", fn);
          opt.value = fn;
          fnSelect.appendChild(opt);
        });
        const paramInput = el("input", "");
        paramInput.type = "text";
        paramInput.placeholder = '{"lower":-1.96,"upper":1.96,"mean":0,"sd":1}';
        const runBtn = el("button", "btn btn-primary btn-sm", "Evaluate");
        runBtn.type = "button";
        const out = el("div", "alert alert-info hidden");
        runBtn.addEventListener("click", () => {
          out.classList.remove("hidden", "alert-error", "alert-info");
          try {
            const params = JSON.parse(paramInput.value || "{}");
            const res = Engine.evalDist(fnSelect.value, params);
            if (res && res.ok) {
              out.classList.add("alert-info");
              out.textContent = `Result: ${res.formatted !== undefined ? res.formatted : res.value}`;
            } else {
              out.classList.add("alert-error");
              out.textContent = (res && res.error) || "Evaluation failed.";
            }
          } catch (e) {
            out.classList.add("alert-error");
            out.textContent = "Enter valid JSON parameters.";
          }
        });
        wrap.appendChild(fnSelect);
        wrap.appendChild(paramInput);
        wrap.appendChild(runBtn);
        wrap.appendChild(out);
        otherPane.appendChild(wrap);
      }

      function renderDesmosTipsPane() {
        otherPane.textContent = "";
        const pane = el("div", "desmos-tips-pane");
        const search = el("input", "");
        search.type = "text";
        search.placeholder = "Filter Desmos Tips & Tricks...";
        pane.appendChild(search);

        const list = el("div", "stack-sm");
        function drawList(q) {
          list.textContent = "";
          const term = String(q || "").trim().toLowerCase();
          const matched = guides.filter((g) => {
            if (!term) return true;
            return [g.category, g.title, g.trigger, g.syntax, g.trap].some((f) => String(f || "").toLowerCase().includes(term));
          });
          if (matched.length === 0) {
            list.appendChild(el("p", "muted", "No matching Desmos guides."));
            return;
          }
          matched.forEach((g) => {
            const card = el("div", "desmos-tip-card stack-xs");
            const top = el("div", "row-between");
            top.appendChild(el("strong", "", g.title || g.id));
            if (g.category) top.appendChild(el("span", "pill pill-indigo", g.category));
            card.appendChild(top);
            if (g.trigger) {
              const tr = el("div", "");
              renderRich(tr, "Trigger: " + g.trigger);
              card.appendChild(tr);
            }
            if (g.syntax) {
              card.appendChild(el("pre", "desmos-syntax", g.syntax));
            }
            if (g.verify) {
              const vf = el("div", "muted");
              renderRich(vf, "Verify: " + g.verify);
              card.appendChild(vf);
            }
            if (g.trap) {
              const tp = el("div", "alert alert-warn");
              renderRich(tp, "Watch-out: " + g.trap);
              card.appendChild(tp);
            }
            list.appendChild(card);
          });
        }
        search.addEventListener("input", () => drawList(search.value));
        pane.appendChild(list);
        drawList("");
        otherPane.appendChild(pane);
      }

      function renderDesmosPane() {
        const activeDesmosUrl = (CourseConfig && CourseConfig.desmosUrl) || DESMOS_URL;
        desmosPane.textContent = "";
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          desmosPane.classList.add("hidden");
          otherPane.classList.remove("hidden");
          const note = el("div", "alert alert-warn", "Offline detected — using built-in scientific calculator fallback.");
          renderSciPane(note);
          return;
        }
        const bar = el("div", "row-between desmos-bar");
        bar.style.padding = "0.4rem 0.65rem";
        bar.style.borderBottom = "1px solid var(--border-subtle)";
        const resetBtn = el("button", "btn btn-ghost btn-sm", "Reset Graph");
        resetBtn.type = "button";
        resetBtn.addEventListener("click", () => {
          if (iframeEl) iframeEl.src = activeDesmosUrl;
        });
        const ext = el("a", "btn btn-ghost btn-sm", "Open in new tab ↗");
        ext.href = activeDesmosUrl;
        ext.target = "_blank";
        ext.rel = "noopener noreferrer";
        bar.appendChild(resetBtn);
        bar.appendChild(ext);
        desmosPane.appendChild(bar);

        iframeEl = el("iframe", "");
        iframeEl.id = "desmos-frame";
        iframeEl.src = activeDesmosUrl;
        iframeEl.title = "Desmos Graphing Calculator";
        iframeEl.loading = "lazy";
        desmosPane.appendChild(iframeEl);
        desmosMounted = true;
      }

      function switchPane(next) {
        activePane = next;
        if (next === "desmos") {
          otherPane.classList.add("hidden");
          desmosPane.classList.remove("hidden");
          if (!desmosMounted) renderDesmosPane();
        } else {
          desmosPane.classList.add("hidden");
          otherPane.classList.remove("hidden");
          if (next === "tips") renderDesmosTipsPane();
          else if (next === "stats") renderStatsPane();
          else renderSciPane();
        }
      }

      if (toolType === "graphing-calc") {
        const bDesmos = el("button", "btn btn-ghost btn-sm", "Graphing");
        bDesmos.type = "button";
        bDesmos.addEventListener("click", () => switchPane("desmos"));
        tabsRow.appendChild(bDesmos);

        // Practice-only Tips & Tricks tab (strictly hidden on Assessments)
        if (!isAssessment && guides.length > 0) {
          const bTips = el("button", "btn btn-secondary btn-sm", "Tips & Tricks");
          bTips.type = "button";
          bTips.addEventListener("click", () => switchPane("tips"));
          tabsRow.appendChild(bTips);
        }
      }

      const bSci = el("button", "btn btn-ghost btn-sm", "Scientific");
      bSci.type = "button";
      bSci.addEventListener("click", () => switchPane("sci"));
      tabsRow.appendChild(bSci);

      if (hasStatsDist) {
        const bStats = el("button", "btn btn-ghost btn-sm", "Stats Dist");
        bStats.type = "button";
        bStats.addEventListener("click", () => switchPane("stats"));
        tabsRow.appendChild(bStats);
      }

      const expandBtn = el("button", "btn btn-ghost btn-sm", "Expand");
      expandBtn.type = "button";
      expandBtn.setAttribute("aria-label", "Toggle expanded calculator size");
      expandBtn.addEventListener("click", () => {
        aside.style.width = "";
        aside.style.height = "";
        const expanded = aside.classList.toggle("calc-expanded");
        expandBtn.textContent = expanded ? "Compact" : "Expand";
      });
      tabsRow.appendChild(expandBtn);

      const closeBtn = el("button", "btn btn-ghost btn-sm", "✕");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Close calculator");
      closeBtn.addEventListener("click", closeCalcDrawer);
      tabsRow.appendChild(closeBtn);

      header.appendChild(tabsRow);
      aside.appendChild(header);
      aside.appendChild(body);
      document.body.appendChild(aside);
      calcDrawerEl = aside;
      calcDrawerMeta = { toolType, isAssessment: Boolean(isAssessment) };

      calcEscHandler = (ev) => {
        if (ev.key === "Escape") {
          if (refDrawerEl) closeRefDrawer();
          else closeCalcDrawer();
        }
      };
      document.addEventListener("keydown", calcEscHandler);

      // Pointer-capture resize handler (prevents Desmos iframe from swallowing pointer events & supports touch)
      resizeHandle.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        try { resizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
        if (iframeEl) iframeEl.style.pointerEvents = "none";
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = aside.offsetWidth;
        const startH = aside.offsetHeight;
        function onMove(ev) {
          aside.style.width = `${Math.max(320, startW + (startX - ev.clientX))}px`;
          aside.style.height = `${Math.max(300, startH + (startY - ev.clientY))}px`;
        }
        function onUp(ev) {
          try { resizeHandle.releasePointerCapture(ev.pointerId); } catch (_) {}
          if (iframeEl) iframeEl.style.pointerEvents = "";
          resizeHandle.removeEventListener("pointermove", onMove);
          resizeHandle.removeEventListener("pointerup", onUp);
          resizeHandle.removeEventListener("pointercancel", onUp);
        }
        resizeHandle.addEventListener("pointermove", onMove);
        resizeHandle.addEventListener("pointerup", onUp);
        resizeHandle.addEventListener("pointercancel", onUp);
      });

      switchPane(activePane);
    }

    function renderToolButtons(allowedTools, isAssessment) {
      const wrap = el("div", "row-wrap");
      const tools = Array.isArray(allowedTools) ? allowedTools : [];
      if (tools.includes("graphing-calc")) {
        const b = el("button", "btn btn-secondary btn-sm", "Desmos Calculator");
        b.type = "button";
        b.addEventListener("click", () => openCalcDrawer({ toolType: "graphing-calc", isAssessment }));
        wrap.appendChild(b);
      }
      if (tools.includes("scientific-calc") || tools.includes("stats-dist")) {
        const b = el("button", "btn btn-ghost btn-sm", "Scientific Calc");
        b.type = "button";
        b.addEventListener("click", () => openCalcDrawer({ toolType: "scientific-calc", isAssessment }));
        wrap.appendChild(b);
      }
      const refId = (CourseConfig.features && CourseConfig.features.referenceSheetId) || "REF.SAT_REF_SHEET";
      if (Engine && typeof Engine.getRefresher === "function" && Engine.getRefresher(refId)) {
        const rb = el("button", "btn btn-ghost btn-sm", "Reference Sheet");
        rb.type = "button";
        rb.addEventListener("click", openReferenceSheetDrawer);
        wrap.appendChild(rb);
      }
      if (tools.length === 0 && calcDrawerEl) {
        closeCalcDrawer();
      }
      return wrap;
    }

    // -----------------------------------------------------------------------
    // Shared Problem Practice Runner (Warm-Up, Mastery Reps, Mixed Spiral)
    // -----------------------------------------------------------------------

    function createPracticeRunner(hostEl, config) {
      hostEl.textContent = "";
      const {
        mode = "skill", // skill | warmup | mixed10
        skillId = activeSkillId,
        queue = null
      } = config || {};

      const spiralCfg = Spiral.getConfig(CourseConfig);
      const features = CourseConfig.features || {};
      let repsDone = 0;
      let repsSinceLastEvent = 0;
      let consecutiveMisses = 0;
      let currentProblem = null;
      let currentIsSpiral = mode !== "skill";
      let blindRevealed = false;
      let hintTier = 0;
      let selectedChoice = null;
      let eliminatedChoices = new Set();
      let queueIdx = 0;
      const recentSigs = [];
      function generateDistinct(targetSkId, baseSeedStr) {
        let chosen = null;
        for (let attempt = 0; attempt < 10; attempt++) {
          const s = Sync.hashSeed(attempt === 0 ? baseSeedStr : `${baseSeedStr}:dedup:${attempt}`);
          const cand = Engine.generate(targetSkId, s, { surface: "desktop" });
          const sig = `${cand.promptText || ""}||${cand.promptLatex || ""}`;
          chosen = cand;
          if (!recentSigs.includes(sig)) {
            recentSigs.push(sig);
            if (recentSigs.length > 8) recentSigs.shift();
            return cand;
          }
        }
        return chosen;
      }
      let repStartMs = Date.now();

      const card = el("div", "card stack-md");
      hostEl.appendChild(card);

      function nextProblem() {
        hintTier = 0;
        selectedChoice = null;
        eliminatedChoices = new Set();
        blindRevealed = false;
        repStartMs = Date.now();
        maybeShow35MinNudge(hostEl);

        if (Array.isArray(queue)) {
          if (queueIdx >= queue.length) {
            card.textContent = "";
            card.appendChild(el("h2", "", mode === "warmup" ? "Daily Warm-Up Complete!" : "Mixed Spiral Review Complete!"));
            card.appendChild(el("p", "muted", `Completed ${queue.length} mixed review items.`));
            return;
          }
          const slot = queue[queueIdx++];
          currentProblem = slot.problem;
          currentIsSpiral = Boolean(slot.isSpiral);
        } else {
          // Check every-Nth-rep blind Spiral Check injection
          const practicedPrior = Spiral.selectDueSkills(state, CourseConfig, {
            limit: 3,
            excludeSkillIds: [skillId],
            excludeUnit: skillIndex.get(skillId)?.unitId
          });
          const injectSpiral = spiralCfg.enabled &&
            spiralCfg.practiceInterleaveEvery > 0 &&
            repsDone > 0 &&
            repsDone % spiralCfg.practiceInterleaveEvery === 0 &&
            practicedPrior.length >= 2;

          if (injectSpiral) {
            const pick = practicedPrior[0];
            currentIsSpiral = true;
            currentProblem = generateDistinct(pick.skillId, `${courseId}:interleave:${Date.now()}:${repsDone}`);
          } else {
            currentIsSpiral = false;
            currentProblem = generateDistinct(skillId, `${courseId}:prac:${skillId}:${Date.now()}:${repsDone}`);
          }
        }
        renderProblem();
      }

      function renderProblem() {
        card.textContent = "";
        if (!currentProblem) return;

        const skInfo = skillIndex.get(currentProblem.skillId) || {};
        const allowedTools = resolveAllowedTools({
          problem: currentProblem,
          skill: skInfo,
          isPractice: true
        });
        calcContext = { surface: "practice", allowedTools };

        // Header row: blind Mixed Review pill vs skill pill + tool buttons
        const head = el("div", "row-between");
        const badges = el("div", "row-wrap");
        const showBlind = currentIsSpiral && spiralCfg.blindBadge && !blindRevealed;
        if (showBlind) {
          badges.appendChild(el("span", "pill pill-spiral", "Mixed Review"));
        } else {
          badges.appendChild(el("span", "pill pill-teal", `${currentProblem.skillId} · ${skInfo.title || ""}`));
          if (currentIsSpiral) badges.appendChild(el("span", "pill pill-indigo", "Spiral Review"));
        }
        if (Array.isArray(queue)) {
          badges.appendChild(el("span", "pill pill-slate", `Q ${queueIdx} / ${queue.length}`));
        }
        head.appendChild(badges);
        head.appendChild(renderToolButtons(allowedTools, false));
        card.appendChild(head);

        // Shared Stimulus card
        if (currentProblem.stimulus) {
          const stim = el("div", "stimulus-box stack-xs");
          if (currentProblem.stimulus.title) stim.appendChild(el("strong", "", currentProblem.stimulus.title));
          if (currentProblem.stimulus.bodyText) {
            const sb = el("div", "");
            renderRich(sb, currentProblem.stimulus.bodyText);
            stim.appendChild(sb);
          }
          if (currentProblem.stimulus.svgData && Widgets) {
            const vis = el("div", "");
            Widgets.renderVisual(currentProblem.stimulus.svgData, vis);
            stim.appendChild(vis);
          }
          card.appendChild(stim);
        }

        // Prompt & Visual
        const promptDiv = el("div", "problem-prompt");
        renderRich(promptDiv, currentProblem.promptText || "");
        card.appendChild(promptDiv);

        if (currentProblem.promptLatex) {
          const lx = el("div", "problem-latex");
          renderMath(lx, currentProblem.promptLatex, true);
          card.appendChild(lx);
        }

        if (currentProblem.svgData && Widgets) {
          const vis = el("div", "");
          Widgets.renderVisual(currentProblem.svgData, vis);
          card.appendChild(vis);
        }

        // Explicit 5-Step Word-Problem Deconstructor Toggle (Practice-only)
        if (currentProblem.wordScaffold && features.enableWordScaffolder !== false && Widgets) {
          const wsToggle = el("button", "btn btn-secondary btn-sm", "Break Down This Word Problem");
          wsToggle.type = "button";
          const wsHost = el("div", "hidden");
          let mounted = false;
          wsToggle.addEventListener("click", () => {
            if (!mounted) {
              Widgets.mount("word-scaffold", wsHost, currentProblem.wordScaffold);
              mounted = true;
            }
            wsHost.classList.toggle("hidden");
          });
          card.appendChild(wsToggle);
          card.appendChild(wsHost);
        }

        // Answer Input: Choice vs Keypad/Text + Live KaTeX Preview
        const answerInput = el("input", "");
        answerInput.type = "text";
        answerInput.placeholder = "Enter your answer...";
        const preview = el("div", "katex-preview");
        const isMultiSelect = !(Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0) &&
          (currentProblem.inputType === "multi_select" || (Array.isArray(currentProblem.multiSelectOptions) && currentProblem.multiSelectOptions.length > 0));
        let multiCtrl = null;

        if (Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0) {
          const grid = el("div", "choice-grid");
          currentProblem.choices.forEach((ch, idx) => {
            const row = el("div", "choice-row");
            const btn = el("button", "choice-btn");
            btn.type = "button";
            const letter = String.fromCharCode(65 + idx);
            btn.appendChild(el("strong", "", `${letter}.`));
            const lbl = el("span", "");
            if (Widgets && typeof Widgets.renderChoiceContent === "function") {
              Widgets.renderChoiceContent(lbl, ch);
            } else if (ch.latex) {
              renderMath(lbl, ch.latex, false);
            } else {
              renderRich(lbl, ch.label || "");
            }
            btn.appendChild(lbl);

            btn.addEventListener("click", () => {
              selectedChoice = ch.id !== undefined ? ch.id : letter;
              grid.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
              btn.classList.add("selected");
            });

            const strike = el("button", "choice-strike-btn", "✕");
            strike.type = "button";
            strike.title = "Strike through option";
            strike.addEventListener("click", () => {
              if (eliminatedChoices.has(idx)) {
                eliminatedChoices.delete(idx);
                btn.classList.remove("choice-eliminated");
              } else {
                eliminatedChoices.add(idx);
                btn.classList.add("choice-eliminated");
              }
            });

            row.appendChild(btn);
            row.appendChild(strike);
            grid.appendChild(row);
          });
          card.appendChild(grid);
        } else if (isMultiSelect && Widgets && typeof Widgets.mountMultiSelect === "function") {
          const msHost = el("div", "");
          multiCtrl = Widgets.mountMultiSelect(msHost, currentProblem.multiSelectOptions, "", (val) => {
            selectedChoice = val;
          });
          card.appendChild(msHost);
        } else {
          answerInput.addEventListener("input", () => {
            renderMath(preview, answerInput.value, false);
          });
          card.appendChild(answerInput);
          card.appendChild(preview);
        }

        // Optional Live Step Scratchpad (Practice-only)
        if (features.enableLiveStepChecker && Engine && typeof Engine.checkIntermediateStep === "function") {
          const det = el("details", "card-subtle");
          det.open = Boolean(meta.scratchpadOpen);
          det.addEventListener("toggle", () => {
            meta.scratchpadOpen = det.open;
            persistLocal();
          });
          det.appendChild(el("summary", "field-label", "Optional Step-by-Step Scratchpad"));
          const stepInput = el("input", "");
          stepInput.type = "text";
          stepInput.placeholder = "Type an intermediate step to verify...";
          const stepOut = el("div", "alert hidden");
          const stepBtn = el("button", "btn btn-ghost btn-sm", "Check Step");
          stepBtn.type = "button";
          stepBtn.addEventListener("click", () => {
            const res = Engine.checkIntermediateStep(currentProblem, stepInput.value);
            const ok = isStepValid(res);
            stepOut.classList.remove("hidden", "alert-success", "alert-error", "alert-warn");
            stepOut.classList.add(ok ? "alert-success" : "alert-warn");
            renderRich(stepOut, gradeFeedback(res, ok ? "Equivalent step!" : "Check your algebra on this step."));
          });
          det.appendChild(stepInput);
          det.appendChild(stepBtn);
          det.appendChild(stepOut);
          card.appendChild(det);
        }

        // Action Buttons
        const feedback = el("div", "alert hidden");
        const actions = el("div", "row-wrap");
        const checkBtn = el("button", "btn btn-primary", "Check Answer");
        checkBtn.type = "button";
        const guessBtn = el("button", "btn btn-ghost", "Check (Guessing)");
        guessBtn.type = "button";
        guessBtn.title = "Shortcut: Shift+Enter";
        const hintBtn = el("button", "btn btn-secondary", "Hint");
        hintBtn.type = "button";
        const pinBtn = el("button", "btn btn-amber", "Pin for Check-In");
        pinBtn.type = "button";
        const nextBtn = el("button", "btn btn-primary hidden", "Next Problem →");
        nextBtn.type = "button";

        let problemLocked = false;
        function submitAttempt(isGuessing) {
          if (problemLocked) return;
          userInteracted = true;
          const isCh = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
          const rawInput = (isCh || isMultiSelect) ? selectedChoice : answerInput.value;
          const res = Engine.grade(currentProblem, rawInput);
          feedback.classList.remove("hidden", "alert-success", "alert-error", "alert-warn", "alert-info");

          if (res.status === "invalid" || res.status === "needs_format") {
            feedback.classList.add("alert-warn");
            renderRich(feedback, gradeFeedback(res, "Check your answer format (does not count against your streak)."));
            return;
          }

          blindRevealed = true;
          const skState = ensureSkillState(currentProblem.skillId);
          skState.reps += 1;
          skState.lastSeen = Date.now();
          repsDone += 1;
          repsSinceLastEvent += 1;

          let justMastered = false;
          if (res.status === "correct") {
            problemLocked = true;
            checkBtn.disabled = true;
            guessBtn.disabled = true;
            answerInput.disabled = true;
            if (multiCtrl) multiCtrl.setDisabled(true);
            skState.correct += 1;
            consecutiveMisses = 0;
            if (!isGuessing) {
              skState.streak += 1;
              skState.bestStreak = Math.max(skState.bestStreak || 0, skState.streak);
              skState.leitnerBox = Math.min(3, (skState.leitnerBox || 0) + 1);
              if (skState.streak >= 4 && skState.status < 3) {
                skState.status = 3;
                justMastered = true;
              } else if (skState.status < 2) {
                skState.status = 2;
              }
            } else if (skState.status < 1) {
              skState.status = 1;
            }
            recordDaily({ reps: 1, correct: 1 });
            feedback.classList.add("alert-success");
            renderRich(feedback, gradeFeedback(res, "Correct!") + (currentIsSpiral ? ` (Source: ${currentProblem.skillId})` : ""));
            nextBtn.classList.remove("hidden");
          } else {
            // Fair Streak Protection for blind Spiral Checks inside Practice
            if (currentIsSpiral && mode === "skill") {
              skState.leitnerBox = Math.max(0, (skState.leitnerBox || 0) - 1);
            } else {
              skState.streak = 0;
              skState.leitnerBox = Math.max(0, (skState.leitnerBox || 0) - 1);
              consecutiveMisses += 1;
            }
            if (res.misconceptionTag) {
              skState.misconceptions[res.misconceptionTag] = (skState.misconceptions[res.misconceptionTag] || 0) + 1;
            }
            if (skState.status === 0) skState.status = 1;
            recordDaily({ reps: 1, correct: 0 });
            feedback.classList.add("alert-error");
            const extra = res.counterexample ? ` Counterexample: ${res.counterexample}` : "";
            renderRich(feedback, gradeFeedback(res, "Not quite — review the hint or try again.") + extra);

            if (consecutiveMisses >= 3) {
              const ref = (Engine.getRefresher && currentProblem.refresherId)
                ? Engine.getRefresher(currentProblem.refresherId)
                : (LessonsData[currentProblem.skillId] && LessonsData[currentProblem.skillId].refresherCard);
              if (ref) {
                const refBox = el("div", "alert alert-info");
                renderRich(refBox, "Quick Refresher: " + (typeof ref === "string" ? ref : (ref.summary || ref.text || "")));
                card.appendChild(refBox);
              }
              consecutiveMisses = 0;
            }
          }

          persistLocal();

          // Explicit Telemetry Trigger #2: Practice (every 5 reps OR immediately on Mastered)
          if (repsSinceLastEvent >= 5 || justMastered) {
            const topMisc = Object.entries(skState.misconceptions || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
            Sync.enqueue(courseId, {
              device: "Desktop",
              eventType: "Practice",
              subSkill: currentProblem.skillId,
              reps: repsSinceLastEvent,
              accuracy: skState.reps > 0 ? skState.correct / skState.reps : null,
              topMisconception: topMisc,
              elapsedMs: Date.now() - repStartMs
            });
            repsSinceLastEvent = 0;
          }
        }

        checkBtn.addEventListener("click", () => submitAttempt(false));
        guessBtn.addEventListener("click", () => submitAttempt(true));
        answerInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitAttempt(e.shiftKey);
          }
        });

        hintBtn.addEventListener("click", () => {
          blindRevealed = true;
          const hints = Array.isArray(currentProblem.hints) ? currentProblem.hints : [];
          feedback.classList.remove("hidden", "alert-success", "alert-error", "alert-warn");
          feedback.classList.add("alert-info");
          if (hintTier < hints.length) {
            renderRich(feedback, hints[hintTier]);
            hintTier++;
          } else {
            problemLocked = true;
            checkBtn.disabled = true;
            guessBtn.disabled = true;
            answerInput.disabled = true;
            if (multiCtrl) multiCtrl.setDisabled(true);
            const ansLatex = currentProblem.answer && (currentProblem.answer.latex || currentProblem.answer.canonical) ? (currentProblem.answer.latex || currentProblem.answer.canonical) : "";
            renderRich(feedback, ansLatex ? `Solution: $${ansLatex}$. Click below to try a fresh-number twin.` : "Click below to try a fresh-number twin.");
            const twinBtn = el("button", "btn btn-secondary btn-sm", "Try Fresh Twin");
            twinBtn.type = "button";
            twinBtn.addEventListener("click", () => {
              if (Engine && typeof Engine.generateTwin === "function") {
                currentProblem = Engine.generateTwin(currentProblem);
                hintTier = 0;
                renderProblem();
              }
            });
            feedback.appendChild(document.createElement("br"));
            feedback.appendChild(twinBtn);
          }
        });

        pinBtn.addEventListener("click", () => {
          const rawNote = window.prompt("Optional 1-line note for your check-in:", "");
          if (rawNote === null) return;
          const note = rawNote.trim();
          const isCh = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
          const ansVal = isCh ? String(selectedChoice || "") : answerInput.value;
          const reviewLink = Sync.buildReviewLink({
            skillId: currentProblem.skillId,
            seed: currentProblem.seed,
            surface: "desktop",
            variant: currentProblem.variant,
            ans: ansVal,
            note
          });
          const pinObj = {
            id: `pin_${Date.now().toString(36)}`,
            skillId: currentProblem.skillId,
            seed: currentProblem.seed,
            note: note.slice(0, 200),
            reviewLink,
            resolved: false,
            createdAt: Date.now()
          };
          state.pins.unshift(pinObj);
          persistLocal();
          Sync.enqueue(courseId, {
            device: "Desktop",
            eventType: "Pin",
            subSkill: currentProblem.skillId,
            reviewLink
          });
          feedback.classList.remove("hidden", "alert-error");
          feedback.classList.add("alert-info");
          feedback.textContent = "Pinned for your next check-in.";
        });

        nextBtn.addEventListener("click", nextProblem);

        actions.appendChild(checkBtn);
        actions.appendChild(guessBtn);
        actions.appendChild(hintBtn);
        actions.appendChild(pinBtn);
        actions.appendChild(nextBtn);
        card.appendChild(actions);
        card.appendChild(feedback);
      }

      nextProblem();
    }

    // -----------------------------------------------------------------------
    // Views: Today's Session, 7-Part Lesson, Assessments, Print, Mentor, Call Pen
    // -----------------------------------------------------------------------

    function renderTodayTab(mainEl) {
      mainEl.textContent = "";

      // Monday Morning Note Banner (strictly textContent)
      const mNote = Sync.getMentorNote(courseId);
      if (mNote && mNote.note_text) {
        const banner = el("div", "mentor-note-banner");
        const left = el("div", "");
        left.appendChild(el("div", "eyebrow", `${SiteConfig.mentorLabel || "Tutor"} Note`));
        const txt = el("p", "mentor-note-text");
        txt.textContent = mNote.note_text;
        left.appendChild(txt);
        const dismiss = el("button", "btn btn-sm", "Got it");
        dismiss.type = "button";
        dismiss.addEventListener("click", () => {
          Sync.dismissMentorNote(mNote.id, courseId).then(() => banner.remove());
        });
        banner.appendChild(left);
        banner.appendChild(dismiss);
        mainEl.appendChild(banner);
      }

      const intro = el("div", "card stack-md");
      const introHead = el("div", "row-between");
      introHead.appendChild(el("h2", "", "Today's Session"));
      if (CourseConfig.features && CourseConfig.features.testFormatToggle) {
        const isPaper = meta && meta.testFormat === "paper";
        const fmtWrap = el("div", "row-wrap");
        const digLabel = (CourseConfig.features.testFormatLabels && CourseConfig.features.testFormatLabels.digital) || `Digital ${CourseConfig.shortTitle || "Test"} (Desmos)`;
        const papLabel = (CourseConfig.features.testFormatLabels && CourseConfig.features.testFormatLabels.paper) || `Paper ${CourseConfig.shortTitle || "Test"} (TI-84)`;
        const digBtn = el("button", "btn btn-sm " + (!isPaper ? "btn-primary" : "btn-ghost"), digLabel);
        digBtn.type = "button";
        digBtn.addEventListener("click", () => {
          meta.testFormat = "digital";
          persistLocal();
          renderWorkspace();
        });
        const papBtn = el("button", "btn btn-sm " + (isPaper ? "btn-primary" : "btn-ghost"), papLabel);
        papBtn.type = "button";
        papBtn.addEventListener("click", () => {
          meta.testFormat = "paper";
          persistLocal();
          renderWorkspace();
        });
        fmtWrap.appendChild(digBtn);
        fmtWrap.appendChild(papBtn);
        introHead.appendChild(fmtWrap);
      }
      intro.appendChild(introHead);

      // Diagnostic Placement Onboarding Card (when enabled & not yet completed)
      const diagDef = (CourseConfig.assessments || []).find((a) => a.type === "diagnostic");
      const diagDone = diagDef && state.tests && state.tests[`${diagDef.id}-A`];
      if (CourseConfig.features && CourseConfig.features.diagnostic && CourseConfig.features.diagnostic.enabled && diagDef && !diagDone) {
        const diagCard = el("div", "alert alert-info row-between");
        const dLeft = el("div", "stack-xs");
        dLeft.appendChild(el("strong", "", `Start with the ${diagDef.itemCount || 20}-Question Placement Diagnostic`));
        dLeft.appendChild(el("span", "", `Already know some ${CourseConfig.shortTitle || CourseConfig.title || "course material"}? Take the quick baseline check to automatically test out of mastered skills and target your highest-yield score gains.`));
        const dBtn = el("button", "btn btn-primary btn-sm", "Start Placement Diagnostic →");
        dBtn.type = "button";
        dBtn.addEventListener("click", () => {
          activeTab = "assessments";
          userInteracted = true;
          launchInteractiveFormA(mainEl, diagDef);
        });
        diagCard.appendChild(dLeft);
        diagCard.appendChild(dBtn);
        intro.appendChild(diagCard);
      }

      const stepsGrid = el("div", "session-steps");

      // Step 1: 5-Min Daily Warm-Up
      const s1 = el("div", "card-subtle session-step-card");
      s1.appendChild(el("span", "pill pill-indigo", "Step 1 · 5 min"));
      s1.appendChild(el("strong", "", "Mixed Review Warm-Up"));
      s1.appendChild(el("p", "muted", "5 deterministic spaced-repetition items from mastered & due skills."));
      const b1 = el("button", "btn btn-primary btn-sm", "Start Warm-Up");
      b1.type = "button";
      b1.addEventListener("click", () => {
        const q = Spiral.buildWarmUpQueue(state, CourseConfig, Engine, { currentUnitId: meta.currentUnit });
        createPracticeRunner(mainEl, { mode: "warmup", queue: q });
      });
      s1.appendChild(b1);

      // Step 2: Lesson
      const s2 = el("div", "card-subtle session-step-card");
      s2.appendChild(el("span", "pill pill-teal", "Step 2"));
      s2.appendChild(el("strong", "", `Lesson: ${activeSkillId || ""}`));
      s2.appendChild(el("p", "muted", (skillIndex.get(activeSkillId)?.title) || "Select a skill from the sidebar."));
      const b2 = el("button", "btn btn-secondary btn-sm", "Open Lesson");
      b2.type = "button";
      b2.addEventListener("click", () => { activeTab = "lesson"; renderWorkspace(); });
      s2.appendChild(b2);

      // Step 3: Practice
      const s3 = el("div", "card-subtle session-step-card");
      s3.appendChild(el("span", "pill pill-teal", "Step 3"));
      s3.appendChild(el("strong", "", "Mastery Practice"));
      s3.appendChild(el("p", "muted", "Focused reps with blind Spiral Checks every 4th rep."));
      const b3 = el("button", "btn btn-primary btn-sm", "Start Practice");
      b3.type = "button";
      b3.addEventListener("click", () => { activeTab = "practice"; renderWorkspace(); });
      s3.appendChild(b3);

      // Step 4: Plain Phone Drill QR (zero tokens/secrets)
      const s4 = el("div", "card-subtle session-step-card");
      s4.appendChild(el("span", "pill pill-slate", "Step 4 · Mobile"));
      s4.appendChild(el("strong", "", "Install Phone Drills"));
      const drillUrl = typeof window !== "undefined" ? new URL("./drill.html", window.location.href).href : "./drill.html";
      if (root.QrSvg && typeof root.QrSvg.toSvg === "function") {
        const qrWrap = el("div", "qr-box");
        qrWrap.innerHTML = root.QrSvg.toSvg(drillUrl, { margin: 2, size: 120 });
        s4.appendChild(qrWrap);
      }
      const link = el("a", "btn btn-ghost btn-sm", "Open Phone Drills ↗");
      link.href = "./drill.html";
      s4.appendChild(link);

      stepsGrid.appendChild(s1);
      stepsGrid.appendChild(s2);
      stepsGrid.appendChild(s3);
      stepsGrid.appendChild(s4);
      intro.appendChild(stepsGrid);
      mainEl.appendChild(intro);

      // B9 Watch-Outs Card
      const watchoutCounts = {};
      for (const sk of Object.values(state.skills || {})) {
        for (const [tag, cnt] of Object.entries((sk && sk.misconceptions) || {})) {
          watchoutCounts[tag] = (watchoutCounts[tag] || 0) + (Number(cnt) || 0);
        }
      }
      const topWatchouts = Object.entries(watchoutCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
      if (topWatchouts.length > 0) {
        const wCard = el("div", "watchout-card stack-xs");
        wCard.appendChild(el("div", "eyebrow", "Your Personal Watch-Outs"));
        const labels = LessonsData.WATCHOUT_LABELS || {};
        topWatchouts.forEach(([tag, cnt]) => {
          const row = el("div", "");
          renderRich(row, `• ${labels[tag] || tag} (${cnt}×)`);
          wCard.appendChild(row);
        });
        mainEl.appendChild(wCard);
      }
    }

    function renderLessonTab(mainEl) {
      mainEl.textContent = "";
      const lesson = LessonsData[activeSkillId];
      if (!lesson) {
        mainEl.appendChild(el("div", "card", `No lesson data found for ${activeSkillId}.`));
        return;
      }

      const skInfo = skillIndex.get(activeSkillId) || {};
      const wrap = el("article", "card stack-md");
      const top = el("div", "row-between");
      const titleBox = el("div", "");
      titleBox.appendChild(el("div", "eyebrow", `${lesson.unit || skInfo.unitId || ""} · ~${lesson.estimatedMinutes || 10} min`));
      titleBox.appendChild(el("h2", "", `${lesson.id}: ${lesson.title}`));
      top.appendChild(titleBox);
      top.appendChild(renderToolButtons(resolveAllowedTools({ skill: skInfo, isPractice: true }), false));
      wrap.appendChild(top);

      // 1. Why It Matters & 2. Intuition
      const labels = (CourseConfig && CourseConfig.lessonLabels) || {};
      const why = el("div", "card-subtle stack-xs");
      why.appendChild(el("strong", "", labels.whyItMatters || "Why It Matters"));
      const wp = el("div", ""); renderRich(wp, lesson.whyItMatters); why.appendChild(wp);
      why.appendChild(el("strong", "", "Core Intuition"));
      const ip = el("div", ""); renderRich(ip, lesson.intuition); why.appendChild(ip);
      wrap.appendChild(why);

      // 3. Key Rule & Steps
      const rule = el("div", "alert alert-info stack-xs");
      rule.appendChild(el("strong", "", labels.keyRule || "Key Rule"));
      if (lesson.keyRule && typeof lesson.keyRule === "object") {
        if (lesson.keyRule.label) {
          const kl = el("div", "");
          kl.style.fontWeight = "600";
          renderRich(kl, lesson.keyRule.label);
          rule.appendChild(kl);
        }
        if (lesson.keyRule.latex) {
          const km = el("div", "problem-latex");
          renderMath(km, lesson.keyRule.latex, true);
          rule.appendChild(km);
        }
        if (lesson.keyRule.summary || lesson.keyRule.text) {
          const ks = el("div", "");
          renderRich(ks, lesson.keyRule.summary || lesson.keyRule.text);
          rule.appendChild(ks);
        }
      } else {
        const kr = el("div", ""); renderRich(kr, lesson.keyRule); rule.appendChild(kr);
      }
      wrap.appendChild(rule);

      // Optional Digital Desmos / Paper TI-84 Fast-Path Callout
      if (lesson.calculatorFastPath && (lesson.calculatorFastPath.desmos || lesson.calculatorFastPath.paper)) {
        const isPaper = Boolean(CourseConfig.features && CourseConfig.features.testFormatToggle && meta && meta.testFormat === "paper");
        const courseShort = CourseConfig.shortTitle || CourseConfig.title || "Exam";
        const fpBox = el("div", "card-subtle stack-xs");
        const fpHead = el("div", "row-between");
        fpHead.appendChild(el("strong", "", isPaper ? `Paper ${courseShort} Fast Path (TI-84 / Handheld)` : `Digital ${courseShort} Desmos Fast Path`));
        fpHead.appendChild(el("span", "pill " + (isPaper ? "pill-slate" : "pill-indigo"), isPaper ? "Paper Track" : "Digital Track"));
        fpBox.appendChild(fpHead);
        const primaryText = isPaper
          ? (lesson.calculatorFastPath.paper || lesson.calculatorFastPath.desmos)
          : (lesson.calculatorFastPath.desmos || lesson.calculatorFastPath.paper);
        const pLine = el("div", "");
        renderRich(pLine, primaryText);
        fpBox.appendChild(pLine);
        const altText = isPaper ? lesson.calculatorFastPath.desmos : lesson.calculatorFastPath.paper;
        if (altText) {
          const altDet = el("details", "");
          altDet.appendChild(el("summary", "muted", isPaper ? `Also see Digital ${courseShort} Desmos move` : `Also see Paper ${courseShort} (TI-84) move`));
          const aLine = el("div", "");
          aLine.style.marginTop = "0.35rem";
          renderRich(aLine, altText);
          altDet.appendChild(aLine);
          fpBox.appendChild(altDet);
        }
        wrap.appendChild(fpBox);
      }

      if (Array.isArray(lesson.steps) && lesson.steps.length > 0) {
        const ol = el("ol", "stack-xs");
        lesson.steps.forEach((st) => {
          const li = el("li", "");
          if (st && typeof st === "object") {
            if (st.title) {
              const stTitle = el("strong", "");
              renderRich(stTitle, st.title);
              li.appendChild(stTitle);
              if (st.body || st.text) li.appendChild(document.createTextNode(": "));
            }
            if (st.body || st.text) {
              const stBody = el("span", "");
              renderRich(stBody, st.body || st.text);
              li.appendChild(stBody);
            }
            if (st.latex) {
              const stMath = el("div", "");
              renderMath(stMath, st.latex, true);
              li.appendChild(stMath);
            }
          } else {
            renderRich(li, st);
          }
          ol.appendChild(li);
        });
        wrap.appendChild(ol);
      }

      // 4. Micro-Lab & Contrast Card
      if (lesson.microLabId && Widgets) {
        const labHost = el("div", "");
        if (Widgets.mount(lesson.microLabId, labHost, { skillId: lesson.id })) {
          wrap.appendChild(labHost);
        }
      }
      if (lesson.contrastCard && Widgets) {
        const cHost = el("div", "");
        Widgets.mount("contrast-card", cHost, lesson.contrastCard);
        wrap.appendChild(cHost);
      }

      // 5. Worked Examples (annotated + predict)
      if (Array.isArray(lesson.examples) && Widgets) {
        lesson.examples.forEach((ex) => {
          const exHost = el("div", "");
          Widgets.mount("worked-example", exHost, ex);
          wrap.appendChild(exHost);
        });
      }

      // 6. Common Traps & Error Debugger
      if (Array.isArray(lesson.traps) && lesson.traps.length > 0) {
        const tBox = el("div", "watchout-card stack-xs");
        tBox.appendChild(el("strong", "", labels.traps || "Common Traps"));
        lesson.traps.forEach((t) => {
          if (typeof t === "string") {
            const row = el("div", "");
            renderRich(row, "• " + t);
            tBox.appendChild(row);
          } else if (t && typeof t === "object") {
            if (t.text || t.description) {
              const row = el("div", "");
              renderRich(row, "• " + (t.text || t.description));
              tBox.appendChild(row);
            } else {
              const item = el("div", "card-subtle stack-xs");
              if (t.title) {
                const ttl = el("strong", "");
                renderRich(ttl, t.title);
                item.appendChild(ttl);
              }
              if (t.wrongLatex || t.rightLatex) {
                const cmp = el("div", "row-wrap");
                cmp.style.gap = "0.75rem";
                if (t.wrongLatex) {
                  const wWrap = el("span", "pill pill-error");
                  wWrap.appendChild(document.createTextNode("Trap: "));
                  const wm = el("span", "");
                  renderMath(wm, t.wrongLatex, false);
                  wWrap.appendChild(wm);
                  cmp.appendChild(wWrap);
                }
                if (t.rightLatex) {
                  const rWrap = el("span", "pill pill-teal");
                  rWrap.appendChild(document.createTextNode("Fix: "));
                  const rm = el("span", "");
                  renderMath(rm, t.rightLatex, false);
                  rWrap.appendChild(rm);
                  cmp.appendChild(rWrap);
                }
                item.appendChild(cmp);
              }
              if (t.whyWrong) {
                const ww = el("div", "");
                renderRich(ww, t.whyWrong);
                item.appendChild(ww);
              }
              if (t.numericProof) {
                const np = el("div", "muted");
                renderRich(np, t.numericProof);
                item.appendChild(np);
              }
              tBox.appendChild(item);
            }
          }
        });
        wrap.appendChild(tBox);
      }
      if (lesson.errorDebugger && Widgets) {
        const edHost = el("div", "");
        Widgets.mount("error-debugger", edHost, lesson.errorDebugger);
        wrap.appendChild(edHost);
      }

      // 7. Inline Check & Mark Complete (Telemetry Trigger #1)
      const icHost = el("div", "");
      if (Widgets && Engine) {
        Widgets.mount("inline-check", icHost, {
          engine: Engine,
          skillId: lesson.id,
          reps: 2,
          onComplete: () => markLessonComplete()
        });
        wrap.appendChild(icHost);
      }

      let lessonCompletedThisVisit = false;
      function markLessonComplete() {
        if (lessonCompletedThisVisit) return;
        lessonCompletedThisVisit = true;
        const sk = ensureSkillState(lesson.id);
        sk.lessonDone = true;
        if (sk.status < 1) sk.status = 1;
        sk.lastSeen = Date.now();
        recordDaily({ lessons: 1 });
        persistLocal();
        Sync.enqueue(courseId, {
          device: "Desktop",
          eventType: "Lesson",
          subSkill: lesson.id,
          reps: 0,
          elapsedMs: Date.now() - sessionStartMs
        });
      }

      const doneBtn = el("button", "btn btn-primary", "Mark Lesson Complete & Practice →");
      doneBtn.type = "button";
      doneBtn.addEventListener("click", () => {
        markLessonComplete();
        activeTab = "practice";
        renderWorkspace();
      });
      wrap.appendChild(doneBtn);
      mainEl.appendChild(wrap);
    }

    function renderPracticeTab(mainEl) {
      mainEl.textContent = "";
      const bar = el("div", "row-between");
      bar.style.marginBottom = "0.75rem";
      bar.appendChild(el("h2", "", `Practice: ${activeSkillId || ""}`));
      const mixedBtn = el("button", "btn btn-secondary btn-sm", "Mixed Spiral Review (10 Qs)");
      mixedBtn.type = "button";
      mixedBtn.addEventListener("click", () => {
        const q = Spiral.buildWarmUpQueue(state, CourseConfig, Engine, {
          count: 10,
          currentUnitId: meta.currentUnit,
          dateKey: `mixed-${Date.now()}`
        });
        createPracticeRunner(pracHost, { mode: "mixed10", queue: q });
      });
      bar.appendChild(mixedBtn);
      mainEl.appendChild(bar);

      const pracHost = el("div", "");
      mainEl.appendChild(pracHost);
      createPracticeRunner(pracHost, { mode: "skill", skillId: activeSkillId });
    }

    function renderAssessmentsTab(mainEl) {
      mainEl.textContent = "";
      closeCalcDrawer();
      const assessments = Array.isArray(CourseConfig.assessments) ? CourseConfig.assessments : [];
      const wrap = el("div", "stack-md");
      wrap.appendChild(el("h2", "", "Assessments & FRQ Rehearsal"));

      assessments.forEach((aDef) => {
        const card = el("div", "card row-between");
        const info = el("div", "");
        info.appendChild(el("strong", "", aDef.title || aDef.id));
        info.appendChild(el("div", "muted", `Type: ${aDef.type || "unit"}`));
        card.appendChild(info);

        const btns = el("div", "row-wrap");
        const openForms = Array.isArray(aDef.openForms) ? aDef.openForms : ["A"];
        const formAOpen = openForms.includes("A") || Sync.isStaff();
        if (formAOpen) {
          const startA = el("button", "btn btn-primary btn-sm", "Start Form A");
          startA.type = "button";
          startA.addEventListener("click", () => launchInteractiveFormA(mainEl, aDef));
          btns.appendChild(startA);
        } else {
          btns.appendChild(el("span", "pill pill-amber", "Proctored — Staff Only"));
        }

        if (PrintEngine) {
          if (formAOpen) {
            const printA = el("button", "btn btn-ghost btn-sm", "Print Form A");
            printA.type = "button";
            printA.addEventListener("click", () => PrintEngine.printAssessment({
              courseConfig: CourseConfig, engine: Engine, assessmentId: aDef.id, form: "A", includeKey: false, isStaff: Sync.isStaff()
            }));
            btns.appendChild(printA);
          }

          if (Sync.isStaff()) {
            const staffForms = Array.isArray(aDef.forms) ? aDef.forms.filter((f) => f !== "A") : ["B", "C"];
            staffForms.forEach((f) => {
              const pf = el("button", "btn btn-secondary btn-sm", `Print Form ${f} + Key`);
              pf.type = "button";
              pf.addEventListener("click", () => PrintEngine.printAssessment({
                courseConfig: CourseConfig, engine: Engine, assessmentId: aDef.id, form: f, includeKey: true, isStaff: true
              }));
              btns.appendChild(pf);
            });
          }
        }

        if (Engine && typeof Engine.generateFRQPacket === "function") {
          const frqBtn = el("button", "btn btn-amber btn-sm", "Typed FRQ Rehearsal");
          frqBtn.type = "button";
          frqBtn.addEventListener("click", () => launchTypedFRQ(mainEl, aDef));
          btns.appendChild(frqBtn);
        }

        card.appendChild(btns);
        wrap.appendChild(card);
      });

      mainEl.appendChild(wrap);
    }

    function launchInteractiveFormA(mainEl, aDef) {
      mainEl.textContent = "";
      closeCalcDrawer();
      closeRefDrawer();
      assessmentActive = true;
      userInteracted = true;
      const data = Engine.generateAssessment(aDef.id, "A");
      if (!data) {
        assessmentActive = false;
        return;
      }

      const baseItems = Array.isArray(data.items) ? data.items.slice() : [];
      const spiralTail = Spiral.buildUnitSpiralTail({ ...aDef, ...data, items: baseItems }, "A", CourseConfig, Engine);
      const allItems = [...baseItems, ...spiralTail];
      const sections = Array.isArray(data.sections) && data.sections.length > 0 ? data.sections : null;
      const features = CourseConfig.features || {};
      const inProgKey = `${aDef.id}-A`;

      // Local-first inProgress resume (zero extra Worker calls!)
      const saved = state.inProgress && state.inProgress[inProgKey] && Array.isArray(state.inProgress[inProgKey].answers) && state.inProgress[inProgKey].answers.length === allItems.length
        ? state.inProgress[inProgKey]
        : null;

      let activeSectionIdx = saved ? (Number(saved.activeSectionIdx) || 0) : 0;
      let lockedSections = new Set(saved && Array.isArray(saved.lockedSections) ? saved.lockedSections : []);
      let currentIdx = saved ? Math.max(0, Math.min(allItems.length - 1, Number(saved.currentIdx) || 0)) : 0;
      const answers = saved ? saved.answers.slice() : new Array(allItems.length).fill("");
      const flagged = new Set(saved && Array.isArray(saved.flagged) ? saved.flagged : []);
      const eliminatedByIdx = new Map();
      const startedAt = saved && Number(saved.startedAt) ? Number(saved.startedAt) : Date.now();
      let timeMultiplier = saved && Number(saved.timeMultiplier) ? Number(saved.timeMultiplier) : 1;
      let hideTimer = false;
      let timerHandle = null;
      let secRemainingSec = null;

      function getSectionBaseMinutes(sIdx) {
        if (sections && sections[sIdx] && Number(sections[sIdx].timeLimitMinutes) > 0) {
          return Number(sections[sIdx].timeLimitMinutes);
        }
        return (aDef.timed && Number(aDef.timeLimitMinutes) > 0) ? Number(aDef.timeLimitMinutes) : 0;
      }

      function initSectionTimer(resetToFull) {
        if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
        const baseMin = getSectionBaseMinutes(activeSectionIdx);
        if (!aDef.timed || baseMin <= 0) {
          secRemainingSec = null;
          return;
        }
        if (resetToFull || secRemainingSec === null) {
          secRemainingSec = Math.round(baseMin * 60 * timeMultiplier);
        }
        timerHandle = setInterval(() => {
          if (!assessmentActive) { clearInterval(timerHandle); timerHandle = null; return; }
          if (secRemainingSec > 0) secRemainingSec -= 1;
          const badge = document.getElementById("assess-timer-pill");
          if (badge) {
            const m = Math.floor(secRemainingSec / 60);
            const s = secRemainingSec % 60;
            badge.textContent = hideTimer ? "Timer Hidden" : `${m}:${String(s).padStart(2, "0")}`;
            badge.className = "pill " + (secRemainingSec <= 300 ? "pill-error" : "pill-indigo");
          }
          if (secRemainingSec === 0) {
            clearInterval(timerHandle);
            timerHandle = null;
            if (sections && activeSectionIdx < sections.length - 1 && sections[activeSectionIdx].lockOnAdvance) {
              lockedSections.add(activeSectionIdx);
              activeSectionIdx += 1;
              currentIdx = Math.max(0, (sections[activeSectionIdx].itemStart || 1) - 1);
              closeCalcDrawer();
              initSectionTimer(true);
              saveInProgressLocal();
              renderItem();
            }
          }
        }, 1000);
      }

      function saveInProgressLocal() {
        if (!state.inProgress || typeof state.inProgress !== "object") state.inProgress = {};
        state.inProgress[inProgKey] = {
          activeSectionIdx,
          lockedSections: Array.from(lockedSections),
          currentIdx,
          answers: answers.slice(),
          flagged: Array.from(flagged),
          startedAt,
          timeMultiplier,
          secRemainingSec,
          updatedAt: Date.now()
        };
        persistLocal();
      }

      function clearInProgressLocal() {
        if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
        if (state.inProgress && state.inProgress[inProgKey]) {
          delete state.inProgress[inProgKey];
          persistLocal();
        }
      }

      if (saved && Number.isFinite(Number(saved.secRemainingSec))) {
        secRemainingSec = Math.max(0, Number(saved.secRemainingSec));
      }
      initSectionTimer(!saved);

      function sectionForIndex(idx) {
        if (!sections) return null;
        const num = idx + 1;
        for (let s = 0; s < sections.length; s++) {
          if (num >= sections[s].itemStart && num <= sections[s].itemEnd) return { sec: sections[s], sIdx: s };
        }
        return { sec: sections[sections.length - 1], sIdx: sections.length - 1 };
      }

      function isIndexLocked(idx) {
        const sInf = sectionForIndex(idx);
        return Boolean(sInf && (lockedSections.has(sInf.sIdx) || (sections && sInf.sIdx > activeSectionIdx && sections[activeSectionIdx].lockOnAdvance)));
      }

      function renderItem() {
        mainEl.textContent = "";
        if (typeof window !== "undefined") window.scrollTo({ top: 0 });
        const item = allItems[currentIdx];
        const secInfo = sectionForIndex(currentIdx);
        const tools = resolveAllowedTools({
          problem: item.problem,
          section: secInfo ? secInfo.sec : null,
          assessment: aDef,
          isPractice: false
        });
        if (!tools.includes("graphing-calc") && !tools.includes("scientific-calc")) {
          closeCalcDrawer();
        }

        const card = el("div", "card stack-md");
        const head = el("div", "row-between");
        head.appendChild(el("h2", "", `${data.title || aDef.id} (${currentIdx + 1}/${allItems.length})`));
        const headRight = el("div", "row-wrap");

        if (aDef.timed && secRemainingSec !== null) {
          const m = Math.floor(secRemainingSec / 60);
          const s = secRemainingSec % 60;
          const tPill = el("span", "pill " + (secRemainingSec <= 300 ? "pill-error" : "pill-indigo"), hideTimer ? "Timer Hidden" : `${m}:${String(s).padStart(2, "0")}`);
          tPill.id = "assess-timer-pill";
          headRight.appendChild(tPill);
          const hideBtn = el("button", "btn btn-ghost btn-sm", hideTimer ? "Show Timer" : "Hide Timer");
          hideBtn.type = "button";
          hideBtn.addEventListener("click", () => {
            hideTimer = !hideTimer;
            hideBtn.textContent = hideTimer ? "Show Timer" : "Hide Timer";
            const mm = Math.floor(secRemainingSec / 60);
            const ss = secRemainingSec % 60;
            tPill.textContent = hideTimer ? "Timer Hidden" : `${mm}:${String(ss).padStart(2, "0")}`;
          });
          headRight.appendChild(hideBtn);
          if (Array.isArray(aDef.extendedTimeMultipliers) && aDef.extendedTimeMultipliers.length > 1) {
            const extSel = el("select", "input-sm");
            extSel.setAttribute("aria-label", "Extended time multiplier");
            aDef.extendedTimeMultipliers.forEach((mult) => {
              const o = el("option", "", mult === 1 ? "1× Time" : `${mult}× Time`);
              o.value = String(mult);
              if (Number(mult) === timeMultiplier) o.selected = true;
              extSel.appendChild(o);
            });
            extSel.addEventListener("change", () => {
              const nextMult = Number(extSel.value) || 1;
              if (nextMult !== timeMultiplier) {
                const ratio = nextMult / timeMultiplier;
                timeMultiplier = nextMult;
                secRemainingSec = Math.round(secRemainingSec * ratio);
                saveInProgressLocal();
                renderItem();
              }
            });
            headRight.appendChild(extSel);
          }
        }

        headRight.appendChild(renderToolButtons(tools, true)); // isAssessment=true hides Desmos Tips & Tricks
        const exitBtn = el("button", "btn btn-ghost btn-sm", "Save & Exit");
        exitBtn.type = "button";
        exitBtn.addEventListener("click", () => {
          saveInProgressLocal();
          if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
          assessmentActive = false;
          closeCalcDrawer();
          closeRefDrawer();
          renderAssessmentsTab(mainEl);
        });
        headRight.appendChild(exitBtn);
        head.appendChild(headRight);
        card.appendChild(head);

        if (secInfo) {
          const secBar = el("div", "alert alert-info row-between");
          secBar.appendChild(el("strong", "", `${secInfo.sec.title || secInfo.sec.id} (${tools.length > 0 ? tools.join(", ") : "No Calculator"})`));
          if (secInfo.sec.lockOnAdvance && secInfo.sIdx < sections.length - 1) {
            const adv = el("button", "btn btn-amber btn-sm", "Review & Advance to Next Module →");
            adv.type = "button";
            adv.addEventListener("click", () => {
              const startI = Math.max(0, (secInfo.sec.itemStart || 1) - 1);
              const endI = Math.min(allItems.length - 1, (secInfo.sec.itemEnd || allItems.length) - 1);
              let secUnans = 0, secFlag = 0;
              for (let k = startI; k <= endI; k++) {
                if (!String(answers[k] || "").trim()) secUnans++;
                if (flagged.has(k)) secFlag++;
              }
              const msg = `Check Your Work (${secInfo.sec.title || secInfo.sec.id}):\n• Unanswered: ${secUnans}\n• Flagged for review: ${secFlag}\n\nAdvancing to Module ${secInfo.sIdx + 2} permanently locks Module ${secInfo.sIdx + 1}. Continue?`;
              if (typeof window !== "undefined" && !window.confirm(msg)) return;
              lockedSections.add(secInfo.sIdx);
              activeSectionIdx = secInfo.sIdx + 1;
              currentIdx = Math.max(0, (sections[activeSectionIdx].itemStart || 1) - 1);
              closeCalcDrawer();
              initSectionTimer(true);
              saveInProgressLocal();
              renderItem();
            });
            secBar.appendChild(adv);
          }
          card.appendChild(secBar);
        }

        // Mark & Skip Nav
        const nav = el("div", "assessment-nav");
        allItems.forEach((it, idx) => {
          const locked = isIndexLocked(idx);
          const pill = el("button", "q-pill" + (idx === currentIdx ? " current" : "") + (answers[idx] ? " answered" : "") + (flagged.has(idx) ? " flagged" : ""), String(idx + 1));
          pill.type = "button";
          pill.disabled = Boolean(locked);
          pill.dataset.idx = String(idx);
          pill.addEventListener("click", () => { currentIdx = idx; saveInProgressLocal(); renderItem(); });
          nav.appendChild(pill);
        });
        card.appendChild(nav);

        if (item.isSpiral) {
          card.appendChild(el("span", "pill pill-spiral", "Spiral Review (Prior Units)"));
        }

        if (item.problem.stimulus) {
          const stim = el("div", "card-subtle stack-xs");
          if (item.problem.stimulus.title) stim.appendChild(el("strong", "", item.problem.stimulus.title));
          const sb = el("div", "");
          renderRich(sb, item.problem.stimulus.bodyText || "");
          stim.appendChild(sb);
          card.appendChild(stim);
        }

        const pDiv = el("div", "problem-prompt");
        renderRich(pDiv, item.problem.promptText || "");
        card.appendChild(pDiv);
        if (item.problem.promptLatex) {
          const lx = el("div", "problem-latex");
          renderMath(lx, item.problem.promptLatex, true);
          card.appendChild(lx);
        }
        if (item.problem.svgData && Widgets) {
          const vis = el("div", "");
          Widgets.renderVisual(item.problem.svgData, vis);
          card.appendChild(vis);
        }

        if (Array.isArray(item.problem.choices) && item.problem.choices.length > 0) {
          const grid = el("div", "choice-grid");
          if (!eliminatedByIdx.has(currentIdx)) eliminatedByIdx.set(currentIdx, new Set());
          const elimSet = eliminatedByIdx.get(currentIdx);
          item.problem.choices.forEach((ch, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const val = ch.id !== undefined ? ch.id : letter;
            const row = el("div", "choice-row");
            const btn = el("button", "choice-btn" + (answers[currentIdx] === val ? " selected" : "") + (elimSet.has(val) ? " choice-eliminated" : ""));
            btn.type = "button";
            btn.dataset.val = String(val);
            btn.setAttribute("aria-pressed", String(answers[currentIdx] === val));
            btn.appendChild(el("strong", "", `${letter}.`));
            const sp = el("span", "");
            if (Widgets && typeof Widgets.renderChoiceContent === "function") {
              Widgets.renderChoiceContent(sp, ch);
            } else if (ch.latex) {
              renderMath(sp, ch.latex, false);
            } else {
              renderRich(sp, ch.label || "");
            }
            btn.appendChild(sp);
            btn.addEventListener("click", () => {
              answers[currentIdx] = val;
              grid.querySelectorAll(".choice-btn").forEach((b) => {
                const isSel = b.dataset.val === String(val);
                b.classList.toggle("selected", isSel);
                b.setAttribute("aria-pressed", String(isSel));
              });
              const pill = nav.querySelector(`.q-pill[data-idx="${currentIdx}"]`);
              if (pill) pill.classList.add("answered");
              saveInProgressLocal();
            });
            row.appendChild(btn);
            if (features.enableChoiceElimination) {
              const xBtn = el("button", "choice-strike-btn" + (elimSet.has(val) ? " active" : ""), "✕");
              xBtn.type = "button";
              xBtn.title = `Cross out choice ${letter}`;
              xBtn.setAttribute("aria-label", `Eliminate choice ${letter}`);
              xBtn.addEventListener("click", () => {
                if (elimSet.has(val)) elimSet.delete(val);
                else elimSet.add(val);
                btn.classList.toggle("choice-eliminated", elimSet.has(val));
                xBtn.classList.toggle("active", elimSet.has(val));
              });
              row.appendChild(xBtn);
            }
            grid.appendChild(row);
          });
          card.appendChild(grid);
        } else if ((item.problem.inputType === "multi_select" || (Array.isArray(item.problem.multiSelectOptions) && item.problem.multiSelectOptions.length > 0)) && Widgets && typeof Widgets.mountMultiSelect === "function") {
          const msHost = el("div", "");
          Widgets.mountMultiSelect(msHost, item.problem.multiSelectOptions, answers[currentIdx] || "", (val) => {
            answers[currentIdx] = val;
            const pill = nav.querySelector(`.q-pill[data-idx="${currentIdx}"]`);
            if (pill) pill.classList.toggle("answered", Boolean(val));
            saveInProgressLocal();
          });
          card.appendChild(msHost);
        } else {
          const isSatSpr = item.problem.answer && item.problem.answer.type === "SATGridVal";
          const inpWrap = el("div", "stack-xs");
          const inp = el("input", "");
          inp.type = "text";
          inp.setAttribute("aria-label", "Student-Produced Response answer");
          inp.value = answers[currentIdx] || "";
          inp.placeholder = isSatSpr ? "Bluebook SPR: digits, /, ., optional leading - (no spaces or mixed numbers)" : "Enter your answer...";
          const sprMeta = el("div", "row-between muted");
          sprMeta.style.fontSize = "0.82rem";
          const sprCount = el("span", "", "");
          const sprPrev = el("span", "", "");
          function updateSprMeta() {
            if (!isSatSpr) return;
            const raw = inp.value.trim().replace(/\u2212/g, "-");
            const lim = raw.startsWith("-") ? 6 : 5;
            sprCount.textContent = `Bluebook SPR box: ${raw.length} / ${lim} chars`;
            sprCount.style.color = raw.length > lim ? "var(--accent-crimson)" : "";
            sprPrev.textContent = raw ? `Preview: ${raw}` : "";
          }
          updateSprMeta();
          inp.addEventListener("input", () => {
            answers[currentIdx] = inp.value;
            const pill = nav.querySelector(`.q-pill[data-idx="${currentIdx}"]`);
            if (pill) pill.classList.toggle("answered", Boolean(inp.value.trim()));
            updateSprMeta();
            saveInProgressLocal();
          });
          inpWrap.appendChild(inp);
          if (isSatSpr) {
            sprMeta.appendChild(sprCount);
            sprMeta.appendChild(sprPrev);
            inpWrap.appendChild(sprMeta);
          }
          card.appendChild(inpWrap);
        }

        const foot = el("div", "row-between");
        const navBtns = el("div", "row-wrap");
        const prevBtn = el("button", "btn btn-ghost btn-sm", "← Prev");
        prevBtn.type = "button";
        prevBtn.disabled = currentIdx === 0 || isIndexLocked(currentIdx - 1);
        prevBtn.addEventListener("click", () => {
          if (currentIdx > 0 && !isIndexLocked(currentIdx - 1)) {
            currentIdx--;
            saveInProgressLocal();
            renderItem();
          }
        });
        const nextQBtn = el("button", "btn btn-secondary btn-sm", "Next →");
        nextQBtn.type = "button";
        nextQBtn.disabled = currentIdx >= allItems.length - 1 || isIndexLocked(currentIdx + 1);
        nextQBtn.addEventListener("click", () => {
          if (currentIdx < allItems.length - 1 && !isIndexLocked(currentIdx + 1)) {
            currentIdx++;
            saveInProgressLocal();
            renderItem();
          }
        });
        const flagBtn = el("button", "btn btn-amber btn-sm", flagged.has(currentIdx) ? "Unmark Review" : "Mark & Skip");
        flagBtn.type = "button";
        flagBtn.addEventListener("click", () => {
          if (flagged.has(currentIdx)) flagged.delete(currentIdx);
          else flagged.add(currentIdx);
          if (currentIdx < allItems.length - 1 && !isIndexLocked(currentIdx + 1)) currentIdx++;
          saveInProgressLocal();
          renderItem();
        });
        navBtns.appendChild(prevBtn);
        navBtns.appendChild(nextQBtn);
        navBtns.appendChild(flagBtn);

        const isBeforeFinalLockedModule = Boolean(sections && activeSectionIdx < sections.length - 1 && sections[activeSectionIdx].lockOnAdvance);
        const submitBtn = el("button", "btn btn-primary", "Submit Form A");
        submitBtn.type = "button";
        if (isBeforeFinalLockedModule) {
          submitBtn.disabled = true;
          submitBtn.title = "Finish Module 1 and advance to Module 2 before submitting.";
        }
        submitBtn.addEventListener("click", () => {
          const unanswered = answers.filter((a) => !String(a || "").trim()).length;
          if (typeof window !== "undefined") {
            const msg = unanswered > 0
              ? `You have ${unanswered} unanswered question${unanswered === 1 ? "" : "s"}. Submit Form A anyway?`
              : "Submit Form A for grading?";
            if (!window.confirm(msg)) return;
          }
          clearInProgressLocal();
          assessmentActive = false;
          closeCalcDrawer();
          closeRefDrawer();
          let score = 0;
          const domains = {};
          const placedOutSkills = [];
          const focusSkills = [];
          const shouldSeed = aDef.type === "diagnostic" && CourseConfig.features && CourseConfig.features.diagnostic && CourseConfig.features.diagnostic.seedsMastery;

          allItems.forEach((it, idx) => {
            const gr = Engine.grade(it.problem, answers[idx]);
            const dom = it.readinessDomain || "GENERAL";
            if (!domains[dom]) domains[dom] = { correct: 0, total: 0 };
            domains[dom].total += 1;
            const skId = it.skillId || (it.problem && it.problem.skillId);
            if (gr.status === "correct") {
              score += 1;
              domains[dom].correct += 1;
              if (shouldSeed && skId) {
                const skState = ensureSkillState(skId);
                skState.status = 3;
                skState.leitnerBox = Math.max(skState.leitnerBox || 0, 2);
                skState.reps = Math.max(skState.reps || 0, 1);
                skState.correct = Math.max(skState.correct || 0, 1);
                skState.lastSeen = Date.now();
                placedOutSkills.push(skId);
              }
            } else if (shouldSeed && skId) {
              const skState = ensureSkillState(skId);
              if (skState.status < 1) skState.status = 1;
              skState.reps = Math.max(skState.reps || 0, 1);
              skState.lastSeen = Date.now();
              focusSkills.push(skId);
            }
          });

          if (shouldSeed && focusSkills.length > 0) {
            const firstFocus = skillIndex.get(focusSkills[0]);
            if (firstFocus && firstFocus.unitId) {
              meta.currentUnit = firstFocus.unitId;
              activeSkillId = firstFocus.id;
            }
          }

          const elapsedMs = Date.now() - startedAt;
          const accuracy = allItems.length > 0 ? score / allItems.length : 0;
          const scaled = estimateScaledScore(score, allItems.length, aDef.scoreScale);
          const key = `${aDef.id}-A`;
          state.tests[key] = {
            form: "A",
            score,
            total: allItems.length,
            accuracy,
            scaledScore: scaled ? scaled.est : null,
            domains,
            elapsedMs,
            recordedAt: Date.now()
          };
          persistLocal();
          Sync.enqueue(courseId, {
            device: "Desktop",
            eventType: "Test",
            subSkill: key,
            reps: allItems.length,
            accuracy,
            elapsedMs,
            meta: { score, total: allItems.length, scaledScore: scaled ? scaled.est : null, domains }
          });

          mainEl.textContent = "";
          const resCard = el("div", "card stack-md");
          resCard.appendChild(el("h2", "", `${data.title || aDef.id} — Results`));
          resCard.appendChild(el("p", "", `Raw Score: ${score} / ${allItems.length} (${Math.round(accuracy * 100)}%)`));
          if (scaled) {
            const band = el("div", "alert alert-info");
            band.appendChild(el("strong", "", `${scaled.label}: ${scaled.low}–${scaled.high} (Point est. ${scaled.est} / ${scaled.max})`));
            resCard.appendChild(band);
          }
          const avgSec = allItems.length > 0 ? Math.round(elapsedMs / 1000 / allItems.length) : 0;
          const targetSec = aDef.timeLimitMinutes && allItems.length > 0
            ? Math.round((aDef.timeLimitMinutes * 60) / allItems.length)
            : null;
          resCard.appendChild(el("p", "muted", `Average pace: ${avgSec}s / question${targetSec ? ` (Target: ${targetSec}s / question)` : ""}`));

          const domEntries = Object.entries(domains);
          if (domEntries.length > 0) {
            const domBox = el("div", "card-subtle stack-xs");
            domBox.appendChild(el("strong", "", "Domain Breakdown"));
            const domLabels = new Map((CourseConfig.readinessDomains || []).map((d) => [d.id, d.label]));
            domEntries.forEach(([domId, dStats]) => {
              const pct = dStats.total > 0 ? Math.round((dStats.correct / dStats.total) * 100) : 0;
              domBox.appendChild(el("div", "", `• ${domLabels.get(domId) || domId}: ${dStats.correct}/${dStats.total} (${pct}%)`));
            });
            resCard.appendChild(domBox);
          }

          if (shouldSeed) {
            const pBox = el("div", "alert alert-success stack-xs");
            pBox.appendChild(el("strong", "", `Placement Complete: Tested out of ${placedOutSkills.length} / ${allItems.length} diagnostic skills`));
            if (focusSkills.length > 0) {
              const nextSk = skillIndex.get(focusSkills[0]);
              pBox.appendChild(el("div", "", `Recommended starting focus: ${focusSkills[0]}${nextSk ? ` — ${nextSk.title}` : ""}`));
            } else {
              pBox.appendChild(el("div", "", "Outstanding! You placed out of all diagnostic skills — jump straight into timed drills and Mock Exam 1."));
            }
            resCard.appendChild(pBox);
          }

          const btnRow = el("div", "row-wrap");
          if (shouldSeed && focusSkills.length > 0) {
            const startPlan = el("button", "btn btn-primary", "Start My Custom Plan →");
            startPlan.type = "button";
            startPlan.addEventListener("click", () => {
              activeTab = "lesson";
              renderWorkspace();
            });
            btnRow.appendChild(startPlan);
          }
          const back = el("button", "btn btn-secondary", "Back to Assessments");
          back.type = "button";
          back.addEventListener("click", () => renderAssessmentsTab(mainEl));
          btnRow.appendChild(back);
          resCard.appendChild(btnRow);
          mainEl.appendChild(resCard);
        });
        foot.appendChild(navBtns);
        foot.appendChild(submitBtn);
        card.appendChild(foot);
        mainEl.appendChild(card);
      }

      renderItem();
    }

    function launchTypedFRQ(mainEl, aDef) {
      mainEl.textContent = "";
      const packet = Engine.generateFRQPacket(aDef.id, "A");
      if (!packet) return;
      const wrap = el("div", "card stack-md");
      wrap.appendChild(el("h2", "", `Typed FRQ Rehearsal — ${packet.title || aDef.id}`));
      if (packet.typedNotationGuide) {
        const ng = el("div", "alert alert-info");
        renderRich(ng, packet.typedNotationGuide);
        wrap.appendChild(ng);
      }
      (packet.sections || []).forEach((sec) => {
        wrap.appendChild(el("h3", "", sec.title || sec.id));
        (sec.questions || []).forEach((q) => {
          const qCard = el("div", "card-subtle stack-sm");
          qCard.appendChild(el("strong", "", `Question ${q.number}: ${q.title || ""}`));
          const qp = el("div", ""); renderRich(qp, q.promptText || ""); qCard.appendChild(qp);
          (q.parts || []).forEach((part) => {
            const pBox = el("div", "stack-xs");
            const pl = el("div", ""); renderRich(pl, `(${part.label}) ${part.promptText || ""}`);
            const ta = el("textarea", ""); ta.rows = 3; ta.placeholder = "Type your response & math notation...";
            const prev = el("div", "katex-preview");
            ta.addEventListener("input", () => renderRich(prev, ta.value));
            pBox.appendChild(pl);
            pBox.appendChild(ta);
            pBox.appendChild(prev);
            qCard.appendChild(pBox);
          });
          wrap.appendChild(qCard);
        });
      });
      if (PrintEngine) {
        const pBtn = el("button", "btn btn-secondary btn-sm", "Print FRQ Booklet");
        pBtn.type = "button";
        pBtn.addEventListener("click", () => PrintEngine.printFRQBooklet({
          courseConfig: CourseConfig, engine: Engine, assessmentId: aDef.id, form: "A", includeRubric: Sync.isStaff(), isStaff: Sync.isStaff()
        }));
        wrap.appendChild(pBtn);
      }
      mainEl.appendChild(wrap);
    }

    function renderPrintTab(mainEl) {
      mainEl.textContent = "";
      const card = el("div", "card stack-md");
      card.appendChild(el("h2", "", "Print Packet Generator"));

      const unitSelect = el("select", "");
      (CourseConfig.units || []).forEach((u) => {
        const opt = el("option", "", `${u.id}: ${u.title}`);
        opt.value = u.id;
        unitSelect.appendChild(opt);
      });
      card.appendChild(unitSelect);

      const spiralToggle = el("label", "checkbox-row");
      const spCb = el("input", "");
      spCb.type = "checkbox";
      spCb.checked = true;
      spiralToggle.appendChild(spCb);
      spiralToggle.appendChild(el("span", "", "Include 25% Spiral Review on 20-Problem Practice Sheets"));
      card.appendChild(spiralToggle);

      const row = el("div", "row-wrap");
      const bPrac = el("button", "btn btn-primary btn-sm", "Print 20-Item Practice Sheet");
      bPrac.type = "button";
      bPrac.addEventListener("click", () => {
        const u = (CourseConfig.units || []).find((x) => x.id === unitSelect.value);
        const sIds = u ? (u.skills || []).map((s) => s.id) : [];
        PrintEngine.printPracticeSheet({
          courseConfig: CourseConfig, engine: Engine, unitId: unitSelect.value, skillIds: sIds,
          state, includeSpiral: spCb.checked, count: 20, includeKey: Sync.isStaff(), isStaff: Sync.isStaff()
        });
      });
      const bNotes = el("button", "btn btn-secondary btn-sm", "Print Unit Guided Notes");
      bNotes.type = "button";
      bNotes.addEventListener("click", () => PrintEngine.printGuidedNotes({
        courseConfig: CourseConfig, lessonsData: LessonsData, engine: Engine, unitId: unitSelect.value, state
      }));
      const bWall = el("button", "btn btn-ghost btn-sm", "Print Wall Roadmap");
      bWall.type = "button";
      bWall.addEventListener("click", () => PrintEngine.printWallRoadmap({ courseConfig: CourseConfig, state }));
      const bPort = el("button", "btn btn-ghost btn-sm", "Print Portfolio Sheet");
      bPort.type = "button";
      bPort.addEventListener("click", () => PrintEngine.printPortfolioSheet({
        courseConfig: CourseConfig, studentName: (Sync.getUser() && Sync.getUser().displayName) || "", state
      }));

      row.appendChild(bPrac);
      row.appendChild(bNotes);
      row.appendChild(bWall);
      row.appendChild(bPort);
      card.appendChild(row);
      mainEl.appendChild(card);
    }

    // Role-Based Mentor View (`tutor` / `admin` ONLY)
    function renderMentorTab(mainEl) {
      mainEl.textContent = "";
      if (!Sync.isStaff()) {
        mainEl.appendChild(el("div", "alert alert-error", "Tutor or admin privileges required."));
        return;
      }

      const wrap = el("div", "stack-md");
      const rosterCard = el("div", "card stack-sm");
      rosterCard.appendChild(el("h2", "", `${SiteConfig.mentorLabel || "Tutor"} View — Student Roster`));
      const rosterSlot = el("div", "", "Loading student roster...");
      rosterCard.appendChild(rosterSlot);
      wrap.appendChild(rosterCard);

      const detailSlot = el("div", "stack-md");
      wrap.appendChild(detailSlot);
      mainEl.appendChild(wrap);

      Sync.fetchRoster(courseId).then((res) => {
        rosterSlot.textContent = "";
        if (!res.ok || !res.data || !Array.isArray(res.data.students)) {
          rosterSlot.appendChild(el("div", "alert alert-error", "Unable to load student roster."));
          return;
        }
        const table = el("table", "roster-table");
        table.innerHTML = "<thead><tr><th>Student</th><th>7d Active</th><th>Mastered</th><th>Pins</th><th>Tune-Ups</th><th></th></tr></thead>";
        const tbody = document.createElement("tbody");
        res.data.students.forEach((st) => {
          const tr = document.createElement("tr");
          tr.appendChild(el("td", "", st.displayName || st.username));
          tr.appendChild(el("td", "", `${st.activeDays7} / 7`));
          tr.appendChild(el("td", "", String(st.masteredCount || 0)));
          tr.appendChild(el("td", "", String(st.unresolvedPins || 0)));
          tr.appendChild(el("td", "", String(st.tuneUpCount || 0)));
          const tdAct = document.createElement("td");
          const openBtn = el("button", "btn btn-secondary btn-sm", "Inspect");
          openBtn.type = "button";
          openBtn.addEventListener("click", () => loadStudentInspector(st.userId, detailSlot));
          tdAct.appendChild(openBtn);
          tr.appendChild(tdAct);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        rosterSlot.appendChild(table);
      });
    }

    function loadStudentInspector(userId, detailSlot) {
      detailSlot.textContent = "Loading student snapshot...";
      Sync.fetchStudentSnapshot(userId, courseId).then((res) => {
        detailSlot.textContent = "";
        if (!res.ok || !res.data) {
          detailSlot.appendChild(el("div", "alert alert-error", "Failed to load student snapshot."));
          return;
        }
        const snap = res.data;
        const stState = Sync.normalizeState(snap.state);
        const tuneUps = Spiral.getTuneUpSkills(stState, CourseConfig);

        // B11 15-Min Agenda + Tune-Up Radar
        const agendaCard = el("div", "card stack-sm");
        agendaCard.appendChild(el("h3", "", `B11 15-Min Agenda — ${snap.student.displayName}`));
        const unresolved = stState.pins.filter((p) => p && !p.resolved);
        agendaCard.appendChild(el("strong", "", `Pinned Questions (${unresolved.length})`));
        unresolved.forEach((p) => {
          const row = el("div", "row-between card-subtle");
          const left = el("span", "");
          left.textContent = `${p.skillId} (Seed ${p.seed}) — ${p.note || "No note"}`;
          const right = el("div", "row-wrap");
          const callLink = el("a", "btn btn-secondary btn-sm", "Open Call Pen");
          callLink.href = Sync.buildReviewLink({ skillId: p.skillId, seed: p.seed, note: p.note });
          callLink.target = "_blank";
          callLink.rel = "noopener noreferrer";
          const resBtn = el("button", "btn btn-ghost btn-sm", "Resolve");
          resBtn.type = "button";
          resBtn.addEventListener("click", () => {
            Sync.updateStudentGoal(userId, { courseId, resolvePinId: p.id, baseRevision: snap.revision })
              .then(() => loadStudentInspector(userId, detailSlot));
          });
          right.appendChild(callLink);
          right.appendChild(resBtn);
          row.appendChild(left);
          row.appendChild(right);
          agendaCard.appendChild(row);
        });

        agendaCard.appendChild(el("strong", "", `Due for a Tune-Up (${tuneUps.length})`));
        if (tuneUps.length === 0) {
          agendaCard.appendChild(el("p", "muted", "All mastered skills are fresh."));
        } else {
          tuneUps.slice(0, 6).forEach((t) => {
            agendaCard.appendChild(el("div", "pill pill-amber", `${t.skillId}: ${Math.round(t.elapsedDays)}d ago`));
          });
        }

        if (PrintEngine) {
          const callPrint = el("button", "btn btn-ghost btn-sm", "Print Call Sheet");
          callPrint.type = "button";
          callPrint.addEventListener("click", () => PrintEngine.printCallSheet({
            courseConfig: CourseConfig, studentName: snap.student.displayName, state: stState, tuneUpSkills: tuneUps
          }));
          agendaCard.appendChild(callPrint);
        }
        detailSlot.appendChild(agendaCard);

        // Monday Morning Note Composer
        const noteCard = el("div", "card stack-sm");
        noteCard.appendChild(el("h3", "", "Monday Morning Note"));
        const noteInput = el("textarea", "");
        noteInput.rows = 2;
        noteInput.placeholder = "Write a brief, encouraging focus note for this student...";
        const sendNote = el("button", "btn btn-primary btn-sm", "Send Note");
        sendNote.type = "button";
        const noteStatus = el("div", "muted");
        sendNote.addEventListener("click", () => {
          Sync.postMentorNote({ userId, courseId, noteText: noteInput.value.trim() }).then((r) => {
            noteStatus.textContent = r.ok ? "Monday Note saved." : "Failed to save note.";
            if (r.ok) noteInput.value = "";
          });
        });
        noteCard.appendChild(noteInput);
        noteCard.appendChild(sendNote);
        noteCard.appendChild(noteStatus);
        detailSlot.appendChild(noteCard);

        // B13 Portfolio Proctored Score Entry
        const portCard = el("div", "card stack-sm");
        portCard.appendChild(el("h3", "", "B13 Portfolio & Proctored Score Entry"));
        const scRow = el("div", "row-wrap");
        const scoreIn = el("input", ""); scoreIn.type = "number"; scoreIn.placeholder = "Score"; scoreIn.style.width = "100px";
        const totalIn = el("input", ""); totalIn.type = "number"; totalIn.placeholder = "Total"; totalIn.style.width = "100px";
        const savePort = el("button", "btn btn-primary btn-sm", "Save Proctored Score");
        savePort.type = "button";
        const printPort = el("button", "btn btn-ghost btn-sm", "Print 1-Page Portfolio");
        printPort.type = "button";
        const portStatus = el("div", "muted");
        savePort.addEventListener("click", () => {
          Sync.savePortfolioScores({
            userId, courseId, assessmentKey: "FINAL-PORTFOLIO",
            score: Number(scoreIn.value), total: Number(totalIn.value)
          }).then((r) => {
            portStatus.textContent = r.ok ? "Proctored score saved." : "Invalid score or save failed.";
          });
        });
        printPort.addEventListener("click", () => PrintEngine.printPortfolioSheet({
          courseConfig: CourseConfig, studentName: snap.student.displayName, state: stState
        }));
        scRow.appendChild(scoreIn);
        scRow.appendChild(totalIn);
        scRow.appendChild(savePort);
        scRow.appendChild(printPort);
        portCard.appendChild(scRow);
        portCard.appendChild(portStatus);
        detailSlot.appendChild(portCard);
      });
    }

    // B10 Call Pen (`?review=` Overlay)
    function maybeOpenReviewOverlay() {
      const rev = Sync.parseReviewParam();
      if (!rev || !Engine) return;
      const prob = Engine.generate(rev.skillId, rev.seed, { surface: rev.surface, variant: rev.variant });
      const overlay = el("div", "review-overlay");
      const top = el("div", "row-between");
      top.appendChild(el("h2", "", `Check-In Review: ${rev.skillId} (Seed ${rev.seed})`));
      const controls = el("div", "row-wrap");
      const penToggle = el("button", "btn btn-secondary btn-sm", "Call Pen: ON");
      penToggle.type = "button";
      const clearPen = el("button", "btn btn-ghost btn-sm", "Clear Ink");
      clearPen.type = "button";
      const closeBtn = el("button", "btn btn-primary btn-sm", "Close Review");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", () => overlay.remove());
      controls.appendChild(penToggle);
      controls.appendChild(clearPen);
      controls.appendChild(closeBtn);
      top.appendChild(controls);
      overlay.appendChild(top);

      if (rev.note) {
        const nBox = el("div", "alert alert-info");
        nBox.textContent = "Pinned Note: " + rev.note;
        overlay.appendChild(nBox);
      }

      const stage = el("div", "callpen-stage stack-sm");
      const pDiv = el("div", "problem-prompt");
      renderRich(pDiv, prob.promptText || "");
      stage.appendChild(pDiv);
      if (prob.promptLatex) {
        const lx = el("div", "problem-latex");
        renderMath(lx, prob.promptLatex, true);
        stage.appendChild(lx);
      }
      if (prob.svgData && Widgets) {
        const vis = el("div", "");
        Widgets.renderVisual(prob.svgData, vis);
        stage.appendChild(vis);
      }

      const canvas = el("canvas", "callpen-canvas active");
      stage.appendChild(canvas);
      overlay.appendChild(stage);
      document.body.appendChild(overlay);

      // Initialize transparent ink canvas
      let penActive = true;
      let drawing = false;
      function resizeCanvas() {
        canvas.width = stage.clientWidth;
        canvas.height = stage.clientHeight;
      }
      resizeCanvas();
      const ctx = canvas.getContext("2d");
      canvas.addEventListener("pointerdown", (e) => {
        if (!penActive) return;
        drawing = true;
        ctx.beginPath();
        ctx.strokeStyle = "#be123c";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        const r = canvas.getBoundingClientRect();
        ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!drawing || !penActive) return;
        const r = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
        ctx.stroke();
      });
      window.addEventListener("pointerup", () => { drawing = false; });

      penToggle.addEventListener("click", () => {
        penActive = !penActive;
        canvas.classList.toggle("active", penActive);
        penToggle.textContent = penActive ? "Call Pen: ON" : "Call Pen: OFF";
      });
      clearPen.addEventListener("click", () => ctx.clearRect(0, 0, canvas.width, canvas.height));
    }

    // -----------------------------------------------------------------------
    // Auth Gate & Main Workspace Rendering
    // -----------------------------------------------------------------------

    function renderAuthGate(turnstileSiteKey) {
      closeCalcDrawer();
      container.textContent = "";
      const topbar = el("header", "topbar no-print");
      const inner = el("div", "topbar-inner");
      const brand = el("div", "brand-cluster");
      const mark = el("span", "brand-mark");
      mark.setAttribute("aria-hidden", "true");
      brand.appendChild(mark);
      const tw = el("div", "");
      tw.appendChild(el("div", "brand-title", CourseConfig.title || "Course"));
      tw.appendChild(el("div", "brand-sub", SiteConfig.siteName || "Vebert Does Math"));
      brand.appendChild(tw);
      inner.appendChild(brand);
      if (SiteConfig.homeUrl) {
        const back = el("a", "btn btn-ghost btn-sm", "← Course Hub");
        back.href = SiteConfig.homeUrl + (SiteConfig.homeUrl.includes("?") ? "&" : "?") + "catalog=1";
        inner.appendChild(back);
      }
      topbar.appendChild(inner);
      container.appendChild(topbar);

      const gate = el("main", "auth-gate");
      const card = el("div", "card auth-card stack-md");
      card.appendChild(el("div", "eyebrow", SiteConfig.siteName || "Vebert Does Math"));
      card.appendChild(el("h1", "auth-heading", "Welcome back"));
      card.appendChild(el("p", "muted", `Sign in using your Practice Site email or username to open ${CourseConfig.title || "this course"}.`));

      const form = el("form", "stack-sm");
      const idIn = el("input", ""); idIn.type = "text"; idIn.placeholder = "Email address (or existing username)"; idIn.required = true;
      const pwIn = el("input", ""); pwIn.type = "password"; pwIn.placeholder = "Password"; pwIn.required = true;
      const remLabel = el("label", "checkbox-row");
      const remCb = el("input", ""); remCb.type = "checkbox"; remCb.checked = false;
      remLabel.appendChild(remCb);
      remLabel.appendChild(el("span", "", "Remember me for 7 days"));
      const remHint = el("p", "muted", "On shared computers, leave this unchecked. Standard sign-in lasts 24 hours.");
      remHint.style.fontSize = "0.84rem";
      remHint.style.margin = "0";
      const tsSlot = el("div", "hidden");
      const err = el("div", "alert alert-error hidden");
      const sub = el("button", "btn btn-primary", "Sign in");
      sub.type = "submit";

      form.appendChild(idIn);
      form.appendChild(pwIn);
      form.appendChild(remLabel);
      form.appendChild(remHint);
      form.appendChild(tsSlot);
      form.appendChild(err);
      form.appendChild(sub);

      const tsHandle = (turnstileSiteKey && Sync.mountTurnstile)
        ? Sync.mountTurnstile(tsSlot, turnstileSiteKey)
        : { reset() {}, getToken() { return ""; } };

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        err.classList.add("hidden");
        const turnstileToken = tsHandle.getToken();
        if (turnstileSiteKey && !turnstileToken) {
          err.textContent = "Please complete the verification check before signing in.";
          err.classList.remove("hidden");
          return;
        }
        sub.disabled = true;
        Sync.login({ identifier: idIn.value.trim(), password: pwIn.value, rememberMe: remCb.checked, turnstileToken }).then((res) => {
          sub.disabled = false;
          if (res.authenticated && res.user) {
            bootWorkspace();
          } else {
            tsHandle.reset();
            err.textContent = res.error || "Sign-in failed.";
            if (res.mustChangePassword && res.changePasswordUrl) {
              const a = el("a", "", " Change password →");
              a.href = res.changePasswordUrl;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              err.appendChild(a);
            }
            err.classList.remove("hidden");
          }
        }).catch(() => {
          sub.disabled = false;
          err.textContent = "Network error. Please check your connection and try again.";
          err.classList.remove("hidden");
        });
      });

      card.appendChild(form);
      if (SiteConfig.authMode === "optional_guest") {
        const gBtn = el("button", "btn btn-ghost btn-block", "Continue in Local Preview");
        gBtn.type = "button";
        gBtn.addEventListener("click", () => { Sync.setGuestMode(true); bootWorkspace(); });
        card.appendChild(gBtn);
      }
      gate.appendChild(card);
      container.appendChild(gate);
    }

    let mobileCurriculumOpen = false;
    let accountMenuCloseBound = false;
    let userInteracted = false;
    let assessmentActive = false;

    function resolveRootHref(file) {
      const base = (SiteConfig && SiteConfig.homeUrl) ? SiteConfig.homeUrl.replace(/\/+$/, "") : "";
      return `${base}/${file}`;
    }

    function syncHashRoute() {
      if (typeof window === "undefined" || !window.history) return;
      const hash = `#tab=${encodeURIComponent(activeTab)}&skill=${encodeURIComponent(activeSkillId || "")}`;
      if (window.location.hash !== hash) {
        try {
          if (typeof window.history.pushState === "function") window.history.pushState(null, "", hash);
          else if (typeof window.history.replaceState === "function") window.history.replaceState(null, "", hash);
        } catch {}
      }
    }

    function readHashRoute() {
      if (typeof window === "undefined") return;
      const raw = String(window.location.hash || "").replace(/^#/, "");
      if (!raw) return;
      const params = new URLSearchParams(raw);
      const t = params.get("tab");
      const s = params.get("skill");
      if (t && ["today", "lesson", "practice", "assessments", "print", "mentor"].includes(t)) {
        activeTab = t;
      }
      if (s && skillIndex.has(s)) {
        activeSkillId = s;
      }
    }

    function bindAccountMenuDismiss() {
      if (accountMenuCloseBound || typeof document === "undefined") return;
      accountMenuCloseBound = true;
      function closeOutside(e) {
        document.querySelectorAll(".workspace-account-menu[open]").forEach((menu) => {
          if (!menu.contains(e.target)) menu.open = false;
        });
      }
      document.addEventListener("pointerdown", closeOutside, true);
      document.addEventListener("click", closeOutside, true);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          const menu = document.querySelector(".workspace-account-menu[open]");
          if (menu) {
            menu.open = false;
            const sum = menu.querySelector("summary");
            if (sum) sum.focus();
          }
        }
      }, true);
      window.addEventListener("pagehide", () => {
        document.querySelectorAll(".workspace-account-menu[open]").forEach((m) => { m.open = false; });
      });
    }

    function updateSyncBanner(bannerEl) {
      if (!bannerEl || !Sync || typeof Sync.getSyncStatus !== "function") return;
      const st = Sync.getSyncStatus();
      bannerEl.textContent = "";
      if (st === "offline" || st === "error") {
        bannerEl.classList.remove("hidden");
        const msg = st === "offline"
          ? "Offline mode — your work is saved on this device and will sync automatically when you reconnect."
          : "Cloud sync paused — your work is saved locally. Tap Retry to sync now.";
        bannerEl.appendChild(el("span", "", msg));
        const retryBtn = el("button", "btn btn-secondary btn-sm", "Retry sync");
        retryBtn.type = "button";
        retryBtn.addEventListener("click", () => {
          retryBtn.disabled = true;
          Sync.syncNow(courseId, CourseConfig).then((res) => {
            if (res && res.state) state = res.state;
            if (res && res.meta) meta = res.meta;
            updateSyncBanner(bannerEl);
          }).catch(() => {
            updateSyncBanner(bannerEl);
          });
        });
        bannerEl.appendChild(retryBtn);
      } else {
        bannerEl.classList.add("hidden");
      }
    }

    function renderWorkspace() {
      bindAccountMenuDismiss();
      container.textContent = "";
      const user = Sync.getUser();

      // Practice-Aligned Two-Row Topbar
      const topbar = el("header", "topbar no-print");
      const inner = el("div", "topbar-inner");
      const brand = el("div", "brand-cluster");
      const mark = el("span", "brand-mark");
      mark.setAttribute("aria-hidden", "true");
      brand.appendChild(mark);
      const titleWrap = el("div", "");
      titleWrap.appendChild(el("div", "brand-title", CourseConfig.title || "Course"));
      titleWrap.appendChild(el("div", "brand-sub", SiteConfig.siteName || "Vebert Does Math"));
      brand.appendChild(titleWrap);

      const acct = el("div", "account-cluster");
      if (SiteConfig.practiceSiteUrl) {
        const pLink = el("a", "btn btn-ghost btn-sm", "Practice Site ↗");
        pLink.href = SiteConfig.practiceSiteUrl;
        pLink.target = "_blank";
        pLink.rel = "noopener noreferrer";
        acct.appendChild(pLink);
      }

      // Single Practice-aligned Account Dropdown Menu (replaces scattered topbar controls)
      const menu = el("details", "workspace-account-menu");
      const summary = el("summary", "", user ? (user.displayName || user.username || "Account") : "Menu");
      menu.appendChild(summary);
      const panel = el("div", "workspace-account-panel");

      if (user) {
        const head = el("div", "workspace-account-header");
        head.appendChild(el("strong", "", user.displayName || user.username));
        if (Sync.isStaff()) {
          head.appendChild(el("span", "pill pill-indigo", user.role === "admin" ? "Admin" : (SiteConfig.mentorLabel || "Tutor")));
        }
        panel.appendChild(head);
      }

      if (SiteConfig.homeUrl) {
        const home = el("a", "account-panel-item", "Switch Course");
        home.href = SiteConfig.homeUrl + (SiteConfig.homeUrl.includes("?") ? "&" : "?") + "catalog=1";
        panel.appendChild(home);
      }

      if (user && Sync.isStaff()) {
        const studentsLink = el("a", "account-panel-item", "Students");
        studentsLink.href = resolveRootHref("students.html");
        panel.appendChild(studentsLink);
      }
      if (user && Sync.isAdmin && Sync.isAdmin()) {
        const adminLink = el("a", "account-panel-item", "Cloudflare Usage");
        adminLink.href = resolveRootHref("admin.html");
        panel.appendChild(adminLink);
      }

      const themeBtn = el("button", "account-panel-item", Sync.getTheme() === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
      themeBtn.type = "button";
      themeBtn.addEventListener("click", () => {
        Sync.setTheme(Sync.getTheme() === "dark" ? "light" : "dark");
        themeBtn.textContent = Sync.getTheme() === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
        menu.open = false;
      });
      panel.appendChild(themeBtn);

      if (user && SiteConfig.practiceSiteUrl) {
        const settingsLink = el("a", "account-panel-item", "Account settings ↗");
        settingsLink.href = SiteConfig.practiceSiteUrl.replace(/\/+$/, "") + "/change-password";
        settingsLink.target = "_blank";
        settingsLink.rel = "noopener noreferrer";
        panel.appendChild(settingsLink);
      }

      if (user) {
        panel.appendChild(el("div", "account-panel-divider"));
        const outBtn = el("button", "account-panel-item", "Sign out");
        outBtn.type = "button";
        outBtn.addEventListener("click", () => {
          menu.open = false;
          if (unbindAutoSync) unbindAutoSync();
          Sync.logout().finally(() => renderAuthGate(null));
        });
        panel.appendChild(outBtn);
      }

      menu.appendChild(panel);
      acct.appendChild(menu);

      inner.appendChild(brand);
      inner.appendChild(acct);
      topbar.appendChild(inner);

      // Row 2 inside Topbar: Workspace Section Tabs (matches Practice Site `.tabs` / `.staff-nav`)
      const navBar = el("nav", "topbar-nav no-print");
      navBar.setAttribute("aria-label", "Course sections");
      const navInner = el("div", "topbar-nav-inner");
      const tabDefs = [
        ["today", "Today's Session"],
        ["lesson", "Lesson"],
        ["practice", "Practice"],
        ["assessments", "Assessments"],
        ["print", "Print Packets"]
      ];
      if (Sync.isStaff()) {
        tabDefs.push(["mentor", `${SiteConfig.mentorLabel || "Tutor"} View`]);
      }
      tabDefs.forEach(([id, label]) => {
        const b = el("button", "topbar-nav-link" + (activeTab === id ? " active" : ""), label);
        b.type = "button";
        if (activeTab === id) b.setAttribute("aria-current", "page");
        b.addEventListener("click", () => {
          if (assessmentActive && typeof window !== "undefined") {
            if (!window.confirm("Leave your active assessment? Unsubmitted answers will be lost.")) return;
            assessmentActive = false;
          }
          userInteracted = true;
          activeTab = id;
          syncHashRoute();
          renderWorkspace();
        });
        navInner.appendChild(b);
      });
      navBar.appendChild(navInner);
      topbar.appendChild(navBar);
      container.appendChild(topbar);

      // Quiet Cloud Sync Status Banner (only visible when offline or sync error)
      const syncBanner = el("div", "cloud-sync-banner hidden no-print");
      syncBanner.id = "cloud-sync-status";
      syncBanner.setAttribute("aria-live", "polite");
      updateSyncBanner(syncBanner);
      container.appendChild(syncBanner);

      // Shell: Mobile Curriculum Toggle + Sidebar + Main
      const shell = el("div", "desk-shell");
      const activeSk = skillIndex.get(activeSkillId);
      const mobToggle = el(
        "button",
        "mobile-curriculum-toggle no-print",
        `Units & Skills · ${activeSk ? `${activeSk.id}: ${activeSk.title}` : "Browse"}`
      );
      mobToggle.type = "button";
      mobToggle.setAttribute("aria-expanded", String(mobileCurriculumOpen));
      const mobCaret = el("span", "", mobileCurriculumOpen ? "▴" : "▾");
      mobToggle.appendChild(mobCaret);

      const sidebar = el("aside", "card desk-sidebar no-print" + (mobileCurriculumOpen ? "" : " mobile-collapsed"));
      mobToggle.addEventListener("click", () => {
        mobileCurriculumOpen = !mobileCurriculumOpen;
        sidebar.classList.toggle("mobile-collapsed", !mobileCurriculumOpen);
        mobToggle.setAttribute("aria-expanded", String(mobileCurriculumOpen));
        mobCaret.textContent = mobileCurriculumOpen ? "▴" : "▾";
      });

      (CourseConfig.units || []).forEach((u) => {
        const det = el("details", "unit-accordion");
        det.open = u.id === meta.currentUnit || (u.skills || []).some((s) => s.id === activeSkillId);
        det.appendChild(el("summary", "", `${u.id}: ${u.title}`));
        (u.skills || []).forEach((sk) => {
          const st = state.skills[sk.id] ? state.skills[sk.id].status || 0 : 0;
          const b = el("button", "skill-nav-item" + (sk.id === activeSkillId ? " active" : ""));
          b.type = "button";
          b.appendChild(el("span", "", `${sk.id} ${sk.title}`));
          b.appendChild(el("span", `status-dot s${st}`));
          b.addEventListener("click", () => {
            if (assessmentActive && typeof window !== "undefined") {
              if (!window.confirm("Leave your active assessment? Unsubmitted answers will be lost.")) return;
              assessmentActive = false;
            }
            userInteracted = true;
            activeSkillId = sk.id;
            meta.currentUnit = u.id;
            mobileCurriculumOpen = false;
            persistLocal();
            if (activeTab !== "lesson" && activeTab !== "practice") activeTab = "lesson";
            syncHashRoute();
            renderWorkspace();
          });
          det.appendChild(b);
        });
        sidebar.appendChild(det);
      });

      const rightCol = el("main", "stack-md");
      const contentHost = el("div", "stack-md");
      rightCol.appendChild(contentHost);

      if (activeTab === "today") renderTodayTab(contentHost);
      else if (activeTab === "lesson") renderLessonTab(contentHost);
      else if (activeTab === "practice") renderPracticeTab(contentHost);
      else if (activeTab === "assessments") renderAssessmentsTab(contentHost);
      else if (activeTab === "print") renderPrintTab(contentHost);
      else if (activeTab === "mentor") renderMentorTab(contentHost);

      shell.appendChild(mobToggle);
      shell.appendChild(sidebar);
      shell.appendChild(rightCol);
      container.appendChild(shell);
    }

    function bootWorkspace() {
      if (Sync && typeof Sync.registerCourse === "function") {
        Sync.registerCourse(CourseConfig);
      }
      if (Sync && typeof Sync.setLastCourse === "function") {
        Sync.setLastCourse(courseId);
      }
      state = Sync.loadState(courseId);
      meta = Sync.loadMeta(courseId, CourseConfig);
      readHashRoute();
      if (typeof window !== "undefined") {
        window.addEventListener("hashchange", () => {
          if (assessmentActive) return;
          readHashRoute();
          renderWorkspace();
          window.scrollTo({ top: 0 });
        });
      }
      renderWorkspace();
      maybeOpenReviewOverlay();
      if (Sync.isAuthenticated()) {
        Sync.syncNow(courseId, CourseConfig).then((res) => {
          if (res && res.ok) {
            state = res.state;
            meta = res.meta;
            // Only re-render full workspace if user hasn't started working yet
            if (!userInteracted && !assessmentActive) {
              renderWorkspace();
            } else {
              updateSyncBanner(document.getElementById("cloud-sync-status"));
            }
          } else {
            updateSyncBanner(document.getElementById("cloud-sync-status"));
          }
        }).catch(() => {
          updateSyncBanner(document.getElementById("cloud-sync-status"));
        });
        if (unbindAutoSync) unbindAutoSync();
        unbindAutoSync = Sync.bindAutoSync(courseId, CourseConfig, (res) => {
          if (res && res.state) state = res.state;
          if (res && res.meta) meta = res.meta;
          updateSyncBanner(document.getElementById("cloud-sync-status"));
        });
      }
    }

    registerSwUpdater();
    container.textContent = "";
    const loadingBox = el("main", "auth-gate");
    loadingBox.appendChild(el("div", "card auth-card muted", "Loading your workspace…"));
    container.appendChild(loadingBox);

    Sync.initSession().then((session) => {
      if (session && session.authenticated && session.user) {
        bootWorkspace();
      } else if (SiteConfig.authMode === "optional_guest" && Sync.isGuestMode()) {
        bootWorkspace();
      } else {
        renderAuthGate(session ? session.turnstileSiteKey : null);
      }
    }).catch(() => {
      renderAuthGate(null);
    });
  }

  const StudyDesk = { init: initStudyDesk, evalScientificExpr };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = StudyDesk;
  }
  if (root) {
    root.StudyDesk = StudyDesk;
    if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", () => {
        if (root.CourseConfig && document.getElementById("study-desk-app")) {
          initStudyDesk(document.getElementById("study-desk-app"));
        }
      });
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
