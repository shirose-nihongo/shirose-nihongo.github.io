#!/usr/bin/env python3
"""Ujian Penuh tulisan tangan Building Cleaning: pNN.txt -> quiz.json["ujian"] (Ujian 1-10 tidak berubah)."""
import json, random, re, glob, os, collections
H = os.path.dirname(os.path.abspath(__file__)); Q = os.path.join(H, "..", "..", "..", "data", "ssw", "building-cleaning", "quiz.json")
quiz = json.load(open(Q, encoding="utf-8")); out = []
for f in sorted(glob.glob(os.path.join(H, "p*.txt"))):
    no = int(re.findall(r"p(\d+)\.txt", f)[0]); rnd = random.Random(f"bc-ujian-{no}")
    blocks = [b.strip().split("\n") for b in re.split(r"^(?=@)", open(f, encoding="utf-8").read(), flags=re.M) if b.startswith("@")]
    npg = sum(1 for b in blocks if b[0].startswith("@PG"))
    slots = [i % 4 for i in range(npg)]; rnd.shuffle(slots)   # posisi kunci rata
    items = []
    for b in blocks:
        head = b[0].split(); d = {}; opts = []
        for ln in b[1:]:
            k, v = ln.split(" ", 1)
            if k in "+-": opts.append((k, dict(zip(("id", "jp"), [x.strip() for x in v.split(" ~ ")]))))
            else: d[k] = v
        it = {"q": {"id": d["Q"], "jp": d["QJ"]}, "exp": {"id": d["E"], "jp": d["EJ"]}, "bab": head[1]}
        if head[0] == "@MB":
            it["q"] = {"id": f"Benar atau salah: “{d['Q']}”", "jp": f"○か×か。「{d['QJ']}」"}
            it.update(opts=[{"id": "Benar (○)", "jp": "○ {正|ただ}しい"}, {"id": "Salah (×)", "jp": "× {間違|まちが}い"}], a=0 if head[2] == "B" else 1, mb=True)
        else:
            assert [k for k, _ in opts] == ["+", "-", "-", "-"], d["Q"]
            benar = opts[0][1]; salah = [o for _, o in opts[1:]]; rnd.shuffle(salah); a = slots.pop()
            it.update(opts=salah[:a] + [benar] + salah[a:], a=a)
        items.append(it)
    rnd.shuffle(items)
    mb = [i for i in items if i.get("mb")]
    assert len(items) == 50 and len(mb) == 20, (no, len(items), len(mb))
    print(no, "bab", dict(collections.Counter(i["bab"] for i in items)), "kunci ○×", collections.Counter(i["a"] for i in mb), "PG", sorted(collections.Counter(i["a"] for i in items if not i.get("mb")).items()))
    out.append({"id": f"full-q{no}", "title": {"id": f"Ujian Penuh {no} (Sulit)" if no < 21 else f"Ujian Penuh {no} (Istilah & Alat)", "jp": f"総合テスト {no}（むずかしい）" if no < 21 else f"総合テスト {no}（{{用語|ようご}}と{{道具|どうぐ}}）"}, "items": items})
quiz["ujian"] = out
json.dump(quiz, open(Q, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
