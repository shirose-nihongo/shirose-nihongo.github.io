"""Kurangi bocoran 'jawaban terpanjang' pada paket <sub>-q2: sisip ekor netral ke pilihan salah terpendek. python3 q2_unleak.py <slug> [target=0.27]"""
import json, re, sys, random
slug = sys.argv[1]; tgt = float(sys.argv[2]) if len(sys.argv) > 2 else 0.27
P = f"data/ssw/{slug}/quiz.json"; q = json.load(open(P, encoding="utf8"))
T = [", asalkan kondisi memungkinkan", ", supaya pekerjaan lebih cepat selesai", ", sesuai kebiasaan di lapangan", ", tanpa menunggu instruksi tambahan", ", menurut penilaian sendiri", ", selama tidak ada yang melihat", ", walaupun belum dipastikan"]
r = random.Random(slug + "-unleak")
its = [i for pl in q["bab"].values() for p in pl if re.match(r"^[a-z]\d+s\d+-q2$", p["id"]) for i in p["items"]]
def lk(i):
    o = [len(x["id"]) for x in i["opts"]]; return o[i["a"]] == max(o) and o.count(max(o)) == 1
fl = [i for i in its if lk(i)]; r.shuffle(fl)
for i in fl:
    if sum(map(lk, its)) / len(its) <= tgt: break
    ok = len(i["opts"][i["a"]]["id"]); ws = sorted((k for k in range(len(i["opts"])) if k != i["a"]), key=lambda k: len(i["opts"][k]["id"]))
    for k in ws[:2]:
        w = i["opts"][k]["id"]
        for t in r.sample(T, len(T)):
            if len(w) >= ok: break
            if len(w) + len(t) <= ok * 1.4: w += t
        i["opts"][k]["id"] = w
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(slug, len(its), round(sum(map(lk, its)) / len(its), 2))
