# Prompt Agen 3: pelatihan SSW 20 hari (4 bidang)

Kamu Agen 3. Bidangmu: construction, food-manufacturing, aviation-gh, agriculture.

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

## Tugas tambahan Agen 3 (kerjakan DULU, agen 4 dan 5 memakainya)
1. Adegan 3D generik di `js/main-latih.js`, didaftarkan lewat `daftarAdegan`: `3d-angkat` (bawa benda ke tempat), `3d-pilah` (pilah ke wadah), `3d-pasang` (pasang bagian berurutan), `3d-kendali` (ekskavator/forklift/polisher: dua tuas), `3d-pesawat` (pandu dan layani pesawat). Isi diatur lewat JSON; perangkat tanpa WebGL jatuh ke `urut`.
2. Perbesar pulau di `tools/dunia-kyoto/pulau.py` dan render ulang: ada lapangan latihan dengan benda khas tiap bidang, titik "Pelatihan 研修" di lapangan itu (koordinatnya di fungsi `pulau()` di `js/dunia.js`).


## Konstruksi — `data/latih-ssw/construction.json`
Sumber: `data/ssw/construction/`. Pelatih: 佐藤[さとう]さん (職長). Puncak hari 20: 3D ekskavator / bulldozer.


### Hari 1: Perkenalan tim dan apel pagi
- Sumber: bab1.json §1 "Kerja Sama Tim dan Sistem Pelaksanaan Konstruksi"; bab1.json §3 "Salam dan Apel Pagi"
- Kegiatan: Dikenalkan mandor dan tim; ucapkan salam; urut susunan apel pagi (朝礼).
- Kosakata: 工事（こうじ） = pekerjaan konstruksi; proyek; 建設現場（けんせつげんば） = lokasi konstruksi; 建設工事（けんせつこうじ） = pekerjaan konstruksi; 施工（せこう） = pelaksanaan konstruksi; 建設（けんせつ） = konstruksi; pembangunan; 作業員（さぎょういん） = pekerja; tenaga kerja lapangan; ボード = papan; panel; 朝礼（ちょうれい） = apel pagi; 建設機械（けんせつきかい） = mesin konstruksi; 職種（しょくしゅ） = jenis pekerjaan; profesi
- Aturan / poin dari materi:
  - Pekerjaan konstruksi dikerjakan bersama banyak jenis pekerjaan; sapaan, laporan dan komunikasi menjaga keselamatan dan mutu.
  - Ikuti arahan mandor atau senior dan tanyakan bila belum paham.
  - Satu proyek melibatkan pemesan, kontraktor utama, dan subkontraktor khusus yang bekerja bertingkat.

### Hari 2: Aturan kerja dan jenjang karier
- Sumber: bab1.json §2 "Sistem Kenaikan Karier Konstruksi (Career Up)"; bab2.json §1 "Undang-Undang Ketenagakerjaan"
- Kegiatan: Aturan jam kerja dan hak pekerja; kartu Career Up; kuis situasi lembur dan cuti.
- Kosakata: 工事現場（こうじげんば） = lokasi proyek; クレーン = crane; kran angkat; 道路（どうろ） = jalan raya; 推進（すいしん） = pendorongan (propulsi); penggerak; 事項（じこう） = hal; butir ketentuan; 器具（きぐ） = perkakas; alat; 倒壊（とうかい） = ambruk; roboh; 崩壊（ほうかい） = runtuh; longsor; 義務付け（ぎむづけ） = diwajibkan; フルハーネス = full harness (sabuk pengaman seluruh tubuh)
- Aturan / poin dari materi:
  - Pemutusan kerja oleh pemberi kerja harus diberitahukan 30 hari sebelumnya (atau bayar upah pengganti).
  - Sistem yang mencatat pengalaman kerja dan kualifikasi pekerja konstruksi dan membaginya dalam 4 level: putih, biru, perak, emas.
  - Level 2 (biru) memerlukan sekitar 645 hari kerja ≈ 3 tahun pengalaman.

### Hari 3: Salam darurat dan istilah lapangan
- Sumber: bab4.json §1 "Salam dan Panggilan Darurat"; bab4.json §2 "Istilah di Lokasi Konstruksi"
- Kegiatan: Latih teriakan peringatan; cocokkan perintah mandor dengan tindakan.
- Kosakata: 墨出し（すみだし） = Penandaan; 基準墨（きじゅんずみ） = Tinta referensi; 芯墨（しんずみ） = Garis pusat; 陸墨（ろくずみ） = Tinta tanah; 立て墨（たてずみ） = Tatezumi; 地墨（じずみ） = Jisumi; 仕上げ墨（しあげずみ） = Tinta finishing; 壁芯（かべしん） = Pusat dinding; 柱芯（はしらしん） = Pusat tiang; 親墨（おやずみ） = Tinta induk
- Aturan / poin dari materi:
  - Subbab ini menjelaskan istilah yang harus dipahami saat bekerja di bawah arahan mandor atau senior: penandaan (sumi, yarikata), pondasi, rebar, perancah, bekisting, dan lain-lain. Daftar istilah juga tersedia di menu Kosakata.
  - Selamat pagi: sapaan dasar pagi hari.
  - Goanzen ni (semoga selamat): mengharapkan keselamatan sendiri dan orang lain; dipakai di akhir apel pagi.

### Hari 4: Alat umum (1): perkakas tangan
- Sumber: bab5.json §2 "Alat, Mesin, dan Material Umum"
- Kegiatan: Kenali perkakas; mandor minta alat, ambil yang benar.
- Kosakata: 鉄筋（てっきん） = besi tulangan; 型枠（かたわく） = bekisting; cetakan beton; 切断（せつだん） = pemotongan; 工具（こうぐ） = perkakas; alat kerja; 足場（あしば） = perancah; tempat berpijak; 締め固め（しめかため） = pemadatan; 地面（じめん） = permukaan tanah; 鉄骨（てっこつ） = rangka baja; 金属（きんぞく） = logam; 塗装（とそう） = pengecatan
- Aturan / poin dari materi:
  - Alat umum: alat listrik, penggali, penanda, pengukur, pemotong, pengencang, pengangkut, tangga.
  - Pekerjaan lanskap (hal. 95)
  - Menggali/meratakan/memadatkan dan mengencangkan (hal. 96)

### Hari 5: APD dan bahaya fatal
- Sumber: bab7.json §1 "Kecelakaan Fatal dalam Pekerjaan Konstruksi"
- Kegiatan: Pakai APD satu per satu dengan urutan benar; tebak bahaya dari gambar lokasi.
- Kosakata: 電線（でんせん） = kabel listrik; kawat listrik; 落下（らっか） = jatuh (dari ketinggian); 河川（かせん） = sungai; 解体（かいたい） = pembongkaran; バックホウ = backhoe; ekskavator; 法面（のりめん） = lereng; talud; バランス = keseimbangan; 土木工事（どぼくこうじ） = pekerjaan sipil; ダンプトラック = dump truck; バケット = bucket; ember keruk
- Aturan / poin dari materi:
  - Mesin konstruksi hanya untuk tujuannya; jangan berada di bawah beban gantung.
  - Jangan menaiki jalur selain yang ditentukan; jangan letakkan barang di lorong.
  - Jatuh: ganti tali gerak harness hanya saat tali berikutnya sudah terpasang; di anjungan kerja tinggi jangan memanjat susuran tangan.
  - Kecelakaan lalu lintas: pasang pagar/pembatas dan pemandu di area kerja jalan umum; jangan bekerja di luar area kerja.

### Hari 6: Kegiatan keselamatan: KY dan tunjuk-sebut
- Sumber: bab7.json §2 "Kegiatan Keselamatan di Lokasi Konstruksi"
- Kegiatan: Latihan KY: temukan 3 bahaya; ucapkan 指差呼称.
- Kosakata: 溶接（ようせつ） = pengelasan; パイプ = pipa; ヒューマンエラー = human error; kesalahan manusia; レーザー = laser; 全員（ぜんいん） = seluruh anggota; 塗装工事（とそうこうじ） = pekerjaan pengecatan; 労働（ろうどう） = ketenagakerjaan; tenaga kerja; 中心（ちゅうしん） = pusat; tengah; 掘削作業（くっさくさぎょう） = pekerjaan penggalian; 適切（てきせつ） = tepat; sesuai
- Aturan / poin dari materi:
  - Inspeksi sebelum mulai bekerja.
  - Full harness wajib bila tinggi kerja > 6,75 m (sejak 2 Januari 2022); di konstruksi dipakai sejak > 5 m.
  - Sarung tangan tidak boleh dipakai di dekat mata pisau berputar (gergaji bundar, bor).
  - Siklus pelaksanaan aman harian: ① apel pagi, ② rapat keselamatan (KY), ③ inspeksi sebelum kerja, ④ bimbingan/pengawasan, ⑤ patroli keselamatan, ⑥ rapat proses keselamatan, ⑦ bersih-bersih tempat kerja, ⑧ konfirmasi keselamatan di…

### Hari 7: Kerja ringan: rapikan lokasi dan pilah limbah
- Sumber: bab2.json §3 "Hukum Lingkungan: Limbah, Daur Ulang, Udara, Bising, Air"; bab6.json §1 "Hal Umum di Lokasi Konstruksi"
- Kegiatan: 3D angkat dan pindah kayu; pilah sisa bahan ke wadah yang benar.
- Kosakata: 保護（ほご） = perlindungan; pengamanan; 建築物（けんちくぶつ） = bangunan gedung; 振動（しんどう） = getaran; 地下水（ちかすい） = air tanah; 排出（はいしゅつ） = pembuangan; pengeluaran; 保全（ほぜん） = pemeliharaan; pelestarian; 敷地（しきち） = lahan; tapak; 元請け（もとうけ） = kontraktor utama; 安全施工（あんぜんせこう） = pelaksanaan yang aman; 被害（ひがい） = kerusakan; korban
- Aturan / poin dari materi:
  - UU Pembuangan Limbah: kontraktor utama wajib membuat manifest (lembar kontrol limbah) dan pekerja menangani limbah sesuai manifest.
  - UU Daur Ulang Konstruksi: limbah konstruksi harus dipilah menurut bahan dan disimpan di tempat yang ditentukan agar bisa didaur ulang dan dipakai ulang.
  - UU Pencegahan Polusi Air: air limbah dari lokasi yang dibuang ke selokan atau sungai harus memenuhi standar prefektur.
  - 5M: Manusia (Men), Material, Metode, Mesin (Machinery), Uang (Money). Survei pendahuluan dilakukan sebelum mulai.

### Hari 8: Jenis pekerjaan dan izin kerja
- Sumber: bab3.json §1 "Jenis Pekerjaan Konstruksi"; bab3.json §5 "Kualifikasi yang Diperlukan"
- Kegiatan: Kenali jenis pekerjaan; cocokkan pekerjaan dengan kualifikasi yang dibutuhkan.
- Kosakata: 工法（こうほう） = metode konstruksi; 掘削（くっさく） = penggalian; ケーブル = kabel; 配管（はいかん） = pemipaan; instalasi pipa; ポンプ = pompa; 仕上げ（しあげ） = finishing; penyelesaian; 地中（ちちゅう） = di dalam tanah; 圧力（あつりょく） = tekanan; 構造（こうぞう） = struktur; konstruksi; アスファルト = aspal
- Aturan / poin dari materi:
  - Bendungan: dua tujuan — pengendalian banjir dan pemanfaatan air.
  - Sungai/pantai: pemecah gelombang, tembok laut, tanggul, perlindungan tepian sungai.
  - Jalan: perkerasan aspal/semen, rambu, marka, trotoar, penerangan.

### Hari 9: Alat ukur
- Sumber: bab5.json §1 "Alat dan Material Khusus per Pekerjaan"; bab5.json §2 "Alat, Mesin, dan Material Umum"
- Kegiatan: Ukur panjang dan kedataran; baca angka dalam bahasa Jepang.
- Kosakata: 接合（せつごう） = penyambungan; 部材（ぶざい） = komponen; elemen struktur; シート = lembaran; sheet; 地盤（じばん） = tanah dasar; lapisan tanah; 油圧（ゆあつ） = hidrolik; ボルト = baut; 配置（はいち） = penempatan; penataan; 形状（けいじょう） = bentuk; wujud; モルタル = mortar; adukan semen; 建具（たてぐ） = pintu dan jendela; kusen (tategu)
- Aturan / poin dari materi:
  - Alat, mesin, material, dan alat ukur khusus tiap pekerjaan khusus.
  - Mesin konstruksi (hal. 78)
  - Pekerjaan terowongan propulsi (hal. 79)

### Hari 10: Alat dan material khusus per pekerjaan
- Sumber: bab5.json §1 "Alat dan Material Khusus per Pekerjaan"
- Kegiatan: Cocokkan material dengan pekerjaannya; siapkan alat sesuai perintah.
- Kosakata: 掘進機（くっしんき） = mesin bor terowongan; ジャッキ = dongkrak; 構造物（こうぞうぶつ） = struktur bangunan; bangunan sipil; 機器（きき） = perangkat; mesin; 塗料（とりょう） = cat; pelapis; 装置（そうち） = perangkat; alat; 継手（つぎて） = sambungan; 作業船（さぎょうせん） = kapal kerja; 圧接（あっせつ） = pengelasan tekan (sambungan tulangan); 取り付け（とりつけ） = pemasangan
- Aturan / poin dari materi:
  - Pekerjaan teknik sipil kelautan (hal. 81)
  - Pekerjaan pengeboran sumur (hal. 82)
  - Pekerjaan titik sumur (hal. 83)

### Hari 11: Pekerjaan tanah
- Sumber: bab3.json §2 "Pekerjaan Khusus Utama: Tanah sampai Perancah"; bab6.json §2 "Pelaksanaan: Tanah sampai Tiang Pancang"
- Kegiatan: Urutan gali dan urug; 3D menggali dengan sekop.
- Kosakata: 骨組み（ほねぐみ） = rangka; kerangka; 吹き付け（ふきつけ） = penyemprotan; 強度（きょうど） = kekuatan; 設備工事（せつびこうじ） = pekerjaan instalasi; 単管（たんかん） = pipa tunggal (pipa perancah); 建物内（たてものない） = di dalam gedung; 鋼管（こうかん） = pipa baja; 土工事（どこうじ） = pekerjaan tanah; 大型（おおがた） = berukuran besar; 建地（たてじ） = tiang perancah vertikal
- Aturan / poin dari materi:
  - Pekerjaan terowongan propulsi (hal. 34)
  - Pekerjaan teknik sipil kelautan (hal. 35)
  - Pekerjaan pengeboran sumur (hal. 36)

### Hari 12: Tiang pancang dan pondasi
- Sumber: bab6.json §2 "Pelaksanaan: Tanah sampai Tiang Pancang"
- Kegiatan: Urutan kerja; isyarat dan jarak aman dari mesin.
- Kosakata: 打設（だせつ） = pengecoran; 重機（じゅうき） = alat berat; ウェルポイント = well point (sumur pengering); 作業床（さぎょうゆか） = lantai kerja; platform kerja; 推進管（すいしんかん） = pipa dorong (propulsi); 海洋土木工事（かいようどぼくこうじ） = pekerjaan sipil kelautan; 構築（こうちく） = pembangunan; konstruksi; 筋交い（すじかい） = bresing; pengaku diagonal; 電流（でんりゅう） = arus listrik; 死亡災害（しぼうさいがい） = kecelakaan fatal
- Aturan / poin dari materi:
  - Pelaksanaan pekerjaan tanah, terowongan propulsi, teknik sipil kelautan, sumur, perkerasan, dan tiang pancang.
  - Pekerjaan tanah (hal. 109)
  - Pekerjaan terowongan propulsi (hal. 111)

### Hari 13: Perancah (足場)
- Sumber: bab3.json §2 "Pekerjaan Khusus Utama: Tanah sampai Perancah"; bab6.json §3 "Pelaksanaan: Perancah sampai Pembongkaran"
- Kegiatan: Pasang bagian perancah berurutan; periksa tali pengaman.
- Kosakata: 配筋（はいきん） = pemasangan tulangan; 石膏（せっこう） = gipsum; スラブ = slab; pelat lantai; サッシ = kusen jendela aluminium (sash); 接合部（せつごうぶ） = bagian sambungan; 鉄筋工事（てっきんこうじ） = pekerjaan tulangan besi; アーク = busur api (las busur); 一定（いってい） = tertentu; konstan; 樹木（じゅもく） = pohon; tanaman; 鉄骨工事（てっこつこうじ） = pekerjaan rangka baja
- Aturan / poin dari materi:
  - Pekerjaan titik sumur (hal. 36)
  - Pekerjaan perkerasan (hal. 37)
  - Pekerjaan tanah mekanis (hal. 38)

### Hari 14: Tulangan, bekisting, beton
- Sumber: bab3.json §2 "Pekerjaan Khusus Utama: Tanah sampai Perancah"; bab3.json §3 "Pekerjaan Khusus Utama: Rangka Baja sampai Atap"
- Kegiatan: Urut pekerjaan rangka; 3D ikat tulangan.
- Kosakata: 電気工事（でんきこうじ） = pekerjaan listrik; 一般的（いっぱんてき） = umum; pada umumnya; 方式（ほうしき） = metode; sistem; 屋根材（やねざい） = bahan atap; 接着剤（せっちゃくざい） = perekat; 支保工（しほこう） = penyangga (shoring); ショベル = sekop mekanik; ekskavator; 漆喰（しっくい） = plester kapur (shikkui); 型枠工事（かたわくこうじ） = pekerjaan bekisting; 技能講習（ぎのうこうしゅう） = pelatihan keterampilan
- Aturan / poin dari materi:
  - Pekerjaan tiang pancang (hal. 39)
  - Pekerjaan perancah (hal. 39)
  - Tiap pekerjaan dijelaskan dengan gambar dan contoh di halaman buku; baca terutama pekerjaan yang akan kamu kerjakan.

### Hari 15: Rangka baja sampai atap
- Sumber: bab3.json §3 "Pekerjaan Khusus Utama: Rangka Baja sampai Atap"
- Kegiatan: Perintah mengangkat dan menahan; jaga jarak dari beban gantung.
- Kosakata: 木造（もくぞう） = konstruksi kayu; 直径（ちょっけい） = diameter; 組み立て（くみたて） = perakitan; 金属板（きんぞくばん） = pelat logam; 屋根工事（やねこうじ） = pekerjaan atap; 精度（せいど） = ketelitian; presisi; コンクリ = beton (singkatan); 圧送工事（あっそうこうじ） = pekerjaan pemompaan (beton); 外壁（がいへき） = dinding luar; 橋梁（きょうりょう） = jembatan
- Aturan / poin dari materi:
  - Pekerjaan rangka baja (hal. 40)
  - Pekerjaan sambungan rebar (hal. 42)
  - Pekerjaan bekisting (hal. 43)

### Hari 16: Finishing dan instalasi
- Sumber: bab3.json §4 "Pekerjaan Khusus Utama: Finishing dan Instalasi"
- Kegiatan: Pilih alat cat, lantai, pipa, listrik sesuai pekerjaan.
- Kosakata: 防水（ぼうすい） = waterproofing; anti air; 防水工事（ぼうすいこうじ） = pekerjaan anti air; 配線（はいせん） = pengkabelan; instalasi kabel; 電気通信工事（でんきつうしんこうじ） = pekerjaan telekomunikasi listrik; 保温材（ほおんざい） = bahan isolasi panas; 電柱（でんちゅう） = tiang listrik; 技術者（ぎじゅつしゃ） = teknisi; ahli teknik; 金物（かなもの） = perkakas logam; besi aksesori; 正確（せいかく） = akurat; tepat; 硬質（こうしつ） = keras
- Aturan / poin dari materi:
  - Pekerjaan pemajangan (hal. 51)
  - Pekerjaan pelat logam arsitektur (hal. 48)
  - Pekerjaan pemasangan ubin (hal. 49)

### Hari 17: Hukum bangunan dan utilitas
- Sumber: bab2.json §2 "UU Industri Konstruksi dan UU Standar Bangunan"; bab2.json §4 "UU Pemadam, Air, Drainase, Gas, Listrik, Telekomunikasi, Penerbangan, Parkir"
- Kegiatan: Kuis situasi: apa yang boleh, apa yang harus dilaporkan.
- Kosakata: 発注者（はっちゅうしゃ） = pemberi kerja; pemesan; 登録（とうろく） = pendaftaran; 通信（つうしん） = komunikasi; telekomunikasi; ファイバー = serat; 可能性（かのうせい） = kemungkinan; 下水道（げすいどう） = saluran pembuangan; sewer; 対象（たいしょう） = objek; sasaran; 消火設備（しょうかせつび） = peralatan pemadam kebakaran; 清浄（せいじょう） = bersih; steril; 発注（はっちゅう） = pemesanan; pemberian pekerjaan
- Aturan / poin dari materi:
  - UU Air Bersih: pekerjaan di bawah instruksi insinyur/teknisi yang ditetapkan. UU Drainase: air limbah di atas nilai standar (logam berat, dll.) dilarang dibuang.
  - UU Penerbangan: benda tinggi ≥ 60 m dipasangi lampu penghalang; drone ≥ 100 g wajib didaftarkan.
  - Meningkatkan kualifikasi pelaku usaha (izin usaha konstruksi).

### Hari 18: Pembongkaran dan hidup bersama
- Sumber: bab6.json §3 "Pelaksanaan: Perancah sampai Pembongkaran"; bab4.json §3 "Hal yang Perlu Diperhatikan dalam Kehidupan Bersama"
- Kegiatan: Urutan bongkar aman; etika di kamp dan lingkungan sekitar.
- Kosakata: 被覆（ひふく） = pelapis; lapisan penutup; 後片付け（あとかたづけ） = beres-beres; merapikan; 給水管（きゅうすいかん） = pipa suplai air; パネル = panel; ライフライン = lifeline (utilitas); 建造物（けんぞうぶつ） = bangunan; struktur; 中塗り（なかぬり） = lapis tengah (cat); 性質（せいしつ） = sifat; karakteristik; 解体工事（かいたいこうじ） = pekerjaan pembongkaran; サイクル = siklus
- Aturan / poin dari materi:
  - Shitsuke (rajin): patuhi aturan yang ditetapkan.
  - Pelaksanaan perancah, rangka baja, rebar, las, bekisting, beton, pengecatan, lanskap, dan pembongkaran.
  - Pekerjaan perancah (hal. 121)

### Hari 19: Ulangan lapangan
- Sumber: bab7.json (seluruh bab: Keselamatan Pekerjaan Konstruksi); bab5.json (seluruh bab: Alat, Mesin, Material, dan Alat Ukur)
- Kegiatan: Simulasi satu hari penuh: apel, KY, ambil alat, kerja, lapor.
- Kosakata: タイプ = tipe; jenis; ハンマー = palu; 激突（げきとつ） = tabrakan; benturan keras; セメント = semen; レンチ = kunci pas; wrench; 交通事故（こうつうじこ） = kecelakaan lalu lintas; 墜落制止用器具（ついらくせいしようきぐ） = alat penahan jatuh; 変更（へんこう） = perubahan; 金属製（きんぞくせい） = terbuat dari logam; 木材（もくざい） = kayu
- Aturan / poin dari materi:
  - Terbang/terjatuh: jangan berada di bawah beban gantung; slinging harus memadai.
  - Sengatan listrik: pakai alat pelindung (sarung tangan karet listrik, sepatu bot karet), pastikan listrik padam, periksa dengan alat uji, larang orang tak berkepentingan masuk.
  - Pendidikan pekerja baru diwajibkan oleh peraturan K3; pendidikan pengunjung baru karena hampir separuh korban jiwa terjadi dalam seminggu pertama di lokasi (± 30 menit).
  - Perlengkapan dasar: harness penuh (full harness), helm, pengait, sepatu keselamatan. Harness wajib pada tinggi lantai kerja > 6,75 m; di konstruksi dianjurkan > 5 m.

### Hari 20: Puncak: ekskavator / bulldozer
- Sumber: bab5.json §2 "Alat, Mesin, dan Material Umum"; bab7.json §2 "Kegiatan Keselamatan di Lokasi Konstruksi"
- Kegiatan: 3D: periksa sebelum jalan, isyarat pemandu, gali dan muat. Sebutkan bahwa di Jepang butuh kursus/lisensi.
- Kosakata: 水分（すいぶん） = kadar air; 電動工具（でんどうこうぐ） = perkakas listrik; ネット = jaring; 測定（そくてい） = pengukuran; スコップ = sekop; ブロック = blok; マーク = tanda; marka; ランマ = rammer (alat pemadat tanah); ワイヤー = kawat baja; wire; 作業内容（さぎょうないよう） = isi pekerjaan
- Aturan / poin dari materi:
  - Masker untuk debu (las, potong batu) agar tidak kena pneumokoniosis; kacamata untuk percikan/debu/laser; jangan pakai sarung tangan kerja dekat mata pisau berputar (gergaji bundar, bor) karena bisa tersangkut.
  - Human error = kesalahan manusia, termasuk kelalaian tidak melakukan yang seharusnya; berdampak pada keselamatan, mutu, dan jadwal.
  - Kegiatan KY sebelum kerja membantu pemula mengetahui titik bahaya dari pengalaman senior.

## Manufaktur Makanan — `data/latih-ssw/food-manufacturing.json`
Sumber: `data/ssw/food-manufacturing/`. Pelatih: 田中[たなか]さん (ライン長). Puncak hari 20: 3D lini packing penuh.


### Hari 1: Perkenalan pabrik dan industri makanan
- Sumber: bab1.json §1 "Industri dan Keterampilan yang Dibutuhkan"
- Kegiatan: Tur pabrik: kenali ruang dan tugas; salam masuk shift.
- Kosakata: 安全保護具（あんぜんほごぐ） = alat pelindung diri (APD); 飲食料品製造業（いんしょくりょうひんせいぞうぎょう） = industri pengolahan makanan dan minuman; 衛生管理（えいせいかんり） = pengelolaan kebersihan/higiene; 作業服（さぎょうふく） = pakaian kerja; 作業手順書（さぎょうてじゅんしょ） = prosedur/instruksi kerja tertulis (SOP); 食品衛生（しょくひんえいせい） = kebersihan/higiene pangan; ヘルメット（へるめっと） = helm; 弁当（べんとう） = bekal/bento; 冷凍（れいとう） = pembekuan; 労働安全（ろうどうあんぜん） = keselamatan kerja
- Aturan / poin dari materi:
  - Untuk menghindari cedera di pabrik dan area kerja, pekerja harus mengenakan pakaian kerja, helm, dan perlengkapan keselamatan lainnya dengan benar.
  - Selain itu, Anda harus bekerja sesuai dengan peraturan dan prosedur kerja (作業手順書 / manual) yang ditetapkan oleh pabrik. Ketika menggunakan mesin dan peralatan, Anda juga harus mengikuti aturan dan prosedur kerja yang ditetapkan…
  - Makanan dan minuman sangat penting bagi kehidupan kita. “Industri Pengolahan Makanan dan Minuman” adalah kegiatan memproduksi minuman dan makanan di pabrik.

### Hari 2: Kebersihan diri sebelum masuk lini
- Sumber: bab2.json §4 "Kebersihan Pekerja"
- Kegiatan: Urutan pakai seragam, topi, masker, cuci tangan, disinfeksi.
- Kosakata: アレルギー物質（あれるぎーぶっしつ） = zat alergen; 異物（いぶつ） = benda asing; エプロン（えぷろん） = celemek; 汚染作業区域（おせんさぎょうくいき） = area kerja terkontaminasi; 加熱調理（かねつちょうり） = memasak dengan pemanasan; 危害要因（きがいよういん） = faktor bahaya (hazard); 記録（きろく） = pencatatan; 区分衛生管理（くぶんえいせいかんり） = pengelolaan higiene per zona; 殺菌（さっきん） = sterilisasi/pembunuhan kuman; 清潔（せいけつ） = kebersihan (seiketsu)
- Aturan / poin dari materi:
  - Pekerja tidak boleh membawa ke tempat kerja benda penyebab benda asing dan mikroorganisme patogen penyebab keracunan. Kontaminasi silang dari pakaian kerja dan tangan juga harus dicegah (lihat (2)). Berikut manajemen keamanan…
  - Sebelum mulai kerja, pastikan tidak ada gejala diare, demam, atau mual, dan tidak ada luka di tangan. Ini disebut “pemeriksaan kesehatan” (健康チェック). Yang punya gejala wajib melapor ke penanggung jawab. Jika saat bekerja perut…
  - Pekerja wajib mengikuti pemeriksaan kesehatan berkala dan pemeriksaan tinja yang ditetapkan tempat kerja.
  - Pakaian kerja, masker, hairnet, topi, sepatu, sarung tangan harus bersih dan sesuai ukuran sendiri.

### Hari 3: Bahaya fisik dan kimia
- Sumber: bab2.json §1 "Kebersihan Pangan, Bahaya Fisik dan Kimia"
- Kegiatan: Temukan benda asing di meja kerja; lapor dengan kalimat benar.
- Kosakata: アレルギー反応（あれるぎーはんのう） = reaksi alergi; アレルゲン（あれるげん） = alergen; 化学的危害要因（かがくてききがいよういん） = bahaya kimia; 危害要因分析（きがいよういんぶんせき） = analisis bahaya; 寄生虫（きせいちゅう） = parasit; 硬質異物（こうしついぶつ） = benda asing keras; ５Ｓ（ごえす） = 5S (seiri, seiton, seisou, seiketsu, shitsuke); 細菌（さいきん） = bakteri; 下処理（したしょり） = penanganan awal; 重要管理点（じゅうようかんりてん） = titik kendali kritis (CCP)
- Aturan / poin dari materi:
  - Faktor bahaya terdiri dari faktor bahaya fisik, faktor bahaya kimia, dan faktor bahaya biologis. Berikut faktor bahaya yang harus diwaspadai dalam pembuatan makanan.
  - Benda yang ada di bahan baku dan tidak bisa dibuang sehingga masuk ke makanan, atau benda yang awalnya tidak ada tetapi masuk saat pembuatan padahal tidak boleh, disebut “benda asing” (異物).
  - Kulit telur yang seharusnya sudah dibuang tetapi masuk ke masakan seperti telur dadar juga benda asing. Benda asing yang keras seperti serpihan logam, kaca, dan batu disebut “benda asing keras” (硬質異物).
  - Agar faktor bahaya fisik tidak masuk ke makanan, benda asing keras harus dicegah. Sayuran yang mungkin ditempeli tanah atau kerikil dicuci, disortir, atau dibersihkan pada penanganan awal. Bagian akar sayur dipotong, cangkang…

### Hari 4: Bakteri, virus, jamur, parasit
- Sumber: bab2.json §2 "Bahaya Biologis: Bakteri, Virus, Jamur, Parasit"
- Kegiatan: Cocokkan penyebab dengan pencegahannya.
- Kosakata: アニサキス（あにさきす） = anisakis (cacing parasit ikan); アニサキス食中毒（あにさきすしょくちゅうどく） = keracunan makanan akibat anisakis; ウェルシュ菌（うぇるしゅきん） = bakteri Clostridium perfringens (Welch); 黄色ブドウ球菌（おうしょくぶどうきゅうきん） = Staphylococcus aureus; 芽胞（がほう） = spora bakteri; カンピロバクター属菌（かんぴろばくたーぞくきん） = bakteri Campylobacter; サルモネラ属菌（さるもねらぞくきん） = bakteri Salmonella; 次亜塩素酸ナトリウム（じあえんそさんなとりうむ） = natrium hipoklorit; 食中毒菌（しょくちゅうどくきん） = bakteri penyebab keracunan makanan; 食中毒予防の３原則（しょくちゅうどくよぼうのさんげんそく） = 3 prinsip pencegahan keracunan makanan
- Aturan / poin dari materi:
  - a. Jangan menempelkan (つけない) bakteri pada makanan
  - i. Jangan memperbanyak (増やさない) bakteri pada makanan
  - a. “Jangan menempelkan”: jangan sampai bakteri menempel pada makanan dan bahan yang bersih. Cuci tangan sesuai aturan sebelum mulai kerja dan saat diperlukan; cuci dan disinfeksi mesin serta alat masak.
  - i. “Jangan memperbanyak”: bakteri butuh suhu, air, dan nutrisi untuk bertambah. Kebanyakan menyukai suhu tinggi (20–50℃) dan lembap; pada 30–40℃ pertumbuhannya paling cepat. Pada 10℃ ke bawah melambat, 4℃ ke bawah hampir tidak…

### Hari 5: 5S dan zona kerja
- Sumber: bab2.json §3 "5S, Zona Kerja, dan Pengelolaan Fasilitas"
- Kegiatan: Pisahkan zona; kembalikan alat ke tempatnya.
- Kosakata: 健康チェック（けんこうちぇっく） = pemeriksaan kesehatan; 交差汚染（こうさおせん） = kontaminasi silang; しつけ = pembiasaan (shitsuke); 習慣付け（しゅうかんづけ） = pembiasaan; 準清潔作業区域（じゅんせいけつさぎょうくいき） = area kerja semi-bersih; 清潔作業区域（せいけつさぎょうくいき） = area kerja bersih; 清掃（せいそう） = pembersihan (seisou); 整頓（せいとん） = penataan (seiton); 整理（せいり） = pemilahan (seiri); 洗浄（せんじょう） = pencucian
- Aturan / poin dari materi:
  - Jika orang atau benda yang bersih (bahan baku, makanan, mesin, alat) menyentuh yang tidak bersih, ia akan tercemar faktor bahaya. Ini disebut “kontaminasi silang” (交差汚染). Untuk mencegahnya, pemakaian fasilitas dan alat harus…
  - Area semi-bersih: menangani bahan sebelum disterilkan, seperti penanganan awal dan pemasakan. Di area ini makanan yang sedang diproses tidak boleh bersentuhan dengan bahan yang belum diproses.
  - Pekerja area kotor tidak boleh masuk ke area semi-bersih atau bersih. Bahan dari area kotor dan semi-bersih tidak boleh melewati area bersih.
  - Bahan baku tidak boleh dibawa ke area semi-bersih atau bersih bersama kardus atau wadahnya, karena bisa tercemar tanah, debu, serangga, atau mikroorganisme.

### Hari 6: Rambu keselamatan
- Sumber: bab3.json §8 "Tanda Keselamatan"
- Kegiatan: Tebak arti rambu; tempel di lokasi yang tepat.
- Kosakata: 安全標識（あんぜんひょうしき） = tanda keselamatan; 危険（きけん） = bahaya; 標識（ひょうしき） = rambu; tanda; 禁止（きんし） = larangan; 保護（ほご） = perlindungan; 感電（かんでん） = tersengat listrik; 切断（せつだん） = terpotong (putus); 転落（てんらく） = jatuh dari ketinggian/tangga; 避難（ひなん） = evakuasi; 非常口（ひじょうぐち） = pintu darurat
- Aturan / poin dari materi:
  - ③ Dilarang membiarkan pintu terbuka
  - Contoh rambu keselamatan utama yang dipakai di tempat kerja
  - ⑧ Bahaya jatuh dari ketinggian

### Hari 7: APD dan pakaian kerja
- Sumber: bab3.json §2 "5S, Pakaian, dan Alat Pelindung Diri"
- Kegiatan: Pilih APD sesuai pekerjaan.
- Kosakata: 安全靴（あんぜんぐつ） = sepatu pengaman; カバー付き長靴（かばーつきながぐつ） = sepatu bot bertutup; 感染症（かんせんしょう） = penyakit menular; くさり手袋（くさりてぶくろ） = sarung tangan rantai; ゴム手袋（ごむてぶくろ） = sarung tangan karet; 耐切創手袋（たいせっそうてぶくろ） = sarung tangan tahan sayatan; 耐熱エプロン（たいねつえぷろん） = celemek tahan panas; 保護メガネ（ほごめがね） = kacamata pelindung; ミトン手袋（みとんてぶくろ） = sarung tangan mitten (tahan panas); 耳栓（みみせん） = sumbat telinga
- Aturan / poin dari materi:
  - Pekerja harus mengikuti instruksi penanggung jawab dan mematuhi aturan. Ikut juga kegiatan tempat kerja yang bertujuan menghilangkan kecelakaan.
  - Untuk mencegah kecelakaan, harus bekerja dengan pakaian yang benar.
  - Pakaian harus mudah untuk bergerak dan sesuai ukuran badan.
  - Pada lengan panjang, tutup ujung lengan dan jangan digulung.

### Hari 8: SOP: bahan baku masuk
- Sumber: bab2.json §5 "Kebersihan Bahan Baku dan Proses Produksi"
- Kegiatan: Terima dan periksa bahan: label, tanggal, suhu, kondisi.
- Kosakata: Ｘ線異物検出機（えっくすせんいぶつけんしゅつき） = detektor benda asing sinar-X; 解凍（かいとう） = pencairan (thawing); 開封（かいふう） = pembukaan kemasan; 加温（かおん） = pemanasan ringan; 加熱殺菌（かねつさっきん） = sterilisasi dengan pemanasan; 芽胞菌（がほうきん） = bakteri pembentuk spora; 管理基準（かんりきじゅん） = standar pengendalian; 金属探知機（きんぞくたんちき） = detektor logam; 原材料の保管（げんざいりょうのほかん） = penyimpanan bahan baku; 先入れ先出し（さきいれさきだし） = masuk pertama keluar pertama (FIFO)
- Aturan / poin dari materi:
  - Periksa tampilan, bau, spesifikasi (ukuran, jumlah), kondisi kemasan, label batas waktu dan cara penyimpanan, serta suhu barang. Barang yang busuk, kemasannya rusak, lewat 消費期限, atau cara simpannya tidak tepat tidak boleh…
  - Bahan yang wajib diperiksa diterima setelah dipastikan lulus pemeriksaan.
  - Saat menerima bahan yang harus disimpan dingin atau beku, jangan dibiarkan lama di suhu ruang.
  - i. Penyimpanan: cara simpan berbeda menurut jenis bahan. Tiap bahan harus disimpan pada suhu yang ditentukan. Suhu simpan bahan utama sebagai berikut.

### Hari 9: SOP: kerja di lini
- Sumber: bab3.json §3 "Patuhi SOP, Aturan, dan Tanda Keselamatan"; bab2.json §5 "Kebersihan Bahan Baku dan Proses Produksi"
- Kegiatan: Urutan SOP; berhenti dan lapor bila menyimpang.
- Kosakata: 始業前点検（しぎょうまえてんけん） = pemeriksaan sebelum mulai kerja; 指差呼称（しさこしょう） = menunjuk dan menyebut; 自然解凍（しぜんかいとう） = pencairan pada suhu ruang; 充填（じゅうてん） = pengisian ke wadah; 使用期限（しようきげん） = batas pemakaian; 消費期限（しょうひきげん） = tanggal kedaluwarsa (konsumsi); 賞味期限（しょうみきげん） = tanggal terbaik dikonsumsi; 水冷（すいれい） = pendinginan dengan air; 成型（せいけい） = pembentukan; 生物的危害要因（せいぶつてききがいよういん） = bahaya biologis
- Aturan / poin dari materi:
  - Prosedur kerja (作業手順書) berisi hal yang harus dilakukan untuk mencegah kecelakaan. Bekerjalah sesuai isinya.
  - Jangan berlari di tempat kerja.
  - Berjalan di jalur yang ditentukan dan patuhi cara menyeberang.
  - Jangan lewat di bawah konveyor.

### Hari 10: HACCP: dasar
- Sumber: bab2.json §6 "Pengelolaan Higiene dengan HACCP"
- Kegiatan: Kenali titik kendali; susun alur proses.
- Kosakata: 改善措置（かいぜんそち） = tindakan perbaikan; 管理基準からの逸脱（かんりきじゅんからのいつだつ） = penyimpangan dari standar pengendalian; 惣菜（そうざい） = lauk siap santap (sōzai); 中心温度（ちゅうしんおんど） = suhu bagian tengah; ハザード（はざーど） = hazard/bahaya; ハザード分析（はざーどぶんせき） = analisis hazard; 薬剤（やくざい） = bahan kimia (disinfektan dll.); 薬剤による殺菌（やくざいによるさっきん） = sterilisasi dengan bahan kimia; 冷却（れいきゃく） = pendinginan; 原材料（げんざいりょう） = bahan baku
- Aturan / poin dari materi:
  - ③ Awasi (monitoring) apakah manajemen umum dan CCP dijalankan dengan benar; jika tidak, makanan itu tidak boleh dikirim.
  - Prinsip 6: Penetapan cara verifikasi: pastikan cara yang ditetapkan sampai prinsip 5 efektif menghilangkan atau mengurangi bahaya.
  - Pada CCP, batas kritis wajib dipatuhi.
  - Misalnya sudah ditetapkan suhu pusat “75℃ selama 1 menit atau lebih” tetapi nyatanya hanya “70℃ selama 1 menit”, atau ditetapkan direndam “10 menit dalam larutan 100 ppm” tetapi nyatanya hanya 5 menit. Kondisi batas yang…

### Hari 11: HACCP: catat pemantauan
- Sumber: bab2.json §6 "Pengelolaan Higiene dengan HACCP"
- Kegiatan: Isi lembar catatan suhu dan waktu; apa yang dilakukan bila di luar batas.
- Kosakata: 場合（ばあい） = kasus; situasi; 確認（かくにん） = konfirmasi; pengecekan; 加熱（かねつ） = pemanasan; 製造（せいぞう） = produksi; pembuatan; 責任者（せきにんしゃ） = penanggung jawab; 原則（げんそく） = prinsip; 温度（おんど） = suhu; 重要（じゅうよう） = penting; 管理（かんり） = pengelolaan; pengendalian; 状況（じょうきょう） = situasi; keadaan
- Aturan / poin dari materi:
  - Jika CCP menyimpang, harus dicegah agar tidak terulang, dan ditentukan juga diapakan makanan yang sudah dibuat (dibuang atau dibuat ulang). Dua tindakan yang perlu ini disebut “tindakan perbaikan” (改善措置).
  - Catatan pengelolaan CCP dan tindakan perbaikan saat menyimpang, yaitu bagaimana HACCP dijalankan, harus disimpan. Dengan catatan bisa diverifikasi bahwa makanan dibuat dengan pengelolaan yang tepat.
  - Baik pada manajemen umum maupun CCP, harus ditentukan lebih dulu prosedur kapan, siapa, dan bagaimana mencatat.
  - Suhu, konsentrasi, dan waktu harus langsung dicatat saat diukur atau diperiksa. Tidak boleh dirapel. Tidak boleh dicatat sebelum diukur dengan alasan “biasanya juga begitu”. Tidak boleh mencatat hal yang belum diperiksa.

### Hari 12: Mesin: pakai dengan benar
- Sumber: bab3.json §4 "Memakai Mesin dengan Benar"
- Kegiatan: Urutan nyalakan, matikan, bersihkan mesin.
- Kosakata: 安全カバー（あんぜんかばー） = penutup pengaman; 安全装置（あんぜんそうち） = alat pengaman; 緊急停止ボタン（きんきゅうていしぼたん） = tombol berhenti darurat; 電源（でんげん） = sumber listrik; 非常停止ボタン（ひじょうていしぼたん） = tombol berhenti darurat; フールプルーフ（ふーるぷるーふ） = foolproof (anti salah operasi); フェールセーフ（ふぇーるせーふ） = fail-safe (aman saat rusak); 着用（ちゃくよう） = pemakaian (baju/APD); 災害（さいがい） = kecelakaan; bencana; 設備（せつび） = fasilitas; peralatan
- Aturan / poin dari materi:
  - Pahami prosedur kerja dengan benar. Jika berdua mengoperasikan mesin, harus saling memberi aba-aba.
  - Saat kurang orang, jangan memaksakan bekerja sendirian.
  - Sebelum mulai memakai peralatan atau mesin, pastikan tidak ada kelainan seperti berikut.
  - Apakah bagian yang seharusnya tidak bergerak jadi goyang.

### Hari 13: Mesin: macet dan darurat
- Sumber: bab3.json §4 "Memakai Mesin dengan Benar"; bab3.json §5 "Bahan Kimia, Kondisi Abnormal, dan Kecelakaan"
- Kegiatan: Tombol darurat, matikan dulu, lapor.
- Kosakata: 二次災害（にじさいがい） = kecelakaan sekunder; 場所（ばしょ） = tempat; ボタン = kancing; tombol; 安全（あんぜん） = aman; keselamatan; 表示（ひょうじ） = label; pencantuman; 製品（せいひん） = produk; 注意（ちゅうい） = perhatian; hati-hati; カバー = penutup; ルール = aturan; 自分（じぶん） = diri sendiri
- Aturan / poin dari materi:
  - a. Jangan memasukkan tangan saat sakelar masih ON. Jangan pernah memasukkan tangan ke mesin yang bergerak. Mesin yang tersumbat tampak berhenti, padahal mata pisau atau screw bisa berputar di bagian yang tak terlihat. Saat…
  - Mesin yang bergerak pelan tenaganya kuat dan bisa tidak berhenti walau melilit tangan, jadi jangan pernah memasukkan tangan.
  - Mencampur deterjen klorin dengan deterjen asam menghasilkan gas klorin beracun. Patuhi aturan pemakaian.
  - Alkohol disinfektan jangan diletakkan dekat mesin panas seperti oven atau fryer karena bisa terbakar.

### Hari 14: Bahan kimia pembersih
- Sumber: bab3.json §5 "Bahan Kimia, Kondisi Abnormal, dan Kecelakaan"
- Kegiatan: Pilih dan simpan bahan kimia dengan aman.
- Kosakata: 対応（たいおう） = penanganan; 指示（しじ） = instruksi; perintah; 訓練（くんれん） = latihan; 行動（こうどう） = tindakan; perilaku; 定期的（ていきてき） = berkala; 判断（はんだん） = keputusan; penilaian; 一人（ひとり） = satu orang; Sendirian; 異常（いじょう） = tidak normal; kelainan; 緊急停止（きんきゅうていし） = berhenti darurat; ランプ = lampu
- Aturan / poin dari materi:
  - ① Pastikan apa yang terjadi, lalu beri tahu penanggung jawab dan pekerja di sekitar dengan suara keras.
  - Saat terjadi kecelakaan (menemukan orang terluka atau tergeletak), jangan mendekat dengan panik, karena penolong bisa ikut celaka (disebut “kecelakaan sekunder” 二次災害). Selanjutnya sama dengan (1).
  - ① Pastikan apa yang terjadi, lalu beri tahu sekitar dengan suara keras.
  - ③ Bertindak sesuai instruksi penanggung jawab. Jangan bertindak sendiri.

### Hari 15: Kecelakaan khas pabrik makanan
- Sumber: bab3.json §1 "Kecelakaan Kerja di Industri Pangan"
- Kegiatan: Tebak risiko: terpeleset, terjepit, tersayat, panas.
- Kosakata: 熱中症（ねっちゅうしょう） = sengatan panas (heat stroke); 作業（さぎょう） = pekerjaan; kegiatan kerja; 作業場（さぎょうじょう） = tempat kerja; area produksi; 作業者（さぎょうしゃ） = pekerja; 大切（たいせつ） = penting; 水分（すいぶん） = kadar air; cairan; 包丁（ほうちょう） = pisau dapur; 脚立（きゃたつ） = tangga lipat; フォークリフト = forklift; 結果（けっか） = hasil; konsekuensi
- Aturan / poin dari materi:
  - Di seluruh industri manufaktur, korban (meninggal atau terluka) pekerja belum terampil (pengalaman kurang dari 3 tahun) paling banyak ada di industri pengolahan makanan. Penting bekerja dengan hati-hati agar tidak terjadi…
  - Pekerja belum terampil mencakup sekitar separuh kecelakaan kerja di industri makanan. Tempat kerja punya berbagai bahaya, dan orang yang kurang berpengalaman sulit menyadarinya, sehingga lebih mudah celaka daripada pekerja lama.
  - (Catatan: lihat buku panduan pendidikan keselamatan dan kesehatan untuk pekerja belum terampil di manufaktur, Japan Industrial Safety and Health Consultant Association)

### Hari 16: Latihan peka bahaya (KY)
- Sumber: bab3.json §6 "Melatih Kepekaan terhadap Bahaya"
- Kegiatan: KY empat langkah pada gambar lini.
- Kosakata: 危険予知訓練（きけんよちくんれん） = pelatihan prediksi bahaya (KYT); ハインリッヒの法則（はいんりっひのほうそく） = hukum Heinrich (1:29:300); ヒヤリ・ハット（ひやり・はっと） = nyaris celaka (hiyari-hatto); ヒヤリ・ハット活動（ひやり・はっとかつどう） = kegiatan pelaporan nyaris celaka; 原因（げんいん） = penyebab; 事例（じれい） = contoh kasus; 方法（ほうほう） = cara; metode; 予防（よぼう） = pencegahan; 工場（こうじょう） = pabrik; 活動（かつどう） = kegiatan
- Aturan / poin dari materi:
  - KYT adalah latihan agar bisa menyadari bahaya apa ada di mana, tanpa harus mengalaminya sendiri. Sebelum mulai kerja atau belajar pekerjaan baru, pikirkan bahaya tersembunyi, lalu bagaimana mencegah kecelakaannya. Disebut KYT…
  - Bagi pekerja belum terampil, kemampuan menyadari bahaya penting untuk mencegah kecelakaan. Latih kemampuan ini, dan jika menyadari ada bahaya di tempat kerja, laporkan ke penanggung jawab.
  - Mengetahui kasus kecelakaan di industri makanan dan minuman sangat penting. Pelajari kasus yang diperkenalkan perusahaan, dan bekerjalah agar tidak menimbulkan atau mengalami kecelakaan yang sama.

### Hari 17: Studi kasus dan pencegahan
- Sumber: bab3.json §7 "Contoh Kasus dan Pencegahan"
- Kegiatan: Pilih tindakan pencegahan untuk tiap kasus.
- Kosakata: 症状（しょうじょう） = gejala; 対策（たいさく） = tindakan pencegahan; 検査（けんさ） = pemeriksaan; inspeksi; 通路（つうろ） = jalur jalan; lorong; 停止（ていし） = berhenti; penghentian; 十分（じゅうぶん） = cukup; memadai; 工程（こうてい） = proses; tahapan kerja; 両手（りょうて） = kedua tangan; 転倒（てんとう） = jatuh (terpeleset/tersandung); 鉄板（てっぱん） = loyang/pelat besi
- Aturan / poin dari materi:
  - Jangan meninggalkan barang di jalur, termasuk barang kerja.
  - Periksa keamanan jalur sebelum mulai kerja.
  - Tombol berhenti tidak ditekan dan tidak dipastikan lini berhenti total.
  - Tekan tombol berhenti dan pastikan berhenti sebelum mulai.

### Hari 18: Pemeriksaan produk
- Sumber: bab2.json §5 "Kebersihan Bahan Baku dan Proses Produksi"; bab2.json §1 "Kebersihan Pangan, Bahaya Fisik dan Kimia"
- Kegiatan: Sortir produk cacat dan benda asing.
- Kosakata: セレウス菌（せれうすきん） = bakteri Bacillus cereus; ソラニン（そらにん） = solanin; 調理器具（ちょうりきぐ） = alat masak; 手洗い（てあらい） = cuci tangan; テストピース（てすとぴーす） = benda uji (test piece); 手袋（てぶくろ） = sarung tangan; 特定原材料（とくていげんざいりょう） = bahan alergen wajib label; 特定原材料に準ずるもの（とくていげんざいりょうにじゅんずるもの） = bahan alergen yang dianjurkan diberi label; ドリップ（どりっぷ） = cairan yang keluar dari daging/ikan beku; ノロウイルス（のろういるす） = norovirus
- Aturan / poin dari materi:
  - Jangan menjejalkan bahan ke kulkas tanpa celah, karena udara dingin tidak bisa berputar. Sebaliknya freezer yang diisi makanan beku 80–90% saling mendinginkan dan hemat listrik. Jangan membiarkan pintu kulkas atau freezer terbuka…
  - Bahan yang lewat 使用期限 tidak boleh dipakai. 使用期限 ditentukan untuk tiap bahan oleh pabrik yang memakai bahan itu.
  - Jangan memotong tempat yang sama dua kali atau lebih.
  - Pastikan bekas potongan dan potongannya cocok.

### Hari 19: Packing dan label
- Sumber: bab2.json §5 "Kebersihan Bahan Baku dan Proses Produksi"; bab2.json §6 "Pengelolaan Higiene dengan HACCP"
- Kegiatan: 3D: isi, timbang, segel, tempel label.
- Kosakata: ＨＡＣＣＰによる衛生管理（はさっぷによるえいせいかんり） = pengelolaan higiene dengan HACCP; ＨＡＣＣＰの７原則（はさっぷのななげんそく） = 7 prinsip HACCP; 微生物（びせいぶつ） = mikroorganisme; 微生物検査（びせいぶつけんさ） = pemeriksaan mikroorganisme; 病原性微生物（びょうげんせいびせいぶつ） = mikroorganisme patogen; 風冷（ふうれい） = pendinginan dengan udara; 包装（ほうそう） = pengemasan; 保管温度（ほかんおんど） = suhu penyimpanan; ボツリヌス菌（ぼつりぬすきん） = bakteri botulinum; 流水（りゅうすい） = air mengalir
- Aturan / poin dari materi:
  - Pastikan jumlah kantong yang dibuka sama dengan jumlah potongan.
  - Pada pencairan dengan air mengalir, pastikan kantong tertutup tidak berlubang atau robek agar bahan tidak hanyut. Jika berlubang, pindahkan ke kantong lain, tutup rapat, baru cairkan.
  - Lemak padat atau bahan pasta keras dihangatkan agar lunak dan mudah dikeluarkan. Penghangatan berlebihan menurunkan mutu, jadi harus diawasi.
  - a. Pencucian peralatan produksi: peralatan untuk memotong, mencampur, memanaskan, mencetak harus sudah dicuci dan bersih. Jika ada air tersisa di alat atau pipa, air itu mungkin tercemar mikroorganisme, jadi cuci lagi atau…

### Hari 20: Puncak: satu shift penuh
- Sumber: bab2.json (seluruh bab: Kebersihan Pangan); bab3.json (seluruh bab: Keselamatan Kerja)
- Kegiatan: 3D lini: masuk, higiene, periksa, produksi, packing, bersihkan, lapor.
- Kosakata: 惣菜製造業（そうざいせいぞうぎょう） = industri lauk siap santap; ゾーニング（ぞーにんぐ） = pembagian zona; 腸炎ビブリオ（ちょうえんびぶりお） = Vibrio parahaemolyticus; 腸管出血性大腸菌（ちょうかんしゅっけつせいだいちょうきん） = E. coli enterohemoragik (O157); 毒素（どくそ） = toksin; トッピング（とっぴんぐ） = topping; ＨＡＣＣＰプラン（はさっぷぷらん） = rencana HACCP; 非加熱調理（ひかねつちょうり） = pengolahan tanpa pemanasan; ヒスタミン（ひすたみん） = histamin; ヒスタミン食中毒（ひすたみんしょくちゅうどく） = keracunan histamin
- Aturan / poin dari materi:
  - Benda asing yang tidak keras seperti serangga, rambut, dan sobekan kertas tidak melukai mulut atau tenggorokan, jadi bukan faktor bahaya fisik. Tetapi makanannya dianggap kotor dan tidak higienis sehingga menimbulkan keluhan…
  - Di Jepang, hukum mewajibkan makanan olahan yang memakai alergen yang sering menimbulkan kasus atau bergejala berat untuk mencantumkannya pada label. Yang wajib dicantumkan disebut “特定原材料”, yang dianjurkan (※) disebut…
  - ● 特定原材料 (wajib dicantumkan), 8 jenis: udang, kepiting, kenari, gandum, soba, telur, susu, kacang tanah
  - Catatan: kenari (くるみ) sejak 9 Maret 2023 dipindah dari yang dianjurkan menjadi wajib.

## Penerbangan (Ground Handling) — `data/latih-ssw/aviation-gh.json`
Sumber: `data/ssw/aviation-gh/`. Pelatih: 高橋[たかはし]さん (グランドスタッフ主任). Puncak hari 20: 3D penanganan pesawat dari datang sampai berangkat.


### Hari 1: Apa itu ground handling
- Sumber: bab1.json §1 "Apa itu Ground Handling & Proses Kerja"
- Kegiatan: Tur apron; urut alur kerja dari pesawat datang sampai pergi.
- Kosakata: グランドハンドリング（ぐらんどはんどりんぐ） = ground handling (layanan darat bandara); 航空機（こうくうき） = pesawat terbang; 安全性（あんぜんせい） = keselamatan (sebagai tujuan operasi); 定時性（ていじせい） = ketepatan waktu; 快適性（かいてきせい） = kenyamanan; 機長（きちょう） = kapten pesawat; 整備士（せいびし） = mekanik pesawat; 凹み（へこみ） = penyok (dent); 工程管理（こうていかんり） = manajemen proses kerja; マーシャラー（まーしゃらー） = marshaller (pemandu pesawat parkir)
- Aturan / poin dari materi:
  - Sebelum pesawat tiba, petugas dan GSE (Ground Support Equipment) menunggu di tempat aman yang tidak menghalangi pesawat: mekanik, petugas penumpang, marshaller, petugas penurunan kontainer, operator PBB (Passenger Boarding…
  - Pekerjaan di darat (spot / ramp) yang menyiapkan pesawat: memuat bahan bakar, bagasi, kargo, membersihkan kabin, dll. Disebut グランドハンドリング.
  - Tujuan: pesawat berangkat aman (安全性), tepat waktu (定時性), dan nyaman (快適性).

### Hari 2: Informasi penerbangan dan muatan
- Sumber: bab1.json §2 "Informasi Penerbangan & Muatan"
- Kegiatan: Baca lembar info penerbangan; cocokkan muatan.
- Kosakata: 基本情報（きほんじょうほう） = informasi dasar penerbangan; 便名（びんめい） = nomor penerbangan; 発地（はっち） = tempat asal; 着地（ちゃくち） = tempat tujuan; 駐機場（ちゅうきじょう） = tempat parkir pesawat; 搭載物（とうさいぶつ） = muatan; 機移し（きうつし） = pemindahan langsung muatan antar pesawat; 搭載計画（とうさいけいかく） = rencana muat; 接続搭載物（せつぞくとうさいぶつ） = muatan sambungan (transit); 特殊搭載物（とくしゅとうさいぶつ） = muatan khusus (mis. barang berbahaya)
- Aturan / poin dari materi:
  - Dicek di monitor informasi: FLT (nomor penerbangan), EQT (nomor pesawat/ship number), FRM/TO (asal/tujuan), STA/STD (jadwal tiba/berangkat), SPOT (tempat parkir).
  - Bandara dan maskapai dinyatakan dengan kode 3 huruf / 2 huruf (Reference-1).
  - Untuk 機移し (pemindahan langsung antar pesawat), periksa juga informasi dasar pesawat tujuan. Jika antar maskapai berbeda, info tidak muncul di monitor — tanyakan ke controller.

### Hari 3: Seragam, APD, cuaca
- Sumber: bab8.json §5 "Keselamatan Kerja: Aturan, Cuaca, Seragam & APD"
- Kegiatan: Pakai seragam dan APD; pilih tindakan saat cuaca buruk.
- Kosakata: 保護帽（ほごぼう） = helm pengaman; 熱中症（ねっちゅうしょう） = heatstroke; 耳栓（みみせん） = sumbat telinga; 搭載（とうさい） = memuat (ke pesawat); 運航（うんこう） = operasi penerbangan; 安全（あんぜん） = keselamatan; aman; 正しく（ただしく） = dengan benar; 場所（ばしょ） = tempat; 注意（ちゅうい） = perhatian, hati-hati; 取り（とり） = mengambil; pengambilan
- Aturan / poin dari materi:
  - Aturan operasional pesawat dan aturan keselamatan kerja di ramp wajib ditaati demi "keselamatan nomor satu".
  - Helm wajib saat memuat/menurunkan muatan; tali dagu dipasang dengan benar.
  - Berbagai APD (sarung tangan, sabuk pengaman, helm, topi, sumbat telinga) dipakai sesuai aturan, termasuk saat penanganan tidak biasa seperti kerusakan barang berbahaya atau penyakit menular. Yang diwajibkan aturan harus dipakai.
  - Sumbat telinga / earmuff wajib dipakai benar oleh pekerja ramp yang terpapar bising keras, untuk mencegah tuli akibat bising.

### Hari 4: Prioritas pesawat dan isyarat watchman
- Sumber: bab8.json §2 "Prioritas Pesawat: Visibilitas, Isyarat Watchman, Tanda Keberangkatan"
- Kegiatan: Beri jalan pada pesawat; baca isyarat.
- Kosakata: 車輪止め（しゃりんどめ） = ganjal roda; 制限区域（せいげんくいき） = area terlarang (restricted area bandara); ウォッチマン（うぉっちまん） = watchman (pengawas pergerakan pesawat); 衝突防止灯（しょうとつぼうしとう） = anti-collision light (lampu pencegah tabrakan); 翼端灯（よくたんとう） = lampu ujung sayap; 機体（きたい） = badan pesawat; 誘導（ゆうどう） = pemanduan (pesawat); 障害物（しょうがいぶつ） = rintangan; 点灯（てんとう） = menyala (lampu); 地上（ちじょう） = darat/di tanah
- Aturan / poin dari materi:
  - Di area terlarang (制限区域) pesawat selalu diprioritaskan; kendaraan apa pun tidak boleh menghalangi operasinya.
  - Saat pesawat taxi, dalam 40 m di depannya tidak boleh ada kendaraan/rintangan bila tidak ada pemandu marshaller.
  - Watchman mengawasi dan memandu pesawat ke tempat tujuan bersama petugas lain (kru, mekanik, marshaller, pengemudi traktor tarik, dll.) lewat gerakan dan isyarat dasar (mis. all clear, berhenti darurat). Gerakan harus seragam…

### Hari 5: Zona bahaya mesin
- Sumber: bab8.json §3 "Zona Bahaya Mesin: Blast (Exhaust) dan Intake (Inlet)"
- Kegiatan: Tandai area blast dan intake; jangan masuk.
- Kosakata: 危険区域（きけんくいき） = area bahaya; ブラスト（ぶらすと） = blast (semburan gas buang mesin); インテーク（いんてーく） = intake (sisi hisap udara mesin); 作業（さぎょう） = pekerjaan, operasi; 確認（かくにん） = pengecekan; 前に（まえに） = di depan; sebelumnya; 空気（くうき） = udara; 近く（ちかく） = dekat; 見え（みえ） = tampilan; kelihatan; 排気（はいき） = gas buang
- Aturan / poin dari materi:
  - Perhatian! Jika topi terbang saat bekerja, jangan sekali-kali mengambilnya dengan mendekati depan mesin: bisa terhisap. Pastikan dulu tidak ada benda di tubuh/sekitar yang bisa terhisap, dan pahami zona bahaya.
  - Saat mesin pesawat hidup di darat ada zona bahaya dari blast (semburan buang / EXHAUST) dan intake (hisapan / INLET).
  - Masalah blast jet adalah suhu dan kecepatan angin, keduanya berbahaya bagi tubuh. Blast tidak terlihat; angin 25 m/s setara topan dan bisa menerbangkan orang.

### Hari 6: Mengemudi dan memandu kendaraan
- Sumber: bab8.json §6 "Mengemudi Kendaraan & Memandu Kendaraan"; bab8.json §9 "Referensi: Marka Jalur Kendaraan & Definisi Area Apron"
- Kegiatan: Ikuti marka jalur; pandu mundur dengan isyarat.
- Kosakata: 誘導者（ゆうどうしゃ） = pemandu kendaraan; 航空局（こうくうきょく） = Biro Penerbangan Sipil; 機材制限区域（きざいせいげんくいき） = ERA: area terlarang bagi peralatan di spot; 機材待機区域（きざいたいきくいき） = ESA: area tunggu peralatan di spot; スポット = spot parkir pesawat; パレット = palet; 貨物（かもつ） = kargo; 荷台（にだい） = bak muatan; 座席（ざせき） = tempat duduk; 機材（きざい） = peralatan
- Aturan / poin dari materi:
  - Pengemudi di area terlarang harus memahami buku panduan mengemudi aman, ikut pelatihan dan lulus ujian Biro Penerbangan Sipil, lalu izin mengemudi tertera di kartu ID standar, dan lulus pelatihan internal perusahaan.
  - Mengemudi dengan hati-hati. Kendaraan/peralatan pada dasarnya tidak boleh lewat atau ditinggal di bawah pesawat; jika diizinkan, hindari kontak dengan pesawat.
  - Saat memasang ke pesawat, waspadai pesawat naik/turun (badan bergerak). Dilarang mengoperasikan naik-turun platform kerja saat kendaraan berjalan.
  - Dilarang membawa pekerja di garpu/palet forklift atau kereta kargo, bak kendaraan (kecuali ada pengamanan), atau selain kursi kendaraan.

### Hari 7: Hiyari-Hatto dan tunjuk-panggil
- Sumber: bab8.json §8 "Pencegahan: Hiyari-Hatto Report & Tunjuk-Panggil"
- Kegiatan: Lapor nyaris celaka; ucapkan 指差呼称.
- Kosakata: 指差呼称（ゆびさしこしょう） = tunjuk-sebut (konfirmasi dengan menunjuk dan menyebut); ヒヤリ・ハット（ひやりはっと） = kejadian nyaris celaka (near-miss); 後ろ（うしろ） = belakang; 状態（じょうたい） = keadaan; 報告（ほうこく） = pelaporan; 実際（じっさい） = kenyataan; praktik sebenarnya; 出し（だし） = kaldu (dashi); mengeluarkan; 出す（だす） = mengeluarkan; 大切（たいせつ） = penting; 情報（じょうほう） = informasi
- Aturan / poin dari materi:
  - Agar bekerja aman tanpa salah, tunjuk bagian yang harus dicek sambil berseru「ヨーシ」.
  - Informasi kesalahan yang nyaris menjadi kecelakaan membantu mencegah kecelakaan/insiden. Karena itu laporan hiyari-hatto (pelaporan dan pengumpulan informasi kesalahan) penting.
  - Kenyataannya kesalahan sering tidak dilaporkan karena malu atau takut dihukum. Agar mudah dilaporkan: ① umpan balik memadai (informasi dibagikan dan ditindaklanjuti), ② suasana kerja terbuka, tidak perlu menyembunyikan kesalahan.

### Hari 8: Alat pengangkut (GSE)
- Sumber: bab2.json §1 "GSE Pengangkutan"
- Kegiatan: Kenali tiap kendaraan dan fungsinya.
- Kosakata: 機側（きそく） = sisi pesawat; バルク（ばるく） = bulk (muatan curah, dimuat manual); 貨物室（かもつしつ） = ruang kargo; トーイング・トラクター（とーいんぐ・とらくたー） = towing tractor; ドーリー（どーりー） = dolly (kereta bawa kontainer/palet); バルク・カート（ばるく・かーと） = bulk cart (kereta muatan curah); ハイリフト・ローダー（はいりふと・ろーだー） = high-lift loader; ベルト・ローダー（べると・ろーだー） = belt loader (konveyor muat bulk); 牽引（けんいん） = menarik, penarikan (towing); 遠心力（えんしんりょく） = gaya sentrifugal
- Aturan / poin dari materi:
  - Towing tractor (TT車): kendaraan penarik kereta non-self-propelled (dolly, cart). Hati-hati: saat belok dolly/cart bisa mendekat karena gaya sentrifugal; rem dolly/cart harus penuh saat dilepas; jangan taruh tangan di ujung tow…
  - Belt loader: konveyor sabuk bertenaga pompa hidrolik untuk bulk. Sebelum menyalakan pastikan tidak ada orang di atas/terlilit sabuk; jangan naik ke sabuk yang berjalan; waspada sarung tangan/sepatu terlilit.
  - Ruang kontainer: bisa memuat ULD langsung; dimuat dengan high-lift loader. Terbagi dua (depan dan belakang sayap).

### Hari 9: Memuat dan menurunkan ULD
- Sumber: bab2.json §2 "Persiapan & Memuat/Menurunkan ULD"
- Kegiatan: 3D: urutan naikkan kontainer dan kunci.
- Kosakata: 作業責任者（さぎょうせきにんしゃ） = penanggung jawab kerja; 役割分担（やくわりぶんたん） = pembagian peran; 搭降載（とうこうさい） = memuat dan menurunkan muatan; 翼下（よくか） = bawah sayap; 連結（れんけつ） = menyambung, sambungan; 到着便（とうちゃくびん） = penerbangan kedatangan; 作業員（さぎょういん） = pekerja; 責任者（せきにんしゃ） = penanggung jawab; 準備（じゅんび） = persiapan; 伝え（つたえ） = penyampaian; tradisi lisan
- Aturan / poin dari materi:
  - Siap 10–5 menit sebelum pesawat tiba. Untuk keberangkatan, bawa muatan agar tepat waktu mulai kerja.
  - Sebelum traktor melepas, cek: kunci pintu ULD dan tag ULD, kunci stopper dolly, sambungan traktor–dolly.
  - Jangan lewat di bawah sayap. Bila terpaksa (ruang kargo belakang): lihat ke belakang, cek kiri-kanan dan sayap, jalan sangat pelan, dan lakukan dengan 指差呼称 (tunjuk-sebut).

### Hari 10: Muatan bulk
- Sumber: bab2.json §3 "Memuat Bulk & Menangani Muatan"
- Kegiatan: Susun bagasi sesuai berat dan label rapuh.
- Kosakata: 積み残し（つみのこし） = muatan tertinggal; 手荷物（てにもつ） = bagasi tangan / bagasi penumpang; 貨物識別ラベル（かもつしきべつらべる） = label identifikasi kargo; 荷崩れ（にくずれ） = muatan roboh; ラベル = label; 合図（あいず） = isyarat; カート = troli; 指示（しじ） = instruksi; 従い（したがい） = mengikuti; sesuai; 重い（おもい） = berat
- Aturan / poin dari materi:
  - Setelah bagasi dimuat, kedua petugas menghitung jumlah; jika tidak cocok hitung ulang. Kehilangan, kotor, rusak, salah muat tidak boleh terjadi.
  - Selesai: periksa ruang kargo, sekitar belt loader, isi ULD/cart; pastikan tidak ada yang tertinggal dengan tunjuk-sebut. Pintu ULD/cart jangan langsung ditutup sampai beberapa orang memeriksa.
  - Tangani dengan hati-hati. Muat di posisi yang ditentukan, jangan di tempat lain.
  - Susun stabil agar tidak roboh: tumpuk menyilang; yang berat di bawah, yang mudah pecah di atas; barang tidak stabil/mesin presisi di-tie-down di posisi stabil; jangan menyisakan ruang kosong.

### Hari 11: Bagasi sambungan
- Sumber: bab2.json §4 "Pemindahan Bagasi Sambungan (手荷物機移し)"
- Kegiatan: Pisahkan bagasi transfer.
- Kosakata: 最小接続時間（さいしょうせつぞくじかん） = waktu transit minimum (MCT); 完了報告（かんりょうほうこく） = laporan selesai; 航空会社（こうくうがいしゃ） = maskapai penerbangan; 決まって（きまって） = selalu; 必要（ひつよう） = perlu; 短い（みじかい） = pendek; 個数（こすう） = jumlah buah; 照合（しょうごう） = pencocokan; 終（おわり） = akhir; selesai; 乗り（のり） = menaiki (bentuk sambung)
- Aturan / poin dari materi:
  - Setelah pemindahan bagasi selesai, cocokkan informasi yang dibagikan sebelumnya (nomor penerbangan, jumlah, ship no., tempat parkir) dengan hasil kerja, dan segera laporkan.
  - MCT (Minimum Connecting Time) = waktu minimal untuk transit yang ditentukan tiap bandara/maskapai. Berbeda menurut kombinasi: sesama maskapai, antar maskapai, domestik–domestik, internasional–internasional, domestik–internasional.

### Hari 12: Sortir bagasi
- Sumber: bab4.json §1 "Penyortiran Bagasi (手荷物仕分け)"
- Kegiatan: Sortir menurut tag tujuan.
- Kosakata: 手荷物仕分け（てにもつしわけ） = penyortiran bagasi; クレーム・タグ（くれーむ・たぐ） = claim tag (tanda terima bagasi); ハンディターミナル（はんでぃたーみなる） = handheld terminal (HHT); 誤搭載（ごとうさい） = salah muat; 取扱注意（とりあつかいちゅうい） = tangani dengan hati-hati; 重量物（じゅうりょうぶつ） = barang berat; コンテナ = kontainer; 仕分け（しわけ） = pemilahan; 重量（じゅうりょう） = berat; 決め（きめ） = ketentuan; keputusan
- Aturan / poin dari materi:
  - Tag khusus: 取扱注意 (butuh penanganan hati-hati), ペット (taruh di tempat teduh berangin), 重量物 (jangan memaksakan, bahaya pinggang).
  - Bagasi yang dititipkan saat check-in diberi claim tag dan dikirim dengan konveyor ke tempat sortir menurut maskapai dan tujuan; di sana disusun ke kontainer/bulk cart menurut kota transit, kelas, dan tag bagasi khusus.
  - HHT (Handheld Terminal): pemindai nirkabel untuk membaca barcode tag bagasi/kontainer dan menghubungkannya ke BRS maskapai secara real-time; layar menampilkan nomor penerbangan, tujuan, kelas. Cek layar secara visual untuk…

### Hari 13: Sortir kargo dan barang berbahaya
- Sumber: bab4.json §2 "Penyortiran Kargo (貨物仕分け)"; bab8.json §4 "Barang Berbahaya, Weight & Balance, Keamanan Penerbangan"
- Kegiatan: Kenali label bahaya; pisahkan.
- Kosakata: 貨物仕分け（かもつしわけ） = penyortiran kargo; 航空貨物（こうくうかもつ） = kargo udara; 行先タグ（ゆきさきたぐ） = tag tujuan; ケアマーク（けあまーく） = care mark (tanda penanganan); 生鮮食料品（せいせんしょくりょうひん） = makanan segar; こわれもの = barang pecah belah; 水濡れ厳禁（みずぬれげんきん） = dilarang kena air; 天地無用（てんちむよう） = jangan dibalik; 貨物運送約款（かもつうんそうやっかん） = perjanjian angkutan kargo; 荷送人（におくりにん） = pengirim barang
- Aturan / poin dari materi:
  - 取扱注意 (jangan diberi benturan; mesin presisi), こわれもの (mudah pecah; kaca/keramik), 水濡れ厳禁 (lindungi dari air; komponen elektronik), 天地無用 (jangan dibalik/ditumpuk menyamping), 上積み制限 (batas jumlah tumpukan; mis. maks. 6 tingkat).
  - Forklift bandara: mesin atau motor listrik; lebih berat dan bertenaga dari mobil seukuran. Jangan masuk di bawah garpu / muatan yang terangkat, jangan mendekat dalam 1,5 m dari garpu yang bergerak, jangan di belakang forklift…
  - Membawa bahan peledak, mudah terbakar, senjata api/tajam ke pesawat dilarang hukum (kecuali pengecualian), karena bisa meledakkan/merusak pesawat.
  - Karena itu ada aturan seperti pemeriksaan keamanan (X-Ray) dan kewajiban pengangkut memastikan isi kargo dengan pengirim.

### Hari 14: Air minum dan toilet pesawat
- Sumber: bab3.json §1 "Water Service (Air Minum)"; bab3.json §2 "Lavatory Service (Toilet)"
- Kegiatan: Urutan servis; jangan tertukar alat air dan toilet.
- Kosakata: 給水（きゅうすい） = pengisian air; 排水（はいすい） = pengurasan air; 給水車（きゅうすいしゃ） = mobil air (water car); 排水車（はいすいしゃ） = mobil pengurasan air; 飲料水（いんりょうすい） = air minum; 汚水（おすい） = air kotor; 汚水車（おすいしゃ） = mobil toilet (lavatory car); 殺菌消臭剤（さっきんしょうしゅうざい） = disinfektan dan penghilang bau; ホース = selang; 機種（きしゅ） = tipe pesawat
- Aturan / poin dari materi:
  - Mengisi tangki air di badan pesawat sebelum terbang untuk air minum dan cuci tangan. Jumlah air berbeda menurut tujuan, tipe pesawat, tanggal berangkat → cek informasi dasar; bila jumlah ditentukan, cek dengan water level gauge.
  - Setelah mengisi: tutup valve pengisian dan overflow valve, lepas selang, pastikan tidak ada kebocoran dari lubang pengisian, lalu tutup access panel. Bocoran bisa membeku di ketinggian menjadi es dan merusak komponen atau jatuh…
  - Water car (給水車): tangki ± 4.000 L, selang, alat pengisi (tekanan maks. 3,0 kg/㎡); umumnya self-propelled. Drain water car (排水車): menguras air minum di pesawat karena air tidak boleh disimpan lebih dari 1 hari → diganti tiap malam.
  - Perhatian: saat melepas selang jangan menumpahkan air kotor ke spot — spot bisa tidak dapat dipakai sampai dibersihkan.

### Hari 15: Pendingin kabin dan GPU
- Sumber: bab3.json §3 "Pendingin Kabin (Low-pressure Air)"; bab3.json §4 "Listrik Darat (GPU)"
- Kegiatan: Sambung dan lepas berurutan.
- Kosakata: 機内空調（きないくうちょう） = pendingin udara kabin; 地上空調供給設備（ちじょうくうちょうきょうきゅうせつび） = fasilitas pasokan AC darat; 地上電源（ちじょうでんげん） = listrik darat (GPU); 補助動力装置（ほじょどうりょくそうち） = APU (Auxiliary Power Unit); 脱炭素（だつたんそ） = dekarbonisasi; スイッチ = saklar; 飛行機（ひこうき） = pesawat terbang; 使い（つかい） = disuruh pergi; pesuruh; 入れ（いれ） = memasukkan; wadah; 地面（じめん） = permukaan tanah
- Aturan / poin dari materi:
  - Sebelum mengoperasikan, pastikan pintu pesawat terbuka (sebagai jalan keluar udara).
  - Saat menyambung/melepas, pastikan keselamatan sekitar dan kondisi soket pesawat; ikuti prosedur.
  - Langkah: ① cek tegangan/frekuensi ② buka panel listrik eksternal pesawat ③ sambung kabel dan pasang fitting belt ④ ON-kan saklar pasokan ⑤ pastikan lampu CONNECTED dan NOT IN USE menyala.

### Hari 16: Pembersihan dan perlengkapan kabin
- Sumber: bab5.json §1 "Pembersihan Kabin (機内清掃)"; bab5.json §2 "Perlengkapan Kabin (客室用品の搭降載)"
- Kegiatan: Bersihkan baris kursi; isi perlengkapan.
- Kosakata: 機内清掃（きないせいそう） = pembersihan kabin; 飛行間作業（ひこうかんさぎょう） = pekerjaan antar penerbangan; 飛行後作業（ひこうごさぎょう） = pekerjaan setelah penerbangan; 国際線（こくさいせん） = rute internasional; 国内線（こくないせん） = rute domestik; 座席ポケット（ざせきぽけっと） = kantong kursi; 安全のしおり（あんぜんのしおり） = kartu petunjuk keselamatan; 忘れ物（わすれもの） = barang tertinggal; 不審物（ふしんぶつ） = benda mencurigakan; ギャレー（ぎゃれー） = galley (dapur pesawat)
- Aturan / poin dari materi:
  - Titik pembersihan antar-penerbangan: *Kursi* — rapikan sabuk sesuai bentuk maskapai (八の字型/一文字型), isi kantong kursi (majalah, kartu keselamatan, kantong muntah), ganti yang kotor/rusak, cek sampah/barang tertinggal/barang…
  - WAJIB: kartu keselamatan (安全のしおり) harus ada di semua kursi, sesuai tipe pesawat, judul menghadap depan. Barang tertinggal (dompet, HP, paspor) → lapor lewat penanggung jawab dengan jalur yang ditentukan, sebut lokasi temuan.…
  - Pekerjaan gudang (庫内作業): standar muat berbeda menurut tipe, rute, jumlah kursi → cek jenis & jumlah, masukkan ke kit per penerbangan, cek ulang sebelum diangkut.
  - Memasang kendaraan ke pesawat: pemandu ditempatkan; kendaraan berhenti di posisi lalu outrigger dikembangkan; bak dinaikkan dengan lantai bak sedikit di bawah lantai kabin (karena pesawat turun saat dimuati kargo/bahan bakar,…

### Hari 17: Pengisian bahan bakar
- Sumber: bab6.json §1 "Pengisian Bahan Bakar"
- Kegiatan: Periksa keselamatan dan urutan pengisian.
- Kosakata: 給油（きゅうゆ） = pengisian bahan bakar; 航空燃料（こうくうねんりょう） = bahan bakar penerbangan; 燃料搭載（ねんりょうとうさい） = pemuatan bahan bakar; 燃料オーダー（ねんりょうおーだー） = fuel order (jumlah BBM yang diminta); 代替空港（だいたいくうこう） = bandara alternatif; 予備燃料（よびねんりょう） = bahan bakar cadangan; 静電気（せいでんき） = listrik statis; 整備（せいび） = perawatan; 付け（つけ） = dipasangi; (tanggal) per; 入れる（いれる） = memasukkan
- Aturan / poin dari materi:
  - Pengisian bahan bakar sebenarnya bagian dari pekerjaan perawatan maskapai: prosedur mengikuti manual maskapai, kualifikasi petugas disertifikasi maskapai (atau perusahaan minyak yang ditunjuk), dan pemeriksaan akhir dilakukan…
  - Fueler (フューエラー): truk bahan bakar dengan tangki avtur, pompa, flow meter, filter. Servicer (サービサー): truk dengan flow meter, filter, selang — dipakai pada sistem hydrant.
  - Pesawat tidak diisi penuh kecuali penerbangan sangat jauh/khusus, karena bahan bakar yang dibawa menambah berat sehingga konsumsi mesin juga naik. Jumlah dari maskapai dibagi ke tiap tangki.

### Hari 18: Layanan penumpang dan kode bandara
- Sumber: bab7.json §1 "Layanan Keberangkatan"; bab7.json §2 "Kedatangan, Transit, Special Assistance, Irregular"; bab7.json §3 "Kode Bandara 3 Huruf / Maskapai 2 Huruf"
- Kegiatan: Layani check-in dan penumpang khusus; tebak kode.
- Kosakata: 旅客（りょかく） = penumpang; 搭乗券（とうじょうけん） = boarding pass; 預け入れ手荷物（あずけいれてにもつ） = bagasi tercatat; 搭乗口（とうじょうぐち） = pintu keberangkatan (gate); 乗り継ぎ（のりつぎ） = transit, sambung penerbangan; 車椅子（くるまいす） = kursi roda; 診断書（しんだんしょ） = surat keterangan dokter; 空港（くうこう） = bandara; 搭乗（とうじょう） = naik pesawat (boarding); 行先（ゆきさき） = tujuan
- Aturan / poin dari materi:
  - Sebelum boarding: briefing dengan awak kabin (jumlah penumpang, penumpang butuh bantuan, transit, kesiapan pesawat); cek PBB dan konter; cek bagasi kabin yang melebihi ukuran.
  - Internasional: cek tiket, paspor, visa / otorisasi perjalanan elektronik. Domestik: tiket dan tanda pengenal. Cocokkan data reservasi dengan dokumen; cek masa berlaku paspor dan syarat masuk negara tujuan.
  - Penentuan kursi sesuai permintaan (jendela/lorong, kursi roda, anak) dan penerbitan boarding pass (nama, jam, tujuan, nomor penerbangan, gate, nomor kursi).

### Hari 19: Kualitas dan keseimbangan muatan
- Sumber: bab8.json §4 "Barang Berbahaya, Weight & Balance, Keamanan Penerbangan"; bab8.json §7 "Kualitas Transportasi Udara & Dasar Cara Kerja"
- Kegiatan: Atur posisi muatan; pilih cara kerja yang benar.
- Kosakata: 危険物（きけんぶつ） = barang berbahaya; 保安検査（ほあんけんさ） = pemeriksaan keamanan penerbangan; 重量超過（じゅうりょうちょうか） = kelebihan berat; 標準IDカード（ひょうじゅんあいでぃーかーど） = kartu ID standar (untuk masuk area terlarang); 乗客（じょうきゃく） = penumpang; 手続き（てつづき） = prosedur/pengurusan; 機内（きない） = di dalam pesawat; 運送事業者（うんそうじぎょうしゃ） = pelaku usaha angkutan; 時間（じかん） = waktu; 飛ばす（とばす） = menerbangkan
- Aturan / poin dari materi:
  - Memastikan berat akurat dan tidak melebihi batas diwajibkan oleh peraturan pelaksana UU Penerbangan. Saat cuaca buruk/angin lawan kuat perlu BBM ekstra, kadang penumpang harus dikurangi.
  - Karena itu jumlah penumpang, jumlah bagasi, berat kargo, dan jumlah air terisi harus dilaporkan pasti ke bagian operasi. Berat total = berat kosong + muatan (peralatan, kru, BBM, air, muatan berbayar: penumpang, bagasi, kargo).
  - Pemeriksaan keamanan penumpang, bagasi kabin, dan bagasi tercatat mencegah pembajakan dan peledakan. Jika jumlah penumpang yang check-in dan yang naik tidak cocok, harus ditangani sesuai aturan.
  - Bahan peledak bisa dibawa dalam bentuk komponen/zat kimia; bila ditemukan (mis. saat bersih-bersih kabin), segera lapor penanggung jawab dan turunkan. Perkakas juga dilarang dibawa masuk. Petugas yang masuk area terlarang wajib…

### Hari 20: Puncak: tangani satu pesawat
- Sumber: bab1.json §1 "Apa itu Ground Handling & Proses Kerja"; bab2.json (seluruh bab: Pekerjaan Pengangkutan (搬送作業)); bab3.json (seluruh bab: Pekerjaan Badan Pesawat (機体作業))
- Kegiatan: 3D dengan pesawat: pandu, turunkan, servis, muat, lepas pengganjal, lambaikan.
- Kosakata: 搭乗橋（とうじょうきょう） = jembatan boarding (PBB); 牽引車（けんいんしゃ） = kendaraan penarik (towing); 前脚（まえあし） = roda depan (nose gear); 地上支援機材（ちじょうしえんきざい） = peralatan pendukung darat (GSE); 出発便（しゅっぱつびん） = penerbangan keberangkatan; 出発時刻（しゅっぱつじこく） = jam keberangkatan; 係員（かかりいん） = petugas; 重心（じゅうしん） = titik berat; 飛ぶ（とぶ） = Terbang/jatuh; 行う（おこなう） = melakukan
- Aturan / poin dari materi:
  - Keselamatan: sampaikan ke kapten informasi barang berbahaya, berat muatan, dan posisi titik berat; jika menemukan kerusakan/penyok (Dent) pada badan pesawat, laporkan ke mekanik.
  - Ketepatan waktu: kerjakan persiapan sesuai waktu yang ditetapkan. Kenyamanan: bersihkan kabin.
  - IATA menyusun standar kontrak layanan handling (Airport Handling Manual) bila maskapai menitipkan handling di bandara luar negeri.

## Pertanian — `data/latih-ssw/agriculture.json`
Sumber: `data/ssw/agriculture/`. Pelatih: 鈴木[すずき]さん (農家). Puncak hari 20: 3D panen dan kirim.


### Hari 1: Kenalan dengan pertanian Jepang
- Sumber: bab1.json §1 "Pertanian di Jepang dan Pertumbuhan Organ Tanaman"
- Kegiatan: Tur lahan; organ tanaman.
- Kosakata: 稲（いね） = padi; 野菜（やさい） = sayuran; 果樹（かじゅ） = pohon buah; 光合成（こうごうせい） = fotosintesis; 呼吸（こきゅう） = pernapasan; 蒸散（じょうさん） = transpirasi; 栄養成長（えいようせいちょう） = pertumbuhan vegetatif; 生殖成長（せいしょくせいちょう） = pertumbuhan generatif
- Aturan / poin dari materi:
  - Sebelum masuk Jepang: seminggu sebelumnya jangan menyentuh hewan ternak; seminggu setelah masuk jangan memasuki kandang; jangan bawa pakaian/sepatu kerja kotor dari luar negeri; produk daging tanpa sertifikat inspeksi tidak boleh…
  - Padi: ada padi Asia dan padi Afrika. Padi Asia terbagi Indica dan Japonica; yang dibudidayakan di Jepang kebanyakan Japonica. Buah padi tanpa kulit sekam = beras.
  - Sayuran: sayuran akar (bagian akar/umbi), daun, dan buah. Dengan fasilitas dan bahan penutup, sayuran sejenis dapat dihasilkan sepanjang tahun (budidaya sepanjang tahun).

### Hari 2: Perkakas dan tangga
- Sumber: bab2.json §4 "Perkakas dan Tangga"
- Kegiatan: Kenali perkakas; cara pakai tangga aman.
- Kosakata: 脚立（きゃたつ） = tangga lipat (kaki tiga); のこぎり = gergaji; はさみ = gunting; 手入れ（ていれ） = perawatan; 安全（あんぜん） = keselamatan
- Aturan / poin dari materi:
  - Periksa sebelum dipakai dan rawat setelah dipakai.
  - Bekerja dengan berdiri di anak tangga; jangan menaiki atau menunggangi papan atas.
  - Dilarang membungkuk dari tiang penyangga kaki tiga.

### Hari 3: Mesin pertanian aman
- Sumber: bab2.json §1 "Pemakaian Mesin Pertanian yang Aman"
- Kegiatan: Periksa sebelum jalan; matikan mesin sebelum membersihkan.
- Kosakata: 農業機械（のうぎょうきかい） = mesin pertanian; 点検（てんけん） = pemeriksaan; トラクター（とらくたー） = traktor; ブレーキ（ぶれーき） = rem; 運転免許（うんてんめんきょ） = SIM; 草刈機（くさかりき） = mesin pemotong rumput; エンジン（えんじん） = mesin/engine
- Aturan / poin dari materi:
  - Pemeriksaan harian dilakukan sebelum, selama, dan setelah pengoperasian. Saat memeriksa, pastikan mesin berhenti (kecuali memeriksa gerakan mesin yang sedang jalan).
  - Dilarang mengoperasikan mesin setelah minum alkohol.
  - Pahami dulu cara menjalankan, rem, dan menghentikan mesin dengan membaca panduannya.

### Hari 4: Tanam benih dan pembibitan
- Sumber: bab1.json §2 "Tata Tanam, Penanaman Benih, Pembibitan, dan Penanaman"
- Kegiatan: 3D tanam benih; pindah bibit.
- Kosakata: 播種（はしゅ） = penanaman benih; 間引き（まびき） = penjarangan; 育苗（いくびょう） = pembibitan; 定植（ていしょく） = penanaman bibit di lahan; 直まき（じかまき） = penanaman benih langsung; 発芽（はつが） = perkecambahan; 移植機（いしょくき） = transplanter; 苗（なえ） = bibit
- Aturan / poin dari materi:
  - Tata cara penanaman: jenis tanaman dan urutan budidaya di lahan. Tipe penanaman: perbedaan waktu/cara budidaya pada satu jenis (mis. kol ditanam musim semi/panas/gugur; timun/tomat budidaya dipercepat atau diperlambat dibanding…
  - Penanaman benih: benih butuh air, suhu sesuai, dan oksigen (3 syarat bertunas), terpenuhi dengan menutupnya tanah.
  - Fotoblastik positif: mudah bertunas bila kena cahaya → tutup tanah tipis. Fotoblastik negatif → tutup tanah tebal.

### Hari 5: Menyiram
- Sumber: bab1.json §3 "Penyiraman Air"
- Kegiatan: Atur waktu dan jumlah air.
- Kosakata: 水やり（みずやり） = menyiram; じょうろ = gembor; スプリンクラー（すぷりんくらー） = sprinkler; 点滴（てんてき） = tetes; 根腐れ（ねぐされ） = akar busuk; 畝（うね） = bedengan; 朝（あさ） = pagi; 夕方（ゆうがた） = sore
- Aturan / poin dari materi:
  - Siram dengan melihat kondisi tanaman dan tanah. Kebutuhan air berbeda menurut suhu dan kelembapan. Berlebihan → akar membusuk. Terutama pagi dan sore; hindari siang hari musim panas.
  - Dari atas: selang, gembor, sprinkler, tube. Di pangkal tanaman: tube tetes — menghemat air. Di alur: mengalirkan air, butuh air banyak.
  - Alat: mulut gembor, sprinkler, tube penyiram, tube penyiram tetes (irigasi tetes).

### Hari 6: Tanah dan pH
- Sumber: bab1.json §4 "Tanah: Tekstur, Jenis, Remah, dan Tiga Fase"; bab1.json §5 "Kesuburan Tanah, pH, dan Penanaman Berurutan"
- Kegiatan: Kenali tekstur; baca pH.
- Kosakata: 粘土（ねんど） = tanah liat; 砂（すな） = pasir; 壌土（じょうど） = geluh; 団粒構造（だんりゅうこうぞう） = struktur remah; 黒ボク土（くろぼくど） = andosol; 腐植（ふしょく） = humus; 三相分布（さんそうぶんぷ） = tiga fase tanah; 排水（はいすい） = pembuangan air; 地力（ちりょく） = kesuburan tanah; 耕うん（こううん） = pembajakan
- Aturan / poin dari materi:
  - Lempung ≥50%: tampung nutrisi baik, pembuangan air tidak baik.
  - Geluh lempung 37,5–50%: nutrisi baik, air kurang baik.
  - Geluh 25–37,5%: nutrisi baik, air baik.

### Hari 7: Pupuk
- Sumber: bab1.json §6 "Pupuk dan Pemupukan"
- Kegiatan: Pilih pupuk dan waktu pemupukan.
- Kosakata: 肥料（ひりょう） = pupuk; 窒素（ちっそ） = nitrogen; リン酸（りんさん） = fosfor; カリ（かり） = kalium; 堆肥（たいひ） = kompos; 有機肥料（ゆうきひりょう） = pupuk organik; 元肥（もとごえ） = pemupukan dasar; 追肥（ついひ） = pemupukan tambahan
- Aturan / poin dari materi:
  - Pemupukan dasar: sebelum tanam, terutama pupuk lepas lambat. Pemupukan tambahan: sesuai pertumbuhan, pupuk kerja cepat; pupuk cair juga bisa disemprot ke daun.
  - Jangan langsung menyentuh biji dan akar (menyebabkan layu).
  - 16 unsur esensial. Tiga zat pupuk: N (nitrogen), P (fosfor), K (kalium).

### Hari 8: Bedengan, pangkas, ikat
- Sumber: bab1.json §7 "Bedengan, Pemangkasan, Penyerbukan, Pengikatan, dan Panen"
- Kegiatan: Buat bedengan; pangkas tunas.
- Kosakata: 畝立て（うねたて） = pembentukan bedengan; 摘心（てきしん） = pemangkasan tunas ujung; わき芽かき（わきめかき） = pemangkasan tunas samping; 摘果（てきか） = pemangkasan buah; 人工授粉（じんこうじゅふん） = penyerbukan buatan; 誘引（ゆういん） = pengikatan; 収穫（しゅうかく） = pemanenan; 予冷（よれい） = pra-pendinginan
- Aturan / poin dari materi:
  - Bedengan: media tanah ditimbun untuk memperbaiki pembuangan air dan ventilasi. Pada lahan air tanah tinggi buat bedengan tinggi. Istilah: lebar bedengan, tinggi bedengan, alur, lebar media. Alat: cangkul, traktor dengan mesin…
  - Pemangkasan tunas ujung: memotong tajuk batang agar nutrisi menyebar ke daun/buah dan memudahkan pengelolaan. Tunas samping (dari ketiak daun) dihilangkan agar tidak lebat berlebih. Pemangkasan daun membuang daun sakit/berlebih…
  - Pemangkasan tunas/bunga/buah: membuang yang berlebih, cacat, atau terserang hama agar nutrisi terkonsentrasi → buah berkualitas (juga pada semangka, melon, tomat).

### Hari 9: Hama, gulma, mulsa
- Sumber: bab1.json §8 "Bahan Penutup serta Pengendalian Hama dan Gulma"
- Kegiatan: Temukan hama; cabut gulma.
- Kosakata: マルチ（まるち） = mulsa; トンネル（とんねる） = sungkup terowongan (penutup tanaman); 殺菌剤（さっきんざい） = fungisida; 殺虫剤（さっちゅうざい） = insektisida; 除草剤（じょそうざい） = herbisida; 雑草（ざっそう） = gulma; 天敵（てんてき） = musuh alami; 防虫ネット（ぼうちゅうねっと） = jaring anti serangga
- Aturan / poin dari materi:
  - Membran bekas diminta ditangani ahli; dilarang dibakar di lahan (gas berbahaya).
  - Cegah benih gulma terbawa; cabut sebelum menghasilkan benih.
  - Herbisida: gunakan yang manjur untuk jenis gulmanya; dilarang di tanaman yang tidak terdaftar; patuhi standar pemakaian; alat herbisida tidak boleh dipakai untuk hama; pakai nosel/penutup khusus agar tidak terbang (drift).

### Hari 10: Pestisida, listrik, bahan bakar
- Sumber: bab2.json §2 "Penyemprotan Pestisida"; bab2.json §3 "Listrik dan Bahan Bakar"
- Kegiatan: Pakai APD semprot; simpan bahan bakar.
- Kosakata: 農薬（のうやく） = pestisida; 防護服（ぼうごふく） = pakaian pelindung; ゴム手袋（ごむてぶくろ） = sarung tangan karet; 散布（さんぷ） = penyemprotan; 希釈（きしゃく） = pengenceran; 使用基準（しようきじゅん） = standar pemakaian; 飛散（ひさん） = terbang/drift; 電源（でんげん） = sumber listrik; 感電（かんでん） = sengatan listrik; 燃料（ねんりょう） = bahan bakar
- Aturan / poin dari materi:
  - Dilarang sarung tangan kain (gunte) karena bisa basah.
  - Patuhi standar pemakaian (konsentrasi, frekuensi, masa, jumlah) dengan membaca label kemasan.
  - Jangan terlalu lama; istirahat cukup. Bila pening atau mual, segera ke dokter.
  - Habiskan larutan yang disiapkan; dilarang membuang sisanya ke saluran air.

### Hari 11: Padi: benih
- Sumber: bab3.json §1 "Benih dan Pembibitan Padi"
- Kegiatan: Seleksi benih dan semai.
- Kosakata: 種籾（たねもみ） = benih padi (gabah benih); 玄米（げんまい） = beras coklat; 胚（はい） = embrio; 胚乳（はいにゅう） = endosperma; 田植機（たうえき） = mesin tanam padi (transplanter); いもち病（いもちびょう） = penyakit blas (blast)
- Aturan / poin dari materi:
  - Mempercepat pertunasan: 30–32°C sebelum semai, sampai bertunas sekitar 1 mm (bentuk dada merpati).
  - Di Jepang umumnya dipakai budidaya tanam pindah dengan mesin transplanter.
  - Benih padi = beras coklat (embrio + endosperma) dan kulit padi. Embrio menjadi daun dan akar; endosperma berisi nutrisi.

### Hari 12: Padi: sawah dan panen
- Sumber: bab3.json §2 "Sawah, Penanaman, dan Pemeliharaan"; bab3.json §3 "Panen, Pengiriman, dan Budidaya Hemat Biaya"
- Kegiatan: Urut dari olah sawah sampai kirim.
- Kosakata: 代かき（しろかき） = pelumpuran; 分げつ（ぶんげつ） = penganakan; 中干し（なかぼし） = pengeringan sawah; 穂肥（ほごえ） = pupuk malai; 入水（にゅうすい） = pemasukan air; 穂（ほ） = malai; コンバイン（こんばいん） = combine (pemanen); 乾燥（かんそう） = pengeringan; 籾摺り（もみすり） = penggilingan sekam; 直播栽培（ちょくはんさいばい） = penyemaian langsung
- Aturan / poin dari materi:
  - Pupuk disebar sebelum pelumpuran; ada juga pemupukan bersamaan tanam.
  - Pupuk tambahan (pupuk malai): nitrogen dan kalium sekitar 15–25 hari sebelum malai keluar.
  - Perlu kerja sama petani padi dan peternak; harga lebih murah sehingga biaya produksi harus ditekan.

### Hari 13: Sayuran ladang: tanaman dan lingkungan
- Sumber: bab4.json §1 "Karakteristik Tanaman yang Dibudidayakan"; bab4.json §2 "Pengelolaan Budidaya: Suhu, Cahaya, Air"
- Kegiatan: Cocokkan tanaman dengan suhu, cahaya, air.
- Kosakata: 葉菜類（ようさいるい） = sayuran daun; 根菜類（こんさいるい） = sayuran akar; 果菜類（かさいるい） = sayuran buah; 工芸作物（こうげいさくもつ） = tanaman industri; サイレージ（さいれーじ） = silase; 芽かき（めかき） = pemangkasan tunas samping; 支柱（しちゅう） = tiang penopang; 最適温度（さいてきおんど） = suhu optimal; 光飽和点（ひかりほうわてん） = titik saturasi cahaya; テンションメーター（てんしょんめーたー） = tensiometer
- Aturan / poin dari materi:
  - Biji-bijian: gandum, barli, gandum hitam, oat; kacang kedelai, kacang merah (kedelai muda = edamame, termasuk sayuran).
  - Ubi-ubian: ubi jalar, kentang (bahan pati); ubi yang dimakan mentah adalah sayuran.
  - Sekitar 150 jenis sayur dibudidayakan di Jepang; terbanyak kentang, ubi jalar, lobak, kol, sawi putih, bawang bombai, wortel, bayam.

### Hari 14: Sayuran ladang: tanam benih
- Sumber: bab4.json §3 "Benih dan Penanaman Benih"
- Kegiatan: 3D tanam di bedengan.
- Kosakata: 好光性種子（こうこうせいしゅし） = benih fotoblastik positif; 嫌光性種子（けんこうせいしゅし） = benih fotoblastik negatif; F1品種（えふわんひんしゅ） = varietas F1; 覆土（ふくど） = penutupan dengan tanah; 固定種（こていしゅ） = varietas bersari bebas
- Aturan / poin dari materi:
  - Tiga syarat pertunasan: air, suhu, oksigen. Air berlebih membuat kekurangan oksigen sehingga tidak bertunas.
  - Fotoblastik positif (mudah bertunas bila terkena cahaya): wortel, letus. Fotoblastik negatif (sulit bila terkena cahaya): lobak, tomat, semangka.
  - Benih punya batas usia; simpan di suhu rendah dan kering.

### Hari 15: Rumah kaca
- Sumber: bab5.json §1 "Tanaman di Rumah Kaca"; bab5.json §2 "Jenis Fasilitas dan Bahan Penutup"; bab5.json §3 "Perlengkapan dalam Fasilitas"
- Kegiatan: Kenali jenis fasilitas dan perlengkapan.
- Kosakata: トマト（とまと） = tomat; イチゴ（いちご） = stroberi; ランナー（らんなー） = geragih (stolon); 単為結果（たんいけっか） = partenokarpi; キク（きく） = krisan; 挿し木（さしき） = setek; ガラス温室（がらすおんしつ） = rumah kaca (glass); パイプハウス（ぱいぷはうす） = rumah plastik rangka pipa; 雨よけ栽培（あめよけさいばい） = budidaya rumah hujan; 塩化ビニル（えんかびにる） = vinil klorida (PVC)
- Aturan / poin dari materi:
  - Tomat (suku Solanaceae): banyak tipe, sepanjang tahun, suka suhu agak tinggi dan cahaya kuat.
  - Stroberi (Rosaceae): bangku tinggi; reproduksi vegetatif lewat geragih (stolon); pembibitan mempercepat diferensiasi pucuk bunga → budidaya dipercepat.
  - Timun (Cucurbitaceae): bunga jantan dan betina, tetapi bisa berbuah tanpa penyerbukan (partenokarpi); budidaya tiang penopang.

### Hari 16: Lingkungan rumah kaca dan hidroponik
- Sumber: bab5.json §4 "Pengelolaan Lingkungan dan Diagnosis"; bab5.json §5 "Hidroponik dan Pembibitan"
- Kegiatan: Atur suhu dan ventilasi.
- Kosakata: 接ぎ木（つぎき） = enten/grafting; 最高最低温度計（さいこうさいていおんどけい） = termometer maksimum-minimum; 湿度（しつど） = kelembapan; 結露（けつろ） = kondensasi; 複合環境制御（ふくごうかんきょうせいぎょ） = kontrol lingkungan majemuk; 節間（せつかん） = ruas/antar ruas; 摂氏（せっし） = Celsius; 養液栽培（ようえきさいばい） = hidroponik; 台木（だいぎ） = batang bawah; セル成型育苗（せるせいけいいくびょう） = pembibitan wadah sel
- Aturan / poin dari materi:
  - Diagnosis pertumbuhan: periksa jumlah daun, panjang antar ruas, tinggi tanaman, warna daun sebelum memberi air atau pupuk.
  - Atur suhu sesuai jenis tanaman: siang ventilasi (kadang pendingin di musim panas); pagi dan malam pemanas.
  - Alat ukur: termometer batang (alkohol berwarna), termometer maksimum-minimum (merkuri; suhu sekarang, maksimum, minimum sejak reset), termometer digital.

### Hari 17: Buah: bibit, sambung, pangkas
- Sumber: bab6.json §1 "Pohon Buah dan Pertumbuhannya"; bab6.json §2 "Bibit dan Penyambungan"; bab6.json §3 "Perapian dan Pemangkasan"
- Kegiatan: Latihan sambung dan pangkas.
- Kosakata: 落葉果樹（らくようかじゅ） = pohon buah peluruh; 常緑果樹（じょうりょくかじゅ） = pohon buah hijau abadi; 花芽（はなめ） = pucuk bunga; 葉芽（はめ） = kuncup daun; 花芽分化（はなめぶんか） = diferensiasi pucuk bunga; ジベレリン（じべれりん） = giberelin; 穂木（ほぎ） = batang atas (entres); 実生（みしょう） = seedling (dari biji); 形成層（けいせいそう） = kambium; 芽接ぎ（めつぎ） = penyambungan tunas
- Aturan / poin dari materi:
  - Kuncup daun mengeluarkan daun; pucuk bunga tempat bunga mekar dan berbuah. Umumnya pucuk bunga terbentuk tahun sebelum berbunga.
  - Pembantu diferensiasi pucuk bunga: kurangi efek nitrogen, jangan banyak pangkas, hindari buah berlebihan, kurangi sedikit air tanah.
  - Cocokkan kambium batang bawah dan atas (kambium tak terlihat, cocokkan bagian luar xilem). Olesi lilin, ikat isolasi, bungkus kantong polietilena; jangan ada celah.

### Hari 18: Buah: penyerbukan sampai kantong
- Sumber: bab6.json §4 "Penyerbukan, Penjarangan, Kantong, dan Panen"; bab6.json §6 "Fasilitas dan Pohon Buah Utama"
- Kegiatan: Jarangkan buah, pasang kantong.
- Kosakata: 摘蕾（てきらい） = pemetikan kuncup bunga; 摘花（てきか） = pemangkasan bunga; 袋かけ（ふくろかけ） = pembungkusan buah dengan kantong; 後熟（こうじゅく） = pematangan tambahan; 改植（かいしょく） = peremajaan (tanam kembali); 温州みかん（うんしゅうみかん） = jeruk unshiu; ふじ = apel Fuji; 巨峰（きょほう） = anggur Kyoho; 甘柿（あまがき） = kesemek manis; 渋柿（しぶがき） = kesemek kelat
- Aturan / poin dari materi:
  - Jeruk unshiu: potong dua kali agar tangkai tidak panjang; jangan menarik buah.
  - Anggur: Kyoho 35%, Delaware 19%, Pione 16%; metode rak; tanpa biji dengan giberelin 2 kali (sebelum dan sesudah mekar).
  - Pemangkasan tunas dan bunga untuk buah berkualitas dan bunga tahun depan.

### Hari 19: Istilah kerja dan alat kebun buah
- Sumber: bab7.json §1 "Istilah Kegiatan Pertanian (A)"; bab7.json §2 "Istilah Kegiatan Pertanian (B)"; bab6.json §7 "Perlengkapan dan Mesin Kebun Buah"
- Kegiatan: Perintah lisan cepat: dengar lalu lakukan.
- Kosakata: 連作障害（れんさくしょうがい） = dampak negatif penanaman berurutan; 輪作（りんさく） = penanaman bergilir; 防風ネット（ぼうふうねっと） = jaring penahan angin; 反射シート（はんしゃしーと） = lembar reflektif; 植物成長調整剤（しょくぶつせいちょうちょうせいざい） = zat pengatur tumbuh; スピードスプレーヤー（すぴーどすぷれーやー） = speed sprayer (SS); モノレール（ものれーる） = monorel; 暗渠排水（あんきょはいすい） = pembuangan air terusan bawah tanah; 催芽（さいが） = mempercepat pertunasan; 選種（せんしゅ） = seleksi benih
- Aturan / poin dari materi:
  - Mempercepat pertunasan (催芽): benih bertunas ±1 mm sehari sebelum semai.
  - Mencegah kulit mengapung, membuat buah tanpa biji, mencegah buah jatuh sebelum panen, mempercepat kematangan, mendorong terbentuknya akar dan ranting (apel dll.).
  - Pemupukan setelah panen (お礼肥): memberi pupuk setelah panen buah untuk menambah nutrisi tersimpan.

### Hari 20: Puncak: panen, sortir, kirim
- Sumber: bab6.json §5 "Tanah, Pupuk, dan Pengiriman"; bab3.json §3 "Panen, Pengiriman, dan Budidaya Hemat Biaya"; bab7.json §3 "Foto Sayuran, Bahan Penutup, dan Buah"
- Kegiatan: 3D panen dengan mesin, sortir, kemas, kirim.
- Kosakata: 石灰（せっかい） = kapur; 飼料用米（しりょうようまい） = beras untuk pakan; 稲WCS（いねだぶりゅーしーえす） = WCS padi (silase seluruh tanaman); お礼肥（おれいごえ） = pemupukan pascapanen; 深耕（しんこう） = pembajakan dalam; CA貯蔵（しーえーちょぞう） = penyimpanan CA; キャベツ（きゃべつ） = kol; ハクサイ（はくさい） = sawi putih; レタス（れたす） = letus; ホウレンソウ（ほうれんそう） = bayam
- Aturan / poin dari materi:
  - Buah diseleksi menurut ukuran, rasa, penampilan. Sitrus: dikeringkan beberapa persen air sebelum simpan. Apel: penyimpanan CA (oksigen dikurangi, CO2 dinaikkan, dingin).
  - Permukaan tanah: ① tanpa gulma, ② hamparan jerami/rumput, ③ selalu dibiarkan berumput, ④ kombinasi. Di lereng, metode ① tidak cocok (tanah mengalir).
  - Konservasi: saluran pembuangan, dinding batu; pembajakan dalam atau zat organik memperbaiki retensi air dan ventilasi.
