/* KERJA · OLEH-OLEH — penjaga toko suvenir (ruang r-oleholeh), bos Ibu Tuti. Barang & harga: RAK.oleholeh.
 * Bebas pajak mengikuti sistem refund (berlaku sejak 1 November 2026): di toko bayar harga termasuk pajak dan tunjukkan paspor; pajaknya dikembalikan sesudah petugas bea cukai memeriksa saat keluar Jepang. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, dariRak, datang, jawab, kasir, opsiRak, pergi, pilih, SALAM, salamDasar, urut } from "./kerja-alat.js?v=20270102kj";

const opsi = opsiRak(RAK.oleholeh);
const salam = (t) => jawab(t, "", "", "Tamu datang. Sapa!", [
  [SALAM.irasshai[0] + "！", "Selamat datang!"], ["行[い]ってらっしゃい。", "Selamat jalan", "Itu untuk yang berangkat."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], { v: "salam" });
const pamit = (t) => jawab(t, "どうも。", "Makasih.", "Tamu pergi. Ucapkan apa?", [[SALAM.arigatou[0] + "。", "Terima kasih"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu waktu datang."], ["いただきます。", "Selamat makan", "Bukan soal makan."]], { v: "salam" });
const cicip = (t) => [
  jawab(t, "", "", "Tawarkan mencicipi.", [["ご試食[ししょく]はいかがですか。", "Mau mencicipi?"], ["ご試着[しちゃく]はいかがですか。", "Mau mencoba pakaian?", "Untuk makanan: 試食 / 味見."], ["お昼寝[ひるね]はいかがですか。", "Mau tidur siang?", "Tidak masuk akal."]]),
  aksi("antar", "🍘", "Sodorkan nampan cicipan", { dari: "cicip", orang: t, ke: "cicip" }),
];
const bungkus = (pecah) => urut(pecah ? "Bungkus barang pecah belah." : "Masukkan ke kotak.", [
  ...(pecah ? [["🫧", "緩衝材[かんしょうざい]で包[つつ]む", "lilit dengan pelindung", "bungkus", "bungkus"]] : []),
  ["📦", "箱[はこ]に入[い]れる", "masukkan ke kotak", "taruh", "bungkus", "📦"], ["📄", "包装紙[ほうそうし]で包[つつ]む", "bungkus kertas", "bungkus", "bungkus", "🎁"],
  pecah ? ["🔖", "「割[わ]れ物[もの]」のシールを貼[は]る", "tempel stiker pecah belah", "lap", "bungkus"] : ["🛍️", "袋[ふくろ]に入[い]れる", "masukkan ke kantong", "bungkus", "bungkus"]]);
const serah = (t) => aksi("antar", "🎁", "Serahkan dengan dua tangan", { dari: "bungkus", orang: t, ke: "kasir" });

const aturan = [
  ["割[わ]れ物[もの]は一[ひと]つずつ包[つつ]みます。", "Barang pecah belah dibungkus satu per satu."],
  ["免税[めんぜい]の手続[てつづ]きには、旅行者[りょこうしゃ]のパスポートが必要[ひつよう]です。", "Bebas pajak perlu paspor wisatawan (asli, bukan fotokopi)."],
  ["店[みせ]では税込[ぜいこ]みで払[はら]います。税金[ぜいきん]は出国[しゅっこく]の確認[かくにん]の後[あと]で戻[もど]ります。", "Di toko bayar termasuk pajak; pajaknya kembali sesudah dicek saat keluar Jepang."],
  ["食[た]べ物[もの]を勧[すす]める前[まえ]に、手[て]を清潔[せいけつ]にします。", "Bersihkan tangan sebelum menawarkan makanan."],
];

export default {
  id: "oleholeh", ikon: "🎁", nama: "Toko Oleh-oleh", jp: "お土産屋[みやげや]", scene: "oleholeh", bos: "serbaada",
  sapa: ["観光[かんこう]のお客[きゃく]さんが多[おお]いわよ。", "Tamunya banyak wisatawan, lho. Aku Tuti."],
  tema: { dinding: "#f6dfc6", lantai: "#c9975e" },
  seragam: { pakaian: "kemeja_navy" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["stok", "📦", "Gudang", 36, 14, { j: "rak" }],
    ["rak", "🎎", "Rak suvenir", 60, 14, { j: "rak" }],
    ["cuci", "🚰", "Wastafel", 84, 16, { j: "kompor" }],
    ["cicip", "🍘", "Meja cicip", 24, 46, { j: "konter" }],
    ["bungkus", "🎁", "Meja bungkus", 66, 44, { j: "konter" }],
    ["loker", "👕", "Ganti baju", 90, 40, { j: "rak" }],
    ["kasir", "🧾", "Kasir", 48, 68, { j: "kasir", aku: [0, -13], tamu: [0, 14] }],
    ["antre1", "🚶", "Rombongan", 76, 78, { j: "lantai", tamu: [0, 6] }],
    ["antre2", "🚶", "Rombongan", 20, 82, { j: "lantai", tamu: [0, 6] }],
  ],
  ruang: {
    nama: "oleholeh", lorong: 2.1, mulai: [-1.4, 2.2], bos: [2.4, 2.2], konter: { celah: 13.2, z: -.8, x: [4.6, 12.3] },
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      kasir: { at: [6.6, -.1], aku: [6.6, -2.4], tamu: [6.6, 1.8], hadap: Math.PI, dongak: .95 },
      bungkus: { at: [10.2, -.1], aku: [10.2, -2.4], dongak: .95 },
      cicip: { at: [0, 4.4], aku: [-2.9, 4.6], tamu: [0, 6.8], hadap: Math.PI, dongak: .95 },
      rak: { at: [0, -.9], aku: [0, -2.9], tamu: [-3.4, -.6], dongak: .95 },
      cuci: { at: [13.4, -6], aku: [12.4, -5] },
      stok: { at: [-9, -6.4], aku: [-9, -4.6] },
      loker: { at: [-12.4, 2.2], aku: [-11.2, 2.4] },
      antre1: { at: [3.6, 7.6], tamu: [3.6, 7.6], hadap: Math.PI }, antre2: { at: [-4, 7.8], tamu: [-4, 7.8], hadap: Math.PI },
    },
  },
  hari: [
    {
      judul: "Tawarkan dan jelaskan", gaji: 3000,
      briefing: [["今日[きょう]はお客[きゃく]さんにお土産[みやげ]を勧[すす]めてね。", "Hari ini tawarkan oleh-oleh ke tamu."], ["味見[あじみ]をしてもらうと喜[よろこ]ばれるわよ。", "Tamu senang kalau boleh mencicipi."]],
      kosakata: [["お土産[みやげ]", "oleh-oleh"], ["味見[あじみ]", "mencicipi"], ["試食[ししょく]", "sampel cicip"], ["人気[にんき]", "populer"], ["日持[ひも]ち", "daya tahan makanan"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "これに着替[きが]えてね。", id: "Ganti pakai ini, ya.", label: "Ganti seragam" },
        aksi("cuci", "🧼", "Cuci tangan", { di: "cuci", jp: "手[て]を洗[あら]ってから仕事[しごと]をします。", id: "Cuci tangan dulu sebelum bekerja." }),
        urut("Siapkan meja cicip.", [["🍘", "おこしを小[ちい]さく切[き]る", "potong kecil-kecil", "masak", "cicip", "🍘"], ["🥢", "つまようじを置[お]く", "sediakan tusuk gigi", "taruh", "cicip"], ["🧻", "テーブルを拭[ふ]く", "lap mejanya", "lap", "cicip"]]),
        datang("t1", "kaito", "cicip"), salam("t1"), ...cicip("t1"),
        bicara("t1", "おいしい！これは何[なん]ですか。", "Enak! Ini apa?"),
        jawab("t1", "", "", "Jelaskan.", [["雷[かみなり]おこしです。浅草[あさくさ]の名物[めいぶつ]です。", "Kaminari okoshi, khas Asakusa"], ["人形[にんぎょう]です。", "Boneka", "Yang dimakan itu kue beras."], ["知[し]りません。", "Tidak tahu", "Jelaskan barang tokomu."]], { v: "salam" }),
        bicara("t1", "日持[ひも]ちしますか。", "Tahan lama tidak?"),
        jawab("t1", "", "", "Di kemasan tertulis 賞味期限 30 hari. Jawab apa?", [["三十日[さんじゅうにち]ぐらい大丈夫[だいじょうぶ]です。", "Aman sekitar 30 hari"], ["今日[きょう]だけです。", "Hanya hari ini", "Tertulis 30 hari."], ["ずっと大丈夫[だいじょうぶ]です。", "Tahan selamanya", "Tidak benar."]], { v: "salam" }),
        bicara("t1", "じゃあ、一[ひと]つください。", "Kalau begitu, satu."),
        { t: "jalan", orang: "t1", ke: "kasir" },
        kasir("t1", dariRak(RAK.oleholeh, 1), { bayar: 1000 }),
        pamit("t1"), pergi("t1"),
      ],
      kuis: [
        ["Apa arti お土産?", ["oleh-oleh", "diskon", "pesanan"], "お土産[みやげ]"],
        ["Apa arti 味見?", ["mencicipi", "mencium", "membungkus"], "味見[あじみ]"],
        ["Apa arti 人気?", ["populer", "murah", "baru"], "人気[にんき]"],
      ],
    },
    {
      judul: "Bungkus hadiah", gaji: 3500,
      briefing: [["今日[きょう]は包装[ほうそう]を覚[おぼ]えましょう。", "Hari ini belajar membungkus."], ["割[わ]れ物[もの]は特[とく]に気[き]をつけてね。", "Barang pecah belah ekstra hati-hati."]],
      kosakata: [["箱[はこ]", "kotak"], ["割[わ]れ物[もの]", "barang pecah belah"], ["包[つつ]む", "membungkus"], ["シール", "stiker"], ["招[まね]き猫[ねこ]", "patung kucing pemanggil rezeki"], ["扇子[せんす]", "kipas lipat"]],
      aturan,
      langkah: [
        datang("t1", "yuna", "kasir"), salam("t1"),
        bicara("t1", "招[まね]き猫[ねこ]をください。", "Beli maneki-neko."),
        pilih("Ambil yang diminta.", opsi.slice(2, 7), [1], { v: "ambil", dari: "rak", ke: "bungkus" }),
        kasir("t1", dariRak(RAK.oleholeh, 3), { bayar: 2000 }),
        jawab("bos", "それは陶器[とうき]よ。", "Itu keramik, lho.", "Artinya barang ini…", [["割[わ]れ物[もの]です。", "barang pecah belah"], ["食[た]べ物[もの]です。", "makanan", "陶器 = keramik."], ["生[い]き物[もの]です。", "makhluk hidup", "Itu patung."]]),
        bungkus(true), serah("t1"), pamit("t1"), pergi("t1"),
        datang("t2", "minho", "kasir"), salam("t2"),
        bicara("t2", "扇子[せんす]とお箸[はし]をお願[ねが]いします。", "Kipas lipat dan sumpit."),
        pilih("Ambil dua barang yang diminta.", opsi.slice(2, 7), [0, 2], { v: "ambil", dari: "rak", ke: "bungkus" }),
        kasir("t2", dariRak(RAK.oleholeh, 2, 4), { bayar: 5000 }),
        jawab("t2", "別々[べつべつ]に包[つつ]んでもらえますか。", "Bisa dibungkus terpisah?", "Jawab.", [["はい、別々[べつべつ]にお包[つつ]みします。", "Baik, dibungkus terpisah"], ["一緒[いっしょ]にしかできません。", "Hanya bisa digabung", "Toko bisa membungkus terpisah."], ["包[つつ]むのは嫌[きら]いです。", "Aku tidak suka membungkus", "Tidak pantas."]], { v: "salam" }),
        bungkus(false), bungkus(false), serah("t2"), pamit("t2"), pergi("t2"),
      ],
      kuis: [
        ["Apa arti 割れ物?", ["barang pecah belah", "barang rusak", "barang murah"], "割[わ]れ物[もの]"],
        ["Apa arti 別々に?", ["terpisah", "bersamaan", "gratis"], "別々[べつべつ]に"],
        ["Apa arti 箱?", ["kotak", "kantong", "pita"], "箱[はこ]"],
      ],
    },
    {
      judul: "Rombongan wisata", gaji: 5000,
      briefing: [["今日[きょう]は団体[だんたい]のお客[きゃく]さんが来[く]るわよ。", "Hari ini ada rombongan wisata."], ["免税[めんぜい]のお客[きゃく]さんには、パスポートを見[み]せてもらってね。", "Yang minta bebas pajak harus menunjukkan paspor."]],
      kosakata: [["免税[めんぜい]", "bebas pajak"], ["税込[ぜいこ]み", "sudah termasuk pajak"], ["返金[へんきん]", "pengembalian uang"], ["出国[しゅっこく]", "keluar dari negara"], ["団体[だんたい]", "rombongan"], ["パスポート", "paspor"]],
      aturan,
      langkah: [
        { t: "waktu", detik: 300, jp: "バスの時間[じかん]があるから、手早[てばや]くね。", id: "Rombongan dikejar jam bus. Cekatan, ya." },
        datang("t1", "mio", "kasir"), datang("t2", "joon", "antre1"), datang("t3", "bunga", "antre2"),
        salam("t1"),
        bicara("t1", "免税[めんぜい]できますか。", "Bisa bebas pajak?"),
        jawab("t1", "", "", "Jawab.", [["はい。パスポートをお願[ねが]いいたします。", "Bisa. Mohon paspornya"], ["はい。お名前[なまえ]だけで大丈夫[だいじょうぶ]です。", "Bisa, cukup nama", "Harus paspor."], ["はい。コピーで大丈夫[だいじょうぶ]です。", "Bisa, fotokopi saja", "Fotokopi tidak diterima."]], { v: "salam" }),
        urut("Proses pembelian bebas pajak.", [["🛂", "パスポートを確認[かくにん]する", "cek paspor", "pindai", "kasir"], ["💴", "税込[ぜいこ]みの金額[きんがく]をいただく", "terima harga termasuk pajak", "bayar", "kasir"], ["🧾", "「返金[へんきん]は出国[しゅっこく]の後[あと]です」と説明[せつめい]する", "jelaskan: pajak kembali sesudah dicek saat keluar Jepang", "taruh", "kasir"]], { orang: "t1" }),
        bungkus(false), serah("t1"), pamit("t1"), pergi("t1"),
        { t: "jalan", orang: "t2", ke: "kasir" }, { t: "jalan", orang: "t3", ke: "antre1" }, salam("t2"),
        bicara("t2", "だるまと絵葉書[えはがき]をください。", "Daruma dan kartu pos."),
        pilih("Ambil dua barang yang diminta.", opsi.slice(4), [2, 3], { v: "ambil", dari: "rak", ke: "kasir" }),
        kasir("t2", dariRak(RAK.oleholeh, 6, 7), { bayar: 2000 }),
        bungkus(true), serah("t2"), pamit("t2"), pergi("t2"),
        { t: "jalan", orang: "t3", ke: "kasir" }, salam("t3"),
        ...cicip("t3"),
        bicara("t3", "人形焼[にんぎょうや]きを二[ふた]つください。", "Ningyo-yaki dua."),
        kasir("t3", [...dariRak(RAK.oleholeh, 0), ...dariRak(RAK.oleholeh, 0)], { bayar: 2000 }),
        bungkus(false), serah("t3"), pamit("t3"), pergi("t3"),
        bicara("bos", "みなさんバスに間[ま]に合[あ]ったわ。お疲[つか]れ様[さま]！", "Semua sempat naik bus. Kerja bagus!"),
      ],
      kuis: [
        ["Apa arti 免税?", ["bebas pajak", "bebas ongkos", "diskon anggota"], "免税[めんぜい]"],
        ["Sistem bebas pajak sekarang: di toko wisatawan membayar…", ["harga termasuk pajak, pajaknya kembali kemudian", "harga tanpa pajak", "dua kali lipat"]],
        ["Untuk bebas pajak yang diperlukan…", ["paspor asli", "fotokopi paspor", "kartu pelajar"]],
      ],
    },
  ],
};
