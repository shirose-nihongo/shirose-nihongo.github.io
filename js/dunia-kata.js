/* =====================================================================
 * DUNIA: benda yang bisa diketuk. Kamera mendekat ke bendanya, lalu muncul kartu: apa itu, cara baca, arti, contoh kalimat.
 *
 * MENAMBAH BENDA: tambah satu baris di KATA[<id scene>]; titik putih, zoom, kartu, dan tombol geser muncul sendiri.
 * Tempat baru: tambah kunci baru di KATA dengan id yang sama seperti di SCENES (js/dunia.js).
 *   k      : kotak benda dalam persen gambar peta [kiri, atas, lebar, tinggi]; boleh lebih dari satu (sepasang bantal, dll.)
 *   jp     : tulisan Jepang, furigana dalam kurung siku sesudah kanjinya: 冷蔵庫[れいぞうこ]
 *   baca   : romaji;  arti : arti singkat;  apa : penjelasan 1-2 kalimat
 *   contoh : [kalimat Jepang, romaji, arti]; romaji boleh "" kalau kalimatnya sudah berfurigana
 *   kata   : (opsional) kata terkait [[tulisan Jepang, arti], ...];  lantai : (opsional) 1 = diinjak, hanya titik penandanya yang bisa diketuk
 *   ke     : (opsional) label titik di SCENES: papan namanya membuka kartu ini, dan kartu diberi tombol jalan ke sana
 * Benda yang bertumpuk: yang kotaknya paling kecil yang terpilih. Sesudah menambah, jalankan tools/test-dunia-kata.mjs.
 * ===================================================================== */
import { TAMAN } from "./dunia-kata-taman.js?v=20261230a";   // Ueno, Sudou Kouen, Tokyo Tower

export const KATA = {
  ...TAMAN,
  kamar: [
    { k: [[21.9, 14.4, 6.1, 7.3]], jp: "絵[え]", baca: "e", arti: "lukisan", apa: "Gambar Gunung Fuji (富士山, Fujisan) yang dipajang di dinding. 絵 dipakai untuk gambar atau lukisan, bukan foto.", contoh: ["壁に絵をかけます。", "Kabe ni e o kakemasu.", "Saya menggantung lukisan di dinding."] },
    { k: [[29.4, 13.7, 4.6, 8.8]], jp: "ポスター", baca: "posutā", arti: "poster", apa: "Tulisannya 合格 (gōkaku), artinya lulus. Target seperti ini sering ditempel di dinding supaya semangat belajar.", contoh: ["N2に合格したいです。", "Enu-tsū ni gōkaku shitai desu.", "Saya ingin lulus N2."] },
    { k: [[34.0, 13.7, 1.9, 3.1]], jp: "時計[とけい]", baca: "tokei", arti: "jam", apa: "Jam sebagai benda. Jam dinding disebut 壁時計 (kabedokei), jam tangan 腕時計 (udedokei).", contoh: ["時計を見てください。", "Tokei o mite kudasai.", "Tolong lihat jamnya."] },
    { k: [[37.1, 12.5, 6.2, 3.3]], jp: "エアコン", baca: "eakon", arti: "AC", apa: "Dari kata Inggris air conditioner. AC di Jepang biasanya punya mode dingin 冷房 (reibō) dan mode hangat 暖房 (danbō).", contoh: ["エアコンをつけてもいいですか。", "Eakon o tsukete mo ii desu ka.", "Boleh saya nyalakan AC-nya?"] },
    { k: [[36.2, 15.8, 8.4, 5.5]], jp: "メモ", baca: "memo", arti: "catatan kecil", apa: "Kertas pengingat yang ditempel di papan. Mencatat hal penting disebut メモを取る (memo o toru).", contoh: ["仕事の前にメモを取ります。", "Shigoto no mae ni memo o torimasu.", "Saya mencatat sebelum bekerja."] },
    { k: [[46.2, 16.7, 3.0, 6.2]], jp: "カレンダー", baca: "karendā", arti: "kalender", apa: "Halaman yang terbuka 12月 (jūni-gatsu), Desember. Nama bulan di Jepang cukup angka ditambah 月.", contoh: ["カレンダーに予定を書きます。", "Karendā ni yotei o kakimasu.", "Saya menulis jadwal di kalender."] },
    { k: [[50.1, 14.4, 2.1, 11.7], [62.2, 14.4, 2.1, 11.9]], jp: "カーテン", baca: "kāten", arti: "gorden", apa: "Kain penutup jendela. Membukanya 開ける (akeru), menutupnya 閉める (shimeru).", contoh: ["夜はカーテンを閉めます。", "Yoru wa kāten o shimemasu.", "Malam hari saya menutup gorden."] },
    { k: [[52.2, 14.6, 10.1, 7.0]], jp: "窓[まど]", baca: "mado", arti: "jendela", apa: "Kursi dekat jendela di kereta atau pesawat disebut 窓側 (madogawa).", contoh: ["暑いですから、窓を開けましょう。", "Atsui desu kara, mado o akemashō.", "Karena panas, ayo buka jendela."] },
    { k: [[53.9, 21.6, 6.8, 7.5]], jp: "テレビ", baca: "terebi", arti: "televisi", apa: "Singkatan dari television. Menyalakan TV: つける (tsukeru). Mematikan: 消す (kesu).", contoh: ["テレビで日本語を勉強します。", "Terebi de Nihongo o benkyō shimasu.", "Saya belajar bahasa Jepang lewat TV."], ke: "TV & konsol game" },
    { k: [[60.6, 27.1, 1.9, 2.6]], jp: "ゲーム機[き]", baca: "gēmuki", arti: "konsol game", apa: "Mesin untuk bermain game di TV. 機 berarti mesin, sama seperti di 洗濯機 (mesin cuci).", contoh: ["新しいゲーム機が欲しいです。", "Atarashii gēmuki ga hoshii desu.", "Saya ingin konsol game baru."] },
    { k: [[53.9, 33.4, 2.9, 3.7], [57.9, 33.4, 2.9, 3.7]], jp: "コントローラー", baca: "kontorōrā", arti: "stik game", apa: "Alat untuk mengendalikan permainan. Di sini ada dua, jadi bisa main berdua.", contoh: ["コントローラーを貸してください。", "Kontorōrā o kashite kudasai.", "Tolong pinjamkan stik game-nya."] },
    { k: [[51.8, 29.9, 10.8, 3.5]], jp: "テレビ台[だい]", baca: "terebi-dai", arti: "meja TV", apa: "Lemari rendah tempat TV. 台 berarti alas atau meja tempat menaruh sesuatu.", contoh: ["テレビ台の下に引き出しがあります。", "Terebi-dai no shita ni hikidashi ga arimasu.", "Di bagian bawah meja TV ada laci."] },
    { k: [[42.3, 22.1, 3.1, 3.7]], jp: "本[ほん]", baca: "hon", arti: "buku", apa: "Buku dihitung dengan 冊 (satsu): 一冊 (issatsu), 二冊 (nisatsu), 三冊 (sansatsu).", contoh: ["本を三冊買いました。", "Hon o sansatsu kaimashita.", "Saya membeli tiga buku."] },
    { k: [[35.4, 21.1, 1.9, 4.5]], jp: "電気[でんき]スタンド", baca: "denki sutando", arti: "lampu belajar", apa: "Lampu yang ditaruh di meja. 電気 berarti listrik, tetapi sehari-hari juga dipakai untuk menyebut lampu.", contoh: ["寝る前に電気を消します。", "Neru mae ni denki o keshimasu.", "Saya mematikan lampu sebelum tidur."] },
    { k: [[37.5, 22.0, 3.6, 5.8]], jp: "パソコン", baca: "pasokon", arti: "komputer", apa: "Singkatan dari personal computer. Laptop disebut ノートパソコン (nōto pasokon).", contoh: ["パソコンでレポートを書きます。", "Pasokon de repōto o kakimasu.", "Saya menulis laporan dengan komputer."] },
    { k: [[35.5, 26.1, 2.0, 1.5]], jp: "ノート", baca: "nōto", arti: "buku tulis", apa: "Dari kata Inggris notebook. Di Jepang artinya buku tulis, bukan laptop.", contoh: ["ノートに漢字を書きます。", "Nōto ni kanji o kakimasu.", "Saya menulis kanji di buku tulis."] },
    { k: [[41.6, 26.0, 0.8, 1.6]], jp: "マグカップ", baca: "magukappu", arti: "mug", apa: "Cangkir besar bergagang untuk kopi atau minuman hangat. Gelas biasa disebut コップ (koppu).", contoh: ["マグカップでコーヒーを飲みます。", "Magukappu de kōhī o nomimasu.", "Saya minum kopi dengan mug."] },
    { k: [[37.5, 29.3, 3.4, 8.9]], jp: "椅子[いす]", baca: "isu", arti: "kursi", apa: "Sering ditulis hiragana saja: いす. Kursi dihitung dengan 脚 (kyaku).", contoh: ["椅子に座ってください。", "Isu ni suwatte kudasai.", "Silakan duduk di kursi."] },
    { k: [[34.6, 24.2, 11.6, 10.6]], jp: "机[つくえ]", baca: "tsukue", arti: "meja belajar", apa: "Meja untuk belajar atau bekerja. Meja makan disebut テーブル (tēburu).", contoh: ["机の上に本があります。", "Tsukue no ue ni hon ga arimasu.", "Ada buku di atas meja."], ke: "Meja belajar" },
    { k: [[42.4, 28.9, 3.1, 5.2]], jp: "引[ひ]き出[だ]し", baca: "hikidashi", arti: "laci", apa: "Dari 引く (hiku, menarik) dan 出す (dasu, mengeluarkan): bagian yang ditarik keluar.", contoh: ["はさみは引き出しの中です。", "Hasami wa hikidashi no naka desu.", "Guntingnya ada di dalam laci."] },
    { k: [[32.6, 25.0, 2.5, 8.0]], jp: "観葉植物[かんようしょくぶつ]", baca: "kan'yō shokubutsu", arti: "tanaman hias daun", apa: "Tanaman yang dipelihara untuk dinikmati daunnya. Potnya disebut 植木鉢 (uekibachi).", contoh: ["毎朝、植物に水をやります。", "Maiasa, shokubutsu ni mizu o yarimasu.", "Setiap pagi saya menyiram tanaman."] },
    { k: [[49.8, 27.0, 1.1, 1.9]], jp: "コンセント", baca: "konsento", arti: "stopkontak", apa: "Listrik rumah di Jepang 100 volt dan lubangnya pipih. Alat dari Indonesia biasanya perlu adaptor colokan.", contoh: ["コンセントはどこにありますか。", "Konsento wa doko ni arimasu ka.", "Stopkontaknya ada di mana?"] },
    { k: [[17.9, 23.6, 13.7, 21.0]], jp: "ベッド", baca: "beddo", arti: "tempat tidur", apa: "Tempat tidur gaya Barat. Banyak orang Jepang juga tidur di 布団 (futon) yang digelar di lantai.", contoh: ["ベッドで寝ます。", "Beddo de nemasu.", "Saya tidur di tempat tidur."], ke: "Kasur" },
    { k: [[20.7, 25.2, 4.0, 3.9], [26.1, 25.2, 4.0, 3.4]], jp: "枕[まくら]", baca: "makura", arti: "bantal", apa: "Bantal untuk tidur. Bantal duduk namanya lain: 座布団 (zabuton).", contoh: ["この枕は柔らかいです。", "Kono makura wa yawarakai desu.", "Bantal ini empuk."] },
    { k: [[17.9, 30.4, 13.3, 10.7]], jp: "布団[ふとん]", baca: "futon", arti: "selimut tebal, kasur lipat", apa: "布団 bisa berarti kasur lipat (敷布団, shikibuton) atau selimut tebal (掛け布団, kakebuton). Yang ada di sini selimutnya.", contoh: ["寒いので布団をかけます。", "Samui node futon o kakemasu.", "Karena dingin, saya memakai selimut."] },
    { k: [[27.1, 27.8, 3.2, 4.4]], jp: "猫[ねこ]", baca: "neko", arti: "kucing", apa: "Suara kucing dalam bahasa Jepang: ニャー (nyā). Hewan kecil dihitung dengan 匹 (hiki): 一匹 (ippiki).", contoh: ["猫がベッドで寝ています。", "Neko ga beddo de nete imasu.", "Kucingnya sedang tidur di tempat tidur."] },
    { k: [[14.7, 40.9, 7.0, 21.3]], jp: "服[ふく]", baca: "fuku", arti: "baju, pakaian", apa: "Atasan dan bawahan sama-sama 服, tetapi kata memakainya beda: baju 着る (kiru), celana はく (haku).", contoh: ["毎朝、服を選びます。", "Maiasa, fuku o erabimasu.", "Setiap pagi saya memilih baju."], ke: "Lemari · Ganti baju" },
    { k: [[26.4, 58.0, 3.0, 2.7], [30.4, 58.0, 3.0, 2.7]], jp: "ダンベル", baca: "danberu", arti: "dumbel, barbel kecil", apa: "Alat latihan otot. Latihan otot disebut 筋トレ (kintore), singkatan dari 筋力トレーニング.", contoh: ["ダンベルは重いです。", "Danberu wa omoi desu.", "Dumbelnya berat."] },
    { k: [[24.9, 61.7, 13.2, 6.6]], jp: "ヨガマット", baca: "yoga matto", arti: "matras yoga", apa: "Alas untuk yoga, peregangan, atau push up supaya badan tidak sakit kena lantai.", contoh: ["マットの上で運動します。", "Matto no ue de undō shimasu.", "Saya berolahraga di atas matras."] },
    { k: [[24.9, 58.0, 13.2, 10.2]], jp: "運動[うんどう]", baca: "undō", arti: "olahraga, gerak badan", apa: "運動 berarti menggerakkan badan. Cabang olahraga seperti sepak bola biasanya disebut スポーツ (supōtsu).", contoh: ["毎日運動しています。", "Mainichi undō shite imasu.", "Saya berolahraga setiap hari."], ke: "Olahraga" },
    { k: [[17.4, 63.2, 6.0, 15.0]], jp: "スーツケース", baca: "sūtsukēsu", arti: "koper", apa: "Koper untuk bepergian. Barang bawaan secara umum disebut 荷物 (nimotsu).", contoh: ["スーツケースに服を入れます。", "Sūtsukēsu ni fuku o iremasu.", "Saya memasukkan baju ke koper."] },
    { k: [[45.0, 48.3, 12.7, 14.0]], jp: "こたつ", baca: "kotatsu", arti: "meja penghangat", apa: "Meja rendah berselimut dengan pemanas di bawahnya. Pada musim dingin, orang duduk dengan kaki di dalam こたつ.", contoh: ["冬はこたつが暖かいです。", "Fuyu wa kotatsu ga atatakai desu.", "Di musim dingin kotatsu terasa hangat."] },
    { k: [[47.1, 48.3, 3.4, 4.0]], jp: "みかん", baca: "mikan", arti: "jeruk mandarin", apa: "Jeruk manis yang mudah dikupas. Makan みかん di こたつ adalah suasana khas musim dingin Jepang.", contoh: ["みかんを一つどうぞ。", "Mikan o hitotsu dōzo.", "Silakan ambil satu jeruk."] },
    { k: [[50.5, 48.9, 5.5, 3.8]], jp: "予定帳[よていちょう]", baca: "yoteichō", arti: "buku jadwal", apa: "予定 berarti rencana, 帳 berarti buku catatan. Buku agenda juga sering disebut 手帳 (techō).", contoh: ["明日の予定は何ですか。", "Ashita no yotei wa nan desu ka.", "Apa rencana besok?"], ke: "Buku jadwal" },
    { k: [[47.2, 52.9, 1.2, 2.1], [53.7, 52.1, 1.2, 2.1]], jp: "湯[ゆ]のみ", baca: "yunomi", arti: "cangkir teh Jepang", apa: "Cangkir tanpa gagang untuk teh hijau. Cara sopan memegangnya memakai dua tangan.", contoh: ["湯のみでお茶を飲みます。", "Yunomi de ocha o nomimasu.", "Saya minum teh dengan cangkir Jepang."] },
    { k: [[39.1, 54.0, 4.3, 5.1], [59.2, 54.0, 4.2, 5.1]], jp: "座布団[ざぶとん]", baca: "zabuton", arti: "bantal duduk", apa: "Alas duduk di lantai atau tatami. Saat bertamu, duduklah setelah dipersilakan.", contoh: ["座布団にどうぞ。", "Zabuton ni dōzo.", "Silakan duduk di bantal duduk."] },
    { k: [[42.1, 48.4, 18.4, 17.3]], jp: "畳[たたみ]", baca: "tatami", arti: "tikar tatami", apa: "Alas lantai tradisional dari anyaman rumput igusa. Jangan diinjak dengan sepatu atau sandal rumah.", contoh: ["畳の部屋が好きです。", "Tatami no heya ga suki desu.", "Saya suka ruangan bertatami."] },
    { k: [[44.5, 77.8, 11.1, 6.2]], jp: "玄関[げんかん]マット", baca: "genkan matto", arti: "keset pintu masuk", apa: "玄関 adalah area pintu masuk tempat melepas sepatu. Tulisannya おかえり (okaeri), ucapan untuk orang yang baru pulang.", contoh: ["「ただいま。」「おかえり。」", "\"Tadaima.\" \"Okaeri.\"", "\"Aku pulang.\" \"Selamat datang.\""] },
    { k: [[58.6, 73.2, 8.8, 7.4]], jp: "靴箱[くつばこ]", baca: "kutsubako", arti: "rak sepatu", apa: "Di Jepang sepatu dilepas di pintu masuk lalu disimpan di sini. Sebutan lainnya 下駄箱 (getabako).", contoh: ["靴を靴箱に入れてください。", "Kutsu o kutsubako ni irete kudasai.", "Tolong masukkan sepatu ke rak."] },
    { k: [[61.0, 73.3, 1.8, 3.3], [65.3, 73.3, 1.8, 3.2], [58.8, 77.2, 1.8, 2.6], [63.1, 77.2, 1.7, 2.6]], jp: "靴[くつ]", baca: "kutsu", arti: "sepatu", apa: "Dihitung per pasang dengan 足 (soku): 一足 (issoku). Memakainya はく (haku), melepasnya 脱ぐ (nugu).", contoh: ["ここで靴を脱いでください。", "Koko de kutsu o nuide kudasai.", "Tolong lepas sepatu di sini."] },
    { k: [[67.8, 68.5, 1.1, 10.4]], jp: "傘[かさ]", baca: "kasa", arti: "payung", apa: "Yang bening disebut ビニール傘 (binīru-gasa). Murah dan mudah dibeli di konbini saat hujan mendadak.", contoh: ["雨ですから、傘を持って行きます。", "Ame desu kara, kasa o motte ikimasu.", "Karena hujan, saya membawa payung."] },
    { k: [[77.3, 62.9, 9.9, 14.6]], jp: "水槽[すいそう]", baca: "suisō", arti: "akuarium", apa: "Wadah kaca untuk memelihara ikan. Tempat wisata akuarium namanya lain: 水族館 (suizokukan).", contoh: ["水槽の水を替えます。", "Suisō no mizu o kaemasu.", "Saya mengganti air akuarium."], ke: "Akuarium 水槽" },
    { k: [[79.0, 69.1, 1.6, 1.7], [82.2, 70.3, 1.6, 1.5], [84.4, 68.4, 1.7, 1.6]], jp: "魚[さかな]", baca: "sakana", arti: "ikan", apa: "Ikan hidup dihitung dengan 匹 (hiki): 三匹 (sanbiki). Ikan mas hias disebut 金魚 (kingyo).", contoh: ["魚が三匹います。", "Sakana ga sanbiki imasu.", "Ada tiga ekor ikan."] },
    { k: [[76.9, 52.6, 4.5, 5.6], [81.8, 52.6, 4.5, 5.6]], jp: "写真[しゃしん]", baca: "shashin", arti: "foto", apa: "Yang kiri gerbang 鳥居 (torii), yang kanan pemandangan kota. Mengambil foto: 写真を撮る (shashin o toru).", contoh: ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya ambil foto?"], ke: "Foto-foto Jepang" },
    { k: [[76.2, 58.2, 10.2, 6.2]], jp: "棚[たな]", baca: "tana", arti: "rak", apa: "Tempat menaruh atau memajang barang. Rak buku disebut 本棚 (hondana).", contoh: ["棚に写真を飾ります。", "Tana ni shashin o kazarimasu.", "Saya memajang foto di rak."] },
    { k: [[79.1, 39.1, 5.5, 13.2]], jp: "洗濯機[せんたくき]", baca: "sentakuki", arti: "mesin cuci", apa: "洗濯 berarti mencuci pakaian, 機 berarti mesin. Dalam percakapan sering terdengar sentakki.", contoh: ["洗濯機の使い方を教えてください。", "Sentakuki no tsukaikata o oshiete kudasai.", "Tolong ajari cara memakai mesin cuci."] },
    { k: [[80.6, 41.4, 3.4, 2.5]], jp: "洗濯物[せんたくもの]", baca: "sentakumono", arti: "cucian", apa: "Pakaian yang akan atau sudah dicuci. Menjemurnya: 干す (hosu).", contoh: ["洗濯物を干します。", "Sentakumono o hoshimasu.", "Saya menjemur cucian."] },
    { k: [[78.3, 24.1, 5.3, 17.8]], jp: "冷蔵庫[れいぞうこ]", baca: "reizōko", arti: "kulkas", apa: "Tempat menyimpan makanan supaya dingin. Bagian pembekunya disebut 冷凍庫 (reitōko).", contoh: ["牛乳を冷蔵庫に入れます。", "Gyūnyū o reizōko ni iremasu.", "Saya memasukkan susu ke kulkas."] },
    { k: [[81.8, 29.1, 1.1, 6.4]], jp: "磁石[じしゃく]", baca: "jishaku", arti: "magnet", apa: "Dipakai menempelkan catatan di kulkas. Magnet hiasan juga sering disebut マグネット (magunetto).", contoh: ["磁石でメモを貼ります。", "Jishaku de memo o harimasu.", "Saya menempel catatan dengan magnet."] },
    { k: [[76.0, 21.5, 3.6, 5.4]], jp: "電子[でんし]レンジ", baca: "denshi renji", arti: "microwave", apa: "Sering disingkat レンジ. Memanaskan makanan dengannya punya kata sendiri: チンする (chin suru), dari bunyi \"ting\".", contoh: ["お弁当を電子レンジで温めます。", "O-bentō o denshi renji de atatamemasu.", "Saya menghangatkan bento dengan microwave."] },
    { k: [[70.6, 24.4, 4.6, 3.0]], jp: "コンロ", baca: "konro", arti: "kompor", apa: "Kompor gas disebut ガスコンロ (gasu konro). Setelah memasak, pastikan apinya sudah mati.", contoh: ["コンロの火を消してください。", "Konro no hi o keshite kudasai.", "Tolong matikan api kompornya."] },
    { k: [[70.8, 23.0, 2.2, 3.6]], jp: "鍋[なべ]", baca: "nabe", arti: "panci", apa: "鍋 juga nama masakan: rebusan sepanci yang dimakan bersama saat musim dingin.", contoh: ["鍋でスープを作ります。", "Nabe de sūpu o tsukurimasu.", "Saya membuat sup dengan panci."] },
    { k: [[73.1, 24.4, 2.0, 2.3]], jp: "フライパン", baca: "furaipan", arti: "wajan datar", apa: "Wajan untuk menggoreng atau menumis. Menumis: 炒める (itameru). Memanggang: 焼く (yaku).", contoh: ["フライパンで卵を焼きます。", "Furaipan de tamago o yakimasu.", "Saya menggoreng telur di wajan."] },
    { k: [[64.8, 24.5, 4.2, 2.7]], jp: "流[なが]し", baca: "nagashi", arti: "bak cuci piring", apa: "Dari 流す (nagasu, mengalirkan). Sering juga disebut シンク (shinku).", contoh: ["流しで皿を洗います。", "Nagashi de sara o araimasu.", "Saya mencuci piring di bak cuci."] },
    { k: [[66.5, 21.5, 1.1, 3.9]], jp: "蛇口[じゃぐち]", baca: "jaguchi", arti: "keran", apa: "Kanjinya unik: 蛇 (ular) dan 口 (mulut). Air keran di Jepang umumnya aman diminum.", contoh: ["蛇口を閉めてください。", "Jaguchi o shimete kudasai.", "Tolong tutup kerannya."] },
    { k: [[65.5, 25.2, 1.4, 1.4]], jp: "皿[さら]", baca: "sara", arti: "piring", apa: "Dihitung dengan 枚 (mai) seperti benda tipis lain: 一枚 (ichimai), 二枚 (nimai).", contoh: ["皿を二枚取ってください。", "Sara o nimai totte kudasai.", "Tolong ambilkan dua piring."] },
    { k: [[65.8, 13.8, 16.1, 7.6]], jp: "戸棚[とだな]", baca: "todana", arti: "lemari berpintu", apa: "棚 (tana) adalah rak terbuka. Kalau ada pintunya (戸, to), namanya 戸棚.", contoh: ["コップは戸棚の中にあります。", "Koppu wa todana no naka ni arimasu.", "Gelasnya ada di dalam lemari."] },
    { k: [[63.6, 23.6, 15.1, 11.6]], jp: "台所[だいどころ]", baca: "daidokoro", arti: "dapur", apa: "Tempat memasak. Kata serapannya キッチン (kitchin) juga umum dipakai.", contoh: ["台所で料理をします。", "Daidokoro de ryōri o shimasu.", "Saya memasak di dapur."], ke: "Dapur" },
  ],
};

/** Benda di titik (x, y) persen. minW/minH: ukuran sentuh terkecil dalam persen, supaya benda mungil tetap kena jari. Hasil [indeks benda, indeks kotak] atau null. */
export function kataDi(scene, x, y, minW = 0, minH = 0) {
  let hasil = null, luas = Infinity;
  (KATA[scene] || []).forEach((b, i) => b.k.forEach(([l, t, w, h], j) => {
    if (b.lantai) { if (b.ke) return; l += w / 2; t += h / 2; w = h = 0; }   // lantai tetap untuk berjalan
    const px = Math.max(0, minW - w) / 2, py = Math.max(0, minH - h) / 2;
    if (x >= l - px && x <= l + w + px && y >= t - py && y <= t + h + py && w * h < luas) { luas = w * h; hasil = [i, j]; }
  }));
  return hasil;
}
/** 冷蔵庫[れいぞうこ] -> れいぞうこ (untuk suara, supaya kanjinya tidak salah dibaca) */
export const kana = (jp) => jp.replace(/[\u4e00-\u9fff々]+\[([\u3040-\u309f]+)\]/gu, "$1");
/** Kamera: benda (kotak persen) dipusatkan di ruang kosong layar yang tidak tertutup kartu. d = { sw, sh, vw, vh } dalam px. */
export function kamera([l, t, w, h], d) {
  const samping = d.vw >= 700 || d.vw > d.vh;   // layar lebar: kartu di kanan; HP tegak: kartu di bawah
  const rw = d.vw * (samping ? .54 : 1), rh = d.vh * (samping ? 1 : .46);
  const s = Math.min(4.5, rw * .6 / (w / 100 * d.sw), rh * .6 / (h / 100 * d.sh));
  const cx = (l + w / 2) / 100 * d.sw, cy = (t + h / 2) / 100 * d.sh;
  return { s, tx: rw / 2 - d.sw / 2 - s * (cx - d.sw / 2), ty: rh / 2 - d.sh / 2 - s * (cy - d.sh / 2) };   // titik pusat skala = tengah peta
}
