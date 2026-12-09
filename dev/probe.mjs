import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto("http://localhost:4173/", { waitUntil: "networkidle" });
const H = await p.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < H; y += 400) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
await p.waitForTimeout(1200);
const info = await p.evaluate(() => {
  const g = document.querySelector(".gallery, [class*=gallery]");
  const out = [];
  document.querySelectorAll("section").forEach(s => { const r = s.getBoundingClientRect(); out.push([s.className, Math.round(r.top + scrollY), Math.round(r.height)]); });
  const notIn = [...document.querySelectorAll(".reveal, .reveal-mask")].filter(e => !e.classList.contains("is-in")).map(e => e.className + " @" + Math.round(e.getBoundingClientRect().top + scrollY));
  return { out, notIn: notIn.slice(0, 15), n: notIn.length };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
