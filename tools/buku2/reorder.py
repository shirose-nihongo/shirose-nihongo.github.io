#!/usr/bin/env python3
"""Susun ulang urutan Buku 2 (revisi review): order_old.json -> order.json. Kunci = indeks pola i."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
old = json.load(open(f"{H}/order_old.json"))
seq = [o["i"] for o in old]; U = {o["i"]: o["u"] for o in old}
DEL = {124, 87, 69, 67}   # それ・そこ / 〜へ〜に行きませんか / このXは〜に行きますか / と・でKK-ます
for d in DEL: seq.remove(d)
def mv(i, after):
    seq.remove(i); seq.insert(seq.index(after) + 1, i); U[i] = U[after]
def chain(items, after):
    for it in items: mv(it, after); after = it
chain([19], 8)                      # じゃないです -> subbab 1.1
chain([76], 65)                     # ました／ませんでした tepat setelah ません
chain([209, 210], 76)               # baru tabel golongan & bentuk ます
chain([77], 66)
chain([68], 73)                     # 【tempat】で KK-ます naik
chain([84], 58)                     # ませんか sesudah ましょう／ましょうか
chain([79, 78, 80], 23)             # でした dkk dekat kata sifat
chain([159], 84)                    # jawaban pertanyaan negatif setelah ませんか
chain([59], 159)
chain([83], 51)                     # に〜が あります (acara)
chain([82, 157], 85)                # ます+方, ます+そうです (stem) dekat たい／に行きます
chain([138], 37)                    # は どうですか
chain([129], 52)                    # ぜひ -> A1
chain([111], 94)                    # から (alasan) setelah 普通形
chain([215], 47)                    # rangkuman partikel: setelah semua partikel dibahas
chain([101, 117, 137, 187], 212)    # pola ない
chain([113, 108, 145, 160, 166, 192, 114, 204], 213)  # とき + pola た
chain([95, 96, 97, 98, 107, 131, 136, 194], 211)      # pola kamus
chain([104, 105, 109, 133, 139, 140, 141, 142, 143, 161, 158, 198], 93)  # semua pola て
chain([91, 56, 86], 91) if False else None
chain([56, 86], 91)                 # でも いいです sesudah てもいいですか
def cnt(): 
    c = {}
    for i in seq: c[U[i]] = c.get(U[i], 0) + 1
    return c
for _ in range(5):
    c = cnt()
    for u in range(1, 53):
        if u in c: continue
        # ambil separuh akhir dari unit terbesar di dekatnya (u-1 atau u+1)
        for nb in (u - 1, u + 1):
            its = [i for i in seq if U[i] == nb]
            if len(its) >= 4:
                take = its[-2:] if nb < u else its[:2]
                for i in take: U[i] = u
                break
        c = cnt()
c = cnt()
for u in range(1, 53):
    if u not in c:
        its = [i for i in seq if U[i] == u - 1]
        U[its[-1]] = u
new = [{"n": k + 1, "i": i, "u": U[i]} for k, i in enumerate(seq)]
json.dump(new, open(f"{H}/order.json", "w"))
us = {}
for o in new: us[o["u"]] = us.get(o["u"], 0) + 1
print(len(new), "pola;", "unit kosong:", [u for u in range(1, 53) if u not in us], "terbesar:", max(us.values()))
