// Visual + technical QA against the production preview.
// node dev/qa.mjs <outDir> <width> <height> <route,route,...> [full]
import { chromium } from "playwright";
import fs from "node:fs";
const [out, w, h, list, mode] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const report = [];
for (const route of list.split(",")) {
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.type() + ": " + m.text().slice(0, 300)));
  page.on("requestfailed", (r) => errs.push("reqfail: " + r.url()));
  page.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
  await page.goto("http://localhost:4173" + route, { waitUntil: "networkidle" });
  // scroll through to trigger reveals
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += +h * 0.7) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const overflow = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
    const offenders = [];
    if (sw > cw) document.querySelectorAll("body *").forEach((el) => { const r = el.getBoundingClientRect(); if (r.right > cw + 1 && r.width > 0 && getComputedStyle(el).position !== "fixed") offenders.push(el.tagName + "." + String(el.className).slice(0, 40)); });
    return { sw, cw, offenders: offenders.slice(0, 5) };
  });
  const name = route.replace(/\//g, "_") || "_";
  if (mode === "full") {
    await page.addStyleTag({ content: ".header{position:absolute!important}.wa-float{display:none!important}.villa{display:none!important}" });
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  } else await page.screenshot({ path: `${out}/${name}.png` });
  report.push({ route, errs, overflow: overflow.sw > overflow.cw ? overflow : "ok" });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
