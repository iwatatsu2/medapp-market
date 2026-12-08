// 同意ボタンなどを押してから撮る補助スクリプト
import puppeteer from "puppeteer";
const jobs = [
  { slug: "endo-compass", url: "https://endoguide.vercel.app/" },
  { slug: "cir-check", url: "https://cir-check.vercel.app/", agree: true },
  { slug: "insucalc", url: "https://insulin-calculator-gamma.vercel.app/", agree: true },
  { slug: "glucose-diary", url: "https://glucose-diary-iwatatsu2.vercel.app/" },
];
const b = await puppeteer.launch({ headless: true });
for (const j of jobs) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    await p.goto(j.url, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));
    if (j.agree) {
      await p.evaluate(() => { document.querySelectorAll('input[type=checkbox]').forEach(c => { if (!c.checked) c.click(); }); });
      await new Promise(r => setTimeout(r, 400));
      await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /同意|はじめる|開始/.test(b.textContent)); b && b.click(); });
      await new Promise(r => setTimeout(r, 2000));
    }
    await p.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); if ((s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().top > 500) el.style.display = "none"; } });
    const h = Math.min(2400, await p.evaluate(() => document.documentElement.scrollHeight));
    await p.screenshot({ path: new URL(`shots/${j.slug}.png`, import.meta.url).pathname, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h } });
    console.log("ok", j.slug);
  } catch (e) { console.log("NG", j.slug, e.message); }
  await p.close();
}
await b.close();
