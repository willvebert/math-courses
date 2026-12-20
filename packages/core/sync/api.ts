/** Same-origin JSON fetch wrapper. Never throws for HTTP errors; network failures reject (caller treats as offline). */
export interface ApiResult<T = unknown> {
  status: number;
  ok: boolean;
  data: T | null;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export function createApi(fetchImpl: FetchLike = (i, init) => fetch(i, init)) {
  return async function api<T = Record<string, unknown>>(path: string, init: { method?: string; body?: unknown } = {}): Promise<ApiResult<T>> {
    const headers: Record<string, string> = { Accept: "application/json" };
    let body: string | undefined;
    if (init.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.body);
    }
    const res = await fetchImpl(path, { method: init.method ?? "GET", credentials: "same-origin", headers, ...(body !== undefined ? { body } : {}) });
    let data: T | null = null;
    try {
      data = (await res.json()) as T;
    } catch {
      data = null;
    }
    return { status: res.status, ok: res.ok, data };
  };
}

export type Api = ReturnType<typeof createApi>;
