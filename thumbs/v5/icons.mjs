// 各アプリの公開サイトからアイコン（manifestの最大サイズ → apple-touch-icon → favicon）を取ってくる
// 使い方: node thumbs/v5/icons.mjs → thumbs/v5/icons/<slug>.png（既にある分は取り直さない）
import fs from "node:fs";
import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const abs = (u, base) => new URL(u, base).href;
for (const line of fs.readFileSync(path.join(DIR, "urls.txt"), "utf8").trim().split("\n")) {
  const [slug, url] = line.trim().split(/\s+/);
  const out = path.join(DIR, "icons", `${slug}.png`);
  if (fs.existsSync(out)) continue;
  try {
    const html = await (await fetch(url)).text();
    const cands = [];
    const man = html.match(/<link[^>]+rel=["']manifest["'][^>]*>/i)?.[0].match(/href=["']([^"']+)/)?.[1];
    if (man) {
      try {
        const m = await (await fetch(abs(man, url))).json();
        for (const ic of m.icons || []) cands.push({ src: abs(ic.src, abs(man, url)), size: parseInt(ic.sizes) || 0, svg: /svg/.test(ic.type || ic.src) });
      } catch {}
    }
    for (const tag of html.match(/<link[^>]+rel=["'](apple-touch-icon|icon|shortcut icon)["'][^>]*>/gi) || []) {
      const src = tag.match(/href=["']([^"']+)/)?.[1];
      if (src) cands.push({ src: abs(src, url), size: /apple/.test(tag) ? 180 : parseInt(tag.match(/sizes=["'](\d+)/)?.[1]) || 32, svg: /\.svg/.test(src) });
    }
    cands.sort((a, b) => (b.svg ? 999 : b.size) - (a.svg ? 999 : a.size));
    const best = cands[0];
    if (!best) { console.log("なし", slug); continue; }
    const buf = Buffer.from(await (await fetch(best.src)).arrayBuffer());
    const ext = best.svg ? "svg" : "png";
    fs.writeFileSync(out.replace(/png$/, ext), buf);
    console.log("ok", slug, best.size, best.src);
  } catch (e) { console.log("失敗", slug, e.message); }
}
