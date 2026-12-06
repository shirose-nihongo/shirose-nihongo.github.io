# Penjelasan versi Shirose — bab 35–50
from tulis_a import T
TULIS = {
# 35
'1-601': dict(p='～たいんですが dipakai untuk membuka permintaan atau pertanyaan dengan halus: "saya ingin …, (bagaimana caranya?)". Kalimat sengaja dibiarkan menggantung supaya lawan bicara menawarkan bantuan.', r=['[KK-ます]（buang ます）＋ たいんですが、～', '[KB] ＋ が ＋ [KK-たい] ＋ んですが'], n='Kelanjutan yang umum: どうすればいいですか／～てもいいですか.'),
'1-1302': dict(p='と setelah bentuk kamus = "kalau …, pasti/otomatis …". Dipakai untuk hasil yang selalu terjadi: cara pakai mesin, arah jalan, gejala alam.', r=['[KK kamus／ない] ＋ と、[hasil]'], n='Bagian hasil tidak boleh berupa keinginan, ajakan, atau perintah.'),
'2-801': dict(p='Pertanyaan bisa disisipkan di dalam kalimat lain. Pakai bentuk biasa ＋ か, lalu lanjutkan dengan 分かりません, 教えてください, 知っていますか, dll.', r=['[kata tanya] ＋ [bentuk biasa] ＋ か、～', '[KSな／KB] ＋ か（tanpa だ）'], n='Tanpa kata tanya pakai ～かどうか (bab 43).'),
'1-204': dict(p='Bentuk て bisa menyambung beberapa kegiatan berurutan. Hanya kata kerja terakhir yang menentukan waktu dan kesopanan.', r=['[KK-て]、[KK-て]、[KK-ます／ました]'], n='Urutan kalimat = urutan kejadian.'),
# 36
'2-301': dict(p='ので = "karena". Mirip から, tapi terdengar lebih halus dan objektif, cocok untuk alasan saat minta izin atau minta maaf.', r=['[KK／KSい biasa] ＋ ので、～', '[KSな／KB] ＋ な ＋ ので、～'], n='Dengan atasan, ので lebih aman daripada から.'),
'2-303': dict(p='Pola のは～です menyorot satu bagian kalimat sebagai jawaban inti: "yang …, adalah …".', r=['[bentuk biasa] ＋ のは ＋ [inti] ＋ です', '[KSな] ＋ な ＋ のは ＋ ～です'], n='Contoh: 一番好きなのは、夏です.'),
'2-401': dict(p='なら = "kalau soal/kalau memang …". Mengambil topik dari lawan bicara lalu memberi saran atau info terkait.', r=['[KB] ＋ なら、～', '[KK kamus] ＋ なら、～'], n='Sering dipakai untuk rekomendasi: 温泉なら、箱根がいいですよ.'),
'2-403': dict(p='ないで = "tanpa …" atau "alih-alih …". Satu kegiatan tidak dilakukan, lalu kegiatan lain dilakukan.', r=['[KK-ない] ＋ で、[KK]'], n='Bedakan dengan なくて (sebab): 薬を飲まないで寝ました (tidur tanpa minum obat).'),
'1-701': dict(p='はどうですか dipakai untuk mengusulkan atau menanyakan pendapat tentang suatu pilihan.', r=['[KB] ＋ は ＋ どうですか', 'Lebih sopan: [KB] ＋ は ＋ いかがですか'], n='Juga untuk menanyakan kabar/keadaan: 体の調子はどうですか.'),
# 37
'1-104': dict(p='ている punya dua fungsi utama: (1) kegiatan yang sedang berlangsung, (2) keadaan hasil suatu perubahan yang masih bertahan (menikah, tinggal, bekerja di …).', r=['[KK-て] ＋ います'], n='Santai: ～てる (食べてる、住んでる).'),
'2-405': dict(p='てから = "setelah …, baru …". Menegaskan urutan: kegiatan pertama harus selesai dulu.', r=['[KK-て] ＋ から、～'], n='Lebih tegas urutannya daripada sekadar ～て、～.'),
'2-1301': dict(p='てある menyatakan keadaan yang sengaja disiapkan seseorang. Pakai kata kerja transitif; benda yang disiapkan ditandai が atau は.', r=['[KB] ＋ が ＋ [KK transitif-て] ＋ あります'], n='窓が開いています (terbuka, keadaan) vs 窓が開けてあります (sudah dibuka seseorang dengan sengaja).'),
'2-1302': None,
'1-1101': dict(p='ていく = gerak atau perubahan menjauh dari pembicara/ke masa depan: "pergi sambil …", "akan terus …".', r=['[KK-て] ＋ いきます'], n='持っていきます = membawa (pergi).'),
'1-1102': dict(p='てくる = gerak atau perubahan mendekat ke pembicara/sampai sekarang: "datang sambil …", "mulai …".', r=['[KK-て] ＋ きます'], n='持ってきます = membawa (ke sini); 寒くなってきました = mulai dingin.'),
# 38
'1-1601': dict(p='Untuk memberi saran ringan: "sebaiknya … saja, enak lho". Bentuk kamus ＋ といいです.', r=['[KK kamus] ＋ と ＋ いいです（よ）'], n='Lebih lembut daripada ～たほうがいい.'),
'1-1607': dict(p='ほうがいい = saran yang lebih kuat: "lebih baik …". Positif memakai bentuk た, negatif memakai bentuk ない.', r=['[KK-た] ＋ ほうがいいです', '[KK-ない] ＋ ほうがいいです'], n='Ke atasan, saran langsung bisa terdengar menggurui; tambahkan かもしれません untuk melunakkan.'),
'1-1602': dict(p='すぎる = "terlalu …". Bisa dengan kata kerja dan kata sifat. Hasilnya kata kerja grup 2.', r=['[KK-ます]（buang ます）＋ すぎます', '[KSい]（buang い）＋ すぎます', '[KSな] ＋ すぎます'], n='いい → よすぎます.'),
'1-1604': dict(p='ようにしている = kebiasaan yang sengaja dijaga: "saya usahakan untuk (tidak) …".', r=['[KK kamus／ない] ＋ ように ＋ しています'], n='Untuk niat mulai sekarang: ～ようにします.'),
# 39
'2-701': dict(p='Bentuk pasif menunjukkan subjek dikenai tindakan. Pelaku ditandai に.', r=['[subjek] ＋ は ＋ [pelaku] ＋ に ＋ [KK pasif]'], n='Cara membuat bentuk pasif ada di tabel.', t=[T('Membuat bentuk pasif', ['Grup', 'Aturan', 'Contoh'], [['1', 'bunyi う → あ ＋ れる', '書く→書かれる、言う→言われる'], ['2', 'る → られる', '食べる→食べられる'], ['3', '', 'する→される、来る→来られる']])]),
'2-901': dict(p='Untuk menyebut bahan pembuatan. で = bahan yang masih terlihat; から = bahan yang sudah berubah wujud.', r=['[KB] ＋ は ＋ [bahan] ＋ で ＋ 作られます', '[KB] ＋ は ＋ [bahan] ＋ から ＋ 作られます'], n='紙は木から作られます; この箱は木で作られています.'),
'2-907': dict(p='によって = "tergantung …" atau "oleh …".', r=['[KB] ＋ によって ＋ ちがいます', '[KB] ＋ によって、～'], n='Contoh: 人によって考え方がちがいます.'),
'2-1203': dict(p='Untuk karya, penemuan, atau bangunan, pelaku pasif ditandai によって, bukan に.', r=['[karya] ＋ は ＋ [pencipta] ＋ によって ＋ [KK pasif-ました]'], n='Kata kerja yang umum: 書かれる、建てられる、作られる、発明される.'),
# 40
'2-1801': dict(p='Bentuk kehendak = versi biasa dari ましょう: "ayo …" (ke teman) atau "mau …" (ke diri sendiri).', r=['[KK kehendak]（～よう／～おう）'], n='Lihat tabel cara membuatnya.', t=[T('Membuat bentuk kehendak', ['Grup', 'Aturan', 'Contoh'], [['1', 'bunyi う → お ＋ う', '行く→行こう、飲む→飲もう'], ['2', 'る → よう', '食べる→食べよう'], ['3', '', 'する→しよう、来る→来よう']])]),
'2-1802': dict(p='ようと思っています = rencana yang sudah dipikirkan beberapa waktu: "saya berniat …".', r=['[KK kehendak] ＋ と ＋ 思っています'], n='と思います: keputusan saat ini juga; と思っています: niat yang sudah lama.'),
'2-601': dict(p='つもり = niat yang sudah mantap. Negatif: ないつもり (berniat tidak …).', r=['[KK kamus] ＋ つもりです', '[KK-ない] ＋ つもりです'], n='Ke atasan, つもり bisa terdengar terlalu tegas; ～予定です lebih netral.'),
'2-1803': dict(p='予定 = jadwal/rencana yang sudah pasti, biasanya bukan sekadar keinginan pribadi.', r=['[KK kamus] ＋ 予定です', '[KB] ＋ の ＋ 予定です'], n='つもり lebih ke niat; 予定 lebih ke jadwal.'),
'1-1805': dict(p='と思います dipakai untuk menyampaikan pendapat atau dugaan. Sebelum と pakai bentuk biasa; kata benda dan kata sifat な pakai だ.', r=['[bentuk biasa] ＋ と ＋ 思います', '[KSな／KB] ＋ だ ＋ と思います'], n='Pendapat negatif biasanya: ～ないと思います (bukan ～と思いません).'),
# 41
'1-1301': dict(p='そうです setelah bentuk ます tanpa ます = "kelihatannya akan …" berdasarkan apa yang dilihat.', r=['[KK-ます]（buang ます）＋ そうです', '[KSい]（buang い）＋ そうです', '[KSな] ＋ そうです'], n='いい → よさそう, ない → なさそう. Jangan pakai untuk hal yang sudah jelas terlihat (きれいそう untuk orang yang jelas cantik terdengar aneh).'),
'1-703': dict(p='Bentuk て／で menyatakan sebab yang menimbulkan akibat yang tidak bisa dikendalikan (perasaan, keadaan, kejadian).', r=['[KK-て]、[akibat]', '[KB] ＋ で、[akibat]'], n='台風で電車が止まりました.'),
'1-1304': dict(p='Jawaban untuk pertanyaan negatif dalam bahasa Jepang mengikuti "apakah tebakan penanya benar". Jika benar → はい + negatif; jika salah → いいえ + positif.', r=['～ないんですか → はい、～ないです（benar, tidak …）', '～ないんですか → いいえ、～ます（salah, saya …）'], n='Berbeda dengan bahasa Indonesia, jadi latih pelan-pelan.'),
'2-1501': dict(p='たまま = "dalam keadaan masih …": keadaan yang seharusnya berubah, tapi dibiarkan.', r=['[KK-た] ＋ まま、～', '[KB] ＋ の ＋ まま'], n='Sering untuk hal yang kurang tepat: 電気をつけたまま寝ました.'),
'2-105': dict(p='ていました = ている dalam bentuk lampau: kegiatan yang sedang berlangsung atau keadaan di masa lalu.', r=['[KK-て] ＋ いました'], n='Contoh: そのとき、雨が降っていました.'),
# 42
'1-1801': dict(p='そうです setelah bentuk biasa = "katanya …", menyampaikan informasi yang didengar atau dibaca. Sumber ditandai によると.', r=['[sumber] ＋ によると、[bentuk biasa] ＋ そうです', '[KSな／KB] ＋ だ ＋ そうです'], n='Beda dengan そうです (kelihatannya) di bab 41: perhatikan bentuk sebelumnya.'),
'1-1802': dict(p='Untuk mengutip ucapan seseorang. 「」 = kutipan langsung; って = versi santai dari と.', r=['[orang] ＋ は ＋「～」と ＋ 言いました', 'Santai: 「～」って ＋ 言ってた'], n='Kutipan tidak langsung memakai bentuk biasa tanpa 「」.'),
'1-1803': dict(p='Untuk menyampaikan pertanyaan yang pernah kita dengar: "dia bertanya …".', r=['[orang] ＋ に ＋「～」と ＋ 聞きました'], n='聞く = bertanya/mendengar; tanda に = kepada siapa bertanya.'),
'1-1804': dict(p='Untuk menitip pesan kepada seseorang.', r=['[orang] ＋ に ＋「～」と ＋ 伝えてください', 'Sopan: ～とお伝えください'], n='Jawab saat dititipi: はい、伝えておきます.'),
'2-104': dict(p='たばかり = "baru saja …", dari sudut pandang pembicara, waktunya bisa beberapa hari atau bulan.', r=['[KK-た] ＋ ばかりです'], n='たところ: benar-benar baru detik itu; たばかり: terasa masih baru.'),
'1-102': dict(p='Untuk menyebut sudah berapa lama sejak suatu kejadian.', r=['[KK-て] ＋ から ＋ [durasi] ＋ に ＋ なります'], n='日本に来てから、1年になります.'),
# 43
'2-1601': dict(p='Bentuk perintah dan larangan terdengar kasar. Biasanya hanya muncul di rambu, aba-aba darurat, atau teriakan semangat. Pelajari untuk dipahami, bukan untuk dipakai ke orang.', r=['Perintah: [KK perintah]', 'Larangan: [KK kamus] ＋ な'], n='Lihat tabel.', t=[T('Bentuk perintah', ['Grup', 'Aturan', 'Contoh'], [['1', 'bunyi う → え', '行く→行け、止まる→止まれ'], ['2', 'る → ろ', '逃げる→逃げろ'], ['3', '', 'する→しろ、来る→来い']], 'Larangan cukup tambah な: 入るな、走るな.')]),
'2-1603': dict(p='かどうか dipakai untuk menyisipkan pertanyaan ya/tidak ke dalam kalimat: "apakah … atau tidak".', r=['[bentuk biasa] ＋ かどうか、～', '[KSな／KB] ＋ かどうか'], n='Untuk pertanyaan dengan kata tanya, cukup か (bab 35).'),
'2-1602': dict(p='ても = "meskipun …, tetap …". Hasil tidak sesuai dengan yang diharapkan dari syaratnya.', r=['[KK-て] ＋ も、～', '[KSい]（buang い）＋ くても', '[KSな／KB] ＋ でも'], n='いくら～ても = "seberapa pun …".'),
'1-1605': dict(p='ように di sini = "supaya …". Bagian depan berupa keadaan yang diharapkan (sering kata kerja potensial atau negatif), bukan tindakan sengaja.', r=['[KK kamus／ない] ＋ ように、～'], n='Untuk tujuan yang dikendalikan sendiri pakai ために (bab 47).'),
'2-503': dict(p='Untuk minta saran: "sebaiknya saya … bagaimana/apa/ke mana?".', r=['[kata tanya] ＋ [KK-た] ＋ ら ＋ いいですか'], n='Mirip dengan ～ばいいですか (bab 49).'),
# 44
'2-502': dict(p='Bentuk potensial = "bisa …". Objek biasanya ditandai が.', r=['[KB] ＋ が ＋ [KK potensial]'], n='Lihat tabel.', t=[T('Membuat bentuk potensial', ['Grup', 'Aturan', 'Contoh'], [['1', 'bunyi う → え ＋ る', '話す→話せる、読む→読める'], ['2', 'る → られる', '食べる→食べられる'], ['3', '', 'する→できる、来る→来られる']], 'Dalam obrolan, grup 2 sering jadi ～れる (見れる).')]),
'2-1701': dict(p='ようになる = perubahan kemampuan atau kebiasaan: "jadi bisa/jadi mulai …".', r=['[KK potensial／kamus] ＋ ように ＋ なりました', '[KK-ない] ＋ なく ＋ なりました'], n='Contoh: 漢字が読めるようになりました.'),
'2-101': dict(p='Untuk menanyakan atau menjelaskan arti kata.', r=['[KB1] ＋ は ＋ [KB2] ＋ という意味です', 'Tanya: ～はどういう意味ですか'], n='Juga: ～は、[bahasa]で何と言いますか.'),
'2-102': dict(p='という = "yang namanya …". Dipakai untuk menyebut nama sesuatu yang mungkin belum dikenal lawan bicara.', r=['[nama] ＋ という ＋ [KB]'], n='Santai: ～っていう.'),
'1-906': dict(p='Beberapa cara menanyakan alasan, dari santai sampai halus.', r=['どうして／なんで ＋ ～んですか', 'Lebih halus: どうしてですか', 'Formal: なぜ ～のですか'], n='なんで agak santai; hindari ke atasan.'),
# 45
'0-403': dict(p='ている juga dipakai untuk keadaan yang terus berlangsung seperti tempat tinggal.', r=['[tempat] ＋ に ＋ 住んでいます'], n='Bukan 住みます untuk menyatakan tempat tinggal sekarang.'),
'2-1204': dict(p='やすい = "mudah …", にくい = "sulit …". Dipasang pada bentuk ます tanpa ます; hasilnya kata sifat い.', r=['[KK-ます]（buang ます）＋ やすいです', '[KK-ます]（buang ます）＋ にくいです'], n='Contoh: このペンは書きやすいです.'),
'1-1503': dict(p='Dalam bahasa Jepang, keterangan kata benda selalu diletakkan DI DEPAN kata benda. Bentuk biasa langsung menempel; subjek di anak kalimat biasanya ditandai が.', r=['[bentuk biasa] ＋ [KB]', '[KSな] ＋ な ＋ [KB]', '[KB1] ＋ の ＋ [KB2]'], n='Bahasa Indonesia "buku yang saya beli" = 私が買った本.'),
'2-1302': dict(p='だけじゃなくて = "bukan hanya …, tapi juga …".', r=['[KB1] ＋ だけじゃなくて、[KB2] ＋ も'], n='Formal: ～だけでなく.'),
'2-1503': dict(p='のに／に setelah kata kerja = "untuk (keperluan)". Biasa dengan いい, 便利, 役に立つ, 使う, 必要.', r=['[KK kamus] ＋ のに ＋ 便利です／いいです', '[KB] ＋ に ＋ 便利です'], n='Berbeda dengan のに "padahal".'),
'1-103': dict(p='Untuk menyebut kapan pindah atau datang. Waktu ditandai に.', r=['[waktu] ＋ に ＋ [tempat] ＋ に ＋ 来ました'], n='Contoh: 去年の4月に日本に来ました.'),
# 46
'2-1303': dict(p='Kata tanya ＋ ても／でも = "apa pun/kapan pun …, tetap …".', r=['[kata tanya] ＋ [KK-て] ＋ も、～', 'いくら ＋ [KK-て] ＋ も、～'], n='Contoh: 何を食べてもおいしいです.'),
'2-1401': dict(p='Kata sifat bisa dijadikan kata keterangan untuk menjelaskan cara melakukan sesuatu. い → く; な → に.', r=['[KSい]（～い）→ ～く ＋ [KK]', '[KSな] ＋ に ＋ [KK]'], n='早く起きます、静かに話します.'),
'2-604': dict(p='し = "lagi pula/selain itu" untuk menumpuk beberapa alasan atau kelebihan. Sering dipakai dengan bentuk potensial untuk menyebut apa saja yang bisa dilakukan.', r=['[bentuk biasa] ＋ し、[bentuk biasa] ＋ し、～'], n='Tidak harus menyebut semua alasan.'),
'2-1703': dict(p='なかなか ＋ negatif = "susah/tak kunjung …", ada usaha tapi belum berhasil.', r=['なかなか ＋ [KK-ない／ません]'], n='Dengan positif, なかなか artinya "cukup (bagus)".'),
# 47
'2-1005': dict(p='Pasif juga dipakai untuk menyampaikan ucapan atau teguran yang kita terima.', r=['[orang] ＋ に ＋「～」と ＋ 言われました', '[orang] ＋ に ＋ 注意されました'], n='Pembicara jadi subjek walau tidak disebut.'),
'2-1103': dict(p='Pasif "kena": menyatakan kita dirugikan atau terganggu oleh tindakan orang lain atau kejadian.', r=['[pelaku] ＋ に ＋ [benda milik saya] ＋ を ＋ [KK pasif]', '[kejadian] ＋ に ＋ [KK pasif]'], n='Contoh: 電車で足を踏まれました; 雨に降られました.'),
'1-1606': dict(p='ために = "demi/untuk …", tujuan yang dikendalikan oleh pelaku sendiri.', r=['[KK kamus] ＋ ために、～', '[KB] ＋ の ＋ ために、～'], n='Kalau tujuannya keadaan atau kemampuan, pakai ように (bab 43).'),
'2-903': dict(p='だけ = "hanya" (netral). しか ＋ negatif = "hanya … saja" dengan nuansa kurang/sedikit.', r=['[KB] ＋ だけ ＋ [positif]', '[KB] ＋ しか ＋ [negatif]'], n='しか selalu berpasangan dengan bentuk negatif.'),
# 48
'1-802': dict(p='たことがある = pengalaman yang pernah dialami.', r=['[KK-た] ＋ ことがあります', 'Belum pernah: [KK-た] ＋ ことがありません'], n='Tidak dipakai untuk kejadian yang baru kemarin.'),
'1-801': dict(p='もう = "sudah"; まだ = "belum" atau "masih".', r=['もう ＋ [KK-ました]', 'まだ ＋ [KK-て] ＋ いません（belum）', 'まだ ＋ [positif]（masih）'], n='Jawaban "belum" yang benar: まだです／まだ～ていません (bukan まだ～ませんでした).'),
'1-1807': dict(p='ことにする = keputusan yang dibuat sendiri: "saya putuskan untuk …".', r=['[KK kamus／ない] ＋ ことにしました'], n='Keputusan dari pihak lain: ことになりました.'),
'2-602': dict(p='Untuk mengungkapkan rasa senang karena bisa melakukan sesuatu.', r=['[KK potensial-て] ＋ よかったです'], n='Contoh: 富士山が見られてよかったです.'),
'2-603': dict(p='Untuk mengungkapkan rasa sayang/kecewa karena tidak bisa melakukan sesuatu.', r=['[KK potensial-ない]（～ない）→ ～なくて ＋ 残念です'], n='Contoh: 会えなくて残念でした.'),
# 49
'2-904': dict(p='たりして dipakai untuk menyebut contoh kegiatan di tengah kalimat, lalu kalimat dilanjutkan.', r=['[KK-た] ＋ り ＋ して、～'], n='Bentuk lengkap ～たり～たりする ada di bab 31.'),
'2-402': dict(p='Bentuk て juga bisa menyatakan cara melakukan kegiatan berikutnya: "dengan (cara) …".', r=['[KK-て] ＋ [KK]'], n='Contoh: 地図を見て行きます、急いで帰ります.'),
'2-505': dict(p='ところ menunjukkan tahap kegiatan: akan (る), sedang (ている), baru selesai (た).', r=['[KK kamus] ＋ ところです（akan）', '[KK-て] ＋ いるところです（sedang）', '[KK-た] ＋ ところです（baru selesai）'], n='Sering dipakai untuk menjawab telepon atau pesan.'),
'1-805': dict(p='後で = "setelah …". Bentuk lampau atau kata benda sebelum あとで.', r=['[KK-た] ＋ あとで、～', '[KB] ＋ の ＋ あとで、～'], n='Hanya bentuk た, walau untuk masa depan.'),
'1-804': dict(p='前に = "sebelum …". Selalu bentuk kamus sebelum まえに.', r=['[KK kamus] ＋ まえに、～', '[KB] ＋ の ＋ まえに、～'], n='Bentuk kamus dipakai walau kejadian sudah lampau.'),
'2-1001': dict(p='Minta saran dengan bentuk ば: "sebaiknya saya … bagaimana?".', r=['[kata tanya] ＋ [KK-ば] ＋ いいですか'], n='Lihat tabel cara membuat bentuk ば.', t=[T('Membuat bentuk ば', ['Jenis', 'Aturan', 'Contoh'], [['KK grup 1', 'bunyi う → え ＋ ば', '行く→行けば'], ['KK grup 2', 'る → れば', '見る→見れば'], ['KK grup 3', '', 'する→すれば、来る→来れば'], ['KSい', 'い → ければ', '高い→高ければ'], ['KSな／KB', '＋ なら（ば）', '静かなら']])]),
# 50
'1-905': dict(p='Kata sambung membantu cerita lebih runtut: そして (dan), それで (karena itu), それに (lagi pula), それから (lalu).', r=['[kalimat]。そして／それで／それに／それから、[kalimat]。'], n='それに untuk menambah alasan; それから untuk urutan waktu.'),
'1-1303': dict(p='たら = "kalau/setelah …". Bisa untuk syarat atau untuk urutan kejadian di masa depan. Bagian belakang boleh berupa ajakan atau perintah.', r=['[KK-た] ＋ ら、～', '[KSい]（～い）→ ～かったら', '[KSな／KB] ＋ だったら'], n='Contoh: 家に着いたら、連絡してください.'),
'1-502': dict(p='が／けど = "tetapi". けど lebih santai. Juga dipakai sebagai pembuka sebelum permintaan.', r=['[kalimat 1] ＋ が、[kalimat 2]', '[kalimat 1] ＋ けど、[kalimat 2]'], n='すみません、ちょっといいですか。聞きたいことがあるんですけど…'),
'2-304': dict(p='の mengubah kegiatan jadi kata benda. のが dipakai dengan kata sifat penilaian, のを dipakai dengan kata kerja seperti 忘れる, 手伝う, 見る.', r=['[KK kamus] ＋ のが ＋ [KS]', '[KK kamus] ＋ のを ＋ [KK]'], n='Contoh: 鍵をかけるのを忘れました.'),
'1-901': dict(p='で bisa menunjukkan alat, bahan, cara, atau bahasa yang dipakai.', r=['[alat／cara／bahasa] ＋ で ＋ [KK]'], n='日本語で話します、はしで食べます、メールで送ります.'),
}
del TULIS['2-1302']
TULIS['2-1302'] = dict(p='だけじゃなくて = "bukan hanya …, tapi juga …".', r=['[KB1] ＋ だけじゃなくて、[KB2] ＋ も'], n='Formal: ～だけでなく.')
