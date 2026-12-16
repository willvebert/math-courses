/**
 * Vebert Does Math — Mobile Fluency PWA (`core/drill-app.js`)
 * Version: 1.3.1
 *
 * STRICT MOBILE NO-CALCULATOR RULE:
 *   Mounts ZERO calculator drawers (no Desmos iframe, no scientific calculator).
 *   Always invokes `Engine.generate(..., { surface: "mobile" })`.
 *
 * Features:
 * - Practice-aligned Sign-In card & account-scoped storage
 * - 360px-480px portrait `100dvh` layout
 * - 70/30 cumulative Leitner queue with blind `Mixed Review` pills
 * - 60s Sprint with `Current Unit | Cumulative Spiral` toggle & "Hide Timer"
 * - 4x4 "math" keypad + 4-button course/skill `keypadRow` with smart "()"
 * - Collapsible `<details>` stimulus & non-sprint `<details class="mobile-word-breakdown">` helper
 * - Live KaTeX preview (`mhchem`), dynamic choice/strategy + strikethrough
 * - Pin + quick-tap chips, offline D1 queue flush-before-pull on reconnect, SW update toast
 */
(function (root) {
  "use strict";

  const MATH_KEYPAD = [
    "7", "8", "9", "⌫",
    "4", "5", "6", "/",
    "1", "2", "3", "-",
    "0", ".", "()", "✓"
  ];

  const PIN_CHIPS = ["Sign mistake", "Setup unclear", "Review on call"];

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

  // Smart "()" token insertion
  function insertSmartParens(str) {
    const openCount = (str.match(/\(/g) || []).length;
    const closeCount = (str.match(/\)/g) || []).length;
    if (openCount > closeCount && str.length > 0 && !/[+\-*/^(,]$/.test(str)) {
      return str + ")";
    }
    return str + "(";
  }

  function initDrillApp(mountRoot) {
    const SiteConfig = root.SiteConfig || {};
    const CourseConfig = root.CourseConfig || {};
    const Engine = root.Engine;
    const Sync = root.Sync;
    const Spiral = root.Spiral;
    const Widgets = root.Widgets;

    const courseId = CourseConfig.id || "course";
    const container = mountRoot || document.getElementById("drill-app") || document.body;

    let state = Sync.defaultState();
    let meta = Sync.defaultMeta(CourseConfig);
    let mode = "leitner"; // leitner | sprint
    let sprintScope = "spiral"; // current | spiral
    let hideTimer = false;
    let sprintRemaining = 60;
    let sprintTimerId = null;
    let sprintScore = 0;
    let sprintReps = 0;
    let drillSetReps = 0;
    let drillSetCorrect = 0;
    let drillStartMs = Date.now();
    let currentProblem = null;
    let currentIsSpiral = false;
    let blindRevealed = false;
    let rawAnswer = "";
    let selectedChoice = null;
    let eliminatedChoices = new Set();
    let unbindAutoSync = null;

    const allSkills = [];
    const skillMap = new Map();
    (CourseConfig.units || []).forEach((u, uIdx) => {
      (u.skills || []).forEach((sk) => {
        const entry = { ...sk, unitId: u.id, unitIndex: uIdx };
        allSkills.push(entry);
        skillMap.set(sk.id, entry);
      });
    });

    function registerSwUpdater() {
      if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
      navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).then((reg) => {
        function showToast(worker) {
          if (!worker) return;
          const existing = document.getElementById("sw-update-toast");
          if (existing) existing.remove();
          const toast = el("div", "sw-update-toast");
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
            if (nw.state === "installed" && navigator.serviceWorker.controller) showToast(nw);
          });
        });
      }).catch(() => {});
    }

    function pickNextSkill() {
      const spiralCfg = Spiral.getConfig(CourseConfig);
      const curUnit = meta.currentUnit || (CourseConfig.units && CourseConfig.units[0] ? CourseConfig.units[0].id : "");
      const currentUnitSkills = allSkills.filter((s) => s.unitId === curUnit);
      const isPaper = meta && meta.testFormat === "paper";
      const allowSkill = (skId) => {
        if (!isPaper) return true;
        const info = skillMap.get(skId);
        return !info || info.actCategory !== "DESMOS";
      };

      const priorDue = Spiral.selectDueSkills(state, CourseConfig, {
        limit: 12,
        excludeUnit: curUnit
      }).filter((d) => allowSkill(d.skillId));

      const useCumulative = mode === "sprint"
        ? (sprintScope === "spiral" && priorDue.length > 0)
        : (spiralCfg.enabled && priorDue.length > 0);

      // 70% due prior-unit / 30% current-unit deterministic alternating ratio
      if (useCumulative) {
        const ratio = spiralCfg.mobileSpiralRatio || 0.70;
        const slot = (drillSetReps + sprintReps) % 10;
        const pickSpiral = slot < Math.round(ratio * 10);
        if (pickSpiral && priorDue.length > 0) {
          return { skillId: priorDue[(drillSetReps + sprintReps) % priorDue.length].skillId, isSpiral: true };
        }
      }

      const filteredUnit = currentUnitSkills.filter((s) => allowSkill(s.id));
      const filteredAll = allSkills.filter((s) => allowSkill(s.id));
      const pool = filteredUnit.length > 0 ? filteredUnit : (filteredAll.length > 0 ? filteredAll : allSkills);
      if (pool.length === 0) return null;
      const pick = pool[(drillSetReps + sprintReps) % pool.length];
      return { skillId: pick.id, isSpiral: false };
    }

    let submitting = false;
    let nextProblemTimerId = null;
    const recentMobileSigs = [];

    function clearNextProblemTimer() {
      if (nextProblemTimerId !== null) {
        window.clearTimeout(nextProblemTimerId);
        nextProblemTimerId = null;
      }
    }

    function loadNextProblem() {
      clearNextProblemTimer();
      submitting = false;
      rawAnswer = "";
      selectedChoice = null;
      eliminatedChoices = new Set();
      blindRevealed = false;

      const picked = pickNextSkill();
      if (!picked || !Engine) return;
      currentIsSpiral = picked.isSpiral;
      const baseSeedStr = `${courseId}:mobile:${Date.now()}:${drillSetReps + sprintReps}`;
      let chosen = null;
      for (let attempt = 0; attempt < 10; attempt++) {
        const seed = Sync.hashSeed(attempt === 0 ? baseSeedStr : `${baseSeedStr}:dedup:${attempt}`);
        const cand = Engine.generate(picked.skillId, seed, { surface: "mobile" });
        const sig = `${cand.promptText || ""}||${cand.promptLatex || ""}`;
        chosen = cand;
        if (!recentMobileSigs.includes(sig)) {
          recentMobileSigs.push(sig);
          if (recentMobileSigs.length > 8) recentMobileSigs.shift();
          break;
        }
      }
      currentProblem = chosen;
      renderDrillShell();
    }

    function ensureSkill(skillId) {
      if (!state.skills[skillId]) {
        state.skills[skillId] = { status: 0, reps: 0, correct: 0, streak: 0, bestStreak: 0, leitnerBox: 0, lastSeen: 0, lessonDone: false, misconceptions: {} };
      }
      return state.skills[skillId];
    }

    function startSprint() {
      stopSprint();
      mode = "sprint";
      sprintRemaining = 60;
      sprintScore = 0;
      sprintReps = 0;
      drillStartMs = Date.now();
      loadNextProblem();
      sprintTimerId = window.setInterval(() => {
        sprintRemaining--;
        const tEl = document.getElementById("drill-timer-pill");
        if (tEl && !hideTimer) tEl.textContent = `${sprintRemaining}s`;
        if (sprintRemaining <= 0) {
          finishSprint();
        }
      }, 1000);
    }

    function stopSprint() {
      if (sprintTimerId !== null) {
        window.clearInterval(sprintTimerId);
        sprintTimerId = null;
      }
    }

    function finishSprint() {
      stopSprint();
      clearNextProblemTimer();
      submitting = true;
      const day = new Date().toISOString().slice(0, 10);
      if (!state.dailyLog[day]) state.dailyLog[day] = { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
      state.dailyLog[day].sprints += 1;
      Sync.saveState(courseId, state);
      Sync.enqueue(courseId, {
        device: "Phone",
        eventType: "Drill",
        subSkill: sprintScope === "spiral" ? "CUMULATIVE-SPIRAL" : (meta.currentUnit || "CURRENT"),
        reps: sprintReps,
        accuracy: sprintReps > 0 ? sprintScore / sprintReps : null,
        elapsedMs: Date.now() - drillStartMs,
        meta: { mode: "sprint", scope: sprintScope, score: sprintScore }
      });
      mode = "leitner";
      renderSprintSummary();
    }

    function renderSprintSummary() {
      container.textContent = "";
      const shell = el("div", "drill-shell");
      const main = el("main", "drill-main");
      const card = el("div", "card stack-md");
      card.appendChild(el("h2", "", "60s Sprint Complete!"));
      card.appendChild(el("p", "", `Score: ${sprintScore} / ${sprintReps} correct`));
      const again = el("button", "btn btn-primary btn-block", "Back to Leitner Drill");
      again.type = "button";
      again.addEventListener("click", () => { mode = "leitner"; loadNextProblem(); });
      card.appendChild(again);
      main.appendChild(card);
      shell.appendChild(main);
      container.appendChild(shell);
    }

    function submitAnswer(feedbackEl) {
      if (!currentProblem || !Engine || submitting) return;
      const isChoiceMode = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
      const input = isChoiceMode ? selectedChoice : rawAnswer;
      const res = Engine.grade(currentProblem, input);
      feedbackEl.classList.remove("hidden", "alert-success", "alert-error", "alert-warn");

      if (res.status === "invalid" || res.status === "needs_format") {
        feedbackEl.classList.add("alert-warn");
        renderRich(feedbackEl, res.feedback || res.message || "Check your input format.");
        return;
      }

      submitting = true;
      blindRevealed = true;
      const badgeEl = document.getElementById("drill-skill-badge");
      if (badgeEl && currentProblem.skillId) {
        badgeEl.textContent = currentProblem.skillId;
      }

      const sk = ensureSkill(currentProblem.skillId);
      sk.reps += 1;
      sk.lastSeen = Date.now();

      const day = new Date().toISOString().slice(0, 10);
      if (!state.dailyLog[day]) state.dailyLog[day] = { reps: 0, correct: 0, minutes: 0, lessons: 0, sprints: 0 };
      state.dailyLog[day].reps += 1;

      if (res.status === "correct") {
        sk.correct += 1;
        sk.streak += 1;
        sk.bestStreak = Math.max(sk.bestStreak || 0, sk.streak);
        sk.leitnerBox = Math.min(3, (sk.leitnerBox || 0) + 1);
        if (sk.streak >= 4 || (sk.leitnerBox >= 3 && sk.correct >= 3)) {
          sk.status = 3;
        } else if ((sk.status || 0) < 2) {
          sk.status = 2;
        }
        state.dailyLog[day].correct += 1;
        if (mode === "sprint") { sprintScore++; sprintReps++; }
        else { drillSetCorrect++; drillSetReps++; }
        feedbackEl.classList.add("alert-success");
        renderRich(feedbackEl, `Correct! (${currentProblem.skillId})`);
      } else {
        sk.streak = 0;
        sk.leitnerBox = Math.max(0, (sk.leitnerBox || 0) - 1);
        if ((sk.status || 0) === 0) sk.status = 1;
        if (res.misconceptionTag) {
          sk.misconceptions[res.misconceptionTag] = (sk.misconceptions[res.misconceptionTag] || 0) + 1;
        }
        if (mode === "sprint") sprintReps++;
        else drillSetReps++;
        feedbackEl.classList.add("alert-error");
        renderRich(feedbackEl, (res.feedback || res.message || "Try the next one!") + ` [${currentProblem.skillId}]`);
      }

      Sync.saveState(courseId, state);

      // Telemetry Trigger #3: Drill (every 10 reps in Leitner drill set)
      if (mode === "leitner" && drillSetReps > 0 && drillSetReps % 10 === 0) {
        Sync.enqueue(courseId, {
          device: "Phone",
          eventType: "Drill",
          subSkill: currentProblem.skillId,
          reps: 10,
          accuracy: drillSetCorrect / 10,
          elapsedMs: Date.now() - drillStartMs,
          meta: { mode: "leitner_70_30" }
        });
        drillSetCorrect = 0;
        drillStartMs = Date.now();
      }

      clearNextProblemTimer();
      if (mode === "sprint" || res.status === "correct") {
        nextProblemTimerId = window.setTimeout(() => loadNextProblem(), mode === "sprint" ? 280 : 650);
      } else {
        // In Leitner mode on a miss, pause so the student can read misconception feedback or tap Pin
        const nextBtn = el("button", "btn btn-primary btn-sm", "Next Problem →");
        nextBtn.type = "button";
        nextBtn.style.marginTop = "0.5rem";
        nextBtn.addEventListener("click", () => loadNextProblem());
        feedbackEl.appendChild(document.createElement("br"));
        feedbackEl.appendChild(nextBtn);
      }
    }

    function renderMobileWordBreakdown(scaffold) {
      const det = el("details", "mobile-word-breakdown");
      det.appendChild(el("summary", "", "Break It Down"));
      const body = el("div", "stack-xs");
      body.style.marginTop = "0.45rem";
      if (scaffold.targetQuantity) {
        const t = el("div", "");
        renderRich(t, "Target: " + scaffold.targetQuantity);
        body.appendChild(t);
      }
      if (Array.isArray(scaffold.cluePhrases) && scaffold.cluePhrases.length > 0) {
        scaffold.cluePhrases.forEach((c) => {
          const row = el("div", "");
          renderRich(row, `• ${c.role}: "${c.text}"`);
          body.appendChild(row);
        });
      }
      if (scaffold.concreteCheck && scaffold.concreteCheck.prompt) {
        const cc = el("div", "muted");
        renderRich(cc, scaffold.concreteCheck.prompt);
        body.appendChild(cc);
      }
      det.appendChild(body);
      return det;
    }

    function renderDrillShell() {
      container.textContent = "";
      const shell = el("div", "drill-shell");
      const spiralCfg = Spiral.getConfig(CourseConfig);

      // Header
      const header = el("header", "drill-header");
      const title = el("strong", "", CourseConfig.title || "Drills");
      const right = el("div", "row-wrap");

      if (mode === "sprint") {
        const tPill = el("span", "pill pill-amber", hideTimer ? "Timer Hidden" : `${sprintRemaining}s`);
        tPill.id = "drill-timer-pill";
        right.appendChild(tPill);
        const stopBtn = el("button", "btn btn-ghost btn-sm", "End");
        stopBtn.type = "button";
        stopBtn.addEventListener("click", finishSprint);
        right.appendChild(stopBtn);
      } else {
        const sprintBtn = el("button", "btn btn-secondary btn-sm", "60s Sprint");
        sprintBtn.type = "button";
        sprintBtn.addEventListener("click", startSprint);
        right.appendChild(sprintBtn);
      }

      const themeBtn = el("button", "btn btn-ghost btn-sm", document.documentElement.getAttribute("data-theme") === "dark" ? "Light" : "Dark");
      themeBtn.type = "button";
      themeBtn.setAttribute("aria-label", "Toggle color theme");
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = cur === "dark" ? "light" : "dark";
        if (Sync && typeof Sync.setTheme === "function") Sync.setTheme(next);
        else document.documentElement.setAttribute("data-theme", next);
        themeBtn.textContent = next === "dark" ? "Light" : "Dark";
      });
      right.appendChild(themeBtn);

      const deskLink = el("a", "btn btn-ghost btn-sm", "← Desk");
      deskLink.href = "./";
      right.appendChild(deskLink);
      header.appendChild(title);
      header.appendChild(right);
      shell.appendChild(header);

      // Control strip: Unit selector in Leitner mode; Sprint scope + Hide Timer in Sprint mode
      const controlStrip = el("div", "row-between");
      controlStrip.style.padding = "0.4rem 0.85rem";
      controlStrip.style.borderBottom = "1px solid var(--border-subtle)";
      if (mode === "sprint") {
        const scopeRow = el("div", "row-wrap");
        const bCur = el("button", "btn btn-sm " + (sprintScope === "current" ? "btn-primary" : "btn-ghost"), "Current Unit");
        bCur.type = "button";
        bCur.addEventListener("click", () => { sprintScope = "current"; renderDrillShell(); });
        const bSpi = el("button", "btn btn-sm " + (sprintScope === "spiral" ? "btn-primary" : "btn-ghost"), "Cumulative Spiral");
        bSpi.type = "button";
        bSpi.addEventListener("click", () => { sprintScope = "spiral"; renderDrillShell(); });
        scopeRow.appendChild(bCur);
        scopeRow.appendChild(bSpi);

        const hideLbl = el("label", "checkbox-row");
        const hideCb = el("input", ""); hideCb.type = "checkbox"; hideCb.checked = hideTimer;
        hideCb.addEventListener("change", () => { hideTimer = hideCb.checked; renderDrillShell(); });
        hideLbl.appendChild(hideCb);
        hideLbl.appendChild(el("span", "", "Hide Timer"));

        controlStrip.appendChild(scopeRow);
        controlStrip.appendChild(hideLbl);
      } else {
        const unitSel = el("select", "input-sm");
        unitSel.setAttribute("aria-label", "Select active unit");
        (CourseConfig.units || []).forEach((u) => {
          const o = el("option", "", `${u.id}: ${u.title}`);
          o.value = u.id;
          if (meta && meta.currentUnit === u.id) o.selected = true;
          unitSel.appendChild(o);
        });
        unitSel.addEventListener("change", () => {
          if (meta) {
            meta.currentUnit = unitSel.value;
            Sync.saveMeta(courseId, meta);
            loadNextProblem();
          }
        });
        controlStrip.appendChild(unitSel);
      }
      shell.appendChild(controlStrip);

      // Main problem area
      const main = el("main", "drill-main");
      if (!currentProblem) {
        main.appendChild(el("p", "muted", "No skills configured for this course."));
        shell.appendChild(main);
        container.appendChild(shell);
        return;
      }

      // Badge row: blind Mixed Review pill vs skill pill
      const badgeRow = el("div", "row-between");
      const showBlind = currentIsSpiral && spiralCfg.blindBadge && !blindRevealed;
      const skillBadge = el("span", showBlind ? "pill pill-spiral" : "pill pill-teal", showBlind ? "Mixed Review" : currentProblem.skillId);
      skillBadge.id = "drill-skill-badge";
      badgeRow.appendChild(skillBadge);

      // Pin button + quick-tap chips
      const pinDetails = el("details", "");
      pinDetails.appendChild(el("summary", "btn btn-ghost btn-sm", "Pin"));
      const chipWrap = el("div", "row-wrap");
      chipWrap.style.marginTop = "0.35rem";
      PIN_CHIPS.forEach((chip) => {
        const cb = el("button", "btn btn-amber btn-sm", chip);
        cb.type = "button";
        cb.addEventListener("click", () => {
          const isCh = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
          const ansVal = isCh ? String(selectedChoice || "") : rawAnswer;
          const link = Sync.buildReviewLink({
            skillId: currentProblem.skillId,
            seed: currentProblem.seed,
            surface: "mobile",
            ans: ansVal,
            note: chip
          });
          const dup = state.pins.some((p) => !p.resolved && p.skillId === currentProblem.skillId && p.seed === currentProblem.seed);
          if (!dup) {
            state.pins.unshift({
              id: `pin_${Date.now().toString(36)}`,
              skillId: currentProblem.skillId,
              seed: currentProblem.seed,
              note: chip,
              reviewLink: link,
              resolved: false,
              createdAt: Date.now()
            });
            Sync.saveState(courseId, state);
            Sync.enqueue(courseId, { device: "Phone", eventType: "Pin", subSkill: currentProblem.skillId, reviewLink: link });
          }
          pinDetails.open = false;
          const sum = pinDetails.querySelector("summary");
          if (sum) sum.textContent = "Pinned ✓";
        });
        chipWrap.appendChild(cb);
      });
      pinDetails.appendChild(chipWrap);
      badgeRow.appendChild(pinDetails);
      main.appendChild(badgeRow);

      // Collapsible stimulus summary
      if (currentProblem.stimulus) {
        const stimDet = el("details", "mobile-word-breakdown");
        stimDet.appendChild(el("summary", "", currentProblem.stimulus.title || "Passage / Context"));
        const sb = el("div", "");
        renderRich(sb, currentProblem.stimulus.bodyText || "");
        stimDet.appendChild(sb);
        main.appendChild(stimDet);
      }

      const pText = el("div", "problem-prompt");
      renderRich(pText, currentProblem.promptText || "");
      main.appendChild(pText);

      if (currentProblem.promptLatex) {
        const lx = el("div", "problem-latex");
        renderMath(lx, currentProblem.promptLatex, true);
        main.appendChild(lx);
      }

      if (currentProblem.svgData && Widgets) {
        const vis = el("div", "");
        Widgets.renderVisual(currentProblem.svgData, vis);
        main.appendChild(vis);
      }

      // Non-Sprint Collapsible "Break It Down" Word Helper
      if (mode !== "sprint" && currentProblem.wordScaffold) {
        main.appendChild(renderMobileWordBreakdown(currentProblem.wordScaffold));
      }

      const feedback = el("div", "alert hidden");
      const preview = el("div", "katex-preview");

      const isChoiceMode = Array.isArray(currentProblem.choices) && currentProblem.choices.length > 0;
      const isMultiSelect = !isChoiceMode && (currentProblem.inputType === "multi_select" || (Array.isArray(currentProblem.multiSelectOptions) && currentProblem.multiSelectOptions.length > 0));
      if (isChoiceMode) {
        const grid = el("div", "choice-grid");
        currentProblem.choices.forEach((ch, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const row = el("div", "choice-row");
          const btn = el("button", "choice-btn" + (eliminatedChoices.has(idx) ? " choice-eliminated" : ""));
          btn.type = "button";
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
            if (submitting) return;
            grid.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
            btn.classList.add("selected");
            selectedChoice = ch.id !== undefined ? ch.id : letter;
            submitAnswer(feedback);
          });
          const strike = el("button", "choice-strike-btn", "✕");
          strike.type = "button";
          strike.setAttribute("aria-label", `Eliminate choice ${letter}`);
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
        main.appendChild(grid);
      } else if (isMultiSelect && Widgets && typeof Widgets.mountMultiSelect === "function") {
        const msWrap = el("div", "stack-sm");
        Widgets.mountMultiSelect(msWrap, currentProblem.multiSelectOptions, rawAnswer, (val) => {
          rawAnswer = val;
        });
        const submitBtn = el("button", "btn btn-primary", "Check Answer");
        submitBtn.type = "button";
        submitBtn.addEventListener("click", () => submitAnswer(feedback));
        msWrap.appendChild(submitBtn);
        main.appendChild(msWrap);
      } else {
        renderMath(preview, rawAnswer, false);
        main.appendChild(preview);
      }

      main.appendChild(feedback);
      shell.appendChild(main);

      // Docked Keypad (strictly no calculator drawers!)
      if (!isChoiceMode && !isMultiSelect) {
        const dock = el("section", "drill-keypad-dock");
        const skInfo = skillMap.get(currentProblem.skillId) || {};
        const extraRow = Array.isArray(skInfo.keypadRow) && skInfo.keypadRow.length > 0
          ? skInfo.keypadRow.slice(0, 4)
          : (Array.isArray(CourseConfig.defaultKeypadRow) ? CourseConfig.defaultKeypadRow.slice(0, 4) : ["x", "y", "=", ","]);

        const extraGrid = el("div", "keypad-extra-row");
        extraRow.forEach((tok) => {
          const b = el("button", "k-btn k-extra", tok);
          b.type = "button";
          b.addEventListener("click", () => {
            rawAnswer = tok === "()" ? insertSmartParens(rawAnswer) : (rawAnswer + tok);
            renderMath(preview, rawAnswer, false);
          });
          extraGrid.appendChild(b);
        });
        dock.appendChild(extraGrid);

        const mainGrid = el("div", "keypad-main-grid");
        const KEY_LABELS = { "⌫": "Backspace", "✓": "Submit answer", "()": "Parentheses" };
        MATH_KEYPAD.forEach((tok) => {
          const b = el("button", "k-btn" + (tok === "✓" ? " k-submit" : ""), tok);
          b.type = "button";
          if (KEY_LABELS[tok]) b.setAttribute("aria-label", KEY_LABELS[tok]);
          b.addEventListener("click", () => {
            if (tok === "⌫") {
              rawAnswer = rawAnswer.slice(0, -1);
              renderMath(preview, rawAnswer, false);
            } else if (tok === "()") {
              rawAnswer = insertSmartParens(rawAnswer);
              renderMath(preview, rawAnswer, false);
            } else if (tok === "✓") {
              submitAnswer(feedback);
            } else {
              rawAnswer += tok;
              renderMath(preview, rawAnswer, false);
            }
          });
          mainGrid.appendChild(b);
        });
        dock.appendChild(mainGrid);
        shell.appendChild(dock);
      }

      container.appendChild(shell);
    }

    function renderAuthGate(turnstileSiteKey) {
      container.textContent = "";
      const shell = el("div", "drill-shell");
      const main = el("main", "drill-main");
      const card = el("div", "card stack-md");
      card.appendChild(el("div", "eyebrow", SiteConfig.siteName || "Vebert Does Math"));
      card.appendChild(el("h1", "auth-heading", "Sign in for Phone Drills"));
      const form = el("form", "stack-sm");
      const idIn = el("input", ""); idIn.type = "text"; idIn.placeholder = "Email or Username"; idIn.required = true;
      const pwIn = el("input", ""); pwIn.type = "password"; pwIn.placeholder = "Password"; pwIn.required = true;
      const tsSlot = el("div", "hidden");
      const err = el("div", "alert alert-error hidden");
      const sub = el("button", "btn btn-primary btn-block", "Sign In");
      sub.type = "submit";
      form.appendChild(idIn);
      form.appendChild(pwIn);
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
        Sync.login({ identifier: idIn.value.trim(), password: pwIn.value, rememberMe: false, turnstileToken }).then((res) => {
          sub.disabled = false;
          if (res.authenticated && res.user) bootDrill();
          else {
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
        const gBtn = el("button", "btn btn-ghost btn-block", "Local Preview");
        gBtn.type = "button";
        gBtn.addEventListener("click", () => { Sync.setGuestMode(true); bootDrill(); });
        card.appendChild(gBtn);
      }
      main.appendChild(card);
      shell.appendChild(main);
      container.appendChild(shell);
    }

    function bootDrill() {
      if (Sync && typeof Sync.registerCourse === "function") Sync.registerCourse(CourseConfig);
      state = Sync.loadState(courseId);
      meta = Sync.loadMeta(courseId, CourseConfig);
      const initialUnit = meta && meta.currentUnit;
      loadNextProblem();
      if (Sync.isAuthenticated()) {
        Sync.syncNow(courseId, CourseConfig).then((res) => {
          if (res && res.ok) {
            state = res.state;
            meta = res.meta;
            if (meta && meta.currentUnit !== initialUnit && drillSetReps === 0 && sprintReps === 0) {
              loadNextProblem();
            }
          }
        });
        if (unbindAutoSync) unbindAutoSync();
        unbindAutoSync = Sync.bindAutoSync(courseId, CourseConfig, (res) => {
          if (res && res.state) state = res.state;
          if (res && res.meta) meta = res.meta;
        });
      }
    }

    registerSwUpdater();
    container.textContent = "";
    const loadingShell = el("main", "auth-gate");
    loadingShell.appendChild(el("div", "card auth-card muted", "Loading drills…"));
    container.appendChild(loadingShell);

    Sync.initSession().then((session) => {
      if (session && session.authenticated && session.user) {
        bootDrill();
      } else if (SiteConfig.authMode === "optional_guest" && Sync.isGuestMode()) {
        bootDrill();
      } else {
        renderAuthGate(session && session.turnstileSiteKey);
      }
    }).catch(() => {
      renderAuthGate("");
    });
  }

  const DrillApp = { init: initDrillApp, insertSmartParens, MATH_KEYPAD };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = DrillApp;
  }
  if (root) {
    root.DrillApp = DrillApp;
    if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", () => {
        if (root.CourseConfig && document.getElementById("drill-app")) {
          initDrillApp(document.getElementById("drill-app"));
        }
      });
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
