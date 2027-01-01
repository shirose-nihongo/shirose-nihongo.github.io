/* =====================================================================
 * Kartu kosakata untuk semua titik Dunia (papan nama, pintu, kapal, bos) + benda lain di Sendagi, Pasar, dan ruangannya.
 * Mesin zoom dan kartunya ada di dunia-kata.js; berkas ini hanya mengisi KATA untuk titik yang belum punya kartu di sana.
 *
 * TEMPAT BARU: tiap titik baru di SCENES (dunia.js) otomatis dapat kartu dari papan nama + kalimatnya. Penjelasannya: satu baris di KOSA,
 * kunci = label titik tanpa ikon dan tanpa tulisan Jepang di belakangnya. Kalau belum ditulis, tools/test-dunia-kata.mjs gagal sebagai pengingat.
 *   KOSA  : [penjelasan, "kata Jepang|arti; ...", "contoh kalimat|arti", tulisan Jepang bila beda dari papan namanya (dunia-label.js)]
 *   KOTAK : letak bendanya di gambar [kiri, atas, lebar, tinggi] persen; tanpa ini kamera menuju sekitar titiknya
 *   LAIN  : benda tanpa titik, [arti, tulisan Jepang, kotak, penjelasan, kata, contoh]
 * Furigana dalam kurung siku sesudah kanjinya: 冷蔵庫[れいぞうこ]. Titik "info" memakai kalimat `kata` miliknya, jadi contoh boleh kosong.
 * ===================================================================== */
import { KOSA_GEDUNG } from "./dunia-gedung.js?v=tokyo3";
import { JP, labelId } from "./dunia-label.js?v=tokyo3";
import { SARANA } from "./dunia-sarana.js?v=20261239a";
import { romaji } from "./dunia-kata-taman.js?v=tokyo3";

const KELUAR = ["Deguchi artinya pintu keluar. Tulisan 出口 ada di stasiun, toko, dan gedung mana pun di Jepang, jadi ini salah satu kanji pertama yang wajib kamu kenali.", "入口[いりぐち]|pintu masuk; 出[で]る|keluar; 外[そと]|luar", "出口[でぐち]はどこですか。|Pintu keluarnya di mana?"];
const RUANG = (lv, isi) => [`Kyōshitsu artinya ruang kelas. Ruangan ini untuk belajar ${lv}: ${isi}`, "机[つくえ]|meja; 先生[せんせい]|guru; 勉強[べんきょう]|belajar", "教室[きょうしつ]に入[はい]ってください。|Silakan masuk ke kelas.", "教室[きょうしつ]"];

const KOSA = {
  ...KOSA_GEDUNG, ...SARANA.KOSA,
  "Ke Nezu": ["Nezu adalah kawasan di selatan Sendagi, terkenal dengan Kuil Nezu dan deretan torii merahnya. Di peta ini ada rumah sakit, pemadam kebakaran, dan kantor pos.", "神社[じんじゃ]|kuil Shinto; 病院[びょういん]|rumah sakit; 歩[ある]く|berjalan kaki", "根津[ねづ]まで歩[ある]いて行[い]きます。|Saya pergi ke Nezu dengan berjalan kaki.", "根津[ねづ]"],
  "Pachinko": ["Permainan bola logam yang sangat ramai dan berisik. Umur di bawah 18 tahun dilarang masuk, dan uang bisa cepat habis.", "音[おと]|suara; 玉[たま]|bola; お金[かね]|uang", "ここは音[おと]が大[おお]きいです。|Di sini suaranya keras."],
  "Diskotik": ["Di Jepang disebut クラブ (kurabu). Kebanyakan hanya untuk umur 20 tahun ke atas, dan kartu identitas diperiksa di pintu masuk.", "踊[おど]る|menari; 音楽[おんがく]|musik; 終電[しゅうでん]|kereta terakhir", "友達[ともだち]と踊[おど]りました。|Saya menari bersama teman."],
  // Akihabara
  "Game center": ["Tempat main mesin capit, game musik, dan foto stiker. Kebanyakan mesin memakai koin 100 yen.", "ゲーム|game; 遊[あそ]ぶ|bermain; 百円[ひゃくえん]|seratus yen", ""],
  "Toko elektronik": ["Kaden artinya alat elektronik rumah, seperti TV dan kulkas. Turis bisa belanja bebas pajak di toko besar kalau membawa paspor.", "カメラ|kamera; 安[やす]い|murah; 買[か]う|membeli", ""],
  "Toko manga": ["Manga artinya komik. Banyak manga memakai furigana, jadi cocok untuk latihan membaca.", "本[ほん]|buku; 読[よ]む|membaca; おもしろい|seru, menarik", ""],
  "Komponen radio": ["Dulu daerah ini terkenal dengan kios radio. Sekarang masih ada toko kecil yang menjual kabel, lampu, dan baterai.", "ラジオ|radio; 電池[でんち]|baterai; 小[ちい]さい|kecil", ""],
  "Maid café": ["Kafe dengan pelayan berseragam maid. Tanya dulu sebelum memotret pelayannya.", "コーヒー|kopi; かわいい|lucu, imut; 写真[しゃしん]|foto", ""],
  "Stasiun Akihabara": ["Beberapa jalur kereta bertemu di sini. Papan 出口 menunjukkan jalan keluar.", "駅[えき]|stasiun; 電車[でんしゃ]|kereta; 出口[でぐち]|pintu keluar", ""],
  "Kios takoyaki": ["Bola tepung berisi gurita, makanan khas Osaka. Dalamnya panas sekali, jadi tunggu sebentar.", "たこ|gurita; 熱[あつ]い|panas; 食[た]べる|makan", ""],
  // Asakusa
  "Kaminarimon": ["Gerbang depan Kuil Sensoji. Namanya berarti Gerbang Petir. Lentera merahnya besar sekali.", "門[もん]|gerbang; 大[おお]きい|besar; 赤[あか]い|merah", ""],
  "Jalan Nakamise": ["Jalan belanja menuju kuil, penuh toko oleh-oleh dan camilan. Makan di depan tokonya, jangan sambil berjalan.", "店[みせ]|toko; お土産[みやげ]|oleh-oleh; 買[か]う|membeli", ""],
  "Kuil Sensoji": ["Kuil Buddha tertua di Tokyo. Huruf 寺 dibaca ji di nama kuil, tetapi kalau berdiri sendiri dibaca tera.", "お寺[てら]|kuil Buddha; 古[ふる]い|tua, lama; 人[ひと]|orang", ""],
  "Pagoda": ["Menara lima tingkat. Bangunan seperti ini ada di banyak kuil di Jepang.", "高[たか]い|tinggi; 五[ご]|lima; 見[み]る|melihat", ""],
  "Ramalan": ["Kertas ramalan nasib di kuil. Kalau hasilnya buruk, banyak orang mengikat kertasnya di tempat yang disediakan.", "紙[かみ]|kertas; いい|baik, bagus; 悪[わる]い|buruk", ""],
  "Toko senbei": ["Senbei adalah kerupuk beras panggang, biasanya rasa kecap asin.", "おいしい|enak; お茶[ちゃ]|teh; 食[た]べる|makan", ""],
  "Becak Jepang": ["Jinrikisha ditarik oleh orang yang berlari. Penariknya juga bercerita tentang tempat yang dilewati.", "乗[の]る|naik; 人[ひと]|orang; 道[みち]|jalan", ""],
  // Bandara Haneda
  "Kios kode QR": ["Sebelum terbang, isi data imigrasi dan bea cukai di situs Visit Japan Web. Hasilnya kode QR yang ditempelkan di kios dan loket.", "電話[でんわ]|ponsel, telepon; 名前[なまえ]|nama; 見[み]せる|memperlihatkan", "ここにQRコードをかざしてください。|Tempelkan kode QR-nya di sini."],
  "Imigrasi": ["Nyūkoku shinsa artinya pemeriksaan masuk negara. Petugas memeriksa paspor dan visa, mengambil sidik jari dan foto, lalu memberikan kartu izin tinggal (在留カード).", "指[ゆび]|jari; 在留[ざいりゅう]カード|kartu izin tinggal; 写真[しゃしん]|foto", "パスポートと在留資格認定証明書[ざいりゅうしかくにんていしょうめいしょ]を出[だ]してください。|Tolong keluarkan paspor dan sertifikat kelayakan izin tinggalnya."],
  "Pengambilan bagasi": ["Tempat mengambil koper. Cari nomor penerbanganmu di layar, lalu tunggu di ban berjalan yang sesuai.", "荷物[にもつ]|barang bawaan; 番号[ばんごう]|nomor; 取[と]る|mengambil", "私[わたし]の荷物[にもつ]がまだ出[で]てきません。|Bagasi saya belum keluar."],
  "Bea cukai": ["Zeikan artinya bea cukai. Daging, buah, dan tanaman tidak boleh dibawa masuk sembarangan, termasuk makanan olahan daging seperti rendang.", "肉[にく]|daging; 果物[くだもの]|buah; だめ|tidak boleh", "申告[しんこく]するものはありません。|Tidak ada barang yang perlu dilaporkan."],
  "Penjemput": ["Tōroku shien kikan artinya lembaga pendukung terdaftar. Lembaga ini membantu pekerja Tokutei Ginou: menjemput di bandara, mencari tempat tinggal, membuka rekening, dan mengurus dokumen.", "手伝[てつだ]う|membantu; 会[あ]う|bertemu; 住[す]む|tinggal", "空港[くうこう]まで迎[むか]えに来[き]てくれました。|Mereka datang menjemput saya di bandara."],
  "Kedatangan": ["Tōchaku artinya kedatangan. Di pintu ini kamu keluar setelah melewati imigrasi, mengambil bagasi, dan lewat bea cukai.", "荷物[にもつ]|barang bawaan, bagasi; 人[ひと]|orang; 会[あ]う|bertemu", "", "到着[とうちゃく]"],
  "Keberangkatan": ["Shuppatsu artinya keberangkatan. Untuk penerbangan internasional, datanglah sekitar dua sampai tiga jam sebelumnya.", "飛行機[ひこうき]|pesawat; パスポート|paspor; 行[い]く|pergi", "", "出発[しゅっぱつ]"],
  "Stasiun monorel": ["Monorēru adalah kereta satu rel. Dari Haneda, monorel berjalan sampai Hamamatsuchō di pusat Tokyo, tidak jauh dari Tokyo Tower.", "駅[えき]|stasiun; 電車[でんしゃ]|kereta; 切符[きっぷ]|tiket", "", "モノレール駅[えき]"],
  "Taksi": ["Pintu belakang taksi Jepang dibuka dan ditutup oleh sopirnya, jadi tidak perlu kamu pegang. Tip juga tidak perlu.", "車[くるま]|mobil; お金[かね]|uang; 止[と]まる|berhenti", "", "タクシー"],
  // Shibuya
  "Stasiun Shibuya": ["Salah satu stasiun tersibuk di Jepang. Kalau mau ke patung anjing, cari pintu keluar bertuliskan ハチ公口 (Hachikō-guchi).", "駅[えき]|stasiun; 人[ひと]|orang; 電車[でんしゃ]|kereta", "渋谷駅[しぶやえき]で電車[でんしゃ]に乗[の]ります。|Saya naik kereta di Stasiun Shibuya."],
  "Patung Hachiko": ["Hachikō adalah anjing Akita yang terus menunggu tuannya di stasiun selama hampir sepuluh tahun setelah tuannya meninggal. Sekarang patungnya jadi tempat janjian paling terkenal di Tokyo.", "犬[いぬ]|anjing; 待[ま]つ|menunggu; 会[あ]う|bertemu", ""],
  "Penyeberangan Shibuya": ["Saat lampu hijau, semua kendaraan berhenti dan orang menyeberang ke segala arah, termasuk menyilang. Karena itu disebut scramble, artinya campur aduk.", "渡[わた]る|menyeberang; 信号[しんごう]|lampu lalu lintas; 人[ひと]|orang", ""],
  "Shirose 100 · Belanja": ["Kaimono artinya belanja. Menara bulat di persimpangan Shibuya ini isinya toko baju anak muda. Tulisan 新春服 di papannya berarti baju tahun baru.", "服[ふく]|baju; 店[みせ]|toko; 新[あたら]しい|baru", "渋谷[しぶや]で服[ふく]を買[か]います。|Saya membeli baju di Shibuya."],
  "Kafe & Buku · Cerita": ["Kafe yang digabung dengan toko buku. Dari jendela atasnya orang suka menonton keramaian penyeberangan.", "本[ほん]|buku; 飲[の]み物[もの]|minuman; 読[よ]む|membaca", "カフェで本[ほん]を読[よ]みます。|Saya membaca buku di kafe."],
  "Toko Musik · Choukai": ["Ongaku artinya musik: 音 (suara) dan 楽 (senang). Di toko ini kamu bisa melatih pendengaran.", "歌[うた]|lagu; 聞[き]く|mendengar; 好[す]き|suka", "毎日[まいにち]音楽[おんがく]を聞[き]きます。|Saya mendengarkan musik setiap hari."],
  "Game Center": ["Tempat main mesin permainan, sering disingkat ゲーセン (gēsen). Mesin capit boneka disebut クレーンゲーム (kurēn gēmu).", "遊[あそ]ぶ|bermain; ゲーム|game; 百円[ひゃくえん]|seratus yen", "友達[ともだち]とゲームセンターで遊[あそ]びます。|Saya bermain di game center dengan teman."],
  "Gang ramen": ["Yokochō adalah gang kecil yang penuh tempat makan. Di gang ramen kamu bisa membandingkan rasa miso, shoyu, dan shio.", "おいしい|enak; 熱[あつ]い|panas; 塩[しお]|garam", ""],
  "Department store": ["Hyakkaten berarti toko seratus barang. Sehari-hari orang lebih sering menyebutnya デパート (depāto). Lantai bawah tanahnya biasanya penuh makanan dan disebut デパ地下 (depa-chika).", "階[かい]|lantai; 買[か]い物[もの]|belanja; 大[おお]きい|besar", ""],
  "Pos polisi": ["Kōban adalah pos polisi kecil di dekat stasiun dan perempatan. Tempat bertanya jalan, melapor barang hilang, atau menyerahkan barang temuan.", "お巡[まわ]りさん|pak polisi; 道[みち]|jalan; 聞[き]く|bertanya", ""],
  // Shinjuku
  "Stasiun Shinjuku": ["Tercatat di Guinness sebagai stasiun tersibuk di dunia, dengan sekitar 200 pintu keluar. Di papan ini tertulis 東口, pintu timur. Orang Jepang pun sering tersesat di sini.", "東[ひがし]|timur; 西[にし]|barat; 広[ひろ]い|luas", "新宿駅[しんじゅくえき]はとても大[おお]きいです。|Stasiun Shinjuku sangat besar."],
  "Gerbang Kabukicho": ["Kawasan hiburan malam terbesar di Tokyo: bioskop, karaoke, dan rumah makan. Namanya dari rencana membangun gedung kabuki yang akhirnya tidak jadi.", "夜[よる]|malam; 門[もん]|gerbang; 賑[にぎ]やか|ramai", ""],
  "Bioskop kaiju": ["Eigakan artinya bioskop: 映画 (film) ditambah 館 (gedung). Kaiju di atapnya terinspirasi monster raksasa yang mengintip dari atap hotel di Kabukicho.", "映画[えいが]|film; 席[せき]|kursi; 切符[きっぷ]|tiket", ""],
  "Kucing raksasa": ["Kyodai berarti raksasa. Layarnya melengkung di sudut gedung, jadi kucingnya kelihatan tiga dimensi dan seolah keluar dari layar, padahal cuma gambar.", "猫[ねこ]|kucing; 大[おお]きい|besar; かわいい|lucu", ""],
  "Gang kenangan": ["Omoide berarti kenangan. Deretan kedai mungil di sebelah stasiun ini tumbuh dari pasar setelah perang, dan satu kedai cuma muat beberapa orang.", "古[ふる]い|tua, lama; 焼[や]き鳥[とり]|sate ayam; 狭[せま]い|sempit", ""],
  "Golden Gai · Kaiwa": ["Gai berarti kawasan jalan. Di gang sempit ini berjejer sekitar 200 bar mungil, jadi orang gampang mengobrol dengan yang duduk di sebelahnya. Cocok untuk latihan kaiwa.", "話[はな]す|berbicara; 隣[となり]|sebelah; 狭[せま]い|sempit", "隣[となり]の人[ひと]と話[はな]しました。|Saya mengobrol dengan orang di sebelah.", "ゴールデン街[がい]"],
  "Toko Buku · Rangkuman": ["Honya artinya toko buku. Toko besar di Shinjuku punya satu bagian khusus buku pelajaran bahasa Jepang untuk orang asing.", "辞書[じしょ]|kamus; 読[よ]む|membaca; 探[さが]す|mencari", "本屋[ほんや]で辞書[じしょ]を買[か]います。|Saya membeli kamus di toko buku."],
  "Menara kembar": ["Tochō adalah kantor pemerintah Tokyo. Tingginya 243 meter, dan ruang pandang di lantai 45 bisa dikunjungi gratis.", "上[うえ]|atas; ただ|gratis; 高[たか]い|tinggi", ""],

  // pintu keluar
  "Keluar": KELUAR, "Ke halaman": KELUAR, "Keluar dari arena": KELUAR,
  "Ke Sendagi": ["Sendagi adalah lingkungan perumahan tua di Bunkyo, Tokyo, yang masih punya banyak gang kecil dan toko lama. Akhiran へ (dibaca e) artinya ke arah.", "町[まち]|kota, lingkungan; 道[みち]|jalan; 帰[かえ]る|pulang", "千駄木[せんだぎ]へ帰[かえ]ります。|Saya pulang ke Sendagi.", "千駄木[せんだぎ]"],
  "Ke aula": ["Rōka adalah lorong yang menghubungkan ruang-ruang kelas. Di sekolah Jepang ada aturan terkenal: jangan lari di lorong.", "教室[きょうしつ]|ruang kelas; 走[はし]る|berlari; 静[しず]か|tenang", "廊下[ろうか]を走[はし]らないでください。|Jangan lari di lorong.", "廊下[ろうか]"],
  "Ke halaman sekolah": ["Soto artinya luar. Lawannya 中 (naka), dalam.", "中[なか]|dalam; 学校[がっこう]|sekolah; 出[で]る|keluar", "外[そと]へ出[で]ましょう。|Ayo keluar.", "外[そと]"],
  "Ke pelabuhan": ["Minato artinya pelabuhan, tempat kapal berlabuh. Dari sini kamu berlayar ke pulau bidang kerja lain.", "船[ふね]|kapal; 海[うみ]|laut; 島[しま]|pulau", "港[みなと]に船[ふね]がいます。|Ada kapal di pelabuhan.", "港[みなと]"],

  // Sendagi
  "Shirose House": ["Hausu di papan ini berarti rumah kos atau share house, tempat beberapa penyewa tinggal di satu bangunan. Kamarmu ada di dalam.", "家[いえ]|rumah; 部屋[へや]|kamar; 大[おお]きい|besar", "シェアハウスに住[す]んでいます。|Saya tinggal di share house."],
  "Shirose Mart": ["Konbini adalah minimarket yang kebanyakan buka 24 jam. Selain makanan, di sini orang bisa bayar tagihan, kirim paket, dan tarik uang.", "買[か]い物[もの]|belanja; 袋[ふくろ]|kantong; レジ|kasir", "コンビニでお弁当[べんとう]を買[か]います。|Saya beli bento di minimarket."],
  "Klinik": ["Shinryōjo adalah klinik kecil untuk sakit ringan. Rumah sakit besar disebut 病院 (byōin). Bawa kartu asuransimu kalau berobat.", "医者[いしゃ]|dokter; 病院[びょういん]|rumah sakit; 風邪[かぜ]|masuk angin, flu", "診療所[しんりょうじょ]で薬[くすり]をもらいました。|Saya dapat obat di klinik."],
  "Bar Shirose · Game": ["Gēmu bā adalah bar tempat orang main game sambil minum. Di sini kamu bisa main semua mini game bahasa Jepang.", "遊[あそ]ぶ|bermain; 勝[か]つ|menang; 負[ま]ける|kalah", "友達[ともだち]とゲームをします。|Saya main game dengan teman."],
  "Halte bus": ["Basu-tei adalah halte bus. Di Tokyo biasanya naik dari pintu depan dan bayar di awal; di banyak kota lain bayarnya saat turun.", "乗[の]る|naik; 降[お]りる|turun; 時間[じかん]|waktu", "バス停[てい]で待[ま]っています。|Saya menunggu di halte bus."],
  "Akademi": ["Gakuin artinya akademi atau lembaga pendidikan, sering muncul di nama sekolah. Di sini ada materi, silabus, dan kaiwa.", "勉強[べんきょう]|belajar; 学生[がくせい]|pelajar; 先生[せんせい]|guru", "学院[がくいん]で日本語[にほんご]を勉強[べんきょう]します。|Saya belajar bahasa Jepang di akademi."],
  "Toko Baju": ["Fukuya artinya toko baju. Akhiran 屋 (ya) berarti toko atau penjual, jadi kamu bisa menebak banyak nama toko dari kata ini.", "服[ふく]|baju; 靴[くつ]|sepatu; 着[き]る|memakai", "この服[ふく]はいくらですか。|Baju ini berapa harganya?"],
  "Salon": ["Biyōin adalah salon rambut. Hati-hati, bunyinya mirip 病院 (byōin), rumah sakit. Bedanya: bi-yo-u-in dan byo-u-in.", "髪[かみ]|rambut; 切[き]る|memotong; きれい|cantik", "美容院[びよういん]で髪[かみ]を切[き]ります。|Saya potong rambut di salon."],
  "Perpustakaan": ["Toshokan adalah perpustakaan. Di Jepang perpustakaan kota gratis, dan warga yang tinggal di sana bisa membuat kartu pinjam.", "本[ほん]|buku; 借[か]りる|meminjam; 返[かえ]す|mengembalikan", "図書館[としょかん]で本[ほん]を借[か]ります。|Saya pinjam buku di perpustakaan."],
  "Kuil Hafalan": ["Otera adalah kuil Buddha. Kuil Shinto namanya 神社 (jinja) dan biasanya punya gerbang torii. Di sini tempatmu menghafal kosakata.", "神社[じんじゃ]|kuil Shinto; 静[しず]か|tenang; 古[ふる]い|tua, lama", "お寺[てら]は静[しず]かです。|Kuil itu tenang."],
  "Juku · Ujian": ["Juku adalah tempat les sesudah jam sekolah. Banyak pelajar Jepang ikut juku untuk persiapan ujian masuk.", "試験[しけん]|ujian; 宿題[しゅくだい]|PR; 勉強[べんきょう]|belajar", "塾[じゅく]で試験[しけん]の勉強[べんきょう]をします。|Saya belajar untuk ujian di tempat les."],
  "Kafe Cerita": ["Kissaten adalah kedai kopi gaya lama, lebih tenang daripada kafe modern. Di sini kamu bisa membaca cerita dan berita.", "コーヒー|kopi; 紅茶[こうちゃ]|teh hitam; 飲[の]む|minum", "喫茶店[きっさてん]で本[ほん]を読[よ]みます。|Saya membaca buku di kedai kopi."],
  "Sudou Kouen": ["Kōen artinya taman. Sudou Kouen adalah taman kecil sungguhan di Sendagi yang punya kolam dan air terjun.", "池[いけ]|kolam; 木[き]|pohon; 散歩[さんぽ]|jalan santai", "公園[こうえん]を散歩[さんぽ]します。|Saya jalan-jalan di taman."],
  // Kerajaan Shirose (dunia game dari TV kamar)
  "Istana": ["Gosho adalah istana tempat kaisar tinggal dulu, seperti Kyoto Gosho. Di kerajaan ini, sang raja menunggumu di dalam.", "王様[おうさま]|raja; 城[しろ]|istana, kastel; 広[ひろ]い|luas", "王様[おうさま]に会[あ]いに行[い]きます。|Saya pergi menemui raja."],
  "Pasar Kerajaan": ["Ichiba adalah pasar, tempat banyak penjual berkumpul. Kanji yang sama bisa dibaca shijō, artinya pasar dalam arti ekonomi.", "野菜[やさい]|sayur; 魚[さかな]|ikan; 安[やす]い|murah", "市場[いちば]で野菜[やさい]を買[か]います。|Saya beli sayur di pasar."],
  "Matikan game · kembali ke kamar": ["Heya artinya kamar. Partikel へ (dibaca e) menunjukkan arah tujuan. Dari sini game dimatikan dan kamu kembali ke kamarmu di Sendagi.", "部屋[へや]|kamar; 帰[かえ]る|pulang; 消[け]す|mematikan", "ゲームを消[け]して、寝[ね]ます。|Saya matikan game lalu tidur."],
  "Dojo · Duel": ["Dōjō adalah tempat berlatih bela diri seperti kendo dan judo. Masuk dan keluar dojo selalu dengan membungkuk.", "練習[れんしゅう]|latihan; 強[つよ]い|kuat; 負[ま]ける|kalah", "毎日[まいにち]道場[どうじょう]で練習[れんしゅう]します。|Saya berlatih di dojo setiap hari."],
  "Toko Kimono": ["Gofukuya adalah toko kain dan kimono gaya lama. Toko baju biasa disebut 服屋 (fukuya).", "着物[きもの]|kimono; 浴衣[ゆかた]|yukata; 着[き]る|memakai (baju)", ""],
  "Penata rambut": ["Kamiyui adalah penata rambut zaman Edo yang menyanggul rambut. Sekarang tempat potong rambut disebut 床屋 (tokoya) atau 美容院 (biyōin).", "髪[かみ]|rambut; 切[き]る|memotong; 短[みじか]い|pendek", ""],
  "Balai Ilmu · Materi": ["Gakumonjo adalah sekolah zaman Edo untuk anak samurai. 学問 berarti ilmu, 所 berarti tempat. Di sini kamu membuka materi belajar.", "勉強[べんきょう]|belajar; 先生[せんせい]|guru; 教[おし]える|mengajar", "ここで日本語[にほんご]を勉強[べんきょう]します。|Saya belajar bahasa Jepang di sini."],
  "Balai Permainan · Game": ["Yūgijō adalah tempat bermain. Kata 遊ぶ (asobu) artinya bermain, dan kanjinya sama dengan 遊.", "遊[あそ]ぶ|bermain; 勝[か]つ|menang; 楽[たの]しい|menyenangkan", "一緒[いっしょ]に遊[あそ]びましょう。|Ayo main bersama."],
  "Kuil Shinto · Hafalan": ["Jinja adalah kuil Shinto, ditandai gerbang torii. Sebelum berdoa, orang mencuci tangan dan mulut di 手水舎 (temizuya).", "神社[じんじゃ]|kuil Shinto; お参[まい]り|berkunjung untuk berdoa; 静[しず]か|tenang", "神社[じんじゃ]でお参[まい]りします。|Saya berdoa di kuil."],
  "Jembatan": ["Hashi artinya jembatan. Hati-hati: 箸 (sumpit) juga dibaca hashi, bedanya ada di nada suara.", "川[かわ]|sungai; 渡[わた]る|menyeberang; 魚[さかな]|ikan", ""],
  "Kedai teh": ["Chaya adalah kedai teh di pinggir jalan, tempat pelancong zaman dulu beristirahat sambil makan dango.", "お茶[ちゃ]|teh; 団子[だんご]|dango; 座[すわ]る|duduk", ""],
  "Baju zirah": ["Yoroi adalah baju perang samurai, terbuat dari lempeng besi dan kulit yang diikat tali. Sekarang dipajang di museum dan istana.", "侍[さむらい]|samurai; 昔[むかし]|zaman dulu; 重[おも]い|berat", ""],
  "Rak pedang": ["Katanakake adalah rak untuk meletakkan katana. Pedang asli di museum tidak boleh disentuh.", "刀[かたな]|pedang; 触[さわ]る|menyentuh; 古[ふる]い|tua", ""],
  "Pedupaan": ["Kōro adalah wadah untuk membakar dupa. Asapnya dipercaya membersihkan badan sebelum berdoa.", "におい|bau, aroma; 煙[けむり]|asap; 静[しず]か|tenang", ""],
  "Layar lipat": ["Byōbu adalah layar lipat berlukis. Dulu dipakai untuk menahan angin dan menghias ruangan penting.", "絵[え]|lukisan; 金色[きんいろ]|warna emas; きれい|indah", ""],

  // Pasar
  "Istana · Kerajaan": ["Shiro artinya istana atau kastel. お di depannya membuat kata lebih sopan. Dari sini kamu kembali ke Kerajaan Shirose.", "城[しろ]|istana; 道[みち]|jalan; 帰[かえ]る|pulang", "お城[しろ]はどちらですか。|Istana ke arah mana?"],
  "Futon": ["Kasur lipat Jepang. Malam digelar di atas tatami, pagi dilipat dan disimpan di lemari 押入れ (oshiire).", "寝[ね]る|tidur; たたむ|melipat; 干[ほ]す|menjemur", ""],
  "Meja teh": ["Chabudai adalah meja makan rendah. Orang duduk di bantal 座布団 (zabuton) di lantai.", "お茶[ちゃ]|teh; 座[すわ]る|duduk; いただきます|selamat makan", ""],
  "Bonsai": ["Pohon kecil dalam pot yang dirawat bertahun-tahun, bahkan ratusan tahun, supaya tetap kecil.", "木[き]|pohon; 水[みず]|air; 小[ちい]さい|kecil", ""],
  "Bak air panas": ["Yubune adalah bak berendam. Di onsen, badan dicuci dulu di tempat mandi sebelum masuk bak.", "お湯[ゆ]|air panas; 熱[あつ]い|panas; 洗[あら]う|mencuci", ""],
  "Ruang ganti": ["Datsuijo adalah ruang melepas baju sebelum mandi. Barang disimpan di loker atau keranjang.", "脱[ぬ]ぐ|melepas (baju); 服[ふく]|baju; 荷物[にもつ]|barang bawaan", ""],
  "Handuk": ["Taoru artinya handuk. Di onsen, handuk kecil tidak boleh dicelup ke bak; taruh di kepala atau di pinggir.", "借[か]りる|meminjam; 頭[あたま]|kepala; 置[お]く|menaruh", ""],
  "Tempat istirahat": ["Kyūkeijo adalah tempat istirahat. Sesudah berendam, minum air supaya tidak pusing.", "休[やす]む|istirahat; 水[みず]|air; 気持[きも]ちいい|enak, segar", ""],
  "Meja baca": ["Tsukue artinya meja untuk belajar atau menulis. Meja makan biasanya disebut テーブル.", "読[よ]む|membaca; 本[ほん]|buku; 古[ふる]い|tua", ""],
  "Gulungan": ["Makimono adalah gulungan kertas berisi tulisan atau lukisan. Dibaca sambil dibuka dari kanan ke kiri.", "字[じ]|huruf; 書[か]く|menulis; 昔[むかし]|zaman dulu", ""],
  "Kuas tulis": ["Fude adalah kuas untuk menulis kaligrafi, 書道 (shodō). Tintanya disebut 墨 (sumi).", "筆[ふで]|kuas; 名前[なまえ]|nama; 上手[じょうず]|pandai", ""],
  "Buku murah": ["Furuhon artinya buku bekas: 古 (lama) ditambah 本 (buku). Di toko buku bekas, harga 100 yen itu biasa.", "安[やす]い|murah; 百円[ひゃくえん]|seratus yen; 冊[さつ]|satuan buku", ""],
  "Yukata": ["Kimono tipis dari katun untuk musim panas, dipakai ke festival atau sesudah mandi di penginapan.", "夏[なつ]|musim panas; 祭[まつ]り|festival; 着[き]る|memakai (baju)", ""],
  "Gantungan baju": ["Hangā artinya gantungan baju. Mau mencoba baju? Tanya dulu, lalu pakai ruang coba 試着室 (shichakushitsu).", "試着[しちゃく]|mencoba baju; 鏡[かがみ]|cermin; 似合[にあ]う|cocok", ""],
  "Rak handuk": ["Handuk Jepang sering dijadikan hadiah kecil. Toko bisa membungkusnya kalau kamu bilang プレゼント用 (untuk hadiah).", "柔[やわ]らかい|lembut; 包[つつ]む|membungkus; プレゼント|hadiah", ""],
  "Furoshiki": ["Kain pembungkus serbaguna untuk bekal, hadiah, atau belanjaan. Bisa dipakai berulang, jadi tidak perlu kantong plastik.", "布[ぬの]|kain; 包[つつ]む|membungkus; 袋[ふくろ]|kantong", ""],
  "Rumah Pak Haryo": ["Ie artinya rumah. Partikel の menunjukkan pemilik: Haruyo-san no ie, rumahnya Haryo. Saat masuk rumah orang, ucapkan おじゃまします dan lepas sepatu.", "玄関[げんかん]|tempat lepas sepatu; 庭[にわ]|halaman, kebun; 隣[となり]|sebelah", "お邪魔[じゃま]します。|Permisi, saya masuk."],
  "Onsen (Santai)": ["Onsen adalah pemandian air panas alami. Badan dicuci bersih dulu sebelum masuk bak, dan handuk tidak boleh dicelupkan ke air.", "お湯[ゆ]|air panas; 入[はい]る|masuk, berendam; タオル|handuk", "温泉[おんせん]に入[はい]りたいです。|Saya ingin berendam di onsen."],
  "Toko Buku": ["Honya artinya toko buku: 本 (buku) ditambah 屋 (toko). Toko buku bekas disebut 古本屋 (furuhon-ya).", "漫画[まんが]|komik; 辞書[じしょ]|kamus; 読[よ]む|membaca", "本屋[ほんや]で辞書[じしょ]を買[か]いました。|Saya membeli kamus di toko buku."],
  "Toko Serba Ada": ["Zakkaya menjual barang kecil sehari-hari: gelas, alat tulis, hiasan, dan sejenisnya.", "皿[さら]|piring; 傘[かさ]|payung; お土産[みやげ]|oleh-oleh", "雑貨屋[ざっかや]でお皿[さら]を買[か]いました。|Saya membeli piring di toko serba ada."],
  "Kedai Ramen": ["Rāmen-ya adalah kedai ramen. Banyak kedai memakai mesin tiket: beli kupon dulu, lalu serahkan ke penjaga. Menyeruput mi itu wajar.", "麺[めん]|mi; 卵[たまご]|telur; おいしい|enak", "ラーメンを一[ひと]つください。|Minta satu ramen."],
  "Pasar": ["Ichiba adalah pasar, tempat banyak penjual berkumpul. Lapak ini membuka toko untuk memakai koinmu.", "店[みせ]|toko; いくら|berapa harganya; 高[たか]い|mahal", "これはいくらですか。|Ini berapa?"],
  "Kolam mancing · Misi": ["Tsuribori adalah kolam pancing berbayar, tempat orang memancing dengan alat sewaan. Di sini kamu mengambil misi.", "釣[つ]る|memancing; 魚[さかな]|ikan; 水[みず]|air", "ここで魚[さかな]を釣[つ]ります。|Saya memancing ikan di sini."],
  "Gerbang Oni · Arena Bos": ["Oni adalah raksasa bertanduk dalam cerita rakyat Jepang. Mon artinya gerbang. Di baliknya para bos menunggu.", "門[もん]|gerbang; 強[つよ]い|kuat; 大[おお]きい|besar", "鬼[おに]はとても強[つよ]いです。|Oni itu kuat sekali."],

  // halaman & kamar
  "Rumah kamu": ["Heya artinya kamar atau ruangan. Ukuran kamar di Jepang sering dihitung dengan jumlah tatami, satuannya 畳 (jō).", "鍵[かぎ]|kunci; 窓[まど]|jendela; 広[ひろ]い|luas", "私[わたし]の部屋[へや]は狭[せま]いです。|Kamar saya sempit."],
  "Papan info": ["Keijiban adalah papan pengumuman. Di apartemen biasanya berisi jadwal buang sampah dan pemberitahuan untuk warga.", "紙[かみ]|kertas; 見[み]る|melihat; ごみ|sampah", "掲示板[けいじばん]を見[み]てください。|Silakan lihat papan pengumuman."],
  "Jalan ke Nezu": ["Jalan ke Nezu, kota di sebelah Sendagi: rumah sakit, kantor kelurahan, kantor pos, bank, supermarket, toko HP, dan taman evakuasi.", "病院[びょういん]|rumah sakit; 区役所[くやくしょ]|kantor kelurahan; 銀行[ぎんこう]|bank", "案内板[あんないばん]を見[み]ます。|Saya melihat papan petunjuk."],
  "Tempat ngerokok": ["Kitsuenjo adalah area khusus merokok. Di luar area ini, banyak kota di Jepang melarang merokok di jalan.", "だめ|tidak boleh; たばこ|rokok; 吸[す]う|mengisap", ""],
  "Mesin minuman": ["Jidōhanbaiki adalah mesin penjual otomatis, sering disingkat 自販機 (jihanki). Tombol biru untuk minuman dingin, merah untuk yang hangat.", "冷[つめ]たい|dingin; 温[あたた]かい|hangat; お金[かね]|uang", ""],
  "Meja belajar": ["Tsukue adalah meja untuk belajar atau bekerja. Meja makan disebut テーブル (tēburu).", "椅子[いす]|kursi; 鉛筆[えんぴつ]|pensil; 消[け]しゴム|penghapus", "机[つくえ]の上[うえ]に本[ほん]があります。|Ada buku di atas meja."],
  "Lemari · Ganti baju": ["Kurōzetto adalah lemari baju yang menyatu dengan dinding. Lemari geser gaya Jepang untuk menyimpan futon disebut 押し入れ (oshiire).", "着替[きが]える|ganti baju; 帽子[ぼうし]|topi; 上着[うわぎ]|jaket", "服[ふく]をクローゼットに入[い]れます。|Saya memasukkan baju ke lemari."],
  "TV & konsol game": ["Terebi berasal dari kata television yang dipendekkan. Dari TV ini kamu bisa lawan monster dan bos, atau main game lain.", "番組[ばんぐみ]|acara; 見[み]る|menonton; 音[おと]|suara", "毎晩[まいばん]テレビを見[み]ます。|Saya menonton TV setiap malam."],
  "Kasur": ["Beddo adalah ranjang. Kasur lipat Jepang yang digelar di lantai disebut 布団 (futon).", "寝[ね]る|tidur; 起[お]きる|bangun; 枕[まくら]|bantal", "十一時[じゅういちじ]に寝[ね]ます。|Saya tidur jam sebelas."],
  "Dapur": ["Daidokoro artinya dapur. Orang juga memakai kata キッチン (kitchin). Coba masak di sini sambil membaca resep bahasa Jepang.", "冷蔵庫[れいぞうこ]|kulkas; 料理[りょうり]|masakan; 包丁[ほうちょう]|pisau dapur", "台所[だいどころ]で料理[りょうり]をします。|Saya memasak di dapur."],
  "Buku jadwal": ["Yoteichō adalah buku agenda. Yotei artinya rencana, chō artinya buku catatan.", "予定[よてい]|rencana; 今日[きょう]|hari ini; 来週[らいしゅう]|minggu depan", "明日[あした]の予定[よてい]は何[なん]ですか。|Apa rencana besok?"],
  "Olahraga": ["Undō artinya olahraga atau gerak badan. Olahraga pertandingan seperti sepak bola disebut スポーツ (supōtsu).", "走[はし]る|berlari; 体[からだ]|badan; 元気[げんき]|sehat, bugar", "毎朝[まいあさ]運動[うんどう]します。|Saya berolahraga setiap pagi."],
  "Foto-foto Jepang": ["Shashin artinya foto. Memotret adalah 写真を撮る (shashin o toru).", "撮[と]る|memotret; 旅行[りょこう]|wisata; 古[ふる]い|tua, lama", "写真[しゃしん]を撮[と]ってもいいですか。|Boleh saya memotret?"],
  "Akuarium": ["Suisō adalah tangki air untuk ikan. Akuarium besar yang dikunjungi orang disebut 水族館 (suizokukan).", "魚[さかな]|ikan; 水[みず]|air; 飼[か]う|memelihara", ""],
  "Wastafel": ["Nagashi adalah bak cuci di dapur. Wastafel untuk cuci muka dan sikat gigi disebut 洗面台 (senmendai).", "顔[かお]|muka; 歯[は]|gigi; 洗[あら]う|mencuci", "顔[かお]を洗[あら]います。|Saya mencuci muka."],
  "Perlengkapan mandi": ["Ofuro artinya kamar mandi atau bak mandi. Orang Jepang biasa berendam air panas setiap malam.", "シャンプー|sampo; タオル|handuk; お湯[ゆ]|air panas", "お風呂[ふろ]に入[はい]ります。|Saya mandi (berendam)."],
  "Mesin cuci": ["Sentakuki adalah mesin cuci: 洗濯 artinya mencuci baju, 機 artinya mesin. Deterjennya disebut 洗剤 (senzai).", "洗剤[せんざい]|deterjen; 干[ほ]す|menjemur; 乾[かわ]く|kering", "洗濯[せんたく]をします。|Saya mencuci baju."],
  "Tempat sampah": ["Gomibako adalah tempat sampah. Di Jepang sampah wajib dipilah, dan tiap jenis punya hari buang sendiri.", "燃[も]える|terbakar; 捨[す]てる|membuang; 分別[ぶんべつ]|memilah", "ゴミを捨[す]てます。|Saya membuang sampah."],
  "Rak sepatu": ["Kutsubako adalah rak sepatu di 玄関 (genkan), tempat sepatu dilepas sebelum masuk rumah.", "靴[くつ]|sepatu; 鍵[かぎ]|kunci; 玄関[げんかん]|pintu masuk rumah", "いってきます。|Aku berangkat."],

  // minimarket
  "Kasir · Shop": ["Reji adalah kasir, dari kata register. Kasir biasanya bertanya apakah kamu perlu kantong, karena kantong plastik berbayar.", "お金[かね]|uang; 払[はら]う|membayar; 袋[ふくろ]|kantong", "袋[ふくろ]はいりません。|Tidak perlu kantong."],
  "Minuman": ["Nomimono artinya minuman: dari 飲む (minum) dan 物 (benda). Polanya sama dengan 食べ物 (tabemono), makanan.", "水[みず]|air putih; お茶[ちゃ]|teh; 牛乳[ぎゅうにゅう]|susu", ""],
  "Onigiri & bento": ["Onigiri adalah nasi kepal berisi, biasanya dibungkus nori. 棚 (tana) artinya rak. Bento adalah nasi kotak.", "魚[さかな]|ikan; ご飯[はん]|nasi; お弁当[べんとう]|nasi kotak", ""],
  "Camilan": ["Okashi artinya camilan atau kue. Untuk yang tidak makan babi, cek dulu bahan bertuliskan 豚 atau ポーク di bungkusnya.", "甘[あま]い|manis; 辛[から]い|pedas; 豚肉[ぶたにく]|daging babi", ""],
  "Mi cup": ["Kappumen adalah mi instan dalam cup. Banyak minimarket menyediakan air panas untuk langsung diseduh.", "お湯[ゆ]|air panas; 箸[はし]|sumpit; 待[ま]つ|menunggu", ""],
  "Es krim": ["Aisu adalah es krim, kependekan dari アイスクリーム. Es batu disebut 氷 (kōri).", "氷[こおり]|es batu; 冷[つめ]たい|dingin; 夏[なつ]|musim panas", ""],
  "Majalah": ["Zasshi artinya majalah. Koran disebut 新聞 (shinbun).", "新聞[しんぶん]|koran; 読[よ]む|membaca; 写真[しゃしん]|foto", ""],
  "Kopi & ATM": ["Kōhī artinya kopi. ATM dibaca ē-tī-emu, dan ATM di minimarket memudahkan tarik uang di luar jam bank.", "砂糖[さとう]|gula; 銀行[ぎんこう]|bank; カード|kartu", "", "コーヒー"],
  "Bahan masak": ["Shokuzai artinya bahan masakan. Konbini juga menjual telur, tahu, susu, beras, dan bumbu dalam ukuran kecil untuk yang tinggal sendiri. Yang dibeli di sini masuk ke kulkas di kamarmu. Daging di konbini umumnya belum bersertifikat halal, dan bumbu kari instan sering memakai lemak babi (豚脂, ラード): cek bahannya.", "卵[たまご]|telur; 野菜[やさい]|sayur; 肉[にく]|daging", ""],

  // klinik
  "Misi harian": ["Uketsuke adalah meja penerimaan. Di klinik, kantor, atau hotel, kamu selalu lapor dulu ke sini.", "名前[なまえ]|nama; 書[か]く|menulis; 番号[ばんごう]|nomor", "受付[うけつけ]で名前[なまえ]を書[か]いてください。|Silakan tulis nama di meja penerimaan."],
  "Ranjang periksa": ["Shinsatsushitsu adalah ruang periksa, tempat dokter memeriksa pasien.", "痛[いた]い|sakit; 熱[ねつ]|demam; お腹[なか]|perut", ""],
  "Lemari obat": ["Kusuri artinya obat. Uniknya, minum obat memakai kata 飲む (nomu) walaupun obatnya berbentuk pil.", "飲[の]む|minum; 水[みず]|air; 病院[びょういん]|rumah sakit", ""],
  "Periksa mata": ["Shiryoku kensa adalah tes penglihatan. Di Jepang kamu menyebutkan arah bukaan huruf C: atas, bawah, kanan, atau kiri.", "目[め]|mata; 右[みぎ]|kanan; 左[ひだり]|kiri", ""],
  "Ruang tunggu": ["Machiaishitsu adalah ruang tunggu di klinik atau stasiun. Matikan suara HP dan tunggu sampai namamu dipanggil.", "待[ま]つ|menunggu; 呼[よ]ぶ|memanggil; 座[すわ]る|duduk", ""],

  // kafe & perpustakaan
  "Cerita & Berita": ["Ohanashi artinya cerita, dan nyūsu artinya berita. Di sini kamu membaca teks sesuai levelmu.", "話[はなし]|cerita; 新聞[しんぶん]|koran; 聞[き]く|mendengar", "毎朝[まいあさ]ニュースを読[よ]みます。|Saya membaca berita setiap pagi.", "ニュース"],
  "Rak buku": ["Hondana adalah rak buku: 本 (buku) ditambah 棚 (rak). Bunyi tana berubah menjadi dana saat digabung.", "本[ほん]|buku; 読[よ]む|membaca; おもしろい|menarik", ""],
  "Meja tamu": ["Okyakusama adalah sebutan sopan untuk tamu atau pelanggan, dan seki artinya tempat duduk.", "コーヒー|kopi; 店[みせ]の人[ひと]|pegawai toko; お金[かね]|uang", ""],
  "Meja jendela": ["Madogawa no seki adalah kursi di sisi jendela. Kata ini juga dipakai saat memilih kursi kereta atau pesawat.", "窓[まど]|jendela; 外[そと]|luar; 座[すわ]る|duduk", ""],

  // Ueno
  "Balai Benten": ["Bentendō adalah balai untuk Benten, dewi musik dan kebijaksanaan. Yang asli berdiri di pulau kecil di tengah Kolam Shinobazu.", "大[おお]きい|besar; 島[しま]|pulau; 音楽[おんがく]|musik", ""],
  "Sewa perahu": ["Kashibōto adalah perahu sewaan. 貸す (kasu) artinya meminjamkan. Di Shinobazu ada perahu dayung dan perahu angsa.", "貸[か]す|meminjamkan; 漕[こ]ぐ|mendayung; 一時間[いちじかん]|satu jam", ""],
  "Teratai": ["Hasu adalah teratai. Di musim panas, bunganya mekar di pagi hari dan menutup lagi menjelang siang.", "花[はな]|bunga; 咲[さ]く|mekar; 葉[は]|daun", ""],
  "Patung Saigo": ["Saigō Takamori adalah samurai dari Kagoshima. Patungnya bersama anjing Tsun jadi tempat favorit untuk janjian di Ueno.", "侍[さむらい]|samurai; 有名[ゆうめい]|terkenal; 会[あ]う|bertemu; 犬[いぬ]|anjing", ""],
  "Museum Nasional": ["Museum tertua di Jepang. Koleksinya pedang, baju zirah, patung Buddha, dan kimono dari berbagai zaman.", "古[ふる]い|tua, lama; 刀[かたな]|pedang; 切符[きっぷ]|tiket", ""],
  "Paus biru": ["Patung paus biru seukuran aslinya di samping Museum Sains Nasional. Panjangnya sekitar 30 meter.", "海[うみ]|laut; 大[おお]きい|besar; 青[あお]い|biru", ""],
  "Gajah": ["Zō adalah gajah. Kalimat terkenal di buku tata bahasa: 象は鼻が長い, gajah itu belalainya panjang.", "鼻[はな]|hidung, belalai; 長[なが]い|panjang; 大[おお]きい|besar", ""],
  "Gunung monyet": ["Saruyama, bukit batu tempat kawanan monyet Jepang hidup bersama, sudah ada sejak 1932.", "猿[さる]|monyet; 山[やま]|gunung; 子供[こども]|anak", ""],
  "Beruang kutub": ["Hokkyokuguma, beruang dari Kutub Utara. Sering juga disebut shirokuma, beruang putih.", "熊[くま]|beruang; 白[しろ]い|putih; 寒[さむ]い|dingin", ""],
  "Harimau": ["Tora adalah harimau. Di Ueno yang dipelihara harimau Sumatra, sama dengan yang ada di Indonesia.", "虎[とら]|harimau; 強[つよ]い|kuat; 森[もり]|hutan", ""],
  "Gorila": ["Gorira, gorila dataran rendah yang hidup sekeluarga dengan jantan berpunggung perak.", "家族[かぞく]|keluarga; 強[つよ]い|kuat; 黒[くろ]い|hitam", ""],
  "Penguin": ["Pengin, burung yang tidak bisa terbang tapi jago berenang.", "鳥[とり]|burung; 泳[およ]ぐ|berenang; 魚[さかな]|ikan", ""],
  "Burung shoebill": ["Hashibirokō, burung besar dari Afrika yang terkenal karena bisa diam lama sekali.", "鳥[とり]|burung; 動[うご]く|bergerak; 有名[ゆうめい]|terkenal", ""],
  "Flamingo": ["Furamingo, burung merah muda yang tidur dengan satu kaki.", "足[あし]|kaki; 赤[あか]い|merah; 立[た]つ|berdiri", ""],
  "Jerapah & zebra": ["Kirin adalah jerapah, shimauma adalah zebra. Shima artinya garis, uma artinya kuda.", "首[くび]|leher; 長[なが]い|panjang; 馬[うま]|kuda", ""],
  "Kuda nil & badak": ["Kaba adalah kuda nil, sai adalah badak. Kalau dibaca terbalik, kaba jadi baka (bodoh), bahan bercanda anak Jepang.", "水[みず]|air; 口[くち]|mulut; 重[おも]い|berat", ""],
  "Rumah reptil": ["Tempat ular, kura-kura, katak, dan buaya di gedung kaca yang hangat.", "蛇[へび]|ular; 亀[かめ]|kura-kura; 暖[あたた]かい|hangat", ""],
  "Kebun binatang anak": ["Di sini anak-anak bisa melihat kambing dan kelinci dari dekat.", "山羊[やぎ]|kambing; 兎[うさぎ]|kelinci; 触[さわ]る|menyentuh", ""],
  "Jembatan Isoppu": ["Jembatan yang menyambung taman timur dan taman barat, dihiasi tokoh dongeng Aesop.", "橋[はし]|jembatan; 渡[わた]る|menyeberang; 話[はなし]|cerita", ""],
  "Kolam pelikan": ["Kebun binatang ini mencakup sebagian Kolam Shinobazu, rumah burung pelikan dan kormoran.", "池[いけ]|kolam; 鳥[とり]|burung; 白[しろ]い|putih", ""],
  "Alun-alun air mancur": ["Funsui adalah air mancur. Kolam persegi panjang ini jadi pusat Taman Ueno.", "水[みず]|air; 広[ひろ]い|luas; 休[やす]む|istirahat", ""],
  "Yatai": ["Yatai adalah kios makanan yang bisa dipindah. Selalu ada di festival.", "食[た]べる|makan; 祭[まつ]り|festival; 安[やす]い|murah", ""],
  "Gedung Ameyoko Center": ["Gedung pertokoan berujung runcing, tanda pengenal pertigaan Ameyoko.", "買[か]い物[もの]|belanja; 店[みせ]|toko; 地下[ちか]|bawah tanah", ""],
  "Kuil Tokudaiji": ["Kuil dewi Marishiten yang berdiri di lantai atas, di tengah keramaian pasar.", "お寺[てら]|kuil Buddha; 階段[かいだん]|tangga; 上[のぼ]る|naik", ""],
  "Kebun binatang Ueno": ["Kebun binatang tertua di Jepang, dibuka tahun 1882. Letaknya di dalam Taman Ueno.", "動物[どうぶつ]|hewan, binatang; 入口[いりぐち]|pintu masuk; 子供[こども]|anak-anak", ""],
  "Panda": ["Panda adalah lambang Ueno. Kue dan boneka panda jadi oleh-oleh khas di sini.", "かわいい|lucu, imut; 竹[たけ]|bambu; 食[た]べる|makan", ""],
  "Kuil Toshogu": ["Kuil berlapis emas untuk shogun Tokugawa Ieyasu, berdiri sejak tahun 1651.", "金[きん]|emas; 神社[じんじゃ]|kuil Shinto; 将軍[しょうぐん]|shogun", ""],
  "Kiyomizu Kannon-do": ["Kuil merah di lereng bukit dengan panggung kayu, meniru Kiyomizu-dera di Kyoto. Di depannya ada pinus berdahan bulat.", "お寺[てら]|kuil Buddha; 上[うえ]|atas; 見[み]える|terlihat", ""],
  "Museum Seni Barat": ["Gedung karya Le Corbusier yang masuk Warisan Dunia UNESCO. Koleksinya lukisan Eropa, termasuk Monet.", "絵[え]|lukisan; 見[み]る|melihat; 有名[ゆうめい]|terkenal", ""],
  "Stasiun Ueno": ["Pintu gerbang Tokyo ke arah utara. Gedung utamanya yang bertembok krem dibangun tahun 1932.", "駅[えき]|stasiun; 電車[でんしゃ]|kereta; 切符[きっぷ]|tiket", "上野駅[うえのえき]で電車[でんしゃ]を降[お]ります。|Saya turun dari kereta di Stasiun Ueno."],
  "Warung dango": ["Dango adalah bola tepung beras yang ditusuk seperti sate, sering diberi saus kecap manis.", "甘[あま]い|manis; おいしい|enak; 食[た]べる|makan", ""],
  "Wisata Jepang": ["Kankō annai adalah informasi wisata. Di stasiun besar biasanya ada 観光案内所, tempat bertanya dan mengambil peta gratis.", "地図[ちず]|peta; 旅行[りょこう]|perjalanan; 行[い]く|pergi", "地図[ちず]をください。|Minta petanya."],

  // Sudou Kouen
  "Kuil Benten": ["Benzaiten adalah nama lengkap Benten, satu dari Tujuh Dewa Keberuntungan. Kuilnya sering dibangun dekat air.", "神社[じんじゃ]|kuil Shinto; 橋[はし]|jembatan; 水[みず]|air", ""],
  "Tangga": ["Kaidan artinya tangga. Naik adalah 上る (noboru), turun adalah 下りる (oriru).", "上[のぼ]る|naik; 下[お]りる|turun; 歩[ある]く|berjalan kaki", ""],
  "Atas air terjun": ["Taki artinya air terjun. Air terjun di taman ini kecil dan mengalir ke kolam di bawahnya.", "水[みず]|air; 音[おと]|suara; 上[うえ]|atas", ""],
  "Gubuk kuil": ["Odō adalah bangunan kecil untuk berdoa. Orang biasanya memasukkan koin, lalu menyatukan tangan.", "お賽銭[さいせん]|uang persembahan; 手[て]|tangan; 古[ふる]い|tua, lama", ""],
  "Tanjakan": ["Sakamichi adalah jalan menanjak. Daerah Sendagi terkenal banyak tanjakannya, salah satunya Dangozaka.", "道[みち]|jalan; 登[のぼ]る|mendaki; 自転車[じてんしゃ]|sepeda", ""],
  "Taman bermain": ["Asobiba artinya tempat bermain: dari 遊ぶ (bermain) dan 場 (tempat).", "ブランコ|ayunan; 遊[あそ]ぶ|bermain; 子供[こども]|anak-anak", ""],
  "Tepi kolam": ["Ike adalah kolam. Danau yang lebih besar disebut 湖 (mizuumi).", "鯉[こい]|ikan koi; 魚[さかな]|ikan; 亀[かめ]|kura-kura", ""],

  // sekolah
  "Sekolah Shirose": ["Gakkō artinya sekolah. SD adalah 小学校, SMP 中学校, SMA 高校, dan universitas 大学.", "大学[だいがく]|universitas; 学生[がくせい]|pelajar; 行[い]く|pergi", "学校[がっこう]へ行[い]きます。|Saya pergi ke sekolah."],
  "Gedung 8": ["Hachi-gōkan artinya gedung nomor delapan. Gedung di kampus Jepang biasa diberi nomor dengan akhiran 号館.", "建物[たてもの]|bangunan; 八[はち]|delapan; 勉強[べんきょう]|belajar", ""],
  "Kantin": ["Gakushoku adalah kependekan dari 学生食堂 (gakusei shokudō), kantin mahasiswa. Harganya murah dan porsinya besar.", "ご飯[はん]|nasi, makan; 安[やす]い|murah; カレー|kari", ""],
  "Patung pendiri": ["Dōzō adalah patung perunggu. Banyak universitas Jepang memasang patung pendirinya di halaman.", "大学[だいがく]|universitas; 古[ふる]い|tua, lama; 作[つく]る|membuat", ""],
  "Loket · Daftar JLPT": ["Uketsuke adalah loket atau meja penerimaan. JLPT dalam bahasa Jepang disebut 日本語能力試験.", "書[か]く|menulis; 試験[しけん]|ujian; 写真[しゃしん]|foto", "ここに名前[なまえ]を書[か]いてください。|Tulis nama di sini.", "受付[うけつけ]"],
  "Ruang N5": RUANG("N5", "dasar pertama, dari kana sampai kalimat sehari-hari yang pendek."),
  "Ruang N4": RUANG("N4", "percakapan sehari-hari yang diucapkan pelan."),
  "Ruang N3": RUANG("N3", "jembatan dari bahasa dasar ke bahasa yang dipakai orang Jepang setiap hari."),
  "Ruang N2": RUANG("N2", "berita, artikel, dan bahasa kerja. Banyak perusahaan meminta level ini."),
  "Ruang N1": RUANG("N1", "level tertinggi, untuk teks yang rumit dan abstrak."),
  "Ruang JFT": RUANG("JFT-Basic", "tes bahasa Jepang dasar setara A2 yang dipakai untuk visa SSW."),
  "Ruang Kaiwa": ["Kaiwa artinya percakapan. Ruangan ini untuk latihan berbicara.", "話[はな]す|berbicara; 聞[き]く|mendengar; 言葉[ことば]|kata, bahasa", "日本語[にほんご]で話[はな]しましょう。|Ayo berbicara dalam bahasa Jepang."],
  "Ruang Mensetsu": ["Mensetsu artinya wawancara. Ketuk pintu, tunggu dipersilakan, lalu ucapkan 失礼します sebelum masuk.", "会社[かいしゃ]|perusahaan; 仕事[しごと]|pekerjaan; 話[はな]す|berbicara", "明日[あした]、面接[めんせつ]があります。|Besok saya ada wawancara."],
  "Ruang Hiragana・Katakana": ["Hiragana dan katakana adalah dua huruf dasar, masing-masing 46 huruf. Katakana dipakai terutama untuk kata serapan asing.", "文字[もじ]|huruf; 漢字[かんじ]|kanji; 書[か]く|menulis", "ひらがなを書[か]いてください。|Silakan tulis hiragana.", "文字[もじ]"],

  // menu di ruangan lama
  "Shop & lemari": ["Omise artinya toko, bentuk sopan dari 店 (mise). Di sini kamu membeli dan mengganti baju.", "買[か]う|membeli; 売[う]る|menjual; 安[やす]い|murah", "このお店[みせ]は安[やす]いです。|Toko ini murah."],
  "Shop": ["Omise artinya toko, bentuk sopan dari 店 (mise).", "買[か]う|membeli; 売[う]る|menjual; 店[みせ]の人[ひと]|pegawai toko", "お店[みせ]は何時[なんじ]までですか。|Tokonya buka sampai jam berapa?"],
  "Shiken (Ujian)": ["Shiken artinya ujian. Mengikuti ujian adalah 試験を受ける (shiken o ukeru).", "受[う]ける|mengikuti; 勉強[べんきょう]|belajar; 答[こた]え|jawaban", "試験[しけん]を受[う]けます。|Saya mengikuti ujian."],
  "Choukai (Listening)": ["Chōkai artinya pemahaman mendengar, salah satu bagian JLPT. Audionya hanya diputar satu kali.", "聞[き]く|mendengar; 音[おと]|suara; 耳[みみ]|telinga", "聴解[ちょうかい]は難[むずか]しいです。|Choukai itu sulit."],
  "Rangkuman": ["Matome artinya rangkuman, dari kata まとめる (matomeru), merangkum atau mengumpulkan jadi satu.", "大切[たいせつ]|penting; 勉強[べんきょう]|belajar; ノート|buku catatan", "ノートに書[か]きます。|Saya menulis di buku catatan."],
  "Seputar Jepang": ["Nihon no koto artinya hal-hal tentang Jepang. こと berarti hal.", "人[ひと]|orang; 国[くに]|negara; 町[まち]|kota", "日本[にほん]のことを知[し]りたいです。|Saya ingin tahu tentang Jepang."],
  "Ubah penampilan": ["Heakatto artinya potong rambut, dari kata haircut. Di sini kamu mengubah penampilan karaktermu.", "短[みじか]い|pendek; 長[なが]い|panjang; 色[いろ]|warna", "髪[かみ]を短[みじか]く切[き]ってください。|Tolong potong pendek rambut saya."],
  "Materi": ["Kyōzai artinya bahan ajar. Buku pelajaran disebut 教科書 (kyōkasho).", "本[ほん]|buku; 読[よ]む|membaca; 言葉[ことば]|kata", "新[あたら]しい本[ほん]を読[よ]みます。|Saya membaca buku baru."],
  "Silabus": ["Gakushū keikaku artinya rencana belajar. Keikaku berarti rencana yang disusun.", "勉強[べんきょう]|belajar; 毎日[まいにち]|setiap hari; 時間[じかん]|waktu", "毎日[まいにち]勉強[べんきょう]します。|Saya belajar setiap hari."],
  "Kaiwa": ["Kaiwa artinya percakapan.", "話[はな]す|berbicara; 質問[しつもん]|pertanyaan; 答[こた]える|menjawab", "毎日[まいにち]会話[かいわ]を練習[れんしゅう]します。|Saya latihan percakapan setiap hari."],
  "Ruang Game": ["Gēmu artinya permainan. Pusat permainan di Jepang disebut ゲームセンター, sering disingkat ゲーセン.", "遊[あそ]ぶ|bermain; 楽[たの]しい|menyenangkan; 点[てん]|poin", "一緒[いっしょ]にゲームをしましょう。|Ayo main game bersama."],
  "Hafalan": ["Anki artinya menghafal. Aplikasi kartu hafalan Anki mengambil nama dari kata ini.", "覚[おぼ]える|mengingat; 忘[わす]れる|lupa; 言葉[ことば]|kata", "漢字[かんじ]を覚[おぼ]えます。|Saya menghafal kanji."],
  "Kalender": ["Karendā adalah kalender. Tanggal di Jepang ditulis tahun, bulan, lalu hari.", "月[つき]|bulan; 日曜日[にちようび]|hari Minggu; 休[やす]み|hari libur", "カレンダーを見[み]てください。|Lihat kalendernya."],
  "Toko sayur": ["Yaoya adalah toko sayur dan buah. Penjualnya sering menyebut harga dengan suara keras.", "野菜[やさい]|sayur; 果物[くだもの]|buah; 安[やす]い|murah", "八百屋[やおや]で野菜[やさい]を買[か]います。|Saya membeli sayur di toko sayur.", "八百屋[やおや]"],
  "Pemandian umum": ["Sentō adalah pemandian umum berbayar. Badan dicuci dulu sebelum masuk bak.", "お湯[ゆ]|air panas; 洗[あら]う|mencuci; 入[はい]る|masuk", "銭湯[せんとう]に行[い]きます。|Saya pergi ke pemandian umum.", "銭湯[せんとう]"],
  "Toko bunga": ["Hanaya adalah toko bunga. Anyelir banyak dibeli untuk Hari Ibu.", "花[はな]|bunga; 贈[おく]る|menghadiahkan; きれい|cantik", "花屋[はなや]で花[はな]を買[か]います。|Saya membeli bunga di toko bunga.", "花屋[はなや]"],
  "Kedai sushi": ["Di kedai sushi, sushi bisa dipesan satu per satu langsung ke koki.", "魚[さかな]|ikan; お茶[ちゃ]|teh; おいしい|enak", "寿司[すし]を食[た]べます。|Saya makan sushi.", "寿司[すし]"],
  "Apartemen": ["Hanami-sō adalah nama apartemen. Akhiran 荘 (sō) sering dipakai untuk apartemen kecil yang lama.", "部屋[へや]|kamar; 家賃[やちん]|sewa; 住[す]む|tinggal", "花見荘[はなみそう]に住[す]んでいます。|Saya tinggal di Hanami-so.", "花見荘[はなみそう]"],
  "Lapak festival": ["Yatai adalah lapak makanan, ramai saat matsuri.", "祭[まつ]り|festival; 食[た]べ物[もの]|makanan; 並[なら]ぶ|antre", "屋台[やたい]で焼[や]きそばを買[か]います。|Saya membeli yakisoba di lapak.", "屋台[やたい]"],
  "Masuk lobi": ["Uketsuke adalah meja penerimaan. Dari lobi ini kamu masuk ke pelajaran bidang kerja di pulau ini.", "", "受付[うけつけ]はどこですか。|Meja penerimaannya di mana?", "受付[うけつけ]"],
  "Ujian keterampilan": ["Shiken sentā artinya pusat ujian. Di sini ada kuis tiap bab dan ujian penuh untuk latihan ujian keterampilan SSW (技能評価試験). Soalnya latihan buatan Shirose, bukan soal resmi.", "試験[しけん]|ujian; 問題[もんだい]|soal; 合格[ごうかく]|lulus", "試験[しけん]に合格[ごうかく]したいです。|Saya ingin lulus ujian."],
  "Kaiwa kerja": ["Shokuba no kaiwa artinya percakapan di tempat kerja. Isinya adegan kerja bidang ini, seperti apel pagi, memakai alat, dan melapor ke atasan, lengkap dengan suara dan artinya.", "職場[しょくば]|tempat kerja; 先輩[せんぱい]|senior; 報告[ほうこく]|laporan", "わからないときは、先輩[せんぱい]に聞[き]きます。|Kalau tidak mengerti, saya bertanya ke senior."],

  // 20 bidang kerja SSW (koin di pelabuhan)
  "Kebersihan Gedung": ["Biru kurīningu adalah pekerjaan membersihkan gedung: lantai, kaca, dan toilet, dengan alat dan cairan yang sesuai bahannya.", "掃除[そうじ]|bersih-bersih; 部屋[へや]|ruangan; 水[みず]|air", "床[ゆか]を掃除[そうじ]します。|Saya membersihkan lantai.", "ビルクリーニング"],
  "Perawatan (Kaigo)": ["Kaigo adalah merawat lansia atau orang yang butuh bantuan: makan, mandi, dan berpindah tempat.", "お年寄[としよ]り|lansia; 食事[しょくじ]|makan; 手伝[てつだ]う|membantu", "食事[しょくじ]を手伝[てつだ]います。|Saya membantu makan.", "介護[かいご]"],
  "Manufaktur Makanan": ["Inshokuryōhin seizō adalah produksi makanan dan minuman di pabrik. Kebersihan tangan dan seragam sangat ketat.", "工場[こうじょう]|pabrik; 食[た]べ物[もの]|makanan; 手[て]|tangan", "工場[こうじょう]で働[はたら]いています。|Saya bekerja di pabrik.", "飲食料品製造[いんしょくりょうひんせいぞう]"],
  "Restoran": ["Gaishoku adalah bidang restoran: memasak, melayani tamu, dan mengelola toko.", "ご飯[はん]|makanan, nasi; 料理[りょうり]|masakan; お客[きゃく]さん|tamu", "何[なに]を食[た]べますか。|Mau makan apa?", "外食[がいしょく]"],
  "Pertanian": ["Nōgyō artinya pertanian: menanam, merawat, dan memanen sayur, buah, atau padi.", "畑[はたけ]|ladang; 水[みず]|air; 野菜[やさい]|sayur", "畑[はたけ]で働[はたら]きます。|Saya bekerja di ladang.", "農業[のうぎょう]"],
  "Konstruksi": ["Kensetsu artinya konstruksi, membangun jalan, jembatan, dan gedung. Slogan di lokasi kerja: 安全第一, keselamatan nomor satu.", "危[あぶ]ない|berbahaya; 仕事[しごと]|pekerjaan; 道具[どうぐ]|alat", "ヘルメットをかぶってください。|Pakai helm.", "建設[けんせつ]"],
  "Akomodasi": ["Shukuhaku adalah bidang penginapan: resepsionis, layanan tamu, dan menyiapkan kamar di hotel atau ryokan.", "ホテル|hotel; 客[きゃく]|tamu; 部屋[へや]|kamar", "ご予約[よやく]のお名前[なまえ]は？|Reservasi atas nama siapa?", "宿泊[しゅくはく]"],
  "Peternakan": ["Chikusan artinya peternakan: memelihara sapi, babi, atau ayam dan menjaga kandangnya tetap bersih.", "牛[うし]|sapi; 鶏[にわとり]|ayam; 牛乳[ぎゅうにゅう]|susu", "牛[うし]がたくさんいます。|Ada banyak sapi.", "畜産[ちくさん]"],
  "Perikanan": ["Gyogyō artinya perikanan, menangkap ikan di laut. Budidaya ikan disebut 養殖 (yōshoku).", "魚[さかな]|ikan; 船[ふね]|kapal; 海[うみ]|laut", "船[ふね]で魚[さかな]をとります。|Saya menangkap ikan dengan kapal.", "漁業[ぎょぎょう]"],
  "Perawatan Mobil": ["Jidōsha seibi adalah memeriksa dan memperbaiki mobil. Pemeriksaan wajib berkala di Jepang disebut 車検 (shaken).", "車[くるま]|mobil; 直[なお]す|memperbaiki; 乗[の]る|naik", "車[くるま]を直[なお]します。|Saya memperbaiki mobil.", "自動車整備[じどうしゃせいび]"],
  "Manufaktur Industri": ["Seizōgyō artinya industri manufaktur: mengolah logam, merakit mesin, dan membuat komponen elektronik.", "機械[きかい]|mesin; 作[つく]る|membuat; 働[はたら]く|bekerja", "機械[きかい]を止[と]めてください。|Tolong hentikan mesinnya.", "製造業[せいぞうぎょう]"],
  "Industri Kayu": ["Mokuzai sangyō adalah industri kayu, dari menggergaji batang sampai membuat papan dan kayu lapis.", "木[き]|pohon, kayu; 家[いえ]|rumah; 切[き]る|memotong", "木[き]を切[き]ります。|Saya memotong kayu.", "木材産業[もくざいさんぎょう]"],
  "Transportasi Mobil": ["Jidōsha unsō adalah bidang angkutan: menyetir truk, taksi, atau bus. Butuh SIM Jepang.", "運転[うんてん]|menyetir; 車[くるま]|mobil; 荷物[にもつ]|barang", "トラックを運転[うんてん]します。|Saya menyetir truk.", "自動車運送[じどうしゃうんそう]"],
  "Kehutanan": ["Ringyō artinya kehutanan: menanam, merawat, dan menebang pohon di gunung.", "森[もり]|hutan; 山[やま]|gunung; 木[き]|pohon", "山[やま]で働[はたら]きます。|Saya bekerja di gunung.", "林業[りんぎょう]"],
  "Linen": ["Rinen sapurai adalah jasa mencuci dan menyediakan seprai, handuk, dan seragam untuk hotel dan rumah sakit.", "洗濯[せんたく]|mencuci; シーツ|seprai; 洗[あら]う|mencuci", "シーツを洗[あら]います。|Saya mencuci seprai.", "リネンサプライ"],
  "Kereta": ["Tetsudō artinya perkeretaapian: merawat rel, listrik, dan gerbong supaya kereta aman dan tepat waktu.", "電車[でんしゃ]|kereta listrik; 速[はや]い|cepat; 駅[えき]|stasiun", "駅[えき]で働[はたら]きます。|Saya bekerja di stasiun.", "鉄道[てつどう]"],
  "Perkapalan": ["Zōsen artinya pembuatan kapal: mengelas, mengecat, dan memasang mesin di galangan.", "船[ふね]|kapal; 海[うみ]|laut; 大[おお]きい|besar", "船[ふね]を造[つく]っています。|Saya sedang membuat kapal.", "造船[ぞうせん]"],
  "Logistik": ["Butsuryū sōko adalah gudang logistik: menerima, menyimpan, mengambil, dan mengirim barang.", "箱[はこ]|kotak; 荷物[にもつ]|barang; 運[はこ]ぶ|membawa", "荷物[にもつ]を運[はこ]びます。|Saya membawa barang.", "物流倉庫[ぶつりゅうそうこ]"],
  "Daur Ulang": ["Shigen junkan adalah mengolah sampah menjadi bahan yang bisa dipakai lagi. Kata sehari-harinya リサイクル (risaikuru).", "ごみ|sampah; 捨[す]てる|membuang; 缶[かん]|kaleng", "ごみを捨[す]ててください。|Tolong buang sampahnya.", "資源循環[しげんじゅんかん]"],
  "Penerbangan": ["Kōkū artinya penerbangan. Bidang SSW-nya mencakup layanan darat di bandara dan perawatan pesawat.", "空港[くうこう]|bandara; 飛行機[ひこうき]|pesawat; 飛[と]ぶ|terbang", "空港[くうこう]で働[はたら]きたいです。|Saya ingin bekerja di bandara.", "航空[こうくう]"],

  // bos arena
  "Raja Slime · N5": ["Suraimu ō artinya raja slime. 王 (ō) adalah kanji raja, hanya empat goresan.", "王[おう]|raja; 弱[よわ]い|lemah; 緑[みどり]|hijau", "スライムは弱[よわ]いです。|Slime itu lemah.", "スライム王[おう]"],
  "Payung Karakasa · N5": ["Karakasa obake adalah payung tua yang hidup setelah dibuang pemiliknya: bermata satu, berkaki satu, suka menjulurkan lidah.", "傘[かさ]|payung; 目[め]|mata; 古[ふる]い|tua, usang", "傘[かさ]に目[め]があります。|Payungnya punya mata.", "から傘[かさ]お化[ば]け"],
  "Api Hitodama · N5": ["Hitodama adalah bola api biru di cerita hantu musim panas Jepang, dipercaya sebagai arwah orang.", "人[ひと]|orang; 火[ひ]|api; 青[あお]い|biru", "夜[よる]、青[あお]い火[ひ]を見[み]ました。|Malam-malam saya melihat api biru.", "人魂[ひとだま]"],
  "Kappa Sungai · N4": ["Kappa tinggal di sungai. Kekuatannya ada pada air di cekungan kepalanya, dan makanan kesukaannya mentimun. Karena itu gulungan sushi mentimun disebut kappa maki.", "川[かわ]|sungai; 水[みず]|air; 泳[およ]ぐ|berenang", "河童[かっぱ]は川[かわ]に住[す]んでいます。|Kappa tinggal di sungai.", "河童[かっぱ]"],
  "Nekomata · N4": ["Nekomata adalah kucing yang umurnya sangat tua sampai ekornya terbelah dua dan bisa memakai sihir.", "猫[ねこ]|kucing; 二[ふた]つ|dua buah; 長[なが]い|panjang", "この猫[ねこ]はしっぽが二[ふた]つあります。|Kucing ini ekornya dua.", "猫又[ねこまた]"],
  "Daruma Raksasa · N3": ["Daruma adalah boneka tekad. Lukis satu matanya saat membuat target, lalu lukis mata satunya kalau target itu tercapai.", "願[ねが]う|berharap; 目標[もくひょう]|target; 合格[ごうかく]|lulus", "合格[ごうかく]したら、だるまの目[め]を書[か]きます。|Kalau lulus, saya lukis mata darumanya.", "だるま"],
  "Rubah Ekor Sembilan · N3": ["Kyūbi no kitsune adalah rubah sakti berekor sembilan. Makin tua seekor rubah, makin banyak ekornya.", "狐[きつね]|rubah; 尾[お]|ekor; 化[ば]ける|berubah wujud", "狐[きつね]は人[ひと]に化[ば]けると言[い]われています。|Konon rubah bisa berubah menjadi manusia.", "九尾[きゅうび]の狐[きつね]"],
  "Laba-laba Tsuchigumo · N2": ["Tsuchigumo adalah laba-laba raksasa yang tinggal di gua. Dalam drama Noh, ia melempar benang ke arah prajurit.", "蜘蛛[くも]|laba-laba; 糸[いと]|benang; 倒[たお]す|mengalahkan", "武士[ぶし]が土蜘蛛[つちぐも]を倒[たお]した。|Prajurit mengalahkan tsuchigumo.", "土蜘蛛[つちぐも]"],
  "Tengkorak Gashadokuro · N1": ["Gashadokuro adalah kerangka raksasa yang berjalan malam hari. Namanya dari bunyi giginya: gachi-gachi.", "骨[ほね]|tulang; 巨大[きょだい]な|raksasa; 現[あらわ]れる|muncul", "夜中[よなか]に巨大[きょだい]な骸骨[がいこつ]が現[あらわ]れる。|Tengah malam muncul kerangka raksasa.", "がしゃどくろ"],
  "Golem Lumut · N4": ["Gōremu adalah raksasa batu yang badannya ditumbuhi lumut. Lumut dalam bahasa Jepang 苔 (koke).", "石[いし]|batu; 緑[みどり]|hijau; 重[おも]い|berat", "ゴーレムは大[おお]きいです。|Golem itu besar.", "ゴーレム"],
  "Oni Merah · N3": ["Akaoni artinya oni merah. Oni adalah raksasa bertanduk dalam cerita rakyat Jepang, biasanya membawa gada besi.", "赤[あか]い|merah; 大[おお]きい|besar; 怖[こわ]い|menakutkan", "赤鬼[あかおに]は怖[こわ]いです。|Oni merah itu menakutkan.", "赤鬼[あかおに]"],
  "Tengu · N2": ["Tengu adalah makhluk gunung berhidung panjang yang bisa terbang. Ungkapan 天狗になる berarti menjadi sombong.", "鼻[はな]|hidung; 飛[と]ぶ|terbang; 山[やま]|gunung", "天狗[てんぐ]の鼻[はな]は長[なが]いです。|Hidung tengu panjang.", "天狗[てんぐ]"],
  "Naga Biru · N1": ["Ryū artinya naga. Dalam cerita Jepang, naga sering menjadi penjaga air dan pembawa hujan.", "空[そら]|langit; 雨[あめ]|hujan; 青[あお]い|biru", "龍[りゅう]が空[そら]を飛[と]びます。|Naga terbang di langit.", "龍[りゅう]"],
  "Samurai Bayangan · N1": ["Kagemusha adalah orang yang menyamar sebagai panglima untuk menipu musuh, secara harfiah prajurit bayangan.", "黒[くろ]い|hitam; 強[つよ]い|kuat; 怖[こわ]い|menakutkan", "影武者[かげむしゃ]は強[つよ]いです。|Samurai bayangan itu kuat.", "影武者[かげむしゃ]"],
};

const KOTAK = {
  ...SARANA.KOTAK,
  akihabara: { "Halte bus": [11.5, 81.5, 14.3, 10.5], "Game center": [8.8, 26.5, 18, 31], "Toko elektronik": [0, 29.5, 8.8, 28], "Toko manga": [26.8, 28.5, 13, 29], "Komponen radio": [60, 24.5, 14.8, 33], "Maid café": [75, 30.5, 11, 27], "Stasiun Akihabara": [86, 38.2, 14, 19.5], "Kios takoyaki": [64.4, 73, 7.4, 13.2] },
  asakusa: { "Halte bus": [11.5, 82, 14, 10], "Kaminarimon": [32.5, 66.5, 22, 22.5], "Jalan Nakamise": [36, 53, 11, 13], "Kuil Sensoji": [29, 1, 26, 27], "Pagoda": [15.5, 10, 10, 32], "Ramalan": [26.5, 28, 6, 8.5], "Toko senbei": [14.5, 62, 12, 18.5], "Becak Jepang": [50.5, 82.5, 7.5, 9.5] },
  shibuya: { "Stasiun Shibuya": [68.7, 76.9, 14.8, 20.4], "Halte bus": [25.8, 88.7, 12.8, 8.6], "Patung Hachiko": [60.6, 73.5, 6, 15.5], "Shirose 100 · Belanja": [4, 19.3, 12.3, 40.7], "Kafe & Buku · Cerita": [28, 1.5, 13.9, 33.8], "Toko Musik · Choukai": [46.9, 0, 7.1, 11.6], "Game Center": [11.8, 6.2, 6.2, 11.4], "Gang ramen": [19.8, 39.2, 6.4, 13.5], "Department store": [18.6, 3.2, 8.4, 15.4], "Pos polisi": [68.5, 60.9, 5.7, 9.4] },
  shinjuku: { "Stasiun Shinjuku": [38.6, 73.8, 17.6, 20], "Halte bus": [83.4, 88.2, 12.1, 8.4], "Gerbang Kabukicho": [43.2, 32.6, 16.6, 16.7], "Bioskop kaiju": [60, 0, 13.7, 37], "Kucing raksasa": [61.1, 56.9, 19.3, 24.6], "Gang kenangan": [0.4, 54.5, 28, 37.5], "Golden Gai · Kaiwa": [77.6, 14.1, 14, 30.8], "Toko Buku · Rangkuman": [37.7, 53.3, 9.4, 18.8], "Toko elektronik": [92.6, 60, 7.4, 22], "Menara kembar": [1.1, 2, 19.5, 47.3], "Pos polisi": [58.6, 87.3, 7, 10.4] },
  haneda: { "Halte bus": [11.7, 69.3, 13.9, 10.5], "Kedatangan": [19, 58.6, 13, 7], "Masuk lobi Penerbangan": [34.2, 56.8, 31.8, 8.5], "Keberangkatan": [68, 58.6, 13.2, 7], "Stasiun monorel": [0, 56.8, 11, 7.5], "Taksi": [58.6, 75.8, 16.9, 9.5] },
  kerajaan: { "Shirose House": [60, 23, 12, 28], "Shirose Mart": [14.1, 71.5, 13.1, 12.8], "Klinik": [28.8, 69, 9, 15.8], "Bar Shirose · Game": [90.8, 31.7, 8.2, 18], "Halte bus": [.8, 65.3, 12.5, 7], "Akademi": [23.1, 37, 8.6, 18], "Toko Baju": [41.4, 34.2, 8, 17.5],
    "Salon": [55.4, 17.3, 4.8, 17.5], "Perpustakaan": [51.9, 0, 8, 18.7], "Kuil Hafalan": [28.5, 23.3, 4.7, 12.4], "Juku · Ujian": [62.6, 81, 8.6, 17.6], "Kafe Cerita": [52.2, 58.5, 8.4, 18.5] },
  desa: { "Rumah Pak Haryo": [14.8, 10.7, 17.5, 21], "Onsen (Santai)": [50.8, 8, 14.6, 18.8], "Toko Buku": [4.5, 50.3, 14.3, 20.5], "Toko Serba Ada": [23.2, 69.5, 14.2, 20.5], "Kedai Ramen": [45, 74.3, 13.6, 16.8], "Pasar": [33.3, 30.3, 15, 12.5], "Kolam mancing · Misi": [69.2, 68, 26, 28], "Gerbang Oni · Arena Bos": [81.8, 2.5, 12.3, 18] },
  konbini: { "Kasir · Shop": [63.1, 34.2, 27.7, 14.2], "Minuman": [10.8, 15.1, 29.3, 20.3], "Onigiri & bento": [41.8, 16.4, 17.9, 19.2], "Camilan": [11.7, 37.9, 32.8, 11.6], "Mi cup": [8.5, 56.2, 35.6, 12.6], "Es krim": [49.5, 50.8, 13.0, 13.2], "Majalah": [71.8, 50.3, 21.1, 16.8], "Kopi & ATM": [62.6, 17.1, 5.0, 18.7], "Bahan masak": [10.8, 15.1, 8.2, 20.3] },
  klinik: { "Misi harian": [64.2, 33.4, 20.1, 13.6], "Ranjang periksa": [20.3, 26.5, 8.8, 17.1], "Lemari obat": [34.5, 23.8, 9.4, 11.0], "Periksa mata": [50.8, 14.0, 3.3, 21.2], "Ruang tunggu": [35.5, 48.9, 20.7, 21.5] },
  kafe: { "Cerita & Berita": [56.0, 28.6, 26.1, 16.4], "Rak buku": [17.3, 21.3, 7.2, 17.8], "Meja tamu": [41.6, 32.2, 12.8, 9.8], "Meja jendela": [21.2, 51.6, 14.1, 10.7] },
  sekolah: { "Halte bus": [20, 84, 13, 7.5], "Sekolah Shirose": [42, 7, 16, 46.5], "Gedung 8": [71.2, 23.8, 21.5, 32.5], "Kantin": [3, 59, 20, 23], "Patung pendiri": [31.5, 59, 3, 9.5] },
  halaman: { "Rumah kamu": [43.3, 34.3, 13.5, 16], "Papan info": [32.7, 55.3, 8.6, 11], "Tempat ngerokok": [71.5, 53, 21, 23], "Mesin minuman": [62.2, 56.8, 6.9, 9] },
};

const TANAMAN = (k) => ["Tanaman hias", "観葉植物[かんようしょくぶつ]", k, "Tanaman yang dipelihara untuk dinikmati daunnya. Potnya disebut 植木鉢 (uekibachi).", "葉[は]|daun; 緑[みどり]|hijau; 水[みず]|air", "毎日[まいにち]水[みず]をやります。|Saya menyiramnya setiap hari."];
const SEPEDA = (k) => ["Sepeda", "自転車[じてんしゃ]", k, "Kendaraan harian banyak orang Jepang. Parkirnya harus di tempat khusus, 駐輪場 (chūrinjō). Kalau sembarangan, sepedanya bisa diangkut petugas.", "乗[の]る|naik; 鍵[かぎ]|kunci; 止[と]める|memarkir", "自転車[じてんしゃ]で学校[がっこう]へ行[い]きます。|Saya pergi ke sekolah naik sepeda."];
const LAIN = {
  ...SARANA.LAIN,
  shibuya: [
    ["Layar raksasa", "大型[おおがた]ビジョン", [28.9, 13.3, 12, 15.2], "Layar iklan besar di dinding gedung. Tulisannya 日本へようこそ, selamat datang di Jepang.", "テレビ|televisi; 見[み]る|melihat; 大[おお]きい|besar", "大[おお]きいテレビですね。|TV-nya besar, ya."],
    ["Kereta", "電車[でんしゃ]", [72.2, 25.2, 7.4, 40], "Kereta hijau yang berputar mengelilingi pusat Tokyo. Satu putaran sekitar satu jam dan lewat Shibuya, Shinjuku, serta Ueno.", "緑[みどり]|hijau; 駅[えき]|stasiun; 次[つぎ]|berikutnya", "電車[でんしゃ]が来[き]ました。|Keretanya datang."],
    ["Lampu lalu lintas", "信号[しんごう]", [[30.5, 34.2, 2.2, 8.5], [68.8, 32.1, 2.2, 8.8], [15.4, 63.1, 2.5, 9.3], [64.6, 68.8, 2.6, 9.2]], "Lampu hijau di Jepang disebut 青 (ao), biru, bukan 緑 (midori). Itu kebiasaan lama yang masih dipakai sampai sekarang.", "青[あお]|hijau (lampu), biru; 赤[あか]|merah; 止[と]まる|berhenti", "信号[しんごう]が青[あお]になりました。|Lampunya sudah hijau."],
    ["Gerbang Center-gai", "センター街[がい]", [22.4, 31.4, 5.9, 6.9], "Jalan pejalan kaki yang ramai anak muda, penuh toko baju, makanan cepat saji, dan game center.", "若[わか]い|muda; 歩[ある]く|berjalan kaki; 店[みせ]|toko", "センター街[がい]を歩[ある]きます。|Saya berjalan di Center-gai."],
    ["Kedai gyudon", "牛丼[ぎゅうどん]", [0, 62, 7, 20], "Nasi dengan irisan daging sapi manis asin. Murah, cepat, dan kedainya buka 24 jam, 24時間 (nijūyo-jikan).", "牛肉[ぎゅうにく]|daging sapi; ご飯[はん]|nasi; 安[やす]い|murah", "牛丼[ぎゅうどん]を一[ひと]つください。|Minta satu gyudon."],
    ["Kafe manga", "まんが喫茶[きっさ]", [94.3, 2, 5.7, 15.2], "Kafe tempat membaca komik sepuasnya, bayarnya per jam. Biasanya ada komputer dan bilik pribadi. Singkatannya まんきつ (mankitsu).", "読[よ]む|membaca; 時間[じかん]|jam, waktu; 本[ほん]|buku", "まんが喫茶[きっさ]で漫画[まんが]を読[よ]みます。|Saya membaca komik di kafe manga."],
    ["Pencakar langit", "超高層[ちょうこうそう]ビル", [83.4, 33.5, 16.4, 62.8], "Gedung yang sangat tinggi. Dari atapnya Shibuya terlihat seperti maket, apalagi malam hari.", "高[たか]い|tinggi; 上[うえ]|atas; 見[み]る|melihat", "このビルは高[たか]いです。|Gedung ini tinggi."],
  ],
  shinjuku: [
    ["Menara kepompong", "高層[こうそう]ビル", [21.8, 0.3, 8, 38.5], "Gedung berbentuk kepompong yang isinya sekolah. Bentuk itu lambang murid yang dirawat sampai siap terbang.", "学校[がっこう]|sekolah; 学生[がくせい]|murid; 勉強[べんきょう]|belajar", "このビルの中[なか]に学校[がっこう]があります。|Di dalam gedung ini ada sekolah."],
    ["Air mancur", "噴水[ふんすい]", [72.9, 89.7, 5.2, 6.9], "Air mancur di alun-alun depan stasiun, tempat orang duduk sambil menunggu teman.", "水[みず]|air; 公園[こうえん]|taman; 涼[すず]しい|sejuk", "噴水[ふんすい]の前[まえ]で待[ま]っています。|Saya menunggu di depan air mancur."],
    ["Toko obat", "ドラッグストア", [47.4, 55.8, 6.4, 14.2], "Menjual obat, kosmetik, sampo, sampai camilan. Harganya sering lebih murah daripada minimarket.", "薬[くすり]|obat; 店[みせ]|toko; 安[やす]い|murah", "ドラッグストアで薬[くすり]を買[か]います。|Saya membeli obat di toko obat."],
    ["Kedai ramen", "ラーメン屋[や]", [54.4, 55.8, 6.5, 14.2], "Akhiran 屋 (ya) berarti toko atau kedai. Banyak kedai ramen di Shinjuku buka sampai lewat tengah malam.", "麺[めん]|mi; 熱[あつ]い|panas; 待[ま]つ|menunggu", "ラーメンはおいしいです。|Ramen itu enak."],
    ["Karaoke", "カラオケ", [41.2, 0, 5.5, 10.8], "Singkatan dari 空 (kara, kosong) dan オーケストラ (ōkesutora): orkestra kosong, alias musik tanpa penyanyi. Bayarnya per jam per orang.", "歌[うた]う|menyanyi; 部屋[へや]|ruangan; 声[こえ]|suara", "カラオケで日本[にほん]の歌[うた]を歌[うた]います。|Saya menyanyikan lagu Jepang di karaoke."],
    ["Kereta jingga", "電車[でんしゃ]", [28.3, 43.1, 6.8, 46.6], "Kereta jingga ini jalur cepat dari Shinjuku ke Stasiun Tokyo. Kereta cepat disebut 快速 (kaisoku), yang berhenti di semua stasiun 各駅停車 (kakueki teisha).", "乗[の]る|naik; 速[はや]い|cepat; 駅[えき]|stasiun", "この電車[でんしゃ]は速[はや]いです。|Kereta ini cepat."],
  ],
  haneda: [
    ["Pesawat", "飛行機[ひこうき]", [[62, 2.3, 15.4, 14.2], [26.9, 6, 13.6, 12.5], [12.5, 13.3, 19.5, 25], [40.2, 13.3, 19.6, 25], [68, 13.3, 19.6, 25]], "Pesawat terbang. 飛 berarti terbang, 機 berarti mesin. Pesawat yang lepas landas disebut 離陸 (ririku), yang mendarat 着陸 (chakuriku).", "飛[と]ぶ|terbang; 空[そら]|langit; 乗[の]る|naik", "飛行機[ひこうき]に乗[の]ります。|Saya naik pesawat."],
    ["Landasan pacu", "滑走路[かっそうろ]", [0, 11.5, 26, 6.5], "Jalur panjang tempat pesawat lepas landas dan mendarat. Haneda punya empat landasan.", "長[なが]い|panjang; 飛[と]ぶ|terbang; 飛行機[ひこうき]|pesawat", "滑走路[かっそうろ]はとても長[なが]いです。|Landasannya sangat panjang."],
    ["Menara pengawas", "管制塔[かんせいとう]", [89.5, 25.7, 9.3, 39.3], "Menara tempat petugas mengatur lalu lintas pesawat. 塔 berarti menara, seperti pada kata menara kuil.", "飛行機[ひこうき]|pesawat; 高[たか]い|tinggi; 空[そら]|langit", "管制塔[かんせいとう]は高[たか]いです。|Menara pengawasnya tinggi."],
    ["Kereta bagasi", "カート", [[26.7, 29.4, 13.9, 4.8], [54.7, 29.4, 13.9, 4.8]], "Kereta kecil yang menarik gerobak berisi bagasi dari terminal ke pesawat.", "荷物[にもつ]|bagasi; 運[はこ]ぶ|mengangkut; 重[おも]い|berat", "カートで荷物[にもつ]を運[はこ]びます。|Bagasi diangkut dengan kereta bagasi."],
    ["Garbarata", "搭乗橋[とうじょうきょう]", [[13, 32.3, 8, 8], [41.3, 32.3, 7.5, 8], [69.5, 32.3, 7, 8]], "Lorong yang menghubungkan terminal dengan pintu pesawat. 橋 berarti jembatan.", "橋[はし]|jembatan; 入[はい]る|masuk; 飛行機[ひこうき]|pesawat", "ここから飛行機[ひこうき]に乗[の]ります。|Naik pesawat dari sini."],
    ["Monorel", "モノレール", [0, 43.5, 10, 6.8], "Kereta yang berjalan di atas satu rel. Monorel Haneda dibuka tahun 1964, menjelang Olimpiade Tokyo.", "駅[えき]|stasiun; 速[はや]い|cepat; 窓[まど]|jendela", "モノレールの窓[まど]から海[うみ]が見[み]えます。|Dari jendela monorel terlihat laut."],
    ["Bus bandara", "リムジンバス", [[25.2, 71, 21.4, 15.8], [76.2, 71, 22.1, 15.8]], "Bus langsung dari bandara ke stasiun besar dan hotel. Koper disimpan di bagasi bawah.", "空港[くうこう]|bandara; 乗[の]る|naik; 席[せき]|kursi", "リムジンバスでホテルへ行[い]きます。|Saya pergi ke hotel naik bus bandara."],
    ["Mesin minuman", "自動販売機[じどうはんばいき]", [34.3, 61, 5, 7.4], "Mesin penjual otomatis, sering disingkat 自販機 (jihanki). Sisa uang yen receh bisa dihabiskan di sini sebelum pulang.", "お金[かね]|uang; 水[みず]|air; 買[か]う|membeli", "自動販売機[じどうはんばいき]で水[みず]を買[か]います。|Saya membeli air di mesin minuman."],
    ["Koper", "スーツケース", [[61, 65.8, 3.6, 7.5], [67.1, 66, 3.5, 5.7]], "Koper besar. Barang yang dibawa ke dalam kabin disebut 手荷物 (tenimotsu).", "荷物[にもつ]|barang bawaan; 旅行[りょこう]|perjalanan; 重[おも]い|berat", "スーツケースは重[おも]いです。|Kopernya berat."],
    ["Zebra cross", "横断歩道[おうだんほどう]", [46.1, 80.8, 8.2, 13], "Tempat menyeberang jalan. Tunggu lampu hijau walaupun jalannya kosong.", "渡[わた]る|menyeberang; 道[みち]|jalan; 右[みぎ]|kanan", "横断歩道[おうだんほどう]を渡[わた]ります。|Saya menyeberang di zebra cross.", 1],
  ],
  kerajaan: [
    ["Toko sayur", "八百屋[やおや]", [12, 8.7, 8.6, 18.3], "Toko sayur dan buah. Kanjinya berarti delapan ratus, maksudnya menjual banyak sekali macam barang.", "野菜[やさい]|sayur; 果物[くだもの]|buah; おいしい|enak", "八百屋[やおや]でトマトを買[か]います。|Saya beli tomat di toko sayur."],
    ["Pemandian umum", "銭湯[せんとう]", [2.5, 20.7, 9.2, 17.3], "Tempat mandi berbayar di lingkungan perumahan. Bedanya dengan onsen: airnya biasanya air biasa yang dipanaskan.", "お風呂[ふろ]|bak mandi; 男[おとこ]の人[ひと]|laki-laki; 女[おんな]の人[ひと]|perempuan", "銭湯[せんとう]でお風呂[ふろ]に入[はい]ります。|Saya mandi di pemandian umum."],
    ["Apotek", "薬屋[くすりや]", [5, 38.9, 8.7, 17.3], "Papannya bertuliskan くすり, obat. Toko obat besar yang juga menjual sampo dan camilan disebut ドラッグストア.", "薬[くすり]|obat; 風邪[かぜ]|masuk angin, flu; 飲[の]む|minum", "薬屋[くすりや]で風邪薬[かぜぐすり]を買[か]いました。|Saya membeli obat flu di apotek."],
    ["Kedai ramen", "ラーメン屋[や]", [32.3, 32, 7.9, 21.2], "Akhiran 屋 (ya) berarti toko atau kedai. Kain merah dan lentera sering dipakai kedai ramen supaya terlihat dari jauh.", "麺[めん]|mi; 熱[あつ]い|panas; 待[ま]つ|menunggu", "このラーメン屋[や]は人気[にんき]があります。|Kedai ramen ini populer."],
    ["Toko kue", "ケーキ屋[や]", [62.3, 57.5, 8, 18], "Toko kue. Di Jepang, malam Natal identik dengan kue krim stroberi.", "甘[あま]い|manis; 誕生日[たんじょうび]|ulang tahun; いちご|stroberi", "ケーキを二[ふた]つください。|Minta dua potong kue."],
    ["Toko bunga", "花屋[はなや]", [71.8, 57.5, 8.6, 19.5], "花 (bunga) ditambah 屋 (toko). Rangkaian bunga disebut 花束 (hanataba).", "花[はな]|bunga; きれい|cantik; あげる|memberi", "母[はは]に花[はな]をあげます。|Saya memberi bunga untuk ibu."],
    ["Kedai sushi", "寿司屋[すしや]", [87.7, 57.2, 5.5, 17.3], "Kedai sushi. Yang piringnya berputar di atas ban berjalan disebut 回転寿司 (kaitenzushi) dan lebih murah.", "魚[さかな]|ikan; おいしい|enak; わさび|wasabi", "寿司屋[すしや]で昼[ひる]ご飯[はん]を食[た]べます。|Saya makan siang di kedai sushi."],
    ["Bus", "バス", [13.7, 55.8, 12.8, 10.2], "Ambil tiket atau tempelkan kartu saat naik, lalu tekan tombol kalau mau turun di halte berikutnya.", "道[みち]|jalan; 切符[きっぷ]|tiket; 降[お]りる|turun", "次[つぎ]のバス停[てい]で降[お]ります。|Saya turun di halte berikutnya."],
    ["Lampu lalu lintas", "信号[しんごう]", [61.8, 55.2, 2, 2.4], "Lampu hijau di Jepang disebut 青 (ao), biru, bukan 緑 (midori). Itu kebiasaan lama yang masih dipakai sampai sekarang.", "青[あお]|hijau (lampu), biru; 赤[あか]|merah; 止[と]まる|berhenti", "信号[しんごう]が赤[あか]です。|Lampunya merah."],
    ["Tempat parkir", "駐車場[ちゅうしゃじょう]", [44.8, 80, 15.1, 9], "Tempat parkir mobil. Parkir di kota besar mahal, dan pemilik mobil wajib punya bukti tempat parkir.", "車[くるま]|mobil; 止[と]める|memarkir; お金[かね]|uang", "駐車場[ちゅうしゃじょう]に車[くるま]を止[と]めます。|Saya memarkir mobil di tempat parkir."],
    ["Lapak festival", "屋台[やたい]", [[3.6, 84.3, 3.3, 6.2], [10.5, 86.7, 3.4, 6], [17.5, 86.7, 3.4, 6]], "Lapak makanan yang bisa dibongkar pasang. Saat festival, deretan yatai menjual takoyaki, yakisoba, dan permen apel.", "祭[まつ]り|festival; 焼[や]きそば|mi goreng; 熱[あつ]い|panas", "屋台[やたい]でたこ焼[や]きを食[た]べました。|Saya makan takoyaki di lapak."],
    ["Bendera festival", "祭[まつ]り", [23.4, 82, 1.5, 7.8], "Tulisan di kain merah ini 祭り, festival. Hampir setiap daerah punya festival sendiri, paling ramai di musim panas.", "夏[なつ]|musim panas; 踊[おど]る|menari; 花火[はなび]|kembang api", "夏[なつ]に祭[まつ]りがあります。|Ada festival di musim panas."],
    ["Kotak telepon umum", "公衆電話[こうしゅうでんわ]", [[21.6, 51, 1.6, 4.3], [87.7, 47, 1.5, 4]], "Telepon umum. Sekarang sudah jarang, tetapi tetap disimpan untuk keadaan darurat seperti gempa.", "電話[でんわ]|telepon; 番号[ばんごう]|nomor; 十円[じゅうえん]|sepuluh yen", "公衆電話[こうしゅうでんわ]はどこですか。|Telepon umum di mana?"],
  ],
  desa: [
    ["Sawah", "田[た]んぼ", [[0, 0, 17, 22], [0, 81, 16, 19]], "Sawah berair tempat menanam padi. Padi ditanam sekitar Mei sampai Juni dan dipanen pada musim gugur.", "米[こめ]|beras; ご飯[はん]|nasi; 水[みず]|air", "田[た]んぼで米[こめ]を作[つく]ります。|Beras dihasilkan di sawah."],
    ["Sumur", "井戸[いど]", [48, 45.5, 5, 9.7], "Sumber air sebelum ada ledeng. Obrolan ibu-ibu tetangga disebut 井戸端会議, rapat di pinggir sumur.", "水[みず]|air; 深[ふか]い|dalam; 冷[つめ]たい|dingin", "井戸[いど]の水[みず]は冷[つめ]たいです。|Air sumurnya dingin."],
    ["Kebun sayur", "畑[はたけ]", [13.5, 33.8, 6.2, 4.8], "Lahan kering untuk sayur. Kalau berair dan ditanami padi, namanya 田んぼ (tanbo).", "野菜[やさい]|sayur; 土[つち]|tanah; 花[はな]|bunga", "畑[はたけ]に野菜[やさい]があります。|Di kebun ada sayur."],
    ["Bambu", "竹[たけ]", [33, 0, 14.8, 10], "Tumbuh sangat cepat. Rebungnya, 竹の子 (takenoko), dimakan pada musim semi.", "木[き]|pohon; 緑[みどり]|hijau; 高[たか]い|tinggi", "竹[たけ]がたくさんあります。|Ada banyak bambu."],
    ["Gerbang torii", "鳥居[とりい]", [[82, 25.4, 6, 7.5], [77.6, 32.3, 5.7, 7.7]], "Gerbang yang menandai batas dunia sehari-hari dan tempat suci. Orang biasanya membungkuk sedikit sebelum lewat.", "神社[じんじゃ]|kuil Shinto; 赤[あか]い|merah; 大[おお]きい|besar", "赤[あか]い鳥居[とりい]があります。|Ada torii merah."],
    ["Bak air panas", "露天風呂[ろてんぶろ]", [39.2, 16.3, 8.5, 9.6], "Bak berendam di luar ruangan. Paling enak saat udara dingin, apalagi kalau turun salju.", "石[いし]|batu; 雪[ゆき]|salju; 気持[きも]ちいい|nyaman", "露天風呂[ろてんぶろ]は気持[きも]ちいいです。|Berendam di luar itu nyaman."],
    ["Dermaga kayu", "桟橋[さんばし]", [72.6, 70.5, 3.8, 13.5], "Jembatan pendek ke arah air, tempat perahu merapat atau orang memancing.", "橋[はし]|jembatan; 池[いけ]|kolam; 釣[つ]る|memancing", "桟橋[さんばし]で魚[さかな]を釣[つ]ります。|Saya memancing di dermaga."],
    ["Gerobak", "荷車[にぐるま]", [31, 54, 4.5, 6], "Gerobak untuk membawa barang. 荷 berarti barang bawaan, 車 berarti roda atau kendaraan.", "荷物[にもつ]|barang; 重[おも]い|berat; 引[ひ]く|menarik", "荷車[にぐるま]を引[ひ]きます。|Saya menarik gerobak."],
  ],
  konbini: [
    ["Tempat sampah", "ごみ箱[ばこ]", [31.2, 70.1, 8.7, 9.7], "Dipisah tiga: 缶 (kaleng), 燃 (yang bisa dibakar), dan 瓶 (botol kaca). Di Jepang salah memilah sampah bisa ditegur.", "缶[かん]|kaleng; ごみ|sampah; 捨[す]てる|membuang", "ごみはごみ箱[ばこ]に捨[す]ててください。|Buang sampah di tempat sampah."],
    ["Keranjang belanja", "かご", [61.2, 69.0, 4.6, 9.4], "Ambil satu saat masuk, lalu taruh di meja kasir saat membayar.", "買[か]い物[もの]|belanja; 入[い]れる|memasukkan; 重[おも]い|berat", "かごに入[い]れてください。|Silakan masukkan ke keranjang."],
    ["Rokok", "たばこ", [63.6, 16.0, 11.8, 10.7], "Rokok dijual di belakang kasir dan disebut dengan nomornya. Pembeli harus berumur 20 tahun ke atas.", "番号[ばんごう]|nomor; 二十歳[はたち]|umur 20 tahun; 大人[おとな]|orang dewasa", "たばこは二十歳[はたち]からです。|Rokok boleh mulai umur 20 tahun."],
    ["Keset", "マット", [43.5, 77.0, 13.1, 6.4], "Tulisannya いらっしゃいませ (irasshaimase), selamat datang. Pelanggan tidak perlu menjawab, cukup mengangguk.", "店[みせ]の人[ひと]|pegawai toko; 客[きゃく]|pelanggan; 入口[いりぐち]|pintu masuk", "いらっしゃいませ。|Selamat datang."],
  ],
  klinik: [
    ["Poster cuci tangan", "手洗[てあら]い", [55.2, 14.9, 4.0, 7.8], "Artinya cuci tangan. Hati-hati, お手洗い (otearai) dengan お di depannya berarti toilet.", "手[て]|tangan; 石[せっ]けん|sabun; 洗[あら]う|mencuci", "手[て]をよく洗[あら]ってください。|Cuci tangan baik-baik."],
    ["Poster berkumur", "うがい", [60.0, 14.9, 4.0, 7.8], "Berkumur sampai tenggorokan. Anak-anak Jepang dibiasakan cuci tangan dan berkumur setiap pulang ke rumah.", "口[くち]|mulut; 水[みず]|air; 風邪[かぜ]|flu", "毎日[まいにち]うがいをします。|Saya berkumur setiap hari."],
    ["Dispenser air", "ウォーターサーバー", [58.9, 21.0, 2.9, 13.3], "Dispenser air panas dan dingin. Tombol merah untuk air panas, biru untuk air dingin.", "水[みず]|air; お湯[ゆ]|air panas; 押[お]す|menekan", "水[みず]を飲[の]んでもいいですか。|Boleh minum air?"],
    ["Mainan", "おもちゃ", [76.7, 55.8, 8.7, 11.5], "Sudut mainan dan buku untuk anak yang menunggu giliran diperiksa.", "子供[こども]|anak-anak; 遊[あそ]ぶ|bermain; 本[ほん]|buku", "子供[こども]がおもちゃで遊[あそ]んでいます。|Anak itu bermain dengan mainan."],
    ["Keset", "お大事[だいじ]に", [44.5, 77.4, 11.1, 6.0], "Odaiji ni artinya semoga lekas sembuh. Ucapan ini selalu diberikan kepada orang sakit, termasuk oleh petugas klinik.", "病気[びょうき]|sakit, penyakit; 元気[げんき]|sehat; 休[やす]む|istirahat", "お大事[だいじ]に。|Semoga lekas sembuh."],
    TANAMAN([[63.9, 25.3, 3.3, 7.6], [13.5, 65.4, 3.8, 12.1], [82.2, 67.7, 4.5, 9.8]]),
  ],
  kafe: [
    ["Papan menu", "メニュー", [58.0, 13.5, 17.9, 9.8], "Daftar menu dan harga. 円 (en) adalah mata uang yen. Di papan ini ada kopi, matcha latte, dan kue.", "円[えん]|yen; いくら|berapa harganya; 食[た]べ物[もの]|makanan", "メニューを見[み]せてください。|Tolong perlihatkan menunya."],
    ["Gramofon", "蓄音機[ちくおんき]", [52.0, 19.9, 5.0, 13.8], "Pemutar piringan hitam zaman dulu. 音 berarti suara, 機 berarti mesin.", "音楽[おんがく]|musik; 音[おと]|suara; 古[ふる]い|tua, lama", "これは古[ふる]い蓄音機[ちくおんき]です。|Ini gramofon tua."],
    ["Etalase kue", "ショーケース", [56.9, 28.7, 11.7, 8.6], "Lemari kaca untuk memajang kue. Pilih dari sini, lalu sebutkan pesananmu ke pegawai.", "甘[あま]い|manis; 冷[つめ]たい|dingin; ケーキ|kue", "ケーキがたくさんあります。|Kuenya banyak."],
    ["Mesin kopi", "コーヒーメーカー", [73.0, 29.0, 6.2, 8.4], "Mesin pembuat kopi. Membuat kopi memakai kata khusus: コーヒーをいれる.", "黒[くろ]い|hitam; 熱[あつ]い|panas; おいしい|enak", "コーヒーをいれます。|Saya membuat kopi."],
    ["Sofa", "ソファ", [13.2, 65.4, 10.7, 12.3], "Kursi panjang yang empuk. Bantal kecil di atasnya disebut クッション (kusshon).", "座[すわ]る|duduk; 大[おお]きい|besar; 休[やす]む|istirahat", "ソファに座[すわ]って休[やす]みます。|Saya duduk di sofa dan beristirahat."],
    ["Karpet", "じゅうたん", [40.4, 57.6, 16.5, 17.0], "Karpet besar. Kata serapannya カーペット juga dipakai.", "部屋[へや]|ruangan; 丸[まる]い|bulat; 赤[あか]い|merah", "じゅうたんは赤[あか]いです。|Karpetnya merah.", 1],
    TANAMAN([[82.7, 65.6, 4.0, 12.6], [61.9, 71.4, 3.4, 7.4], [15.1, 58.4, 3.4, 7.2]]),
  ],
  sekolah: [
    ["Mesin minuman", "自動販売機[じどうはんばいき]", [25.2, 67, 2.4, 10.7], "Mesin penjual otomatis, sering disingkat 自販機 (jihanki). Di kampus harganya biasanya lebih murah.", "お金[かね]|uang; 冷[つめ]たい|dingin; 押[お]す|menekan", "自動販売機[じどうはんばいき]でお茶[ちゃ]を買[か]います。|Saya beli teh di mesin minuman."],
    ["Payung taman", "パラソル", [[63.5, 62.7, 5, 9.8], [28.5, 70.7, 5, 9.8], [68.5, 70.7, 5, 9.8]], "Payung besar untuk berteduh dari matahari. Payung hujan disebut 傘 (kasa).", "夏[なつ]|musim panas; 暑[あつ]い|panas (cuaca); 休[やす]む|istirahat", "パラソルの下[した]で休[やす]みます。|Saya istirahat di bawah payung."],
    SEPEDA([66.3, 82, 9.4, 4]),
  ],
  halaman: [
    SEPEDA([6.5, 57, 21.3, 15.2]),
    ["Kolam ikan", "池[いけ]", [23.8, 53.5, 9.8, 10], "Kolam kecil di halaman. Ikan warna-warni di dalamnya 鯉 (koi).", "魚[さかな]|ikan; 泳[およ]ぐ|berenang; 水[みず]|air", "池[いけ]に鯉[こい]がいます。|Ada ikan koi di kolam."],
    ["Kotak surat", "郵便受[ゆうびんう]け", [58, 44.7, 5, 8], "Kotak surat tiap penghuni. Kalau paket datang saat kamu pergi, kurir meninggalkan kertas 不在票 (fuzaihyō) di sini.", "手紙[てがみ]|surat; 来[く]る|datang; 荷物[にもつ]|paket", "手紙[てがみ]が来[き]ました。|Ada surat datang."],
    ["Jemuran", "洗濯物[せんたくもの]", [41.5, 10, 4.7, 7], "Pakaian yang dijemur. Di Jepang orang biasa menjemur di balkon, ベランダ (beranda).", "洗[あら]う|mencuci; 服[ふく]|baju; 天気[てんき]|cuaca", "洗濯物[せんたくもの]がたくさんあります。|Cuciannya banyak."],
    ["Asbak", "灰皿[はいざら]", [[77, 71, 1.9, 7], [85, 71, 1.9, 7]], "Tempat abu dan puntung rokok: 灰 (abu) ditambah 皿 (piring).", "捨[す]てる|membuang; たばこ|rokok; 火[ひ]|api", "灰皿[はいざら]はどこですか。|Asbaknya di mana?"],
  ],
};

const pecah = (s) => (s || "").split(/\s*;\s*/).filter(Boolean).map(b => b.split("|"));
const baca = (jp) => romaji(jp.replace(/([\]ァ-ヶー])の(?=[\u4e00-\u9fff])|([^\s])の(?=[\u4e00-\u9fff])/g, "$1$2 の ").replace(/を/g, " を ").replace(/\](?=[ァ-ヶ]{2})/g, "] ")).replace(/ +/g, " ");   // partikel dipisah spasi
const jepit = (l, t, w, h) => [Math.max(0, Math.min(100 - w, l)), Math.max(0, Math.min(100 - h, t)), w, h];

function kartuTitik(id, sc, t) {
  const arti = labelId(t.label), lobi = arti.startsWith("Masuk lobi ") && arti.slice(11), [apa = t.catatan || "", kata, contoh, jp] = KOSA[lobi ? "Masuk lobi" : arti] || [];
  const bidang = lobi && KOSA[lobi], ekor = t.label.match(/\s([\u3040-\u30ff\u4e00-\u9fff々]+)$/u), tulis = jp || JP[arti] || t.jp || ekor?.[1] || arti;
  const [kal, artiKal] = (contoh || "").split("|"), k = KOTAK[id]?.[arti];
  return {
    k: [k || (t.bos ? jepit(t.x - 5, t.y - 21, 10, 19) : t.ikon ? [t.x - 3.6, ...(t.ky < 40 ? [18.5, 7.2, 18.5] : [41, 7.2, 21.5])] : jepit(t.x - (sc.luas ? 5 : 8), t.y - (sc.luas ? 11 : 17), sc.luas ? 10 : 16, sc.luas ? 13 : 20))],
    jp: tulis, baca: baca(tulis), arti, apa, ke: t.label, lantai: k ? 0 : 1,   // letak bendanya cuma perkiraan: hanya papan namanya yang membuka kartu
    kata: bidang ? [[bidang[3], lobi], ...pecah(bidang[1])] : pecah(kata), contoh: t.kata ? t.kata[0] : [kal, "", artiKal || ""],
  };
}
/** Lengkapi KATA (dunia-kata.js): benda LAIN, lalu semua titik yang belum punya kartu. */
export function lengkapi(KATA, SCENES) {
  for (const [id, sc] of Object.entries(SCENES)) {
    const a = KATA[id] ||= [];
    a.push(...(LAIN[id] || []).map(([arti, jp, k, apa, kata, contoh, lantai]) => { const [kal, ak] = contoh.split("|"); return { k: Array.isArray(k[0]) ? k : [k], jp, baca: baca(jp), arti, apa, kata: pecah(kata), contoh: [kal, "", ak], lantai }; }));
    a.unshift(...sc.titik.filter(t => t.aksi !== "npc" && !a.some(b => b.ke === t.label)).map(t => kartuTitik(id, sc, t)));
  }
}
