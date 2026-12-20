/**
 * Vebert Does Math — Print Engine (`core/print-engine.js`)
 * Version: 1.3.1
 *
 * Pure `#000000` on `#ffffff` print views with neutral Name/Date/Score headers:
 * - Forms A/B/C + automatic Unit 2+ 3-item "Spiral Review (Prior Units)" tail + Part A/B headers
 * - Role-gated Answer Keys (`Sync.isStaff()` required)
 * - Shared-stimulus grouping
 * - 20-problem practice sheets with 25% Spiral Review toggle
 * - FRQ Booklets, Rubrics (role-gated), and Reference Pages (`Engine.generateFRQPacket()`)
 * - Unit Guided Notes Packets (+ 2-Problem Spiral Warm-Up on Unit 2+ Page 1)
 * - Wall Roadmap, Call Sheet, and 1-Page Portfolio Sheet (B13)
 */
(function (root) {
  "use strict";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function renderRich(target, text) {
    if (root.Widgets && typeof root.Widgets.renderRichText === "function") {
      root.Widgets.renderRichText(target, text);
    } else {
      target.textContent = String(text ?? "");
    }
  }

  function renderMath(target, latex, displayMode) {
    if (root.Widgets && typeof root.Widgets.renderLatexToEl === "function") {
      root.Widgets.renderLatexToEl(target, latex, displayMode);
    } else {
      target.textContent = String(latex ?? "");
    }
  }

  function buildPrintHeader(title, subtitle) {
    const wrap = el("div", "print-header");
    const h1 = el("h1", "", title || "Vebert Does Math");
    h1.style.margin = "0 0 0.2rem";
    h1.style.fontSize = "1.35rem";
    wrap.appendChild(h1);
    if (subtitle) {
      const sub = el("div", "muted", subtitle);
      sub.style.marginBottom = "0.5rem";
      wrap.appendChild(sub);
    }
    const meta = el("div", "print-header-grid");
    meta.appendChild(el("div", "", "Name: ______________________________"));
    meta.appendChild(el("div", "", "Date: ________________"));
    meta.appendChild(el("div", "", "Score: _______ / _______"));
    wrap.appendChild(meta);
    return wrap;
  }

  function normalizeMultiSelectOptions(optionsList) {
    const rawOpts = Array.isArray(optionsList) && optionsList.length > 0
      ? optionsList
      : ["2", "3", "5", "9", "10", "none"];
    return rawOpts.map((o) => (typeof o === "object" && o !== null
      ? { value: String(o.value), label: String(o.label || o.value), latex: o.latex || null }
      : { value: String(o), label: String(o), latex: null }));
  }

  function renderProblemCard(num, problem, showWorkSpace) {
    const item = el("article", "print-item");
    item.style.marginBottom = "0.9rem";

    const head = el("div", "");
    head.style.fontWeight = "700";
    head.textContent = `${num}. `;
    const promptSpan = el("span", "");
    renderRich(promptSpan, problem.promptText || "");
    head.appendChild(promptSpan);
    item.appendChild(head);

    if (problem.promptLatex) {
      const lx = el("div", "");
      lx.style.margin = "0.35rem 0 0.35rem 1.25rem";
      renderMath(lx, problem.promptLatex, true);
      item.appendChild(lx);
    }

    if (problem.svgData && root.Widgets && typeof root.Widgets.renderVisual === "function") {
      const vis = el("div", "");
      vis.style.margin = "0.35rem 0 0.35rem 1.25rem";
      root.Widgets.renderVisual(problem.svgData, vis);
      item.appendChild(vis);
    }

    const isMcq = Array.isArray(problem.choices) && problem.choices.length > 0;
    const isMultiSelect = !isMcq && (problem.inputType === "multi_select" || (Array.isArray(problem.multiSelectOptions) && problem.multiSelectOptions.length > 0));

    if (isMcq) {
      const ul = el("div", "");
      ul.style.margin = "0.35rem 0 0.35rem 1.5rem";
      ul.style.display = "grid";
      ul.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
      ul.style.gap = "0.25rem 1rem";
      problem.choices.forEach((ch, idx) => {
        const row = el("div", "");
        const letter = String.fromCharCode(65 + idx);
        row.appendChild(document.createTextNode(`${letter}) `));
        const val = el("span", "");
        if (root.Widgets && typeof root.Widgets.renderChoiceContent === "function") {
          root.Widgets.renderChoiceContent(val, ch);
        } else if (ch.latex) {
          renderMath(val, ch.latex, false);
        } else {
          renderRich(val, ch.label || "");
        }
        row.appendChild(val);
        ul.appendChild(row);
      });
      item.appendChild(ul);
    } else if (isMultiSelect) {
      const opts = normalizeMultiSelectOptions(problem.multiSelectOptions);
      const cue = el("div", "print-multi-select-cue", "Select all that apply:");
      cue.style.fontSize = "0.85rem";
      cue.style.fontStyle = "italic";
      cue.style.color = "#000000";
      cue.style.margin = "0.25rem 0 0.25rem 1.25rem";
      item.appendChild(cue);

      const grid = el("div", "print-multi-select-grid");
      grid.style.margin = "0.25rem 0 0.35rem 1.5rem";
      grid.style.display = "grid";
      const compact = opts.length >= 5 && opts.every((o) => o.label.length <= 16);
      grid.style.gridTemplateColumns = compact ? "repeat(3, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))";
      grid.style.gap = "0.25rem 1rem";
      grid.style.color = "#000000";
      grid.style.backgroundColor = "#ffffff";
      grid.style.breakInside = "avoid";

      opts.forEach((opt) => {
        const row = el("div", "print-multi-select-option");
        row.style.color = "#000000";
        row.appendChild(document.createTextNode("☐ "));
        const val = el("span", "");
        if (opt.latex) {
          renderMath(val, opt.latex, false);
        } else {
          renderRich(val, opt.label);
        }
        row.appendChild(val);
        grid.appendChild(row);
      });
      item.appendChild(grid);
    } else if (showWorkSpace) {
      if (problem.answer && problem.answer.type === "SATGridVal") {
        const sprNote = el("div", "muted", "Student-Produced Response (max 5 positive / 6 negative chars; no mixed numbers or symbols):  [ _ | _ | _ | _ | _ | _ ]");
        sprNote.style.fontSize = "0.82rem";
        sprNote.style.margin = "0.3rem 0 0.2rem 1.25rem";
        item.appendChild(sprNote);
      }
      const box = el("div", "print-workspace-box");
      item.appendChild(box);
    }

    return item;
  }

  let afterPrintBound = false;
  function cleanupPrintHost() {
    if (typeof document === "undefined") return;
    document.body.classList.remove("is-printing-sheet");
    const host = document.getElementById("vdm-print-host");
    if (host) host.textContent = "";
  }

  function openPrintContainer(rootNode, targetContainer) {
    if (targetContainer) {
      targetContainer.textContent = "";
      targetContainer.appendChild(rootNode);
      return rootNode;
    }
    if (typeof document === "undefined") return rootNode;
    if (typeof window !== "undefined" && !afterPrintBound) {
      afterPrintBound = true;
      window.addEventListener("afterprint", cleanupPrintHost);
    }
    let host = document.getElementById("vdm-print-host");
    if (!host) {
      host = el("div", "print-sheet");
      host.id = "vdm-print-host";
      document.body.appendChild(host);
    }
    host.textContent = "";
    host.appendChild(rootNode);
    document.body.classList.add("is-printing-sheet");
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
    return rootNode;
  }

  function renderAnswerKeySection(title, items) {
    const sec = el("section", "print-page-break");
    const h2 = el("h2", "", `${title} — Answer Key (Tutor / Admin Only)`);
    sec.appendChild(h2);
    const list = el("ol", "");
    items.forEach((entry) => {
      const li = el("li", "print-item");
      li.style.marginBottom = "0.35rem";
      const p = entry.problem || entry;
      const isMcq = p && Array.isArray(p.choices) && p.choices.length > 0;
      const isMultiSelect = p && !isMcq && (p.inputType === "multi_select" || (Array.isArray(p.multiSelectOptions) && p.multiSelectOptions.length > 0));
      const canon = p && p.answer && p.answer.canonical;
      const ansSpan = el("span", "");
      if (isMcq && canon) {
        const matchCh = p.choices.find((c) => String(c.id).toUpperCase() === String(canon).toUpperCase());
        ansSpan.appendChild(document.createTextNode(`${String(canon).toUpperCase()}. `));
        if (matchCh) {
          const valEl = el("span", "");
          if (root.Widgets && typeof root.Widgets.renderChoiceContent === "function") {
            root.Widgets.renderChoiceContent(valEl, matchCh);
          } else if (matchCh.latex) {
            renderMath(valEl, matchCh.latex, false);
          } else {
            renderRich(valEl, matchCh.label || "");
          }
          ansSpan.appendChild(valEl);
        }
      } else if (isMultiSelect) {
        if (p && p.answer && p.answer.latex) {
          renderMath(ansSpan, p.answer.latex, false);
        } else {
          const opts = normalizeMultiSelectOptions(p.multiSelectOptions);
          const optMap = new Map(opts.map((o) => [o.value.toLowerCase(), o]));
          const rawTokens = Array.isArray(canon)
            ? canon.map((t) => String(t).trim()).filter(Boolean)
            : String(canon ?? "").split(",").map((t) => t.trim()).filter(Boolean);
          if (rawTokens.length === 0) {
            ansSpan.textContent = "None";
          } else {
            rawTokens.forEach((tok, idx) => {
              if (idx > 0) ansSpan.appendChild(document.createTextNode(", "));
              const matchOpt = optMap.get(tok.toLowerCase());
              if (matchOpt && matchOpt.latex) {
                const m = el("span", "");
                renderMath(m, matchOpt.latex, false);
                ansSpan.appendChild(m);
              } else {
                const label = matchOpt ? matchOpt.label : tok;
                ansSpan.appendChild(document.createTextNode(label.toLowerCase() === "none" ? "None" : label));
              }
            });
          }
        }
      } else if (p && p.answer && p.answer.latex) {
        renderMath(ansSpan, p.answer.latex, false);
      } else {
        ansSpan.textContent = String(canon || "");
      }
      li.appendChild(ansSpan);
      if (p && p.skillId) {
        li.appendChild(document.createTextNode(`  [${p.skillId}${entry.isSpiral ? " — Spiral" : ""}]`));
      }
      list.appendChild(li);
    });
    sec.appendChild(list);
    return sec;
  }

  // 1. Forms A/B/C + Automatic Unit 2+ Spiral Tail + Part A/B Section Headers
  function printAssessment(opts) {
    const { courseConfig, engine, assessmentId, form = "A", includeKey = false, isStaff = false, container } = opts || {};
    if (!engine || typeof engine.generateAssessment !== "function") return null;

    const metaDef = (courseConfig && Array.isArray(courseConfig.assessments))
      ? courseConfig.assessments.find((a) => a.id === assessmentId)
      : null;

    // Role gate proctored assessments (openForms: []) and Forms B/C + Answer Keys
    const openForms = metaDef && Array.isArray(metaDef.openForms) ? metaDef.openForms : ["A"];
    if (!isStaff && !openForms.includes(form)) {
      return null;
    }
    const safeForm = (openForms.includes(form) || isStaff) ? form : (openForms[0] || "A");
    const safeKey = Boolean(includeKey && isStaff);

    const data = engine.generateAssessment(assessmentId, safeForm);
    if (!data) return null;

    const baseItems = Array.isArray(data.items) ? data.items.slice() : [];
    const spiralTail = (root.Spiral && typeof root.Spiral.buildUnitSpiralTail === "function" && metaDef)
      ? root.Spiral.buildUnitSpiralTail({ ...metaDef, ...data, items: baseItems }, safeForm, courseConfig, engine)
      : [];

    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      `${(courseConfig && courseConfig.title) || "Course"} — ${data.title || assessmentId} (Form ${safeForm})`,
      `Form ${safeForm} · ${baseItems.length + spiralTail.length} items`
    ));

    const sections = Array.isArray(data.sections) && data.sections.length > 0 ? data.sections : null;
    let lastStimulusId = null;

    function maybeRenderStimulus(problem, parent) {
      if (problem && problem.stimulus && problem.stimulus.id && problem.stimulus.id !== lastStimulusId) {
        lastStimulusId = problem.stimulus.id;
        const box = el("div", "stimulus-box print-item");
        if (problem.stimulus.title) box.appendChild(el("strong", "", problem.stimulus.title));
        if (problem.stimulus.bodyText) {
          const body = el("div", "");
          renderRich(body, problem.stimulus.bodyText);
          box.appendChild(body);
        }
        if (problem.stimulus.svgData && root.Widgets) {
          const vis = el("div", "");
          root.Widgets.renderVisual(problem.stimulus.svgData, vis);
          box.appendChild(vis);
        }
        parent.appendChild(box);
      }
    }

    if (sections) {
      sections.forEach((sec, sIdx) => {
        const secWrap = el("section", sIdx < sections.length - 1 ? "print-page-break" : "");
        const toolsLabel = Array.isArray(sec.allowedTools) && sec.allowedTools.length > 0
          ? `Allowed Tools: ${sec.allowedTools.join(", ")}`
          : "No Calculator";
        secWrap.appendChild(el("div", "print-section-banner", `${sec.title || ("Section " + (sIdx + 1))} — ${toolsLabel}`));
        if (sec.instructions) {
          const inst = el("p", "muted");
          renderRich(inst, sec.instructions);
          secWrap.appendChild(inst);
        }
        baseItems.forEach((item, idx) => {
          const num = item.itemNumber || (idx + 1);
          if (num >= sec.itemStart && num <= sec.itemEnd) {
            maybeRenderStimulus(item.problem, secWrap);
            secWrap.appendChild(renderProblemCard(num, item.problem, true));
          }
        });
        sheet.appendChild(secWrap);
      });
    } else {
      baseItems.forEach((item, idx) => {
        maybeRenderStimulus(item.problem, sheet);
        sheet.appendChild(renderProblemCard(item.itemNumber || (idx + 1), item.problem, true));
      });
    }

    if (spiralTail.length > 0) {
      sheet.appendChild(el("div", "print-section-banner", "Spiral Review (Prior Units)"));
      spiralTail.forEach((item, idx) => {
        sheet.appendChild(renderProblemCard(baseItems.length + idx + 1, item.problem, true));
      });
    }

    if (safeKey) {
      sheet.appendChild(renderAnswerKeySection(`${data.title || assessmentId} (Form ${safeForm})`, [...baseItems, ...spiralTail]));
    }

    return openPrintContainer(sheet, container);
  }

  // 2. 20-Item Practice Sheet with Checked-by-Default 25% Spiral Toggle
  function printPracticeSheet(opts) {
    const {
      courseConfig,
      engine,
      unitId,
      skillIds = [],
      state = {},
      includeSpiral = true,
      count = 20,
      seed = Date.now(),
      includeKey = false,
      isStaff = false,
      container
    } = opts || {};
    if (!engine || typeof engine.generate !== "function") return null;

    const spiralCfg = root.Spiral ? root.Spiral.getConfig(courseConfig) : { printSheetSpiralRatio: 0.25 };
    const spiralCount = includeSpiral ? Math.round(count * (spiralCfg.printSheetSpiralRatio || 0.25)) : 0;
    const dueSpiral = includeSpiral && root.Spiral
      ? root.Spiral.selectDueSkills(state, courseConfig, { limit: Math.max(1, spiralCount), excludeUnit: unitId })
      : [];

    const actualSpiral = Math.min(spiralCount, dueSpiral.length);
    const currentCount = count - actualSpiral;
    const hash = root.Sync ? root.Sync.hashSeed : (s) => String(s).length;

    const items = [];
    const activePool = skillIds.length > 0 ? skillIds : [];
    for (let i = 0; i < currentCount && activePool.length > 0; i++) {
      const sk = activePool[i % activePool.length];
      const prob = engine.generate(sk, hash(`${seed}:curr:${i}`), { surface: "desktop" });
      items.push({ isSpiral: false, problem: prob });
    }
    for (let j = 0; j < actualSpiral; j++) {
      const sk = dueSpiral[j % dueSpiral.length].skillId;
      const prob = engine.generate(sk, hash(`${seed}:spiral:${j}`), { surface: "desktop" });
      items.push({ isSpiral: true, problem: prob });
    }

    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      `${(courseConfig && courseConfig.title) || "Course"} — Practice Sheet`,
      `${items.length} Problems${actualSpiral > 0 ? ` (includes ${actualSpiral} Spiral Review items)` : ""}`
    ));

    items.forEach((entry, idx) => {
      if (idx === currentCount && actualSpiral > 0) {
        sheet.appendChild(el("div", "print-section-banner", "Spiral Review (Prior Units)"));
      }
      sheet.appendChild(renderProblemCard(idx + 1, entry.problem, true));
    });

    if (includeKey && isStaff) {
      sheet.appendChild(renderAnswerKeySection("Practice Sheet", items));
    }

    return openPrintContainer(sheet, container);
  }

  // 3. FRQ Booklets + Rubrics + Reference Pages
  function printFRQBooklet(opts) {
    const { courseConfig, engine, assessmentId, form = "A", includeRubric = false, isStaff = false, container } = opts || {};
    if (!engine || typeof engine.generateFRQPacket !== "function") return null;

    const safeForm = (form === "A" || isStaff) ? form : "A";
    const packet = engine.generateFRQPacket(assessmentId, safeForm);
    if (!packet) return null;

    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      packet.title || `${(courseConfig && courseConfig.title) || ""} Free-Response Booklet`,
      `${packet.subtitle || ""} · ${packet.totalPoints || 0} pts · ${packet.timeLimitMinutes || 0} min`
    ));

    (packet.sections || []).forEach((sec) => {
      const toolsStr = Array.isArray(sec.allowedTools) && sec.allowedTools.length > 0
        ? sec.allowedTools.join(", ")
        : "No Calculator";
      sheet.appendChild(el("div", "print-section-banner", `${sec.title || sec.id} (${toolsStr} · ${sec.timeLimitMinutes || 0} min)`));

      (sec.questions || []).forEach((q) => {
        const qWrap = el("section", "print-page-break");
        qWrap.appendChild(el("h2", "", `Question ${q.number}: ${q.title || ""} (${q.points || 0} pts)`));
        const p = el("div", "");
        renderRich(p, q.promptText || "");
        qWrap.appendChild(p);
        if (q.promptLatex) {
          const lx = el("div", "");
          renderMath(lx, q.promptLatex, true);
          qWrap.appendChild(lx);
        }
        if (q.svgData && root.Widgets) {
          const vis = el("div", "");
          root.Widgets.renderVisual(q.svgData, vis);
          qWrap.appendChild(vis);
        }
        (q.parts || []).forEach((part) => {
          const pWrap = el("div", "print-item");
          const pHead = el("div", "");
          pHead.style.fontWeight = "700";
          pHead.textContent = `(${part.label}) `;
          const pt = el("span", "");
          renderRich(pt, part.promptText || "");
          pHead.appendChild(pt);
          pWrap.appendChild(pHead);
          if (part.promptLatex) {
            const plx = el("div", "");
            renderMath(plx, part.promptLatex, true);
            pWrap.appendChild(plx);
          }
          const ws = el("div", "print-workspace-box");
          ws.style.minHeight = `${Number(part.workspaceHeightIn) || 2}in`;
          pWrap.appendChild(ws);
          qWrap.appendChild(pWrap);
        });
        sheet.appendChild(qWrap);
      });
    });

    if (Array.isArray(packet.referencePages) && packet.referencePages.length > 0) {
      packet.referencePages.forEach((ref) => {
        const rWrap = el("section", "print-page-break");
        rWrap.appendChild(el("h2", "", ref.title || "Reference Page"));
        const body = el("div", "");
        renderRich(body, ref.content || "");
        rWrap.appendChild(body);
        sheet.appendChild(rWrap);
      });
    }

    if (includeRubric && isStaff) {
      const rub = el("section", "print-page-break");
      rub.appendChild(el("h2", "", "Scoring Rubric (Tutor / Admin Only)"));
      (packet.sections || []).forEach((sec) => {
        (sec.questions || []).forEach((q) => {
          rub.appendChild(el("h3", "", `Question ${q.number}: ${q.title || ""}`));
          (q.rubric || []).forEach((r) => {
            const item = el("div", "print-item");
            item.style.marginBottom = "0.5rem";
            const head = el("strong", "", `Part (${r.part}) — ${r.maxPoints} pt(s): `);
            const crit = el("span", "");
            renderRich(crit, r.criteria || "");
            item.appendChild(head);
            item.appendChild(crit);
            if (r.epiScoring) {
              const epi = el("div", "muted");
              renderRich(epi, `E/P/I: ${r.epiScoring}`);
              item.appendChild(epi);
            }
            if (r.exemplarLatex) {
              const ex = el("div", "");
              renderMath(ex, r.exemplarLatex, true);
              item.appendChild(ex);
            }
            rub.appendChild(item);
          });
        });
      });
      sheet.appendChild(rub);
    }

    return openPrintContainer(sheet, container);
  }

  // 4. Unit Guided Notes Packets (+ 2-Problem Spiral Warm-Up on Unit 2+ Page 1)
  function printGuidedNotes(opts) {
    const { courseConfig, lessonsData = {}, engine, unitId, state = {}, container } = opts || {};
    const units = courseConfig && Array.isArray(courseConfig.units) ? courseConfig.units : [];
    const uIdx = units.findIndex((u) => u.id === unitId);
    const unit = units[uIdx];
    if (!unit) return null;

    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      `${courseConfig.title || "Course"} — ${unit.title || unit.id} Guided Notes Packet`,
      `${(unit.skills || []).length} Skills`
    ));

    // Unit 2+ Page 1: Compact 2-Problem Spiral Warm-Up
    const isUnit2Plus = uIdx >= 1;
    if (isUnit2Plus && engine && root.Spiral) {
      const priorDue = root.Spiral.selectDueSkills(state, courseConfig, {
        limit: 2,
        beforeUnitId: unit.id,
        includeUnseen: true
      });
      if (priorDue.length > 0) {
        const wuBox = el("section", "card-subtle print-item");
        wuBox.style.marginBottom = "1rem";
        wuBox.appendChild(el("div", "print-section-banner", "2-Problem Spiral Warm-Up (Prior Units)"));
        const hash = root.Sync ? root.Sync.hashSeed : (s) => String(s).length;
        priorDue.slice(0, 2).forEach((entry, i) => {
          const prob = engine.generate(entry.skillId, hash(`${courseConfig.id}:notes:${unit.id}:${i}`), { surface: "desktop" });
          wuBox.appendChild(renderProblemCard(i + 1, prob, true));
        });
        sheet.appendChild(wuBox);
      }
    }

    (unit.skills || []).forEach((sk, idx) => {
      const lesson = lessonsData[sk.id] || {};
      const page = el("section", idx < unit.skills.length - 1 ? "print-page-break" : "");
      page.appendChild(el("h2", "", `${sk.id}: ${sk.title || lesson.title || ""}`));

      if (lesson.keyRule) {
        const kr = el("div", "card-subtle");
        kr.appendChild(el("strong", "", "Key Rule: "));
        if (typeof lesson.keyRule === "object") {
          if (lesson.keyRule.label) {
            const lb = el("span", "");
            renderRich(lb, lesson.keyRule.label);
            kr.appendChild(lb);
          }
          if (lesson.keyRule.latex) {
            const lx = el("div", "");
            renderMath(lx, lesson.keyRule.latex, true);
            kr.appendChild(lx);
          }
          if (lesson.keyRule.summary || lesson.keyRule.text) {
            const sm = el("div", "");
            renderRich(sm, lesson.keyRule.summary || lesson.keyRule.text);
            kr.appendChild(sm);
          }
        } else {
          const sp = el("span", "");
          renderRich(sp, lesson.keyRule);
          kr.appendChild(sp);
        }
        page.appendChild(kr);
      }
      if (Array.isArray(lesson.steps) && lesson.steps.length > 0) {
        const ol = el("ol", "");
        lesson.steps.forEach((step) => {
          const li = el("li", "");
          if (step && typeof step === "object") {
            if (step.title) {
              const st = el("strong", "");
              renderRich(st, step.title);
              li.appendChild(st);
              if (step.body || step.text) li.appendChild(document.createTextNode(": "));
            }
            if (step.body || step.text) {
              const sb = el("span", "");
              renderRich(sb, step.body || step.text);
              li.appendChild(sb);
            }
          } else {
            renderRich(li, step);
          }
          ol.appendChild(li);
        });
        page.appendChild(ol);
      }
      const notesBox = el("div", "print-workspace-box");
      notesBox.style.minHeight = "2.5in";
      page.appendChild(notesBox);
      sheet.appendChild(page);
    });

    return openPrintContainer(sheet, container);
  }

  // 5. Wall Roadmap, Call Sheet & 1-Page Portfolio Sheet (B13)
  function printWallRoadmap(opts) {
    const { courseConfig, state = {}, container } = opts || {};
    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(`${(courseConfig && courseConfig.title) || "Course"} — Course Wall Roadmap`, "Mastery Tracker"));
    const skillsState = state.skills || {};
    (courseConfig.units || []).forEach((u) => {
      const sec = el("div", "print-item");
      sec.style.marginBottom = "0.75rem";
      sec.appendChild(el("h3", "", `${u.id}: ${u.title}`));
      const ul = el("div", "row-wrap");
      (u.skills || []).forEach((sk) => {
        const st = skillsState[sk.id] ? skillsState[sk.id].status || 0 : 0;
        const mark = st >= 3 ? "[✓]" : (st > 0 ? "[•]" : "[ ]");
        ul.appendChild(el("span", "pill pill-slate", `${mark} ${sk.id} ${sk.title}`));
      });
      sec.appendChild(ul);
      sheet.appendChild(sec);
    });
    return openPrintContainer(sheet, container);
  }

  function printCallSheet(opts) {
    const { courseConfig, studentName = "", state = {}, tuneUpSkills = [], container } = opts || {};
    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      `${(courseConfig && courseConfig.title) || "Course"} — 15-Min Check-In Call Sheet`,
      studentName ? `Learner: ${studentName}` : ""
    ));
    const unresolvedPins = (state.pins || []).filter((p) => p && !p.resolved);
    sheet.appendChild(el("h3", "", `Pinned Items (${unresolvedPins.length})`));
    unresolvedPins.forEach((p) => {
      const row = el("div", "print-item", `• ${p.skillId} (Seed ${p.seed}): ${p.note || "Review during call"}`);
      sheet.appendChild(row);
    });
    sheet.appendChild(el("h3", "", `Due for a Tune-Up (${tuneUpSkills.length})`));
    tuneUpSkills.forEach((t) => {
      sheet.appendChild(el("div", "print-item", `• ${t.skillId} (${Math.round(t.elapsedDays)} days since last rep)`));
    });
    return openPrintContainer(sheet, container);
  }

  function printPortfolioSheet(opts) {
    const { courseConfig, studentName = "", state = {}, container } = opts || {};
    const sheet = el("div", "print-sheet");
    sheet.appendChild(buildPrintHeader(
      `${(courseConfig && courseConfig.title) || "Course"} — Mastery Portfolio Summary`,
      studentName ? `Learner: ${studentName}` : ""
    ));

    const skills = state.skills || {};
    const totalSkills = (courseConfig.units || []).reduce((acc, u) => acc + (u.skills ? u.skills.length : 0), 0);
    const mastered = Object.values(skills).filter((s) => s && s.status === 3).length;
    sheet.appendChild(el("p", "", `Skills Mastered: ${mastered} / ${totalSkills}`));

    const table = el("table", "visual-table");
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    ["Assessment", "Form", "Score", "Accuracy", "Date"].forEach((h) => hr.appendChild(el("th", "", h)));
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (const [key, rec] of Object.entries(state.tests || {})) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", "", key));
      tr.appendChild(el("td", "", rec.form || "A"));
      tr.appendChild(el("td", "", `${rec.score ?? 0} / ${rec.total ?? 0}`));
      tr.appendChild(el("td", "", `${Math.round((Number(rec.accuracy) || 0) * 100)}%`));
      tr.appendChild(el("td", "", rec.recordedAt ? new Date(rec.recordedAt).toLocaleDateString() : ""));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    sheet.appendChild(table);
    return openPrintContainer(sheet, container);
  }

  const PrintEngine = {
    printAssessment,
    printPracticeSheet,
    printFRQBooklet,
    printGuidedNotes,
    printWallRoadmap,
    printCallSheet,
    printPortfolioSheet
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = PrintEngine;
  }
  if (root) {
    root.PrintEngine = PrintEngine;
  }
})(typeof window !== "undefined" ? window : globalThis);
