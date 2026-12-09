/**
 * Tiny head manager.
 * - Server (prerender): <Seo> pushes tags into a collector rendered into <head>.
 * - Client: <Seo> updates document.head after navigation.
 * Site name, default image and indexing come from the CMS SEO settings when published.
 */
import { createContext, useContext, useEffect } from "react";
import { ContentContext, ContentStatusContext } from "../context/ContentProvider.jsx";
import { SITE_URL } from "../data/fallback/site.js";
import { imageUrl } from "./images.js";

const HeadContext = createContext(null);
export const HeadProvider = HeadContext.Provider;

const DEFAULT_IMAGE = "/images/brand/og-share.jpg";

export function buildHead({ title, description, path = "/", image, type = "website", noindex = false, schema = [], canonical, site = {} }) {
  const siteName = site.siteName || "Swastam Interiors";
  const suffix = site.titleSuffix || siteName;
  const fullTitle = title.includes("Swastam") || title.includes(suffix) ? title : `${title} | ${suffix}`;
  const url = SITE_URL + path;
  const raw = (image && (typeof image === "string" && image.startsWith("/") ? image : imageUrl(image, 1200))) || (typeof site.defaultImage === "string" ? site.defaultImage : imageUrl(site.defaultImage, 1200)) || DEFAULT_IMAGE;
  const img = raw.startsWith("http") ? raw : SITE_URL + raw;
  const desc = description || site.defaultDescription || "";
  const robots = noindex || site.allowIndexing === false ? "noindex, follow" : "index, follow, max-image-preview:large";
  return {
    title: fullTitle,
    meta: [
      ["name", "description", desc],
      ["name", "robots", robots],
      ["property", "og:type", type],
      ["property", "og:site_name", siteName],
      ["property", "og:locale", "en_IN"],
      ["property", "og:title", fullTitle],
      ["property", "og:description", desc],
      ["property", "og:url", url],
      ["property", "og:image", img],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", fullTitle],
      ["name", "twitter:description", desc],
      ["name", "twitter:image", img],
    ],
    canonical: canonical && /^https?:\/\//.test(canonical) ? canonical : url,
    schema: schema.filter(Boolean),
  };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Serialises collected head data to HTML (used by the prerender script). */
export function headToHtml(h) {
  if (!h) return "";
  const out = [`<title>${esc(h.title)}</title>`];
  for (const [attr, key, val] of h.meta) out.push(`<meta ${attr}="${key}" content="${esc(val)}" />`);
  out.push(`<link rel="canonical" href="${esc(h.canonical)}" />`);
  for (const s of h.schema) out.push(`<script type="application/ld+json">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>`);
  return out.join("\n    ");
}

/**
 * @param {object} props  title, description, path, image (key, CMS image or URL), type, noindex, schema,
 *                        cms (optional CMS seo group: { title, description, image, noindex, canonical })
 */
export function Seo({ cms, ...props }) {
  const collector = useContext(HeadContext);
  const content = useContext(ContentContext);
  const status = useContext(ContentStatusContext);
  const merged = {
    ...props,
    title: cms?.title || props.title,
    description: cms?.description || props.description,
    image: cms?.image || props.image,
    noindex: props.noindex || cms?.noindex || status.preview,
    canonical: cms?.canonical || props.canonical,
    site: content.seo,
  };
  const head = buildHead(merged);
  if (collector) collector.current = head; // server: last one wins (page-level)

  const key = JSON.stringify(head);
  useEffect(() => {
    const h = JSON.parse(key);
    document.title = h.title;
    for (const [attr, name, val] of h.meta) {
      let el = document.head.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", val);
    }
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = h.canonical;
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((n) => n.remove());
    for (const s of h.schema) {
      const el = document.createElement("script");
      el.type = "application/ld+json";
      el.textContent = JSON.stringify(s);
      document.head.appendChild(el);
    }
  }, [key]);
  return null;
}
