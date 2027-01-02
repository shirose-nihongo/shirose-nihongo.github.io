/* KERJA · KAFE — barista di Cerita & Berita (ruang r-kafe), bos Mas Galih. Menu & harga: RAK.kafe; ukuran M lebih mahal ¥60. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, CUCI, dariRak, datang, jawab, kasir, opsiRak, pergi, pilih, SALAM, salamDasar, ukur, urut } from "./kerja-alat.js?v=20270102kj";

const MENU = RAK.kafe, opsi = opsiRak(MENU), M = 60;
const cuci = () => aksi("cuci", "🧼", "Cuci tangan", { di: "cuci", jp: CUCI[0], id: CUCI[1] });
const salam = (t) => jawab(t, "", "", "Ada tamu datang ke kasir. Sapa!", [
  [SALAM.irasshai[0] + "。", "Selamat datang"], ["お疲[つか]れ様[さま]でした。", "Terima kasih atas kerjanya", "Itu untuk rekan kerja."], ["行[い]ってきます。", "Aku berangkat", "Itu ucapan orang yang pergi."]], { v: "salam" });
const tempat = (t, bawa) => [
  jawab(t, "", "", "Tanya dulu: makan di sini atau dibawa pulang?", [["店内[てんない]でお召[め]し上[あ]がりですか。", "Dinikmati di sini?"], ["何[なに]をしていますか。", "Sedang apa?", "Bukan pertanyaan untuk pesanan."], ["お名前[なまえ]は何[なん]ですか。", "Siapa namanya?", "Nama tidak dibutuhkan di sini."]]),
  bicara(t, bawa ? "持[も]ち帰[かえ]りでお願[ねが]いします。" : "店内[てんない]で。", bawa ? "Dibawa pulang." : "Di sini."),
];
const pesan = (t, jp, idx) => [bicara(t, jp, "Tamu memesan."), pilih("Yang mana yang dipesan?", opsi, idx, { v: "taruh", di: "kasir" })];
const ulang = (t, benar, arti, salah1, salah2) => jawab(t, "", "", "Ulangi pesanannya.", [[benar, arti], [salah1, "Pesanan lain", "Bukan itu yang dipesan."], [salah2, "Pesanan lain", "Bukan itu yang dipesan."]]);
const tutupPesanan = (t) => jawab(t, "はい。", "Ya.", "Minta tamu menunggu.", [[SALAM.shosho[0] + "。", "Mohon tunggu sebentar"], ["早[はや]くしてください。", "Cepatlah", "Itu menyuruh tamu."], ["無理[むり]です。", "Tidak bisa", "Jangan menolak tanpa alasan."]], { v: "salam" });
const serah = (t) => jawab(t, "", "", "Minumannya sudah jadi. Ucapkan apa?", [[SALAM.omatase[0] + "。", "Maaf menunggu"], ["いただきます。", "Selamat makan", "Itu diucapkan orang yang akan makan."], ["ごちそうさまでした。", "Terima kasih hidangannya", "Itu diucapkan sesudah makan."]]);
const pamit = (t) => jawab(t, "どうも。", "Makasih.", "Tamu pergi. Ucapkan apa?", [[SALAM.arigatou[0] + "。", "Terima kasih"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu waktu tamu datang."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], { v: "salam" });

const aturan = [
  ["「店内[てんない]でお召[め]し上[あ]がりですか」と聞[き]きます。", "Tanyakan dulu: makan di sini atau dibawa pulang."],
  ["蒸気[じょうき]ノズルは使[つか]ったら拭[ふ]きます。", "Tongkat uap dilap setiap selesai dipakai."],
  ["熱[あつ]いカップは持[も]ち手[て]を持[も]ちます。", "Cangkir panas dipegang di gagangnya."],
  ["仕事[しごと]の前[まえ]に手[て]を洗[あら]います。", "Cuci tangan sebelum bekerja."],
  ["注文[ちゅうもん]は繰[く]り返[かえ]して確認[かくにん]します。", "Ulangi pesanan untuk memastikan."],
];

export default {
  id: "kafe", ikon: "☕", nama: "Barista Cerita & Berita", jp: "喫茶店[きっさてん]", scene: "kafe", bos: "barista",
  sapa: ["ようこそ。コーヒーは好[す]きですか。", "Selamat datang. Suka kopi? Aku Galih, barista di sini."],
  tema: { dinding: "#e9d6bd", lantai: "#b98a5e" },
  seragam: { pakaian: "kemeja_navy" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["giling", "🫘", "Giling", 34, 14, { j: "mesin" }],
    ["mesin", "☕", "Espresso", 56, 14, { j: "mesin" }],
    ["cuci", "🚰", "Wastafel", 82, 14, { j: "kompor" }],
    ["bar", "🛍️", "Ambil pesanan", 20, 44, { j: "konter" }],
    ["kasir", "🧾", "Kasir", 58, 44, { j: "kasir", aku: [0, -13], tamu: [0, 14] }],
    ["loker", "👕", "Ganti baju", 90, 40, { j: "rak" }],
    ["antre1", "🚶", "Antrean", 76, 58, { j: "lantai", tamu: [0, 6] }],
    ["antre2", "🚶", "Antrean", 90, 68, { j: "lantai", tamu: [0, 6] }],
    ["meja1", "🪑", "Meja 1", 14, 76, { j: "meja", tamu: [0, -10] }],
    ["meja2", "🪑", "Meja 2", 42, 82, { j: "meja", tamu: [0, -10] }],
    ["meja3", "🪑", "Meja 3", 70, 88, { j: "meja", tamu: [0, -10] }],
  ],
  ruang: {
    nama: "kafe", lorong: 1.4, mulai: [-1.4, 1.6], bos: [.6, -1.2], konter: { celah: 1.3, z: -2.6, x: [2, 13.3] },
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      bar: { at: [3.1, -2.15], aku: [3.1, -4.8], tamu: [3.1, -.4], hadap: Math.PI, dongak: .95 },
      giling: { at: [5.5, -2.15], aku: [5.5, -4.8], dongak: .95 },
      kasir: { at: [7.5, -2.15], aku: [7.5, -4.8], tamu: [7.5, -.4], hadap: Math.PI, dongak: .95 },
      mesin: { at: [9.6, -2.15], aku: [9.6, -4.8], dongak: .95 },
      cuci: { at: [11.7, -2.15], aku: [11.7, -4.8], dongak: .95 },
      loker: { at: [-11.6, -5.2], aku: [-10.2, -4.2] },
      antre1: { at: [9.6, .9], tamu: [9.6, .9], hadap: Math.PI }, antre2: { at: [11.3, 2], tamu: [11.3, 2], hadap: Math.PI },
      meja1: { at: [-7.85, 3.99], aku: [-7.55, 2.3], tamu: [-9.84, 3.99], duduk: true, hadap: 1.05 },
      meja2: { at: [2.95, 5.66], aku: [3.25, 3.9], tamu: [1, 5.66], duduk: true, hadap: 1.05 },
      meja3: { at: [8.37, 5.05], aku: [8.65, 3.3], tamu: [6.38, 5.05], duduk: true, hadap: 1.05 },
    },
  },
  hari: [
    {
      judul: "Terima pesanan", gaji: 3000,
      briefing: [["今日[きょう]からレジをお願[ねが]いします。", "Mulai hari ini pegang kasir, ya."], ["注文[ちゅうもん]をよく聞[き]いてください。", "Dengarkan pesanannya baik-baik: ukuran, panas atau dingin, di sini atau dibawa."]],
      kosakata: [["店内[てんない]", "di dalam toko"], ["持[も]ち帰[かえ]り", "dibawa pulang"], ["温[あたた]かい", "hangat"], ["冷[つめ]たい", "dingin"], ["注文[ちゅうもん]", "pesanan"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "エプロンと制服[せいふく]に着替[きが]えてください。", id: "Ganti dulu dengan seragam, ya.", label: "Ganti seragam" },
        cuci(),
        datang("t1", "kaito", "kasir"),
        salam("t1"), ...tempat("t1", false),
        ...pesan("t1", "カフェラテをください。", [1]),
        jawab("t1", "", "", "Tanyakan ukurannya.", [["サイズはＳとＭがございます。", "Ada ukuran S dan M"], ["お一人[ひとり]ですか。", "Sendirian?", "Yang ditanyakan ukuran."], ["お支払[しはら]いは？", "Bayarnya?", "Nanti, sesudah pesanan lengkap."]]),
        bicara("t1", "Ｍでお願[ねが]いします。", "Ukuran M."),
        pilih("Ambil gelas ukuran yang diminta.", [["🥛", "Ｓ", "ukuran S"], ["🥛", "Ｍ", "ukuran M"]], [1], { v: "ambil", dari: "bar", ke: "mesin" }),
        jawab("t1", "", "", "Panas atau dingin?", [["温[あたた]かいのと冷[つめ]たいの、どちらになさいますか。", "Mau yang hangat atau dingin?"], ["暑[あつ]いですね。", "Panas ya, cuacanya", "暑い itu cuaca, bukan minuman."], ["熱[ねつ]がありますか。", "Apakah demam?", "熱 = demam."]]),
        bicara("t1", "温[あたた]かいのをお願[ねが]いします。", "Yang hangat."),
        ulang("t1", "温[あたた]かいカフェラテのＭですね。", "Kopi susu hangat ukuran M, ya", "冷[つめ]たいカフェラテのＭですね。", "温[あたた]かいカフェラテのＳですね。"),
        kasir("t1", [["🥛", "カフェラテ（Ｍ）", MENU.isi[1][2] + M]], { bayar: 1000 }),
        tutupPesanan("t1"),
        { t: "jalan", orang: "t1", ke: "meja2" },
        urut("Siapkan kopi susunya.", [["☕", "コーヒーを淹[い]れる", "seduh kopi", "tuang", "mesin", "☕"], ["🍶", "牛乳[ぎゅうにゅう]を注[そそ]ぐ", "tuang susu", "tuang", "mesin", "🥛"]]),
        aksi("antar", "🥛", "Antar ke meja 2", { dari: "mesin", ke: "meja2", orang: "t1" }),
        serah("t1"),
        datang("t2", "yuna", "kasir"),
        salam("t2"), ...tempat("t2", true),
        ...pesan("t2", "紅茶[こうちゃ]とチーズケーキをお願[ねが]いします。", [4, 5]),
        ulang("t2", "紅茶[こうちゃ]とチーズケーキですね。", "Teh hitam dan kue keju, ya", "抹茶[まっちゃ]ラテとプリンですね。", "紅茶[こうちゃ]とホットケーキですね。"),
        kasir("t2", dariRak(MENU, 4, 5), { bayar: 1000 }),
        aksi("bungkus", "🛍️", "Bungkus untuk dibawa pulang", { di: "bar", hasil: "🛍️" }),
        aksi("antar", "🛍️", "Serahkan kantongnya", { dari: "bar", orang: "t2", ke: "bar" }),
        pamit("t2"), pergi("t2"),
      ],
      kuis: [
        ["Apa arti 持ち帰り?", ["dibawa pulang", "di dalam toko", "pesanan"], "持[も]ち帰[かえ]り"],
        ["Pertanyaan pertama untuk tamu yang memesan?", ["店内[てんない]でお召[め]し上[あ]がりですか。", "お名前[なまえ]は何[なん]ですか。", "どこから来[き]ましたか。"]],
        ["Apa arti 冷たい?", ["dingin", "hangat", "manis"], "冷[つめ]たい"],
      ],
    },
    {
      judul: "Seduh sesuai resep", gaji: 3500,
      briefing: [["今日[きょう]はコーヒーを淹[い]れてみましょう。", "Hari ini kita coba menyeduh."], ["順番[じゅんばん]が大切[たいせつ]です。", "Urutannya penting: giling, seduh, panaskan susu, tuang."]],
      kosakata: [["豆[まめ]", "biji (kopi)"], ["牛乳[ぎゅうにゅう]", "susu"], ["氷[こおり]", "es batu"], ["砂糖[さとう]", "gula"], ["挽[ひ]く", "menggiling"], ["淹[い]れる", "menyeduh"], ["拭[ふ]く", "mengelap"]],
      aturan,
      langkah: [
        cuci(),
        datang("t1", "mio", "kasir"),
        salam("t1"),
        bicara("t1", "温[あたた]かいカフェラテと、アイス抹茶[まっちゃ]ラテをください。店内[てんない]です。", "Satu kopi susu hangat dan satu es matcha, di sini."),
        pilih("Yang mana yang dipesan?", opsi, [1, 2], { v: "taruh", di: "kasir" }),
        kasir("t1", dariRak(MENU, 1, 2), { bayar: 2000 }),
        { t: "jalan", orang: "t1", ke: "meja3" },
        urut("Buat espresso.", [["🫘", "豆[まめ]を挽[ひ]く", "giling biji kopi", "masak", "giling", "🫘"], ["⚙️", "粉[こな]を詰[つ]める", "padatkan bubuk", "taruh", "mesin"], ["☕", "エスプレッソを淹[い]れる", "seduh espresso", "tuang", "mesin", "☕"]]),
        urut("Panaskan susu.", [["🍶", "牛乳[ぎゅうにゅう]を入[い]れる", "isi susu ke teko", "tuang", "mesin", "🍶"], ["🍶", "蒸気[じょうき]で温[あたた]める", "panaskan dengan uap", "masak", "mesin", "🍶"], ["🧻", "ノズルを拭[ふ]く", "lap tongkat uap", "lap", "mesin"]]),
        ukur("注[そそ]ぐ", { jp: "ゆっくり注[そそ]ぎます。", id: "Tuang pelan-pelan, berhenti pas penuh.", siapa: "bos", ikon: "🥛", v: "tuang", ke: "mesin", hasil: "🥛" }),
        urut("Buat es matcha latte.", [["🧊", "氷[こおり]を入[い]れる", "masukkan es", "taruh", "bar"], ["🍶", "牛乳[ぎゅうにゅう]を注[そそ]ぐ", "tuang susu", "tuang", "bar"], ["🍵", "抹茶[まっちゃ]を注[そそ]ぐ", "tuang matcha", "tuang", "bar", "🍵"]]),
        jawab("t1", "すみません、砂糖[さとう]はありますか。", "Maaf, ada gula?", "Jawab dengan sopan.", [["はい、こちらにございます。", "Ada, di sini"], ["砂糖[さとう]は食[た]べます。", "Gula dimakan", "Tidak menjawab pertanyaan."], ["知[し]りません。", "Tidak tahu", "Tidak sopan."]], { v: "taruh", ke: "meja3", ikon: "🥄" }),
        aksi("antar", "🥛", "Antar kopi susu", { dari: "mesin", ke: "meja3", orang: "t1" }),
        aksi("antar", "🍵", "Antar es matcha", { dari: "bar", ke: "meja3", orang: "t1" }),
        serah("t1"),
      ],
      kuis: [
        ["Apa arti 豆?", ["biji (kopi)", "susu", "gula"], "豆[まめ]"],
        ["Sesudah memanaskan susu dengan uap…", ["lap tongkat uapnya", "biarkan saja", "cuci gelas tamu"]],
        ["Apa arti 氷?", ["es batu", "air panas", "sirup"], "氷[こおり]"],
      ],
    },
    {
      judul: "Jam sibuk", gaji: 5000,
      briefing: [["お昼[ひる]は混[こ]みますよ。", "Jam makan siang ramai, lho."], ["一人[ひとり]ずつ、丁寧[ていねい]に。", "Satu per satu, tetap sopan. Ada antrean: dibawa pulang dan makan di sini."]],
      kosakata: [["行列[ぎょうれつ]", "antrean"], ["会計[かいけい]", "pembayaran"], ["お釣[つ]り", "kembalian"], ["次[つぎ]", "berikutnya"], ["熱[あつ]い", "panas (benda)"], ...salamDasar().slice(2, 5)],
      aturan,
      langkah: [
        cuci(),
        { t: "waktu", detik: 240, jp: "混[こ]んでいます。急[いそ]いで、でも丁寧[ていねい]に。", id: "Lagi ramai. Cepat, tapi tetap teliti." },
        datang("t1", "joon", "kasir"), datang("t2", "bunga", "antre1"), datang("t3", "minho", "antre2"),
        salam("t1"), ...tempat("t1", true), ...pesan("t1", "ブレンドコーヒーを一[ひと]つ。", [0]),
        kasir("t1", dariRak(MENU, 0), { bayar: 500 }),
        aksi("tuang", "☕", "Seduh kopi racikan", { di: "mesin", hasil: "☕" }),
        aksi("antar", "☕", "Serahkan (hati-hati, panas)", { dari: "mesin", orang: "t1", ke: "bar" }),
        jawab("t1", "", "", "Kopinya panas. Ingatkan tamu.", [["熱[あつ]いので、お気[き]をつけください。", "Panas, hati-hati"], ["寒[さむ]いですね。", "Dingin ya", "Itu soal cuaca."], ["冷[さ]めました。", "Sudah dingin", "Justru sedang panas."]]),
        pergi("t1"),
        { t: "jalan", orang: "t2", ke: "kasir" }, { t: "jalan", orang: "t3", ke: "antre1" },
        jawab("t2", "", "", "Panggil tamu berikutnya.", [["次[つぎ]のお客様[きゃくさま]、どうぞ。", "Tamu berikutnya, silakan"], ["帰[かえ]ってください。", "Pulanglah", "Sangat tidak sopan."], ["まだですか。", "Belum juga?", "Itu keluhan."]], { v: "salam" }),
        ...tempat("t2", false), ...pesan("t2", "カフェラテとホットケーキをお願[ねが]いします。", [1, 6]),
        kasir("t2", dariRak(MENU, 1, 6), { bayar: 2000 }),
        { t: "jalan", orang: "t2", ke: "meja1" }, { t: "jalan", orang: "t3", ke: "kasir" },
        aksi("tuang", "🥛", "Buat kopi susu", { di: "mesin", hasil: "🥛" }),
        aksi("masak", "🥞", "Panggang panekuk", { di: "bar", hasil: "🥞" }),
        aksi("antar", "🥛", "Antar kopi susu", { dari: "mesin", ke: "meja1", orang: "t2" }),
        aksi("antar", "🥞", "Antar panekuk", { dari: "bar", ke: "meja1", orang: "t2" }),
        serah("t2"),
        salam("t3"), ...tempat("t3", true), ...pesan("t3", "ココアとプリンをください。", [3, 7]),
        kasir("t3", dariRak(MENU, 3, 7), { bayar: 1000 }),
        aksi("tuang", "🍫", "Buat cokelat hangat", { di: "mesin", hasil: "🍫" }),
        aksi("bungkus", "🛍️", "Bungkus cokelat dan puding", { di: "bar", hasil: "🛍️" }),
        aksi("antar", "🛍️", "Serahkan kantongnya", { dari: "bar", orang: "t3", ke: "bar" }),
        pamit("t3"), pergi("t3"),
        aksi("lap", "🧽", "Lap konter sesudah antrean habis", { di: "kasir" }),
      ],
      kuis: [
        ["Apa arti 次?", ["berikutnya", "sebelumnya", "selesai"], "次[つぎ]"],
        ["Menyerahkan cangkir panas…", ["pegang gagangnya dan ingatkan tamu", "pegang bagian atas", "lempar pelan"]],
        ["Apa arti お釣り?", ["kembalian", "struk", "antrean"], "お釣[つ]り"],
      ],
    },
  ],
};
