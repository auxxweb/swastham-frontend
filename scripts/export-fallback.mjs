/**
 * Exports the website's built-in content (src/data/fallback) as JSON for the
 * backend seeder, so the CMS starts with exactly what the live site shows.
 *
 *   npm run export:fallback -w frontend
 *   → backend/src/seeders/data/fallback.json
 */
import fs from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";

const root = path.resolve(import.meta.dirname, "..");
const out = path.resolve(root, "..", "backend", "src", "seeders", "data", "fallback.json");

const server = await createServer({ root, logLevel: "error", server: { middlewareMode: true }, appType: "custom" });
try {
  const { fallbackContent } = await server.ssrLoadModule("/src/data/fallback/index.js");
  const { pageTitles } = await server.ssrLoadModule("/src/data/fallback/pages.js");
  const { images } = await server.ssrLoadModule("/src/data/fallback/images.js");
  const data = {
    exportedAt: new Date().toISOString(),
    content: fallbackContent,
    pageTitles,
    imageAlts: Object.fromEntries(Object.entries(images).map(([k, v]) => [k, v.alt])),
  };
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, JSON.stringify(data, null, 2) + "\n");
  console.log(`✓ Wrote ${path.relative(path.resolve(root, ".."), out)}`);
} finally {
  await server.close();
}
