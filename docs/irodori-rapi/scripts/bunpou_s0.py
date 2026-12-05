# Bunpou Irodori 入門 — dirangkum satu-satu dari slide 文法ノート di PPT resmi
# (data/jft/ppt/ir0-XX, © The Japan Foundation). Bab 1–2 tidak punya 文法ノート;
# isinya ungkapan dasar dari slide bab tersebut.
S0 = []
def P(bab, pola, arti, penjelasan, rumus, contoh, note="", tabel=None):
    S0.append(dict(bab=bab, pola=pola, arti=arti, penjelasan=penjelasan, rumus=rumus, contoh=contoh, note=note, tabel=tabel))

P(1, "あいさつ（salam）", "Salam sehari-hari",
  "Bab 1 tidak punya 文法ノート. Yang dipelajari adalah salam. Tambahkan ございます／ます untuk atasan atau orang yang belum akrab; ke teman cukup bentuk pendek.",
  ["salam ＋ ございます → sopan", "salam saja → akrab"],
  [("おはようございます。", "Selamat pagi."), ("こんにちは。／こんばんは。", "Selamat siang. / Selamat malam."), ("A：ありがとうございます。B：いいえ。", "A: Terima kasih. B: Sama-sama."), ("お先[さき]に失礼[しつれい]します。／お疲[つか]れさまでした。", "Saya pulang duluan. / Terima kasih atas kerja kerasnya.")])
P(2, "ことばの ～てください（ungkapan kelas）", "Tolong ... (di kelas)",
  "Bab 2 tidak punya 文法ノート. Ungkapan kelas ini dihafal saja sebagai frasa; bentuk ～てください dijelaskan di Bab 10.",
  ["KK bentuk て ＋ ください"],
  [("もう一度[いちど]、お願[ねが]いします。", "Tolong sekali lagi."), ("ゆっくり言[い]ってください。", "Tolong bicara pelan-pelan."), ("A：わかりましたか？B：はい、わかりました。／いいえ、わかりません。", "A: Sudah paham? B: Ya, paham. / Tidak, belum paham.")])

P(3, "N です／N1 は N2 です", "Saya N / N1 adalah N2",
  "です ditaruh setelah kata benda untuk membentuk kalimat. Di bab ini dipakai untuk menyebut nama sendiri: 【nama】です. Pola N1はN2です artinya N1 = N2. は adalah partikel topik (ditulis は, dibaca 'wa'). Hal yang sudah jelas dari konteks tidak perlu diucapkan: saat memperkenalkan diri, トンです lebih natural daripada 私はトンです.",
  ["KB ＋ です", "KB1 ＋ は ＋ KB2 ＋ です（N1 = N2）"],
  [("トンです。", "Saya Ton."), ("私[わたし]はマルシアです。", "Saya Marcia."), ("A：はじめまして。田中[たなか]です。よろしくお願[ねが]いします。B：パクです。よろしくお願[ねが]いします。", "A: Perkenalkan, saya Tanaka. Senang berkenalan. B: Saya Park. Senang berkenalan.")],
  note="は sebagai partikel dibaca 'wa', bukan 'ha'.")
P(3, "【tempat】から 来[き]ました", "Saya datang dari ...",
  "Menyatakan asal (negara/kota). から ditaruh setelah nama tempat. 来ました adalah bentuk lampau dari 来る (datang). Di bab ini hafalkan saja ～から来ました sebagai satu frasa.",
  ["tempat ＋ から ＋ 来ました"],
  [("ブラジルから来[き]ました。", "Saya berasal dari Brasil."), ("はじめまして。ニンです。ミャンマーから来[き]ました。", "Perkenalkan, saya Nin. Saya dari Myanmar.")])
P(3, "N は？", "Kalau N? / N-nya?",
  "Bertanya tentang suatu topik dengan singkat: cukup KB ＋ は？ dengan intonasi naik. Kalau menanyakan hal yang sama ke beberapa orang, cukup 【nama】さんは？ (Kalau ...-san?). Tambah お／ご di depan kata benda supaya sopan: お名前は？, ご出身は？",
  ["KB ＋ は？（intonasi naik）", "お／ご ＋ KB ＋ は？ → sopan"],
  [("A：お名前[なまえ]は？B：マルシアです。", "A: Siapa nama Anda? B: Marcia."), ("A：マルシアさん、ご出身[しゅっしん]は？B：ブラジルです。", "A: Marcia-san asalnya dari mana? B: Brasil."), ("A：ニンさんは？C：私[わたし]は、ミャンマーから来[き]ました。", "A: Kalau Nin-san? C: Saya dari Myanmar.")])
P(3, "S か？", "Kalimat tanya ...?",
  "Kalimat tanya dibuat dengan menambah か di akhir kalimat dan intonasi naik: 友だちです (pernyataan) → 友だちですか (pertanyaan). あなた (kamu) hampir tidak dipakai; sebut nama ＋さん, atau みなさん untuk banyak orang. Kalau sudah jelas siapa yang diajak bicara, tidak perlu menyebut apa pun.",
  ["kalimat ＋ か？", "【nama】さん（bukan あなた）"],
  [("みなさんは、友[とも]だちですか？", "Apakah kalian berteman?"), ("A：マイさんは、ベトナムからですか？B：はい、そうです。", "A: Mai-san dari Vietnam? B: Ya, benar."), ("A：日本語[にほんご]、わかりますか？B：はい、少[すこ]し、わかります。", "A: Paham bahasa Jepang? B: Ya, sedikit.")],
  note="さん dipakai untuk laki-laki maupun perempuan, tapi tidak boleh untuk nama sendiri.")
P(3, "N も", "N juga",
  "も artinya 'juga / sama seperti'. Menggantikan は. Bentuk singkat: 私もです (Saya juga).",
  ["KB ＋ も ＋ ...", "私もです（saya juga）"],
  [("ケマラさんも、ベトナムからですか？", "Kemala-san juga dari Vietnam?"), ("A：フローリさん、お国[くに]は？B：フィリピンから来[き]ました。A：ジェインさんは？C：私[わたし]もフィリピンです。", "A: Flori-san, negaranya? B: Dari Filipina. A: Jane-san? C: Saya juga Filipina.")])
P(3, "N じゃないです", "Bukan N",
  "Bentuk negatif kalimat kata benda: ～です → ～じゃないです. じゃ dipakai dalam lisan; dalam tulisan menjadi では. Ada 2 bentuk negatif: Nじゃないです dan Nじゃありません.",
  ["KB ＋ じゃないです", "KB ＋ じゃありません（lebih formal）", "tulisan: KB ＋ ではありません"],
  [("ベトナムじゃないです。", "Saya bukan dari Vietnam."), ("A：フィリピンからですか？B：いいえ、フィリピンじゃないです。ベトナムから来[き]ました。", "A: Dari Filipina? B: Bukan, saya dari Vietnam."), ("A：ソムチャイさんですか？B：私[わたし]は、ソムチャイじゃないです。サクチャイです。", "A: Somchai-san? B: Saya bukan Somchai. Saya Sakchai.")],
  tabel=[{"j":"Kalimat kata benda","h":["","Positif","Negatif"],"r":[["Lisan","ベトナムです","ベトナムじゃないです／じゃありません"],["Tulisan","ベトナムです","ベトナムではありません"]],"c":""}])

P(4, "N1 と N2", "N1 dan N2",
  "と (dan) menghubungkan beberapa kata benda secara berurutan. Hanya untuk kata benda, tidak untuk kalimat. Di bab ini dipakai saat memperkenalkan anggota keluarga.",
  ["KB1 ＋ と ＋ KB2（＋ と ＋ KB3 …）"],
  [("妻[つま]と子[こ]どもです。", "Ini istri dan anak saya."), ("私[わたし]の家族[かぞく]です。父[ちち]と母[はは]と姉[あね]です。", "Ini keluarga saya. Ayah, ibu, dan kakak perempuan.")])
P(4, "【kata tanya 疑問表現】ですか？", "... berapa / siapa / di mana?",
  "Pertanyaan dengan kata tanya: kata tanya ＋ ですか dengan intonasi naik. Di bab ini untuk menanyakan umur: 何歳ですか. いくつ artinya sama, tapi lebih sopan pakai おいくつですか. Dengan teman, ですか boleh dibuang: 何歳？. Pola ini juga dipakai dengan kata tanya lain: だれですか (siapa), どこですか (di mana).",
  ["kata tanya ＋ ですか？", "何歳ですか／おいくつですか（sopan）", "akrab: 何歳？"],
  [("A：何歳[なんさい]ですか？B：15歳[じゅうごさい]です。", "A: Berapa usiamu? B: 15 tahun."), ("A：おいくつですか？B：90歳[きゅうじゅっさい]です。", "A: Berapa usia Anda? B: 90 tahun."), ("A：何歳[なんさい]？B：ひ・み・つ。", "A: Umur berapa? B: Ra-ha-si-a.")],
  note="Bacaan umur khusus: 1歳 いっさい, 8歳 はっさい, 10歳 じゅっさい, 20歳 はたち.")
P(4, "【tempat】に 住[す]んでいます", "Tinggal di ...",
  "Menyatakan tempat tinggal. に ditaruh setelah nama negara/kota. 住んでいます dari kata kerja 住む (bertempat tinggal); bentuk ～ています dibahas di 初級1, di sini hafalkan saja sebagai frasa. Untuk bertanya pakai どこに住んでいますか.",
  ["tempat ＋ に ＋ 住んでいます", "どこに住んでいますか？"],
  [("家族[かぞく]は、フィリピンに住[す]んでいます。", "Keluarga saya tinggal di Filipina."), ("A：どこに住[す]んでいますか？B：東京[とうきょう]に住[す]んでいます。", "A: Tinggal di mana? B: Di Tokyo."), ("A：ご家族[かぞく]は？B：家族[かぞく]は、ミャンマーに住[す]んでいます。", "A: Keluarga Anda? B: Keluarga saya tinggal di Myanmar.")])
P(4, "N1 の N2", "N2 milik/dari N1",
  "の menunjukkan hubungan antar kata benda. (1) N1 menerangkan N2: 私の子ども (anak saya), 日本語の先生 (guru bahasa Jepang), 家族の写真 (foto keluarga). Bisa menyambung 3 kata benda atau lebih: 私の兄の友だち. (2) N1 = N2: ペットのジョン (John, hewan peliharaan saya), 妹のマリー (Marie, adik saya).",
  ["KB1 ＋ の ＋ KB2（N1 menerangkan N2）", "KB1 ＋ の ＋ KB2（N1 = N2）"],
  [("私[わたし]の母[はは]です。", "Ini ibu saya."), ("これは、私[わたし]の家族[かぞく]の写真[しゃしん]です。", "Ini foto keluarga saya."), ("A：これ、だれですか？B：私[わたし]の兄[あに]の友[とも]だちです。", "A: Ini siapa? B: Teman kakak laki-laki saya."), ("A：だれですか？B：妹[いもうと]のマリーです。", "A: Siapa itu? B: Marie, adik saya.")],
  note="Urutan Jepang kebalikan bahasa Indonesia: 私の母 = ibu saya.")

P(5, "N が 好[す]きです／N は 好[す]きじゃないです", "Suka N / tidak suka N",
  "Menyatakan hal yang disukai dan tidak disukai. 好き adalah kata sifat な (lihat Bab 7), diikuti です. Negatif: ～です → ～じゃないです (atau ～じゃありません). Objek ditandai が: 肉と野菜が好きです. Di kalimat negatif, objek biasanya sudah disebut sebelumnya sehingga が diganti は. Untuk bertanya pakai 何が好きですか.",
  ["KB ＋ が ＋ 好きです", "KB ＋ は ＋ 好きじゃないです／好きじゃありません", "KB（は）、好きですか？", "何が好きですか？"],
  [("肉[にく]と野菜[やさい]が好[す]きです。", "Saya suka daging dan sayuran."), ("私[わたし]は、魚[さかな]が好[す]きです。肉[にく]は好[す]きじゃないです。", "Saya suka ikan. Saya tidak suka daging."), ("A：肉[にく]、好[す]きですか？B：はい、好[す]きです。A：野菜[やさい]は？B：野菜[やさい]は好[す]きじゃないです。", "A: Suka daging? B: Ya, suka. A: Kalau sayuran? B: Sayuran tidak suka."), ("A：日本[にほん]の食[た]べ物[もの]、何[なに]が好[す]きですか？B：天[てん]ぷらが好[す]きです。", "A: Masakan Jepang apa yang Anda suka? B: Saya suka tempura.")],
  tabel=[{"j":"Rangkuman 好きです","h":["","Pola","Contoh"],"r":[["Positif","Nが好きです","魚が好きです。"],["Negatif","Nは好きじゃないです（Nは好きじゃありません）","肉は好きじゃないです。"],["Tanya","N（は）好きですか？","野菜、好きですか？"],["Tanya","何が好きですか？","日本の食べ物、何が好きですか？"]],"c":""}])
P(5, "N は、ちょっと…", "N agak... (menolak halus)",
  "Cara halus menyatakan hal negatif. Di bab ini dipakai untuk bilang tidak begitu suka makanan tertentu. ちょっと artinya 'sedikit'; ujung kalimatnya sengaja tidak diucapkan, maksudnya ちょっとだめです (tidak bisa) atau ちょっと苦手です (kurang suka).",
  ["KB ＋ は、ちょっと…"],
  [("わさびは、ちょっと…。", "Saya tidak begitu suka wasabi."), ("A：日本[にほん]の食[た]べ物[もの]、何[なに]が好[す]きですか？B：天[てん]ぷらが好[す]きです。A：刺身[さしみ]は？B：刺身[さしみ]は、ちょっと…。", "A: Masakan Jepang apa yang disukai? B: Tempura. A: Kalau sashimi? B: Sashimi agak...")])
P(5, "V-ますか？（bentuk マス）／V-る？（bentuk kamus）", "Mau ...? / Apakah ...?",
  "Bertanya memakai kata kerja, termasuk menawarkan sesuatu. Bentuk berakhiran ます (飲みます) disebut bentuk マス: sopan, untuk orang yang belum akrab atau lebih tua; tanya = tambah か. Bentuk dasar (飲む) disebut bentuk kamus: tanya cukup dengan intonasi naik (飲む？), dipakai dengan teman atau orang yang lebih muda. Di 入門 fokusnya bentuk マス; bentuk kamus cukup dipahami saat didengar. Menerima tawaran: はい、お願いします. Menolak: いえ、けっこうです. Memilih: nama minuman ＋ お願いします.",
  ["KK-ます ＋ か？（sopan）", "KK bentuk kamus ＋ ？（akrab）", "terima: はい、お願いします／tolak: いえ、けっこうです"],
  [("お茶[ちゃ]、飲[の]みますか？", "Mau minum teh?"), ("A：コーヒー、飲[の]みますか？B：はい、お願[ねが]いします。A：ミルクは？B：いえ、けっこうです。", "A: Mau minum kopi? B: Ya, mau. A: Susunya? B: Tidak, terima kasih."), ("A：何[なに]、飲[の]む？B：オレンジジュース、お願[ねが]いします。", "A: Mau minum apa? B: Jus jeruk, ya.")],
  tabel=[{"j":"Bentuk マス dan bentuk kamus","h":["Bentuk kamus","Bentuk マス","Arti"],"r":[["飲む","飲みます","minum"],["食べる","食べます","makan"],["する","します","melakukan"],["来る","来ます","datang"]],"c":"Aturan mengubah bentuk kamus → マス dipelajari di 初級1."}])
P(5, "N を V-ます", "(Melakukan) ... N",
  "Bentuk マス juga dipakai untuk menyatakan fakta atau kebiasaan; di bab ini kebiasaan sarapan. Objek ditaruh sebelum kata kerja dan ditandai を (ditulis を, dibaca 'o'). Dalam pertanyaan, を sering dihilangkan: 何、食べますか？, お茶、飲みますか？",
  ["KB ＋ を ＋ KK-ます"],
  [("シリアルを食[た]べます。", "Saya makan sereal."), ("A：朝[あさ]ご飯[はん]、いつも、何[なに]、食[た]べますか？B：ごはんとみそ汁[しる]を食[た]べます。", "A: Biasanya sarapan apa? B: Nasi dan sup miso."), ("私[わたし]は、パンと果物[くだもの]を食[た]べます。ジュースを飲[の]みます。", "Saya makan roti dan buah. Minumnya jus.")],
  note="を sebagai partikel dibaca 'o'.")
P(5, "（N は）V-ません／V-ないです", "Tidak ...",
  "Bentuk negatif kalimat kata kerja: ～ます → ～ません (食べます → 食べません). Di kalimat negatif, を biasanya diganti は (朝ご飯は). 食べないです = 食べません; ini bentuk ナイ dari bentuk kamus ＋ です (aturannya di 初級1). Di 入門 yang dilatih ～ません karena lebih mudah, tapi ～ないです lebih sering dipakai dalam lisan, jadi perlu dipahami saat didengar.",
  ["KK-ます → KK-ません", "KK bentuk ナイ ＋ です（lisan）", "objek を → は dalam kalimat negatif"],
  [("私[わたし]は、朝[あさ]ご飯[はん]は、あまり食[た]べません。", "Saya jarang sarapan."), ("私[わたし]も、食[た]べないです。", "Saya juga tidak (sarapan)."), ("A：朝[あさ]ご飯[はん]、何[なに]、食[た]べますか？B：朝[あさ]ご飯[はん]は、食[た]べません。A：私[わたし]も、食[た]べないです。コーヒーを飲[の]みます。", "A: Sarapan apa? B: Saya tidak sarapan. A: Saya juga tidak. Saya minum kopi.")],
  tabel=[{"j":"Kalimat kata kerja (non-lampau)","h":["","Pola","Contoh"],"r":[["Positif","V-ます","シリアルを食べます。"],["Tanya","V-ますか？","何、食べますか？"],["Negatif","V-ません／V-ないです","朝ご飯は、食べません／食べないです。"]],"c":""}])
P(5, "いつも／よく V-ます、あまり V-ません", "Selalu / sering / jarang (frekuensi)",
  "Menyatakan seberapa sering. いつも, よく, あまり adalah kata keterangan, ditaruh sebelum kata kerja; urutannya fleksibel: よくヨーグルトを食べます = ヨーグルトをよく食べます. あまり selalu dengan kalimat negatif, artinya jarang/tidak begitu.",
  ["いつも／よく ＋ KK-ます", "あまり ＋ KK-ません"],
  [("私[わたし]は、パンと、卵[たまご]と、ヨーグルトをよく食[た]べます。", "Saya sering makan roti, telur, dan yoghurt."), ("A：朝[あさ]ご飯[はん]、いつも、何[なに]、食[た]べますか？B：パンを食[た]べます。果物[くだもの]をよく食[た]べます。", "A: Biasanya sarapan apa? B: Roti. Saya juga sering makan buah."), ("A：卵[たまご]を食[た]べますか？B：卵[たまご]は、あまり食[た]べません。", "A: Makan telur? B: Saya jarang makan telur.")],
  note="あまり ＋ positif itu salah. Lebih lengkap di Bab 11.")

P(6, "N、お願[ねが]いします／ください", "Minta / pesan N",
  "Ungkapan untuk memesan sesuatu: sebut benda yang diinginkan, lalu tambah ください atau お願いします. お願いします adalah permohonan kepada lawan bicara, jadi lebih sopan daripada ください.",
  ["KB ＋、お願いします（lebih sopan）", "KB ＋、ください"],
  [("ホットコーヒー、お願[ねが]いします。", "Saya pesan kopi panas."), ("これ、ください。", "Saya minta yang ini."), ("店員[てんいん]：ご注文[ちゅうもん]は？客[きゃく]：ハンバーガーとコーラ、ください。", "Pelayan: Mau pesan apa? Pelanggan: Hamburger dan cola."), ("客[きゃく]：コーヒー、お願[ねが]いします。店員[てんいん]：ホットですか？アイスですか？客[きゃく]：アイス、お願[ねが]いします。店員[てんいん]：サイズは？客[きゃく]：L、お願[ねが]いします。", "Pelanggan: Kopi, ya. Pelayan: Panas atau es? Pelanggan: Es. Pelayan: Ukurannya? Pelanggan: L.")])
P(6, "N に します", "Pilih N / saya ambil N",
  "Menyatakan keputusan/pilihan. Di bab ini dipakai untuk bertanya dan menjawab mau makan apa. します adalah bentuk マス dari する; tambahkan に → ～にします. Untuk bertanya: 何にしますか？",
  ["KB ＋ に ＋ します", "何にしますか？"],
  [("私[わたし]は、うどんにします。", "Saya pilih udon."), ("A：何[なに]にしますか？B：私[わたし]は、カレーにします。A：飲[の]み物[もの]は？B：アイスコーヒーにします。", "A: Pilih apa? B: Saya pilih kari. A: Minumnya? B: Es kopi.")])
P(6, "N、【jumlah 数】お願[ねが]いします／ください", "Minta N sebanyak ...",
  "Memesan dengan menyebut jumlah. Untuk menghitung makanan/benda pakai ひとつ、ふたつ、みっつ… (bukan いち、に、さん). Jumlah disebut SETELAH nama benda: コーヒー2つ、お願いします (bukan 2つコーヒー).",
  ["KB ＋ jumlah ＋、お願いします／ください", "KB1 jumlah と、KB2 jumlah、お願いします"],
  [("生[なま]ビール3[みっ]つと、ウーロン茶[ちゃ]1[ひと]つ、お願[ねが]いします。", "Saya pesan 3 bir draft dan 1 teh oolong."), ("枝豆[えだまめ]2[ふた]つ、ください。", "Minta 2 porsi edamame."), ("客[きゃく]：すみません。コーヒー4[よっ]つ、ください。店員[てんいん]：ホットにしますか？アイスにしますか？客[きゃく]：ホットコーヒー3[みっ]つ、アイスコーヒー1[ひと]つ、お願[ねが]いします。", "Pelanggan: Permisi, minta 4 kopi. Pelayan: Panas atau es? Pelanggan: 3 kopi panas dan 1 es kopi.")],
  tabel=[{"j":"Hitungan benda umum","h":["1","2","3","4","5","6","7","8","9","10"],"r":[["ひとつ","ふたつ","みっつ","よっつ","いつつ","むっつ","ななつ","やっつ","ここのつ","とお"]],"c":"いくつ = berapa (buah)?"}])
P(6, "N（は）ありますか？", "Ada N?",
  "Menanyakan ada/tersedia tidaknya sesuatu; di bab ini untuk meminta sesuatu di restoran. あります adalah bentuk マス dari ある (keberadaan benda). Barang yang dicari dijadikan topik dengan は; は boleh dihilangkan.",
  ["KB ＋（は）＋ ありますか？"],
  [("マヨネーズ、ありますか？", "Ada mayones?"), ("客[きゃく]：すみません。店員[てんいん]：はい。客[きゃく]：取[と]り皿[ざら]、ありますか？店員[てんいん]：はい、お持[も]ちします。", "Pelanggan: Permisi. Pelayan: Ya. Pelanggan: Ada piring kecil? Pelayan: Baik, saya bawakan segera.")])

P(7, "ここは【tempat】です", "Di sini (adalah) ...",
  "Menerangkan suatu tempat; di bab ini dipakai saat mengajak berkeliling rumah dan menerangkan ruangannya. ここ adalah kata tunjuk untuk tempat pembicara dan lawan bicara berada.",
  ["ここ ＋ は ＋ tempat ＋ です"],
  [("ここは玄関[げんかん]です。", "Di sini genkan (area pintu masuk)."), ("ここはお風呂[ふろ]です。", "Di sini kamar mandi."), ("ここはソンさんの部屋[へや]です。どうぞ。", "Ini kamar Son-san. Silakan masuk.")])
P(7, "【tempat】に N が あります／【tempat】に N が【jumlah】あります", "Di ... ada N / ada N sebanyak ...",
  "Menjelaskan keberadaan benda; di bab ini ruangan dan fasilitas di rumah. に menunjukkan letak (ここに), が menunjukkan apa yang ada (階段が). Untuk menyebut jumlah, taruh bilangan sebelum あります: 4つあります.",
  ["tempat ＋ に ＋ KB ＋ が ＋ あります", "tempat ＋ に ＋ KB ＋ が ＋ jumlah ＋ あります"],
  [("ここに階段[かいだん]があります。", "Di sini ada tangga."), ("1階[いっかい]に部屋[へや]が4[よっ]つあります。", "Di lantai satu ada 4 kamar."), ("1階[いっかい]に、お風呂[ふろ]とトイレと台所[だいどころ]と食堂[しょくどう]があります。", "Di lantai satu ada kamar mandi, toilet, dapur, dan ruang makan."), ("2階[にかい]に部屋[へや]が3[みっ]つあります。", "Di lantai dua ada 3 kamar.")],
  note="あります untuk benda mati. Untuk orang/hewan pakai います (Bab 8).")
P(7, "（N は）ありません／ないです", "Tidak ada N",
  "ありません adalah negatif dari あります: tidak ada. Di bab ini untuk menjawab ～はありますか？. ないです artinya sama; dibentuk dari ない (negatif bentuk kamus ある) ＋ です. Di kalimat negatif, が pada Nがあります biasanya diganti は.",
  ["KB ＋ は ＋ ありません", "KB ＋ は ＋ ないです（lisan）"],
  [("トースターはありません。", "Tidak ada pemanggang roti."), ("ベッドはないです。", "Tidak ada tempat tidur."), ("A：部屋[へや]にベッドはありますか？B：はい、あります。A：ふとんは？B：ふとんはありません。", "A: Di kamar ada tempat tidur? B: Ya, ada. A: Kalau futon? B: Futon tidak ada."), ("A：あのう、部屋[へや]にWi-Fi[ワイファイ]はありますか？B：ないです。", "A: Ehm, di kamar ada Wi-Fi? B: Tidak ada.")])
P(7, "ナA-です／イA-いです", "(Kondisi) ... (kata sifat)",
  "Kata sifat untuk menyatakan kondisi/tampilan; di bab ini menjelaskan rumah yang ditinggali. Kata sifat ada 2: kata sifat ナ (berakhiran ～な saat menerangkan kata benda) dan kata sifat イ (berakhiran ～い). Kalimat: ナA → buang な ＋ です (静かです); イA → langsung ＋ です (せまいです).",
  ["ナA（tanpa な）＋ です", "イA-い ＋ です"],
  [("家[いえ]は静[しず]かです。", "Rumahnya sepi."), ("ちょっとせまいです。", "Agak sempit."), ("A：家[いえ]はどうですか？B：ちょっと古[ふる]いです。A：そうですか。B：でも、とてもきれいです。", "A: Rumahnya seperti apa? B: Agak tua. A: Oh, begitu. B: Tapi sangat bersih.")],
  note="きれい adalah kata sifat ナ, bukan イ, meskipun berakhiran い. Diucapkan 'kiree'.")
P(7, "ナA-じゃないです／イA-くないです", "Tidak ... (kata sifat negatif)",
  "Kalimat negatif kata sifat; di bab ini untuk menjawab pertanyaan tentang tempat tinggal. ナA: ～です → ～じゃないです. イA: ～いです → ～くないです. Bisa juga ナA-じゃありません／イA-くありません.",
  ["ナA ＋ じゃないです／じゃありません", "イA-い → くないです／くありません"],
  [("アパートは、あまり静[しず]かじゃないです。", "Apartemen saya tidak begitu sepi."), ("寮[りょう]は広[ひろ]くないです。", "Asramanya tidak luas."), ("A：部屋[へや]は広[ひろ]いですか？B：はい、広[ひろ]いです。でも、きれいじゃないです。", "A: Kamarnya luas? B: Ya, luas. Tapi tidak bersih."), ("A：会社[かいしゃ]は大[おお]きいですか？B：いえ、あまり大[おお]きくないです。", "A: Perusahaannya besar? B: Tidak, tidak begitu besar.")],
  note="Pengecualian: いい → よくないです (bukan いくないです).",
  tabel=[{"j":"Kata sifat (non-lampau)","h":["Jenis","Positif","Negatif"],"r":[["ナA 静か","静かです","静かじゃないです／静かじゃありません"],["イA 広い","広いです","広くないです／広くありません"],["イA いい","いいです","よくないです"]],"c":""}])

P(8, "【tempat】で V-ます", "Melakukan ... di (tempat)",
  "で setelah kata benda tempat (ここで) menunjukkan tempat dilakukannya suatu aksi. Di bab ini dipakai saat menerangkan fungsi ruangan sambil berkeliling kantor.",
  ["tempat ＋ で ＋ KK-ます"],
  [("ここで着替[きが]えます。", "Anda bisa berganti baju di sini."), ("ここは食堂[しょくどう]です。ここで昼[ひる]ご飯[はん]を食[た]べます。", "Di sini kantin. Kita makan siang di sini.")],
  note="Bedakan: tempat ＋ に ＋ あります／います (keberadaan) vs tempat ＋ で ＋ KK (aksi).")
P(8, "【orang】は【tempat】に います", "(Orang) ada di ...",
  "Menjelaskan keberadaan orang; di bab ini untuk mencari seseorang atau memberi tahu posisinya di tempat kerja. いる (bentuk マス: います) untuk keberadaan orang. Orang dijadikan topik dengan は, tempatnya ditandai に. ～にいます bisa disederhanakan jadi ～です. Bertanya: ～は、どこにいますか？／～は、どこですか？",
  ["orang ＋ は ＋ tempat ＋ に ＋ います", "singkat: orang ＋ は ＋ tempat ＋ です", "～は、どこにいますか？／どこですか？"],
  [("山田[やまだ]さんは、食堂[しょくどう]にいます。", "Yamada-san ada di kantin."), ("A：田中[たなか]さんは、どこにいますか？B：会議室[かいぎしつ]です。", "A: Tanaka-san ada di mana? B: Di ruang rapat."), ("A：山下[やました]さんは？B：倉庫[そうこ]にいますよ。", "A: Yamashita-san? B: Ada di gudang.")])
P(8, "（【orang】は）いません／いないです", "(Orang) tidak ada",
  "いません adalah negatif dari います. いないです artinya sama: いない (negatif dari いる) ＋ です.",
  ["orang ＋ は ＋ いません／いないです"],
  [("辻[つじ]さんは、いませんね。", "Tsuji-san tidak ada, ya."), ("アマンダさん、いないですね。", "Amanda-san tidak ada, ya."), ("A：田中[たなか]さん、いますか？B：今[いま]、いません。たぶん、会議室[かいぎしつ]にいます。", "A: Tanaka-san ada? B: Sedang tidak ada. Mungkin di ruang rapat."), ("A：アンさん、いますか？B：いないですね。A：どこにいますか？B：ちょっとわかりません。", "A: An-san ada? B: Tidak ada. A: Ada di mana, ya? B: Maaf, saya tidak tahu.")])
P(8, "【benda】は ここ／そこ／あそこ に あります", "(Benda) ada di sini / situ / sana",
  "Menjelaskan letak benda; di bab ini alat tulis atau peralatan di tempat kerja. ある (bentuk マス: あります) untuk benda. Benda dijadikan topik dengan は, letaknya ditandai に. Kata tunjuk tempat: ここ = dekat pembicara, そこ = dekat lawan bicara, あそこ = jauh dari keduanya. ～にあります bisa disederhanakan jadi ～です. Bertanya: ～は、どこにありますか？／どこですか？",
  ["benda ＋ は ＋ ここ／そこ／あそこ ＋ に ＋ あります", "singkat: benda ＋ は ＋ ここ／そこ／あそこ ＋ です"],
  [("はさみは、そこにあります。", "Gunting ada di situ."), ("A：すみません。のり、ありますか？B：ここにあります。", "A: Maaf, lem ada di mana, ya? B: Di sini."), ("A：コピー機[き]は、どこにありますか？B：あそこです。", "A: Mesin fotokopi ada di mana? B: Di sana.")],
  tabel=[{"j":"ここ・そこ・あそこ","h":["Kata","Posisi"],"r":[["ここ","dekat pembicara"],["そこ","dekat lawan bicara"],["あそこ","jauh dari keduanya"],["どこ","di mana?"]],"c":""}])
P(8, "N の【posisi 位置】に あります", "Ada di (atas/dalam/bawah) N",
  "Menjelaskan letak sesuatu secara rinci, dihubungkan dengan benda lain: N の 上 (atas)／中 (dalam)／下 (bawah)／横 (sebelah) に あります.",
  ["KB ＋ の ＋ 上・中・下・横 ＋ に ＋ あります"],
  [("引[ひ]き出[だ]しの中[なか]にあります。", "Ada di dalam laci."), ("A：FAX[ファックス]は、どこにありますか。B：あそこです。コピー機[き]の横[よこ]です。", "A: Faksimile ada di mana? B: Di sana. Di sebelah mesin fotokopi."), ("A：ごみ箱[ばこ]、ありますか。B：そこです。机[つくえ]の下[した]にあります。", "A: Tempat sampah ada di mana? B: Di situ. Di bawah meja.")],
  tabel=[{"j":"あります・います","h":["","あります（ある）: benda tak bergerak","います（いる）: orang/hewan"],"r":[["Menjelaskan apa yang ada","ここに冷蔵庫があります。","あそこに猫がいます。"],["Bertanya di mana","のりはどこにありますか？","山田さんはどこにいますか？"],["Menjelaskan di mana","のりは引き出しの中にあります。","山田さんは食堂にいます。"]],"c":"Pola: tempat に N が あります／います ・ N は tempat に あります／います"}])

P(9, "【waktu】に／【waktu】ごろ V-ます", "(Melakukan) pada jam ... / sekitar jam ...",
  "Menyatakan waktu; di bab ini jam bangun dan tidur. に setelah waktu = tepat pada waktu itu (5時に). Kalau diganti ごろ = perkiraan saja (11時ごろ).",
  ["waktu ＋ に ＋ KK-ます（tepat）", "waktu ＋ ごろ ＋ KK-ます（kira-kira）", "何時に ＋ KK-ますか？"],
  [("5時[ごじ]に起[お]きます。", "Saya bangun pukul 5."), ("11時[じゅういちじ]ごろ寝[ね]ます。", "Saya tidur sekitar pukul 11."), ("A：朝[あさ]、何時[なんじ]に起[お]きますか？B：7時[しちじ]15分[じゅうごふん]に起[お]きます。A：夜[よる]は、何時[なんじ]に寝[ね]ますか？B：だいたい、12時[じゅうにじ]ごろです。", "A: Pagi bangun jam berapa? B: Jam 7.15. A: Malam tidur jam berapa? B: Biasanya sekitar jam 12.")],
  tabel=[{"j":"Jam (～時) dan menit (～分)","h":["","1","2","3","4","5","6","7","8","9","10"],"r":[["時","いちじ","にじ","さんじ","よじ","ごじ","ろくじ","しちじ","はちじ","くじ","じゅうじ"],["分","いっぷん","にふん","さんぷん","よんぷん","ごふん","ろっぷん","ななふん","はっぷん","きゅうふん","じゅっぷん"]],"c":"30分 = 半（はん）. 何時 = jam berapa, 何分 = menit berapa."}])
P(9, "【waktu】から【waktu】まで", "Dari jam ... sampai jam ...",
  "Menyatakan waktu mulai dan selesai; di bab ini untuk menjelaskan jadwal kegiatan. から = dari (awal), まで = sampai (akhir).",
  ["waktu1 ＋ から ＋ waktu2 ＋ まで", "何時からですか？／何時までですか？"],
  [("12時[じゅうにじ]から1時[いちじ]まで、昼休[ひるやす]みです。", "Istirahat makan siang dari pukul 12 sampai 1."), ("A：仕事[しごと]は、何時[なんじ]からですか？B：朝[あさ]9時[くじ]からです。A：何時[なんじ]までですか？B：午後[ごご]6時[ろくじ]までです。", "A: Kerja mulai jam berapa? B: Dari jam 9 pagi. A: Sampai jam berapa? B: Sampai jam 6 sore.")])
P(9, "【hari dan waktu】が いいです", "(Hari/jam) ... saya bisa",
  "Bertanya dan menjawab kapan waktu yang memungkinkan. いいです = waktu itu cocok dengan jadwal. Hari/tanggal/jam ditandai が (土曜日が, 6時が). Bertanya pakai いつ (kapan) atau 何時 (jam berapa). Kalau tidak bisa: ～はだめです atau ～はちょっと….",
  ["hari／jam ＋ が ＋ いいです", "いつ／何時 ＋ が ＋ いいですか？", "tidak bisa: ～は、ちょっと…／～はだめです"],
  [("私[わたし]は、土曜日[どようび]がいいです。", "Saya bisa hari Sabtu."), ("A：ご飯[はん]、いつがいいですか？B：土曜日[どようび]がいいです。A：何時[なんじ]がいいですか？6時[ろくじ]は？B：すみません。6時[ろくじ]はちょっと…。A：じゃあ、7時[しちじ]は？B：だいじょうぶです。", "A: Kapan bisa makan malam? B: Hari Sabtu. A: Jam berapa? Jam 6? B: Maaf, jam 6 tidak bisa. A: Kalau jam 7? B: Bisa.")])

P(10, "V-てください／V-て／V-てくれる？", "Tolong ... (permintaan)",
  "Memberi instruksi atau meminta orang lain melakukan sesuatu; di bab ini permintaan pekerjaan di tempat kerja. Memakai bentuk テ (bentuk kata kerja berakhiran て). Tiga pola: (1) ～てください: formal dan sopan. (2) ～て: bentuk informal (くださいnya dibuang), untuk teman atau yang posisinya lebih rendah. (3) ～てくれる？ dengan intonasi naik: permintaan kasual. Target 入門: memahami saat mendengar; aturan membuat bentuk テ dipelajari di 初級1.",
  ["KK-て ＋ ください（sopan）", "KK-て（akrab）", "KK-て ＋ くれる？（akrab, intonasi naik）"],
  [("ちょっと、手伝[てつだ]ってください。", "Maaf, bisa tolong sebentar?"), ("そこのドライバー、取[と]って。", "Ambilkan obeng itu!"), ("窓[まど]、閉[し]めてくれる？", "Bisa tolong tutup jendelanya?"), ("A：ここに、名前[なまえ]と電話[でんわ]番号[ばんごう]を書[か]いてください。B：はい、わかりました。", "A: Tolong tulis nama dan nomor telepon di sini. B: Baik."), ("A：すみません。塩[しお]、取[と]ってくれる？B：どうぞ。", "A: Maaf, bisa ambilkan garam? B: Silakan.")],
  tabel=[{"j":"Contoh bentuk テ (cukup dikenali)","h":["Bentuk kamus","Bentuk マス","Bentuk テ"],"r":[["書く","書きます","書いて"],["待つ","待ちます","待って"],["取る","取ります","取って"],["手伝う","手伝います","手伝って"],["閉める","閉めます","閉めて"],["する","します","して"],["来る","来ます","来て"]],"c":"Aturan lengkap bentuk テ ada di 初級1."}])
P(10, "N ですね（konfirmasi 確認）", "N, ya? (memastikan)",
  "Mengonfirmasi informasi; di bab ini memastikan isi instruksi. Tambahkan ですね pada hal yang ingin dipastikan; ね di akhir kalimat = minta konfirmasi. Kalau kurang paham jumlah atau waktunya, tanya lagi dengan いくつ (berapa banyak) atau 何時 (jam berapa).",
  ["KB ＋ ですね", "tanya ulang: いくつですか？／何時ですか？"],
  [("A：これ、コピー、30枚[さんじゅうまい]お願[ねが]い。B：はい、30[さんじゅう]ですね。", "A: Tolong fotokopi ini 30 lembar. B: Baik, 30 lembar, ya."), ("A：これ、今日[きょう]の午後[ごご]5時[ごじ]までにお願[ねが]いします。B：はい、5時[ごじ]ですね。", "A: Tolong kerjakan ini sampai jam 5 sore hari ini. B: Baik, jam 5, ya."), ("A：会議[かいぎ]は、1時[いちじ]からです。B：すみません。何時[なんじ]ですか？A：1時[いちじ]。13時[じゅうさんじ]です。", "A: Rapat mulai jam 1. B: Maaf, jam berapa? A: Jam 1. Jam 13.00.")])
P(10, "N、貸[か]してください／借[か]りてもいいですか？／いいですか？／ありますか？", "Meminjam sesuatu",
  "Ungkapan untuk meminjam; di bab ini meminjam alat tulis atau perlengkapan di tempat kerja. (1) ～貸してください: tolong pinjamkan (貸す = meminjamkan). (2) 借りてもいいですか？: boleh saya pinjam? (借りる = meminjam); bentuk ～てもいいですか dipelajari di 初級1. (3) ～いいですか？: bentuk singkat sambil menunjuk benda (これ、いいですか？／のり、いいですか？). (4) ～ありますか？: punya ...? Sering dilanjut 借りてもいいですか？. Di bab ini cukup hafalkan keempat frasa ini.",
  ["KB ＋、貸してください", "借りてもいいですか？", "KB／これ ＋、いいですか？", "KB ＋、ありますか？"],
  [("ホチキス、貸[か]してください。", "Tolong pinjamkan stapler."), ("A：すみません。これ、いいですか？B：のり？いいよ。どうぞ。", "A: Maaf, boleh pinjam ini? B: Lem? Boleh, pakai saja."), ("A：あのう、電卓[でんたく]ありますか？B：ありますよ。A：借[か]りてもいいですか？B：どうぞ。", "A: Ehm, punya kalkulator? B: Punya. A: Boleh pinjam? B: Silakan.")],
  note="貸す (かす) = meminjamkan, 借りる (かりる) = meminjam. Jangan tertukar.")

P(11, "N は 何[なん]ですか？", "N-nya apa?",
  "何 (apa) bisa dipakai untuk bertanya berbagai topik: hal yang ingin diketahui dijadikan topik, lalu ～は何ですか？. Di bab ini untuk menanyakan hobi. Bacaan 何: (1) langsung diikuti ですか atau digabung dengan satuan → なん: 何歳, 何枚, 何年, 何月, 何日, 何曜日, 何時, 何分. (2) diikuti partikel → なに: 何を食べますか？, 何が好きですか？",
  ["KB ＋ は ＋ 何ですか？", "なん: 何です／何歳／何時…", "なに: 何を／何が…"],
  [("趣味[しゅみ]は、何[なん]ですか？", "Apa hobi Anda?"), ("A：趣味[しゅみ]は、何[なん]ですか？B：読書[どくしょ]です。", "A: Hobinya apa? B: Membaca."), ("A：スポーツは、何[なに]が好[す]きですか？B：サッカーが好[す]きです。", "A: Olahraga apa yang Anda suka? B: Sepak bola."), ("A：Smartphoneは、日本語[にほんご]で何[なん]ですか？B：スマホです。", "A: Smartphone bahasa Jepangnya apa? B: Sumaho.")])
P(11, "どんな N", "N yang seperti apa?",
  "どんな (seperti apa) ditaruh sebelum kata benda untuk meminta penjelasan tentang kata benda itu. Di bab ini untuk menanyakan jenis olahraga, film, musik, atau buku.",
  ["どんな ＋ KB ＋ が好きですか？／を ＋ KK-ますか？"],
  [("どんなスポーツが好[す]きですか？", "Anda suka olahraga apa?"), ("A：どんな映画[えいが]が好[す]きですか？B：アクション映画[えいが]が好[す]きです。", "A: Suka film apa? B: Film laga."), ("A：どんな本[ほん]を、よく読[よ]みますか？B：ミステリーが好[す]きです。", "A: Sering baca buku apa? B: Saya suka misteri.")])
P(11, "あまり ナA-じゃないです／イA-くないです（tingkatan 程度）", "Tidak begitu ...",
  "Menyatakan tingkatan, dipakai dengan kata sifat. あまり ＋ kata sifat negatif = tidak begitu. ぜんぜん = sama sekali tidak. Untuk tingkat tinggi pakai とても (Bab 7): ～がとても好きです, atau 大好き(な): ～が大好きです (sangat suka).",
  ["あまり ＋ ナA-じゃないです／イA-くないです", "ぜんぜん ＋ negatif（sama sekali tidak）", "とても ＋ positif／大好きです"],
  [("スポーツは、あまり好[す]きじゃないです。", "Saya tidak begitu suka olahraga."), ("A：趣味[しゅみ]は、何[なん]ですか？B：映画[えいが]です。ホラーが大好[だいす]きです。", "A: Hobinya apa? B: Film. Saya sangat suka film horor."), ("A：部屋[へや]は広[ひろ]いですか？B：ぜんぜん広[ひろ]くないです。でも、とてもきれいです。", "A: Kamarnya luas? B: Sama sekali tidak luas. Tapi sangat bersih.")])
P(11, "いつも／たいてい／よく／ときどき V-ます、あまり／ぜんぜん V-ません（frekuensi 頻度）", "Selalu / biasanya / sering / kadang / jarang / tidak pernah",
  "Menyatakan seberapa sering, dipakai dengan kata kerja. いつも (selalu), たいてい (umumnya), よく (sering) = frekuensi tinggi. ときどき (kadang-kadang) = sedang. あまり (tidak begitu) dan ぜんぜん (sama sekali) dipakai dengan kata kerja negatif = frekuensi rendah.",
  ["いつも／たいてい／よく／ときどき ＋ KK-ます", "あまり／ぜんぜん ＋ KK-ません"],
  [("休[やす]みの日[ひ]は、たいてい、映画[えいが]を見[み]ます。", "Umumnya saya menonton film di hari libur."), ("スポーツは、ぜんぜんしないね。", "Saya sama sekali tidak berolahraga."), ("A：休[やす]みの日[ひ]は、いつも、何[なに]をしますか？B：たいてい、うちでゆっくりします。ときどき、散歩[さんぽ]をします。", "A: Hari libur biasanya ngapain? B: Kebanyakan santai di rumah. Kadang jalan-jalan."), ("A：テレビを見[み]ますか？B：テレビは、あまり見[み]ません。", "A: Menonton TV? B: Saya jarang menonton TV.")],
  tabel=[{"j":"Frekuensi dan tingkatan (tinggi → rendah)","h":["","","","","","",""],"r":[["Frekuensi (＋KK)","いつも","たいてい","よく","ときどき","あまり","ぜんぜん"],["Tingkatan (＋KS)","とても","","","","あまり","ぜんぜん"]],"c":"あまり dan ぜんぜん selalu dengan bentuk negatif."}])
P(11, "【orang】と／【tempat】で V-ます", "(Melakukan) bersama ... / di ...",
  "と setelah orang = orang yang bersama-sama melakukan aktivitas. で setelah tempat = tempat dilakukannya aktivitas. Kata kerja selalu di akhir kalimat; unsur lain (kapan, dengan siapa, di mana) urutannya bebas.",
  ["orang ＋ と ＋ KK-ます", "tempat ＋ で ＋ KK-ます"],
  [("夫[おっと]と公園[こうえん]でテニスをします。", "Saya bermain tenis dengan suami di taman."), ("休[やす]みの日[ひ]は、ときどき、友[とも]だちと買[か]い物[もの]をします。", "Hari libur kadang saya belanja bersama teman."), ("夜[よる]は、うちで音楽[おんがく]を聞[き]きます。", "Malam hari saya mendengarkan musik di rumah."), ("日曜日[にちようび]は、いつも、子[こ]どもと外[そと]で遊[あそ]びます。", "Hari Minggu saya selalu bermain dengan anak di luar.")])

P(12, "【tanggal/waktu】に【tempat】で【acara】が あります", "Ada acara ... pada ... di ...",
  "Menyampaikan bahwa suatu acara akan diadakan. Waktu ditandai に (日曜日に, 12月20日に, 7時に); dalam lisan kadang dihilangkan. Kata waktu relatif seperti 明日 (besok), 今晩 (malam ini), 来週 (minggu depan) TIDAK pakai に. Tempat acara ditandai で (さくら公園で).",
  ["waktu ＋ に ＋ tempat ＋ で ＋ acara ＋ が ＋ あります", "明日／今晩／来週 ＋（tanpa に）"],
  [("日曜日[にちようび]に、さくら公園[こうえん]でタイフェスティバルがありますね。", "Hari Minggu ada Festival Thailand di Taman Sakura, ya."), ("12月[じゅうにがつ]20日[はつか]に、会社[かいしゃ]で忘年会[ぼうねんかい]があります。", "Tanggal 20 Desember ada pesta akhir tahun di kantor."), ("毎朝[まいあさ]、7時[しちじ]に朝礼[ちょうれい]があります。", "Setiap pagi jam 7 ada apel pagi."), ("A：明日[あした]、夏祭[なつまつ]りがありますね。B：そうですか。どこでありますか？A：中央[ちゅうおう]公園[こうえん]です。", "A: Besok ada festival musim panas, ya. B: Oh, ya? Di mana? A: Di Taman Chuuoo.")],
  tabel=[{"j":"Partikel tempat で dan に","h":["Partikel","Fungsi","Contoh"],"r":[["に","tempat tinggal","東京に住んでいます。"],["に","tempat keberadaan","食堂にあります。"],["で","tempat aksi/tindakan","公園でサッカーをします。"],["で","tempat pelaksanaan acara","中央公園で夏祭りがあります。"]],"c":"Pilihan で／に tergantung arti kata kerjanya. Perhatikan: acara がある pakai で, bukan に."}])
P(12, "N に 行[い]きます", "Pergi ke (acara) N",
  "Menyatakan tujuan pergi; di bab ini menanyakan apakah seseorang akan datang ke suatu acara. に setelah kata benda yang mewakili kegiatan/acara: 買い物 (belanja), 散歩 (jalan-jalan), 映画 (film), パーティー (pesta), 試合 (pertandingan). Biasanya dengan 行く.",
  ["KB (kegiatan/acara) ＋ に ＋ 行きます"],
  [("明日[あした]の忘年会[ぼうねんかい]に行[い]きますか？", "Besok Anda datang ke pesta akhir tahun?"), ("毎朝[まいあさ]、散歩[さんぽ]に行[い]きます。", "Setiap pagi saya pergi jalan-jalan."), ("あさって、友[とも]だちと映画[えいが]に行[い]きます。", "Lusa saya nonton film dengan teman."), ("A：田中[たなか]さんのサッカーの試合[しあい]に行[い]きますか？B：もちろんです。", "A: Mau nonton pertandingan sepak bola Tanaka-san? B: Tentu saja.")])
P(12, "V-ませんか？", "Maukah ...? (mengajak)",
  "Mengajak seseorang. Ubah akhir bentuk マス menjadi ～ませんか？ dengan intonasi naik. Di bab ini hanya dibahas 行きませんか？. Menolak dengan halus: ～はちょっと….",
  ["KK-ます → KK-ませんか？"],
  [("いっしょに行[い]きませんか？", "Maukah pergi bersama?"), ("A：これから、昼[ひる]ご飯[はん]に行[い]きます。いっしょに行[い]きませんか？B：いいですね。", "A: Saya mau makan siang. Mau ikut? B: Ya, mau."), ("A：日曜日[にちようび]、いっしょに買[か]い物[もの]に行[い]きませんか？B：すみません。日曜日[にちようび]はちょっと…。A：そうですか。じゃあ、また今度[こんど]。", "A: Hari Minggu mau belanja bareng? B: Maaf, hari Minggu tidak bisa. A: Oh, begitu. Lain kali, ya.")])
P(12, "V-ましょう", "Ayo ... / mari ...",
  "Menyarankan melakukan sesuatu bersama. Di bab ini dipakai untuk mengiyakan ajakan (行きましょう) atau mengusulkan lain kali setelah ajakan ditolak (また今度行きましょう). Juga untuk mendorong orang lain: 始めましょう (mari mulai), 休みましょう (mari istirahat).",
  ["KK-ます → KK-ましょう"],
  [("また今度[こんど]行[い]きましょう。", "Lain kali pergi lagi, yuk."), ("A：今度[こんど]、みんなで、ハイキングに行[い]きませんか？B：いいですね。行[い]きましょう。", "A: Nanti mau ikut hiking bareng? B: Boleh. Ayo!"), ("A：明日[あした]、みんなで、ご飯[はん]に行[い]きませんか？B：明日[あした]はちょっと…。A：そうですか。じゃあ、また今度[こんど]行[い]きましょう。", "A: Besok mau makan bareng? B: Besok tidak bisa. A: Oh, begitu. Lain kali, ya!")])
P(12, "V-に 行[い]きます", "Pergi untuk ...",
  "Menyatakan tujuan pergi dengan kata kerja; di bab ini untuk mengajak: V-に行きませんか？. Buang ます dari bentuk マス lalu tambah に: 食べます → 食べに. Sama dengan pola N に行きます, tapi kata bendanya diganti kata kerja. Yang sering dipakai: 食べに行く (pergi makan), 見に行く (pergi menonton), 聞きに行く (pergi mendengarkan). 飲みに行く artinya pergi minum minuman beralkohol.",
  ["KK-ます（buang ます）＋ に ＋ 行きます"],
  [("みんなで、いっしょに焼肉[やきにく]を食[た]べに行[い]きませんか？", "Mau pergi makan yakiniku bareng-bareng?"), ("A：金曜日[きんようび]の夜[よる]、ジャズを聞[き]きに行[い]きませんか？B：いいですね。", "A: Jumat malam mau pergi dengar jazz? B: Ya, mau."), ("A：今晩[こんばん]、飲[の]みに行[い]きませんか？B：すみません。今晩[こんばん]はだめです。", "A: Malam ini mau pergi minum? B: Maaf, malam ini tidak bisa.")])

P(13, "この【kendaraan】は【tempat】に 行[い]きますか？", "Apakah (kendaraan) ini ke ...?",
  "Menanyakan tujuan kendaraan; di bab ini untuk memastikan apakah bus/kereta menuju tempat yang ingin dituju. この (ini) ditaruh sebelum kata benda (このバス) untuk menunjuk sesuatu di depan pembicara. に (空港に) menunjuk tempat tujuan.",
  ["この ＋ kendaraan ＋ は ＋ tempat ＋ に ＋ 行きますか？"],
  [("このバスは、空港[くうこう]に行[い]きますか？", "Apakah bus ini menuju bandara?"), ("A：このバスは、マリンシティに行[い]きますか？B：ええ、行[い]きますよ。", "A: Bus ini ke Marine City? B: Ya, benar."), ("A：この電車[でんしゃ]は、東新宿[ひがししんじゅく]に行[い]きますか？B：あー、ちょっとわかりません。", "A: Kereta ini ke Higashi-Shinjuku? B: Wah, saya kurang tahu.")],
  tabel=[{"j":"Kegunaan partikel に (Bab 4–13)","h":["Fungsi","Contoh"],"r":[["tempat tinggal","東京に住んでいます。（Bab 4）"],["tempat keberadaan","1階に部屋が4つあります。（Bab 7）／山田さんは、食堂にいます。（Bab 8）"],["waktu","5時に起きます。（Bab 9）"],["tujuan","明日の忘年会に行きますか？／今晩、飲みに行きませんか？（Bab 12）"],["tempat tujuan","このバスは、空港に行きますか？（Bab 13）"]],"c":""}])
P(13, "ここは【tempat】ですか？", "Apakah di sini ...? / Ini di mana?",
  "Menanyakan tempat; di bab ini untuk memastikan nama halte/stasiun saat berada di bus atau kereta. ここ (di sini) untuk tempat sekarang; 次 (berikutnya) untuk pemberhentian berikutnya.",
  ["ここは ＋ tempat ＋ ですか？／ここは、どこですか？", "次は ＋ tempat ＋ ですか？"],
  [("ここは、どこですか？", "Ini di mana, ya?"), ("A：すみません。ここは、どこですか？B：大月[おおつき]です。終点[しゅうてん]です。", "A: Maaf, sekarang di mana? B: Ootsuki. Pemberhentian terakhir."), ("A：あのう、次[つぎ]は、小倉[こくら]ですか？B：いえ、次[つぎ]は、西小倉[にしこくら]です。小倉[こくら]は、その先[さき]です。", "A: Ehm, berikutnya Kokura? B: Bukan, berikutnya Nishi-Kokura. Kokura sesudahnya.")])
P(13, "【kendaraan】で 来[き]ます", "Datang naik ...",
  "Menyatakan alat transportasi. で = alat atau cara (バイクで = naik motor). Untuk jalan kaki pakai bentuk テ dari 歩く: 歩いて. Menanyakan cara: どうやって (bagaimana) atau 何で (naik apa). Untuk menuju suatu tempat pakai 行く: どうやって行きますか？",
  ["kendaraan ＋ で ＋ 来ます／行きます", "jalan kaki: 歩いて ＋ 来ます／行きます", "どうやって／何で ＋ 来ますか？／行きますか？"],
  [("バイクで来[き]ます。", "Saya datang naik motor."), ("A：家[いえ]から会社[かいしゃ]まで、どうやって来[き]ますか？B：バスと電車[でんしゃ]で来[き]ます。", "A: Dari rumah ke kantor naik apa? B: Naik bus dan kereta."), ("A：学校[がっこう]まで、何[なに]で来[き]ますか？B：毎日[まいにち]、歩[ある]いて来[き]ます。", "A: Ke sekolah naik apa? B: Setiap hari jalan kaki."), ("A：ここから空港[くうこう]まで、どうやって行[い]きますか？B：30番[さんじゅうばん]のバスで行[い]きます。", "A: Dari sini ke bandara bagaimana caranya? B: Naik bus nomor 30.")],
  tabel=[{"j":"Kegunaan partikel で","h":["Fungsi","Contoh"],"r":[["tempat aksi/kegiatan","公園で夫とテニスをします。"],["cara/alat","家から会社までバスで来ます。"]],"c":""}])
P(13, "【waktu/periode】かかります", "Makan waktu ...",
  "Menyatakan lamanya waktu; di bab ini waktu tempuh rumah ↔ tempat kerja. ～時 = pukul, ～時間 = ... jam (lamanya). ～分 bisa untuk keduanya: 7時10分 (pukul 7.10), 10分かかります (10 menit). Bertanya lama: どのぐらい／どのくらい (berapa lama). ぐらい = kira-kira. かかります (bentuk マス dari かかる) = waktu/uang yang diperlukan; bisa disederhanakan jadi です. Lamanya waktu juga bisa dipakai dengan kata kerja lain: 毎日、7時間寝ます.",
  ["waktu ＋（ぐらい）＋ かかります", "どのぐらい、かかりますか？", "～時（pukul）≠ ～時間（selama）"],
  [("1時間半[いちじかんはん]かかります。", "Membutuhkan waktu 1,5 jam."), ("A：家[いえ]から会社[かいしゃ]まで、どのぐらい、かかりますか？B：自転車[じてんしゃ]で20分[にじゅっぷん]、車[くるま]で10分[じゅっぷん]です。", "A: Dari rumah ke kantor berapa lama? B: Naik sepeda 20 menit, naik mobil 10 menit."), ("A：ここから空港[くうこう]まで、どのぐらい、かかりますか？B：バスで1時間[いちじかん]ぐらいかかります。", "A: Dari sini ke bandara berapa lama? B: Naik bus kira-kira 1 jam.")])
P(13, "【kendaraan】に 乗[の]ります／【tempat】で 降[お]ります／乗[の]り換[か]えます", "Naik / turun / pindah (kendaraan)",
  "Menjelaskan rute perjalanan. 乗る (naik): kendaraan ＋ に. 降りる (turun): tempat ＋ で, kendaraan ＋ を. 乗り換える (pindah/transit): tempat ＋ で, kendaraan baru ＋ に. (Slide 文法ノート ⑤ tidak ada di PPT; disusun dari latihan 形に注目 bab ini.)",
  ["kendaraan ＋ に ＋ 乗ります", "tempat ＋ で ＋ kendaraan ＋ を ＋ 降ります", "tempat ＋ で ＋ kendaraan ＋ に ＋ 乗り換えます"],
  [("ここから、12番[じゅうにばん]のバスに乗[の]ります。", "Dari sini naik bus nomor 12."), ("バスセンターで、バスを降[お]ります。5番[ごばん]のバスに乗[の]り換[か]えます。", "Turun dari bus di Bus Center. Pindah ke bus nomor 5."), ("さくら駅[えき]で、東西線[とうざいせん]に乗[の]り換[か]えます。", "Di Stasiun Sakura pindah ke jalur Touzai.")])
P(13, "【tempat】から【tempat】まで", "Dari ... sampai ...",
  "Menyatakan rentang jarak; di bab ini menjelaskan perjalanan dari satu tempat ke tempat lain. Dengan kata benda tempat, から = titik awal, まで = titik akhir. (Untuk waktu lihat Bab 9.)",
  ["tempat1 ＋ から ＋ tempat2 ＋ まで"],
  [("ここから新[しん]みなと駅[えき]まで、電車[でんしゃ]に乗[の]ります。", "Naik kereta dari sini sampai Stasiun Shin-Minato."), ("A：空港[くうこう]からホテルまで、どうやって行[い]きますか？B：シャトルバスに乗[の]ってください。", "A: Dari bandara ke hotel bagaimana caranya? B: Silakan naik shuttle bus.")])

P(14, "【tempat】に N（は）ありますか？", "Di ... ada N?",
  "Menanyakan adanya sesuatu; di bab ini dengan この近くに (di dekat sini) untuk mencari tempat seperti minimarket atau ATM. Untuk menanyakan lokasi lebih langsung: ～は、どこにありますか？／～は、どこですか？",
  ["tempat ＋ に ＋ KB ＋（は）＋ ありますか？", "KB ＋ は、どこにありますか？／どこですか？"],
  [("この近[ちか]くに、コンビニはありますか？", "Apakah ada minimarket di dekat sini?"), ("A：すみません。この近[ちか]くに、ATM[エーティーエム]はありますか？B：ええ、この先[さき]にありますよ。", "A: Maaf, ada ATM di dekat sini? B: Ya, ada di depan situ."), ("A：あのう、自動[じどう]販売機[はんばいき]は、どこにありますか？B：あっちです。", "A: Ehm, mesin penjual otomatis di mana? B: Di sana."), ("A：あのう、トイレは、どこですか？B：この奥[おく]です。", "A: Ehm, toilet di mana? B: Di dalam sana.")])
P(14, "N の【posisi 位置】に います", "(Saya) ada di (depan/samping/...) N",
  "Menjelaskan secara rinci posisi seseorang; di bab ini memberi tahu di mana kita berada saat janjian bertemu. Pakai nama tempat sebagai patokan (改札 gerbang tiket, コンビニ, インフォメーション) lalu posisinya: ～の前／横／中／後ろ (depan/samping/dalam/belakang). Akhir kalimat ～にいます atau disederhanakan ～です.",
  ["KB ＋ の ＋ 前・横・中・後ろ ＋ に ＋ います／です"],
  [("今[いま]、改札[かいさつ]の前[まえ]にいます。", "Sekarang saya di depan gerbang tiket."), ("A：今[いま]、どこにいますか？B：コンビニの中[なか]にいます。", "A: Sekarang di mana? B: Di dalam minimarket."), ("A：あのう、今[いま]、どこですか？B：インフォメーションの前[まえ]です。", "A: Ehm, sekarang di mana? B: Di depan bagian informasi.")])
P(14, "ナA-な N／イA-い N ですね", "N yang ..., ya (kesan)",
  "Menyatakan kesan tentang tempat. Kata sifat yang menerangkan kata benda ditaruh di depannya: ナA ＋ な ＋ N (にぎやかな通り), イA-い ＋ N (広い公園). 大きい dan 小さい adalah イA, tapi bisa juga 大きな／小さな ＋ N. Hati-hati: きれい adalah ナA → きれいな～.",
  ["ナA ＋ な ＋ KB ＋ ですね", "イA-い ＋ KB ＋ ですね"],
  [("にぎやかな通[とお]りですね。", "Jalannya ramai, ya."), ("広[ひろ]い公園[こうえん]ですね。", "Tamannya luas, ya."), ("A：ここは、中央[ちゅうおう]公園[こうえん]です。B：わあ、きれいな公園[こうえん]ですね。", "A: Ini Taman Chuuoo. B: Wah, taman yang indah, ya."), ("A：あそこに、古[ふる]い建物[たてもの]がありますね。何[なん]ですか？B：銀行[ぎんこう]です。", "A: Di sana ada bangunan tua, ya. Itu apa? B: Bank.")],
  tabel=[{"j":"Kata sifat ナ dan イ","h":["Jenis","Akhir kalimat (positif)","Akhir kalimat (negatif)","Menerangkan KB"],"r":[["ナA","にぎやかです","にぎやかじゃないです（じゃありません）","にぎやかな通り"],["イA","広いです／いいです","広くないです（くありません）／よくないです","広い公園／大きい・大きな建物"]],"c":"ナA: きれい, にぎやか, 静か, 有名. イA: 広い, せまい, 高い, 低い, 古い, 新しい, うるさい, きたない, いい, 大きい, 小さい."}])

P(15, "N が ほしいんですが", "Saya ingin/perlu N, ...",
  "Menyampaikan bahwa kita menginginkan sesuatu sambil meminta saran/respons; di bab ini untuk menanyakan tempat yang menjual barang yang dicari. ～んですが = menjelaskan keadaan diri dan meminta respons. Objek ほしい ditandai が (seperti 好き). Hafalkan ～がほしいんですが sebagai frasa. Menanyakan toko: どこで買えますか？ (買えます = bisa membeli; bentuk potensial dipelajari di 初級2, hafalkan saja). Menanyakan lokasi gerai ke pegawai: どこですか？／どこにありますか？／何階ですか？, atau cukup ～がほしいんですが….",
  ["KB ＋ が ＋ ほしいんですが、どこで買えますか？", "KB ＋ が ＋ ほしいんですが、どこにありますか？", "KB ＋ が ＋ ほしいんですが…"],
  [("電池[でんち]がほしいんですが、どこで買[か]えますか？", "Saya perlu baterai. Di mana bisa membelinya?"), ("延長[えんちょう]コードがほしいんですが…。", "Saya perlu sambungan kabel..."), ("A：ドライバーがほしいんですが、どこで買[か]えますか？B：ホームセンターにありますよ。", "A: Saya perlu obeng. Di mana bisa beli? B: Di home center ada."), ("客[きゃく]：ドライヤーがほしいんですが、どこにありますか？店員[てんいん]：3階[さんがい]でございます。", "Pelanggan: Saya perlu pengering rambut. Ada di sebelah mana? Pegawai: Di lantai 3."), ("客[きゃく]：すみません。USB[ユーエスビー]メモリがほしいんですが…。店員[てんいん]：あちらです。ご案内[あんない]します。", "Pelanggan: Maaf, saya mencari USB... Pegawai: Di sebelah sana. Mari saya antarkan.")])
P(15, "ナA-ですね／イA-いですね／ナA！／イA-い！", "... ya! / ...! (kesan)",
  "Menyatakan kesan; di bab ini kesan tentang barang saat berbelanja. Saat bicara dengan orang lain, ね sering ditambahkan untuk meminta persetujuan: ～ですね. Bisa juga ungkapan singkat tanpa ですね: かわいい！, すてき！. ～ですね hanya untuk bicara dengan orang lain, tidak dipakai saat bicara pada diri sendiri.",
  ["ナA ＋ ですね／イA-い ＋ ですね（ke lawan bicara）", "ナA！／イA-い！（seruan singkat）"],
  [("このコート、おしゃれですね。", "Mantel ini keren, ya."), ("この傘[かさ]、おもしろいですね。", "Payung ini menarik, ya."), ("このバッグ、かわいい！", "Tas ini lucu!"), ("A：この帽子[ぼうし]、どう？B：えー、ちょっと変[へん]ですね。", "A: Topi ini gimana? B: Hmm, agak aneh, ya."), ("A：このシャツ、かっこいい！B：本当[ほんとう]。それに、安[やす]いですね。", "A: Kemeja ini keren! B: Iya! Selain itu murah, ya.")])

P(16, "これ／それ／あれ（は）いくらですか？", "Ini / itu / yang di sana berapa harganya?",
  "Menunjuk barang dan menanyakan harganya. これ, それ, あれ adalah kata tunjuk benda; seperti ここ／そこ／あそこ (Bab 8), pilihannya tergantung posisi: これ = dekat pembicara, それ = dekat pendengar, あれ = jauh dari keduanya. いくら = berapa (harga).",
  ["これ／それ／あれ ＋（は）＋ いくらですか？"],
  [("これ、いくらですか？", "Ini berapa harganya?"), ("客[きゃく]：あれは、いくらですか？店員[てんいん]：ジャケットですか？15,000円[いちまんごせんえん]です。", "Pelanggan: Itu berapa? Pegawai: Jaket, ya? 15.000 yen."), ("A：これ、かわいいですね。B：本当[ほんとう]ですね。", "A: Ini lucu, ya? B: Iya, lucu banget."), ("A：それ、いいですね。サウスフェースのバッグ。B：あ、これですか？誕生日[たんじょうび]のプレゼントです。", "A: Itu bagus, ya. Tas South Face. B: Oh, ini? Ini hadiah ulang tahun.")])
P(16, "この／その／あの N", "N ini / itu / yang di sana",
  "Kalau kata tunjuk ditaruh SEBELUM kata benda, pakai この, その, あの (bukan これ, それ, あれ). Di bab ini untuk menunjuk produk tertentu dan menanyakan harganya.",
  ["この／その／あの ＋ KB"],
  [("そのカレンダー、いくらですか？", "Berapa harga kalender itu?"), ("客[きゃく]：あのバッグはいくらですか？店員[てんいん]：あれは、6,800円[ろくせんはっぴゃくえん]です。", "Pelanggan: Tas yang di sana berapa? Pegawai: Itu 6.800 yen."), ("客[きゃく]：すみません。その時計[とけい]を見[み]せてください。店員[てんいん]：はい。少々[しょうしょう]お待[ま]ちください。", "Pelanggan: Maaf, saya mau lihat jam itu. Pegawai: Baik. Mohon tunggu sebentar."), ("客[きゃく]：このお菓子[かし]、おいしいですか？店員[てんいん]：もちろんです。", "Pelanggan: Kue ini enak? Pegawai: Tentu saja.")],
  note="Kalau pembicara dan pendengar berdekatan: こ = dekat keduanya, そ = agak jauh, あ = jauh dari keduanya.",
  tabel=[{"j":"Kata tunjuk こ・そ・あ","h":["","Benda","Benda/orang","Tempat","Arah","Arah (kasual)"],"r":[["こ (dekat pembicara)","これ","この N","ここ","こちら","こっち"],["そ (dekat pendengar)","それ","その N","そこ","そちら","そっち"],["あ (jauh dari keduanya)","あれ","あの N","あそこ","あちら","あっち"],["ど (tanya)","どれ","どの N","どこ","どちら","どっち"]],"c":"こっち/そっち/あっち = ragam kasual dari こちら/そちら/あちら."}])
P(16, "【kuantitas】ずつ", "Masing-masing ...",
  "Menyatakan kuantitas saat berbelanja. Kalau membeli beberapa barang dengan jumlah yang sama, tambahkan ずつ setelah jumlah: ケーキとチーズケーキ、2個ずつ = 2 kue coklat dan 2 kue keju. ～個 adalah satuan untuk benda kecil.",
  ["KB1 と KB2、jumlah ＋ ずつ ＋ お願いします／ください"],
  [("チョコレートケーキとチーズケーキ、2個[にこ]ずつお願[ねが]いします。", "Saya ingin kue coklat dan kue keju, masing-masing 2 buah."), ("客[きゃく]：昆布[こんぶ]と、たらこと、梅[うめ]、3[みっ]つずつください。店員[てんいん]：はい、かしこまりました。", "Pelanggan: Minta kombu, tarako, dan plum, masing-masing tiga. Pegawai: Baik."), ("客[きゃく]：鶏肉[とりにく]と牛肉[ぎゅうにく]、300g[さんびゃくグラム]ずつお願[ねが]いします。店員[てんいん]：はい。少々[しょうしょう]お待[ま]ちください。", "Pelanggan: Daging ayam dan daging sapi masing-masing 300 g. Pegawai: Baik, mohon tunggu.")])

P(17, "V-ました／V-ませんでした", "Sudah ... / tidak ... (lampau)",
  "Menyatakan hal yang terjadi di masa lampau; di bab ini kegiatan saat hari libur. Positif: ～ます → ～ました. Negatif: ～ません → ～ませんでした. Kala kata kerja ada 2: lampau, dan non-lampau (kebiasaan/fakta sekarang serta masa depan).",
  ["KK-ます → KK-ました", "KK-ません → KK-ませんでした"],
  [("週末[しゅうまつ]は、何[なに]もしませんでした。家[いえ]でゆっくりしました。", "Akhir pekan saya tidak melakukan apa pun. Hanya bersantai di rumah."), ("土日[どにち]は、ジムで運動[うんどう]しました。", "Sabtu dan Minggu saya berolahraga di gym."), ("A：週末[しゅうまつ]は、何[なに]をしましたか？B：家[いえ]でテレビを見[み]ました。", "A: Akhir pekan ngapain? B: Menonton TV di rumah.")],
  tabel=[{"j":"Kata kerja: non-lampau dan lampau","h":["","Non-lampau","Lampau"],"r":[["Positif","V-ます：テレビを見ます。","V-ました：テレビを見ました。"],["Negatif","V-ません／V-ないです：テレビは、見ません。","V-ませんでした：テレビは、見ませんでした。"]],"c":""}])
P(17, "何[なに]も／どこにも V-ませんでした", "Tidak ... apa pun / tidak ke mana pun",
  "Menegaskan kalimat negatif; di bab ini untuk menjawab pertanyaan tentang kegiatan hari libur. 何も ＋ KK negatif = tidak melakukan apa pun. どこにも ＋ 行く negatif = tidak pergi ke mana pun.",
  ["何も ＋ KK-ませんでした", "どこにも ＋ 行きませんでした"],
  [("週末[しゅうまつ]は、何[なに]もしませんでした。", "Akhir pekan saya tidak melakukan apa pun."), ("私[わたし]は、どこにも行[い]きませんでした。", "Saya tidak pergi ke mana pun."), ("A：休[やす]みは、何[なに]をしましたか？B：何[なに]もしませんでした。家[いえ]でゆっくりしました。", "A: Hari libur ngapain? B: Nggak ngapa-ngapain. Santai di rumah."), ("A：連休[れんきゅう]は、どこに行[い]きましたか？B：どこにも行[い]きませんでした。家[いえ]で本[ほん]を読[よ]みました。", "A: Libur panjang ke mana? B: Tidak ke mana-mana. Membaca buku di rumah.")],
  note="何も／どこにも selalu dengan bentuk negatif.")
P(17, "ナA-でした／イA-かったです", "(Kesan) ... (lampau)",
  "Menyatakan kesan tentang hal di masa lampau; di bab ini kesan tentang kegiatan hari libur. ナA: ～です → ～でした. イA: ～いです → ～かったです. Khusus いい → よかったです. Menanyakan kesan: どうでしたか？",
  ["ナA ＋ でした", "イA-い → かったです（いい → よかったです）", "KB ＋ は、どうでしたか？"],
  [("「ゴジラ」は、まあまあでした。", "Film Godzilla lumayan."), ("国際[こくさい]フェスティバルは、とても楽[たの]しかったです。", "Festival internasional sangat menyenangkan."), ("A：テストはどうでしたか？B：とても大変[たいへん]でした。", "A: Bagaimana tesnya? B: Sangat sulit."), ("A：休[やす]みは、どうでしたか？B：ハイキングに行[い]きました。とても、よかったです。", "A: Bagaimana liburannya? B: Saya pergi hiking. Seru sekali."), ("A：映画[えいが]は、おもしろかったですか？B：いえ、いまいちでした。", "A: Filmnya seru? B: Tidak, biasa saja.")])
P(17, "N でした", "(Waktu itu) N",
  "Kalimat kata benda bentuk lampau, untuk kejadian di masa lampau: ～です → ～でした.",
  ["KB ＋ でした"],
  [("とてもいい天気[てんき]でした。", "Cuacanya sangat bagus."), ("昨日[きのう]は、父[ちち]の誕生日[たんじょうび]でした。みんなで、ケーキを食[た]べました。", "Kemarin ulang tahun ayah saya. Kami makan kue bersama."), ("カラオケに行[い]きました。でも、店[みせ]は休[やす]みでした。", "Saya pergi ke karaoke. Tapi tempatnya tutup."), ("A：天気[てんき]はどうでしたか？B：雨[あめ]でした。", "A: Bagaimana cuacanya? B: Hujan.")])
P(17, "N／ナA-じゃなかったです、イA-くなかったです", "Tidak ... (lampau negatif)",
  "Kalimat kata benda atau kata sifat bentuk lampau negatif; di bab ini untuk kesan/komentar tentang kejadian lampau. KB dan ナA: ～じゃないです → ～じゃなかったです. イA: ～くないです → ～くなかったです. なかったです bisa diganti ありませんでした: N-じゃありませんでした, ナA-じゃありませんでした, イA-くありませんでした.",
  ["KB／ナA ＋ じゃなかったです（じゃありませんでした）", "イA-い → くなかったです（くありませんでした）"],
  [("お客[きゃく]さんは、あまり多[おお]くなかったです。", "Pengunjungnya tidak begitu banyak."), ("温泉[おんせん]に入[はい]りました。でも、露天風呂[ろてんぶろ]じゃなかったです。", "Saya berendam di onsen, tapi bukan onsen outdoor."), ("A：富士山[ふじさん]に登[のぼ]りました。B：すごいですね。大変[たいへん]でしたか？A：いえ、あまり大変[たいへん]じゃなかったです。", "A: Saya mendaki Gunung Fuji. B: Hebat. Sulit? A: Tidak, tidak begitu sulit."), ("A：料理[りょうり]は、どうでしたか？B：あまりおいしくなかったです。", "A: Bagaimana masakannya? B: Tidak begitu enak.")],
  tabel=[{"j":"Bentuk lampau","h":["","Positif","Negatif"],"r":[["KB","Nでした：天気は雨でした。","Nじゃなかったです（Nじゃありませんでした）：昨日は、休みじゃなかったです。"],["ナA","ナA-でした：京都は、とてもきれいでした。","ナA-じゃなかったです（じゃありませんでした）：海は、あまりきれいじゃなかったです。"],["イA","イA-かったです：旅行は、とても楽しかったです。","イA-くなかったです（くありませんでした）：旅行は、あまり楽しくなかったです。"],["KK","V-ました：京都へ行きました。","V-ませんでした：休みは、何もしませんでした。"]],"c":""},
         {"j":"Rangkuman kata tanya 入門","h":["Kata tanya","Arti","Contoh"],"r":[["いくつ","umur / berapa buah","おいくつですか？（Bab 4）／枝豆、いくつですか？（Bab 6）"],["いくら","berapa harga","これ、いくらですか？（Bab 16）"],["いつ","kapan","ご飯、いつがいいですか？（Bab 9）"],["だれ","siapa","これ、だれですか？（Bab 4）"],["どう","bagaimana","家はどうですか？（Bab 7）／映画はどうでしたか？（Bab 17）"],["どうして","mengapa","どうしてですか？（Bab 18）"],["どうやって","bagaimana caranya","会社まで、どうやって来ますか？（Bab 13）"],["どこ","di mana","どこに住んでいますか？（Bab 4）"],["どちら","di mana (sopan)","どちらからですか？（Bab 3）"],["どのぐらい","berapa lama","空港まで、どのぐらいかかりますか？（Bab 13）"],["どんな","seperti apa","どんなスポーツが好きですか？（Bab 11）"],["何（なに／なん）","apa","何が好きですか？（Bab 5）／趣味は、何ですか？（Bab 11）"]],"c":""}])

P(18, "V-たいです", "Ingin ...",
  "Menyatakan keinginan; di bab ini hal yang ingin dilakukan saat libur atau di Jepang. Buang ます dari bentuk マス lalu tambah たいです: 買います → 買いたいです. ～たい mirip kata sifat ほしい, jadi objek を boleh diganti が: 炊飯器を買います → 炊飯器が買いたいです.",
  ["KK-ます（buang ます）＋ たいです", "objek ＋ が／を ＋ KK-たいです"],
  [("炊飯器[すいはんき]が買[か]いたいです。", "Saya ingin membeli penanak nasi."), ("日曜日[にちようび]は、家[いえ]でゆっくりしたいです。", "Hari Minggu saya ingin bersantai di rumah."), ("A：休[やす]みは、どうしますか？B：北海道[ほっかいどう]に行[い]きます。馬[うま]に乗[の]りたいです。", "A: Hari libur mau ngapain? B: Saya akan ke Hokkaido. Saya ingin naik kuda.")],
  note="～たいです untuk keinginan diri sendiri. Jangan dipakai untuk menawari atasan (×食べたいですか → lebih sopan 食べませんか).")
P(18, "どこか V-ます", "(Pergi) ke suatu tempat",
  "どこか (suatu tempat) dipakai kalau tempatnya tidak ditentukan secara spesifik. Bandingkan: どこ = di mana (tanya), どこか = suatu tempat, どこにも ＋ negatif = tidak ke mana pun. Begitu juga 何 = apa, 何か = sesuatu (dipelajari di 初級1), 何も ＋ negatif = tidak apa pun.",
  ["どこか ＋ KK-ます／KK-たいです", "どこにも ＋ KK negatif", "何か ＋ KK／何も ＋ KK negatif"],
  [("どこか旅行[りょこう]したいです。", "Saya ingin berwisata ke suatu tempat."), ("A：日曜日[にちようび]、いっしょにどこか行[い]きませんか？B：いいですね。", "A: Hari Minggu mau pergi ke suatu tempat bareng? B: Wah, ide bagus."), ("A：今度[こんど]の休[やす]み、どこか行[い]きたいですね。B：そうですね。", "A: Liburan nanti ingin pergi ke suatu tempat, ya. B: Iya, ya.")],
  tabel=[{"j":"どこ・どこか・どこにも／何・何か・何も","h":["Kata","Arti","Contoh"],"r":[["どこ","mana","今度の連休、どこに行きますか？"],["どこか","suatu tempat","今度の連休、どこか行きますか？／どこか行きたいです。"],["どこにも","tidak ... ke mana pun","連休は、どこにも行きません。家でゆっくりしたいです。"],["何","apa","今日の朝ご飯、何を食べましたか？"],["何か","sesuatu (初級1)","何か食べませんか？／何か食べたいです。"],["何も","tidak ... apa pun","朝ご飯は、何も食べませんでした。"]],"c":""}])
P(18, "S1。あと、S2。", "S1. Satu lagi / juga S2.",
  "Menghubungkan beberapa kalimat; di bab ini menyebut hal-hal yang ingin dilakukan di Jepang. あと (dan/juga) adalah konjungsi yang menunjukkan tambahan; sering dipakai dalam lisan.",
  ["Kalimat1。あと、Kalimat2。"],
  [("雪[ゆき]が見[み]たいです。あと、温泉[おんせん]に入[はい]りたいです。", "Saya ingin melihat salju. Saya juga ingin berendam di onsen."), ("A：日本[にほん]で何[なに]がしたいですか？B：おいしいおすしが食[た]べたいです。あと、ラーメンも食[た]べたいです。", "A: Di Jepang ingin ngapain? B: Ingin makan sushi enak. Juga ingin makan ramen."), ("客[きゃく]：すみません。枝豆[えだまめ]2[ふた]つ、唐揚[からあ]げ1[ひと]つ、お願[ねが]いします。店員[てんいん]：はい。客[きゃく]：あと、サラダもお願[ねが]いします。", "Pelanggan: Maaf, 2 edamame dan 1 karaage. Pegawai: Baik. Pelanggan: Salada juga, ya.")])
P(18, "【tempat】へ 行[い]きます", "Pergi ke ...",
  "へ setelah nama tempat menunjukkan arah. Ditulis へ, dibaca 'e'. Dipakai dengan kata kerja perpindahan: 行く (pergi), 来る (datang), 帰る (pulang). へ bisa diganti に: 京都へ行きたいです = 京都に行きたいです.",
  ["tempat ＋ へ／に ＋ 行きます・来ます・帰ります"],
  [("京都[きょうと]へ行[い]きたいです。", "Saya ingin pergi ke Kyoto."), ("A：日本[にほん]で、どこに行[い]きたいですか？B：沖縄[おきなわ]へ行[い]きたいです。", "A: Di Jepang ingin ke mana? B: Saya ingin ke Okinawa.")],
  note="へ sebagai partikel dibaca 'e'.",
  tabel=[{"j":"Hubungan kata kerja dan partikel","h":["Partikel","Fungsi","Contoh"],"r":[["を","objek","炊飯器を買います。（買う）"],["を","titik keberangkatan","バスセンターで、バスを降ります。（降りる）"],["へ","arah","京都へ行きます。（行く）"],["に","titik kedatangan/akhir","空港に行きますか？（行く）／新幹線に乗ります。（乗る）／温泉に入ります。（入る）／富士山に登ります。（登る）／友だちに会います。（会う）"]],"c":"Partikel ditentukan oleh kata kerjanya, jadi hafalkan kata kerja dan partikelnya sebagai satu kesatuan."}])
P(18, "S1。それから、S2。", "S1. Kemudian S2.",
  "Menyatakan beberapa peristiwa sesuai urutan waktu; di bab ini hal-hal yang dilakukan di tempat wisata. それから (kemudian) adalah konjungsi untuk menderetkan kegiatan secara berurutan.",
  ["Kalimat1。それから、Kalimat2。"],
  [("露天風呂[ろてんぶろ]に入[はい]りました。それから、温泉[おんせん]の近[ちか]くで、鶏[とり]の天[てん]ぷらを食[た]べました。", "Saya berendam di onsen outdoor. Kemudian makan tempura ayam di dekat onsen."), ("A：京都[きょうと]で、何[なに]をしましたか。B：お寺[てら]を見[み]ました。それから、おいしい日本[にほん]料理[りょうり]の店[みせ]に行[い]きました。", "A: Di Kyoto ngapain? B: Melihat-lihat kuil. Kemudian pergi ke restoran Jepang yang enak."), ("A：まず、テーブルの上[うえ]を片[かた]づけてください。それから、いすを並[なら]べてください。B：はい。", "A: Pertama, rapikan meja. Kemudian atur kursi. B: Baik.")])
P(18, "S1。それに、S2。／S1。でも、S2。", "Selain itu ... / tetapi ...",
  "Menyatakan beberapa kesan/komentar; di bab ini kesan tentang perjalanan wisata. それに (selain itu): kedua kalimat sejajar/searah. でも (tetapi): kedua kalimat berlawanan.",
  ["Kalimat1。それに、Kalimat2。（searah）", "Kalimat1。でも、Kalimat2。（berlawanan）"],
  [("気持[きも]ちよかったです。それに、景色[けしき]もきれいでした。", "Rasanya menyegarkan. Selain itu, pemandangannya pun indah."), ("おいしかったです。でも、ちょっと高[たか]かったです。", "Rasanya enak, tapi agak mahal."), ("A：料理[りょうり]はどうでしたか。B：とてもおいしかったです。それに、安[やす]かったです。", "A: Bagaimana masakannya? B: Sangat enak. Selain itu, murah."), ("A：温泉[おんせん]のホテルはどうでしたか。B：お風呂[ふろ]はよかったです。でも、食[た]べ物[もの]はあまりおいしくなかったです。", "A: Bagaimana hotel di onsen itu? B: Tempat berendamnya bagus. Tapi makanannya tidak begitu enak.")],
  tabel=[{"j":"Rangkuman konjungsi 入門","h":["Konjungsi","Arti","Contoh"],"r":[["あと","dan/juga","雪が見たいです。あと、温泉に入りたいです。（Bab 18）"],["そして","dan/kemudian","ペンギン、かわいかった！そして、クラゲもきれいでした。（Bab 17）"],["それから","kemudian/lalu","露天風呂に入りました。それから、鶏の天ぷらを食べました。（Bab 18）"],["それに","selain itu","気持ちよかったです。それに、景色もきれいでした。（Bab 18）"],["でも","tetapi","おいしかったです。でも、ちょっと高かったです。（Bab 18）"]],"c":""}])
