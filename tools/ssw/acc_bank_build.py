"""Masukkan bank soal tambahan hotel (tools/ssw/acc_bank.py) ke quiz.json["bank"]; dipakai acc_ujian_build.py. Idempoten."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from furi_janome import furi, set_lex
from acc_bank import D
R = Path(__file__).resolve().parents[2]
P = R / "data/ssw/accommodation/quiz.json"
q = json.load(open(P, encoding="utf8"))
v = json.load(open(R / "data/ssw/accommodation/vocab.json", encoding="utf8"))["items"]
set_lex({x["kata"]: x["kana"] for x in v if x.get("kana") and not any(c in x["kata"] for c in "(（〜")})
def opt(s):
    i, j = s.split("||"); return {"id": i, "jp": furi(j)}
bank = []
for n, (bab, qi, qj, ok, w1, w2, ei, ej, pg, img) in enumerate(D):
    pos = n % 3; opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
    it = {"q": {"id": qi, "jp": furi(qj)}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}, "bab": bab}
    if img: it["img"] = {"src": img}
    bank.append(it)
q["bank"] = bank
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("bank:", len(bank), "bergambar:", sum(1 for b in bank if b.get("img")))
