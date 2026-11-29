# Tryout sulit 01 - soal orisinal Shirose. Format: Q(sec, lv, soal, benar_penjelasan, [opsi...], terjemahan, **extra)
# opsi = (teks, arti, pakai, kenapa); opsi PERTAMA = jawaban benar (diacak saat build).
S=[]
def Q(sec,lv,q,benar,o,tj="",**x): S.append(dict(sec=sec,lv=lv,q=q,benar=benar,o=o,tj=tj,**x))

# ===== 文字と語彙 (9 ir1 + 3 ir2) — 4 tipe resmi JFT-Basic, masing-masing 3 soal, 3 pilihan =====
def V(lv,q,benar,o): Q('vocab',lv,q,benar,o)
# --- arti kata
V('ir1','階段で ころびました。足が 赤くなって、いつもより 大きく なっています。足が（　）います。','腫れる(はれる) = bengkak.',[
('はれて','bengkak','～がはれる untuk bagian tubuh yang membengkak. 例: のどがはれています。','Benar: merah dan jadi lebih besar = bengkak.'),
('やせて','menjadi kurus','Untuk badan yang turun berat. 例: 病気でやせました。','Salah: やせる membuat lebih kecil, bukan lebih besar.'),
('かわいて','kering / haus','例: のどがかわきました。洗濯物がかわきました。','Salah: tidak berhubungan dengan kaki yang membesar.')])
V('ir1','仕事が 終わりました。使った 道具を もとの 場所に もどして、きれいに します。道具を（　）。','片付ける(かたづける) = membereskan.',[
('かたづけます','membereskan','Mengembalikan barang ke tempatnya. 例: 机の上をかたづけます。','Benar: mengembalikan alat ke tempat semula.'),
('とりかえます','menukar, mengganti','Mengganti dengan yang lain. 例: 電池をとりかえます。','Salah: alatnya tidak diganti dengan yang lain.'),
('あずけます','menitipkan','例: 受付に荷物をあずけます。','Salah: tidak dititipkan ke orang lain.')])
V('ir2','山田さんは 約束を いつも 守るし、うそも 言いません。みんなが 山田さんを（　）して います。','信用(しんよう) = percaya.',[
('信用','percaya','人を信用する = percaya pada seseorang.','Benar: menepati janji dan tidak bohong, jadi dipercaya.'),
('遠慮','sungkan, menahan diri','例: どうぞ遠慮しないでください。','Salah: tidak cocok dengan alasan menepati janji.'),
('我慢','menahan, bersabar','例: 痛いのを我慢します。','Salah: orang jujur tidak perlu "ditahan".')])
# --- pemakaian kata
V('ir1','エアコンが（　）いるので、修理を たのみました。','Mesin rusak = こわれる.',[
('こわれて','rusak','Untuk mesin dan barang. 例: 洗濯機がこわれました。','Benar: AC rusak sehingga minta diperbaiki.'),
('やぶれて','sobek','Untuk kertas atau kain. 例: ふくろがやぶれました。','Salah: AC bukan kertas atau kain.'),
('われて','pecah, retak','Untuk benda seperti gelas atau piring. 例: コップがわれました。','Salah: われる tidak dipakai untuk mesin yang tidak jalan.')])
V('ir1','電車が おくれたので、9時の 会議に（　）ませんでした。','間に合う = sempat, keburu.',[
('間に合い','sempat, keburu','～に間に合う = tiba sebelum waktunya. 例: バスに間に合いました。','Benar: kereta telat, jadi tidak keburu.'),
('気がつき','menyadari','～に気がつく. 例: まちがいに気がつきました。','Salah: polanya sama に, tetapi artinya tidak cocok dengan alasan kereta telat.'),
('役に立ち','berguna','～に役に立つ. 例: この本は仕事に役に立ちます。','Salah: kalimatnya tentang waktu tiba, bukan kegunaan.')])
V('ir2','新しい 駅が できてから、店の お客さんが 増えて、前より（　）忙しく なりました。','ずっと = jauh (lebih).',[
('ずっと','jauh lebih; terus-menerus','前よりずっと～ = jauh lebih ～ daripada sebelumnya.','Benar: dipakai untuk menegaskan perbandingan.'),
('やっと','akhirnya','Untuk hasil yang lama ditunggu. 例: やっと終わりました。','Salah: sibuk bukan hasil yang ditunggu, dan ada pembanding 前より.'),
('きっと','pasti (dugaan)','Untuk perkiraan. 例: あしたはきっと晴れます。','Salah: kalimatnya fakta lampau, bukan dugaan.')])
# --- baca kanji
V('ir1','この 書類を 事務所に【届けて】ください。\n【　】の 読み方は どれですか。','届ける dibaca とどける.',[
('とどけて','mengantarkan','届ける = mengantarkan atau menyerahkan. 例: 荷物を届けます。','Benar.'),
('とおけて','(bukan kata)','Bunyi kedua memakai ど, bukan お.','Salah: bacaan ini tidak ada.'),
('つづけて','melanjutkan','Kanjinya 続けて. 例: 勉強を続けます。','Salah: ini bacaan kanji 続.')])
V('ir1','工場の【規則】は 必ず 守って ください。\n【　】の 読み方は どれですか。','規則 dibaca きそく.',[
('きそく','peraturan','例: 会社の規則を守ります。','Benar.'),
('きぞく','bangsawan (kanji lain: 貴族)','Bedanya hanya dakuten pada そ.','Salah: 則 di sini dibaca そく.'),
('ぎそく','kaki palsu (kanji lain: 義足)','Dakuten ada di bunyi pertama.','Salah: 規 dibaca き.')])
V('ir1','台風の ため、午後の 作業は【中止】に なりました。\n【　】の 読み方は どれですか。','中止 dibaca ちゅうし.',[
('ちゅうし','dibatalkan, dihentikan','例: 試合は中止です。','Benar: ちゅう bunyi panjang.'),
('ちゅし','(bukan kata)','Perhatikan bunyi panjang う.','Salah: 中 dibaca ちゅう, bukan ちゅ.'),
('じゅうし','mementingkan (kanji lain: 重視)','例: 安全を重視します。','Salah: 中 di sini tidak dibaca じゅう.')])
# --- pemakaian kanji
V('ir1','今日は とても（　）ですね。まどを 開けましょう。','Suhu udara panas = 暑い.',[
('暑い','panas (udara)','Untuk cuaca atau suhu ruangan. 例: 夏は暑いです。','Benar: bicara soal udara.'),
('熱い','panas (benda)','Untuk benda yang disentuh atau diminum. 例: 熱いお茶。','Salah: sama-sama あつい, tetapi untuk benda.'),
('厚い','tebal','例: 厚い本。','Salah: sama-sama あつい, artinya tebal.')])
V('ir1','荷物が 多いので、タクシーを（　）ましょう。','Memanggil taksi = タクシーを呼ぶ.',[
('呼び','memanggil','例: タクシーを呼びます。名前を呼びます。','Benar.'),
('読み','membaca','Sama bunyinya (よみ / よび mirip). 例: 本を読みます。','Salah: taksi tidak dibaca.'),
('送り','mengirim, mengantar','例: メールを送ります。','Salah: kita butuh taksi datang, bukan mengirimnya.')])
V('ir2','作業の 前に、機械の スイッチが 切れて いるか（　）して ください。','Memeriksa memastikan = 確認する.',[
('確認','memastikan, cek','例: 時間を確認します。','Benar: sebelum kerja dipastikan dulu.'),
('案内','memandu','例: お客さんを部屋に案内します。','Salah: sakelar tidak dipandu.'),
('予約','memesan (reservasi)','例: 病院を予約します。','Salah: tidak ada reservasi di sini.')])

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
