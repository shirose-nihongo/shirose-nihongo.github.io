/* =====================================================================
 * Benda yang bisa diketuk di peta luar: Taman Ueno, Sudou Kouen, Tokyo Tower. Dipakai oleh js/dunia-kata.js (mesin zoom + kartunya di sana).
 *
 * Bentuk ringkas satu benda: [arti, "tulisan Jepang", kotak, penjelasan, "kata|arti; kata|arti", "contoh kalimat|arti", lantai?]
 *   kotak  = [[x, y, lebar, tinggi], ...] dalam persen gambar, x/y = TENGAH benda. Kotak pertama diberi titik penanda,
 *            sisanya untuk benda yang sama di tempat lain (mis. pohon sakura).
 *   lantai = 1 untuk benda yang diinjak (jembatan, tangga): hanya titik penandanya yang membuka kartu, sisanya tetap untuk berjalan.
 * Furigana dalam kurung siku sesudah kanjinya, juga di contoh kalimat. Romaji kata dibuat otomatis.
 * Papan nama di peta membuka kartu juga: pasangannya di KE (tulisan Jepang benda -> label titik di SCENES).
 * Scene yang belum ada di SCENES boleh ditulis duluan: datanya baru dipakai saat petanya dipasang.
 * ===================================================================== */

/* benda yang sama di beberapa taman: penjelasannya satu, kotaknya beda */
const SAKURA = (k) => ["Pohon sakura", "桜[さくら]", k, "Bunganya mekar cuma sekitar satu sampai dua minggu. Di Tokyo biasanya akhir Maret sampai awal April, dan orang-orang piknik di bawahnya. Acara itu namanya hanami.", "花見[はなみ]|piknik melihat sakura; 咲[さ]く|mekar; 散[ち]る|gugur; 春[はる]|musim semi", "桜[さくら]がきれいに咲[さ]いています。|Sakuranya mekar dengan indah."];
const MATSU = (k) => ["Pohon pinus", "松[まつ]", k, "Daunnya hijau sepanjang tahun, jadi pinus dianggap lambang umur panjang. Di taman Jepang, cabangnya dibentuk pelan-pelan oleh tukang kebun.", "葉[は]|daun; 枝[えだ]|cabang; 庭[にわ]|taman, halaman", "庭[にわ]に松[まつ]の木[き]があります。|Di halaman ada pohon pinus."];
const LAMPU = (k) => ["Lampu jalan", "街灯[がいとう]", k, "Lampu di pinggir jalan yang menyala saat gelap. Coba buka peta ini di atas jam 6 sore: lampunya menyala.", "明[あか]るい|terang; 暗[くら]い|gelap; 夜[よる]|malam", "夜[よる]になると、街灯[がいとう]がつきます。|Kalau malam tiba, lampu jalan menyala."];
const BANGKU = (k) => ["Bangku taman", "ベンチ", k, "Kata serapan dari bahasa Inggris bench. Bangku yang dilapisi kain merah biasa ada di depan kedai teh.", "座[すわ]る|duduk; 休[やす]む|istirahat; 疲[つか]れる|lelah", "ベンチに座[すわ]って休[やす]みましょう。|Ayo duduk istirahat di bangku."];
const LENTERA = (k) => ["Lentera batu", "石灯籠[いしどうろう]", k, "Lentera dari batu di kuil dan taman. Dulu di dalamnya dinyalakan api sebagai persembahan dan penerang jalan.", "石[いし]|batu; 火[ひ]|api; 古[ふる]い|tua, lama", "石灯籠[いしどうろう]の前[まえ]で写真[しゃしん]を撮[と]ります。|Saya berfoto di depan lentera batu."];
const TORII = (k) => ["Gerbang torii", "鳥居[とりい]", k, "Gerbang yang menandai batas dunia sehari-hari dan tempat suci. Orang biasanya membungkuk sedikit sebelum lewat, lalu berjalan agak di pinggir karena bagian tengah dianggap jalan dewa.", "神社[じんじゃ]|kuil Shinto; 神様[かみさま]|dewa; 赤[あか]い|merah", "赤[あか]い鳥居[とりい]をくぐります。|Saya lewat di bawah torii merah."];
const JEMBATAN = (k) => ["Jembatan", "橋[はし]", k, "Hati-hati, hashi punya tiga arti: 橋 (jembatan), 箸 (sumpit), dan 端 (tepi). Bedanya di nada bicara dan kanjinya.", "渡[わた]る|menyeberang; 川[かわ]|sungai; 池[いけ]|kolam", "橋[はし]を渡[わた]ってください。|Silakan menyeberangi jembatan.", 1];
const HALTE = (k) => ["Halte bus", "バス停[てい]", k, "Tulisan のりば di papannya berarti tempat naik. Jadwalnya ditempel di tiang, dan bus di Jepang biasanya datang hampir tepat waktu.", "乗[の]る|naik; 降[お]りる|turun; 時刻表[じこくひょう]|jadwal; 次[つぎ]|berikutnya", "次[つぎ]のバスは何時[なんじ]に来[き]ますか。|Bus berikutnya datang jam berapa?"];
const PAPAN = (k, isi) => ["Papan nama", "看板[かんばん]", k, "Papan yang ditaruh di depan toko atau taman supaya orang tahu itu tempat apa. " + isi, "字[じ]|huruf, tulisan; 読[よ]む|membaca; 店[みせ]|toko", "看板[かんばん]の字[じ]が読[よ]めますか。|Bisa baca tulisan di papannya?"];
const PAYUNG = (k) => ["Payung merah besar", "野点傘[のだてがさ]", k, "Payung besar untuk minum teh di luar ruangan. Payung biasa cukup disebut 傘 (kasa).", "傘[かさ]|payung; お茶[ちゃ]|teh; 日[ひ]かげ|tempat teduh", "傘[かさ]の下[した]でお茶[ちゃ]を飲[の]みます。|Saya minum teh di bawah payung."];
const AZALEA = (k) => ["Semak azalea", "つつじ", k, "Semak yang berbunga merah muda sekitar April sampai Mei, sesudah sakura gugur. Banyak dipakai sebagai pagar tanaman di pinggir jalan.", "花[はな]|bunga; 色[いろ]|warna; 五月[ごがつ]|bulan Mei", "つつじの花[はな]が咲[さ]きました。|Bunga azalea sudah mekar."];
const KEDAI_KOPI = (k) => ["Kedai kopi", "喫茶店[きっさてん]", k, "Kedai kopi gaya lama yang tenang. Di papannya sering cuma ditulis 喫茶. Yang modern lebih sering disebut カフェ (kafe).", "コーヒー|kopi; 紅茶[こうちゃ]|teh hitam; 注文[ちゅうもん]|pesanan", "喫茶店[きっさてん]でコーヒーを飲[の]みます。|Saya minum kopi di kedai kopi."];
const TERATAI = (k) => ["Teratai", "蓮[はす]", k, "Tumbuh dari lumpur tapi bunganya bersih, jadi teratai lekat dengan agama Buddha. Akarnya dimakan juga: namanya れんこん (renkon).", "葉[は]|daun; 花[はな]|bunga; 夏[なつ]|musim panas", "夏[なつ]の朝[あさ]、蓮[はす]の花[はな]が咲[さ]きます。|Pagi hari di musim panas, bunga teratai mekar."];

const BENDA = {
  ueno: [
    ["Balai Benten", "弁天堂[べんてんどう]", [[38, 33.5, 13.8, 23]], "Balai bersegi delapan di tengah Kolam Shinobazu, tempat memuja Benten, dewi musik dan kebijaksanaan. Akhiran 堂 (dō) dipakai untuk bangunan ibadah atau balai besar.", "島[しま]|pulau; 音楽[おんがく]|musik; お参[まい]り|berdoa ke kuil", "弁天堂[べんてんどう]は池[いけ]の真[ま]ん中[なか]にあります。|Balai Benten ada tepat di tengah kolam."],
    ["Perahu angsa", "スワンボート", [[54.5, 40.7, 5.6, 8.4], [61.5, 50.7, 5.6, 8.4], [51.5, 56.8, 5.6, 8.4]], "Perahu berbentuk angsa yang dikayuh pakai kaki, seperti sepeda. Swan ditulis スワン, sedangkan angsa dalam bahasa Jepang asli adalah 白鳥 (hakuchō).", "白鳥[はくちょう]|angsa; こぐ|mengayuh; 二人[ふたり]|berdua", "二人[ふたり]でスワンボートに乗[の]りました。|Kami berdua naik perahu angsa."],
    ["Sewa perahu", "貸[か]しボート", [[65.3, 61, 10.4, 11.4]], "貸し (kashi) berasal dari 貸す, meminjamkan. Kalau kamu yang meminjam, katanya 借りる (kariru). Dua kata ini sering tertukar.", "貸[か]す|meminjamkan; 借[か]りる|meminjam; 一時間[いちじかん]|satu jam", "ボートを借[か]りたいんですが。|Saya ingin menyewa perahu."],
    TERATAI([[21, 51.6, 24, 22]]),
    ["Kolam Shinobazu", "不忍池[しのばずのいけ]", [[57, 29.5, 8, 5], [36, 46, 52, 32]], "Kolam besar di Taman Ueno. Musim panas penuh teratai, musim dingin didatangi burung air yang bermigrasi.", "池[いけ]|kolam; 水[みず]|air; 鳥[とり]|burung; 広[ひろ]い|luas", "池[いけ]のまわりを散歩[さんぽ]します。|Saya jalan-jalan keliling kolam."],
    JEMBATAN([[38, 60, 5, 20]]), TORII([[38, 72.3, 7.8, 4.6]]),
    ["Patung perunggu", "銅像[どうぞう]", [[92, 43.3, 5.8, 15.4]], "Di Taman Ueno yang asli ada patung Saigō Takamori, samurai dari Kagoshima, bersama anjingnya. Tempat ini terkenal sebagai titik janjian.", "犬[いぬ]|anjing; 有名[ゆうめい]|terkenal; 待[ま]ち合[あ]わせ|janjian bertemu", "銅像[どうぞう]の前[まえ]で会[あ]いましょう。|Ayo ketemu di depan patung."],
    ["Museum", "博物館[はくぶつかん]", [[62, 5.8, 11.6, 11.6]], "Museum benda sejarah atau alam. Tokyo National Museum di Ueno adalah museum tertua di Jepang. Museum seni punya kata sendiri: 美術館 (bijutsukan).", "美術館[びじゅつかん]|museum seni; 歴史[れきし]|sejarah; 入場券[にゅうじょうけん]|tiket masuk", "博物館[はくぶつかん]は何時[なんじ]まで開[あ]いていますか。|Museumnya buka sampai jam berapa?"],
    ["Stasiun Ueno", "上野駅[うえのえき]", [[80, 5.8, 13.2, 11.6]], "Stasiun besar tempat berangkat ke arah utara Jepang. Pintu tiketnya disebut 改札 (kaisatsu). Kalau janjian, sebut nama pintu keluarnya juga.", "駅[えき]|stasiun; 改札[かいさつ]|pintu tiket; 電車[でんしゃ]|kereta; 切符[きっぷ]|tiket", "上野駅[うえのえき]で電車[でんしゃ]を降[お]ります。|Saya turun dari kereta di Stasiun Ueno."],
    ["Hotel", "ホテル", [[10, 5.8, 13.2, 11.6]], "Penginapan gaya Barat. Yang bergaya Jepang dengan tatami dan futon namanya 旅館 (ryokan).", "旅館[りょかん]|penginapan gaya Jepang; 部屋[へや]|kamar; 予約[よやく]|reservasi; 泊[と]まる|menginap", "ホテルを予約[よやく]しました。|Saya sudah memesan hotel."],
    KEDAI_KOPI([[27, 5.8, 11.6, 11.6]]), HALTE([[18.6, 85, 15, 12.3]]),
    ["Kios kaki lima", "屋台[やたい]", [[66, 85.4, 5.4, 9.6], [78, 85.4, 5.4, 9.6]], "Kios kecil beratap kain, ramai saat festival dan musim sakura. Biasanya makan sambil berdiri di dekat kiosnya.", "祭[まつ]り|festival; 食[た]べ物[もの]|makanan; おいしい|enak", "屋台[やたい]でたこ焼[や]きを買[か]いました。|Saya membeli takoyaki di kios."],
    ["Bendera dango", "だんご", [[72.5, 84.5, 1.6, 7.6]], "Dango adalah bola tepung beras yang ditusuk. Pepatah 花より団子 (hana yori dango) artinya lebih suka dango daripada bunga: orang yang memilih makanan daripada pemandangan.", "団子[だんご]|dango (kanji); 甘[あま]い|manis; 一本[いっぽん]|satu tusuk", "だんごを三本[さんぼん]ください。|Minta tiga tusuk dango."],
    ["Bendera teh", "お茶[ちゃ]", [[60.5, 84.5, 1.6, 7.6]], "Kalau orang Jepang bilang ocha, biasanya maksudnya teh hijau tanpa gula. Bendera panjang seperti ini namanya のぼり (nobori).", "緑茶[りょくちゃ]|teh hijau; 熱[あつ]い|panas; 冷[つめ]たい|dingin", "冷[つめ]たいお茶[ちゃ]をください。|Minta teh dingin."],
    SAKURA([[90, 66.2, 8, 15.5], [4, 25, 7.5, 15.6], [4, 63, 7.7, 16], [17, 67.2, 7, 15], [8, 82.4, 7, 12.5], [55, 69, 7.2, 13.3], [50, 84, 6.8, 13.6], [75, 68, 7.6, 13], [97, 60, 6, 13], [74, 49, 6.5, 13.3], [72, 27.5, 6.6, 12.6], [88, 26.3, 7.7, 15], [92.2, 14, 8.8, 15.6], [97, 31, 5.6, 13.6], [93, 84, 6.4, 13.4], [45, 7.7, 7, 14]]),
    MATSU([[29.7, 33.6, 4.8, 8.2], [47, 34.8, 4.8, 7.6]]), LENTERA([[30.5, 79.8, 2, 5.8], [45.5, 79.8, 2, 5.8]]),
    LAMPU([[78, 57, 1.6, 10.3], [22, 16, 1.6, 10.3], [50, 16, 1.6, 10.3], [78.5, 40, 1.6, 10.3], [70, 73, 1.6, 10.3], [85, 74, 1.6, 10.3], [33, 81, 1.6, 10.3], [12, 77, 1.6, 6]]),
    BANGKU([[64, 76.7, 2.8, 2.4], [24, 76.2, 2.8, 2.4]]), PAPAN([[27, 88, 2.4, 4.8]], "Yang ini bertuliskan 上野 (Ueno)."),
  ],

  sudou: [
    ["Air terjun", "滝[たき]", [[27, 36.5, 4.4, 11]], "Air yang jatuh dari tebing. Sudou Kouen yang asli di Sendagi juga punya air terjun kecil di tengah kota.", "水[みず]|air; 落[お]ちる|jatuh; 音[おと]|suara; 涼[すず]しい|sejuk", "滝[たき]の近[ちか]くは涼[すず]しいです。|Di dekat air terjun terasa sejuk."],
    ["Dinding batu", "石垣[いしがき]", [[42, 33.5, 12, 7], [66, 32.5, 20, 7]], "Dinding dari susunan batu untuk menahan tanah. Benteng istana Jepang juga berdiri di atas ishigaki.", "石[いし]|batu; 城[しろ]|istana, kastel; 高[たか]い|tinggi", "石垣[いしがき]に登[のぼ]らないでください。|Jangan memanjat dinding batu."],
    ["Ayunan", "ブランコ", [[45, 15.8, 8.6, 10]], "Selalu ditulis katakana. Kata kerjanya khusus: ブランコをこぐ, sama dengan mengayuh sepeda.", "こぐ|mengayuh, mengayun; 遊[あそ]ぶ|bermain; 子供[こども]|anak-anak", "子供[こども]がブランコで遊[あそ]んでいます。|Anak-anak sedang bermain ayunan."],
    ["Perosotan", "すべり台[だい]", [[60.8, 15.2, 7.6, 10]], "Dari すべる (meluncur, terpeleset) dan 台 (alas, panggung). Kata すべる juga dipakai untuk lantai licin dan gagal ujian.", "すべる|meluncur, terpeleset; 危[あぶ]ない|berbahaya; 順番[じゅんばん]|giliran", "すべり台[だい]は順番[じゅんばん]に使[つか]いましょう。|Ayo pakai perosotan bergiliran."],
    ["Kuil Benten", "弁財天[べんざいてん]", [[55, 45, 10.6, 18.6]], "Benzaiten adalah satu dari Tujuh Dewa Keberuntungan. Karena ia dewi air, kuilnya sering dibangun di pulau atau di tepi kolam.", "神社[じんじゃ]|kuil Shinto; 島[しま]|pulau; 幸[しあわ]せ|bahagia", "弁財天[べんざいてん]にお参[まい]りします。|Saya berdoa di kuil Benzaiten."],
    ["Kotak persembahan", "賽銭箱[さいせんばこ]", [[55, 52.6, 2.2, 2.6], [93.5, 20.7, 2.2, 2.6]], "Tempat memasukkan koin sebelum berdoa. Banyak orang memakai koin 5 yen karena 五円 (go-en) bunyinya sama dengan ご縁, jodoh atau pertemuan baik.", "五円玉[ごえんだま]|koin 5 yen; 入[い]れる|memasukkan; 願[ねが]い|harapan", "賽銭箱[さいせんばこ]に五円玉[ごえんだま]を入[い]れます。|Saya memasukkan koin 5 yen ke kotak persembahan."],
    ["Gubuk kuil", "お堂[どう]", [[93.5, 13.5, 12.4, 19.8]], "Bangunan kecil tempat patung Buddha atau dewa disimpan. Lepas topi dan jangan berisik di depannya.", "仏様[ほとけさま]|Buddha; 静[しず]か|tenang; 屋根[やね]|atap", "お堂[どう]の前[まえ]では静[しず]かにしてください。|Tolong tenang di depan gubuk kuil."],
    ["Ikan koi", "鯉[こい]", [[40.5, 66.8, 4.2, 6.6], [30.9, 70.3, 2, 2.4]], "Ikan mas yang bisa hidup puluhan tahun. Koi 恋 (cinta) bunyinya sama, tapi kanjinya beda. Yang berwarna-warni disebut 錦鯉 (nishikigoi).", "魚[さかな]|ikan; 泳[およ]ぐ|berenang; 赤[あか]|merah; 白[しろ]|putih", "池[いけ]で鯉[こい]が泳[およ]いでいます。|Ikan koi berenang di kolam."],
    TERATAI([[43.7, 62, 5.8, 5.6], [27.6, 71, 4.2, 6.6], [36, 58.8, 2.6, 3], [45.5, 68, 3.2, 5], [42.8, 73.8, 2.6, 3], [35, 67, 2.6, 5], [31.8, 57, 2.6, 3]]),
    ["Kolam", "池[いけ]", [[68, 62, 6, 6], [47, 62, 46, 28]], "Ike adalah kolam atau danau kecil. Danau besar disebut 湖 (mizuumi), dan kolam renang disebut プール (pūru).", "湖[みずうみ]|danau; 深[ふか]い|dalam; 浅[あさ]い|dangkal", "池[いけ]に入[はい]らないでください。|Jangan masuk ke kolam."],
    JEMBATAN([[55, 68, 5, 20]]), TORII([[55, 80.8, 8, 4.6]]),
    ["Tangga", "階段[かいだん]", [[83, 39, 8, 12]], "Naik tangga 階段を上る (noboru), turun 階段を下りる (oriru). Kalau ada tulisan 足元注意, artinya perhatikan langkahmu.", "上[のぼ]る|naik; 下[お]りる|turun; 足元[あしもと]|langkah, area kaki", "階段[かいだん]を下[お]りてください。|Silakan turun tangga.", 1],
    ["Tanjakan", "坂[さか]", [[9.6, 44, 7.4, 24]], "Sendagi penuh tanjakan yang punya nama, misalnya 団子坂 (Dangozaka). Jalan yang sama disebut 上り坂 saat naik dan 下り坂 saat turun.", "上[のぼ]り坂[ざか]|tanjakan; 下[くだ]り坂[ざか]|turunan; 急[きゅう]|curam", "この坂[さか]は急[きゅう]ですね。|Tanjakan ini curam, ya.", 1],
    ["Peneduh wisteria", "藤棚[ふじだな]", [[94, 54, 12, 17]], "Rangka kayu tempat wisteria merambat, bunganya menggantung ungu sekitar akhir April sampai Mei. 棚 (tana) artinya rak.", "藤[ふじ]|wisteria; 紫[むらさき]|ungu; 棚[たな]|rak", "藤棚[ふじだな]の下[した]で休[やす]みます。|Saya beristirahat di bawah wisteria."],
    ["Pagar kayu", "柵[さく]", [[36, 81, 24, 5], [70, 78.5, 12, 7]], "Pagar rendah supaya orang tidak jatuh atau masuk. Pagar batas rumah disebut 塀 (hei) atau フェンス.", "木[き]|kayu, pohon; 中[なか]|dalam; 危険[きけん]|bahaya", "柵[さく]の中[なか]に入[はい]らないでください。|Jangan masuk ke dalam pagar."],
    ["Batu besar", "岩[いわ]", [[36.3, 45.3, 3.2, 4], [17.4, 54.5, 3.4, 3.6], [15, 61.3, 2.6, 4], [62, 42.7, 2.6, 4], [75.6, 77.7, 3.2, 3.6]], "Iwa adalah batu besar yang tidak bisa diangkat. Batu yang bisa digenggam disebut 石 (ishi), kerikil 砂利 (jari).", "石[いし]|batu; 砂利[じゃり]|kerikil; 重[おも]い|berat; 硬[かた]い|keras", "大[おお]きい岩[いわ]があります。|Ada batu besar."],
    PAYUNG([[95, 75.5, 5.2, 9.8]]), PAPAN([[66.5, 87.7, 2.9, 5.8]], "Yang ini bertuliskan 公園 (kouen), taman."),
    ["Pohon", "木[き]", [[25, 5, 7.4, 12], [4, 5, 8, 16], [38, 93, 8, 11]], "Satu pohon 木, dua pohon jadi 林 (hayashi, hutan kecil), tiga pohon jadi 森 (mori, hutan). Kanjinya memang gambar pohon.", "林[はやし]|hutan kecil; 森[もり]|hutan; 緑[みどり]|hijau", "公園[こうえん]に木[き]がたくさんあります。|Di taman ada banyak pohon."],
    SAKURA([[18.9, 42, 7, 11.5], [19.8, 92, 8.6, 16], [3, 59.7, 7, 14], [3, 21.2, 6.8, 13], [14, 4.5, 8, 10], [70, 22.6, 6.7, 12.8], [77, 22, 6.3, 11.5], [77, 5.5, 8.7, 12.5], [96.7, 40, 7, 13], [78.3, 95, 8, 10], [95.5, 94, 9, 12]]),
    MATSU([[66.8, 41, 6, 9.8], [5, 77.2, 6.8, 10.6]]), LENTERA([[61.5, 88.7, 2, 6], [48.5, 88.7, 2, 6], [87.8, 23.4, 1.8, 5.6], [99, 23.4, 1.8, 5.6]]),
    AZALEA([[27, 88, 3.6, 3.6], [16, 27.1, 3.6, 3.6], [40, 26.9, 3.6, 3.6], [47, 26.9, 3.6, 3.6], [55, 27.4, 3.6, 3.6], [64, 27, 3.6, 3.6], [46, 41, 3.6, 3.6], [3.2, 39, 3.8, 3.6], [6, 94, 3.6, 3.6], [82, 79, 3.6, 3.6], [93, 87, 3.6, 3.6], [66, 97, 3.6, 3.6]]),
    LAMPU([[92, 67, 1.6, 10.3], [20, 18, 1.6, 10.3], [40, 9, 1.6, 10.3], [58, 7.5, 1.6, 9], [92, 42, 1.6, 9], [15, 85, 1.6, 10.3], [42, 89, 1.6, 9], [72, 90, 1.6, 10.3]]),
    BANGKU([[31, 95.2, 2.8, 2.4], [71, 95.9, 2.8, 2.4], [36, 12.9, 2.8, 2.4], [69, 13.2, 2.8, 2.4]]),
  ],

  /* Tokyo Tower: posisi diukur dari render tools/dunia-kyoto/tokyotower.py (sesi "Tokyo Tower dan Bandara Haneda") */
  tokyotower: [
    ["Tokyo Tower", "東京[とうきょう]タワー", [[50, 46, 14, 26]], "Menara setinggi 333 meter yang dibuka tahun 1958 untuk memancarkan siaran TV. Warnanya oranye dan putih supaya mudah terlihat dari pesawat.", "高[たか]い|tinggi; 塔[とう]|menara; 建[た]てる|membangun; 夜景[やけい]|pemandangan malam", "東京[とうきょう]タワーは三百三十三[さんびゃくさんじゅうさん]メートルです。|Tinggi Tokyo Tower 333 meter."],
    ["Dek pandang", "展望台[てんぼうだい]", [[50, 31.3, 8.2, 12]], "Lantai untuk melihat pemandangan kota. Dek utamanya ada di ketinggian 150 meter, dan saat cuaca cerah Gunung Fuji bisa kelihatan.", "景色[けしき]|pemandangan; 見[み]える|terlihat; 晴[は]れ|cerah; 富士山[ふじさん]|Gunung Fuji", "展望台[てんぼうだい]から富士山[ふじさん]が見[み]えます。|Dari dek pandang terlihat Gunung Fuji."],
    ["Dek atas", "トップデッキ", [[50, 13.9, 4.6, 6]], "Dek kedua yang lebih kecil di ketinggian 250 meter. Naiknya pakai lift, dalam bahasa Jepang エレベーター.", "エレベーター|lift; 上[うえ]|atas; 怖[こわ]い|menakutkan", "エレベーターで上[うえ]まで行[い]きます。|Saya naik lift sampai atas."],
    ["Antena", "アンテナ", [[50, 5, 2.2, 9.6]], "Bagian paling ujung untuk memancarkan gelombang radio. Siaran TV Tokyo sekarang kebanyakan dipancarkan dari Tokyo Skytree yang lebih tinggi.", "電波[でんぱ]|gelombang radio; テレビ|televisi; ラジオ|radio", "屋根[やね]の上[うえ]にアンテナがあります。|Di atas atap ada antena."],
    ["Pintu masuk", "入口[いりぐち]", [[50, 60.5, 8, 5.6]], "Kebalikannya 出口 (deguchi), pintu keluar. Dua kanji ini wajib hafal karena ada di semua stasiun dan gedung.", "出口[でぐち]|pintu keluar; 入[はい]る|masuk; 切符売[きっぷう]り場[ば]|loket tiket", "入口[いりぐち]はどちらですか。|Pintu masuknya di sebelah mana?"],
    ["Huruf TOKYO", "文字[もじ]", [[50, 76.4, 12.6, 6]], "Moji artinya huruf atau tulisan. Bahasa Jepang memakai tiga jenis: ひらがな, カタカナ, dan 漢字. Huruf Latin disebut ローマ字.", "漢字[かんじ]|kanji; ローマ字[じ]|huruf Latin; 写真[しゃしん]|foto", "この文字[もじ]の前[まえ]で写真[しゃしん]を撮[と]りましょう。|Ayo foto di depan huruf ini."],
    ["Bendera ikan koi", "鯉[こい]のぼり", [[31.2, 74.6, 13, 7.4], [68.7, 74.6, 13, 7.4]], "Dipasang menjelang Hari Anak, 5 Mei, supaya anak tumbuh kuat seperti koi yang berenang melawan arus.", "子供[こども]の日[ひ]|Hari Anak; 風[かぜ]|angin; 空[そら]|langit; 強[つよ]い|kuat", "鯉[こい]のぼりが風[かぜ]に泳[およ]いでいます。|Bendera koi berkibar ditiup angin."],
    ["Teropong", "望遠鏡[ぼうえんきょう]", [[36.4, 72.3, 1.8, 6], [63.6, 72.3, 1.8, 6]], "Dari kanji 望 (memandang), 遠 (jauh), dan 鏡 (cermin, lensa). Yang di tempat wisata biasanya pakai koin 100 yen.", "遠[とお]い|jauh; 近[ちか]い|dekat; 百円玉[ひゃくえんだま]|koin 100 yen", "望遠鏡[ぼうえんきょう]で遠[とお]くを見[み]ます。|Saya melihat jauh dengan teropong."],
    ["Kuil Zojoji", "増上寺[ぞうじょうじ]", [[16.7, 43, 21.6, 21]], "Kuil Buddha keluarga Tokugawa, para shogun zaman Edo. Akhiran 寺 dibaca ji atau tera dan selalu berarti kuil Buddha; kuil Shinto memakai 神社.", "お寺[てら]|kuil Buddha; 将軍[しょうぐん]|shogun; 江戸時代[えどじだい]|zaman Edo", "増上寺[ぞうじょうじ]は東京[とうきょう]タワーの隣[となり]です。|Zojoji ada di sebelah Tokyo Tower."],
    ["Gerbang Sangedatsu", "三解脱門[さんげだつもん]", [[16.5, 64.5, 15.2, 17]], "Gerbang utama Zojoji dari tahun 1622, salah satu bangunan tertua di Tokyo. Lewat di bawahnya dipercaya melepaskan tiga racun hati: serakah, marah, dan bodoh.", "門[もん]|gerbang; 三[みっ]つ|tiga buah; 通[とお]る|lewat", "門[もん]を通[とお]って、お寺[てら]に入[はい]ります。|Saya lewat gerbang lalu masuk ke kuil."],
    ["Tembok", "塀[へい]", [[6.6, 71.3, 7, 5.6], [26.9, 71.3, 7, 5.6]], "Tembok luar yang mengelilingi rumah atau kuil. Dinding di dalam ruangan namanya 壁 (kabe).", "壁[かべ]|dinding; 低[ひく]い|rendah; 白[しろ]い|putih", "塀[へい]の上[うえ]に猫[ねこ]がいます。|Ada kucing di atas tembok."],
    KEDAI_KOPI([[76.4, 45.3, 14.2, 23.4]]),
    ["Toko oleh-oleh", "お土産屋[みやげや]", [[92, 45.3, 13.4, 23.4]], "Omiyage adalah oleh-oleh. Di Jepang, sepulang liburan orang membawa camilan bungkusan kecil untuk teman kantor.", "お土産[みやげ]|oleh-oleh; 買[か]う|membeli; 会社[かいしゃ]|kantor", "友達[ともだち]にお土産[みやげ]を買[か]います。|Saya membeli oleh-oleh untuk teman."],
    ["Kios krep", "クレープ", [[73.2, 67.9, 7.4, 12.4], [79.8, 69, 1.6, 8]], "Krep ala Jepang digulung seperti contong, isinya krim, buah, atau es krim, dan dimakan sambil jalan.", "いちご|stroberi; クリーム|krim; 甘[あま]い|manis", "いちごのクレープを一[ひと]つください。|Minta satu krep stroberi."],
    ["Kios taiyaki", "たい焼[や]き", [[85.2, 67.9, 7.4, 12.4], [92.1, 69, 1.7, 8]], "Kue berbentuk ikan tai dengan isi kacang merah. Isinya bukan ikan! Ada juga isi krim custard.", "あんこ|pasta kacang merah; 焼[や]く|memanggang; 温[あたた]かい|hangat", "たい焼[や]きは温[あたた]かいうちに食[た]べてください。|Makan taiyakinya selagi hangat."],
    ["Mesin minuman", "自動販売機[じどうはんばいき]", [[97.9, 58.2, 2.9, 7.6]], "Sehari-hari disingkat 自販機 (jihanki). Label biru つめたい berarti dingin, label merah あたたかい berarti hangat.", "自販機[じはんき]|mesin jual (singkatan); 飲[の]み物[もの]|minuman; 冷[つめ]たい|dingin", "自動販売機[じどうはんばいき]で水[みず]を買[か]います。|Saya membeli air di mesin minuman."],
    ["Sepeda", "自転車[じてんしゃ]", [[32.5, 89.3, 7.4, 5.2]], "Di Jepang sepeda harus didaftarkan dan diparkir di tempatnya. Parkir sembarangan bisa diangkut petugas.", "乗[の]る|naik; 駐輪場[ちゅうりんじょう]|parkiran sepeda; 鍵[かぎ]|kunci", "毎日[まいにち]自転車[じてんしゃ]で通[かよ]っています。|Setiap hari saya pergi naik sepeda."],
    HALTE([[18.3, 86.2, 14.6, 11.6]]),
    ["Mobil", "車[くるま]", [[70, 92.4, 8.4, 9.8], [30, 22.3, 4, 4.4], [92.5, 22.3, 3.7, 4.8]], "Di Jepang mobil berjalan di kiri, sama seperti di Indonesia. Kanji 車 juga dibaca sha, misalnya 電車 (densha, kereta).", "運転[うんてん]|menyetir; 道[みち]|jalan; 止[と]まる|berhenti", "車[くるま]に気[き]をつけてください。|Hati-hati dengan mobil."],
    ["Zebra cross", "横断歩道[おうだんほどう]", [[50, 96.5, 8, 6]], "Tempat menyeberang bergaris putih. Tunggu lampu hijau, yang dalam bahasa Jepang disebut 青信号 (ao shingō), sinyal biru.", "信号[しんごう]|lampu lalu lintas; 渡[わた]る|menyeberang; 青[あお]|biru, hijau", "横断歩道[おうだんほどう]を渡[わた]りましょう。|Ayo menyeberang di zebra cross.", 1],
    ["Gedung", "ビル", [[18, 14, 6.2, 10], [2.9, 13.4, 6.2, 11], [10.2, 12.2, 6.2, 13], [25.3, 12.5, 6, 13], [33, 13.5, 6, 11], [67, 13, 6, 12], [74.6, 12.1, 6, 13], [82.5, 13.8, 6.2, 10], [90.1, 12.3, 6, 13], [97.4, 13.4, 5, 11]], "Singkatan dari building. Awas, ビル (biru) itu gedung, tapi ビール (bīru) dengan vokal panjang itu bir.", "階[かい]|lantai; 事務所[じむしょ]|kantor; 窓[まど]|jendela", "会社[かいしゃ]はあのビルの五階[ごかい]です。|Kantornya di lantai lima gedung itu."],
    PAYUNG([[69, 61.5, 5.2, 9.6], [94.9, 64, 5.2, 10]]), PAPAN([[41, 88, 2.3, 4.6]], "Di Tokyo Tower, papan seperti ini biasanya memuat info pameran."),
    SAKURA([[56, 84.2, 7.4, 13.6], [3, 26.5, 6, 14], [23.6, 26, 6.8, 13.5], [30.7, 43, 6.8, 13], [31.7, 55.7, 6.4, 13.5], [2.9, 53, 6.6, 15], [3.2, 81, 6.8, 14.5], [68.7, 30, 7.2, 13.5], [66.8, 43.6, 5.2, 13.5], [85.4, 28, 7.2, 14.4], [80.6, 83.5, 8.2, 15], [96.3, 83.4, 6.8, 14.5]]),
    MATSU([[27, 61, 5.6, 10.6], [7.3, 61, 6.6, 10.6]]),
    LAMPU([[35, 62.5, 1.5, 11.6], [65.2, 62.5, 1.5, 11.6], [40, 80, 1.5, 11.6], [60, 80, 1.5, 11.6], [21, 74, 1.5, 11.6], [9.4, 84.5, 1.5, 11.6], [90.5, 80, 1.5, 11.6], [73.5, 84, 1.5, 11]]),
    BANGKU([[42.5, 83.6, 3, 2.6]]), AZALEA([[44.5, 89.5, 3.8, 3.6], [40, 70, 3.6, 3.4], [60, 70, 3.6, 3.4], [8, 83, 3.2, 3.4], [88, 89.5, 3.8, 3.6]]),
  ],
};

const KE = {
  tokyotower: { "東京タワー": "Tokyo Tower 東京タワー", "増上寺": "Kuil Zojoji 増上寺", "喫茶店": "Kafe 喫茶店", "お土産屋": "Toko oleh-oleh お土産", "クレープ": "Kios krep クレープ", "鯉のぼり": "Koinobori こいのぼり", "バス停": "Halte bus" },
  ueno: { "弁天堂": "Balai Benten 弁天堂", "貸しボート": "Sewa perahu 貸ボート", "蓮": "Teratai 蓮", "銅像": "Patung samurai 銅像", "バス停": "Halte bus" },
  sudou: { "弁財天": "Kuil Benten 弁財天", "階段": "Tangga 階段", "滝": "Atas air terjun 滝", "お堂": "Gubuk kuil お堂", "坂": "Tanjakan 坂道", "池": "Tepi kolam 池" },
};
const FURI = /([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu;
const polos = (s) => s.replace(FURI, "$1"), bacaan = (s) => s.replace(FURI, "$2");

/* romaji kata (bukan kalimat: は/へ sebagai partikel dibaca lain) dengan vokal panjang bergaris: とうきょう -> tōkyō */
const ROM = { し: "shi", じ: "ji", ち: "chi", ぢ: "ji", つ: "tsu", づ: "zu", ふ: "fu", や: "ya", ゆ: "yu", よ: "yo", わ: "wa", を: "o", ん: "n" };
["あいうえお", "kかきくけこ", "gがぎぐげご", "sさしすせそ", "zざじずぜぞ", "tたちつてと", "dだぢづでど", "nなにぬねの", "hはひふへほ", "bばびぶべぼ", "pぱぴぷぺぽ", "mまみむめも", "rらりるれろ"]
  .forEach(b => { const k = /[a-z]/.test(b[0]) ? b[0] : ""; [...b.slice(k.length)].forEach((h, i) => { ROM[h] ??= k + "aiueo"[i]; }); });
const KECIL = { ゃ: "ya", ゅ: "yu", ょ: "yo", ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" };
export function romaji(jp) {
  let r = "", dobel = false;
  for (const c0 of bacaan(jp)) {
    const c = c0 >= "ァ" && c0 <= "ヶ" ? String.fromCharCode(c0.charCodeAt(0) - 96) : c0;
    if (c === "っ") { dobel = true; continue; }
    if (c === "ー") { r += r.at(-1); continue; }
    const k = KECIL[c];
    if (k) { r = k[0] !== "y" ? r.replace(/[aiueo]$/, "") + k : /(sh|ch|j)i$/.test(r) ? r.slice(0, -1) + k[1] : r.slice(0, -1) + k; continue; }
    const s = ROM[c] ?? c; r += (dobel ? (s.startsWith("ch") ? "t" : s[0]) : "") + s; dobel = false;
  }
  return r.replace(/o[ou]/g, "ō").replace(/uu/g, "ū").replace(/aa/g, "ā").replace(/ee/g, "ē").replace(/ii/g, "ī");
}


/** bentuk yang dipakai mesin (lihat js/dunia-kata.js) */
export const TAMAN = Object.fromEntries(Object.entries(BENDA).map(([id, a]) => [id, a.map(([arti, jp, kotak, apa, kata, contoh, lantai]) => {
  const [kal, artiKal] = contoh.split("|");
  return { k: kotak.map(([x, y, w, h]) => { const l = Math.max(0, x - w / 2), t = Math.max(0, y - h / 2); return [l, t, Math.min(100, x + w / 2) - l, Math.min(100, y + h / 2) - t]; }),
    jp, baca: romaji(jp), arti, apa, kata: kata.split(/\s*;\s*/).map(b => b.split("|")), contoh: [kal, "", artiKal], lantai, ke: KE[id]?.[polos(jp)] };
})]));
