"""Generik tanpa JP (ID saja, 4 pilihan): python3 tools/ssw/q2gen_id.py <slug> <modul> [cat_per_bab json]
Tuple: (soal, benar, s1, s2, s3, penjelasan, hal). Sisip <sub>-q2 setelah <sub>-q (idempoten)."""
import json, sys, random, importlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
slug = sys.argv[1]; D = {}
for m in sys.argv[2].split(","): D.update(importlib.import_module(m).D)
R = Path(__file__).resolve().parents[2]; base = R / f"data/ssw/{slug}"
P = base / "quiz.json"; q = json.load(open(P, encoding="utf8"))
_T = [", asalkan kondisi memungkinkan", ", supaya pekerjaan lebih cepat selesai", ", sesuai kebiasaan di lapangan", ", tanpa menunggu instruksi tambahan", ", menurut penilaian sendiri"]
_r = random.Random(slug + "-len")
def bal(ok, ws):
    out = []
    for w in ws:
        tgt = len(ok) * _r.uniform(0.9, 1.2)
        if len(ok) > max(len(x) for x in ws):
            for t in _r.sample(_T, len(_T)):
                if len(w) >= tgt: break
                if len(w) + len(t) > len(ok) * 1.25: continue
                w += t
        out.append(w)
    return out
idx = json.load(open(base / "index.json", encoding="utf8")); titles = {}
for b in idx["bab"]:
    d = json.load(open(base / b["file"], encoding="utf8"))["bab"]
    for s in d["subs"]: titles[s["id"]] = (d["id"], s["title"])
GN = 0; tot = 0; lng = 0
for sid, rows in D.items():
    bab, t = titles[sid]; items = []
    for qq, ok, w1, w2, w3, ex, pg in rows:
        pos = GN % 4; GN += 1
        ws = bal(ok, [w1, w2, w3]); opts = list(ws); opts.insert(pos, ok)
        lng += len(ok) == max(len(o) for o in opts)
        items.append({"q": {"id": qq}, "opts": [{"id": o} for o in opts], "a": pos, "exp": {"id": ex}, "ref": {"p": pg}})
    pkgs = q["bab"][bab]
    new = {"id": sid + "-q2", "sub": sid, "title": {"id": t["id"] + " · Paket 2 (sulit)", "jp": t.get("jp", "")}, "items": items}
    pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
    ids = [x["id"] for x in pkgs]; pkgs.insert(ids.index(sid + "-q") + 1 if sid + "-q" in ids else 0, new); tot += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(slug, "soal", tot, "benar-terpanjang", round(lng / tot, 2))
