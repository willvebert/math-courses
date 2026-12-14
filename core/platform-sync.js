/**
 * Vebert Does Math — Platform Sync, Account-Scoped Storage & Universal Spiral Scheduler
 * File: core/platform-sync.js (v1.3.1 / v4.2)
 *
 * - D1 session auth client (/api/auth/me, /api/auth/login, /api/auth/logout).
 * - Strict user-scoped localStorage (`vdm_*_acct_<userId>_v1`) with clean sign-out isolation.
 * - Optimistic revision-based cloud sync (`PUT /api/learning/state`) with monotonic 409 conflict merge.
 * - Offline retry queue (`vdm_queue_*`, capped at 200) flushing before pull on reconnect.
 * - 5 explicit telemetry triggers: Lesson, Practice, Drill, Pin, Test.
 * - Deterministic `window.Spiral` scheduler (5-Layer Universal Spiraling Engine).
 * - `?review=` deep-link builder/parser & `.json` backup export/import.
 * - Zero polling timers, zero Google Sheets / Sync Codes / local PINs.
 */
(function (root) {
  "use strict";

  const MS_PER_DAY = 86_400_000;
  const GLOBAL_KEY = "vdm_global_v1";
  const LAST_SESSION_KEY = "vdm_last_session_v1";
  const GUEST_FLAG_KEY = "vdm_guest_preview_v1";
  const MAX_QUEUE_LEN = 200;
  const VISIBILITY_CLEAN_COOLDOWN_MS = 5 * 60 * 1000; // 5 min when no local edits
  const VISIBILITY_DIRTY_COOLDOWN_MS = 15 * 1000;     // 15 sec when local edits exist
  const VALID_EVENTS = new Set(["Lesson", "Practice", "Drill", "Pin", "Test"]);

  const DEFAULT_SPIRAL = Object.freeze({
    enabled: true,
    intervalsDays: [1, 3, 7, 14],
    warmUpCount: 5,
    practiceInterleaveEvery: 4,
    blindBadge: true,
    unitTestSpiralCount: 3,
    printSheetSpiralRatio: 0.25,
    mobileSpiralRatio: 0.70,
    includeUnit0InSpiral: false
  });

  // -------------------------------------------------------------------------
  // Deterministic Hash & PRNG Helpers (Matches 03-platform-data-contracts)
  // -------------------------------------------------------------------------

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

  function dateKeyUtc(nowMs) {
    return new Date(nowMs || Date.now()).toISOString().slice(0, 10);
  }

  function makeEventId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "ev_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1e9).toString(36);
  }

  // -------------------------------------------------------------------------
  // Safe Storage Adapter (Browser localStorage or In-Memory fallback for Node)
  // -------------------------------------------------------------------------

  function createMemoryStorage() {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => { map.set(k, String(v)); },
      removeItem: (k) => { map.delete(k); },
      clear: () => { map.clear(); }
    };
  }

  let storageAdapter = (function () {
    try {
      if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    } catch {
      // Fallback below
    }
    return createMemoryStorage();
  })();

  function setStorageAdapter(customStorage) {
    if (customStorage) storageAdapter = customStorage;
  }

  function readJson(key, fallback) {
    try {
      const raw = storageAdapter.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed === "object" ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      storageAdapter.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // Account-Scoped Key Builders
  // -------------------------------------------------------------------------

  function stateKey(courseId, userId) {
    if (!userId) return `vdm_guest_state_${courseId}_v1`;
    return `vdm_state_${courseId}_acct_${userId}_v1`;
  }

  function metaKey(courseId, userId) {
    if (!userId) return `vdm_guest_meta_${courseId}_v1`;
    return `vdm_meta_${courseId}_acct_${userId}_v1`;
  }

  function queueKey(courseId, userId) {
    if (!userId) return `vdm_guest_queue_${courseId}_v1`;
    return `vdm_queue_${courseId}_acct_${userId}_v1`;
  }

  function lastCourseKey(userId) {
    if (!userId) return "vdm_guest_last_course_v1";
    return `vdm_last_course_acct_${userId}_v1`;
  }

  function getLastCourse(userId) {
    const uid = getActiveUserId(userId);
    try {
      const val = storageAdapter.getItem(lastCourseKey(uid));
      return val ? String(val).trim() : "";
    } catch {
      return "";
    }
  }

  function setLastCourse(courseId, userId) {
    const uid = getActiveUserId(userId);
    const clean = String(courseId || "").trim();
    try {
      if (clean) storageAdapter.setItem(lastCourseKey(uid), clean);
      else storageAdapter.removeItem(lastCourseKey(uid));
    } catch {
      // Ignore storage quota errors
    }
    return clean;
  }

  function defaultState() {
    return {
      skills: {},
      dailyLog: {},
      pins: [],
      tests: {},
      inProgress: {},
      seenBankIds: [],
      _sync: { revision: 0, updatedAt: 0, dirty: false }
    };
  }

  function defaultMeta(courseConfig) {
    const units = courseConfig && Array.isArray(courseConfig.units) ? courseConfig.units : [];
    const firstUnit = units.length > 0 ? units[0].id : "";
    return {
      currentUnit: firstUnit,
      weeklyGoal: "",
      weeklyGoalUpdatedAt: 0,
      onboardingDone: false,
      scratchpadOpen: false,
      testFormat: "digital"
    };
  }

  function normalizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    return {
      skills: raw.skills && typeof raw.skills === "object" ? raw.skills : {},
      dailyLog: raw.dailyLog && typeof raw.dailyLog === "object" ? raw.dailyLog : {},
      pins: Array.isArray(raw.pins) ? raw.pins : [],
      tests: raw.tests && typeof raw.tests === "object" ? raw.tests : {},
      inProgress: raw.inProgress && typeof raw.inProgress === "object" ? raw.inProgress : {},
      seenBankIds: Array.isArray(raw.seenBankIds) ? raw.seenBankIds : [],
      _sync: {
        revision: Number(raw._sync && raw._sync.revision) || 0,
        updatedAt: Number(raw._sync && raw._sync.updatedAt) || 0,
        dirty: Boolean(raw._sync && raw._sync.dirty)
      }
    };
  }

  function stripSyncMeta(state) {
    const clean = normalizeState(state);
    return {
      skills: clean.skills,
      dailyLog: clean.dailyLog,
      pins: clean.pins,
      tests: clean.tests,
      inProgress: clean.inProgress,
      seenBankIds: clean.seenBankIds
    };
  }

  // -------------------------------------------------------------------------
  // Monotonic Conflict Merge (409 Conflict Resolution & Backup Imports)
  // -------------------------------------------------------------------------

  function mergeSkillRecord(a, b) {
    if (!a) return { ...b };
    if (!b) return { ...a };
    const aSeen = Number(a.lastSeen) || 0;
    const bSeen = Number(b.lastSeen) || 0;
    const newer = aSeen >= bSeen ? a : b;

    const misconceptions = {};
    const mKeys = new Set([
      ...Object.keys(a.misconceptions || {}),
      ...Object.keys(b.misconceptions || {})
    ]);
    for (const k of mKeys) {
      misconceptions[k] = Math.max(
        Number(a.misconceptions && a.misconceptions[k]) || 0,
        Number(b.misconceptions && b.misconceptions[k]) || 0
      );
    }

    return {
      status: Math.max(Number(a.status) || 0, Number(b.status) || 0),
      reps: Math.max(Number(a.reps) || 0, Number(b.reps) || 0),
      correct: Math.max(Number(a.correct) || 0, Number(b.correct) || 0),
      streak: Number(newer.streak) || 0,
      bestStreak: Math.max(Number(a.bestStreak) || 0, Number(b.bestStreak) || 0, Number(a.streak) || 0, Number(b.streak) || 0),
      leitnerBox: Number.isFinite(Number(newer.leitnerBox))
        ? Math.max(0, Math.min(3, Number(newer.leitnerBox)))
        : Math.max(Number(a.leitnerBox) || 0, Number(b.leitnerBox) || 0),
      lastSeen: Math.max(aSeen, bSeen),
      lessonDone: Boolean(a.lessonDone || b.lessonDone),
      misconceptions
    };
  }

  function mergeStates(localRaw, remoteRaw) {
    const local = normalizeState(localRaw);
    const remote = normalizeState(remoteRaw);

    // 1. Skills (monotonic max status/reps/correct, newest leitner/streak, union misconceptions)
    const skills = {};
    const skillIds = new Set([...Object.keys(local.skills), ...Object.keys(remote.skills)]);
    for (const id of skillIds) {
      skills[id] = mergeSkillRecord(local.skills[id], remote.skills[id]);
    }

    // 2. Daily Log (union of YYYY-MM-DD dates, max numeric counters)
    const dailyLog = {};
    const dates = new Set([...Object.keys(local.dailyLog), ...Object.keys(remote.dailyLog)]);
    for (const d of dates) {
      const ld = local.dailyLog[d] || {};
      const rd = remote.dailyLog[d] || {};
      dailyLog[d] = {
        reps: Math.max(Number(ld.reps) || 0, Number(rd.reps) || 0),
        correct: Math.max(Number(ld.correct) || 0, Number(rd.correct) || 0),
        minutes: Math.max(Number(ld.minutes) || 0, Number(rd.minutes) || 0),
        lessons: Math.max(Number(ld.lessons) || 0, Number(rd.lessons) || 0),
        sprints: Math.max(Number(ld.sprints) || 0, Number(rd.sprints) || 0)
      };
    }

    // 3. Pins (deduplicated union by id or skillId:seed; resolved wins)
    const pinMap = new Map();
    const allPins = [...remote.pins, ...local.pins];
    for (const p of allPins) {
      if (!p || typeof p !== "object") continue;
      const key = p.id ? String(p.id) : `${p.skillId || ""}:${p.seed || ""}`;
      if (!pinMap.has(key)) {
        pinMap.set(key, { ...p });
      } else {
        const prev = pinMap.get(key);
        const merged = {
          ...prev,
          ...p,
          resolved: Boolean(prev.resolved || p.resolved),
          resolvedAt: Math.max(Number(prev.resolvedAt) || 0, Number(p.resolvedAt) || 0) || undefined,
          note: (Number(p.createdAt) || 0) >= (Number(prev.createdAt) || 0) ? (p.note || prev.note || "") : (prev.note || p.note || "")
        };
        pinMap.set(key, merged);
      }
    }
    const pins = Array.from(pinMap.values()).sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));

    // 4. Tests (union of assessment keys; newest recordedAt or higher score wins)
    const tests = { ...remote.tests };
    for (const [k, lt] of Object.entries(local.tests)) {
      const rt = tests[k];
      if (!rt) {
        tests[k] = { ...lt };
      } else {
        const lTime = Number(lt && lt.recordedAt) || 0;
        const rTime = Number(rt && rt.recordedAt) || 0;
        if (lTime > rTime || (lTime === rTime && (Number(lt && lt.score) || 0) >= (Number(rt && rt.score) || 0))) {
          tests[k] = { ...lt };
        }
      }
    }

    // 5. In-progress snapshots (prefer newer updatedAt)
    const inProgress = { ...remote.inProgress };
    for (const [k, lv] of Object.entries(local.inProgress)) {
      const rv = inProgress[k];
      if (!rv || (Number(lv && lv.updatedAt) || 0) >= (Number(rv && rv.updatedAt) || 0)) {
        inProgress[k] = lv;
      }
    }

    // 6. Seen bank IDs (deduplicated union)
    const seenBankIds = Array.from(new Set([...remote.seenBankIds, ...local.seenBankIds]));

    return {
      skills,
      dailyLog,
      pins,
      tests,
      inProgress,
      seenBankIds,
      _sync: {
        revision: Math.max(local._sync.revision, remote._sync.revision),
        updatedAt: Math.max(local._sync.updatedAt, remote._sync.updatedAt),
        dirty: Boolean(local._sync.dirty)
      }
    };
  }

  function mergeMeta(localMeta, remoteMeta, courseConfig) {
    const def = defaultMeta(courseConfig);
    const l = localMeta && typeof localMeta === "object" ? localMeta : {};
    const r = remoteMeta && typeof remoteMeta === "object" ? remoteMeta : {};
    const lGoalTs = Number(l.weeklyGoalUpdatedAt) || 0;
    const rGoalTs = Number(r.weeklyGoalUpdatedAt) || 0;
    let weeklyGoal = "";
    let weeklyGoalUpdatedAt = Math.max(lGoalTs, rGoalTs);
    if (rGoalTs > lGoalTs) {
      weeklyGoal = String(r.weeklyGoal || "");
    } else if (lGoalTs > rGoalTs) {
      weeklyGoal = String(l.weeklyGoal || "");
    } else {
      weeklyGoal = r.weeklyGoal !== undefined && r.weeklyGoal !== "" ? String(r.weeklyGoal) : String(l.weeklyGoal || "");
    }
    return {
      currentUnit: l.currentUnit || r.currentUnit || def.currentUnit,
      weeklyGoal,
      weeklyGoalUpdatedAt,
      onboardingDone: Boolean(l.onboardingDone || r.onboardingDone),
      scratchpadOpen: Boolean(l.scratchpadOpen ?? r.scratchpadOpen ?? false),
      testFormat: (l.testFormat === "paper" || l.testFormat === "digital")
        ? l.testFormat
        : ((r.testFormat === "paper" || r.testFormat === "digital") ? r.testFormat : def.testFormat)
    };
  }

  // -------------------------------------------------------------------------
  // Universal 5-Layer Spiraling Engine (`window.Spiral`)
  // -------------------------------------------------------------------------

  function getSpiralConfig(courseConfig) {
    const custom = courseConfig && courseConfig.features && courseConfig.features.spiral;
    if (!custom || typeof custom !== "object") return { ...DEFAULT_SPIRAL };
    return {
      ...DEFAULT_SPIRAL,
      ...custom,
      intervalsDays: Array.isArray(custom.intervalsDays) && custom.intervalsDays.length > 0
        ? custom.intervalsDays.slice()
        : DEFAULT_SPIRAL.intervalsDays.slice()
    };
  }

  function flattenCourseSkills(courseConfig) {
    const units = courseConfig && Array.isArray(courseConfig.units) ? courseConfig.units : [];
    const list = [];
    for (let uIdx = 0; uIdx < units.length; uIdx++) {
      const u = units[uIdx];
      const uSkills = Array.isArray(u.skills) ? u.skills : [];
      const isUnit0 = u.number === 0 || u.unitNumber === 0 || /^U0\b/i.test(String(u.id || ""));
      for (const sk of uSkills) {
        list.push({
          skillId: sk.id,
          unitId: u.id,
          unitIndex: uIdx,
          isUnit0,
          skill: sk,
          unit: u
        });
      }
    }
    return list;
  }

  function scoreSpiralCandidate(skillId, skillState, intervalsDays, nowMs) {
    const intervals = Array.isArray(intervalsDays) && intervalsDays.length > 0
      ? intervalsDays
      : DEFAULT_SPIRAL.intervalsDays;
    const s = skillState || {};
    const box = Math.max(0, Math.min(intervals.length - 1, Number(s.leitnerBox) || 0));
    const intervalDays = intervals[box] || intervals[intervals.length - 1];
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const elapsedDays = s.lastSeen ? Math.max(0, (now - Number(s.lastSeen)) / MS_PER_DAY) : intervalDays;
    const overdueRatio = elapsedDays / intervalDays;
    const totalMistakes = Object.values(s.misconceptions || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
    const misconceptionWeight = 1 + Math.min(totalMistakes, 6) * 0.25;
    return {
      skillId,
      box,
      elapsedDays,
      overdueRatio,
      isDue: overdueRatio >= 1.0,
      priority: overdueRatio * misconceptionWeight
    };
  }

  function selectDueSkills(stateRaw, courseConfig, opts) {
    const options = opts && typeof opts === "object" ? opts : {};
    const cfg = getSpiralConfig(courseConfig);
    if (!cfg.enabled && !options.ignoreDisabled) return [];

    const state = normalizeState(stateRaw);
    const nowMs = Number.isFinite(options.nowMs) ? options.nowMs : Date.now();
    const limit = Number.isFinite(options.limit) ? Math.max(1, options.limit) : 5;
    const excludeIds = new Set(options.excludeSkillIds || []);
    const excludeUnit = options.excludeUnit || null;
    const includeUnseen = Boolean(options.includeUnseen);
    const onlyDue = Boolean(options.onlyDue);

    const flat = flattenCourseSkills(courseConfig);
    const maxUnitIndex = options.beforeUnitId
      ? flat.find((f) => f.unitId === options.beforeUnitId)?.unitIndex ?? Infinity
      : Infinity;

    const candidates = [];
    for (const entry of flat) {
      if (excludeIds.has(entry.skillId)) continue;
      if (excludeUnit && entry.unitId === excludeUnit) continue;
      if (!cfg.includeUnit0InSpiral && entry.isUnit0 && !options.allowUnit0) continue;
      if (entry.unitIndex >= maxUnitIndex) continue;

      const skState = state.skills[entry.skillId];
      const practiced = Boolean(skState && ((skState.reps || 0) > 0 || (skState.status || 0) > 0 || skState.lessonDone));
      if (!practiced && !includeUnseen) continue;
      if (options.onlyMastered && (!skState || skState.status !== 3)) continue;

      const scored = scoreSpiralCandidate(entry.skillId, skState, cfg.intervalsDays, nowMs);
      if (onlyDue && !scored.isDue) continue;

      candidates.push({
        ...scored,
        unitId: entry.unitId,
        unitIndex: entry.unitIndex,
        status: skState ? (Number(skState.status) || 0) : 0,
        lastSeen: skState ? (Number(skState.lastSeen) || 0) : 0
      });
    }

    candidates.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.skillId.localeCompare(b.skillId);
    });

    // Enforce unit diversity: first pass max 1 per distinct unit, second pass fills remaining
    const chosen = [];
    const seenUnits = new Set();
    const chosenIds = new Set();

    for (const c of candidates) {
      if (chosen.length >= limit) break;
      if (!seenUnits.has(c.unitId)) {
        seenUnits.add(c.unitId);
        chosenIds.add(c.skillId);
        chosen.push(c);
      }
    }
    for (const c of candidates) {
      if (chosen.length >= limit) break;
      if (!chosenIds.has(c.skillId)) {
        chosenIds.add(c.skillId);
        chosen.push(c);
      }
    }

    return chosen;
  }

  function buildWarmUpQueue(stateRaw, courseConfig, engine, opts) {
    const options = opts && typeof opts === "object" ? opts : {};
    const cfg = getSpiralConfig(courseConfig);
    const count = Number.isFinite(options.count) ? options.count : cfg.warmUpCount;
    const nowMs = Number.isFinite(options.nowMs) ? options.nowMs : Date.now();
    const surface = options.surface || "desktop";
    const currentUnitId = options.currentUnitId || null;
    const state = normalizeState(stateRaw);
    const flat = flattenCourseSkills(courseConfig);
    if (flat.length === 0 || !engine || typeof engine.generate !== "function") return [];

    const picked = [];
    const usedIds = new Set();

    function pickOne(list, role) {
      for (const item of list) {
        if (!item || usedIds.has(item.skillId)) continue;
        usedIds.add(item.skillId);
        picked.push({ skillId: item.skillId, unitId: item.unitId, slotRole: role });
        return true;
      }
      return false;
    }

    // Q1: Mastered confidence opener
    const mastered = selectDueSkills(state, courseConfig, {
      limit: 6,
      nowMs,
      onlyMastered: true
    });
    pickOne(mastered, "confidence_opener");

    // Q2-Q3: Overdue prior-unit skills
    const overduePrior = selectDueSkills(state, courseConfig, {
      limit: 8,
      nowMs,
      excludeUnit: currentUnitId,
      excludeSkillIds: Array.from(usedIds)
    });
    pickOne(overduePrior, "overdue_prior_1");
    pickOne(overduePrior, "overdue_prior_2");

    // Q4: Recent consolidation (practiced, most recently seen)
    const practicedAll = flat
      .filter((f) => state.skills[f.skillId] && (state.skills[f.skillId].reps || 0) > 0)
      .map((f) => ({
        skillId: f.skillId,
        unitId: f.unitId,
        lastSeen: Number(state.skills[f.skillId].lastSeen) || 0
      }))
      .sort((a, b) => b.lastSeen - a.lastSeen || a.skillId.localeCompare(b.skillId));
    pickOne(practicedAll, "recent_consolidation");

    // Q5: Earlier strategy skill or prereq
    const strategyCandidates = flat
      .filter((f) => f.skill && (f.skill.strategy || f.skill.mode === "strategy" || f.skill.mobileMode === "strategy" || f.isUnit0))
      .map((f) => ({ skillId: f.skillId, unitId: f.unitId }));
    pickOne(strategyCandidates, "strategy_or_prereq");

    // Backfill for early-course (Unit 0 / Unit 1) learners so Warm-Up always hits target count
    const anyDue = selectDueSkills(state, courseConfig, {
      limit: count + 5,
      nowMs,
      includeUnseen: true,
      allowUnit0: true,
      excludeSkillIds: Array.from(usedIds)
    });
    for (const c of anyDue) {
      if (picked.length >= count) break;
      pickOne([c], "early_course_backfill");
    }

    // If course has fewer skills than count, cycle deterministically
    let cycleIdx = 0;
    while (picked.length < count && flat.length > 0) {
      const f = flat[cycleIdx % flat.length];
      picked.push({ skillId: f.skillId, unitId: f.unitId, slotRole: "cycle_fill" });
      cycleIdx++;
    }

    const dayKey = options.dateKey || dateKeyUtc(nowMs);
    const courseId = (courseConfig && courseConfig.id) || "course";
    const queue = [];
    for (let i = 0; i < Math.min(count, picked.length); i++) {
      const slot = picked[i];
      const seed = hashSeed(`${courseId}:warmup:${dayKey}:${i}:${slot.skillId}`);
      const problem = engine.generate(slot.skillId, seed, { surface });
      queue.push({
        skillId: slot.skillId,
        unitId: slot.unitId,
        slotRole: slot.slotRole,
        isSpiral: true,
        blindBadge: Boolean(cfg.blindBadge),
        problem
      });
    }
    return queue;
  }

  function resolveSkillTools(skill, courseConfig) {
    if (skill && Array.isArray(skill.allowedTools)) return skill.allowedTools;
    if (courseConfig && courseConfig.features && Array.isArray(courseConfig.features.defaultTools)) {
      return courseConfig.features.defaultTools;
    }
    return [];
  }

  function isToolSubset(itemTools, allowedTools) {
    if (!Array.isArray(allowedTools)) return true;
    const set = new Set(allowedTools);
    const req = Array.isArray(itemTools) ? itemTools : [];
    for (const t of req) {
      if (!set.has(t)) return false;
    }
    return true;
  }

  function buildUnitSpiralTail(assessment, form, courseConfig, engine) {
    if (!assessment || assessment.type !== "unit") return [];
    const cfg = getSpiralConfig(courseConfig);
    if (!cfg.enabled || !cfg.unitTestSpiralCount) return [];

    const flat = flattenCourseSkills(courseConfig);
    const units = courseConfig && Array.isArray(courseConfig.units) ? courseConfig.units : [];
    const targetUnitId = assessment.unitId || assessment.unit || null;
    if (!targetUnitId) return [];

    const targetUnitIdx = units.findIndex((u) => u.id === targetUnitId);
    // Only Unit 2+ (non-Unit-0 index >= 1, i.e., at least one prior content unit)
    const priorContentUnits = units.slice(0, Math.max(0, targetUnitIdx)).filter((u) => {
      const isUnit0 = u.number === 0 || u.unitNumber === 0 || /^U0\b/i.test(String(u.id || ""));
      return cfg.includeUnit0InSpiral || !isUnit0;
    });
    if (priorContentUnits.length === 0) return [];

    const priorUnitIds = new Set(priorContentUnits.map((u) => u.id));
    let pool = flat.filter((f) => priorUnitIds.has(f.unitId));
    if (pool.length === 0) return [];

    // Calculator-gating safety when assessment.sections[] is present
    const sections = Array.isArray(assessment.sections) && assessment.sections.length > 0
      ? assessment.sections
      : null;
    const tailSection = sections ? sections[sections.length - 1] : null;
    const tailAllowedTools = tailSection && Array.isArray(tailSection.allowedTools)
      ? tailSection.allowedTools
      : (Array.isArray(assessment.allowedTools) ? assessment.allowedTools : null);

    if (tailAllowedTools) {
      const compatible = pool.filter((f) => isToolSubset(resolveSkillTools(f.skill, courseConfig), tailAllowedTools));
      if (compatible.length > 0) pool = compatible;
    }

    const courseId = (courseConfig && courseConfig.id) || "course";
    const masterSeed = hashSeed(`${courseId}:${assessment.id}:FORM-${form || "A"}`);
    const count = Math.min(cfg.unitTestSpiralCount, pool.length);

    // Deterministic spread across prior units (max 1 per skill, unit-diverse)
    const ranked = pool
      .map((entry) => ({
        entry,
        rank: hashSeed(`${masterSeed}:pool:${entry.skillId}`)
      }))
      .sort((a, b) => a.rank - b.rank);

    const selected = [];
    const usedUnits = new Set();
    const usedSkills = new Set();
    for (const r of ranked) {
      if (selected.length >= count) break;
      if (!usedUnits.has(r.entry.unitId)) {
        usedUnits.add(r.entry.unitId);
        usedSkills.add(r.entry.skillId);
        selected.push(r.entry);
      }
    }
    for (const r of ranked) {
      if (selected.length >= count) break;
      if (!usedSkills.has(r.entry.skillId)) {
        usedSkills.add(r.entry.skillId);
        selected.push(r.entry);
      }
    }

    const baseItemCount = Array.isArray(assessment.items) ? assessment.items.length : 0;
    const tailItems = [];
    for (let j = 0; j < selected.length; j++) {
      const entry = selected[j];
      const slotSeed = hashSeed(`${masterSeed}:spiral:${j}`);
      const problem = engine && typeof engine.generate === "function"
        ? engine.generate(entry.skillId, slotSeed, { surface: "desktop" })
        : null;
      if (!problem) continue;
      if (tailAllowedTools && !isToolSubset(problem.allowedTools, tailAllowedTools)) {
        problem.allowedTools = tailAllowedTools.slice();
      }
      tailItems.push({
        itemNumber: baseItemCount + j + 1,
        sectionId: tailSection ? tailSection.id : null,
        isSpiral: true,
        problem,
        readinessDomain: problem.readinessDomain || "SPIRAL",
        keySteps: Array.isArray(problem.steps) ? problem.steps : []
      });
    }
    return tailItems;
  }

  function getTuneUpSkills(stateRaw, courseConfig, nowMs) {
    const cfg = getSpiralConfig(courseConfig);
    const state = normalizeState(stateRaw);
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const maxInterval = cfg.intervalsDays[cfg.intervalsDays.length - 1] || 14;
    const flat = flattenCourseSkills(courseConfig);

    const due = [];
    for (const entry of flat) {
      const s = state.skills[entry.skillId];
      if (!s || s.status !== 3) continue;
      const elapsedDays = s.lastSeen ? Math.max(0, (now - Number(s.lastSeen)) / MS_PER_DAY) : maxInterval;
      if (elapsedDays >= maxInterval) {
        const scored = scoreSpiralCandidate(entry.skillId, s, cfg.intervalsDays, now);
        due.push({
          ...scored,
          unitId: entry.unitId,
          title: (entry.skill && entry.skill.title) || entry.skillId
        });
      }
    }
    due.sort((a, b) => b.overdueRatio - a.overdueRatio || a.skillId.localeCompare(b.skillId));
    return due;
  }

  // -------------------------------------------------------------------------
  // ?review= Deep Links
  // -------------------------------------------------------------------------

  function parseReviewParam(searchStr) {
    const raw = typeof searchStr === "string"
      ? searchStr
      : (typeof location !== "undefined" ? location.search : "");
    const params = new URLSearchParams(raw);
    const rev = params.get("review");
    if (!rev) return null;
    const colon = rev.lastIndexOf(":");
    if (colon <= 0) return null;
    const skillId = rev.slice(0, colon);
    const seed = Number(rev.slice(colon + 1));
    return {
      skillId,
      seed: Number.isFinite(seed) ? seed : hashSeed(rev.slice(colon + 1)),
      surface: params.get("m") === "mobile" ? "mobile" : "desktop",
      variant: params.get("v") || null,
      studentAnswer: params.get("ans") || "",
      note: params.get("note") || ""
    };
  }

  function buildReviewLink(opts) {
    const o = opts || {};
    const params = new URLSearchParams();
    params.set("review", `${o.skillId || ""}:${o.seed ?? 1}`);
    params.set("m", o.surface === "mobile" ? "mobile" : "desktop");
    if (o.variant) params.set("v", String(o.variant));
    if (o.ans) params.set("ans", String(o.ans).slice(0, 120));
    if (o.note) params.set("note", String(o.note).slice(0, 200));
    return `?${params.toString()}`;
  }

  // -------------------------------------------------------------------------
  // Runtime Auth & Cloud Sync Client (`window.Sync`)
  // -------------------------------------------------------------------------

  let currentUser = null;
  let guestMode = false;
  let lastTurnstileSiteKey = null;
  let lastSyncStatus = "idle"; // idle | syncing | synced | offline | error
  const mentorNotesByCourse = new Map();
  const statusListeners = new Set();

  function emitStatus(status, detail) {
    lastSyncStatus = status;
    for (const fn of statusListeners) {
      try { fn(status, detail); } catch { /* ignore listener errors */ }
    }
  }

  function onSyncStatus(fn) {
    if (typeof fn === "function") statusListeners.add(fn);
    return () => statusListeners.delete(fn);
  }

  function getTheme() {
    const g = readJson(GLOBAL_KEY, { theme: "light" });
    return g.theme === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    writeJson(GLOBAL_KEY, { theme: next });
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.setAttribute("data-theme", next);
    }
    return next;
  }

  function isGuestMode() {
    return guestMode || storageAdapter.getItem(GUEST_FLAG_KEY) === "1";
  }

  function setGuestMode(flag) {
    guestMode = Boolean(flag);
    if (guestMode) storageAdapter.setItem(GUEST_FLAG_KEY, "1");
    else storageAdapter.removeItem(GUEST_FLAG_KEY);
  }

  function getUser() {
    return currentUser;
  }

  function isAuthenticated() {
    return Boolean(currentUser && currentUser.id);
  }

  function isStaff() {
    return Boolean(
      currentUser &&
      !currentUser.mustChangePassword &&
      (currentUser.role === "admin" || currentUser.role === "tutor")
    );
  }

  function isAdmin() {
    return Boolean(
      currentUser &&
      !currentUser.mustChangePassword &&
      currentUser.role === "admin"
    );
  }

  function getActiveUserId(overrideUserId) {
    if (overrideUserId !== undefined) return overrideUserId;
    return currentUser ? currentUser.id : null;
  }

  async function apiFetch(path, options) {
    const opts = options || {};
    const headers = Object.assign({ "Accept": "application/json" }, opts.headers || {});
    if (opts.body && typeof opts.body === "string" && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(path, {
      method: opts.method || "GET",
      credentials: "same-origin",
      headers,
      body: opts.body
    });
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    return { status: res.status, ok: res.ok, data };
  }

  async function initSession() {
    try {
      const res = await apiFetch("/api/auth/me");
      if (res.ok && res.data) {
        lastTurnstileSiteKey = res.data.turnstileSiteKey || null;
        if (res.data.authenticated && res.data.user) {
          currentUser = res.data.user;
          setGuestMode(false);
          writeJson(LAST_SESSION_KEY, { ...currentUser, _cachedAt: Date.now() });
          return { authenticated: true, user: currentUser, turnstileSiteKey: lastTurnstileSiteKey };
        }
        currentUser = null;
        storageAdapter.removeItem(LAST_SESSION_KEY);
        return { authenticated: false, user: null, turnstileSiteKey: lastTurnstileSiteKey };
      }
      if (res.status >= 500) {
        const cached = readJson(LAST_SESSION_KEY, null);
        const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
        if (cached && cached.id && (!cached._cachedAt || (Date.now() - cached._cachedAt) < maxAgeMs)) {
          currentUser = cached;
          emitStatus("offline");
          return { authenticated: true, user: currentUser, offline: true, turnstileSiteKey: lastTurnstileSiteKey };
        }
      }
      currentUser = null;
      return { authenticated: false, user: null, turnstileSiteKey: lastTurnstileSiteKey };
    } catch {
      // Offline PWA boot fallback: reuse last verified non-sensitive identity (bounded TTL) until reconnect
      const cached = readJson(LAST_SESSION_KEY, null);
      const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      if (cached && cached.id && (!cached._cachedAt || (Date.now() - cached._cachedAt) < maxAgeMs)) {
        currentUser = cached;
        emitStatus("offline");
        return { authenticated: true, user: currentUser, offline: true, turnstileSiteKey: lastTurnstileSiteKey };
      }
      return { authenticated: false, user: null, offline: true, turnstileSiteKey: lastTurnstileSiteKey };
    }
  }

  async function login({ identifier, password, rememberMe, turnstileToken }) {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password, rememberMe: Boolean(rememberMe), turnstileToken: turnstileToken || "" })
    });
    if (res.ok && res.data && res.data.authenticated && res.data.user) {
      currentUser = res.data.user;
      setGuestMode(false);
      writeJson(LAST_SESSION_KEY, { ...currentUser, _cachedAt: Date.now() });
      return res.data;
    }
    return {
      authenticated: false,
      error: (res.data && res.data.error) || "Sign-in failed.",
      mustChangePassword: Boolean(res.data && res.data.mustChangePassword),
      changePasswordUrl: res.data && res.data.changePasswordUrl
    };
  }

  async function logout() {
    const prevUid = currentUser && currentUser.id ? String(currentUser.id) : null;
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session even if offline
    }
    currentUser = null;
    mentorNotesByCourse.clear();
    storageAdapter.removeItem(LAST_SESSION_KEY);
    // Clean up account-scoped localStorage keys on explicit sign-out for shared-device safety
    if (prevUid && typeof window !== "undefined" && window.localStorage) {
      try {
        const suffix = `_acct_${prevUid}_v1`;
        const toRemove = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith("vdm_") && k.endsWith(suffix)) toRemove.push(k);
        }
        toRemove.forEach((k) => storageAdapter.removeItem(k));
      } catch {
        // Ignore storage enumeration failures
      }
    }
    setGuestMode(false);
    emitStatus("idle");
  }

  let localWriteSeq = 0;
  function bumpLocalWriteSeq() {
    localWriteSeq += 1;
    return localWriteSeq;
  }

  function loadState(courseId, userId) {
    const uid = getActiveUserId(userId);
    return normalizeState(readJson(stateKey(courseId, uid), defaultState()));
  }

  function saveState(courseId, state, userId, markDirty = true) {
    const uid = getActiveUserId(userId);
    const norm = normalizeState(state);
    if (markDirty) {
      norm._sync.dirty = true;
      norm._sync.updatedAt = Date.now();
    }
    bumpLocalWriteSeq();
    writeJson(stateKey(courseId, uid), norm);
    return norm;
  }

  function loadMeta(courseId, courseConfig, userId) {
    const uid = getActiveUserId(userId);
    const def = defaultMeta(courseConfig);
    const saved = readJson(metaKey(courseId, uid), def);
    return { ...def, ...saved };
  }

  function saveMeta(courseId, meta, userId) {
    const uid = getActiveUserId(userId);
    bumpLocalWriteSeq();
    writeJson(metaKey(courseId, uid), meta);
    const st = loadState(courseId, uid);
    st._sync.dirty = true;
    st._sync.updatedAt = Date.now();
    writeJson(stateKey(courseId, uid), st);
    return meta;
  }

  function getQueue(courseId, userId) {
    const uid = getActiveUserId(userId);
    const arr = readJson(queueKey(courseId, uid), []);
    return Array.isArray(arr) ? arr : [];
  }

  function setQueue(courseId, events, userId) {
    const uid = getActiveUserId(userId);
    const capped = Array.isArray(events) ? events.slice(-MAX_QUEUE_LEN) : [];
    writeJson(queueKey(courseId, uid), capped);
    return capped;
  }

  function enqueue(courseId, eventInput) {
    if (!eventInput || !VALID_EVENTS.has(eventInput.eventType)) {
      throw new Error(`Sync.enqueue: invalid eventType "${eventInput && eventInput.eventType}"`);
    }
    const ev = {
      eventId: eventInput.eventId || makeEventId(),
      courseId,
      device: eventInput.device === "Phone" ? "Phone" : "Desktop",
      eventType: eventInput.eventType,
      subSkill: String(eventInput.subSkill || ""),
      reps: Number(eventInput.reps) || 0,
      accuracy: eventInput.accuracy === undefined ? null : eventInput.accuracy,
      topMisconception: String(eventInput.topMisconception || ""),
      reviewLink: String(eventInput.reviewLink || ""),
      elapsedMs: Number(eventInput.elapsedMs) || 0,
      meta: eventInput.meta && typeof eventInput.meta === "object" ? eventInput.meta : {},
      createdAt: Number(eventInput.createdAt) || Date.now()
    };

    if (!isAuthenticated()) {
      return Promise.resolve({ queued: false, guest: true, event: ev });
    }

    const q = getQueue(courseId);
    q.push(ev);
    setQueue(courseId, q);
    return syncNow(courseId, courseConfigCache.get(courseId)).catch(() => ({ queued: true, offline: true, event: ev }));
  }

  async function flushQueue(courseId) {
    if (!isAuthenticated()) return { flushed: 0 };
    const q = getQueue(courseId);
    if (q.length === 0) return { flushed: 0 };
    const res = await apiFetch("/api/learning/events", {
      method: "POST",
      body: JSON.stringify({ events: q })
    });
    if (res.ok) {
      const sentIds = new Set(q.map((e) => e.eventId));
      const remaining = getQueue(courseId).filter((e) => !sentIds.has(e.eventId));
      setQueue(courseId, remaining);
      return { flushed: q.length };
    }
    if (res.status === 401) {
      currentUser = null;
    }
    return { flushed: 0, status: res.status };
  }

  async function pushState(courseId, courseConfig) {
    if (!isAuthenticated()) return { ok: false, unauthenticated: true };
    const uid = currentUser.id;
    let state = loadState(courseId, uid);
    let meta = loadMeta(courseId, courseConfig, uid);
    const baseRevision = Number(state._sync && state._sync.revision) || 0;

    const sendPut = (st, mt, rev) => apiFetch("/api/learning/state", {
      method: "PUT",
      body: JSON.stringify({
        courseId,
        state: stripSyncMeta(st),
        meta: mt,
        baseRevision: rev
      })
    });

    let res = await sendPut(state, meta, baseRevision);

    if (res.status === 409 && res.data) {
      const mergedState = mergeStates(state, res.data.state || {});
      const mergedMeta = mergeMeta(meta, res.data.meta || {}, courseConfig);
      const serverRev = Number(res.data.revision) || 0;
      mergedState._sync = { revision: serverRev, updatedAt: Date.now(), dirty: true };
      writeJson(stateKey(courseId, uid), mergedState);
      writeJson(metaKey(courseId, uid), mergedMeta);

      // Single clean retry after monotonic merge
      res = await sendPut(mergedState, mergedMeta, serverRev);
      state = mergedState;
      meta = mergedMeta;
    }

    if (res.ok && res.data) {
      state._sync = {
        revision: Number(res.data.revision) || (baseRevision + 1),
        updatedAt: Number(res.data.updatedAt) || Date.now(),
        dirty: false
      };
      writeJson(stateKey(courseId, uid), state);
      return { ok: true, revision: state._sync.revision, state, meta };
    }
    return { ok: false, status: res.status };
  }

  async function pullState(courseId, courseConfig) {
    if (!isAuthenticated()) return { ok: false, unauthenticated: true };
    const uid = currentUser.id;
    const res = await apiFetch(`/api/learning/state?course=${encodeURIComponent(courseId)}`);
    if (!res.ok || !res.data) return { ok: false, status: res.status };

    const local = loadState(courseId, uid);
    const localMeta = loadMeta(courseId, courseConfig, uid);
    const remoteRev = Number(res.data.revision) || 0;
    const remoteState = normalizeState(res.data.state || {});
    remoteState._sync = {
      revision: remoteRev,
      updatedAt: Number(res.data.updatedAt) || 0,
      dirty: false
    };

    let finalState;
    let finalMeta;
    if (local._sync.dirty || local._sync.revision > remoteRev) {
      finalState = mergeStates(local, remoteState);
      finalState._sync.revision = Math.max(local._sync.revision, remoteRev);
      finalMeta = mergeMeta(localMeta, res.data.meta || {}, courseConfig);
    } else if (remoteRev > 0) {
      finalState = remoteState;
      finalMeta = mergeMeta(localMeta, res.data.meta || {}, courseConfig);
    } else {
      finalState = local;
      finalMeta = localMeta;
    }

    writeJson(stateKey(courseId, uid), finalState);
    writeJson(metaKey(courseId, uid), finalMeta);
    mentorNotesByCourse.set(courseId, res.data.mentorNote || null);

    return {
      ok: true,
      state: finalState,
      meta: finalMeta,
      revision: finalState._sync.revision,
      mentorNote: res.data.mentorNote || null
    };
  }

  const syncInFlightByCourse = new Map();
  const syncRescheduleByCourse = new Map();
  const syncRetryCountByCourse = new Map();
  const syncRetryTimerByCourse = new Map();
  const lastSyncAtByCourse = new Map();
  const courseConfigCache = new Map();

  function registerCourse(courseConfig) {
    if (courseConfig && courseConfig.id) {
      courseConfigCache.set(courseConfig.id, courseConfig);
    }
  }

  function mountTurnstile(slotEl, siteKey, onToken) {
    if (!slotEl || !siteKey || typeof document === "undefined") {
      return { reset() {}, getToken() { return ""; } };
    }
    let widgetId = null;
    let token = "";
    const render = () => {
      if (!root.turnstile) return;
      slotEl.classList.remove("hidden");
      if (widgetId !== null) {
        try { root.turnstile.reset(widgetId); } catch (_) {}
        return;
      }
      widgetId = root.turnstile.render(slotEl, {
        sitekey: siteKey,
        callback(t) {
          token = t || "";
          if (typeof onToken === "function") onToken(token);
        },
        "expired-callback"() {
          token = "";
          if (typeof onToken === "function") onToken("");
        }
      });
    };
    slotEl.classList.remove("hidden");
    if (root.turnstile) {
      render();
    } else if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
      const sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.async = true;
      sc.defer = true;
      sc.onload = render;
      document.head.appendChild(sc);
    } else {
      const checkTimer = setInterval(() => {
        if (root.turnstile) {
          clearInterval(checkTimer);
          render();
        }
      }, 150);
      setTimeout(() => clearInterval(checkTimer), 10000);
    }
    return {
      reset() {
        token = "";
        if (typeof onToken === "function") onToken("");
        if (root.turnstile && widgetId !== null) {
          try { root.turnstile.reset(widgetId); } catch (_) {}
        }
      },
      getToken() { return token; }
    };
  }

  function scheduleSyncRetry(courseId, courseConfig) {
    if (typeof setTimeout !== "function") return;
    const prevTimer = syncRetryTimerByCourse.get(courseId);
    if (prevTimer) clearTimeout(prevTimer);
    const count = Math.min(5, (syncRetryCountByCourse.get(courseId) || 0) + 1);
    syncRetryCountByCourse.set(courseId, count);
    const delayMs = Math.min(60_000, 2000 * Math.pow(2, count - 1));
    const timer = setTimeout(() => {
      syncRetryTimerByCourse.delete(courseId);
      if (isAuthenticated()) syncNow(courseId, courseConfig).catch(() => {});
    }, delayMs);
    syncRetryTimerByCourse.set(courseId, timer);
  }

  async function syncNow(courseId, courseConfig) {
    if (courseConfig && courseConfig.id) courseConfigCache.set(courseConfig.id, courseConfig);
    const resolvedConfig = courseConfig || courseConfigCache.get(courseId);
    if (!isAuthenticated()) return { ok: false, unauthenticated: true };
    const existing = syncInFlightByCourse.get(courseId);
    if (existing) {
      syncRescheduleByCourse.set(courseId, true);
      return existing;
    }

    emitStatus("syncing");
    const runPromise = (async () => {
      try {
        const uid = currentUser.id;
        const startWriteSeq = localWriteSeq;
        let state = loadState(courseId, uid);
        let meta = loadMeta(courseId, resolvedConfig, uid);
        const queuedEvents = getQueue(courseId, uid);
        const dirty = Boolean(state._sync && state._sync.dirty);
        const baseRevision = Number(state._sync && state._sync.revision) || 0;

        // Single-request combined sync (conserves Cloudflare Workers free-tier quota)
        const sendCombined = (st, mt, evs, isDirty, rev) => apiFetch("/api/learning/sync", {
          method: "POST",
          body: JSON.stringify({
            courseId,
            events: evs,
            dirty: isDirty,
            baseRevision: rev,
            ...(isDirty ? { state: stripSyncMeta(st), meta: mt } : {})
          })
        });

        let res = await sendCombined(state, meta, queuedEvents, dirty, baseRevision);

        // Fallback to legacy 3-step endpoints if running against an older backend
        if (res.status === 404) {
          await flushQueue(courseId);
          if (dirty) await pushState(courseId, courseConfig);
          const pulled = await pullState(courseId, courseConfig);
          if (pulled.ok) lastSyncAtByCourse.set(courseId, Date.now());
          emitStatus(pulled.ok ? "synced" : "error");
          return pulled;
        }

        // Events were accepted in the combined call (even on 409 state conflict)
        if ((res.ok || res.status === 409) && queuedEvents.length > 0) {
          const sentIds = new Set(queuedEvents.map((e) => e.eventId));
          const remaining = getQueue(courseId, uid).filter((e) => !sentIds.has(e.eventId));
          setQueue(courseId, remaining, uid);
        }

        // Single clean retry after monotonic merge on 409 revision conflict
        if (res.status === 409 && res.data) {
          const latestLocal = loadState(courseId, uid);
          const latestMeta = loadMeta(courseId, courseConfig, uid);
          const mergedState = mergeStates(latestLocal, res.data.state || {});
          const mergedMeta = mergeMeta(latestMeta, res.data.meta || {}, courseConfig);
          const serverRev = Number(res.data.revision) || 0;
          mergedState._sync = { revision: serverRev, updatedAt: Date.now(), dirty: true };
          writeJson(stateKey(courseId, uid), mergedState);
          writeJson(metaKey(courseId, uid), mergedMeta);

          res = await sendCombined(mergedState, mergedMeta, [], true, serverRev);
          state = mergedState;
          meta = mergedMeta;
        }

        if (res.status === 401) {
          currentUser = null;
          emitStatus("error");
          return { ok: false, status: 401 };
        }

        if (res.ok && res.data) {
          const d = res.data;
          const hadConcurrentLocalWrites = localWriteSeq !== startWriteSeq;
          const latestLocal = hadConcurrentLocalWrites ? loadState(courseId, uid) : state;
          const latestMeta = hadConcurrentLocalWrites ? loadMeta(courseId, courseConfig, uid) : meta;

          let finalState = latestLocal;
          let finalMeta = latestMeta;
          const serverRev = Number(d.revision) || baseRevision;

          if (dirty) {
            if (hadConcurrentLocalWrites) {
              finalState = mergeStates(latestLocal, state);
              finalState._sync = {
                revision: serverRev,
                updatedAt: Date.now(),
                dirty: true
              };
              syncRescheduleByCourse.set(courseId, true);
            } else {
              finalState._sync = {
                revision: serverRev,
                updatedAt: Number(d.updatedAt) || Date.now(),
                dirty: false
              };
            }
          } else if (!d.unchanged && d.state) {
            const remoteRev = Number(d.revision) || 0;
            const remoteState = normalizeState(d.state);
            remoteState._sync = {
              revision: remoteRev,
              updatedAt: Number(d.updatedAt) || 0,
              dirty: false
            };
            if (hadConcurrentLocalWrites || latestLocal._sync.revision > remoteRev) {
              finalState = mergeStates(latestLocal, remoteState);
              finalState._sync.revision = Math.max(latestLocal._sync.revision, remoteRev);
              finalState._sync.dirty = hadConcurrentLocalWrites || Boolean(latestLocal._sync.dirty);
              finalMeta = mergeMeta(latestMeta, d.meta || {}, courseConfig);
              if (finalState._sync.dirty) syncRescheduleByCourse.set(courseId, true);
            } else if (remoteRev > 0) {
              finalState = remoteState;
              finalMeta = mergeMeta(latestMeta, d.meta || {}, courseConfig);
            }
          }

          writeJson(stateKey(courseId, uid), finalState);
          writeJson(metaKey(courseId, uid), finalMeta);
          if (d.mentorNote !== undefined) {
            mentorNotesByCourse.set(courseId, d.mentorNote || null);
          }
          syncRetryCountByCourse.delete(courseId);
          lastSyncAtByCourse.set(courseId, Date.now());
          emitStatus("synced");
          return {
            ok: true,
            state: finalState,
            meta: finalMeta,
            revision: finalState._sync.revision,
            mentorNote: mentorNotesByCourse.get(courseId) || null
          };
        }

        if (res.status === 413 && queuedEvents.length > 0) {
          // Flush events independently even if state snapshot is oversized
          await flushQueue(courseId).catch(() => {});
        }
        if (res.status >= 500 || res.status === 429 || res.status === 409) {
          scheduleSyncRetry(courseId, courseConfig);
        }
        emitStatus("error");
        return { ok: false, status: res.status };
      } catch {
        emitStatus("offline");
        scheduleSyncRetry(courseId, courseConfig);
        return { ok: false, offline: true };
      } finally {
        syncInFlightByCourse.delete(courseId);
        if (syncRescheduleByCourse.get(courseId)) {
          syncRescheduleByCourse.delete(courseId);
          if (isAuthenticated()) {
            const cachedCfg = resolvedConfig || courseConfigCache.get(courseId);
            setTimeout(() => { syncNow(courseId, cachedCfg).catch(() => {}); }, 150);
          }
        }
      }
    })();
    syncInFlightByCourse.set(courseId, runPromise);
    return runPromise;
  }

  function bindAutoSync(courseId, courseConfig, onUpdate) {
    if (typeof window === "undefined") return () => {};
    const trigger = (force) => {
      if (!isAuthenticated()) return;
      if (!force) {
        const local = loadState(courseId);
        const hasPending = Boolean((local._sync && local._sync.dirty) || getQueue(courseId).length > 0);
        const lastAt = lastSyncAtByCourse.get(courseId) || 0;
        const cooldown = hasPending ? VISIBILITY_DIRTY_COOLDOWN_MS : VISIBILITY_CLEAN_COOLDOWN_MS;
        if (Date.now() - lastAt < cooldown) return;
      }
      syncNow(courseId, courseConfig).then((res) => {
        if (res && res.ok && typeof onUpdate === "function") onUpdate(res);
      });
    };
    const onOnline = () => trigger(true);
    const onVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        trigger(false);
      }
    };
    const onStorage = (ev) => {
      if (!ev || !ev.key) return;
      if (ev.key === LAST_SESSION_KEY && !ev.newValue) {
        currentUser = null;
        emitStatus("idle");
        return;
      }
      if (ev.key.startsWith(`vdm_state_${courseId}_`) && typeof onUpdate === "function") {
        onUpdate({ ok: true, crossTab: true, state: loadState(courseId), meta: loadMeta(courseId, courseConfig) });
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("storage", onStorage);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("storage", onStorage);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }

  function getMentorNote(courseId) {
    return mentorNotesByCourse.get(courseId) || null;
  }

  async function dismissMentorNote(noteId, courseId) {
    if (!isAuthenticated() || !noteId) return { ok: false };
    const res = await apiFetch(`/api/learning/notes/${encodeURIComponent(noteId)}/dismiss`, {
      method: "POST"
    });
    if (res.ok && courseId) mentorNotesByCourse.set(courseId, null);
    return { ok: res.ok };
  }

  // -------------------------------------------------------------------------
  // Local .json Backup Export / Import
  // -------------------------------------------------------------------------

  function exportBackupJson(courseId, courseConfig) {
    const state = stripSyncMeta(loadState(courseId));
    const meta = loadMeta(courseId, courseConfig);
    return JSON.stringify({
      format: "vdm-learning-backup-v1",
      exportedAt: Date.now(),
      courseId,
      state,
      meta
    }, null, 2);
  }

  function importBackupJson(courseId, rawJson, courseConfig) {
    const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
    if (!parsed || typeof parsed !== "object" || !parsed.state) {
      throw new Error("Invalid backup file format.");
    }
    if (parsed.courseId && parsed.courseId !== courseId) {
      throw new Error(`Backup is for course "${parsed.courseId}", not "${courseId}".`);
    }
    const merged = mergeStates(loadState(courseId), parsed.state);
    merged._sync.dirty = true;
    merged._sync.updatedAt = Date.now();
    saveState(courseId, merged, undefined, true);
    if (parsed.meta) {
      const mergedMeta = mergeMeta(loadMeta(courseId, courseConfig), parsed.meta, courseConfig);
      saveMeta(courseId, mergedMeta);
    }
    return merged;
  }

  // -------------------------------------------------------------------------
  // Staff / Tutor API Helpers
  // -------------------------------------------------------------------------

  async function fetchRoster(courseId) {
    const query = courseId ? `?course=${encodeURIComponent(courseId)}` : "";
    return apiFetch(`/api/staff/learning/roster${query}`);
  }

  async function fetchStudentSnapshot(userId, courseId) {
    const query = courseId ? `?course=${encodeURIComponent(courseId)}` : "";
    return apiFetch(`/api/staff/learning/student/${encodeURIComponent(userId)}${query}`);
  }

  async function updateStudentGoal(userId, payload) {
    return apiFetch(`/api/staff/learning/student/${encodeURIComponent(userId)}/goal`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  }

  async function postMentorNote(payload) {
    return apiFetch("/api/staff/learning/notes", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async function savePortfolioScores(payload) {
    return apiFetch("/api/staff/learning/portfolio", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async function fetchAdminUsage() {
    return apiFetch("/api/admin/usage");
  }

  // -------------------------------------------------------------------------
  // Public Exports
  // -------------------------------------------------------------------------

  const Spiral = {
    DEFAULT_SPIRAL,
    getConfig: getSpiralConfig,
    scoreSpiralCandidate,
    selectDueSkills,
    buildWarmUpQueue,
    buildUnitSpiralTail,
    getTuneUpSkills
  };

  const Sync = {
    hashSeed,
    stateKey,
    metaKey,
    queueKey,
    getLastCourse,
    setLastCourse,
    defaultState,
    defaultMeta,
    normalizeState,
    mergeStates,
    mergeMeta,
    setStorageAdapter,
    getTheme,
    setTheme,
    isGuestMode,
    setGuestMode,
    initSession,
    login,
    logout,
    getUser,
    isAuthenticated,
    isStaff,
    isAdmin,
    loadState,
    saveState,
    loadMeta,
    saveMeta,
    getQueue,
    setQueue,
    enqueue,
    flushQueue,
    pushState,
    pullState,
    syncNow,
    bindAutoSync,
    onSyncStatus,
    getSyncStatus: () => lastSyncStatus,
    getMentorNote,
    dismissMentorNote,
    parseReviewParam,
    buildReviewLink,
    exportBackupJson,
    importBackupJson,
    registerCourse,
    mountTurnstile,
    fetchRoster,
    fetchStudentSnapshot,
    updateStudentGoal,
    postMentorNote,
    savePortfolioScores,
    fetchAdminUsage
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Sync, Spiral, hashSeed };
  }
  if (root) {
    root.Sync = Sync;
    root.Spiral = Spiral;
  }
})(typeof window !== "undefined" ? window : globalThis);
