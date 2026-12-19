/** Practice Site parity: URL-safe Base64, PBKDF2-SHA256 (100k), HMAC-SHA256, constant-time compare. */
export const HASH_ITERATIONS = 100_000;
export const encoder = new TextEncoder();
export const decoder = new TextDecoder();

export function b64(input: Uint8Array | ArrayBuffer): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i] as number);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function unb64(str: string): Uint8Array {
  const norm = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 === 0 ? "" : "=".repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function sha256(value: unknown): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(String(value)));
  return b64(new Uint8Array(digest));
}

export async function derivePassword(password: string, saltB64: string, iterations: number = HASH_ITERATIONS): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(String(password)), { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: unb64(saltB64), iterations: Number(iterations) || HASH_ITERATIONS },
    key,
    256
  );
  return b64(new Uint8Array(bits));
}

export function safeCompare(a: unknown, b: unknown): boolean {
  const ab = encoder.encode(String(a ?? ""));
  const bb = encoder.encode(String(b ?? ""));
  const maxLen = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < maxLen; i++) diff |= (ab[i] || 0) ^ (bb[i] || 0);
  return diff === 0;
}

export async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(String(secret)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(String(data)));
  return b64(new Uint8Array(sig));
}

export function randomId(byteLen = 32): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return b64(bytes);
}
