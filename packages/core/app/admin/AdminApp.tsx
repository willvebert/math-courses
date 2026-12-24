/**
 * Admin usage page (`/admin`, admin only): Preact rebuild of v1 `admin.html`. One read-only request
 * (`GET /api/admin/usage`, 10-minute server cache) on open and on Refresh; it never writes to D1.
 */
import { useEffect, useState } from "preact/hooks";
import { useServices } from "../services.tsx";
import { errorText, safeCall } from "../mentor/staff-api.ts";

export interface UsagePayload {
  totalStudents?: number;
  activeStudents?: number;
  syncedSnapshots?: number;
  syncedLearners?: number;
  configured?: boolean;
  available?: boolean;
  error?: string;
  workerName?: string;
  fetchedAt?: string;
  todayUtc?: string;
  siteRequests?: number;
  siteErrors?: number;
  accountRequests?: number;
  d1RowsRead?: number;
  d1RowsWritten?: number;
  d1Queries?: number;
  history?: Array<{ date: string; requests: number }>;
  limits?: { workerRequests: number; d1RowsRead: number; d1RowsWritten: number };
}

const DEFAULT_LIMITS = { workerRequests: 100_000, d1RowsRead: 5_000_000, d1RowsWritten: 100_000 };
const n = (v: number | undefined) => Math.round(Number(v) || 0).toLocaleString("en-US");
export const usagePct = (used: number | undefined, limit: number) => (limit ? (100 * (Number(used) || 0)) / limit : 0);

/** 50 / 75 / 90% warnings, as v1. */
export function usageAlerts(m: UsagePayload): Array<{ text: string; danger: boolean }> {
  const limits = m.limits ?? DEFAULT_LIMITS;
  const rows: Array<[string, number | undefined, number]> = [
    ["Worker requests (account-wide)", m.accountRequests, limits.workerRequests],
    ["D1 rows read", m.d1RowsRead, limits.d1RowsRead],
    ["D1 rows written", m.d1RowsWritten, limits.d1RowsWritten]
  ];
  const out: Array<{ text: string; danger: boolean }> = [];
  for (const [label, used, limit] of rows) {
    const rate = usagePct(used, limit);
    if (rate < 50) continue;
    const level = rate >= 90 ? "critical" : rate >= 75 ? "high" : "early";
    out.push({ text: `${label}: ${rate.toFixed(1)}% of the free allowance used (${level} warning).`, danger: rate >= 75 });
  }
  return out;
}

function Meter(props: { used: number | undefined; limit: number; label: string }) {
  const rate = usagePct(props.used, props.limit);
  return <progress max={100} value={Math.max(0, Math.min(100, rate))} class={rate >= 75 ? "danger" : rate >= 50 ? "warning" : ""} aria-label={props.label} />;
}

export function AdminApp() {
  const { api } = useServices();
  const [m, setM] = useState<UsagePayload | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true);
    const res = await safeCall(api<UsagePayload>("/api/admin/usage"));
    setBusy(false);
    if (res.ok && res.data) {
      setM(res.data);
      setError("");
    } else setError(errorText(res, "Could not load usage statistics."));
  };
  useEffect(() => {
    void load();
  }, []);

  const limits = m?.limits ?? DEFAULT_LIMITS;
  const live = !!m && m.configured !== false && m.available !== false;
  const notice = !m
    ? error || "Checking Cloudflare metrics…"
    : m.configured === false
      ? "Cloudflare metrics are not connected yet. Add CLOUDFLARE_ACCOUNT_ID and the encrypted CLOUDFLARE_ANALYTICS_TOKEN secret (Account Analytics: Read) in the Worker settings. Courses and sync still work normally."
      : m.available === false
        ? m.error || "Cloudflare metrics are temporarily unavailable."
        : "Live Cloudflare analytics connected. Usage is account-wide where noted and may be delayed or sampled.";
  const history = m?.history ?? [];
  const maxReq = Math.max(1, ...history.map((d) => d.requests));

  return (
    <main class="hub-main admin-main" data-testid="admin">
      <section class="card metrics-card" aria-labelledby="usage-title">
        <div class="metrics-heading">
          <div>
            <span class="eyebrow">PLATFORM HEALTH · UTC DAY</span>
            <h1 id="usage-title">Cloudflare usage</h1>
            <p class="muted">How much of the free allowance the learning platform and your Cloudflare account are using. Figures come from Cloudflare Analytics and may be slightly delayed.</p>
          </div>
          <div class="metrics-actions">
            <button type="button" class="btn btn-secondary btn-sm" disabled={busy} onClick={() => void load()}>
              Refresh
            </button>
            <a class="btn btn-secondary btn-sm" href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer">
              Cloudflare dashboard ↗
            </a>
          </div>
        </div>

        <div class={`usage-status${error || (m && m.available === false) ? " error" : live ? " success" : ""}`} role="status" data-testid="usage-status">
          {error && m ? error : notice}
        </div>

        <div class="metrics-grid">
          <div class="metric-tile">
            <span class="metric-label">This site's Worker</span>
            <strong data-testid="metric-site">{live ? n(m?.siteRequests) : "—"}</strong>
            <small>{live ? `${n(m?.siteErrors)} errors today · ${m?.todayUtc} UTC (${m?.workerName || "math-courses"})` : "Requests today"}</small>
          </div>
          <div class="metric-tile">
            <span class="metric-label">All Workers on account</span>
            <strong>{live ? n(m?.accountRequests) : "—"}</strong>
            <small>{live ? `${usagePct(m?.accountRequests, limits.workerRequests).toFixed(1)}% of ${n(limits.workerRequests)} daily requests` : `Of ${n(limits.workerRequests)} requests/day`}</small>
            <Meter used={live ? m?.accountRequests : 0} limit={limits.workerRequests} label="Account-wide Worker request usage" />
          </div>
          <div class="metric-tile">
            <span class="metric-label">D1 rows read</span>
            <strong>{live ? n(m?.d1RowsRead) : "—"}</strong>
            <small>{live ? `${usagePct(m?.d1RowsRead, limits.d1RowsRead).toFixed(2)}% of ${n(limits.d1RowsRead)} daily rows` : `Of ${n(limits.d1RowsRead)} rows/day`}</small>
            <Meter used={live ? m?.d1RowsRead : 0} limit={limits.d1RowsRead} label="D1 rows read usage" />
          </div>
          <div class="metric-tile">
            <span class="metric-label">D1 rows written</span>
            <strong>{live ? n(m?.d1RowsWritten) : "—"}</strong>
            <small>{live ? `${usagePct(m?.d1RowsWritten, limits.d1RowsWritten).toFixed(2)}% of ${n(limits.d1RowsWritten)} daily rows` : `Of ${n(limits.d1RowsWritten)} rows/day`}</small>
            <Meter used={live ? m?.d1RowsWritten : 0} limit={limits.d1RowsWritten} label="D1 rows written usage" />
          </div>
          <div class="metric-tile">
            <span class="metric-label">Active students</span>
            <strong data-testid="metric-active">{m ? n(m.activeStudents) : "—"}</strong>
            <small>{m ? `Enabled within 90 days · ${n(m.totalStudents)} student accounts total` : "Enabled and within the 90-day activity window"}</small>
          </div>
          <div class="metric-tile">
            <span class="metric-label">Synced course states</span>
            <strong>{m ? n(m.syncedSnapshots) : "—"}</strong>
            <small>{m ? `${n(m.syncedLearners)} learner(s) synced${live ? ` · ${n(m.d1Queries)} D1 queries today` : ""}` : "Cloud-synced learning snapshots in D1"}</small>
          </div>
        </div>

        <div class="usage-alerts" aria-live="polite">
          {live
            ? usageAlerts(m!).map((a, i) => (
                <div key={i} class={`usage-alert${a.danger ? " danger" : ""}`}>
                  {a.text}
                </div>
              ))
            : null}
        </div>

        <div class="usage-chart-heading">
          <h2>Worker requests · last 7 UTC days</h2>
          <small>{live && m?.fetchedAt ? `Last checked ${new Date(m.fetchedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · 10-minute server cache` : "Not loaded"}</small>
        </div>
        <div class="usage-chart" role="img" aria-label={`Daily Worker requests over the last seven days. ${live ? history.map((d) => `${d.date}: ${n(d.requests)}`).join("; ") : ""}`}>
          {live && history.length ? (
            history.map((d) => (
              <div key={d.date} class={`usage-bar-wrap${d.date === m?.todayUtc ? " today" : ""}`}>
                <span class="usage-bar-count">{n(d.requests)}</span>
                <span class="usage-bar-track">
                  <span class="usage-bar-fill" style={{ height: `${Math.max(2, Math.round((d.requests / maxReq) * 100))}%` }} />
                </span>
                <span class="usage-bar-label">{new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</span>
              </div>
            ))
          ) : (
            <p class="muted">Connect Cloudflare Analytics to display daily traffic.</p>
          )}
        </div>
        <p class="muted usage-footnote">Thresholds warn at 50%, 75% and 90%. Daily allowances are account-wide and reset at 00:00 UTC. This page is read-only.</p>
      </section>
    </main>
  );
}
