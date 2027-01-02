/* KERJA · KONBINI — pegawai Shirose Mart (ruang r-konbini), bos Bang Ucup. Percakapan hari ke-3 memakai SHIFT (kerja-shift.js), dipakai juga oleh shift harian di HP. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, CUCI, dariRak, datang, jawab, kasir, pergi, pilih, SALAM, salamDasar, ukur, urut } from "./kerja-alat.js?v=20270102kj";
import { SHIFT } from "./kerja-shift.js?v=20270102kj";

const ON = RAK.onigiri, MI = RAK.minuman, BIR = ["🍺", "ビール", 230];
const cuci = () => aksi("cuci", "🧼", "Cuci tangan", { di: "cuci", jp: CUCI[0], id: CUCI[1] });
const salam = (t) => jawab(t, "", "", "Pembeli ke kasir. Sapa!", [
  [SALAM.irasshai[0] + "。", "Selamat datang"], ["お疲[つか]れ様[さま]でした。", "Terima kasih atas kerjanya", "Itu untuk rekan kerja."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], { v: "salam" });
const kantong = (t, mau) => [
  jawab(t, "", "", "Tanyakan soal kantong.", [["袋[ふくろ]はご利用[りよう]ですか。", "Pakai kantong?"], ["袋[ふくろ]は何色[なにいろ]ですか。", "Kantongnya warna apa?", "Yang ditanya: perlu kantong atau tidak."], ["袋[ふくろ]を食[た]べますか。", "Makan kantong?", "Tidak masuk akal."]]),
  bicara(t, mau ? "はい、お願[ねが]いします。" : "いいえ、結構[けっこう]です。", mau ? "Ya, tolong." : "Tidak usah."),
];
const pamit = (t) => jawab(t, "どうも。", "Makasih.", "Pembeli pergi. Ucapkan apa?", [[SALAM.arigatou[0] + "。", "Terima kasih"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu waktu pembeli datang."], ["はじめまして。", "Salam kenal", "Itu waktu pertama bertemu."]], { v: "salam" });
/** kalimat SHIFT ke-i sebagai tanya jawab dengan pembeli t */
const shift = (t, i) => { const [jp, ket, benar, salah] = SHIFT[i]; return jawab(t, jp, "", ket, [[benar, "Benar"], ...salah.map(s => [s, "Kurang tepat", "Dengarkan lagi kalimat pembelinya."])], { v: "salam" }); };

const aturan = [
  ["お酒[さけ]とたばこは年齢確認[ねんれいかくにん]が必要[ひつよう]です。", "Alkohol dan rokok wajib cek umur: hanya untuk 20 tahun ke atas."],
  ["古[ふる]い商品[しょうひん]を前[まえ]に置[お]きます。", "Barang lama (tanggalnya lebih dekat) ditaruh di depan."],
  ["お釣[つ]りはお客[きゃく]さんの前[まえ]で数[かぞ]えます。", "Kembalian dihitung di depan pembeli."],
  ["仕事[しごと]の前[まえ]に手[て]を洗[あら]います。", "Cuci tangan sebelum bekerja."],
  ["袋[ふくろ]が必要[ひつよう]か聞[き]きます。", "Tanyakan perlu kantong atau tidak."],
];

export default {
  id: "konbini", ikon: "🏪", nama: "Shirose Mart", jp: "コンビニ", scene: "konbini", bos: "kasir",
  sapa: ["よう、新人[しんじん]！よろしく。", "Yo, anak baru! Aku Ucup. Salam kenal."],
  tema: { dinding: "#d8f0e6", lantai: "#f2e0c0" },
  seragam: { pakaian: "kemeja_navy" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 22, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["gudang", "📦", "Gudang", 34, 14, { j: "rak" }],
    ["cuci", "🚰", "Wastafel", 58, 14, { j: "kompor" }],
    ["kopier", "🖨️", "Fotokopi", 82, 16, { j: "mesin" }],
    ["rak", "🥛", "Rak", 20, 44, { j: "rak" }],
    ["hangat", "♨️", "Microwave", 48, 42, { j: "mesin" }],
    ["loker", "👕", "Ganti baju", 90, 42, { j: "rak" }],
    ["kasir", "🧾", "Kasir", 52, 68, { j: "kasir", aku: [0, -13], tamu: [0, 14] }],
    ["antre1", "🚶", "Antrean", 76, 80, { j: "lantai", tamu: [0, 6] }],
    ["antre2", "🚶", "Antrean", 91, 88, { j: "lantai", tamu: [0, 6] }],
    ["lantai", "🧹", "Lantai", 18, 84, { j: "lantai" }],
    ["toilet", "🚻", "Toilet", 92, 66, { j: "pintu" }],
  ],
  ruang: {
    nama: "konbini", lorong: 2.2, mulai: [-1.5, 2.2], bos: [3.6, .8], konter: { celah: 15.3, z: -2, x: [7.2, 15.8] },
    titik: {
      pintu: { at: [0, 10.4], aku: [1.8, 9.4], tamu: [-.6, 10.2], hadap: Math.PI },
      kasir: { at: [7.9, -.95], aku: [7.9, -3.7], tamu: [7.9, .8], hadap: Math.PI, dongak: .95 },
      hangat: { at: [12.9, -1], aku: [12.9, -3.7], dongak: .95 },
      cuci: { at: [11, -1], aku: [11, -3.7], dongak: .95 },
      rak: { at: [-8, 5.9], aku: [-8, 3.9] },
      gudang: { at: [-9, -4.4], aku: [-9, -3.4] },
      kopier: { at: [6.1, -7], aku: [4.4, -6], tamu: [6.1, -5.4], hadap: Math.PI },
      lantai: { at: [3.2, 8], aku: [3.2, 7] },
      loker: { at: [-14, 1.6], aku: [-13, 2.2] },
      toilet: { at: [14.6, 4], aku: [12.4, 3.4], tamu: [14, 4] },
      antre1: { at: [10, 2.2], tamu: [10, 2.2], hadap: -Math.PI / 2 }, antre2: { at: [12.2, 2.4], tamu: [12.2, 2.4], hadap: -Math.PI / 2 },
    },
  },
  hari: [
    {
      judul: "Sapa dan kasir", gaji: 3000,
      briefing: [["レジの仕事[しごと]を教[おし]えるよ。", "Aku ajari kerja kasir."], ["まず挨拶[あいさつ]、それから商品[しょうひん]をスキャンして。", "Sapa dulu, pindai barangnya, sebut totalnya, lalu beri kembalian."]],
      kosakata: [["温[あたた]める", "menghangatkan"], ["袋[ふくろ]", "kantong"], ["お箸[はし]", "sumpit"], ["お釣[つ]り", "kembalian"], ["会計[かいけい]", "pembayaran"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "この制服[せいふく]に着替[きが]えて。", id: "Ganti pakai seragam ini.", label: "Ganti seragam" },
        cuci(),
        datang("t1", "kaito", "kasir"), salam("t1"),
        kasir("t1", [...dariRak(ON, 0), ...dariRak(MI, 0)], { bayar: 500 }),
        ...kantong("t1", false), pamit("t1"), pergi("t1"),
        datang("t2", "bunga", "kasir"), salam("t2"), ...kantong("t2", true),
        aksi("bungkus", "🛍️", "Masukkan ke kantong", { di: "kasir", hasil: "🛍️" }),
        kasir("t2", [...dariRak(ON, 1), ...dariRak(MI, 3), ["🛍️", "袋[ふくろ]", 3]], { bayar: 1000 }),
        pamit("t2"), pergi("t2"),
      ],
      kuis: [
        ["Apa arti 袋?", ["kantong", "sumpit", "kembalian"], "袋[ふくろ]"],
        ["Kembalian dihitung…", ["di depan pembeli", "di gudang", "sesudah pembeli pulang"]],
        ["Apa arti 温める?", ["menghangatkan", "mendinginkan", "membungkus"], "温[あたた]める"],
      ],
    },
    {
      judul: "Rak, bento, dan lantai", gaji: 3500,
      briefing: [["今日[きょう]は品出[しなだ]しをお願[ねが]い。", "Hari ini tolong isi rak."], ["賞味期限[しょうみきげん]を必[かなら]ず見[み]てね。", "Selalu lihat tanggal kedaluwarsanya. Sesudah itu hangatkan bento dan pel lantai."]],
      kosakata: [["品出[しなだ]し", "mengisi rak"], ["賞味期限[しょうみきげん]", "batas enak dikonsumsi"], ["前[まえ]", "depan"], ["後[うし]ろ", "belakang"], ["弁当[べんとう]", "bekal, bento"], ["掃除[そうじ]", "bersih-bersih"], ["床[ゆか]", "lantai"]],
      aturan,
      langkah: [
        cuci(),
        aksi("ambil", "📦", "Ambil susu dari gudang", { dari: "gudang", ke: "rak" }),
        pilih("Susu mana yang ditaruh paling depan? (tanggal hari ini 1 Mei)", [["🥛", "五月[ごがつ]三日[みっか]", "3 Mei"], ["🥛", "五月[ごがつ]十日[とおか]", "10 Mei"], ["🥛", "五月[ごがつ]二十日[はつか]", "20 Mei"]], [0]),
        urut("Isi rak dengan benar.", [["🔍", "賞味期限[しょうみきげん]を見[み]る", "lihat tanggalnya", "lap", "rak"], ["🥛", "古[ふる]い物[もの]を前[まえ]に出[だ]す", "majukan yang lama", "taruh", "rak"], ["📦", "新[あたら]しい物[もの]を後[うし]ろに入[い]れる", "yang baru di belakang", "taruh", "rak"]]),
        datang("t1", "yuna", "kasir"), salam("t1"),
        bicara("t1", "この弁当[べんとう]、お願[ねが]いします。", "Bento ini, ya."),
        jawab("t1", "", "", "Tawarkan untuk dihangatkan.", [["温[あたた]めますか。", "Mau dihangatkan?"], ["冷[つめ]たいですか。", "Dingin?", "Yang ditawarkan menghangatkan."], ["食[た]べましたか。", "Sudah makan?", "Bukan pertanyaan untuk pembeli."]]),
        bicara("t1", "はい、お願[ねが]いします。お箸[はし]もください。", "Ya, tolong. Sumpitnya juga."),
        aksi("ambil", "🍱", "Bawa bento ke microwave", { dari: "kasir", ke: "hangat" }),
        ukur("取[と]り出[だ]す", { jp: "温[あたた]めます。", id: "Keluarkan saat pas hangat.", siapa: "bos", ikon: "♨️", v: "masak", ke: "hangat", di: "hangat", hasil: "🍱" }),
        aksi("antar", "🍱", "Serahkan bento dengan sumpit", { dari: "hangat", orang: "t1", ke: "kasir" }),
        kasir("t1", dariRak(ON, 3), { bayar: 1000 }),
        pamit("t1"), pergi("t1"),
        aksi("lap", "🧹", "Pel lantai depan pintu", { di: "lantai" }),
        jawab("bos", "床[ゆか]が濡[ぬ]れているよ。", "Lantainya basah, lho.", "Supaya pembeli tidak terpeleset, ucapkan apa?", [["足元[あしもと]にご注意[ちゅうい]ください。", "Hati-hati melangkah"], ["頭[あたま]にご注意[ちゅうい]ください。", "Awas kepala", "Yang basah lantainya."], ["どうぞお座[すわ]りください。", "Silakan duduk", "Bukan itu."]]),
      ],
      kuis: [
        ["Apa arti 品出し?", ["mengisi rak", "menghitung uang", "mengepel"], "品出[しなだ]し"],
        ["Barang dengan tanggal lebih dekat ditaruh…", ["di depan", "di belakang", "di gudang"]],
        ["Apa arti 賞味期限?", ["batas enak dikonsumsi", "harga diskon", "jam buka"], "賞味期限[しょうみきげん]"],
      ],
    },
    {
      judul: "Shift penuh", gaji: 5000,
      briefing: [["今日[きょう]は一人[ひとり]で回[まわ]してみて。", "Hari ini coba pegang sendiri."], ["お酒[さけ]は必[かなら]ず年齢確認[ねんれいかくにん]ね。", "Kalau ada yang beli alkohol, wajib cek umur."]],
      kosakata: [["年齢確認[ねんれいかくにん]", "cek umur"], ["お酒[さけ]", "minuman beralkohol"], ["払込票[はらいこみひょう]", "slip pembayaran tagihan"], ["控[ひか]え", "lembar arsip (bukti)"], ["宅配便[たくはいびん]", "kirim paket"], ["荷物[にもつ]", "barang, paket"]],
      aturan,
      langkah: () => {
        const acak = SHIFT.map((_, i) => i).filter(i => i > 0 && i !== 3 && i !== 7).sort(() => Math.random() - .5).slice(0, 2);
        return [
          cuci(),
          datang("t1", "joon", "kasir"), datang("t2", "minho", "antre1"), datang("t3", "mio", "antre2"),
          salam("t1"), shift("t1", acak[0]),
          kasir("t1", [...dariRak(ON, 0), ...dariRak(MI, 0)], { bayar: 1000 }),
          shift("t1", 7),
          aksi("tamu", "🖨️", "Antar ke mesin fotokopi", { ke: "kopier", orang: "t1" }),
          pergi("t1"),
          { t: "jalan", orang: "t2", ke: "kasir" }, { t: "jalan", orang: "t3", ke: "antre1" },
          salam("t2"),
          aksi("pindai", "🍺", "Pindai bir", { ke: "kasir", orang: "t2" }),
          jawab("t2", "", "", "Ini alkohol. Apa yang harus dilakukan?", [["年齢確認[ねんれいかくにん]ができるものはお持[も]ちですか。", "Ada kartu identitas untuk cek umur?"], ["おいしいですよね。", "Enak, ya", "Umur harus dicek dulu."], ["ありがとうございました。", "Terima kasih", "Jangan jual sebelum cek umur."]]),
          bicara("t2", "はい、これです。", "Ya, ini."),
          pilih("Menurut kartunya, umurnya 19 tahun. Boleh dijual?", [["🙅", "お売[う]りできません", "tidak bisa dijual"], ["🙆", "お売[う]りします", "boleh dijual"]], [0]),
          jawab("t2", "えっ、だめですか。", "Eh, tidak boleh?", "Tolak dengan sopan.", [["申[もう]し訳[わけ]ございません。二十歳[はたち]未満[みまん]の方[かた]にはお売[う]りできません。", "Mohon maaf, tidak bisa dijual ke yang di bawah 20 tahun"], ["今回[こんかい]だけですよ。", "Kali ini saja, ya", "Aturan umur tidak boleh dilanggar."], ["早[はや]く帰[かえ]れ。", "Cepat pulang", "Kasar."]], { v: "salam" }),
          shift("t2", 3),
          aksi("tamu", "🚻", "Tunjukkan arah toilet", { ke: "toilet", orang: "t2" }),
          pergi("t2"),
          { t: "jalan", orang: "t3", ke: "kasir" },
          salam("t3"),
          bicara("t3", "これ、払[はら]いたいんですけど。", "Aku mau bayar tagihan ini."),
          urut("Terima pembayaran tagihan.", [["📄", "払込票[はらいこみひょう]を預[あず]かる", "terima slipnya", "ambil", "kasir"], ["🔍", "バーコードをスキャンする", "pindai kode batang", "pindai", "kasir"], ["💴", "代金[だいきん]をいただく", "terima uangnya", "bayar", "kasir"], ["🧾", "領収印[りょうしゅういん]を押[お]して控[ひか]えを返[かえ]す", "cap lalu kembalikan buktinya", "taruh", "kasir"]], { orang: "t3" }),
          bicara("t3", "この荷物[にもつ]も送[おく]りたいです。", "Paket ini juga mau dikirim."),
          urut("Terima paket.", [["📦", "荷物[にもつ]を預[あず]かる", "terima paketnya", "ambil", "kasir"], ["📝", "送[おく]り状[じょう]を確認[かくにん]する", "periksa lembar alamat", "lap", "kasir"], ["🧾", "控[ひか]えを渡[わた]す", "serahkan bukti", "taruh", "kasir"]], { orang: "t3" }),
          shift("t3", acak[1]),
          pamit("t3"), pergi("t3"),
        ];
      },
      kuis: [
        ["Apa arti 年齢確認?", ["cek umur", "cek harga", "cek stok"], "年齢確認[ねんれいかくにん]"],
        ["Di Jepang alkohol dan rokok boleh dibeli mulai umur…", ["20 tahun", "17 tahun", "18 tahun"]],
        ["Pembayaran tagihan selesai. Yang dikembalikan ke pembeli…", ["控[ひか]え (bukti bayar)", "slip aslinya saja", "tidak ada"]],
      ],
    },
  ],
};
