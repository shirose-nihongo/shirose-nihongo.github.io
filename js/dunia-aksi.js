/* DUNIA — aksi karakter pemain: duduk, tidur, merokok, lampu, masak, joget, berdoa, berendam, makan, membaca, main game, minum, memberi makan ikan/rusa, dll.
 * Pemain mendekati bendanya → tombol aksi muncul di bawah → karakter (#dn-me) beranimasi di tempat itu (kelas .ak-* di dunia.css) + satu kalimat Jepang.
 * SCENES tidak ditambah titik: tempat aksi milik modul ini (TEMPAT + benda di KATA), penanda kecilnya ditaruh sendiri di #dn-stage.
 * Daftar lengkap aksi untuk komik: docs/dunia-aksi.md. */
import { furi } from "./dunia-label.js?v=20270102c";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { indeksArah } from "./arah.js?v=20261225b";

import { SERU_PETA } from "./dunia-seru-peta.js?v=20270116b";
import { adaCutscene, putarCutscene } from "./dunia-cutscene.js?v=20261229gb1";
const K = (jp, r, a) => [jp, r, a];
/* jenis aksi: ikon, tombol, judul (kata kerja Jepang), pose karakter, efek, kalimat, catatan, bunyi (sfx musik.js) */
export const JENIS = {
  duduk: { ikon: "🪑", tombol: "Duduk", judul: "座[すわ]る", pose: "duduk", kal: K("ちょっと座[すわ]ります。", "Chotto suwarimasu.", "Saya duduk sebentar.") },
  tunggu: { ikon: "🪑", tombol: "Duduk menunggu", judul: "待[ま]つ", pose: "duduk", kal: K("順番[じゅんばん]を待[ま]ちます。", "Junban o machimasu.", "Saya menunggu giliran.") },
  kereta: { ikon: "🪑", tombol: "Duduk menunggu kereta", judul: "待[ま]つ", pose: "duduk", kal: K("次[つぎ]の電車[でんしゃ]を待[ま]ちます。", "Tsugi no densha o machimasu.", "Saya menunggu kereta berikutnya.") },
  belajar: { ikon: "✏️", tombol: "Duduk di bangku", judul: "授業[じゅぎょう]", pose: "duduk", efek: "buku", kal: K("よろしくお願[ねが]いします。", "Yoroshiku onegai shimasu.", "Mohon bimbingannya (diucapkan saat pelajaran dimulai)."), catatan: "Di kelas Jepang, pelajaran dibuka dengan 起立[きりつ]、礼[れい] (berdiri, membungkuk) lalu salam ini." },
  tidur: { ikon: "🛏️", tombol: "Tidur", judul: "寝[ね]る", pose: "tidur", efek: "tidur", kal: K("おやすみなさい。", "Oyasuminasai.", "Selamat tidur."), ucap: "oyasumi", bunyi: "tidur" },
  rokok: { ikon: "🚬", tombol: "Merokok", judul: "タバコを吸[す]う", efek: "rokok", kal: K("ここでタバコを吸[す]ってもいいですか。", "Koko de tabako o sutte mo ii desu ka.", "Boleh merokok di sini?"),
    catatan: "Di Jepang banyak jalan melarang merokok (路上喫煙禁止[ろじょうきつえんきんし]). Merokok hanya di 喫煙所[きつえんじょ], puntungnya dibuang ke asbak (灰皿[はいざら])." },
  lampu: { ikon: "💡", tombol: "Lampu", judul: "電気[でんき]", kal: K("電気[でんき]を消[け]します。", "Denki o keshimasu.", "Saya matikan lampunya."), kal2: K("電気[でんき]をつけます。", "Denki o tsukemasu.", "Saya nyalakan lampunya."), bunyi: "lampu" },
  masak: { ikon: "🍳", tombol: "Masak", judul: "料理[りょうり]する", pose: "masak", efek: "masak", kal: K("料理[りょうり]を作[つく]ります。", "Ryōri o tsukurimasu.", "Saya memasak.") },
  joget: { ikon: "🕺", tombol: "Joget", judul: "踊[おど]る", pose: "joget", efek: "disko", kal: K("一緒[いっしょ]に踊[おど]りましょう！", "Issho ni odorimashō!", "Ayo joget bareng!"), catatan: "Klub di Jepang memeriksa umur di pintu (20 tahun ke atas). Pulang sebelum kereta terakhir (終電[しゅうでん])." },
  jus: { ikon: "🧃", tombol: "Minum jus", judul: "飲[の]む", pose: "duduk", efek: "minum", m: "🧃", kal: K("オレンジジュースをください。", "Orenji jūsu o kudasai.", "Minta jus jeruk.") },
  doa: { ikon: "🙏", tombol: "Berdoa", judul: "お参[まい]りする", efek: "doa", kal: K("日本語[にほんご]が上手[じょうず]になりますように。", "Nihongo ga jōzu ni narimasu yō ni.", "Semoga bahasa Jepangku makin lancar."),
    catatan: "Di kuil Shinto (神社[じんじゃ]): masukkan koin, bunyikan lonceng, 二礼[にれい]二拍手[にはくしゅ]一礼[いちれい] (membungkuk 2x, tepuk tangan 2x, membungkuk 1x). 〜ますように = semoga …",
    tera: "Di kuil Buddha (お寺[てら]) tidak bertepuk tangan: masukkan koin, satukan tangan (合掌[がっしょう]), berdoa, lalu membungkuk." },
  dupa: { ikon: "💨", tombol: "Kipas asap dupa", judul: "お線香[せんこう]", efek: "dupa", kal: K("煙[けむり]を頭[あたま]にかけます。", "Kemuri o atama ni kakemasu.", "Saya kipaskan asapnya ke kepala."), catatan: "Asap dupa dipercaya membuat bagian badan yang terkena jadi sehat (kepala = makin pintar)." },
  ema: { ikon: "🪧", tombol: "Tulis ema", judul: "絵馬[えま]を書[か]く", efek: "ema", kal: K("試験[しけん]に合格[ごうかく]できますように。", "Shiken ni gōkaku dekimasu yō ni.", "Semoga lulus ujian."), bunyi: "kuas",
    catatan: "絵馬 adalah papan kayu kecil berisi harapan yang digantung di kuil. Menjelang ujian, papan ema penuh doa pelajar." },
  elus: { ikon: "🐄", tombol: "Elus patung sapi", judul: "撫[な]でる", efek: "kilau", kal: K("頭[あたま]がよくなりますように。", "Atama ga yoku narimasu yō ni.", "Semoga makin pintar."), catatan: "Di kuil Tenjin, mengelus kepala 撫[な]で牛[うし] (sapi elus) dipercaya membuat pintar." },
  rendam: { ikon: "♨️", tombol: "Berendam", judul: "お湯[ゆ]につかる", pose: "rendam", efek: "rendam", kal: K("いいお湯[ゆ]ですね。", "Ii oyu desu ne.", "Air panasnya enak, ya."), bunyi: "cipratan",
    catatan: "Cuci badan dulu sebelum masuk bak. Handuk tidak boleh dicelupkan ke air." },
  pijat: { ikon: "💆", tombol: "Kursi pijat", judul: "マッサージ", pose: "duduk getar", efek: "pijat", kal: K("あ〜、気持[きも]ちいい。", "Ā, kimochi ii.", "Ahh, enaknya.") },
  susu: { ikon: "🥛", tombol: "Minum susu botol", judul: "牛乳[ぎゅうにゅう]", efek: "minum", m: "🥛", kal: K("お風呂[ふろ]上[あ]がりの牛乳[ぎゅうにゅう]は最高[さいこう]！", "Ofuro-agari no gyūnyū wa saikō!", "Susu sehabis mandi paling mantap!"),
    catatan: "Minum susu botol (sering コーヒー牛乳, susu kopi) sambil bertolak pinggang sehabis mandi adalah kebiasaan klasik 銭湯." },
  makan: { ikon: "🍜", tombol: "Makan", judul: "食[た]べる", pose: "duduk", efek: "makan", m: "🍜", kal: K("いただきます！", "Itadakimasu!", "Selamat makan! (terima kasih atas makanannya)"), lalu: K("おいしい！", "Oishii!", "Enak!"), ucap: "itadakimasu" },
  jajan: { ikon: "🍢", tombol: "Jajan di yatai", judul: "屋台[やたい]", efek: "makan", m: "🍿", kal: K("これをください。", "Kore o kudasai.", "Saya mau yang ini."), lalu: K("おいしい！", "Oishii!", "Enak!"),
    catatan: "屋台[やたい] adalah kios makanan di pinggir jalan dan festival. Biasanya dimakan di dekat kiosnya, bukan sambil berjalan." },
  teh: { ikon: "🍵", tombol: "Minum teh", judul: "お茶[ちゃ]を飲[の]む", pose: "duduk", efek: "makan", m: "🍵", kal: K("お茶[ちゃ]がおいしいです。", "Ocha ga oishii desu.", "Tehnya enak.") },
  kopi: { ikon: "☕", tombol: "Minum kopi", judul: "コーヒーを飲[の]む", pose: "duduk", efek: "makan", m: "☕", kal: K("コーヒーを一[ひと]つお願[ねが]いします。", "Kōhī o hitotsu onegai shimasu.", "Kopinya satu, ya.") },
  popcorn: { ikon: "🍿", tombol: "Duduk makan popcorn", judul: "映画[えいが]を待[ま]つ", pose: "duduk", efek: "makan", m: "🍿", kal: K("映画[えいが]は何時[なんじ]からですか。", "Eiga wa nanji kara desu ka.", "Filmnya mulai jam berapa?") },
  shogi: { ikon: "☗", tombol: "Main shogi", judul: "将棋[しょうぎ]を指[さ]す", pose: "duduk", efek: "kilau", kal: K("王手[おうて]！", "Ōte!", "Skak! (raja terancam)") },
  baca: { ikon: "📖", tombol: "Baca buku", judul: "本[ほん]を読[よ]む", pose: "duduk", efek: "buku", kal: K("静[しず]かに本[ほん]を読[よ]みます。", "Shizuka ni hon o yomimasu.", "Saya membaca buku dengan tenang."), bunyi: "halaman" },
  manga: { ikon: "📚", tombol: "Baca manga", judul: "立[た]ち読[よ]み", efek: "buku", kal: K("この漫画[まんが]、面白[おもしろ]い！", "Kono manga, omoshiroi!", "Manga ini seru!"), bunyi: "halaman", catatan: "立ち読み = membaca sambil berdiri di toko tanpa membeli. Banyak manga dibungkus plastik supaya tidak dibaca di tempat." },
  kaligrafi: { ikon: "🖌️", tombol: "Menulis kaligrafi", judul: "書道[しょどう]", efek: "kaligrafi", kal: K("筆[ふで]で「夢[ゆめ]」と書[か]きます。", "Fude de \"yume\" to kakimasu.", "Saya menulis \"mimpi\" dengan kuas."), bunyi: "kuas" },
  arkade: { ikon: "🕹️", tombol: "Main game", judul: "ゲームをする", efek: "arkade", kal: K("もう一回[いっかい]やりたい！", "Mō ikkai yaritai!", "Mau main sekali lagi!"), bunyi: "arkade" },
  taiko: { ikon: "🥁", tombol: "Main taiko", judul: "太鼓[たいこ]を叩[たた]く", pose: "hentak", efek: "taiko", kal: K("ドン！カッ！楽[たの]しい！", "Don! Ka! Tanoshii!", "Dung! Tak! Seru!") },
  minum: { ikon: "🥤", tombol: "Beli minum", judul: "飲[の]み物[もの]を買[か]う", efek: "kaleng", m: "🥤", kal: K("冷[つめ]たいお茶[ちゃ]を買[か]います。", "Tsumetai ocha o kaimasu.", "Saya beli teh dingin."), bunyi: "kaleng",
    catatan: "自動販売機[じどうはんばいき] ada di mana-mana. Tombol biru = dingin (つめたい), merah = hangat (あたたかい)." },
  ikan: { ikon: "🐟", tombol: "Beri makan ikan", judul: "えさをあげる", efek: "ikan", kal: K("鯉[こい]にえさをあげます。", "Koi ni esa o agemasu.", "Saya memberi makan ikan koi."), bunyi: "cipratan" },
  rusa: { ikon: "🦌", tombol: "Beri senbei rusa", judul: "鹿[しか]せんべい", efek: "rusa", kal: K("鹿[しか]せんべいをどうぞ。", "Shika senbei o dōzo.", "Silakan, kerupuk rusanya."), catatan: "Rusa Nara sering membungkuk (お辞儀[じぎ]) minta senbei. Hati-hati, rusa yang lapar bisa menyeruduk." },
  sapa: { ikon: "🦌", tombol: "Sapa rusa", judul: "鹿[しか]", efek: "rusa", kal: K("かわいい鹿[しか]ですね。", "Kawaii shika desu ne.", "Rusanya lucu, ya."), catatan: "Di Miyajima, memberi makan rusa dilarang. Cukup dilihat dan disapa." },
  ayun: { ikon: "🧒", tombol: "Main ayunan", judul: "ブランコに乗[の]る", pose: "duduk ayun", kal: K("ブランコに乗[の]ります。", "Buranko ni norimasu.", "Saya naik ayunan.") },
  kaca: { ikon: "😱", tombol: "Berdiri di lantai kaca", judul: "怖[こわ]い", pose: "gemetar", efek: "keringat", kal: K("下[した]を見[み]ると怖[こわ]い！", "Shita o miru to kowai!", "Kalau lihat ke bawah, seram!") },
  ojigi: { ikon: "🙇", tombol: "Membungkuk", judul: "お辞儀[じぎ]する", efek: "ojigi", kal: K("お目[め]にかかれて光栄[こうえい]です。", "Ome ni kakarete kōei desu.", "Suatu kehormatan bisa bertemu Anda."), catatan: "Makin dalam membungkuk, makin hormat: 15° salam biasa, 30° sopan, 45° sangat hormat." },
  potong: { ikon: "✂️", tombol: "Duduk di kursi salon", judul: "髪[かみ]を切[き]る", pose: "duduk", efek: "gunting", kal: K("少[すこ]し短[みじか]くしてください。", "Sukoshi mijikaku shite kudasai.", "Tolong pendekkan sedikit."), bunyi: "potong" },
  gitar: { ikon: "🎸", tombol: "Main gitar", judul: "ギターを弾[ひ]く", efek: "gitar", kal: K("ギターを弾[ひ]くのが好[す]きです。", "Gitā o hiku no ga suki desu.", "Saya suka main gitar.") },
  /* wahana & kendaraan yang dikemudikan sendiri (js/main-wahana.js) */
  coaster: { wahana: 1, ikon: "🎢", tombol: "Naik roller coaster", judul: "コースターに乗[の]る", kal: K("ジェットコースターに乗[の]ります。", "Jetto kōsutā ni norimasu.", "Saya naik roller coaster."), catatan: "ジェットコースター (jetto kōsutā) = roller coaster. Turunan paling seru sambil angkat tangan: バンザイ！" },
  angkasa: { wahana: 1, ikon: "🌌", tombol: "Naik coaster bintang", judul: "宇宙[うちゅう]コースター", kal: K("暗[くら]い宇宙[うちゅう]を走[はし]ります。", "Kurai uchū o hashirimasu.", "Melaju di angkasa yang gelap.") },
  jungle: { wahana: 1, ikon: "🛶", tombol: "Kemudikan perahu", judul: "船[ふね]に乗[の]る", kal: K("船[ふね]で川[かわ]を下[くだ]ります。", "Fune de kawa o kudarimasu.", "Saya menyusuri sungai naik perahu.") },
  kapal: { wahana: 1, ikon: "⛵", tombol: "Berlayar di teluk", judul: "海[うみ]に出[で]る", kal: K("海[うみ]に出[で]ましょう！", "Umi ni demashō!", "Ayo berlayar ke laut!") },
  angsa: { wahana: 1, ikon: "🦢", tombol: "Kayuh perahu angsa", judul: "スワンボートをこぐ", kal: K("二人[ふたり]でスワンボートをこぎます。", "Futari de suwan bōto o kogimasu.", "Berdua mengayuh perahu angsa.") },
  mobil: { wahana: 1, ikon: "🚗", tombol: "Nyetir mobil", judul: "車[くるま]を運転[うんてん]する", kal: K("安全[あんぜん]運転[うんてん]でお願[ねが]いします。", "Anzen unten de onegai shimasu.", "Tolong menyetir dengan aman."), catatan: "Di Jepang mobil berjalan di sebelah kiri (左側通行[ひだりがわつうこう]), setirnya di kanan, sama seperti Indonesia." },
  /* kerja nyetir di lintasan berlalu lintas pulau angkutan (js/main-trek.js) */
  trek: { wahana: 5, ikon: "🚚", tombol: "Kerja nyetir", judul: "安全[あんぜん]運転[うんてん]", kal: K("左側[ひだりがわ]を走[はし]ります。", "Hidarigawa o hashirimasu.", "Saya berjalan di sisi kiri."), catatan: "Di Jepang kendaraan berjalan di kiri. Nyalakan sein 30 m sebelum belok dan berhenti total di rambu 止[と]まれ." },
  sepeda: { wahana: 1, ikon: "🚲", tombol: "Naik sepeda", judul: "自転車[じてんしゃ]に乗[の]る", kal: K("自転車[じてんしゃ]で町[まち]を走[はし]ります。", "Jitensha de machi o hashirimasu.", "Saya keliling kota naik sepeda."), catatan: "Sepeda di Jepang wajib berlampu saat malam, dan dilarang sambil memegang HP." },
  becak: { wahana: 1, ikon: "🛺", tombol: "Tarik becak", judul: "人力車[じんりきしゃ]を引[ひ]く", kal: K("人力車[じんりきしゃ]で浅草[あさくさ]を回[まわ]ります。", "Jinrikisha de Asakusa o mawarimasu.", "Keliling Asakusa naik becak tarik.") },
  korsel: { wahana: 1, ikon: "🎠", tombol: "Naik komidi putar", judul: "メリーゴーランド", kal: K("白鳥[はくちょう]に乗[の]りたいです。", "Hakuchō ni noritai desu.", "Saya mau naik yang angsa.") },
  cangkir: { wahana: 1, ikon: "🌷", tombol: "Naik cangkir putar", judul: "くるくる回[まわ]る", kal: K("目[め]が回[まわ]ります！", "Me ga mawarimasu!", "Kepala saya pusing (mata berputar)!") },
  roket: { wahana: 1, ikon: "🚀", tombol: "Terbang naik roket", judul: "ロケットに乗[の]る", kal: K("もっと高[たか]く飛[と]びましょう！", "Motto takaku tobimashō!", "Ayo terbang lebih tinggi!") },
  /* seru: di semua peta luar (js/main-seru.js) */
  prosotan: { wahana: 2, ikon: "🛝", tombol: "Naik perosotan raksasa", judul: "滑[すべ]り台[だい]", kal: K("長[なが]い滑[すべ]り台[だい]ですね。", "Nagai suberidai desu ne.", "Perosotannya panjang, ya."), catatan: "滑[すべ]る (suberu) = meluncur, terpeleset. Dalam obrolan ujian, 滑る juga berarti tidak lulus." },
  sori: { wahana: 2, ikon: "🛷", tombol: "Naik kereta salju", judul: "そりで滑[すべ]る", kal: K("そりで滑[すべ]りましょう！", "Sori de suberimashō!", "Ayo meluncur naik kereta salju!") },
  salju: { wahana: 2, ikon: "❄️", tombol: "Perang salju", judul: "雪合戦[ゆきがっせん]", kal: K("雪合戦[ゆきがっせん]をしましょう！", "Yukigassen o shimashō!", "Ayo perang salju!"), catatan: "雪合戦 punya aturan dan kejuaraan resmi. Kota Sōbetsu di Hokkaido terkenal dengan lombanya." },
  tali: { wahana: 2, ikon: "🪢", tombol: "Lompat tali", judul: "縄跳[なわと]び", kal: K("大縄跳[おおなわと]びをします。", "Ōnawatobi o shimasu.", "Kami main lompat tali besar."), catatan: "大縄跳び (lompat tali ramai-ramai) sering dilombakan di hari olahraga sekolah (運動会[うんどうかい])." },
  menari: { wahana: 2, ikon: "🕺", tombol: "Joget bareng warga", judul: "みんなで踊[おど]る", kal: K("みんなで踊[おど]りましょう！", "Minna de odorimashō!", "Ayo joget bareng semuanya!"), catatan: "盆踊[ぼんおど]り adalah tarian bersama di festival musim panas. Siapa pun boleh ikut masuk ke lingkarannya." },
  hanabi: { wahana: 2, ikon: "🎆", tombol: "Kembang api", judul: "花火[はなび]", kal: K("花火[はなび]がきれいですね。", "Hanabi ga kirei desu ne.", "Kembang apinya indah, ya."), catatan: "花火 = bunga + api. Penonton biasa berseru たまや！ かぎや！, nama dua pembuat kembang api zaman Edo." },
  pesawat: { wahana: 2, ikon: "🛩️", tombol: "Terbang naik pesawat", judul: "空[そら]を飛[と]ぶ", kal: K("空[そら]から町[まち]を見[み]ます。", "Sora kara machi o mimasu.", "Saya melihat kota dari udara.") },
  /* hiburan kota (js/main-ramai.js) */
  capit: { wahana: 3, ikon: "🧸", tombol: "Main mesin capit", judul: "クレーンゲーム", kal: K("ぬいぐるみを取[と]りたいです。", "Nuigurumi o toritai desu.", "Saya mau ambil bonekanya."), catatan: "Mesin capit disebut クレーンゲーム atau UFOキャッチャー. Kalau susah, petugas boleh dimintai menggeser hadiahnya." },
  pachinko: { wahana: 3, ikon: "🎰", tombol: "Main pachinko", judul: "パチンコ", kal: K("玉[たま]が入[はい]りました！", "Tama ga hairimashita!", "Bolanya masuk!"), catatan: "Pachinko di Jepang hanya untuk 18 tahun ke atas. Di sini cuma main bola, tanpa uang. Di dunia nyata mudah bikin rugi, jadi tahu batasnya." },
  karaoke: { wahana: 3, ikon: "🎤", tombol: "Karaoke", judul: "カラオケで歌[うた]う", kal: K("一緒[いっしょ]に歌[うた]いましょう！", "Issho ni utaimashō!", "Ayo nyanyi bareng!"), catatan: "カラオケ = 空[から] (kosong) + オーケストラ (orkestra). Di Jepang biasanya menyewa ruang kecil per jam. Semua lagu di sini lagu klasik Jepang yang bebas hak cipta." },
  layanan: { wahana: 3, latar: 1, ikon: "🎀", tombol: "Minta dilayani maid", judul: "メイド喫茶[きっさ]", kal: K("お帰[かえ]りなさいませ！", "Okaerinasaimase!", "Selamat datang kembali! (sambutan khas maid café)"), catatan: "Di maid café tamu dianggap pulang ke rumah: disambut お帰[かえ]りなさいませ, dilepas 行[い]ってらっしゃいませ. Jangan memotret atau menyentuh pelayan tanpa izin." },
  kerja: { wahana: 4, ikon: "💼", tombol: "Kerja: ambilkan barang", judul: "仕事[しごと]をする", kal: K("それを取[と]ってください。", "Sore o totte kudasai.", "Tolong ambilkan itu."), catatan: "「〜を取ってください」 paling sering terdengar di tempat kerja. Jawab dulu 「はい、わかりました」, baru ambil." },
  crossing: { wahana: 3, ikon: "🎬", tombol: "Sinematik Shibuya Crossing", judul: "スクランブル交差点[こうさてん]", kal: K("信号[しんごう]が青[あお]になりました。", "Shingō ga ao ni narimashita.", "Lampunya sudah hijau.") },
  /* hanya di tempat yang bendanya memang ada (js/main-olah.js) */
  pancing: { olah: 1, ikon: "🎣", tombol: "Mancing", judul: "釣[つ]りをする", kal: K("大[おお]きい魚[さかな]が釣[つ]れました！", "Ōkii sakana ga tsuremashita!", "Dapat ikan besar!") },
  panen: { olah: 1, ikon: "🍅", tombol: "Panen sayur", judul: "野菜[やさい]を収穫[しゅうかく]する", kal: K("トマトを三[みっ]つ取[と]りました。", "Tomato o mittsu torimashita.", "Saya memetik tiga tomat.") },
  padam: { olah: 1, ikon: "🧯", tombol: "Latihan padamkan api", judul: "消火[しょうか]訓練[くんれん]", kal: K("火事[かじ]です！１１９番[ばん]に電話[でんわ]してください。", "Kaji desu! Hyaku-jū-kyū-ban ni denwa shite kudasai.", "Kebakaran! Tolong telepon 119.") },
  bola: { olah: 1, ikon: "⚽", tombol: "Tendang penalti", judul: "サッカーをする", kal: K("ボールを蹴[け]ります。", "Bōru o kerimasu.", "Saya menendang bola.") },
  /* memanggil fitur lain di window.DN, bukan panggung mini game */
  gowes: { panggil: "naikSepeda", ikon: "🚲", tombol: "Naik sepeda ini", judul: "自転車[じてんしゃ]に乗[の]る", kal: K("自転車[じてんしゃ]で町[まち]を走[はし]ります。", "Jitensha de machi o hashirimasu.", "Saya keliling kota naik sepeda.") },
  foto: { panggil: "selfie", ikon: "📸", tombol: "Foto di sini", judul: "写真[しゃしん]を撮[と]る", kal: K("写真[しゃしん]を撮[と]ってもいいですか。", "Shashin o totte mo ii desu ka.", "Bolehkah saya memotret?") },
  pilah: { panggil: "gomi", ikon: "♻️", tombol: "Pilah sampah", judul: "ごみを分[わ]ける", kal: K("燃[も]えるごみはどこですか。", "Moeru gomi wa doko desu ka.", "Sampah yang bisa dibakar di mana?") },
  bianglala: { wahana: 1, ikon: "🎡", tombol: "Naik bianglala", judul: "観覧車[かんらんしゃ]に乗[の]る", kal: K("上[うえ]から町[まち]が見[み]えます。", "Ue kara machi ga miemasu.", "Dari atas kotanya kelihatan.") },
};

/* tempat aksi per peta: [jenis, x, y, opsi] dalam persen gambar; x, y = tempat karakter tampil (kaki / pinggul saat duduk).
 * opsi: a = arah hadap (0 depan, 2 kanan, 4 belakang, 6 kiri), b = titik berdiri untuk memicu tombol (bawaan: titik bebas terdekat di bawah x, y),
 * r = putar badan (tidur di futon melintang), m = makanan, tj = sasaran efek (kolam, kotak persembahan), tera = kuil Buddha, kal = kalimat lain */
const KELAS = ["belajar", 32.5, 62.5, { a: 4, b: [32.5, 67] }];
export const TEMPAT = {
  kamar: [["duduk", 41.5, 57.5, { a: 2, b: [38, 60] }], ["duduk", 68, 56.5, { a: 7, b: [66, 59] }],
    ["duduk", 39.3, 34.5, { a: 4, b: [37, 38], kal: K("今日[きょう]も勉強[べんきょう]しましょう！", "Kyō mo benkyō shimashō!", "Hari ini juga ayo belajar!") }],
    ["gitar", 70.3, 70.5, { a: 0, b: [68, 72] }], ["ikan", 80, 76, { a: 4, tj: [82.5, 67], kal: K("魚[さかな]にえさをあげます。", "Sakana ni esa o agemasu.", "Saya memberi makan ikan.") }], ["lampu", 44.5, 77.5, { b: [44.5, 77.5] }]],
  halaman: [["rokok", 81.5, 70, { a: 0, b: [82, 74] }], ["minum", 64.5, 67, { a: 4, b: [65.6, 69] }], ["ikan", 31.5, 64.5, { a: 5, tj: [27.5, 60] }]],
  diskotik: [["joget", 50, 57, { a: 0 }], ["duduk", 79, 60.5, { a: 0, b: [79, 66] }], ["jus", 72, 46, { a: 4, b: [74, 50] }]],
  onsen: [["rendam", 30, 32, { a: 0, b: [17, 42] }], ["pijat", 15.5, 49, { a: 0, b: [21, 56] }], ["susu", 42, 64, { a: 0, b: [42, 66] }]],
  sento: [["rendam", 30, 32, { a: 0, b: [17, 42] }], ["pijat", 15.5, 49, { a: 0, b: [21, 56] }], ["susu", 42, 64, { a: 0, b: [42, 66] }]],
  ramen: [["makan", 44.5, 47, { a: 4, z: 52, b: [42, 54], m: "🍜" }]],
  sushi: [["makan", 41.3, 46.5, { a: 2, b: [37.8, 50], m: "🍣" }]],
  maid: [["makan", 37.5, 59, { a: 6, b: [38, 64], m: "🍳", kal: K("おいしくなあれ、萌[も]え萌[も]えキュン！", "Oishiku naare, moe moe kyun!", "Jadilah enak, moe moe kyun! (mantra maid café sebelum makan omurice)") }]],
  kafe: [["kopi", 18, 69, { a: 1, b: [26, 76] }]],
  kedai: [["arkade", 71.5, 41, { a: 4, b: [71.5, 45] }], ["shogi", 26, 66, { a: 4, b: [26, 71] }], ["teh", 72, 65, { a: 4, b: [72, 69] }]],
  buku: [["baca", 47, 66, { a: 4, b: [47, 69] }], ["kaligrafi", 75.5, 52, { a: 4, b: [71, 54] }]],
  lapakbuku: [["baca", 47, 66, { a: 4, b: [47, 69] }], ["kaligrafi", 75.5, 52, { a: 4, b: [71, 54] }]],
  manga: [["manga", 32, 69, { a: 4, b: [32, 71] }]],
  gamecenter: [["arkade", 21.5, 67.5, { a: 4, b: [22, 74] }], ["taiko", 76.5, 41.5, { a: 4, b: [77, 42] }]],
  bioskop: [["popcorn", 42, 54.5, { a: 0, b: [42, 62] }]],
  klinik: [["tunggu", 45, 59, { a: 0, b: [46, 64] }]],
  bank: [["tunggu", 55, 56, { a: 0, b: [50, 63] }]],
  salon: [["potong", 34.6, 40.5, { a: 0, b: [34.6, 44.5] }], ["tunggu", 63, 68, { a: 0, b: [62, 73] }]],
  aula: [["tunggu", 72, 74, { a: 0, b: [76, 78] }], ["minum", 28, 45, { a: 4, b: [28, 48] }]],
  stasiun: [["kereta", 27.5, 61, { a: 0, b: [27, 66] }], ["minum", 85.5, 41, { a: 4, b: [86, 44] }]],
  ...Object.fromEntries(["n5", "n4", "n3", "n2", "n1", "jft", "kaiwa", "kana"].map(k => ["kelas-" + k, [KELAS]])),
  akademi: [["belajar", 64.5, 55, { a: 4, b: [57.5, 56] }]],
  istana: [["ojigi", 50, 55, { a: 4, b: [50, 57] }]],
  rumah: [["teh", 46, 58, { a: 4, b: [44, 63] }], ["tidur", 23.5, 53, { a: 0, b: [31, 56] }]],
  rumahwarga: [["tidur", 23.5, 53, { a: 0, b: [31, 56] }]],
  dek: [["kaca", 25, 63, { a: 0, b: [29, 64] }]],
  aulakuil: [["doa", 50, 50, { a: 4, tera: 1, tj: [50, 44] }]],
  kuil: [["doa", 50, 52, { a: 4, b: [44, 53], tj: [50, 46], tera: 1 }]],
  pachinko: [["rokok", 80, 66, { a: 0, b: [80, 69] }]],
  /* peta luar: titik berdiri = titik bebas terdekat */
  tokyotower: [],
  nezu: [["doa", 26, 28, { a: 4 }], ["ikan", 13.5, 50, { a: 4, tj: [13.5, 46.5] }]],
  yushima: [["doa", 71.5, 27, { a: 4, b: [71.5, 27] }], ["ema", 63.5, 27, { a: 4, b: [63.5, 27] }], ["elus", 86, 29, { a: 4, b: [86, 29] }]],
  harajuku: [["doa", 24.6, 21, { a: 4, b: [24.6, 21] }]],
  fushimi: [["doa", 50, 34, { a: 4, b: [50, 34] }], ["ema", 35, 45, { a: 4, b: [35, 45] }]],
  kamakura: [["doa", 19, 22, { a: 4, b: [19, 22] }], ["doa", 61, 57, { a: 4, tera: 1, b: [61, 57] }]],
  sudou: [["doa", 90, 28.5, { a: 4, b: [90, 28.5], tj: [93.5, 22] }]],
  miyajima: [["doa", 47.5, 57, { a: 4, b: [47.5, 57] }], ["sapa", 24, 61, { a: 2 }]],
  nara: [["rusa", 40, 87, { a: 0 }], ["doa", 50, 37, { a: 4, tera: 1, b: [50, 37] }]],
  tsukiji: [["doa", 23.4, 60, { a: 4, tera: 1 }]],
  fuji: [["angsa", 54.5, 68, { a: 4 }]],
  /* wahana & kendaraan: di titik loket / pangkalannya */
  taman2: [["korsel", 20, 91, { a: 4 }], ["cangkir", 80, 91.5, { a: 4 }]],
  taman3: [["coaster", 36, 48.5, { a: 4 }], ["jungle", 22, 67, { a: 0 }], ["kapal", 76, 66.5, { a: 0 }]],
  taman4: [["angkasa", 78, 40, { a: 4 }], ["roket", 22, 42, { a: 4 }]],
  odaiba: [["bianglala", 89, 47, { a: 4 }]],
  asakusa: [["becak", 68, 92, { a: 0 }]],
};
/* nama tempat di atas model Tokyo utuh: [id, x, y (persen, sama dengan TITIK di tools/dunia-kyoto/tokyo_peta.py), Jepang, Indonesia] */
const TOKYO = [["ikebukuro", 27, 18, "池袋[いけぶくろ]", "Ikebukuro"], ["sudou", 40, 13, "須藤公園[すどうこうえん]", "Taman Sudou"], ["sekolah", 34, 27, "シロセの学校[がっこう]", "Sekolah Shirose"], ["kerajaan", 47, 22, "千駄木[せんだぎ]", "Sendagi · rumahmu"], ["nezu", 51, 31, "根津[ねづ]", "Nezu"], ["ueno", 61, 24, "上野[うえの]", "Ueno"], ["asakusa", 75, 25, "浅草[あさくさ]", "Asakusa"], ["yushima", 48.5, 38.5, "湯島[ゆしま]", "Yushima"], ["ameyoko", 61, 35, "アメ横[よこ]", "Ameyoko"], ["skytree", 80, 41, "スカイツリー", "Tokyo Skytree"], ["ochanomizu", 41, 45, "新御茶ノ水[しんおちゃのみず]", "Shin-Ochanomizu"], ["akihabara", 57, 45, "秋葉原[あきはばら]", "Akihabara"], ["otemachi", 52.5, 53, "大手町[おおてまち]", "Otemachi"], ["shinjuku", 21, 41, "新宿[しんじゅく]", "Shinjuku"], ["harajuku", 22, 52, "原宿[はらじゅく]", "Harajuku"], ["shibuya", 23, 65, "渋谷[しぶや]", "Shibuya"], ["tokyotower", 41, 67, "東京[とうきょう]タワー", "Tokyo Tower"], ["tsukiji", 55, 62, "築地[つきじ]", "Tsukiji"], ["taman1", 87, 63, "舞浜[まいはま]", "Shirose Dreamland"], ["odaiba", 62, 77, "お台場[だいば]", "Odaiba"], ["pelabuhan", 83, 86, "シロセの港[みなと]", "Pelabuhan SSW"], ["haneda", 50, 89, "羽田空港[はねだくうこう]", "Bandara Haneda"]];
/* nama model 3D (assets/dunia/3d) tiap peta luar; kisi tabrakannya sama dengan saat berjalan kaki */
const peta3D = (id) => ({ kerajaan: "sendagi", miyako: "kota", desa: "pasar" })[id] || id;
/* benda di KATA (kartu kosakata) yang otomatis bisa dipakai: kata Jepang → jenis aksi */
const DARI_KATA = [[/^ベンチ/, "duduk"], [/^自動販売機/, "minum"], [/^賽銭箱/, "doa"], [/^鯉\[こい\]$/, "ikan"], [/^ブランコ/, "ayun"]];
const POSE = ["duduk", "tidur", "rendam", "joget", "ayun", "getar", "hentak", "gemetar", "masak", "bungkuk"];
const FURI = /([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu;
const polos = (s) => s.replace(FURI, "$1"), kana = (s) => s.replace(FURI, "$2");
const jarak = (p, q) => Math.hypot(p.x - q.x, (p.y - q.y) * 1.3);

/** tempat aksi satu peta: TEMPAT + benda KATA; titik berdiri (b) dihitung dengan bebas() supaya selalu bisa didatangi */
export function daftarTempat(scene, KATA = {}, bebas = (s, x, y) => ({ x, y })) {
  const l = (TEMPAT[scene] || []).map(([j, x, y, o = {}]) => ({ j, x, y, ...o }));
  for (const b of KATA[scene] || []) {
    const j = DARI_KATA.find(([re]) => re.test(b.jp))?.[1]; if (!j || (scene === "klinik" && j === "minum")) continue;   // mesin minuman yang terlihat dari jendela klinik ada di luar
    for (const [kx, ky, kw, kh] of b.k) {
      const cx = kx + kw / 2, ayun = j === "ayun" ? [cx - kw * .2, cx + kw * .2] : [cx];
      for (const x of ayun) {
        const s = j === "duduk" || j === "ayun" ? { j, x, y: ky + kh * .75, a: 0 } : j === "ikan" ? { j, x: cx, y: ky + kh / 2, tj: [cx, ky + kh / 2] } : { j, x: cx, y: ky + kh + 1.5, a: 4 };
        const sama = (o) => o.j === j || (JENIS[o.j].pose === "duduk" && JENIS[j].pose === "duduk");
        if (!l.some(o => sama(o) && jarak(o, s) < 15)) l.push(s);
      }
    }
  }
  for (const [j, x, y, o = {}] of SERU_PETA[scene] || []) l.push({ j, x, y, a: /duduk/.test(JENIS[j].pose || "") ? 0 : 4, b: [x, y], ...o });
  return l.map((s, i) => {
    const [bx, by] = s.b || [s.x, Math.min(97, s.y + 2.5)], p = bebas(scene, bx, by);
    if (s.j === "ikan" && !s.b) { s.x = p.x; s.y = p.y; }   // kolam: berdiri di tepinya
    if (!s.b && !/duduk|ayun|tidur|rendam/.test(JENIS[s.j].pose || "") && s.j !== "ikan") { s.x = p.x; s.y = p.y; }   // aksi berdiri di peta luar: tampil di titik berdirinya
    if (s.a == null && s.tj) s.a = indeksArah(s.tj[0] - s.x, s.tj[1] - s.y);
    const r2 = (v) => Math.round(v * 100) / 100;
    return { ...s, i, x: r2(s.x), y: r2(s.y), a: s.a ?? 0, bx: r2(p.x), by: r2(p.y) };
  });
}

/** alat = { root, W(), SCENES, KATA, bebas, gambar(id) }: dipasang ke window.DN oleh dunia.js. Kembalian: { kunci(), tombol() } untuk baris tombol aksi */
export function pasangAksi(DN, { root, W, SCENES, KATA, bebas, gambar, kar, teman, malam, musim, terhalang }) {
  const sfx = (n) => window.Musik?.sfx(n);
  const hemat = () => root()?.dataset.grafik === "hemat" || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const tempat = {}, mati = new Set();   // tempat aksi per peta (dihitung sekali), ruangan yang lampunya dimatikan
  /* aksi bermusim (perang salju, kereta salju) hanya muncul waktu petanya bersalju */
  const daftar = (id) => { const m = musim?.() || ""; return tempat[id + m] ||= daftarTempat(id, KATA, bebas).filter(s => !s.musim || s.musim === m).map((s, i) => ({ ...s, i })); };
  let aktif = null, stLama = null;

  // tombol yang lebih jelas untuk kegiatan kamar yang sudah ada
  for (const [l, t] of [["Kasur", "🛏️ Tidur"], ["Dapur", "🍳 Masak"], ["Olahraga", "🏃 Olahraga"]]) { const z = SCENES.kamar?.titik.find(z => z.label === l); if (z && !z.tombol) z.tombol = t; }

  const kalimat = (k) => {
    const [jp, r, a] = k, id = Suara.kunci(polos(jp));
    return { id, html: `<p class="dn-jp" lang="ja">「${furi(jp)}」 <button class="dn-spk" onclick="DN.putar('${id}')" aria-label="Dengarkan lagi">🔊</button></p><p><i>${r.replace(/[<&]/g, "")}</i><br>${a}</p>` };
  };
  const bicara = (k, ucap) => { if (ucap) DN.ucap(ucap); else { const jp = k[0]; Suara.putar(Suara.kunci(polos(jp)), kana(jp)); } };
  const fx = () => aktif?.me.querySelector(".ak-fx");
  const tambah = (html) => fx()?.insertAdjacentHTML("beforeend", html);
  const i = (kelas, x, y, isi = "", gaya = "") => `<i class="${kelas}" style="left:${x}%;top:${y}%;${gaya}" aria-hidden="true">${isi}</i>`;
  const layar = (html) => document.getElementById("dn-stage")?.insertAdjacentHTML("beforeend", html);
  const pop = (teks, x = 50, y = 30) => { if (!aktif) return; tambah(i("ak-pop", x, y, teks)); const p = fx()?.lastElementChild; setTimeout(() => p?.remove(), 1100); };
  const nanti = (ms, f) => { const a = aktif; a?.jam.push(setTimeout(() => { if (aktif === a) f(); }, ms)); };
  const ulang = (ms, f) => { const a = aktif; if (a) a.iv.push(setInterval(() => { if (aktif === a) f(); }, ms)); };
  const hadap = (a) => { const me = aktif?.me; if (!me) return; me.__hadap = a; me.__sprite?.(a, 0, false); if (!me.__sprite) me.classList.toggle("flip", a > 4); };
  const bungkuk = (ms) => { aktif?.me.classList.add("ak-bungkuk"); nanti(ms, () => aktif.me.classList.remove("ak-bungkuk")); };
  const kepul = (x, y, kelas = "") => i("ak-kepul " + kelas, x, y, "<b></b><b></b><b></b>");
  const status = (h) => { const p = document.getElementById("ak-st"); if (p) p.innerHTML = h; };

  /* lengan & tangan digambar di atas sprite: viewBox 100×125 (kotak sprite; mulut ±50,59 · bahu ±61,70 · tangan turun ±65,90) */
  const kulit = () => aktif?.me.querySelector('[data-slot="kepala"] [fill^="#"]')?.getAttribute?.("fill") || "#f2c29b";
  const baju = () => aktif?.me.querySelector('[data-slot="pakaian-overlay"] [fill^="#"], [data-slot="pakaian"] [fill^="#"]')?.getAttribute?.("fill") || "#eef0f4";
  const lengan = ([sx, sy], [ujung], dur, kunci, mulai) => {
    const d = ujung.map(p => { const [x, y] = p.split(" ").map(Number); return `M${sx} ${sy}Q${(sx + x) / 2 + 9} ${(sy + y) / 2 + 6} ${x} ${y}`; });
    const gerak = d.some(v => v !== d[0]) ? `<animate attributeName="d" values="${d.join(";")}" keyTimes="${kunci}" dur="${dur}s" ${mulai ? `begin="${mulai}" repeatCount="indefinite"` : `begin="indefinite" fill="freeze"`}/>` : "";
    return [["#3a3344", 7.6], [baju(), 6.2]].map(([w, t]) => `<path d="${d[mulai ? 0 : d.length - 1]}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round">${gerak}</path>`).join("");
  };
  /** ganti isi lapisan tangan; animasi ber-begin="indefinite" dimulai sekarang */
  const tangan = (isi) => {
    const f = fx(); if (!f) return;
    f.querySelector(".ak-tgn")?.remove(); if (!isi) return;
    f.insertAdjacentHTML("beforeend", `<svg class="ak-tgn" viewBox="0 0 100 125" aria-hidden="true">${isi}</svg>`);
    f.lastElementChild.querySelectorAll('[begin="indefinite"]').forEach(a => a.beginElement?.());
  };

  const kepal = () => `<circle r="4.2" fill="${kulit()}" stroke="#7a4a30" stroke-width=".6"/>`;
  const geser = (nilai, T, d) => `<animateTransform attributeName="transform" type="translate" values="${nilai}" keyTimes="${T}" dur="${d}s" begin=".4s" repeatCount="indefinite"/>`;
  const WADAH = {
    "🍵": `<path d="M-5-6H5L4 4Q0 6-4 4Z" fill="#5d8a72" stroke="#1f3a2c" stroke-width=".6"/><ellipse cy="-6" rx="5" ry="1.5" fill="#b9d27a"/>`,
    "☕": `<path d="M4.6-4q4 0 3 3.6q-.8 2.4-3.6 2" fill="none" stroke="#7a2f2f" stroke-width="1.3"/><path d="M-5-6H5L4.2 4Q0 6-4.2 4Z" fill="#b4453c" stroke="#4a1a16" stroke-width=".6"/><ellipse cy="-6" rx="5" ry="1.5" fill="#5a3418"/>`,
    "🧃": `<path d="M-4.4-9H4.4L3.4 4Q0 5.4-3.4 4Z" fill="#dff2ff" opacity=".85" stroke="#456" stroke-width=".5"/><path d="M-3.9-5H3.9L3.1 3.4Q0 4.6-3.1 3.4Z" fill="#ff9a2e"/><path d="M1-4L4-15" stroke="#e0559a" stroke-width="1.2"/>`,
    "🥛": `<path d="M-3.6 5V-5q0-2 1.6-3V-11h4v3q1.6 1 1.6 3V5Z" fill="#fff" stroke="#57677a" stroke-width=".6"/><rect x="-3.6" y="-3.5" width="7.2" height="4.6" fill="#3f7fd0"/><rect x="-2.4" y="-12" width="4.8" height="1.8" fill="#c8463a"/>`,
  };
  const teguk = (m) => {
    const d = 3.6, T = "0;.22;.5;.72;1", w = WADAH[m] || WADAH["🧃"];
    hadap(0);
    tangan(`${lengan([61, 70], [["62 82", "55 67", "55 67", "62 82", "62 82"]], d, T, ".4s")}<g transform="translate(62 82)">${geser("62 82;55 67;55 67;62 82;62 82", T, d)}
      <g><animateTransform attributeName="transform" type="rotate" values="0;-44;-62;0;0" keyTimes="${T}" dur="${d}s" begin=".4s" repeatCount="indefinite"/>${w}</g>${kepal()}</g>`);
    const hirup = () => { sfx("teguk"); pop("ゴクゴク", 72, 46); };
    nanti(1300, () => { hirup(); ulang(d * 1000, hirup); });
  };
  const suap = (m) => {
    const d = 2.2, T = "0;.3;.55;.8;1", popcorn = m === "🍿";
    const isi = m === "🍣" ? `<rect x="-9" y="-3.4" width="18" height="3.4" rx="1" fill="#c99a5b"/><ellipse cx="-4" cy="-4.4" rx="3.4" ry="2" fill="#fff"/><path d="M-7.4-5q3.4-3 6.8 0z" fill="#ff7a4d"/><ellipse cx="4" cy="-4.4" rx="3.4" ry="2" fill="#fff"/><path d="M.6-5q3.4-3 6.8 0z" fill="#c4343c"/>`
      : popcorn ? `<path d="M-6-6H6L4.4 7H-4.4Z" fill="#fff" stroke="#7a1f1f" stroke-width=".6"/><path d="M-3.6-6L-2.8 7H-.8L-1.2-6ZM3.6-6L2.8 7H.8L1.2-6Z" fill="#d6413a"/>${[-4, -1.4, 1.4, 4].map(x => `<circle cx="${x}" cy="-7.4" r="2" fill="#ffe9a8" stroke="#b98d2e" stroke-width=".35"/>`).join("")}`
      : `<ellipse cy="-4" rx="10" ry="3" fill="${m === "🍳" ? "#f6c445" : "#f3d9a0"}" stroke="#7a1f1f" stroke-width=".5"/><path d="M-10-4Q-9 6 0 6T10-4Q0 0-10-4Z" fill="#c4343c" stroke="#5a1418" stroke-width=".6"/><path d="M-6-1q6 2.4 12 0" stroke="#fff" stroke-width=".8" fill="none"/>`;
    const alat = popcorn ? `<circle cx="-1" cy="-4.6" r="1.9" fill="#ffe9a8" stroke="#b98d2e" stroke-width=".35"/>`
      : `<path d="M-6-6L6 3M-5.4-7.6L7 1.4" stroke="#8a5a2c" stroke-width=".9" stroke-linecap="round"/><path d="M-6.6-6.4q-1 3 .4 5.4M-5.4-6.2q-.2 2.6 1.2 4.6" stroke="#f0cf7a" stroke-width=".7" fill="none"/>`;
    hadap(0);
    tangan(`<g transform="translate(43 78)">${isi}<g transform="translate(-7 3)">${kepal()}</g></g>
      ${lengan([61, 70], [["58 76", "58 66", "58 66", "58 76", "58 76"]], d, T, ".4s")}<g transform="translate(58 76)">${geser("58 76;58 66;58 66;58 76;58 76", T, d)}<g>${alat}</g>${kepal()}</g>
      ${popcorn ? "" : [0, 1].map(n => `<circle cx="${40 + n * 6}" cy="70" r="1.2" fill="#fff" opacity="0"><animate attributeName="cy" values="72;56" dur="2.4s" begin="${n * 1.2}s" repeatCount="indefinite"/><animate attributeName="r" values=".8;3" dur="2.4s" begin="${n * 1.2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="2.4s" begin="${n * 1.2}s" repeatCount="indefinite"/></circle>`).join("")}`);
    nanti(1100, () => { pop("もぐもぐ", 68, 50); ulang(d * 1000, () => pop("もぐもぐ", 68, 50)); });
  };

  /* efek tiap jenis: dipasang saat aksi mulai. Koordinat dalam persen kotak sprite (kepala ±37-60%, mulut ±57%, tangan ±76%, kaki 91%) */
  const EFEK = {
    /* rokok: nyalakan korek, lalu berulang: tangan mengantar rokok ke mulut (bara menyala), turun, asap diembuskan */
    rokok() {
      const d = 4.2, T = "0;.18;.42;.6;1", gerak = (nilai) => `<animateTransform attributeName="transform" type="translate" values="${nilai}" keyTimes="${T}" dur="${d}s" begin="1s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(4).fill(".4 0 .4 1").join(";")}"/>`;
      tangan(`${lengan([61, 70], [["65 90", "53 63", "53 63", "65 90", "65 90"]], d, T, "1s")}
        <g transform="translate(65 90)">${gerak("65 90;53 63;53 63;65 90;65 90")}
          <circle r="4.4" fill="${kulit()}" stroke="#7a4a30" stroke-width=".6"/>
          <g transform="rotate(14)"><rect x="-8" y="-3.6" width="3.4" height="1.9" rx=".5" fill="#d9914f"/><rect x="-4.8" y="-3.6" width="13" height="1.9" rx=".5" fill="#fff" stroke="#8a8a8a" stroke-width=".25"/>
            <circle class="ak-bara" cx="8.6" cy="-2.65" r="1.4" fill="#ff6a1f"><animate attributeName="r" values="1.1;1.1;2;1.1;1.1" keyTimes="${T}" dur="${d}s" begin="1s" repeatCount="indefinite"/></circle>
            ${[0, 1.1, 2.2].map(t => `<circle cx="9" cy="-4" r="1" fill="#e8e8ee" opacity="0"><animate attributeName="cy" values="-4;-26" dur="3.3s" begin="${t}s" repeatCount="indefinite"/><animate attributeName="r" values=".8;3.4" dur="3.3s" begin="${t}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="3.3s" begin="${t}s" repeatCount="indefinite"/></circle>`).join("")}
          </g></g>
        <g class="ak-api" transform="translate(58 62)"><path d="M0 0C-3-4 0-6 0-10C3-6 4-3 0 0Z" fill="#ffb02e"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur="1s" fill="freeze"/></g>`);
      sfx("korek");
      const embus = () => { tambah(kepul(50, 47, "embus")); const a = fx()?.lastElementChild; setTimeout(() => a?.remove(), 2600); sfx("hembus"); };
      nanti(1000 + d * 520, () => { embus(); ulang(d * 1000, embus); });
    },
    tidur(s) {
      layar(`<div class="ak-layar ak-redup" aria-hidden="true"></div>`); tambah(i("ak-zzz", 62, 30, "<b>Z</b><b>z</b><b>z</b>"));
      nanti(6000, () => {
        document.querySelector(".ak-redup")?.classList.add("pagi"); fx()?.querySelector(".ak-zzz")?.remove(); DN.ucap("ohayou"); sfx("bangun");
        status(`<b lang="ja">おはようございます！</b> Ohayō gozaimasu! Selamat pagi.`);
        nanti(1600, () => DN.tutupDlg());
      });
    },
    masak() {
      const u = aktif.me.offsetWidth / 100;
      layar(`<div class="ak-layar ak-wajan" style="left:${aktif.s.tj?.[0] ?? aktif.s.x}%;top:${aktif.s.tj?.[1] ?? aktif.s.y - 8}%;font-size:${u * 11}px;--ak-u:${u}px;z-index:${Math.round(aktif.s.y * 10) - 2}" aria-hidden="true"><span>🍳</span>${kepul(50, 0, "uap")}</div>`);
      sfx("goreng"); ulang(2600, () => sfx("goreng"));
    },
    disko() {
      layar(`<div class="ak-layar ak-disko" aria-hidden="true"><i></i><i></i><i></i></div>`);
      tambah(i("ak-nada", 22, 40, "♪") + i("ak-nada n2", 78, 34, "♫") + i("ak-nada n3", 30, 24, "♪"));
      let n = 0; const A = [0, 1, 0, 7, 0, 2, 0, 6]; ulang(500, () => hadap(A[n++ % A.length]));   // menoleh mengikuti ketukan
      sfx("combo");
    },
    doa(s) {
      const J = [[0, () => { tambah(i("ak-koin", 50, 60, "🪙")); sfx("koin"); pop("チャリン", 62, 40); }], [1000, () => { sfx("kuil"); pop(s.tera ? "ゴーン" : "ガランガラン", 50, 28); }]];
      const t = s.tera ? [[2000, () => { aktif.me.classList.add("ak-tangan"); pop("🙏", 50, 62); sfx("doa"); status("🙏 合掌 · menyatukan tangan, berdoa dalam hati…"); }], [4600, () => { aktif.me.classList.remove("ak-tangan"); bungkuk(700); status("🙇 Membungkuk sekali."); }]]
        : [[2000, () => { bungkuk(500); status("🙇 礼 · membungkuk (1)"); }], [2700, () => { bungkuk(500); status("🙇 礼 · membungkuk (2)"); }], [3500, () => { pop("パン！", 40, 55); status("👏 拍手 · tepuk tangan (1)"); }], [3900, () => { pop("パン！", 60, 52); status("👏 拍手 · tepuk tangan (2)"); }],
          [4400, () => { pop("🙏", 50, 62); sfx("doa"); status("🙏 Berdoa dalam hati…"); }], [6200, () => { bungkuk(700); status("🙇 礼 · membungkuk sekali lagi."); }]];
      for (const [ms, f] of [...J, ...t]) nanti(ms, f);
      nanti(7200, () => { bicara(aktif.J.kal); pop("✨", 50, 30); status("✨ Selesai. Doa yang khusyuk!"); });
    },
    dupa() { tambah(kepul(50, 30, "besar") + kepul(40, 36, "besar")); },
    ema() { tambah(i("ak-ema", 50, 26, "合格")); },
    kilau() { tambah(i("ak-kilau", 30, 40, "✨") + i("ak-kilau k2", 70, 50, "✨") + i("ak-kilau k3", 50, 26, "✨")); sfx("benar"); },
    rendam() { tambah(i("ak-riak", 50, 88) + kepul(30, 70, "uap") + kepul(70, 66, "uap")); },
    pijat() { pop("ブルブル", 50, 30); ulang(2200, () => pop("ブルブル", 40 + Math.random() * 20, 30)); },
    /* minum (jus, susu botol): gelas/botol diangkat ke mulut, diteguk, diturunkan */
    minum() { teguk(aktif.s.m || aktif.J.m); },
    /* makan: mangkuk di tangan kiri, sumpit (atau jari, untuk popcorn) mengantar suapan ke mulut. Teh & kopi = diminum */
    makan(s) {
      const m = s.m || aktif.J.m;
      if (/🍵|☕/.test(m)) teguk(m); else suap(m);
      if (aktif.J.lalu) nanti(3200, () => { const k = aktif.J.lalu; bicara(k); pop(polos(k[0]), 50, 32); status(`<span lang="ja">${furi(k[0])}</span> ${k[1]} · ${k[2]}`); });
    },
    buku() { tambah(i("ak-benda ak-buku", 50, aktif.s.a === 4 ? 48 : 80, "📖")); },
    kaligrafi() { tambah(i("ak-kertas", 50, 26, "夢")); },
    arkade() { tambah(i("ak-cahaya", 50, 26)); ulang(1500, () => pop(["ピコピコ", "♪", "やった！"][Math.floor(Math.random() * 3)], 30 + Math.random() * 40, 30)); },
    taiko() { let n = 0; ulang(450, () => pop(n++ % 3 === 2 ? "カッ" : "ドン", n % 2 ? 36 : 64, 40)); },
    /* mesin minuman: koin masuk → pencet tombol → minuman jatuh → diambil → dibuka → diminum → lega */
    kaleng(s) {
      const warna = /🥛/.test(s.m || "") ? "#f4f4f4" : /☕/.test(s.m || "") ? "#7a4a2a" : "#1f9d63";
      const kaleng = `<rect x="-3.6" y="-9" width="7.2" height="12" rx="1.6" fill="${warna}" stroke="#14321f" stroke-width=".6"/><rect x="-3.6" y="-5.5" width="7.2" height="4.4" fill="#fff" opacity=".85"/><rect x="-2.8" y="-10" width="5.6" height="1.4" rx=".6" fill="#cfd6dd"/>`;
      const genggam = `<circle cy="1" r="4.2" fill="${kulit()}" stroke="#7a4a30" stroke-width=".6"/>`;
      const langkah = (teks) => status(teks);
      hadap(4);
      for (const [t, koin] of [[150, "100"], [950, "50"]]) nanti(t, () => {
        tangan(`${lengan([61, 70], [["65 88", "72 66", "72 66"]], .75, "0;.6;1")}<g transform="translate(65 88)"><animateTransform attributeName="transform" type="translate" values="65 88;72 66;72 66" keyTimes="0;.6;1" dur=".75s" fill="freeze" begin="indefinite"/>${genggam}
          <g><circle cy="-4" r="3.6" fill="#e7c34a" stroke="#8a6a12" stroke-width=".7"/><text y="-2.8" font-size="3.2" text-anchor="middle" fill="#6b5010" font-weight="700">${koin}</text><animate attributeName="opacity" values="1;1;0" keyTimes="0;.75;1" dur=".75s" fill="freeze" begin="indefinite"/></g></g>`);
        nanti(t + 480, () => { sfx("koin"); pop("チャリン", 80, 44); });
        langkah(`🪙 お金[かね]を入[い]れる — memasukkan koin ${koin} yen.`.replace(/\[[^\]]*\]/g, ""));
      });
      nanti(1900, () => { tangan(`${lengan([61, 70], [["72 66", "72 74"]], .25, "0;1")}<g transform="translate(72 74)">${genggam}</g>`); sfx("pilih"); pop("ピッ", 80, 52); langkah("👉 ボタンを押す — memencet tombol."); });
      nanti(2500, () => { tangan(""); sfx("kaleng"); pop("ガコン！", 50, 80); langkah("🥤 Minumannya jatuh."); });
      nanti(3200, () => { aktif.me.classList.add("ak-jongkok"); langkah("✋ 取る — mengambil minuman."); });
      nanti(3900, () => { aktif.me.classList.remove("ak-jongkok"); hadap(0); tangan(`${lengan([61, 70], [["60 78", "60 78"]], 1, "0;1")}<g transform="translate(60 78)">${kaleng}${genggam}</g>`); });
      nanti(4600, () => { sfx("buka-kaleng"); pop("プシュッ", 70, 56); langkah("🔓 開ける — membuka kaleng."); });
      nanti(5500, () => {
        aktif.me.classList.add("ak-teguk-kepala");
        tangan(`${lengan([61, 70], [["60 78", "55 66", "55 66"]], .5, "0;.8;1")}<g transform="translate(55 66)"><animateTransform attributeName="transform" type="translate" values="60 78;55 66" dur=".4s" fill="freeze" begin="indefinite"/>
          <g transform="rotate(-62)">${kaleng}<animateTransform attributeName="transform" type="rotate" values="-50;-78;-50" dur=".66s" repeatCount="indefinite" begin="indefinite"/></g>${genggam}</g>`);
        sfx("teguk"); pop("ゴクゴク", 72, 46); langkah("😋 飲む — minum.");
      });
      nanti(6900, () => { sfx("teguk"); pop("ゴクゴク", 30, 44); });
      nanti(8300, () => { aktif.me.classList.remove("ak-teguk-kepala"); tangan(`${lengan([61, 70], [["62 84", "62 84"]], 1, "0;1")}<g transform="translate(62 84)">${kaleng}${genggam}</g>`); sfx("hembus"); pop("ぷはー！", 50, 30); langkah("✨ ぷはー！ Segarnya."); });
    },
    ikan(s) {
      const [x, y] = s.tj || [s.x, s.y - 6];
      layar(`<div class="ak-layar ak-air" style="left:${x}%;top:${y}%;--l:${aktif.me.offsetWidth * .45}px" aria-hidden="true"><i></i><i></i><b>🐟</b><b class="b2">🐠</b><s></s><s></s><s></s></div>`);
      tambah(i("ak-lempar", 56, 70));
    },
    rusa(s) { tambah(i("ak-rusa", s.j === "rusa" ? 115 : 120, 78, "🦌") + (s.j === "rusa" ? i("ak-benda ak-senbei", 60, 74, "🍘") : "")); nanti(1800, () => pop("ペコッ", 104, 52)); },
    keringat() { tambah(i("ak-kilau", 66, 40, "💦") + i("ak-kilau k2", 34, 44, "💦")); },
    ojigi() { nanti(500, () => bungkuk(1100)); nanti(2200, () => bungkuk(1100)); },
    gunting() { tambah(i("ak-gunting", 68, 40, "✂️") + i("ak-rambut", 60, 58) + i("ak-rambut r2", 40, 60)); ulang(900, () => sfx("potong")); },
    gitar() { tambah(i("ak-benda ak-gitar", 50, 72, "🎸") + i("ak-nada", 22, 40, "♪") + i("ak-nada n2", 78, 34, "♫")); },
  };

  /* selesai: karakter kembali berdiri di posisinya, semua efek hilang */
  const selesai = () => {
    if (!aktif) return;
    const { me, jam, iv } = aktif; jam.forEach(clearTimeout); iv.forEach(clearInterval); aktif = null;
    me.classList.remove("ak", "ak-tangan", "ak-jongkok", "ak-teguk-kepala", ...POSE.map(p => "ak-" + p)); me.style.removeProperty("--ak-r"); me.querySelector(".ak-fx")?.remove();
    document.querySelectorAll(".ak-layar").forEach(e => e.remove());
    const w = W(); if (w && me.isConnected) { me.style.left = w.pos.x + "%"; me.style.top = w.pos.y + "%"; me._z = Math.round(w.pos.y * 10) + 1; me.style.zIndex = me._z; }
    if (w?.dialog === "aksi") w.dialog = null;
  };
  const letak = () => {
    const a = aktif; if (!a) return;
    if (a.me.style.left !== a.s.x + "%") { a.me.style.left = a.s.x + "%"; a.me.style.top = a.s.y + "%"; }
    const z = String(Math.round((a.s.z ?? a.s.y) * 10) + 1); if (a.me.style.zIndex !== z) { a.me.style.zIndex = z; a.me._z = +z; }
    const u = a.me.offsetWidth / 100 + "px"; if (a.u !== u) { a.u = u; a.me.style.setProperty("--ak-u", u); }
  };

  /* lampu: ruangan menggelap / terang, tetap teringat selama permainan */
  const gelap = (id) => { const st = document.getElementById("dn-stage"); if (!st) return; st.querySelector(".ak-lampu")?.remove(); if (mati.has(id)) st.insertAdjacentHTML("beforeend", `<div class="ak-lampu" aria-hidden="true"></div>`); };
  const lampu = (s) => {
    const w = W(), J = JENIS.lampu; selesai(); DN.tutupDlg();
    const padam = !mati.has(w.scene); padam ? mati.add(w.scene) : mati.delete(w.scene); gelap(w.scene); sfx("lampu");
    const k = s.kal ? (padam ? K("行灯[あんどん]を消[け]します。", "Andon o keshimasu.", "Saya matikan lampu andon.") : s.kal) : padam ? J.kal : J.kal2, { id, html } = kalimat(k);
    w.dialog = "aksi"; Suara.putar(id, kana(k[0]));
    root()?.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-atas" id="dn-dlg"><b>${padam ? "🌙" : "💡"} <span lang="ja">${furi(padam ? "電気[でんき]を消[け]す" : "電気[でんき]をつける")}</span></b> <small>${padam ? "Lampu dimatikan" : "Lampu dinyalakan"}</small>${html}
      <p><small>消[け]す (kesu) = mematikan, つける (tsukeru) = menyalakan. Dipakai juga untuk TV dan AC.</small></p><button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
  };

  /* ---------- mini game close-up & wahana (main-mesin.js): kamera mendekat ke karakter, lalu panggung 3D layar penuh ---------- */
  const bisa3D = (() => { let y; return () => y ??= (() => { try { return typeof WebGL2RenderingContext !== "undefined" && typeof DecompressionStream !== "undefined" && !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })(); })();
  const zoom = (me) => {   // peta diperbesar ke arah karakter sambil modul dimuat
    const v = document.getElementById("dn-view"), r = v?.getBoundingClientRect(), m = me?.getBoundingClientRect(); if (!r || !m || !v.animate || matchMedia("(prefers-reduced-motion:reduce)").matches) return () => {};
    const o = `${m.left + m.width / 2 - r.left}px ${m.top + m.height * .45 - r.top}px`, a = v.animate([{ transform: "scale(1)", transformOrigin: o }, { transform: "scale(3.4)", transformOrigin: o }], { duration: 650, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" }); return () => a.cancel();
  };
  let memuat3D = false;
  /** buka permainan jenis j; pulang(selesai) dipanggil saat layarnya ditutup. Kembalian false = perangkat tidak bisa 3D */
  const main3D = (s, me, pulang) => {
    if (!bisa3D() || !kar) return false; if (memuat3D) return true; memuat3D = true;
    const w = W(), J = JENIS[s.j], k = s.kal || J.kal, balik = zoom(me), id = w.scene, mulai = Date.now(), tj = s.tj || [s.x, s.y - 4], sudah = () => { memuat3D = false; balik(); };
    Promise.all([import("./main-mesin.js?v=20270116b"), J.olah ? import("./main-olah.js?v=20270116b") : J.wahana === 5 ? import("./main-trek.js?v=20270116b") : J.wahana === 4 ? import("./main-kerja.js?v=20270116b") : J.wahana === 3 ? import("./main-ramai.js?v=20270116b") : J.wahana === 2 ? import("./main-seru.js?v=20270116b") : J.wahana ? import("./main-wahana.js?v=20270116b") : import("./main-dekat.js?v=20270116b")]).then(async ([M, G]) => {
      await new Promise(ok => setTimeout(ok, Math.max(0, 600 - (Date.now() - mulai)))); if (W() !== w || w.scene !== id) return sudah();
      const f = (G.OLAH || G.TREK || G.WAHANA || G.SERU || G.RAMAI || G.KERJA || G.DEKAT)[s.j], src = gambar(id);
      await M.buka3D({ ikon: J.ikon, judul: s.judul || J.judul, nama: s.j === "lampu" ? "Lampu" : s.t || J.tombol, kal: s.j === "lampu" ? null : k, catatan: s.tera && J.tera ? J.tera : J.catatan, kar: kar(), teman: teman?.(id) || [], hemat: root()?.dataset.grafik === "hemat", malam: J.wahana && !!malam?.(), rasio: J.wahana ? 1.6 : 2,
        latar: J.wahana && !J.latar ? null : { src, x: Math.max(0, Math.min(100, tj[0] * 1.3 - 15)), y: Math.max(0, Math.min(100, tj[1] * 1.3 - 15)), kota: s.j === "kaca" ? gambar("shibuya") : null }, boleh: J.wahana ? (x, y) => !terhalang(SCENES[id].luas ? id : "kerajaan", x, y) : null,
        kota: s.kota || null }, (S) => f(S, { ...s, scene: id, peta: SCENES[id].luas ? peta3D(id) : null }), pulang);
      sudah();
    }).catch(e => { console.warn("mini game:", e.message); sudah(); pulang?.(); window.toast?.("Mini game gagal dimuat. Cek koneksi internetmu, ya."); });
    return true;
  };

  /** pesawat kecil di atas seluruh Tokyo 3D: DN.terbang() (TV kamar, dek Tokyo Tower, layar awal) */
  DN.terbang = () => {
    const w = W(), me = document.getElementById("dn-me"); if (!w) return; DN.tutupDlg(); w.dialog = "aksi"; w.jalur = null; w.keys = {};
    const kota = { tempat: TOKYO.filter(([id]) => SCENES[id]).map(([id, x, y, jp, nama]) => ({ id, x, y, jp, nama })), pergi: (id) => setTimeout(() => DN.pergi(id), 0) };
    if (!main3D({ j: "pesawat", x: 50, y: 50, i: -1, kota }, me, () => { if (W() === w) w.dialog = null; })) { w.dialog = null; window.toast?.("Terbang butuh perangkat yang mendukung WebGL 2."); }
  };

  /** praktik pelatihan SSW (latih-ssw.js): game シゴト yang sama, di pulaunya, dengan alat hari itu; false = perangkat tidak bisa 3D */
  DN.kerjaLatih = (barang, pulang) => {
    const w = W(), me = document.getElementById("dn-me"); if (!w || !me) return false; DN.tutupDlg(); w.dialog = "aksi"; w.jalur = null; w.keys = {};
    const ok = main3D({ j: "kerja", i: -1, x: w.pos.x, y: w.pos.y, barang }, me, (x) => { if (W() === w) w.dialog = null; pulang(x); });
    if (!ok) w.dialog = null; return ok;
  };

  /* mulai aksi di tempat ke-n peta ini */
  DN.aksiKu = (n, sudahCs) => {
    const w = W(), s = w && daftar(w.scene)[n], me = document.getElementById("dn-me"); if (!s || !me) return;
    const cs = w.scene + "-" + s.j;   // cutscene komik POV (js/dunia-cutscene.js), kalau sudah dibuat untuk aksi ini
    if (!sudahCs && adaCutscene(cs)) { putarCutscene(cs).then(() => DN.aksiKu(n, true)); return; }
    if (s.j === "lampu") { DN.tutupDlg(); if (bisa3D() && kar) w.dialog = "aksi"; if (!main3D({ ...s, padam: !mati.has(w.scene) }, me, () => { w.dialog = null; lampu(s); })) lampu(s); return; }
    const J = JENIS[s.j]; if (J.panggil) { DN.tutupDlg(); DN[J.panggil]?.(s); return; }
    selesai(); DN.tutupDlg();
    aktif = { s, J, me, px: w.pos.x, py: w.pos.y, scene: w.scene, jam: [], iv: [] };
    w.dialog = "aksi"; me.classList.remove("jalan", "flip");
    me.classList.add("ak", ...(J.pose || "berdiri").split(" ").filter(p => POSE.includes(p)).map(p => "ak-" + p));
    if (s.r) me.style.setProperty("--ak-r", s.r + "deg");
    me.insertAdjacentHTML("beforeend", `<span class="ak-fx" aria-hidden="true"></span>`);
    letak(); hadap(s.a);
    if (main3D(s, me, () => { if (aktif?.me === me) selesai(); })) return;
    const k = s.kal || J.kal, { html } = kalimat(k), catatan = s.tera && J.tera ? J.tera : J.catatan;
    root()?.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-atas" id="dn-dlg"><b>${J.ikon} <span lang="ja">${furi(J.judul)}</span></b> <small>${s.t || J.tombol}</small>${html}
      ${catatan ? `<p><small>${furi(catatan)}</small></p>` : ""}${J.wahana ? `<p><small>Wahana 3D ini butuh perangkat yang mendukung WebGL 2.</small></p>` : ""}<p id="ak-st" role="status"></p>
      ${/doa|ema|kaleng|ikan|ojigi|rusa/.test(J.efek || "") ? `<button class="btn" onclick="DN.aksiKu(${n})">🔁 Lagi</button> ` : ""}<button class="btn ghost" onclick="DN.tutupDlg()">${J.pose ? "Berdiri" : "Selesai"}</button></div>`);
    if (J.efek !== "doa") bicara(k, s.kal ? null : J.ucap);
    if (J.bunyi) sfx(J.bunyi);
    EFEK[J.efek]?.(s);
    if (hemat()) document.querySelectorAll(".ak-disko i:nth-child(n+2)").forEach(e => e.remove());
  };

  /* tutup dialog = aksi selesai; kecuali dialog langsung diganti dialog lain (langkah masak berikutnya) */
  const tutup = DN.tutupDlg;
  DN.tutupDlg = () => {
    const a = aktif; tutup();
    if (a) setTimeout(() => { if (aktif === a && !document.getElementById("dn-dlg")) selesai(); }, 0);
  };

  /* dapur kamar: karakter berdiri di depan kompor dengan wajan bergoyang, asap, dan bunyi tumis selama langkah masak */
  const masakMulai = DN.masakMulai, masakJadi = DN.masakJadi;
  if (masakMulai) DN.masakMulai = (n, sudah3D) => {
    const me0 = document.getElementById("dn-me"), w0 = W();
    if (!sudah3D && w0?.scene === "kamar" && bisa3D() && kar) { masakMulai(n); if (document.querySelector("#dn-dlg .dn-kulkas")) return; DN.tutupDlg(); w0.dialog = "aksi"; main3D({ j: "masak", x: 72, y: 31.5, tj: [72, 23] }, me0, () => { w0.dialog = null; DN.masakMulai(n, true); }); return; }
    masakMulai(n);
    const w = W(), me = document.getElementById("dn-me"); if (!w || w.scene !== "kamar" || !me || !document.getElementById("dn-dlg")) return;
    selesai();
    aktif = { s: { j: "masak", x: 72, y: 31.5, a: 4, tj: [72, 23] }, J: JENIS.masak, me, px: w.pos.x, py: w.pos.y, scene: w.scene, jam: [], iv: [] };
    me.classList.add("ak", "ak-masak"); me.insertAdjacentHTML("beforeend", `<span class="ak-fx" aria-hidden="true"></span>`); letak(); hadap(4); EFEK.masak();
  };
  if (masakJadi) DN.masakJadi = (n) => { selesai(); masakJadi(n); };

  /* tidur di kasur kamar: malam turun, bangun = pagi (gambar kamar siang) */
  const tidur = DN.tidur, bangun = DN.bangun;
  const waktu = (j) => {
    const st = document.getElementById("dn-stage"), v = document.getElementById("dn-view"), u = st?.style.getPropertyValue("--peta");
    if (!u || !/-(siang|malam)/.test(u)) return;
    const baru = u.replace(/-(siang|malam)(?=[-.])/, "-" + j), g = new Image();
    g.onload = () => { st.style.setProperty("--peta", baru); v?.style.setProperty("--peta", baru); }; g.src = baru.replace(/^url\(['"]?|['"]?\)$/g, "");
  };
  if (tidur) DN.tidur = (sudah3D) => { const w0 = W(), me0 = document.getElementById("dn-me"); if (sudah3D !== true && w0 && bisa3D() && kar) { DN.tutupDlg(); w0.dialog = "aksi"; main3D({ j: "tidur", x: w0.pos.x, y: w0.pos.y }, me0, () => { w0.dialog = null; DN.tidur(true); }); return; } selesai(); tidur(); if (document.querySelector(".dn-gelap")) { waktu("malam"); mati.delete("kamar"); gelap("kamar"); } };
  if (bangun) DN.bangun = () => { const tidurTadi = document.getElementById("dn-me")?.classList.contains("or-tidur"); bangun(); if (tidurTadi) waktu("siang"); };

  /* penanda kecil di lantai: diketuk = berjalan ke sana */
  const tanda = (id, st) => {
    st.querySelectorAll(".ak-tanda,.ak-bilik").forEach(e => e.remove());
    st.insertAdjacentHTML("beforeend", daftar(id).map(s => `<button type="button" class="ak-tanda" style="left:${s.bx}%;top:${s.by}%" onclick="event.stopPropagation();DN.aksiJalan(${s.i})" aria-label="${s.t || JENIS[s.j].tombol}">${JENIS[s.j].ikon}</button>`).join(""));
    st.insertAdjacentHTML("beforeend", daftar(id).filter(s => s.bilik).map(s => `<img class="ak-bilik${malam?.() ? " malam" : ""}" src="assets/dunia/bilik-rokok.webp" alt="" draggable="false" style="left:${s.x}%;top:${s.y}%;z-index:${Math.round(s.y * 10)}">`).join(""));
    gelap(id);
  };
  DN.aksiJalan = (n) => { const w = W(), s = w && daftar(w.scene)[n]; if (!s) return; if (jarak(w.pos, { x: s.bx, y: s.by }) < 5.5) DN.aksiKu(n); else w.jalanKe?.(s.bx, s.by); };

  const terdekat = () => {
    const w = W(); if (!w?.pos) return null;
    let b = null, bd = 5.5;
    for (const s of daftar(w.scene)) { const d = jarak(w.pos, { x: s.bx, y: s.by }); if (d < bd) { bd = d; b = s; } }
    return b;
  };
  return {
    /** 喫煙所 kecil yang dipasang di peta ini, untuk mode 3D: [{ x, y }] */
    bilik: (id) => daftar(id).filter(s => s.bilik),
    /** dipanggil tiap frame oleh loop dunia.js: penanda peta baru, aksi berhenti bila pemain berjalan, kunci tombol */
    kunci() {
      const w = W(), st = document.getElementById("dn-stage"); if (!w || !st || !SCENES[w.scene]) return "";
      if (document.getElementById("dn-main")) return aktif ? "ak!" : "";
      if (st !== stLama) { stLama = st; tanda(w.scene, st); }
      if (aktif) {
        if (!aktif.me.isConnected || aktif.scene !== w.scene) selesai();
        else if (Math.abs(w.pos.x - aktif.px) > .05 || Math.abs(w.pos.y - aktif.py) > .05) DN.tutupDlg();
        else letak();
      }
      const s = terdekat(); return aktif ? "ak!" : s ? "ak" + s.i + (s.j === "lampu" && mati.has(w.scene) ? "m" : "") + (w.tiga?.naik() ? "n" : "") : "";
    },
    tombol() {
      const s = !aktif && terdekat(); if (!s) return "";
      const J = JENIS[s.j], t = s.j === "lampu" ? (mati.has(W().scene) ? "💡 Nyalakan lampu" : "🌙 Matikan lampu") : s.j === "gowes" && W().tiga?.naik() ? "🚲 Turun, parkir di sini" : `${J.ikon} ${s.t || J.tombol}`;
      return ` <button class="btn dn-ak-b" onclick="DN.aksiKu(${s.i})">${t}</button>`;
    },
  };
}
