"""Susun 20 ujian penuh hotel (1号): 30 soal/ujian, pilihan 3, komposisi per bab tetap, tanpa pengulangan selama stok cukup.
Diambil dari bank soal -q/-q2/bab-level (tanpa ○×; yang bergambar disebar). Deterministik. Pakai: python3 tools/ssw/acc_ujian_build.py"""
import json, random, copy
from pathlib import Path
P = Path(__file__).resolve().parents[2] / "data/ssw/accommodation/quiz.json"
q = json.load(open(P, encoding="utf8"))
rnd = random.Random("accommodation-ujian-1go")
pool = {}; imgs = []
for bab, pl in q["bab"].items():
    for p in pl:
        if p.get("rev"): continue
        for i in p["items"]:
            if i.get("mb") or len(i["opts"]) < 3: continue
            it = copy.deepcopy(i); it["bab"] = bab
            (imgs if it.get("img") else pool.setdefault(bab, [])).append(it)
for it in q.get("bank", []):  # bank tambahan (soal baru, termasuk bergambar)
    (imgs if it.get("img") else pool.setdefault(it["bab"], [])).append(copy.deepcopy(it))
for b in pool: rnd.shuffle(pool[b])
stock = {b: list(v) for b, v in pool.items()}
def take(b, k):
    out = []
    for _ in range(k):
        if not stock[b]: stock[b] = rnd.sample(pool[b], len(pool[b]))  # stok habis -> putar ulang
        out.append(stock[b].pop())
    return out
Q = {"bab1": 6, "bab2": 3, "bab3": 7, "bab4": 7, "bab5": 4}  # 27 + 3 fleksibel
def cut3(it, pos):
    it = copy.deepcopy(it)
    if len(it["opts"]) > 3:
        wrong = [j for j in range(len(it["opts"])) if j != it["a"]]; rnd.shuffle(wrong)
        keep = [it["a"]] + wrong[:2]; correct = it["opts"][it["a"]]; others = [it["opts"][j] for j in wrong[:2]]
    else:
        correct = it["opts"][it["a"]]; others = [o for j, o in enumerate(it["opts"]) if j != it["a"]]
    opts = others[:]; opts.insert(pos, correct); it["opts"] = opts; it["a"] = pos
    return it
ujian = []; GN = 0
for n in range(1, 21):
    items = []
    for b, k in Q.items(): items += take(b, k)
    flex = sorted(stock, key=lambda b: -len(stock[b]))[:3]
    for b in flex: items += take(b, 1)
    for k in range(1):  # 1 soal bergambar per ujian (praktik berbasis gambar), dari ' + str(len(imgs)) + ' gambar
        if imgs: items[-1 - k] = copy.deepcopy(imgs[(2 * n + k) % len(imgs)])
    rnd.shuffle(items)
    out = []
    for it in items:
        if it.get("img") and len(it["opts"]) == 4: it = cut3(it, GN % 3)
        elif len(it["opts"]) == 3 and not it.get("_c"): 
            correct = it["opts"][it["a"]]; others = [o for j, o in enumerate(it["opts"]) if j != it["a"]]; pos = GN % 3
            others.insert(pos, correct); it["opts"] = others; it["a"] = pos
        else: it = cut3(it, GN % 3)
        GN += 1; out.append(it)
    ujian.append({"id": f"full-q{n}", "title": {"id": f"Ujian Penuh {n} (Sulit)", "jp": f"総合テスト {n}（むずかしい）"}, "items": out})
q["ujian"] = ujian
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
allq = [i["q"]["id"] for u in ujian for i in u["items"]]
print("ujian", len(ujian), "soal", len(allq), "unik", len(set(allq)), "bergambar", sum(1 for u in ujian for i in u["items"] if i.get("img")))
