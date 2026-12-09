/**
 * Prerender every route to static HTML after `vite build`.
 * Writes dist/<route>/index.html, dist/404.html, sitemap.xml and robots.txt.
 *
 * Content: if the CMS API is reachable (VITE_API_URL, or PRERENDER_API_URL),
 * published CMS content is rendered into the HTML and embedded for hydration.
 * If not, the build uses the built-in content — a build never fails because
 * the API is down.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const SITE = (process.env.VITE_SITE_URL || "https://swastaminteriors.com").replace(/\/$/, "");
const API = (process.env.PRERENDER_API_URL || process.env.VITE_API_URL || "").trim().replace(/\/+$/, "").replace(/\/api\/v1$/, "");

const template = await fs.readFile(path.join(dist, "index.html"), "utf8");
const { render, snapshotFromBundle, routesFor, noindexPaths } = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);

async function fetchBundle() {
  if (!/^https?:\/\//.test(API)) {
    console.log("ℹ No API configured — prerendering built-in content.");
    return null;
  }
  try {
    const res = await fetch(`${API}/api/v1/public/bundle`, { signal: AbortSignal.timeout(15000), headers: { Accept: "application/json" } });
    const json = await res.json();
    if (!res.ok || json.success !== true) throw new Error(`HTTP ${res.status}`);
    console.log(`✓ CMS content loaded (content version ${json.meta?.contentVersion ?? "?"})`);
    return json;
  } catch (err) {
    console.warn(`⚠ CMS API unavailable (${err.message}) — prerendering built-in content.`);
    return null;
  }
}

const snapshot = snapshotFromBundle(await fetchBundle());
const routes = [...new Set(routesFor(snapshot))];
const snapshotTag = snapshot ? `<script type="application/json" id="swastam-content">${JSON.stringify(snapshot).replace(/</g, "\\u003c")}</script>` : "";

// data-route lets the client hydrate only when the markup belongs to the URL
// being viewed (a host's SPA fallback may serve another route's HTML).
function page(html, head, route) {
  return template
    .replace("<!--head-->", head)
    .replace('<div id="root">', `<div id="root" data-route="${route}">`)
    .replace("<!--app-->", html)
    .replace("</body>", `${snapshotTag}</body>`);
}

for (const url of routes) {
  const { html, head } = await render(url, snapshot);
  const file = path.join(dist, url, "index.html");
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, page(html, head, url));
  console.log("✓", url);
}

// 404 (GitHub Pages serves /404.html for unknown paths)
{
  const { html, head } = await render("/__not-found__/", snapshot);
  await fs.writeFile(path.join(dist, "404.html"), page(html, head, "*"));
  console.log("✓ /404.html");
}

const { paths: hidden, allowIndexing } = noindexPaths(snapshot);
const listed = routes.filter((u) => !hidden.has(u));
const priority = (u) => (u === "/" ? "1.0" : u.split("/").filter(Boolean).length === 1 ? "0.8" : "0.6");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((u) => `  <url><loc>${SITE}${u}</loc><priority>${priority(u)}</priority></url>`).join("\n")}
</urlset>
`;
await fs.writeFile(path.join(dist, "sitemap.xml"), sitemap);
await fs.writeFile(path.join(dist, "robots.txt"), allowIndexing ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n");
await fs.rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`\nPrerendered ${routes.length} routes + 404, sitemap.xml, robots.txt${snapshot ? " (CMS content)" : " (built-in content)"}`);
