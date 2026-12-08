# Bunpou Irodori 初級2 — dirapikan dari catatan pemilik (BUNPOU_IRODORI_SHOKYUU_2).
S2 = []
def P(bab, pola, arti, penjelasan, rumus, contoh, note="", tabel=None):
    S2.append(dict(bab=bab, pola=pola, arti=arti, penjelasan=penjelasan, rumus=rumus, contoh=contoh, note=note, tabel=tabel))

# ---------------- BAB 1 ----------------
P(1, "N1 は N2 という 意味[いみ]です", "N1 artinya N2",
  "Menjelaskan arti sebuah kata. Bertanya: N は 何[なん]という意味ですか.",
  ["KB1 ＋ は ＋ KB2/penjelasan ＋ という意味です", "KB ＋ は ＋ 何という意味ですか"],
  [("「おじいさん」は父[ちち]の父[ちち]という意味[いみ]です。", "'Ojiisan' artinya ayahnya ayah (kakek)."),
   ("「そうじ」はへやをきれいにすることという意味[いみ]です。", "'Souji' artinya membersihkan ruangan.")])

P(1, "N1 という N2", "N2 yang bernama/disebut N1",
  "Memperkenalkan nama yang mungkin belum dikenal lawan bicara. N2 = jenis umumnya (kota, toko, game, dll).",
  ["KB1(nama) ＋ という ＋ KB2(jenis)"],
  [("私[わたし]はタンゲランという町[まち]から来[き]ました。", "Saya datang dari kota bernama Tangerang."),
   ("ハデタマというLPKで働[はたら]いています。", "Saya bekerja di LPK bernama Hadetama.")])

P(1, "Vた ところです", "Baru saja ... (barusan banget)",
  "Aksi yang benar-benar baru selesai (hitungan detik–menit).",
  ["KK た形 ＋ ところ ＋ です"],
  [("今[いま]、ご飯[はん]を食[た]べたところです。", "Barusan saja selesai makan."),
   ("たった今[いま]、運動[うんどう]したところです。", "Barusan saja selesai olahraga.")])

P(1, "Vた ばかりです", "Baru ... (belum lama)",
  "Mirip ところ tapi rentangnya lebih panjang (jam, hari, bahkan bulan/tahun) selama pembicara merasa itu belum lama.",
  ["KK た形 ＋ ばかり ＋ です"],
  [("日本[にほん]に来[き]たばかりです。", "Saya baru datang ke Jepang."),
   ("さっき食[た]べたばかりです。", "Saya baru makan tadi (beberapa jam lalu).")],
  note="たところ = barusan banget (detik–menit). たばかり = baru-baru ini (perasaan pembicara).")

P(1, "Vて いました", "Dulu (pernah) ... (sekarang tidak lagi)",
  "Keadaan/aktivitas di masa lalu yang sekarang sudah berakhir.",
  ["KK て形 ＋ いました／いた"],
  [("インドマレットで働[はたら]いていました。", "Dulu saya bekerja di Indomaret."),
   ("前[まえ]はプロレスをしていました。", "Dulu saya main gulat.")])

P(1, "それ・そこ（話題[わだい]を指[さ]す）", "Itu/di situ (merujuk topik tadi)",
  "それ／そこ bisa merujuk hal yang baru saja dibicarakan lawan bicara.",
  ["(info dari lawan bicara) → それは～／そこは～"],
  [("A：シンタさんはJFTに合格[ごうかく]しました。B：それはよかったですね。", "A: Shinta lulus JFT. B: Wah, syukurlah."),
   ("A：昨日[きのう]、博物館[はくぶつかん]に行[い]きました。B：そこはどうでしたか。", "A: Kemarin saya ke museum. B: Di situ bagaimana?")])

# ---------------- BAB 2 ----------------
P(2, "N1 は N2 が KS です", "N1 itu N2-nya ...",
  "Menyatakan ciri/keahlian lewat satu bagian.",
  ["KB1 ＋ は ＋ KB2 ＋ が ＋ KS ＋ です"],
  [("私[わたし]は日本語[にほんご]が上手[じょうず]です。", "Saya jago bahasa Jepang."),
   ("聴解[ちょうかい]は発音[はつおん]と速[はや]さが難[むずか]しいです。", "Choukai itu pelafalan dan kecepatannya yang sulit.")])

P(2, "～し、～し", "Sudah ..., lagi pula ... (menyebut alasan)",
  "Menderetkan beberapa alasan/ciri sekaligus.",
  ["KK／KSい bentuk biasa ＋ し", "KSな／KB ＋ だ ＋ し"],
  [("日本語[にほんご]は文法[ぶんぽう]が難[むずか]しいし、漢字[かんじ]も多[おお]いし、大変[たいへん]です。", "Bahasa Jepang tata bahasanya sulit, kanjinya banyak pula, jadi berat."),
   ("ヤヤンさんは歌[うた]が上手[じょうず]だし、ハンサムだし、人気[にんき]があります。", "Yayan pintar nyanyi, ganteng pula, jadi populer.")])

# ---------------- BAB 3 ----------------
P(3, "～ので、～", "Karena ... (lebih sopan dari から)",
  "Alasan yang terdengar lebih halus/objektif.",
  ["KK／KSい bentuk biasa/sopan ＋ ので", "KSな／KB ＋ な ＋ ので（だ → な）"],
  [("つまらないので、眠[ねむ]いです。", "Karena membosankan, jadi ngantuk."),
   ("火事[かじ]なので、消防車[しょうぼうしゃ]が来[き]ます。", "Karena kebakaran, mobil pemadam datang.")])

P(3, "N で（お願[ねが]いします／いいです）", "Pilih ... saja",
  "Menyatakan pilihan.",
  ["KB ＋ で ＋ お願いします／いいです／大丈夫です"],
  [("A：何[なに]にしますか。B：コーヒーでお願[ねが]いします。", "A: Mau pilih apa? B: Kopi saja."),
   ("そのままでいいです。", "Biarkan seperti itu saja.")])

P(3, "～のは ～です", "Yang ... adalah ...",
  "の mengubah frasa jadi topik, lalu dijelaskan di belakang.",
  ["KK／KSい bentuk biasa ＋ のは ～", "KSな ＋ な ＋ のは ～"],
  [("日本語[にほんご]で難[むずか]しいのは漢字[かんじ]です。", "Yang sulit di bahasa Jepang adalah kanji."),
   ("授業[じゅぎょう]が始[はじ]まるのは10時[じゅうじ]です。", "Pelajaran dimulai jam 10.")])

P(3, "Vる のが KS／Vる のを V", "(Aktivitas) itu ... / lupa melakukan ...",
  "のが untuk menilai aktivitas (好き・上手・楽しい). のを untuk KK seperti 忘れる.",
  ["KK kamus ＋ のが ＋ KS", "KK kamus ＋ のを ＋ 忘れました"],
  [("ダンスするのが好[す]きです。", "Saya suka menari."),
   ("電気[でんき]を消[け]すのを忘[わす]れました。", "Saya lupa mematikan lampu.")])

# ---------------- BAB 4 ----------------
P(4, "N なら／Vる なら", "Kalau (soal) ...",
  "Menjawab dengan mengambil topik dari pertanyaan lawan bicara.",
  ["KB ＋ なら", "KK bentuk kamus ＋ なら"],
  [("A：この近[ちか]くにおすすめの店[みせ]がありますか。B：おすすめなら、シギットルンダンですよ。", "A: Ada toko rekomendasi dekat sini? B: Kalau rekomendasi, Sigit Rendang.")])

P(4, "Vて V", "Melakukan ... dengan (cara) ...",
  "て形 pertama menjelaskan cara/keadaan saat melakukan KK kedua.",
  ["KK1 て形 ＋ KK2"],
  [("天ぷらはつゆにつけて食[た]べます。", "Tempura dimakan dengan dicelupkan ke saus."),
   ("電気[でんき]をつけて寝[ね]ます。", "Tidur dengan lampu menyala.")])

P(4, "Vないで V", "Melakukan ... tanpa ...",
  "",
  ["KK1 ない形 ＋ で ＋ KK2"],
  [("靴[くつ]をはかないで入[はい]ります。", "Masuk tanpa memakai sepatu."),
   ("たれにつけないで食[た]べます。", "Makan tanpa dicelupkan ke saus.")])

P(4, "Vちゃ だめ／Vじゃ だめ", "Tidak boleh ... (santai)",
  "Versi santai dari ～てはいけません. ～ては → ～ちゃ, ～では → ～じゃ.",
  ["KK て形（～て）＋ ちゃ だめ", "KK て形（～で）＋ じゃ だめ"],
  [("ここで写真[しゃしん]を撮[と]っちゃだめ。", "Di sini nggak boleh foto."),
   ("そこで遊[あそ]んじゃだめだよ。", "Nggak boleh main di situ.")])

P(4, "Vて から、～", "Setelah ... (selesai), baru ...",
  "Aksi kedua baru boleh dilakukan setelah aksi pertama selesai. Beda dengan Vて saja yang hanya urutan.",
  ["KK て形 ＋ から、～"],
  [("掃除[そうじ]してから、寝[ね]ます。", "Setelah bersih-bersih (selesai), baru tidur."),
   ("手[て]を洗[あら]ってから、食[た]べてください。", "Cuci tangan dulu, baru makan.")],
  note="から di sini BUKAN 'karena'.")

# ---------------- BAB 5 ----------------
P(5, "～が／～けど（逆接[ぎゃくせつ]）", "..., tetapi/meskipun ...",
  "が lebih formal (tulisan), けど lebih santai (percakapan).",
  ["bentuk biasa/sopan ＋ が／けど"],
  [("古[ふる]いですが、きれいです。", "Tua, tapi bersih."),
   ("「山[やま]」という名前[なまえ]ですけど、低[ひく]いです。", "Namanya 'gunung', tapi rendah.")])

P(5, "可能形[かのうけい]", "Bentuk bisa (potensial)",
  "Menyatakan kemampuan/kemungkinan. Bentuk potensial dianggap KK grup 2. Objeknya biasanya pakai が (bukan を).",
  ["KK1: ～い段 → ～え段 ＋ ます（会います → 会えます）", "KK2: ～ます → ～られます（食べます → 食べられます）", "KK3: します → できます、来ます → 来られます"],
  [("この食[た]べ物[もの]が食[た]べられますか。", "Apakah makanan ini bisa dimakan?"),
   ("バイクがあるので、早[はや]く行[い]けます。", "Karena ada motor, bisa pergi cepat.")],
  tabel=[{"j": "可能形", "h": ["grup", "ます形", "可能形 (ます)", "可能形 (kamus)"], "r": [
    ["1", "会[あ]います", "会[あ]えます", "会[あ]える"], ["1", "読[よ]みます", "読[よ]めます", "読[よ]める"], ["1", "泳[およ]ぎます", "泳[およ]げます", "泳[およ]げる"], ["1", "話[はな]します", "話[はな]せます", "話[はな]せる"],
    ["2", "食[た]べます", "食[た]べられます", "食[た]べられる"], ["2", "起[お]きます", "起[お]きられます", "起[お]きられる"],
    ["3", "します", "できます", "できる"], ["3", "来[き]ます", "来[こ]られます", "来[こ]られる"]],
    "c": "Alternatif: KK kamus ＋ ことができます."}])

P(5, "疑問詞[ぎもんし]＋Vたら いいですか", "Sebaiknya ... apa/di mana/bagaimana?",
  "Minta saran/pendapat orang lain.",
  ["kata tanya ＋ (KB を) ＋ KK た形 ＋ ら ＋ いいですか"],
  [("何[なに]を買[か]ったらいいですか。", "Sebaiknya beli apa?"),
   ("どうやって行[い]ったらいいですか。", "Sebaiknya pergi naik apa?")])

P(5, "Saran: といい／たほうがいい／なくてもいい／ないほうがいい", "Saran ringan & berat",
  "～といい = saran ringan. ～たほうがいい = lebih baik (saran kuat). ～なくてもいい = tidak perlu. ～ないほうがいい = lebih baik jangan.",
  ["KK kamus ＋ と いいです", "KK た形 ＋ ほうが いいです", "KK ない形（～ない）＋ くても いいです", "KK ない形 ＋ ほうが いいです"],
  [("薬[くすり]を飲[の]んだほうがいいですよ。", "Lebih baik minum obat."),
   ("お酒[さけ]を飲[の]まないほうがいいです。", "Lebih baik tidak minum alkohol."),
   ("明日[あした]は来[こ]なくてもいいです。", "Besok tidak perlu datang.")])

P(5, "～ところ", "Tempat (yang) ...",
  "Menjelaskan sebuah tempat dengan anak kalimat.",
  ["KK／KSい bentuk biasa ＋ ところ", "KSな ＋ な ＋ ところ"],
  [("台所[だいどころ]は料理[りょうり]をするところです。", "Dapur adalah tempat memasak."),
   ("食[た]べ物[もの]が新鮮[しんせん]なところです。", "Tempat yang makanannya segar.")])

# ---------------- BAB 6 ----------------
P(6, "Vる／Vない つもりです", "Berencana (tidak) ...",
  "Niat/rencana yang sudah cukup mantap (±70–80%).",
  ["KK bentuk kamus ＋ つもりです", "KK ない形 ＋ つもりです"],
  [("来年[らいねん]、日本[にほん]へ行[い]くつもりです。", "Tahun depan saya berencana ke Jepang."),
   ("大学[だいがく]には行[い]かないつもりです。", "Saya berencana tidak kuliah.")])

P(6, "可能形＋て よかったです", "Syukurlah bisa ...",
  "Rasa syukur karena bisa melakukan sesuatu.",
  ["KK 可能形 て形 ＋ よかったです"],
  [("日本[にほん]へ行[い]けて、よかったです。", "Syukurlah saya bisa ke Jepang."),
   ("JFTに合格[ごうかく]できて、よかったです。", "Syukurlah bisa lulus JFT.")])

P(6, "可能形＋なくて 残念[ざんねん]です", "Sayang sekali tidak bisa ...",
  "Rasa menyesal karena tidak bisa.",
  ["KK 可能形 ない（～ない）＋ くて ＋ 残念です"],
  [("お祭[まつ]りに行[い]けなくて、残念[ざんねん]です。", "Sayang sekali saya tidak bisa ke festival.")])

P(6, "可能形＋し、～し", "Bisa ..., bisa juga ...",
  "Menderetkan hal-hal yang bisa dilakukan sebagai alasan.",
  ["KK 可能形 ＋ し、可能形 ＋ し、～"],
  [("バリ島[とう]は海[うみ]で泳[およ]げるし、新鮮[しんせん]なシーフードも食[た]べられるし、いいところです。", "Bali bisa berenang di laut, bisa makan seafood segar juga, tempat yang bagus.")])

# ---------------- BAB 7 ----------------
P(7, "受身形[うけみけい]", "Bentuk pasif (di-...)",
  "Menekankan objek yang dikenai aksi. Pelaku ditandai に.",
  ["KK1: ～い段 → ～あ段 ＋ れます（読みます → 読まれます）", "KK2: ～ます → ～られます（食べます → 食べられます）", "KK3: します → されます、来ます → 来られます", "KB ＋ は／が ＋ (pelaku に) ＋ KK pasif"],
  [("イベントが行[おこな]われます。", "Acaranya diadakan."),
   ("本[ほん]は木村[きむら]さんに買[か]われました。", "Bukunya dibeli oleh Kimura.")],
  tabel=[{"j": "受身形", "h": ["grup", "ます形", "pasif"], "r": [
    ["1", "行[おこな]います", "行[おこな]われます"], ["1", "待[ま]ちます", "待[ま]たれます"], ["1", "読[よ]みます", "読[よ]まれます"], ["1", "呼[よ]びます", "呼[よ]ばれます"],
    ["2", "食[た]べます", "食[た]べられます"], ["2", "開[あ]けます", "開[あ]けられます"],
    ["3", "します", "されます"], ["3", "来[き]ます", "来[こ]られます"]],
    "c": "KK2 bentuk pasif = bentuk potensial (sama)."}])

P(7, "(jumlah) で", "(Jumlah/total) ...",
  "で setelah jumlah menyatakan total/satuan.",
  ["jumlah ＋ で"],
  [("私[わたし]は1人[ひとり]で住[す]んでいます。", "Saya tinggal sendirian."),
   ("全部[ぜんぶ]でいくらですか。", "Semuanya berapa?")])

P(7, "～たら（仮定[かてい]）", "Seandainya/jika ...",
  "Pengandaian.",
  ["KK た形 ＋ ら", "KSい（～い）＋ かったら", "KSな／KB ＋ だったら", "Negatif: KK なかったら／KSい くなかったら／KSな・KB じゃなかったら"],
  [("JFTに合格[ごうかく]したら、みんなにおごります。", "Kalau lulus JFT, saya traktir semuanya."),
   ("明日[あした]暑[あつ]かったら、どこへも行[い]きません。", "Kalau besok panas, saya tidak ke mana-mana."),
   ("大[おお]きいかばんじゃなかったら、持[も]って行[い]けます。", "Kalau tasnya tidak besar, bisa dibawa.")])

# ---------------- BAB 8 ----------------
P(8, "～か、～（間接疑問[かんせつぎもん]）", "(pertanyaan di dalam kalimat)",
  "Pertanyaan disisipkan ke kalimat lain dengan か. Untuk ya/tidak pakai ～かどうか.",
  ["kata tanya ＋ bentuk biasa ＋ か、(知っていますか／教えてください)"],
  [("いつまで食[た]べられるか、教[おし]えてください。", "Tolong beri tahu sampai kapan bisa dimakan."),
   ("フリーマーケットは何時[なんじ]までか、知[し]っていますか。", "Tahu tidak pasar loak buka sampai jam berapa?")])

P(8, "もう／まだ（復習）", "Sudah / belum / masih",
  "Ulasan dari 初級1.",
  ["もう ＋ KK た（sudah）", "まだ ＋ KK ていません（belum）", "まだ ＋ KK ています（masih）"],
  [("まだ食[た]べていません。", "Belum makan.")])

# ---------------- BAB 9 ----------------
P(9, "N は (bahan) で／から 作[つく]られます", "Dibuat dari ...",
  "で = bahannya masih kelihatan; から = bahannya sudah berubah bentuk.",
  ["KB ＋ は ＋ bahan ＋ で／から ＋ 作ります／作られます"],
  [("このいすは木[き]で作[つく]られています。", "Kursi ini dibuat dari kayu."),
   ("あめは砂糖[さとう]から作[つく]られます。", "Permen dibuat dari gula.")])

P(9, "～んですか", "(bertanya dengan rasa ingin tahu)",
  "Pertanyaan dengan nuansa んです (minta penjelasan).",
  ["bentuk biasa ＋ んですか（KSな/KB: な＋んですか）"],
  [("何[なに]をしているんですか。", "Lagi ngapain?"),
   ("そのカメラ、どこで買[か]ったんですか。", "Kamera itu beli di mana?")])

P(9, "だけ／しか～ない", "Hanya ...",
  "だけ netral (kalimat positif). しか harus diikuti negatif dan bernuansa 'cuma, sayangnya'.",
  ["KB／jumlah ＋ だけ ＋ (positif)", "KB／jumlah ＋ しか ＋ (negatif)"],
  [("1回[いっかい]だけ行[い]きました。", "Cuma pergi sekali."),
   ("財布[さいふ]に2000ルピアしかありません。", "Di dompet cuma ada 2000 rupiah."),
   ("このクラスに男[おとこ]の人[ひと]は4人[よにん]しかいません。", "Di kelas ini laki-lakinya cuma 4 orang.")])

P(9, "Vたり して", "(misalnya) ... dan lain-lain",
  "Memberi satu contoh aktivitas (tidak harus dua).",
  ["KK た形 ＋ り ＋ して／します"],
  [("A：休[やす]みに何[なに]をしたの？B：旅行[りょこう]したりして、楽[たの]しかったです。", "A: Libur ngapain? B: Jalan-jalan dan lainnya, seru.")])

P(9, "～なくちゃ（なりません）", "Harus ... (santai)",
  "Versi santai dari ～なければなりません. なりません/ならない sering dihilangkan.",
  ["KK ない形（～ない）＋ くちゃ（ならない）"],
  [("レポートを出[だ]さなくちゃ。", "Aku harus kumpulkan laporan."),
   ("おみこしを担[かつ]がなくちゃならない。", "Harus memikul mikoshi.")])

P(9, "Vながら V", "Sambil ...",
  "Dua aksi bersamaan. Aksi utama ada di belakang.",
  ["KK ます形（～ます）＋ ながら ＋ KK(utama)"],
  [("仕事[しごと]をしながら、音楽[おんがく]を聞[き]きます。", "Sambil kerja, saya dengar musik.")])

P(9, "N に よって", "Tergantung ...",
  "Biasanya diikuti 違います／変わります／いろいろあります.",
  ["KB ＋ に よって ＋ 違います／いろいろです"],
  [("お正月[しょうがつ]の料理[りょうり]は家[いえ]によって違[ちが]います。", "Masakan tahun baru berbeda tergantung keluarganya."),
   ("国[くに]によって違[ちが]います。", "Berbeda tergantung negaranya.")])

# ---------------- BAB 10 ----------------
P(10, "疑問詞＋Vば いいですか", "Seharusnya ... apa/bagaimana?",
  "Menanyakan hal yang ada aturannya (adat, prosedur). Beda dengan ～たらいいですか yang minta pendapat pribadi.",
  ["kata tanya ＋ KK ば形 ＋ いいですか"],
  [("お葬式[そうしき]には、何[なに]を持[も]って行[い]けばいいですか。", "Ke upacara pemakaman, seharusnya membawa apa?"),
   ("結婚式[けっこんしき]には、何[なに]を着[き]て行[い]けばいいですか。", "Ke pernikahan, seharusnya pakai baju apa?")],
  tabel=[{"j": "ば形（条件形[じょうけんけい]）", "h": ["grup", "ます形", "ば形"], "r": [
    ["1", "行[い]きます", "行[い]けば"], ["1", "待[ま]ちます", "待[ま]てば"], ["1", "読[よ]みます", "読[よ]めば"],
    ["2", "食[た]べます", "食[た]べれば"], ["2", "開[あ]けます", "開[あ]ければ"],
    ["3", "します", "すれば"], ["3", "来[き]ます", "来[く]れば"]],
    "c": "KK1: ～い段 → ～え段 ＋ ば. KK2: ～ます → れば."}])

P(10, "Ringkasan: harus & larangan", "Pola 'harus' dan 'dilarang'",
  "Kumpulan pola dari formal ke santai.",
  ["Harus: ～なければなりません → ～ないといけません → ～なきゃ／～なくちゃ", "Dilarang: ～てはいけません → ～ちゃだめ／～じゃだめ", "Santai (kaiwa): ～ないとだめじゃない／～ちゃだめじゃない"],
  [("宿題[しゅくだい]をしなきゃ。", "Harus ngerjain PR."),
   ("ここで遊[あそ]んではいけません。", "Di sini tidak boleh bermain.")])

P(10, "Vる／Vない ように、～（復習）", "Agar (tidak) ...",
  "Tujuan berupa keadaan sederhana (KK potensial/kondisi).",
  ["KK kamus (potensial) ＋ ように、～", "KK ない形 ＋ ように、～"],
  [("上手[じょうず]になるように、毎日[まいにち]勉強[べんきょう]します。", "Agar jadi mahir, saya belajar setiap hari."),
   ("トイレがつまらないように、ごみはごみ箱[ばこ]に捨[す]てます。", "Agar toilet tidak mampet, sampah dibuang ke tempat sampah.")])

P(10, "Vる ために／N の ために（復習）", "Demi / untuk ...",
  "Tujuan yang kuat (cita-cita, masa depan) dengan KK kehendak.",
  ["KK kamus ＋ ために、～", "KB ＋ の ＋ ために"],
  [("自分[じぶん]の家[いえ]を建[た]てるために、一生懸命[いっしょうけんめい]働[はたら]きます。", "Demi membangun rumah sendiri, saya bekerja keras.")],
  note="✘ 結婚できるために → ✔ 結婚するために／結婚できるように.")

P(10, "N に「～」と 言[い]われます／注意[ちゅうい]されます", "Dibilangi/ditegur ... oleh N",
  "Pasif dengan kutipan. Kata yang sering: 言われる (dibilangi), 注意される (diperingatkan), 叱[しか]られる (dimarahi).",
  ["KB(target) は ＋ pelaku に ＋ 「kutipan」と ＋ KK pasif"],
  [("母[はは]に「お肉[にく]を食[た]べすぎないで」と注意[ちゅうい]されました。", "Saya diperingatkan ibu 'jangan makan daging terlalu banyak'."),
   ("子[こ]どものとき、よく父[ちち]に叱[しか]られました。", "Waktu kecil saya sering dimarahi ayah.")])

P(10, "～の？（普通形の質問）", "Pertanyaan santai",
  "Bentuk biasa + の？ atau nada naik (tanpa か).",
  ["bentuk biasa ＋ の？／ ↗"],
  [("へえ、結婚[けっこん]するの？", "Hah, mau nikah?"),
   ("どうしたの？元気[げんき]ないね。", "Kenapa? Kok lesu.")])

# ---------------- BAB 11 ----------------
P(11, "Vて みても いいですか", "Boleh saya coba ...?",
  "Sering dipakai saat mencoba barang di toko.",
  ["KK て形 ＋ みても ＋ いいですか"],
  [("このセーターを着[き]てみてもいいですか。", "Boleh saya coba pakai sweter ini?"),
   ("この靴[くつ]をはいてみてもいいですか。", "Boleh saya coba sepatu ini?")])

P(11, "KS＋の（もの）", "Yang ... (benda)",
  "の menggantikan kata benda yang sudah jelas.",
  ["KSい ＋ の", "KSな ＋ な ＋ の"],
  [("もう少[すこ]し大[おお]きいの、ありますか。", "Ada yang sedikit lebih besar?"),
   ("色[いろ]が派手[はで]なの、ありますか。", "Ada yang warnanya mencolok?")])

P(11, "迷惑[めいわく]の受身", "Pasif kerugian: ～を Vられました",
  "Saya (korban) kena aksi orang lain yang berimbas ke barang/bagian tubuh saya. ～を + pasif = milik pembicara; ～が + pasif = pengamatan umum.",
  ["私は ＋ pelaku に ＋ (milik saya) を ＋ KK pasif"],
  [("私[わたし]はジャカさんにコーヒーを飲[の]まれました。", "Kopi saya diminum Jaka."),
   ("電車[でんしゃ]の中[なか]で、足[あし]を踏[ふ]まれました。", "Di kereta, kaki saya diinjak."),
   ("バスの中[なか]で、財布[さいふ]を盗[ぬす]まれました。", "Di bus, dompet saya dicuri.")])

P(11, "～かもしれません（復習）", "Mungkin ...",
  "Ulasan dari 初級1 Bab 4.",
  ["bentuk biasa ＋ かもしれません（KSな/KB tanpa だ）"],
  [("バッグをとられたかもしれません。", "Mungkin tasnya dicuri.")])

P(11, "Vて しまいました", "(Tidak sengaja) sudah ... / sudah habis ...",
  "(1) Hal yang tidak disengaja & disesali. (2) Sudah selesai sepenuhnya.",
  ["KK て形 ＋ しまいました／しまった"],
  [("エアコンのリモコンを忘[わす]れてしまいました。", "Saya (tidak sengaja) lupa remot AC."),
   ("ごめん、パン、食[た]べてしまった。", "Maaf, rotinya (tak sengaja) kumakan.")])

# ---------------- BAB 12 ----------------
P(12, "Vちゃった／Vじゃった", "(Tidak sengaja) ... (santai)",
  "Versi lisan dari ～てしまった: ～てしまった → ～ちゃった, ～でしまった → ～じゃった.",
  ["KK て形（～て）＋ ちゃった", "KK て形（～で）＋ じゃった"],
  [("スマホを落[お]としちゃったんです。", "HP-nya (nggak sengaja) jatuh."),
   ("宿題[しゅくだい]、忘[わす]れちゃった。", "PR-nya ketinggalan.")])

P(12, "Vる まで", "Sampai ...",
  "",
  ["KK bentuk kamus ＋ まで", "KB ＋ まで"],
  [("荷物[にもつ]が届[とど]くまで、2日[ふつか]しかかかりませんでした。", "Sampai paketnya tiba, cuma butuh 2 hari."),
   ("パソコンが直[なお]るまで、どのぐらいかかりますか。", "Sampai komputernya selesai diperbaiki, butuh berapa lama?")])

P(12, "N に よって Vられました", "Dibuat/didirikan oleh ...",
  "Pasif untuk karya, penemuan, bangunan (pembuat ditandai によって).",
  ["KB ＋ は ＋ pembuat ＋ に よって ＋ KK pasif"],
  [("マイクロソフトはビル・ゲイツによって作[つく]られました。", "Microsoft didirikan oleh Bill Gates."),
   ("「太陽[たいよう]の塔[とう]」は1970年[ねん]に岡本太郎[おかもとたろう]によって作[つく]られました。", "'Menara Matahari' dibuat oleh Okamoto Taro tahun 1970.")])

P(12, "Vやすい／Vにくい", "Mudah ... / sulit ...",
  "",
  ["KK ます形（～ます）＋ やすい", "KK ます形（～ます）＋ にくい"],
  [("この説明[せつめい]はわかりやすいです。", "Penjelasan ini mudah dipahami."),
   ("この字[じ]は読[よ]みにくいです。", "Huruf ini sulit dibaca.")])

P(12, "N1 は N2 より KS／N2 より N1 の ほうが KS", "N1 lebih ... daripada N2",
  "Membandingkan dua hal.",
  ["KB1 ＋ は ＋ KB2 ＋ より ＋ KS ＋ です", "KB2 ＋ より ＋ KB1 ＋ の ほうが ＋ KS ＋ です"],
  [("ブキティンギはパダンより涼[すず]しいです。", "Bukittinggi lebih sejuk daripada Padang."),
   ("パダンよりブキティンギのほうが涼[すず]しいです。", "Dibanding Padang, Bukittinggi lebih sejuk.")])

# ---------------- BAB 13 ----------------
P(13, "Vて あります", "Sudah di-... (dan masih begitu)",
  "Keadaan hasil aksi seseorang yang disengaja (KK transitif). Untuk KK intransitif pakai ～ています.",
  ["KB ＋ が ＋ KK(transitif) て形 ＋ あります"],
  [("ドアが開[あ]けてあります。", "Pintunya sudah dibuka (sengaja, masih terbuka)."),
   ("壁[かべ]に注意[ちゅうい]が書[か]いてあります。", "Di dinding tertulis peringatan.")],
  note="✘ ドアが開いてあります. Intransitif: ドアが開いています (pintunya terbuka).")

P(13, "N だけじゃなくて、N も", "Bukan hanya ..., ... juga",
  "だけでなく lebih formal (tulisan), だけじゃなくて lebih lisan.",
  ["KB ＋ だけじゃなくて／だけでなく ＋ KB ＋ も"],
  [("本[ほん]だけじゃなくて、CDも借[か]りられます。", "Bukan hanya buku, CD juga bisa dipinjam."),
   ("ここは子[こ]どもだけでなく、大人[おとな]も利用[りよう]できます。", "Tempat ini bisa dipakai bukan hanya anak-anak, orang dewasa juga.")])

P(13, "～ても／～でも", "Meskipun ... / ... pun",
  "Hasilnya tetap sama walaupun kondisinya berbeda. Dengan kata tanya: どこで～ても (di mana pun), 何を～ても (apa pun).",
  ["KK て形 ＋ も", "KK ない（～ない）＋ くても", "KSい（～い）＋ くても", "KSな／KB ＋ でも"],
  [("たくさん漢字[かんじ]を書[か]いても、全然[ぜんぜん]覚[おぼ]えません。", "Meskipun menulis banyak kanji, sama sekali tidak hafal."),
   ("どこから乗[の]っても、200円[にひゃくえん]です。", "Naik dari mana pun, 200 yen.")])

# ---------------- BAB 14 ----------------
P(14, "～く／～に V（副詞的[ふくしてき]）", "Melakukan ... dengan (cara) ...",
  "Kata sifat diubah jadi keterangan cara.",
  ["KSい（～い）＋ く ＋ KK", "KSな ＋ に ＋ KK"],
  [("一生懸命[いっしょうけんめい]に勉強[べんきょう]します。", "Belajar dengan sungguh-sungguh."),
   ("早[はや]く起[お]きてください。", "Tolong bangun cepat.")])

# ---------------- BAB 15 ----------------
P(15, "Vた まま", "Masih dalam keadaan ... (dibiarkan)",
  "Keadaan dibiarkan terus tanpa diubah.",
  ["KK た形 ＋ まま"],
  [("電気[でんき]をつけたまま、寝[ね]ました。", "Saya tidur dengan lampu masih menyala."),
   ("会議室[かいぎしつ]の電気[でんき]がついたままですよ。", "Lampu ruang rapat masih menyala, loh.")],
  note="そのまま = begitu saja (tanpa diubah).")

P(15, "KS＋さ", "Tingkat ... (KS → KB)",
  "Mengubah kata sifat jadi kata benda ukuran.",
  ["KSい（～い）＋ さ（大きい → 大きさ）", "KSな ＋ さ（便利 → 便利さ）"],
  [("このかばんの大[おお]きさはちょうどいいです。", "Ukuran tas ini pas.")])

P(15, "～のに／～に（いい・便利・役に立つ・使う）", "Bagus/praktis/berguna/dipakai untuk ...",
  "Menyatakan kegunaan/tujuan.",
  ["KB ＋ は ＋ KK kamus ＋ の ＋ に ＋ いい／便利／役に立つ／使う", "KB ＋ は ＋ KB ＋ に ＋ いい／便利／役に立つ"],
  [("このかばんは軽[かる]くて、旅行[りょこう]するのに便利[べんり]です。", "Tas ini ringan, praktis untuk jalan-jalan."),
   ("日本語[にほんご]は日本[にほん]の生活[せいかつ]に役[やく]に立[た]ちます。", "Bahasa Jepang berguna untuk hidup di Jepang."),
   ("このはさみは花[はな]を切[き]るのに使[つか]います。", "Gunting ini dipakai untuk memotong bunga.")])

# ---------------- BAB 16 ----------------
P(16, "命令形[めいれいけい]／禁止形[きんしけい]", "Bentuk perintah kasar / larangan kasar",
  "Hanya untuk situasi darurat, teman sangat akrab, atau tanda/aba-aba. Larangan: KK bentuk kamus + な.",
  ["KK1: ～い段 → ～え段（行け、待て）", "KK2: ～ます → ろ（食べろ）", "KK3: しろ、来い", "Larangan: KK kamus ＋ な（行くな、食べるな）"],
  [("逃[に]げろ！", "Lari!"),
   ("ここに入[はい]るな。", "Jangan masuk ke sini!")])

P(16, "～ても／～くても／～でも（逆接）", "Meskipun ..., (tetapi) ...",
  "Hasil berlawanan dengan dugaan.",
  ["KK て形 ＋ も", "KSい（～い）＋ くても", "KSな／KB ＋ でも"],
  [("冬[ふゆ]は寒[さむ]くても、雪[ゆき]がきれいです。", "Meskipun musim dingin dingin, saljunya indah."),
   ("何度[なんど]読[よ]んでも、覚[おぼ]えられません。", "Berapa kali pun dibaca, tetap tidak hafal.")])

P(16, "～か どうか", "Apakah ... atau tidak",
  "Pertanyaan ya/tidak yang disisipkan ke kalimat.",
  ["KK／KSい bentuk biasa ＋ かどうか", "KSな／KB ＋ かどうか（tanpa だ）", "＋ わかりません／知っていますか／確認してください"],
  [("その店[みせ]が開[あ]いているかどうか、わかりません。", "Saya tidak tahu apakah toko itu buka atau tidak."),
   ("もうきれいかどうか、確認[かくにん]してください。", "Tolong cek apakah sudah bersih atau belum.")])

# ---------------- BAB 17 ----------------
P(17, "～ように なります", "Menjadi (bisa) ...",
  "Perubahan kemampuan/kebiasaan. Dengan potensial = jadi bisa; dengan KK kamus = jadi (terbiasa) melakukan.",
  ["KK 可能形 kamus ＋ ように なります", "KK kamus ＋ ように なります", "KK ない（～ない）＋ く なります（jadi tidak）"],
  [("毎日[まいにち]練習[れんしゅう]したら、泳[およ]げるようになりますよ。", "Kalau latihan tiap hari, kamu akan jadi bisa berenang."),
   ("日本[にほん]に来[き]て、納豆[なっとう]を食[た]べるようになりました。", "Setelah ke Jepang, saya jadi (biasa) makan natto.")])

P(17, "～に／～く なります（復習）", "Menjadi ...",
  "Ulasan perubahan keadaan.",
  ["KB／KSな ＋ に なります", "KSい（～い）＋ く なります"],
  [("歌手[かしゅ]になりたいです。", "Saya ingin jadi penyanyi."),
   ("お腹[なか]がいっぱいになりました。", "Perut jadi kenyang.")])

P(17, "なかなか～ない", "Tidak kunjung ...",
  "",
  ["なかなか ＋ KK negatif"],
  [("バスがなかなか来[こ]ないんです。", "Busnya nggak datang-datang.")])

# ---------------- BAB 18 ----------------
P(18, "意向形[いこうけい]", "Bentuk ajakan santai (～よう)",
  "Versi santai dari ～ましょう.",
  ["KK1: ～い段 → ～お段 ＋ う（行こう、飲もう）", "KK2: ～ます → よう（食べよう）", "KK3: しよう、来よう"],
  [("川[かわ]で泳[およ]ごう。", "Ayo berenang di sungai."),
   ("水[みず]を飲[の]もう。", "Ayo minum air.")])

P(18, "Vよう と 思[おも]っています", "Berencana/berniat ... (belum pasti)",
  "Niat yang sudah dipikirkan tapi belum konkret (±50–60%).",
  ["KK 意向形 ＋ と ＋ 思います／思っています"],
  [("たくさんお金[かね]を稼[かせ]ごうと思[おも]っています。", "Saya berniat menghasilkan banyak uang."),
   ("自分[じぶん]の会社[かいしゃ]を作[つく]ろうと思[おも]っています。", "Saya berniat mendirikan perusahaan sendiri.")])

P(18, "Vる つもり／Vる 予定[よてい]／N の 予定", "Berencana / sudah dijadwalkan",
  "つもり = niat pribadi (±70–80%). 予定 = sudah terjadwal/pasti (±90–95%), tidak ada bentuk negatif ～ない予定 yang umum.",
  ["KK kamus／ない ＋ つもりです", "KK kamus ＋ 予定です", "KB ＋ の ＋ 予定です／予定があります"],
  [("来月[らいげつ]結婚[けっこん]する予定[よてい]です。", "Bulan depan dijadwalkan menikah."),
   ("旅行[りょこう]の予定[よてい]があります。", "Ada rencana jalan-jalan.")],
  tabel=[{"j": "Tingkat kepastian rencana", "h": ["pola", "contoh", "kepastian"], "r": [
    ["～たい", "行[い]きたい", "baru keinginan (±30%)"], ["～ようと思う", "行[い]こうと思[おも]う", "berniat (±50–60%)"],
    ["～つもり", "行[い]くつもり", "sudah disusun (±70–80%)"], ["～予定", "行[い]く予定[よてい]", "sudah terjadwal (±90–95%)"]]}])

P(18, "Vて あげます／もらいます／くれます", "Memberi/menerima bantuan (aksi)",
  "Pola memberi-menerima untuk AKSI (bukan barang). Aturan arah sama dengan あげる・もらう・くれる (初級1 Bab 17).",
  ["Pemberi は ＋ penerima に ＋ KK て形 ＋ あげます", "Penerima は ＋ pemberi に ＋ KK て形 ＋ もらいます", "Pemberi が ＋ (私に) ＋ KK て形 ＋ くれます"],
  [("私[わたし]は彼女[かのじょ]に花[はな]を買[か]ってあげました。", "Saya membelikan dia bunga."),
   ("先生[せんせい]に日本語[にほんご]を教[おし]えてもらいました。", "Saya diajari bahasa Jepang oleh guru."),
   ("兄[あに]が母[はは]にお土産[みやげ]を買[か]ってくれました。", "Kakak membelikan ibu oleh-oleh.")])

P(18, "ぜひ", "Pasti/sangat ingin ...",
  "Menegaskan keinginan atau rekomendasi dengan antusias.",
  ["ぜひ ＋ ～たい", "ぜひ ＋ ～てください"],
  [("日本[にほん]に来[き]たら、ぜひラーメンを食[た]べたいです。", "Kalau ke Jepang, saya sangat ingin makan ramen."),
   ("このラーメン、ぜひ食[た]べてみてください。", "Ramen ini, cobalah!")])
