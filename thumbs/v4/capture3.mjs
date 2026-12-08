// 2台目のスマホ用に、主ボタンを押した先の画面を撮る
import puppeteer from "puppeteer";
const jobs = [
  ["carb-master", "https://carb-master.vercel.app/", "はじめる"],
  ["glucose-rush", "https://glucose-rush.vercel.app/", "あそぶ"],
  ["hiragana-battle", "https://hiragana-battle.vercel.app/", "バトル"],
  ["hiragana-master", "https://hiragana-app-ten.vercel.app/", "ぼうけん"],
  ["hissan-master", "https://hissan-master.vercel.app/", "れんしゅう"],
  ["gaishoku-carb", "https://gaishoku-carb.vercel.app/", "よく食べる"],
  ["obesity-checker", "https://obesity-checker-tau.vercel.app/", "チェックを始める"],
  ["ketto-quest", "https://ketto-quest.vercel.app/", "毎日の問題"],
  ["cir-check", "https://cir-check.vercel.app/", "記録して検証"],
  ["morning-checker", "https://morning-checker.vercel.app/", "よる"],
  ["gluview", "https://glucose-display.vercel.app/?demo=1", "1日"],
];
const b = await puppeteer.launch({ headless: true });
for (const [slug, url, label] of jobs) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    await p.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));
    await p.evaluate(() => { document.querySelectorAll('input[type=checkbox]').forEach(c => { if (!c.checked) c.click(); }); const b = [...document.querySelectorAll('button')].find(b => /同意|はじめる/.test(b.textContent) && b.closest('[role=dialog],.modal,[class*=modal],[class*=Modal]')); b && b.click(); });
    await new Promise(r => setTimeout(r, 800));
    const hit = await p.evaluate((label) => { const el = [...document.querySelectorAll('button,a,[role=button],div')].filter(e => e.textContent.trim().includes(label) && e.children.length < 6).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (el) { el.click(); return el.textContent.trim().slice(0, 30); } return null; }, label);
    await new Promise(r => setTimeout(r, 2500));
    await p.evaluate(() => { for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); if ((s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().top > 400) el.style.display = "none"; } });
    await p.screenshot({ path: new URL(`shots/${slug}-2.png`, import.meta.url).pathname });
    console.log("ok", slug, hit);
  } catch (e) { console.log("NG", slug, e.message); }
  await p.close();
}
await b.close();
