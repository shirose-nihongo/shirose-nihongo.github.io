#!/usr/bin/env python3
"""Tambah kanji yang sering keluar dan pindahkan kanji N1 -> N2 tanpa menggeser posisi (progres siswa berbasis posisi).

Entri lama tidak pernah dihapus/diurutkan ulang: N1 hanya diberi "pindah":"n2" (disembunyikan aplikasi),
salinannya ditambahkan di AKHIR data N2. "dari"/"dw" = kunci SRS / nomor latihan tulis lama untuk migrasi progres.
Idempoten. Jalankan: python3 tools/pindah_kanji.py
"""
import json
import re
from pathlib import Path

D = Path(__file__).resolve().parent.parent / "data"
AMBANG = 6
BARU = {  # level: (kanji, on, kun, arti, goresan, [(kata, kana, arti)], kalimat, arti kalimat)
    5: [("椅", "イ", "", "kursi", 12, [("椅子", "いす", "kursi")],
         "椅子[いす]に座[すわ]ってください。", "Silakan duduk di kursi.")],
    3: [("誰", "スイ", "だれ", "siapa", 15, [("誰", "だれ", "siapa"), ("誰か", "だれか", "seseorang")],
         "教室[きょうしつ]には誰[だれ]もいません。", "Tidak ada siapa pun di kelas."),
        ("鍵", "ケン", "かぎ", "kunci", 17, [("鍵", "かぎ", "kunci")],
         "出[で]かける前[まえ]に鍵[かぎ]をかけます。", "Saya mengunci pintu sebelum pergi.")],
    2: [("頃", "ケイ", "ころ", "waktu; sekitar", 11, [("頃", "ころ", "waktu; masa"), ("この頃", "このごろ", "akhir-akhir ini")],
         "子供[こども]の頃[ころ]はよく外[そと]で遊[あそ]びました。", "Waktu kecil saya sering bermain di luar.")],
    1: [("捉", "ソク", "とら.える", "menangkap; memahami", 10, [("捉える", "とらえる", "menangkap; memahami")],
         "問題[もんだい]の本質[ほんしつ]を捉[とら]えることが大切[たいせつ]だ。", "Penting menangkap hakikat masalah."),
        ("諦", "テイ", "あきら.める", "menyerah", 16, [("諦める", "あきらめる", "menyerah; merelakan")],
         "最後[さいご]まで夢[ゆめ]を諦[あきら]めなかった。", "Ia tidak menyerah pada mimpinya sampai akhir.")],
}


def baca(nama):
    return json.loads((D / nama).read_text(encoding="utf-8"))


def tulis(nama, data):
    """Tulis dengan gaya JSON yang sama dengan berkas lama supaya diff kecil."""
    old = (D / nama).read_text(encoding="utf-8")
    before = json.loads(old)
    if before == data:
        return
    for opsi in ({"separators": (",", ":")}, {"indent": 1}, {"indent": 2}, {}):
        if json.dumps(before, ensure_ascii=False, **opsi) == old.rstrip("\n"):
            break
    else:
        opsi = {"separators": (",", ":")}
    (D / nama).write_text(json.dumps(data, ensure_ascii=False, **opsi) + old[len(old.rstrip("\n")):], encoding="utf-8")


bersih = lambda s: re.sub(r"\[[^\]]*\]", "", s).strip()


def main():
    kj = {n: baca(f"kanji-n{n}.json") for n in range(1, 6)}
    kk = {n: baca(f"kanji-kata-n{n}.json") for n in range(1, 6)}
    ada = {e["k"] for d in kj.values() for e in d}

    def tambah_kata(lv, kata, kana, arti, skey, induk, **ekstra):
        no = len(kk[lv]) + 1
        info = {e["k"]: e for d in kj.values() for e in d}
        komponen = [{"k": c, "on": info.get(c, {}).get("on", ""), "kun": info.get(c, {}).get("kun", ""), "a": info.get(c, {}).get("a", "")}
                    for c in dict.fromkeys(kata) if re.match(r"[一-鿿]", c)]
        kal = [x for x in induk.get("kal", []) if kata in bersih(x["j"])][:2] or induk.get("kal", [])[:1]
        kk[lv].append({"n": no, "no": no, "k": kata, "kata": kata, "kana": kana, "a": arti, "skey": skey,
                       "kt": 1, "on": "", "kun": "", "c": [], "komponen": komponen, "kal": kal, **ekstra})

    kosa = {n: baca(f"kosakata-n{n}.json") for n in range(1, 6)}

    def kunci(lv, kata):
        no = next((e.get("no", i + 1) for i, e in enumerate(kosa[lv]) if bersih(e["kata"]) == kata), None)
        return f"k:{no}" if no else f"kv:{kata}"

    for lv, rows in BARU.items():
        for k, on, kun, a, st, kata, j, arti_j in rows:
            if k in ada:
                continue
            no = len(kj[lv]) + 1
            e = {"n": no, "no": no, "k": k, "on": on, "kun": kun, "a": a, "st": st,
                 "c": [{"k": w, "r": r, "a": x} for w, r, x in kata], "kal": [{"j": j, "a": arti_j}]}
            kj[lv].append(e)
            for w, r, x in kata:
                if not any(y["k"] == w for d in kk.values() for y in d):
                    tambah_kata(lv, w, r, x, kunci(lv, w), e)

    frek = {r["kanji"]: r["paket"] for r in json.loads((D.parent / "docs/jlpt-frekuensi/n2.json").read_text(encoding="utf-8"))["kanji"]}
    bawah = {e["k"] for lv in (2, 3, 4, 5) for e in kj[lv]}
    pindah = [e for e in kj[1] if not e.get("pindah") and frek.get(e["k"], 0) >= AMBANG and e["k"] not in bawah]
    for e in pindah:
        e["pindah"] = "n2"
        no = len(kj[2]) + 1
        kj[2].append({**{x: y for x, y in e.items() if x != "pindah"}, "n": no, "no": no})

    pindah_set = {e["k"] for e in kj[1] if e.get("pindah")}
    tetap = {e["k"] for e in kj[1]} - pindah_set
    induk = {e["k"]: e for e in kj[2]}
    sudah = {y["k"] for lv in (2, 3, 4, 5) for y in kk[lv]}
    for w in kk[1]:
        chars = set(w["k"])
        if w.get("pindah") or not chars & pindah_set or chars & tetap:
            continue
        w["pindah"] = "n2"
        if w["k"] in sudah:
            continue
        sudah.add(w["k"])
        e = induk[next(c for c in w["k"] if c in pindah_set)]
        if w.get("satuan"):
            no = len(kk[2]) + 1
            kk[2].append({**{x: y for x, y in w.items() if x != "pindah"}, "n": no, "no": no, "pno": e["no"],
                          "dari": w["skey"], "dw": w["pno"]})
        else:
            tambah_kata(2, w["k"], w["kana"], w["a"], kunci(2, w["k"]), e, dari=w["skey"], dw=300000 + w["no"])

    for n in range(1, 6):
        tulis(f"kanji-n{n}.json", kj[n])
        tulis(f"kanji-kata-n{n}.json", kk[n])
    print("kanji dipindah N1->N2:", len(pindah_set), "| kata N1 disembunyikan:", sum(bool(w.get("pindah")) for w in kk[1]),
          "| kata dengan migrasi di N2:", sum("dari" in w for w in kk[2]))
    print("jumlah kanji aktif:", {f"N{n}": sum(not e.get("pindah") for e in kj[n]) for n in kj})


if __name__ == "__main__":
    main()
