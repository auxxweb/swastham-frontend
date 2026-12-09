/**
 * Defence in depth for rich text from the CMS. The API already sanitises with
 * an allowlist; this re-applies a strict allowlist before rendering, on the
 * server and in the browser alike (no DOM needed).
 */
const ALLOWED = new Set(["p", "br", "strong", "em", "u", "a", "ul", "ol", "li", "h3", "h4", "blockquote"]);
const RENAME = { b: "strong", i: "em" };

export function safeLink(href) {
  const h = String(href || "").trim();
  if (/^\/(?!\/)[^\s<>"']*$/.test(h) || /^#[\w-]+$/.test(h)) return h;
  if (/^(mailto:|tel:)[^\s<>"']+$/i.test(h)) return h;
  try {
    const u = new URL(h);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function safeHtml(html) {
  let s = String(html || "");
  // Drop dangerous elements together with their content.
  s = s.replace(/<(script|style|iframe|object|embed|template|noscript|svg|math)\b[\s\S]*?<\/\1\s*>/gi, "");
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  return s.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (m, rawTag, attrs) => {
    const closing = m.startsWith("</");
    const tag = RENAME[rawTag.toLowerCase()] || rawTag.toLowerCase();
    if (!ALLOWED.has(tag)) return "";
    if (closing) return tag === "br" ? "" : `</${tag}>`;
    if (tag === "a") {
      const hm = attrs.match(/\shref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = safeLink(hm ? (hm[2] ?? hm[3] ?? hm[4]).replace(/&amp;/g, "&") : "");
      if (!href) return "<a>";
      const ext = /^https?:/i.test(href);
      return `<a href="${escapeAttr(href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>`;
    }
    return `<${tag}>`;
  });
}
