/**
 * Vebert Does Math — Digital SAT Math Deterministic Procedural Engine
 * File: courses/sat-math/engine.js
 * Platform Core Target: v1.2.4 / v1.3.1
 * Deterministic Mulberry32 PRNG (zero Math.random()). Exact BigInt Bluebook SATGridVal grader.
 * Strict Mobile No-Calculator Rule. Authentic College Board SAT Question Bank Style Mirroring.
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
  // 2. EXACT ARITHMETIC, BLUEBOOK SATGridVal & MATH TYPES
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

  function bigGcd(a, b) {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) {
      const r = a % b;
      a = b;
      b = r;
    }
    return a || 1n;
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
    const neg = f.n < 0 ? "-" : "";
    return `${neg}\\frac{${Math.abs(f.n)}}{${f.d}}`;
  }

  function signedTerm(coeff, varStr, isFirst) {
    if (coeff === 0) return "";
    const abs = Math.abs(coeff);
    const sign = coeff < 0 ? (isFirst ? "-" : " - ") : (isFirst ? "" : " + ");
    if (!varStr) return `${sign}${abs}`;
    return `${sign}${abs === 1 ? "" : abs}${varStr}`;
  }

  function fmtLinearLatex(a, b, v = "x") {
    let out = signedTerm(a, v, true);
    out += signedTerm(b, "", !out);
    return out || "0";
  }

  function fmtQuadLatex(a, b, c, v = "x") {
    let out = signedTerm(a, `${v}^2`, true);
    out += signedTerm(b, v, !out);
    out += signedTerm(c, "", !out);
    return out || "0";
  }

  function fmtNum(n) {
    if (Number.isInteger(n)) return String(n);
    return String(Number(n.toFixed(4)));
  }

  // Exact Bluebook SAT SPR Grader (ported from reference qa_v32_4_27_sat_grid.mjs / app.js)
  function satGridLimit(val) {
    return /^[-−]/.test(String(val ?? "")) ? 6 : 5;
  }

  function satGridNumber(value) {
    const raw = String(value ?? "").replace(/\u2212/g, "-");
    if (!/^-?(?:\d+\/\d+|(?:\d+(?:\.\d+)?|\.\d+))$/.test(raw)) return null;
    const negative = raw.startsWith("-");
    const s = negative ? raw.slice(1) : raw;
    let numerator;
    let denominator;
    try {
      if (s.includes("/")) {
        const [a, b] = s.split("/");
        numerator = BigInt(a);
        denominator = BigInt(b);
      } else if (s.includes(".")) {
        const [whole, decimal] = s.split(".");
        denominator = 10n ** BigInt(decimal.length);
        numerator = BigInt((whole || "0") + decimal);
      } else {
        numerator = BigInt(s);
        denominator = 1n;
      }
    } catch (_) {
      return null;
    }
    if (denominator === 0n) return null;
    if (negative) numerator = -numerator;
    return { n: numerator, d: denominator };
  }

  function satGridResponseValid(value) {
    const raw = String(value ?? "").replace(/\u2212/g, "-");
    if (!raw || raw.length > satGridLimit(raw)) return false;
    return satGridNumber(raw) !== null;
  }

  function satGridEqual(a, b) {
    return a.n * b.d === b.n * a.d;
  }

  function satGridExactDecimalFits(source) {
    const absolute = source.n < 0n ? -source.n : source.n;
    const g = bigGcd(absolute, source.d);
    let b = source.d / g;
    let twos = 0;
    let fives = 0;
    while (b % 2n === 0n) { twos++; b /= 2n; }
    while (b % 5n === 0n) { fives++; b /= 5n; }
    if (b !== 1n) return false;
    const decimals = Math.max(twos, fives);
    const whole = (absolute / source.d).toString();
    const wholeDigits = absolute < source.d ? 0 : whole.length;
    const chars = (source.n < 0n ? 1 : 0) + wholeDigits + (decimals ? 1 + decimals : 0);
    return chars <= satGridLimit(source.n < 0n ? "-" : "0");
  }

  function satGridDecimalApproximation(source, value, parsed) {
    if (satGridExactDecimalFits(source)) return false;
    const raw = String(value).replace(/\u2212/g, "-");
    const dot = raw.indexOf(".");
    if (dot < 0) return false;
    const sign = raw.startsWith("-") ? 1 : 0;
    const whole = raw.slice(sign, dot);
    const fracDigits = raw.length - dot - 1;
    if (fracDigits < 1 || fracDigits !== satGridLimit(raw) - dot - 1) return false;
    if (whole.length > 1 && whole.startsWith("0")) return false;
    const magnitude = source.n < 0n ? -source.n : source.n;
    if ((source.n < 0n) !== (parsed.n < 0n) && parsed.n !== 0n) return false;
    const factor = 10n ** BigInt(fracDigits);
    const scaled = magnitude * factor;
    const lower = scaled / source.d;
    const remainder = scaled % source.d;
    if (remainder === 0n) return false;
    const upper = lower + (2n * remainder >= source.d ? 1n : 0n);
    const submitted = parsed.n < 0n ? -parsed.n : parsed.n;
    return parsed.d === factor && (submitted === lower || submitted === upper);
  }

  function satGridFloat(rat) {
    return Number(rat.n) / Number(rat.d);
  }

  function gradeSATGrid(rawInput, expectedSpec) {
    const rawOrig = String(rawInput ?? "").trim();
    const raw = rawOrig.replace(/\u2212/g, "-");
    const mk = (obj) => Object.assign({ feedback: obj.message }, obj);
    if (!raw) {
      return mk({ status: "invalid", message: "Enter a number, fraction (a/b), or decimal." });
    }
    // 1. Mixed number check (non-penalizing needs_format nudge)
    if (/^-?\d+\s+\d+\/\d+$/.test(raw)) {
      return mk({
        status: "needs_format",
        misconceptionTag: "sat_spr_no_mixed_number",
        message: "Bluebook SPR boxes do not accept mixed numbers (3 1/2 reads as 31/2). Convert to an improper fraction (a/b) or decimal."
      });
    }
    // 2. Disallowed symbols check ($, %, comma, internal spaces, leading +)
    if (/[$%,+\s]/.test(raw)) {
      return mk({
        status: "needs_format",
        misconceptionTag: "sat_spr_no_symbols",
        message: "Do not include $, %, commas, +, or spaces in a Bluebook SPR box — enter only digits, a fraction bar (/), a decimal point (.), and an optional leading minus (-)."
      });
    }
    // 3. Character limit check (5 positive / 6 negative)
    const limit = satGridLimit(raw);
    if (raw.length > limit) {
      return mk({
        status: "needs_format",
        misconceptionTag: "sat_spr_too_long",
        message: `Bluebook SPR boxes allow at most ${limit} characters (${raw.startsWith("-") ? "6 including -" : "5 for positive values"}). Enter an equivalent fraction or truncate/round to fit.`
      });
    }
    const parsed = satGridNumber(raw);
    if (!parsed) {
      return mk({ status: "invalid", message: "Enter a valid number, fraction (a/b), or decimal." });
    }

    // Check acceptedValues or single canonical value
    const accepted = Array.isArray(expectedSpec && expectedSpec.acceptedValues) && expectedSpec.acceptedValues.length > 0
      ? expectedSpec.acceptedValues
      : [expectedSpec && expectedSpec.canonical !== undefined ? expectedSpec.canonical : expectedSpec];

    // Check interval acceptance if present
    if (expectedSpec && expectedSpec.interval) {
      const iv = expectedSpec.interval;
      const v = satGridFloat(parsed);
      const loOk = iv.min === undefined ? true : (iv.minInclusive ? v >= iv.min - 1e-9 : v > iv.min + 1e-9);
      const hiOk = iv.max === undefined ? true : (iv.maxInclusive ? v <= iv.max + 1e-9 : v < iv.max - 1e-9);
      if (loOk && hiOk) return mk({ status: "correct", message: "Correct!" });
      return mk({ status: "incorrect", message: "That value is outside the required range." });
    }

    let nearUnderRounded = false;
    for (const ans of accepted) {
      const source = satGridNumber(String(ans));
      if (!source) continue;
      if (satGridEqual(parsed, source) || satGridDecimalApproximation(source, raw, parsed)) {
        return mk({ status: "correct", message: "Correct!" });
      }
      // Detect under-rounded non-terminating decimal (e.g., .67 for 2/3 or -.33 for -1/3)
      if (!satGridExactDecimalFits(source) && raw.includes(".") && raw.length < limit) {
        const diff = Math.abs(satGridFloat(parsed) - satGridFloat(source));
        if (diff <= 0.025) nearUnderRounded = true;
      }
    }

    if (nearUnderRounded) {
      return mk({
        status: "needs_format",
        misconceptionTag: "sat_spr_fill_box",
        message: "Fill the entire Bluebook SPR box for a non-terminating decimal (e.g., .6666 or 0.667, never .67), or enter the exact fraction."
      });
    }
    return mk({ status: "incorrect", message: "Not quite — check your algebra or verify with Desmos." });
  }

  const MathTypes = {
    SATGridVal: {
      name: "SATGridVal",
      limit: satGridLimit,
      parse: satGridNumber,
      isValid: satGridResponseValid,
      grade: gradeSATGrid
    },
    Rational: {
      name: "Rational",
      parse(s) { return satGridNumber(String(s ?? "").trim()); },
      equal(a, b) {
        const ra = satGridNumber(String(a ?? "").trim());
        const rb = satGridNumber(String(b ?? "").trim());
        return Boolean(ra && rb && satGridEqual(ra, rb));
      }
    },
    Polynomial: {
      name: "Polynomial",
      normalize(s) { return String(s ?? "").replace(/\s+/g, "").replace(/\u2212/g, "-").toLowerCase(); }
    },
    FactoredPoly: {
      name: "FactoredPoly",
      normalize(s) { return String(s ?? "").replace(/\s+/g, "").replace(/\u2212/g, "-").toLowerCase(); }
    },
    OrderedPair: {
      name: "OrderedPair",
      parse(s) {
        const m = String(s ?? "").trim().replace(/\u2212/g, "-").match(/^\(\s*([^,]+)\s*,\s*([^)]+)\s*\)$/);
        if (!m) return null;
        const x = satGridNumber(m[1].trim());
        const y = satGridNumber(m[2].trim());
        return (x && y) ? { x, y } : null;
      }
    },
    SolutionSet: {
      name: "SolutionSet",
      parse(s) {
        const parts = String(s ?? "").replace(/\u2212/g, "-").split(",").map((p) => satGridNumber(p.trim())).filter(Boolean);
        return parts.length ? parts : null;
      }
    },
    Radical: {
      name: "Radical",
      normalize(s) { return String(s ?? "").replace(/\s+/g, "").replace(/\\sqrt/g, "sqrt").toLowerCase(); }
    },
    CircleEq: {
      name: "CircleEq",
      normalize(s) { return String(s ?? "").replace(/\s+/g, "").replace(/\u2212/g, "-").toLowerCase(); }
    }
  };

  // =========================================================================
  // 3. CB QUESTION BANK MIRRORING & CHOICE BUILDERS
  // =========================================================================

  /**
   * Builds 4 strictly ascending numeric MCQ choices (A, B, C, D) matching CB SAT style.
   * Ensures unique labels and values; sets _isNumericOrdered = true so finalizeProblem preserves order.
   */
  function sortNumericChoicesAsc(entries, rng) {
    const seen = new Set();
    const uniq = [];
    for (const e of entries) {
      const key = String(e.latex ?? e.label ?? e.value).trim();
      const valKey = Number(e.value).toFixed(6);
      if (seen.has(key) || seen.has(`v:${valKey}`)) continue;
      seen.add(key);
      seen.add(`v:${valKey}`);
      uniq.push(Object.assign({}, e));
    }
    // Pad if deduplication dropped below 4
    let padStep = 1;
    const corr = uniq.find((u) => u.isCorrect) || uniq[0];
    const baseVal = corr ? Number(corr.value) : 0;
    while (uniq.length < 4 && padStep < 50) {
      const sign = (padStep % 2 === 0 ? 1 : -1) * (rng && rng.next() < 0.5 ? 1 : -1);
      const cand = Number.isInteger(baseVal) ? baseVal + sign * padStep : Number((baseVal + sign * padStep * 0.5).toFixed(2));
      const cStr = fmtNum(cand);
      if (!seen.has(cStr) && !seen.has(`v:${cand.toFixed(6)}`)) {
        seen.add(cStr);
        seen.add(`v:${cand.toFixed(6)}`);
        uniq.push({ value: cand, label: cStr, latex: cStr, isCorrect: false });
      }
      padStep++;
    }
    uniq.sort((a, b) => Number(a.value) - Number(b.value));
    const ids = ["A", "B", "C", "D"];
    const out = uniq.slice(0, 4).map((c, idx) => ({
      id: ids[idx],
      label: String(c.label ?? c.latex ?? fmtNum(c.value)),
      latex: c.latex !== undefined ? String(c.latex) : String(c.label ?? fmtNum(c.value)),
      isCorrect: Boolean(c.isCorrect),
      misconceptionTag: c.misconceptionTag || null
    }));
    out._isNumericOrdered = true;
    return out;
  }

  /**
   * Generates balanced ascending numeric choices around `correctVal` so the correct letter
   * lands evenly across A, B, C, D across seeds while still including authentic distractor values.
   */
  function makeBalancedNumericChoices(rng, correctObj, distractorObjs, opts) {
    const o = opts || {};
    const cVal = Number(correctObj.value);
    const cLatex = String(correctObj.latex ?? correctObj.label ?? fmtNum(cVal));
    const isDeg = /\^\\circ|°/.test(cLatex);
    const isPi = /\\pi/.test(cLatex);
    const fmtLbl = o.formatLabel || (isDeg ? (v) => `${fmtNum(v)}°` : (isPi ? (v) => `${fmtNum(v)}π` : fmtNum));
    const fmtLtx = o.formatLatex || (isDeg ? (v) => `${fmtNum(v)}^\\circ` : (isPi ? (v) => `${fmtNum(v)}\\pi` : fmtNum));
    const minVal = o.minVal !== undefined ? o.minVal : -Infinity;
    const maxVal = o.maxVal !== undefined ? o.maxVal : Infinity;

    const targetRank = rng.int(0, 3); // 0=A, 1=B, 2=C, 3=D
    const below = [];
    const above = [];
    const seen = new Set([cVal.toFixed(6), cLatex.trim()]);

    for (const d of distractorObjs) {
      const dv = Number(d.value);
      const lbl = String(d.latex ?? d.label ?? fmtLtx(dv)).trim();
      if (!Number.isFinite(dv) || dv < minVal || dv > maxVal || seen.has(dv.toFixed(6)) || seen.has(lbl)) continue;
      seen.add(dv.toFixed(6));
      seen.add(lbl);
      if (dv < cVal) below.push(d);
      else above.push(d);
    }

    const step = o.step || (Number.isInteger(cVal) ? Math.max(1, Math.min(4, Math.ceil(Math.abs(cVal) / 4) || 1)) : 0.5);
    let k = 1;
    while (below.length < targetRank && k < 40) {
      const v = Number.isInteger(cVal) && Number.isInteger(step) ? cVal - k * step : Number((cVal - k * step).toFixed(2));
      if (v < minVal) break;
      const lbl = fmtLbl(v);
      const ltx = fmtLtx(v);
      if (!seen.has(v.toFixed(6)) && !seen.has(ltx)) {
        seen.add(v.toFixed(6));
        seen.add(ltx);
        below.push({ value: v, label: lbl, latex: ltx, isCorrect: false });
      }
      k++;
    }
    const needAbove = 3 - Math.min(below.length, targetRank);
    k = 1;
    while (above.length < needAbove && k < 60) {
      const v = Number.isInteger(cVal) && Number.isInteger(step) ? cVal + k * step : Number((cVal + k * step).toFixed(2));
      if (v > maxVal) break;
      const lbl = fmtLbl(v);
      const ltx = fmtLtx(v);
      if (!seen.has(v.toFixed(6)) && !seen.has(ltx)) {
        seen.add(v.toFixed(6));
        seen.add(ltx);
        above.push({ value: v, label: lbl, latex: ltx, isCorrect: false });
      }
      k++;
    }

    const chosen = [
      ...below.slice(0, targetRank),
      Object.assign({ isCorrect: true }, correctObj),
      ...above.slice(0, needAbove)
    ];
    return sortNumericChoicesAsc(chosen, rng);
  }

  function makeVerbalChoices(items) {
    const ids = ["A", "B", "C", "D"];
    return items.slice(0, 4).map((c, idx) => ({
      id: ids[idx],
      label: String(c.label),
      latex: c.latex !== undefined ? String(c.latex) : "",
      isCorrect: Boolean(c.isCorrect),
      misconceptionTag: c.misconceptionTag || null
    }));
  }

  function findCorrectChoice(choices) {
    return (choices || []).find((c) => c.isCorrect) || null;
  }

  function domainForUnit(unitId) {
    if (unitId === "U0") return "META";
    if (unitId === "U1" || unitId === "U2") return "ALG";
    if (unitId === "U3" || unitId === "U4" || unitId === "U5") return "ADV";
    if (unitId === "U6" || unitId === "U7") return "PSDA";
    if (unitId === "U8" || unitId === "U9") return "GEO";
    return "ALG";
  }

  const SKILL_HINTS = {
    "U0.S1": ["Remember the Digital SAT has two 35-minute, 22-question modules; Module 1 locks permanently once you advance.", "Use a two-pass strategy: bank fast items first, flag time-sinks, and never leave any item blank."],
    "U0.S2": ["Bluebook SPR boxes allow 5 characters for positive answers and 6 for negative answers — no mixed numbers, %, $, commas, or spaces.", "For repeating decimals like 2/3, either enter the exact fraction (2/3) or fill the entire box (.6666 or 0.667)."],
    "U0.S3": ["Check the exact target quantity in the final sentence before choosing a value to test.", "For backsolving, test a middle choice (B or C) first so you can eliminate in one direction."],
    "U0.S4": ["Replace any non-x letter (like p, t, or n) with x so Desmos graphs and solves instead of creating a slider.", "Click the gray intersection or zero dot directly, or convert f(x) to a table via the Gear icon."],
    "U0.S5": ["Never use plain x or y in a Desmos tilde (~) regression — always add a subscript like x1, y1.", "For 'true for all x' identities, set x1 = [1...10], regress LHS(x1) ~ RHS(x1), and verify LHS(x1) - RHS(x1) = 0."],
    "U0.S6": ["Ask whether a 3-second algebraic shortcut (Vieta, ratio test, cofunction) beats typing into Desmos.", "For frequency tables use D = repeat(V, F); for sliders widen bounds if the answer lies outside [-10, 10]."],
    "U0.S7": ["Underline the final target phrase and units first, then tag fixed amounts (b) vs. repeating rates (m).", "Test one concrete number (like t = 1 or x = 10) to confirm your equation matches the story."],
    "U1.S1": ["Clear fractions first by multiplying every term on both sides by the LCD, then check if the prompt asks for ax + b instead of x.", "Desmos check: swap the variable to x and graph y = LHS and y = RHS (or run LHS(x1) ~ RHS(x1))."],
    "U1.S2": ["Compute slope m = (y2 - y1)/(x2 - x1); perpendicular slopes are negative reciprocals (-1/m).", "Watch axis tick scales on SAT graphs — never count raw grid boxes without reading the tick numbers."],
    "U1.S3": ["In y = mx + b, m is the change per 1 unit of x and b is the starting value when x = 0.", "In Ax + By = C, A and B are per-unit rates/prices and C is the combined total."],
    "U1.S4": ["Combine like terms on each side so both sides are in mx + b form.", "No solution = same x-coefficient, different constants; infinitely many solutions = identical on both sides."],
    "U1.S5": ["Remember to flip the inequality sign whenever you multiply or divide by a negative number.", "For 2D shaded regions, dashed (< or >) excludes the boundary line; test (0, 0) or plot choice points in Desmos."],
    "U1.S6": ["Isolate the absolute value first: |A| = k (with k > 0) splits into TWO equations, A = k and A = -k.", "Desmos check: graph y = |LHS| and y = RHS and click both intersection points."],
    "U2.S1": ["Check if adding/subtracting the two equations directly gives the requested expression (like x + y) in one step.", "Desmos check: type both Ax + By = C equations verbatim and click the gray intersection dot (or use bracket regression)."],
    "U2.S2": ["Write one equation for the total count (x + y = N) and a second for total value/cost (p1*x + p2*y = Total).", "Re-read the final sentence so you report the requested item count, not the other variable."],
    "U2.S3": ["Align both equations in Ax + By = C order first before comparing ratios a1/a2 = b1/b2.", "For no solution, a1/a2 = b1/b2 != c1/c2; for infinite solutions, all three ratios are equal (verify with a Desmos slider)."],
    "U2.S4": ["Translate 'at most' as <= (ceiling) and 'at least' as >= (floor), matching each constraint to its units.", "Verify by plugging a test point into both inequalities to confirm it lies in the feasible region."],
    "U2.S5": ["Look for a 3-second shortcut first: direct equation addition/subtraction or aligned coefficient ratios.", "If coefficients are messy or ask for x + y, type both equations verbatim in Desmos or run a bracket regression."],
    "U3.S1": ["Distribute minus signs to EVERY term inside parentheses, and remember (a + b)^2 = a^2 + 2ab + b^2.", "Look for GCF first, then difference of squares a^2 - b^2 = (a - b)(a + b)."],
    "U3.S2": ["Match leading and constant terms first, or test x = 2 in the prompt and each choice.", "Desmos check: graph y = prompt and each choice — equivalent expressions overlap completely (or use x1 = [1...10] regression)."],
    "U3.S3": ["Same-base multiplication adds exponents (x^a * x^b = x^(a+b)); power-of-a-power multiplies ((x^a)^b = x^(ab)).", "Convert roots to fractional powers: nth root of x^m = x^(m/n), and rewrite bases to a common prime base."],
    "U3.S4": ["Isolate the radical before squaring both sides (or multiply through by the LCD for rational equations).", "ALWAYS plug solutions back into the original equation (or confirm an actual intersection in Desmos) to reject extraneous roots."],
    "U3.S5": ["Undo operations around the target variable in reverse PEMDAS order; factor the target out if it appears twice.", "Avoid Desmos here — algebraic isolation is faster, or verify by plugging simple numbers for the other letters."],
    "U3.S6": ["By the Factor Theorem, (x - r) is a factor iff p(r) = 0 (watch the sign flip: (x + 3) means x = -3).", "Desmos check: graph y = p(x) and click the x-intercepts, or evaluate p(c) directly."],
    "U4.S1": ["Set the equation equal to 0 first, then factor, use the Quadratic Formula, or graph y = LHS and y = RHS in Desmos.", "Check whether the prompt asks for the positive solution, the sum of solutions, or the value of an expression."],
    "U4.S2": ["Standard ax^2 + bx + c shows y-intercept c; vertex a(x - h)^2 + k shows min/max (h, k); factored shows zeros.", "Watch the sign inside (x - h)^2: (x - 4)^2 has vertex x = +4, while (x + 4)^2 has vertex x = -4."],
    "U4.S3": ["For ax^2 + bx + c = 0, Vieta's sum of solutions is -b/a and product is c/a (don't forget to divide by a!).", "The vertex x-coordinate sits halfway between the roots at h = -b/(2a)."],
    "U4.S4": ["Move all terms to one side (= 0), identify a, b, c, and compute the discriminant b^2 - 4ac.", "> 0 gives 2 real solutions, = 0 gives 1 real solution (tangent), < 0 gives 0 real solutions (verify with a Desmos slider)."],
    "U4.S5": ["Set the linear y-expression equal to the quadratic y-expression, move all terms to one side (= 0), and solve or check b^2 - 4ac.", "Desmos check: type both equations verbatim and click the intersection dot(s)."],
    "U4.S6": ["Enter the given (x, y) pairs in a Desmos table (Ctrl+Alt+T) and run y1 ~ a*x1^2 + b*x1 + c.", "Once a, b, c are solved, evaluate the requested target expression (like f(3) or a + b + c) on the next line."],
    "U4.S7": ["Choose the fastest tool: Vieta (-b/a, c/a) for sums/products, discriminant for solution-count constants, regression for 3+ table points.", "Avoid full Quadratic Formula expansion when a 3-second Vieta or Desmos click gives the exact answer."],
    "U5.S1": ["For f(g(x)), evaluate the inner function g(x) first, then plug that output into the outer function f.", "Desmos check: define f(x) = ... and g(x) = ..., then type f(g(k)) directly."],
    "U5.S2": ["f(x - h) shifts RIGHT by h, f(x + h) shifts LEFT by h, and + k shifts UP by k.", "Track a single anchor point like the vertex or y-intercept to verify the shifted coordinates."],
    "U5.S3": ["Linear models add a constant amount per step; exponential models multiply by a constant factor (1 +/- r).", "Read the growth/decay rate from the base: 1.08 means +8% growth; 0.85 means -15% decay."],
    "U5.S4": ["Use exponent rules to rewrite the base: b^(t/n) = (b^(1/n))^t, so the 1-unit factor is b^(1/n).", "Desmos check: define M(t) and compute M(1)/M(0) to read the 1-unit multiplier directly."],
    "U5.S5": ["To find the y-intercept of f(x) = a*b^x + c, plug in x = 0: since b^0 = 1, the y-intercept is a + c (NOT just a!).", "For table-to-exponential problems, enter (x1, y1) and regress y1 ~ a*b^(x1) + c in Desmos."],
    "U5.S6": ["Check whether the prompt asks for the time t (x-coordinate) or the height/value h(t) (y-coordinate), and enforce t >= 0.", "In vertex form -16(t - h)^2 + k, the peak height k occurs at time t = h."],
    "U6.S1": ["Check whether the ratio is part-to-part (a : b) or part-to-whole (a : (a + b)) before setting up your proportion.", "Keep matching units in the numerators and matching units in the denominators."],
    "U6.S2": ["Chain unit-conversion fractions so unwanted units cancel diagonally.", "For area (squared units) or volume (cubed units), square or cube the linear conversion factor!"],
    "U6.S3": ["Convert percent change to a multiplier: +p% is (1 + p/100) and -p% is (1 - p/100).", "For reverse percents (finding the original before a discount/markup), DIVIDE by the multiplier — never multiply."],
    "U6.S4": ["Multiply successive percent multipliers — never add or subtract the percentages directly.", "Anchor an unknown starting value at 100 (e.g., c = 100) to turn multi-variable percent chains into simple arithmetic."],
    "U6.S5": ["Write D = m/V (or average speed = total distance / total time — never the average of two speeds!).", "Watch unit conversions between g/cm^3, kg/m^3, or minutes/hours before dividing."],
    "U7.S1": ["Sum = Mean x Count. For frequency tables, include every repeated value (or type D = repeat(V, F) in Desmos).", "For a missing-value mean problem, run mean([known..., x1]) ~ targetMean in Desmos."],
    "U7.S2": ["Adding a constant +k to every value shifts mean/median by +k but leaves standard deviation and range unchanged.", "An extreme outlier pulls the mean and SD strongly, while the median barely moves; wider spread around the center means larger SD."],
    "U7.S3": ["Residual is ALWAYS Actual y minus Predicted y-hat (positive if the point sits ABOVE the line of best fit).", "Plug the point's x-value into the line equation first to get predicted y-hat, then compute actual - predicted."],
    "U7.S4": ["In conditional probability ('given Group B'), restrict the denominator to ONLY Group B's total — never the grand total.", "Put the intersection count (both Group B and target trait) in the numerator and simplify."],
    "U7.S5": ["Random sampling allows generalizing ONLY to the sampled population; causation requires random assignment in an experiment.", "Plausible population values lie within [estimate - ME, estimate + ME]; larger samples shrink the margin of error."],
    "U8.S1": ["Parallel lines cut by a transversal create equal acute angles and equal obtuse angles; any acute + obtuse pair sums to 180°.", "Interior angles of a triangle always sum to 180°, and an exterior angle equals the sum of the two remote interior angles."],
    "U8.S2": ["Match corresponding vertices in order to set up side ratios k = new / old.", "If side lengths scale by k, perimeters scale by k and AREAS scale by k^2."],
    "U8.S3": ["Check for Pythagorean triples (3-4-5, 5-12-13, 8-15-17, 7-24-25) and scaled multiples before squaring large numbers.", "Open the SAT Reference Sheet for 30-60-90 (x, x*sqrt(3), 2x) and 45-45-90 (s, s, s*sqrt(2)) ratios."],
    "U8.S4": ["Use SOHCAHTOA from the referenced acute angle; similar right triangles have identical trig ratios.", "Cofunction identity: sin(x°) = cos(90° - x°) whenever the two acute angles are complementary."],
    "U8.S5": ["Replace pi with 180° to convert radians to degrees (or multiply degrees by pi/180).", "Check the Desmos wrench icon for DEG vs. RAD — Bluebook Desmos resets to Degrees on every reload."],
    "U9.S1": ["Complete the square in x and y: halve D and E, then add (D/2)^2 + (E/2)^2 to the right side to get r^2 — then take sqrt(r^2) for r.", "Desmos check: type the circle equation verbatim, click top and bottom extrema points, and compute (y_top - y_bot)/2."],
    "U9.S2": ["An inscribed angle equals HALF its intercepted central angle (and half its intercepted arc).", "Arc length = (theta/360) * 2*pi*r (or r*theta in radians); sector area = (theta/360) * pi*r^2 (or 0.5*r^2*theta)."],
    "U9.S3": ["Open the SAT Reference Sheet for cone (1/3 pi r^2 h), sphere (4/3 pi r^3), cylinder, and pyramid formulas — watch diameter vs. radius!", "Scaling all 3 dimensions by k scales volume by k^3; scaling ONLY radius r in a cylinder/cone scales volume by k^2."],
    "U9.S4": ["Identify the problem archetype first (Vieta, constant k slider, bracket regression, percent anchor, or Reference Sheet geometry).", "Commit to the cleanest 15-second method and double-check the final target quantity before submitting."]
  };

  function resolveTools(skillId, surface) {
    // STRICT MOBILE NO-CALCULATOR RULE
    if (surface === "mobile") return [];
    return ["graphing-calc"];
  }

  function finalizeProblem(skillId, seed, surface, spec) {
    const unit = skillId.split(".")[0];
    const allowedTools = resolveTools(skillId, surface);
    const mode = spec.mode || (spec.choices ? "choice" : "keypad");
    let choices = spec.choices || null;
    let answer = spec.answer;

    if (Array.isArray(choices) && choices.length > 1 && !choices._isNumericOrdered && !choices._preserveOrder) {
      const shufRng = createRng((Number(seed) || 1) ^ hashSeed(`sat:shuf:${skillId}:${spec.variant || ""}`));
      const ids = ["A", "B", "C", "D"];
      choices = shufRng.shuffle(choices).map((c, idx) => Object.assign({}, c, { id: ids[idx] || String.fromCharCode(65 + idx) }));
    }

    if ((mode === "choice" || mode === "strategy") && choices) {
      const corr = findCorrectChoice(choices);
      if (!answer) {
        answer = {
          type: "choice",
          canonical: corr ? corr.id : "A",
          latex: corr ? (corr.latex || corr.id) : "A"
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
      stimulus: spec.stimulus || null,
      allowedTools,
      readinessDomain: spec.readinessDomain || domainForUnit(unit),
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
      hints: spec.hints || SKILL_HINTS[skillId] || [
        "Re-read the final question phrase to lock in the exact target quantity and units.",
        "Check whether Bluebook Desmos (graph, slider, or tilde ~) or a direct algebraic step gives the cleanest path."
      ],
      steps: spec.steps || [],
      misconceptions: spec.misconceptions || [],
      choices,
      wordScaffold: spec.wordScaffold || null
    };
  }

  // =========================================================================
  // 4. ALL 7 PREREQUISITE REFRESHERS (`Engine.getRefresher`)
  // =========================================================================

  const REFRESHERS = {
    "REF.SAT_REF_SHEET": {
      id: "REF.SAT_REF_SHEET",
      title: "Official Digital SAT Math Reference Sheet vs. Must-Memorize Formulas",
      svgData: { type: "sat-ref-card" },
      bullets: [
        "PROVIDED in Bluebook: Circle ($A=\\pi r^2, C=2\\pi r$), Rectangle ($A=\\ell w$), Triangle ($A=\\frac{1}{2}bh$), Pythagorean ($c^2=a^2+b^2$), $30\\text{-}60\\text{-}90$ ($x, x\\sqrt{3}, 2x$), $45\\text{-}45\\text{-}90$ ($s, s, s\\sqrt{2}$).",
        "PROVIDED Volumes: Prism ($\\ell w h$), Cylinder ($\\pi r^2 h$), Sphere ($\\frac{4}{3}\\pi r^3$), Cone ($\\frac{1}{3}\\pi r^2 h$), Pyramid ($\\frac{1}{3}\\ell w h$). Also: $360^\\circ$ circle, $2\\pi$ rad, $180^\\circ$ triangle.",
        "MUST MEMORIZE: Slope $m=\\frac{y_2-y_1}{x_2-x_1}$, Quadratic Formula & Discriminant $b^2-4ac$, Vieta sum $-b/a$ & product $c/a$, Vertex $h=-b/(2a)$, Circle $(x-h)^2+(y-k)^2=r^2$, SOHCAHTOA & $\\sin x^\\circ=\\cos(90^\\circ-x^\\circ)$, $180(n-2)$."
      ]
    },
    "REF.DESMOS_HACKS": {
      id: "REF.DESMOS_HACKS",
      title: "15-Hack Bluebook Desmos Quick Sheet",
      bullets: [
        "H1–H4 Core: Swap non-$x$ letters (`p, t, n -> x`); type implicit systems `Ax+By=C` verbatim; click gray dots & fraction toggle; use **Gear -> Convert to Table**; check equivalence by curve overlap.",
        "H5–H9 Regressions & Lists: Auto-Regression on `(x1,y1)` (`Ctrl+Alt+T`); Tilde Direct-Solve `LHS(x1) ~ RHS(x1) {x1>0}`; List-Identity `x1=[1...10]` + residual `LHS-RHS=0`; Bracket System `[L1,L2] ~ [R1,R2]`; Choice List `L=[A,B,C,D]`.",
        "H10–H15 Power & Method Gate: Slider sweep `k`; implicit circle + `midpoint(A,B)` & `distance(A,B)/2`; `D=repeat(V,F)` & `mean([...,x1])~M`; `p% of 80 ~ 52`; Wrench DEG/RAD check; put Desmos down for Vieta `-b/a`, parallel ratios, and literal equations."
      ]
    },
    "REF.WORD_TRANSLATE": {
      id: "REF.WORD_TRANSLATE",
      title: "5-Step Word-Problem Protocol & English-to-Math Translation Matrix",
      bullets: [
        "5 Steps: (1) Strip & Target First -> (2) Tag Roles & Units (`b` fixed, `m` rate, `1±r` multiplier, constraint) -> (3) Define Variable + Test 1 Concrete Number -> (4) Clause-by-Clause Translation -> (5) Target & Unit Sanity Gate.",
        "Trap Pairs: '$k$ less than $x$' is $x - k$ (NEVER $k - x$); 'at least $N$' is $\\ge N$; 'at most / no more than $N$' is $\\le N$.",
        "Percent & Period Traps: '$p\\%$ of $x$' is $(p/100)x$, while '$p\\%$ greater than $x$' is $(1+p/100)x$; 'every $n$ hours' puts $t/n$ in the exponent (test $t=0$ and $t=n$); 'given Group B' restricts the denominator to Group B only."
      ]
    },
    "REF.SPR_RULES": {
      id: "REF.SPR_RULES",
      title: "Bluebook Student-Produced Response (SPR) Formatting Checklist",
      bullets: [
        "Box Length: Up to **5 characters** for positive answers (`0-9, ., /`), up to **6 characters** for negative answers (`-.3266` is valid).",
        "Never enter mixed numbers (`1 1/2` is read as `11/2` -> enter `3/2` or `1.5`), and never type `$`, `%`, commas, `+`, or spaces.",
        "For repeating/non-terminating decimals, fill the entire box by rounding or truncating (for $2/3$, enter `2/3`, `.6666`, `.6667`, `0.666`, or `0.667` — never `.67`)."
      ]
    },
    "REF.FRAC_PCT": {
      id: "REF.FRAC_PCT",
      title: "Fractions, Clearing Denominators & Percent Multipliers",
      bullets: [
        "Clear fractions by multiplying every term on both sides by the LCD.",
        "Increase by $p\\%$ multiplies by $(1 + p/100)$; decrease by $p\\%$ multiplies by $(1 - p/100)$.",
        "Reverse percent: if a discounted price is $80\\%$ of the original, divide by $0.80$ — never multiply by $1.20$."
      ]
    },
    "REF.QUAD_TOOLKIT": {
      id: "REF.QUAD_TOOLKIT",
      title: "Quadratic Forms, Vieta's Formulas & Discriminant Chart",
      bullets: [
        "Standard $ax^2+bx+c$ displays $y$-intercept $c$; Vertex $a(x-h)^2+k$ displays min/max $(h,k)$; Factored $a(x-r_1)(x-r_2)$ displays zeros $r_1, r_2$.",
        "Vieta's Formulas for $ax^2+bx+c=0$: sum of solutions $= -b/a$, product $= c/a$, vertex $x$-coordinate $= -b/(2a)$.",
        "Discriminant $\\Delta = b^2 - 4ac$: $\\Delta > 0$ gives 2 real solutions, $\\Delta = 0$ gives 1 real solution (tangency), $\\Delta < 0$ gives 0 real solutions."
      ]
    },
    "REF.GEO_TRIG": {
      id: "REF.GEO_TRIG",
      title: "Angles, Triangles, SOHCAHTOA & Circle Essentials",
      bullets: [
        "Parallel lines cut by a transversal create equal acute angles and equal obtuse angles; any acute + obtuse pair sums to $180^\\circ$.",
        "Pythagorean triples: $3\\text{-}4\\text{-}5$, $5\\text{-}12\\text{-}13$, $8\\text{-}15\\text{-}17$, $7\\text{-}24\\text{-}25$ (and all multiples). Similar areas scale by $k^2$; volumes scale by $k^3$.",
        "SOHCAHTOA & Cofunction: $\\sin(x^\\circ) = \\cos(90^\\circ - x^\\circ)$. Circle $(x-h)^2+(y-k)^2=r^2$ has center $(h,k)$ and radius $r$."
      ]
    }
  };

  function getRefresher(id) {
    return REFRESHERS[id] || null;
  }

  // =========================================================================
  // 5. GRADING & INTERMEDIATE STEP CHECKER
  // =========================================================================

  function grade(problem, rawInput) {
    if (!problem || !problem.answer) {
      return { status: "invalid", message: "Problem answer metadata missing.", feedback: "Problem answer metadata missing." };
    }
    const raw = String(rawInput ?? "").trim();
    if (!raw) {
      return { status: "invalid", message: "Enter or select an answer first.", feedback: "Enter or select an answer first." };
    }

    // Choice / Strategy items
    if (problem.mode === "choice" || problem.mode === "strategy" || problem.answer.type === "choice") {
      const upper = raw.toUpperCase();
      const chosen = (problem.choices || []).find((c) => c.id.toUpperCase() === upper);
      if (!chosen) {
        return { status: "invalid", message: "Select one of the choices A, B, C, or D.", feedback: "Select one of the choices A, B, C, or D." };
      }
      if (chosen.isCorrect || upper === String(problem.answer.canonical).toUpperCase()) {
        return { status: "correct", message: "Correct!", feedback: "Correct!" };
      }
      const watchMsg = chosen.misconceptionTag && root.WATCHOUT_LABELS && root.WATCHOUT_LABELS[chosen.misconceptionTag]
        ? root.WATCHOUT_LABELS[chosen.misconceptionTag]
        : "Not quite — review the solution steps and watch out for the distractor trap.";
      return {
        status: "incorrect",
        misconceptionTag: chosen.misconceptionTag || null,
        message: watchMsg,
        feedback: watchMsg
      };
    }

    // Bluebook SATGridVal SPR grading
    const res = gradeSATGrid(raw, problem.answer);
    if (res.status === "correct" || res.status === "needs_format" || res.status === "invalid") {
      return res;
    }

    // Check explicit problem-specific misconception traps on incorrect numeric SPR
    const parsed = satGridNumber(raw.replace(/\u2212/g, "-"));
    if (parsed && Array.isArray(problem.misconceptions)) {
      for (const m of problem.misconceptions) {
        const trapRat = satGridNumber(String(m.value));
        if (trapRat && satGridEqual(parsed, trapRat)) {
          const msg = m.feedback || "Watch out — that value matches a common SAT trap.";
          return {
            status: "incorrect",
            misconceptionTag: m.tag || null,
            message: msg,
            feedback: msg
          };
        }
      }
    }
    return res;
  }

  function evalArithSafe(expr, xVal) {
    if (root.Widgets && typeof root.Widgets.evalSafeExpr === "function") {
      return root.Widgets.evalSafeExpr(expr, { x: xVal, y: xVal, t: xVal, n: xVal, p: xVal, k: xVal });
    }
    const s = String(expr ?? "")
      .replace(/\u2212/g, "-")
      .replace(/\s+/g, "")
      .replace(/(\d|\))([a-zA-Z])/g, "$1*$2")
      .replace(/[a-zA-Z]/g, `(${xVal})`);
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
        if (peek() === "(") { v *= parsePow(); }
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
  }

  function checkIntermediateStep(problem, stepInput) {
    if (!problem || problem.stepCheckVarValue === null || problem.stepCheckVarValue === undefined) {
      const msg = "Step check not enabled for this item.";
      return { status: "unknown", valid: false, message: msg, feedback: msg };
    }
    const str = String(stepInput ?? "").trim().replace(/\u2212/g, "-");
    if (!str.includes("=")) {
      const msg = "Enter an equation with '=' (for example, 2x = 10).";
      return { status: "invalid", valid: false, message: msg, feedback: msg };
    }
    const [lhs, rhs] = str.split("=");
    if (!lhs || !rhs) {
      const msg = "Enter both sides of the equation.";
      return { status: "invalid", valid: false, message: msg, feedback: msg };
    }
    const xVal = Number(problem.stepCheckVarValue);
    const lv = evalArithSafe(lhs, xVal);
    const rv = evalArithSafe(rhs, xVal);
    if (!Number.isFinite(lv) || !Number.isFinite(rv)) {
      const msg = "Use standard arithmetic notation like 3x - 4 = 11.";
      return { status: "invalid", valid: false, message: msg, feedback: msg };
    }
    if (Math.abs(lv - rv) < 1e-6) {
      const msg = "Equivalent step! Keep going to isolate the target.";
      return { status: "correct", valid: true, message: msg, feedback: msg };
    }
    const msg = "That step is not equivalent to the original equation — check signs and distribution.";
    return { status: "incorrect", valid: false, message: msg, feedback: msg };
  }

  // =========================================================================
  // 6. SKILL GENERATORS — UNITS 0–3 (24 SKILLS: U0.S1 – U3.S6)
  // =========================================================================

  const GENERATORS = {};

  // ---- U0.S1: Adaptive 2-Module Pacing, Two-Pass Strategy & Choice Elimination ----
  GENERATORS["U0.S1"] = function (rng, seed, surface) {
    const qNum = rng.int(14, 19);
    const minLeft = rng.int(5, 10);
    const revMin = rng.int(3, 7);
    const elimPair = rng.pick(["A and C", "B and D", "A and D"]);
    const testLetter = elimPair === "A and C" ? "B" : (elimPair === "B and D" ? "A" : "B");
    const scenarios = [
      {
        promptText: `During Math Module 1 of the Digital SAT, a student has spent 90 seconds on Question ${qNum} and still does not see a clear first step, with ${minLeft} minutes remaining and Questions ${qNum + 1}–22 left. Which of the following is the best strategic action?`,
        correct: `Flag Question ${qNum}, enter a best-guess placeholder, finish Questions ${qNum + 1}–22, and return with remaining time.`,
        wrongs: [
          { label: `Stay on Question ${qNum} until it is completely solved, even if Questions ${qNum + 1}–22 must be left blank.`, tag: null },
          { label: `Leave Question ${qNum} blank permanently because incorrect answers incur a guessing penalty on the Digital SAT.`, tag: null },
          { label: "Submit Module 1 early so that extra minutes transfer into Math Module 2.", tag: null }
        ],
        step: "Module 1 accuracy determines routing to the Harder Module 2, unused time never carries over, and there is zero guessing penalty. Flag, put a placeholder, finish accessible items, then return."
      },
      {
        promptText: `A student finishes Math Module 1 with ${revMin} minutes left on the timer. Why is reviewing flagged Module 1 questions more valuable than advancing immediately to Module 2?`,
        correct: "Unused time does not transfer to Module 2, and once you advance, Module 1 locks permanently.",
        wrongs: [
          { label: "Unused minutes from Module 1 are added to Module 2 only if you score 100% on Module 1.", tag: null },
          { label: "You can return to Module 1 after finishing Module 2 as long as you flagged the items.", tag: null },
          { label: "Module 2 contains only pretest questions that do not affect the scaled score.", tag: null }
        ],
        step: "Each 35-minute module is strictly locked upon advancing, and leftover time never rolls over."
      },
      {
        promptText: `On a 4-choice Digital SAT Math question, a student proves that the answer must be positive and an even integer, eliminating Choices ${elimPair}. What is the best next step if the remaining algebra looks lengthy?`,
        correct: `Use the cross-out tool on ${elimPair}, then backsolve by testing Choice ${testLetter} directly against the stem.`,
        wrongs: [
          { label: "Leave the question blank because a 50/50 guess lowers your adaptive routing score.", tag: null },
          { label: "Choose the largest remaining option automatically because ordered choices favor the maximum.", tag: null },
          { label: "Switch Desmos to Radians to force a unique positive integer solution.", tag: null }
        ],
        step: "Crossing out eliminated options and testing one of the two remaining choices turns a 90-second algebra grind into a 15-second check."
      },
      {
        promptText: `Each Digital SAT Math module contains 22 questions (20 operational and 2 unscored pretest). How should this structure guide your pacing when you encounter an unusually unfamiliar problem at Question ${qNum}?`,
        correct: "Keep a calm two-pass cap (~2 minutes max), flag it, finish remaining accessible questions, and return at the end.",
        wrongs: [
          { label: `Skip Question ${qNum} without entering an answer because late questions are always unscored pretest items.`, tag: null },
          { label: "Spend 6 minutes solving it because Hard Module 2 items are worth triple points on the rubric.", tag: null },
          { label: "Clear your earlier answers in Module 1 to free up Bluebook Desmos calculator memory.", tag: null }
        ],
        step: "Pretest items are indistinguishable from operational items, so never leave anything blank—but never let one brutal item sabotage the final questions."
      }
    ];
    const sc = rng.pick(scenarios);
    const choices = makeVerbalChoices([
      { label: sc.correct, isCorrect: true },
      ...sc.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U0.S1", seed, surface, {
      mode: "choice",
      promptText: sc.promptText,
      choices,
      steps: [{ text: sc.step, latex: "" }]
    });
  };

  // ---- U0.S2: Student-Produced Response (SPR) Formatting & Precision Rules ----
  GENERATORS["U0.S2"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 2);
    if (type === 0) {
      // Mixed number conversion -> improper fraction or exact decimal
      const whole = rng.int(1, 5);
      const den = rng.pick([2, 4, 5, 8]);
      const num = boundedSample(() => {
        const n = rng.int(1, den - 1);
        return gcd(n, den) === 1 ? n : null;
      }, 1);
      const impNum = whole * den + num;
      const ansStr = fracStr(impNum, den);
      const decStr = fmtNum(impNum / den);
      return finalizeProblem("U0.S2", seed, surface, {
        mode: "keypad",
        refresherId: "REF.SPR_RULES",
        promptText: `A student solves an equation and obtains the mixed number $${whole}\\frac{${num}}{${den}}$. Enter an equivalent value in a valid Bluebook Student-Produced Response (SPR) format.`,
        promptLatex: `${whole}\\frac{${num}}{${den}}`,
        answer: { type: "SATGridVal", canonical: ansStr, latex: fracLatex(impNum, den) },
        misconceptions: [
          { value: `${whole}${num}/${den}`, tag: "sat_spr_no_mixed_number", feedback: "Entering a mixed number without a space reads as a completely different improper fraction." }
        ],
        steps: [
          { text: "Bluebook SPR boxes do not support mixed numbers — convert to an improper fraction or exact decimal.", latex: `${whole}\\frac{${num}}{${den}} = \\frac{${whole}\\cdot${den}+${num}}{${den}} = ${fracLatex(impNum, den)} = ${decStr}` }
        ]
      });
    }
    if (type === 1) {
      // Repeating decimal -> exact fraction or box-filling decimal
      const pairs = [
        [2, 3, "2/3", ".6666"],
        [1, 3, "1/3", ".3333"],
        [5, 6, "5/6", ".8333"],
        [1, 6, "1/6", ".1666"],
        [-1, 3, "-1/3", "-.3333"],
        [-2, 3, "-2/3", "-.6667"],
        [7, 3, "7/3", "2.333"],
        [11, 6, "11/6", "1.833"]
      ];
      const [n, d, canon, decEx] = rng.pick(pairs);
      return finalizeProblem("U0.S2", seed, surface, {
        mode: "keypad",
        refresherId: "REF.SPR_RULES",
        promptText: `An algebraic calculation produces the exact value shown below. Enter an accepted Bluebook SPR response (either the exact fraction or a decimal that fills the entire 5-character positive / 6-character negative box).`,
        promptLatex: fracLatex(n, d),
        answer: { type: "SATGridVal", canonical: canon, latex: fracLatex(n, d) },
        steps: [
          { text: `Enter the exact fraction ${canon} or fill the full SPR box (for example, ${decEx}). Never round early to two decimal places.`, latex: `${fracLatex(n, d)} \\approx ${decEx}` }
        ]
      });
    }
    // Strip currency/percent/comma and enter exact SPR
    const isPct = rng.next() < 0.5;
    if (isPct) {
      const p = rng.pick([12.5, 15, 24, 37.5, 62.5, 85]);
      return finalizeProblem("U0.S2", seed, surface, {
        mode: "keypad",
        refresherId: "REF.SPR_RULES",
        promptText: `A prompt asks: "If the quantity increases by $p\\%$, what is the value of $p$?" You find an increase of $${p}\\%$. Enter the exact value of $p$ into the Bluebook SPR box (without symbols).`,
        answer: { type: "SATGridVal", canonical: String(p), latex: String(p) },
        steps: [
          { text: "Omit the % sign because the prompt already defines $p$ as the number in front of %.", latex: `p = ${p}` }
        ]
      });
    }
    const amt = rng.pick([1250, 2400, 3750, 4800, 1625]);
    return finalizeProblem("U0.S2", seed, surface, {
      mode: "keypad",
      refresherId: "REF.SPR_RULES",
      promptText: `A prompt asks for a total cost, in dollars, and you compute ${amt.toLocaleString("en-US")} dollars. Enter this value in valid Bluebook SPR format (no dollar sign or comma).`,
      answer: { type: "SATGridVal", canonical: String(amt), latex: String(amt) },
      steps: [
        { text: "Strip the dollar sign and comma so the 4 digits fit cleanly in the 5-character SPR box.", latex: String(amt) }
      ]
    });
  };

  // ---- U0.S3: Backsolving, Plugging In Numbers & Target-Quantity Traps ----
  GENERATORS["U0.S3"] = function (rng, seed, surface) {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      // CB target-quantity trap: given a(bx+c) = d, find value of kx + m
      const b = rng.int(2, 4);
      const x = rng.int(2, 7);
      const c = rng.nonZeroInt(-5, 5);
      const a = rng.int(2, 5);
      const rhs = a * (b * x + c);
      const mult = rng.int(2, 4);
      const shift = rng.nonZeroInt(-6, 6);
      const targetVal = mult * x + shift;
      const v = rng.pick(["x", "p", "n", "t"]);
      const choices = makeBalancedNumericChoices(rng,
        { value: targetVal, label: String(targetVal), latex: String(targetVal) },
        [
          { value: x, label: String(x), latex: String(x), misconceptionTag: "wrong_target_quantity" },
          { value: mult * x - shift, label: String(mult * x - shift), latex: String(mult * x - shift) },
          { value: b * x + c, label: String(b * x + c), latex: String(b * x + c), misconceptionTag: "wrong_target_quantity" }
        ]
      );
      return finalizeProblem("U0.S3", seed, surface, {
        mode: "choice",
        promptText: `If $${a}(${fmtLinearLatex(b, c, v)}) = ${rhs}$, what is the value of $${fmtLinearLatex(mult, shift, v)}$?`,
        promptLatex: `${a}(${fmtLinearLatex(b, c, v)}) = ${rhs}`,
        choices,
        steps: [
          { text: `Solve for $${v}$ first (or in Desmos, replace $${v}$ with $x$ and solve $${a}(${fmtLinearLatex(b, c, "x")}) = ${rhs}$).`, latex: `${v} = ${x}` },
          { text: `Substitute $${v} = ${x}$ into the target expression $${fmtLinearLatex(mult, shift, v)}$ — do not stop at $${v}$!`, latex: `${mult}(${x}) ${shift >= 0 ? "+" : "-"} ${Math.abs(shift)} = ${targetVal}` }
        ]
      });
    }
    // Plug-in-numbers equivalent expression check
    const a = rng.int(2, 5);
    const b = rng.int(1, 5);
    const k = rng.int(2, 4);
    const exprOrig = `\\frac{${a * k}x + ${b * k}}{${k}} + ${a}x`;
    const ansA = 2 * a;
    const ansB = b;
    const choices = makeVerbalChoices([
      { label: `$${fmtLinearLatex(ansA, ansB)}$`, latex: fmtLinearLatex(ansA, ansB), isCorrect: true },
      { label: `$${fmtLinearLatex(ansA, b * k)}$`, latex: fmtLinearLatex(ansA, b * k), isCorrect: false },
      { label: `$${fmtLinearLatex(a * k + a, b)}$`, latex: fmtLinearLatex(a * k + a, b), isCorrect: false },
      { label: `$${fmtLinearLatex(a, ansB)}$`, latex: fmtLinearLatex(a, ansB), isCorrect: false }
    ]);
    return finalizeProblem("U0.S3", seed, surface, {
      mode: "choice",
      promptText: "Which of the following expressions is equivalent to the given expression?",
      promptLatex: exprOrig,
      choices,
      steps: [
        { text: "Plug-In Strategy: test $x = 2$ (avoiding $0$ and $1$) in the original expression.", latex: `\\frac{${a * k}(2)+${b * k}}{${k}} + ${a}(2) = ${2 * a + b + 2 * a} = ${ansA * 2 + ansB}` },
        { text: "Only one choice evaluates to the same value at $x = 2$ (and in Desmos, graphing both shows identical overlapping lines).", latex: fmtLinearLatex(ansA, ansB) }
      ]
    });
  };

  // ---- U0.S4: Desmos Core Hacks (Variable Swap, Intersections, Tables & Overlap) ----
  GENERATORS["U0.S4"] = function (rng, seed, surface) {
    const v = rng.pick(["p", "t", "n", "m", "k"]);
    const a1 = rng.int(3, 7);
    const b1 = rng.int(2, 5);
    const c1 = rng.int(2, 6);
    const d1 = rng.int(2, 5);
    const e1 = rng.int(7, 15);
    const qA = rng.int(2, 5);
    const qB = rng.int(4, 9);
    const qC = rng.int(3, 8);
    const qThresh = rng.pick([40, 50, 60, 75, 80]);
    const sA = rng.int(2, 6);
    const sB = rng.int(5, 9);
    const sC = rng.int(12, 24);
    const sD = rng.int(8, 16);
    const items = [
      {
        promptText: `A student wants to solve $${a1}(${b1}${v} - ${c1}) + 4 = ${d1}${v} + ${e1}$ by graphing in Bluebook Desmos, but typing the equation as written prompts 'add slider ${v}'. What is the fastest fix?`,
        correct: `Swap $${v} \\to x$, graph both sides as $y =$ equations, and click the intersection dot.`,
        wrongs: [
          { label: `Accept the default slider $${v} = 1$, zoom out, and read the $y$-intercept of the line.`, tag: "desmos_non_x_slider_trap" },
          { label: "Open the Wrench menu, switch from Degrees to Radians, and click Zoom Fit.", tag: "desmos_deg_rad_mismatch" },
          { label: `Replace $${v}$ with $y$, graph both sides as $x$-equations, and read the $y$-intercept.`, tag: "desmos_non_x_slider_trap" }
        ],
        step: `Hack H1: Desmos treats non-$x$ letters as sliders. Rename $${v} \\to x$ to plot the solution immediately.`
      },
      {
        promptText: `The function $f$ is defined by $f(x) = ${qA}x^2 - ${qB}x + ${qC}$. What is the fastest Bluebook Desmos move to find the smallest positive integer $x$ for which $f(x) > ${qThresh}$?`,
        correct: `Define $f(x)$, click Gear -> Convert to Table, and scan integer $x$-rows.`,
        wrongs: [
          { label: `Evaluate $f(0) = ${qC}$, multiply by $${qThresh}$, and read the resulting constant line.`, tag: null },
          { label: `Type \`mean(f(x)) > ${qThresh}\` on line 2 and click the gray $x$-intercept dot.`, tag: null },
          { label: `Type \`f(x) = ${qThresh}\` on line 1 without defining $f(x)$ first and add a slider.`, tag: null }
        ],
        step: "Hack H3: Defining $f(x)$ and clicking Gear -> Convert to Table scans integer inputs in seconds."
      },
      {
        promptText: `Which of the following is the fastest way to verify whether two complicated algebraic expressions in $${v}$ are equivalent using Bluebook Desmos?`,
        correct: `Swap $${v} \\to x$, graph both expressions as $y =$, and confirm full curve overlap.`,
        wrongs: [
          { label: `Graph both expressions using $${v}$ and accept the default slider $${v} = 1$ in the pane.`, tag: "desmos_non_x_slider_trap" },
          { label: "Check only whether both curves share the same $y$-intercept at $x = 0$ on the graph.", tag: null },
          { label: "Compute `stdev(original)` and `stdev(choice)` and compare the rounded decimals.", tag: null }
        ],
        step: `Hack H4: Replacing $${v} \\to x$ and checking full curve overlap immediately confirms equivalence.`
      },
      {
        promptText: `A system of equations is given as $${sA}x - ${sB}y = ${sC}$ and $y - ${d1}x = x^2 - ${sD}$. Before typing this into Bluebook Desmos to find its intersections, what algebraic rearranging is required?`,
        correct: "None — type both implicit equations verbatim and click the intersection dots.",
        wrongs: [
          { label: "You must isolate $y$ in both equations before Desmos can graph the system.", tag: null },
          { label: "You must convert both equations into a table of $(x_1, y_1)$ values first.", tag: null },
          { label: "You must square both sides of the linear equation before typing it in.", tag: null }
        ],
        step: "Hack H2: Bluebook Desmos graphs implicit linear and nonlinear equations directly as printed."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U0.S4", seed, surface, {
      mode: "choice",
      refresherId: "REF.DESMOS_HACKS",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U0.S5: Desmos Regression & List Hacks (~, x1=[1...10], [L1,L2]~[R1,R2]) ----
  GENERATORS["U0.S5"] = function (rng, seed, surface) {
    const bigRoot = rng.pick([2400, 3600, 4800, 5200]);
    const rhsK = rng.pick([4520, 6716, 8140, 9580]);
    const s1 = rng.int(2, 5), s2 = rng.int(2, 6), s3 = rng.int(14, 28), s4 = rng.int(16, 30);
    const idA = rng.int(2, 5), idB = rng.int(2, 5), idC = rng.int(2, 4);
    const items = [
      {
        promptText: `An equation has a large positive solution near $x = ${bigRoot.toLocaleString("en-US")}$ that lies far off the default Desmos screen. Which single Bluebook Desmos line solves for it directly with zero zooming?`,
        correct: `\`3(x1 - 5)/5 + 7 ~ 2x1 - ${rhsK} {x1 > 0}\``,
        wrongs: [
          { label: `\`3(x - 5)/5 + 7 ~ 2x - ${rhsK}\` (using plain \`x\` without subscript)`, tag: "desmos_tilde_x_not_x1" },
          { label: `\`[3(x1 - 5)/5 + 7] = [2x1 - ${rhsK}]\` (using \`=\` instead of \`~\`)`, tag: "desmos_bracket_mismatch" },
          { label: `\`mean([3x1 - 5, ${rhsK}]) ~ ${bigRoot}\` (averaging both sides)`, tag: null }
        ],
        step: "Hack H6: Replace `x` with `x1` and `=` with `~` (plus `{x1 > 0}` if positive root is requested). Never use plain `x` in a tilde regression."
      },
      {
        promptText: `In $(ax + ${idA})(${idC}x - b) = ${idA * idC}x^2 + cx - ${idA * idB}$, $a$, $b$, and $c$ are constants and the equation is true for all $x$. Which Bluebook Desmos setup solves for $a, b, c$ and verifies an exact fit?`,
        correct: "Set `x1 = [1...10]`, run `LHS(x1) ~ RHS(x1)`, and check `LHS(x1) - RHS(x1) = 0`.",
        wrongs: [
          { label: "Run `LHS(x) ~ RHS(x)` using plain `x` without creating a list of test values.", tag: "desmos_tilde_x_not_x1" },
          { label: "Read the regression parameter values directly without checking residuals or $R^2$.", tag: "desmos_regression_nonzero_residual" },
          { label: "Define a single-element list `x1 = [0]` and run the regression on one point.", tag: "desmos_regression_nonzero_residual" }
        ],
        step: "Hack H7: Define a multi-point list `x1 = [1...10]`, regress `LHS(x1) ~ RHS(x1)`, and always confirm zero residuals."
      },
      {
        promptText: `Which single Bluebook Desmos bracket-regression line solves the system $${s1}a + ${s2}b = ${s3}$ and $${s2}a - b = ${s4}$ in one step without graphing?`,
        correct: `\`[${s1}a + ${s2}b, ${s2}a - b] ~ [${s3}, ${s4}]\``,
        wrongs: [
          { label: `\`[${s1}a + ${s2}b, ${s2}a - b] ~ [${s3}]\` (mismatched list lengths)`, tag: "desmos_bracket_mismatch" },
          { label: `\`[${s1}x + ${s2}y, ${s2}x - y] ~ [${s3}, ${s4}]\` (reserved \`x, y\`)`, tag: "desmos_tilde_x_not_x1" },
          { label: `\`${s1}a + ${s2}b + ${s2}a - b ~ ${s3} + ${s4}\` (single combined sum)`, tag: "desmos_bracket_mismatch" }
        ],
        step: "Hack H8: Bracket multi-equation regression pairs `[L1, L2] ~ [R1, R2]` with equal list lengths and non-reserved parameter names (or `x1, y1`)."
      },
      {
        promptText: `After running a list-identity regression with \`x1 = [1...10]\`, checking \`LHS(x1) - RHS(x1)\` returns non-zero decimals like \`[0.${idA}, -0.${idC}, 0.${idB}, ...]\`. What does this prove?`,
        correct: "Desmos returned an approximate least-squares fit, not an exact identity.",
        wrongs: [
          { label: "The parameters are exact and non-zero residuals are harmless display noise.", tag: "desmos_regression_nonzero_residual" },
          { label: "Desmos is in Degrees mode and must be switched to Radians before regressing.", tag: "desmos_deg_rad_mismatch" },
          { label: "Every entry in the residual list corresponds to an extraneous solution.", tag: null }
        ],
        step: "Always inspect `LHS(x1) - RHS(x1)` (or $R^2 = 1$). Non-zero residuals warn you of a least-squares fake fit."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U0.S5", seed, surface, {
      mode: "choice",
      refresherId: "REF.DESMOS_HACKS",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U0.S6: Desmos Power Toolkit & Method Gate (Strategy Skill) ----
  GENERATORS["U0.S6"] = function (rng, seed, surface) {
    const qa = rng.int(2, 5);
    const rootSum = rng.int(4, 9);
    const qb = qa * rootSum;
    const qc = rng.int(5, 13);
    const ch = rng.int(3, 8);
    const ck = rng.int(2, 6);
    const cRhs = rng.int(15, 35);
    const f1 = rng.int(3, 6), f2 = rng.int(5, 9), f3 = rng.int(2, 6);
    const nSamp = rng.pick([180, 250, 320, 400]);
    const items = [
      {
        promptText: `A question gives $${qa}x^2 - ${qb}x + ${qc} = 0$ and asks for the sum of the solutions. Which method is fastest and least error-prone?`,
        correct: `Put Desmos down — apply Vieta's formula $-b/a = ${qb}/${qa} = ${rootSum}$ in 3 seconds.`,
        wrongs: [
          { label: "Build a 10-point regression list `x1 = [1...10]` and inspect the residual array.", tag: null },
          { label: "Use the quadratic formula to approximate both roots to 4 decimals and add them.", tag: null },
          { label: "Add sliders for $a, b, c$ and sweep them until the parabola crosses the $x$-axis.", tag: null }
        ],
        step: "Hack H15 (Put Desmos Down): Vieta's $-b/a$ solves sum-of-solutions prompts in 3 seconds with zero typing."
      },
      {
        promptText: `A prompt gives the expanded circle $x^2 + y^2 - ${2 * ch}x + ${2 * ck}y = ${cRhs}$ and asks for the radius. What is the fastest Bluebook Desmos move?`,
        correct: "Graph the circle verbatim, click top/bottom dots, and compute $(y_{\\text{top}} - y_{\\text{bot}})/2$.",
        wrongs: [
          { label: "Isolate $y$ into two separate square-root functions before graphing in Desmos.", tag: null },
          { label: "Enter 3 points in a table and run quadratic regression `y1 ~ a*x1^2 + b*x1 + c`.", tag: null },
          { label: `Take $\\sqrt{${cRhs}}$ directly from the right-hand side without completing the square.`, tag: "circle_radius_not_squared" }
        ],
        step: "Hack H11: Implicit circle graphing + $(y_{\\text{top}} - y_{\\text{bot}})/2$ avoids completing-the-square sign slips."
      },
      {
        promptText: `A frequency table lists values \`V = [10, 15, 20]\` with frequencies \`F = [${f1}, ${f2}, ${f3}]\`. Which Bluebook Desmos commands compute the exact mean and median?`,
        correct: `Define \`D = repeat([10, 15, 20], [${f1}, ${f2}, ${f3}])\`, then run \`mean(D)\` and \`median(D)\`.`,
        wrongs: [
          { label: "Run `mean([10, 15, 20])` and `median([10, 15, 20])` without weighting frequencies.", tag: "median_unsorted_or_freq_ignored" },
          { label: `Run \`mean([${f1}, ${f2}, ${f3}])\` and \`median([${f1}, ${f2}, ${f3}])\` on the frequency column.`, tag: "median_unsorted_or_freq_ignored" },
          { label: "Enter `(V, F)` in a table and run linear regression `y1 ~ m*x1 + b`.", tag: null }
        ],
        step: "Hack H12: `D = repeat(V, F)` expands any frequency table cleanly for `mean(D)`, `median(D)`, and `stdev(D)`."
      },
      {
        promptText: `A survey polls $${nSamp}$ randomly selected commuters at one subway station and asks which population the results generalize to. What is the best move?`,
        correct: "Put Desmos down — scope of inference limits generalization to that station's commuters.",
        wrongs: [
          { label: `Enter \`${nSamp}\` into Desmos \`stdev\` to calculate the survey's margin of error.`, tag: "overgeneralize_sample_bias" },
          { label: `Run a bracket regression \`[${nSamp}, p] ~ [1, 100]\` to estimate citywide support.`, tag: null },
          { label: `Type \`${nSamp}% of 100\` in Desmos to scale the sample up to the whole city.`, tag: null }
        ],
        step: "Hack H15: Conceptual statistics and literal-equation prompts are strictly faster by hand."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U0.S6", seed, surface, {
      mode: "strategy",
      refresherId: "REF.DESMOS_HACKS",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U0.S7: Breaking Down SAT Word Problems (5-Step Deconstruction, hasWordScaffold) ----
  GENERATORS["U0.S7"] = function (rng, seed, surface) {
    const type = rng.int(0, 2);
    if (type === 0) {
      // "at least" vs "at most" + fixed fee + rate
      const fee = rng.pick([25, 35, 40, 50]);
      const rate = rng.pick([12, 15, 18, 20]);
      const cap = fee + rate * rng.int(6, 12);
      const isAtMost = rng.next() < 0.5;
      const phrase = isAtMost ? "at most" : "at least";
      const op = isAtMost ? "\\le" : "\\ge";
      const wrongOp = isAtMost ? "\\ge" : "\\le";
      const correctL = `${fee} + ${rate}h ${op} ${cap}`;
      const choices = makeVerbalChoices([
        { label: `$${correctL}$`, latex: correctL, isCorrect: true },
        { label: `$${fee} + ${rate}h ${wrongOp} ${cap}$`, latex: `${fee} + ${rate}h ${wrongOp} ${cap}`, isCorrect: false, misconceptionTag: "word_at_least_vs_at_most" },
        { label: `$${rate} + ${fee}h ${op} ${cap}$`, latex: `${rate} + ${fee}h ${op} ${cap}`, isCorrect: false, misconceptionTag: "word_rate_vs_fixed_swap" },
        { label: `$${rate} + ${fee}h ${wrongOp} ${cap}$`, latex: `${rate} + ${fee}h ${wrongOp} ${cap}`, isCorrect: false, misconceptionTag: "word_rate_vs_fixed_swap" }
      ]);
      return finalizeProblem("U0.S7", seed, surface, {
        mode: "choice",
        refresherId: "REF.WORD_TRANSLATE",
        promptText: `A community workshop charges a one-time materials fee of ${fee} dollars plus ${rate} dollars per hour for studio access. A designer plans to spend ${phrase} ${cap} dollars in total. Which inequality represents the possible number of hours, $h$, the designer can reserve?`,
        choices,
        wordScaffold: {
          targetPrompt: "Read the final sentence first: we need an inequality for the number of hours $h$.",
          targetQuantity: "Inequality relating total cost to budget for $h$ hours",
          targetUnits: "dollars",
          noisePhrases: ["A community workshop", "A designer"],
          cluePhrases: [
            { role: "Start / Fixed (b)", text: `one-time materials fee of ${fee} dollars`, mathPiece: String(fee) },
            { role: "Rate (m)", text: `${rate} dollars per hour`, mathPiece: `${rate}h` },
            { role: "Constraint", text: `${phrase} ${cap} dollars`, mathPiece: `${op} ${cap}` }
          ],
          varPrompt: "What does $h$ represent?",
          varOptions: [
            { label: "Number of studio hours reserved", correct: true },
            { label: "Total cost in dollars", correct: false }
          ],
          concreteCheck: {
            prompt: `Test $h = 2$ hours in plain arithmetic: what is the total cost?`,
            answer: `${fee} + ${rate}(2) = ${fee + 2 * rate} dollars, confirming $${rate}$ multiplies $h$ and $${fee}$ is added once.`
          },
          translationSteps: [
            { english: `One-time fee of ${fee} dollars plus ${rate} dollars per hour`, mathLatex: `${fee} + ${rate}h` },
            { english: `${phrase} ${cap} dollars`, mathLatex: `${fee} + ${rate}h ${op} ${cap}` }
          ],
          modelLatex: correctL,
          sanityQuestion: `Does '${phrase}' cap from above ($\\le$) or set a floor from below ($\\ge$)?`,
          sanityAnswer: isAtMost ? "'At most' caps from above, so total cost $\\le$ budget." : "'At least' sets a minimum floor, so total cost $\\ge$ target.",
          unitTrapCheck: "Both the fee and the hourly charge are in dollars, matching the total."
        },
        steps: [
          { text: `Fixed anchor = $${fee}$, per-hour rate = $${rate}h$, and '${phrase}' translates to $${op}$.`, latex: correctL }
        ]
      });
    }
    if (type === 1) {
      // p% greater than vs p% of
      const p = rng.pick([20, 35, 40, 60, 125, 150]);
      const mult = fmtNum(1 + p / 100);
      const ofMult = fmtNum(p / 100);
      const v1 = rng.pick(["a", "m", "p"]);
      const v2 = rng.pick(["b", "n", "q"]);
      const choices = makeVerbalChoices([
        { label: `$${v1} = ${mult}${v2}$`, latex: `${v1} = ${mult}${v2}`, isCorrect: true },
        { label: `$${v1} = ${ofMult}${v2}$`, latex: `${v1} = ${ofMult}${v2}`, isCorrect: false, misconceptionTag: "percent_of_vs_greater_than" },
        { label: `$${v1} = ${v2} + ${p}$`, latex: `${v1} = ${v2} + ${p}`, isCorrect: false },
        { label: `$${v2} = ${mult}${v1}$`, latex: `${v2} = ${mult}${v1}`, isCorrect: false }
      ]);
      return finalizeProblem("U0.S7", seed, surface, {
        mode: "choice",
        refresherId: "REF.WORD_TRANSLATE",
        promptText: `The positive quantity $${v1}$ is $${p}\\%$ greater than the positive quantity $${v2}$. Which equation correctly represents the relationship between $${v1}$ and $${v2}$?`,
        choices,
        wordScaffold: {
          targetPrompt: "Target: exact equation expressing $a$ in terms of $b$.",
          targetQuantity: `Equation for $${v1}$ in terms of $${v2}$`,
          targetUnits: "multiplier",
          cluePhrases: [
            { role: "Multiplier", text: `${p}% greater than`, mathPiece: `1 + \\frac{${p}}{100} = ${mult}` }
          ],
          varPrompt: `Test concrete anchor $${v2} = 100$.`,
          concreteCheck: {
            prompt: `If $${v2} = 100$, what is $${p}\\%$ greater than $100$?`,
            answer: `$100 + ${p} = ${100 + p} = ${mult}(100)$.`
          },
          translationSteps: [
            { english: `$${p}\\%$ greater than $${v2}$`, mathLatex: `${v2} + ${ofMult}${v2} = ${mult}${v2}` }
          ],
          modelLatex: `${v1} = ${mult}${v2}`,
          sanityQuestion: `Why is $${v1} = ${ofMult}${v2}$ wrong?`,
          sanityAnswer: `$${ofMult}${v2}$ means '${p}% OF $${v2}$', not '${p}% GREATER THAN $${v2}$'.`
        },
        steps: [
          { text: `'$p\\%$ greater than' means multiply by $(1 + p/100) = ${mult}$.`, latex: `${v1} = ${mult}${v2}` }
        ]
      });
    }
    // "k less than m times x" reversed English order trap
    const k = rng.int(3, 12);
    const m = rng.int(2, 6);
    const total = rng.int(20, 60);
    const v = rng.pick(["n", "t", "w", "x"]);
    const correctL = `${m}${v} - ${k} = ${total}`;
    const choices = makeVerbalChoices([
      { label: `$${correctL}$`, latex: correctL, isCorrect: true },
      { label: `$${k} - ${m}${v} = ${total}$`, latex: `${k} - ${m}${v} = ${total}`, isCorrect: false, misconceptionTag: "word_rate_vs_fixed_swap" },
      { label: `$${m}(${v} - ${k}) = ${total}$`, latex: `${m}(${v} - ${k}) = ${total}`, isCorrect: false },
      { label: `$${m}${v} + ${k} = ${total}$`, latex: `${m}${v} + ${k} = ${total}`, isCorrect: false }
    ]);
    return finalizeProblem("U0.S7", seed, surface, {
      mode: "choice",
      refresherId: "REF.WORD_TRANSLATE",
      promptText: `When $${k}$ less than $${m}$ times a number $${v}$ is calculated, the result is $${total}$. Which equation represents this statement?`,
      choices,
      wordScaffold: {
        targetPrompt: `Target: equation translating the sentence for $${v}$.`,
        targetQuantity: "Linear equation",
        targetUnits: "pure number",
        cluePhrases: [
          { role: "Rate", text: `${m} times a number ${v}`, mathPiece: `${m}${v}` },
          { role: "Unit Trap", text: `${k} less than`, mathPiece: `-${k} \\text{ (after)}` },
          { role: "Constraint", text: `the result is ${total}`, mathPiece: `= ${total}` }
        ],
        concreteCheck: {
          prompt: `Test $${v} = 10$: what is $${k}$ less than $${m}$ times $10$?`,
          answer: `$${m}(10) - ${k} = ${m * 10 - k}$, never $${k} - ${m}(10)$.`
        },
        translationSteps: [
          { english: `$${k}$ less than $${m}${v}$`, mathLatex: `${m}${v} - ${k}` },
          { english: `equals $${total}$`, mathLatex: correctL }
        ],
        modelLatex: correctL,
        sanityQuestion: "Did you put the subtraction after the product?",
        sanityAnswer: "Yes: 'A less than B' always translates to $B - A$."
      },
      steps: [
        { text: "English 'less than' reverses subtraction order: subtract $k$ from $m" + v + "$.", latex: correctL }
      ]
    });
  };

  // ---- U1.S1: Linear Equations, Clearing Fractions & Solving for ax+b (hasWordScaffold) ----
  GENERATORS["U1.S1"] = function (rng, seed, surface, opts) {
    const v = rng.pick(["x", "p", "n", "t", "w"]);
    const isTargetTwist = rng.next() < 0.55;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);

    if (isTargetTwist) {
      // CB classic: If a(bx + c) + d = e, what is the value of k(bx + c) or mx + r?
      const b = rng.int(2, 4);
      const c = rng.nonZeroInt(-5, 5);
      const xVal = rng.int(1, 7);
      const inner = b * xVal + c;
      const a = rng.int(2, 6);
      const d = rng.nonZeroInt(-9, 9);
      const e = a * inner + d;
      const askMult = rng.pick([1, 2, 3]);
      const targetVal = askMult * inner;
      const targetExpr = askMult === 1 ? fmtLinearLatex(b, c, v) : fmtLinearLatex(askMult * b, askMult * c, v);
      const eqLatex = `${a}(${fmtLinearLatex(b, c, v)}) ${d >= 0 ? "+" : "-"} ${Math.abs(d)} = ${e}`;

      const scaffold = {
        targetPrompt: `Read the final question first: find $${targetExpr}$, NOT just $${v}$!`,
        targetQuantity: `$${targetExpr}$`,
        targetUnits: "numeric value",
        cluePhrases: [
          { role: "Constraint", text: "Given linear equation", mathPiece: eqLatex },
          { role: "Unit Trap", text: "Target expression", mathPiece: targetExpr }
        ],
        translationSteps: [
          { english: `Isolate $(${fmtLinearLatex(b, c, v)})$ directly`, mathLatex: `${fmtLinearLatex(b, c, v)} = \\frac{${e} ${d >= 0 ? "-" : "+"} ${Math.abs(d)}}{${a}} = ${inner}` },
          { english: `Scale to $${targetExpr}$`, mathLatex: `${targetExpr} = ${targetVal}` }
        ],
        modelLatex: `${targetExpr} = ${targetVal}`,
        sanityQuestion: `Did you solve for $${targetExpr}$ instead of stopping at $${v} = ${xVal}$?`,
        sanityAnswer: `Yes: $${v} = ${xVal}$ gives $${targetExpr} = ${targetVal}$.`
      };

      const steps = [
        { text: `Subtract/add $${Math.abs(d)}$ on both sides and divide by $${a}$ to get $${fmtLinearLatex(b, c, v)} = ${inner}$.`, latex: `${fmtLinearLatex(b, c, v)} = ${inner}` },
        { text: `Desmos Hack H1/H6: type \`${a}(${b}x1 ${c >= 0 ? "+" : "-"} ${Math.abs(c)}) ${d >= 0 ? "+" : "-"} ${Math.abs(d)} ~ ${e}\` to get \`x1 = ${xVal}\`, then evaluate $${targetExpr}$.`, latex: `${targetExpr} = ${targetVal}` }
      ];

      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: targetVal, label: String(targetVal), latex: String(targetVal) },
          [
            { value: xVal, label: String(xVal), latex: String(xVal), misconceptionTag: "wrong_target_quantity" },
            { value: inner, label: String(inner), latex: String(inner), misconceptionTag: "wrong_target_quantity" },
            { value: targetVal + a, label: String(targetVal + a), latex: String(targetVal + a) }
          ]
        );
        return finalizeProblem("U1.S1", seed, surface, {
          mode: "choice",
          promptText: `In the given equation, what is the value of $${targetExpr}$?`,
          promptLatex: eqLatex,
          choices,
          stepCheckVarValue: xVal,
          wordScaffold: scaffold,
          steps
        });
      }
      return finalizeProblem("U1.S1", seed, surface, {
        mode: "keypad",
        promptText: `In the given equation, what is the value of $${targetExpr}$?`,
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(targetVal), latex: String(targetVal) },
        stepCheckVarValue: xVal,
        misconceptions: [{ value: xVal, tag: "wrong_target_quantity", feedback: `You solved for ${v} = ${xVal}, but the prompt asked for ${targetExpr}.` }],
        wordScaffold: scaffold,
        steps
      });
    }

    // Clearing fractions linear equation
    const den = rng.pick([2, 3, 4, 5]);
    const xVal = rng.int(2, 10);
    const numA = rng.int(1, 3);
    const b = rng.int(1, 6);
    const rhsNum = numA * xVal + den * b;
    const eqLatex = `\\frac{${numA === 1 ? "" : numA}${v}}{${den}} + ${b} = ${fracLatex(rhsNum, den)}`;
    const steps = [
      { text: `Multiply every term by $${den}$ to clear the denominator.`, latex: `${numA === 1 ? "" : numA}${v} + ${den * b} = ${rhsNum}` },
      { text: `Isolate $${v}$ (or in Desmos, run \`(${numA}*x1)/${den} + ${b} ~ ${rhsNum}/${den}\`).`, latex: `${v} = ${xVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: xVal, label: String(xVal), latex: String(xVal) },
        [
          { value: xVal + b, label: String(xVal + b), latex: String(xVal + b) },
          { value: Math.max(1, xVal - den), label: String(Math.max(1, xVal - den)), latex: String(Math.max(1, xVal - den)) },
          { value: xVal * den, label: String(xVal * den), latex: String(xVal * den) }
        ]
      );
      return finalizeProblem("U1.S1", seed, surface, {
        mode: "choice",
        refresherId: "REF.FRAC_PCT",
        promptText: `What value of $${v}$ satisfies the given equation?`,
        promptLatex: eqLatex,
        choices,
        stepCheckVarValue: xVal,
        steps
      });
    }
    return finalizeProblem("U1.S1", seed, surface, {
      mode: "keypad",
      refresherId: "REF.FRAC_PCT",
      promptText: `What value of $${v}$ satisfies the given equation?`,
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(xVal), latex: String(xVal) },
      stepCheckVarValue: xVal,
      steps
    });
  };

  // ---- U1.S2: Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps ----
  GENERATORS["U1.S2"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 2);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.5);

    if (type === 0) {
      // Perpendicular slope from standard form Ax + By = C
      const A = rng.int(2, 7);
      const B = boundedSample(() => {
        const b = rng.int(2, 7);
        return gcd(A, b) === 1 ? b : null;
      }, 3);
      const C = rng.int(6, 24);
      // m1 = -A/B => perp m2 = B/A
      const m2Str = fracStr(B, A);
      const m2Val = B / A;
      const eqLatex = `${A}x + ${B}y = ${C}`;
      const steps = [
        { text: `Rewrite in slope-intercept form or use $m_1 = -A/B = -\\frac{${A}}{${B}}$.`, latex: `m_1 = -\\frac{${A}}{${B}}` },
        { text: "Take the negative reciprocal for the perpendicular slope.", latex: `m_\\perp = ${fracLatex(B, A)}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: m2Val, label: m2Str, latex: fracLatex(B, A) },
          [
            { value: -m2Val, label: fracStr(-B, A), latex: fracLatex(-B, A), misconceptionTag: "perp_missing_neg_recip" },
            { value: -A / B, label: fracStr(-A, B), latex: fracLatex(-A, B), misconceptionTag: "perp_missing_neg_recip" },
            { value: A / B, label: fracStr(A, B), latex: fracLatex(A, B) }
          ]
        );
        return finalizeProblem("U1.S2", seed, surface, {
          mode: "choice",
          promptText: "In the $xy$-plane, line $k$ is defined by the given equation. Line $p$ is perpendicular to line $k$. What is the slope of line $p$?",
          promptLatex: eqLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U1.S2", seed, surface, {
        mode: "keypad",
        promptText: "In the $xy$-plane, line $k$ is defined by the given equation. Line $p$ is perpendicular to line $k$. What is the slope of line $p$?",
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: m2Str, latex: fracLatex(B, A) },
        misconceptions: [
          { value: fracStr(-B, A), tag: "perp_missing_neg_recip", feedback: "Remember to flip BOTH the fraction AND the sign for a perpendicular slope." },
          { value: fracStr(-A, B), tag: "perp_missing_neg_recip", feedback: "That is the parallel slope, not the perpendicular slope." }
        ],
        steps
      });
    }

    if (type === 1) {
      // Two-point slope / y-intercept
      const x1 = rng.int(-3, 2);
      const dx = rng.pick([2, 3, 4]);
      const x2 = x1 + dx;
      const m = rng.nonZeroInt(-4, 4);
      const b = rng.int(-6, 8);
      const y1 = m * x1 + b;
      const y2 = m * x2 + b;
      const askB = rng.next() < 0.5;
      const ans = askB ? b : m;
      const qText = askB
        ? `In the $xy$-plane, line $\\ell$ passes through the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$. What is the $y$-coordinate of the $y$-intercept of line $\\ell$?`
        : `In the $xy$-plane, line $\\ell$ passes through the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$. What is the slope of line $\\ell$?`;
      const steps = [
        { text: "Compute the slope using $\\frac{y_2 - y_1}{x_2 - x_1}$ (or enter the 2 points in a Desmos table and click Auto-Regression).", latex: `m = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = ${m}` },
        ...(askB ? [{ text: `Substitute $(${x1}, ${y1})$ into $y = ${m}x + b$ to find $b$.`, latex: `b = ${y1} - ${m}(${x1}) = ${b}` }] : [])
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: ans, label: String(ans), latex: String(ans) },
          [
            { value: -ans || ans + 2, label: String(-ans || ans + 2), latex: String(-ans || ans + 2) },
            { value: askB ? m : b, label: String(askB ? m : b), latex: String(askB ? m : b), misconceptionTag: "slope_vs_intercept_swap" },
            { value: ans + 3, label: String(ans + 3), latex: String(ans + 3) }
          ]
        );
        return finalizeProblem("U1.S2", seed, surface, { mode: "choice", promptText: qText, choices, steps });
      }
      return finalizeProblem("U1.S2", seed, surface, {
        mode: "keypad",
        promptText: qText,
        answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
        steps
      });
    }

    // Axis-scale slope trap (table/points with scaled x-step)
    const xStep = rng.pick([5, 10, 20]);
    const yStep = rng.pick([2, 4, 6]);
    const b = rng.int(10, 40);
    const mStr = fracStr(yStep, xStep);
    const mVal = yStep / xStep;
    const pText = `The graph of a line in the $xy$-plane passes through $(0, ${b})$ and $(${xStep}, ${b + yStep})$, where each horizontal grid interval represents $${xStep}$ units and each vertical grid interval represents $${yStep}$ units. What is the slope of the line?`;
    const steps = [
      { text: "Never count raw grid squares — divide the actual change in $y$ by the actual change in $x$.", latex: `m = \\frac{${b + yStep} - ${b}}{${xStep} - 0} = ${fracLatex(yStep, xStep)}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: mVal, label: mStr, latex: fracLatex(yStep, xStep) },
        [
          { value: 1, label: "1", latex: "1", misconceptionTag: "axis_scale_counting_trap" },
          { value: xStep / yStep, label: fracStr(xStep, yStep), latex: fracLatex(xStep, yStep) },
          { value: yStep, label: String(yStep), latex: String(yStep), misconceptionTag: "axis_scale_counting_trap" }
        ]
      );
      return finalizeProblem("U1.S2", seed, surface, { mode: "choice", promptText: pText, choices, steps });
    }
    return finalizeProblem("U1.S2", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: mStr, latex: fracLatex(yStep, xStep) },
      misconceptions: [{ value: "1", tag: "axis_scale_counting_trap", feedback: "Counting 1 grid up and 1 grid right ignores the different x and y axis scales!" }],
      steps
    });
  };

  // ---- U1.S3: Writing & Interpreting Linear Models (hasWordScaffold) ----
  GENERATORS["U1.S3"] = function (rng, seed, surface) {
    const contexts = [
      { subj: "a botanical greenhouse", fn: "H(t)", varName: "t", unitX: "weeks", unitY: "centimeters", base: rng.int(12, 30), rate: rng.int(2, 6), scaleNote: "", scaleMult: 1 },
      { subj: "a regional water reservoir", fn: "W(t)", varName: "t", unitX: "days", unitY: "thousands of gallons", base: rng.int(40, 85), rate: rng.int(3, 8), scaleNote: "in thousands of gallons", scaleMult: 1000 },
      { subj: "a 3D-printing lab", fn: "C(n)", varName: "n", unitX: "models", unitY: "dollars", base: rng.int(35, 90), rate: rng.int(4, 12), scaleNote: "in dollars", scaleMult: 1 }
    ];
    const ctx = rng.pick(contexts);
    const askRate = rng.next() < 0.55;
    const isDec = ctx.scaleMult === 1000;
    const eqLatex = isDec
      ? `${ctx.fn} = ${ctx.base} - ${ctx.rate}${ctx.varName}`
      : `${ctx.fn} = ${ctx.base} + ${ctx.rate}${ctx.varName}`;
    const targetNum = askRate ? ctx.rate : ctx.base;
    const verb = isDec ? "decreases" : "increases";

    let choices;
    if (ctx.scaleMult === 1000 && askRate) {
      choices = makeVerbalChoices([
        { label: `The estimated amount of water ${verb} by ${(ctx.rate * 1000).toLocaleString("en-US")} gallons each day.`, isCorrect: true },
        { label: `The estimated amount of water ${verb} by ${ctx.rate} gallons each day.`, isCorrect: false, misconceptionTag: "word_unit_scale_missed" },
        { label: `The estimated initial amount of water was ${(ctx.rate * 1000).toLocaleString("en-US")} gallons.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" },
        { label: `The estimated initial amount of water was ${ctx.rate} gallons.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" }
      ]);
    } else if (askRate) {
      choices = makeVerbalChoices([
        { label: `The estimated change of ${ctx.rate} ${ctx.unitY} for each additional 1 in ${ctx.unitX}.`, isCorrect: true },
        { label: `The estimated initial value of ${ctx.rate} ${ctx.unitY} when $${ctx.varName} = 0$.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" },
        { label: `The estimated number of ${ctx.unitX} needed to reach ${ctx.base} ${ctx.unitY}.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" },
        { label: `The estimated total ${ctx.unitY} after ${ctx.base} ${ctx.unitX}.`, isCorrect: false }
      ]);
    } else {
      choices = makeVerbalChoices([
        { label: `The estimated value of ${ctx.base} ${ctx.unitY} when $${ctx.varName} = 0$.`, isCorrect: true },
        { label: `The estimated change of ${ctx.base} ${ctx.unitY} for each additional 1 in ${ctx.unitX}.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" },
        { label: `The estimated number of ${ctx.unitX} when the output reaches $0$.`, isCorrect: false },
        { label: `The estimated value of ${ctx.rate} ${ctx.unitY} when $${ctx.varName} = 1$.`, isCorrect: false, misconceptionTag: "slope_vs_intercept_swap" }
      ]);
    }

    return finalizeProblem("U1.S3", seed, surface, {
      mode: "choice",
      refresherId: "REF.WORD_TRANSLATE",
      promptText: `The function above models a measurement for ${ctx.subj}, where $${ctx.fn}$ is measured in ${ctx.unitY} and $${ctx.varName}$ is the number of ${ctx.unitX}. Which of the following is the best interpretation of the number $${targetNum}$ in this context?`,
      promptLatex: eqLatex,
      choices,
      wordScaffold: {
        targetPrompt: `Target: interpret the exact role and units of $${targetNum}$ in $${eqLatex}$.`,
        targetQuantity: `Meaning of $${targetNum}$`,
        targetUnits: ctx.unitY,
        cluePhrases: [
          { role: "Start / Fixed (b)", text: `Constant term ${ctx.base}`, mathPiece: String(ctx.base) },
          { role: "Rate (m)", text: `Coefficient of ${ctx.varName}`, mathPiece: `${isDec ? "-" : ""}${ctx.rate}` }
        ],
        concreteCheck: {
          prompt: `Compare $${ctx.varName} = 0$ and $${ctx.varName} = 1$.`,
          answer: `At $${ctx.varName}=0$, output is $${ctx.base}$; increasing $${ctx.varName}$ by $1$ changes output by $${isDec ? "-" : "+"}${ctx.rate}$ ${ctx.unitY}.`
        },
        translationSteps: [
          { english: "Constant term = starting value at 0", mathLatex: `b = ${ctx.base}` },
          { english: `Coefficient of $${ctx.varName}$ = rate per 1 unit`, mathLatex: `m = ${isDec ? "-" : ""}${ctx.rate}` }
        ],
        modelLatex: eqLatex,
        sanityQuestion: "Did you check whether the output unit is scaled (e.g., 'in thousands')?",
        sanityAnswer: ctx.scaleMult === 1000 ? `Yes: $${ctx.rate}$ thousands = $${(ctx.rate * 1000).toLocaleString("en-US")}$ gallons.` : "Units are unscaled 1:1.",
        unitTrapCheck: ctx.scaleMult === 1000 ? "Watch the 'in thousands' scale!" : null
      },
      steps: [
        { text: `In $y = mx + b$, $${ctx.base}$ is the starting value at $${ctx.varName} = 0$ and $${isDec ? "-" : ""}${ctx.rate}$ is the rate per unit of $${ctx.varName}$ (in ${ctx.unitY}).`, latex: eqLatex }
      ]
    });
  };

  // ---- U1.S4: Linear Equations with Constants: No Solution vs. Infinite Solutions ----
  GENERATORS["U1.S4"] = function (rng, seed, surface, opts) {
    const isInf = rng.next() < 0.5;
    const a = rng.int(2, 6);
    const b = rng.int(2, 5);
    const c = rng.nonZeroInt(-6, 6);
    const kVal = a * b;
    const rhsConst = isInf ? a * c : a * c + rng.nonZeroInt(-7, 7);
    const v = rng.pick(["x", "t", "p"]);
    const eqLatex = `${a}(${b}${v} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}) = k${v} ${rhsConst >= 0 ? "+" : "-"} ${Math.abs(rhsConst)}`;
    const condText = isInf ? "infinitely many solutions" : "no solution";
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: "Expand the left side and match the variable coefficients.", latex: `${a * b}${v} ${a * c >= 0 ? "+" : "-"} ${Math.abs(a * c)} = k${v} ${rhsConst >= 0 ? "+" : "-"} ${Math.abs(rhsConst)}` },
      { text: `For ${condText}, the coefficients of $${v}$ must be equal (with ${isInf ? "equal" : "different"} constants). Desmos Hack H10: add slider $k$ to make lines ${isInf ? "overlap" : "parallel"}.`, latex: `k = ${kVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: kVal, label: String(kVal), latex: String(kVal) },
        [
          { value: -kVal, label: String(-kVal), latex: String(-kVal) },
          { value: a + b, label: String(a + b), latex: String(a + b) },
          { value: b, label: String(b), latex: String(b) }
        ]
      );
      return finalizeProblem("U1.S4", seed, surface, {
        mode: "choice",
        promptText: `In the given equation, $k$ is a constant. The equation has ${condText}. What is the value of $k$?`,
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U1.S4", seed, surface, {
      mode: "keypad",
      promptText: `In the given equation, $k$ is a constant. The equation has ${condText}. What is the value of $k$?`,
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(kVal), latex: String(kVal) },
      steps
    });
  };

  // ---- U1.S5: Linear Inequalities & 2D Shaded Regions ----
  GENERATORS["U1.S5"] = function (rng, seed, surface) {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      // Negative divide flip 1D inequality
      const a = rng.int(2, 6);
      const xBound = rng.int(-4, 6);
      const b = rng.int(3, 15);
      const rhs = -a * xBound + b;
      const isStrict = rng.next() < 0.5;
      const origOp = isStrict ? "<" : "\\le";
      const flipOp = isStrict ? ">" : "\\ge";
      const ineqL = `${b} - ${a}x ${origOp} ${rhs}`;
      const ansL = `x ${flipOp} ${xBound}`;
      const choices = makeVerbalChoices([
        { label: `$${ansL}$`, latex: ansL, isCorrect: true },
        { label: `$x ${origOp} ${xBound}$`, latex: `x ${origOp} ${xBound}`, isCorrect: false, misconceptionTag: "neg_divide_no_flip" },
        { label: `$x ${flipOp} ${-xBound || xBound + 2}$`, latex: `x ${flipOp} ${-xBound || xBound + 2}`, isCorrect: false },
        { label: `$x ${origOp} ${-xBound || xBound + 2}$`, latex: `x ${origOp} ${-xBound || xBound + 2}`, isCorrect: false, misconceptionTag: "neg_divide_no_flip" }
      ]);
      return finalizeProblem("U1.S5", seed, surface, {
        mode: "choice",
        promptText: "Which of the following inequalities is equivalent to the given inequality?",
        promptLatex: ineqL,
        choices,
        steps: [
          { text: `Subtract $${b}$ from both sides: $-${a}x ${origOp} ${rhs - b}$.`, latex: `-${a}x ${origOp} ${rhs - b}` },
          { text: `Divide by $-${a}$ and FLIP the inequality sign.`, latex: ansL }
        ]
      });
    }
    // 2D point-membership check with dashed boundary trap
    const m = rng.pick([-2, -1, 1, 2]);
    const b = rng.int(-2, 3);
    const isGreater = rng.next() < 0.5;
    const op = isGreater ? ">" : "<";
    const ineqL = `y ${op} ${fmtLinearLatex(m, b)}`;
    const xGood = rng.int(-2, 2);
    const yOn = m * xGood + b;
    const yGood = isGreater ? yOn + 2 : yOn - 2;
    const yBad1 = yOn; // boundary trap!
    const yBad2 = isGreater ? yOn - 2 : yOn + 2;
    const xBad3 = xGood + 1;
    const yBad3 = isGreater ? (m * xBad3 + b) - 1 : (m * xBad3 + b) + 1;
    const choices = makeVerbalChoices([
      { label: `$(${xGood}, ${yGood})$`, latex: `(${xGood}, ${yGood})`, isCorrect: true },
      { label: `$(${xGood}, ${yBad1})$`, latex: `(${xGood}, ${yBad1})`, isCorrect: false, misconceptionTag: "dashed_boundary_included" },
      { label: `$(${xGood}, ${yBad2})$`, latex: `(${xGood}, ${yBad2})`, isCorrect: false },
      { label: `$(${xBad3}, ${yBad3})$`, latex: `(${xBad3}, ${yBad3})`, isCorrect: false }
    ]);
    return finalizeProblem("U1.S5", seed, surface, {
      mode: "choice",
      promptText: "Which of the following points $(x, y)$ is a solution to the given inequality in the $xy$-plane?",
      promptLatex: ineqL,
      svgData: { type: "sat-ineq-region", lines: [{ m, b, op: isGreater ? ">" : "<" }] },
      choices,
      steps: [
        { text: `Test $(${xGood}, ${yGood})$: $${yGood} ${op} ${m}(${xGood}) ${b >= 0 ? "+" : "-"} ${Math.abs(b)} = ${yOn}$ is true. Note that $(${xGood}, ${yBad1})$ lies on the dashed boundary and is excluded.`, latex: `${yGood} ${op} ${yOn}` },
        { text: "Desmos Hack H4: graph the inequality and plot all 4 choice coordinates as points.", latex: "" }
      ]
    });
  };

  // ---- U1.S6: Absolute Value Equations & Desmos V-Graph Intersections ----
  GENERATORS["U1.S6"] = function (rng, seed, surface, opts) {
    const b = rng.int(1, 3);
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.int(2, 7);
    const a = rng.int(2, 4);
    const d = rng.nonZeroInt(-5, 5);
    const rhs = a * k + d;
    // a|x - h| + d = rhs => |x - h| = k => roots h+k and h-k, sum = 2h
    const r1 = h + k;
    const r2 = h - k;
    const sum = 2 * h;
    const eqLatex = `${a}\\lvert x ${h >= 0 ? "-" : "+"} ${Math.abs(h)} \\rvert ${d >= 0 ? "+" : "-"} ${Math.abs(d)} = ${rhs}`;
    const askSum = rng.next() < 0.65;
    const ans = askSum ? sum : r1;
    const qText = askSum
      ? "What is the sum of the solutions to the given equation?"
      : "What is the greatest solution to the given equation?";
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: `Isolate the absolute value: $\\lvert x ${h >= 0 ? "-" : "+"} ${Math.abs(h)} \\rvert = ${k}$.`, latex: `x ${h >= 0 ? "-" : "+"} ${Math.abs(h)} = \\pm ${k}` },
      { text: `The two branches give $x = ${r1}$ and $x = ${r2}$ (Desmos Hack H1: graph $y = ${a}\\text{abs}(x ${h >= 0 ? "-" : "+"} ${Math.abs(h)}) ${d >= 0 ? "+" : "-"} ${Math.abs(d)}$ and $y = ${rhs}$).`, latex: askSum ? `${r1} + (${r2}) = ${sum}` : `x = ${r1}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ans, label: String(ans), latex: String(ans) },
        [
          { value: askSum ? r1 : r2, label: String(askSum ? r1 : r2), latex: String(askSum ? r1 : r2), misconceptionTag: "abs_single_branch_only" },
          { value: -ans || ans + 2, label: String(-ans || ans + 2), latex: String(-ans || ans + 2) },
          { value: k, label: String(k), latex: String(k) }
        ]
      );
      return finalizeProblem("U1.S6", seed, surface, { mode: "choice", promptText: qText, promptLatex: eqLatex, choices, steps });
    }
    return finalizeProblem("U1.S6", seed, surface, {
      mode: "keypad",
      promptText: qText,
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
      misconceptions: [
        { value: String(r1), tag: "abs_single_branch_only", feedback: "An absolute value equation with positive RHS has TWO branches — add both solutions." }
      ],
      steps
    });
  };

  // ---- U2.S1: Solving Linear Systems (Desmos Intersection, Bracket Regression & Elimination) ----
  GENERATORS["U2.S1"] = function (rng, seed, surface, opts) {
    const x = rng.int(-4, 7);
    const y = rng.int(-4, 7);
    const a1 = rng.int(1, 4);
    const b1 = rng.nonZeroInt(-3, 4);
    const a2 = rng.int(1, 4);
    const b2 = boundedSample(() => {
      const b = rng.nonZeroInt(-4, 4);
      return a1 * b - a2 * b1 !== 0 ? b : null;
    }, b1 + 1);
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const askType = rng.int(0, 2); // 0: x+y, 1: 2x-y, 2: y
    const targetExpr = askType === 0 ? "x + y" : (askType === 1 ? "2x - y" : "y");
    const targetVal = askType === 0 ? (x + y) : (askType === 1 ? (2 * x - y) : y);
    const sysLatex = `\\begin{cases} ${fmtLinearLatex(a1, 0, "x")} ${signedTerm(b1, "y", false)} = ${c1} \\\\ ${fmtLinearLatex(a2, 0, "x")} ${signedTerm(b2, "y", false)} = ${c2} \\end{cases}`;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: `Desmos Hack H2 / H8: type both equations verbatim and click the intersection $(${x}, ${y})$, OR run bracket regression \`[${a1}x1 + ${b1}y1, ${a2}x1 + ${b2}y1] ~ [${c1}, ${c2}]\`.`, latex: `(x, y) = (${x}, ${y})` },
      { text: `Evaluate the target expression $${targetExpr}$.`, latex: `${targetExpr} = ${targetVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: targetVal, label: String(targetVal), latex: String(targetVal) },
        [
          { value: x, label: String(x), latex: String(x), misconceptionTag: "wrong_coordinate_reported" },
          { value: x - y, label: String(x - y), latex: String(x - y), misconceptionTag: "wrong_target_quantity" },
          { value: targetVal + 3, label: String(targetVal + 3), latex: String(targetVal + 3) }
        ]
      );
      return finalizeProblem("U2.S1", seed, surface, {
        mode: "choice",
        promptText: `The solution to the given system of equations is $(x, y)$. What is the value of $${targetExpr}$?`,
        promptLatex: sysLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U2.S1", seed, surface, {
      mode: "keypad",
      promptText: `The solution to the given system of equations is $(x, y)$. What is the value of $${targetExpr}$?`,
      promptLatex: sysLatex,
      answer: { type: "SATGridVal", canonical: String(targetVal), latex: String(targetVal) },
      misconceptions: [{ value: String(x), tag: "wrong_coordinate_reported", feedback: `Check whether the prompt asked for x, y, or ${targetExpr}.` }],
      steps
    });
  };

  // ---- U2.S2: Linear System Word Problems (hasWordScaffold) ----
  GENERATORS["U2.S2"] = function (rng, seed, surface, opts) {
    const p1 = rng.pick([6, 8, 9, 12]);
    const p2 = p1 + rng.pick([4, 5, 6]);
    const n1 = rng.int(4, 15);
    const n2 = rng.int(4, 15);
    const totItems = n1 + n2;
    const totCost = p1 * n1 + p2 * n2;
    const askSecond = rng.next() < 0.5;
    const ans = askSecond ? n2 : n1;
    const label1 = "standard";
    const label2 = "deluxe";
    const askLabel = askSecond ? label2 : label1;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const sysLatex = `\\begin{cases} s + d = ${totItems} \\\\ ${p1}s + ${p2}d = ${totCost} \\end{cases}`;
    const scaffold = {
      targetPrompt: `Read the final sentence first: find the number of ${askLabel} kits purchased.`,
      targetQuantity: `Number of ${askLabel} kits`,
      targetUnits: "kits",
      cluePhrases: [
        { role: "Constraint", text: `total of ${totItems} kits`, mathPiece: `s + d = ${totItems}` },
        { role: "Rate", text: `${p1} dollars each and ${p2} dollars each`, mathPiece: `${p1}s + ${p2}d` },
        { role: "Constraint", text: `total cost of ${totCost} dollars`, mathPiece: `= ${totCost}` }
      ],
      varPrompt: "Define the two variables cleanly.",
      varOptions: [
        { label: "$s$ = standard kits, $d$ = deluxe kits", correct: true },
        { label: "$s$ = price of standard, $d$ = price of deluxe", correct: false }
      ],
      translationSteps: [
        { english: "Count equation", mathLatex: `s + d = ${totItems}` },
        { english: "Cost equation", mathLatex: `${p1}s + ${p2}d = ${totCost}` }
      ],
      modelLatex: sysLatex,
      sanityQuestion: `Check: does $${p1}(${n1}) + ${p2}(${n2}) = ${totCost}$?`,
      sanityAnswer: `Yes: $${p1 * n1} + ${p2 * n2} = ${totCost}$ and $${n1} + ${n2} = ${totItems}$.`
    };
    const steps = [
      { text: "Write the count equation and the cost equation.", latex: sysLatex },
      { text: `Solve by elimination or Desmos bracket regression \`[s + d, ${p1}s + ${p2}d] ~ [${totItems}, ${totCost}]\`.`, latex: `s = ${n1},\\; d = ${n2}` }
    ];
    const pText = `A science supply store sells ${label1} lab kits for ${p1} dollars each and ${label2} lab kits for ${p2} dollars each. A museum purchased a total of $${totItems}$ lab kits for a total cost of ${totCost} dollars. How many ${askLabel} lab kits did the museum purchase?`;
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ans, label: String(ans), latex: String(ans) },
        [
          { value: askSecond ? n1 : n2, label: String(askSecond ? n1 : n2), latex: String(askSecond ? n1 : n2), misconceptionTag: "wrong_coordinate_reported" },
          { value: ans + 2, label: String(ans + 2), latex: String(ans + 2) },
          { value: Math.max(1, ans - 2), label: String(Math.max(1, ans - 2)), latex: String(Math.max(1, ans - 2)) }
        ]
      );
      return finalizeProblem("U2.S2", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U2.S2", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
      misconceptions: [{ value: String(askSecond ? n1 : n2), tag: "wrong_coordinate_reported", feedback: `You entered the count of the other kit type — check the target!` }],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U2.S3: Systems with Constants (k, a, b): No Solution & Infinite Solutions ----
  GENERATORS["U2.S3"] = function (rng, seed, surface, opts) {
    const isInf = rng.next() < 0.45;
    const a1 = rng.int(2, 5);
    const b1 = rng.int(2, 6);
    const mult = rng.int(2, 4);
    const b2 = b1 * mult;
    const pVal = a1 * mult;
    const c1 = rng.int(3, 11);
    const c2 = isInf ? c1 * mult : c1 * mult + rng.nonZeroInt(-5, 5);
    const swapped = rng.next() < 0.4;
    const eq1 = `${a1}x + ${b1}y = ${c1}`;
    const eq2 = swapped ? `${b2}y + px = ${c2}` : `px + ${b2}y = ${c2}`;
    const sysLatex = `\\begin{cases} ${eq1} \\\\ ${eq2} \\end{cases}`;
    const condText = isInf ? "infinitely many solutions" : "no solution";
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: swapped ? "First align both equations into $Ax + By = C$ order so $x$-terms and $y$-terms line up." : "Compare the aligned $x$- and $y$-coefficient ratios.", latex: `\\frac{p}{${a1}} = \\frac{${b2}}{${b1}}` },
      { text: `Cross-multiply (or sweep slider $p$ in Desmos until the lines are ${isInf ? "coincident" : "parallel"}).`, latex: `p = ${pVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: pVal, label: String(pVal), latex: String(pVal) },
        [
          { value: -pVal, label: String(-pVal), latex: String(-pVal) },
          { value: a1 + mult, label: String(a1 + mult), latex: String(a1 + mult) },
          { value: b2, label: String(b2), latex: String(b2), misconceptionTag: "system_ratio_order_flip" }
        ]
      );
      return finalizeProblem("U2.S3", seed, surface, {
        mode: "choice",
        promptText: `In the given system of equations, $p$ is a constant. If the system has ${condText}, what is the value of $p$?`,
        promptLatex: sysLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U2.S3", seed, surface, {
      mode: "keypad",
      promptText: `In the given system of equations, $p$ is a constant. If the system has ${condText}, what is the value of $p$?`,
      promptLatex: sysLatex,
      answer: { type: "SATGridVal", canonical: String(pVal), latex: String(pVal) },
      steps
    });
  };

  // ---- U2.S4: Systems of Linear Inequalities & Feasible-Region Testing (hasWordScaffold) ----
  GENERATORS["U2.S4"] = function (rng, seed, surface) {
    const capItems = rng.pick([20, 25, 30, 40]);
    const pA = rng.pick([10, 12, 15]);
    const pB = rng.pick([5, 6, 8]);
    const minRev = Math.round(capItems * ((pA + pB) / 2));
    const correctL = `a + b \\le ${capItems},\\; ${pA}a + ${pB}b \\ge ${minRev}`;
    const choices = makeVerbalChoices([
      { label: `$a + b \\le ${capItems}$ and $${pA}a + ${pB}b \\ge ${minRev}$`, latex: correctL, isCorrect: true },
      { label: `$a + b \\ge ${capItems}$ and $${pA}a + ${pB}b \\le ${minRev}$`, latex: `a + b \\ge ${capItems},\\; ${pA}a + ${pB}b \\le ${minRev}`, isCorrect: false, misconceptionTag: "word_at_least_vs_at_most" },
      { label: `$a + b \\le ${capItems}$ and $${pA}a + ${pB}b \\le ${minRev}$`, latex: `a + b \\le ${capItems},\\; ${pA}a + ${pB}b \\le ${minRev}`, isCorrect: false, misconceptionTag: "word_at_least_vs_at_most" },
      { label: `$a + b \\le ${minRev}$ and $${pA}a + ${pB}b \\ge ${capItems}$`, latex: `a + b \\le ${minRev},\\; ${pA}a + ${pB}b \\ge ${capItems}`, isCorrect: false, misconceptionTag: "word_rate_vs_fixed_swap" }
    ]);
    return finalizeProblem("U2.S4", seed, surface, {
      mode: "choice",
      refresherId: "REF.WORD_TRANSLATE",
      promptText: `A theater sells adult tickets for ${pA} dollars each and student tickets for ${pB} dollars each. The theater can seat at most $${capItems}$ guests for a special screening and wants to collect at least ${minRev} dollars in ticket sales. Which system of inequalities represents the possible numbers of adult tickets, $a$, and student tickets, $b$?`,
      svgData: { type: "sat-ineq-region", lines: [{ m: -1, b: Number((capItems / 5).toFixed(2)), op: "<=" }, { m: Number((-pA / pB).toFixed(2)), b: Number((minRev / (5 * pB)).toFixed(2)), op: ">=" }] },
      choices,
      wordScaffold: {
        targetPrompt: "Target: system of two inequalities for $a$ and $b$.",
        targetQuantity: "2-inequality system",
        targetUnits: "tickets and dollars",
        cluePhrases: [
          { role: "Constraint", text: `at most ${capItems} guests`, mathPiece: `a + b \\le ${capItems}` },
          { role: "Constraint", text: `at least ${minRev} dollars in sales`, mathPiece: `${pA}a + ${pB}b \\ge ${minRev}` }
        ],
        translationSteps: [
          { english: `Seat capacity at most ${capItems}`, mathLatex: `a + b \\le ${capItems}` },
          { english: `Revenue at least ${minRev} dollars`, mathLatex: `${pA}a + ${pB}b \\ge ${minRev}` }
        ],
        modelLatex: correctL,
        sanityQuestion: "Check: 'at most' is $\\le$ and 'at least' is $\\ge$?",
        sanityAnswer: "Yes — seat count cannot exceed the cap, and revenue must meet or exceed the goal."
      },
      steps: [
        { text: "'At most' translates to $\\le$ for the seat count; 'at least' translates to $\\ge$ for the revenue.", latex: correctL }
      ]
    });
  };

  // ---- U2.S5: Desmos vs. Algebra Strategy: Linear & Systems Fast-Path Selector ----
  GENERATORS["U2.S5"] = function (rng, seed, surface) {
    const a1 = rng.int(2, 5), b1 = rng.int(2, 6), a2 = rng.int(2, 4), b2 = rng.int(1, 4);
    const c1 = rng.int(11, 23), c2 = rng.int(5, 14);
    const mult = rng.int(2, 4), rB = rng.int(3, 6), rA = rng.int(2, 5);
    const big1 = rng.pick([640, 835, 920]), big2 = rng.pick([1120, 1240, 1480]);
    const items = [
      {
        promptText: `Given $${a1}x + ${b1}y = ${c1}$ and $${a2}x + ${b2}y = ${c2}$, the prompt asks for $${a1 + a2}x + ${b1 + b2}y$. What is the fastest 3-second path?`,
        correct: `Add the two equations directly to get $${a1 + a2}x + ${b1 + b2}y = ${c1 + c2}$.`,
        wrongs: [
          { label: "Isolate $y$ in both equations, substitute, solve for $x$ and $y$, then add them.", tag: null },
          { label: "Graph both lines in Desmos, zoom out, and add a slider for an unknown constant $k$.", tag: null },
          { label: "Compute the quadratic discriminant $b^2 - 4ac$ using the coefficients of the system.", tag: null }
        ],
        step: "Always inspect whether adding or subtracting the equations directly produces the exact target combination."
      },
      {
        promptText: `Given $kx + ${rB}y = 14$ and $${rA * mult}x + ${rB * mult}y = 40$, find $k$ so the system has no solution. Which move is fastest?`,
        correct: `Match aligned ratios by hand: $k/${rA * mult} = ${rB}/${rB * mult} \\implies k = ${rA}$.`,
        wrongs: [
          { label: "Use algebraic elimination to solve for $x$ in terms of both $k$ and $y$ first.", tag: null },
          { label: "Create a 10-point Desmos list `x1 = [1...10]` and run a linear regression.", tag: null },
          { label: `Cross-match $x$ to $y$ coefficients directly so $k = ${rB * mult}/${rB} = ${mult}$.`, tag: "system_ratio_order_flip" }
        ],
        step: "Aligned ratio matching $a_1/a_2 = b_1/b_2 \\neq c_1/c_2$ takes 5 seconds by hand."
      },
      {
        promptText: `A system has large constants ($14p - 9q = ${big1}$ and $7p + 12q = ${big2}$) and asks for $p + q$. Which Bluebook Desmos move solves it with zero zooming?`,
        correct: `Run \`[14p - 9q, 7p + 12q] ~ [${big1}, ${big2}]\`, then type \`p + q\`.`,
        wrongs: [
          { label: `Graph \`14p - 9q = ${big1}\` directly in Desmos without renaming the variables.`, tag: "desmos_non_x_slider_trap" },
          { label: `Type \`mean([${big1}, ${big2}])\` in Desmos to find the midpoint of both totals.`, tag: null },
          { label: "Guess and check positive integer values of $p$ and $q$ from $1$ to $50$ by hand.", tag: null }
        ],
        step: "Hack H8: Bracket regression `[L1, L2] ~ [R1, R2]` solves off-screen systems in one line with any variable names."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U2.S5", seed, surface, {
      mode: "strategy",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U3.S1: Polynomial Operations, Factoring & Difference of Squares ----
  GENERATORS["U3.S1"] = function (rng, seed, surface) {
    const type = rng.int(0, 2);
    if (type === 0) {
      // Square of a binomial (ax + b)^2 — freshman's dream trap
      const a = rng.int(2, 5);
      const b = rng.nonZeroInt(-5, 5);
      const v = rng.pick(["x", "n", "t"]);
      const orig = `(${fmtLinearLatex(a, b, v)})^2`;
      const ans = fmtQuadLatex(a * a, 2 * a * b, b * b, v);
      const choices = makeVerbalChoices([
        { label: `$${ans}$`, latex: ans, isCorrect: true },
        { label: `$${fmtQuadLatex(a * a, 0, b * b, v)}$`, latex: fmtQuadLatex(a * a, 0, b * b, v), isCorrect: false, misconceptionTag: "freshman_dream_square" },
        { label: `$${fmtQuadLatex(a * a, a * b, b * b, v)}$`, latex: fmtQuadLatex(a * a, a * b, b * b, v), isCorrect: false },
        { label: `$${fmtQuadLatex(a * a, -2 * a * b, b * b, v)}$`, latex: fmtQuadLatex(a * a, -2 * a * b, b * b, v), isCorrect: false }
      ]);
      return finalizeProblem("U3.S1", seed, surface, {
        mode: "choice",
        promptText: "Which of the following expressions is equivalent to the given expression?",
        promptLatex: orig,
        choices,
        steps: [
          { text: "Expand $(A+B)^2 = A^2 + 2AB + B^2$ (never drop the middle $2AB$ term). Desmos Hack H4: graph both to confirm curve overlap.", latex: `${orig} = ${ans}` }
        ]
      });
    }
    if (type === 1) {
      // Negative distribution subtraction of quadratics
      const a1 = rng.int(3, 8), b1 = rng.int(-5, 5), c1 = rng.int(1, 7);
      const a2 = rng.int(1, a1 - 1), b2 = rng.nonZeroInt(-6, 6), c2 = rng.nonZeroInt(-6, 6);
      const orig = `(${fmtQuadLatex(a1, b1, c1)}) - (${fmtQuadLatex(a2, b2, c2)})`;
      const ans = fmtQuadLatex(a1 - a2, b1 - b2, c1 - c2);
      const trap1 = fmtQuadLatex(a1 - a2, b1 + b2, c1 + c2);
      const trap2 = fmtQuadLatex(a1 - a2, b1 - b2, c1 + c2);
      const trap3 = fmtQuadLatex(a1 + a2, b1 - b2, c1 - c2);
      const choices = makeVerbalChoices([
        { label: `$${ans}$`, latex: ans, isCorrect: true },
        { label: `$${trap1}$`, latex: trap1, isCorrect: false, misconceptionTag: "neg_distrib_drop" },
        { label: `$${trap2}$`, latex: trap2, isCorrect: false, misconceptionTag: "neg_distrib_drop" },
        { label: `$${trap3}$`, latex: trap3, isCorrect: false }
      ]);
      return finalizeProblem("U3.S1", seed, surface, {
        mode: "choice",
        promptText: "Which of the following expressions is equivalent to the given expression?",
        promptLatex: orig,
        choices,
        steps: [
          { text: "Distribute the minus sign to EVERY term in the second parentheses, then combine like terms.", latex: ans }
        ]
      });
    }
    // Difference of squares a^2 x^2 - b^2
    const a = rng.int(2, 6);
    const b = boundedSample(() => {
      const n = rng.int(2, 9);
      return gcd(a, n) === 1 ? n : null;
    }, 5);
    const orig = `${a * a}x^2 - ${b * b}`;
    const ans = `(${a}x - ${b})(${a}x + ${b})`;
    const choices = makeVerbalChoices([
      { label: `$${ans}$`, latex: ans, isCorrect: true },
      { label: `$(${a}x - ${b})^2$`, latex: `(${a}x - ${b})^2`, isCorrect: false, misconceptionTag: "freshman_dream_square" },
      { label: `$(${a * a}x - ${b})(x + ${b})$`, latex: `(${a * a}x - ${b})(x + ${b})`, isCorrect: false },
      { label: `$(${a}x + ${b})^2$`, latex: `(${a}x + ${b})^2`, isCorrect: false }
    ]);
    return finalizeProblem("U3.S1", seed, surface, {
      mode: "choice",
      promptText: "Which of the following is a factored form of the given expression?",
      promptLatex: orig,
      choices,
      steps: [
        { text: "Apply difference of squares $A^2 - B^2 = (A - B)(A + B)$.", latex: `${orig} = ${ans}` }
      ]
    });
  };

  // ---- U3.S2: Equivalent Expressions & List-Identity Constants (x1=[1...10]) ----
  GENERATORS["U3.S2"] = function (rng, seed, surface, opts) {
    // Classic CB identity: (ax + b)(cx + d) = A x^2 + k x + C for all values of x
    const a = rng.int(2, 5);
    const c = rng.int(2, 4);
    const b = rng.nonZeroInt(-6, 6);
    const d = rng.nonZeroInt(-6, 6);
    const A = a * c;
    const kVal = a * d + b * c;
    const C = b * d;
    const eqLatex = `(${fmtLinearLatex(a, b)})(${fmtLinearLatex(c, d)}) = ${A}x^2 + kx ${C >= 0 ? "+" : "-"} ${Math.abs(C)}`;
    const choices = makeBalancedNumericChoices(rng,
      { value: kVal, label: String(kVal), latex: String(kVal) },
      [
        { value: a * c + b * d, label: String(a * c + b * d), latex: String(a * c + b * d) },
        { value: -kVal || kVal + 2, label: String(-kVal || kVal + 2), latex: String(-kVal || kVal + 2) },
        { value: a * d - b * c, label: String(a * d - b * c), latex: String(a * d - b * c) }
      ]
    );
    return finalizeProblem("U3.S2", seed, surface, {
      mode: "choice",
      promptText: "The given equation is true for all values of $x$, where $k$ is a constant. What is the value of $k$?",
      promptLatex: eqLatex,
      choices,
      steps: [
        { text: "Match the $x$-term coefficient from FOIL: $k = ad + bc$.", latex: `k = (${a})(${d}) + (${b})(${c}) = ${kVal}` },
        { text: "Desmos Hack H7: set `x1 = [1...10]`, regress `LHS(x1) ~ RHS(x1)`, and verify `LHS(x1) - RHS(x1) = [0, 0, ...]`.", latex: `k = ${kVal}` }
      ]
    });
  };

  // ---- U3.S3: Laws of Exponents, Rational Exponents & Same-Base Equations ----
  GENERATORS["U3.S3"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Same-base exponential equation: base^(p1 * x) = base^(p2 * (x + c))
      const basePairs = [[2, 4, 8], [3, 9, 27]];
      const [b, b2, b3] = rng.pick(basePairs);
      // b2^(x + s) = b3^(x - t) => 2(x + s) = 3(x - t) => x = 2s + 3t
      const s = rng.int(1, 5);
      const t = rng.int(1, 4);
      const xVal = 2 * s + 3 * t;
      const eqLatex = `${b2}^{x + ${s}} = ${b3}^{x - ${t}}`;
      const steps = [
        { text: `Rewrite both sides with base $${b}$: $(${b}^2)^{x+${s}} = (${b}^3)^{x-${t}}$.`, latex: `2(x + ${s}) = 3(x - ${t})` },
        { text: `Solve for $x$ (or Desmos Hack H6: \`${b2}^{x1+${s}} ~ ${b3}^{x1-${t}}\`).`, latex: `x = ${xVal}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: xVal, label: String(xVal), latex: String(xVal) },
          [
            { value: s + t, label: String(s + t), latex: String(s + t), misconceptionTag: "exponent_add_vs_mult" },
            { value: Math.max(1, xVal - 4), label: String(Math.max(1, xVal - 4)), latex: String(Math.max(1, xVal - 4)) },
            { value: xVal + 3, label: String(xVal + 3), latex: String(xVal + 3) }
          ]
        );
        return finalizeProblem("U3.S3", seed, surface, {
          mode: "choice",
          promptText: "What value of $x$ satisfies the given equation?",
          promptLatex: eqLatex,
          choices,
          stepCheckVarValue: xVal,
          steps
        });
      }
      return finalizeProblem("U3.S3", seed, surface, {
        mode: "keypad",
        promptText: "What value of $x$ satisfies the given equation?",
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(xVal), latex: String(xVal) },
        stepCheckVarValue: xVal,
        steps
      });
    }
    // Rational exponent / exponent laws: (x^a)^b * x^c = x^k
    const a = rng.int(2, 5);
    const b = rng.int(2, 4);
    const c = rng.int(1, 6);
    const kVal = a * b + c;
    const eqLatex = `(x^{${a}})^{${b}} \\cdot x^{${c}} = x^k`;
    const steps = [
      { text: "Power-to-a-power multiplies exponents; multiplying same bases adds exponents.", latex: `k = ${a}\\cdot${b} + ${c} = ${kVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: kVal, label: String(kVal), latex: String(kVal) },
        [
          { value: a + b + c, label: String(a + b + c), latex: String(a + b + c), misconceptionTag: "exponent_add_vs_mult" },
          { value: a * b * c, label: String(a * b * c), latex: String(a * b * c), misconceptionTag: "exponent_add_vs_mult" },
          { value: kVal + 2, label: String(kVal + 2), latex: String(kVal + 2) }
        ]
      );
      return finalizeProblem("U3.S3", seed, surface, {
        mode: "choice",
        promptText: "In the given equation, $x > 1$ and $k$ is a constant. What is the value of $k$?",
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U3.S3", seed, surface, {
      mode: "keypad",
      promptText: "In the given equation, $x > 1$ and $k$ is a constant. What is the value of $k$?",
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(kVal), latex: String(kVal) },
      misconceptions: [{ value: String(a + b + c), tag: "exponent_add_vs_mult", feedback: "Raising a power to a power MULTIPLIES exponents ($(x^a)^b = x^{ab}$)." }],
      steps
    });
  };

  // ---- U3.S4: Radical & Rational Equations (Extraneous Solution Traps >= 45%) ----
  GENERATORS["U3.S4"] = function (rng, seed, surface, opts) {
    const isExtraneousRad = rng.next() < 0.65; // >= 45% extraneous-root equations guaranteed!
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);

    if (isExtraneousRad) {
      // Construct sqrt(a*x + b) = x - c where roots are rValid >= c and rExtra < c
      // (x - c)^2 = ax + b => x^2 - (2c + a)x + (c^2 - b) = 0
      // Pick rValid > c and rExtra < c so a = rValid + rExtra - 2c, b = c^2 - rValid*rExtra
      const c = rng.int(1, 5);
      const rValid = c + rng.int(2, 6);
      const rExtra = c - rng.int(1, 4);
      const a = rValid + rExtra - 2 * c;
      const b = c * c - rValid * rExtra;
      // Ensure non-trivial linear radicand a != 0
      const useA = a === 0 ? 1 : a;
      const validRoot = a === 0 ? (c + 3) : rValid;
      const extraRoot = a === 0 ? (c - 2) : rExtra;
      const finalB = a === 0 ? (c * c - validRoot * extraRoot) : b;
      const finalA = a === 0 ? (validRoot + extraRoot - 2 * c) : a;

      const eqLatex = `\\sqrt{${fmtLinearLatex(finalA, finalB)}} = x - ${c}`;
      const steps = [
        { text: `Square both sides: $${fmtLinearLatex(finalA, finalB)} = (x - ${c})^2$, yielding candidate roots $x = ${validRoot}$ and $x = ${extraRoot}$.`, latex: `(x - ${validRoot})(x ${extraRoot >= 0 ? "-" : "+"} ${Math.abs(extraRoot)}) = 0` },
        { text: `Check both in the original equation: $x = ${extraRoot}$ makes the right side negative ($${extraRoot - c} < 0$), so it is EXTRANEOUS. Desmos Hack H1: graphing $y = \\text{LHS}$ and $y = \\text{RHS}$ shows only $x = ${validRoot}$.`, latex: `x = ${validRoot}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: validRoot, label: String(validRoot), latex: String(validRoot) },
          [
            { value: extraRoot, label: String(extraRoot), latex: String(extraRoot), misconceptionTag: "extraneous_root_unchecked" },
            { value: validRoot + extraRoot, label: String(validRoot + extraRoot), latex: String(validRoot + extraRoot), misconceptionTag: "extraneous_root_unchecked" },
            { value: c, label: String(c), latex: String(c) }
          ]
        );
        return finalizeProblem("U3.S4", seed, surface, {
          mode: "choice",
          variant: "extraneous-radical",
          promptText: "What is the solution to the given equation?",
          promptLatex: eqLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U3.S4", seed, surface, {
        mode: "keypad",
        variant: "extraneous-radical",
        promptText: "What is the solution to the given equation?",
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(validRoot), latex: String(validRoot) },
        misconceptions: [
          { value: String(extraRoot), tag: "extraneous_root_unchecked", feedback: `When x = ${extraRoot}, the right side is negative, which a principal square root can never equal!` }
        ],
        steps
      });
    }

    // Rational equation: a / (x - h) = b / (x - k)
    const h = rng.int(1, 5);
    const k = h + rng.int(2, 5);
    const a = rng.int(2, 5);
    const b = a + 1;
    // a(x - k) = b(x - h) => (a - b)x = ak - bh => -x = ak - bh => x = bh - ak
    const xVal = b * h - a * k;
    const eqLatex = `\\frac{${a}}{x - ${h}} = \\frac{${b}}{x - ${k}}`;
    const steps = [
      { text: `Cross-multiply (for $x \\neq ${h}, ${k}$): $${a}(x - ${k}) = ${b}(x - ${h})$.`, latex: `${a}x - ${a * k} = ${b}x - ${b * h}` },
      { text: `Solve for $x$ and verify neither denominator is $0$.`, latex: `x = ${xVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: xVal, label: String(xVal), latex: String(xVal) },
        [
          { value: -xVal || xVal + 2, label: String(-xVal || xVal + 2), latex: String(-xVal || xVal + 2) },
          { value: h, label: String(h), latex: String(h), misconceptionTag: "extraneous_root_unchecked" },
          { value: k, label: String(k), latex: String(k), misconceptionTag: "extraneous_root_unchecked" }
        ]
      );
      return finalizeProblem("U3.S4", seed, surface, {
        mode: "choice",
        variant: "rational",
        promptText: "What is the solution to the given equation?",
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U3.S4", seed, surface, {
      mode: "keypad",
      variant: "rational",
      promptText: "What is the solution to the given equation?",
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(xVal), latex: String(xVal) },
      steps
    });
  };

  // ---- U3.S5: Literal Equations ("Isolate a Variable in Terms of Others") ----
  GENERATORS["U3.S5"] = function (rng, seed, surface) {
    const type = rng.int(0, 1);
    if (type === 0) {
      // Double-appearance factoring: p*a - q*b = r*a*c + s => a(p - rc) = qb + s => a = (qb + s)/(p - rc)
      const p = rng.int(3, 9);
      const q = rng.int(2, 7);
      const r = rng.int(2, 6);
      const eqLatex = `${p}a - ${q}b = ${r}ac + 12`;
      const ansL = `a = \\frac{${q}b + 12}{${p} - ${r}c}`;
      const choices = makeVerbalChoices([
        { label: `$${ansL}$`, latex: ansL, isCorrect: true },
        { label: `$a = \\frac{${q}b + 12}{${p} + ${r}c}$`, latex: `a = \\frac{${q}b + 12}{${p} + ${r}c}`, isCorrect: false },
        { label: `$a = \\frac{12 - ${q}b}{${p} - ${r}c}$`, latex: `a = \\frac{12 - ${q}b}{${p} - ${r}c}`, isCorrect: false },
        { label: `$a = \\frac{${p} - ${r}c}{${q}b + 12}$`, latex: `a = \\frac{${p} - ${r}c}{${q}b + 12}`, isCorrect: false }
      ]);
      return finalizeProblem("U3.S5", seed, surface, {
        mode: "choice",
        promptText: "The given equation relates the positive numbers $a$, $b$, and $c$ (with $p \\neq rc$). Which equation correctly expresses $a$ in terms of $b$ and $c$?",
        promptLatex: eqLatex,
        choices,
        steps: [
          { text: "Collect all $a$-terms on one side and factor out $a$ (Hack H15: faster by hand than Desmos).", latex: `a(${p} - ${r}c) = ${q}b + 12` },
          { text: `Divide both sides by $(${p} - ${r}c)$.`, latex: ansL }
        ]
      });
    }
    // Rational literal: w = k / (a + b) => a = k/w - b
    const k = rng.int(3, 12);
    const eqLatex = `w = \\frac{${k}}{a + b}`;
    const ansL = `a = \\frac{${k}}{w} - b`;
    const choices = makeVerbalChoices([
      { label: `$${ansL}$`, latex: ansL, isCorrect: true },
      { label: `$a = \\frac{${k}}{w} + b$`, latex: `a = \\frac{${k}}{w} + b`, isCorrect: false },
      { label: `$a = ${k}w - b$`, latex: `a = ${k}w - b`, isCorrect: false },
      { label: `$a = \\frac{w}{${k}} - b$`, latex: `a = \\frac{w}{${k}} - b`, isCorrect: false }
    ]);
    return finalizeProblem("U3.S5", seed, surface, {
      mode: "choice",
      promptText: "The given equation relates the positive numbers $a$, $b$, and $w$. Which equation correctly expresses $a$ in terms of $b$ and $w$?",
      promptLatex: eqLatex,
      choices,
      steps: [
        { text: "Multiply both sides by $(a + b)$ and divide by $w$, then subtract $b$.", latex: ansL }
      ]
    });
  };

  // ---- U3.S6: Polynomial Factors, Zeros & Remainder Theorem (p(c) = 0) ----
  GENERATORS["U3.S6"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Find constant k given (x - r) is a factor of p(x) = x^2 + bx + k (or cubic)
      const r = rng.nonZeroInt(-5, 6);
      const b = rng.nonZeroInt(-6, 6);
      const kVal = -(r * r + b * r);
      const eqLatex = `p(x) = x^2 ${signedTerm(b, "x", false)} + k`;
      const factorLatex = r > 0 ? `(x - ${r})` : `(x + ${Math.abs(r)})`;
      const steps = [
        { text: `By the Factor Theorem, $${factorLatex}$ is a factor if and only if $p(${r}) = 0$.`, latex: `(${r})^2 + (${b})(${r}) + k = 0` },
        { text: `Solve for $k$ (Desmos Hack H3/H6: type \`(${r})^2 + (${b})(${r}) + k ~ 0\`).`, latex: `k = ${kVal}` }
      ];
      if (useMcq && surface !== "mobile") {
        const trapSign = -((-r) * (-r) + b * (-r));
        const choices = makeBalancedNumericChoices(rng,
          { value: kVal, label: String(kVal), latex: String(kVal) },
          [
            { value: trapSign, label: String(trapSign), latex: String(trapSign), misconceptionTag: "factor_root_sign_flip" },
            { value: -kVal || kVal + 2, label: String(-kVal || kVal + 2), latex: String(-kVal || kVal + 2) },
            { value: r, label: String(r), latex: String(r) }
          ]
        );
        return finalizeProblem("U3.S6", seed, surface, {
          mode: "choice",
          promptText: `In the polynomial function $p$ defined above, $k$ is a constant. If $${factorLatex}$ is a factor of $p(x)$, what is the value of $k$?`,
          promptLatex: eqLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U3.S6", seed, surface, {
        mode: "keypad",
        promptText: `In the polynomial function $p$ defined above, $k$ is a constant. If $${factorLatex}$ is a factor of $p(x)$, what is the value of $k$?`,
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(kVal), latex: String(kVal) },
        misconceptions: [{ value: String(-((-r) * (-r) + b * (-r))), tag: "factor_root_sign_flip", feedback: `A factor of ${factorLatex} corresponds to x = ${r} (flip the sign!).` }],
        steps
      });
    }
    // Remainder Theorem: remainder when p(x) is divided by (x - c) is p(c)
    const a = rng.int(1, 3);
    const b = rng.nonZeroInt(-4, 4);
    const d = rng.nonZeroInt(-7, 7);
    const c = rng.nonZeroInt(-3, 3);
    const rem = a * c * c + b * c + d;
    const eqLatex = `p(x) = ${fmtQuadLatex(a, b, d)}`;
    const divLatex = c > 0 ? `(x - ${c})` : `(x + ${Math.abs(c)})`;
    const steps = [
      { text: `By the Remainder Theorem, the remainder upon division by $${divLatex}$ is $p(${c})$.`, latex: `p(${c}) = ${a}(${c})^2 ${signedTerm(b, `(${c})`, false)} ${signedTerm(d, "", false)} = ${rem}` }
    ];
    if (useMcq && surface !== "mobile") {
      const trapSign = a * (-c) * (-c) + b * (-c) + d;
      const choices = makeBalancedNumericChoices(rng,
        { value: rem, label: String(rem), latex: String(rem) },
        [
          { value: trapSign, label: String(trapSign), latex: String(trapSign), misconceptionTag: "factor_root_sign_flip" },
          { value: d, label: String(d), latex: String(d) },
          { value: rem + 4, label: String(rem + 4), latex: String(rem + 4) }
        ]
      );
      return finalizeProblem("U3.S6", seed, surface, {
        mode: "choice",
        promptText: `What is the remainder when the polynomial $p(x)$ is divided by $${divLatex}$?`,
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U3.S6", seed, surface, {
      mode: "keypad",
      promptText: `What is the remainder when the polynomial $p(x)$ is divided by $${divLatex}$?`,
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(rem), latex: String(rem) },
      steps
    });
  };

  // =========================================================================
  // 7. SKILL GENERATORS — UNITS 4–6 (18 SKILLS: U4.S1 – U6.S5)
  // =========================================================================

  // ---- U4.S1: Solving Quadratics (Factoring, Formula & Desmos Zeros/Tilde) ----
  GENERATORS["U4.S1"] = function (rng, seed, surface, opts) {
    const rPos = rng.int(2, 9);
    const rNeg = -rng.int(1, 7);
    const a = rng.pick([1, 1, 2]);
    // a(x - rPos)(x - rNeg) = a*x^2 - a(rPos + rNeg)x + a*rPos*rNeg = 0
    const b = -a * (rPos + rNeg);
    const c = a * rPos * rNeg;
    const shift = rng.next() < 0.6 ? rng.nonZeroInt(-8, 8) : 0; // >=50% non-zero RHS
    const lhsC = c + shift;
    const eqLatex = `${fmtQuadLatex(a, b, lhsC)} = ${shift}`;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: shift !== 0 ? `Move all terms to one side so the equation equals $0$: $${fmtQuadLatex(a, b, c)} = 0$.` : "Factor the quadratic expression.", latex: `${a === 1 ? "" : a}(x - ${rPos})(x + ${Math.abs(rNeg)}) = 0` },
      { text: `The roots are $x = ${rPos}$ and $x = ${rNeg}$; the positive solution is $x = ${rPos}$. Desmos Hack H1/H6: graph $y = \\text{LHS}$ and $y = ${shift}$ or run \`LHS(x1) ~ ${shift} {x1 > 0}\`.`, latex: `x = ${rPos}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: rPos, label: String(rPos), latex: String(rPos) },
        [
          { value: Math.abs(rNeg), label: String(Math.abs(rNeg)), latex: String(Math.abs(rNeg)) },
          { value: rPos + Math.abs(rNeg), label: String(rPos + Math.abs(rNeg)), latex: String(rPos + Math.abs(rNeg)) },
          { value: rPos + 2, label: String(rPos + 2), latex: String(rPos + 2) }
        ]
      );
      return finalizeProblem("U4.S1", seed, surface, {
        mode: "choice",
        refresherId: "REF.QUAD_TOOLKIT",
        promptText: "What is the positive solution to the given equation?",
        promptLatex: eqLatex,
        choices,
        stepCheckVarValue: rPos,
        steps
      });
    }
    return finalizeProblem("U4.S1", seed, surface, {
      mode: "keypad",
      refresherId: "REF.QUAD_TOOLKIT",
      promptText: "What is the positive solution to the given equation?",
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(rPos), latex: String(rPos) },
      stepCheckVarValue: rPos,
      steps
    });
  };

  // ---- U4.S2: Quadratic Forms (Standard, Vertex, Factored) & Reading Constants ----
  GENERATORS["U4.S2"] = function (rng, seed, surface) {
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.nonZeroInt(-12, 12);
    const a = rng.pick([1, 2]);
    // a(x - h)^2 + k = a x^2 - 2ah x + (ah^2 + k)
    const b = -2 * a * h;
    const c = a * h * h + k;
    const stdL = `f(x) = ${fmtQuadLatex(a, b, c)}`;
    const vtxL = `f(x) = ${a === 1 ? "" : a}(x ${h >= 0 ? "-" : "+"} ${Math.abs(h)})^2 ${k >= 0 ? "+" : "-"} ${Math.abs(k)}`;
    const trapSign = `f(x) = ${a === 1 ? "" : a}(x ${h >= 0 ? "+" : "-"} ${Math.abs(h)})^2 ${k >= 0 ? "+" : "-"} ${Math.abs(k)}`;
    const kBad1 = c === k ? k + 4 : c;
    const kBad2 = (kBad1 === -k) ? k - 3 : -k;
    const trapK = `f(x) = ${a === 1 ? "" : a}(x ${h >= 0 ? "-" : "+"} ${Math.abs(h)})^2 ${kBad1 >= 0 ? "+" : "-"} ${Math.abs(kBad1)}`;
    const trapC = `f(x) = ${a === 1 ? "" : a}(x ${h >= 0 ? "+" : "-"} ${Math.abs(h)})^2 ${kBad2 >= 0 ? "+" : "-"} ${Math.abs(kBad2)}`;
    const choices = makeVerbalChoices([
      { label: `$${vtxL}$`, latex: vtxL, isCorrect: true },
      { label: `$${trapSign}$`, latex: trapSign, isCorrect: false, misconceptionTag: "vertex_h_sign_flip" },
      { label: `$${trapK}$`, latex: trapK, isCorrect: false },
      { label: `$${trapC}$`, latex: trapC, isCorrect: false }
    ]);
    return finalizeProblem("U4.S2", seed, surface, {
      mode: "choice",
      refresherId: "REF.QUAD_TOOLKIT",
      promptText: "Which of the following equivalent forms of the given function $f$ displays the minimum value of $f$ as a constant or coefficient?",
      promptLatex: stdL,
      choices,
      steps: [
        { text: `Vertex form $a(x - h)^2 + k$ displays the minimum value $k$ directly. Compute $h = -b/(2a) = ${h}$ and $k = f(${h}) = ${k}$.`, latex: vtxL },
        { text: "Desmos Hack H1/H4: graph $f(x)$, click the gray vertex dot $(h, k)$, and confirm curve overlap.", latex: `(${h}, ${k})` }
      ]
    });
  };

  // ---- U4.S3: Vieta's Formulas (Sum -b/a, Product c/a) & Vertex Symmetry ----
  GENERATORS["U4.S3"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Vieta sum of solutions = -b/a
      const a = rng.pick([2, 3, 4, 5]);
      const sumVal = rng.nonZeroInt(-7, 8);
      const b = -a * sumVal;
      const c = rng.nonZeroInt(-9, -1); // ensures b^2 - 4ac > 0 since a > 0, c < 0
      const eqLatex = `${fmtQuadLatex(a, b, c)} = 0`;
      const steps = [
        { text: "Hack H15 (Put Desmos Down): by Vieta's formula, the sum of the solutions of $ax^2 + bx + c = 0$ is $-b/a$.", latex: `-\\frac{${b}}{${a}} = ${sumVal}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: sumVal, label: String(sumVal), latex: String(sumVal) },
          [
            { value: -sumVal, label: String(-sumVal), latex: String(-sumVal), misconceptionTag: "vieta_missing_negative" },
            { value: -b, label: String(-b), latex: String(-b), misconceptionTag: "vieta_forgot_divide_a" },
            { value: c, label: String(c), latex: String(c) }
          ]
        );
        return finalizeProblem("U4.S3", seed, surface, {
          mode: "choice",
          refresherId: "REF.QUAD_TOOLKIT",
          promptText: "What is the sum of the solutions to the given equation?",
          promptLatex: eqLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U4.S3", seed, surface, {
        mode: "keypad",
        refresherId: "REF.QUAD_TOOLKIT",
        promptText: "What is the sum of the solutions to the given equation?",
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(sumVal), latex: String(sumVal) },
        misconceptions: [
          { value: String(-sumVal), tag: "vieta_missing_negative", feedback: "The sum of the solutions is -b/a — do not drop the negative sign!" },
          { value: String(-b), tag: "vieta_forgot_divide_a", feedback: "Remember to divide -b by the leading coefficient a." }
        ],
        steps
      });
    }
    // Vertex symmetry from two equal-height points (x1, k) and (x2, k)
    const h = rng.int(-5, 9);
    const d = rng.int(2, 7);
    const x1 = h - d;
    const x2 = h + d;
    const yk = rng.int(3, 18);
    const pText = `In the $xy$-plane, the graph of a quadratic function $f$ passes through the points $(${x1}, ${yk})$ and $(${x2}, ${yk})$. What is the $x$-coordinate of the vertex of the graph of $f$?`;
    const steps = [
      { text: "Points with the same $y$-value are symmetric across the axis of symmetry, so the vertex $x$-coordinate is their midpoint.", latex: `h = \\frac{${x1} + ${x2}}{2} = ${h}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: h, label: String(h), latex: String(h) },
        [
          { value: x1 + x2, label: String(x1 + x2), latex: String(x1 + x2) },
          { value: d, label: String(d), latex: String(d) },
          { value: h + 2, label: String(h + 2), latex: String(h + 2) }
        ]
      );
      return finalizeProblem("U4.S3", seed, surface, { mode: "choice", promptText: pText, choices, steps });
    }
    return finalizeProblem("U4.S3", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(h), latex: String(h) },
      steps
    });
  };

  // ---- U4.S4: The Discriminant (b^2 - 4ac) & Constant k Solution Counts ----
  GENERATORS["U4.S4"] = function (rng, seed, surface, opts) {
    // ax^2 + bx + c = 0 has exactly one real solution => c = b^2 / (4a)
    const a = rng.pick([1, 2, 3, 4]);
    const m = rng.int(2, 6);
    const b = 2 * a * m * (rng.next() < 0.5 ? -1 : 1);
    const cVal = a * m * m; // b^2 - 4ac = 4a^2 m^2 - 4a(a m^2) = 0
    const eqLatex = `${a === 1 ? "" : a}x^2 ${signedTerm(b, "x", false)} + c = 0`;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: "For exactly one real solution, set the discriminant $b^2 - 4ac = 0$.", latex: `(${b})^2 - 4(${a})(c) = 0` },
      { text: `Solve for $c$ (Desmos Hack H10: graph $y = ${a === 1 ? "" : a}x^2 ${signedTerm(b, "x", false)} + c$ with slider $c$ until the vertex sits on the $x$-axis).`, latex: `c = \\frac{${b * b}}{${4 * a}} = ${cVal}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: cVal, label: String(cVal), latex: String(cVal) },
        [
          { value: m * m, label: String(m * m), latex: String(m * m), misconceptionTag: "discriminant_sign_or_4a_drop" },
          { value: 4 * cVal, label: String(4 * cVal), latex: String(4 * cVal), misconceptionTag: "discriminant_sign_or_4a_drop" },
          { value: -cVal, label: String(-cVal), latex: String(-cVal), misconceptionTag: "discriminant_sign_or_4a_drop" }
        ]
      );
      return finalizeProblem("U4.S4", seed, surface, {
        mode: "choice",
        refresherId: "REF.QUAD_TOOLKIT",
        promptText: "In the given equation, $c$ is a constant. The equation has exactly one real solution. What is the value of $c$?",
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U4.S4", seed, surface, {
      mode: "keypad",
      refresherId: "REF.QUAD_TOOLKIT",
      promptText: "In the given equation, $c$ is a constant. The equation has exactly one real solution. What is the value of $c$?",
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(cVal), latex: String(cVal) },
      misconceptions: [
        { value: String(-cVal), tag: "discriminant_sign_or_4a_drop", feedback: "Check the sign in b^2 - 4ac = 0." }
      ],
      steps
    });
  };

  // ---- U4.S5: Nonlinear Systems (Line-Parabola Intersections & Tangency) ----
  GENERATORS["U4.S5"] = function (rng, seed, surface, opts) {
    const isTangency = rng.next() < 0.5;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (isTangency) {
      // y = x^2 + bx + c and y = mx + k intersect at exactly one point => (b-m)^2 - 4(c-k) = 0
      const b = rng.int(-4, 4);
      const m = b + rng.pick([-4, -2, 2, 4]);
      const c = rng.int(1, 8);
      const diff = b - m;
      const kVal = c - (diff * diff) / 4;
      const sysLatex = `\\begin{cases} y = ${fmtQuadLatex(1, b, c)} \\\\ y = ${fmtLinearLatex(m, 0)} + k \\end{cases}`;
      const steps = [
        { text: `Set equal: $x^2 ${signedTerm(diff, "x", false)} + (${c} - k) = 0$. For tangency (exactly 1 intersection), set $\\Delta = 0$.`, latex: `(${diff})^2 - 4(${c} - k) = 0 \\implies k = ${kVal}` },
        { text: "Desmos Hack H10: graph both equations with slider $k$ and sweep until the line kisses the parabola at 1 gray dot.", latex: `k = ${kVal}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: kVal, label: String(kVal), latex: String(kVal) },
          [
            { value: c + (diff * diff) / 4, label: String(c + (diff * diff) / 4), latex: String(c + (diff * diff) / 4), misconceptionTag: "discriminant_sign_or_4a_drop" },
            { value: c, label: String(c), latex: String(c) },
            { value: kVal - 3, label: String(kVal - 3), latex: String(kVal - 3) }
          ]
        );
        return finalizeProblem("U4.S5", seed, surface, {
          mode: "choice",
          promptText: "In the given system of equations, $k$ is a constant. The graphs of the equations in the $xy$-plane intersect at exactly one point. What is the value of $k$?",
          promptLatex: sysLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U4.S5", seed, surface, {
        mode: "keypad",
        promptText: "In the given system of equations, $k$ is a constant. The graphs of the equations in the $xy$-plane intersect at exactly one point. What is the value of $k$?",
        promptLatex: sysLatex,
        answer: { type: "SATGridVal", canonical: String(kVal), latex: String(kVal) },
        steps
      });
    }
    // Two-intersection system: y = x^2 + c and y = mx + b with integer roots r1 > r2 > 0
    const r2 = rng.int(1, 3);
    const r1 = r2 + rng.int(2, 4);
    // x^2 - (r1+r2)x + r1*r2 = 0 => y = x^2 + r1*r2 and y = (r1+r2)x
    const m = r1 + r2;
    const c = r1 * r2;
    const y1 = m * r1;
    const sysLatex = `\\begin{cases} y = x^2 + ${c} \\\\ y = ${m}x \\end{cases}`;
    const steps = [
      { text: `Substitute $y = ${m}x$: $x^2 - ${m}x + ${c} = (x - ${r1})(x - ${r2}) = 0$.`, latex: `x = ${r2}\\text{ or }x = ${r1}` },
      { text: `The greatest $y$-coordinate occurs at $x = ${r1}$: $y = ${m}(${r1}) = ${y1}$. Desmos Hack H2: graph both and click the upper gray intersection dot.`, latex: `y = ${y1}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: y1, label: String(y1), latex: String(y1) },
        [
          { value: r1, label: String(r1), latex: String(r1), misconceptionTag: "wrong_coordinate_reported" },
          { value: m * r2, label: String(m * r2), latex: String(m * r2) },
          { value: y1 + m, label: String(y1 + m), latex: String(y1 + m) }
        ]
      );
      return finalizeProblem("U4.S5", seed, surface, {
        mode: "choice",
        promptText: "The given system of equations has two solutions $(x_1, y_1)$ and $(x_2, y_2)$. What is the greater possible value of $y$?",
        promptLatex: sysLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U4.S5", seed, surface, {
      mode: "keypad",
      promptText: "The given system of equations has two solutions $(x_1, y_1)$ and $(x_2, y_2)$. What is the greater possible value of $y$?",
      promptLatex: sysLatex,
      answer: { type: "SATGridVal", canonical: String(y1), latex: String(y1) },
      misconceptions: [{ value: String(r1), tag: "wrong_coordinate_reported", feedback: "You entered the x-coordinate instead of the y-coordinate!" }],
      steps
    });
  };

  // ---- U4.S6: Desmos Quadratic Regression & Bracket Conditions from Tables ----
  GENERATORS["U4.S6"] = function (rng, seed, surface) {
    const a = rng.pick([1, 2, -1]);
    const b = rng.nonZeroInt(-4, 4);
    const c = rng.int(-3, 5);
    const f = (x) => a * x * x + b * x + c;
    const pts = [[0, f(0)], [1, f(1)], [2, f(2)]];
    const targetX = rng.pick([3, 4]);
    const ans = f(targetX);
    const tableStr = `$(0, ${pts[0][1]})$, $(1, ${pts[1][1]})$, and $(2, ${pts[2][1]})$`;
    const choices = makeBalancedNumericChoices(rng,
      { value: ans, label: String(ans), latex: String(ans) },
      [
        { value: f(2) + (f(2) - f(1)), label: String(f(2) + (f(2) - f(1))), latex: String(f(2) + (f(2) - f(1))) },
        { value: ans + 2 * a, label: String(ans + 2 * a), latex: String(ans + 2 * a) },
        { value: a + b + c, label: String(a + b + c), latex: String(a + b + c) }
      ]
    );
    return finalizeProblem("U4.S6", seed, surface, {
      mode: "choice",
      promptText: `For the quadratic function $f(x) = ax^2 + bx + c$, the graph of $y = f(x)$ in the $xy$-plane passes through ${tableStr}. What is the value of $f(${targetX})$?`,
      svgData: { type: "table", headers: ["x", "f(x)"], rows: pts.map(([x, y]) => [String(x), String(y)]) },
      choices,
      steps: [
        { text: "Desmos Hack H5: press `Ctrl+Alt+T`, enter `(0, f(0)), (1, f(1)), (2, f(2))`, run `y1 ~ a*x1^2 + b*x1 + c`, and evaluate `a*(" + targetX + ")^2 + b*(" + targetX + ") + c`.", latex: `f(x) = ${fmtQuadLatex(a, b, c)}` },
        { text: `Substitute $x = ${targetX}$ (or use constant second differences $2a = ${2 * a}$).`, latex: `f(${targetX}) = ${ans}` }
      ]
    });
  };

  // ---- U4.S7: Quadratic Strategy Selector (WWC Rec. 3 Strategy Skill) ----
  GENERATORS["U4.S7"] = function (rng, seed, surface) {
    const va = rng.int(3, 6), vSum = rng.int(4, 9), vc = rng.int(7, 17);
    const da = rng.int(2, 4), dh = rng.int(3, 5);
    const db = 2 * da * dh;
    const kBound = da * dh * dh;
    const items = [
      {
        promptText: `The equation $${va}x^2 - ${va * vSum}x + ${vc} = 0$ has two real solutions, and the prompt asks for the sum of the solutions. Which strategy is fastest?`,
        correct: `Use Vieta's formula $-b/a = ${va * vSum}/${va} = ${vSum}$ by hand in 3 seconds.`,
        wrongs: [
          { label: "Apply the quadratic formula to approximate both decimal roots and add them.", tag: null },
          { label: "Complete the square to rewrite the entire quadratic expression in vertex form.", tag: null },
          { label: "Enter three arbitrary points into a Desmos table and run quadratic regression.", tag: null }
        ],
        step: "Vieta's sum ($-b/a$) and product ($c/a$) beat every other method on sum/product prompts."
      },
      {
        promptText: `A table gives three points $(-1, ${vc})$, $(2, 0)$, and $(4, ${vc + 5})$ on $f(x) = ax^2 + bx + c$ and asks for $a + b + c$. Which strategy is fastest?`,
        correct: "Enter the 3 points in a Desmos table, run `y1 ~ a*x1^2 + b*x1 + c`, then evaluate `a + b + c`.",
        wrongs: [
          { label: "Compute the discriminant $b^2 - 4ac$ directly using the three given $y$-values.", tag: null },
          { label: "Assume the function is linear and compute the slope between the first two points.", tag: null },
          { label: "Average the three $y$-coordinates and add the result to the $x$-intercept at $x = 2$.", tag: null }
        ],
        step: "Hack H5: 3-point quadratic regression gives exact $a, b, c$ in 10 seconds."
      },
      {
        promptText: `In $${da}x^2 - ${db}x + k = 0$, $k$ is a constant and the equation has NO real solutions. What strategy guarantees the least integer value of $k$?`,
        correct: `Set discriminant $b^2 - 4ac < 0 \\implies k > ${kBound}$, giving least integer $k = ${kBound + 1}$.`,
        wrongs: [
          { label: "Set Vieta's sum $-b/a = 0$ and solve the resulting linear equation for $k$.", tag: null },
          { label: "Substitute $k = 0$ into the quadratic and average the two $x$-intercepts.", tag: null },
          { label: "Define `x1 = [1...10]` and run a list-identity regression without checking signs.", tag: null }
        ],
        step: "Discriminant inequalities ($\\Delta < 0$ for 0 roots, $\\Delta = 0$ for 1 root, $\\Delta > 0$ for 2 roots) give exact threshold bounds."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U4.S7", seed, surface, {
      mode: "strategy",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U5.S1: Function Notation, Evaluation, Compositions & Graphs ----
  GENERATORS["U5.S1"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // CB classic: If f(kx) = ax + b for all x, what is f(k * t)?
      const k = rng.int(2, 5);
      const t = rng.int(2, 6);
      const a = rng.int(2, 5);
      const b = rng.nonZeroInt(-8, 8);
      const arg = k * t;
      const ans = a * t + b;
      const eqLatex = `f(${k}x) = ${fmtLinearLatex(a, b)}`;
      const steps = [
        { text: `Set the inside equal to $${arg}$: $${k}x = ${arg} \\implies x = ${t}$.`, latex: `x = ${t}` },
        { text: `Substitute $x = ${t}$ into the right side: $f(${arg}) = ${a}(${t}) ${b >= 0 ? "+" : "-"} ${Math.abs(b)} = ${ans}$.`, latex: `f(${arg}) = ${ans}` }
      ];
      if (useMcq && surface !== "mobile") {
        const trapDirect = a * arg + b;
        const choices = makeBalancedNumericChoices(rng,
          { value: ans, label: String(ans), latex: String(ans) },
          [
            { value: trapDirect, label: String(trapDirect), latex: String(trapDirect), misconceptionTag: "wrong_target_quantity" },
            { value: t, label: String(t), latex: String(t) },
            { value: ans + k, label: String(ans + k), latex: String(ans + k) }
          ]
        );
        return finalizeProblem("U5.S1", seed, surface, {
          mode: "choice",
          promptText: `For the function $f$ defined above for all values of $x$, what is the value of $f(${arg})$?`,
          promptLatex: eqLatex,
          choices,
          steps
        });
      }
      return finalizeProblem("U5.S1", seed, surface, {
        mode: "keypad",
        promptText: `For the function $f$ defined above for all values of $x$, what is the value of $f(${arg})$?`,
        promptLatex: eqLatex,
        answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
        steps
      });
    }
    // Composition f(g(c))
    const m = rng.int(2, 4), b1 = rng.nonZeroInt(-5, 5);
    const c = rng.int(1, 5);
    const gVal = m * c + b1;
    const ans = gVal * gVal - 2;
    const eqLatex = `f(x) = x^2 - 2,\\quad g(x) = ${fmtLinearLatex(m, b1)}`;
    const steps = [
      { text: `Evaluate inner function first: $g(${c}) = ${gVal}$. Desmos Hack H3: define $f(x)$ and $g(x)$, then type \`f(g(${c}))\`.`, latex: `f(${gVal}) = (${gVal})^2 - 2 = ${ans}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ans, label: String(ans), latex: String(ans) },
        [
          { value: m * (c * c - 2) + b1, label: String(m * (c * c - 2) + b1), latex: String(m * (c * c - 2) + b1) },
          { value: gVal, label: String(gVal), latex: String(gVal) },
          { value: ans + 4, label: String(ans + 4), latex: String(ans + 4) }
        ]
      );
      return finalizeProblem("U5.S1", seed, surface, {
        mode: "choice",
        promptText: `The functions $f$ and $g$ are defined above. What is the value of $f(g(${c}))$?`,
        promptLatex: eqLatex,
        choices,
        steps
      });
    }
    return finalizeProblem("U5.S1", seed, surface, {
      mode: "keypad",
      promptText: `The functions $f$ and $g$ are defined above. What is the value of $f(g(${c}))$?`,
      promptLatex: eqLatex,
      answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
      steps
    });
  };

  // ---- U5.S2: Function Translations & Reflections (f(x-h)+k, -f(x)) ----
  GENERATORS["U5.S2"] = function (rng, seed, surface) {
    const h = rng.int(2, 6);
    const k = rng.int(2, 7);
    const dirH = rng.next() < 0.5 ? "right" : "left";
    const dirV = rng.next() < 0.5 ? "up" : "down";
    const hSign = dirH === "right" ? "-" : "+";
    const wrongHSign = dirH === "right" ? "+" : "-";
    const vSign = dirV === "up" ? "+" : "-";
    const wrongVSign = dirV === "up" ? "-" : "+";
    const ansL = `g(x) = f(x ${hSign} ${h}) ${vSign} ${k}`;
    const choices = makeVerbalChoices([
      { label: `$${ansL}$`, latex: ansL, isCorrect: true },
      { label: `$g(x) = f(x ${wrongHSign} ${h}) ${vSign} ${k}$`, latex: `g(x) = f(x ${wrongHSign} ${h}) ${vSign} ${k}`, isCorrect: false, misconceptionTag: "horiz_shift_direction_flip" },
      { label: `$g(x) = f(x ${hSign} ${h}) ${wrongVSign} ${k}$`, latex: `g(x) = f(x ${hSign} ${h}) ${wrongVSign} ${k}`, isCorrect: false },
      { label: `$g(x) = f(x ${wrongHSign} ${h}) ${wrongVSign} ${k}$`, latex: `g(x) = f(x ${wrongHSign} ${h}) ${wrongVSign} ${k}`, isCorrect: false, misconceptionTag: "horiz_shift_direction_flip" }
    ]);
    return finalizeProblem("U5.S2", seed, surface, {
      mode: "choice",
      promptText: `In the $xy$-plane, the graph of $y = g(x)$ is obtained by translating the graph of $y = f(x)$ $${h}$ units to the ${dirH} and $${k}$ units ${dirV}. Which equation defines $g$ in terms of $f$?`,
      choices,
      steps: [
        { text: `Horizontal shifts inside $f(\\cdot)$ act opposite to intuition ($x - h$ moves right, $x + h$ moves left); vertical shifts outside act directly ($+k$ up, $-k$ down).`, latex: ansL }
      ]
    });
  };

  // ---- U5.S3: Exponential Growth & Decay Models vs. Linear Change (hasWordScaffold) ----
  GENERATORS["U5.S3"] = function (rng, seed, surface) {
    const isDecay = rng.next() < 0.55;
    const init = rng.pick([120, 250, 400, 650, 800]);
    const pct = rng.pick([4, 6, 8, 12, 15, 20]);
    const base = isDecay ? fmtNum(1 - pct / 100) : fmtNum(1 + pct / 100);
    const wrongBase = isDecay ? fmtNum(pct / 100) : fmtNum(pct / 100);
    const ansL = `P(t) = ${init}(${base})^t`;
    const choices = makeVerbalChoices([
      { label: `$${ansL}$`, latex: ansL, isCorrect: true },
      { label: `$P(t) = ${init}(${wrongBase})^t$`, latex: `P(t) = ${init}(${wrongBase})^t`, isCorrect: false, misconceptionTag: "growth_factor_vs_rate" },
      { label: `$P(t) = ${init} ${isDecay ? "-" : "+"} ${pct}t$`, latex: `P(t) = ${init} ${isDecay ? "-" : "+"} ${pct}t`, isCorrect: false },
      { label: `$P(t) = ${base}(${init})^t$`, latex: `P(t) = ${base}(${init})^t`, isCorrect: false }
    ]);
    return finalizeProblem("U5.S3", seed, surface, {
      mode: "choice",
      refresherId: "REF.WORD_TRANSLATE",
      promptText: `A wildlife sanctuary starts with $${init}$ tagged birds in a conservation zone. Each year, the population ${isDecay ? "decreases" : "increases"} by $${pct}\\%$ of the previous year's population. Which function $P$ models the estimated population $t$ years after the count began?`,
      choices,
      wordScaffold: {
        targetPrompt: "Target: exponential model $P(t) = a(b)^t$.",
        targetQuantity: "Population model $P(t)$",
        targetUnits: "birds",
        cluePhrases: [
          { role: "Start / Fixed (b)", text: `starts with ${init} tagged birds`, mathPiece: `a = ${init}` },
          { role: "Multiplier", text: `${isDecay ? "decreases" : "increases"} by ${pct}% each year`, mathPiece: `b = 1 ${isDecay ? "-" : "+"} ${fmtNum(pct / 100)} = ${base}` }
        ],
        concreteCheck: {
          prompt: `Test $t = 1$: what is the population after 1 year?`,
          answer: `$${init} \\times ${base} = ${fmtNum(init * Number(base))}$ birds.`
        },
        translationSteps: [
          { english: "Constant percent change -> exponential base $1 \\pm r$", mathLatex: `b = ${base}` },
          { english: "Combine initial value and base", mathLatex: ansL }
        ],
        modelLatex: ansL,
        sanityQuestion: `Why is $(${wrongBase})^t$ wrong?`,
        sanityAnswer: `${wrongBase} is the rate $r$, not the retention/growth factor $1 \\pm r = ${base}$.`
      },
      steps: [
        { text: `A constant percent change is exponential with base $1 ${isDecay ? "-" : "+"} ${fmtNum(pct / 100)} = ${base}$.`, latex: ansL }
      ]
    });
  };

  // ---- U5.S4: Rewriting Exponential Time Periods (t/n, kt) & Equivalent Rates ----
  GENERATORS["U5.S4"] = function (rng, seed, surface) {
    // P(t) = a * (b^2)^(t/2) = a * b^t => 1-year growth rate = (b - 1)*100%
    const pairs = [
      [1.21, 1.10, 10, 21],
      [1.44, 1.20, 20, 44],
      [1.69, 1.30, 30, 69],
      [0.64, 0.80, 20, 36],
      [0.81, 0.90, 10, 19]
    ];
    const [bSq, bOne, rOne, rTwo] = rng.pick(pairs);
    const isInc = bSq > 1;
    const init = rng.pick([200, 350, 500, 750]);
    const eqLatex = `M(t) = ${init}(${bSq})^{\\frac{t}{2}}`;
    const choices = makeBalancedNumericChoices(rng,
      { value: rOne, label: String(rOne), latex: String(rOne) },
      [
        { value: rTwo, label: String(rTwo), latex: String(rTwo), misconceptionTag: "exp_period_mult_vs_div" },
        { value: rTwo / 2, label: fmtNum(rTwo / 2), latex: fmtNum(rTwo / 2), misconceptionTag: "exp_period_mult_vs_div" },
        { value: Math.round(bOne * 100), label: String(Math.round(bOne * 100)), latex: String(Math.round(bOne * 100)), misconceptionTag: "growth_factor_vs_rate" }
      ]
    );
    return finalizeProblem("U5.S4", seed, surface, {
      mode: "choice",
      promptText: `The function $M$ models a quantity $t$ years after a study began. According to the model, the quantity ${isInc ? "increases" : "decreases"} by $r\\%$ each year. What is the value of $r$?`,
      promptLatex: eqLatex,
      choices,
      steps: [
        { text: `Rewrite $(${bSq})^{t/2} = ((${bSq})^{1/2})^t = (${bOne})^t$.`, latex: `M(t) = ${init}(${bOne})^t` },
        { text: `Read the 1-year percent change from base $${bOne}$: $r = ${rOne}\\%$. Desmos Hack H3: define $M(t)$ and compare $M(1)/M(0) = ${bOne}$.`, latex: `r = ${rOne}` }
      ]
    });
  };

  // ---- U5.S5: Exponential Equations, Asymptotes & Desmos Regression (y1 ~ ab^x1 + c) ----
  GENERATORS["U5.S5"] = function (rng, seed, surface) {
    const a = rng.int(2, 7);
    const b = rng.pick([2, 3]);
    const c = rng.nonZeroInt(-8, 9);
    const yInt = a + c;
    const eqLatex = `f(x) = ${a}(${b})^x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;
    const choices = makeBalancedNumericChoices(rng,
      { value: yInt, label: String(yInt), latex: String(yInt) },
      [
        { value: a, label: String(a), latex: String(a), misconceptionTag: "exp_shifted_yintercept_trap" },
        { value: c, label: String(c), latex: String(c), misconceptionTag: "exp_shifted_yintercept_trap" },
        { value: a * b + c, label: String(a * b + c), latex: String(a * b + c) }
      ]
    );
    return finalizeProblem("U5.S5", seed, surface, {
      mode: "choice",
      promptText: "In the $xy$-plane, what is the $y$-coordinate of the $y$-intercept of the graph of the given function $f$?",
      promptLatex: eqLatex,
      choices,
      steps: [
        { text: "Plug in $x = 0$ (remember $b^0 = 1$, NOT $0$!).", latex: `f(0) = ${a}(${b})^0 ${c >= 0 ? "+" : "-"} ${Math.abs(c)} = ${a} ${c >= 0 ? "+" : "-"} ${Math.abs(c)} = ${yInt}` }
      ]
    });
  };

  // ---- U5.S6: Nonlinear Word Problems & Context Domain Constraints (hasWordScaffold) ----
  GENERATORS["U5.S6"] = function (rng, seed, surface) {
    // Projectile h(t) = -16(t - h)^2 + k => peak height k at t = h
    const hPeak = rng.int(2, 5);
    const kPeak = rng.pick([64, 100, 144, 196]);
    const eqLatex = `h(t) = -16(t - ${hPeak})^2 + ${kPeak}`;
    const askTime = rng.next() < 0.5;
    const ans = askTime ? hPeak : kPeak;
    const choices = makeBalancedNumericChoices(rng,
      { value: ans, label: String(ans), latex: String(ans) },
      [
        { value: askTime ? kPeak : hPeak, label: String(askTime ? kPeak : hPeak), latex: String(askTime ? kPeak : hPeak), misconceptionTag: "wrong_target_quantity" },
        { value: askTime ? 2 * hPeak : kPeak - 16, label: String(askTime ? 2 * hPeak : kPeak - 16), latex: String(askTime ? 2 * hPeak : kPeak - 16) },
        { value: askTime ? hPeak + 2 : kPeak + 16, label: String(askTime ? hPeak + 2 : kPeak + 16), latex: String(askTime ? hPeak + 2 : kPeak + 16) }
      ],
      { minVal: 1 }
    );
    return finalizeProblem("U5.S6", seed, surface, {
      mode: "choice",
      promptText: askTime
        ? "The function $h$ above models the height, in feet, of a weather drone $t$ seconds after launch (for $t \\ge 0$). How many seconds after launch does the drone reach its maximum height?"
        : "The function $h$ above models the height, in feet, of a weather drone $t$ seconds after launch (for $t \\ge 0$). What is the maximum height, in feet, reached by the drone?",
      promptLatex: eqLatex,
      choices,
      wordScaffold: {
        targetPrompt: askTime ? "Target: time $t$ (in seconds) of the vertex." : "Target: maximum height $h(t)$ (in feet) of the vertex.",
        targetQuantity: askTime ? "Time $t$ at peak" : "Maximum height $k$",
        targetUnits: askTime ? "seconds" : "feet",
        cluePhrases: [
          { role: "Start / Fixed (b)", text: `vertex form $-16(t - ${hPeak})^2 + ${kPeak}$`, mathPiece: `(${hPeak}, ${kPeak})` }
        ],
        translationSteps: [
          { english: "Read vertex $(h, k)$ directly from vertex form", mathLatex: `t = ${hPeak}\\text{ s},\\; h_{\\max} = ${kPeak}\\text{ ft}` }
        ],
        modelLatex: eqLatex,
        sanityQuestion: "Did you report the $t$-coordinate or the $h$-coordinate as requested?",
        sanityAnswer: askTime ? `Time is $t = ${hPeak}$ seconds.` : `Maximum height is $k = ${kPeak}$ feet.`
      },
      steps: [
        { text: `Vertex form $-16(t - ${hPeak})^2 + ${kPeak}$ has vertex $(${hPeak}, ${kPeak})$. Desmos Hack H10: graph with \`{t >= 0}\` and click the peak gray dot.`, latex: askTime ? `t = ${hPeak}` : `h_{\\max} = ${kPeak}` }
      ]
    });
  };

  // ---- U6.S1: Ratios, Proportions & Part-to-Part vs. Part-to-Whole (hasWordScaffold) ----
  GENERATORS["U6.S1"] = function (rng, seed, surface, opts) {
    const a = rng.int(2, 5);
    const b = boundedSample(() => {
      const n = rng.int(3, 7);
      return gcd(a, n) === 1 ? n : null;
    }, 3);
    const mult = rng.int(4, 12);
    const total = (a + b) * mult;
    const ans = a * mult;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `In a ceramic tile shipment, the ratio of cobalt tiles to ivory tiles is $${a}$ to $${b}$. If the shipment contains a total of $${total}$ tiles, how many cobalt tiles are in the shipment?`;
    const scaffold = {
      targetPrompt: "Target: number of cobalt tiles (a PART, given the WHOLE total).",
      targetQuantity: "Cobalt tiles",
      targetUnits: "tiles",
      cluePhrases: [
        { role: "Rate", text: `ratio ${a} to ${b} (part-to-part)`, mathPiece: `\\text{whole} = ${a} + ${b} = ${a + b}` },
        { role: "Constraint", text: `total of ${total} tiles`, mathPiece: `\\frac{${a}}{${a + b}} \\times ${total}` }
      ],
      translationSteps: [
        { english: "Convert part-to-part to part-to-whole fraction", mathLatex: `\\frac{${a}}{${a + b}}` },
        { english: `Multiply by total $${total}$`, mathLatex: `\\frac{${a}}{${a + b}} \\cdot ${total} = ${ans}` }
      ],
      modelLatex: `c = \\frac{${a}}{${a + b}}(${total}) = ${ans}`,
      sanityQuestion: "Did you divide by the sum of parts ($a+b$) rather than by $b$?",
      sanityAnswer: `Yes: total parts = $${a} + ${b} = ${a + b}$, giving $${ans}$ cobalt and $${b * mult}$ ivory tiles.`
    };
    const steps = [
      { text: `Total ratio parts = $${a} + ${b} = ${a + b}$. Each part equals $${total}/${a + b} = ${mult}$ tiles.`, latex: `\\text{Cobalt} = ${a} \\times ${mult} = ${ans}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ans, label: String(ans), latex: String(ans) },
        [
          { value: b * mult, label: String(b * mult), latex: String(b * mult), misconceptionTag: "wrong_target_quantity" },
          { value: Math.round((a / b) * total), label: String(Math.round((a / b) * total)), latex: String(Math.round((a / b) * total)), misconceptionTag: "part_to_part_vs_whole" },
          { value: ans + mult, label: String(ans + mult), latex: String(ans + mult) }
        ]
      );
      return finalizeProblem("U6.S1", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U6.S1", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
      misconceptions: [{ value: String(b * mult), tag: "wrong_target_quantity", feedback: "You found the ivory tile count instead of the cobalt tile count!" }],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U6.S2: Multi-Step Unit Conversions & Squared/Cubed Units (hasWordScaffold) ----
  GENERATORS["U6.S2"] = function (rng, seed, surface, opts) {
    const sqYards = rng.int(4, 15);
    const ans = sqYards * 9; // 1 yd = 3 ft => 1 yd^2 = 9 ft^2
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `A rectangular garden plot has an area of $${sqYards}$ square yards. What is the area of the garden plot, in square feet? (1 yard = 3 feet)`;
    const scaffold = {
      targetPrompt: "Target: area in SQUARE feet (2D unit conversion).",
      targetQuantity: "Area in square feet",
      targetUnits: "square feet",
      cluePhrases: [
        { role: "Unit Trap", text: "square yards to square feet (1 yd = 3 ft)", mathPiece: `1\\text{ yd}^2 = 3^2\\text{ ft}^2 = 9\\text{ ft}^2` }
      ],
      translationSteps: [
        { english: "Square the linear conversion factor", mathLatex: `3^2 = 9` },
        { english: `Multiply $${sqYards}$ by $9$`, mathLatex: `${sqYards} \\times 9 = ${ans}` }
      ],
      modelLatex: `${sqYards}\\text{ yd}^2 \\cdot \\frac{9\\text{ ft}^2}{1\\text{ yd}^2} = ${ans}\\text{ ft}^2`,
      sanityQuestion: "Did you square the conversion factor ($3^2 = 9$) instead of multiplying by $3$?",
      sanityAnswer: `Yes — area is 2D, so $1\\text{ yd}^2 = 9\\text{ ft}^2$.`
    };
    const steps = [
      { text: "Because area is two-dimensional, square the linear conversion factor: $1\\text{ yd}^2 = (3\\text{ ft})^2 = 9\\text{ ft}^2$.", latex: `${sqYards} \\times 9 = ${ans}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ans, label: String(ans), latex: String(ans) },
        [
          { value: sqYards * 3, label: String(sqYards * 3), latex: String(sqYards * 3), misconceptionTag: "unit_square_cube_forgot_power" },
          { value: sqYards * 27, label: String(sqYards * 27), latex: String(sqYards * 27) },
          { value: ans + 9, label: String(ans + 9), latex: String(ans + 9) }
        ]
      );
      return finalizeProblem("U6.S2", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U6.S2", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(ans), latex: String(ans) },
      misconceptions: [{ value: String(sqYards * 3), tag: "unit_square_cube_forgot_power", feedback: "You multiplied by 3 instead of 3^2 = 9 for square units!" }],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U6.S3: Percentages, Percent Change & Reverse Percentages (hasWordScaffold) ----
  GENERATORS["U6.S3"] = function (rng, seed, surface, opts) {
    const pct = rng.pick([15, 20, 25, 30, 40]);
    const orig = rng.pick([80, 100, 120, 160, 200, 240, 300]);
    const mult = (100 - pct) / 100;
    const sale = Math.round(orig * mult);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `During a clearance event, a scientific instrument was discounted by $${pct}\\%$ off its original price. The discounted price was ${sale} dollars (before tax). What was the original price of the instrument, in dollars?`;
    const scaffold = {
      targetPrompt: "Target: ORIGINAL price before the discount (reverse percent).",
      targetQuantity: "Original price $x$",
      targetUnits: "dollars",
      cluePhrases: [
        { role: "Multiplier", text: `discounted by ${pct}%`, mathPiece: `1 - ${fmtNum(pct / 100)} = ${fmtNum(mult)}` },
        { role: "Constraint", text: `discounted price was ${sale} dollars`, mathPiece: `${fmtNum(mult)}x = ${sale}` }
      ],
      translationSteps: [
        { english: `Discounted price is $${100 - pct}\\%$ of original`, mathLatex: `${fmtNum(mult)}x = ${sale}` },
        { english: `Divide by $${fmtNum(mult)}$ (NEVER multiply by $${fmtNum(1 + pct / 100)}$)`, mathLatex: `x = \\frac{${sale}}{${fmtNum(mult)}} = ${orig}` }
      ],
      modelLatex: `${fmtNum(mult)}x = ${sale} \\implies x = ${orig}`,
      sanityQuestion: `Check: is $${100 - pct}\\%$ of ${orig} equal to ${sale}?`,
      sanityAnswer: `Yes: $${fmtNum(mult)} \\times ${orig} = ${sale}$.`
    };
    const steps = [
      { text: `A $${pct}\\%$ discount leaves $${100 - pct}\\%$ of the original price: $${fmtNum(mult)}x = ${sale}$. Desmos Hack H13: type \`${100 - pct}% of x1 ~ ${sale}\`.`, latex: `x = \\frac{${sale}}{${fmtNum(mult)}} = ${orig}` }
    ];
    if (useMcq && surface !== "mobile") {
      const trapWrong = Math.round(sale * (1 + pct / 100));
      const choices = makeBalancedNumericChoices(rng,
        { value: orig, label: String(orig), latex: String(orig) },
        [
          { value: trapWrong, label: String(trapWrong), latex: String(trapWrong), misconceptionTag: "reverse_percent_multiply_trap" },
          { value: sale + pct, label: String(sale + pct), latex: String(sale + pct) },
          { value: orig + 20, label: String(orig + 20), latex: String(orig + 20) }
        ]
      );
      return finalizeProblem("U6.S3", seed, surface, { mode: "choice", refresherId: "REF.FRAC_PCT", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U6.S3", seed, surface, {
      mode: "keypad",
      refresherId: "REF.FRAC_PCT",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(orig), latex: String(orig) },
      misconceptions: [{ value: String(Math.round(sale * (1 + pct / 100))), tag: "reverse_percent_multiply_trap", feedback: "To reverse a discount, DIVIDE by (1 - r) — never multiply the sale price by (1 + r)!" }],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U6.S4: Successive Percent Changes & Multi-Variable Percent Chains (hasWordScaffold) ----
  GENERATORS["U6.S4"] = function (rng, seed, surface, opts) {
    // CB Hard Mod 2 classic: a is P1% of b, b is P2% less than c => a is p% of c
    const p1 = rng.pick([120, 140, 150, 160, 180, 220]);
    const p2 = rng.pick([20, 25, 40, 50]);
    const ansP = Math.round((p1 / 100) * (100 - p2));
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `The positive number $a$ is $${p1}\\%$ of the positive number $b$, and $b$ is $${p2}\\%$ less than the positive number $c$. If $a$ is $p\\%$ of $c$, what is the value of $p$?`;
    const scaffold = {
      targetPrompt: "Target: integer value $p$ (no % sign) such that $a = (p/100)c$.",
      targetQuantity: "Percent $p$",
      targetUnits: "percent value",
      cluePhrases: [
        { role: "Multiplier", text: `${p1}% of b`, mathPiece: `a = ${fmtNum(p1 / 100)}b` },
        { role: "Multiplier", text: `${p2}% less than c`, mathPiece: `b = ${fmtNum((100 - p2) / 100)}c` }
      ],
      concreteCheck: {
        prompt: "Anchor with $c = 100$: find $b$, then $a$.",
        answer: `$b = 100 - ${p2} = ${100 - p2}$, then $a = ${fmtNum(p1 / 100)}(${100 - p2}) = ${ansP}$, so $p = ${ansP}$.`
      },
      translationSteps: [
        { english: "Chain multipliers", mathLatex: `a = (${fmtNum(p1 / 100)})(${fmtNum((100 - p2) / 100)})c = ${fmtNum(ansP / 100)}c` }
      ],
      modelLatex: `p = ${ansP}`,
      sanityQuestion: "Did you multiply the multipliers rather than subtracting $p_1 - p_2$?",
      sanityAnswer: `Yes: $${fmtNum(p1 / 100)} \\times ${fmtNum((100 - p2) / 100)} = ${fmtNum(ansP / 100)} \\implies p = ${ansP}$.`
    };
    const steps = [
      { text: `Plug in $c = 100$: $b = ${100 - p2}$, so $a = ${fmtNum(p1 / 100)}(${100 - p2}) = ${ansP}$. Desmos Hack H13: type \`${p1}% of (${100 - p2})\`.`, latex: `p = ${ansP}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ansP, label: String(ansP), latex: String(ansP) },
        [
          { value: p1 - p2, label: String(p1 - p2), latex: String(p1 - p2), misconceptionTag: "successive_percent_add_trap" },
          { value: Math.round((p1 / 100) * p2), label: String(Math.round((p1 / 100) * p2)), latex: String(Math.round((p1 / 100) * p2)) },
          { value: ansP + 15, label: String(ansP + 15), latex: String(ansP + 15) }
        ]
      );
      return finalizeProblem("U6.S4", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U6.S4", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(ansP), latex: String(ansP) },
      misconceptions: [{ value: String(p1 - p2), tag: "successive_percent_add_trap", feedback: "Successive percent changes MULTIPLY — never add or subtract percentages!" }],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U6.S5: Density (D = m/V), Average Speed & Proportional Scaling (hasWordScaffold) ----
  GENERATORS["U6.S5"] = function (rng, seed, surface, opts) {
    const isDensity = rng.next() < 0.55;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (isDensity) {
      const d = rng.pick([2.5, 4, 5, 6, 7.5, 8]);
      const v = rng.pick([12, 16, 20, 24, 30, 40]);
      const m = Math.round(d * v);
      const pText = `A metal alloy sample has a density of $${d}$ grams per cubic centimeter and a volume of $${v}$ cubic centimeters. What is the mass, in grams, of the sample?`;
      const scaffold = {
        targetPrompt: "Target: mass $m$ in grams using $D = m / V$.",
        targetQuantity: "Mass $m$",
        targetUnits: "grams",
        cluePhrases: [
          { role: "Rate", text: `density ${d} g/cm^3`, mathPiece: `D = ${d}` },
          { role: "Constraint", text: `volume ${v} cm^3`, mathPiece: `V = ${v}` }
        ],
        translationSteps: [{ english: "Solve $D = m/V$ for $m$", mathLatex: `m = D \\cdot V = ${d}(${v}) = ${m}` }],
        modelLatex: `m = ${m}`,
        sanityQuestion: "Do the units cancel cleanly: $(\\text{g/cm}^3)(\\text{cm}^3) = \\text{g}$?",
        sanityAnswer: `Yes, $m = ${m}$ grams.`
      };
      const steps = [{ text: "Use $D = m/V \\implies m = D \\cdot V$.", latex: `m = ${d} \\times ${v} = ${m}` }];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: m, label: String(m), latex: String(m) },
          [
            { value: Number((v / d).toFixed(2)), label: fmtNum(v / d), latex: fmtNum(v / d) },
            { value: m + v, label: String(m + v), latex: String(m + v) },
            { value: Math.max(1, m - v), label: String(Math.max(1, m - v)), latex: String(Math.max(1, m - v)) }
          ]
        );
        return finalizeProblem("U6.S5", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
      }
      return finalizeProblem("U6.S5", seed, surface, {
        mode: "keypad",
        promptText: pText,
        answer: { type: "SATGridVal", canonical: String(m), latex: String(m) },
        wordScaffold: scaffold,
        steps
      });
    }
    // Harmonic average speed: total distance / total time
    const pairs = [[30, 60, 40, 120], [20, 60, 30, 60], [40, 60, 48, 120]];
    const [s1, s2, avg, leg] = rng.pick(pairs);
    const pText = `A delivery van travels $${leg}$ miles to a warehouse at a constant speed of $${s1}$ miles per hour and returns along the same $${leg}$-mile route at a constant speed of $${s2}$ miles per hour. What is the van's average speed, in miles per hour, for the entire round trip?`;
    const scaffold = {
      targetPrompt: "Target: average speed = Total Distance / Total Time (NEVER average the two speeds).",
      targetQuantity: "Average speed",
      targetUnits: "miles per hour",
      cluePhrases: [
        { role: "Rate", text: `outbound ${leg} mi at ${s1} mph`, mathPiece: `t_1 = ${leg / s1}\\text{ hr}` },
        { role: "Rate", text: `return ${leg} mi at ${s2} mph`, mathPiece: `t_2 = ${leg / s2}\\text{ hr}` }
      ],
      translationSteps: [{ english: "Total Distance / Total Time", mathLatex: `\\frac{${2 * leg}}{${leg / s1} + ${leg / s2}} = ${avg}` }],
      modelLatex: `\\bar{v} = ${avg}`,
      sanityQuestion: "Is the average speed closer to the slower speed?",
      sanityAnswer: `Yes: $${avg}$ mph is less than the arithmetic mean $${(s1 + s2) / 2}$ mph because more time is spent going slower.`
    };
    const steps = [{ text: `Compute total distance ($${2 * leg}$ mi) divided by total time ($${leg / s1} + ${leg / s2} = ${leg / s1 + leg / s2}$ hr).`, latex: `\\frac{${2 * leg}}{${leg / s1 + leg / s2}} = ${avg}` }];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: avg, label: String(avg), latex: String(avg) },
        [
          { value: (s1 + s2) / 2, label: String((s1 + s2) / 2), latex: String((s1 + s2) / 2) },
          { value: s1, label: String(s1), latex: String(s1) },
          { value: avg + 6, label: String(avg + 6), latex: String(avg + 6) }
        ]
      );
      return finalizeProblem("U6.S5", seed, surface, { mode: "choice", promptText: pText, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U6.S5", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: String(avg), latex: String(avg) },
      wordScaffold: scaffold,
      steps
    });
  };

  // =========================================================================
  // 8. SKILL GENERATORS — UNITS 7–9 (14 SKILLS: U7.S1 – U9.S4)
  // =========================================================================

  // ---- U7.S1: Mean, Median, Range & Desmos List/Frequency Stats (hasWordScaffold) ----
  GENERATORS["U7.S1"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Missing value for target mean
      const targetMean = rng.int(12, 24);
      const v1 = targetMean - rng.int(2, 6);
      const v2 = targetMean - rng.int(0, 3);
      const v3 = targetMean + rng.int(1, 5);
      const v4 = targetMean + rng.int(2, 6);
      const xVal = 5 * targetMean - (v1 + v2 + v3 + v4);
      const listStr = `${v1},\\; ${v2},\\; ${v3},\\; ${v4},\\; x`;
      const pText = `The mean of the five numbers shown above is $${targetMean}$. What is the value of $x$?`;
      const scaffold = {
        targetPrompt: "Target: missing 5th value $x$ given the mean of 5 numbers.",
        targetQuantity: "Value of $x$",
        targetUnits: "data value",
        cluePhrases: [
          { role: "Constraint", text: `mean of 5 numbers is ${targetMean}`, mathPiece: `\\text{Total sum} = 5(${targetMean}) = ${5 * targetMean}` }
        ],
        translationSteps: [
          { english: "Multiply mean by count (5)", mathLatex: `${v1} + ${v2} + ${v3} + ${v4} + x = ${5 * targetMean}` },
          { english: "Subtract the 4 known values", mathLatex: `x = ${5 * targetMean} - ${v1 + v2 + v3 + v4} = ${xVal}` }
        ],
        modelLatex: `x = ${xVal}`,
        sanityQuestion: `Check: does $(${v1}+${v2}+${v3}+${v4}+${xVal})/5 = ${targetMean}$?`,
        sanityAnswer: `Yes: sum $= ${5 * targetMean}$, divided by $5$ is $${targetMean}$.`
      };
      const steps = [
        { text: `Multiply mean by count: total sum $= 5(${targetMean}) = ${5 * targetMean}$. Desmos Hack H12: run \`mean([${v1}, ${v2}, ${v3}, ${v4}, x1]) ~ ${targetMean}\`.`, latex: `x = ${5 * targetMean} - ${v1 + v2 + v3 + v4} = ${xVal}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: xVal, label: String(xVal), latex: String(xVal) },
          [
            { value: targetMean, label: String(targetMean), latex: String(targetMean) },
            { value: xVal + 4, label: String(xVal + 4), latex: String(xVal + 4) },
            { value: Math.max(1, xVal - 4), label: String(Math.max(1, xVal - 4)), latex: String(Math.max(1, xVal - 4)) }
          ]
        );
        return finalizeProblem("U7.S1", seed, surface, {
          mode: "choice",
          promptText: pText,
          promptLatex: listStr,
          svgData: { type: "sat-stats-plot", kind: "dotplot", values: [v1, v2, v3, v4] },
          choices,
          wordScaffold: scaffold,
          steps
        });
      }
      return finalizeProblem("U7.S1", seed, surface, {
        mode: "keypad",
        promptText: pText,
        promptLatex: listStr,
        svgData: { type: "sat-stats-plot", kind: "dotplot", values: [v1, v2, v3, v4] },
        answer: { type: "SATGridVal", canonical: String(xVal), latex: String(xVal) },
        wordScaffold: scaffold,
        steps
      });
    }
    // Frequency table median
    const base = rng.int(10, 30);
    const vals = [base, base + 2, base + 4, base + 6];
    const freqs = [rng.int(2, 4), rng.int(4, 6), rng.int(2, 4), rng.int(1, 3)];
    const expanded = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < freqs[i]; j++) expanded.push(vals[i]);
    const mid = Math.floor(expanded.length / 2);
    const med = expanded.length % 2 === 1 ? expanded[mid] : (expanded[mid - 1] + expanded[mid]) / 2;
    const medStr = fmtNum(med);
    const pText = `The frequency table summarizes a data set of $${expanded.length}$ measurements. What is the median of this data set?`;
    const scaffold = {
      targetPrompt: "Target: median of all repeated observations (NEVER just the middle row label).",
      targetQuantity: "Median value",
      targetUnits: "measurement units",
      cluePhrases: [
        { role: "Constraint", text: `total count = ${expanded.length}`, mathPiece: `\\text{middle position } ${Math.ceil(expanded.length / 2)}` }
      ],
      translationSteps: [
        { english: "Expand frequencies (or Desmos `D = repeat(V, F)`)", mathLatex: `\\text{median}(D) = ${medStr}` }
      ],
      modelLatex: `\\text{Median} = ${medStr}`,
      sanityQuestion: "Did you account for every frequency count rather than averaging the 4 distinct labels?",
      sanityAnswer: `Yes — the middle of all $${expanded.length}$ ordered values is $${medStr}$.`
    };
    const steps = [
      { text: `Desmos Hack H12: define \`D = repeat([${vals.join(",")}], [${freqs.join(",")}])\` and compute \`median(D)\`.`, latex: `\\text{Median} = ${medStr}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: med, label: medStr, latex: medStr },
        [
          { value: base + 3, label: String(base + 3), latex: String(base + 3), misconceptionTag: "median_unsorted_or_freq_ignored" },
          { value: vals[0], label: String(vals[0]), latex: String(vals[0]) },
          { value: vals[3], label: String(vals[3]), latex: String(vals[3]) }
        ]
      );
      return finalizeProblem("U7.S1", seed, surface, {
        mode: "choice",
        promptText: pText,
        svgData: { type: "table", headers: ["Value", "Frequency"], rows: vals.map((v, i) => [String(v), String(freqs[i])]) },
        choices,
        wordScaffold: scaffold,
        steps
      });
    }
    return finalizeProblem("U7.S1", seed, surface, {
      mode: "keypad",
      promptText: pText,
      svgData: { type: "table", headers: ["Value", "Frequency"], rows: vals.map((v, i) => [String(v), String(freqs[i])]) },
      answer: { type: "SATGridVal", canonical: medStr, latex: medStr },
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U7.S2: Standard Deviation Comparison, Box Plots, Histograms & Outliers ----
  GENERATORS["U7.S2"] = function (rng, seed, surface) {
    const type = rng.int(0, 1);
    if (type === 0) {
      // Shift by constant +k leaves SD unchanged
      const k = rng.int(5, 25);
      const pText = `Data set A consists of $15$ positive integers. Data set B is created by adding $${k}$ to each value in data set A. Which of the following statements best compares the mean and standard deviation of data set A and data set B?`;
      const choices = makeVerbalChoices([
        { label: `The mean of data set B is $${k}$ greater than the mean of data set A, and their standard deviations are equal.`, isCorrect: true },
        { label: `Both the mean and the standard deviation of data set B are $${k}$ greater than those of data set A.`, isCorrect: false, misconceptionTag: "sd_shift_vs_scale" },
        { label: `The mean of data set B is equal to the mean of data set A, and the standard deviation of data set B is $${k}$ greater.`, isCorrect: false, misconceptionTag: "sd_shift_vs_scale" },
        { label: `Both the mean and the standard deviation of data set B are equal to those of data set A.`, isCorrect: false }
      ]);
      return finalizeProblem("U7.S2", seed, surface, {
        mode: "choice",
        promptText: pText,
        svgData: { type: "sat-stats-plot", kind: "boxplot", sets: [{ label: "Set A", min: 10, q1: 14, med: 18, q3: 22, max: 26 }, { label: "Set B", min: 10 + k, q1: 14 + k, med: 18 + k, q3: 22 + k, max: 26 + k }] },
        choices,
        steps: [
          { text: `Adding a constant $+${k}$ shifts center measures (mean, median) by $+${k}$ but leaves spread measures (standard deviation, range, IQR) completely unchanged.`, latex: "" }
        ]
      });
    }
    // Extreme outlier added: mean increases noticeably, median changes little/none
    const highOut = rng.pick([85, 95, 110, 120]);
    const pText = `Data set A consists of the values $12, 14, 15, 15, 16, 18$. Data set B is created by adding the value $${highOut}$ to data set A. Which statement best compares data set A and data set B?`;
    const choices = makeVerbalChoices([
      { label: "The mean of data set B is much greater than the mean of data set A, while the medians of both data sets are equal.", isCorrect: true },
      { label: "The median of data set B is much greater than the median of data set A, while the means are equal.", isCorrect: false, misconceptionTag: "outlier_moves_median_trap" },
      { label: "The standard deviation of data set B is less than the standard deviation of data set A.", isCorrect: false },
      { label: "The mean and median both increase by the exact same amount.", isCorrect: false, misconceptionTag: "outlier_moves_median_trap" }
    ]);
    return finalizeProblem("U7.S2", seed, surface, {
      mode: "choice",
      promptText: pText,
      svgData: { type: "sat-stats-plot", kind: "dotplot", values: [12, 14, 15, 15, 16, 18] },
      choices,
      steps: [
        { text: `Median of A is $15$; median of B ($12, 14, 15, 15, 16, 18, ${highOut}$) is STILL $15$, while the mean jumps from $15$ to $${fmtNum((90 + highOut) / 7)}$.`, latex: "" }
      ]
    });
  };

  // ---- U7.S3: Two-Variable Scatterplots, Best-Fit Models & Residuals (hasWordScaffold) ----
  GENERATORS["U7.S3"] = function (rng, seed, surface) {
    const m = rng.int(2, 5);
    const b = rng.int(4, 12);
    const xVal = rng.int(3, 8);
    const pred = m * xVal + b;
    const res = rng.nonZeroInt(-5, 6);
    const actual = pred + res;
    const eqLatex = `\\hat{y} = ${m}x + ${b}`;
    const choices = makeBalancedNumericChoices(rng,
      { value: res, label: String(res), latex: String(res) },
      [
        { value: -res, label: String(-res), latex: String(-res), misconceptionTag: "residual_order_reversed" },
        { value: pred, label: String(pred), latex: String(pred) },
        { value: actual, label: String(actual), latex: String(actual) }
      ]
    );
    return finalizeProblem("U7.S3", seed, surface, {
      mode: "choice",
      promptText: `A line of best fit for a scatterplot is given by the equation above. One data point in the scatterplot has coordinates $(${xVal}, ${actual})$. What is the residual (actual $y$-value minus predicted $y$-value) for this data point?`,
      promptLatex: eqLatex,
      svgData: { type: "sat-stats-plot", kind: "scatter", m, b, points: [[1, m + b + 1], [3, 3 * m + b - 2], [xVal, actual], [9, 9 * m + b + 1]] },
      choices,
      wordScaffold: {
        targetPrompt: "Target: residual = Actual - Predicted (never Predicted - Actual).",
        targetQuantity: "Residual at $x = " + xVal + "$",
        targetUnits: "y-units",
        cluePhrases: [
          { role: "Start / Fixed (b)", text: `Actual point (${xVal}, ${actual})`, mathPiece: `y_{\\text{actual}} = ${actual}` },
          { role: "Rate", text: `Predicted from ${eqLatex}`, mathPiece: `\\hat{y} = ${pred}` }
        ],
        translationSteps: [{ english: "Actual minus Predicted", mathLatex: `${actual} - ${pred} = ${res}` }],
        modelLatex: `\\text{Residual} = ${actual} - ${pred} = ${res}`,
        sanityQuestion: "Is the sign positive when the point is ABOVE the line?",
        sanityAnswer: res > 0 ? "Yes: actual > predicted gives a positive residual." : "Yes: actual < predicted gives a negative residual."
      },
      steps: [
        { text: `Compute predicted value $\\hat{y} = ${m}(${xVal}) + ${b} = ${pred}$.`, latex: `\\hat{y} = ${pred}` },
        { text: "Subtract Actual minus Predicted.", latex: `${actual} - ${pred} = ${res}` }
      ]
    });
  };

  // ---- U7.S4: Two-Way Tables, Relative Frequency & Conditional Probability (hasWordScaffold) ----
  GENERATORS["U7.S4"] = function (rng, seed, surface, opts) {
    const a11 = rng.int(6, 18);
    const a12 = rng.int(5, 16);
    const a21 = rng.int(4, 15);
    const a22 = rng.int(6, 18);
    const row1 = a11 + a12;
    const row2 = a21 + a22;
    const col1 = a11 + a21;
    const col2 = a12 + a22;
    const grand = row1 + row2;
    const askTierB = rng.next() < 0.5;
    const askEvening = rng.next() < 0.5;
    const num = askTierB ? (askEvening ? a22 : a21) : (askEvening ? a12 : a11);
    const den = askTierB ? row2 : row1;
    const tierLabel = askTierB ? "Tier B" : "Tier A";
    const prefLabel = askEvening ? "Evening" : "Morning";
    const ansStr = fracStr(num, den);
    const ansVal = num / den;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `The two-way table summarizes survey responses from $${grand}$ members by membership tier and workshop preference. If a respondent is selected at random from those in **${tierLabel}**, what is the probability that the respondent preferred **${prefLabel}**? (Enter as a fraction or decimal.)`;
    const tbl = {
      type: "table",
      headers: ["Tier", "Morning", "Evening", "Total"],
      rows: [
        ["Tier A", String(a11), String(a12), String(row1)],
        ["Tier B", String(a21), String(a22), String(row2)],
        ["Total", String(col1), String(col2), String(grand)]
      ]
    };
    const scaffold = {
      targetPrompt: `Target: conditional probability GIVEN ${tierLabel} -> restrict denominator to ${tierLabel} row total ONLY.`,
      targetQuantity: `$P(\\text{${prefLabel}} \\mid \\text{${tierLabel}})$`,
      targetUnits: "probability",
      cluePhrases: [
        { role: "Unit Trap", text: `from those in ${tierLabel}`, mathPiece: `\\text{Denominator} = ${den}` },
        { role: "Constraint", text: `preferred ${prefLabel} (in ${tierLabel})`, mathPiece: `\\text{Numerator} = ${num}` }
      ],
      translationSteps: [{ english: "Conditional ratio", mathLatex: `\\frac{${num}}{${den}} = ${fracLatex(num, den)}` }],
      modelLatex: `P = ${fracLatex(num, den)}`,
      sanityQuestion: `Did you divide by the ${tierLabel} total instead of the grand total?`,
      sanityAnswer: `Yes: ${tierLabel} total is $${den}$, NOT the grand total $${grand}$.`
    };
    const steps = [
      { text: `Restrict the denominator to the ${tierLabel} row total ($${den}$), then put the ${tierLabel} ${prefLabel} count ($${num}$) in the numerator.`, latex: `\\frac{${num}}{${den}} = ${fracLatex(num, den)}` }
    ];
    if (useMcq && surface !== "mobile") {
      const colTot = askEvening ? col2 : col1;
      const otherInRow = den - num;
      const choices = makeBalancedNumericChoices(rng,
        { value: ansVal, label: ansStr, latex: fracLatex(num, den) },
        [
          { value: num / grand, label: fracStr(num, grand), latex: fracLatex(num, grand), misconceptionTag: "cond_prob_wrong_denom" },
          { value: num / colTot, label: fracStr(num, colTot), latex: fracLatex(num, colTot), misconceptionTag: "cond_prob_wrong_denom" },
          { value: otherInRow / den, label: fracStr(otherInRow, den), latex: fracLatex(otherInRow, den) },
          { value: otherInRow / grand, label: fracStr(otherInRow, grand), latex: fracLatex(otherInRow, grand) },
          { value: den / grand, label: fracStr(den, grand), latex: fracLatex(den, grand) }
        ],
        { minVal: 0.01, maxVal: 0.99, step: 0.05 }
      );
      return finalizeProblem("U7.S4", seed, surface, { mode: "choice", promptText: pText, svgData: tbl, choices, wordScaffold: scaffold, steps });
    }
    return finalizeProblem("U7.S4", seed, surface, {
      mode: "keypad",
      promptText: pText,
      svgData: tbl,
      answer: { type: "SATGridVal", canonical: ansStr, latex: fracLatex(num, den) },
      misconceptions: [
        { value: fracStr(num, grand), tag: "cond_prob_wrong_denom", feedback: `You divided by the grand total instead of restricting to the '${tierLabel}' row total!` }
      ],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U7.S5: Sampling Bias, Margin of Error & Scope of Statistical Claims ----
  GENERATORS["U7.S5"] = function (rng, seed, surface) {
    const n1 = rng.pick([150, 180, 220, 260]);
    const pct1 = rng.pick([58, 62, 66, 71]);
    const n2 = rng.pick([350, 400, 500, 600]);
    const pct2 = rng.pick([48, 54, 61, 67]);
    const me = rng.pick([3, 4, 5]);
    const n3 = rng.pick([240, 300, 420]);
    const nSmall = rng.pick([200, 250, 300]);
    const nLarge = nSmall * 4;
    const items = [
      {
        promptText: `A researcher randomly selected $${n1}$ registered voters from a single neighborhood in a city and found that $${pct1}\\%$ supported a new bike lane. Based on the sample, which is the largest population to which the results can be generalized?`,
        correct: "All registered voters in that single neighborhood.",
        wrongs: [
          { label: "All adult residents living anywhere in the entire city.", tag: "overgeneralize_sample_bias" },
          { label: "All registered voters across the entire state.", tag: "overgeneralize_sample_bias" },
          { label: `Only the ${pct1}% of sampled voters who supported the bike lane.`, tag: null }
        ],
        step: "Results generalize ONLY to the population from which the random sample was actually drawn."
      },
      {
        promptText: `From a random sample of $${n2}$ library cardholders, $${pct2}\\%$ reported borrowing digital audiobooks, with a margin of error of $${me}\\%$. Which statement is best supported?`,
        correct: `Any value between $${pct2 - me}\\%$ and $${pct2 + me}\\%$, inclusive, is a plausible population percentage.`,
        wrongs: [
          { label: `It is guaranteed that exactly $${pct2}\\%$ of all cardholders borrow audiobooks.`, tag: "margin_of_error_bounds" },
          { label: `Only values outside the interval $${pct2 - me}\\%$ to $${pct2 + me}\\%$ are plausible.`, tag: "margin_of_error_bounds" },
          { label: `Increasing the sample size to $${n2 * 4}$ would increase the margin of error.`, tag: "margin_of_error_bounds" }
        ],
        step: `Plausible population values lie within $\\hat{p} \\pm \\text{ME} = ${pct2}\\% \\pm ${me}\\% = [${pct2 - me}\\%, ${pct2 + me}\\%]$.`
      },
      {
        promptText: `An observational study surveyed $${n3}$ adult runners and found that those who stretched daily had fewer knee injuries. Why can researchers NOT conclude that stretching causes fewer knee injuries?`,
        correct: "Participants were not randomly assigned to stretching versus non-stretching groups.",
        wrongs: [
          { label: `The sample size of $${n3}$ runners is too small for any statistical analysis.`, tag: "overgeneralize_sample_bias" },
          { label: "Cause-and-effect relationships can never be studied in human populations.", tag: null },
          { label: "The margin of error was reported as a percent rather than a fraction.", tag: "margin_of_error_bounds" }
        ],
        step: "Generalization requires random SAMPLING; causation requires random ASSIGNMENT in an experiment."
      },
      {
        promptText: `A polling firm conducts two random surveys of the same city: Survey X samples $${nSmall}$ residents and Survey Y samples $${nLarge}$ residents. How do their margins of error compare?`,
        correct: "Survey Y has a smaller margin of error because it has a larger random sample size.",
        wrongs: [
          { label: "Survey X has a smaller margin of error because fewer residents were polled.", tag: "margin_of_error_bounds" },
          { label: "Both surveys must have the exact same margin of error for the same city.", tag: "margin_of_error_bounds" },
          { label: "Margin of error depends only on the city's total population, not sample size.", tag: "margin_of_error_bounds" }
        ],
        step: "Larger random samples reduce variability and shrink the margin of error."
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U7.S5", seed, surface, {
      mode: "choice",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // ---- U8.S1: Intersecting Lines, Parallel Transversals & Triangle Angles ----
  GENERATORS["U8.S1"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Parallel lines + transversal supplementary angle
      const acute = rng.int(34, 76);
      const obtuse = 180 - acute;
      const pText = `In the figure shown, line $m$ is parallel to line $n$, and transversal $t$ intersects both lines. One acute interior angle measures $${acute}^\\circ$. What is the degree measure of the supplementary obtuse interior angle $x$? (*Note: Figure not drawn to scale.*)`;
      const steps = [
        { text: "Parallel lines cut by a transversal produce acute and obtuse angles that are supplementary ($180^\\circ$).", latex: `x = 180 - ${acute} = ${obtuse}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: obtuse, label: String(obtuse), latex: String(obtuse) },
          [
            { value: acute, label: String(acute), latex: String(acute) },
            { value: 90 - acute, label: String(90 - acute), latex: String(90 - acute) },
            { value: obtuse + 10, label: String(obtuse + 10), latex: String(obtuse + 10) }
          ]
        );
        return finalizeProblem("U8.S1", seed, surface, {
          mode: "choice",
          promptText: pText,
          svgData: { type: "sat-angle-tri", kind: "parallel", acute, askObtuse: true, notToScale: true },
          choices,
          steps
        });
      }
      return finalizeProblem("U8.S1", seed, surface, {
        mode: "keypad",
        promptText: pText,
        svgData: { type: "sat-angle-tri", kind: "parallel", acute, askObtuse: true, notToScale: true },
        answer: { type: "SATGridVal", canonical: String(obtuse), latex: String(obtuse) },
        steps
      });
    }
    // Triangle exterior angle theorem
    const a1 = rng.int(35, 72);
    const a2 = rng.int(35, 72);
    const ext = a1 + a2;
    const pText = `In triangle $ABC$, the measure of angle $A$ is $${a1}^\\circ$ and the measure of angle $B$ is $${a2}^\\circ$. What is the measure, in degrees, of the exterior angle adjacent to angle $C$? (*Note: Figure not drawn to scale.*)`;
    const steps = [
      { text: "By the Exterior Angle Theorem, the exterior angle equals the sum of the two remote interior angles.", latex: `${a1}^\\circ + ${a2}^\\circ = ${ext}^\\circ` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ext, label: String(ext), latex: String(ext) },
        [
          { value: 180 - ext, label: String(180 - ext), latex: String(180 - ext) },
          { value: Math.abs(a1 - a2) + 20, label: String(Math.abs(a1 - a2) + 20), latex: String(Math.abs(a1 - a2) + 20) },
          { value: ext + 15, label: String(ext + 15), latex: String(ext + 15) }
        ]
      );
      return finalizeProblem("U8.S1", seed, surface, {
        mode: "choice",
        promptText: pText,
        svgData: { type: "sat-angle-tri", kind: "triangle-ext", a1, a2, notToScale: true },
        choices,
        steps
      });
    }
    return finalizeProblem("U8.S1", seed, surface, {
      mode: "keypad",
      promptText: pText,
      svgData: { type: "sat-angle-tri", kind: "triangle-ext", a1, a2, notToScale: true },
      answer: { type: "SATGridVal", canonical: String(ext), latex: String(ext) },
      steps
    });
  };

  // ---- U8.S2: Triangle Congruence, Similarity & Scale Ratios (k vs. k^2) ----
  GENERATORS["U8.S2"] = function (rng, seed, surface, opts) {
    const k = rng.int(2, 5);
    const area1 = rng.int(6, 20);
    const area2 = area1 * k * k;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const pText = `Triangle $JKL$ is similar to triangle $MNP$, such that $J$, $K$, and $L$ correspond to $M$, $N$, and $P$, respectively. Each side of triangle $MNP$ is $${k}$ times the length of the corresponding side of triangle $JKL$. If the area of triangle $JKL$ is $${area1}$ square centimeters, what is the area, in square centimeters, of triangle $MNP$?`;
    const steps = [
      { text: `When linear dimensions scale by $k = ${k}$, area scales by $k^2 = ${k * k}$.`, latex: `\\text{Area}_{MNP} = ${area1} \\times ${k}^2 = ${area2}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: area2, label: String(area2), latex: String(area2) },
        [
          { value: area1 * k, label: String(area1 * k), latex: String(area1 * k), misconceptionTag: "scale_area_forgot_square" },
          { value: area1 * k * k * k, label: String(area1 * k * k * k), latex: String(area1 * k * k * k) },
          { value: area1 + k * k, label: String(area1 + k * k), latex: String(area1 + k * k) }
        ]
      );
      return finalizeProblem("U8.S2", seed, surface, {
        mode: "choice",
        promptText: pText,
        svgData: { type: "sat-angle-tri", kind: "similar", scale: k, notToScale: true },
        choices,
        steps
      });
    }
    return finalizeProblem("U8.S2", seed, surface, {
      mode: "keypad",
      promptText: pText,
      svgData: { type: "sat-angle-tri", kind: "similar", scale: k, notToScale: true },
      answer: { type: "SATGridVal", canonical: String(area2), latex: String(area2) },
      misconceptions: [{ value: String(area1 * k), tag: "scale_area_forgot_square", feedback: "Area scales by k^2, NOT by k!" }],
      steps
    });
  };

  // ---- U8.S3: Pythagorean Theorem, Triples & Special Right Triangles ----
  GENERATORS["U8.S3"] = function (rng, seed, surface) {
    const type = rng.int(0, 1);
    if (type === 0) {
      // 30-60-90 special right triangle
      const shortLeg = rng.int(3, 12);
      const ansL = `${shortLeg}\\sqrt{3}`;
      const choices = makeVerbalChoices([
        { label: `$${ansL}$`, latex: ansL, isCorrect: true },
        { label: `$${shortLeg}\\sqrt{2}$`, latex: `${shortLeg}\\sqrt{2}`, isCorrect: false },
        { label: `$${2 * shortLeg}$`, latex: String(2 * shortLeg), isCorrect: false },
        { label: `$${2 * shortLeg}\\sqrt{3}$`, latex: `${2 * shortLeg}\\sqrt{3}`, isCorrect: false }
      ]);
      return finalizeProblem("U8.S3", seed, surface, {
        mode: "choice",
        refresherId: "REF.SAT_REF_SHEET",
        promptText: `In right triangle $ABC$, the measure of angle $C$ is $90^\\circ$ and the measure of angle $A$ is $30^\\circ$. If the length of side $BC$ (opposite $30^\\circ$) is $${shortLeg}$, what is the length of side $AC$ (opposite $60^\\circ$)?`,
        svgData: { type: "sat-angle-tri", kind: "right-30-60", shortLeg, notToScale: true },
        choices,
        steps: [
          { text: "From the SAT Reference Sheet, a $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ triangle has sides $x : x\\sqrt{3} : 2x$.", latex: `AC = ${ansL}` }
        ]
      });
    }
    // Pythagorean triple scaled
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
    const [a, b, c] = rng.pick(triples);
    const mult = rng.int(1, 3);
    const A = a * mult, B = b * mult, C = c * mult;
    const choices = makeBalancedNumericChoices(rng,
      { value: C, label: String(C), latex: String(C) },
      [
        { value: A + B, label: String(A + B), latex: String(A + B) },
        { value: C + 2, label: String(C + 2), latex: String(C + 2) },
        { value: Math.max(1, C - 2), label: String(Math.max(1, C - 2)), latex: String(Math.max(1, C - 2)) }
      ]
    );
    return finalizeProblem("U8.S3", seed, surface, {
      mode: "choice",
      refresherId: "REF.GEO_TRIG",
      promptText: `In right triangle $PQR$, the legs have lengths $${A}$ and $${B}$. What is the length of the hypotenuse?`,
      svgData: { type: "sat-angle-tri", kind: "right-legs", a: A, b: B, notToScale: true },
      choices,
      steps: [
        { text: `Recognize the $${a}\\text{-}${b}\\text{-}${c}$ Pythagorean triple scaled by $${mult}$ (or compute $\\sqrt{${A}^2 + ${B}^2}$).`, latex: `c = ${C}` }
      ]
    });
  };

  // ---- U8.S4: Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions ----
  GENERATORS["U8.S4"] = function (rng, seed, surface, opts) {
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
    const [opp, adj, hyp] = rng.pick(triples);
    const askCofunc = rng.next() < 0.55;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (askCofunc) {
      // sin(R) = opp/hyp => cos(S) = opp/hyp (exact same ratio!)
      const ansStr = fracStr(opp, hyp);
      const ansVal = opp / hyp;
      const pText = `In right triangle $RST$, the measure of angle $T$ is $90^\\circ$. If $\\sin R = ${fracLatex(opp, hyp)}$, what is the value of $\\cos S$?`;
      const steps = [
        { text: "Because $R$ and $S$ are complementary acute angles ($R + S = 90^\\circ$), $\\cos S = \\sin R$.", latex: `\\cos S = ${fracLatex(opp, hyp)}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: ansVal, label: ansStr, latex: fracLatex(opp, hyp) },
          [
            { value: adj / hyp, label: fracStr(adj, hyp), latex: fracLatex(adj, hyp), misconceptionTag: "trig_opp_adj_swap" },
            { value: opp / adj, label: fracStr(opp, adj), latex: fracLatex(opp, adj), misconceptionTag: "trig_opp_adj_swap" },
            { value: hyp / opp, label: fracStr(hyp, opp), latex: fracLatex(hyp, opp) }
          ]
        );
        return finalizeProblem("U8.S4", seed, surface, {
          mode: "choice",
          promptText: pText,
          svgData: { type: "sat-angle-tri", kind: "right-trig", opp, adj, hyp, notToScale: true },
          choices,
          steps
        });
      }
      return finalizeProblem("U8.S4", seed, surface, {
        mode: "keypad",
        promptText: pText,
        svgData: { type: "sat-angle-tri", kind: "right-trig", opp, adj, hyp, notToScale: true },
        answer: { type: "SATGridVal", canonical: ansStr, latex: fracLatex(opp, hyp) },
        misconceptions: [{ value: fracStr(adj, hyp), tag: "trig_opp_adj_swap", feedback: "Because R + S = 90 degrees, cos(S) equals sin(R) directly!" }],
        steps
      });
    }
    // Given sin(A) = opp/hyp, find tan(A) = opp/adj
    const ansStr = fracStr(opp, adj);
    const ansVal = opp / adj;
    const pText = `In right triangle $ABC$, angle $C$ is a right angle and $\\sin A = ${fracLatex(opp, hyp)}$. What is the value of $\\tan A$?`;
    const steps = [
      { text: `Use Pythagorean triple $${opp}\\text{-}${adj}\\text{-}${hyp}$ to find the adjacent leg $= ${adj}$, then compute $\\tan A = \\frac{\\text{Opp}}{\\text{Adj}}$.`, latex: `\\tan A = ${fracLatex(opp, adj)}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: ansVal, label: ansStr, latex: fracLatex(opp, adj) },
        [
          { value: adj / opp, label: fracStr(adj, opp), latex: fracLatex(adj, opp), misconceptionTag: "trig_opp_adj_swap" },
          { value: adj / hyp, label: fracStr(adj, hyp), latex: fracLatex(adj, hyp) },
          { value: opp / hyp, label: fracStr(opp, hyp), latex: fracLatex(opp, hyp) }
        ]
      );
      return finalizeProblem("U8.S4", seed, surface, { mode: "choice", promptText: pText, choices, steps });
    }
    return finalizeProblem("U8.S4", seed, surface, {
      mode: "keypad",
      promptText: pText,
      answer: { type: "SATGridVal", canonical: ansStr, latex: fracLatex(opp, adj) },
      misconceptions: [{ value: fracStr(adj, opp), tag: "trig_opp_adj_swap", feedback: "Tangent is Opposite / Adjacent, not Adjacent / Opposite." }],
      steps
    });
  };

  // ---- U8.S5: Radians, Degree-Radian Conversion & Special-Angle Trig ----
  GENERATORS["U8.S5"] = function (rng, seed, surface) {
    const pairs = [
      ["\\frac{5\\pi}{6}", 150],
      ["\\frac{7\\pi}{6}", 210],
      ["\\frac{4\\pi}{3}", 240],
      ["\\frac{5\\pi}{4}", 225],
      ["\\frac{7\\pi}{4}", 315],
      ["\\frac{2\\pi}{3}", 120],
      ["\\frac{3\\pi}{4}", 135],
      ["\\frac{11\\pi}{6}", 330]
    ];
    const [radL, deg] = rng.pick(pairs);
    const choices = makeBalancedNumericChoices(rng,
      { value: deg, label: `${deg}°`, latex: `${deg}^\\circ` },
      [
        { value: Math.round(deg / 2), label: `${Math.round(deg / 2)}°`, latex: `${Math.round(deg / 2)}^\\circ` },
        { value: deg + 30, label: `${deg + 30}°`, latex: `${deg + 30}^\\circ` },
        { value: Math.max(30, deg - 30), label: `${Math.max(30, deg - 30)}°`, latex: `${Math.max(30, deg - 30)}^\\circ` }
      ],
      { minVal: 15, maxVal: 350, step: 15 }
    );
    return finalizeProblem("U8.S5", seed, surface, {
      mode: "choice",
      refresherId: "REF.SAT_REF_SHEET",
      promptText: `The measure of angle $A$ is $${radL}$ radians. What is the measure of angle $A$, in degrees?`,
      choices,
      steps: [
        { text: "Multiply radians by $\\frac{180^\\circ}{\\pi}$ (replace $\\pi$ with $180^\\circ$). Remember Hack H14: check the Desmos wrench for DEG vs. RAD before evaluating trig!", latex: `${radL} \\cdot \\frac{180^\\circ}{\\pi} = ${deg}^\\circ` }
      ]
    });
  };

  // ---- U9.S1: Circle Equations (Standard Form, Completing the Square & Desmos Implicit) ----
  GENERATORS["U9.S1"] = function (rng, seed, surface, opts) {
    const h = rng.nonZeroInt(-6, 6);
    const k = rng.nonZeroInt(-6, 6);
    const r = rng.int(3, 9);
    // (x - h)^2 + (y - k)^2 = r^2 => x^2 + y^2 - 2hx - 2ky = r^2 - h^2 - k^2
    const D = -2 * h;
    const E = -2 * k;
    const F = r * r - h * h - k * k;
    const eqLatex = `x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} = ${F}`;
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    const steps = [
      { text: "Complete the square in $x$ and $y$ (halve the linear coefficients and add $(D/2)^2 + (E/2)^2$ to both sides).", latex: `(x ${h >= 0 ? "-" : "+"} ${Math.abs(h)})^2 + (y ${k >= 0 ? "-" : "+"} ${Math.abs(k)})^2 = ${r * r}` },
      { text: `Take $\\sqrt{${r * r}} = ${r}$. Desmos Hack H11: type the equation verbatim, click top & bottom dots $A, B$, and run \`distance(A, B)/2\`.`, latex: `r = ${r}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: r, label: String(r), latex: String(r) },
        [
          { value: r * r, label: String(r * r), latex: String(r * r), misconceptionTag: "circle_radius_not_squared" },
          { value: 2 * r, label: String(2 * r), latex: String(2 * r), misconceptionTag: "diameter_used_as_radius" },
          { value: r + 2, label: String(r + 2), latex: String(r + 2) }
        ],
        { minVal: 1 }
      );
      return finalizeProblem("U9.S1", seed, surface, {
        mode: "choice",
        promptText: "In the $xy$-plane, the graph of the given equation is a circle. What is the length of the radius of the circle?",
        promptLatex: eqLatex,
        svgData: { type: "sat-circle-geo", kind: "coord", h, k, r },
        choices,
        steps
      });
    }
    return finalizeProblem("U9.S1", seed, surface, {
      mode: "keypad",
      promptText: "In the $xy$-plane, the graph of the given equation is a circle. What is the length of the radius of the circle?",
      promptLatex: eqLatex,
      svgData: { type: "sat-circle-geo", kind: "coord", h, k, r },
      answer: { type: "SATGridVal", canonical: String(r), latex: String(r) },
      misconceptions: [
        { value: String(r * r), tag: "circle_radius_not_squared", feedback: "The right side of standard form is r^2 — take the square root to get the radius r!" }
      ],
      steps
    });
  };

  // ---- U9.S2: Arc Length, Sector Area, Central/Inscribed Angles & Tangents ----
  GENERATORS["U9.S2"] = function (rng, seed, surface) {
    const type = rng.int(0, 1);
    if (type === 0) {
      // Inscribed angle = 1/2 central angle
      const inscribed = rng.int(24, 68);
      const central = 2 * inscribed;
      const choices = makeBalancedNumericChoices(rng,
        { value: inscribed, label: `${inscribed}°`, latex: `${inscribed}^\\circ` },
        [
          { value: central, label: `${central}°`, latex: `${central}^\\circ`, misconceptionTag: "inscribed_vs_central_half" },
          { value: 180 - central, label: `${180 - central}°`, latex: `${180 - central}^\\circ` },
          { value: inscribed + 10, label: `${inscribed + 10}°`, latex: `${inscribed + 10}^\\circ` }
        ],
        { minVal: 5, maxVal: 175 }
      );
      return finalizeProblem("U9.S2", seed, surface, {
        mode: "choice",
        promptText: `Points $A$, $B$, and $C$ lie on a circle with center $O$. If the measure of central angle $AOB$ is $${central}^\\circ$, what is the measure, in degrees, of inscribed angle $ACB$ that intercepts the same minor arc $AB$?`,
        svgData: { type: "sat-circle-geo", kind: "inscribed", central, inscribed },
        choices,
        steps: [
          { text: "An inscribed angle measures exactly HALF its intercepted central angle.", latex: `\\angle ACB = \\frac{${central}^\\circ}{2} = ${inscribed}^\\circ` }
        ]
      });
    }
    // Arc length in terms of pi: s = (theta/360) * 2 * pi * r
    const pairs = [[60, 6, 2], [90, 8, 4], [120, 6, 4], [45, 8, 2], [60, 9, 3], [120, 9, 6]];
    const [theta, r, coeffPi] = rng.pick(pairs);
    const ansL = `${coeffPi}\\pi`;
    const c2 = coeffPi * 2;
    const c3 = Math.max(1, coeffPi - 1);
    const c4 = (r === c2 || r === coeffPi || r === c3) ? coeffPi + 2 : r;
    const choices = makeBalancedNumericChoices(rng,
      { value: coeffPi, label: `${coeffPi}π`, latex: ansL },
      [
        { value: c2, label: `${c2}π`, latex: `${c2}\\pi` },
        { value: c3, label: `${c3}π`, latex: `${c3}\\pi` },
        { value: c4, label: `${c4}π`, latex: `${c4}\\pi` }
      ],
      { minVal: 1, step: 1 }
    );
    return finalizeProblem("U9.S2", seed, surface, {
      mode: "choice",
      refresherId: "REF.SAT_REF_SHEET",
      promptText: `A circle has radius $${r}$. What is the length of an arc intercepted by a central angle of $${theta}^\\circ$?`,
      svgData: { type: "sat-circle-geo", kind: "sector", r, theta },
      choices,
      steps: [
        { text: "Use the circle fraction $\\frac{\\theta}{360} \\cdot 2\\pi r$.", latex: `\\frac{${theta}}{360} \\cdot 2\\pi(${r}) = ${ansL}` }
      ]
    });
  };

  // ---- U9.S3: 2D Area, 3D Surface Area, Volume & k^3 Scaling (hasWordScaffold) ----
  GENERATORS["U9.S3"] = function (rng, seed, surface, opts) {
    const type = rng.int(0, 1);
    const forceMcq = opts && opts.forceFormat === "mcq";
    const useMcq = forceMcq || (surface === "desktop" && !(opts && opts.forceFormat === "spr") && rng.next() < 0.45);
    if (type === 0) {
      // Right circular cylinder scaling: radius doubled/tripled, height same => V scales by k^2 (or all dims by k => k^3)
      const allDims = rng.next() < 0.5;
      const k = rng.pick([2, 3]);
      const vA = rng.int(12, 30);
      const factor = allDims ? k * k * k : k * k;
      const vB = vA * factor;
      const pText = allDims
        ? `Right circular cylinder A has a volume of $${vA}$ cubic inches. Right circular cylinder B has a radius that is $${k}$ times the radius of cylinder A and a height that is $${k}$ times the height of cylinder A. What is the volume, in cubic inches, of cylinder B?`
        : `Right circular cylinder A has a volume of $${vA}$ cubic inches. Right circular cylinder B has a radius that is $${k}$ times the radius of cylinder A and the SAME height as cylinder A. What is the volume, in cubic inches, of cylinder B?`;
      const scaffold = {
        targetPrompt: "Target: volume of cylinder B using $V = \\pi r^2 h$ scaling.",
        targetQuantity: "Volume of cylinder B",
        targetUnits: "cubic inches",
        cluePhrases: [
          { role: "Multiplier", text: allDims ? `radius ×${k} AND height ×${k}` : `radius ×${k}, height unchanged`, mathPiece: allDims ? `k^3 = ${factor}` : `k^2 = ${factor}` }
        ],
        translationSteps: [{ english: "Multiply original volume by scale factor", mathLatex: `${vA} \\times ${factor} = ${vB}` }],
        modelLatex: `V_B = ${vB}`,
        sanityQuestion: "Did you square the radius scale factor inside $\\pi r^2 h$?",
        sanityAnswer: allDims ? `Yes: $(${k}r)^2(${k}h) = ${k * k * k}r^2 h$.` : `Yes: $(${k}r)^2 h = ${k * k}r^2 h$.`
      };
      const steps = [
        { text: allDims ? `Scaling all 3 dimensions by $${k}$ multiplies volume by $${k}^3 = ${factor}$.` : `In $V = \\pi r^2 h$, scaling only $r$ by $${k}$ multiplies volume by $${k}^2 = ${factor}$.`, latex: `V_B = ${vA} \\times ${factor} = ${vB}` }
      ];
      if (useMcq && surface !== "mobile") {
        const choices = makeBalancedNumericChoices(rng,
          { value: vB, label: String(vB), latex: String(vB) },
          [
            { value: vA * k, label: String(vA * k), latex: String(vA * k), misconceptionTag: "scale_vol_forgot_cube" },
            { value: allDims ? vA * k * k : vA * k * k * k, label: String(allDims ? vA * k * k : vA * k * k * k), latex: String(allDims ? vA * k * k : vA * k * k * k), misconceptionTag: "scale_vol_forgot_cube" },
            { value: vB + vA, label: String(vB + vA), latex: String(vB + vA) }
          ],
          { minVal: 1 }
        );
        return finalizeProblem("U9.S3", seed, surface, {
          mode: "choice",
          refresherId: "REF.SAT_REF_SHEET",
          promptText: pText,
          svgData: { type: "sat-solid-3d", kind: "cylinder", r: "r", h: "h" },
          choices,
          wordScaffold: scaffold,
          steps
        });
      }
      return finalizeProblem("U9.S3", seed, surface, {
        mode: "keypad",
        refresherId: "REF.SAT_REF_SHEET",
        promptText: pText,
        svgData: { type: "sat-solid-3d", kind: "cylinder", r: "r", h: "h" },
        answer: { type: "SATGridVal", canonical: String(vB), latex: String(vB) },
        misconceptions: [{ value: String(vA * k), tag: "scale_vol_forgot_cube", feedback: "Volume does NOT scale linearly by k — check the exponents in pi*r^2*h!" }],
        wordScaffold: scaffold,
        steps
      });
    }
    // Right circular cone volume (diameter trap + 1/3 factor): V = (1/3) pi r^2 h -> ask for k where V = k*pi
    const r = rng.int(3, 6);
    const d = 2 * r;
    const h = rng.pick([3, 6, 9, 12]);
    const coeffPi = (r * r * h) / 3;
    const pText = `A right circular cone has a base diameter of $${d}$ centimeters and a height of $${h}$ centimeters. The volume of the cone is $k\\pi$ cubic centimeters. What is the value of $k$?`;
    const scaffold = {
      targetPrompt: "Target: coefficient $k$ in $V = k\\pi$ (halve diameter FIRST!).",
      targetQuantity: "Value of $k$",
      targetUnits: "coefficient of $\\pi$",
      cluePhrases: [
        { role: "Unit Trap", text: `base diameter of ${d} cm`, mathPiece: `r = ${d}/2 = ${r}` },
        { role: "Constraint", text: `cone volume formula`, mathPiece: `V = \\frac{1}{3}\\pi r^2 h` }
      ],
      translationSteps: [{ english: "Substitute $r$ and $h$", mathLatex: `k = \\frac{1}{3}(${r})^2(${h}) = ${coeffPi}` }],
      modelLatex: `k = ${coeffPi}`,
      sanityQuestion: "Did you halve the diameter AND include the $\\frac{1}{3}$ cone factor?",
      sanityAnswer: `Yes: $r = ${r}$ and $\\frac{1}{3}(${r * r})(${h}) = ${coeffPi}$.`
    };
    const steps = [
      { text: `Halve the diameter to get $r = ${r}$, then apply $V = \\frac{1}{3}\\pi r^2 h$ from the Reference Sheet.`, latex: `k = \\frac{1}{3}(${r})^2(${h}) = ${coeffPi}` }
    ];
    if (useMcq && surface !== "mobile") {
      const choices = makeBalancedNumericChoices(rng,
        { value: coeffPi, label: String(coeffPi), latex: String(coeffPi) },
        [
          { value: r * r * h, label: String(r * r * h), latex: String(r * r * h), misconceptionTag: "cone_forgot_one_third" },
          { value: (d * d * h) / 3, label: String((d * d * h) / 3), latex: String((d * d * h) / 3), misconceptionTag: "diameter_used_as_radius" },
          { value: coeffPi + r, label: String(coeffPi + r), latex: String(coeffPi + r) }
        ],
        { minVal: 1 }
      );
      return finalizeProblem("U9.S3", seed, surface, {
        mode: "choice",
        refresherId: "REF.SAT_REF_SHEET",
        promptText: pText,
        svgData: { type: "sat-solid-3d", kind: "cone", d, h },
        choices,
        wordScaffold: scaffold,
        steps
      });
    }
    return finalizeProblem("U9.S3", seed, surface, {
      mode: "keypad",
      refresherId: "REF.SAT_REF_SHEET",
      promptText: pText,
      svgData: { type: "sat-solid-3d", kind: "cone", d, h },
      answer: { type: "SATGridVal", canonical: String(coeffPi), latex: String(coeffPi) },
      misconceptions: [
        { value: String(r * r * h), tag: "cone_forgot_one_third", feedback: "Cones carry a 1/3 factor: V = (1/3) pi r^2 h!" },
        { value: String((d * d * h) / 3), tag: "diameter_used_as_radius", feedback: "Halve the diameter first to get the radius!" }
      ],
      wordScaffold: scaffold,
      steps
    });
  };

  // ---- U9.S4: Master Desmos Hacks & Hard Module 2 Synthesis Selector (Strategy Skill) ----
  GENERATORS["U9.S4"] = function (rng, seed, surface) {
    const idP = rng.pick([[2, 5, 7], [3, 4, 7], [2, 3, 5]]);
    const shR = rng.int(2, 6), shD = rng.int(3, 7);
    const ch = rng.int(4, 8), ck = rng.int(5, 9);
    const pUp = rng.pick([150, 180, 200]), pDn = rng.pick([20, 30, 40]);
    const bVal = 100 - pDn;
    const aVal = Math.round((1 + pUp / 100) * bVal);
    const items = [
      {
        promptText: `Hard Module 2 prompt: $(ax + 4)(bx - 3) = ${idP[0] * idP[1]}x^2 + cx - 12$ is true for all $x$, and $a + b = ${idP[2]}$. What is the fastest guaranteed Bluebook Desmos path?`,
        correct: "Set `x1 = [1...10]`, regress `LHS(x1) ~ RHS(x1)`, and verify zero residuals.",
        wrongs: [
          { label: "Substitute $x = 0$ only to solve simultaneously for all three constants $a, b, c$.", tag: "desmos_regression_nonzero_residual" },
          { label: "Run a tilde regression using plain `x` without subscripting or creating a list.", tag: "desmos_tilde_x_not_x1" },
          { label: "Switch Desmos from Degrees to Radians and compute `stdev` of the coefficients.", tag: "desmos_deg_rad_mismatch" }
        ],
        step: "Hack H7 (`x1=[1...10]` + zero-residual check) cracks multi-constant identities cleanly."
      },
      {
        promptText: `Hard Module 2 prompt: Circle $x^2 + y^2 + ${2 * ch}x - ${2 * ck}y = 21$ is shifted $${shR}$ units right and $${shD}$ units down. What is the fastest Desmos path for the new center and radius?`,
        correct: `Graph verbatim, read $(y_{\\text{top}} \\pm y_{\\text{bot}})/2$ for center & $r$, then shift $(h+${shR}, k-${shD})$.`,
        wrongs: [
          { label: `Read the center directly as $(${2 * ch}, -${2 * ck})$ and radius as $21$, then shift.`, tag: "circle_radius_not_squared" },
          { label: "Enter two points on the circle in a table and run linear regression `y1 ~ m*x1 + b`.", tag: null },
          { label: `Add $${shR}$ to $x$ and subtract $${shD}$ from $y$ inside the equation to shift right and down.`, tag: "horiz_shift_direction_flip" }
        ],
        step: "Hack H11 finds center and radius with zero completing-the-square arithmetic errors."
      },
      {
        promptText: "Hard Module 2 prompt: For quadratic $f(x) = ax^2 + bx + c$, $f(2) = 9$, $f(5) = 24$, and the vertex is at $x = 1$. Which Desmos move finds $a + b + c$ directly?",
        correct: "Run bracket regression `[4a+2b+c, 25a+5b+c, 2a+b] ~ [9, 24, 0]`, then type `a + b + c`.",
        wrongs: [
          { label: "Run `[4a+2b+c, 25a+5b+c] ~ [9, 24, 0]` with mismatched list lengths on each side.", tag: "desmos_bracket_mismatch" },
          { label: "Set $c = 9$ directly from $f(2) = 9$ and solve the remaining two-variable linear system.", tag: null },
          { label: "Enter the three numbers into `mean([9, 24, 1])` to estimate the sum $a + b + c$.", tag: null }
        ],
        step: "Hack H8 (`[L1, L2, L3] ~ [R1, R2, R3]`) solves 3-parameter quadratic conditions in one line."
      },
      {
        promptText: `Hard Module 2 prompt: Positive $a$ is $${pUp}\\%$ greater than $b$, and $b$ is $${pDn}\\%$ less than $c$. What is the cleanest 10-second path to find $a$ as a percent of $c$?`,
        correct: `Anchor $c = 100 \\implies b = ${bVal} \\implies a = ${(1 + pUp / 100).toFixed(2)}(${bVal}) = ${aVal}\\%$.`,
        wrongs: [
          { label: `Subtract the two percentages directly: $${pUp}\\% - ${pDn}\\% = ${pUp - pDn}\\%$.`, tag: "successive_percent_add_trap" },
          { label: `Multiply $${(pUp / 100).toFixed(2)} \\times ${(bVal / 100).toFixed(2)}$ (treating '${pUp}% greater' as '${pUp}% of').`, tag: "percent_of_vs_greater_than" },
          { label: `Divide $b = ${bVal}$ by $${(pUp / 100).toFixed(2)}$ to reverse the percent increase.`, tag: null }
        ],
        step: `Anchor at $100$ + remember '$${pUp}\\%$ greater than' multiplies by $1 + ${(pUp / 100).toFixed(2)} = ${(1 + pUp / 100).toFixed(2)}$.`
      }
    ];
    const it = rng.pick(items);
    const choices = makeVerbalChoices([
      { label: it.correct, isCorrect: true },
      ...it.wrongs.map((w) => ({ label: w.label, isCorrect: false, misconceptionTag: w.tag }))
    ]);
    return finalizeProblem("U9.S4", seed, surface, {
      mode: "strategy",
      promptText: it.promptText,
      choices,
      steps: [{ text: it.step, latex: "" }]
    });
  };

  // =========================================================================
  // 9. ALL 16 SEEDED ASSESSMENTS (41 FORMS) — `generateAssessment()`
  // =========================================================================

  // Blueprint skill plans for all 16 assessments (exact counts from 02-sat-math-curriculum-blueprint.md)
  const ASSESSMENT_PLANS = {
    DIAG: [
      // 3 U0 (Playbook/SPR/Desmos/Words), 5 ALG, 5 ADV, 3 PSDA, 4 GEO = 20 items (14 MCQ / 6 SPR)
      { sk: "U0.S2", fmt: "spr" }, { sk: "U0.S4", fmt: "mcq" }, { sk: "U0.S7", fmt: "mcq" },
      { sk: "U1.S2", fmt: "spr" }, { sk: "U1.S3", fmt: "mcq" }, { sk: "U1.S4", fmt: "mcq" },
      { sk: "U2.S1", fmt: "spr" }, { sk: "U2.S3", fmt: "mcq" },
      { sk: "U3.S3", fmt: "spr" }, { sk: "U3.S4", fmt: "mcq" }, { sk: "U4.S1", fmt: "mcq" },
      { sk: "U4.S4", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" },
      { sk: "U6.S3", fmt: "spr" }, { sk: "U7.S1", fmt: "mcq" }, { sk: "U7.S4", fmt: "mcq" },
      { sk: "U8.S1", fmt: "mcq" }, { sk: "U8.S4", fmt: "mcq" }, { sk: "U9.S1", fmt: "spr" }, { sk: "U9.S3", fmt: "mcq" }
    ],
    U0: [
      { sk: "U0.S1", fmt: "mcq" }, { sk: "U0.S1", fmt: "mcq" },
      { sk: "U0.S2", fmt: "spr" }, { sk: "U0.S2", fmt: "spr" },
      { sk: "U0.S3", fmt: "mcq" }, { sk: "U0.S3", fmt: "mcq" },
      { sk: "U0.S4", fmt: "mcq" }, { sk: "U0.S4", fmt: "mcq" },
      { sk: "U0.S5", fmt: "mcq" }, { sk: "U0.S5", fmt: "mcq" }, { sk: "U0.S5", fmt: "mcq" },
      { sk: "U0.S6", fmt: "mcq" }, { sk: "U0.S6", fmt: "mcq" },
      { sk: "U0.S7", fmt: "mcq" }, { sk: "U0.S7", fmt: "mcq" }
    ],
    U1: [
      { sk: "U1.S1", fmt: "mcq" }, { sk: "U1.S1", fmt: "mcq" }, { sk: "U1.S1", fmt: "spr" },
      { sk: "U1.S2", fmt: "mcq" }, { sk: "U1.S2", fmt: "mcq" }, { sk: "U1.S2", fmt: "spr" },
      { sk: "U1.S3", fmt: "mcq" }, { sk: "U1.S3", fmt: "mcq" },
      { sk: "U1.S4", fmt: "mcq" }, { sk: "U1.S4", fmt: "mcq" }, { sk: "U1.S4", fmt: "spr" },
      { sk: "U1.S5", fmt: "mcq" }, { sk: "U1.S5", fmt: "mcq" },
      { sk: "U1.S6", fmt: "mcq" }, { sk: "U1.S6", fmt: "spr" }
    ],
    U2: [
      { sk: "U2.S1", fmt: "mcq" }, { sk: "U2.S1", fmt: "mcq" }, { sk: "U2.S1", fmt: "spr" },
      { sk: "U2.S2", fmt: "mcq" }, { sk: "U2.S2", fmt: "mcq" }, { sk: "U2.S2", fmt: "spr" },
      { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S3", fmt: "spr" }, { sk: "U2.S3", fmt: "spr" },
      { sk: "U2.S4", fmt: "mcq" }, { sk: "U2.S4", fmt: "mcq" }, { sk: "U2.S4", fmt: "mcq" },
      { sk: "U2.S5", fmt: "mcq" }, { sk: "U2.S5", fmt: "mcq" }
    ],
    U3: [
      { sk: "U3.S1", fmt: "mcq" }, { sk: "U3.S1", fmt: "mcq" },
      { sk: "U3.S2", fmt: "mcq" }, { sk: "U3.S2", fmt: "mcq" }, { sk: "U3.S2", fmt: "mcq" },
      { sk: "U3.S3", fmt: "mcq" }, { sk: "U3.S3", fmt: "spr" }, { sk: "U3.S3", fmt: "spr" },
      { sk: "U3.S4", fmt: "mcq" }, { sk: "U3.S4", fmt: "mcq" }, { sk: "U3.S4", fmt: "spr" },
      { sk: "U3.S5", fmt: "mcq" }, { sk: "U3.S5", fmt: "mcq" },
      { sk: "U3.S6", fmt: "mcq" }, { sk: "U3.S6", fmt: "spr" }
    ],
    CI1: [
      // 22 items (16 MCQ / 6 SPR): U0(4), U1(6), U2(6), U3(6)
      { sk: "U0.S2", fmt: "spr" }, { sk: "U0.S4", fmt: "mcq" }, { sk: "U0.S5", fmt: "mcq" }, { sk: "U0.S7", fmt: "mcq" },
      { sk: "U1.S1", fmt: "mcq" }, { sk: "U1.S2", fmt: "spr" }, { sk: "U1.S3", fmt: "mcq" }, { sk: "U1.S4", fmt: "mcq" }, { sk: "U1.S5", fmt: "mcq" }, { sk: "U1.S6", fmt: "spr" },
      { sk: "U2.S1", fmt: "mcq" }, { sk: "U2.S2", fmt: "spr" }, { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S4", fmt: "mcq" }, { sk: "U2.S5", fmt: "mcq" },
      { sk: "U3.S1", fmt: "mcq" }, { sk: "U3.S2", fmt: "mcq" }, { sk: "U3.S3", fmt: "spr" }, { sk: "U3.S4", fmt: "spr" }, { sk: "U3.S5", fmt: "mcq" }, { sk: "U3.S6", fmt: "mcq" }
    ],
    U4: [
      { sk: "U4.S1", fmt: "mcq" }, { sk: "U4.S1", fmt: "spr" },
      { sk: "U4.S2", fmt: "mcq" }, { sk: "U4.S2", fmt: "mcq" },
      { sk: "U4.S3", fmt: "mcq" }, { sk: "U4.S3", fmt: "mcq" }, { sk: "U4.S3", fmt: "spr" },
      { sk: "U4.S4", fmt: "mcq" }, { sk: "U4.S4", fmt: "mcq" }, { sk: "U4.S4", fmt: "spr" },
      { sk: "U4.S5", fmt: "mcq" }, { sk: "U4.S5", fmt: "spr" },
      { sk: "U4.S6", fmt: "mcq" }, { sk: "U4.S6", fmt: "mcq" },
      { sk: "U4.S7", fmt: "mcq" }, { sk: "U4.S7", fmt: "mcq" }
    ],
    U5: [
      { sk: "U5.S1", fmt: "mcq" }, { sk: "U5.S1", fmt: "spr" }, { sk: "U5.S1", fmt: "spr" },
      { sk: "U5.S2", fmt: "mcq" }, { sk: "U5.S2", fmt: "mcq" },
      { sk: "U5.S3", fmt: "mcq" }, { sk: "U5.S3", fmt: "mcq" },
      { sk: "U5.S4", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" },
      { sk: "U5.S5", fmt: "mcq" }, { sk: "U5.S5", fmt: "mcq" }, { sk: "U5.S5", fmt: "mcq" },
      { sk: "U5.S6", fmt: "mcq" }, { sk: "U5.S6", fmt: "mcq" }
    ],
    U6: [
      { sk: "U6.S1", fmt: "mcq" }, { sk: "U6.S1", fmt: "mcq" }, { sk: "U6.S1", fmt: "spr" },
      { sk: "U6.S2", fmt: "mcq" }, { sk: "U6.S2", fmt: "mcq" }, { sk: "U6.S2", fmt: "spr" },
      { sk: "U6.S3", fmt: "mcq" }, { sk: "U6.S3", fmt: "mcq" }, { sk: "U6.S3", fmt: "spr" },
      { sk: "U6.S4", fmt: "mcq" }, { sk: "U6.S4", fmt: "mcq" }, { sk: "U6.S4", fmt: "mcq" }, { sk: "U6.S4", fmt: "spr" },
      { sk: "U6.S5", fmt: "mcq" }, { sk: "U6.S5", fmt: "mcq" }
    ],
    CI2: [
      // 22 items (16 MCQ / 6 SPR): U4(8), U5(7), U6(7)
      { sk: "U4.S1", fmt: "mcq" }, { sk: "U4.S2", fmt: "mcq" }, { sk: "U4.S3", fmt: "spr" }, { sk: "U4.S4", fmt: "spr" },
      { sk: "U4.S5", fmt: "mcq" }, { sk: "U4.S5", fmt: "mcq" }, { sk: "U4.S6", fmt: "mcq" }, { sk: "U4.S7", fmt: "mcq" },
      { sk: "U5.S1", fmt: "spr" }, { sk: "U5.S2", fmt: "mcq" }, { sk: "U5.S3", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" },
      { sk: "U5.S4", fmt: "mcq" }, { sk: "U5.S5", fmt: "mcq" }, { sk: "U5.S6", fmt: "mcq" },
      { sk: "U6.S1", fmt: "mcq" }, { sk: "U6.S2", fmt: "spr" }, { sk: "U6.S3", fmt: "mcq" }, { sk: "U6.S3", fmt: "spr" },
      { sk: "U6.S4", fmt: "spr" }, { sk: "U6.S4", fmt: "mcq" }, { sk: "U6.S5", fmt: "mcq" }
    ],
    U7: [
      { sk: "U7.S1", fmt: "mcq" }, { sk: "U7.S1", fmt: "spr" }, { sk: "U7.S1", fmt: "spr" },
      { sk: "U7.S2", fmt: "mcq" }, { sk: "U7.S2", fmt: "mcq" }, { sk: "U7.S2", fmt: "mcq" },
      { sk: "U7.S3", fmt: "mcq" }, { sk: "U7.S3", fmt: "mcq" }, { sk: "U7.S3", fmt: "mcq" },
      { sk: "U7.S4", fmt: "mcq" }, { sk: "U7.S4", fmt: "spr" }, { sk: "U7.S4", fmt: "spr" },
      { sk: "U7.S5", fmt: "mcq" }, { sk: "U7.S5", fmt: "mcq" }, { sk: "U7.S5", fmt: "mcq" }
    ],
    U8: [
      { sk: "U8.S1", fmt: "mcq" }, { sk: "U8.S1", fmt: "mcq" }, { sk: "U8.S1", fmt: "spr" },
      { sk: "U8.S2", fmt: "mcq" }, { sk: "U8.S2", fmt: "mcq" }, { sk: "U8.S2", fmt: "spr" },
      { sk: "U8.S3", fmt: "mcq" }, { sk: "U8.S3", fmt: "mcq" }, { sk: "U8.S3", fmt: "mcq" },
      { sk: "U8.S4", fmt: "mcq" }, { sk: "U8.S4", fmt: "spr" }, { sk: "U8.S4", fmt: "spr" },
      { sk: "U8.S5", fmt: "mcq" }, { sk: "U8.S5", fmt: "mcq" }, { sk: "U8.S5", fmt: "mcq" }
    ],
    U9: [
      { sk: "U9.S1", fmt: "mcq" }, { sk: "U9.S1", fmt: "mcq" }, { sk: "U9.S1", fmt: "spr" },
      { sk: "U9.S2", fmt: "mcq" }, { sk: "U9.S2", fmt: "mcq" }, { sk: "U9.S2", fmt: "mcq" },
      { sk: "U9.S3", fmt: "mcq" }, { sk: "U9.S3", fmt: "spr" }, { sk: "U9.S3", fmt: "spr" },
      { sk: "U9.S4", fmt: "mcq" }, { sk: "U9.S4", fmt: "mcq" }, { sk: "U9.S4", fmt: "mcq" }
    ],
    MOD2H: [
      // 22 Band 6-7 items (16 MCQ / 6 SPR): 7 ALG, 8 ADV, 3 PSDA, 4 GEO
      { sk: "U1.S4", fmt: "mcq" }, { sk: "U1.S6", fmt: "spr" }, { sk: "U2.S1", fmt: "mcq" }, { sk: "U2.S3", fmt: "spr" },
      { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S4", fmt: "mcq" }, { sk: "U2.S5", fmt: "mcq" },
      { sk: "U3.S2", fmt: "mcq" }, { sk: "U3.S4", fmt: "spr" }, { sk: "U3.S6", fmt: "mcq" }, { sk: "U4.S3", fmt: "mcq" },
      { sk: "U4.S4", fmt: "spr" }, { sk: "U4.S5", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" }, { sk: "U5.S5", fmt: "mcq" },
      { sk: "U6.S4", fmt: "spr" }, { sk: "U7.S2", fmt: "mcq" }, { sk: "U7.S4", fmt: "mcq" },
      { sk: "U8.S2", fmt: "mcq" }, { sk: "U8.S4", fmt: "mcq" }, { sk: "U9.S1", fmt: "spr" }, { sk: "U9.S4", fmt: "mcq" }
    ],
    MOCK1: [
      // Module 1 (1-22: 8 ALG, 7 ADV, 4 PSDA, 3 GEO; 17 MCQ / 5 SPR)
      { sk: "U1.S1", fmt: "mcq" }, { sk: "U1.S2", fmt: "mcq" }, { sk: "U1.S3", fmt: "mcq" }, { sk: "U1.S5", fmt: "mcq" },
      { sk: "U1.S1", fmt: "spr" }, { sk: "U2.S1", fmt: "mcq" }, { sk: "U2.S2", fmt: "spr" }, { sk: "U2.S4", fmt: "mcq" },
      { sk: "U3.S1", fmt: "mcq" }, { sk: "U3.S3", fmt: "spr" }, { sk: "U3.S5", fmt: "mcq" }, { sk: "U4.S1", fmt: "mcq" },
      { sk: "U4.S2", fmt: "mcq" }, { sk: "U5.S1", fmt: "mcq" }, { sk: "U5.S3", fmt: "mcq" },
      { sk: "U6.S1", fmt: "mcq" }, { sk: "U6.S3", fmt: "spr" }, { sk: "U7.S1", fmt: "mcq" }, { sk: "U7.S3", fmt: "mcq" },
      { sk: "U8.S1", fmt: "mcq" }, { sk: "U8.S3", fmt: "mcq" }, { sk: "U9.S3", fmt: "spr" },
      // Module 2 (23-44: 7 ALG, 8 ADV, 3 PSDA, 4 GEO; 16 MCQ / 6 SPR)
      { sk: "U1.S4", fmt: "mcq" }, { sk: "U1.S6", fmt: "spr" }, { sk: "U1.S2", fmt: "mcq" }, { sk: "U2.S1", fmt: "spr" },
      { sk: "U2.S3", fmt: "mcq" }, { sk: "U2.S3", fmt: "spr" }, { sk: "U2.S5", fmt: "mcq" },
      { sk: "U3.S2", fmt: "mcq" }, { sk: "U3.S4", fmt: "spr" }, { sk: "U3.S6", fmt: "mcq" }, { sk: "U4.S3", fmt: "mcq" },
      { sk: "U4.S4", fmt: "spr" }, { sk: "U4.S5", fmt: "mcq" }, { sk: "U5.S4", fmt: "mcq" }, { sk: "U5.S5", fmt: "mcq" },
      { sk: "U6.S4", fmt: "mcq" }, { sk: "U7.S2", fmt: "mcq" }, { sk: "U7.S5", fmt: "mcq" },
      { sk: "U8.S2", fmt: "mcq" }, { sk: "U8.S4", fmt: "mcq" }, { sk: "U9.S1", fmt: "spr" }, { sk: "U9.S2", fmt: "mcq" }
    ]
  };
  ASSESSMENT_PLANS.FINAL = ASSESSMENT_PLANS.MOCK1.slice();

  function generateAssessment(assessmentId, form = "A") {
    const cfg = root.CourseConfig || {};
    const aDef = (cfg.assessments || []).find((a) => a.id === assessmentId) || {
      id: assessmentId,
      type: "unit",
      title: `Assessment ${assessmentId}`,
      openForms: ["A"],
      sections: null
    };
    const plan = ASSESSMENT_PLANS[assessmentId];
    if (!plan) {
      throw new Error(`No assessment plan defined for "${assessmentId}".`);
    }

    const items = [];
    const seenSigs = new Set();
    for (let idx = 0; idx < plan.length; idx++) {
      const entry = plan[idx];
      let prob = null;
      for (let retry = 0; retry < 40; retry++) {
        const assessSalt = assessmentId === "DIAG" ? "DIAG-v2" : assessmentId;
        const seedStr = retry === 0
          ? `sat-math:assess:${assessSalt}:${form}:${idx}`
          : `sat-math:assess:${assessSalt}:${form}:${idx}:retry:${retry}`;
        const cand = generate(entry.sk, hashSeed(seedStr), { surface: "desktop", forceFormat: entry.fmt });
        const sig = `${cand.promptText || ""}||${cand.promptLatex || ""}`;
        if (!seenSigs.has(sig)) {
          seenSigs.add(sig);
          prob = cand;
          break;
        }
        prob = cand;
      }
      const itemNumber = idx + 1;
      let sectionId = null;
      if (Array.isArray(aDef.sections)) {
        const sec = aDef.sections.find((s) => itemNumber >= s.itemStart && itemNumber <= s.itemEnd);
        sectionId = sec ? sec.id : aDef.sections[0].id;
      }
      items.push({
        itemNumber,
        sectionId,
        isSpiral: false,
        problem: prob,
        readinessDomain: prob.readinessDomain,
        keySteps: prob.steps || []
      });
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
  // 10. PUBLIC ENGINE API (`generate`, `generateTwin`, `grade`, `generateAssessment`)
  // =========================================================================

  function generate(skillId, rawSeed, options) {
    const opts = options || {};
    const surface = opts.surface === "mobile" ? "mobile" : (opts.surface === "print" ? "print" : "desktop");
    const seed = hashSeed(rawSeed !== undefined ? rawSeed : `${skillId}:default`);
    const rng = createRng(seed);
    const gen = GENERATORS[skillId];
    if (!gen) {
      throw new Error(`No generator registered for SAT Math skill "${skillId}".`);
    }
    return gen(rng, seed, surface, opts);
  }

  function generateTwin(problem) {
    if (!problem || !problem.skillId) return null;
    for (let attempt = 1; attempt <= 15; attempt++) {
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
      gcd, simpFrac, fracStr, fracLatex, signedTerm, fmtLinearLatex, fmtQuadLatex, fmtNum,
      sortNumericChoicesAsc, makeBalancedNumericChoices, makeVerbalChoices, findCorrectChoice,
      finalizeProblem, domainForUnit
    }
  };

  root.Engine = Engine;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = Engine;
  }
})(typeof window !== "undefined" ? window : globalThis);
