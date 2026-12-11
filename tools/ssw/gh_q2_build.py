"""Bangun paket -q2 (pilihan 3, sulit) + 20 ujian penuh Ground Handling. Idempoten.
Pakai: python3 tools/ssw/gh_q2_build.py"""
import json, sys, random, copy
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from furi_janome import furi, set_lex
import gh_q2_bab1_4, gh_q2_bab5_8, gh_bank
R = Path(__file__).resolve().parents[2]
P = R / "data/ssw/aviation-gh/quiz.json"
q = json.load(open(P, encoding="utf8"))
_v = json.load(open(R / "data/ssw/aviation-gh/vocab.json", encoding="utf8"))
_v = _v["items"] if isinstance(_v, dict) else _v
set_lex({v["kata"]: v["kana"] for v in _v if v.get("kana") and v.get("kata") and not any(c in v["kata"] for c in "()（）〜")})
D = {}; D.update(gh_q2_bab1_4.D); D.update(gh_q2_bab5_8.D)
titles = {}
for n in range(1, 9):
    b = json.load(open(R / f"data/ssw/aviation-gh/bab{n}.json", encoding="utf8"))["bab"]
    for s in b["subs"]: titles[s["id"]] = (f"bab{n}", s["title"])
def opt(s):
    i, j = s.split("||"); return {"id": i, "jp": furi(j)}
GN = 0; tot = 0
_T = [(", asalkan kondisi memungkinkan", "、状況が許すかぎり"), (", supaya pekerjaan lebih cepat selesai", "、作業を早く終わらせるために"),
      (" seperti yang biasa dilakukan di lapangan", "、現場でいつもやっているとおりに"), (" selama waktunya masih cukup", "、時間に余裕があるうちに"),
      (", tanpa menunggu instruksi tambahan", "、追加の指示を待たずに"), (", sesuai penilaian petugas di tempat", "、現場の担当者の判断で")]
_r = random.Random("gh-len")
def balance(ok, w1, w2):
    """Samakan panjang opsi salah dengan opsi benar bila benar paling panjang (hindari kebocoran panjang)."""
    L = lambda o: len(o.split("||")[0])
    out = []
    for w in (w1, w2):
        tgt = L(ok) * _r.uniform(0.9, 1.2)
        if L(ok) >= max(L(w1), L(w2)) and L(w) < tgt:
            for t in _r.sample(_T, len(_T)):
                if L(w) >= tgt: break
                if L(w) + len(t[0]) > L(ok) * 1.25: continue
                i, j = w.split("||"); w = i + t[0] + "||" + j + t[1]
        out.append(w)
    return out
for sid, rows in D.items():
    bab, t = titles[sid]
    items = []
    for (qi, qj, ok, w1, w2, ei, ej, pg) in rows:
        pos = GN % 3; GN += 1
        w1, w2 = balance(ok, w1, w2)
        opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
        items.append({"q": {"id": qi, "jp": furi(qj)}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}})
    new = {"id": sid + "-q2", "sub": sid, "title": {"id": t["id"] + " · Paket 2 (sulit)", "jp": furi(t["jp"]) + "（2・むずかしい）"}, "items": items}
    pkgs = q["bab"][bab]; pkgs[:] = [x for x in pkgs if x["id"] != new["id"]]
    ids = [x["id"] for x in pkgs]
    at = ids.index(sid + "-q") + 1 if sid + "-q" in ids else (ids.index(bab + "-q1") + 1 if bab + "-q1" in ids else 0)
    pkgs.insert(at, new); tot += len(items)
print("paket -q2 soal:", tot)
# ---- bank (hanya untuk ujian) ----
bank = []
for bab, rows in gh_bank.B.items():
    for (qi, qj, ok, w1, w2, ei, ej, pg) in rows:
        pos = GN % 3; GN += 1
        w1, w2 = balance(ok, w1, w2)
        opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
        bank.append({"q": {"id": qi, "jp": furi(qj)}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}, "bab": bab})
for bab, im, (qi, qj, ok, w1, w2, ei, ej, pg) in gh_bank.IMG:
    pos = GN % 3; GN += 1
    w1, w2 = balance(ok, w1, w2)
    opts = [opt(w1), opt(w2)]; opts.insert(pos, opt(ok))
    bank.append({"q": {"id": qi, "jp": furi(qj)}, "opts": opts, "a": pos, "exp": {"id": ei, "jp": furi(ej)}, "ref": {"p": pg}, "bab": bab, "img": {"src": f"./assets/ssw/aviation-gh/fig/{im}.webp"}})
q["bank"] = bank
print("bank:", len(bank))
# ---- ujian ----
rnd = random.Random("aviation-gh-ujian-1go")
pool = {}; imgs = []
for bab, pl in q["bab"].items():
    for p in pl:
        if p["id"].startswith("vk-") or p["id"].endswith("-q") and p["id"] != bab + "-q1" and not p["id"].endswith("99-q") and p["title"]["id"].startswith("Kosakata"): continue
        for i in p["items"]:
            if i.get("mb") or len(i["opts"]) != 3: continue
            it = copy.deepcopy(i); it["bab"] = bab
            (imgs if it.get("img") else pool.setdefault(bab, [])).append(it)
for it in q.get("bank", []):
    (imgs if it.get("img") else pool.setdefault(it["bab"], [])).append(copy.deepcopy(it))
for b in pool: rnd.shuffle(pool[b])
stock = {b: list(v) for b, v in pool.items()}
def take(b, k):
    out = []
    for _ in range(k):
        if not stock[b]: stock[b] = rnd.sample(pool[b], len(pool[b]))
        out.append(stock[b].pop())
    return out
Q = {"bab1": 3, "bab2": 5, "bab3": 3, "bab4": 3, "bab5": 3, "bab6": 2, "bab7": 3, "bab8": 8}
ujian = []; G = 0
for n in range(1, 21):
    items = []
    for b, k in Q.items(): items += take(b, k)
    if imgs: items[-1] = copy.deepcopy(imgs[n % len(imgs)])
    rnd.shuffle(items); out = []
    for it in items:
        it = copy.deepcopy(it); pos = G % 3; G += 1
        correct = it["opts"][it["a"]]; others = [o for j, o in enumerate(it["opts"]) if j != it["a"]]
        others.insert(pos, correct); it["opts"] = others; it["a"] = pos; out.append(it)
    ujian.append({"id": f"full-q{n}", "title": {"id": f"Ujian Penuh {n} (Sulit)", "jp": f"総合テスト {n}（むずかしい）"}, "items": out})
q["ujian"] = ujian
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
allq = [i["q"]["id"] for u in ujian for i in u["items"]]
print("ujian", len(ujian), "soal", len(allq), "unik", len(set(allq)), "bergambar", sum(1 for u in ujian for i in u["items"] if i.get("img")), {b: len(v) for b, v in pool.items()})
