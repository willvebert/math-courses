/**
 * Vebert Does Math — Admin Cloudflare Usage Dashboard (`core/admin.js`)
 *
 * Read-only client for `/api/admin/usage`.
 * Boots in a single Worker request (no separate `/api/auth/me` or `/api/admin/users` round-trip).
 */
(function () {
  "use strict";

  const cfg = window.SiteConfig || {};
  const Sync = window.Sync;
  const $ = (id) => document.getElementById(id);

  if ($("admin-site-name")) $("admin-site-name").textContent = cfg.siteName || "Vebert Does Math";
  if ($("admin-footer-text")) $("admin-footer-text").textContent = cfg.footerHtml || "";
  if (cfg.practiceSiteUrl && $("admin-practice-link")) {
    $("admin-practice-link").href = cfg.practiceSiteUrl.replace(/\/+$/, "") + "/admin";
  }

  function updateThemeBtn() {
    const btn = $("admin-theme-toggle");
    if (!btn) return;
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    btn.textContent = cur === "dark" ? "Light Mode" : "Dark Mode";
  }
  updateThemeBtn();
  if ($("admin-theme-toggle")) {
    $("admin-theme-toggle").addEventListener("click", function () {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      if (Sync && typeof Sync.setTheme === "function") {
        Sync.setTheme(next);
      } else {
        document.documentElement.setAttribute("data-theme", next);
      }
      updateThemeBtn();
    });
  }

  const formatCount = (value) => Math.round(Number(value) || 0).toLocaleString("en-US");
  const percent = (used, limit) => (limit ? (100 * (Number(used) || 0)) / limit : 0);

  function setMetric(id, value, noteId, note) {
    const el = $(id);
    if (el) el.textContent = formatCount(value);
    if (noteId && $(noteId)) $(noteId).textContent = note;
  }

  function setMeter(id, used, limit) {
    const meter = $(id);
    if (!meter) return;
    const rate = percent(used, limit);
    meter.value = Math.max(0, Math.min(100, rate));
    meter.classList.toggle("warning", rate >= 50 && rate < 75);
    meter.classList.toggle("danger", rate >= 75);
  }

  function usageNotice(message, type) {
    const box = $("usage-status");
    if (!box) return;
    box.textContent = message;
    box.className = "usage-status" + (type ? " " + type : "");
  }

  function renderUserSlot(user) {
    const slot = $("admin-user-slot");
    if (!slot) return;
    slot.textContent = "";
    if (!user) return;

    const menu = document.createElement("details");
    menu.className = "workspace-account-menu";
    const sum = document.createElement("summary");
    sum.textContent = user.displayName || user.username || "Account";
    menu.appendChild(sum);

    const panel = document.createElement("div");
    panel.className = "workspace-account-panel";

    const head = document.createElement("div");
    head.className = "workspace-account-header";
    const strong = document.createElement("strong");
    strong.textContent = user.displayName || user.username;
    head.appendChild(strong);
    const roleBadge = document.createElement("span");
    roleBadge.className = "pill pill-indigo";
    roleBadge.textContent = "Admin";
    head.appendChild(roleBadge);
    panel.appendChild(head);

    const hubLink = document.createElement("a");
    hubLink.className = "account-panel-item";
    hubLink.href = "./index.html?catalog=1";
    hubLink.textContent = "Course Hub";
    panel.appendChild(hubLink);

    const themeItem = document.createElement("button");
    themeItem.type = "button";
    themeItem.className = "account-panel-item";
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    themeItem.textContent = cur === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
    themeItem.addEventListener("click", function () {
      const next = (document.documentElement.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark";
      if (Sync && typeof Sync.setTheme === "function") Sync.setTheme(next);
      else document.documentElement.setAttribute("data-theme", next);
      themeItem.textContent = next === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
      menu.open = false;
    });
    panel.appendChild(themeItem);

    if (cfg.practiceSiteUrl) {
      const settingsLink = document.createElement("a");
      settingsLink.className = "account-panel-item";
      settingsLink.href = cfg.practiceSiteUrl.replace(/\/+$/, "") + "/change-password";
      settingsLink.target = "_blank";
      settingsLink.rel = "noopener noreferrer";
      settingsLink.textContent = "Account settings ↗";
      panel.appendChild(settingsLink);
    }

    const div = document.createElement("div");
    div.className = "account-panel-divider";
    panel.appendChild(div);

    const signOutBtn = document.createElement("button");
    signOutBtn.type = "button";
    signOutBtn.className = "account-panel-item";
    signOutBtn.textContent = "Sign out";
    signOutBtn.addEventListener("click", function () {
      menu.open = false;
      if (Sync && typeof Sync.logout === "function") {
        Sync.logout().finally(function () {
          window.location.replace("./index.html");
        });
      } else {
        window.location.replace("./index.html");
      }
    });
    panel.appendChild(signOutBtn);

    menu.appendChild(panel);
    slot.appendChild(menu);

    const subnav = document.querySelector(".staff-subnav");
    if (subnav) subnav.classList.remove("hidden");
  }

  document.addEventListener("pointerdown", function (e) {
    const slot = $("admin-user-slot");
    const menu = slot && slot.querySelector("details");
    if (menu && menu.open && !menu.contains(e.target)) menu.open = false;
  }, true);

  function showGate(title, message) {
    $("admin-metrics-card").classList.add("hidden");
    $("admin-access-gate").classList.remove("hidden");
    $("admin-gate-title").textContent = title;
    $("admin-gate-message").textContent = message;
  }

  function renderAlerts(metrics) {
    const container = $("usage-alerts");
    if (!container) return;
    container.textContent = "";
    if (!metrics || !metrics.limits) return;

    const checks = [
      ["Account-wide Worker requests", metrics.accountRequests, metrics.limits.workerRequests],
      ["D1 rows read", metrics.d1RowsRead, metrics.limits.d1RowsRead],
      ["D1 rows written", metrics.d1RowsWritten, metrics.limits.d1RowsWritten]
    ];

    for (const [label, count, limit] of checks) {
      const rate = percent(count, limit);
      if (rate < 50) continue;
      const box = document.createElement("div");
      box.className = "usage-alert" + (rate >= 75 ? " danger" : "");
      const level = rate >= 90 ? "90%" : rate >= 75 ? "75%" : "50%";
      box.textContent = `${label}: ${rate.toFixed(1)}% of the free allowance used (${level} warning).`;
      container.appendChild(box);
    }
  }

  function drawUsageChart(history, today) {
    const chart = $("usage-chart");
    if (!chart) return;
    chart.textContent = "";
    if (!Array.isArray(history) || history.length !== 7) {
      const note = document.createElement("p");
      note.className = "muted";
      note.textContent = "Seven-day usage history is unavailable.";
      chart.appendChild(note);
      return;
    }

    const maximum = Math.max(1, ...history.map((day) => Number(day.requests) || 0));
    for (const day of history) {
      const wrapper = document.createElement("div");
      wrapper.className = "usage-bar-wrap" + (day.date === today ? " today" : "");

      const count = document.createElement("span");
      count.className = "usage-bar-count";
      count.textContent = formatCount(day.requests);

      const track = document.createElement("div");
      track.className = "usage-bar-track";

      const fill = document.createElement("div");
      fill.className = "usage-bar-fill";
      fill.style.height = Math.max(2, (100 * (Number(day.requests) || 0)) / maximum) + "%";
      track.appendChild(fill);

      const dayLabel = document.createElement("span");
      dayLabel.className = "usage-bar-label";
      dayLabel.textContent = new Date(day.date + "T00:00:00Z").toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC"
      });

      wrapper.title = day.date + ": " + formatCount(day.requests) + " requests";
      wrapper.append(count, track, dayLabel);
      chart.appendChild(wrapper);
    }

    chart.setAttribute(
      "aria-label",
      history.map((day) => `${day.date}: ${formatCount(day.requests)} Worker requests`).join("; ")
    );
  }

  async function loadUsage() {
    const btn = $("refresh-usage");
    if (btn) btn.disabled = true;

    try {
      const res = await fetch("/api/admin/usage", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" }
      });

      let metrics = {};
      try { metrics = await res.json(); } catch { metrics = {}; }

      if (res.status === 401) {
        showGate(
          "Sign in required",
          "Sign in with your administrator account on the Course Hub to view Cloudflare usage metrics."
        );
        return;
      }
      if (res.status === 403) {
        showGate(
          "Administrator access required",
          "This page is restricted to site administrators. Tutors and students cannot view Cloudflare account metrics."
        );
        return;
      }
      if (!res.ok) {
        throw new Error(metrics.error || "Usage service unavailable.");
      }

      $("admin-access-gate").classList.add("hidden");
      $("admin-metrics-card").classList.remove("hidden");
      if (metrics.user) renderUserSlot(metrics.user);

      // Platform D1 counts are available even before Cloudflare Analytics is connected.
      setMetric(
        "metric-active-students",
        metrics.activeStudents,
        "metric-active-students-note",
        `Enabled within 90 days · ${formatCount(metrics.totalStudents)} student accounts total`
      );
      setMetric(
        "metric-synced-snapshots",
        metrics.syncedSnapshots,
        "metric-synced-snapshots-note",
        `${formatCount(metrics.syncedLearners)} learner(s) synced` +
          (metrics.configured && metrics.available ? ` · ${formatCount(metrics.d1Queries)} D1 queries today` : "")
      );

      if (!metrics.configured) {
        usageNotice(
          "Cloudflare metrics are not connected yet. Add CLOUDFLARE_ACCOUNT_ID and the encrypted CLOUDFLARE_ANALYTICS_TOKEN secret (Account Analytics: Read) in the Worker settings. Courses and sync still work normally."
        );
        return;
      }
      if (metrics.available === false) {
        usageNotice(metrics.error || "Cloudflare metrics are temporarily unavailable.", "error");
        return;
      }

      setMetric(
        "metric-site-requests",
        metrics.siteRequests,
        "metric-site-request-note",
        `${formatCount(metrics.siteErrors)} errors today · ${metrics.todayUtc} UTC (${metrics.workerName || "math-courses"})`
      );
      const limits = metrics.limits || { workerRequests: 100000, d1RowsRead: 5000000, d1RowsWritten: 100000 };
      setMetric(
        "metric-account-requests",
        metrics.accountRequests,
        "metric-account-request-note",
        `${percent(metrics.accountRequests, limits.workerRequests).toFixed(1)}% of ${formatCount(limits.workerRequests)} daily requests`
      );
      setMetric(
        "metric-rows-read",
        metrics.d1RowsRead,
        "metric-rows-read-note",
        `${percent(metrics.d1RowsRead, limits.d1RowsRead).toFixed(2)}% of ${formatCount(limits.d1RowsRead)} daily rows`
      );
      setMetric(
        "metric-rows-written",
        metrics.d1RowsWritten,
        "metric-rows-written-note",
        `${percent(metrics.d1RowsWritten, limits.d1RowsWritten).toFixed(2)}% of ${formatCount(limits.d1RowsWritten)} daily rows`
      );

      setMeter("meter-worker", metrics.accountRequests, limits.workerRequests);
      setMeter("meter-read", metrics.d1RowsRead, limits.d1RowsRead);
      setMeter("meter-write", metrics.d1RowsWritten, limits.d1RowsWritten);

      renderAlerts(metrics);
      drawUsageChart(metrics.history, metrics.todayUtc);

      const at = new Date(metrics.fetchedAt);
      if ($("usage-updated") && !Number.isNaN(at.getTime())) {
        $("usage-updated").textContent =
          "Last checked " +
          at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) +
          " · 10-minute server cache";
      }
      usageNotice(
        "Live Cloudflare analytics connected. Usage is account-wide where noted and may be delayed or sampled.",
        "success"
      );
    } catch (err) {
      const slot = $("admin-user-slot");
      if (slot && slot.childElementCount > 0) {
        $("admin-access-gate").classList.add("hidden");
        $("admin-metrics-card").classList.remove("hidden");
        usageNotice((err && err.message) || "Could not load usage statistics.", "error");
      } else {
        showGate("Connection error", (err && err.message) || "Could not load usage statistics.");
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  if ($("refresh-usage")) {
    $("refresh-usage").addEventListener("click", loadUsage);
  }

  loadUsage();
})();
