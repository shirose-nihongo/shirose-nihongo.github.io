/* DUNIA — kegiatan di rumah pemain: tidur, masak langkah demi langkah (isi kulkas + resep), rutinitas harian (pagi, mandi, cuci baju, keluar rumah),
 * memilah sampah, dan kartu profil dengan karakter berputar. Kalimat Jepang ditulis dengan furigana 漢字[かな] (lihat furi() di dunia-label.js). */
import { furi } from "./dunia-label.js?v=20261229gb1";
import * as Suara from "./dunia-suara.js?v=20261228rt1";
import { romaji } from "./dunia-kata-taman.js?v=20261232q";
import { BAHAN, isi, tambah, pakai } from "./dunia-kulkas.js?v=20261234a";

/* alat dapur: [tulisan Jepang, arti, ikon] */
export const ALAT = {
  suidou: ["水道[すいどう]", "Keran air", "🚰"], houchou: ["包丁[ほうちょう]", "Pisau dapur", "🔪"], manaita: ["まな板[いた]", "Talenan", "🟫"],
  nabe: ["鍋[なべ]", "Panci", "🍲"], furaipan: ["フライパン", "Wajan", "🍳"], konro: ["コンロ", "Kompor", "🔥"], suihanki: ["炊飯器[すいはんき]", "Penanak nasi", "🍚"],
  toosutaa: ["トースター", "Pemanggang roti", "🍞"], te: ["手[て]", "Tangan", "✋"], saibashi: ["菜箸[さいばし]", "Sumpit masak", "🥢"], otama: ["おたま", "Sendok sayur", "🥄"],
  sara: ["お皿[さら]", "Piring", "🍽️"], owan: ["お椀[わん]", "Mangkuk sup", "🥣"], donburi: ["丼[どんぶり]", "Mangkuk besar", "🍜"], koppu: ["コップ", "Gelas", "🥛"],
};
/* alat yang fungsinya mirip tidak dijadikan pilihan salah satu sama lain (wajan dan panci sama-sama bisa benar) */
export const GRUP = [["nabe", "furaipan", "konro", "suihanki", "toosutaa"], ["houchou", "manaita"], ["te", "saibashi", "otama"], ["sara", "owan", "donburi", "koppu"]];
/* kata kerja memasak: [bentuk kamus, romaji, arti] */
export const VERBA = {
  arau: ["洗[あら]う", "arau", "mencuci"], taku: ["炊[た]く", "taku", "menanak nasi"], yaku: ["焼[や]く", "yaku", "memanggang"], nigiru: ["握[にぎ]る", "nigiru", "mengepal"],
  maku: ["巻[ま]く", "maku", "membungkus"], wakasu: ["沸[わ]かす", "wakasu", "mendidihkan air"], kiru: ["切[き]る", "kiru", "memotong"], ireru: ["入[い]れる", "ireru", "memasukkan"],
  tokasu: ["溶[と]かす", "tokasu", "melarutkan"], moru: ["盛[も]る", "moru", "menyajikan di wadah"], waru: ["割[わ]る", "waru", "memecahkan"], itameru: ["炒[いた]める", "itameru", "menumis"],
  niru: ["煮[に]る", "niru", "memasak dengan kuah"], mazeru: ["混[ま]ぜる", "mazeru", "mengaduk"], noseru: ["のせる", "noseru", "menaruh di atas"], yuderu: ["ゆでる", "yuderu", "merebus"],
};
const BUNYI = { kiru: "potong", itameru: "goreng", yaku: "goreng", arau: "cipratan", wakasu: "cipratan", yuderu: "cipratan" };
const PANAS = new Set(["taku", "yaku", "wakasu", "itameru", "niru", "yuderu"]);   // langkah yang mengepulkan asap di dapur

/* resep: bahan = id di BAHAN (dunia-kulkas.js), tidak boleh dobel; langkah = [kata kerja, kalimat, romaji, arti, alat yang benar] */
export const RESEP = [
  { nama: "おにぎり", id: "Onigiri", ikon: "🍙", bahan: ["beras", "salmon", "nori", "garam"], langkah: [
    ["arau", "お米[こめ]を洗[あら]います。", "Okome o araimasu.", "Cuci berasnya.", "suidou"],
    ["taku", "ご飯[はん]を炊[た]きます。", "Gohan o takimasu.", "Tanak nasinya.", "suihanki"],
    ["yaku", "鮭[さけ]を焼[や]きます。", "Sake o yakimasu.", "Panggang ikan salmonnya.", "furaipan"],
    ["nigiru", "塩[しお]をつけて、ご飯[はん]をにぎります。", "Shio o tsukete, gohan o nigirimasu.", "Beri sedikit garam, lalu kepal nasinya.", "te"],
    ["maku", "鮭[さけ]を入[い]れて、海苔[のり]を巻[ま]きます。", "Sake o irete, nori o makimasu.", "Isi dengan salmon, lalu bungkus dengan nori.", "te"]] },
  { nama: "味噌汁[みそしる]", id: "Sup miso", ikon: "🍲", bahan: ["miso", "tahu"], catatan: "Miso jangan sampai mendidih supaya wanginya tidak hilang. Biasanya ditambah だし (kaldu ikan atau rumput laut); versi ini yang paling sederhana.", langkah: [
    ["wakasu", "お湯[ゆ]を沸[わ]かします。", "O-yu o wakashimasu.", "Didihkan air.", "nabe"],
    ["kiru", "豆腐[とうふ]を小[ちい]さく切[き]ります。", "Tōfu o chiisaku kirimasu.", "Potong tahu kecil-kecil.", "houchou"],
    ["ireru", "豆腐[とうふ]をお湯[ゆ]に入[い]れます。", "Tōfu o o-yu ni iremasu.", "Masukkan tahu ke air panas.", "te"],
    ["tokasu", "火[ひ]を止[と]めて、味噌[みそ]を溶[と]かします。", "Hi o tomete, miso o tokashimasu.", "Matikan api, lalu larutkan miso.", "otama"],
    ["moru", "熱[あつ]いうちに盛[も]ります。", "Atsui uchi ni morimasu.", "Sajikan selagi panas.", "owan"]] },
  { nama: "チャーハン", id: "Nasi goreng", ikon: "🥘", bahan: ["beras", "telur", "kecap", "minyak", "garam"], catatan: "Nasi sisa yang sudah dingin malah lebih enak untuk チャーハン karena tidak lengket.", langkah: [
    ["waru", "卵[たまご]を割[わ]って、混[ま]ぜます。", "Tamago o watte, mazemasu.", "Pecahkan telur, lalu kocok.", "saibashi"],
    ["itameru", "油[あぶら]をひいて、卵[たまご]を炒[いた]めます。", "Abura o hiite, tamago o itamemasu.", "Tuang minyak, lalu tumis telurnya.", "furaipan"],
    ["ireru", "ご飯[はん]と塩[しお]と醤油[しょうゆ]を入[い]れて、炒[いた]めます。", "Gohan to shio to shōyu o irete, itamemasu.", "Masukkan nasi, garam, dan kecap asin, lalu tumis.", "otama"],
    ["moru", "きれいに盛[も]ります。", "Kirei ni morimasu.", "Sajikan dengan rapi.", "sara"]] },
  { nama: "カレーライス", id: "Kari Jepang", ikon: "🍛", bahan: ["beras", "ayam", "bawang", "wortel", "kentang", "kari", "minyak"], catatan: "Banyak カレールー mengandung lemak atau ekstrak babi (豚脂[とんし], ポークエキス). Cek 原材料[げんざいりょう] di kemasan, atau pilih yang berlabel halal.", langkah: [
    ["arau", "野菜[やさい]を洗[あら]います。", "Yasai o araimasu.", "Cuci sayurnya.", "suidou"],
    ["kiru", "野菜[やさい]と鶏肉[とりにく]を切[き]ります。", "Yasai to toriniku o kirimasu.", "Potong sayur dan daging ayam.", "houchou"],
    ["itameru", "油[あぶら]をひいて、肉[にく]と野菜[やさい]を炒[いた]めます。", "Abura o hiite, niku to yasai o itamemasu.", "Tuang minyak, tumis daging dan sayur.", "nabe"],
    ["niru", "水[みず]を入[い]れて、二十分[にじゅっぷん]煮[に]ます。", "Mizu o irete, nijuppun nimasu.", "Tuang air, lalu masak 20 menit.", "konro"],
    ["tokasu", "火[ひ]を止[と]めて、カレールーを溶[と]かします。", "Hi o tomete, karē rū o tokashimasu.", "Matikan api, larutkan bumbu kari.", "otama"],
    ["moru", "ご飯[はん]とカレーを盛[も]ります。", "Gohan to karē o morimasu.", "Sajikan nasi dan karinya.", "sara"]] },
  { nama: "親子丼[おやこどん]", id: "Oyakodon", ikon: "🍗", bahan: ["beras", "ayam", "telur", "bawang", "kecap", "gula"], catatan: "Resep aslinya memakai みりん dan 酒[さけ] yang mengandung alkohol. Di sini diganti gula.", langkah: [
    ["kiru", "鶏肉[とりにく]と玉[たま]ねぎを切[き]ります。", "Toriniku to tamanegi o kirimasu.", "Potong daging ayam dan bawang bombai.", "houchou"],
    ["niru", "醤油[しょうゆ]と砂糖[さとう]で、肉[にく]と玉[たま]ねぎを煮[に]ます。", "Shōyu to satō de, niku to tamanegi o nimasu.", "Masak daging dan bawang dengan kecap asin dan gula.", "nabe"],
    ["mazeru", "卵[たまご]を割[わ]って、軽[かる]く混[ま]ぜます。", "Tamago o watte, karuku mazemasu.", "Pecahkan telur, kocok sebentar.", "saibashi"],
    ["ireru", "卵[たまご]を入[い]れて、ふたをします。", "Tamago o irete, futa o shimasu.", "Masukkan telur, lalu tutup.", "nabe"],
    ["noseru", "ご飯[はん]の上[うえ]にのせます。", "Gohan no ue ni nosemasu.", "Taruh di atas nasi.", "donburi"]] },
  { nama: "焼[や]きうどん", id: "Udon goreng", ikon: "🍜", bahan: ["udon", "kol", "wortel", "ayam", "kecap", "minyak"], catatan: "Di Jepang 焼きうどん sering memakai 豚肉[ぶたにく] (daging babi). Di sini pakai ayam. Kalau beli jadi, tanyakan dulu.", langkah: [
    ["kiru", "キャベツとにんじんを切[き]ります。", "Kyabetsu to ninjin o kirimasu.", "Potong kol dan wortel.", "houchou"],
    ["yuderu", "うどんをゆでます。", "Udon o yudemasu.", "Rebus udonnya.", "nabe"],
    ["itameru", "肉[にく]と野菜[やさい]を炒[いた]めます。", "Niku to yasai o itamemasu.", "Tumis daging dan sayur.", "furaipan"],
    ["mazeru", "うどんと醤油[しょうゆ]を入[い]れて、混[ま]ぜます。", "Udon to shōyu o irete, mazemasu.", "Masukkan udon dan kecap asin, aduk.", "saibashi"],
    ["moru", "きれいに盛[も]ります。", "Kirei ni morimasu.", "Sajikan dengan rapi.", "sara"]] },
  { nama: "トーストと目玉焼[めだまや]き", id: "Sarapan roti & telur", ikon: "🍞", bahan: ["roti", "telur", "minyak", "susu"], langkah: [
    ["yaku", "パンを焼[や]きます。", "Pan o yakimasu.", "Panggang rotinya.", "toosutaa"],
    ["waru", "油[あぶら]をひいて、卵[たまご]を割[わ]ります。", "Abura o hiite, tamago o warimasu.", "Tuang minyak, pecahkan telurnya.", "furaipan"],
    ["yaku", "弱火[よわび]で三分[さんぷん]焼[や]きます。", "Yowabi de sanpun yakimasu.", "Masak dengan api kecil 3 menit.", "konro"],
    ["ireru", "牛乳[ぎゅうにゅう]を入[い]れます。", "Gyūnyū o iremasu.", "Tuang susunya.", "koppu"],
    ["moru", "トーストと目玉焼[めだまや]きを盛[も]ります。", "Tōsuto to medamayaki o morimasu.", "Sajikan roti panggang dan telur mata sapi.", "sara"]] },
  { nama: "キャベツ炒[いた]め", id: "Tumis kol", ikon: "🥬", bahan: ["kol", "minyak", "garam"], langkah: [
    ["arau", "キャベツを洗[あら]います。", "Kyabetsu o araimasu.", "Cuci kolnya.", "suidou"],
    ["kiru", "食[た]べやすい大[おお]きさに切[き]ります。", "Tabeyasui ōkisa ni kirimasu.", "Potong seukuran sekali suap.", "houchou"],
    ["itameru", "強火[つよび]でさっと炒[いた]めます。", "Tsuyobi de satto itamemasu.", "Tumis cepat dengan api besar.", "furaipan"],
    ["mazeru", "塩[しお]を入[い]れて、混[ま]ぜます。", "Shio o irete, mazemasu.", "Masukkan garam, aduk.", "saibashi"],
    ["moru", "温[あたた]かいうちに盛[も]ります。", "Atatakai uchi ni morimasu.", "Sajikan selagi hangat.", "sara"]] },
];
/* bekal awal sekali saja, supaya pemain baru bisa langsung masak (sup miso, nasi goreng) */
export const AWAL = ["beras", "telur", "miso", "tahu", "kecap", "minyak", "garam"];
const K_AWAL = "shirose-kulkas-awal";

/* rutinitas kamar: langkah = [kalimat, romaji, arti, [pilihan benar, salah, salah] sebagai "ikon|Jepang|arti", catatan?] */
export const RUTIN = {
  pagi: { judul: "朝[あさ]の準備[じゅんび]", id: "Rutinitas pagi", ikon: "🌅", langkah: [
    ["朝[あさ]六時[ろくじ]です。起[お]きましょう！", "Asa rokuji desu. Okimashō!", "Jam enam pagi. Ayo bangun!", ["⏰|目覚[めざ]まし時計[どけい]を止[と]める|mematikan jam weker", "😴|もう一度[いちど]寝[ね]る|tidur lagi", "📺|テレビをつける|menyalakan TV"]],
    ["顔[かお]を洗[あら]います。", "Kao o araimasu.", "Cuci muka.", ["🧼|石[せっ]けん|sabun", "🧂|塩[しお]|garam", "🍳|フライパン|wajan"]],
    ["歯[は]を磨[みが]きます。", "Ha o migakimasu.", "Sikat gigi.", ["🪥|歯[は]ブラシ|sikat gigi", "🥢|箸[はし]|sumpit", "🔑|鍵[かぎ]|kunci"]],
    ["仕事[しごと]の服[ふく]に着替[きが]えます。", "Shigoto no fuku ni kigaemasu.", "Ganti ke baju kerja.", ["👕|作業着[さぎょうぎ]|baju kerja", "🛁|湯船[ゆぶね]|bak mandi", "🍞|パン|roti"], "作業着 (sagyōgi) adalah baju kerja di pabrik, gudang, atau lapangan. Banyak perusahaan meminjamkannya."],
    ["朝[あさ]ごはんを食[た]べます。", "Asa-gohan o tabemasu.", "Sarapan.", ["🍞|トースト|roti panggang", "🫧|洗剤[せんざい]|deterjen", "👟|靴[くつ]|sepatu"]]],
    akhir: ["準備[じゅんび]できました！今日[きょう]もがんばりましょう。", "Junbi dekimashita! Kyō mo ganbarimashō.", "Sudah siap! Hari ini juga semangat, ya."],
    catatan: "Di asrama, wastafel dan kamar mandi sering dipakai bergantian. Pagi hari ramai, jadi bangun lebih awal dan jangan lama-lama. Mau sarapan sungguhan? Masak トースト di dapur." },
  mandi: { judul: "お風呂[ふろ]", id: "Mandi ala Jepang", ikon: "🛁", pembuka: "Di Jepang, bak mandi (湯船[ゆぶね]) untuk berendam, bukan untuk menyabun badan. Badan dicuci dulu di luar bak.", langkah: [
    ["お風呂[ふろ]にお湯[ゆ]を入[い]れます。", "Ofuro ni o-yu o iremasu.", "Isi bak mandi dengan air panas.", ["🔘|お湯[ゆ]はりボタン|tombol isi air panas", "🔥|コンロ|kompor", "▶️|洗濯機[せんたくき]のボタン|tombol mesin cuci"], "Di panel kamar mandi ada tombol お湯はり atau 自動. Kalau sudah siap, mesinnya bilang 「お風呂が沸きました」 (air mandinya sudah siap)."],
    ["まず、体[からだ]を洗[あら]います。", "Mazu, karada o araimasu.", "Pertama, cuci badan.", ["🧼|ボディソープ|sabun badan", "🫙|醤油[しょうゆ]|kecap asin", "🫧|洗剤[せんざい]|deterjen"], "Duduk di kursi kecil di luar bak, lalu sabuni badan di sana."],
    ["髪[かみ]を洗[あら]います。", "Kami o araimasu.", "Keramas.", ["🧴|シャンプー|sampo", "🧂|塩[しお]|garam", "🪥|歯[は]ブラシ|sikat gigi"]],
    ["泡[あわ]をきれいに流[なが]します。", "Awa o kirei ni nagashimasu.", "Bilas busanya sampai bersih.", ["🚿|シャワー|shower", "📺|テレビ|TV", "🍲|鍋[なべ]|panci"]],
    ["ゆっくりお湯[ゆ]につかります。", "Yukkuri o-yu ni tsukarimasu.", "Berendam santai di air panas.", ["♨️|湯船[ゆぶね]につかる|berendam di bak", "🧼|湯船[ゆぶね]で石[せっ]けんを使[つか]う|memakai sabun di dalam bak", "🧺|湯船[ゆぶね]でタオルを洗[あら]う|mencuci handuk di bak"], "Jangan masukkan handuk atau sabun ke dalam bak. Air bak dipakai bergantian, jadi harus tetap bersih."],
    ["出[で]る前[まえ]に、体[からだ]を拭[ふ]きます。", "Deru mae ni, karada o fukimasu.", "Sebelum keluar, keringkan badan.", ["🧖|バスタオル|handuk mandi", "🔑|鍵[かぎ]|kunci", "🧦|靴下[くつした]|kaus kaki"], "Keringkan badan di dalam kamar mandi supaya lantai ruang ganti tidak basah."]],
    akhir: ["あー、気持[きも]ちいい！", "Ā, kimochi ii!", "Ahh, segarnya!"],
    catatan: "Kalau kamu yang terakhir mandi, buang airnya atau tutup bak dengan ふた supaya tetap hangat. Di apartemen, di atas jam 10 malam jangan terlalu berisik karena dindingnya tipis." },
  cuci: { judul: "洗濯[せんたく]", id: "Mencuci baju", ikon: "🧺", langkah: [
    ["洗濯物[せんたくもの]を洗濯機[せんたくき]に入[い]れます。", "Sentakumono o sentakuki ni iremasu.", "Masukkan cucian ke mesin cuci.", ["👕|汚[よご]れた服[ふく]|baju kotor", "📚|本[ほん]|buku", "🍚|お米[こめ]|beras"], "Kosongkan saku dulu. Tisu yang ikut tercuci akan hancur dan menempel di semua baju."],
    ["洗剤[せんざい]を入[い]れます。", "Senzai o iremasu.", "Masukkan deterjen.", ["🫧|洗剤[せんざい]|deterjen", "🫙|醤油[しょうゆ]|kecap asin", "🍬|砂糖[さとう]|gula"], "柔軟剤[じゅうなんざい] adalah pelembut pakaian, dimasukkan ke tempat yang terpisah."],
    ["洗濯機[せんたくき]を回[まわ]します。", "Sentakuki o mawashimasu.", "Jalankan mesin cucinya.", ["▶️|スタート|mulai", "⏸️|一時停止[いちじていし]|jeda", "🔌|電源[でんげん]を切[き]る|mematikan listrik"]],
    ["洗濯物[せんたくもの]を干[ほ]します。", "Sentakumono o hoshimasu.", "Jemur cuciannya.", ["🪝|ハンガー|gantungan baju", "🍳|フライパン|wajan", "🪥|歯[は]ブラシ|sikat gigi"], "Jemur di ベランダ (beranda). Kalau hujan, jemur di dalam kamar: 部屋干[へやぼ]し."],
    ["乾[かわ]いたら、たたみます。", "Kawaitara, tatamimasu.", "Kalau sudah kering, lipat.", ["👐|服[ふく]をたたむ|melipat baju", "💧|もう一度[いちど]洗[あら]う|mencuci lagi", "🗑️|捨[す]てる|membuang"]]],
    akhir: ["きれいになりました！", "Kirei ni narimashita!", "Sudah bersih!"],
    catatan: "Di apartemen, jangan menyalakan mesin cuci larut malam atau pagi buta karena suaranya mengganggu tetangga. Tidak punya mesin cuci? Pakai コインランドリー (laundry koin)." },
  berangkat: { judul: "出[で]かける", id: "Keluar rumah", ikon: "🚪", langkah: [
    ["出[で]かける前[まえ]に、窓[まど]を閉[し]めます。", "Dekakeru mae ni, mado o shimemasu.", "Sebelum pergi, tutup jendela.", ["🪟|窓[まど]を閉[し]める|menutup jendela", "🌬️|窓[まど]を開[あ]ける|membuka jendela", "🎐|カーテンを開[あ]ける|membuka gorden"]],
    ["電気[でんき]を消[け]します。", "Denki o keshimasu.", "Matikan lampu.", ["💡|電気[でんき]を消[け]す|mematikan lampu", "🔆|電気[でんき]をつける|menyalakan lampu", "📺|テレビをつける|menyalakan TV"]],
    ["コンロの火[ひ]は大丈夫[だいじょうぶ]ですか。", "Konro no hi wa daijōbu desu ka.", "Api kompor sudah aman?", ["✅|火[ひ]が消[き]えている|apinya sudah mati", "🔥|火[ひ]がついている|apinya masih menyala", "🍳|料理[りょうり]を始[はじ]める|mulai memasak"]],
    ["玄関[げんかん]で靴[くつ]を履[は]きます。", "Genkan de kutsu o hakimasu.", "Pakai sepatu di genkan.", ["👟|靴[くつ]を履[は]く|memakai sepatu", "🩴|スリッパで出[で]かける|pergi pakai sandal rumah", "🧦|靴下[くつした]を脱[ぬ]ぐ|melepas kaus kaki"], "Sepatu dilepas dan dipakai di 玄関 (genkan). Lantai kamar tidak boleh diinjak dengan sepatu."],
    ["ドアに鍵[かぎ]をかけます。", "Doa ni kagi o kakemasu.", "Kunci pintunya.", ["🔑|鍵[かぎ]をかける|mengunci", "🔓|鍵[かぎ]を開[あ]ける|membuka kunci", "🚪|ドアを開[あ]けたままにする|membiarkan pintu terbuka"], "Memeriksa jendela, api, dan kunci sebelum pergi disebut 戸締[とじ]まり (tojimari)."]],
    akhir: ["いってきます！", "Itte kimasu!", "Aku berangkat!"], ucap: "ittekimasu",
    catatan: "Orang di rumah menjawab いってらっしゃい (itterasshai). Waktu pulang bilang ただいま (tadaima), dijawab おかえりなさい (okaerinasai), seperti tulisan おかえり di keset pintu. Jalan ke pintu 出口 untuk keluar." },
};

/* memilah sampah: golongan = [nama, arti, ikon, hari buang, hari dalam bahasa Indonesia, petunjuk]; jadwal contoh untuk Shirose House, tiap kota punya jadwal sendiri */
export const GOLONGAN = {
  moeru: ["燃[も]えるゴミ", "Sampah bisa dibakar", "🔥", "月曜日[げつようび]・木曜日[もくようび]", "Senin & Kamis", "Sisa makanan, kertas kotor, dan kayu kecil masuk sini."],
  moenai: ["燃[も]えないゴミ", "Sampah tidak bisa dibakar", "🧱", "第[だい]2・第[だい]4土曜日[どようび]", "Sabtu ke-2 & ke-4", "Kaca, keramik, dan logam kecil masuk sini."],
  shigen: ["資源[しげん]ゴミ", "Sampah daur ulang", "♻️", "水曜日[すいようび]", "Rabu", "Kaleng, botol kaca, koran, dan kardus bisa didaur ulang."],
  petto: ["ペットボトル", "Botol plastik PET", "🧴", "金曜日[きんようび]", "Jumat", "Cari tanda ♻️ PET di botol minuman."],
};
/* [nama, arti, ikon, golongan, catatan] */
export const GOMI = [
  ["バナナの皮[かわ]", "Kulit pisang", "🍌", "moeru", "Sisa makanan (生[なま]ゴミ) masuk 燃えるゴミ. Tiriskan airnya dulu."],
  ["ティッシュ", "Tisu bekas", "🧻", "moeru", ""],
  ["卵[たまご]の殻[から]", "Kulit telur", "🥚", "moeru", ""],
  ["割[わ]り箸[ばし]", "Sumpit kayu sekali pakai", "🥢", "moeru", "Kayu kecil dan kertas kotor ikut 燃えるゴミ."],
  ["割[わ]れたお皿[さら]", "Piring pecah", "🍽️", "moenai", "Bungkus pecahannya dengan kertas dan tulis 「キケン」 (bahaya) supaya petugas tidak terluka."],
  ["古[ふる]い傘[かさ]", "Payung rusak", "☂️", "moenai", ""],
  ["電球[でんきゅう]", "Bola lampu", "💡", "moenai", ""],
  ["空[あ]き缶[かん]", "Kaleng kosong", "🥫", "shigen", "Bilas dulu sebelum dibuang."],
  ["空[あ]き瓶[びん]", "Botol kaca kosong", "🫙", "shigen", ""],
  ["新聞[しんぶん]", "Koran", "📰", "shigen", "Koran dan kardus diikat dengan tali."],
  ["段[だん]ボール", "Kardus", "📦", "shigen", "Lipat sampai pipih, lalu ikat."],
  ["お茶[ちゃ]のペットボトル", "Botol plastik teh", "🍵", "petto", "Lepas tutup dan labelnya, bilas, lalu remukkan."],
  ["水[みず]のペットボトル", "Botol plastik air", "💧", "petto", ""],
  ["ジュースのペットボトル", "Botol plastik jus", "🥤", "petto", ""],
];

const acak = (a) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const FURI = /([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu;
const polos = (s) => s.replace(FURI, "$1"), kana = (s) => s.replace(FURI, "$2");
/** pilihan alat untuk satu langkah masak: yang benar + 2 alat lain yang jelas salah (tidak satu grup) */
export const pilihanAlat = (benar) => {
  const mirip = GRUP.find(g => g.includes(benar)) || [benar];
  return [benar, ...acak(Object.keys(ALAT).filter(k => !mirip.includes(k))).slice(0, 2)];
};
/** langkah resep / rutinitas -> bentuk umum mesin langkah: p[0] selalu pilihan yang benar */
export const langkahMasak = ([v, jp, r, a, alat]) => ({ v, jp, r, a, p: pilihanAlat(alat).map(k => [ALAT[k][2], ALAT[k][0], ALAT[k][1]]), bunyi: BUNYI[v], panas: PANAS.has(v) });
export const langkahRutin = ([jp, r, a, p, c]) => ({ jp, r, a, c, p: p.map(s => s.split("|")) });
export const kurangBahan = (r, ada = isi()) => r.bahan.filter(id => !(ada[id] > 0));

/** alat = { root, W(), esc, S, nama(), level(), avatar() }: dipasang ke window.DN oleh dunia.js */
export function pasangRumah(DN, { root, W, esc, S, nama, level, avatar }) {
  const kotak = (isi, kelas = "") => {
    const el = root(); if (!el) return null;
    DN.tutupDlg(); W().dialog = "rumah";
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg ${kelas}" id="dn-dlg">${isi}</div>`);
    return document.getElementById("dn-dlg");
  };
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button>`;
  const sfx = (n) => window.Musik?.sfx(n);
  /* bacakan kalimat Jepang (suara perangkat bila belum ada rekamannya); kembalikan id klip untuk tombol 🔊 */
  const sebut = (jp, bunyi = true) => { const k = Suara.kunci(polos(jp)); if (bunyi && Suara.aktif()) Suara.putar(k, kana(jp)); return k; };
  const spk = (aksi) => `<button class="dn-spk" onclick="${aksi}" aria-label="Dengarkan lagi">🔊</button>`;
  const kalimat = (jp, r, a, bunyi = true) => `<p class="dn-jp" lang="ja">「${furi(jp)}」 ${spk(`DN.putar('${sebut(jp, bunyi)}')`)}</p><p><i>${esc(r)}</i>${a ? `<br>${esc(a)}` : ""}</p>`;
  const bahanHtml = (id) => `${BAHAN[id][2]} <span lang="ja">${furi(BAHAN[id][0])}</span>`;
  const pilihan = (isi) => `<div class="dn-pils">${isi.map(([ikon, jp, arti, data]) => `<button class="btn dn-pil" ${data}><i aria-hidden="true">${ikon}</i><b lang="ja">${furi(jp)}</b><small>${esc(arti)}</small></button>`).join("")}</div>`;
  const kunciSemua = (b) => { b.parentNode.querySelectorAll(".btn").forEach(x => { x.disabled = true; }); b.classList.add("benar"); };
  let jam = 0, putar = 0, rt = null, lanjutT = 0, gm = null;

  DN.bangun = () => {
    clearTimeout(jam);
    document.querySelector(".dn-gelap")?.remove();
    const me = document.getElementById("dn-me"), w = W(); if (!me || !me.classList.contains("or-tidur")) return;
    me.classList.remove("or-tidur"); me.style.left = w.pos.x + "%"; me.style.top = w.pos.y + "%"; me.style.zIndex = Math.round(w.pos.y * 10) + 1;
  };
  DN.tidur = () => {
    const me = document.getElementById("dn-me"), st = document.getElementById("dn-stage"); if (!me || !st) return;
    if (!kotak(`<b>おやすみなさい</b><p>Oyasuminasai. Selamat tidur… 💤</p><button class="btn ghost" onclick="DN.tutupDlg()">Bangun</button>`)) return;
    me.__hadap = 0; me.__sprite?.(0, 0, false); me.classList.remove("flip"); me.classList.add("or-tidur"); DN.ucap("oyasumi"); sfx("tidur");
    Object.assign(me.style, { left: "18.9%", top: "36%", zIndex: 460 });   // kepala tepat di bantal kiri
    st.insertAdjacentHTML("beforeend", `<div class="dn-gelap" aria-hidden="true"><span>Z</span><span>z</span><span>z</span></div>`);
    jam = setTimeout(() => { if (!W() || W().scene !== "kamar") return; DN.ucap("ohayou"); sfx("bangun"); kotak(`<b>おはようございます！</b><p>Ohayō gozaimasu! Badan segar lagi, siap belajar.</p><button class="btn" onclick="DN.pagi()">🪥 Rutinitas pagi</button> ${tutup}`); }, 6000);
  };

  /* ---------- mesin langkah: masak dan rutinitas memakai yang sama ---------- */
  const langkahKe = (n) => {
    clearTimeout(lanjutT);
    const l = rt?.langkah?.[n]; if (!rt?.langkah) return;
    if (!l) { rt.selesai(); return; }
    rt.n = n;
    const v = l.v && VERBA[l.v];
    if (!kotak(`<b>${rt.ikon} <span lang="ja">${furi(rt.judul)}</span> · ${n + 1}/${rt.langkah.length}</b>
      ${v ? `<p class="dn-verba"><span lang="ja">${furi(v[0])}</span> <i>${v[1]}</i> · ${esc(v[2])}</p>` : ""}${kalimat(l.jp, l.r, "")}
      <p class="dn-sub">${v ? "Pakai apa?" : "Pilih yang cocok:"}</p>${pilihan(acak(l.p.map((p, i) => [...p, `data-i="${i}" onclick="DN.rtPilih(this)"`])))}
      <p id="dn-mk" role="status"></p><button class="btn ghost" onclick="DN.tutupDlg()">Batal</button>`)) return;
    if (l.panas) document.getElementById("dn-stage")?.insertAdjacentHTML("beforeend", `<span class="dn-asap" style="left:70%;top:24%;z-index:900" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`);
  };
  DN.rtPilih = (b) => {
    const l = rt?.langkah?.[rt.n], p = document.getElementById("dn-mk"); if (!l || !p) return;
    const i = +b.dataset.i, v = l.v && VERBA[l.v];
    if (i) {
      sfx("salah"); b.disabled = true;
      p.innerHTML = `❌ ちがいます。 <span lang="ja">${furi(l.p[i][1])}</span> = ${esc(l.p[i][2])}.<br>💡 ${v ? `<span lang="ja">${furi(v[0])}</span> artinya ${esc(v[2])}. Alat apa yang dipakai untuk ${esc(v[2])}?` : `Artinya: "${esc(l.a)}"`}`;
      return;
    }
    sfx(l.bunyi || "benar"); kunciSemua(b);
    p.innerHTML = `⭕ そうです！ ${esc(l.a)}${l.c ? `<br><small>${furi(l.c)}</small><br><button class="btn" onclick="DN.rtLanjut()">Lanjut ▶</button>` : ""}`;
    if (!l.c) lanjutT = setTimeout(() => { if (p.isConnected) DN.rtLanjut(); }, 1500);
  };
  DN.rtLanjut = () => { if (rt?.langkah) langkahKe(rt.n + 1); };

  /* ---------- dapur: isi kulkas, daftar resep, masak langkah demi langkah ---------- */
  const awal = () => {
    try { if (localStorage.getItem(K_AWAL)) return; AWAL.forEach(id => tambah(id, 2)); localStorage.setItem(K_AWAL, "1"); } catch { /* penyimpanan diblokir: tanpa bekal */ }
  };
  DN.masak = () => {
    awal(); rt = null;
    const ada = isi(), daftar = Object.entries(ada).filter(([id, n]) => BAHAN[id] && n > 0);
    kotak(`<b lang="ja">${furi("台所[だいどころ]")}</b> <small>Dapur</small>
      <p class="dn-sub">🧊 <span lang="ja">${furi("冷蔵庫[れいぞうこ]")}</span> · Isi kulkas</p>
      ${daftar.length ? `<ul class="dn-kulkas">${daftar.map(([id, n]) => `<li>${bahanHtml(id)} <small>${esc(BAHAN[id][1])}</small> <b>×${n}</b></li>`).join("")}</ul>`
        : `<p>Kulkas kosong. Beli bahan di <b>Shirose Mart</b> (コンビニ) di Sendagi.</p>`}
      <p class="dn-sub">🍳 <span lang="ja">${furi("何[なに]を作[つく]りますか。")}</span> · Mau masak apa?</p>
      ${RESEP.map((r, i) => { const k = kurangBahan(r, ada); return `<button class="btn dn-resep${k.length ? " kurang" : ""}" onclick="DN.resep(${i})"><span>${r.ikon} <b lang="ja">${furi(r.nama)}</b> ${esc(r.id)}</span>
        <small>${k.length ? `Kurang: ${k.map(bahanHtml).join(", ")}` : "✅ Bahan lengkap"}</small></button>`; }).join("")}${tutup}`);
  };
  DN.resep = (i) => {
    const r = RESEP[i], ada = isi(), k = kurangBahan(r, ada), alat = [...new Set(r.langkah.map(l => l[4]))], b0 = BAHAN[k[0]];
    kotak(`<b>${r.ikon} <span lang="ja">${furi(r.nama)}</span></b> <small>${esc(r.id)}</small>
      <p class="dn-sub"><span lang="ja">${furi("材料[ざいりょう]")}</span> · Bahan</p>
      <ul class="dn-kulkas">${r.bahan.map(id => `<li class="${ada[id] > 0 ? "ada" : "habis"}">${ada[id] > 0 ? "✅" : "❌"} ${bahanHtml(id)} <small>${esc(BAHAN[id][1])}</small></li>`).join("")}</ul>
      <p class="dn-sub"><span lang="ja">${furi("道具[どうぐ]")}</span> · Alat: ${alat.map(a => `${ALAT[a][2]} <span lang="ja">${furi(ALAT[a][0])}</span>`).join(", ")}</p>
      ${r.catatan ? `<p><small>⚠️ ${furi(r.catatan)}</small></p>` : ""}
      ${k.length ? `<p>🛒 Bahannya belum lengkap. Beli dulu di <b>Shirose Mart</b> (コンビニ) di Sendagi, nanti otomatis masuk kulkas. Tanya ke pegawainya:</p>
        ${kalimat(b0[0] + "はありますか。", romaji(b0[0]).replace(/^./, c => c.toUpperCase()) + " wa arimasu ka?", `Ada ${b0[1].toLowerCase()}?`, false)}`
        : `<button class="btn" onclick="DN.masakMulai(${i})">🔪 <span lang="ja">${furi("作[つく]りましょう！")}</span> Mulai</button>`}
      <button class="btn ghost" onclick="DN.masak()">Kembali</button>`);
  };
  DN.masakMulai = (i) => {
    const r = RESEP[i]; if (kurangBahan(r).length) { DN.resep(i); return; }
    rt = { judul: r.nama, ikon: r.ikon, langkah: r.langkah.map(langkahMasak), selesai: () => DN.masakJadi(i) };
    langkahKe(0);
  };
  DN.masakJadi = (i) => {
    const r = RESEP[i], kurang = pakai(r.bahan); rt = null;
    if (kurang.length) { sfx("salah"); kotak(`<b>Bahannya habis</b><p>Ternyata ${kurang.map(bahanHtml).join(", ")} sudah tidak ada di kulkas. Beli lagi di Shirose Mart, ya.</p><button class="btn ghost" onclick="DN.masak()">Kembali</button>`); return; }
    DN.ucap("dekimashita"); sfx("masakan"); setTimeout(() => { if (document.querySelector(".dn-jadi")) DN.ucap("itadakimasu"); }, 1600);
    kotak(`<div class="dn-jadi">${r.ikon}</div><b>できました！</b> <span lang="ja">${furi(r.nama)}</span> sudah jadi.
      <p class="dn-jp" lang="ja">「いただきます。」 ${spk("DN.ucap('itadakimasu')")}</p><p><i>Itadakimasu.</i><br>Diucapkan sebelum makan sambil menyatukan tangan: terima kasih atas makanannya.</p>
      <p><small>Bahan terpakai: ${r.bahan.map(bahanHtml).join(", ")}</small></p>
      <button class="btn" onclick="DN.gochisou()">🙏 ごちそうさまでした</button> <button class="btn ghost" onclick="DN.masak()">Masak lagi</button>`);
  };
  DN.gochisou = () => {
    DN.ucap("gochisousama");
    kotak(`<b>ごちそうさまでした。</b> ${spk("DN.ucap('gochisousama')")}<p><i>Gochisōsama deshita.</i><br>Diucapkan sesudah makan: terima kasih, makanannya enak.</p>
      ${kalimat("お皿[さら]を洗[あら]います。", "Osara o araimasu.", "Cuci piringnya.", false)}<p><small>Dapur bersama di asrama langsung dibersihkan sesudah dipakai.</small></p>${tutup}`);
  };

  /* ---------- rutinitas kamar: DN.pagi, DN.mandi, DN.cuci, DN.berangkat ---------- */
  const rutin = (kunci) => {
    const R = RUTIN[kunci], mulai = () => { rt = { judul: R.judul, ikon: R.ikon, langkah: R.langkah.map(langkahRutin), selesai: () => rutinSelesai(R) }; langkahKe(0); };
    if (!R.pembuka) { mulai(); return; }
    rt = { mulai }; kotak(`<b>${R.ikon} <span lang="ja">${furi(R.judul)}</span></b> <small>${esc(R.id)}</small><p>${furi(R.pembuka)}</p><button class="btn" onclick="DN.rtMulai()">Mulai</button> ${tutup}`);
  };
  DN.rtMulai = () => rt?.mulai?.();
  const rutinSelesai = (R) => {
    rt = null; sfx("selesai"); if (R.ucap) DN.ucap(R.ucap);
    const [jp, r, a] = R.akhir;
    kotak(`<div class="dn-jadi">${R.ikon}</div>${kalimat(jp, r, a, !R.ucap)}<p><small>${furi(R.catatan)}</small></p>${tutup}`);
  };
  Object.keys(RUTIN).forEach(k => { DN[k] = () => rutin(k); });

  /* ---------- memilah sampah ---------- */
  DN.gomi = () => {
    gm = null; rt = null;
    kotak(`<b>🗑️ <span lang="ja">${furi("ゴミの分別[ぶんべつ]")}</span></b> <small>Memilah sampah</small>
      <p>Di Jepang sampah dipilah sesuai jenisnya, dan tiap jenis punya hari buang sendiri. Ini jadwal Shirose House:</p>
      <ul class="dn-kulkas">${Object.values(GOLONGAN).map(([n, a, ikon, hari, hariId]) => `<li>${ikon} <b lang="ja">${furi(n)}</b> <small>${esc(a)}</small><br>📅 <span lang="ja">${furi(hari)}</span> <small>${esc(hariId)}</small></li>`).join("")}</ul>
      ${kalimat("ゴミは朝[あさ]8時[じ]までに出[だ]してください。", "Gomi wa asa hachi-ji made ni dashite kudasai.", "Buang sampah sebelum jam 8 pagi pada harinya.")}
      <button class="btn" onclick="DN.gomiMulai()">Mulai memilah (6 sampah)</button> ${tutup}`);
  };
  DN.gomiMulai = () => { gm = { daftar: acak(GOMI).slice(0, 6), n: 0, pas: 0, salah: 0 }; DN.gomiTampil(); };
  DN.gomiTampil = () => {
    clearTimeout(lanjutT);
    if (!gm) return;
    const it = gm.daftar[gm.n]; if (!it) { DN.gomiAkhir(); return; }
    gm.salah = 0;
    kotak(`<b>🗑️ ${gm.n + 1}/${gm.daftar.length} · Masuk kantong yang mana?</b>
      <div class="dn-sampah"><i aria-hidden="true">${it[2]}</i><b lang="ja">${furi(it[0])}</b> ${spk(`DN.putar('${sebut(it[0])}')`)}<small>${esc(it[1])}</small></div>
      ${pilihan(Object.entries(GOLONGAN).map(([id, [n, a, ikon]]) => [ikon, n, a, `data-g="${id}" onclick="DN.gomiPilih(this)"`]))}
      <p id="dn-mk" role="status"></p><button class="btn ghost" onclick="DN.tutupDlg()">Berhenti</button>`);
  };
  DN.gomiPilih = (b) => {
    const it = gm?.daftar[gm.n], p = document.getElementById("dn-mk"); if (!it || !p) return;
    const gol = GOLONGAN[it[3]];
    if (b.dataset.g !== it[3]) { sfx("salah"); b.disabled = true; gm.salah++; p.innerHTML = `❌ ちがいます。 💡 ${esc(gol[5])}`; return; }
    if (!gm.salah) gm.pas++;
    sfx("benar"); kunciSemua(b);
    p.innerHTML = `⭕ そうです！ <span lang="ja">${furi(it[0])}</span> → <b lang="ja">${furi(gol[0])}</b>, dibuang hari ${esc(gol[4])}.${it[4] ? `<br><small>${furi(it[4])}</small><br><button class="btn" onclick="DN.gomiLanjut()">Lanjut ▶</button>` : ""}`;
    if (!it[4]) lanjutT = setTimeout(() => { if (p.isConnected) DN.gomiLanjut(); }, 1600);
  };
  DN.gomiLanjut = () => { if (gm) { gm.n++; DN.gomiTampil(); } };
  DN.gomiAkhir = () => {
    const skor = `${gm.pas} dari ${gm.daftar.length} langsung benar`, hari = Object.values(GOLONGAN).slice(0, 3).map(x => `📅|${x[3]}|${x[4]}`); gm = null;
    rt = { judul: "ゴミ出[だ]しの日[ひ]", ikon: "📅", langkah: [langkahRutin(["燃[も]えるゴミは何曜日[なんようび]ですか。", "Moeru gomi wa nan-yōbi desu ka?", "Sampah yang bisa dibakar dibuang hari apa?", hari])], selesai: () => {
      rt = null; sfx("lulus");
      kotak(`<div class="dn-jadi">♻️</div><b>よくできました！</b> <small>${skor}.</small>
        ${kalimat("ゴミは朝[あさ]8時[じ]までに出[だ]してください。", "Gomi wa asa hachi-ji made ni dashite kudasai.", "Buang sampah sebelum jam 8 pagi pada harinya.")}
        <p><small>Jangan buang malam sebelumnya: gagak dan kucing akan mengacak-acak kantongnya. Jadwal tiap kota berbeda, cek kalender sampah dari 区役所[くやくしょ] (kantor kecamatan) atau aplikasi kotamu.</small></p>
        <button class="btn" onclick="DN.gomiMulai()">Main lagi</button> ${tutup}`);
    } };
    langkahKe(0);
  };

  /* gambar satu arah karakter ke kanvas; sebelum sprite 3D siap, gambar 2D biasa yang tampil */
  const cuplik = (id, arah, potong) => {
    const c = document.getElementById(id), l = document.getElementById("dn-me")?.__lembar; if (!c || !l) return;
    const [x, y, w, h] = potong.map((v, i) => v * (i % 2 ? l.h : l.w)), t = c.getContext("2d");
    c.hidden = false; c.previousElementSibling?.classList.add("dn-sembunyi");
    t.clearRect(0, 0, c.width, c.height); t.drawImage(l.k, arah * l.w + x, y, w, h, 0, 0, c.width, c.height);
  };
  DN.kepingProfil = () => cuplik("dn-pf-k", 0, [.35, .32, .3, .316]);
  DN.profil = () => {
    const g = S().gami || {}, info = [["Level karakter", g.level_karakter], ["Koin", g.koin], ["XP", g.xp], ["Streak", g.streak]].filter(([, v]) => typeof v === "number");
    if (!kotak(`<div class="dn-pf-b"><div class="dn-pf-a"><span>${avatar()}</span><canvas id="dn-pf-p" width="300" height="400" hidden></canvas></div>
      <div><small>Profil プロフィール</small><h3>${esc(nama())}</h3><p>Belajar di ${esc(level())}</p>
      <dl>${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString("id-ID")}</dd></div>`).join("")}</dl></div></div>
      <button class="btn" onclick="DN.keHalaman('profile')">📋 Profil lengkap</button> ${tutup}`)) return;
    let a = 0; const gambar = () => { if (!document.getElementById("dn-pf-p")) { clearInterval(putar); return; } cuplik("dn-pf-p", a, [.26, .28, .48, .675]); a = (a + 1) % 8; };
    clearInterval(putar); gambar(); putar = setInterval(gambar, matchMedia("(prefers-reduced-motion:reduce)").matches ? 1e7 : 450);
  };
}
