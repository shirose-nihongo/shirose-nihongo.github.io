/* KERJA · MAID CAFÉ — pemain jadi pelayan (alur tamunya ada di main-maid.js). Hanya karakter cewek. Menu & harga: RAK.maid. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, CUCI, dariRak, datang, jawab, kasir, opsiRak, pergi, pilih, SALAM, salamDasar, ukur, urut } from "./kerja-alat.js?v=20270102kj";

const TUAN = "お帰[かえ]りなさいませ、ご主人様[しゅじんさま]。", NONA = "お帰[かえ]りなさいませ、お嬢様[じょうさま]。";
const MENU = RAK.maid, opsi = opsiRak(MENU);
const cuci = () => aksi("cuci", "🧼", "Cuci tangan", { di: "dapur", jp: CUCI[0], id: CUCI[1] });
const sambut = (t, nona) => jawab(t, "ただいま。", "Aku pulang.", nona ? "Tamu perempuan pulang. Sambut!" : "Tamu laki-laki pulang. Sambut!", [
  [nona ? NONA : TUAN, nona ? "Selamat datang kembali, Nona" : "Selamat datang kembali, Tuan"],
  [nona ? TUAN : NONA, nona ? "…Tuan" : "…Nona", nona ? "ご主人様 untuk tamu laki-laki." : "お嬢様 untuk tamu perempuan."],
  ["行[い]ってらっしゃいませ。", "Selamat jalan", "Itu diucapkan waktu tamu pulang dari toko."]], { v: "salam" });
const pesan = (t, idx) => [
  bicara(t, idx.map(i => `${MENU.isi[i][0]}を一[ひと]つ`).join("と、") + "ください。", "Tamu memesan."),
  pilih("Catat pesanannya. Yang mana yang diminta?", opsi, idx, { v: "taruh", di: "dapur" }),
];
const antar = (t, meja, ikon, nama) => [
  aksi("antar", ikon, `Antar ${nama} dengan nampan`, { dari: "dapur", ke: meja, orang: t }),
];
const pamit = (t, nona) => jawab(t, "そろそろ帰[かえ]ります。", "Aku mau pulang.", "Antar tamu pulang. Apa yang diucapkan?", [
  [`行[い]ってらっしゃいませ、${nona ? "お嬢様[じょうさま]" : "ご主人様[しゅじんさま]"}。`, "Selamat jalan, sampai pulang lagi"],
  [nona ? NONA : TUAN, "Selamat datang kembali", "Itu untuk tamu yang baru datang."],
  ["はじめまして。", "Salam kenal", "Itu waktu pertama bertemu."]], { v: "salam" });

const aturan = [
  ["お帰[かえ]りなさいませ、とご挨拶[あいさつ]します。", "Sambut tamu dengan お帰りなさいませ."],
  ["お客様[きゃくさま]はメイドに触[さわ]れません。", "Tamu tidak boleh menyentuh pelayan."],
  ["写真[しゃしん]はお店[みせ]のルールの通[とお]りに。", "Foto hanya sesuai aturan toko."],
  ["連絡先[れんらくさき]は教[おし]えません。", "Jangan memberi kontak pribadi."],
  ["食[た]べ物[もの]に触[さわ]る前[まえ]に手[て]を洗[あら]います。", "Cuci tangan sebelum menyentuh makanan."],
];

export default {
  id: "maid", ikon: "🎀", nama: "Maid Café Shirose", jp: "メイド喫茶[きっさ]", scene: "maid", bos: "hana",
  sapa: ["いっしょに頑張[がんば]りましょうね。", "Ayo berjuang bareng, ya. Aku Hani, pelayan senior di sini."],
  syarat: (kar) => kar?.body === "female" ? null : { jp: "申[もう]し訳[わけ]ございません。当店[とうてん]のメイドは女性[じょせい]スタッフだけです。", id: "Mohon maaf, di toko ini pelayan maid hanya staf perempuan. Kamu tetap bisa bekerja di kafe, ramen, konbini, atau tempat lain, dan mampir ke sini sebagai tamu." },
  tema: { dinding: "#ffd9e6", lantai: "#c99a72" },
  seragam: { pakaian: "gn_maid", aksesori: "fa_bando_maid", celana: "none" },
  /* letak tiap tempat di ruang maid café Dunia (r-maid) */
  ruang: {
    nama: "maid", lorong: 2.8, konter: { celah: 1.1, z: -2.4, x: [1.6, 13.3] }, mulai: [-1.2, 2.4], bos: [1.2, 2.2],
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      meja1: { at: [-6.4, 5.5], aku: [-6.1, 3.8], tamu: [-8.36, 5.5], duduk: true, hadap: 1.05 },
      meja2: { at: [1.47, 5.5], aku: [1.77, 3.8], tamu: [-.48, 5.5], duduk: true, hadap: 1.05 },
      meja3: { at: [8.8, 6.4], aku: [9.1, 4.7], tamu: [6.84, 6.4], duduk: true, hadap: 1.05 },
      bar: { at: [5.2, -2.85], aku: [5.2, -5.2], dongak: .95 },
      dapur: { at: [2.3, -3.4], aku: [2.4, -5.2], dongak: .95 },
      kasir: { at: [10.7, -3.6], aku: [10.7, -5.2], tamu: [10.7, -1.6], hadap: Math.PI, dongak: .95 },
      loker: { at: [-11, 2.6], aku: [-10.4, 2.8] },
    },
  },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["bar", "☕", "Minuman", 37, 14, { j: "mesin" }],
    ["dapur", "🍳", "Dapur", 63, 14, { j: "kompor" }],
    ["loker", "👗", "Ganti baju", 89, 22, { j: "rak" }],
    ["meja1", "🌸", "Meja 1", 19, 58, { j: "meja", tamu: [0, -10] }],
    ["meja2", "🎀", "Meja 2", 50, 70, { j: "meja", tamu: [0, -10] }],
    ["meja3", "💝", "Meja 3", 81, 58, { j: "meja", tamu: [0, -10] }],
    ["kasir", "🧾", "Kasir", 12, 90, { j: "kasir", aku: [4, -12], tamu: [22, 4] }],
  ],
  hari: [
    {
      judul: "Sambut dan antar", gaji: 3000,
      briefing: [["今日[きょう]からよろしくお願[ねが]いします。", "Mulai hari ini mohon kerja samanya. Aku Hani."], ["まずはご挨拶[あいさつ]とご案内[あんない]です。", "Hari pertama: menyambut tamu, mengantar ke meja, dan mencatat pesanan."]],
      kosakata: [["ご主人様[しゅじんさま]", "tuan"], ["お嬢様[じょうさま]", "nona"], ["注文[ちゅうもん]", "pesanan"], ["席[せき]", "kursi"], ["お帰[かえ]りなさいませ", "selamat datang kembali"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "こちらの制服[せいふく]に着替[きが]えてください。", id: "Ganti dengan seragam ini, ya.", label: "Ganti seragam maid" },
        cuci(),
        jawab("bos", "まず練習[れんしゅう]しましょう。", "Kita latihan dulu.", "Tamu laki-laki masuk. Ucapan yang benar?", [[TUAN, "Selamat datang kembali, Tuan"], ["行[い]ってらっしゃいませ。", "Selamat jalan", "Itu waktu tamu pulang."], ["おやすみなさい。", "Selamat tidur", "Itu ucapan sebelum tidur."]], { v: "salam" }),
        datang("t1", "kaito", "pintu", "Tamu pertamamu membuka pintu."),
        sambut("t1", false),
        jawab("t1", "", "", "Tanyakan berapa orang.", [["何名様[なんめいさま]ですか。", "Untuk berapa orang?"], ["何時[なんじ]ですか。", "Jam berapa?", "何時 menanyakan jam."], ["どなたですか。", "Siapa Anda?", "Kedengarannya mencurigai tamu."]]),
        bicara("t1", "一人[ひとり]です。", "Sendiri."),
        jawab("t1", "", "", "Ajak tamu ke meja 1.", [["お席[せき]へご案内[あんない]します。", "Saya antar ke meja"], ["お会計[かいけい]をお願[ねが]いします。", "Minta pembayaran", "Itu ucapan tamu waktu mau bayar."], ["お風呂[ふろ]へどうぞ。", "Silakan ke kamar mandi", "お風呂 = bak mandi."]], { v: "tamu", ke: "meja1", orang: "t1" }),
        aksi("antar", "📖", "Bawakan menu", { dari: "kasir", ke: "meja1", orang: "t1" }),
        jawab("t1", "", "", "Tamu sudah membaca menu. Tanyakan pesanannya.", [["ご注文[ちゅうもん]はお決[き]まりですか。", "Sudah memutuskan pesanannya?"], ["ご飯[はん]はおいしいですか。", "Apakah nasinya enak?", "Makanannya belum datang."], ["ご家族[かぞく]はお元気[げんき]ですか。", "Keluarga sehat?", "Bukan urusan pelayanan."]]),
        ...pesan("t1", [0, 4]),
        jawab("t1", "", "", "Ulangi pesanannya supaya tidak salah.", [["オムライスを一[ひと]つ、メロンソーダを一[ひと]つですね。", "Satu omurice dan satu melon soda, ya"], ["パフェを二[ふた]つですね。", "Dua parfait, ya", "Bukan itu yang dipesan."], ["オムライスを三[みっ]つですね。", "Tiga omurice, ya", "Jumlahnya salah."]]),
        jawab("t1", "はい、お願[ねが]いします。", "Ya, tolong.", "Minta tamu menunggu sebentar.", [[SALAM.kashikomari[0] + "。" + SALAM.shosho[0] + "。", "Baik. Mohon tunggu sebentar."], ["早[はや]くしてください。", "Cepatlah", "Itu menyuruh tamu."], ["知[し]りません。", "Saya tidak tahu", "Sangat tidak sopan."]], { v: "salam", di: "meja1" }),
        aksi("taruh", "📝", "Serahkan catatan pesanan ke dapur", { ke: "dapur" }),
      ],
      kuis: [
        ["Apa arti ご主人様?", ["tuan", "nona", "pesanan"]],
        ["Tamu perempuan masuk. Sambutannya?", [NONA, TUAN, "行[い]ってらっしゃいませ。"]],
        ["Apa arti 注文?", ["pesanan", "kursi", "foto"], "注文[ちゅうもん]"],
      ],
    },
    {
      judul: "Dapur", gaji: 3500,
      briefing: [["今日[きょう]は厨房[ちゅうぼう]をお願[ねが]いします。", "Hari ini tolong pegang dapur."], ["オムライスと飲[の]み物[もの]を作[つく]りましょう。", "Kita buat omurice dan minumannya."]],
      kosakata: [["盆[ぼん]", "nampan"], ["卵[たまご]", "telur"], ["ご飯[はん]", "nasi"], ["氷[こおり]", "es"], ["描[か]く", "menggambar"], ["お待[ま]たせしました", "maaf menunggu"], ["かしこまりました", "baik, dimengerti"]],
      aturan,
      langkah: [
        cuci(),
        datang("t1", "yuna", "meja2"),
        sambut("t1", true),
        bicara("t1", "オムライスとコーヒー、それからメロンソーダをお願[ねが]いします。", "Omurice, kopi, lalu melon soda."),
        urut("Masak omurice.", [["🥚", "卵[たまご]を割[わ]る", "pecahkan telur", "masak", "dapur", "🥚"], ["🥣", "卵[たまご]を混[ま]ぜる", "kocok telur", "lap", "dapur"], ["🍳", "卵[たまご]を焼[や]く", "goreng telur", "masak", "dapur", "🍳"], ["🍚", "ご飯[はん]を包[つつ]む", "bungkus nasi dengan telur", "bungkus", "dapur", "🍳"]]),
        { t: "gambar", siapa: "t1", jp: "ケチャップで猫[ねこ]を描[か]いてください。", id: "Tolong gambar kucing pakai saus tomat.", bentuk: "neko", di: "dapur" },
        urut("Buat kopi.", [["☕", "カップを用意[ようい]する", "siapkan cangkir", "ambil", "bar"], ["🫖", "コーヒーを注[そそ]ぐ", "tuang kopi", "tuang", "bar", "☕"], ["🥄", "砂糖[さとう]とミルクを添[そ]える", "sertakan gula dan susu", "taruh", "bar"]]),
        urut("Buat melon soda.", [["🧊", "氷[こおり]を入[い]れる", "masukkan es", "taruh", "bar"], ["🟢", "メロンシロップを入[い]れる", "masukkan sirup melon", "tuang", "bar"], ["🫧", "炭酸水[たんさんすい]を注[そそ]ぐ", "tuang air soda", "tuang", "bar", "🥤"], ["🍨", "アイスをのせる", "taruh es krim di atas", "taruh", "bar"]]),
        ...antar("t1", "meja2", "🍳", "omurice"),
        aksi("antar", "🍈", "Antar kopi dan melon soda", { dari: "bar", ke: "meja2", orang: "t1" }),
        jawab("t1", "", "", "Makanan sudah di meja. Ucapkan apa?", [["お待[ま]たせしました。", "Maaf menunggu"], ["いただきます。", "Selamat makan", "Itu diucapkan orang yang akan makan."], ["お疲[つか]れ様[さま]でした。", "Terima kasih atas kerjanya", "Itu untuk rekan kerja."]]),
        bicara("t1", "わあ、猫[ねこ]ちゃん、かわいい！", "Wah, kucingnya lucu!"),
      ],
      kuis: [
        ["Apa arti 盆?", ["nampan", "kursi", "telur"], "盆[ぼん]"],
        ["Urutan omurice yang benar dimulai dari…", ["卵[たまご]を割[わ]る", "卵[たまご]を焼[や]く", "ご飯[はん]を包[つつ]む"]],
        ["Sebelum menyentuh makanan, harus…", ["cuci tangan", "foto dulu", "ganti seragam"]],
      ],
    },
    {
      judul: "Shift penuh", gaji: 5000,
      briefing: [["今日[きょう]は満席[まんせき]ですよ。", "Hari ini penuh, lho."], ["三[みっ]つのテーブル、お願[ねが]いします。", "Tolong tangani tiga meja sekaligus. Terakhir hitung uang di kasir."]],
      kosakata: [["写真[しゃしん]", "foto"], ["会計[かいけい]", "pembayaran"], ["お釣[つ]り", "kembalian"], ["魔法[まほう]", "mantra, sihir"], ["行[い]ってらっしゃいませ", "selamat jalan (untuk tamu yang pulang)"], ...salamDasar().slice(1, 3)],
      aturan,
      langkah: [
        cuci(),
        datang("t1", "joon", "meja1"), datang("t2", "mio", "meja2"), datang("t3", "minho", "meja3"),
        sambut("t1", false), sambut("t2", true),
        ...pesan("t1", [0, 4]), ...pesan("t2", [1, 3]), ...pesan("t3", [2]),
        aksi("masak", "🍳", "Masak pesanan meja 1 dan 3", { di: "dapur", hasil: "🍛" }),
        aksi("antar", "🍳", "Antar ke meja 1", { dari: "dapur", ke: "meja1", orang: "t1" }),
        aksi("tuang", "🍓", "Siapkan minuman meja 2", { di: "bar", hasil: "🍓" }),
        aksi("antar", "🍨", "Antar ke meja 2", { dari: "bar", ke: "meja2", orang: "t2" }),
        aksi("antar", "🍛", "Antar ke meja 3", { dari: "dapur", ke: "meja3", orang: "t3" }),
        bicara("t2", "おいしくなる魔法[まほう]をかけてください！", "Tolong beri mantra supaya enak!"),
        ukur("萌[も]え", { jp: "おいしくなあれ。", ikon: "💗", v: "mantra", di: "meja2", orang: "t2" }),
        ukur("萌[も]え", { jp: "おいしくなあれ。", ikon: "💗", v: "mantra", di: "meja2", orang: "t2", laju: 1.2 }),
        ukur("キュン！", { jp: "萌[も]え萌[も]えキュン！", ikon: "💘", v: "mantra", di: "meja2", orang: "t2", laju: 1.4 }),
        jawab("t3", "握手[あくしゅ]してもいいですか。", "Boleh salaman?", "Jawab dengan sopan sesuai aturan.", [["申[もう]し訳[わけ]ございません。お触[さわ]りはご遠慮[えんりょ]ください。", "Mohon maaf, dilarang menyentuh"], ["はい、どうぞ。", "Ya, silakan", "Tamu tidak boleh menyentuh pelayan."], ["触[さわ]るな！", "Jangan sentuh!", "Bentuk kasar. Tetap sopan."]]),
        jawab("t3", "じゃあ、LINE[ライン]を教[おし]えてください。", "Kalau begitu, minta LINE-mu.", "Tolak dengan sopan.", [["申[もう]し訳[わけ]ございません。お教[おし]えできません。", "Mohon maaf, tidak bisa saya beritahu"], ["後[あと]で教[おし]えます。", "Nanti saya beri tahu", "Kontak pribadi tidak boleh diberikan."], ["これが私[わたし]の番号[ばんごう]です。", "Ini nomor saya", "Jangan pernah memberi kontak pribadi."]]),
        jawab("t2", "一緒[いっしょ]に写真[しゃしん]を撮[と]ってもいいですか。", "Boleh foto bareng?", "Di toko ini foto bareng = menu チェキ.", [["はい、チェキのご注文[ちゅうもん]ですね。かしこまりました。", "Baik, pesanan foto cheki, ya"], ["私[わたし]のスマホで撮[と]りましょう。", "Pakai HP-ku saja", "Foto hanya sesuai aturan toko."], ["写真[しゃしん]は食[た]べられません。", "Foto tidak bisa dimakan", "Tidak nyambung."]]),
        aksi("foto", "📸", "Foto cheki bersama", { di: "meja2", orang: "t2" }),
        jawab("t1", "お会計[かいけい]をお願[ねが]いします。", "Minta tagihannya.", "Jawab, lalu ke kasir.", [["かしこまりました。", "Baik, dimengerti"], ["いいえ、だめです。", "Tidak boleh", "Tamu berhak membayar."], ["おかわりですね。", "Tambah porsi, ya", "Dia minta membayar."]]),
        { t: "jalan", orang: "t1", ke: "kasir" },
        kasir("t1", dariRak(MENU, 0, 4), { bayar: 2000 }),
        pamit("t1", false), pergi("t1"),
        { t: "jalan", orang: "t2", ke: "kasir" },
        kasir("t2", dariRak(MENU, 1, 3), { bayar: 2000 }),
        pamit("t2", true), pergi("t2"),
        pamit("t3", false), pergi("t3"),
      ],
      kuis: [
        ["Apa arti 会計?", ["pembayaran", "foto", "kursi"], "会計[かいけい]"],
        ["Tamu minta kontak pribadimu. Kamu…", ["menolak dengan sopan", "memberi nomor HP", "memberi akun media sosial"]],
        ["Tamu pulang. Ucapanmu?", ["行[い]ってらっしゃいませ。", "お帰[かえ]りなさいませ。", "いただきます。"]],
      ],
    },
  ],
};
