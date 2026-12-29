# -*- coding: utf-8 -*-
"""Dr.いわたつの臨床ラボをMedApp Marketに登録する（既存slugならUPDATE・鍵は表示しない）
使い方: cd medapp-market && python3 scripts/add_clinical_lab_app.py
カバー画像は thumbs/v5/make.mjs clinical-lab で public/thumbnails/thumbnail-clinical-lab.png に出力済みのものを使う
"""
import json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
env = {}
for line in (ROOT / ".env.local").read_text().splitlines():
    if "=" in line and not line.strip().startswith("#"):
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip().strip('"')
URL, KEY = env["NEXT_PUBLIC_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]
H = ["-H", f"apikey: {KEY}", "-H", f"Authorization: Bearer {KEY}"]

def api(method, path, data=None, extra=None):
    cmd = ["curl", "-s", "-X", method, f"{URL}{path}", *H]
    if extra: cmd += extra
    if data is not None: cmd += ["-H", "Content-Type: application/json", "-d", json.dumps(data)]
    return subprocess.run(cmd, capture_output=True, text=True).stdout

dev_id = json.loads(api("GET", "/rest/v1/apps?select=developer_id&slug=eq.ns-compass"))[0]["developer_id"]
app = {
    "developer_id": dev_id,
    "slug": "clinical-lab",
    "name": "Dr.いわたつの臨床ラボ",
    "tagline": "当直・病棟で毎日引く道具を、ひとつの道具箱に｜医師版・看護師版",
    "description": "医師・看護師のための臨床の道具箱です。これまで別々のアプリだった計算・早見・記録を1つのホームにまとめ、並びは自分好みに組めます。医師版は電解質の計算、内分泌の負荷試験、DMコンパス、抗菌薬、糖尿病・内分泌の計算機（eGFR・HOMA・補正Ca・浸透圧・補正Naなど）、心電図チェッカー、ステロイド換算、自分で作れるマイ計算式、症例トレーニング、メモ帳、計算の履歴。看護師版は点滴の計算、病棟の糖尿病、特定行為のOJT記録、シフトなど。当直中でもホーム画面からワンタップで開けます。医師版も看護師版も、全部無料です。道具は登録なしでそのまま使えます。メールで無料登録すると、メモや計算の履歴が残り、スマホとPCで同じになります（カードの登録はありません）。症例トレーニングは別サイトで、全症例は有料プランです。糖尿病・内分泌の専門医が監修。※医療上の判断は施設の手順と指示に従ってください。",
    "price": 0,
    "category": ["general-medicine", "resident", "diabetes-endocrine"],
    "target_roles": ["doctors", "nurses"],
    "app_url": "https://iwatatsu-clinical-lab.vercel.app/?utm_source=medapp&utm_medium=market",
    "thumbnail_url": "/thumbnails/thumbnail-clinical-lab.png",
    "screenshots": [],
    "is_published": True,
}
existing = json.loads(api("GET", "/rest/v1/apps?select=id&slug=eq.clinical-lab"))
if existing:
    res = api("PATCH", f"/rest/v1/apps?id=eq.{existing[0]['id']}", data=app, extra=["-H", "Prefer: return=representation"])
    print("UPDATED:", res[:160])
else:
    res = api("POST", "/rest/v1/apps", data=app, extra=["-H", "Prefer: return=representation"])
    print("INSERTED:", res[:160])
print("完了 → https://medapp-market.vercel.app/apps/clinical-lab を確認")
