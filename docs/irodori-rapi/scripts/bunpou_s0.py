# Bunpou Irodori 入門 — diaudit & dirapikan dari data/bunpou-ir0.json (73 pola) + tambahan.
import json, os
SRC = os.environ.get('IR0_SRC', os.path.join(os.path.dirname(__file__), '../../../data/bunpou-ir0.json'))
_old = json.load(open(SRC))

# Contoh tambahan (no lama -> [(jp, id), ...])
EXTRA = {
 101: [("A：ありがとう。B：どういたしまして。", "A: Makasih. B: Sama-sama."), ("お疲[つか]れさまでした。", "Terima kasih atas kerja kerasnya (saat pulang kerja).")],
 102: [("ゆっくり言[い]ってください。", "Tolong bicara pelan-pelan."), ("ここに名前[なまえ]を書[か]いてください。", "Tolong tulis nama di sini.")],
 103: [("私[わたし]はインドネシア人[じん]です。", "Saya orang Indonesia."), ("リンさんは介護士[かいごし]です。", "Lin seorang perawat lansia.")],
 104: [("A：どちらからですか。B：スラバヤから来[き]ました。", "A: Dari mana? B: Saya dari Surabaya.")],
 105: [("A：私[わたし]はジャカルタから来[き]ました。Bさんは？", "A: Saya dari Jakarta. Kalau B-san?")],
 106: [("A：インドネシアの方[かた]ですか。B：はい、そうです。", "A: Anda orang Indonesia? B: Ya, betul.")],
 107: [("A：私[わたし]は学生[がくせい]です。B：私[わたし]も学生[がくせい]です。", "A: Saya pelajar. B: Saya juga pelajar.")],
 108: [("A：ベトナム人[じん]ですか。B：いいえ、ベトナム人[じん]じゃないです。フィリピン人[じん]です。", "A: Orang Vietnam? B: Bukan, saya orang Filipina.")],
 109: [("姉[あね]と弟[おとうと]がいます。", "Saya punya kakak perempuan dan adik laki-laki.")],
 110: [("A：お仕事[しごと]は何[なん]ですか。B：エンジニアです。", "A: Pekerjaannya apa? B: Insinyur."), ("A：何歳[なんさい]ですか。B：25歳[にじゅうごさい]です。", "A: Umur berapa? B: 25 tahun.")],
 111: [("家族[かぞく]はバンドンに住[す]んでいます。", "Keluarga saya tinggal di Bandung.")],
 112: [("会社[かいしゃ]の友[とも]だちです。", "Ini teman kantor saya."), ("日本語[にほんご]の本[ほん]です。", "Ini buku bahasa Jepang.")],
 113: [("A：日本[にほん]の料理[りょうり]が好[す]きですか。B：はい、大好[だいす]きです。", "A: Suka masakan Jepang? B: Ya, suka banget.")],
 114: [("A：納豆[なっとう]、食[た]べますか。B：納豆[なっとう]は、ちょっと…。", "A: Mau makan natto? B: Natto agak... (halus menolak)")],
 115: [("A：お茶[ちゃ]、飲[の]む？B：うん、飲[の]む。", "A: Minum teh? B: Iya.")],
 116: [("毎晩[まいばん]、テレビを見[み]ます。", "Tiap malam saya menonton TV.")],
 117: [("お酒[さけ]は飲[の]みません。", "Saya tidak minum alkohol.")],
 118: [("コーヒーはあまり飲[の]みません。", "Saya jarang minum kopi.")],
 119: [("コーヒー、お願[ねが]いします。", "Kopi satu, ya.")],
 120: [("A：飲[の]み物[もの]は？B：オレンジジュースにします。", "A: Minumnya? B: Saya pilih jus jeruk.")],
 121: [("コーラ、一[ひと]つお願[ねが]いします。", "Cola satu, ya.")],
 122: [("すみません、Mサイズはありますか。", "Permisi, ada ukuran M?")],
 123: [("ここは私[わたし]の部屋[へや]です。", "Ini kamar saya.")],
 124: [("部屋[へや]にベッドとつくえがあります。", "Di kamar ada kasur dan meja.")],
 125: [("この近[ちか]くにコンビニはないです。", "Di dekat sini tidak ada minimarket.")],
 126: [("この町[まち]は静[しず]かです。", "Kota ini tenang.")],
 127: [("この部屋[へや]は広[ひろ]くないです。", "Kamar ini tidak luas."), ("ここは静[しず]かじゃないです。", "Di sini tidak tenang.")],
 128: [("休[やす]みの日[ひ]は、部屋[へや]でゲームをします。", "Saat libur, saya main game di kamar.")],
 129: [("A：リーダーはどこにいますか。B：倉庫[そうこ]にいます。", "A: Ketua ada di mana? B: Ada di gudang.")],
 130: [("すみません、田中[たなか]は今[いま]、いません。", "Maaf, Tanaka sedang tidak ada.")],
 131: [("A：トイレはどこにありますか。B：そこにあります。", "A: Toilet ada di mana? B: Ada di situ.")],
 132: [("ごみ箱[ばこ]は、つくえの下[した]にあります。", "Tempat sampah ada di bawah meja."), ("コンビニは駅[えき]の前[まえ]にあります。", "Minimarket ada di depan stasiun.")],
 133: [("毎晩[まいばん]、11時[じゅういちじ]ごろ寝[ね]ます。", "Tiap malam saya tidur sekitar jam 11.")],
 134: [("昼休[ひるやす]みは12時[じゅうにじ]から1時[いちじ]までです。", "Istirahat siang dari jam 12 sampai jam 1.")],
 135: [("A：いつがいいですか。B：土曜日[どようび]の午後[ごご]がいいです。", "A: Kapan enaknya? B: Sabtu siang.")],
 136: [("ちょっと待[ま]って。", "Tunggu sebentar. (akrab)"), ("これ、持[も]ってくれる？", "Bisa bawain ini? (akrab)")],
 137: [("A：会議[かいぎ]は2時[にじ]からです。B：2時[にじ]からですね。", "A: Rapat mulai jam 2. B: Mulai jam 2, ya.")],
 138: [("すみません、ペン、貸[か]してください。", "Maaf, tolong pinjamkan pulpen.")],
 139: [("A：好[す]きな食[た]べ物[もの]は何[なん]ですか。B：ラーメンです。", "A: Makanan favoritnya apa? B: Ramen.")],
 140: [("A：どんな映画[えいが]をよく見[み]ますか。B：アクション映画[えいが]です。", "A: Biasanya nonton film apa? B: Film aksi.")],
 141: [("この映画[えいが]は、あまりおもしろくないです。", "Film ini tidak begitu seru.")],
 142: [("朝[あさ]ご飯[はん]はたいてい食[た]べます。", "Sarapan biasanya saya makan."), ("お酒[さけ]はぜんぜん飲[の]みません。", "Saya sama sekali tidak minum alkohol.")],
 143: [("週末[しゅうまつ]は家族[かぞく]とうちで料理[りょうり]をします。", "Akhir pekan saya masak di rumah bersama keluarga.")],
 144: [("土曜日[どようび]に会社[かいしゃ]でパーティーがあります。", "Hari Sabtu ada pesta di kantor.")],
 145: [("明日[あした]、花火[はなび]大会[たいかい]に行[い]きます。", "Besok saya pergi ke festival kembang api.")],
 146: [("今度[こんど]、いっしょにご飯[はん]を食[た]べませんか。", "Lain kali mau makan bareng?")],
 147: [("A：いっしょに行[い]きませんか。B：いいですね。行[い]きましょう。", "A: Mau pergi bareng? B: Boleh. Ayo pergi.")],
 148: [("駅[えき]へ友[とも]だちを迎[むか]えに行[い]きます。", "Saya pergi ke stasiun untuk menjemput teman.")],
 149: [("すみません、この電車[でんしゃ]は大阪[おおさか]に行[い]きますか。", "Permisi, apakah kereta ini ke Osaka?")],
 150: [("すみません、ここは市役所[しやくしょ]ですか。", "Permisi, apakah ini balai kota?")],
 151: [("会社[かいしゃ]へは歩[ある]いて行[い]きます。", "Ke kantor saya jalan kaki.")],
 152: [("東京駅[とうきょうえき]で地下鉄[ちかてつ]に乗[の]り換[か]えます。", "Di Stasiun Tokyo pindah ke kereta bawah tanah.")],
 153: [("A：会社[かいしゃ]まで、どのぐらいかかりますか。B：30分[さんじゅっぷん]ぐらいかかります。", "A: Ke kantor makan waktu berapa lama? B: Sekitar 30 menit.")],
 154: [("駅[えき]から会社[かいしゃ]までバスで行[い]きます。", "Dari stasiun ke kantor saya naik bus.")],
 155: [("すみません、この近[ちか]くに病院[びょういん]はありますか。", "Permisi, di dekat sini ada rumah sakit?")],
 156: [("今[いま]、駅[えき]の改札[かいさつ]の前[まえ]にいます。", "Sekarang saya di depan gerbang tiket stasiun.")],
 157: [("大[おお]きい建物[たてもの]ですね。", "Gedungnya besar, ya.")],
 158: [("Tシャツがほしいんですが…。", "Saya ingin (beli) kaos...")],
 159: [("わあ、すてき！", "Wah, keren!")],
 160: [("A：それはいくらですか。B：1500円[せんごひゃくえん]です。", "A: Itu berapa? B: 1500 yen.")],
 161: [("あのかばんはいくらですか。", "Tas itu (yang di sana) berapa?")],
 162: [("A4[エーよん]の紙[かみ]と封筒[ふうとう]を10枚[じゅうまい]ずつください。", "Minta kertas A4 dan amplop masing-masing 10 lembar.")],
 163: [("昨日[きのう]はどこへも行[い]きませんでした。", "Kemarin saya tidak ke mana-mana.")],
 164: [("A：週末[しゅうまつ]、何[なに]をしましたか。B：何[なに]もしませんでした。", "A: Akhir pekan ngapain? B: Nggak ngapa-ngapain.")],
 165: [("お祭[まつ]りはにぎやかでした。", "Festivalnya ramai.")],
 166: [("昨日[きのう]は休[やす]みでした。", "Kemarin libur.")],
 167: [("昨日[きのう]は休[やす]みじゃなかったです。", "Kemarin bukan hari libur.")],
 168: [("A：何[なに]が食[た]べたいですか。B：すしが食[た]べたいです。", "A: Ingin makan apa? B: Ingin makan sushi.")],
 169: [("A：週末[しゅうまつ]、どこか行[い]きましたか。B：いいえ、どこも行[い]きませんでした。", "A: Akhir pekan pergi ke suatu tempat? B: Tidak, tidak ke mana-mana.")],
 170: [("温泉[おんせん]に入[はい]りたいです。あと、すしも食[た]べたいです。", "Saya ingin berendam di onsen. Satu lagi, ingin makan sushi juga.")],
 171: [("夏休[なつやす]みに北海道[ほっかいどう]へ行[い]きたいです。", "Liburan musim panas saya ingin ke Hokkaido.")],
 172: [("朝[あさ]ご飯[はん]を食[た]べました。それから、会社[かいしゃ]へ行[い]きました。", "Saya sarapan. Setelah itu berangkat ke kantor.")],
 173: [("その店[みせ]はおいしいです。それに、安[やす]いです。", "Toko itu enak. Selain itu, murah.")],
}

# Koreksi/penambahan pada pola lama (no -> field override)
PATCH = {
 132: dict(rumus=["KB ＋ の ＋ 上[うえ]・下[した]・中[なか]・前[まえ]・後[うし]ろ・横[よこ]・となり・右[みぎ]・左[ひだり] ＋ に あります／います"],
           note="Benda mati: あります. Orang/hewan: います."),
 136: dict(note="Pengecualian: 行[い]く → 行[い]って (bukan 行いて)."),
 118: dict(note="Lebih lengkap: lihat Bab 11 (いつも → ぜんぜん)."),
 154: dict(note="Ulasan Bab 9 (～から～まで) dipakai untuk tempat."),
 171: dict(penjelasan="へ menekankan arah, に menekankan tujuan. Dalam percakapan sehari-hari keduanya hampir sama: 広島へ行きます = 広島に行きます."),
 164: dict(note="Ingat: 何も／どこにも selalu dengan bentuk negatif."),
}

# Pola tambahan yang belum ada (bab, setelah_no, dict)
ADD = [
 (4, 110, dict(pola="【angka】歳[さい]です／何歳[なんさい]ですか", arti="Umur ... tahun / umur berapa?",
   penjelasan="Menyebut umur. Lebih sopan bertanya: おいくつですか. Perhatikan bacaan khusus: 1歳 いっさい, 8歳 はっさい, 10歳 じゅっさい, 20歳 はたち.",
   rumus=["angka ＋ 歳 ＋ です", "何歳ですか／おいくつですか"],
   contoh=[("A：何歳[なんさい]ですか。B：28歳[にじゅうはっさい]です。", "A: Umur berapa? B: 28 tahun."), ("妹[いもうと]は20歳[はたち]です。", "Adik perempuan saya 20 tahun.")])),
 (6, 120, dict(pola="N で（お願[ねが]いします）", arti="(Pilih) ... saja / dengan ...",
   penjelasan="Menyebut cara/pilihan saat memesan: makan di tempat atau dibawa pulang, ukuran, dll.",
   rumus=["KB ＋ で ＋ お願いします"],
   contoh=[("A：こちらでお召[め]し上[あ]がりですか。B：テイクアウトでお願[ねが]いします。", "A: Makan di sini? B: Dibawa pulang saja."), ("ここで食[た]べます。", "Saya makan di sini.")])),
 (8, 132, dict(pola="～よ／～ね", arti="... loh / ..., ya",
   penjelasan="よ = memberi tahu informasi yang belum diketahui lawan bicara. ね = berbagi rasa/memastikan hal yang sama-sama diketahui.",
   rumus=["kalimat ＋ よ（memberi info）", "kalimat ＋ ね（berbagi/konfirmasi）"],
   contoh=[("A：リンさんは？B：会議室[かいぎしつ]にいるよ。", "A: Lin mana? B: Ada di ruang rapat, loh."), ("いませんね。", "Nggak ada, ya.")])),
 (9, 133, dict(pola="今[いま]、何時[なんじ]ですか／～時[じ]～分[ふん]です", arti="Jam berapa sekarang? / Jam ... lewat ... menit",
   penjelasan="Menyebut jam. Perhatikan bacaan: 4時 よじ, 7時 しちじ, 9時 くじ. Menit: 1分 いっぷん, 3分 さんぷん, 10分 じゅっぷん. 半 = setengah (lewat 30 menit).",
   rumus=["angka ＋ 時 ＋ angka ＋ 分 ＋ です", "～時半 = ... lewat 30 menit"],
   contoh=[("A：今[いま]、何時[なんじ]ですか。B：9時[くじ]15分[じゅうごふん]です。", "A: Jam berapa sekarang? B: Jam 9 lewat 15."), ("4時半[よじはん]に終[お]わります。", "Selesai jam setengah 5.")])),
 (13, 151, dict(pola="どうやって 行[い]きますか", arti="Naik apa / bagaimana cara ke ...?",
   penjelasan="Menanyakan cara/rute ke suatu tempat. Dijawab dengan kendaraan で atau 歩いて.",
   rumus=["(tempat まで／へ) ＋ どうやって ＋ 行きますか"],
   contoh=[("A：会社[かいしゃ]まで、どうやって行[い]きますか。B：バスで行[い]きます。", "A: Ke kantor naik apa? B: Naik bus."), ("駅[えき]までどうやって行[い]きますか。", "Ke stasiun lewat mana/naik apa?")])),
 (14, 155, dict(pola="N は どこですか", arti="N di mana?",
   penjelasan="Menanyakan letak tempat/fasilitas. Bentuk lebih sopan: どちらですか.",
   rumus=["KB ＋ は ＋ どこですか／どちらですか"],
   contoh=[("すみません、トイレはどこですか。", "Permisi, toilet di mana?"), ("A：駅[えき]はどこですか。B：あそこです。", "A: Stasiun di mana? B: Di sana.")])),
 (17, 163, dict(pola="N は どうでしたか", arti="Bagaimana (kesan) ...?",
   penjelasan="Menanyakan kesan tentang hal yang sudah lewat. Dijawab dengan kata sifat bentuk lampau.",
   rumus=["KB ＋ は ＋ どうでしたか"],
   contoh=[("A：旅行[りょこう]はどうでしたか。B：とても楽[たの]しかったです。", "A: Liburannya bagaimana? B: Seru sekali."), ("A：お祭[まつ]りはどうでしたか。B：にぎやかでした。", "A: Festivalnya bagaimana? B: Ramai.")])),
]

S0 = []
for e in _old:
    d = dict(bab=e['bab'], pola=e['pola'], arti=e['arti'], penjelasan=e.get('penjelasan', ''), rumus=list(e.get('rumus', [])),
             contoh=[(e['contoh'], e['arti_contoh'])] + EXTRA.get(e['no'], []), note=e.get('note', ''), tabel=e.get('tabel'))
    for k, v in PATCH.get(e['no'], {}).items():
        d[k] = (d[k] + ' ' + v).strip() if k == 'note' and d[k] else v
    # bersihkan "例:" dari rumus (contoh sudah dipisah)
    d['rumus'] = [r for r in d['rumus'] if not r.startswith('例')]
    S0.append(d); d['_no'] = e['no']
    for bab, after, add in ADD:
        if after == e['no']:
            add = dict(add); add.update(bab=bab, note=add.get('note', ''), tabel=None, _no=None); S0.append(add)
