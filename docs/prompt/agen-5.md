# Prompt Agen 5: pelatihan SSW 20 hari (8 bidang)

Kamu Agen 5. Bidangmu: auto-maintenance, auto-transport, jaim-machine-metal, linen-supply, railway-track, shipbuilding, logistics, recycling.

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


## Perawatan Mobil — `data/latih-ssw/auto-maintenance.json`
Sumber: `data/ssw/auto-maintenance/`. Pelatih: 清水[しみず]さん (整備士). Puncak hari 20: inspeksi penuh satu mobil.


### Hari 1: Nama bagian: dalam mobil
- Sumber: bab1.json §1 "Di dalam mobil"
- Kegiatan: Ketuk bagian yang disebut.
- Kosakata: 運転席（うんてんせき） = kursi pengemudi; 助手席（じょしゅせき） = kursi penumpang depan; 後部座席（こうぶざせき） = kursi penumpang belakang; バック・ミラー（ばっくみらー） = spion tengah (kabin); エアコンの吹き出し口（えあこんのふきだしぐち） = lubang hembusan AC; カーナビ（かーなび） = navigasi mobil; ハンドル（はんどる） = setir; ホーン（ほーん） = klakson; ウィンカー・レバー（うぃんかーればー） = tuas lampu sein; ライティング・スイッチ（らいてぃんぐすいっち） = saklar lampu
- Aturan / poin dari materi:
  - Ada video; scan kode QR untuk mendengar pengucapan orang Jepang. Nama bisa berbeda di tiap bengkel — tanyakan juga ke rekan kerja.
  - ① 運転席 (うんてんせき · untenseki) — kursi pengemudi; alias/keterangan: ドライバーのせき
  - ② 助手席 (じょしゅせき · joshuseki) — kursi penumpang depan

### Hari 2: Nama bagian: luar mobil
- Sumber: bab1.json §2 "Luar mobil: depan"; bab1.json §3 "Luar mobil: samping"; bab1.json §4 "Luar mobil: belakang"
- Kegiatan: Keliling mobil.
- Kosakata: ボンネット（ぼんねっと） = kap mesin; 前照灯（ぜんしょうとう） = lampu depan; フロント・バンパー（ふろんとばんぱー） = bemper depan; フロント・グリル（ふろんとぐりる） = gril depan; ナンバー・プレート（なんばーぷれーと） = pelat nomor; ワイパー（わいぱー） = wiper; ワイパー・アーム（わいぱーあーむ） = lengan wiper; フロント・ガラス（ふろんとがらす） = kaca depan; 車幅灯（しゃはばとう） = lampu posisi (lebar kendaraan); フォグ・ランプ（ふぉぐらんぷ） = lampu kabut
- Aturan / poin dari materi:
  - ボンネット (ぼんねっと · bonnetto) — kap mesin
  - 前照灯 (ぜんしょうとう · zenshoutou) — lampu depan; alias/keterangan: ヘッドライト
  - フロント・バンパー (ふろんとばんぱー · furonto banpaa) — bemper depan

### Hari 3: Ruang mesin
- Sumber: bab1.json §5 "Di dalam ruang mesin"
- Kegiatan: Buka kap, kenali isi.
- Kosakata: エンジン（えんじん） = mesin; エンジン・オイル（えんじんおいる） = oli mesin; ブレーキ・リザーバ・タンク（ぶれーきりざーばたんく） = tangki cadangan minyak rem; ブレーキ・フルード（ぶれーきふるーど） = minyak rem; ウィンド・ウォッシャ液（うぃんどうぉっしゃえき） = cairan penyemprot kaca; ラジエータ・リザーバ・タンク（らじえーたりざーばたんく） = tangki cadangan radiator; クーラント（くーらんと） = cairan pendingin; 冷却ファン（れいきゃくふぁん） = kipas pendingin; バッテリのターミナル部（ばってりのたーみなるぶ） = bagian terminal aki; バッテリ（ばってり） = aki
- Aturan / poin dari materi:
  - Sebagian foto dan ilustrasi bab ini dipakai dengan izin Kementerian Pertanahan, Infrastruktur, Transportasi dan Pariwisata Jepang (MLIT), dari materi "Cara Pemeriksaan Harian".
  - エンジン (えんじん · enjin) — mesin
  - エンジン・オイル (えんじんおいる · enjin oiru) — oli mesin

### Hari 4: Kaki-kaki dan kolong
- Sumber: bab1.json §6 "Kaki-kaki"; bab1.json §7 "Bagian bawah mobil"
- Kegiatan: Angkat mobil.
- Kosakata: 足回り（あしまわり） = kaki-kaki; タイヤ（たいや） = ban; ホイール（ほいーる） = pelek; ホイール・ナット（ほいーるなっと） = mur roda; エアー・バルブ（えあーばるぶ） = pentil ban; ブレーキ・ディスク（ぶれーきでぃすく） = cakram rem; ブレーキ・ディスク・キャリパ（ぶれーきでぃすくきゃりぱ） = kaliper cakram rem; ブレーキ・パッド（ぶれーきぱっど） = kampas rem cakram; ブレーキ・ドラム（ぶれーきどらむ） = tromol rem; ブレーキ・ホイール・シリンダ（ぶれーきほいーるしりんだ） = silinder roda rem
- Aturan / poin dari materi:
  - ① 足回り (あしまわり · ashimawari) — kaki-kaki; alias/keterangan: 足廻り：車のタイヤとサスペンションのこと
  - ② タイヤ (たいや · taiya) — ban; alias/keterangan: ゴムのところ
  - ③ ホイール (ほいーる · hoiiru) — pelek; alias/keterangan: 金属のところ

### Hari 5: Jenis kendaraan dan istilah bengkel
- Sumber: bab1.json §8 "Jenis kendaraan"; bab1.json §9 "Istilah lain di bengkel"
- Kegiatan: Terima mobil pelanggan.
- Kosakata: エキゾースト・パイプ（えきぞーすとぱいぷ） = pipa gas buang; マフラー（まふらー） = knalpot; フューエル・タンク（ふゅーえるたんく） = tangki bahan bakar; 遮熱板（しゃねつばん） = pelindung panas; セダン（せだん） = sedan; ステーションワゴン（すてーしょんわごん） = station wagon; ワンボックス（わんぼっくす） = mobil satu boks (van); バス（ばす） = bus; トラック（とらっく） = truk; 軽トラ（けいとら） = truk mini (kei truck)
- Aturan / poin dari materi:
  - ③ 定期点検 (ていきてんけん · teikitenken) — pemeriksaan berkala. Keterangan: Di Jepang mobil diperiksa secara berkala dan komponen yang akan memburuk diganti sebelum rusak.
  - Kolom 3: di Jepang semua orang di dalam mobil (pengemudi, penumpang depan, dan belakang) wajib memakai sabuk pengaman. Pengecualian hanya bagi yang dilarang dokter atau ibu hamil, tetapi pada dasarnya semua memakainya.
  - ⑬ ラジオ体操 (らじおたいそう · rajiotaisou) — senam radio. Keterangan: Senam bersama sebelum kerja agar tidak cedera; semua orang Jepang mengenalnya.
  - Di Jepang anak wajib memakai kursi khusus; melanggar berarti pelanggaran lalu lintas.

### Hari 6: Perkakas dasar
- Sumber: bab2.json §1 "Perkakas dasar"
- Kegiatan: Ambil alat yang diminta.
- Kosakata: スパナ（すぱな） = kunci pas; モンキーレンチ（もんきーれんち） = kunci inggris; 眼鏡レンチ（めがねれんち） = kunci ring; スピンナ・ハンドル（すぴんなはんどる） = tangkai putar socket; ソケットレンチ（そけっとれんち） = kunci socket; ディープ・ソケット（でぃーぷそけっと） = socket panjang (deep socket); ラチェット・ハンドル（らちぇっとはんどる） = tangkai ratchet; Tレンチ（てぃーれんち） = kunci T (slide handle); エア・インパクト・レンチ（えあいんぱくとれんち） = kunci impak angin; 電動インパクト・レンチ（でんどういんぱくとれんち） = kunci impak listrik
- Aturan / poin dari materi:
  - ⑮ 普通型ドライバ (ふつうがたどらいば · futsuugatadoraiba) — obeng biasa. Keterangan: Poros hanya sampai tengah gagang; tidak boleh dipukul.
  - ① スパナ (すぱな · supana) — kunci pas
  - ② モンキーレンチ (もんきーれんち · monkiirenchi) — kunci inggris; alias/keterangan: モンキー（正式にはモンキ・レンチ）

### Hari 7: Alat ukur
- Sumber: bab2.json §2 "Alat ukur"
- Kegiatan: Baca hasil ukur.
- Kosakata: ダイス（だいす） = dies; スケール（すけーる） = penggaris; ノギス（のぎす） = jangka sorong; マイクロメータ（まいくろめーた） = mikrometer; ダイヤル・ゲージ（だいやるげーじ） = dial gauge; シックネス・ゲージ（しっくねすげーじ） = feeler gauge (pengukur celah); シャフト = poros; 工場（こうじょう） = pabrik; 名前（なまえ） = nama; 日本語で（にほんごで） = dalam bahasa Jepang
- Aturan / poin dari materi:
  - 43. ダイス (だいす · daisu) — dies. Keterangan: Dipakai membuat ulir luar.
  - 44. スケール (すけーる · sukeeru) — penggaris; alias/keterangan: ものさし
  - 45. ノギス (のぎす · nogisu) — jangka sorong; alias/keterangan: デジタル型とダイヤル型

### Hari 8: Alat periksa mesin, ban, aki
- Sumber: bab2.json §3 "Alat pemeriksaan mesin, ban, aki"
- Kegiatan: Cek aki dan tekanan ban.
- Kosakata: コンプレッション・ゲージ（こんぷれっしょんげーじ） = pengukur kompresi; サーキット・テスタ（さーきっとてすた） = multimeter; バッテリ・クーラント・テスタ（ばってりくーらんとてすた） = penguji aki dan coolant; バッテリ・テスタ（ばってりてすた） = penguji aki; COHCテスタ（しーおーえいちしーてすた） = penguji gas buang CO/HC; オパシ・メータ（おぱしめーた） = opasimeter; スキャンツール（すきゃんつーる） = alat scan; エア・ゲージ（えあげーじ） = pengukur tekanan udara ban; デプス・ゲージ（でぷすげーじ） = pengukur kedalaman alur ban; バッテリー充電器（ばってりーじゅうでんき） = pengisi aki (charger)
- Aturan / poin dari materi:
  - ① コンプレッション・ゲージ (こんぷれっしょんげーじ · konpuresshon geeji) — pengukur kompresi. Keterangan: Mengukur tekanan kompresi mesin.
  - ② サーキット・テスタ (さーきっとてすた · saakitto tesuta) — multimeter. Keterangan: Mengukur arus, tegangan, dan hambatan.
  - ③ バッテリ・クーラント・テスタ (ばってりくーらんとてすた · batteri kuuranto tesuta) — penguji aki dan coolant. Keterangan: Mengukur berat jenis, konsentrasi, dan titik beku cairan aki/coolant.

### Hari 9: Pelumas dan pengangkat
- Sumber: bab2.json §4 "Alat pelumasan dan pengangkat"
- Kegiatan: Pasang dongkrak di titik benar.
- Kosakata: グリースガン（ぐりーすがん） = pistol gemuk; ルブリケータ（るぶりけーた） = lubricator (alat pelumas); ジャッキ（じゃっき） = dongkrak; リフト（りふと） = lift mobil; チェーン・ブロック（ちぇーんぶろっく） = katrol rantai; うま = jack stand (penyangga); ガレージジャッキ = dongkrak garasi; 道具（どうぐ） = alat; 給油（きゅうゆ） = pengisian bahan bakar; 持ち（もち） = daya tahan; membawa
- Aturan / poin dari materi:
  - ① グリースガン (ぐりーすがん · guriisugan) — pistol gemuk
  - ② ルブリケータ (るぶりけーた · ruburikeeta) — lubricator (alat pelumas)
  - ③ ジャッキ (じゃっき · jakki) — dongkrak; alias/keterangan: ガレージジャッキ

### Hari 10: Alat uji dan mesin bengkel
- Sumber: bab2.json §5 "Alat uji kendaraan dan mesin bengkel"
- Kegiatan: Kenali fungsi.
- Kosakata: ラジエータ・キャップ・テスタ（らじえーたきゃっぷてすた） = penguji tutup radiator; ブレーキ・スピード複合機（ぶれーきすぴーどふくごうき） = alat uji gabungan rem dan spidometer; サイドスリップ・ブレーキ・スピード複合試験機（さいどすりっぷぶれーきすぴーどふくごうしけんき） = alat uji gabungan selip samping, rem, dan spidometer; ブレーキ・テスタ（ぶれーきてすた） = alat uji rem; スピードメーター・テスタ（すぴーどめーたーてすた） = alat uji spidometer; サイドスリップ・テスタ（さいどすりっぷてすた） = alat uji selip samping; 騒音計（そうおんけい） = alat ukur kebisingan; ヘッドライト・テスタ（へっどらいとてすた） = penguji lampu depan; ホイール・バランサ（ほいーるばらんさ） = alat balancing roda; タイヤ・チェンジャ（たいやちぇんじゃ） = mesin pasang-lepas ban
- Aturan / poin dari materi:
  - Kolom 6 (jenis bahan bakar): merah = レギュラー (bensin reguler); kuning = ハイオク (bensin oktan tinggi); hijau = 軽油 (solar untuk mobil diesel). Jangan mengisi kei car/mobil bensin dengan solar — mesin bisa rusak!
  - ① ラジエータ・キャップ・テスタ (らじえーたきゃっぷてすた · rajieeta kyappu tesuta) — penguji tutup radiator; alias/keterangan: 冷却系統の点検に使う工具
  - ② ブレーキ・スピード複合機 (ぶれーきすぴーどふくごうき · bureeki supiido fukugouki) — alat uji gabungan rem dan spidometer; alias/keterangan: ブレーキ・テスタとスピードメーター・テスタがいっしょになって検査できるもの

### Hari 11: Kata kerja keselamatan dan kebersihan
- Sumber: bab3.json §1 "Kata kerja: keselamatan & kebersihan"
- Kegiatan: Dengar perintah lalu lakukan.
- Kosakata: 気を付ける（きをつける） = berhati-hati; 戻す（もどす） = mengembalikan; 磨く（みがく） = menggosok, memoles; 片づける（かたづける） = merapikan, membereskan; 掃除する（そうじする） = membersihkan; ふく = mengelap; 掃く（はく） = menyapu; 洗う（あらう） = mencuci; きれいにする = membersihkan, merapikan; ボディ = bodi
- Aturan / poin dari materi:
  - ① 気を付ける (きをつける · kiotsukeru) — berhati-hati; alias/keterangan: 気付けや（Kansai). Contoh: 重たい部品や大型車のタイヤをもちあげるとき、リフトをあげるとき、気を付けて。 → Hati-hati saat mengangkat komponen berat/ban kendaraan besar atau menaikkan lift.
  - ② 戻す (もどす · modosu) — mengembalikan; alias/keterangan: 片す、直す. Contoh: ジャッキ、もどしといて。 → Tolong kembalikan dongkrak.
  - ③ 磨く (みがく · migaku) — menggosok, memoles. Keterangan: Tolong poles bodinya.

### Hari 12: Kata kerja ruang mesin
- Sumber: bab3.json §2 "Kata kerja: ruang mesin"
- Kegiatan: Ganti oli berurutan.
- Kosakata: かえる = mengganti; すてる = membuang; さます = mendinginkan; 張る（はる） = mengencangkan (sabuk); オンにする（おんにする） = menghidupkan (ON); オフにする（おふにする） = mematikan (OFF); エンジンをかける（えんじんをかける） = menghidupkan mesin; 調整する（ちょうせいする） = menyetel; あける = membuka; しめる = menutup
- Aturan / poin dari materi:
  - ① かえる (かえる · kaeru) — mengganti; alias/keterangan: 替える／取り替える、交換する. Contoh: ワイパーかえようか。オイルかえようか。エレメントもかえて。 → Ganti wiper? Ganti oli? Elemen juga tolong diganti.
  - ② すてる (すてる · suteru) — membuang; alias/keterangan: 捨てる、ほかす、なげる. Contoh: ゴミ、すてといて。 → Tolong buang sampahnya.
  - ③ さます (さます · samasu) — mendinginkan; alias/keterangan: 冷ます、ひやす. Contoh: エンジンさまして。 → Tolong dinginkan mesinnya.

### Hari 13: Kata kerja kaki-kaki dan kolong
- Sumber: bab3.json §3 "Kata kerja: kaki-kaki"; bab3.json §4 "Kata kerja: bagian bawah"
- Kegiatan: 3D ganti ban.
- Kosakata: はずす = melepas; 入れ替える（いれかえる） = menukar posisi; つける = memasang; 分解する（ぶんかいする） = membongkar; ゆるめる = mengendurkan; 動かす（うごかす） = menggerakkan, memindahkan; もちあげる = mengangkat; 削る（けずる） = mengikis, menyerut; もつ = memegang; 上げる（あげる） = menaikkan
- Aturan / poin dari materi:
  - ① 入れ替える (いれかえる · irekaeru) — menukar posisi; alias/keterangan: ローテーションして. Contoh: タイヤ（の前と後ろ）を入れ替えて。 → Tukar posisi ban depan dan belakang (rotasi ban).
  - ② はずす (はずす · hazusu) — melepas; alias/keterangan: とる、ばらす. Contoh: タイヤをはずして。ブレーキはずして。 → Lepas bannya. Lepas remnya.
  - ③ つける (つける · tsukeru) — memasang; alias/keterangan: とりつける、組む、組みつける、はめる. Contoh: タイヤ、つけて。ブレーキ、ドラムを組んどいて。 → Pasang bannya. Rakit tromol remnya.

### Hari 14: Kata kerja lain
- Sumber: bab3.json §5 "Kata kerja lain"
- Kegiatan: Perintah cepat.
- Kosakata: 押す（おす） = mendorong; 回す（まわす） = memutar; ロックする（ろっくする） = mengunci; 解除する（かいじょする） = membuka kunci; さわる = menyentuh; あわせる = menyesuaikan, mencocokkan; 測る（はかる） = mengukur; 固定する（こていする） = mengunci posisi, memfiksasi; おく = meletakkan; 急ぐ（いそぐ） = bergegas
- Aturan / poin dari materi:
  - ⑨ おく (おく · oku) — meletakkan; alias/keterangan: 置く. Contoh: バンパー、ゆかにおかないで。 → Jangan letakkan bemper di lantai.
  - Kolom 7: 初心者マーク (若葉マーク) wajib dipasang di depan dan belakang selama 1 tahun setelah mendapat SIM. 高齢者マーク dianjurkan bagi pengemudi berusia 70 tahun ke atas (tidak wajib).
  - ① 押す (おす · osu) — mendorong. Keterangan: Dorong mobilnya.

### Hari 15: Sekitar mesin dan bahan bakar
- Sumber: bab4.json §1 "Sekitar mesin"; bab4.json §2 "Sistem bahan bakar"
- Kegiatan: Cocokkan komponen dan fungsi.
- Kosakata: 直列型エンジン（ちょくれつがたえんじん） = mesin segaris (inline); V型エンジン（ぶいがたえんじん） = mesin tipe V; ボクサーエンジン（ぼくさーえんじん） = mesin boxer; サイクル（さいくる） = siklus; ディーゼルエンジン（でぃーぜるえんじん） = mesin diesel; 燃焼室（ねんしょうしつ） = ruang bakar; シリンダー（しりんだー） = silinder; インテーク・バルブ（いんてーくばるぶ） = katup hisap; エキゾースト・バルブ（えきぞーすとばるぶ） = katup buang; カムシャフト（かむしゃふと） = poros bubungan (camshaft)
- Aturan / poin dari materi:
  - Bab 4 mengacu pada video "Belajar dengan Video – Dasar Otomotif" dari JAPIA (Asosiasi Industri Komponen Otomotif Jepang) yang memiliki subtitle Indonesia, Khmer, Vietnam, Myanmar, dan Jepang.
  - ① エンジン (えんじん · enjin) — mesin
  - ② 直列型エンジン (ちょくれつがたえんじん · chokuretsugataenjin) — mesin segaris (inline). Keterangan: Silinder disusun satu baris; jumlah silinder 3, 4, atau 6.

### Hari 16: Hisap, buang, pelumas, pendingin
- Sumber: bab4.json §3 "Sistem hisap dan buang"; bab4.json §4 "Pelumasan dan pendinginan"
- Kegiatan: Telusuri aliran.
- Kosakata: エキマニ（えきまに） = manifold buang (singkatan); インマニ（いんまに） = manifold hisap (singkatan); オイルパン（おいるぱん） = karter oli; エレメント（えれめんと） = elemen (filter udara); エアクリ（えあくり） = saringan udara (singkatan); エアフローメーター（えあふろーめーたー） = pengukur aliran udara; スロットルボディ（すろっとるぼでぃ） = throttle body; スパークプラグ（すぱーくぷらぐ） = busi; イグニッションコイル（いぐにっしょんこいる） = koil pengapian; ECU（いーしーゆー） = unit kontrol elektronik
- Aturan / poin dari materi:
  - Di Jepang ada kota yang bersalju. Sebelum salju turun ban diganti dengan ban musim dingin; ada スタッドレスタイヤ (ban studless) dan kadang rantai ban dipasang.
  - Saat bekerja: bemper atau pintu yang dilepas tidak boleh diletakkan langsung di tanah — alasi dulu atau taruh di tempat aman. Jangan duduk di jok mobil pelanggan dengan pakaian kotor; pakai pelindung jok. Jangan duduk di mobil…
  - ① エレメント (えれめんと · eremento) — elemen (filter udara); alias/keterangan: エア・フィルター、エア・クリーナー・エレメント

### Hari 17: Penerus tenaga, suspensi
- Sumber: bab4.json §5 "Penerus tenaga dan suspensi"
- Kegiatan: Kenali komponen.
- Kosakata: ドライブ・シャフト（どらいぶしゃふと） = poros penggerak (drive shaft); トランスミッション（とらんすみっしょん） = transmisi; コイル・スプリング（こいるすぷりんぐ） = pegas keong; ショック・アブソーバー（しょっくあぶそーばー） = peredam kejut; フライホイール（ふらいほいーる） = roda gila (flywheel); FF（えふえふ） = penggerak roda depan (mesin depan); FR（えふあーる） = mesin depan penggerak roda belakang; 4WD（よんだぶりゅーでぃー） = penggerak empat roda; クラッチ（くらっち） = kopling; クラッチディスク（くらっちでぃすく） = cakram kopling
- Aturan / poin dari materi:
  - ① FF (えふえふ · efuefu) — penggerak roda depan (mesin depan); alias/keterangan: フロントエンジン・フロントドライブ
  - ② FR (えふあーる · efuaaru) — mesin depan penggerak roda belakang; alias/keterangan: フロントエンジン・リアドライブ
  - ③ 4WD (よんだぶりゅーでぃー · yondaburyuudeぃぃ) — penggerak empat roda; alias/keterangan: 四輪駆動、四駆、AWD

### Hari 18: Kemudi dan rem
- Sumber: bab4.json §6 "Kemudi dan rem"
- Kegiatan: Periksa rem.
- Kosakata: ブレーキ・ペダル（ぶれーきぺだる） = pedal rem; パワステ（ぱわすて） = power steering (singkatan); ブレーキ・シュー（ぶれーきしゅー） = sepatu rem (kampas rem tromol); ブレーキ・ホース（ぶれーきほーす） = selang rem; ステアリング装置（すてありんぐそうち） = sistem kemudi; ステアリング・ホイール（すてありんぐほいーる） = roda kemudi (setir); ブレーキ装置（ぶれーきそうち） = sistem rem; マスター・シリンダ（ますたーしりんだ） = master silinder; ドラム・ブレーキ（どらむぶれーき） = rem tromol; ブレーキ・ホイール・シリンダー（ぶれーきほいーるしりんだー） = silinder roda rem
- Aturan / poin dari materi:
  - ① ステアリング装置 (すてありんぐそうち · sutearingusouchi) — sistem kemudi
  - ② ステアリング・ホイール (すてありんぐほいーる · sutearingu hoiiru) — roda kemudi (setir); alias/keterangan: ハンドル
  - ③ パワステ (ぱわすて · pawasute) — power steering; alias/keterangan: パワーステアリング・システム

### Hari 19: Listrik, bodi, limbah
- Sumber: bab4.json §7 "Kelistrikan, rangka, dan bodi"; bab4.json §8 "Aplikasi dan pembuangan limbah"
- Kegiatan: Buang limbah dengan benar.
- Kosakata: メーター（めーたー） = panel instrumen (meteran); エアバッグ（えあばっぐ） = kantong udara (airbag); シートベルト（しーとべると） = sabuk pengaman; O2センサー（おーつーせんさー） = sensor oksigen (O2); 触媒コンバータ（しょくばいこんばーた） = konverter katalis; ワイヤーハーネス（わいやーはーねす） = rangkaian kabel (wire harness); スターターモーター（すたーたーもーたー） = motor starter; オルタネーター（おるたねーたー） = alternator; バッテリー（ばってりー） = aki; ラダーフレーム（らだーふれーむ） = rangka tangga
- Aturan / poin dari materi:
  - Dengarkan petunjuk senior dan pembimbing. Jika tidak mengerti, katakan 分かりません dan minta: もういちど、せつめいおねがいします / 書いてください. Jangan menjawab 分かりました jika belum paham — salah membuang bisa menyebabkan kecelakaan besar.
  - ① ワイヤーハーネス (わいやーはーねす · waiyaahaanesu) — rangkaian kabel (wire harness)
  - ② O2センサー (おーつーせんさー · ootsuusensaa) — sensor oksigen (O2). Keterangan: Dipasang di manifold buang untuk mengukur oksigen.

### Hari 20: Puncak: inspeksi penuh
- Sumber: bab1.json (seluruh bab: Nama-nama dalam mobil); bab2.json (seluruh bab: Perkakas dan alat pemeriksaan); bab3.json (seluruh bab: Kata kerja dalam perawatan mobil)
- Kegiatan: 3D: terima, periksa, ganti, serahkan.
- Kosakata: パッシング・ライト・スイッチ（ぱっしんぐらいとすいっち） = saklar lampu passing; ウォッシャー・スイッチ（うぉっしゃーすいっち） = saklar penyemprot kaca; グローブ・ボックス（ぐろーぶぼっくす） = laci dasbor; ダッシュボード（だっしゅぼーど） = dasbor; センター・パネル（せんたーぱねる） = panel tengah; 車のカギ（キー）（くるまのかぎきー） = kunci mobil; ハザード・スイッチ（はざーどすいっち） = saklar lampu hazard; シフト・レバー（しふとればー） = tuas persneling; アクセル・ペダル（あくせるぺだる） = pedal gas; クラッチ・ペダル（くらっちぺだる） = pedal kopling
- Aturan / poin dari materi:
  - ③ 後部座席 (こうぶざせき · koubuzaseki) — kursi penumpang belakang; alias/keterangan: うしろのせき
  - ④ バック・ミラー (ばっくみらー · bakku miraa) — spion tengah (kabin); alias/keterangan: ルーム・ミラー
  - ⑤ エアコンの吹き出し口 (えあこんのふきだしぐち · eakonnofukidashiguchi) — lubang hembusan AC

## Transportasi (Truk dan Bus) — `data/latih-ssw/auto-transport.json`
Sumber: `data/ssw/auto-transport/`. Pelatih: 井上[いのうえ]さん (運行管理者). Puncak hari 20: satu rute pengiriman.


### Hari 1: Peran truk dan izin
- Sumber: bab1.json §1 "Peran Truk dan Jenis Izin"
- Kegiatan: Dikenalkan depo.
- Kosakata: 事業用トラック（じぎょうようとらっく） = truk usaha (angkutan komersial); 自家用トラック（じかようとらっく） = truk pribadi/perusahaan sendiri; 緑ナンバー（みどりなんばー） = pelat hijau (truk usaha); 運転免許（うんてんめんきょ） = SIM (izin mengemudi); 大型免許（おおがためんきょ） = SIM kendaraan besar; エッセンシャルワーカー（えっせんしゃるわーかー） = pekerja esensial; 運転者（うんてんしゃ） = pengemudi; 貨物（かもつ） = muatan/kargo; 輸送（ゆそう） = pengangkutan; ナンバープレート = pelat nomor
- Aturan / poin dari materi:
  - 自家用トラック (untuk mengangkut barang sendiri; tidak boleh berbayar): pelat putih tulisan hijau = 白ナンバー.
  - Truk mengangkut lebih dari 90% barang dalam negeri Jepang; kereta, kapal, pesawat pun berakhir di truk (dari stasiun/pelabuhan/bandara ke tujuan). Sopir truk adalah エッセンシャルワーカー (pekerja esensial).
  - Bila angkutan truk berhenti, barang, suku cadang, dan obat tidak sampai; contoh: setelah gempa 2011 kekurangan bahan bakar menghentikan banyak truk.

### Hari 2: Dampak kecelakaan
- Sumber: bab1.json §2 "Dampak Kecelakaan Truk"
- Kegiatan: Studi kasus.
- Kosakata: 追突事故（ついとつじこ） = kecelakaan menabrak dari belakang; 漫然運転（まんぜんうんてん） = mengemudi tanpa perhatian cukup; 脇見運転（わきみうんてん） = mengemudi sambil melihat ke samping; 健康起因事故（けんこうきいんじこ） = kecelakaan akibat penyakit sopir; デジタコ（でじたこ） = tachograph digital; ドラレコ（どられこ） = dashcam (drive recorder); プロ運転者（ぷろうんてんしゃ） = sopir profesional; 歩行者（ほこうしゃ） = pejalan kaki; 健康診断（けんこうしんだん） = pemeriksaan kesehatan; 走行中（そうこうちゅう） = sedang berjalan
- Aturan / poin dari materi:
  - 健康起因事故: kecelakaan karena penyakit sopir. Ikuti pemeriksaan kesehatan berkala, tidur cukup, olahraga, jangan minum berlebihan.
  - デジタコ (tachograph digital) merekam kecepatan/waktu dan rem mendadak; ドラレコ (dashcam) merekam video sebelum-sesudah benturan.
  - Truk besar dan berat → kecelakaan berakibat fatal; berdampak pada korban, keluarga, perusahaan, dan seluruh industri. Sopir adalah プロ運転者.

### Hari 3: Sikap kerja dan 4S kendaraan
- Sumber: bab1.json §3 "Sikap Kerja dan 4S Kendaraan"
- Kegiatan: Bersihkan truk.
- Kosakata: 身だしなみ（みだしなみ） = penampilan rapi; 名札（なふだ） = tanda nama; 協調性（きょうちょうせい） = sifat kooperatif; 整理（せいり） = pilah (memisahkan perlu/tak perlu); 整頓（せいとん） = rapikan (menata di tempatnya); 清掃（せいそう） = pembersihan; 清潔（せいけつ） = menjaga kebersihan/kerapian; 事故防止（じこぼうし） = pencegahan kecelakaan; 油断（ゆだん） = lengah; 笑顔（えがお） = wajah tersenyum
- Aturan / poin dari materi:
  - 身だしなみ: bersih dan rapi; periksa rambut, topi, pakaian, 名札 (tanda nama), kuku, sepatu (jangan menginjak tumit).
  - Salam: tersenyum, suara cerah, menatap mata, mulai lebih dulu. Sopir adalah wajah perusahaan.
  - Bekerja sama (協調性) dan berkomunikasi dengan atasan/sopir lain (terutama saat 点呼).

### Hari 4: Dasar mengemudi aman
- Sumber: bab1.json §4 "Dasar Mengemudi Aman"
- Kegiatan: Jaga jarak.
- Kosakata: 飲酒運転（いんしゅうんてん） = mengemudi dalam keadaan mabuk; 法定速度（ほうていそくど） = batas kecepatan menurut undang-undang; 規制速度（きせいそくど） = batas kecepatan menurut rambu; 徐行（じょこう） = jalan pelan (bisa berhenti seketika); 車間距離（しゃかんきょり） = jarak antarkendaraan; 一時停止（いちじていし） = berhenti sejenak; 踏切（ふみきり） = perlintasan kereta; 発炎筒（はつえんとう） = suar darurat (flare); フェード現象（ふぇーどげんしょう） = fenomena fading (rem blong akibat panas); 緊急自動車（きんきゅうじどうしゃ） = kendaraan darurat
- Aturan / poin dari materi:
  - 飲酒運転 adalah kejahatan: sisa alkohol esok harinya pun tetap dihukum; jangan mengemudi bila masih terpengaruh.
  - Beri isyarat 30 m sebelum titik belok. Saat belok kanan/kiri di persimpangan: 徐行 (kecepatan yang memungkinkan berhenti seketika).
  - Jangan pakai ponsel saat mengemudi. Beri jarak samping ≥ 1 m untuk pejalan kaki/sepeda, atau 徐行.
  - Di 横断歩道 tanpa lampu: bila ada/mungkin ada penyeberang, berhenti sebelum garis; jangan menyalip kendaraan yang berhenti di depan zebra cross.

### Hari 5: Etika, eco-drive, rute
- Sumber: bab1.json §5 "Etika, Eco-drive, dan Rute"
- Kegiatan: Pilih rute.
- Kosakata: 走る広告塔（はしるこうこくとう） = iklan berjalan; 思いやり（おもいやり） = kepedulian pada orang lain; 譲りあい（ゆずりあい） = saling mengalah; エコドライブ（えこどらいぶ） = eco-drive (mengemudi hemat BBM); 経路（けいろ） = rute; マナー = etika/sopan santun; 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 相手（あいて） = lawan bicara; 基本（きほん） = dasar
- Aturan / poin dari materi:
  - Jangan membuang sampah keluar kendaraan.
  - Rute: pilih yang aman, dan pelajari informasi rute sebelumnya (jalan sempit, batas tinggi, dll.).
  - Sopir truk adalah teladan pengemudi lain dan truk adalah 走る広告塔 (iklan berjalan perusahaan).

### Hari 6: Alur kerja dan kewajiban
- Sumber: bab2.json §1 "Alur Kerja dan Kewajiban Sopir"
- Kegiatan: Urutan satu hari.
- Kosakata: 運行管理者（うんこうかんりしゃ） = manajer operasi (pengelola perjalanan); 整備管理者（せいびかんりしゃ） = manajer perawatan kendaraan; 日常点検（にちじょうてんけん） = inspeksi harian sebelum berkendara; 運行指示書（うんこうしじしょ） = surat perintah operasi; 業務記録（ぎょうむきろく） = catatan kerja; 酒気帯び（しゅきおび） = terpengaruh alkohol; 過積載（かせきさい） = kelebihan muatan; 運行（うんこう） = pengoperasian kendaraan; 出発（しゅっぱつ） = berangkat; 出勤（しゅっきん） = masuk kerja
- Aturan / poin dari materi:
  - Sopir wajib (13 butir), antara lain: tidak 酒気帯び, tidak 過積載, muat dengan benar, tindak cepat bila terjebak di perlintasan, laporkan bila tidak sehat/lelah/kurang tidur, 日常点検, ikut 点呼, hentikan dan laporkan bila ada kerusakan, buat…
  - Alur: datang lebih awal → ganti pakaian dan cek penampilan → terima kunci dan 日常点検表 dari 運行管理者 → 日常点検 → serahkan tabel ke 整備管理者 → 業務前点呼 (dengan cek alkohol) → berangkat.
  - Untuk perjalanan 2 malam 3 hari atau lebih: 中間点呼 lewat telepon. Setelah tiba: buat 業務記録, 業務後点呼, lapor kerusakan, bersihkan truk, kembalikan kunci.

### Hari 7: Inspeksi harian dan 点呼
- Sumber: bab2.json §2 "Inspeksi Harian dan 点呼"
- Kegiatan: 3D keliling periksa; apel.
- Kosakata: 輪止め（わどめ） = ganjal roda; 点呼（てんこ） = apel/cek kehadiran sebelum dan sesudah kerja; 業務前点呼（ぎょうむまえてんこ） = apel sebelum kerja; 復唱（ふくしょう） = mengulangi instruksi; アルコール検知器（あるこーるけんちき） = alat deteksi alkohol; 過労運転（かろううんてん） = mengemudi dalam kelelahan; 睡眠不足（すいみんぶそく） = kurang tidur; タイヤ = ban; 有無（うむ） = ada atau tidaknya; 病気（びょうき） = penyakit
- Aturan / poin dari materi:
  - 点呼 wajib di tempat yang ditentukan: 業務前, 中間, 業務後. Jangan formalitas; 復唱 (ulangi) instruksi.
  - 運行管理 bertujuan mencegah 過労運転 dan 過積載; perusahaan, manajer operasi, sopir masing-masing punya kewajiban.
  - 日常点検: pada tempat datar, ganjal ban (輪止め), rem parkir, gigi netral, mesin mati dan kunci dicabut; lakukan saat mesin dingin; periksa kebocoran oli/cairan/air di akhir.

### Hari 8: Kecelakaan, rusak, terlambat
- Sumber: bab2.json §3 "Saat Operasi: Kecelakaan, Kerusakan, Keterlambatan"
- Kegiatan: Lapor lewat telepon.
- Kosakata: 救護（きゅうご） = pertolongan pada korban; 続発事故（ぞくはつじこ） = kecelakaan susulan; ハザードランプ（はざーどらんぷ） = lampu hazard (darurat); 停止表示器材（ていしひょうじきざい） = alat tanda berhenti (segitiga/kerucut); 示談（じだん） = kesepakatan damai; 損害賠償（そんがいばいしょう） = ganti rugi; 目撃者（もくげきしゃ） = saksi mata; 警察（けいさつ） = polisi; 速度（そくど） = kecepatan; 防ぐ（ふせぐ） = mencegah
- Aturan / poin dari materi:
  - Jangan menyalakan api; jangan 示談 (damai) di tempat — ganti rugi adalah urusan perusahaan; catat saksi dan foto lokasi.
  - Kendaraan rusak: nyalakan hazard, pelankan; jangan matikan mesin sampai berhenti total (tenaga rem hilang). Di tol: berhenti di SA/PA; periksa kendaraan di tempat aman.
  - Terlambat: laporkan ke perusahaan (nama, nomor kendaraan, alasan, kondisi jalan, perkiraan tiba, ada tidaknya kecelakaan/kerusakan); jangan menghubungi pelanggan sendiri dan jangan ngebut untuk mengejar.

### Hari 9: Darurat dan cuaca ekstrem
- Sumber: bab2.json §4 "Perlengkapan Darurat dan Cuaca Ekstrem"
- Kegiatan: Pilih perlengkapan.
- Kosakata: 非常信号用具（ひじょうしんごうようぐ） = alat sinyal darurat; 消火器（しょうかき） = pemadam api (APAR); 有効期限（ゆうこうきげん） = masa berlaku; 異常気象（いじょうきしょう） = cuaca ekstrem; アンダーパス（あんだーぱす） = underpass (jalan bawah); 緊急地震速報（きんきゅうじしんそくほう） = peringatan dini gempa; 赤色（せきしょく） = warna merah; 会社（かいしゃ） = perusahaan; 道路（どうろ） = jalan raya; 安全（あんぜん） = keselamatan; aman
- Aturan / poin dari materi:
  - Gempa: dengar peringatan (警戒宣言 / 緊急地震速報); pelankan perlahan, hindari rem/setir mendadak, hidupkan hazard; menepi ke kiri; bila meninggalkan kendaraan: kunci dibiarkan terpasang, jendela tutup, pintu tidak dikunci (agar bisa…
  - 非常信号用具: 赤色懐中電灯 atau 発炎筒; masa berlaku 発炎筒 4 tahun. Cara pakai: lepas tutup luar sambil memutar → gosok tutup ke badan (seperti korek) → arahkan ke depan → nyalakan.
  - 消火器: masa berlaku 10 tahun. Cara: cabut pin pengaman → arahkan selang ke sumber api → remas tuas.

### Hari 10: Ukuran dan titik buta
- Sumber: bab2.json §5 "Karakter Truk: Ukuran, Titik Buta, Kecepatan"
- Kegiatan: Temukan titik buta.
- Kosakata: 内輪差（ないりんさ） = selisih lintasan roda dalam (saat belok); 死角（しかく） = titik buta; 車高（しゃこう） = tinggi kendaraan; 制動距離（せいどうきょり） = jarak pengereman; 洗車（せんしゃ） = mencuci kendaraan; 止まる（とまる） = berhenti; 記録（きろく） = catatan; 運転席（うんてんせき） = kursi pengemudi; 実際（じっさい） = kenyataan; praktik sebenarnya; 見え（みえ） = tampilan; kelihatan
- Aturan / poin dari materi:
  - Tinggi: kursi tinggi → jarak antar kendaraan tampak lebih panjang; kendaraan tepat di depan mudah terlewat bila perhatian ke truk di depannya.
  - Panjang dan lebar: belokan dalam bagian belakang ikut, 内輪差 (selisih lintasan roda dalam) besar; waspada saat belok kiri.
  - 死角 (titik buta) banyak di sekitar truk besar; pakai cermin, periksa langsung.

### Hari 11: Jenis muatan
- Sumber: bab3.json §1 "Jenis dan Bentuk Muatan"
- Kegiatan: Kenali kemasan.
- Kosakata: 荷役（にやく） = bongkar muat; 袋物（ふくろもの） = barang dalam karung; ダンボール（だんぼーる） = kardus; 缶類（かんるい） = kelompok kaleng/drum; バラ積み（ばらづみ） = muatan curah; 荷扱い指示マーク（にあつかいしじまーく） = tanda petunjuk penanganan barang; 荷崩れ（にくずれ） = muatan runtuh; バーコード（ばーこーど） = barcode; 以上（いじょう） = ...ke atas; lebih dari; 荷物（にもつ） = bagasi
- Aturan / poin dari materi:
  - 荷扱い指示マーク (JIS 19 jenis, juga disebut ケアマーク): ikuti. Jangan merusak バーコード.
  - 荷役業務 = memuat dan membongkar barang. Hal terpenting: barang tidak jatuh → kecelakaan besar.
  - 袋物 (karung): biasanya 20–30 kg; besar フレコンバッグ 500–1000 kg; waspada sobek, bocor di jahitan, bau.

### Hari 12: Palet
- Sumber: bab3.json §2 "Palet dan Penumpukan di Palet"
- Kegiatan: 3D susun palet.
- Kosakata: パレット（ぱれっと） = palet; フォークリフト（ふぉーくりふと） = forklift; 四方差し（しほうざし） = palet masuk fork empat arah; 積み付け（つみつけ） = penataan muatan; 棒積み（ぼうづみ） = tumpuk blok (bou-zumi); 急発進（きゅうはっしん） = start mendadak; 多い（おおい） = banyak; 運転（うんてん） = mengemudi; mengoperasikan (mesin); 運ぶ（はこぶ） = membawa; 資材（しざい） = material
- Aturan / poin dari materi:
  - パレット = alas untuk memuat/menyimpan banyak barang sekaligus; paling umum 平パレット, dimuat/bongkar dengan フォークリフト. Palet kayu bisa 30 kg lebih.
  - Sisipan fork: 二方差し (dua arah) / 四方差し (empat arah). Pakai satu sisi (片面使用形) / dua sisi (両面使用形).
  - Palet sering milik pelanggan (aset) → tangani dengan hati-hati.

### Hari 13: Pengikatan
- Sumber: bab3.json §3 "Mencegah Muatan Runtuh dan Pengikatan"
- Kegiatan: Pasang tali.
- Kosakata: 固縛（こばく） = pengikatan muatan; 歯止め（はどめ） = ganjal (penahan) agar tak menggelinding; ラッシングベルト（らっしんぐべると） = sabuk pengikat (lashing belt); ワイヤーロープ（わいやーろーぷ） = tali kawat baja; ストレッチフィルム（すとれっちふぃるむ） = stretch film; 混載（こんさい） = muatan campuran; 振動（しんどう） = getaran; 一般道路（いっぱんどうろ） = jalan umum; 運転方法（うんてんほうほう） = cara mengemudi; シート = terpal penutup muatan
- Aturan / poin dari materi:
  - Muatan terus menerima gaya: start (ke belakang), rem (ke depan), tikungan (ke samping), jalan bergelombang (naik-turun). Rencanakan terhadap gaya terbesar.
  - 3 unsur pencegah muatan runtuh: ① 積み付け, ② 固縛, ③ 運転方法. Salah satu saja tidak cukup.
  - Kardus: kurangi celah, rapatkan dari depan; sisipkan lembar anti-slip. Kekuatan tumpukan kardus menurun: ブロック積み 80%, 交互列積み 50%, ピンホイール積み 40%.

### Hari 14: Beban tak seimbang
- Sumber: bab3.json §4 "Beban Tidak Seimbang dan Kelebihan Muatan"
- Kegiatan: Atur posisi muatan.
- Kosakata: 偏荷重（へんかじゅう） = beban tidak seimbang; 重心（じゅうしん） = titik berat; 転倒（てんとう） = terguling; 軸重（じくじゅう） = beban gandar; 積載量（せきさいりょう） = kapasitas muatan; 状態（じょうたい） = keadaan; 左右（さゆう） = kiri-kanan; 事故（じこ） = kecelakaan; 原因（げんいん） = penyebab; 中心（ちゅうしん） = pusat; tengah
- Aturan / poin dari materi:
  - Barang berbentuk rumit sulit ditentukan titik beratnya → minta petunjuk manajer operasi; jangan menilai sendiri.
  - 過積載 = melebihi muatan maksimum; penyebab kecelakaan dan merusak jalan. Tanpa timbangan, sopir wajib memperkirakan.
  - 偏荷重 (偏積) = pusat gravitasi muatan bergeser dari tengah bak. Kiri-kanan bergeser → truk bisa terguling; depan-belakang → jarak pengereman berubah.

### Hari 15: Forklift dan cegah kecelakaan
- Sumber: bab3.json §5 "Pencegahan Kecelakaan Kerja dan Forklift"
- Kegiatan: Aturan dekat forklift.
- Kosakata: 労働災害（ろうどうさいがい） = kecelakaan kerja; 墜落（ついらく） = jatuh dari ketinggian; ロープ掛け（ろーぷがけ） = pemasangan tali; シート掛け（しーとがけ） = pemasangan terpal; 積卸し（つみおろし） = memuat dan membongkar; 確認（かくにん） = pengecekan; 積みおろし（つみおろし） = memuat dan membongkar; 場所（ばしょ） = tempat; 指示（しじ） = instruksi; 注意（ちゅうい） = perhatian, hati-hati
- Aturan / poin dari materi:
  - Saat bongkar muat: ikuti instruksi pemimpin kerja; jangan memanjat/berdiri di tempat berbahaya; kerja di tempat tinggi (≥ 2 m) dengan perlengkapan aman.
  - フォークリフト: hanya orang berkualifikasi; jangan masuk area kerja forklift, perhatikan sekeliling dan beban.
  - ロープ掛け・解き, シート掛け・外し: waspada jatuh dari bak dan tali yang terlepas.

### Hari 16: Latihan KYT
- Sumber: bab4.json §1 "Apa itu KYT"; bab4.json §2 "Contoh Situasi KYT"
- Kegiatan: Temukan bahaya.
- Kosakata: 危険予知（きけんよち） = prediksi bahaya; 事故パターン（じこぱたーん） = pola kecelakaan; 危険要因（きけんよういん） = faktor bahaya; 安全運転（あんぜんうんてん） = mengemudi aman; 左折（させつ） = belok kiri; 右折（うせつ） = belok kanan; 見通し（みとおし） = pandangan ke depan (visibilitas); 巻き込み（まきこみ） = terlindas/tersangkut saat belok; 横断歩道（おうだんほどう） = zebra cross; 交差点（こうさてん） = persimpangan
- Aturan / poin dari materi:
  - Belok kiri di persimpangan berlampu: bahaya motor/sepeda terlindas di sisi kiri, sepeda dari kiri zebra cross, pejalan muncul dari balik mobil yang berhenti. Solusi: cek kiri-belakang, waspada sepeda di zebra cross kiri, berhenti…
  - Mendekati lampu kuning: bahaya menabrak mobil depan yang berhenti, berpapasan dengan belok kanan, menabrak anak-anak menyeberang. Solusi: kuning = berhenti, perlambat lebih awal; jangan ikut mobil di depan.
  - 危険予知トレーニング (KYT): melatih memprediksi bahaya pada situasi mengemudi dan memikirkan cara menghindarinya.

### Hari 17: Rambu dan lampu lalu lintas
- Sumber: bab5.json §1 "Lampu Lalu Lintas, Rambu, dan Perintah Polisi"; bab5.json §3 "Cara Mengemudi: Jalur, Pejalan Kaki, Kecepatan, Parkir"
- Kegiatan: Kuis rambu.
- Kosakata: 駐車（ちゅうしゃ） = parkir (berhenti lama); 停車（ていしゃ） = berhenti singkat; 信号（しんごう） = lampu lalu lintas; 標識（ひょうしき） = rambu; 標示（ひょうじ） = marka jalan; 停止位置（ていしいち） = garis/posisi berhenti; 点滅（てんめつ） = berkedip; 矢印（やじるし） = tanda panah; 警察官（けいさつかん） = polisi; 追越し（おいこし） = menyalip
- Aturan / poin dari materi:
  - Dasar: patuhi aturan, peduli pada orang lain, dan siapkan diri untuk kecelakaan (asuransi, pertolongan pertama, perlengkapan darurat).
  - 青: boleh jalan. 黄: jangan melewati garis berhenti; bila sudah terlalu dekat dan tak bisa berhenti aman, boleh terus. 赤: tidak boleh melewati garis berhenti.
  - Rambu: 規制 (larang/perintah), 指示, 警戒 (peringatan), 案内, dan 補助. Rambu 止まれ = wajib berhenti sejenak. Marka jalan: 規制標示 & 指示標示.
  - Dilarang di jalan: melempar benda, membuang sampah/puntung dari mobil, bermain di jalan, memberi minum pada calon pengemudi, meminta kelebihan muatan.

### Hari 18: Bus: kewajiban dan darurat
- Sumber: bab5.json §2 "SIM, Inspeksi, dan Persiapan Mengemudi"; bab5.json §4 "Tempat Berbahaya: Perlintasan, Malam, Cuaca, Tol"; bab5.json §5 "Kewajiban Sopir Bus dan 点呼"; bab5.json §6 "Kecelakaan, Kerusakan, dan Bencana"
- Kegiatan: Simulasi perlintasan dan malam.
- Kosakata: 第二種免許（だいにしゅめんきょ） = SIM kelas dua (angkutan penumpang); 自動車検査証（じどうしゃけんさしょう） = STNK/surat uji kendaraan; 自賠責保険（じばいせきほけん） = asuransi wajib kendaraan; 初心者マーク（しょしんしゃまーく） = tanda pengemudi pemula; 定期点検（ていきてんけん） = inspeksi berkala; 遠心力（えんしんりょく） = gaya sentrifugal; 警報機（けいほうき） = alarm perlintasan; 遮断機（しゃだんき） = palang perlintasan; 高速道路（こうそくどうろ） = jalan tol/expressway; 加速車線（かそくしゃせん） = lajur akselerasi
- Aturan / poin dari materi:
  - Sebelum mengemudi: bawa SIM yang sesuai, 自動車検査証 dan 自賠責保険 di mobil, patuhi syarat di SIM, pasang 初心者マーク bila pemula, bawa 非常信号用具.
  - Rencanakan perjalanan; istirahat tiap 2 jam. Jangan mengemudi saat lelah, sakit, atau minum obat yang mengantuk. Sisa alkohol semalam bisa terbawa sampai pagi.
  - Inspeksi harian: kendaraan usaha (bus, taksi, truk) diperiksa sekali sehari sebelum mengemudi (rem, mesin, tekanan udara, lampu, ban, wiper, cairan).
  - Dilarang membawa orang di tempat bukan kursi atau melebihi kapasitas; jangan melebihi muatan maksimum.

### Hari 19: Bus: pelayanan penumpang
- Sumber: bab5.json §7 "Pelayanan Penumpang (接遇)"
- Kegiatan: Layani penumpang.
- Kosakata: 接遇（せつぐう） = pelayanan/menyambut tamu; 車いす（くるまいす） = kursi roda; 高齢者（こうれいしゃ） = lansia; 障害者（しょうがいしゃ） = penyandang disabilitas; 筆談（ひつだん） = berkomunikasi dengan tulisan; 手話（しゅわ） = bahasa isyarat; 急病人（きゅうびょうにん） = penumpang sakit mendadak; 運賃（うんちん） = ongkos/tarif; 必要（ひつよう） = perlu; 対応（たいおう） = menangani
- Aturan / poin dari materi:
  - Pengguna kursi roda: tanyakan dulu, bantu sesuai keinginan, dorong pelan; kenali jenis kursi roda (listrik/manual); jangan menolak naik karena bus penuh.
  - Lansia dan penumpang lain: beri waktu naik-turun, jangan jalan sebelum duduk/berpegangan; pembayaran dan penukaran uang dengan sabar; penumpang sakit mendadak → tindakan darurat (hubungi 119/perusahaan); kecelakaan → pertolongan…
  - 接遇 = melayani penumpang dengan keselamatan nomor satu, ramah, sopan, dan penuh pengertian.

### Hari 20: Puncak: satu rute penuh
- Sumber: bab2.json (seluruh bab: Pekerjaan Pengoperasian); bab3.json (seluruh bab: Pekerjaan Bongkar Muat); bab4.json (seluruh bab: Latihan Antisipasi Bahaya (KYT))
- Kegiatan: Periksa, muat, kirim, lapor.
- Kosakata: 重い（おもい） = berat; 自転車（じてんしゃ） = sepeda; 必ず（かならず） = pasti; 受け（うけ） = penerimaan; penopang; 時間（じかん） = waktu; 使い（つかい） = disuruh pergi; pesuruh; 仕事（しごと） = pekerjaan; 手前（てまえ） = dekat/depan; 来る（くる） = datang; 落とし（おとし） = menjatuhkan; potongan yang jatuh
- Aturan / poin dari materi:
  - Dilaporkan saat 業務前点呼: nama, status alkohol, penyakit, lelah, kurang tidur, nomor kendaraan, kondisi 日常点検, dan lain-lain. Cek dengan アルコール検知器.
  - ① Tolong korban (hentikan kendaraan, cek korban dan muatan; panggil ambulans 119).
  - ② Cegah kecelakaan susulan: pindahkan kendaraan bila aman, nyalakan ハザードランプ, pakai 発炎筒 / 停止表示器材 di belakang.

## Manufaktur Mesin dan Logam — `data/latih-ssw/jaim-machine-metal.json`
Sumber: `data/ssw/jaim-machine-metal/`. Pelatih: 木村[きむら]さん (班長). Puncak hari 20: buat satu komponen dari gambar sampai lulus inspeksi.


### Hari 1: Pabrik, ujian, salam
- Sumber: bab1.json §1 "Materi Ujian"; bab2.json §3 "Mengucapkan Salam"
- Kegiatan: Tur pabrik.
- Kosakata: 試験の内容（しけんのないよう） = Materi Ujian; あいさつ = Mengucapkan Salam; 育成（いくせい） = pembinaan; 訓練（くんれん） = melatih; 受ける（うける） = menerima; 直ちに（ただちに） = segera; 業務（ぎょうむ） = pekerjaan; 水準（すいじゅん） = beda tinggi rel kiri-kanan (cross level); 技能（ぎのう） = keterampilan; 有する（ゆうする） = memiliki
- Aturan / poin dari materi:
  - Standar ujian dibuat setara dengan Ujian Sertifikasi Keterampilan Tingkat Standar 3, guna memastikan peserta memiliki keterampilan melakukan pekerjaan Ujian hingga tingkat tertentu tanpa perlu pembinaan atau pelatihan khusus.
  - Metode Metode CBT (tes berbasis komputer) Pelaksanaan
  - Ujian tertulis: 30 soal (benar/salah) Jumlah Soal Ujian praktik: 10 soal (terdiri dari soal pilihan ganda dan soal penyusunan rencana kerja)

### Hari 2: Ho-Ren-So dan 5S
- Sumber: bab2.json §4 "Ho-Ren-So"; bab2.json §5 "Seiri, Seiton, Seiso, Seiketsu, dan Shitsuke (5S)"; bab2.json §6 "San-Tei"
- Kegiatan: Latihan lapor.
- Kosakata: ほうれんそう = Ho-Ren-So; 整理・整頓・清掃・清潔・躾（5S）（せいり・せいとん・せいそう・せいけつ・しつけ） = Seiri, Seiton, Seiso, Seiketsu, dan Shitsuke (5S); 三定（さんてい） = San-Tei; 工具（こうぐ） = perkakas; 場合（ばあい） = dalam hal, kalau; 情報（じょうほう） = informasi; 必要（ひつよう） = perlu; 職場（しょくば） = tempat kerja; 上司（じょうし） = atasan; 言葉（ことば） = kata, bahasa
- Aturan / poin dari materi:
  - Ini adalah aturan untuk membuat pekerjaan lebih lancar dengan menentukan dimana dan berapa banyak barang yang harus ditempatkan. Penentuan lokasi, jenis barang dan jumlah disebut "San-Tei". Dengan San-Tei, “siapa pun, kapan pun,…
  - Komunikasi adalah hal yang penting untuk menjalankan pekerjaan dengan lancar. Ada istilah yang disebut “Ho-Ren-So” untuk menggambarkan poin-poin pentingnya. “Ho-Ren-So” adalah gabungan dari kata Houkoku (melapor), Renraku…
  - Berbicaralah dengan ramah, sampaikan pokok pembicaraan secara singkat dan jelas, serta utamakan menyampaikan kesimpulan terlebih dahulu.

### Hari 3: Prinsip K3 dan edukasi awal
- Sumber: bab2.json §1 "Prinsip-prinsip Keselamatan dan Kesehatan Kerja"; bab2.json §2 "Undang-Undang Keselamatan dan Kesehatan Kerja (UU K3)"; bab2.json §7 "Edukasi untuk pekerja baru dan saat materi pekerjaan berubah"; bab2.json §8 "Edukasi Khusus"; bab2.json §9 "On the Job Training (OJT)"
- Kegiatan: Kuis kewajiban.
- Kosakata: 安全衛生の心得（あんぜんえいせいのこころえ） = Prinsip-prinsip Keselamatan dan Kesehatan Kerja; 労働安全衛生法（ろうどうあんぜんえいせいほう） = Undang-Undang Keselamatan dan Kesehatan Kerja (UU K3); 雇い入れ時、作業内容変更時の教育（やといいれとき、さぎょうないようへんこうじのきょういく） = Edukasi untuk pekerja baru dan saat materi pekerjaan berubah; 特別教育（とくべつきょういく） = Edukasi Khusus; オン・ザ・ジョブ・トレーニング（OJT）（オン・ザ・ジョブ・トレーニング） = On the Job Training (OJT); 保護具（ほごぐ） = alat pelindung diri; 異常（いじょう） = kelainan/abnormal; 高温（こうおん） = suhu tinggi; 方法（ほうほう） = cara, metode; 対策（たいさく） = langkah penanggulangan
- Aturan / poin dari materi:
  - Cedera/penyakit yang dialami pekerja akibat pekerjaan atau dalam perjalanan berangkat/pulang kerja disebut kecelakaan kerja. Setiap pekerja harus berupaya untuk mencegah terjadinya kecelakaan kerja.
  - Patuhi peraturan di tempat kerja. Peraturan dibuat untuk melindungi para pekerja. Jika peraturan tak dipatuhi, juga dapat berdampak pada keselamatan orang lain disekitarnya
  - Jangan menyentuh atau mengoperasikan mesin/peralatan yang belum dikenal tanpa ijin. Pastikan menanyakan terlebih dahulu ke atasan.
  - Gunakan peralatan dengan hati-hati. Setelah digunakan, simpanlah di tempat yang semestinya. Jangan melemparkan atau meletakkan sembarangan.

### Hari 4: APD dan rambu
- Sumber: bab2.json §11 "APD"; bab2.json §16 "Tanda Larangan"; bab2.json §17 "Tanda Perhatian"; bab2.json §18 "Tanda Zat Kimia Berbahaya / Berdampak Bahaya"; bab2.json §19 "Tanda Lainnya"
- Kegiatan: Tebak rambu.
- Kosakata: 禁止表示（きんしひょうじ） = Tanda Larangan; 注意表示（ちゅういひょうじ） = Tanda Perhatian; 化学物質の危険有害性の表示（かがくぶっしつのきけんゆうがいせいのひょうじ） = Tanda Zat Kimia Berbahaya / Berdampak Bahaya; その他の表示（そのほかのひょうじ） = Tanda Lainnya; 着用（ちゃくよう） = memakai; 金属（きんぞく） = logam; 行動（こうどう） = bertindak; 正しい（ただしい） = benar; 危険（きけん） = bahaya; 作業者（さぎょうしゃ） = pekerja
- Aturan / poin dari materi:
  - Perlengkapan yang dikenakan untuk melindungi tubuh dari kecelakaan dan bahaya selama bekerja. Pekerja wajib menggunakan APD (Alat Pelindung Diri) yang telah ditentukan.
  - Dilarang Dilarang Larangan Dilarang Dilarang menggunakan berlari/terburu- umum merokok masuk api buru Prohibition No Smoking No Entry No Fires No Running
  - Dilarang Dilarang Tidak dapat Jangan memakai menggunakan Dilarang diminum disentuh ponsel perangkat masuk Not for elektronik Don’t Touch No Cell No Entry drinking Phones No Electronics

### Hari 5: KY, Heinrich, asesmen risiko
- Sumber: bab2.json §10 "Pelatihan Identifikasi Bahaya (Kiken Yochi Training / KYT)"; bab2.json §12 "Hukum Heinrich"; bab2.json §13 "Asesmen Risiko"
- Kegiatan: KY di mesin.
- Kosakata: 危険予知トレーニング（Kiken Yochi Training KYT）（きけんよちとれーにんぐ） = Pelatihan Identifikasi Bahaya (Kiken Yochi Training / KYT); ハインリッヒの法則（はいんりっひのほうそく） = Hukum Heinrich; リスク・アセスメント = Asesmen Risiko; 加工（かこう） = pemrosesan/permesinan; 評価（ひょうか） = penilaian; 考え（かんがえ） = pemikiran; pendapat; 健康（けんこう） = kesehatan; 守る（まもる） = menaati; 仕事（しごと） = pekerjaan; 防ぐ（ふせぐ） = mencegah
- Aturan / poin dari materi:
  - Pelatihan identifikasi potensi bahaya dalam pekerjaan melalui diskusi berdasarkan ilustrasi/foto di tempat kerja.
  - Dengan saling berdiskusi, kepekaan setiap orang terhadap bahaya akan meningkat. Umumnya digunakan metode KYT 4 putaran
  - Putaran1: “Bahaya apa yang mengintai?”

### Hari 6: Keselamatan per jenis kerja
- Sumber: bab2.json §15 "Keselamatan Mutlak"; bab2.json §20 "Poin-Poin Keselamatan untuk Setiap Jenis Pekerjaan"
- Kegiatan: Pilih tindakan.
- Kosakata: 絶対安全（ぜったいあんぜん） = Keselamatan Mutlak; 工程（こうてい） = tahapan proses; 確認する（かくにんする） = memastikan, mengecek; 対応（たいおう） = menangani; 意味（いみ） = arti; 理解（りかい） = memahami; 読む（よむ） = membaca; 正しく（ただしく） = dengan benar; 重量物（じゅうりょうぶつ） = barang berat; 化学物質（かがくぶっしつ） = zat kimia; bahan kimia
- Aturan / poin dari materi:
  - Menginspeksi mesin sebelum mulai bekerja. Jika ditemukan kerusakan, segera lapor ke atasan.
  - Jangan pernah melepas perangkat keselamatan, seperti guard atau cover, yang dipasang untuk mencegah kecelakaan.
  - Jangan pernah memasukkan tangan / bagian tubuh saat mesin sedang beroperasi.
  - Tombol berhenti darurat adalah perangkat sakelar berhenti keselamatan untuk segera menghentikan mesin saat darurat terjadi kondisi bahaya. Pastikan letak tombol tersebut.

### Hari 7: Mutu dan standar kerja
- Sumber: bab3.json §1 "Pengertian Mutu"; bab3.json §2 "Pola Pikir Pengendalian Mutu"; bab3.json §3 "Standar Kerja"
- Kegiatan: Ikuti lembar standar.
- Kosakata: 品質（ひんしつ） = mutu; kualitas; 品質管理の考え方（ひんしつかんりのかんがえかた） = Pola Pikir Pengendalian Mutu; 作業標準（さぎょうひょうじゅん） = Standar Kerja; 部品（ぶひん） = komponen; 特性（とくせい） = sifat/karakteristik; 問題（もんだい） = masalah; 時間（じかん） = waktu; 取組（とりくみ） = upaya; penanganan; 原因（げんいん） = penyebab; 機械（きかい） = mesin
- Aturan / poin dari materi:
  - Waktu yang dijanjikan ke Biaya yang diperlukan untuk pelanggan untuk produknya memproduksi produk. Termasuk sampai. Penting untuk dipatuhi biaya bahan baku, biaya tenaga dalam rangka membangun kerja, dan biaya produksi.…
  - Fakta yang benar harus diketahui untuk dapat mengontrol atau menyelesaikan masalah. Sikap untuk berupaya memahami fakta dengan benar disebut prinsip san-gen.
  - Prosedur Perbaikan Silinder Pengangkat Mesin Press Bodi No. 03 - Bagian 3 No. Prosedur kerja Poin penting Jika tidak mematuhi 10 Lepaskan bagian bawah silinder Harus mengenakan helm karena Dapat mengakibatkan cedera *Gunakan…
  - 13 Pasang bagian bawah silinder Harus mengenakan helm karena Dapat mengakibatkan cedera *Gunakan sarung tangan pekerjaan di ketinggian. serius jika jatuh. *Pekerjaan dua orang Saat menurunkan bagian bawah Dapat terjatuh karena…

### Hari 8: QC, ISO, JIS, SI
- Sumber: bab3.json §4 "Bagan Proses QC"; bab3.json §5 "Tujuh Alat QC"; bab3.json §6 "ISO (Organisasi Standardisasi Internasional)"; bab3.json §7 "Standar Industri Jepang (Japanese Industrial Standards / JIS)"; bab3.json §8 "Sistem Satuan Internasional (SI)"
- Kegiatan: Baca bagan.
- Kosakata: QC工程図（QCこうていず） = Bagan Proses QC; ISO（国際標準化機構）（ISO） = ISO (Organisasi Standardisasi Internasional); 日本産業規格（Japanese Industrial Standards, JIS）（にほんさんぎょうきかく） = Standar Industri Jepang (Japanese Industrial Standards /…; 国際単位系SI（こくさいたんいけいSI） = Sistem Satuan Internasional (SI); 寸法（すんぽう） = ukuran/dimensi; 計測（けいそく） = pengukuran; 測定（そくてい） = pengukuran; 測定器（そくていき） = alat ukur; 検査（けんさ） = inspeksi; 監視（かんし） = pemantauan; menonton
- Aturan / poin dari materi:
  - Item kontrol: Hal-hal yang harus dikontrol pada setiap proses. Merujuk pada karakteristik yang berpengaruh terhadap mutu, seperti dimensi, berat, kekerasan, dan suhu produk.
  - Tindakan terhadap penyimpangan: Tindakan yang harus dilakukan jika item kontrol tak memenuhi standar (Contoh: penghentian lini produksi, laporan ke atasan, isolasi produk cacat, dsb).
  - Standar Industri Jepang memiliki “Sistem Tanda JIS”. Produk yang memiliki tanda ini telah dipastikan telah memenuhi persyaratan JIS dan diakui sebagai produk yang keandalannya tinggi.

### Hari 9: Pengetahuan umum dan listrik
- Sumber: bab4.json §1 "pH"; bab4.json §3 "Berat Jenis"; bab4.json §6 "Listrik"
- Kegiatan: Kuis.
- Kosakata: pH = pH; 常に（つねに） = selalu; 日本（にほん） = Jepang; 基準（きじゅん） = standar; dasar; 通し（とおし） = melalui (bentuk sambung); 大きい（おおきい） = besar; 流れる（ながれる） = mengalir; 電気（でんき） = listrik; lampu listrik; 示す（しめす） = menunjukkan; 供給（きょうきゅう） = pasokan
- Aturan / poin dari materi:
  - pH adalah satuan yang menunjukkan tingkat keasaman atau kebasaan suatu larutan, dan juga disebut indeks ion hidrogen. Nilai pH dinyatakan dalam skala 0-14, dengan pH 7 sebagai kondisi netral. Jika pH lebih kecil dari 7, larutan…
  - Berat jenis adalah nilai yang menunjukkan seberapa berat suatu zat dibanding zat acuan. Untuk zat padat dan zat cair, air pada suhu 4°C digunakan sebagai acuan (berat jenis = 1).
  - aluminium: 2,68, besi: 7,87, nikel: 8,69, tembaga: 8,82, timbal: 11,43, emas: 19,32

### Hari 10: Jangka sorong
- Sumber: bab6.json §1 "Pekerjaan Pengukuran"; bab6.json §2 "Jangka sorong"
- Kegiatan: 3D baca jangka sorong.
- Kosakata: 測定の作業（そくていのさぎょう） = Pekerjaan Pengukuran; ノギス = Jangka sorong; 角度（かくど） = sudut; サンプル = sampel; 読み（よみ） = cara baca; membaca; 道具（どうぐ） = alat; 従って（したがって） = oleh karena itu; 選び（えらび） = memilih; memutuskan; 動き（うごき） = gerakan; 解説（かいせつ） = penjelasan
- Aturan / poin dari materi:
  - Umumnya kalibrasi dilakukan oleh produsen alat ukur sebelum pengiriman. Dalam hal ini akan ada sertifikat kalibrasinya. Setelah membeli alat ukur, pengguna akan melakukan kalibrasi secara berkala dalam jangka waktu menurut…
  - Misalnya, skala pada alat ukur harus dilihat tegak lurus pada skala tersebut. Jika dilihat dari arah miring, hasil pembacaan dapat menjadi berbeda. Hal ini disebut paralaks.
  - Permukaan pengukuran dan permukaan geser dibersihkan sebelum mengukur. Periksa apakah penggeser dapat bergerak dengan lancar dan tidak goyang.
  - Pertama, bersihkan benda yang ingin diukur. Jika ada beram, maka harus dihilangkan.

### Hari 11: Mikrometer dan dial
- Sumber: bab6.json §3 "Mikrometer"; bab6.json §4 "Alat Ukur Lainnya"; bab6.json §5 "Piranti Ukur Dial"; bab6.json §7 "Pengukur Referensi dan Pengukur Batas"
- Kegiatan: 3D baca mikrometer.
- Kosakata: マイクロメータ = Mikrometer; その他の測定器（そのほかのそくていき） = Alat Ukur Lainnya; ダイヤルゲージ = dial gauge (jam ukur); 基準ゲージ・限界ゲージ（きじゅんげーじ・げんかいげーじ） = Pengukur Referensi dan Pengukur Batas; 図面（ずめん） = gambar kerja; 形状（けいじょう） = bentuk; 合格（ごうかく） = lulus (ujian); 配置（はいち） = pengaturan (sumber daya); penyebaran; 必ず（かならず） = pasti; 場所（ばしょ） = tempat
- Aturan / poin dari materi:
  - Perbedaan akibat pemuaian termal juga berpengaruh sehingga mikrometer dan objek ukur harus berada dalam suhu ruangan (20°C).
  - Memeriksa Titik Nol Perlahan-lahan dekatkan landasan (anvil) dan spindel hingga bersentuhan. Kemudian, putar bidal hingga berputar bebas sambil berbunyi “klik-klik”. Baca skalanya dan pastikan menunjukkan 0. Untuk mikrometer…
  - Sebelum menggunakan piranti ukur dial, periksa apakah jarum panjang dan plunyer dapat bergerak dengan lancar. Periksa apakah tidak ada yang longgar pada setiap bagiannya.
  - Selain itu, jika antar permukaan ukur 2 blok pengukur digesekkan, akan terjadi fenomena yang disebut fenomena pelekatan (wringing). Jika 2 atau lebih blok pengukur digunakan dengan disusun menjadi satu, pastikan permukaan ukurnya…

### Hari 12: Gambar teknik: dasar
- Sumber: bab7.json §1 "Kertas Gambar Teknik"; bab7.json §2 "Skala"; bab7.json §3 "Garis"; bab7.json §6 "Proyeksi Sudut Ketiga"
- Kegiatan: Baca proyeksi.
- Kosakata: 製図用紙（せいずようし） = Kertas Gambar Teknik; 尺度（しゃくど） = skala; 線（せん） = Garis; 第三角法（だいさんかくほう） = Proyeksi Sudut Ketiga; 指示（しじ） = instruksi; 主な（おもな） = utama; 良い（よい） = baik; 大きな（おおきな） = besar; 分かり（わかり） = memahami (bentuk sambung); 使い（つかい） = disuruh pergi; pesuruh
- Aturan / poin dari materi:
  - Tabel 7-1: Jenis Garis pada Gambar Teknik Garis tebal Untuk menunjukkan bagian objek Garis Kontur solid yang terlihat Garis Untuk penulisan dimensi Dimensi Garis tipis Garis solid Ditarik dari gambar untuk Ekstensi mencantumkan…
  - Ukuran gambar teknik diprioritaskan menggunakan ukuran seri A (A0, A1, A2, A3 dan A4). Ukuran seri B (seperti B4 atau B5) dan ukuran kertas surat tidak digunakan dalam gambar teknik.
  - Selain itu, sedapat mungkin gunakan kertas terkecil yang dapat menggambarkan objek dengan jelas tanpa menggunakan kertas ukuran besar yang tak diperlukan.

### Hari 13: Gambar teknik: dimensi dan toleransi
- Sumber: bab7.json §9 "Dasar-dasar Penunjukan Dimensi"; bab7.json §12 "Penulisan Toleransi"; bab7.json §16 "Toleransi Geometris"
- Kegiatan: Cek ukuran.
- Kosakata: データム = Datum; 寸法指示の基本（すんぽうしじのきほん） = Dasar-dasar Penunjukan Dimensi; 公差の表記（こうさのひょうき） = Penulisan Toleransi; 幾何公差（きかこうさ） = Toleransi Geometris; 同じ（おなじ） = sama; 例えば（たとえば） = misalnya; 機能（きのう） = fungsi; 対して（たいして） = untuk; mengenai; per; 小さ（ちいさ） = kecil; 種類（しゅるい） = jenis
- Aturan / poin dari materi:
  - Pada gambar teknik harus ditunjukkan dimensi yang diperlukan dan mencukupi untuk fungsi dan pembuatan. Sedapat mungkin, dimensi ditunjukkan pada gambar tampak depan. Secara prinsip, dimensi yang digambar adalah dimensi akhir.…
  - Saat menunjukkan toleransi geometris pada suatu permukaan, gunakan panah yang diarahkan ke garis kontur bentuk geometri atau ke perpanjangan garis kontur tersebut.
  - Saat menunjukkan toleransi geometris pada garis sumbu, gunakan panah yang diarahkan ke perpanjangan garis dimensi.
  - Sama seperti toleransi geometris, jika permukaan dijadikan datum, penunjukannya dilakukan pada garis kontur atau pada perpanjangan garis kontur. Jika yang dijadikan datum adalah garis sumbu, penunjukan dilakukan pada perpanjangan…

### Hari 14: Sifat logam
- Sumber: bab9.json §1 "Sifat Fisik Dasar Logam"; bab9.json §2 "Sifat Mekanik dan Evaluasinya"; bab9.json §3 "Struktur Material dan Perlakuan Panas"
- Kegiatan: Cocokkan logam.
- Kosakata: 弾性（だんせい） = sifat elastis; 熱処理（ねつしょり） = perlakuan panas; 金属の基本的な物理的性質（きんぞくのきほんてきなぶつりてきせいしつ） = Sifat Fisik Dasar Logam; 機械的性質と評価（きかいてきせいしつとひょうか） = Sifat Mekanik dan Evaluasinya; 材料の組織と熱処理（ざいりょうのそしきとねつしょり） = Struktur Material dan Perlakuan Panas; 圧延（あつえん） = pengerolan logam; アルミニウム = aluminium; 強度（きょうど） = kekuatan; 多く（おおく） = banyak; sebagian besar; berlimpah; 重要（じゅうよう） = penting
- Aturan / poin dari materi:
  - Logam merupakan bahan penting yang digunakan dalam banyak produk disekitar kita. Logam memiliki banyak sifat khusus yang tak dimiliki bahan lain. Memahami sifat-sifat tersebut sangat penting untuk memproses logam secara aman dan…
  - Sifat dasar logam, disebut juga sifat fisik, antara lain berat, warna, kemampuan menghantarkan listrik, dan kemampuan menghantarkan panas.
  - Sifat fisik yang spesifik pada logam mencakup berikut ini:

### Hari 15: Pemesinan dan gerinda
- Sumber: bab9.json §4 "Proses Pemesinan"; bab9.json §5 "Proses Penggerindaan dan Pemolesan"
- Kegiatan: Urutan kerja.
- Kosakata: 切削加工（せっさくかこう） = Proses pemesinan (pemotongan); 研削・研磨加工（けんさく・けんまかこう） = Proses Penggerindaan dan Pemolesan; 成形（せいけい） = pembentukan; 旋盤（せんばん） = mesin bubut; 仕上げ（しあげ） = finishing; 発生（はっせい） = terjadinya; timbul; 状態（じょうたい） = keadaan; 回転（かいてん） = putaran; 作業中（さぎょうちゅう） = sedang bekerja; 適した（てきした） = cocok; sesuai
- Aturan / poin dari materi:
  - Pusat pemesinan horizontal: Biasanya dilengkapi dengan meja putar (meja indeks), sehingga memungkinkan pemrosesan 4 sisi benda kerja (permukaan atas dan 3 sisi samping) tanpa harus memindahkan atau memutar benda kerja.
  - Pemesinan adalah metode pengerjaan menggunakan alat potong untuk mengikis material logam sedikit demi sedikit hingga menjadi bentuk yang diinginkan. Seperti seorang pemahat yang mengukir kayu untuk membentuknya, logam diukir…
  - Material diputar, dan alat potong diarahkan untuk mengikis material. Cocok untuk membuat produk berbentuk batang bulat atau cakram. Pada mesin bubut, ada “rahang" yang lunak dan dipasang pada cekam (penjepit benda kerja). Ini…

### Hari 16: Las, cor, plastik, cat
- Sumber: bab9.json §6 "Pengelasan, Pengecoran Logam dan Pengolahan Plastis"; bab10.json §6 "Pembentukan Plastik"; bab10.json §7 "Teknik Pengecatan"
- Kegiatan: Kenali proses.
- Kosakata: 研磨加工（けんまかこう） = Penggerindaan dan pemolesan; 塗装（とそう） = pengecatan; 溶接・鋳造・塑性加工（ようせつ・ちゅうぞう・そせいかこう） = Pengelasan, Pengecoran Logam dan Pengolahan Plastis; プラスチック成形（ぷらすちっくせいけい） = Pembentukan Plastik; 塗装技術（とそうぎじゅつ） = Teknik Pengecatan; 組織（そしき） = organisasi; 良く（よく） = dengan baik, sering; 効率（こうりつ） = efisiensi; 防ぎ（ふせぎ） = pencegahan; 説明（せつめい） = penjelasan
- Aturan / poin dari materi:
  - Pengelasan, pengecoran, dan pengolahan plastis adalah teknik penting untuk memproses logam menjadi bentuk yang diinginkan. Berbeda dengan pemesinan yang mengikis benda, pada pengolahan plastis bentuk logam diubah dengan…
  - (1) Pengelasan Pengelasan adalah teknik yang menggunakan panas dan tekanan untuk melelehkan dan menyambungkan beberapa komponen logam. Teknik ini menciptakan ikatan yang lebih kuat dibanding menggunakan lem atau sekrup.…
  - Jenis pengelasan: Salah satu metode pengelasan yang umum adalah pengelasan busur listrik. Metode ini mengalirkan listrik antara logam dan elektroda untuk menciptakan percikan api (busur listrik) guna melelehkan dan menyambung…

### Hari 17: Operasi mesin dan abnormal
- Sumber: bab8.json §2 "Pengoperasian Mesin dan Pencegahan Bahaya"; bab8.json §3 "Penggunaan APD dan Respon Kondisi Abnormal"; bab8.json §6 "Inspeksi Berkala dan Inspeksi Harian"
- Kegiatan: Inspeksi harian, berhenti darurat.
- Kosakata: 設備の予防保全（せつびのよぼうほぜん） = Pemeliharaan preventif peralatan; 機械操作と危険防止（きかいそうさときけんぼうし） = Pengoperasian Mesin dan Pencegahan Bahaya; 保護具の使用と緊急時対応（ほごぐのしようときんきゅうじたいおう） = Penggunaan APD dan Respon Kondisi Abnormal; 定期点検、日常点検（ていきてんけん、にちじょうてんけん） = Inspeksi Berkala dan Inspeksi Harian; 重大（じゅうだい） = serius; 発見（はっけん） = penemuan; 知らない（しらない） = tidak tahu; 勝手に（かってに） = seenaknya; tanpa izin; 何か（なにか） = sesuatu; beberapa; setiap; 変な（へんな） = aneh
- Aturan / poin dari materi:
  - Sebelum mulai bekerja, selalu pastikan mesin berfungsi dengan baik. Jika ada kerusakan, perbaiki terlebih dahulu sebelum menggunakannya.
  - Selain itu, mesin yang menggunakan listrik secara langsung sebagai sumber tenaga wajib dihubungkan ke arde (pembumian) untuk mencegah sengatan listrik. Juga, jangan pernah menyentuh stopkontak atau sakelar listrik dengan tangan…
  - Mesin bor duduk: Mata bor berputar dengan kecepatan tinggi. Karena sarung tangan bisa tersangkut oleh mata bor dan menyebabkan cedera parah pada jari atau tangan, sarung tangan tidak boleh dipakai saat bekerja.
  - Gerinda: Jika pada "batu gerinda" ada retak atau cacat, batu gerinda dapat pecah dan terlempar dengan kecepatan tinggi saat digunakan. Sebelum digunakan, periksa secara visual, putar ringan tanpa kontak benda kerja, dan pastikan…

### Hari 18: Inspeksi mutu
- Sumber: bab5.json §1 "Dasar dan Pekerjaan inspeksi Mutu"; bab5.json §2 "Jenis Inspeksi"; bab5.json §3 "Perhitungan persentase barang tidak sesuai"; bab5.json §10 "Uji Sensorik"
- Kegiatan: Sortir cacat, hitung persentase.
- Kosakata: 破壊検査（はかいけんさ） = Inspeksi destruktif; 非破壊検査（ひはかいけんさ） = Inspeksi non-destruktif; 品質検査の基本と作業（ひんしつけんさのきほんとさぎょう） = Dasar dan Pekerjaan inspeksi Mutu; 検査の種類（けんさのしゅるい） = Jenis Inspeksi; 不適合品率の計算（ふてきごうひんりつのけいさん） = Perhitungan persentase barang tidak sesuai; 官能検査（かんのうけんさ） = Uji Sensorik; 試験（しけん） = ujian; 将来（しょうらい） = masa depan; 自分（じぶん） = diri sendiri; 調べ（しらべ） = memeriksa (bentuk sambung)
- Aturan / poin dari materi:
  - Inspeksi mutu dilakukan dengan mematuhi standar inspeksi dan dokumen prosedur inspeksi. Standar inspeksi tidak boleh diubah dengan keputusan sendiri. Selain itu, hasil inspeksi harus direkam dengan benar.
  - Walaupun tahu hasilnya akan sama setiap hari, dilarang untuk mengisi data tanpa melakukan inspeksi. Sebaiknya hasil inspeksi segera direkam untuk mencegah mengisi data yang salah.
  - Jika dalam pekerjaan terjadi kondisi berikut, jangan ambil keputusan sendiri, tetapi hubungi atasan atau bagian penanggungjawab mutu.
  - Jika ditemukan kesalahan dalam catatan sebelumnya (meskipun itu bukan dalam pekerjaan yang dilakukan sendiri)

### Hari 19: Pengujian bahan dan NDT
- Sumber: bab5.json §4 "Uji Tarik"; bab5.json §5 "Uji Kekerasan"; bab5.json §9 "Inspeksi Non-Destruktif"; bab9.json §8 "Inspeksi Non-Destruktif"
- Kegiatan: Pilih uji yang tepat.
- Kosakata: 引張試験（ひっぱりしけん） = Uji Tarik; 硬さ試験（かたさしけん） = Uji Kekerasan; 応じて（おうじて） = sesuai dengan; 分かる（わかる） = mengerti; 間違え（まちがえ） = keliru; 扱う（あつかう） = menangani; 定め（さだめ） = ketetapan; aturan; 汚れ（よごれ） = kotoran; noda; 前に（まえに） = di depan; sebelumnya; 行う（おこなう） = melakukan
- Aturan / poin dari materi:
  - Bagian atas dan bawah sampel dipegang untuk ditarik secara perlahan. Besaran gaya tarik diukur pada saat tersebut. Selain itu, perpanjangan sampelnya juga diukur. Dua titik ukur ditandai pada sampel untuk mengukur jarak antara…
  - Tegangan dapat diketahui dengan membagi gaya yang diukur dengan luas penampang sampel. Regangan dapat diketahui dengan membagi perpanjangan ketika diberi gaya dengan jarak sebelum diberi gaya.
  - Adalah tegangan maksimal yang dapat ditahan material sebelum Kekuatan mengalami luluh. Satuan yang digunakan adalah MPa. Disebut juga Luluh titik luluh atau tegangan luluh.
  - Kekerasan Rockwell harus dipilih skalanya tergantung kekuatan materialnya. Skalanya dari A hingga K (I dan J tidak digunakan). Berdasarkan skalanya, bentuk indentor dan gaya uji total akan berubah.

### Hari 20: Puncak: satu komponen
- Sumber: bab7.json (seluruh bab: Pembuatan Gambar Teknik); bab8.json (seluruh bab: Pengoperasian dan Pengelolaan Mesin); bab6.json (seluruh bab: Pengukuran)
- Kegiatan: 3D: baca gambar, proses, ukur, lapor.
- Kosakata: 表面性状パラメータ（ひょうめんせいじょうぱらめーた） = Parameter tekstur permukaan; 品質管理（ひんしつかんり） = pengendalian mutu; その他の比較測定器（そのほかのひかくそくていき） = Alat Ukur Komparatif Lainnya; 文字（もじ） = Huruf; 図面の種類（ずめんのしゅるい） = Jenis Gambar Teknik; 正面図（しょうめんず） = Gambar Tampak Depan; 断面図（だんめんず） = Gambar Penampang; 寸法線の記入法（すんぽうせんのきにゅうほう） = Pencantuman Garis Dimensi; 寸法数値の記入法（すんぽうすうちのきにゅうほう） = Pencantuman Nilai Dimensi; 寸法補助記号（すんぽうほじょきごう） = Simbol Bantu Dimensi
- Aturan / poin dari materi:
  - Gambar proyeksi yang paling jelas menunjukkan bentuk dan fungsi objek disebut gambar tampak depan (gambar proyeksi utama). Gambar tampak depan perakitan harus dibuat searah dengan arah penggunaan objek. Kemudian, gambar tampak…
  - Usahakan sedapat mungkin menghindari penggunaan garis tersembunyi. Oleh karena itu, gambar tampak depan harus dipilih sedemikian rupa garis tersembunyi dapat diminimalkan.
  - Nilai dimensi ditulis sedemikian rupa dapat dibaca dari arah tepi bawah atau tepi kanan gambar. Secara prinsip, ditulis kira-kira di tengah atas garis dimensi. Garis dimensi tidak boleh ditumpangkan pada garis lainnya.
  - Pada tabel ditunjukkan simbol-simbol yang dapat ditambahkan sebelum nilai dimensi.

## Linen Supply — `data/latih-ssw/linen-supply.json`
Sumber: `data/ssw/linen-supply/`. Pelatih: 林[はやし]さん (工場主任). Puncak hari 20: satu batch dari masuk sampai kirim.

**Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber.**


### Hari 1: Pekerjaan dan ujian
- Sumber: bab1.json §1 "Syarat 1号 dan sumber ujian"; bab1.json §2 "Ujian lama 初級 / 専門級"
- Kegiatan: Tur pabrik laundry.
- Kosakata: リネンサプライ（りねんさぷらい） = laundry linen (penyedia linen); 特定技能（とくていぎのう） = keterampilan khusus (SSW); 評価試験（ひょうかしけん） = ujian evaluasi; 初級（しょきゅう） = tingkat dasar; 専門級（せんもんきゅう） = tingkat spesialis; 学科試験（がっかしけん） = ujian tulis; 実技試験（じつぎしけん） = ujian praktik; 入荷（にゅうか） = barang masuk; 出荷（しゅっか） = pengiriman; 直接雇用（ちょくせつこよう） = rekrut langsung
- Aturan / poin dari materi:
  - Penyelenggara: 一般社団法人 日本リネンサプライ協会 (JLSA). Jenis: 初級 (keterampilan dasar), 専門級 (keterampilan umum yang harus dimiliki pekerja初級).
  - Tingkat keterampilan: lulus リネンサプライ分野特定技能1号評価試験. Bahasa: setara A2.2 (JF Standard / 日本語教育の参照枠).
  - Pekerjaan: rangkaian proses linen dari penerimaan (入荷) hingga pengiriman (出荷); pekerjaan terkait (angkut bahan, bersih-bersih) boleh dikerjakan sambil lalu.

### Hari 2: K3 saat masuk dan sebelum kerja
- Sumber: bab5.json §1 "K3 pekerjaan finishing"
- Kegiatan: Cek keselamatan.
- Kosakata: 安全衛生（あんぜんえいせい） = keselamatan & kesehatan kerja; 保護具（ほごぐ） = APD; 応急措置（おうきゅうそち） = pertolongan pertama; 整理（せいり） = pemilahan (5S: memilah yang perlu dan tidak); 整頓（せいとん） = penataan (5S: menata agar mudah diambil); 清掃（せいそう） = pembersihan (5S: membersihkan); 清潔（せいけつ） = kebersihan (5S: menjaga kebersihan); 躾（しつけ） = disiplin; 安全（あんぜん） = keselamatan; aman; 衛生（えいせい） = kebersihan; sanitasi
- Aturan / poin dari materi:
  - ① Pendidikan K3 saat direkrut; ② konfirmasi keselamatan sebelum kerja; ③ 整理・整頓・清掃・清潔・躾; ④ konfirmasi keselamatan antar pekerja; ⑤ cek APD, rambu & alat keselamatan; ⑥ cek penggunaan alat pengaman; ⑦ pertolongan pertama saat ada…
  - Cedera saat bekerja → segera sampaikan ke orang di sekitar. Patuhi waktu, jangan terlambat.
  - Alat bersih-bersih selalu bersih; sapu dsb. diletakkan di tempat ditentukan (soal 専門級 ○).

### Hari 3: 5S dan lapor cedera
- Sumber: bab5.json §1 "K3 pekerjaan finishing"
- Kegiatan: Rapikan area.
- Kosakata: 応急（おうきゅう） = pertolongan darurat; 措置（そち） = tindakan; langkah; 安全衛生（あんぜんえいせい） = keselamatan & kesehatan kerja; 保護具（ほごぐ） = APD; 応急措置（おうきゅうそち） = pertolongan pertama; 整理（せいり） = pemilahan (5S: memilah yang perlu dan tidak); 整頓（せいとん） = penataan (5S: menata agar mudah diambil); 清掃（せいそう） = pembersihan (5S: membersihkan); 清潔（せいけつ） = kebersihan (5S: menjaga kebersihan); 躾（しつけ） = disiplin
- Aturan / poin dari materi:
  - ① Pendidikan K3 saat direkrut; ② konfirmasi keselamatan sebelum kerja; ③ 整理・整頓・清掃・清潔・躾; ④ konfirmasi keselamatan antar pekerja; ⑤ cek APD, rambu & alat keselamatan; ⑥ cek penggunaan alat pengaman; ⑦ pertolongan pertama saat ada…
  - Cedera saat bekerja → segera sampaikan ke orang di sekitar. Patuhi waktu, jangan terlambat.

### Hari 4: Jenis mesin dasar
- Sumber: bab2.json §1 "Jenis mesin"
- Kegiatan: Kenali mesin.
- Kosakata: スプレッダーフィーダー（すぷれっだーふぃーだー） = mesin pengumpan lembaran; 投入機（とうにゅうき） = mesin pengumpan; ロールアイロナー（ろーるあいろなー） = setrika rol; チェストロール機（ちぇすとろーるき） = chest roller; カレンダーロール機（かれんだーろーるき） = calender roller; タオルフォルダー（たおるふぉるだー） = mesin lipat handuk; 畳み機（たたみき） = mesin lipat; トンネルフィニッシャー（とんねるふぃにっしゃー） = tunnel finisher; スタッカー（すたっかー） = mesin penumpuk; 検品装置（けんぴんそうち） = alat inspeksi
- Aturan / poin dari materi:
  - スプレッダーフィーダー (投入機) — mesin pengumpan/penebar lembaran; ロールアイロナー (ロール機) — setrika rol; 浴衣・ガウン投入機; タオルフォルダー (畳み機); ユニフォーム・ガウンフォルダー; トンネルフィニッシャー (連続式熱風乾燥仕上げ機).
  - シーツ・包布フォルダー, 浴衣・ガウン畳み機, スタッカー (積み重ね機), 検品装置, 金属探知機 (検針装置), 結束機・包装機.
  - Roller ironer ada tipe チェストロール機 dan カレンダーロール機. Mesin pengumpan seprai dan mesin pengumpan gaun/yukata berbeda.

### Hari 5: Jenis mesin lanjutan
- Sumber: bab2.json §1 "Jenis mesin"
- Kegiatan: Kenali mesin tambahan.
- Kosakata: 金属探知機（きんぞくたんちき） = detektor logam; 検針装置（けんしんそうち） = detektor jarum; 結束機（けっそくき） = mesin pengikat; 包装機（ほうそうき） = mesin pembungkus; 非常停止（ひじょうていし） = berhenti darurat; ワックス布（わっくすぬの） = kain lilin; メニュー設定（めにゅーせってい） = pengaturan menu program; ロール機（ロールき） = mesin setrika rol (ironer); フォルダー = mesin pelipat; タオル = handuk
- Aturan / poin dari materi:
  - Saat mengatur kecepatan roll: kecepatan folder lebih cepat dibanding roll (kunci resmi ○).
  - Chest roll perlu sesekali dilewati kain lilin (ワックス布). Handuk berbelakang-depan dimasukkan ke towel folder dengan sisi belakang di atas.
  - Cross folder pada roll machine tidak dapat melipat akurat tanpa mengukur panjang seprai/duvet (pernyataan sebaliknya = SALAH).

### Hari 6: Linen hotel
- Sumber: bab3.json §1 "Jenis linen"
- Kegiatan: Sortir linen.
- Kosakata: シーツ（しーつ） = seprai; デュベカバー（でゅべかばー） = sarung selimut duvet; 包布（くるみふ） = sarung selimut; ピローケース（ぴろーけーす） = sarung bantal; 浴衣（ゆかた） = yukata; ガウン（がうん） = gaun/jubah; 館内着（かんないぎ） = pakaian dalam hotel; テーブルクロス（てーぶるくろす） = taplak meja; ナプキン（なぷきん） = serbet; 厨房白衣（ちゅうぼうはくい） = jas putih dapur
- Aturan / poin dari materi:
  - シーツ (seprai), デュベ (羽毛布団) カバー / 包布, ピローケース (sarung bantal), タオル, 浴衣・ガウン・館内着, テーブルクロス, ナプキン, サービスウェア, 厨房白衣, ワーキングウェア.
  - Seprai, duvet cover, sarung bantal, ドローシーツ (draw sheet), 病衣・パジャマ.
  - ポリエステル adalah serat sintetis dan mudah menghasilkan listrik statis (soal contoh ○). Pernyataan 'polyester adalah serat alam terbanyak dikonsumsi' = SALAH.

### Hari 7: Linen rumah sakit
- Sumber: bab3.json §1 "Jenis linen"
- Kegiatan: Sortir terpisah.
- Kosakata: 病衣（びょうい） = pakaian pasien; ドローシーツ（どろーしーつ） = draw sheet; ポリエステル（ぽりえすてる） = poliester; 静電気（せいでんき） = listrik statis; ホテルリネン = linen hotel; デュベ = selimut duvet; 羽毛布団（うもうぶとん） = selimut bulu; カバー = sarung/penutup; サービスウェア = seragam layanan; ワーキングウェア = pakaian kerja
- Aturan / poin dari materi:
  - ピローケース dan ガウン adalah barang yang berbeda; ガウン punya sisi belakang & depan.

### Hari 8: Serat dan sifatnya
- Sumber: bab3.json §1 "Jenis linen"
- Kegiatan: Kuis serat.
- Kosakata: 病院寝具（びょういんしんぐ） = perlengkapan tidur rumah sakit; パジャマ = piyama; 羽（はね） = sayap, bulu; 毛（け） = bulu; 布団（ふとん） = kasur
- Aturan / poin dari materi:
  - シーツ (seprai), デュベ (羽毛布団) カバー / 包布, ピローケース (sarung bantal), タオル, 浴衣・ガウン・館内着, テーブルクロス, ナプキン, サービスウェア, 厨房白衣, ワーキングウェア.
  - Seprai, duvet cover, sarung bantal, ドローシーツ (draw sheet), 病衣・パジャマ.
  - ポリエステル adalah serat sintetis dan mudah menghasilkan listrik statis (soal contoh ○). Pernyataan 'polyester adalah serat alam terbanyak dikonsumsi' = SALAH.

### Hari 9: Mesin pengumpan seprai
- Sumber: bab2.json §1 "Jenis mesin"; bab2.json §2 "Operasi mesin"
- Kegiatan: 3D pasang seprai ke feeder.
- Kosakata: ロール = rol/gulungan; ユニフォーム = seragam; ガウンフォルダー（がうんふぉるだー） = mesin pelipat gaun; チェストロール = rol dada (mesin setrika linen); カレンダーロール = rol kalender (pengepres/setrika linen); ワックス = wax (pelapis lantai); 装置（そうち） = perangkat; 金属（きんぞく） = logam; 探知機（たんちき） = alat pendeteksi; 非常（ひじょう） = darurat; luar biasa
- Aturan / poin dari materi:
  - Sebelum mulai kerja: periksa tombol berhenti darurat (menekannya menghentikan mesin) — soal contoh ○.
  - Mesin masukkan yukata & lipat yukata: beda kecepatan besar dengan roll ironer tidak membuat rapi (SALAH).
  - Cara menyalakan/mematikan daya; cara berhenti darurat (非常停止); pengaturan menu sesuai linen. 専門級 tambahan: pengaturan kecepatan tiap mesin dan tekanan udara & uap yang dibutuhkan.

### Hari 10: Roll ironer
- Sumber: bab2.json §2 "Operasi mesin"
- Kegiatan: Atur kecepatan sesuai materi.
- Kosakata: ambil dari teks sumber (tidak ada di vocab.json)
- Aturan / poin dari materi:
  - Linen tersangkut → hentikan mesin segera. Bunyi buzzer mesin → laporkan ke leader.

### Hari 11: Mesin yukata dan gaun
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Masukkan dengan arah benar.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.
  - Cara memasukkan ke: スプレッダーフィーダー, Sabuk masuk roll ironer secara langsung, mesin yukata/gaun, towel folder, uniform/gaun folder, dan menggantung di hanger ke tunnel finisher/folder.
  - Klasifikasi linen bermasalah menurut penyebab (事由別分類) dan analisis penyebab. Ujian praktik: temukan & klasifikasikan cacat linen, tentukan penyebab.

### Hari 12: Towel folder
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: 3D lipat handuk.
- Kosakata: 異音（いおん） = bunyi tidak normal; 事由別分類（じゆうべつぶんるい） = klasifikasi menurut alasan; 機械（きかい） = mesin; 投入（とうにゅう） = memasukkan, menebar; 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini
- Aturan / poin dari materi:
  - Linen jadi diklasifikasi menurut jenis, ukuran, pelanggan, lalu diikat/dibungkus dengan jumlah tertentu. Praktik: ganti tali mesin pengikat lalu ikat linen.

### Hari 13: Uniform folder dan tunnel
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Gantung di hanger.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.

### Hari 14: Rawat mesin
- Sumber: bab4.json §2 "Perawatan mesin"
- Kegiatan: Cek harian.
- Kosakata: チョコ = coklat
- Aturan / poin dari materi:
  - Bunyi aneh dari mesin: jangan lanjut bekerja, laporkan (soal contoh: lanjut bekerja = SALAH).
  - Kelonggaran/putus sabuk & pita pemandu; gerak komponen bergerak (chuck/clamp) bermasalah; lampu padam; bunyi/getaran tidak normal.
  - 専門級: チョコ停 = mesin berhenti sementara yang bisa pulih dengan menemukan penyebab dan perawatan ringan; bila bukan チョコ停 → laporkan ke kepala pabrik untuk dicari solusi.

### Hari 15: Inspeksi linen cacat
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Temukan noda dan sobek.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.

### Hari 16: Analisis penyebab
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Klasifikasi penyebab.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.

### Hari 17: Ikat dan kemas
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Hitung per pelanggan.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.

### Hari 18: Tugas pengelolaan lini
- Sumber: bab4.json §1 "Pekerjaan finishing"
- Kegiatan: Atur urutan kerja.
- Kosakata: 機械投入（きかいとうにゅう） = memasukkan ke mesin; 検品（けんぴん） = inspeksi barang; 結束（けっそく） = mengikat; 包装（ほうそう） = membungkus; 不具合（ふぐあい） = cacat / ketidaksesuaian; ライン管理（らいんかんり） = pengelolaan lini; チョコ停（ちょこてい） = berhenti sebentar (bisa pulih cepat); ベルト（べると） = sabuk; ガイドテープ（がいどてーぷ） = pita pemandu; クランプ（くらんぷ） = penjepit
- Aturan / poin dari materi:
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.

### Hari 19: Ulangan K3 dan mesin
- Sumber: bab5.json (seluruh bab: Keselamatan & Kesehatan Kerja); bab2.json (seluruh bab: Mesin & Operasinya)
- Kegiatan: KY di lini.
- Kosakata: 停止（ていし） = berhenti; スプレッダーフィーダー（すぷれっだーふぃーだー） = mesin pengumpan lembaran; 投入機（とうにゅうき） = mesin pengumpan; ロールアイロナー（ろーるあいろなー） = setrika rol; チェストロール機（ちぇすとろーるき） = chest roller; カレンダーロール機（かれんだーろーるき） = calender roller; タオルフォルダー（たおるふぉるだー） = mesin lipat handuk; 畳み機（たたみき） = mesin lipat; トンネルフィニッシャー（とんねるふぃにっしゃー） = tunnel finisher; スタッカー（すたっかー） = mesin penumpuk
- Aturan / poin dari materi:
  - ① Pendidikan K3 saat direkrut; ② konfirmasi keselamatan sebelum kerja; ③ 整理・整頓・清掃・清潔・躾; ④ konfirmasi keselamatan antar pekerja; ⑤ cek APD, rambu & alat keselamatan; ⑥ cek penggunaan alat pengaman; ⑦ pertolongan pertama saat ada…
  - Cedera saat bekerja → segera sampaikan ke orang di sekitar. Patuhi waktu, jangan terlambat.
  - Sebelum mulai kerja: periksa tombol berhenti darurat (menekannya menghentikan mesin) — soal contoh ○.

### Hari 20: Puncak: satu batch penuh
- Sumber: bab2.json (seluruh bab: Mesin & Operasinya); bab3.json (seluruh bab: Pengetahuan Linen); bab4.json (seluruh bab: Pekerjaan Finishing & Perawatan Mesin)
- Kegiatan: Terima, masukkan, lipat, periksa, kemas, kirim.
- Kosakata: スプレッダーフィーダー（すぷれっだーふぃーだー） = mesin pengumpan lembaran; 投入機（とうにゅうき） = mesin pengumpan; ロールアイロナー（ろーるあいろなー） = setrika rol; チェストロール機（ちぇすとろーるき） = chest roller; カレンダーロール機（かれんだーろーるき） = calender roller; タオルフォルダー（たおるふぉるだー） = mesin lipat handuk; 畳み機（たたみき） = mesin lipat; トンネルフィニッシャー（とんねるふぃにっしゃー） = tunnel finisher; スタッカー（すたっかー） = mesin penumpuk; 検品装置（けんぴんそうち） = alat inspeksi
- Aturan / poin dari materi:
  - Sebelum mulai kerja: periksa tombol berhenti darurat (menekannya menghentikan mesin) — soal contoh ○.
  - Memeriksa listrik, udara, tekanan uap tiap mesin sesuai ketentuan sebelum operasi; membimbing pekerja dalam pekerjaan memasukkan.
  - Bunyi aneh dari mesin: jangan lanjut bekerja, laporkan (soal contoh: lanjut bekerja = SALAH).

## Perawatan Rel — `data/latih-ssw/railway-track.json`
Sumber: `data/ssw/railway-track/`. Pelatih: 山口[やまぐち]さん (保線主任). Puncak hari 20: satu malam ganti bantalan.

**Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber.**


### Hari 1: Pekerjaan 軌道整備
- Sumber: bab1.json §1 "Pekerjaan dan penyelenggara"
- Kegiatan: Tur depo.
- Kosakata: 軌道（きどう） = lintas/track; 軌道整備（きどうせいび） = pemeliharaan lintas; 日本鉄道施設協会（にほんてつどうしせつきょうかい） = Japan Railway Civil Engineering Association (JRCEA); 国土交通省（こくどこうつうしょう） = Kementerian Pertanahan, Infrastruktur, Transportasi &…; 鉄道分野（てつどうぶんや） = bidang perkeretaapian; 評価試験（ひょうかしけん） = ujian penilaian; 判断等試験（はんだんとうしけん） = ujian penilaian keputusan (situasi bergambar); 受験票（じゅけんひょう） = kartu peserta ujian; 在留カード（ざいりゅうかーど） = kartu izin tinggal; 合格証明書（ごうかくしょうめいしょ） = sertifikat kelulusan
- Aturan / poin dari materi:
  - Usia 17 tahun ke atas pada hari ujian. Di Jepang: harus punya 在留資格.
  - Pekerjaan baru, perbaikan, dan pemeliharaan lintas (軌道) beserta pemeriksaan. Contoh: 軌道検測作業 (ukur kelainan 高低・通り), レール交換作業, まくらぎ交換作業, バラストを取り扱う作業, 保安設備を取り扱う作業 (mis. pasang/lepas 脱線防止ガード).
  - Pelaksana ujian: 一般社団法人 日本鉄道施設協会; kementerian pengawas: 国土交通省 鉄道局. Jalur lain: lulus 技能実習2号 (軌道保守整備) dengan baik = bebas ujian keterampilan ini.

### Hari 2: Ujian dan syarat
- Sumber: bab1.json §1 "Pekerjaan dan penyelenggara"; bab1.json §2 "Format ujian"
- Kegiatan: Kuis.
- Kosakata: 軌道検測作業（きどうけんそくさぎょう） = pekerjaan pengukuran rel; レール交換作業（レールこうかんさぎょう） = pekerjaan penggantian rel; 軌道保守整備（きどうほしゅせいび） = perawatan dan pemeliharaan rel; 保安設備（ほあんせつび） = fasilitas keselamatan; 鉄道局（てつどうきょく） = Biro Perkeretaapian; ガード = pelindung; guard; カード = kartu; 整備（せいび） = perawatan; pemeliharaan; 日本（にほん） = Jepang; 鉄道（てつどう） = kereta api
- Aturan / poin dari materi:
  - Biaya 8.000 yen (termasuk pajak), biaya transfer ditanggung peserta. Alur: kirim formulir + foto + salinan 在留カード/paspor (e-mail) → konfirmasi → bayar → 受験票 (dikirim mulai 2 minggu sebelum ujian) → ujian → hasil lewat e-mail.
  - Foto: JPEG, latar polos, menghadap depan, 4×3 cm, ≤ 6 bulan. Bawa: 受験票 cetak, ID (sama dengan formulir), pensil & penghapus. HP/jam pintar dilarang di ruang ujian; soal tidak boleh dibawa pulang.
  - Bahasa: JFT-Basic atau JLPT N4 ke atas. Lulus tidak menjamin status/visa diberikan.

### Hari 3: APD dan rapat pagi
- Sumber: bab4.json §1 "Keselamatan dan pelaporan"
- Kegiatan: Pakai APD.
- Kosakata: 見張員（みはりいん） = penjaga/pengawas jalur; 線路内（せんろない） = di dalam lintas; 触車（しょくしゃ） = tertabrak kereta; ミーティング（みーてぃんぐ） = rapat/briefing; 点検（てんけん） = inspeksi/pemeriksaan; 報告（ほうこく） = pelaporan; 停止（ていし） = berhenti; 保護具（ほごぐ） = APD
- Aturan / poin dari materi:
  - Sebelum kerja: rapat pagi (ミーティング), periksa alat, pahami jadwal kereta dan area kerja. Patuhi penjaga (見張員) dan sinyal.
  - Bila melihat orang berjalan di lintas di luar perlintasan: hentikan kereta sesuai prosedur (misal dengan sinyal berhenti/pemberitahuan ke petugas) — jangan abaikan.
  - Pakai APD: helm, sepatu pengaman, rompi reflektif, sarung tangan. Jangan lari/lompat di lintas; hati-hati batu balas licin.

### Hari 4: Penjaga dan sinyal
- Sumber: bab4.json §1 "Keselamatan dan pelaporan"
- Kegiatan: Patuhi aba-aba.
- Kosakata: 見張員（みはりいん） = penjaga/pengawas jalur; 線路内（せんろない） = di dalam lintas; 触車（しょくしゃ） = tertabrak kereta; ミーティング（みーてぃんぐ） = rapat/briefing; 点検（てんけん） = inspeksi/pemeriksaan; 報告（ほうこく） = pelaporan; 停止（ていし） = berhenti; 保護具（ほごぐ） = APD
- Aturan / poin dari materi:
  - Lapor segera semua kelainan — meskipun kecil (mis. kebocoran oli kecil tetap dilaporkan). Alat kotor dibersihkan setelah dipakai.

### Hari 5: Lapor kelainan
- Sumber: bab4.json §1 "Keselamatan dan pelaporan"
- Kegiatan: Latihan lapor.
- Kosakata: 見張員（みはりいん） = penjaga/pengawas jalur; 線路内（せんろない） = di dalam lintas; 触車（しょくしゃ） = tertabrak kereta; ミーティング（みーてぃんぐ） = rapat/briefing; 点検（てんけん） = inspeksi/pemeriksaan; 報告（ほうこく） = pelaporan; 停止（ていし） = berhenti; 保護具（ほごぐ） = APD
- Aturan / poin dari materi:
  - Sebelum kerja: rapat pagi (ミーティング), periksa alat, pahami jadwal kereta dan area kerja. Patuhi penjaga (見張員) dan sinyal.
  - Bila melihat orang berjalan di lintas di luar perlintasan: hentikan kereta sesuai prosedur (misal dengan sinyal berhenti/pemberitahuan ke petugas) — jangan abaikan.
  - Pakai APD: helm, sepatu pengaman, rompi reflektif, sarung tangan. Jangan lari/lompat di lintas; hati-hati batu balas licin.

### Hari 6: Orang di lintas
- Sumber: bab4.json §1 "Keselamatan dan pelaporan"
- Kegiatan: Hentikan kereta sesuai prosedur.
- Kosakata: 見張員（みはりいん） = penjaga/pengawas jalur; 線路内（せんろない） = di dalam lintas; 触車（しょくしゃ） = tertabrak kereta; ミーティング（みーてぃんぐ） = rapat/briefing; 点検（てんけん） = inspeksi/pemeriksaan; 報告（ほうこく） = pelaporan; 停止（ていし） = berhenti; 保護具（ほごぐ） = APD
- Aturan / poin dari materi:
  - Sebelum kerja: rapat pagi (ミーティング), periksa alat, pahami jadwal kereta dan area kerja. Patuhi penjaga (見張員) dan sinyal.
  - Bila melihat orang berjalan di lintas di luar perlintasan: hentikan kereta sesuai prosedur (misal dengan sinyal berhenti/pemberitahuan ke petugas) — jangan abaikan.
  - Pakai APD: helm, sepatu pengaman, rompi reflektif, sarung tangan. Jangan lari/lompat di lintas; hati-hati batu balas licin.

### Hari 7: Rel dan bantalan
- Sumber: bab2.json §1 "Komponen lintas"
- Kegiatan: Kenali komponen.
- Kosakata: レール（れーる） = rel; まくらぎ = bantalan (sleeper); 道床（どうしょう） = lapisan balas (ballast bed); バラスト（ばらすと） = batu balas; 締結装置（ていけつそうち） = perangkat pengikat rel; 犬くぎ（いぬくぎ） = paku rel; タイプレート（たいぷれーと） = tie plate; 継目（つぎめ） = sambungan rel; 継目板（つぎめいた） = fishplate; 軌きょう（ききょう） = rangka lintas (rel + bantalan)
- Aturan / poin dari materi:
  - Batu balas (バラスト) harus keras, bersudut, dan kuat (bukan bahan mudah hancur).
  - レール (rel) menopang & menuntun roda; まくらぎ (bantalan/sleeper) menjaga jarak rel dan meneruskan beban; 道床バラスト (batu pecah) meredam & meneruskan beban ke tanah dasar; 締結装置 mengikat rel ke bantalan; 犬くぎ sebagai pengikat tradisional;…
  - Rel + bantalan + pengikat membentuk 軌きょう. 橋梁 = konstruksi yang melintasi sungai/jurang. 踏切 = perlintasan sebidang.

### Hari 8: Balas dan pengikat
- Sumber: bab2.json §1 "Komponen lintas"
- Kegiatan: Rakit potongan lintas.
- Kosakata: 軌間（きかん） = lebar sepur (gauge); 線間距離（せんかんきょり） = jarak antar jalur; 橋梁（きょうりょう） = jembatan; 踏切（ふみきり） = perlintasan sebidang; 分岐器（ぶんきき） = wesel/turnout; 軌道変位（きどうへんい） = kelainan geometri lintas; 軌道狂い（きどうくるい） = kelainan lintas; 高低（こうてい） = naik-turun (longitudinal level); 通り（とおり） = kelurusan/alignment; 水準（すいじゅん） = beda tinggi rel kiri-kanan (cross level)
- Aturan / poin dari materi:
  - 軌間 (gauge) = jarak antara dua rel. Lintas konvensional JR umumnya 1.067 mm; shinkansen/standar 1.435 mm.
  - Bukan 'jarak antara pusat jalur' — itu 線間距離 (track center spacing).

### Hari 9: Jembatan, perlintasan, gauge
- Sumber: bab2.json §1 "Komponen lintas"
- Kegiatan: Ukur gauge.
- Kosakata: 平面性（へいめんせい） = puntiran (twist); 道床バラスト（どうしょうバラスト） = balast dasar rel; 締結（ていけつ） = pengencangan, sambungan (fastening); 装置（そうち） = perangkat; 線（せん） = jalur; garis; 間（あいだ） = antara; 距離（きょり） = jarak; 変位（へんい） = perpindahan
- Aturan / poin dari materi:
  - Batu balas (バラスト) harus keras, bersudut, dan kuat (bukan bahan mudah hancur).

### Hari 10: Kelainan lintas
- Sumber: bab2.json §2 "Kelainan lintas"
- Kegiatan: Cocokkan 高低 dan 通り.
- Kosakata: 軌間狂い（きかんくるい） = penyimpangan lebar sepur; 水準狂い（すいじゅんくるい） = penyimpangan ketinggian relatif rel; 高低狂い（こうていくるい） = penyimpangan tinggi rendah rel; 平面性狂い（へいめんせいくるい） = penyimpangan kerataan (puntir) rel; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - Kelainan lintas diukur dengan 軌道検測 dan diperbaiki dengan つき固め (tamping) dan 通り整正; ukur sebelum dan sesudah kerja untuk memastikan hasilnya.
  - 軌間狂い, 水準狂い (beda tinggi kiri-kanan), 高低狂い (naik-turun sepanjang rel), 通り狂い (lurus-belok menyamping), 平面性狂い (puntiran).

### Hari 11: Periksa dan rawat alat ukur
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: Cek alat.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; バラスト作業（バラストさぎょう） = pekerjaan balast; 道床形状（どうしょうけいじょう） = bentuk dasar balast
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).
  - Menggali & mengisi kembali balas, membentuk penampang balas (道床形状), serta pekerjaan つき固め dan 通り整正.

### Hari 12: Pengukuran lintas
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: 3D ukur dan catat.
- Kosakata: 掘削（くっさく） = penggalian; 保安（ほあん） = keamanan; perlindungan; 設備（せつび） = peralatan; fasilitas; 形状（けいじょう） = bentuk; 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas
- Aturan / poin dari materi:
  - 脱線防止ガード dsb.: pasang/ganti/lepas/pulihkan. Pendukung: kendur & kencangkan pengikat (締結装置).

### Hari 13: Gali balas
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: 3D gali.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 14: Isi dan bentuk balas
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: Bentuk penampang.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 15: Padatkan (つき固め)
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: 3D tamping.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 16: Ganti bantalan
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: Urutan.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 17: Angkat dan ganti rel
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: Ikuti komando, jaga jarak.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 18: Perangkat pengaman
- Sumber: bab3.json §1 "Jenis pekerjaan"
- Kegiatan: Pasang dan lepas guard.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 保安設備（ほあんせつび） = fasilitas keselamatan; 整正（せいせい） = pelurusan/penyetelan rel
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).

### Hari 19: Ulangan keselamatan
- Sumber: bab4.json (seluruh bab: Keselamatan di Jalur (安全衛生)); bab2.json (seluruh bab: Struktur Lintas (軌道構造))
- Kegiatan: KY di lintas.
- Kosakata: レール（れーる） = rel; まくらぎ = bantalan (sleeper); 道床（どうしょう） = lapisan balas (ballast bed); バラスト（ばらすと） = batu balas; 締結装置（ていけつそうち） = perangkat pengikat rel; 犬くぎ（いぬくぎ） = paku rel; タイプレート（たいぷれーと） = tie plate; 継目（つぎめ） = sambungan rel; 継目板（つぎめいた） = fishplate; 軌きょう（ききょう） = rangka lintas (rel + bantalan)
- Aturan / poin dari materi:
  - Sebelum kerja: rapat pagi (ミーティング), periksa alat, pahami jadwal kereta dan area kerja. Patuhi penjaga (見張員) dan sinyal.
  - Bila melihat orang berjalan di lintas di luar perlintasan: hentikan kereta sesuai prosedur (misal dengan sinyal berhenti/pemberitahuan ke petugas) — jangan abaikan.
  - Pakai APD: helm, sepatu pengaman, rompi reflektif, sarung tangan. Jangan lari/lompat di lintas; hati-hati batu balas licin.

### Hari 20: Puncak: satu malam kerja
- Sumber: bab3.json (seluruh bab: Pekerjaan Utama); bab4.json (seluruh bab: Keselamatan di Jalur (安全衛生))
- Kegiatan: Rapat, ukur, ganti, padatkan, periksa, lapor.
- Kosakata: 軌道検測（きどうけんそく） = pengukuran lintas; つき固め（つきかため） = tamping (pemadatan balas); 通り整正（とおりせいせい） = perbaikan alignment; レール交換（れーるこうかん） = penggantian rel; まくらぎ交換（まくらぎこうかん） = penggantian bantalan; 道床掘削（どうしょうくっさく） = penggalian balas; 脱線防止ガード（だっせんぼうしがーど） = guard rail anti-anjlok; 吊り上げ（つりあげ） = pengangkatan; 見張員（みはりいん） = penjaga/pengawas jalur; 線路内（せんろない） = di dalam lintas
- Aturan / poin dari materi:
  - 軌道検測: ukur 高低 dan 通り. Pastikan alat ukur diperiksa lebih dulu dan dirawat bersih setelah dipakai.
  - Ganti rel lama-baru; pekerjaan pendukung seperti mengangkat (吊り上げ) rel — patuhi komando dan jaga jarak dari beban. Ganti bantalan; pendukung: menggali balas (道床掘削).
  - Sebelum kerja: rapat pagi (ミーティング), periksa alat, pahami jadwal kereta dan area kerja. Patuhi penjaga (見張員) dan sinyal.

## Perkapalan — `data/latih-ssw/shipbuilding.json`
Sumber: `data/ssw/shipbuilding/`. Pelatih: 森[もり]さん (造船指導員). Puncak hari 20: bangun satu blok kecil kapal.

**Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber. Semua hari tetap menyentuh 6 bidang kerja resmi.**


### Hari 1: Galangan, 6 bidang, ujian
- Sumber: bab1.json §1 "Penyelenggara dan syarat"; bab1.json §2 "Format ujian dan biaya"; bab1.json §3 "Alur pendaftaran"
- Kegiatan: Tur galangan.
- Kosakata: 造船（ぞうせん） = pembuatan kapal; 舶用工業（はくようこうぎょう） = industri peralatan/permesinan kapal; 日本海事協会（にほんかいじきょうかい） = ClassNK (Nippon Kaiji Kyokai); 特定技能（とくていぎのう） = keterampilan khusus (SSW); 受験案内（じゅけんあんない） = panduan peserta ujian; 学科試験（がっかしけん） = ujian tulis; 実技試験（じつぎしけん） = ujian praktik; 真偽選択法（しんぎせんたくほう） = metode pilih benar/salah (○×); 合格基準（ごうかくきじゅん） = kriteria kelulusan; 受験料（じゅけんりょう） = biaya ujian
- Aturan / poin dari materi:
  - Pada hari ujian berusia 17 tahun ke atas. Bila ujian di Jepang, harus punya status tinggal (在留資格) apa pun.
  - 3 bulan sebelum tanggal ujian yang diinginkan, hubungi ClassNK untuk konsultasi syarat fasilitas. Tempat ujian disediakan pemohon, ClassNK mengirim pengawas.
  - Penyelenggara: 一般財団法人 日本海事協会 (ClassNK). Tujuan: menilai tingkat keterampilan calon pekerja 特定技能1号 di industri 造船・舶用工業.

### Hari 2: Kondisi badan dan lapor
- Sumber: bab2.json §1 "Prinsip keselamatan kerja"
- Kegiatan: Apel dan laporan.
- Kosakata: 安全衛生（あんぜんえいせい） = keselamatan dan kesehatan kerja; 安全帽（あんぜんぼう） = helm pengaman; 安全靴（あんぜんぐつ） = sepatu keselamatan; 保護メガネ（ほごめがね） = kacamata pelindung; 防じんマスク（ぼうじんますく） = masker anti debu; 皮手袋（かわてぶくろ） = sarung tangan kulit; 安全帯（あんぜんたい） = sabuk pengaman; 整理整頓（せいりせいとん） = rapi dan teratur (5S); 火気厳禁（かきげんきん） = dilarang api; 熱中症（ねっちゅうしょう） = sengatan panas
- Aturan / poin dari materi:
  - Jangan bekerja dengan kondisi badan buruk; laporkan kepada atasan/rekan (contoh resmi: bekerja sambil menahan sakit = ×).
  - Bila crane mendekat, menjauh dari tempat itu (contoh resmi: ○). Jangan masuk di bawah beban gantung.
  - Patuhi rambu & tanda, jangan masuk area terlarang.
  - Periksa APD sebelum bekerja; jangan rusak/ubah alat pengaman.

### Hari 3: Crane dan beban gantung
- Sumber: bab2.json §1 "Prinsip keselamatan kerja"
- Kegiatan: Menjauh saat crane dekat.
- Kosakata: クレーン（くれーん） = crane; 溶接用保護面（ようせつようほごめん） = topeng pelindung las; 耳栓（みみせん） = penyumbat telinga; ヘルメット = helm pelindung; メガネ = kacamata; マスク = masker; 安全（あんぜん） = keselamatan; aman; 衛生（えいせい） = kebersihan; sanitasi; 整理（せいり） = mengorganisir; 整頓（せいとん） = menata rapi
- Aturan / poin dari materi:
  - Pekerjaan di ketinggian pakai sabuk pengaman dan jangan menjatuhkan benda. Ruang tertutup (tangki, ruang kapal) perlu ventilasi dan pengecekan oksigen/gas.
  - Bila cedera atau ada kelainan, segera beri tahu orang sekitar/atasan. Ikuti instruksi pengawas.
  - Pakai APD sesuai pekerjaan: 安全帯, ヘルメット (安全帽), 安全靴, 保護メガネ / 溶接用保護面, 防じんマスク, 皮手袋, 耳栓.

### Hari 4: Rambu dan APD
- Sumber: bab2.json §1 "Prinsip keselamatan kerja"
- Kegiatan: Pilih APD.
- Kosakata: 火気（かき） = api terbuka; 厳禁（げんきん） = dilarang keras; 安全衛生（あんぜんえいせい） = keselamatan dan kesehatan kerja; 安全帽（あんぜんぼう） = helm pengaman; 安全靴（あんぜんぐつ） = sepatu keselamatan; 保護メガネ（ほごめがね） = kacamata pelindung; 防じんマスク（ぼうじんますく） = masker anti debu; 皮手袋（かわてぶくろ） = sarung tangan kulit; 安全帯（あんぜんたい） = sabuk pengaman; 整理整頓（せいりせいとん） = rapi dan teratur (5S)
- Aturan / poin dari materi:
  - 整理・整頓・清掃・清潔・躾 (5S) mencegah terpeleset & tersandung. Letakkan alat di tempat yang ditentukan.
  - Tidak ada api di sekitar bahan mudah terbakar; tahu lokasi alat pemadam dan jalur evakuasi.

### Hari 5: Las: jenis, bahan, posisi
- Sumber: bab3.json §1 "Ketentuan ujian praktik"
- Kegiatan: Kenali jenis las.
- Kosakata: 溶接（ようせつ） = pengelasan; 手溶接（てようせつ） = las tangan (MW); 半自動溶接（はんじどうようせつ） = las semi-otomatis (SW); ティグ溶接（てぃぐようせつ） = las TIG (TW); 突合せ溶接（つきあわせようせつ） = las sambungan tumpul; すみ肉溶接（すみにくようせつ） = las sudut/fillet; 下向（したむき） = posisi bawah tangan (PA); 裏当て（うらあて） = pelat/bahan penyangga belakang; 開先（かいさき） = alur sambungan (groove); 余盛（よもり） = kelebihan tinggi las (reinforcement)
- Aturan / poin dari materi:
  - Pada lapisan permukaan 1 pass dan ルートパス, buat minimal satu titik henti las tiap-nya. Boleh dirapikan dengan gerinda sebelum mulai lagi.
  - Jangan mengubah arah (atas-bawah-kiri-kanan) spesimen selama pengelasan. Deformasi sudut setelah las tidak boleh > 5° (pakai逆ひずみ/penjepit).
  - Dilarang perlakuan panas atau peening sebelum/sesudah pengelasan.

### Hari 6: Las: aturan pengerjaan
- Sumber: bab3.json §1 "Ketentuan ujian praktik"
- Kegiatan: 3D las sambungan.
- Kosakata: 外観試験（がいかんしけん） = uji visual; 曲げ試験（まげしけん） = uji tekuk; 放射線透過試験（ほうしゃせんとうかしけん） = uji radiografi; 割れ（われ） = retak; アンダーカット（あんだーかっと） = undercut; ブローホール（ぶろーほーる） = blowhole/porositas; ヒューム（ひゅーむ） = fume (asap logam); 保護面（ほごめん） = pelindung wajah las; 中断箇所（ちゅうだんかしょ） = titik henti las; 逆ひずみ（ぎゃくひずみ） = pra-distorsi balik
- Aturan / poin dari materi:
  - Metode las salah satu: 手溶接 (MW), 半自動溶接 (SW), ティグ溶接 (TW). Produk: 板材 (P); sambungan: 突合せ溶接 (B); posisi: 下向 (PA).
  - Bahan induk: 普通鋼 (CS), ステンレス鋼 (SU), atau アルミニウム合金 (AL); tebal 9 mm ke atas; sambungan 片面溶接 裏当てあり (ss mb).
  - Las spesimen sesuai 溶接施工要領書 (WPS). Item uji: 外観検査 dan 曲げ試験 (bisa diganti 放射線透過試験 kecuali SW kawat solid/metal-cored).

### Hari 7: Las: penilaian
- Sumber: bab3.json §2 "Kriteria penilaian"
- Kegiatan: Periksa hasil las.
- Kosakata: ピット = lubang (pit/cacat); 型曲げ（かたまげ） = pembengkokan dengan cetakan; ローラ曲げ（ローラまげ） = pembengkokan dengan rol; ローラ = roller
- Aturan / poin dari materi:
  - Dilakukan visual, sebelum mengambil spesimen lengkung. Lulus bila ISO 5817 Level B ke atas; khusus 余盛 berlebih dan penetrasi berlebih cukup Level C ke atas.
  - Contoh cacat: 割れ (retak), ピット, アンダーカット.
  - Jumlah spesimen 4 buah; minimal satu dari titik henti las. Metode 型曲げ atau ローラ曲げ, sudut 180° (aluminium boleh 巻付け曲げ).

### Hari 8: Las: pengetahuan tulis
- Sumber: bab3.json §3 "Pengetahuan 学科 pengelasan"
- Kegiatan: Kuis.
- Kosakata: 突合せ（つきあわせ） = sambungan tumpul (butt); 半自動アーク溶接（はんじどうアークようせつ） = las busur semi-otomatis; ワイヤ = kawat las; アーク = busur api (las busur); 溶接用保護面（ようせつようほごめん） = topeng pelindung las
- Aturan / poin dari materi:
  - 半自動アーク溶接: ワイヤ diumpan otomatis. ヒューム (fume) = asap logam, bukan cacat las. 溶接用保護面 melindungi mata dan wajah dari sinar busur.
  - すみ肉溶接 = las sudut (fillet) pada pertemuan dua pelat membentuk sudut. 突合せ溶接 = las sambungan tumpul.

### Hari 9: Cat: persiapan permukaan
- Sumber: bab4.json §1 "Ujian praktik pengecatan"
- Kegiatan: 3D amplas dan bersihkan.
- Kosakata: 塗装（とそう） = pengecatan; 素地調整（そじちょうせい） = persiapan permukaan; マスキング（ますきんぐ） = masking; 下塗り（したぬり） = cat dasar; 刷毛塗り（はけぬり） = pengecatan kuas; 膜厚（まくあつ） = tebal film cat; 垂れ（たれ） = cat menetes (sagging); ゆず肌（ゆずはだ） = kulit jeruk (orange peel); エアレススプレー（えあれすすぷれー） = airless spray; エアスプレー（えあすぷれー） = air spray
- Aturan / poin dari materi:
  - Saat mengumpulkan, semua masking tape harus dilepas; tidak boleh ada cat menempel di area masking.
  - Alat ukur ketebalan film harus mampu mengukur 30–200 μm. Dilarang api (火気厳禁); ruang perlu ventilasi karena cat/pelarut mudah terbakar dan berbahaya.
  - Waktu praktik 1 jam. Bahan: pelat logam (L型), tebal t = 1–5 mm. Pekerjaan: 素地調整, マスキング, 下塗り, コーナ塗装.

### Hari 10: Cat: masking dan cat dasar
- Sumber: bab4.json §1 "Ujian praktik pengecatan"
- Kegiatan: 3D semprot.
- Kosakata: 薄め液（うすめえき） = thinner; コーナ塗装（コーナとそう） = pengecatan sudut; 刷毛（はけ） = kuas; バリ（ばり） = gerigi/sisa tajam; コーナ（こーな） = sudut (corner); 素地（そじ） = dasar permukaan; 調整（ちょうせい） = penyesuaian
- Aturan / poin dari materi:
  - Metode cat dasar dipilih saat pendaftaran dan tak boleh diganti pada hari ujian: エアレススプレー, エアスプレー, atau ローラ・刷毛.
  - Pengecatan エアスプレー: maks 10 menit per orang; waktu antre tidak dihitung waktu ujian.
  - 素地調整: buang bavur (バリ) tepi dan karat/kotoran dengan kain amplas P100, bersihkan dengan pelarut organik.

### Hari 11: Besi: marking
- Sumber: bab5.json §1 "Ujian praktik kerja besi"
- Kegiatan: 3D tandai pelat.
- Kosakata: 鉄工（てっこう） = kerja besi; けがき = marking/menggores; ガス切断（がすせつだん） = potong gas; 仮付け溶接（かりづけようせつ） = las tack; 曲げ加工（まげかこう） = pembengkokan; 製作図（せいさくず） = gambar kerja; 定盤（じょうばん） = meja rata (surface plate); 横万力（よこまんりき） = ragum; ノギス（のぎす） = jangka sorong; 電撃防止装置（でんげきぼうしそうち） = alat pencegah sengatan listrik
- Aturan / poin dari materi:
  - Mesin las: las busur atau semi-otomatis; las busur harus memakai 電撃防止装置 (pencegah sengatan listrik).
  - Tack weld panjang las ≥ 70 mm. Dimensi tertentu harus 135 ± 3 mm; celah antara pelat ② dan pelat tekuk < 3 mm.
  - Waktu praktik 1 jam 30 menit. Dari bahan yang diberikan, buat produk sesuai 製作図: けがき (marking), ガス切断, 仮付け溶接 (tack weld), 曲げ加工.

### Hari 12: Besi: potong gas dan tack weld
- Sumber: bab5.json §1 "Ujian praktik kerja besi"
- Kegiatan: Urutan aman.
- Kosakata: 仮付け（かりづけ） = las ikat/titik sementara; テーパゲージ = taper gauge; 鉄工（てっこう） = kerja besi; けがき = marking/menggores; ガス切断（がすせつだん） = potong gas; 仮付け溶接（かりづけようせつ） = las tack; 曲げ加工（まげかこう） = pembengkokan; 製作図（せいさくず） = gambar kerja; 定盤（じょうばん） = meja rata (surface plate); 横万力（よこまんりき） = ragum
- Aturan / poin dari materi:
  - Pelat tekuk (曲げ板) diberikan sudah ditekuk. Alat: 定盤, 横万力, ノギス, テーパゲージ, ボールゲージ (Ø2,0 dan Ø5,0 mm).
  - ① Dimensi posisi rakitan dalam toleransi. ② Kemiringan pelat tegak dalam nilai yang ditentukan. ③ Pelat tekuk disetel dalam ukuran tertentu dari tepi. ④ Ketidakrataan bidang potong gas dalam batas. ⑤ Posisi dan jumlah tack weld…

### Hari 13: Besi: tekuk dan ukur
- Sumber: bab5.json §1 "Ujian praktik kerja besi"
- Kegiatan: Cek toleransi.
- Kosakata: 鉄工（てっこう） = kerja besi; けがき = marking/menggores; ガス切断（がすせつだん） = potong gas; 仮付け溶接（かりづけようせつ） = las tack; 曲げ加工（まげかこう） = pembengkokan; 製作図（せいさくず） = gambar kerja; 定盤（じょうばん） = meja rata (surface plate); 横万力（よこまんりき） = ragum; ノギス（のぎす） = jangka sorong; 電撃防止装置（でんげきぼうしそうち） = alat pencegah sengatan listrik
- Aturan / poin dari materi:
  - Mesin las: las busur atau semi-otomatis; las busur harus memakai 電撃防止装置 (pencegah sengatan listrik).
  - Tack weld panjang las ≥ 70 mm. Dimensi tertentu harus 135 ± 3 mm; celah antara pelat ② dan pelat tekuk < 3 mm.

### Hari 14: Finishing: kekasaran
- Sumber: bab6.json §1 "Ujian praktik finishing"
- Kegiatan: Haluskan permukaan.
- Kosakata: 仕上げ（しあげ） = finishing/fitting; 表面粗さ（ひょうめんあらさ） = kekasaran permukaan; はめあい = kesesuaian (fit); 面取り（めんとり） = chamfer; 糸面取り（いとめんとり） = chamfer tipis; 陵（りょう） = tepi/sudut (edge); 隙間（すきま） = celah; ボールゲージ（ぼーるげーじ） = ball gauge; 加工図（かこうず） = gambar pengerjaan; ロッド = batang
- Aturan / poin dari materi:
  - Waktu praktik 1 jam. Buat 部品A sesuai 加工図. ロッド (Ø20, L50) tidak boleh diproses.
  - Pekerjaan: 表面粗さ調整, はめあい調整, 面取り仕上げ.
  - Permukaan finish ① Ra 6,3 (50 mm kiri-kanan dari pusat lubang); lalu bagian kanan 50 mm Ra 1,6 atau lebih halus.

### Hari 15: Finishing: fit dan chamfer
- Sumber: bab6.json §1 "Ujian praktik finishing"
- Kegiatan: Pasang rod.
- Kosakata: 仕上げ（しあげ） = finishing/fitting; 表面粗さ（ひょうめんあらさ） = kekasaran permukaan; はめあい = kesesuaian (fit); 面取り（めんとり） = chamfer; 糸面取り（いとめんとり） = chamfer tipis; 陵（りょう） = tepi/sudut (edge); 隙間（すきま） = celah; ボールゲージ（ぼーるげーじ） = ball gauge; 加工図（かこうず） = gambar pengerjaan; ロッド = batang
- Aturan / poin dari materi:
  - Permukaan dalam lubang disetel sehingga ロッド lewat mulus dengan celah maks 0,5 mm. Semua tepi 糸面取り. Setelah selesai, bongkar rod dan 部品A.
  - ① Kekasaran permukaan atas 部品A dalam rentang. ② Rod bergeser mulus. ③ Celah maks rod–lubang ≤ 0,5 mm (cek ボールゲージ 0,5 mm). ④ Semua tepi (陵/edge) 糸面取り.

### Hari 16: Pemesinan: bubut
- Sumber: bab7.json §1 "Ujian praktik pemesinan"
- Kegiatan: Urutan bubut.
- Kosakata: 機械加工（きかいかこう） = pemesinan; 旋盤（せんばん） = mesin bubut; 公差（こうさ） = toleransi; 溝（みぞ） = alur; Oリング（おーりんぐ） = O-ring; 内側マイクロメータ（うちがわまいくろめーた） = mikrometer dalam; ディプスマイクロメータ（でぃぷすまいくろめーた） = mikrometer kedalaman; スケール = kerak/skala; マイクロメータ（まいくろめーた） = mikrometer; 機械（きかい） = mesin
- Aturan / poin dari materi:
  - Waktu praktik 1 jam 30 menit. Bahan: baja atau paduan tembaga. Buat bagian sesuai 加工図 dengan mesin bubut (旋盤).
  - Alur kerja: bubut sisi luar, bubut bidang bertingkat, bubut alur O-ring (lebar dan kedalaman dalam toleransi); sudut alur O-ring boleh R ≤ 0,8.
  - Tepi tanpa petunjuk → 糸面取り. Toleransi lain: ±0,3 mm. Kekasaran target Ra 6,3.

### Hari 17: Pemesinan: alur dan toleransi
- Sumber: bab7.json §1 "Ujian praktik pemesinan"
- Kegiatan: Ukur hasil.
- Kosakata: 加工（かこう） = pengolahan; pemrosesan; 機械加工（きかいかこう） = pemesinan; 旋盤（せんばん） = mesin bubut; 公差（こうさ） = toleransi; 溝（みぞ） = alur; Oリング（おーりんぐ） = O-ring; 内側マイクロメータ（うちがわまいくろめーた） = mikrometer dalam; ディプスマイクロメータ（でぃぷすまいくろめーた） = mikrometer kedalaman; スケール = kerak/skala; マイクロメータ（まいくろめーた） = mikrometer
- Aturan / poin dari materi:
  - ① Dimensi bertoleransi dalam ±0,3 mm. ② Lebar & kedalaman alur dalam toleransi. ③ Tepi terluar yang ditunjuk C1 (chamfer 1 mm). ④ Tepi lain semua 糸面取り.
  - Alat ukur: 内側マイクロメータ (lebar alur), ディプスマイクロメータ (kedalaman), ノギス, スケール.

### Hari 18: Listrik: komponen
- Sumber: bab8.json §1 "Ujian praktik perakitan listrik"
- Kegiatan: Kenali komponen panel.
- Kosakata: 電気機器組立て（でんきききくみたて） = perakitan peralatan listrik; 制御盤（せいぎょばん） = panel kontrol; 三相誘導電動機（さんそうゆうどうでんどうき） = motor induksi 3 fasa; 配線用遮断器（はいせんようしゃだんき） = MCCB (pemutus sirkuit); 電磁接触器（でんじせっしょくき） = kontaktor magnetik; 表示灯（ひょうじとう） = lampu indikator; 端子台（たんしだい） = blok terminal; 圧着端子（あっちゃくたんし） = terminal press (crimp); ダクト（だくと） = duct kabel; 主回路（しゅかいろ） = sirkuit utama
- Aturan / poin dari materi:
  - Kabel lampu indikator (GN, RD) tidak lewat duct horizontal. Kepala sekrup dalam duct dilindungi isolasi. Di dalam duct jangan mengikat/melipat balik kabel.
  - Waktu praktik 2 jam 30 menit. Bahan: komponen yang diberikan; buat panel kontrol motor induksi 3 fasa dengan acuan 接続図・配置図・ルート図.
  - Komponen contoh: 配線用遮断器 (3 kutub, AC200–220 V), 電磁接触器 (2,2 kW, AC220 V; koil AC100 V), 表示灯 (GN/RD), 端子台, ダクト, 600V ビニール電線 (IV).

### Hari 19: Listrik: pengawatan
- Sumber: bab8.json §1 "Ujian praktik perakitan listrik"
- Kegiatan: 3D pasang kabel.
- Kosakata: 制御回路（せいぎょかいろ） = sirkuit kontrol; 絶縁（ぜつえん） = isolasi; 導通（どうつう） = kontinuitas; 失格（しっかく） = diskualifikasi; ビニール電線（ビニールでんせん） = kabel berisolasi vinil; ルート = rute; ビニール = plastik (kantong plastik); 三（さん） = tiga; 相（そう） = fase; 誘導電動機（ゆうどうでんどうき） = motor induksi
- Aturan / poin dari materi:
  - Sirkuit utama: kabel 3,5 mm²; sirkuit kontrol: kabel 1,25 mm². Ujung kabel pakai R形裸圧着端子.
  - Nomor terminal ditulis jelas di kertas simbol terminal. Pengawatan hanya dalam panjang kabel yang diberikan. Alat yang rusak tidak diganti.
  - ① Dengan operasi saklar tertentu, sirkuit utama berkontinuitas sesuai ketentuan. ② Untuk operasi saklar apa pun, isolasi tetap terjaga. ③ Lampu indikator menyala sesuai operasi.

### Hari 20: Puncak: satu blok kapal
- Sumber: bab3.json (seluruh bab: Pengelasan (溶接)); bab4.json (seluruh bab: Pengecatan (塗装)); bab5.json (seluruh bab: Kerja Besi (鉄工))
- Kegiatan: Marking, potong, las, periksa, cat.
- Kosakata: 板材（いたざい） = bahan pelat; 普通鋼（ふつうこう） = baja karbon biasa; ステンレス鋼（ステンレスこう） = baja tahan karat; アルミニウム合金（アルミニウムごうきん） = paduan aluminium; 片面溶接（かためんようせつ） = pengelasan satu sisi; 溶接施工要領書（ようせつせこうようりょうしょ） = prosedur pengelasan (WPS); 外観検査（がいかんけんさ） = inspeksi visual; ルートパス = lintasan las akar (root pass); ティグ（てぃぐ） = las TIG; ステンレス = stainless steel
- Aturan / poin dari materi:
  - Spesimen titik henti ditekuk dengan titik henti di sisi tarik.
  - Lulus bila di permukaan luar: tidak ada retak > 3 mm; jumlah panjang retak ≤ 3 mm tak melebihi 10 mm; jumlah blowhole/retak kecil ≤ 10 titik. Retak di sudut spesimen tidak dinilai; retak di bahan induk → ulang uji.
  - Bila sebagian lengkung gagal: ulang las dalam 1 bulan dan ambil spesimen dua kali lipat.

## Logistik Gudang — `data/latih-ssw/logistics.json`
Sumber: `data/ssw/logistics/`. Pelatih: 池田[いけだ]さん (倉庫リーダー). Puncak hari 20: satu hari pengiriman dengan forklift hanya sebagai pengamat.


### Hari 1: Jenis gudang
- Sumber: bab1.json §1 "Jenis Gudang"
- Kegiatan: Tur gudang.
- Kosakata: 倉庫（そうこ） = gudang; 普通倉庫（ふつうそうこ） = gudang umum (suhu ruang); 冷蔵倉庫（れいぞうそうこ） = gudang pendingin; 危険品倉庫（きけんひんそうこ） = gudang bahan berbahaya; 保管（ほかん） = penyimpanan; 倉庫業（そうこぎょう） = usaha pergudangan; 種類（しゅるい） = jenis; 荷物（にもつ） = bagasi; 以下（いか） = tidak melebihi; dan ke bawah; 食品（しょくひん） = makanan
- Aturan / poin dari materi:
  - Orang yang menjalankan usaha pergudangan (倉庫業) harus terdaftar di Menteri Pertanahan, Infrastruktur, Transportasi dan Pariwisata (国土交通大臣).
  - 普通倉庫: gudang untuk barang umum (kemasan, kardus, pallet) pada suhu ruang.
  - 冷蔵倉庫: gudang berpendingin untuk barang yang disimpan pada suhu 10℃ atau lebih rendah (makanan segar, beku).

### Hari 2: Alat dan mesin gudang
- Sumber: bab1.json §2 "Peralatan dan Mesin Gudang"
- Kegiatan: Kenali alat.
- Kosakata: パレット（ぱれっと） = pallet; フォークリフト（ふぉーくりふと） = forklift; ハンドリフト（はんどりふと） = pengangkat pallet manual; カゴ台車（かごだいしゃ） = troli kerangka kawat; 垂直自動搬送機（すいちょくじどうはんそうき） = pengangkut vertikal otomatis; コンベヤ（こんべや） = ban berjalan (konveyor); 台車（だいしゃ） = kereta dorong; 搬送（はんそう） = pemindahan/pengangkutan; エレベーター = lift; 大事な（だいじな） = penting; berharga; berharga secara emosional
- Aturan / poin dari materi:
  - パレット: alas kayu/plastik tempat menumpuk barang agar bisa diangkat forklift.
  - フォークリフト: kendaraan bergarpu untuk mengangkat dan memindahkan pallet.
  - ハンドリフト: pengangkat pallet manual (didorong/ditarik tangan).

### Hari 3: Alur masuk dan keluar
- Sumber: bab1.json §3 "Alur Kerja: Masuk, Keluar, Picking, Tumpuk"
- Kegiatan: Urut alur.
- Kosakata: 入庫（にゅうこ） = barang masuk gudang; 出庫（しゅっこ） = barang keluar gudang; 検品（けんぴん） = cek barang; ピッキング（ぴっきんぐ） = mengambil barang sesuai pesanan; 積付（つみつけ） = penumpukan di pallet; 先入れ先出し（さきいれさきだし） = FIFO (masuk dulu keluar dulu); 在庫（ざいこ） = stok; 荷くずれ（にくずれ） = tumpukan roboh; 品番（ひんばん） = nomor barang; 賞味期限（しょうみきげん） = batas waktu terbaik dikonsumsi
- Aturan / poin dari materi:
  - 積付 (menumpuk di pallet): barang berat di bawah, ringan di atas; sejajarkan sudut; jangan melebihi tinggi/ beban yang ditentukan agar tidak roboh.
  - 入庫: terima barang (荷受け) → cek (検品) → simpan di rak/lokasi (格納).
  - 出庫: ambil barang sesuai pesanan (ピッキング) → cek → kemas → kirim.

### Hari 4: Picking
- Sumber: bab1.json §3 "Alur Kerja: Masuk, Keluar, Picking, Tumpuk"
- Kegiatan: 3D ambil barang sesuai daftar.
- Kosakata: 注文（ちゅうもん） = pesanan; 受け取り（うけとり） = penerimaan; 用語（ようご） = istilah; 作業（さぎょう） = pekerjaan, operasi; 流れ（ながれ） = arus, aliran; 集め（あつめ） = mengumpulkan (bentuk sambung); 重い（おもい） = berat; 下に（しもに） = ke bawah; di bawah; 軽い（かるい） = ringan; 物（もの） = barang
- Aturan / poin dari materi:
  - 先入れ先出し (FIFO): barang yang masuk lebih dulu dikeluarkan lebih dulu; penting untuk makanan dengan tanggal kedaluwarsa.
  - Periksa jumlah, nomor barang, kondisi (rusak/basah), dan tanggal kedaluwarsa saat menerima.

### Hari 5: Penumpukan
- Sumber: bab1.json §3 "Alur Kerja: Masuk, Keluar, Picking, Tumpuk"
- Kegiatan: Susun kotak.
- Kosakata: 上（うえ） = atas; 出す（だす） = mengeluarkan; 角（すみ） = sudut; 先に（さきに） = lebih dulu; 数（すう） = jumlah, bilangan; 見（み） = melihat; ルール（るーる） = aturan; 賞味（しょうみ） = menikmati rasa; 期限（きげん） = batas waktu
- Aturan / poin dari materi:
  - 積付 (menumpuk di pallet): barang berat di bawah, ringan di atas; sejajarkan sudut; jangan melebihi tinggi/ beban yang ditentukan agar tidak roboh.

### Hari 6: Satuan dan care mark
- Sumber: bab1.json §4 "Satuan dan Simbol Penanganan (Care Mark)"
- Kegiatan: Tebak simbol.
- Kosakata: 単位（たんい） = satuan; 換算（かんさん） = konversi; ケース（けーす） = dus/karton (isi banyak); バラ（ばら） = satuan lepas; 天地無用（てんちむよう） = jangan dibalik (this side up); 水ぬれ防止（みずぬれぼうし） = jaga agar tidak basah; 手かぎ無用（てかぎむよう） = jangan pakai pengait tangan; 割れ物（われもの） = barang pecah belah; 積み重ね（つみかさね） = penumpukan; 段数（だんすう） = jumlah tingkat tumpukan
- Aturan / poin dari materi:
  - 天地無用: jangan dibalik; ujung panah menunjuk ke atas.
  - 手かぎ無用: jangan memakai pengait tangan.
  - 積み重ね段数制限: tumpukan tidak boleh melebihi jumlah tingkat yang ditunjukkan.

### Hari 7: Simpan dan tata rak
- Sumber: bab1.json §5 "Cara Menyimpan dan Penataan Rak"
- Kegiatan: Taruh di rak benar.
- Kosakata: 平積み（ひらづみ） = ditumpuk langsung (lantai/pallet); 棚（たな） = rak; 通路（つうろ） = lorong/jalur; 温度管理（おんどかんり） = pengelolaan suhu; 格納（かくのう） = menyimpan ke tempatnya; 常温（じょうおん） = suhu ruang; 冷凍（れいとう） = beku; パレットラック = rak palet; 入れ（いれ） = memasukkan; wadah; 方法（ほうほう） = cara, metode
- Aturan / poin dari materi:
  - Jangan menghalangi jalur kerja, pintu darurat, dan alat pemadam.
  - Jangan mencampur barang berbahaya dengan barang lain.
  - 平積み: menumpuk barang langsung di lantai/pallet. 棚保管: menyimpan di rak bertingkat.

### Hari 8: Manajemen lokasi
- Sumber: bab2.json §1 "Manajemen Lokasi dan Sistem Gudang"
- Kegiatan: Cari dengan kode lokasi.
- Kosakata: ロケーション（ろけーしょん） = lokasi penyimpanan (alamat rak); 固定ロケーション（こていろけーしょん） = lokasi tetap; フリーロケーション（ふりーろけーしょん） = lokasi bebas; 倉庫管理システム（そうこかんりしすてむ） = sistem manajemen gudang (WMS); ハンディターミナル（はんでぃたーみなる） = terminal genggam (pemindai); バーコード（ばーこーど） = barcode; 棚卸（たなおろし） = stok opname; 場所（ばしょ） = tempat; 置いて（おいて） = menaruh lalu; 置く（おく） = menaruh
- Aturan / poin dari materi:
  - ロケーション (lokasi): alamat tempat barang disimpan di rak, mis. kode lajur–bagian–tingkat.
  - Dengan lokasi, barang yang dicari bisa ditemukan cepat dan salah ambil berkurang.
  - 固定ロケーション: satu jenis barang selalu di tempat yang sama. フリーロケーション: barang boleh ditaruh di tempat kosong, lokasi dicatat di sistem.

### Hari 9: Sistem gudang
- Sumber: bab2.json §1 "Manajemen Lokasi dan Sistem Gudang"
- Kegiatan: Pindai barang.
- Kosakata: 番号（ばんごう） = nomor; serangkaian digit; 減り（へり） = mengurangi; pengurangan; jatuh; 同じ（おなじ） = sama; 記録（きろく） = catatan; 読む（よむ） = membaca; 正確（せいかく） = akurat; 実際（じっさい） = kenyataan; praktik sebenarnya; 合わせる（あわせる） = mencocokkan; 空（そら） = langit, kosong; システム = sistem
- Aturan / poin dari materi:
  - WMS (倉庫管理システム): sistem komputer yang mencatat stok dan lokasi barang.
  - ハンディターミナル dan バーコード: membaca kode barang agar data akurat.
  - 棚卸: menghitung stok nyata dan mencocokkannya dengan data.

### Hari 10: Cek barang
- Sumber: bab2.json §2 "Cek Barang dan Pengemasan"
- Kegiatan: Temukan selisih.
- Kosakata: 梱包（こんぽう） = pengemasan; 緩衝材（かんしょうざい） = bahan pelindung (bubble wrap dsb.); 段ボール（だんぼーる） = kardus; ストレッチフィルム（すとれっちふぃるむ） = film plastik pembungkus pallet; ラベル（らべる） = label; 流通加工（りゅうつうかこう） = pengolahan distribusi; 報告（ほうこく） = melapor; 重量（じゅうりょう） = berat; 値札（ねふだ） = label harga; 結束（けっそく） = pengikatan
- Aturan / poin dari materi:
  - Jika ada kelainan, jangan memutuskan sendiri: laporkan ke atasan.
  - Cara cek: 目視 (lihat langsung), バーコード (pindai), 重量 (timbang).
  - Yang dicek: jumlah, nomor barang, kerusakan/kotor, tanggal kedaluwarsa, dan label.

### Hari 11: Pengemasan
- Sumber: bab2.json §2 "Cek Barang dan Pengemasan"
- Kegiatan: 3D kemas.
- Kosakata: 決め（きめ） = ketentuan; keputusan; 見る（みる） = melihat; menonton; mengamati; 重さ（おもさ） = berat; 確認（かくにん） = pengecekan; 思う（おもう） = berpikir; 自分で（じぶんで） = sendiri; 使い（つかい） = disuruh pergi; pesuruh; 付け（つけ） = dipasangi; (tanggal) per; 詰め（つめ） = pengisian; bagian ujung; 合わせ（あわせ） = menggabungkan (bentuk sambung)
- Aturan / poin dari materi:
  - Bahan: 段ボール (kardus), 緩衝材 (pelindung, mis. bubble wrap), テープ, ストレッチフィルム (pembungkus plastik), 結束バンド.
  - Isi celah dengan pelindung agar barang tidak bergeser; barang berat di bawah.
  - Tempel ラベル (label alamat/isi) pada tempat yang mudah dilihat.

### Hari 12: Hitung waktu dan orang
- Sumber: bab2.json §3 "Menghitung Waktu dan Jumlah Orang"
- Kegiatan: Soal hitung.
- Kosakata: 作業量（さぎょうりょう） = jumlah pekerjaan; 作業時間（さぎょうじかん） = waktu kerja; 人数（にんずう） = jumlah orang; 所要時間（しょようじかん） = waktu yang dibutuhkan; 割る（わる） = membagi; 終わる（おわる） = selesai; 計算（けいさん） = perhitungan; 基本（きほん） = dasar; 人（ひと） = orang; 例（れい） = contoh
- Aturan / poin dari materi:
  - Waktu kerja = jumlah pekerjaan ÷ (kemampuan per jam × jumlah orang).
  - Jumlah orang = jumlah pekerjaan ÷ (kemampuan per jam × jam kerja).
  - Contoh: 240 dus, 1 orang 60 dus/jam, selesai dalam 2 jam → 240 ÷ (60×2) = 2 orang.

### Hari 13: Alat pengolahan distribusi
- Sumber: bab2.json §4 "Alat Kerja Pengolahan Distribusi"
- Kegiatan: Pilih alat.
- Kosakata: ラベルプリンター（らべるぷりんたー） = printer label; 台はかり（だいはかり） = timbangan lantai/meja; 結束機（けっそくき） = mesin pengikat; ピッキングカート（ぴっきんぐかーと） = troli picking; 印刷（いんさつ） = mencetak; はかる = menimbang/mengukur; カート = troli; 機器（きき） = perangkat; peralatan; 運ぶ（はこぶ） = membawa; 道具（どうぐ） = alat
- Aturan / poin dari materi:
  - ラベルプリンター: mencetak label (alamat, kode barang).
  - 台はかり: timbangan lantai/meja untuk menimbang barang.
  - 梱包機・結束機: mesin pengikat/pengemas.

### Hari 14: Kesehatan dan APD
- Sumber: bab3.json §1 "Kesehatan Diri dan Alat Pelindung Diri"
- Kegiatan: Pakai APD.
- Kosakata: 健康（けんこう） = kesehatan; 保護具（ほごぐ） = alat pelindung diri; 安全靴（あんぜんぐつ） = sepatu pengaman; ヘルメット（へるめっと） = helm; 熱中症（ねっちゅうしょう） = sengatan panas; 腰痛（ようつう） = sakit pinggang; 防寒着（ぼうかんぎ） = pakaian anti dingin; 管理（かんり） = pengelolaan; 調子（ちょうし） = kondisi; nada; 悪い（わるい） = buruk
- Aturan / poin dari materi:
  - Lapor jika tidak sehat; jangan memaksa bekerja.
  - Saat angkat barang berat, turunkan pinggang dan jaga punggung agar tidak sakit pinggang (腰痛).
  - Cuaca panas: minum air teratur untuk mencegah 熱中症. Gudang pendingin: pakai 防寒着 agar tidak kedinginan.

### Hari 15: Tindakan berbahaya
- Sumber: bab3.json §2 "Tindakan Berbahaya dan Pencegahan Kecelakaan"
- Kegiatan: Temukan pelanggaran.
- Kosakata: 危険（きけん） = bahaya; 労災（ろうさい） = kecelakaan kerja; 転倒（てんとう） = terpeleset/jatuh; 挟まれ（はさまれ） = terjepit; ヒヤリハット（ひやりはっと） = nyaris celaka (near miss); 技能講習（ぎのうこうしゅう） = pelatihan keterampilan (berlisensi); 特別教育（とくべつきょういく） = pelatihan khusus; 運転（うんてん） = mengemudi/mengoperasikan; 荷重（かじゅう） = beban; 段差（だんさ） = beda ketinggian lantai
- Aturan / poin dari materi:
  - Jangan naik di atas garpu forklift dan jangan berdiri di bawah barang yang terangkat.
  - Saat membawa barang, turunkan garpu rendah, perhatikan sekitar, patuhi batas kecepatan, utamakan pejalan kaki.
  - Jangan berlari di gudang; hati-hati pada lantai basah atau yang tidak rata (risiko 転倒 / terpeleset).
  - Hati-hati 挟まれ (terjepit) dan 荷くずれ (tumpukan roboh); jangan menumpuk melebihi batas.

### Hari 16: Tanda darurat dan prosedur
- Sumber: bab3.json §3 "Tanda Darurat dan Prosedur Kerja"
- Kegiatan: Evakuasi.
- Kosakata: 非常口（ひじょうぐち） = pintu darurat; 消火器（しょうかき） = alat pemadam api; 避難（ひなん） = evakuasi; 作業手順書（さぎょうてじゅんしょ） = prosedur kerja tertulis; 安全色（あんぜんしょく） = warna keselamatan; 整理整頓（せいりせいとん） = merapikan dan menata; 防災（ぼうさい） = penanggulangan bencana; 防火（ぼうか） = pencegahan kebakaran; 整理（せいり） = pemilahan (seiri); 整頓（せいとん） = penataan (seiton)
- Aturan / poin dari materi:
  - Warna aman: hijau = aman/evakuasi (pintu darurat), merah = larangan/pemadam api/stop, kuning = hati-hati, biru = perintah/wajib.
  - Saat kebakaran: beri tahu orang sekitar → hubungi → evakuasi dengan tenang; jangan memakai lift.
  - Ikuti 作業手順書 (prosedur kerja tertulis); jangan mengubah cara kerja sendiri.

### Hari 17: Gudang pendingin
- Sumber: bab3.json §4 "Kerja di Gudang Pendingin dan Barang Berat"
- Kegiatan: Persiapan dingin.
- Kosakata: すべる = licin/tergelincir; 開けっぱなし（あけっぱなし） = dibiarkan terbuka; ひねる = memutar (badan); 休憩（きゅうけい） = istirahat; 手伝い（てつだい） = bantuan; 閉じこめられる（とじこめられる） = terkunci di dalam; 持ち（もち） = daya tahan; membawa; 落とし（おとし） = menjatuhkan; potongan yang jatuh; 手袋（てぶくろ） = sarung tangan; 暖かい（あたたかい） = hangat
- Aturan / poin dari materi:
  - Pakai 防寒着 dan sarung tangan hangat; jangan terlalu lama di dalam, istirahat teratur.
  - Pintu gudang pendingin jangan dibiarkan terbuka agar suhu terjaga.
  - Jangan terkunci di dalam: tahu cara membuka pintu dari dalam.
  - Jika terlalu berat, minta bantuan atau pakai alat; jangan memaksa.

### Hari 18: Barang berat
- Sumber: bab3.json §4 "Kerja di Gudang Pendingin dan Barang Berat"
- Kegiatan: Angkat dengan posisi benar.
- Kosakata: 定期的（ていきてき） = secara berkala; 歩き（あるき） = berjalan kaki; 閉じる（とじる） = menutup; 近く（ちかく） = dekat; 水（みず） = air; 床（ゆか） = lantai; 体（からだ） = tubuh; 腰（こし） = pinggang; 中（なか） = tengah, dalam; 長（ちょう） = panjang; kepala/pemimpin
- Aturan / poin dari materi:
  - Angkat dengan pinggang turun, barang dekat badan; jangan memutar badan sambil mengangkat.
  - Jangan menumpuk melebihi tinggi yang ditentukan.
  - Lantai bisa licin karena es/embun; jalan pelan.

### Hari 19: Ulangan pesanan besar
- Sumber: bab1.json (seluruh bab: Penyimpanan dan Bongkar-Muat); bab2.json (seluruh bab: Pengolahan Distribusi dan Manajemen Kerja)
- Kegiatan: Picking sampai kemas.
- Kosakata: ケアマーク = simbol penanganan muatan; ワレモノ（われもの） = barang mudah pecah; センチ = sentimeter; 交通（こうつう） = lalu lintas; 大臣（だいじん） = Menteri; 登録（とうろく） = pendaftaran; 必要（ひつよう） = perlu; 主な（おもな） = utama; 設備（せつび） = peralatan; fasilitas; 上げ（あげ） = menaikkan; mengangkat
- Aturan / poin dari materi:
  - 危険品倉庫: gudang khusus bahan berbahaya (mis. bahan mudah terbakar); dikelola ketat sesuai hukum yang berlaku.
  - カゴ台車: troli kerangka kawat (roll box pallet) untuk memindahkan banyak kardus.
  - エレベーター・垂直自動搬送機: mengangkut barang antar lantai gudang.

### Hari 20: Puncak: satu hari pengiriman
- Sumber: bab1.json (seluruh bab: Penyimpanan dan Bongkar-Muat); bab2.json (seluruh bab: Pengolahan Distribusi dan Manajemen Kerja); bab3.json (seluruh bab: Keselamatan dan Kesehatan Kerja)
- Kegiatan: Terima, simpan, picking, kemas, muat.
- Kosakata: 清掃（せいそう） = pembersihan (seisou); 清潔（せいけつ） = kebersihan (seiketsu); 作業手順（さぎょうてじゅん） = prosedur kerja; 作業場（さぎょうば） = tempat kerja; 資格（しかく） = kualifikasi/lisensi; 動かす（うごかす） = menggerakkan; 垂直（すいちょく） = tegak lurus; 運び（はこび） = pengangkutan; kelancaran (kerja); 上下（じょうげ） = naik-turun; 注意（ちゅうい） = perhatian, hati-hati
- Aturan / poin dari materi:
  - コンベヤ: ban berjalan yang memindahkan barang otomatis.
  - 1 t (ton) = 1.000 kg; 1 kg = 1.000 g; 1 m = 100 cm; 1 m³ = 1.000 L.
  - Hitungan barang: バラ (satuan/pieces), ケース (dus/karton isi banyak). Contoh: 1 ケース = 12 個 → 5 ケース = 60 個.

## Daur Ulang — `data/latih-ssw/recycling.json`
Sumber: `data/ssw/recycling/`. Pelatih: 橋本[はしもと]さん (処理場責任者). Puncak hari 20: satu shift lini pemilahan.

**Materi bidang ini tipis. Hari pengulangan melatih fakta yang sama dengan cara lain. JANGAN menambah fakta, angka, atau aturan yang tidak ada di berkas sumber.**


### Hari 1: Apa itu 中間処理
- Sumber: bab1.json §1 "Apa Itu Pengolahan Antara (中間処理)"
- Kegiatan: Tur fasilitas.
- Kosakata: 廃棄物（はいきぶつ） = limbah/sampah; 中間処理（ちゅうかんしょり） = pengolahan antara; 一般廃棄物（いっぱんはいきぶつ） = limbah umum (terutama rumah tangga); 産業廃棄物（さんぎょうはいきぶつ） = limbah industri; 減量化（げんりょうか） = pengurangan jumlah limbah; 減容化（げんようか） = pengurangan volume; 安定化（あんていか） = penstabilan; 安全化（あんぜんか） = pengamanan (membuat tidak berbahaya); 処理（しょり） = pengolahan; 事業活動（じぎょうかつどう） = kegiatan usaha
- Aturan / poin dari materi:
  - Satu-satunya kategori pekerjaan: 廃棄物処分業（中間処理）.
  - Pekerjaannya: mengolah limbah dari rumah tangga dan kegiatan usaha melalui 中間処理 untuk 減量化 (mengurangi berat), 減容化 (mengurangi volume), 安定化 (menstabilkan), 安全化 (membuat aman).
  - Limbah dibedakan menjadi 一般廃棄物 (terutama dari rumah tangga) dan 産業廃棄物 (dari kegiatan usaha menurut jenis yang ditetapkan hukum).

### Hari 2: Empat tujuan pengolahan
- Sumber: bab1.json §1 "Apa Itu Pengolahan Antara (中間処理)"
- Kegiatan: Cocokkan 減量, 減容, 安定, 安全.
- Kosakata: 分野（ぶんや） = bidang; 業務（ぎょうむ） = pekerjaan; 区分（くぶん） = divisi; bagian; 家庭（かてい） = rumah tangga; 出る（でる） = keluar; 仕事（しごと） = pekerjaan; 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 中間（ちゅうかん） = tengah; 一般（いっぱん） = umum
- Aturan / poin dari materi:
  - Satu-satunya kategori pekerjaan: 廃棄物処分業（中間処理）.
  - Pekerjaannya: mengolah limbah dari rumah tangga dan kegiatan usaha melalui 中間処理 untuk 減量化 (mengurangi berat), 減容化 (mengurangi volume), 安定化 (menstabilkan), 安全化 (membuat aman).
  - Limbah dibedakan menjadi 一般廃棄物 (terutama dari rumah tangga) dan 産業廃棄物 (dari kegiatan usaha menurut jenis yang ditetapkan hukum).

### Hari 3: Dua golongan limbah
- Sumber: bab1.json §1 "Apa Itu Pengolahan Antara (中間処理)"
- Kegiatan: Pilah 一般 dan 産業.
- Kosakata: 産業（さんぎょう） = industri; mata pencaharian; 事業（じぎょう） = usaha; proyek; 活動（かつどう） = aktivitas; 廃棄物（はいきぶつ） = limbah/sampah; 中間処理（ちゅうかんしょり） = pengolahan antara; 一般廃棄物（いっぱんはいきぶつ） = limbah umum (terutama rumah tangga); 産業廃棄物（さんぎょうはいきぶつ） = limbah industri; 減量化（げんりょうか） = pengurangan jumlah limbah; 減容化（げんようか） = pengurangan volume; 安定化（あんていか） = penstabilan
- Aturan / poin dari materi:
  - Satu-satunya kategori pekerjaan: 廃棄物処分業（中間処理）.
  - Pekerjaannya: mengolah limbah dari rumah tangga dan kegiatan usaha melalui 中間処理 untuk 減量化 (mengurangi berat), 減容化 (mengurangi volume), 安定化 (menstabilkan), 安全化 (membuat aman).
  - Limbah dibedakan menjadi 一般廃棄物 (terutama dari rumah tangga) dan 産業廃棄物 (dari kegiatan usaha menurut jenis yang ditetapkan hukum).

### Hari 4: Alur kerja: penerimaan
- Sumber: bab1.json §2 "Alur Kerja dan Cara Pengolahan"
- Kegiatan: Urut alur.
- Kosakata: 受入（うけいれ） = penerimaan; 選別（せんべつ） = pemilahan; 処分（しょぶん） = pengolahan akhir/pembuangan; 搬出（はんしゅつ） = pengeluaran/pengangkutan keluar; 破砕（はさい） = penghancuran; 圧縮（あっしゅく） = pemadatan; 焼却（しょうきゃく） = pembakaran; 脱水（だっすい） = pengurangan air (dehidrasi); 工程（こうてい） = tahapan proses; 一連（いちれん） = serangkaian
- Aturan / poin dari materi:
  - Menurut kebijakan resmi, pengolahan antara mencakup beberapa tahap: 受入 (penerimaan) → 選別 (pemilahan) → 処分 (pengolahan) → 搬出 (pengeluaran).
  - Pekerja perlu memahami seluruh rangkaian dan bekerja aman secara mandiri.
  - 破砕: menghancurkan agar kecil.

### Hari 5: Alur kerja: pemilahan
- Sumber: bab1.json §2 "Alur Kerja dan Cara Pengolahan"
- Kegiatan: 3D pilah di ban berjalan.
- Kosakata: 処理方法（しょりほうほう） = metode pengolahan; 体積（たいせき） = volume; 乾燥（かんそう） = pengeringan; 水分（すいぶん） = kadar air; 流れ（ながれ） = arus, aliran; 理解（りかい） = memahami; 安全（あんぜん） = keselamatan; aman; 一人で（ひとりで） = sendirian; 作業（さぎょう） = pekerjaan, operasi; 細かく（こまかく） = dengan teliti; halus
- Aturan / poin dari materi:
  - 選別: memilah menurut jenis (besi, plastik, kertas, dll.).
  - 圧縮: memadatkan agar volume kecil.
  - 焼却: membakar untuk mengurangi berat dan volume.

### Hari 6: Cara pengolahan
- Sumber: bab1.json §2 "Alur Kerja dan Cara Pengolahan"
- Kegiatan: Cocokkan cara.
- Kosakata: 小さ（ちいさ） = kecil; 鉄（てつ） = besi; 紙（かみ） = kertas; 分け（わけ） = membagi (bentuk sambung); 量（りょう） = jumlah; takaran; プラスチック = plastik; 方法（ほうほう） = cara, metode
- Aturan / poin dari materi:
  - 脱水・乾燥: mengurangi kadar air.

### Hari 7: Jalur karier
- Sumber: bab2.json §1 "Jalur Karier dan Bahasa Jepang"
- Kegiatan: Kuis.
- Kosakata: 育成就労（いくせいしゅうろう） = ikusei shuro (kerja pelatihan); 特定技能（とくていぎのう） = tokutei ginou (keterampilan khusus); 評価試験（ひょうかしけん） = ujian penilaian; 日本語能力（にほんごのうりょく） = kemampuan bahasa Jepang; 現場リーダー（げんばりーだー） = pemimpin lapangan; キャリア（きゃりあ） = karier; 初級（しょきゅう） = tingkat dasar; 係長（かかりちょう） = kepala seksi (kakarichou); 主任（しゅにん） = penanggung jawab/koordinator; キャリアステップ = jenjang karier
- Aturan / poin dari materi:
  - 育成就労 (ikusei shuro) tahun ke-1 sampai 3, lalu pindah ke 特定技能1号 pada tahun ke-4 sampai 8.
  - Ujian: 育成就労評価試験（初級） lalu 特定技能1号評価試験.
  - Tingkat bahasa Jepang: awal ikusei shuro A1 (JFT-Basic A1 / JLPT N5); selama bekerja sampai A2.2 (JFT-Basic A2.2 / N4); tokutei ginou 1 mulai A2.2 (N4), bekerja sampai B1 (N3).

### Hari 8: Bahasa dan ujian
- Sumber: bab2.json §1 "Jalur Karier dan Bahasa Jepang"
- Kegiatan: Latihan percakapan lapor.
- Kosakata: 育成（いくせい） = pembinaan/pelatihan; 年目（ねんめ） = tahun ke-; 経験（けいけん） = pengalaman; 開始時（かいしじ） = saat dimulai; 号（ごう） = nomor; No. (1号); 後（あと） = setelah; リーダー = pemimpin; ketua regu; 就労（しゅうろう） = bekerja; masuk dunia kerja; 特定（とくてい） = spesifik; tertentu; 技能（ぎのう） = keterampilan
- Aturan / poin dari materi:
  - Pengalaman manajemen: pemimpin lapangan (3 tahun ke atas), kepala regu (5 tahun ke atas).

### Hari 9: Pendidikan K3
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Aturan dasar.
- Kosakata: 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus; ヒヤリハット = nyaris celaka (near miss); 基本（きほん） = dasar; 受け（うけ） = penerimaan; penopang; 手袋（てぶくろ） = sarung tangan
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.
  - Ikuti 安全・衛生教育; pakai 保護具 (helm, sarung tangan, masker, sepatu pengaman, kacamata).

### Hari 10: APD
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Pakai APD.
- Kosakata: 安全靴（あんぜんぐつ） = sepatu pengaman; 使い（つかい） = disuruh pergi; pesuruh; 機械（きかい） = mesin; 火事（かじ） = kebakaran; 入れ（いれ） = memasukkan; wadah; 掃除（そうじ） = membersihkan; 修理する（しゅうりする） = memperbaiki; 必ず（かならず） = pasti; 止め（とどめ） = menghentikan (bentuk sambung); 始め（はじめ） = memulai (bentuk sambung)
- Aturan / poin dari materi:
  - Laporkan ヒヤリハット dan kelainan pada atasan.

### Hari 11: Benda tajam
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Temukan dan singkirkan.
- Kosakata: 報告（ほうこく） = pelaporan; 中（なか） = tengah, dalam; 物（もの） = barang; 気（き） = perhatian; 動（どう） = bergerak; 機（き） = mesin; 手（て） = tangan; 切（きり） = memotong; potongan; 上（うえ） = atas; 人（ひと） = orang
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 12: Terjepit mesin
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Jangan sentuh mesin berjalan.
- Kosakata: ヘルメット = helm pelindung; マスク = masker; メガネ = kacamata; 安全衛生（あんぜんえいせい） = keselamatan & kesehatan kerja; 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 13: Debu
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Masker.
- Kosakata: 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus; ヒヤリハット = nyaris celaka (near miss); 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 基本（きほん） = dasar
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 14: Kebakaran
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Temukan sumber api.
- Kosakata: 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus; ヒヤリハット = nyaris celaka (near miss); 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 基本（きほん） = dasar
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 15: Stop dan lock
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: 3D matikan dan kunci.
- Kosakata: 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus; ヒヤリハット = nyaris celaka (near miss); 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 基本（きほん） = dasar
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 16: Hiyari-Hatto
- Sumber: bab3.json §1 "Keselamatan Kerja di Pengolahan Limbah"
- Kegiatan: Tulis laporan.
- Kosakata: 保護具（ほごぐ） = alat pelindung diri; 安全衛生教育（あんぜんえいせいきょういく） = pendidikan keselamatan dan kesehatan; 電源（でんげん） = sumber listrik; 異常（いじょう） = kelainan; 火災（かさい） = kebakaran; 粉じん（ふんじん） = debu halus; ヒヤリハット = nyaris celaka (near miss); 大事な（だいじな） = penting; berharga; berharga secara emosional; 用語（ようご） = istilah; 基本（きほん） = dasar
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.

### Hari 17: Kualifikasi berguna
- Sumber: bab3.json §2 "Pelatihan dan Kualifikasi yang Berguna"
- Kegiatan: Kenali pelatihan.
- Kosakata: 研修会（けんしゅうかい） = pelatihan/seminar; 講習（こうしゅう） = kursus/pelatihan; 玉掛け（たまがけ） = pemasangan sling pada beban crane; 資格（しかく） = kualifikasi; 職長（しょくちょう） = kepala regu kerja; フォークリフト（ふぉーくりふと） = forklift; 産廃（さんぱい） = limbah industri (singkatan); 床上操作式クレーン（ゆかうえそうさしきクレーン） = crane dioperasikan dari lantai; 安全衛生推進者（あんぜんえいせいすいしんしゃ） = petugas promosi K3; 管理者（かんりしゃ） = manajer/pengelola
- Aturan / poin dari materi:
  - Sejak tahun 1: 産廃処理実務者研修会 基礎コース, 一般廃棄物（ごみ）実務管理者講習, serta フォークリフト, 玉掛け, 床上操作式クレーン.
  - Tahun ke-2: 産廃処理 現場業務コース（中間処理）.
  - Tahun ke-4: 安全衛生推進者, 職長・安全衛生責任者教育.

### Hari 18: Ulangan pemilahan
- Sumber: bab1.json (seluruh bab: Bidang dan Pekerjaan Pengolahan Antara)
- Kegiatan: Berwaktu.
- Kosakata: 廃棄物（はいきぶつ） = limbah/sampah; 中間処理（ちゅうかんしょり） = pengolahan antara; 一般廃棄物（いっぱんはいきぶつ） = limbah umum (terutama rumah tangga); 産業廃棄物（さんぎょうはいきぶつ） = limbah industri; 減量化（げんりょうか） = pengurangan jumlah limbah; 減容化（げんようか） = pengurangan volume; 安定化（あんていか） = penstabilan; 安全化（あんぜんか） = pengamanan (membuat tidak berbahaya); 受入（うけいれ） = penerimaan; 選別（せんべつ） = pemilahan
- Aturan / poin dari materi:
  - Satu-satunya kategori pekerjaan: 廃棄物処分業（中間処理）.
  - Pekerjaannya: mengolah limbah dari rumah tangga dan kegiatan usaha melalui 中間処理 untuk 減量化 (mengurangi berat), 減容化 (mengurangi volume), 安定化 (menstabilkan), 安全化 (membuat aman).
  - Limbah dibedakan menjadi 一般廃棄物 (terutama dari rumah tangga) dan 産業廃棄物 (dari kegiatan usaha menurut jenis yang ditetapkan hukum).

### Hari 19: Ulangan keselamatan
- Sumber: bab3.json (seluruh bab: Keselamatan dan Kualifikasi Kerja)
- Kegiatan: KY di fasilitas.
- Kosakata: 実務者（じつむしゃ） = pelaksana; 施設（しせつ） = fasilitas; クレーン = derek/crane; 形成（けいせい） = pembentukan; 基礎（きそ） = Dasar-dasar; 現場（げんば） = lokasi kerja; 責任者（せきにんしゃ） = penanggung jawab (PIC); atasan; 教育（きょういく） = pendidikan; 技術（ぎじゅつ） = teknik; 式（しき） = rumus; persamaan
- Aturan / poin dari materi:
  - Tahun ke-7: 廃棄物処理施設技術管理者講習.

### Hari 20: Puncak: satu shift
- Sumber: bab1.json (seluruh bab: Bidang dan Pekerjaan Pengolahan Antara); bab3.json (seluruh bab: Keselamatan dan Kualifikasi Kerja)
- Kegiatan: Terima, pilah, olah, bersihkan, lapor.
- Kosakata: コース = paket menu (course); jalur; プログラム = program; 廃棄物（はいきぶつ） = limbah/sampah; 中間処理（ちゅうかんしょり） = pengolahan antara; 一般廃棄物（いっぱんはいきぶつ） = limbah umum (terutama rumah tangga); 産業廃棄物（さんぎょうはいきぶつ） = limbah industri; 減量化（げんりょうか） = pengurangan jumlah limbah; 減容化（げんようか） = pengurangan volume; 安定化（あんていか） = penstabilan; 安全化（あんぜんか） = pengamanan (membuat tidak berbahaya)
- Aturan / poin dari materi:
  - Waspada benda tajam dalam limbah, terjepit mesin, debu, dan kebakaran. Jangan menaruh tangan ke mesin penghancur yang berjalan.
  - Sebelum membersihkan atau memperbaiki mesin: matikan dan kunci (stop & lock) agar tidak menyala tiba-tiba.
