/**
 * Server entry used by scripts/prerender.mjs to render each route to static
 * HTML at build time (SEO, fast first paint, GitHub Pages friendly).
 *
 * `initial` is the CMS content the page is rendered with (or null for the
 * built-in fallback); it is embedded in the HTML so the browser hydrates with
 * exactly the same content.
 */
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router";
import { ROUTER_BASENAME } from "./lib/base.js";
import { StrictMode } from "react";
import App from "./App.jsx";
import ContentProvider from "./context/ContentProvider.jsx";
import { fallbackContent } from "./data/fallback/index.js";
import { HeadProvider, headToHtml } from "./lib/seo.jsx";
import { overridesFromBundle } from "./services/adapters.js";
import { mergeContent } from "./services/content.js";

/** Builds the prerender snapshot from a /public/bundle response (or null → fallback). */
export function snapshotFromBundle(bundle) {
  if (!bundle?.data) return null;
  return { overrides: overridesFromBundle(bundle.data, bundle.meta, fallbackContent), contentVersion: Number(bundle.meta?.contentVersion) || 0 };
}

/** Every address to prerender for the given snapshot. */
export function routesFor(snapshot) {
  const c = mergeContent(fallbackContent, snapshot?.overrides);
  const sys = ["/about/", "/services/", "/projects/", "/gallery/", "/manufacturing/", "/blogs/", "/faq/", "/careers/", "/contact/", "/testimonials/", "/privacy/", "/terms/"];
  return [
    "/",
    ...sys,
    ...c.services.map((s) => `/services/${s.slug}/`),
    ...c.collections.map((x) => `/projects/${x.slug}/`),
    ...c.projects.map((p) => `/projects/${p.collection}/${p.slug}/`),
    ...c.blogs.map((b) => `/blogs/${b.slug}/`),
    ...c.customPages.map((p) => `/${p.slug}/`),
  ];
}

/** Pages that ask search engines not to index them (left out of the sitemap). */
export function noindexPaths(snapshot) {
  const c = mergeContent(fallbackContent, snapshot?.overrides);
  const out = new Set();
  for (const [k, p] of Object.entries(c.pages)) if (p.seo?.noindex) out.add(k === "privacy" || k === "terms" ? `/${k}/` : `/${k}/`);
  for (const p of c.customPages) if (p.seo?.noindex) out.add(`/${p.slug}/`);
  for (const s of c.services) if (s.seo?.noindex) out.add(`/services/${s.slug}/`);
  for (const b of c.blogs) if (b.seo?.noindex) out.add(`/blogs/${b.slug}/`);
  for (const p of c.projects) if (p.seo?.noindex) out.add(`/projects/${p.collection}/${p.slug}/`);
  return { paths: out, allowIndexing: c.seo.allowIndexing !== false };
}

export async function render(url, snapshot = null) {
  const head = { current: null };
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <HeadProvider value={head}>
        <ContentProvider initial={snapshot}>
          <StaticRouter location={ROUTER_BASENAME + url} basename={ROUTER_BASENAME || undefined}>
            <App />
          </StaticRouter>
        </ContentProvider>
      </HeadProvider>
    </StrictMode>,
    // Emit every Suspense boundary inline (no out-of-order completion scripts),
    // so crawlers and no-JS visitors get complete HTML.
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  );
  const chunks = [];
  for await (const c of prelude) chunks.push(Buffer.from(c));
  return { html: Buffer.concat(chunks).toString("utf8"), head: headToHtml(head.current) };
}
