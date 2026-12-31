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
const SAKURA = (k) => ["Pohon sakura", "桜[さくら]", k, "Bunganya mekar cuma sekitar satu sampai dua minggu. Di Tokyo biasanya akhir Maret sampai awal April, dan orang-orang piknik di bawahnya. Acara itu namanya hanami.", "花見[はなみ]|piknik melihat sakura; 咲[さ]く|mekar; きれい|indah; 春[はる]|musim semi", "桜[さくら]がきれいに咲[さ]いています。|Sakuranya mekar dengan indah."];
const MATSU = (k) => ["Pohon pinus", "松[まつ]", k, "Daunnya hijau sepanjang tahun, jadi pinus dianggap lambang umur panjang. Di taman Jepang, cabangnya dibentuk pelan-pelan oleh tukang kebun.", "葉[は]|daun; 木[き]|pohon; 庭[にわ]|taman, halaman", "庭[にわ]に松[まつ]の木[き]があります。|Di halaman ada pohon pinus."];
const LAMPU = (k) => ["Lampu jalan", "街灯[がいとう]", k, "Lampu di pinggir jalan yang menyala saat gelap. Coba buka peta ini di atas jam 6 sore: lampunya menyala.", "明[あか]るい|terang; 暗[くら]い|gelap; 夜[よる]|malam", "街灯[がいとう]は明[あか]るいです。|Lampu jalannya terang."];
const BANGKU = (k) => ["Bangku taman", "ベンチ", k, "Kata serapan dari bahasa Inggris bench. Bangku yang dilapisi kain merah biasa ada di depan kedai teh.", "座[すわ]る|duduk; 休[やす]む|istirahat; 疲[つか]れる|lelah", "ベンチに座[すわ]って休[やす]みましょう。|Ayo duduk istirahat di bangku."];
const LENTERA = (k) => ["Lentera batu", "石灯籠[いしどうろう]", k, "Lentera dari batu di kuil dan taman. Dulu di dalamnya dinyalakan api sebagai persembahan dan penerang jalan.", "石[いし]|batu; 火[ひ]|api; 古[ふる]い|tua, lama", "石灯籠[いしどうろう]の前[まえ]で写真[しゃしん]を撮[と]ります。|Saya berfoto di depan lentera batu."];
const TORII = (k) => ["Gerbang torii", "鳥居[とりい]", k, "Gerbang yang menandai batas dunia sehari-hari dan tempat suci. Orang biasanya membungkuk sedikit sebelum lewat, lalu berjalan agak di pinggir karena bagian tengah dianggap jalan dewa.", "神社[じんじゃ]|kuil Shinto; 大[おお]きい|besar; 赤[あか]い|merah", "赤[あか]い鳥居[とりい]があります。|Ada torii merah."];
const JEMBATAN = (k) => ["Jembatan", "橋[はし]", k, "Hati-hati, hashi punya tiga arti: 橋 (jembatan), 箸 (sumpit), dan 端 (tepi). Bedanya di nada bicara dan kanjinya.", "渡[わた]る|menyeberang; 川[かわ]|sungai; 池[いけ]|kolam", "橋[はし]を渡[わた]ってください。|Silakan menyeberangi jembatan.", 1];
const HALTE = (k) => ["Halte bus", "バス停[てい]", k, "Tulisan のりば di papannya berarti tempat naik. Jadwalnya ditempel di tiang, dan bus di Jepang biasanya datang hampir tepat waktu.", "乗[の]る|naik; 降[お]りる|turun; 時間[じかん]|waktu; 次[つぎ]|berikutnya", "次[つぎ]のバスは何時[なんじ]に来[き]ますか。|Bus berikutnya datang jam berapa?"];
const PAPAN = (k, isi) => ["Papan nama", "看板[かんばん]", k, "Papan yang ditaruh di depan toko atau taman supaya orang tahu itu tempat apa. " + isi, "字[じ]|huruf, tulisan; 読[よ]む|membaca; 店[みせ]|toko", "看板[かんばん]を見[み]てください。|Lihat papannya."];
const PAYUNG = (k) => ["Payung merah besar", "野点傘[のだてがさ]", k, "Payung besar untuk minum teh di luar ruangan. Payung biasa cukup disebut 傘 (kasa).", "傘[かさ]|payung; お茶[ちゃ]|teh; 赤[あか]い|merah", "傘[かさ]の下[した]でお茶[ちゃ]を飲[の]みます。|Saya minum teh di bawah payung."];
const AZALEA = (k) => ["Semak azalea", "つつじ", k, "Semak yang berbunga merah muda sekitar April sampai Mei, sesudah sakura gugur. Banyak dipakai sebagai pagar tanaman di pinggir jalan.", "花[はな]|bunga; 色[いろ]|warna; 五月[ごがつ]|bulan Mei", "つつじの花[はな]が咲[さ]きました。|Bunga azalea sudah mekar."];
const KEDAI_KOPI = (k) => ["Kedai kopi", "喫茶店[きっさてん]", k, "Kedai kopi gaya lama yang tenang. Di papannya sering cuma ditulis 喫茶. Yang modern lebih sering disebut カフェ (kafe).", "コーヒー|kopi; 紅茶[こうちゃ]|teh hitam; 飲[の]む|minum", "喫茶店[きっさてん]でコーヒーを飲[の]みます。|Saya minum kopi di kedai kopi."];
const TERATAI = (k) => ["Teratai", "蓮[はす]", k, "Tumbuh dari lumpur tapi bunganya bersih, jadi teratai lekat dengan agama Buddha. Akarnya dimakan juga: namanya れんこん (renkon).", "葉[は]|daun; 花[はな]|bunga; 夏[なつ]|musim panas", "夏[なつ]に蓮[はす]の花[はな]が咲[さ]きます。|Bunga teratai mekar di musim panas."];

const BENDA = {
  ueno: [
    ["Balai Benten", "弁天堂[べんてんどう]", [[33, 33, 14, 25]], "Balai bersegi delapan di tengah Kolam Shinobazu, tempat memuja Benten, dewi musik dan kebijaksanaan. Akhiran 堂 (dō) dipakai untuk bangunan ibadah atau balai besar.", "島[しま]|pulau; 音楽[おんがく]|musik; お寺[てら]|kuil Buddha", "弁天堂[べんてんどう]はきれいです。|Balai Benten indah."],
    ["Perahu angsa", "スワンボート", [[5, 33, 5, 7], [13, 36, 5, 7], [6, 46, 5, 7], [16, 55, 5, 7], [8, 66, 5, 7]], "Perahu berbentuk angsa yang dikayuh pakai kaki, seperti sepeda. Swan ditulis スワン, sedangkan angsa dalam bahasa Jepang asli adalah 白鳥 (hakuchō).", "鳥[とり]|burung; 乗[の]る|naik; 二人[ふたり]|berdua", "二人[ふたり]でスワンボートに乗[の]りました。|Kami berdua naik perahu angsa."],
    ["Sewa perahu", "貸[か]しボート", [[24, 40.5, 6, 13]], "貸し (kashi) berasal dari 貸す, meminjamkan. Kalau kamu yang meminjam, katanya 借りる (kariru). Dua kata ini sering tertukar.", "貸[か]す|meminjamkan; 借[か]りる|meminjam; 一時間[いちじかん]|satu jam", "ボートに乗[の]りたいです。|Saya ingin naik perahu."],
    TERATAI([[38, 60, 26, 37]]),
    ["Kolam Shinobazu", "不忍池[しのばずのいけ]", [[20, 8, 32, 20]], "Kolam besar di Taman Ueno. Musim panas penuh teratai, musim dingin didatangi burung air yang bermigrasi.", "池[いけ]|kolam; 水[みず]|air; 鳥[とり]|burung; 広[ひろ]い|luas", "池[いけ]のまわりを散歩[さんぽ]します。|Saya jalan-jalan keliling kolam."],
    TORII([[52, 30, 3.5, 11]]),
    ["Patung perunggu", "銅像[どうぞう]", [[78.3, 39.5, 6, 20]], "Di Taman Ueno yang asli ada patung Saigō Takamori, samurai dari Kagoshima, bersama anjingnya. Tempat ini terkenal sebagai titik janjian.", "犬[いぬ]|anjing; 有名[ゆうめい]|terkenal; 会[あ]う|bertemu", "銅像[どうぞう]の前[まえ]で会[あ]いましょう。|Ayo ketemu di depan patung."],
    ["Balai Kiyomizu", "清水観音堂[きよみずかんのんどう]", [[67.5, 15, 13, 17]], "Kuil berpanggung merah di atas bukit Ueno, meniru Kiyomizu-dera di Kyoto. 舞台 (butai) artinya panggung.", "舞台[ぶたい]|panggung; 丘[おか]|bukit", "舞台[ぶたい]から池[いけ]を見[み]ます。|Saya melihat kolam dari panggung."],
    MATSU([[66, 28.5, 5.2, 9.5]]),
    SAKURA([[72.5, 4.5, 4.2, 7.5], [53, 34.5, 4, 8], [55, 52, 4, 8], [23, 75, 5, 8], [46, 59, 4, 8], [70, 39, 4, 9]]),
    ["Kios kaki lima", "屋台[やたい]", [[41.5, 36.5, 3.3, 6.5], [45.5, 35, 3.3, 6], [50, 33, 3.3, 6]], "Kios kecil beratap kain, ramai saat festival dan musim sakura. Biasanya makan sambil berdiri di dekat kiosnya.", "祭[まつ]り|festival; 食[た]べ物[もの]|makanan; おいしい|enak", "屋台[やたい]でたこ焼[や]きを買[か]いました。|Saya membeli takoyaki di kios."],
    HALTE([[77.7, 63.5, 6.5, 6]]),
    ["Stasiun Ueno", "上野駅[うえのえき]", [[74, 70, 11, 12], [92, 52, 9.5, 4.5]], "Stasiun besar tempat berangkat ke arah utara Jepang. Pintu tiketnya disebut 改札 (kaisatsu). Kalau janjian, sebut nama pintu keluarnya juga.", "駅[えき]|stasiun; 人[ひと]|orang; 電車[でんしゃ]|kereta; 切符[きっぷ]|tiket", "上野駅[うえのえき]で電車[でんしゃ]を降[お]ります。|Saya turun dari kereta di Stasiun Ueno."],
  ],

  uenokoen: [
    ["Museum", "博物館[はくぶつかん]", [[79.5, 1, 19, 21]], "Gedung utama Museum Nasional Tokyo, museum tertua di Jepang. Museum seni punya kata sendiri: 美術館 (bijutsukan).", "古[ふる]い|tua, lama; 切符[きっぷ]|tiket", "博物館[はくぶつかん]は何時[なんじ]までですか。|Museumnya buka sampai jam berapa?"],
    ["Air mancur", "噴水[ふんすい]", [[66.8, 32, 6, 12]], "Kolam air mancur panjang di tengah taman, tempat janjian yang mudah dicari.", "水[みず]|air; 待[ま]つ|menunggu", "噴水[ふんすい]の前[まえ]で待[ま]ちます。|Saya menunggu di depan air mancur."],
    ["Paus biru", "くじら", [[85.5, 32, 10, 6.5]], "Patung paus biru seukuran asli di luar Museum Sains.", "大[おお]きい|besar; 海[うみ]|laut", "くじらは大[おお]きいです。|Paus itu besar."],
    ["Lokomotif uap", "機関車[きかんしゃ]", [[79, 46, 7, 5]], "Lokomotif D51 dipajang di samping Museum Sains. Orang Jepang menyebutnya デゴイチ (degoichi).", "汽車[きしゃ]|kereta uap; 古[ふる]い|tua", "古[ふる]い機関車[きかんしゃ]です。|Ini lokomotif tua."],
    ["Patung Pemikir", "考[かんが]える人[ひと]", [[72.4, 56.5, 3.2, 13]], "Patung karya Rodin di halaman Museum Seni Barat.", "考[かんが]える|berpikir; 像[ぞう]|patung", "何[なに]を考[かんが]えていますか。|Sedang memikirkan apa?"],
    ["Kebun binatang", "動物園[どうぶつえん]", [[40, 42, 11, 16]], "Kebun binatang tertua di Jepang, dibuka tahun 1882.", "象[ぞう]|gajah; 見[み]る|melihat", "動物園[どうぶつえん]へ行[い]きたいです。|Saya ingin ke kebun binatang."],
    ["Kuil Toshogu", "東照宮[とうしょうぐう]", [[11, 51, 16, 15]], "Kuil berlapis emas untuk Tokugawa Ieyasu, pendiri keshogunan Edo.", "金[きん]|emas; 神社[じんじゃ]|kuil Shinto", "東照宮[とうしょうぐう]は金色[きんいろ]です。|Toshogu berwarna emas."],
    ["Pagoda", "五重塔[ごじゅうのとう]", [[26, 39, 6.5, 21]], "Menara lima tingkat peninggalan kuil Kan'ei-ji.", "塔[とう]|menara; 五[ご]|lima", "高[たか]い塔[とう]ですね。|Menaranya tinggi, ya."],
    TORII([[37.5, 56, 3.5, 12]]),
    HALTE([[93.8, 66.5, 2.5, 9]]),
    ["Stasiun Ueno", "上野駅[うえのえき]", [[84.8, 83, 17, 13]], "Pintu Koen adalah pintu keluar yang langsung menghadap taman.", "駅[えき]|stasiun; 出口[でぐち]|pintu keluar", "公園口[こうえんぐち]を出[で]てください。|Keluarlah lewat pintu Koen."],
  ],

  sudou: [
    ["Air terjun", "滝[たき]", [[27, 36.5, 4.4, 11]], "Air yang jatuh dari tebing. Sudou Kouen yang asli di Sendagi juga punya air terjun kecil di tengah kota.", "水[みず]|air; 落[お]ちる|jatuh; 音[おと]|suara; 涼[すず]しい|sejuk", "滝[たき]の近[ちか]くは涼[すず]しいです。|Di dekat air terjun terasa sejuk."],
    ["Dinding batu", "石垣[いしがき]", [[42, 33.5, 12, 7], [66, 32.5, 20, 7]], "Dinding dari susunan batu untuk menahan tanah. Benteng istana Jepang juga berdiri di atas ishigaki.", "石[いし]|batu; 大[おお]きい|besar; 高[たか]い|tinggi", "石垣[いしがき]は高[たか]いです。|Dinding batunya tinggi."],
    ["Ayunan", "ブランコ", [[45, 15.8, 8.6, 10]], "Selalu ditulis katakana. Kata kerjanya khusus: ブランコをこぐ, sama dengan mengayuh sepeda.", "楽[たの]しい|menyenangkan; 遊[あそ]ぶ|bermain; 子供[こども]|anak-anak", "子供[こども]がブランコで遊[あそ]んでいます。|Anak-anak sedang bermain ayunan."],
    ["Perosotan", "すべり台[だい]", [[60.8, 15.2, 7.6, 10]], "Dari すべる (meluncur, terpeleset) dan 台 (alas, panggung). Kata すべる juga dipakai untuk lantai licin dan gagal ujian.", "遊[あそ]ぶ|bermain; 危[あぶ]ない|berbahaya; 子供[こども]|anak-anak", "すべり台[だい]で遊[あそ]びます。|Saya main perosotan."],
    ["Kuil Benten", "弁財天[べんざいてん]", [[55, 45, 10.6, 18.6]], "Benzaiten adalah satu dari Tujuh Dewa Keberuntungan. Karena ia dewi air, kuilnya sering dibangun di pulau atau di tepi kolam.", "神社[じんじゃ]|kuil Shinto; 島[しま]|pulau; 小[ちい]さい|kecil", "小[ちい]さい神社[じんじゃ]です。|Ini kuil kecil."],
    ["Kotak persembahan", "賽銭箱[さいせんばこ]", [[55, 52.6, 2.2, 2.6], [93.5, 20.7, 2.2, 2.6]], "Tempat memasukkan koin sebelum berdoa. Banyak orang memakai koin 5 yen karena 五円 (go-en) bunyinya sama dengan ご縁, jodoh atau pertemuan baik.", "五円[ごえん]|lima yen; 入[い]れる|memasukkan; お金[かね]|uang", "五円[ごえん]を入[い]れます。|Saya memasukkan lima yen."],
    ["Gubuk kuil", "お堂[どう]", [[93.5, 13.5, 12.4, 19.8]], "Bangunan kecil tempat patung Buddha atau dewa disimpan. Lepas topi dan jangan berisik di depannya.", "お寺[てら]|kuil Buddha; 静[しず]か|tenang; 古[ふる]い|tua, lama", "ここは静[しず]かです。|Di sini tenang."],
    ["Ikan koi", "鯉[こい]", [[40.5, 66.8, 4.2, 6.6], [30.9, 70.3, 2, 2.4]], "Ikan mas yang bisa hidup puluhan tahun. Koi 恋 (cinta) bunyinya sama, tapi kanjinya beda. Yang berwarna-warni disebut 錦鯉 (nishikigoi).", "魚[さかな]|ikan; 泳[およ]ぐ|berenang; 赤[あか]|merah; 白[しろ]|putih", "池[いけ]に鯉[こい]がいます。|Ada ikan koi di kolam."],
    TERATAI([[43.7, 62, 5.8, 5.6], [27.6, 71, 4.2, 6.6], [36, 58.8, 2.6, 3], [45.5, 68, 3.2, 5], [42.8, 73.8, 2.6, 3], [35, 67, 2.6, 5], [31.8, 57, 2.6, 3]]),
    ["Kolam", "池[いけ]", [[68, 62, 6, 6], [47, 62, 46, 28]], "Ike adalah kolam atau danau kecil. Danau besar disebut 湖 (mizuumi), dan kolam renang disebut プール (pūru).", "魚[さかな]|ikan; 深[ふか]い|dalam; 大[おお]きい|besar", "池[いけ]に入[はい]らないでください。|Jangan masuk ke kolam."],
    JEMBATAN([[55, 68, 5, 20]]), TORII([[55, 80.8, 8, 4.6]]),
    ["Tangga", "階段[かいだん]", [[83, 39, 8, 12]], "Naik tangga 階段を上る (noboru), turun 階段を下りる (oriru). Kalau ada tulisan 足元注意, artinya perhatikan langkahmu.", "上[のぼ]る|naik; 下[お]りる|turun; 歩[ある]く|berjalan kaki", "階段[かいだん]を下[お]りてください。|Silakan turun tangga.", 1],
    ["Tanjakan", "坂[さか]", [[9.6, 44, 7.4, 24]], "Sendagi penuh tanjakan yang punya nama, misalnya 団子坂 (Dangozaka). Jalan yang sama disebut 上り坂 saat naik dan 下り坂 saat turun.", "上[のぼ]る|naik; 下[お]りる|turun; 道[みち]|jalan", "ゆっくり歩[ある]きましょう。|Ayo jalan pelan-pelan.", 1],
    ["Peneduh wisteria", "藤棚[ふじだな]", [[94, 54, 12, 17]], "Rangka kayu tempat wisteria merambat, bunganya menggantung ungu sekitar akhir April sampai Mei. 棚 (tana) artinya rak.", "花[はな]|bunga; きれい|indah; 春[はる]|musim semi", "藤棚[ふじだな]の下[した]で休[やす]みます。|Saya beristirahat di bawah wisteria."],
    ["Pagar kayu", "柵[さく]", [[36, 81, 24, 5], [70, 78.5, 12, 7]], "Pagar rendah supaya orang tidak jatuh atau masuk. Pagar batas rumah disebut 塀 (hei) atau フェンス.", "木[き]|kayu, pohon; 中[なか]|dalam; 危[あぶ]ない|berbahaya", "ここに入[はい]らないでください。|Jangan masuk ke sini."],
    ["Batu besar", "岩[いわ]", [[36.3, 45.3, 3.2, 4], [17.4, 54.5, 3.4, 3.6], [15, 61.3, 2.6, 4], [62, 42.7, 2.6, 4], [75.6, 77.7, 3.2, 3.6]], "Iwa adalah batu besar yang tidak bisa diangkat. Batu yang bisa digenggam disebut 石 (ishi), kerikil 砂利 (jari).", "石[いし]|batu; 大[おお]きい|besar; 重[おも]い|berat; 古[ふる]い|tua, lama", "大[おお]きい岩[いわ]があります。|Ada batu besar."],
    PAYUNG([[95, 75.5, 5.2, 9.8]]), PAPAN([[66.5, 87.7, 2.9, 5.8]], "Yang ini bertuliskan 公園 (kouen), taman."),
    ["Pohon", "木[き]", [[25, 5, 7.4, 12], [4, 5, 8, 16], [38, 93, 8, 11]], "Satu pohon 木, dua pohon jadi 林 (hayashi, hutan kecil), tiga pohon jadi 森 (mori, hutan). Kanjinya memang gambar pohon.", "花[はな]|bunga; 森[もり]|hutan; 緑[みどり]|hijau", "公園[こうえん]に木[き]がたくさんあります。|Di taman ada banyak pohon."],
    SAKURA([[18.9, 42, 7, 11.5], [19.8, 92, 8.6, 16], [3, 59.7, 7, 14], [3, 21.2, 6.8, 13], [14, 4.5, 8, 10], [70, 22.6, 6.7, 12.8], [77, 22, 6.3, 11.5], [77, 5.5, 8.7, 12.5], [96.7, 40, 7, 13], [78.3, 95, 8, 10], [95.5, 94, 9, 12]]),
    MATSU([[66.8, 41, 6, 9.8], [5, 77.2, 6.8, 10.6]]), LENTERA([[61.5, 88.7, 2, 6], [48.5, 88.7, 2, 6], [87.8, 23.4, 1.8, 5.6], [99, 23.4, 1.8, 5.6]]),
    AZALEA([[27, 88, 3.6, 3.6], [16, 27.1, 3.6, 3.6], [40, 26.9, 3.6, 3.6], [47, 26.9, 3.6, 3.6], [55, 27.4, 3.6, 3.6], [64, 27, 3.6, 3.6], [46, 41, 3.6, 3.6], [3.2, 39, 3.8, 3.6], [6, 94, 3.6, 3.6], [82, 79, 3.6, 3.6], [93, 87, 3.6, 3.6], [66, 97, 3.6, 3.6]]),
    LAMPU([[92, 67, 1.6, 10.3], [20, 18, 1.6, 10.3], [40, 9, 1.6, 10.3], [58, 7.5, 1.6, 9], [92, 42, 1.6, 9], [15, 85, 1.6, 10.3], [42, 89, 1.6, 9], [72, 90, 1.6, 10.3]]),
    BANGKU([[31, 95.2, 2.8, 2.4], [71, 95.9, 2.8, 2.4], [36, 12.9, 2.8, 2.4], [69, 13.2, 2.8, 2.4]]),
  ],

  /* Tokyo Tower: posisi diukur dari render tools/dunia-kyoto/tokyotower.py (sesi "Tokyo Tower dan Bandara Haneda") */
  tokyotower: [
    ["Tokyo Tower", "東京[とうきょう]タワー", [[50, 46, 14, 26]], "Menara setinggi 333 meter yang dibuka tahun 1958 untuk memancarkan siaran TV. Warnanya oranye dan putih supaya mudah terlihat dari pesawat.", "高[たか]い|tinggi; 東京[とうきょう]|Tokyo; 見[み]る|melihat; 夜[よる]|malam", "東京[とうきょう]タワーは三百三十三[さんびゃくさんじゅうさん]メートルです。|Tinggi Tokyo Tower 333 meter."],
    ["Dek pandang", "展望台[てんぼうだい]", [[50, 31.3, 8.2, 12]], "Lantai untuk melihat pemandangan kota. Dek utamanya ada di ketinggian 150 meter, dan saat cuaca cerah Gunung Fuji bisa kelihatan.", "町[まち]|kota; 見[み]える|terlihat; 天気[てんき]|cuaca; 富士山[ふじさん]|Gunung Fuji", "展望台[てんぼうだい]から富士山[ふじさん]が見[み]えます。|Dari dek pandang terlihat Gunung Fuji."],
    ["Dek atas", "トップデッキ", [[50, 13.9, 4.6, 6]], "Dek kedua yang lebih kecil di ketinggian 250 meter. Naiknya pakai lift, dalam bahasa Jepang エレベーター.", "エレベーター|lift; 上[うえ]|atas; 怖[こわ]い|menakutkan", "エレベーターで上[うえ]まで行[い]きます。|Saya naik lift sampai atas."],
    ["Antena", "アンテナ", [[50, 5, 2.2, 9.6]], "Bagian paling ujung untuk memancarkan gelombang radio. Siaran TV Tokyo sekarang kebanyakan dipancarkan dari Tokyo Skytree yang lebih tinggi.", "高[たか]い|tinggi; テレビ|televisi; ラジオ|radio", "アンテナはとても高[たか]いです。|Antenanya tinggi sekali."],
    ["Pintu masuk", "入口[いりぐち]", [[50, 60.5, 8, 5.6]], "Kebalikannya 出口 (deguchi), pintu keluar. Dua kanji ini wajib hafal karena ada di semua stasiun dan gedung.", "出口[でぐち]|pintu keluar; 入[はい]る|masuk; 切符[きっぷ]|tiket", "入口[いりぐち]はどちらですか。|Pintu masuknya di sebelah mana?"],
    ["Huruf TOKYO", "文字[もじ]", [[50, 76.4, 12.6, 6]], "Moji artinya huruf atau tulisan. Bahasa Jepang memakai tiga jenis: ひらがな, カタカナ, dan 漢字. Huruf Latin disebut ローマ字.", "漢字[かんじ]|kanji; ローマ字[じ]|huruf Latin; 写真[しゃしん]|foto", "この文字[もじ]の前[まえ]で写真[しゃしん]を撮[と]りましょう。|Ayo foto di depan huruf ini."],
    ["Bendera ikan koi", "鯉[こい]のぼり", [[31.2, 74.6, 13, 7.4], [68.7, 74.6, 13, 7.4]], "Dipasang menjelang Hari Anak, 5 Mei, supaya anak tumbuh kuat seperti koi yang berenang melawan arus.", "子供[こども]の日[ひ]|Hari Anak; 風[かぜ]|angin; 空[そら]|langit; 強[つよ]い|kuat", "鯉[こい]のぼりは大[おお]きいです。|Bendera koinya besar."],
    ["Kuil Zojoji", "増上寺[ぞうじょうじ]", [[16.7, 43, 21.6, 21]], "Kuil Buddha keluarga Tokugawa, para shogun zaman Edo. Akhiran 寺 dibaca ji atau tera dan selalu berarti kuil Buddha; kuil Shinto memakai 神社.", "お寺[てら]|kuil Buddha; 古[ふる]い|tua, lama; 大[おお]きい|besar", "増上寺[ぞうじょうじ]は東京[とうきょう]タワーの隣[となり]です。|Zojoji ada di sebelah Tokyo Tower."],
    ["Gerbang Sangedatsu", "三解脱門[さんげだつもん]", [[16.5, 64.5, 15.2, 17]], "Gerbang utama Zojoji dari tahun 1622, salah satu bangunan tertua di Tokyo. Lewat di bawahnya dipercaya melepaskan tiga racun hati: serakah, marah, dan bodoh.", "門[もん]|gerbang; 三[みっ]つ|tiga buah; 大[おお]きい|besar", "大[おお]きい門[もん]ですね。|Gerbangnya besar, ya."],
    ["Tembok", "塀[へい]", [[6.6, 71.3, 7, 5.6], [26.9, 71.3, 7, 5.6]], "Tembok luar yang mengelilingi rumah atau kuil. Dinding di dalam ruangan namanya 壁 (kabe).", "壁[かべ]|dinding; 低[ひく]い|rendah; 白[しろ]い|putih", "塀[へい]の上[うえ]に猫[ねこ]がいます。|Ada kucing di atas tembok."],
    KEDAI_KOPI([[76.4, 45.3, 14.2, 23.4]]),
    ["Toko oleh-oleh", "お土産屋[みやげや]", [[92, 45.3, 13.4, 23.4]], "Omiyage adalah oleh-oleh. Di Jepang, sepulang liburan orang membawa camilan bungkusan kecil untuk teman kantor.", "お土産[みやげ]|oleh-oleh; 買[か]う|membeli; 会社[かいしゃ]|kantor", "友達[ともだち]にお土産[みやげ]を買[か]います。|Saya membeli oleh-oleh untuk teman."],
    ["Kios krep", "クレープ", [[73.2, 67.9, 7.4, 12.4], [79.8, 69, 1.6, 8]], "Krep ala Jepang digulung seperti contong, isinya krim, buah, atau es krim, dan dimakan sambil jalan.", "いちご|stroberi; クリーム|krim; 甘[あま]い|manis", "いちごのクレープを一[ひと]つください。|Minta satu krep stroberi."],
    ["Kios taiyaki", "たい焼[や]き", [[85.2, 67.9, 7.4, 12.4], [92.1, 69, 1.7, 8]], "Kue berbentuk ikan tai dengan isi kacang merah. Isinya bukan ikan! Ada juga isi krim custard.", "あんこ|pasta kacang merah; 食[た]べる|makan; 温[あたた]かい|hangat", "たい焼[や]きを一[ひと]つください。|Minta satu taiyaki."],
    ["Mesin minuman", "自動販売機[じどうはんばいき]", [[97.9, 58.2, 2.9, 7.6]], "Sehari-hari disingkat 自販機 (jihanki). Label biru つめたい berarti dingin, label merah あたたかい berarti hangat.", "お金[かね]|uang; 飲[の]み物[もの]|minuman; 冷[つめ]たい|dingin", "自動販売機[じどうはんばいき]で水[みず]を買[か]います。|Saya membeli air di mesin minuman."],
    ["Sepeda", "自転車[じてんしゃ]", [[32.5, 89.3, 7.4, 5.2]], "Di Jepang sepeda harus didaftarkan dan diparkir di tempatnya. Parkir sembarangan bisa diangkut petugas.", "乗[の]る|naik; 学校[がっこう]|sekolah; 鍵[かぎ]|kunci", "毎日[まいにち]自転車[じてんしゃ]に乗[の]ります。|Saya naik sepeda setiap hari."],
    HALTE([[18.3, 86.2, 14.6, 11.6]]),
    ["Mobil", "車[くるま]", [[70, 92.4, 8.4, 9.8], [30, 22.3, 4, 4.4], [92.5, 22.3, 3.7, 4.8]], "Di Jepang mobil berjalan di kiri, sama seperti di Indonesia. Kanji 車 juga dibaca sha, misalnya 電車 (densha, kereta).", "運転[うんてん]|menyetir; 道[みち]|jalan; 止[と]まる|berhenti", "車[くるま]に気[き]をつけてください。|Hati-hati dengan mobil."],
    ["Zebra cross", "横断歩道[おうだんほどう]", [[50, 96.5, 8, 6]], "Tempat menyeberang bergaris putih. Tunggu lampu hijau, yang dalam bahasa Jepang disebut 青信号 (ao shingō), sinyal biru.", "信号[しんごう]|lampu lalu lintas; 渡[わた]る|menyeberang; 青[あお]|biru, hijau", "横断歩道[おうだんほどう]を渡[わた]りましょう。|Ayo menyeberang di zebra cross.", 1],
    ["Gedung", "ビル", [[18, 14, 6.2, 10], [2.9, 13.4, 6.2, 11], [10.2, 12.2, 6.2, 13], [25.3, 12.5, 6, 13], [33, 13.5, 6, 11], [67, 13, 6, 12], [74.6, 12.1, 6, 13], [82.5, 13.8, 6.2, 10], [90.1, 12.3, 6, 13], [97.4, 13.4, 5, 11]], "Singkatan dari building. Awas, ビル (biru) itu gedung, tapi ビール (bīru) dengan vokal panjang itu bir.", "階[かい]|lantai; 会社[かいしゃ]|kantor; 窓[まど]|jendela", "会社[かいしゃ]はあのビルの五階[ごかい]です。|Kantornya di lantai lima gedung itu."],
    PAYUNG([[69, 61.5, 5.2, 9.6], [94.9, 64, 5.2, 10]]), PAPAN([[41, 88, 2.3, 4.6]], "Di Tokyo Tower, papan seperti ini biasanya memuat info pameran."),
    SAKURA([[56, 84.2, 7.4, 13.6], [3, 26.5, 6, 14], [23.6, 26, 6.8, 13.5], [30.7, 43, 6.8, 13], [31.7, 55.7, 6.4, 13.5], [2.9, 53, 6.6, 15], [3.2, 81, 6.8, 14.5], [68.7, 30, 7.2, 13.5], [66.8, 43.6, 5.2, 13.5], [85.4, 28, 7.2, 14.4], [80.6, 83.5, 8.2, 15], [96.3, 83.4, 6.8, 14.5]]),
    MATSU([[27, 61, 5.6, 10.6], [7.3, 61, 6.6, 10.6]]),
    LAMPU([[35, 62.5, 1.5, 11.6], [65.2, 62.5, 1.5, 11.6], [40, 80, 1.5, 11.6], [60, 80, 1.5, 11.6], [21, 74, 1.5, 11.6], [9.4, 84.5, 1.5, 11.6], [90.5, 80, 1.5, 11.6], [73.5, 84, 1.5, 11]]),
    BANGKU([[42.5, 83.6, 3, 2.6]]), AZALEA([[44.5, 89.5, 3.8, 3.6], [40, 70, 3.6, 3.4], [60, 70, 3.6, 3.4], [8, 83, 3.2, 3.4], [88, 89.5, 3.8, 3.6]]),
  ],
};

const KE = {
  tokyotower: { "東京タワー": "Tokyo Tower 東京タワー", "増上寺": "Kuil Zojoji 増上寺", "喫茶店": "Kafe 喫茶店", "お土産屋": "Toko oleh-oleh お土産", "クレープ": "Kios krep クレープ", "鯉のぼり": "Koinobori こいのぼり", "バス停": "Halte bus" },
  ueno: { "弁天堂": "Balai Benten 弁天堂", "貸しボート": "Sewa perahu 貸ボート", "蓮": "Teratai 蓮", "銅像": "Patung Saigo 西郷さん", "清水観音堂": "Kiyomizu Kannon-do 清水観音堂", "バス停": "Halte bus" },
  uenokoen: { "博物館": "Museum Nasional 東京国立博物館", "動物園": "Kebun binatang 上野動物園", "東照宮": "Kuil Toshogu 東照宮", "五重塔": "Pagoda 五重塔", "噴水": "Air mancur 大噴水", "バス停": "Halte bus" },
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
