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
  kebun: [
    ["Panda", "パンダ", [[29.1, 52.1, 6.9, 6.5]], "Lambang Kebun Binatang Ueno sejak 1972. Pasangan terakhir pulang ke Tiongkok awal 2026, tapi 'hutan panda'-nya tetap jadi ikon.", "かわいい|lucu, imut; 竹[たけ]|bambu; 食[た]べる|makan", "パンダは竹[たけ]を食[た]べます。|Panda makan bambu."],
    ["Gajah", "象[ぞう]", [[70.4, 25.2, 10.7, 7.9]], "Kalimat terkenal di pelajaran tata bahasa: 象は鼻が長い, gajah itu belalainya panjang.", "鼻[はな]|hidung, belalai; 長[なが]い|panjang; 大[おお]きい|besar", "象[ぞう]は鼻[はな]が長[なが]いです。|Gajah belalainya panjang."],
    ["Monyet", "猿[さる]", [[56.1, 24.7, 5.5, 8.3]], "Monyet Jepang berwajah merah. Peribahasa 猿も木から落ちる: monyet pun bisa jatuh dari pohon, artinya ahli pun bisa salah.", "山[やま]|gunung; 木[き]|pohon; 赤[あか]い|merah", "猿[さる]が山[やま]にいます。|Ada monyet di gunung."],
    ["Beruang kutub", "白熊[しろくま]", [[84.8, 20.0, 4.2, 4.4]], "白 (putih) dan 熊 (beruang). Nama resminya ホッキョクグマ, beruang Kutub Utara.", "白[しろ]い|putih; 寒[さむ]い|dingin; 氷[こおり]|es", "白熊[しろくま]は泳[およ]ぎます。|Beruang kutub berenang."],
    ["Anjing laut", "あざらし", [[85.9, 24.5, 6.4, 3.1]], "Azarashi adalah anjing laut. Jangan tertukar dengan アシカ, singa laut yang punya daun telinga.", "海[うみ]|laut; 泳[およ]ぐ|berenang; 魚[さかな]|ikan", "あざらしは魚[さかな]を食[た]べます。|Anjing laut makan ikan."],
    ["Harimau", "虎[とら]", [[56.5, 11.4, 6.8, 4.6]], "Harimau Sumatra, tetangga kita dari Indonesia. Harimau juga salah satu dari dua belas shio.", "強[つよ]い|kuat; 森[もり]|hutan; 走[はし]る|berlari", "虎[とら]は強[つよ]いです。|Harimau itu kuat."],
    ["Gorila", "ゴリラ", [[71.0, 11.0, 4.4, 6.2]], "Hidup berkelompok dalam satu keluarga. Yang punggungnya perak adalah ayahnya.", "家族[かぞく]|keluarga; 黒[くろ]い|hitam; 力[ちから]|tenaga", "ゴリラの家族[かぞく]がいます。|Ada keluarga gorila."],
    ["Penguin", "ペンギン", [[43.6, 54.5, 6.1, 4.4]], "Burung yang tidak bisa terbang, tapi jago berenang.", "鳥[とり]|burung; 泳[およ]ぐ|berenang; 歩[ある]く|berjalan", "ペンギンが歩[ある]いています。|Penguin sedang berjalan."],
    ["Burung shoebill", "ハシビロコウ", [[16.5, 60.0, 4.3, 6.8]], "Terkenal karena bisa berdiri diam seperti patung. Banyak penggemarnya di Jepang.", "動[うご]く|bergerak; 静[しず]か|tenang; 鳥[とり]|burung", "この鳥[とり]は動[うご]きません。|Burung ini tidak bergerak."],
    ["Flamingo", "フラミンゴ", [[27.2, 60.3, 6.5, 6.2]], "Warna merah mudanya berasal dari makanannya.", "足[あし]|kaki; 立[た]つ|berdiri; 色[いろ]|warna", "フラミンゴは一本足[いっぽんあし]で立[た]ちます。|Flamingo berdiri dengan satu kaki."],
    ["Jerapah", "きりん", [[12.1, 69.2, 10.7, 16.2]], "Kirin juga nama hewan suci dalam legenda, yang gambarnya sering dipakai sebagai lambang.", "首[くび]|leher; 長[なが]い|panjang; 高[たか]い|tinggi", "きりんは首[くび]が長[なが]いです。|Jerapah lehernya panjang."],
    ["Zebra", "しまうま", [[13.0, 74.9, 5.4, 6.2]], "Shima artinya garis, uma artinya kuda: kuda bergaris.", "馬[うま]|kuda; 黒[くろ]い|hitam; 白[しろ]い|putih", "しまうまは白[しろ]と黒[くろ]です。|Zebra berwarna putih dan hitam."],
    ["Kuda nil", "かば", [[22.2, 77.2, 4.3, 4.0]], "Kaba dibaca terbalik jadi baka (bodoh), bahan bercanda anak-anak Jepang.", "口[くち]|mulut; 水[みず]|air; 大[おお]きい|besar", "かばは口[くち]が大[おお]きいです。|Kuda nil mulutnya besar."],
    ["Badak", "さい", [[26.7, 75.8, 4.6, 4.4]], "Sai adalah badak. Culanya disebut 角 (tsuno).", "角[つの]|tanduk, cula; 重[おも]い|berat; 強[つよ]い|kuat", "さいには角[つの]があります。|Badak punya cula."],
    ["Pelikan", "ペリカン", [[50.7, 71.7, 2.5, 3.0], [57.7, 81.2, 2.3, 3.5], [47.0, 82.9, 2.4, 3.1], [72.3, 85.3, 2.3, 3.1]], "Burung air berparuh besar. Di sini mereka hidup di bagian Kolam Shinobazu.", "池[いけ]|kolam; 白[しろ]い|putih; 魚[さかな]|ikan", "池[いけ]にペリカンがいます。|Di kolam ada pelikan."],
    ["Kambing", "山羊[やぎ]", [[73.0, 67.0, 2.4, 3.0], [77.8, 67.4, 1.9, 2.6]], "Tulisannya 山 (gunung) dan 羊 (domba). Domba sendiri dibaca hitsuji.", "白[しろ]い|putih; 草[くさ]|rumput; 食[た]べる|makan", "山羊[やぎ]は草[くさ]を食[た]べます。|Kambing makan rumput."],
    ["Pagoda", "五重塔[ごじゅうのとう]", [[84.6, 38.4, 6.8, 24.1]], "Pagoda lima tingkat dari tahun 1639, tingginya sekitar 36 meter. Letaknya di dalam kebun binatang.", "高[たか]い|tinggi; 古[ふる]い|tua; 五[ご]|lima", "五重塔[ごじゅうのとう]は高[たか]いです。|Pagoda lima tingkat itu tinggi."],
    ["Kuil Toshogu", "東照宮[とうしょうぐう]", [[68.4, 40.3, 11.3, 14.3]], "Kuil untuk shogun Tokugawa Ieyasu, tepat di sebelah kebun binatang.", "金[きん]|emas; 神社[じんじゃ]|kuil Shinto; 古[ふる]い|tua", "東照宮[とうしょうぐう]は金色[きんいろ]です。|Toshogu berwarna emas."],
    ["Gerbang utama", "正門[せいもん]", [[93.0, 32.7, 10.0, 7.1]], "Gerbang utama disebut 正門 atau 表門. Beli tiket (入園券) dulu di sini.", "入口[いりぐち]|pintu masuk; 切符[きっぷ]|tiket; 動物[どうぶつ]|binatang", "正門[せいもん]で会[あ]いましょう。|Ayo bertemu di gerbang utama."],
    ["Rumah malam", "夜[よる]の森[もり]", [[44.7, 20.2, 5.3, 8.1]], "Gedung gelap untuk hewan yang bangun malam hari, seperti kelelawar.", "夜[よる]|malam; 森[もり]|hutan; 暗[くら]い|gelap", "中[なか]は暗[くら]いです。|Di dalamnya gelap."],
    ["Rumah hewan kecil", "小獣館[しょうじゅうかん]", [[18.8, 47.5, 6.5, 9.0]], "小 (kecil), 獣 (hewan liar), 館 (gedung). Isinya hewan-hewan mungil.", "小[ちい]さい|kecil; 動物[どうぶつ]|binatang; 夜[よる]|malam", "小[ちい]さい動物[どうぶつ]がいます。|Ada binatang kecil."],
    ["Rumah reptil", "両生爬虫類館[りょうせいはちゅうるいかん]", [[18.6, 86.0, 9.1, 10.9]], "両生類 (amfibi) dan 爬虫類 (reptil) dalam satu gedung kaca.", "蛇[へび]|ular; 亀[かめ]|kura-kura; 暖[あたた]かい|hangat", "亀[かめ]はゆっくり歩[ある]きます。|Kura-kura berjalan pelan."],
    ["Toko oleh-oleh", "お土産屋[みやげや]", [[67.3, 58.7, 3.5, 6.3]], "Boneka panda, kue panda, sampai kaus kaki panda. Omiyage biasanya dibagi ke teman kantor dan keluarga.", "お土産[みやげ]|oleh-oleh; 買[か]う|membeli; 友達[ともだち]|teman", "友達[ともだち]にお土産[みやげ]を買[か]います。|Membeli oleh-oleh untuk teman."],
    ["Kios es krim", "ソフトクリーム", [[97.7, 39.4, 3.3, 5.6]], "Es krim lembut dalam cone. Rasa matcha dan susu Hokkaido paling umum.", "冷[つめ]たい|dingin; 甘[あま]い|manis; 食[た]べる|makan", "ソフトクリームを二[ふた]つください。|Minta dua es krim."],
    JEMBATAN([[57.9, 55, 4.6, 11.9]]), HALTE([[2.4, 66.2, 1.8, 8]]),
    BANGKU([[59.9, 32.9, 2.3, 1.9], [75.8, 31.2, 2.3, 1.9], [33.6, 66.5, 2.7, 2.0], [36.8, 86.7, 2.9, 2.0], [81.0, 71.8, 2.7, 2.0]]),
  ],
  ueno: [
    ["Balai Benten", "弁天堂[べんてんどう]", [[31.7, 56.0, 7.6, 14.5]], "Balai bersegi delapan di tengah Kolam Shinobazu, tempat memuja Benten, dewi musik dan kebijaksanaan. Akhiran 堂 (dō) dipakai untuk bangunan ibadah atau balai besar.", "島[しま]|pulau; 音楽[おんがく]|musik; お寺[てら]|kuil Buddha", "弁天堂[べんてんどう]はきれいです。|Balai Benten indah."],
    ["Perahu angsa", "スワンボート", [[16.7, 59.2, 3.1, 4.4], [15.0, 69.2, 3.2, 4.6], [20.0, 72.6, 3.2, 4.6]], "Perahu berbentuk angsa yang dikayuh pakai kaki, seperti sepeda. Swan ditulis スワン, sedangkan angsa dalam bahasa Jepang asli adalah 白鳥 (hakuchō).", "鳥[とり]|burung; 乗[の]る|naik; 二人[ふたり]|berdua", "二人[ふたり]でスワンボートに乗[の]りました。|Kami berdua naik perahu angsa."],
    ["Sewa perahu", "貸[か]しボート", [[22.2, 63.5, 5.4, 6.4]], "貸し (kashi) berasal dari 貸す, meminjamkan. Kalau kamu yang meminjam, katanya 借りる (kariru). Dua kata ini sering tertukar.", "貸[か]す|meminjamkan; 借[か]りる|meminjam; 一時間[いちじかん]|satu jam", "ボートに乗[の]りたいです。|Saya ingin naik perahu."],
    TERATAI([[33.3, 77.5, 16.9, 20.3], [19.3, 87.1, 7.7, 9.0]]),
    ["Kolam Shinobazu", "不忍池[しのばずのいけ]", [[24.5, 49, 14, 5], [19, 66, 12, 24], [34, 77, 17, 22]], "Kolam besar di Taman Ueno. Musim panas penuh teratai, musim dingin didatangi burung air yang bermigrasi.", "池[いけ]|kolam; 水[みず]|air; 鳥[とり]|burung; 広[ひろ]い|luas", "池[いけ]のまわりを散歩[さんぽ]します。|Saya jalan-jalan keliling kolam."],
    TORII([[50.4, 35.5, 4.8, 7.0], [43.3, 51.7, 2.8, 3.9], [43.6, 50.0, 2.8, 3.9], [43.9, 48.3, 2.8, 4.0], [44.2, 46.6, 2.8, 4.0], [44.5, 44.9, 2.8, 3.9], [44.8, 43.2, 2.7, 3.9]]),
    ["Patung Saigo", "西郷隆盛像[さいごうたかもりぞう]", [[56.0, 60.9, 4.4, 10.9]], "Saigō Takamori adalah samurai dari Kagoshima, di sini berdiri santai bersama anjingnya, Tsun. Patung perunggu disebut 銅像 (dōzō). Tempat ini terkenal sebagai titik janjian.", "犬[いぬ]|anjing; 有名[ゆうめい]|terkenal; 会[あ]う|bertemu", "銅像[どうぞう]の前[まえ]で会[あ]いましょう。|Ayo ketemu di depan patung."],
    ["Museum Nasional", "国立博物館[こくりつはくぶつかん]", [[72.5, 8.5, 17.3, 16.7]], "Tokyo National Museum, museum tertua di Jepang. Gedung utamanya, 本館 (honkan), selesai tahun 1937: tembok batu gaya Barat dengan atap genteng Jepang.", "古[ふる]い|tua, lama; 刀[かたな]|pedang; 切符[きっぷ]|tiket", "博物館[はくぶつかん]は何時[なんじ]までですか。|Museumnya buka sampai jam berapa?"],
    ["Paus biru", "シロナガスクジラ", [[71.1, 21.1, 6.0, 10.6]], "Patung paus biru seukuran aslinya, sekitar 30 meter, berdiri di samping Museum Sains Nasional. Kujira artinya paus.", "海[うみ]|laut; 大[おお]きい|besar; 青[あお]い|biru", "くじらはとても大[おお]きいです。|Paus itu besar sekali."],
    ["Lokomotif D51", "蒸気機関車[じょうききかんしゃ]", [[75.4, 28.5, 4.2, 3.5]], "Lokomotif uap asli yang dipajang di samping museum. Orang Jepang menyebutnya SL (esu-eru), dan D51 punya nama panggilan Degoichi.", "煙[けむり]|asap; 古[ふる]い|tua, lama; 走[はし]る|berlari, melaju", "昔[むかし]の汽車[きしゃ]は黒[くろ]いです。|Kereta uap zaman dulu berwarna hitam."],
    ["Museum Sains", "科学博物館[かがくはくぶつかん]", [[76.8, 34.1, 9.2, 11.2]], "Museum Sains dan Alam. Dilihat dari atas, gedung bata tahun 1931 ini berbentuk seperti pesawat. Di dalamnya ada kerangka dinosaurus.", "恐竜[きょうりゅう]|dinosaurus; 星[ほし]|bintang; 子供[こども]|anak-anak", "科学博物館[かがくはくぶつかん]で恐竜[きょうりゅう]を見[み]ました。|Saya melihat dinosaurus di Museum Sains."],
    ["Museum Seni Barat", "西洋美術館[せいようびじゅつかん]", [[64.9, 38.2, 10.5, 14.2]], "Karya arsitek Le Corbusier dan termasuk Warisan Dunia UNESCO. Di halamannya ada patung Sang Pemikir karya Rodin. 美術館 (bijutsukan) artinya museum seni.", "絵[え]|lukisan; 見[み]る|melihat; 有名[ゆうめい]|terkenal", "美術館[びじゅつかん]で絵[え]を見[み]ます。|Saya melihat lukisan di museum seni."],
    ["Gedung konser", "文化会館[ぶんかかいかん]", [[65.6, 48.8, 11.5, 11.7]], "Tokyo Bunka Kaikan, gedung konser musik klasik dan balet tepat di depan pintu keluar taman Stasiun Ueno. Atap betonnya melengkung ke atas.", "音楽[おんがく]|musik; 聞[き]く|mendengar; 夜[よる]|malam", "文化会館[ぶんかかいかん]で音楽[おんがく]を聞[き]きます。|Saya mendengarkan musik di gedung konser."],
    ["Kebun binatang", "動物園[どうぶつえん]", [[45.0, 25.1, 7.5, 4.9]], "Kebun Binatang Ueno adalah yang tertua di Jepang, dibuka tahun 1882. Pandanya terkenal sejak 1972; yang terakhir pulang ke Tiongkok awal 2026.", "動物[どうぶつ]|hewan, binatang; 子供[こども]|anak-anak; 入口[いりぐち]|pintu masuk", "動物園[どうぶつえん]へ行[い]きましょう。|Ayo pergi ke kebun binatang."],
    ["Panda", "パンダ", [[19.3, 40.0, 1.8, 4.8], [25.3, 40.5, 1.5, 3.9]], "Lambang Ueno. Oleh-oleh berbentuk panda dijual di mana-mana di sini, dari kue sampai boneka.", "かわいい|lucu, imut; 竹[たけ]|bambu; 食[た]べる|makan", "パンダは竹[たけ]を食[た]べます。|Panda makan bambu."],
    ["Gajah", "象[ぞう]", [[31.8, 21.0, 3.0, 4.2]], "Kalimat terkenal di pelajaran tata bahasa: 象は鼻が長い, gajah itu belalainya panjang.", "鼻[はな]|hidung, belalai; 長[なが]い|panjang; 大[おお]きい|besar", "象[ぞう]は鼻[はな]が長[なが]いです。|Gajah itu belalainya panjang."],
    ["Jerapah", "きりん", [[28.9, 16.8, 2.0, 4.7]], "Kirin juga nama hewan suci dalam legenda, yang gambarnya sering dipakai sebagai lambang.", "首[くび]|leher; 長[なが]い|panjang; 高[たか]い|tinggi", "きりんは首[くび]が長[なが]いです。|Jerapah itu lehernya panjang."],
    ["Pagoda", "五重塔[ごじゅうのとう]", [[38.6, 23.2, 5.2, 19.6]], "Pagoda lima tingkat dari tahun 1639, tingginya sekitar 36 meter. Sekarang letaknya di dalam area kebun binatang.", "高[たか]い|tinggi; 五[ご]|lima; 赤[あか]い|merah", "五重塔[ごじゅうのとう]は高[たか]いです。|Pagodanya tinggi."],
    ["Kuil Toshogu", "東照宮[とうしょうぐう]", [[29.9, 30.7, 8.9, 11.1]], "Kuil untuk shogun Tokugawa Ieyasu. Bangunannya dilapisi emas dan selamat dari gempa serta perang sejak tahun 1651.", "金[きん]|emas; 神社[じんじゃ]|kuil Shinto; 将軍[しょうぐん]|shogun", "東照宮[とうしょうぐう]は金色[きんいろ]です。|Toshogu berwarna emas."],
    ["Kuil Kiyomizu Kannon-do", "清水観音堂[きよみずかんのんどう]", [[51.4, 50.9, 7.7, 12.3]], "Dibangun tahun 1631 meniru Kiyomizu-dera di Kyoto, lengkap dengan panggung kayunya. Dari sini Balai Benten kelihatan.", "お寺[てら]|kuil Buddha; 上[うえ]|atas; 見[み]える|terlihat", "ここから池[いけ]が見[み]えます。|Dari sini kolamnya kelihatan."],
    ["Pinus Bulan", "月[つき]の松[まつ]", [[46.3, 55.9, 3.3, 6.4]], "Pinus yang dahannya melingkar penuh seperti bulan. Pelukis Hiroshige pernah menggambarnya di zaman Edo.", "月[つき]|bulan; 木[き]|pohon; 丸[まる]い|bulat", "この松[まつ]は丸[まる]いです。|Pinus ini bulat."],
    ["Air mancur besar", "噴水[ふんすい]", [[58.3, 24.3, 10.1, 13.5]], "Air mancur besar di kolam persegi panjang, jantung Taman Ueno. Hampir tiap akhir pekan ada festival, dan kios yatai berjajar mengelilinginya.", "水[みず]|air; 広[ひろ]い|luas; 休[やす]む|istirahat", "噴水[ふんすい]の前[まえ]で休[やす]みます。|Saya istirahat di depan air mancur."],
    ["Gerbang Ameyoko", "アメ横[よこ]", [[58.8, 82.8, 8.1, 9.4]], "Pintu masuk pasar Ameyoko di samping rel kereta. Sesudah perang, di sini banyak dijual permen (ame) dan barang Amerika.", "安[やす]い|murah; 市場[いちば]|pasar; 買[か]い物[もの]|belanja", "アメ横[よこ]で買[か]い物[もの]をします。|Saya belanja di Ameyoko."],
    ["Stasiun Keisei Ueno", "京成上野駅[けいせいうえのえき]", [[52.6, 73.5, 4.8, 7]], "Dari sini kereta Skyliner langsung ke Bandara Narita, sekitar 45 menit.", "空港[くうこう]|bandara; 速[はや]い|cepat; 電車[でんしゃ]|kereta", "ここから空港[くうこう]へ行[い]きます。|Dari sini saya pergi ke bandara."],
    ["Stasiun Ueno", "上野駅[うえのえき]", [[80.5, 59.2, 17.8, 16.8]], "Stasiun besar tempat berangkat ke arah utara Jepang. Pintu tiketnya disebut 改札 (kaisatsu). Kalau janjian, sebut nama pintu keluarnya juga.", "駅[えき]|stasiun; 人[ひと]|orang; 電車[でんしゃ]|kereta; 切符[きっぷ]|tiket", "上野駅[うえのえき]で電車[でんしゃ]を降[お]ります。|Saya turun dari kereta di Stasiun Ueno."],
    ["Hotel", "ホテル", [[3.5, 68.2, 6.9, 19.9]], "Penginapan gaya Barat. Yang bergaya Jepang dengan tatami dan futon namanya 旅館 (ryokan).", "旅行[りょこう]|perjalanan; 部屋[へや]|kamar; 寝[ね]る|tidur; 泊[と]まる|menginap", "ホテルはどこですか。|Hotelnya di mana?"],
    HALTE([[37.3, 93.5, 11.5, 8.7]]),
    ["Kios yatai", "屋台[やたい]", [[50.9, 23.2, 2.6, 4.7], [52.9, 20.1, 2.5, 4.7], [54.9, 17.1, 2.5, 4.6], [60.7, 28.4, 2.7, 4.9], [62.7, 25.2, 2.6, 4.8], [64.6, 22.1, 2.6, 4.8], [52.1, 28.4, 2.6, 4.9], [55.7, 30.3, 2.7, 4.9]], "Kios makanan festival: takoyaki, es serut, yakisoba, apel permen. 屋 artinya kios atau toko, 台 artinya meja.", "食[た]べる|makan; 祭[まつ]り|festival; 安[やす]い|murah", "屋台[やたい]でたこ焼[や]きを買[か]います。|Beli takoyaki di yatai."],
    ["Kios dango", "だんご", [[62.7, 62.6, 2.9, 4.9]], "Dango adalah bola tepung beras yang ditusuk. Pepatah 花より団子 (hana yori dango) artinya lebih suka dango daripada bunga: orang yang memilih makanan daripada pemandangan.", "食[た]べる|makan; 甘[あま]い|manis; 一本[いっぽん]|satu tusuk", "だんごを三本[さんぼん]ください。|Minta tiga tusuk dango."],
    SAKURA([[52.7, 63.0, 3.7, 7.7], [60.2, 55.2, 3.4, 6.9], [54.9, 45.9, 3.4, 4.9], [54.0, 41.4, 3.8, 5.6], [59.9, 36.7, 3.5, 6.4], [52.6, 11.6, 3.0, 6.0], [56.9, 12.0, 3.1, 6.0], [62.1, 13.4, 2.8, 5.7], [39.4, 42.2, 4.2, 7.4], [45.2, 63.5, 4.1, 7.5], [46.0, 69.7, 4.3, 8.8], [45.4, 77.1, 4.3, 8.7], [47.6, 83.1, 4.3, 7.9], [39.5, 86.8, 4.1, 8.1], [27.8, 88.3, 3.7, 7.5], [22.2, 92.8, 3.8, 7.4], [10.7, 84.8, 3.6, 6.9], [10.7, 72.9, 3.7, 6.9], [10.1, 60.9, 3.5, 6.9]]),
    MATSU([[27.2, 56.1, 3.0, 5.6], [35.6, 55.3, 2.7, 5.4]]), LENTERA([[47.6, 33.7, 0.9, 3.2], [47.6, 38.3, 0.9, 3.2], [44.6, 33.7, 0.9, 3.2], [44.6, 38.3, 0.9, 3.2], [41.6, 33.7, 0.9, 3.2], [36.6, 33.7, 0.9, 3.2], [33.5, 33.7, 0.9, 3.2], [33.5, 38.3, 0.9, 3.2], [36.3, 63.7, 1.0, 3.4], [36.3, 57.5, 0.9, 3.4], [39.4, 63.7, 1.0, 3.4], [39.4, 57.5, 0.9, 3.4]]),
    LAMPU([[53.4, 57.1, 0.9, 6.8], [54.4, 37.0, 0.8, 3.8], [59.1, 42.3, 0.8, 6.8], [57.5, 12.4, 0.7, 6.1], [67.6, 18.6, 0.7, 6.2], [47.4, 29.4, 0.8, 6.4], [40.5, 57.6, 0.9, 6.9], [42.3, 68.5, 0.9, 7.3], [41.3, 84.0, 1.0, 7.6], [70.2, 52.8, 0.9, 4.6], [12.3, 47.1, 1.0, 6.8], [70.2, 68.9, 0.9, 7.2]]),
    BANGKU([[53.6, 56.3, 2.6, 2.0], [42.7, 77.3, 1.9, 2.4], [34.4, 90.2, 3.0, 2.5]]),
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
  kebun: { "お土産屋": "Toko oleh-oleh お土産", "パンダ": "Panda パンダ", "象": "Gajah ゾウ", "猿": "Gunung monyet サル山", "白熊": "Beruang kutub ホッキョクグマ", "虎": "Harimau トラ", "ゴリラ": "Gorila ゴリラ", "ペンギン": "Penguin ペンギン", "ハシビロコウ": "Burung shoebill ハシビロコウ", "フラミンゴ": "Flamingo フラミンゴ", "きりん": "Jerapah & zebra キリン・シマウマ", "しまうま": "Jerapah & zebra キリン・シマウマ", "かば": "Kuda nil & badak カバ・サイ", "さい": "Kuda nil & badak カバ・サイ", "ペリカン": "Kolam pelikan ペリカン", "山羊": "Kebun binatang anak こども動物園", "東照宮": "Kuil Toshogu 上野東照宮", "正門": "Ke Taman Ueno 上野公園", "両生爬虫類館": "Rumah reptil 両生爬虫類館", "橋": "Jembatan Isoppu いそっぷ橋", "バス停": "Halte bus" },
  tokyotower: { "東京タワー": "Tokyo Tower 東京タワー", "増上寺": "Kuil Zojoji 増上寺", "喫茶店": "Kafe 喫茶店", "お土産屋": "Toko oleh-oleh お土産", "クレープ": "Kios krep クレープ", "鯉のぼり": "Koinobori こいのぼり", "バス停": "Halte bus" },
  ueno: { "弁天堂": "Balai Benten 弁天堂", "貸しボート": "Sewa perahu 貸ボート", "蓮": "Teratai 蓮", "西郷隆盛像": "Patung Saigo 西郷隆盛像", "国立博物館": "Museum Nasional 国立博物館", "シロナガスクジラ": "Paus biru シロナガスクジラ", "動物園": "Kebun binatang Ueno 上野動物園", "パンダ": "Panda パンダ", "東照宮": "Kuil Toshogu 上野東照宮", "清水観音堂": "Kiyomizu Kannon-do 清水観音堂", "西洋美術館": "Museum Seni Barat 西洋美術館", "上野駅": "Stasiun Ueno 上野駅", "アメ横": "Jalan ke Ameyoko アメ横", "噴水": "Alun-alun air mancur 噴水", "屋台": "Yatai 屋台", "だんご": "Warung dango", "バス停": "Halte bus" },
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
