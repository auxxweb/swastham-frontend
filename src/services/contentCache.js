/**
 * Last successful CMS content, kept in localStorage so repeat visits show the
 * latest published content instantly — even if the API is down later.
 * Only public, published website content is stored (never leads or drafts).
 */
const KEY = "swastam:content:v1";
const MAX_AGE = 30 * 864e5;

export function readCache() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (!c || typeof c !== "object" || !c.overrides || Date.now() - c.savedAt > MAX_AGE) return null;
    return c;
  } catch {
    return null;
  }
}

export function writeCache(overrides, contentVersion) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), contentVersion, overrides }));
  } catch {
    /* storage full or blocked — fine */
  }
}

export function clearCache() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
