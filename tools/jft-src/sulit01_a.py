# Tryout sulit 01 - soal orisinal Shirose. Format: Q(sec, lv, soal, benar_penjelasan, [opsi...], terjemahan, **extra)
# opsi = (teks, arti, pakai, kenapa); opsi PERTAMA = jawaban benar (diacak saat build).
S=[]
def Q(sec,lv,q,benar,o,tj="",**x): S.append(dict(sec=sec,lv=lv,q=q,benar=benar,o=o,tj=tj,**x))

# ===== 文字と語彙 (9 ir1 + 3 ir2) =====
Q('vocab','ir1','あしたは 朝が 早いので、今日は 早く ねる（　）。','ことにする = memutuskan sendiri. Pembicara memutuskan tidur cepat.',[
('ことにします','memutuskan untuk…','Dipakai untuk keputusan sendiri. 例: 毎日歩くことにします。','Benar: tidur cepat adalah keputusan pembicara.'),
('ことになります','jadinya…, diputuskan pihak lain','Dipakai untuk keputusan dari luar. 例: 転勤することになります。','Salah: tidak ada pihak lain yang memutuskan.'),
('ようになります','menjadi bisa/terbiasa','Dipakai untuk perubahan bertahap. 例: 話せるようになります。','Salah: ini keputusan malam ini, bukan perubahan bertahap.'),
('ことがあります','kadang/pernah','Dipakai untuk kejadian yang sesekali. 例: 遅れることがあります。','Salah: tidak cocok dengan 今日は.')])
Q('vocab','ir1','この 道を まっすぐ 行って、二つ目の かどを 右に（　）ください。','Berbelok = 曲がる.',[
('曲がって','berbelok','Untuk arah jalan. 例: 左に曲がってください。','Benar: 右に曲がる = belok kanan.'),
('止まって','berhenti','Untuk berhenti di titik tertentu. 例: 信号で止まってください。','Salah: berhenti memakai で, bukan 右に.'),
('渡って','menyeberang','Untuk jalan/jembatan, pakai を. 例: 橋を渡ってください。','Salah: yang diseberangi harus ditandai を.'),
('乗り換えて','ganti kendaraan','Untuk pindah kereta/bus. 例: 次の駅で乗り換えてください。','Salah: ini petunjuk jalan kaki, bukan ganti kereta.')])
Q('vocab','ir1','来週の 水曜日は 都合が（　）ので、別の 日に して もらえませんか。','都合が悪い = waktunya tidak cocok.',[
('悪い','tidak cocok (waktu)','都合が悪い dipakai untuk menolak jadwal dengan halus.','Benar: karena itu minta hari lain.'),
('いい','cocok, bisa','都合がいい = waktunya pas. 例: 土曜日は都合がいいです。','Salah: kalau cocok tidak perlu minta ganti hari.'),
('ひまな','senggang','ひま dipakai untuk orang/waktu luang. 例: ひまな時。','Salah: tidak berpasangan dengan 都合が.'),
('忙しい','sibuk','Untuk orang atau jadwal. 例: 仕事が忙しい。','Salah: ungkapan bakunya bukan 都合が忙しい.')])
Q('vocab','ir1','熱は ありませんが、のどが（　）、せきも 出ます。','Tenggorokan sakit = のどが痛い, disambung bentuk くて.',[
('痛くて','sakit','～が痛い untuk nyeri. 例: 頭が痛くて寝られません。','Benar: gejala disambung dengan くて.'),
('寒くて','dingin (udara/badan)','Untuk rasa dingin. 例: 今日は寒くて外に出たくないです。','Salah: tenggorokan tidak disebut 寒い.'),
('重くて','berat','Untuk benda atau badan terasa berat. 例: かばんが重いです。','Salah: bukan gejala tenggorokan yang lazim.'),
('眠くて','mengantuk','Untuk kantuk, bukan bagian tubuh. 例: 眠くて勉強できません。','Salah: tenggorokan tidak mengantuk.')])
Q('vocab','ir1','「欠勤」の 意味に いちばん 近いのは どれですか。','欠勤 = tidak masuk kerja.',[
('仕事を 休むこと','tidak masuk kerja','Istilah kantor di jadwal/laporan. 例: 欠勤の連絡。','Benar: 欠 = kurang/absen, 勤 = bekerja.'),
('仕事に 遅れること','terlambat kerja','Istilahnya 遅刻. 例: 遅刻しました。','Salah: ini arti 遅刻.'),
('早く 帰ること','pulang lebih awal','Istilahnya 早退. 例: 熱があるので早退します。','Salah: ini arti 早退.'),
('長く 働くこと','lembur','Istilahnya 残業. 例: 今日は残業です。','Salah: ini arti 残業.')])
Q('vocab','ir1','電車が 事故で 30分 おくれました。駅で（　）を もらいました。','Bukti keterlambatan dari stasiun = 遅延証明書.',[
('遅延証明書','surat keterangan kereta terlambat','Diminta di stasiun untuk ditunjukkan ke kantor/sekolah.','Benar: sesuai situasi kereta terlambat.'),
('領収書','kuitansi','Bukti pembayaran. 例: 領収書をください。','Salah: tidak ada pembayaran.'),
('保険証','kartu asuransi','Dibawa ke rumah sakit.','Salah: tidak berkaitan dengan kereta.'),
('申込書','formulir pendaftaran','Untuk mendaftar sesuatu. 例: 申込書を書きます。','Salah: tidak sedang mendaftar.')])
Q('vocab','ir1','この 薬は 一日 三回、食事の あとで（　）ください。','Minum obat = 薬を飲む.',[
('飲んで','minum','Obat telan memakai 飲む.','Benar: obat diminum setelah makan.'),
('食べて','makan','Untuk makanan. 例: 朝ご飯を食べます。','Salah: obat tidak memakai 食べる.'),
('ぬって','mengoleskan','Untuk salep. 例: この薬をぬってください。','Salah: salep tidak terikat "setelah makan".'),
('はって','menempelkan','Untuk koyo/plester. 例: シップをはります。','Salah: ini obat minum tiga kali sehari.')])
Q('vocab','ir1','すみません、この 書類の 書き方が よく 分からないので、（　）いただけませんか。','Minta diajari = 教えていただけませんか.',[
('教えて','mengajari, memberi tahu','Permintaan sopan: ～ていただけませんか.','Benar: lawan bicara yang mengajari.'),
('習って','belajar dari orang','Subjeknya yang belajar. 例: 先生に習います。','Salah: berarti meminta lawan bicara belajar.'),
('覚えて','menghafal','Untuk mengingat. 例: 名前を覚えます。','Salah: bukan bantuan yang diminta.'),
('調べて','mencari tahu','Untuk menyelidiki. 例: 時間を調べます。','Salah: yang diminta diajari, bukan menyuruh orang menyelidiki.')])
Q('vocab','ir1','ごみは 決まった 曜日の 朝、決まった 場所に（　）ください。','Membuang sampah ke tempat pengumpulan = ごみを出す.',[
('出して','mengeluarkan (sampah)','ごみを出す = menaruh sampah di titik angkut.','Benar: ini ungkapan baku aturan sampah.'),
('置いて行って','menaruh lalu pergi','Untuk meninggalkan barang. 例: 荷物を置いて行きます。','Salah: kurang tepat, bukan istilah aturan sampah.'),
('落として','menjatuhkan','Untuk barang jatuh/hilang. 例: さいふを落としました。','Salah: artinya menjatuhkan.'),
('しまって','menyimpan','Untuk memasukkan ke tempat simpan. 例: 服をしまいます。','Salah: sampah tidak disimpan.')])
Q('vocab','ir2','来月から 新しい 工場で 働く（　）。会社が 決めました。','Keputusan dari perusahaan = ことになる.',[
('ことになりました','diputuskan bahwa…','Keputusan dari luar diri. 例: 引っ越すことになりました。','Benar: 会社が決めました.'),
('ことにしました','saya memutuskan…','Keputusan sendiri.','Salah: yang memutuskan perusahaan.'),
('ようにしています','berusaha rutin','Kebiasaan yang diupayakan. 例: 野菜を食べるようにしています。','Salah: bukan kebiasaan.'),
('ばかりです','baru saja','Pakai bentuk た. 例: 来たばかりです。','Salah: kejadiannya bulan depan.')])
Q('vocab','ir2','この 建物の 中では たばこを すうことが（　）されています。','禁止されている = dilarang.',[
('禁止','larangan','Dipakai di pengumuman resmi.','Benar: merokok di gedung dilarang.'),
('予約','reservasi','例: 席を予約します。','Salah: tidak masuk akal.'),
('案内','pemberitahuan/panduan','例: 店を案内します。','Salah: tidak menyatakan larangan.'),
('利用','pemakaian','例: 図書館を利用します。','Salah: tidak membentuk arti aturan di sini.')])
Q('vocab','ir2','大雨の ため、川の 近くの 人は 早めに（　）してください。','避難 = mengungsi.',[
('避難','mengungsi','Dipakai di pengumuman bencana.','Benar: warga dekat sungai diminta mengungsi.'),
('洗濯','mencuci pakaian','例: 週末に洗濯します。','Salah: tidak ada hubungannya dengan keselamatan.'),
('帰国','pulang ke negara asal','例: 来年帰国します。','Salah: tidak berkaitan dengan hujan lebat.'),
('停電','listrik padam','Biasanya 停電します sebagai kejadian.','Salah: bukan tindakan yang bisa diminta.')])

# ===== 会話と表現 (3 ir1 + 1 ir2) =====
Q('conv','ir1','（職場）A「この 荷物、倉庫に 運んで もらえますか。」\nB「すみません、今 ちょっと 手が はなせないんです。（　）」','Menolak sementara, lalu menawarkan waktu lain.',[
('10分後でも いいですか。','Boleh 10 menit lagi?','Menawar waktu dengan sopan.','Benar: tidak bisa sekarang, tawarkan nanti.'),
('もう 運びました。','Sudah saya angkut.','Melapor pekerjaan selesai.','Salah: bertentangan dengan "tidak bisa sekarang".'),
('運んでは いけません。','Tidak boleh diangkut.','Melarang.','Salah: kasar dan tidak nyambung.'),
('手伝って くれて ありがとう。','Terima kasih sudah membantu.','Berterima kasih setelah dibantu.','Salah: belum ada yang membantu.')],
'A: Bisa tolong bawa barang ini ke gudang? B: Maaf, tangan saya sedang tidak bisa lepas.')
Q('conv','ir1','（病院）医者「今日は おふろに 入らないで ください。」\n患者「シャワー（　）」\n医者「シャワーなら いいですよ。」','Jawaban dokter berupa izin, jadi pasien bertanya izin.',[
('も だめですか。','…juga tidak boleh?','Menanyakan batas larangan.','Benar: dijawab "kalau shower boleh".'),
('を あびなければ なりませんか。','…wajib?','Menanyakan kewajiban.','Salah: jawabannya soal boleh, bukan wajib.'),
('を あびたことが ありますか。','…pernah?','Menanyakan pengalaman.','Salah: tidak relevan dengan perawatan.'),
('を あびて くれませんか。','…mau mandikan untuk saya?','Meminta lawan bicara melakukan.','Salah: berarti menyuruh dokter mandi.')],
'Dokter: Hari ini jangan berendam. Pasien: Shower juga tidak boleh? Dokter: Kalau shower boleh.')
Q('conv','ir1','（友だち）A「日曜日、いっしょに 映画を 見に 行かない？」\nB「行きたいんだけど、日曜日は ちょっと…。」\nA「（　）」','「ちょっと…」 = menolak halus. Balasan wajar: menerima dan tawarkan lain kali.',[
('そっか。じゃ、また 今度ね。','Oh begitu. Lain kali ya.','Menerima penolakan dengan santai.','Benar: A paham B tidak bisa.'),
('よかった。じゃ、日曜日にね。','Syukurlah, sampai Minggu.','Menutup janji yang disetujui.','Salah: B tidak menyetujui.'),
('少しだけ 見るんだね。','Nontonnya sedikit saja ya.','Mengartikan ちょっと sebagai "sedikit".','Salah: di sini ちょっと artinya sungkan menolak.'),
('どういたしまして。','Sama-sama.','Membalas terima kasih.','Salah: tidak ada ucapan terima kasih.')],
'A: Hari Minggu nonton yuk? B: Mau sih, tapi Minggu agak… A: …')
Q('conv','ir2','（アパート）大家「夜の せんたくは、となりの 人の めいわくに なるので…。」\n住人「（　）」','大家 menegur halus. Jawaban wajar: minta maaf dan berjanji memperbaiki.',[
('すみません。これから 気を つけます。','Maaf, ke depan saya hati-hati.','Menerima teguran.','Benar: minta maaf + janji.'),
('いいえ、かまいませんよ。','Tidak apa-apa kok.','Diucapkan oleh pihak yang dimintai izin/maaf.','Salah: penghuni yang ditegur, bukan yang memberi izin.'),
('じゃ、お願いします。','Kalau begitu mohon ya.','Meminta orang lain melakukan.','Salah: tidak ada yang diminta.'),
('それは よかったですね。','Syukurlah ya.','Menanggapi kabar baik.','Salah: ini teguran.')],
'Pemilik: Mencuci malam hari mengganggu tetangga, jadi… Penghuni: …')

# ===== 文法 (10) =====
def B(lv,q,benar,o,tj=""): Q('conv',lv,q,benar,o,tj,kat='bunpou')
B('ir1','熱が あるので、今日は 仕事を（　）いいですか。','Minta izin tidak bekerja: 休んでも.',[
('休んでも','boleh libur','～てもいいですか = minta izin.','Benar.'),('休んでは','(dipakai dengan いけません)','～てはいけません = larangan.','Salah: tidak bersambung dengan いいですか.'),('休まないと','kalau tidak libur','～ないといけない = harus.','Salah: ～ないといいですか tidak berarti minta izin.'),('休むのが','hal libur','～のがいいです untuk kesukaan/penilaian.','Salah: menjadi bertanya "apakah libur itu bagus?", bukan minta izin.')])
B('ir1','この ボタンを 押す（　）、おつりが 出ます。','Hasil otomatis: kamus + と.',[
('と','begitu…, pasti…','Sebab-akibat otomatis: mesin, alam, jalan.','Benar.'),('なら','kalau memang…','Menanggapi topik lawan bicara. 例: 京都なら秋がいいです。','Salah: bukan akibat otomatis.'),('のに','padahal','Menyatakan hasil di luar dugaan.','Salah: kembalian keluar itu wajar.'),('ながら','sambil','Pakai batang ます.','Salah: bentuk 押すながら tidak ada.')])
B('ir1','この ケーキは あまくて おいしいですが、食べ（　）と 太りますよ。','Berlebihan: batang ます + すぎる.',[
('すぎる','terlalu…','Untuk hal berlebihan.','Benar: 食べすぎると.'),('やすい','mudah…','例: このパンは食べやすい。','Salah: "mudah dimakan" tidak menyebabkan gemuk.'),('にくい','sulit…','例: 骨があって食べにくい。','Salah: sulit dimakan tidak membuat gemuk.'),('たがる','(orang lain) ingin…','例: 子どもが食べたがる。','Salah: subjeknya lawan bicara yang dinasihati.')])
B('ir1','日本に 来る 前は、ひらがなも 読めませんでしたが、今は 読める（　）なりました。','Perubahan kemampuan: ようになる.',[
('ように','menjadi (bisa)','Bentuk potensial + ようになる.','Benar.'),('ことに','(diputuskan)','～ことになる = keputusan.','Salah: kemampuan bukan keputusan.'),('そうに','tampak…','～そう untuk kelihatan.','Salah: tidak membentuk perubahan kemampuan.'),('ために','demi','Untuk tujuan.','Salah: ためになる berarti bermanfaat.')])
B('ir1','雨が 降り（　）ですから、かさを 持って 行きましょう。','Kelihatan akan hujan: batang ます + そうです.',[
('そう','tampaknya akan','Dari pengamatan langsung.','Benar: 降りそうです.'),('らしい','katanya','Pakai bentuk biasa: 降るらしい.','Salah: らしい tidak menempel ke batang ます.'),('よう','seperti','Pakai bentuk biasa: 降るようです.','Salah: 降りようです tidak benar.'),('ながら','sambil','Dua aksi bersamaan.','Salah: tidak bisa diikuti です begini.')])
B('ir1','会社の 人に 引っ越しを 手伝って（　）。とても 助かりました。','Saya menerima bantuan: ～てもらう.',[
('もらいました','saya dibantu (menerima)','Pemberi bantuan ditandai に.','Benar: 会社の人に.'),('くれました','(dia) membantu saya','Pemberi bantuan ditandai が/は.','Salah: partikelnya に, subjeknya saya.'),('あげました','saya bantu orang lain','Memberi bantuan.','Salah: berarti saya yang membantu, bertentangan dengan 助かりました.'),('みました','mencoba','～てみる.','Salah: tidak berarti dibantu.')])
B('ir2','パスポートを なくして（　）。どうしたら いいですか。','Penyesalan/kejadian tak diinginkan: ～てしまう.',[
('しまいました','terlanjur…','Untuk hal yang disesali.','Benar.'),('おきました','sudah disiapkan','Persiapan. 例: 切符を買っておきました。','Salah: kehilangan bukan persiapan.'),('ありました','sudah di-…-kan','～てある pakai kata kerja disengaja.','Salah: kehilangan tidak disengaja.'),('みました','sudah mencoba','～てみる.','Salah: tidak ada orang mencoba kehilangan.')])
B('ir2','エアコンは もう つけて（　）から、すぐ 会議が できます。','Keadaan hasil tindakan disengaja: ～てある.',[
('あります','sudah di-…-kan (siap)','Kata kerja transitif + てある.','Benar.'),('ください','tolong…','例: 電気をつけてください。','Salah: ください tidak bisa disambung から seperti ini; もう juga menunjukkan sudah dilakukan.'),('いきます','…seterusnya','Perubahan menjauh.','Salah: tidak cocok.'),('ほしいです','ingin orang lain…','Permintaan.','Salah: もう menunjukkan sudah dilakukan.')])
B('ir2','かぜを ひかない（　）、毎日 手を よく 洗っています。','Tujuan dengan kata kerja negatif: ように.',[
('ように','supaya','Dipakai dengan bentuk ない atau potensial.','Benar.'),('ために','demi','Dipakai dengan kata kerja kehendak bentuk kamus.','Salah: tidak lazim setelah ひかない sebagai tujuan.'),('ので','karena','Alasan.','Salah: "karena tidak flu" membalik maksud.'),('まま','dalam keadaan','例: 立ったまま食べる。','Salah: bukan tujuan.')])
B('ir2','さっき 昼ご飯を 食べた（　）なので、まだ おなかが すいていません。','Baru saja: bentuk た + ばかり.',[
('ばかり','baru saja','Bentuk た + ばかり.','Benar: ばかりなので.'),('まえ','sebelum','Pakai bentuk kamus: 食べる前。','Salah: 食べた前 tidak benar.'),('はず','seharusnya','Dugaan kuat. 例: 食べたはずです。','Salah: pembicara tahu sendiri, bukan menduga.'),('こと','pengalaman','～たことがある.','Salah: tidak membentuk "baru saja".')])
