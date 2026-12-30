"""把網站用到的照片與錄音下載到自己的電腦（選用）。
用法：在網站資料夾執行  python tools/download_media.py
完成後，把 js/media.js 裡的 LOCAL_MEDIA 改成 true。
只使用 Python 內建模組。檔案已存在時會略過，可重複執行。
"""
import json, re, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "public"
text = (ROOT / "js" / "media.js").read_text(encoding="utf-8")
block = lambda name: json.loads(re.search(r"const " + name + r" = (\{.*?\n\});", text, re.S)[1])

jobs = []
for key, p in block("PHOTOS").items():
    if "wiki" in p:
        url = f"https://upload.wikimedia.org/wikipedia/commons/thumb/{p['wiki']}/1920px-{p['wiki'].split('/')[-1]}"
    else:
        url = f"https://inaturalist-open-data.s3.amazonaws.com/photos/{p['id']}/original.{p['ext']}"
    jobs.append((url, ROOT / "images" / f"{key}.{p['ext']}"))
for r in block("RECORDINGS").values():
    jobs.append((f"https://static.inaturalist.org/sounds/{r['id']}", ROOT / "sounds" / f"inat-{r['id']}"))

failed = []
for n, (url, path) in enumerate(jobs, 1):
    if path.exists():
        continue
    print(f"[{n}/{len(jobs)}] {path.name}")
    try:
        path.parent.mkdir(exist_ok=True)
        req = urllib.request.Request(url, headers={"User-Agent": "OceaniaMammalia-student-project/1.0"})
        data = urllib.request.urlopen(req, timeout=60).read()
        path.write_bytes(data)
    except Exception as e:
        failed.append(f"{path.name}：{e}")
    time.sleep(0.5)
print("\n".join(["以下檔案下載失敗，請稍後再執行一次："] + failed) if failed else "全部完成！請把 js/media.js 的 LOCAL_MEDIA 改成 true。")
