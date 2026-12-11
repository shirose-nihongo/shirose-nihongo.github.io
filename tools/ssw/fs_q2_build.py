"""Bangun paket -q2 (sulit, 4 pilihan, JP+furigana) Food-service dari tools/ssw/fs_q2.py. Idempoten. Pakai: python3 tools/ssw/fs_q2_build.py"""
import json, sys, random
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from furi_janome import furi, set_lex
from fs_q2 import D
R = Path(__file__).resolve().parents[2]
P = R / "data/ssw/food-service/quiz.json"
q = json.load(open(P, encoding="utf8"))
_v = json.load(open(R / "data/ssw/food-service/vocab.json", encoding="utf8"))["items"]
set_lex({v["kata"]: v["kana"] for v in _v if v.get("kana") and v.get("kata") and not any(c in v["kata"] for c in "()（）〜")})
_T = [(", asalkan kondisi memungkinkan", "、状況が許すかぎり"), (", supaya pekerjaan lebih cepat selesai", "、作業を早く終わらせるために"),
      (" seperti kebiasaan di lapangan", "、現場の習慣どおりに"), (", tanpa menunggu instruksi tambahan", "、追加の指示を待たずに"), (", menurut penilaian sendiri", "、自分の判断で")]
_r = random.Random("fs-len")
def bal(ok, ws):
    L = lambda o: len(o.split("||")[0]); out = []
    for w in ws:
        tgt = L(ok) * _r.uniform(0.9, 1.2)
        if L(ok) > max(L(x) for x in ws):
            for t in _r.sample(_T, len(_T)):
                if L(w) >= tgt: break
                if L(w) + len(t[0]) > L(ok) * 1.25: continue
                i, j = w.split("||"); w = i + t[0] + "||" + j + t[1]
        out.append(w)
    return out
def opt(s):
    i, j = s.split("||"); return {"id": i, "jp": furi(j)}
titles = {}
for n in range(1, 4):
    b = json.load(open(R / f"data/ssw/food-service/bab{n}.json", encoding="utf8"))["bab"]
    for s in b["subs"]: titles[s["id"]] = (f"bab{n}", s["title"])
GN = 0; tot = 0; lng = 0
for sid, rows in D.items():
    bab, t = titles[sid]; items = []
    for (qi, qj, ok, w1, w2, w3, ei, ej, pg) in rows:
        pos = GN % 4; GN += 1
        ws = bal(ok, [w1, w2, w3]); opts = list(ws); opts.insert(pos, ok)
        lng += len(ok.split("||")[0]) == max(len(o.split("||")[0]) for o in opts)
        items.append({"q": {"id": qi, "jp": furi(qj)}, "opts": [opt(o) for o in opts], "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}})
    pkgs = q["bab"][bab]
    new = {"id": sid + "-q2", "sub": sid, "title": {"id": t["id"] + " · Paket 2 (sulit)", "jp": furi(t["jp"]) + "（2・むずかしい）"}, "items": items}
    pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
    ids = [x["id"] for x in pkgs]; pkgs.insert(ids.index(sid + "-q") + 1 if sid + "-q" in ids else 0, new); tot += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("soal", tot, "benar-terpanjang", round(lng / tot, 2))
