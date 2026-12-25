#!/usr/bin/env python3
"""Terapkan contoh kalimat orisinal ke data/kosakata-<level>.json.

    pip install fugashi unidic-lite
    python tools/contoh_baru/terapkan.py n2 [--cek]

tools/contoh_baru/<level>/*.txt: posisi|contoh|arti_contoh  (posisi mulai dari 1)
Furigana otomatis; furigana manual 漢字[よみ] dipertahankan.
Hanya field contoh dan arti_contoh yang diubah.
"""
import glob
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from n3_contoh import furigana  # noqa: E402
from bacaan_n45 import koreksi  # noqa: E402

# Salah baca unidic khusus di kalimat-kalimat ini.
BACAAN = {
    "一家[いちか]": "一家[いっか]", "他[た]の": "他[ほか]の",
    "一日[ついたち]": "一日[いちにち]", "彼奴[きゃつ]": "彼奴[あいつ]", "所謂[しょい]": "所謂[いわゆる]",
    "諄[まこと]": "諄[くど]", "襁褓[おしめ]": "襁褓[むつ]", "何[なん]も": "何[なに]も", "何[なん]か": "何[なに]か",
    "何[なん]気[げ]": "何気[なにげ]", "雪道[せつどう]": "雪道[ゆきみち]", "山道[さんどう]": "山道[やまみち]",
    "日電[にちでん]車[しゃ]": "日[ひ]電車[でんしゃ]", "皆[かい]個性[こせい]": "皆[みな]個性[こせい]",
    "紙[し]の裏": "紙[かみ]の裏", "可燃[かねん]塵[じん]": "可燃塵[かねんごみ]",
    "資源[しげん]塵[じん]": "資源塵[しげんごみ]", "粗大[そだい]塵[じん]": "粗大塵[そだいごみ]",
}
# Bacaan yang tergantung konteks, per posisi.
BACAAN_POSISI = {
    1: [("町中[まちなか]", "町中[まちじゅう]")],
    18: [("一度[ひとたび]", "一度[いちど]")],
    53: [("三[さん]分間[ふんかん]", "三分間[さんぷんかん]")],
    169: [("十[じゅう]分[ふん]", "十分[じゅっぷん]")],
    349: [("辛[つら]", "辛[から]")],
    553: [("縁[えん]", "縁[ふち]")],
    746: [("抱[だ]い", "抱[いだ]い")],
    761: [("熟[じゅく]す", "熟[こな]す")],
    970: [("骨[ほね]", "骨[こつ]")],
    1158: [("十[じゅう]分[ふん]", "十分[じゅっぷん]")],
    1232: [("辛[つら]", "辛[から]")],
}
# "一度" dibaca いちど, kecuali kata targetnya ひとたび (posisi 203).
BUKAN_HITOTABI = 203
# 市場 = いちば kalau yang dimaksud pasar tradisional.
ICHIBA = (221, 421, 1116)


# Kata yang sengaja ditulis beda dari field "kata" (katakana, angka, campuran
# kana, konjugasi する/いけない), sudah diperiksa manual.
BEDA_TULIS = {
    "n5": {70, 71, *range(76, 80), *range(81, 96), 112, 125, 153, 158, 175, 177, 182, 186,
           219, 233, 236, 237, 346, 351, 436, 437, 438, *range(757, 768), 780},
    "n4": {618},
}


def polos(s):
    """Buang furigana dan spasi."""
    return re.sub(r"\[[^\]]*\]|[\s　]", "", s)


def akar(bentuk):
    """Potongan yang tetap ada setelah konjugasi."""
    b = re.sub(r"\[\d\]|[〈（(［\[].*?[）)］\]]|[〈]", "", bentuk)
    b = re.sub(r"(する|な|だ)$", "", b)
    if len(b) > 1 and b[-1] in "るうくすつむぶぐぬい":
        b = b[:-1]
    return b


def memuat(entri, kalimat):
    teks = polos(kalimat)
    bentuk = []
    for k in ("kata", "kana", "fr"):
        bentuk += re.split(r"[・／]", polos(entri.get(k, "")) if k == "fr" else entri.get(k, ""))
        bentuk.append(re.sub(r"［([ぁ-ゖ])］|\[([ぁ-ゖ])\]", r"\1\2", entri.get(k, "")))
    return any(akar(b) and akar(b) in teks for b in bentuk)


def baca(level, jumlah):
    isi, err = {}, []
    for f in sorted(glob.glob(os.path.join(HERE, level, "*.txt"))):
        for ln, s in enumerate(open(f, encoding="utf-8").read().splitlines(), 1):
            if not s.strip() or s.startswith("#"):
                continue
            c = s.strip().split("|")
            if len(c) != 3 or not (c[0].isdigit() and c[1] and c[2]):
                err.append(f"{os.path.basename(f)}:{ln} format salah")
            elif not 1 <= int(c[0]) <= jumlah or int(c[0]) in isi:
                err.append(f"{os.path.basename(f)}:{ln} posisi ganda/di luar rentang: {c[0]}")
            else:
                isi[int(c[0])] = c[1:]
    return isi, err


def main():
    level = sys.argv[1]
    path = os.path.join(ROOT, "data", f"kosakata-{level}.json")
    mentah = open(path, encoding="utf-8").read()
    data = json.loads(mentah)
    # pembanding "kalimat lama" = versi HEAD, supaya skrip bisa dijalankan ulang
    lama = json.loads(subprocess.check_output(["git", "-C", ROOT, "show", f"HEAD:data/kosakata-{level}.json"]))
    semua_lama = {polos(e.get("contoh", "")).rstrip("。") for e in lama}
    isi, err = baca(level, len(data))
    dipakai = set()
    for no, e in enumerate(data, 1):
        if no not in isi:
            err.append(f"{no} {e['kata']}: belum diisi")
            continue
        ct, ac = isi[no]
        if no not in BEDA_TULIS.get(level, ()) and not memuat(e, ct):
            err.append(f"{no} {e['kata']}: kata target tidak terlihat: {ct}")
        if re.search(r"[\[\]]", re.sub(r"[一-鿿々〆ヶ]+\[[ぁ-ゖー]+\]", "", ct)):
            err.append(f"{no}: furigana manual harus 漢字[ひらがな]: {ct}")
        if polos(ct).rstrip("。") in semua_lama:
            err.append(f"{no}: sama dengan kalimat lama")
        if polos(ct) in dipakai:
            err.append(f"{no}: kalimat ganda")
        dipakai.add(polos(ct))
        hasil = furigana(ct)
        for a, b in BACAAN.items():
            hasil = hasil.replace(a, b)
        if level != "n2":
            hasil = koreksi(level, no, hasil.replace("一度[ひとたび]", "一度[いちど]"))
        else:
            for a, b in BACAAN_POSISI.get(no, []):
                hasil = hasil.replace(a, b)
            if no != BUKAN_HITOTABI:
                hasil = hasil.replace("一度[ひとたび]", "一度[いちど]")
            if no in ICHIBA:
                hasil = hasil.replace("市場[しじょう]", "市場[いちば]")
        e["contoh"], e["arti_contoh"] = hasil, ac
    for x in err:
        print("x", x)
    print(f"{level}: {len(isi)}/{len(data)} terisi, {len(err)} masalah")
    if err:
        sys.exit(1)
    if "--cek" not in sys.argv:
        # tulis dengan gaya JSON yang sama seperti berkas asal
        rapat = "\n" not in mentah.strip()
        teks = json.dumps(data, ensure_ascii=False, separators=(",", ":") if rapat else None, indent=None if rapat else 1)
        with open(path, "w", encoding="utf-8") as f:
            f.write(teks + ("\n" if mentah.endswith("\n") else ""))
        print("ditulis:", path)


if __name__ == "__main__":
    main()
