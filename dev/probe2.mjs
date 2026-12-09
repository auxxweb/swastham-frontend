import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto("http://localhost:4173/", { waitUntil: "networkidle" });
await p.waitForTimeout(1500);
const q = () => p.evaluate(() => [...document.querySelectorAll(".reveal, .reveal-mask")].filter(e => !e.classList.contains("is-in")).map(e => { const r = e.getBoundingClientRect(); return e.className + " top=" + Math.round(r.top + scrollY) + " h=" + Math.round(r.height); }).filter(s => +s.split("top=")[1].split(" ")[0] < scrollY + 700 + 0*0));
console.log("at load:", await q());
await p.evaluate(() => scrollTo(0, 14300)); await p.waitForTimeout(800);
console.log("at mfg:", await p.evaluate(() => [...document.querySelectorAll(".mfg .reveal")].map(e => e.className + " " + Math.round(e.getBoundingClientRect().top))));
await b.close();
