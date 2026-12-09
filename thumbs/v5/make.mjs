// MedApp Market のカバー画像（1280x720）v5：前の型（生成り地×明朝見出し×濃色帯×スマホ実画面）に、内容を示す大きなイラストを組み込む
// イラストはCodex生成（raw/pXX.png を左右に分割）。帯の左に絵、右端にスマホ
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
  .map(([slug, mark, name, h1a, h1b, chips, foot, band, shots]) => ({ slug, mark, name, h1a, h1b, chips, foot, band, shot: shots[0] }));
A.push({ slug: "vaccine-techo", mark: "防", name: "おとなのワクチン手帳", h1a: "打ったワクチン、", h1b: "次はいつ？", chips: ["接種を記録", "次の時期をお知らせ", "登録なし"], foot: "大人のワクチン記録 ・ 無料", band: "#6e1f2a", shot: "vaccine-techo" });
A.push({ slug: "clinical-lab", mark: "診", name: "Dr.いわたつの臨床ラボ", h1a: "毎日引く道具を、", h1b: "ひとつの道具箱に。", chips: ["医師版・看護師版", "並びは自分好み", "無料デモあり"], foot: "医師・看護師の臨床の道具箱", band: "#0b5560", shot: "clinical-lab" });
// 実画面の代わりに使うモック（v4と共通）
const MOCK = new Function(v4.slice(v4.indexOf("const MOCK_GLP1"), v4.indexOf("const W = 268")) + "return { MOCK_GLP1, MOCK_ENDO };")();
const W = 232; // スマホ画面の幅
const scr = (spec) => {
  if (MOCK[spec]) return MOCK[spec];
  const [name, off = 0] = spec.split("@");
  return `<img src="../v4/shots/${name}.png" style="margin-top:${-Math.round(off * W / 390)}px" alt="">`;
};
const MOCK_CSS = v4.slice(v4.indexOf(".mock{"), v4.indexOf("</style>", v4.indexOf(".mock{")));

// slug → イラスト（raw/<組>.png の左右どちらか）
const PAIRS = { pilot: ["insucalc", "dm-compass"] };
for (const line of fs.readFileSync(path.join(DIR, "pairs.txt"), "utf8").trim().split("\n")) {
  const [id, a, , b] = line.split("|");
  PAIRS[id] = [a, b];
}
const ILL = {};
for (const [id, [a, b]] of Object.entries(PAIRS)) { ILL[a] = [id, 0]; ILL[b] = [id, 1]; }

// 各アプリのアイコン（icons.mjs で公開サイトから取得）。無いアプリは漢字の印で代用
const icon = (slug) => ["png", "svg"].map(e => `icons/${slug}.${e}`).find(f => fs.existsSync(path.join(DIR, f)));

// 前の型（生成り地・明朝見出し・チップ・濃色帯・スマホ実画面）に、イラストを帯の主役として組み込む
const html = (a, src) => {
  const max = Math.max(a.h1a.length, a.h1b.length);
  const fs1 = Math.min(62, Math.floor(500 / max));
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Shippori+Mincho:wght@800&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px}
.wrap{position:relative;width:1280px;height:720px;overflow:hidden;background:#f5f0e6;font-family:'Zen Kaku Gothic New',sans-serif;color:${a.band}}
.band{position:absolute;right:0;top:0;width:690px;height:720px;background:${a.band}}
.ill{position:absolute;left:10px;top:0;width:540px;height:720px;background:url("${src}") center/cover}
.ill:after{content:"";position:absolute;right:0;top:0;width:120px;height:100%;background:linear-gradient(90deg,transparent,${a.band})}
.band:after{content:"";position:absolute;left:0;top:0;width:10px;height:100%;background:#b8892c}
.copy{position:absolute;left:56px;top:52px;width:520px}
.brand{display:flex;align-items:center;gap:20px;font-weight:900;font-size:${a.name.length > 12 ? 24 : 30}px;white-space:nowrap}
.brand i{font-style:normal;flex:none;width:104px;height:104px;border-radius:24px;display:grid;place-items:center;color:#fff;background:${a.band};font-size:56px;font-family:'Shippori Mincho';box-shadow:0 6px 16px rgba(0,0,0,.18);overflow:hidden}
.brand i img{width:100%;height:100%;object-fit:cover;display:block}
h1{margin-top:28px;font-family:'Shippori Mincho',serif;font-weight:800;font-size:${fs1}px;line-height:1.3;white-space:nowrap}
h1 em{font-style:normal;background:linear-gradient(transparent 62%,#f2c9b9 62%)}
.chips{margin-top:28px;display:flex;flex-wrap:wrap;gap:10px;width:520px}
.chips b{border:2px solid ${a.band};border-radius:999px;padding:7px 15px;font-size:19px;white-space:nowrap}
.foot{position:absolute;left:56px;bottom:48px;font-size:20px;font-weight:700;color:#5b6a62;white-space:nowrap}
.phone{position:absolute;left:1000px;top:100px;width:250px;height:516px;border-radius:40px;background:#111;padding:9px;box-shadow:20px 30px 50px rgba(0,0,0,.5);transform:rotate(5deg)}
.phone .scr{width:100%;height:100%;border-radius:32px;overflow:hidden;background:#fff}
.phone img{width:100%;display:block}
${MOCK_CSS}
</style></head><body>
<div class="wrap">
  <div class="band"><div class="ill"></div></div>
  <div class="copy">
    <div class="brand"><i>${icon(a.slug) ? `<img src="${icon(a.slug)}" alt="">` : a.mark}</i>${a.name}</div>
    <h1>${a.h1a}<br><em>${a.h1b}</em></h1>
    <div class="chips">${a.chips.map(c => `<b>${c}</b>`).join("")}</div>
  </div>
  <div class="foot">${a.foot}</div>
  <div class="phone"><div class="scr">${scr(a.shot)}</div></div>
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
  fs.writeFileSync(file, html(a, `cells/${a.slug}.png`));
  await page.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
  await page.evaluate(async () => { await document.fonts?.ready; });
  const over = await page.evaluate(() => [...document.querySelectorAll(".copy > *")].filter(e => e.getBoundingClientRect().right > 585).map(e => e.className || e.tagName));
  const out = path.join(DIR, "out", `${a.slug}.png`);
  await (await page.$(".wrap")).screenshot({ path: out });
  // 一覧で34枚並ぶので256色に減色して約1/5に（画像最適化オフのため）
  if (!process.env.DRY) execFileSync("magick", [out, "-colors", "256", "-dither", "FloydSteinberg", `PNG8:${path.join(PUB, `thumbnail-${a.slug}.png`)}`]);
  console.log(over.length ? "はみ出し" : "ok", a.slug, over.join(","));
}
await browser.close();
