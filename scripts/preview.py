import io, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import art

names = {}
try:
    data = json.load(io.open("src/data/jokers.json", encoding="utf-8"))
    for j in data["list"]:
        names[j["id"]] = j["name"]
except Exception:
    pass

cards = []
for jid, svg in art.all_art()["jokers"].items():
    cards.append(
        f'<figure><div class="c">{svg}</div><figcaption>{jid} {names.get(jid, "")}</figcaption></figure>'
    )
consum = []
art_all = art.all_art()
for cid, svg in art_all["consumables"].items():
    consum.append(f'<figure><div class="c">{svg}</div><figcaption>{cid}</figcaption></figure>')

suits = "".join(
    f'<div class="s"><svg viewBox="0 0 100 100" width="70" height="70">{s}</svg></div>'
    for s in art_all["suits"].values()
)
blinds = "".join(f'<div class="c">{b}</div>' for b in art_all["blinds"].values())

html = f"""<!doctype html><meta charset="utf-8">
<style>
  body {{ background:#14261f; font-family: "Noto Sans SC", sans-serif; color:#fff6e0; margin:0; padding:12px; }}
  h2 {{ font-size:16px; margin:14px 0 8px; color:#ffd93d; }}
  .grid {{ display:grid; grid-template-columns: repeat(9, 1fr); gap:8px; }}
  figure {{ margin:0; text-align:center; }}
  .c {{ width:100%; aspect-ratio:3/4; }}
  .c svg {{ width:100%; height:100%; display:block; }}
  figcaption {{ font-size:9px; opacity:.75; margin-top:2px; }}
  .row {{ display:flex; gap:10px; }}
</style>
<h2>小丑牌 45</h2><div class="grid">{''.join(cards)}</div>
<h2>人头牌 J/Q/K</h2><div class="row">{''.join(
    f'<div class="c" style="width:200px">{art_all["faces"][k]}</div>' for k in ("J", "Q", "K")
)}</div>
<h2>消耗品 34</h2><div class="grid">{''.join(consum)}</div>
<h2>花色 / 盲注</h2><div class="row">{suits}{blinds}</div>
"""
io.open(".tmp/preview.html", "w", encoding="utf-8").write(html)
print("preview written", len(cards), len(consum))
