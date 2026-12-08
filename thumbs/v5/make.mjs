// MedApp Market のカバー画像（1280x720）v5：アプリの内容を示す大きなイラストが主役
// 右に720角のイラスト（Codex生成・raw/pXX.png を左右に分割）× 左にイラストの地色を引き継いだ帯 × アプリ名と短い見出し
// 使い方: node thumbs/v5/make.mjs [slug...] → thumbs/v5/out/<slug>.png と public/thumbnails/thumbnail-<slug>.png
import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const DIR = path.dirname(new URL(import.meta.url).pathname);
const PUB = path.resolve(DIR, "../../public/thumbnails");

// 文言は v4 の一覧をそのまま使う（[slug, 印, アプリ名, 見出し1, 見出し2, チップ, 下の一文, ...]）
const v4 = fs.readFileSync(path.join(DIR, "../v4/make.mjs"), "utf8");
const A = eval(v4.slice(v4.indexOf("const A = [") + 10, v4.indexOf("];\n\nconst MOCK") + 1))
  .map(([slug, mark, name, h1a, h1b, , foot]) => ({ slug, mark, name, h1a, h1b, foot }));
A.push({ slug: "vaccine-techo", mark: "防", name: "おとなのワクチン手帳", h1a: "打ったワクチン、", h1b: "次はいつ？", foot: "大人のワクチン記録 ・ 無料" });

// slug → イラスト（raw/<組>.png の左右どちらか）
const PAIRS = { pilot: ["insucalc", "dm-compass"] };
for (const line of fs.readFileSync(path.join(DIR, "pairs.txt"), "utf8").trim().split("\n")) {
  const [id, a, , b] = line.split("|");
  PAIRS[id] = [a, b];
}
// 端の色を拾うと家具や人物が混ざって濁るものは、絵の地色を手で指定
const BG = { "t1-guardian": "#1f3466", "endo-compass-training": "#8f2630", "hypo-school-kit": "#c4472b", "hiragana-master": "#e58fae", "pharma-dm-guide": "#2c5a36", "gluview": "#1d2747", "dm-compass": "#1f2c52", "psych-agitation": "#3b2f5c" };
const ILL = {};
for (const [id, [a, b]] of Object.entries(PAIRS)) { ILL[a] = [id, 0]; ILL[b] = [id, 1]; }

const html = (a, src, bg, dark) => {
  const max = Math.max(a.h1a.length, a.h1b.length);
  const fs1 = Math.min(58, Math.floor(480 / max));
  const ink = dark ? "#fff" : "#1d1a16";
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Shippori+Mincho:wght@800&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px}
.wrap{position:relative;width:1280px;height:720px;overflow:hidden;background:${bg};font-family:'Zen Kaku Gothic New',sans-serif;color:${ink}}
.ill{position:absolute;right:0;top:0;width:740px;height:720px;background:url("${src}") center 22%/cover}
.ill:after{content:"";position:absolute;left:0;top:0;width:140px;height:100%;background:linear-gradient(90deg,${bg},transparent)}
.copy{position:absolute;left:60px;top:0;bottom:0;width:500px;display:flex;flex-direction:column;justify-content:center}
.brand{display:flex;align-items:center;gap:14px;font-weight:900;font-size:${a.name.length > 12 ? 26 : 34}px;white-space:nowrap}
.brand i{font-style:normal;flex:none;width:54px;height:54px;border:3px solid currentColor;border-radius:12px;display:grid;place-items:center;font-size:28px;font-family:'Shippori Mincho'}
h1{margin-top:30px;font-family:'Shippori Mincho',serif;font-weight:800;font-size:${fs1}px;line-height:1.32;white-space:nowrap}
.foot{margin-top:34px;font-size:20px;font-weight:700;opacity:.8;white-space:nowrap}
.foot:before{content:"";display:block;width:56px;height:3px;background:currentColor;margin-bottom:18px;opacity:.7}
</style></head><body>
<div class="wrap">
  <div class="ill"></div>
  <div class="copy">
    <div class="brand"><i>${a.mark}</i>${a.name}</div>
    <h1>${a.h1a}<br>${a.h1b}</h1>
    <div class="foot">${a.foot}</div>
  </div>
</div>
</body></html>`;
};

const only = process.argv.slice(2);
fs.mkdirSync(path.join(DIR, "out"), { recursive: true });
fs.mkdirSync(path.join(DIR, "cells"), { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
for (const a of A.filter(a => !only.length || only.includes(a.slug))) {
  const ill = ILL[a.slug];
  if (!ill || !fs.existsSync(path.join(DIR, "raw", `${ill[0]}.png`))) { console.log("絵なし", a.slug); continue; }
  // 左右半分を切り出し、切り口側の端の色を帯の色にする
  const cell = path.join(DIR, "cells", `${a.slug}.png`);
  await page.goto("about:blank");
  const info = await page.evaluate(async (dataUrl, side) => {
    const img = new Image(); img.src = dataUrl; await img.decode();
    const w = Math.floor(img.width / 2), h = img.height, inset = 6; // 境目の線を避ける
    const c = document.createElement("canvas"); c.width = w - inset * 2; c.height = h;
    const g = c.getContext("2d"); g.drawImage(img, side * w + inset, 0, w - inset * 2, h, 0, 0, w - inset * 2, h);
    const d = g.getImageData(0, 0, 24, h).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    r = Math.round(r / n); gg = Math.round(gg / n); b = Math.round(b / n);
    return { png: c.toDataURL("image/png"), bg: `rgb(${r},${gg},${b})`, dark: (0.299 * r + 0.587 * gg + 0.114 * b) < 150 };
  }, "data:image/png;base64," + fs.readFileSync(path.join(DIR, "raw", `${ill[0]}.png`)).toString("base64"), ill[1]);
  fs.writeFileSync(cell, Buffer.from(info.png.split(",")[1], "base64"));
  const file = path.join(DIR, `${a.slug}.html`);
  if (BG[a.slug]) { const n = parseInt(BG[a.slug].slice(1), 16); info.bg = BG[a.slug]; info.dark = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) < 150; }
  fs.writeFileSync(file, html(a, `cells/${a.slug}.png`, info.bg, info.dark));
  await page.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
  await page.evaluate(async () => { await document.fonts?.ready; });
  const over = await page.evaluate(() => [...document.querySelectorAll(".copy > *")].filter(e => e.getBoundingClientRect().right > 600).map(e => e.className || e.tagName));
  const out = path.join(DIR, "out", `${a.slug}.png`);
  await (await page.$(".wrap")).screenshot({ path: out });
  // 一覧で34枚並ぶので256色に減色して約1/5に（画像最適化オフのため）
  if (!process.env.DRY) execFileSync("magick", [out, "-colors", "256", "-dither", "FloydSteinberg", `PNG8:${path.join(PUB, `thumbnail-${a.slug}.png`)}`]);
  console.log(over.length ? "はみ出し" : "ok", a.slug, over.join(","));
}
await browser.close();
