/**
 * Vebert Does Math — Staff Student Tracking Workspace (`core/students.js`)
 *
 * Free-tier optimized:
 * - Boots in 1 Worker request (`GET /api/staff/learning/roster` includes `user`).
 * - 100% client-side search, status filter, and course filter (0 Worker requests).
 * - On-demand student snapshots cached in tab memory per `(userId, courseId)`.
 * - Defaults each student to the course they were most recently working on.
 * - Zero background polling timers.
 */
(function () {
  "use strict";

  const cfg = window.SiteConfig || {};
  const Sync = window.Sync;
  const $ = (id) => document.getElementById(id);

  const courses = Array.isArray(cfg.courses) ? cfg.courses : [];
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const defaultFallbackCourseId = (courses.find((c) => c.status !== "coming-soon") || courses[0] || { id: "act-math" }).id;

  const VALID_TABS = new Set(["overview", "progress", "pins", "activity", "notes"]);

  let currentUser = null;
  let allStudents = [];
  let selectedUserId = null;
  let selectedCourseId = "";
  let activeTab = "overview";
  let eventTypeFilter = "ALL";
  let detailRequestSeq = 0;

  // Client-side tab memory cache: key = `${userId}:${courseId}` (and `${userId}:__auto__` -> resolved courseId)
  const snapshotCache = new Map();
  const autoCourseByUser = new Map();

  if ($("staff-site-name")) $("staff-site-name").textContent = cfg.siteName || "Vebert Does Math";
  if ($("staff-footer-text")) $("staff-footer-text").textContent = cfg.footerHtml || "";
  if (cfg.practiceSiteUrl) {
    const base = cfg.practiceSiteUrl.replace(/\/+$/, "");
    if ($("staff-practice-link")) $("staff-practice-link").href = base + "/students";
    if ($("manage-accounts-link")) $("manage-accounts-link").href = base + "/students";
  }

  function updateThemeBtn() {
    const btn = $("staff-theme-toggle");
    if (!btn) return;
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    btn.textContent = cur === "dark" ? "Light Mode" : "Dark Mode";
  }
  updateThemeBtn();
  if ($("staff-theme-toggle")) {
    $("staff-theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      if (Sync && typeof Sync.setTheme === "function") Sync.setTheme(next);
      else document.documentElement.setAttribute("data-theme", next);
      updateThemeBtn();
    });
  }

  // Populate course filter dropdown
  const courseFilterEl = $("student-course-filter");
  if (courseFilterEl) {
    courses.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.title || c.id;
      courseFilterEl.appendChild(opt);
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function courseLabel(courseId) {
    if (!courseId) return "No course yet";
    const c = courseById.get(courseId);
    return c ? (c.title || c.id) : courseId;
  }

  function courseDeskHref(courseId) {
    const c = courseById.get(courseId);
    return (c && c.path) || `./courses/${encodeURIComponent(courseId)}/index.html`;
  }

  function fmtDate(ms) {
    if (!ms) return "—";
    try {
      return new Date(Number(ms)).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return "—";
    }
  }

  function fmtDateTime(ms) {
    if (!ms) return "Never";
    try {
      return new Date(Number(ms)).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });
    } catch {
      return "—";
    }
  }

  function fmtDuration(ms) {
    const s = Math.round((Number(ms) || 0) / 1000);
    if (s <= 0) return "—";
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem ? `${m}m ${rem}s` : `${m}m`;
  }

  function studentStatusInfo(st) {
    if (st.disabled) return { key: "disabled", label: "Disabled", pill: "pill-crimson" };
    if (st.pendingActivation) return { key: "pending", label: "Pending", pill: "pill-amber" };
    if (st.expired) return { key: "inactive", label: "Inactive 90d", pill: "pill-slate" };
    return { key: "active", label: "Active", pill: "pill-teal" };
  }

  function readRoute() {
    const q = new URLSearchParams(window.location.search);
    const tab = q.get("tab") || "overview";
    return {
      student: q.get("student") || "",
      course: q.get("course") || "",
      tab: VALID_TABS.has(tab) ? tab : "overview"
    };
  }

  function syncRoute(mode) {
    const q = new URLSearchParams();
    if (selectedUserId) {
      q.set("student", selectedUserId);
      if (selectedCourseId) q.set("course", selectedCourseId);
      if (activeTab && activeTab !== "overview") q.set("tab", activeTab);
    }
    const next = q.toString() ? `${window.location.pathname}?${q.toString()}` : window.location.pathname;
    if (mode === "push") window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
  }

  function renderUserSlot(user) {
    const slot = $("staff-user-slot");
    if (!slot) return;
    slot.textContent = "";
    if (!user) return;

    const menu = el("details", "workspace-account-menu");
    menu.appendChild(el("summary", "", user.displayName || user.username || "Account"));
    const panel = el("div", "workspace-account-panel");

    const head = el("div", "workspace-account-header");
    head.appendChild(el("strong", "", user.displayName || user.username));
    head.appendChild(el("span", "pill pill-indigo", user.role === "admin" ? "Admin" : (cfg.mentorLabel || "Tutor")));
    panel.appendChild(head);

    const hubLink = el("a", "account-panel-item", "Course Hub");
    hubLink.href = "./index.html?catalog=1";
    panel.appendChild(hubLink);

    const themeItem = el("button", "account-panel-item", (document.documentElement.getAttribute("data-theme") || "light") === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
    themeItem.type = "button";
    themeItem.addEventListener("click", () => {
      const next = (document.documentElement.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark";
      if (Sync && typeof Sync.setTheme === "function") Sync.setTheme(next);
      else document.documentElement.setAttribute("data-theme", next);
      themeItem.textContent = next === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
      menu.open = false;
    });
    panel.appendChild(themeItem);

    if (cfg.practiceSiteUrl) {
      const settingsLink = el("a", "account-panel-item", "Account settings ↗");
      settingsLink.href = cfg.practiceSiteUrl.replace(/\/+$/, "") + "/change-password";
      settingsLink.target = "_blank";
      settingsLink.rel = "noopener noreferrer";
      panel.appendChild(settingsLink);
    }

    panel.appendChild(el("div", "account-panel-divider"));
    const signOutBtn = el("button", "account-panel-item", "Sign out");
    signOutBtn.type = "button";
    signOutBtn.addEventListener("click", () => {
      menu.open = false;
      if (Sync && typeof Sync.logout === "function") {
        Sync.logout().finally(() => window.location.replace("./index.html?catalog=1"));
      } else {
        window.location.replace("./index.html?catalog=1");
      }
    });
    panel.appendChild(signOutBtn);

    menu.appendChild(panel);
    slot.appendChild(menu);

    if ($("staff-subnav")) $("staff-subnav").classList.remove("hidden");
    if ($("nav-admin-usage")) {
      $("nav-admin-usage").classList.toggle("hidden", user.role !== "admin");
    }
  }

  document.addEventListener("pointerdown", (e) => {
    const slot = $("staff-user-slot");
    const menu = slot && slot.querySelector("details");
    if (menu && menu.open && !menu.contains(e.target)) menu.open = false;
  }, true);

  function showGate(title, message) {
    $("students-shell").classList.add("hidden");
    $("staff-access-gate").classList.remove("hidden");
    $("staff-gate-title").textContent = title;
    $("staff-gate-message").textContent = message;
  }

  function setMobilePane(showDetail) {
    const layout = $("student-layout");
    if (!layout) return;
    layout.classList.toggle("mobile-detail", Boolean(showDetail));
    layout.classList.toggle("mobile-directory", !showDetail);
  }

  // -------------------------------------------------------------------------
  // Student Directory (100% client-side search & filter)
  // -------------------------------------------------------------------------

  function filteredStudents() {
    const q = String(($("student-search") && $("student-search").value) || "").trim().toLowerCase();
    const statusFilter = ($("student-status-filter") && $("student-status-filter").value) || "all";
    const courseFilter = ($("student-course-filter") && $("student-course-filter").value) || "all";

    return allStudents.filter((st) => {
      if (q) {
        const hay = `${st.displayName || ""} ${st.username || ""} ${st.loginEmail || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter === "pins") {
        if (!st.unresolvedPins) return false;
      } else if (statusFilter === "tuneup") {
        if (!st.tuneUpCount) return false;
      } else if (statusFilter !== "all") {
        if (studentStatusInfo(st).key !== statusFilter) return false;
      }
      if (courseFilter !== "all") {
        if (st.activeCourseId !== courseFilter) return false;
      }
      return true;
    });
  }

  function renderStudentList() {
    const listEl = $("student-list");
    const statusEl = $("student-list-status");
    if (!listEl || !statusEl) return;

    const visible = filteredStudents();
    const q = String(($("student-search") && $("student-search").value) || "").trim();
    statusEl.textContent =
      `${visible.length} of ${allStudents.length} student${allStudents.length === 1 ? "" : "s"}` +
      (q ? " matching search" : "") +
      " · Sorted by activity";

    listEl.textContent = "";
    if (visible.length === 0) {
      listEl.appendChild(el("p", "muted student-list-empty", "No students match the current filters."));
      return;
    }

    visible.forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "student-list-item" + (st.userId === selectedUserId ? " active" : "");
      btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-current", st.userId === selectedUserId ? "true" : "false");

      const topRow = el("div", "student-list-top");
      topRow.appendChild(el("strong", "student-list-name", st.displayName || st.username));
      const info = studentStatusInfo(st);
      if (info.key !== "active") {
        topRow.appendChild(el("span", `pill ${info.pill}`, info.label));
      } else if (st.activeCourseId) {
        topRow.appendChild(el("span", "pill pill-teal", courseLabel(st.activeCourseId)));
      }
      btn.appendChild(topRow);

      const ident = st.loginEmail || `@${st.username}`;
      const actText = st.lastActivityAt ? `Active ${fmtDate(st.lastActivityAt)}` : "No synced activity";
      btn.appendChild(el("span", "student-list-meta", `${ident} · ${actText}`));

      const badges = el("div", "student-list-badges");
      if (st.unresolvedPins > 0) {
        badges.appendChild(el("span", "pill pill-crimson", `${st.unresolvedPins} pin${st.unresolvedPins === 1 ? "" : "s"}`));
      }
      if (st.tuneUpCount > 0) {
        badges.appendChild(el("span", "pill pill-amber", `${st.tuneUpCount} tune-up`));
      }
      if (st.masteredCount > 0) {
        badges.appendChild(el("span", "pill pill-slate", `${st.masteredCount} mastered`));
      }
      if (badges.childNodes.length > 0) btn.appendChild(badges);

      btn.addEventListener("click", () => {
        selectStudent(st.userId, "", "overview", true);
      });
      listEl.appendChild(btn);
    });
  }

  // -------------------------------------------------------------------------
  // Student Detail Loader (On-demand + Tab Memory Cache)
  // -------------------------------------------------------------------------

  async function selectStudent(userId, explicitCourseId, tab, pushHistory) {
    selectedUserId = userId;
    activeTab = VALID_TABS.has(tab) ? tab : "overview";
    eventTypeFilter = "ALL";
    setMobilePane(true);
    renderStudentList();

    const targetCourse = explicitCourseId || autoCourseByUser.get(userId) || "";
    const cacheKey = targetCourse ? `${userId}:${targetCourse}` : null;

    if (cacheKey && snapshotCache.has(cacheKey)) {
      const cached = snapshotCache.get(cacheKey);
      selectedCourseId = cached.courseId || targetCourse || defaultFallbackCourseId;
      syncRoute(pushHistory ? "push" : "replace");
      renderStudentDetail(cached);
      return;
    }

    await fetchAndRenderStudent(userId, explicitCourseId, false, pushHistory);
  }

  async function fetchAndRenderStudent(userId, explicitCourseId, forceRefresh, pushHistory) {
    const mainEl = $("student-progress-main");
    const reqId = ++detailRequestSeq;

    if (!forceRefresh) {
      mainEl.textContent = "";
      mainEl.appendChild(el("div", "student-progress-empty", "Loading student snapshot…"));
    }

    try {
      const query = explicitCourseId ? `?course=${encodeURIComponent(explicitCourseId)}` : "";
      const res = await fetch(`/api/staff/learning/student/${encodeURIComponent(userId)}${query}`, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" }
      });

      let data = null;
      try { data = await res.json(); } catch { data = null; }
      if (reqId !== detailRequestSeq) return;

      if (!res.ok || !data) {
        mainEl.textContent = "";
        mainEl.appendChild(el("div", "alert alert-error", (data && data.error) || "Unable to load student snapshot."));
        return;
      }

      const resolvedCourse = data.courseId || explicitCourseId || defaultFallbackCourseId;
      data.courseId = resolvedCourse;
      selectedCourseId = resolvedCourse;

      if (!explicitCourseId) {
        autoCourseByUser.set(userId, resolvedCourse);
      }
      snapshotCache.set(`${userId}:${resolvedCourse}`, data);
      syncRoute(pushHistory ? "push" : "replace");
      renderStudentDetail(data);
    } catch {
      if (reqId !== detailRequestSeq) return;
      mainEl.textContent = "";
      mainEl.appendChild(el("div", "alert alert-error", "Network error loading student snapshot."));
    }
  }

  // -------------------------------------------------------------------------
  // Student Detail Rendering (5 Tabs)
  // -------------------------------------------------------------------------

  function computeSkillSummary(state, nowMs) {
    const skills = state && state.skills && typeof state.skills === "object" ? state.skills : {};
    const pins = Array.isArray(state && state.pins) ? state.pins : [];
    const dailyLog = state && state.dailyLog && typeof state.dailyLog === "object" ? state.dailyLog : {};

    let activeDays7 = 0;
    const last7Days = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(nowMs - d * 86400000);
      const key = dt.toISOString().slice(0, 10);
      const entry = dailyLog[key] || {};
      const active = (entry.reps || 0) > 0 || (entry.minutes || 0) > 0 || (entry.lessons || 0) > 0;
      if (active) activeDays7++;
      last7Days.push({
        date: key,
        label: dt.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
        reps: Number(entry.reps) || 0,
        correct: Number(entry.correct) || 0,
        minutes: Number(entry.minutes) || 0,
        lessons: Number(entry.lessons) || 0,
        active
      });
    }

    const unresolvedPins = pins.filter((p) => p && !p.resolved);
    const resolvedPins = pins.filter((p) => p && p.resolved);

    const skillRows = [];
    const tuneUps = [];
    let masteredCount = 0;
    let practicingCount = 0;

    for (const [skillId, s] of Object.entries(skills)) {
      if (!s || typeof s !== "object") continue;
      const status = Number(s.status) || 0;
      const reps = Number(s.reps) || 0;
      const correct = Number(s.correct) || 0;
      const lastSeen = Number(s.lastSeen) || 0;
      const elapsedDays = lastSeen ? Math.max(0, (nowMs - lastSeen) / 86400000) : null;
      if (status === 3) {
        masteredCount++;
        if (elapsedDays !== null && elapsedDays >= 14) {
          tuneUps.push({ skillId, elapsedDays, lastSeen, leitnerBox: Number(s.leitnerBox) || 0 });
        }
      } else if (status >= 1 || reps > 0) {
        practicingCount++;
      }
      const misconceptions = Object.entries(s.misconceptions || {})
        .filter(([, count]) => Number(count) > 0)
        .sort((a, b) => Number(b[1]) - Number(a[1]));

      skillRows.push({
        skillId,
        status,
        reps,
        correct,
        accuracy: reps > 0 ? correct / reps : null,
        leitnerBox: Number(s.leitnerBox) || 0,
        lastSeen,
        elapsedDays,
        lessonDone: Boolean(s.lessonDone),
        misconceptions
      });
    }

    skillRows.sort((a, b) => b.lastSeen - a.lastSeen || a.skillId.localeCompare(b.skillId));
    tuneUps.sort((a, b) => b.elapsedDays - a.elapsedDays || a.skillId.localeCompare(b.skillId));

    return {
      activeDays7,
      last7Days,
      unresolvedPins,
      resolvedPins,
      skillRows,
      tuneUps,
      masteredCount,
      practicingCount
    };
  }

  function renderStudentDetail(snap) {
    const mainEl = $("student-progress-main");
    if (!mainEl) return;
    mainEl.textContent = "";

    const student = snap.student || {};
    const stState = Sync ? Sync.normalizeState(snap.state) : (snap.state || {});
    const stMeta = snap.meta && typeof snap.meta === "object" ? snap.meta : {};
    const nowMs = Date.now();
    const summary = computeSkillSummary(stState, nowMs);
    const info = studentStatusInfo(student);
    const syncedSet = new Set((snap.syncedCourses || []).map((c) => c.courseId));

    // Mobile back button
    const mobileBack = el("button", "btn btn-ghost btn-sm mobile-only-back", "← All students");
    mobileBack.type = "button";
    mobileBack.addEventListener("click", () => setMobilePane(false));
    mainEl.appendChild(mobileBack);

    // Header
    const header = el("div", "student-detail-header");
    const titleCol = el("div", "student-detail-title");
    const nameRow = el("div", "student-detail-name-row");
    nameRow.appendChild(el("h2", "", student.displayName || student.username || "Student"));
    nameRow.appendChild(el("span", `pill ${info.pill}`, info.label));
    titleCol.appendChild(nameRow);

    const ident = student.loginEmail ? `${student.loginEmail} (@${student.username})` : `@${student.username}`;
    titleCol.appendChild(
      el("p", "muted student-detail-sub", `${ident} · Last sync: ${snap.updatedAt ? fmtDateTime(snap.updatedAt) : "No cloud sync for this course"}`)
    );
    header.appendChild(titleCol);

    const headerControls = el("div", "student-detail-controls");

    // Course switcher (defaults to the student's most recent course)
    const courseWrap = el("label", "student-course-switch");
    courseWrap.appendChild(el("span", "sr-only", "Course"));
    const courseSelect = document.createElement("select");
    courseSelect.setAttribute("aria-label", "Select student course");

    const seenCourses = new Set();
    const courseOptions = [];
    (snap.syncedCourses || []).forEach((sc) => {
      seenCourses.add(sc.courseId);
      courseOptions.push({ id: sc.courseId, synced: true });
    });
    courses.forEach((c) => {
      if (!seenCourses.has(c.id)) {
        seenCourses.add(c.id);
        courseOptions.push({ id: c.id, synced: false });
      }
    });
    if (snap.courseId && !seenCourses.has(snap.courseId)) {
      courseOptions.unshift({ id: snap.courseId, synced: syncedSet.has(snap.courseId) });
    }

    courseOptions.forEach((optItem) => {
      const opt = document.createElement("option");
      opt.value = optItem.id;
      opt.textContent = courseLabel(optItem.id) + (optItem.synced ? " · Synced" : "");
      if (optItem.id === snap.courseId) opt.selected = true;
      courseSelect.appendChild(opt);
    });
    courseSelect.addEventListener("change", () => {
      selectStudent(student.userId, courseSelect.value, activeTab, true);
    });
    courseWrap.appendChild(courseSelect);
    headerControls.appendChild(courseWrap);

    const refreshBtn = el("button", "btn btn-secondary btn-sm", "Refresh");
    refreshBtn.type = "button";
    refreshBtn.addEventListener("click", () => {
      fetchAndRenderStudent(student.userId, snap.courseId, true, false);
    });
    headerControls.appendChild(refreshBtn);
    header.appendChild(headerControls);
    mainEl.appendChild(header);

    // Tabs bar
    const tabsBar = el("div", "student-detail-tabs");
    tabsBar.setAttribute("role", "tablist");
    const tabDefs = [
      { id: "overview", label: "Overview" },
      { id: "progress", label: `Progress & Tests (${summary.skillRows.length})` },
      { id: "pins", label: `Pins & Check-In (${summary.unresolvedPins.length})` },
      { id: "activity", label: `Activity (${(snap.events || []).length})` },
      { id: "notes", label: `Notes (${(snap.notes || []).length})` }
    ];
    tabDefs.forEach((td) => {
      const tBtn = el("button", "student-tab-btn" + (activeTab === td.id ? " active" : ""), td.label);
      tBtn.type = "button";
      tBtn.setAttribute("role", "tab");
      tBtn.setAttribute("aria-selected", activeTab === td.id ? "true" : "false");
      tBtn.addEventListener("click", () => {
        activeTab = td.id;
        syncRoute("replace");
        renderStudentDetail(snap);
      });
      tabsBar.appendChild(tBtn);
    });
    mainEl.appendChild(tabsBar);

    const panel = el("div", "student-tab-panel");
    if (activeTab === "overview") renderOverviewTab(panel, snap, stState, stMeta, summary);
    else if (activeTab === "progress") renderProgressTab(panel, snap, stState, summary);
    else if (activeTab === "pins") renderPinsTab(panel, snap, summary);
    else if (activeTab === "activity") renderActivityTab(panel, snap);
    else if (activeTab === "notes") renderNotesTab(panel, snap);
    mainEl.appendChild(panel);
  }

  function renderOverviewTab(panel, snap, stState, stMeta, summary) {
    // 4 KPI tiles
    const kpiGrid = el("div", "kpi-strip");
    const kpis = [
      { label: "7-day active days", value: `${summary.activeDays7} / 7`, note: "Days with logged practice or lessons" },
      { label: "Mastered skills", value: String(summary.masteredCount), note: `${summary.practicingCount} currently practicing` },
      { label: "Unresolved pins", value: String(summary.unresolvedPins.length), note: summary.unresolvedPins.length ? "Ready for Check-In" : "All clear" },
      { label: "Due for tune-up", value: String(summary.tuneUps.length), note: "Mastered >14 days ago" }
    ];
    kpis.forEach((k) => {
      const tile = el("div", "kpi-tile");
      tile.appendChild(el("span", "metric-label", k.label));
      tile.appendChild(el("strong", "", k.value));
      tile.appendChild(el("small", "muted", k.note));
      kpiGrid.appendChild(tile);
    });
    panel.appendChild(kpiGrid);

    // Active Monday Morning Note banner preview
    const activeNote = (snap.notes || []).find((n) => Number(n.active) === 1 && !n.dismissed_at);
    if (activeNote) {
      const notePreview = el("div", "student-progress-block");
      notePreview.appendChild(el("h4", "", "Active Monday Morning Note"));
      const banner = el("div", "usage-status success", activeNote.note_text);
      notePreview.appendChild(banner);
      panel.appendChild(notePreview);
    }

    // Weekly Goal Editor
    const goalBlock = el("section", "student-progress-block");
    goalBlock.appendChild(el("h4", "", `Weekly Goal · ${courseLabel(snap.courseId)}`));
    const goalRow = el("div", "student-goal-row");
    const goalInput = document.createElement("input");
    goalInput.type = "text";
    goalInput.maxLength = 240;
    goalInput.value = stMeta.weeklyGoal || "";
    goalInput.placeholder = "e.g., Finish Unit 2 linear graphing and 15 min of daily drills";
    const saveGoalBtn = el("button", "btn btn-primary btn-sm", "Save Goal");
    saveGoalBtn.type = "button";
    const goalStatus = el("p", "muted student-inline-status", "");
    saveGoalBtn.addEventListener("click", async () => {
      saveGoalBtn.disabled = true;
      goalStatus.textContent = "Saving…";
      const res = await Sync.updateStudentGoal(snap.student.userId, {
        courseId: snap.courseId,
        weeklyGoal: goalInput.value.trim(),
        baseRevision: snap.revision
      });
      saveGoalBtn.disabled = false;
      if (res.ok && res.data) {
        snap.revision = res.data.revision;
        snap.updatedAt = res.data.updatedAt;
        snap.meta = res.data.meta || snap.meta;
        goalStatus.textContent = "Weekly goal saved.";
      } else if (res.status === 409) {
        goalStatus.textContent = "Student synced newer progress. Refreshing…";
        fetchAndRenderStudent(snap.student.userId, snap.courseId, true, false);
      } else {
        goalStatus.textContent = (res.data && res.data.error) || "Failed to save goal.";
      }
    });
    goalRow.appendChild(goalInput);
    goalRow.appendChild(saveGoalBtn);
    goalBlock.appendChild(goalRow);
    goalBlock.appendChild(goalStatus);
    panel.appendChild(goalBlock);

    // 7-day daily activity strip
    const stripBlock = el("section", "student-progress-block");
    stripBlock.appendChild(el("h4", "", "Last 7 UTC days"));
    const strip = el("div", "activity-7d-grid");
    summary.last7Days.forEach((d) => {
      const cell = el("div", "activity-7d-cell" + (d.active ? " is-active" : ""));
      cell.title = `${d.date}: ${d.reps} reps, ${d.lessons} lessons`;
      cell.appendChild(el("span", "activity-7d-day", d.label));
      cell.appendChild(el("strong", "", d.reps ? `${d.reps}` : (d.lessons ? `${d.lessons}L` : "—")));
      cell.appendChild(el("small", "muted", d.reps ? "reps" : (d.lessons ? "lesson" : "rest")));
      strip.appendChild(cell);
    });
    stripBlock.appendChild(strip);
    panel.appendChild(stripBlock);
  }

  function renderProgressTab(panel, snap, stState, summary) {
    // Skill Mastery Table
    const skillsBlock = el("section", "student-progress-block");
    skillsBlock.appendChild(el("h4", "", `Skill Progress · ${courseLabel(snap.courseId)}`));
    if (summary.skillRows.length === 0) {
      skillsBlock.appendChild(el("p", "muted", "No practiced skills recorded for this course yet."));
    } else {
      const wrap = el("div", "table-scroll");
      const table = el("table", "roster-table");
      table.innerHTML =
        "<thead><tr><th>Skill</th><th>Status</th><th>Reps</th><th>Accuracy</th><th>Top Misconception</th><th>Last Seen</th></tr></thead>";
      const tbody = document.createElement("tbody");
      const statusLabels = { 0: "Not started", 1: "Started", 2: "Practicing", 3: "Mastered" };
      const statusPills = { 0: "pill-slate", 1: "pill-slate", 2: "pill-amber", 3: "pill-teal" };

      summary.skillRows.forEach((r) => {
        const tr = document.createElement("tr");
        tr.appendChild(el("td", "mono-cell", r.skillId));
        const tdSt = document.createElement("td");
        tdSt.appendChild(el("span", `pill ${statusPills[r.status] || "pill-slate"}`, statusLabels[r.status] || "Started"));
        tr.appendChild(tdSt);
        tr.appendChild(el("td", "", String(r.reps)));
        tr.appendChild(el("td", "", r.accuracy !== null ? `${Math.round(r.accuracy * 100)}%` : "—"));
        tr.appendChild(
          el("td", "muted", r.misconceptions.length ? `${r.misconceptions[0][0]} (${r.misconceptions[0][1]})` : "—")
        );
        tr.appendChild(el("td", "muted", r.lastSeen ? fmtDate(r.lastSeen) : "—"));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      skillsBlock.appendChild(wrap);
    }
    panel.appendChild(skillsBlock);

    // Recorded Tests & Portfolio Entry
    const testBlock = el("section", "student-progress-block");
    testBlock.appendChild(el("h4", "", "Assessments & Proctored Portfolio Scores"));

    const tests = stState.tests && typeof stState.tests === "object" ? Object.entries(stState.tests) : [];
    if (tests.length === 0) {
      testBlock.appendChild(el("p", "muted", "No unit tests or proctored scores recorded yet."));
    } else {
      const list = el("div", "stack-sm");
      tests.forEach(([key, rec]) => {
        const row = el("div", "row-between card-subtle");
        const left = el("div", "");
        left.appendChild(el("strong", "", rec.assessmentKey || key));
        left.appendChild(
          el("div", "muted", `${rec.form || "Standard"} · ${fmtDate(rec.recordedAt)}${rec.proctoredBy ? ` · Proctored by ${rec.proctoredBy}` : ""}`)
        );
        const pct = rec.total ? Math.round((Number(rec.score) / Number(rec.total)) * 100) : Math.round((Number(rec.accuracy) || 0) * 100);
        const scaledTxt = rec.scaledScore ? ` · Est. ${rec.scaledScore}` : "";
        const right = el("span", "pill pill-indigo", `${rec.score}/${rec.total} (${pct}%)${scaledTxt}`);
        row.appendChild(left);
        row.appendChild(right);
        list.appendChild(row);
      });
      testBlock.appendChild(list);
    }

    // Proctored Score Entry Form
    const formWrap = el("div", "student-inline-form");
    formWrap.appendChild(el("strong", "", "Record Proctored / Portfolio Score"));
    const row = el("div", "row-wrap");
    const keyIn = document.createElement("input");
    keyIn.type = "text";
    keyIn.value = "FINAL-PORTFOLIO";
    keyIn.placeholder = "Assessment key";
    keyIn.style.maxWidth = "170px";

    const scoreIn = document.createElement("input");
    scoreIn.type = "number";
    scoreIn.min = "0";
    scoreIn.placeholder = "Score";
    scoreIn.style.maxWidth = "100px";

    const totalIn = document.createElement("input");
    totalIn.type = "number";
    totalIn.min = "1";
    totalIn.placeholder = "Total";
    totalIn.style.maxWidth = "100px";

    const saveBtn = el("button", "btn btn-primary btn-sm", "Save Score");
    saveBtn.type = "button";
    const statusMsg = el("p", "muted student-inline-status", "");

    saveBtn.addEventListener("click", async () => {
      if (scoreIn.value.trim() === "" || totalIn.value.trim() === "") {
        statusMsg.textContent = "Enter both score and total.";
        return;
      }
      const score = Number(scoreIn.value);
      const total = Number(totalIn.value);
      if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0) {
        statusMsg.textContent = "Enter a valid score and total.";
        return;
      }
      saveBtn.disabled = true;
      statusMsg.textContent = "Saving…";
      try {
        const res = await Sync.savePortfolioScores({
          userId: snap.student.userId,
          courseId: snap.courseId,
          assessmentKey: keyIn.value.trim() || "FINAL-PORTFOLIO",
          score,
          total
        });
        if (res.ok) {
          statusMsg.textContent = "Proctored score saved.";
          scoreIn.value = "";
          totalIn.value = "";
          fetchAndRenderStudent(snap.student.userId, snap.courseId, true, false);
        } else {
          statusMsg.textContent = (res.data && res.data.error) || "Failed to save score.";
        }
      } catch {
        statusMsg.textContent = "Network error while saving score.";
      } finally {
        saveBtn.disabled = false;
      }
    });

    row.append(keyIn, scoreIn, totalIn, saveBtn);
    formWrap.append(row, statusMsg);
    testBlock.appendChild(formWrap);
    panel.appendChild(testBlock);
  }

  function renderPinsTab(panel, snap, summary) {
    const pinsBlock = el("section", "student-progress-block");
    pinsBlock.appendChild(el("h4", "", `Unresolved Pinned Questions (${summary.unresolvedPins.length})`));

    if (summary.unresolvedPins.length === 0) {
      pinsBlock.appendChild(el("p", "muted", "No unresolved pinned questions for this course."));
    } else {
      const list = el("div", "stack-sm");
      summary.unresolvedPins.forEach((p) => {
        const row = el("div", "row-between card-subtle");
        const left = el("div", "");
        left.appendChild(el("strong", "", `${p.skillId} (Seed ${p.seed})`));
        left.appendChild(el("div", "muted", p.note || "No student note"));
        if (p.createdAt) left.appendChild(el("small", "muted", `Pinned ${fmtDateTime(p.createdAt)}`));

        const actions = el("div", "row-wrap");
        const safeReviewQuery = Sync
          ? Sync.buildReviewLink({ skillId: p.skillId, seed: p.seed, note: p.note })
          : "";
        const callLink = el("a", "btn btn-secondary btn-sm", "Open Call Pen ↗");
        callLink.href = `${courseDeskHref(snap.courseId)}${safeReviewQuery}`;
        callLink.target = "_blank";
        callLink.rel = "noopener noreferrer";

        const resolveBtn = el("button", "btn btn-ghost btn-sm", "Resolve");
        resolveBtn.type = "button";
        resolveBtn.addEventListener("click", async () => {
          resolveBtn.disabled = true;
          try {
            const res = await Sync.updateStudentGoal(snap.student.userId, {
              courseId: snap.courseId,
              resolvePinId: p.id,
              baseRevision: snap.revision
            });
            if (res.ok) {
              fetchAndRenderStudent(snap.student.userId, snap.courseId, true, false);
              loadRoster(true);
            } else {
              resolveBtn.disabled = false;
            }
          } catch {
            resolveBtn.disabled = false;
          }
        });

        actions.append(callLink, resolveBtn);
        row.append(left, actions);
        list.appendChild(row);
      });
      pinsBlock.appendChild(list);
    }
    panel.appendChild(pinsBlock);

    // Tune-Up Radar
    const tuneBlock = el("section", "student-progress-block");
    tuneBlock.appendChild(el("h4", "", `Tune-Up Radar (${summary.tuneUps.length})`));
    if (summary.tuneUps.length === 0) {
      tuneBlock.appendChild(el("p", "muted", "All mastered skills are fresh (practiced within the last 14 days)."));
    } else {
      const pills = el("div", "row-wrap");
      summary.tuneUps.slice(0, 12).forEach((t) => {
        pills.appendChild(el("span", "pill pill-amber", `${t.skillId} · ${Math.round(t.elapsedDays)}d ago`));
      });
      tuneBlock.appendChild(pills);
    }
    panel.appendChild(tuneBlock);

    if (summary.resolvedPins.length > 0) {
      const resBlock = el("section", "student-progress-block");
      resBlock.appendChild(el("h4", "", `Resolved Pins (${summary.resolvedPins.length})`));
      const list = el("div", "stack-sm");
      summary.resolvedPins.slice(0, 8).forEach((p) => {
        const row = el("div", "row-between card-subtle");
        row.appendChild(el("span", "muted", `${p.skillId} (Seed ${p.seed}) — ${p.note || "No note"}`));
        row.appendChild(el("small", "muted", p.resolvedAt ? `Resolved ${fmtDate(p.resolvedAt)}` : "Resolved"));
        list.appendChild(row);
      });
      resBlock.appendChild(list);
      panel.appendChild(resBlock);
    }
  }

  function renderActivityTab(panel, snap) {
    const events = Array.isArray(snap.events) ? snap.events : [];
    const block = el("section", "student-progress-block");
    const head = el("div", "row-between");
    head.appendChild(el("h4", "", `Recent Learning Events (${events.length})`));

    const filterSel = document.createElement("select");
    filterSel.setAttribute("aria-label", "Filter event type");
    filterSel.style.maxWidth = "160px";
    ["ALL", "Lesson", "Practice", "Drill", "Pin", "Test"].forEach((t) => {
      const o = document.createElement("option");
      o.value = t;
      o.textContent = t === "ALL" ? "All types" : t;
      if (t === eventTypeFilter) o.selected = true;
      filterSel.appendChild(o);
    });
    filterSel.addEventListener("change", () => {
      eventTypeFilter = filterSel.value;
      renderStudentDetail(snap);
    });
    head.appendChild(filterSel);
    block.appendChild(head);

    const visible = eventTypeFilter === "ALL" ? events : events.filter((e) => e.event_type === eventTypeFilter);
    if (visible.length === 0) {
      block.appendChild(el("p", "muted", "No learning events recorded for this filter."));
    } else {
      const wrap = el("div", "table-scroll");
      const table = el("table", "roster-table");
      table.innerHTML =
        "<thead><tr><th>When</th><th>Type</th><th>Skill</th><th>Device</th><th>Reps / Acc</th><th>Duration</th><th>Top Misconception</th></tr></thead>";
      const tbody = document.createElement("tbody");
      visible.forEach((ev) => {
        const tr = document.createElement("tr");
        tr.appendChild(el("td", "muted", fmtDateTime(ev.created_at)));
        const tdType = document.createElement("td");
        tdType.appendChild(el("span", "pill pill-slate", ev.event_type));
        tr.appendChild(tdType);
        tr.appendChild(el("td", "mono-cell", ev.sub_skill || "—"));
        tr.appendChild(el("td", "muted", ev.device || "Desktop"));
        const acc = ev.accuracy !== null && ev.accuracy !== undefined ? `${Math.round(Number(ev.accuracy) * 100)}%` : "—";
        tr.appendChild(el("td", "", ev.reps ? `${ev.reps} · ${acc}` : acc));
        tr.appendChild(el("td", "muted", fmtDuration(ev.elapsed_ms)));
        tr.appendChild(el("td", "muted", ev.top_misconception || "—"));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      block.appendChild(wrap);
    }
    panel.appendChild(block);
  }

  function renderNotesTab(panel, snap) {
    const block = el("section", "student-progress-block");
    block.appendChild(el("h4", "", "Monday Morning Student Note"));
    block.appendChild(
      el("p", "muted", "Shown as an encouraging focus banner at the top of the student's Study Desk until they dismiss it or you replace it.")
    );

    const textarea = document.createElement("textarea");
    textarea.rows = 3;
    textarea.maxLength = 600;
    textarea.placeholder = "Write a brief, encouraging focus note for this student…";

    const scopeRow = el("div", "row-wrap student-note-actions");
    const scopeSel = document.createElement("select");
    scopeSel.style.maxWidth = "220px";
    const optCourse = document.createElement("option");
    optCourse.value = snap.courseId;
    optCourse.textContent = `Show in ${courseLabel(snap.courseId)}`;
    const optAll = document.createElement("option");
    optAll.value = "ALL";
    optAll.textContent = "Show in all courses";
    scopeSel.append(optCourse, optAll);

    const sendBtn = el("button", "btn btn-primary btn-sm", "Send Note");
    sendBtn.type = "button";
    const statusMsg = el("p", "muted student-inline-status", "");

    sendBtn.addEventListener("click", async () => {
      const text = textarea.value.trim();
      if (!text) {
        statusMsg.textContent = "Enter a note before sending.";
        return;
      }
      sendBtn.disabled = true;
      statusMsg.textContent = "Saving…";
      const res = await Sync.postMentorNote({
        userId: snap.student.userId,
        courseId: scopeSel.value,
        noteText: text
      });
      sendBtn.disabled = false;
      if (res.ok) {
        textarea.value = "";
        statusMsg.textContent = "Monday Morning Note sent.";
        fetchAndRenderStudent(snap.student.userId, snap.courseId, true, false);
      } else {
        statusMsg.textContent = (res.data && res.data.error) || "Failed to send note.";
      }
    });

    scopeRow.append(scopeSel, sendBtn);
    block.append(textarea, scopeRow, statusMsg);
    panel.appendChild(block);

    // Recent note history
    const histBlock = el("section", "student-progress-block");
    histBlock.appendChild(el("h4", "", "Recent Notes"));
    const notes = Array.isArray(snap.notes) ? snap.notes : [];
    if (notes.length === 0) {
      histBlock.appendChild(el("p", "muted", "No Monday Morning Notes sent yet."));
    } else {
      const list = el("div", "stack-sm");
      notes.forEach((n) => {
        const isActive = Number(n.active) === 1 && !n.dismissed_at;
        const row = el("div", "row-between card-subtle");
        const left = el("div", "");
        left.appendChild(el("div", "", n.note_text));
        const metaText =
          `${n.course_id === "ALL" ? "All courses" : courseLabel(n.course_id)} · Sent ${fmtDateTime(n.created_at)}` +
          (n.dismissed_at ? ` · Dismissed ${fmtDate(n.dismissed_at)}` : (isActive ? " · Active" : " · Inactive"));
        left.appendChild(el("small", "muted", metaText));
        row.appendChild(left);

        if (isActive) {
          const deactBtn = el("button", "btn btn-ghost btn-sm", "Deactivate");
          deactBtn.type = "button";
          deactBtn.addEventListener("click", async () => {
            deactBtn.disabled = true;
            const r = await Sync.postMentorNote({ action: "deactivate", noteId: n.id });
            if (r.ok) fetchAndRenderStudent(snap.student.userId, snap.courseId, true, false);
            else deactBtn.disabled = false;
          });
          row.appendChild(deactBtn);
        }
        list.appendChild(row);
      });
      histBlock.appendChild(list);
    }
    panel.appendChild(histBlock);
  }

  // -------------------------------------------------------------------------
  // Roster Boot (1 single Worker request)
  // -------------------------------------------------------------------------

  async function loadRoster(silent) {
    const refreshBtn = $("student-progress-refresh");
    if (refreshBtn) refreshBtn.disabled = true;
    if (!silent && $("student-list-status")) {
      $("student-list-status").textContent = "Loading students…";
    }

    try {
      const res = await fetch("/api/staff/learning/roster", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" }
      });

      let data = null;
      try { data = await res.json(); } catch { data = null; }

      if (res.status === 401) {
        showGate(
          "Sign in required",
          "Sign in with your tutor or administrator account on the Course Hub to view student progress."
        );
        return;
      }
      if (res.status === 403) {
        showGate(
          "Staff access required",
          "This workspace is restricted to tutors and administrators."
        );
        return;
      }
      if (!res.ok || !data) {
        throw new Error((data && data.error) || "Unable to load student roster.");
      }

      currentUser = data.user || null;
      allStudents = Array.isArray(data.students) ? data.students : [];

      $("staff-access-gate").classList.add("hidden");
      $("students-shell").classList.remove("hidden");
      if (currentUser) renderUserSlot(currentUser);

      renderStudentList();

      if (!silent) {
        const route = readRoute();
        if (route.student && allStudents.some((s) => s.userId === route.student)) {
          selectStudent(route.student, route.course, route.tab, false);
        } else {
          setMobilePane(false);
        }
      }
    } catch (err) {
      if (allStudents.length > 0) {
        $("staff-access-gate").classList.add("hidden");
        $("students-shell").classList.remove("hidden");
        if ($("student-list-status")) {
          $("student-list-status").textContent = (err && err.message) || "Could not load student list.";
        }
      } else {
        showGate("Connection error", (err && err.message) || "Could not load student list. Check your connection and retry.");
      }
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  // Wire directory controls
  if ($("student-search")) $("student-search").addEventListener("input", renderStudentList);
  if ($("student-status-filter")) $("student-status-filter").addEventListener("change", renderStudentList);
  if ($("student-course-filter")) $("student-course-filter").addEventListener("change", renderStudentList);

  if ($("student-progress-refresh")) {
    $("student-progress-refresh").addEventListener("click", () => {
      snapshotCache.clear();
      autoCourseByUser.clear();
      loadRoster(false);
    });
  }

  if ($("student-directory-toggle")) {
    $("student-directory-toggle").addEventListener("click", () => {
      const layout = $("student-layout");
      const btn = $("student-directory-toggle");
      if (!layout || !btn) return;
      const collapsed = layout.classList.toggle("directory-collapsed");
      btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      btn.textContent = collapsed ? "Show students" : "Hide students";
    });
  }

  window.addEventListener("popstate", () => {
    const route = readRoute();
    if (route.student && allStudents.some((s) => s.userId === route.student)) {
      selectStudent(route.student, route.course, route.tab, false);
    } else {
      selectedUserId = null;
      setMobilePane(false);
      renderStudentList();
      const mainPane = $("student-progress-main");
      if (mainPane) {
        mainPane.textContent = "";
        mainPane.appendChild(el("p", "muted", "Choose a student from the directory to inspect their progress."));
      }
    }
  });

  loadRoster(false);
})();
