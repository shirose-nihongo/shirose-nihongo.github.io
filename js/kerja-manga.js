/* KERJA · MANGA — penjaga toko manga (ruang r-manga), bos Mbah Karso. Judul & harga: RAK.manga. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, dariRak, datang, jawab, kasir, opsiRak, pergi, pilih, SALAM, salamDasar, urut } from "./kerja-alat.js?v=20270102kj";

const opsi = opsiRak(RAK.manga);
const salam = (t) => jawab(t, "", "", "Pembeli masuk. Sapa!", [
  [SALAM.irasshai[0] + "。", "Selamat datang"], ["お静[しず]かに！", "Diam!", "Itu teguran, bukan sapaan."], ["さようなら。", "Selamat tinggal", "Pembeli baru datang."]], { v: "salam" });
const pamit = (t) => jawab(t, "どうも。", "Makasih.", "Pembeli pergi. Ucapkan apa?", [[SALAM.arigatou[0] + "。", "Terima kasih"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu waktu datang."], ["いただきます。", "Selamat makan", "Bukan soal makanan."]], { v: "salam" });
const cari = (t, jp, id, i, rak) => [
  bicara(t, jp, id),
  jawab(t, "", "", "Minta waktu untuk mencarikan.", [[SALAM.shosho[0] + "。", "Mohon tunggu sebentar"], ["自分[じぶん]で探[さが]してください。", "Cari sendiri", "Kurang sopan."], ["知[し]りません。", "Tidak tahu", "Cari dulu."]], { v: "salam" }),
  pilih("Buku mana yang dimaksud?", opsi, [i], { v: "ambil", dari: rak, ke: "kasir" }),
  aksi("antar", "📕", "Bawakan bukunya", { dari: rak, orang: t, ke: "kasir" }),
];
const sampul = (t, mau) => [
  jawab(t, "", "", "Tawarkan sampul buku.", [["カバーをおかけしますか。", "Mau dipasangi sampul?"], ["本[ほん]を読[よ]みますか。", "Mau baca buku?", "Yang ditawarkan sampul."], ["カバンはどこですか。", "Tasnya di mana?", "カバー bukan かばん."]]),
  bicara(t, mau ? "はい、お願[ねが]いします。" : "いいえ、そのままで大丈夫[だいじょうぶ]です。", mau ? "Ya, tolong." : "Tidak usah, begitu saja."),
];
const pasang = () => urut("Pasang sampul kertas.", [["📏", "紙[かみ]の大[おお]きさを合[あ]わせる", "pas-kan ukuran kertas", "lap", "bungkus"], ["📄", "上下[じょうげ]を折[お]る", "lipat atas-bawah", "lipat", "bungkus"], ["📕", "表紙[ひょうし]を差[さ]し込[こ]む", "selipkan sampul bukunya", "bungkus", "bungkus", "📕"]]);

const aturan = [
  ["「カバーをおかけしますか」と聞[き]きます。", "Tanyakan: mau dipasangi sampul?"],
  ["物語[ものがたり]の結末[けつまつ]は話[はな]しません。", "Jangan membocorkan akhir cerita."],
  ["漫画[まんが]は巻[かん]の順番[じゅんばん]に並[なら]べます。", "Manga disusun menurut urutan jilid."],
  ["本[ほん]は両手[りょうて]で丁寧[ていねい]に渡[わた]します。", "Serahkan buku dengan dua tangan."],
];
const jilid = (rak) => urut("Susun dari jilid 1.", [["📕", "一巻[いっかん]", "jilid 1", "taruh", rak, "📕"], ["📗", "二巻[にかん]", "jilid 2", "taruh", rak, "📗"], ["📘", "三巻[さんかん]", "jilid 3", "taruh", rak, "📘"], ["📙", "四巻[よんかん]", "jilid 4", "taruh", rak, "📙"]]);

export default {
  id: "manga", ikon: "📚", nama: "Toko Manga", jp: "漫画[まんが]の本屋[ほんや]", scene: "manga", bos: "lapakbuku",
  sapa: ["本[ほん]は好[す]きかい。ゆっくりやろう。", "Suka buku? Aku Karso. Santai saja, tapi teliti."],
  tema: { dinding: "#dbe6f6", lantai: "#c9975e" },
  seragam: { pakaian: "kemeja_navy" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["gudang", "📦", "Gudang", 36, 14, { j: "rak" }],
    ["rak1", "📚", "Rak shōnen", 60, 14, { j: "rak" }],
    ["rak2", "📚", "Rak shōjo", 84, 16, { j: "rak" }],
    ["rak3", "📚", "Rak umum", 20, 46, { j: "rak" }],
    ["bungkus", "📄", "Sampul", 58, 44, { j: "konter" }],
    ["loker", "👕", "Ganti baju", 90, 42, { j: "rak" }],
    ["kasir", "🧾", "Kasir", 48, 68, { j: "kasir", aku: [0, -13], tamu: [0, 14] }],
    ["antre1", "🚶", "Antrean", 76, 78, { j: "lantai", tamu: [0, 6] }],
    ["antre2", "🚶", "Antrean", 20, 82, { j: "lantai", tamu: [0, 6] }],
  ],
  ruang: {
    nama: "manga", lorong: .5, mulai: [1.6, 2], bos: [3.6, .6], konter: { celah: 12.7, z: -1, x: [4.3, 12.4] },
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      kasir: { at: [6.4, -.7], aku: [6.4, -3], tamu: [6.4, 1.3], hadap: Math.PI, dongak: .95 },
      bungkus: { at: [9.8, -.7], aku: [9.8, -3], dongak: .95 },
      rak1: { at: [-1.6, -1.6], aku: [1, -1.2], tamu: [1.2, 0], dongak: .95 },
      rak2: { at: [-1.6, 2.3], aku: [1, 2.6], tamu: [1.4, 4], dongak: .95 },
      rak3: { at: [-1.6, 6.2], aku: [1, 6.4], tamu: [1.4, 7.8], dongak: .95 },
      gudang: { at: [-3, -6.5], aku: [-1, -4.8] },
      loker: { at: [-12.6, -4], aku: [-11.4, -3.8] },
      antre1: { at: [4, 2], tamu: [4, 2], hadap: Math.PI }, antre2: { at: [3.4, 4.6], tamu: [3.4, 4.6], hadap: Math.PI },
    },
  },
  hari: [
    {
      judul: "Susun rak", gaji: 3000,
      briefing: [["今日[きょう]は本棚[ほんだな]を整[ととの]えておくれ。", "Hari ini tolong rapikan rak."], ["新刊[しんかん]が届[とど]いたよ。", "Terbitan baru sudah datang."]],
      kosakata: [["棚[たな]", "rak"], ["新刊[しんかん]", "terbitan baru"], ["巻[かん]", "jilid"], ["漫画[まんが]", "komik"], ["並[なら]べる", "menyusun"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "この服[ふく]に着替[きが]えておくれ。", id: "Ganti dulu bajunya.", label: "Ganti seragam" },
        urut("Buka kiriman buku baru.", [["📦", "箱[はこ]を開[あ]ける", "buka kardus", "ambil", "gudang", "📦"], ["📋", "数[かず]を確認[かくにん]する", "cek jumlahnya", "lap", "gudang"], ["📚", "棚[たな]へ運[はこ]ぶ", "bawa ke rak", "ambil", "gudang"]]),
        pilih("Komik petualangan masuk rak yang mana?", [["🗺️", "少年[しょうねん]漫画[まんが]", "shōnen (petualangan)"], ["💗", "少女[しょうじょ]漫画[まんが]", "shōjo (romansa)"], ["📖", "辞書[じしょ]", "kamus"]], [0], { v: "taruh", di: "rak1" }),
        jilid("rak1"),
        pilih("Komik romansa masuk rak yang mana?", [["🗺️", "少年[しょうねん]漫画[まんが]", "shōnen (petualangan)"], ["💗", "少女[しょうじょ]漫画[まんが]", "shōjo (romansa)"], ["📖", "辞書[じしょ]", "kamus"]], [1], { v: "taruh", di: "rak2" }),
        jilid("rak2"),
        datang("t1", "kaito", "antre1"), salam("t1"),
        bicara("t1", "すみません、新刊[しんかん]はどこですか。", "Permisi, terbitan baru di mana?"),
        jawab("t1", "", "", "Tunjukkan raknya.", [["こちらの棚[たな]です。", "Di rak sebelah sini"], ["本[ほん]は食[た]べ物[もの]です。", "Buku itu makanan", "Tidak masuk akal."], ["ありません。", "Tidak ada", "Ada, baru saja kamu susun."]], { v: "salam" }),
        aksi("tamu", "👉", "Antar ke rak", { ke: "rak1", orang: "t1" }),
        pamit("t1"), pergi("t1"),
        aksi("lap", "🧹", "Rapikan buku yang miring", { di: "rak3" }),
      ],
      kuis: [
        ["Apa arti 新刊?", ["terbitan baru", "buku bekas", "majalah"], "新刊[しんかん]"],
        ["Apa arti 棚?", ["rak", "kardus", "kasir"], "棚[たな]"],
        ["Manga disusun menurut…", ["urutan jilid", "warna sampul", "harga"]],
      ],
    },
    {
      judul: "Carikan buku", gaji: 3500,
      briefing: [["今日[きょう]はお客[きゃく]さんの本[ほん]を探[さが]しておくれ。", "Hari ini bantu pembeli mencari buku."], ["在庫[ざいこ]がない時[とき]は、取[と]り寄[よ]せできるよ。", "Kalau stok habis, bisa dipesankan."]],
      kosakata: [["在庫[ざいこ]", "stok"], ["作者[さくしゃ]", "pengarang"], ["探[さが]す", "mencari"], ["取[と]り寄[よ]せ", "pesan dari gudang/penerbit"], ["辞書[じしょ]", "kamus"], ["絵本[えほん]", "buku bergambar"]],
      aturan,
      langkah: [
        datang("t1", "yuna", "kasir"), salam("t1"),
        ...cari("t1", "料理[りょうり]の漫画[まんが]を探[さが]しています。", "Aku cari komik masak.", 2, "rak3"),
        jawab("t1", "この漫画[まんが]の最後[さいご]はどうなりますか。", "Akhir komik ini bagaimana?", "Jawab tanpa membocorkan.", [["ぜひ読[よ]んで確[たし]かめてください。", "Silakan baca sendiri"], ["主人公[しゅじんこう]が勝[か]ちます。", "Tokoh utamanya menang", "Itu membocorkan cerita."], ["つまらないです。", "Membosankan", "Jangan menjelekkan barang."]], { v: "salam" }),
        pamit("t1"), pergi("t1"),
        datang("t2", "joon", "kasir"), salam("t2"),
        ...cari("t2", "日本語[にほんご]の辞書[じしょ]はありますか。", "Ada kamus bahasa Jepang?", 5, "rak2"),
        pamit("t2"), pergi("t2"),
        datang("t3", "bunga", "kasir"), salam("t3"),
        bicara("t3", "この作者[さくしゃ]の新[あたら]しい本[ほん]はありますか。", "Ada buku baru dari pengarang ini?"),
        aksi("pindai", "💻", "Cek stok di komputer", { ke: "kasir", orang: "t3" }),
        jawab("t3", "", "", "Di komputer: stok 0. Jawab apa?", [["申[もう]し訳[わけ]ございません。在庫[ざいこ]がありません。お取[と]り寄[よ]せしますか。", "Maaf, stok habis. Mau dipesankan?"], ["はい、たくさんあります。", "Ada banyak", "Stoknya nol."], ["帰[かえ]ってください。", "Pulanglah", "Sangat tidak sopan."]], { v: "salam" }),
        bicara("t3", "じゃあ、お願[ねが]いします。", "Kalau begitu, tolong."),
        urut("Catat pesanannya.", [["📝", "お名前[なまえ]を聞[き]く", "tanyakan nama", "taruh", "kasir", "📝"], ["📞", "電話番号[でんわばんごう]を聞[き]く", "tanyakan nomor telepon", "lap", "kasir"], ["🧾", "控[ひか]えを渡[わた]す", "beri bukti pesanan", "bayar", "kasir"]], { orang: "t3" }),
        pamit("t3"), pergi("t3"),
      ],
      kuis: [
        ["Apa arti 在庫?", ["stok", "diskon", "struk"], "在庫[ざいこ]"],
        ["Apa arti 作者?", ["pengarang", "pembaca", "penjual"], "作者[さくしゃ]"],
        ["Pembeli tanya akhir cerita. Sebaiknya…", ["tidak membocorkan", "ceritakan semua", "pura-pura tidak dengar"]],
      ],
    },
    {
      judul: "Kasir dan sampul", gaji: 5000,
      briefing: [["今日[きょう]はレジとカバーかけだ。", "Hari ini kasir dan pasang sampul."], ["本[ほん]を丁寧[ていねい]に扱[あつか]っておくれ。", "Perlakukan bukunya dengan hati-hati."]],
      kosakata: [["カバー", "sampul"], ["袋[ふくろ]", "kantong"], ["合計[ごうけい]", "jumlah total"], ["両手[りょうて]", "dua tangan"], ["〜冊[さつ]", "satuan untuk buku"]],
      aturan,
      langkah: [
        datang("t1", "mio", "kasir"), datang("t2", "minho", "antre1"), salam("t1"),
        kasir("t1", dariRak(RAK.manga, 0, 1), { bayar: 2000 }),
        ...sampul("t1", true), pasang(),
        aksi("antar", "📕", "Serahkan dengan dua tangan", { dari: "bungkus", orang: "t1", ke: "kasir" }),
        pamit("t1"), pergi("t1"),
        { t: "jalan", orang: "t2", ke: "kasir" }, salam("t2"),
        kasir("t2", dariRak(RAK.manga, 4), { bayar: 1000 }),
        bicara("t2", "これはプレゼントです。", "Ini untuk hadiah."),
        jawab("t2", "", "", "Tawarkan bungkus kado.", [["プレゼント用[よう]にお包[つつ]みしますか。", "Mau dibungkus kado?"], ["お誕生日[たんじょうび]はいつですか。", "Ulang tahunmu kapan?", "Yang ditawarkan bungkusan."], ["自分[じぶん]で包[つつ]んでください。", "Bungkus sendiri", "Toko yang membungkuskan."]]),
        bicara("t2", "お願[ねが]いします。", "Tolong."),
        urut("Bungkus kado.", [["📄", "包[つつ]み紙[がみ]を選[えら]ぶ", "pilih kertas kado", "taruh", "bungkus", "📄"], ["📕", "本[ほん]を包[つつ]む", "bungkus bukunya", "bungkus", "bungkus", "🎁"], ["🎀", "リボンをかける", "pasang pita", "lap", "bungkus"]]),
        aksi("antar", "🎁", "Serahkan kadonya", { dari: "bungkus", orang: "t2", ke: "kasir" }),
        pamit("t2"), pergi("t2"),
        datang("t3", "sakura", "kasir"), salam("t3"),
        kasir("t3", dariRak(RAK.manga, 3, 2, 1), { bayar: 2000 }),
        ...sampul("t3", false),
        aksi("bungkus", "🛍️", "Masukkan ke kantong", { di: "kasir", hasil: "🛍️" }),
        aksi("antar", "🛍️", "Serahkan kantongnya", { dari: "kasir", orang: "t3", ke: "kasir" }),
        pamit("t3"), pergi("t3"),
      ],
      kuis: [
        ["Apa arti カバー di toko buku?", ["sampul", "tas", "struk"]],
        ["Apa arti 冊?", ["satuan untuk buku", "satuan untuk orang", "satuan untuk rumah"], "〜冊[さつ]"],
        ["Menyerahkan buku sebaiknya…", ["dengan dua tangan", "dilempar pelan", "ditaruh di lantai"]],
      ],
    },
  ],
};
