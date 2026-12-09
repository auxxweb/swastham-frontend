/**
 * The site's base path: "/" on its own domain, or e.g. "/swastham-frontend/"
 * when served as a GitHub Pages project site. Set at build time with BASE_PATH.
 */
export const BASE = import.meta.env.BASE_URL || "/";
export const ROUTER_BASENAME = BASE.replace(/\/$/, "");

/** Prefixes a root-relative public file path ("/images/…") with the base path. */
export function asset(p) {
  return typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? `${ROUTER_BASENAME}${p}` : p;
}

/** Removes the base path from a browser pathname (for comparing with app routes). */
export function stripBase(pathname) {
  return ROUTER_BASENAME && pathname.startsWith(ROUTER_BASENAME) ? pathname.slice(ROUTER_BASENAME.length) || "/" : pathname;
}
