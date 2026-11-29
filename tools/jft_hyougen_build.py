#!/usr/bin/env python3
"""Paket latihan 表現 (ungkapan) - soal orisinal, 1 soal per bab, 3 pilihan. Aman diulang."""
import json, os, random, collections
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# (situasi, dialog, benar, [(teks, arti, kenapa)] -> opsi pertama benar, terjemahan)
N = [
('Pulang kerja lebih dulu daripada teman.','A「（　）」\nB「おつかれさまでした。」',[('おさきに しつれいします。','Saya duluan, permisi.','Diucapkan oleh yang pulang lebih dulu.'),('おじゃまします。','Permisi (masuk rumah).','Dipakai saat masuk rumah orang.'),('いって らっしゃい。','Selamat jalan.','Diucapkan oleh yang tinggal kepada yang pergi sebentar.')],'A: Saya duluan. B: Terima kasih atas kerja kerasnya.'),
('Ucapan teman terlalu cepat.','A「会議は 水曜日の 四時からです。」\nB「すみません、（　）」',[('もう いちど おねがいします。','Tolong sekali lagi.','Meminta lawan bicara mengulang.'),('もう いちど いいます。','Saya katakan sekali lagi.','Dipakai kalau kita sendiri yang mengulang.'),('もう けっこうです。','Sudah cukup.','Menolak, bukan minta ulang.')],'A: Rapat Rabu jam 4. B: Maaf, tolong sekali lagi.'),
('Pertama kali bertemu rekan baru.','A「はじめまして。リンです。（　）」\nB「こちらこそ。」',[('どうぞ よろしく おねがいします。','Mohon kerja samanya.','Penutup perkenalan.'),('おひさしぶりです。','Lama tidak bertemu.','Untuk orang yang sudah dikenal.'),('ごちそうさまでした。','Terima kasih makanannya.','Diucapkan sesudah makan.')],'A: Salam kenal, saya Lin. Mohon kerja samanya. B: Sama-sama.'),
('Menanyakan umur anak di foto dengan sopan.','A「これは むすめです。」\nB「かわいいですね。（　）」',[('おいくつですか。','Umurnya berapa?','Menanyakan umur dengan sopan.'),('おいくらですか。','Harganya berapa?','Menanyakan harga.'),('いくつ ありますか。','Ada berapa buah?','Menanyakan jumlah benda.')],'A: Ini anak perempuan saya. B: Lucu ya. Umurnya berapa?'),
('Ditawari minuman di rumah teman.','A「コーヒーと おちゃと、どちらが いいですか。」\nB「じゃ、（　）」',[('おちゃを おねがいします。','Teh saja, tolong.','Memilih salah satu.'),('おちゃは いかがですか。','Mau teh?','Ini ucapan orang yang menawarkan.'),('おちゃが すきですか。','Suka teh?','Bertanya, tidak menjawab tawaran.')],'A: Kopi atau teh? B: Kalau begitu teh, tolong.'),
('Di restoran, mau memanggil pelayan untuk memesan.','客「（　）」\n店員「はい、うかがいます。」',[('すみません、ちゅうもん いいですか。','Permisi, boleh pesan?','Cara wajar memanggil untuk memesan.'),('ごちゅうもんは？','Pesanannya?','Ini ucapan pelayan.'),('おまたせしました。','Maaf menunggu.','Ini ucapan pelayan saat mengantar.')],'Tamu: Permisi, boleh pesan? Pelayan: Baik.'),
('Diajak masuk ke rumah orang.','A「どうぞ、はいって ください。」\nB「（　）」',[('おじゃまします。','Permisi, saya masuk.','Diucapkan saat masuk rumah orang.'),('ただいま。','Saya pulang.','Untuk rumah sendiri.'),('おかえりなさい。','Selamat datang kembali.','Diucapkan oleh yang di rumah.')],'A: Silakan masuk. B: Permisi.'),
('Mencari teman kerja yang tidak ada di kursinya.','A「すみません、田中さんは どこですか。」\nB「（　）」',[('かいぎしつに いますよ。','Ada di ruang rapat.','Orang memakai います.'),('かいぎしつに ありますよ。','(Benda) ada di ruang rapat.','あります untuk benda.'),('かいぎしつへ いきますか。','Mau ke ruang rapat?','Tidak menjawab keberadaan.')],'A: Tanaka di mana? B: Di ruang rapat.'),
('Menanyakan apakah teman ada waktu sebelum mengajak.','A「土曜日、（　）」\nB「はい、だいじょうぶですよ。」',[('あいて いますか。','Apakah kosong (senggang)?','Menanyakan ketersediaan waktu.'),('あけて いますか。','Sedang membukakan?','あけます berarti membuka sesuatu.'),('すいて いますか。','Apakah sepi?','Untuk tempat atau perut.')],'A: Sabtu kosong? B: Ya, bisa.'),
('Mau meminjam gunting milik teman kerja.','A「すみません、はさみ、（　）」\nB「はい、どうぞ。」',[('かりても いいですか。','Boleh pinjam?','Peminjam memakai かりる.'),('かしても いいですか。','Boleh saya pinjamkan?','かす berarti meminjamkan.'),('かりて ください。','Silakan pinjam.','Menyuruh lawan bicara meminjam.')],'A: Boleh pinjam gunting? B: Silakan.'),
('Ditanya apakah suka olahraga yang tidak terlalu disukai.','A「サッカーは すきですか。」\nB「うーん、（　）」',[('あまり すきじゃないです。','Tidak begitu suka.','あまり diikuti bentuk negatif.'),('あまり すきです。','(tidak wajar)','あまり tidak dipakai dengan bentuk positif di sini.'),('ぜんぜん すきです。','(tidak baku)','ぜんぜん baku diikuti negatif.')],'A: Suka sepak bola? B: Hmm, tidak begitu.'),
('Menolak ajakan dengan halus.','A「あした、いっしょに 行きませんか。」\nB「すみません、あしたは（　）」',[('ちょっと…。','agak (tidak bisa)…','Penolakan halus.'),('ぜひ…。','dengan senang hati','Dipakai untuk menerima.'),('いいですね…。','Wah bagus…','Terdengar akan menerima.')],'A: Besok pergi bareng? B: Maaf, besok agak…'),
('Mau memastikan bus ini lewat stasiun.','A「すみません、この バスは えきへ（　）」\n運転手「はい、行きますよ。」',[('行きますか。','Apakah pergi ke…?','Menanyakan tujuan bus.'),('行きませんか。','Mau pergi bersama?','Itu ajakan.'),('行きましたか。','Sudah pergi?','Menanyakan kejadian lampau.')],'A: Bus ini ke stasiun? Sopir: Ya.'),
('Memberi tahu posisi lewat telepon.','A「いま どこに いますか。」\nB「ぎんこうの まえに（　）」',[('います。','(saya) ada','Orang memakai います.'),('あります。','(benda) ada','Untuk benda.'),('します。','melakukan','Tidak menyatakan keberadaan.')],'A: Kamu di mana? B: Di depan bank.'),
('Di toko, mencari bagian baterai.','客「すみません、でんちは（　）」\n店員「三がいで ございます。」',[('どこに ありますか。','Ada di mana?','Menanyakan lokasi barang.'),('いくらですか。','Berapa harganya?','Jawaban staf soal lokasi.'),('どれに しますか。','Mau yang mana?','Ucapan staf.')],'Tamu: Baterai di mana? Staf: Lantai 3.'),
('Kasir bertanya soal kantong, kamu tidak perlu.','店員「ふくろは ごりようですか。」\n客「（　）」',[('いいえ、けっこうです。','Tidak, terima kasih.','Menolak dengan sopan.'),('いいえ、ちがいます。','Bukan.','Untuk membantah informasi.'),('いいえ、まだです。','Belum.','Untuk pertanyaan sudah/belum.')],'Kasir: Pakai kantong? Tamu: Tidak, terima kasih.'),
('Teman bercerita akhir pekannya; kamu ingin tahu kesannya.','A「きのう、おまつりに 行きました。」\nB「へえ。（　）」',[('どうでしたか。','Bagaimana tadi?','Menanyakan kesan atas kejadian lampau.'),('どうですか。','Bagaimana (sekarang)?','Untuk hal yang sedang berlangsung.'),('どうしますか。','Mau bagaimana?','Menanyakan keputusan.')],'A: Kemarin ke festival. B: Bagaimana?'),
('Menanyakan rencana libur teman.','A「休みは 何を しますか。」\nB「国へ（　）」',[('かえりたいです。','ingin pulang','Menyatakan keinginan.'),('かえりましょう。','ayo pulang','Mengajak lawan bicara.'),('かえって ください。','tolong pulang','Menyuruh.')],'A: Libur mau apa? B: Ingin pulang ke negara asal.'),
]
S = [
('Bertemu kenalan lama di jalan.','A「あ、アリさん。（　）」\nB「ほんとうに。お元気でしたか。」',[('お久しぶりです。','Lama tidak jumpa.','Untuk orang yang lama tidak bertemu.'),('はじめまして。','Salam kenal.','Untuk pertemuan pertama.'),('お先に失礼します。','Saya duluan.','Untuk pamit.')],'A: Wah Ali, lama tidak jumpa. B: Iya, apa kabar?'),
('Ditanya hobi; hobinya memasak.','A「しゅみは 何ですか。」\nB「りょうりを（　）です。」',[('作ること','(hal) memasak/membuat','しゅみは～ことです.'),('作るの','—','の tidak dipakai langsung sebelum です untuk menyebut hobi.'),('作って','—','Bentuk て tidak bisa diikuti です.')],'A: Hobimu apa? B: Memasak.'),
('Teman bertanya musim favorit dan alasannya.','A「どうして 秋が 好きなんですか。」\nB「すずしいし、食べ物も（　）。」',[('おいしいですから','karena enak','Alasan diakhiri から.'),('おいしいのに','padahal enak','Menyatakan pertentangan.'),('おいしくても','walaupun enak','Bukan alasan.')],'A: Kenapa suka musim gugur? B: Karena sejuk dan makanannya enak.'),
('Basa-basi cuaca di pagi yang panas.','A「今日は 暑いですね。」\nB「（　）」',[('ほんとうに 暑いですね。','Benar, panas ya.','Basa-basi cuaca ditanggapi dengan setuju.'),('ほんとうに 暑いですか。','Apa benar panas?','Terdengar meragukan.'),('ほんとうに 暑かったですよ。','Tadi panas lho.','Memberi info lampau, tidak menanggapi saat ini.')],'A: Hari ini panas ya. B: Iya, panas sekali.'),
('Minta rekomendasi tempat makan.','A「この へんに、（　）」\nB「駅の 前の 店が いいですよ。」',[('いい 店、ありませんか。','Ada toko bagus?','Cara meminta rekomendasi.'),('いい 店、ありましたか。','Tadi ada toko bagus?','Menanyakan pengalaman lampau.'),('いい 店、ありますよ。','Ada toko bagus lho.','Ini ucapan pemberi rekomendasi.')],'A: Di sekitar sini ada tempat bagus? B: Toko depan stasiun bagus.'),
('Mau bertanya jalan ke kantor pos.','A「すみません、郵便局へ（　）んですが…。」\nB「あの 信号を 右に 曲がって ください。」',[('行きたい','ingin pergi','～たいんですが membuka permintaan.'),('行ってもいい','boleh pergi','Minta izin.'),('行ったことがある','pernah pergi','Pengalaman.')],'A: Maaf, saya ingin ke kantor pos… B: Belok kanan di lampu itu.'),
('Kereta terlambat; mengabari teman yang menunggu.','A「ごめん、電車が おくれて いるので、10分ぐらい（　）。」\nB「分かった。気を つけてね。」',[('おくれそう','sepertinya akan telat','Memperkirakan dari keadaan sekarang.'),('おくれたそう','katanya telat','Kabar dari orang lain.'),('おくれてみる','coba telat','Tidak masuk akal.')],'A: Maaf, kereta telat, sepertinya telat 10 menit. B: Oke, hati-hati.'),
('Mengajak dengan menanyakan pengalaman dulu.','A「すもうを（　）ことが ありますか。」\nB「いいえ、ありません。」\nA「じゃ、いっしょに 見に 行きませんか。」',[('見た','pernah menonton','た + ことがある = pengalaman.'),('見る','kadang menonton','Kamus + ことがある = sesekali.'),('見て','—','Bentuk て tidak bisa diikuti ことがある.')],'A: Pernah nonton sumo? B: Belum. A: Nonton bareng yuk.'),
('Minta senior memeriksa bahasa Jepang di surel.','A「すみません、この メールの 日本語、（　）いただけませんか。」\nB「いいですよ。」',[('見て','periksa','～ていただけませんか meminta lawan bicara.'),('見せて','memperlihatkan','Berarti minta lawan bicara menunjukkan.'),('見られて','terlihat','Tidak membentuk permintaan.')],'A: Bisa tolong lihat bahasa Jepang surel ini? B: Boleh.'),
('Menanyakan info kelas di pusat warga.','A「日本語の クラスに（　）んですが、どうすれば いいですか。」\nB「この 紙に 名前を 書いて ください。」',[('もうしこみたい','ingin mendaftar','Pembuka pertanyaan tentang prosedur.'),('もうしこんだ','sudah mendaftar','Kalau sudah, tidak perlu tanya caranya.'),('もうしこまない','tidak mendaftar','Berlawanan dengan maksud.')],'A: Saya ingin mendaftar kelas bahasa Jepang, bagaimana caranya? B: Tulis nama di kertas ini.'),
('Membagi tugas bawaan untuk pesta.','A「飲み物は どうする？」\nB「じゃ、わたしが 買って（　）ね。」',[('いく','(beli) lalu bawa ke sana','買っていく: beli dulu lalu dibawa.'),('みる','coba beli','Mencoba.'),('ある','sudah dibelikan','～てある untuk keadaan yang sudah siap, bukan janji.')],'A: Minumannya gimana? B: Saya yang beli dan bawa.'),
('Mengomentari makanan sebelum mencicipi.','A「わあ、この ケーキ、（　）ですね。」\nB「どうぞ、食べて ください。」',[('おいしそう','kelihatannya enak','Dilihat saja, belum dimakan.'),('おいしかった','tadi enak','Hanya setelah makan.'),('おいしいそう','katanya enak','Kabar dari orang lain.')],'A: Wah, kue ini kelihatannya enak. B: Silakan.'),
('Melapor masalah mesin kepada atasan.','A「すみません、コピー機が（　）んですが…。」\nB「分かった。すぐ 行くよ。」',[('動かない','tidak mau jalan','動く intransitif untuk mesin.'),('動かさない','tidak saya jalankan','Transitif: sengaja tidak dijalankan.'),('動きたくない','tidak ingin bergerak','Untuk perasaan orang.')],'A: Maaf, mesin fotokopinya tidak jalan… B: Saya ke sana.'),
('Minta izin pulang cepat karena tidak enak badan.','A「すみません、熱が あるので、今日は 早く（　）いただけませんか。」\nB「大丈夫？ いいですよ。」',[('帰らせて','izinkan saya pulang','～させていただけませんか = minta izin untuk diri sendiri.'),('帰って','(Anda) pulang','Meminta lawan bicara yang pulang.'),('帰られて','—','Bukan bentuk minta izin.')],'A: Saya demam, boleh saya pulang cepat? B: Kamu tidak apa-apa? Boleh.'),
('Menjelaskan gejala kepada dokter.','医者「どう しましたか。」\n患者「きのうから 頭が（　）んです。」',[('痛い','sakit','～が痛いんです.'),('痛そうな','tampak sakit','Dipakai untuk menilai orang lain.'),('痛がる','(orang lain) kesakitan','Untuk orang ketiga.')],'Dokter: Kenapa? Pasien: Sejak kemarin kepala saya sakit.'),
('Memberi saran kepada teman yang terlihat lelah.','A「さいきん、よく 寝られないんです。」\nB「寝る 前に スマホを（　）ほうが いいですよ。」',[('見ない','tidak melihat','ないほうがいい = sebaiknya jangan.'),('見なくて','—','Tidak bisa disambung ke ほう.'),('見ないで','tanpa melihat','Tidak bisa disambung ke ほう.')],'A: Akhir-akhir ini susah tidur. B: Sebaiknya jangan lihat ponsel sebelum tidur.'),
('Memberikan oleh-oleh saat bertamu.','A「これ、国の おかしです。（　）」\nB「わあ、ありがとうございます。」',[('よかったら、どうぞ。','Kalau berkenan, silakan.','Cara memberi dengan rendah hati.'),('よかったら、ください。','Kalau berkenan, beri saya.','Berarti meminta.'),('よかったですね。','Syukurlah ya.','Menanggapi kabar baik.')],'A: Ini kue dari negara saya, silakan. B: Wah, terima kasih.'),
('Rekan kerja memberi tahu bahwa anaknya lahir.','A「きのう、子どもが 生まれたんです。」\nB「そうですか。（　）」',[('おめでとうございます。','Selamat!','Untuk kabar bahagia.'),('おだいじに。','Semoga lekas sembuh.','Untuk orang sakit.'),('おつかれさまです。','Terima kasih atas kerjanya.','Salam kerja.')],'A: Anak saya lahir kemarin. B: Selamat!'),
]
S2 = [
('Memberi tahu rekan kerja bahwa kamu dipindahtugaskan oleh perusahaan.','A「来月から 大阪の 工場で（　）。」\nB「えっ、そうなんですか。」',[('働くことになりました','diputuskan saya bekerja di…','Keputusan dari perusahaan.'),('働くことにしました','saya memutuskan bekerja di…','Keputusan sendiri.'),('働くようになりました','jadi biasa bekerja di…','Perubahan bertahap yang sudah terjadi.')],'A: Mulai bulan depan saya (ditugaskan) bekerja di pabrik Osaka. B: Oh ya?'),
('Meneruskan pesan dari Sato kepada atasan.','A「さっき、佐藤さんが 10分 おくれる（　）。」\nB「分かりました。」',[('と言っていました','katanya (tadi bilang)','Menyampaikan pesan orang.'),('と思っていました','tadinya saya kira','Pikiran sendiri.'),('と言ってみました','saya coba bilang','Mencoba berkata.')],'A: Tadi Sato bilang akan telat 10 menit. B: Baik.'),
('Di restoran, minta pesanan tanpa daun bawang.','客「すみません、ねぎ（　）お願いできますか。」\n店員「はい、かしこまりました。」',[('抜きで','tanpa','～抜き = dihilangkan.'),('だけで','hanya dengan','Malah minta daun bawang saja.'),('入りで','berisi','Berlawanan.')],'Tamu: Bisa tanpa daun bawang? Staf: Baik.'),
('Meminta rekomendasi tempat potong rambut.','A「どこか いい 美容院、（　）」\nB「駅の 北口の 店が いいですよ。」',[('ありませんか。','ada tidak?','Meminta rekomendasi.'),('ありませんでした。','tidak ada (lampau)','Pernyataan lampau.'),('あげませんか。','mau memberikan?','Soal memberi.')],'A: Ada salon bagus? B: Toko di pintu utara stasiun.'),
('Teman bercerita tentang kota tua; kamu jadi berminat.','A「その 町は けしきが すばらしいですよ。」\nB「いいですね。一度（　）です。」',[('行ってみたい','ingin coba pergi','Minat mencoba.'),('行ってしまいたい','ingin pergi habis-habisan','Bernada ingin menuntaskan.'),('行っておきたそう','—','Bentuk tidak wajar.')],'A: Pemandangannya bagus. B: Ingin sekali-sekali ke sana.'),
('Menanyakan boleh tidaknya bayar dengan kartu.','客「ここは カードで（　）か。」\n店員「はい、だいじょうぶです。」',[('払えます','bisa membayar','Bentuk potensial.'),('払われます','dibayar','Pasif.'),('払わせます','menyuruh bayar','Kausatif.')],'Tamu: Di sini bisa bayar pakai kartu? Staf: Bisa.'),
('Membaca pengumuman: tenggat daftar hari Jumat.','A「申し込みは いつまでですか。」\nB「金曜日（　）に 出してください。」',[('まで','sampai (batas waktu: までに)','までに = paling lambat.'),('から','dari','からに bukan batas waktu.'),('ごろ','sekitar','ごろに hanya perkiraan waktu, bukan tenggat.')],'A: Pendaftaran sampai kapan? B: Serahkan paling lambat Jumat.'),
('Mengajak teman ke acara kota.','A「土曜日に 花火大会が あるんです。いっしょに（　）」\nB「いいですね。行きましょう。」',[('行きませんか。','mau pergi bersama?','Ajakan.'),('行きませんでしたか。','tadi tidak pergi?','Menanyakan lampau.'),('行ってはいけませんか。','tidak boleh pergi?','Minta izin.')],'A: Sabtu ada kembang api, mau pergi bareng? B: Ayo.'),
('Menyampaikan kabar yang kamu dengar dari berita.','A「ニュースで 見たんですが、あしたは 大雪になる（　）。」\nB「じゃ、早く 出ましょう。」',[('そうですよ','katanya','Bentuk biasa + そうです = kabar.'),('ところですよ','sedang akan…','Menyatakan tahap kejadian.'),('つもりですよ','saya berniat','Salju tidak punya niat.')],'A: Di berita katanya besok salju lebat. B: Berangkat lebih awal.'),
('Atasan bertanya laporanmu; kamu baru saja mulai menulis.','A「レポートは できましたか。」\nB「すみません、今 書き始めた（　）です。」',[('ところ','baru saja (tahap ini)','た＋ところ.'),('はず','seharusnya','Dugaan, janggal untuk diri sendiri.'),('まま','dibiarkan','Tidak menyatakan baru mulai.')],'A: Laporannya sudah? B: Maaf, baru saja mulai.'),
('Di toko baju, mau mencoba jaket.','客「すみません、これ、（　）いいですか。」\n店員「はい、どうぞ。」',[('着てみても','boleh coba pakai','Minta izin mencoba.'),('着てみなくても','tidak coba pun','Menyatakan tidak perlu.'),('着てあげても','saya pakaikan untuk Anda','Arah kebaikan keliru.')],'Tamu: Boleh saya coba? Staf: Silakan.'),
('Bingung memilih ponsel; minta saran teman.','A「どの スマホを（　）いいですか。」\nB「これは 安くて 使いやすいですよ。」',[('買ったら','sebaiknya beli yang…','Kata tanya + たらいいですか.'),('買っても','boleh beli','Tidak meminta saran pilihan.'),('買うのに','padahal beli','Tidak membentuk pertanyaan saran.')],'A: Ponsel mana yang sebaiknya saya beli? B: Ini murah dan mudah dipakai.'),
('Meminta rekan mengajari cara memakai aplikasi sif.','A「すみません、このアプリの 使い方、教えて（　）」\nB「いいですよ。」',[('もらえませんか。','maukah mengajari saya?','Permintaan sopan.'),('あげませんか。','maukah mengajari orang lain?','Arah memberi.'),('おきませんか。','mau menyiapkan?','Bukan permintaan bantuan.')],'A: Bisa ajari cara pakai aplikasi ini? B: Boleh.'),
('Memberi tahu bahwa ruangan sudah disiapkan (AC sudah dinyalakan).','A「会議室の じゅんびは？」\nB「いすは ならべて（　）。」',[('あります','sudah ditata (siap)','Transitif + てある.'),('います','sedang menata','Berarti masih berlangsung.'),('ほしいです','ingin orang lain menata','Permintaan.')],'A: Persiapan ruang rapat? B: Kursinya sudah ditata.'),
('Setelah pernah lupa, kamu berjanji tidak mengulanginya.','A「すみません。これからは 忘れないように（　）。」\nB「お願いしますね。」',[('します','akan saya usahakan','ないようにします = janji berusaha.'),('なります','menjadi','Perubahan keadaan, bukan janji.'),('あります','ada','Tidak bersambung.')],'A: Maaf, ke depan saya usahakan tidak lupa. B: Tolong ya.'),
('Saat latihan gempa, menanyakan tindakan yang tepat.','A「地震が 起きたら、どう（　）いいですか。」\nB「まず、机の下に 入ってください。」',[('すれば','harus bagaimana','どうすればいいですか.'),('するなら','kalau akan melakukan','Tidak meminta saran.'),('しても','walaupun berbuat','Tidak meminta saran.')],'A: Kalau gempa, sebaiknya bagaimana? B: Masuk ke bawah meja dulu.'),
('Bercerita tentang kemajuan: sekarang sudah bisa membaca menu.','A「日本の 生活は どうですか。」\nB「漢字の メニューが 読める（　）。」',[('ようになりました','sekarang jadi bisa','Perubahan kemampuan.'),('ことになりました','diputuskan','Keputusan.'),('ようにしました','saya mengusahakan','Usaha, bukan perubahan kemampuan.')],'A: Hidup di Jepang bagaimana? B: Sekarang bisa baca menu berkanji.'),
('Ditanya rencana setelah kontrak selesai; sudah punya niat jelas.','A「この仕事の あとは、どうしますか。」\nB「国で 日本語の 先生に（　）と 思っています。」',[('なろう','ingin/berniat menjadi','Bentuk volisional + と思っている.'),('なれ','jadilah!','Perintah.'),('なるな','jangan jadi!','Larangan.')],'A: Setelah kerja ini? B: Saya berniat jadi guru bahasa Jepang di negara saya.'),
]
def baca(f):
    out = {}; k = None
    for line in open(f, encoding='utf-8'):
        line = line.strip()
        if line.startswith('## '): k = line[3:]; out[k] = []
        elif line and not line.startswith('#'):
            c = [x.strip() for x in line.split(' | ')]
            assert len(c) == 6, line
            o = [tuple(x.split('~')) for x in c[3:]]
            assert all(len(x) == 3 for x in o), line
            out[k].append((c[0], c[1].replace('/', '\n') if '」/' in c[1] else c[1], o, c[2]))
    return out
DASAR = [('hyo-n', 'Nyuumon', 'ir0', N), ('hyo-s1', 'Shokyuu 1', 'ir1', S), ('hyo-s2', 'Shokyuu 2', 'ir2', S2)]
PAKET = [(i, f'Hyougen {ref} A', lv, L, ref) for i, ref, lv, L in DASAR]
for V in ('B', 'C'):
    for i, ref, lv, L in DASAR:
        PAKET.append((i + '-' + V.lower(), f'Hyougen {ref} {V}', lv, baca(f'tools/jft-src/hyougen_{lv}.txt')[V], ref))
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
T['paket'] = [p for p in T['paket'] if not p['id'].startswith('hyo-')]
awal = len(T['paket'])
for urut, (kode, nama, lv, L, ref) in enumerate(PAKET):
    assert len(L) == 18, (kode, len(L))
    rng = random.Random(kode); pos = [i % 3 for i in range(18)]; rng.shuffle(pos); soal = []
    for bab, (sit, dlg, opsi, tj) in enumerate(L, 1):
        o = opsi[1:]; rng.shuffle(o); a = pos[bab - 1]; o.insert(a, opsi[0])
        assert len({x[0] for x in o}) == 3, sit
        why = [('Benar: ' if i == a else 'Salah: ') + x[2] for i, x in enumerate(o)]
        soal.append({'sec': 'conv', 'lv': lv, 'bab': bab, 'pre': sit, 'q': dlg, 'o': [x[0] for x in o], 'a': a, 'n': opsi[0][2],
                     'ref': f'表現 {ref} · Bab {bab}',
                     'penjelasan': {'benar': opsi[0][2], 'terjemahan': tj, 'opsi': [{'teks': x[0], 'arti': x[1], 'kenapa': why[i]} for i, x in enumerate(o)]}})
    T['paket'].append({'id': kode, 'judul': f'Paket {awal + urut + 1} · {nama}', 'menit': 20, 'latihan': True, 'soal': soal})
G = {}; k = None
for line in open('tools/jft-src/hyougen_gambar.txt', encoding='utf-8'):
    line = line.strip()
    if line.startswith('## '): k = line[3:]; G[k] = []
    elif line and not line.startswith('#'): G[k].append(line)
for p in T['paket'][awal:]:
    assert len(G[p['id']]) == len(p['soal']) == 18, p['id']
    for q, g in zip(p['soal'], G[p['id']]): q['g'] = g
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
H = [q for p in T['paket'][awal:] for q in p['soal']]
kunci = collections.Counter((q['lv'], q['o'][q['a']]) for q in H)
print('soal hyougen', len(H), 'kembar soal', len(H) - len({q['q'] for q in H}), 'jawaban sama di level sama', [k for k, v in kunci.items() if v > 1])
print('paket total', len(T['paket']))
