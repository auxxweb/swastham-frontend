// Interaction tests against `vite preview` (port 4173).
// Form POSTs to Google Apps Script are intercepted — nothing reaches the live sheet.
import { chromium } from "playwright";
const BASE = "http://localhost:4173";
const b = await chromium.launch();
const results = [];
const ok = (name, pass, info = "") => results.push(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);

async function page(w = 1440, h = 900) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && p.errs.push(m.text()));
  const posts = [];
  await p.route(/script\.google\.com/, async (r) => {
    posts.push(r.request().postData());
    await r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ result: "success" }) });
  });
  p.posts = posts;
  return p;
}

// Gallery filters + lightbox
{
  const p = await page();
  await p.goto(BASE + "/gallery/", { waitUntil: "networkidle" });
  const count = () => p.$$eval(".gallery__item, [class*=gallery] figure, [class*=gallery] button.gallery__tile", (e) => e.length);
  const all = await count();
  const filters = await p.$$("[role=tablist] button, .filters button");
  let filtered = all;
  if (filters[1]) {
    await filters[1].click();
    await p.waitForTimeout(600);
    filtered = await count();
  }
  ok("gallery filter changes item count", filters.length > 1 && filtered < all, `${all} → ${filtered}, ${filters.length} filters`);
  const opener = await p.$(".gallery button, [class*=gallery] button:not(.filters button)");
  const tiles = await p.$$("main button");
  const tile = (await p.$$(".gallery__tile, .gallery button.gallery__open, .masonry button"))[0] || opener;
  if (tile) {
    await tile.click();
    await p.waitForTimeout(500);
    const open = await p.$("[role=dialog]");
    ok("lightbox opens", !!open);
    const before = await p.$eval("[role=dialog] img", (i) => i.currentSrc).catch(() => "");
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(400);
    const after = await p.$eval("[role=dialog] img", (i) => i.currentSrc).catch(() => "");
    ok("lightbox arrow key navigates", before && after && before !== after);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
    ok("lightbox closes on Esc", !(await p.$("[role=dialog]")));
  } else ok("lightbox opener found", false, `${tiles.length} buttons in main`);
  ok("gallery: no console errors", !p.errs.length, p.errs.join(" | "));
  await p.close();
}

// FAQ accordion
{
  const p = await page();
  await p.goto(BASE + "/faq/", { waitUntil: "networkidle" });
  const btns = await p.$$("button[aria-expanded]");
  const target = btns[1];
  const was = await target.getAttribute("aria-expanded");
  await target.click();
  await p.waitForTimeout(500);
  const now = await target.getAttribute("aria-expanded");
  ok("accordion toggles aria-expanded", was !== now, `${was} → ${now}`);
  const panelId = await target.getAttribute("aria-controls");
  const visible = await p.$eval(`[id="${panelId}"]`, (e) => e.getBoundingClientRect().height > 10).catch(() => false);
  ok("accordion panel visible when open", now === "true" ? visible : true);
  const ld = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent).join(""));
  ok("FAQ page has FAQPage schema", ld.includes('"FAQPage"'));
  await p.close();
}

// Mobile menu
{
  const p = await page(390, 844);
  await p.goto(BASE + "/about/", { waitUntil: "networkidle" });
  const toggle = await p.$("header button[aria-expanded]");
  await toggle.click();
  await p.waitForTimeout(600);
  ok("mobile menu opens", (await toggle.getAttribute("aria-expanded")) === "true");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(500);
  ok("mobile menu closes on Esc", (await toggle.getAttribute("aria-expanded")) === "false");
  await toggle.click();
  await p.waitForTimeout(600);
  await p.click("text=Contact >> visible=true");
  await p.waitForURL(/\/contact\/$/);
  await p.waitForTimeout(500);
  ok("mobile menu link navigates + closes", p.url().endsWith("/contact/") && (await toggle.getAttribute("aria-expanded")) === "false");
  ok("mobile: no console errors", !p.errs.length, p.errs.join(" | "));
  await p.close();
}

// Contact form: validation, spam timing, payload
{
  const p = await page();
  await p.goto(BASE + "/contact/", { waitUntil: "networkidle" });
  const form = await p.$("main form");
  await form.$eval('button[type="submit"]', (b) => b.click());
  await p.waitForTimeout(400);
  const invalid = await p.$$eval("main form [aria-invalid=true]", (e) => e.map((x) => x.name));
  ok("empty submit shows field errors", invalid.length >= 1, invalid.join(","));
  ok("empty submit sends nothing", p.posts.length === 0);
  await p.fill('main form [name="name"]', "QA Test");
  await p.fill('main form [name="phoneNumber"]', "12");
  await p.fill('main form [name="email"]', "not-an-email");
  await form.$eval('button[type="submit"]', (b) => b.click());
  await p.waitForTimeout(400);
  const inv2 = await p.$$eval("main form [aria-invalid=true]", (e) => e.map((x) => x.name));
  ok("bad phone/email rejected", inv2.includes("phoneNumber") && inv2.includes("email"), inv2.join(","));
  await p.fill('main form [name="phoneNumber"]', "+91 98954 43222");
  await p.fill('main form [name="email"]', "qa@example.com");
  const msg = await p.$('main form [name="message"]');
  if (msg) await msg.fill("Automated QA — please ignore.");
  const req = await p.$$eval("main form [required]", (e) => e.map((x) => x.name || x.id));
  // fill any other required selects
  for (const sel of await p.$$("main form select[required]")) {
    const v = await sel.$$eval("option", (o) => o.map((x) => x.value).find((x) => x));
    await sel.selectOption(v);
  }
  const radio = await p.$("main form input[type=radio]");
  if (radio) await radio.check({ force: true });
  await p.waitForTimeout(2600); // minimum fill time
  await form.$eval('button[type="submit"]', (b) => b.click());
  await p.waitForTimeout(2000);
  const status = await p.$eval("main form [role=status], main [role=status], main [role=alert]", (e) => e.textContent).catch(() => "");
  ok("valid submit POSTs once", p.posts.length === 1, `required: ${req.join(",")}`);
  let payload = {};
  try { payload = JSON.parse(p.posts[0] || "{}"); } catch {}
  ok("payload has formType/name/phone/email", payload.formType === "contact" && payload.name === "QA Test" && !!payload.phoneNumber && !!payload.email, Object.keys(payload).join(","));
  ok("success status shown after real response", /thank|received|success/i.test(status), status.slice(0, 80));
  await p.close();
}

// Honeypot: bot fill should not POST
{
  const p = await page();
  await p.goto(BASE + "/contact/", { waitUntil: "networkidle" });
  await p.fill('main form [name="name"]', "Bot");
  await p.fill('main form [name="phoneNumber"]', "9895443222");
  await p.fill('main form [name="email"]', "bot@example.com");
  await p.$eval('main form [name="website"]', (i) => (i.value = "http://spam"));
  await p.waitForTimeout(2600);
  await p.$eval('main form button[type="submit"]', (b) => b.click());
  await p.waitForTimeout(1200);
  ok("honeypot blocks POST", p.posts.length === 0);
  await p.close();
}

// Failure path: endpoint error shows fallback, not success
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/script\.google\.com/, (r) => r.fulfill({ status: 500, body: "err" }));
  await p.goto(BASE + "/contact/", { waitUntil: "networkidle" });
  await p.fill('main form [name="name"]', "QA Test");
  await p.fill('main form [name="phoneNumber"]', "9895443222");
  await p.fill('main form [name="email"]', "qa@example.com");
  for (const sel of await p.$$("main form select[required]")) {
    const v = await sel.$$eval("option", (o) => o.map((x) => x.value).find((x) => x));
    await sel.selectOption(v);
  }
  await p.waitForTimeout(2600);
  await p.$eval('main form button[type="submit"]', (b) => b.click());
  await p.waitForTimeout(2000);
  const txt = await p.$eval("main form", (f) => f.textContent);
  ok("server error shows fallback, no fake success", !/thank you/i.test(txt) && /whatsapp|call|email|try again/i.test(txt));
  await p.close();
}

// Dead-link sweep on every prerendered route: internal links must resolve
{
  const p = await page();
  await p.goto(BASE + "/sitemap.xml");
  const xml = await p.content();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const hrefs = new Set();
  const emptyButtons = [];
  for (const u of urls) {
    await p.goto(BASE + u, { waitUntil: "domcontentloaded" });
    for (const h of await p.$$eval("a[href]", (a) => a.map((x) => x.getAttribute("href")))) hrefs.add(h);
    const dead = await p.$$eval('a:not([href]), a[href="#"], a[href=""]', (a) => a.length);
    if (dead) emptyButtons.push(`${u}:${dead}`);
  }
  const bad = [];
  for (const h of hrefs) {
    if (!h.startsWith("/") || h.startsWith("//")) continue;
    const path = h.split("#")[0];
    if (!path) continue;
    const r = await p.request.get(BASE + path);
    const body = await r.text();
    if (!r.ok() || (!/\.(pdf|xml|txt|jpg|png|webp)$/.test(path) && body.includes('data-route="*"'))) bad.push(`${h} (${r.status()})`);
  }
  ok(`all internal links resolve (${urls.length} pages, ${hrefs.size} hrefs)`, !bad.length, bad.join(", "));
  ok("no empty/# anchors", !emptyButtons.length, emptyButtons.join(", "));
  await p.close();
}

console.log(results.join("\n"));
await b.close();
