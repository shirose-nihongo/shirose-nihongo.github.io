/* KERJA · MISI — misi harian bercerita di HP: cutscene pembuka (siapa, di mana, kenapa) → tugas di dunia → cutscene penutup + hadiah.
 * Cutscene memakai panggung kerja (ruangan Dunia yang asli; 2D bila tanpa WebGL). Kemajuan disimpan dunia-hati.js (misi = nomor misi, mulai = cerita pembukanya sudah ditonton).
 * Tugas = [kejadian, jumlah, teks, tombol?]; kejadian yang sama dengan DN.catat, "urusan:<id>" = urusan di dunia-kota.js selesai.
 * Fakta nyata yang dipakai: lapor alamat ke 区役所 paling lambat 14 hari sesudah menetap, membawa 在留カード (dan paspor). Tes: tools/test-dunia-hati.mjs */
import { furi } from "./dunia-label.js?v=20270102c";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { NPC, lawanNpc } from "./dunia-npc.js?v=20270102a";
import { CSS2D, panggung2D } from "./kerja-panggung.js?v=20270102kj";
import { CSS } from "./kerja-gaya.js?v=20270102kj";

/* baris cutscene = [siapa, jp, arti]; siapa = id NPC atau "aku" */
export const MISI = [
  {
    id: "haneda", judul: "Dijemput di Haneda", ringkas: "Pesawatmu baru mendarat. Ada yang menunggu.", tempat: "bandara", orang: ["shien"],
    buka: [
      ["shien", "ようこそ日本[にほん]へ。登録支援機関[とうろくしえんきかん]のニサです。", "Selamat datang di Jepang. Aku Nisa dari lembaga pendukung terdaftar."],
      ["aku", "はじめまして。よろしくお願[ねが]いします。", "Salam kenal. Mohon bantuannya."],
      ["shien", "今日[きょう]は部屋[へや]まで案内[あんない]します。疲[つか]れたでしょう。", "Hari ini kuantar sampai kamarmu. Pasti capek."],
      ["shien", "着[つ]いたら、まずゆっくり寝[ね]てくださいね。", "Sesampainya, tidur dulu yang nyenyak, ya."],
    ],
    tugas: [["sapa", 1, "Sapa satu orang", ""], ["tidur", 1, "Tidur di kamarmu", "ke:kamar"]],
    tutup: [
      ["shien", "おはようございます。よく眠[ねむ]れましたか。", "Selamat pagi. Tidurnya nyenyak?"],
      ["aku", "はい、おかげさまで。", "Ya, berkat Kakak."],
      ["shien", "よかった。明日[あした]から一[ひと]つずつ手続[てつづ]きをしましょう。", "Syukurlah. Mulai besok kita urus satu per satu."],
    ],
    hadiah: 3000,
  },
  {
    id: "alamat", judul: "Lapor alamat di 区役所", ringkas: "Alamat baru harus dilaporkan paling lambat 14 hari sesudah menetap.", tempat: "kuyakusho", orang: ["shien"],
    buka: [
      ["shien", "ここが区役所[くやくしょ]です。", "Ini kantor kelurahan."],
      ["shien", "引[ひ]っ越[こ]したら、十四日[じゅうよっか]以内[いない]に住所[じゅうしょ]を届[とど]けます。", "Sesudah pindah, alamat dilaporkan dalam 14 hari."],
      ["shien", "在留[ざいりゅう]カードとパスポートを持[も]っていますね。", "Kartu izin tinggal dan paspormu dibawa, kan."],
      ["aku", "はい、持[も]っています。", "Ya, kubawa."],
    ],
    tugas: [["urusan:kuyakusho", 1, "Urus alamat di kantor kelurahan", "urusan:kuyakusho"]],
    tutup: [
      ["shien", "お疲[つか]れ様[さま]でした。カードの裏[うら]に住所[じゅうしょ]が書[か]かれましたね。", "Kerja bagus. Alamatmu sudah tertulis di belakang kartu."],
      ["aku", "ニサさんのおかげです。", "Ini berkat Kak Nisa."],
      ["shien", "次[つぎ]は近所[きんじょ]の人[ひと]にあいさつしましょう。", "Berikutnya, kita sapa tetangga."],
    ],
    hadiah: 2000,
  },
  {
    id: "tetangga", judul: "Salam ke tetangga", ringkas: "Pindahan di Jepang biasanya diawali salam ke tetangga.", tempat: "kamar", orang: ["sakura", "shien"],
    buka: [
      ["shien", "引[ひ]っ越[こ]しのあいさつをしましょう。", "Ayo beri salam pindahan."],
      ["shien", "小[ちい]さいお菓子[かし]を持[も]って行[い]くと喜[よろこ]ばれます。", "Bawa kue kecil, biasanya mereka senang."],
      ["sakura", "あら、新[あたら]しい方[かた]？スミと申[もう]します。", "Oh, orang baru? Namaku Sumi."],
      ["aku", "隣[となり]に引[ひ]っ越[こ]してきました。よろしくお願[ねが]いします。", "Aku baru pindah di sebelah. Mohon bantuannya."],
    ],
    tugas: [["sapa", 3, "Sapa 3 tetangga", ""]],
    tutup: [
      ["sakura", "ご丁寧[ていねい]にありがとう。困[こま]ったら、いつでも声[こえ]をかけてね。", "Sopan sekali, terima kasih. Kalau susah, panggil saja kapan pun."],
      ["aku", "ありがとうございます。", "Terima kasih."],
      ["sakura", "ゴミの日[ひ]は、紙[かみ]に書[か]いて渡[わた]すわね。", "Jadwal buang sampah nanti kutuliskan untukmu."],
    ],
    hadiah: 2000, ingat: { sakura: ["ゴミの日[ひ]は覚[おぼ]えた？", "Jadwal sampahnya sudah hafal?"] },
  },
  {
    id: "bank", judul: "Rekening bank pertama", ringkas: "Gaji ditransfer ke rekening. Saatnya membukanya.", tempat: "bank", orang: ["shien"],
    buka: [
      ["shien", "お給料[きゅうりょう]は銀行[ぎんこう]に振[ふ]り込[こ]まれます。", "Gaji ditransfer lewat bank."],
      ["shien", "口座[こうざ]を作[つく]りに行[い]きましょう。在留[ざいりゅう]カードを忘[わす]れずに。", "Ayo buka rekening. Jangan lupa kartu izin tinggal."],
      ["aku", "はい。ハンコは要[い]りますか。", "Baik. Perlu stempel nama?"],
      ["shien", "銀行[ぎんこう]によって違[ちが]うので、窓口[まどぐち]で聞[き]いてみましょう。", "Beda-beda tiap bank, jadi kita tanya di loket."],
    ],
    tugas: [["urusan:bank", 1, "Buka rekening di bank", "urusan:bank"]],
    tutup: [
      ["shien", "口座[こうざ]ができましたね！暗証番号[あんしょうばんごう]は誰[だれ]にも教[おし]えないでください。", "Rekeningmu jadi! PIN-nya jangan diberi tahu siapa pun."],
      ["aku", "はい、気[き]をつけます。", "Baik, aku hati-hati."],
    ],
    hadiah: 2000,
  },
  {
    id: "nomor", judul: "Nomor HP Jepang", ringkas: "Tanpa nomor Jepang, banyak urusan macet.", tempat: "kamar", orang: ["kaito"],
    buka: [
      ["kaito", "ねえ、日本[にほん]の電話番号[でんわばんごう]、持[も]ってる？", "Eh, sudah punya nomor Jepang?"],
      ["aku", "まだなんです。", "Belum."],
      ["kaito", "仕事[しごと]でも役所[やくしょ]でも聞[き]かれるよ。携帯[けいたい]ショップに行[い]こう。", "Di kerjaan maupun kantor pasti ditanya. Ke toko HP, yuk."],
    ],
    tugas: [["urusan:hp", 1, "Beli kartu SIM di toko HP", "urusan:hp"]],
    tutup: [
      ["kaito", "番号[ばんごう]、教[おし]えて。よし、登録[とうろく]した！", "Kasih nomormu. Oke, sudah kusimpan!"],
      ["aku", "これからメッセージを送[おく]るね。", "Nanti kukirimi pesan, ya."],
    ],
    hadiah: 2000, ingat: { kaito: ["メッセージ、ちゃんと届[とど]いてるよ。", "Pesanmu masuk terus, kok."] },
  },
  {
    id: "dapur", judul: "Dapur pertamamu", ringkas: "Makan di luar terus bikin dompet tipis.", tempat: "konbini", orang: ["kasir"],
    buka: [
      ["kasir", "いらっしゃい！最近[さいきん]、弁当[べんとう]ばかりだね。", "Selamat datang! Akhir-akhir ini bento terus, ya."],
      ["aku", "自分[じぶん]で作[つく]りたいんですが…", "Maunya sih masak sendiri…"],
      ["kasir", "じゃあ材料[ざいりょう]を買[か]って、部屋[へや]で作[つく]ってみな。", "Beli bahannya, terus coba masak di kamar."],
    ],
    tugas: [["belanja", 1, "Belanja sendiri", "ke:konbini"], ["masak", 1, "Masak di kamar", "ke:kamar"]],
    tutup: [
      ["kasir", "自炊[じすい]できた？やるじゃん。", "Berhasil masak sendiri? Hebat juga."],
      ["aku", "ちょっと焦[こ]げましたけど。", "Agak gosong, sih."],
      ["kasir", "最初[さいしょ]はみんなそうだよ。", "Awalnya semua begitu."],
    ],
    hadiah: 2000, ingat: { kasir: ["今日[きょう]は何[なに]を作[つく]るの？", "Hari ini mau masak apa?"] },
  },
  {
    id: "klinik", judul: "Demam pertama", ringkas: "Badanmu hangat. Jangan ditahan sendirian.", tempat: "kamar", orang: ["shien"],
    buka: [
      ["aku", "ニサさん、熱[ねつ]があって、のどが痛[いた]いんです。", "Kak Nisa, aku demam dan tenggorokan sakit."],
      ["shien", "無理[むり]しないで。病院[びょういん]に行[い]きましょう。", "Jangan dipaksakan. Ayo ke rumah sakit."],
      ["shien", "保険[ほけん]の確認[かくにん]ができるものを持[も]ってくださいね。", "Bawa bukti asuransimu, ya."],
    ],
    tugas: [["urusan:rs", 1, "Berobat sampai ambil obat", "urusan:rs"], ["tidur", 1, "Istirahat di kamar", "ke:kamar"]],
    tutup: [
      ["shien", "熱[ねつ]は下[さ]がりましたか。", "Demamnya sudah turun?"],
      ["aku", "はい、だいぶ良[よ]くなりました。", "Sudah jauh lebih baik."],
      ["shien", "お大事[だいじ]に。一人[ひとり]で我慢[がまん]しないでね。", "Lekas pulih. Jangan menahan sendirian, ya."],
    ],
    hadiah: 2000, ingat: { shien: ["体調[たいちょう]はもう大丈夫[だいじょうぶ]ですか。", "Badanmu sudah enakan?"] },
  },
  {
    id: "kerja", judul: "Hari pertama kerja", ringkas: "Seragam baru, jantung deg-degan.", tempat: "konbini", orang: ["kasir", "shien"],
    buka: [
      ["shien", "アルバイトをするには、資格外活動[しかくがいかつどう]などの決[き]まりがあります。", "Kerja sambilan itu ada aturan izinnya."],
      ["shien", "在留資格[ざいりゅうしかく]で認[みと]められた範囲[はんい]を必[かなら]ず守[まも]ってくださいね。", "Selalu patuhi batas yang diizinkan status tinggalmu."],
      ["kasir", "準備[じゅんび]できた？好[す]きな店[みせ]で働[はたら]いてみな。", "Sudah siap? Coba kerja di toko yang kamu suka."],
    ],
    tugas: [["kerja", 1, "Selesaikan 1 hari kerja (HP → Kerja)", "kerja"]],
    tutup: [
      ["kasir", "初日[しょにち]、お疲[つか]れ！", "Hari pertama selesai, capek ya!"],
      ["aku", "緊張[きんちょう]しましたが、楽[たの]しかったです。", "Tegang, tapi seru."],
      ["kasir", "その顔[かお]なら大丈夫[だいじょうぶ]だ。", "Dari mukamu, aman."],
    ],
    hadiah: 2000, ingat: { kasir: ["仕事[しごと]、もう慣[な]れた？", "Kerjaannya sudah terbiasa?"] },
  },
  {
    id: "rumah", judul: "Suara dari rumah", ringkas: "Ibu belum dengar kabarmu.", tempat: "kamar", orang: ["yuna"],
    buka: [
      ["yuna", "ホームシックになってない？", "Nggak kangen rumah?"],
      ["aku", "少[すこ]し。母[はは]の声[こえ]が聞[き]きたいです。", "Sedikit. Ingin dengar suara ibu."],
      ["yuna", "電話[でんわ]しなよ。私[わたし]にもメッセージしてね。", "Telepon saja. Kirimi aku pesan juga, ya."],
    ],
    tugas: [["telepon", 1, "Telepon ibu", "telepon"], ["chat", 1, "Balas chat teman", "chat"]],
    tutup: [
      ["yuna", "顔[かお]が明[あか]るくなったね。", "Mukamu jadi cerah."],
      ["aku", "母[はは]が「ちゃんと食[た]べて」って。", "Kata ibu, makan yang benar."],
      ["yuna", "どこのお母[かあ]さんも同[おな]じだね。", "Ibu di mana pun sama saja, ya."],
    ],
    hadiah: 2000, ingat: { yuna: ["お母[かあ]さん、元気[げんき]だった？", "Ibumu sehat?"] },
  },
  {
    id: "gajian", judul: "Gaji pertama", ringkas: "Selesaikan satu tempat kerja sampai sertifikat, atau tiga shift.", tempat: "kafe", orang: ["barista"],
    buka: [
      ["barista", "いらっしゃい。仕事[しごと]は順調[じゅんちょう]ですか。", "Selamat datang. Kerjaan lancar?"],
      ["aku", "もうすぐ初[はじ]めての給料日[きゅうりょうび]です。", "Sebentar lagi gajian pertama."],
      ["barista", "最後[さいご]まで続[つづ]けたら、コーヒーをごちそうしますよ。", "Kalau dituntaskan, kutraktir kopi."],
    ],
    tugas: [["gaji", 1, "Terima gaji pertama", "kerja"]],
    tutup: [
      ["barista", "おめでとうございます。約束[やくそく]のコーヒーです。", "Selamat. Ini kopi janjiku."],
      ["aku", "いただきます。", "Kuminum, ya."],
      ["barista", "給料明細[きゅうりょうめいさい]は捨[す]てないで、しまっておいてくださいね。", "Slip gajinya disimpan, jangan dibuang."],
    ],
    hadiah: 3000, ingat: { barista: ["またコーヒー飲[の]みに来[き]てください。", "Mampir minum kopi lagi, ya."] },
  },
  {
    id: "kirim", judul: "Kiriman untuk rumah", ringkas: "Ibu bilang tidak usah. Kamu tahu ibu butuh.", tempat: "kamar", orang: ["shien"],
    buka: [
      ["aku", "ニサさん、家族[かぞく]にお金[かね]を送[おく]りたいんです。", "Kak Nisa, aku mau kirim uang ke keluarga."],
      ["shien", "いいですね。銀行[ぎんこう]など、正式[せいしき]な送金[そうきん]サービスを使[つか]ってください。", "Bagus. Pakai layanan kirim uang yang resmi, seperti bank."],
      ["shien", "口座[こうざ]やカードを他人[たにん]に貸[か]してはいけませんよ。", "Rekening atau kartu tidak boleh dipinjamkan ke orang lain."],
    ],
    tugas: [["kirim", 1, "Kirim uang ke ibu (HP → Kirim uang)", "kirimUang"]],
    tutup: [
      ["aku", "母[はは]から「届[とど]いたよ」と返事[へんじ]がありました。", "Ibu membalas: sudah sampai."],
      ["shien", "よかったですね。自分[じぶん]の生活[せいかつ]も大切[たいせつ]にしてくださいね。", "Syukurlah. Hidupmu sendiri juga dijaga, ya."],
    ],
    hadiah: 3000,
  },
  {
    id: "paket", judul: "Paket untuk adik", ringkas: "Ulang tahun adikmu bulan depan.", tempat: "kantorpos", orang: ["serbaada"],
    buka: [
      ["serbaada", "あら、大[おお]きい箱[はこ]ね。どこに送[おく]るの？", "Wah, kotaknya besar. Mau dikirim ke mana?"],
      ["aku", "インドネシアの弟[おとうと]にです。", "Ke adikku di Indonesia."],
      ["serbaada", "中身[なかみ]を紙[かみ]に書[か]くのを忘[わす]れないでね。電池[でんち]は送[おく]れないことがあるわよ。", "Jangan lupa tulis isinya. Baterai bisa tidak boleh dikirim."],
    ],
    tugas: [["urusan:pos", 1, "Kirim paket di kantor pos", "urusan:pos"]],
    tutup: [
      ["serbaada", "送[おく]れた？追跡番号[ついせきばんごう]は取[と]っておくのよ。", "Terkirim? Nomor lacaknya disimpan."],
      ["aku", "はい。弟[おとうと]が喜[よろこ]ぶといいな。", "Ya. Semoga adikku senang."],
    ],
    hadiah: 2000, ingat: { serbaada: ["弟[おとうと]さん、荷物[にもつ]を受[う]け取[と]った？", "Adikmu sudah terima paketnya?"] },
  },
  {
    id: "bencana", judul: "Siaga gempa", ringkas: "Latihan evakuasi bersama warga.", tempat: "kamar", orang: ["sakura", "haru"],
    buka: [
      ["sakura", "今度[こんど]、町内[ちょうない]の防災訓練[ぼうさいくんれん]があるのよ。", "Nanti ada latihan siaga bencana warga."],
      ["haru", "地震[じしん]のときは、まず頭[あたま]を守[まも]る。それから避難場所[ひなんばしょ]だ。", "Saat gempa, lindungi kepala dulu. Baru ke tempat evakuasi."],
      ["aku", "避難場所[ひなんばしょ]はどこですか。", "Tempat evakuasinya di mana?"],
      ["sakura", "一緒[いっしょ]に確[たし]かめに行[い]きましょう。", "Ayo kita cek bersama."],
    ],
    tugas: [["urusan:bosai", 1, "Cek tempat evakuasi", "urusan:bosai"]],
    tutup: [
      ["haru", "よし、場所[ばしょ]は覚[おぼ]えたな。", "Bagus, tempatnya sudah hafal."],
      ["aku", "非常持[ひじょうも]ち出[だ]し袋[ぶくろ]も準備[じゅんび]します。", "Aku juga akan siapkan tas darurat."],
    ],
    hadiah: 2000, ingat: { haru: ["非常袋[ひじょうぶくろ]の水[みず]は確認[かくにん]したか。", "Air di tas daruratmu sudah dicek?"], sakura: ["地震[じしん]のときは、うちに声[こえ]をかけてね。", "Kalau gempa, panggil kami juga, ya."] },
  },
  {
    id: "hemat", judul: "Belanja pintar", ringkas: "Sore hari, label diskon bermunculan.", tempat: "supermarket", orang: ["serbaada"],
    buka: [
      ["serbaada", "夕方[ゆうがた]は「半額[はんがく]」のシールが出[で]るのよ。", "Sore hari muncul stiker setengah harga."],
      ["aku", "半額[はんがく]って、半分[はんぶん]の値段[ねだん]ですか。", "半額 artinya harganya separuh?"],
      ["serbaada", "そう。ただし、期限[きげん]をよく見[み]てね。", "Betul. Tapi lihat tanggalnya baik-baik."],
    ],
    tugas: [["urusan:super", 1, "Belanja di supermarket", "urusan:super"]],
    tutup: [
      ["serbaada", "いい買[か]い物[もの]ができたわね。", "Belanjaanmu bagus."],
      ["aku", "これで今月[こんげつ]は少[すこ]し貯金[ちょきん]できます。", "Bulan ini bisa menabung sedikit."],
    ],
    hadiah: 2000,
  },
  {
    id: "catatan", judul: "Kata yang kamu kumpulkan", ringkas: "Mbah Karso ingin tahu seberapa banyak yang nyangkut.", tempat: "manga", orang: ["lapakbuku"],
    buka: [
      ["lapakbuku", "町[まち]で見[み]た言葉[ことば]は、覚[おぼ]えているかい。", "Kata yang kamu lihat di kota, masih ingat?"],
      ["aku", "日記[にっき]に書[か]いています。", "Kutulis di buku harian."],
      ["lapakbuku", "じゃあ、小[ちい]さいテストをしてごらん。", "Kalau begitu, coba tes kecil."],
    ],
    tugas: [["ujian", 1, "Lulus tes kecil di buku harian (4 dari 5)", "harian"]],
    tutup: [
      ["lapakbuku", "よくできた。言葉[ことば]は使[つか]うほど自分[じぶん]のものになる。", "Bagus. Kata makin dipakai makin jadi milikmu."],
      ["lapakbuku", "この本[ほん]に、一枚[いちまい]のカードを挟[はさ]んでおいたよ。", "Di buku ini kuselipkan satu kartu."],
    ],
    hadiah: 5000, ingat: { lapakbuku: ["あのカードの言葉[ことば]、もう使[つか]ったかい。", "Kata di kartu itu sudah dipakai?"] },
  },
  {
    id: "keluarga", judul: "Rumah kedua", ringkas: "Dulu asing. Sekarang ada yang menunggumu lewat.", tempat: "ramen", orang: ["gen", "shien", "kasir"],
    buka: [
      ["gen", "よう！今夜[こんや]はうちで食[た]べていけ。", "Yo! Malam ini makan di sini."],
      ["shien", "あなたが日本[にほん]に来[き]てから、いろいろありましたね。", "Banyak yang terjadi sejak kamu datang ke Jepang."],
      ["kasir", "みんな呼[よ]んでおくから、顔[かお]を広[ひろ]げてこいよ。", "Nanti kupanggil semua. Perbanyak kenalanmu dulu."],
    ],
    tugas: [["akrab", 1, "Jadi teman dekat seseorang", ""], ["telepon", 1, "Ceritakan semuanya ke ibu", "telepon"]],
    tutup: [
      ["gen", "乾杯[かんぱい]！もうここの人[ひと]だな。", "Kanpai! Kamu sudah jadi orang sini."],
      ["shien", "区役所[くやくしょ]で緊張[きんちょう]していたのが、うそみたい。", "Rasanya tak percaya kamu dulu tegang di kantor kelurahan."],
      ["kasir", "弁当[べんとう]ばっかりだったのにな！", "Padahal dulu bento melulu!"],
      ["aku", "みなさん、これからもよろしくお願[ねが]いします。", "Semuanya, mohon bantuannya terus."],
    ],
    hadiah: 8000, ingat: { gen: ["また食[た]べに来[こ]い！", "Makan di sini lagi!"] },
  },
];

/** kalimat yang diingat tetangga dari misi yang sudah selesai (paling baru menang) */
export const ingatMisi = (id, selesai) => { for (let i = Math.min(selesai, MISI.length) - 1; i >= 0; i--) if (MISI[i].ingat?.[id]) return MISI[i].ingat[id]; return null; };

/* ---------- pemutar cutscene ---------- */
const polos = (s) => String(s).replace(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu, "$1"), kana = (s) => String(s).replace(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu, "$2");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TITIK = [[1.3, 8], [2.9, 8.5], [-2.9, 8.5]];   // tempat lawan bicara di dekat pintu tiap ruangan

/**
 * putar satu cutscene. o = { misi, bagian: "buka" | "tutup", kar, nama }
 * Selesai ditonton (atau dilewati) → resolve(true); ditutup lewat ✕ → resolve(false).
 */
export function putarCerita({ misi, bagian, kar, nama }) {
  document.getElementById("kj")?.remove();
  if (!document.getElementById("kj-css")) document.head.insertAdjacentHTML("beforeend", `<style id="kj-css">${CSS2D}${CSS}</style>`);
  return new Promise(selesai => {
    const el = document.createElement("div"); el.id = "kj"; el.className = "kj kj-cerita"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Cerita: " + misi.judul);
    el.innerHTML = `<div class="kj-kotak"><header><b>📖 <span class="kj-judul">${furi(misi.judul)}</span></b><button type="button" class="kj-mode kj-lewat">Lewati ⏭</button><button type="button" class="kj-x" aria-label="Tutup cerita">✕</button></header><div class="kj-panggung"></div><div class="kj-panel" aria-live="polite"><p class="kj-info">Memuat adegan…</p></div></div>`;
    document.body.append(el);
    for (const t of ["click", "pointerdown", "pointerup", "touchstart", "wheel", "keydown"]) el.addEventListener(t, e => e.stopPropagation(), { passive: true });
    const wadah = el.querySelector(".kj-panggung"), panel = el.querySelector(".kj-panel"), baris = misi[bagian];
    let P = null, hidup = true, i = 0;
    const tutup = (sudah) => { if (!hidup) return; hidup = false; P?.tutup(); el.remove(); selesai(sudah); };
    el.querySelector(".kj-x").onclick = () => tutup(false);
    el.querySelector(".kj-lewat").onclick = () => tutup(true);
    const tampil = () => {
      const [siapa, jp, arti] = baris[i], aku = siapa === "aku", who = aku ? (nama || "Kamu") : NPC[siapa]?.nama || "?";
      panel.innerHTML = `${i === 0 && bagian === "buka" ? `<p class="kj-info">${furi(misi.ringkas)}</p>` : ""}<div class="kj-balon" data-siapa="${esc(siapa)}"><div><b>${esc(who)}</b><p class="kj-jp">「<span lang="ja">${furi(jp)}</span>」 <button type="button" class="kj-spk" aria-label="Dengarkan">🔊</button></p><small>${esc(arti)}</small></div></div><button type="button" class="kj-btn utama kj-lanjut">${i < baris.length - 1 ? "Lanjut →" : bagian === "buka" ? "Mulai misi ▶" : "Terima hadiah 🎁"}</button>`;
      const bunyi = () => Suara.putar(Suara.kunci(polos(jp)) + "-" + (aku && kar?.body !== "female" ? "c" : "w"), kana(jp));
      panel.querySelector(".kj-spk").onclick = bunyi; bunyi();
      panel.querySelector(".kj-lanjut").onclick = () => { if (++i >= baris.length) tutup(true); else tampil(); };
      P?.sorot?.(siapa);
    };
    const orang = [...new Set(misi.orang)];
    const pasang = async () => {
      const titik = { pintu: { at: [0, 10.4], aku: [1.9, 9.4], tamu: [0, 10.2], hadap: Math.PI }, aku: { at: [-1.3, 8], aku: [-1.3, 8] } };
      orang.forEach((id, n) => { titik["o" + n] = { at: TITIK[n], tamu: TITIK[n] }; });
      const cfg = { tema: { dinding: "#dbe6f6", lantai: "#c9975e" }, stasiun: [["aku", "", "", 26, 70, { j: "lantai", aku: [0, 0] }], ...orang.map((_, n) => ["o" + n, "", "", [70, 88, 52][n], [70, 55, 45][n], { j: "lantai", tamu: [0, 0] }])],
        pemain: kar || { equipped: {} }, ruang: { nama: misi.tempat, lorong: 8.6, mulai: [-1.3, 8], bos: [0, 0], titik } };
      let mau = false; try { mau = localStorage.getItem("shirose-kerja-3d") !== "0" && !!document.createElement("canvas").getContext("webgl2") && typeof DecompressionStream !== "undefined"; } catch (e) {}
      if (mau) { el.classList.add("kj-3d"); try { P = await (await import("./kerja-panggung3d.js?v=20270102kj")).panggung3D(wadah, cfg); } catch (e) { console.warn("cutscene 3D:", e.message); wadah.innerHTML = ""; el.classList.remove("kj-3d"); } }
      if (!hidup) { P?.tutup(); return; }
      if (!P) { P = panggung2D(wadah, cfg); await P.siap; }
      await P.orang("aku", cfg.pemain, "aku");
      for (const [n, id] of orang.entries()) await P.orang(id, lawanNpc(id)?.kar || { equipped: {} }, "o" + n);
      if (!hidup) return;
      P.tepi?.(el.querySelector("header").offsetHeight, panel.offsetHeight || 220);
    };
    pasang().catch(e => console.warn("cutscene:", e.message)).finally(() => { if (hidup) { tampil(); P?.tepi?.(el.querySelector("header").offsetHeight, panel.offsetHeight); } });
  });
}
