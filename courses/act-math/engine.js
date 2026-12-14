/**
 * Vebert Does Math — ACT Math Skills Deterministic Procedural Engine
 * File: courses/act-math/engine.js
 * Platform Core Target: v1.2.3+ / v1.3.1
 * Deterministic Mulberry32 PRNG. Strict Mobile No-Calculator Rule. SY2026-2027 ACT Testing Desmos Compliant.
 */
(function (root) {
  "use strict";

  // =========================================================================
  // 1. DETERMINISTIC PRNG (FNV-1a hashSeed + Mulberry32) & SAFETY HELPERS
  // =========================================================================

  function hashSeed(input) {
    if (typeof input === "number" && Number.isFinite(input)) {
      return (input >>> 0) || 1;
    }
    const str = String(input ?? Date.now());
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function createRng(rawSeed) {
    const seed = hashSeed(rawSeed);
    let state = seed;

    function next() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    return {
      seed,
      next,
      int(min, max) {
        return Math.floor(next() * (max - min + 1)) + min;
      },
      nonZeroInt(min, max) {
        let v = 0;
        let tries = 0;
        do {
          v = Math.floor(next() * (max - min + 1)) + min;
          tries++;
        } while (v === 0 && tries < 100);
        return v || 1;
      },
      pick(arr) {
        return arr[Math.floor(next() * arr.length)];
      },
      weightedPick(entries) {
        const total = entries.reduce((s, e) => s + e.weight, 0);
        let r = next() * total;
        for (const e of entries) {
          r -= e.weight;
          if (r <= 0) return e.value;
        }
        return entries[entries.length - 1].value;
      },
      shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }
    };
  }

  function boundedSample(fn, fallback, maxAttempts = 100) {
    for (let i = 0; i < maxAttempts; i++) {
      const res = fn(i);
      if (res !== null && res !== undefined) return res;
    }
    return typeof fallback === "function" ? fallback() : fallback;
  }

  // =========================================================================
  // 2. EXACT MATH TYPES & FORMATTING UTILITIES
  // =========================================================================

  function gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    if (a === 0 || b === 0) return 0;
    return Math.trunc((a / gcd(a, b)) * b);
  }

  function simpFrac(n, d) {
    if (d === 0) return { n: 0, d: 1 };
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function fracStr(n, d) {
    const f = simpFrac(n, d);
    return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
  }

  function fracLatex(n, d) {
    const f = simpFrac(n, d);
    if (f.d === 1) return String(f.n);
    return f.n < 0 ? `-\\frac{${-f.n}}{${f.d}}` : `\\frac{${f.n}}{${f.d}}`;
  }

  function signedTerm(coeff, sym, isFirst) {
    if (coeff === 0) return "";
    const absC = Math.abs(coeff);
    const sign = coeff < 0 ? (isFirst ? "-" : " - ") : (isFirst ? "" : " + ");
    if (!sym) return sign + String(absC);
    const coefStr = absC === 1 ? "" : String(absC);
    return sign + coefStr + sym;
  }

  function fmtLinearLatex(m, b, v = "x") {
    const parts = [];
    if (m !== 0) parts.push(signedTerm(m, v, true));
    if (b !== 0) parts.push(signedTerm(b, "", parts.length === 0));
    return parts.length ? parts.join("") : "0";
  }

  function fmtQuadLatex(a, b, c, v = "x") {
    const parts = [];
    if (a !== 0) parts.push(signedTerm(a, `${v}^2`, true));
    if (b !== 0) parts.push(signedTerm(b, v, parts.length === 0));
    if (c !== 0) parts.push(signedTerm(c, "", parts.length === 0));
    return parts.length ? parts.join("") : "0";
  }

  function fmtMoney(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return "$0";
    const neg = num < 0 ? "-" : "";
    const abs = Math.abs(num);
    const fixed = Number.isInteger(abs) ? abs.toLocaleString("en-US") : abs.toFixed(2);
    return `${neg}$${fixed}`;
  }

  function fmtMoneyLatex(val) {
    return fmtMoney(val).replace(/\$/g, "\\$");
  }

  function fmtNumberLatex(val) {
    if (typeof val === "string") return val;
    if (Number.isInteger(val)) return String(val);
    return String(Number(val.toFixed(4)));
  }

  const MathTypes = {
    Rational: {
      create(n, d = 1) {
        return simpFrac(n, d);
      },
      parse(str) {
        const s = String(str ?? "").trim().replace(/\s+/g, "").replace(/^\$/, "").replace(/%$/, "");
        if (!s) return null;
        if (/^[+-]?\d+\/[+-]?\d+$/.test(s)) {
          const [ns, ds] = s.split("/");
          const n = Number(ns);
          const d = Number(ds);
          if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
          const isReduced = gcd(n, d) === 1 && d > 0;
          const red = simpFrac(n, d);
          return { n: red.n, d: red.d, rawN: n, rawD: d, isReduced, value: red.n / red.d };
        }
        if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) {
          const v = Number(s);
          if (!Number.isFinite(v)) return null;
          const decMatch = s.match(/\.(\d+)/);
          if (!decMatch) return { n: Math.trunc(v), d: 1, rawN: Math.trunc(v), rawD: 1, isReduced: true, value: v };
          const scale = Math.pow(10, decMatch[1].length);
          const red = simpFrac(Math.round(v * scale), scale);
          return { n: red.n, d: red.d, rawN: red.n, rawD: red.d, isReduced: true, value: v };
        }
        return null;
      },
      equals(a, b) {
        if (!a || !b) return false;
        return a.n * b.d === b.n * a.d;
      },
      toString(r) {
        return fracStr(r.n, r.d);
      },
      toLatex(r) {
        return fracLatex(r.n, r.d);
      }
    },

    Complex: {
      create(re, im) {
        return { re, im };
      },
      parse(str) {
        let s = String(str ?? "").trim().replace(/\s+/g, "");
        if (!s) return null;
        if (s === "i") return { re: 0, im: 1 };
        if (s === "-i") return { re: 0, im: -1 };
        if (s === "+i") return { re: 0, im: 1 };
        if (/^[+-]?\d+(\.\d+)?i$/.test(s)) {
          return { re: 0, im: Number(s.slice(0, -1)) };
        }
        if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
          return { re: Number(s), im: 0 };
        }
        const m = s.match(/^([+-]?\d+(?:\.\d+)?)([+-])(\d*(?:\.\d+)?)i$/);
        if (m) {
          const re = Number(m[1]);
          const sign = m[2] === "-" ? -1 : 1;
          const imMag = m[3] === "" ? 1 : Number(m[3]);
          return { re, im: sign * imMag };
        }
        return null;
      },
      equals(a, b) {
        if (!a || !b) return false;
        return Math.abs(a.re - b.re) < 1e-6 && Math.abs(a.im - b.im) < 1e-6;
      },
      format(re, im) {
        if (im === 0) return String(re);
        if (re === 0) return im === 1 ? "i" : im === -1 ? "-i" : `${im}i`;
        const sign = im < 0 ? "-" : "+";
        const absIm = Math.abs(im);
        return `${re}${sign}${absIm === 1 ? "" : absIm}i`;
      }
    },

    Polynomial: {
      evalAt(exprStr, xVal, varName = "x") {
        return safeEvalExpr(exprStr, { [varName]: xVal });
      }
    },

    FactoredPoly: {
      hasCommonGcf(exprStr) {
        const m = String(exprStr || "").replace(/\s+/g, "").match(/\(([^()]+)\)/g);
        if (!m) return false;
        for (const grp of m) {
          const inner = grp.slice(1, -1);
          const coeffs = inner.match(/[+-]?\d+/g);
          if (coeffs && coeffs.length >= 2) {
            const nums = coeffs.map((c) => Math.abs(Number(c))).filter((n) => n > 0);
            if (nums.length >= 2) {
              let g = nums[0];
              for (let i = 1; i < nums.length; i++) g = gcd(g, nums[i]);
              if (g > 1) return true;
            }
          }
        }
        return false;
      }
    },

    OrderedPair: {
      parse(str) {
        const s = String(str ?? "").trim().replace(/\s+/g, "");
        const m = s.match(/^\(?([^,()]+),([^,()]+)\)?$/);
        if (!m) return null;
        const x = MathTypes.Rational.parse(m[1]);
        const y = MathTypes.Rational.parse(m[2]);
        if (!x || !y) return null;
        return { x, y };
      },
      equals(a, b) {
        if (!a || !b) return false;
        return MathTypes.Rational.equals(a.x, b.x) && MathTypes.Rational.equals(a.y, b.y);
      }
    },

    SolutionSet: {
      parse(str) {
        const s = String(str ?? "").trim().replace(/\s+/g, "");
        if (!s) return null;
        if (s === "∅" || /^no\s*solution$/i.test(s) || /^empty$/i.test(s) || s === "{}") {
          return { empty: true, values: [] };
        }
        const cleaned = s.replace(/^\{|\}$/g, "");
        const parts = cleaned.split(",").filter(Boolean);
        if (!parts.length) return null;
        const vals = [];
        for (const p of parts) {
          const r = MathTypes.Rational.parse(p);
          if (!r) return null;
          vals.push(r);
        }
        vals.sort((a, b) => a.value - b.value);
        return { empty: false, values: vals };
      },
      equals(a, b) {
        if (!a || !b) return false;
        if (a.empty && b.empty) return true;
        if (a.empty !== b.empty || a.values.length !== b.values.length) return false;
        for (let i = 0; i < a.values.length; i++) {
          if (!MathTypes.Rational.equals(a.values[i], b.values[i])) return false;
        }
        return true;
      }
    },

    Radical: {
      simplify(n) {
        if (n < 0) return { out: 1, inside: n };
        let out = 1;
        let inside = n;
        for (let p = 2; p * p <= inside; p++) {
          while (inside % (p * p) === 0) {
            out *= p;
            inside /= (p * p);
          }
        }
        return { out, inside };
      },
      toLatex(out, inside) {
        if (inside === 1) return String(out);
        if (out === 1) return `\\sqrt{${inside}}`;
        if (out === -1) return `-\\sqrt{${inside}}`;
        return `${out}\\sqrt{${inside}}`;
      }
    }
  };

  // =========================================================================
  // 3. SAFE EXPRESSION EVALUATOR & COUNTEREXAMPLE ENGINE ([2, 3, -2, 4, 5])
  // =========================================================================

  const COUNTEREXAMPLE_PROBES = [2, 3, -2, 4, 5];

  function normalizeExprForEval(raw) {
    let s = String(raw ?? "").trim();
    if (!s) return "";
    s = s.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
    s = s.replace(/\^/g, "**");
    s = s.replace(/(\d)([a-zA-Z(])/g, "$1*$2");
    s = s.replace(/\)(\d|[a-zA-Z(])/g, ")*$1");
    s = s.replace(/([a-zA-Z])(\()/g, (m, a, b) => (a === "t" || a === "n" || a === "s" ? m : `${a}*${b}`));
    return s;
  }

  function safeEvalExpr(raw, vars) {
    if (root.Widgets && typeof root.Widgets.evalSafeExpr === "function") {
      return root.Widgets.evalSafeExpr(raw, vars);
    }
    try {
      let s = String(raw ?? "").trim().replace(/\u2212/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
      if (!s) return NaN;
      s = s.replace(/(\d|\))([a-zA-Z(])/g, "$1*$2");
      if (vars && typeof vars === "object") {
        s = s.replace(/[a-zA-Z]+/g, (id) => (
          Object.prototype.hasOwnProperty.call(vars, id) ? `(${Number(vars[id])})` : id
        ));
      }
      if (!/^[0-9+\-*/^().]+$/.test(s)) return NaN;
      let pos = 0;
      const peek = () => s[pos] || "";
      const parseExpr = () => {
        let v = parseTerm();
        while (peek() === "+" || peek() === "-") {
          const op = s[pos++];
          const r = parseTerm();
          v = op === "+" ? v + r : v - r;
        }
        return v;
      };
      const parseTerm = () => {
        let v = parsePow();
        while (peek() === "*" || peek() === "/" || peek() === "(") {
          if (peek() === "(") v *= parsePow();
          else {
            const op = s[pos++];
            const r = parsePow();
            v = op === "*" ? v * r : (r === 0 ? NaN : v / r);
          }
        }
        return v;
      };
      const parsePow = () => {
        const b = parseUnary();
        if (peek() === "^") { pos++; return Math.pow(b, parsePow()); }
        return b;
      };
      const parseUnary = () => {
        if (peek() === "+") { pos++; return parseUnary(); }
        if (peek() === "-") { pos++; return -parseUnary(); }
        return parsePrimary();
      };
      const parsePrimary = () => {
        if (peek() === "(") {
          pos++;
          const v = parseExpr();
          if (peek() !== ")") return NaN;
          pos++;
          return v;
        }
        const start = pos;
        while (/[0-9.]/.test(peek())) pos++;
        return pos === start ? NaN : Number(s.slice(start, pos));
      };
      const out = parseExpr();
      return pos === s.length && Number.isFinite(out) ? out : NaN;
    } catch {
      return NaN;
    }
  }

  function findCounterexample(canonExpr, userExpr, varName = "x") {
    let validChecks = 0;
    for (const x of COUNTEREXAMPLE_PROBES) {
      const cVal = safeEvalExpr(canonExpr, { [varName]: x });
      const uVal = safeEvalExpr(userExpr, { [varName]: x });
      if (Number.isFinite(cVal) && Number.isFinite(uVal)) {
        validChecks++;
        if (Math.abs(cVal - uVal) > 1e-5) {
          return {
            variable: varName,
            value: x,
            expected: Number(cVal.toFixed(4)),
            got: Number(uVal.toFixed(4)),
            message: `Counterexample at $${varName} = ${x}$: target evaluates to $${Number(cVal.toFixed(3))}$, while your expression evaluates to $${Number(uVal.toFixed(3))}$.`
          };
        }
      }
    }
    if (validChecks < 3) {
      return {
        invalid: true,
        message: "Could not evaluate your expression. Check parentheses, operators, and variable names."
      };
    }
    return null;
  }

  function fmtPiFracLatex(n, d) {
    const f = simpFrac(n, d);
    if (f.n === 0) return "0";
    const sign = f.n < 0 ? "-" : "";
    const an = Math.abs(f.n);
    if (f.d === 1) return an === 1 ? `${sign}\\pi` : `${sign}${an}\\pi`;
    return `${sign}\\frac{${an === 1 ? "" : an}\\pi}{${f.d}}`;
  }

  // =========================================================================
  // 4. ENHANCED ACT 4-CHOICE BUILDERS (STRICTLY ASCENDING / SYMMETRIC)
  // =========================================================================

  function makeNumericChoices(correctVal, correctLatex, distractors, opts = {}) {
    const unitSuffix = opts.unitSuffix || "";
    const items = [
      {
        val: Number(correctVal),
        label: correctLatex || fmtNumberLatex(correctVal) + unitSuffix,
        latex: correctLatex || fmtNumberLatex(correctVal) + unitSuffix,
        isCorrect: true,
        misconceptionTag: null,
        feedback: "Correct."
      }
    ];
    const usedVals = new Set([Number(correctVal).toFixed(6)]);
    const usedLabels = new Set([String(items[0].latex)]);

    for (const d of distractors) {
      if (items.length >= 4) break;
      const v = Number(d.val);
      if (!Number.isFinite(v)) continue;
      const key = v.toFixed(6);
      const lx = d.latex || (fmtNumberLatex(v) + unitSuffix);
      if (usedVals.has(key) || usedLabels.has(String(lx))) continue;
      usedVals.add(key);
      usedLabels.add(String(lx));
      items.push({
        val: v,
        label: lx,
        latex: lx,
        isCorrect: false,
        misconceptionTag: d.tag || "misread_target_expression",
        feedback: d.feedback || "Check your setup and arithmetic carefully."
      });
    }

    // Deterministic safety fill if any distractor collided
    const formatVal = typeof opts.formatVal === "function"
      ? opts.formatVal
      : (v) => fmtNumberLatex(v) + unitSuffix;
    let bump = 1;
    while (items.length < 4 && bump < 50) {
      const delta = opts.positiveOnly ? bump : (bump % 2 === 0 ? bump : -bump);
      const candidate = Number(correctVal) + delta;
      if (opts.positiveOnly && candidate <= 0) {
        bump++;
        continue;
      }
      const key = candidate.toFixed(6);
      const lx = formatVal(candidate);
      if (!usedVals.has(key) && !usedLabels.has(lx)) {
        usedVals.add(key);
        usedLabels.add(lx);
        items.push({
          val: candidate,
          label: lx,
          latex: lx,
          isCorrect: false,
          misconceptionTag: "misread_target_expression",
          feedback: "Re-check the arithmetic step by step."
        });
      }
      bump++;
    }

    // Enhanced ACT standard: strictly ascending numeric order
    items.sort((a, b) => a.val - b.val);
    const ids = ["A", "B", "C", "D"];
    const out = items.map((it, idx) => ({
      id: ids[idx],
      label: it.label,
      latex: it.latex,
      isCorrect: it.isCorrect,
      misconceptionTag: it.misconceptionTag,
      feedback: it.feedback
    }));
    out._isNumericOrdered = true;
    return out;
  }

  function makeOrderedChoices(entries, opts = {}) {
    const ids = ["A", "B", "C", "D"];
    const out = entries.slice(0, 4).map((e, idx) => ({
      id: ids[idx],
      label: e.label || e.latex || "",
      latex: e.latex !== undefined ? e.latex : null,
      isCorrect: Boolean(e.isCorrect),
      misconceptionTag: e.isCorrect ? null : (e.tag || e.misconceptionTag || "misread_target_expression"),
      feedback: e.isCorrect ? "Correct." : (e.feedback || "Review the rule and check each sign or constraint.")
    }));
    out._preserveOrder = Boolean(opts && opts.preserveOrder);
    return out;
  }

  function findCorrectChoice(choices) {
    return (choices || []).find((c) => c.isCorrect) || (choices && choices[0]) || null;
  }

  function getSkillMeta(skillId) {
    const cfg = root.CourseConfig;
    if (cfg && cfg.skills && cfg.skills[skillId]) return cfg.skills[skillId];
    return { unit: skillId.split(".")[0], mobileMode: "choice", allowedTools: ["graphing-calc"] };
  }

  function resolveTools(skillId, surface) {
    // STRICT v1.2.3 MOBILE NO-CALCULATOR RULE
    if (surface === "mobile") return [];
    const sk = getSkillMeta(skillId);
    return Array.isArray(sk.allowedTools) ? sk.allowedTools.slice() : ["graphing-calc"];
  }

  function domainForUnit(unitId) {
    if (unitId === "U1" || unitId === "U2") return "N";
    if (unitId === "U3" || unitId === "U4") return "A";
    if (unitId === "U5") return "F";
    if (unitId === "U6" || unitId === "U7" || unitId === "U8") return "G";
    if (unitId === "U9") return "S";
    return "A";
  }

  function finalizeProblem(skillId, seed, surface, spec) {
    const unit = skillId.split(".")[0];
    const allowedTools = resolveTools(skillId, surface);
    const mode = spec.mode || (spec.choices ? "choice" : "keypad");
    let choices = spec.choices || null;
    let answer = spec.answer;

    // Deterministically shuffle non-numeric-ordered choices so answer letters are evenly balanced across A–D
    if (Array.isArray(choices) && choices.length > 1 && !choices._isNumericOrdered && !choices._preserveOrder) {
      const shufRng = createRng((Number(seed) || 1) ^ hashSeed(`shuf:${skillId}:${spec.variant || ""}`));
      const ids = ["A", "B", "C", "D"];
      choices = shufRng.shuffle(choices).map((c, idx) => Object.assign({}, c, { id: ids[idx] || String.fromCharCode(65 + idx) }));
    }

    if ((mode === "choice" || mode === "strategy") && choices) {
      const corr = findCorrectChoice(choices);
      if (!answer) {
        answer = {
          type: "choice",
          canonical: corr ? corr.id : "A",
          latex: corr ? (corr.latex || corr.label) : "A"
        };
      }
    }

    return {
      id: `${skillId}:${seed}`,
      skillId,
      unit,
      seed,
      surface,
      mode,
      variant: spec.variant || "default",
      itemId: null,
      twinGroupId: null,
      stimulus: null, // Enhanced ACT: 100% standalone items
      allowedTools,
      readinessDomain: domainForUnit(unit),
      refresherId: spec.refresherId || null,
      promptText: spec.promptText,
      promptLatex: spec.promptLatex || "",
      svgData: spec.svgData || null,
      interactiveGraph: null,
      answer,
      answerCanonicalMobile: spec.answerCanonicalMobile !== undefined
        ? String(spec.answerCanonicalMobile)
        : String(answer.canonical),
      stepCheckVarValue: spec.stepCheckVarValue !== undefined ? spec.stepCheckVarValue : null,
      tolerance: spec.tolerance || null,
      hints: spec.hints || [
        "Identify the exact target quantity first before writing any equations.",
        "Check units, signs, and boundary conditions before selecting your final answer."
      ],
      steps: spec.steps || [],
      misconceptions: spec.misconceptions || [],
      choices,
      wordScaffold: spec.wordScaffold || null
    };
  }

  // =========================================================================
  // 5. ALL 5 PREREQUISITE REFRESHERS (`Engine.getRefresher`)
  // =========================================================================

  const REFRESHERS = {
    "REF.BEAST_FORMULAS": {
      id: "REF.BEAST_FORMULAS",
      title: "ACT Core Formula Sheet (Memorize — Not Given on Test Day)",
      bullets: [
        "Slope $m = \\frac{y_2 - y_1}{x_2 - x_1}$; Standard form $Ax + By = C \\implies m = -\\frac{A}{B}$.",
        "Midpoint $\\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$; Distance $d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$.",
        "Circle $(x-h)^2 + (y-k)^2 = r^2$; Quadratic formula $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$.",
        "Polygon interior angle sum $= 180(n-2)^\\circ$; diagonals $= \\frac{n(n-3)}{2}$; Pythagorean triples $3\\text{-}4\\text{-}5, 5\\text{-}12\\text{-}13, 8\\text{-}15\\text{-}17, 7\\text{-}24\\text{-}25$."
      ]
    },
    "REF.FRAC_PCT": {
      id: "REF.FRAC_PCT",
      title: "Fractions, Ratios & Percent Multipliers",
      bullets: [
        "Convert a percent to a decimal by dividing by $100$: $0.8\\% = 0.008$, not $0.8$.",
        "Percent change always divides by the ORIGINAL value: $\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100\\%$.",
        "Successive percent changes multiply: a $20\\%$ discount then $10\\%$ tax is $(0.80)(1.10) = 0.88$.",
        "Part-to-part ratio $a:b$ corresponds to part-to-whole fraction $\\frac{a}{a+b}$."
      ]
    },
    "REF.LINEAR_FORMS": {
      id: "REF.LINEAR_FORMS",
      title: "Linear Equations, Inequalities & Slopes",
      bullets: [
        "Slope-intercept form $y = mx + b$ gives slope $m$ (rate per unit) and $y$-intercept $b$ (starting value at $x=0$).",
        "Parallel lines have equal slopes ($m_1 = m_2$); perpendicular lines have negative reciprocal slopes ($m_1 m_2 = -1$).",
        "Multiplying or dividing an inequality by a negative number ALWAYS flips the inequality sign."
      ]
    },
    "REF.QUAD_FACTOR": {
      id: "REF.QUAD_FACTOR",
      title: "Factoring Patterns & Quadratic Roots",
      bullets: [
        "Always check for a greatest common factor (GCF) first before factoring a quadratic.",
        "Memorize special patterns: $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ and $a^2 - b^2 = (a-b)(a+b)$.",
        "For $ax^2 + bx + c = 0$, the sum of roots is $-b/a$, product of roots is $c/a$, and discriminant is $\\Delta = b^2 - 4ac$."
      ]
    },
    "REF.RIGHT_TRI": {
      id: "REF.RIGHT_TRI",
      title: "Right Triangles, Special Ratios & SOHCAHTOA",
      bullets: [
        "Pythagorean Theorem $a^2 + b^2 = c^2$ where $c$ is always the hypotenuse opposite the $90^\\circ$ angle.",
        "$45^\\circ\\text{-}45^\\circ\\text{-}90^\\circ$ sides scale as $x : x : x\\sqrt{2}$; $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ sides scale as $x : x\\sqrt{3} : 2x$.",
        "SOHCAHTOA: $\\sin\\theta = \\frac{\\text{Opp}}{\\text{Hyp}}$, $\\cos\\theta = \\frac{\\text{Adj}}{\\text{Hyp}}$, $\\tan\\theta = \\frac{\\text{Opp}}{\\text{Adj}}$."
      ]
    }
  };

  function getRefresher(refresherId) {
    return REFRESHERS[refresherId] || null;
  }

  // =========================================================================
  // 6. GRADING ENGINE (`grade`) & LIVE STEP CHECKER (`checkIntermediateStep`)
  // =========================================================================

  function grade(problem, rawInput) {
    if (!problem || !problem.answer) {
      return { status: "invalid", nudgeCode: null, feedback: "Missing problem answer.", misconceptionTag: null, normalizedInput: "", counterexample: null };
    }
    const input = String(rawInput ?? "").trim();
    if (!input) {
      return { status: "invalid", nudgeCode: null, feedback: "Enter an answer before checking.", misconceptionTag: null, normalizedInput: "", counterexample: null };
    }

    const ans = problem.answer;

    // 1. Choice / Strategy mode
    if (problem.mode === "choice" || problem.mode === "strategy" || ans.type === "choice") {
      const norm = input.toUpperCase();
      const corr = findCorrectChoice(problem.choices);
      const chosen = (problem.choices || []).find(
        (c) => c.id.toUpperCase() === norm || String(c.label).trim() === input || String(c.latex).trim() === input
      );
      if (norm === String(ans.canonical).toUpperCase() || (chosen && chosen.isCorrect)) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: corr ? corr.id : norm, counterexample: null };
      }
      if (chosen) {
        return {
          status: "incorrect",
          nudgeCode: null,
          feedback: chosen.feedback || "Not quite — review the classic ACT distractor here.",
          misconceptionTag: chosen.misconceptionTag || null,
          normalizedInput: chosen.id,
          counterexample: null
        };
      }
      return { status: "incorrect", nudgeCode: null, feedback: "Select one of the 4 choices (A–D).", misconceptionTag: null, normalizedInput: norm, counterexample: null };
    }

    // 2. Exact string / ratio / time match fast-path
    const normSpace = input.replace(/\s+/g, "").toLowerCase();
    const canonSpace = String(ans.canonical).replace(/\s+/g, "").toLowerCase();
    const mobSpace = String(problem.answerCanonicalMobile ?? ans.canonical).replace(/\s+/g, "").toLowerCase();

    // 3. Rational / Numeric grading with needs_simplify nudge
    if (ans.type === "rational" || ans.type === "number" || ans.type === "percent") {
      const cRat = MathTypes.Rational.parse(ans.canonical);
      const uRat = MathTypes.Rational.parse(input);
      if (!uRat) {
        return { status: "invalid", nudgeCode: null, feedback: "Enter a valid number or fraction (such as -3/4 or 12).", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      if (cRat && MathTypes.Rational.equals(cRat, uRat)) {
        if (input.includes("/") && !uRat.isReduced) {
          return {
            status: "needs_format",
            nudgeCode: "needs_simplify",
            feedback: `Mathematically equivalent, but reduce your fraction to lowest terms ($${MathTypes.Rational.toLatex(cRat)}$).`,
            misconceptionTag: null,
            normalizedInput: input,
            counterexample: null
          };
        }
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: MathTypes.Rational.toString(uRat), counterexample: null };
      }
      if (problem.tolerance && cRat && Math.abs(uRat.value - cRat.value) <= problem.tolerance) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      const misc = (problem.misconceptions || []).find((m) => {
        const mRat = MathTypes.Rational.parse(m.match);
        return mRat && MathTypes.Rational.equals(mRat, uRat);
      });
      return {
        status: "incorrect",
        nudgeCode: null,
        feedback: misc ? misc.feedback : "Not quite. Check signs, units, and whether you answered the exact target asked.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: MathTypes.Rational.toString(uRat),
        counterexample: null
      };
    }

    // 4. Complex number grading
    if (ans.type === "complex") {
      const cC = MathTypes.Complex.parse(ans.canonical);
      const uC = MathTypes.Complex.parse(input);
      if (!uC) {
        return { status: "invalid", nudgeCode: null, feedback: "Enter a complex number in standard $a + bi$ form (e.g. -3i or 4-2i).", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      if (cC && MathTypes.Complex.equals(cC, uC)) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: MathTypes.Complex.format(uC.re, uC.im), counterexample: null };
      }
      const misc = (problem.misconceptions || []).find((m) => {
        const mC = MathTypes.Complex.parse(m.match);
        return mC && MathTypes.Complex.equals(mC, uC);
      });
      return {
        status: "incorrect",
        nudgeCode: null,
        feedback: misc ? misc.feedback : "Check $i^2 = -1$ and the mod-4 cycle of powers of $i$.",
        misconceptionTag: misc ? misc.tag : "imaginary_power_cycle",
        normalizedInput: MathTypes.Complex.format(uC.re, uC.im),
        counterexample: null
      };
    }

    // 5. Ordered pair grading
    if (ans.type === "ordered_pair") {
      const cP = MathTypes.OrderedPair.parse(ans.canonical);
      const uP = MathTypes.OrderedPair.parse(input);
      if (!uP) {
        return { status: "invalid", nudgeCode: null, feedback: "Enter an ordered pair like (3,-2).", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      if (cP && MathTypes.OrderedPair.equals(cP, uP)) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: `(${MathTypes.Rational.toString(uP.x)},${MathTypes.Rational.toString(uP.y)})`, counterexample: null };
      }
      const misc = (problem.misconceptions || []).find((m) => {
        const mP = MathTypes.OrderedPair.parse(m.match);
        return mP && MathTypes.OrderedPair.equals(mP, uP);
      });
      return {
        status: "incorrect",
        nudgeCode: null,
        feedback: misc ? misc.feedback : "Check both coordinates and signs carefully.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: input,
        counterexample: null
      };
    }

    // 6. Solution set grading (including empty set ∅)
    if (ans.type === "solution_set") {
      const cS = MathTypes.SolutionSet.parse(ans.canonical);
      const uS = MathTypes.SolutionSet.parse(input);
      if (!uS) {
        return { status: "invalid", nudgeCode: null, feedback: "Enter solutions separated by commas (e.g., -2,5) or ∅ for no solution.", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      if (cS && MathTypes.SolutionSet.equals(cS, uS)) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      const misc = (problem.misconceptions || []).find((m) => {
        const mS = MathTypes.SolutionSet.parse(m.match);
        return mS && MathTypes.SolutionSet.equals(mS, uS);
      });
      return {
        status: "incorrect",
        nudgeCode: null,
        feedback: misc ? misc.feedback : "Check whether you dropped a branch or kept an extraneous solution.",
        misconceptionTag: misc ? misc.tag : null,
        normalizedInput: input,
        counterexample: null
      };
    }

    // 7. Ratio string (a:b)
    if (ans.type === "ratio") {
      if (normSpace === canonSpace || normSpace === mobSpace) {
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: normSpace, counterexample: null };
      }
      const parts = normSpace.split(":");
      const cParts = canonSpace.split(":");
      if (parts.length === 2 && cParts.length === 2) {
        const a = Number(parts[0]), b = Number(parts[1]);
        const ca = Number(cParts[0]), cb = Number(cParts[1]);
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0 && a * cb === b * ca) {
          return {
            status: "needs_format",
            nudgeCode: "needs_simplify",
            feedback: `Equivalent ratio, but reduce it to lowest terms (${ans.canonical}).`,
            misconceptionTag: null,
            normalizedInput: normSpace,
            counterexample: null
          };
        }
      }
      return { status: "incorrect", nudgeCode: null, feedback: "Check the order of the ratio and whether it is part-to-part or part-to-whole.", misconceptionTag: "part_to_part_vs_whole", normalizedInput: normSpace, counterexample: null };
    }

    // 8. Symbolic expression / linear equation grading with counterexample probes [2, 3, -2, 4, 5]
    if (normSpace === canonSpace || normSpace === mobSpace) {
      return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: normSpace, counterexample: null };
    }

    if (ans.type === "expression" || ans.type === "linear_eq_2var") {
      const varName = (ans.variables && ans.variables[0]) || "x";
      const cExpr = ans.type === "linear_eq_2var" ? String(ans.canonical).replace(/^y\s*=\s*/i, "") : String(ans.canonical);
      const uExpr = ans.type === "linear_eq_2var" ? input.replace(/^y\s*=\s*/i, "") : input;
      const ce = findCounterexample(cExpr, uExpr, varName);
      if (!ce) {
        // Equivalent across all 5 probes [2, 3, -2, 4, 5]
        if (ans.meta && ans.meta.requiredForm === "factored" && MathTypes.FactoredPoly.hasCommonGcf(input)) {
          return { status: "needs_format", nudgeCode: "unfactored_gcf", feedback: "Equivalent expression, but factor out the greatest common factor completely.", misconceptionTag: null, normalizedInput: input, counterexample: null };
        }
        if (ans.meta && ans.meta.requiredForm === "slope_intercept" && !/^y\s*=/i.test(input)) {
          return { status: "needs_format", nudgeCode: "standard_form_required", feedback: "Equivalent line, but write your answer in $y = mx + b$ form.", misconceptionTag: null, normalizedInput: input, counterexample: null };
        }
        return { status: "correct", nudgeCode: null, feedback: "Correct!", misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      if (ce && ce.invalid) {
        return { status: "invalid", nudgeCode: null, feedback: ce.message, misconceptionTag: null, normalizedInput: input, counterexample: null };
      }
      return {
        status: "incorrect",
        nudgeCode: null,
        feedback: ce.message,
        misconceptionTag: null,
        normalizedInput: input,
        counterexample: ce
      };
    }

    return {
      status: "incorrect",
      nudgeCode: null,
      feedback: "Not quite. Review the steps and verify your final answer.",
      misconceptionTag: null,
      normalizedInput: input,
      counterexample: null
    };
  }

  function checkIntermediateStep(problem, stepInput) {
    const raw = String(stepInput ?? "").trim();
    if (!raw || !problem || !problem.answer) {
      return { status: "unparsed", message: "Enter an intermediate equation or expression to check." };
    }
    // Check if the user wrote an equation LHS = RHS that is satisfied by the canonical numeric answer
    if (raw.includes("=")) {
      const parts = raw.split("=");
      if (parts.length !== 2) return { status: "unparsed", message: "Could not parse step; continue working." };
      const xVal = (problem.stepCheckVarValue !== null && problem.stepCheckVarValue !== undefined && Number.isFinite(Number(problem.stepCheckVarValue)))
        ? Number(problem.stepCheckVarValue)
        : (() => {
            const mRat = MathTypes.Rational.parse(problem.answerCanonicalMobile);
            if (mRat) return mRat.value;
            const cRat = MathTypes.Rational.parse(problem.answer.canonical);
            return cRat ? cRat.value : null;
          })();
      if (xVal !== null) {
        const lhs = safeEvalExpr(parts[0], { x: xVal });
        const rhs = safeEvalExpr(parts[1], { x: xVal });
        if (Number.isFinite(lhs) && Number.isFinite(rhs)) {
          if (Math.abs(lhs - rhs) < 1e-4) {
            return { status: "equivalent", message: "This step is consistent with the solution." };
          }
          return { status: "mismatch", message: "Check this step — the two sides no longer match the original solution." };
        }
      }
    }
    // Otherwise check symbolic equivalence against canonical expression
    if (problem.answer.type === "expression") {
      const ce = findCounterexample(problem.answer.canonical, raw, (problem.answer.variables && problem.answer.variables[0]) || "x");
      if (!ce) return { status: "equivalent", message: "Equivalent intermediate expression." };
      if (ce.invalid) return { status: "unparsed", message: ce.message };
      return { status: "mismatch", message: ce.message };
    }
    return { status: "unparsed", message: "Step format not recognized — continue to your final answer." };
  }

  // =========================================================================
  // 7. SKILL GENERATORS — UNITS 0–4 (28 SKILLS: U0.S1 – U4.S6)
  // =========================================================================

  const GENERATORS = {};

  // ---- UNIT 0: ACT PLAYBOOK, WORD PROBLEMS & FORMULAS (6 Skills) ----

  GENERATORS["U0.S1"] = function (rng, seed, surface) {
    const scenarios = [
      {
        variant: "pacing_checkpoint",
        promptText: "On the Enhanced ACT Math section ($45$ questions in $50$ minutes), you finish Question $18$ at the $20$-minute mark. Which of the following pacing assessments is accurate?",
        promptLatex: "45\\text{ questions} \\;/\\; 50\\text{ minutes}",
        choices: makeOrderedChoices([
          { label: "You are right on pace (9 questions per 10 minutes) with 30 minutes left for 27 questions.", isCorrect: true },
          { label: "You are 5 minutes behind pace and should speed up immediately.", tag: "misread_target_expression", feedback: "18 questions in 20 minutes is exactly 9 questions per 10 minutes, matching 45 in 50 minutes." },
          { label: "You are 10 minutes ahead of pace because each question gets 2 full minutes.", tag: "misread_target_expression", feedback: "50 minutes / 45 questions is about 67 seconds per question, not 2 minutes." },
          { label: "You should skip the remaining 27 questions because the last third is unscored.", tag: "misread_target_expression", feedback: "Only 4 unmarked items are field-test items; 41 of the 45 items are scored." }
        ]),
        hints: [
          "Compute the target rate: $45$ questions in $50$ minutes equals $9$ questions every $10$ minutes.",
          "At $20$ minutes ($2$ ten-minute blocks), $2 \\times 9 = 18$ questions is right on target."
        ],
        steps: [
          { latex: "\\frac{45\\text{ Qs}}{50\\text{ min}} = \\frac{9\\text{ Qs}}{10\\text{ min}}", annotation: "Enhanced ACT pacing benchmark is 9 questions per 10 minutes." },
          { latex: "20\\text{ min} \\implies 18\\text{ Qs completed}", annotation: "You are right on pace with 30 minutes left for 27 questions." }
        ]
      },
      {
        variant: "two_pass_skip",
        promptText: "You have spent $90$ seconds on Question $29$ and still do not see a clean algebraic setup. Using the Enhanced ACT Two-Pass Strategy, what is your **best** immediate move?",
        promptLatex: "\\text{Time spent on Q29} = 90\\text{ s}",
        choices: makeOrderedChoices([
          { label: "Eliminate any impossible choices, bubble your letter-of-the-day, flag Q29, and move to Q30.", isCorrect: true },
          { label: "Leave Q29 completely blank so you avoid a wrong-answer guessing penalty.", tag: "misread_target_expression", feedback: "The ACT has zero guessing penalty—never leave a question blank." },
          { label: "Stay on Q29 for 3 more minutes until you force a full algebraic solution.", tag: "misread_target_expression", feedback: "Spending 4+ minutes on one hard question costs 3–4 easier points later in the section." },
          { label: "Restart the entire section from Question 1 to verify earlier arithmetic.", tag: "misread_target_expression", feedback: "Finish Pass 1 first so you bank every accessible point before reviewing flagged items." }
        ]),
        hints: [
          "There is no penalty for wrong answers on the ACT.",
          "Cap Pass 1 at roughly 90–120 seconds on any stuck item so you protect easier points ahead."
        ],
        steps: [
          { latex: "\\text{ACT Guessing Penalty} = 0", annotation: "Always enter an answer before moving on so you never leave blanks." },
          { latex: "\\text{Eliminate} \\to \\text{Bubble} \\to \\text{Flag} \\to \\text{Return in Pass 2}", annotation: "Protects your pacing for later accessible questions." }
        ]
      },
      {
        variant: "guessing_ev",
        promptText: "On a 4-choice Enhanced ACT Math item, you eliminate $2$ impossible answers before guessing between the remaining $2$ choices. What is the probability that your guess is correct?",
        promptLatex: "4\\text{ choices} \\xrightarrow{\\text{eliminate }2} 2\\text{ choices}",
        choices: makeNumericChoices(50, "50\\%", [
          { val: 25, latex: "25\\%", tag: "misread_target_expression", feedback: "25% is the probability before eliminating 2 choices." },
          { val: 33, latex: "33\\%", tag: "misread_target_expression", feedback: "Eliminating 2 of 4 choices leaves 2 choices, giving 1/2 = 50%." },
          { val: 75, latex: "75\\%", tag: "misread_target_expression", feedback: "1 out of 2 remaining choices is 50%, not 75%." }
        ]),
        hints: [
          "Eliminating 2 of 4 choices leaves 2 equally likely options.",
          "$\\frac{1}{2} = 50\\%$."
        ],
        steps: [
          { latex: "P(\\text{correct}) = \\frac{1}{4 - 2} = \\frac{1}{2} = 50\\%", annotation: "Eliminating 2 distractors doubles your guessing odds from 25% to 50%." }
        ]
      }
    ];
    const sc = rng.pick(scenarios);
    return finalizeProblem("U0.S1", seed, surface, {
      mode: "strategy",
      variant: sc.variant,
      promptText: sc.promptText,
      promptLatex: sc.promptLatex,
      choices: sc.choices,
      hints: sc.hints,
      steps: sc.steps
    });
  };

  GENERATORS["U0.S2"] = function (rng, seed, surface) {
    const modePick = rng.int(0, 1);
    if (modePick === 0) {
      // Back-solving: which choice to test first & direction
      const target = rng.int(20, 45);
      const opts = [target - 6, target - 2, target, target + 5];
      return finalizeProblem("U0.S2", seed, surface, {
        mode: "strategy",
        variant: "backsolve_middle",
        promptText: `A word problem asks for a single integer value, and the 4 strictly ascending answer choices are A) $${opts[0]}$, B) $${opts[1]}$, C) $${opts[2]}$, and D) $${opts[3]}$. When back-solving, which choice should you test **first** to eliminate up to half the choices in one check?`,
        promptLatex: "\\text{Choices: } " + opts.join(",\\; "),
        choices: makeOrderedChoices([
          { label: `Test B (${opts[1]}) or C (${opts[2]}) first, then use too-high/too-low direction to cut the remaining options.`, isCorrect: true },
          { label: `Always test A (${opts[0]}) first and work upward one choice at a time.`, tag: "misread_target_expression", feedback: "Starting at A can require 3 tests; starting at B or C cuts the list in half immediately." },
          { label: `Plug in x = 0 before checking any of the 4 choices.`, tag: "plug_in_zero_one_trap", feedback: "0 is not one of the choices and often causes false matches." },
          { label: `Average choices A and D to get the exact answer without testing.`, tag: "misread_target_expression", feedback: "ACT choices are not guaranteed to be centered symmetrically on the answer." }
        ]),
        hints: [
          "ACT numeric choices are always sorted in strictly ascending order.",
          "Testing a middle choice (B or C) tells you whether the true answer is larger or smaller."
        ],
        steps: [
          { latex: "\\text{Start at B or C}", annotation: "If B is too small, eliminate A and B at once; if too large, A is immediately correct." }
        ]
      });
    }
    // Plugging in numbers: avoid 0 and 1
    const v = rng.pick(["a", "n", "p", "t"]);
    return finalizeProblem("U0.S2", seed, surface, {
      mode: "strategy",
      variant: "plug_in_safe_value",
      promptText: `An ACT question asks which of 4 algebraic expressions in terms of $${v}$ is equivalent to $\\frac{${v}^2 + 3${v}}{${v}}$ for all $${v} > 0$. Which test value of $${v}$ is **safest** for plugging in numbers?`,
      promptLatex: "\\frac{" + v + "^2 + 3" + v + "}{" + v + "}",
      choices: makeOrderedChoices([
        { label: `${v} = 0`, tag: "plug_in_zero_one_trap", feedback: "Never plug in 0: it causes division by zero and makes distinct expressions collide." },
        { label: `${v} = 1`, tag: "plug_in_zero_one_trap", feedback: "Never plug in 1: powers like 1², 1³, and 1 all collapse to 1, causing false matches." },
        { label: `${v} = 3`, isCorrect: true },
        { label: `${v} = -1`, tag: "plug_in_zero_one_trap", feedback: "The stem states the variable is positive (> 0), and -1 also causes sign/power collisions." }
      ]),
      hints: [
        "Avoid $0$ and $1$ when testing algebraic equivalence—they make different formulas evaluate to the same number.",
        "Pick a small prime like $2, 3,$ or $5$ that satisfies the domain condition."
      ],
      steps: [
        { latex: `${v} = 3 \\implies \\frac{3^2 + 3(3)}{3} = \\frac{18}{3} = 6`, annotation: "Test value 3 respects the domain and avoids 0/1 collisions." }
      ]
    });
  };

  GENERATORS["U0.S3"] = function (rng, seed, surface) {
    const cases = [
      {
        variant: "choose_fastest_path",
        promptText: "You need to solve $3x + 7 = 22$ on Question $4$. Which tool strategy is fastest and least error-prone?",
        promptLatex: "3x + 7 = 22",
        choices: makeOrderedChoices([
          { label: "Mental algebra: subtract 7 to get 15, then divide by 3 to get x = 5.", isCorrect: true },
          { label: "Open Desmos, graph y = 3x + 7 and y = 22, zoom out, and click the intersection.", tag: "misread_target_expression", feedback: "Graphing a 2-step linear equation takes 3x longer than doing it mentally in 4 seconds." },
          { label: "Build a 5-row regression table in Desmos using y1 ~ m*x1 + b.", tag: "misread_target_expression", feedback: "Regressions are for fitting data tables, not 2-step linear equations." },
          { label: "Switch Desmos into Complex Mode and enter 3x + 7 = 22.", tag: "desmos_complex_radian_trap", feedback: "Complex Mode is only for imaginary numbers and forces Radians." }
        ]),
        hints: ["Save Desmos for multi-step systems, quadratics, regressions, and intersections.", "Simple 2-step linear equations are fastest in your head."]
      },
      {
        variant: "desmos_intersection_win",
        promptText: "You need the number of real solutions to $x^3 - 4x = 2^x - 3$ on the online ACT. Which strategy is fastest?",
        promptLatex: "x^3 - 4x = 2^x - 3",
        choices: makeOrderedChoices([
          { label: "Graph y = x³ - 4x and y = 2^x - 3 in ACT Desmos and count the gray intersection dots.", isCorrect: true },
          { label: "Solve algebraically by taking the cube root of both sides.", tag: "misread_target_expression", feedback: "Polynomial-exponential equations have no clean closed-form algebraic solution." },
          { label: "Use a single ~ regression line (x^3 - 4x ~ 2^x - 3) to list every solution.", tag: "desmos_tilde_single_root", feedback: "Tilde (~) returns only ONE numeric root and misses additional intersections." },
          { label: "Type csc(x) and sec(x) into Desmos to approximate the curve.", tag: "misread_target_expression", feedback: "Reciprocal trig functions are disabled on ACT Desmos and unrelated to this equation." }
        ]),
        hints: ["A polynomial equal to an exponential cannot be solved by elementary algebra.", "Splitting into $y = \\text{LHS}$ and $y = \\text{RHS}$ shows every real intersection."]
      },
      {
        variant: "fraction_conversion_shortcut",
        promptText: "After simplifying a rational expression you get $0.4375$, and all 4 answer choices are reduced fractions. What is the fastest calculator move?",
        promptLatex: "0.4375 \\rightarrow \\frac{a}{b}",
        choices: makeOrderedChoices([
          { label: "Click the Desmos fraction-toggle icon (or press MATH → Frac on a TI-84) to convert 0.4375 directly to 7/16.", isCorrect: true },
          { label: "Graph y = 0.4375x and trace to x = 100.", tag: "misread_target_expression", feedback: "Using the built-in fraction toggle takes 1 click instead of graphing." },
          { label: "Test all 4 denominators by long division on scratch paper.", tag: "misread_target_expression", feedback: "Long division wastes 30+ seconds when the fraction button is instantaneous." },
          { label: "Round 0.4375 to 0.44 and pick the closest fraction by eye.", tag: "misread_target_expression", feedback: "Rounding risks picking an adjacent distractor fraction." }
        ]),
        hints: ["Both ACT Desmos and TI-84 have a 1-tap decimal-to-fraction converter.", "Use the fraction toggle icon on the left of the Desmos expression line or MATH → Frac on a TI-84."]
      },
      {
        variant: "handheld_cas_policy",
        promptText: "A student taking the paper ACT wants to bring a graphing calculator. Which calculator choice follows official ACT calculator policy?",
        promptLatex: "\\text{ACT Approved Handheld Policy}",
        choices: makeOrderedChoices([
          { label: "A TI-84 Plus CE or non-CAS TI-Nspire (no Computer Algebra System).", isCorrect: true },
          { label: "A TI-89 Titanium or TI-Nspire CX CAS for symbolic factoring.", tag: "misread_target_expression", feedback: "All CAS calculators (TI-89, TI-92, TI-Nspire CAS, HP Prime) are strictly prohibited on the ACT." },
          { label: "The Desmos app on a smartphone placed in Airplane Mode.", tag: "misread_target_expression", feedback: "Phones and tablets are strictly banned; built-in Desmos is available only on the online ACT." },
          { label: "A calculator with a built-in QWERTY keyboard.", tag: "misread_target_expression", feedback: "Calculators with QWERTY letter keyboards are prohibited on the ACT." }
        ]),
        hints: ["ACT bans Computer Algebra Systems (CAS), QWERTY keyboards, and phones/tablets.", "TI-84 family and non-CAS TI-Nspire are the standard approved handhelds."]
      },
      {
        variant: "angle_mode_check",
        promptText: "You are about to evaluate $\\sin\\left(\\frac{5\\pi}{6}\\right)$ on Question $34$. What must you check before pressing Enter on ACT Desmos or a TI-84?",
        promptLatex: "\\sin\\left(\\frac{5\\pi}{6}\\right)",
        choices: makeOrderedChoices([
          { label: "Switch angle mode from Degrees (ACT default) to Radians because π appears inside the trig function.", isCorrect: true },
          { label: "Stay in Degrees because ACT Desmos automatically detects π.", tag: "desmos_complex_radian_trap", feedback: "ACT Desmos opens in Degrees and treats 5π/6 as ~2.62 degrees unless you switch to Radians!" },
          { label: "Turn Complex Mode ON so π evaluates exactly.", tag: "desmos_complex_radian_trap", feedback: "Complex Mode is for imaginary numbers i and is unnecessary for real trig." },
          { label: "Type csc(5π/6) instead to bypass angle mode.", tag: "misread_target_expression", feedback: "csc is disabled on ACT Desmos and still depends on angle mode." }
        ]),
        hints: ["ACT Testing Desmos opens in Degrees by default.", "Whenever π or 'radians' appears in a trig problem, switch the wrench menu (or TI-84 MODE) to Radians."]
      }
    ];
    const c = rng.pick(cases);
    return finalizeProblem("U0.S3", seed, surface, {
      mode: "strategy",
      variant: c.variant,
      promptText: c.promptText,
      promptLatex: c.promptLatex,
      choices: c.choices,
      hints: c.hints,
      steps: [{ latex: "\\text{Match tool to task complexity}", annotation: "Mental algebra for 2-step linear; split-graph Desmos for mixed/nonlinear equations." }]
    });
  };

  GENERATORS["U0.S4"] = function (rng, seed, surface) {
    const bank = [
      {
        variant: "formula_polygon_sum",
        promptText: "Which of the following formulas gives the sum of the interior angles, in degrees, of a convex polygon with $n$ sides?",
        promptLatex: "\\text{Interior angle sum of an } n\\text{-gon}",
        choices: makeOrderedChoices([
          { label: "180(n - 2)", latex: "180(n - 2)", isCorrect: true },
          { label: "180n", latex: "180n", tag: "polygon_angle_formula_off", feedback: "For a triangle (n = 3), 180(3) = 540°, which is too large. Subtract 2 first." },
          { label: "360(n - 2)", latex: "360(n - 2)", tag: "polygon_angle_formula_off", feedback: "Each triangle contributes 180°, not 360°." },
          { label: "n(n - 3)/2", latex: "\\frac{n(n-3)}{2}", tag: "polygon_angle_formula_off", feedback: "n(n - 3)/2 counts the number of diagonals, not interior angle degrees." }
        ])
      },
      {
        variant: "formula_std_slope",
        promptText: "For a line written in standard form $Ax + By = C$ (with $B \\ne 0$), which expression gives its slope $m$?",
        promptLatex: "Ax + By = C",
        choices: makeOrderedChoices([
          { label: "-A/B", latex: "-\\frac{A}{B}", isCorrect: true },
          { label: "A/B", latex: "\\frac{A}{B}", tag: "std_form_slope_sign", feedback: "Moving Ax to the right side flips its sign: By = -Ax + C, so m = -A/B." },
          { label: "-B/A", latex: "-\\frac{B}{A}", tag: "std_form_slope_sign", feedback: "Divide by B, not A, to isolate y." },
          { label: "C/B", latex: "\\frac{C}{B}", tag: "std_form_slope_sign", feedback: "C/B is the y-intercept, not the slope." }
        ])
      },
      {
        variant: "formula_circle_eq",
        promptText: "Which equation represents a circle in the standard $(x,y)$ coordinate plane with center $(h, k)$ and radius $r$?",
        promptLatex: "\\text{Center } (h, k), \\quad \\text{radius } r",
        choices: makeOrderedChoices([
          { label: "(x - h)^2 + (y - k)^2 = r^2", latex: "(x - h)^2 + (y - k)^2 = r^2", isCorrect: true },
          { label: "(x + h)^2 + (y + k)^2 = r^2", latex: "(x + h)^2 + (y + k)^2 = r^2", tag: "vertex_form_h_sign_flip", feedback: "The center coordinates subtract from x and y: (x - h)² + (y - k)² = r²." },
          { label: "(x - h)^2 + (y - k)^2 = r", latex: "(x - h)^2 + (y - k)^2 = r", tag: "circle_radius_not_squared", feedback: "The right-hand side is r², not r." },
          { label: "(x - h)^2 - (y - k)^2 = r^2", latex: "(x - h)^2 - (y - k)^2 = r^2", tag: "circle_radius_not_squared", feedback: "A minus sign between squared terms produces a hyperbola, not a circle." }
        ])
      },
      {
        variant: "formula_vieta_sum",
        promptText: "For the quadratic equation $ax^2 + bx + c = 0$ ($a \\ne 0$), which expression gives the **sum** of its two solutions?",
        promptLatex: "ax^2 + bx + c = 0",
        choices: makeOrderedChoices([
          { label: "-b/a", latex: "-\\frac{b}{a}", isCorrect: true },
          { label: "b/a", latex: "\\frac{b}{a}", tag: "misread_target_expression", feedback: "Do not drop the negative sign: sum of roots is -b/a." },
          { label: "c/a", latex: "\\frac{c}{a}", tag: "misread_target_expression", feedback: "c/a is the product of the roots, not the sum." },
          { label: "-b/(2a)", latex: "-\\frac{b}{2a}", tag: "misread_target_expression", feedback: "-b/(2a) is the x-coordinate of the vertex (the average of the roots), not their sum." }
        ])
      }
    ];
    const q = rng.pick(bank);
    return finalizeProblem("U0.S4", seed, surface, {
      mode: "choice",
      variant: q.variant,
      refresherId: "REF.BEAST_FORMULAS",
      promptText: q.promptText,
      promptLatex: q.promptLatex,
      choices: q.choices,
      hints: [
        "Test the formula with a tiny concrete example (like a triangle $n=3$ or $x^2 - 5x + 6 = 0$) if you hesitate.",
        "ACT does not provide a formula reference sheet—keep these locked in instant recall."
      ],
      steps: [{ latex: findCorrectChoice(q.choices).latex, annotation: "Exact ACT Beast Formula." }]
    });
  };

  GENERATORS["U0.S5"] = function (rng, seed, surface) {
    const setupFee = rng.pick([25, 35, 45, 50]);
    const monthly = rng.pick([18, 22, 24, 30]);
    const years = rng.pick([2, 3]);
    const months = years * 12;
    const total = setupFee + monthly * months;
    const trapYearTotal = setupFee + monthly * years;

    return finalizeProblem("U0.S5", seed, surface, {
      mode: "strategy",
      variant: "tgum_unit_trap",
      promptText: `A neighborhood gym opened in 2019 and charges a one-time registration fee of ${setupFee} dollars plus ${monthly} dollars per month. Using the T-G-U-M protocol, what is the **critical Unit Audit (Step U)** needed to find the total cost for **${years} years**?`,
      promptLatex: `\\text{Total} = ${setupFee} + ${monthly}m`,
      choices: makeOrderedChoices([
        { label: `Convert ${years} years into ${months} months before substituting into the monthly rate.`, isCorrect: true },
        { label: `Substitute m = ${years} directly because the rate is already given per billing period.`, tag: "word_unit_mismatch", feedback: `Multiplying $${monthly} by ${years} gives $${trapYearTotal}, which treats years as months.` },
        { label: `Multiply the $${setupFee} registration fee by ${months} months as well.`, tag: "word_unit_mismatch", feedback: "A one-time registration fee is added once (fixed value b), never multiplied by time." },
        { label: `Include the year 2019 as the starting value b in the linear equation.`, tag: "misread_target_expression", feedback: "'Opened in 2019' is narrative noise—strip it in Step G." }
      ]),
      hints: [
        "Step U (Unit Audit): Compare the rate's unit (per **month**) against the question's unit (**years**).",
        `Convert $${years}\\text{ years} \\times 12\\text{ months/year} = ${months}\\text{ months}$.`
      ],
      steps: [
        { latex: `${years}\\text{ years} = ${months}\\text{ months}`, annotation: "Step U: Reconcile years to months before plugging in." },
        { latex: `C = ${setupFee} + ${monthly}(${months}) = ${total}`, annotation: "Step M: Fixed fee once + monthly rate × months." }
      ],
      wordScaffold: {
        targetPrompt: "Step 1 — Read the final question first. What exact quantity are you solving for?",
        targetQuantity: `Total gym membership cost for ${years} years (in dollars)`,
        targetUnits: "dollars",
        noisePhrases: ["'opened in 2019' and 'neighborhood' are story background — ignore them."],
        cluePhrases: [
          { text: `one-time registration fee of $${setupFee}`, role: "Starting / Fixed Value (b)", mathPiece: `+ ${setupFee}` },
          { text: `$${monthly} per month`, role: "Rate per Unit (m)", mathPiece: `${monthly}m` },
          { text: `for ${years} years`, role: "Unit Trap — convert years to months!", mathPiece: `m = ${months}` }
        ],
        varPrompt: "What should the variable m represent (with units)?",
        varOptions: [
          { label: "Number of months of membership (months)", correct: true },
          { label: "Number of years of membership (years)", correct: false },
          { label: "Total membership cost (dollars)", correct: false }
        ],
        concreteCheck: {
          prompt: `Anchor with $m = 1$ month: what is the cost for 1 month?`,
          answer: `$${setupFee} + ${monthly}(1) = \\$${setupFee + monthly}$ — the registration fee is added once.`
        },
        translationSteps: [
          { english: `Fixed $${setupFee} fee plus $${monthly} per month`, mathLatex: `${monthly}m + ${setupFee}` },
          { english: `${years} years converted to months`, mathLatex: `m = ${months}` }
        ],
        modelCanonical: `${monthly}m + ${setupFee}`,
        modelLatex: `C = ${monthly}m + ${setupFee}`,
        unitLabel: "dollars",
        sanityQuestion: `Should a ${years}-year gym membership cost closer to $${trapYearTotal} or $${total}?`,
        sanityAnswer: `$${total} (${months} months × $${monthly}/mo is well over $${monthly * 10}).`,
        unitTrapCheck: "Always verify rate units (per month) match the substituted time unit (months)."
      }
    });
  };

  GENERATORS["U0.S6"] = function (rng, seed, surface) {
    const modePick = rng.int(0, 2);
    if (modePick === 0) {
      // "A less than B" trap
      const a = rng.int(4, 15);
      const k = rng.int(2, 5);
      const v = rng.pick(["n", "x", "p", "w"]);
      return finalizeProblem("U0.S6", seed, surface, {
        mode: "choice",
        variant: "less_than_order",
        promptText: `Which of the following algebraic expressions represents "$${a}$ less than $${k}$ times a number $${v}$"?`,
        promptLatex: `${a}\\text{ less than } ${k}${v}`,
        choices: makeOrderedChoices([
          { label: `${k}${v} - ${a}`, latex: `${k}${v} - ${a}`, isCorrect: true },
          { label: `${a} - ${k}${v}`, latex: `${a} - ${k}${v}`, tag: "less_than_order_flip", feedback: "'A less than B' reverses the reading order to B - A, not A - B." },
          { label: `${k}(${v} - ${a})`, latex: `${k}(${v} - ${a})`, tag: "less_than_order_flip", feedback: "Only the number is multiplied by " + k + ", not the difference." },
          { label: `${k}${v} < ${a}`, latex: `${k}${v} < ${a}`, tag: "less_than_order_flip", feedback: "'less than' without 'is' means subtraction, not an inequality (<)." }
        ]),
        hints: [
          "Test with a concrete number: '$5$ less than $12$' is $12 - 5 = 7$, not $5 - 12$.",
          "Reverse the order around the phrase 'less than'."
        ],
        steps: [
          { latex: `${k}\\text{ times } ${v} \\to ${k}${v}`, annotation: "Translate the base quantity first." },
          { latex: `${a}\\text{ less than } ${k}${v} \\to ${k}${v} - ${a}`, annotation: "Subtract " + a + " from the base quantity." }
        ],
        wordScaffold: {
          targetPrompt: "Translate the English phrase into an algebraic expression.",
          targetQuantity: `Expression for "${a} less than ${k} times ${v}"`,
          targetUnits: "algebraic expression",
          cluePhrases: [
            { text: `${k} times a number ${v}`, role: "Base Product", mathPiece: `${k}${v}` },
            { text: `${a} less than`, role: "Order-Flip Trap — subtract AFTER the base!", mathPiece: `- ${a}` }
          ],
          varPrompt: `What does ${v} represent?`,
          varOptions: [
            { label: "The unknown number", correct: true },
            { label: "The final difference", correct: false }
          ],
          modelCanonical: `${k}${v} - ${a}`,
          modelLatex: `${k}${v} - ${a}`,
          sanityQuestion: `If ${v} = 10, what is ${a} less than ${k}(10)?`,
          sanityAnswer: `${k * 10} - ${a} = ${k * 10 - a}.`
        }
      });
    } else if (modePick === 1) {
      // "at most" vs "at least"
      const rate = rng.int(8, 20);
      const base = rng.int(15, 45);
      const cap = base + rate * rng.int(5, 10);
      const isAtMost = rng.int(0, 1) === 0;
      const phrase = isAtMost ? "at most" : "at least";
      const sym = isAtMost ? "\\le" : "\\ge";
      const wrongSym = isAtMost ? "\\ge" : "\\le";
      const strictSym = isAtMost ? "<" : ">";
      return finalizeProblem("U0.S6", seed, surface, {
        mode: "choice",
        variant: "boundary_inequality",
        promptText: `A club pays a flat rental fee of ${base} dollars plus ${rate} dollars per guest $g$. The total cost must be **${phrase}** ${cap} dollars. Which inequality models this constraint?`,
        promptLatex: `\\text{Total must be ${phrase} } ${cap}\\text{ dollars}`,
        choices: makeOrderedChoices([
          { label: `${rate}g + ${base} ${isAtMost ? "<=" : ">="} ${cap}`, latex: `${rate}g + ${base} ${sym} ${cap}`, isCorrect: true },
          { label: `${rate}g + ${base} ${isAtMost ? ">=" : "<="} ${cap}`, latex: `${rate}g + ${base} ${wrongSym} ${cap}`, tag: "less_than_order_flip", feedback: `'${phrase}' means ${isAtMost ? "less than or equal to (≤)" : "greater than or equal to (≥)"}.` },
          { label: `${rate}g + ${base} ${isAtMost ? "<" : ">"} ${cap}`, latex: `${rate}g + ${base} ${strictSym} ${cap}`, tag: "less_than_order_flip", feedback: `'${phrase}' includes the boundary value ${cap}, so use an inclusive sign.` },
          { label: `${base}g + ${rate} ${isAtMost ? "<=" : ">="} ${cap}`, latex: `${base}g + ${rate} ${sym} ${cap}`, tag: "word_unit_mismatch", feedback: "Do not swap the per-guest rate with the flat rental fee." }
        ]),
        hints: [
          `Ask yourself: is spending exactly ${cap} dollars allowed by "${phrase}"? Yes -> inclusive sign.`,
          `"at most" = $\\le$; "at least" = $\\ge$.`
        ],
        steps: [
          { latex: `${rate}g + ${base} ${sym} ${cap}`, annotation: `Flat fee (${base}) + rate (${rate}g), constrained by '${phrase}'.` }
        ],
        wordScaffold: {
          targetPrompt: "Identify the inequality sign and match rate vs. fixed fee.",
          targetQuantity: "Inequality modeling total club cost",
          targetUnits: "dollars",
          cluePhrases: [
            { text: `flat rental fee of $${base}`, role: "Starting / Fixed Value (b)", mathPiece: `+ ${base}` },
            { text: `$${rate} per guest`, role: "Rate per Unit (m)", mathPiece: `${rate}g` },
            { text: `${phrase} $${cap}`, role: "Boundary Trap — inclusive inequality!", mathPiece: `${sym} ${cap}` }
          ],
          varPrompt: "What does g represent?",
          varOptions: [
            { label: "Number of guests", correct: true },
            { label: "Total cost in dollars", correct: false }
          ],
          modelCanonical: `${rate}g + ${base} ${isAtMost ? "<=" : ">="} ${cap}`,
          modelLatex: `${rate}g + ${base} ${sym} ${cap}`,
          sanityQuestion: `Does $g = 0$ give a cost of $${base}?`,
          sanityAnswer: `Yes: ${rate}(0) + ${base} = ${base}.`
        }
      });
    } else {
      // Setup-only overtime / twice-the-sum parentheses trap
      const regRate = rng.pick([14, 16, 18, 20]);
      const otRate = Math.round(regRate * 1.5);
      return finalizeProblem("U0.S6", seed, surface, {
        mode: "choice",
        variant: "overtime_setup_only",
        promptText: `A technician earns ${regRate} dollars per hour for the first $40$ hours worked in a week and ${otRate} dollars per hour for each hour worked over $40$. For a week in which the technician works $h$ hours (where $h > 40$), which expression gives the technician's total weekly pay, in dollars?`,
        promptLatex: `h > 40\\text{ hours}`,
        choices: makeOrderedChoices([
          { label: `${regRate}(40) + ${otRate}(h - 40)`, latex: `${regRate}(40) + ${otRate}(h - 40)`, isCorrect: true },
          { label: `${regRate}(40) + ${otRate}h`, latex: `${regRate}(40) + ${otRate}h`, tag: "word_unit_mismatch", feedback: "Only the hours OVER 40 earn the overtime rate, so multiply by (h - 40), not h." },
          { label: `${regRate}h + ${otRate}(h - 40)`, latex: `${regRate}h + ${otRate}(h - 40)`, tag: "word_unit_mismatch", feedback: "This double-counts the overtime hours at both the regular and overtime rates." },
          { label: `(${regRate} + ${otRate})(h - 40)`, latex: `(${regRate} + ${otRate})(h - 40)`, tag: "less_than_order_flip", feedback: "The first 40 hours are paid at $" + regRate + "/hr, not dropped." }
        ]),
        hints: [
          "Split total hours $h$ into two non-overlapping pieces: the first $40$ hours and the remaining $(h - 40)$ overtime hours.",
          "Test $h = 41$: pay must equal $40$ regular hours plus $1$ overtime hour."
        ],
        steps: [
          { latex: `\\text{Regular} = ${regRate}(40), \\quad \\text{Overtime} = ${otRate}(h - 40)`, annotation: "Only hours beyond 40 earn overtime." },
          { latex: `\\text{Total} = ${regRate}(40) + ${otRate}(h - 40)`, annotation: "Add both non-overlapping pay blocks." }
        ],
        wordScaffold: {
          targetPrompt: "Write the setup-only expression for total weekly pay.",
          targetQuantity: "Total weekly pay for h > 40 hours (dollars)",
          targetUnits: "dollars",
          cluePhrases: [
            { text: `$${regRate} per hour for the first 40 hours`, role: "Fixed Base Block", mathPiece: `${regRate}(40)` },
            { text: `each hour worked over 40`, role: "Boundary Trap — overtime hours = (h - 40), not h!", mathPiece: `${otRate}(h - 40)` }
          ],
          varPrompt: "If h = 42, how many hours are paid at the overtime rate?",
          varOptions: [
            { label: "2 hours (h - 40)", correct: true },
            { label: "42 hours (h)", correct: false }
          ],
          modelCanonical: `${regRate}(40) + ${otRate}(h - 40)`,
          modelLatex: `${regRate}(40) + ${otRate}(h - 40)`,
          sanityQuestion: "If h = 41, what should the expression equal?",
          sanityAnswer: `$${regRate * 40 + otRate}.`
        }
      });
    }
  };

  // ---- UNIT 1: NUMBER & QUANTITY (5 Skills) ----

  GENERATORS["U1.S1"] = function (rng, seed, surface) {
    const sub = rng.int(0, 2);
    if (sub === 0) {
      // LCM / GCF
      const base = rng.pick([2, 3, 4, 6]);
      const p = rng.pick([3, 5, 7]);
      const q = rng.pick([2, 4, 5]);
      const a = base * p;
      const b = base * q;
      const ans = lcm(a, b);
      const g = gcd(a, b);
      const isChoice = surface === "desktop" && rng.int(0, 1) === 0;
      return finalizeProblem("U1.S1", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "lcm_pair",
        promptText: `What is the least common multiple (LCM) of $${a}$ and $${b}$?`,
        promptLatex: `\\operatorname{lcm}(${a}, ${b})`,
        answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: String(ans) },
        choices: isChoice ? makeNumericChoices(ans, String(ans), [
          { val: g, tag: "misread_target_expression", feedback: `${g} is the GCF (greatest common factor), not the LCM.` },
          { val: a * b, tag: "misread_target_expression", feedback: `${a * b} is the product a × b, which is not the LEAST common multiple.` },
          { val: ans * 2, tag: "misread_target_expression", feedback: "Divide the product by the GCF to get the least common multiple." }
        ]) : null,
        hints: [
          `Use $\\operatorname{lcm}(a,b) = \\frac{a \\cdot b}{\\gcd(a,b)}$.`,
          `$\\gcd(${a}, ${b}) = ${g}$, so $\\operatorname{lcm} = \\frac{${a} \\cdot ${b}}{${g}}$.`
        ],
        steps: [
          { latex: `\\gcd(${a}, ${b}) = ${g}`, annotation: "Find the greatest common factor first." },
          { latex: `\\operatorname{lcm}(${a}, ${b}) = \\frac{${a} \\times ${b}}{${g}} = ${ans}`, annotation: "Divide the product by the GCF." }
        ]
      });
    } else if (sub === 1) {
      // Repeating decimal digit cycle (Enhanced ACT archetype)
      const digits = rng.pick([[2, 7, 4, 9], [1, 5, 8, 3], [3, 6, 1, 8], [4, 2, 9, 5]]);
      const pos = rng.int(35, 99);
      const rem = pos % 4;
      const ansDigit = digits[rem === 0 ? 3 : rem - 1];
      const blockStr = digits.join("");
      const isChoice = surface === "desktop" && rng.int(0, 1) === 0;
      return finalizeProblem("U1.S1", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "repeating_decimal_cycle",
        promptText: `In the repeating decimal $0.\\overline{${blockStr}}$, what is the $${pos}$th digit to the right of the decimal point?`,
        promptLatex: `0.\\overline{${blockStr}} \\quad (\\text{digit } ${pos})`,
        answer: isChoice ? undefined : { type: "number", canonical: String(ansDigit), latex: String(ansDigit) },
        choices: isChoice ? makeNumericChoices(ansDigit, String(ansDigit), digits.filter((d) => d !== ansDigit).map((d) => ({
          val: d, tag: "imaginary_power_cycle", feedback: `Divide ${pos} by the cycle length 4 and match the remainder (${rem === 0 ? "0 -> 4th digit" : rem}).`
        }))) : null,
        hints: [
          "The repeating block has length $4$. Divide the target position by $4$ and find the remainder.",
          `$${pos} = 4(${Math.floor(pos / 4)}) + ${rem}$. Remainder $1, 2, 3, 0$ maps to positions $1, 2, 3, 4$.`
        ],
        steps: [
          { latex: `${pos} \\equiv ${rem} \\pmod{4}`, annotation: "Find the remainder upon dividing by the 4-digit period." },
          { latex: `\\text{Digit } ${pos} = ${ansDigit}`, annotation: "Read the corresponding digit in the repeating block." }
        ]
      });
    } else {
      // Closure / parity or scientific notation quotient (keypad-safe integer on mobile)
      const p1 = rng.int(5, 9);
      const p2 = rng.int(2, 4);
      const c2 = rng.pick([2, 3, 4]);
      const c1 = c2 * rng.pick([2, 3]);
      const coeff = c1 / c2;
      const expDiff = p1 - p2;
      const ans = coeff * Math.pow(10, expDiff);
      if (surface === "desktop") {
        // Enhanced ACT Closure & Parity reasoning
        const k = rng.int(7, 29);
        return finalizeProblem("U1.S1", seed, surface, {
          mode: "choice",
          variant: "irrational_closure",
          promptText: `Let $x$ be an irrational number. Which of the following statements about the value of $${k} + x$ **must** be true?`,
          promptLatex: `${k} + x \\quad (x \\text{ irrational})`,
          choices: makeOrderedChoices([
            { label: `${k} + x is always an irrational number.`, isCorrect: true },
            { label: `${k} + x is always a rational number.`, tag: "misread_target_expression", feedback: "A rational number plus an irrational number can never be rational." },
            { label: `${k} + x is rational if and only if x is negative.`, tag: "misread_target_expression", feedback: "Adding a nonzero rational to any irrational (positive or negative) stays irrational." },
            { label: `${k} + x must be an integer greater than ${k}.`, tag: "misread_target_expression", feedback: "An irrational number is never an integer and can be negative." }
          ]),
          hints: [
            "Suppose for contradiction that $" + k + " + x = r$ were rational. Then $x = r - " + k + "$ would be rational!",
            "The sum of a rational number and an irrational number is ALWAYS irrational."
          ],
          steps: [
            { latex: `\\text{Rational} + \\text{Irrational} = \\text{Irrational}`, annotation: "Closed under subtraction of rationals, so the sum must remain irrational." }
          ]
        });
      }
      return finalizeProblem("U1.S1", seed, surface, {
        mode: "keypad",
        variant: "sci_notation_quotient",
        promptText: `Evaluate $\\frac{${c1} \\times 10^{${p1}}}{${c2} \\times 10^{${p2}}}$ as a standard integer.`,
        promptLatex: `\\frac{${c1} \\times 10^{${p1}}}{${c2} \\times 10^{${p2}}}`,
        answer: { type: "number", canonical: String(ans), latex: String(ans) },
        hints: [
          "Divide the leading coefficients and subtract the powers of $10$.",
          `$\\frac{${c1}}{${c2}} = ${coeff}$ and $10^{${p1}-${p2}} = 10^{${expDiff}}$.`
        ],
        steps: [
          { latex: `\\frac{${c1}}{${c2}} \\times 10^{${p1}-${p2}} = ${coeff} \\times 10^{${expDiff}} = ${ans}`, annotation: "Divide coefficients and subtract exponents." }
        ]
      });
    }
  };

  GENERATORS["U1.S2"] = function (rng, seed, surface) {
    // |ax + b| = c -> two integer solutions or sum/product of solutions
    const a = rng.pick([1, 2, 3]);
    const r1 = rng.int(-6, 4);
    const step = rng.int(2, 6);
    const r2 = r1 + 2 * step;
    const mid = (r1 + r2) / 2;
    const b = -a * mid;
    const c = a * step;
    const eqLatex = `|${fmtLinearLatex(a, b, "x")}| = ${c}`;

    if (surface === "mobile") {
      // Keypad-reachable solution set "r1,r2" (uses only digits, '-', ',')
      const canonical = `${r1},${r2}`;
      return finalizeProblem("U1.S2", seed, surface, {
        mode: "keypad",
        variant: "abs_two_branch_set",
        refresherId: "REF.FRAC_PCT",
        promptText: `Solve for all real values of $x$ (separate multiple solutions with a comma):`,
        promptLatex: eqLatex,
        answer: { type: "solution_set", canonical, latex: `\\{${r1}, ${r2}\\}` },
        answerCanonicalMobile: canonical,
        misconceptions: [
          { tag: "abs_missing_neg_branch", match: String(r2), feedback: "You found only the positive branch! Set the inside equal to both +c and -c." }
        ],
        hints: [
          `Split into two equations: $${fmtLinearLatex(a, b)} = ${c}$ and $${fmtLinearLatex(a, b)} = -${c}$.`,
          `Solve both branches to get $x = ${r1}$ and $x = ${r2}$.`
        ],
        steps: [
          { latex: `${fmtLinearLatex(a, b)} = ${c} \\implies x = ${r2}`, annotation: "Positive branch." },
          { latex: `${fmtLinearLatex(a, b)} = -${c} \\implies x = ${r1}`, annotation: "Negative branch." }
        ]
      });
    }

    const sumRoots = r1 + r2;
    return finalizeProblem("U1.S2", seed, surface, {
      mode: "choice",
      variant: "abs_sum_of_solutions",
      refresherId: "REF.FRAC_PCT",
      promptText: `What is the **sum** of all real solutions to the equation $${eqLatex}$?`,
      promptLatex: eqLatex,
      choices: makeNumericChoices(sumRoots, String(sumRoots), [
        { val: r2, tag: "abs_missing_neg_branch", feedback: `You only used the positive branch ($x = ${r2}$) and dropped the negative branch ($x = ${r1}$).` },
        { val: r2 - r1, tag: "misread_target_expression", feedback: "The prompt asks for the SUM of the two solutions, not their difference." },
        { val: -sumRoots, tag: "abs_missing_neg_branch", feedback: "Check the signs when isolating x in each branch." }
      ]),
      hints: [
        `Split $|${fmtLinearLatex(a, b)}| = ${c}$ into $+${c}$ and $-${c}$.`,
        `Add both solutions: $${r1} + (${r2}) = ${sumRoots}$.`
      ],
      steps: [
        { latex: `${fmtLinearLatex(a, b)} = \\pm ${c}`, annotation: "Write both the positive and negative branches." },
        { latex: `x = ${r2} \\text{ or } x = ${r1} \\implies ${r1} + (${r2}) = ${sumRoots}`, annotation: "Sum both solutions." }
      ]
    });
  };

  GENERATORS["U1.S3"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Rational exponent evaluation a^(m/n)
      const pairs = [
        { base: 8, den: 3, num: 2, root: 2, ans: 4 },
        { base: 16, den: 4, num: 3, root: 2, ans: 8 },
        { base: 27, den: 3, num: 2, root: 3, ans: 9 },
        { base: 9, den: 2, num: 3, root: 3, ans: 27 },
        { base: 32, den: 5, num: 3, root: 2, ans: 8 },
        { base: 25, den: 2, num: 3, root: 5, ans: 125 }
      ];
      const p = rng.pick(pairs);
      return finalizeProblem("U1.S3", seed, surface, {
        mode: "choice",
        variant: "rational_exponent_eval",
        refresherId: "REF.FRAC_PCT",
        promptText: `What is the value of $${p.base}^{\\frac{${p.num}}{${p.den}}}$?`,
        promptLatex: `${p.base}^{\\frac{${p.num}}{${p.den}}}`,
        choices: makeNumericChoices(p.ans, String(p.ans), [
          { val: Math.round((p.base * p.num) / p.den), tag: "misread_target_expression", feedback: "Do not multiply the base by the fractional exponent—take the root first." },
          { val: p.root * p.num, tag: "misread_target_expression", feedback: `Raise the ${p.den}th root (${p.root}) to the power ${p.num}, do not multiply ${p.root} × ${p.num}.` },
          { val: p.ans * p.root, tag: "misread_target_expression", feedback: `The numerator ${p.num} is the exponent on ${p.root}: ${p.root}^${p.num} = ${p.ans}.` }
        ]),
        hints: [
          `Rewrite $a^{m/n}$ as $(\\sqrt[n]{a})^m$—always take the root first to keep numbers small.`,
          `$\\sqrt[${p.den}]{${p.base}} = ${p.root}$, then raise to the power $${p.num}$.`
        ],
        steps: [
          { latex: `${p.base}^{\\frac{${p.num}}{${p.den}}} = (\\sqrt[${p.den}]{${p.base}})^{${p.num}} = ${p.root}^{${p.num}} = ${p.ans}`, annotation: "Root first, then power." }
        ]
      });
    }
    // Simplify exact radical sqrt(k^2 * m) — enforce k !== m and square-free distractors
    const k = rng.pick([2, 3, 5, 6]);
    const mPool = [2, 3, 5, 7].filter((v) => v !== k);
    const m = rng.pick(mPool);
    const altRad = rng.pick([2, 3, 5, 6, 7, 10].filter((v) => v !== m && v !== k));
    const n = k * k * m;
    return finalizeProblem("U1.S3", seed, surface, {
      mode: "choice",
      variant: "exact_radical_simplify",
      refresherId: "REF.FRAC_PCT",
      promptText: `Which of the following expressions is equivalent to $\\sqrt{${n}}$?`,
      promptLatex: `\\sqrt{${n}}`,
      choices: makeOrderedChoices([
        { label: `${k}√${m}`, latex: `${k}\\sqrt{${m}}`, isCorrect: true },
        { label: `${m}√${k}`, latex: `${m}\\sqrt{${k}}`, tag: "misread_target_expression", feedback: `Pull out the square root of the perfect square (${k}² -> ${k}), leaving ${m} inside.` },
        { label: `${k * k}√${m}`, latex: `${k * k}\\sqrt{${m}}`, tag: "misread_target_expression", feedback: `Remember to take the square root of ${k * k} when moving it outside the radical.` },
        { label: `${k}√${altRad}`, latex: `${k}\\sqrt{${altRad}}`, tag: "misread_target_expression", feedback: `Check your factoring: ${n} = ${k * k} × ${m}.` }
      ]),
      hints: [
        `Factor out the largest perfect square dividing $${n}$.`,
        `$${n} = ${k * k} \\cdot ${m} \\implies \\sqrt{${k * k}}\\cdot\\sqrt{${m}} = ${k}\\sqrt{${m}}$.`
      ],
      steps: [
        { latex: `\\sqrt{${n}} = \\sqrt{${k * k} \\cdot ${m}} = ${k}\\sqrt{${m}}`, annotation: "Extract the largest perfect square factor." }
      ]
    });
  };

  GENERATORS["U1.S4"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Powers of i mod 4 (mobile keypad-safe: 1, -1, i, -i)
      const exp = rng.int(17, 99);
      const rem = exp % 4;
      const ansMap = ["1", "i", "-1", "-i"];
      const ans = ansMap[rem];
      const isChoice = surface === "desktop";
      return finalizeProblem("U1.S4", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "power_of_i",
        promptText: `What is the value of $i^{${exp}}$? (Note: $i^2 = -1$)`,
        promptLatex: `i^{${exp}}`,
        answer: isChoice ? undefined : { type: "complex", canonical: ans, latex: ans },
        answerCanonicalMobile: ans,
        choices: isChoice ? makeOrderedChoices([
          { label: "-1", latex: "-1", isCorrect: ans === "-1", tag: "imaginary_power_cycle", feedback: `Divide ${exp} by 4: remainder ${rem} gives ${ans}.` },
          { label: "-i", latex: "-i", isCorrect: ans === "-i", tag: "imaginary_power_cycle", feedback: `Divide ${exp} by 4: remainder ${rem} gives ${ans}.` },
          { label: "i", latex: "i", isCorrect: ans === "i", tag: "imaginary_power_cycle", feedback: `Divide ${exp} by 4: remainder ${rem} gives ${ans}.` },
          { label: "1", latex: "1", isCorrect: ans === "1", tag: "imaginary_power_cycle", feedback: `Divide ${exp} by 4: remainder ${rem} gives ${ans}.` }
        ]) : null,
        hints: [
          "Powers of $i$ repeat every $4$: $i^1=i,\\; i^2=-1,\\; i^3=-i,\\; i^4=1$.",
          `Divide $${exp}$ by $4$: remainder is $${rem}$. (If using ACT Desmos Complex Mode, remember to manually click **Degrees** after turning Complex Mode OFF.)`
        ],
        steps: [
          { latex: `${exp} = 4(${Math.floor(exp / 4)}) + ${rem}`, annotation: "Reduce the exponent modulo 4." },
          { latex: `i^{${exp}} = i^{${rem}} = ${ans}`, annotation: "Match the remainder in the 4-step cycle." }
        ]
      });
    }
    // Conjugate product (a + bi)(a - bi) = a^2 + b^2 (mobile keypad-safe positive integer!)
    const a = rng.int(2, 7);
    const b = rng.int(2, 6);
    const ans = a * a + b * b;
    const trapSub = a * a - b * b;
    const isChoice = surface === "desktop";
    return finalizeProblem("U1.S4", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "complex_conjugate_prod",
      promptText: `What is the value of $(${a} + ${b}i)(${a} - ${b}i)$? (Note: $i^2 = -1$)`,
      promptLatex: `(${a} + ${b}i)(${a} - ${b}i)`,
      answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: String(ans) },
      answerCanonicalMobile: String(ans),
      misconceptions: [
        { tag: "imaginary_power_cycle", match: String(trapSub), feedback: `Remember i² = -1, so -${b * b}i² becomes +${b * b}.` }
      ],
      choices: isChoice ? makeNumericChoices(ans, String(ans), [
        { val: trapSub, tag: "imaginary_power_cycle", feedback: `Because i² = -1, ${a}² - ${b}²i² = ${a * a} + ${b * b} = ${ans}.` },
        { val: a + b, tag: "misread_target_expression", feedback: "Multiply the binomials; do not just add a and b." },
        { val: 2 * a * b, tag: "imaginary_power_cycle", feedback: "The cross terms +abi and -abi cancel out completely." }
      ]) : null,
      hints: [
        `Use $(a + bi)(a - bi) = a^2 - b^2 i^2 = a^2 + b^2$.`,
        `Substitute $a = ${a}$ and $b = ${b}$: $${a * a} + ${b * b} = ${ans}$. (If verifying in ACT Desmos Complex Mode, reset back to **Degrees** afterward.)`
      ],
      steps: [
        { latex: `(${a} + ${b}i)(${a} - ${b}i) = ${a}^2 - (${b}i)^2 = ${a * a} - ${b * b}(-1) = ${ans}`, annotation: "Replace i² with -1." }
      ]
    });
  };

  GENERATORS["U1.S5"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // 2x2 Determinant ad - bc
      const a = rng.nonZeroInt(-6, 7);
      const b = rng.nonZeroInt(-5, 6);
      const c = rng.nonZeroInt(-5, 6);
      const d = rng.nonZeroInt(-6, 7);
      const det = a * d - b * c;
      const trapAdd = a * d + b * c;
      const trapSwap = b * c - a * d;
      const isChoice = surface === "desktop";
      return finalizeProblem("U1.S5", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "matrix_det_2x2",
        promptText: `What is the determinant of the $2 \\times 2$ matrix shown below?`,
        promptLatex: `\\det\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}`,
        svgData: { type: "matrix-grid", kind: "matrix", rows: [[a, b], [c, d]], label: "A" },
        answer: isChoice ? undefined : { type: "number", canonical: String(det), latex: String(det) },
        answerCanonicalMobile: String(det),
        misconceptions: [
          { tag: "matrix_dim_mismatch", match: String(trapAdd), feedback: "Subtract the anti-diagonal product bc from ad: det = ad - bc." }
        ],
        choices: isChoice ? makeNumericChoices(det, String(det), [
          { val: trapAdd, tag: "matrix_dim_mismatch", feedback: "Determinant is ad - bc, not ad + bc." },
          { val: trapSwap, tag: "matrix_dim_mismatch", feedback: "Start with the main diagonal ad first: ad - bc." },
          { val: a * b - c * d, tag: "matrix_dim_mismatch", feedback: "Multiply diagonally (ad and bc), not across rows." }
        ]) : null,
        hints: [
          "For $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$, the determinant is $ad - bc$.",
          `Compute $(${a})(${d}) - (${b})(${c}) = ${a * d} - (${b * c}) = ${det}$.`
        ],
        steps: [
          { latex: `\\det = (${a})(${d}) - (${b})(${c}) = ${a * d} - (${b * c}) = ${det}`, annotation: "Main diagonal minus anti-diagonal." }
        ]
      });
    }
    // Vector magnitude using Pythagorean triple (keypad-safe integer!)
    const triple = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
    const sx = rng.pick([-1, 1]);
    const sy = rng.pick([-1, 1]);
    const vx = sx * triple[0];
    const vy = sy * triple[1];
    const mag = triple[2];
    const isChoice = surface === "desktop";
    return finalizeProblem("U1.S5", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "vector_magnitude",
      promptText: `In the standard $(x,y)$ coordinate plane, vector $\\vec{v} = \\langle ${vx}, ${vy} \\rangle$ has initial point at the origin. What is the magnitude $\\|\\vec{v}\\|$, in coordinate units?`,
      promptLatex: `\\vec{v} = \\langle ${vx}, ${vy} \\rangle`,
      svgData: { type: "matrix-grid", kind: "vector", vx, vy },
      answer: isChoice ? undefined : { type: "number", canonical: String(mag), latex: String(mag) },
      answerCanonicalMobile: String(mag),
      choices: isChoice ? makeNumericChoices(mag, String(mag), [
        { val: Math.abs(vx) + Math.abs(vy), tag: "misread_target_expression", feedback: "Magnitude is √(vx² + vy²), not |vx| + |vy|." },
        { val: mag * mag, tag: "circle_radius_not_squared", feedback: "Remember to take the square root of vx² + vy²." },
        { val: Math.abs(Math.abs(vy) - Math.abs(vx)), tag: "misread_target_expression", feedback: "Square both components and add before taking the square root." }
      ]) : null,
      hints: [
        "Use $\\|\\vec{v}\\| = \\sqrt{v_x^2 + v_y^2}$.",
        `$\\sqrt{(${vx})^2 + (${vy})^2} = \\sqrt{${vx * vx + vy * vy}} = ${mag}$.`
      ],
      steps: [
        { latex: `\\|\\vec{v}\\| = \\sqrt{(${vx})^2 + (${vy})^2} = \\sqrt{${mag * mag}} = ${mag}`, annotation: "Recognize the Pythagorean triple." }
      ]
    });
  };

  // ---- UNIT 2: INTEGRATING ESSENTIAL SKILLS — RATES, RATIOS & PERCENTS (5 Skills) ----

  GENERATORS["U2.S1"] = function (rng, seed, surface) {
    const a = rng.int(2, 5);
    const b = rng.int(3, 7);
    const g = gcd(a, b);
    const ra = a / g;
    const rb = b / g;
    const k = rng.int(4, 12);
    const total = (ra + rb) * k;
    const partA = ra * k;
    const trapPartToPart = Math.round((ra / rb) * total);
    const isChoice = surface === "desktop";

    return finalizeProblem("U2.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "part_to_whole_ratio",
      refresherId: "REF.FRAC_PCT",
      promptText: `In a high school marching band of $${total}$ students, the ratio of brass players to percussionists is $${ra}:${rb}$. How many brass players are in the band?`,
      promptLatex: `\\text{Ratio } ${ra}:${rb}, \\quad \\text{Total} = ${total}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(partA), latex: String(partA) },
      answerCanonicalMobile: String(partA),
      misconceptions: [
        { tag: "part_to_part_vs_whole", match: String(rb * k), feedback: `That is the number of percussionists (${rb}k); the prompt asks for brass players (${ra}k).` }
      ],
      choices: isChoice ? makeNumericChoices(partA, String(partA), [
        { val: rb * k, tag: "misread_target_expression", feedback: `You found the second group (${rb} parts) instead of brass players (${ra} parts).` },
        { val: trapPartToPart !== partA ? trapPartToPart : partA + k, tag: "part_to_part_vs_whole", feedback: `Divide by the TOTAL parts (${ra} + ${rb} = ${ra + rb}), not just ${rb}.` },
        { val: k, tag: "misread_target_expression", feedback: `${k} is the multiplier per part; multiply by ${ra} to get brass players.` }
      ]) : null,
      hints: [
        `Add the ratio parts to get total parts: $${ra} + ${rb} = ${ra + rb}$.`,
        `One part equals $\\frac{${total}}{${ra + rb}} = ${k}$, so brass players $= ${ra} \\times ${k} = ${partA}$.`
      ],
      steps: [
        { latex: `${ra}k + ${rb}k = ${total} \\implies ${ra + rb}k = ${total} \\implies k = ${k}`, annotation: "Solve for the common scale factor k." },
        { latex: `\\text{Brass} = ${ra}(${k}) = ${partA}`, annotation: "Multiply by the brass ratio part." }
      ],
      wordScaffold: {
        targetPrompt: "What exact subgroup count is the question asking for?",
        targetQuantity: "Number of brass players",
        targetUnits: "students",
        cluePhrases: [
          { text: `total of ${total} students`, role: "Whole Pool", mathPiece: `= ${total}` },
          { text: `ratio of brass to percussion is ${ra}:${rb}`, role: "Part-to-Whole Trap — total parts = " + (ra + rb) + "!", mathPiece: `${ra}k + ${rb}k` }
        ],
        varPrompt: "What fraction of the entire band plays brass?",
        varOptions: [
          { label: `${ra}/${ra + rb}`, correct: true },
          { label: `${ra}/${rb}`, correct: false }
        ],
        modelCanonical: `${ra}k + ${rb}k = ${total}`,
        modelLatex: `\\frac{${ra}}{${ra + rb}} \\cdot ${total} = ${partA}`,
        sanityQuestion: `Must the number of brass players be less than the total ${total}?`,
        sanityAnswer: `Yes, ${partA} < ${total}.`
      }
    });
  };

  GENERATORS["U2.S2"] = function (rng, seed, surface) {
    if (surface === "desktop" && rng.int(0, 1) === 0) {
      // Enhanced ACT Unitless Dimensional Analysis archetype
      return finalizeProblem("U2.S2", seed, surface, {
        mode: "choice",
        variant: "dimensional_analysis",
        promptText: `In a warehouse shipping formula $k = \\frac{c}{n \\cdot w}$, $c$ is the total cost in dollars, $n$ is the number of crates, and $w$ is the weight per crate in pounds. What are the units of $k$?`,
        promptLatex: `k = \\frac{c}{n \\cdot w}`,
        choices: makeOrderedChoices([
          { label: "dollars per pound", isCorrect: true },
          { label: "pounds per dollar", tag: "word_unit_mismatch", feedback: "Dollars (c) is in the numerator, and pounds (n·w) is in the denominator." },
          { label: "dollars per crate", tag: "word_unit_mismatch", feedback: "The crates unit cancels: crates × (pounds/crate) = pounds." },
          { label: "dollar-pounds", tag: "word_unit_mismatch", feedback: "Weight is in the denominator, so divide rather than multiply." }
        ]),
        hints: [
          "Substitute each variable's unit directly into $\\frac{c}{n \\cdot w}$.",
          "$n \\cdot w$ has units $\\text{crates} \\times \\frac{\\text{pounds}}{\\text{crate}} = \\text{pounds}$."
        ],
        steps: [
          { latex: `\\frac{\\text{dollars}}{\\text{crates} \\cdot \\frac{\\text{pounds}}{\\text{crate}}} = \\frac{\\text{dollars}}{\\text{pound}}`, annotation: "Cancel 'crates' in the denominator." }
        ],
        wordScaffold: {
          targetPrompt: "Find the resulting compound unit for k.",
          targetQuantity: "Units of constant k",
          targetUnits: "dollars per pound",
          cluePhrases: [
            { text: "c is total cost in dollars", role: "Numerator Unit", mathPiece: "\\text{dollars}" },
            { text: "n crates × w pounds per crate", role: "Unit Trap — crates cancel out!", mathPiece: "\\text{pounds}" }
          ],
          varPrompt: "What unit remains in the denominator after multiplying n · w?",
          varOptions: [
            { label: "pounds", correct: true },
            { label: "crates", correct: false }
          ],
          modelCanonical: "dollars/pound",
          modelLatex: "\\frac{\\text{dollars}}{\\text{pound}}",
          sanityQuestion: "Does dividing total cost by total pounds give cost per pound?",
          sanityAnswer: "Yes: dollars per pound."
        }
      });
    }
    // Rate + time conversion (minutes -> hours)
    const speed = rng.pick([48, 54, 60, 66, 72]);
    const mins = rng.pick([20, 30, 40, 45, 50]);
    const dist = (speed * mins) / 60;
    const isChoice = surface === "desktop";
    return finalizeProblem("U2.S2", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "rate_minutes_to_hours",
      promptText: `A delivery van travels at a constant speed of $${speed}$ miles per hour for **$${mins}$ minutes**. How many miles does the van travel?`,
      promptLatex: `${speed}\\text{ mph for } ${mins}\\text{ min}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(dist), latex: String(dist) },
      answerCanonicalMobile: String(dist),
      choices: isChoice ? makeNumericChoices(dist, String(dist), [
        { val: speed * mins, tag: "word_unit_mismatch", feedback: "You multiplied miles per HOUR by MINUTES without dividing by 60." },
        { val: Number((speed / (mins / 60)).toFixed(2)), tag: "misread_target_expression", feedback: "Distance = rate × time, not rate ÷ time." },
        { val: dist + 10, tag: "word_unit_mismatch", feedback: `Convert ${mins} minutes to ${mins}/60 hours before multiplying by ${speed}.` }
      ]) : null,
      hints: [
        `Unit Audit: speed is in miles per **hour**, but time is in **minutes**.`,
        `Convert $${mins}\\text{ min} = \\frac{${mins}}{60}\\text{ hr}$, then multiply by $${speed}$.`
      ],
      steps: [
        { latex: `t = \\frac{${mins}}{60}\\text{ hr}, \\quad d = ${speed} \\cdot \\frac{${mins}}{60} = ${dist}\\text{ miles}`, annotation: "Convert minutes to hours first." }
      ],
      wordScaffold: {
        targetPrompt: "What distance (in miles) are we solving for?",
        targetQuantity: "Miles traveled",
        targetUnits: "miles",
        cluePhrases: [
          { text: `${speed} miles per hour`, role: "Rate per Hour", mathPiece: `${speed}` },
          { text: `${mins} minutes`, role: "Unit Trap — convert minutes to hours (/60)!", mathPiece: `\\frac{${mins}}{60}` }
        ],
        varPrompt: `How many hours is ${mins} minutes?`,
        varOptions: [
          { label: `${mins}/60 hours`, correct: true },
          { label: `${mins} hours`, correct: false }
        ],
        modelCanonical: `${speed}*(${mins}/60)`,
        modelLatex: `d = ${speed} \\cdot \\frac{${mins}}{60} = ${dist}`,
        sanityQuestion: `Since ${mins} minutes is less than 1 hour, must the distance be less than ${speed} miles?`,
        sanityAnswer: `Yes, ${dist} < ${speed}.`
      }
    });
  };

  GENERATORS["U2.S3"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Reverse percent (find original price before discount)
      const disc = rng.pick([20, 25, 40]);
      const mult = (100 - disc) / 100;
      const orig = rng.pick([40, 60, 80, 100, 120, 160, 200]);
      const sale = Math.round(orig * mult);
      const trapAddBack = Math.round(sale * (1 + disc / 100));
      const isChoice = surface === "desktop";
      return finalizeProblem("U2.S3", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "reverse_percent_discount",
        refresherId: "REF.FRAC_PCT",
        promptText: `After a $${disc}\\%$ discount, a jacket costs ${sale} dollars before tax. What was the original price, in dollars, of the jacket?`,
        promptLatex: `(1 - ${mult === 0.8 ? "0.20" : mult === 0.75 ? "0.25" : "0.40"})P = ${sale}`,
        answer: isChoice ? undefined : { type: "number", canonical: String(orig), latex: String(orig) },
        answerCanonicalMobile: String(orig),
        misconceptions: [
          { tag: "percent_change_wrong_base", match: String(trapAddBack), feedback: `Do not add ${disc}% of the sale price! Divide $${sale} by ${mult}.` }
        ],
        choices: isChoice ? makeNumericChoices(orig, fmtMoneyLatex(orig), [
          { val: trapAddBack, latex: fmtMoneyLatex(trapAddBack), tag: "percent_change_wrong_base", feedback: `Adding ${disc}% of the discounted price uses the wrong base.` },
          { val: sale + disc, latex: fmtMoneyLatex(sale + disc), tag: "percent_change_wrong_base", feedback: "A percent discount is multiplicative, not subtracting a flat dollar amount." },
          { val: orig + 20, latex: fmtMoneyLatex(orig + 20), tag: "percent_change_wrong_base", feedback: `Divide ${sale} by ${mult} to recover the original price.` }
        ], { formatVal: fmtMoneyLatex, positiveOnly: true }) : null,
        hints: [
          `A $${disc}\\%$ discount leaves $${100 - disc}\\%$ of the original price $P$: $${mult}P = ${sale}$.`,
          `Divide both sides by $${mult}$: $P = \\frac{${sale}}{${mult}} = ${orig}$.`
        ],
        steps: [
          { latex: `${mult}P = ${sale} \\implies P = \\frac{${sale}}{${mult}} = ${orig}`, annotation: "Divide by the remaining multiplier, never add back the percent of the sale price." }
        ]
      });
    }
    // Successive percent changes (e.g. +20% then -20% -> -4%)
    const r1 = rng.pick([10, 20, 25]);
    const r2 = rng.pick([10, 20]);
    const netPct = Math.round(((1 + r1 / 100) * (1 - r2 / 100) - 1) * 100);
    const startVal = 100;
    const endVal = startVal + netPct;
    const isChoice = surface === "desktop";
    return finalizeProblem("U2.S3", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "successive_percent",
      refresherId: "REF.FRAC_PCT",
      promptText: `A stock priced at $100$ dollars rises by $${r1}\\%$ on Monday and then falls by $${r2}\\%$ on Tuesday. What is the stock's price, in dollars, at the end of Tuesday?`,
      promptLatex: `100(1 + ${r1 / 100})(1 - ${r2 / 100})`,
      answer: isChoice ? undefined : { type: "number", canonical: String(endVal), latex: String(endVal) },
      answerCanonicalMobile: String(endVal),
      choices: isChoice ? makeNumericChoices(endVal, fmtMoneyLatex(endVal), [
        { val: 100 + r1 - r2, latex: fmtMoneyLatex(100 + r1 - r2), tag: "successive_percent_added", feedback: "Never add/subtract successive percents! Multiply the multipliers (1 + r₁)(1 - r₂)." },
        { val: 100 + r1 + r2, latex: fmtMoneyLatex(100 + r1 + r2), tag: "successive_percent_added", feedback: "Tuesday was a decrease, not an increase." },
        { val: endVal - 4, latex: fmtMoneyLatex(endVal - 4), tag: "successive_percent_added", feedback: `Compute 100 × ${(1 + r1 / 100).toFixed(2)} × ${(1 - r2 / 100).toFixed(2)} = ${endVal}.` }
      ], { formatVal: fmtMoneyLatex, positiveOnly: true }) : null,
      hints: [
        "Multiply successive percent multipliers instead of adding/subtracting percents.",
        `$100 \\times ${(1 + r1 / 100).toFixed(2)} \\times ${(1 - r2 / 100).toFixed(2)} = ${endVal}$.`
      ],
      steps: [
        { latex: `100(${(1 + r1 / 100).toFixed(2)})(${(1 - r2 / 100).toFixed(2)}) = ${endVal}`, annotation: "Chain the two multipliers." }
      ]
    });
  };

  GENERATORS["U2.S4"] = function (rng, seed, surface) {
    // Missing-value mean (Sum = Mean * n)
    const nPrev = rng.pick([3, 4]);
    const avgPrev = rng.int(76, 86);
    const targetAvg = avgPrev + rng.int(2, 4);
    const needed = targetAvg * (nPrev + 1) - avgPrev * nPrev;
    const isChoice = surface === "desktop";

    return finalizeProblem("U2.S4", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "missing_value_mean",
      promptText: `Elena's mean score on her first $${nPrev}$ math tests is $${avgPrev}$. What score must she earn on her next test so that her mean score across all $${nPrev + 1}$ tests is $${targetAvg}$?`,
      promptLatex: `\\text{First } ${nPrev}\\text{ tests: mean } ${avgPrev} \\to \\text{Target (${nPrev + 1} tests): } ${targetAvg}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(needed), latex: String(needed) },
      answerCanonicalMobile: String(needed),
      choices: isChoice ? makeNumericChoices(needed, String(needed), [
        { val: targetAvg, tag: "misread_target_expression", feedback: `Earning ${targetAvg} keeps the mean below ${targetAvg} because the first ${nPrev} tests average ${avgPrev}.` },
        { val: 2 * targetAvg - avgPrev, tag: "avg_speed_arithmetic_mean", feedback: `You weighted the first ${nPrev} tests as just 1 test! Use Sum = Mean × n.` },
        { val: needed - (targetAvg - avgPrev), tag: "misread_target_expression", feedback: `Total needed is ${targetAvg} × ${nPrev + 1} = ${targetAvg * (nPrev + 1)}.` }
      ]) : null,
      hints: [
        `Convert every average into a sum: $\\text{Sum} = \\text{Mean} \\times n$.`,
        `Target sum $= ${targetAvg} \\times ${nPrev + 1} = ${targetAvg * (nPrev + 1)}$; current sum $= ${avgPrev} \\times ${nPrev} = ${avgPrev * nPrev}$.`
      ],
      steps: [
        { latex: `\\text{Current Sum} = ${nPrev}(${avgPrev}) = ${avgPrev * nPrev}`, annotation: "Convert current average to total points." },
        { latex: `\\text{Target Sum} = ${nPrev + 1}(${targetAvg}) = ${targetAvg * (nPrev + 1)}`, annotation: "Multiply target average by total test count." },
        { latex: `x = ${targetAvg * (nPrev + 1)} - ${avgPrev * nPrev} = ${needed}`, annotation: "Subtract to find the required next score." }
      ],
      wordScaffold: {
        targetPrompt: "What single test score are we solving for?",
        targetQuantity: `Score required on test #${nPrev + 1}`,
        targetUnits: "points",
        cluePhrases: [
          { text: `mean of ${avgPrev} on first ${nPrev} tests`, role: "Current Total Sum", mathPiece: `${nPrev}(${avgPrev})` },
          { text: `across all ${nPrev + 1} tests`, role: "Count Trap — denominator is " + (nPrev + 1) + ", not " + nPrev + "!", mathPiece: `${nPrev + 1}(${targetAvg})` }
        ],
        varPrompt: "Which equation correctly links the unknown score x to the target mean?",
        varOptions: [
          { label: `(${avgPrev * nPrev} + x) / ${nPrev + 1} = ${targetAvg}`, correct: true },
          { label: `(${avgPrev} + x) / 2 = ${targetAvg}`, correct: false }
        ],
        modelCanonical: `${avgPrev * nPrev} + x = ${targetAvg * (nPrev + 1)}`,
        modelLatex: `${avgPrev * nPrev} + x = ${targetAvg}(${nPrev + 1})`,
        sanityQuestion: `Must the needed score be greater than ${targetAvg}?`,
        sanityAnswer: `Yes, ${needed} > ${targetAvg} to pull the first ${nPrev} scores up.`
      }
    });
  };

  GENERATORS["U2.S5"] = function (rng, seed, surface) {
    // Round-trip average speed (harmonic mean, classic ACT trap: arithmetic mean)
    const pairs = [
      { d: 60, r1: 30, r2: 60, avg: 40 },
      { d: 120, r1: 40, r2: 60, avg: 48 },
      { d: 90, r1: 30, r2: 45, avg: 36 },
      { d: 120, r1: 30, r2: 40, avg: 34.29 }
    ];
    const p = rng.pick(pairs.slice(0, 3)); // exact integer answers
    const arithMean = (p.r1 + p.r2) / 2;
    const t1 = p.d / p.r1;
    const t2 = p.d / p.r2;

    return finalizeProblem("U2.S5", seed, surface, {
      mode: "choice",
      variant: "round_trip_avg_speed",
      promptText: `A cyclist rides $${p.d}$ miles uphill at $${p.r1}$ miles per hour and returns along the same $${p.d}$-mile route downhill at $${p.r2}$ miles per hour. What is the cyclist's average speed, in miles per hour, for the entire round trip?`,
      promptLatex: `\\text{Average Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}}`,
      choices: makeNumericChoices(p.avg, String(p.avg), [
        { val: arithMean, tag: "avg_speed_arithmetic_mean", feedback: "Never take the simple average of two speeds! You spend MORE time at the slower speed." },
        { val: p.r1, tag: "misread_target_expression", feedback: "The round-trip average must lie strictly between the two speeds." },
        { val: p.avg + 4, tag: "avg_speed_arithmetic_mean", feedback: `Compute Total Distance (${2 * p.d}) ÷ Total Time (${t1} + ${t2} = ${t1 + t2} hr) = ${p.avg} mph.` }
      ]),
      hints: [
        "Average speed is ALWAYS $\\frac{\\text{Total Distance}}{\\text{Total Time}}$, never $\\frac{r_1 + r_2}{2}$.",
        `Time uphill $= \\frac{${p.d}}{${p.r1}} = ${t1}$ hr; time downhill $= \\frac{${p.d}}{${p.r2}} = ${t2}$ hr.`
      ],
      steps: [
        { latex: `t_1 = \\frac{${p.d}}{${p.r1}} = ${t1}\\text{ hr}, \\quad t_2 = \\frac{${p.d}}{${p.r2}} = ${t2}\\text{ hr}`, annotation: "Compute time for each leg separately." },
        { latex: `\\text{Avg Speed} = \\frac{${2 * p.d}}{${t1} + ${t2}} = ${p.avg}\\text{ mph}`, annotation: "Divide total round-trip distance by total time." }
      ],
      wordScaffold: {
        targetPrompt: "What quantity is requested for the entire round trip?",
        targetQuantity: "Round-trip average speed (mph)",
        targetUnits: "miles per hour",
        cluePhrases: [
          { text: `${p.d} miles each way`, role: "Total Distance = 2d", mathPiece: `${2 * p.d}` },
          { text: `${p.r1} mph out, ${p.r2} mph back`, role: "Average-Speed Trap — do NOT average the two speeds!", mathPiece: `t = ${t1} + ${t2}` }
        ],
        varPrompt: "Why is the true average speed lower than the simple midpoint " + arithMean + " mph?",
        varOptions: [
          { label: "More time is spent riding at the slower speed", correct: true },
          { label: "The downhill route is shorter", correct: false }
        ],
        modelCanonical: String(p.avg),
        modelLatex: `\\frac{${2 * p.d}}{${t1} + ${t2}} = ${p.avg}`,
        sanityQuestion: `Is ${p.avg} mph strictly less than the arithmetic mean ${arithMean} mph?`,
        sanityAnswer: `Yes: ${p.avg} < ${arithMean}.`
      }
    });
  };

  // ---- UNIT 3: LINEAR ALGEBRA & SYSTEMS (6 Skills) ----

  GENERATORS["U3.S1"] = function (rng, seed, surface) {
    // Target expression trap (e.g. given ax + b = c, find k(ax + b) + d or mx + n)
    const a = rng.int(2, 5);
    const xVal = rng.nonZeroInt(-4, 6);
    const b = rng.nonZeroInt(-7, 7);
    const c = a * xVal + b;
    const m = rng.int(2, 4);
    const k = rng.nonZeroInt(-5, 5);
    const targetVal = m * xVal + k;
    const targetLatex = fmtLinearLatex(m, k, "x");
    const isChoice = surface === "desktop";

    return finalizeProblem("U3.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "linear_target_expr",
      refresherId: "REF.LINEAR_FORMS",
      promptText: `Given that $${fmtLinearLatex(a, b, "x")} = ${c}$, what is the value of $${targetLatex}$?`,
      promptLatex: `${fmtLinearLatex(a, b, "x")} = ${c} \\implies ${targetLatex} = \\;?`,
      answer: isChoice ? undefined : { type: "number", canonical: String(targetVal), latex: String(targetVal) },
      answerCanonicalMobile: String(targetVal),
      misconceptions: [
        { tag: "misread_target_expression", match: String(xVal), feedback: `You solved for x = ${xVal}, but the question asks for ${targetLatex}!` }
      ],
      choices: isChoice ? makeNumericChoices(targetVal, String(targetVal), [
        { val: xVal, tag: "misread_target_expression", feedback: `x = ${xVal} is only the intermediate step; substitute into ${targetLatex}.` },
        { val: m * xVal - k, tag: "misread_target_expression", feedback: `Check the sign of the constant term (${k}) in ${targetLatex}.` },
        { val: targetVal + m, tag: "misread_target_expression", feedback: `Verify x = (${c} - (${b})) / ${a} = ${xVal}, then evaluate ${targetLatex}.` }
      ]) : null,
      hints: [
        `First solve $${fmtLinearLatex(a, b, "x")} = ${c}$ for $x$.`,
        `Do not stop at $x = ${xVal}$! Substitute into the target expression $${targetLatex}$.`
      ],
      steps: [
        { latex: `${a}x = ${c - b} \\implies x = ${xVal}`, annotation: "Isolate x." },
        { latex: `${targetLatex} = ${m}(${xVal}) + (${k}) = ${targetVal}`, annotation: "Evaluate the requested target expression." }
      ]
    });
  };

  GENERATORS["U3.S2"] = function (rng, seed, surface) {
    // Negative-divide inequality sign flip
    const a = rng.int(2, 6);
    const sol = rng.nonZeroInt(-5, 5);
    const b = rng.nonZeroInt(-8, 8);
    const rhs = -a * sol + b;
    const isGt = rng.int(0, 1) === 0;
    const origSign = isGt ? ">" : "\\le";
    const flippedSign = isGt ? "<" : "\\ge";
    const wrongSign = origSign;

    return finalizeProblem("U3.S2", seed, surface, {
      mode: "choice",
      variant: "ineq_neg_flip",
      refresherId: "REF.LINEAR_FORMS",
      promptText: `Which of the following inequalities represents the solution set to $${fmtLinearLatex(-a, b, "x")} ${origSign} ${rhs}$?`,
      promptLatex: `${fmtLinearLatex(-a, b, "x")} ${origSign} ${rhs}`,
      svgData: {
        type: "number-line",
        min: sol - 4,
        max: sol + 4,
        points: [{ value: sol, open: isGt, label: String(sol) }],
        intervals: [{ from: isGt ? "-inf" : sol, to: isGt ? sol : "inf" }]
      },
      choices: makeOrderedChoices([
        { label: `x ${isGt ? "<" : ">="} ${sol}`, latex: `x ${flippedSign} ${sol}`, isCorrect: true },
        { label: `x ${isGt ? ">" : "<="} ${sol}`, latex: `x ${wrongSign} ${sol}`, tag: "ineq_neg_divide_no_flip", feedback: `Dividing both sides by -${a} MUST flip the inequality sign!` },
        { label: `x ${isGt ? "<" : ">="} ${-sol}`, latex: `x ${flippedSign} ${-sol}`, tag: "ineq_neg_divide_no_flip", feedback: `Check the sign of (${rhs} - (${b})) / (-${a}) = ${sol}.` },
        { label: `x ${isGt ? ">" : "<="} ${-sol}`, latex: `x ${wrongSign} ${-sol}`, tag: "ineq_neg_divide_no_flip", feedback: "Remember both the sign of the quotient and flipping the inequality." }
      ]),
      hints: [
        `Subtract $${b}$ from both sides to get $-${a}x ${origSign} ${rhs - b}$.`,
        `Dividing by the negative coefficient $-${a}$ flips $${origSign}$ to $${flippedSign}$.`
      ],
      steps: [
        { latex: `-${a}x ${origSign} ${rhs - b}`, annotation: "Isolate the x-term." },
        { latex: `x ${flippedSign} ${sol}`, annotation: `Divide by -${a} and flip the inequality sign.` }
      ]
    });
  };

  GENERATORS["U3.S3"] = function (rng, seed, surface) {
    // Standard form Ax + By = C -> slope or perpendicular slope (ensure a !== b so slope != ±1)
    const A = rng.int(2, 7);
    const B = rng.pick([2, 3, 4, 5, 6, 7].filter((v) => v !== A));
    const g = gcd(A, B);
    const a = A / g;
    const b = B / g;
    const C = rng.int(5, 19);
    const askPerp = rng.int(0, 1) === 1;
    const ansFrac = askPerp ? simpFrac(b, a) : simpFrac(-a, b);
    const ansStr = fracStr(ansFrac.n, ansFrac.d);
    const ansLatex = fracLatex(ansFrac.n, ansFrac.d);
    const isChoice = surface === "desktop";
    const eqLatex = `${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y = ${C}`;

    return finalizeProblem("U3.S3", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: askPerp ? "std_form_perp_slope" : "std_form_slope",
      refresherId: "REF.LINEAR_FORMS",
      promptText: askPerp
        ? `In the standard $(x,y)$ coordinate plane, what is the slope of any line **perpendicular** to the line $${eqLatex}$?`
        : `In the standard $(x,y)$ coordinate plane, what is the slope of the line $${eqLatex}$?`,
      promptLatex: eqLatex,
      answer: isChoice ? undefined : { type: "rational", canonical: ansStr, latex: ansLatex },
      answerCanonicalMobile: ansStr,
      misconceptions: [
        { tag: "std_form_slope_sign", match: fracStr(a, b), feedback: "For Ax + By = C, the slope is -A/B (negative!), not +A/B." },
        { tag: "perp_slope_no_flip", match: fracStr(-b, a), feedback: "Perpendicular slope takes the NEGATIVE reciprocal: flip both the fraction AND the sign." }
      ],
      choices: isChoice ? makeNumericChoices(ansFrac.n / ansFrac.d, ansLatex, [
        { val: a / b, latex: fracLatex(a, b), tag: "std_form_slope_sign", feedback: "Standard form Ax + By = C has slope m = -A/B." },
        { val: -a / b, latex: fracLatex(-a, b), tag: "perp_slope_no_flip", feedback: "That is the slope of the given line; take its negative reciprocal for the perpendicular slope." },
        { val: -b / a, latex: fracLatex(-b, a), tag: "perp_slope_no_flip", feedback: "Remember to flip the sign as well as the fraction." },
        { val: b / a, latex: fracLatex(b, a), tag: "std_form_slope_sign", feedback: "Divide by B, not A: m = -A/B." }
      ]) : null,
      hints: [
        `For $Ax + By = C$, the slope is $m = -\\frac{A}{B} = ${fracLatex(-a, b)}$.`,
        askPerp ? `For a perpendicular line, take the negative reciprocal: $m_\\perp = -\\frac{1}{m} = ${ansLatex}$.` : `Isolate $y$: $${b}y = -${a}x + ${C} \\implies m = ${ansLatex}$.`
      ],
      steps: [
        { latex: `m = -\\frac{${a}}{${b}}`, annotation: "Extract slope from standard form." },
        ...(askPerp ? [{ latex: `m_\\perp = ${ansLatex}`, annotation: "Negative reciprocal for perpendicular line." }] : [])
      ]
    });
  };

  GENERATORS["U3.S4"] = function (rng, seed, surface) {
    const base = rng.pick([40, 55, 75, 90]);
    const rate = rng.pick([12, 15, 18, 25]);
    return finalizeProblem("U3.S4", seed, surface, {
      mode: "choice",
      variant: "interpret_linear_model",
      refresherId: "REF.LINEAR_FORMS",
      promptText: `A plumber models the total charge $C$, in dollars, for a service call lasting $h$ hours by $C = ${rate}h + ${base}$. Which of the following is the **best** interpretation of the number $${rate}$ in this model?`,
      promptLatex: `C = ${rate}h + ${base}`,
      choices: makeOrderedChoices([
        { label: `The hourly labor rate, in dollars per hour, charged by the plumber.`, isCorrect: true },
        { label: `The fixed service-call fee, in dollars, charged before any work begins.`, tag: "word_unit_mismatch", feedback: `$${base} is the y-intercept (fixed starting fee); $${rate} is the slope (rate per hour).` },
        { label: `The total cost, in dollars, of a 1-hour service call.`, tag: "misread_target_expression", feedback: `A 1-hour call costs $${rate}(1) + $${base} = $${rate + base}.` },
        { label: `The maximum number of hours the plumber will work on one call.`, tag: "misread_target_expression", feedback: "The slope is the rate of change per hour, not a cap on hours." }
      ]),
      hints: [
        "In $y = mx + b$, the coefficient $m$ on the variable is the rate of change per unit.",
        `Each additional hour increases $C$ by $${rate}$ dollars.`
      ],
      steps: [
        { latex: `m = ${rate}\\text{ dollars/hour}, \\quad b = ${base}\\text{ dollars}`, annotation: "Slope = rate per unit; y-intercept = starting fee." }
      ],
      wordScaffold: {
        targetPrompt: "Identify the real-world meaning of the slope coefficient.",
        targetQuantity: `Meaning of ${rate} in C = ${rate}h + ${base}`,
        targetUnits: "dollars per hour",
        cluePhrases: [
          { text: `${rate}h`, role: "Rate per Unit (Slope m)", mathPiece: `m = ${rate}` },
          { text: `+ ${base}`, role: "Role Trap — fixed base fee (b), not hourly rate!", mathPiece: `b = ${base}` }
        ],
        varPrompt: "When h increases by 1 hour, by how much does C increase?",
        varOptions: [
          { label: `$${rate}`, correct: true },
          { label: `$${base}`, correct: false }
        ],
        modelCanonical: `C = ${rate}h + ${base}`,
        modelLatex: `C = ${rate}h + ${base}`,
        sanityQuestion: "What is the cost at h = 0 hours?",
        sanityAnswer: `$${base} (the fixed dispatch fee).`
      }
    });
  };

  GENERATORS["U3.S5"] = function (rng, seed, surface) {
    // Linear system: clean integer solution (x, y), ask for x + y or x
    const x = rng.nonZeroInt(-4, 6);
    const y = rng.nonZeroInt(-4, 6);
    const a1 = rng.int(1, 3);
    const b1 = rng.int(1, 3);
    const c1 = a1 * x + b1 * y;
    const a2 = a1 + rng.int(1, 2);
    const b2 = -b1;
    const c2 = a2 * x + b2 * y;
    const askSum = rng.int(0, 1) === 0;
    const ans = askSum ? x + y : x;
    const isChoice = surface === "desktop";

    return finalizeProblem("U3.S5", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: askSum ? "system_target_sum" : "system_find_x",
      refresherId: "REF.LINEAR_FORMS",
      promptText: askSum
        ? `What is the value of $x + y$ for the solution $(x, y)$ to the system of linear equations below?`
        : `What is the value of $x$ in the solution $(x, y)$ to the system of linear equations below?`,
      promptLatex: `\\begin{cases} ${fmtLinearLatex(a1, 0, "x")} + ${b1 === 1 ? "" : b1}y = ${c1} \\\\ ${fmtLinearLatex(a2, 0, "x")} - ${b1 === 1 ? "" : b1}y = ${c2} \\end{cases}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: String(ans) },
      answerCanonicalMobile: String(ans),
      choices: isChoice ? makeNumericChoices(ans, String(ans), [
        { val: askSum ? x : y, tag: "misread_target_expression", feedback: askSum ? `You stopped at x = ${x} instead of adding x + y = ${x + y}.` : `You solved for y = ${y} instead of x = ${x}.` },
        { val: askSum ? x - y : x + y, tag: "misread_target_expression", feedback: "Check whether the prompt asks for x, y, or x + y." },
        { val: -ans, tag: "misread_target_expression", feedback: "Check your signs when adding the two equations." }
      ]) : null,
      hints: [
        `Add the two equations directly to eliminate $y$: $(${a1} + ${a2})x = ${c1 + c2}$.`,
        `Solve for $x = ${x}$, substitute back to get $y = ${y}$${askSum ? `, then compute $x + y = ${x + y}$` : ""}.`
      ],
      steps: [
        { latex: `${a1 + a2}x = ${c1 + c2} \\implies x = ${x}`, annotation: "Add the two equations to eliminate y." },
        { latex: `${b1}y = ${c1} - ${a1}(${x}) \\implies y = ${y}`, annotation: "Substitute x back into the first equation." },
        ...(askSum ? [{ latex: `x + y = ${x} + (${y}) = ${x + y}`, annotation: "Compute the target sum." }] : [])
      ],
      wordScaffold: {
        targetPrompt: "Lock the exact target quantity requested from the system.",
        targetQuantity: askSum ? "Value of x + y" : "Value of x",
        targetUnits: "number",
        cluePhrases: [
          { text: `+${b1}y and -${b1}y`, role: "Opposite Coefficients — add equations to eliminate y", mathPiece: `${a1 + a2}x = ${c1 + c2}` },
          { text: askSum ? "value of x + y" : "value of x", role: "Target Trap — do not stop at the wrong variable!", mathPiece: String(ans) }
        ],
        varPrompt: "Which elimination move removes y in one step?",
        varOptions: [
          { label: "Add the two equations together", correct: true },
          { label: "Subtract the second equation from the first", correct: false }
        ],
        modelCanonical: String(ans),
        modelLatex: askSum ? `x + y = ${ans}` : `x = ${ans}`,
        sanityQuestion: `Does (${x}, ${y}) satisfy both original equations?`,
        sanityAnswer: `Yes: ${a1}(${x}) + ${b1}(${y}) = ${c1} and ${a2}(${x}) - ${b1}(${y}) = ${c2}.`
      }
    });
  };

  GENERATORS["U3.S6"] = function (rng, seed, surface) {
    // Systems of inequalities & test point
    const m = rng.pick([1, 2, -1, -2]);
    const b = rng.int(-3, 3);
    const testGood = { x: 2, y: m * 2 + b + 3 };
    const testBad1 = { x: 2, y: m * 2 + b - 3 };
    const testBad2 = { x: -2, y: m * (-2) + b - 2 };
    const testBad3 = { x: 0, y: b }; // on dashed boundary (strict >)

    return finalizeProblem("U3.S6", seed, surface, {
      mode: "choice",
      variant: "half_plane_test_point",
      promptText: `Which of the following points in the standard $(x,y)$ coordinate plane lies in the solution set of the inequality $y > ${fmtLinearLatex(m, b, "x")}$?`,
      promptLatex: `y > ${fmtLinearLatex(m, b, "x")}`,
      choices: makeOrderedChoices([
        { label: `(${testBad2.x}, ${testBad2.y})`, latex: `(${testBad2.x}, ${testBad2.y})`, tag: "ineq_neg_divide_no_flip", feedback: "Substitute (x, y): the y-value is below the boundary line." },
        { label: `(${testBad3.x}, ${testBad3.y})`, latex: `(${testBad3.x}, ${testBad3.y})`, tag: "ineq_neg_divide_no_flip", feedback: "This point lies ON the dashed boundary line; strict '>' excludes boundary points." },
        { label: `(${testBad1.x}, ${testBad1.y})`, latex: `(${testBad1.x}, ${testBad1.y})`, tag: "ineq_neg_divide_no_flip", feedback: "This point satisfies y < mx + b instead of y > mx + b." },
        { label: `(${testGood.x}, ${testGood.y})`, latex: `(${testGood.x}, ${testGood.y})`, isCorrect: true }
      ]),
      hints: [
        "Substitute each point $(x, y)$ directly into $y > " + fmtLinearLatex(m, b, "x") + "$.",
        "Because the inequality is strict ($>$), a point ON the line does **not** satisfy it."
      ],
      steps: [
        { latex: `${testGood.y} > ${m}(${testGood.x}) + (${b}) = ${m * testGood.x + b}`, annotation: `(${testGood.x}, ${testGood.y}) makes the strict inequality true.` }
      ]
    });
  };

  // ---- UNIT 4: EXPRESSIONS, QUADRATICS, POLYNOMIALS & SEQUENCES (6 Skills) ----

  GENERATORS["U4.S1"] = function (rng, seed, surface) {
    // (ax + b)^2 Freshman's Dream trap
    const a = rng.pick([2, 3, 4]);
    const b = rng.nonZeroInt(-5, 5);
    const bSign = b > 0 ? `+ ${b}` : `- ${-b}`;
    const c2 = a * a;
    const c1 = 2 * a * b;
    const c0 = b * b;
    const ansLatex = fmtQuadLatex(c2, c1, c0, "x");
    const trapNoMid = fmtQuadLatex(c2, 0, c0, "x");
    const trapHalfMid = fmtQuadLatex(c2, a * b, c0, "x");
    const trapWrongSign = fmtQuadLatex(c2, -c1, c0, "x");

    return finalizeProblem("U4.S1", seed, surface, {
      mode: "choice",
      variant: "binomial_square_foil",
      refresherId: "REF.QUAD_FACTOR",
      promptText: `Which of the following expressions is equivalent to $(${a}x ${bSign})^2$?`,
      promptLatex: `(${a}x ${bSign})^2`,
      choices: makeOrderedChoices([
        { label: ansLatex, latex: ansLatex, isCorrect: true },
        { label: trapNoMid, latex: trapNoMid, tag: "freshmans_dream_square", feedback: "Do not distribute the exponent! (a + b)² = a² + 2ab + b² includes the middle 2ab term." },
        { label: trapHalfMid, latex: trapHalfMid, tag: "freshmans_dream_square", feedback: "The middle term is 2ab, not just ab." },
        { label: trapWrongSign, latex: trapWrongSign, tag: "freshmans_dream_square", feedback: "Check the sign of the middle term 2ab." }
      ]),
      hints: [
        "Expand $(A + B)^2 = A^2 + 2AB + B^2$—never drop the middle $2AB$ term.",
        `Here $A = ${a}x$ and $B = ${b}$, so $2AB = ${c1}x$.`
      ],
      steps: [
        { latex: `(${a}x ${bSign})(${a}x ${bSign}) = ${ansLatex}`, annotation: "Multiply all four FOIL terms and combine the two middle terms." }
      ]
    });
  };

  GENERATORS["U4.S2"] = function (rng, seed, surface) {
    // Discriminant or Vieta's sum/product of roots
    const sub = rng.int(0, 1);
    if (sub === 0) {
      const a = rng.pick([1, 2, 3]);
      const b = rng.nonZeroInt(-7, 7);
      const c = rng.nonZeroInt(-6, 6);
      const disc = b * b - 4 * a * c;
      const isChoice = surface === "desktop";
      return finalizeProblem("U4.S2", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "quadratic_discriminant",
        refresherId: "REF.QUAD_FACTOR",
        promptText: `What is the value of the discriminant $b^2 - 4ac$ for the quadratic equation $${fmtQuadLatex(a, b, c, "x")} = 0$?`,
        promptLatex: `${fmtQuadLatex(a, b, c, "x")} = 0`,
        answer: isChoice ? undefined : { type: "number", canonical: String(disc), latex: String(disc) },
        answerCanonicalMobile: String(disc),
        choices: isChoice ? makeNumericChoices(disc, String(disc), [
          { val: b * b + 4 * a * c, tag: "misread_target_expression", feedback: "Check the sign of -4ac carefully." },
          { val: -b * b - 4 * a * c, tag: "misread_target_expression", feedback: "Remember (-b)² is always positive." },
          { val: b * b - a * c, tag: "misread_target_expression", feedback: "Do not drop the factor of 4 in b² - 4ac." }
        ]) : null,
        hints: [
          `Identify $a = ${a},\\; b = ${b},\\; c = ${c}$.`,
          `Compute $(${b})^2 - 4(${a})(${c}) = ${b * b} - (${4 * a * c}) = ${disc}$.`
        ],
        steps: [
          { latex: `\\Delta = (${b})^2 - 4(${a})(${c}) = ${disc}`, annotation: "Substitute a, b, c into b² - 4ac." }
        ]
      });
    }
    // Vieta's sum of roots (-b/a) with integer result
    const a = rng.pick([1, 2, 3]);
    const sumRoots = rng.nonZeroInt(-7, 7);
    const b = -a * sumRoots;
    const c = rng.nonZeroInt(-9, 9);
    const isChoice = surface === "desktop";
    return finalizeProblem("U4.S2", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "vieta_root_sum",
      refresherId: "REF.QUAD_FACTOR",
      promptText: `What is the **sum** of the two solutions to $${fmtQuadLatex(a, b, c, "x")} = 0$?`,
      promptLatex: `${fmtQuadLatex(a, b, c, "x")} = 0`,
      answer: isChoice ? undefined : { type: "number", canonical: String(sumRoots), latex: String(sumRoots) },
      answerCanonicalMobile: String(sumRoots),
      choices: isChoice ? makeNumericChoices(sumRoots, String(sumRoots), [
        { val: -sumRoots, tag: "misread_target_expression", feedback: "Sum of roots is -b/a (with a negative sign!), not +b/a." },
        { val: c, tag: "misread_target_expression", feedback: "c/a is the product of the roots, not the sum." },
        { val: -b, tag: "misread_target_expression", feedback: `Divide -b by the leading coefficient a = ${a}.` }
      ]) : null,
      hints: [
        "By Vieta's formulas, the sum of the roots of $ax^2 + bx + c = 0$ is $-\\frac{b}{a}$.",
        `Substitute $a = ${a}$ and $b = ${b}$: $-\\frac{${b}}{${a}} = ${sumRoots}$.`
      ],
      steps: [
        { latex: `r_1 + r_2 = -\\frac{${b}}{${a}} = ${sumRoots}`, annotation: "Apply Vieta's sum-of-roots formula directly." }
      ]
    });
  };

  GENERATORS["U4.S3"] = function (rng, seed, surface) {
    // Vertex coordinates of y = a(x - h)^2 + k or y = x^2 + bx + c
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.nonZeroInt(-7, 7);
    const b = -2 * h;
    const c = h * h + k;
    const isChoice = surface === "desktop";
    const ansLatex = `(${h}, ${k})`;
    const ansCanon = `(${h},${k})`;

    return finalizeProblem("U4.S3", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "vertex_complete_square",
      refresherId: "REF.QUAD_FACTOR",
      promptText: `What are the coordinates of the vertex of the parabola $y = ${fmtQuadLatex(1, b, c, "x")}$ in the standard $(x,y)$ coordinate plane?`,
      promptLatex: `y = ${fmtQuadLatex(1, b, c, "x")}`,
      answer: isChoice ? undefined : { type: "ordered_pair", canonical: ansCanon, latex: ansLatex },
      answerCanonicalMobile: ansCanon,
      misconceptions: [
        { tag: "vertex_form_h_sign_flip", match: `(${-h},${k})`, feedback: "In y = (x - h)² + k, the x-coordinate of the vertex is +h (opposite sign of the term inside)." }
      ],
      choices: isChoice ? makeOrderedChoices([
        { label: `(${h}, ${k})`, latex: `(${h}, ${k})`, isCorrect: true },
        { label: `(${-h}, ${k})`, latex: `(${-h}, ${k})`, tag: "vertex_form_h_sign_flip", feedback: `x = -b/(2a) = -(${b})/2 = ${h}, not ${-h}.` },
        { label: `(${h}, ${c})`, latex: `(${h}, ${c})`, tag: "misread_target_expression", feedback: `${c} is the y-intercept, not the vertex y-coordinate k.` },
        { label: `(${-h}, ${-k})`, latex: `(${-h}, ${-k})`, tag: "vertex_form_h_sign_flip", feedback: "Keep the sign of k after completing the square." }
      ]) : null,
      hints: [
        `Find the axis of symmetry $h = -\\frac{b}{2a} = -\\frac{${b}}{2} = ${h}$.`,
        `Plug $x = ${h}$ back into the equation to find $k = ${k}$.`
      ],
      steps: [
        { latex: `h = -\\frac{${b}}{2(1)} = ${h}`, annotation: "Axis of symmetry." },
        { latex: `k = (${h})^2 + (${b})(${h}) + (${c}) = ${k} \\implies (${h}, ${k})`, annotation: "Evaluate y at x = h." }
      ]
    });
  };

  GENERATORS["U4.S4"] = function (rng, seed, surface) {
    // Remainder Theorem: remainder when P(x) is divided by (x - c) equals P(c)
    const c = rng.nonZeroInt(-3, 3);
    const a = rng.pick([1, 2]);
    const b = rng.nonZeroInt(-4, 4);
    const d = rng.nonZeroInt(-6, 6);
    const rem = a * c * c + b * c + d;
    const trapNegC = a * c * c - b * c + d;
    const divisorLatex = c > 0 ? `(x - ${c})` : `(x + ${-c})`;
    const isChoice = surface === "desktop";

    return finalizeProblem("U4.S4", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "remainder_theorem",
      promptText: `What is the remainder when the polynomial $P(x) = ${fmtQuadLatex(a, b, d, "x")}$ is divided by $${divisorLatex}$?`,
      promptLatex: `P(x) = ${fmtQuadLatex(a, b, d, "x")} \\div ${divisorLatex}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(rem), latex: String(rem) },
      answerCanonicalMobile: String(rem),
      choices: isChoice ? makeNumericChoices(rem, String(rem), [
        { val: trapNegC !== rem ? trapNegC : rem + 2, tag: "vertex_form_h_sign_flip", feedback: `Dividing by ${divisorLatex} means plugging in x = ${c} (opposite sign!).` },
        { val: d, tag: "misread_target_expression", feedback: `${d} is P(0), not P(${c}).` },
        { val: rem - a * c, tag: "misread_target_expression", feedback: `Evaluate P(${c}) carefully: ${a}(${c})² + (${b})(${c}) + (${d}) = ${rem}.` }
      ]) : null,
      hints: [
        `By the Remainder Theorem, the remainder upon dividing $P(x)$ by $${divisorLatex}$ is $P(${c})$.`,
        `Evaluate $P(${c}) = ${a}(${c})^2 + (${b})(${c}) + (${d}) = ${rem}$.`
      ],
      steps: [
        { latex: `P(${c}) = ${a}(${c})^2 + (${b})(${c}) + (${d}) = ${rem}`, annotation: "Apply the Remainder Theorem." }
      ]
    });
  };

  GENERATORS["U4.S5"] = function (rng, seed, surface) {
    // Rational & Radical equations: >= 40% extraneous-root items and ~15% ∅ (no solution) cases
    const roll = rng.next();
    if (roll < 0.20) {
      // ~20% No Solution (∅): sqrt(x + k) = -m (guard fakeX !== 0 and distinct distractors)
      const m = rng.int(2, 6);
      const kPool = [2, 3, 5, 6, 7, 8].filter((v) => m * m - v !== 0 && m * m - v !== m + v && -(m * m - v) !== m + v);
      const k = rng.pick(kPool);
      const fakeX = m * m - k;
      const isChoice = surface === "desktop";
      return finalizeProblem("U4.S5", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "radical_no_solution",
        promptText: `What is the real solution set to the equation $\\sqrt{x + ${k}} = -${m}$?`,
        promptLatex: `\\sqrt{x + ${k}} = -${m}`,
        answer: isChoice ? undefined : { type: "solution_set", canonical: "∅", latex: "\\varnothing" },
        answerCanonicalMobile: "∅",
        misconceptions: [
          { tag: "extraneous_root_unchecked", match: String(fakeX), feedback: `Checking x = ${fakeX} gives √(${fakeX + k}) = +${m} ≠ -${m}. A principal square root cannot be negative!` }
        ],
        choices: isChoice ? makeOrderedChoices([
          { label: "No real solution (∅)", latex: "\\varnothing", isCorrect: true },
          { label: String(fakeX), latex: String(fakeX), tag: "extraneous_root_unchecked", feedback: `Squaring both sides yields x = ${fakeX}, which is extraneous because √(${fakeX + k}) = +${m} ≠ -${m}.` },
          { label: String(-fakeX), latex: String(-fakeX), tag: "extraneous_root_unchecked", feedback: "A principal square root is always ≥ 0, so it can never equal a negative number." },
          { label: String(m + k), latex: String(m + k), tag: "extraneous_root_unchecked", feedback: "No real x makes a principal square root negative." }
        ]) : null,
        hints: [
          "The principal square root $\\sqrt{\\cdot}$ is ALWAYS non-negative ($\\ge 0$).",
          `Since $-${m} < 0$, there is no real solution ($\\varnothing$).`
        ],
        steps: [
          { latex: `\\sqrt{x + ${k}} \\ge 0 > -${m} \\implies \\varnothing`, annotation: "Principal square root cannot equal a negative number." }
        ]
      });
    } else if (roll < 0.70) {
      // 50% Extraneous-root radical: sqrt(x + c) = x - d where one root is valid and one is extraneous
      // Construct valid root rValid and extraneous root rExt:
      // (x - d)^2 = x + c  => x^2 - (2d+1)x + (d^2 - c) = 0
      // Pick d = 3, rValid = 6, rExt = 1 => sum = 7 = 2d+1, prod = 6 = d^2 - c => c = 3
      const configs = [
        { c: 3, d: 3, valid: 6, ext: 1 },
        { c: 2, d: 4, valid: 7, ext: 2 },
        { c: 4, d: 2, valid: 5, ext: 0 },
        { c: 5, d: 1, valid: 4, ext: -1 },
        { c: 6, d: 6, valid: 10, ext: 3 }
      ];
      const cfg = rng.pick(configs);
      const isChoice = surface === "desktop";
      return finalizeProblem("U4.S5", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "radical_extraneous_root",
        promptText: `What is the **only** valid real solution to $\\sqrt{x + ${cfg.c}} = x - ${cfg.d}$?`,
        promptLatex: `\\sqrt{x + ${cfg.c}} = x - ${cfg.d}`,
        answer: isChoice ? undefined : { type: "number", canonical: String(cfg.valid), latex: String(cfg.valid) },
        answerCanonicalMobile: String(cfg.valid),
        misconceptions: [
          { tag: "extraneous_root_unchecked", match: String(cfg.ext), feedback: `x = ${cfg.ext} is extraneous: the right side ${cfg.ext} - ${cfg.d} is negative!` }
        ],
        choices: isChoice ? makeOrderedChoices([
          { label: `${cfg.ext} only`, latex: `${cfg.ext}`, tag: "extraneous_root_unchecked", feedback: `Checking x = ${cfg.ext} gives RHS = ${cfg.ext - cfg.d} < 0, so it is extraneous.` },
          { label: `${cfg.valid} only`, latex: `${cfg.valid}`, isCorrect: true },
          { label: `${cfg.ext} and ${cfg.valid}`, latex: `${cfg.ext},\\; ${cfg.valid}`, tag: "extraneous_root_unchecked", feedback: `You kept the extraneous root x = ${cfg.ext}! Always substitute back into the original radical.` },
          { label: "No real solution (∅)", latex: "\\varnothing", tag: "extraneous_root_unchecked", feedback: `x = ${cfg.valid} checks out: √(${cfg.valid + cfg.c}) = ${cfg.valid - cfg.d}.` }
        ]) : null,
        hints: [
          `Square both sides: $x + ${cfg.c} = (x - ${cfg.d})^2$, then factor to get $x = ${cfg.ext}$ and $x = ${cfg.valid}$.`,
          `Check BOTH in the original equation: $x - ${cfg.d}$ must be $\\ge 0$, so $x = ${cfg.ext}$ is extraneous.`
        ],
        steps: [
          { latex: `x + ${cfg.c} = x^2 - ${2 * cfg.d}x + ${cfg.d * cfg.d} \\implies (x - ${cfg.valid})(x - ${cfg.ext}) = 0`, annotation: "Square both sides and factor." },
          { latex: `x = ${cfg.ext}: \\text{RHS} = ${cfg.ext - cfg.d} < 0 \\;(\\text{extraneous}); \\quad x = ${cfg.valid} \\;(\\text{valid})`, annotation: "Reject the extraneous root." }
        ]
      });
    } else {
      // Rational equation with domain exclusion
      const k = rng.int(2, 6);
      const ans = k + rng.int(2, 6);
      const num = 2 * (ans - k);
      const isChoice = surface === "desktop";
      return finalizeProblem("U4.S5", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "rational_eq_clean",
        promptText: `What value of $x$ satisfies $\\frac{${num}}{x - ${k}} = 2$?`,
        promptLatex: `\\frac{${num}}{x - ${k}} = 2`,
        answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: String(ans) },
        answerCanonicalMobile: String(ans),
        choices: isChoice ? makeNumericChoices(ans, String(ans), [
          { val: k, tag: "extraneous_root_unchecked", feedback: `x = ${k} makes the denominator zero (undefined).` },
          { val: ans - k, tag: "misread_target_expression", feedback: `Remember to add ${k} after dividing ${num} by 2.` },
          { val: ans + k, tag: "misread_target_expression", feedback: `Solve 2(x - ${k}) = ${num} -> x - ${k} = ${ans - k} -> x = ${ans}.` }
        ]) : null,
        hints: [
          `Note the domain restriction $x \\ne ${k}$, then multiply both sides by $(x - ${k})$.`,
          `$2(x - ${k}) = ${num} \\implies x - ${k} = ${ans - k} \\implies x = ${ans}$.`
        ],
        steps: [
          { latex: `2(x - ${k}) = ${num} \\implies x = ${ans}`, annotation: `Verify x = ${ans} ≠ ${k}.` }
        ]
      });
    }
  };

  GENERATORS["U4.S6"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Arithmetic sequence nth term: a_n = a_1 + (n - 1)d
      const a1 = rng.int(3, 15);
      const d = rng.int(3, 8);
      const n = rng.int(12, 25);
      const an = a1 + (n - 1) * d;
      const trapND = a1 + n * d;
      const isChoice = surface === "desktop";
      return finalizeProblem("U4.S6", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "arith_seq_nth",
        promptText: `In an arithmetic sequence, the first term is $${a1}$ and the common difference is $${d}$. What is the $${n}$th term of the sequence?`,
        promptLatex: `a_1 = ${a1}, \\quad d = ${d}, \\quad a_{${n}} = \\;?`,
        answer: isChoice ? undefined : { type: "number", canonical: String(an), latex: String(an) },
        answerCanonicalMobile: String(an),
        choices: isChoice ? makeNumericChoices(an, String(an), [
          { val: trapND, tag: "misread_target_expression", feedback: "Use (n - 1)d, not nd! Going from term 1 to term n takes (n - 1) steps." },
          { val: a1 + (n - 2) * d, tag: "misread_target_expression", feedback: `Count steps carefully: n - 1 = ${n - 1} steps.` },
          { val: n * d, tag: "misread_target_expression", feedback: `Do not forget to add the first term a₁ = ${a1}.` }
        ]) : null,
        hints: [
          "Use $a_n = a_1 + (n - 1)d$ (boundary check: at $n = 1$, $a_1 + 0\\cdot d = a_1$).",
          `$a_{${n}} = ${a1} + (${n - 1})(${d}) = ${an}$.`
        ],
        steps: [
          { latex: `a_{${n}} = ${a1} + (${n} - 1)(${d}) = ${a1} + ${(n - 1) * d} = ${an}`, annotation: "Apply the arithmetic nth-term formula." }
        ],
        wordScaffold: {
          targetPrompt: "Find the nth term of an arithmetic sequence.",
          targetQuantity: `The ${n}th term a_${n}`,
          targetUnits: "number",
          cluePhrases: [
            { text: `first term is ${a1}`, role: "Starting Term (a₁ at n = 1)", mathPiece: `${a1}` },
            { text: `common difference is ${d}`, role: "Constant Additive Step", mathPiece: `+ (n - 1)(${d})` },
            { text: `${n}th term`, role: "Boundary Trap — use (n - 1) = " + (n - 1) + " steps, not " + n + "!", mathPiece: `n - 1 = ${n - 1}` }
          ],
          varPrompt: `How many steps of +${d} separate the 1st term from the ${n}th term?`,
          varOptions: [
            { label: `${n - 1} steps`, correct: true },
            { label: `${n} steps`, correct: false }
          ],
          modelCanonical: String(an),
          modelLatex: `a_{${n}} = ${a1} + (${n - 1})(${d}) = ${an}`,
          sanityQuestion: "Check n = 1 in a_1 + (n - 1)d: does it return a_1?",
          sanityAnswer: `Yes: ${a1} + 0 = ${a1}.`
        }
      });
    }
    // Geometric sequence nth term: g_n = g_1 * r^(n - 1)
    const g1 = rng.pick([2, 3, 5]);
    const r = rng.pick([2, 3]);
    const n = r === 2 ? rng.int(5, 7) : rng.int(4, 5);
    const gn = g1 * Math.pow(r, n - 1);
    const isChoice = surface === "desktop";
    return finalizeProblem("U4.S6", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "geom_seq_nth",
      promptText: `In a geometric sequence, the first term is $${g1}$ and the common ratio is $${r}$. What is the $${n}$th term of the sequence?`,
      promptLatex: `g_1 = ${g1}, \\quad r = ${r}, \\quad g_{${n}} = \\;?`,
      answer: isChoice ? undefined : { type: "number", canonical: String(gn), latex: String(gn) },
      answerCanonicalMobile: String(gn),
      choices: isChoice ? makeNumericChoices(gn, String(gn), [
        { val: g1 * Math.pow(r, n), tag: "misread_target_expression", feedback: "Use exponent (n - 1), not n!" },
        { val: g1 + (n - 1) * r, tag: "misread_target_expression", feedback: "A geometric sequence multiplies by r, rather than adding r." },
        { val: g1 * Math.pow(r, n - 2), tag: "misread_target_expression", feedback: `Count carefully: term ${n} uses r^${n - 1}.` }
      ]) : null,
      hints: [
        "Use $g_n = g_1 \\cdot r^{n-1}$.",
        `$g_{${n}} = ${g1} \\cdot ${r}^{${n - 1}} = ${gn}$.`
      ],
      steps: [
        { latex: `g_{${n}} = ${g1} \\cdot ${r}^{${n - 1}} = ${gn}`, annotation: "Multiply g₁ by r^(n-1)." }
      ],
      wordScaffold: {
        targetPrompt: "Find the nth term of a geometric sequence.",
        targetQuantity: `The ${n}th term g_${n}`,
        targetUnits: "number",
        cluePhrases: [
          { text: `first term is ${g1}`, role: "Starting Term (g₁)", mathPiece: `${g1}` },
          { text: `common ratio is ${r}`, role: "Multiplicative Factor", mathPiece: `\\cdot ${r}^{n-1}` },
          { text: `${n}th term`, role: "Boundary Trap — exponent is n - 1 = " + (n - 1) + "!", mathPiece: `${r}^{${n - 1}}` }
        ],
        varPrompt: `What exponent goes on r = ${r} for the ${n}th term?`,
        varOptions: [
          { label: `${n - 1}`, correct: true },
          { label: `${n}`, correct: false }
        ],
        modelCanonical: String(gn),
        modelLatex: `g_{${n}} = ${g1}(${r})^{${n - 1}} = ${gn}`,
        sanityQuestion: "Does n = 1 give g₁ · r⁰ = g₁?",
        sanityAnswer: `Yes: ${g1} · 1 = ${g1}.`
      }
    });
  };

  // ---- UNIT 5: FUNCTIONS, EXPONENTIALS & LOGARITHMS (6 Skills) ----

  GENERATORS["U5.S1"] = function (rng, seed, surface) {
    if (surface === "desktop" && rng.int(0, 1) === 0) {
      // Enhanced ACT two-part conceptual verification stem (domain/function definition)
      const k = rng.int(2, 8);
      return finalizeProblem("U5.S1", seed, surface, {
        mode: "choice",
        variant: "domain_verification",
        promptText: `For the function $f(x) = \\frac{1}{\\sqrt{x - ${k}}}$, which of the following statements identifies the domain of $f$ and gives a valid justification?`,
        promptLatex: `f(x) = \\frac{1}{\\sqrt{x - ${k}}}`,
        choices: makeOrderedChoices([
          { label: `x > ${k}, because the radicand must be positive so the denominator is real and nonzero.`, isCorrect: true },
          { label: `x >= ${k}, because any square root only requires the radicand to be nonnegative.`, tag: "misread_target_expression", feedback: `At x = ${k}, the denominator becomes √0 = 0, which is undefined.` },
          { label: `x != ${k}, because division by zero is the only restriction on a fraction.`, tag: "misread_target_expression", feedback: `Values x < ${k} produce the square root of a negative number (not real).` },
          { label: `All real numbers, because squaring removes any negative sign.`, tag: "misread_target_expression", feedback: "There is a square root in the denominator, not a square." }
        ]),
        hints: [
          "Check BOTH domain rules: even radicand $\\ge 0$ AND denominator $\\ne 0$.",
          `Combining $x - ${k} \\ge 0$ and $x - ${k} \\ne 0$ leaves strictly $x > ${k}$.`
        ],
        steps: [
          { latex: `x - ${k} > 0 \\implies x > ${k}`, annotation: "Radicand in denominator must be strictly positive." }
        ]
      });
    }
    const a = rng.pick([2, 3]);
    const b = rng.nonZeroInt(-5, 5);
    const xVal = rng.nonZeroInt(-3, 4);
    const val = a * xVal * xVal + b * xVal;
    const isChoice = surface === "desktop";
    return finalizeProblem("U5.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "function_eval",
      promptText: `If $f(x) = ${fmtQuadLatex(a, b, 0, "x")}$, what is the value of $f(${xVal})$?`,
      promptLatex: `f(x) = ${fmtQuadLatex(a, b, 0, "x")}, \\quad f(${xVal}) = \\;?`,
      answer: isChoice ? undefined : { type: "number", canonical: String(val), latex: String(val) },
      answerCanonicalMobile: String(val),
      choices: isChoice ? makeNumericChoices(val, String(val), [
        { val: a * xVal * xVal - b * xVal, tag: "misread_target_expression", feedback: "Check the sign of the linear term when substituting a negative input." },
        { val: -a * xVal * xVal + b * xVal, tag: "misread_target_expression", feedback: `Remember (${xVal})² is always positive.` },
        { val: a * xVal + b, tag: "misread_target_expression", feedback: `Square ${xVal} first before multiplying by ${a}.` }
      ]) : null,
      hints: [
        `Substitute $x = ${xVal}$ with parentheses: $${a}(${xVal})^2 + (${b})(${xVal})$.`,
        `Evaluate the exponent first: $${a}(${xVal * xVal}) + (${b * xVal}) = ${val}$.`
      ],
      steps: [
        { latex: `f(${xVal}) = ${a}(${xVal})^2 + (${b})(${xVal}) = ${val}`, annotation: "Substitute and follow order of operations." }
      ]
    });
  };

  GENERATORS["U5.S2"] = function (rng, seed, surface) {
    if (surface === "desktop" && rng.int(0, 1) === 0) {
      // Enhanced ACT two-part inverse verification stem
      const k = rng.int(2, 6);
      return finalizeProblem("U5.S2", seed, surface, {
        mode: "choice",
        variant: "inverse_verification_stem",
        promptText: `Let $f(x) = ${k}x - 4$ and $g(x) = \\frac{x + 4}{${k}}$. Which of the following statements tells whether $f$ and $g$ are inverse functions and provides correct verification?`,
        promptLatex: `f(x) = ${k}x - 4, \\quad g(x) = \\frac{x + 4}{${k}}`,
        choices: makeOrderedChoices([
          { label: `They are inverse functions because f(g(x)) = x and g(f(x)) = x for all real x.`, isCorrect: true },
          { label: `They are inverse functions because f(x) · g(x) = 1 for all real x.`, tag: "misread_target_expression", feedback: "Inverse functions compose to x (f(g(x)) = x), they do not multiply to 1." },
          { label: `They are not inverse functions because their slopes are not negative reciprocals.`, tag: "perp_slope_no_flip", feedback: "Negative reciprocals test perpendicular lines, whereas inverses have reciprocal slopes (k and 1/k)." },
          { label: `They are not inverse functions because f(0) is not equal to g(0).`, tag: "misread_target_expression", feedback: "Inverses swap inputs and outputs: f(0) = -4 implies g(-4) = 0." }
        ]),
        hints: [
          "Two functions $f$ and $g$ are inverses if and only if $f(g(x)) = x$ and $g(f(x)) = x$.",
          `Check $f(g(x)) = ${k}\\left(\\frac{x+4}{${k}}\\right) - 4 = (x + 4) - 4 = x$.`
        ],
        steps: [
          { latex: `f(g(x)) = ${k}\\left(\\frac{x+4}{${k}}\\right) - 4 = x`, annotation: "Composition returns x, confirming f and g are inverses." }
        ]
      });
    }
    // Composite evaluation f(g(a))
    const m = rng.pick([2, 3]);
    const c = rng.nonZeroInt(-4, 5);
    const d = rng.nonZeroInt(-3, 4);
    const x0 = rng.int(1, 5);
    const gVal = x0 + d;
    const fgVal = m * gVal + c;
    const gfVal = (m * x0 + c) + d;
    const isChoice = surface === "desktop";
    return finalizeProblem("U5.S2", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "composite_eval",
      promptText: `Given $f(x) = ${fmtLinearLatex(m, c, "x")}$ and $g(x) = ${fmtLinearLatex(1, d, "x")}$, what is the value of $f(g(${x0}))$?`,
      promptLatex: `f(g(${x0}))`,
      answer: isChoice ? undefined : { type: "number", canonical: String(fgVal), latex: String(fgVal) },
      answerCanonicalMobile: String(fgVal),
      choices: isChoice ? makeNumericChoices(fgVal, String(fgVal), [
        { val: gfVal !== fgVal ? gfVal : fgVal + m, tag: "misread_target_expression", feedback: "Work from the INSIDE out: evaluate g(" + x0 + ") first, then plug into f." },
        { val: gVal, tag: "misread_target_expression", feedback: `You stopped after evaluating the inner function g(${x0}) = ${gVal}.` },
        { val: fgVal - c, tag: "misread_target_expression", feedback: `Remember to add the constant ${c} in f(x).` }
      ]) : null,
      hints: [
        `Evaluate the inner function first: $g(${x0}) = ${x0} + (${d}) = ${gVal}$.`,
        `Substitute $${gVal}$ into $f$: $f(${gVal}) = ${m}(${gVal}) + (${c}) = ${fgVal}$.`
      ],
      steps: [
        { latex: `g(${x0}) = ${gVal}`, annotation: "Inner function first." },
        { latex: `f(${gVal}) = ${m}(${gVal}) + (${c}) = ${fgVal}`, annotation: "Outer function second." }
      ]
    });
  };

  GENERATORS["U5.S3"] = function (rng, seed, surface) {
    const h = rng.int(2, 7);
    const k = rng.int(2, 7);
    const dirH = rng.pick(["right", "left"]);
    const dirK = rng.pick(["up", "down"]);
    const hTerm = dirH === "right" ? `x - ${h}` : `x + ${h}`;
    const wrongHTerm = dirH === "right" ? `x + ${h}` : `x - ${h}`;
    const kTerm = dirK === "up" ? `+ ${k}` : `- ${k}`;
    const wrongKTerm = dirK === "up" ? `- ${k}` : `+ ${k}`;

    return finalizeProblem("U5.S3", seed, surface, {
      mode: "choice",
      variant: "transform_shift",
      promptText: `The graph of $y = f(x)$ in the standard $(x,y)$ coordinate plane is translated $${h}$ units to the **${dirH}** and $${k}$ units **${dirK}**. Which equation represents the translated graph?`,
      promptLatex: `y = f(x) \\xrightarrow{\\text{${dirH} } ${h},\\; \\text{${dirK} } ${k}} \\;?`,
      choices: makeOrderedChoices([
        { label: `y = f(${hTerm}) ${kTerm}`, latex: `y = f(${hTerm}) ${kTerm}`, isCorrect: true },
        { label: `y = f(${wrongHTerm}) ${kTerm}`, latex: `y = f(${wrongHTerm}) ${kTerm}`, tag: "horizontal_shift_sign_flip", feedback: "Horizontal shifts inside f(x - h) move opposite the visible sign: x - h shifts RIGHT, x + h shifts LEFT." },
        { label: `y = f(${hTerm}) ${wrongKTerm}`, latex: `y = f(${hTerm}) ${wrongKTerm}`, tag: "horizontal_shift_sign_flip", feedback: "Vertical shifts outside f(...) match their sign: +k shifts UP, -k shifts DOWN." },
        { label: `y = f(${wrongHTerm}) ${wrongKTerm}`, latex: `y = f(${wrongHTerm}) ${wrongKTerm}`, tag: "horizontal_shift_sign_flip", feedback: "Check both the horizontal sign flip and vertical direction." }
      ]),
      hints: [
        "Inside the parentheses is opposite: $f(x - h)$ shifts **right** $h$ units; $f(x + h)$ shifts **left** $h$ units.",
        "Outside the parentheses matches directly: $+k$ shifts **up**; $-k$ shifts **down**."
      ],
      steps: [
        { latex: `y = f(${hTerm}) ${kTerm}`, annotation: `Horizontal ${dirH} ${h} -> (${hTerm}); vertical ${dirK} ${k} -> ${kTerm}.` }
      ]
    });
  };

  GENERATORS["U5.S4"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Piecewise boundary evaluation
      const bound = rng.int(2, 5);
      const b1 = rng.int(1, 5);
      const b2 = rng.int(2, 6);
      const valAtBound = 2 * bound + b1;
      const otherVal = bound * bound - b2;
      return finalizeProblem("U5.S4", seed, surface, {
        mode: "choice",
        variant: "piecewise_boundary",
        promptText: `For the piecewise function below, what is the value of $f(${bound})$?`,
        promptLatex: `f(x) = \\begin{cases} 2x + ${b1}, & x \\le ${bound} \\\\ x^2 - ${b2}, & x > ${bound} \\end{cases}`,
        choices: makeNumericChoices(valAtBound, String(valAtBound), [
          { val: otherVal !== valAtBound ? otherVal : valAtBound + 3, tag: "misread_target_expression", feedback: `At x = ${bound}, check which branch has the inclusive sign (≤ ${bound}).` },
          { val: valAtBound + otherVal, tag: "misread_target_expression", feedback: "Evaluate ONLY the single branch whose domain includes x = " + bound + "." },
          { val: 2 * bound - b1, tag: "misread_target_expression", feedback: `Check the sign in 2(${bound}) + ${b1} = ${valAtBound}.` }
        ]),
        hints: [
          `Look at the boundary symbol: $x \\le ${bound}$ includes $${bound}$, while $x > ${bound}$ does not.`,
          `Use the top branch: $2(${bound}) + ${b1} = ${valAtBound}$.`
        ],
        steps: [
          { latex: `${bound} \\le ${bound} \\implies f(${bound}) = 2(${bound}) + ${b1} = ${valAtBound}`, annotation: "Select the inclusive branch." }
        ]
      });
    }
    // Rational function vertical asymptote (ensure h !== ±a)
    const a = rng.pick([2, 3, 4]);
    const hPool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((v) => Math.abs(v) !== a);
    const h = rng.pick(hPool);
    const denomLatex = h > 0 ? `x - ${h}` : `x + ${-h}`;
    return finalizeProblem("U5.S4", seed, surface, {
      mode: "choice",
      variant: "vertical_asymptote",
      promptText: `In the standard $(x,y)$ coordinate plane, what is the equation of the vertical asymptote of $y = \\frac{${a}x + 1}{${denomLatex}}$?`,
      promptLatex: `y = \\frac{${a}x + 1}{${denomLatex}}`,
      choices: makeOrderedChoices([
        { label: `x = ${h}`, latex: `x = ${h}`, isCorrect: true },
        { label: `x = ${-h}`, latex: `x = ${-h}`, tag: "horizontal_shift_sign_flip", feedback: `Set the denominator equal to zero: ${denomLatex} = 0 -> x = ${h}.` },
        { label: `y = ${a}`, latex: `y = ${a}`, tag: "misread_target_expression", feedback: `y = ${a} is the HORIZONTAL asymptote, not the vertical asymptote.` },
        { label: `y = ${h}`, latex: `y = ${h}`, tag: "misread_target_expression", feedback: "Vertical lines have equations of the form x = c, not y = c." }
      ]),
      hints: [
        "Vertical asymptotes occur where the simplified denominator equals $0$.",
        `Solve $${denomLatex} = 0 \\implies x = ${h}$.`
      ],
      steps: [
        { latex: `${denomLatex} = 0 \\implies x = ${h}`, annotation: "Vertical asymptote at denominator zero." }
      ]
    });
  };

  GENERATORS["U5.S5"] = function (rng, seed, surface) {
    if (rng.int(0, 1) === 0) {
      // Common-base exponential solving: 2^(ax + b) = 8^c or 3^(ax + b) = 9^c
      const base = rng.pick([2, 3]);
      const p = base === 2 ? rng.pick([2, 3]) : 2;
      const rhsBase = Math.pow(base, p);
      const c = rng.int(2, 4);
      const xVal = rng.int(1, 5);
      const a = 2;
      const b = p * c - a * xVal;
      return finalizeProblem("U5.S5", seed, surface, {
        mode: "choice",
        variant: "exp_common_base",
        promptText: `What value of $x$ satisfies the equation $${base}^{${fmtLinearLatex(a, b, "x")}} = ${rhsBase}^{${c}}$?`,
        promptLatex: `${base}^{${fmtLinearLatex(a, b, "x")}} = ${rhsBase}^{${c}}`,
        choices: makeNumericChoices(xVal, String(xVal), [
          { val: (c - b) / a, tag: "log_exp_base_swap", feedback: `Rewrite ${rhsBase} as ${base}^${p} first, so the right exponent is ${p} × ${c} = ${p * c}.` },
          { val: xVal + p, tag: "misread_target_expression", feedback: `Equate exponents: ${fmtLinearLatex(a, b, "x")} = ${p * c}, then solve for x.` },
          { val: xVal - 1, tag: "misread_target_expression", feedback: `Check: ${a}(${xVal}) + (${b}) = ${p * c}.` }
        ]),
        hints: [
          `Rewrite $${rhsBase}$ as $${base}^{${p}}$ so both sides share base $${base}$.`,
          `Set exponents equal: $${fmtLinearLatex(a, b, "x")} = ${p * c} \\implies x = ${xVal}$.`
        ],
        steps: [
          { latex: `${base}^{${fmtLinearLatex(a, b, "x")}} = (${base}^{${p}})^{${c}} = ${base}^{${p * c}}`, annotation: "Match bases." },
          { latex: `${fmtLinearLatex(a, b, "x")} = ${p * c} \\implies x = ${xVal}`, annotation: "Equate exponents and solve." }
        ],
        wordScaffold: {
          targetPrompt: "Match bases before equating exponents.",
          targetQuantity: "Value of x",
          targetUnits: "number",
          cluePhrases: [
            { text: `${rhsBase}^${c}`, role: "Base-Conversion Trap — rewrite " + rhsBase + " as " + base + "^" + p + "!", mathPiece: `${base}^{${p * c}}` },
            { text: `exponent ${fmtLinearLatex(a, b, "x")}`, role: "Linear Exponent", mathPiece: `${fmtLinearLatex(a, b, "x")} = ${p * c}` }
          ],
          varPrompt: `Once rewritten with base ${base}, what is the right-hand exponent?`,
          varOptions: [
            { label: `${p * c}`, correct: true },
            { label: `${c}`, correct: false }
          ],
          modelCanonical: `${a}x + ${b} = ${p * c}`,
          modelLatex: `${fmtLinearLatex(a, b, "x")} = ${p * c}`,
          sanityQuestion: `Does x = ${xVal} make both exponents equal to ${p * c}?`,
          sanityAnswer: `Yes: ${a}(${xVal}) + (${b}) = ${p * c}.`
        }
      });
    }
    // Enhanced ACT linear vs. exponential verification stem
    const pct = rng.pick([6, 8, 12, 15]);
    const p0 = rng.pick([500, 800, 1200]);
    return finalizeProblem("U5.S5", seed, surface, {
      mode: "choice",
      variant: "linear_vs_exp_verification",
      promptText: `A wildlife reserve starts with $${p0}$ deer, and the population increases by $${pct}\\%$ every year. One of the following statements identifies the best functional model for the population after $t$ years and gives a valid reason why. Which one?`,
      promptLatex: `P(0) = ${p0}, \\quad +${pct}\\% \\text{ per year}`,
      choices: makeOrderedChoices([
        { label: `Exponential model P(t) = ${p0}(${(1 + pct / 100).toFixed(2)})^t, because the population multiplies by a constant factor each year.`, isCorrect: true },
        { label: `Linear model P(t) = ${p0} + ${pct}t, because the percent rate ${pct}% stays the same each year.`, tag: "successive_percent_added", feedback: "A constant PERCENT increase multiplies by a constant factor (exponential), rather than adding a constant number of deer." },
        { label: `Exponential model P(t) = ${p0}(${(pct / 100).toFixed(2)})^t, because ${pct}% converts to ${(pct / 100).toFixed(2)}.`, tag: "successive_percent_added", feedback: `Using ${(pct / 100).toFixed(2)} causes rapid decay; growth uses (1 + ${pct}/100) = ${(1 + pct / 100).toFixed(2)}.` },
        { label: `Linear model P(t) = ${p0} + ${Math.round(p0 * pct / 100)}t, because the first year adds ${Math.round(p0 * pct / 100)} deer.`, tag: "successive_percent_added", feedback: "In year 2, the percentage applies to the NEW larger population, so the increase grows each year." }
      ]),
      hints: [
        "Constant amount added per step -> **linear**; constant percent / ratio multiplied per step -> **exponential**.",
        `Growth by $${pct}\\%$ multiplies by $(1 + ${(pct / 100).toFixed(2)}) = ${(1 + pct / 100).toFixed(2)}$.`
      ],
      steps: [
        { latex: `P(t) = ${p0}(1 + ${(pct / 100).toFixed(2)})^t = ${p0}(${(1 + pct / 100).toFixed(2)})^t`, annotation: "Constant percentage growth is exponential." }
      ],
      wordScaffold: {
        targetPrompt: "Choose the model family (linear vs. exponential) and growth factor.",
        targetQuantity: "Population model P(t)",
        targetUnits: "deer",
        cluePhrases: [
          { text: `starts with ${p0} deer`, role: "Initial Value (P₀)", mathPiece: `${p0}` },
          { text: `increases by ${pct}% every year`, role: "Growth-Factor Trap — use 1 + r = " + (1 + pct / 100).toFixed(2) + ", not r!", mathPiece: `(${(1 + pct / 100).toFixed(2)})^t` }
        ],
        varPrompt: "Why is this model exponential rather than linear?",
        varOptions: [
          { label: "It multiplies by a constant factor each year", correct: true },
          { label: "It adds a constant number of deer each year", correct: false }
        ],
        modelCanonical: `${p0}*(${(1 + pct / 100).toFixed(2)})^t`,
        modelLatex: `P(t) = ${p0}(${(1 + pct / 100).toFixed(2)})^t`,
        sanityQuestion: "Does P(1) exceed P(0)?",
        sanityAnswer: `Yes: ${p0}(${(1 + pct / 100).toFixed(2)}) = ${Math.round(p0 * (1 + pct / 100))} > ${p0}.`
      }
    });
  };

  GENERATORS["U5.S6"] = function (rng, seed, surface) {
    // Logarithms: definition log_b(x) = y <=> b^y = x
    const sub = rng.int(0, 1);
    if (sub === 0) {
      const pairs = [
        { b: 2, y: 4, x: 16 },
        { b: 2, y: 5, x: 32 },
        { b: 3, y: 3, x: 27 },
        { b: 3, y: 4, x: 81 },
        { b: 4, y: 3, x: 64 },
        { b: 5, y: 3, x: 125 }
      ];
      const p = rng.pick(pairs);
      const isChoice = surface === "desktop";
      return finalizeProblem("U5.S6", seed, surface, {
        mode: isChoice ? "choice" : "keypad",
        variant: "log_eval_def",
        promptText: `What is the value of $\\log_{${p.b}} ${p.x}$?`,
        promptLatex: `\\log_{${p.b}}(${p.x}) = \\;?`,
        answer: isChoice ? undefined : { type: "number", canonical: String(p.y), latex: String(p.y) },
        answerCanonicalMobile: String(p.y),
        choices: isChoice ? makeNumericChoices(p.y, String(p.y), [
          { val: p.x / p.b, tag: "log_exp_base_swap", feedback: `A logarithm asks for the EXPONENT (${p.b}^y = ${p.x}), not the quotient ${p.x} ÷ ${p.b}.` },
          { val: p.y + 1, tag: "log_exp_base_swap", feedback: `Check: ${p.b}^${p.y} = ${p.x}.` },
          { val: p.y - 1, tag: "log_exp_base_swap", feedback: `Check: ${p.b}^${p.y} = ${p.x}.` }
        ]) : null,
        hints: [
          `Ask: "$${p.b}$ raised to what power equals $${p.x}$?"`,
          `$${p.b}^{${p.y}} = ${p.x} \\implies \\log_{${p.b}}(${p.x}) = ${p.y}$.`
        ],
        steps: [
          { latex: `${p.b}^y = ${p.x} = ${p.b}^{${p.y}} \\implies y = ${p.y}`, annotation: "Convert log form to exponential form." }
        ]
      });
    }
    // Solve log_b(x) = y for x
    const b = rng.pick([2, 3, 4, 5]);
    const y = b <= 3 ? rng.int(2, 4) : rng.int(2, 3);
    const xAns = Math.pow(b, y);
    const isChoice = surface === "desktop";
    return finalizeProblem("U5.S6", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "log_solve_x",
      promptText: `If $\\log_{${b}} x = ${y}$, what is the value of $x$?`,
      promptLatex: `\\log_{${b}} x = ${y}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(xAns), latex: String(xAns) },
      answerCanonicalMobile: String(xAns),
      choices: isChoice ? makeNumericChoices(xAns, String(xAns), [
        { val: Math.pow(y, b), tag: "log_exp_base_swap", feedback: `The base is ${b} and the exponent is ${y}: x = ${b}^${y}, not ${y}^${b}.` },
        { val: b * y, tag: "log_exp_base_swap", feedback: `Raise ${b} to the power ${y}, do not multiply ${b} × ${y}.` },
        { val: xAns + b, tag: "log_exp_base_swap", feedback: `Convert using the loop rule: x = ${b}^${y} = ${xAns}.` }
      ]) : null,
      hints: [
        "Use the exponential loop: $\\log_b(x) = y \\iff x = b^y$.",
        `$x = ${b}^{${y}} = ${xAns}$.`
      ],
      steps: [
        { latex: `\\log_{${b}} x = ${y} \\iff x = ${b}^{${y}} = ${xAns}`, annotation: "Rewrite in exponential form." }
      ]
    });
  };

  // ---- UNIT 6: PLANE GEOMETRY — ANGLES, TRIANGLES & POLYGONS (6 Skills) ----

  GENERATORS["U6.S1"] = function (rng, seed, surface) {
    const acute = rng.int(35, 78);
    const obtuse = 180 - acute;
    const askObtuse = rng.int(0, 1) === 1;
    const ans = askObtuse ? obtuse : acute;
    const isChoice = surface === "desktop";
    return finalizeProblem("U6.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "parallel_transversal",
      promptText: `In the figure below, lines $\\ell_1$ and $\\ell_2$ are parallel and cut by a transversal. If one acute angle measures $${acute}^\\circ$, what is the measure, in degrees, of ${askObtuse ? "a co-interior (same-side interior) obtuse angle" : "its alternate interior angle"}? (Note: The figure is **not** drawn to scale.)`,
      promptLatex: `\\ell_1 \\parallel \\ell_2, \\quad \\theta = ${acute}^\\circ`,
      svgData: { type: "angle-diagram", kind: "parallel", angle: acute, askObtuse },
      answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: `${ans}^\\circ` },
      answerCanonicalMobile: String(ans),
      choices: isChoice ? makeNumericChoices(ans, `${ans}^\\circ`, [
        { val: askObtuse ? acute : obtuse, latex: `${askObtuse ? acute : obtuse}^\\circ`, tag: "misread_target_expression", feedback: askObtuse ? "Same-side interior angles are SUPPLEMENTARY (sum to 180°), not equal." : "Alternate interior angles are CONGRUENT (equal), not supplementary." },
        { val: 90 - acute, latex: `${90 - acute}^\\circ`, tag: "misread_target_expression", feedback: "Parallel-line angle pairs sum to 180° (supplementary), not 90°." },
        { val: ans + 10, latex: `${ans + 10}^\\circ`, tag: "misread_target_expression", feedback: "Every angle formed by a transversal across parallel lines is either θ or 180° - θ." }
      ], { unitSuffix: "^\\circ", positiveOnly: true }) : null,
      hints: [
        "When a transversal crosses two parallel lines, all acute angles are equal ($" + acute + "^\\circ$) and all obtuse angles are equal ($180^\\circ - " + acute + "^\\circ = " + obtuse + "^\\circ$).",
        askObtuse ? `Co-interior angles sum to $180^\\circ$: $180 - ${acute} = ${obtuse}$.` : `Alternate interior angles are equal: $${acute}^\\circ$.`
      ],
      steps: [
        { latex: askObtuse ? `180^\\circ - ${acute}^\\circ = ${obtuse}^\\circ` : `\\theta = ${acute}^\\circ`, annotation: askObtuse ? "Supplementary pair." : "Congruent alternate interior angles." }
      ]
    });
  };

  GENERATORS["U6.S2"] = function (rng, seed, surface) {
    // Isosceles triangle vertex/base angle or triangle inequality
    const vertex = rng.pick([36, 40, 48, 52, 64, 72, 80, 100]);
    const base = (180 - vertex) / 2;
    const isChoice = surface === "desktop";
    return finalizeProblem("U6.S2", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "isosceles_base_angle",
      promptText: `In isosceles triangle $\\triangle ABC$, $\\overline{AB} \\cong \\overline{AC}$ and $m\\angle A = ${vertex}^\\circ$. What is $m\\angle B$, in degrees?`,
      promptLatex: `\\overline{AB} \\cong \\overline{AC}, \\quad m\\angle A = ${vertex}^\\circ`,
      svgData: { type: "triangle-trig", kind: "isosceles", vertexAngle: vertex, baseAngle: base },
      answer: isChoice ? undefined : { type: "number", canonical: String(base), latex: `${base}^\\circ` },
      answerCanonicalMobile: String(base),
      choices: isChoice ? makeNumericChoices(base, `${base}^\\circ`, [
        { val: 180 - vertex, tag: "misread_target_expression", feedback: "Divide the remaining 180° - " + vertex + "° by 2 because both base angles are equal." },
        { val: vertex, tag: "misread_target_expression", feedback: "∠A is the vertex angle between the two congruent sides, not a base angle." },
        { val: 90 - vertex / 2 + 10, tag: "misread_target_expression", feedback: `Solve ${vertex} + 2B = 180 -> B = ${base}°.` }
      ]) : null,
      hints: [
        "Angles opposite the two congruent sides ($\\angle B$ and $\\angle C$) are equal.",
        `$${vertex}^\\circ + 2(m\\angle B) = 180^\\circ \\implies m\\angle B = ${base}^\\circ$.`
      ],
      steps: [
        { latex: `m\\angle B = \\frac{180^\\circ - ${vertex}^\\circ}{2} = ${base}^\\circ`, annotation: "Triangle interior angles sum to 180°." }
      ]
    });
  };

  GENERATORS["U6.S3"] = function (rng, seed, surface) {
    // 1D -> 2D Area scale factor (k -> k^2 trap!)
    const k = rng.pick([2, 3, 4, 5]);
    const areaSmall = rng.pick([8, 10, 12, 15, 18]);
    const areaLarge = areaSmall * k * k;
    const trapLinear = areaSmall * k;
    const isChoice = surface === "desktop";
    return finalizeProblem("U6.S3", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "similarity_area_scale",
      promptText: `Triangle $\\triangle ABC \\sim \\triangle DEF$, and each side of $\\triangle DEF$ is $${k}$ times as long as the corresponding side of $\\triangle ABC$. If the area of $\\triangle ABC$ is $${areaSmall}$ square inches, what is the area, in square inches, of $\\triangle DEF$?`,
      promptLatex: `\\text{Scale factor } k = ${k}, \\quad \\text{Area}_{ABC} = ${areaSmall}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(areaLarge), latex: String(areaLarge) },
      answerCanonicalMobile: String(areaLarge),
      misconceptions: [
        { tag: "scale_factor_area_unsq", match: String(trapLinear), feedback: `Area scales by k² = ${k * k}, NOT by the linear scale factor k = ${k}!` }
      ],
      choices: isChoice ? makeNumericChoices(areaLarge, String(areaLarge), [
        { val: trapLinear, tag: "scale_factor_area_unsq", feedback: `You multiplied by k = ${k} instead of k² = ${k * k}!` },
        { val: areaSmall + k * k, tag: "scale_factor_area_unsq", feedback: "Multiply the original area by k², do not add." },
        { val: areaSmall * k * 2, tag: "scale_factor_area_unsq", feedback: `Square the scale factor (${k}² = ${k * k}), do not multiply by 2k.` }
      ]) : null,
      hints: [
        "Length scales by $k$, area scales by $k^2$, and volume scales by $k^3$.",
        `$\\text{Area}_{DEF} = ${areaSmall} \\times ${k}^2 = ${areaSmall} \\times ${k * k} = ${areaLarge}$.`
      ],
      steps: [
        { latex: `\\text{Area}_{DEF} = k^2 \\cdot \\text{Area}_{ABC} = ${k}^2(${areaSmall}) = ${areaLarge}`, annotation: "Square the linear scale factor for 2D area." }
      ]
    });
  };

  GENERATORS["U6.S4"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Pythagorean triple multiple
      const baseTriple = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      const mult = baseTriple[0] === 3 ? rng.pick([2, 3, 4, 5]) : rng.pick([1, 2]);
      const a = baseTriple[0] * mult;
      const b = baseTriple[1] * mult;
      const c = baseTriple[2] * mult;
      return finalizeProblem("U6.S4", seed, surface, {
        mode: "choice",
        variant: "pythagorean_triple",
        refresherId: "REF.RIGHT_TRI",
        promptText: `A right triangle has legs of lengths $${a}$ centimeters and $${b}$ centimeters. What is the length, in centimeters, of the hypotenuse?`,
        promptLatex: `a = ${a}, \\quad b = ${b}, \\quad c = \\;?`,
        svgData: { type: "triangle-trig", kind: "right", a, b, c: "?" },
        choices: makeNumericChoices(c, String(c), [
          { val: a + b, tag: "misread_target_expression", feedback: "The hypotenuse is √(a² + b²), always shorter than a + b." },
          { val: c - 2, tag: "misread_target_expression", feedback: `Recognize the ${baseTriple.join("-")} triple scaled by ${mult}.` },
          { val: c + 2, tag: "misread_target_expression", feedback: `Check: ${a}² + ${b}² = ${a * a + b * b} = ${c}².` }
        ]),
        hints: [
          `Factor out $${mult}$ to spot the classic $${baseTriple.join("\\text{-}")}$ Pythagorean triple.`,
          `$c = ${baseTriple[2]} \\times ${mult} = ${c}$.`
        ],
        steps: [
          { latex: `c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}`, annotation: `Scaled ${baseTriple.join("-")} right triangle.` }
        ]
      });
    }
    // Special right triangle 30-60-90 or 45-45-90
    const s = rng.int(4, 12);
    const is3060 = rng.int(0, 1) === 0;
    if (is3060) {
      return finalizeProblem("U6.S4", seed, surface, {
        mode: "choice",
        variant: "special_30_60_90",
        refresherId: "REF.RIGHT_TRI",
        promptText: `In a $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ right triangle, the side opposite the $30^\\circ$ angle has length $${s}$ inches. What is the length, in inches, of the side opposite the $60^\\circ$ angle?`,
        promptLatex: `30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ, \\quad x = ${s}`,
        svgData: { type: "triangle-trig", kind: "right", a: s, b: "?", c: 2 * s, angleA: 30 },
        choices: makeOrderedChoices([
          { label: `${s}√2`, latex: `${s}\\sqrt{2}`, tag: "misread_target_expression", feedback: "x√2 is the hypotenuse of a 45-45-90 triangle, not a 30-60-90 leg." },
          { label: `${s}√3`, latex: `${s}\\sqrt{3}`, isCorrect: true },
          { label: `${2 * s}`, latex: `${2 * s}`, tag: "misread_target_expression", feedback: "2x is the hypotenuse opposite 90°, not the leg opposite 60°." },
          { label: `${2 * s}√3`, latex: `${2 * s}\\sqrt{3}`, tag: "misread_target_expression", feedback: "The 30-60-90 ratios are x : x√3 : 2x." }
        ]),
        hints: [
          "Recall the $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ side ratio: $x : x\\sqrt{3} : 2x$.",
          `With $x = ${s}$, the side opposite $60^\\circ$ is $${s}\\sqrt{3}$.`
        ],
        steps: [
          { latex: `\\text{Opposite } 60^\\circ = x\\sqrt{3} = ${s}\\sqrt{3}`, annotation: "Apply the 30-60-90 ratio." }
        ]
      });
    }
    return finalizeProblem("U6.S4", seed, surface, {
      mode: "choice",
      variant: "special_45_45_90",
      refresherId: "REF.RIGHT_TRI",
      promptText: `A square has side length $${s}$ feet. What is the length, in feet, of its diagonal?`,
      promptLatex: `45^\\circ\\text{-}45^\\circ\\text{-}90^\\circ, \\quad x = ${s}`,
      choices: makeOrderedChoices([
        { label: `${s}√2`, latex: `${s}\\sqrt{2}`, isCorrect: true },
        { label: `${s}√3`, latex: `${s}\\sqrt{3}`, tag: "misread_target_expression", feedback: "A square diagonal creates a 45-45-90 triangle (x√2), not 30-60-90 (x√3)." },
        { label: `${2 * s}`, latex: `${2 * s}`, tag: "misread_target_expression", feedback: "By the triangle inequality, the diagonal must be strictly shorter than s + s = 2s." },
        { label: `${s * s}`, latex: `${s * s}`, tag: "misread_target_expression", feedback: `${s * s} is the area of the square, not its diagonal.` }
      ]),
      hints: [
        "Cutting a square along its diagonal forms a $45^\\circ\\text{-}45^\\circ\\text{-}90^\\circ$ triangle ($x : x : x\\sqrt{2}$).",
        `Diagonal $= ${s}\\sqrt{2}$.`
      ],
      steps: [
        { latex: `d = s\\sqrt{2} = ${s}\\sqrt{2}`, annotation: "Hypotenuse of a 45-45-90 triangle." }
      ]
    });
  };

  GENERATORS["U6.S5"] = function (rng, seed, surface) {
    // Polygon interior angle sum 180(n - 2)
    const n = rng.pick([5, 6, 7, 8, 9, 10, 12]);
    const sumDeg = 180 * (n - 2);
    const isChoice = surface === "desktop";
    return finalizeProblem("U6.S5", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "polygon_interior_sum",
      refresherId: "REF.BEAST_FORMULAS",
      promptText: `What is the sum of the interior angles, in degrees, of a convex $${n}$-sided polygon?`,
      promptLatex: `n = ${n}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(sumDeg), latex: `${sumDeg}^\\circ` },
      answerCanonicalMobile: String(sumDeg),
      misconceptions: [
        { tag: "polygon_angle_formula_off", match: String(180 * n), feedback: "Subtract 2 from n before multiplying by 180°: 180(n - 2)." }
      ],
      choices: isChoice ? makeNumericChoices(sumDeg, `${sumDeg}^\\circ`, [
        { val: 180 * n, latex: `${180 * n}^\\circ`, tag: "polygon_angle_formula_off", feedback: "Use 180(n - 2), not 180n!" },
        { val: 180 * (n - 1), latex: `${180 * (n - 1)}^\\circ`, tag: "polygon_angle_formula_off", feedback: "An n-gon splits into (n - 2) triangles, not (n - 1)." },
        { val: 360, latex: `360^\\circ`, tag: "polygon_angle_formula_off", feedback: "360° is the sum of the EXTERIOR angles of any convex polygon." }
      ]) : null,
      hints: [
        "Use the interior angle sum formula $180(n - 2)^\\circ$.",
        `$180(${n} - 2) = 180(${n - 2}) = ${sumDeg}^\\circ$.`
      ],
      steps: [
        { latex: `180(${n} - 2) = 180(${n - 2}) = ${sumDeg}^\\circ`, annotation: "Multiply 180° by (n - 2)." }
      ]
    });
  };

  GENERATORS["U6.S6"] = function (rng, seed, surface) {
    // Walking-path border around rectangle: (L + 2w)(W + 2w) - LW
    const L = rng.int(10, 18);
    const W = rng.int(6, 10);
    const border = rng.pick([2, 3]);
    const outerArea = (L + 2 * border) * (W + 2 * border);
    const innerArea = L * W;
    const pathArea = outerArea - innerArea;
    const trapOneSide = (L + border) * (W + border) - innerArea;

    return finalizeProblem("U6.S6", seed, surface, {
      mode: "choice",
      variant: "border_shaded_area",
      promptText: `A rectangular garden measuring $${L}$ feet by $${W}$ feet is surrounded on all four sides by a uniform stone walkway of width $${border}$ feet. What is the area, in square feet, of the walkway alone?`,
      promptLatex: `\\text{Garden: } ${L} \\times ${W}, \\quad \\text{Walkway width: } ${border}`,
      choices: makeNumericChoices(pathArea, String(pathArea), [
        { val: trapOneSide, tag: "word_unit_mismatch", feedback: `The walkway adds ${border} ft to BOTH ends of the length and width (+2w = +${2 * border}), not just +${border}!` },
        { val: outerArea, tag: "misread_target_expression", feedback: `${outerArea} is the combined area of garden + walkway; subtract the garden area (${innerArea}).` },
        { val: innerArea, tag: "misread_target_expression", feedback: `${innerArea} is the area of the inner garden, not the walkway.` }
      ]),
      hints: [
        `A uniform border of width $${border}$ adds $2(${border}) = ${2 * border}$ to both length and width.`,
        `Outer rectangle is $${L + 2 * border} \\times ${W + 2 * border} = ${outerArea}$; subtract inner area $${innerArea}$.`
      ],
      steps: [
        { latex: `\\text{Outer} = (${L} + ${2 * border})(${W} + ${2 * border}) = ${outerArea}`, annotation: "Add 2w to both dimensions." },
        { latex: `\\text{Walkway} = ${outerArea} - (${L})(${W}) = ${pathArea}`, annotation: "Subtract the inner garden area." }
      ],
      wordScaffold: {
        targetPrompt: "Find the area of the shaded walkway ONLY.",
        targetQuantity: "Area of walkway (square feet)",
        targetUnits: "square feet",
        cluePhrases: [
          { text: `garden ${L} ft by ${W} ft`, role: "Inner Cutout Area", mathPiece: `${L} \\times ${W} = ${innerArea}` },
          { text: `surrounded on all four sides by width ${border} ft`, role: "Border Trap — add 2w = " + (2 * border) + " to BOTH length and width!", mathPiece: `(${L} + ${2 * border})(${W} + ${2 * border})` }
        ],
        varPrompt: "What are the outer dimensions of garden + walkway?",
        varOptions: [
          { label: `${L + 2 * border} ft by ${W + 2 * border} ft`, correct: true },
          { label: `${L + border} ft by ${W + border} ft`, correct: false }
        ],
        modelCanonical: String(pathArea),
        modelLatex: `${outerArea} - ${innerArea} = ${pathArea}`,
        sanityQuestion: "Should the walkway area be less than the total outer area?",
        sanityAnswer: `Yes: ${pathArea} < ${outerArea}.`
      }
    });
  };

  // ---- UNIT 7: COORDINATE GEOMETRY, CIRCLES, CONICS & 3D SOLIDS (5 Skills) ----

  GENERATORS["U7.S1"] = function (rng, seed, surface) {
    // Distance or midpoint in the standard (x,y) coordinate plane (Pythagorean triple integer distance!)
    const triple = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    const x1 = rng.int(-4, 4);
    const y1 = rng.int(-4, 4);
    const x2 = x1 + triple[0];
    const y2 = y1 + triple[1];
    const dist = triple[2];
    const isChoice = surface === "desktop";
    return finalizeProblem("U7.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "coord_distance",
      refresherId: "REF.BEAST_FORMULAS",
      promptText: `In the standard $(x,y)$ coordinate plane, what is the distance, in coordinate units, between the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$?`,
      promptLatex: `d\\big((${x1}, ${y1}),\\; (${x2}, ${y2})\\big)`,
      answer: isChoice ? undefined : { type: "number", canonical: String(dist), latex: String(dist) },
      answerCanonicalMobile: String(dist),
      choices: isChoice ? makeNumericChoices(dist, String(dist), [
        { val: triple[0] + triple[1], tag: "misread_target_expression", feedback: "Use √(Δx² + Δy²), not |Δx| + |Δy|." },
        { val: dist * dist, tag: "circle_radius_not_squared", feedback: "Remember to take the square root of Δx² + Δy²." },
        { val: Math.abs(triple[1] - triple[0]), tag: "misread_target_expression", feedback: "Square both Δx and Δy and add them." }
      ]) : null,
      hints: [
        `Compute $\\Delta x = ${x2} - (${x1}) = ${triple[0]}$ and $\\Delta y = ${y2} - (${y1}) = ${triple[1]}$.`,
        `$d = \\sqrt{${triple[0]}^2 + ${triple[1]}^2} = ${dist}$ coordinate units.`
      ],
      steps: [
        { latex: `d = \\sqrt{(${x2} - (${x1}))^2 + (${y2} - (${y1}))^2} = \\sqrt{${triple[0]}^2 + ${triple[1]}^2} = ${dist}`, annotation: "Apply the distance formula." }
      ]
    });
  };

  GENERATORS["U7.S2"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      // Circle area with DIAMETER trap
      const r = rng.int(4, 10);
      const diam = 2 * r;
      const areaCoeff = r * r;
      return finalizeProblem("U7.S2", seed, surface, {
        mode: "choice",
        variant: "circle_area_diameter_trap",
        promptText: `A circle has a **diameter** of $${diam}$ inches. What is the area, in square inches, of the circle?`,
        promptLatex: `d = ${diam}\\text{ in}`,
        svgData: { type: "circle-arc", kind: "diameter", radius: r, diameter: diam },
        choices: makeNumericChoices(areaCoeff, `${areaCoeff}\\pi`, [
          { val: diam * diam, latex: `${diam * diam}\\pi`, tag: "diameter_used_as_radius", feedback: `You plugged the diameter (${diam}) into πr²! Cut the diameter in half first: r = ${r}.` },
          { val: 2 * r, latex: `${2 * r}\\pi`, tag: "misread_target_expression", feedback: `${2 * r}π is the circumference (2πr), not the area (πr²).` },
          { val: r, latex: `${r}\\pi`, tag: "misread_target_expression", feedback: `Square the radius: π(${r})² = ${areaCoeff}π.` }
        ]),
        hints: [
          `Unit/Definition Trap: the stem gives the **diameter** ($${diam}$), so $r = \\frac{${diam}}{2} = ${r}$.`,
          `$A = \\pi r^2 = \\pi(${r})^2 = ${areaCoeff}\\pi$.`
        ],
        steps: [
          { latex: `r = \\frac{${diam}}{2} = ${r} \\implies A = \\pi(${r})^2 = ${areaCoeff}\\pi`, annotation: "Halve diameter to get radius, then square." }
        ]
      });
    }
    // Concentric circle arc proportions (Enhanced ACT archetype)
    const r1 = rng.pick([3, 4, 5]);
    const k = rng.pick([2, 3]);
    const r2 = r1 * k;
    const arc1 = rng.pick([4, 6, 8]);
    const arc2 = arc1 * k;
    return finalizeProblem("U7.S2", seed, surface, {
      mode: "choice",
      variant: "concentric_arc_proportion",
      promptText: `Two concentric circles have radii $${r1}$ inches and $${r2}$ inches. A central angle intercepts an arc of length $${arc1}$ inches on the smaller circle. What is the length, in inches, of the arc intercepted by the same central angle on the larger circle?`,
      promptLatex: `r_1 = ${r1}, \\; r_2 = ${r2}, \\; s_1 = ${arc1}`,
      svgData: { type: "circle-arc", kind: "concentric", r1, r2, angle: 60 },
      choices: makeNumericChoices(arc2, String(arc2), [
        { val: arc1 * k * k, tag: "scale_factor_area_unsq", feedback: "Arc length is 1D (linear), so it scales by k = r₂/r₁, NOT k²!" },
        { val: arc1 + (r2 - r1), tag: "misread_target_expression", feedback: "Arc length scales multiplicatively with radius (s = rθ), not additively." },
        { val: arc1, tag: "misread_target_expression", feedback: "The same central angle cuts a longer arc on the larger circle." }
      ]),
      hints: [
        "For a fixed central angle, arc length $s = r\\theta$ is directly proportional to the radius $r$.",
        `$\\frac{s_2}{${arc1}} = \\frac{${r2}}{${r1}} = ${k} \\implies s_2 = ${arc2}$.`
      ],
      steps: [
        { latex: `s_2 = ${arc1} \\cdot \\frac{${r2}}{${r1}} = ${arc2}`, annotation: "Arc length scales linearly with radius." }
      ]
    });
  };

  GENERATORS["U7.S3"] = function (rng, seed, surface) {
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.nonZeroInt(-6, 6);
    const r = rng.int(3, 9);
    const r2 = r * r;
    const xPart = h > 0 ? `(x - ${h})^2` : `(x + ${-h})^2`;
    const yPart = k > 0 ? `(y - ${k})^2` : `(y + ${-k})^2`;
    return finalizeProblem("U7.S3", seed, surface, {
      mode: "choice",
      variant: "circle_center_radius",
      refresherId: "REF.BEAST_FORMULAS",
      promptText: `In the standard $(x,y)$ coordinate plane, what are the center and radius of the circle with equation $${xPart} + ${yPart} = ${r2}$?`,
      promptLatex: `${xPart} + ${yPart} = ${r2}`,
      choices: makeOrderedChoices([
        { label: `Center (${h}, ${k}), radius ${r}`, latex: `(${h}, ${k}),\\; r = ${r}`, isCorrect: true },
        { label: `Center (${-h}, ${-k}), radius ${r}`, latex: `(${-h}, ${-k}),\\; r = ${r}`, tag: "vertex_form_h_sign_flip", feedback: "Flip the signs inside (x - h)² + (y - k)² to read the center (h, k)." },
        { label: `Center (${h}, ${k}), radius ${r2}`, latex: `(${h}, ${k}),\\; r = ${r2}`, tag: "circle_radius_not_squared", feedback: `The right side is r² = ${r2}, so take the square root: r = ${r}.` },
        { label: `Center (${-h}, ${-k}), radius ${r2}`, latex: `(${-h}, ${-k}),\\; r = ${r2}`, tag: "circle_radius_not_squared", feedback: "Flip the center signs AND take √RHS for the radius." }
      ]),
      hints: [
        "Compare with $(x - h)^2 + (y - k)^2 = r^2$.",
        `Center is $(${h}, ${k})$ and $r = \\sqrt{${r2}} = ${r}$.`
      ],
      steps: [
        { latex: `(h, k) = (${h}, ${k}), \\quad r = \\sqrt{${r2}} = ${r}`, annotation: "Read center with opposite signs and take √RHS." }
      ]
    });
  };

  GENERATORS["U7.S4"] = function (rng, seed, surface) {
    // Ellipse area pi*a*b with official ACT (Note: ...)
    const a = rng.int(4, 9);
    const b = rng.int(2, a - 1);
    const areaCoeff = a * b;
    return finalizeProblem("U7.S4", seed, surface, {
      mode: "choice",
      variant: "ellipse_area_note",
      promptText: `In the standard $(x,y)$ coordinate plane, what is the area, in square coordinate units, of the ellipse $\\frac{x^2}{${a * a}} + \\frac{y^2}{${b * b}} = 1$? (Note: The area of an ellipse with semi-axes $a$ and $b$ is $\\pi ab$.)`,
      promptLatex: `\\frac{x^2}{${a * a}} + \\frac{y^2}{${b * b}} = 1`,
      choices: makeNumericChoices(areaCoeff, `${areaCoeff}\\pi`, [
        { val: a * a * b * b, latex: `${a * a * b * b}\\pi`, tag: "circle_radius_not_squared", feedback: `The denominators are a² = ${a * a} and b² = ${b * b}; take square roots first to get a = ${a} and b = ${b}.` },
        { val: 2 * a * b, latex: `${2 * a * b}\\pi`, tag: "diameter_used_as_radius", feedback: "Use semi-axes a and b, not full axis lengths 2a and 2b." },
        { val: a + b, latex: `${a + b}\\pi`, tag: "misread_target_expression", feedback: "Multiply π · a · b, do not add a + b." }
      ]),
      hints: [
        `Take square roots of the denominators: $a = \\sqrt{${a * a}} = ${a}$ and $b = \\sqrt{${b * b}} = ${b}$.`,
        `Substitute into $\\pi ab = \\pi(${a})(${b}) = ${areaCoeff}\\pi$.`
      ],
      steps: [
        { latex: `a = ${a}, \\; b = ${b} \\implies \\text{Area} = \\pi(${a})(${b}) = ${areaCoeff}\\pi`, annotation: "Extract semi-axes from a² and b²." }
      ]
    });
  };

  GENERATORS["U7.S5"] = function (rng, seed, surface) {
    const sub = rng.int(0, 2);
    if (sub === 1) {
      // Cylinder volume vs radius/diameter trap
      const r = rng.int(3, 7);
      const h = rng.int(4, 11);
      const d = 2 * r;
      const coeff = r * r * h;
      return finalizeProblem("U7.S5", seed, surface, {
        mode: "choice",
        variant: "cylinder_volume_diameter_trap",
        promptText: `A right circular cylinder has a base diameter of $${d}$ centimeters and a height of $${h}$ centimeters. What is the volume, in cubic centimeters, of the cylinder?`,
        promptLatex: `d = ${d}\\text{ cm}, \\; h = ${h}\\text{ cm}`,
        svgData: { type: "solid-3d", kind: "cylinder", radius: r, height: h },
        choices: makeNumericChoices(coeff, `${coeff}\\pi`, [
          { val: d * d * h, latex: `${d * d * h}\\pi`, tag: "diameter_used_as_radius", feedback: `Divide diameter ${d} by 2 to get radius r = ${r} before squaring!` },
          { val: 2 * r * h, latex: `${2 * r * h}\\pi`, tag: "misread_target_expression", feedback: `${2 * r * h}π is the lateral surface area (2πrh), not the volume (πr²h).` },
          { val: r * h, latex: `${r * h}\\pi`, tag: "misread_target_expression", feedback: "Remember to square the radius in V = πr²h." }
        ], { formatVal: (v) => `${fmtNumberLatex(v)}\\pi`, positiveOnly: true }),
        hints: [
          `Diameter $d = ${d}$ gives radius $r = ${r}$.`,
          `$V = \\pi r^2 h = \\pi(${r})^2(${h}) = ${coeff}\\pi$.`
        ],
        steps: [
          { latex: `r = \\frac{${d}}{2} = ${r}`, annotation: "Convert diameter to radius." },
          { latex: `V = \\pi(${r})^2(${h}) = ${coeff}\\pi`, annotation: "Compute cylinder volume." }
        ]
      });
    }
    if (sub === 2) {
      // Rectangular prism surface area
      const l = rng.int(4, 9);
      const w = rng.int(3, 7);
      const h = rng.int(2, 6);
      const sa = 2 * (l * w + l * h + w * h);
      const vol = l * w * h;
      return finalizeProblem("U7.S5", seed, surface, {
        mode: "choice",
        variant: "prism_surface_area",
        promptText: `A closed rectangular shipping box has length $${l}$ inches, width $${w}$ inches, and height $${h}$ inches. What is the total surface area, in square inches, of the box?`,
        promptLatex: `\\ell = ${l}, \\; w = ${w}, \\; h = ${h}`,
        choices: makeNumericChoices(sa, String(sa), [
          { val: sa / 2, tag: "misread_target_expression", feedback: "A closed box has 6 faces (2 of each pair), not 3 faces!" },
          { val: vol, tag: "misread_target_expression", feedback: `${vol} is the VOLUME (lwh), not the surface area.` },
          { val: 4 * (l + w + h), tag: "misread_target_expression", feedback: `${4 * (l + w + h)} is the sum of edge lengths, not surface area.` }
        ], { positiveOnly: true }),
        hints: [
          "Surface area of a rectangular prism is $2(\\ell w + \\ell h + wh)$.",
          `$2(${l}\\cdot${w} + ${l}\\cdot${h} + ${w}\\cdot${h}) = 2(${l * w + l * h + w * h}) = ${sa}$.`
        ],
        steps: [
          { latex: `SA = 2(${l * w} + ${l * h} + ${w * h}) = ${sa}`, annotation: "Sum all 6 rectangular faces." }
        ]
      });
    }
    // Inscribed sphere inside cube (Enhanced ACT archetype + official (Note: ...))
    const r = rng.pick([3, 6, 9]);
    const edge = 2 * r;
    const cubeVol = edge * edge * edge;
    const sphereCoeff = (4 * r * r * r) / 3;
    return finalizeProblem("U7.S5", seed, surface, {
      mode: "choice",
      variant: "inscribed_sphere_cube",
      promptText: `A sphere is inscribed inside a cube of edge length $${edge}$ inches so that the sphere is tangent to all $6$ faces of the cube. What is the volume, in cubic inches, of the sphere? (Note: The volume of a sphere of radius $r$ is $\\frac{4}{3}\\pi r^3$.)`,
      promptLatex: `\\text{Cube edge } s = ${edge}\\text{ in}`,
      svgData: { type: "solid-3d", kind: "inscribed-sphere", edge, radius: r },
      choices: makeNumericChoices(sphereCoeff, `${sphereCoeff}\\pi`, [
        { val: (4 * edge * edge * edge) / 3, latex: `${(4 * edge * edge * edge) / 3}\\pi`, tag: "diameter_used_as_radius", feedback: `The cube edge (${edge}) equals the sphere's DIAMETER, so r = ${r}!` },
        { val: 4 * r * r, latex: `${4 * r * r}\\pi`, tag: "misread_target_expression", feedback: `${4 * r * r}π is the surface area (4πr²), not the volume (4/3 πr³).` },
        { val: cubeVol, latex: `${cubeVol}`, tag: "misread_target_expression", feedback: `${cubeVol} is the volume of the cube, not the inscribed sphere.` }
      ], { formatVal: (v) => `${fmtNumberLatex(v)}\\pi`, positiveOnly: true }),
      hints: [
        `A sphere tangent to all 6 faces of a cube has diameter equal to the cube's edge: $d = ${edge} \\implies r = ${r}$.`,
        `$V = \\frac{4}{3}\\pi(${r})^3 = ${sphereCoeff}\\pi$.`
      ],
      steps: [
        { latex: `r = \\frac{${edge}}{2} = ${r}`, annotation: "Cube edge = sphere diameter." },
        { latex: `V = \\frac{4}{3}\\pi(${r})^3 = ${sphereCoeff}\\pi`, annotation: "Evaluate sphere volume." }
      ],
      wordScaffold: {
        targetPrompt: "Find the volume of the inscribed sphere.",
        targetQuantity: "Sphere volume (cubic inches)",
        targetUnits: "cubic inches",
        cluePhrases: [
          { text: `cube of edge length ${edge} in`, role: "Diameter Trap — cube edge = diameter, so r = " + r + "!", mathPiece: `r = ${r}` },
          { text: `volume = (4/3)πr³`, role: "Provided Formula", mathPiece: `\\frac{4}{3}\\pi(${r})^3` }
        ],
        varPrompt: `What is the radius r of the sphere?`,
        varOptions: [
          { label: `${r} inches`, correct: true },
          { label: `${edge} inches`, correct: false }
        ],
        modelCanonical: `${sphereCoeff}pi`,
        modelLatex: `V = \\frac{4}{3}\\pi(${r})^3 = ${sphereCoeff}\\pi`,
        sanityQuestion: `Must the sphere volume (${Math.round(sphereCoeff * 3.14)} in³) be smaller than the cube volume (${cubeVol} in³)?`,
        sanityAnswer: `Yes: ${Math.round(sphereCoeff * 3.14)} < ${cubeVol}.`
      }
    });
  };

  // ---- UNIT 8: TRIGONOMETRY (4 Skills) ----

  GENERATORS["U8.S1"] = function (rng, seed, surface) {
    // Mobile: exact reduced fraction SOHCAHTOA; Desktop: mix of exact fraction and setup-only (9 / tan 70°)
    if (surface === "desktop" && rng.int(0, 1) === 0) {
      const opp = rng.int(7, 15);
      const deg = rng.pick([28, 35, 52, 65, 70]);
      return finalizeProblem("U8.S1", seed, surface, {
        mode: "choice",
        variant: "trig_setup_only",
        refresherId: "REF.RIGHT_TRI",
        promptText: `In right triangle $\\triangle ABC$ with right angle at $C$, $m\\angle A = ${deg}^\\circ$ and $BC = ${opp}$ inches. Which of the following expressions gives the length, in inches, of $\\overline{AC}$?`,
        promptLatex: `\\angle C = 90^\\circ, \\; \\angle A = ${deg}^\\circ, \\; BC = ${opp}`,
        svgData: { type: "triangle-trig", kind: "right", a: opp, b: "AC", angleA: deg },
        choices: makeOrderedChoices([
          { label: `${opp} / tan ${deg}°`, latex: `\\frac{${opp}}{\\tan ${deg}^\\circ}`, isCorrect: true },
          { label: `${opp} tan ${deg}°`, latex: `${opp}\\tan ${deg}^\\circ`, tag: "sohcahtoa_wrong_ref_angle", feedback: `Since tan(${deg}°) = ${opp}/AC, solving for AC divides ${opp} by tan(${deg}°).` },
          { label: `${opp} / sin ${deg}°`, latex: `\\frac{${opp}}{\\sin ${deg}^\\circ}`, tag: "sohcahtoa_wrong_ref_angle", feedback: `${opp}/sin(${deg}°) gives the hypotenuse AB, not the adjacent leg AC.` },
          { label: `${opp} cos ${deg}°`, latex: `${opp}\\cos ${deg}^\\circ`, tag: "sohcahtoa_wrong_ref_angle", feedback: "BC is opposite ∠A and AC is adjacent to ∠A, which uses tangent." }
        ]),
        hints: [
          `Relative to $\\angle A$: $BC = ${opp}$ is **Opposite** and $AC$ is **Adjacent** -> use $\\tan$.`,
          `$\\tan(${deg}^\\circ) = \\frac{${opp}}{AC} \\implies AC = \\frac{${opp}}{\\tan ${deg}^\\circ}$. (In ACT Desmos, stay in **Degrees** default.)`
        ],
        steps: [
          { latex: `\\tan ${deg}^\\circ = \\frac{${opp}}{AC} \\implies AC = \\frac{${opp}}{\\tan ${deg}^\\circ}`, annotation: "Setup-only trig expression." }
        ]
      });
    }
    // Exact reduced fraction SOHCAHTOA (mobile keypad-safe: e.g., "3/5")
    const triple = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const fnName = rng.pick(["sin", "cos", "tan"]);
    const opp = triple[0], adj = triple[1], hyp = triple[2];
    const num = fnName === "sin" ? opp : (fnName === "cos" ? adj : opp);
    const den = fnName === "sin" ? hyp : (fnName === "cos" ? hyp : adj);
    const ansStr = fracStr(num, den);
    const ansLatex = fracLatex(num, den);
    const isChoice = surface === "desktop";
    return finalizeProblem("U8.S1", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "sohcahtoa_exact_frac",
      refresherId: "REF.RIGHT_TRI",
      promptText: `In right triangle $\\triangle ABC$, the side opposite acute angle $\\theta$ has length $${opp}$, the side adjacent to $\\theta$ has length $${adj}$, and the hypotenuse has length $${hyp}$. What is $\\${fnName}\\theta$ as a reduced fraction?`,
      promptLatex: `\\${fnName}\\theta = \\;?`,
      svgData: { type: "triangle-trig", kind: "right", a: opp, b: adj, c: hyp, angleLabel: "θ" },
      answer: isChoice ? undefined : { type: "rational", canonical: ansStr, latex: ansLatex },
      answerCanonicalMobile: ansStr,
      choices: isChoice ? makeNumericChoices(num / den, ansLatex, [
        { val: den / num, latex: fracLatex(den, num), tag: "sohcahtoa_wrong_ref_angle", feedback: "You inverted the ratio! Remember SOH-CAH-TOA." },
        { val: (fnName === "sin" ? adj / hyp : opp / hyp), latex: fracLatex(fnName === "sin" ? adj : opp, hyp), tag: "sohcahtoa_wrong_ref_angle", feedback: "Check Opposite vs. Adjacent relative to angle θ." },
        { val: adj / opp, latex: fracLatex(adj, opp), tag: "sohcahtoa_wrong_ref_angle", feedback: "Double-check which two sides belong to " + fnName + "." }
      ]) : null,
      hints: [
        "SOHCAHTOA: $\\sin = \\frac{\\text{Opp}}{\\text{Hyp}}$, $\\cos = \\frac{\\text{Adj}}{\\text{Hyp}}$, $\\tan = \\frac{\\text{Opp}}{\\text{Adj}}$.",
        `$\\${fnName}\\theta = ${ansLatex}$.`
      ],
      steps: [
        { latex: `\\${fnName}\\theta = ${ansLatex}`, annotation: "Substitute Opposite, Adjacent, and Hypotenuse directly." }
      ]
    });
  };

  GENERATORS["U8.S2"] = function (rng, seed, surface) {
    // Degrees <-> Radians conversion
    const pairs = [
      { deg: 120, num: 2, den: 3 },
      { deg: 135, num: 3, den: 4 },
      { deg: 150, num: 5, den: 6 },
      { deg: 210, num: 7, den: 6 },
      { deg: 225, num: 5, den: 4 },
      { deg: 240, num: 4, den: 3 },
      { deg: 300, num: 5, den: 3 }
    ];
    const p = rng.pick(pairs);
    const ansLatex = fmtPiFracLatex(p.num, p.den);
    return finalizeProblem("U8.S2", seed, surface, {
      mode: "choice",
      variant: "deg_to_rad",
      promptText: `What is the radian measure equivalent to $${p.deg}^\\circ$?`,
      promptLatex: `${p.deg}^\\circ = \\;?\\text{ radians}`,
      choices: makeNumericChoices(p.num / p.den, ansLatex, [
        { val: p.den / p.num, latex: fmtPiFracLatex(p.den, p.num), tag: "misread_target_expression", feedback: "Multiply degrees by π/180° and reduce carefully." },
        { val: p.num / (2 * p.den), latex: fmtPiFracLatex(p.num, 2 * p.den), tag: "misread_target_expression", feedback: "Divide by 180°, not 360°." },
        { val: (p.num + 1) / p.den, latex: fmtPiFracLatex(p.num + 1, p.den), tag: "misread_target_expression", feedback: `Simplify ${p.deg}/180 = ${p.num}/${p.den}.` }
      ], { formatVal: (v) => fmtPiFracLatex(Math.round(v * 12), 12), positiveOnly: true }),
      hints: [
        "Multiply by $\\frac{\\pi}{180^\\circ}$ to convert degrees to radians.",
        `$${p.deg} \\cdot \\frac{\\pi}{180} = ${ansLatex}$. (When evaluating trig of radians in ACT Desmos, switch the wrench menu to **Radians**.)`
      ],
      steps: [
        { latex: `${p.deg}^\\circ \\cdot \\frac{\\pi}{180^\\circ} = ${ansLatex}`, annotation: "Reduce the fraction." }
      ]
    });
  };

  GENERATORS["U8.S3"] = function (rng, seed, surface) {
    // Setup-only Law of Sines with official ACT (Note: ...)
    const a = rng.int(10, 22);
    const angA = rng.pick([38, 42, 48, 54]);
    const angB = rng.pick([62, 68, 74, 80]);
    return finalizeProblem("U8.S3", seed, surface, {
      mode: "choice",
      variant: "law_of_sines_setup",
      promptText: `In $\\triangle ABC$, $BC = ${a}$, $m\\angle A = ${angA}^\\circ$, and $m\\angle B = ${angB}^\\circ$. Which of the following expressions gives the length of $\\overline{AC}$? (Note: For any triangle, $\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}$.)`,
      promptLatex: `a = ${a}, \\; \\angle A = ${angA}^\\circ, \\; \\angle B = ${angB}^\\circ`,
      svgData: { type: "triangle-trig", kind: "oblique", a, angA, angB },
      choices: makeOrderedChoices([
        { label: `(${a} sin ${angB}°) / sin ${angA}°`, latex: `\\frac{${a}\\sin ${angB}^\\circ}{\\sin ${angA}^\\circ}`, isCorrect: true },
        { label: `(${a} sin ${angA}°) / sin ${angB}°`, latex: `\\frac{${a}\\sin ${angA}^\\circ}{\\sin ${angB}^\\circ}`, tag: "sohcahtoa_wrong_ref_angle", feedback: `Match each side with its OPPOSITE angle: AC is opposite ∠B (${angB}°), and BC = ${a} is opposite ∠A (${angA}°).` },
        { label: `(${a} cos ${angB}°) / cos ${angA}°`, latex: `\\frac{${a}\\cos ${angB}^\\circ}{\\cos ${angA}^\\circ}`, tag: "sohcahtoa_wrong_ref_angle", feedback: "Law of Sines uses sin, not cos." },
        { label: `${a} sin ${angB}° sin ${angA}°`, latex: `${a}\\sin ${angB}^\\circ\\sin ${angA}^\\circ`, tag: "sohcahtoa_wrong_ref_angle", feedback: "Cross-multiply the proportion and divide by sin(" + angA + "°)." }
      ]),
      hints: [
        `Side $AC$ ($b$) is opposite $\\angle B = ${angB}^\\circ$, and side $BC$ ($a = ${a}$) is opposite $\\angle A = ${angA}^\\circ$.`,
        `Solve $\\frac{b}{\\sin ${angB}^\\circ} = \\frac{${a}}{\\sin ${angA}^\\circ}$ for $b$. (Stay in **Degrees** if evaluating in ACT Desmos.)`
      ],
      steps: [
        { latex: `\\frac{AC}{\\sin ${angB}^\\circ} = \\frac{${a}}{\\sin ${angA}^\\circ} \\implies AC = \\frac{${a}\\sin ${angB}^\\circ}{\\sin ${angA}^\\circ}`, annotation: "Cross-multiply to isolate AC." }
      ]
    });
  };

  GENERATORS["U8.S4"] = function (rng, seed, surface) {
    // Period of y = A sin(Bx) + D (ensure A !== B so 2/A !== 2/B)
    const B = rng.pick([2, 3, 4, 6]);
    const A = rng.pick([2, 3, 4, 5, 6].filter((v) => v !== B && v !== 2 * B));
    const D = rng.nonZeroInt(-4, 5);
    const perLatex = fmtPiFracLatex(2, B);
    return finalizeProblem("U8.S4", seed, surface, {
      mode: "choice",
      variant: "trig_wave_period",
      promptText: `What is the period, in radians, of the function $y = ${A}\\sin(${B}x) ${D > 0 ? "+ " + D : "- " + (-D)}$?`,
      promptLatex: `y = ${A}\\sin(${B}x) ${D > 0 ? "+ " + D : "- " + (-D)}`,
      choices: makeNumericChoices(2 / B, perLatex, [
        { val: 2 * B, latex: fmtPiFracLatex(2 * B, 1), tag: "trig_period_formula_swap", feedback: "Period is 2π / |B|, NOT 2π · |B|!" },
        { val: 2 / A, latex: fmtPiFracLatex(2, A), tag: "trig_period_formula_swap", feedback: `${A} is the amplitude; use B = ${B} for the period.` },
        { val: 1 / B, latex: fmtPiFracLatex(1, B), tag: "trig_period_formula_swap", feedback: "The period of sine and cosine is 2π/|B| (π/|B| is for tangent)." }
      ], { formatVal: (v) => fmtPiFracLatex(Math.round(v * 12), 12), positiveOnly: true }),
      hints: [
        "For $y = A\\sin(Bx) + D$, amplitude $= |A|$, midline $= D$, and period $= \\frac{2\\pi}{|B|}$.",
        `Substitute $B = ${B}$: $\\text{Period} = \\frac{2\\pi}{${B}} = ${perLatex}$. (If graphing this in ACT Desmos, switch the wrench menu to **Radians**.)`
      ],
      steps: [
        { latex: `\\text{Period} = \\frac{2\\pi}{|${B}|} = ${perLatex}`, annotation: "Divide 2π by |B|." }
      ]
    });
  };

  // ---- UNIT 9: STATISTICS, COUNTING & PROBABILITY (5 Skills) ----

  GENERATORS["U9.S1"] = function (rng, seed, surface) {
    if (rng.int(0, 1) === 0) {
      // Distribution shift: adding constant k changes mean/median, NOT SD/range
      const k = rng.int(4, 15);
      return finalizeProblem("U9.S1", seed, surface, {
        mode: "choice",
        variant: "sd_shift_invariance",
        promptText: `Every value in a data set of $25$ test scores is increased by $${k}$ points. Which of the following statistics **must** remain unchanged?`,
        promptLatex: `x_i \\to x_i + ${k}`,
        choices: makeOrderedChoices([
          { label: "Standard deviation and range", isCorrect: true },
          { label: "Mean and median", tag: "sd_shift_vs_scale", feedback: `Adding ${k} to every value shifts both the mean and median up by ${k}.` },
          { label: "Mean and standard deviation", tag: "sd_shift_vs_scale", feedback: `The mean increases by ${k}; only spread measures (SD, range, IQR) stay unchanged.` },
          { label: "Median and maximum", tag: "sd_shift_vs_scale", feedback: `Both the median and maximum increase by ${k}.` }
        ]),
        hints: [
          "Adding a constant shifts the entire distribution rigidly without stretching or compressing its spread.",
          "Measures of center (mean, median) shift by $+k$; measures of spread (range, IQR, standard deviation) stay unchanged."
        ],
        steps: [
          { latex: `\\text{Spread}(X + ${k}) = \\text{Spread}(X)`, annotation: "Rigid shift preserves standard deviation and range." }
        ]
      });
    }
    // Enhanced ACT Normal Curve 68% empirical interval & shaded tail 1 - q
    const mu = rng.pick([60, 70, 75, 80, 100]);
    const sd = rng.pick([4, 5, 6, 8, 10]);
    const lo = mu - sd;
    const hi = mu + sd;
    return finalizeProblem("U9.S1", seed, surface, {
      mode: "choice",
      variant: "normal_empirical_68",
      promptText: `The heights of plants in a greenhouse are approximately normally distributed with mean $${mu}$ cm and standard deviation $${sd}$ cm. According to the empirical rule, approximately $68\\%$ of the plants have heights between which two values, in centimeters?`,
      promptLatex: `\\mu = ${mu}, \\quad \\sigma = ${sd}`,
      svgData: { type: "stats-plot", kind: "normal", mu, sd },
      choices: makeOrderedChoices([
        { label: `${lo} and ${hi}`, latex: `${lo}\\text{ and }${hi}`, isCorrect: true },
        { label: `${mu - 2 * sd} and ${mu + 2 * sd}`, latex: `${mu - 2 * sd}\\text{ and }${mu + 2 * sd}`, tag: "sd_shift_vs_scale", feedback: "μ ± 2σ covers approximately 95% of a normal distribution, not 68%." },
        { label: `${mu} and ${hi}`, latex: `${mu}\\text{ and }${hi}`, tag: "sd_shift_vs_scale", feedback: "From μ to μ + σ covers only half of 68% (34%)." },
        { label: `${mu - sd / 2} and ${mu + sd / 2}`, latex: `${mu - sd / 2}\\text{ and }${mu + sd / 2}`, tag: "sd_shift_vs_scale", feedback: "The 68% interval is ±1 full standard deviation from the mean." }
      ]),
      hints: [
        "Empirical rule: $68\\%$ lies within $\\mu \\pm 1\\sigma$, $95\\%$ within $\\mu \\pm 2\\sigma$.",
        `$${mu} - ${sd} = ${lo}$ and $${mu} + ${sd} = ${hi}$.`
      ],
      steps: [
        { latex: `\\mu \\pm \\sigma = ${mu} \\pm ${sd} = [${lo}, ${hi}]`, annotation: "68% empirical interval." }
      ]
    });
  };

  GENERATORS["U9.S2"] = function (rng, seed, surface) {
    // Enhanced ACT Linear Residual (actual - predicted)
    const m = rng.pick([2, 3, 4]);
    const b = rng.int(10, 25);
    const xVal = rng.int(4, 9);
    const yPred = m * xVal + b;
    const resid = rng.pick([-4, -3, 3, 5]);
    const yAct = yPred + resid;

    return finalizeProblem("U9.S2", seed, surface, {
      mode: "choice",
      variant: "scatterplot_residual",
      promptText: `A linear regression model for a scatterplot is $\\hat{y} = ${m}x + ${b}$. One observed data point in the scatterplot is $(${xVal}, ${yAct})$. What is the residual ($y_{\\text{actual}} - y_{\\text{predicted}}$) for this point?`,
      promptLatex: `\\hat{y} = ${m}x + ${b}, \\quad \\text{Point } (${xVal}, ${yAct})`,
      svgData: { type: "stats-plot", kind: "scatter", m, b, highlight: { x: xVal, y: yAct, yPred } },
      choices: makeNumericChoices(resid, String(resid), [
        { val: -resid, tag: "less_than_order_flip", feedback: "Residual is ACTUAL minus PREDICTED (y - ŷ), not predicted minus actual!" },
        { val: yPred, tag: "misread_target_expression", feedback: `${yPred} is the predicted value ŷ; subtract it from the actual y-value ${yAct}.` },
        { val: yAct, tag: "misread_target_expression", feedback: `${yAct} is the actual y-value, not the residual.` }
      ]),
      hints: [
        `First find the predicted value: $\\hat{y} = ${m}(${xVal}) + ${b} = ${yPred}$.`,
        `Subtract: $\\text{Residual} = y_{\\text{actual}} - \\hat{y} = ${yAct} - ${yPred} = ${resid}$.`
      ],
      steps: [
        { latex: `\\hat{y} = ${m}(${xVal}) + ${b} = ${yPred}`, annotation: "Compute predicted value." },
        { latex: `\\text{Residual} = ${yAct} - ${yPred} = ${resid}`, annotation: "Actual minus predicted." }
      ],
      wordScaffold: {
        targetPrompt: "Compute the residual for the observed point.",
        targetQuantity: "Residual (y_actual - y_predicted)",
        targetUnits: "y-units",
        cluePhrases: [
          { text: `model ŷ = ${m}x + ${b}`, role: "Predicted Value Formula", mathPiece: `${m}(${xVal}) + ${b} = ${yPred}` },
          { text: `residual = actual - predicted`, role: "Sign-Order Trap — always ACTUAL minus PREDICTED!", mathPiece: `${yAct} - ${yPred}` }
        ],
        varPrompt: "If the observed point lies BELOW the regression line, what is the sign of its residual?",
        varOptions: [
          { label: "Negative", correct: true },
          { label: "Positive", correct: false }
        ],
        modelCanonical: String(resid),
        modelLatex: `${yAct} - ${yPred} = ${resid}`,
        sanityQuestion: `Does ${yAct} ${resid > 0 ? ">" : "<"} ${yPred} match a ${resid > 0 ? "positive" : "negative"} residual?`,
        sanityAnswer: "Yes."
      }
    });
  };

  GENERATORS["U9.S3"] = function (rng, seed, surface) {
    // Permutations vs Combinations (keypad-safe integer!)
    const n = rng.pick([5, 6, 7]);
    const r = rng.pick([2, 3]);
    const orderMatters = rng.int(0, 1) === 0;
    let perm = 1;
    for (let i = 0; i < r; i++) perm *= (n - i);
    let rFact = 1;
    for (let i = 2; i <= r; i++) rFact *= i;
    const comb = perm / rFact;
    const ans = orderMatters ? perm : comb;
    const isChoice = surface === "desktop";

    return finalizeProblem("U9.S3", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: orderMatters ? "permutation_slots" : "combination_committee",
      promptText: orderMatters
        ? `A club has $${n}$ members. In how many different ways can the club elect a ${r === 2 ? "president and a treasurer" : "president, a vice president, and a treasurer"} (no member may hold more than one office)?`
        : `A club has $${n}$ members. How many different ${r}-member committees can be chosen from the $${n}$ members?`,
      promptLatex: orderMatters ? `_{${n}}P_{${r}}` : `_{${n}}C_{${r}}`,
      answer: isChoice ? undefined : { type: "number", canonical: String(ans), latex: String(ans) },
      answerCanonicalMobile: String(ans),
      misconceptions: [
        { tag: "perm_vs_comb_order", match: String(orderMatters ? comb : perm), feedback: orderMatters ? "Distinct offices mean ORDER MATTERS—use permutations nPr, not combinations!" : "Committee roles are identical, so ORDER DOES NOT MATTER—divide nPr by r!." }
      ],
      choices: isChoice ? makeNumericChoices(ans, String(ans), [
        { val: orderMatters ? comb : perm, tag: "perm_vs_comb_order", feedback: orderMatters ? "Distinct titles require permutations (nPr)." : "Unordered committees require combinations (nCr = nPr / r!)." },
        { val: n * r, tag: "misread_target_expression", feedback: "Do not just multiply n × r." },
        { val: Math.pow(n, r), tag: "perm_vs_comb_order", feedback: "No member can be selected more than once (without replacement)." }
      ]) : null,
      hints: [
        orderMatters ? "Distinct roles -> **order matters** -> use $_{n}P_r$." : "Identical committee seats -> **order does not matter** -> use $_{n}C_r = \\frac{_{n}P_r}{r!}$.",
        orderMatters ? `$_{${n}}P_{${r}} = ${perm}$.` : `$_{${n}}C_{${r}} = \\frac{${perm}}{${rFact}} = ${comb}$.`
      ],
      steps: [
        { latex: orderMatters ? `_{${n}}P_{${r}} = ${perm}` : `_{${n}}C_{${r}} = \\frac{${perm}}{${r}!} = ${comb}`, annotation: orderMatters ? "Order matters (permutations)." : "Divide out r! duplicate orderings (combinations)." }
      ]
    });
  };

  GENERATORS["U9.S4"] = function (rng, seed, surface) {
    // Simple/compound without-replacement probability (exact reduced fraction)
    const red = rng.int(3, 6);
    const blue = rng.int(4, 7);
    const total = red + blue;
    const f = simpFrac(red, total);
    const ansStr = fracStr(f.n, f.d);
    const ansLatex = fracLatex(f.n, f.d);
    const isChoice = surface === "desktop";
    return finalizeProblem("U9.S4", seed, surface, {
      mode: isChoice ? "choice" : "keypad",
      variant: "simple_prob_reduced",
      refresherId: "REF.FRAC_PCT",
      promptText: `A bag contains $${red}$ red marbles and $${blue}$ blue marbles. If $1$ marble is selected at random, what is the probability that it is red?`,
      promptLatex: `P(\\text{red}) = \\;?`,
      answer: isChoice ? undefined : { type: "rational", canonical: ansStr, latex: ansLatex },
      answerCanonicalMobile: ansStr,
      choices: isChoice ? makeNumericChoices(f.n / f.d, ansLatex, [
        { val: red / blue, latex: fracLatex(red, blue), tag: "part_to_part_vs_whole", feedback: `Divide by the TOTAL marbles (${total}), not the number of blue marbles (${blue})!` },
        { val: blue / total, latex: fracLatex(blue, total), tag: "misread_target_expression", feedback: "That is P(blue); the prompt asks for P(red)." },
        { val: 1 / red, latex: fracLatex(1, red), tag: "misread_target_expression", feedback: `There are ${red} red marbles out of ${total} total.` }
      ]) : null,
      hints: [
        `Total marbles $= ${red} + ${blue} = ${total}$.`,
        `$P(\\text{red}) = \\frac{${red}}{${total}} = ${ansLatex}$.`
      ],
      steps: [
        { latex: `P(\\text{red}) = \\frac{${red}}{${red} + ${blue}} = ${ansLatex}`, annotation: "Favorable outcomes divided by total outcomes." }
      ]
    });
  };

  GENERATORS["U9.S5"] = function (rng, seed, surface) {
    // Conditional probability from a two-way table (subgroup denominator lock!)
    const a = rng.int(12, 24);
    const b = rng.int(8, 18);
    const c = rng.int(10, 20);
    const d = rng.int(14, 26);
    const row1 = a + b;
    const grand = a + b + c + d;
    const f = simpFrac(a, row1);
    const ansLatex = fracLatex(f.n, f.d);
    return finalizeProblem("U9.S5", seed, surface, {
      mode: "choice",
      variant: "two_way_conditional",
      promptText: `The table below summarizes a survey of $${grand}$ students. **Given that** a randomly selected student plays a sport, what is the probability that the student also plays an instrument?`,
      promptLatex: `P(\\text{Instrument} \\mid \\text{Sport})`,
      svgData: {
        type: "table",
        headers: ["", "Instrument", "No Instrument", "Total"],
        rows: [
          ["Plays Sport", String(a), String(b), String(row1)],
          ["No Sport", String(c), String(d), String(c + d)],
          ["Total", String(a + c), String(b + d), String(grand)]
        ]
      },
      choices: makeNumericChoices(f.n / f.d, ansLatex, [
        { val: a / grand, latex: fracLatex(a, grand), tag: "conditional_prob_grand_total", feedback: `Do NOT divide by the grand total (${grand})! 'Given that plays a sport' locks the denominator to the Sport row total (${row1}).` },
        { val: a / (a + c), latex: fracLatex(a, a + c), tag: "conditional_prob_grand_total", feedback: `You conditioned on Instrument (${a + c}) instead of Sport (${row1}).` },
        { val: b / row1, latex: fracLatex(b, row1), tag: "misread_target_expression", feedback: `That is P(No Instrument | Sport). Use ${a} in the numerator.` }
      ]),
      hints: [
        `Lock your denominator to the **"Given that"** subgroup: the *Plays Sport* row total is $${row1}$.`,
        `Within that row, $${a}$ students play an instrument -> $\\frac{${a}}{${row1}} = ${ansLatex}$.`
      ],
      steps: [
        { latex: `P(\\text{Instrument} \\mid \\text{Sport}) = \\frac{${a}}{${row1}} = ${ansLatex}`, annotation: "Divide joint count by the given-row total." }
      ],
      wordScaffold: {
        targetPrompt: "Identify the restricted subgroup denominator first.",
        targetQuantity: "P(Instrument | Plays Sport)",
        targetUnits: "probability",
        cluePhrases: [
          { text: "Given that a student plays a sport", role: "Subgroup Trap — lock denominator to " + row1 + ", NOT " + grand + "!", mathPiece: `\\text{denom} = ${row1}` },
          { text: "also plays an instrument", role: "Numerator inside Sport row", mathPiece: `${a}` }
        ],
        varPrompt: "Which denominator must be used?",
        varOptions: [
          { label: `${row1} (total who play a sport)`, correct: true },
          { label: `${grand} (grand total of all students)`, correct: false }
        ],
        modelCanonical: fracStr(f.n, f.d),
        modelLatex: `\\frac{${a}}{${row1}} = ${ansLatex}`,
        sanityQuestion: "Is the probability strictly between 0 and 1?",
        sanityAnswer: `Yes: ${a}/${row1}.`
      }
    });
  };

  // ---- UNIT 10: DESMOS TIPS, TRICKS & HACKS (8 Skills — SY2026-2027 ACT COMPLIANT) ----

  GENERATORS["U10.S1"] = function (rng, seed, surface) {
    const scenarios = [
      {
        variant: "act_desmos_disabled_trig",
        promptText: "On the online ACT Testing Desmos calculator (SY2026–2027), you need to evaluate $\\sec(35^\\circ)$. Which entry works accurately in **Degrees** (the ACT default)?",
        promptLatex: "\\sec(35^\\circ)",
        choices: makeOrderedChoices([
          { label: "Type 1/cos(35) while staying in Degrees mode.", isCorrect: true },
          { label: "Type sec(35) directly in the expression line.", tag: "misread_target_expression", feedback: "ACT Testing Desmos disables csc, sec, and cot. Always use 1/sin, 1/cos, and 1/tan." },
          { label: "Type 1/sin(35) while staying in Degrees mode.", tag: "sohcahtoa_wrong_ref_angle", feedback: "Secant is the reciprocal of cosine (1/cos), not sine (1/sin)." },
          { label: "Switch to Complex Mode and type sec(35).", tag: "desmos_complex_radian_trap", feedback: "sec() is disabled in all modes, and Complex Mode forces Radians." }
        ])
      },
      {
        variant: "act_desmos_radians_switch",
        promptText: "On the online ACT Testing Desmos calculator, you are asked to graph $y = 3\\sin(2x)$ for $0 \\le x \\le \\pi$. What wrench-menu check must you make **first**?",
        promptLatex: "y = 3\\sin(2x), \\quad 0 \\le x \\le \\pi",
        choices: makeOrderedChoices([
          { label: "Switch from Degrees (ACT default) to Radians because π appears in the domain.", isCorrect: true },
          { label: "Leave it in Radians because ACT Testing Desmos always opens in Radians.", tag: "desmos_complex_radian_trap", feedback: "Unlike SAT Desmos, ACT Testing Desmos opens in DEGREES by default." },
          { label: "Create a Desmos folder to isolate the trig function.", tag: "misread_target_expression", feedback: "Folders, notes, and images are disabled on ACT Testing Desmos." },
          { label: "Turn on Complex Mode so π evaluates automatically.", tag: "desmos_complex_radian_trap", feedback: "Never use Complex Mode for real trig graphs; switch directly to Radians." }
        ])
      }
    ];
    const sc = rng.pick(scenarios);
    return finalizeProblem("U10.S1", seed, surface, {
      mode: "strategy",
      variant: sc.variant,
      promptText: sc.promptText,
      promptLatex: sc.promptLatex,
      choices: sc.choices,
      hints: [
        "ACT Testing Desmos opens in **Degrees** and disables `csc`, `sec`, `cot`, `mad`, `cov`, `covp`, folders, notes, and images.",
        "Always check Degrees vs. Radians before evaluating any trig expression."
      ],
      steps: [{ latex: "\\text{ACT Desmos: Degrees default; use } 1/\\sin,\\; 1/\\cos,\\; 1/\\tan", annotation: "Official SY2026–2027 ACT Testing Desmos rule." }]
    });
  };

  GENERATORS["U10.S2"] = function (rng, seed, surface) {
    const a = rng.int(2, 5);
    const b = rng.int(3, 9);
    const v = rng.pick(["p", "t", "k", "w"]);
    return finalizeProblem("U10.S2", seed, surface, {
      mode: "strategy",
      variant: "split_graph_vs_tilde",
      promptText: `To find **all** real solutions to $|${a}${v} - ${b}| = ${v} + 4$ in ACT Testing Desmos, which setup is guaranteed to reveal every solution without prompting an unwanted slider?`,
      promptLatex: `|${a}${v} - ${b}| = ${v} + 4`,
      choices: makeOrderedChoices([
        { label: `Replace ${v} with x and graph two lines: y = |${a}x - ${b}| and y = x + 4, then click every gray intersection dot.`, isCorrect: true },
        { label: `Type |${a}${v} - ${b}| ~ ${v} + 4 to list all solutions at once.`, tag: "desmos_tilde_single_root", feedback: "Tilde (~) regression returns only ONE numeric root and misses the second solution!" },
        { label: `Type |${a}${v} - ${b}| = ${v} + 4 directly using the letter ${v}.`, tag: "misread_target_expression", feedback: `Using a non-x variable (${v}) prompts a slider instead of graphing the equation.` },
        { label: `Add a Desmos note block and solve for ${v} inside it.`, tag: "misread_target_expression", feedback: "Notes are disabled on ACT Testing Desmos and do not solve equations." }
      ]),
      hints: [
        `Swap non-$x$ letters ($${v}$) to $x$ when graphing.`,
        "Split-graph ($y = \\text{LHS}$ and $y = \\text{RHS}$) shows ALL intersections; `~` finds only 1 root."
      ],
      steps: [
        { latex: `y = |${a}x - ${b}|, \\quad y = x + 4`, annotation: "Swap variable to x and click every intersection dot." }
      ]
    });
  };

  GENERATORS["U10.S3"] = function (rng, seed, surface) {
    const m = rng.int(2, 5);
    const k = rng.int(2, 4);
    const target = m * k;
    return finalizeProblem("U10.S3", seed, surface, {
      mode: "choice",
      variant: "desmos_slider_parallel",
      promptText: `You graph $y = ${m}x + 3$ and $${k}y = cx - 5$ with a slider for $c$ in ACT Testing Desmos. For what value of $c$ are the two lines **parallel** (zero intersections)?`,
      promptLatex: `y = ${m}x + 3, \\quad ${k}y = cx - 5`,
      choices: makeNumericChoices(target, String(target), [
        { val: m, tag: "misread_target_expression", feedback: `Divide the second equation by ${k}: slope is c/${k}, so c/${k} = ${m} gives c = ${target}.` },
        { val: -target, tag: "std_form_slope_sign", feedback: "Parallel lines have EQUAL slopes with the same sign." },
        { val: target + k, tag: "misread_target_expression", feedback: `Check slope: ${target}/${k} = ${m}.` }
      ]),
      hints: [
        "Parallel lines have equal slopes and different $y$-intercepts.",
        `In $${k}y = cx - 5$, the slope is $\\frac{c}{${k}}$. Set $\\frac{c}{${k}} = ${m} \\implies c = ${target}$.`
      ],
      steps: [
        { latex: `\\frac{c}{${k}} = ${m} \\implies c = ${target}`, annotation: "Match slopes (or slide c in Desmos until lines never intersect)." }
      ]
    });
  };

  GENERATORS["U10.S4"] = function (rng, seed, surface) {
    const h = rng.int(1, 5);
    const k = rng.int(2, 9);
    return finalizeProblem("U10.S4", seed, surface, {
      mode: "choice",
      variant: "desmos_gray_dots_vertex",
      promptText: `In ACT Testing Desmos, you enter $f(x) = -(x - ${h})^2 + ${k}$ and click the gray vertex dot at the top of the parabola. What is the **maximum value** of $f(x)$?`,
      promptLatex: `f(x) = -(x - ${h})^2 + ${k}`,
      choices: makeNumericChoices(k, String(k), [
        { val: h, tag: "misread_target_expression", feedback: `(${h}, ${k}) is the vertex; the MAXIMUM VALUE of f(x) is the y-coordinate (${k}), not the x-coordinate (${h}).` },
        { val: -k, tag: "vertex_form_h_sign_flip", feedback: "The vertex is at y = +" + k + "." },
        { val: k - h * h, tag: "misread_target_expression", feedback: `That is the y-intercept f(0), not the maximum value.` }
      ]),
      hints: [
        "Clicking the gray vertex dot shows $(x_{\\text{max}}, y_{\\text{max}})$.",
        `The maximum **value** of a function is always its $y$-coordinate: $${k}$.`
      ],
      steps: [
        { latex: `\\text{Vertex} = (${h}, ${k}) \\implies \\max f(x) = ${k}`, annotation: "Read the y-coordinate of the gray peak dot." }
      ]
    });
  };

  GENERATORS["U10.S5"] = function (rng, seed, surface) {
    const k = rng.pick([2, 3, 4, 5, 6]);
    const k2 = k * k;
    const twoK = 2 * k;
    return finalizeProblem("U10.S5", seed, surface, {
      mode: "strategy",
      variant: "desmos_3way_equiv",
      promptText: `An ACT question asks which of 4 complicated rational expressions is equivalent to $\\frac{x^2 - ${k2}}{x^2 - ${twoK}x + ${k2}}$ for $x > ${k}$. What is the fastest ACT Desmos equivalence check?`,
      promptLatex: `\\frac{x^2 - ${k2}}{x^2 - ${twoK}x + ${k2}} \\quad (x > ${k})`,
      choices: makeOrderedChoices([
        { label: `Graph y = original expression and y = each choice (or test at a non-trivial slider like x = ${k}.7) and pick the exact overlap.`, isCorrect: true },
        { label: "Test every choice at x = 0 and x = 1 only.", tag: "plug_in_zero_one_trap", feedback: `Never test only 0 or 1—they cause false matches and violate x > ${k}.` },
        { label: `Test every choice at x = ${k}.`, tag: "extraneous_root_unchecked", feedback: `At x = ${k}, the denominator is 0 (undefined)!` },
        { label: "Use a Desmos image upload to trace the curve.", tag: "misread_target_expression", feedback: "Images are disabled on ACT Testing Desmos." }
      ]),
      hints: [
        `Pick a non-trivial test value inside the domain ($x > ${k}$), such as $x = ${k}.7$, or compare overlapping graphs.`,
        `Avoid $0$, $1$, and domain exclusions ($x = ${k}$).`
      ],
      steps: [
        { latex: `\\frac{(x-${k})(x+${k})}{(x-${k})^2} = \\frac{x+${k}}{x-${k}}`, annotation: "Both algebra and Desmos overlap confirm the exact match." }
      ]
    });
  };

  GENERATORS["U10.S6"] = function (rng, seed, surface) {
    const a = rng.pick([2, 3, 5]);
    const b = rng.pick([2, 3]);
    return finalizeProblem("U10.S6", seed, surface, {
      mode: "choice",
      variant: "desmos_exp_log_mode",
      promptText: `You enter the table $(0, ${a}), (1, ${a * b}), (2, ${a * b * b})$ into ACT Testing Desmos and type $y_1 \\sim a \\cdot b^{x_1}$. What important ACT-specific setting should you know about exponential regressions?`,
      promptLatex: `y_1 \\sim a \\cdot b^{x_1}`,
      svgData: {
        type: "table",
        headers: ["x₁", "y₁"],
        rows: [["0", String(a)], ["1", String(a * b)], ["2", String(a * b * b)]]
      },
      choices: makeOrderedChoices([
        { label: "Log Mode is NOT auto-enabled on ACT Testing Desmos; check the box manually if fitting noisy data to match handheld TI-84 ExpReg.", isCorrect: true },
        { label: "Log Mode is permanently locked ON in ACT Testing Desmos just like on the SAT.", tag: "misread_target_expression", feedback: "Unlike SAT Desmos, ACT Testing Desmos does NOT auto-enable Log Mode." },
        { label: "Exponential regressions are disabled on ACT Testing Desmos.", tag: "misread_target_expression", feedback: "Table regressions (~) are fully enabled on ACT Testing Desmos." },
        { label: "You must type cov(x1, y1) before running an exponential regression.", tag: "misread_target_expression", feedback: "cov() and covp() are disabled on ACT Testing Desmos." }
      ]),
      hints: [
        "Exact exponential points give $a = " + a + ", b = " + b + "$ either way, but noisy regressions differ depending on `Log Mode`.",
        "Remember: ACT Testing Desmos does **not** auto-enable `Log Mode`."
      ],
      steps: [
        { latex: `a = ${a}, \\; b = ${b} \\implies y = ${a}(${b})^x`, annotation: "Note the manual Log Mode checkbox on ACT Desmos." }
      ]
    });
  };

  GENERATORS["U10.S7"] = function (rng, seed, surface) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      return finalizeProblem("U10.S7", seed, surface, {
        mode: "choice",
        variant: "desmos_complex_reset_trap",
        promptText: "You turn **Complex Mode** ON in ACT Testing Desmos to compute $\\frac{3 + 4i}{1 - 2i}$, then turn Complex Mode OFF before moving to a right-triangle trig question. What **mandatory** extra click must you make?",
        promptLatex: "\\text{Complex Mode ON} \\to \\text{OFF} \\to \\;?",
        choices: makeOrderedChoices([
          { label: "Manually click Degrees in the wrench menu, because Complex Mode switches Desmos to Radians and does NOT auto-reset.", isCorrect: true },
          { label: "None — turning Complex Mode OFF automatically restores Degrees.", tag: "desmos_complex_radian_trap", feedback: "CRITICAL ACT TRAP: Turning Complex Mode OFF leaves Desmos stuck in Radians!" },
          { label: "Restart the entire test browser because Complex Mode locks the calculator.", tag: "desmos_complex_radian_trap", feedback: "Just open the wrench menu and click Degrees." },
          { label: "Type sec(0) to reset the angle mode.", tag: "misread_target_expression", feedback: "sec() is disabled on ACT Testing Desmos." }
        ]),
        hints: [
          "Turning Complex Mode ON forces **Radians**.",
          "Turning Complex Mode OFF does **not** switch back to **Degrees**—you must click **Degrees** manually."
        ],
        steps: [
          { latex: "\\text{Wrench} \\to \\text{Complex OFF} \\to \\text{Click Degrees}", annotation: "Verify sin(30) = 0.5 before doing trig." }
        ]
      });
    }
    return finalizeProblem("U10.S7", seed, surface, {
      mode: "choice",
      variant: "desmos_matrix_list_hack",
      promptText: "Since ACT Testing Desmos does **not** have a Matrix Calculator tool, how can you compute $\\begin{bmatrix} 10 & -13 \\\\ -8 & 11 \\end{bmatrix} - \\begin{bmatrix} -9 & -17 \\\\ -8 & 14 \\end{bmatrix}$ cleanly in Desmos?",
      promptLatex: "\\begin{bmatrix} 10 & -13 \\\\ -8 & 11 \\end{bmatrix} - \\begin{bmatrix} -9 & -17 \\\\ -8 & 14 \\end{bmatrix}",
      choices: makeOrderedChoices([
        { label: "Enter entries as matching lists: [10, -13, -8, 11] - [-9, -17, -8, 14] to get [19, 4, 0, -3].", isCorrect: true },
        { label: "Open the built-in Matrix Calculator tab inside ACT Testing Desmos.", tag: "matrix_dim_mismatch", feedback: "There is no Matrix Calculator tool in ACT Testing Desmos." },
        { label: "Store each row inside a separate Desmos folder and subtract the folders.", tag: "matrix_dim_mismatch", feedback: "Folders are disabled on ACT Testing Desmos." },
        { label: "Use cov([10,-13], [-9,-17]) to subtract the matrices.", tag: "matrix_dim_mismatch", feedback: "cov() is disabled on ACT Testing Desmos and does not subtract matrices." }
      ]),
      hints: [
        "Entrywise matrix addition, subtraction, and scalar multiplication work cleanly with Desmos lists `[...]`.",
        "Keep entries in row-by-row order."
      ],
      steps: [
        { latex: "[10, -13, -8, 11] - [-9, -17, -8, 14] = [19, 4, 0, -3]", annotation: "Row-by-row list subtraction in ACT Desmos." }
      ]
    });
  };

  GENERATORS["U10.S8"] = function (rng, seed, surface) {
    const start = rng.int(8, 20);
    const list = [start, start + 3, start + 6, start + 10, start + 16];
    const listStr = `[${list.join(", ")}]`;
    return finalizeProblem("U10.S8", seed, surface, {
      mode: "choice",
      variant: "desmos_stats_active_check",
      promptText: `You enter a list $L = ${listStr}$ in ACT Testing Desmos (SY2026–2027). Which of the following commands is **confirmed active** on the ACT Testing Desmos build?`,
      promptLatex: `L = ${listStr}`,
      choices: makeOrderedChoices([
        { label: "stdev(L), mean(L), median(L), and boxplot(L)", isCorrect: true },
        { label: "mad(L) for mean absolute deviation", tag: "misread_target_expression", feedback: "mad() is disabled on SY2026–2027 ACT Testing Desmos." },
        { label: "cov(L, M) and covp(L, M) for covariance", tag: "misread_target_expression", feedback: "cov() and covp() are disabled on SY2026–2027 ACT Testing Desmos." },
        { label: "tone(L) for audio-graphing the data distribution", tag: "misread_target_expression", feedback: "tone() is disabled on standard ACT Testing Desmos." }
      ]),
      hints: [
        "Confirmed active: `mean`, `median`, `stdev`, `stdevp`, `var`, `varp`, `quartile`, `boxplot`, `distance`, `midpoint`.",
        "Disabled on ACT: `mad`, `cov`, `covp`, `tone`, `sec`/`csc`/`cot`, folders, notes, images."
      ],
      steps: [
        { latex: "\\text{Active: } \\operatorname{mean}(L),\\; \\operatorname{median}(L),\\; \\operatorname{stdev}(L),\\; \\operatorname{boxplot}(L)", annotation: "Use only confirmed SY2026–2027 ACT Desmos built-ins." }
      ]
    });
  };

  // =========================================================================
  // 8. SEED-LOCKED ASSESSMENT GENERATOR (ALL 16 ASSESSMENTS + UNIT 2+ SPIRAL TAIL)
  // =========================================================================

  function getAssessmentSkillSlots(assessmentId) {
    const cfg = root.CourseConfig;
    const byUnit = (uId) => (cfg && cfg.skillOrder ? cfg.skillOrder.filter((s) => s.startsWith(uId + ".")) : []);

    if (assessmentId === "DIAG") {
      return [
        "U1.S2", "U1.S4", "U2.S3", "U2.S4",
        "U3.S1", "U3.S3", "U3.S5", "U4.S2", "U4.S6",
        "U5.S1", "U5.S3", "U5.S5", "U5.S6",
        "U6.S1", "U6.S4", "U7.S3", "U8.S1",
        "U9.S1", "U9.S3", "U9.S5"
      ];
    }
    if (assessmentId === "CI1") {
      return [
        "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5",
        "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
        "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5",
        "U4.S1", "U4.S2", "U4.S3", "U4.S5", "U4.S6"
      ];
    }
    if (assessmentId === "CI2") {
      return [
        "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5", "U5.S6", "U5.S2",
        "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5", "U6.S6", "U6.S4",
        "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5", "U7.S2"
      ];
    }
    if (assessmentId === "MOCK1" || assessmentId === "FINAL") {
      // Exact 45-item Enhanced ACT difficulty ramp & 5-domain blueprint:
      // 12 Domain N (5 U1 + 7 U2), 10 Domain A (5 U3 + 5 U4), 8 Domain F (8 U5), 9 Domain G (3 U6 + 3 U7 + 3 U8), 6 Domain S (6 U9)
      return [
        // Q1-Q15 (Mostly L1-L2)
        "U1.S1", "U2.S1", "U2.S3", "U3.S1", "U3.S3",
        "U4.S1", "U5.S1", "U6.S1", "U6.S2", "U7.S1",
        "U9.S4", "U1.S2", "U2.S2", "U2.S4", "U3.S4",
        // Q16-Q30 (Mostly L2-L3)
        "U1.S3", "U2.S1", "U2.S3", "U3.S2", "U4.S2",
        "U5.S2", "U5.S5", "U6.S4", "U7.S2", "U8.S1",
        "U9.S1", "U9.S2", "U2.S5", "U3.S5", "U5.S3",
        // Q31-Q45 (Mostly L3-L4)
        "U1.S4", "U1.S5", "U4.S3", "U4.S5", "U4.S6",
        "U5.S4", "U5.S6", "U5.S2", "U5.S5", "U7.S3",
        "U8.S2", "U8.S4", "U9.S3", "U9.S5", "U9.S1"
      ];
    }

    // Unit checks U0-U10
    const aDef = (cfg && cfg.assessments || []).find((a) => a.id === assessmentId);
    const targetCount = aDef ? aDef.itemCount : 15;
    const uSkills = byUnit(assessmentId);
    const slots = [];
    for (let i = 0; i < targetCount; i++) {
      slots.push(uSkills[i % uSkills.length]);
    }
    return slots;
  }

  function ensureChoiceFormat(prob, rng) {
    if (prob.choices && prob.choices.length === 4) {
      prob.mode = "choice";
      const corr = findCorrectChoice(prob.choices);
      prob.answer = { type: "choice", canonical: corr ? corr.id : "A", latex: corr ? corr.latex : "A" };
      return prob;
    }
    // Convert keypad numeric problem into 4-choice Enhanced ACT item
    const rat = MathTypes.Rational.parse(prob.answer && prob.answer.canonical);
    const val = rat ? rat.value : 0;
    prob.choices = makeNumericChoices(val, (prob.answer && prob.answer.latex) || String(val), [
      { val: val + 2, tag: "misread_target_expression", feedback: "Check your arithmetic." },
      { val: val - 2, tag: "misread_target_expression", feedback: "Check signs and intermediate steps." },
      { val: val === 0 ? 4 : -val, tag: "misread_target_expression", feedback: "Verify the sign of your final result." }
    ]);
    prob.mode = "choice";
    const corr = findCorrectChoice(prob.choices);
    prob.answer = { type: "choice", canonical: corr ? corr.id : "A", latex: corr ? corr.latex : "A" };
    return prob;
  }

  function generateAssessment(assessmentId, form = "A") {
    const cfg = root.CourseConfig || { id: "act-math", assessments: [], units: [], features: { spiral: { unitTestSpiralCount: 3 } } };
    const aDef = (cfg.assessments || []).find((a) => a.id === assessmentId) || {
      id: assessmentId,
      type: "unit",
      title: `ACT Math Assessment ${assessmentId}`,
      openForms: ["A"],
      itemCount: 15
    };
    const masterSeed = hashSeed(`${cfg.id}:${assessmentId}:FORM-${form}`);
    const slots = getAssessmentSkillSlots(assessmentId);
    const seenPrompts = new Set();
    const items = [];

    for (let i = 0; i < slots.length; i++) {
      const skId = slots[i];
      let prob = null;
      for (let retry = 0; retry < 12; retry++) {
        const slotSeed = retry === 0
          ? hashSeed(`${masterSeed}:item:${i}`)
          : hashSeed(`${masterSeed}:item:${i}:retry:${retry}`);
        const candidate = ensureChoiceFormat(generate(skId, slotSeed, { surface: "desktop" }), createRng(slotSeed));
        const pKey = `${candidate.promptText}||${candidate.promptLatex}`;
        if (!seenPrompts.has(pKey) || retry === 11) {
          seenPrompts.add(pKey);
          prob = candidate;
          break;
        }
      }
      items.push({
        itemNumber: i + 1,
        sectionId: null,
        isSpiral: false,
        problem: prob,
        readinessDomain: prob.readinessDomain,
        keySteps: prob.steps || []
      });
    }

    // Unit 2+ deterministic 3-item Spiral Tail (`unitTestSpiralCount: 3`)
    const uIdx = (cfg.units || []).findIndex((u) => u.id === (aDef.unitId || aDef.id));
    const spiralCount = (cfg.features && cfg.features.spiral && cfg.features.spiral.unitTestSpiralCount) || 3;
    if (aDef.type === "unit" && uIdx >= 2) {
      const priorUnits = cfg.units.slice(0, uIdx);
      const priorSkills = [];
      for (const pu of priorUnits) {
        for (const s of (pu.skills || [])) priorSkills.push(s.id);
      }
      if (priorSkills.length > 0) {
        const spRng = createRng(hashSeed(`${masterSeed}:spiral:picker`));
        const picked = spRng.shuffle(priorSkills).slice(0, spiralCount);
        for (let j = 0; j < picked.length; j++) {
          const spSeed = hashSeed(`${masterSeed}:spiral:${j}`);
          const spProb = ensureChoiceFormat(generate(picked[j], spSeed, { surface: "desktop" }), createRng(spSeed));
          items.push({
            itemNumber: items.length + 1,
            sectionId: "spiral-tail",
            isSpiral: true,
            problem: spProb,
            readinessDomain: spProb.readinessDomain,
            keySteps: spProb.steps || []
          });
        }
      }
    }

    const pinLocked = Array.isArray(aDef.openForms) ? !aDef.openForms.includes(form) : false;
    return {
      id: aDef.id,
      unitId: aDef.unitId || null,
      type: aDef.type,
      form,
      title: `${aDef.title} — Form ${form}`,
      pinLocked,
      sections: aDef.sections || null,
      items
    };
  }

  // =========================================================================
  // 9. PUBLIC ENGINE API (`generate`, `generateTwin`, `grade`, `generateAssessment`)
  // =========================================================================

  function generate(skillId, rawSeed, options) {
    const opts = options || {};
    const surface = opts.surface === "mobile" ? "mobile" : (opts.surface === "print" ? "print" : "desktop");
    const seed = hashSeed(rawSeed !== undefined ? rawSeed : `${skillId}:default`);
    const rng = createRng(seed);
    const gen = GENERATORS[skillId];
    if (!gen) {
      throw new Error(`No generator registered for ACT Math skill "${skillId}".`);
    }
    return gen(rng, seed, surface, opts);
  }

  function generateTwin(problem) {
    if (!problem || !problem.skillId) return null;
    for (let attempt = 1; attempt <= 10; attempt++) {
      const twinSeed = hashSeed(`${problem.seed}:twin:${attempt}`);
      const twin = generate(problem.skillId, twinSeed, { surface: problem.surface, variant: problem.variant });
      if (twin.promptLatex !== problem.promptLatex || twin.promptText !== problem.promptText) {
        return twin;
      }
    }
    return generate(problem.skillId, hashSeed(`${problem.seed}:twin:fallback`), { surface: problem.surface });
  }

  const Engine = {
    hashSeed,
    createRng,
    boundedSample,
    MathTypes,
    generate,
    generateTwin,
    grade,
    checkIntermediateStep,
    generateAssessment,
    getRefresher,
    _generators: GENERATORS,
    _helpers: {
      gcd, lcm, simpFrac, fracStr, fracLatex, signedTerm, fmtLinearLatex, fmtQuadLatex,
      fmtMoney, fmtMoneyLatex, fmtNumberLatex, makeNumericChoices, makeOrderedChoices,
      findCorrectChoice, finalizeProblem, domainForUnit
    }
  };

  root.Engine = Engine;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = Engine;
  }
})(typeof window !== "undefined" ? window : globalThis);
