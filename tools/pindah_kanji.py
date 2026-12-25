#!/usr/bin/env python3
"""Satu kanji / kata kanji / kosakata hanya tampil di satu level (termudah), tanpa menggeser posisi (progres siswa berbasis posisi).

Entri tidak pernah dihapus/diurutkan ulang: yang tidak dipakai diberi "pindah":"nX" (disembunyikan aplikasi), salinan baru
ditambahkan di AKHIR data level tujuan. "dari"/"dw" = [[level, kunci SRS / nomor latihan tulis]] untuk migrasi progres.
Materi yang belum terjadwal ditambahkan ke data/silabus (hari paling akhir). Idempoten: python3 tools/pindah_kanji.py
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


LV = (5, 4, 3, 2, 1)   # urut dari yang termudah

# Kanji yang sering keluar di level lebih rendah (hitungan per paket, tanpa teks sampul/instruksi/kunci Mandarin).
# N5: >=7 dari 8 paket; N4/N3: >=70% paket.
TURUN = {5: "会少店私駅作使同安持新曜物社言買近週", 4: "願達和最記予要緒授", 3: "的張村査希可減結絡案練驚"}

# Entri kana dan entri berkanji yang sebenarnya satu kata: (tulisan kana, tulisan kanji).
SAMA_KANA = dict(x.split("/") for x in (
    "よく/良く かっこいい/格好いい とる/取る けっこう/結構 とても/迚も ぜひ/是非 まず/先ず あげる/上げる たいてい/大抵 "
    "あさって/明後日 もし/若し まだ/未だ また/亦 だんだん/段々 おじ/叔父 おば/叔母 まじめ/真面目 えらい/偉い まとめる/纏める "
    "ふた/蓋 けんかする/喧嘩する くちびる/唇 ふつう/普通 たまに/偶に とうとう/到頭 うなる/唸る あふれる/溢れる はげる/禿げる "
    "のろのろ/鈍々 いずれ/何れ ふくらむ/脹らむ").split())

# Arti gabungan untuk kata yang sama tetapi artinya dulu terpencar di beberapa entri.
GABUNG = dict(x.split("=") for x in """日光=sinar matahari; Nikko (nama kota wisata)
送る=mengirim; mengantar; mengiringi
掛かる=memakan (waktu/biaya); tergantung; terpasang
只今=saya pulang; saat ini, kini
差す=membuka/memakai (payung); menyorot, menyinari; memasukkan, menusukkan
通る=lewat, melintas; melalui; diteruskan; diterima, lulus
注意する=berhati-hati; memperhatikan; menegur, memperingatkan
危険=bahaya; berbahaya, berisiko
破る=merobek; melanggar; menghancurkan, membobol
切れる=putus; habis; kedaluwarsa; terputus (hubungan); tergores
流し=bak cuci piring (sink); aliran air
書き取る=mencatat (apa yang didengar); menyalin
諄い=bertele-tele, membosankan; berlebihan (soal rasa)
凭れる=bersandar; terasa berat di perut
年代=dekade; periode, zaman, era
処分=pembuangan; penanganan; hukuman (disiplin)
草臥れる=lelah, capek; usang, aus
こつこつ=dengan tekun sedikit demi sedikit; bunyi langkah atau ketukan
複数=lebih dari satu; bentuk jamak
ぐうぐう=bunyi mendengkur; bunyi perut keroncongan
唸る=menggeram; mengerang (karena sakit atau kesulitan)
大した=hebat, luar biasa; (dengan bentuk negatif) tidak seberapa
詰まる=tersumbat; penuh terisi; terjebak
義理=kewajiban moral terhadap orang lain; hubungan ipar atau mertua
行き違い=salah paham; selisih jalan
始末=pengurusan, penyelesaian; keadaan (biasanya buruk)
練る=menguleni; mengolah; menyusun (rencana) dengan matang
ブレイク=istirahat; mendadak sukses atau populer
投げ出す=melemparkan; menyerah, meninggalkan (tugas)
堪能=mahir, terampil; menikmati sepenuhnya, puas
打ち込む=memukul masuk; mencurahkan diri pada; memasukkan (data)
仰ぐ=menengadah; mengagumi; mengandalkan, meminta (petunjuk)
踏み切る=memutuskan untuk melangkah; bertolak (saat melompat)
突っ張る=menegang, kaku; bersikap keras kepala
凌ぐ=melampaui, mengungguli; bertahan dari, menahan
惜しむ=menyayangkan; merasa sayang; menghargai
晒す=memaparkan (pada cuaca atau sinar matahari); membongkar
意地=keras kepala, keteguhan hati; kemauan
淀む=tergenang; terhenti, buntu
遂げる=mencapai, menyelesaikan; melakukan
寝かす=menidurkan; membaringkan; mendiamkan (agar matang)
不味い=tidak enak; buruk, gawat (keadaan)
弾く=memantulkan; menolak; memetik
摘む=memetik, mengambil dengan ujung jari; mencapit
ずるずる=berlarut-larut; bunyi menyeruput atau benda terseret
ぴりぴり=rasa pedas atau perih; suasana tegang""".split("\n"))


def norm(s):
    s = re.split(r"[／/]", re.sub(r"\[[^\]]*\]|［[^］]*］|（[^）]*）|\([^)]*\)", "", s or ""))[0]
    return s.replace("〜", "～").replace(" ", "").strip()


def kunci_kosakata(e):
    kata, kana = norm(e["kata"]), norm(e["kana"])
    if kata.endswith("な") or "KSな" in e.get("pos", []):   # 駄目だ: まじめ / まじめな satu kata
        kata, kana = kata.removesuffix("な"), kana.removesuffix("な")
    if kata == kana and kata in SAMA_KANA:
        kata = SAMA_KANA[kata]
    return kata, kana


def tambah_dari(tujuan, field, baru):
    lama = tujuan.get(field, [])
    lama += [x for x in baru if x not in lama]
    if lama:
        tujuan[field] = lama


def sembunyikan_kanji(kj):
    """Turunkan kanji di TURUN, lalu sisakan satu entri per kanji di level termudah. Balik {kanji: (asal.., tujuan)}."""
    tampil = {}
    for n in LV:
        for e in kj[n]:
            if not e.get("pindah"):
                tampil.setdefault(e["k"], []).append((n, e))
    pindah = {}
    for k, rows in tampil.items():
        tujuan = max([rows[0][0]] + [lv for lv, chars in TURUN.items() if k in chars])
        if tujuan != rows[0][0]:
            no = len(kj[tujuan]) + 1
            kj[tujuan].append({**rows[0][1], "n": no, "no": no})
            sisa = rows
        else:
            sisa = rows[1:]
        for lv, e in sisa:
            e["pindah"] = f"n{tujuan}"
            pindah.setdefault(k, {})[lv] = tujuan
    return pindah


def kata_kanji(kj, kk, kosa, pindah):
    """Kata ikut pindah bersama kanjinya, lalu satu entri per (kata, bacaan)."""
    level = {e["k"]: n for n in reversed(LV) for e in kj[n] if not e.get("pindah")}
    for n in LV:
        for w in kk[n]:
            for f in ("dari", "dw"):   # format lama (N1->N2): satu nilai
                if f in w and not isinstance(w[f], list):
                    w[f] = [["n1", w[f]]]
    nomor = lambda w: w["pno"] if w.get("satuan") else 300000 + w["no"]

    def serap(tujuan, lv, w):
        tambah_dari(tujuan, "dari", [[f"n{lv}", w["skey"]]] + w.get("dari", []))
        tambah_dari(tujuan, "dw", [[f"n{lv}", nomor(w)]] + w.get("dw", []))

    def ada(t, w):
        return next((y for y in kk[t] if not y.get("pindah") and (y["k"], y["kana"]) == (w["k"], w["kana"])), None)

    for lv in reversed(LV):   # dari yang tersulit: pindahan bisa berantai
        for w in list(kk[lv]):
            if w.get("pindah"):
                continue
            gerak = [pindah[c][lv] for c in w["k"] if lv in pindah.get(c, {})]
            if not gerak:
                continue
            t = min(gerak)
            if any(level.get(c, 9) < t for c in w["k"]):   # masih ada kanji yang lebih sulit dari tujuan
                continue
            w["pindah"] = f"n{t}"
            tujuan = ada(t, w)
            if not tujuan:
                no = len(kk[t]) + 1
                tujuan = {x: y for x, y in w.items() if x not in ("pindah", "dari", "dw")}
                tujuan.update(n=no, no=no)
                if w.get("satuan"):
                    tujuan["pno"] = next(e["no"] for e in kj[t] if e["k"] == w["k"])
                else:
                    nk = next((i + 1 for i, e in enumerate(kosa[t]) if bersih(e["kata"]) == w["k"]), None)
                    tujuan["skey"] = f"k:{nk}" if nk else f"kv:{w['k']}"
                kk[t].append(tujuan)
            serap(tujuan, lv, w)
    utama = {}
    for n in LV:
        for w in kk[n]:
            if w.get("pindah"):
                continue
            u = utama.setdefault((w["k"], w["kana"]), w)
            if u is not w:
                w["pindah"] = "?"
    # Semua yang tersembunyi (termasuk pindahan putaran lama): pasang jalur progres ke entri tampilnya.
    level_dari = {id(y): n for n in LV for y in kk[n]}
    for n in LV:
        for w in kk[n]:
            if not w.get("pindah"):
                continue
            u = utama.get((w["k"], w["kana"])) or next(y for (k, _), y in utama.items() if k == w["k"])
            w["pindah"] = f"n{level_dari[id(u)]}"
            serap(u, n, w)


def kosakata_tunggal(kosa):
    utama = {}
    for n in LV:
        for i, e in enumerate(kosa[n]):
            if e.get("pindah"):
                continue
            k = kunci_kosakata(e)
            lv, u = utama.setdefault(k, (n, e))
            if u is e:
                continue
            e["pindah"] = f"n{lv}"
            tambah_dari(u, "dari", [[f"n{n}", f"k:{e.get('no', i + 1)}"]] + e.get("dari", []))
            if k[0] in GABUNG:
                u["arti"] = GABUNG[k[0]]


def silabus(n, kosa, kk, bunpou):
    """Jadwal lama tidak diubah (hari yang sudah dilalui tidak bergeser); materi baru masuk `tambahan` (hari paling akhir)."""
    s = baca(f"silabus/n{n}.json")
    lama = {i for h in s["hari"] if h["jenis"] == "belajar" for ids in h["materi"].values() for i in ids}
    tambahan = s.get("tambahan") or {"kosakata": [], "kanji": [], "bunpo": []}
    lama |= {i for ids in tambahan.values() for i in ids}
    for kat, nama, data in (("kosakata", "kosakata", kosa[n]), ("kanji", "kanji-kata", kk[n]), ("bunpo", "bunpou", bunpou)):
        tampil = [f"{nama}-n{n}#{i}" for i, e in enumerate(data) if not e.get("pindah")]
        tambahan[kat] += [i for i in tampil if i not in lama]
        s["total"][kat] = len(tampil)
    s["tambahan"] = tambahan
    tulis(f"silabus/n{n}.json", s)


def main():
    kj = {n: baca(f"kanji-n{n}.json") for n in LV}
    kk = {n: baca(f"kanji-kata-n{n}.json") for n in LV}
    kosa = {n: baca(f"kosakata-n{n}.json") for n in LV}
    ada = {e["k"] for d in kj.values() for e in d}
    for lv, rows in BARU.items():
        for k, on, kun, a, st, kata, j, arti_j in rows:
            if k in ada:
                continue
            no = len(kj[lv]) + 1
            kj[lv].append({"n": no, "no": no, "k": k, "on": on, "kun": kun, "a": a, "st": st,
                           "c": [{"k": w, "r": r, "a": x} for w, r, x in kata], "kal": [{"j": j, "a": arti_j}]})
            for w, r, x in kata:
                if not any(y["k"] == w for d in kk.values() for y in d):
                    nk = next((i + 1 for i, e in enumerate(kosa[lv]) if bersih(e["kata"]) == w), None)
                    nw = len(kk[lv]) + 1
                    kk[lv].append({"n": nw, "no": nw, "k": w, "kata": w, "kana": r, "a": x, "skey": f"k:{nk}" if nk else f"kv:{w}",
                                   "kt": 1, "on": "", "kun": "", "c": [], "komponen": [], "kal": [{"j": j, "a": arti_j}]})

    # Putaran sebelumnya: kanji N1 yang sering keluar di N2.
    frek = {r["kanji"]: r["paket"] for r in json.loads((D.parent / "docs/jlpt-frekuensi/n2.json").read_text(encoding="utf-8"))["kanji"]}
    bawah = {e["k"] for lv in (2, 3, 4, 5) for e in kj[lv]}
    awal = [e for e in kj[1] if not e.get("pindah") and frek.get(e["k"], 0) >= AMBANG and e["k"] not in bawah]
    pindah = {}
    for e in awal:
        e["pindah"] = "n2"
        no = len(kj[2]) + 1
        kj[2].append({**{x: y for x, y in e.items() if x != "pindah"}, "n": no, "no": no})
    for n in LV:
        for e in kj[n]:
            if e.get("pindah"):
                pindah.setdefault(e["k"], {})[n] = int(e["pindah"][1])
    for k, v in sembunyikan_kanji(kj).items():
        pindah.setdefault(k, {}).update(v)

    kosakata_tunggal(kosa)
    kata_kanji(kj, kk, kosa, pindah)

    for n in LV:
        tulis(f"kanji-n{n}.json", kj[n])
        tulis(f"kanji-kata-n{n}.json", kk[n])
        tulis(f"kosakata-n{n}.json", kosa[n])
        silabus(n, kosa, kk, baca(f"bunpou-n{n}.json"))
    for nama, d in (("kosakata", kosa), ("kanji", kj), ("kanji-kata", kk)):
        print(nama, "tampil:", {f"N{n}": sum(not e.get("pindah") for e in d[n]) for n in d})


if __name__ == "__main__":
    main()
