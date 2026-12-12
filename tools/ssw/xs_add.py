"""Tambah paket 'xs-<sub>' (soal skenario tambahan) ke quiz.json: dari modul python berisi D={sub:[(q,ok,w1,w2,w3,exp,page)]}. python3 xs_add.py <slug> <modul>. Idempotent. ORIGINAL LEARNING CONTENT Shirose; perlu review ahli."""
import json, sys, random, importlib
slug, mod = sys.argv[1], sys.argv[2]
D = importlib.import_module(mod).D
P = f"data/ssw/{slug}/quiz.json"; q = json.load(open(P, encoding="utf8")); r = random.Random(slug + mod)
for b in q["bab"]: q["bab"][b] = [p for p in q["bab"][b] if not (p["id"].startswith("xs-") and p["id"][3:] in D)]
n = 0
for sub, L in D.items():
    bab = "bab" + sub[1:sub.index("s")]
    if bab not in q["bab"]: print("skip", sub); continue
    items = []
    for (qq, ok, *ws, exp, pg) in L:
        o = [ok] + ws[:3]; idx = list(range(len(o))); r.shuffle(idx)
        items.append({"q": {"id": qq}, "opts": [{"id": o[i]} for i in idx], "a": idx.index(0), "exp": {"id": exp}, "ref": {"p": pg}})
    q["bab"][bab].append({"id": f"xs-{sub}", "sub": sub, "title": {"id": f"Subbab {sub} · Latihan skenario tambahan", "jp": "シナリオ{練習|れんしゅう}"}, "items": items}); n += len(items)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print(slug, "paket", len(D), "soal", n)
