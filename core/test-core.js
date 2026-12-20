#!/usr/bin/env node
/**
 * Vebert Does Math — Shared 8-Assertion Course Cartridge QA Validator (`core/test-core.js`)
 * Version: 1.3.2
 *
 * Usage:
 *   node core/test-core.js <path-to-course-dir>
 *   node core/test-core.js --all
 *
 * Enforces all 8 QA Assertions:
 *   1. Registry Parity & Canonical Schema (`features.spiral`, optional `desmosGuides[]`, `FRQPacket`)
 *   2. `itemSource`-Aware Engine Fuzzing (100 seeds x desktop + mobile + assessment forms + Unit 2+ Spiral Tail) + Determinism + Twin Uniqueness
 *   3. Template-Aware Anti-Stubbing Lesson Audit + Local KaTeX/mhchem Parse Check
 *   4. Account-Scoped Storage, Monotonic Revision Merge & `window.Spiral` Integrity
 *   5. Copy Hygiene Scan (flags banned classroom jargon)
 *   6. Mobile Keypad Reachability & Hygiene + Mobile No-Calculator Rule
 *   7. Adversarial Choice Uniqueness, Entropy, Garbage Grading & Visual Schema
 *   8. CSP Safety, Grader/Step/Multi-Select/Print Contracts, Rich-Text Regression, Lesson Schemas & Core Asset Version Parity
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const CORE_DIR = __dirname;
const REPO_ROOT = path.resolve(CORE_DIR, "..");
const { Sync, Spiral, hashSeed } = require(path.join(CORE_DIR, "platform-sync.js"));

function loadSiteConfig() {
  const scPath = path.join(REPO_ROOT, "site-config.js");
  if (!fs.existsSync(scPath)) return null;
  const ctx = { window: {}, globalThis: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(scPath, "utf8"), ctx, { filename: "site-config.js" });
  return ctx.SiteConfig || ctx.window.SiteConfig || null;
}

function createMiniDom() {
  function makeNode(tagName, nodeType, textVal) {
    const node = {
      tagName: tagName ? String(tagName).toUpperCase() : null,
      nodeType,
      className: "",
      style: {},
      dataset: {},
      attributes: {},
      children: [],
      _text: nodeType === 3 ? String(textVal ?? "") : "",
      _html: "",
      appendChild(child) {
        if (child) this.children.push(child);
        return child;
      },
      setAttribute(k, v) {
        this.attributes[k] = String(v);
      },
      getAttribute(k) {
        return this.attributes[k] ?? null;
      },
      addEventListener() {}
    };
    Object.defineProperty(node, "textContent", {
      get() {
        if (this.nodeType === 3) return this._text;
        if (this.children.length === 0) return this._text;
        return this.children.map((c) => c.textContent).join("");
      },
      set(v) {
        this._text = String(v ?? "");
        this._html = "";
        this.children = [];
      }
    });
    Object.defineProperty(node, "innerHTML", {
      get() { return this._html; },
      set(v) { this._html = String(v ?? ""); this.children = []; }
    });
    return node;
  }
  return {
    compatMode: "CSS1Compat",
    createElement(tag) { return makeNode(tag, 1, ""); },
    createElementNS(ns, tag) { return makeNode(tag, 1, ""); },
    createTextNode(txt) { return makeNode(null, 3, txt); },
    getElementById() { return null; },
    body: makeNode("BODY", 1, "")
  };
}

function findNodes(rootNode, pred, out = []) {
  if (!rootNode) return out;
  if (pred(rootNode)) out.push(rootNode);
  for (const ch of (rootNode.children || [])) findNodes(ch, pred, out);
  return out;
}

const BANNED_CLASSROOM_TERMS = [
  /\bhomework\b/i,
  /\bclassroom\b/i,
  /\bdetention\b/i,
  /\bpop\s+quiz\b/i,
  /\bbell\s+ringer\b/i,
  /\bhomeroom\b/i,
  /\bclassmates?\b/i,
  /\bteacher'?s?\s+desk\b/i,
  /\breport\s+card\b/i
];

const BASE_MATH_CHARS = new Set([
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
  ".", "-", "/", "(", ")", " "
]);

function countWords(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function loadKatexInSandbox(sandbox) {
  const katexPath = path.join(CORE_DIR, "assets", "katex", "katex.min.js");
  const mhchemPath = path.join(CORE_DIR, "assets", "katex", "contrib", "mhchem.min.js");
  if (!fs.existsSync(katexPath)) {
    throw new Error(`Missing local KaTeX at ${katexPath}`);
  }
  vm.runInContext(fs.readFileSync(katexPath, "utf8"), sandbox, { filename: "katex.min.js" });
  if (fs.existsSync(mhchemPath)) {
    vm.runInContext(fs.readFileSync(mhchemPath, "utf8"), sandbox, { filename: "mhchem.min.js" });
  }
  return sandbox.katex || sandbox.window.katex;
}

function loadCartridge(courseDir) {
  const absDir = path.resolve(courseDir);
  if (!fs.existsSync(absDir)) {
    throw new Error(`Course directory not found: ${absDir}`);
  }

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    Uint8Array,
    Intl,
    Sync,
    Spiral
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const katex = loadKatexInSandbox(sandbox);

  const ordered = ["course-config.js", "engine.js", "lessons-data.js"];
  const allJs = fs.readdirSync(absDir)
    .filter((f) => f.endsWith(".js") && f !== "service-worker.js")
    .sort();

  const lessonBatches = allJs.filter((f) => /^lessons-.*\.js$/i.test(f) && f !== "lessons-data.js");
  const filesToLoad = [...ordered, ...lessonBatches];

  for (const fname of filesToLoad) {
    const fpath = path.join(absDir, fname);
    if (!fs.existsSync(fpath)) continue;
    const code = fs.readFileSync(fpath, "utf8");
    vm.runInContext(code, sandbox, { filename: fpath });
  }

  return {
    absDir,
    allJs,
    katex,
    CourseConfig: sandbox.CourseConfig,
    Engine: sandbox.Engine,
    LessonsData: sandbox.LessonsData || {}
  };
}

function validateLatexString(katex, latex, label, errors) {
  if (!latex || !katex) return;
  try {
    katex.renderToString(String(latex), { throwOnError: true, strict: false });
  } catch (err) {
    errors.push(`KaTeX parse error in ${label}: ${err.message} (input: ${String(latex).slice(0, 80)})`);
  }
}

function validateRichTextMath(katex, text, label, errors) {
  if (!text || !katex) return;
  const parts = String(text).split(/(\$[^$]+\$)/g);
  for (const part of parts) {
    if (part.length >= 2 && part.startsWith("$") && part.endsWith("$")) {
      validateLatexString(katex, part.slice(1, -1), label, errors);
    }
  }
}

function runAllAssertions(courseDir) {
  const ctx = loadCartridge(courseDir);
  const { CourseConfig, Engine, LessonsData, katex, absDir, allJs } = ctx;
  const results = [];

  function runCheck(num, name, fn) {
    const errors = [];
    try {
      fn(errors);
    } catch (e) {
      errors.push(`Uncaught exception: ${e.message}`);
    }
    results.push({ num, name, passed: errors.length === 0, errors });
  }

  // Flatten skills helper
  const flatSkills = [];
  if (CourseConfig && Array.isArray(CourseConfig.units)) {
    for (const u of CourseConfig.units) {
      for (const sk of (u.skills || [])) {
        flatSkills.push({ ...sk, unitId: u.id, unit: u });
      }
    }
  }

  // -------------------------------------------------------------------------
  // ASSERTION 1: Registry Parity & Canonical Schema
  // -------------------------------------------------------------------------
  runCheck(1, "Registry Parity & Canonical Schema", (errors) => {
    if (!CourseConfig || typeof CourseConfig !== "object") {
      errors.push("Missing window.CourseConfig");
      return;
    }
    if (!CourseConfig.id || typeof CourseConfig.id !== "string") errors.push("CourseConfig.id is required");
    if (!CourseConfig.title) errors.push("CourseConfig.title is required");
    if (!CourseConfig.pacing || typeof CourseConfig.pacing.dailyTargetMinutes !== "number") {
      errors.push("Canonical CourseConfig.pacing.dailyTargetMinutes (number) is required");
    }
    if (!CourseConfig.features || typeof CourseConfig.features !== "object") {
      errors.push("CourseConfig.features object is required");
    } else {
      if (typeof CourseConfig.features.enableLiveStepChecker !== "boolean") {
        errors.push("Canonical CourseConfig.features.enableLiveStepChecker (boolean) is required");
      }
      if (typeof CourseConfig.features.allowToolsInPractice !== "boolean") {
        errors.push("Canonical CourseConfig.features.allowToolsInPractice (boolean) is required");
      }
      // Reject non-canonical alias leaks
      for (const bad of ["dailyMinutes", "liveStepChecker", "allowCalcInPractice"]) {
        if (bad in CourseConfig.features || (CourseConfig.pacing && bad in CourseConfig.pacing)) {
          errors.push(`Non-canonical alias "${bad}" found — use canonical schema property names.`);
        }
      }
    }

    const spiralCfg = Spiral.getConfig(CourseConfig);
    if (!Array.isArray(spiralCfg.intervalsDays) || spiralCfg.intervalsDays.length < 4) {
      errors.push("features.spiral.intervalsDays must have at least 4 day intervals.");
    }

    if (CourseConfig.desmosGuides !== undefined) {
      if (!Array.isArray(CourseConfig.desmosGuides)) {
        errors.push("CourseConfig.desmosGuides must be an array when provided.");
      } else {
        for (const g of CourseConfig.desmosGuides) {
          if (!g.id || !g.title || !g.trigger || !g.syntax || !g.trap) {
            errors.push(`desmosGuides entry "${g && g.id}" missing required fields (id, title, trigger, syntax, trap).`);
          }
        }
      }
    }

    if (flatSkills.length === 0) errors.push("CourseConfig.units must define at least 1 skill.");
    const seenIds = new Set();
    for (const sk of flatSkills) {
      if (seenIds.has(sk.id)) errors.push(`Duplicate skill ID: ${sk.id}`);
      seenIds.add(sk.id);
      if (!LessonsData[sk.id]) {
        errors.push(`Registry parity mismatch: skill "${sk.id}" missing in LessonsData.`);
      }
    }

    // Optional FRQPacket schema check
    if (Engine && typeof Engine.generateFRQPacket === "function") {
      const firstAssess = (CourseConfig.assessments || [])[0];
      if (firstAssess) {
        const pkt = Engine.generateFRQPacket(firstAssess.id, "A");
        if (pkt) {
          if (!pkt.id || !pkt.title || !Array.isArray(pkt.sections)) {
            errors.push(`Invalid FRQPacket schema returned for "${firstAssess.id}".`);
          }
        }
      }
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 2: Engine Fuzzing (100 seeds x desktop+mobile), Assessments, Spiral Tail, Determinism & Twins
  // -------------------------------------------------------------------------
  runCheck(2, "Engine Fuzzing, Unit 2+ Spiral Tail, Determinism & Twin Uniqueness", (errors) => {
    if (!Engine || typeof Engine.generate !== "function" || typeof Engine.grade !== "function") {
      errors.push("window.Engine must export generate() and grade().");
      return;
    }

    for (const sk of flatSkills) {
      for (let s = 1; s <= 100; s++) {
        const seed = hashSeed(`${CourseConfig.id}:fuzz:${sk.id}:${s}`);
        for (const surface of ["desktop", "mobile"]) {
          const prob = Engine.generate(sk.id, seed, { surface });
          if (!prob || typeof prob !== "object") {
            errors.push(`Engine.generate(${sk.id}, ${seed}, ${surface}) returned null/non-object.`);
            break;
          }
          if (prob.skillId !== sk.id) {
            errors.push(`Generated problem.skillId "${prob.skillId}" !== requested "${sk.id}".`);
          }
          if (!Array.isArray(prob.allowedTools)) {
            errors.push(`Problem ${prob.id} missing allowedTools array.`);
          }
          if (!prob.answer || prob.answer.canonical === undefined) {
            errors.push(`Problem ${prob.id} missing answer.canonical.`);
          } else {
            const gr = Engine.grade(prob, prob.answer.canonical);
            if (!gr || gr.status !== "correct") {
              errors.push(`Self-grade failed for ${sk.id} seed ${seed} (${surface}): got "${gr && gr.status}" for canonical "${prob.answer.canonical}".`);
            }
          }
          if (errors.length > 25) return;
        }
      }

      // Determinism & Twin Uniqueness check
      const dSeed = hashSeed(`${CourseConfig.id}:det:${sk.id}`);
      const p1 = Engine.generate(sk.id, dSeed, { surface: "desktop" });
      const p2 = Engine.generate(sk.id, dSeed, { surface: "desktop" });
      if (p1.promptText !== p2.promptText || p1.promptLatex !== p2.promptLatex) {
        errors.push(`Non-deterministic generator detected on skill ${sk.id}.`);
      }
      if (typeof Engine.generateTwin === "function") {
        const twin = Engine.generateTwin(p1);
        if (!twin || (twin.promptLatex === p1.promptLatex && twin.promptText === p1.promptText)) {
          errors.push(`Engine.generateTwin() did not produce a distinct problem for skill ${sk.id}.`);
        }
      }
    }

    // Assessments + Unit 2+ Spiral Tail validation
    const assessments = Array.isArray(CourseConfig.assessments) ? CourseConfig.assessments : [];
    for (const aDef of assessments) {
      if (typeof Engine.generateAssessment !== "function") {
        errors.push("CourseConfig defines assessments but Engine.generateAssessment() is missing.");
        break;
      }
      for (const form of (aDef.forms || ["A"])) {
        const a1 = Engine.generateAssessment(aDef.id, form);
        const a2 = Engine.generateAssessment(aDef.id, form);
        if (!a1 || !Array.isArray(a1.items) || a1.items.length === 0) {
          errors.push(`Assessment ${aDef.id} Form ${form} returned empty items.`);
          continue;
        }
        if (a1.items[0].problem.promptText !== a2.items[0].problem.promptText) {
          errors.push(`Assessment ${aDef.id} Form ${form} is non-deterministic.`);
        }
        // Unit 2+ spiral-tail check
        const uIdx = (CourseConfig.units || []).findIndex((u) => u.id === (aDef.unitId || aDef.unit));
        if (aDef.type === "unit" && uIdx >= 1) {
          const tail1 = Spiral.buildUnitSpiralTail({ ...aDef, ...a1 }, form, CourseConfig, Engine);
          const tail2 = Spiral.buildUnitSpiralTail({ ...aDef, ...a2 }, form, CourseConfig, Engine);
          if (tail1.length === 0) {
            errors.push(`Unit 2+ assessment ${aDef.id} Form ${form} generated empty Spiral Tail.`);
          } else if (tail1[0].problem.skillId !== tail2[0].problem.skillId || tail1[0].problem.seed !== tail2[0].problem.seed) {
            errors.push(`Unit 2+ assessment ${aDef.id} Form ${form} Spiral Tail is non-deterministic.`);
          }
          for (const tItem of tail1) {
            if (!tItem.isSpiral) errors.push(`Spiral tail item missing isSpiral: true on ${aDef.id}.`);
            if (tItem.problem.unit === (aDef.unitId || aDef.unit)) {
              errors.push(`Spiral tail leaked current unit ${tItem.problem.unit} on ${aDef.id}.`);
            }
          }
        }
      }
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 3: Template-Aware Anti-Stubbing Lesson Audit + KaTeX/mhchem Parse
  // -------------------------------------------------------------------------
  runCheck(3, "Anti-Stubbing Lesson Audit & KaTeX/mhchem Parse Check", (errors) => {
    if (!LessonsData.WATCHOUT_LABELS || typeof LessonsData.WATCHOUT_LABELS !== "object") {
      errors.push("LessonsData.WATCHOUT_LABELS dictionary is required.");
    }
    for (const sk of flatSkills) {
      const les = LessonsData[sk.id];
      if (!les) continue;
      if (countWords(les.whyItMatters) < 35) {
        errors.push(`Lesson ${sk.id}.whyItMatters has ${countWords(les.whyItMatters)} words (min 35).`);
      }
      if (countWords(les.intuition) < 55) {
        errors.push(`Lesson ${sk.id}.intuition has ${countWords(les.intuition)} words (min 55).`);
      }
      if (!les.keyRule) errors.push(`Lesson ${sk.id} missing keyRule.`);
      if (!Array.isArray(les.steps) || les.steps.length < 3 || les.steps.length > 5) {
        errors.push(`Lesson ${sk.id}.steps must have 3-5 steps.`);
      }
      if (!Array.isArray(les.examples) || les.examples.length < 2) {
        errors.push(`Lesson ${sk.id}.examples must have at least 2 examples.`);
      }
      if (!Array.isArray(les.traps) || les.traps.length < 1) {
        errors.push(`Lesson ${sk.id}.traps must have at least 1 trap.`);
      }

      // KaTeX + mhchem validation on lesson & sample problem
      validateRichTextMath(katex, les.whyItMatters, `${sk.id}.whyItMatters`, errors);
      validateRichTextMath(katex, les.intuition, `${sk.id}.intuition`, errors);
      validateRichTextMath(katex, les.keyRule, `${sk.id}.keyRule`, errors);
      (les.steps || []).forEach((st, i) => validateRichTextMath(katex, st, `${sk.id}.steps[${i}]`, errors));

      if (Engine && typeof Engine.generate === "function") {
        const prob = Engine.generate(sk.id, hashSeed(`katex:${sk.id}`), { surface: "desktop" });
        validateRichTextMath(katex, prob.promptText, `${sk.id}.problem.promptText`, errors);
        validateLatexString(katex, prob.promptLatex, `${sk.id}.problem.promptLatex`, errors);
        if (prob.answer && prob.answer.latex) {
          validateLatexString(katex, prob.answer.latex, `${sk.id}.problem.answer.latex`, errors);
        }
        (prob.steps || []).forEach((st, i) => {
          validateLatexString(katex, st.latex, `${sk.id}.problem.steps[${i}].latex`, errors);
        });
      }
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 4: Account-Scoped Storage, Monotonic Revision Merge & window.Spiral Integrity
  // -------------------------------------------------------------------------
  runCheck(4, "Account-Scoped Storage, Monotonic Revision Merge & Spiral Integrity", (errors) => {
    const keyA = Sync.stateKey(CourseConfig.id, "user-alpha");
    const keyB = Sync.stateKey(CourseConfig.id, "user-beta");
    if (keyA === keyB || !keyA.includes("_acct_user-alpha_")) {
      errors.push(`Account-scoped storage keys are not isolated: ${keyA} vs ${keyB}`);
    }

    const now = Date.now();
    const firstSkill = flatSkills[0] ? flatSkills[0].id : "U1.S1";
    const localState = {
      skills: {
        [firstSkill]: { status: 3, reps: 10, correct: 9, streak: 4, leitnerBox: 3, lastSeen: now - 20 * 86400000, lessonDone: true, misconceptions: { sign: 2 } }
      },
      dailyLog: { "2026-12-10": { reps: 10, correct: 9, minutes: 15, lessons: 1, sprints: 0 } },
      pins: [{ id: "p1", skillId: firstSkill, seed: 42, note: "Local pin", resolved: false, createdAt: now - 1000 }],
      tests: { "U1-A": { form: "A", score: 8, total: 10, recordedAt: now - 5000 } },
      seenBankIds: ["B1"]
    };
    const remoteState = {
      skills: {
        [firstSkill]: { status: 2, reps: 14, correct: 12, streak: 2, leitnerBox: 2, lastSeen: now - 1000, lessonDone: false, misconceptions: { sign: 1, distrib: 3 } }
      },
      dailyLog: { "2026-12-10": { reps: 12, correct: 11, minutes: 20, lessons: 0, sprints: 1 } },
      pins: [
        { id: "p1", skillId: firstSkill, seed: 42, note: "Local pin", resolved: true, createdAt: now - 1000 },
        { id: "p2", skillId: firstSkill, seed: 99, note: "Remote pin", resolved: false, createdAt: now - 500 }
      ],
      tests: { "U1-A": { form: "A", score: 9, total: 10, recordedAt: now - 1000 } },
      seenBankIds: ["B2"]
    };

    const merged = Sync.mergeStates(localState, remoteState);
    if (merged.skills[firstSkill].status !== 3) errors.push("Monotonic merge regressed skill status.");
    if (merged.skills[firstSkill].reps !== 14) errors.push("Monotonic merge regressed skill reps.");
    if (!merged.skills[firstSkill].lessonDone) errors.push("Monotonic merge lost lessonDone.");
    if (merged.pins.length !== 2) errors.push("Monotonic merge failed to union pins.");
    const p1 = merged.pins.find((p) => p.id === "p1");
    if (!p1 || !p1.resolved) errors.push("Monotonic merge failed to preserve resolved pin state.");
    if (merged.tests["U1-A"].score !== 9) errors.push("Monotonic merge failed to keep newer test record.");
    if (merged.seenBankIds.length !== 2) errors.push("Monotonic merge failed to union seenBankIds.");

    // Spiral scheduler determinism & Tune-Up Radar check
    const tuneUps = Spiral.getTuneUpSkills(localState, CourseConfig, now);
    if (flatSkills.length > 0 && tuneUps.length === 0) {
      errors.push("Spiral.getTuneUpSkills() failed to flag mastered skill > 14 days old.");
    }
    const wu1 = Spiral.buildWarmUpQueue(localState, CourseConfig, Engine, { nowMs: now, dateKey: "2026-12-13" });
    const wu2 = Spiral.buildWarmUpQueue(localState, CourseConfig, Engine, { nowMs: now, dateKey: "2026-12-13" });
    if (wu1.length === 0 || wu1.length !== wu2.length) {
      errors.push("Spiral.buildWarmUpQueue() returned invalid or inconsistent length.");
    } else if (wu1[0].skillId !== wu2[0].skillId || wu1[0].problem.seed !== wu2[0].problem.seed) {
      errors.push("Spiral.buildWarmUpQueue() is not deterministic for identical dateKey.");
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 5: Copy Hygiene Scan
  // -------------------------------------------------------------------------
  runCheck(5, "Copy Hygiene Scan (Zero Classroom Jargon)", (errors) => {
    for (const fname of allJs) {
      const content = fs.readFileSync(path.join(absDir, fname), "utf8");
      for (const rx of BANNED_CLASSROOM_TERMS) {
        const m = content.match(rx);
        if (m) {
          errors.push(`Banned classroom jargon "${m[0]}" found in ${fname}.`);
        }
      }
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 6: Mobile Keypad Reachability & Hygiene + Mobile No-Calculator Rule
  // -------------------------------------------------------------------------
  runCheck(6, "Mobile Keypad Reachability & Mobile No-Calculator Rule", (errors) => {
    const defaultRow = Array.isArray(CourseConfig.defaultKeypadRow) ? CourseConfig.defaultKeypadRow : ["x", "y", "=", ","];
    for (const sk of flatSkills) {
      const row = Array.isArray(sk.keypadRow) ? sk.keypadRow : defaultRow;
      if (row.length > 4) {
        errors.push(`Skill ${sk.id}.keypadRow exceeds 4 buttons (${row.length}).`);
      }
      if (new Set(row).size !== row.length) {
        errors.push(`Skill ${sk.id}.keypadRow contains duplicate buttons.`);
      }

      const allowedChars = new Set(BASE_MATH_CHARS);
      for (const tok of row) {
        for (const ch of String(tok)) allowedChars.add(ch);
      }

      for (let s = 1; s <= 15; s++) {
        const seed = hashSeed(`${CourseConfig.id}:mobcheck:${sk.id}:${s}`);
        const prob = Engine.generate(sk.id, seed, { surface: "mobile" });
        if (Array.isArray(prob.allowedTools) && prob.allowedTools.length > 0) {
          errors.push(`Mobile No-Calculator Rule violated on ${sk.id} seed ${seed}: allowedTools=${JSON.stringify(prob.allowedTools)}`);
          break;
        }
        if (prob.mode === "keypad" && prob.inputType !== "multi_select") {
          const mobAns = String(prob.answerCanonicalMobile ?? (prob.answer && prob.answer.canonical) ?? "");
          for (const ch of mobAns) {
            if (!allowedChars.has(ch)) {
              errors.push(`Unreachable mobile keypad char "${ch}" in answer "${mobAns}" for ${sk.id} (keypadRow=${JSON.stringify(row)}).`);
              break;
            }
          }
        }
      }
    }
  });

  // -------------------------------------------------------------------------
  // ASSERTION 7: Adversarial Engine, Entropy, Garbage-Grading & Visual Schema Integrity
  // -------------------------------------------------------------------------
  runCheck(7, "Adversarial Choice Uniqueness, Entropy, Garbage Grading & Visual Schema", (errors) => {
    const GARBAGE = ["asdfghjkl", "(((", "1/0", ""];
    for (const sk of flatSkills) {
      let dupReported = false;
      let garbageReported = false;
      let visualReported = false;
      for (let s = 1; s <= 40; s++) {
        const seed = hashSeed(`${CourseConfig.id}:adv:${sk.id}:${s}`);
        const prob = Engine.generate(sk.id, seed, { surface: "desktop" });
        if (!prob) continue;

        // 1. Choice uniqueness check
        if (!dupReported && Array.isArray(prob.choices) && prob.choices.length > 0) {
          const labels = prob.choices.map((c) => String(c.latex || c.label || "").trim());
          if (new Set(labels).size !== labels.length) {
            errors.push(`Duplicate answer choices in ${sk.id} (seed ${seed}): ${JSON.stringify(labels)}`);
            dupReported = true;
          }
        }

        // 2. Garbage input must never grade as "correct"
        if (!garbageReported) {
          for (const g of GARBAGE) {
            const gr = Engine.grade(prob, g);
            if (gr && gr.status === "correct") {
              errors.push(`Garbage input ${JSON.stringify(g)} graded as "correct" on ${sk.id} (seed ${seed}).`);
              garbageReported = true;
              break;
            }
          }
        }

        // 3. Visual contract check (number-line must not emit legacy `rays` without `intervals`)
        if (!visualReported && prob.svgData && prob.svgData.type === "number-line") {
          if (prob.svgData.rays && !prob.svgData.intervals) {
            errors.push(`Visual contract mismatch in ${sk.id}: number-line emits "rays" instead of "intervals".`);
            visualReported = true;
          }
        }
      }
    }

    // 4. Assessment-level checks: zero verbatim duplicates + balanced A–D entropy
    if (typeof Engine.generateAssessment === "function") {
      for (const aDef of (CourseConfig.assessments || [])) {
        for (const form of (aDef.forms || ["A"])) {
          const built = Engine.generateAssessment(aDef.id, form);
          if (!built || !Array.isArray(built.items)) continue;
          const seenPrompts = new Set();
          const letterCounts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
          let choiceItems = 0;
          for (const it of built.items) {
            const p = it.problem || it;
            const sig = `${p.promptText || ""}||${p.promptLatex || ""}`;
            if (seenPrompts.has(sig)) {
              errors.push(`Duplicate prompt inside assessment ${aDef.id} Form ${form}: ${String(p.promptText).slice(0, 70)}`);
            }
            seenPrompts.add(sig);

            if (Array.isArray(p.choices) && p.choices.length > 0) {
              const labels = p.choices.map((c) => String(c.latex || c.label || "").trim());
              if (new Set(labels).size !== labels.length) {
                errors.push(`Duplicate choices in assessment ${aDef.id} Form ${form} (${p.skillId}): ${JSON.stringify(labels)}`);
              }
              const corr = p.choices.find((c) => c.isCorrect);
              if (corr && letterCounts[corr.id] !== undefined) {
                letterCounts[corr.id]++;
                choiceItems++;
              }
            }
          }
          if (choiceItems >= 12) {
            const maxShare = Math.max(...Object.values(letterCounts)) / choiceItems;
            if (maxShare > 0.60) {
              errors.push(`Severe answer-letter bias in ${aDef.id} Form ${form}: ${JSON.stringify(letterCounts)} (${Math.round(maxShare * 100)}% max)`);
            }
          }
        }
      }
    }
  });

    // -------------------------------------------------------------------------
  // ASSERTION 8: CSP Safety (Zero eval/Function), Grader/Step Contracts & Widget Schemas
  // -------------------------------------------------------------------------
  runCheck(8, "CSP Safety, Grader/Step Contracts & Lesson Widget Schema Integrity", (errors) => {
    // 1. Zero eval() / new Function() / Function() in cartridge JS
    for (const fname of allJs) {
      const src = fs.readFileSync(path.join(absDir, fname), "utf8");
      if (/\b(?:eval|Function)\s*\(/.test(src)) {
        errors.push(`CSP violation risk in ${fname}: found eval() or Function() call.`);
      }
    }

    // 2. Grader feedback & step-checker contract parity
    for (const sk of flatSkills) {
      const prob = Engine.generate(sk.id, hashSeed(`${CourseConfig.id}:contract:${sk.id}`), { surface: "desktop" });
      const emptyRes = Engine.grade(prob, "");
      if (!emptyRes || !(emptyRes.feedback || emptyRes.message)) {
        errors.push(`Engine.grade(${sk.id}, "") missing feedback/message string.`);
      }
      if (sk.allowStepChecker && typeof Engine.checkIntermediateStep === "function") {
        const stRes = Engine.checkIntermediateStep(prob, "x = 1");
        if (!stRes || typeof stRes !== "object" || !(stRes.feedback || stRes.message)) {
          errors.push(`Engine.checkIntermediateStep(${sk.id}) returned malformed result.`);
        }
      }
    }

    // 3. Lesson contrastCard / errorDebugger schema validation
    for (const sk of flatSkills) {
      const les = LessonsData[sk.id];
      if (!les) continue;
      if (les.contrastCard) {
        const cc = les.contrastCard;
        const hasCanonical = Boolean(cc.left && cc.right);
        const hasCompat = Boolean((cc.leftTitle || cc.leftBody) && (cc.rightTitle || cc.rightBody));
        if (!hasCanonical && !hasCompat) {
          errors.push(`Empty/invalid contrastCard schema on ${sk.id}.`);
        }
      }
      if (les.errorDebugger) {
        const ed = les.errorDebugger;
        const hasLines = Array.isArray(ed.lines) && ed.lines.length > 0;
        const hasCompat = Boolean(ed.wrongStep && ed.fix);
        if (!hasLines && !hasCompat) {
          errors.push(`Empty/non-interactive errorDebugger schema on ${sk.id}.`);
        }
      }
    }

    // 4. Score scale bounds sanity
    for (const aDef of (CourseConfig.assessments || [])) {
      if (aDef.scoreScale && Array.isArray(aDef.scoreScale.anchors)) {
        const last = aDef.scoreScale.anchors[aDef.scoreScale.anchors.length - 1];
        if (!last || last[1] !== aDef.scoreScale.max) {
          errors.push(`Assessment ${aDef.id} scoreScale.anchors max (${last && last[1]}) !== scoreScale.max (${aDef.scoreScale.max}).`);
        }
      }
    }

    // 5. Structured lesson objects validation (keyRule / steps / traps)
    for (const sk of flatSkills) {
      const les = LessonsData[sk.id];
      if (!les) continue;
      if (les.keyRule && typeof les.keyRule === "object") {
        if (!(les.keyRule.label || les.keyRule.latex || les.keyRule.summary || les.keyRule.text)) {
          errors.push(`Structured lesson.keyRule on ${sk.id} has no renderable fields (label/latex/summary/text).`);
        }
      }
      if (Array.isArray(les.steps)) {
        les.steps.forEach((st, idx) => {
          if (st && typeof st === "object" && !(st.title || st.body || st.text || st.latex)) {
            errors.push(`Structured lesson.steps[${idx}] on ${sk.id} has no renderable fields.`);
          }
        });
      }
      if (Array.isArray(les.traps)) {
        les.traps.forEach((tr, idx) => {
          if (tr && typeof tr === "object" && !(tr.text || tr.description || tr.title || tr.wrongLatex || tr.rightLatex)) {
            errors.push(`Structured lesson.traps[${idx}] on ${sk.id} has no renderable fields.`);
          }
        });
      }
    }

    // 6. Cartridge multi_select payload & grading validation
    for (const sk of flatSkills) {
      const prob = Engine.generate(sk.id, hashSeed(`${CourseConfig.id}:ms:${sk.id}`), { surface: "desktop" });
      const isMs = !(Array.isArray(prob.choices) && prob.choices.length > 0) &&
        (prob.inputType === "multi_select" || (Array.isArray(prob.multiSelectOptions) && prob.multiSelectOptions.length > 0));
      if (!isMs) continue;
      if (!Array.isArray(prob.multiSelectOptions) || prob.multiSelectOptions.length < 2) {
        errors.push(`multi_select problem on ${sk.id} must provide >= 2 multiSelectOptions.`);
        continue;
      }
      const normVals = prob.multiSelectOptions.map((o) =>
        (typeof o === "object" && o !== null ? String(o.value) : String(o)).trim().toLowerCase()
      );
      if (new Set(normVals).size !== normVals.length) {
        errors.push(`Duplicate multiSelectOptions detected on ${sk.id}.`);
      }
      const canon = prob.answer && prob.answer.canonical;
      const gRight = Engine.grade(prob, canon);
      if (!gRight || gRight.status !== "correct") {
        errors.push(`multi_select canonical answer "${canon}" did not grade correct on ${sk.id}.`);
      }
      const gBad = Engine.grade(prob, "__invalid_multi_select__");
      if (gBad && gBad.status === "correct") {
        errors.push(`multi_select garbage input graded correct on ${sk.id}.`);
      }
    }

    // 7. Synthetic core regression checks: looksLikeCurrencySpan() & PrintEngine multi_select
    {
      const miniDoc = createMiniDom();
      const coreCtx = { window: {}, globalThis: {}, document: miniDoc, console };
      coreCtx.window = coreCtx;
      coreCtx.globalThis = coreCtx;
      vm.createContext(coreCtx);
      loadKatexInSandbox(coreCtx);
      vm.runInContext(fs.readFileSync(path.join(CORE_DIR, "widgets-core.js"), "utf8"), coreCtx, { filename: "widgets-core.js" });
      vm.runInContext(fs.readFileSync(path.join(CORE_DIR, "print-engine.js"), "utf8"), coreCtx, { filename: "print-engine.js" });

      // 7a. looksLikeCurrencySpan regression: 3+ LaTeX commands inside $...$ MUST render KaTeX, currency prose MUST stay prose
      const isKatexNode = (n) => /\bkatex\b/.test(n.className || "") || /katex/.test(n._html || "");
      const mathTarget = miniDoc.createElement("div");
      coreCtx.Widgets.renderRichText(mathTarget, "Verify: $\\frac{1}{2} \\implies x \\neq 3 \\checkmark$");
      const katexHtmlNodes = findNodes(mathTarget, isKatexNode);
      if (katexHtmlNodes.length === 0) {
        errors.push("looksLikeCurrencySpan() regression: inline KaTeX with 3+ LaTeX commands failed to render.");
      }
      const currencyTarget = miniDoc.createElement("div");
      coreCtx.Widgets.renderRichText(currencyTarget, "A hat costs $45 and a shirt costs $20.");
      const wrongKatex = findNodes(currencyTarget, isKatexNode);
      if (wrongKatex.length > 0 || !currencyTarget.textContent.includes("$45 and a shirt costs $20")) {
        errors.push("looksLikeCurrencySpan() regression: currency prose was erroneously parsed as LaTeX.");
      }

      // 7b. PrintEngine multi_select rendering (checkboxes, cue, monochrome, answer key with & without answer.latex)
      const synthProblems = [
        {
          skillId: "SYNTH.MS1",
          inputType: "multi_select",
          promptText: "Select all divisors of 30:",
          multiSelectOptions: ["2", "3", "5", "9", "10", "none"],
          answer: { type: "multi_select", canonical: "2, 3, 5, 10", latex: null }
        },
        {
          skillId: "SYNTH.MS2",
          inputType: "multi_select",
          promptText: "Select all equivalent forms:",
          multiSelectOptions: [
            { value: "a", label: "Half", latex: "\\frac{1}{2}" },
            { value: "b", label: "0.5" },
            { value: "c", label: "2.0" }
          ],
          answer: { type: "multi_select", canonical: "a, b", latex: null }
        }
      ];
      const printHost = miniDoc.createElement("div");
      const synthEngine = {
        generateAssessment() {
          return {
            title: "Synthetic Multi-Select Print Check",
            items: synthProblems.map((problem) => ({ problem, isSpiral: false }))
          };
        }
      };
      coreCtx.PrintEngine.printAssessment({
        courseConfig: CourseConfig,
        engine: synthEngine,
        assessmentId: "SYNTH",
        form: "A",
        includeKey: true,
        isStaff: true,
        container: printHost
      });
      const cues = findNodes(printHost, (n) => n.className === "print-multi-select-cue");
      const grids = findNodes(printHost, (n) => n.className === "print-multi-select-grid");
      const optRows = findNodes(printHost, (n) => n.className === "print-multi-select-option");
      if (cues.length !== 2 || grids.length !== 2 || optRows.length !== 9) {
        errors.push(`PrintEngine multi_select failed to render cue/checkbox grid (cues=${cues.length}, grids=${grids.length}, opts=${optRows.length}).`);
      }
      if (grids.some((g) => g.style.color !== "#000000" || g.style.backgroundColor !== "#ffffff" || g.style.breakInside !== "avoid")) {
        errors.push("PrintEngine multi_select grid missing monochrome (#000000 on #ffffff) or break-inside: avoid.");
      }
      const keySection = findNodes(printHost, (n) => n.tagName === "SECTION" && n.className === "print-page-break")[0];
      const keyText = keySection ? keySection.textContent : "";
      if (!keyText.includes("2, 3, 5, 10") || !keyText.includes("0.5")) {
        errors.push(`PrintEngine multi_select answer key fallback (without answer.latex) incomplete: "${keyText}".`);
      }
    }

    // 8. Core Asset Version Parity (SiteConfig.coreAssetVersion vs HTML & service-worker.js)
    const siteCfg = loadSiteConfig();
    const coreVer = siteCfg && siteCfg.coreAssetVersion ? String(siteCfg.coreAssetVersion) : null;
    if (!coreVer) {
      errors.push("site-config.js missing SiteConfig.coreAssetVersion.");
    } else {
      const expectedQuery = `?v=${coreVer}`;
      const htmlFiles = ["index.html", "drill.html"];
      const swPath = path.join(absDir, "service-worker.js");
      const swSrc = fs.existsSync(swPath) ? fs.readFileSync(swPath, "utf8") : "";
      const swCoreRefs = [...swSrc.matchAll(/["'](\.\.\/\.\.\/core\/[^"']+)["']/g)]
        .map((m) => m[1])
        .filter((u) => !u.includes("/core/assets/") && !u.includes("/core/vendor/"));

      for (const u of swCoreRefs) {
        if (!u.endsWith(expectedQuery)) {
          errors.push(`service-worker.js core asset "${u}" does not match coreAssetVersion "${coreVer}" (expected ${expectedQuery}).`);
        }
      }

      const swSet = new Set(swCoreRefs);
      for (const hf of htmlFiles) {
        const hp = path.join(absDir, hf);
        if (!fs.existsSync(hp)) continue;
        const hSrc = fs.readFileSync(hp, "utf8");
        const refs = [...hSrc.matchAll(/(?:src|href)=["'](\.\.\/\.\.\/core\/[^"']+)["']/g)]
          .map((m) => m[1])
          .filter((u) => !u.includes("/core/assets/") && !u.includes("/core/vendor/"));
        for (const u of refs) {
          if (!u.endsWith(expectedQuery)) {
            errors.push(`${hf} core asset "${u}" does not match coreAssetVersion "${coreVer}" (expected ${expectedQuery}).`);
          } else if (swSrc && !swSet.has(u)) {
            errors.push(`${hf} requests "${u}" which is missing from service-worker.js PRECACHE_URLS.`);
          }
        }
      }

      // Root hub HTML parity check
      for (const rootHtml of ["index.html", "students.html", "admin.html"]) {
        const rp = path.join(REPO_ROOT, rootHtml);
        if (!fs.existsSync(rp)) continue;
        const rSrc = fs.readFileSync(rp, "utf8");
        const rRefs = [...rSrc.matchAll(/(?:src|href)=["'](\.\/core\/[^"']+)["']/g)]
          .map((m) => m[1])
          .filter((u) => !u.includes("/core/assets/") && !u.includes("/core/vendor/"));
        for (const u of rRefs) {
          if (!u.endsWith(expectedQuery)) {
            errors.push(`Root ${rootHtml} core asset "${u}" does not match coreAssetVersion "${coreVer}" (expected ${expectedQuery}).`);
          }
        }
      }
    }
  });

  return results;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (!arg) {
    console.error("Usage: node core/test-core.js <path-to-course-dir> | --all");
    process.exit(1);
  }

  let targets = [];
  if (arg === "--all") {
    const siteCfg = loadSiteConfig();
    if (!siteCfg || !Array.isArray(siteCfg.courses)) {
      console.error("Could not load live courses from site-config.js");
      process.exit(1);
    }
    targets = siteCfg.courses
      .filter((c) => c && c.status === "live" && c.path)
      .map((c) => ({
        id: c.id || c.path,
        dir: path.join(REPO_ROOT, String(c.path).replace(/^\/+|\/+$/g, ""))
      }));
    if (targets.length === 0) {
      console.error("No live courses found in site-config.js");
      process.exit(1);
    }
  } else {
    targets = [{ id: arg, dir: arg }];
  }

  let totalFailed = 0;
  for (const t of targets) {
    if (targets.length > 1) {
      console.log(`\n=== QA: ${t.id} (${path.relative(REPO_ROOT, t.dir)}) ===`);
    }
    const results = runAllAssertions(t.dir);
    for (const r of results) {
      const icon = r.passed ? "PASS" : "FAIL";
      console.log(`[${icon}] Assertion ${r.num}: ${r.name}`);
      if (!r.passed) {
        totalFailed++;
        for (const e of r.errors) console.error(`       - ${e}`);
      }
    }
  }
  process.exit(totalFailed === 0 ? 0 : 1);
}

module.exports = { runAllAssertions };
