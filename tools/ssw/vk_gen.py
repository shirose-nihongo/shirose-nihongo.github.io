"""Soal kosakata baru (arti & istilah JP) untuk menambah kumpulan ujian. python3 vk_gen.py <slug> <maks>  Idempotent: paket id 'xv-<bab>-N'. ORIGINAL LEARNING CONTENT Shirose."""
import json, re, sys, random, collections
slug = sys.argv[1]; mx = int(sys.argv[2]) if len(sys.argv) > 2 else 200; NO = int(sys.argv[3]) if len(sys.argv) > 3 else 4
Q = f"data/ssw/{slug}/quiz.json"; q = json.load(open(Q, encoding="utf8"))
v = json.load(open(f"data/ssw/{slug}/vocab.json", encoding="utf8")); v = v.get("items", v)
for b in q["bab"]:
    q["bab"][b] = [p for p in q["bab"][b] if not p["id"].startswith("xv-")]
txt = " ".join(json.dumps(i, ensure_ascii=False) for ps in q["bab"].values() for p in ps for i in p["items"])
r = random.Random(slug + "xv")
ok = [x for x in v if x.get("kata") and x.get("arti") and x.get("kana") and 1 < len(x["arti"]) < 70 and "/" not in x["kata"]]
hs = [x for x in ok if x.get("src")]
if len(hs) > 60: ok = hs   # utamakan istilah bidang yang tertaut ke subbab (bukan kata umum)
ok = [x for x in ok if len(x["kata"]) >= 2 and not re.search(r"[ぁ-ん]$", x["kata"]) or re.fullmatch(r"[一-鿿゠-ヿー・]+[ぁ-ん]{0,2}", x["kata"])]
fresh = [x for x in ok if x["kata"] not in txt]; r.shuffle(fresh)
def kk(x): return x["kata"] if re.fullmatch(r"[゠-ヿー・A-Za-z0-9 ]+", x["kata"]) else x["kata"] + "（" + x["kana"] + "）"
def uniqarti(x): return x["arti"].strip().lower()
def pick(x, key, n=None):
    n = n or NO - 1
    pool = [y for y in ok if y is not x and key(y) != key(x) and (y.get("cat") == x.get("cat"))]
    if len(pool) < n + 4: pool = [y for y in ok if y is not x and key(y) != key(x)]
    pool.sort(key=lambda y: abs(len(key(y)) - len(key(x))) + r.random() * 6)
    res = []; seen = {key(x)}
    for y in pool:
        if key(y) not in seen: res.append(y); seen.add(key(y))
        if len(res) == n: break
    return res
items = []
for k, x in enumerate(fresh[:mx]):
    kind = k % 2
    if kind == 0:
        ws = pick(x, uniqarti); key = lambda y: y["arti"]
        qq = f"Dalam bahasa Jepang kerja, apa arti 「{kk(x)}」?"; opts = [x["arti"]] + [w["arti"] for w in ws]
    else:
        ws = pick(x, lambda y: y["kata"])
        qq = f"Istilah Jepang mana yang berarti “{x['arti']}”?"; opts = [kk(x)] + [kk(w) for w in ws]
    if len(set(opts)) < NO: continue
    idx = list(range(NO)); r.shuffle(idx)
    items.append({"q": {"id": qq}, "opts": [{"id": opts[i]} for i in idx], "a": idx.index(0),
                  "exp": {"id": f"{x['kata']}（{x['kana']}, {x['romaji']}）= {x['arti']}."}, "bab": x.get("bab")})
by = collections.defaultdict(list)
for it in items: by[it.pop("bab") or "bab1"].append(it)
n = 0
for b, its in by.items():
    if b not in q["bab"]: continue
    for j in range(0, len(its), 10):
        n += 1
        q["bab"][b].append({"id": f"xv-{b}-{j//10+1}", "title": {"id": f"Latihan kosakata tambahan {j//10+1}", "jp": f"{{語彙|ごい}}ドリル {j//10+1}"}, "items": its[j:j+10]})
json.dump(q, open(Q, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(slug, "baru", sum(len(i) for i in by.values()), "paket", n, "sisa vocab segar", len(fresh) - len(items))
