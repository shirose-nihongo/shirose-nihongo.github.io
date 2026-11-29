# ===== 聴解 (9 ir1 + 3 ir2) - suara: TTS browser (belum ada rekaman) =====
def L(lv,intro,dialog,q,benar,o,tj):
    Q('listening',lv,q,benar,o,tj,say="\n".join([intro,*dialog,q]),emo='🎧')
L('ir1','会社で 男の人と 女の人が 話しています。',['男：会議は 3時からでしたね。','女：それが、部長が 30分 おくれるそうなんです。','男：じゃ、30分 あとに しましょうか。','女：いえ、部屋が 4時までなので、15分だけ おそくして、はじめは 部長なしで やりましょう。'],'会議は 何時に 始まりますか。','Dimundurkan 15 menit saja: 3:15.',[
('3時15分','3.15','Hasil akhir kesepakatan.','Benar: 15分だけ おそくして.'),('3時','3.00','Jadwal awal.','Salah: diubah.'),('3時30分','3.30','Usulan pria.','Salah: ditolak (いえ).'),('4時','4.00','Batas pemakaian ruang.','Salah: itu jam selesai.')],
'Rapat awalnya jam 3. Kepala bagian telat 30 menit. Pria usul mundur 30 menit, wanita menolak karena ruangan hanya sampai jam 4: mundur 15 menit saja, awalnya tanpa kepala bagian.')
L('ir1','店で 女の人が 店員と 話しています。',['女：この シャツ、もう 少し 大きいのは ありますか。','男：すみません、白は これが いちばん 大きいんです。青なら Lが ございます。','女：うーん、青は 持っているので…。黒は？','男：黒の Lは 明日 入ります。','女：じゃ、明日 また 来ます。'],'女の人は どうしますか。','Dia akan datang lagi besok untuk yang hitam.',[
('明日 また 店に 来る','datang lagi besok','Keputusan di akhir percakapan.','Benar: 明日また来ます.'),('青の Lを 買う','beli biru L','Tawaran pertama.','Salah: sudah punya biru.'),('白の シャツを 買う','beli putih','Ukuran yang ada.','Salah: putih terlalu kecil.'),('黒の Lを 今日 買う','beli hitam L hari ini','Warna yang diinginkan.','Salah: baru datang besok.')],
'Putih tidak ada yang lebih besar; biru L ada tapi sudah punya biru; hitam L datang besok. "Saya datang lagi besok."')
L('ir1','病院で 医者が 話しています。',['男：かぜですね。薬を 出します。白い 薬は 朝と 夜、食事の あとに 飲んで ください。','男：赤い 薬は 熱が 38度より 高いときだけです。'],'熱が 37度の とき、夜の 食事の あとで 何を 飲みますか。','37°C di bawah 38, jadi hanya obat putih.',[
('白い 薬だけ','hanya obat putih','Putih diminum pagi dan malam.','Benar.'),('赤い 薬だけ','hanya obat merah','Merah hanya jika di atas 38.','Salah: 37 belum cukup, dan putih tetap diminum.'),('白い 薬と 赤い 薬','putih dan merah','Berlaku jika demam di atas 38.','Salah: demam 37.'),('何も 飲まない','tidak minum apa pun','—','Salah: obat putih rutin.')],
'Ini flu. Obat putih diminum pagi dan malam setelah makan. Obat merah hanya jika demam di atas 38 derajat.')
L('ir1','駅の アナウンスです。',['女：2番線の 急行電車は、車両の 点検の ため、本日は 運休します。さくら駅へ いらっしゃる お客様は、1番線の 各駅停車に ご乗車ください。'],'さくら駅へ 行く 人は どうしますか。','Ekspres batal; naik kereta lokal peron 1.',[
('1番線の 各駅停車に 乗る','naik kereta lokal di peron 1','Instruksi pengumuman.','Benar.'),('2番線で 急行を 待つ','menunggu ekspres di peron 2','—','Salah: 運休 = tidak beroperasi, bukan terlambat.'),('1番線の 急行に 乗る','naik ekspres peron 1','—','Salah: yang di peron 1 kereta lokal.'),('バスに 乗りかえる','ganti naik bus','Biasanya 振替バス disebut jelas.','Salah: bus tidak disebut.')],
'Kereta ekspres peron 2 tidak beroperasi hari ini karena pemeriksaan. Yang menuju Stasiun Sakura silakan naik kereta lokal di peron 1.')
L('ir1','工場で 男の人が 新しい人に 説明しています。',['男：仕事が 終わったら、まず 機械の 電源を 切って ください。そうじは そのあとです。','男：そうじが 終わったら、この ノートに 時間を 書いて、それから 着がえて ください。'],'そうじの すぐ あとで、何を しますか。','Setelah bersih-bersih: tulis jam di buku.',[
('ノートに 時間を 書く','menulis jam di buku','Urutan ketiga.','Benar.'),('着がえる','ganti baju','Urutan terakhir.','Salah: setelah menulis.'),('機械の 電源を 切る','mematikan mesin','Urutan pertama.','Salah: sebelum bersih-bersih.'),('うちへ 帰る','pulang','—','Salah: tidak disebut.')],
'Selesai kerja: matikan mesin dulu, lalu bersih-bersih. Selesai bersih-bersih, tulis jam di buku ini, lalu ganti baju.')
L('ir1','友だち 二人が 話しています。',['女：土曜日の バーベキュー、何を 持って 行けば いい？','男：肉と 飲み物は ぼくが 買うよ。やさいは 田中さんが 持って 来るって。','女：じゃ、紙の お皿は？','男：それは 去年のが あまってる。あ、タオルが あると 助かるな。'],'女の人は 何を 持って 行きますか。','Yang masih dibutuhkan: handuk.',[
('タオル','handuk','タオルがあると助かる = tolong bawa.','Benar.'),('飲み物','minuman','Dibeli pria.','Salah.'),('やさい','sayur','Dibawa Tanaka.','Salah.'),('紙の お皿','piring kertas','Sisa tahun lalu masih ada.','Salah: tidak perlu.')],
'Daging dan minuman dibeli pria, sayur dibawa Tanaka, piring kertas masih sisa. "Kalau ada handuk, membantu sekali."')
L('ir1','留守番電話の メッセージです。',['女：もしもし、さくら歯科です。あしたの 10時の ご予約ですが、先生の 都合で、午後2時に 変えて いただきたいんです。ご都合が 悪い 場合だけ、お電話を ください。'],'2時で いい 場合、どうしますか。','Telepon hanya jika tidak bisa; jika bisa, langsung datang jam 2.',[
('電話を しないで、2時に 行く','tidak menelepon, datang jam 2','場合だけ = hanya bila.','Benar.'),('電話を してから、2時に 行く','telepon dulu lalu datang','—','Salah: tidak diminta kalau bisa.'),('10時に 行く','datang jam 10','Jadwal lama.','Salah: sudah diubah.'),('電話を して、ほかの 日に する','telepon, ganti hari','Jika 2 siang tidak bisa.','Salah: situasinya bisa.')],
'Klinik gigi Sakura: janji besok jam 10 mohon diubah ke jam 2 siang. Telepon hanya jika waktunya tidak cocok.')
L('ir1','アパートで 女の人が 説明しています。',['女：燃える ごみは 月曜と 木曜です。ペットボトルは 水曜日です。','女：ペットボトルは、ふたと ラベルを とって ください。ふたは 燃えない ごみでは なくて、プラスチックの 日に 出します。'],'ペットボトルの ふたは、どう しますか。','Tutup dibuang pada hari sampah plastik.',[
('プラスチックの 日に 出す','buang pada hari plastik','Penjelasan terakhir.','Benar.'),('ペットボトルと いっしょに 水曜日に 出す','bersama botol hari Rabu','—','Salah: tutup harus dilepas.'),('燃えない ごみに 出す','sebagai sampah tak terbakar','—','Salah: 燃えないごみではなくて.'),('月曜日か 木曜日に 出す','Senin/Kamis','Hari sampah terbakar.','Salah.')],
'Sampah terbakar Senin dan Kamis, botol PET Rabu. Lepas tutup dan label. Tutup dibuang bukan sebagai sampah tak terbakar, tetapi pada hari plastik.')
L('ir1','会社で 男の人が 電話を しています。',['女：すみません、山田は ただいま 席を はずしております。','男：そうですか。何時ごろ もどられますか。','女：1時間ほどで もどると 思います。もどりましたら、こちらから お電話いたしましょうか。','男：いえ、3時ごろ もう一度 こちらから かけます。'],'男の人は このあと どうしますか。','Pria akan menelepon lagi sekitar jam 3.',[
('3時ごろ もう一度 電話する','menelepon lagi sekitar jam 3','こちらからかけます.','Benar.'),('山田さんの 電話を 待つ','menunggu telepon Yamada','Tawaran resepsionis.','Salah: ditolak (いえ).'),('1時間 電話で 待つ','menunggu 1 jam di telepon','—','Salah.'),('会社へ 会いに 行く','datang ke kantor','—','Salah: tidak disebut.')],
'Yamada sedang tidak di tempat, kembali sekitar 1 jam lagi. Ditawari ditelepon balik, pria menjawab: tidak, saya yang telepon lagi sekitar jam 3.')
L('ir2','市の お知らせの 放送です。',['男：台風が 近づいて います。今夜、強い 雨に なる 見こみです。避難所は 中央小学校です。ペットを つれて いる 方は、市民センターを 利用して ください。'],'犬と いっしょに 避難する 人は どこへ 行きますか。','Yang membawa hewan ke pusat warga.',[
('市民センター','pusat warga','Khusus yang membawa hewan.','Benar.'),('中央小学校','SD Chuo','Tempat evakuasi umum.','Salah: bawa hewan diarahkan ke tempat lain.'),('市の 病院','rumah sakit kota','—','Salah: tidak disebut.'),('自分の 家に いる','tetap di rumah','—','Salah: ditanya tempat mengungsi.')],
'Topan mendekat, malam ini diperkirakan hujan deras. Tempat evakuasi SD Chuo. Yang membawa hewan peliharaan gunakan pusat warga.')
L('ir2','二人が 旅行に ついて 話しています。',['男：京都は どうでした？','女：お寺は すばらしかったんですが、人が 多すぎて、ゆっくり 見られなかったんです。次は 朝 早く 行くように します。'],'女の人は 何が 残念でしたか。','Terlalu ramai sehingga tidak bisa melihat santai.',[
('ゆっくり 見られなかった こと','tidak bisa melihat dengan santai','Penyebab: terlalu ramai.','Benar.'),('お寺が よくなかった こと','kuilnya kurang bagus','—','Salah: kuilnya すばらしかった.'),('朝 早く 起きた こと','bangun pagi','—','Salah: itu rencana berikutnya.'),('京都へ 行けなかった こと','tidak bisa ke Kyoto','—','Salah: sudah pergi.')],
'Kuilnya luar biasa, tapi terlalu ramai sehingga tidak bisa melihat santai. Lain kali akan diusahakan datang pagi.')
L('ir2','会社で 上司が 話しています。',['男：来月から 勤務表の 出し方が 変わります。今までは 紙でしたが、これからは スマホで 出すことに なりました。しめ切りは 同じ、毎月 20日です。'],'何が 変わりますか。','Yang berubah cara pengumpulan.',[
('勤務表の 出し方','cara menyerahkan jadwal kerja','Dari kertas ke ponsel.','Benar.'),('しめ切りの 日','tanggal tenggat','—','Salah: 同じ (tetap tanggal 20).'),('仕事の 時間','jam kerja','—','Salah: tidak disebut.'),('給料の 日','tanggal gaji','—','Salah: tidak disebut.')],
'Mulai bulan depan cara menyerahkan jadwal kerja berubah: dari kertas menjadi lewat ponsel. Tenggat tetap tanggal 20.')

# ===== 読解 (9 ir1 + 3 ir2) =====
def R(lv,p,q,benar,o,tj): Q('reading',lv,q,benar,o,tj,p=p)
p1='【社内メール】\nみなさんへ\n金曜日の 歓迎会は、店の 都合で 6時から 7時に なりました。場所は 同じです。\n来られなく なった 人だけ、水曜日までに 佐藤に 知らせて ください。\n会費は 当日、受付で はらって ください。'
t1='[Email kantor] Pesta penyambutan Jumat diubah dari jam 6 ke jam 7 karena pihak toko. Tempat sama. Hanya yang jadi tidak bisa datang, beri tahu Sato paling lambat Rabu. Iuran dibayar hari itu di meja penerimaan.'
R('ir1',p1,'水曜日までに 連絡する 人は だれですか。','Hanya yang jadi tidak bisa datang.',[
('参加できなく なった 人','yang jadi tidak bisa ikut','来られなくなった人だけ.','Benar.'),('参加する 人 全員','semua peserta','—','Salah: ada kata だけ.'),('時間が 分からない 人','yang tidak tahu jam','—','Salah: tidak disebut.'),('会費を はらう 人','yang membayar iuran','—','Salah: iuran dibayar hari itu.')],t1)
R('ir1',p1,'メールの 内容と 合っているのは どれですか。','Waktu berubah, tempat tetap.',[
('時間は 変わったが、場所は 同じだ。','jam berubah, tempat sama','Sesuai isi email.','Benar.'),('場所も 時間も 変わった。','tempat dan jam berubah','—','Salah: 場所は同じ.'),('会費は 水曜日までに はらう。','iuran sampai Rabu','—','Salah: Rabu batas lapor.'),('歓迎会は 6時に 始まる。','mulai jam 6','Jadwal lama.','Salah.')],t1)
p2='【図書館の お知らせ】\n・本は 一人 10さつまで、2週間 借りられます。\n・ほかの 人の 予約が ない 本は、1回だけ 期間を 延ばせます。\n・返すのが おくれた 人は、返すまで 新しい 本を 借りられません。\n・休みの 日は、入口の 横の ポストに 返して ください。CDは ポストに 入れないで ください。'
t2='[Perpustakaan] Maks 10 buku, 2 minggu. Buku tanpa reservasi orang lain bisa diperpanjang sekali. Yang telat mengembalikan tidak bisa meminjam baru sampai dikembalikan. Hari libur: kembalikan ke kotak di samping pintu. CD jangan dimasukkan ke kotak.'
R('ir1',p2,'期間を 延ばせる 本は どれですか。','Syarat: tidak ada reservasi orang lain, sekali saja.',[
('予約が なくて、まだ 一度も 延ばして いない 本','tanpa reservasi dan belum pernah diperpanjang','Memenuhi dua syarat.','Benar.'),('予約が ある 本','buku yang direservasi','—','Salah: tidak boleh.'),('一度 延ばした 本','sudah diperpanjang sekali','—','Salah: hanya 1回.'),('どの 本でも 何回でも','buku apa pun, berkali-kali','—','Salah.')],t2)
R('ir1',p2,'図書館が 休みの 日に、本と CDを 返したいです。どうしますか。','Buku ke kotak; CD tidak boleh.',[
('本は ポストに 入れ、CDは 開いて いる 日に 返す','buku ke kotak, CD di hari buka','CD dilarang masuk kotak.','Benar.'),('本も CDも ポストに 入れる','keduanya ke kotak','—','Salah: CD dilarang.'),('CDだけ ポストに 入れる','hanya CD ke kotak','—','Salah: terbalik.'),('どちらも 返せない','keduanya tidak bisa','—','Salah: buku bisa.')],t2)
p3='リンさんへ\nおつかれさまです。冷蔵庫の 牛乳は 今日までなので、飲んで しまって ください。\nたまごは 私が 帰りに 買います。パンは まだ ありますから、買わなくて いいです。\nそれから、7時ごろ 荷物が とどくので、受けとって おいて もらえると 助かります。\nマイ'
t3='Untuk Lin. Susu di kulkas kedaluwarsa hari ini, tolong habiskan. Telur saya beli saat pulang. Roti masih ada, tidak usah beli. Sekitar jam 7 ada paket datang; akan sangat membantu kalau diterimakan. — Mai'
R('ir1',p3,'リンさんが しなくても いい ことは どれですか。','Lin tidak perlu membeli roti (juga telur dibeli Mai).',[
('パンを 買う','membeli roti','買わなくていい.','Benar.'),('牛乳を 飲む','minum susu','Diminta.','Salah: harus dilakukan.'),('荷物を 受けとる','menerima paket','Diminta halus.','Salah.'),('7時ごろ 家に いる','di rumah sekitar jam 7','Perlu agar bisa menerima paket.','Salah: diperlukan.')],t3)
p4='【求人】コンビニスタッフ\n時間：① 6時〜9時 ② 17時〜22時\n週2日から OK。土日 どちらか 働ける 人。\n時給：1,100円（22時まで）\nはじめての 人も かんげい。日本語で あいさつや 簡単な 会話が できる 人。'
t4='[Lowongan] Jam ① 06-09 ② 17-22. Minimal 2 hari/minggu. Harus bisa kerja salah satu: Sabtu atau Minggu. Upah 1.100 yen/jam. Pemula diterima. Bisa salam dan percakapan sederhana bahasa Jepang.'
R('ir1',p4,'この 仕事が できる 人は だれですか。','Harus ≥2 hari, bisa Sabtu/Minggu, jam cocok.',[
('火曜と 土曜の 夜に 働ける、はじめての 人','pemula, bisa Selasa dan Sabtu malam','Memenuhi hari dan akhir pekan.','Benar.'),('月曜から 金曜の 朝だけ 働ける 人','hanya pagi Senin-Jumat','—','Salah: tidak bisa Sabtu/Minggu.'),('日曜日だけ 働ける 人','hanya Minggu','—','Salah: minimal 2 hari.'),('土日の 昼12時から 働きたい 人','ingin mulai jam 12 di akhir pekan','—','Salah: tidak ada sif siang.')],t4)
R('ir1',p4,'②の 時間に 1日 最後まで 働くと、いくらに なりますか。','17-22 = 5 jam × 1.100 = 5.500.',[
('5,500円','5.500 yen','5 jam.','Benar.'),('3,300円','3.300 yen','3 jam = sif ①.','Salah: itu sif pagi.'),('4,400円','4.400 yen','4 jam.','Salah: salah hitung.'),('6,600円','6.600 yen','6 jam.','Salah: salah hitung.')],t4)
p5='わたしは 先月から 自転車で 会社に 通っています。バスより 時間は 少し かかりますが、お金が かかりませんし、運動にも なります。ただ、雨の 日は あぶないので、バスに 乗るように しています。'
t5='Sejak bulan lalu saya ke kantor naik sepeda. Sedikit lebih lama daripada bus, tapi gratis dan jadi olahraga. Namun saat hujan berbahaya, jadi saya usahakan naik bus.'
R('ir1',p5,'文章と 合って いるのは どれですか。','Sepeda lebih lama daripada bus.',[
('自転車は バスより 時間が かかる。','sepeda lebih lama dari bus','Sesuai kalimat kedua.','Benar.'),('自転車は バスより はやい。','sepeda lebih cepat','—','Salah: terbalik.'),('毎日 必ず 自転車で 行く。','selalu naik sepeda','—','Salah: hujan naik bus.'),('運動の ために バスを やめて、一度も 乗らない。','tidak pernah naik bus lagi','—','Salah: saat hujan naik bus.')],t5)
R('ir1',p5,'雨の 日に バスに 乗るのは どうしてですか。','Karena bersepeda saat hujan berbahaya.',[
('自転車は あぶないから','karena sepeda berbahaya','雨の日はあぶないので.','Benar.'),('バスの ほうが 安いから','bus lebih murah','—','Salah: sepeda yang gratis.'),('運動に なるから','jadi olahraga','Alasan memilih sepeda.','Salah.'),('会社の きまりだから','aturan kantor','—','Salah: tidak disebut.')],t5)
p6='【市民プール 利用の 注意】\n・小学3年生までの 子どもは、大人と いっしょで なければ 入れません。\n・食べ物は 持ちこめません。飲み物は、ふたの ある ものなら、休む 場所で 飲めます。\n・雷の ときは、屋外プールだけ 利用を 中止します。料金は 返しません。'
t6='[Kolam renang] Anak sampai kelas 3 SD tidak boleh masuk tanpa orang dewasa. Makanan dilarang. Minuman bertutup boleh diminum di area istirahat. Saat petir, hanya kolam luar yang ditutup; biaya tidak dikembalikan.'
R('ir2',p6,'してもいいのは どれですか。','Minuman bertutup di area istirahat boleh.',[
('ふたの ある 飲み物を 休む 場所で 飲む','minum minuman bertutup di area istirahat','Memenuhi dua syarat.','Benar.'),('プールの 中で お茶を 飲む','minum teh di kolam','—','Salah: hanya di area istirahat.'),('休む 場所で おにぎりを 食べる','makan onigiri','—','Salah: makanan dilarang masuk.'),('小学2年生が 一人で 入る','anak kelas 2 masuk sendiri','—','Salah: wajib didampingi.')],t6)
R('ir2',p6,'雷が 鳴った とき、どうなりますか。','Hanya kolam luar ditutup, tanpa refund.',[
('屋外プールは 使えないが、お金は 返らない','kolam luar tutup, uang tidak kembali','Sesuai poin ketiga.','Benar.'),('全部の プールが 使えなくなる','semua kolam tutup','—','Salah: 屋外だけ.'),('お金を 返して もらえる','uang dikembalikan','—','Salah: 返しません.'),('大人だけ 泳げる','hanya dewasa boleh berenang','—','Salah: tidak disebut.')],t6)
R('ir2','日本に 来たばかりの ころ、私は 分からなくても 「はい」と 言って いました。そのせいで、仕事で まちがえた ことが あります。今は、分からない ときは すぐに 聞くように しています。聞くと、先輩は ていねいに 教えて くれます。','筆者は 今、どうして いますか。','Sekarang langsung bertanya bila tidak paham.',[
('分からない ときは すぐ 質問する','langsung bertanya bila tidak paham','聞くようにしています.','Benar.'),('分からなくても 「はい」と 言う','tetap bilang "ya"','Kebiasaan lama.','Salah.'),('先輩に 聞かないで 自分で 調べる','mencari sendiri tanpa tanya','—','Salah.'),('まちがえないように 仕事を へらす','mengurangi kerja','—','Salah: tidak disebut.')],'Saat baru datang ke Jepang, saya bilang "ya" walau tidak paham, sehingga pernah salah kerja. Sekarang kalau tidak paham langsung bertanya, dan senior mengajari dengan sabar.')
