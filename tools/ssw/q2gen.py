"""Generik: python3 tools/ssw/q2gen.py <slug> <modul_data> [opsi=4]
Data: D = {subId: [(qid, qjp, benar, s1, s2[, s3], exp_id, exp_jp, hal)]}, opsi 'ID||JP'. Menyisipkan <sub>-q2 setelah <sub>-q (idempoten)."""
import json, sys, random, importlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from furi_janome import furi, set_lex
slug, mod = sys.argv[1], sys.argv[2]; NO = int(sys.argv[3]) if len(sys.argv) > 3 else 4
D = importlib.import_module(mod).D
R = Path(__file__).resolve().parents[2]; base = R / f"data/ssw/{slug}"
P = base / "quiz.json"; q = json.load(open(P, encoding="utf8"))
_v = json.load(open(base / "vocab.json", encoding="utf8")); _v = _v["items"] if isinstance(_v, dict) else _v
set_lex({v["kata"]: v["kana"] for v in _v if v.get("kana") and v.get("kata") and not any(c in v["kata"] for c in "()（）〜")})
_T = [(", asalkan kondisi memungkinkan", "、状況が許すかぎり"), (", supaya pekerjaan lebih cepat selesai", "、作業を早く終わらせるために"),
      (" seperti kebiasaan di lapangan", "、現場の習慣どおりに"), (", tanpa menunggu instruksi tambahan", "、追加の指示を待たずに"), (", menurut penilaian sendiri", "、自分の判断で")]
_r = random.Random(slug + "-len")
L = lambda o: len(o.split("||")[0])
def bal(ok, ws):
    out = []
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
idx = json.load(open(base / "index.json", encoding="utf8"))
for b in idx["bab"]:
    d = json.load(open(base / b["file"], encoding="utf8"))["bab"]
    for s in d["subs"]: titles[s["id"]] = (d["id"], s["title"])
GN = 0; tot = 0; lng = 0
for sid, rows in D.items():
    bab, t = titles[sid]; items = []
    for row in rows:
        qi, qj, ok, *ws, ei, ej, pg = row
        assert len(ws) == NO - 1, (sid, qi, len(ws))
        pos = GN % NO; GN += 1
        ws = bal(ok, ws); opts = list(ws); opts.insert(pos, ok)
        lng += L(ok) == max(L(o) for o in opts)
        items.append({"q": {"id": qi, "jp": furi(qj)}, "opts": [opt(o) for o in opts], "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}})
    pkgs = q["bab"][bab]
    new = {"id": sid + "-q2", "sub": sid, "title": {"id": t["id"] + " · Paket 2 (sulit)", "jp": furi(t.get("jp", "")) + "（2・むずかしい）"}, "items": items}
    pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
    ids = [x["id"] for x in pkgs]; pkgs.insert(ids.index(sid + "-q") + 1 if sid + "-q" in ids else (ids.index(bab + "-q1") + 1 if bab + "-q1" in ids else 0), new); tot += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(slug, "soal", tot, "benar-terpanjang", round(lng / tot, 2))
