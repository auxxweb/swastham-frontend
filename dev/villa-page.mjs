// In-page villa journey test: forward/reverse scroll, rail jump, skip, lite mode.
// usage: node dev/villa-page.mjs <width> <height> <outPrefix> [reduced]
import { chromium } from "playwright";
const W = +process.argv[2], H = +process.argv[3], out = process.argv[4];
const reduced = process.argv[5] === "reduced";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: reduced ? "reduce" : "no-preference" });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto("http://localhost:4173/", { waitUntil: "networkidle" });

if (reduced) {
  const lite = await p.$(".villa-lite");
  console.log("lite mode:", !!lite, "pinned:", !!(await p.$(".villa__sticky")));
  await lite?.scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  await lite?.screenshot({ path: `${out}-lite.jpg`, quality: 70 });
  console.log("errors:", errs);
  await b.close();
  process.exit();
}

const v = await p.evaluate(() => {
  const r = document.querySelector(".villa").getBoundingClientRect();
  return { top: r.top + scrollY, h: r.height };
});
const state = () =>
  p.evaluate(() => ({
    active: document.querySelector(".villa__caption.is-active .villa__kicker, .villa__caption.is-active .villa__brand")?.textContent,
    rail: document.querySelector(".villa__rail [aria-current]")?.textContent,
    procedural: !!document.querySelector(".villa__note"),
    loading: document.querySelector(".villa__loading")?.textContent,
    wa: getComputedStyle(document.querySelector(".wa-float") || document.body).opacity,
  }));
const span = v.h - H;
let cur = 0;
const go = async (t) => {
  const target = v.top + span * t;
  const dir = target > cur ? 1 : -1;
  while (dir * (target - cur) > 0) {
    cur = dir > 0 ? Math.min(target, cur + 250) : Math.max(target, cur - 250);
    await p.evaluate((y) => scrollTo(0, y), cur);
    await p.waitForTimeout(16);
  }
  await p.waitForTimeout(900);
};
const pts = [0.02, 0.12, 0.2, 0.3, 0.4, 0.5, 0.52, 0.6, 0.7, 0.82, 0.97];
for (const [i, t] of pts.entries()) {
  await go(t);
  console.log("fwd", t, JSON.stringify(await state()));
  await p.screenshot({ path: `${out}-f${i}.jpg`, quality: 60 });
}
for (const t of [0.6, 0.35, 0.05]) {
  await go(t);
  console.log("rev", t, JSON.stringify(await state()));
}
await p.screenshot({ path: `${out}-rev.jpg`, quality: 60 });

const rail = await p.$$(".villa__rail button");
if (rail[5] && (await rail[5].isVisible())) {
  await rail[5].click();
  await p.waitForTimeout(2000);
  console.log("rail jump 6:", JSON.stringify(await state()));
} else console.log("rail hidden at this width");

await p.click(".villa__skip");
await p.waitForTimeout(1500);
console.log(
  "after skip, focus:",
  await p.evaluate(() => document.activeElement?.id || document.activeElement?.className),
  "| scrollY - villaEnd:",
  await p.evaluate(() => Math.round(scrollY - (document.querySelector(".villa").getBoundingClientRect().bottom + scrollY)))
);
console.log("errors:", errs);
await b.close();
