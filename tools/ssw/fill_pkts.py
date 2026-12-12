"""Pastikan tiap subbab punya 2 paket (<sub>-q dan <sub>-q2): yang belum ada dibuat dari kosakata subbab. python3 fill_pkts.py <slug> [per=8]. ORIGINAL LEARNING CONTENT Shirose."""
import json, re, sys, random, glob
slug = sys.argv[1]; per = int(sys.argv[2]) if len(sys.argv) > 2 else 8
Q = f"data/ssw/{slug}/quiz.json"; q = json.load(open(Q, encoding="utf8"))
v = json.load(open(f"data/ssw/{slug}/vocab.json", encoding="utf8")); v = v.get("items", v)
ok = [x for x in v if x.get("kata") and x.get("arti") and x.get("kana") and 1 < len(x["arti"]) < 70]
r = random.Random(slug + "fill")
def kk(x): return x["kata"] if re.fullmatch(r"[゠-ヿー・A-Za-z0-9 ]+", x["kata"]) else x["kata"] + "（" + x["kana"] + "）"
subs = []
for f in glob.glob(f"data/ssw/{slug}/bab*.json"):
    b = json.load(open(f, encoding="utf8"))["bab"]
    for sb in b["subs"]: subs.append((b["id"], sb["id"], sb["title"]))
def mk(x, k):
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
    if len(set(o)) < 4: return None
    idx = list(range(4)); r.shuffle(idx)
    return {"q": {"id": qq}, "opts": [{"id": o[i]} for i in idx], "a": idx.index(0), "exp": {"id": f"{x['kata']}（{x['kana']}, {x['romaji']}）= {x['arti']}."}}
made = 0
for ch, sub, title in subs:
    if ch not in q["bab"]: continue
    ps = q["bab"][ch]; have = {p["id"]: p for p in ps}
    miss = [s for s in (sub + "-q", sub + "-q2") if s not in have]
    if not miss: continue
    used = json.dumps([have[i]["items"] for i in have if i.startswith(sub + "-q")], ensure_ascii=False)
    cand = [x for x in ok if sub in (x.get("src") or []) and x["kata"] not in used]; r.shuffle(cand)
    if len(cand) < 3 * len(miss): cand += [x for x in ok if x.get('bab') == ch and x not in cand and x['kata'] not in used]
    need = len(miss); chunk = max(3, min(per, len(cand) // need)) if len(cand) >= 3 * need else (len(cand) if need == 1 else 0)
    if chunk < 3: continue
    for n, pid in enumerate(miss):
        items = [m for k, x in enumerate(cand[n * chunk:(n + 1) * chunk]) if (m := mk(x, k))]
        if len(items) < 3: continue
        t = title if isinstance(title, dict) else {"id": str(title), "jp": ""}
        pk = {"id": pid, "sub": sub, "title": {"id": f"{t.get('id', sub)} · Paket {2 if pid.endswith('q2') else 1}", "jp": f"{t.get('jp', '')}（{2 if pid.endswith('q2') else 1}）"}, "items": items}
        if pid.endswith("-q"):
            i0 = next((i for i, p in enumerate(ps) if p["id"] == sub + "-q2"), len(ps)); ps.insert(i0, pk)
        else:
            i0 = next((i for i, p in enumerate(ps) if p["id"] == sub + "-q"), -1); ps.insert(i0 + 1 if i0 >= 0 else len(ps), pk)
        made += 1
json.dump(q, open(Q, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print(slug, "paket baru", made)
