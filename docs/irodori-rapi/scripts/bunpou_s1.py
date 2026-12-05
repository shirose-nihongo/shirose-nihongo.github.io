# Bunpou Irodori 初級1 — dirapikan dari catatan pemilik (BUNPOU_SHOKYUU_1).
# P(bab, pola, arti, penjelasan, rumus, contoh[(jp, id)], note="", tabel=None)
S1 = []
def P(bab, pola, arti, penjelasan, rumus, contoh, note="", tabel=None):
    S1.append(dict(bab=bab, pola=pola, arti=arti, penjelasan=penjelasan, rumus=rumus, contoh=contoh, note=note, tabel=tabel))

# ---------------- BAB 1 ----------------
P(1, "丁寧形[ていねいけい] → 普通形[ふつうけい]", "Bentuk sopan → bentuk biasa",
  "Isi kalimat sama, yang berubah cuma ujungnya. Bentuk sopan (です・ます) untuk orang yang belum akrab/atasan; bentuk biasa untuk teman & keluarga. Bentuk biasa juga jadi bahan banyak pola berikutnya.",
  ["KK: ～ます → bentuk kamus ／ ～ません → ない形 ／ ～ました → た形 ／ ～ませんでした → なかった",
   "KSい: buang です（さむいです → さむい）",
   "KSな & KB: です → だ ／ でした → だった ／ じゃないです → じゃない ／ じゃなかったです → じゃなかった"],
  [("今日[きょう]は寒[さむ]いね。", "Hari ini dingin, ya. (akrab)"),
   ("昨日[きのう]は雨[あめ]だった。", "Kemarin hujan. (akrab)")],
  note="ませんでした → なかった: ubah dulu ke ない形, lalu ない → なかった.",
  tabel=[
   {"j": "KK（動詞[どうし]）", "h": ["丁寧形", "普通形", "contoh"], "r": [["～ます", "kamus", "食[た]べます → 食[た]べる"], ["～ません", "ない形", "食[た]べません → 食[た]べない"], ["～ました", "た形", "食[た]べました → 食[た]べた"], ["～ませんでした", "なかった", "食[た]べませんでした → 食[た]べなかった"]]},
   {"j": "KSい（い形容詞[けいようし]）", "h": ["丁寧形", "普通形"], "r": [["さむいです", "さむい"], ["さむかったです", "さむかった"], ["さむくないです／さむくありません", "さむくない"], ["さむくなかったです／さむくありませんでした", "さむくなかった"]]},
   {"j": "KSな & KB", "h": ["丁寧形", "普通形"], "r": [["きれいです／雨[あめ]です", "きれいだ／雨[あめ]だ"], ["きれいでした", "きれいだった"], ["きれいじゃないです", "きれいじゃない"], ["きれいじゃなかったです", "きれいじゃなかった"]]},
   {"j": "あります（KK1）・います（KK2）", "h": ["丁寧形", "普通形 ある", "普通形 いる"], "r": [["～ます", "ある", "いる"], ["～ません", "ない", "いない"], ["～ました", "あった", "いた"], ["～ませんでした", "なかった", "いなかった"], ["て形", "あって", "いて"]], "c": "Ingat: bentuk biasa negatif あります adalah ない (bukan あらない)."}])

P(1, "Vて＋から＋durasi＋に なります", "Sudah ... (lamanya) sejak ...",
  "Menyatakan sudah berapa lama sejak suatu kejadian dimulai.",
  ["KK て形 ＋ から ＋ (durasi waktu) ＋ に なります"],
  [("日本[にほん]に来[き]てから、3年[さんねん]になります。", "Sudah 3 tahun sejak saya datang ke Jepang."),
   ("この会社[かいしゃ]に入[はい]ってから、1年[いちねん]になります。", "Sudah setahun sejak saya masuk perusahaan ini.")],
  tabel=[{"j": "Kata durasi (～間[かん])", "h": ["", "hari", "minggu", "bulan", "tahun"], "r": [
    ["1", "1日[いちにち]（間）", "1週間[いっしゅうかん]", "1か月[いっかげつ]", "1年[いちねん]（間）"],
    ["2", "2日間[ふつかかん]", "2週間[にしゅうかん]", "2か月[にかげつ]", "2年[にねん]（間）"],
    ["3", "3日間[みっかかん]", "3週間[さんしゅうかん]", "3か月[さんかげつ]", "3年[さんねん]（間）"],
    ["6", "6日間[むいかかん]", "6週間[ろくしゅうかん]", "6か月[ろっかげつ]", "6年[ろくねん]（間）"],
    ["10", "10日間[とおかかん]", "10週間[じゅっしゅうかん]", "10か月[じゅっかげつ]", "10年[じゅうねん]（間）"]],
    "c": "Hari: pakai bacaan tanggal + 間（pengecualian: 1日 = いちにち）."}])

P(1, "Keterangan waktu＋に 来[き]ました", "Datang pada (saat) ...",
  "Keterangan WAKTU (kapan) beda dengan DURASI (berapa lama). Untuk titik waktu tertentu pakai に.",
  ["(titik waktu) ＋ に ＋ 来[き]ました"],
  [("2年前[にねんまえ]の8月[はちがつ]に日本[にほん]に来[き]ました。", "Saya datang ke Jepang bulan Agustus 2 tahun lalu.")],
  note="Kata relatif seperti 今日・昨日・去年 tidak memakai に.")

P(1, "Vて います", "Sedang ... / sudah (dalam status) ... / rutin ...",
  "Tiga fungsi: (1) aksi yang sedang berlangsung, (2) status hasil aksi (menikah, bekerja di, tinggal di), (3) kebiasaan yang sedang dijalani.",
  ["KK て形 ＋ います／いる"],
  [("今[いま]、ご飯[はん]を食[た]べています。", "Sekarang saya sedang makan."),
   ("ヤマハで働[はたら]いています。", "Saya bekerja di Yamaha."),
   ("今[いま]、ダイエットをしています。", "Sekarang saya sedang diet (rutin).")])

# ---------------- BAB 2 ----------------
P(2, "Vる＋こと", "Hal berupa ... (mengubah KK jadi KB)",
  "Bentuk kamus + こと membuat kata kerja berfungsi sebagai kata benda.",
  ["KK bentuk kamus ＋ こと"],
  [("私[わたし]の趣味[しゅみ]は日本語[にほんご]を勉強[べんきょう]することです。", "Hobi saya belajar bahasa Jepang.")])

P(2, "N が＋KS／Vる＋のが＋KS", "... -nya (sifat) / suka-pandai melakukan ...",
  "Menggambarkan keadaan sebuah benda atau aktivitas dengan kata sifat (好き, 上手, 速い, 楽しい, dll).",
  ["KB ＋ が ＋ KS ＋ です", "(KB を) ＋ KK bentuk kamus ＋ のが ＋ KS ＋ です"],
  [("彼[かれ]は走[はし]るのが速[はや]いです。", "Dia larinya kencang."),
   ("私[わたし]はアイスクリームを食[た]べるのが好[す]きです。", "Saya suka makan es krim."),
   ("私[わたし]はアイスクリームが好[す]きです。", "Saya suka es krim (bendanya).")])

P(2, "(普通形)＋の？", "Pertanyaan santai",
  "Dalam ragam akrab, pertanyaan pakai の？ atau cukup dengan nada naik.",
  ["KK／KS／KB bentuk biasa ＋ の？ (KSな/KB: な の？)", "bentuk biasa ＋ ↗ (nada naik)"],
  [("もう食[た]べたの？", "Udah makan?"),
   ("まだ寝[ね]ないの？", "Belum tidur?")])

P(2, "Vて、Vて、～", "... lalu ... lalu ... (berurutan)",
  "Menyambung 2 aktivitas atau lebih secara berurutan. Waktu (lampau/tidak) ditentukan oleh kata kerja terakhir.",
  ["KK1 て形、KK2 て形、KK3 ～ます／ました"],
  [("明日[あした]は事務所[じむしょ]に寄[よ]って、クラスで日本語[にほんご]を教[おし]えます。", "Besok saya mampir ke kantor, lalu mengajar bahasa Jepang di kelas."),
   ("昨日[きのう]は遅[おそ]く起[お]きて、カラオケをして、ゲームをしました。", "Kemarin saya bangun siang, karaoke, lalu main game.")])

P(2, "N が できます／Vる こと が できます", "Bisa ...",
  "Menyatakan kemampuan. Dengan KB langsung が できます; dengan KK pakai ～ことができます.",
  ["KB ＋ が ＋ できます", "KK bentuk kamus ＋ こと ＋ が ＋ できます"],
  [("日本語[にほんご]ができます。", "Saya bisa bahasa Jepang."),
   ("市場[いちば]で野菜[やさい]を買[か]うことができます。", "Di pasar bisa membeli sayur.")])

# ---------------- BAB 3 ----------------
P(3, "～に／～く なります", "Menjadi ...",
  "Menyatakan perubahan keadaan.",
  ["KB ＋ に なります", "KSい（～い）＋ く なります", "KSな（～な）＋ に なります", "KK たい → たく なります"],
  [("冬[ふゆ]になって、寒[さむ]くなります。", "Masuk musim dingin, jadi dingin."),
   ("日本語[にほんご]が上手[じょうず]になりました。", "Bahasa Jepang saya jadi lancar.")])

P(3, "N は いちばん KS です", "... paling ...",
  "Menyatakan sesuatu yang paling (ter-) di antara kelompoknya.",
  ["KB ＋ は／が ＋ いちばん ＋ KS ＋ です"],
  [("秋[あき]がいちばん好[す]きです。", "Saya paling suka musim gugur.")])

P(3, "N（の中[なか]）で いちばん ～ は 何[なん]／だれ／どこ ですか", "Di antara ..., yang paling ... apa/siapa/di mana?",
  "Menanyakan/menjawab yang paling ... di dalam suatu kelompok.",
  ["KB(kelompok)（の中）で ＋ いちばん ＋ KS ＋ KB ＋ は ＋ kata tanya ＋ ですか", "Jawab: ～は ＋ KB ＋ です"],
  [("クラスでいちばん好[す]きな人[ひと]はだれですか。", "Di kelas, orang yang paling kamu suka siapa?"),
   ("日本[にほん]の観光地[かんこうち]でいちばん有名[ゆうめい]なところはどこですか。", "Tempat wisata paling terkenal di Jepang di mana?")])

P(3, "KS＋のが 好[す]き／苦手[にがて]です", "Suka/tidak kuat dengan keadaan ...",
  "Menyatakan suka/tidak suka terhadap suatu KEADAAN.",
  ["KSい ＋ のが ＋ 好き／苦手 ＋ です", "KSな ＋ な ＋ のが ＋ 好き／苦手 ＋ です", "KS ＋ KB ＋ が ＋ 好き／苦手 です"],
  [("私[わたし]は寒[さむ]いのが苦手[にがて]です。", "Saya tidak kuat dingin."),
   ("静[しず]かなのが好[す]きです。", "Saya suka yang tenang."),
   ("にぎやかな町[まち]が好[す]きです。", "Saya suka kota yang ramai.")],
  note="Catatan lama menulis 'にぎやかのが' — yang benar にぎやかなのが.")

P(3, "～から、～", "Karena ..., ...",
  "Menyatakan sebab → akibat. Bisa memakai bentuk sopan atau biasa sebelum から.",
  ["KK／KSい（bentuk biasa/sopan）＋ から", "KSな／KB ＋ だ／です ＋ から"],
  [("この町[まち]はにぎやかだから、混[こ]んでいます。", "Kota ini ramai, jadi padat."),
   ("昨日[きのう]はすごい雨[あめ]でしたから、行[い]きませんでした。", "Kemarin hujan deras, jadi saya tidak pergi.")])

P(3, "N や N など", "... dan ... dan lain-lain",
  "Menyebut sebagian contoh saja. Beda dengan と yang menyebut semuanya.",
  ["KB1 ＋ や ＋ KB2 ＋ など"],
  [("公園[こうえん]やモールなどで遊[あそ]ぶのが楽[たの]しいです。", "Main di taman, mal, dan lain-lain itu menyenangkan.")])

P(3, "～とか、～とか", "Misalnya ... atau ...",
  "Memberi contoh (benda atau aktivitas), ragam santai.",
  ["KB ＋ とか ＋ KB ＋ とか", "kalimat(～こと) ＋ とか、～こととか"],
  [("ぶどうとか、なしとか、果物[くだもの]が好[す]きです。", "Saya suka buah, misalnya anggur atau pir."),
   ("言葉[ことば]を覚[おぼ]えることとか、漢字[かんじ]を書[か]くこととかが大変[たいへん]です。", "Menghafal kosakata, menulis kanji, dan sebagainya itu berat.")])

# ---------------- BAB 4 ----------------
P(4, "～よね", "..., ya kan?",
  "Memastikan hal yang kita kira benar, minta persetujuan lawan bicara.",
  ["bentuk biasa/sopan ＋ よね"],
  [("スダルさんはタンゲランの人[ひと]ですよね？", "Sudar orang Tangerang, kan?")])

P(4, "～ね", "..., ya (kesan/konfirmasi)",
  "(1) Menyampaikan kesan dan berbagi rasa dengan lawan bicara. (2) Mengonfirmasi informasi yang baru diterima.",
  ["bentuk biasa/sopan ＋ ね"],
  [("今日[きょう]は暑[あつ]いですね。", "Hari ini panas, ya."),
   ("ぶどうですね。はい、わかりました。", "Anggur, ya? Baik, saya mengerti.")])

P(4, "～よ", "... loh (memberi info)",
  "Memberitahu informasi yang (dianggap) belum diketahui lawan bicara.",
  ["bentuk biasa/sopan ＋ よ"],
  [("彼[かれ]は結婚[けっこん]しましたよ。", "Dia sudah menikah, loh.")])

P(4, "～でしょう", "Diperkirakan ... (prakiraan)",
  "Umumnya dipakai di prakiraan cuaca/berita; jarang di percakapan.",
  ["KK bentuk kamus／KSい／KSな(tanpa だ)／KB ＋ でしょう"],
  [("明日[あした]は晴[は]れでしょう。", "Besok diperkirakan cerah."),
   ("雨[あめ]は今日[きょう]の夕方[ゆうがた]にやむでしょう。", "Hujan diperkirakan berhenti sore ini.")])

P(4, "～かもしれません", "Mungkin ...",
  "Menyatakan kemungkinan (sering dipakai di percakapan). かもしれません (sopan), かもしれない (biasa), かも (sangat santai).",
  ["KK（kamus／ない／た）＋ かもしれません", "KSい ＋ かもしれません", "KSな／KB（tanpa だ）＋ かもしれません"],
  [("さっきの店[みせ]に忘[わす]れたかもしれません。", "Mungkin ketinggalan di toko tadi."),
   ("バタムはにぎやかかもしれない。", "Batam mungkin ramai.")])

# ---------------- BAB 5 ----------------
P(5, "～くて／～で、～", "... dan ... (menyambung keterangan)",
  "Menyambung beberapa keterangan/sifat dalam satu kalimat.",
  ["KSい（～い）＋ くて", "KSな ＋ で", "KB ＋ で"],
  [("彼女[かのじょ]は髪[かみ]が長[なが]くて、きれいです。", "Dia rambutnya panjang dan cantik."),
   ("この町[まち]は便利[べんり]で、大[おお]きいです。", "Kota ini praktis dan besar."),
   ("ここは田舎[いなか]で、たくさんの人[ひと]が野菜[やさい]を作[つく]っています。", "Di sini pedesaan, dan banyak orang menanam sayur.")])

P(5, "～が、～／～けど、～", "..., tetapi ...",
  "Menyambung dua hal yang berlawanan. が lebih formal (tulisan), けど lebih santai (percakapan).",
  ["KK／KSい ＋ が／けど", "KSな／KB ＋ だ／です ＋ が／けど"],
  [("私[わたし]はもう30歳[さんじゅっさい]ですが、まだ結婚[けっこん]していません。", "Saya sudah 30 tahun, tapi belum menikah."),
   ("この町[まち]は便利[べんり]だけど、人[ひと]が多[おお]い。", "Kota ini praktis, tapi orangnya banyak.")])

P(5, "Vる こと が できます（復習[ふくしゅう]）", "Bisa ... (ulasan)",
  "Ulasan dari Bab 2.",
  ["KB ＋ が できます", "KK bentuk kamus ＋ こと が できます"],
  [("初級[しょきゅう]の漢字[かんじ]を書[か]くことができます。", "Saya bisa menulis kanji tingkat dasar.")])

# ---------------- BAB 6 ----------------
P(6, "～たいんですが、～", "Saya ingin ..., (bagaimana/apa ...?)",
  "Pembuka sebelum bertanya/minta tolong. Kalau kalimat berhenti di ～んですが…, artinya pembicara menunggu respon/bantuan.",
  ["KK ます形（～ます）＋ たい ＋ んですが、(pertanyaan)", "～んですが…（menggantung）"],
  [("ラーメンを食[た]べたいんですが、おすすめはありますか。", "Saya ingin makan ramen, ada rekomendasi?"),
   ("日本[にほん]へ行[い]きたいんですが…。", "Saya ingin ke Jepang... (minta saran)")])

P(6, "Vて、Vて、Vて ください（道案内[みちあんない]）", "Silakan ... lalu ... (petunjuk arah)",
  "Memberi petunjuk jalan secara berurutan.",
  ["KK て形、KK て形、～て ください"],
  [("駅[えき]からまっすぐ行[い]って、2つ目[ふたつめ]の信号[しんごう]を左[ひだり]に曲[ま]がってください。", "Dari stasiun lurus, lalu belok kiri di lampu merah kedua."),
   ("郵便局[ゆうびんきょく]は右側[みぎがわ]にあります。", "Kantor pos ada di sebelah kanan.")])

P(6, "N1 じゃなくて N2", "Bukan N1, tapi N2",
  "Membetulkan informasi.",
  ["KB1 ＋ じゃなくて ＋ KB2"],
  [("私[わたし]は子[こ]どもじゃなくて、大人[おとな]です。", "Saya bukan anak-anak, tapi orang dewasa.")])

# ---------------- BAB 7 ----------------
P(7, "N は どうですか", "Kalau ... bagaimana? (usul)",
  "Mengusulkan sesuatu (waktu, tempat, dll).",
  ["KB ＋ は ＋ どうですか"],
  [("6時[ろくじ]はどうですか。", "Bagaimana kalau jam 6?"),
   ("ホテルのロビーはどうですか。", "Bagaimana kalau di lobi hotel?")])

P(7, "N で も いいですか", "Boleh tidak kalau ...?",
  "Meminta persetujuan atas pilihan lain.",
  ["KB ＋ で も いいですか"],
  [("6時半[ろくじはん]でもいいですか。", "Boleh tidak kalau jam setengah 7?"),
   ("駅[えき]の改札口[かいさつぐち]でもいいですか。", "Boleh tidak di gerbang tiket stasiun?")])

P(7, "Vて／N で、(akibat)", "Karena ..., ... (sebab-akibat)",
  "て形 atau KB＋で bisa menyatakan sebab (biasanya hal di luar kendali).",
  ["KK て形 ＋ (akibat)", "KB(sebab) ＋ で ＋ (akibat)"],
  [("事故[じこ]で、電車[でんしゃ]が止[と]まりました。", "Karena kecelakaan, kereta berhenti."),
   ("道[みち]に迷[まよ]って、少[すこ]し遅[おく]れます。", "Saya tersesat, jadi agak terlambat.")])

# ---------------- BAB 8 ----------------
P(8, "もう／まだ", "Sudah / belum / masih",
  "もう + lampau = sudah. まだ + negatif = belum. まだ + positif = masih.",
  ["もう ＋ KK ました／た形（sudah）", "まだ ＋ KK て いません（belum）", "まだ ＋ KK て います／KB・KS です（masih）"],
  [("もう食[た]べました。", "Sudah makan."),
   ("まだ結婚[けっこん]していません。", "Belum menikah."),
   ("まだ食[た]べています。", "Masih makan.")])

P(8, "Vた こと が あります", "Pernah ...",
  "Menyatakan pengalaman. Negatif: ～たことがありません (tidak pernah). Tanya: ～たことがありますか.",
  ["KK た形 ＋ こと が あります／ありません／ありますか"],
  [("日本[にほん]に行[い]ったことがあります。", "Saya pernah ke Jepang."),
   ("その映画[えいが]を見[み]たことがありません。", "Saya belum pernah menonton film itu."),
   ("この店[みせ]で買[か]い物[もの]したことがありますか。", "Pernah belanja di toko ini?")])

P(8, "(tempat)へ N を Vに 行[い]きませんか", "Mau tidak pergi ke ... untuk ...?",
  "Mengajak pergi untuk melakukan sesuatu.",
  ["tempat ＋ へ／に ＋ KB を ＋ KK ます形（～ます）＋ に ＋ 行きませんか／行かない？", "tempat ＋ へ ＋ KB(aktivitas) ＋ に ＋ 行きませんか"],
  [("あの店[みせ]へ食[た]べ放題[ほうだい]に行[い]きませんか。", "Mau tidak ke toko itu makan sepuasnya?"),
   ("プールに泳[およ]ぎに行[い]かない？", "Mau berenang ke kolam?")])

P(8, "～前[まえ]に", "Sebelum ...",
  "",
  ["KK bentuk kamus ＋ 前に", "KB ＋ の ＋ 前に"],
  [("食事[しょくじ]の前[まえ]に、お祈[いの]りをします。", "Sebelum makan, berdoa."),
   ("帰[かえ]る前[まえ]に、お祈[いの]りしましょう。", "Sebelum pulang, mari berdoa.")])

P(8, "～後[あと]で", "Setelah ...",
  "",
  ["KK た形 ＋ 後で", "KB ＋ の ＋ 後で"],
  [("勉強[べんきょう]した後[あと]で、食[た]べましょう。", "Setelah belajar, mari makan."),
   ("卒業[そつぎょう]の後[あと]で、すぐ大学[だいがく]に進学[しんがく]します。", "Setelah lulus, langsung lanjut ke universitas.")],
  note="Catatan lama menulis 'Vた＋で' — yang benar Vた＋あとで.")

# ---------------- BAB 9 ----------------
P(9, "N で V", "Dengan (memakai) ...",
  "Menyatakan alat/cara/sarana.",
  ["KB(alat/cara) ＋ で ＋ KK"],
  [("アニメで日本語[にほんご]を勉強[べんきょう]します。", "Saya belajar bahasa Jepang lewat anime."),
   ("バスで会社[かいしゃ]に行[い]きます。", "Saya ke kantor naik bus.")])

P(9, "N1 は N2 が KS", "N1 itu N2-nya ...",
  "Menjelaskan ciri suatu hal lewat salah satu bagiannya.",
  ["KB1 ＋ は ＋ KB2 ＋ が ＋ KS ＋ です", "KB ＋ は ＋ KK kamus ＋ のが ＋ KS ＋ です"],
  [("象[ぞう]は耳[みみ]が長[なが]いです。", "Gajah itu telinganya panjang."),
   ("漢字[かんじ]は書[か]くのが面倒[めんどう]です。", "Kanji itu nulisnya merepotkan.")])

P(9, "Tingkat kesopanan meminta tolong", "Dari kasar → paling sopan",
  "Pilih bentuk sesuai hubungan dengan lawan bicara.",
  ["Kasar/akrab: 命令形[めいれいけい]（食べろ）→ ～て → ～てください",
   "Sopan: ～てくれる？ → ～てもらえますか → ～てくれますか → ～てもらえませんか → ～てくれませんか",
   "Lebih sopan (atasan, pelanggan): ～てくださいませんか → ～ていただけませんか"],
  [("ちょっと手伝[てつだ]ってくれませんか。", "Bisa tolong bantu sebentar?"),
   ("社長[しゃちょう]、これを持[も]っていただけませんか。", "Pak direktur, boleh minta tolong bawakan ini?")])

P(9, "Vて も いいですか", "Bolehkah saya ...?",
  "Minta izin. Makin ke kanan makin sopan.",
  ["KK て形 ＋ も ＋ いい？／いいですか／いいでしょうか／よろしいですか／よろしいでしょうか"],
  [("ここに座[すわ]ってもいいですか。", "Boleh saya duduk di sini?")])

P(9, "Kata sambung そして・それで・それに・それから", "Kemudian / oleh karena itu / selain itu / setelah itu",
  "そして = kemudian (umum). それで = oleh karena itu (sebab-akibat). それに = selain itu (menambah hal setara, biasanya sifat). それから = setelah itu (urutan aksi).",
  ["Kalimat 1。そして／それで／それに／それから、Kalimat 2。"],
  [("イラフィさんは静[しず]かです。それに、やさしいです。", "Ilafi pendiam. Selain itu, baik hati."),
   ("日本語[にほんご]を勉強[べんきょう]します。それから、コーヒーを飲[の]みます。", "Belajar bahasa Jepang. Setelah itu, minum kopi.")])

P(9, "Kata tanya alasan", "Kenapa?",
  "なぜ (formal/tulisan), どうして (umum), なんで (santai). Menanyakan keadaan: どうしたんですか／どうしましたか／どうされましたか (paling sopan).",
  ["なぜ・どうして・なんで ＋ kalimat ＋ か"],
  [("どうして遅[おく]れたんですか。", "Kenapa terlambat?")])

P(9, "Vます＋方[かた]", "Cara ...",
  "KK ます形 + 方 menjadi kata benda 'cara melakukan'.",
  ["KK ます形（～ます）＋ 方"],
  [("バイクの乗[の]り方[かた]を教[おし]えてください。", "Tolong ajari cara naik motor."),
   ("ラーメンの食[た]べ方[かた]がわかりません。", "Saya tidak tahu cara makan ramen.")])

# ---------------- BAB 10 ----------------
P(10, "Vて みます", "Mencoba ...",
  "Mencoba melakukan sesuatu. Variasi: ～てみたい (ingin mencoba), ～てみたいんですが (ingin mencoba, minta tanggapan), ～てみてください (silakan coba), ～てみてもいいですか (boleh mencoba?).",
  ["KK て形 ＋ みます／みたい／みてください／みてもいいですか"],
  [("日本[にほん]のラーメンを食[た]べてみたいです。", "Saya ingin mencoba ramen Jepang."),
   ("これからできるだけ日本語[にほんご]で話[はな]してみてください。", "Mulai sekarang cobalah bicara dalam bahasa Jepang sebisa mungkin."),
   ("この車[くるま]に乗[の]ってみてもいいですか。", "Boleh saya coba naik mobil ini?")])

P(10, "(periode)に ～回[かい]", "... kali dalam (periode)",
  "Frekuensi dalam kurun waktu tertentu.",
  ["durasi ＋ に ＋ angka ＋ 回 ＋ KK"],
  [("1週間[いっしゅうかん]に3回[さんかい]運動[うんどう]します。", "Saya olahraga 3 kali seminggu."),
   ("1年[いちねん]に1回[いっかい]旅行[りょこう]します。", "Setahun sekali saya jalan-jalan.")])

P(10, "Vましょうか", "Mau saya ...? (menawarkan bantuan)",
  "Menawarkan bantuan dengan sopan.",
  ["KK ます形（～ます）＋ ましょうか"],
  [("何[なに]か手伝[てつだ]いましょうか。", "Ada yang bisa saya bantu?"),
   ("この漢字[かんじ]、教[おし]えましょうか。", "Mau saya ajari kanji ini?")])

P(10, "～とき", "Saat/ketika ...",
  "Bentuk sebelum とき menentukan waktunya: kamus = saat akan; た = setelah/saat sudah; ている = saat sedang; ない = saat tidak.",
  ["KK kamus／ない／た／ている ＋ とき（に）", "KSい ＋ とき", "KSな ＋ な ＋ とき", "KB ＋ の ＋ とき"],
  [("教室[きょうしつ]に入[はい]るとき、「失礼[しつれい]します」と言[い]います。", "Saat (akan) masuk kelas, ucapkan 'shitsurei shimasu'."),
   ("忙[いそが]しいとき、何[なに]も食[た]べられません。", "Saat sibuk, saya tidak bisa makan apa-apa."),
   ("火事[かじ]のとき、消防車[しょうぼうしゃ]が来[き]ます。", "Saat kebakaran, mobil pemadam datang.")])

# ---------------- BAB 11 ----------------
P(11, "Vて いきます", "Pergi dengan ... / akan terus ...",
  "(1) Pergi sambil membawa/memakai sesuatu. (2) Melakukan sesuatu lalu pergi. (3) Perubahan yang terus berlanjut ke depan.",
  ["KK て形 ＋ いきます／いく"],
  [("会社[かいしゃ]にかばんを持[も]っていきます。", "Saya pergi ke kantor membawa tas."),
   ("冬[ふゆ]になって、だんだん寒[さむ]くなっていきます。", "Masuk musim dingin, akan makin dingin.")])

P(11, "Vて きます", "Pergi ... lalu kembali / datang dengan ...",
  "(1) Pergi melakukan sesuatu lalu kembali. (2) Datang sambil membawa/memakai sesuatu. (3) Datang setelah melakukan sesuatu.",
  ["KK て形 ＋ きます／くる"],
  [("トイレに行[い]ってきます。", "Saya ke toilet dulu (nanti balik)."),
   ("みなさん、ルンダンを作[つく]ってきました。", "Semuanya, saya datang membawa rendang buatan saya.")])

P(11, "N1 と N2 と どっちが KS ですか", "N1 dan N2, mana yang lebih ...?",
  "Membandingkan 2 hal. Jawab dengan ～のほうが ... です. Pendapat: ～のほうが ...（biasa）と思います.",
  ["KB1 ＋ と ＋ KB2 ＋（と）＋ どっちが ＋ KS ＋ ですか", "Jawab: KB ＋ の ほうが ＋ KS ＋ です"],
  [("コーヒーとお茶[ちゃ]と、どっちが好[す]きですか。", "Kopi dan teh, mana yang lebih kamu suka?"),
   ("お茶[ちゃ]のほうが好[す]きです。", "Saya lebih suka teh.")])

P(11, "N（の中[なか]）で どれが いちばん KS ですか", "Di antara (banyak), mana yang paling ...?",
  "Untuk 3 pilihan atau lebih pakai どれ.",
  ["KB(kelompok)（の中）で ＋ どれが ＋ (いちばん) KS ＋ ですか"],
  [("いろいろな果物[くだもの]がありますね。どれがいちばん甘[あま]いですか。", "Banyak macam buah, ya. Mana yang paling manis?")])

P(11, "Kata tanya＋でも いいです", "Apa pun/siapa pun/kapan pun boleh",
  "Menyatakan 'terserah'. なんでも・どっちでも・いつでも・だれでも・どこでも・いくつでも.",
  ["kata tanya ＋ でも ＋ いいです"],
  [("A：何[なに]を食[た]べたいですか。B：何[なん]でもいいです。", "A: Mau makan apa? B: Apa saja boleh."),
   ("いつでもいいですよ。", "Kapan saja boleh.")],
  note="どこにも biasanya dipakai dengan negatif (どこにも行きません = tidak ke mana-mana). Untuk 'di mana saja boleh' pakai どこでもいいです.")

# ---------------- BAB 12 ----------------
P(12, "～そうです（様態[ようたい]）", "Kelihatannya ...",
  "Menyatakan kesan dari yang dilihat. いい → よさそう.",
  ["KSい（～い）＋ そうです", "KSな ＋ そうです", "KK ます形（～ます）＋ そうです"],
  [("あの人[ひと]はやさしそうですね。", "Orang itu kelihatannya baik, ya."),
   ("このケーキはおいしそう。", "Kue ini kelihatannya enak.")])

P(12, "～そうな N", "N yang kelihatannya ...",
  "Bentuk そう untuk menerangkan kata benda.",
  ["KSい（～い）／KSな ＋ そうな ＋ KB"],
  [("おいしそうなケーキですね。", "Kue yang kelihatannya enak, ya."),
   ("こわそうなビルですね。", "Gedung yang kelihatannya seram, ya.")])

P(12, "～くて／～で（理由[りゆう]）", "Karena ... (sebab ringan)",
  "Bentuk て dari KS bisa menyatakan alasan ringan.",
  ["KSい（～い）＋ くて／くなくて", "KSな ＋ で／じゃなくて"],
  [("この梅干[うめぼ]しはすっぱくて、苦手[にがて]です。", "Umeboshi ini asam, jadi saya tidak suka."),
   ("この料理[りょうり]は辛[から]くなくて、食[た]べやすいです。", "Masakan ini tidak pedas, jadi mudah dimakan.")])

P(12, "～くないですか／～じゃないですか", "Apa tidak ...? (pertanyaan negatif)",
  "Menanyakan dengan asumsi; dipakai saat khawatir/heran.",
  ["KSい（～い）＋ くないですか", "KSな／KB ＋ じゃないですか", "KK たい → たくないですか"],
  [("これ、高[たか]くないですか。", "Ini apa tidak mahal?"),
   ("どうしてジャケットを脱[ぬ]いだんですか。寒[さむ]くないですか。", "Kenapa lepas jaket? Apa tidak dingin?")],
  note="Topik 自動詞・他動詞 (KK intransitif/transitif) dibahas terpisah.")

# ---------------- BAB 13 ----------------
P(13, "Vます＋そうです", "Sepertinya akan ...",
  "Untuk KK: memperkirakan sesuatu akan terjadi dari yang dilihat.",
  ["KK ます形（～ます）＋ そうです"],
  [("時間[じかん]がかかりそうです。", "Sepertinya akan makan waktu lama."),
   ("トイレがつまりそうですね。", "Toiletnya sepertinya mau mampet.")])

P(13, "Vる と、～", "Kalau ..., (pasti) ...",
  "Syarat yang hasilnya otomatis/selalu terjadi (mesin, alam, kebiasaan).",
  ["KK bentuk kamus ＋ と、(hasil)"],
  [("このボタンを押[お]すと、お湯[ゆ]が出[で]ます。", "Kalau tombol ini ditekan, air panas keluar."),
   ("冬[ふゆ]になると、寒[さむ]くなります。", "Kalau masuk musim dingin, jadi dingin.")])

P(13, "～たら", "Kalau/jika ...",
  "Pengandaian umum.",
  ["KK た形 ＋ ら", "KSい（～い）＋ かったら", "KSな／KB ＋ だったら"],
  [("雨[あめ]だったら、行[い]かないでください。", "Kalau hujan, jangan pergi."),
   ("暇[ひま]だったら、遊[あそ]びに来[き]てください。", "Kalau senggang, mainlah ke sini.")])

P(13, "Jawaban untuk pertanyaan negatif", "はい／いいえ terbalik",
  "Untuk pertanyaan negatif: はい = membenarkan isi negatifnya; いいえ = membantah (berarti positif).",
  ["Q: ～ないですか／～ことがないですか", "はい、～ない（setuju: memang tidak）", "いいえ、～（bantah: sebenarnya iya）"],
  [("A：コピー機[き]を使[つか]ったことがないですか。B：はい、使[つか]ったことがないです。", "A: Belum pernah pakai mesin fotokopi? B: Iya, belum pernah."),
   ("B：いいえ、使[つか]ったことがあります。", "B: Tidak, saya pernah pakai.")])

# ---------------- BAB 14 ----------------
P(14, "Vて／Vなくて（理由）", "Karena ..., ... (urutan kejadian)",
  "Sebab-akibat ringan yang menekankan urutan kejadian. Untuk alasan tegas lebih baik pakai から.",
  ["KK て形／KK ない→なくて ＋ (akibat)", "KSな ＋ で ＋ (akibat)"],
  [("道[みち]が混[こ]んでいて、バスが全然[ぜんぜん]来[き]ません。", "Jalan macet, jadi bus sama sekali tidak datang."),
   ("道[みち]が複雑[ふくざつ]で、よくわかりません。", "Jalannya rumit, jadi saya kurang paham.")])

P(14, "それで", "Oleh karena itu",
  "Menyambung dua kalimat sebab → akibat. Jangan dipakai bersamaan dengan から (jadi bertele-tele).",
  ["Kalimat sebab。それで、kalimat akibat。"],
  [("薬[くすり]を飲[の]みました。それで、眠[ねむ]くなりました。", "Saya minum obat. Karena itu jadi mengantuk."),
   ("朝[あさ]から熱[ねつ]があります。それで、今日[きょう]は休[やす]みたいです。", "Sejak pagi demam. Karena itu hari ini saya ingin izin.")])

P(14, "Vて も いいですか（許可[きょか]）", "Bolehkah saya ...?",
  "Minta izin. でしょうか / よろしいでしょうか lebih sopan (cocok di tempat kerja).",
  ["KK て形 ＋ も ＋ いいですか／よろしいですか／よろしいでしょうか"],
  [("休憩[きゅうけい]してもいいでしょうか。", "Bolehkah saya istirahat?"),
   ("早退[そうたい]してもよろしいでしょうか。", "Bolehkah saya pulang lebih awal?")])

P(14, "～なければなりません／～ないといけません", "Harus ...",
  "Menyatakan kewajiban. Bentuk santai: ～なきゃ.",
  ["KK ない形（～ない）＋ ければ なりません／ならない", "KK ない形 ＋ と いけません／いけない", "KK ない形（～ない）＋ きゃ（santai）"],
  [("明日[あした]は早[はや]く起[お]きなければなりません。", "Besok saya harus bangun pagi."),
   ("今日[きょう]はガス点検[てんけん]があって、9時[くじ]には家[いえ]にいないといけないんです。", "Hari ini ada pemeriksaan gas, jadi jam 9 saya harus ada di rumah.")])

# ---------------- BAB 15 ----------------
P(15, "～んです", "(penegasan / penjelasan)",
  "んです tidak mengubah arti, hanya suasananya: (1) memastikan/menegaskan, (2) sopan tapi santai, (3) menegaskan alasan, (4) menekankan keadaan.",
  ["KK／KSい bentuk biasa ＋ んです", "KSな／KB ＋ な ＋ んです（きれいなんです、雨なんです）"],
  [("A：どうして遅[おく]れたんですか。B：バスがなかなか来[こ]なかったんです。", "A: Kenapa telat? B: Busnya nggak datang-datang."),
   ("今[いま]は野菜[やさい]が高[たか]いんです。", "Sekarang sayur memang mahal.")],
  tabel=[{"j": "Bentuk ～んです", "h": ["jenis", "bentuk biasa", "～んです"], "r": [
    ["KK", "食[た]べる／食[た]べない／食[た]べた", "食[た]べるんです／食[た]べないんです／食[た]べたんです"],
    ["KSい", "寒[さむ]い", "寒[さむ]いんです"],
    ["KSな", "きれいだ", "きれいなんです（だ → な）"],
    ["KB", "雨[あめ]だ", "雨[あめ]なんです（だ → な）"]]}])

P(15, "Vないで ください", "Tolong jangan ...",
  "Larangan halus/permintaan. Beda dengan ～てはいけません (tidak boleh = aturan).",
  ["KK ない形 ＋ で ＋ ください"],
  [("ここでたばこを吸[す]わないでください。", "Tolong jangan merokok di sini."),
   ("8時[はちじ]以降[いこう]、階段[かいだん]を使[つか]わないでください。", "Setelah jam 8, tolong jangan pakai tangga.")])

P(15, "Anak kalimat (名詞修飾[めいししゅうしょく])", "KB yang ... (penjelas kata benda)",
  "Penjelas diletakkan SEBELUM kata benda, mirip kata 'yang' di bahasa Indonesia. Pelaku di dalam anak kalimat memakai が. Urutan umum: waktu → tempat → pelaku が → KK bentuk biasa → KB.",
  ["KB ＋ の ＋ KB", "KSい ＋ KB／KSな ＋ な ＋ KB", "KK bentuk biasa ＋ KB", "(waktu)(tempat)(pelaku が) KK bentuk biasa ＋ KB"],
  [("昨日[きのう]市場[いちば]でアリさんが買[か]った野菜[やさい]を食[た]べます。", "Saya makan sayur yang kemarin dibeli Ari di pasar."),
   ("黒[くろ]いシャツを着[き]ている人[ひと]はジャクソンさんです。", "Orang yang memakai kemeja hitam itu Jackson."),
   ("今[いま]、喫茶店[きっさてん]でたばこを吸[す]っている人[ひと]はウディンさんです。", "Orang yang sedang merokok di kafe sekarang itu Udin.")],
  tabel=[{"j": "Kata kerja 'memakai'", "h": ["KK", "untuk"], "r": [
    ["着[き]ます", "baju, jaket（badan atas/utuh）"], ["はきます", "celana, rok, sepatu, kaus kaki（bagian bawah）"],
    ["かぶります", "topi, helm（kepala）"], ["かけます", "kacamata"], ["はめます", "cincin, sarung tangan"], ["します", "aksesori: dasi, masker, jam, anting"]]}])

# ---------------- BAB 16 ----------------
P(16, "Vる と いいです（よ）", "Sebaiknya ... loh (saran ringan)",
  "Saran ringan/rekomendasi.",
  ["KK bentuk kamus ＋ と ＋ いいです（よ）"],
  [("A：よく眠[ねむ]れないときは、どうすればいいですか。B：静[しず]かな音楽[おんがく]を聞[き]くといいですよ。", "A: Kalau susah tidur, sebaiknya bagaimana? B: Coba dengarkan musik tenang."),
   ("お風呂[ふろ]に入[はい]るといいですよ。", "Bagus loh berendam di bak mandi.")])

P(16, "～すぎます", "Terlalu ...",
  "",
  ["KK ます形（～ます）＋ すぎます", "KSい（～い）＋ すぎます", "KSな ＋ すぎます"],
  [("食[た]べすぎました。", "Saya terlalu banyak makan."),
   ("テレビを見[み]すぎて、目[め]が痛[いた]いです。", "Terlalu banyak nonton TV, mata jadi sakit."),
   ("この部屋[へや]は寒[さむ]すぎる。", "Ruangan ini terlalu dingin.")])

P(16, "Vたり、Vたり します", "Melakukan ... dan ... (antara lain)",
  "Menyebut beberapa contoh aktivitas, tidak harus berurutan.",
  ["KK た形 ＋ り、KK た形 ＋ り ＋ します／しました"],
  [("昨日[きのう]の休[やす]みはカラオケをしたり、ゲームをしたり、掃除[そうじ]したりしました。", "Libur kemarin saya karaoke, main game, bersih-bersih, dll."),
   ("週末[しゅうまつ]は映画[えいが]を見[み]たり、ラーメンを食[た]べたりしました。", "Akhir pekan saya nonton film, makan ramen, dll.")])

P(16, "Vる／Vない ように して います", "Berusaha (tidak) ... (kebiasaan)",
  "Usaha yang dijadikan kebiasaan.",
  ["KK bentuk kamus ＋ ように して います", "KK ない形 ＋ ように して います"],
  [("毎日[まいにち]早[はや]く起[お]きるようにしています。", "Saya berusaha bangun pagi setiap hari."),
   ("ダイエット中[ちゅう]なので、食[た]べすぎないようにしています。", "Karena sedang diet, saya berusaha tidak makan berlebihan.")])

P(16, "Vる／Vない ように、～", "Agar (tidak) ...",
  "Tujuan berupa KEADAAN sederhana (biasanya KK potensial/kondisi: できる, わかる, 聞こえる, なる).",
  ["KK bentuk kamus (potensial) ＋ ように、～", "KK ない形 ＋ ように、～"],
  [("みんなに聞[き]こえるように、大[おお]きな声[こえ]で話[はな]してください。", "Agar semua bisa dengar, tolong bicara dengan suara keras."),
   ("忘[わす]れないように、手帳[てちょう]に書[か]いてください。", "Agar tidak lupa, tolong tulis di buku catatan.")])

P(16, "Vる ために／N の ために", "Demi / untuk ...",
  "Tujuan yang disengaja & kuat (cita-cita, target). Pakai KK kehendak (bukan potensial). Bedanya dengan ように: ために + KK kehendak, ように + KK potensial/keadaan.",
  ["KK bentuk kamus ＋ ために、～", "KB ＋ の ＋ ために"],
  [("試験[しけん]に合格[ごうかく]するために、日本語[にほんご]を勉強[べんきょう]しています。", "Demi lulus ujian, saya belajar bahasa Jepang."),
   ("日本[にほん]に行[い]くために、LPKに入[はい]らなければなりません。", "Untuk pergi ke Jepang, saya harus masuk LPK."),
   ("家族[かぞく]のために、がんばります。", "Demi keluarga, saya berusaha keras.")],
  note="✔ 合格できるように勉強します ／ ✔ 合格するために勉強します. ✘ 合格できるために.")

P(16, "～た ほうが いいです／～ない ほうが いいです", "Lebih baik (tidak) ...",
  "Saran yang lebih kuat dibanding ～といいです.",
  ["KK た形 ＋ ほうが いいです", "KK ない形 ＋ ほうが いいです"],
  [("もっと勉強[べんきょう]したほうがいいですよ。", "Lebih baik belajar lebih giat."),
   ("たばこを吸[す]わないほうがいいです。", "Lebih baik tidak merokok.")])

P(16, "～なくても いいです", "Tidak perlu ...",
  "",
  ["KK ない形（～ない）＋ くても ＋ いいです"],
  [("今日[きょう]は掃除[そうじ]しなくてもいいですよ。", "Hari ini tidak perlu bersih-bersih, kok.")])

# ---------------- BAB 17 ----------------
P(17, "あげます", "Memberi (ke orang lain)",
  "Pemberi は, penerima に. Dipakai dari kita ke orang lain, atau orang lain ke orang lain. TIDAK dipakai kalau penerimanya kita/orang dekat kita (pakai くれます).",
  ["Pemberi ＋ は ＋ penerima ＋ に ＋ benda ＋ を ＋ あげます"],
  [("私[わたし]は友[とも]だちにお土産[みやげ]をあげます。", "Saya memberi oleh-oleh ke teman."),
   ("ディマスさんはアリさんに本[ほん]をあげました。", "Dimas memberi buku ke Ari.")])

P(17, "もらいます", "Menerima",
  "Penerima は, pemberi に／から.",
  ["Penerima ＋ は ＋ pemberi ＋ に／から ＋ benda ＋ を ＋ もらいます"],
  [("私[わたし]はインドリさんにお菓子[かし]をもらいました。", "Saya menerima kue dari Indri."),
   ("ハフィズさんは彼女[かのじょ]に時計[とけい]をもらいました。", "Hafiz menerima jam dari pacarnya.")])

P(17, "くれます", "Memberi (ke saya/orang dekat saya)",
  "Dipakai kalau penerimanya kita atau orang dekat kita (keluarga, pacar, sahabat). Pemberi が (atau は).",
  ["Pemberi ＋ が ＋ (私に) ＋ benda ＋ を ＋ くれます"],
  [("これは兄[あに]がくれたお守[まも]りです。", "Ini jimat yang diberikan kakak laki-laki saya."),
   ("母[はは]がスマホをくれました。", "Ibu memberi saya HP.")],
  tabel=[{"j": "Ringkasan memberi & menerima", "h": ["arah", "KK", "partikel"], "r": [
    ["saya → orang lain", "あげます", "私は Aに ～を"], ["orang lain → orang lain", "あげます／もらいます", "Aは Bに ～を"],
    ["orang lain → saya/orang dekat", "くれます", "Aが（私に）～を"], ["saya menerima dari orang lain", "もらいます", "私は Aに／から ～を"]]}])

# ---------------- BAB 18 ----------------
P(18, "～そうです（伝聞[でんぶん]）", "Katanya / dengar-dengar ...",
  "Menyampaikan informasi yang didengar/dibaca. Beda dengan そう 'kelihatannya' (Bab 12): di sini pakai bentuk biasa lengkap.",
  ["KK／KSい bentuk biasa ＋ そうです", "KSな／KB ＋ だ ＋ そうです"],
  [("彼[かれ]はもう結婚[けっこん]したそうです。", "Katanya dia sudah menikah."),
   ("北海道[ほっかいどう]は寒[さむ]いそうです。", "Katanya Hokkaido dingin."),
   ("A：来月[らいげつ]結婚[けっこん]するそうですね。おめでとうございます。", "Dengar-dengar bulan depan kamu menikah, ya. Selamat!")])

P(18, "「～」と／って 言[い]いました", "Berkata '...' / katanya",
  "と = partikel kutipan (tulisan/formal); って = versi lisan. 言っていました = dia bilang (dan masih berpendapat begitu).",
  ["Subjek ＋ は／が ＋ 「kutipan」＋ と／って ＋ 言いました／言っていました"],
  [("山田[やまだ]さんは「ここに来[き]たい」と言[い]っていました。", "Yamada bilang 'ingin datang ke sini'."),
   ("ファイサルさんが「この店[みせ]はおいしい」と言[い]いました。", "Faisal bilang 'toko ini enak'.")])

P(18, "「～」と／って 聞[き]きました", "Saya dengar (bahwa) ...",
  "Informasi yang kita dengar dari orang atau berita.",
  ["(kutipan / bentuk biasa) ＋ と／って ＋ 聞きました"],
  [("デビさんは新[あたら]しいプロジェクターを買[か]うって聞[き]きました。", "Saya dengar Debi mau beli proyektor baru.")])

P(18, "Nに「～」と 伝[つた]えてください", "Tolong sampaikan ke ... bahwa ...",
  "Menitip pesan.",
  ["orang ＋ に ＋ (pesan) ＋ と ＋ 伝えて ください／いただけませんか"],
  [("すみませんが、ベラさんに「ガロンはまだ払[はら]っていない」と伝[つた]えてください。", "Maaf, tolong sampaikan ke Vera 'galon belum dibayar'.")])

P(18, "～と 思[おも]います", "Saya pikir/menurut saya ...",
  "Menyampaikan pendapat/perkiraan.",
  ["KK／KSい bentuk biasa ＋ と思います", "KSな／KB ＋ だ ＋ と思います"],
  [("明日[あした]は雨[あめ]が降[ふ]ると思[おも]います。", "Saya pikir besok hujan."),
   ("その町[まち]はにぎやかだと思[おも]います。", "Menurut saya kota itu ramai.")])

P(18, "Vて ありがとう／すみません", "Terima kasih/maaf karena sudah ...",
  "Berterima kasih atau minta maaf atas suatu tindakan.",
  ["KK て形 ＋ ありがとう（ございます）／すみません"],
  [("手伝[てつだ]ってくれて、ありがとう。", "Terima kasih sudah membantu."),
   ("遅[おく]れて、すみません。", "Maaf terlambat.")])

P(18, "Vる こと に しました", "Memutuskan untuk ...",
  "Keputusan diri sendiri. N に します = memilih/memutuskan N.",
  ["KK bentuk kamus ＋ こと ＋ に ＋ しました", "KB ＋ に ＋ します"],
  [("彼女[かのじょ]と結婚[けっこん]することにしました。", "Saya memutuskan untuk menikahi dia."),
   ("コーヒーにします。", "Saya pilih kopi.")])
