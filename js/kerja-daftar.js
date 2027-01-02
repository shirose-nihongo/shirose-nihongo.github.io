/* KERJA · DAFTAR — lowongan kerja sambilan. Isi tiap pekerjaan dimuat saat dibuka. scene = peta tempat kerjanya di Dunia. */
export const LOWONGAN = [
  { id: "maid", ikon: "🎀", nama: "Maid Café", scene: "maid", bos: "hana", cewek: 1, bisa: "menyambut tamu, mengantar pesanan, menghias omurice",
    tanya: ["笑顔[えがお]で接客[せっきゃく]できますか。", "Bisa melayani tamu dengan senyum?", "はい、いつも笑顔[えがお]で頑張[がんば]ります。", "いいえ、笑[わら]いたくないです。", "お客[きゃく]さん、早[はや]く帰[かえ]ってください。"],
    muat: () => import("./kerja-maid.js?v=20270116b") },
  { id: "kafe", ikon: "☕", nama: "Barista Kafe", scene: "kafe", bos: "barista", bisa: "menyeduh kopi, menerima pesanan, kasir",
    tanya: ["コーヒーは好[す]きですか。", "Suka kopi?", "はい、大好[だいす]きです。作[つく]り方[かた]も覚[おぼ]えたいです。", "いいえ、匂[にお]いも嫌[きら]いです。", "コーヒーは何[なん]ですか。知[し]りません。"],
    muat: () => import("./kerja-kafe.js?v=20270116b") },
  { id: "konbini", ikon: "🏪", nama: "Shirose Mart", scene: "konbini", bos: "kasir", bisa: "kasir, menghangatkan bento, menata rak",
    tanya: ["レジの仕事[しごと]は大丈夫[だいじょうぶ]ですか。", "Bisa pegang kasir?", "はい、お金[かね]をよく確認[かくにん]します。", "お金[かね]は数[かぞ]えません。", "レジは寝[ね]る所[ところ]ですね。"],
    muat: () => import("./kerja-konbini.js?v=20270116b") },
  { id: "ramen", ikon: "🍜", nama: "Kedai Ramen", scene: "ramen", bos: "gen", bisa: "merebus mi, meracik topping, menyajikan",
    tanya: ["立[た]ち仕事[しごと]ですが、大丈夫[だいじょうぶ]ですか。", "Kerjanya berdiri terus, sanggup?", "はい、体力[たいりょく]には自信[じしん]があります。", "いいえ、ずっと座[すわ]りたいです。", "立[た]ちながら寝[ね]ます。"],
    muat: () => import("./kerja-ramen.js?v=20270116b") },
  { id: "koran", ikon: "🗞️", nama: "Loper Koran", scene: "kerajaan", bos: "haru", bisa: "mengantar koran pagi naik sepeda, membaca alamat",
    tanya: ["朝[あさ]早[はや]く起[お]きられますか。", "Bisa bangun pagi?", "はい、毎朝[まいあさ]五時[ごじ]に起[お]きています。", "いいえ、昼[ひる]まで寝[ね]ます。", "朝[あさ]は来[き]ません。"],
    muat: () => import("./kerja-koran.js?v=20270116b") },
  { id: "manga", ikon: "📚", nama: "Toko Manga", scene: "manga", bos: "lapakbuku", bisa: "menata buku, mencarikan judul, kasir",
    tanya: ["本[ほん]を丁寧[ていねい]に扱[あつか]えますか。", "Bisa menangani buku dengan hati-hati?", "はい、大切[たいせつ]に扱[あつか]います。", "本[ほん]は投[な]げて運[はこ]びます。", "食[た]べながら読[よ]みます。"],
    muat: () => import("./kerja-manga.js?v=20270116b") },
  { id: "depato", ikon: "👔", nama: "Butik Depato", scene: "depato", bos: "penjahit", bisa: "membantu pembeli memilih baju, ukuran, membungkus",
    tanya: ["お客[きゃく]様[さま]には、どんな言葉[ことば]を使[つか]いますか。", "Bahasa apa yang dipakai ke pelanggan?", "丁寧[ていねい]な言葉[ことば]を使[つか]います。", "友達[ともだち]の言葉[ことば]で話[はな]します。", "何[なに]も話[はな]しません。"],
    muat: () => import("./kerja-depato.js?v=20270116b") },
  { id: "oleholeh", ikon: "🎁", nama: "Toko Oleh-oleh", scene: "oleholeh", bos: "serbaada", bisa: "menjelaskan oleh-oleh, membungkus kado, kasir",
    tanya: ["外国[がいこく]のお客[きゃく]さんが多[おお]いですが、大丈夫[だいじょうぶ]ですか。", "Banyak tamu asing, tidak apa-apa?", "はい、ゆっくり丁寧[ていねい]に話[はな]します。", "いいえ、お客[きゃく]さんから逃[に]げます。", "外国[がいこく]のお客[きゃく]さんは来[こ]ないでください。"],
    muat: () => import("./kerja-oleholeh.js?v=20270116b") },
];
export const lowongan = (id) => LOWONGAN.find(l => l.id === id);

/* melamar: daftar → ditelepon 2-3 menit kemudian → interview → diterima. Disimpan di "shirose-kerja"[id] bersama {hari, bintang, lulus}
 * sebagai kolom tambahan {lamar, panggil, diterima}. Pemain lama (hari > 0) dianggap sudah diterima. */
export const TUNGGU = [120e3, 180e3];
export const statusKerja = (r, kini = Date.now()) => r?.hari >= 3 ? "tamat" : r?.diterima || r?.hari > 0 ? "diterima" : !r?.lamar ? "belum" : kini >= r.panggil ? "panggilan" : "menunggu";
