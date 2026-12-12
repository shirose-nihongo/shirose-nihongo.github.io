"""Paket 2 per subbab dari kosakata subbab itu: python3 vq2.py <slug> [per=8]. ORIGINAL LEARNING CONTENT Shirose (kosakata dari modul; belum review ahli)."""
import json, re, sys, random
slug = sys.argv[1]; per = int(sys.argv[2]) if len(sys.argv) > 2 else 8
Q = f"data/ssw/{slug}/quiz.json"; q = json.load(open(Q, encoding="utf8"))
v = json.load(open(f"data/ssw/{slug}/vocab.json", encoding="utf8")); v = v.get("items", v)
ok = [x for x in v if x.get("kata") and x.get("arti") and x.get("kana") and 1 < len(x["arti"]) < 70]
r = random.Random(slug + "vq2")
def kk(x): return x["kata"] if re.fullmatch(r"[゠-ヿー・A-Za-z0-9 ]+", x["kata"]) else x["kata"] + "（" + x["kana"] + "）"
n = tot = 0
for b, ps in q["bab"].items():
    ids = {p["id"] for p in ps}
    for p in list(ps):
        m = re.match(r"^([a-z]\d+s\d+)-q$", p["id"])
        if not m or m.group(1) + "-q2" in ids: continue
        sub = m.group(1); used = json.dumps(p["items"], ensure_ascii=False)
        cand = [x for x in ok if sub in (x.get("src") or []) and x["kata"] not in used]; r.shuffle(cand)
        if len(cand) < 3: continue
        items = []
        for k, x in enumerate(cand[:per]):
            key = (lambda y: y["arti"]) if k % 2 == 0 else (lambda y: y["kata"])
            pool = [y for y in ok if y is not x and key(y) != key(x) and y.get("cat") == x.get("cat")]
            if len(pool) < 3: pool = [y for y in ok if y is not x and key(y) != key(x)]
            pool.sort(key=lambda y: abs(len(key(y)) - len(key(x))) + r.random() * 5)
            w, seen = [], {key(x)}
            for y in pool:
                if key(y) not in seen: w.append(y); seen.add(key(y))
                if len(w) == 3: break
            if k % 2 == 0: qq = f"Dalam konteks kerja, apa arti 「{kk(x)}」?"; o = [x["arti"]] + [y["arti"] for y in w]
            else: qq = f"Istilah Jepang mana yang berarti “{x['arti']}”?"; o = [kk(x)] + [kk(y) for y in w]
            if len(set(o)) < 4: continue
            idx = list(range(4)); r.shuffle(idx)
            items.append({"q": {"id": qq}, "opts": [{"id": o[i]} for i in idx], "a": idx.index(0), "exp": {"id": f"{x['kata']}（{x['kana']}, {x['romaji']}）= {x['arti']}."}})
        if len(items) < 3: continue
        i0 = ps.index(p)
        ps.insert(i0 + 1, {"id": sub + "-q2", "sub": sub, "title": {"id": (p.get("title", {}).get("id", sub) + " · Paket 2"), "jp": (p.get("title", {}).get("jp", "") + "（2）")}, "items": items}); n += 1; tot += len(items)
json.dump(q, open(Q, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print(slug, "paket2", n, "soal", tot)
