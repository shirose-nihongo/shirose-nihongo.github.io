#!/usr/bin/env python3
"""Gabungkan pola berdasar sama (こと, もの, ところ, に+kata kerja, ...) jadi satu kartu di data/bunpou-grup-<lv>.json.

Data bunpou tidak diubah. Anggota yang sudah punya "beda" di grup lama membawanya. Idempoten:
python3 tools/bunpou_grup_dasar.py && node tools/validate_bunpou_grup.mjs
"""
import json
import re

from pindah_kanji import LV, baca, tulis

# level: [(judul, ringkasan, "indeks indeks ...", {indeks: beda untuk yang belum punya})]
SPEC = {
5: [
("Bentuk て dan turunannya", "Semua memakai kata kerja/sifat bentuk て, lalu disambung untuk fungsi yang berbeda.", "90 106 107 108 33 43 57 61", {
 57: "てください: meminta orang lain melakukan sesuatu.", 61: "てから: urutan, setelah A selesai baru B."}),
("Bentuk ます (tanpa ます) + akhiran", "Buang ます, lalu tambahkan akhiran; arti ditentukan akhirannya.", "45 56 73 109 111 114", {
 45: "にいく: pergi dengan tujuan melakukan sesuatu.", 56: "たい: ingin melakukan.", 73: "すぎる: terlalu, berlebihan.",
 109: "ながら: melakukan dua hal bersamaan.", 111: "やすい: mudah dilakukan.", 114: "はじめる: mulai melakukan."}),
("に: tempat, perubahan, dan pilihan", "Partikel に sendiri dan gabungannya dengan なる / する.", "30 54 81", {
 30: "に: tempat keberadaan, waktu, atau tujuan.", 54: "になる・くなる: berubah sendiri menjadi.", 81: "にする: memutuskan atau memilih."}),
("Memberi dan menerima: あげる・くれる・もらう", "Arah pemberian menentukan kata kerja yang dipakai.", "101 102 103", {
 101: "あげる: saya atau orang lain memberi ke pihak luar.", 102: "くれる: orang lain memberi ke saya.", 103: "もらう: saya menerima dari orang lain."}),
("Menyebut contoh: と・や・など", "Cara mendaftar benda: lengkap atau hanya contoh.", "14 78 112", {
 112: "など: menegaskan bahwa masih ada yang lain."}),
("と・って: kutipan dan penyebutan", "と/って menandai isi ucapan atau nama.", "84 86 115", {
 115: "という: memperkenalkan nama atau sebutan."}),
("Perkiraan jumlah dan waktu: くらい・ごろ", "Keduanya \"sekitar\", dipakai untuk hal berbeda.", "58 113", {
 58: "くらい: perkiraan jumlah atau lamanya.", 113: "ごろ: perkiraan titik waktu (jam, bulan, tahun)."}),
("Bentuk た dan ない beserta turunannya", "Bentuk biasa lampau dan negatif, lalu pola yang memakainya.", "38 48 85 60 76", {
 60: "たことがある: pernah mengalami.", 76: "たり〜たりする: menyebut beberapa kegiatan sebagai contoh."}),
],
4: [
("こと: membendakan kalimat dan turunannya", "こと mengubah kegiatan menjadi hal, lalu dipakai untuk kemampuan dan keputusan.", "12 24 46 177 178", {
 12: "こと: menjadikan kalimat sebagai kata benda.", 177: "ことにする: keputusan sendiri.", 178: "ことになる: diputuskan oleh keadaan atau pihak lain."}),
("なくて・ない: kewajiban, izin, dan tanpa", "Semua berangkat dari bentuk negatif.", "0 1 83 165 10 170 171 84", {
 84: "なくてもいい: tidak harus (kebalikan kewajiban)."}),
("と + berkata / berpikir", "と menandai isi pikiran, ucapan, atau kabar.", "8 61 71 97 98 136 154", {
 8: "とおもう: pendapat atau perkiraan sendiri.", 61: "といってもいい: penilaian, boleh dikatakan demikian."}),
("て + kata kerja bantu: mencoba, selesai, persiapan, arah", "Bentuk て disambung kata kerja bantu yang memberi nuansa.", "13 85 50 76 73 42 51", {
 13: "てみる: mencoba dulu untuk tahu hasilnya.", 85: "てしまう・ちゃう: tuntas atau terlanjur (menyesal).", 50: "ていた: keadaan atau kebiasaan di masa lalu."}),
("て + perasaan: maaf, terima kasih, lega", "Bentuk て menyatakan sebab dari perasaan sesudahnya.", "20 54 115", {
 20: "てすみません: maaf (atau sungkan) atas perbuatan itu.", 54: "てよかった: lega karena hal itu terjadi."}),
("に: mengubah, menyadari, dan frekuensi", "Partikel に diikuti kata kerja atau menyatakan takaran.", "163 148 81 56", {
 81: "にきがつく: menyadari sesuatu.", 56: "に (frekuensi): berapa kali dalam suatu rentang waktu."}),
("だけ・しか: membatasi", "Menyatakan batas: hanya, atau tidak hanya.", "23 95 160 124", {
 124: "だけでなく: bukan hanya itu, ada tambahan."}),
],
3: [
("こと: nasihat, pengalaman, sebab, dan keputusan", "こと diikuti kata lain sehingga maknanya berbeda-beda.", "4 27 38 50 64 75 115 99 88 190", {
 27: "ことがある: kadang-kadang terjadi atau pernah.", 38: "ことはない: tidak perlu.", 50: "ことか: seruan \"betapa ...!\".",
 64: "ことから: sebab berdasarkan fakta.", 75: "ことに: komentar perasaan di awal kalimat.", 115: "ないことはない: bukan berarti tidak (mengakui sebagian)."}),
("もの・もん: sifat umum, kenangan, alasan", "もの menyatakan kewajaran, nostalgia, atau dalih.", "28 172 18", {
 18: "もの・もん: alasan bernada manja atau membela diri (lisan)."}),
("ばかり: melulu dan turunannya", "Semua memakai ばかり dengan sambungan berbeda.", "24 36 47 60", {}),
("ところ・どころ: titik keadaan", "Berasal dari ところ (tempat/saat).", "11 22 133 109", {
 11: "ところが: ternyata berlawanan dengan dugaan.", 22: "ところで: mengganti topik.", 133: "ところだった: hampir saja terjadi.", 109: "どころか: jangankan itu, malah sebaliknya."}),
("に + kata kerja: sasaran, dasar, dan lingkup", "に diikuti kata kerja yang membeku menjadi satu ungkapan.", "30 41 19 181 9 42 52 92 116 191", {
 9: "によると: sumber informasi.", 42: "に対して: sasaran sikap atau pembanding.", 52: "にとって: dari sudut pandang seseorang.",
 92: "において: tempat atau bidang (resmi).", 116: "にかけて: rentang sampai.", 191: "に当たる: setara atau bertepatan."}),
("という・といえば: menyebut dan mendefinisikan", "Berasal dari と言う (mengatakan).", "7 33 188 32 45 140 187 194", {
 32: "と言っても: mengoreksi kesan dari kata sebelumnya.", 45: "といえば: bicara soal itu, teringat hal lain.", 140: "というのは事実だ: menegaskan sebagai fakta.",
 187: "と言える: kesimpulan \"dapat dikatakan\".", 194: "という理由で: menyebut alasan."}),
("て + izin, pertama kali, ajakan mencoba", "Bentuk て disambung ungkapan berbeda.", "44 82 119", {
 44: "てもかまわない: tidak masalah.", 82: "て初めて: baru setelah itu.", 119: "てごらん: menyuruh mencoba (ke anak / akrab)."}),
("ず・ない: tanpa atau tak tertahankan", "Bentuk ず sebagai negatif.", "108 204 120", {
 120: "ずにはいられない: tidak tahan untuk tidak melakukan."}),
("よう: seolah-olah dan rasanya", "よう menyatakan kemiripan atau kesan.", "59 65", {
 59: "ような気がする: perasaan atau firasat pribadi.", 65: "まるで〜ようだ: perumpamaan."}),
("一方: di satu sisi dan makin", "一方 sebagai arah atau sisi.", "85 165 97", {97: "一方で: dua hal yang berjalan berdampingan atau berlawanan."}),
("しか〜ない: tidak ada selain", "しか selalu diikuti bentuk negatif.", "54 174", {
 54: "しかない: tidak ada pilihan lain.", 174: "だけしか〜ない: penekanan \"hanya itu saja\"."}),
("さえ: bahkan dan asalkan", "さえ menonjolkan satu hal.", "53 137 69", {69: "さえ〜ば: syarat minimal, asalkan."}),
("まま・っぱなし・きり: keadaan yang berlanjut", "Sesuatu dibiarkan atau tidak berubah.", "40 104 114", {114: "きり: sejak itu tidak pernah lagi."}),
("Begitu ... langsung", "Kejadian kedua menyusul segera.", "105 118", {105: "次第: segera setelah (rencana, resmi).", 118: "たとたん: tiba-tiba terjadi (di luar dugaan)."}),
],
2: [
("上・以上: karena, di atas, dan tambahan", "Semua berasal dari 上 (atas).", "0 21 1 39 44 22", {
 21: "上に: selain A, juga B (searah).", 22: "以上に: melebihi."}),
("こと: turunan", "こと dengan sambungan berbeda.", "9 26 46 106 233 29 223", {
 9: "ことになっている: aturan atau jadwal yang berlaku.", 26: "ことだから: menduga dari sifat orang itu.", 106: "に越したことはない: paling baik kalau bisa.",
 233: "ことだろう: seruan perasaan mendalam."}),
("もの: alasan, sifat umum, dan andaian", "もの memberi nada penegasan atau pembelaan.", "30 58 49 62 90 102 124", {
 49: "ものがある: ada kesan kuat.", 62: "というものだ: penilaian tegas.", 102: "ものなら: kalau (memang) bisa."}),
("わけ: bukan berarti dan tidak bisa tidak", "わけ (alasan/logika) dalam bentuk negatif.", "115 47", {}),
("ところ・どころ: turunan", "Berasal dari ところ (tempat/saat).", "64 67 91 234", {234: "それどころか: malah kebalikannya."}),
("に + kata kerja: hubungan dan rujukan", "に diikuti kata kerja yang membeku.", "104 109 121 128 135 156 145 162 199 216 217", {
 104: "にかかわる: menyangkut hal penting.", 109: "につき: alasan pada pengumuman resmi.", 121: "に反して: berlawanan dengan harapan.",
 128: "につけ: setiap kali, timbul perasaan.", 135: "に加えて: ditambah lagi.", 156: "にかけては: keunggulan dalam bidang.",
 216: "に先駆けて: mendahului yang lain.", 217: "に似合わず: tidak sesuai dengan kesannya."}),
("限り: batas", "限る / 限り menyatakan batas.", "122 219 72 239", {72: "に限って: justru pada saat atau orang itu.", 239: "に限り: khusus untuk."}),
("を + kata kerja", "を diikuti kata kerja yang membeku.", "38 111 127 129 194 197", {
 38: "を〜に任せる: menyerahkan urusan.", 111: "を込めて: dengan segenap perasaan.", 129: "を除いて: kecuali.",
 194: "を中心に: berpusat pada.", 197: "を巡って: perselisihan atau bahasan seputar."}),
("といった・といったら: menyebut", "Berasal dari と言う.", "55 232 228", {
 55: "といった: memberi contoh.", 232: "といったら: menekankan tingkat yang luar biasa.", 228: "と言っても過言ではない: tidak berlebihan."}),
("て + こそ・以来", "Bentuk て disambung penanda waktu atau penegas.", "36 133", {36: "てこそ: baru dengan itu bisa.", 133: "て以来: sejak itu terus."}),
("よう: ajakan dan cara", "よう sebagai cara atau kehendak.", "3 63 76", {
 3: "思うように: sesuai harapan.", 63: "ようではないか: ajakan tegas.", 76: "ようがない: tidak ada caranya."}),
],
1: [
("こと: turunan", "こと dengan sambungan berbeda.", "157 158 166 176", {
 166: "こと請け合いだ: dijamin.", 176: "に限ったことではない: bukan hanya pada itu."}),
("もの: penyesalan, anggapan, harapan", "もの memberi nada perasaan.", "28 60 92 97 90 170", {
 28: "ものを: menyayangkan yang tidak dilakukan.", 97: "ないものか: harapan agar bisa."}),
("ところ: turunan", "ところ sebagai saat atau batas.", "1 45 112", {
 1: "たところで: sekalipun dilakukan, percuma.", 45: "ところを: maaf atau terima kasih atas saat itu.", 112: "というところ: perkiraan paling jauh."}),
("に + kata kerja / sifat", "に diikuti ungkapan yang membeku.", "4 55 128 132 169 175", {
 4: "にあって: dalam situasi khusus.", 55: "にまつわる: berkaitan dengan (kisah).", 128: "に難くない: mudah dibayangkan.",
 132: "にひきかえ: kontras tajam.", 169: "に忍びない: tidak tega.", 175: "に恥じない: layak, tidak memalukan."}),
("を + kata kerja", "を diikuti kata kerja yang membeku.", "30 37 127 142 144", {
 30: "をおいてほかに〜ない: tidak ada selain.", 37: "を経て: melalui tahapan.", 127: "を禁じ得ない: tak kuasa menahan perasaan.",
 142: "を控えて: menjelang.", 144: "を前提に: dengan syarat dasar."}),
("て + kata kerja: tekad, kewajaran, sangat", "Bentuk て disambung ungkapan sastra.", "75 98 138 156 167", {
 75: "てやまない: terus-menerus (harapan tulus).", 98: "てみせる: tekad membuktikan.", 138: "てしかるべきだ: sudah sepantasnya.",
 156: "てかなわない: tidak tahan (keluhan).", 167: "てはばからない: tanpa sungkan."}),
("ず: tanpa dan pasti", "Bentuk ず (negatif klasik).", "139 140 78", {78: "ずとも: walau tidak."}),
("なり: sebatas dan sekadar", "なり menyatakan keadaan atau kadar.", "39 53 180", {
 39: "たなり・なり: tetap dalam keadaan.", 53: "なりに: sesuai kemampuan.", 180: "なりとも: setidaknya sedikit."}),
("でも・もない: sama sekali bukan", "Penyangkalan atau penegasan kuat.", "80 87 93", {
 80: "でもなんでもない: sama sekali bukan.", 87: "もなんともない: sama sekali tidak (terasa).", 93: "でなくてなんだろう: pasti itulah namanya."}),
("た + いい・拍子: setelah kejadian", "Bentuk た menyatakan kejadian yang memicu.", "113 178", {
 113: "たはいいが: sudah berhasil, tetapi muncul masalah.", 178: "た拍子に: pada momen itu tiba-tiba."}),
],
}

# Judul grup lama yang sebagian anggotanya sudah pindah ke kartu dasar.
JUDUL = {
    "Saran: ことだ・たらいい・に限る": "Saran: たらいい・に限る",
    "Sebab bernuansa: おかげで・せいで・ばかりに": "Sebab bernuansa: おかげで・せいで",
    "Bukan hanya: ばかりでなく・だけでなく・はもちろん": "Bukan hanya: だけでなく・はもちろん",
    "Sudut pandang: から見ると・からすると・という点から": "Sudut pandang: から見ると・からすると・という点から",
    "Tambahan: 上に・しかも・その上・さらに・おまけに": "Tambahan: しかも・その上・さらに・おまけに",
    "Tidak sempat: どころではない・てはいられない": "Tidak sempat: てはいられない",
    "Dari tampilan: からして・見るからに・ところを見ると": "Dari tampilan: からして・見るからに",
    "Meskipun: ものの・にもかかわらず・とも": "Meskipun: にもかかわらず・とも",
}


def gabung(grup, judul, ringkasan, anggota, beda):
    lama = {a["i"]: a.get("beda") for g in grup for a in g["anggota"]}
    baru = {"judul": judul, "ringkasan": ringkasan,
            "anggota": [{"i": i, "beda": beda.get(i) or lama.get(i)} for i in anggota]}
    assert all(a["beda"] for a in baru["anggota"]), (judul, [a["i"] for a in baru["anggota"] if not a["beda"]])
    out, taruh = [], False
    for g in grup:
        sisa = [a for a in g["anggota"] if a["i"] not in anggota]
        if len(sisa) < len(g["anggota"]) and not taruh:
            out.append(baru)
            taruh = True
        if sisa:
            out.append({**g, "anggota": sisa})
    return out


def main():
    for n in LV:
        nama = f"bunpou-grup-n{n}.json"
        grup = baca(nama)
        for judul, ringkasan, idx, beda in SPEC[n]:
            grup = gabung(grup, judul, ringkasan, [int(x) for x in idx.split()], beda)
        tulis(nama, [{**g, "judul": JUDUL.get(g["judul"], g["judul"])} for g in grup])


if __name__ == "__main__":
    main()
