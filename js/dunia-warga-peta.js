/* DUNIA — dua peta luar di timur Nezu: kuyaku (kawasan kantor distrik) dan gakuen (kawasan sekolah). Render: tools/dunia-kyoto/warga.py, hanya musim dingin.
 * Bentuk titik sama dengan SCENES di dunia.js. JP = papan nama, KOSA = kartu kosakata, KOTAK / LAIN = letak benda (persen, diukur dari topeng id render). */
const i = (x, y, label, kata, lain) => ({ x, y, aksi: "info", label, kata, ...lain });
const pintu = (x, y, ke, label) => ({ x, y, aksi: "masuk", ke, label });
const urusan = (x, y, id, tombol, label) => ({ x, y, aksi: "dn", fn: "urusan", id, tombol, label });
const peta = (id, nama, spawn, spawnDari, titik) => ({ bg: "sendagi/" + id, varian: "jam", salju: 1, ratio: "1344/756", luas: 2100, dekat: 1, jumlah: 9, nama, spawn, spawnDari, induk: "kerajaan", titik });

const SCENES = {
  kuyaku: peta("kuyaku", "Kawasan Kantor Distrik", [8, 53.5], { nezu: [8, 53.5], gakuen: [92, 53.5], kuyakusho: [50, 47], fudousan: [33.4, 86.5], koban: [73.6, 48.4] }, [
    pintu(2.6, 53.5, "nezu", "Kembali ke Nezu"),
    pintu(97.4, 53.5, "gakuen", "Ke kawasan sekolah"),
    pintu(50, 43.8, "kuyakusho", "Kantor Kelurahan 区役所"),
    pintu(73.6, 45.4, "koban", "Pos polisi distrik 交番"),
    pintu(33.4, 82.8, "fudousan", "Agen properti 不動産"),
    urusan(88, 43.4, "bank", "🏦 Urusan di bank", "Bank Shirose 銀行"),
    urusan(45.4, 82.8, "hp", "📱 Beli kartu SIM", "Toko ponsel 携帯ショップ"),
    urusan(14.4, 84.4, "super", "🛒 Belanja", "Supermarket Shirose スーパー"),
    urusan(67, 75.4, "bosai", "⛑️ Siaga bencana", "Titik evakuasi 避難場所"),
    i(16.6, 43.2, "Perpustakaan distrik 図書館", [["この本を借りたいです。", "Kono hon o karitai desu.", "Saya mau pinjam buku ini."], ["カードを作りたいんですが。", "Kādo o tsukuritai n desu ga.", "Saya ingin membuat kartu anggota."], ["いつまでに返せばいいですか。", "Itsu made ni kaeseba ii desu ka.", "Harus dikembalikan paling lambat kapan?"]],
      { kaiwa: "c28", catatan: "Meminjam buku di perpustakaan umum gratis. Kartu anggota biasanya dibuat dengan menunjukkan identitas yang memuat alamatmu, misalnya kartu izin tinggal (在留カード)." }),
  ]),
  gakuen: peta("gakuen", "Kawasan Sekolah", [8, 53.5], { kuyaku: [8, 53.5], tk: [15.6, 40.6], sd: [73, 87], smp: [17, 87], sma: [70.4, 40.4] }, [
    pintu(2.6, 53.5, "kuyaku", "Ke kantor distrik"),
    pintu(15.6, 37.2, "tk", "TK Shirose 幼稚園"),
    pintu(73, 83, "sd", "SD Shirose 小学校"),
    pintu(17, 83, "smp", "SMP Shirose 中学校"),
    pintu(70.4, 36.6, "sma", "SMA Shirose 高校"),
    i(50.4, 48.6, "Halte depan sekolah バス停", [["次のバスは何時ですか。", "Tsugi no basu wa nan-ji desu ka.", "Bus berikutnya jam berapa?"], ["このバスは駅に行きますか。", "Kono basu wa eki ni ikimasu ka.", "Bus ini ke stasiun?"], ["バスがなかなか来ませんね。", "Basu ga nakanaka kimasen ne.", "Busnya lama tidak datang, ya."]],
      { catatan: "Tulisan のりば di atap halte artinya tempat naik. Banyak bus kota di Tokyo bertarif rata: naik dari pintu depan dan bayar saat naik." }),
    i(36.4, 44.6, "Toko alat tulis 文房具屋", [["ノートを二冊ください。", "Nōto o ni-satsu kudasai.", "Minta dua buku tulis."], ["消しゴムはどこにありますか。", "Keshigomu wa doko ni arimasu ka.", "Penghapus ada di mana?"], ["このペンは書きやすいです。", "Kono pen wa kakiyasui desu.", "Pena ini enak dipakai menulis."]],
      { catatan: "Kata bantu hitung untuk pensil dan pena adalah 本 (hon), sedangkan untuk buku tulis dan buku adalah 冊 (satsu)." }),
    i(43.4, 60.2, "Penyeberangan sekolah 横断歩道", [["右と左をよく見てください。", "Migi to hidari o yoku mite kudasai.", "Lihat baik-baik kanan dan kiri."], ["信号が青になりました。", "Shingō ga ao ni narimashita.", "Lampunya sudah hijau."], ["手を上げて渡りましょう。", "Te o agete watarimashō.", "Ayo menyeberang sambil mengangkat tangan."]],
      { catatan: "Rambu kuning 通学路 (tsūgakuro) menandai jalan yang dilewati anak sekolah. Pengemudi harus lebih hati-hati di sini." }),
  ]),
};

const JP = {
  "Kembali ke Nezu": "根津[ねづ]へ", "Ke kawasan sekolah": "学校[がっこう]へ", "Kantor Kelurahan": "区役所[くやくしょ]", "Pos polisi distrik": "交番[こうばん]", "Agen properti": "不動産屋[ふどうさんや]", "Bank Shirose": "銀行[ぎんこう]",
  "Toko ponsel": "携帯[けいたい]ショップ", "Supermarket Shirose": "スーパー", "Titik evakuasi": "避難場所[ひなんばしょ]", "Perpustakaan distrik": "図書館[としょかん]",
  "Ke kantor distrik": "区役所[くやくしょ]へ", "TK Shirose": "幼稚園[ようちえん]", "SD Shirose": "小学校[しょうがっこう]", "SMP Shirose": "中学校[ちゅうがっこう]", "SMA Shirose": "高校[こうこう]",
  "Halte depan sekolah": "バス停[てい]", "Toko alat tulis": "文房具屋[ぶんぼうぐや]", "Penyeberangan sekolah": "横断歩道[おうだんほどう]",
};

const KOSA = {
  "Kembali ke Nezu": ["Jalan ke barat menuju Nezu, tempat rumah sakit, pemadam kebakaran, kantor pos, dan kuil. Partikel へ (dibaca e) menunjukkan arah.", "西[にし]|barat; 道[みち]|jalan; 行[い]く|pergi", "根津[ねづ]へ行[い]きます。|Saya pergi ke Nezu."],
  "Ke kawasan sekolah": ["Jalan ke timur menuju kawasan sekolah. Di sana ada TK, SD, SMP, dan SMA.", "東[ひがし]|timur; 学校[がっこう]|sekolah; 近[ちか]い|dekat", "学校[がっこう]はこの先[さき]です。|Sekolahnya ada di depan sana."],
  "Kantor Kelurahan": ["Kuyakusho adalah kantor pemerintah tingkat distrik (区, ku), seperti yang ada di 23 distrik Tokyo. Setelah pindah rumah, orang asing yang menetap wajib melaporkan alamat barunya dalam 14 hari.", "住所[じゅうしょ]|alamat; 窓口[まどぐち]|loket; 書類[しょるい]|dokumen", "区役所[くやくしょ]で住所[じゅうしょ]を変[か]えます。|Saya mengubah alamat di kantor distrik."],
  "Pos polisi distrik": ["Kōban adalah pos polisi kecil di lingkungan warga. Kamu bisa bertanya jalan atau melaporkan barang hilang di sini. Untuk keadaan darurat, telepon polisi di nomor 110.", "警察[けいさつ]|polisi; 道[みち]|jalan; 聞[き]く|bertanya", "交番[こうばん]で道[みち]を聞[き]きました。|Saya bertanya jalan di pos polisi."],
  "Agen properti": ["Fudōsan artinya properti, seperti tanah dan bangunan. Lembar di kacanya adalah denah kamar sewa beserta harganya. Selain sewa, sering ada uang jaminan (敷金, shikikin) dan uang terima kasih untuk pemilik (礼金, reikin).", "部屋[へや]|kamar; 家賃[やちん]|uang sewa; 借[か]りる|menyewa, meminjam", "駅[えき]に近[ちか]い部屋[へや]を探[さが]しています。|Saya mencari kamar yang dekat stasiun."],
  "Bank Shirose": ["Ginkō artinya bank. Loketnya biasanya tutup jam tiga sore, sedangkan ATM buka lebih lama. Buku tabungan disebut 通帳 (tsūchō).", "お金[かね]|uang; 口座[こうざ]|rekening; 通帳[つうちょう]|buku tabungan", "銀行[ぎんこう]で口座[こうざ]を作[つく]ります。|Saya membuka rekening di bank."],
  "Toko ponsel": ["Keitai asalnya dari 携帯電話, telepon yang dibawa-bawa. Di toko ini kamu bisa membeli ponsel dan mengurus kontrak nomor. Bawa kartu identitasmu.", "電話[でんわ]|telepon; 番号[ばんごう]|nomor; 契約[けいやく]|kontrak", "新[あたら]しい携帯[けいたい]がほしいです。|Saya ingin ponsel baru."],
  "Supermarket Shirose": ["Sūpā adalah singkatan スーパーマーケット. Menjelang malam, bento dan lauk sering ditempeli stiker diskon seperti 半額 (hangaku), setengah harga.", "野菜[やさい]|sayur; 安[やす]い|murah; 半額[はんがく]|setengah harga", "スーパーで野菜[やさい]を買[か]います。|Saya membeli sayur di supermarket."],
  "Titik evakuasi": ["Hinan artinya mengungsi. Papan hijau dengan orang berlari ini menandai tempat berkumpul yang aman saat gempa atau kebakaran besar. Cari tahu titik evakuasi terdekat dari rumahmu sebelum ada bencana.", "地震[じしん]|gempa; 逃[に]げる|melarikan diri; 安全[あんぜん]|aman", "避難場所[ひなんばしょ]はこの公園[こうえん]です。|Titik evakuasinya taman ini."],
  "Perpustakaan distrik": ["Toshokan artinya perpustakaan. Meminjam bukunya gratis. Banyak perpustakaan juga punya buku anak berfurigana, cocok untuk latihan membaca.", "本[ほん]|buku; 借[か]りる|meminjam; 返[かえ]す|mengembalikan", ""],
  "Ke kantor distrik": ["Jalan ke barat, kembali ke kawasan kantor distrik. Di sana juga ada bank, supermarket, dan taman.", "西[にし]|barat; 戻[もど]る|kembali; 歩[ある]く|berjalan kaki", "区役所[くやくしょ]まで歩[ある]きます。|Saya berjalan kaki sampai kantor distrik."],
  "TK Shirose": ["Yōchien adalah TK untuk anak umur tiga tahun sampai sebelum masuk SD. Tempat penitipan anak untuk orang tua yang bekerja disebut 保育園 (hoikuen).", "子[こ]ども|anak; 遊[あそ]ぶ|bermain; 歌[うた]|lagu", "妹[いもうと]は幼稚園[ようちえん]に行[い]っています。|Adik perempuan saya sekolah di TK."],
  "SD Shirose": ["Shōgakkō adalah SD, enam tahun, mulai umur enam tahun. Tahun ajaran di Jepang dimulai bulan April. Banyak anak berjalan kaki ke sekolah bersama teman-temannya.", "六年[ろくねん]|enam tahun; 宿題[しゅくだい]|PR; 給食[きゅうしょく]|makan siang sekolah", "弟[おとうと]は小学校[しょうがっこう]の三年生[さんねんせい]です。|Adik laki-laki saya kelas tiga SD."],
  "SMP Shirose": ["Chūgakkō adalah SMP, tiga tahun. Wajib belajar di Jepang selesai di sini: enam tahun SD ditambah tiga tahun SMP. Kegiatan klub sepulang sekolah disebut 部活 (bukatsu).", "三年[さんねん]|tiga tahun; 制服[せいふく]|seragam; 部活[ぶかつ]|kegiatan klub", "中学校[ちゅうがっこう]で英語[えいご]を勉強[べんきょう]します。|Di SMP belajar bahasa Inggris."],
  "SMA Shirose": ["Kōkō adalah singkatan 高等学校 (kōtō gakkō), nama lengkap yang tertulis di gedungnya. SMA tidak termasuk wajib belajar, jadi biasanya masuk lewat ujian.", "試験[しけん]|ujian; 高校生[こうこうせい]|anak SMA; 大学[だいがく]|universitas", "兄[あに]は高校[こうこう]に通[かよ]っています。|Kakak laki-laki saya bersekolah di SMA."],
  "Halte depan sekolah": ["Basutei artinya halte bus. 停 berarti berhenti, sama seperti pada 停車 (teisha), kendaraan yang berhenti.", "バス|bus; 待[ま]つ|menunggu; 乗[の]る|naik", ""],
  "Toko alat tulis": ["Bunbōgu artinya alat tulis. Akhiran 屋 (ya) berarti toko, seperti pada 本屋 (hon'ya), toko buku.", "鉛筆[えんぴつ]|pensil; ノート|buku tulis; 消[け]しゴム|penghapus", ""],
  "Penyeberangan sekolah": ["Ōdan hodō artinya zebra cross. Anak SD diajari mengangkat tangan saat menyeberang supaya terlihat oleh pengemudi.", "渡[わた]る|menyeberang; 信号[しんごう]|lampu lalu lintas; 危[あぶ]ない|berbahaya", ""],
};

const KOTAK = {
  kuyaku: {
    "Kembali ke Nezu": [0, 49.5, 7, 8], "Ke kawasan sekolah": [93, 49.5, 7, 8], "Kantor Kelurahan": [36.9, 3.5, 26.2, 38.3], "Pos polisi distrik": [70.7, 34.6, 5.8, 9], "Agen properti": [28.1, 60.8, 10.3, 19.4], "Bank Shirose": [81.1, 21.8, 14.1, 19.1],
    "Toko ponsel": [40.4, 58.6, 9.8, 21.6], "Supermarket Shirose": [4.3, 62.8, 20.3, 19], "Titik evakuasi": [63.5, 64, 7.3, 8.5], "Perpustakaan distrik": [7.6, 23.3, 18, 17.4],
  },
  gakuen: {
    "Ke kantor distrik": [0, 49.5, 7, 8], "TK Shirose": [6.9, 21.5, 17.2, 13.3], "SD Shirose": [59.8, 56.2, 26.9, 24.1], "SMP Shirose": [4.1, 56.8, 25.3, 23.5], "SMA Shirose": [58.9, 9.7, 23.5, 23.8],
    "Halte depan sekolah": [46.4, 39.4, 11.6, 7.7], "Toko alat tulis": [31.9, 25.2, 8.8, 16.4], "Penyeberangan sekolah": [41.5, 50, 7.6, 10.9],
  },
};

const BONEKA = (k) => ["Boneka salju", "雪[ゆき]だるま", k, "Boneka salju di Jepang biasanya hanya dua bola, badan dan kepala, mengikuti bentuk boneka だるま (daruma).", "雪[ゆき]|salju; 冬[ふゆ]|musim dingin; 作[つく]る|membuat", "友[とも]だちと雪[ゆき]だるまを作[つく]りました。|Saya membuat boneka salju bersama teman."];
const LAMPU = (k) => ["Lampu lalu lintas", "信号[しんごう]", k, "Lampu hijaunya disebut 青 (ao), biru, bukan 緑 (midori). Gambar orang di bawahnya untuk pejalan kaki.", "青[あお]|hijau (lampu), biru; 赤[あか]|merah; 待[ま]つ|menunggu", "赤[あか]ですから、待[ま]ちましょう。|Lampunya merah, jadi ayo tunggu."];
const PEROSOTAN = (k) => ["Perosotan", "すべり台[だい]", k, "Dari kata すべる (suberu), meluncur atau terpeleset, dan 台 (dai), dudukan.", "すべる|meluncur; 上[あ]がる|naik; 楽[たの]しい|menyenangkan", "子[こ]どもはすべり台[だい]が大好[だいす]きです。|Anak-anak suka sekali perosotan."];
const PASIR = (k) => ["Bak pasir", "砂場[すなば]", k, "Suna artinya pasir dan 場 (ba) artinya tempat. Ember dan sekop kecilnya dipakai untuk membuat gunung pasir.", "砂[すな]|pasir; 山[やま]|gunung; 遊[あそ]ぶ|bermain", "砂場[すなば]で山[やま]を作[つく]ります。|Membuat gunung di bak pasir."];
const MINUM = (k) => ["Mesin minuman", "自動販売機[じどうはんばいき]", k, "Sering disingkat 自販機 (jihanki). Di musim dingin, minuman hangat (あたたかい) dijual di mesin yang sama dengan yang dingin (つめたい).", "飲[の]み物[もの]|minuman; 温[あたた]かい|hangat; 冷[つめ]たい|dingin", "温[あたた]かいお茶[ちゃ]を買[か]いました。|Saya membeli teh hangat."];
const SEPEDA = (k) => ["Sepeda", "自転車[じてんしゃ]", k, "Naik sepeda di jalan bersalju licin, jadi banyak orang menuntunnya. Kuncinya jangan lupa dipasang.", "乗[の]る|naik; 鍵[かぎ]|kunci; 止[と]める|memarkir", "自転車[じてんしゃ]をここに止[と]めてもいいですか。|Boleh parkir sepeda di sini?"];

const LAIN = {
  kuyaku: [
    ["Jam besar", "時計[とけい]", [48.3, 11.7, 3.4, 5.6], "Tokei dipakai untuk jam dinding, jam tangan, sampai jam di menara gedung.", "今[いま]|sekarang; 何時[なんじ]|jam berapa; 分[ふん]|menit", "今[いま]何時[なんじ]ですか。|Sekarang jam berapa?"],
    ["Spanduk awas api", "火[ひ]の用心[ようじん]", [40.2, 17.4, 2.1, 9.6], "Peringatan supaya hati-hati dengan api. Udara musim dingin di Tokyo kering, jadi kebakaran mudah terjadi. Di beberapa tempat, warga masih berkeliling malam sambil menyerukan kalimat ini.", "火[ひ]|api; 火事[かじ]|kebakaran; 気[き]をつける|berhati-hati", "冬[ふゆ]は火事[かじ]に気[き]をつけましょう。|Di musim dingin, ayo hati-hati kebakaran."],
    ["Spanduk latihan bencana", "防災訓練[ぼうさいくんれん]", [57.6, 17.4, 2.1, 9.6], "Latihan menghadapi bencana, misalnya berlindung saat gempa dan memakai alat pemadam. Warga asing boleh ikut di banyak daerah.", "防災[ぼうさい]|siaga bencana; 練習[れんしゅう]|latihan; 地震[じしん]|gempa", "日曜日[にちようび]に防災訓練[ぼうさいくんれん]があります。|Hari Minggu ada latihan bencana."],
    ["Bendera", "旗[はた]", [38.2, 32.3, 4.9, 13.6], "Bendera Jepang berlatar putih dengan lingkaran merah, lambang matahari. Sebutan sehari-harinya 日の丸 (hinomaru). Bendera hijau di sebelahnya bendera distrik.", "白[しろ]|putih; 赤[あか]|merah; 国[くに]|negara", "旗[はた]が二[ふた]つあります。|Ada dua bendera."],
    ["Papan petunjuk", "案内板[あんないばん]", [59.8, 41.8, 3.7, 4.6], "Annai artinya memandu. Papan ini menunjukkan arah tempat di sekitar.", "右[みぎ]|kanan; 左[ひだり]|kiri; 地図[ちず]|peta", "案内板[あんないばん]を見[み]てください。|Silakan lihat papan petunjuknya."],
    ["Taksi", "タクシー", [78, 47.2, 4.1, 4.6], "Pintu belakang sebelah kiri dibuka dan ditutup oleh sopir, jadi kamu tidak perlu memegangnya.", "乗[の]る|naik; 降[お]りる|turun; 運転手[うんてんしゅ]|sopir", "駅[えき]までお願[ねが]いします。|Tolong ke stasiun."],
    ["Tempat parkir", "駐車場[ちゅうしゃじょう]", [0, 86.5, 26.5, 13], "Chūsha artinya memarkir mobil. Supermarket yang agak jauh dari stasiun biasanya punya tempat parkir sendiri.", "車[くるま]|mobil; 止[と]める|memarkir; 広[ひろ]い|luas", "車[くるま]を駐車場[ちゅうしゃじょう]に止[と]めました。|Saya memarkir mobil di tempat parkir."],
    ["Peti sayur", "野菜[やさい]", [[5.8, 78.8, 6.2, 3], [16.6, 78.8, 6.2, 3]], "Sayur musim dingin yang murah antara lain lobak (大根, daikon) dan sawi putih (白菜, hakusai).", "大根[だいこん]|lobak; 白菜[はくさい]|sawi putih; 新鮮[しんせん]|segar", "この野菜[やさい]は新鮮[しんせん]です。|Sayur ini segar."],
    ["Bendera obral", "特売[とくばい]", [24.1, 75, 1.6, 8.6], "Tokubai artinya penjualan khusus dengan harga murah. Bendera kain tegak seperti ini disebut のぼり (nobori).", "安[やす]い|murah; 値段[ねだん]|harga; 売[う]る|menjual", "今日[きょう]は卵[たまご]が特売[とくばい]です。|Hari ini telur sedang obral."],
    ["Ayunan", "ブランコ", [76.9, 68.1, 6.2, 6.6], "Katanya diduga berasal dari bahasa Portugis. Ayunan ada di banyak taman lingkungan.", "公園[こうえん]|taman; 押[お]す|mendorong; 子[こ]ども|anak", "ブランコに乗[の]りたいです。|Saya mau naik ayunan."],
    PEROSOTAN([85.6, 88, 6.2, 8]), PASIR([73.3, 91.7, 5.3, 4.2]),
    ["Gudang perlengkapan bencana", "防災倉庫[ぼうさいそうこ]", [91, 63.3, 6.9, 8.5], "Isinya air minum, makanan tahan lama, selimut, dan alat untuk keadaan darurat.", "水[みず]|air; 毛布[もうふ]|selimut; 食[た]べ物[もの]|makanan", "倉庫[そうこ]に水[みず]と毛布[もうふ]があります。|Di gudang ada air dan selimut."],
    ["Gazebo", "東屋[あずまや]", [63.4, 85.3, 7.4, 10.2], "Bangunan kecil beratap tanpa dinding untuk beristirahat di taman.", "屋根[やね]|atap; 休[やす]む|beristirahat; 座[すわ]る|duduk", "ここで少[すこ]し休[やす]みましょう。|Ayo istirahat sebentar di sini."],
    BONEKA([[81.5, 73.9, 3.8, 7.3], [59.7, 36.9, 2.3, 4.5], [41.4, 90.6, 3.2, 6]]), LAMPU([[47.8, 39.7, 2.3, 8.8], [54.9, 51.7, 2.4, 9.1]]), MINUM([[38.4, 74.2, 2, 6.3], [26.6, 35.8, 1.7, 5.6]]), SEPEDA([[23.6, 39.8, 2.7, 3.2], [79.8, 41.8, 2.6, 3.4], [35.4, 84, 3.1, 3.7], [41, 84.4, 3.2, 3.5]]),
  ],
  gakuen: [
    ["Tas sekolah SD", "ランドセル", [62, 82.6, 5.4, 3.4], "Tas punggung kaku yang dipakai anak SD selama enam tahun. Namanya dari kata Belanda ransel, asal kata yang sama dengan ransel dalam bahasa Indonesia.", "赤[あか]い|merah; 重[おも]い|berat; 教科書[きょうかしょ]|buku pelajaran", "赤[あか]いランドセルを買[か]いました。|Saya membeli tas sekolah merah."],
    ["Palang besi", "鉄棒[てつぼう]", [54.5, 84, 6.3, 4.8], "Palang olahraga dengan tiga ketinggian. Anak SD berlatih berputar di sini, gerakan yang disebut 逆上がり (sakaagari).", "鉄[てつ]|besi; 体育[たいいく]|pelajaran olahraga; 高[たか]い|tinggi", "鉄棒[てつぼう]の練習[れんしゅう]をします。|Saya berlatih di palang besi."],
    ["Panjatan", "ジャングルジム", [92, 78.2, 4.5, 8.2], "Dari bahasa Inggris jungle gym. Anak-anak memanjat sampai ke puncaknya.", "登[のぼ]る|memanjat; 上[うえ]|atas; 気[き]をつける|berhati-hati", "上[うえ]まで登[のぼ]りました。|Saya memanjat sampai atas."],
    ["Gawang", "ゴール", [28.8, 81.8, 5, 3.7], "Gōru berarti gawang dan juga garis akhir lomba lari. Memasukkan bola disebut ゴールを決める (gōru o kimeru).", "サッカー|sepak bola; 足[あし]|kaki; 走[はし]る|berlari", "放課後[ほうかご]サッカーをします。|Sepulang sekolah saya main sepak bola."],
    ["Ring basket", "バスケットゴール", [2.4, 77.9, 2.9, 8.2], "Bola basket sering disingkat バスケ (basuke) dan termasuk klub yang populer di SMP dan SMA.", "投[な]げる|melempar; ボール|bola; 部活[ぶかつ]|kegiatan klub", "バスケ部[ぶ]に入[はい]っています。|Saya ikut klub basket."],
    ["Gedung olahraga", "体育館[たいいくかん]", [84.3, 16.4, 14.5, 17.1], "Dipakai untuk olahraga, upacara masuk sekolah, dan upacara kelulusan. Saat bencana, gedung seperti ini sering menjadi tempat mengungsi.", "体育[たいいく]|pelajaran olahraga; 卒業式[そつぎょうしき]|upacara kelulusan; 広[ひろ]い|luas", "体育館[たいいくかん]でバスケをします。|Kami main basket di gedung olahraga."],
    ["Jaring lapangan bisbol", "バックネット", [85.2, 4.5, 13.1, 12.5], "Jaring tinggi di belakang pemukul supaya bolanya tidak keluar. Turnamen bisbol SMA di Stadion Koshien ditonton di seluruh Jepang.", "野球[やきゅう]|bisbol; 打[う]つ|memukul; 夏[なつ]|musim panas", "高校[こうこう]で野球[やきゅう]をしていました。|Dulu saya main bisbol di SMA."],
    ["Gerbang sekolah", "校門[こうもん]", [[11.8, 38.9, 7.2, 6.9], [66.8, 37.8, 7.4, 8], [12.9, 87.5, 7.6, 8.6], [69.4, 87.5, 7.5, 8.6]], "Nama sekolah tertulis tegak di pilar kanan, dibaca dari atas ke bawah. Banyak keluarga berfoto di sini pada hari upacara masuk sekolah.", "門[もん]|gerbang; 名前[なまえ]|nama; 写真[しゃしん]|foto", "校門[こうもん]の前[まえ]で会[あ]いましょう。|Ayo bertemu di depan gerbang sekolah."],
    ["Pensil raksasa", "鉛筆[えんぴつ]", [33.2, 27.5, 6, 3], "Enpitsu artinya pensil. Menghitungnya dengan 本: 一本 (ippon), 二本 (nihon), 三本 (sanbon).", "書[か]く|menulis; 消[け]す|menghapus; 長[なが]い|panjang", "鉛筆[えんぴつ]で名前[なまえ]を書[か]きます。|Saya menulis nama dengan pensil."],
    ["Spanduk lomba", "全国大会[ぜんこくたいかい]", [62.2, 19.6, 2, 10.3], "Tulisan 祝 (shuku) artinya selamat. Spanduk ini merayakan klub sekolah yang lolos ke turnamen tingkat nasional.", "祝[いわ]う|merayakan; 勝[か]つ|menang; 大会[たいかい]|turnamen", "全国大会[ぜんこくたいかい]に出[で]ます。|Kami ikut turnamen nasional."],
    ["Tulisan zona sekolah", "スクールゾーン", [[14.7, 52.3, 15.8, 2.5], [61.2, 52.3, 15.6, 2.5]], "Dari bahasa Inggris school zone. Di jam anak berangkat sekolah, mobil dibatasi atau dilarang lewat di jalan seperti ini.", "車[くるま]|mobil; 朝[あさ]|pagi; ゆっくり|pelan-pelan", "ここはゆっくり走[はし]ってください。|Tolong jalan pelan-pelan di sini."],
    ["Jalan ditutup", "通行止[つうこうど]め", [[89.9, 55.9, 3.5, 4.8], [94.7, 51.5, 1.8, 7.1]], "Tsūkō artinya lewat, dan 止め berarti dihentikan. Kalau melihat papan ini, cari jalan lain.", "通[とお]る|lewat; 工事[こうじ]|pekerjaan jalan; 道[みち]|jalan", "この道[みち]は通[とお]れません。|Jalan ini tidak bisa dilewati."],
    ["Jam sekolah", "時計[とけい]", [[14.8, 64.2, 2.6, 4.7], [72.3, 64.2, 2.6, 4.7], [69.8, 15.6, 2.4, 4.5]], "Jam besar di gedung supaya terlihat dari lapangan. Bel sekolahnya disebut チャイム (chaimu).", "始[はじ]まる|mulai; 終[お]わる|selesai; 時間[じかん]|waktu", "授業[じゅぎょう]は九時[くじ]に始[はじ]まります。|Pelajaran mulai jam sembilan."],
    PEROSOTAN([4.3, 36.9, 4.8, 5.4]), PASIR([22.7, 40, 3.6, 2.4]), BONEKA([[23.2, 84.7, 3.4, 6.3], [79.6, 84.1, 3.9, 7.3], [26.5, 34.9, 2.1, 4], [62.8, 87.3, 2.4, 4.5]]), LAMPU([[39.9, 39.5, 2.3, 8.8], [38, 51.7, 2.4, 9.1]]), MINUM([30, 35.8, 1.8, 5.6]), SEPEDA([[56.7, 40.3, 4.9, 3.1], [81.1, 40.6, 2.7, 3.1], [24.8, 79.3, 5.4, 3.7]]),
  ],
};

export const WARGA_PETA = { SCENES, JP, KOSA, KOTAK, LAIN, URUSAN: {} };
