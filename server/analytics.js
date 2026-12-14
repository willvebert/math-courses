/**
 * Vebert Does Math — Learning Platform Cloudflare Usage Analytics (`server/analytics.js`)
 *
 * Read-only Cloudflare GraphQL Analytics client for authenticated administrators.
 * - Never sends API tokens or Cloudflare account identifiers to the browser.
 * - Never writes usage records to D1.
 * - Caches results per Worker isolate for 10 minutes and resets automatically at 00:00 UTC.
 * - Deduplicates concurrent in-flight refreshes.
 */

export const FREE_LIMITS = Object.freeze({
  workerRequests: 100_000,
  d1RowsRead: 5_000_000,
  d1RowsWritten: 100_000
});

const DEFAULT_SCRIPT_NAME = "math-courses";
const CACHE_MS = 10 * 60 * 1000;
let cached = null;
let inFlight = null;

// Workers dataset aggregated at hourly resolution for a bounded 7-day chart;
// D1 rows grouped by UTC date. Today starts at 00:00 UTC, matching Cloudflare's
// daily free-tier resets.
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

function safeNumber(value) {
  const result = Number(value);
  return Number.isFinite(result) && result >= 0 ? result : 0;
}

function sumField(rows, key) {
  return (Array.isArray(rows) ? rows : []).reduce(
    (total, row) => total + safeNumber(row && row.sum && row.sum[key]),
    0
  );
}

function utcDay(date) {
  return date.toISOString().slice(0, 10);
}

function startOfUtcDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function daysFrom(start, count) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(start.getTime() + index * 86_400_000);
    return { date: utcDay(date), requests: 0 };
  });
}

export function usageConfiguration(env) {
  const accountId = String((env && env.CLOUDFLARE_ACCOUNT_ID) || "").trim();
  const hasToken = Boolean(env && env.CLOUDFLARE_ANALYTICS_TOKEN);
  const hasAccountId = /^[a-f0-9]{32}$/i.test(accountId);
  return {
    enabled: Boolean(hasToken && hasAccountId),
    hasToken,
    hasAccountId
  };
}

export function parseUsageResponse(payload, start, today, now, scriptName = DEFAULT_SCRIPT_NAME) {
  if (payload && Array.isArray(payload.errors) && payload.errors.length > 0) {
    throw new Error("Cloudflare Analytics rejected the metrics query. Check the read-only token permissions and account ID.");
  }
  const account = payload && payload.data && payload.data.viewer && payload.data.viewer.accounts && payload.data.viewer.accounts[0];
  if (!account) {
    throw new Error("Cloudflare Analytics did not return this account. Verify the account ID and token scope.");
  }

  const daily = daysFrom(start, 7);
  const dayByDate = new Map(daily.map((item) => [item.date, item]));
  for (const row of account.siteHistory || []) {
    const day = String((row && row.dimensions && row.dimensions.datetimeHour) || "").slice(0, 10);
    const entry = dayByDate.get(day);
    if (entry) {
      entry.requests += safeNumber(row && row.sum && row.sum.requests);
    }
  }

  const todayLabel = utcDay(today);
  const todayDb = (account.databaseHistory || []).filter(
    (row) => row && row.dimensions && row.dimensions.date === todayLabel
  );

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

async function requestMetrics(env, now = new Date(), fetcher = fetch) {
  const today = startOfUtcDay(now);
  const start = new Date(today.getTime() - 6 * 86_400_000);
  const scriptName = String((env && env.CLOUDFLARE_WORKER_NAME) || DEFAULT_SCRIPT_NAME).trim() || DEFAULT_SCRIPT_NAME;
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
    headers: {
      Authorization: `Bearer ${env.CLOUDFLARE_ANALYTICS_TOKEN}`,
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query: QUERY, variables }),
    signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined
  });

  if (!response.ok) {
    throw new Error(`Cloudflare Analytics returned HTTP ${response.status}. Check the account ID and token permissions.`);
  }
  return parseUsageResponse(await response.json(), start, today, now, scriptName);
}

export async function getUsageAnalytics(env, options = {}) {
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

  const now = options.now || new Date();
  const nowMs = now.getTime();
  const scriptName = String((env && env.CLOUDFLARE_WORKER_NAME) || DEFAULT_SCRIPT_NAME).trim() || DEFAULT_SCRIPT_NAME;
  const identity = `${String(env.CLOUDFLARE_ACCOUNT_ID).trim()}:${scriptName}`;

  // Never serve yesterday's cached counters after Cloudflare's 00:00 UTC reset.
  if (
    !options.force &&
    cached &&
    cached.identity === identity &&
    cached.until > nowMs &&
    cached.data &&
    cached.data.todayUtc === utcDay(now)
  ) {
    return cached.data;
  }

  if (inFlight && inFlight.identity === identity) {
    return inFlight.promise;
  }

  const pending = requestMetrics(env, now, options.fetcher || fetch);
  inFlight = { identity, promise: pending };
  try {
    const data = await pending;
    cached = { identity, until: nowMs + CACHE_MS, data };
    return data;
  } finally {
    if (inFlight && inFlight.promise === pending) {
      inFlight = null;
    }
  }
}

export function resetUsageCache() {
  cached = null;
  inFlight = null;
}
