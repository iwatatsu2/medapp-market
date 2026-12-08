# -*- coding: utf-8 -*-
"""appsテーブルのカバー画像URLを一覧／差し替える（鍵は表示しない）
使い方: python3 scripts/db-thumbs.py list
        python3 scripts/db-thumbs.py apply   # public/thumbnails/thumbnail-<slug>.png があるslugを /thumbnails/... に向ける
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
env = {}
for line in (ROOT / ".env.local").read_text().splitlines():
    if "=" in line and not line.strip().startswith("#"):
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip().strip('"')
URL = env["NEXT_PUBLIC_SUPABASE_URL"]
KEY = env["SUPABASE_SERVICE_ROLE_KEY"]
H = ["-H", f"apikey: {KEY}", "-H", f"Authorization: Bearer {KEY}"]

def api(method, path, data=None):
    cmd = ["curl", "-s", "-X", method, f"{URL}{path}", *H]
    if data is not None:
        cmd += ["-H", "Content-Type: application/json", "-H", "Prefer: return=minimal", "-d", json.dumps(data)]
    return subprocess.run(cmd, capture_output=True, text=True).stdout

if sys.argv[1:2] == ["info"]:  # python3 scripts/db-thumbs.py info slug1,slug2
    for r in json.loads(api("GET", f"/rest/v1/apps?select=slug,name,tagline,app_url,demo_url,price&slug=in.({sys.argv[2]})")):
        print(r)
    sys.exit()

rows = json.loads(api("GET", "/rest/v1/apps?select=slug,name,thumbnail_url&order=slug"))
for r in rows:
    new = f"/thumbnails/thumbnail-{r['slug']}.png"
    has = (ROOT / "public" / new.lstrip("/")).exists()
    if sys.argv[1:] == ["apply"]:
        if has and r["thumbnail_url"] != new:
            print("更新", r["slug"], api("PATCH", f"/rest/v1/apps?slug=eq.{r['slug']}", {"thumbnail_url": new}) or "ok")
    else:
        print("新" if has else "--", r["slug"], r["name"], (r["thumbnail_url"] or "")[-45:])
