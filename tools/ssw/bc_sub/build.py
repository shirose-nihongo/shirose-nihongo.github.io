#!/usr/bin/env python3
"""Soal subbab Building Cleaning (Paket 1 + Paket 2): s*.txt -> quiz.json["bab"]. Hanya id yang ada di s*.txt yang diganti.
s1-s6: subbab 2.1-2.10 & Bab 3 (Paket 1 + Paket 2). s7-s8: Paket 1 Bab 1 & subbab 2.11-2.19 (Paket 2-nya tetap dari quiz.json).
Teks Jepang boleh ditulis tanpa furigana: kanji tanpa ruby diberi {漢字|よみ} otomatis (tools/ssw/bc_furi.py)."""
import json, random, re, glob, os, collections, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, "..")); from bc_furi import furi
Q = os.path.join(H, "..", "..", "..", "data", "ssw", "building-cleaning", "quiz.json")
quiz = json.load(open(Q, encoding="utf-8")); packs = {}; npk = 0
for f in sorted(glob.glob(os.path.join(H, "s*.txt"))):
    for sec in re.split(r"^== ", open(f, encoding="utf-8").read(), flags=re.M)[1:]:
        qid, body = sec.split("\n", 1); qid = qid.strip(); ref = qid.split("-")[0]
        assert qid not in packs, qid
        blocks = [b.strip().split("\n") for b in re.split(r"^(?=@)", body, flags=re.M) if b.startswith("@")]
        rnd = random.Random(f"bc-sub-{qid}")
        npg = sum(1 for b in blocks if b[0].startswith("@PG"))
        slots = [(i + 2 * npk) % 4 for i in range(npg)]; rnd.shuffle(slots); npk += 1   # digilir supaya total posisi kunci rata
        items = []
        for b in blocks:
            head = b[0].split(); d = {}; opts = []
            for ln in b[1:]:
                k, v = ln.split(" ", 1)
                if k in "+-": opts.append((k, dict(zip(("id", "jp"), [x.strip() if i == 0 else furi(x.strip()) for i, x in enumerate(v.split(" ~ "))]))))
                else: d[k] = v
            d["QJ"], d["EJ"] = furi(d["QJ"]), furi(d["EJ"])
            it = {"q": {"id": d["Q"], "jp": d["QJ"]}, "exp": {"id": d["E"], "jp": d["EJ"]}, "ref": ref}
            if head[0] == "@MB":
                assert head[1] in "BS"
                it["q"] = {"id": f"Benar atau salah: “{d['Q']}”", "jp": f"○か×か。「{d['QJ']}」"}
                it.update(opts=[{"id": "Benar (○)", "jp": "○ {正|ただ}しい"}, {"id": "Salah (×)", "jp": "× {間違|まちが}い"}], a=0 if head[1] == "B" else 1, mb=True)
            else:
                assert [k for k, _ in opts] == ["+", "-", "-", "-"] and all(len(o) == 2 for _, o in opts), (qid, d["Q"])
                benar = opts[0][1]; salah = [o for _, o in opts[1:]]; rnd.shuffle(salah); a = slots.pop()
                it.update(opts=salah[:a] + [benar] + salah[a:], a=a)
                if len(head) > 2 and head[1] == "img":
                    src = f"assets/ssw/building-cleaning/alat/{int(head[2]):02d}.webp"
                    assert os.path.exists(os.path.join(H, "..", "..", "..", src)), src
                    it["img"] = {"src": src}
            items.append(it)
        rnd.shuffle(items); packs[qid] = items
for bab, lst in quiz["bab"].items():
    out = []
    for x in lst:
        if x["id"].endswith("-q2") and x["id"] in packs: continue   # dibuat ulang di bawah
        out.append(x)
        if x["id"] in packs:
            x["items"] = packs[x["id"]]
            q2 = x["id"] + "2"
            if q2 not in packs: continue   # Paket 2 lama tetap dipakai (ikut "out" dari lst)
            t = x["title"]; name = t["id"]
            out.append({"id": q2, "title": {"id": f"{name} — Paket 2", "jp": f"{t['jp']}・パッケージ2"}, "items": packs[q2]})
    quiz["bab"][bab] = out
done = {x["id"] for l in quiz["bab"].values() for x in l}
assert set(packs) <= done, set(packs) - done
al = [i for p in packs.values() for i in p]
print("paket", len(packs), "soal", len(al), "○×", sum(bool(i.get("mb")) for i in al), "kunci ○×", collections.Counter(i["a"] for i in al if i.get("mb")), "foto", sum("img" in i for i in al))
print("kunci PG", sorted(collections.Counter(i["a"] for i in al if not i.get("mb")).items()))
json.dump(quiz, open(Q, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
