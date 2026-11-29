"""Tabel bunpou JFT yang isinya dari catatan guru (docx BUNPOU/PERUBAHAN). Salah ketik di catatan sudah dibetulkan.
Hasil: tools/jft-src/tabel_catatan.json, dibaca tools/jft_bunpou_build.py."""
import json
def T(j, h, r, c=None):
    t = {"j": j, "h": h, "r": [[x.strip() for x in row.split('|')] for row in r.strip().split('\n')]}
    assert all(len(x) == len(h) for x in t["r"]), j
    if c: t["c"] = c
    return t
F = ["丁寧形[ていねいけい]（sopan）", "Cara ubah", "普通形[ふつうけい]（biasa）"]
fKK = T("動詞（KK）: 丁寧形 → 普通形", F, """
～ます | ます → bentuk kamus | 辞書形[じしょけい]
～ません | ません → ない | ない形[けい]
～ました | ました → た | た形[けい]
～ませんでした | ubah ke ない dulu, ない → なかった | ～なかった""")
fI = T("KSい: 丁寧形 → 普通形", F, """
さむいです | buang です | さむい
さむかったです | buang です | さむかった
さむくないです／さむくありません | buang です | さむくない
さむくなかったです／さむくありませんでした | buang です | さむくなかった""")
fNA = T("KSな: 丁寧形 → 普通形", F, """
きれいです | です → だ | きれいだ
きれいでした | でした → だった | きれいだった
きれいじゃないです／きれいじゃありません | じゃないです → じゃない | きれいじゃない
きれいじゃなかったです／きれいじゃありませんでした | じゃなかったです → じゃなかった | きれいじゃなかった""")
fKB = T("KB: 丁寧形 → 普通形", F, """
あめです | です → だ | あめだ
あめでした | でした → だった | あめだった
あめじゃないです／あめじゃありません | じゃないです → じゃない | あめじゃない
あめじゃなかったです／あめじゃありませんでした | じゃなかったです → じゃなかった | あめじゃなかった""")
fARU = T("あります（KK 1）dan います（KK 2）", ["丁寧形[ていねいけい]", "普通形[ふつうけい]"], """
あります | ある
ありません | ない
ありました | あった
ありませんでした | なかった
て形[けい] | あって
います | いる
いません | いない
いました | いた
いませんでした | いなかった
て形[けい] | いて""")
B = ["Kata", "Positif", "Positif lampau", "Negatif", "Negatif lampau"]
bKB = T("KB: sopan dan biasa（4 bentuk）", B, """
ひと（丁寧[ていねい]） | ひとです | ひとでした | ひとじゃないです／ひとじゃありません | ひとじゃなかったです／ひとじゃありませんでした
かばん（丁寧[ていねい]） | かばんです | かばんでした | かばんじゃないです | かばんじゃなかったです
ひと（普通[ふつう]） | ひとだ | ひとだった | ひとじゃない | ひとじゃなかった""")
bI = T("KSい: sopan dan biasa", B, """
あつい（丁寧[ていねい]） | あついです | あつかったです | あつくないです | あつくなかったです
あつい（普通[ふつう]） | あつい | あつかった | あつくない | あつくなかった""")
bNA = T("KSな: sopan dan biasa", B, """
きれい（丁寧[ていねい]） | きれいです | きれいでした | きれいじゃないです | きれいじゃなかったです
きれい（普通[ふつう]） | きれいだ | きれいだった | きれいじゃない | きれいじゃなかった""")
ndesu = T("普通形 ＋ んです", ["Jenis", "普通形[ふつうけい]", "＋んです"], """
KK kamus | たべる | たべるんです
KK ない | たべない | たべないんです
KK た | たべた | たべたんです
KK なかった | たべなかった | たべなかったんです
KSい | さむい | さむいんです
KSな | きれいだ | きれいなんです（だ → な）
KB | あめだ | あめなんです（だ → な）""", "んです tidak mengubah arti, hanya suasana: memastikan, menegaskan alasan, atau keadaan.")
souda = T("普通形 ＋ そうです（katanya）", ["Jenis", "Contoh", "＋そうです"], """
KK kamus | 結婚[けっこん]する | 結婚[けっこん]するそうです
KK ない | 結婚[けっこん]しない | 結婚[けっこん]しないそうです
KK た | 結婚[けっこん]した | 結婚[けっこん]したそうです
KSい | あつい | あついそうです
KSな ＋ だ | にぎやかだ | にぎやかだそうです
KB ＋ だ | 雨[あめ]だ | 雨[あめ]だそうです""")
durasi = T("Lama waktu（durasi）", ["", "Hari", "Minggu", "Bulan", "Tahun"], """
1 | いちにちかん（pengecualian） | いっしゅうかん | いっかげつ | いちねんかん
2 | ふつかかん | にしゅうかん | にかげつ | にねんかん
3 | みっかかん | さんしゅうかん | さんかげつ | さんねんかん
4 | よっかかん | よんしゅうかん | よんかげつ | よねんかん
5 | いつかかん | — | ごかげつ | ごねんかん
6 | むいかかん | — | ろっかげつ | ろくねんかん
7 | なのかかん | — | ななかげつ | ななねんかん
8 | ようかかん | — | はちかげつ | はちねんかん
9 | ここのかかん | — | きゅうかげつ | きゅうねんかん
10 | とおかかん | — | じゅっかげつ | じゅうねんかん
11 | じゅういちにちかん | — | じゅういっかげつ | じゅういちねんかん
12 | じゅうににちかん | — | じゅうにかげつ | じゅうにねんかん""", "Hari: seperti menghitung tanggal ＋ かん.")
sopan = T("Tingkat kesopanan menyuruh / minta tolong", ["Urutan", "Bentuk", "Dipakai ke"], """
1 | 命令形[めいれいけい]（しろ、たべろ） | kasar: teman dekat, anak kecil, atasan/senior ke bawahan
2 | ～て | kasar: lingkaran yang sama
3 | ～てください | sopan: senior ke junior, teman tidak terlalu dekat, orang tak dikenal
4 | ～てくれる？ | minta tolong
5 | ～てもらえますか | minta tolong
6 | ～てもらえませんか | minta tolong
7 | ～てくれますか | minta tolong
8 | ～てくれませんか | minta tolong
9 | ～てくださいませんか | lebih sopan: bos, atasan, orang tua tak dikenal, staf ke pelanggan
10 | ～ていただけませんか | paling sopan di daftar ini""", "Urutan nomor mengikuti catatan.")
docchi = T("どっち と どれ", ["Kata tanya", "Jumlah pilihan", "Pola"], """
どっち | 2 pilihan | N1とN2と、どっちが KS ですか
どれ | 3 atau lebih | N（のなかで）、どれが KS ですか""")
demo = T("Kata tanya ＋ でも（terserah）", ["Bentuk", "Arti"], """
なんでも | apa pun
どっちでも | yang mana pun
いつでも | kapan pun
だれでも | siapa pun
どこでも | di mana pun
どこにでも | ke mana pun
いくつでも | berapa pun""")
sambung = T("Kata sambung", ["Kata", "Arti", "Catatan"], """
そして | kemudian | bisa untuk semua
それで | oleh karena itu | hanya penghubung sebab-akibat
それに | selain itu | untuk sifat yang setara（biasanya KS）
それから | setelah itu | untuk kata kerja""")
pakai = T("Kata kerja memakai", ["Kata kerja", "Dipakai untuk"], """
着[き]ます | baju
はきます | sepatu, celana, kaus kaki（bagian kaki）
かぶります | topi / di kepala
かけます | kacamata, masker
はめます | cincin, sarung tangan
します | aksesori""")
AKM = ["Kata kerja", "Pola partikel", "Arah"]
yari = T("あげます・もらいます・くれます（benda）", AKM, """
あげます（KK 2） | pemberi は penerima に benda を | kita → orang lain, atau orang lain → orang lain
もらいます（KK 1） | penerima は pemberi に／から benda を | yang menerima jadi topik
くれます（KK 2） | pemberi が（は）（わたしに）benda を | orang lain → kita / orang dekat kita""", "Orang dekat: pacar, keluarga, sahabat, sepupu.")
yarite = T("～てあげます・～てもらいます・～てくれます（perbuatan）", AKM, """
～てあげます | pemberi は penerima に KK-て あげます | memberi bantuan
～てもらいます | penerima は pemberi に（から）KK-て もらいます | menerima bantuan
～てくれます | pemberi が（わたしに）KK-て くれます | orang lain membantu kita / orang dekat kita""")
tara = T("～たら（kalau）", ["Jenis", "Bentuk", "Negatif"], """
KK | KK-た ＋ ら | KK-なかったら
KB | KB ＋ だったら | KB ＋ じゃなかったら
KSな | KSな ＋ だったら | KSな ＋ じゃなかったら
KSい | KSい → かったら | KSい → くなかったら""")
tokoro = T("たところ と たばかり", ["Pola", "Rentang waktu", "Contoh"], """
KK-た ＋ ところです | barusan sekali（maksimal ±5 menit） | 食[た]べたところです
KK-た ＋ ばかりです | baru saja（±30 menit ke atas, tanpa batas selama masih terasa baru） | 日本[にほん]に来[き]たばかりです""")
kedo = T("が と けど", ["Kata", "Nuansa"], """
が | lebih formal, sering di tulisan
けど | informal, sering di percakapan""", "Keduanya bisa menempel ke 丁寧形 maupun 普通形.")
sambungf = T("Bentuk sebelum ので・のは・し", ["Jenis", "～ので", "～のは", "～し"], """
KK | 普通形（丁寧形 juga bisa）＋ので | 普通形＋のは | 普通形＋し
KSい | 普通形（丁寧形 juga bisa）＋ので | 普通形＋のは | 普通形＋し
KSな | ～なので（／ですので） | ～なのは | ～だし
KB | ～なので（／ですので） | ～なのは | ～だし""")
kanou = T("可能形[かのうけい] dihitung KK 2: bentuk biasanya", ["ます", "辞書形[じしょけい]", "た", "ない", "なかった"], """
できます | できる | できた | できない | できなかった
おりられます | おりられる | おりられた | おりられない | おりられなかった
およげます | およげる | およげた | およげない | およげなかった""", "Partikelnya が atau は, kurang tepat memakai を.")
ukemi = T("受身形[うけみけい]: bentuk turunannya", ["ます", "ています", "ている", "た", "ました"], """
食[た]べられます | 食[た]べられています | 食[た]べられている | 食[た]べられた | 食[た]べられました
のまれます | のまれています | のまれている | のまれた | のまれました
つけられます | つけられています | つけられている | つけられた | つけられました
つかわれます | つかわれています | つかわれている | つかわれた | つかわれました""")
rencana = T("Tingkat rencana", ["Pola", "Rasa", "Kira-kira terwujud"], """
KK-ます ＋ たい | baru angan-angan | 30%
意向形[いこうけい] ＋ と思[おも]います／思[おも]っています | bermaksud, belum konkret | 50–60%
KK kamus ＋ つもりです | rencana sudah disusun | 70–80%
KK kamus ＋ 予定[よてい]です | rencana sudah siap（tidak ada bentuk ない＋予定） | 90–95%""", "Persentase hanya gambaran.")
FULL = [fKK, fI, fNA, fKB, fARU]
PETA = {
 "ir0:103": [bKB], "ir0:108": [bKB], "ir0:126": [bI, bNA], "ir0:127": [bI, bNA],
 "ir0:165": [bI, bNA], "ir0:166": [bKB], "ir0:167": [bKB, bI, bNA],
 "ir1:101": FULL, "ir1:119": [fKK, fI, fNA, fKB], "ir1:102": [durasi], "ir1:123": [kedo], "ir1:139": [sopan],
 "ir1:147": [docchi], "ir1:149": [demo], "ir1:162": [sambung], "ir1:166": [ndesu], "ir1:167": [ndesu],
 "ir1:169": [pakai], "ir1:177": [yari], "ir1:178": [yari], "ir1:180": [yari], "ir1:179": [souda],
 "ir2:102": [tokoro], "ir2:108": [sambungf], "ir2:109": [sambungf], "ir2:112": [sambungf],
 "ir2:118": [kanou], "ir2:128": [tara], "ir2:129": [ukemi], "ir2:134": [ndesu], "ir2:174": [rencana],
 "ir2:176": [yarite], "ir2:177": [yarite], "ir2:178": [yarite],
}
json.dump(PETA, open('tools/jft-src/tabel_catatan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(PETA), 'pola bertabel')
