"""Ubah soal latihan ○× aviation-gh menjadi pilihan 3. Idempoten (soal 'mb' yang sudah diganti dilewati).
Pakai: python3 tools/ssw/gh_pilihan3.py"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from gh_pilihan3_data import D
P = Path(__file__).resolve().parents[2] / "data/ssw/aviation-gh/quiz.json"
q = json.load(open(P, encoding="utf8"))
def opt(s):
    i, j = s.split("||"); return {"id": i, "jp": j}
n = 0
for bab, pkgs in q["bab"].items():
    for p in pkgs:
        for k, it in enumerate(p["items"]):
            key = f"{p['id']}#{k}"
            if key not in D or not it.get("mb"): continue
            qi, qj, ok, w1, w2, ei, ej = D[key]
            pos = n % 3  # posisi jawaban benar diputar 0,1,2
            opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
            new = {"q": {"id": qi, "jp": qj}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": ej}}
            for f in ("ref", "img"):
                if f in it: new[f] = it[f]
            p["items"][k] = new; n += 1
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("diubah:", n)
