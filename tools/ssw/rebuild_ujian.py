"""Susun ulang 20 ujian tulisan tangan tanpa soal ganda: python3 rebuild_ujian.py <slug> <per-ujian=30>. Pilihan 3, gambar dipertahankan 1/ujian. ORIGINAL LEARNING CONTENT Shirose."""
import json, sys, random, re
slug = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 30
P = f"data/ssw/{slug}/quiz.json"; q = json.load(open(P, encoding="utf8")); r = random.Random(slug + "uj")
key = lambda i: (i["q"]["id"], i["opts"][i["a"]]["id"])
def cut3(i):
    if len(i["opts"]) == 3: return i
    w = [k for k in range(len(i["opts"])) if k != i["a"]]; r.shuffle(w); keep = sorted([i["a"]] + w[:2])
    j = dict(i); j["opts"] = [i["opts"][k] for k in keep]; j["a"] = keep.index(i["a"]); return j
hand = [i for u in q.get("ujian", []) for i in u["items"]]
imgs, seen, tiers = [], set(), [[], [], [], []]
for i in hand:
    if i.get("img") and not i.get("mb"):
        if key(i) not in seen: seen.add(key(i)); imgs.append(i)
for ps in q["bab"].values():
    for p in ps:
        if p.get("rev"): continue
        for i in p["items"]:
            if i.get("img") and not i.get("mb") and key(i) not in seen: seen.add(key(i)); imgs.append(cut3(i))
for tier, pred in enumerate([lambda p: False, lambda p: p["id"].endswith("-q2"), lambda p: re.match(r"^[a-z]\d+s\d+-q$", p["id"]) or p["id"].startswith(("ex-", "gen-", "vk-")), lambda p: p["id"].startswith("xv-")]):
    if tier == 0:
        for i in hand:
            if not i.get("img") and not i.get("mb") and key(i) not in seen: seen.add(key(i)); tiers[0].append(i)
        continue
    for ps in q["bab"].values():
        for p in ps:
            if p.get("rev") or not pred(p): continue
            for i in p["items"]:
                if i.get("img") or i.get("mb") or key(i) in seen: continue
                seen.add(key(i)); tiers[tier].append(cut3(i))
for t in tiers: r.shuffle(t)
flat = [x for t in tiers for x in t]
need = 20 * (N - 1)
print(slug, "img", len(imgs), "pool non-img", len(flat), "perlu", need)
r.shuffle(imgs)
out = []
for n in range(20):
    ims = [imgs[n % len(imgs)]] if imgs else []
    take = [flat[(n * (N - 1) + k) % len(flat)] for k in range(N - len(ims))]
    items = ims + take; r.shuffle(items)
    out.append({"id": f"full-q{n+1}", "title": {"id": f"Ujian Penuh {n+1}", "jp": f"総合テスト {n+1}"}, "items": items})
q["ujian"] = out
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
