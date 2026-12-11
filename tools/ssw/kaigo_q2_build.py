"""Bangun paket -q2 (sulit, 4 pilihan) Kaigo dari tools/ssw/kaigo_q2.py. Idempoten. Pakai: python3 tools/ssw/kaigo_q2_build.py"""
import json, sys, random
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from kaigo_q2 import D
R = Path(__file__).resolve().parents[2]
P = R / "data/ssw/kaigo/quiz.json"
q = json.load(open(P, encoding="utf8"))
CAT = {"bab1": "kb", "bab2": "kk", "bab3": "kom", "bab4": "sj"}
_T = [", asalkan kondisi memungkinkan", ", supaya pekerjaan lebih cepat selesai", ", sesuai kebiasaan di lapangan", ", tanpa menunggu instruksi tambahan", ", menurut penilaian staf sendiri", ", selama pengguna tidak mengeluh", ", asal dilakukan dengan hati-hati"]
_r = random.Random("kaigo-len")
def bal(ok, ws):
    out = []
    for w in ws:
        tgt = len(ok) * _r.uniform(0.85, 1.2)
        for t in _r.sample(_T, len(_T)):
            if len(w) >= tgt: break
            if len(w) + len(t) > len(ok) * 1.3: continue
            w = w + t
        out.append(w)
    return out
GN = 0; tot = 0; lng = 0
for bab, pkgs in q["bab"].items():
    for p in list(pkgs):
        sid = p["id"][:-2] if p["id"].endswith("-q") and p["id"][:1] == "k" else None
        if not sid or sid not in D: continue
        items = []
        for row in D[sid]:
            assert len(row) == 7, row[0]
            qq, ok, w1, w2, w3, ex, pg = row
            pos = GN % 4; GN += 1
            opts = bal(ok, [w1, w2, w3]) if len(ok) > max(len(w1), len(w2), len(w3)) else [w1, w2, w3]; opts.insert(pos, ok)
            lng += len(ok) == max(len(o) for o in opts)
            items.append({"q": {"id": qq}, "opts": [{"id": o} for o in opts], "a": pos, "exp": {"id": ex}, "ref": {"p": pg}, "cat": CAT[bab]})
        new = {"id": sid + "-q2", "title": {"id": p["title"]["id"] + " · Paket 2 (sulit)", "jp": p["title"].get("jp", "")}, "items": items}
        pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
        pkgs.insert([x["id"] for x in pkgs].index(p["id"]) + 1, new); tot += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("soal", tot, "benar-terpanjang", round(lng / tot, 2))
