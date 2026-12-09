/**
 * Zero-downtime fallback: the website must always render complete content,
 * whatever the CMS API does. Modules are loaded through Vite (same transforms
 * as the real build).
 */
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createServer } from "vite";

process.env.VITE_API_URL = "https://api.example.test";
let server;
let fb;
let adapters;
let content;
let api;
let safe;
let ssr;

before(async () => {
  server = await createServer({ root: path.resolve(import.meta.dirname, ".."), logLevel: "error", server: { middlewareMode: true }, appType: "custom", ssr: { noExternal: [] }, configFile: false, plugins: [(await import("@vitejs/plugin-react")).default()] });
  ({ fallbackContent: fb } = await server.ssrLoadModule("/src/data/fallback/index.js"));
  adapters = await server.ssrLoadModule("/src/services/adapters.js");
  content = await server.ssrLoadModule("/src/services/content.js");
  api = await server.ssrLoadModule("/src/services/api.js");
  safe = await server.ssrLoadModule("/src/lib/safeHtml.js");
  ssr = await server.ssrLoadModule("/src/entry-server.jsx");
});
after(() => server?.close());

const bundle = (data, managed) => ({ data, meta: { managed, contentVersion: 3 } });
const project = (o = {}) => ({ id: "p1", title: "CMS Kitchen", slug: "cms-kitchen", collectionSlug: "modular-kitchens", cover: { local: "project-09" }, gallery: [], ...o });

describe("content without the CMS", () => {
  test("no overrides → the complete built-in website", () => {
    const c = content.mergeContent(fb, {});
    assert.equal(c.company.email, "info@swastaminteriors.com");
    assert.equal(c.projects.length, 13);
    assert.equal(c.services.length, 10);
    assert.equal(c.home.hero.heading, "Spaces That Feel Like Home.");
    assert.match(c.whatsappLink(), /^https:\/\/wa\.me\/919895443222\?text=/);
  });

  test("an empty database (nothing managed) changes nothing", () => {
    const o = adapters.overridesFromBundle({ projects: [], services: [], settings: null }, { managed: { projects: false, services: false, settings: false } }, fb);
    assert.deepEqual(o, {});
  });

  test("a missing or malformed response keeps every resource on the fallback", () => {
    assert.deepEqual(adapters.overridesFromBundle({}, undefined, fb), {});
    const o = adapters.overridesFromBundle({ settings: "oops", projects: { not: "a list" }, navigation: { header: [] } }, { managed: { settings: true, projects: true, navigation: true } }, fb);
    assert.equal(o.settings, undefined);
    assert.equal(o.projects, undefined);
    assert.equal(o.navigation, undefined, "an empty menu never replaces the real one");
  });
});

describe("partial (per-resource) fallback", () => {
  test("only managed resources are replaced", () => {
    const o = adapters.overridesFromBundle(bundle({ projects: [project()], services: [] }, { projects: true, services: false }).data, { managed: { projects: true, services: false } }, fb);
    const c = content.mergeContent(fb, o);
    assert.deepEqual(c.projects.map((p) => p.slug), ["cms-kitchen"]);
    assert.equal(c.services.length, 10, "services stay on the built-in list");
  });

  test("invalid items are dropped, valid ones kept", () => {
    const list = [project(), project({ id: "p2", slug: "", title: "No slug" }), project({ id: "p3", slug: "no-cover", cover: null }), project({ id: "p4", slug: "orphan", collectionSlug: "does-not-exist" })];
    const c = content.mergeContent(fb, adapters.overridesFromBundle({ projects: list }, { managed: { projects: true } }, fb));
    assert.deepEqual(c.projects.map((p) => p.slug), ["cms-kitchen"], "orphans without a website collection are hidden too");
  });

  test("missing optional settings fall back field by field", () => {
    const o = adapters.overridesFromBundle({ settings: { contact: { email: "hello@swastaminteriors.com", phones: [] } } }, { managed: { settings: true } }, fb);
    const c = content.mergeContent(fb, o);
    assert.equal(c.company.email, "hello@swastaminteriors.com");
    assert.equal(c.company.phones.length, 2, "no phones in CMS → built-in phones");
    assert.equal(c.company.address.full, fb.company.address.full);
  });

  test("homepage: custom order and italic words; the villa journey is never CMS-managed", () => {
    const o = adapters.overridesFromBundle(
      { homepage: { sectionOrder: ["about", "hero"], hero: { visible: true, heading: "Spaces That Feel Like Home." }, villa: { visible: false }, cta: { heading: "New closing line" } } },
      { managed: { homepage: true } },
      fb
    );
    const c = content.mergeContent(fb, o);
    assert.deepEqual(c.home.sectionOrder.slice(0, 2), ["about", "hero"]);
    assert.equal(c.home.sectionOrder.length, fb.home.sectionOrder.length, "sections not in the saved order are kept");
    assert.equal(c.home.villa.visible, true, "villa data in the CMS is ignored");
    assert.equal(c.home.sectionOrder[c.home.sectionOrder.indexOf("hero") + 1], "villa", "villa always follows the main banner");
    assert.deepEqual(c.home.hero.italic, [3, 4], "unchanged heading keeps its styling");
    assert.deepEqual(c.home.cta.italic, [], "a new heading isn't given stale italics");
    assert.equal(c.home.hero.image, "project-13", "missing image → built-in image");
  });

  test("preview replaces one item without touching the rest", () => {
    const merged = content.mergeContent(fb, {});
    const o = adapters.overridesFromPreview("services", { id: "s1", title: "Residential Interiors (draft)", slug: "residential-interiors", group: "Homes", summary: "Draft", image: { local: "project-03" } }, merged, fb);
    const c = content.mergeContent(fb, o);
    assert.equal(c.getService("residential-interiors").title, "Residential Interiors (draft)");
    assert.equal(c.services.length, 10);
  });
});

describe("API client never breaks rendering", () => {
  const realFetch = globalThis.fetch;
  after(() => (globalThis.fetch = realFetch));

  test("network error → null", async () => {
    globalThis.fetch = async () => {
      throw new TypeError("Failed to fetch");
    };
    assert.equal(await api.apiGet("/public/bundle"), null);
  });

  test("server error, invalid JSON or unexpected shape → null", async () => {
    globalThis.fetch = async () => new Response("oops", { status: 500 });
    assert.equal(await api.apiGet("/public/bundle"), null);
    globalThis.fetch = async () => new Response("<html>", { status: 200 });
    assert.equal(await api.apiGet("/public/bundle"), null);
    globalThis.fetch = async () => Response.json({ hello: "world" });
    assert.equal(await api.apiGet("/public/bundle"), null);
  });

  test("slow API → gives up after the timeout", async () => {
    globalThis.fetch = (_u, { signal }) => new Promise((_r, reject) => signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));
    const t0 = Date.now();
    assert.equal(await api.apiGet("/public/bundle", { timeout: 150 }), null);
    assert.ok(Date.now() - t0 < 1000);
  });

  test("enquiry: validation errors are reported, unreachable server is flagged for fallback", async () => {
    globalThis.fetch = async () => Response.json({ success: false, message: "Please check the highlighted fields.", details: { errors: [{ path: "phoneNumber" }] } }, { status: 422 });
    await assert.rejects(api.apiPost("/public/leads", {}), (e) => e.status === 422 && !e.unreachable);
    globalThis.fetch = async () => {
      throw new TypeError("offline");
    };
    await assert.rejects(api.apiPost("/public/leads", {}), (e) => e.unreachable === true);
  });
});

describe("rendering", () => {
  test("prerender with no CMS content renders the full built-in homepage", async () => {
    const { html, head } = await ssr.render("/", null);
    assert.match(html, /Spaces/);
    assert.match(html, /Rooted in/);
    assert.match(head, /<title>Swastam Interiors \| Interior Designers in Kochi, Kerala<\/title>/);
  });

  test("prerender with CMS content uses it", async () => {
    const snap = ssr.snapshotFromBundle(bundle({ homepage: { hero: { heading: "Homes Made With Care." } } }, { homepage: true }));
    const { html } = await ssr.render("/", snap);
    assert.match(html, /Made/);
    assert.match(html, /Care\./);
    assert.doesNotMatch(html, /Feel Like Home/);
  });

  test("CMS custom pages and project detail pages are routable", async () => {
    const snap = ssr.snapshotFromBundle(bundle({ pages: [{ id: "x", title: "Our Story", slug: "our-story", blocks: [{ type: "paragraph", html: "<p>Since 2014</p><script>bad()</script>" }] }] }, { pages: true }));
    assert.ok(ssr.routesFor(snap).includes("/our-story/"));
    assert.ok(ssr.routesFor(null).includes("/projects/modular-kitchens/kakkanad-parallel-kitchen/"));
    const { html } = await ssr.render("/our-story/", snap);
    assert.match(html, /Since 2014/);
    assert.doesNotMatch(html, /bad\(\)/);
  });
});

describe("rich text safety", () => {
  test("only allowed tags and safe links survive", () => {
    const out = safe.safeHtml('<p onclick="x()">Hi <a href="javascript:alert(1)">bad</a> <a href="https://ok.example">ok</a><img src=x onerror=alert(1)><script>alert(1)</script></p>');
    assert.doesNotMatch(out, /onclick|javascript:|<img|<script|onerror/);
    assert.match(out, /<a href="https:\/\/ok\.example\/" target="_blank" rel="noopener noreferrer">ok<\/a>/);
  });
});
