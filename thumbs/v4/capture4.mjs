// DBだけに載っているアプリ8本の実画面を撮る
import puppeteer from "puppeteer";
const jobs = [
  ["psych-agitation", "https://psych-agitation.vercel.app"],
  ["glp1-tracker", "https://glp1-tracker-iota.vercel.app/"],
  ["endo-compass-training", "https://endo-compass-training.vercel.app/"],
  ["ns-compass", "https://ns-compass.vercel.app/"],
  ["drip-calculator", "https://drip-calculator-six.vercel.app"],
  ["disaster-dm-care", "https://disaster-dm-care.vercel.app/"],
  ["dm-compass-training", "https://dm-compass-training.vercel.app/"],
  ["hypo-school-kit", "https://hypo-school-kit.vercel.app/"],
];
const b = await puppeteer.launch({ headless: true });
for (const [slug, url] of jobs) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    await p.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise(r => setTimeout(r, 2500));
    await p.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); if ((s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().top > 400) el.style.display = "none"; } });
    const h = Math.min(2400, await p.evaluate(() => document.documentElement.scrollHeight));
    await p.screenshot({ path: new URL(`shots/${slug}.png`, import.meta.url).pathname, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h } });
    console.log("ok", slug, h);
  } catch (e) { console.log("NG", slug, e.message); }
  await p.close();
}
await b.close();
