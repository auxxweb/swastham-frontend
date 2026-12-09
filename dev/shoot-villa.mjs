// Usage: node dev/shoot-villa.mjs <outdir> <width> <height> p1,p2,...
import { chromium } from "playwright";
import sharp from "sharp";
const [out, w, h, list] = process.argv.slice(2);
const ps = list.split(",").map(Number);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await page.goto("http://localhost:5173/dev/villa-test.html");
await page.waitForFunction(() => window.__ready);
const shots = [];
for (const p of ps) {
  await page.evaluate((p) => window.__render(p), p);
  shots.push(await page.screenshot());
}
await browser.close();
const tw = 480, th = Math.round((480 * h) / w), cols = 4;
const rows = Math.ceil(shots.length / cols);
const tiles = await Promise.all(shots.map((b) => sharp(b).resize(tw, th).toBuffer()));
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: "#000" } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * tw, top: Math.floor(i / cols) * th })))
  .jpeg({ quality: 82 }).toFile(out);
console.log("errors:", errs.length ? errs : "none");
