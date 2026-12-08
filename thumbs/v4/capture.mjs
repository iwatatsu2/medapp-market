// 掲載アプリの実画面をスマホ幅で撮る。使い方: node thumbs/v4/capture.mjs [slug...]
import puppeteer from "puppeteer";
import fs from "node:fs";
const src = fs.readFileSync(new URL("../../lib/seed-apps.ts", import.meta.url), "utf8");
const apps = [...src.matchAll(/slug: "([^"]+)"[\s\S]*?app_url: "([^"]+)"[\s\S]*?demo_url: (?:"([^"]+)"|null)/g)]
  .map(m => ({ slug: m[1], url: m[3] || m[2] })).filter(a => a.url.startsWith("http"));
const only = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true });
for (const a of apps.filter(a => !only.length || only.includes(a.slug))) {
  const page = await browser.newPage();
  await page.setUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1");
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    await page.goto(a.url, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise(r => setTimeout(r, 2500));
    // ホーム画面追加バナーなどの固定表示は隠す
    await page.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); if ((s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().top > 500) el.style.display = "none"; } });
    await page.screenshot({ path: new URL(`shots/${a.slug}.png`, import.meta.url).pathname, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: Math.min(2400, await page.evaluate(() => document.documentElement.scrollHeight)) } });
    console.log("ok", a.slug, a.url);
  } catch (e) { console.log("NG", a.slug, a.url, e.message); }
  await page.close();
}
await browser.close();
