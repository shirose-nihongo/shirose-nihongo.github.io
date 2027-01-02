/* KERJA · DEPATO — pramuniaga pakaian di department store (ruang r-depato), bos Nyonya Ratna. Barang & harga: RAK.depato. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, dariRak, datang, jawab, kasir, opsiRak, pergi, pilih, SALAM, salamDasar, urut } from "./kerja-alat.js?v=20270102kj";

const opsi = opsiRak(RAK.depato);
const salam = (t) => jawab(t, "", "", "Tamu datang. Sapa!", [
  [SALAM.irasshai[0] + "。", "Selamat datang"], ["何[なに]も触[さわ]らないでください。", "Jangan sentuh apa pun", "Itu mengusir tamu."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], { v: "salam" });
const tawar = (t, jawaban, arti) => [
  jawab(t, "", "", "Tamu sedang melihat-lihat. Tanyakan dulu sebelum membantu.", [["何[なに]かお探[さが]しですか。", "Ada yang dicari?"], ["これを買[か]いなさい。", "Beli ini", "Memaksa."], ["早[はや]く決[き]めてください。", "Cepat putuskan", "Jangan mendesak."]]),
  bicara(t, jawaban, arti),
];
const pamit = (t) => jawab(t, "どうも。", "Makasih.", "Tamu pergi. Ucapkan apa?", [[SALAM.arigatou[0] + "。", "Terima kasih"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu waktu datang."], ["はじめまして。", "Salam kenal", "Itu waktu pertama bertemu."]], { v: "salam" });
const lipat = (judul, ikon) => urut(judul, [[ikon, "服[ふく]を広[ひろ]げる", "bentangkan bajunya", "taruh", "lipat", ikon], ["📏", "しわを伸[の]ばす", "ratakan kusutnya", "lap", "lipat"], ["👔", "たたむ", "lipat", "lipat", "lipat"]]);
const gantung = (ikon) => urut("Gantung dan rapikan.", [["🪝", "ハンガーに掛[か]ける", "pasang di gantungan", "taruh", "gantung", ikon], ["🔘", "ボタンを留[と]める", "kancingkan", "lap", "gantung"], ["↔️", "サイズの順[じゅん]に並[なら]べる", "susun menurut ukuran", "taruh", "gantung"]]);
const pas = (t) => [
  jawab(t, "", "", "Tawarkan mencoba.", [["ご試着[しちゃく]なさいますか。", "Mau dicoba?"], ["お食事[しょくじ]なさいますか。", "Mau makan?", "試着 = mencoba pakaian."], ["ご予約[よやく]なさいますか。", "Mau reservasi?", "Bukan itu."]]),
  bicara(t, "はい、試着室[しちゃくしつ]はどこですか。", "Ya, kamar pas di mana?"),
  aksi("tamu", "🚪", "Antar ke kamar pas", { ke: "pas", orang: t }),
  jawab(t, "", "", "Di depan kamar pas, ingatkan apa?", [["靴[くつ]を脱[ぬ]いでお入[はい]りください。", "Lepas sepatu sebelum masuk"], ["靴[くつ]を履[は]いてお入[はい]りください。", "Masuk pakai sepatu", "Di kamar pas sepatu dilepas."], ["走[はし]ってお入[はい]りください。", "Masuk sambil lari", "Tidak masuk akal."]]),
];
const kado = () => urut("Bungkus kado.", [["📦", "箱[はこ]に入[い]れる", "masukkan ke kotak", "taruh", "bungkus", "📦"], ["✂️", "値札[ねふだ]を取[と]る", "lepas label harga", "lap", "bungkus"], ["🎁", "包装紙[ほうそうし]で包[つつ]む", "bungkus kertas kado", "bungkus", "bungkus", "🎁"], ["🎀", "リボンをかける", "pasang pita", "lap", "bungkus"]]);

const aturan = [
  ["手伝[てつだ]う前[まえ]に、お客様[きゃくさま]に聞[き]きます。", "Tanya dulu sebelum membantu tamu."],
  ["試着室[しちゃくしつ]では靴[くつ]を脱[ぬ]ぎます。", "Di kamar pas, sepatu dilepas."],
  ["プレゼントは値札[ねふだ]を取[と]ってから包[つつ]みます。", "Hadiah: lepas label harga sebelum dibungkus."],
  ["商品[しょうひん]は両手[りょうて]で渡[わた]します。", "Serahkan barang dengan dua tangan."],
];

export default {
  id: "depato", ikon: "👔", nama: "Butik Department Store", jp: "百貨店[ひゃっかてん]", scene: "depato", bos: "penjahit",
  sapa: ["身[み]だしなみは大切[たいせつ]ですよ。", "Penampilan itu penting. Aku Ratna, kepala lantai pakaian."],
  tema: { dinding: "#f8ecd8", lantai: "#f2ddb8" },
  seragam: { pakaian: "kemeja_navy" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["pas", "🚪", "Kamar pas", 40, 14, { j: "rak" }],
    ["gantung", "👔", "Gantungan", 70, 16, { j: "rak" }],
    ["lipat", "👕", "Meja lipat", 30, 46, { j: "konter" }],
    ["bungkus", "🎁", "Meja bungkus", 66, 44, { j: "konter" }],
    ["loker", "🧥", "Ganti baju", 90, 40, { j: "rak" }],
    ["kasir", "🧾", "Kasir", 46, 70, { j: "kasir", aku: [0, -13], tamu: [0, 14] }],
    ["antre1", "🚶", "Antrean", 76, 78, { j: "lantai", tamu: [0, 6] }],
    ["antre2", "🚶", "Antrean", 18, 84, { j: "lantai", tamu: [0, 6] }],
  ],
  ruang: {
    nama: "depato", lorong: 2.8, mulai: [-1, 3.6], bos: [1.4, 3.4],
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      kasir: { at: [-8.8, 5.2], aku: [-8.8, 3.3], tamu: [-8.8, 7.3], hadap: Math.PI, dongak: .95 },
      lipat: { at: [-2.6, 1.6], aku: [-2.6, -.3], tamu: [-.4, 1], dongak: .95 },
      gantung: { at: [7.2, .2], aku: [7.2, 2.2], tamu: [9.4, 2.2], dongak: .95 },
      pas: { at: [4.4, -5], aku: [6, -3], tamu: [4.4, -4.2], tirai: true },
      bungkus: { at: [8.4, -3.7], aku: [8.4, -1.9], tamu: [11, -1.9], dongak: .95 },
      loker: { at: [-13.6, 2.4], aku: [-12.4, 2.6] },
      antre1: { at: [-5, 8], tamu: [-5, 8], hadap: -Math.PI / 2 }, antre2: { at: [-2.6, 8.4], tamu: [-2.6, 8.4], hadap: -Math.PI / 2 },
    },
  },
  hari: [
    {
      judul: "Lipat dan gantung", gaji: 3000,
      briefing: [["売[う]り場[ば]を整[ととの]えてくださいね。", "Tolong rapikan area penjualan."], ["服[ふく]は丁寧[ていねい]に扱[あつか]いましょう。", "Perlakukan pakaian dengan rapi."]],
      kosakata: [["服[ふく]", "pakaian"], ["たたむ", "melipat"], ["掛[か]ける", "menggantung"], ["色[いろ]", "warna"], ["売[う]り場[ば]", "area penjualan"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "制服[せいふく]に着替[きが]えてください。", id: "Ganti seragam dulu, ya.", label: "Ganti seragam" },
        lipat("Lipat kemeja.", "👔"), lipat("Lipat syal.", "🧣"),
        gantung("👔"),
        pilih("Nyonya Ratna: 「青[あお]いシャツを前[まえ]に」. Warna mana yang dimajukan?", [["🔵", "青[あお]", "biru"], ["🔴", "赤[あか]", "merah"], ["🟢", "緑[みどり]", "hijau"]], [0], { v: "taruh", di: "gantung" }),
        datang("t1", "kaito", "gantung"), salam("t1"),
        ...tawar("t1", "見[み]ているだけです。", "Cuma lihat-lihat."),
        jawab("t1", "", "", "Tamu hanya melihat. Jawab apa?", [["ごゆっくりご覧[らん]ください。", "Silakan lihat-lihat dengan santai"], ["では、帰[かえ]ってください。", "Kalau begitu pulang", "Kasar."], ["必[かなら]ず買[か]ってください。", "Harus beli", "Memaksa."]], { v: "salam" }),
        pamit("t1"), pergi("t1"),
        lipat("Lipat lagi baju yang habis dilihat.", "👔"),
      ],
      kuis: [
        ["Apa arti たたむ?", ["melipat", "menggantung", "menjahit"], "たたむ"],
        ["Apa arti 色?", ["warna", "ukuran", "harga"], "色[いろ]"],
        ["Sebelum membantu tamu…", ["tanya dulu", "langsung ambil tasnya", "diam saja sampai ia pergi"]],
      ],
    },
    {
      judul: "Ukuran dan warna", gaji: 3500,
      briefing: [["今日[きょう]はお客様[きゃくさま]の服[ふく]選[えら]びを手伝[てつだ]ってください。", "Hari ini bantu tamu memilih pakaian."], ["サイズと色[いろ]をよく聞[き]いて。", "Dengarkan baik-baik ukuran dan warnanya."]],
      kosakata: [["試着[しちゃく]", "mencoba pakaian"], ["試着室[しちゃくしつ]", "kamar pas"], ["サイズ", "ukuran"], ["大[おお]きい", "besar"], ["小[ちい]さい", "kecil"], ["似合[にあ]う", "cocok (dipakai)"]],
      aturan,
      langkah: [
        datang("t1", "yuna", "gantung"), salam("t1"),
        ...tawar("t1", "青[あお]いシャツのＭサイズはありますか。", "Ada kemeja biru ukuran M?"),
        pilih("Ambil yang diminta.", [["👔", "青[あお]・Ｍ", "biru, M"], ["👔", "青[あお]・Ｌ", "biru, L"], ["👚", "赤[あか]・Ｍ", "merah, M"]], [0], { v: "ambil", dari: "gantung", ke: "gantung" }),
        ...pas("t1"),
        bicara("t1", "ちょっと大[おお]きいです。", "Agak kebesaran."),
        jawab("t1", "", "", "Tawarkan ukuran lain.", [["小[ちい]さいサイズをお持[も]ちします。", "Saya ambilkan yang lebih kecil"], ["大[おお]きいサイズをお持[も]ちします。", "Saya ambilkan yang lebih besar", "Sudah kebesaran."], ["我慢[がまん]してください。", "Tahan saja", "Kasar."]], { v: "salam" }),
        pilih("Ukuran berapa yang diambil?", [["👔", "Ｓ", "lebih kecil"], ["👔", "Ｌ", "lebih besar"]], [0], { v: "ambil", dari: "gantung", ke: "pas" }),
        aksi("antar", "👔", "Berikan ke tamu", { dari: "gantung", orang: "t1", ke: "pas" }),
        bicara("t1", "ぴったりです。これにします。", "Pas sekali. Aku ambil ini."),
        { t: "jalan", orang: "t1", ke: "kasir" },
        kasir("t1", dariRak(RAK.depato, 4), { bayar: 3000 }),
        pamit("t1"), pergi("t1"),
        datang("t2", "joon", "lipat"), salam("t2"),
        ...tawar("t2", "母[はは]へのプレゼントを探[さが]しています。寒[さむ]いところに住[す]んでいます。", "Cari hadiah untuk ibu. Beliau tinggal di tempat dingin."),
        pilih("Mana yang cocok untuk tempat dingin? (dua)", opsi.slice(0, 2).concat(opsi.slice(6)), [0, 1], { v: "ambil", dari: "lipat", ke: "lipat" }),
        aksi("antar", "🧣", "Tunjukkan pilihannya", { dari: "lipat", orang: "t2", ke: "lipat" }),
        bicara("t2", "いいですね。また来[き]ます。", "Bagus. Nanti aku datang lagi."),
        pamit("t2"), pergi("t2"),
      ],
      kuis: [
        ["Apa arti 試着室?", ["kamar pas", "ruang staf", "toilet"], "試着室[しちゃくしつ]"],
        ["Di kamar pas, sepatu…", ["dilepas", "dipakai", "dibawa tamu di tangan"]],
        ["Apa arti 似合う?", ["cocok dipakai", "kebesaran", "mahal"], "似合[にあ]う"],
      ],
    },
    {
      judul: "Kado dan kasir", gaji: 5000,
      briefing: [["週末[しゅうまつ]は贈[おく]り物[もの]のお客様[きゃくさま]が多[おお]いですよ。", "Akhir pekan banyak yang beli hadiah."], ["値札[ねふだ]を忘[わす]れずに取[と]ってね。", "Jangan lupa lepas label harganya."]],
      kosakata: [["包装[ほうそう]", "pembungkusan"], ["贈[おく]り物[もの]", "hadiah"], ["値札[ねふだ]", "label harga"], ["合計[ごうけい]", "jumlah total"], ["かしこまりました", "baik, dimengerti"]],
      aturan,
      langkah: [
        datang("t1", "bunga", "kasir"), datang("t2", "minho", "antre1"), salam("t1"),
        bicara("t1", "このマフラーと手袋[てぶくろ]をください。プレゼント用[よう]です。", "Syal dan sarung tangan ini. Untuk hadiah."),
        kasir("t1", dariRak(RAK.depato, 0, 1), { bayar: 5000 }),
        jawab("t1", "包[つつ]んでもらえますか。", "Bisa dibungkus?", "Jawab.", [["かしこまりました。", "Baik"], ["できません。", "Tidak bisa", "Toko melayani pembungkusan."], ["自分[じぶん]でどうぞ。", "Silakan sendiri", "Kurang sopan."]], { v: "salam" }),
        kado(),
        aksi("antar", "🎁", "Serahkan kadonya", { dari: "bungkus", orang: "t1", ke: "kasir" }),
        pamit("t1"), pergi("t1"),
        { t: "jalan", orang: "t2", ke: "kasir" }, salam("t2"),
        bicara("t2", "この香水[こうすい]をください。", "Parfum ini, ya."),
        kasir("t2", dariRak(RAK.depato, 6), { bayar: 5000 }),
        jawab("t2", "", "", "Tanyakan perlu dibungkus atau tidak.", [["ご自宅用[じたくよう]ですか、贈[おく]り物[もの]ですか。", "Untuk dipakai sendiri atau hadiah?"], ["お家[うち]はどこですか。", "Rumahnya di mana?", "Yang ditanyakan keperluannya."], ["いくつですか。", "Umur berapa?", "Tidak perlu."]]),
        bicara("t2", "贈[おく]り物[もの]です。", "Hadiah."),
        kado(),
        aksi("antar", "🎁", "Serahkan kadonya", { dari: "bungkus", orang: "t2", ke: "kasir" }),
        pamit("t2"), pergi("t2"),
        datang("t3", "sakura", "kasir"), salam("t3"),
        kasir("t3", dariRak(RAK.depato, 7, 3), { bayar: 2000 }),
        aksi("bungkus", "🛍️", "Masukkan ke kantong", { di: "kasir", hasil: "🛍️" }),
        aksi("antar", "🛍️", "Serahkan kantongnya", { dari: "kasir", orang: "t3", ke: "kasir" }),
        pamit("t3"), pergi("t3"),
      ],
      kuis: [
        ["Apa arti 包装?", ["pembungkusan", "pembayaran", "pengiriman"], "包装[ほうそう]"],
        ["Apa arti 値札?", ["label harga", "kartu nama", "struk"], "値札[ねふだ]"],
        ["Apa arti 贈り物?", ["hadiah", "barang retur", "barang diskon"], "贈[おく]り物[もの]"],
      ],
    },
  ],
};
