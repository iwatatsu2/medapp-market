// MedApp Market のカバー画像（1280x720）をワクチン手帳の型でまとめて作る
// 生成り地 × 右の濃色帯 × 金の縦線 × 明朝の見出し（2行目にマーカー）× 実画面スマホ
// 使い方: node thumbs/v4/make.mjs [slug...]  → thumbs/v4/out/<slug>.png と public/thumbnails/thumbnail-<slug>.png
import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIR = path.dirname(new URL(import.meta.url).pathname);
const PUB = path.resolve(DIR, "../../public/thumbnails");

// [slug, 印, アプリ名, 見出し1行目, 見出し2行目(マーカー), [チップ3つ], 下の一文, 帯の色, [スマホ1, スマホ2]]
// スマホは "画像名" か "画像名@上からのpx(390幅換算)"。1台だけなら大きく1台。
const A = [
  ["aruita-map", "歩", "歩いたマップ", "歩いた道が、", "地図に残る。", ["赤い線で記録", "毎日の積み重ね", "登録なし"], "散歩・運動の記録 ・ 無料", "#6e2119", ["aruita-map-v3", "aruita-map"]],
  ["glucose-rush", "遊", "Gluco-Rush", "血糖の波を、", "緑の帯にキープ。", ["マッチ3パズル", "CGMの考え方", "ランキング"], "遊んで学ぶ血糖パズル ・ 無料", "#0e4a52", ["glucose-rush", "glucose-rush-2"]],
  ["cir-check", "検", "CIR Check", "打ったインスリン、", "正しかった？", ["CGMで検証", "真のCIRを逆算", "記録は端末内"], "インスリン設定の振り返り ・ 無料", "#0d2c3d", ["cir-check", "cir-check-2"]],
  ["gaishoku-carb", "食", "外食カーボ手帖", "いつもの外食、", "何グラムだっけ？", ["お店ごとに記録", "チェーン店の目安", "1型のお子さんと"], "外食のカーボを手帖に ・ 無料", "#7d2a1a", ["gaishoku-carb"]],
  ["t1-guardian", "守", "T1サポートカード", "この子が低血糖、", "どうする？", ["預かる大人へ", "サインがわかる", "対応の手順"], "1型糖尿病の子を預かる人へ ・ 無料", "#1d3a5c", ["t1-guardian", "t1-guardian@560"]],
  ["carb-master", "学", "カーボマスター", "ごはん1杯、", "炭水化物は何g？", ["遊んで覚える", "こども向け", "英語もOK"], "カーボカウントの練習 ・ 無料", "#8a4310", ["carb-master", "carb-master-2"]],
  ["ketto-quest", "冒", "血糖値クエスト", "コンビニで選ぶ、", "血糖にやさしい1品。", ["RPGで学ぶ", "外食・コンビニ", "毎日の問題"], "遊んで学べる血糖ゲーム ・ 無料", "#283766", ["ketto-quest", "ketto-quest@560"]],
  ["gluview", "映", "GluView", "血糖を、", "リビングの大画面に。", ["リブレ2", "Dexcom G7", "家族で見守る"], "血糖をモニターに大きく表示 ・ 無料", "#141a26", ["gluview", "gluview-2"]],
  ["pharma-dm-guide", "薬", "PharmaDM Guide", "病棟で迷ったら、", "ここで確認。", ["休薬タイムライン", "シックデイ", "薬剤師向け"], "糖尿病薬の判断フローチャート ・ 無料", "#0c3a32", ["pharma-dm-guide", "pharma-dm-guide@700"]],
  ["dm-compass", "羅", "DM Compass", "「血糖600です」", "と呼ばれたら？", ["DKA・HHS", "インスリン計算", "当直の味方"], "糖尿病の病棟管理ガイド ・ 無料", "#0b1d38", ["dm-compass", "dm-compass@230"]],
  ["insucalc", "単", "InsuCalc", "この親子丼、", "何単位打つ？", ["食べるもの", "いまの血糖", "単位数"], "1型糖尿病のインスリン量計算 ・ 無料", "#4a2913", ["insucalc-v3"]],
  ["t1life", "輪", "T1Life", "1型のこと、", "気軽に話せる場所。", ["コミュニティ", "イベント情報", "仲間とつながる"], "1型糖尿病のコミュニティ ・ 無料", "#1c3c86", ["t1life", "t1life@900"]],
  ["endo-compass", "内", "Endo Compass", "負荷試験の手順、", "すぐ引ける。", ["判定基準", "採血のタイミング", "医師向け"], "内分泌負荷試験リファレンス", "#3a2350", ["MOCK_ENDO"]],
  ["glucose-diary", "記", "Glucose Diary", "血糖の記録、", "続いてますか？", ["1日の入力状況", "7日のトレンド", "インスリンの目安"], "血糖自己管理アプリ ・ 無料", "#6a3826", ["glucose-diary-v3"]],
  ["electrolyte-compass", "電", "Electrolyte Compass", "Na 118。", "どう補正する？", ["鑑別フロー", "補正の計算", "酸塩基"], "電解質異常の鑑別・計算 ・ 無料", "#5a1a1f", ["electrolyte-compass-v3", "electrolyte-compass"]],
  ["obesity-checker", "適", "肥満症チェッカー", "肥満と肥満症、", "違いわかる？", ["3ステップ判定", "保険適応の目安", "BMIを計算"], "肥満症の治療適応をセルフチェック ・ 無料", "#1f2e3f", ["obesity-checker", "obesity-checker-v3"]],
  ["weekly-shot", "週", "WeeklyShot", "週1回の注射、", "もう打ち忘れない。", ["LINEでお知らせ", "体重の記録", "30秒で登録"], "GLP-1注射のリマインダー ・ 無料", "#0f4d33", ["weekly-shot", "weekly-shot@880"]],
  ["kidney-rx", "腎", "KidneyRx", "腎機能で変わる量、", "すぐ調べる。", ["内服・注射", "腎機能別の用量", "名前で検索"], "腎機能別の薬剤用量検索 ・ 無料", "#1d2d68", ["kidney-rx", "kidney-rx@900"]],
  ["infecti-ref", "菌", "InfectiRef", "この感染症、", "最初の抗菌薬は？", ["市中肺炎", "尿路感染症", "研修医向け"], "医療者向け ・ 出典と根拠つき ・ 無料", "#173936", ["infecti-ref", "infecti-ref@900"]],
  ["nurse-shift", "休", "Nurse Shift", "みんなの休み、", "ひと目でわかる。", ["希望休を共有", "月のカレンダー", "看護師向け"], "病棟の休み共有カレンダー ・ 無料", "#45295a", ["nurse-shift-v3", "nurse-shift"]],
  ["hiragana-battle", "戦", "ひらがなバトル", "ひらがなで、", "バトルしよう！", ["親子で遊ぶ", "カードを集める", "すうじゲーム"], "親子で楽しくひらがな学習 ・ 無料", "#2c1d66", ["hiragana-battle", "hiragana-battle-2"]],
  ["hissan-master", "算", "ひっさんマスター", "筆算を、", "ゲームで得意に！", ["れんしゅう", "ボスバトル", "ずかん集め"], "小学生の筆算れんしゅう ・ 無料", "#5e2a7e", ["hissan-master", "hissan-master-2"]],
  ["morning-checker", "朝", "あさのしたく チェッカー", "あさのしたく、", "ひとりでできた！", ["イラストでチェック", "朝と夜", "きょうだいの分も"], "こどもの朝・夜の準備 ・ 無料", "#373d8a", ["morning-checker"]],
  ["hiragana-master", "あ", "ひらがなマスター", "あそんで、", "ひらがなを覚えよう。", ["ぼうけん", "ガチャ", "ずかん"], "楽しく遊んでひらがな学習 ・ 無料", "#9a3557", ["hiragana-master", "hiragana-master-2"]],
  ["mineral-map", "骨", "ミネラル・マップ", "Ca・Pは、", "3つの司令塔で動く。", ["FGF23", "PTH", "活性型ビタミンD"], "医療者向けの学習アプリ ・ 無料", "#2a3b4d", ["mineral-map", "mineral-map@980"]],
  // ここから下はDB（Supabase）だけに載っているアプリ
  ["psych-agitation", "穏", "不穏時対応ガイド", "夜間の不穏、", "3秒で確認。", ["不穏レベル別", "せん妄対応", "当直の味方"], "不穏時の対応ガイド ・ 無料", "#2a1f4d", ["psych-agitation", "psych-agitation@420"]],
  ["glp1-tracker", "体", "GLP-1 Tracker", "体重と副作用、", "ひとつに記録。", ["体重グラフ", "副作用メモ", "注射部位"], "GLP-1製剤の記録アプリ ・ 無料", "#134e4a", ["MOCK_GLP1"]],
  ["endo-compass-training", "診", "Endo Compass Training", "内分泌を、", "症例で診る。", ["救急と外来", "選びながら学ぶ", "医師向け"], "内分泌の症例トレーニング", "#3a1f2b", ["endo-compass-training@800", "endo-compass-training@1400"]],
  ["ns-compass", "看", "Ns.Compass", "糖尿病・内分泌、", "今日から担当です。", ["6つの章", "対応フロー", "看護師向け"], "看護師のための病棟・外来ナビ ・ 無料", "#0f2a2a", ["ns-compass", "ns-compass@900"]],
  ["drip-calculator", "滴", "Drip Calculator", "点滴の滴下を、", "音とリズムで。", ["滴下数を計算", "メトロノーム", "4本まで管理"], "点滴調整のサポートツール ・ 無料", "#123c6b", ["drip-calculator", "drip-calculator@420"]],
  ["disaster-dm-care", "災", "災害時の糖尿病ケア", "発災、", "そのとき。", ["症例で練習", "備えチェックリスト", "施設研修"], "災害時の糖尿病ケア 研修パック ・ 無料資料あり", "#3d2a12", ["disaster-dm-care", "disaster-dm-care@1150"]],
  ["dm-compass-training", "例", "DM Compass Training", "症例を、", "選びながら診る。", ["糖尿病の症例", "健診から外来まで", "医師向け"], "糖尿病の症例トレーニング", "#13284a", ["dm-compass-training@800", "dm-compass-training@1400"]],
  ["hypo-school-kit", "手", "てあて連絡帳", "低血糖のとき、", "すぐ動ける大人に。", ["学校・園の先生へ", "4つの基本", "場面で練習"], "低血糖対応 研修キット ・ 無料資料あり", "#7a2e22", ["hypo-school-kit", "hypo-school-kit@1150"]],
];

const MOCK_GLP1 = `<div class="mock" style="background:#f2f7f6;color:#123">
  <div class="mh" style="background:#134e4a"><b>体</b>GLP-1 Tracker<small>体重・副作用・注射部位の記録</small></div>
  <div class="mc" style="margin-top:12px"><i>今週の注射</i><b>済　12/6（土）おなか・右</b><span>次は 12/13（土）</span></div>
  <div class="mc"><i>体重</i><b>72.4 kg　<span style="color:#0f766e">−0.6</span></b>
    <svg viewBox="0 0 200 60" style="width:100%;height:60px"><polyline fill="none" stroke="#0f766e" stroke-width="3" points="0,10 30,14 60,18 90,22 120,30 150,34 180,40 200,44"/><g fill="#0f766e">${[0, 30, 60, 90, 120, 150, 180, 200].map((x, i) => `<circle cx="${x}" cy="${[10, 14, 18, 22, 30, 34, 40, 44][i]}" r="3"/>`).join("")}</g></svg></div>
  <div class="mc"><i>副作用メモ</i><b>吐き気：軽い</b><span>食後に少し。2日でおさまった</span></div>
  <div class="mc"><i>注射部位</i><b>おなか右 → 次はおなか左</b><span>同じ場所が続かないように</span></div>
</div>`;

const MOCK_ENDO = `<div class="mock">
  <div class="mh"><b>内</b>Endo Compass<small>内分泌負荷試験リファレンス</small></div>
  <div class="ms"><input placeholder="試験名・疾患で検索"></div>
  ${[["下垂体", "GHRP-2負荷試験", "GH分泌不全の診断"], ["下垂体", "CRH負荷試験", "ACTH・コルチゾール"], ["副腎", "迅速ACTH負荷試験", "副腎不全のスクリーニング"], ["副腎", "1mgデキサメタゾン抑制", "クッシング症候群"], ["副腎", "カプトプリル負荷試験", "原発性アルドステロン症"], ["副腎", "生理食塩水負荷試験", "原発性アルドステロン症"], ["膵", "75gOGTT", "糖尿病の診断"], ["膵", "グルカゴン負荷試験", "インスリン分泌能"]]
    .map(([t, n, d]) => `<div class="mc"><i>${t}</i><b>${n}</b><span>${d}</span></div>`).join("")}
</div>`;

const W = 268; // スマホ画面の幅
const scr = (spec) => {
  if (spec === "MOCK_ENDO") return MOCK_ENDO;
  if (spec === "MOCK_GLP1") return MOCK_GLP1;
  const [name, off = 0] = spec.split("@");
  return `<img src="shots/${name}.png" style="margin-top:${-Math.round(off * W / 390)}px" alt="">`;
};

const html = ([slug, mark, name, h1a, h1b, chips, foot, band, shots]) => {
  const two = shots.length > 1;
  const long = Math.max(h1a.length, h1b.length) >= 9;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Shippori+Mincho:wght@800&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px}
.wrap{position:relative;width:1280px;height:720px;overflow:hidden;background:#f5f0e6;font-family:'Zen Kaku Gothic New',sans-serif;color:${band}}
.band{position:absolute;right:0;top:0;width:560px;height:720px;background:${band}}
.band:after{content:"";position:absolute;left:0;top:0;width:10px;height:100%;background:#b8892c}
.copy{position:absolute;left:64px;top:70px;width:640px}
.brand{display:flex;align-items:center;gap:14px;font-weight:900;font-size:30px;white-space:nowrap}
.brand i{font-style:normal;flex:none;width:56px;height:56px;border:3px solid #b8892c;border-radius:12px;display:grid;place-items:center;color:#b8892c;font-size:30px;font-family:'Shippori Mincho'}
h1{margin-top:34px;font-family:'Shippori Mincho',serif;font-weight:800;font-size:${long ? 60 : 66}px;line-height:1.3;white-space:nowrap}
h1 em{font-style:normal;background:linear-gradient(transparent 62%,#f2c9b9 62%)}
.chips{margin-top:34px;display:flex;gap:12px}
.chips b{border:2px solid ${band};border-radius:999px;padding:9px 18px;font-size:22px;white-space:nowrap}
.foot{position:absolute;left:64px;bottom:48px;font-size:20px;font-weight:700;color:#5b6a62;white-space:nowrap}
.phone{position:absolute;width:290px;height:600px;border-radius:44px;background:#111;padding:11px;box-shadow:24px 34px 60px rgba(0,0,0,.45)}
.phone .scr{width:100%;height:100%;border-radius:34px;overflow:hidden;background:#fff}
.phone img{width:100%;display:block}
.p1{left:740px;top:80px;transform:rotate(-5deg)}
.p2{left:960px;top:40px;transform:rotate(4deg)}
.solo{left:850px;top:56px;transform:rotate(-4deg)}
.mock{font-family:'Zen Kaku Gothic New';color:#2a1d36;background:#f7f4fa;height:100%;font-size:11px}
.mh{background:#3a2350;color:#fff;padding:30px 14px 12px;font-weight:900;font-size:15px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.mh b{border:2px solid #b8892c;color:#e2bf6e;border-radius:6px;width:26px;height:26px;display:grid;place-items:center;font-family:'Shippori Mincho'}
.mh small{width:100%;font-weight:500;font-size:10px;opacity:.8}
.ms{padding:10px 12px}.ms input{width:100%;border:1px solid #d9d0e3;border-radius:8px;padding:8px;font:inherit;background:#fff}
.mc{margin:0 12px 8px;background:#fff;border-left:4px solid #b8892c;border-radius:6px;padding:8px 10px;display:grid;gap:2px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.mc i{font-style:normal;font-size:9px;color:#8a6d9e;font-weight:700}.mc b{font-size:13px}.mc span{color:#6b5f74;font-size:10px}
</style></head><body>
<div class="wrap">
  <div class="band"></div>
  <div class="copy">
    <div class="brand"><i>${mark}</i>${name}</div>
    <h1>${h1a}<br><em>${h1b}</em></h1>
    <div class="chips">${chips.map(c => `<b>${c}</b>`).join("")}</div>
  </div>
  <div class="foot">${foot}</div>
  ${two ? `<div class="phone p1"><div class="scr">${scr(shots[0])}</div></div>
  <div class="phone p2"><div class="scr">${scr(shots[1])}</div></div>`
      : `<div class="phone solo"><div class="scr">${scr(shots[0])}</div></div>`}
</div>
</body></html>`;
};

const only = process.argv.slice(2);
fs.mkdirSync(path.join(DIR, "out"), { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
for (const a of A.filter(a => !only.length || only.includes(a[0]))) {
  const file = path.join(DIR, `${a[0]}.html`);
  fs.writeFileSync(file, html(a));
  await page.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
  await page.evaluate(async () => { await document.fonts?.ready; });
  // 文字がはみ出していないか（コピー欄が帯にかからない／チップが収まる）
  const over = await page.evaluate(() => [...document.querySelectorAll(".copy h1,.chips,.foot,.brand")].filter(e => e.getBoundingClientRect().right > 712).map(e => e.className || e.tagName));
  const out = path.join(DIR, "out", `${a[0]}.png`);
  await (await page.$(".wrap")).screenshot({ path: out });
  fs.copyFileSync(out, path.join(PUB, `thumbnail-${a[0]}.png`));
  console.log(over.length ? "はみ出し" : "ok", a[0], over.join(","));
}
await browser.close();
