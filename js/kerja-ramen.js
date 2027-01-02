/* KERJA · RAMEN — pembantu dapur Kedai Ramen (ruang r-ramen), bos Juragan Gani. Menu & harga: RAK.ramen. */
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { aksi, bicara, CUCI, datang, jawab, pergi, pilih, SALAM, salamDasar, ukur, urut } from "./kerja-alat.js?v=20270102kj";

const cuci = () => aksi("cuci", "🧼", "Cuci tangan", { di: "cuci", jp: CUCI[0], id: CUCI[1] });
const irasshai = (t) => jawab(t, "", "", "Tamu masuk. Sapa dengan semangat!", [
  [SALAM.irasshai[0] + "！", "Selamat datang!"], ["さようなら。", "Selamat tinggal", "Tamu baru saja datang."], ["ごめんください。", "Permisi (orang bertamu)", "Itu ucapan tamu, bukan toko."]], { v: "salam" });
const tiket = (t, jp) => [
  jawab(t, "", "", "Minta tiket makannya.", [["食券[しょっけん]をお預[あず]かりします。", "Saya terima tiket makannya"], ["お金[かね]をください。", "Beri uang", "Sudah dibayar di mesin tiket."], ["切符[きっぷ]をください。", "Beri tiket kereta", "切符 itu tiket kendaraan."]]),
  bicara(t, jp, "Tamu menyerahkan tiket."),
];
const air = (t, ke) => [
  aksi("tuang", "💧", "Tuang air minum", { di: "air", hasil: "💧" }),
  aksi("antar", "💧", "Sajikan air", { dari: "air", ke, orang: t }),
];
const omatase = (t) => jawab(t, "", "", "Ramennya sudah jadi. Ucapkan apa?", [[SALAM.omatase[0] + "。", "Maaf menunggu"], ["いただきます。", "Selamat makan", "Itu diucapkan tamu."], ["おかえりなさい。", "Selamat pulang", "Bukan salam di kedai."]]);
const rebus = (jp, id) => ukur("麺[めん]を上[あ]げる", { jp, id, siapa: "bos", ikon: "♨️", v: "masak", ke: "panci", di: "panci", hasil: "🍜" });
const tiris = () => aksi("yugiri", "🍜", "湯切[ゆぎ]り — tiriskan mi", { di: "panci" });
const TOP = { ch: ["🍖", "チャーシュー", "babi panggang / chashu"], te: ["🥚", "味玉[あじたま]", "telur bumbu"], ne: ["🌿", "ねぎ", "daun bawang"], me: ["🎋", "メンマ", "rebung"], no: ["⬛", "のり", "rumput laut"], co: ["🌽", "コーン", "jagung"], to: ["🍗", "鶏肉[とりにく]", "ayam"] };
/** pilih topping sesuai resep */
const topping = (soal, benar) => { const k = Object.keys(TOP); return pilih(soal, k.map(x => TOP[x]), benar.map(x => k.indexOf(x)), { v: "taruh", di: "toping" }); };
const pesan = (soal, i) => pilih(soal, RAK.ramen.isi.slice(0, 5).map(b => [b[3], b[0], b[1]]), i, { v: "taruh", di: "dapur" });

const aturan = [
  ["髪[かみ]を覆[おお]って、手[て]を洗[あら]います。", "Tutup rambut dan cuci tangan."],
  ["熱湯[ねっとう]のときは「熱[あつ]いので気[き]をつけて」と声[こえ]をかけます。", "Membawa air mendidih: beri tahu 「panas, awas」."],
  ["生[なま]の物[もの]と調理[ちょうり]した物[もの]の道具[どうぐ]は分[わ]けます。", "Alat untuk bahan mentah dan matang dipisah."],
  ["食券[しょっけん]をよく確認[かくにん]します。", "Periksa tiket makannya baik-baik."],
];

export default {
  id: "ramen", ikon: "🍜", nama: "Kedai Ramen Gani", jp: "ラーメン屋[や]", scene: "ramen", bos: "gen",
  sapa: ["いらっしゃい！元気[げんき]にいこう！", "Ayo semangat! Aku Gani. Dapur ramen butuh tangan cepat."],
  tema: { dinding: "#f3d6b0", lantai: "#a86f45" },
  seragam: { pakaian: "kemeja_navy", aksesori: "topi_merah" },
  stasiun: [
    ["pintu", "🚪", "Pintu", 10, 24, { j: "pintu", tamu: [6, 14], aku: [21, 20] }],
    ["panci", "♨️", "Panci mi", 34, 14, { j: "kompor" }],
    ["dapur", "🍜", "Meja racik", 58, 14, { j: "konter" }],
    ["toping", "🥬", "Topping", 82, 14, { j: "rak" }],
    ["cuci", "🚰", "Wastafel", 20, 42, { j: "kompor" }],
    ["air", "💧", "Air minum", 48, 40, { j: "mesin" }],
    ["loker", "👕", "Ganti baju", 88, 38, { j: "rak" }],
    ["tiket", "🎫", "Mesin tiket", 88, 62, { j: "mesin" }],
    ["meja1", "🪑", "Kursi 1", 16, 70, { j: "meja", tamu: [0, -10] }],
    ["meja2", "🪑", "Kursi 2", 44, 74, { j: "meja", tamu: [0, -10] }],
    ["meja3", "🪑", "Kursi 3", 72, 78, { j: "meja", tamu: [0, -10] }],
    ["antre1", "🚶", "Antrean", 26, 90, { j: "lantai", tamu: [0, 4] }],
    ["antre2", "🚶", "Antrean", 62, 92, { j: "lantai", tamu: [0, 4] }],
  ],
  ruang: {
    nama: "ramen", lorong: 2.2, mulai: [-1.4, 2.4], bos: [2, 2.2], konter: { celah: 10.5, z: -.6, x: [-10.4, 10.4] },
    titik: {
      pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI },
      panci: { at: [-5.4, -6.4], aku: [-5.4, -4.6], dongak: .95 },
      cuci: { at: [-.3, -1.6], aku: [-.3, -3], dongak: .95 },
      air: { at: [1.5, -1.6], aku: [1.5, -3], dongak: .95 },
      dapur: { at: [3.2, -1.6], aku: [3.2, -3], dongak: .95 },
      toping: { at: [2.4, -6.4], aku: [2.4, -4.6], dongak: .95 },
      loker: { at: [-11.4, -5.4], aku: [-10.4, -4.4] },
      tiket: { at: [-11.3, .9], aku: [-9.8, 1.4], tamu: [-9.8, 1.4] },
      meja1: { at: [-7.4, -1.5], aku: [-7.4, -3], tamu: [-7.4, .25], duduk: true, hadap: Math.PI },
      meja2: { at: [-4.4, -1.5], aku: [-4.4, -3], tamu: [-4.4, .25], duduk: true, hadap: Math.PI },
      meja3: { at: [6.9, -1.5], aku: [6.9, -3], tamu: [6.9, .25], duduk: true, hadap: Math.PI },
      antre1: { at: [3.6, 8.6], tamu: [3.6, 8.6], hadap: Math.PI }, antre2: { at: [-3.6, 8.6], tamu: [-3.6, 8.6], hadap: Math.PI },
    },
  },
  hari: [
    {
      judul: "Tiket, air, cuci mangkuk", gaji: 3000,
      briefing: [["まずは接客[せっきゃく]と皿洗[さらあら]いだ。", "Mulai dari layani tamu dan cuci mangkuk."], ["券売機[けんばいき]の食券[しょっけん]を受[う]け取[と]ってくれ。", "Terima tiket dari mesin tiket."]],
      kosakata: [["食券[しょっけん]", "tiket makan"], ["皿洗[さらあら]い", "cuci piring"], ["お水[みず]", "air minum"], ["麺[めん]", "mi"], ["丼[どんぶり]", "mangkuk besar"], ...salamDasar()],
      aturan,
      langkah: [
        { t: "seragam", di: "loker", jp: "頭[あたま]を覆[おお]って、着替[きが]えてくれ。", id: "Tutup rambutmu dan ganti baju.", label: "Ganti seragam" },
        cuci(),
        datang("t1", "kaito", "tiket"), irasshai("t1"),
        aksi("bayar", "🎫", "Bantu tamu membeli tiket", { ke: "tiket", orang: "t1" }),
        { t: "jalan", orang: "t1", ke: "meja1" },
        ...tiket("t1", "しょうゆラーメン、お願[ねが]いします。"),
        pesan("Tiketnya untuk menu yang mana?", [0]),
        ...air("t1", "meja1"),
        jawab("t1", "すみません、麺[めん]は硬[かた]めで。", "Maaf, minya agak keras ya.", "Terima pesanannya.", [["かしこまりました。麺[めん]硬[かた]めですね。", "Baik, mi agak keras"], ["硬[かた]いのはだめです。", "Tidak boleh keras", "Tamu boleh memilih."], ["麺[めん]はありません。", "Minya tidak ada", "Tentu ada."]], { v: "salam" }),
        aksi("antar", "🍜", "Antar ramen dari meja racik", { dari: "dapur", ke: "meja1", orang: "t1" }),
        omatase("t1"),
        bicara("t1", "ごちそうさまでした！", "Terima kasih makanannya!"),
        jawab("t1", "", "", "Tamu pulang. Ucapkan apa?", [[SALAM.arigatou[0] + "！", "Terima kasih!"], ["いただきます。", "Selamat makan", "Itu sebelum makan."], [SALAM.irasshai[0] + "！", "Selamat datang", "Tamu mau pergi."]], { v: "salam" }),
        pergi("t1"),
        aksi("ambil", "🥣", "Angkat mangkuk kotor", { dari: "meja1", ke: "cuci" }),
        urut("Cuci mangkuk.", [["🗑️", "残[のこ]りを捨[す]てる", "buang sisa kuah", "taruh", "cuci"], ["🧽", "スポンジで洗[あら]う", "gosok dengan spons", "cuci", "cuci"], ["🚿", "お湯[ゆ]で流[なが]す", "bilas air hangat", "cuci", "cuci"], ["🧻", "拭[ふ]いて棚[たな]へ", "lap lalu simpan", "lap", "cuci"]]),
        aksi("lap", "🧽", "Lap meja tamu", { di: "meja1" }),
      ],
      kuis: [
        ["Apa arti 食券?", ["tiket makan", "tiket kereta", "daftar harga"], "食券[しょっけん]"],
        ["Apa arti 皿洗い?", ["cuci piring", "memasak mi", "menyapu"], "皿洗[さらあら]い"],
        ["Sebelum masuk dapur…", ["tutup rambut dan cuci tangan", "cukup ganti sepatu", "langsung pegang mi"]],
      ],
    },
    {
      judul: "Rebus mi dan topping", gaji: 3500,
      briefing: [["今日[きょう]は麺[めん]を茹[ゆ]でてみろ。", "Hari ini coba rebus mi."], ["タイミングと湯切[ゆぎ]りが命[いのち]だ。", "Waktu angkat dan tirisan itu kuncinya."]],
      kosakata: [["茹[ゆ]でる", "merebus"], ["湯切[ゆぎ]り", "meniriskan air mi"], ["具[ぐ]", "isian, topping"], ["大盛[おおも]り", "porsi besar"], ["熱湯[ねっとう]", "air mendidih"], ["硬[かた]め", "agak keras"]],
      aturan,
      langkah: [
        cuci(),
        datang("t1", "bunga", "meja2"), irasshai("t1"),
        ...tiket("t1", "味噌[みそ]ラーメン、大盛[おおも]りで。"),
        pesan("Tiketnya untuk menu yang mana?", [1]),
        jawab("t1", "", "", "Ulangi: porsinya?", [["味噌[みそ]の大盛[おおも]りですね。", "Miso porsi besar, ya"], ["味噌[みそ]の小盛[こも]りですね。", "Miso porsi kecil", "大盛り = porsi besar."], ["塩[しお]の大盛[おおも]りですね。", "Asin porsi besar", "Yang dipesan miso."]]),
        pilih("Ambil mi untuk porsi besar.", [["🍜", "一玉[ひとたま]", "satu gulung"], ["🍜🍜", "一玉半[ひとたまはん]", "satu setengah gulung"]], [1], { v: "ambil", dari: "toping", ke: "panci" }),
        aksi("masak", "♨️", "Masukkan mi ke air mendidih", { di: "panci" }),
        rebus("茹[ゆ]で時間[じかん]は一分半[いっぷんはん]だ。", "Rebus satu setengah menit. Angkat pas di zona hijau."),
        jawab("bos", "熱湯[ねっとう]を持[も]って通[とお]るぞ。", "Mau lewat bawa air panas.", "Apa yang diteriakkan?", [["熱[あつ]いので気[き]をつけて！", "Panas, awas!"], ["寒[さむ]いので気[き]をつけて！", "Dingin, awas!", "Yang dibawa air panas."], ["おいしいので気[き]をつけて！", "Enak, awas!", "Tidak masuk akal."]]),
        tiris(),
        topping("Topping miso di kedai ini: chashu, jagung, daun bawang.", ["ch", "co", "ne"]),
        aksi("antar", "🍜", "Antar ramen miso", { dari: "dapur", ke: "meja2", orang: "t1" }),
        omatase("t1"),
        datang("t2", "minho", "meja3"), irasshai("t2"),
        ...tiket("t2", "鶏[とり]ラーメンです。ハラールのやつ。"),
        pesan("Tiketnya untuk menu yang mana?", [2]),
        jawab("bos", "鶏[とり]の鍋[なべ]と箸[はし]はどれを使[つか]う？", "Panci dan sumpit mana untuk ramen ayam?", "Ingat aturan alat.", [["鶏[とり]専用[せんよう]の道具[どうぐ]を使[つか]います。", "Pakai alat khusus ayam"], ["何[なん]でもいいです。", "Apa saja boleh", "Alat harus dipisah."], ["生[なま]の肉[にく]の箸[はし]を使[つか]います。", "Pakai sumpit daging mentah", "Bahaya: kotoran pindah ke makanan."]]),
        aksi("masak", "♨️", "Rebus mi di panci khusus", { di: "panci" }),
        rebus("同[おな]じ一分半[いっぷんはん]だ。", "Sama, angkat pas di zona hijau."),
        tiris(),
        topping("Topping ramen ayam: ayam, telur bumbu, daun bawang.", ["to", "te", "ne"]),
        aksi("antar", "🍜", "Antar ramen ayam", { dari: "dapur", ke: "meja3", orang: "t2" }),
        omatase("t2"),
      ],
      kuis: [
        ["Apa arti 湯切り?", ["meniriskan air mi", "menambah kuah", "memotong mi"], "湯切[ゆぎ]り"],
        ["Apa arti 大盛り?", ["porsi besar", "porsi kecil", "pedas"], "大盛[おおも]り"],
        ["Apa arti 具?", ["isian / topping", "kuah", "mangkuk"], "具[ぐ]"],
      ],
    },
    {
      judul: "Ramai jam makan siang", gaji: 5000,
      briefing: [["昼[ひる]は戦場[せんじょう]だぞ！", "Siang itu medan perang!"], ["五[ご]つの注文[ちゅうもん]を順番[じゅんばん]に出[だ]せ。", "Keluarkan lima pesanan sesuai urutan datang."]],
      kosakata: [["順番[じゅんばん]", "urutan, giliran"], ["替[か]え玉[だま]", "tambah mi"], ["餃子[ぎょうざ]", "gyoza"], ["つけ麺[めん]", "mi celup"], ["満席[まんせき]", "kursi penuh"], ...salamDasar().slice(2, 5)],
      aturan,
      langkah: [
        cuci(),
        { t: "waktu", detik: 300, jp: "急[いそ]げ！でも順番[じゅんばん]は守[まも]れ。", id: "Cepat! Tapi urutan tetap dijaga." },
        datang("t1", "joon", "meja1"), datang("t2", "yuna", "meja2"), datang("t3", "mio", "meja3"), datang("t4", "sota", "antre1"), datang("t5", "sakura", "antre2"),
        jawab("t4", "まだ座[すわ]れませんか。", "Belum bisa duduk?", "Kursi penuh. Jawab dengan sopan.", [["満席[まんせき]です。少々[しょうしょう]お待[ま]ちください。", "Sedang penuh, mohon tunggu"], ["帰[かえ]ってください。", "Pulang saja", "Kasar."], ["どこでもどうぞ。", "Duduk di mana saja", "Kursinya penuh."]], { v: "salam" }),
        pilih("Pesanan mana yang dibuat lebih dulu?", [["1️⃣", "一番目[いちばんめ]のお客様[きゃくさま]", "tamu pertama"], ["5️⃣", "最後[さいご]のお客様[きゃくさま]", "tamu terakhir"]], [0]),
        ...tiket("t1", "しょうゆラーメン！"), pesan("Pesanan 1?", [0]), rebus("一[ひと]つ目[め]！", "Pesanan pertama."), tiris(), topping("Shoyu: chashu, rebung, nori.", ["ch", "me", "no"]),
        aksi("antar", "🍜", "Antar pesanan 1", { dari: "dapur", ke: "meja1", orang: "t1" }),
        ...tiket("t2", "餃子[ぎょうざ]をください。"), pesan("Pesanan 2?", [4]),
        aksi("masak", "🥟", "Goreng gyoza", { di: "panci", hasil: "🥟" }),
        aksi("antar", "🥟", "Antar pesanan 2", { dari: "panci", ke: "meja2", orang: "t2" }),
        ...tiket("t3", "つけ麺[めん]で。"), pesan("Pesanan 3?", [3]), rebus("三[みっ]つ目[め]！", "Pesanan ketiga."),
        aksi("tuang", "🍜", "Tuang kuah celup", { di: "dapur", hasil: "🥣" }),
        aksi("antar", "🍜", "Antar pesanan 3", { dari: "dapur", ke: "meja3", orang: "t3" }),
        bicara("t1", "ごちそうさま！", "Terima kasih makanannya!"), pergi("t1"), aksi("lap", "🧽", "Lap kursi yang kosong", { di: "meja1" }),
        { t: "jalan", orang: "t4", ke: "meja1" },
        ...tiket("t4", "味噌[みそ]ラーメンをお願[ねが]いします。"), pesan("Pesanan 4?", [1]), rebus("四[よっ]つ目[め]！", "Pesanan keempat."), tiris(), topping("Miso: chashu, jagung, daun bawang.", ["ch", "co", "ne"]),
        aksi("antar", "🍜", "Antar pesanan 4", { dari: "dapur", ke: "meja1", orang: "t4" }),
        bicara("t2", "ごちそうさま！", "Terima kasih makanannya!"), pergi("t2"),
        { t: "jalan", orang: "t5", ke: "meja2" },
        ...tiket("t5", "鶏[とり]ラーメンです。"), pesan("Pesanan 5?", [2]), rebus("最後[さいご]だ！", "Yang terakhir."), tiris(), topping("Ramen ayam: ayam, telur, daun bawang (alat khusus).", ["to", "te", "ne"]),
        aksi("antar", "🍜", "Antar pesanan 5", { dari: "dapur", ke: "meja2", orang: "t5" }),
        omatase("t5"),
        bicara("bos", "お疲[つか]れ様[さま]！よく回[まわ]した！", "Kerja bagus! Kamu mengatasinya."),
        jawab("bos", "お疲[つか]れ様[さま]！", "Kerja bagus!", "Balas bos.", [[SALAM.otsukare[0] + "。", "Terima kasih atas kerjanya"], [SALAM.irasshai[0] + "。", "Selamat datang", "Itu untuk tamu."], ["いただきます。", "Selamat makan", "Bukan waktunya."]], { v: "salam" }),
      ],
      kuis: [
        ["Apa arti 順番?", ["urutan / giliran", "harga", "porsi"], "順番[じゅんばん]"],
        ["Apa arti 満席?", ["kursi penuh", "toko tutup", "habis terjual"], "満席[まんせき]"],
        ["Apa arti 替え玉?", ["tambah mi", "ganti mangkuk", "tambah kuah"], "替[か]え玉[だま]"],
      ],
    },
  ],
};
