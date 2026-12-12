"""Bangun paket -q2 (pilihan 3, sulit) Accommodation dari tools/ssw/acc_q2_bab*.py. Idempoten (mengganti <sub>-q2 yang ada).
Pakai: python3 tools/ssw/acc_q2_build.py"""
import json, sys, glob, importlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from furi_janome import furi, set_lex
R = Path(__file__).resolve().parents[2]
P = R / "data/ssw/accommodation/quiz.json"
q = json.load(open(P, encoding="utf8"))
_v = json.load(open(R / "data/ssw/accommodation/vocab.json", encoding="utf8"))["items"]
set_lex({v["kata"]: v["kana"] for v in _v if v.get("kana") and "(" not in v["kata"] and "（" not in v["kata"] and "〜" not in v["kata"]})
D = {}
for f in sorted(glob.glob(str(Path(__file__).parent / "acc_q2_bab*.py"))):
    D.update(importlib.import_module(Path(f).stem).D)
def opt(s):
    i, j = s.split("||"); return {"id": i, "jp": furi(j)}
tot = 0
GN = 0
for bab, pkgs in q["bab"].items():
    for idx, p in enumerate(list(pkgs)):
        sid = p["id"][:-2] if p["id"].endswith("-q") else None
        if not sid or sid not in D: continue
        items = []
        for n, (qi, qj, ok, w1, w2, ei, ej, pg) in enumerate(D[sid]):
            pos = GN % 3; GN += 1  # posisi jawaban benar diputar global (merata)
            opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
            items.append({"q": {"id": qi, "jp": furi(qj)}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}})
        new = {"id": sid + "-q2", "sub": sid, "title": {"id": p["title"]["id"] + " · Paket 2 (sulit)", "jp": p["title"]["jp"] + "（2・むずかしい）"}, "items": items}
        pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
        pkgs.insert([x["id"] for x in pkgs].index(p["id"]) + 1, new); tot += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("paket -q2 soal total:", tot)
