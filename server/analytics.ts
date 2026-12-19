/**
 * Read-only Cloudflare GraphQL Analytics client for administrators (typed port of v1 `server/analytics.js`).
 * Never sends tokens or account ids to the browser, never writes to D1, caches 10 minutes per isolate and resets at
 * 00:00 UTC, and deduplicates concurrent refreshes.
 */
import type { Env } from "./env.ts";

export const FREE_LIMITS = Object.freeze({ workerRequests: 100_000, d1RowsRead: 5_000_000, d1RowsWritten: 100_000 });

const DEFAULT_SCRIPT_NAME = "math-courses";
const CACHE_MS = 10 * 60 * 1000;

type Metrics = Record<string, unknown> & { todayUtc?: string };
let cached: { identity: string; until: number; data: Metrics } | null = null;
let inFlight: { identity: string; promise: Promise<Metrics> } | null = null;

const QUERY = `query LearningUsage($accountTag: string!, $scriptName: string!, $today: Time!, $start: Time!, $end: Time!, $fromDate: Date!, $toDate: Date!) {
  viewer {
    accounts(filter: {accountTag: $accountTag}) {
      accountToday: workersInvocationsAdaptive(limit: 1, filter: {datetime_geq: $today, datetime_leq: $end}) {
        sum { requests errors }
      }
      siteToday: workersInvocationsAdaptive(limit: 1, filter: {scriptName: $scriptName, datetime_geq: $today, datetime_leq: $end}) {
        sum { requests errors }
      }
      siteHistory: workersInvocationsAdaptive(limit: 400, filter: {scriptName: $scriptName, datetime_geq: $start, datetime_leq: $end}) {
        sum { requests }
        dimensions { datetimeHour }
      }
      databaseHistory: d1AnalyticsAdaptiveGroups(limit: 500, filter: {date_geq: $fromDate, date_leq: $toDate}) {
        dimensions { date }
        sum { rowsRead rowsWritten readQueries writeQueries }
      }
    }
  }
}`;

type SumRow = { sum?: Record<string, unknown>; dimensions?: Record<string, unknown> };

function safeNumber(value: unknown): number {
  const result = Number(value);
  return Number.isFinite(result) && result >= 0 ? result : 0;
}
function sumField(rows: unknown, key: string): number {
  return (Array.isArray(rows) ? (rows as SumRow[]) : []).reduce((t, row) => t + safeNumber(row && row.sum && row.sum[key]), 0);
}
function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}
function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
function daysFrom(start: Date, count: number): Array<{ date: string; requests: number }> {
  return Array.from({ length: count }, (_, i) => ({ date: utcDay(new Date(start.getTime() + i * 86_400_000)), requests: 0 }));
}

export function usageConfiguration(env: Env) {
  const accountId = String((env && env.CLOUDFLARE_ACCOUNT_ID) || "").trim();
  const hasToken = Boolean(env && env.CLOUDFLARE_ANALYTICS_TOKEN);
  const hasAccountId = /^[a-f0-9]{32}$/i.test(accountId);
  return { enabled: Boolean(hasToken && hasAccountId), hasToken, hasAccountId };
}

export function parseUsageResponse(payload: unknown, start: Date, today: Date, now: Date, scriptName = DEFAULT_SCRIPT_NAME): Metrics {
  const p = payload as { errors?: unknown[]; data?: { viewer?: { accounts?: Array<Record<string, unknown>> } } };
  if (p && Array.isArray(p.errors) && p.errors.length > 0) {
    throw new Error("Cloudflare Analytics rejected the metrics query. Check the read-only token permissions and account ID.");
  }
  const account = p?.data?.viewer?.accounts?.[0];
  if (!account) throw new Error("Cloudflare Analytics did not return this account. Verify the account ID and token scope.");
  const daily = daysFrom(start, 7);
  const dayByDate = new Map(daily.map((d) => [d.date, d]));
  for (const row of (account.siteHistory as SumRow[] | undefined) ?? []) {
    const day = String(row?.dimensions?.datetimeHour ?? "").slice(0, 10);
    const entry = dayByDate.get(day);
    if (entry) entry.requests += safeNumber(row?.sum?.requests);
  }
  const todayLabel = utcDay(today);
  const todayDb = ((account.databaseHistory as SumRow[] | undefined) ?? []).filter((row) => row?.dimensions?.date === todayLabel);
  return {
    configured: true,
    available: true,
    workerName: scriptName,
    fetchedAt: now.toISOString(),
    todayUtc: todayLabel,
    siteRequests: sumField(account.siteToday, "requests"),
    siteErrors: sumField(account.siteToday, "errors"),
    accountRequests: sumField(account.accountToday, "requests"),
    accountErrors: sumField(account.accountToday, "errors"),
    d1RowsRead: sumField(todayDb, "rowsRead"),
    d1RowsWritten: sumField(todayDb, "rowsWritten"),
    d1ReadQueries: sumField(todayDb, "readQueries"),
    d1WriteQueries: sumField(todayDb, "writeQueries"),
    d1Queries: sumField(todayDb, "readQueries") + sumField(todayDb, "writeQueries"),
    history: daily,
    limits: FREE_LIMITS,
    note: "Cloudflare Analytics can be delayed or sampled; use the Cloudflare dashboard for definitive billing metrics."
  };
}

async function requestMetrics(env: Env, now: Date, fetcher: typeof fetch): Promise<Metrics> {
  const today = startOfUtcDay(now);
  const start = new Date(today.getTime() - 6 * 86_400_000);
  const scriptName = String(env.CLOUDFLARE_WORKER_NAME || DEFAULT_SCRIPT_NAME).trim() || DEFAULT_SCRIPT_NAME;
  const variables = {
    accountTag: String(env.CLOUDFLARE_ACCOUNT_ID).trim(),
    scriptName,
    today: today.toISOString(),
    start: start.toISOString(),
    end: now.toISOString(),
    fromDate: utcDay(start),
    toDate: utcDay(today)
  };
  const response = await fetcher("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.CLOUDFLARE_ANALYTICS_TOKEN}`, Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables }),
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error(`Cloudflare Analytics returned HTTP ${response.status}. Check the account ID and token permissions.`);
  return parseUsageResponse(await response.json(), start, today, now, scriptName);
}

export async function getUsageAnalytics(env: Env, options: { now?: Date; force?: boolean; fetcher?: typeof fetch } = {}): Promise<Metrics> {
  const config = usageConfiguration(env);
  if (!config.enabled) {
    return {
      configured: false,
      available: false,
      hasToken: config.hasToken,
      hasAccountId: config.hasAccountId,
      limits: FREE_LIMITS,
      note: "Add CLOUDFLARE_ACCOUNT_ID and the encrypted CLOUDFLARE_ANALYTICS_TOKEN Worker secret to show live metrics."
    };
  }
  const now = options.now ?? new Date();
  const nowMs = now.getTime();
  const scriptName = String(env.CLOUDFLARE_WORKER_NAME || DEFAULT_SCRIPT_NAME).trim() || DEFAULT_SCRIPT_NAME;
  const identity = `${String(env.CLOUDFLARE_ACCOUNT_ID).trim()}:${scriptName}`;
  if (!options.force && cached && cached.identity === identity && cached.until > nowMs && cached.data.todayUtc === utcDay(now)) return cached.data;
  if (inFlight && inFlight.identity === identity) return inFlight.promise;
  const pending = requestMetrics(env, now, options.fetcher ?? fetch);
  inFlight = { identity, promise: pending };
  try {
    const data = await pending;
    cached = { identity, until: nowMs + CACHE_MS, data };
    return data;
  } finally {
    if (inFlight && inFlight.promise === pending) inFlight = null;
  }
}

export function resetUsageCache(): void {
  cached = null;
  inFlight = null;
}
