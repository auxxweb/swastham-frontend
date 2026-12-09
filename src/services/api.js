/**
 * Public API client. Every call has a timeout and never throws into rendering:
 * callers get null on any failure and keep showing built-in content.
 *
 * VITE_API_URL — e.g. https://api.swastaminteriors.com/api/v1 (the /api/v1 part is optional).
 * Empty → the website runs entirely on its built-in content.
 */
// Accepts the address with or without /api/v1 (both are common in hosting dashboards).
export const API_URL = String(import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");
export const ADMIN_URL = String(import.meta.env.VITE_ADMIN_URL || "").trim().replace(/\/$/, "");
export const apiEnabled = /^https?:\/\//.test(API_URL);

export async function apiGet(path, { timeout = 6000, signal } = {}) {
  if (!apiEnabled) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(`${API_URL}/api/v1${path}`, { signal: ctrl.signal, headers: { Accept: "application/json" }, credentials: "omit" });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json || json.success !== true || !("data" in json)) return null;
    return json;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
    signal?.removeEventListener("abort", onAbort);
  }
}

/** POST that reports the server's answer faithfully (never pretends success). */
export async function apiPost(path, body, { timeout = 15000 } = {}) {
  if (!apiEnabled) throw Object.assign(new Error("API not configured"), { unreachable: true });
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), credentials: "omit" });
  } catch {
    throw Object.assign(new Error("We couldn't reach our server."), { unreachable: true });
  } finally {
    clearTimeout(t);
  }
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* not JSON */
  }
  if (res.status >= 500 || res.status === 404 || !json) throw Object.assign(new Error("Our server had a problem."), { unreachable: true, status: res.status });
  if (!res.ok || json.success !== true) throw Object.assign(new Error(json.message || "Submission failed. Please try again."), { status: res.status, details: json.details });
  return json;
}

/** Fire-and-forget anonymous click counter (WhatsApp / call taps). */
export function trackEvent(type, page) {
  if (!apiEnabled || typeof navigator === "undefined") return;
  try {
    const body = JSON.stringify({ type, page });
    const url = `${API_URL}/api/v1/public/events`;
    if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }));
    else fetch(url, { method: "POST", body, headers: { "Content-Type": "text/plain" }, keepalive: true }).catch(() => {});
  } catch {
    /* ignore */
  }
}
