/* KERJA · KORAN — loper pagi naik sepeda di jalanan Sendagi (peta 3D "sendagi"), bos Pak Haryo. */
import { aksi, bicara, jawab, pilih, SALAM, salamDasar, urut } from "./kerja-alat.js?v=20270102kj";

/* id: [nama keluarga, bacaan, x%, y% di peta Dunia, chome, banchi] */
const RUMAH = {
  sato: ["佐藤", "さとう", 16, 30, "一丁目[いっちょうめ]", 2], suzuki: ["鈴木", "すずき", 8, 62, "一丁目[いっちょうめ]", 5], takahashi: ["高橋", "たかはし", 28, 59, "一丁目[いっちょうめ]", 8],
  tanaka: ["田中", "たなか", 45, 56, "二丁目[にちょうめ]", 1], ito: ["伊藤", "いとう", 59, 39, "二丁目[にちょうめ]", 4], watanabe: ["渡辺", "わたなべ", 66, 61, "二丁目[にちょうめ]", 7],
  yamamoto: ["山本", "やまもと", 82, 55, "三丁目[さんちょうめ]", 3], nakamura: ["中村", "なかむら", 94, 56, "三丁目[さんちょうめ]", 6], kobayashi: ["小林", "こばやし", 56, 81, "三丁目[さんちょうめ]", 9],
  kato: ["加藤", "かとう", 69, 81, "四丁目[よんちょうめ]", 2], yoshida: ["吉田", "よしだ", 82, 82, "四丁目[よんちょうめ]", 5], yamada: ["山田", "やまだ", 94, 82, "四丁目[よんちょうめ]", 8],
};
const nama = (k) => `${RUMAH[k][0]}[${RUMAH[k][1]}]`;
const alamat = (k) => `千駄木[せんだぎ]${RUMAH[k][4]}${RUMAH[k][5]}番[ばん]`;
const acakUrut = (a) => [...a].sort(() => Math.random() - .5);

/** antar ke rumah k: pilih dari 4 kotak pos. slip = yang harus dibaca */
const antar = (k, slip, soal = "Rumah yang mana?", label = nama) => {
  const lain = acakUrut(Object.keys(RUMAH).filter(x => x !== k)).slice(0, 3);
  return { t: "antar", soal, slip, tujuan: k, rumah: acakUrut([k, ...lain]).map(x => [x, label(x)]) };
};
const berikut = (k) => antar(k, `次[つぎ]は${nama(k)}さんの家[いえ]です。`);
const surat = (k) => antar(k, `${alamat(k)}の${nama(k)}様[さま]`, "Baca alamat dan namanya, lalu pilih kotak pos yang benar.", (x) => `${nama(x)}（${RUMAH[x][5]}番[ばん]）`);
const KORAN = [["📰", "朝刊[ちょうかん]", "koran pagi"], ["🔤", "英字新聞[えいじしんぶん]", "koran bahasa Inggris"], ["⚽", "スポーツ新聞[しんぶん]", "koran olahraga"], ["💹", "経済新聞[けいざいしんぶん]", "koran ekonomi"]];
const koran = (k, i) => pilih(`Daftar: ${RUMAH[k][0]} (${RUMAH[k][1]}) — 「${KORAN[i][1].replace(/\[[^\]]*\]/g, "")}」. Ambil yang mana?`, KORAN, [i], { v: "ambil", dari: "depot", ke: "depot" });
const arah = (jp, id, kanan) => jawab("bos", jp, id, "Belok ke mana?", kanan ? [["➡️ 右[みぎ]", "kanan"], ["⬅️ 左[ひだり]", "kiri", "右 = kanan."]] : [["⬅️ 左[ひだり]", "kiri"], ["➡️ 右[みぎ]", "kanan", "左 = kiri."]]);
const berhenti = () => [
  { t: "jalan", ke: "tomare" },
  jawab("bos", "「止[と]まれ」の標識[ひょうしき]があります。", "Ada rambu 止まれ.", "Apa yang kamu lakukan?", [["一度[いちど]止[と]まって、右[みぎ]と左[ひだり]を見[み]ます。", "Berhenti dulu, lihat kanan-kiri"], ["ベルを鳴[な]らして走[はし]ります。", "Bunyikan bel dan terus", "止まれ artinya wajib berhenti."], ["ゆっくり通[とお]ります。", "Lewat pelan-pelan", "Pelan saja tidak cukup, harus berhenti."]]),
];
const pulang = () => [
  { t: "jalan", ke: "depot" },
  jawab("bos", "お帰[かえ]り。どうだった？", "Sudah pulang. Bagaimana?", "Laporkan.", [["配達[はいたつ]、終[お]わりました。", "Pengantaran selesai"], ["新聞[しんぶん]は食[た]べました。", "Korannya dimakan", "Tidak masuk akal."], ["まだ寝[ね]ています。", "Masih tidur", "Kamu sudah selesai bekerja."]], { v: "salam" }),
  bicara("bos", SALAM.otsukare[0] + "。", "Terima kasih atas kerjanya."),
];

const aturan = [
  ["自転車[じてんしゃ]は道[みち]の左側[ひだりがわ]を走[はし]ります。", "Sepeda berjalan di sisi kiri jalan."],
  ["暗[くら]いときはライトをつけます。", "Saat gelap, nyalakan lampu."],
  ["「止[と]まれ」では必[かなら]ず止[と]まります。", "Di rambu 止まれ wajib berhenti."],
  ["早朝[そうちょう]は静[しず]かにします。", "Pagi-pagi buta jangan berisik."],
  ["新聞[しんぶん]を濡[ぬ]らしてはいけません。", "Koran tidak boleh basah."],
];

const susun2D = [
  ["depot", "🗞️", "Agen koran", 20, 92, { j: "konter" }],
  ["tomare", "🛑", "止まれ", 48, 62, { j: "lantai" }],
  ...[["sato", 14, 12], ["suzuki", 10, 44], ["takahashi", 31, 40], ["tanaka", 50, 36], ["ito", 58, 10], ["watanabe", 70, 38], ["yamamoto", 78, 14], ["nakamura", 90, 40], ["kobayashi", 40, 88], ["kato", 63, 70], ["yoshida", 76, 88], ["yamada", 90, 68]]
    .map(([k, x, y]) => [k, "📮", RUMAH[k][0], x, y, { j: "meja", aku: [0, 10] }]),
];

export default {
  id: "koran", ikon: "🗞️", nama: "Loper Koran Pagi", jp: "新聞配達[しんぶんはいたつ]", scene: "kerajaan", bos: "haru",
  sapa: ["早起[はやお]きは得意[とくい]かい。", "Kuat bangun pagi? Aku Haryo, dulu pelaut, sekarang mengurus agen koran."],
  tema: { dinding: "#2b3a6b", lantai: "#7d8a72" },
  seragam: { pakaian: "kemeja_navy" },
  kendaraan: "🚲",
  stasiun: susun2D,
  ruang: {
    peta: "sendagi", langkah: "kerajaan", mulai: [22, 67], bos: [27, 66],
    titik: {
      depot: { at: [22, 70], aku: [22, 66], meja: true },
      tomare: { at: [50, 66], aku: [50, 63], rambu: "止まれ" },
      ...Object.fromEntries(Object.entries(RUMAH).map(([k, r]) => [k, { at: [r[2], r[3]], aku: [r[2] - 1.6, r[3] + 2.4], kotak: r[0] }])),
    },
  },
  hari: [
    {
      judul: "Lipat dan antar 5 rumah", gaji: 3000, cuaca: "subuh",
      briefing: [["朝刊[ちょうかん]の配達[はいたつ]をお願[ねが]いするよ。", "Tolong antar koran pagi."], ["まず折[お]って、自転車[じてんしゃ]に積[つ]もう。", "Lipat dulu, muat ke sepeda, lalu antar ke lima rumah."]],
      kosakata: [["新聞[しんぶん]", "koran"], ["朝刊[ちょうかん]", "koran pagi"], ["配達[はいたつ]", "pengantaran"], ["郵便受[ゆうびんう]け", "kotak surat"], ["右[みぎ]", "kanan"], ["左[ひだり]", "kiri"], ...salamDasar().slice(4)],
      aturan,
      langkah: [
        jawab("bos", "おはよう。", "Selamat pagi.", "Balas salam pagi.", [["おはようございます。", "Selamat pagi"], ["こんばんは。", "Selamat malam", "Itu untuk malam."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], { v: "salam" }),
        urut("Lipat koran dan muat ke sepeda.", [["📰", "新聞[しんぶん]を数[かぞ]える", "hitung korannya", "lap", "depot", "📰"], ["📄", "半分[はんぶん]に折[お]る", "lipat dua", "lipat", "depot"], ["🚲", "かごに積[つ]む", "muat ke keranjang", "ambil", "depot"]]),
        jawab("bos", "まだ暗[くら]いね。", "Masih gelap.", "Apa yang dilakukan sebelum berangkat?", [["ライトをつけます。", "Nyalakan lampu"], ["目[め]を閉[と]じます。", "Tutup mata", "Bahaya."], ["サングラスをかけます。", "Pakai kacamata hitam", "Malah makin gelap."]]),
        berikut("sato"),
        arah("角[かど]を右[みぎ]に曲[ま]がって。", "Di sudut belok 右.", true),
        berikut("takahashi"),
        jawab("bos", "まだ五時[ごじ]だよ。", "Masih jam lima.", "Bagaimana memasukkan koran?", [["静[しず]かに入[い]れます。", "Masukkan pelan-pelan"], ["大[おお]きい声[こえ]で呼[よ]びます。", "Panggil keras-keras", "Orang masih tidur."], ["ベルを何回[なんかい]も鳴[な]らします。", "Bunyikan bel berkali-kali", "Itu berisik."]]),
        berikut("tanaka"),
        ...berhenti(),
        arah("次[つぎ]は左[ひだり]だよ。", "Berikutnya ke 左.", false),
        berikut("ito"),
        berikut("watanabe"),
        ...pulang(),
      ],
      kuis: [
        ["Apa arti 朝刊?", ["koran pagi", "koran sore", "majalah"], "朝刊[ちょうかん]"],
        ["Apa arti 郵便受け?", ["kotak surat", "kantor pos", "perangko"], "郵便受[ゆうびんう]け"],
        ["Sepeda berjalan di sisi…", ["kiri", "kanan", "tengah"]],
      ],
    },
    {
      judul: "Baca alamat dan nama", gaji: 3500, cuaca: "subuh",
      briefing: [["今日[きょう]は住所[じゅうしょ]を読[よ]んでもらうよ。", "Hari ini kamu yang membaca alamatnya."], ["家[いえ]によって新聞[しんぶん]が違[ちが]うから、気[き]をつけて。", "Tiap rumah bisa beda koran, hati-hati."]],
      kosakata: [["住所[じゅうしょ]", "alamat"], ["番地[ばんち]", "nomor rumah (blok)"], ["丁目[ちょうめ]", "blok lingkungan"], ["英字新聞[えいじしんぶん]", "koran bahasa Inggris"], ["様[さま]", "Tuan/Nyonya (hormat)"], ["表札[ひょうさつ]", "papan nama rumah"]],
      aturan,
      langkah: () => {
        const rumah = acakUrut(Object.keys(RUMAH)).slice(0, 6), jenis = acakUrut([0, 1, 2, 3, 0, 1]);
        return [
          urut("Siapkan koran sesuai daftar.", [["📋", "配達先[はいたつさき]の表[ひょう]を見[み]る", "lihat daftar tujuan", "lap", "depot"], ["📰", "新聞[しんぶん]を分[わ]ける", "pisahkan per jenis", "taruh", "depot", "📰"], ["🚲", "順番[じゅんばん]に積[つ]む", "muat sesuai urutan", "ambil", "depot"]]),
          ...rumah.flatMap((k, i) => [koran(k, jenis[i]), surat(k), ...(i === 2 ? berhenti() : [])]),
          jawab("bos", "「番地[ばんち]」は何[なん]ですか。", "Apa itu 番地?", "Jawab.", [["家[いえ]の場所[ばしょ]の番号[ばんごう]です。", "Nomor letak rumah"], ["電話[でんわ]の番号[ばんごう]です。", "Nomor telepon", "Itu 電話番号."], ["新聞[しんぶん]の値段[ねだん]です。", "Harga koran", "Bukan."]]),
          ...pulang(),
        ];
      },
      kuis: [
        ["Apa arti 住所?", ["alamat", "nama", "pekerjaan"], "住所[じゅうしょ]"],
        ["「三丁目[さんちょうめ]」 — angka bloknya?", ["3", "2", "4"], "三丁目[さんちょうめ]"],
        ["Apa arti 表札?", ["papan nama rumah", "kotak surat", "kunci"], "表札[ひょうさつ]"],
      ],
    },
    {
      judul: "Hujan, 12 rumah", gaji: 5000, cuaca: "hujan",
      briefing: [["今日[きょう]は雨[あめ]だ。", "Hari ini hujan."], ["ビニールで包[つつ]んで、十二軒[じゅうにけん]頼[たの]むよ。", "Bungkus plastik, lalu antar 12 rumah sebelum waktunya habis."]],
      kosakata: [["雨[あめ]", "hujan"], ["雪[ゆき]", "salju"], ["ビニール", "plastik"], ["包[つつ]む", "membungkus"], ["濡[ぬ]れる", "basah"], ["〜軒[けん]", "satuan untuk rumah"]],
      aturan,
      langkah: [
        urut("Bungkus korannya.", [["📰", "新聞[しんぶん]を折[お]る", "lipat koran", "lipat", "depot", "📰"], ["🛍️", "ビニールに入[い]れる", "masukkan ke plastik", "bungkus", "depot"], ["🚲", "かごにカバーをかける", "tutup keranjang", "lap", "depot"]]),
        jawab("bos", "道[みち]が濡[ぬ]れているよ。", "Jalannya basah.", "Bagaimana mengayuhnya?", [["ゆっくり走[はし]って、早[はや]めにブレーキをかけます。", "Pelan, rem lebih awal"], ["傘[かさ]をさして片手[かたて]で走[はし]ります。", "Satu tangan pegang payung", "Bersepeda sambil pegang payung dilarang."], ["急[いそ]いで走[はし]ります。", "Ngebut", "Licin."]]),
        { t: "waktu", detik: 420, jp: "七時[しちじ]までに配[くば]ろう。", id: "Selesaikan sebelum waktu habis." },
        ...["sato", "suzuki", "takahashi", "tanaka", "ito", "watanabe", "yamamoto", "nakamura", "yamada", "yoshida", "kato", "kobayashi"].flatMap((k, i) => [i % 2 ? surat(k) : berikut(k), ...(i === 3 ? berhenti() : [])]),
        aksi("salam", "🙇", "Beri salam pada tetangga yang bangun pagi", { di: "kobayashi" }),
        ...pulang(),
      ],
      kuis: [
        ["Apa arti 包む?", ["membungkus", "membuka", "melipat"], "包[つつ]む"],
        ["Apa arti 濡れる?", ["basah", "kering", "robek"], "濡[ぬ]れる"],
        ["Bersepeda saat hujan…", ["pakai jas hujan, jangan pegang payung", "pegang payung satu tangan", "ngebut supaya cepat"]],
      ],
    },
  ],
};
