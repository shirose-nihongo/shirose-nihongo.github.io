#!/usr/bin/env python3
"""Satu kanji / kata kanji / pola bunpou hanya tampil di satu level (termudah; kosakata boleh dobel; kosakata di luar N5 dipindah lewat PINDAH_KOSAKATA), tanpa menggeser posisi (progres siswa berbasis posisi).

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

# Pola bunpou yang benar-benar sama: {level disembunyikan: pola}. Daftar manual, sebab homonim beda fungsi
# (と, という n1, まま n1, さ, のに ...) bukan dobel. Yang dipertahankan = pola sama di level termudah.
BUNPOU_DOBEL = {
    4: ["がほしい", "ごろ", "そう", "など", "なら", "ながら", "はじめる", "やすい", "のなかで"],
    3: ["ことにする", "ことになる", "そうだ（伝聞）", "ため（に）", "ばよかった", "まま", "だけでなく～も", "という", "あまり～ない", "ずっと"],
    2: ["ところだった②"],
}
# Pola yang tulisannya berbeda di level yang dipertahankan.
BUNPOU_SAMA = {"だけでなく～も": "だけでなく", "ところだった②": "ところだった", "ずっと": "ずっと①"}

# Kosakata N5 yang di luar cakupan N5 (daftar manual, tulisan persis field "kata"): {level tujuan: kata}.
PINDAH_KOSAKATA = {
    4: """檸檬 鋤焼き 刺身 牛丼 パスタ 見学する 残業する 出張する 役に立つ 看護師・看護師さん お巡りさん 駅員/駅員さん 運転手/運転手さん 電子辞書 スピーチ 電池 素敵 デザイン ジーンズ サングラス 指輪 案内する ロビー ホームステイ 注文する 喉が渇く 生け花 柔道 花火 紅葉[×こうよう] で御座います お探しですか 畏まりました 各駅 ～番線 何番線 乗り場 時刻表 説明する 市役所 お世話になる 故障する 修理する インフルエンザ 調子 心配する ダイエット 留学する 研究する 研究者 経済 茶道 ソフト 物価 独身 家賃[1]""",
    3: """台湾 捏巴爾 比律賓 越南 馬来西亜 ミャンマー 土耳其 濠太剌利 新西蘭 加奈陀 墨西哥 伯剌西爾 露西亜 伊太利 西班牙 埃及 ケニア 上野 浅草 新宿 秋葉原 渋谷 銀座 羽田 横浜 鎌倉 北海道 札幌 仙台 日光 金沢 名古屋 神戸 広島 福岡 長崎 沖縄 ニョクマム ナンプラー 定食 シャープペンシル パンチ ホッチキス セロテープ 介護士/介護士さん ユーモア ジャズ ポップス ロック コーナー カタログ 現金 下ろす 暗証番号 確認する 年賀状 航空便 船便 転勤 製品 健康保険証 祈り 地球 指先 痛み 隠れる 年を取る 成田""",
}
# Di luar N5: (asal, tujuan, kata). Janggal untuk kelas bawah.
PINDAH_LAIN = [(3, 1, "乳首"), (5, 1, "乳首")]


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


def cakup_kanji(kj, kk, kosa):
    """Tiap kanji tampil punya minimal satu entri di levelnya: kata dari kosakata level itu, atau hurufnya sendiri."""
    level = {e["k"]: n for n in LV for e in kj[n] if not e.get("pindah")}
    info = {e["k"]: {x: e.get(x, "") for x in ("on", "kun", "a")} for n in LV for e in kj[n] if not e.get("pindah")}
    ada = {(w["k"], w["kana"]) for n in LV for w in kk[n]}
    kata = {w["k"] for n in LV for w in kk[n]}
    for n in LV:
        tercakup = {c for w in kk[n] if not w.get("pindah") for c in w["k"]}
        for h in kj[n]:
            if h.get("pindah") or h["k"] in tercakup:
                continue
            calon = next(((i, e) for i, e in enumerate(kosa[n]) if not e.get("pindah") and h["k"] in e["kata"]
                          and re.fullmatch(r"[ぁ-ヿ一-鿿々]+", e["kata"]) and e["kata"] not in kata
                          and (e["kata"], e["kana"]) not in ada and all(level.get(c, 0) >= n for c in e["kata"] if c in level)), None)
            no = len(kk[n]) + 1
            w = {"n": no, "no": no, "kt": 1, "on": "", "kun": "", "c": [], "komponen": [], "kal": h.get("kal", [])[:2]}
            if calon:
                i, e = calon
                w.update(k=e["kata"], kata=e["kata"], kana=e["kana"], a=e["arti"], skey=f"k:{e.get('no', i + 1)}",
                         komponen=[{"k": c, **info[c]} for c in dict.fromkeys(e["kata"]) if c in info],
                         kal=[{"j": e["contoh"], "a": e.get("arti_contoh", "")}] if e.get("contoh") else w["kal"])
            else:
                w.update(k=h["k"], kana="", a=h.get("a", ""), skey="kj:" + h["k"], satuan=1, pno=h["no"],
                         on=h.get("on", ""), kun=h.get("kun", ""), st=h.get("st", 0))
            kk[n].append(w)
            kata.add(w["k"])
            tercakup |= set(w["k"])


def pindah_kosakata(kosa):
    """Sembunyikan di level asal; pakai entri (tulisan, bacaan) yang sudah ada di level tujuan atau tambah salinan di akhir."""
    daftar = [(5, t, kata) for t, kata_t in PINDAH_KOSAKATA.items() for kata in kata_t.split()] + PINDAH_LAIN
    for asal, t, kata in daftar:   # "asli" = tulisan sebelum tools/rapikan_kosakata.py
        i, e = next((i, e) for i, e in enumerate(kosa[asal]) if e.get("asli", e["kata"]) == kata)
        kunci = (bersih(e["kata"]), e["kana"])
        u = next((u for u in kosa[t] if not u.get("pindah") and (bersih(u["kata"]), u["kana"]) == kunci), None)
        if not u:
            u = {x: y for x, y in e.items() if x not in ("pindah", "dari", "no")}
            if any("no" in x for x in kosa[t]):   # "no" eksplisit (= kunci SRS) tidak selalu urut: jangan bentrok
                u["no"] = max(x.get("no", j + 1) for j, x in enumerate(kosa[t])) + 1
            kosa[t].append(u)
        e["pindah"] = f"n{t}"
        tambah_dari(u, "dari", [[f"n{asal}", f"k:{e.get('no', i + 1)}"]])
    # Entri N5 yang persis kembar (kata, bacaan, arti): sisakan yang pertama, progres yang kedua disalin ke sana.
    pertama = {}
    for i, e in enumerate(kosa[5]):
        u = pertama.setdefault((bersih(e["kata"]).split("[")[0], e["kana"], e["arti"]), e)
        if u is not e:
            e["pindah"] = "n5"
            tambah_dari(u, "dari", [["n5", f"k:{e.get('no', i + 1)}"]])


def norm_pola(s):
    return bersih(s).replace("〜", "～").replace(" ", "").removeprefix("～")


def bunpou_tunggal(bp):
    for n, daftar in BUNPOU_DOBEL.items():
        for pola in daftar:
            i, e = next((i, e) for i, e in enumerate(bp[n]) if norm_pola(e["pola"]) == pola)
            tujuan = BUNPOU_SAMA.get(pola, pola)
            lv, j, u = next((t, j, u) for t in LV if t > n for j, u in enumerate(bp[t]) if norm_pola(u["pola"]) == tujuan)
            e["pindah"] = f"n{lv}"
            u["skey"] = f"b:n{lv}:{u.get('no', j + 1)}"   # kunci SRS kartu tujuan (js/kanji-pindah.js)
            tambah_dari(u, "dari", [[f"n{n}", f"b:n{n}:{e.get('no', i + 1)}"]])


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

    bp = {n: baca(f"bunpou-n{n}.json") for n in LV}
    bunpou_tunggal(bp)
    pindah_kosakata(kosa)
    kata_kanji(kj, kk, kosa, pindah)
    cakup_kanji(kj, kk, kosa)

    for n in LV:
        tulis(f"kanji-n{n}.json", kj[n])
        tulis(f"kanji-kata-n{n}.json", kk[n])
        tulis(f"kosakata-n{n}.json", kosa[n])
        tulis(f"bunpou-n{n}.json", bp[n])
        silabus(n, kosa, kk, bp[n])
    for nama, d in (("kosakata", kosa), ("kanji", kj), ("kanji-kata", kk), ("bunpou", bp)):
        print(nama, "tampil:", {f"N{n}": sum(not e.get("pindah") for e in d[n]) for n in d})


if __name__ == "__main__":
    main()
