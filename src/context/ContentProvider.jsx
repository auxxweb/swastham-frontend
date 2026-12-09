/**
 * Website content with zero-downtime fallback.
 *
 *  1. Renders immediately from `initial` (the content the page was prerendered
 *     with) or the built-in fallback — so hydration always matches the HTML.
 *  2. After hydration: applies the last good CMS content from localStorage,
 *     then fetches /public/bundle in the background (with a timeout).
 *  3. Each resource is replaced only when the CMS manages it and its data is
 *     valid; anything else keeps the built-in content.
 *  4. Preview mode (?preview=<token> or live messages from Swastam Studio)
 *     shows drafts on this device only.
 */
import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { fallbackContent } from "../data/fallback/index.js";
import { overridesFromBundle, overridesFromPreview } from "../services/adapters.js";
import { ADMIN_URL, apiEnabled, apiGet } from "../services/api.js";
import { mergeContent } from "../services/content.js";
import { readCache, writeCache } from "../services/contentCache.js";

export const ContentContext = createContext(mergeContent(fallbackContent));
export const ContentStatusContext = createContext({ source: "fallback", preview: false });

function previewParam() {
  try {
    return new URLSearchParams(window.location.search).get("preview");
  } catch {
    return null;
  }
}

function allowedAdminOrigin(origin) {
  if (ADMIN_URL && origin === new URL(ADMIN_URL).origin) return true;
  return import.meta.env.DEV && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

export default function ContentProvider({ initial = null, children }) {
  const [overrides, setOverrides] = useState(initial?.overrides || {});
  const [status, setStatus] = useState({ source: initial ? "prerendered" : "fallback", preview: false, contentVersion: initial?.contentVersion ?? null });
  const versionRef = useRef(initial?.contentVersion ?? -1);

  useEffect(() => {
    if (!apiEnabled) return undefined;
    const ctrl = new AbortController();
    const preview = previewParam();

    // 1) Last good content from this browser (newer than the prerendered copy only).
    const cached = readCache();
    if (!preview && cached && cached.contentVersion > versionRef.current) {
      versionRef.current = cached.contentVersion;
      setOverrides(cached.overrides);
      setStatus((s) => ({ ...s, source: "cache", contentVersion: cached.contentVersion }));
    }

    // 2) Fresh content in the background.
    (async () => {
      const res = await apiGet("/public/bundle", { signal: ctrl.signal });
      if (ctrl.signal.aborted) return;
      let base = null;
      if (res) {
        base = overridesFromBundle(res.data || {}, res.meta, fallbackContent);
        const v = Number(res.meta?.contentVersion) || 0;
        if (!preview) writeCache(base, v);
        versionRef.current = v;
        setOverrides(base);
        setStatus((s) => ({ ...s, source: "api", contentVersion: v }));
      }
      // 3) Signed draft preview.
      if (preview && preview !== "live") {
        const p = await apiGet(`/public/preview?token=${encodeURIComponent(preview)}`, { signal: ctrl.signal, timeout: 10000 });
        if (p?.data?.data) {
          setOverrides((cur) => {
            const merged = mergeContent(fallbackContent, cur);
            return { ...cur, ...overridesFromPreview(p.data.resource, p.data.data, merged, fallbackContent) };
          });
          setStatus((s) => ({ ...s, preview: true }));
        }
      }
    })();
    return () => ctrl.abort();
  }, []);

  // 4) Live preview from the admin's split-screen editor (only in ?preview=live).
  useEffect(() => {
    if (previewParam() !== "live") return undefined;
    setStatus((s) => ({ ...s, preview: true }));
    const onMessage = (e) => {
      if (!allowedAdminOrigin(e.origin)) return;
      const m = e.data;
      if (!m || m.type !== "swastam:preview" || typeof m.resource !== "string" || !m.data) return;
      setOverrides((cur) => {
        const merged = mergeContent(fallbackContent, cur);
        return { ...cur, ...overridesFromPreview(m.resource, m.data, merged, fallbackContent) };
      });
      if (m.scrollTo) requestAnimationFrame(() => document.getElementById(m.scrollTo)?.scrollIntoView({ block: "start" }));
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: "swastam:preview-ready" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const content = useMemo(() => mergeContent(fallbackContent, overrides), [overrides]);
  return (
    <ContentContext.Provider value={content}>
      <ContentStatusContext.Provider value={status}>{children}</ContentStatusContext.Provider>
    </ContentContext.Provider>
  );
}
