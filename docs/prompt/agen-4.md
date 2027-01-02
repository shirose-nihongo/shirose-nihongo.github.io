# Prompt Agen 4: pelatihan SSW 20 hari (8 bidang)

Kamu Agen 4. Bidangmu: building-cleaning, kaigo, food-service, accommodation, livestock, fishery, forestry, wood-industry.

## Baca dulu
`git fetch origin claude/fervent-tesla-acsjzm && git merge --no-edit FETCH_HEAD`, lalu `docs/KOORDINASI-DUNIA.md` dan `js/latih-ssw.js`.

## Ini game DAN pelajaran
Pemain harus pulang bawa bahasa: tiap hari kosakata (Jepang + cara baca + arti) ditampilkan di adegan `alat`, dipakai lagi di praktik dan kuis; aturan kerja ditampilkan di adegan `aturan` dalam Jepang + Indonesia. Daftar "Kosakata" dan "Aturan / poin" tiap hari di bawah ditarik otomatis dari materi: pakai itu; buang hanya yang tidak cocok dengan judul hari.

## Aturan isi (wajib)
- Satu berkas per bidang: `data/latih-ssw/<slug>.json`, tepat 20 hari, mengikuti daftar di bawah PERSIS (judul, sumber, kegiatan). Jangan ganti urutan.
- Sebelum menulis satu hari, BUKA bagian sumbernya. Semua istilah, fungsi alat, aturan, angka, dan jawaban kuis harus ada di sumber itu atau di `vocab.json` bidangnya. Tidak ketemu = jangan ditulis; catat di laporan akhir.
- Tiap hari punya kunci `"sumber"` berisi rujukan dari daftar.
- Tiap hari minimal 7 adegan, urut: `cerita` pembuka (pelatih menyapa dan bilang target hari ini) → `alat` (≥5 istilah) → `aturan` (≥3 kalimat) → praktik (`urut` / `tahan` / `3d-*`, sesuai kegiatan) → `kuis` ×3 (minimal satu berupa perintah lisan di `jp`) → `cerita` penutup (pelatih menilai dan menyebut besok).
- Dialog Jepang pendek (tingkat N4), furigana `漢字[かんじ]` di semua kanji, arti Indonesia.
- Cerita bersambung: pelatih yang sama, ingat kejadian hari sebelumnya. Hari 1 canggung, hari 20 dipercaya.
- Kuis: pilihan salah masuk akal, posisi jawaban bervariasi.
- Selesai = `node tools/test-latih-ssw.mjs` lulus tanpa `"draf"`, dan hari 1 serta 20 tiap bidang dimainkan di browser 390px.
- Kerjakan satu bidang sampai lulus, commit, baru bidang berikutnya.


## Kebersihan Gedung — `data/latih-ssw/building-cleaning.json`
Sumber: `data/ssw/building-cleaning/`. Pelatih: 山本[やまもと]さん (清掃リーダー). Puncak hari 20: ujian praktik: lantai, kaca, kamar.


### Hari 1: Hari pertama bekerja
- Sumber: bab1.json §1 "Kisah Mai: Hari Pertama Bekerja"; bab1.json §4 "Mulai Bekerja, Istirahat, Selesai Bekerja"
- Kegiatan: Cerita Mai; urutan mulai, istirahat, selesai kerja.
- Kosakata: 出勤（しゅっきん） = masuk kerja; berangkat kerja; 休憩（きゅうけい） = istirahat; 退勤（たいきん） = selesai kerja; pulang kerja; 遅刻（ちこく） = terlambat; 早退（そうたい） = pulang lebih awal; 欠勤（けっきん） = tidak masuk kerja; absen; 無断（むだん） = tanpa izin; 迷惑（めいわく） = merepotkan; gangguan; 準備（じゅんび） = persiapan; 後片付け（あとかたづけ） = beres-beres akhir
- Aturan / poin dari materi:
  - Buku dibuka dengan komik. Mai, pekerja baru dari luar negeri, berangkat di hari pertamanya dengan semangat: "Hari ini hari pertama masuk kerja! Harus semangat!" Ia disapa seniornya, Kak Kei: "Selamat siang, Mai. Bagaimana Jepang?"
  - Telat dan bolos akan merepotkan teman kerja dan para tamu. Jadi tidak boleh terlambat. Sebelum mulai kerja kamu juga harus sudah berganti baju.
  - Jangan lupa mengatakan "Otsukaresama deshita".
  - Jika tidak bisa masuk kerja karena sakit atau hal lain, harus menghubungi/memberi kabar.

### Hari 2: Salam, tata krama, aturan
- Sumber: bab1.json §5 "Tata Tertib (Tata Krama)"; bab1.json §8 "Istilah Salam Sapa"; bab1.json §9 "Peraturan di Tempat Kerja"
- Kegiatan: Salam ke penghuni gedung; pilih sikap yang benar.
- Kosakata: 身だしなみ（みだしなみ） = penampilan; tata krama berpakaian; ユニフォーム = seragam; 事故防止（じこぼうし） = pencegahan kecelakaan; 清潔感（せいけつかん） = kesan bersih; kebersihan; 清掃（せいそう） = pembersihan; 挨拶（あいさつ） = salam sapa; お辞儀（おじぎ） = membungkuk (tanda hormat); おはようございます = selamat pagi; ありがとうございました = terima kasih; 承知しました（しょうちしました） = baik, saya mengerti
- Aturan / poin dari materi:
  - Pakailah seragam dengan rapi; jangan memakai sepatu dengan menginjak ujung/tumitnya.
  - Anting, cincin, dan aksesoris lainnya harus dilepas untuk menghindari kecelakaan kerja.
  - Kita harus memakai pakaian yang bersih dan rapih.
  - Saat kesulitan, jangan ambil keputusan sendiri, diskusikan dengan atasan Anda.

### Hari 3: Prinsip dan jenis pembersihan
- Sumber: bab1.json §6 "Pembersihan Harian dan Pembersihan Berkala"; bab1.json §7 "5 Prinsip Cleaning Service"
- Kegiatan: Bedakan harian dan berkala.
- Kosakata: 日常清掃（にちじょうせいそう） = pembersihan harian; 定期清掃（ていきせいそう） = pembersihan berkala; ワックス = wax (pelapis lantai); 建材（けんざい） = bahan bangunan; 汚れ（よごれ） = kotoran; noda; 洗剤（せんざい） = deterjen; bahan pembersih; 作業方法（さぎょうほうほう） = cara kerja; metode kerja; 予防策（よぼうさく） = langkah pencegahan; 〜ましょう（ましょう） = mari ~ / ayo ~; 〜ましょう（意志）（ましょう（意志）） = ayo kita ~ (ajakan)
- Aturan / poin dari materi:
  - Untuk pekerjaan profesional, kita harus mematuhi 5 prinsip dasar — bukan sekadar "yang penting bersih kotoran".
  - Pembersihan Harian — dilakukan tiap hari untuk menjaga kebersihan sehari-hari.
  - Pembersihan Berkala — dilakukan berkala untuk membersihkan kotoran yang tidak bisa dibersihkan dengan cara biasa.

### Hari 4: Alat bawaan dan keamanan
- Sumber: bab2.json §1 "Peralatan Yang Dibawa"; bab2.json §2 "Penjaminan Keamanan"
- Kegiatan: Siapkan troli; pasang rambu lantai basah.
- Kosakata: 掃除機（そうじき） = penyedot debu; フロアサイン = floor sign (papan tanda lantai); 土砂（どしゃ） = tanah dan pasir; 歩行動線（ほこうどうせん） = jalur lalu lalang; 安全（あんぜん） = keselamatan; aman; 床材（ゆかざい） = material lantai; きをつけて = hati-hati; すぐ = segera; 〜ないでください（ないでください） = tolong jangan ~; 〜てから（てから） = setelah ~
- Aturan / poin dari materi:
  - Hindari jam masuk kerja tamu saat membersihkan pintu masuk dan koridor — jangan sampai mengganggu.
  - Untuk toilet, selesaikan pembersihan sebelum para tamu masuk kerja. Menciptakan ruang yang nyaman sangat penting.
  - Jika ada genangan air di lantai, segera dilap. Saat bekerja harus memasang Floor Sign. Jangan sampai tamu kecelakaan (terpeleset)! Floor Sign menandakan kalau Anda sedang bekerja.

### Hari 5: Debu, sapu, pengki, lap debu
- Sumber: bab2.json §3 "Jenis dan Ukuran Kotoran (Debu)"; bab2.json §4 "Sapu dan Pengki (Serokan)"; bab2.json §5 "Dust Cloth (Lap Debu)"
- Kegiatan: Bersihkan debu dengan arah yang benar.
- Kosakata: 自在ぼうき（じざいぼうき） = sapu ruangan; 文化ちり取り（ぶんかちりとり） = pengki (serokan); ダストクロス = dust cloth (lap debu); ブラシ = sikat (brush); 幅木（はばき） = plint dinding; ホコリ = debu; しっかり = dengan kuat; sungguh-sungguh; すこし = sedikit; たくさん = banyak; まず = pertama-tama
- Aturan / poin dari materi:
  - Jangan menghamburkan debunya! Sapu ruangan dipakai untuk membersihkan tempat yang tidak bisa dibersihkan oleh Dust Cloth — misalnya lantai keramik (tile) bercelah, lantai batu, dan tangga. Ada tips cara pakainya.
  - Saat menyapu, sapu tidak terlepas dari lantai (jangan diayunkan sapunya).
  - Tangga adalah yang paling harus diperhatikan! Agar tidak ada kecelakaan, jangan lupakan tempat menaruh peralatan dan sekitarnya.
  - Jangan taruh apapun di jalan lalu lalang; taruh barang di sudut ruangan (dasar tangga).

### Hari 6: Pel (mop)
- Sumber: bab2.json §6 "Lap (Pel / Mop)"
- Kegiatan: Gerakan pel; peras dan bilas.
- Kosakata: モップ = mop (pel); バケツ = ember; 水拭き（みずぶき） = mengelap basah; 〜ながら（ながら） = sambil ~; 雑巾（ぞうきん） = kain lap; 他（ほか） = lain; 使う（つかう） = memakai; 場（ば） = tempat; 完了（かんりょう） = selesai; 持つ（もつ） = memegang; membawa
- Aturan / poin dari materi:
  - Lap dengan cara arahkan kain pelnya ke kiri dan kanan. Postur tubuh ke depan; buka kaki selebar bahu; jangan ditekan terlalu kuat.
  - Agar kain pel tidak terinjak, bergerak dengan MUNDUR ke belakang. Jangan injak bagian yang sudah dipel. (Kebalikan dari cara pakai Dust Cloth.)
  - Karena bagian yang sudah dipel tidak boleh diinjak, sangat penting memperhatikan rute pembersihannya. Lebih efisien jika Anda lap dengan satu rute: mulai dari pintu masuk, kemudian akhiri ke pintu masuk lagi.
  - Pertama, mulai lap dari pinggir dinding. Jangan sampai pelnya terkena plint dinding.

### Hari 7: Penyedot debu
- Sumber: bab2.json §7 "Penyedot Debu"; bab2.json §8 "Penyedot Debu Tipe Upright"
- Kegiatan: Dua jenis vacuum; cek kabel.
- Kosakata: 責任者（せきにんしゃ） = penanggung jawab (PIC); atasan; 報告（ほうこく） = melapor; laporan; 漏電（ろうでん） = kebocoran listrik; プラグ = steker (colokan); コード = kabel listrik; ノズル = nosel; ウォンド = wand (tongkat penyedot); ホース = selang; 紙袋（かみぶくろ） = kantung kertas (penyedot debu); 本体（ほんたい） = body (badan mesin)
- Aturan / poin dari materi:
  - Jangan sampai kabel tertarik saat menggerakkan body. Pindahkan body dengan tangan (jangan tarik selang).
  - Jangan sampai kabel tersangkut di sudut ruangan atau furnitur.
  - Jangan sampai nosel menabrak plint dinding.
  - Cabut colokan dengan memegang steker. JANGAN tarik kabelnya.

### Hari 8: Lap pembersih horizontal dan vertikal
- Sumber: bab2.json §9 "Lap Pembersih (Horizontal)"; bab2.json §10 "Lap Pembersih (Vertikal)"
- Kegiatan: Urutan lap meja, dinding, pegangan.
- Kosakata: タオル = lap; handuk lap; 乾拭き（からぶき） = mengelap kering; はやく = cepat; おなじ = sama; 二回（にかい） = dua kali; 四隅（よすみ） = empat sudut; 注意（ちゅうい） = perhatian, hati-hati; 確認（かくにん） = pengecekan; 順番（じゅんばん） = urutan; 汚れる（よごれる） = kotor
- Aturan / poin dari materi:
  - Lap untuk meja dan permukaan datar tidak sama dengan lap lantai. Handuk lap meja jangan dipakai untuk lantai.
  - Lap memiliki fungsi yang berbeda tergantung warnanya (biru, hijau, putih, kuning, pink/merah). Jadi harus dibedakan pemakaiannya.
  - Lipat 16, peras dengan melebarkan siku Anda. Hati-hati jangan peras lapnya dengan posisi horizontal.
  - JANGAN lap dengan diputar-putar.

### Hari 9: Toilet: tempat sampah dan wastafel
- Sumber: bab2.json §11 "Pembersihan Toilet"; bab2.json §12 "Toilet ① Tempat Sampah dan Pengisian Ulang"; bab2.json §13 "Toilet ② Wastafel"
- Kegiatan: 3D bersihkan wastafel.
- Kosakata: 手袋（てぶくろ） = sarung tangan; 養生マット（ようじょうマット） = curing mat (alas peralatan); 白パッド（しろパッド） = pad putih; 小便器（しょうべんき） = urinoir; 大便器（だいべんき） = kloset (WC); 洗面台（せんめんだい） = wastafel; 蛇口（じゃぐち） = keran; 排水口（はいすいこう） = lubang pembuangan (afur); 〜を〜に（移動）（をに（移動）） = menaruh/membawa ~ ke ~; ごみ箱（ごみばこ） = tempat sampah
- Aturan / poin dari materi:
  - Karena ada banyak langkah dan kotoran saat membersihkan toilet, kita harus mengatur langkah-langkah pembersihannya. Diatur dulu ya!
  - Terakhir lap dengan kain kering, kemudian selesai. Lap sampai ke sisi belakang; jangan sampai noda kerak tersisa.
  - Sikat (brush) dan kotak; ember dengan sekat; sarung tangan (untuk toilet dan lainnya); Floor Sign.

### Hari 10: Toilet: urinoir, kloset, lantai
- Sumber: bab2.json §14 "Toilet ③ Urinoir"; bab2.json §15 "Toilet ④ Kloset (WC)"; bab2.json §16 "Toilet ⑤ Lantai"
- Kegiatan: Urutan dari bersih ke kotor; kode warna lap.
- Kosakata: 目皿（めざら） = penutup lubang urinoir; リム = rim (tepi dalam kloset); 人感センサー（じんかんセンサー） = sensor manusia; 汚水（おすい） = air kotor; 場所（ばしょ） = tempat; 忘れる（わすれる） = lupa; 流す（ながす） = mengalirkan; 外す（はずす） = melepas; 取る（とる） = mengambil; 作業（さぎょう） = pekerjaan, operasi
- Aturan / poin dari materi:
  - Bersihkan dengan hati-hati, jangan ada yang tersisa. Jangan lupa rim sisi belakang juga dan bagian dalam bawah (tampungan).
  - Cuci penutup lubang dengan pad putih di ember. Jika di sini kotor, akan menjadi penyebab bau tidak sedap, jadi bersihkan dengan teliti. Hati-hati jangan sampai penutup lubang pecah.
  - Bersihkan bagian dalam kloset. Hati-hati jangan sampai lutut menyentuh lantai.
  - Di sisi belakang rim ada kotoran yang menempel, jadi harus dibersihkan dengan teliti.

### Hari 11: Limbah dan kontrol kebersihan
- Sumber: bab2.json §17 "Mengolah Limbah"; bab2.json §18 "Mengenai Kontrol Kebersihan"; bab2.json §19 "Proses Cleaning dan Keamanannya"
- Kegiatan: Pilah limbah.
- Kosakata: 点検（てんけん） = pemeriksaan; inspeksi; 不具合（ふぐあい） = kerusakan; gangguan fungsi; 紛失（ふんしつ） = kehilangan; hilang; 相談（そうだん） = konsultasi; berdiskusi; 廃棄物（はいきぶつ） = limbah; sampah; 分別（ぶんべつ） = pemisahan jenis sampah; 手洗い（てあらい） = cuci tangan; 感染予防（かんせんよぼう） = pencegahan infeksi; 衛生（えいせい） = kebersihan; sanitasi; 転倒（てんとう） = terjungkal; jatuh terpeleset
- Aturan / poin dari materi:
  - Jangan masukkan koran dan buku ke plastik sampah, langsung kumpulkan begitu saja.
  - Jangan buang barang yang ada di atas atau di samping tempat sampah (barang yang tidak bisa diidentifikasi sebagai sampah).
  - Jangan lupa cuci juga pergelangan tangan.
  - Di Jepang, perusahaan berperan aktif untuk melindungi kesehatan dan keamanan pekerja dalam kegiatan "Keselamatan dan Kesehatan Kerja". JBMA tempat Anda bekerja sudah terdaftar di pemerintah daerah, maka JBMA diwajibkan mendidik…

### Hari 12: Bahan lantai dan jenis kotoran
- Sumber: bab3.json §1 "Membersihkan Permukaan Lantai: Material Lantai"; bab3.json §2 "Pengetahuan Mengenai Kotoran"
- Kegiatan: Cocokkan lantai dengan perlakuan.
- Kosakata: 弾性床材（だんせいゆかざい） = lantai elastis (vinil, linoleum, karet); カーペット = karpet; 無機質（むきしつ） = anorganik; 水溶性（すいようせい） = larut air; 油溶性（ゆようせい） = larut minyak; 感染性（かんせんせい） = dapat menularkan penyakit; 種類（しゅるい） = jenis; 落ちる（おちる） = jatuh, terlepas; 違う（ちがう） = berbeda; 原則（げんそく） = prinsip
- Aturan / poin dari materi:
  - Untuk membersihkan permukaan lantai biasanya dipakai polisher. Kita harus memilih cara membersihkan yang tepat, tergantung material lantai dan jenis kotorannya.
  - Halaman 62: sampul BAB 3 "Pembersihan Berkala" (定期清掃) yang membuka bab pembersihan berkala.
  - Pengetahuan bangunan (material lantai)

### Hari 13: Deterjen dan pencegahan
- Sumber: bab3.json §3 "Pengetahuan Mengenai Karbol (Deterjen)"; bab3.json §4 "Cara Membersihkan dan Tindakan Pencegahan"
- Kegiatan: Pilih pH deterjen; takar.
- Kosakata: 塩素系（えんそけい） = berbahan dasar klorin; 酸性（さんせい） = asam; 中性（ちゅうせい） = netral; 〜すぎる（すぎる） = terlalu ~; アルカリ性（アルカリせい） = bersifat basa (alkali); 〜より（より） = dibandingkan ~; 界面活性剤（かいめんかっせいざい） = surfaktan; 浸透（しんとう） = penetrasi; meresap; 樹脂（じゅし） = resin; 油（あぶら） = minyak; lemak
- Aturan / poin dari materi:
  - Karbol pembersih sangat berbahaya, jadi hati-hati saat menggunakannya. Pada waktu menggunakannya, pastikan untuk cek jenisnya ya.
  - Tipe asam (pH 0): pembersih toilet asam, pembersih karat besi.
  - Tipe keasaman rendah (pH 3): karbol toilet.

### Hari 14: Polisher: persiapan dan kendali
- Sumber: bab3.json §5 "Polisher: Peralatan dan Persiapan"; bab3.json §6 "Polisher: Menegakkan dan Mengendalikan"
- Kegiatan: 3D tegakkan dan kendalikan polisher.
- Kosakata: ポリッシャー = polisher (mesin pembersih lantai); パッド = pad; フロアパッド = floor pad; ハンドル = pegangan (handle); セーフティロック = safety lock; スタンド = penyangga (stand); 使用（しよう） = penggunaan; 離す（はなす） = melepaskan; 動作（どうさ） = gerakan, bekerja (mesin); 足（あし） = kaki
- Aturan / poin dari materi:
  - Taruh peralatan di atas Curing Mat. Jangan taruh peralatan di atas lantai begitu saja (menimbulkan goresan atau kotoran).
  - Jika posisi pegangan salah, polisher bergerak sendiri dan sulit dikendalikan. Jangan panik: lepaskan tuas dan polisher berhenti.
  - Pengki untuk air, ember, polisher, kipas pengering, lap.

### Hari 15: Polisher: bersihkan dan rapikan
- Sumber: bab3.json §7 "Polisher: Cara Membersihkan Lantai"; bab3.json §8 "Polisher: Setelah Selesai"
- Kegiatan: Urut cuci lantai sampai simpan alat.
- Kosakata: 反時計回り（はんとけいまわり） = berlawanan arah jarum jam; 圧（あつ） = tekanan; 必要（ひつよう） = perlu; 片付ける（かたづける） = membereskan; 踏む（ふむ） = menginjak; 受ける（うける） = menerima; 広い（ひろい） = luas; 手順（てじゅん） = prosedur; 方（かた） = cara; 気（き） = perhatian
- Aturan / poin dari materi:
  - Jangan sampai menabrak plint dinding dan perabotan; jangan mengotori plint dinding dan tembok saat menggerakkan kepala pel (di dekat dinding bergerak dari kanan ke kiri; kotoran masuk ke dalam).
  - Hati-hati jangan sampai menginjak atau membelit kabel saat membersihkan.
  - Sebelum melepas pad, cabut dulu colokannya. Pegang colokan, jangan tarik kabelnya.
  - Lepaskan floor pad. Kumpulkan air kotor jangan sampai menetes (lap air kotor dengan kain lap).

### Hari 16: Kaca
- Sumber: bab3.json §9 "Membersihkan Kaca: Peralatan dan Aplikasi Sabun"; bab3.json §10 "Membersihkan Kaca: Menghilangkan Kotoran (Squeegee)"; bab3.json §11 "Membersihkan Kaca: Lap Basah dan Penutup"
- Kegiatan: 3D squeegee.
- Kosakata: シャンパー = window washer (alat oles sabun kaca); ウインドスクイジー = window cleaner (squeegee); 仕事（しごと） = pekerjaan; 新しい（あたらしい） = baru; 清潔（せいけつ） = bersih; 除去（じょきょ） = penghilangan; 折る（おる） = melipat; 角度（かくど） = sudut (derajat); 作る（つくる） = membuat; 終わる（おわる） = selesai
- Aturan / poin dari materi:
  - Selanjutnya jangan sampai ada yang belum teroles sabun di bagian tengah (zig-zag).
  - Setelah ditarik ke bawah, sisa sabun harus segera dibersihkan dengan lap (lap dengan menggerakkan lapnya).
  - Lap bingkai jendela mengikuti urutan ①〜④; lipat lap ke bagian yang bersih setiap selesai membersihkan satu bagian. Jangan sampai menyentuh kaca.
  - Pekerjaan kita bukan hanya membersihkan saja; kita juga harus membuat lingkungan bersih dengan aman untuk memberikan kenyamanan kepada orang-orang. Mulai sekarang kita berjuang bersama sebagai Cleaning Service.

### Hari 17: Kamar tamu: alur
- Sumber: bab4.json §1 "Alur Pembersihan Kamar Tamu (6.1)"
- Kegiatan: Urutan pembersihan kamar.
- Kosakata: (arti: ambil dari teks Indonesia bagian itu) 客室清掃（きゃくしつせいそう）; 入室（にゅうしつ）; 換気（かんき）; 回収（かいしゅう）; 確認（かくにん）; 浴室（よくしつ）; 掃除（そうじ）; 掃除機（そうじき）
- Aturan / poin dari materi:
  - リネンを外す (Lepas linen): masukkan linen kotor ke troli, jangan taruh di lantai.
  - リネンは床に置かない — linen tidak boleh ditaruh di lantai.
  - Pembersihan kamar tamu (客室清掃) dilakukan berurutan agar tidak ada yang terlewat dan kamar tidak kotor lagi.

### Hari 18: Bed making
- Sumber: bab4.json §2 "Cara Bed Making dan Ujian Praktik Kadai 2 (6.2–6.3)"
- Kegiatan: 3D pasang seprai dan sarung bantal.
- Kosakata: (arti: ambil dari teks Indonesia bagian itu) 手順（てじゅん）; 準備（じゅんび）; 用意（ようい）; 点検（てんけん）; 布団（ぶとん）; 最終点検（さいしゅうてんけん）; 三角折（さんかくお）; 足元（あしもと）
- Aturan / poin dari materi:
  - 腰だけで持たない — jangan angkat hanya dengan punggung.
  - 準備 (Persiapan): cuci tangan, siapkan troli linen.
  - 点検 (Cek kasur): bersihkan kasur.

### Hari 19: Kamar mandi, cek akhir, keselamatan
- Sumber: bab4.json §3 "Pembersihan Kamar Mandi dan Toilet (6.4)"; bab4.json §4 "Cek Akhir dan Keselamatan Kerja (6.5–6.6)"
- Kegiatan: Periksa kamar, temukan yang terlewat.
- Kosakata: (arti: ambil dari teks Indonesia bagian itu) 手袋（てぶくろ）; 清掃中（せいそうちゅう）; 表示（ひょうじ）; 補充（ほじゅう）; 洗面台（せんめんだい）; 蛇口（じゃぐち）; 便器（べんき）; 外側（そとがわ）
- Aturan / poin dari materi:
  - 混ぜるな危険！ Jangan campur pembersih berbasis klorin (塩素系洗剤) dengan pembersih lain — menghasilkan gas beracun. Baca label sebelum memakai (ラベルをよく読む).
  - リネンの扱い: jangan taruh di lantai.
  - 忘れ物: jangan dibuang atau dibawa pulang sendiri → laporkan ke atasan.
  - プライバシー: jangan ceritakan apa yang dilihat di kamar, jangan sentuh barang tamu.

### Hari 20: Puncak: ujian praktik
- Sumber: bab3.json §7 "Polisher: Cara Membersihkan Lantai"; bab3.json §10 "Membersihkan Kaca: Menghilangkan Kotoran (Squeegee)"; bab4.json §2 "Cara Bed Making dan Ujian Praktik Kadai 2 (6.2–6.3)"
- Kegiatan: Tiga tugas berwaktu dengan nilai.
- Kosakata: 繰り返す（くりかえす） = mengulang; 返す（かえす） = mengembalikan; 進む（すすむ） = maju; 移動（いどう） = berpindah; 端（はし） = tepi; 床（ゆか） = lantai; 拭く（ふく） = mengelap; 確保（かくほ） = memastikan; 入る（はいる） = masuk; 込む（こむ） = masuk ke dalam
- Aturan / poin dari materi:
  - Jika body dimiringkan ke kanan dan kiri, polisher bergerak maju mundur: ① maju = miringkan ke kiri; ② mundur = miringkan ke kanan.
  - Gunakan polisher tanpa banyak tenaga. Cukup gerakkan dengan pegangannya.
  - Pertama, tebarkan karbol pada sisi luar dan bersihkan berlawanan arah jarum jam.

## Perawatan Lansia (Kaigo) — `data/latih-ssw/kaigo.json`
Sumber: `data/ssw/kaigo/`. Pelatih: 中村[なかむら]さん (介護福祉士). Puncak hari 20: satu shift merawat satu penghuni.


### Hari 1: Perkenalan panti dan martabat
- Sumber: bab1.json §1 "Martabat dan Kemandirian Manusia dalam Perawatan Lansia"
- Kegiatan: Kenalan dengan penghuni; pilih sikap yang menghormati.
- Kosakata: 尊厳（そんげん） = martabat; 自立支援（じりつしえん） = dukungan kemandirian; 利用者（りようしゃ） = pengguna (layanan); 介護職（かいごしょく） = staf perawat lansia; 自己決定（じこけってい） = keputusan sendiri; 自己選択（じこせんたく） = pilihan sendiri; 人権（じんけん） = hak asasi manusia; 生活（せいかつ） = kehidupan sehari-hari
- Aturan / poin dari materi:
  - Staf perawat lansia (介護職) adalah tenaga profesional yang mendukung orang yang kesulitan menjalani aktivitas sehari-hari karena lanjut usia atau disabilitas, supaya ia tetap bisa hidup sesuai keinginannya.
  - Martabat manusia (尊厳) adalah konsep dasar pemberian dukungan: setiap orang dihormati sebagai individu.
  - Walaupun membutuhkan perawatan, pengguna tetap dihormati dan hak asasinya dilindungi.

### Hari 2: Peran dan etika staf
- Sumber: bab1.json §2 "Peran Staf Perawat Lansia: Etika Profesi"
- Kegiatan: Kuis situasi rahasia pribadi.
- Kosakata: 職業倫理（しょくぎょうりんり） = etika profesi; 秘密保持（ひみつほじ） = menjaga kerahasiaan; 身体拘束（しんたいこうそく） = pembatasan fisik; 虐待（ぎゃくたい） = kekerasan/penganiayaan; 看護師（かんごし） = perawat; 医師（いし） = dokter; 多職種連携（たしょくしゅれんけい） = kerja sama antarprofesi; 個人情報（こじんじょうほう） = informasi pribadi
- Aturan / poin dari materi:
  - Menjaga kerahasiaan (秘密保持): informasi pribadi (usia, alamat, riwayat kesehatan, dll.) tidak boleh dibicarakan dengan orang lain tanpa izin, dan tidak boleh diunggah ke internet/media sosial.
  - Privasi (プライバシー): kulit pengguna terlihat saat mandi dan ekskresi, jadi jaga agar pengguna tidak merasa malu.
  - Pembatasan fisik (身体拘束) adalah tindakan merampas kebebasan pengguna. Dampaknya buruk: kemampuan fisik menurun dan demensia memburuk.

### Hari 3: Keselamatan dan risiko
- Sumber: bab1.json §3 "Menjamin Keselamatan dan Manajemen Risiko"
- Kegiatan: Temukan bahaya di kamar.
- Kosakata: 観察（かんさつ） = observasi; 腰痛（ようつう） = sakit pinggang; 感染症（かんせんしょう） = penyakit menular; 手洗い（てあらい） = cuci tangan; 予防（よぼう） = pencegahan; 事故（じこ） = kecelakaan; 転倒（てんとう） = terjatuh; 災害（さいがい） = bencana; 手袋（てぶくろ） = sarung tangan; 記録（きろく） = catatan
- Aturan / poin dari materi:
  - Tarik mendekat, jangan mendorong (gesekan lebih kecil).
  - Arahkan kaki ke arah berpindah, jangan memuntir tubuh.
  - Kesehatan mental: cukup makan dan tidur, punya cara melepas stres, bicara/konsultasi dengan senior dan rekan; jangan memendam sendiri.
  - Kewaspadaan standar (スタンダード・プリコーション): semua darah, cairan tubuh, sekreta, ekskreta, luka, mukosa dianggap berisiko infeksi. Jangan disentuh dengan tangan polos; pakai sarung tangan, celemek plastik, masker. Tetap cuci tangan…

### Hari 4: Tubuh dan pikiran lansia
- Sumber: bab2.json §1 "Pemahaman atas Mekanisme Mental dan Tubuh"
- Kegiatan: Kenali perubahan karena usia.
- Kosakata: 頭（あたま） = kepala; 額（ひたい） = dahi; 目（め） = mata; 耳（みみ） = telinga; 鼻（はな） = hidung; 口（くち） = mulut; 唇（くちびる） = bibir; 顎（あご） = dagu; 首（くび） = leher; 喉（のど） = tenggorokan
- Aturan / poin dari materi:
  - Tekanan darah (血圧): sistolik = saat jantung berkontraksi (tertinggi), diastolik = saat relaksasi (terendah). Naik saat kurang tidur, tegang, olahraga tiba-tiba, perubahan suhu drastis, mengejan, menahan BAK/BAB. Hipertensi…
  - Perasaan dan cara berpikir tiap orang berbeda (sifat, pengalaman, pendidikan) dan berubah seiring usia; tampak pada emosi (sedih, bahagia, marah, senang) lewat ekspresi dan sikap.
  - Semangat (意欲): perasaan ingin melakukan sesuatu. Staf membantu pengguna memiliki semangat hidup.

### Hari 5: Memahami yang dirawat
- Sumber: bab2.json §2 "Pemahaman atas Orang yang Membutuhkan Perawatan: Penuaan, Disabilitas, Demensia"
- Kegiatan: Cocokkan kondisi dengan cara membantu.
- Kosakata: インフルエンザ（いんふるえんざ） = influenza; 疥癬（かいせん） = skabies; 風邪（かぜ） = masuk angin; 高血圧症（こうけつあつしょう） = hipertensi; 食中毒（しょくちゅうどく） = keracunan makanan; 認知症（にんちしょう） = demensia; ノロウイルス（のろういるす） = norovirus; 白内障（はくないしょう） = katarak; 痛い（いたい） = sakit, nyeri; 嘔吐（おうと） = muntah
- Aturan / poin dari materi:
  - Dehidrasi (脱水): mulut/kulit kering, urine sedikit, nadi cepat. → beri cairan, atur suhu ruangan, minum sebelum-sesudah mandi dan olahraga. Bisa mematikan.
  - Hipertensi: kurangi garam, jangan makan berlebihan, olahraga; berlanjut → arteriosklerosis → penyakit otak dan jantung.
  - Pneumonia dan pneumonia aspirasi (誤嚥性肺炎): makanan/cairan masuk trakea. → jaga postur duduk saat makan, jangan langsung berbaring, perawatan rongga mulut.
  - Jantung: alat pacu jantung — hindari benturan di dada. Ginjal: dialisis — tidak berendam pada hari dialisis, lengan ber-shunt jangan bawa beban, batasi garam dan cairan.

### Hari 6: Dasar komunikasi
- Sumber: bab3.json §1 "Dasar Komunikasi"
- Kegiatan: Posisi mata, nada bicara.
- Kosakata: 傾聴（けいちょう） = menyimak (mendengar aktif); 共感（きょうかん） = empati; 受容（じゅよう） = menerima; 信頼関係（しんらいかんけい） = hubungan kepercayaan; 表情（ひょうじょう） = ekspresi wajah
- Aturan / poin dari materi:
  - Komunikasi = saling menyampaikan dan berbagi perasaan serta pemikiran. Ini alat untuk membangun hubungan kepercayaan (信頼関係).
  - Komunikasi verbal (言語コミュニケーション): memakai bahasa — ucapan, bahasa isyarat, tulisan.
  - Komunikasi non-verbal (非言語コミュニケーション): selain bahasa — gerakan tubuh/tangan, ekspresi wajah.

### Hari 7: Bicara dengan penghuni
- Sumber: bab3.json §2 "Komunikasi dengan Pengguna"
- Kegiatan: Percakapan dengan 2 penghuni.
- Kosakata: 声かけ（こえかけ） = menyapa/memberi tahu sebelum bertindak; 説明（せつめい） = penjelasan; 同意（どうい） = persetujuan; 視覚障害（しかくしょうがい） = gangguan penglihatan; 聴覚障害（ちょうかくしょうがい） = gangguan pendengaran; 失語症（しつごしょう） = afasia; 手話（しゅわ） = bahasa isyarat; 筆談（ひつだん） = komunikasi tertulis; 補聴器（ほちょうき） = alat bantu dengar
- Aturan / poin dari materi:
  - Hadapkan badan ke pengguna. Jangan menyilangkan tangan/kaki atau bersandar dengan arogan.
  - Gangguan penglihatan: jelaskan posisi dan ciri benda dengan kata-kata; sapa dan panggil namanya dulu sebelum menyentuh, sebutkan nama Anda; jelaskan arah secara rinci ("di kanan Anda"); posisi makanan dengan metode posisi jam;…
  - Afasia: bicara perlahan dengan kata singkat; pakai gambar, foto, gerakan; jangan menunjukkan kesalahan kecil; gunakan pertanyaan tertutup yang mudah dijawab.

### Hari 8: Komunikasi tim dan laporan
- Sumber: bab3.json §3 "Komunikasi Tim"
- Kegiatan: Serah terima dan catatan.
- Kosakata: アルコール（あるこーる） = alkohol; 確認（かくにん） = memeriksa, memastikan; 行事（ぎょうじ） = acara; 禁煙（きんえん） = dilarang merokok; 禁止（きんし） = larangan; 計画（けいかく） = rencana; 掲示（けいじ） = pengumuman; ケース（けーす） = kasus; 県（けん） = prefektur; 玄関（げんかん） = area pintu masuk
- Aturan / poin dari materi:
  - Perawatan lansia dilakukan oleh tim bersama profesi lain. Informasi perawatan dan medis harus sampai ke seluruh anggota tim.
  - Jangan membicarakan pengguna dan tempat kerja di luar tempat kerja; jangan menulisnya di internet atau media sosial.
  - Lewat catatan (記録): rencana perawatan, catatan kasus, buku serah-terima.

### Hari 9: Berpindah: prinsip
- Sumber: bab4.json §1 "Perawatan Lansia untuk Berpindah"
- Kegiatan: Cek rem dan sandaran kaki kursi roda.
- Kosakata: 体位変換（たいいへんかん） = mengubah posisi; 片麻痺（かたまひ） = hemiplegia; 移乗（いじょう） = beralih; 移動（いどう） = berpindah; 起き上がる（おきあがる） = bangkit; （ブレーキを）かける（（ぶれーきを）かける） = mengerem; 臥床（がしょう） = berbaring; 車いす（くるまいす） = kursi roda; 支える（ささえる） = mendukung; 杖（つえ） = tongkat
- Aturan / poin dari materi:
  - Periksa kondisi fisik pengguna; bila tidak baik jangan dipaksakan, laporkan ke tenaga medis.
  - Gangguan penglihatan: sesuaikan kecepatan; jelaskan dulu sebelum undakan atau tikungan.
  - Sebelum dipakai periksa tekanan udara roda dan rem. Selalu aktifkan rem saat berhenti, juga saat kosong.
  - Saat mendorong: kaki di sandaran kaki, tangan tidak terjepit roda, lepas rem, beri tahu sebelum bergerak.

### Hari 10: Berpindah: kasur ke kursi roda
- Sumber: bab4.json §1 "Perawatan Lansia untuk Berpindah"
- Kegiatan: Urutan pindah dengan aba-aba.
- Kosakata: つかまる = berpegangan; 手すり（てすり） = susuran; ブレーキ（ぶれーき） = rem; 歩行器（ほこうき） = alat bantu jalan; 誘導（ゆうどう） = panduan; 離床（りしょう） = beranjak dari tempat tidur; 日常生活動作（にちじょうせいかつどうさ） = aktivitas kehidupan sehari-hari (ADL); 廃用症候群（はいようしょうこうぐん） = sindrom disuse
- Aturan / poin dari materi:
  - Dengan berpindah, jangkauan tindakan meluas dan fungsi fisik serta mental terpelihara. Berpindah terkait dengan semua aktivitas hidup (makan di ruang makan, ekskresi di toilet, mandi di kamar mandi).
  - ADL (日常生活動作): gerakan dasar untuk hidup mandiri — berpindah, makan, berganti pakaian, ekskresi, mandi.
  - IADL: kemampuan hidup di rumah dan masyarakat — mengelola uang, berbelanja, mencuci, naik kendaraan, memakai alat komunikasi.

### Hari 11: Makan: posisi
- Sumber: bab4.json §2 "Perawatan Lansia untuk Makan"
- Kegiatan: Atur posisi duduk; cegah tersedak.
- Kosakata: エプロン（えぷろん） = celemek; 嚥下（えんげ） = deglutisi; 誤嚥（ごえん） = aspirasi; 食品（しょくひん） = makanan; 水分補給（すいぶんほきゅう） = asupan cairan; 咳込む（せきこむ） = batuk; とろみ = kekentalan; 飲み込み（のみこみ） = menelan; むせる = tersedak; 量（りょう） = jumlah
- Aturan / poin dari materi:
  - Suapi sesuai kecepatan pengguna; pada lumpuh dari sudut mulut sisi sehat; sendok ditarik mendatar; jangan ajak bicara saat mengunyah.
  - Pastikan sudah ditelan dan tidak ada sisa di mulut.
  - Makan memasukkan gizi untuk mempertahankan hidup, merangsang otak, membentuk ritme hidup, sekaligus kesenangan hidup dan kesempatan berkomunikasi.

### Hari 12: Makan: menyuapi
- Sumber: bab4.json §2 "Perawatan Lansia untuk Makan"
- Kegiatan: Suapan kecil, tunggu menelan.
- Kosakata: リーダー（りーだー） = kepala tim; あげもの = gorengan; いためもの = tumis; お茶（おちゃ） = teh hijau; カレーライス（かれーらいす） = nasi kari; ご飯（ごはん） = nasi putih; 献立（こんだて） = daftar makanan; 献立表（こんだてひょう） = tabel daftar makanan; 主食（しゅしょく） = makanan pokok; 汁物（しるもの） = sup
- Aturan / poin dari materi:
  - Pendahuluan: mengenali warna, bentuk, bau makanan; air liur keluar.
  - Persiapan: mengunyah, mencampur dengan air liur, membentuk gumpalan (bolus).
  - Rongga mulut: lidah membawa bolus ke belakang.

### Hari 13: Ekskresi
- Sumber: bab4.json §3 "Perawatan Lansia untuk Ekskresi"
- Kegiatan: Jaga privasi; urutan bantu.
- Kosakata: 下痢（げり） = diare; 足元（あしもと） = area kaki; pijakan; 陰部（いんぶ） = area genital; 浣腸（かんちょう） = enema; 着替える（きがえる） = berganti pakaian; 下げる（さげる） = menurunkan; 失禁（しっきん） = inkontinensia; 羞恥心（しゅうちしん） = rasa malu; 使い捨て手袋（つかいすててぶくろ） = sarung tangan sekali pakai; 尿（にょう） = urine
- Aturan / poin dari materi:
  - Ekskresi melibatkan fungsi saraf dan banyak gerakan tubuh yang kompleks. Pengguna yang butuh bantuan ekskresi menanggung beban mental berat, jadi pastikan martabat pengguna terjaga sebelum membantu. (Modul hal. 160)
  - Ekskresi = mengeluarkan zat yang tidak diperlukan (urine, feses, keringat, karbon dioksida). Urine dan feses menunjukkan kondisi kesehatan. Ekskresi disertai rasa malu, jadi dukung dengan memahami perasaan dan menjaga martabat…
  - Berkemih: urine dibuat ginjal → ureter → kandung kemih (kapasitas ±500 ml; ingin berkemih saat terisi 200–300 ml) → uretra.

### Hari 14: Merapikan diri
- Sumber: bab4.json §4 "Perawatan Lansia untuk Merapikan Diri"
- Kegiatan: Ganti baju: sisi lemah dipakaikan dulu.
- Kosakata: 口腔ケア（こうくうけあ） = perawatan rongga mulut; 衣類（いるい） = pakaian; 入れ歯（いれば） = gigi tiruan; うがい = berkumur; 上着（うわぎ） = baju atasan; 着替え（きがえ） = berganti pakaian; 義歯（ぎし） = gigi palsu, gigi buatan; 起床（きしょう） = bangun tidur; くし = sisir; 更衣（こうい） = berganti pakaian
- Aturan / poin dari materi:
  - Baju (duduk): pastikan duduk stabil; staf di sisi sakit (mudah jatuh ke sisi itu). Lepas dari sisi sehat; pakai dengan memasukkan lengan sisi sakit dulu.
  - Di tempat tidur: staf di sisi sehat; miringkan dengan sisi sehat di bawah (jangan menindih sisi lumpuh).
  - Kuku: potong saat lunak setelah mandi; jangan terlalu dalam; periksa kulit sekitarnya.
  - Dandan: ikuti keinginan pengguna; bersihkan sebelum tidur.

### Hari 15: Mandi
- Sumber: bab4.json §5 "Perawatan Lansia untuk Mandi dan Menjaga Kebersihan Tubuh"
- Kegiatan: Cek suhu air dan kondisi sebelum mandi.
- Kosakata: 温度（おんど） = suhu; （汗を）かく（（あせを）かく） = berkeringat; シャンプー（しゃんぷー） = sampo; 消毒（しょうどく） = disinfeksi; 消毒液（しょうどくえき） = larutan antiseptik; 清潔保持（せいけつほじ） = menjaga kebersihan tubuh; 清拭（せいしき） = mandi seka; 洗髪（せんぱつ） = keramas; 洗面（せんめん） = cuci muka; 洗面器（せんめんき） = baskom
- Aturan / poin dari materi:
  - Sebelum mandi: cek kondisi, jelaskan dan minta persetujuan, atur suhu ruangan, siapkan pakaian pilihan pengguna, selesaikan ekskresi, minum air.
  - Hindari mandi 1 jam sebelum/sesudah makan.
  - Setelah mandi: segera keringkan (tekan, jangan gosok), termasuk lipatan; krim pelembap; berpakaian; keringkan rambut (arahkan udara panas ke tangan staf); minum dan istirahat.

### Hari 16: Kebersihan diri
- Sumber: bab4.json §5 "Perawatan Lansia untuk Mandi dan Menjaga Kebersihan Tubuh"
- Kegiatan: Seka badan dan kebersihan mulut sesuai materi.
- Kosakata: 脱衣室（だついしつ） = ruang ganti pakaian; 入浴（にゅうよく） = mandi; 拭く（ふく） = menyeka; 浴室（よくしつ） = kamar mandi; 浴槽（よくそう） = bak mandi; リンス（りんす） = kondisioner; 手浴（しゅよく） = mandi tangan; 足浴（そくよく） = mandi kaki; 皮膚（ひふ） = kulit
- Aturan / poin dari materi:
  - Menghilangkan kotoran dan menjaga kebersihan; memberi rasa segar, puas, rileks; menata ritme hidup.
  - Efek: pembuluh darah melebar dan sirkulasi lancar, metabolisme naik, nyeri sendi/otot berkurang, nafsu makan naik, kulit bersih (cegah infeksi), stres berkurang.
  - Fungsi kulit: melindungi organ, mencegah zat berbahaya, menjaga kelembapan, mengatur suhu. Bagian yang mudah kotor = lipatan kulit.

### Hari 17: Pekerjaan rumah tangga
- Sumber: bab4.json §6 "Perawatan Lansia untuk Pekerjaan Rumah Tangga"
- Kegiatan: Rapikan kamar, cuci, ganti seprai.
- Kosakata: おしぼり = lap tangan basah; カーテン（かーてん） = tirai; 家事（かじ） = pekerjaan rumah; 片付ける（かたづける） = membereskan; 乾かす（かわかす） = mengeringkan; 乾く（かわく） = mengering; 換気（かんき） = pergantian udara; ごみ箱（ごみばこ） = kotak sampah; 清掃（せいそう） = membersihkan; 洗濯（せんたく） = mencuci (pakaian)
- Aturan / poin dari materi:
  - Barang yang tampak tidak perlu bisa saja penting bagi pengguna → saat menata atau membuang, pastikan dan minta persetujuan pengguna.
  - Dalam IADL, pekerjaan rumah tangga (家事) meliputi memasak, membersihkan, mencuci, menata pakaian, dan berbelanja. Ini dasar kehidupan dan sangat individual: tiap orang punya gaya dan prinsipnya sendiri.
  - Urutan: menentukan menu → menyiapkan bahan → memasak → menata → menyajikan → membereskan.

### Hari 18: Kondisi darurat
- Sumber: bab1.json §3 "Menjamin Keselamatan dan Manajemen Risiko"; bab3.json §3 "Komunikasi Tim"
- Kegiatan: Lapor cepat ke perawat.
- Kosakata: 参加者（さんかしゃ） = peserta; 参加（さんか） = partisipasi; 施設（しせつ） = fasilitas; 就寝（しゅうしん） = pergi tidur; 出勤（しゅっきん） = pergi bekerja; 巡視（じゅんし） = patroli; 使用（しよう） = menggunakan; 状況（じょうきょう） = kondisi; ショートステイ（しょーとすてい） = tinggal jangka pendek, short stay; 自立（じりつ） = kemandirian
- Aturan / poin dari materi:
  - Cegah jatuh: pakaian dan alas kaki tepat (selop mudah lepas, celana terlalu panjang membuat tersandung), amati kondisi pengguna, periksa alat bantu sebelum dipakai, periksa lingkungan (lantai basah, kabel).
  - Contoh: pengguna hampir jatuh saat pindah ke kursi roda → sebabnya lupa rem → dicatat → ke depan selalu pastikan rem aktif dan informasikan ke semua staf.
  - Observasi (観察) = melihat dengan cermat untuk mengetahui kondisi pengguna ("kondisinya berbeda dari biasanya"). Hasilnya dicatat dan disampaikan ke semua staf untuk memperbaiki kehidupan pengguna. Informasi didapat lewat interaksi…

### Hari 19: Ulangan satu pagi
- Sumber: bab4.json §1 "Perawatan Lansia untuk Berpindah"; bab4.json §2 "Perawatan Lansia untuk Makan"; bab4.json §4 "Perawatan Lansia untuk Merapikan Diri"
- Kegiatan: Bangunkan, ganti baju, pindah, sarapan.
- Kosakata: 漬物（つけもの） = acar; 豆腐（とうふ） = tahu; 丼（どんぶり） = nasi mangkuk; 煮付け（につけ） = rebus berbumbu, semur; 煮物（にもの） = rebusan; 副食（ふくしょく） = lauk; 麦茶（むぎちゃ） = teh gandum; メニュー（めにゅー） = menu; 焼き魚（やきざかな） = ikan bakar; ヨーグルト（よーぐると） = yoghurt
- Aturan / poin dari materi:
  - Dagu jangan dinaikkan (risiko aspirasi). Sikat dipegang seperti pensil. Sikat spons bila tidak bisa disikat biasa.
  - Berdiri (立位); duduk (座位): duduk di kursi, duduk selonjor, setengah duduk (posisi Fowler), duduk tegak lurus di tepi tempat tidur (端座位).
  - Berbaring: telentang/supinasi (仰臥位), miring/lateral (側臥位), tengkurap/pronasi (腹臥位).

### Hari 20: Puncak: satu shift penuh
- Sumber: bab1.json (seluruh bab: Dasar Perawatan Lansia); bab3.json (seluruh bab: Keterampilan Komunikasi); bab4.json (seluruh bab: Keterampilan Dukungan Kehidupan)
- Kegiatan: Rawat satu penghuni dari pagi sampai catatan serah terima.
- Kosakata: スケジュール（すけじゅーる） = jadwal; 送迎車（そうげいしゃ） = mobil antar-jemput; 退勤（たいきん） = pulang bekerja; タイヤ（たいや） = roda; 建物（たてもの） = bangunan; 担当者（たんとうしゃ） = staf penanggung jawab; 調理員（ちょうりいん） = juru masak; 報告（ほうこく） = laporan; 連絡（れんらく） = pemberitahuan/kontak; 相談（そうだん） = konsultasi
- Aturan / poin dari materi:
  - Pelaku utama kehidupan adalah pengguna sendiri (利用者). Staf memahami kehidupan yang ia inginkan, menghormati cara hidup dan pola pikirnya.
  - QOL (Quality of Life / kualitas hidup): cara berpikir tentang kehidupan yang mencakup kekayaan batin, seperti rasa puas, bahagia, dan alasan hidup.
  - Normalisasi (ノーマライゼーション): penyandang disabilitas dapat hidup normal tanpa prasangka dan hak asasinya dilindungi, sama seperti orang tanpa disabilitas, di tengah masyarakat.

## Restoran — `data/latih-ssw/food-service.json`
Sumber: `data/ssw/food-service/`. Pelatih: 小林[こばやし]さん (店長). Puncak hari 20: satu malam sibuk: dapur dan pelayanan.


### Hari 1: Kebersihan pribadi dan cuci tangan
- Sumber: bab1.json §5 "Kebersihan Pribadi dan Cuci Tangan"
- Kegiatan: Urutan cuci tangan; cek seragam.
- Kosakata: 下痢（げり） = diare; 手袋（てぶくろ） = sarung tangan; 身だしなみ（みだしなみ） = penampilan rapi/kebersihan diri; 体調（たいちょう） = kondisi tubuh; 傷（きず） = luka; 指輪（ゆびわ） = cincin; 時計（とけい） = jam tangan; 石けん（せっけん） = sabun; 流水（りゅうすい） = air mengalir; 整理（せいり） = mengorganisir (seiri)
- Aturan / poin dari materi:
  - Karyawan yang diare atau muntah tidak boleh bekerja dan harus ke rumah sakit; setelah keracunan makanan, tidak bekerja sampai gejala hilang.
  - Karyawan dapat mencemari makanan jika: (A) diare, (B) ada luka di tangan/jari, (C) pakaian kerja kotor, (D) memakai perhiasan saat bekerja. Karena itu:
  - Ada luka di tangan/jari → perban lalu sarung tangan; tangan tetap dicuci bersih walau memakai sarung tangan sekali pakai.

### Hari 2: Keracunan makanan: 3 prinsip
- Sumber: bab1.json §1 "Dasar Keracunan Makanan & 3 Prinsip Pencegahan"
- Kegiatan: Pilih tindakan sesuai prinsip.
- Kosakata: 食中毒（しょくちゅうどく） = keracunan makanan; 衛生管理（えいせいかんり） = pengawasan kebersihan; 手洗い（てあらい） = cuci tangan; 加熱（かねつ） = pemanasan; 殺菌（さっきん） = membasmi/sterilisasi bakteri; 消毒（しょうどく） = disinfeksi; 細菌（さいきん） = bakteri; 賞味期限（しょうみきげん） = tanggal sebaiknya dikonsumsi; 腸管出血性大腸菌（ちょうかんしゅっけつせいだいちょうきん） = E. coli enterohemoragik; カンピロバクター（かんぴろばくたー） = Campylobacter
- Aturan / poin dari materi:
  - Jangan mencemari makanan dengan mikroba patogen.
  - Jangan membiakkan mikroba patogen.
  - Di tangan ada banyak bakteri. Cuci tangan: (A) sebelum mulai menyiapkan makanan, (B) sebelum dan sesudah mengolah daging/ikan mentah dan telur, (C) setelah ke toilet atau menyeka hidung saat menyiapkan makanan. Pakai talenan dan…
  - Simpan makanan pada suhu 10℃ ke bawah dan gunakan sebelum tanggal kedaluwarsa, karena pada 10℃ pun bakteri masih membiak perlahan.

### Hari 3: Bakteri dan virus
- Sumber: bab1.json §2 "Bakteri dan Virus Penyebab Keracunan Makanan"
- Kegiatan: Cocokkan dengan sumbernya.
- Kosakata: サルモネラ（さるもねら） = Salmonella; 黄色ブドウ球菌（おうしょくぶどうきゅうきん） = Staphylococcus aureus; ノロウイルス（のろういるす） = Norovirus; 腸炎ビブリオ（ちょうえんびぶりお） = Vibrio parahaemolyticus; 嘔吐（おうと） = muntah; 納品（のうひん） = pengantaran barang; 消費期限（しょうひきげん） = tanggal kedaluwarsa; まな板（まないた） = talenan; 包丁（ほうちょう） = pisau dapur; 洗剤（せんざい） = detergen
- Aturan / poin dari materi:
  - Clostridium perfringens: ada di isi perut manusia/hewan dan tanah; membentuk spora di tempat tanpa oksigen. Makanan: kari dan hidangan rebus/tumis. Makanan matang harus didinginkan.
  - E. coli enterohemoragik (O157, O111): ada pada jeroan sapi/babi; sangat beracun, sakit perut, diare berair dan berdarah. Muncul dari daging mentah atau kurang matang.
  - Campylobacter: ada di isi perut sapi, babi, ayam; dari daging yang mengandung bakteri atau kurang matang.

### Hari 4: Terima barang dan suhu simpan
- Sumber: bab1.json §3 "Pemeriksaan Pengantaran, Suhu Penyimpanan, dan Kontaminasi Silang"
- Kegiatan: Periksa kiriman; simpan di suhu benar.
- Kosakata: 冷蔵庫（れいぞうこ） = kulkas; 冷凍庫（れいとうこ） = freezer; 二次汚染（にじおせん） = kontaminasi silang; 温度計（おんどけい） = termometer; トイレ（といれ） = toilet; アルコール（消毒）（あるこーる（しょうどく）） = alkohol (disinfeksi); 塩素系殺菌剤（えんそけいさっきんざい） = disinfektan berklorin; 温度管理（おんどかんり） = pengawasan suhu; 乾燥（かんそう） = pengeringan/kering; 管理基準（かんりきじゅん） = standar pengawasan
- Aturan / poin dari materi:
  - Periksa tampilan, bau, kemasan, dan label (tanggal kedaluwarsa, tanggal "sebaiknya digunakan sebelum", cara penyimpanan).
  - Jika mungkin, ukur suhu produk beku/dingin (mis. termometer inframerah); jangan biarkan di suhu ruang lama.
  - Periksa suhu setiap hari pada waktu yang ditetapkan (mis. sebelum kerja) dan cek tanggal kedaluwarsa.

### Hari 5: Bersihkan alat, 5S, sampah
- Sumber: bab1.json §4 "Pembersihan dan Disinfeksi Perkakas & Toilet"; bab1.json §6 "5S, Pembersihan Terjadwal, dan Pembuangan Sampah"
- Kegiatan: Urut disinfeksi talenan.
- Kosakata: 洗浄（せんじょう） = mencuci/pembersihan; 消毒液（しょうどくえき） = cairan disinfektan; 塩素系（えんそけい） = berklorin; アルコール（あるこーる） = alkohol; ふきん = kain lap; 整頓（せいとん） = menata rapi (seiton); 清掃（せいそう） = membersihkan (seisou); 清潔（せいけつ） = sanitasi/bersih (seiketsu); 習慣（しゅうかん） = kebiasaan (shuukan); 生ごみ（なまごみ） = sampah basah/sisa makanan
- Aturan / poin dari materi:
  - Detergen/disinfektan dapur harus diawasi ketat agar tidak terpakai saat memasak. Bila dipindah wadah, pakai wadah khusus berlabel isi dan simpan di tempat yang aman.
  - Bersihkan dan keringkan alat sebelum disimpan.
  - SEIKETSU (清潔) = sanitasi: hasil dari melaksanakan 3S sebelumnya.
  - Limbah ikan kembung (fugu) wajib dibuang dalam wadah terkunci sesuai peraturan pemerintah.

### Hari 6: HACCP dan catatan
- Sumber: bab1.json §7 "Sistem Kebersihan Makanan Berbasis HACCP"; bab1.json §8 "Titik Pengawasan Lain & Catatan Kebersihan"
- Kegiatan: Isi catatan kebersihan.
- Kosakata: 危険温度帯（きけんおんどたい） = zona suhu berbahaya; 重要管理点（じゅうようかんりてん） = titik pengawasan penting (CCP); 中心温度（ちゅうしんおんど） = suhu inti; 急速冷却（きゅうそくれいきゃく） = pendinginan kilat; 再加熱（さいかねつ） = pemanasan ulang; 刺身（さしみ） = sashimi; カレー（かれー） = kari; 卵（たまご） = telur; レバー（ればー） = hati (sapi/babi); 異物（いぶつ） = benda asing
- Aturan / poin dari materi:
  - Pastikan bagian dalam matang: lihat panas, tampilan, warna sari daging, tekstur, suhu dalam.
  - Jangan sampai terjadi pencemaran sekunder lewat tangan atau perkakas kotor saat menyajikan.
  - Tidak wajib mencatat tiap masak, tetapi simpan laporan di akhir hari dan catat masalah di diari.
  - Saat dihangatkan ulang, pastikan mendidih (bergelembung).

### Hari 7: Alat dapur
- Sumber: bab2.json §5 "Perlengkapan, Perkakas, dan Alat Ukur Dapur"
- Kegiatan: Ambil alat sesuai perintah.
- Kosakata: 鍋（なべ） = panci; フライパン（ふらいぱん） = wajan penggorengan; 炊飯器（すいはんき） = penanak nasi; はかり = timbangan; タイマー（たいまー） = timer; コンセント（こんせんと） = stop kontak; 火事（かじ） = kebakaran; 揚げ鍋（てんぷら鍋）（あげなべ（てんぷらなべ）） = wajan penggorengan (tempura); 泡だて（あわだて） = pengocok/mengocok busa; 安全装置（あんぜんそうち） = pengaman
- Aturan / poin dari materi:
  - Bagian ini menampilkan foto perlengkapan dapur; bandingkan dengan halaman buku di bawah.
  - Kompor gas, kompor induksi (IH) (listrik), kompor gas khusus masakan Tiongkok.
  - Oven konveksi uap (serbaguna: panggang, kukus, rebus), pengukus, penggorengan (fryer), perebus mi, griddle (panggang dan tumis), kabinet nasi bertingkat.

### Hari 8: Keselamatan dapur dan api
- Sumber: bab2.json §6 "Keamanan dan Keselamatan Kerja di Dapur"; bab2.json §7 "Pencegahan dan Pemadaman Kebakaran"
- Kegiatan: Padamkan api kecil dengan cara benar.
- Kosakata: 安全（あんぜん） = keselamatan; 怪我（けが） = cedera; 火傷（やけど） = luka bakar; 転倒（てんとう） = terjatuh; 重い物（おもいもの） = benda berat; スライサー（すらいさー） = pengiris; プラグ（ぷらぐ） = steker; 指差呼称（しさこしょう） = menunjuk dan menyerukan; 火災（かさい） = kebakaran; 消火器（しょうかき） = alat pemadam
- Aturan / poin dari materi:
  - Semua staf melaksanakan prosedur keselamatan; jangan mengabaikannya karena sibuk, "mestinya tidak masalah", atau karena "sudah terbiasa".
  - Mengangkat benda berat: jangan lebih dari 35–40% berat badan; bila lebih, angkat berdua atau dibagi. Jongkok, punggung lurus, geser satu kaki, angkat perlahan.
  - Troli: pada dasarnya didorong; saat turunan atau tangga, tarik perlahan; jangan muatan terlalu tinggi.
  - Jangan tinggalkan alat saat dipakai; kalau ditinggalkan matikan dan cabut steker; jangan masukkan tangan saat berjalan.

### Hari 9: Daging dan potongannya
- Sumber: bab2.json §1 "Jenis Daging dan Potongannya"
- Kegiatan: Kenali potongan.
- Kosakata: 牛肉（ぎゅうにく） = daging sapi; 豚肉（ぶたにく） = daging babi; 鶏肉（とりにく） = daging ayam; ヒレ（ひれ） = has dalam (hire); もも = paha/kapsim; ささみ = dada bagian bawah ayam; 手羽（てば） = sayap ayam; ステーキ（すてーき） = steak; 旬（しゅん） = sedang musim; きゅうり = timun Jepang
- Aturan / poin dari materi:
  - Modul menjelaskan karakteristik tiap potongan dan hidangan yang umum memakainya (sumber: Meat Labeling Handbook 2015). Ilustrasi potongan ada pada halaman buku di bawah.
  - Sampil (Kata): merah, agak keras, kaya kolagen → sup, rebus/tumis.
  - Sandung lamur (Katabara): merah dengan lapisan lemak, kenyal → rebus/tumis.

### Hari 10: Ikan, sayur, buah musiman
- Sumber: bab2.json §2 "Hidangan Laut, Sayuran, Buah dan Musimnya"
- Kegiatan: Cocokkan dengan musim.
- Kosakata: 魚（さかな） = ikan; 大根（だいこん） = lobak putih; 人参（にんじん） = wortel; 白菜（はくさい） = sawi putih; 玉ねぎ（たまねぎ） = bawang bombay; ほうれん草（ほうれんそう） = bayam Jepang; 下処理（したしょり） = persiapan dasar; 解凍（かいとう） = defrost/mencairkan; 輪切り（わぎり） = potong bundar (wagiri); 半月切り（はんげつぎり） = potong setengah bulan
- Aturan / poin dari materi:
  - Mata, sirip punggung, tulang ekor, tulang tubuh, tutup insang, kantung insang, sirip dada, sirip perut, sirip anus, sirip ekor (10 bagian bergambar di modul).
  - Periode saat hidangan laut, sayuran, atau buah paling segar dan enak. Bisa berbeda menurut wilayah dan cuaca.
  - Semi: makerel pasifik (sawara), kerang asari, rumput laut wakame, karper krusia (funa), seabream merah (madai).

### Hari 11: Potong sayur
- Sumber: bab2.json §3 "Dasar Persiapan: Tujuan, Pemotongan Sayuran, dan Ikan"
- Kegiatan: 3D potong sesuai bentuk yang diminta.
- Kosakata: いちょう切り（いちょうぎり） = potong seperempat (ginkgo); 千切り（せんぎり） = potong korek api; みじん切り（みじんぎり） = cincang halus; 三枚おろし（さんまいおろし） = filet tiga bagian; 炊く（たく） = menanak (nasi); 茹でる（ゆでる） = merebus; 揚げる（あげる） = menggoreng; 炒める（いためる） = menumis; 煮る（にる） = merebus perlahan; 焼く（やく） = memanggang
- Aturan / poin dari materi:
  - Defrost lewat kulkas atau air mengalir, jangan sampai bakteri bertambah.
  - Gunakan permukaan kerja dan perkakas yang sesuai; kalau digunakan bersama, bersihkan dan sterilisasi sebelum dipakai lagi.
  - Menghitung jumlah bahan yang diperlukan dan hanya mengeluarkan jumlah itu dari kulkas.

### Hari 12: Memasak dengan dan tanpa panas
- Sumber: bab2.json §4 "Metode Memasak: dengan Panas dan tanpa Panas"
- Kegiatan: Masak satu menu.
- Kosakata: 蒸す（むす） = mengukus; 和える（あえる） = mengaduk dengan saus; IHレンジ（あいえいちれんじ） = kompor induksi (IH); おにぎり = nasi kepal (onigiri); 回転釜（かいてんがま） = kuali putar (tilting kettle); ガスレンジ（がすれんじ） = kompor gas; グリドル（ぐりどる） = papan pemanggang (griddle); 小型洗浄機（こがたせんじょうき） = pencuci piring kecil; コンベアタイプ洗浄機（こんべあたいぷせんじょうき） = pencuci piring ban berjalan; 殺菌庫（さっきんこ） = pensteril
- Aturan / poin dari materi:
  - Taku (menanak) — beras. Agar pati menjadi pati alfa, masak minimal 20 menit pada ≥98℃. Makin banyak air, makin lunak nasi.
  - Yuderu (merebus) — bahan direndam air mendidih. Garam → tidak mudah hancur; cuka → putih cerah; natrium bikarbonat → hijau sayur lebih jelas. Contoh edamame, kentang rebus.
  - Ageru (menggoreng) — minyak ± 180℃. Cek mutu minyak tiap pakai; minyak buruk memunculkan banyak gelembung. Contoh tempura, kara-age, kroket.

### Hari 13: Omotenashi dan salam
- Sumber: bab3.json §1 "Omotenashi dan Kepuasan Pelanggan (QSCA)"; bab3.json §2 "Dasar Kinerja: Sapaan, Penampilan, Postur, Membungkuk, Baki"
- Kegiatan: Sambut tamu; ojigi.
- Kosakata: おもてなし = keramahtamahan (omotenashi); 接客（せっきゃく） = melayani pelanggan; お客様（おきゃくさま） = pelanggan (hormat); 常連客（じょうれんきゃく） = pelanggan tetap; 顧客満足（こきゃくまんぞく） = kepuasan pelanggan (CS); 苦情（くじょう） = keluhan; 清潔感（せいけつかん） = kesan bersih; 雰囲気（ふんいき） = suasana; 挨拶（あいさつ） = sapaan; 笑顔（えがお） = senyum
- Aturan / poin dari materi:
  - Punggung tegak (jangan menyandar), sadari keberadaan pelanggan tanpa menatap lama.
  - Kedua tangan di depan; jangan melipat tangan atau memasukkan ke saku.
  - Layanan pelanggan khas Jepang diungkapkan dengan omotenashi (keramahtamahan). Industri jasa boga termasuk usaha keramahtamahan, seperti hotel dan taman hiburan. Untuk menyampaikan *omotenashi-no-kokoro* ikutilah pola perilaku…

### Hari 14: Etiket makan
- Sumber: bab3.json §3 "Etiket Bersantap: Jepang, Barat, Tiongkok"
- Kegiatan: Tata meja.
- Kosakata: 箸（はし） = sumpit; 一汁三菜（いちじゅうさんさい） = satu sup tiga lauk; 上座（かみざ） = tempat kehormatan; 下座（しもざ） = tempat biasa; 会席料理（かいせきりょうり） = hidangan kaiseki; ナイフ（ないふ） = pisau makan; フォーク（ふぉーく） = garpu; 円卓（えんたく） = meja bundar; 補助犬（ほじょけん） = anjing asisten; 車椅子（くるまいす） = kursi roda
- Aturan / poin dari materi:
  - Pisau/garpu jatuh → segera ganti, jangan pelanggan yang mengambil.
  - Sumpit: hanya bagian atas yang digerakkan, bagian bawah diam.
  - Ichijū sansai: nasi, sup, tiga lauk, dan acar. Nasi di kiri, sup di kanan, acar di tengah; lauk utama kanan atas, lauk pelengkap kiri belakang.

### Hari 15: Antar pesanan dan tamu khusus
- Sumber: bab3.json §4 "Membantu Pelanggan yang Membutuhkan, Penyajian Cepat, Bungkus"
- Kegiatan: Bawa nampan; bantu tamu.
- Kosakata: 高齢者（こうれいしゃ） = lansia; 持ち帰り（もちかえり） = bungkus/take-out; 残り物（のこりもの） = sisa makanan; 配慮（はいりょ） = perhatian/pertimbangan; 案内（あんない） = memandu; ヘルプマーク（へるぷまーく） = tanda bantuan; 揚げ物（あげもの） = gorengan; オードブル（おーどぶる） = hidangan pembuka (hors d'oeuvre); お造り（おつくり） = sashimi (hidangan); 会計（かいけい） = pembayaran/tagihan
- Aturan / poin dari materi:
  - Anjing asisten (penuntun tunanetra, terapi, pemandu tunarungu): menurut hukum Jepang, restoran terbuka untuk umum wajib menerima. Anjing penuntun memakai sabuk putih/kuning; yang lain punya nomor ID dan label. Izin bisa diminta…
  - Jangan menduga seberapa banyak bantuan yang dibutuhkan; berbeda tiap orang.
  - Membungkus sisa makanan: ikuti kebijakan restoran; beri tahu pelanggan bila tidak boleh dibungkus karena alasan kesehatan.

### Hari 16: Bahasa layanan dan rekomendasi
- Sumber: bab3.json §5 "Istilah Layanan, Ungkapan yang Tepat, Rekomendasi, Telepon"
- Kegiatan: Terima pesanan dengan keigo.
- Kosakata: いらっしゃいませ = selamat datang; ありがとうございます = terima kasih; お待たせしました（おまたせしました） = mohon maaf menunggu; 失礼いたします（しつれいいたします） = permisi; かしこまりました = dipahami; 恐れ入ります（おそれいります） = maaf merepotkan; 申し訳ございません（もうしわけございません） = mohon maaf; おすすめ = rekomendasi; アナフィラキシーショック（あなふぃらきしーしょっく） = syok anafilaksis; アレルギー表示（あれるぎーひょうじ） = pelabelan alergen
- Aturan / poin dari materi:
  - Irasshaimase: selamat datang (saat pelanggan masuk).
  - Arigatō gozaimasu / gozaimashita: terima kasih (saat pelanggan pulang atau melakukan sesuatu).
  - Omatase shimashita: mohon maaf sudah menunggu.

### Hari 17: Alergi, alkohol, nutrisi
- Sumber: bab3.json §6 "Pengetahuan Makanan: Alergi, Alkohol, Nutrisi, Rasa, Halal"
- Kegiatan: Cek alergi sebelum menyajikan.
- Kosakata: アレルギー（あれるぎー） = alergi; アレルゲン（あれるげん） = alergen; アナフィラキシー（あなふぃらきしー） = syok anafilaksis; 未成年（みせいねん） = di bawah umur; 飲酒運転（いんしゅうんてん） = mengemudi setelah minum; 栄養（えいよう） = gizi; うま味（うまみ） = umami; ハラール（はらーる） = halal; 開店準備（かいてんじゅんび） = persiapan buka; 閉店作業（へいてんさぎょう） = tugas tutup
- Aturan / poin dari materi:
  - Tidak ada pengobatan efektif; hindari alergen. Wajib label pada makanan olahan untuk 7 bahan: telur, susu, gandum, soba, kacang, udang, kepiting.
  - Tidak ada kewajiban hukum pelabelan alergen pada hidangan restoran, tetapi staf harus tahu bahan dengan akurat; jika tidak yakin, tanya manajer — informasi salah berakibat berat.
  - Dilarang menyajikan alkohol kepada yang di bawah 20 tahun (periksa identitas bila ragu) dan kepada yang akan berkendara. Designated driver = orang yang mengantar dan tidak minum.
  - Halal = boleh menurut Islam; haram = tidak boleh. Muslim sedunia ± 1,6 miliar.

### Hari 18: Buka, tutup, kasir
- Sumber: bab3.json §7 "Pengelolaan Restoran: Buka–Tutup, Pembersihan, Pembayaran"
- Kegiatan: Urutan buka dan tutup toko.
- Kosakata: 掃除（そうじ） = membersihkan; 釣り銭（つりせん） = uang kembalian; 現金（げんきん） = tunai; キャッシュレス（きゃっしゅれす） = cashless; クレジットカード（くれじっとかーど） = kartu kredit; レジ（れじ） = mesin kas; 異物混入（いぶつこんにゅう） = pencemaran benda asing; キャッシュレス決済（きゃっしゅれすけっさい） = pembayaran cashless; QRコード決済（きゅーあーるこーどけっさい） = pembayaran kode QR; 硬貨（こうか） = koin
- Aturan / poin dari materi:
  - Meja-kursi tertata; reservasi dipastikan dengan koki; uang kembalian cukup di mesin kas; peran staf jelas.
  - Dilakukan setelah restoran tutup dan semua pelanggan pulang — jangan mulai saat pelanggan masih ada. Isi: bersihkan interior dan toilet, cuci dan isi ulang set bumbu, rapikan meja kursi, hitung kas, buang sampah.
  - Jangan membasahi kotoran kering dengan kain basah.
  - Rendam sebelum mencuci dalam air bersuhu 40℃ dengan detergen.

### Hari 19: Keluhan dan keadaan darurat
- Sumber: bab3.json §8 "Penanganan Keluhan dan Benda Asing"; bab3.json §9 "Respons Keadaan Darurat: Orang Sakit, Gempa, Kebakaran"
- Kegiatan: Tangani benda asing, gempa, tamu sakit.
- Kosakata: 避難（ひなん） = evakuasi; お詫び（おわび） = permohonan maaf; 店長（てんちょう） = manajer toko; 混入（こんにゅう） = tercampur; 髪の毛（かみのけ） = rambut; 虫（むし） = serangga; 報告（ほうこく） = melapor; 救急車（きゅうきゅうしゃ） = ambulans; 地震（じしん） = gempa bumi; 津波（つなみ） = tsunami
- Aturan / poin dari materi:
  - Periksa dan pastikan itu benda asing.
  - Pintu jangan dibiarkan terbuka.
  - Jangan pakai klip, stapler, pensil dekat makanan.
  - Reaksi alergi (kulit merah, ruam): beri air, tempat tenang; anak jangan dibiarkan sendiri; bila parah (sesak napas) segera panggil ambulans.

### Hari 20: Puncak: malam sibuk
- Sumber: bab2.json (seluruh bab: Persiapan Makanan dan Minuman); bab3.json (seluruh bab: Layanan Pelanggan)
- Kegiatan: 3D: masak, antar, bayar, keluhan, tutup.
- Kosakata: 禁煙（きんえん） = dilarang merokok; 廃油（はいゆ） = minyak bekas; 可燃物（かねんぶつ） = bahan mudah terbakar; 引火（いんか） = tersulut api; お辞儀（おじぎ） = membungkuk; 会釈（えしゃく） = membungkuk ringan (15°); 敬礼（けいれい） = membungkuk sopan (30°); 最敬礼（さいけいれい） = membungkuk hormat (45°); お盆（おぼん） = baki; 窒息（ちっそく） = tersedak/sesak
- Aturan / poin dari materi:
  - Mencuci alat: matikan, cabut steker, pastikan mata pisau berhenti, pakai alat pengaman.
  - Pisau: konsentrasi; saat membawa pisau ucapkan peringatan ("Saya lewat dan membawa pisau"); jangan tinggalkan di meja, cuci dan kembalikan.
  - Peralatan makan jangan ditumpuk tinggi; cuci jenis berbeda terpisah; jangan pakai yang retak/gompel; periksa serpihan.
  - Api dapat membahayakan pelanggan dan staf. Jika memakai api, dilarang meninggalkan area kerja.

## Akomodasi (Hotel) — `data/latih-ssw/accommodation.json`
Sumber: `data/ssw/accommodation/`. Pelatih: 伊藤[いとう]さん (フロント主任). Puncak hari 20: satu hari penuh tamu dari reservasi sampai check-out.


### Hari 1: Salam dan sikap dasar
- Sumber: bab3.json §1 "Salam"; bab3.json §2 "Sikap Dasar dan Ojigi"
- Kegiatan: Latih tiga jenis ojigi.
- Kosakata: いらっしゃいませ = Selamat datang; かしこまりました = Baik, saya mengerti (sopan); 申し訳ございません（もうしわけございません） = Mohon maaf (sangat sopan); 恐れ入りますが（おそれいりますが） = Mohon maaf mengganggu (saat meminta); お待たせいたしました（おまたせいたしました） = Maaf telah menunggu; 会釈（えしゃく） = Membungkuk ringan (15°); 最敬礼（さいけいれい） = Membungkuk dalam (45°); 場合（ばあい） = kasus; situasi; 食事（しょくじ） = makan; hidangan; 相手（あいて） = lawan bicara; pihak lain
- Aturan / poin dari materi:
  - 少々お待ちください: saat harus membuat tamu menunggu sebentar.
  - Ekspresi alami, jangan lupa senyum kepada tamu.
  - Salam adalah dasar pelayanan. Beri salam dengan ceria, senyum, suara yang sampai ke lawan bicara, menatap mata, dan sepenuh hati.

### Hari 2: Tutur kata dan keigo
- Sumber: bab3.json §3 "Tutur Kata dan Keigo"
- Kegiatan: Ubah kalimat biasa jadi keigo.
- Kosakata: 尊敬語（そんけいご） = Bahasa hormat; 謙譲語（けんじょうご） = Bahasa merendah; 丁寧語（ていねいご） = Bahasa sopan; 料理（りょうり） = masakan; memasak; 宿泊（しゅくはく） = akomodasi; penginapan; 適切（てきせつ） = tepat; sesuai; 重要（じゅうよう） = penting; sangat penting; 丁寧（ていねい） = sopan; teliti; 案内（あんない） = memandu; mengantar; informasi; 接客（せっきゃく） = melayani tamu/pelanggan
- Aturan / poin dari materi:
  - Bicara sambil menatap mata dan tersenyum. Jika ada permintaan mendadak, jangan langsung menolak: pikirkan bagaimana bisa memenuhinya, dan bila tidak bisa memutuskan, konsultasikan ke atasan. Bicara ceria dan jelas.
  - 尊敬語 (sonkeigo): menghormati orang yang lebih tinggi dengan mengangkat lawan bicara.
  - 謙譲語 (kenjōgo): merendahkan diri sendiri untuk menghormati lawan bicara.

### Hari 3: Telepon
- Sumber: bab3.json §5 "Telepon dan Komplain"
- Kegiatan: Angkat telepon hotel.
- Kosakata: 予約（よやく） = Reservasi; クレーム = Komplain; 確認（かくにん） = konfirmasi; pengecekan; 対応（たいおう） = penanganan; tanggapan; 電話（でんわ） = telepon; 自分（じぶん） = diri sendiri; 発生（はっせい） = terjadinya; timbul; 宿泊施設（しゅくはくしせつ） = fasilitas penginapan; 施設（しせつ） = fasilitas; lembaga; 責任者（せきにんしゃ） = penanggung jawab
- Aturan / poin dari materi:
  - Siapkan catatan dan alat tulis sebelum mengangkat.
  - Saat menyambungkan, pastikan nama (perusahaan) penelepon.
  - Pastikan penyebab komplain dengan teliti.
  - Walau jelas kesalahan sendiri, jangan menyelesaikan semuanya sendirian: ketidakpuasan menumpuk dan menimbulkan komplain lebih besar. Laporkan ke penanggung jawab.

### Hari 4: Manajemen reservasi
- Sumber: bab1.json §1 "Manajemen Reservasi"
- Kegiatan: Catat reservasi dengan benar.
- Kosakata: 満室（まんしつ） = Kamar penuh; 空室（くうしつ） = Kamar kosong; 宿泊税（しゅくはくぜい） = Pajak menginap; 入湯税（にゅうとうぜい） = Pajak pemandian air panas; キャンセルポリシー = Kebijakan pembatalan; ノーショー = Tamu tidak datang tanpa batal (no-show); チェックイン = Masuk/lapor kedatangan di penginapan; チェックアウト = Keluar/menyelesaikan penginapan; おもてなし = Keramahtamahan (hospitality); 業務（ぎょうむ） = pekerjaan; tugas operasional
- Aturan / poin dari materi:
  - Pembatalan dikenai biaya sesuai kebijakan pembatalan (キャンセルポリシー) penginapan. Untuk pertanyaan lain (ubah reservasi, barang tertinggal), selalu pastikan tanggal menginap dan nama pemesan agar tamu teridentifikasi dengan benar.
  - Front desk (resepsi) mengurus berbagai prosedur sejak tamu disambut sampai diantar pulang. Karena menentukan kesan terhadap penginapan, tata krama dan tutur kata yang benar sangat penting.
  - 3. Melayani tamu & memberi informasi di dalam hotel

### Hari 5: Check-in
- Sumber: bab1.json §2 "Check-in"
- Kegiatan: Urutan check-in dan paspor.
- Kosakata: ルームキー = Kunci kamar; 非常口（ひじょうぐち） = Pintu darurat; 避難経路（ひなんけいろ） = Jalur evakuasi; 館内（かんない） = di dalam gedung; プラン = paket (layanan); rencana; フロント = resepsionis (front desk); 火災（かさい） = kebakaran; 手続（てつづき） = prosedur; proses; 部屋（へや） = kamar; ruangan; 説明（せつめい） = penjelasan; eksposisi
- Aturan / poin dari materi:
  - Untuk tamu asing, hukum Jepang mewajibkan penginapan menyalin dan menyimpan paspor — minta tamu menunjukkannya.
  - Menerima tamu di front desk saat tiba: memeriksa reservasi, prosedur menginap, menyerahkan kunci kamar, dan menjelaskan fasilitas.
  - Check-in adalah pengalaman pertama tamu, jadi tampil bersih, bersikap benar, dan berbahasa sopan.

### Hari 6: Melayani tamu di hotel
- Sumber: bab1.json §3 "Melayani Tamu di Dalam Hotel"
- Kegiatan: Penuhi permintaan tamu.
- Kosakata: ドアマン = Petugas pintu (doorman); ハウスキーパー = Petugas kebersihan kamar; 仲居（なかい） = Pelayan ryokan (nakai); コンシェルジュ = Concierge (petugas informasi & pengaturan); サービス = layanan; servis; 提供（ていきょう） = menyediakan; penyediaan; 清掃（せいそう） = pembersihan; 情報（じょうほう） = informasi; berita; 客室（きゃくしつ） = kamar tamu; 理解（りかい） = memahami; pemahaman
- Aturan / poin dari materi:
  - Selalu ketuk pintu atau bunyikan bel dan masuk hanya setelah tamu mengizinkan. Dilarang masuk sembarangan.
  - Selama tamu menginap, banyak pertanyaan masuk, termasuk tentang toko di sekitar. Front desk perlu pengetahuan luas dan memahami pekerjaan departemen lain.
  - Saat menutup telepon, tunggu tamu menutup lebih dulu.

### Hari 7: Check-out dan pembayaran
- Sumber: bab1.json §4 "Check-out dan Pembayaran"
- Kegiatan: Hitung tagihan.
- Kosakata: 館内利用（かんないりよう） = Pemakaian layanan di dalam hotel di luar paket; 請求明細書（せいきゅうめいさいしょ） = Rincian tagihan; 領収書（りょうしゅうしょ） = Tanda terima pembayaran; 利用（りよう） = penggunaan; pemanfaatan; 料金（りょうきん） = biaya; tarif; 日本（にほん） = Jepang; 支払（しはらい） = pembayaran; 必要（ひつよう） = perlu; diperlukan; 文化（ぶんか） = budaya; peradaban; 特定（とくてい） = spesifik; tertentu
- Aturan / poin dari materi:
  - Check-out & akuntansi adalah prosedur dan penyelesaian pembayaran saat tamu pulang. Lakukan dengan lancar agar tidak mengganggu jadwal tamu, dan pastikan pembayaran tidak keliru.
  - Layanan di luar paket (minuman, room service, pijat, dll.) disebut 館内利用 (kannai riyō). Periksa ada/tidaknya saat check-out.
  - Terbitkan rincian tagihan (請求明細書: pemakaian hotel, tarif, service charge, pajak), tunjukkan ke tamu, tagih. Setelah dibayar, terbitkan tanda terima (領収書). Ada beberapa cara bayar; cegah kesalahan nominal.

### Hari 8: Contoh pelayanan konkret
- Sumber: bab3.json §4 "Contoh Pelayanan Konkret"
- Kegiatan: Antar tamu ke kamar.
- Kosakata: レストラン = restoran; 地図（ちず） = peta; 正面（しょうめん） = depan; bagian depan; エレベーター = lift; 使用（しよう） = penggunaan; 自由（じゆう） = bebas; kebebasan; 従業員（じゅうぎょういん） = karyawan; pekerja; コミュニケーション = komunikasi; 満足（まんぞく） = kepuasan; 様子（ようす） = keadaan; situasi
- Aturan / poin dari materi:
  - Yang terpenting adalah tamu merasa “senang menginap di sini”. Berikan pelayanan sepenuh hati (disebut おもてなし).
  - ① Tamu terlihat mencari sesuatu → sapa “何かお探しでしょうか”.
  - ② Mengantar tamu: berjalan 2–3 langkah di depan sebelah kiri, sesuai langkah tamu.

### Hari 9: Komplain
- Sumber: bab3.json §5 "Telepon dan Komplain"
- Kegiatan: Dengar, minta maaf, tindak.
- Kosakata: 報告（ほうこく） = laporan; melapor; 名前（なまえ） = nama; ポイント = poin; hal penting; 様々（さまざま） = bermacam-macam; bervariasi; 筆記用具（ひっきようぐ） = alat tulis; 用意（ようい） = persiapan; 名乗（なのり） = menyebutkan nama (perkenalan diri); 会社名（かいしゃめい） = nama perusahaan; 受話器（じゅわき） = gagang telepon; 苦情（くじょう） = keluhan
- Aturan / poin dari materi:
  - Setelah mengangkat, sebutkan nama dulu.
  - Untuk tamu, letakkan gagang setelah memastikan tamu meletakkan lebih dulu.
  - Minta maaf dulu karena membuat tamu tidak nyaman.

### Hari 10: Perencanaan dan istilah
- Sumber: bab2.json §1 "Perencanaan dan Istilah Penting"
- Kegiatan: Susun paket menginap.
- Kosakata: 一泊二食（いっぱくにしょく） = Paket menginap dengan makan malam dan sarapan; 連泊（れんぱく） = Menginap 2 malam berturut-turut atau lebih; ウォークイン = Datang tanpa reservasi; 預り金（あずかりきん） = Uang jaminan (deposit); 稼働率（かどうりつ） = Tingkat okupansi (OCC); ダイナミックプライシング = Penetapan harga dinamis; リピーター = Tamu langganan; ベジタリアン = Vegetarian; 地域（ちいき） = daerah; wilayah; 食材（しょくざい） = bahan; bahan makanan
- Aturan / poin dari materi:
  - Perencanaan = mengembangkan paket baru (menginap, day-use, lunch buffet) dan merancang acara yang menyenangkan tamu. Tentukan target pelanggan, pahami kebutuhannya lewat pemasaran, lalu susun rencana yang tepat.
  - Contoh: menginap + pengalaman budaya Jepang → wisatawan inbound luar negeri.
  - Menginap + makanan sehat berbahan lokal → vegetarian/vegan.

### Hari 11: Situs web dan SNS
- Sumber: bab2.json §2 "Humas: Situs Web dan SNS"
- Kegiatan: Pilih unggahan yang pantas.
- Kosakata: 口コミ（くちこみ） = Ulasan dari mulut ke mulut; 詳細（しょうさい） = detail; keterangan; 仕事（しごと） = pekerjaan; 設備（せつび） = peralatan; fasilitas; 内容（ないよう） = isi; konten; 手数料（てすうりょう） = biaya administrasi; komisi; オンライン = daring (online); 自社（じしゃ） = perusahaan sendiri; 運用方法（うんようほうほう） = cara pengoperasian; 活用（かつよう） = pemanfaatan; penerapan
- Aturan / poin dari materi:
  - Humas = menyebarkan informasi kegiatan perusahaan dan produk (penginapan) kepada pemangku kepentingan (wisatawan, mitra, pemegang saham, karyawan, warga). Hasilnya: hubungan baik, nilai perusahaan naik, dan menarik tamu. Ulasan…
  - Desain mudah dipakai & navigasi jelas.
  - Informasi lengkap: tarif, fasilitas kamar, peta, akses.

### Hari 12: Restoran: gerak dan penampilan
- Sumber: bab4.json §1 "Gerakan Dasar dan Penampilan"
- Kegiatan: Bawa nampan.
- Kosakata: 笑顔（えがお） = wajah tersenyum; senyum; 自然（しぜん） = alam; alami; 食品（しょくひん） = makanan; 清潔（せいけつ） = bersih; higienis; 言葉（ことば） = bahasa; dialek; 基本（きほん） = dasar; 元気（げんき） = sehat; bersemangat; 気持（きもち） = perasaan; 毎日（まいにち） = setiap hari; 香水（こうすい） = parfum
- Aturan / poin dari materi:
  - Pada dasarnya tanpa aksesori; jam tangan jangan mahal/mencolok.
  - Jangan memakai parfum berbau kuat.
  - Di Jepang pelayanan disebut おもてなし (setara hospitality) dan menjadi dasar layanan.

### Hari 13: Penyajian dan tata cara makan
- Sumber: bab4.json §2 "Penyajian dan Tata Cara Makan"
- Kegiatan: Tata meja sarapan.
- Kosakata: 一汁三菜（いちじゅうさんさい） = Nasi, sup, dan tiga lauk; 懐石料理（かいせきりょうり） = Masakan kaiseki; 旬（しゅん） = Musim terbaik bahan makanan; テーブル = meja; 注意（ちゅうい） = hati-hati; perhatian; フォーク = garpu; ナイフ = pisau; 左側（ひだりがわ） = sisi kiri; 右側（みぎがわ） = sisi kanan; 旅館（りょかん） = penginapan tradisional Jepang (ryokan)
- Aturan / poin dari materi:
  - Pastikan arah piring: masakan harus tepat menghadap tamu.
  - Pegang piring agar ibu jari tidak menyentuh makanan dan tidak ada sidik jari di piring.
  - Masakan Barat disajikan dari sisi kiri; minuman dari sisi kanan.

### Hari 14: Alergi, kebersihan, buka tutup
- Sumber: bab4.json §3 "Alergi, Kebersihan, Buka & Tutup Restoran"
- Kegiatan: Cek alergi tamu.
- Kosakata: アナフィラキシー = Reaksi alergi berat (anafilaksis); アレルゲン = Zat pemicu alergi; 食中毒（しょくちゅうどく） = Keracunan makanan; アレルギー = alergi; 状態（じょうたい） = keadaan; kondisi; セット = set; menata; 症状（しょうじょう） = gejala; 正確（せいかく） = tepat; benar; 環境（かんきょう） = lingkungan; keadaan; 店内（てんない） = di dalam toko/restoran
- Aturan / poin dari materi:
  - Gejala berat disebut anafilaksis (anaphylactic shock): sesak napas dan gejala berat, bisa fatal bila tidak ditangani. Alergen umum: telur, susu, kacang-kacangan, seafood, gandum, kedelai. Pastikan alergi tamu saat…
  - Cuci tangan sebelum/sesudah menangani makanan dan setelah dari toilet; selain sabun, desinfeksi tangan dengan alkohol.
  - Simpan makanan pada suhu/lingkungan tepat; daging & ikan mentah dipisah dan disimpan dingin/beku.

### Hari 15: Istilah restoran
- Sumber: bab4.json §4 "Istilah Restoran"
- Kegiatan: Perintah cepat dari dapur.
- Kosakata: 配膳（はいぜん） = Membawa dan menyajikan makanan ke meja; ブッフェ = Buffet (prasmanan); アラカルト = Pesan per menu (à la carte); ソムリエ = Ahli anggur (sommelier); ハラール = Halal; 朝食（ちょうしょく） = sarapan; スタイル = gaya; bentuk tubuh; 提案（ていあん） = usul; saran; 注文（ちゅうもん） = pesanan; memesan; 許可（きょか） = izin; persetujuan
- Aturan / poin dari materi:
  - カスターセット: set bumbu di meja.
  - 配膳 (haizen): membawa & menyajikan makanan/minuman ke meja.
  - ウェルカムドリンク: minuman sambutan di awal course.

### Hari 16: Memahami risiko
- Sumber: bab5.json §1 "Memahami dan Menghindari Risiko"
- Kegiatan: Temukan bahaya di lobi.
- Kosakata: 事故（じこ） = kecelakaan; insiden; 安全（あんぜん） = keselamatan; aman; 時間（じかん） = waktu; jam; 防止（ぼうし） = pencegahan; 場所（ばしょ） = tempat; lokasi; ホテル = hotel; 確保（かくほ） = mengamankan; memperoleh; リスク = risiko; 地震（じしん） = gempa bumi; 万一（まんいち） = keadaan darurat; kalau-kalau terjadi sesuatu
- Aturan / poin dari materi:
  - Penginapan dihuni banyak tamu tak dikenal dalam waktu lama; kebakaran, bencana alam, dan kecelakaan bisa terjadi kapan saja. Latih diri dan simulasikan respons.
  - Ikuti latihan evakuasi kebakaran/gempa.
  - Ketahui lokasi & cara pakai alat keselamatan (alarm kebakaran, APAR, alat evakuasi kamar).

### Hari 17: Keselamatan tamu
- Sumber: bab5.json §2 "Menjamin Keselamatan Tamu"
- Kegiatan: Latihan evakuasi.
- Kosakata: 消防署（しょうぼうしょ） = Kantor pemadam kebakaran; 氏名（しめい） = nama lengkap; 急病人（きゅうびょうにん） = orang yang mendadak sakit; 発見（はっけん） = penemuan; deteksi; 避難（ひなん） = mengungsi; evakuasi; 連絡（れんらく） = menghubungi; kontak; 不自由（ふじゆう） = keterbatasan (fisik); tidak leluasa; 自然災害（しぜんさいがい） = bencana alam; 安全確保（あんぜんかくほ） = pemeliharaan keselamatan; jaminan keamanan; プライバシー = privasi
- Aturan / poin dari materi:
  - Jangan taruh benda mudah terbakar (linen, sisa makanan) dekat api; buang puntung rokok dengan benar.
  - Sapa tamu lansia/penyandang disabilitas dan tanyakan bantuan; jangan pernah menolak tamu tunanetra dengan anjing penuntun.
  - Gempa: jangan pakai lift; pakai tangga darurat dan evakuasi tamu ke tempat aman.

### Hari 18: Kebersihan dan lingkungan
- Sumber: bab5.json §3 "Kebersihan, Fasilitas, dan Lingkungan"
- Kegiatan: Periksa fasilitas.
- Kosakata: 感染症（かんせんしょう） = Penyakit menular; 整理整頓（せいりせいとん） = merapikan dan menata (seiri-seiton); リクエスト = permintaan; 上司（じょうし） = atasan; 衛生管理（えいせいかんり） = manajemen kebersihan; 不備（ふび） = cacat; kekurangan; 担当（たんとう） = penanggung jawab; petugas; 備品（びひん） = perlengkapan; 感染（かんせん） = infeksi; penularan; ユニフォーム = seragam
- Aturan / poin dari materi:
  - Jangan melayani tamu dengan parfum kuat.
  - Cegah keracunan makanan dan penyakit menular.
  - Selalu pakai seragam bersih; rambut & kuku higienis.

### Hari 19: Ulangan front desk
- Sumber: bab1.json (seluruh bab: Pekerjaan Utama di Front Desk); bab3.json (seluruh bab: Pelayanan Tamu (Sekkyaku))
- Kegiatan: Tiga tamu berurutan.
- Kosakata: ベッド = tempat tidur; キャンセル = pembatalan; 前傾（ぜんけい） = condong ke depan; 情報提供（じょうほうていきょう） = penyediaan informasi; 事前（じぜん） = sebelumnya; di muka; 準備（じゅんび） = persiapan; pengaturan; 姿勢（しせい） = postur; pose; 有無（うむ） = ada atau tidaknya; 保管（ほかん） = penyimpanan; 飲料（いんりょう） = minuman
- Aturan / poin dari materi:
  - 4. Check-out & akuntansi (kasir)
  - Pertanyaan datang lewat telepon, e-mail, atau situs web. Cek dulu apakah kamar kosong pada tanggal yang diminta. Kamar penuh = 満室 (manshitsu); kamar kosong = 空室 (kūshitsu).
  - Pahami dengan baik: rincian tarif (selain tarif menginap biasanya ada pajak menginap, pajak pemandian air panas, dan service charge), rincian layanan (jam check-in/check-out), tipe kamar (single = satu tempat tidur, twin = dua…

### Hari 20: Puncak: satu hari penuh
- Sumber: bab1.json (seluruh bab: Pekerjaan Utama di Front Desk); bab4.json (seluruh bab: Layanan Restoran); bab5.json (seluruh bab: Keselamatan, Kebersihan, dan Pengetahuan Dasar Lain)
- Kegiatan: Reservasi, check-in, sarapan, darurat kecil, check-out.
- Kosakata: 食器（しょっき） = peralatan makan; 発行（はっこう） = penerbitan; 定期的（ていきてき） = berkala; rutin; 右手（みぎて） = tangan kanan; 洋食（ようしょく） = masakan Barat; プレート = piring; pelat; 中心（ちゅうしん） = pusat; tengah; 調理場（ちょうりば） = dapur; アルコール = alkohol; cairan antiseptik beralkohol; セッティング = penataan; penyiapan
- Aturan / poin dari materi:
  - Saat menerima reservasi, tanyakan dan kelola data pribadi tamu dengan baik: tanggal menginap, nama, kontak (telepon/e-mail), jumlah tamu, cara datang/perkiraan jam tiba, dan alergi makanan. Tujuannya mencegah tamu tidak datang…
  - Ringkasan ditulis Shirose berdasarkan buku modul (bukan terjemahan resmi). Baca teks resmi Bahasa Indonesia pada halaman buku di bawah.
  - Jelaskan jalan ke kamar, tempat dan jam fasilitas, serta pintu darurat dan jalur evakuasi saat kebakaran/bencana. Biasanya check-in jam 14.00 atau 15.00, check-out jam 10.00 atau 11.00 (berbeda tiap penginapan).

## Peternakan — `data/latih-ssw/livestock.json`
Sumber: `data/ssw/livestock/`. Pelatih: 渡辺[わたなべ]さん (牧場主). Puncak hari 20: ujian praktik pengamatan dan satu hari kandang.


### Hari 1: Kenalan dengan peternakan sapi perah
- Sumber: bab1.json §1 "Peternakan Sapi Perah"
- Kegiatan: Tur kandang.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Nilai rata-rata volume yang dihasilkan sapi perah yang pernah melahirkan selama 1 tahun di dalam negeri Jepang semakin meningkat. Tahun 2014 adalah 8.316 kg, meningkat sangat tinggi dibandingkan dengan 10 tahun sebelumnya yaitu…
  - 2~3 bulan sebelum rencana kelahiran berikutnya, hentikan pemerahan susu, agar nutrisi dapat mengalir ke badan induk sapi dan janin sapi.
  - Peternakan Sapi Perah (Sapi Perah) Sebagian besar sapi perah di Jepang adalah varietas Holstein (berasal dari negara Belanda), dengan rata-rata volume susu lebih dari 8.000 kg per tahun. Sapi perah yang pernah melahirkan disebut…

### Hari 2: Sapi pedaging
- Sumber: bab1.json §2 "Produksi Daging Sapi (Sapi Pedaging)"
- Kegiatan: Kenali ciri usaha.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Produksi Daging Sapi (Sapi Pedaging)
  - Sapi pedaging yang banyak volume produksi di Jepang ada tiga varietas: Sapi hitam Jepang
  - (wagyu), sapi perah kastrasi (Holstein), dan sapi blasteran antara Wagyu dengan Holstein (F1). Masa penggemukan masing-masing varietas akan berbeda.

### Hari 3: Babi
- Sumber: bab1.json §3 "Peternakan Babi"
- Kegiatan: Kenali ciri usaha.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Pada saat perpindahan orang, pakan ternak, maupun material bagunan perlu dipatuhi sistem pencegahan dengan ketat. Ada beragam penyakit yang ditemukan pada peternakan babi, dan dilakukan vaksinasi yang efektif sebagai pencegahan.…
  - Pada babi bakaln pun nafsu makan akan menurun, dan akan mempengaruhi kinerja penambahan bobot. Saat peningkatan suhu ekstrim, maka kadang terjadi kematian akibat serangan panas. Sebaliknya, karena pada musim dingin baik suhu…
  - Babi adalah binatang yang dikembangkan untuk meningkatkan kemampuan menghasilkan daging, setelah manusia terbiasa memelihara babi hutan. Varietas babi paling utama yang diberi pakan di Jepang adalah Landracer, Large Yorkshire,…

### Hari 4: Ayam
- Sumber: bab1.json §4 "Peternakan Ayam"
- Kegiatan: Petelur vs pedaging.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Menegaskan higienitas preventif. Pertama-tama, harus mencegah masuknya patogen ke area pengelolaan pemeliharaan, kemudian harus melakukan perbaikan lingkungan yang baik di area pemeliharaan. Patuh pada standar pengelolaan…
  - Untuk memelihara ayam dalam jumlah banyak dengan memperbesar kandang ayam, maka pengelolaan kesehatan ayam, pengaturan lingkungan di dalam kandang ayam, dan juga pengelolaan higienitas seperti pembuangan kotoran dan pembersihan…
  - Mengecek informasi terbaru mengenai karantina ternak adalah penting, terutama pastikan untuk mengecek informasi mengenai flu burung yang sangat patogenik yang diinformasikan oleh Dinas Peternakan dan Kesehatan Hewan, dan…
  - Ditegaskan mengenai sanitasi preventif. Pertama-tama harus mencegah masuknya patogen ke area pengelolaan pemeliharaan, kemudian harus memperbaiki lingkungan yang tidak baik dari area pemeliharaan. Patuh pada standar pengelolaan…

### Hari 5: Kuda dan lebah
- Sumber: bab1.json §5 "Kuda Tipe Ringan dan Peternakan Lebah"
- Kegiatan: Kenali ciri usaha.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Sejak musim semi hingga musim panas merupakan fase mekarnya banyak bunga, dan lebah akan mencari makan dan berkembang biak. Begitu satu kelompok menjadi besar tertentu, maka dimulailah kehidupan lebah pejantan untuk berkembang…
  - Fase dimana harus mengumpukan madu (menyimpan madu di sarang) yang cukup sebelum musim dingin. Dari bunga yang baunya dibenci manusia pun, lebah akan mengumpulkan madunya dengan sekuat tenaga. Lebah bertahan akan dingin dengan…
  - Terdapat 5 varietas kuda tipe ringan, yaitu varietas Thoroughbred, varietas Thorough, varietas Arab, varietas Anglo Arab, dan varietas Arab-Related, namun sebagian besar kuda tipe ringan yang diproduksi di Jepang adalah varietas…

### Hari 6: Sanitasi dan keselamatan lahan
- Sumber: bab3.json §1 "Pengelolaan Sanitasi dan Keselamatan Lahan Ternak"
- Kegiatan: Disinfeksi sepatu; ganti baju.
- Kosakata: ストレス = stres (pada ternak); ブツ（ぶつ） = Residu: Berbagai kondensasi besar-kecil yang terkandung…; 分娩間隔（ぶんべんかんかく） = Calving interval: jarak antara hari melahirkan sapi yang…; 哺育（ほいく） = Perawatan: Periode pemberian pakan cair sejak setelah…; メガファーム = Megafarm: Peternakan industrial yang sangat besar.; 可消化養分総量（かしょうかようぶんそうりょう） = TDN: Total Digestible Nutrient: Total nutrisi yang dicerna…; ウェットフィーディング = Wet Feeding: Metode pemberian pakan dengan kondisi telah…; 餌付け（えづけ） = Pemberian pakan awal: pemberian pakan pertama pada anak…; 人工乳（じんこうにゅう） = Susu pengganti (milk replacer) untuk anak babi pada masa…; SPF豚（エスピーエフぶた） = Babi yang Specific Pathogen Free: babi yang tidak memiliki…
- Aturan / poin dari materi:
  - Diperlukan pengelolaan area lahan ternak sebagai area pengelolaan sanitasi, untuk mencegah masuknya patogen. Pada area lahan ternak terdapat 2 area, yakni area ternak (kandang, area bermain) dan area pengelolaan (tangki pakan…
  - (1) Jangan sampai pengunjung peternakan seenaknya masuk ke kandang, dan pada saat demikian maka perlu untuk memberitahukan kepada pemilik peternakan.
  - Bila menggunakan cairan disinfektan, maka harus mematuhi “cara pemakaian dan dosis”, “cairan disinfektan harus dipersiapkan pada saat akan digunakan”, “harus menyimpan cairan disinfektan
  - Saat menangani bahan bakar (minyak bumi, bensin, dan sebagainya), berhati-hatilah akan kebakaran dengan memastikan untuk periksa bahwa di sekitar tidak ada api. Terutama perlu perhatikan api rokok, dan pemantik api. Pastikan…

### Hari 7: Sapi perah: ternak dan pakan
- Sumber: bab2.json §1 "Sapi Perah"
- Kegiatan: Beri pakan yang tepat.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Sekitar 60 hari sebelum melahirkan, pemerahan susu dihentikan, dan masuk pada masa kering.
  - Metode pemberian pakan kasar dan pakan konsentrat sendiri-sendiri disebut dengan separate feeding, memberikan bersamaan dengan sebelumnya mencampurkannya dengan alat pencampur
  - Volume konsumsi pakan konsentrat akan meningkat seiring dengan meningkatnya volume laktasi, namun pada separate feeding pikirkan rasio (balance/keseimbangan) pakan kasar dengan pakan konsentrat, dimana harus hati-hati agar volume…
  - (1) Mutu susu sapi diperiksa dengan susu perahan sapi sebelum dikirimkan (campuran susu dari banyak sapi).

### Hari 8: Sapi perah: kerja harian
- Sumber: bab3.json §2 "Pekerjaan Harian Sapi Perah"
- Kegiatan: 3D pemerahan berurutan.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Pagi sebelum memberi pakan ternak, bersihkan wadah pakan agar bersih.
  - Harus dijaga agar lalat kandang dan lalat rumah tidak berkembang biak di kandang sapi.
  - Lakukan inspeksi, pembersihan, dan sterilisasi alat pemerah susu sebelum melakukan pemerahan susu.
  - Pra pemerahan dilakukan untuk “menemukan zat padat dalam susu”, “membuang perah susu sapi yang tinggi kemungkinan kontaminasi bakteri yang masuk ke dalam ambing saat pemerahan sebelumnya”, dan untuk “membuang perah dipping…

### Hari 9: Sapi pedaging: pakan
- Sumber: bab2.json §2 "Sapi Pedaging"
- Kegiatan: Takar pakan.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Saat membantu kelahiran, harus hati-hati agar tidak terjadi luka saluran lahir atau infeksi bakteri pada induk sapi.
  - Diberikan kolostrum pada 2~3 hari setelah dilahirkan. Karena pada kolostrum terkandung immunoglobulin yang memiliki retensi terhadap penularan sakit pada pedet, maka pastikan untuk meminumkannya.
  - (Bahan Kering, kg / Hari) Volume Peningkatan Bobot Saat Dikirim Pakan Konsentrat Fase Awal: Umur 10-18 Bulan Fase Akhir: Umur 18-27 Bulan Pada akhir masa penggemukan, volume konsumsi pakan ternak menjadi tidak konstan, dan kadang…
  - Penyakit saluran kencing yang banyak terjadi pada penggemukan sapi kastrasi adalah urolithiasis. Pada fase awal, diketahui terdapat kristal batu yang halus berwarna putih keabu- abuan pada bagian kelamin. Untuk penyakit yang…

### Hari 10: Sapi pedaging: kerja harian
- Sumber: bab3.json §3 "Pekerjaan Harian Sapi Pedaging"
- Kegiatan: Amati kondisi.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Pada dasarnya sama dengan “Pengelolaan Fasilitas” pada III. 1. 2 . Silakan rujuk bagian itu.
  - Untuk kasus berikut ini, dicurigai adanya penyakit organ pencernaan, penyakit demam, dan penyakit gigi.
  - Tidak datang mendekat ke wadah pakan

### Hari 11: Babi: pakan
- Sumber: bab2.json §3 "Babi"
- Kegiatan: Takar pakan.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Susu afkir adalah pakan ternak bubuk untuk anak babi, yang banyak diformulasikan dengan susu bubuk skim. Dibagi lagi menjadi susu afkir untuk pembagian umpan, susu afkir A, susu afkir B, dan sebagainya, dan dilakukan pemberian…
  - Pada manajemen peternakan babi, biaya pembelian pakan ternak adalah mahal, menempati 60%~70% biaya produksi. Dengan demikian, diharapkan biaya pakan ternak murah dengan mempergunakan juga material pakan ternak yang dapat…
  - Dilakukan pencegahan masuknya patogen yang menempel pada manusia, tikus, burung liar, kendaraan, pakan ternak, air, peralatan, dan sebagainya. Dalam kaitannya dengan disinfeksi, untuk mengeblok jalur penularan, harus membunuh…
  - Harus dilakukan penguatan daya imun atau daya tahan babi sehat yang belum tertular patogen karena telah dilakukan vaksinasi dan sebagainya. Dilakukan vaksinasi secara terencana yang mematuhi program vaksinasi sesuai dengan…

### Hari 12: Babi: kerja harian
- Sumber: bab3.json §4 "Pekerjaan Harian Babi"
- Kegiatan: Bersihkan kandang.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Anak babi akan digemukkan setelah dikebiri, untuk mencegah tertularnya bau pejantan pada daging bagi. Kastrasi dilakukan sejak beberapa hari setelah dilahirkan hingga sebelum disapih, namun kebanyakan dilakukan sampai dengan 1…
  - Sebelum memasukkan babi ke dalam kandang untuk melahirkan, maka sebelumnya dilakukan pembersihan kandang, disinfektan, dan pengeringan. Babi mudah melahirkan, dan jarang mengalami sulit melahirkan. Kemudian, apabila anak babi…
  - Anak babi tidak kuat dingin, sementara babi bakalan dewasa dan babi indukan tidak kuat panas. Lingkungan pemeliharaan babi bakalan dan babi indukan yang tepat adalah sekitar 20°C. Babi indukan dan anak babi dengan kisaran suhu…
  - Sedapat mungkin pakan ternak disimpan di tempat yang teduh dan sejuk, dan hindari lingkungan dengan suhu dan kelembaban tinggi. Terutama karena susu afkir sering gagal, maka segera habiskan. Jangan berikan pakan ternak yang sudah…

### Hari 13: Ayam petelur
- Sumber: bab2.json §4 "Ayam Petelur"
- Kegiatan: Kumpulkan telur.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Pada tipe pemeliharaan kandang, kebanyakan adalah wadah air bentuk parit, atau wadah air kecil yang disebut dengan nipple drinker. Pada tipe pemeliharaan umbaran, selain yang disebutkan sebelumnya, ada juga wadah air bentuk bel…
  - Alfalfa meal sering dimanfaatkan karena mengandung berbagai jenis vitamin dan xanthophyll sebagai pakan hijau. Sayuran hijau, rumput, tumbuhan liar dan sebagainya pun adalah bahan dasar pakan ternak yang dekat di sekitar. Karena…
  - Karena ayam memprioritaskan asupan energi dari nutrisinya, maka volume asupan pakan ditentukan oleh volume asupan energi. Dengan demikian, nutrisi selain itu harus mengandung volume yang amat cukup pada kisaran volume asupan…
  - Inkubator sebelum digunakan maka dibersihkan, dicuci, didisinfeksi, dan diperiksa alat pengatur suhu dan kelembabannya. Telur yang telah dibuahi dilakukan disinfeksi dengan invert soap, disinfektan fenolik, dan sebagainya.

### Hari 14: Ayam pedaging
- Sumber: bab2.json §5 "Ayam Pedaging"
- Kegiatan: Atur suhu dan pakan.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Kotak Pemberian Pakan untuk Memberi Umpan Drinker Tambahan 2 Pakan Ayam Pedaging (Volume Nutrisi yang Dibutuhkan pada Fase Pertumbuhan dan Tingkat Konsentrasi Pakan Campuran serta Volume Pemberian) Terhadap broiler diseragamkan…
  - Untuk pemeliharaan tipe umbaran, baik alat pemeliharaan bentuk payung maupun penghangat permukaan lantai dikelilingkan dalam bentuk lingkaran terpusat pada bagian pemanas dengan chick guard, untuk sebelumnya diberikan kehangatan.…
  - Sembari melihat kondisi anak ayam, dilakukan penurunan suhu pemeliharaan. Suhu perlahan diturunkan sedikit demi sedikit agar pada umur 7 hari menjadi 29 derajat Celsius. Disesuaikan agar menjadi kisaran suhu dimana anak ayam akan…
  - （１）Pembersihan Setelah Pengiriman dan Sebelum Memasukkan Anak Ayam Metode umum pada broiler adalah all in all out, yakni memasukkan hanya anak ayam yang hari menetasnya sama pada kandang ayam secara bersamaan (all in), dipelihara…

### Hari 15: Ayam: kerja harian
- Sumber: bab3.json §5 "Pekerjaan Harian Peternakan Ayam"
- Kegiatan: Cek ayam sakit.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Anak ayam baru menetas badannya kecil dan suhu badannya rendah, juga kekuatan untuk beradaptasi dengan suhu lingkungannya masih lemah, sehingga harus diberi suplai suhu. Baik format kandang ayam (kandang ayam terbuka atau kandang…
  - Selama masa pelihara anak ayam, sering terlihat aktivitas patuk ekor pada anak ayam. Selama masih kecil, terluka hanya di sekitar ekor saja, namun sebelum melahirkan pertama, maka akan banyak mematuk hingga perut, dan dapat saja…
  - Karena akan menjadi index yang sangat baik untuk cukup memahami pertumbuhan anak ayam petelur dan kemampuan bertelur ke depannya, maka pastikan untuk melakukan pengukuran bobot secara acak (random) setiap selang 1~2 minggu.…
  - Tangki pakan ternak atau gudang penyimpanan dibersihkan sebelum memasukkan pakan ternak, mobil pengangkut pakan ternak harus didisinfeksi dengan baik di pintu masuk lahan ternak. Pakan ternak harus diperiksa penampakan, warna,…

### Hari 16: Kuda dan lebah: pakan
- Sumber: bab2.json §6 "Kuda Tipe Ringan dan Peternakan Lebah"
- Kegiatan: Rawat sesuai materi.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Ditanamkan pada bagian tengah kiri leher, sebelum mendapatkan pendaftaran silsilah.
  - Di Jepang, pencairan air tyran diakui sebagai obat pencegah penyakit busuk, namun koloni yang sudah muncul penyakit busuk harus dibuang dengan dibakar.
  - Varietas Thoroughbred adalah binatang dengan kewaspadaan yang kuat. Kadang berlari dan mengamuk karena terkejut dengan gerakan tiba-tiba dari orang yang menanganinya. Saat bersentuhan dengan kuda, penting untuk mendekati dari…

### Hari 17: Kuda dan lebah: kerja
- Sumber: bab3.json §6 "Pekerjaan Harian Kuda dan Lebah"
- Kegiatan: Urutan kerja.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Keempat kaki mudah bengkak akibat munculnya infeksi bakteri dari luka, dan kadang merupakan kendala dalam latihan. Amati dengan baik pada sebelum dan sesudah merumput ataupun latihan, dan penting untuk segera dirawat bila…
  - Panas normal adalah 37,5 ~ 38,4 derajat Celsius. Apabila melebihi 38,5 derajat Celsius, maka dianggap demam.
  - Dengan semakin berlatih, karena kuku kuda cepat susut, maka dipasangkan tapal kuda untuk menjaga kuku kuda.

### Hari 18: Poin pengamatan ujian praktik
- Sumber: bab3.json §7 "Poin Pengamatan Ujian Praktik"
- Kegiatan: Latihan mengamati ternak.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - １．Pengecekan pakaian saat masuk ke kandang (topi, sarung tangan, pakaian kerja, handuk, sepatu panjang). ２．Meminta orang dari luar yang datang ke lahan ternak untuk memakai boots cover dari plastik ３．Hal yang harus diperika…
  - Poin Pengamatan Pekerjaan Pengelolaan dan Peternakan (Untuk Ujian Praktek) Dalam pekerjaan di lahan ternak setiap hari, sembari bekerja dengan diajari oleh pengelola, penting untuk mengetahui metode kerja yang benar dan melakukan…
  - Cara mendekati, menarik, dan mengikat sapi

### Hari 19: Ulangan kandang
- Sumber: bab3.json (seluruh bab: Pekerjaan Pengelolaan Ternak Setiap Hari)
- Kegiatan: Satu pagi di tiga kandang.
- Kosakata: 育雛（いくすう） = pemeliharaan anak ayam yang baru menetas; 食い込み（くいこみ） = Makan umpan: Kondisi makan banyak atau makan sedikit.; 餌ならし（えならし） = Merapikan umpan: Merapikan material pakan ternak yang tidak…; 保温（ほおん） = Suplai suhu: Menjaga suhu di dalam ruang pemeliharaan anak…; グリット = Grit: kerikil kecil yang menggiling butiran di perut ayam.; 実用鶏（じつようけい） = Ayam komersial: varietas dengan hasil telur dan daging…; ペックオーダー = Ayam yang berkelompok akan mematuk ayam lain dengan…; 過密飼育（かみつしいく） = Menampung ayam dengan jumlah yang lebih banyak daripada…; 給餌（きゅうじ） = Memberi pakan ternak pada ternak; 選び食い（えらびぐい） = Ternak hanya makan yang disukainya saja dari dalam pakan…
- Aturan / poin dari materi:
  - Jangan lakukan overmilking (machine stripping) untuk memerah habis susu sapi. Karena akan menyebabkan luka pada ujung ambing atau saluran ambing. Jangan memerah terlalu keras.
  - Pemasangan Teat Cup Metode Pemerahan Susu yang Benar Hentikan Machine Stripping (Contoh Buruk) Jangan sampai ada kekosongan (vacuum), tunggu sebentar agar susu sapi turun secara alami dan lepaskan keempat teat cup bersamaan.
  - Sebelum melahirkan pedet, adalah penting untuk mempersiapkan kandang perawatan yang bersih dan kering yang telah diberikan pakan tabur dengan cukup.
  - Gejala penyakit babi muncul dalam berbagai bentuk. Bila disadari ada gejala penyakit, segera laporkan ke dokter hewan peternakan babi dan patuhi keputusannya.

### Hari 20: Puncak: ujian dan satu hari penuh
- Sumber: bab3.json §7 "Poin Pengamatan Ujian Praktik"; bab2.json (seluruh bab: Pengetahuan Dasar mengenai Ternak dan Pakan Ternak)
- Kegiatan: Pengamatan berwaktu, pakan, lapor.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Sapi menyokong bobot beratnya dengan 4 kaki, untuk itu maka membentuk kuku yang normal adalah wajib pada pengelolaan kesehatan sapi bakalan, dan untuk itu perlu melakukan pemotongan kuku secara berkala.
  - Sama dengan sapi hitam Jepang di halaman sebelumnya (halaman 49). Pemberian kolostrum merupakan langkah pertama pemeliharaan sapi yang sehat.
  - Sama dengan sapi hitam Jepang, program pemberian pakan pada fase perawatan dilakukan dengan proses yang sama. Dengan kata lain, setelah diberikan kolostrum dengan cukup, maka diberikan susu pengganti, susu afkir, kemudian rumput…
  - Karena saat mengganti dari kolostrum ke susu pengganti pedet akan mudah terjangkit diare, maka jangan ganti ke volume utuh sekaligus, melainkan adalah penting untuk melakukan pencampuran kolostrum pada susu pengganti dan…

## Perikanan — `data/latih-ssw/fishery.json`
Sumber: `data/ssw/fishery/`. Pelatih: 加藤[かとう]さん (漁労長). Puncak hari 20: satu trip melaut.


### Hari 1: Perikanan Jepang dan jenis ikan
- Sumber: bab1.json §1 "Perikanan Dunia dan Jepang, Jenis Ikan"
- Kegiatan: Tur pelabuhan; kenali ikan.
- Kosakata: 魚（さかな） = ikan; 漁業（ぎょぎょう） = perikanan; 漁獲（ぎょかく） = hasil tangkapan, penangkapan ikan; 操業（そうぎょう） = operasi penangkapan, bekerja (kapal/pabrik); 漁具（ぎょぐ） = alat tangkap; 行う（おこなう） = melakukan, melaksanakan; 使用（しよう） = pemakaian, penggunaan; 海（うみ） = laut; 設置（せっち） = pemasangan, penempatan; 一般的（いっぱんてき） = umum
- Aturan / poin dari materi:
  - Jumlah gabungan produksi perikanan dan budidaya dunia terus meningkat. Produksi perikanan dan budidaya dunia berjumlah 218.470.000 ton (tahun 2021), di mana jumlah produksi perikanan dengan kapal ikan cenderung mendatar sejak…
  - (Gambar 1) Cina Indonesia India Jepang Gambar 1: Jumlah produksi perikanan & budidaya (Berdasarkan negara) (Sumber: Dibuat berdasarkan Laporan Buku Putih Perikanan tah un 2021)
  - Industri perikanan telah berkembang sebagai industri yang memasok makanan laut sebagai protein hewani secara luas kepada masyarakat, dan telah membentuk budaya makanannya tersendiri. Selain itu, industri perikanan yang mengambil…

### Hari 2: Kapal dan awak
- Sumber: bab1.json §2 "Kapal dan Awak Kapal"
- Kegiatan: Kenali bagian kapal dan jabatan.
- Kosakata: 船（ふね） = kapal, perahu; 取り（とり） = mengambil (bentuk sambung dari 取る); 作業（さぎょう） = pekerjaan, kerja; 方（かた） = cara, arah, pihak; 機械（きかい） = mesin; 漁船（ぎょせん） = kapal ikan; 漁獲物（ぎょかくぶつ） = hasil tangkapan; 甲板（こうはん） = geladak; 他（ほか） = lain, selain itu; 色（いろ） = warna
- Aturan / poin dari materi:
  - La m p u Bri dg e Lampu tian g C er ob ong Ti an g B ur ita n H al ua n Lampu B uritan K e mu di Ba lin g-b al ing Ru an g me si n P en yim p anan P en do ro ng ikan さLげam pu kiri Lampu buritan さSisげi ki ri Keりmu di k an an Ke mu…
  - Gyorocho/Sendo (Kepala Bertanggung jawab untuk seluruh operasi. Terkadang Kapten Kapal) juga bisa merangkap sebagai fishing master.
  - Sencho/Kapten Orang yang bertanggung jawab untuk mengoperasikan kapal. Kikancho (Kepala Teknisi) Penanggung jawab mesin, pendingin, dll. Kokaishi (Navigator) Membantu kapten dan bekerja pada pengoperasian kapal. Kikanshi…

### Hari 3: Pakaian dan alat pelindung
- Sumber: bab2.json §1 "Pakaian dan Alat Pelindung"
- Kegiatan: Pakai jaket pelampung.
- Kosakata: 巻き（まき） = menggulung (bentuk sambung); 入れ（いれ） = memasukkan (bentuk sambung); 主な（おもな） = utama; 目（め） = mata, mata jaring; 出し（だし） = mengeluarkan (bentuk sambung); 海中（かいちゅう） = di dalam laut; 形状（けいじょう） = bentuk; 構造（こうぞう） = struktur; 上（うえ） = atas; 時に（ときに） = kadang-kadang, pada saat
- Aturan / poin dari materi:
  - Memakai pakaian kerja lengan panjang yang pas dengan ukuran tubuh. Saat beroperasi atau di geladak, masukkan bagian bawah jaket kedalam celana, pasang kancing pada lengan baju dengan baik untuk mencegah terlilit atau tertarik…
  - Selama beroperasi atau bekerja, gunakan topi pelindung untuk melindungi kepala dari benda yang terjatuh, atau terbentur pada balok kapal dan mesin kapal. Topi pelindung harus dikenakan lurus, dan tali dagu harus diikat dengan…
  - sabuk Gantung di Rompi leher 2. Mengenakan Jaket Penyelamat - Selama operasi dan di dek, jaket penyelamat atau jaket pelampung dikenakan. Saat mengenakan jaket pelampung, pastikan untuk mengencangkan resleting dan talinya dengan…
  - Gambar 3, Mengenakan jaket penyelamat ① - Saat bekerja, jika mengenakan jas hujan atau perlengkapan cuaca dingin lainnya di atas pakaian kerja, harus mengenakan jaket pelampung di atasnya. Meskipun tipe tiup ringan dan tipis,…

### Hari 4: Sikap di kapal dan rambu
- Sumber: bab2.json §2 "Sikap di Kapal dan Rambu Keselamatan"
- Kegiatan: Baca rambu.
- Kosakata: 呼ばれる（よばれる） = disebut; 場所（ばしょ） = tempat; 海水（かいすい） = air laut; 必要（ひつよう） = perlu, diperlukan; 決める（きめる） = menentukan; 網糸（あみいと） = benang jaring; 表す（あらわす） = menyatakan, mewakili; 舷側（げんそく） = sisi lambung kapal; 道具（どうぐ） = alat; 整理（せいり） = merapikan
- Aturan / poin dari materi:
  - Pastikan peralatan penangkap ikan dan alat lainnya yang ada di kapal disimpan di tempat
  - Pastikan menutup hatch (pintu lubang di geladak kapal) agar tidak terbuka, dan tidak naik
  - Ada berbagai rambu keselamatan untuk mencegah kecelakaan. Secara umum, ada rambu larangan, rambu instruksi, rambu peringatan, rambu umum, rambu panduan dan sebagainya. Selain itu juga, ada yang langsung ditampilkan di pipa dan…
  - Dilarang masuk Dilarang Wajib memakai pelindung kepala menyalakan api Wajib memakai Hati-hati Hati-hati kepala penutup telinga melangkah terbentur Gambar 6, Contoh rambu larangan, instruksi, dan peringatan Air tawar Air minum…

### Hari 5: Cegah jatuh ke laut
- Sumber: bab2.json §3 "Pencegahan Kecelakaan dan Jatuh ke Laut"
- Kegiatan: Latihan orang jatuh.
- Kosakata: 綱（つな） = tali tambang; 結び（むすび） = simpul, ikatan; 付ける（つける） = memasang, menempelkan; 使う（つかう） = menggunakan; 投げ（なげ） = melempar (bentuk sambung); 入れる（いれる） = memasukkan; 多く（おおく） = banyak, sebagian besar; 水（みず） = air; 吊り（つり） = menggantung; 時（とき） = waktu, saat
- Aturan / poin dari materi:
  - Untuk memastikan keselamatan dan mencegah kecelakaan dalam pekerjaan di industri perikanan, senantiasa perlu asumsikan kecelakaan dapat terjadi akibat tindakan sendiri dan memastikan keselamatan. Selain itu, seorang ahli pun…
  - Jangan memasukkan kaki atau badan Anda ke dalam lingkaran gulungan tali.
  - penangkapan dan alat penangkapan ikan, karena ada resiko terjatuh ke laut. Jangan bekerja dengan membelakangi bagian terbuka kapal.
  - Jika tidak perlu, jangan mendekati tali dan wire yang sedang beroperasi, bekerja sambil

### Hari 6: Kompas, peta laut, arus
- Sumber: bab1.json §3 "Kompas, Peta Laut, Navigasi, Arus"
- Kegiatan: Baca arah.
- Kosakata: 場合（ばあい） = kasus, keadaan; 示す（しめす） = menunjukkan; 漁場（ぎょじょう） = daerah penangkapan ikan; 海面（かいめん） = permukaan laut; 水深（すいしん） = kedalaman air; 呼ぶ（よぶ） = memanggil, menyebut; 海底（かいてい） = dasar laut; 海流（かいりゅう） = arus laut; 用いる（もちいる） = menggunakan; 沿って（そって） = menyusuri, sepanjang
- Aturan / poin dari materi:
  - Diagram di bawah menunjukkan penyimpangannya adalah 10 derajat ke barat. Saat menggunakan kompas magnetik untuk mengukur arah gunung atau mercusuar di darat, perlu untuk mengoreksinya ke arah yang benar sebelum menggunakannya.
  - Pada Umumnya, kapal harus tetap
  - arah kiri, kapal harus melaju lurus ke depan untuk menghindarinya. Namun, berhati-hatilah untuk memastikan kapal lawan menghindarinya dengan benar.

### Hari 7: Istilah dan bahan jaring
- Sumber: bab1.json §4 "Istilah Perikanan dan Bahan Jaring"
- Kegiatan: Cocokkan istilah.
- Kosakata: 網（あみ） = jaring; 網地（あみじ） = bahan jaring, kain jaring; 長さ（ながさ） = panjang; 方法（ほうほう） = cara, metode; 糸（いと） = benang, senar; 多い（おおい） = banyak; 込む（こむ） = masuk ke dalam, ramai; 端（はし） = ujung, tepi; 時間（じかん） = waktu, jam; 約（やく） = kira-kira
- Aturan / poin dari materi:
  - Membuang minyak, tanah, plastik, sampah, dan alat tangkap ikan yang tidak dipakai lagi di laut menyebabkan pencemaran laut. Untuk mencegah pencemaran, undang-undang menetapkan bahwa barang-barang tersebut tidak boleh dibuang ke…
  - Saat menyambung searah sambungan point seperti pada Gambar 13 sebelah kanan, mengikat dalam simpul mati dan pada bagian awal dan akhir gunakan metode simpul pukat harimau ganda. Pada kondisi tersebut, karena dua buah benang di…
  - Ketika jumlah plankton (khususnya fitoplankton) meningkat dalam air dan warna air berubah menjadi merah atau coklat, itu disebut Aka shio. Bertambahnya jumlah plankton menggunakan banyak oksigen di dalam air. Ikan dan kerang mati…

### Hari 8: Tali dan simpul
- Sumber: bab1.json §5 "Tali dan Simpul"
- Kegiatan: 3D ikat simpul.
- Kosakata: 付け（つけ） = memasang, menempelkan (bentuk sambung); 後（あと） = belakang, setelah; 行われる（おこなわれる） = dilakukan; 掛かる（かかる） = tersangkut, terkena (mata kail/jaring); 使い（つかい） = memakai (bentuk sambung); 本の（ほんの） = hanya, sekadar; 処理（しょり） = penanganan, pengolahan; 繋ぐ（つなぐ） = menyambung, mengikat; 繋ぎ（つなぎ） = menyambung (bentuk sambung); 異なる（ことなる） = berbeda
- Aturan / poin dari materi:
  - Saat menerima tali yang dilemparkan dari perahu di dermaga, harus bergegas dan melakukan tindakan (tugas) berikutnya sebelum dapat menambatkan perahu. Selain itu, dibutuhkan tenaga yang besar untuk menarik tali tersebut. Begitu…
  - Simpul berbentuk dasar dan sederhana. Sekali dikencangkan, talinya sulit dilepas. ① ② ③
  - Ini digunakan untuk menghubungkan dua tali dengan ketebalan yang sama. Ini adalah metode simpul penting yang sering digunakan. Yang atas adalah Hitoe tsunagi (Bunga geti tunggal/Single sheet bend), dan yang bawah adalah Futae…

### Hari 9: Kail, mesin, alat ukur
- Sumber: bab1.json §6 "Kail, Mesin Tangkap, Alat Ukur"
- Kegiatan: Kenali alat.
- Kosakata: 幹縄（みきなわ） = tali induk (longline); 釣り（つり） = memancing; 枝縄（えだなわ） = tali cabang (longline); 揚げ（あげ） = mengangkat naik (bentuk sambung); 刺し（さし） = menusuk, menyangkut (bentuk sambung); 釣針（つりばり） = kail; 魚群（ぎょぐん） = gerombolan ikan; 箱網（はこあみ） = jaring kotak (bagian jaring tetap); 集魚灯（しゅうぎょとう） = lampu pemikat ikan; 揚げる（あげる） = mengangkat naik (jaring/hasil tangkapan)
- Aturan / poin dari materi:
  - Chimoto (Mata) . Di Jepang banyak mata kail pancing dibuat dan Ken (Pedang) Hara (Perut) digunakan sesuai dengan jenis dan ukuran ikan.
  - Harisaki (Ujung Futokor (Gap) Gambar 22 menunjukkan struktur dasar mata kail pancing) Se (Pungung) Kaeshi pancing dan nama setiap bagiannya. (Mata kail) Do (Panjang) Koshimage Sakimage (Bengkokan) (Bengkokan Ujung) Haba (Lebar)r)…
  - Benang tipis yang diikat pada mata kail pancing disebut Harris (senar pancing). Ini memainkan peran menghubungkan mata kail pancing dengan tali utama atau dengan tali utama melalui tali cabang. Jika target adalah ikan dengan gigi…

### Hari 10: Pukat cincin
- Sumber: bab3.json §1 "Gambaran, Ikan Sasaran, Kapal"; bab3.json §2 "Mesin, Alat, Anjungan"; bab3.json §3 "Metode dan Prosedur Operasi"
- Kegiatan: Urutan operasi.
- Kosakata: 類（るい） = jenis, golongan; 揚網（ようもう） = penarikan jaring; 上げ（あげ） = menaikkan (bentuk sambung); 日本（にほん） = Jepang; 集魚（しゅうぎょ） = pemikatan ikan; 受け（うけ） = menerima (bentuk sambung); 揚網機（ようもうき） = mesin penarik jaring; 付く（つく） = menempel, terpasang; 利用（りよう） = penggunaan, pemanfaatan; 船上（せんじょう） = di atas kapal
- Aturan / poin dari materi:
  - Setelah jaring pukat cincin dilempar, perahu pengintai menerima salah satu ujung jaring yang menjadi umpan untuk menangkap ikan. Nakhoda perahu jaring memeriksa keadaan jaring yang tenggelam sambil memeriksa pembacaan pengukur…
  - Perikanan pukat Cincin, adalah cara penangkapan menggunakan satu atau dua buah kapal jaring untuk mengurung sekumpulan ikan yang telah ditemukan melalui teknik perikanan menggunakan jaring berbentuk obi (ikat pinggang), kaki…
  - Perikanan pukat cincin dioperasikan untuk ikan apung berkapasitas besar di perairan sekitar Jepang.Target utama jenis ikannya adalah ikan teri, sarden, jack mackerel/selar (Aji ), mackerel / kembung (Saba) , bonito / cakalang…

### Hari 11: Jaring insang
- Sumber: bab4.json §1 "Jenis Jaring Insang dan Bahan Jaring"; bab4.json §2 "Pelampung, Pemberat, Tali, Teknik Rajut"
- Kegiatan: Rakit pelampung dan pemberat.
- Kosakata: 最も（もっとも） = paling; 網目（あみめ） = mata jaring; 長い（ながい） = panjang; 結節（けっせつ） = simpul; 力（ちから） = tenaga, kekuatan; 挟む（はさむ） = menjepit, mengapit; 合わせ（あわせ） = menggabungkan (bentuk sambung); 種類（しゅるい） = jenis; 大きな（おおきな） = besar; 立て（たて） = menegakkan (bentuk sambung)
- Aturan / poin dari materi:
  - (3) Benang jaring harus memiliki kekuatan putus ( breaking strength) yang cukup untuk menahan gaya renang ikan (4) Benang jaring memiliki sifat merenggang yang cukup untuk menahan ikan di dalam mata jaring.
  - Pada jaring insang, tali pelampung dan tali pemberat pada dasarnya berbeda, dan tali pemberat 3- 10% lebih panjang dari tali pelampung. Oleh karena itu, rasio penggantungan di sisi tali pelampung dan sisi tali pemberat pun…
  - Ada dua fungsi penangkapan jaring insang, yaitu “Penangkapan menusuk” dimana benang jaring mengencang dan mengimpit tubuh ikan yang telah masuk ke dalam mata jaring. Kemudian "Penangkapan menjerat", di mana duri atau sirip…

### Hari 12: Pukat hela dasar
- Sumber: bab5.json §1 "Bagian Jaring dan Metode Otter Trawl"; bab5.json §2 "Dua Kapal, Dogol, Pencegahan Bahaya"
- Kegiatan: Kenali bagian jaring.
- Kosakata: 良い（よい） = baik; 滑り（すべり） = meluncur, licin; 一方（いっぽう） = di sisi lain, satu sisi; 曳く（ひく） = menarik, menghela; 順に（じゅんに） = berurutan; 強い（つよい） = kuat; 太（ふと） = tebal, besar; 張る（はる） = merentangkan, menegangkan; 小さい（ちいさい） = kecil; 自船（じせん） = kapal sendiri
- Aturan / poin dari materi:
  - Di dalam perahu penangkap ikan pukat dasar terasa sempit dan bergoyang, dan karena ada penarik kawat dan mesin derek yang beroperasi, para kru harus sangat berhati-hati saat bekerja di tempat- tempat sebagai berikut.
  - Jaring pada umumnya, terdiri dari Kantong jaring Sayap Jaring untuk mengumpulkan T T a a li l i K k e e p p al a a l a Kantong jaring hewan di bagian depan mulut jaring, Badan Jaring, dan Kantong Jaring untuk S S e e l l o a n n…
  - Gambar 22 Bagian-bagian utama jaring pukat dasar

### Hari 13: Jaring tetap
- Sumber: bab6.json §1 "Ciri, Unsur, dan Bagian Jaring"; bab6.json §2 "Struktur dan Pengangkatan Jaring"; bab6.json §3 "Pengolahan Tangkapan dan Bahaya"
- Kegiatan: Angkat jaring.
- Kosakata: 定置網（ていちあみ） = jaring tetap (set net); 吊下（つりさげ） = menggantung ke bawah; 回転（かいてん） = putaran; 側（がわ） = sisi; 出す（だす） = mengeluarkan; 繋げる（つなげる） = menyambungkan; 入る（はいる） = masuk; 同時に（どうじに） = pada saat yang sama; 持する（じする） = mempertahankan; 潮流（ちょうりゅう） = arus pasang surut
- Aturan / poin dari materi:
  - Jaring ikan adalah salah satu alat tangkap yang paling banyak digunakan di perikanan pesisir Jepang. Penangkapan ikan dengan jaring tetap dapat menangkap berbagai macam spesies ikan, yang ditangkap hidup-hidup. Hasil tangkapan…
  - Otoshi Ami (Jaring Trap Net ) yang paling berkembang dan paling banyak digunakan di Jepang pada dasarnya terdiri dari empat elemen berikut.
  - Kaki Ami (Jaring Penaju) : Jaring tunggal yang memanjang dari jaring pengurung ke pantai dan memiliki fungsi untuk mengubah jalur migrasi kumpulan ikan dengan rangsangan yang diberikan kaki jaring dan mengarahkan ikan menuju…

### Hari 14: Bubu
- Sumber: bab7.json §1 "Bubu dan Klasifikasinya"; bab7.json §2 "Bubu Kepiting"; bab7.json §3 "Bubu Udang"
- Kegiatan: Pasang umpan dan bubu.
- Kosakata: 大きさ（おおきさ） = ukuran; 結ぶ（むすぶ） = mengikat, menyimpul; 返し（かえし） = bagian balik (anti-balik ikan); 形（かたち） = bentuk; 主に（おもに） = terutama; 物（もの） = benda; 中（ちゅう） = dalam, tengah; 作る（つくる） = membuat; 落とし（おとし） = menjatuhkan (bentuk sambung); 日本海（にほんかい） = Laut Jepang
- Aturan / poin dari materi:
  - 9) Jika tangkapan keramba pertama kurang bagus, nelayan mencari tempat untuk melempar keramba (fishing ground), menemukan tempat yang bagus untuk melemparnya, dan kemudian menarik keramba kedua yang telah dilemparkan sebelumnya.
  - 11) Satu keramba diangkat, dan jika tangkapannya bagus, keramba itu dibuang begitu saja. Dalam kasus seperti itu, dibutuhkan waktu 4 hingga 5 jam untuk mengangkat dan melempar keramba. Dalam kasus seperti ini, waktu per pelayaran…
  - (3) Harga kepiting salju merah ditentukan oleh ukurannya, sehingga hasil tangkapan disortir di atas kapal menjadi besar, sedang, dan kecil sesuai dengan lebar cangkangnya. Berdasarkan ukuran cangkangnya, dikelompokkan sebagai…
  - (5) Perikanan perangkap untuk kepiting salju merah tidak boleh dilakukan dengan tujuan menangkap jenis kepiting lain (seperti kepiting salju) sejak awal.

### Hari 15: Jaring batang
- Sumber: bab8.json §1 "Metode, Alat, dan Kapal"; bab8.json §2 "Operasi dan Ikan Sasaran"
- Kegiatan: Urutan operasi.
- Kosakata: 取付け（とりつけ） = pemasangan; 巻上げる（まきあげる） = menggulung naik; 引揚げ（ひきあげ） = penarikan naik; 環（かん） = cincin (pukat cincin); 漁労機（ぎょろうき） = mesin penangkapan; 沿岸（えんがん） = pantai; 日本近海（にほんきんかい） = perairan sekitar Jepang; 航海（こうかい） = pelayaran; 役割（やくわり） = peran; 複数（ふくすう） = beberapa
- Aturan / poin dari materi:
  - Lampu penarik ikan berfungsi untuk menarik dan mengarahkan ikan sasaran. Bola lampu pijar telah lama digunakan sebagai sumber cahaya. Lampu halogen dan logam halida juga telah digunakan, tetapi sumber cahaya LED menjadi semakin…
  - Tiang lampu harus memiliki fungsi yang memudahkan lampu pemikat ikan (benda yang memancarkan cahaya) agar efektif menarik ikan sasaran di sekitar kapal dan mengarahkannya ke jaring yang telah disiapkan. Cahaya dari lampu pemikat…
  - Pada metode penangkapan ikan dengan jaring galah, seperti yang ditunjukkan pada Gambar 39, lampu pancing dinyalakan pada malam hari untuk menarik ikan sauri di sekitar sisi perahu. Jaring yang digunakan untuk menangkap ikan…

### Hari 16: Joran cakalang
- Sumber: bab9.json §1 "Tempat, Ikan, dan Alat"; bab9.json §2 "Metode Operasi dan Penanganan"
- Kegiatan: 3D memancing cakalang.
- Kosakata: 自動（じどう） = otomatis; 高さ（たかさ） = ketinggian; 冷凍機（れいとうき） = mesin pendingin; 向かう（むかう） = menuju; 針（はり） = kail, jarum; 船員（せんいん） = pelaut, awak kapal; 動き（うごき） = gerakan; 岸壁（がんぺき） = dermaga; 竿（さお） = joran, galah; 図る（はかる） = berupaya, merencanakan
- Aturan / poin dari materi:
  - Tempat penangkapan ikan cakalang adalah perairan pesisir Jepang, laut lepas Samudra Pasifik, dan wilayah tropis negara kepulauan.
  - Jenis sasaran utama dalam penangkapan cakalang pancing loneline adalah cakalang, tuna putih tuna sirip kuning, dan tuna mata besar. Selain ikan-ikan tersebut, juga ditangkap ikan lemadang, tuna peluru, tuna sōda (sōdagatsuo) yang…
  - （1）Tongkat pancing, mesin pancing otomatis Batang bambu juga digunakan sebagai tongkat pancing, tetapi material fiberglass merupakan yang paling umum. Panjangnya 2,5m hingga 4,5m, dan bervariasi tergantung pada posisi memancing…

### Hari 17: Pancing cumi
- Sumber: bab10.json §1 "Target dan Teknik"; bab10.json §2 "Prosedur dan Pengemasan"
- Kegiatan: Tangkap dan kemas.
- Kosakata: 流れ（ながれ） = arus, aliran; 同じ（おなじ） = sama; 撚り（より） = pilinan, untaian; 情報（じょうほう） = informasi; 収納（しゅうのう） = penyimpanan; 調整（ちょうせい） = penyesuaian; 魚群探知機（ぎょぐんたんちき） = pencari ikan (fish finder); 浅い（あさい） = dangkal; 水温（すいおん） = suhu air; 他船（たせん） = kapal lain
- Aturan / poin dari materi:
  - 1. Kapal berangkat dengan membawa kotak dan es. Sebelum matahari terbenam menentukan lokasi pengoperasian dengan merujuk suhu air, angin, arus pasang surut, informasi dari detector kawanan ikan dan lokasi kapal lainnya.
  - 3. Nyalakan fish lamp sebelum/sesudah matahari terbenam. Jumlah lampu disesuaikan kondisi penangkapan. Biasanya, saat pertama lampu dinyalakan, paling banyak fish lamp dinyalakan. Jika cumi-cumi berada di posisi kedalaman yang…
  - Jenis cumi-cumi yang dapat ditangkap di perairan sekitar Jepang terutama, Japanese common squid (Surume Ika), Calamary (Yari Ika), Swordtip Squid (Kensaki Ika), Neon Flying Squid (Aka Ika).

### Hari 18: Longline tuna
- Sumber: bab11.json §1 "Gambaran, Ikan, Umpan, Alat"; bab11.json §2 "Mesin, Penyimpanan Tali, Menunggu"; bab11.json §3 "Penarikan Tali dan Penanganan Ikan"
- Kegiatan: Tarik tali dan tangani ikan.
- Kosakata: 巻く（まく） = menggulung, melilit; 延縄（はえなわ） = longline (rawai); 次に（つぎに） = selanjutnya; 置く（おく） = menaruh, meletakkan; 投げる（なげる） = melempar; 魚種（ぎょしゅ） = jenis ikan; 直径（ちょっけい） = diameter; 少ない（すくない） = sedikit; 急速（きゅうそく） = cepat; 最後（さいご） = terakhir
- Aturan / poin dari materi:
  - Bola Pelampung Penangkapan Rawai Ikan Tuna terdiri dari tali utama Tali pelampung (Mikinawa), tali cabang Tali (Edanawa), bola pelampung utama (aba), tali pelampung (ukinawa). Seperti Gambar 11, Tali sejumlah tali cabang yang…
  - Kuromaguro (Tuna sirip biru utara): disebut juga Honmaguro, shibi. Ikan muda disebut Yokowa, Meji.
  - Mebachi (Tuna mata besar): Ikan muda disebut juga Daruma.

### Hari 19: Longline dasar
- Sumber: bab12.json §1 "Gambaran dan Konfigurasi Alat"; bab12.json §2 "Metode Operasi"
- Kegiatan: Urutan operasi.
- Kosakata: 留める（とどめる） = menahan, mengikat; 掛け（かけ） = menggantung, memasang (bentuk sambung); 様々（さまざま） = bermacam-macam; 小さな（ちいさな） = kecil; 最初（さいしょ） = pertama, awal; 主体（しゅたい） = bagian utama; 縄機（なわき） = mesin tali (longline); 広く（ひろく） = secara luas; 流れる（ながれる） = mengalir; 細い（ほそい） = tipis, ramping
- Aturan / poin dari materi:
  - Sebelum memulai pekerjaan melempar tali pancing, lakukan persiapan dengan cara
  - Penangkapan ikan dengan longline merupakan salah satu metode penangkapan ikan yang banyak dilakukan di perairan pesisir negara kita, dan jenis ikan yang ditangkap pun sangat beragam, mulai dari ikan pelagis hingga ikan dasar…
  - Konfigurasi alat tangkap longline dasar dan longline dasar vertikal serupa. Alat ini terdiri dari tali utama yang direntangkan horizontal sepanjang dasar laut, dengan pelampung dan pemberat untuk mengatur tali utama pada…

### Hari 20: Puncak: satu trip
- Sumber: bab2.json (seluruh bab: Keselamatan Kerja Kapal); bab11.json §3 "Penarikan Tali dan Penanganan Ikan"; bab6.json §3 "Pengolahan Tangkapan dan Bahaya"
- Kegiatan: Berangkat, operasi, simpan ikan, bongkar.
- Kosakata: 下（した） = bawah; 締める（しめる） = mengencangkan; 乗組員（のりくみいん） = awak kapal; 重要（じゅうよう） = penting; 水中（すいちゅう） = di dalam air; 防ぐ（ふせぐ） = mencegah; 安全（あんぜん） = keselamatan; 組み（くみ） = menyusun, kelompok; 防止（ぼうし） = pencegahan; 例（れい） = contoh
- Aturan / poin dari materi:
  - Selama operasi dan ketika bekerja dalam cuaca buruk, jas hujan dan sepatu bot harus dikenakan. Saat mengenakan sepatu bot, disarankan agar solnya terbuat dari bahan anti selip atau memiliki struktur yang mencegah tergelincir.
  - Dilarang minum Dilarang menyalakan api Dilarang masuk Gambar 13 Simbol ⑥
  - Jangan berada di bawah jaring penangkap ikan yang terangkat dan derek, crane yang
  - Untuk ikan yang tidak Anda ketahui, tanyakan awak kapal di sekitar Anda sebelum menanganinya.

## Kehutanan — `data/latih-ssw/forestry.json`
Sumber: `data/ssw/forestry/`. Pelatih: 吉田[よしだ]さん (林業指導員). Puncak hari 20: ujian praktik 3 tugas chainsaw.

**Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber.**


### Hari 1: Gambaran ujian dan syarat
- Sumber: bab1.json §1 "Syarat & penyelenggara"
- Kegiatan: Dikenalkan pekerjaan dan ujian.
- Kosakata: 林業（りんぎょう） = kehutanan; 技能測定試験（ぎのうそくていしけん） = ujian pengukuran keterampilan; 特別教育（とくべつきょういく） = pendidikan khusus (chainsaw); 在留資格（ざいりゅうしかく） = status tinggal; 学科試験（がっかしけん） = ujian tulis; 実技試験（じつぎしけん） = ujian praktik; 真偽法（しんぎほう） = metode benar-salah (○×); 合格基準（ごうかくきじゅん） = kriteria lulus; 林業技能測定試験（りんぎょうぎのうそくていしけん） = ujian pengukuran keterampilan kehutanan; 伐木等特別教育（ばつぼくとうとくべつきょういく） = pelatihan khusus penebangan pohon dll.
- Aturan / poin dari materi:
  - Wajib sudah mengikuti pendidikan khusus penebangan dengan chainsaw (チェーンソーによる伐木等特別教育) atau kursus yang memenuhi syaratnya.
  - Ujian resmi 林業技能測定試験 (林業分野特定技能1号評価試験); penyelenggara: 一般社団法人 林業技能向上センター; bahasa ujian: Jepang (kanji berfurigana).
  - Peserta: berumur ≥ 18 tahun pada hari ujian dan memiliki status tinggal (在留資格) (ujian dalam negeri).

### Hari 2: Format dan kriteria lulus
- Sumber: bab1.json §2 "Format & kriteria lulus"
- Kegiatan: Kuis syarat.
- Kosakata: 技能検定（ぎのうけんてい） = uji kompetensi keterampilan; 実技（じつぎ） = ujian praktik; 学科（がっか） = ujian teori
- Aturan / poin dari materi:
  - Bentuk: benar-salah (○×) 30 soal; cakupan: pengetahuan umum kehutanan, keselamatan & kesehatan kerja, kemampuan bahasa Jepang yang dibutuhkan; tingkat setara 林業職種 技能検定 3 級.
  - Waktu: panduan ujian 2026 menulis 30 menit, sedangkan contoh soal (Jul 2025) menulis 60 menit — periksa panduan terbaru saat mendaftar.
  - Ujian kerja dengan chainsaw (setara 技能検定 3 級). Syarat lulus: tiap tugas ≥ 40% DAN total ≥ 60%.

### Hari 3: APD yang dibawa
- Sumber: bab3.json §1 "APD yang dibawa peserta"
- Kegiatan: Pakai APD satu per satu.
- Kosakata: 保護帽（ほごぼう） = helm pengaman; 保護網（ほごあみ） = visor / pelindung wajah; イヤマフ（いやまふ） = earmuff; 防護衣（ぼうごい） = pakaian/celana pelindung chainsaw; 脚絆（きゃはん） = gaiter; 安全靴（あんぜんぐつ） = sepatu pengaman; 地下足袋（じかたび） = sepatu tabi (tidak boleh); 軍手（ぐんて） = sarung tangan katun; 失格（しっかく） = diskualifikasi; スロットルロックアウト（すろっとるろっくあうと） = throttle lockout
- Aturan / poin dari materi:
  - Sarung tangan tebal anti-getar/dingin, tidak sobek; 軍手 tidak boleh (kecuali merakit).
  - Sepatu pengaman: JIS T8125-3/ISO/EN/ASTM Level 1+; atau sepatu berujung baja (JIS T8101) + gaiter JIS T8125-5 class 1+. Sepatu tabi (地下足袋) tidak boleh.
  - Chainsaw bergagang panjang (ロングハンドル, mesin bensin) — listrik atau top-handle tidak boleh. ≥ 40 cc harus memenuhi standar chainsaw (Notifikasi MHLW 1977 no.85). Bensin diisi penuh.

### Hari 4: Periksa kelayakan APD
- Sumber: bab3.json §1 "APD yang dibawa peserta"
- Kegiatan: Temukan APD yang rusak.
- Kosakata: チェーンキャッチャー（ちぇーんきゃっちゃー） = chain catcher; クラッチカバー（くらっちかばー） = penutup kopling; ガイドバーカバー（がいどばーかばー） = penutup bar; ロングハンドル = gagang panjang; 地下（ちか） = bawah tanah; 足（あし） = kaki; 袋（ふくろ） = kantong
- Aturan / poin dari materi:
  - Helm (保護帽): sesuai standar benda jatuh/terbang (Notifikasi MHLW 1975 no.66), tak retak, tak lapuk/berubah warna, tali dagu terpasang. Umur pakai: FRP 5 tahun, ABS/PC/PE 3 tahun.
  - Pelindung wajah (visor) atau kacamata; earmuff atau sumbat telinga; baju lengan panjang berpergelangan rapat (lengan pendek boleh bila ada arm cover — tidak ada kulit terbuka).
  - Pelindung kaki/celana (防護衣): JIS T8125-2 (2022) class 1 ke atas atau ISO/EN/ASTM/AS-NZS class 1+; kain tanpa sobekan, tanpa tambalan.

### Hari 5: Hal yang mendiskualifikasi
- Sumber: bab3.json §2 "Syarat diskualifikasi"
- Kegiatan: Tebak pelanggaran.
- Kosakata: フロントハンドガード = pelindung tangan depan
- Aturan / poin dari materi:
  - Satu saja APD/alat tak memenuhi standar → tidak boleh ujian = gagal praktik.
  - Helm retak (berapa pun) = tidak boleh; visor sobek ≥ 1 cm; sumbat/earmuff retak ≥ 1 cm.
  - Chainsaw: rem rantai harus bekerja (rantai tak berputar saat rem aktif); フロントハンドガード retak = tidak boleh; スロットルロックアウト retak ≥ 1 cm / tidak berfungsi; チェーンキャッチャー cacat; クラッチカバー retak tidak boleh.
  - Bar: retak berapa pun, bengkok ≥ 5 mm, aus hingga drive link terlihat, atau gompal = tidak boleh. Rantai: gigi atas terpanjang ≤ 3 mm (terlalu aus) tidak boleh.

### Hari 6: Aturan umum keselamatan ujian
- Sumber: bab2.json §2 "Aturan umum selama ujian"
- Kegiatan: Urut aturan.
- Kosakata: ガイドライン = pedoman
- Aturan / poin dari materi:
  - Saat menyalakan mesin, rem rantai harus aktif; letakkan chainsaw di tanah — dilarang 股掛け / 落とし掛け (start di paha / dijatuhkan).
  - Rem rantai diaktifkan/dilepas dengan kedua tangan memegang (kecuali bar di dalam kayu). Mesin hidup: jangan berpindah ≥ 2 langkah tanpa rem; jangan menyentuh rantai; jangan memasang/melepas penutup.
  - Membawa chainsaw: pasang ガイドバーカバー menutupi seluruh rantai. Penutup dibuka setelah isyarat mulai, dipasang sebelum isyarat selesai.
  - Ponsel / alat komunikasi dilarang. Pekerjaan mengikuti pedoman MHLW 「チェーンソーによる伐木等作業の安全に関するガイドライン」.

### Hari 7: Bibit dan penanaman
- Sumber: bab4.json §1 "Bibit, penjalaran, tanam, perawatan"
- Kegiatan: 3D tanam bibit.
- Kosakata: 造林（ぞうりん） = penanaman hutan; 苗（なえ） = bibit; 裸苗（はだかなえ） = bibit akar telanjang; コンテナ苗（こんてななえ） = bibit kontainer; つる切り（つるきり） = pemotongan liana; 地拵え（じごしらえ） = persiapan lahan tanam; 筋刈り（すじがり） = pembabatan strip; 全刈り（ぜんがり） = pembabatan total; 坪刈り（つぼがり） = pembabatan per lubang tanam; 下刈り（したがり） = pembabatan rumput/semak
- Aturan / poin dari materi:
  - つる切り (pemotongan liana) efektif mencegah patah/bengkoknya batang pohon tanaman; efek besar sekitar Juni–Juli.
  - Pembersihan lahan strip (筋刈り地拵え) mengurangi jumlah tenaga (人工数) dibanding 全刈り. (soal contoh: pernyataan sebaliknya = SALAH)
  - Penanaman segitiga sama sisi (正三角形植え) efektif di daerah bersalju untuk mencegah tumbang bersama akibat salju (冠雪害).

### Hari 8: Perawatan tanaman muda
- Sumber: bab4.json §1 "Bibit, penjalaran, tanam, perawatan"
- Kegiatan: Potong liana.
- Kosakata: 除伐（じょばつ） = penjarangan awal (pembuangan spesies lain); 枝打ち（えだうち） = pemangkasan cabang; 植え穴（うえあな） = lubang tanam; 等高線（とうこうせん） = garis kontur; 冠雪害（かんせつがい） = kerusakan akibat salju; 人工数（にんくすう） = jumlah tenaga kerja (orang-hari); 正三角形植え（せいさんかっけいうえ） = penanaman pola segitiga sama sisi
- Aturan / poin dari materi:
  - Tanah untuk lubang tanam di lereng: runtuhkan dari sisi atas lereng lalu masukkan.
  - 下刈り (pembabatan rumput): metode 全刈り, 筋刈り, 坪刈り; arah kerja umumnya menyusuri garis kontur (soal contoh: pernyataan arah 'dari kanan ke kiri' = BENAR).
  - Pohon kecil/semak besar saat 下刈り tidak diproses dengan sabit (pernyataan sebaliknya salah).

### Hari 9: Persiapan lahan
- Sumber: bab4.json §1 "Bibit, penjalaran, tanam, perawatan"
- Kegiatan: Pilih metode sesuai materi.
- Kosakata: 造林（ぞうりん） = penanaman hutan; 苗（なえ） = bibit; 裸苗（はだかなえ） = bibit akar telanjang; コンテナ苗（こんてななえ） = bibit kontainer; つる切り（つるきり） = pemotongan liana; 地拵え（じごしらえ） = persiapan lahan tanam; 筋刈り（すじがり） = pembabatan strip; 全刈り（ぜんがり） = pembabatan total; 坪刈り（つぼがり） = pembabatan per lubang tanam; 下刈り（したがり） = pembabatan rumput/semak
- Aturan / poin dari materi:
  - 除伐 (penjarangan awal) tidak hanya membuang spesies selain target (pernyataan itu SALAH).
  - 枝打ち (pemangkasan cabang) memakai gergaji tangan memungkinkan posisi potong yang akurat.
  - Bibit telanjang (裸苗) tidak lebih singkat masa persemaiannya dibanding bibit kontainer; kondisi bibit baik tidak cukup hanya dari akar dan pucuk (keduanya pernyataan SALAH di soal contoh).

### Hari 10: Sebelum menebang
- Sumber: bab5.json §1 "Penebangan & chainsaw"
- Kegiatan: Cek arah rebah dan angin.
- Kosakata: 伐倒（ばっとう） = penebangan; 退避場所（たいひばしょ） = tempat berlindung; 枝払い（えだはらい） = memangkas cabang pohon rebah; 玉切り（たまきり） = memotong batang jadi bagian; 木寄せ（きよせ） = menarik/mengumpulkan kayu; とび = kait kayu (pike); 刈払機（かりばらいき） = sabit mesin (brush cutter); 労働災害（ろうどうさいがい） = kecelakaan kerja; 連絡責任者（れんらくせきにんしゃ） = penanggung jawab komunikasi; 熱中症（ねっちゅうしょう） = heat stroke (sengatan panas)
- Aturan / poin dari materi:
  - Sebelum menebang (伐倒前): pastikan arah rebah, arah angin, dan tidak ada orang di arah rebah. Singkirkan semak, ranting, bambu kecil (ササ) yang berbahaya.
  - Soal contoh: 'menarik kayu dengan tenaga manusia tidak boleh memakai とび' = SALAH; 'melilitkan tangan di gagang とび agar kuat' = BENAR (menurut kunci resmi; tetap ikuti aturan keselamatan tempat kerja).
  - Tentukan 退避場所 (tempat berlindung) & jalurnya; singkirkan rintangan di jalur itu lebih dulu.

### Hari 11: Tempat berlindung
- Sumber: bab5.json §1 "Penebangan & chainsaw"
- Kegiatan: Tentukan jalur mundur.
- Kosakata: 整理（せいり） = pemilahan (5S: memilah yang perlu dan tidak); 整頓（せいとん） = penataan (5S: menata agar mudah diambil); 清掃（せいそう） = pembersihan (5S: membersihkan); 清潔（せいけつ） = kebersihan (5S: menjaga kebersihan); ササ（ささ） = rumpun bambu pendek (sasa); 転動（てんどう） = menggelinding; 肩掛式刈払機（かたかけしきかりはらいき） = mesin pemangkas bahu; 退避（たいひ） = evakuasi; 場所（ばしょ） = tempat; 労働（ろうどう） = kerja; tenaga kerja
- Aturan / poin dari materi:
  - 枝払い (memangkas cabang) dengan chainsaw: gunakan bagian bawah chainsaw sebagai tumpuan (tuas); mudah bila pangkal cabang berada antara lutut dan pinggang; dekatkan chainsaw ke badan agar punggung tidak tegang.
  - 玉切り (memotong batang) dilakukan di sisi atas lereng dari batang; waspadai batang menggelinding (転動).
  - Posisi dasar chainsaw: pegang gagang depan & belakang dengan ibu jari melingkar (grip penuh).

### Hari 12: Pangkas cabang
- Sumber: bab5.json §1 "Penebangan & chainsaw"
- Kegiatan: Posisi tumpuan.
- Kosakata: 災害（さいがい） = bencana; 連絡（れんらく） = komunikasi; menghubungi; 責任者（せきにんしゃ） = penanggung jawab (PIC); atasan; 肩（かた） = bahu; 掛（かけ） = menggantung (unsur kata); 式（しき） = persamaan; rumus
- Aturan / poin dari materi:
  - Spesifikasi chainsaw diatur dalam peraturan UU Keselamatan & Kesehatan Kerja.
  - Sabit mesin bahu (肩掛式刈払機) umumnya bukan tipe gagang loop (pernyataan loop = SALAH).

### Hari 13: Potong batang
- Sumber: bab5.json §1 "Penebangan & chainsaw"
- Kegiatan: Urutan aman.
- Kosakata: 伐倒（ばっとう） = penebangan; 退避場所（たいひばしょ） = tempat berlindung; 枝払い（えだはらい） = memangkas cabang pohon rebah; 玉切り（たまきり） = memotong batang jadi bagian; 木寄せ（きよせ） = menarik/mengumpulkan kayu; とび = kait kayu (pike); 刈払機（かりばらいき） = sabit mesin (brush cutter); 労働災害（ろうどうさいがい） = kecelakaan kerja; 連絡責任者（れんらくせきにんしゃ） = penanggung jawab komunikasi; 熱中症（ねっちゅうしょう） = heat stroke (sengatan panas)
- Aturan / poin dari materi:
  - Sebelum menebang (伐倒前): pastikan arah rebah, arah angin, dan tidak ada orang di arah rebah. Singkirkan semak, ranting, bambu kecil (ササ) yang berbahaya.
  - Soal contoh: 'menarik kayu dengan tenaga manusia tidak boleh memakai とび' = SALAH; 'melilitkan tangan di gagang とび agar kuat' = BENAR (menurut kunci resmi; tetap ikuti aturan keselamatan tempat kerja).

### Hari 14: K3, 4S, kelelahan panas
- Sumber: bab5.json §2 "K3 & kecelakaan"
- Kegiatan: Tindakan pertolongan.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - 4S活動 = 整理・整頓・清掃・清潔 (di soal contoh disebut 4S).
  - Pekerja yang menemukan kecelakaan kerja (労働災害) segera melapor ke penanggung jawab komunikasi (連絡責任者) dengan kondisi korban.
  - Kelelahan panas (熱中症): sebagai langkah pertolongan/pencegahan, hindari kerja sendirian.

### Hari 15: Tugas 1: rakit chainsaw
- Sumber: bab2.json §1 "Tiga tugas"
- Kegiatan: 3D rakit berwaktu.
- Kosakata: チェーンソー（ちぇーんそー） = chainsaw; 組み立て（くみたて） = perakitan; 暖機運転（だんきうんてん） = pemanasan mesin; 丸太（まるた） = kayu bulat; 輪切り（わぎり） = potongan melintang kayu; 切り合わせ（きりあわせ） = memotong hingga ujung bertemu; 回し切り（まわしぎり） = memotong dengan memutar bar (dilarang); ソーチェーン（そーちぇーん） = rantai gergaji; ガイドバー（がいどばー） = bar pemandu; チェーンブレーキ（ちぇーんぶれーき） = rem rantai
- Aturan / poin dari materi:
  - Selesai → angkat tangan; penguji memeriksa, bila ada bagian tak sesuai harus disesuaikan. Lewat 3 menit penyesuaian = gagal.
  - Urutan: start mesin → idling → putar rantai (keluarkan oli rantai) → isyarat selesai. Bila rantai kendor setelah pemanasan, boleh dikencangkan lagi sebelum melapor selesai.
  - Pada potongan ke-2: setelah potongan pertama, angkat bar dari kayu lalu potong lagi — dilarang 回し切り (memutar bar); tidak boleh memotong ulang. Tidak boleh memakai penggaris; patahan dengan memelintir bar dianggap gagal.

### Hari 16: Tugas 2: pemanasan mesin
- Sumber: bab2.json §1 "Tiga tugas"
- Kegiatan: Urutan start.
- Kosakata: 股掛け（またがけ） = start chainsaw di paha (dilarang); 落とし掛け（おとしがけ） = start dengan menjatuhkan chainsaw (dilarang); 打切り時間（うちきりじかん） = batas waktu (dihentikan); 標準時間（ひょうじゅんじかん） = waktu standar; 検定委員（けんていいいん） = penguji; 丸太輪切り（まるたわぎり） = memotong gelondong melintang; 標準（ひょうじゅん） = standar; 時間（じかん） = waktu; 検定（けんてい） = ujian sertifikasi; 委員（いいん） = Anggota komite; anggota dewan
- Aturan / poin dari materi:
  - Waktu standar 3 menit, batas 4 menit (penyesuaian setelah pemeriksaan: 3 menit).
  - Merakit body, ソーチェーン (rantai) dan ガイドバー (bar) dari kondisi terlepas. Boleh tangan kosong atau 軍手 (hanya untuk tugas 1).
  - Batas waktu 7 menit (penyesuaian setelah pemeriksaan 3 menit).

### Hari 17: Tugas 3 ujian praktik
- Sumber: bab2.json §1 "Tiga tugas"
- Kegiatan: Latihan sesuai rincian materi.
- Kosakata: チェーンソー（ちぇーんそー） = chainsaw; 組み立て（くみたて） = perakitan; 暖機運転（だんきうんてん） = pemanasan mesin; 丸太（まるた） = kayu bulat; 輪切り（わぎり） = potongan melintang kayu; 切り合わせ（きりあわせ） = memotong hingga ujung bertemu; 回し切り（まわしぎり） = memotong dengan memutar bar (dilarang); ソーチェーン（そーちぇーん） = rantai gergaji; ガイドバー（がいどばー） = bar pemandu; チェーンブレーキ（ちぇーんぶれーき） = rem rantai
- Aturan / poin dari materi:
  - Waktu standar 3 menit, batas 4 menit. Bahan: kayu bulat konifer berdiameter 24 cm, tinggi pemasangan 50 cm.
  - Membuat 2 potongan tebal 5 cm: ke-1 dipotong dari atas ke bawah (tanpa memotong ulang); ke-2 dipotong di tengah di rentang bertanda merah hingga ujungnya bertemu (切り合わせ), selisih 0 cm.

### Hari 18: Ulangan tulis
- Sumber: bab4.json (seluruh bab: Ujian Tulis: Silvikultur (Poin dari Soal Contoh)); bab5.json (seluruh bab: Ujian Tulis: Penebangan, Chainsaw & K3)
- Kegiatan: Tryout singkat.
- Kosakata: 造林（ぞうりん） = penanaman hutan; 苗（なえ） = bibit; 裸苗（はだかなえ） = bibit akar telanjang; コンテナ苗（こんてななえ） = bibit kontainer; つる切り（つるきり） = pemotongan liana; 地拵え（じごしらえ） = persiapan lahan tanam; 筋刈り（すじがり） = pembabatan strip; 全刈り（ぜんがり） = pembabatan total; 坪刈り（つぼがり） = pembabatan per lubang tanam; 下刈り（したがり） = pembabatan rumput/semak
- Aturan / poin dari materi:
  - Sebelum menebang (伐倒前): pastikan arah rebah, arah angin, dan tidak ada orang di arah rebah. Singkirkan semak, ranting, bambu kecil (ササ) yang berbahaya.
  - Soal contoh: 'menarik kayu dengan tenaga manusia tidak boleh memakai とび' = SALAH; 'melilitkan tangan di gagang とび agar kuat' = BENAR (menurut kunci resmi; tetap ikuti aturan keselamatan tempat kerja).

### Hari 19: Simulasi tiga tugas
- Sumber: bab2.json §1 "Tiga tugas"; bab2.json §2 "Aturan umum selama ujian"
- Kegiatan: Berwaktu.
- Kosakata: チェーンソー（ちぇーんそー） = chainsaw; 組み立て（くみたて） = perakitan; 暖機運転（だんきうんてん） = pemanasan mesin; 丸太（まるた） = kayu bulat; 輪切り（わぎり） = potongan melintang kayu; 切り合わせ（きりあわせ） = memotong hingga ujung bertemu; 回し切り（まわしぎり） = memotong dengan memutar bar (dilarang); ソーチェーン（そーちぇーん） = rantai gergaji; ガイドバー（がいどばー） = bar pemandu; チェーンブレーキ（ちぇーんぶれーき） = rem rantai
- Aturan / poin dari materi:
  - Selesai → angkat tangan; penguji memeriksa, bila ada bagian tak sesuai harus disesuaikan. Lewat 3 menit penyesuaian = gagal.
  - Urutan: start mesin → idling → putar rantai (keluarkan oli rantai) → isyarat selesai. Bila rantai kendor setelah pemanasan, boleh dikencangkan lagi sebelum melapor selesai.
  - Pada potongan ke-2: setelah potongan pertama, angkat bar dari kayu lalu potong lagi — dilarang 回し切り (memutar bar); tidak boleh memotong ulang. Tidak boleh memakai penggaris; patahan dengan memelintir bar dianggap gagal.

### Hari 20: Puncak: ujian penuh
- Sumber: bab2.json (seluruh bab: Ujian Praktik: 3 Tugas Chainsaw); bab3.json (seluruh bab: APD, Alat & Syarat Diskualifikasi); bab5.json (seluruh bab: Ujian Tulis: Penebangan, Chainsaw & K3)
- Kegiatan: APD, tiga tugas, tanya jawab.
- Kosakata: チェーンソー（ちぇーんそー） = chainsaw; 組み立て（くみたて） = perakitan; 暖機運転（だんきうんてん） = pemanasan mesin; 丸太（まるた） = kayu bulat; 輪切り（わぎり） = potongan melintang kayu; 切り合わせ（きりあわせ） = memotong hingga ujung bertemu; 回し切り（まわしぎり） = memotong dengan memutar bar (dilarang); ソーチェーン（そーちぇーん） = rantai gergaji; ガイドバー（がいどばー） = bar pemandu; チェーンブレーキ（ちぇーんぶれーき） = rem rantai
- Aturan / poin dari materi:
  - Alat: kunci kombinasi atau kunci busi; ガイドバーカバー.
  - Cedera (obat/tidak), start chainsaw dengan 落とし掛け, alat/peralatan rusak (termasuk rantai lepas), APD sobek baru → diskualifikasi.
  - Tugas 3: rantai berputar saat idling; potongan gagal; waktu habis (4 menit) → gagal. Penguji dapat menghentikan ujian bila perilaku dinilai berbahaya.

## Industri Kayu — `data/latih-ssw/wood-industry.json`
Sumber: `data/ssw/wood-industry/`. Pelatih: 松本[まつもと]さん (工場長). Puncak hari 20: lini dari log sampai precut.


### Hari 1: Hutan dan industri kayu Jepang
- Sumber: bab1.json §1 "Hutan dan Industri Kayu Jepang"
- Kegiatan: Tur pabrik.
- Kosakata: 森林（しんりん） = hutan; 人工林（じんこうりん） = hutan tanam; 多面的機能（ためんてききのう） = fungsi majemuk hutan; 丸太（まるた） = kayu bulat (gelondongan); 国産材（こくさんざい） = kayu dalam negeri; 輸入材（ゆにゅうざい） = kayu impor; 継手（つぎて） = sambungan memanjang (dua batang disambung sepanjang); 仕口（しぐち） = sambungan bersudut (dua batang saling tegak/miring); 木材（もくざい） = kayu; 原木（げんぼく） = kayu gelondongan
- Aturan / poin dari materi:
  - Sekitar 2/3 wilayah Jepang adalah hutan; sekitar 4 dari 10 bagiannya adalah hutan tanam (人工林).
  - Banyak hutan tanam berumur 50 tahun lebih, sudah masuk masa panen sehingga perlu dimanfaatkan.
  - Fungsi hutan selain kayu: mencegah longsor, menyimpan dan membersihkan air, mencegah pemanasan global. Semua ini disebut 多面的機能 (fungsi majemuk).

### Hari 2: Sifat kayu
- Sumber: bab1.json §2 "Dasar-dasar Sifat Kayu"
- Kegiatan: Raba dan bedakan arah serat.
- Kosakata: 木口面（こぐちめん） = penampang lintang (ujung batang); 柾目（まさめ） = serat lurus (penampang radial); 板目（いため） = serat lengkung (penampang tangensial); 年輪（ねんりん） = cincin tahun; 心材（しんざい） = kayu teras; 辺材（へんざい） = kayu gubal; 末口（すえぐち） = ujung atas batang (kecil); 元口（もとくち） = ujung bawah/pangkal batang (besar); 含水率（がんすいりつ） = kadar air; 針葉樹（しんようじゅ） = pohon daun jarum (konifer)
- Aturan / poin dari materi:
  - Tiga penampang: 木口面 (tegak lurus batang, pola lingkaran), 柾目面 (membelah lewat pusat, pola garis sejajar), 板目面 (arah singgung, pola lengkung).
  - 年輪 (cincin tahun): kayu awal (早材, terang) + kayu akhir (晩材, gelap) = 1 cincin per tahun.
  - 心材 = bagian dalam, gelap; 辺材 = bagian luar, terang. Sugi: beda jelas; hinoki: kurang jelas.

### Hari 3: Keselamatan kerja
- Sumber: bab1.json §3 "Keselamatan Kerja"
- Kegiatan: APD dan jarak dari gergaji.
- Kosakata: 労働災害（ろうどうさいがい） = kecelakaan kerja; 保護具（ほごぐ） = alat pelindung diri (APD); 巻き込まれ（まきこまれ） = terlilit; 挟まれ（はさまれ） = terjepit; リスクアセスメント（りすくあせすめんと） = penilaian risiko; フール・プルーフ（ふーるぷるーふ） = fool proof (antisalah manusia); フェール・セーフ（ふぇーるせーふ） = fail safe (aman saat rusak); インターロック（いんたーろっく） = interlock (mesin mati saat penutup dibuka); 4S活動（よんえすかつどう） = kegiatan 4S; ヒヤリ・ハット（ひやりはっと） = kejadian nyaris celaka
- Aturan / poin dari materi:
  - Pakaian pas di lengan dan ujung kaki. Dekat mata gergaji/rol: jangan pakai sarung tangan, celemek, handuk; waspada tali dan pakaian longgar.
  - APD: helm, sepatu pengaman, penutup telinga, topi kerja, masker dan kacamata pelindung bila ada gas/debu. Rambut jangan keluar dari helm/topi.
  - Bahaya yang belum bisa diperbaiki harus diberi tanda; area terlarang dipasang tali.
  - Jangan melepas alat pengaman. Periksa sebelum dipakai dan berkala.

### Hari 4: Papan gergajian
- Sumber: bab2.json §1 "Papan Gergajian (製材品)"
- Kegiatan: Kenali produk.
- Kosakata: 製材品（せいざいひん） = produk papan gergajian; 板類（いたるい） = kelompok papan; 角類（かくるい） = kelompok kayu balok (kasau); 造作用製材（ぞうさくようせいざい） = kayu gergajian untuk interior; 構造用製材（こうぞうようせいざい） = kayu gergajian struktural; 下地用製材（したじようせいざい） = kayu gergajian untuk dasar/lapisan dalam; ヤング係数（やんぐけいすう） = modulus Young (kekakuan lentur); 垂木（たるき） = kasau; 断面（だんめん） = penampang; 製材（せいざい） = penggergajian kayu
- Aturan / poin dari materi:
  - 板類: sisi pendek ujung < 75 mm dan sisi panjang ≥ 4× sisi pendek.
  - 角類: sisi pendek ≥ 75 mm; atau < 75 mm tetapi sisi panjang < 4× sisi pendek.
  - 円柱類: ujung bulat, diameter sama sepanjang batang (hanya untuk struktur).

### Hari 5: Kayu laminasi
- Sumber: bab2.json §2 "Kayu Laminasi (集成材)"
- Kegiatan: Kenali produk.
- Kosakata: 集成材（しゅうせいざい） = kayu laminasi (glulam); ラミナ（らみな） = lamina (papan penyusun glulam); 構造用集成材（こうぞうようしゅうせいざい） = glulam struktural; 造作用集成材（ぞうさくようしゅうせいざい） = glulam interior; 大断面（だいだんめん） = penampang besar; 化粧ばり（けしょうばり） = dilapisi veneer hias; 接着（せっちゃく） = perekatan; 寸法（すんぽう） = ukuran/dimensi; 土台（どだい） = dasar/pondasi (kayu bawah); 強度（きょうど） = kekuatan
- Aturan / poin dari materi:
  - Dibuat dari ラミナ (papan) kering yang direkat → ukuran akurat dan stabil, kekuatan seragam karena cacat dibuang.
  - Ukuran dan bentuk bebas; bisa panjang, besar, bahkan melengkung (lengkung/arch).
  - 構造用集成材: tiang, balok, sloof. Besar penampang: 大断面 (sisi pendek ≥ 15 cm, luas ≥ 300 cm²), 中断面, 小断面. Kecil/menengah untuk rumah; besar untuk gedung olahraga dan bangunan komersial.

### Hari 6: Kayu lapis dan LVL
- Sumber: bab2.json §3 "Kayu Lapis (合板)"; bab2.json §4 "LVL (Kayu Veneer Berlapis)"
- Kegiatan: Bedakan keduanya.
- Kosakata: 合板（ごうはん） = kayu lapis (plywood); 普通合板（ふつうごうはん） = kayu lapis umum; 構造用合板（こうぞうようごうはん） = kayu lapis struktural; 型枠用合板（かたわくようごうはん） = kayu lapis bekisting; さぶろく = ukuran standar 3×6 (910×1820 mm); 寸法安定性（すんぽうあんていせい） = stabilitas dimensi; 特類（とくるい） = kelas rekat khusus (tahan air tinggi); 単板積層材（たんぱんせきそうざい） = LVL (laminated veneer lumber); 単板（たんぱん） = veneer (lembar kayu tipis); 軸材料（じくざいりょう） = bahan batang (tiang/balok)
- Aturan / poin dari materi:
  - Keunggulan: permukaan luas, stabil dimensinya (sedikit memuai/menyusut), kuat sebagai bidang. Dipakai untuk rumah, furnitur, alat musik, interior kereta, bak truk.
  - 普通合板: umum, bahan utama kayu daun lebar (lauan, シナ). Ukuran umum 910×1820 mm = 3×6 (さぶろく).
  - コンクリート型枠用合板: bekisting beton; kuat dan tahan air; ada yang dilapisi agar beton tak menempel.

### Hari 7: Veneer hias dan lantai
- Sumber: bab2.json §5 "Veneer Hias (ツキ板)"; bab2.json §6 "Lantai Kayu (フローリング)"
- Kegiatan: Pilih mutu.
- Kosakata: ツキ板（つきいた） = veneer hias (veneer irisan); 化粧単板（けしょうたんぱん） = veneer dekoratif; 基材（きざい） = bahan dasar (substrat); 不燃板（ふねんばん） = papan tidak mudah terbakar; 不織布（ふしょくふ） = kain nirtenun; 単層フローリング（たんそうふろーりんぐ） = lantai kayu lapis tunggal; 複合フローリング（ふくごうふろーりんぐ） = lantai komposit; モザイクパーケット（もざいくぱーけっと） = parket mozaik; オレフィンシート（おれふぃんしーと） = lembar olefin (lapisan hias); MDF（えむでぃーえふ） = MDF (papan serat kerapatan sedang)
- Aturan / poin dari materi:
  - ツキ板 (化粧単板) = veneer tipis untuk dekorasi permukaan furnitur, pintu, interior. Hampir selalu dipakai dengan ditempel pada bahan lain.
  - Ditempel pada: kayu (lauan, MDF, papan partikel), pelat logam (stabil, bisa tak mudah terbakar, interior lift/kereta), kaca (serat jelas, tembus cahaya), kain nirtenun/kertas Jepang (tidak mudah sobek, fleksibel, cocok permukaan…
  - JAS: 単層フローリング (dasar papan gergajian, lapisan tebal 1) dan 複合フローリング (selain itu).

### Hari 8: Chip dan precut
- Sumber: bab2.json §7 "Chip Kayu (チップ)"; bab2.json §8 "Precut (プレカット)"
- Kegiatan: Cocokkan kegunaan.
- Kosakata: 木材チップ（もくざいちっぷ） = chip kayu; 工場残材（こうじょうざんざい） = sisa kayu dari pabrik; 林地残材（りんちざんざい） = sisa kayu di lahan hutan; バイオマス発電（ばいおますはつでん） = pembangkit listrik biomassa; パルプ（ぱるぷ） = pulp; プレカット（ぷれかっと） = precut (potong sebelum ke lokasi); 木造軸組工法（もくぞうじくぐみこうほう） = metode rangka kayu (tiang-balok); 工期（こうき） = masa pengerjaan proyek; 部材（ぶざい） = komponen/bahan bangunan; チップ = serpihan kayu (chip)
- Aturan / poin dari materi:
  - プレカット: memotong dan membuat 継手・仕口 di pabrik dengan mesin sebelum dibawa ke lokasi bangunan.
  - Kegunaan tergantung bahan: dari kayu bulat/sisa pabrik/sisa hutan → bahan kertas, bahan bakar; dari kayu bongkaran/limbah → bahan bakar boiler, bahan papan kayu.
  - 製紙用: bahan baku pulp. ボード用: bahan papan serat dan papan partikel.

### Hari 9: Proses penggergajian
- Sumber: bab3.json §1 "Proses Penggergajian (製材)"
- Kegiatan: Urutan proses.
- Kosakata: はく皮（はくひ） = pengupasan kulit kayu; 木取り（きどり） = penentuan pola pemotongan kayu; 歩止り（ぶどまり） = rendemen (rasio hasil terhadap bahan); 大割り（おおわり） = penggergajian awal (besar); 耳すり（みみすり） = pemotongan sisi bulat papan; 横切り（よこぎり） = pemotongan melintang (tentukan panjang); 天然乾燥（てんねんかんそう） = pengeringan alami; 人工乾燥（じんこうかんそう） = pengeringan buatan (oven); 桟積み（さんづみ） = penumpukan berganjal untuk pengeringan; 選別（せんべつ） = penyortiran
- Aturan / poin dari materi:
  - はく皮 (pengupasan kulit) dengan バーカ: melindungi mata gergaji dari kulit dan tanah, memudahkan 木取り, dan agar chip bebas kulit.
  - 木取り: memutuskan bagian mana produk apa yang digergaji. Sangat penting karena mengubah 歩止り (rasio volume produk ÷ volume kayu bulat) dan nilai.
  - 製材: 大割り (kayu bulat → 仕掛材 seperti フリッチ), 中割り, 小割り. 耳すり (potong sisi bulat; mesin エジャ) dan 横切り (tentukan panjang; トリマ/クロスカットソー).

### Hari 10: Mesin penggergajian
- Sumber: bab4.json §1 "Mesin Penggergajian"
- Kegiatan: 3D dorong kayu dengan aman.
- Kosakata: バーカ（ばーか） = mesin pengupas kulit kayu; 丸のこ盤（まるのこばん） = mesin gergaji bundar; エジャ（えじゃ） = edger (pemotong tepi); リッパ（りっぱ） = rip saw (gergaji belah membujur); クロスカットソー（くろすかっとそー） = gergaji potong melintang; トリマ（とりま） = trimmer (pemotong ujung); 帯のこ盤（おびのこばん） = mesin gergaji pita; 集じん機（しゅうじんき） = pengumpul debu (dust collector); 縦びき（たてびき） = penggergajian membujur (searah serat); 横びき（よこびき） = penggergajian melintang
- Aturan / poin dari materi:
  - リングバーカ: kayu dikirim rantai; pisau di lengan cincin berputar mengupas.
  - ヘッドバーカ: kayu diputar; pisau putar di ujung lengan ditekan.
  - チェーンバーカ: kayu diputar; rantai/pemotong rantai ditekan.

### Hari 11: Proses laminasi
- Sumber: bab3.json §2 "Proses Kayu Laminasi"
- Kegiatan: Urutan.
- Kosakata: 含水率検査（がんすいりつけんさ） = pemeriksaan kadar air; 等級区分（とうきゅうくぶん） = pemilahan kelas (grading); たて継ぎ（たてつぎ） = sambungan memanjang; 幅はぎ（はばはぎ） = perekatan melebar; 仕組み（しくみ） = penyusunan (kombinasi lamina/veneer); 積層接着（せきそうせっちゃく） = perekatan berlapis (penumpukan + rekat); 異等級構成（いとうきゅうこうせい） = komposisi beda kelas; 接着剤（せっちゃくざい） = perekat; 乾燥（かんそう） = pengeringan; 大事な（だいじな） = penting; berharga; berharga secara emosional
- Aturan / poin dari materi:
  - 含水率検査・予備切削: lamina harus kadar air ≤ 15% (diukur alat microwave); ukuran dirapikan dengan モルダ.
  - 仕組み: susun lamina; sambungan finger yang bersebelahan harus berjarak ≥ 15 cm. 同一等級構成 vs 異等級構成 (kelas modulus tinggi di luar; dipakai untuk balok).
  - 原材料: ラミナ; sekitar separuh glulam Jepang memakai lamina kering impor (terutama Eropa).

### Hari 12: Mesin laminasi
- Sumber: bab4.json §2 "Mesin Kayu Laminasi"
- Kegiatan: Kenali mesin.
- Kosakata: グレーディングマシン（ぐれーでぃんぐましん） = mesin grading (ukur kekuatan); 連続式（れんぞくしき） = tipe kontinu; フィンガカッタ（ふぃんがかった） = pemotong finger; 圧締機（あっていき） = mesin kempa (press); コールドプレス（こーるどぷれす） = cold press (kempa dingin); プレーナ（ぷれーな） = planer (ketam); モルダ（もるだ） = molder (ketam profil 4 sisi); 使い（つかい） = disuruh pergi; pesuruh; 工場（こうじょう） = pabrik; 加工（かこう） = pengolahan; pemrosesan
- Aturan / poin dari materi:
  - 圧締機 (プレス): menekan lamina berperekat. Tipe 中・小断面: コールドプレス suhu ruang (30–60 menit). 大断面: perekat レゾルシノール, cold press atau ねじ締め (clamp) manual untuk lengkung (±12 jam); 高周波プレス (≤ 30 menit). Musim dingin: tempat simpan harus hangat.
  - グレーディングマシン: mengukur modulus Young dengan getaran pukulan atau beban. Tipe: バッチ式, 連続式 (paling umum di pabrik glulam; menyemprot warna sesuai kelas), 打撃振動方式.
  - フィンガカッタ: memotong ujung lamina berbentuk jari; direkat memanjang.

### Hari 13: Proses kayu lapis dan LVL
- Sumber: bab3.json §3 "Proses Kayu Lapis dan LVL"
- Kegiatan: Urutan.
- Kosakata: 蒸煮（じょうしゃ） = perebusan uap (melunakkan kayu); 玉切り（たまぎり） = pemotongan kayu bulat ke panjang tertentu; 生単板（なまたんぱん） = veneer basah (belum kering); 調板（ちょうばん） = penyiapan veneer (sortir, perbaiki, susun); 冷圧（れいあつ） = pengepresan dingin; 熱圧（ねつあつ） = pengepresan panas; 養生（ようじょう） = pematangan (didiamkan agar stabil); フェイス（ふぇいす） = lapisan muka (face); クロスバンド（くろすばんど） = lapisan silang (crossband); 樹皮（じゅひ） = kulit kayu
- Aturan / poin dari materi:
  - 原木の処理: kupas kulit (バーカ), potong sesuai panjang (玉切り), 蒸煮 (rebus uap agar mudah disayat); cek dan buang logam yang menempel.
  - 切削: pakai ロータリーレース; tentukan pusat putar dengan チャージャ; veneer tebal 0,6–5,0 mm; クリッパ membuang cacat dan memotong panjang.
  - 単板の乾燥: dengan ドライヤ sampai kadar air ±10%; suhu naik 160–180 ℃.

### Hari 14: Proses veneer
- Sumber: bab3.json §4 "Proses Veneer Hias"
- Kegiatan: Urutan.
- Kosakata: フリッチ（ふりっち） = blok kayu hasil gergaji (bahan veneer); 煮沸（しゃふつ） = perebusan; スライス（すらいす） = sayatan (slice); 杢目（もくめ） = pola serat khusus (figure); 高周波乾燥（こうしゅうはかんそう） = pengeringan frekuensi tinggi; ブックマッチ（ぶっくまっち） = pola buku (lembar dibalik bergantian); スリップマッチ（すりっぷまっち） = pola searah (slip match); 日本（にほん） = Jepang; 用語（ようご） = istilah; 多い（おおい） = banyak
- Aturan / poin dari materi:
  - Bahan: kayu bagus (diameter besar, serat dan warna bagus) dari dalam dan luar negeri.
  - 製材: dipotong menjadi blok フリッチ sambil memeriksa arah serat dan cacat.
  - 煮沸: rebus フリッチ di air 40–90 ℃ agar lunak; kadar air seragam, getah keluar, warna bagus.

### Hari 15: Mesin lapis, LVL, veneer
- Sumber: bab4.json §3 "Mesin Kayu Lapis, LVL, dan Veneer"
- Kegiatan: Kenali mesin.
- Kosakata: ロータリーレース（ろーたりーれーす） = rotary lathe (mesin kupas veneer); スピンドルレス（すぴんどるれす） = tanpa spindel; スライサ（すらいさ） = slicer (mesin iris veneer hias); ドライヤ（どらいや） = dryer (pengering veneer); グルースプレッダ（ぐるーすぷれっだ） = glue spreader (pengolesan perekat); ダブルサイザ（だぶるさいざ） = double sizer (pemotong dua sisi); サンダ（さんだ） = sander (mesin amplas); 研磨（けんま） = pengamplasan/penggerindaan; 回転（かいてん） = putaran; 両端（りょうたん） = kedua ujung
- Aturan / poin dari materi:
  - ロータリーレース: pisau ditempelkan ke kayu bulat yang berputar → veneer menerus. Di Jepang banyak tipe スピンドルレス (kayu didukung rol, diputar oleh cakram bergigi ガンギ); bisa mengupas kayu berujung kecil (±14 cm).
  - スライサ: seperti ketam raksasa; フリッチ atau pisau bolak-balik → veneer hias. Pisau miring. 縦突き (serat sejajar arah potong; untuk veneer tebal) dan 横突き.
  - ドライヤ: veneer dijepit rol dan dikeringkan udara panas dari boiler.

### Hari 16: Lantai kayu: proses dan mesin
- Sumber: bab3.json §5 "Proses Lantai Kayu"; bab4.json §4 "Mesin Lantai Kayu"
- Kegiatan: Urutan.
- Kosakata: 実加工（さねかこう） = pengerjaan lidah-alur (sane); オス実（おすざね） = lidah (tonjolan); メス実（めすざね） = alur (cekungan); ルータ（るーた） = router (pembuat alur); ロールコータ（ろーるこーた） = roll coater (pelapis cat rol); 紫外線（しがいせん） = sinar ultraviolet (UV); エンドテノーナ（えんどてのーな） = end tenoner (mesin pembuat purus ujung); ほぞ取り盤（ほぞとりばん） = mesin purus; エンドマッチャ（えんどまっちゃ） = end matcher; フローリング = lantai kayu
- Aturan / poin dari materi:
  - 合板の検品・調整: dasar kayu lapis ±9 mm; cek ketebalan dan rekat, sesuaikan dengan サンダ.
  - MDF・単板の接着: MDF ±3 mm lalu veneer atau olefin direkat; tekan dengan ホットプレス. Perekat: poliuretan / epoksi.
  - 寸法裁断: potong dengan gergaji bundar/pita ke ukuran umum 300 × 1800 mm.

### Hari 17: Chip: proses dan mesin
- Sumber: bab3.json §6 "Proses Chip Kayu"; bab4.json §5 "Mesin Chip Kayu"
- Kegiatan: Urutan.
- Kosakata: 切削チップ（せっさくちっぷ） = chip sayatan; 破砕チップ（はさいちっぷ） = chip pecahan (hasil dipukul); 異物（いぶつ） = benda asing; マグネットセパレータ（まぐねっとせぱれーた） = pemisah magnet; サイロ（さいろ） = silo; 野積み（のづみ） = penumpukan terbuka; 自然発火（しぜんはっか） = terbakar sendiri; チッパ（ちっぱ） = chipper (mesin pencacah); ディスクチッパ（でぃすくちっぱ） = disk chipper; ドラムチッパ（どらむちっぱ） = drum chipper
- Aturan / poin dari materi:
  - 保管: サイロ atau 野積み. Waspada panas dan terbakar sendiri akibat mikroba. Sebelum masuk silo: ventilasi dahulu (kekurangan oksigen, jamur, debu).
  - Pada ディスクチッパ: sudut lubang masuk menentukan sudut potong; pisau tetap ベットナイフ (受刃) harus diatur jaraknya dengan チッパナイフ (切刃).
  - 樹皮・異物の除去: chip kertas — kulit dikupas dengan バーカ; chip bahan bakar — biasanya tanpa dikupas. Dari kayu bongkaran: buang batu, beton, logam dulu; paku/baut kecil dibuang setelah jadi chip dengan マグネットセパレータ.

### Hari 18: Precut: proses dan mesin
- Sumber: bab3.json §7 "Proses Precut"; bab4.json §6 "Mesin Precut"
- Kegiatan: Baca gambar potong.
- Kosakata: CAD（きゃど） = CAD (desain berbantuan komputer); CAM（きゃむ） = CAM (manufaktur berbantuan komputer); 検品（けんぴん） = pemeriksaan barang; 梱包（こんぽう） = pengemasan; 乾燥材（かんそうざい） = kayu kering; 横架材（おうかざい） = balok horizontal (土台・梁・桁); 柱材（はしらざい） = bahan tiang; 金物工法（かなものこうほう） = metode sambungan logam; 羽柄材（はがらざい） = bahan pelengkap (kasau, penopang); 間柱（まばしら） = tiang pengisi
- Aturan / poin dari materi:
  - Banyak pabrik memakai sistem CAD/CAM: data desain rumah → otomatis menjadi data pengerjaan komponen → mesin kontrol komputer.
  - 原材料・品質検査: memakai kayu kering atau glulam (agar tak berubah ukuran/terpuntir). Periksa jenis, ukuran, retak, lengkung, kadar air.
  - CAD入力: CAD = bantuan desain komputer; buat data ukuran komponen dan bentuk 継手・仕口.

### Hari 19: Ulangan keselamatan dan proses
- Sumber: bab1.json §3 "Keselamatan Kerja"; bab3.json (seluruh bab: Proses Pembuatan Tiap Produk)
- Kegiatan: KY di lini.
- Kosakata: 熱中症（ねっちゅうしょう） = sengatan panas; 結束（けっそく） = pengikatan; 繊維（せんい） = serat; 製紙（せいし） = pembuatan kertas; 出荷（しゅっか） = pengiriman barang; 前掛け（まえかけ） = celemek; 耳栓（みみせん） = penyumbat telinga; 防護（ぼうご） = pelindung; 安全装置（あんぜんそうち） = alat pengaman; ローラ = rol
- Aturan / poin dari materi:
  - Saat periksa/rawat/bersihkan: matikan listrik, pastikan mesin berhenti total, pasang papan 「点検中」.
  - Bahan bakar/bahan kimia disimpan di wadah yang benar; depan APAR dan hidran tidak boleh ada barang.
  - Meninggalkan mesin: matikan dan pastikan pisau berhenti. Cegah 熱中症 (sengatan panas): istirahat, minum air dan garam. Laporkan ヒヤリ・ハット (nyaris celaka).

### Hari 20: Puncak: satu pesanan precut
- Sumber: bab3.json §7 "Proses Precut"; bab4.json §6 "Mesin Precut"
- Kegiatan: 3D dari bahan sampai kirim.
- Kosakata: 根太（ねだ） = balok lantai; 切欠き（きりかき） = takik/potongan sebagian; 切断（せつだん） = pemotongan; 使う（つかう） = memakai; 機械（きかい） = mesin; 工程（こうてい） = proses, tahapan; 以下（いか） = tidak melebihi; dan ke bawah; 製造（せいぞう） = produksi; 支援（しえん） = dukungan; bantuan; 誤差（ごさ） = galat; selisih
- Aturan / poin dari materi:
  - 部材の加工: CAM = bantuan manufaktur komputer; presisi kurang dari 1 mm.
  - 検品・梱包・出荷: periksa kesesuaian data, kemas per bangunan, muat truk sesuai urutan perakitan.
  - 横架材・柱材加工ライン: lini untuk 土台・梁桁 (横架材) dan 柱・束 (柱材). Kayu bergerak di lini; 6 sisi (atas, bawah, samping, ujung) dikerjakan. Pada poros terpasang チップソー, 角ノミ, ドリル, カッター.
